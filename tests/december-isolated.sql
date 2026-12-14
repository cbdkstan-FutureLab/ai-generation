-- Disposable, standalone tests. No production tables or accounts.
begin;set local statement_timeout='4s';
create schema test_family_1214;
create table test_family_1214.users(id uuid,email_confirmed_at timestamptz,is_anonymous boolean default false,deleted_at timestamptz,banned_until timestamptz);
create table test_family_1214.account_profiles(user_id uuid,account_type text);
create table test_family_1214.community_members(id uuid primary key,guardian_user_id uuid,student_name text,age_at_joining integer,rules_accepted boolean,rules_version text,guardian_consent boolean);
create table test_family_1214.workshop_registrations(id uuid default gen_random_uuid() primary key,member_id uuid unique,guardian_user_id uuid,event_day date,session_plan text,created_at timestamptz default now());
-- Start one seat away from full.
insert into test_family_1214.workshop_registrations(member_id,guardian_user_id,event_day) select gen_random_uuid(),gen_random_uuid(),'2026-12-19' from generate_series(1,39);
alter table test_family_1214.workshop_registrations add column relationship text
 check (relationship in ('father','mother','guardian'));
create index workshop_family_days on test_family_1214.workshop_registrations(guardian_user_id,event_day);

create schema test_dec_event_1214;
revoke all on schema test_dec_event_1214 from public,anon,authenticated;
grant usage on schema test_dec_event_1214 to anon,authenticated;

-- Return fixed dates and aggregate counts only. No user input, IDs or child details.
create function test_dec_event_1214.december_availability() returns jsonb
language sql stable security definer set search_path='' as $inventory$
  select jsonb_agg(jsonb_build_object('day',d,'capacity',40,'booked',taken,
    'remaining',greatest(0,40-taken),'open',timestamptz '2026-12-14 10:00+08'<((d+time '16:00') at time zone 'Asia/Kuala_Lumpur')) order by d)
  from (
    select d,count(r.member_id)::int taken
    from (values(date '2026-12-19'),(date '2026-12-20')) as days(d)
    left join test_family_1214.workshop_registrations r on r.event_day=d group by d
  ) totals
$inventory$;
revoke all on function test_dec_event_1214.december_availability() from public;
grant execute on function test_dec_event_1214.december_availability() to anon,authenticated;
create function test_family_1214.december_availability() returns jsonb
language sql stable security invoker set search_path='' as $$
  select test_dec_event_1214.december_availability();
$$;
revoke all on function test_family_1214.december_availability() from public;
grant execute on function test_family_1214.december_availability() to anon,authenticated;

-- Also enforce on direct inserts. Lock each family before each day, including concurrent requests.
create or replace function test_family_1214.enforce_workshop_capacity() returns trigger
language plpgsql security definer set search_path='' as $capacity$
begin
  if new.event_day is null or new.event_day not in (date '2026-12-19',date '2026-12-20')
     or timestamptz '2026-12-14 10:00+08'>=((new.event_day+time '16:00') at time zone 'Asia/Kuala_Lumpur') then
     raise exception using errcode='23514',message='closed'; end if;
  if new.relationship is null or new.relationship not in ('father','mother','guardian') then
    raise exception using errcode='23514',message='relationship_required'; end if;
  if new.guardian_user_id is distinct from current_setting('test.who')::uuid or not exists(select 1 from test_family_1214.account_profiles a join test_family_1214.users u on u.id=a.user_id
     join test_family_1214.community_members m on m.guardian_user_id=a.user_id
     where a.user_id=new.guardian_user_id and a.account_type='parent' and u.email_confirmed_at is not null
       and not u.is_anonymous and u.deleted_at is null and (u.banned_until is null or u.banned_until<=timestamptz '2026-12-14 10:00+08')
       and m.id=new.member_id and m.age_at_joining between 10 and 15
       and m.rules_accepted and m.guardian_consent and m.rules_version='community-rules-2026-12-v1') then
    raise exception using errcode='23514',message='workshop_requires_eligible_member'; end if;
  perform pg_advisory_xact_lock(hashtextextended(new.guardian_user_id::text,0));
  perform pg_advisory_xact_lock(hashtextextended('aigen-workshop:'||new.event_day::text,0));
  if (select count(*) from test_family_1214.workshop_registrations
     where guardian_user_id=new.guardian_user_id and event_day in (date '2026-12-19',date '2026-12-20'))>=2 then
    raise exception using errcode='23514',message='family_limit'; end if;
  if (select count(*) from test_family_1214.workshop_registrations where event_day=new.event_day)>=40 then
    raise exception using errcode='23514',message='workshop_day_full'; end if;
  return new;
end $capacity$;
revoke all on function test_family_1214.enforce_workshop_capacity() from public,anon,authenticated;

-- This call runs with the parent's normal row-level permissions. All children or none.
create function test_family_1214.reserve_december_workshop(p_day date,p_children jsonb,p_consent boolean,p_rules boolean)
returns jsonb language plpgsql security invoker set search_path='' as $reserve$
declare
  me uuid:=current_setting('test.who')::uuid; kid jsonb; saved uuid; child_age integer; child_name text; rel text;
  ref uuid; refs jsonb:='[]'; name_key text; count_kids int;
