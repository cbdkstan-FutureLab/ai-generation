const {boardArgs}=require("../lib/community-board.js");
const assert=require("node:assert/strict");
const test=require("node:test");
test("Only known operations and fields are accepted",()=>{
 for(const op of ["feed","mine","review"])assert.equal(boardArgs({op}).p_op,op);
 for(const op of ["like","unlike","approve","report","remove","replies"]){
  assert.equal(boardArgs({op,id:"10"}).p_id,"10");
  assert.equal(boardArgs({op,id:"0"}),null);
  assert.equal(boardArgs({op,id:"10",reviewer:true}),null);
 }
 assert.equal(boardArgs({op:"post",agree:false,text:"test"}),null);
 assert.equal(boardArgs({op:"post",agree:true,text:"test",author:"self"}),null);
 assert.equal(boardArgs({op:"reply",agree:true,text:"test",id:"22"}).p_body,"test");
 assert.equal(boardArgs({op:"post",agree:true,text:"x".repeat(601)}),null);
 assert.equal(boardArgs({op:"feed",before:"12"}).p_before,"12");
 assert.equal(boardArgs({op:"grant"}),null);
});
