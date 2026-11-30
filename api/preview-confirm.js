"use strict";
const auth=require("./preview-auth");
module.exports=(req,res)=>{
  const uri=new URL(req.url,"https://placeholder.invalid");
  if(uri.searchParams.has("action")){
    res.setHeader("Cache-Control","private, no-store");
    res.statusCode=400;return res.end();
  }
  uri.searchParams.set("action","confirm");
  req.url="/api/preview-auth?"+uri.searchParams.toString();
  return auth(req,res);
};
