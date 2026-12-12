drop policy workshop_registrations_guardian_insert on public.workshop_registrations;
create policy workshop_registrations_guardian_insert on public.workshop_registrations
 for insert to authenticated with check (
   (select auth.uid()) = guardian_user_id
   and exists (
     select 1 from public.community_members as m
     where m.id = member_id
       and m.guardian_user_id = (select auth.uid())
       and m.age_at_joining between 10 and 15
       and m.rules_accepted and m.guardian_consent
   )
 );
comment on table public.community_members is 'Guardian-managed student membership for AI-Generation ages 5-20. Stores no child email or date of birth; age_at_joining is age in years.';
