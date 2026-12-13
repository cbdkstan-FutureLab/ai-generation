begin;
-- Transaction-local fixtures. Never sign in as a real member or write to Auth.
create temp table board_users(id uuid primary key,email_confirmed_at timestamptz,deleted_at timestamptz,is_anonymous boolean default false,banned_until timestamptz);
create temp table board_profiles(user_id uuid primary key,account_type text);
-- Members see a pseudonym, never another account's ID or profile.
-- The exposed RPC is SECURITY INVOKER. Only the private implementation can read tables.
create schema aigen_board;
revoke all on schema aigen_board from public, anon, authenticated;
grant usage on schema aigen_board to authenticated;

create table aigen_board.people (
  owner uuid primary key ,
  alias text unique not null default upper(left(replace(gen_random_uuid()::text,'-',''),10)),
  reviewer boolean not null default false
);
create table aigen_board.notes (
  id bigint generated always as identity primary key,
  author uuid not null references aigen_board.people(owner) on delete cascade,
  parent bigint references aigen_board.notes(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 600),
  state text not null default 'pending' check (state in ('pending','live','flagged','removed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid 
);
create index board_thread_idx on aigen_board.notes(parent,state,id desc);
create index board_author_idx on aigen_board.notes(author,created_at desc);
create index board_queue_idx on aigen_board.notes(state,id);
create index board_review_idx on aigen_board.notes(reviewed_by) where reviewed_by is not null;
create table aigen_board.signals (
  note bigint not null references aigen_board.notes(id) on delete cascade,
  actor uuid not null references aigen_board.people(owner) on delete cascade,
  kind text not null check (kind in ('like','report')),
  created_at timestamptz not null default now(),
  primary key(note,kind,actor)
);
create index board_signals_idx on aigen_board.signals(actor,kind,created_at);
alter table aigen_board.people enable row level security;
alter table aigen_board.notes enable row level security;
alter table aigen_board.signals enable row level security;
revoke all on all tables in schema aigen_board from public,anon,authenticated;
revoke all on all sequences in schema aigen_board from public,anon,authenticated;

create function aigen_board.dispatch(p_op text, p_id bigint, p_body text, p_before bigint, p_agree boolean)
returns jsonb language plpgsql security definer set search_path='' as $fn$
declare
  me uuid:=current_setting('test.board_actor')::uuid;
  is_reviewer boolean:=false;
  target aigen_board.notes;
  result jsonb;
  content text;
  new_id bigint;
begin
  if me is null or not exists (
    select 1 from pg_temp.board_users u join pg_temp.board_profiles p on p.user_id=u.id
    where u.id=me and u.email_confirmed_at is not null and u.deleted_at is null
      and not u.is_anonymous and (u.banned_until is null or u.banned_until<=now())
      and p.account_type in ('parent','normal')
  ) then return '{"error":"members_only"}'; end if;
  select exists(select 1 from aigen_board.people where owner=me and reviewer) into is_reviewer;
  if p_op in ('feed','replies','mine','review') then
    if p_op='review' and not is_reviewer then return '{"error":"forbidden"}'; end if;
    if p_op='replies' and not exists(select 1 from aigen_board.notes where id=p_id and parent is null and state='live')
      then return '{"error":"unavailable"}'; end if;
    with page as (
      select n.id,n.parent,n.body,n.created_at,n.state,n.author
      from aigen_board.notes n
      where (p_before is null or n.id<p_before) and (
        (p_op='feed' and n.state='live' and n.parent is null)
        or (p_op='replies' and n.state='live' and n.parent=p_id)
        or (p_op='mine' and n.author=me and n.state<>'removed')
        or (p_op='review' and is_reviewer and n.state in ('pending','flagged'))
      ) order by n.id desc limit 16
    ), entries as (
      select n.id, jsonb_build_object('id',n.id::text,'parent',n.parent::text,'body',n.body,
        'created',n.created_at,'state',n.state,'alias',p.alias,'mine',n.author=me,
        'context',case when original.state='live' then left(original.body,100) end,
        'likes',(select count(*) from aigen_board.signals where note=n.id and kind='like'),
        'liked',exists(select 1 from aigen_board.signals where note=n.id and kind='like' and actor=me),
        'replies',(select count(*) from aigen_board.notes c where c.parent=n.id and c.state='live')
      ) as obj
      from page n join aigen_board.people p on p.owner=n.author
      left join aigen_board.notes original on original.id=n.parent
      order by n.id desc limit 15
    )
    select jsonb_build_object('reviewer',is_reviewer,'items',coalesce(jsonb_agg(obj order by id desc),'[]'::jsonb),
      'more',(select count(*)>15 from page),
      'waiting',case when is_reviewer then (select count(*) from aigen_board.notes where state in ('pending','flagged')) else 0 end)
    into result from entries;
    return result;
  end if;
  if p_op is null or p_op not in ('post','reply','like','unlike','report','approve','remove') then
    return '{"error":"invalid"}';
  end if;
  if p_op='approve' and not is_reviewer then return '{"error":"forbidden"}'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('board:'||me::text,0));
  if p_op<>'post' then
    select * into target from aigen_board.notes where id=p_id for update;
    if not found then return '{"error":"unavailable"}'; end if;
    if p_op='remove' then
      if target.author<>me and not is_reviewer then return '{"error":"forbidden"}'; end if;
      update aigen_board.notes set state='removed',body='-',reviewed_by=me,reviewed_at=now()
         where id=p_id or parent=p_id;
      return '{"ok":true}';
    end if;
    if target.parent is not null and not exists(
        select 1 from aigen_board.notes where id=target.parent and state='live'
    ) then return '{"error":"unavailable"}'; end if;
    if p_op='approve' then
      if target.state not in ('pending','flagged') then return '{"error":"unavailable"}'; end if;
      update aigen_board.notes set state='live',reviewed_by=me,reviewed_at=now() where id=p_id;
      return '{"ok":true}';
    end if;
    if target.state<>'live' then return '{"error":"unavailable"}'; end if;
  end if;
  insert into aigen_board.people(owner) values(me) on conflict (owner) do nothing;
  if p_op in ('post','reply') then
    if p_agree is not true then return '{"error":"rules"}'; end if;
    if p_op='reply' and target.parent is not null then return '{"error":"invalid"}'; end if;
    content:=btrim(regexp_replace(p_body,'[[:space:]]+',' ','g'));
    if content is null or char_length(content) not between 1 and 600 or
       content ~* '(@|＠|https?[:/]|www[.]|[[:alnum:]][.](com|net|org|my|io|me|app|co|xyz)([^[:alnum:]]|$)|([0-9][ ()+.-]*){7}|[<>]|[[:cntrl:]])'
       then return '{"error":"content"}'; end if;
    if (select count(*) from aigen_board.notes where author=me and created_at>now()-interval '10 minutes')>=12
       then return '{"error":"wait"}'; end if;
    if exists (select 1 from aigen_board.notes where author=me and body=content and state<>'removed'
       and parent is not distinct from (case when p_op='reply' then p_id end)
       and created_at>now()-interval '60 seconds') then return '{"error":"duplicate"}'; end if;
    insert into aigen_board.notes(author,parent,body) values(me,case when p_op='reply' then p_id end,content)
        returning id into new_id;
    return jsonb_build_object('ok',true,'id',new_id::text,'state','pending');
  end if;
  if p_op='unlike' then
    delete from aigen_board.signals where note=p_id and actor=me and kind='like';
  elsif p_op='like' then
    insert into aigen_board.signals(note,actor,kind) values(p_id,me,'like') on conflict do nothing;
  elsif p_op='report' then
    if target.author=me then return '{"error":"invalid"}'; end if;
    if (select count(*) from aigen_board.signals where actor=me and kind='report' and created_at>now()-interval '1 hour')>=12
       then return '{"error":"wait"}'; end if;
    insert into aigen_board.signals(note,actor,kind) values(p_id,me,'report') on conflict do nothing;
    if not found then return '{"error":"duplicate"}'; end if;
    update aigen_board.notes set state='flagged' where id=p_id;
  end if;
  return '{"ok":true}';
end;
$fn$;
revoke all on function aigen_board.dispatch(text,bigint,text,bigint,boolean) from public,anon,authenticated;
grant execute on function aigen_board.dispatch(text,bigint,text,bigint,boolean) to authenticated;
create function public.community_board(p_op text, p_id bigint, p_body text, p_before bigint, p_agree boolean)
returns jsonb language sql security invoker set search_path='' as $$
 select aigen_board.dispatch(p_op,p_id,p_body,p_before,p_agree);
$$;
revoke all on function public.community_board(text,bigint,text,bigint,boolean) from public,anon,authenticated;
grant execute on function public.community_board(text,bigint,text,bigint,boolean) to authenticated;
notify pgrst, 'reload schema';
do $cases$
declare
  x uuid:=gen_random_uuid(); y uuid:=gen_random_uuid(); m uuid:=gen_random_uuid(); tid bigint; rid bigint; r jsonb;
begin
  insert into pg_temp.board_users(id,email_confirmed_at) values (x,now()),(y,null),(m,now());
  insert into pg_temp.board_profiles values(x,'parent'),(y,'normal'),(m,'parent');
  insert into aigen_board.people(owner,reviewer) values(m,true);
  if has_function_privilege('anon','public.community_board(text,bigint,text,bigint,boolean)','execute')
    or has_table_privilege('authenticated','aigen_board.notes','select') then raise exception 'permission failure'; end if;
  perform set_config('test.board_actor',y::text,true);
  assert public.community_board('feed',null,null,null,false)->>'error'='members_only';
  update pg_temp.board_users set email_confirmed_at=now() where id=y;
  perform set_config('test.board_actor',x::text,true);
  assert public.community_board('post',null,'test@example.org',null,true)->>'error'='content';
  assert public.community_board('post',null,'hey',null,false)->>'error'='rules';
  r:=public.community_board('post',null,'Share a game idea',null,true);
  tid:=(r->>'id')::bigint;
  assert tid is not null and r->>'state'='pending';
  assert public.community_board('approve',tid,null,null,false)->>'error'='forbidden';
  perform set_config('test.board_actor',y::text,true);
  assert jsonb_array_length(public.community_board('feed',null,null,null,false)->'items')=0;
  assert public.community_board('remove',tid,null,null,false)->>'error'='forbidden';
  perform set_config('test.board_actor',m::text,true);
  assert public.community_board('review',null,null,null,false)->>'waiting'='1';
  assert public.community_board('approve',tid,null,null,false)->>'ok'='true';
  perform set_config('test.board_actor',y::text,true);
  assert public.community_board('like',tid,null,null,false)->>'ok'='true';
  r:=public.community_board('feed',null,null,null,false);
  assert r->'items'->0->>'likes'='1' and position(x::text in r::text)=0;
  rid:=(public.community_board('reply',tid,'A maze!',null,true)->>'id')::bigint;
  assert rid is not null;
  perform set_config('test.board_actor',m::text,true);
  assert public.community_board('approve',rid,null,null,false)->>'ok'='true';
  perform set_config('test.board_actor',x::text,true);
  assert public.community_board('replies',tid,null,null,false)->'items'->0->>'body'='A maze!';
  assert public.community_board('report',rid,null,null,false)->>'ok'='true';
  assert jsonb_array_length(public.community_board('replies',tid,null,null,false)->'items')=0;
  assert public.community_board('remove',tid,null,null,false)->>'ok'='true';
  assert jsonb_array_length(public.community_board('feed',null,null,null,false)->'items')=0;
end $cases$;

select 'passed' as board_tests;
rollback;