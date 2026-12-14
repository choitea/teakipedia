-- 유입 경로 기록 (2026-12-14 CHOI 지시)
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- referrer에는 도메인만 익명으로 저장됩니다(직접 접속은 'direct').
-- 전체 URL·검색어·개인 식별 정보는 기록하지 않습니다.
-- 관리자 화면이 referrer_stats() RPC로 오늘(KST) 경로별 개수를 읽습니다.

alter table public.visits add column if not exists referrer text;

create or replace function public.referrer_stats()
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
      and created_at >= (date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul')
    group by 1
    order by n desc
    limit 20
  ) s;
$$;

revoke all on function public.referrer_stats() from public;
grant execute on function public.referrer_stats() to anon, authenticated;
