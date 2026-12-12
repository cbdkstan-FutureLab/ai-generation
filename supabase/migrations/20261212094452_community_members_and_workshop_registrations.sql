create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.community_members (
 id uuid primary key default gen_random_uuid(),
 guardian_user_id uuid not null references auth.users(id) on delete cascade,
 student_name text not null check (char_length(btrim(student_name)) between 1 and 100),
 age_at_event smallint not null check (age_at_event between 10 and 15),
 rules_accepted boolean not null check (rules_accepted),
 rules_version text not null check (char_length(btrim(rules_version)) between 1 and 30),
 rules_accepted_at timestamptz not null default now(),
 guardian_consent boolean not null check (guardian_consent),
 guardian_consent_at timestamptz not null default now(),
 created_at timestamptz not null default now()
);
alter table public.community_members enable row level security;
revoke all on public.community_members from public, anon;
grant select, insert, delete on public.community_members to authenticated;
create policy community_members_guardian_select on public.community_members
 for select to authenticated using ((select auth.uid()) = guardian_user_id);
create policy community_members_guardian_insert on public.community_members
 for insert to authenticated with check ((select auth.uid()) = guardian_user_id and rules_accepted and guardian_consent);
create policy community_members_guardian_delete on public.community_members
 for delete to authenticated using ((select auth.uid()) = guardian_user_id);
comment on table public.community_members is 'Guardian-managed student membership for AI-Generation. Stores no child email or date of birth; age_at_event is age in years.';
comment on column public.community_members.guardian_user_id is 'References the verified adult Supabase Auth account; guardian email remains in Auth and is not duplicated here.';
comment on column public.community_members.student_name is 'Student name supplied by the guardian for the member profile and event check-in.';

create table public.workshop_registrations (
 id uuid primary key default gen_random_uuid(),
 member_id uuid not null references public.community_members(id) on delete cascade,
 guardian_user_id uuid not null references auth.users(id) on delete cascade,
 event_day date not null check (event_day in (date '2026-12-19', date '2026-12-20')),
 session_plan text not null default 'full_day' check (session_plan = 'full_day'),
 created_at timestamptz not null default now(),
 constraint workshop_registrations_member_day_unique unique (member_id, event_day)
);
alter table public.workshop_registrations enable row level security;
revoke all on public.workshop_registrations from public, anon;
grant select, insert, delete on public.workshop_registrations to authenticated;
create policy workshop_registrations_guardian_select on public.workshop_registrations
 for select to authenticated using ((select auth.uid()) = guardian_user_id);
create policy workshop_registrations_guardian_insert on public.workshop_registrations
 for insert to authenticated with check (
   (select auth.uid()) = guardian_user_id
   and exists (
     select 1 from public.community_members as m
     where m.id = member_id and m.guardian_user_id = (select auth.uid())
       and m.age_at_event between 10 and 15
       and m.rules_accepted and m.guardian_consent
   )
 );
create policy workshop_registrations_guardian_delete on public.workshop_registrations
 for delete to authenticated using ((select auth.uid()) = guardian_user_id);
create index workshop_registrations_event_day_idx on public.workshop_registrations (event_day);
comment on table public.workshop_registrations is 'One full-day AI Vibe Coding workshop reservation per student per date; deletion releases the seat.';

create function private.enforce_workshop_capacity()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
 member_age smallint;
 reserved_count integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('aigen-workshop:' || new.event_day::text, 0));
 select m.age_at_event into member_age
 from public.community_members as m
 where m.id = new.member_id and m.guardian_user_id = new.guardian_user_id;
 if member_age is null or member_age < 10 or member_age > 15 then
   raise exception using errcode = '23514', message = 'workshop_requires_eligible_member';
 end if;
 select count(*)::integer into reserved_count
 from public.workshop_registrations as r where r.event_day = new.event_day;
 if reserved_count >= 40 then
   raise exception using errcode = '23514', message = 'workshop_day_full';
 end if;
 return new;
end;
$$;
revoke all on function private.enforce_workshop_capacity() from public, anon, authenticated;
create trigger workshop_capacity_before_insert
before insert on public.workshop_registrations
for each row execute function private.enforce_workshop_capacity();
