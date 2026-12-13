"use strict";
const {randomBytes,createHash}=require("node:crypto");
const {workshopStore}=require("../lib/workshop-store.js");
const profiles=require("../profile-fields.js");
const PROJECT_FINGERPRINT="401a57d0ca6d7ed10be1ad363943492c9c7ab10001cbf663d9eaa0d3aeff5654";
const COOKIE="__Host-aigen-session";
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const JWT=/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
const ADDRESS=/^[a-z0-9][a-z0-9._+%-]{0,63}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
function address(value) {
  if(typeof value!=="string") return "";
  const email=value.trim().toLowerCase();
  return email.length<=254&&ADDRESS.test(email)?email:"";
}
const MAX_AGE=900, PROVIDER_MAX_AGE=3600, PKCE="__Host-aigen-confirm";
const FLOW=/^[A-Za-z0-9_-]{22}$/;
const URL_PART=/^[A-Za-z0-9_-]{16,128}$/;
const proofCookie=(flow,value,age)=>PKCE+"-"+flow+"="+value+"; Path=/; Max-Age="+age+"; Secure; HttpOnly; SameSite=Lax";
function pkceValue(h,flow) {
 if(typeof h!=="string"||!FLOW.test(flow||""))return null;
 const prefix=PKCE+"-"+flow+"=";
 const entries=h.split(";").map(x=>x.trim()).filter(x=>x.startsWith(prefix)).map(x=>x.slice(prefix.length));
 return entries.length===1&&/^[A-Za-z0-9_-]{43}$/.test(entries[0])?entries[0]:null;
}
function config(e) {
  if(e.VERCEL_ENV!=="production"||e.AIGEN_LIVE_AUTH!=="enabled") return null;
  const url=e.AIGEN_SUPABASE_URL||"", key=e.AIGEN_SUPABASE_PUBLISHABLE_KEY||"";
  if(createHash("sha256").update(url).digest("hex")!==PROJECT_FINGERPRINT||!/^sb_publishable_[A-Za-z0-9_-]{12,}$/.test(key)) return null;
  return {url,key,host:"www.ai-generation.my",signup:e.AIGEN_LIVE_SIGNUP==="enabled",workshop:e.AIGEN_WORKSHOP_RSVP==="enabled"};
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
    if(headers.host!==c.host) return reply(403,{error:"not_allowed"});
    let uri; try{uri=new URL(req.url,"https://"+headers.host);}catch{return reply(400,{error:"invalid_request"});}
    const action=uri.searchParams.get("action");
    const callback=action==="confirm";
    if(headers["sec-fetch-site"]&&!["same-origin","none"].includes(headers["sec-fetch-site"])&&!callback) return reply(403,{error:"not_allowed"});
    const methods={status:"GET",login:"POST",session:"GET",home:"GET",profile:"POST",logout:"POST",signup:"POST",confirm:"GET",workshop:"GET",reserve:"POST",cancel:"POST"};
    if(!Object.hasOwn(methods,action)||(!callback&&uri.searchParams.size!==1)) return reply(404,{error:"not_found"});
    if(req.method!==methods[action]) {
      res.setHeader("Allow",methods[action]); return reply(405,{error:"not_allowed"});
    }
    if(req.method==="POST"&&(headers.origin!=="https://"+headers.host||!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(headers["content-type"]||""))) return reply(403,{error:"not_allowed"});
    async function upstream(path,{token,data,method="GET",prefer}={}) {
      const headers={apikey:c.key,Accept:"application/json"};
      if(token)headers.Authorization="Bearer "+token;
      if(data)headers["Content-Type"]="application/json";
      if(prefer)headers.Prefer=prefer;
      return fetchImpl(c.url+path,{method,headers,body:data?JSON.stringify(data):undefined,redirect:"error",cache:"no-store",signal:AbortSignal.timeout(7000)});
    }
    async function member(token,expectedEmail) {
      const identity=await upstream("/auth/v1/user",{token});
      if([400,401,403].includes(identity.status)) return null;
      if(!identity.ok) throw new Error("provider_unavailable");
      const user=await identity.json();
      const email=address(user?.email);
      if(!UUID.test(user?.id||"")||!email||(expectedEmail&&email!==expectedEmail)||!user.email_confirmed_at||user.is_anonymous!==false) return null;
      return {email,id:user.id,pending:profiles.normalize(user.user_metadata?.pending_profile)};
    }
    const table="/rest/v1/account_profiles";
    const ownerPath=user=>table+"?user_id=eq."+user.id;
    async function readProfile(user,token,summary=false) {
      const fields=summary?"full_name":profiles.keys.join(",");
      const result=await upstream(ownerPath(user)+"&select="+fields,{token});
      if(!result.ok)throw new Error("profile_unavailable");
      const rows=await result.json();
      if(!Array.isArray(rows))throw new Error("profile_unavailable");
      return rows[0]||null;
    }
    // Before confirmation there is no authenticated database role. Import once with the
    // verified owner's JWT. A retry must never overwrite a later edit, even across tabs.
    async function importProfile(user,token) {
      if(!user.pending)return;
      const inserted=await upstream(table+"?on_conflict=user_id",{token,method:"POST",
        data:{user_id:user.id,...user.pending},prefer:"resolution=ignore-duplicates,return=minimal"});
      if(!inserted.ok)throw new Error("profile_unavailable");
      // Remove the staging field only after the write. Retry cleanup on the next login.
      await upstream("/auth/v1/user",{method:"PUT",token,data:{data:{pending_profile:null}}}).catch(()=>{});
    }
    const saved=readToken(headers.cookie);
    try {
      if(action==="status")return reply(200,{signup:c.signup,workshop:c.workshop});
      if(callback) {
        if(!c.signup) return reply(404,{error:"unavailable"});
        const code=uri.searchParams.get("code"), flow=uri.searchParams.get("flow"), verifier=pkceValue(headers.cookie,flow);
        let next="/login?confirmation=try_again";
        if(uri.searchParams.size===3&&URL_PART.test(code||"")&&verifier) {
          const verified=await upstream("/auth/v1/token?grant_type=pkce",{method:"POST",data:{auth_code:code,code_verifier:verifier}});
          if(verified.ok) {
            const answer=await verified.json();
            if(answer?.user?.email_confirmed_at&&answer.user.is_anonymous===false&&address(answer.user.email)) next="/login?confirmation=done";
          }
        }
        res.setHeader("Location",next);
        res.setHeader("Referrer-Policy","no-referrer");
        return reply(303,{},null,next.endsWith("=done")?proofCookie(flow,"",0):null);
      }
      if(action==="logout") {
        if(saved) {
          const out=await upstream("/auth/v1/logout?scope=local",{token:saved,method:"POST"});
          if(!out.ok&&![401,403].includes(out.status)) return reply(503,{error:"unavailable"},["",0]);
        }
        return reply(200,{ok:true},["",0]);
      }
      if(action==="home"||action==="session") {
        const user=saved?await member(saved):null;
        if(!user) return action==="home"?reply(200,{member:null},saved?["",0]:null):reply(401,{error:"sign_in_required"},["",0]);
        const row=await readProfile(user,saved,action==="home");
        if(action==="home")return reply(200,{member:{name:row?.full_name||""}});
        return reply(200,{member:{email:user.email,profile:row}});
      }
      if(Number(headers["content-length"])>2048) return reply(413,{error:"invalid_request"});
      let body=req.body;
      if(typeof body==="string"&&Buffer.byteLength(body)<=2048) {try{body=JSON.parse(body);}catch{body=null;}}
      if(action==="profile") {
        const user=saved?await member(saved):null;
        if(!user)return reply(401,{error:"sign_in_required"},["",0]);
        // The email is only a stale-tab check. The owner comes from Supabase Auth.
        if(address(body?.email)!==user.email)return reply(409,{error:"account_changed"});
        const profile=profiles.normalize(body?.profile);
        if(!profile||Object.keys(body).sort().join(",")!=="editing,email,profile"||typeof body.editing!=="boolean")
          return reply(400,{error:"invalid_profile"});
        const edit=body.editing,columns="select="+profiles.keys.join(",");
        const result=await upstream(edit?ownerPath(user)+"&"+columns:table+"?"+columns,
          {method:edit?"PATCH":"POST",token:saved,prefer:"return=representation",data:edit?profile:{user_id:user.id,...profile}});
        if(result.status===409)return reply(409,{error:"account_changed"});
        if(!result.ok)return reply(503,{error:"profile_unavailable"});
        const row=profiles.normalize((await result.json())[0]);
        if(!row)return reply(409,{error:"account_changed"});
        return reply(200,{name:row.full_name});
      }
      if(["workshop","reserve","cancel"].includes(action)) {
        if(!c.workshop) return reply(404,{error:"unavailable"});
        const guardian=saved?await member(saved):null;
        if(!guardian) return reply(401,{error:"sign_in_required"},["",0]);
        const outcome=await workshopStore({action,id:guardian.id,body,request:(path,opts)=>upstream(path,{...opts,token:saved})});
        return reply(outcome.status,outcome.data);
      }
      const email=typeof body?.email==="string"&&body.email.length<=256?address(body.email):"";
      const password=body?.password;
      const isSignup=action==="signup", expected=isSignup?"accepted,email,password,profile":"email,password";
      if(!body||Array.isArray(body)||Object.keys(body).sort().join(",")!==expected||!email||typeof password!=="string"||password.length<(isSignup?12:1)||Buffer.byteLength(password)>72||(isSignup&&body.accepted!==true))
        return reply(400,{error:"invalid_request"});
      if(isSignup) {
        if(!c.signup) return reply(404,{error:"unavailable"});
        const profile=profiles.normalize(body.profile);
        if(!profile)return reply(400,{error:"invalid_profile"});
        const verifier=randomBytes(32).toString("base64url");
        const challenge=createHash("sha256").update(verifier).digest("base64url");
        const flow=randomBytes(16).toString("base64url");
        const redirect="https://"+c.host+"/api/auth-confirm?flow="+flow;
        // Record the notice shown at sign-up. User metadata is never an authorization source.
        const signupData={pending_profile:profile,community_rules_version:"community-rules-2026-12-v1", accepted_at:new Date().toISOString()};
        const sent=await upstream("/auth/v1/signup?redirect_to="+encodeURIComponent(redirect),{method:"POST",data:{email,password,data:signupData,code_challenge:challenge,code_challenge_method:"s256"}});
        if(sent.status===429)return reply(429,{error:"try_later"});
        if(!sent.ok) {
          const failure=await sent.json().catch(()=>({}));
          if(failure.code==="email_address_not_authorized")return reply(403,{error:"limited_delivery"});
          if(failure.code==="weak_password")return reply(422,{error:"password_policy"});
          if(failure.code==="email_address_invalid")return reply(400,{error:"invalid_request"});
          if(failure.code==="user_already_exists")return reply(202,{ok:true});
          return reply(503,{error:"unavailable"});
        }
        const payload=await sent.json();
        if(!UUID.test(payload?.user?.id||payload?.id||""))return reply(503,{error:"unavailable"});
        if(payload?.access_token||payload?.session) {
          if(payload?.user?.email_confirmed_at&&address(payload.user.email)===email)
            return reply(200,{ok:true,sign_in:true});
          return reply(503,{error:"unavailable"});
        }
        return reply(202,{ok:true},null,proofCookie(flow,verifier,1800));
      }
      const response=await upstream("/auth/v1/token?grant_type=password",{data:{email,password},method:"POST"});
      if([400,401,403,422].includes(response.status)) return reply(401,{error:"sign_in_required"},["",0]);
      if(response.status===429) return reply(429,{error:"try_later"},["",0]);
      if(!response.ok) return reply(503,{error:"unavailable"},["",0]);
      const {access_token,expires_in}=await response.json();
      if(typeof access_token!=="string"||access_token.length>=3700||!JWT.test(access_token)||!Number.isInteger(expires_in)||expires_in<60||expires_in>PROVIDER_MAX_AGE)
        return reply(503,{error:"unavailable"},["",0]);
      const owner=await member(access_token,email);
      if(!owner) return reply(401,{error:"sign_in_required"},["",0]);
      await importProfile(owner,access_token);
      return reply(200,{ok:true},[access_token,Math.min(expires_in,MAX_AGE)]);
    } catch {
      return reply(503,{error:"unavailable"},["",0]);
    }
  };
}
module.exports=createHandler();
module.exports.createHandler=createHandler;
