const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {createHash,randomUUID}=require('node:crypto');
const {createHandler}=require('../api/auth-live.js');
const host='www.ai-generation.my';
const env={VERCEL_ENV:'production',AIGEN_LIVE_AUTH:'enabled',AIGEN_LIVE_SIGNUP:'enabled',AIGEN_SUPABASE_URL:'https://qoemvofnhepnxdntdagy.supabase.co',AIGEN_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_NOTREALTESTKEY'};
const id='8f25369c-02bc-4adc-8ca5-706682d1a282',token='mock.payload.signature',password='Mock-password-long';
const identity=(email='different@outlook.test',email_confirmed_at='2026-12-01T00:00:00Z')=>({id,email,email_confirmed_at,is_anonymous:false});
const json=(data,status=200)=>new Response(JSON.stringify(data),{status});
const invoke=async(handler,action,{method='GET',headers={},body,query=''}={})=>{
 const result={headers:{},setHeader(k,v){this.headers[k]=v},end(value){this.text=value;}};
 await handler({url:'/api/auth-live?action='+action+query,method,headers:{host,origin:'https://'+host,'content-type':'application/json',...headers},body},result);
 return result;
};
const run=(fn,replace={})=>createHandler({env:{...env,...replace},fetchImpl:fn});
const block=()=>assert.fail('should not call provider');
const register=(h,email,accepted=true)=>invoke(h,'signup',{method:'POST',body:{email,password,accepted}});
const login=(h,email)=>invoke(h,'login',{method:'POST',body:{email,password}});
test('public activation fails closed if gate, host or project is wrong',async()=>{
 for(const settings of [{VERCEL_ENV:'preview'},{AIGEN_LIVE_AUTH:''},{AIGEN_SUPABASE_URL:'https://xtiuuixatheorqfeiakw.supabase.co'},{AIGEN_SUPABASE_PUBLISHABLE_KEY:'sb_secret_NOTREALTESTKEY'}])assert.equal((await invoke(run(block,settings),'status')).statusCode,404);
 assert.equal((await invoke(run(block),'status',{headers:{host:'ai-generation.my'}})).statusCode,403);
 assert.equal((await register(run(block,{AIGEN_LIVE_SIGNUP:''}),'new@outlook.test')).statusCode,404);
});
test('two pending registrations in one browser confirm in either order',async()=>{
 for(const order of [[0,1],[1,0]]) {
  const flows=[],proof=[],cookies=new Map(),h=run((u,o)=>{
   const uri=new URL(u),body=JSON.parse(o.body);
   if(uri.pathname.endsWith('/signup')){
    const cb=new URL(uri.searchParams.get('redirect_to'));
    assert.equal(cb.origin,'https://'+host);assert.equal(cb.pathname,'/api/auth-confirm');
    assert.ok(['a@outlook.test','b@school.test'].includes(body.email));
    assert.equal(body.code_challenge_method,'s256');flows.push(cb.searchParams.get('flow'));proof.push(body.code_challenge);
    return json({id});
   }
   assert.equal(uri.searchParams.get('grant_type'),'pkce');
   const i=Number(body.auth_code.at(-1));
   if(createHash('sha256').update(body.code_verifier).digest('base64url')!==proof[i])return json({},400);
   return json({user:identity()});
  });
  for(const address of ['A@Outlook.test','b@school.test']) {
   const reg=await register(h,address);assert.equal(reg.statusCode,202);
   const signed=reg.headers['Set-Cookie'];assert.match(signed,/HttpOnly; SameSite=Lax/);
   const [first]=signed.split(';');cookies.set(first.split('=')[0],first);
  }
  assert.equal(cookies.size,2);
  assert.notEqual(flows[0],flows[1]);
  const confirm=(i,crossed=false)=>invoke(h,'confirm',{headers:{cookie:[...cookies.values()].join('; '),'sec-fetch-site':'cross-site'},query:'&flow='+flows[crossed?1-i:i]+'&code=pretend-auth-code-1234'+i});
  const wrong=await confirm(0,true);assert.equal(wrong.headers.Location,'/login?confirmation=try_again');assert.equal(wrong.headers['Set-Cookie'],undefined);
  for(const i of order){
   const done=await confirm(i);assert.equal(done.headers.Location,'/login?confirmation=done');
   const removed=done.headers['Set-Cookie'].split('=')[0];assert.ok(removed.endsWith(flows[i]));assert.ok(cookies.delete(removed));
  }
  assert.equal(cookies.size,0);
 }
});
test('registration rejects missing consent, malformed email, cross-origin requests and unexpected unverified sessions',async()=>{
 assert.equal((await register(run(block),'a@school.test',false)).statusCode,400);
 assert.equal((await register(run(block),'invalid')).statusCode,400);
 assert.equal((await invoke(run(block),'signup',{method:'POST',headers:{origin:'https://notours.test'},body:{email:'a@school.test',password,accepted:true}})).statusCode,403);
 assert.equal((await register(run(()=>json({user:identity(),access_token:token})),'a@school.test')).statusCode,503);
 assert.equal((await register(run(()=>json({error:'limit'},429)),'a@school.test')).statusCode,429);
});
test('confirmed password login, member identity and sign-out',async()=>{
 const calls=[];const h=run((u,o)=>{
  calls.push(new URL(u).pathname);
  if(u.includes('/token?'))return json({access_token:token,expires_in:3600});
  if(u.endsWith('/user')){assert.equal(o.headers.Authorization,'Bearer '+token);return json(identity());}
  assert.match(u,/logout/);return new Response(null,{status:204});
 });
 const signed=await login(h,'different@outlook.test');assert.equal(signed.statusCode,200);assert.match(signed.headers['Set-Cookie'],/Secure; HttpOnly; SameSite=Strict/);assert.ok(!signed.text.includes(token));
 const cookie=signed.headers['Set-Cookie'].split(';')[0];
 const member=await invoke(h,'session',{headers:{cookie}});assert.deepEqual(JSON.parse(member.text),{member:{email:'different@outlook.test'}});assert.match(member.headers['Cache-Control'],/no-store/);
 const out=await invoke(h,'logout',{method:'POST',headers:{cookie},body:{}});assert.equal(out.statusCode,200);assert.match(out.headers['Set-Cookie'],/Max-Age=0/);
 assert.equal((await invoke(h,'session')).statusCode,401);
 assert.deepEqual(calls,['/auth/v1/token','/auth/v1/user','/auth/v1/user','/auth/v1/logout']);
});
test('unconfirmed and unsuccessful password logins must not grant a session',async()=>{
 const h=run(u=>u.includes('/token?')?json({access_token:token,expires_in:3600}):json(identity('different@outlook.test',null)));
 const deny=await login(h,'different@outlook.test');assert.equal(deny.statusCode,401);assert.ok(!deny.headers['Set-Cookie'].includes(token));
 assert.equal((await login(run(()=>json({},400)),'different@outlook.test')).statusCode,401);
});
test('login and register inputs contain no personal or predefined address',()=>{
 const js=readFileSync(require.resolve('../auth-live.js'),'utf8');
 for(const tag of js.match(/<input id="email"[^>]+>/g)){assert.doesNotMatch(tag,/value=|readonly|disabled/);assert.match(tag,/type="email"/);}
 assert.equal(js.match(/<input id="email"/g).length,2);
 assert.doesNotMatch(js,/@gmail|@example|AIGEN_PREVIEW_TEST_EMAILS/);
 for(const route of ['login','member','register'])assert.match(readFileSync(require.resolve('../'+route+'.html'),'utf8'),/src="\/auth-live\.js"/);
});


test('workshop endpoints bind Supabase calls to the verified guardian and reject invented eligibility',async()=>{
 const env={AIGEN_WORKSHOP_RSVP:"enabled"}, cookie="__Host-aigen-session="+token;
 const member=randomUUID(),seat=randomUUID();
 const details={member_id:member,name:"Ayu",age:12,day:"2026-12-19",consent:true,rules:true};
 let record=null, booking=null, cap=false;
 const h=run((url,options)=>{
  if(url.endsWith("/user"))return json(identity());
  assert.equal(options.headers.Authorization,"Bearer "+token);
  const u=new URL(url),isMember=u.pathname.endsWith("/community_members");
  if(options.method==="GET"){
   assert.equal(u.searchParams.get("guardian_user_id"),"eq."+id);
   return json(isMember?(record?[record]:[]):(booking?[booking]:[]));
  }
  assert.equal(options.headers.Prefer,"return=representation");
  if(options.method==="DELETE"){
   assert.equal(u.searchParams.get("guardian_user_id"),"eq."+id);
   assert.equal(u.searchParams.get("id"),"eq."+seat);
   const saved=booking;booking=null;return json(saved?[saved]:[]);
  }
  const payload=JSON.parse(options.body);
  assert.equal(payload.guardian_user_id,id);
  if(isMember){
   assert.equal(payload.rules_version,"community-rules-2026-12-v1");
   assert.equal(payload.age_at_joining,12);
   record=payload;return json([record],201);
  }
  if(cap)return json({code:"23514",message:"workshop_day_full"},400);
  booking={id:seat,member_id:member,event_day:details.day};return json([booking],201);
 },env);
 const call=(action,body)=>invoke(h,action,{method:"POST",headers:{cookie},body});
 assert.equal((await invoke(run(block),"workshop")).statusCode,404);
 assert.equal((await invoke(h,"workshop")).statusCode,401);
 assert.equal((await call("reserve",{...details,guardian_user_id:id})).statusCode,400);
 assert.equal((await call("reserve",{...details,rules:false})).statusCode,400);
 assert.equal((await call("reserve",{...details,age:16})).statusCode,400);
 cap=true; assert.deepEqual(JSON.parse((await call("reserve",details)).text),{error:"full",membership_saved:true});
 assert.ok(record);assert.equal(booking,null);
 cap=false; assert.equal((await call("reserve",details)).statusCode,200);
 assert.equal(JSON.parse((await call("reserve",details)).text).reservation.already_reserved,true);
 assert.deepEqual(JSON.parse((await call("cancel",{id:seat})).text),{cancelled:true});
 assert.ok(record);assert.equal(booking,null);
 const dash=JSON.parse((await invoke(h,"workshop",{headers:{cookie}})).text).workshop;
 assert.equal(dash.days[0].remaining,null);
 assert.equal(dash.profiles[0].student,"Ayu");
 assert.deepEqual(dash.registrations,[]);
});