begin
  if me is null or not exists(select 1 from test_family_1214.account_profiles where user_id=me and account_type='parent')
     then raise exception 'parent_required'; end if;
  if p_day is null or p_day not in (date '2026-12-19',date '2026-12-20') or p_consent is not true or p_rules is not true
     or jsonb_typeof(p_children) is distinct from 'array' then raise exception 'invalid_request'; end if;
  count_kids:=jsonb_array_length(p_children);
  if count_kids not between 1 and 2 then raise exception 'family_limit'; end if;
  perform pg_advisory_xact_lock(hashtextextended(me::text,0));
  if (select count(*) from test_family_1214.workshop_registrations where guardian_user_id=me
    and event_day in (date '2026-12-19',date '2026-12-20'))+count_kids>2 then raise exception 'family_limit'; end if;
  for kid in select value from jsonb_array_elements(p_children) loop
    rel:=kid->>'relationship';
    if rel is null or rel not in ('father','mother','guardian') then raise exception 'relationship_required'; end if;
    if jsonb_typeof(kid->'name') is distinct from 'string' or jsonb_typeof(kid->'age') is distinct from 'number'
      or (kid->>'age') !~ '^1[0-5]$' then raise exception 'invalid_request'; end if;
    child_name:=btrim(regexp_replace(kid->>'name','[[:space:]]+',' ','g'));
    child_age:=(kid->>'age')::integer;
    if char_length(child_name) not between 1 and 60 or child_name ~ '[[:cntrl:][:digit:]<>@]' then raise exception 'invalid_request'; end if;
    name_key:=lower(normalize(child_name,NFKC));
    saved:=(kid->>'member_id')::uuid;
    if saved is null then
      if exists(select 1 from test_family_1214.community_members m where guardian_user_id=me and age_at_joining=child_age
        and lower(normalize(btrim(regexp_replace(m.student_name,'[[:space:]]+',' ','g')),NFKC))=name_key)
        then raise exception 'existing_student_match'; end if;
      saved:=gen_random_uuid();
      insert into test_family_1214.community_members(id,guardian_user_id,student_name,age_at_joining,rules_accepted,rules_version,guardian_consent)
        values(saved,me,child_name,child_age,true,'community-rules-2026-12-v1',true);
    elsif not exists(select 1 from test_family_1214.community_members m where id=saved and guardian_user_id=me
           and m.student_name=child_name and m.age_at_joining=child_age) then
      raise exception 'workshop_requires_eligible_member';
    end if;
    if exists(select 1 from test_family_1214.workshop_registrations where member_id=saved and guardian_user_id=me)
       then raise exception 'already_booked'; end if;
    insert into test_family_1214.workshop_registrations(member_id,guardian_user_id,event_day,session_plan,relationship)
      values(saved,me,p_day,'full_day',rel) returning id into ref;
    refs:=refs||jsonb_build_array(jsonb_build_object('id',ref,'student_id',saved,'day',p_day,
      'age',child_age,'student',child_name,'relationship',rel));
  end loop;
  return refs;
end $reserve$;
revoke all on function test_family_1214.reserve_december_workshop(date,jsonb,boolean,boolean) from public,anon;
grant execute on function test_family_1214.reserve_december_workshop(date,jsonb,boolean,boolean) to authenticated;


create trigger cap before insert on test_family_1214.workshop_registrations for each row execute function test_family_1214.enforce_workshop_capacity();
set local search_path=test_family_1214,pg_catalog;
do $cases$
declare
 x uuid:=gen_random_uuid(); y uuid:=gen_random_uuid(); r jsonb; one jsonb:='[{"age":12,"name":"Test A","relationship":"father"}]';
 two jsonb:=one||'[{"age":13,"name":"Test B","relationship":"guardian"}]'::jsonb;
begin
 assert not has_function_privilege('anon','test_family_1214.reserve_december_workshop(date,jsonb,boolean,boolean)','execute');
 assert has_function_privilege('anon','test_family_1214.december_availability()','execute');
 assert december_availability()->0->>'remaining'='1';
 perform set_config('test.who',x::text,true);
 begin perform reserve_december_workshop('2026-12-19',one,true,true); raise exception 'no profile';
 exception when others then assert sqlerrm='parent_required';end;
 insert into users(id,email_confirmed_at) values(x,now()),(y,now());
 insert into account_profiles values(x,'parent'),(y,'parent');
 begin perform reserve_december_workshop('2026-12-19',one #- '{0,relationship}',true,true); raise exception 'missing relation';
 exception when others then assert sqlerrm='relationship_required'; end;
 begin perform reserve_december_workshop('2026-12-19',two,true,true);raise exception 'overfill';
 exception when others then assert sqlerrm='workshop_day_full'; end;
 assert not exists(select 1 from community_members);
 assert december_availability()->0->>'remaining'='1';
 r:=reserve_december_workshop('2026-12-20',two,true,true);
 assert jsonb_array_length(r)=2 and r->0->>'relationship'='father' and r->1->>'age'='13';
 assert december_availability()->1->>'remaining'='38';
 begin perform reserve_december_workshop('2026-12-19',one,true,true);raise exception 'over family cap';
 exception when others then assert sqlerrm='family_limit'; end;
 perform set_config('test.who',y::text,true);
 one:=jsonb_set(one,'{0,member_id}',r->0->'student_id');
 begin perform reserve_december_workshop('2026-12-19',one,true,true);raise exception 'wrong guardian';
 exception when others then assert sqlerrm='workshop_requires_eligible_member';end;
 insert into community_members values(gen_random_uuid(),y,'Test A',12,true,'community-rules-2026-12-v1',true);
 one:=jsonb_set(one,'{0,member_id}',to_jsonb((select id from community_members where guardian_user_id=y)));
 r:=reserve_december_workshop('2026-12-19',one,true,true);
 assert r->0->>'student'='Test A' and december_availability()->0->>'remaining'='0';
 assert (select count(*) from community_members)=3;
 assert (select count(*) from workshop_registrations where guardian_user_id=x)=2;
end $cases$;
select 'passed' as reservation_tests;
rollback;
