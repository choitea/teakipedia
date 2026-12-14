-- 누적 유입 경로 집계 (2026-12-14 CHOI 지시)
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- referrer가 기록된 방문만 셉니다(기록 시작 전 방문은 제외, 직접 접속은 'direct').
-- 관리자 화면이 referrer_stats_total() RPC로 누적 경로별 개수를 읽습니다.

create or replace function public.referrer_stats_total()
returns jsonb
language sql
security definer
set search_path = public
as $$
  select coalesce(
    jsonb_agg(jsonb_build_object('referrer', referrer, 'n', n) order by n desc),
    '[]'::jsonb
  )
  from (
    select coalesce(nullif(referrer, ''), 'direct') as referrer,
           count(*)::int as n
    from public.visits
    where referrer is not null
    group by 1
    order by n desc
    limit 20
  ) s;
$$;

revoke all on function public.referrer_stats_total() from public;
grant execute on function public.referrer_stats_total() to anon, authenticated;
