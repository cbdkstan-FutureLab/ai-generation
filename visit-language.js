// Start a new visit in English. A manual selection survives same-tab
// navigation and reloads, never a later entry from another site or a bookmark.
(function(){
 "use strict";
 const key="agc-visit-language";
 function read(){
   try{
     const nav=window.performance?.getEntriesByType?.("navigation")?.[0]?.type;
     const internal=document.referrer && new URL(document.referrer).origin===location.origin;
     if(nav==="navigate"&&!internal){
       sessionStorage.removeItem(key);
       return "en";
     }
     const choice=sessionStorage.getItem(key);
     if(choice==="zh"||choice==="ms")return choice;
   }catch{}
   return "en";
 }
 function select(choice){
   if(!["en","zh","ms"].includes(choice))return;
   try{sessionStorage.setItem(key,choice);}catch{}
 }
 window.visitLanguage={read,select};
})();
