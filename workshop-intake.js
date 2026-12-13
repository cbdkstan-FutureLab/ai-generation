"use strict";
const dict={
 en:["Back to workshop","Protected review","Use sample details only: guardian@example.invalid and a name starting with Test.","19 or 20 December 2026 · 10am–12pm and 2pm–4pm · Gamuda Gardens Experience Gallery","Guardian email","Learner’s preferred first name","Age in years (10–15)","Choose one day","Select a date","Sat, 19 Dec","Sun, 20 Dec","I am the learner’s parent or guardian and consent to submitting these details.","I accept the","community rules","I have read the","privacy notice","Saving this form records a request only. It does not confirm a seat or create an account. No verification email will be sent.","Save registration request","Add another learner","Saving…","Request received. This is not a confirmed seat. Reference: ","Not saved. Use sample details only and check the required fields.","Too many attempts. Wait a minute and retry.","This request could not be saved. Try again; the same request will not be duplicated.","This request was already used with different details. Start a new request."],
 zh:["返回活动","私密预览","请只用测试资料：guardian@example.invalid，学员名字以 Test 开头。","2026 年 12 月 19 日或 20 日 · 上午 10–12 点、下午 2–4 点 · Gamuda Gardens Experience Gallery","家长／监护人邮箱","学员常用名字","年龄（10–15 岁）","选择一天","请选择日期","12 月 19 日（六）","12 月 20 日（日）","我是学员的家长或监护人，同意提交这些资料。","我接受","社群守则","我已阅读","隐私声明","提交后只记录报名申请，不代表确认名额，也不会创建账号或发送验证邮件。","保存报名申请","登记另一位学员","正在保存…","已收到申请，名额未确认。参考编号：","未保存。请只使用测试资料，并检查必填项。","提交过于频繁，请稍候一分钟再试。","未能保存。可以重试，同一笔申请不会重复记录。","此申请编号已用于其他资料。请开始新申请。"],
 ms:["Kembali ke bengkel","Pratonton terlindung","Gunakan butiran ujian sahaja: guardian@example.invalid dan nama bermula dengan Test.","19 atau 20 Disember 2026 · 10 pagi–12 tengah hari dan 2–4 petang · Galeri Pengalaman Gamuda Gardens","E-mel ibu bapa atau penjaga","Nama panggilan pelajar","Umur (10–15 tahun)","Pilih satu hari","Pilih tarikh","Sab, 19 Dis","Ahd, 20 Dis","Saya ibu bapa atau penjaga pelajar dan bersetuju menghantar maklumat ini.","Saya bersetuju dengan","peraturan komuniti","Saya telah membaca","notis privasi","Borang ini hanya merekodkan permohonan. Tempat belum disahkan dan akaun tidak diwujudkan. Tiada e-mel pengesahan akan dihantar.","Simpan permohonan","Daftar seorang lagi pelajar","Menyimpan…","Permohonan diterima. Tempat belum disahkan. Rujukan: ","Tidak disimpan. Gunakan butiran ujian dan semak medan wajib.","Terlalu banyak percubaan. Tunggu seminit dan cuba lagi.","Gagal disimpan. Cuba lagi; permohonan sama tidak akan diduplikasi.","Rujukan ini sudah digunakan dengan butiran berbeza. Mulakan permohonan baharu."]
};
const params=new URLSearchParams(location.search);
const language=Object.hasOwn(dict,params.get("lang"))?params.get("lang"):"en";
document.documentElement.lang=language==="en"?"en-MY":language==="ms"?"ms-MY":"zh-MY";
const d=dict[language], by=id=>document.getElementById(id);
const labels=["back","kicker","intro","details","email-label","name-label","age-label","day-label","pick","sat","sun","consent-text","rules-text","rules-link","privacy-text","privacy-link","foot","submit","new"];
for(const [i,id] of labels.entries())by(id).textContent=d[i];
by("back").href="/?lang="+language+"#ai-game-creator-workshop";
for(const id of ["rules-link","privacy-link"])by(id).href+="?lang="+language;
document.querySelector(".intake-language a[href='?lang="+language+"']").setAttribute("aria-current","true");
const form=by("intake"), submit=by("submit"), other=by("new"), result=by("result"), storageKey="workshop-demo-request-v1";
let session={};
try{session=JSON.parse(sessionStorage.getItem(storageKey)??"{}")??{};}catch{}
const persist=()=>{try{sessionStorage.setItem(storageKey,JSON.stringify(session));}catch{}};
function show(state,msg){result.dataset.state=state;result.textContent=msg;}
const clear=()=>{form.reset();session={};persist();submit.hidden=false;other.hidden=true;show("","");form.elements.email.focus();};
other.addEventListener("click",clear);
form.addEventListener("submit",async e=>{
 e.preventDefault();if(submit.disabled)return;
 const fd=new FormData(form);
 const payload={email:fd.get("email").trim().toLowerCase(),name:fd.get("name").normalize("NFC").trim(),age:Number(fd.get("age")),day:fd.get("day"),version:"workshop-review-2026-12-13",consent:fd.has("consent"),rules:fd.has("rules"),privacy:fd.has("privacy")};
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(JSON.stringify(payload)));
 if(submit.disabled)return;
 const signature=Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,"0")).join("");
 if(session.signature!==signature){session={signature,requestId:crypto.randomUUID()};persist();}
 submit.disabled=true;show("busy",d[19]);
 try{
  const response=await fetch("/api/workshop-intake",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestId:session.requestId,...payload})});
  const out=await response.json();
  if(!response.ok||!out.ok||typeof out.receipt!=="string"){show("error",response.status===400?d[21]:response.status===429?d[22]:response.status===409?d[24]:d[23]);return;}
  show("success",d[20]+out.receipt);submit.hidden=true;other.hidden=false;
 }catch{show("error",d[23]);}finally{submit.disabled=false;}
});
form.hidden=false;
