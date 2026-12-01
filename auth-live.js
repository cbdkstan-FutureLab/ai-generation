(()=>{"use strict";
const I={"en":{"locale":"en-MY","home":"Home","rules":"Community Rules","privacy":"Privacy","login":"Sign in","register":"Create an account","member":"My account","email":"Email","password":"Password","submit":"Sign in","leave":"Sign out","gate":"Use your own email address.","pending":"Checking…","deny":"Check your email and password, and confirm your email before signing in.","down":"Account access is not available right now.","throttle":"Too many attempts. Try again later.","label":"Signed in as","welcome":"You can sign out at any time.","signoutError":"Sign-out could not be confirmed. Please try again.","create":"Register","checkMail":"If this address can be registered, a confirmation email will arrive. Open the link in this browser.","confirmed":"Email confirmed. You can sign in now.","confirmFailed":"Email confirmation did not finish. Open the link in the browser where you registered or register again.","consent":"I agree to the Community Rules.","note":"Use an email address you can access. Do not submit a child’s personal information."},"zh":{"locale":"zh-Hans","home":"首页","rules":"社群守则","privacy":"隐私说明","login":"登录","register":"注册账号","member":"我的账号","email":"邮箱","password":"密码","submit":"登录","leave":"退出登录","gate":"请使用你自己的邮箱地址。","pending":"正在验证…","deny":"请检查邮箱和密码，并在登录前确认邮箱。","down":"账号服务暂未开放或暂不可用。","throttle":"尝试次数过多，请稍后再试。","label":"当前登录邮箱","welcome":"你可以随时退出。","signoutError":"无法确认是否退出成功，请重试。","create":"注册","checkMail":"如果此邮箱可以注册，你将收到确认邮件。请用当前浏览器打开链接。","confirmed":"邮箱已确认，现在可以登录。","confirmFailed":"邮箱确认未完成。请用注册时的浏览器打开链接，或重新注册。","consent":"我同意遵守社群守则。","note":"请使用你可以查收邮件的地址，不要填写孩子的个人资料。"},"ms":{"locale":"ms-MY","home":"Laman utama","rules":"Peraturan Komuniti","privacy":"Privasi","login":"Log masuk","register":"Cipta akaun","member":"Akaun saya","email":"E-mel","password":"Kata laluan","submit":"Log masuk","leave":"Log keluar","gate":"Gunakan alamat e-mel anda sendiri.","pending":"Sedang menyemak…","deny":"Semak e-mel dan kata laluan anda, dan sahkan e-mel sebelum log masuk.","down":"Akses akaun tidak tersedia buat masa ini.","throttle":"Terlalu banyak percubaan. Cuba lagi nanti.","label":"Log masuk sebagai","welcome":"Anda boleh log keluar pada bila-bila masa.","signoutError":"Log keluar tidak dapat disahkan. Cuba lagi.","create":"Daftar","checkMail":"Jika alamat ini boleh didaftarkan, anda akan menerima e-mel pengesahan. Buka pautan dalam pelayar ini.","confirmed":"E-mel disahkan. Anda boleh log masuk sekarang.","confirmFailed":"E-mel belum disahkan. Buka pautan dalam pelayar asal atau daftar semula.","consent":"Saya bersetuju dengan Peraturan Komuniti.","note":"Gunakan e-mel yang boleh anda akses. Jangan masukkan maklumat peribadi kanak-kanak."}};
const root=document.querySelector("[data-app]"),page=document.body.dataset.page;
document.body.classList?.add("auth-context");
if(!root||!["login","register","member"].includes(page))return;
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
 if(scope){scope.hidden=!current;alias.textContent=current?.email||"";entrance.hidden=!!current;}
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
 const id=++version;clearTimeout(timer);showPrivate(null);status("pending");
 try{
   const r=await api("session");
   if(id!==version)return;
   if(!r.ok){status(r.status===401?"deny":"down");return;}
   const answer=await r.json();
   if(id!==version)return;
   if(typeof answer?.member?.email!=="string"||!answer.member.email){status("down");return;}
   showPrivate({email:answer.member.email});status(null);
   timer=setTimeout(refresh,60000);
 }catch{if(id===version)status("down");}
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
