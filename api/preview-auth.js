"use strict";
const {randomBytes,createHash}=require("node:crypto");
const BRANCH="feature/approved-community-portal-preview";
const PREVIEW_PROJECT_FINGERPRINT="5d625f23251bf728df185262d0fa839be832b7c2493f3a09cf0675d3eb4c5de2";
const COOKIE="__Host-ag-preview";
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const JWT=/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const SYNTHETIC_EMAIL=/^[a-z0-9][a-z0-9._+-]{0,63}@aigen\.example$/;
const ADDRESS=/^[a-z0-9][a-z0-9._+%-]{0,63}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
function address(value) {
  if(typeof value!=="string") return "";
  const email=value.trim().toLowerCase();
  return email.length<=254&&ADDRESS.test(email)?email:"";
}
const ALIAS=/^[A-Za-z0-9][A-Za-z0-9 _-]{0,39}$/;
const MAX_AGE=900, PROVIDER_MAX_AGE=3600, PKCE="__Host-ag-pkce";
const URL_PART=/^[A-Za-z0-9_-]{16,128}$/;
const proofCookie=(value,age)=>PKCE+"="+value+"; Path=/; Max-Age="+age+"; Secure; HttpOnly; SameSite=Lax";
function pkceValue(h) {
 if(typeof h!=="string")return null;
 const entries=h.split(";").map(x=>x.trim()).filter(x=>x.startsWith(PKCE+"=")).map(x=>x.slice(PKCE.length+1));
 return entries.length===1&&/^[A-Za-z0-9_-]{43}$/.test(entries[0])?entries[0]:null;
}
function config(e) {
  if(e.VERCEL_ENV!=="preview"||e.VERCEL_GIT_COMMIT_REF!==BRANCH||e.AIGEN_PREVIEW_AUTH!=="enabled") return null;
  const url=e.AIGEN_SUPABASE_URL||"", key=e.AIGEN_SUPABASE_PUBLISHABLE_KEY||"";
  const sites=[...new Set([e.VERCEL_URL,e.VERCEL_BRANCH_URL].filter(s=>/^ai-generation-community-[a-z0-9-]+-andrew-team6\.vercel\.app$/.test(s||"")))];
  if(!sites.length||createHash("sha256").update(url).digest("hex")!==PREVIEW_PROJECT_FINGERPRINT||!/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(key)) return null;
  let accepts=email=>SYNTHETIC_EMAIL.test(email);
  if(Object.hasOwn(e,"AIGEN_PREVIEW_TEST_EMAILS")) {
    let configured;
    try{configured=JSON.parse(e.AIGEN_PREVIEW_TEST_EMAILS);}catch{return null;}
    if(!Array.isArray(configured)||!configured.length||configured.length>10) return null;
    const allowed=new Set(configured.map(address));
    if(allowed.has("")||allowed.size!==configured.length) return null;
    accepts=email=>allowed.has(email);
  }
  let tokens;
  try{tokens=JSON.parse(e.AIGEN_SIGNUP_TOKENS||"null");}catch{}
  const signup=Array.isArray(tokens)&&tokens.length>=1&&tokens.length<=4
    &&tokens.every(token=>typeof token==="string"&&/^[a-f0-9]{64}$/.test(token))
    &&new Set(tokens).size===tokens.length
    &&Object.hasOwn(e,"AIGEN_PREVIEW_TEST_EMAILS")&&sites.includes(e.AIGEN_PREVIEW_CALLBACK_HOST)
    ? {tokens,host:e.AIGEN_PREVIEW_CALLBACK_HOST} : null;
  return {url,key,sites,accepts,signup};
}
function cookieValue(value,seconds) {
  return COOKIE+"="+value+"; Path=/; Max-Age="+seconds+"; Secure; HttpOnly; SameSite=Strict";
}
function readToken(h) {
  if(typeof h!=="string") return null;
  const tokens=h.split(";").map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+"=")).map(x=>x.slice(COOKIE.length+1));
  return tokens.length===1&&tokens[0].length<3700&&JWT.test(tokens[0])?tokens[0]:null;
}
function createHandler({env=process.env,fetchImpl=globalThis.fetch}={}) {
  return async function handler(req,res) {
    const reply=(status,data,session,extraCookie)=>{
      res.statusCode=status;
      res.setHeader("Cache-Control","private, no-store, max-age=0");
      res.setHeader("Vary","Cookie, Origin");
      res.setHeader("Content-Type","application/json; charset=utf-8");
      res.setHeader("X-Content-Type-Options","nosniff");
      res.setHeader("X-Robots-Tag","noindex, nofollow");
      if(session||extraCookie)res.setHeader("Set-Cookie",session&&extraCookie?[cookieValue(...session),extraCookie]:session?cookieValue(...session):extraCookie);
      res.end(JSON.stringify(data));
    };
    const c=config(env);
    if(!c) return reply(404,{error:"unavailable"},["",0]);
    const headers=req.headers||{};
    if(!c.sites.includes(headers.host)) return reply(403,{error:"not_allowed"});
    let uri; try{uri=new URL(req.url,"https://"+headers.host);}catch{return reply(400,{error:"invalid_request"});}
    const action=uri.searchParams.get("action");
    const callback=action==="confirm";
    if(headers["sec-fetch-site"]&&!["same-origin","none"].includes(headers["sec-fetch-site"])&&!callback) return reply(403,{error:"not_allowed"});
    const methods={login:"POST",session:"GET",logout:"POST",signup:"POST",confirm:"GET"};
    if(!Object.hasOwn(methods,action)||(!callback&&uri.searchParams.size!==1)) return reply(404,{error:"not_found"});
    if(req.method!==methods[action]) {
      res.setHeader("Allow",methods[action]); return reply(405,{error:"not_allowed"});
    }
    if(req.method==="POST"&&(headers.origin!=="https://"+headers.host||!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(headers["content-type"]||""))) return reply(403,{error:"not_allowed"});
    async function upstream(path,{token,data,method="GET"}={}) {
      const headers={apikey:c.key,Accept:"application/json"};
      if(token)headers.Authorization="Bearer "+token;
      if(data)headers["Content-Type"]="application/json";
      return fetchImpl(c.url+path,{method,headers,body:data?JSON.stringify(data):undefined,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(7000)});
    }
    async function member(token,expectedEmail) {
      const identity=await upstream("/auth/v1/user",{token});
      if([400,401,403].includes(identity.status)) return null;
      if(!identity.ok) throw new Error("provider_unavailable");
      const user=await identity.json();
      const email=address(user?.email);
      if(!UUID.test(user?.id||"")||!c.accepts(email)||(expectedEmail&&email!==expectedEmail)||!user.email_confirmed_at||user.is_anonymous!==false) return null;
      const query=new URLSearchParams({select:"user_id,alias",user_id:"eq."+user.id,limit:"2"});
      const row=await upstream("/rest/v1/preview_members?"+query,{token});
      if([401,403].includes(row.status)) return null;
      if(!row.ok) throw new Error("database_unavailable");
      const users=await row.json();
      if(!Array.isArray(users)||users.length!==1||users[0]?.user_id!==user.id||!ALIAS.test(users[0]?.alias||"")) return null;
      return {alias:users[0].alias};
    }
    const saved=readToken(headers.cookie);
    try {
      if(callback) {
        if(!c.signup||headers.host!==c.signup.host) return reply(404,{error:"unavailable"});
        const code=uri.searchParams.get("code"), verifier=pkceValue(headers.cookie);
        let next="/login?confirmation=try_again";
        if(uri.searchParams.size===2&&URL_PART.test(code||"")&&verifier) {
          const verified=await upstream("/auth/v1/token?grant_type=pkce",{method:"POST",data:{auth_code:code,code_verifier:verifier}});
          if(verified.ok) {
            const answer=await verified.json();
            if(answer?.user?.email_confirmed_at&&answer.user.is_anonymous===false&&c.accepts(address(answer.user.email))) next="/login?confirmation=done";
          }
        }
        res.setHeader("Location",next);
        res.setHeader("Referrer-Policy","no-referrer");
        return reply(303,{},null,proofCookie("",0));
      }
      if(action==="logout") {
        if(saved) {
          const out=await upstream("/auth/v1/logout?scope=local",{token:saved,method:"POST"});
          if(!out.ok&&![401,403].includes(out.status)) return reply(503,{error:"unavailable"},["",0]);
        }
        return reply(200,{ok:true},["",0]);
      }
      if(action==="session") {
        const allowed=saved?await member(saved):null;
        return allowed?reply(200,{member:allowed}):reply(401,{error:"sign_in_required"},["",0]);
      }
      if(Number(headers["content-length"])>2048) return reply(413,{error:"invalid_request"});
      let body=req.body;
      if(typeof body==="string"&&Buffer.byteLength(body)<=2048) {try{body=JSON.parse(body);}catch{body=null;}}
      const email=typeof body?.email==="string"&&body.email.length<=256?address(body.email):"";
      const password=body?.password;
      if(!body||Array.isArray(body)||Object.keys(body).sort().join(",")!=="email,password"||!c.accepts(email)||typeof password!=="string"||password.length<12||Buffer.byteLength(password)>72)
        return reply(400,{error:"invalid_request"},["",0]);
      if(action==="signup") {
        if(!c.signup||headers.host!==c.signup.host) return reply(404,{error:"unavailable"});
        const verifier=randomBytes(32).toString("base64url");
        const challenge=createHash("sha256").update(verifier).digest("base64url");
        const redirect="https://"+c.signup.host+"/api/preview-confirm";
        let payload;
        for(const token of c.signup.tokens){
          const sent=await upstream("/auth/v1/signup?redirect_to="+encodeURIComponent(redirect),{method:"POST",data:{email,password,code_challenge:challenge,code_challenge_method:"s256",data:{preview_admission:"v2."+token}}});
          if(sent.status===429)return reply(429,{error:"try_later"});
          const data=await sent.json();
          if(!sent.ok){
            if(sent.status===403&&[data?.msg,data?.message].includes("Preview signup is not available for this request."))continue;
            return reply(503,{error:"unavailable"});
          }
          payload=data;
          break;
        }
        if(!payload)return reply(503,{error:"unavailable"});
        if(payload?.access_token||payload?.session) return reply(503,{error:"unavailable"});
        return reply(202,{ok:true},null,proofCookie(verifier,1800));
      }
      const response=await upstream("/auth/v1/token?grant_type=password",{data:{email,password},method:"POST"});
      if([400,401,403,422].includes(response.status)) return reply(401,{error:"sign_in_required"},["",0]);
      if(response.status===429) return reply(429,{error:"try_later"},["",0]);
      if(!response.ok) return reply(503,{error:"unavailable"},["",0]);
      const {access_token,expires_in}=await response.json();
      if(typeof access_token!=="string"||access_token.length>=3700||!JWT.test(access_token)||!Number.isInteger(expires_in)||expires_in<60||expires_in>PROVIDER_MAX_AGE)
        return reply(503,{error:"unavailable"},["",0]);
      if(!await member(access_token,email)) return reply(401,{error:"sign_in_required"},["",0]);
      return reply(200,{ok:true},[access_token,Math.min(expires_in,MAX_AGE)]);
    } catch {
      return reply(503,{error:"unavailable"},["",0]);
    }
  };
}
module.exports=createHandler();
module.exports.createHandler=createHandler;
