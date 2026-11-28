import { readFileSync } from "node:fs";
const source=readFileSync(new URL("preview.js",import.meta.url),"utf8");
const files=Object.fromEntries(["index","login","register","member","rules","privacy"].map(p=>{const file=p+".html";return [file,readFileSync(new URL(file,import.meta.url),"utf8")]}));
console.log((function(source,files){
 const check=(v,msg)=>{if(!v)throw Error(msg);};
 const make=(page,reduced=false,language="en")=>{
  const rootEvt={},docEvt={},mqlEvt={},nodes={};let idn=1, markup="",assigned=""; const queue=new Map(),stored={"agc-language":language}; let blocked=false;
  const el=(id,attrs={})=>({id,attrs,dataset:{},textContent:"",value:"",style:{},classList:{remove(){},add(){}},disabled:false,hidden:false,checked:false,setAttribute(k,v){this.attrs[k]=v;},getAttribute(k){return k==="src"?this.src??null:this.attrs[k];},focus(){},closest(s){return s==="[data-carousel]"?nodes.carousel:this;},contains(){return false;}});
  const mql={matches:reduced,addEventListener(k,f){mqlEvt[k]=f;}};
  const root={addEventListener(k,f){rootEvt[k]=f;},querySelector(s){return nodes[s.startsWith("#")?s.slice(1):"carousel"]??null;}};
  Object.defineProperty(root,"innerHTML",{get:()=>markup,set(v){
   markup=v;for(const k of Object.keys(nodes))delete nodes[k];
   for(const mm of v.matchAll(/<[^>]+ id="([^"]+)"[^>]*>/g)){const [,id]=mm;nodes[id]=el(id);nodes[id].hidden=mm[0].includes(" hidden");nodes[id].disabled=mm[0].includes(" disabled");nodes[id].checked=mm[0].includes(" checked");}
   if(v.includes("data-carousel")){nodes.carousel=el("carousel");nodes.carousel.querySelectorAll=()=> nodes.dots??=(Array.from({length:3},(_,i)=>el("dot"+i)));}
  }});
  const document={body:{dataset:{page}},documentElement:{},querySelector:()=>root,getElementById:id=>nodes[id],addEventListener(k,f){docEvt[k]=f;},hidden:false};
  const window={matchMedia:()=>mql,setTimeout(f,ms){check(ms===7000,"auto interval");const a=idn++;queue.set(a,f);return a;},clearTimeout(i){queue.delete(i);},location:{assign(x){check(x==="/member","no outgoing route");assigned=x;}}};
  const localStorage={getItem(k){return stored[k];},setItem(k,v){check(k==="agc-language","only locale stored");stored[k]=v;}};
  new Function("window","document","localStorage","fetch",source)(window,document,localStorage,()=>{throw Error("network unavailable")});
  return {nodes,root,stored,queue,document,
   click(act){const e=el("");e.dataset.act=act;rootEvt.click({target:e});},
   change(id,value){const n=nodes[id]; if(id==="acceptRules")n.checked=value;else n.value=value; rootEvt.change({target:n});},
   key(key){rootEvt.keydown({target:nodes.carousel,key,preventDefault(){blocked=true;}});return blocked;}, tick(){const [i,f]=queue.entries().next().value;queue.delete(i);f();},
   hover(h){rootEvt[h?"mouseover":"mouseout"]({target:nodes.carousel,relatedTarget:null});},
   hide(h){document.hidden=h;docEvt.visibilitychange();},
   reduced(v){mql.matches=v;mqlEvt.change();},
   assigned(){return assigned;}};
 };
 check(Object.keys(files).length===6,"six routes");
 for(const [file,page] of Object.entries(files)){
  check(page.includes('data-page="'+(file==="index.html"?"home":file.split(".")[0])+'"'),"route identity");
  check(page.includes('name="robots"')&&!/<form\b/.test(page),"no HTML submission or index");
 }
 const p=make("home"); check(p.nodes.slidePic.src==="/students-collaborating.webp","first image");check(p.queue.size===1,"autoplay");
 const first=p.nodes.slideTitle.textContent;p.tick();check(p.nodes.slideTitle.textContent!==first&&p.nodes.slidePic.src.endsWith("patterns.svg"),"autoplay next");
 p.click("next");check(p.nodes.slidePic.src.endsWith("makers.svg"),"next button");
 p.click("dot0");check(p.nodes.slidePic.src.endsWith(".webp"),"dot");
 check(p.key("ArrowLeft")&&p.nodes.slidePic.src.endsWith("makers.svg"),"left");
 p.key("Home");check(p.nodes.slidePic.src.endsWith(".webp"),"Home");
 p.key("End");check(p.nodes.slidePic.src.endsWith("makers.svg"),"End");
 p.click("pause");check(p.queue.size===0,"pause");p.click("pause");check(p.queue.size===1,"play");
 p.hover(true);check(p.queue.size===0,"hover hold");p.hover(false);check(p.queue.size===1,"hover resume");
 p.hide(true);check(p.queue.size===0,"hidden stop");p.hide(false);check(p.queue.size===1,"visibility resume");
 p.reduced(true);check(p.queue.size===0&&p.nodes.pause.disabled,"reduced motion");p.click("prev");check(p.nodes.slidePic.src.endsWith("patterns.svg"),"manual reduced");
 p.change("language","zh");check(p.document.documentElement.lang==="zh-Hans"&&p.stored["agc-language"]==="zh"&&p.root.innerHTML.includes("7–10"),"Chinese");
 p.change("language","ms");check(p.document.documentElement.lang==="ms-MY"&&p.root.innerHTML.includes("Terokai"),"BM");
 const login=make("login");check(login.root.innerHTML.includes("readonly")&&!/<form\b/.test(login.root.innerHTML),"readonly login");
 login.click("password");check(login.nodes.password.type==="text","show");login.click("password");check(login.nodes.password.type==="password","hide");login.click("forgot");check(!login.nodes.resetBox.hidden,"forgot help");login.click("close-reset");check(login.nodes.resetBox.hidden,"close");
 const reg=make("register");check(reg.nodes.continueDemo.disabled&&!reg.nodes.acceptRules.checked,"unchecked and disabled");
 reg.click("join-demo");check(!reg.assigned(),"reject unchecked");reg.change("acceptRules",true);check(!reg.nodes.continueDemo.disabled,"enable");reg.change("acceptRules",false);check(reg.nodes.continueDemo.disabled,"revoke");reg.change("acceptRules",true);reg.click("join-demo");check(reg.assigned()==="/member","demo only");
 const mem=make("member",true,"ms");check(mem.nodes.discussionBox.hidden,"discussion closed");mem.click("discussion");check(!mem.nodes.discussionBox.hidden&&mem.root.innerHTML.includes("Tiada hantaran ahli"),"moderated placeholder");
 check(make("rules",false,"zh").root.innerHTML.includes("并非已生效"),"ZH rules");check(make("privacy",false,"ms").root.innerHTML.includes("tidak mengumpul"),"BM privacy");
 check(!/\bfetch\s*\(|XMLHttpRequest|\bnavigator\.sendBeacon|\.submit\s*\(/.test(source),"no external submit API");
 return "PASS 6 routes, EN/ZH/BM, carousel/keyboard/pause/dots/visibility/reduced motion, no-op auth, mandatory rules toggle, moderated preview, no network or personal-data submission (DOM fixture only)";
})(source,files));
