-- 보유·위시리스트·마셔봄 익명 집계 (2026-12-13)
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- 개인 식별 정보 없음: 기기 임의 ID는 SHA-256 해시로만 저장.
-- 테이블 직접 접근은 막고(RLS + 권한 회수), RPC 두 개만 anon에 허용.

create table if not exists public.tea_marks (
  tea_id text not null check (tea_id ~ '^[a-z0-9][a-z0-9-]{0,79}$'),
  mark text not null check (mark in ('owned', 'wish', 'tried')),
  device_hash text not null check (device_hash ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null default now(),
  primary key (tea_id, mark, device_hash)
);

alter table public.tea_marks enable row level security;
revoke all on public.tea_marks from anon, authenticated;

-- 토글: 켜면 기록, 끄면 삭제. 해당 차의 집계 개수를 돌려줌.
create or replace function public.set_tea_mark(
  p_tea_id text, p_mark text, p_device text, p_on boolean
) returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_hash text;
  v_counts jsonb;
begin
  if p_tea_id is null or p_tea_id !~ '^[a-z0-9][a-z0-9-]{0,79}$' then
    raise exception 'bad tea_id';
  end if;
  if p_mark not in ('owned', 'wish', 'tried') then
    raise exception 'bad mark';
  end if;
  if p_device is null or length(p_device) < 16 or length(p_device) > 80 then
    raise exception 'bad device';
  end if;
  v_hash := encode(sha256(convert_to(p_device, 'UTF8')), 'hex');
  if p_on then
    insert into public.tea_marks (tea_id, mark, device_hash)
    values (p_tea_id, p_mark, v_hash)
    on conflict do nothing;
  else
    delete from public.tea_marks
    where tea_id = p_tea_id and mark = p_mark and device_hash = v_hash;
  end if;
  select jsonb_build_object(
    'owned', count(*) filter (where mark = 'owned'),
    'wish',  count(*) filter (where mark = 'wish'),
    'tried', count(*) filter (where mark = 'tried')
  ) into v_counts
  from public.tea_marks where tea_id = p_tea_id;
  return v_counts;
end;
$$;

-- 전체 집계: 나중에 인기순 정렬에도 그대로 쓸 수 있음.
create or replace function public.tea_mark_counts()
returns table (tea_id text, mark text, n bigint)
language sql
security definer
set search_path = public
stable
as $$
  select tea_id, mark, count(*)::bigint
  from public.tea_marks
  group by tea_id, mark;
$$;

revoke all on function public.set_tea_mark(text, text, text, boolean) from public;
revoke all on function public.tea_mark_counts() from public;
grant execute on function public.set_tea_mark(text, text, text, boolean) to anon, authenticated;
grant execute on function public.tea_mark_counts() to anon, authenticated;
