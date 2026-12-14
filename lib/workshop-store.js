"use strict";
const UUID=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const DAY=new Set(["2026-12-19","2026-12-20"]);
const stillOpen=day=>Date.now()<Date.parse(day+"T16:00:00+08:00");
const RULES="community-rules-2026-12-v1";
const MEMBERS="/rest/v1/community_members";
const SEATS="/rest/v1/workshop_registrations";
const result=(status,data)=>({status,data});
const validId=v=>typeof v==="string"&&UUID.test(v);
const cleanName=v=>typeof v==="string"?v.trim().replace(/\s+/g," "):"";
const nameKey=v=>cleanName(v).normalize("NFKC").toLowerCase();
const eligible=v=>Number.isInteger(v)&&v>=10&&v<=15;
const rows=async r=>{if(!r.ok)throw new Error();const v=await r.json();if(!Array.isArray(v))throw new Error();return v;};
const fail=()=>result(503,{error:"unavailable"});
const invalid=()=>result(400,{error:"invalid_request"});
const memberFields="id,student_name,age_at_joining,rules_version,rules_accepted,guardian_consent";
const seatFields="id,member_id,event_day,created_at,relationship";

async function workshopStore({action,id,body,request}) {
 const mine="guardian_user_id=eq."+id;
 const members=(extra="")=>request(MEMBERS+"?"+mine+"&select="+memberFields+extra).then(rows);
 const seats=(extra="")=>request(SEATS+"?"+mine+"&select="+seatFields+extra).then(rows);
 const inventory=async()=>{
  const data=await rows(await request("/rest/v1/rpc/december_availability",{method:"POST",data:{}}));
  if(data.length!==DAY.size)throw Error();
  return [...DAY].map(day=>{
   const {capacity,booked,remaining,open}=data.find(s=>s.day===day);
   if(![capacity,booked,remaining].every(x=>Number.isSafeInteger(x)&&x>=0)||typeof open!=="boolean"||remaining!==Math.max(0,capacity-booked))throw Error();
   return {day,capacity,booked,remaining,open};
  });
 };
 try {
  if(action==="availability")return result(200,{days:await inventory()});
  if(!validId(id))return result(401,{error:"sign_in_required"});
  if(action==="workshop") {
   const [mm,ss,days]=await Promise.all([members("&order=created_at.desc&limit=250"),seats("&order=event_day.asc,created_at.asc&limit=250"),inventory()]);
   const owned=new Map(mm.filter(m=>validId(m.id)&&typeof m.student_name==="string").map(m=>[m.id,m]));
   const profiles=[...owned.values()].filter(m=>eligible(m.age_at_joining)&&m.rules_version===RULES&&m.rules_accepted===true&&m.guardian_consent===true).map(m=>({id:m.id,student:m.student_name,age:m.age_at_joining}));
   const registrations=ss.filter(s=>validId(s.id)&&owned.has(s.member_id)&&DAY.has(s.event_day)).map(s=>({id:s.id,student_id:s.member_id,student:owned.get(s.member_id).student_name,age:owned.get(s.member_id).age_at_joining,day:s.event_day,relationship:s.relationship||null}));
   return result(200,{workshop:{days,profiles,registrations}});
  }
  if(!body||typeof body!=="object"||Array.isArray(body))return invalid();
  if(action==="cancel") {
   if(Object.keys(body).join(",")!=="id"||!validId(body.id))return invalid();
   const rr=await request(SEATS+"?"+mine+"&id=eq."+body.id+"&select=id",{method:"DELETE",prefer:"return=representation"});
   const deleted=await rows(rr);
   return result(200,{cancelled:deleted.some(d=>d.id===body.id)});
  }
  if(action!=="reserve"||Object.keys(body).sort().join(",")!=="children,consent,day,rules"||
     body.consent!==true||body.rules!==true||!DAY.has(body.day)||!Array.isArray(body.children))return invalid();
  if(body.children.length<1||body.children.length>2)return result(400,{error:"family_limit"});
  if(!stillOpen(body.day))return result(409,{error:"closed"});
  const children=[],seen=new Set();
  for(const kid of body.children){
   if(!kid||Object.keys(kid).sort().join(",")!=="age,member_id,name,relationship")return invalid();
   const {age,member_id,relationship}=kid,name=cleanName(kid.name);
   if((member_id!==null&&!validId(member_id))||!eligible(age)||!name||name.length>60||
     /[\p{Cc}\p{N}<>@]/u.test(name)||!["mother","father","guardian"].includes(relationship))return invalid();
   const key=nameKey(name)+"|"+age;
   if(seen.has(key)||member_id&&seen.has(member_id))return result(409,{error:"already_booked"});
   seen.add(key);if(member_id)seen.add(member_id);
   children.push({age,member_id,name,relationship});
  }
  const response=await request("/rest/v1/rpc/reserve_december_workshop",{method:"POST",
    data:{p_children:children,p_day:body.day,p_consent:true,p_rules:true}});
  if(!response.ok){
   const e=await response.json();
   if(e.code==="23505")return result(409,{error:"already_booked"});
   if(["family_limit","closed","workshop_day_full","existing_student_match","already_booked","parent_required",
     "workshop_requires_eligible_member","invalid_request","relationship_required"].includes(e.message))
    return result(409,{error:e.message});
   return fail();
  }
  const confirmed=await rows(response);
  if(confirmed.length!==children.length)return fail();
  const reservations=confirmed.map((r,i)=>{
   const kid=children[i];
   if(!validId(r.id)||!validId(r.student_id)||r.day!==body.day||kid.member_id&&r.student_id!==kid.member_id||
      r.student!==kid.name||r.age!==kid.age||r.relationship!==kid.relationship)throw Error();
   return {id:r.id,student_id:r.student_id,student:r.student,day:r.day,age:r.age,relationship:r.relationship};
  });
  return result(200,{reservations});
 }catch{return fail();}
}
module.exports={workshopStore};
