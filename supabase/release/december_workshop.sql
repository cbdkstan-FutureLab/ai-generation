-- One full day per registered child across the two December sessions.
create unique index workshop_2026_one_day_per_child on public.workshop_registrations(member_id)
  where event_day in (date '2026-12-19',date '2026-12-20');
create policy workshop_open_to_parents on public.workshop_registrations as restrictive
for insert to authenticated with check (
  exists(select 1 from public.account_profiles a where a.user_id=(select auth.uid()) and a.account_type='parent')
  and now() < ((event_day + time '16:00') at time zone 'Asia/Kuala_Lumpur')
);
