const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const https=require("node:https");
const os=require("node:os");
const {execFileSync}=require("node:child_process");
const path=require("node:path");
const pw=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const {createHandler}=require("../api/auth-live.js");
const root=path.resolve(__dirname,"..");
const host="www.ai-generation.my";
const user="10000000-0000-0000-0000-000000000001";
const jwt="synthetic.test.token";
const type={".js":"application/javascript",".html":"text/html",".css":"text/css"};
test("mobile member page can reserve a real local DB seat, show own outcome, and sign out",async()=>{
 const {PGlite}=await import("@electric-sql/pglite");
 const db=new PGlite();
 await db.exec(`create role anon; create role authenticated; create schema auth;
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
   create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,is_anonymous boolean not null default false);
   insert into auth.users(id,email,email_confirmed_at) values ('${user}','guardian@example.invalid',now());`);
 const migrationFolder=path.join(root,"supabase/migrations");
 for(const file of (await fs.readdir(migrationFolder)).sort())await db.exec(await fs.readFile(path.join(migrationFolder,file),"utf8"));
 await db.exec("set role authenticated");
 await db.query("select set_config('request.jwt.claim.sub',$1,false)",[user]);
 const json=(value,status=200)=>new Response(JSON.stringify(value),{status});
 const upstream=async(raw,options)=>{
  const url=new URL(raw);
  if(url.pathname==="/auth/v1/user"){
   assert.equal(options.headers.Authorization,"Bearer "+jwt);
   return json({id:user,email:"guardian@example.invalid",email_confirmed_at:"2026-12-12T08:00:00Z",is_anonymous:false});
  }
  if(url.pathname==="/auth/v1/logout")return new Response(null,{status:204});
  const member=url.pathname.endsWith("/community_members"),seat=url.pathname.endsWith("/workshop_registrations");
  assert.ok(member||seat);
  const eq=k=>url.searchParams.get(k)?.slice(3);
  if(options.method==="GET"){
   assert.equal(eq("guardian_user_id"),user);
   if(member)return json((await db.query("select * from public.community_members where guardian_user_id=$1 and ($2::uuid is null or id=$2)",[user,eq("id")??null])).rows);
   return json((await db.query("select * from public.workshop_registrations where guardian_user_id=$1 and ($2::uuid is null or member_id=$2) and ($3::date is null or event_day=$3)",[user,eq("member_id")??null,eq("event_day")??null])).rows.map(x=>({...x,event_day:typeof x.event_day==="string"?x.event_day:x.event_day.toISOString().slice(0,10)})));
  }
  if(options.method==="DELETE"){
   assert.ok(seat);
   return json((await db.query("delete from public.workshop_registrations where guardian_user_id=$1 and id=$2 returning id",[user,eq("id")])).rows);
  }
  const body=JSON.parse(options.body);
  assert.equal(body.guardian_user_id,user);
  try {
   if(member)return json((await db.query("insert into public.community_members(id,guardian_user_id,student_name,age_at_joining,rules_accepted,rules_version,guardian_consent) values($1,$2,$3,$4,true,$5,true) returning *",[body.id,user,body.student_name,body.age_at_joining,body.rules_version])).rows,201);
   const saved=(await db.query("insert into public.workshop_registrations(member_id,guardian_user_id,event_day,session_plan) values($1,$2,$3,$4) returning id,member_id,event_day::text,created_at",[body.member_id,user,body.event_day,body.session_plan])).rows;
   return json(saved,201);
  }catch(e){return json({code:e.code,message:e.message},e.code==="23505"?409:400);}

 };
 const handler=createHandler({fetchImpl:upstream,env:{VERCEL_ENV:"production",AIGEN_LIVE_AUTH:"enabled",AIGEN_LIVE_SIGNUP:"enabled",AIGEN_WORKSHOP_RSVP:"enabled",AIGEN_SUPABASE_URL:"https://qoemvofnhepnxdntdagy.supabase.co",AIGEN_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_SYNTHETICNOSECRET"}});
 const tls=await fs.mkdtemp(path.join(os.tmpdir(),"aigen-test-"));
 const key=path.join(tls,"key.pem"),cert=path.join(tls,"cert.pem");
 execFileSync("openssl",["req","-x509","-nodes","-newkey","rsa:2048","-days","1","-subj","/CN=localhost","-keyout",key,"-out",cert],{stdio:"ignore"});
 const server=https.createServer({key:await fs.readFile(key),cert:await fs.readFile(cert)},async(req,res)=>{
  if(req.url.startsWith("/api/auth-live")){
   const chunks=[];for await(const part of req)chunks.push(part);
   req.body=Buffer.concat(chunks).toString();req.headers.host=host;
   if(req.headers.origin==="https://127.0.0.1:"+server.address().port)req.headers.origin="https://"+host;
   return handler(req,res);
  }
  const url=new URL(req.url,"http://127.0.0.1");let filename=url.pathname.slice(1);
  if(filename==="member"||filename==="login")filename+=".html";
  if(!["member.html","login.html","auth-live.js","preview.css"].includes(filename)){res.statusCode=404;return res.end();}
  res.setHeader("Content-Type",type[path.extname(filename)]);res.end(await fs.readFile(path.join(root,filename)));
 });
 let browser;
 try {
 browser=await pw.chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base="https://127.0.0.1:"+server.address().port;
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,ignoreHTTPSErrors:true});
  await ctx.addCookies([{url:base,name:"__Host-aigen-session",value:jwt,secure:true,httpOnly:true,sameSite:"Strict"}]);
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(base+"/member");
  await page.getByRole("heading",{name:"AI Game Creator Workshop"}).waitFor();
  await page.getByText("Select a day to check availability.").waitFor();
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.equal(await page.locator('input[type="email"],input[type="date"]').count(),0);
  await page.locator("#student-name").fill("Ayu");
  await page.locator("#student-age").selectOption("12");
  await page.locator("#workshop-day").selectOption("2026-12-19");
  await page.locator('input[name="consent"]').check();
  await page.locator('input[name="rules"]').check();
  await page.getByRole("button",{name:"Confirm membership and reserve a seat"}).click();
  await page.getByText("Membership and seat confirmed.").waitFor();
  await page.getByText("Ayu · Saturday, 19 December").waitFor();
  assert.equal(await page.getByText("seats left",{exact:false}).count(),0);
  await page.reload();
  await page.getByText("Ayu · Saturday, 19 December",{exact:false}).waitFor();
  assert.equal(await page.locator("#student-profile").inputValue(),"");
  assert.equal(await page.locator("#student-name").isVisible(),false);
  const savedProfile=await page.locator('#student-profile option').filter({hasText:"Ayu (12)"}).getAttribute("value");
  async function reserveWithProfile(which) {
   await page.locator("#student-profile").selectOption(which);
   if(which==="new"){
    await page.locator("#student-name").fill("Ayu");
    await page.locator("#student-age").selectOption("12");
   }
   await page.locator("#workshop-day").selectOption("2026-12-19");
   await page.locator('input[name="consent"]').check();
   await page.locator('input[name="rules"]').check();
   await page.getByRole("button",{name:"Confirm membership and reserve a seat"}).click();
  }
  await reserveWithProfile(savedProfile);
  await page.getByText("This student already has a seat for this day.").waitFor();
  assert.equal(await page.locator("[data-reservations] li").count(),1);
  let matchText;
  page.once("dialog",dialog=>{matchText=dialog.message();return dialog.dismiss();});
  await reserveWithProfile("new");
  await page.getByText("Select the saved student to check or reuse their registration.").waitFor();
  assert.match(matchText,/A saved student has the same name and age/);
  assert.equal(await page.locator("[data-reservations] li").count(),1);
  page.once("dialog",dialog=>dialog.accept());
  await reserveWithProfile("new");
  await page.getByText("Membership and seat confirmed.").waitFor();
  assert.equal(await page.locator("[data-reservations] li").count(),2);
  await page.locator("#language").selectOption("zh");
  await page.getByText("Ayu · 12 月 19 日（周六）",{exact:false}).first().waitFor();
  await page.locator("#language").selectOption("ms");
  await page.getByText("Ayu · Sabtu, 19 Disember",{exact:false}).first().waitFor();
  page.once("dialog",dialog=>dialog.accept());
  await page.getByRole("button",{name:"Batalkan tempat"}).first().click();
  await page.getByText("Tempat telah dibatalkan. Keahlian tidak berubah.").waitFor();
  assert.equal(await page.locator("[data-reservations] li").count(),1);
  assert.equal(await page.locator('#student-profile option').filter({hasText:"Ayu (12)"}).count(),2);
  await page.getByRole("button",{name:"Log keluar"}).click();
  await page.waitForURL(base+"/login");
  await page.goto(base+"/member");
  await page.getByRole("link",{name:"Log masuk"}).waitFor();
  assert.equal(await page.getByText("Ayu",{exact:false}).count(),0);
  assert.deepEqual(errors,[]);
 } finally {await browser?.close();if(server.listening)await new Promise(resolve=>server.close(resolve));await db.close();await fs.rm(tls,{recursive:true,force:true});}
});
