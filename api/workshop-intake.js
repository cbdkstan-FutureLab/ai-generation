const {createHmac}=require("node:crypto");
const {isIP}=require("node:net");
const requiredVersion="workshop-review-2026-12-13";
const reviewDb="https://xtiuuixatheorqfeiakw.supabase.co";
const days=new Set(["2026-12-19","2026-12-20"]);
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const receiptFormat=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const keys=new Set(["requestId","day","email","name","age","version","consent","rules","privacy"]);
const config=env=>{
 const host=env.VERCEL_URL??"";
 if(env.VERCEL_ENV!=="preview"||env.AIGEN_WORKSHOP_REVIEW!=="synthetic-only"||!/^ai-generation-community-[a-z0-9-]+\.vercel\.app$/.test(host))return null;
 if(env.AIGEN_INTAKE_DB_URL!==reviewDb||!env.AIGEN_INTAKE_PUBLIC_KEY||!env.AIGEN_INTAKE_SERVER_KEY||String(env.AIGEN_INTAKE_BUCKET_SECRET??"").length<32)return null;
 return {host,db:reviewDb,key:env.AIGEN_INTAKE_SERVER_KEY,publicKey:env.AIGEN_INTAKE_PUBLIC_KEY,secret:env.AIGEN_INTAKE_BUCKET_SECRET};
};
function parse(input) {
 let data;
 try{data=typeof input==="string"?JSON.parse(input):input;}catch{return null;}
 if(!data||Array.isArray(data)||typeof data!=="object"||Object.keys(data).some(k=>!keys.has(k)))return null;
 const {requestId,day,age,version,consent,rules,privacy}=data;
 if(typeof data.email!=="string"||typeof data.name!=="string")return null;
 const email=data.email.trim().toLowerCase(), name=data.name.normalize("NFC").trim();
 // The protected review accepts reserved addresses and explicitly synthetic learner labels only.
 if(!/^[a-z0-9.!#$%&'*+\/=?^_`{|}~-]{1,64}@example\.invalid$/.test(email)||!/^Test [\p{L}\p{N} .'-]{1,55}$/u.test(name))return null;
 if(typeof requestId!=="string"||!uuid.test(requestId)||!days.has(day)||!Number.isInteger(age)||age<10||age>15||version!==requiredVersion||consent!==true||rules!==true||privacy!==true)return null;
 return {requestId,day,email,name,age,version,consent};
}
function createHandler({env=process.env,fetchImpl=fetch}={}){
 return async function handler(req,res){
  const send=(status,data)=>{res.statusCode=status;res.setHeader("Cache-Control","private, no-store");res.setHeader("Content-Type","application/json; charset=utf-8");res.end(JSON.stringify(data));};
  const c=config(env), h=req.headers??{};
  if(!c||h.host!==c.host)return send(404,{ok:false,code:"unavailable"});
  if(req.method!=="POST")return send(405,{ok:false,code:"method"});
  if(h.origin!=="https://"+c.host||!/^application\/json(?:;|$)/i.test(h["content-type"]??""))return send(403,{ok:false,code:"origin"});
  const length=Buffer.byteLength(typeof req.body==="string"?req.body:JSON.stringify(req.body??null));
  if(length>2048)return send(413,{ok:false,code:"invalid"});
  const b=parse(req.body);if(!b)return send(400,{ok:false,code:"invalid"});
  const ip=String(h["x-vercel-forwarded-for"]??"").split(",")[0].trim();
  if(!isIP(ip))return send(503,{ok:false,code:"unavailable"});
  const bucket=createHmac("sha256",c.secret).update(ip).digest("hex");
  try{
   const upstream=await fetchImpl(c.db+"/rest/v1/rpc/save_workshop_application",{method:"POST",redirect:"error",headers:{apikey:c.publicKey,"x-intake-token":c.key,"Content-Type":"application/json"},signal:AbortSignal.timeout(7000),body:JSON.stringify({p_request_id:b.requestId,p_day:b.day,p_email:b.email,p_name:b.name,p_age:b.age,p_version:b.version,p_consent:b.consent,p_bucket:bucket})});
   const result=await upstream.json();
   if(!upstream.ok){
    if(result?.message==="REQUEST_CONFLICT"&&result?.code==="P0001")return send(409,{ok:false,code:"conflict"});
    if(result?.message==="TRY_LATER"&&result?.code==="P0001"){res.setHeader("Retry-After","60");return send(429,{ok:false,code:"rate"});}
    return send(503,{ok:false,code:"unavailable"});
   }
   return typeof result==="string"&&receiptFormat.test(result)?send(200,{ok:true,receipt:result}):send(503,{ok:false,code:"unavailable"});
  }catch{return send(503,{ok:false,code:"unavailable"});}
 };
}
module.exports=createHandler();module.exports.createHandler=createHandler;

