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
 let mod=false;
 const fetch=async(path,req)=>{const data=JSON.parse(req.body);log.push(data);const {op}=data;
 return {ok:true,json:async()=>({ok:true,reviewer:mod,waiting:1,items:[op==="review"?{...item,state:"pending"}:op==="replies"?{...item,parent:"10",id:"11"}:{...item}]})}};
 new Function("window","document","fetch","AbortSignal",src)(win,doc,fetch,{timeout:()=>null});
 const tick=async()=>{for(let i=0;i<18;i++)await Promise.resolve()};
 for(const lang of ["en","zh","ms"]){
  const guest=new Element("root");win.mountCommunity(guest,lang,null);
  check(guest.all().some(e=>e.href==="/login?next=community"),"guest "+lang);
  const root=new Element("root");win.mountCommunity(root,lang,{name:"Example"});await tick();
  check(root.querySelector(".talk-body")?.textContent==="<fake>","rendered "+lang);
  const row=root.querySelector(".talk-card").children[2];
  await row.children[0].listeners.click();await tick();
  check(log.at(-1).op==="like","like");
  await row.children[2].listeners.click();await tick();
  check(root.querySelector(".talk-replies").children.length===1,"replies");
  await row.children[1].listeners.click();await tick();
  const fs=root.all().filter(n=>n.tag==="form");check(fs.length===2,"reply form");
  for(const form of fs.reverse()){
   form.querySelector("textarea").value="My game";
   form.querySelector("input").checked=true;
   await form.listeners.submit({preventDefault(){}});await tick();
   check(log.at(-1).op==="mine","my posts");
  }
  check(log.some(r=>r.op==="post")&&log.some(r=>r.op==="reply"),"writes");
  mod=true;const review=new Element("root");win.mountCommunity(review,lang,{name:"Example"});await tick();
  await review.querySelector(".talk-tabs").children[2].listeners.click();await tick();
  await review.querySelector(".approve").listeners.click();await tick();
  check(log.at(-2).op==="approve","review");mod=false;
  console.log(lang+" simulated guest, feed, post, reply, like, review UI passed")
 }
};
uiTest(readFileSync(require.resolve("../community.js"),"utf8")).catch(err=>{console.error(err);process.exitCode=1});
