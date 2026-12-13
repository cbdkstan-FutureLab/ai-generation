-- Account context only. This self-selection neither grants access nor verifies guardianship.
-- Leave older profiles unclassified until their owners make the choice.
alter table public.account_profiles add column account_type text
  check (account_type in ('parent','normal'));
grant insert (account_type), update (account_type) on public.account_profiles to authenticated;
