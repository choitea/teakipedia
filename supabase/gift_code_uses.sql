-- 증정 코드 사용 익명 건수 집계 (2026-12-17)
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- 개인 식별 정보 없음: 코드 해시(이미 앱 파일에 공개된 값)와 종류, 시각만 저장.
-- 같은 코드를 여러 번 넣어도 해시가 같아 1건으로만 셉니다.
-- 테이블 직접 접근은 막고(RLS + 권한 회수), RPC 두 개만 anon에 허용.
-- 건수 조회는 관리자 코드 대조(check_admin_code)를 통과할 때만 숫자를 돌려줍니다.

create table if not exists public.gift_code_uses (
  code_hash text not null check (code_hash ~ '^[0-9a-f]{64}$'),
  kind text not null check (kind in ('week', 'gift')),
  created_at timestamptz not null default now(),
  primary key (code_hash)
);

alter table public.gift_code_uses enable row level security;
revoke all on public.gift_code_uses from anon, authenticated;

create or replace function public.record_gift_code_use(p_hash text, p_kind text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_hash is null or p_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'bad hash';
  end if;
  if p_kind not in ('week', 'gift') then
    raise exception 'bad kind';
  end if;
  insert into public.gift_code_uses (code_hash, kind)
  values (p_hash, p_kind)
  on conflict do nothing;
end;
$$;

create or replace function public.gift_code_use_counts(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_counts jsonb;
begin
  if not coalesce(public.check_admin_code(p_code), false) then
    return null;
  end if;
  select jsonb_build_object(
    'week', count(*) filter (where kind = 'week'),
    'gift', count(*) filter (where kind = 'gift'),
    'total', count(*)
  ) into v_counts
  from public.gift_code_uses;
  return v_counts;
end;
$$;

revoke all on function public.record_gift_code_use(text, text) from public;
revoke all on function public.gift_code_use_counts(text) from public;
grant execute on function public.record_gift_code_use(text, text) to anon, authenticated;
grant execute on function public.gift_code_use_counts(text) to anon, authenticated;
