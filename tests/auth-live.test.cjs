const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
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
const profile={account_type:'normal',full_name:'QA Member',age_group:'35-44',mobile:'0100000000',area:'QA Area',gender:'female'};
const register=(h,email,accepted=true)=>invoke(h,'signup',{method:'POST',body:{email,password,accepted,profile}});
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
  if(u.includes('/rest/v1/')){
    assert.equal(o.headers.Authorization,'Bearer '+token);
    assert.ok(new URL(u).searchParams.get('user_id')==='eq.'+id || new URL(u).searchParams.get('guardian_user_id')==='eq.'+id);
    return json(u.includes('/account_profiles')?[profile]:[]);
  }
  assert.match(u,/logout/);return new Response(null,{status:204});
 });
 const signed=await login(h,'different@outlook.test');assert.equal(signed.statusCode,200);assert.match(signed.headers['Set-Cookie'],/Secure; HttpOnly; SameSite=Strict/);assert.ok(!signed.text.includes(token));
 const cookie=signed.headers['Set-Cookie'].split(';')[0];
 const member=await invoke(h,'session',{headers:{cookie}});assert.deepEqual(JSON.parse(member.text),{member:{email:'different@outlook.test',profile,children:[],pending:null}});assert.match(member.headers['Cache-Control'],/no-store/);
 const out=await invoke(h,'logout',{method:'POST',headers:{cookie},body:{}});assert.equal(out.statusCode,200);assert.match(out.headers['Set-Cookie'],/Max-Age=0/);
 assert.equal((await invoke(h,'session')).statusCode,401);
 assert.deepEqual(calls,['/auth/v1/token','/auth/v1/user','/auth/v1/user','/rest/v1/account_profiles','/rest/v1/family_member_ages','/auth/v1/logout']);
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
 for(const route of ['login','member','register'])assert.match(readFileSync(require.resolve('../'+route+'.html'),'utf8'),/src="\/auth-live\.js(?:\?v=[a-z0-9]+)?"/);
});


test('retired workshop endpoints stay closed for guests and signed-in members', async()=>{
 const h=run(block,{AIGEN_WORKSHOP_RSVP:'enabled'});
 for(const action of ['workshop','availability','reserve','cancel']){
  for(const headers of [{},{cookie:'__Host-aigen-session='+token}]){
   const result=await invoke(h,action,{headers,method:['reserve','cancel'].includes(action)?'POST':'GET'});
   assert.equal(result.statusCode,410);
   assert.deepEqual(JSON.parse(result.text),{error:'closed'});
  }
 }
});

test('provider outage, validation failure and duplicate email never create a session or tell a parent to confirm',async()=>{
 for(const [code,status,expected] of [['unexpected_failure',500,503],['email_address_not_authorized',403,403],['email_exists',422,409],['over_email_send_rate_limit',429,429]]){
  const h=run(()=>json({code,msg:'internal provider error'},status));
  const result=await register(h,'new@school.test');
  assert.equal(result.statusCode,expected);
  assert.equal(result.headers['Set-Cookie'],undefined);
  assert.equal(JSON.parse(result.text).ok,undefined);
  assert.doesNotMatch(result.text,/internal provider error/);
 }
});

test('parent completes registration only after email verification and password login', async()=>{
 const email='parent@school.test',adult={...profile,account_type:'parent'};
 const family={children:[{name:'QA Learner',age:12}],consent:true,seen:0};
 let meta,flow,challenge,confirmed=false,saved=false;
 const h=run((u,o)=>{
  const url=new URL(u),body=o.body&&JSON.parse(o.body);
  if(url.pathname==='/auth/v1/signup'){
   assert.equal(body.email,email);
   assert.equal(body.data.pending_profile.account_type,'parent');
   assert.doesNotMatch(o.body,/QA Learner/);
   meta=body.data;
   flow=new URL(url.searchParams.get('redirect_to')).searchParams.get('flow');
   challenge=body.code_challenge;
   return json({id,identities:[{id}]});
  }
  if(url.searchParams.get('grant_type')==='pkce'){
   assert.equal(createHash('sha256').update(body.code_verifier).digest('base64url'),challenge);
   confirmed=true;
   return json({user:identity(email)});
  }
  if(url.searchParams.get('grant_type')==='password'){
   return confirmed?json({access_token:token,expires_in:3600}):json({error_code:'email_not_confirmed'},400);
  }
  assert.equal(o.headers.Authorization,'Bearer '+token);
  if(url.pathname==='/auth/v1/user'){
   if(o.method==='PUT')meta={};
   return json({...identity(email),user_metadata:meta});
  }
  if(url.pathname==='/rest/v1/account_profiles')return json(saved?[adult]:[]);
  assert.equal(url.pathname,'/rest/v1/rpc/save_parent_profile');
  assert.equal(confirmed,true);
  assert.deepEqual(body.p_profile,adult);
  assert.deepEqual(body.p_children,family.children);
  assert.equal(body.p_consent,true);
  assert.equal(body.p_mode,'import');
  saved=true;
  return json('saved');
 });
 const signup=await invoke(h,'signup',{method:'POST',body:{email,password,accepted:true,profile:adult,family}});
 assert.equal(signup.statusCode,202);
 const cookies=signup.headers['Set-Cookie'];
 assert.equal(cookies.length,2);
 assert.doesNotMatch(JSON.stringify(cookies),/QA Learner|__Host-aigen-session/);
 const headers={cookie:cookies.map(c=>c.split(';')[0]).join('; ')};
 assert.equal((await login(h,email)).statusCode,401);
 assert.equal(saved,false);
 const done=await invoke(h,'confirm',{headers,query:'&flow='+flow+'&code=mock-email-code-12345'});
 assert.equal(done.headers.Location,'/login?confirmation=done');
 const signed=await invoke(h,'login',{headers,method:'POST',body:{email,password}});
 assert.equal(signed.statusCode,200);
 assert.deepEqual(JSON.parse(signed.text),{ok:true});
 assert.equal(saved,true);
 assert.deepEqual(meta,{});
 assert.match(signed.headers['Set-Cookie'][0],/HttpOnly; SameSite=Strict/);
});
