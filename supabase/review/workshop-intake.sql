-- Dedicated workshop review table. Apply only to the isolated Preview database.
create schema if not exists workshop_private;
revoke all on schema workshop_private from public, anon, authenticated;
create table workshop_private.applications (
  request_id uuid primary key,
  receipt uuid not null default gen_random_uuid() unique,
  session_day date not null check (session_day in ('2026-12-19','2026-12-20')),
  guardian_email text not null check (length(guardian_email) between 6 and 254),
  learner_name text not null check (length(learner_name) between 1 and 60),
  learner_age smallint not null check (learner_age between 10 and 15),
  rules_version text not null check (rules_version='workshop-review-2026-12-13'),
  guardian_consent boolean not null check (guardian_consent),
  source_bucket text not null check (length(source_bucket)=64),
  created_at timestamptz not null default now()
);
alter table workshop_private.applications enable row level security;
revoke all on table workshop_private.applications from public, anon, authenticated, service_role;
create index workshop_application_bucket_window on workshop_private.applications(source_bucket,created_at);
-- Only the server can sign a submission. Install the SHA-256 digest, never the token.
create table workshop_private.request_key (one boolean primary key check (one), digest text not null check (length(digest)=64));
alter table workshop_private.request_key enable row level security;
revoke all on table workshop_private.request_key from public, anon, authenticated, service_role;
insert into workshop_private.request_key (one,digest) values (true,'__PREVIEW_SUBMISSION_DIGEST__');

create function workshop_private.accept_sample(
  p_request_id uuid, p_day date, p_email text, p_name text, p_age integer, p_version text, p_consent boolean, p_bucket text
) returns uuid
language plpgsql security definer set search_path='' as $fn$
declare rec workshop_private.applications; result uuid;
begin
  if not exists (
    select 1 from workshop_private.request_key where one and digest =
    pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(
      coalesce(nullif(pg_catalog.current_setting('request.headers', true),'')::jsonb ->> 'x-intake-token',''),'UTF8')),'hex')
  ) then raise insufficient_privilege using message='Request denied'; end if;
  if p_email !~ '^[^@[:space:]]+@example[.]invalid$' or p_name not like 'Test %' or p_consent is not true
     or p_bucket !~ '^[0-9a-f]{64}$' or p_version <> 'workshop-review-2026-12-13'
     then raise exception 'INVALID_SAMPLE' using errcode='22023'; end if;
  perform pg_catalog.pg_advisory_xact_lock(1,pg_catalog.hashtext(p_request_id::text));
  select * into rec from workshop_private.applications where request_id=p_request_id;
  if found then
    if (rec.session_day,rec.guardian_email,rec.learner_name,rec.learner_age::integer,rec.rules_version,rec.guardian_consent)
       is distinct from (p_day,p_email,p_name,p_age,p_version,p_consent)
    then raise exception 'REQUEST_CONFLICT' using errcode='P0001'; end if;
    return rec.receipt;
  end if;
  -- Short abuse window per trusted ingress bucket, never a per-day applicant cap.
  perform pg_catalog.pg_advisory_xact_lock(2,pg_catalog.hashtext(p_bucket));
  if (select count(*) from workshop_private.applications where source_bucket=p_bucket and created_at>now()-interval '1 minute')>=12
    then raise exception 'TRY_LATER' using errcode='P0001'; end if;
  insert into workshop_private.applications(request_id,session_day,guardian_email,learner_name,learner_age,rules_version,guardian_consent,source_bucket)
    values(p_request_id,p_day,p_email,p_name,p_age,p_version,p_consent,p_bucket) returning receipt into result;
  return result;
end;
$fn$;
revoke execute on function workshop_private.accept_sample(uuid,date,text,text,integer,text,boolean,text) from public, anon, authenticated, service_role;
grant usage on schema workshop_private to anon;
grant execute on function workshop_private.accept_sample(uuid,date,text,text,integer,text,boolean,text) to anon;

create function public.save_workshop_application(
  p_request_id uuid, p_day date, p_email text, p_name text, p_age integer, p_version text, p_consent boolean, p_bucket text
) returns uuid language sql security invoker set search_path='' as $api$
  select workshop_private.accept_sample(p_request_id,p_day,p_email,p_name,p_age,p_version,p_consent,p_bucket)
$api$;
revoke execute on function public.save_workshop_application(uuid,date,text,text,integer,text,boolean,text) from public, anon, authenticated, service_role;
grant execute on function public.save_workshop_application(uuid,date,text,text,integer,text,boolean,text) to anon;
notify pgrst,'reload schema';
-- Internal organizer roster: use this query only from the authorized database console, never a public API.
-- SELECT receipt, session_day, guardian_email, learner_name, learner_age, rules_version, created_at
-- FROM workshop_private.applications ORDER BY created_at DESC;
