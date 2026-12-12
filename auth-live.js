(()=>{"use strict";
const I={"en":{"locale":"en-MY","home":"Home","rules":"Community Rules","privacy":"Privacy","login":"Sign in","register":"Create an account","member":"My account","email":"Email","password":"Password","submit":"Sign in","leave":"Sign out","gate":"Use your own email address.","pending":"Checking…","deny":"Check your email and password, and confirm your email before signing in.","down":"Account access is not available right now.","throttle":"Too many attempts. Try again later.","label":"Signed in as","welcome":"You can sign out at any time.","signoutError":"Sign-out could not be confirmed. Please try again.","create":"Register","checkMail":"If this address can be registered, a confirmation email will arrive. Open the link in this browser.","confirmed":"Email confirmed. You can sign in now.","confirmFailed":"Email confirmation did not finish. Open the link in the browser where you registered or register again.","consent":"I agree to the Community Rules.","note":"Use an email address you can access. Do not submit a child’s personal information."},"zh":{"locale":"zh-Hans","home":"首页","rules":"社群守则","privacy":"隐私说明","login":"登录","register":"注册账号","member":"我的账号","email":"邮箱","password":"密码","submit":"登录","leave":"退出登录","gate":"请使用你自己的邮箱地址。","pending":"正在验证…","deny":"请检查邮箱和密码，并在登录前确认邮箱。","down":"账号服务暂未开放或暂不可用。","throttle":"尝试次数过多，请稍后再试。","label":"当前登录邮箱","welcome":"你可以随时退出。","signoutError":"无法确认是否退出成功，请重试。","create":"注册","checkMail":"如果此邮箱可以注册，你将收到确认邮件。请用当前浏览器打开链接。","confirmed":"邮箱已确认，现在可以登录。","confirmFailed":"邮箱确认未完成。请用注册时的浏览器打开链接，或重新注册。","consent":"我同意遵守社群守则。","note":"请使用你可以查收邮件的地址，不要填写孩子的个人资料。"},"ms":{"locale":"ms-MY","home":"Laman utama","rules":"Peraturan Komuniti","privacy":"Privasi","login":"Log masuk","register":"Cipta akaun","member":"Akaun saya","email":"E-mel","password":"Kata laluan","submit":"Log masuk","leave":"Log keluar","gate":"Gunakan alamat e-mel anda sendiri.","pending":"Sedang menyemak…","deny":"Semak e-mel dan kata laluan anda, dan sahkan e-mel sebelum log masuk.","down":"Akses akaun tidak tersedia buat masa ini.","throttle":"Terlalu banyak percubaan. Cuba lagi nanti.","label":"Log masuk sebagai","welcome":"Anda boleh log keluar pada bila-bila masa.","signoutError":"Log keluar tidak dapat disahkan. Cuba lagi.","create":"Daftar","checkMail":"Jika alamat ini boleh didaftarkan, anda akan menerima e-mel pengesahan. Buka pautan dalam pelayar ini.","confirmed":"E-mel disahkan. Anda boleh log masuk sekarang.","confirmFailed":"E-mel belum disahkan. Buka pautan dalam pelayar asal atau daftar semula.","consent":"Saya bersetuju dengan Peraturan Komuniti.","note":"Gunakan e-mel yang boleh anda akses. Jangan masukkan maklumat peribadi kanak-kanak."}};
const root=document.querySelector("[data-app]"),page=document.body.dataset.page;
document.body.classList?.add("auth-context");
if(!root||!["login","register","member"].includes(page))return;
const W={
 en:{title:"AI Game Creator Workshop",schedule:"19–20 December · 10am–12pm lesson · 2pm–4pm practical and competition",intro:"A parent or guardian with a verified account can enroll a student as a community member and reserve their workshop day.",name:"Student’s preferred first name",band:"Age group",day:"Workshop day",consent:"I’m the parent or guardian and consent to this student joining the community and attending the workshop.",rules:"I’ve read and accept the Community Rules for this registration.",submit:"Confirm membership and reserve a seat",mine:"My registrations",remaining:"seats left",full:"This day is full.",closed:"Registration is not open yet.",success:"Membership and seat confirmed.",existing:"This student already has a seat for this day.",failed:"Could not reserve the seat. Check the details and try again.",loading:"Checking available places…",pick:"Select a day",none:"No seats reserved yet.",dates:{"2026-12-19":"Saturday, 19 December","2026-12-20":"Sunday, 20 December"}},
 zh:{title:"AI 游戏创作工作坊",schedule:"12 月 19–20 日 · 上午 10 点至中午 12 点上课 · 下午 2–4 点实作与比赛",intro:"家长或监护人验证自己的邮箱后，可为孩子登记成为会员并预约参加日期。",name:"孩子常用名（只填名字）",band:"年龄组",day:"参加日期",consent:"我是家长或监护人，同意让这名孩子加入社群及参加工作坊。",rules:"我已阅读并同意本次报名适用的社群守则。",submit:"确认入会并预约名额",mine:"我的报名",remaining:"个名额",full:"当天名额已满。",closed:"报名尚未开放。",success:"已确认入会和工作坊名额。",existing:"这名孩子当天已有名额。",failed:"未能预约，请检查资料后再试。",loading:"正在确认剩余名额…",pick:"请选择日期",none:"还没有预约名额。",dates:{"2026-12-19":"12 月 19 日（周六）","2026-12-20":"12 月 20 日（周日）"}},
 ms:{title:"Bengkel Pencipta Permainan AI",schedule:"19–20 Disember · 10 pagi–12 tengah hari kelas · 2–4 petang amali dan pertandingan",intro:"Ibu bapa atau penjaga yang telah mengesahkan akaun boleh mendaftarkan pelajar sebagai ahli dan menempah hari bengkel.",name:"Nama pertama panggilan pelajar",band:"Kumpulan umur",day:"Hari bengkel",consent:"Saya ibu bapa atau penjaga dan bersetuju pelajar ini menyertai komuniti dan bengkel.",rules:"Saya telah membaca dan bersetuju dengan Peraturan Komuniti bagi pendaftaran ini.",submit:"Sahkan keahlian dan tempah tempat",mine:"Pendaftaran saya",remaining:"tempat lagi",full:"Hari ini sudah penuh.",closed:"Pendaftaran belum dibuka.",success:"Keahlian dan tempat disahkan.",existing:"Pelajar ini sudah ada tempat pada hari tersebut.",failed:"Tempat tidak dapat ditempah. Semak butiran dan cuba lagi.",loading:"Menyemak kekosongan…",pick:"Pilih hari",none:"Tiada tempahan lagi.",dates:{"2026-12-19":"Sabtu, 19 Disember","2026-12-20":"Ahad, 20 Disember"}}
};
const FAMILIES={en:{choose:"Choose a saved student or add another",another:"Add another student",match:"A saved student has the same name and age. Add a different child with these details? Choose Cancel to use the saved profile.",reuse:"Select the saved student to check or reuse their registration.",notice:"Membership can be saved even if the day is full. Your seat is confirmed only when it appears under My registrations."},zh:{choose:"请选择已有学员或添加另一名",another:"添加另一名学员",match:"已有同姓名、同年龄的学员。确定要添加另一名孩子？选「取消」可使用已有资料。",reuse:"请选择已有学员，查看或继续预约。",notice:"即使当天已满，会员资料仍可能保存。名额以「我的报名」显示为准。"},ms:{choose:"Pilih pelajar sedia ada atau tambah seorang lagi",another:"Tambah seorang lagi",match:"Ada pelajar dengan nama dan umur yang sama. Tambah seorang lagi? Pilih Batal untuk guna profil sedia ada.",reuse:"Pilih profil sedia ada untuk menyemak atau meneruskan pendaftaran.",notice:"Keahlian boleh disimpan walaupun hari itu penuh. Tempat disahkan hanya apabila tertera dalam Pendaftaran saya."}};
const W2={
 en:{age:"Age in years",agePick:"Select age (10–15)",student:"Student profile",newStudent:"Add a student",cancel:"Cancel seat",confirmCancel:"Cancel this workshop seat? The student will stay a community member.",cancelled:"Seat cancelled. Membership is unchanged.",wait:"Select a day to check availability.",full:"This day is full. The student’s membership was saved, but no seat was booked.",uncertain:"Membership was saved. The seat is not confirmed; check My registrations before retrying.",separate:"Membership and seat confirmation are separate. A full day does not cancel membership."},
 zh:{age:"年龄（周岁）",agePick:"请选择年龄（10–15 岁）",student:"学员资料",newStudent:"添加学员",cancel:"取消名额",confirmCancel:"确定取消这个名额？孩子仍是社群会员。",cancelled:"名额已取消，会员资格不变。",wait:"请选择日期，提交时会检查名额。",full:"当天已满。会员资料已保存，但未预约到名额。",uncertain:"会员资料已保存。名额尚未确认，请先查看「我的报名」再重试。",separate:"会员登记与名额确认是两步。名额已满不会取消会员资格。"},
 ms:{age:"Umur dalam tahun",agePick:"Pilih umur (10–15 tahun)",student:"Profil pelajar",newStudent:"Tambah pelajar",cancel:"Batalkan tempat",confirmCancel:"Batalkan tempat ini? Pelajar kekal sebagai ahli komuniti.",cancelled:"Tempat telah dibatalkan. Keahlian tidak berubah.",wait:"Pilih hari untuk semak tempat semasa pendaftaran.",full:"Hari ini penuh. Keahlian disimpan, tetapi tempat belum ditempah.",uncertain:"Keahlian disimpan. Tempat belum disahkan; semak pendaftaran sebelum cuba lagi.",separate:"Keahlian dan tempahan adalah berasingan. Hari yang penuh tidak membatalkan keahlian."}
};
function workshopMessage(scope,text){const e=scope.querySelector("[data-workshop-status]");if(e)e.textContent=text;}
async function loadWorkshop(id,notice="",refreshOnly=false){
 const scope=$("[data-workshop]");
 if(!scope||id!==version||!current)return;
 const w=W[lang], d=I[lang], copy=W2[lang], family=FAMILIES[lang];
 try{
  const res=await api("workshop");
  if(id!==version||!scope.isConnected||!current)return;
  if(res.status===404){scope.hidden=true;scope.replaceChildren();return;}
  if(!res.ok)throw new Error();
  const state=(await res.json()).workshop;
  if(id!==version||!current)return;
  if(refreshOnly&&scope.querySelector("form")?.matches(":focus-within"))return;
  const rs=Array.isArray(state?.registrations)?state.registrations:[];
  const ds=(Array.isArray(state?.days)?state.days:[]).filter(x=>Object.hasOwn(w.dates,x.day)&&x.open===true);
  const ps=Array.isArray(state?.profiles)?state.profiles:[];
  scope.hidden=false;
  scope.innerHTML='<h2>'+w.title+'</h2><p>'+w.schedule+'</p><p>'+w.intro+'</p><p>'+copy.separate+'</p><ul data-days></ul><form data-workshop-form hidden><div class="field"><label for="student-profile">'+copy.student+'</label><select id="student-profile" name="profile" required></select></div><div class="field" data-new-name><label for="student-name">'+w.name+'</label><input id="student-name" name="name" type="text" maxlength="60" autocomplete="off" required></div><div class="field" data-new-age><label for="student-age">'+copy.age+'</label><select id="student-age" name="age" required></select></div><div class="field"><label for="workshop-day">'+w.day+'</label><select id="workshop-day" name="day" required></select></div><div class="field"><label><input name="consent" type="checkbox" required> '+w.consent+'</label></div><div class="field"><label><input name="rules" type="checkbox" required> '+w.rules+'</label><p class="small"><a href="/rules">'+d.rules+'</a> · <a href="/privacy">'+d.privacy+'</a></p></div><p class="small">'+family.notice+'</p><button type="submit" class="btn">'+w.submit+'</button></form><p data-workshop-status role="status" aria-live="polite"></p><h3>'+w.mine+'</h3><ul data-reservations></ul>';
  const form=scope.querySelector("form"),days=scope.querySelector("[data-days]"),bookings=scope.querySelector("[data-reservations]");
  const add=(dest,value,label)=>{const o=document.createElement("option");o.value=value;o.textContent=label;dest.append(o);};
  add(form.elements.day,"",w.pick);
  add(form.elements.age,"",copy.agePick);
  for(const age of [10,11,12,13,14,15])add(form.elements.age,String(age),String(age));
  if(ps.length)add(form.elements.profile,"",family.choose);
  for(const profile of ps)if(typeof profile.id==="string"&&typeof profile.student==="string")add(form.elements.profile,profile.id,profile.student+" ("+profile.age+")");
  add(form.elements.profile,"new",ps.length?family.another:copy.newStudent);
  let pendingProfile=null;
  const updateProfile=()=>{
    const newStudent=form.elements.profile.value==="new";
    for(const key of ["name","age"]){const input=form.elements[key];input.disabled=!newStudent;const field=input.parentElement;field.hidden=!newStudent;field.classList.toggle("field",newStudent);}
    pendingProfile=null;
  };
  updateProfile();form.elements.profile.addEventListener("change",updateProfile);
  for(const key of ["name","age"])form.elements[key].addEventListener("input",()=>{pendingProfile=null;});
  for(const day of ds){
   const item=document.createElement("li");item.textContent=w.dates[day.day];days.append(item);
   add(form.elements.day,day.day,w.dates[day.day]);
  }
  form.hidden=form.elements.day.options.length<2;
  for(const item of rs){
   if(typeof item.student!=="string"||typeof item.id!=="string"||!Object.hasOwn(w.dates,item.day))continue;
   const li=document.createElement("li");li.textContent=item.student+" · "+w.dates[item.day]+" ";
   const button=document.createElement("button");button.className="btn alt";button.type="button";button.textContent=copy.cancel;
   button.addEventListener("click",async()=>{
    if(button.disabled||!current||!window.confirm(copy.confirmCancel))return;
    button.disabled=true;
    try{const response=await api("cancel",{id:item.id});if(!response.ok)throw new Error();if(button.isConnected&&current)await loadWorkshop(version,copy.cancelled);}
    catch{if(button.isConnected)workshopMessage(scope,w.failed);}finally{button.disabled=false;}
   });
   li.append(button);bookings.append(li);
  }
  if(!bookings.children.length){const li=document.createElement("li");li.textContent=w.none;bookings.append(li);}
  workshopMessage(scope,notice||copy.wait);
  form.addEventListener("submit",async event=>{
   event.preventDefault();const button=form.querySelector("button");
   if(button.disabled||!form.reportValidity()||!current)return;
   button.disabled=true;workshopMessage(scope,w.loading);
   try{
    const selected=form.elements.profile.value;
    const existing=selected==="new"?"":selected;
    if(!selected)return;
    const payload={member_id:existing||(pendingProfile??=crypto.randomUUID()),day:form.elements.day.value,consent:form.elements.consent.checked,rules:form.elements.rules.checked};
    if(!existing){payload.name=form.elements.name.value;payload.age=Number(form.elements.age.value);}
    let sent=await api("reserve",payload);
    let body=await sent.json();if(!form.isConnected||!current)return;
    if(body.error==="existing_student_match"){
     if(!window.confirm(family.match)){await loadWorkshop(version,family.reuse);return;}
     sent=await api("reserve",{...payload,different_student:true});
     body=await sent.json();if(!form.isConnected||!current)return;
    }
    if(sent.ok&&body.reservation)await loadWorkshop(version,body.reservation.already_reserved?w.existing:w.success);
    else if(body.error==="full"||body.membership_saved)await loadWorkshop(version,body.error==="full"?copy.full:copy.uncertain);
    else workshopMessage(scope,w.failed);
   }catch{if(form.isConnected)workshopMessage(scope,w.failed);}finally{button.disabled=false;}
  });
 }catch{
  if(id!==version||!current)return;
  scope.hidden=false;scope.textContent=W[lang].failed;
 }
}
let lang="en",current=null,version=0,timer=0,exitPending=false;
try{const saved=localStorage.getItem("agc-language");if(Object.hasOwn(I,saved))lang=saved;}catch{}
const $=s=>root.querySelector(s);
const status=(key)=>{const e=$("[data-status]");if(e)e.textContent=key?I[lang][key]:"";};
const api=(action,body)=>fetch("/api/auth-live?action="+action,{method:body?"POST":"GET",credentials:"same-origin",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(9000)});
function view(){
 const d=I[lang],title=d[page];
 document.documentElement.lang=d.locale;document.title=title+" · AI Generation Community";
 const links='<a href="/">'+d.home+'</a> <a href="/rules">'+d.rules+'</a> <a href="/privacy">'+d.privacy+'</a>';
 const login='<a class="btn alt" href="/login">'+d.login+'</a>';
 let body='<h1>'+title+'</h1><p>'+d.gate+'</p>';
 if(page==="login")body+='<form data-login method="post" action="/api/auth-live?action=login"><div class="field"><label for="email">'+d.email+'</label><input id="email" type="email" maxlength="254" autocomplete="username" required></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" maxlength="72" autocomplete="current-password" required></div><button class="btn" type="submit" disabled>'+d.submit+'</button></form><p class="small"><a href="/register">'+d.register+'</a></p>';
 if(page==="register")body+='<form data-signup method="post" action="/api/auth-live?action=signup"><div class="field"><label for="email">'+d.email+'</label><input id="email" type="email" maxlength="254" autocomplete="username" required></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" minlength="12" maxlength="72" autocomplete="new-password" required></div><div class="field"><label><input id="accept" type="checkbox" required> '+d.consent+'</label><p class="small"><a href="/rules">'+d.rules+'</a> · <a href="/privacy">'+d.privacy+'</a></p><p class="small">'+d.note+'</p></div><button class="btn" type="submit" disabled>'+d.create+'</button></form>'+login;
 if(page==="member")body+='<div data-private hidden><h2>'+d.label+'</h2><p><strong data-alias></strong></p><p>'+d.welcome+'</p><section data-workshop hidden></section><button class="btn alt" type="button" data-exit>'+d.leave+'</button></div><span data-sign-in>'+login+'</span>';
 root.innerHTML='<header class="mast"><div class="wrap bar"><a class="brand" href="/">AI Generation Community</a><nav aria-label="AI Generation Community">'+links+'<label><select id="language" class="language" aria-label="English / 中文 / Bahasa Malaysia"><option value="en">EN</option><option value="zh">中文</option><option value="ms">BM</option></select></label></nav></div></header><main class="formpage"><section class="wrap '+(page!=="member"?"form-layout":"")+'">'+(page!=="member"?'<aside class="form-art"><img src="/community-workshop.webp" alt="" width="900" height="520"></aside>':"")+'<article class="card">'+body+'<p class="small" role="status" aria-live="polite" data-status></p></article></section></main>';
 $("#language").value=lang;
 $("#language").addEventListener("change",event=>{if(!Object.hasOwn(I,event.target.value))return;lang=event.target.value;try{localStorage.setItem("agc-language",lang);}catch{}view();$("#language").focus();if(page==="member"&&!exitPending)refresh();});
 if(page==="login"){
   $("[data-login]").addEventListener("submit",signIn);
   const confirmation=new URLSearchParams(location.search||"").get("confirmation");
   if(confirmation)status(confirmation==="done"?"confirmed":"confirmFailed");
 }
 if(page==="register")$("[data-signup]").addEventListener("submit",signIn);
 if(page!=="member") {
  const button=$('button[type="submit"]');
  api("status").then(async r=>{
    const state=r.ok?await r.json():null;
    if(!button.isConnected)return;
    if(!state||(page==="register"&&!state.signup)){status("down");return;}
    button.disabled=false;
  }).catch(()=>{if(button.isConnected)status("down");});
 }
 if(page==="member")$("[data-exit]").addEventListener("click",signOut);
}
function showPrivate(member){
 current=member; const scope=$("[data-private]"),alias=$("[data-alias]"),entrance=$("[data-sign-in]");
 if(scope){scope.hidden=!current;alias.textContent=current?.email||"";entrance.hidden=!!current;if(!current)$("[data-workshop]")?.replaceChildren();}
}
async function signIn(ev){
 ev.preventDefault();
 const form=ev.currentTarget, email=form.querySelector("#email"), pw=form.querySelector("#password"), submit=form.querySelector("button");
 if(submit.disabled)return;
 const pair={email:email.value,password:pw.value};
 if(page==="register"){pair.accepted=form.querySelector("#accept").checked;if(!pair.accepted)return;}
 pw.value="";submit.disabled=true;status("pending");
 try{
   const r=await api(page==="register"?"signup":"login",pair);
   if(r.ok){if(page==="register"){status("checkMail");return;}location.replace("/member");return;}
   status(r.status===429?"throttle":r.status===404||r.status>=500?"down":"deny");
 }catch{status("down");}finally{pair.password="";submit.disabled=false;}
}
async function refresh(){
 if(page!=="member"||document.hidden||exitPending)return;
 const wasVisible=!!current;const id=++version;clearTimeout(timer);if(!wasVisible)status("pending");
 try{
   const r=await api("session");
   if(id!==version)return;
   if(!r.ok){showPrivate(null);status(r.status===401?"deny":"down");return;}
   const answer=await r.json();
   if(id!==version)return;
   if(typeof answer?.member?.email!=="string"||!answer.member.email){status("down");return;}
   if(wasVisible&&current.email!==answer.member.email)showPrivate(null);
   showPrivate({email:answer.member.email});status(null);await loadWorkshop(id,"",wasVisible);
   timer=setTimeout(refresh,60000);
 }catch{if(id===version){showPrivate(null);status("down");}}
}
async function signOut(){
 const before=current;exitPending=true;++version;clearTimeout(timer);showPrivate(null);
 try {const r=await api("logout",{});if(!r.ok)throw new Error();location.replace("/login");}
 catch{exitPending=false;showPrivate(before);status("signoutError");timer=setTimeout(refresh,60000);}
}
view();
if(page==="member"){
 addEventListener("pageshow",refresh);
 addEventListener("pagehide",()=>{++version;clearTimeout(timer);showPrivate(null);});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){++version;clearTimeout(timer);showPrivate(null);}else refresh();});
 if(document.readyState==="complete")refresh();
}
})();
