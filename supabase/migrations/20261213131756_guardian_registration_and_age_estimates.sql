-- Children only enter the membership table after a verified guardian's request.
-- Protect original dates. The live workshop writer already relies on these defaults.
revoke insert on table public.community_members from authenticated;
grant insert (id,guardian_user_id,student_name,age_at_joining,rules_accepted,rules_version,guardian_consent)
  on table public.community_members to authenticated;

-- Keep age at joining immutable. The estimate steps up after a complete local year.
create view public.family_member_ages with (security_invoker=true) as
  select id, guardian_user_id, student_name, age_at_joining,
         (created_at at time zone 'Asia/Kuala_Lumpur')::date as registered_on,
         age_at_joining + greatest(0,extract(year from age(
           (now() at time zone 'Asia/Kuala_Lumpur')::date,
           (created_at at time zone 'Asia/Kuala_Lumpur')::date))::int) as estimated_age
    from public.community_members
    where guardian_user_id = (select auth.uid());
revoke all on public.family_member_ages from public, anon, authenticated;
grant select on public.family_member_ages to authenticated;

-- A single owner-scoped transaction. Concurrent forms never duplicate children.
create function public.save_parent_profile(
 p_profile jsonb, p_children jsonb, p_seen integer, p_consent boolean, p_mode text
) returns text language plpgsql security invoker set search_path='' as $$
declare
  owner_id uuid := auth.uid();
  existing_count int;
  added_count int;
  child jsonb;
begin
  if owner_id is null or p_mode is null or p_mode not in ('create','edit','import')
     or p_profile->>'account_type' is distinct from 'parent'
     or jsonb_typeof(p_children) is distinct from 'array' or p_seen is null or p_seen < 0
  then return 'invalid'; end if;
  added_count := jsonb_array_length(p_children);
  if added_count > 10 or p_seen + added_count < 1
     or (added_count>0 and p_consent is not true) then return 'invalid'; end if;
  for child in select value from jsonb_array_elements(p_children) loop
    if jsonb_typeof(child->'name') is distinct from 'string'
       or char_length(btrim(child->>'name')) not between 1 and 60
       or child->>'name' ~ '[[:cntrl:]]'
       or jsonb_typeof(child->'age') is distinct from 'number'
       or child->>'age' !~ '^([5-9]|1[0-9]|20)$' then return 'invalid'; end if;
  end loop;
  -- Serialise setup and edits per guardian, including the first insert.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner_id::text, 0));
  perform 1 from public.account_profiles where user_id=owner_id for update;
  if found then
    if p_mode='import' then return 'existing'; end if;
    if p_mode='create' then return 'stale'; end if;
  elsif p_mode='edit' then return 'stale';
  end if;
  select count(*) into existing_count from public.community_members where guardian_user_id=owner_id;
  if existing_count <> p_seen then return 'stale'; end if;
  if p_mode='edit' then
    update public.account_profiles set
      full_name=p_profile->>'full_name',gender=p_profile->>'gender',
      age_group=p_profile->>'age_group',area=p_profile->>'area',mobile=p_profile->>'mobile',
      account_type='parent' where user_id=owner_id;
  else
    insert into public.account_profiles(user_id,full_name,gender,age_group,area,mobile,account_type)
    values(owner_id,p_profile->>'full_name',p_profile->>'gender',p_profile->>'age_group',
           p_profile->>'area',p_profile->>'mobile','parent');
  end if;
  insert into public.community_members(guardian_user_id,student_name,age_at_joining,
          rules_accepted,rules_version,guardian_consent)
  select owner_id,btrim(item->>'name'),(item->>'age')::smallint,true,'community-rules-2026-12-v1',p_consent
    from jsonb_array_elements(p_children) as items(item);
  return 'saved';
end;
$$;
revoke all on function public.save_parent_profile(jsonb,jsonb,integer,boolean,text) from public, anon;
grant execute on function public.save_parent_profile(jsonb,jsonb,integer,boolean,text) to authenticated;
