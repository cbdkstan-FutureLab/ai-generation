// Test the three languages and guest / member / reviewer transitions without production accounts.
const {readFileSync}=require("node:fs");
const uiTest=async src=>{
 const check=(result,label)=>{if(!result)throw Error(label)};
 class Element{
 constructor(tag){this.tag=tag;this.children=[];this.isConnected=true;this.attributes={};this.classList={toggle:()=>{}};this.textContent="";this.listeners={}}
 setAttribute(k,v){this.attributes[k]=v}removeAttribute(k){delete this.attributes[k]}addEventListener(k,f){this.listeners[k]=f}
 append(...nodes){for(const node of nodes){node.parent=this;this.children.push(node)}}
 remove(){this.parent.children=this.parent.children.filter(q=>q!==this)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 all(){return [this,...this.children.flatMap(q=>q.all())]}
 querySelector(sel){return this.all().find(q=>q.tag===sel||q.className?.split(" ").includes(sel.substring(1)))}
 focus(){}reset(){}
 }
 const win={confirm:()=>true}, doc={createElement:t=>new Element(t)};
 const log=[];const item={id:"10",alias:"E892C",state:"live",mine:false,body:"<fake>",created:"2026-12-13T09:00:00Z",likes:0,replies:1};
 let mod=false,own=[];
 const fetch=async(path,req)=>{const data=JSON.parse(req.body);log.push(data);const {op}=data;
 if(op==="post"||op==="reply")own.unshift({...item,id:String(12+own.length),state:"pending",mine:true,body:data.text,
   parent:data.id||null,context:data.id?item.body:null,likes:0,replies:0});
 const items=op==="review"?[{...item,state:"pending"}]:op==="replies"?[{...item,parent:"10",id:"11"}]:
             op==="mine"?own:[...own,{...item}];
 return {ok:true,json:async()=>({ok:true,reviewer:mod,waiting:1,items})}};
 new Function("window","document","fetch","AbortSignal",src)(win,doc,fetch,{timeout:()=>null});
 const tick=async()=>{for(let i=0;i<18;i++)await Promise.resolve()};
 for(const lang of ["en","zh","ms"]){
  own=[];const guest=new Element("root");win.mountCommunity(guest,lang,null);
  check(guest.all().some(e=>e.href==="/login?next=community"),"guest "+lang);
  const root=new Element("root");win.mountCommunity(root,lang,{name:"Example"});await tick();
  check(root.querySelector(".talk-body")?.textContent==="<fake>","rendered "+lang);
  const write=root.querySelector(".talk-write"),editor=root.querySelector("form");
  check(editor.hidden && write.attributes["aria-expanded"]==="false","feed is visible first");
  const row=root.querySelector(".talk-card").children[2];
  await row.children[0].listeners.click();await tick();
  check(log.at(-1).op==="like","like");
  await row.children[2].listeners.click();await tick();
  check(root.querySelector(".talk-replies").children.length===1,"replies");
  await row.children[1].listeners.click();await tick();
  const fs=root.all().filter(n=>n.tag==="form");check(fs.length===2,"reply form");
  for(const form of fs.reverse()){
   if(form===editor){write.listeners.click();check(!form.hidden,"open composer");}
   const message=form===editor?"My game":"My reply";
   form.querySelector("textarea").value=message;
   form.querySelector("input").checked=true;
   await form.listeners.submit({preventDefault(){}});await tick();
   check(log.at(-1).op==="feed"&&editor.hidden,"stay on discussions after submit");
   check(root.querySelector(".talk-body").textContent===message,"newest submission first");
   check(root.querySelector(".talk-state").textContent.includes(({en:"Automatic check",zh:"自动复核",ms:"Semakan automatik"})[lang]),"own pending label");
   const revisit=new Element("root");win.mountCommunity(revisit,lang,{name:"Example"});await tick();
   check(revisit.querySelector(".talk-body").textContent===message,"still present after returning");
   check(revisit.all().filter(el=>el.className==="talk-body").length===own.length+1,"pending and published together");
   const nav=revisit.querySelector(".talk-tabs");
   check(nav.children[0].textContent===({en:"All posts",zh:"全部帖子",ms:"Semua hantaran"})[lang],"shared feed tab");
   check(nav.children[0].attributes["aria-pressed"]==="true"&&revisit.all().some(e=>e.textContent==="<fake>"),"another author's post after returning");
   await nav.children[1].listeners.click();await tick();
   check(log.at(-1).op==="mine","My posts remains available");
  }
  check(log.some(r=>r.op==="post")&&log.some(r=>r.op==="reply"),"writes");
  own=[{...item,state:"pending",mine:false,body:"Private"}];
  const other=new Element("root");win.mountCommunity(other,lang,{name:"Different user"});await tick();
  check(!other.all().some(n=>n.textContent==="Private"),"hide other members' private items");
  mod=true;const review=new Element("root");win.mountCommunity(review,lang,{name:"Example"});await tick();
  await review.querySelector(".talk-tabs").children[2].listeners.click();await tick();
  await review.querySelector(".approve").listeners.click();await tick();
  check(log.at(-2).op==="approve","review");mod=false;
  console.log(lang+" simulated guest, feed, post, reply, like, review UI passed")
 }
};
uiTest(readFileSync(require.resolve("../community.js"),"utf8")).catch(err=>{console.error(err);process.exitCode=1});
