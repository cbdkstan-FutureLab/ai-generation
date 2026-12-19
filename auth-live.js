(()=>{"use strict";
const I={"en":{"locale":"en-MY","home":"Home","rules":"Community Rules","privacy":"Privacy","login":"Sign in","register":"Create an account","member":"My account","email":"Email","password":"Password","submit":"Sign in","leave":"Sign out","gate":"Use your own email address.","pending":"Checking…","deny":"Check your email and password, and confirm your email before signing in.","down":"Account access is not available right now.","throttle":"Too many attempts. Try again later.","label":"Signed in as","welcome":"Your account is active. Explore upcoming community events.","signoutError":"Sign-out could not be confirmed. Please try again.","create":"Register","checkMail":"Check your inbox and spam folder. Open the confirmation link in this browser, then sign in. If you already have an account, sign in below.","confirmed":"Email confirmed. You can sign in now.","confirmFailed":"Try signing in if your email is confirmed. Otherwise, open the newest link in the browser you used to register.","consent":"I am an adult. I accept the Community Rules and have read the privacy notice.","note":"Use your own adult email address.","hint":"Choose a new password of at least 12 characters. Do not use your email password.","invalid":"Check the email address and use a password of at least 12 characters and up to 72 bytes.","events":"See the workshop","unsigned":"Sign in to view your account."},"zh":{"locale":"zh-Hans","home":"首页","rules":"社群守则","privacy":"隐私说明","login":"登录","register":"注册账号","member":"我的账号","email":"邮箱","password":"密码","submit":"登录","leave":"退出登录","gate":"请使用本人的邮箱。","pending":"正在验证…","deny":"请检查邮箱和密码，并在登录前确认邮箱。","down":"账号服务暂未开放或暂不可用。","throttle":"尝试次数过多，请稍后再试。","label":"当前登录邮箱","welcome":"账号已启用，来看看接下来的社群活动。","signoutError":"无法确认是否退出成功，请重试。","create":"注册","checkMail":"请检查收件箱和垃圾邮件，在本浏览器中打开验证链接，再登录。若已有账号，请直接登录。","confirmed":"邮箱已确认，现在可以登录。","confirmFailed":"如果邮箱已确认，请尝试登录。否则，请回到注册时的浏览器打开最新的验证链接。","consent":"我已成年，同意遵守社群守则，并已阅读隐私说明。","note":"请使用成年人的本人邮箱。","hint":"请设置至少 12 个字符的新密码，切勿使用邮箱本身的密码。","invalid":"请检查邮箱，密码至少 12 个字符、最多 72 字节。","events":"查看工作坊","unsigned":"请先登录以查看你的账号。"},"ms":{"locale":"ms-MY","home":"Laman utama","rules":"Peraturan Komuniti","privacy":"Privasi","login":"Log masuk","register":"Cipta akaun","member":"Akaun saya","email":"E-mel","password":"Kata laluan","submit":"Log masuk","leave":"Log keluar","gate":"Gunakan e-mel anda sendiri.","pending":"Sedang menyemak…","deny":"Semak e-mel dan kata laluan anda, dan sahkan e-mel sebelum log masuk.","down":"Akses akaun tidak tersedia buat masa ini.","throttle":"Terlalu banyak percubaan. Cuba lagi nanti.","label":"Log masuk sebagai","welcome":"Akaun anda aktif. Terokai aktiviti komuniti akan datang.","signoutError":"Log keluar tidak dapat disahkan. Cuba lagi.","create":"Daftar","checkMail":"Semak peti masuk dan spam. Buka pautan pengesahan dalam pelayar ini, kemudian log masuk. Jika akaun sudah wujud, terus log masuk.","confirmed":"E-mel disahkan. Anda boleh log masuk sekarang.","confirmFailed":"Cuba log masuk jika e-mel sudah disahkan. Jika belum, buka pautan terkini dalam pelayar yang digunakan semasa pendaftaran.","consent":"Saya dewasa, bersetuju dengan Peraturan Komuniti dan telah membaca notis privasi.","note":"Gunakan e-mel peribadi orang dewasa.","hint":"Cipta kata laluan baharu sekurang-kurangnya 12 aksara. Jangan gunakan kata laluan e-mel anda.","invalid":"Semak e-mel dan gunakan kata laluan sekurang-kurangnya 12 aksara dan maksimum 72 bait.","events":"Lihat bengkel","unsigned":"Log masuk untuk melihat akaun anda."}};
const root=document.querySelector("[data-app]"),page=document.body.dataset.page;
document.body.classList?.add("auth-context");
if(!root||!["login","register","member"].includes(page))return;
// Old workshop bookmarks now lead directly to the public programme.
const nextView=new URLSearchParams(location.search||"").get("next");
if(page==="member"||page==="login"&&nextView==="workshop"){
 const event=location.hash==="#workshop"||nextView==="workshop";
 location.replace(event?"/#ai-game-creator-workshop":"/");
 return;
}
const cardMatch=page==="register"&&/^#join=((AG[0-9]{8})\.[a-zA-Z0-9_-]{24})$/.exec(location.hash);
const loginMatch=page==="login"&&/^#id=(AG[0-9]{8})$/.exec(location.hash);
const cardId=cardMatch?.[2]||"",loginId=loginMatch?.[1]||"";
if(cardId||loginId)history.replaceState(null,"",location.pathname+location.search);
const cardCopy={
 en:{
  title:"Join as a parent",id:"Member ID",login:"Email or member ID",contact:"Parent’s contact email",
  hint:"Keep this card. Sign in with the ID above and your new password. Your contact email is not verified or used for sign-in.",
  enter:"Already activated? Sign in",start:"Join and sign in",show:"Show password",hide:"Hide password",
  gate:"Use your account email or the member ID on your family card.",
  deny:"Check the email or member ID and password. Email accounts also need email confirmation.",
  limited:"New email accounts are limited to the project team. Workshop parents can scan a family card from the welcome desk. Existing members can sign in.",
  stop:"This card is invalid or activation has ended. Ask the welcome desk for help. Already joined? Sign in with your ID.",
  retry:"Registration could not be confirmed. Sign in with your member ID and password first. If that fails, scan the same card again.",
  wait:"Please wait a few minutes and try again with the same card.",saved:"Account created. Signing you in…",
  used:"This card has already been activated. Sign in with the member ID on your card and your password.",
  done:"Your account was created. Sign in with your member ID and the password you just set.",back:"Sign in with my ID",signing:"Signing in…"
 },
 zh:{
  title:"家长入会",id:"会员编号",login:"邮箱或会员编号",contact:"家长联系邮箱",
  hint:"请保留这张卡。今后用上方会员编号和自设密码登录。联系邮箱未经验证，不用于登录。",
  enter:"已开通？直接登录",start:"注册并登录",show:"显示密码",hide:"隐藏密码",
  gate:"请输入注册邮箱或家庭卡上的会员编号。",deny:"请核对邮箱或会员编号及密码。用邮箱注册的账号还需验证邮箱。",
  limited:"邮箱注册暂限项目团队。工作坊家长请向接待处领取家庭卡并扫码，已有会员可直接登录。",
  stop:"卡片无效或已过开通时间，请联系接待处。已注册的家长可用会员编号登录。",
  retry:"未能确认注册结果，请先用会员编号和密码登录。若登录失败，再扫描同一张卡。",
  wait:"操作过于频繁，请稍等几分钟后用同一张卡重试。",saved:"账号已创建，正在登录…",
  used:"这张卡已经开通。请用卡上的会员编号和你设置的密码登录。",
  done:"账号已开通。请使用会员编号和刚设置的密码登录。",back:"使用会员编号登录",signing:"正在登录…"
 },
 ms:{
  title:"Daftar sebagai ibu bapa",id:"ID ahli",login:"E-mel atau ID ahli",contact:"E-mel ibu bapa untuk dihubungi",
  hint:"Simpan kad ini. Log masuk dengan ID di atas dan kata laluan baharu. E-mel anda tidak disahkan dan tidak digunakan untuk log masuk.",
  enter:"Sudah aktif? Log masuk",start:"Daftar dan log masuk",show:"Tunjukkan kata laluan",hide:"Sembunyikan kata laluan",
  gate:"Gunakan e-mel akaun atau ID ahli pada kad keluarga anda.",
  deny:"Semak e-mel atau ID ahli serta kata laluan. Akaun e-mel perlu disahkan dahulu.",
  limited:"Pendaftaran e-mel terhad kepada pasukan projek. Ibu bapa boleh mengimbas kad keluarga dari kaunter bengkel. Ahli sedia ada boleh log masuk.",
  stop:"Kad tidak sah atau tempoh pengaktifan telah tamat. Sila ke kaunter. Jika sudah berdaftar, log masuk dengan ID ahli.",
  retry:"Pendaftaran belum dapat disahkan. Cuba log masuk dengan ID ahli dan kata laluan dahulu. Jika gagal, imbas semula kad yang sama.",
  wait:"Tunggu beberapa minit dan cuba lagi dengan kad yang sama.",saved:"Akaun telah dibuat. Sedang log masuk…",
  used:"Kad ini sudah diaktifkan. Log masuk dengan ID ahli pada kad dan kata laluan anda.",
  done:"Akaun telah dibuat. Log masuk menggunakan ID ahli dan kata laluan baharu anda.",back:"Log masuk dengan ID ahli",signing:"Sedang log masuk…"
 }
};
function cardNotice(key,link=false){
 const label=cardCopy[lang],n=$("[data-status]");
 n.textContent=label[key];
 n.dataset.result=key==="saved"?"pending":"error";
 if(link){
   const a=document.createElement("a");
   a.href="/login#id="+cardId;a.textContent=label.back+" →";n.append(" ",a);
 }
 n.focus({preventScroll:true});n.scrollIntoView({block:"center"});
}
async function claimCard(pair){
 const password=pair.password;
 let created=false;
 try{
   const r=await api("claim",{...pair,card:cardMatch[1]});
   const result=await r.json().catch(()=>({}));
   if(r.status===201&&result.created){
     created=true;
     cardNotice("saved");
     const signed=await api("login",{email:cardId,password});
     if(signed.ok){
       const data=await signed.json();
       location.replace(data.setup?"/?setup=family":"/");return;
     }
     cardNotice("done",true);return;
   }
   if(result.error==="signed_in"){location.replace("/");return;}
   if(r.status===409){cardNotice("used",true);return;}
   if(r.status===410){cardNotice("stop",true);return;}
   if(r.status===429){cardNotice("wait");return;}
   if(result.error==="password_policy")return fieldProblem($("#password"),signupCopy[lang].password);
   if(result.error==="invalid_family")return fieldProblem($("#family-total"),window.familyUI.labels[lang].invalid);
   if(r.status===400)return fieldProblem($("#email"),signupCopy[lang].email);
   cardNotice("retry",true);
 }catch{cardNotice(created?"done":"retry",true);}
}
const profileUI=window.accountUI;
const resumeSetup=page==="login"&&new URLSearchParams(location.search||"").get("setup")==="1";
const returnPath=nextView==="community"?"/community":"/";
let lang=window.visitLanguage?.read()||"en";
const $=s=>root.querySelector(s);
function status(key){
 const e=$("[data-status]");
 if(!e)return;
 e.textContent=key==="deny"?cardCopy[lang].deny:key?I[lang][key]:"";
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
 const c=cardCopy[lang],d={...I[lang],gate:c.gate,create:cardId?c.start:I[lang].create},title=cardId?c.title:d[page];
 document.documentElement.lang=d.locale;document.title=title+" · AI Generation Community";
 const links='<a href="/">'+d.home+'</a> <a href="/rules">'+d.rules+'</a> <a href="/privacy">'+d.privacy+'</a>';
 const login='<a class="btn alt" href="/login'+(cardId?'#id='+cardId:'')+'">'+d.login+'</a>';
 let body='<h1>'+title+'</h1>'+(page==="register"?'<p class="profile-resume"><a href="/?setup=1">'+profileUI.text[lang].resume+' →</a></p><p class="trial-note" role="status" hidden>'+signupCopy[lang].trial+'</p>':page==="login"?'<p>'+(resumeSetup?profileUI.text[lang].continueSetup:d.gate)+'</p>':'');
 if(cardId)body='<h1>'+c.title+'</h1><div class="card-pass"><strong>'+c.id+' · '+cardId+'</strong><p>'+c.hint+'</p><a href="/login#id='+cardId+'">'+c.enter+' →</a></div>';
 if(page==="login")body+='<form data-login method="post" action="/api/auth-live?action=login"><div class="field"><label for="email">'+c.login+'</label><input id="email" type="text" autocapitalize="none" spellcheck="false" maxlength="254" autocomplete="username" required></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" maxlength="72" autocomplete="current-password" required></div><button class="btn" type="submit" disabled>'+d.submit+'</button></form><p class="small"><a href="/register">'+d.register+'</a></p>';
 if(page==="register")body+='<form data-signup method="post" action="/api/auth-live?action=signup">'+profileUI.fields(lang)+'<div class="field"><label for="email">'+(cardId?c.contact:d.email)+'</label><input id="email" type="email" maxlength="254" autocomplete="username" required><div class="signup-email-error" id="signup-email-error" role="alert" hidden><span>'+emailConflict[lang]+'</span> <a href="/login">'+d.login+' →</a></div></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" minlength="12" maxlength="72" autocomplete="new-password" aria-describedby="pw-hint" required><small id="pw-hint">'+d.hint+'</small></div><div class="field"><label><input id="accept" type="checkbox" required> '+d.consent+'</label><p class="small"><a href="/rules">'+d.rules+'</a> · <a href="/privacy">'+d.privacy+'</a></p></div><button class="btn" type="submit" disabled>'+d.create+'</button></form>'+login;
 root.innerHTML='<header class="mast"><div class="wrap bar"><a class="brand" href="/"><img src="/ai-generation-wings.webp" width="822" height="192" alt="AI Generation Community"></a><nav aria-label="AI Generation Community">'+links+'<label><select id="language" class="language" aria-label="English / 中文 / Bahasa Malaysia"><option value="en">EN</option><option value="zh">中文</option><option value="ms">BM</option></select></label></nav></div></header><main class="formpage"><section class="wrap form-layout"><aside class="form-art"><img src="/family-smart-garden.webp" alt="'+gardenAlt[lang]+'" width="1024" height="1536" fetchpriority="high"></aside><article class="card">'+body+'<p class="small" role="status" aria-live="polite" data-status></p></article></section></main>';
 if(loginId)$("#email").value=loginId;
 const passwordBox=$("#password");
 const toggle=document.createElement("button");
 toggle.type="button";toggle.className="show-secret";toggle.textContent=c.show;
 toggle.setAttribute("aria-controls","password");
 toggle.onclick=()=>{const reveal=passwordBox.type==="password";passwordBox.type=reveal?"text":"password";toggle.textContent=reveal?c.hide:c.show;};
 passwordBox.after(toggle);
 for(const a of root.querySelectorAll('a[href="/rules"],a[href="/privacy"]')){a.target="_blank";a.rel="noopener";}
 $("#language").value=lang;
 $("#language").addEventListener("change",event=>{if(!Object.hasOwn(I,event.target.value))return;
 const draft=page==="register"?profileUI.values($("[data-signup]")):null;
 const household=page==="register"?$("[data-signup]").familyDraft():null;
 const email=$("#email")?.value||"";
 const warned=page==="register"&&$("#email").getAttribute("aria-invalid")==="true";
 lang=event.target.value;window.visitLanguage?.select(lang);view(draft,household);
 if($("#email"))$("#email").value=email;
 if(warned)markEmailConflict($("#email"),true);
 $("#language").focus();});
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
   if(cardId){
     registration.setAttribute("data-card","");
     registration.querySelector(".profile-type").hidden=true;
     registration.querySelector('[value="parent"]').checked=true;
     registration.querySelector('#email').autocomplete="email";
   }
   window.familyUI.mount(registration,lang,null,household||(cardId?{total:"1"}:null));
   registration.querySelector("#email").addEventListener("input",event=>markEmailConflict(event.target,false));
   registration.addEventListener("reset",()=>markEmailConflict($("#email"),false));
   registration.addEventListener("submit",signIn);
   registration.noValidate=true;
 }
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
         if(cardId&&!state.familyCards){
           button.hidden=true;cardNotice("stop",true);return;
         }
         const info=$(".trial-note");
         if(info){
         info.textContent=state.publicMail?({
           en:"Use your own email. Confirm it in this browser, then sign in here to finish registration.",
           zh:"请使用本人的邮箱，在当前浏览器打开验证链接，然后回到这里登录，完成注册。",
           ms:"Gunakan e-mel anda sendiri. Buka pautan pengesahan dalam pelayar ini dan log masuk di sini untuk melengkapkan pendaftaran."
         })[lang]:c.limited;
         info.hidden=false;}
         const session=await api("home");
         if(!session.ok)throw Error();
         const {member}=await session.json();
         if(!button.isConnected)return;
         if(member){location.replace(member.name?"/":"/?setup=1");return;}
         button.type="submit";button.textContent=d.create;button.onclick=null;
         status(null);
       }
       button.type="submit";button.onclick=null;button.disabled=false;if(!signup)button.textContent=d.submit;
     }catch{
       if(!button.isConnected)return;
       {
         button.type="button";button.disabled=false;
         button.textContent=signupCopy[lang].retry;button.onclick=checkAccess;
       }
       status("down");
     }
   }
 checkAccess();
}
async function signIn(ev){
 ev.preventDefault();
 const form=ev.currentTarget, email=form.querySelector("#email"), pw=form.querySelector("#password"), submit=form.querySelector("button[type=submit]");
 if(!submit||submit.disabled)return;
 if(page==="register"&&!signupReady(form))return;
 const pair={email:email.value.trim(),password:pw.value};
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
 pw.value="";submit.disabled=true;$("#language").disabled=true;
 if(page==="register"){
   form.setAttribute("aria-busy","true");$("#language").disabled=true;
   submit.textContent=signupCopy[lang].pending;
 }
 status("pending");
 try{
   if(cardId)return await claimCard(pair);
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
   pair.password="";submit.disabled=false;$("#language").disabled=false;
   if(page==="register"){
     form.removeAttribute("aria-busy");$("#language").disabled=false;
     submit.textContent=cardId?cardCopy[lang].start:I[lang].create;
   }
 }
}
view();
})();
