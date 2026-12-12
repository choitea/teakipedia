# 사진으로 차 찾기 (Google Vision) 배포 절차

키가 준비되면 아래 순서로 켭니다. 키 값은 코드·채팅·문서에 적지 않습니다.

1. Supabase 대시보드 → Edge Functions → 새 함수 `recognize-tea` 생성,
   `recognize-tea/index.ts` 내용을 붙여넣고 배포합니다.
   (또는 Supabase CLI: `supabase functions deploy recognize-tea`)
2. Edge Functions → Secrets(비밀값)에 `GOOGLE_VISION_API_KEY`를 추가합니다.
3. 앱 스토어 화면 스마트렌즈에서 차 포장 사진을 찍어 후보가 나오는지 확인합니다.

키가 없으면 함수는 `not_configured`를 돌려주고 앱에는 "준비 중" 안내만
나오며, 바코드 인식은 그대로 동작합니다.
