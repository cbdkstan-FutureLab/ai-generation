-- Adult account holder only. The verified email stays in auth.users, joined by user_id.
-- Do not join or create child/workshop records during account registration.
create table public.account_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 1 and 80 and full_name !~ '[[:cntrl:]]'),
  gender text not null check (gender in ('female','male','other','undisclosed')),
  age_group text not null check (age_group in ('18-24','25-34','35-44','45-54','55-64','65+')),
  area text not null check (char_length(btrim(area)) between 1 and 80 and area !~ '[[:cntrl:]]'),
  mobile text not null check (mobile ~ '^[+]?[0-9]{7,15}$'),
  created_at timestamptz not null default now()
);
alter table public.account_profiles enable row level security;
revoke all on public.account_profiles from public, anon, authenticated;
grant select, insert (user_id,full_name,gender,age_group,area,mobile),
  update (full_name,gender,age_group,area,mobile) on public.account_profiles to authenticated;
create policy "Read own account profile" on public.account_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Create own account profile" on public.account_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Edit own account profile" on public.account_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
