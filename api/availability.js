"use strict";
const auth=require("./auth-live.js");
module.exports=(req,res)=>{
  req.url="/api/auth-live?action=availability";
  return auth(req,res);
};
