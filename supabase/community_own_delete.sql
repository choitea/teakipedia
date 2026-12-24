-- 커뮤니티 본인 글·댓글 서버 삭제 (2026-12-24)
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- 글 수정(community_post_edit.sql)과 같은 방식입니다. 글을 쓴 기기가 가진
-- 비밀 토큰의 SHA-256 해시가 서버에 등록된 해시와 맞을 때만 지웁니다.
-- 남의 글·댓글은 토큰이 없어 지울 수 없고, 공지는 관리자 코드로만 지웁니다.
-- 관리자 삭제(admin_delete_post·admin_delete_comment)는 건드리지 않습니다.
-- 글 사진 파일(post-photos 버킷)은 SQL로 지울 수 없어 파일만 남습니다.
-- 글 행이 지워지면 사진 주소는 목록에서 사라집니다.

create table if not exists public.community_post_owners (
  client_id text primary key check (char_length(client_id) between 4 and 80),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
alter table public.community_post_owners enable row level security;
revoke all on public.community_post_owners from anon, authenticated;

create table if not exists public.community_comment_owners (
  client_id text primary key check (char_length(client_id) between 4 and 80),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);
alter table public.community_comment_owners enable row level security;
revoke all on public.community_comment_owners from anon, authenticated;

-- 내 댓글의 삭제 토큰 등록. 처음 등록한 토큰만 인정합니다.
create or replace function public.register_comment_owner(p_client_id text, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
  v_existing text;
begin
  if p_client_id is null or char_length(p_client_id) not between 4 and 80 then
    return false;
  end if;
  if p_token is null or char_length(p_token) not between 16 and 128 then
    return false;
  end if;
  v_hash := encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  insert into public.community_comment_owners (client_id, token_hash)
  values (p_client_id, v_hash)
  on conflict (client_id) do nothing;
  select token_hash into v_existing
  from public.community_comment_owners where client_id = p_client_id;
  return v_existing = v_hash;
end;
$$;

-- 본인 기기에서 쓴 글 삭제 (토큰 대조). 댓글·추천·토큰 기록도 함께 지웁니다.
-- 서버에 올라가지 않은 로컬 전용 글도 토큰만 맞으면 true를 돌려줍니다.
create or replace function public.delete_own_post(p_client_id text, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
begin
  if p_client_id is null or char_length(p_client_id) not between 4 and 80 then
    return false;
  end if;
  if p_token is null or char_length(p_token) not between 16 and 128 then
    return false;
  end if;
  v_hash := encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  if not exists (
    select 1 from public.community_post_owners
    where client_id = p_client_id and token_hash = v_hash
  ) then
    return false;
  end if;
  if exists (
    select 1 from public.community_posts
    where client_id = p_client_id and post_type = 'notice'
  ) then
    return false;
  end if;
  delete from public.community_comment_owners
  where client_id in (
    select client_id from public.community_comments
    where post_client_id = p_client_id
  );
  delete from public.community_comments where post_client_id = p_client_id;
  delete from public.community_reactions where post_client_id = p_client_id;
  delete from public.community_posts where client_id = p_client_id;
  delete from public.community_post_owners where client_id = p_client_id;
  return true;
end;
$$;

-- 본인 기기에서 쓴 댓글 삭제 (토큰 대조)
create or replace function public.delete_own_comment(p_client_id text, p_token text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
begin
  if p_client_id is null or char_length(p_client_id) not between 4 and 80 then
    return false;
  end if;
  if p_token is null or char_length(p_token) not between 16 and 128 then
    return false;
  end if;
  v_hash := encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  if not exists (
    select 1 from public.community_comment_owners
    where client_id = p_client_id and token_hash = v_hash
  ) then
    return false;
  end if;
  delete from public.community_comments where client_id = p_client_id;
  delete from public.community_comment_owners where client_id = p_client_id;
  return true;
end;
$$;

revoke all on function public.register_comment_owner(text, text) from public;
revoke all on function public.delete_own_post(text, text) from public;
revoke all on function public.delete_own_comment(text, text) from public;
grant execute on function public.register_comment_owner(text, text) to anon, authenticated;
grant execute on function public.delete_own_post(text, text) to anon, authenticated;
grant execute on function public.delete_own_comment(text, text) to anon, authenticated;
