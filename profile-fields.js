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
  // Only new members appear in children. The count of previously saved members is
  // checked inside the database transaction, never used as a source of identity.
  function family(input){
    if(!input||Object.keys(input).sort().join(",")!=="children,consent,seen"||
       !Number.isSafeInteger(input.seen)||input.seen<0||input.seen>100000||
       typeof input.consent!=="boolean"||!Array.isArray(input.children)||
       input.children.length>10||input.seen+input.children.length<1||
       (input.children.length>0&&!input.consent))return null;
    const children=[],used=new Set();
    for(const item of input.children){
      if(!item||Object.keys(item).sort().join(",")!=="age,name"||
         typeof item.name!=="string"||!Number.isInteger(item.age)||item.age<5||item.age>20)return null;
      const name=item.name.normalize("NFC").trim().replace(/ +/g," ");
      if(name.length>60||!/\p{L}/u.test(name)||/[\p{Cc}\p{N}@<>\u202a-\u202e\u2066-\u2069]/u.test(name))return null;
      const key=name.normalize("NFKC").toLowerCase()+"/"+item.age;
      if(used.has(key))return null;
      used.add(key);children.push({name,age:item.age});
    }
    return {seen:input.seen,consent:input.consent,children};
  }
  const fields={keys,ages,genders,normalize,family};
  if(typeof module==="object" && module.exports)module.exports=fields;
  else window.accountFields=fields;
})();
