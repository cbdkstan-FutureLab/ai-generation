-- Signed-in parents only need row operations under the existing RLS policies.
revoke truncate, references, trigger on table public.community_members, public.workshop_registrations from authenticated;
