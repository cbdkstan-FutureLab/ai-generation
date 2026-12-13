(function(){
"use strict";
const schema=window.accountFields;
const text={
 en:{
   "who":"I am registering as","parent":"Parent","family":"I’m a parent or guardian helping a child.","normal":"Normal User","self":"I am 18 years old and above. I’m joining for myself.","resume":"Already verified your email? Complete your profile","continueSetup":"Sign in to finish your first registration. Completed profiles are read-only.",
   full_name:"Full name",gender:"Gender",age_group:"Age group",area:"Area or city",mobile:"Mobile number",email:"Verified email",
   genders:["Male","Female"],choose:"Choose",city:"e.g. Rawang",phone:"e.g. 012 345 6789",
   intro:"Enter the adult account holder’s details below. Your area or city is enough.",
   welcome:"Welcome, ",hello:"Welcome!",view:"View profile",locked:"Registration is complete. Your profile and family details are read-only.",check:"Check all details before submitting. Registered details cannot be edited. Parents can register additional children separately.",close:"Close",finish:"Complete my profile",account:"My profile",
   save:"Save profile",cancel:"Cancel",signout:"Sign out",workshop:"View workshop",saved:"Profile saved.",wait:"One moment…",
   invalid:"Check your name and area, choose an age group and enter a mobile number with 7–15 digits.",
   error:"We couldn’t reach your profile. Please try again.",expired:"Please sign in again.",changed:"Your account changed. Please reopen your profile.",
   logoutError:"Couldn’t confirm sign-out. Please try again.",notice:"Privacy notice"
 },
 zh:{
   "who":"请选择注册身份","parent":"家长","family":"我是家长或监护人，协助孩子参与。","normal":"普通用户","self":"我已年满 18 岁，为自己加入社群。","resume":"邮箱已验证？继续填写会员资料","continueSetup":"用原来的邮箱和密码登录，即可完成首次登记。已注册的资料仅供查看。",
   full_name:"姓名",gender:"性别",age_group:"年龄组",area:"地区或城市",mobile:"手机号码",email:"已验证的邮箱",
   genders:["男","女"],choose:"请选择",city:"例如 Rawang",phone:"例如 012 345 6789",
   intro:"以下请填写成年账号持有人的资料。住址只需填写地区或城市。",
   welcome:"欢迎回来，",hello:"欢迎回来！",view:"查看资料",locked:"已完成注册。会员和家庭资料仅供查看。",check:"请在提交前核对所有资料。注册后资料无法自行修改。家长可另行登记其他孩子。",close:"关闭",finish:"补填会员资料",account:"我的资料",
   save:"保存资料",cancel:"取消",signout:"退出登录",workshop:"查看工作坊",saved:"会员资料已保存。",wait:"请稍候…",
   invalid:"请检查姓名和地区，选择年龄组，并填写 7 至 15 位数字的手机号码。",
   error:"暂时无法读取或保存资料，请重试。",expired:"请重新登录。",changed:"账号资料已变动，请重新打开表格。",
   logoutError:"暂时无法确认是否已退出，请重试。",notice:"隐私说明"
 },
 ms:{
   "who":"Saya mendaftar sebagai","parent":"Ibu bapa","family":"Saya ibu bapa atau penjaga yang membantu anak.","normal":"Pengguna biasa","self":"Saya berumur 18 tahun ke atas dan menyertai komuniti untuk diri sendiri.","resume":"E-mel telah disahkan? Lengkapkan profil anda","continueSetup":"Log masuk untuk melengkapkan pendaftaran pertama. Profil yang lengkap hanya boleh dilihat.",
   full_name:"Nama penuh",gender:"Jantina",age_group:"Kumpulan umur",area:"Kawasan atau bandar",mobile:"Nombor telefon bimbit",email:"E-mel disahkan",
   genders:["Lelaki","Perempuan"],choose:"Pilih",city:"Contoh Rawang",phone:"Contoh 012 345 6789",
   intro:"Isikan maklumat pemilik akaun dewasa di bawah. Nyatakan kawasan atau bandar sahaja.",
   welcome:"Selamat datang, ",hello:"Selamat datang!",view:"Lihat profil",locked:"Pendaftaran selesai. Profil dan maklumat keluarga hanya boleh dilihat.",check:"Semak semua butiran sebelum menghantar. Butiran yang didaftarkan tidak boleh diubah. Ibu bapa boleh mendaftarkan anak lain secara berasingan.",close:"Tutup",finish:"Lengkapkan profil",account:"Profil saya",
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
  '<option value="" selected disabled hidden>'+t.choose+'</option>'+
  values.map((v,i)=>'<option value="'+v+'">'+labels[i]+'</option>').join("")+'</select></div>';
 const choice=(value,label,hint)=>'<label class="profile-choice"><input type="radio" name="account_type" required value="'+value+'"><span><strong>'+label+'</strong><small>'+hint+'</small></span></label>';
 const role='<fieldset class="profile-type"><legend>'+t.who+'</legend><div>'+
  choice("parent",t.parent,t.family)+choice("normal",t.normal,t.self)+'</div></fieldset>';
 return '<p class="registration-final">'+t.check+'</p>'+role+'<div data-family hidden></div><p class="profile-note">'+t.intro+'</p><div class="profile-grid">'+
  input("full_name",'type="text" required autocomplete="name" maxlength="80" dir="auto"',true)+
  select("gender",schema.genders,t.genders)+select("age_group",schema.ages)+
  input("area",'type="text" required autocomplete="address-level2" maxlength="80" placeholder="'+t.city+'"')+
  input("mobile",'type="tel" required autocomplete="tel" maxlength="26" inputmode="tel" placeholder="'+t.phone+'"')+
  (editor?input("email",'readonly type="email" autocomplete="off"',true):"")+'</div>';
}
function values(form) {
 return Object.fromEntries(schema.keys.map(key=>[key,key==="account_type"
  ? (form.querySelector('input[name="account_type"]:checked')?.value||"")
  : form.querySelector("#pf-"+key).value]));
}
function fill(form,data) {
 if(!data)return;
 for(const key of schema.keys){
   if(key==="account_type"){
     for(const choice of form.querySelectorAll('input[name="account_type"]'))choice.checked=choice.value===data.account_type;
   }else form.querySelector("#pf-"+key).value=data[key]||"";
 }
}
window.accountUI={text,fields,fill,values,read:form=>schema.normalize(values(form))};
})();
