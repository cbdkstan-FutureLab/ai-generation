const {workshopStore}=require('../lib/workshop-store.js');
// Exercise the real handler without publishing a project URL or contacting any service.
const source=require('node:fs').readFileSync(require.resolve('../api/auth-live.js'),'utf8');
const fakeURL="https://fixture.example.invalid";
const fingerprint=require('node:crypto').createHash("sha256").update(fakeURL).digest("hex");
const fixture={exports:{}};
require('node:vm').runInNewContext(source.replace(/const PROJECT_FINGERPRINT="[^"]+";/,'const PROJECT_FINGERPRINT="'+fingerprint+'";'),
 {module:fixture,require:require('node:module').createRequire(require.resolve('../api/auth-live.js')),URL,Buffer,AbortSignal,process:{env:{}}});
const {createHandler}=fixture.exports;
const assert=require('node:assert/strict');
const test=require('node:test');
const id="aeef1d8c-3c50-4b9c-8afe-12d68cb9eefe",member_id="aeef1d8c-3c50-4b9c-8afe-12d68cb9eeff";
const days=["2026-12-19","2026-12-20"].map((day,i)=>({day,open:true,capacity:40,booked:1-i,remaining:39+i}));
const children=[{member_id,name:"Example",age:12,relationship:"mother"},{member_id:null,name:"Example B",age:13,relationship:"guardian"}];
const body={children,day:days[0].day,consent:true,rules:true};
const ok=v=>({ok:true,json:async()=>v});
test("Seat inventory is public, aggregate only and never guessed",async()=>{
 const read=async v=>workshopStore({action:"availability",request:async path=>{
  assert.equal(path,"/rest/v1/rpc/december_availability");return ok(v);
 }});
 assert.deepEqual((await read(days.map(d=>({...d,student:"Private",id})))).data,{days});
 assert.equal((await read([])).status,503);
 assert.equal((await read([{...days[0],remaining:2},days[1]])).status,503);
});
test("Two children use one atomic RPC. No duplicate, missing consent, third child or partial confirmation",async()=>{
 const real=Date.now;Date.now=()=>Date.parse("2026-12-14T10:00:00+08:00");
 try{
 let calls=0,problem=null,partial=false;
 async function request(path,options){
  calls++;
  assert.equal(path,"/rest/v1/rpc/reserve_december_workshop");
  assert.deepEqual(options.data,{p_day:body.day,p_children:children,p_consent:true,p_rules:true});
  if(problem)return {ok:false,json:async()=>({message:problem})};
  return ok(children.slice(0,partial?1:2).map((k,i)=>({id:i?id:member_id,student_id:k.member_id||id,student:k.name,day:body.day,age:k.age,relationship:k.relationship})));
 }
 const call=patch=>workshopStore({action:"reserve",id,request,body:{...body,...patch}});
 for(const patch of [{consent:false},{rules:false},{children:[]},{children:[...children,children[0]]},{children:[children[0],children[0]]},{children:[{...children[0],age:9}]},{children:[{...children[0],relationship:""}]}])
  assert.ok((await call(patch)).status>=400);
 assert.equal(calls,0);
 assert.equal((await call({})).data.reservations.length,2);
 assert.equal(calls,1);
 partial=true;assert.equal((await call({})).status,503);
 for(problem of ["family_limit","workshop_day_full","already_booked","existing_student_match"])assert.equal((await call({})).data.error,problem);
 problem="non-public details";assert.equal((await call({})).data.error,"unavailable");
 }finally{Date.now=real;}
});
test("Private attendance and cancellation stay scoped to the guardian",async()=>{
 const request=async(path,o)=>{
  if(path.includes("december_availability"))return ok(days);
  assert.ok(path.includes("guardian_user_id=eq."+id));
  if(path.includes("community_members"))return ok([{id:member_id,student_name:"Example",age_at_joining:12,rules_accepted:true,guardian_consent:true,rules_version:"community-rules-2026-12-v1"}]);
  if(o?.method==="DELETE"){assert.ok(path.includes("&id=eq."+id));return ok([{id}]);}
  return ok([{id,member_id,event_day:days[0].day}]);
 };
 const state=(await workshopStore({action:"workshop",request,id})).data.workshop;
 assert.deepEqual(state.days,days);
 assert.equal(state.registrations[0].relationship,null);
 assert.equal((await workshopStore({action:"cancel",id,request,body:{id}})).data.cancelled,true);
});
test("API allows anonymous counts but requires a verified parent for booking",async()=>{
 const env={AIGEN_LIVE_AUTH:"enabled",VERCEL_ENV:"production",AIGEN_WORKSHOP_RSVP:"enabled",
  AIGEN_SUPABASE_URL:fakeURL,AIGEN_SUPABASE_PUBLISHABLE_KEY:"sb_publishable_00000000000000"};
 const api=createHandler({env,fetchImpl:async(url,opts)=>{
   if(url.endsWith("december_availability")){assert.ok(!opts.headers.Authorization);return ok(days);}
   if(url.endsWith("/auth/v1/user"))return ok({id,email:"test@example.org",email_confirmed_at:"2026-12-01",is_anonymous:false});
   if(url.includes("account_profiles"))return ok([{account_type:"normal"}]);
   throw Error();
 }});
 async function query(action,method="GET",cookie=""){
  const req={url:"/api/auth-live?action="+action,method,body,headers:{host:"www.ai-generation.my",origin:"https://www.ai-generation.my","content-type":"application/json",cookie}};
  const res={setHeader(){},end(v){this.data=JSON.parse(v)}};
  await api(req,res);return res;
 }
 assert.deepEqual((await query("availability")).data,{days});
 assert.equal((await query("workshop")).statusCode,401);
 assert.equal((await query("reserve","POST")).statusCode,401);
 assert.equal((await query("reserve","POST","__Host-aigen-session=mock.test.data")).statusCode,403);
});
