(function(){
"use strict";
const api=(action,body)=>fetch("/api/auth-live?action="+action,{
 method:body?"POST":"GET",credentials:"same-origin",cache:"no-store",redirect:"error",
 headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined,
 signal:AbortSignal.timeout(17000)
});
const ui=window.accountUI;
const account=window.homeAccount={current:null,start};
function start(root,language,render){
 let version=0,timer=0,busy=false,dialog=null,toastTimer=0;
 const setup=new URLSearchParams(location.search).get("setup");
 let resumeSetup=location.pathname==="/"&&["1","family"].includes(setup);
 const copy=()=>ui.text[language()];
 const toast=document.createElement("div");
 toast.className="account-message";toast.role="status";toast.hidden=true;
 document.body.append(toast);
 function message(s){
   clearTimeout(toastTimer);toast.textContent=s;toast.hidden=!s;
   if(s)toastTimer=setTimeout(()=>message(""),4800);
 }
 function dismiss(){
   const old=dialog;dialog=null;
   if(old){old.close();old.remove();}
 }
 function show(next){
   const before=account.current;
   account.current=next;
   if(!next)dismiss();
   if(before?.name!==next?.name)render();
 }
 function schedule(){
   clearTimeout(timer);
   if(account.current&&!document.hidden)timer=setTimeout(refresh,60000);
 }
 async function refresh(){
   if(busy||document.hidden)return;
   const id=++version;
   try{
     const result=await api("home");
     if(!result.ok)throw new Error();
     const {member}=await result.json();
     if(id!==version)return;
     if(account.current&&!member)message(copy().expired);
     show(member&&typeof member.name==="string"?{name:member.name}:null);
     if(resumeSetup){
       if(!account.current){location.replace("/login?setup=1");return;}
       resumeSetup=false;
       history.replaceState(null,"","/");
       editor(setup==="family");
     }
   }catch{
     if(id!==version)return;
     show(null);message(copy().error);
     timer=setTimeout(refresh,30000);return;
   }
   schedule();
 }
 function expire(s){
   ++version;clearTimeout(timer);show(null);message(s);
 }
 async function editor(restore=false){
   if(dialog||busy)return;
   const el=document.createElement("dialog"),t=copy();
   dialog=el;el.className="profile-dialog";
   el.setAttribute("aria-labelledby","profile-heading");
   el.innerHTML='<header><h2 id="profile-heading">'+(account.current.name?t.edit:t.finish)+'</h2>'+
    '<button type="button" class="profile-close" aria-label="'+t.cancel+'">×</button></header><p role="status">'+t.wait+'</p>';
   document.body.append(el);
   el.querySelector("button").onclick=dismiss;
   el.addEventListener("close",()=>{if(dialog===el)dismiss();});
   el.showModal();
   try{
     const result=await api("session");
     if(dialog!==el)return;
     if(result.status===401){expire(t.expired);return;}
     if(!result.ok)throw new Error();
     const {member}=await result.json();
     if(dialog!==el)return;
     if(!member?.email)throw new Error();
     el.querySelector("p").remove();
     const form=document.createElement("form");
     form.method="post";
     form.innerHTML=ui.fields(language(),true)+'<div class="profile-controls"><button class="btn" type="submit">'+t.save+
      '</button><button class="btn alt" type="button">'+t.cancel+'</button><a href="/privacy" target="_blank" rel="noopener">'+t.notice+'</a></div><p class="profile-status" role="status"></p>';
     el.append(form);
     ui.fill(form,member.profile);
     window.familyUI.mount(form,language(),member);
     if(restore&&member.profile?.account_type==="parent"&&!member.children?.length){
       const warning=document.createElement("p");
       warning.className="profile-status";warning.textContent=window.familyUI.labels[language()].restore;form.prepend(warning);
     }
     form.querySelector("#pf-email").value=member.email;
     form.querySelector('[type="button"]').onclick=dismiss;
     const button=form.querySelector('[type="submit"]'),status=form.querySelector('[role="status"]');
     form.onsubmit=async event=>{
       event.preventDefault();
       if(busy||dialog!==el)return;
       const profile=ui.read(form);
       if(!profile){status.textContent=t.invalid;return;}
       const data={email:member.email,editing:!!member.profile,profile};
       if(profile.account_type==="parent"){
         data.family=form.readFamily();
         if(!data.family){status.textContent=window.familyUI.labels[language()].invalid;return;}
       }
       busy=true;++version;clearTimeout(timer);button.disabled=true;status.textContent=t.wait;
       try{
         const response=await api("profile",data);
         if(response.status===401){expire(t.expired);return;}
         if(response.status===409){dismiss();message(t.changed);return;}
         if(response.status===400){status.textContent=(await response.json()).error==="invalid_family"?window.familyUI.labels[language()].invalid:t.invalid;return;}
         if(!response.ok)throw new Error();
         const {name}=await response.json();
         if(dialog!==el)return;
         dismiss();show({name});message(t.saved);
         root.querySelector(".mast")?.scrollIntoView({block:"start"});
       }catch{status.textContent=t.error;}
       finally{busy=false;button.disabled=false;if(dialog!==el)refresh();else schedule();}
     };
   }catch{if(dialog===el)el.querySelector('[role="status"]').textContent=t.error;}
 }
 async function signOut(){
   if(busy)return;
   busy=true;dismiss();clearTimeout(timer);++version;
   try{
     const r=await api("logout",{});
     show(null);
     if(!r.ok)message(copy().logoutError);
   }catch{message(copy().logoutError);}
   finally{busy=false;refresh();}
 }
 root.addEventListener("click",e=>{
   const action=e.target.closest("[data-act]")?.dataset.act;
   const menu=root.querySelector(".account-menu");
   if(menu&&!e.target.closest("summary"))menu.open=false;
   if(!account.current)return;
   if(action==="edit-profile")editor();
   if(action==="sign-out")signOut();
 });
 root.addEventListener("keydown",e=>{
   const menu=root.querySelector(".account-menu[open]");
   if(menu&&e.key==="Escape"){menu.open=false;menu.querySelector("summary").focus();}
 });
 addEventListener("pagehide",()=>{++version;clearTimeout(timer);show(null);message("");});
 addEventListener("pageshow",e=>{if(e.persisted)refresh();});
 document.addEventListener("visibilitychange",()=>{
   if(document.hidden){++version;clearTimeout(timer);}
   else refresh();
 });
 refresh();
}
})();
