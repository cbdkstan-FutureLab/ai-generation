"use strict";
const read=new Set(["feed","replies","mine","review"]);
const ops=new Set([...read,"like","unlike","report","approve","remove","reply","post"]);
const needsId=new Set(["replies","like","unlike","report","approve","remove","reply"]);
function boardArgs(data){
 if(!data||Array.isArray(data)||typeof data!=="object"||!ops.has(data.op))return null;
 const {op,id,before,text,agree}=data;
 const writes=op==="reply"||op==="post";
 const expected=["op"];
 if(needsId.has(op))expected.push("id");
 if(read.has(op)&&before!==undefined)expected.push("before");
 if(writes)expected.push("text","agree");
 if(expected.sort().join(",")!==Object.keys(data).sort().join(","))return null;
 const valid=x=>typeof x==="string"&&/^[1-9][0-9]{0,17}$/.test(x);
 if((needsId.has(op)&&!valid(id))||(before!==undefined&&!valid(before)))return null;
 if(writes&&(agree!==true||typeof text!=="string"||text.length>600||!text.trim()))return null;
 return {p_op:op,p_id:id||null,p_body:writes?text.trim().normalize("NFKC"):null,
         p_before:before??null,p_agree:writes&&agree===true};
}
module.exports={boardArgs};
