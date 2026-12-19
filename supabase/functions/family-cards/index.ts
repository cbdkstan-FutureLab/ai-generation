// One-time physical family cards for 20 Dec 2026, Malaysia.
// The bearer capability is the *entire* 144-bit random invite, never the printed ID.
// No real mailbox is confirmed, and the admin API can only create a new internal
// username. Auth's unique constraint makes duplicate / concurrent claims fail.
import invites from "./invites.json" with { type: "json" };
const expires=Date.parse("2026-12-20T18:00:00+08:00");
const reply=(status:number,error?:string)=>Response.json(error?{error}:{created:true},{status,headers:{"Cache-Control":"no-store"}});
const utf8=new TextEncoder();
const text=(s:unknown)=>typeof s==="string"&&s.trim().length>0&&s.length<=80&&/\p{L}/u.test(s)&&!/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(s);
Deno.serve(async(req:Request)=>{
 try {
  if(req.method!=="POST"||new URL(req.url).search)return reply(405,"invalid");
  if(Date.now()>=expires)return reply(410,"closed");
  const match=/^Bearer ((AG[0-9]{8})\.[a-zA-Z0-9_-]{24})$/.exec(req.headers.get("authorization")||"");
  if(!match)return reply(403,"invalid_card");
  const sha=await crypto.subtle.digest("SHA-256",utf8.encode(match[1]));
  const hex=[...new Uint8Array(sha)].map(n=>n.toString(16).padStart(2,"0")).join("");
  if(!invites.includes(hex))return reply(403,"invalid_card");
  if(!req.headers.get("content-type")?.startsWith("application/json")||Number(req.headers.get("content-length"))>4096)return reply(400,"invalid");
  const data=await req.json().catch(()=>null);
  const {password,contact,profile:p,draftKey,accepted}=data||{};
  if(!p||p.account_type!=="parent"||accepted!==true||
    !text(p.full_name)||!text(p.area)||!["male","female"].includes(p.gender)||
    !["18-24","25-34","35-44","45-54","55-64","65+"].includes(p.age_group)||
    typeof p.mobile!=="string"||!/^\+?[0-9]{7,15}$/.test(p.mobile)||
    typeof draftKey!=="string"||!/^[-_A-Za-z0-9]{43}$/.test(draftKey)||
    typeof password!=="string"||password.length<12||utf8.encode(password).length>72||
    typeof contact!=="string"||contact.length>254||!/^[-a-z0-9._+%]+@[a-z0-9.-]+\.[a-z0-9]+$/.test(contact)||
    contact.endsWith(".invalid"))return reply(400,"invalid");
  const member=match[2],email=member.toLowerCase()+"@members.invalid";
  const key=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const base=Deno.env.get("SUPABASE_URL");
  if(!key||!base)return reply(503,"unavailable");
  // Only adult data is accepted. Children travel separately via the signed-in
  // parent's normal RLS-protected transaction. Contact is never a login identity.
  const result=await fetch(base+"/auth/v1/admin/users",{
    method:"POST",redirect:"error",signal:AbortSignal.timeout(8000),
    headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json"},
    body:JSON.stringify({email,email_confirm:true,password,
     app_metadata:{family_card:member,unverified_contact:contact},
     user_metadata:{family_draft_key:draftKey,community_rules_version:"community-rules-2026-12-v1",accepted_at:new Date().toISOString(),
       pending_profile:{account_type:"parent",full_name:p.full_name,gender:p.gender,age_group:p.age_group,area:p.area,mobile:p.mobile}}})
  });
  const answer=await result.json().catch(()=>({}));
  if(result.ok&&answer.id&&answer.email===email)return reply(201);
  if(["email_exists","user_already_exists"].includes(answer.error_code)||result.status===409)return reply(409,"used");
  if(answer.error_code==="weak_password")return reply(422,"password_policy");
  return reply(result.status===429?429:503,"unavailable");
 }catch{return reply(503,"unavailable");}
});
