-- 커뮤니티 글 수정 (2026-12-24)
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- 관리자 글(공지 포함)은 관리자 코드로, 일반 글은 글을 쓴 기기가 가진
-- 수정 토큰으로만 고칠 수 있습니다. 토큰은 SHA-256 해시로만 저장합니다.
-- 기존 community_posts 글 내용은 건드리지 않습니다.

create table if not exists public.community_post_owners (
  client_id text primary key check (char_length(client_id) between 4 and 80),
  token_hash text not null check (token_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now()
);

alter table public.community_post_owners enable row level security;
revoke all on public.community_post_owners from anon, authenticated;

-- 내 글의 수정 토큰 등록. 처음 등록한 토큰만 인정하고,
-- 이미 등록돼 있으면 같은 토큰인지 여부만 돌려줍니다.
create or replace function public.register_post_owner(p_client_id text, p_token text)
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
  insert into public.community_post_owners (client_id, token_hash)
  values (p_client_id, v_hash)
  on conflict (client_id) do nothing;
  select token_hash into v_existing
  from public.community_post_owners where client_id = p_client_id;
  return v_existing = v_hash;
end;
$$;

-- 본인 기기에서 쓴 글 수정 (토큰 대조)
create or replace function public.update_own_post(
  p_client_id text, p_token text, p_tea_name text, p_body text
) returns boolean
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
  if p_body is null or char_length(trim(p_body)) not between 1 and 1000 then
    return false;
  end if;
  if p_tea_name is not null and char_length(p_tea_name) > 120 then
    return false;
  end if;
  v_hash := encode(sha256(convert_to(p_token, 'UTF8')), 'hex');
  if not exists (
    select 1 from public.community_post_owners
    where client_id = p_client_id and token_hash = v_hash
  ) then
    return false;
  end if;
  update public.community_posts
  set tea_name = nullif(trim(coalesce(p_tea_name, '')), ''),
      body = trim(p_body)
  where client_id = p_client_id and status = 'published';
  return found;
end;
$$;

-- 관리자 글(공지 포함) 수정 (관리자 코드 대조)
create or replace function public.admin_update_post(
  p_client_id text, p_code text, p_tea_name text, p_body text
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not coalesce(public.check_admin_code(p_code), false) then
    return false;
  end if;
  if p_client_id is null or char_length(p_client_id) not between 4 and 80 then
    return false;
  end if;
  if p_body is null or char_length(trim(p_body)) not between 1 and 1000 then
    return false;
  end if;
  if p_tea_name is not null and char_length(p_tea_name) > 120 then
    return false;
  end if;
  update public.community_posts
  set tea_name = nullif(trim(coalesce(p_tea_name, '')), ''),
      body = trim(p_body)
  where client_id = p_client_id and status = 'published';
  return found;
end;
$$;

revoke all on function public.register_post_owner(text, text) from public;
revoke all on function public.update_own_post(text, text, text, text) from public;
revoke all on function public.admin_update_post(text, text, text, text) from public;
grant execute on function public.register_post_owner(text, text) to anon, authenticated;
grant execute on function public.update_own_post(text, text, text, text) to anon, authenticated;
grant execute on function public.admin_update_post(text, text, text, text) to anon, authenticated;
