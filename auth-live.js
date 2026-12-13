(()=>{"use strict";
const I={"en":{"locale":"en-MY","home":"Home","rules":"Community Rules","privacy":"Privacy","login":"Sign in","register":"Create an account","member":"My account","email":"Email","password":"Password","submit":"Sign in","leave":"Sign out","gate":"Use your own email address.","pending":"Checking…","deny":"Check your email and password, and confirm your email before signing in.","down":"Account access is not available right now.","throttle":"Too many attempts. Try again later.","label":"Signed in as","welcome":"Your account is active. Explore upcoming community events.","signoutError":"Sign-out could not be confirmed. Please try again.","create":"Register","checkMail":"Check your inbox and spam folder. Open the confirmation link in this browser, then sign in. If you already have an account, sign in below.","confirmed":"Email confirmed. You can sign in now.","confirmFailed":"Try signing in if your email is confirmed. Otherwise, open the newest link in the browser you used to register.","consent":"I am an adult. I accept the Community Rules and have read the privacy notice.","note":"Use your own adult email address.","hint":"Choose a new password of at least 12 characters. Do not use your email password.","invalid":"Check the email address and use a password of at least 12 characters and up to 72 bytes.","events":"See the workshop","unsigned":"Sign in to view your account."},"zh":{"locale":"zh-Hans","home":"首页","rules":"社群守则","privacy":"隐私说明","login":"登录","register":"注册账号","member":"我的账号","email":"邮箱","password":"密码","submit":"登录","leave":"退出登录","gate":"请使用本人的邮箱。","pending":"正在验证…","deny":"请检查邮箱和密码，并在登录前确认邮箱。","down":"账号服务暂未开放或暂不可用。","throttle":"尝试次数过多，请稍后再试。","label":"当前登录邮箱","welcome":"账号已启用，来看看接下来的社群活动。","signoutError":"无法确认是否退出成功，请重试。","create":"注册","checkMail":"请检查收件箱和垃圾邮件，在本浏览器中打开验证链接，再登录。若已有账号，请直接登录。","confirmed":"邮箱已确认，现在可以登录。","confirmFailed":"如果邮箱已确认，请尝试登录。否则，请回到注册时的浏览器打开最新的验证链接。","consent":"我已成年，同意遵守社群守则，并已阅读隐私说明。","note":"请使用成年人的本人邮箱。","hint":"请设置至少 12 个字符的新密码，切勿使用邮箱本身的密码。","invalid":"请检查邮箱，密码至少 12 个字符、最多 72 字节。","events":"查看工作坊","unsigned":"请先登录以查看你的账号。"},"ms":{"locale":"ms-MY","home":"Laman utama","rules":"Peraturan Komuniti","privacy":"Privasi","login":"Log masuk","register":"Cipta akaun","member":"Akaun saya","email":"E-mel","password":"Kata laluan","submit":"Log masuk","leave":"Log keluar","gate":"Gunakan e-mel anda sendiri.","pending":"Sedang menyemak…","deny":"Semak e-mel dan kata laluan anda, dan sahkan e-mel sebelum log masuk.","down":"Akses akaun tidak tersedia buat masa ini.","throttle":"Terlalu banyak percubaan. Cuba lagi nanti.","label":"Log masuk sebagai","welcome":"Akaun anda aktif. Terokai aktiviti komuniti akan datang.","signoutError":"Log keluar tidak dapat disahkan. Cuba lagi.","create":"Daftar","checkMail":"Semak peti masuk dan spam. Buka pautan pengesahan dalam pelayar ini, kemudian log masuk. Jika akaun sudah wujud, terus log masuk.","confirmed":"E-mel disahkan. Anda boleh log masuk sekarang.","confirmFailed":"Cuba log masuk jika e-mel sudah disahkan. Jika belum, buka pautan terkini dalam pelayar yang digunakan semasa pendaftaran.","consent":"Saya dewasa, bersetuju dengan Peraturan Komuniti dan telah membaca notis privasi.","note":"Gunakan e-mel peribadi orang dewasa.","hint":"Cipta kata laluan baharu sekurang-kurangnya 12 aksara. Jangan gunakan kata laluan e-mel anda.","invalid":"Semak e-mel dan gunakan kata laluan sekurang-kurangnya 12 aksara dan maksimum 72 bait.","events":"Lihat bengkel","unsigned":"Log masuk untuk melihat akaun anda."}};
const root=document.querySelector("[data-app]"),page=document.body.dataset.page;
document.body.classList?.add("auth-context");
if(!root||!["login","register","member"].includes(page))return;
// Old bookmarks return to the same home as password sign-in. Preserve the gated workshop view.
if(page==="member"&&location.hash!=="#workshop"){location.replace("/");return;}
const profileUI=window.accountUI;
const resumeSetup=page==="login"&&new URLSearchParams(location.search||"").get("setup")==="1";
const nextView=new URLSearchParams(location.search||"").get("next");
const returnPath=nextView==="workshop"?"/member#workshop":nextView==="community"?"/community":"/";
const bookingInfo={
 en:{title:"Workshop booking",gate:"Sign in with a verified parent account to book 19 or 20 December. New here? Register as a parent first.",parent:"A completed parent account is required for this workshop.",other:"This student has a booking on the other day. Cancel it before switching days.",closed:"Bookings have closed.",again:"Sign in to book",venue:"Gamuda Gardens Experience Gallery · Ages 10–15 · Choose one day only"},
 zh:{title:"工作坊报名",gate:"请用已验证的家长账号登录，预约 12 月 19 日或 20 日。初次参加请先注册为家长。",parent:"请先以家长身份完成会员登记，再为孩子预约。",other:"这名孩子已经预约了另一天。请先取消原预约，再改选日期。",closed:"报名已结束。",again:"登录后预约",venue:"Gamuda Gardens Experience Gallery · 10–15 岁 · 任选一天"},
 ms:{title:"Tempahan bengkel",gate:"Log masuk dengan akaun ibu bapa yang disahkan untuk menempah 19 atau 20 Disember. Daftar sebagai ibu bapa jika anda ahli baharu.",parent:"Lengkapkan pendaftaran sebagai ibu bapa untuk membuat tempahan.",other:"Pelajar ini telah menempah hari lain. Batalkan tempahan asal untuk menukar hari.",closed:"Pendaftaran telah ditutup.",again:"Log masuk untuk menempah",venue:"Gamuda Gardens Experience Gallery · Umur 10–15 · Pilih satu hari sahaja"}
};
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
  if(res.status===403){
   scope.hidden=false;scope.innerHTML='<p>'+bookingInfo[lang].parent+'</p><a href="/?setup=1">'+I[lang].member+'</a>';return;
  }
  if(res.status===401){showPrivate(null);status("unsigned");return;}
  if(res.status===404){scope.hidden=true;scope.replaceChildren();return;}
  if(!res.ok)throw new Error();
  const state=(await res.json()).workshop;
  if(id!==version||!current)return;
  if(refreshOnly&&scope.querySelector("form")&&(scope.matches(":focus-within")||scope.dataset.changed==="true"))return;
  scope.dataset.changed="false";
  const rs=Array.isArray(state?.registrations)?state.registrations:[];
  const ds=(Array.isArray(state?.days)?state.days:[]).filter(x=>Object.hasOwn(w.dates,x.day)&&x.open===true);
  const ps=Array.isArray(state?.profiles)?state.profiles:[];
  scope.hidden=false;
  const notes=window.gameWorkshopNotes(lang);
  scope.innerHTML='<h2>'+w.title+'</h2><strong>'+notes.challenge+'</strong><p>'+w.schedule+'</p>'+'<p>'+bookingInfo[lang].venue+'</p>'+notes.checklist+'<p>'+w.intro+'</p><p>'+copy.separate+'</p><ul data-days></ul><form data-workshop-form hidden><div class="field"><label for="student-profile">'+copy.student+'</label><select id="student-profile" name="profile" required></select></div><div class="field" data-new-name><label for="student-name">'+w.name+'</label><input id="student-name" name="name" type="text" maxlength="60" autocomplete="off" required></div><div class="field" data-new-age><label for="student-age">'+copy.age+'</label><select id="student-age" name="age" required></select></div><div class="field"><label for="workshop-day">'+w.day+'</label><select id="workshop-day" name="day" required></select></div><div class="field"><label><input name="consent" type="checkbox" required> '+w.consent+'</label></div><div class="field"><label><input name="rules" type="checkbox" required> '+w.rules+'</label><p class="small"><a href="/rules">'+d.rules+'</a> · <a href="/privacy">'+d.privacy+'</a></p></div><p class="small">'+family.notice+'</p><button type="submit" class="btn">'+w.submit+'</button></form><p data-workshop-status role="status" aria-live="polite"></p><h3>'+w.mine+'</h3><ul data-reservations></ul>'+notes.prizes;
  const form=scope.querySelector("form"),days=scope.querySelector("[data-days]"),bookings=scope.querySelector("[data-reservations]");
  form.addEventListener("input",()=>{scope.dataset.changed="true";});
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
  const feedback=scope.querySelector("[data-workshop-status]");
  workshopMessage(scope,notice||(ds.length?copy.wait:bookingInfo[lang].closed));
  if(notice){feedback.tabIndex=-1;feedback.focus();}
  form.addEventListener("submit",async event=>{
   event.preventDefault();const button=form.querySelector("button");
   if(button.disabled||!form.reportValidity()||!current)return;
   button.disabled=true;workshopMessage(scope,w.loading);
   try{
    const selected=form.elements.profile.value;
    const existing=selected==="new"?"":selected;
    if(!selected)return;
    const payload={member_id:existing||(pendingProfile||(pendingProfile=crypto.randomUUID())),day:form.elements.day.value,consent:form.elements.consent.checked,rules:form.elements.rules.checked};
    if(!existing){payload.name=form.elements.name.value;payload.age=Number(form.elements.age.value);}
    let sent=await api("reserve",payload);
    let body=await sent.json();if(!form.isConnected||!current)return;
    if(body.error==="existing_student_match"){
     if(!window.confirm(family.match)){await loadWorkshop(version,family.reuse);return;}
     sent=await api("reserve",{...payload,different_student:true});
     body=await sent.json();if(!form.isConnected||!current)return;
    }
    if(sent.ok&&body.reservation)await loadWorkshop(version,body.reservation.already_reserved?w.existing:w.success);
    else if(sent.status===401){showPrivate(null);status("unsigned");}
    else if(body.error==="other_day")await loadWorkshop(version,bookingInfo[lang].other);
    else if(body.error==="closed")await loadWorkshop(version,bookingInfo[lang].closed);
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
lang=window.visitLanguage?.read()||"en";
const $=s=>root.querySelector(s);
function status(key){
 const e=$("[data-status]");
 if(!e)return;
 e.textContent=key?I[lang][key]:"";
 if(!key||page!=="register")return;
 if(key==="down"&&$("[data-signup]").hasAttribute("aria-busy"))e.textContent=signupCopy[lang].down;
 e.dataset.result=key==="checkMail"?"success":key==="pending"?"pending":"error";
 if(key!=="pending"){
   e.focus({preventScroll:true});
   e.scrollIntoView({block:"center"});
 }
}
function requestSignal(){
 if(typeof AbortSignal.timeout==="function")return AbortSignal.timeout(20000);
 const controller=new AbortController();
 setTimeout(()=>controller.abort(),20000);
 return controller.signal;
}
const api=async(action,body)=>fetch("/api/auth-live?action="+action,{method:body?"POST":"GET",credentials:"same-origin",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined,cache:"no-store",redirect:"error",signal:requestSignal()});
const signupCopy={
 en:{trial:"Registration is currently limited to project team email addresses. Other addresses cannot receive verification emails yet.",retry:"Retry connection",pending:"Submitting registration…",required:"Please complete this field.",choice:"Choose Parent or Normal User.",consent:"Please review and tick this box to continue.",email:"Enter a valid email address.",name:"Include at least one letter.",phone:"Enter 7–15 digits. Spaces, brackets, hyphens and a leading + are allowed.",child:"Enter the child’s name without numbers. Each name and age combination must be different.",restricted:"Registration was not completed. Only project team email addresses can receive verification emails during this trial.",password:"Use at least 12 characters and no more than 72 bytes. Avoid common passwords.",down:"We couldn’t confirm your registration. Check your connection and inbox before trying again."},
 zh:{trial:"目前仅开放项目团队邮箱注册。其他邮箱暂时无法接收验证邮件。",retry:"重新连接",pending:"正在提交注册…",required:"请填写或选择此项。",choice:"请选择家长或普通用户。",consent:"请阅读并勾选此项后再继续。",email:"请填写有效的邮箱地址。",name:"请填写文字，不能只填数字或符号。",phone:"手机号码须包含 7 至 15 位数字，可使用空格、括号、短横线和开头的 + 号。",child:"孩子的姓名不能包含数字，同一姓名和年龄不能重复登记。",restricted:"注册未完成。试用期间只能向项目团队邮箱发送验证邮件。",password:"请使用至少 12 个字符且不超过 72 字节的密码，避免使用常见密码。",down:"暂时无法确认注册结果。请先检查网络和邮箱，再重试。"},
 ms:{trial:"Pendaftaran kini terhad kepada alamat e-mel pasukan projek. Alamat lain belum boleh menerima e-mel pengesahan.",retry:"Cuba sambung semula",pending:"Menghantar pendaftaran…",required:"Sila lengkapkan medan ini.",choice:"Pilih Ibu bapa atau Pengguna biasa.",consent:"Sila baca dan tandakan kotak ini untuk meneruskan.",email:"Masukkan alamat e-mel yang sah.",name:"Masukkan sekurang-kurangnya satu huruf.",phone:"Masukkan 7–15 digit. Ruang, kurungan, sempang dan tanda + di awal dibenarkan.",child:"Masukkan nama anak tanpa angka. Gabungan nama dan umur mesti berbeza.",restricted:"Pendaftaran belum selesai. Hanya alamat e-mel pasukan projek boleh menerima e-mel pengesahan semasa percubaan ini.",password:"Gunakan sekurang-kurangnya 12 aksara dan maksimum 72 bait. Elakkan kata laluan biasa.",down:"Kami tidak dapat mengesahkan pendaftaran. Semak sambungan dan peti masuk anda sebelum mencuba lagi."}
};
function clearFieldProblem(form){
 const field=form.querySelector("[data-problem]");
 if(!field)return;
 field.removeAttribute("aria-invalid");
 field.removeAttribute("data-problem");
 if(field.id==="password")field.setAttribute("aria-describedby","pw-hint");
 else field.removeAttribute("aria-describedby");
 form.querySelector("#signup-problem")?.remove();
}
function fieldProblem(field,message){
 clearFieldProblem(field.form);
 status(null);
 const note=document.createElement("p");
 note.id="signup-problem";note.setAttribute("role","alert");note.textContent=message;
 const group=field.closest(".field,.profile-type");
 if(group)group.append(note);
 else (field.closest(".family-consent")||field).after(note);
 field.setAttribute("aria-invalid","true");
 field.setAttribute("data-problem","");
 field.setAttribute("aria-describedby",note.id);
 field.focus({preventScroll:true});
 field.scrollIntoView({block:"center"});
}
// Check the same required and disabled controls as native validation, including
// dynamic parent fields. Keep a persistent explanation beside the first issue.
function signupReady(form){
 const t=signupCopy[lang];
 clearFieldProblem(form);
 for(const field of form.elements){
   if(!field.willValidate)continue;
   if(field.id==="email"&&field.validity.customError){markEmailConflict(field,true,true);return false;}
   let message="";
   if(field.validity.valueMissing)message=field.type==="checkbox"?t.consent:field.type==="radio"?t.choice:t.required;
   else if(field.id==="password"&&(field.value.length<12||new TextEncoder().encode(field.value).length>72))message=t.password;
   else if(!field.validity.valid)message=field.id==="email"?t.email:t.required;
   if(message){fieldProblem(field,message);return false;}
 }
 return true;
}
function profileProblem(form){
 const t=signupCopy[lang];
 for(const key of ["full_name","area"]){
   const field=form.querySelector("#pf-"+key);
   if(!/\p{L}/u.test(field.value)||/[\p{Cc}\u202a-\u202e\u2066-\u2069]/u.test(field.value))return fieldProblem(field,t.name);
 }
 fieldProblem(form.querySelector("#pf-mobile"),t.phone);
}
function familyProblem(form){
 const children=[];
 for(const row of form.querySelectorAll(".child-row:not([disabled])")){
   const name=row.querySelector("input");
   children.push({name:name.value,age:Number(row.querySelector("select").value)});
   if(!window.accountFields.family({children,seen:0,consent:true}))return fieldProblem(name,signupCopy[lang].child);
 }
 fieldProblem(form.querySelector("#family-total"),window.familyUI.labels[lang].invalid);
}
const emailConflict={
 en:"This email address is already in use.",
 zh:"此邮箱已注册。",
 ms:"Alamat e-mel ini sudah digunakan."
};
function markEmailConflict(input,show,focus=false){
 const warning=$("#signup-email-error");
 if(!warning||!input)return;
 warning.hidden=!show;
 if(show){
   input.setAttribute("aria-invalid","true");
   input.setAttribute("aria-describedby",warning.id);
   input.setCustomValidity(emailConflict[lang]);
   if(focus){
     input.focus({preventScroll:true});
     input.closest(".field").scrollIntoView({block:"center",behavior:"auto"});
   }
 }else{
   input.removeAttribute("aria-invalid");
   input.removeAttribute("aria-describedby");
   input.setCustomValidity("");
 }
}
const gardenAlt={
 en:"A girl and her mother use a sensor to check the soil moisture of a potted plant.",
 zh:"女孩和妈妈一起用传感器测量盆栽的土壤湿度。",
 ms:"Seorang anak dan ibunya menggunakan sensor untuk mengukur kelembapan tanah dalam pasu."
};
function view(previous=null,household=null){
 const d=I[lang],title=page==="member"?bookingInfo[lang].title:d[page];
 document.documentElement.lang=d.locale;document.title=title+" · AI Generation Community";
 const links='<a href="/">'+d.home+'</a> <a href="/rules">'+d.rules+'</a> <a href="/privacy">'+d.privacy+'</a>';
 const login=page==="member"?'<p>'+bookingInfo[lang].gate+'</p><a class="btn" href="/login?next=workshop">'+bookingInfo[lang].again+'</a> <a href="/register">'+d.register+'</a>':'<a class="btn alt" href="/login">'+d.login+'</a>';
 let body='<h1>'+title+'</h1>'+(page==="register"?'<p class="profile-resume"><a href="/?setup=1">'+profileUI.text[lang].resume+' →</a></p><p class="trial-note" role="status" hidden>'+signupCopy[lang].trial+'</p>':page==="login"?'<p>'+(resumeSetup?profileUI.text[lang].continueSetup:nextView==="workshop"?bookingInfo[lang].gate:d.gate)+'</p>':'');
 if(page==="login")body+='<form data-login method="post" action="/api/auth-live?action=login"><div class="field"><label for="email">'+d.email+'</label><input id="email" type="email" maxlength="254" autocomplete="username" required></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" maxlength="72" autocomplete="current-password" required></div><button class="btn" type="submit" disabled>'+d.submit+'</button></form><p class="small"><a href="/register">'+d.register+'</a></p>';
 if(page==="register")body+='<form data-signup method="post" action="/api/auth-live?action=signup">'+profileUI.fields(lang)+'<div class="field"><label for="email">'+d.email+'</label><input id="email" type="email" maxlength="254" autocomplete="username" required><div class="signup-email-error" id="signup-email-error" role="alert" hidden><span>'+emailConflict[lang]+'</span> <a href="/login">'+d.login+' →</a></div></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" minlength="12" maxlength="72" autocomplete="new-password" aria-describedby="pw-hint" required><small id="pw-hint">'+d.hint+'</small></div><div class="field"><label><input id="accept" type="checkbox" required> '+d.consent+'</label><p class="small"><a href="/rules">'+d.rules+'</a> · <a href="/privacy">'+d.privacy+'</a></p></div><button class="btn" type="submit" disabled>'+d.create+'</button></form>'+login;
 if(page==="member")body+='<div data-private hidden><p><strong data-alias></strong></p><p><a href="/#ai-game-creator-workshop">'+d.events+'</a></p><section data-workshop hidden></section><button class="btn alt" type="button" data-exit>'+d.leave+'</button></div><span data-sign-in>'+login+'</span>';
 root.innerHTML='<header class="mast"><div class="wrap bar"><a class="brand" href="/">AI Generation Community</a><nav aria-label="AI Generation Community">'+links+'<label><select id="language" class="language" aria-label="English / 中文 / Bahasa Malaysia"><option value="en">EN</option><option value="zh">中文</option><option value="ms">BM</option></select></label></nav></div></header><main class="formpage"><section class="wrap '+(page!=="member"?"form-layout":"")+'">'+(page!=="member"?'<aside class="form-art"><img src="/family-smart-garden.webp" alt="'+gardenAlt[lang]+'" width="1024" height="1536" fetchpriority="high"></aside>':"")+'<article class="card">'+body+'<p class="small" role="status" aria-live="polite" data-status></p></article></section></main>';
 $("#language").value=lang;
 $("#language").addEventListener("change",event=>{if(!Object.hasOwn(I,event.target.value))return;
 const draft=page==="register"?profileUI.values($("[data-signup]")):null;
 const household=page==="register"?$("[data-signup]").familyDraft():null;
 const email=$("#email")?.value||"";
 const warned=page==="register"&&$("#email").getAttribute("aria-invalid")==="true";
 lang=event.target.value;window.visitLanguage?.select(lang);view(draft,household);
 if($("#email"))$("#email").value=email;
 if(warned)markEmailConflict($("#email"),true);
 $("#language").focus();if(page==="member"&&!exitPending){showPrivate(null);refresh();}});
 if(page==="login"){
   $("[data-login]").addEventListener("submit",signIn);
   const confirmation=new URLSearchParams(location.search||"").get("confirmation");
   if(confirmation)status(confirmation==="done"?"confirmed":"confirmFailed");
 }
 if(page==="register"){
   const registration=$("[data-signup]");
   const notice=$("[data-status]");
   notice.tabIndex=-1;
   registration.querySelector("button[type=submit]").after(notice);
   registration.addEventListener("input",e=>{
     if(e.target.hasAttribute("data-problem")||e.target.type==="radio"||e.target.id==="family-total")clearFieldProblem(registration);
     if(registration.querySelector("button[type=submit]")&&!registration.hasAttribute("aria-busy"))status(null);
   });
   if(previous)profileUI.fill(registration,previous);
   window.familyUI.mount(registration,lang,null,household);
   registration.querySelector("#email").addEventListener("input",event=>markEmailConflict(event.target,false));
   registration.addEventListener("reset",()=>markEmailConflict($("#email"),false));
   registration.addEventListener("submit",signIn);
   registration.noValidate=true;
 }
 if(page!=="member") {
  const button=$('button[type="submit"]');
   async function checkAccess(){
     const signup=page==="register";
     button.disabled=true;
     if(signup)button.textContent=d.pending;
     try{
       const r=await api("status");
       const state=r.ok?await r.json():null;
       if(!state||(signup&&!state.signup))throw Error();
       if(!button.isConnected)return;
       if(signup){
         const info=$(".trial-note");
         info.textContent=state.publicMail?({
           en:"Use your own email. Confirm it in this browser, then sign in here to finish registration.",
           zh:"请使用本人的邮箱，在当前浏览器打开验证链接，然后回到这里登录，完成注册。",
           ms:"Gunakan e-mel anda sendiri. Buka pautan pengesahan dalam pelayar ini dan log masuk di sini untuk melengkapkan pendaftaran."
         })[lang]:signupCopy[lang].trial;
         info.hidden=false;
         const session=await api("home");
         if(!session.ok)throw Error();
         const {member}=await session.json();
         if(!button.isConnected)return;
         if(member){location.replace("/?setup=1");return;}
         button.type="submit";button.textContent=d.create;button.onclick=null;
         status(null);
       }
       button.disabled=false;
     }catch{
       if(!button.isConnected)return;
       if(signup){
         button.type="button";button.disabled=false;
         button.textContent=signupCopy[lang].retry;button.onclick=checkAccess;
       }
       status("down");
     }
   }
   checkAccess();
 }
 if(page==="member")$("[data-exit]").addEventListener("click",signOut);
}
function showPrivate(member){
 current=member; const scope=$("[data-private]"),alias=$("[data-alias]"),entrance=$("[data-sign-in]");
 if(scope){scope.hidden=!current;alias.textContent=current?.email||"";entrance.hidden=!!current;if(!current)$("[data-workshop]")?.replaceChildren();}
}
async function signIn(ev){
 ev.preventDefault();
 const form=ev.currentTarget, email=form.querySelector("#email"), pw=form.querySelector("#password"), submit=form.querySelector("button[type=submit]");
 if(!submit||submit.disabled)return;
 if(page==="register"&&!signupReady(form))return;
 const pair={email:email.value,password:pw.value};
 if(page==="register"){
   pair.accepted=form.querySelector("#accept").checked;
   if(!pair.accepted)return fieldProblem(form.querySelector("#accept"),signupCopy[lang].consent);
   pair.profile=profileUI.read(form);
   if(!pair.profile)return profileProblem(form);
   if(pair.profile.account_type==="parent"){
     pair.family=form.readFamily();
     if(!pair.family)return familyProblem(form);
   }
 }
 pw.value="";submit.disabled=true;
 if(page==="register"){
   form.setAttribute("aria-busy","true");$("#language").disabled=true;
   submit.textContent=signupCopy[lang].pending;
 }
 status("pending");
 try{
   const r=await api(page==="register"?"signup":"login",pair);
   if(r.ok){if(page==="register"){
     const result=await r.json();
     if(result.sign_in){location.replace("/login?confirmation=done");return;}
     form.reset();status("checkMail");return;
   }
   const answer=await r.json();
   location.replace(answer.setup?"/?setup=family":resumeSetup?"/?setup=1":returnPath);return;}
   if(page==="register"){
      const data=await r.json().catch(()=>({}));
      if(r.status===409&&data.error==="email_in_use"){
        if(!form.isConnected)return;
        status(null);
        if(email.value.trim().toLowerCase()===pair.email.trim().toLowerCase())markEmailConflict(email,true,true);
        else status("invalid");
        return;
      }
      if(data.error==="invalid_family")return fieldProblem(form.querySelector("#family-total"),window.familyUI.labels[lang].invalid);
      if(data.error==="invalid_profile")return fieldProblem(form.querySelector("#pf-full_name"),profileUI.text[lang].invalid);
      if(data.error==="limited_delivery")return fieldProblem(email,signupCopy[lang].restricted);
      if(data.error==="password_policy")return fieldProblem(pw,signupCopy[lang].password);
      if([400,422].includes(r.status))return fieldProblem(email,I[lang].invalid);
   }
   status(r.status===429?"throttle":page==="register"||r.status===404||r.status>=500?"down":"deny");
 }catch{status("down");}finally{
   pair.password="";submit.disabled=false;
   if(page==="register"){
     form.removeAttribute("aria-busy");$("#language").disabled=false;
     submit.textContent=I[lang].create;
   }
 }
}
async function refresh(){
 if(page!=="member"||document.hidden||exitPending)return;
 const wasVisible=!!current;const id=++version;clearTimeout(timer);if(!wasVisible)status("pending");
 try{
   const r=await api("session");
   if(id!==version)return;
   if(!r.ok){showPrivate(null);status(r.status===401?"unsigned":"down");return;}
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
