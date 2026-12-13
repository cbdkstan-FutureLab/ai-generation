(function(){
"use strict";
const labels={
 en:{
   title:"Your children",total:"How many children would you like to register?",totalSaved:"Total children, including those already registered",
   pick:"Select number",name:"Child’s name",age:"Age",child:"Child",adult:"Account registered",joined:"Registered",at:"Age at registration",now:"Estimated age today",
   help:"Ages 5–20. Add up to 10 children at a time. You can add more later in My profile.",
   draft:"Verify your email and sign in here within one hour to save these details. Otherwise you can enter them again in My profile.",
   estimate:"Estimates increase on each registration anniversary. Birthdays are not collected.",
   consent:"I am the parent or guardian of the children I’m adding. I consent to saving their names, ages and registration dates for membership and age estimates, and accept the Community Rules for them.",
   invalid:"Choose the number of children and check each name, age and consent. Use distinct names for children of the same age.",
   more:"To add a child, increase the total. This will keep existing records.",
   restore:"Your child details were not saved. Please enter them again below."
 },
 zh:{
   title:"孩子的资料",total:"你想为几位孩子注册？",totalSaved:"孩子总人数（包括已登记的孩子）",
   pick:"请选择人数",name:"孩子姓名",age:"年龄",child:"孩子",adult:"账号注册日期",joined:"登记日期",at:"登记时年龄",now:"目前估算年龄",
   help:"适用年龄为 5–20 岁。每次可新增 10 位孩子，之后可在「我的资料」继续添加。",
   draft:"请在一小时内用本浏览器验证邮箱并登录，以保存孩子的资料。逾时可在「我的资料」重新填写。",
   estimate:"每满一个登记周年，估算年龄增加一岁。我们不收集生日。",
   consent:"我是所添加孩子的家长或监护人，同意为会员登记及年龄估算保存他们的姓名、年龄和登记日期，并代表他们接受社群守则。",
   invalid:"请选择孩子人数，核对姓名、年龄和监护人同意选项。同龄孩子请使用可区分的姓名。",
   more:"要添加孩子，请增加总人数。已登记的资料会保留。",
   restore:"孩子的资料尚未保存，请在下方重新填写。"
 },
 ms:{
   title:"Maklumat anak",total:"Berapa orang anak yang ingin anda daftarkan?",totalSaved:"Jumlah anak termasuk yang sudah didaftarkan",
   pick:"Pilih bilangan",name:"Nama anak",age:"Umur",child:"Anak",adult:"Akaun didaftarkan",joined:"Tarikh daftar",at:"Umur semasa mendaftar",now:"Anggaran umur kini",
   help:"Umur 5–20 tahun. Tambah sehingga 10 orang anak pada satu masa. Anda boleh menambah lagi dalam Profil saya.",
   draft:"Sahkan e-mel dan log masuk dalam pelayar ini dalam masa sejam untuk menyimpan maklumat anak. Selepas itu, isi semula dalam Profil saya.",
   estimate:"Anggaran meningkat pada setiap ulang tahun pendaftaran. Tarikh lahir tidak dikumpulkan.",
   consent:"Saya ibu bapa atau penjaga anak yang ditambah. Saya bersetuju nama, umur dan tarikh pendaftaran mereka disimpan untuk keahlian dan anggaran umur serta menerima Peraturan Komuniti bagi pihak mereka.",
   invalid:"Semak bilangan anak, nama, umur dan persetujuan. Gunakan nama berbeza untuk anak yang sebaya.",
   more:"Tingkatkan jumlah untuk menambah anak. Rekod sedia ada dikekalkan.",
   restore:"Butiran anak belum disimpan. Sila masukkan semula di bawah."
 }
};
function mount(form,lang,member=null,draft=null){
 const t=labels[lang],box=form.querySelector("[data-family]");
 const members=member?.children||[],seen=members.length;
 const fmt=new Intl.DateTimeFormat({en:"en-MY",ms:"ms-MY",zh:"zh-Hans"}[lang],{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kuala_Lumpur"});
 const date=value=>fmt.format(new Date(value));
 if(member?.registeredAt){
   const adult=document.createElement("p");adult.className="family-date";adult.textContent=t.adult+" · "+date(member.registeredAt);form.prepend(adult);
 }
 box.className="family-fields";
 box.innerHTML='<h3>'+t.title+'</h3><section data-stored></section><div class="field"><label for="family-total">'+(seen?t.totalSaved:t.total)+'</label>'+
  '<select id="family-total" required></select></div><p class="family-hint">'+(seen?t.more+" ":"")+t.help+'</p>'+
  '<div data-additions></div><div data-confirm><label class="family-consent"><input type="checkbox" required><span>'+t.consent+'</span></label>'+
  '<p class="family-hint"><a href="/rules" target="_blank" rel="noopener">'+({en:"Community Rules",zh:"社群守则",ms:"Peraturan Komuniti"})[lang]+'</a> · '+
  '<a href="/privacy" target="_blank" rel="noopener">'+window.accountUI.text[lang].notice+'</a></p>'+
  (member?'':'<p class="family-hint">'+t.draft+'</p>')+'</div>';
 const stored=box.querySelector("[data-stored]"),select=box.querySelector("select"),rows=box.querySelector("[data-additions]");
 const confirm=box.querySelector("[data-confirm]"),check=confirm.querySelector("input");
 const isParent=()=>form.querySelector('input[name="account_type"]:checked')?.value==="parent";
 for(const child of members){
   const tile=document.createElement("article");
   const name=document.createElement("bdi");name.textContent=child.student_name;tile.append(name);
   const line=document.createElement("p");line.textContent=t.joined+" · "+date(child.registered_on);tile.append(line);
   const ages=document.createElement("p");ages.textContent=t.at+" "+child.age_at_joining+" · "+t.now+" "+child.estimated_age;tile.append(ages);
   stored.append(tile);
 }
 if(seen){
   const hint=document.createElement("p");hint.className="family-hint";hint.textContent=t.estimate;stored.append(hint);
 }else select.add(new Option(t.pick,"",true,true));
 for(let n=seen||1;n<=seen+10;n++)select.add(new Option(String(n),String(n)));
 select.value=draft?.total||(seen?String(seen):"");
 function count(){return Math.max(0,Number(select.value)-seen);}
 function update(){
   const enabled=isParent(),n=count();
   box.hidden=!enabled;select.disabled=!enabled;
   while(rows.children.length<n){
     const i=rows.children.length+1,number=seen+i;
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
 form.readFamily=()=>isParent()?window.accountFields.family({seen,consent:!!count()&&check.checked,children:active()}):null;
 form.addEventListener("reset",()=>{queueMicrotask(()=>{rows.replaceChildren();select.value=seen?String(seen):"";update();});});
}
window.familyUI={mount,labels};
})();
