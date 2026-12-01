"use strict";
const auth=require("./auth-live.js");
module.exports=(req,res)=>{
  const pending=new URL(req.url,"https://www.ai-generation.my");
  if(pending.searchParams.has("action")) {res.setHeader("Cache-Control","no-store");res.statusCode=400;return res.end();}
  pending.searchParams.set("action","confirm");
  req.url=pending.pathname+pending.search;
  return auth(req,res);
};
