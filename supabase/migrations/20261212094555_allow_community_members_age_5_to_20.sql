alter table public.community_members rename column age_at_event to age_at_joining;
alter table public.community_members drop constraint community_members_age_at_event_check;
alter table public.community_members add constraint community_members_age_at_joining_check
 check (age_at_joining between 5 and 20);
comment on column public.community_members.age_at_joining is 'Age in years at membership registration; no date of birth is collected.';

create or replace function private.enforce_workshop_capacity()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
 member_age smallint;
 reserved_count integer;
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('aigen-workshop:' || new.event_day::text, 0));
 select m.age_at_joining into member_age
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
