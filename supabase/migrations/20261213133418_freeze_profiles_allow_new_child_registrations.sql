-- A completed profile and the family registered with it are read-only for members.
-- Leave account authentication, preferences and event reservations separate.
alter table public.account_profiles
  drop constraint account_profiles_gender_check,
  add constraint account_profiles_gender_check check (gender in ('male','female')),
  alter column account_type set not null;

drop policy if exists "Edit own account profile" on public.account_profiles;
drop policy if exists community_members_guardian_delete on public.community_members;
revoke update, delete, truncate on public.account_profiles, public.community_members from public, anon, authenticated;
revoke update (account_type,full_name,gender,age_group,area,mobile)
  on public.account_profiles from public, anon, authenticated;

-- The initial family transaction creates the adult parent first. Later
-- registrations create child rows only. Existing rows remain read-only.
create policy "Only a registered parent can enrol a child" on public.community_members
  as restrictive for insert to authenticated with check (
    exists (select 1 from public.account_profiles a where a.user_id=(select auth.uid()) and a.account_type='parent')
  );

-- Keep the existing RPC signature so an older client can finish a first signup.
-- Existing profiles are never updated. The append path accepts no adult fields
-- and checks the current count to reject duplicate and stale form submissions.
create or replace function public.save_parent_profile(
 p_profile jsonb, p_children jsonb, p_seen integer, p_consent boolean, p_mode text
) returns text language plpgsql security invoker set search_path='' as $$
declare
  owner_id uuid := auth.uid();
  child jsonb;
begin
  if owner_id is null or p_mode is null or p_mode not in ('create','import','append')
     or jsonb_typeof(p_children) is distinct from 'array'
     or p_seen is null or p_seen < 0 or p_consent is not true
  then return 'invalid'; end if;
  if jsonb_array_length(p_children) not between 1 and 10 then return 'invalid'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(owner_id::text,0));
  if p_mode='append' then
    if p_profile is distinct from '{}'::jsonb or not exists
       (select 1 from public.account_profiles where user_id=owner_id and account_type='parent')
    then return 'invalid'; end if;
  else
    if p_profile->>'account_type' is distinct from 'parent' or p_seen<>0 then return 'invalid'; end if;
    if exists (select 1 from public.account_profiles where user_id=owner_id) then
      if p_mode='import' then return 'existing'; end if;
      return 'stale';
    end if;
  end if;
  if (select count(*) from public.community_members where guardian_user_id=owner_id) <> p_seen
     then return 'stale'; end if;
  for child in select value from jsonb_array_elements(p_children) loop
    if jsonb_typeof(child->'name') is distinct from 'string'
       or char_length(btrim(child->>'name')) not between 1 and 60
       or child->>'name' ~ '[[:cntrl:]]'
       or jsonb_typeof(child->'age') is distinct from 'number'
       or child->>'age' !~ '^([5-9]|1[0-9]|20)$' then return 'invalid'; end if;
  end loop;
  if p_mode<>'append' then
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
revoke all on function public.save_parent_profile(jsonb,jsonb,integer,boolean,text) from public,anon;
grant execute on function public.save_parent_profile(jsonb,jsonb,integer,boolean,text) to authenticated;
