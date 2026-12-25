/* ============================================================
   티키피디아 차 행사 캘린더 데이터 (2026-12-26 CHOI 지시로 신설)
   · 매달 박람회·축제 일정을 확인해 이 파일만 고치면 됩니다.
   · start/end: "YYYY-MM-DD" 확정 일정. 날짜가 아직 발표되지 않은
     연례 행사는 monthOnly: { y: 2027, m: 5 } 로 월만 적습니다.
   · name/place: ko(한국어)·en(영어)·orig(원어 표기, 선택)
   · 지난 행사는 화면에서 자동으로 숨겨집니다.
   ============================================================ */
window.TEAFaiEvents = [
  { start: "2027-03-22", end: "2027-03-24",
    name: { ko: "월드 티 엑스포", en: "World Tea Expo", orig: "World Tea Expo" },
    place: { ko: "미국 라스베이거스", en: "Las Vegas, USA" } },
  { start: "2027-04-15", end: "2027-04-19",
    name: { ko: "중국 샤먼 국제차산업박람회 (봄)", en: "China Xiamen International Tea Industry Fair (Spring)", orig: "中国厦门国际茶产业博览会" },
    place: { ko: "중국 샤먼", en: "Xiamen, China" } },
  { monthOnly: { y: 2027, m: 4 },
    name: { ko: "문경 찻사발축제", en: "Mungyeong Tea Bowl Festival", orig: "문경 찻사발축제" },
    place: { ko: "경북 문경", en: "Mungyeong, Korea" } },
  { monthOnly: { y: 2027, m: 5 },
    name: { ko: "보성 다향대축제", en: "Boseong Dahyang Tea Festival", orig: "보성 다향대축제" },
    place: { ko: "전남 보성", en: "Boseong, Korea" } },
  { monthOnly: { y: 2027, m: 5 },
    name: { ko: "하동 야생차문화축제", en: "Hadong Wild Tea Culture Festival", orig: "하동 야생차문화축제" },
    place: { ko: "경남 하동", en: "Hadong, Korea" } },
  { start: "2027-05-05", end: "2027-05-08",
    name: { ko: "제24회 국제차문화대전", en: "24th Tea World Festival", orig: "TEA WORLD FESTIVAL" },
    place: { ko: "서울 코엑스 C홀", en: "COEX Hall C, Seoul, Korea" } },
  { start: "2027-09-22", end: "2027-09-25",
    name: { ko: "서울카페쇼", en: "Seoul Cafe Show", orig: "서울카페쇼" },
    place: { ko: "고양 킨텍스 제1전시장", en: "KINTEX Exhibition Center 1, Goyang, Korea" } },
  { start: "2027-10-21", end: "2027-10-25",
    name: { ko: "중국 샤먼 국제차산업박람회 (가을)", en: "China Xiamen International Tea Industry Fair (Autumn)", orig: "中国厦门国际茶产业博览会" },
    place: { ko: "중국 샤먼", en: "Xiamen, China" } },
  { start: "2027-11-19", end: "2027-11-22",
    name: { ko: "대만 국제차박람회", en: "Taiwan International Tea Expo", orig: "台灣國際茶業博覽會" },
    place: { ko: "타이베이 난강전시관", en: "Taipei Nangang Exhibition Center, Taiwan" } }
];
