// Same shape and validation at both boundaries. No access decisions use profile fields.
(function () {
  "use strict";
  const ages=["18-24","25-34","35-44","45-54","55-64","65+"];
  const genders=["female","male","other","undisclosed"];
  const keys=["account_type","age_group","area","full_name","gender","mobile"];
  function normalize(input) {
    if(!input || typeof input!=="object" || Array.isArray(input) ||
       Object.keys(input).sort().join(",")!==keys.join(",") ||
       !keys.every(k=>typeof input[k]==="string"))return null;
    const clean=value=>value.trim().normalize("NFC").replace(/ +/g," ");
    const full_name=clean(input.full_name),area=clean(input.area);
    const {account_type,age_group,gender}=input;
    if(!["parent","normal"].includes(account_type))return null;
    if(!ages.includes(age_group)||!genders.includes(gender))return null;
    const valid=text=>text.length>0&&text.length<=80&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(text)&&/\p{L}/u.test(text);
    if(!valid(full_name)||!valid(area))return null;
    const mobile=input.mobile.trim().replace(/[ ()-]/g,"");
    if(input.mobile.length>26||!/^\+?[0-9]{7,15}$/.test(mobile))return null;
    return {full_name,gender,age_group,area,mobile,account_type};
  }
  const fields={keys,ages,genders,normalize};
  if(typeof module==="object" && module.exports)module.exports=fields;
  else window.accountFields=fields;
})();
