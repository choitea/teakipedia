-- 커뮤니티 댓글·추천 (2026-12-24)
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- 기존 community_posts 글은 건드리지 않습니다. 댓글·추천은 별도 표에 쌓입니다.
-- 테이블 직접 접근은 막고(RLS + 권한 회수), 아래 RPC만 anon에 허용합니다.
-- 추천 기기 ID는 SHA-256 해시로만 저장합니다(개인 식별 정보 없음).

create table if not exists public.community_comments (
  id uuid primary key default gen_random_uuid(),
  client_id text not null unique check (char_length(client_id) between 4 and 80),
  post_client_id text not null check (char_length(post_client_id) between 4 and 80),
  nickname text not null check (char_length(nickname) between 1 and 20),
  body text not null check (char_length(body) between 1 and 300),
  lang text not null default 'ko' check (char_length(lang) between 2 and 10),
  status text not null default 'published' check (status in ('published', 'hidden')),
  created_at timestamptz not null default now()
);
create index if not exists community_comments_post_idx
  on public.community_comments (post_client_id, created_at);

create table if not exists public.community_reactions (
  post_client_id text not null check (char_length(post_client_id) between 4 and 80),
  kind text not null check (kind in ('like', 'help')),
  device_hash text not null check (device_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (post_client_id, kind, device_hash)
);

alter table public.community_comments enable row level security;
alter table public.community_reactions enable row level security;
revoke all on public.community_comments from anon, authenticated;
revoke all on public.community_reactions from anon, authenticated;

create or replace function public.list_community_comments(p_post text)
returns table (client_id text, post_client_id text, nickname text, body text, lang text, created_at timestamptz)
language sql
security definer
set search_path = public
stable
as $$
  select c.client_id, c.post_client_id, c.nickname, c.body, c.lang, c.created_at
  from public.community_comments c
  where c.post_client_id = p_post and c.status = 'published'
  order by c.created_at asc
  limit 200;
$$;

create or replace function public.add_community_comment(
  p_client_id text, p_post text, p_nickname text, p_body text, p_lang text
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row public.community_comments;
begin
  if p_client_id is null or char_length(p_client_id) not between 4 and 80 then
    raise exception 'bad client_id';
  end if;
  if p_post is null or char_length(p_post) not between 4 and 80 then
    raise exception 'bad post';
  end if;
  if p_nickname is null or char_length(trim(p_nickname)) not between 1 and 20 then
    raise exception 'bad nickname';
  end if;
  if p_body is null or char_length(trim(p_body)) not between 1 and 300 then
    raise exception 'bad body';
  end if;
  insert into public.community_comments (client_id, post_client_id, nickname, body, lang)
  values (p_client_id, p_post, trim(p_nickname), trim(p_body),
          case when p_lang ~ '^[a-zA-Z-]{2,10}$' then p_lang else 'ko' end)
  on conflict (client_id) do nothing
  returning * into v_row;
  if v_row.client_id is null then
    select * into v_row from public.community_comments where client_id = p_client_id;
  end if;
  return jsonb_build_object(
    'client_id', v_row.client_id,
    'post_client_id', v_row.post_client_id,
    'nickname', v_row.nickname,
    'body', v_row.body,
    'lang', v_row.lang,
    'created_at', v_row.created_at
  );
end;
$$;

create or replace function public.community_comment_counts()
returns table (post_client_id text, n bigint)
language sql
security definer
set search_path = public
stable
as $$
  select c.post_client_id, count(*)::bigint
  from public.community_comments c
  where c.status = 'published'
  group by c.post_client_id;
$$;

create or replace function public.admin_delete_comment(p_client_id text, p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not coalesce(public.check_admin_code(p_code), false) then
    return false;
  end if;
  delete from public.community_comments where client_id = p_client_id;
  return found;
end;
$$;

create or replace function public.set_community_reaction(
  p_post text, p_kind text, p_device text, p_on boolean
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
  v_counts jsonb;
begin
  if p_post is null or char_length(p_post) not between 4 and 80 then
    raise exception 'bad post';
  end if;
  if p_kind not in ('like', 'help') then
    raise exception 'bad kind';
  end if;
  if p_device is null or char_length(p_device) not between 16 and 80 then
    raise exception 'bad device';
  end if;
  v_hash := encode(sha256(convert_to(p_device, 'UTF8')), 'hex');
  if p_on then
    insert into public.community_reactions (post_client_id, kind, device_hash)
    values (p_post, p_kind, v_hash)
    on conflict do nothing;
  else
    delete from public.community_reactions
    where post_client_id = p_post and kind = p_kind and device_hash = v_hash;
  end if;
  select jsonb_build_object(
    'like', count(*) filter (where kind = 'like'),
    'help', count(*) filter (where kind = 'help')
  ) into v_counts
  from public.community_reactions where post_client_id = p_post;
  return v_counts;
end;
$$;

create or replace function public.community_reaction_counts()
returns table (post_client_id text, kind text, n bigint)
language sql
security definer
set search_path = public
stable
as $$
  select r.post_client_id, r.kind, count(*)::bigint
  from public.community_reactions r
  group by r.post_client_id, r.kind;
$$;

revoke all on function public.list_community_comments(text) from public;
revoke all on function public.add_community_comment(text, text, text, text, text) from public;
revoke all on function public.community_comment_counts() from public;
revoke all on function public.admin_delete_comment(text, text) from public;
revoke all on function public.set_community_reaction(text, text, text, boolean) from public;
revoke all on function public.community_reaction_counts() from public;
grant execute on function public.list_community_comments(text) to anon, authenticated;
grant execute on function public.add_community_comment(text, text, text, text, text) to anon, authenticated;
grant execute on function public.community_comment_counts() to anon, authenticated;
grant execute on function public.admin_delete_comment(text, text) to anon, authenticated;
grant execute on function public.set_community_reaction(text, text, text, boolean) to anon, authenticated;
grant execute on function public.community_reaction_counts() to anon, authenticated;
