(()=>{
 "use strict";
 const words={
 en:{
  dates:["Sat, 19 Dec 2026","Sun, 20 Dec 2026"],left:"left",of:"of",taken:"booked",full:"Full",closed:"Closed",
  limit:"Up to 2 seats per family across both days. Each child attends one day.",loading:"Checking seats…",retry:"Refresh availability",
  schedule:"10 am–12 pm · Lesson / 12–2 pm · Lunch break / 2–4 pm · Practical & competition (Malaysia time)",
  count:"How many children are attending?",day:"Workshop day",child:"Child",name:"Child’s name",age:"Age",rel:"Your relationship to this child",father:"Father",mother:"Mother",guardian:"Guardian",
  select:"Select",who:"Who is attending?",add:"Add a new child",agree:"I am the parent or guardian of each child listed and consent to their membership and participation. I accept the",
  submit:"Confirm booking",success:"Booking confirmed",seats:"Your confirmed seats",cancel:"Cancel seat",cancelQ:"Cancel this seat? Your child’s membership will stay active.",cancelled:"Seat cancelled.",
  error:"We couldn’t confirm the result. Refresh and check your reservations before trying again.",busy:"Checking your request…",
  duplicate:"Please select each child only once. If the child has a profile, select it from the list.",family:"Your family already has two seats across the weekend.",
  sold:"There aren’t enough places for this group. Check availability and choose another day.",invalid:"Check each child’s name, age (10–15) and your relationship.",
  prep:"Before you come, sign up for either Claude or ChatGPT with your own email and test your login on each laptop. Parents should operate the AI account.",
  reference:"Booking reference",again:"Refresh bookings"
 },
 zh:{
  dates:["12 月 19 日（周六）","12 月 20 日（周日）"],left:"剩余",of:"共",taken:"已订",full:"已满",closed:"已结束",
  limit:"每个家庭周末两天合计最多 2 个名额。每名孩子限参加一天。",loading:"正在查询余位…",retry:"重新查询余位",
  schedule:"10:00–12:00 课程 / 12:00–14:00 午休 / 14:00–16:00 实作与比赛（马来西亚时间）",
  count:"有几名孩子参加？",day:"活动日期",child:"孩子",name:"孩子姓名",age:"年龄",rel:"你与这名孩子的关系",father:"父亲",mother:"母亲",guardian:"监护人",
  select:"请选择",who:"哪位孩子参加？",add:"添加新孩子",agree:"我是以上孩子的家长或监护人，同意为他们登记会员及参加活动，并接受",
  submit:"确认预约",success:"预约成功",seats:"已确认的名额",cancel:"取消这个名额",cancelQ:"确认取消这个名额？孩子的会员资料会保留。",cancelled:"名额已取消。",
  error:"暂时无法确认结果。请刷新并查看已有预约，再决定是否重试。",busy:"正在处理…",
  duplicate:"请勿重复选择同一名孩子。已登记的孩子请从名单中选择。",family:"你家已订满本周末的两个名额。",
  sold:"当天剩余名额不足。请查看余位并选择其他日期。",invalid:"请核对孩子的姓名、年龄（10–15 岁）以及你与孩子的关系。",
  prep:"请家长用自己的邮箱提前注册 Claude 或 ChatGPT 其中一个账号，并在每台电脑上测试登录。上课时由家长操作 AI 账号。",
  reference:"预约编号",again:"刷新预约记录"
 },
 ms:{
  dates:["Sabtu, 19 Dis 2026","Ahad, 20 Dis 2026"],left:"baki",of:"daripada",taken:"ditempah",full:"Penuh",closed:"Ditutup",
  limit:"Maksimum 2 tempat bagi setiap keluarga untuk kedua-dua hari digabungkan. Setiap anak hanya boleh hadir sehari.",loading:"Menyemak tempat…",retry:"Semak semula tempat",
  schedule:"10 pagi–12 tengah hari · Kelas / 12–2 petang · Rehat / 2–4 petang · Amali dan pertandingan (waktu Malaysia)",
  count:"Berapa orang anak yang akan hadir?",day:"Tarikh bengkel",child:"Anak",name:"Nama anak",age:"Umur",rel:"Hubungan anda dengan anak ini",father:"Bapa",mother:"Ibu",guardian:"Penjaga",
  select:"Pilih",who:"Siapa yang akan hadir?",add:"Tambah anak baharu",agree:"Saya ibu bapa atau penjaga setiap anak di atas. Saya bersetuju dengan keahlian dan penyertaan mereka serta menerima",
  submit:"Sahkan tempahan",success:"Tempahan berjaya",seats:"Tempat yang disahkan",cancel:"Batalkan tempat",cancelQ:"Batalkan tempat ini? Keahlian anak akan dikekalkan.",cancelled:"Tempat dibatalkan.",
  error:"Keputusan belum dapat disahkan. Muat semula dan semak tempahan sebelum mencuba lagi.",busy:"Sedang diproses…",
  duplicate:"Pilih setiap anak sekali sahaja. Jika sudah berdaftar, pilih nama anak daripada senarai.",family:"Keluarga anda sudah menempah dua tempat hujung minggu ini.",
  sold:"Tempat tidak mencukupi untuk kumpulan ini. Semak baki dan pilih tarikh lain.",invalid:"Semak nama, umur (10–15 tahun) dan hubungan anda dengan setiap anak.",
  prep:"Daftar akaun Claude atau ChatGPT menggunakan e-mel sendiri dan uji log masuk pada setiap komputer riba sebelum hadir. Ibu bapa perlu mengendalikan akaun AI.",
  reference:"Rujukan tempahan",again:"Muat semula tempahan"
 }};
 const byDay=(t,d)=>t.dates[d==="2026-12-19"?0:1];
 const node=(tag,text,cls)=>{
   const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;
 };
 function action(text,fn){
   const b=node("button",text,"seat-action");b.type="button";b.onclick=fn;return b;
 }
 window.paintSeats=async function(box,lang,days){
   if(!box||!box.isConnected)return;
   const t=words[lang],key=Symbol();box.current=key;
   if(!box.children.length)box.textContent=t.loading;
   try{
     if(!days){
       const res=await fetch("/api/availability",{cache:"no-store",credentials:"omit",redirect:"error",signal:AbortSignal.timeout(14000)});
       if(!res.ok)throw Error();
       days=(await res.json()).days;
     }
     if(!box.isConnected||key!==box.current)return;
     if(!Array.isArray(days)||days.length!==2)throw Error();
     const grid=node("div",undefined,"seat-grid");
     for(const d of days){
       const card=node("div",undefined,"seat-day");
       const remain=lang==="zh"?"剩余 "+d.remaining+" / "+d.capacity+" 席":lang==="ms"?"Baki "+d.remaining+" daripada "+d.capacity:d.remaining+" of "+d.capacity+" left";
       const taken=lang==="zh"?"已订 "+d.booked+" 席":d.booked+" "+t.taken;
       const status=!d.open?t.closed:!d.remaining?t.full:remain;
       card.append(node("span",byDay(t,d.day)),node("strong",status),node("small",taken+(!d.open||!d.remaining?" / "+d.capacity:"")));
       grid.append(card);
     }
     box.replaceChildren(grid,node("p",t.limit,"seat-limit"));
     if(box.onSeats)box.onSeats(days);
   }catch{
     if(box.isConnected&&key===box.current)box.replaceChildren(action(t.retry,()=>window.paintSeats(box,lang)),node("p",t.limit,"seat-limit"));
   }
 };
 if(document.body.dataset.page==="home"){
   const renew=()=>{const b=document.querySelector("[data-days]");if(b&&!document.hidden)window.paintSeats(b,document.documentElement.lang.split("-")[0]);};
   setInterval(renew,60000);document.addEventListener("visibilitychange",renew);
 }
 window.mountBooking=async function(scope,lang,api,active,info,common){
   const t=words[lang],notes=window.gameWorkshopNotes(lang);
   let state,busy=false;
   scope.hidden=false;scope.textContent=t.loading;
   const reload=()=>location.reload();
   try{
     const r=await api("workshop");if(!active())return;
     if(r.status===403){
       const link=node("a",common.member);link.href="/?setup=1";
       scope.replaceChildren(node("p",info.parent),link);return;
     }
     if(!r.ok)throw Error();
     state=(await r.json()).workshop;if(!active())return;
     draw("");
   }catch{if(active())scope.replaceChildren(node("p",t.error),action(t.again,reload));}
   function draw(message){
     let {registrations,profiles,days}=state;
     const available=profiles.filter(p=>!registrations.some(r=>r.student_id===p.id));
     const remaining=Math.max(0,2-registrations.length);
     scope.replaceChildren();
     const status=node("div",message);status.dataset.workshopStatus="";status.setAttribute("role","status");status.tabIndex=-1;
     const box=node("div");box.dataset.days="";
     scope.append(status,node("h2","AI Game Creator Workshop"),node("strong",info.venue),node("p",t.schedule),box);
     const receipt=node("section",undefined,"booking-receipt");
     if(registrations.length){
       receipt.append(node("h3",t.seats+" · "+registrations.length+" / 2"));
       for(const seat of registrations){
         const item=node("div",undefined,"seat-item");
         const role=["father","mother","guardian"].includes(seat.relationship)?t[seat.relationship]:"";
         item.append(node("strong",byDay(t,seat.day)),node("div",[seat.student,t.age+" "+seat.age,role].filter(Boolean).join(" · ")),
          node("small",t.reference+" · "+seat.id.slice(0,8).toUpperCase()),action(t.cancel,()=>{
           if(!busy&&window.confirm(t.cancelQ))send("cancel",{id:seat.id});
          }));
         receipt.append(item);
       }
       scope.append(receipt);
     }
     const kit=node("div");kit.innerHTML=notes.checklist;
     if(registrations.length){
       kit.querySelector("ol li:last-child").textContent=t.prep;
       kit.querySelector(".kit-guide")?.remove();
       scope.append(kit);
     }
     const form=node("form");form.dataset.workshopForm="";form.autocomplete="off";
     function field(parent,label,opts){
       const field=node("label",label,"field");
       const input=node(opts?"select":"input");input.required=true;
       if(opts)for(const [value,title] of opts)input.add(new Option(title,value));
       field.append(input);parent.append(field);return input;
     }
     const blank=["",t.select];
     if(remaining){
       const top=node("div",undefined,"seat-inputs");form.append(top);
       const count=field(top,t.count,remaining===2?[["1","1"],["2","2"]]:[["1","1"]]);
       const day=field(top,t.day,[blank]);
       const kids=[];
       for(let i=0;i<remaining;i++){
         const group=node("fieldset");group.append(node("legend",t.child+" "+(i+1)));form.append(group);
         const select=field(group,t.who,[...(available.length?[blank]:[]),...available.map(p=>[p.id,p.student+" · "+p.age]),["new",t.add]]);
         const name=field(group,t.name);name.maxLength=60;name.autocomplete="off";
         const row=node("div",undefined,"seat-inputs");group.append(row);
         const age=field(row,t.age,[blank,...[10,11,12,13,14,15].map(n=>[String(n),String(n)])]);
         const relationship=field(row,t.rel,[blank,...["father","mother","guardian"].map(key=>[key,t[key]])]);
         const choose=()=>{
           const selected=available.find(p=>p.id===select.value);
           name.value=selected?selected.student:"";age.value=selected?String(selected.age):"";
           name.readOnly=age.disabled=select.value!=="new";
           name.parentNode.hidden=row.hidden=!select.value;
           relationship.value="";
         };
         select.onchange=choose;choose();
         kids.push({group,select,name,age,relationship});
       }
       const accept=node("input");accept.type="checkbox";accept.required=true;
       const agree=node("label",undefined,"seat-consent"),rules=node("a",common.rules);
       rules.href="/rules";rules.target="_blank";rules.rel="noopener";
       const desc=node("span",t.agree+" ");desc.append(rules);agree.append(accept,desc);
       const submit=node("button",t.submit,"btn");submit.type="submit";
       const warning=node("p");warning.setAttribute("role","alert");
       form.append(agree,warning,submit);scope.append(form);
       const sync=()=>{
         const n=Number(count.value),old=day.value;
         kids.forEach(({group},i)=>{group.hidden=group.disabled=i>=n;});
         day.replaceChildren(new Option(t.select,""));
         for(const d of days){
           const option=new Option(byDay(t,d.day),d.day);
           option.disabled=!d.open||d.remaining<n;day.add(option);
           if(!option.disabled&&old===d.day)day.value=old;
         }
         const enough=days.some(d=>d.open&&d.remaining>=n);
         warning.textContent=enough?"":days.some(d=>d.open)?t.sold:t.closed;
         submit.disabled=!enough||busy;
       };
       count.onchange=sync;box.onSeats=latest=>{days=latest;sync();};sync();
       form.onsubmit=event=>{
         event.preventDefault();if(busy||!form.reportValidity())return;
         const children=kids.slice(0,Number(count.value)).map(k=>({
           member_id:k.select.value==="new"?null:k.select.value,name:k.name.value.trim(),age:Number(k.age.value),relationship:k.relationship.value
         }));
         if(children.some(c=>!c.name||/[\p{Cc}\p{N}<>@]/u.test(c.name))){warning.textContent=t.invalid;return;}
         if(new Set(children.map(c=>c.name.toLowerCase()+"|"+c.age)).size!==children.length){warning.textContent=t.duplicate;return;}
         send("reserve",{children,day:day.value,rules:accept.checked,consent:accept.checked});
       };
     }else scope.append(node("p",t.family,"seat-limit"));
     if(!registrations.length)scope.append(kit);
     window.paintSeats(box,lang,days);
     if(message)status.focus();
     async function send(op,payload){
       if(busy||!box.isConnected)return;
       busy=true;status.textContent=t.busy;status.focus();
       const buttons=[...scope.querySelectorAll("button:not(:disabled)")];buttons.forEach(b=>b.disabled=true);
       try{
         const res=await api(op,payload),data=await res.json();
         if(!box.isConnected)return;
         if(!res.ok){
           const error={family_limit:t.family,already_booked:t.duplicate,existing_student_match:t.duplicate,closed:t.closed,
             workshop_day_full:t.sold,invalid_request:t.invalid,relationship_required:t.invalid,workshop_requires_eligible_member:t.invalid}[data.error];
           if(!error)throw Error();
           status.replaceChildren(node("span",error),action(t.again,reload));status.focus();
           await window.paintSeats(box,lang);return;
         }
         if(op==="reserve"){
           if(data.reservations?.length!==payload.children.length)throw Error();
           for(const r of data.reservations){
             if(!profiles.some(p=>p.id===r.student_id))profiles.push({id:r.student_id,student:r.student,age:r.age});
           }
           state.registrations=registrations.concat(data.reservations);
         }else{
           if(!data.cancelled)throw Error();
           state.registrations=registrations.filter(r=>r.id!==payload.id);
         }
         const changed=op==="reserve"?payload.day:registrations.find(r=>r.id===payload.id).day;
         const delta=op==="reserve"?data.reservations.length:-1;
         state.days=days.map(d=>d.day===changed?{...d,booked:d.booked+delta,remaining:Math.max(0,d.remaining-delta)}:d);
         busy=false;draw(op==="reserve"?t.success:t.cancelled);
         await window.paintSeats(scope.querySelector("[data-days]"),lang);
       }catch{
         if(box.isConnected){status.replaceChildren(node("p",t.error),action(t.again,reload));status.focus();}
       }finally{
         busy=false;
         if(box.isConnected){buttons.forEach(b=>b.disabled=false);if(box.onSeats)box.onSeats(days);}
       }
     }
   }
 };
})();
