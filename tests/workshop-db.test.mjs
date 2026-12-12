import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir,readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

test('exact Stella migrations enforce guardian isolation, age boundaries, unique seat, 40/day and cancel',async()=>{
 const db=new PGlite(),dir=new URL('../supabase/migrations/',import.meta.url);
 const a='10000000-0000-0000-0000-000000000001',b='10000000-0000-0000-0000-000000000002';
 const day='2026-12-19',next='2026-12-20';
 try{
  await db.exec(`create role authenticated; create role anon; create schema auth;
   create table auth.users(id uuid primary key);
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
   insert into auth.users values('${a}'),('${b}');`);
  for(const m of (await readdir(dir)).sort())await db.exec(await readFile(new URL(m,dir),'utf8'));
  const set=async(id)=>{
   await db.exec('reset role');
   await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id??'']);
   await db.exec(id?'set role authenticated':'set role anon');
  };
  const add=async(user,age=12,name='Synthetic')=>(await db.query("insert into public.community_members(guardian_user_id,student_name,age_at_joining,rules_accepted,rules_version,guardian_consent) values ($1,$2,$3,true,'community-rules-2026-12-v1',true) returning id",[user,name,age])).rows[0].id;
  const seat=async(user,id,date=day)=>(await db.query('insert into public.workshop_registrations(guardian_user_id,member_id,event_day) values($1,$2,$3) returning id',[user,id,date])).rows[0].id;
  await set(null);
  await assert.rejects(db.query('select id from public.community_members'),e=>e.code==='42501');
  await set(a);
  const minor=await add(a,9),older=await add(a,17);
  await assert.rejects(seat(a,minor),e=>e.code==='23514'||e.code==='42501');
  await assert.rejects(seat(a,older),e=>e.code==='23514'||e.code==='42501');
  await assert.rejects(add(b),e=>e.code==='42501');
  const id=await add(a),booking=await seat(a,id);
  await assert.rejects(seat(a,id),e=>e.code==='23505');
  await seat(a,id,next);
  await set(b);
  assert.deepEqual((await db.query('select id from public.community_members')).rows,[]);
  assert.deepEqual((await db.query('delete from public.workshop_registrations where id=$1 returning id',[booking])).rows,[]);
  await assert.rejects(seat(b,id),e=>e.code==='23514'||e.code==='42501');
  for(let i=0;i<39;i++)await seat(b,await add(b,12,'Synthetic '+i));
  const overflow=await add(b);
  await assert.rejects(seat(b,overflow),/workshop_day_full/);
  await set(a);
  assert.equal((await db.query('delete from public.workshop_registrations where id=$1 returning id',[booking])).rows.length,1);
  assert.equal((await db.query('select id from public.community_members where id=$1',[id])).rows.length,1);
  await set(b);
  await seat(b,overflow);
  await db.exec('reset role');
  assert.deepEqual((await db.query('select event_day::text, count(*)::int from public.workshop_registrations group by event_day order by event_day')).rows,[{event_day:day,count:40},{event_day:next,count:1}]);
 }finally{await db.close();}
});
