-- 공지 푸시 (2026-12-30 CHOI: "내가 쓴 글만 푸시 되도록 해줘")
-- Supabase 대시보드 SQL Editor에서 실행. 멱등하게 작성됨.
-- 구독 정보는 외부에서 읽을 수 없고, 등록/해제 함수로만 넣고 뺍니다.
-- 발송은 Edge Function send-notice-push 가 관리자 코드와 공지글을
-- 서버에서 확인한 뒤에만 합니다.

create table if not exists public.push_subscriptions (
  endpoint text primary key check (char_length(endpoint) between 20 and 2000),
  p256dh text not null check (char_length(p256dh) between 20 and 200),
  auth text not null check (char_length(auth) between 10 and 100),
  lang text not null default 'ko' check (char_length(lang) <= 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

-- VAPID 키 쌍은 Edge Function이 처음 필요할 때 생성해 여기 저장합니다.
-- 개인키는 service role만 접근할 수 있고, anon/authenticated는
-- RLS와 권한 회수로 읽을 수 없습니다. 공개키만 함수가 내려줍니다.
create table if not exists public.push_vapid_keys (
  id int primary key check (id = 1),
  public_key text not null check (char_length(public_key) between 20 and 200),
  private_key text not null check (char_length(private_key) between 20 and 200),
  subject text not null default 'mailto:teakipedia@gmail.com'
    check (char_length(subject) between 8 and 200),
  created_at timestamptz not null default now()
);
alter table public.push_vapid_keys enable row level security;
revoke all on public.push_vapid_keys from anon, authenticated;

create table if not exists public.push_notice_log (
  client_id text primary key check (char_length(client_id) between 4 and 80),
  recipients int not null default 0,
  sent_at timestamptz not null default now()
);
alter table public.push_notice_log enable row level security;
revoke all on public.push_notice_log from anon, authenticated;

create or replace function public.register_push_subscription(
  p_endpoint text, p_p256dh text, p_auth text, p_lang text
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_endpoint is null or p_endpoint !~ '^https://' or char_length(p_endpoint) > 2000 then
    return false;
  end if;
  if p_p256dh is null or p_p256dh !~ '^[A-Za-z0-9_-]+$' or char_length(p_p256dh) not between 20 and 200 then
    return false;
  end if;
  if p_auth is null or p_auth !~ '^[A-Za-z0-9_-]+$' or char_length(p_auth) not between 10 and 100 then
    return false;
  end if;
  insert into public.push_subscriptions (endpoint, p256dh, auth, lang)
  values (p_endpoint, p_p256dh, p_auth, coalesce(nullif(left(p_lang, 10), ''), 'ko'))
  on conflict (endpoint) do update
    set p256dh = excluded.p256dh, auth = excluded.auth,
        lang = excluded.lang, updated_at = now();
  return true;
end;
$$;

create or replace function public.unregister_push_subscription(p_endpoint text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_endpoint is null or char_length(p_endpoint) > 2000 then
    return false;
  end if;
  delete from public.push_subscriptions where endpoint = p_endpoint;
  return true;
end;
$$;

revoke all on function public.register_push_subscription(text, text, text, text) from public;
revoke all on function public.unregister_push_subscription(text) from public;
grant execute on function public.register_push_subscription(text, text, text, text) to anon, authenticated;
grant execute on function public.unregister_push_subscription(text) to anon, authenticated;

-- Edge Function은 service_role로 표에 접근합니다. 새 API 키 체계
-- (sb_secret_)에서는 표 권한이 자동으로 붙지 않을 수 있어 명시합니다.
-- 멱등: 다시 실행해도 안전합니다.
grant usage on schema public to service_role;
grant all on public.push_subscriptions to service_role;
grant all on public.push_vapid_keys to service_role;
grant all on public.push_notice_log to service_role;
grant execute on function public.register_push_subscription(text, text, text, text) to service_role;
grant execute on function public.unregister_push_subscription(text) to service_role;
