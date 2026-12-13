"use strict";
// Keep child names out of auth metadata, URLs, email templates and browser JS storage.
// The draft is encrypted before it leaves the server. A fresh key accompanies only
// the adult's signup; a verified matching account and the original browser are needed.
const {randomBytes,createCipheriv,createDecipheriv}=require("node:crypto");
const {family}=require("../profile-fields.js");
const NAME="__Host-aigen-children=";
function cookie(value,age){
  return NAME+value+"; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age="+age;
}
function seal(data,email){
  const key=randomBytes(32),iv=randomBytes(12);
  const cipher=createCipheriv("aes-256-gcm",key,iv);
  cipher.setAAD(Buffer.from(email));
  const body=Buffer.concat([cipher.update(JSON.stringify(data),"utf8"),cipher.final()]);
  const value=Buffer.concat([iv,cipher.getAuthTag(),body]).toString("base64url");
  if(value.length>3800)throw Error("large_draft");
  return {key:key.toString("base64url"),cookie:cookie(value,3600)};
}
function open(header,key,email){
  if(typeof key!=="string"||!/^[A-Za-z0-9_-]{43}$/.test(key))return null;
  try{
    const parts=(header||"").split(";").map(x=>x.trim()).filter(x=>x.startsWith(NAME));
    if(parts.length!==1||parts[0].length>3840)return null;
    const bytes=Buffer.from(parts[0].slice(NAME.length),"base64url");
    const cipher=createDecipheriv("aes-256-gcm",Buffer.from(key,"base64url"),bytes.subarray(0,12));
    cipher.setAAD(Buffer.from(email));cipher.setAuthTag(bytes.subarray(12,28));
    const body=Buffer.concat([cipher.update(bytes.subarray(28)),cipher.final()]).toString("utf8");
    const data=family(JSON.parse(body));
    return data?.seen===0?data:null;
  }catch{return null;}
}
module.exports={seal,open,clear:cookie("",0)};
