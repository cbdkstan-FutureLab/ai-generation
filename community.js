(function(){
"use strict";
const copy={
 en:{
  title:"Member discussions",intro:"What would you build with AI?",hint:"Share a project idea, ask a coding question or help another family.",
  gate:"Sign in with a verified adult account to see the conversation. Children can take part with a parent.",login:"Sign in",join:"Create an account",finish:"Complete your profile",rules:"Community rules",notice:"Your nickname is assigned automatically. Keep names, schools, links and contact details out of your post. Posts and replies are checked automatically. Some messages need a second check.",agree:"I accept the community rules. This message is safe for children.",feed:"All posts",everyone:"See what other members are making and share your ideas. Newest posts appear first.",mine:"My posts",review:"Review",refresh:"Refresh",post:"New post",reply:"Reply",placeholder:"What are you making or curious about?",submit:"Post",unsafe:"Remove violent, adult or hurtful language and personal details.",revise:"Not published · Please rephrase",published:"Published in discussions.",replied:"Reply published.",cancel:"Cancel",pending:"Awaiting review",privateNote:"Automatic check in progress",flagged:"Reported",live:"Published",like:"Like",unlike:"Unlike",report:"Report",remove:"Remove",approve:"Approve",deleteAsk:"Remove this message and its replies? This cannot be undone.",reportAsk:"Report this message and hide it for review?",reported:"Hidden and sent for review.",sent:"Saved. Other members can see this after approval.",removed:"Removed.",approved:"Approved and published.",empty:"No posts here yet.",replies:"Replies",more:"Show more",member:"Member",you:"You",loading:"Loading…",close:"Close replies",back:"Back",discussion:"Original post",confirm:"Before approving, check for personal details, bullying, adult content and unsafe links.",retry:"Please try again.",rulesError:"Please accept the community rules.",content:"Remove contact details, links and angle brackets, then try again.",duplicate:"You have already submitted this.",wait:"Please wait before sending another message.",failed:"Could not complete this request. Refresh and try again.",expired:"Your session has ended. Sign in again.",emptyQueue:"No messages are waiting for review."
 },
 zh:{
  title:"会员讨论区",intro:"你想用 AI 做出什么？",hint:"分享一个创意，问个编程问题，或帮其他家庭一起想办法。",
  gate:"请使用已验证的成人账号登录后查看讨论。孩子可以和家长一起参与。",login:"登录",join:"注册会员",finish:"完成会员资料",rules:"社区守则",notice:"系统会为你分配化名。请勿填写真实姓名、学校、链接或联系方式。系统会自动检查帖子和回复，部分内容需要进一步复核。",agree:"我同意社区守则，确认内容适合孩子阅读。",feed:"全部帖子",everyone:"看看其他会员在做什么，也分享你的点子。最新帖子会显示在最上方。",mine:"我的发言",review:"审核",refresh:"刷新",post:"发帖",reply:"回复",placeholder:"你在做什么项目？遇到了什么有趣的问题？",submit:"发布",unsafe:"请去掉暴力、成人、伤人用语和私人资料后再试。",revise:"未发布 · 请换个说法重新提交",published:"已发布到讨论区。",replied:"回复已发布。",cancel:"取消",pending:"待审核",privateNote:"自动复核中 · 其他会员暂不可见",flagged:"已举报",live:"已发布",like:"点赞",unlike:"取消点赞",report:"举报",remove:"移除",approve:"通过",deleteAsk:"确定移除这条发言和相关回复？移除后无法恢复。",reportAsk:"确定举报并暂时隐藏这条发言，交由管理员审核？",reported:"已隐藏并送交复核。",sent:"已保存，审核通过后其他会员就能看到。",removed:"已移除。",approved:"已通过并发布。",empty:"暂时还没有发言。",replies:"条回复",more:"显示更多",member:"会员",you:"你",loading:"正在加载…",close:"收起回复",back:"返回",discussion:"原帖",confirm:"通过前，请检查是否包含个人资料、霸凌、成人内容或危险链接。",retry:"请重试。",rulesError:"请先同意社区守则。",content:"请删除联系方式、链接或尖括号后重试。",duplicate:"你已提交过这条内容。",wait:"请稍后再发言。",failed:"暂时无法完成操作，请刷新后重试。",expired:"登录已过期，请重新登录。",emptyQueue:"目前没有待审核的发言。"
 },
 ms:{
  title:"Perbincangan ahli",intro:"Apa yang anda ingin cipta dengan AI?",hint:"Kongsi idea projek, tanya tentang pengekodan atau bantu keluarga lain.",
  gate:"Log masuk dengan akaun dewasa yang disahkan untuk melihat perbincangan. Anak boleh menyertai bersama ibu bapa.",login:"Log masuk",join:"Daftar akaun",finish:"Lengkapkan profil",rules:"Peraturan komuniti",notice:"Nama samaran diberikan secara automatik. Jangan kongsi nama, sekolah, pautan atau butiran hubungan. Hantaran dan balasan disemak secara automatik. Ada mesej yang perlu disemak semula.",agree:"Saya menerima peraturan komuniti. Mesej ini sesuai untuk kanak-kanak.",feed:"Semua hantaran",everyone:"Lihat hasil ahli lain dan kongsi idea anda. Hantaran terbaharu dipaparkan dahulu.",mine:"Hantaran saya",review:"Semakan",refresh:"Muat semula",post:"Hantaran baharu",reply:"Balas",placeholder:"Apakah projek atau soalan anda?",submit:"Hantar",unsafe:"Buang perkataan ganas, lucah atau menghina dan maklumat peribadi.",revise:"Tidak disiarkan · Sila tulis semula",published:"Hantaran disiarkan.",replied:"Balasan disiarkan.",cancel:"Batal",pending:"Menunggu semakan",privateNote:"Semakan automatik sedang dijalankan",flagged:"Dilaporkan",live:"Disiarkan",like:"Suka",unlike:"Batal suka",report:"Lapor",remove:"Padam",approve:"Luluskan",deleteAsk:"Padam mesej dan balasannya? Tindakan ini tidak boleh diundur.",reportAsk:"Laporkan dan sembunyikan mesej ini untuk semakan?",reported:"Disembunyikan untuk semakan.",sent:"Disimpan. Ahli lain boleh melihatnya selepas diluluskan.",removed:"Dipadam.",approved:"Diluluskan dan disiarkan.",empty:"Belum ada hantaran.",replies:"balasan",more:"Lihat lagi",member:"Ahli",you:"Anda",loading:"Memuatkan…",close:"Tutup balasan",back:"Kembali",discussion:"Hantaran asal",confirm:"Sebelum meluluskan, semak butiran peribadi, buli, kandungan dewasa dan pautan tidak selamat.",retry:"Sila cuba lagi.",rulesError:"Sila terima peraturan komuniti.",content:"Buang butiran hubungan, pautan dan kurungan sudut dahulu.",duplicate:"Anda telah menghantarnya.",wait:"Tunggu sebentar sebelum menghantar lagi.",failed:"Permintaan gagal. Muat semula dan cuba lagi.",expired:"Sesi tamat. Sila log masuk semula.",emptyQueue:"Tiada mesej untuk disemak."
 }
};
const el=(tag,cls,text)=>{
 const n=document.createElement(tag);
 if(cls)n.className=cls;
 if(text!==undefined)n.textContent=text;
 return n;
};
const link=(href,label,cls)=>{const a=el("a",cls,label);a.href=href;return a;};
const button=(label,fn,cls="talk-button")=>{
 const b=el("button",cls,label);b.type="button";b.addEventListener("click",()=>fn(b));return b;
};
window.mountCommunity=function(root,lang,account){
 const t=copy[lang]||copy.en;
 const hero=el("header","talk-hero"),txt=el("div");
 if(account?.name){
   hero.classList.toggle("talk-member",true);
   txt.append(el("h1","",t.title),el("p","",t.everyone));
 }else txt.append(el("div","talk-label",t.title),el("h1","",t.intro),el("p","",t.hint));
 const photo=el("img");photo.alt="";photo.src="/community-workshop.webp";
 hero.append(txt,photo);root.append(hero);
 const panel=el("section","talk-panel");root.append(panel);
 const access=(expired=false)=>{
   const row=el("div","talk-row");
   if(!account||expired)row.append(link("/login?next=community",t.login,"btn"),link("/register",t.join,"btn alt"));
   else row.append(link("/?setup=1",t.finish,"btn"));
   panel.replaceChildren(el("p","",expired?t.expired:t.gate),row);
 };
 if(!account?.name){access();return;}
 let mode="feed",busy=false,reviewer=false,waiting=0;
 const tabs=el("div","talk-row talk-tabs");
 const status=el("div","talk-status");status.setAttribute("role","status");status.tabIndex=-1;
 const list=el("div","talk-list");
 const reviewNote=el("div","talk-notice",t.confirm);reviewNote.hidden=true;
 const editor=compose(null);
 editor.id="new-post";
 const write=button("+ "+t.post,()=>openEditor(editor.hidden),"btn talk-write");
 write.setAttribute("aria-controls",editor.id);
 const toolbar=el("div","talk-row talk-toolbar");
 toolbar.append(tabs,write);
 panel.append(toolbar,editor,reviewNote,status,list);
 openEditor(false);
 function openEditor(open){
   editor.hidden=!open;
   write.textContent=open?t.cancel:"+ "+t.post;
   write.setAttribute("aria-expanded",String(open));
   if(open)editor.querySelector("textarea").focus();
 }
 function msg(value,error=false){
   status.classList.toggle("problem",error);status.textContent=value;
   if(value)status.focus();
 }
 async function api(data){
   if(busy||!root.isConnected)return null;
   busy=true;panel.setAttribute("aria-busy","true");
   try{
    const r=await fetch("/api/auth-live?action=board",{method:"POST",cache:"no-store",credentials:"same-origin",
     headers:{"Content-Type":"application/json"},redirect:"error",body:JSON.stringify(data),signal:AbortSignal.timeout(18000)});
    if(!root.isConnected)return null;
    if(r.status===401){access(true);return null;}
    const ans=await r.json();
    if(!r.ok||ans.error){
     const key=["content","duplicate","wait","unsafe"].includes(ans.error)?ans.error:ans.error==="rules"?"rulesError":"failed";
     msg(t[key],true);return null;
    }
    return ans;
   }catch{if(root.isConnected)msg(t.failed,true);return null;}
   finally{busy=false;panel.removeAttribute("aria-busy");}
 }
 function compose(parent){
   const f=el("form","talk-compose"),id="talk-body-"+(parent||"new");
   const label=el("label","talk-label",parent?t.reply:t.post);label.htmlFor=id;
   const box=el("textarea");box.id=id;box.maxLength=600;box.required=true;box.rows=3;box.placeholder=t.placeholder;
   const count=el("small","talk-count","0 / 600");
   box.oninput=()=>{count.textContent=box.value.length+" / 600";box.setCustomValidity("");};
   const agree=el("label","talk-agree"),check=el("input");check.type="checkbox";check.required=true;
   agree.append(check,el("span","",t.agree));
   const row=el("div","talk-row"),send=el("button","btn",t.submit);send.type="submit";
   row.append(send,count);
   if(parent)row.append(button(t.cancel,()=>f.remove()));
   const notice=el("div","talk-notice",t.notice+" ");
   notice.append(link("/rules",t.rules));
   f.append(label,box,notice,agree,row);
   f.addEventListener("submit",async ev=>{
    ev.preventDefault();if(busy)return;
    if(!box.value.trim()){box.setCustomValidity(t.placeholder);box.reportValidity();return;}
    send.disabled=true;box.readOnly=true;
    const out=await api({op:parent?"reply":"post",...(parent?{id:parent}:{}),text:box.value.trim(),agree:check.checked});
    send.disabled=false;box.readOnly=false;
    if(!out?.ok)return;
    if(parent)f.remove();else{f.reset();count.textContent="0 / 600";openEditor(false);}
    await load("feed",null,out.state==="live"?(parent?t.replied:t.published):t.sent);
   });
   return f;
 }
 function drawTabs(){
   tabs.replaceChildren();
   for(const name of reviewer?["feed","mine","review"]:["feed","mine"]){
     const b=button(t[name]+(name==="review"?" ("+waiting+")":""),()=>load(name));
     b.setAttribute("aria-pressed",String(mode===name));tabs.append(b);
   }
   tabs.append(button(t.refresh,()=>load(mode),"talk-button talk-refresh"));
   reviewNote.hidden=mode!=="review";write.hidden=mode==="review";
   if(mode==="review")openEditor(false);
 }
 async function load(next,before=null,success=""){
   if(busy)return;
   if(!list.children.length)status.textContent=t.loading;
   const out=await api({op:next,...(before?{before}:{})});
   if(!out)return;
   reviewer=out.reviewer;waiting=out.waiting;mode=next;drawTabs();
   if(!before)list.replaceChildren();
   else list.querySelector(".main-next")?.remove();
   msg(success);
   if(!before&&!out.items.length)list.append(el("p","talk-empty",mode==="review"?t.emptyQueue:t.empty));
   for(const item of out.items){
     // Never render another member's unpublished text in the discussion list.
     if(mode==="feed" && item.state!=="live" && !(item.mine===true && ["pending","revise"].includes(item.state)))continue;
     list.append(card(item,false));
   }
   if(out.more)list.append(button(t.more,()=>load(mode,out.items[out.items.length-1].id),"talk-button main-next"));
 }
 function card(item,nested){
   const wrap=el("article","talk-card"),header=el("header","talk-row");
   const by=item.mine?t.you:t.member+" "+item.alias;
   const date=new Date(item.created).toLocaleString(({en:"en-MY",zh:"zh-CN",ms:"ms-MY"})[lang],{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kuala_Lumpur"});
   header.append(el("strong","",by),el("time","",date));
   const pending=item.mine && item.state==="pending" && mode!=="review";
   if(pending)wrap.classList.toggle("talk-pending",true);
   if(item.state!=="live"||mode==="mine")header.append(el("span","talk-state",pending?t.privateNote:t[item.state]));
   wrap.append(header);
   if(item.parent&&!nested)wrap.append(el("blockquote","",item.context||t.reply));
   wrap.append(el("p","talk-body",item.body));
   const row=el("div","talk-row");wrap.append(row);
   const change=async(op,success)=>{
    if(busy)return;
    if(op==="remove"&&!window.confirm(t.deleteAsk))return;
    if(op==="report"&&!window.confirm(t.reportAsk))return;
    const out=await api({op,id:item.id});
    if(out?.ok)await load(mode,null,success);
   };
   if(mode==="review"&&reviewer)row.append(button(t.approve,()=>change("approve",t.approved),"talk-button approve"));
   if(item.state==="live"){
    const like=button("",async b=>{
     const out=await api({op:item.liked?"unlike":"like",id:item.id});
     if(!out?.ok)return;
     item.liked=!item.liked;item.likes+=item.liked?1:-1;update();msg("");
    });
    function update(){
      like.textContent=(item.liked?"♥ "+t.unlike:"♡ "+t.like)+" · "+item.likes;
      like.setAttribute("aria-pressed",String(item.liked));
    }
    update();row.append(like);
    if(!item.parent){
      const slot=el("div"),replies=el("div","talk-replies");replies.hidden=true;wrap.append(slot,replies);
      const reply=button(t.reply,()=>{if(!slot.firstChild)slot.append(compose(item.id));slot.querySelector("textarea").focus();});row.append(reply);
      if(item.replies){
        const label=item.replies+" "+t.replies;
        const toggle=button(label,()=>{
         if(replies.hidden)readReplies();
         else{replies.hidden=true;toggle.textContent=label;toggle.setAttribute("aria-expanded","false");}
        });toggle.setAttribute("aria-expanded","false");row.append(toggle);
        async function readReplies(before=null){
          const out=await api({op:"replies",id:item.id,...(before?{before}:{})});if(!out)return;
          if(!before)replies.replaceChildren();else replies.querySelector(".reply-next")?.remove();
          for(const r of out.items)replies.append(card(r,true));
          if(out.more)replies.append(button(t.more,()=>readReplies(out.items[out.items.length-1].id),"talk-button reply-next"));
          replies.hidden=false;toggle.textContent=t.close;toggle.setAttribute("aria-expanded","true");
        }
      }
    }
    if(!item.mine&&!reviewer)row.append(button(t.report,()=>change("report",t.reported)));
   }
   if(item.mine||reviewer)row.append(button(t.remove,()=>change("remove",t.removed),"talk-button remove"));
   return wrap;
 }
 drawTabs();load("feed");
};
})();
