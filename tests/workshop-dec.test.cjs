// Run with node --test tests/workshop-dec.test.cjs
const {workshopStore}=require('../lib/workshop-store.js');
const assert=require('node:assert/strict');
const test=require('node:test');
test("December RSVP lifecycle",async()=>{
const now=Date.now;Date.now=()=>Date.parse("2026-12-13T16:00:00+08:00");
try {
const id="aeef1d8c-3c50-4b9c-8afe-12d68cb9eefe",member_id="aeef1d8c-3c50-4b9c-8afe-12d68cb9eeff";
let bookings=[],full=false;
const request=async(url,options={})=>{
 const ok=rows=>({ok:true,json:async()=>rows});
 if(options.method!=="POST")assert.ok(url.includes("guardian_user_id=eq."+id));
 if(url.includes("community_members"))return ok([{id:member_id,student_name:"Example",age_at_joining:12,rules_accepted:true,guardian_consent:true,rules_version:"community-rules-2026-12-v1"}]);
 if(options.method==="POST"){
  if(full)return {ok:false,status:400,json:async()=>({code:"23514",message:"workshop_day_full"})};
  assert.equal(options.data.guardian_user_id,id);
  bookings.push({id,...options.data});
 }else if(options.method==="DELETE"){const old=bookings;bookings=[];return ok(old)}
 return ok(bookings);
};
const call=(action,body)=>workshopStore({action,id,request,body});
const payload={member_id,day:"2026-12-19",consent:true,rules:true};
assert.equal((await call("workshop")).data.workshop.days.length,2);
assert.equal((await call("reserve",{...payload,consent:false})).status,400);
assert.equal((await call("reserve",payload)).data.reservation.already_reserved,false);
assert.equal((await call("reserve",payload)).data.reservation.already_reserved,true);
payload.day="2026-12-20";
assert.equal((await call("reserve",payload)).data.error,"other_day");
assert.equal((await call("cancel",{id})).data.cancelled,true);
full=true;
assert.equal((await call("reserve",payload)).data.error,"full");
full=false;
assert.equal((await call("reserve",payload)).data.reservation.day,payload.day);
Date.now=()=>Date.parse("2026-12-20T16:00:00+08:00");
assert.equal((await call("reserve",payload)).data.error,"closed");
}finally{Date.now=now}
});