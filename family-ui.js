(function(){
"use strict";
const labels={
 en:{
   add:"Register another child",newCount:"How many additional children would you like to register?",note:"Only enter the new children. Saved records will stay unchanged.",registered:"New registration saved.",duplicate:"A child with this name and age is already registered. Please check the details.",title:"Your children",total:"How many children would you like to register?",
   pick:"Select number",name:"Child’s name",age:"Age",child:"Child",adult:"Account registered",joined:"Registered",at:"Age at registration",now:"Estimated age today",
   help:"Ages 5–20. Up to 10 children per submission.",
   draft:"Verify your email and sign in on this browser within one hour. If the draft expires, enter the children’s details again before completing registration.",
   estimate:"Estimates increase on each registration anniversary. Birthdays are not collected.",
   consent:"I am the parent or guardian of the children I’m adding. I consent to saving their names, ages and registration dates for membership and age estimates, and accept the Community Rules for them.",
   invalid:"Choose the number of children and check each name, age and consent. Use distinct names for children of the same age.",
   restore:"Your child details were not saved. Please enter them again below."
 },
 zh:{
   add:"登记其他孩子",newCount:"这次要新增几位孩子？",note:"只需填写本次新增的孩子。已保存的记录保持不变。",registered:"新增登记已保存。",duplicate:"已登记过相同姓名和年龄的孩子，请核对资料。",title:"孩子的资料",total:"你想为几位孩子注册？",
   pick:"请选择人数",name:"孩子姓名",age:"年龄",child:"孩子",adult:"账号注册日期",joined:"登记日期",at:"登记时年龄",now:"目前估算年龄",
   help:"适用年龄为 5–20 岁，每次最多登记 10 位孩子。",
   draft:"请在一小时内用本浏览器验证邮箱并登录。若暂存资料过期，须在完成注册前重新填写孩子资料。",
   estimate:"每满一个登记周年，估算年龄增加一岁。我们不收集生日。",
   consent:"我是所添加孩子的家长或监护人，同意为会员登记及年龄估算保存他们的姓名、年龄和登记日期，并代表他们接受社群守则。",
   invalid:"请选择孩子人数，核对姓名、年龄和监护人同意选项。同龄孩子请使用可区分的姓名。",
   restore:"孩子的资料尚未保存，请在下方重新填写。"
 },
 ms:{
   add:"Daftar anak lain",newCount:"Berapa orang anak tambahan yang ingin anda daftarkan?",note:"Masukkan butiran anak baharu sahaja. Rekod sedia ada dikekalkan.",registered:"Pendaftaran baharu disimpan.",duplicate:"Anak dengan nama dan umur ini sudah didaftarkan. Sila semak butiran.",title:"Maklumat anak",total:"Berapa orang anak yang ingin anda daftarkan?",
   pick:"Pilih bilangan",name:"Nama anak",age:"Umur",child:"Anak",adult:"Akaun didaftarkan",joined:"Tarikh daftar",at:"Umur semasa mendaftar",now:"Anggaran umur kini",
   help:"Umur 5–20 tahun. Sehingga 10 orang anak setiap pendaftaran.",
   draft:"Sahkan e-mel dan log masuk dengan pelayar ini dalam masa sejam. Jika draf luput, isi semula butiran anak sebelum melengkapkan pendaftaran.",
   estimate:"Anggaran meningkat pada setiap ulang tahun pendaftaran. Tarikh lahir tidak dikumpulkan.",
   consent:"Saya ibu bapa atau penjaga anak yang ditambah. Saya bersetuju nama, umur dan tarikh pendaftaran mereka disimpan untuk keahlian dan anggaran umur serta menerima Peraturan Komuniti bagi pihak mereka.",
   invalid:"Semak bilangan anak, nama, umur dan persetujuan. Gunakan nama berbeza untuk anak yang sebaya.",
   restore:"Butiran anak belum disimpan. Sila masukkan semula di bawah."
 }
};
function date(value,lang){
 const fmt=new Intl.DateTimeFormat({en:"en-MY",ms:"ms-MY",zh:"zh-Hans"}[lang],{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kuala_Lumpur"});
 return fmt.format(new Date(value));
}
function summary(el,lang,member){
 const t=labels[lang],u=window.accountUI.text[lang],profile=member.profile;
 const list=document.createElement("dl");list.className="member-record";
 const field=(label,value)=>{
   const dt=document.createElement("dt"),dd=document.createElement("dd");
   dt.textContent=label;dd.textContent=value;dd.dir="auto";list.append(dt,dd);
 };
 field(u.who,profile.account_type==="parent"?u.parent:u.normal);
 field(u.full_name,profile.full_name);
 field(u.gender,u.genders[window.accountFields.genders.indexOf(profile.gender)]||"—");
 field(u.age_group,profile.age_group);field(u.area,profile.area);
 field(u.mobile,profile.mobile);
 if(member.cardId){
   field(({en:"Member ID",zh:"会员编号",ms:"ID ahli"})[lang],member.cardId);
   field(({en:"Contact email (unverified)",zh:"联系邮箱（未验证）",ms:"E-mel untuk dihubungi (belum disahkan)"})[lang],member.contact||"—");
 }else field(u.email,member.email);
 if(member.registeredAt)field(t.adult,date(member.registeredAt,lang));
 el.append(list);
 const members=member.children||[];
 if(!members.length)return;
 const stored=document.createElement("section");stored.className="family-fields";
 const title=document.createElement("h3");title.textContent=t.title+' ('+members.length+')';stored.append(title);el.append(stored);
 for(const child of members){
   const tile=document.createElement("article");
   const name=document.createElement("bdi");name.textContent=child.student_name;tile.append(name);
   const line=document.createElement("p");line.textContent=t.joined+" · "+date(child.registered_on,lang);tile.append(line);
   const ages=document.createElement("p");ages.textContent=t.at+" "+child.age_at_joining+" · "+t.now+" "+child.estimated_age;tile.append(ages);
   stored.append(tile);
 }
 {
   const hint=document.createElement("p");hint.className="family-hint";hint.textContent=t.estimate;stored.append(hint);
 }
}
function mount(form,lang,member=null,draft=null){
 const t=labels[lang],box=form.querySelector("[data-family]");
 const adding=member?.adding===true,seen=adding?member.children.length:0;
 if(member?.registeredAt){
   const adult=document.createElement("p");adult.className="family-date";adult.textContent=t.adult+" · "+date(member.registeredAt,lang);form.prepend(adult);
 }
 box.className="family-fields";
 box.innerHTML=(adding?'<p class="family-hint">'+t.note+'</p>':'<h3>'+t.title+'</h3>')+'<div class="field"><label for="family-total">'+(adding?t.newCount:t.total)+'</label>'+
  '<select id="family-total" required></select></div><p class="family-hint">'+t.help+'</p>'+
  '<div data-additions></div><div data-confirm><label class="family-consent"><input type="checkbox" required><span>'+t.consent+'</span></label>'+
  '<p class="family-hint"><a href="/rules" target="_blank" rel="noopener">'+({en:"Community Rules",zh:"社群守则",ms:"Peraturan Komuniti"})[lang]+'</a> · '+
  '<a href="/privacy" target="_blank" rel="noopener">'+window.accountUI.text[lang].notice+'</a></p>'+
  (member||form.hasAttribute('data-card')?'':'<p class="family-hint">'+t.draft+'</p>')+'</div>';
 const select=box.querySelector("select"),rows=box.querySelector("[data-additions]");
 const confirm=box.querySelector("[data-confirm]"),check=confirm.querySelector("input");
 const isParent=()=>adding||form.querySelector('input[name="account_type"]:checked')?.value==="parent";
 select.add(new Option(t.pick,"",true,true));
 for(let n=1;n<=10;n++)select.add(new Option(String(n),String(n)));
 select.value=draft?.total||"";
 function count(){return Number(select.value);}
 function update(){
   const enabled=isParent(),n=count();
   box.hidden=!enabled;select.disabled=!enabled;
   while(rows.children.length<n){
     const i=rows.children.length+1,number=i;
     const group=document.createElement("fieldset");group.className="child-row";
     group.innerHTML='<legend>'+t.child+' '+number+'</legend><div class="field"><label for="child-name-'+i+'">'+t.name+'</label>'+
       '<input type="text" id="child-name-'+i+'" dir="auto" maxlength="60" autocomplete="off" required></div>'+
       '<div class="field"><label for="child-age-'+i+'">'+t.age+'</label><select required id="child-age-'+i+'"></select></div>';
     const age=group.querySelector("select");age.add(new Option("—","",true,true));
     for(let k=5;k<=20;k++)age.add(new Option(String(k),String(k)));
     rows.append(group);
   }
   Array.from(rows.children).forEach((row,i)=>{row.hidden=i>=n;row.disabled=!enabled||i>=n;});
   confirm.hidden=!n;check.disabled=!enabled||!n;check.checked=false;
 }
 for(const role of form.querySelectorAll('input[name="account_type"]'))role.addEventListener("change",update);
 select.addEventListener("change",update);
 rows.addEventListener("input",()=>{check.checked=false;});
 update();
 if(draft?.children)draft.children.forEach((child,i)=>{
   const row=rows.children[i];if(!row)return;
   row.querySelector("input").value=child.name;row.querySelector("select").value=child.age||"";
 });
 const active=()=>Array.from(rows.children).slice(0,count()).map(row=>({name:row.querySelector("input").value,age:Number(row.querySelector("select").value)}));
 form.familyDraft=()=>({total:select.value,children:active()});
 form.readFamily=()=>isParent()?window.accountFields.family({seen,consent:!!count()&&check.checked,children:active()},adding):null;
 form.addEventListener("reset",()=>{queueMicrotask(()=>{rows.replaceChildren();select.value="";update();});});
}
window.familyUI={mount,summary,labels};
})();
