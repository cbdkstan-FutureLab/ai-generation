(function(){
"use strict";
const schema=window.accountFields;
const text={
 en:{
   full_name:"Full name",gender:"Gender",age_group:"Age group",area:"Area or city",mobile:"Mobile number",email:"Verified email",
   genders:["Female","Male","Another gender","Prefer not to say"],choose:"Choose",city:"e.g. Rawang",phone:"e.g. 012 345 6789",
   intro:"Enter the adult account holder’s details. A town or neighbourhood is enough. Please leave out the street address and children’s details.",
   welcome:"Welcome, ",hello:"Welcome!",edit:"Edit profile",finish:"Complete my profile",account:"My profile",
   save:"Save profile",cancel:"Cancel",signout:"Sign out",workshop:"View workshop",saved:"Profile saved.",wait:"One moment…",
   invalid:"Check your name and area, choose an age group and enter a mobile number with 7–15 digits.",
   error:"We couldn’t reach your profile. Please try again.",expired:"Please sign in again.",changed:"Your account changed. Please reopen your profile.",
   logoutError:"Couldn’t confirm sign-out. Please try again.",notice:"Privacy notice"
 },
 zh:{
   full_name:"姓名",gender:"性别",age_group:"年龄组",area:"地区或城市",mobile:"手机号码",email:"已验证的邮箱",
   genders:["女","男","其他","不愿透露"],choose:"请选择",city:"例如 Rawang",phone:"例如 012 345 6789",
   intro:"请填写成年账号持有人的资料。住址只需填写地区或城市，无需街道、门牌或孩子的资料。",
   welcome:"欢迎回来，",hello:"欢迎回来！",edit:"编辑会员资料",finish:"补填会员资料",account:"我的资料",
   save:"保存资料",cancel:"取消",signout:"退出登录",workshop:"查看工作坊",saved:"会员资料已保存。",wait:"请稍候…",
   invalid:"请检查姓名和地区，选择年龄组，并填写 7 至 15 位数字的手机号码。",
   error:"暂时无法读取或保存资料，请重试。",expired:"请重新登录。",changed:"账号资料已变动，请重新打开表格。",
   logoutError:"暂时无法确认是否已退出，请重试。",notice:"隐私说明"
 },
 ms:{
   full_name:"Nama penuh",gender:"Jantina",age_group:"Kumpulan umur",area:"Kawasan atau bandar",mobile:"Nombor telefon bimbit",email:"E-mel disahkan",
   genders:["Perempuan","Lelaki","Lain-lain","Tidak mahu menyatakan"],choose:"Pilih",city:"Contoh Rawang",phone:"Contoh 012 345 6789",
   intro:"Isikan butiran pemilik akaun dewasa. Nama kawasan atau bandar sudah memadai. Jangan masukkan alamat penuh atau maklumat kanak-kanak.",
   welcome:"Selamat datang, ",hello:"Selamat datang!",edit:"Edit profil",finish:"Lengkapkan profil",account:"Profil saya",
   save:"Simpan profil",cancel:"Batal",signout:"Log keluar",workshop:"Lihat bengkel",saved:"Profil disimpan.",wait:"Sila tunggu…",
   invalid:"Semak nama dan kawasan, pilih kumpulan umur dan masukkan nombor telefon bimbit dengan 7 hingga 15 digit.",
   error:"Profil tidak dapat diakses. Sila cuba lagi.",expired:"Sila log masuk semula.",changed:"Akaun telah berubah. Buka semula profil anda.",
   logoutError:"Log keluar tidak dapat disahkan. Sila cuba lagi.",notice:"Notis privasi"
 }
};
// Only trusted translation strings enter markup. Values are assigned to controls below.
function fields(lang,editor=false) {
 const t=text[lang];
 const input=(key,attrs,wide=false)=>'<div class="field'+(wide?' profile-wide':'')+'"><label for="pf-'+key+'">'+t[key]+'</label><input id="pf-'+key+'" '+attrs+'></div>';
 const select=(key,values,labels=values)=>'<div class="field"><label for="pf-'+key+'">'+t[key]+'</label><select id="pf-'+key+'" required>'+
  (key==="age_group"?'<option value="" selected disabled>'+t.choose+'</option>':'')+
  values.map((v,i)=>'<option value="'+v+'"'+(v==="undisclosed"?' selected':'')+'>'+labels[i]+'</option>').join("")+'</select></div>';
 return '<p class="profile-note">'+t.intro+'</p><div class="profile-grid">'+
  input("full_name",'type="text" required autocomplete="name" maxlength="80" dir="auto"',true)+
  select("gender",schema.genders,t.genders)+select("age_group",schema.ages)+
  input("area",'type="text" required autocomplete="address-level2" maxlength="80" placeholder="'+t.city+'"')+
  input("mobile",'type="tel" required autocomplete="tel" maxlength="26" inputmode="tel" placeholder="'+t.phone+'"')+
  (editor?input("email",'readonly type="email" autocomplete="off"',true):"")+'</div>';
}
function values(form) {
 return Object.fromEntries(schema.keys.map(key=>[key,form.querySelector("#pf-"+key).value]));
}
function fill(form,data) {
 if(!data)return;
 for(const key of schema.keys)form.querySelector("#pf-"+key).value=data[key]||"";
}
window.accountUI={text,fields,fill,values,read:form=>schema.normalize(values(form))};
})();
