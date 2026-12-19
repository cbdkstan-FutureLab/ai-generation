"use strict";
const {randomBytes,createHash}=require("node:crypto");
const {boardArgs}=require("../lib/community-board.js");
const drafts=require("../lib/family-draft.js");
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
const CARD=/^(AG[0-9]{8})\.[a-zA-Z0-9_-]{24}$/;
const memberLogin=id=>id.toLowerCase()+"@members.invalid";
const cardOpen=()=>Date.now()<Date.parse("2026-12-20T18:00:00+08:00");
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
  return {url,key,host:"www.ai-generation.my",signup:e.AIGEN_LIVE_SIGNUP==="enabled",publicMail:e.AIGEN_MAIL_DELIVERY==="verified"};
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
    // Workshop registration is managed off site. Old tabs must not read availability or submit changes.
    if(["reserve","cancel","workshop","availability"].includes(action))return reply(410,{error:"closed"});
    const methods={claim:"POST",board:"POST",status:"GET",login:"POST",session:"GET",home:"GET",profile:"POST",children:"POST",logout:"POST",signup:"POST",confirm:"GET"};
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
      const code=user.app_metadata?.family_card;
      const cardId=typeof code==="string"&&/^AG[0-9]{8}$/.test(code)&&memberLogin(code)===email?code:null;
      if(email.endsWith("@members.invalid")&&!cardId)return null;
      return {email,cardId,contact:cardId?address(user.app_metadata.unverified_contact):null,id:user.id,registeredAt:user.created_at,pending:profiles.normalize(user.user_metadata?.pending_profile),draftKey:user.user_metadata?.family_draft_key};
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
    async function readFamily(user,token) {
      const path="/rest/v1/family_member_ages?guardian_user_id=eq."+user.id+
        "&select=student_name,age_at_joining,registered_on,estimated_age&order=registered_on.asc,id.asc";
      const response=await upstream(path,{token});
      if(!response.ok)throw new Error("family_unavailable");
      const rows=await response.json();
      if(!Array.isArray(rows))throw new Error("family_unavailable");
      return rows;
    }
    async function parentSave(token,profile,family,mode) {
      const result=await upstream("/rest/v1/rpc/save_parent_profile",{method:"POST",token,
        data:{p_profile:profile,p_children:family.children,p_seen:family.seen,p_consent:family.consent,p_mode:mode}});
      if(result.status===409)return "stale";
      if(!result.ok)throw new Error("family_unavailable");
      return result.json();
    }
    async function clearPending(token) {
      await upstream("/auth/v1/user",{method:"PUT",token,data:{data:{pending_profile:null,family_draft_key:null}}}).catch(()=>{});
    }
    async function importProfile(user,token) {
      if(!user.pending)return {};
      const parent=user.pending.account_type==="parent";
      const draft=parent?drafts.open(headers.cookie,user.draftKey,user.email):null;
      // A pending Auth draft must never be able to replace a finished profile.
      if(await readProfile(user,token,true)){
        await clearPending(token);
        return {imported:!!draft};
      }
      // Do not finalize an incomplete parent if the encrypted child draft expired.
      if(parent&&!draft)return {setup:true};
      if(draft){
        const result=await parentSave(token,user.pending,draft,"import");
        if(!["saved","existing"].includes(result))throw new Error("family_unavailable");
      }else{
        const inserted=await upstream(table+"?on_conflict=user_id",{token,method:"POST",
          data:{user_id:user.id,...user.pending},prefer:"resolution=ignore-duplicates,return=minimal"});
        if(!inserted.ok)throw new Error("profile_unavailable");
      }
      await clearPending(token);
      return {imported:!!draft};
    }
    const saved=readToken(headers.cookie);
    try {
      if(action==="status")return reply(200,{signup:c.signup,workshop:false,familyCards:c.signup&&cardOpen(),publicMail:c.signup&&c.publicMail});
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
        const children=await readFamily(user,saved);
        return reply(200,{member:{email:user.email,cardId:user.cardId,contact:user.contact,profile:row,registeredAt:user.registeredAt,children,
          pending:row?null:user.pending}});
      }
      const limit=["profile","children","signup","board","claim"].includes(action)?8192:2048;
      if(Number(headers["content-length"])>limit) return reply(413,{error:"invalid_request"});
      let body=req.body;
      if(typeof body==="string"&&Buffer.byteLength(body)<=limit) {try{body=JSON.parse(body);}catch{body=null;}}
      if(action==="board") {
        const user=saved?await member(saved):null;
        if(!user)return reply(401,{error:"sign_in_required"},["",0]);
        const args=boardArgs(body);
        if(!args)return reply(400,{error:"invalid"});
        const upstreamResult=await upstream("/rest/v1/rpc/community_board",{token:saved,method:"POST",data:args});
        if(!upstreamResult.ok)return reply(503,{error:"unavailable"});
        const answer=await upstreamResult.json();
        if(!answer||typeof answer!=="object")return reply(503,{error:"unavailable"});
        if(answer.error)return reply(["forbidden","members_only"].includes(answer.error)?403:answer.error==="wait"?429:400,{error:answer.error});
        return reply(200,answer);
      }
      if(action==="children") {
        const user=saved?await member(saved):null;
        if(!user)return reply(401,{error:"sign_in_required"},["",0]);
        if(address(body?.email)!==user.email)return reply(409,{error:"account_changed"});
        if(Object.keys(body).sort().join(",")!=="email,family")return reply(400,{error:"invalid_family"});
        const family=profiles.family(body.family,true);
        if(!family)return reply(400,{error:"invalid_family"});
        const parent=await readProfile(user,saved);
        if(parent?.account_type!=="parent")return reply(403,{error:"parent_required"});
        const current=await readFamily(user,saved);
        if(current.length!==family.seen)return reply(409,{error:"account_changed"});
        const key=s=>s.normalize("NFKC").toLowerCase().trim().replace(/ +/g," ");
        const duplicate=family.children.some(c=>current.some(m=>key(m.student_name)===key(c.name)&&
          [m.age_at_joining,m.estimated_age].includes(c.age)));
        if(duplicate)return reply(409,{error:"child_registered"});
        // Never pass adult fields or existing child IDs to an append transaction.
        const outcome=await parentSave(saved,{},family,"append");
        if(outcome==="stale")return reply(409,{error:"account_changed"});
        if(outcome!=="saved")return reply(400,{error:"invalid_family"});
        return reply(201,{registered:family.children.length});
      }
      if(action==="profile") {
        const user=saved?await member(saved):null;
        if(!user)return reply(401,{error:"sign_in_required"},["",0]);
        // The email is only a stale-tab check. The owner comes from Supabase Auth.
        if(address(body?.email)!==user.email)return reply(409,{error:"account_changed"});
        // Creation only. Reject stale tabs, old edit requests and repeat submissions.
        if(body?.editing===true||await readProfile(user,saved,true))
          return reply(409,{error:"profile_locked"});
        const profile=profiles.normalize(body?.profile);
        const keys=Object.keys(body||{}).filter(key=>key!=="editing").sort().join(",");
        if(!profile||keys!==(profile.account_type==="parent"?"email,family,profile":"email,profile")||
           (Object.hasOwn(body,"editing")&&body.editing!==false))
          return reply(400,{error:"invalid_profile"});
        if(profile.account_type==="parent"){
          const family=profiles.family(body.family);
          if(!family)return reply(400,{error:"invalid_family"});
          const outcome=await parentSave(saved,profile,family,"create");
          if(outcome==="stale")return reply(409,{error:"profile_locked"});
          if(outcome!=="saved")return reply(400,{error:"invalid_family"});
        }else{
          const result=await upstream(table,{method:"POST",token:saved,prefer:"return=minimal",
            data:{user_id:user.id,...profile}});
          if(result.status===409)return reply(409,{error:"profile_locked"});
          if(!result.ok)return reply(503,{error:"profile_unavailable"});
        }
        if(user.pending)await clearPending(saved);
        return reply(200,{name:profile.full_name},null,user.draftKey?drafts.clear:null);
      }
      const identifier=typeof body?.email==="string"&&body.email.length<=256?body.email.trim():"";
      const email=action==="login"&&/^AG[0-9]{8}$/i.test(identifier)?memberLogin(identifier):address(identifier);
      const password=body?.password;
      // A physical card authorizes only one new, separate family username.
      // The supplied contact address is never confirmed or used as a credential.
      if(action==="claim"){
        if(!c.signup||!cardOpen())return reply(410,{error:"closed"});
        if(saved&&await member(saved))return reply(409,{error:"signed_in"});
        const match=typeof body?.card==="string"&&CARD.exec(body.card);
        if(!match||Object.keys(body).sort().join(",")!=="accepted,card,email,family,password,profile"||
           !email||email.endsWith(".invalid")||body.accepted!==true)return reply(400,{error:"invalid_request"});
        if(typeof password!=="string"||password.length<12||Buffer.byteLength(password)>72)return reply(422,{error:"password_policy"});
        const profile=profiles.normalize(body.profile);
        const family=profiles.family(body.family);
        if(profile?.account_type!=="parent")return reply(400,{error:"invalid_profile"});
        if(!family||family.seen!==0)return reply(400,{error:"invalid_family"});
        const draft=drafts.seal(family,memberLogin(match[1]));
        const result=await upstream("/functions/v1/family-cards",{
          method:"POST",token:body.card,data:{contact:email,password,profile,accepted:true,draftKey:draft.key}
        });
        if(result.status===201)return reply(201,{created:true},null,draft.cookie);
        if(result.status===409)return reply(409,{error:"used"});
        if(result.status===403||result.status===410)return reply(410,{error:"invalid_card"});
        if(result.status===422)return reply(422,{error:"password_policy"});
        if(result.status===400)return reply(400,{error:"invalid_request"});
        return reply(result.status===429?429:503,{error:"unavailable"});
      }
      const isSignup=action==="signup", expected=isSignup?(body?.profile?.account_type==="parent"?"accepted,email,family,password,profile":"accepted,email,password,profile"):"email,password";
      if(!body||Array.isArray(body)||Object.keys(body).sort().join(",")!==expected||!email||typeof password!=="string"||password.length<(isSignup?12:1)||Buffer.byteLength(password)>72||(isSignup&&body.accepted!==true))
        return reply(400,{error:"invalid_request"});
      if(isSignup) {
        if(email.endsWith("@members.invalid"))return reply(400,{error:"invalid_request"});
        if(!c.signup) return reply(404,{error:"unavailable"});
        const profile=profiles.normalize(body.profile);
        if(!profile)return reply(400,{error:"invalid_profile"});
        const parent=profile.account_type==="parent";
        const family=parent?profiles.family(body.family):null;
        if(parent&&(!family||family.seen!==0))return reply(400,{error:"invalid_family"});
        const draft=family?drafts.seal(family,email):null;
        const verifier=randomBytes(32).toString("base64url");
        const challenge=createHash("sha256").update(verifier).digest("base64url");
        const flow=randomBytes(16).toString("base64url");
        const redirect="https://"+c.host+"/api/auth-confirm?flow="+flow;
        // Record the notice shown at sign-up. User metadata is never an authorization source.
        const signupData={pending_profile:profile,community_rules_version:"community-rules-2026-12-v1", accepted_at:new Date().toISOString()};
        if(draft)signupData.family_draft_key=draft.key;
        const sent=await upstream("/auth/v1/signup?redirect_to="+encodeURIComponent(redirect),{method:"POST",data:{email,password,data:signupData,code_challenge:challenge,code_challenge_method:"s256"}});
        if(sent.status===429)return reply(429,{error:"try_later"});
        if(!sent.ok) {
          const failure=await sent.json().catch(()=>({}));
          const codes=[failure?.code,failure?.error_code];
          if(codes.includes("email_address_not_authorized"))return reply(403,{error:"limited_delivery"});
          if(codes.includes("weak_password"))return reply(422,{error:"password_policy"});
          if(codes.includes("email_address_invalid"))return reply(400,{error:"invalid_request"});
          // Only handle a conflict returned by the normal signup request. Never
          // expose an email lookup endpoint or return the owner's profile.
          if(codes.some(code=>code==="user_already_exists"||code==="email_exists"))
            return reply(409,{error:"email_in_use"});
          return reply(503,{error:"unavailable"});
        }
        const payload=await sent.json();
        if(!UUID.test(payload?.user?.id||payload?.id||""))return reply(503,{error:"unavailable"});
        if(payload?.access_token||payload?.session) {
          if(payload?.user?.email_confirmed_at&&address(payload.user.email)===email)
            return reply(200,{ok:true,sign_in:true},null,draft?.cookie);
          return reply(503,{error:"unavailable"});
        }
        // With confirmation enabled Auth may return a masked signup response.
        // A missing identities property by itself does not establish a conflict.
        const account=payload.user??payload;
        if(Array.isArray(account.identities)&&account.identities.length===0)
          return reply(409,{error:"email_in_use"});
        const proof=proofCookie(flow,verifier,1800);
        return reply(202,{ok:true},null,draft?[proof,draft.cookie]:proof);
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
      const result=await importProfile(owner,access_token);
      return reply(200,result.setup?{ok:true,setup:true}:{ok:true},[access_token,Math.min(expires_in,MAX_AGE)],result.imported?drafts.clear:null);
    } catch {
      return reply(503,{error:"unavailable"},["",0]);
    }
  };
}
module.exports=createHandler();
module.exports.createHandler=createHandler;
