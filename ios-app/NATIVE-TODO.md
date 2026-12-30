# 네이티브 연결 할 일 (심사 4.2 대비)
1. 타이머 완료 로컬 알림: @capacitor/local-notifications, 우림 시작 시 종료 시각 예약, 취소/연장 시 재예약. 권한 문구(한국어): "우림이 끝나면 알려드리기 위해 알림을 사용합니다."
2. 카메라: 스마트렌즈 진입 시 @capacitor/camera, Info.plist NSCameraUsageDescription "차 포장지를 촬영해 차를 찾기 위해 카메라를 사용합니다." / NSPhotoLibraryUsageDescription "차 포장지 사진을 골라 차를 찾기 위해 사진 보관함을 사용합니다."
3. 공유 시트(@capacitor/share)·햅틱(@capacitor/haptics): 차 상세 공유, 타이머 조작.
4. 오프라인: www 내장 자산으로 백과·퀴즈·타이머·내 기록 동작 확인(비행기 모드). 라이브 웹 URL을 여는 방식 금지.
5. 인앱결제: StoreKit 구독 6종 연동 완료(2026-12-30, @capgo/native-purchases 8.11.2, features.js iOS 분기). 구매 복원·구독 관리·약관/개인정보 링크·자동갱신 고지 포함. 남은 것: App Store Connect 상품 6종 등록·소개 오퍼 설정, 실제 기기 Sandbox 검증.
6. 계정 삭제: 현재 로그인 없는 구조면 해당 없음으로 신고. 커뮤니티 계정 도입 시 삭제 기능 필수.
