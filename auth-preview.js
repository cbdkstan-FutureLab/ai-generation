(()=>{"use strict";
const I={
 en:{locale:"en-MY",home:"Home",rules:"Community Rules",privacy:"Privacy",login:"Preview sign-in",register:"Invited testers only",member:"Private member preview",email:"Approved test email",password:"Password",submit:"Sign in",leave:"Sign out",gate:"This private preview is only for invited adult reviewers. Use an approved test email and a password you do not use elsewhere.",none:"Registration and password reset are not available in this preview. No account or email is created here.",pending:"Checking your access…",deny:"No preview access. Check your assigned account or sign in again.",down:"The private preview is unavailable. No demo access is offered.",throttle:"Too many attempts. Try again later.",label:"Your test member alias",welcome:"This is a fictional test profile. No member posts, messages or student information are available.",signoutError:"Sign-out could not be confirmed. Close this tab and try again."},
 zh:{locale:"zh-Hans",home:"首页",rules:"社区守则",privacy:"隐私",login:"预览登录",register:"仅限受邀测试人员",member:"私人会员预览",email:"已获准的测试邮箱",password:"密码",submit:"登录",leave:"退出登录",gate:"此私人预览仅供受邀成人测试。请使用已获准的测试邮箱，并使用专用密码。",none:"此版本不开放注册或重设密码，不会创建帐号或发送邮件。",pending:"正在验证访问权限…",deny:"无法访问预览。请检查分配给你的测试帐号，或重新登录。",down:"私人预览暂不可用，不提供演示登录。",throttle:"尝试次数过多，请稍后再试。",label:"你的测试会员昵称",welcome:"这是虚构的测试资料。这里没有会员发帖、私信或学生资料。",signoutError:"无法确认是否退出成功。请关闭此标签页后重试。"},
 ms:{locale:"ms-MY",home:"Laman utama",rules:"Peraturan komuniti",privacy:"Privasi",login:"Log masuk pratonton",register:"Untuk penguji jemputan sahaja",member:"Pratonton ahli persendirian",email:"E-mel ujian yang diluluskan",password:"Kata laluan",submit:"Log masuk",leave:"Log keluar",gate:"Pratonton persendirian ini hanya untuk penguji dewasa yang dijemput. Gunakan e-mel ujian yang diluluskan dan kata laluan yang tidak digunakan di tempat lain.",none:"Pendaftaran dan tetapan semula kata laluan tidak tersedia. Tiada akaun dicipta atau e-mel dihantar di sini.",pending:"Sedang menyemak akses anda…",deny:"Tiada akses pratonton. Semak akaun ujian anda atau log masuk semula.",down:"Pratonton persendirian tidak tersedia. Tiada akses demo ditawarkan.",throttle:"Terlalu banyak percubaan. Cuba lagi nanti.",label:"Nama samaran ahli ujian anda",welcome:"Ini profil ujian rekaan. Tiada siaran, mesej peribadi atau maklumat pelajar.",signoutError:"Log keluar tidak dapat disahkan. Tutup tab ini dan cuba lagi."}
};
for(const [l,words] of Object.entries({
 en:["Create a test account","Register","Check your inbox. Open the confirmation link in this same browser, then sign in.","Email confirmed. Sign in now.","Confirmation did not finish. Open the link in the browser where you signed up, or register again."],
 zh:["注册测试账号","注册","请查收确认邮件，在同一个浏览器打开邮件链接，再回来登录。","邮箱已确认，现在可以登录。","邮箱确认未完成。请用注册时的浏览器打开邮件链接，或重新注册。"],
 ms:["Cipta akaun ujian","Daftar","Semak peti masuk. Buka pautan pengesahan dalam pelayar yang sama, kemudian log masuk.","E-mel disahkan. Log masuk sekarang.","Pengesahan tidak selesai. Buka pautan dalam pelayar asal atau daftar semula."]
})){
 [I[l].register,I[l].create,I[l].checkMail,I[l].confirmed,I[l].confirmFailed]=words;
}
const policy={
 en:{label:"I agree to the community rules",description:"In this private adult test, Supabase processes your email, password and confirmation status to create and verify your test account. Do not enter student information. No public profiles, messages or posts are enabled."},
 zh:{label:"我同意遵守社群规则",description:"这项私人测试仅限受邀成人。Supabase 会处理你的邮箱、密码和邮箱确认状态，以创建和验证测试账号。请勿输入学生资料。本预览没有公开资料、私信或发帖。"},
 ms:{label:"Saya bersetuju dengan peraturan komuniti",description:"Dalam ujian persendirian untuk orang dewasa ini, Supabase memproses e-mel, kata laluan dan status pengesahan untuk mencipta dan mengesahkan akaun ujian anda. Jangan masukkan maklumat murid. Tiada profil awam, mesej atau hantaran."}
};
const root=document.querySelector("[data-app]"),page=document.body.dataset.page;
document.body.classList?.add("auth-context");
if(!root||!["login","register","member"].includes(page))return;
let lang="en",current=null,version=0,timer=0,exitPending=false;
try{const saved=localStorage.getItem("agc-language");if(Object.hasOwn(I,saved))lang=saved;}catch{}
const $=s=>root.querySelector(s);
const status=(key)=>{const e=$("[data-status]");if(e)e.textContent=key?I[lang][key]:"";};
const api=(action,body)=>fetch("/api/preview-auth?action="+action,{method:body?"POST":"GET",credentials:"same-origin",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(9000)});
function view(){
 const d=I[lang],title=d[page],note=policy[lang];
 document.documentElement.lang=d.locale;document.title=title+" · AI Generation Community";
 const links='<a href="/">'+d.home+'</a> <a href="/rules">'+d.rules+'</a> <a href="/privacy">'+d.privacy+'</a>';
 const login='<a class="btn alt" href="/login">'+d.login+'</a>';
 let body='<h1>'+title+'</h1><p>'+d.gate+'</p>';
 if(page==="login")body+='<form data-login method="post" action="/api/preview-auth?action=login"><div class="field"><label for="email">'+d.email+'</label><input id="email" type="email" maxlength="254" autocomplete="username" required></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" minlength="12" maxlength="72" autocomplete="current-password" required></div><button class="btn" type="submit">'+d.submit+'</button></form><p class="small"><a href="/register">'+d.register+'</a></p>';
 if(page==="register")body+='<form data-signup method="post" action="/api/preview-auth?action=signup"><div class="field"><label for="email">'+d.email+'</label><input id="email" type="email" maxlength="254" autocomplete="username" required></div><div class="field"><label for="password">'+d.password+'</label><input id="password" type="password" minlength="12" maxlength="72" autocomplete="new-password" required></div><div class="field"><label><input id="accept" type="checkbox" required> '+note.label+'</label><p class="small"><a href="/rules">'+d.rules+'</a> · <a href="/privacy">'+d.privacy+'</a></p><p class="small">'+note.description+'</p></div><button class="btn" type="submit">'+d.create+'</button></form>'+login;
 if(page==="member")body+='<div data-private hidden><h2>'+d.label+'</h2><p><strong data-alias></strong></p><p>'+d.welcome+'</p><button class="btn alt" type="button" data-exit>'+d.leave+'</button></div><span data-sign-in>'+login+'</span>';
 root.innerHTML='<header class="mast"><div class="wrap bar"><a class="brand" href="/">AI Generation Community</a><nav aria-label="AI Generation Community">'+links+'<label><select id="language" class="language" aria-label="English / 中文 / Bahasa Malaysia"><option value="en">EN</option><option value="zh">中文</option><option value="ms">BM</option></select></label></nav></div></header><main class="formpage"><section class="wrap '+(page!=="member"?"form-layout":"")+'">'+(page!=="member"?'<aside class="form-art"><img src="/community-workshop.webp" alt="" width="900" height="520"></aside>':"")+'<article class="card">'+body+'<p class="small" role="status" aria-live="polite" data-status></p></article></section></main>';
 $("#language").value=lang;
 $("#language").addEventListener("change",event=>{if(!Object.hasOwn(I,event.target.value))return;lang=event.target.value;try{localStorage.setItem("agc-language",lang);}catch{}view();$("#language").focus();if(page==="member"&&!exitPending)refresh();});
 if(page==="login"){
   $("[data-login]").addEventListener("submit",signIn);
   const confirmation=new URLSearchParams(location.search||"").get("confirmation");
   if(confirmation)status(confirmation==="done"?"confirmed":"confirmFailed");
 }
 if(page==="register")$("[data-signup]").addEventListener("submit",signIn);
 if(page==="member")$("[data-exit]").addEventListener("click",signOut);
}
function showPrivate(member){
 current=member; const scope=$("[data-private]"),alias=$("[data-alias]"),entrance=$("[data-sign-in]");
 if(scope){scope.hidden=!current;alias.textContent=current?.alias||"";entrance.hidden=!!current;}
}
async function signIn(ev){
 ev.preventDefault();
 const form=ev.currentTarget, email=form.querySelector("#email"), pw=form.querySelector("#password"), submit=form.querySelector("button");
 if(submit.disabled)return;
 const pair={email:email.value,password:pw.value};
 pw.value="";submit.disabled=true;status("pending");
 try{
   const r=await api(page==="register"?"signup":"login",pair);
   if(r.ok){if(page==="register"){status("checkMail");return;}location.replace("/member");return;}
   status(r.status===429?"throttle":r.status===404||r.status>=500?"down":"deny");
 }catch{status("down");}finally{pair.password="";submit.disabled=false;}
}
async function refresh(){
 if(page!=="member"||document.hidden||exitPending)return;
 const id=++version;clearTimeout(timer);showPrivate(null);status("pending");
 try{
   const r=await api("session");
   if(id!==version)return;
   if(!r.ok){status(r.status===401?"deny":"down");return;}
   const answer=await r.json();
   if(id!==version)return;
   if(typeof answer?.member?.alias!=="string"||!answer.member.alias){status("down");return;}
   showPrivate({alias:answer.member.alias});status(null);
   timer=setTimeout(refresh,60000);
 }catch{if(id===version)status("down");}
}
async function signOut(){
 exitPending=true;++version;clearTimeout(timer);showPrivate(null);
 try {const r=await api("logout",{});if(!r.ok)throw new Error();location.replace("/login");}
 catch{status("signoutError");}
}
view();
if(page==="member"){
 addEventListener("pageshow",refresh);
 addEventListener("pagehide",()=>{++version;clearTimeout(timer);showPrivate(null);});
 document.addEventListener("visibilitychange",()=>{if(document.hidden){++version;clearTimeout(timer);showPrivate(null);}else refresh();});
 if(document.readyState==="complete")refresh();
}
})();
