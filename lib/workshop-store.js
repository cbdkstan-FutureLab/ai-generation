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
const seatFields="id,member_id,event_day,created_at";

async function workshopStore({action,id,body,request}) {
 const mine="guardian_user_id=eq."+id;
 const members=(extra="")=>request(MEMBERS+"?"+mine+"&select="+memberFields+extra).then(rows);
 const seats=(extra="")=>request(SEATS+"?"+mine+"&select="+seatFields+extra).then(rows);
 const booked=(seat,already)=>result(200,{reservation:{id:seat.id,student_id:seat.member_id,day:seat.event_day,reserved_at:seat.created_at,already_reserved:already}});
 try {
  if(action==="workshop") {
   const [mm,ss]=await Promise.all([members("&order=created_at.desc&limit=250"),seats("&order=event_day.asc,created_at.asc&limit=250")]);
   const owned=new Map(mm.filter(m=>validId(m.id)&&typeof m.student_name==="string").map(m=>[m.id,m]));
   const profiles=[...owned.values()].filter(m=>eligible(m.age_at_joining)&&m.rules_version===RULES&&m.rules_accepted===true&&m.guardian_consent===true).map(m=>({id:m.id,student:m.student_name,age:m.age_at_joining}));
   const registrations=ss.filter(s=>validId(s.id)&&owned.has(s.member_id)&&DAY.has(s.event_day)).map(s=>({id:s.id,student_id:s.member_id,student:owned.get(s.member_id).student_name,age:owned.get(s.member_id).age_at_joining,day:s.event_day}));
   return result(200,{workshop:{days:[...DAY].map(day=>({day,open:stillOpen(day),remaining:null})),profiles,registrations}});
  }
  if(!body||typeof body!=="object"||Array.isArray(body))return invalid();
  if(action==="cancel") {
   if(Object.keys(body).join(",")!=="id"||!validId(body.id))return invalid();
   const rr=await request(SEATS+"?"+mine+"&id=eq."+body.id+"&select=id",{method:"DELETE",prefer:"return=representation"});
   const deleted=await rows(rr);
   return result(200,{cancelled:deleted.some(d=>d.id===body.id)});
  }
  const keys=Object.keys(body).sort().join(",");
  if(!(keys==="age,consent,day,member_id,name,rules"||keys==="age,consent,day,different_student,member_id,name,rules"||keys==="consent,day,member_id,rules")||body.consent!==true||body.rules!==true||!validId(body.member_id)||!DAY.has(body.day))return invalid();
  if(!stillOpen(body.day))return result(409,{error:"closed"});
  const creates=keys.startsWith("age,");
  const name=cleanName(body.name), age=body.age;
  if(creates&&(!eligible(age)||!name||name.length>60||/[\p{Cc}\p{N}@]/u.test(name)))return invalid();
  const mm=await members("&id=eq."+body.member_id+"&limit=1");
  let profile=mm[0];
  if(!profile){
   if(!creates)return invalid();
   const saved=await members("&age_at_joining=eq."+age+"&limit=250");
   if(saved.some(m=>m.id!==body.member_id&&m.age_at_joining===age&&nameKey(m.student_name)===nameKey(name))&&body.different_student!==true)
     return result(409,{error:"existing_student_match"});
   const ins=await request(MEMBERS+"?select="+memberFields,{method:"POST",prefer:"return=representation",data:{
    id:body.member_id,guardian_user_id:id,student_name:name,age_at_joining:age,
    rules_accepted:true,rules_version:RULES,guardian_consent:true
   }});
   if(ins.status===409) profile=(await members("&id=eq."+body.member_id+"&limit=1"))[0];
   else profile=(await rows(ins))[0];
  }
  if(!profile||profile.id!==body.member_id||!eligible(profile.age_at_joining)||profile.rules_version!==RULES||profile.rules_accepted!==true||profile.guardian_consent!==true||(creates&&(profile.student_name!==name||profile.age_at_joining!==age)))return invalid();
  const filter="&member_id=eq."+profile.id+"&event_day=in.(2026-12-19,2026-12-20)&limit=1";
  const prior=seat=>seat.event_day===body.day?booked(seat,true):result(409,{error:"other_day"});
  const existing=(await seats(filter))[0];
  if(existing&&validId(existing.id))return prior(existing);
  const ins=await request(SEATS+"?select="+seatFields,{method:"POST",prefer:"return=representation",data:{member_id:profile.id,guardian_user_id:id,event_day:body.day,session_plan:"full_day"}});
  if(ins.ok){
   const seat=(await rows(ins))[0];
   return seat&&validId(seat.id)&&seat.member_id===profile.id&&seat.event_day===body.day?booked(seat,false):fail();
  }
  let err;try{err=await ins.json();}catch{}
  if(ins.status===409||err?.message==="workshop_day_full"){
   const duplicate=(await seats(filter))[0];
   if(duplicate&&validId(duplicate.id))return prior(duplicate);
  }
  if(err?.code==="23514"&&err?.message==="workshop_day_full")return result(409,{error:"full",membership_saved:true});
  return result(503,{error:"seat_unconfirmed",membership_saved:true});
 }catch{return fail();}
}
module.exports={workshopStore};
