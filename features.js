/* ============================================================
   티키피디아 — 스토어 · 스마트렌즈 · 파트너 회원 (2026-11 개편)
   app.js 뒤에 로드됩니다. app.js 가 window.TeaFaiApp 으로 넘겨 주는
   공용 함수(t·esc·go·toast…)만 써서 화면을 그립니다.
   ============================================================ */
(function () {
  "use strict";

  var A = null; /* window.TeaFaiApp — app.js 가 채웁니다 */
  var D = window.TEAFaiData;

  function bridge() {
    if (!A) A = window.TeaFaiApp || null;
    return A;
  }
  function t(key, vars) {
    return bridge() ? A.t(key, vars) : key;
  }
  function esc(s) {
    return bridge()
      ? A.esc(s)
      : String(s == null ? "" : s)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
  }
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function lang() {
    return bridge() ? A.lang : "ko";
  }
  function storeGet(key, fallback) {
    return bridge() ? A.storeGet(key, fallback) : fallback;
  }
  function storeSet(key, value) {
    if (bridge()) A.storeSet(key, value);
  }
  function toast(msg) {
    if (bridge()) A.toast(msg);
  }
  function won(n) {
    return bridge() ? A.won(n) : String(n);
  }
  function fmtDur(sec) {
    return bridge() ? A.fmtDur(sec) : sec + "s";
  }
  function l10n(obj) {
    return bridge() ? A.l10n(obj) : String(obj || "");
  }

  /* ---------------- 기타 — 구 밀크티·홍차 완제품 (쿠팡 검색 링크) ----------------
     발급받은 쿠팡파트너스 단축 링크가 없는 품목이라, 있는 척하는 가짜 링크
     대신 실제 쿠팡 검색 주소를 씁니다. paid:false 이므로 대가성 문구와 분리됩니다. */
  var SEARCH = "https://www.coupang.com/np/search?lptag=AF2343239&q=";
  var FINISHED = [
    {
      id: "milk-hongkong",
      q: "홍콩 밀크티",
      title: { ko: "홍콩식 밀크티 (완제품·분말)", en: "Hong Kong style milk tea", "zh-CN": "港式奶茶", "zh-TW": "港式奶茶", ja: "香港式ミルクティー", yue: "港式奶茶（現成·粉）" },
      note: { ko: "진한 홍차에 연유를 넣은 홍콩식", en: "Strong black tea with evaporated milk", "zh-CN": "浓红茶加淡奶", "zh-TW": "濃紅茶加淡奶", yue: "濃紅茶加淡奶嘅港式" },
      url: "https://link.coupang.com/a/iR15M5wWbI",
      price: 6080,
      thumb: "images/store/fin-milk-hongkong.jpg"
    },
    {
      id: "milk-powder",
      q: "밀크티 파우더",
      title: { ko: "밀크티 파우더·베이스", en: "Milk tea powder or base", "zh-CN": "奶茶粉·基底", "zh-TW": "奶茶粉·基底", ja: "ミルクティーパウダー", yue: "奶茶粉·基底" },
      note: { ko: "집에서 밀크티 만들 때 쓰는 베이스", en: "For making milk tea at home", "zh-CN": "在家做奶茶用", "zh-TW": "在家做奶茶用", yue: "喺屋企整奶茶用嘅基底" },
      url: "https://link.coupang.com/a/iR162uSjtI",
      price: 5780,
      thumb: "images/store/fin-milk-powder.jpg"
    },
    {
      id: "milk-tapioca",
      q: "타피오카 펄",
      title: { ko: "타피오카 펄 (버블티)", en: "Tapioca pearls for bubble tea", "zh-CN": "珍珠粉圆", "zh-TW": "珍珠粉圓", ja: "タピオカパール", yue: "珍珠（珍珠奶茶用）" },
      note: { ko: "버블티용 펄", en: "Pearls for bubble tea", "zh-CN": "做珍珠奶茶用", "zh-TW": "做珍珠奶茶用", yue: "整珍珠奶茶用嘅珍珠" },
      url: "https://link.coupang.com/a/iR18jIvX3s",
      price: 8700,
      thumb: "images/store/fin-milk-tapioca.jpg"
    },
    {
      id: "milk-evap",
      q: "연유",
      title: { ko: "연유 (홍콩 밀크티용)", en: "Evaporated milk", "zh-CN": "淡奶", "zh-TW": "淡奶", ja: "エバミルク", yue: "淡奶（港式奶茶用）" },
      note: { ko: "홍콩 밀크티의 진한 맛", en: "The body of Hong Kong milk tea", "zh-CN": "港式奶茶的厚度", "zh-TW": "港式奶茶的厚度", yue: "港式奶茶嘅厚度" },
      url: "https://link.coupang.com/a/iR19scSVy0",
      price: 5400,
      thumb: "images/store/fin-milk-evap.jpg"
    },
    {
      id: "milk-carnation",
      q: "카네이션 무가당 연유",
      title: { ko: "카네이션 무가당 연유 405g", en: "Carnation evaporated milk 405g", "zh-CN": "雀巢三花淡奶 405g", "zh-TW": "雀巢三花淡奶 405g", ja: "カーネーション エバミルク 405g", yue: "三花淡奶 405g" },
      note: { ko: "홍콩 밀크티의 정석, 네슬레 카네이션", en: "Nestlé Carnation, the classic for Hong Kong milk tea", "zh-CN": "港式奶茶的经典之选", "zh-TW": "港式奶茶的經典之選", yue: "港式奶茶嘅經典之選" },
      price: 5850,
      thumb: "images/store/fin-milk-carnation.jpg"
    },
    {
      id: "black-ceylon-bag",
      q: "실론 홍차 티백",
      title: { ko: "실론 홍차 티백 (대용량)", en: "Ceylon black tea bags, large pack", "zh-CN": "锡兰红茶茶包（大包装）", "zh-TW": "錫蘭紅茶茶包（大包裝）", ja: "セイロン紅茶ティーバッグ", yue: "錫蘭紅茶茶包（大包）" },
      note: { ko: "밀크티 베이스로 좋은 진한 홍차", en: "A strong tea for milk tea", "zh-CN": "适合做奶茶基底", "zh-TW": "適合做奶茶基底", yue: "啱做奶茶基底嘅濃紅茶" },
      url: "https://link.coupang.com/a/iR2aEhJymG",
      price: 18900,
      thumb: "images/store/fin-black-ceylon-bag.jpg"
    },
    {
      id: "black-assam-bag",
      q: "아쌈 홍차",
      title: { ko: "아쌈 홍차", en: "Assam black tea", "zh-CN": "阿萨姆红茶", "zh-TW": "阿薩姆紅茶", ja: "アッサム紅茶", yue: "阿薩姆紅茶" },
      note: { ko: "몰트 향이 진한 홍차", en: "Malty and full", "zh-CN": "麦芽香浓", "zh-TW": "麥芽香濃", yue: "麥芽香濃嘅紅茶" },
      url: "https://link.coupang.com/a/iR2bNt6k2e",
      price: 8900,
      thumb: "images/store/fin-black-assam-bag.jpg"
    },
    {
      id: "black-earlgrey-bulk",
      q: "얼그레이 티백",
      title: { ko: "얼그레이 티백 (대용량)", en: "Earl Grey tea bags, large pack", "zh-CN": "伯爵茶包（大包装）", "zh-TW": "伯爵茶包（大包裝）", ja: "アールグレイ ティーバッグ", yue: "伯爵茶包（大包）" },
      note: { ko: "매일 마시는 베르가못 홍차", en: "Everyday bergamot black tea", "zh-CN": "日常佛手柑红茶", "zh-TW": "日常佛手柑紅茶", yue: "日日飲嘅佛手柑紅茶" },
      url: "https://link.coupang.com/a/iR2cSQYflY",
      price: 24900,
      thumb: "images/store/fin-black-earlgrey-bulk.jpg"
    },
    {
      id: "black-chai",
      q: "마살라 차이",
      title: { ko: "마살라 차이 (향신료 홍차)", en: "Masala chai", "zh-CN": "玛萨拉香料红茶", "zh-TW": "瑪薩拉香料紅茶", ja: "マサラチャイ", yue: "瑪薩拉香料茶" },
      note: { ko: "우유와 향신료를 넣어 끓이는 인도 홍차", en: "Indian spiced milk tea", "zh-CN": "印度香料奶茶", "zh-TW": "印度香料奶茶", yue: "加奶同香料一齊煲嘅印度紅茶" },
      url: "https://link.coupang.com/a/iR2dTAmlAO",
      price: 14400,
      thumb: "images/store/fin-black-chai.jpg"
    }
  ];


  /* ---------------- 스토어 확충 — 잎차·다구(다관)·티백 (쿠팡 검색 링크) ----------------
     단축 링크가 발급되지 않은 품목이라 가짜 단축 링크 대신 실제 쿠팡 검색
     주소를 씁니다. 가격은 확인되지 않아 표시하지 않고(가격 확인 문구),
     paid:false 이므로 대가성 문구와 분리됩니다. (2026-12-11 확충, 2026-12-12 아만프리미엄티 대용량·소용량 명차, 타바론·타바론 틴 추가) */
  var SEARCH_ITEMS = [
    { id: "leaf-osulloc-sejak", cat: "leaf", thumb: "images/store/leaf-osulloc-sejak.svg", q: "오설록 세작 잎차",
      title: { ko: "오설록 세작 잎차", en: "Osulloc Sejak loose leaf", "zh-CN": "Osulloc 细雀茶叶", "zh-TW": "Osulloc 細雀茶葉" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "leaf-hadong-ujeon", cat: "leaf", thumb: "images/store/leaf-hadong-ujeon.svg", q: "하동 우전 녹차 잎차",
      title: { ko: "하동 우전 녹차 잎차", en: "Hadong Ujeon green tea", "zh-CN": "河东雨前绿茶", "zh-TW": "河東雨前綠茶" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "leaf-boseong-green", cat: "leaf", thumb: "images/store/leaf-boseong-green.svg", q: "보성 녹차 잎차",
      title: { ko: "보성 녹차 잎차", en: "Boseong green tea leaves", "zh-CN": "宝城绿茶叶", "zh-TW": "寶城綠茶" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "leaf-jeju-volcanic", cat: "leaf", thumb: "images/store/leaf-jeju-volcanic.svg", q: "제주 화산암차 잎차",
      title: { ko: "제주 화산암차 잎차", en: "Jeju volcanic rock tea", "zh-CN": "济州火山岩茶", "zh-TW": "濟州火山岩茶" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "leaf-oriental-beauty", cat: "leaf", thumb: "images/store/leaf-oriental-beauty.svg", q: "동방미인 우롱차 잎차",
      title: { ko: "동방미인 우롱차 잎차", en: "Oriental Beauty oolong", "zh-CN": "东方美人乌龙茶", "zh-TW": "東方美人烏龍茶" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "leaf-dahongpao", cat: "leaf", thumb: "images/store/leaf-dahongpao.svg", q: "무이암차 대홍포 잎차",
      title: { ko: "무이암차 대홍포 잎차", en: "Wuyi Da Hong Pao rock tea", "zh-CN": "武夷岩茶大红袍", "zh-TW": "武夷岩茶大紅袍" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "leaf-puerh-raw", cat: "leaf", thumb: "images/store/leaf-puerh-raw.svg", q: "보이차 생차 병차",
      title: { ko: "보이차 생차 병차", en: "Raw pu-erh cake", "zh-CN": "普洱茶生茶饼", "zh-TW": "普洱茶生茶餅" },
      badge: { ko: "보이차", en: "Pu-erh", "zh-CN": "普洱茶", "zh-TW": "普洱茶" } },
    { id: "leaf-lapsang", cat: "leaf", thumb: "images/store/leaf-lapsang.svg", q: "정산소종 홍차 잎차",
      title: { ko: "정산소종 홍차 잎차", en: "Lapsang Souchong black tea", "zh-CN": "正山小种红茶", "zh-TW": "正山小種紅茶" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "leaf-keemun", cat: "leaf", thumb: "images/store/leaf-keemun.svg", q: "기문 홍차 잎차",
      title: { ko: "기문 홍차 잎차", en: "Keemun black tea", "zh-CN": "祁门红茶", "zh-TW": "祁門紅茶" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "leaf-silver-needle", cat: "leaf", thumb: "images/store/leaf-silver-needle.svg", q: "백호은침 백차 잎차",
      title: { ko: "백호은침 백차 잎차", en: "Silver Needle white tea", "zh-CN": "白毫银针白茶", "zh-TW": "白毫銀針白茶" },
      badge: { ko: "백차", en: "White tea", "zh-CN": "白茶", "zh-TW": "白茶" } },
    { id: "leaf-jasmine", cat: "leaf", thumb: "images/store/leaf-jasmine.svg", q: "자스민차 잎차",
      title: { ko: "자스민차 잎차", en: "Jasmine tea leaves", "zh-CN": "茉莉花茶", "zh-TW": "茉莉花茶" },
      badge: { ko: "꽃차", en: "Scented tea", "zh-CN": "花茶", "zh-TW": "花茶" } },
    { id: "leaf-chrysanthemum", cat: "leaf", thumb: "images/store/leaf-chrysanthemum.svg", q: "국화차 잎차",
      title: { ko: "국화차 잎차", en: "Chrysanthemum tea", "zh-CN": "菊花茶", "zh-TW": "菊花茶" },
      badge: { ko: "꽃차", en: "Flower tea", "zh-CN": "花茶", "zh-TW": "花茶" } },
    { id: "ware-zisha-pot", cat: "teaware", thumb: "images/store/ware-zisha-pot.svg", q: "이싱 자사호 다관",
      title: { ko: "이싱 자사호 다관", en: "Yixing zisha teapot", "zh-CN": "宜兴紫砂壶", "zh-TW": "宜興紫砂壺" },
      badge: { ko: "다관", en: "Teapot", "zh-CN": "茶壶", "zh-TW": "茶壺" } },
    { id: "ware-porcelain-pot", cat: "teaware", thumb: "images/store/ware-porcelain-pot.svg", q: "경덕진 백자 다관",
      title: { ko: "경덕진 백자 다관", en: "Jingdezhen porcelain teapot", "zh-CN": "景德镇白瓷茶壶", "zh-TW": "景德鎮白瓷茶壺" },
      badge: { ko: "다관", en: "Teapot", "zh-CN": "茶壶", "zh-TW": "茶壺" } },
    { id: "ware-glass-pot", cat: "teaware", thumb: "images/store/ware-glass-pot.svg", q: "내열유리 다관 티포트",
      title: { ko: "내열유리 다관 티포트", en: "Heat-resistant glass teapot", "zh-CN": "耐热玻璃茶壶", "zh-TW": "耐熱玻璃茶壺" },
      badge: { ko: "다관", en: "Teapot", "zh-CN": "茶壶", "zh-TW": "茶壺" } },
    { id: "ware-ceramic-set", cat: "teaware", thumb: "images/store/ware-ceramic-set.svg", q: "도자기 다관 다기 세트",
      title: { ko: "도자기 다관 다기 세트", en: "Ceramic teapot tea set", "zh-CN": "陶瓷茶具套装", "zh-TW": "陶瓷茶具套裝" },
      badge: { ko: "다기세트", en: "Tea set", "zh-CN": "茶具套装", "zh-TW": "茶具套裝" } },
    { id: "ware-gaiwan", cat: "teaware", thumb: "images/store/ware-gaiwan.svg", q: "개완 다구",
      title: { ko: "개완 다구", en: "Gaiwan tea bowl", "zh-CN": "盖碗", "zh-TW": "蓋碗" },
      badge: { ko: "개완", en: "Gaiwan", "zh-CN": "盖碗", "zh-TW": "蓋碗" } },
    { id: "ware-faircup", cat: "teaware", thumb: "images/store/ware-faircup.svg", q: "숙우 공도배",
      title: { ko: "숙우 공도배", en: "Fair cup (gong dao bei)", "zh-CN": "公道杯", "zh-TW": "公道杯" },
      badge: { ko: "숙우", en: "Fair cup", "zh-CN": "公道杯", "zh-TW": "公道杯" } },
    { id: "ware-cups", cat: "teaware", thumb: "images/store/ware-cups.svg", q: "찻잔 세트",
      title: { ko: "찻잔 세트", en: "Tea cup set", "zh-CN": "茶杯套装", "zh-TW": "茶杯套裝" },
      badge: { ko: "찻잔", en: "Tea cups", "zh-CN": "茶杯", "zh-TW": "茶杯" } },
    { id: "ware-infuser", cat: "teaware", thumb: "images/store/ware-infuser.svg", q: "차거름망 티인퓨저",
      title: { ko: "차거름망 티인퓨저", en: "Tea infuser strainer", "zh-CN": "滤茶器", "zh-TW": "濾茶器" },
      badge: { ko: "거름망", en: "Infuser", "zh-CN": "滤茶器", "zh-TW": "濾茶器" } },
    { id: "ware-tea-tray", cat: "teaware", thumb: "images/store/ware-tea-tray.svg", q: "차판 다반",
      title: { ko: "차판 다반", en: "Tea tray", "zh-CN": "茶盘", "zh-TW": "茶盤" },
      badge: { ko: "차판", en: "Tea tray", "zh-CN": "茶盘", "zh-TW": "茶盤" } },
    { id: "ware-caddy", cat: "teaware", thumb: "images/store/ware-caddy.svg", q: "차통 찻잎 보관통",
      title: { ko: "차통 찻잎 보관통", en: "Tea caddy canister", "zh-CN": "茶叶罐", "zh-TW": "茶葉罐" },
      badge: { ko: "차통", en: "Tea caddy", "zh-CN": "茶叶罐", "zh-TW": "茶葉罐" } },
    { id: "ware-puerh-knife", cat: "teaware", thumb: "images/store/ware-puerh-knife.svg", q: "보이차칼 차칼",
      title: { ko: "보이차칼 차칼", en: "Pu-erh tea knife", "zh-CN": "普洱茶刀", "zh-TW": "普洱茶刀" },
      badge: { ko: "차칼", en: "Tea knife", "zh-CN": "茶刀", "zh-TW": "茶刀" } },
    { id: "ware-scale", cat: "teaware", thumb: "images/store/ware-scale.svg", q: "차 저울 0.1g",
      title: { ko: "차 저울 0.1g", en: "Tea scale 0.1 g", "zh-CN": "茶叶秤", "zh-TW": "茶葉秤" },
      badge: { ko: "저울", en: "Scale", "zh-CN": "茶秤", "zh-TW": "茶秤" } },
    { id: "ware-travel-set", cat: "teaware", thumb: "images/store/ware-travel-set.svg", q: "휴대용 다도세트",
      title: { ko: "휴대용 다도세트", en: "Portable travel tea set", "zh-CN": "便携茶具套装", "zh-TW": "便攜茶具套裝" },
      badge: { ko: "다기세트", en: "Tea set", "zh-CN": "茶具套装", "zh-TW": "茶具套裝" } },
    { id: "ware-mug-infuser", cat: "teaware", thumb: "images/store/ware-mug-infuser.svg", q: "거름망 티머그",
      title: { ko: "거름망 티머그", en: "Tea mug with infuser", "zh-CN": "带滤网茶杯", "zh-TW": "帶濾網茶杯" },
      badge: { ko: "티머그", en: "Tea mug", "zh-CN": "茶杯", "zh-TW": "茶杯" } },
    { id: "ware-steel-teapot", cat: "teaware", thumb: "images/store/ware-steel-teapot.svg", q: "스테인리스 티팟",
      title: { ko: "스테인리스 티팟", en: "Stainless steel teapot", "zh-CN": "不锈钢茶壶", "zh-TW": "不鏽鋼茶壺" },
      badge: { ko: "티팟", en: "Teapot", "zh-CN": "茶壶", "zh-TW": "茶壺" } },
    { id: "ware-castiron-teapot", cat: "teaware", thumb: "images/store/ware-castiron-teapot.svg", q: "주철 티팟 테츠빈",
      title: { ko: "주철 티팟 테츠빈", en: "Cast iron tetsubin teapot", "zh-CN": "铸铁壶", "zh-TW": "鑄鐵壺" },
      badge: { ko: "티팟", en: "Teapot", "zh-CN": "茶壶", "zh-TW": "茶壺" } },
    { id: "ware-ceramic-teapot", cat: "teaware", thumb: "images/store/ware-ceramic-teapot.svg", q: "도자기 티팟",
      title: { ko: "도자기 티팟", en: "Ceramic teapot", "zh-CN": "陶瓷茶壶", "zh-TW": "陶瓷茶壺" },
      badge: { ko: "티팟", en: "Teapot", "zh-CN": "茶壶", "zh-TW": "茶壺" } },
    { id: "ware-electric-kettle", cat: "teaware", thumb: "images/store/ware-electric-kettle.svg", q: "전기 티포트 온도조절",
      title: { ko: "온도조절 전기 티포트", en: "Temperature-control electric kettle", "zh-CN": "调温电热水壶", "zh-TW": "調溫電熱水壺" },
      badge: { ko: "티포트", en: "Kettle", "zh-CN": "电水壶", "zh-TW": "電水壺" } },
    { id: "ware-porcelain-gaiwan", cat: "teaware", thumb: "images/store/ware-porcelain-gaiwan.svg", q: "백자 개완",
      title: { ko: "백자 개완", en: "White porcelain gaiwan", "zh-CN": "白瓷盖碗", "zh-TW": "白瓷蓋碗" },
      badge: { ko: "개완", en: "Gaiwan", "zh-CN": "盖碗", "zh-TW": "蓋碗" } },
    { id: "ware-glass-gaiwan", cat: "teaware", thumb: "images/store/ware-glass-gaiwan.svg", q: "유리 개완",
      title: { ko: "유리 개완", en: "Glass gaiwan", "zh-CN": "玻璃盖碗", "zh-TW": "玻璃蓋碗" },
      badge: { ko: "개완", en: "Gaiwan", "zh-CN": "盖碗", "zh-TW": "蓋碗" } },
    { id: "ware-chawan", cat: "teaware", thumb: "images/store/ware-chawan.svg", q: "다완 말차완",
      title: { ko: "다완 말차완", en: "Matcha bowl (chawan)", "zh-CN": "抹茶碗", "zh-TW": "抹茶碗" },
      badge: { ko: "다완", en: "Tea bowl", "zh-CN": "茶碗", "zh-TW": "茶碗" } },
    { id: "ware-chasen", cat: "teaware", thumb: "images/store/ware-chasen.svg", q: "차선 격불 말차",
      title: { ko: "차선 격불", en: "Matcha whisk (chasen)", "zh-CN": "茶筅", "zh-TW": "茶筅" },
      badge: { ko: "차선", en: "Whisk", "zh-CN": "茶筅", "zh-TW": "茶筅" } },
    { id: "ware-chasen-stand", cat: "teaware", thumb: "images/store/ware-chasen-stand.svg", q: "차선 받침 쿠세나오시",
      title: { ko: "차선 받침", en: "Whisk stand (kusenaoshi)", "zh-CN": "茶筅架", "zh-TW": "茶筅架" },
      badge: { ko: "차선", en: "Whisk stand", "zh-CN": "茶筅架", "zh-TW": "茶筅架" } },
    { id: "ware-matcha-sifter", cat: "teaware", thumb: "images/store/ware-matcha-sifter.svg", q: "말차 체 거름망",
      title: { ko: "말차 체", en: "Matcha sifter", "zh-CN": "抹茶筛", "zh-TW": "抹茶篩" },
      badge: { ko: "말차도구", en: "Matcha tool", "zh-CN": "抹茶工具", "zh-TW": "抹茶工具" } },
    { id: "ware-chashaku", cat: "teaware", thumb: "images/store/ware-chashaku.svg", q: "차시 말차 스푼",
      title: { ko: "차시 말차 스푼", en: "Matcha scoop (chashaku)", "zh-CN": "茶匙", "zh-TW": "茶匙" },
      badge: { ko: "차시", en: "Tea scoop", "zh-CN": "茶匙", "zh-TW": "茶匙" } },
    { id: "ware-saucer", cat: "teaware", thumb: "images/store/ware-saucer.svg", q: "차탁 찻잔 받침",
      title: { ko: "차탁 찻잔 받침", en: "Tea cup saucer stand", "zh-CN": "茶托", "zh-TW": "茶托" },
      badge: { ko: "차탁", en: "Saucer", "zh-CN": "茶托", "zh-TW": "茶托" } },
    { id: "ware-glass-faircup", cat: "teaware", thumb: "images/store/ware-glass-faircup.svg", q: "유리 숙우 공도배",
      title: { ko: "유리 숙우", en: "Glass fair cup", "zh-CN": "玻璃公道杯", "zh-TW": "玻璃公道杯" },
      badge: { ko: "숙우", en: "Fair cup", "zh-CN": "公道杯", "zh-TW": "公道杯" } },
    { id: "ware-tea-warmer", cat: "teaware", thumb: "images/store/ware-tea-warmer.svg", q: "티워머 찻주전자 워머",
      title: { ko: "티워머", en: "Tea warmer", "zh-CN": "茶壶保温座", "zh-TW": "茶壺保溫座" },
      badge: { ko: "티워머", en: "Tea warmer", "zh-CN": "保温座", "zh-TW": "保溫座" } },
    { id: "ware-thermometer", cat: "teaware", thumb: "images/store/ware-thermometer.svg", q: "차 온도계 수온계",
      title: { ko: "차 온도계", en: "Tea thermometer", "zh-CN": "茶水温度计", "zh-TW": "茶水溫度計" },
      badge: { ko: "온도계", en: "Thermometer", "zh-CN": "温度计", "zh-TW": "溫度計" } },
    { id: "ware-tea-timer", cat: "teaware", thumb: "images/store/ware-tea-timer.svg", q: "차 타이머 우림 타이머",
      title: { ko: "우림 타이머", en: "Tea steeping timer", "zh-CN": "泡茶计时器", "zh-TW": "泡茶計時器" },
      badge: { ko: "타이머", en: "Timer", "zh-CN": "计时器", "zh-TW": "計時器" } },
    { id: "ware-coldbrew-bottle", cat: "teaware", thumb: "images/store/ware-coldbrew-bottle.svg", q: "냉침 보틀 차",
      title: { ko: "냉침 보틀", en: "Cold-brew tea bottle", "zh-CN": "冷泡茶瓶", "zh-TW": "冷泡茶瓶" },
      badge: { ko: "냉침", en: "Cold brew", "zh-CN": "冷泡", "zh-TW": "冷泡" } },
    { id: "ware-infuser-tumbler", cat: "teaware", thumb: "images/store/ware-infuser-tumbler.svg", q: "인퓨저 텀블러 차",
      title: { ko: "인퓨저 텀블러", en: "Infuser tumbler", "zh-CN": "带滤网保温杯", "zh-TW": "帶濾網保溫杯" },
      badge: { ko: "텀블러", en: "Tumbler", "zh-CN": "保温杯", "zh-TW": "保溫杯" } },
    { id: "bag-green-bulk", cat: "bag", thumb: "images/store/bag-green-bulk.svg", q: "녹차 티백 대용량",
      title: { ko: "녹차 티백 대용량", en: "Green tea bags, large pack", "zh-CN": "绿茶茶包大包装", "zh-TW": "綠茶茶包大包裝" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-black", cat: "bag", thumb: "images/store/bag-black.svg", q: "홍차 티백",
      title: { ko: "홍차 티백", en: "Black tea bags", "zh-CN": "红茶茶包", "zh-TW": "紅茶茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-chamomile", cat: "bag", thumb: "images/store/bag-chamomile.svg", q: "캐모마일 티백",
      title: { ko: "캐모마일 티백", en: "Chamomile tea bags", "zh-CN": "洋甘菊茶包", "zh-TW": "洋甘菊茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-peppermint", cat: "bag", thumb: "images/store/bag-peppermint.svg", q: "페퍼민트 티백",
      title: { ko: "페퍼민트 티백", en: "Peppermint tea bags", "zh-CN": "薄荷茶包", "zh-TW": "薄荷茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-rooibos", cat: "bag", thumb: "images/store/bag-rooibos.svg", q: "루이보스 티백",
      title: { ko: "루이보스 티백", en: "Rooibos tea bags", "zh-CN": "路易波士茶包", "zh-TW": "路易波士茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-hibiscus", cat: "bag", thumb: "images/store/bag-hibiscus.svg", q: "히비스커스 티백",
      title: { ko: "히비스커스 티백", en: "Hibiscus tea bags", "zh-CN": "洛神花茶包", "zh-TW": "洛神花茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-puerh", cat: "bag", thumb: "images/store/bag-puerh.svg", q: "보이차 티백",
      title: { ko: "보이차 티백", en: "Pu-erh tea bags", "zh-CN": "普洱茶茶包", "zh-TW": "普洱茶茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-oolong", cat: "bag", thumb: "images/store/bag-oolong.svg", q: "우롱차 티백",
      title: { ko: "우롱차 티백", en: "Oolong tea bags", "zh-CN": "乌龙茶茶包", "zh-TW": "烏龍茶茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-buckwheat", cat: "bag", thumb: "images/store/bag-buckwheat.svg", q: "메밀차 티백",
      title: { ko: "메밀차 티백", en: "Buckwheat tea bags", "zh-CN": "荞麦茶包", "zh-TW": "蕎麥茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "bag-solomon", cat: "bag", thumb: "images/store/bag-solomon.svg", q: "둥굴레차 티백",
      title: { ko: "둥굴레차 티백", en: "Solomon's seal tea bags", "zh-CN": "玉竹茶包", "zh-TW": "玉竹茶包" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-leaf-ceylon", cat: "leaf", thumb: "images/store/aman-leaf-ceylon.svg", q: "아만프리미엄티 실론티 1kg",
      title: { ko: "아만프리미엄티 실론티 잎차 1kg·500g", en: "Aman Premium Ceylon loose leaf 1kg/500g", "zh-CN": "Aman Premium 锡兰红茶散茶 1kg/500g", "zh-TW": "Aman Premium 錫蘭紅茶散茶 1kg/500g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-earlgrey", cat: "leaf", thumb: "images/store/aman-leaf-earlgrey.svg", q: "아만프리미엄티 얼그레이 1kg",
      title: { ko: "아만프리미엄티 얼그레이 잎차 1kg", en: "Aman Premium Earl Grey loose leaf 1kg", "zh-CN": "Aman Premium 伯爵茶散茶 1kg", "zh-TW": "Aman Premium 伯爵茶散茶 1kg" },
      badge: { ko: "가향차", en: "Blended", "zh-CN": "调味茶", "zh-TW": "調味茶" } },
    { id: "aman-leaf-english-breakfast", cat: "leaf", thumb: "images/store/aman-leaf-english-breakfast.svg", q: "아만프리미엄티 잉글리쉬 블랙퍼스트 1kg",
      title: { ko: "아만프리미엄티 잉글리쉬 블랙퍼스트 잎차 1kg", en: "Aman Premium English Breakfast loose leaf 1kg", "zh-CN": "Aman Premium 英式早餐茶散茶 1kg", "zh-TW": "Aman Premium 英式早餐茶散茶 1kg" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-uva", cat: "leaf", thumb: "images/store/aman-leaf-uva.svg", q: "아만프리미엄티 우바 하이랜드 BOP 1kg",
      title: { ko: "아만프리미엄티 우바 하이랜드 BOP 잎차 1kg", en: "Aman Premium Uva Highland BOP loose leaf 1kg", "zh-CN": "Aman Premium 乌瓦高地 BOP 散茶 1kg", "zh-TW": "Aman Premium 烏瓦高地 BOP 散茶 1kg" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-assam-ctc-bp", cat: "leaf", thumb: "images/store/aman-leaf-assam-ctc-bp.svg", q: "아만프리미엄티 아쌈 CTC BP 1kg",
      title: { ko: "아만프리미엄티 아쌈 CTC BP 잎차 1kg", en: "Aman Premium Assam CTC BP loose leaf 1kg", "zh-CN": "Aman Premium 阿萨姆 CTC BP 散茶 1kg", "zh-TW": "Aman Premium 阿薩姆 CTC BP 散茶 1kg" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-assam-ctc-bopsm", cat: "leaf", thumb: "images/store/aman-leaf-assam-ctc-bopsm.svg", q: "아만프리미엄티 아쌈 CTC BOPSM 1kg",
      title: { ko: "아만프리미엄티 아쌈 CTC BOPSM 잎차 1kg·500g", en: "Aman Premium Assam CTC BOPSM loose leaf 1kg/500g", "zh-CN": "Aman Premium 阿萨姆 CTC BOPSM 散茶 1kg/500g", "zh-TW": "Aman Premium 阿薩姆 CTC BOPSM 散茶 1kg/500g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-assam-orthodox", cat: "leaf", thumb: "images/store/aman-leaf-assam-orthodox.svg", q: "아만프리미엄티 아쌈 오서독스 잎차",
      title: { ko: "아만프리미엄티 아쌈 오서독스 잎차 1kg", en: "Aman Premium Assam Orthodox loose leaf 1kg", "zh-CN": "Aman Premium 阿萨姆传统工艺散茶 1kg", "zh-TW": "Aman Premium 阿薩姆傳統工藝散茶 1kg" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-keemun", cat: "leaf", thumb: "images/store/aman-leaf-keemun.svg", q: "아만프리미엄티 기문홍차 500g",
      title: { ko: "아만프리미엄티 기문홍차 잎차 500g", en: "Aman Premium Keemun loose leaf 500g", "zh-CN": "Aman Premium 祁门红茶散茶 500g", "zh-TW": "Aman Premium 祁門紅茶散茶 500g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-nilgiri", cat: "leaf", thumb: "images/store/aman-leaf-nilgiri.svg", q: "아만프리미엄티 닐기리 GFBOP 1kg",
      title: { ko: "아만프리미엄티 닐기리 GFBOP 잎차 1kg", en: "Aman Premium Nilgiri GFBOP loose leaf 1kg", "zh-CN": "Aman Premium 尼尔吉里 GFBOP 散茶 1kg", "zh-TW": "Aman Premium 尼爾吉里 GFBOP 散茶 1kg" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-puerh", cat: "leaf", thumb: "images/store/aman-leaf-puerh.svg", q: "아만프리미엄티 보이차 1kg",
      title: { ko: "아만프리미엄티 보이차 잎차 1kg·500g", en: "Aman Premium pu-erh loose leaf 1kg/500g", "zh-CN": "Aman Premium 普洱茶散茶 1kg/500g", "zh-TW": "Aman Premium 普洱茶散茶 1kg/500g" },
      badge: { ko: "보이차", en: "Pu-erh", "zh-CN": "普洱茶", "zh-TW": "普洱茶" } },
    { id: "aman-leaf-oolong", cat: "leaf", thumb: "images/store/aman-leaf-oolong.svg", q: "아만프리미엄티 우롱차 500g",
      title: { ko: "아만프리미엄티 우롱차 잎차 500g", en: "Aman Premium oolong loose leaf 500g", "zh-CN": "Aman Premium 乌龙茶散茶 500g", "zh-TW": "Aman Premium 烏龍茶散茶 500g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-leaf-jasmine", cat: "leaf", thumb: "images/store/aman-leaf-jasmine.svg", q: "아만프리미엄티 자스민 500g",
      title: { ko: "아만프리미엄티 자스민 잎차 500g", en: "Aman Premium jasmine loose leaf 500g", "zh-CN": "Aman Premium 茉莉花茶散茶 500g", "zh-TW": "Aman Premium 茉莉花茶散茶 500g" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "aman-leaf-blacktea-espresso", cat: "leaf", thumb: "images/store/aman-leaf-blacktea-espresso.svg", q: "아만프리미엄티 블랙티에스프레소 500g",
      title: { ko: "아만프리미엄티 블랙티에스프레소 잎차 500g", en: "Aman Premium Black Tea Espresso loose leaf 500g", "zh-CN": "Aman Premium 红茶浓缩散茶 500g", "zh-TW": "Aman Premium 紅茶濃縮散茶 500g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-leaf-peppermint", cat: "leaf", thumb: "images/store/aman-leaf-peppermint.svg", q: "아만프리미엄티 페퍼민트 1kg",
      title: { ko: "아만프리미엄티 페퍼민트 잎차 1kg·500g", en: "Aman Premium peppermint leaves 1kg/500g", "zh-CN": "Aman Premium 薄荷叶 1kg/500g", "zh-TW": "Aman Premium 薄荷葉 1kg/500g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "aman-leaf-spearmint", cat: "leaf", thumb: "images/store/aman-leaf-spearmint.svg", q: "아만프리미엄티 스피아민트 500g",
      title: { ko: "아만프리미엄티 스피아민트 잎차 500g", en: "Aman Premium spearmint leaves 500g", "zh-CN": "Aman Premium 留兰香叶 500g", "zh-TW": "Aman Premium 綠薄荷葉 500g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "aman-leaf-chamomile", cat: "leaf", thumb: "images/store/aman-leaf-chamomile.svg", q: "아만프리미엄티 캐모마일 1kg",
      title: { ko: "아만프리미엄티 캐모마일 잎차 1kg", en: "Aman Premium chamomile flowers 1kg", "zh-CN": "Aman Premium 洋甘菊 1kg", "zh-TW": "Aman Premium 洋甘菊 1kg" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "aman-leaf-rooibos", cat: "leaf", thumb: "images/store/aman-leaf-rooibos.svg", q: "아만프리미엄티 루이보스 1kg",
      title: { ko: "아만프리미엄티 루이보스 잎차 1kg·500g", en: "Aman Premium rooibos loose leaf 1kg/500g", "zh-CN": "Aman Premium 路易波士散茶 1kg/500g", "zh-TW": "Aman Premium 路易波士散茶 1kg/500g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "aman-bag-white", cat: "bag", thumb: "images/store/aman-bag-white.svg", q: "아만프리미엄티 백차 티백 100개입",
      title: { ko: "아만프리미엄티 백차 티백 50·100개입", en: "Aman Premium white tea bags, 50/100 ct", "zh-CN": "Aman Premium 白茶茶包 50/100入", "zh-TW": "Aman Premium 白茶茶包 50/100入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-earlgrey", cat: "bag", thumb: "images/store/aman-bag-earlgrey.svg", q: "아만프리미엄티 얼그레이 티백 100개입",
      title: { ko: "아만프리미엄티 얼그레이 티백 100개입", en: "Aman Premium Earl Grey tea bags, 100 ct", "zh-CN": "Aman Premium 伯爵茶包 100入", "zh-TW": "Aman Premium 伯爵茶包 100入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-english-breakfast", cat: "bag", thumb: "images/store/aman-bag-english-breakfast.svg", q: "아만프리미엄티 잉글리시 블랙퍼스트 티백 50개입",
      title: { ko: "아만프리미엄티 잉글리시 블랙퍼스트 티백 50개입", en: "Aman Premium English Breakfast tea bags, 50 ct", "zh-CN": "Aman Premium 英式早餐茶包 50入", "zh-TW": "Aman Premium 英式早餐茶包 50入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-uva", cat: "bag", thumb: "images/store/aman-bag-uva.svg", q: "아만프리미엄티 우바 BOP 티백 100개입",
      title: { ko: "아만프리미엄티 우바 BOP 티백 100개입", en: "Aman Premium Uva BOP tea bags, 100 ct", "zh-CN": "Aman Premium 乌瓦 BOP 茶包 100入", "zh-TW": "Aman Premium 烏瓦 BOP 茶包 100入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-oolong", cat: "bag", thumb: "images/store/aman-bag-oolong.svg", q: "아만프리미엄티 우롱차 티백 철관음 100개입",
      title: { ko: "아만프리미엄티 우롱차(철관음) 티백 100개입", en: "Aman Premium Tieguanyin oolong tea bags, 100 ct", "zh-CN": "Aman Premium 铁观音乌龙茶包 100入", "zh-TW": "Aman Premium 鐵觀音烏龍茶包 100入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-chamomile", cat: "bag", thumb: "images/store/aman-bag-chamomile.svg", q: "아만프리미엄티 캐모마일 티백 100개입",
      title: { ko: "아만프리미엄티 캐모마일 티백 100개입", en: "Aman Premium chamomile tea bags, 100 ct", "zh-CN": "Aman Premium 洋甘菊茶包 100入", "zh-TW": "Aman Premium 洋甘菊茶包 100入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-peppermint", cat: "bag", thumb: "images/store/aman-bag-peppermint.svg", q: "아만프리미엄티 페퍼민트 티백 50개입",
      title: { ko: "아만프리미엄티 페퍼민트 티백 50개입", en: "Aman Premium peppermint tea bags, 50 ct", "zh-CN": "Aman Premium 薄荷茶包 50入", "zh-TW": "Aman Premium 薄荷茶包 50入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-spearmint", cat: "bag", thumb: "images/store/aman-bag-spearmint.svg", q: "아만프리미엄티 스피아민트 티백 100개입",
      title: { ko: "아만프리미엄티 스피아민트 티백 50·100개입", en: "Aman Premium spearmint tea bags, 50/100 ct", "zh-CN": "Aman Premium 留兰香茶包 50/100入", "zh-TW": "Aman Premium 綠薄荷茶包 50/100入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-rooibos", cat: "bag", thumb: "images/store/aman-bag-rooibos.svg", q: "아만프리미엄티 루이보스 티백 100개입",
      title: { ko: "아만프리미엄티 루이보스 티백 50·100개입", en: "Aman Premium rooibos tea bags, 50/100 ct", "zh-CN": "Aman Premium 路易波士茶包 50/100入", "zh-TW": "Aman Premium 路易波士茶包 50/100入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-bag-honeybush", cat: "bag", thumb: "images/store/aman-bag-honeybush.svg", q: "아만프리미엄티 허니부쉬 티백 50개입",
      title: { ko: "아만프리미엄티 허니부쉬 티백 50개입", en: "Aman Premium honeybush tea bags, 50 ct", "zh-CN": "Aman Premium 蜜树茶包 50入", "zh-TW": "Aman Premium 蜜樹茶包 50入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "aman-small-darjeeling-1st", cat: "leaf", thumb: "images/store/aman-small-darjeeling-1st.svg", q: "아만프리미엄티 다즐링 퍼스트 플러시 Seeyok SFTGFOP1 40g",
      title: { ko: "아만프리미엄티 다즐링 퍼스트 플러시 Seeyok SFTGFOP1 40g 잎차", en: "Aman Premium Darjeeling First Flush Seeyok SFTGFOP1 40g", "zh-CN": "Aman Premium 大吉岭春摘 Seeyok SFTGFOP1 40g", "zh-TW": "Aman Premium 大吉嶺春摘 Seeyok SFTGFOP1 40g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-small-darjeeling-2nd", cat: "leaf", thumb: "images/store/aman-small-darjeeling-2nd.svg", q: "아만프리미엄티 다즐링 세컨드 플러시 50g",
      title: { ko: "아만프리미엄티 다즐링 세컨드 플러시 50g 잎차", en: "Aman Premium Darjeeling Second Flush 50g", "zh-CN": "Aman Premium 大吉岭夏摘 50g", "zh-TW": "Aman Premium 大吉嶺夏摘 50g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-small-dimbula", cat: "leaf", thumb: "images/store/aman-small-dimbula.svg", q: "아만프리미엄티 딤불라 100g",
      title: { ko: "아만프리미엄티 딤불라 100g 잎차", en: "Aman Premium Dimbula 100g", "zh-CN": "Aman Premium 汀布拉 100g", "zh-TW": "Aman Premium 汀布拉 100g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-small-silver-needle", cat: "leaf", thumb: "images/store/aman-small-silver-needle.svg", q: "아만프리미엄티 백호은침 30g",
      title: { ko: "아만프리미엄티 백호은침 30g 잎차", en: "Aman Premium Silver Needle white tea 30g", "zh-CN": "Aman Premium 白毫银针 30g", "zh-TW": "Aman Premium 白毫銀針 30g" },
      badge: { ko: "백차", en: "White tea", "zh-CN": "白茶", "zh-TW": "白茶" } },
    { id: "aman-small-bai-mudan", cat: "leaf", thumb: "images/store/aman-small-bai-mudan.svg", q: "아만프리미엄티 백모단 30g",
      title: { ko: "아만프리미엄티 백모단 30g 잎차", en: "Aman Premium Bai Mudan white tea 30g", "zh-CN": "Aman Premium 白牡丹 30g", "zh-TW": "Aman Premium 白牡丹 30g" },
      badge: { ko: "백차", en: "White tea", "zh-CN": "白茶", "zh-TW": "白茶" } },
    { id: "aman-small-gongmei", cat: "leaf", thumb: "images/store/aman-small-gongmei.svg", q: "아만프리미엄티 공미 30g",
      title: { ko: "아만프리미엄티 공미 30g 잎차", en: "Aman Premium Gongmei white tea 30g", "zh-CN": "Aman Premium 贡眉 30g", "zh-TW": "Aman Premium 貢眉 30g" },
      badge: { ko: "백차", en: "White tea", "zh-CN": "白茶", "zh-TW": "白茶" } },
    { id: "aman-small-moonlight-white", cat: "leaf", thumb: "images/store/aman-small-moonlight-white.svg", q: "아만프리미엄티 월광백 30g",
      title: { ko: "아만프리미엄티 월광백 30g 잎차", en: "Aman Premium Moonlight White tea 30g", "zh-CN": "Aman Premium 月光白 30g", "zh-TW": "Aman Premium 月光白 30g" },
      badge: { ko: "백차", en: "White tea", "zh-CN": "白茶", "zh-TW": "白茶" } },
    { id: "aman-small-anji-white", cat: "leaf", thumb: "images/store/aman-small-anji-white.svg", q: "아만프리미엄티 안길백차 30g",
      title: { ko: "아만프리미엄티 안길백차 30g 잎차", en: "Aman Premium Anji white tea 30g", "zh-CN": "Aman Premium 安吉白茶 30g", "zh-TW": "Aman Premium 安吉白茶 30g" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "aman-small-huoshan-huangda", cat: "leaf", thumb: "images/store/aman-small-huoshan-huangda.svg", q: "아만프리미엄티 곽산황대차 40g",
      title: { ko: "아만프리미엄티 곽산황대차 40g 잎차", en: "Aman Premium Huoshan Huangda yellow tea 40g", "zh-CN": "Aman Premium 霍山黄大茶 40g", "zh-TW": "Aman Premium 霍山黃大茶 40g" },
      badge: { ko: "황차", en: "Yellow tea", "zh-CN": "黄茶", "zh-TW": "黃茶" } },
    { id: "aman-small-dongting-biluochun", cat: "leaf", thumb: "images/store/aman-small-dongting-biluochun.svg", q: "아만프리미엄티 동정벽라춘 50g",
      title: { ko: "아만프리미엄티 동정벽라춘 50g 잎차", en: "Aman Premium Dongting Biluochun 50g", "zh-CN": "Aman Premium 洞庭碧螺春 50g", "zh-TW": "Aman Premium 洞庭碧螺春 50g" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "aman-small-da-hong-pao", cat: "leaf", thumb: "images/store/aman-small-da-hong-pao.svg", q: "아만프리미엄티 대홍포 30g",
      title: { ko: "아만프리미엄티 대홍포 30g 잎차", en: "Aman Premium Da Hong Pao oolong 30g", "zh-CN": "Aman Premium 大红袍 30g", "zh-TW": "Aman Premium 大紅袍 30g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-small-fenghuang-milan", cat: "leaf", thumb: "images/store/aman-small-fenghuang-milan.svg", q: "아만프리미엄티 봉황단총 밀란향 30g",
      title: { ko: "아만프리미엄티 봉황단총 밀란향 30g 잎차", en: "Aman Premium Fenghuang Dancong Milan Xiang 30g", "zh-CN": "Aman Premium 凤凰单丛蜜兰香 30g", "zh-TW": "Aman Premium 鳳凰單叢蜜蘭香 30g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-small-anxi-tieguanyin", cat: "leaf", thumb: "images/store/aman-small-anxi-tieguanyin.svg", q: "아만프리미엄티 특급 안계철관음 40g",
      title: { ko: "아만프리미엄티 특급 안계철관음 40g 잎차", en: "Aman Premium Premium Anxi Tieguanyin 40g", "zh-CN": "Aman Premium 特级安溪铁观音 40g", "zh-TW": "Aman Premium 特級安溪鐵觀音 40g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-small-oriental-beauty", cat: "leaf", thumb: "images/store/aman-small-oriental-beauty.svg", q: "아만프리미엄티 동방미인 40g",
      title: { ko: "아만프리미엄티 동방미인 40g 잎차", en: "Aman Premium Oriental Beauty oolong 40g", "zh-CN": "Aman Premium 东方美人 40g", "zh-TW": "Aman Premium 東方美人 40g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-small-milky-oolong", cat: "leaf", thumb: "images/store/aman-small-milky-oolong.svg", q: "아만프리미엄티 밀키우롱 50g",
      title: { ko: "아만프리미엄티 밀키우롱 50g 잎차", en: "Aman Premium Milky oolong 50g", "zh-CN": "Aman Premium 奶香乌龙 50g", "zh-TW": "Aman Premium 奶香烏龍 50g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-small-yulan-oolong", cat: "leaf", thumb: "images/store/aman-small-yulan-oolong.svg", q: "아만프리미엄티 옥란우롱 50g",
      title: { ko: "아만프리미엄티 옥란우롱 50g 잎차", en: "Aman Premium Yulan oolong 50g", "zh-CN": "Aman Premium 玉兰乌龙 50g", "zh-TW": "Aman Premium 玉蘭烏龍 50g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-small-baiya-qilan", cat: "leaf", thumb: "images/store/aman-small-baiya-qilan.svg", q: "아만프리미엄티 백아기란 50g",
      title: { ko: "아만프리미엄티 백아기란 50g 잎차", en: "Aman Premium Baiya Qilan oolong 50g", "zh-CN": "Aman Premium 白芽奇兰 50g", "zh-TW": "Aman Premium 白芽奇蘭 50g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "aman-small-lapsang", cat: "leaf", thumb: "images/store/aman-small-lapsang.svg", q: "아만프리미엄티 정산소종 송연향 40g",
      title: { ko: "아만프리미엄티 정산소종 송연향 40g 잎차", en: "Aman Premium Lapsang Souchong smoked 40g", "zh-CN": "Aman Premium 正山小种松烟香 40g", "zh-TW": "Aman Premium 正山小種松煙香 40g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "aman-small-peach-oolong", cat: "leaf", thumb: "images/store/aman-small-peach-oolong.svg", q: "아만프리미엄티 피치우롱 50g",
      title: { ko: "아만프리미엄티 피치우롱 50g 잎차", en: "Aman Premium Peach oolong 50g", "zh-CN": "Aman Premium 蜜桃乌龙 50g", "zh-TW": "Aman Premium 蜜桃烏龍 50g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-bag-nyc-breakfast", cat: "bag", thumb: "images/store/tavalon-bag-nyc-breakfast.svg", q: "타바론 NYC 브렉퍼스트 15티백",
      title: { ko: "타바론 NYC 브렉퍼스트 15티백", en: "Tavalon NYC Breakfast, 15 tea bags", "zh-CN": "Tavalon NYC 早餐茶包 15入", "zh-TW": "Tavalon NYC 早餐茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-earl-grey-reserve", cat: "bag", thumb: "images/store/tavalon-bag-earl-grey-reserve.svg", q: "타바론 얼그레이 리저브 15티백",
      title: { ko: "타바론 얼그레이 리저브 15티백", en: "Tavalon Earl Grey Reserve, 15 tea bags", "zh-CN": "Tavalon 伯爵珍藏茶包 15入", "zh-TW": "Tavalon 伯爵珍藏茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-serenity", cat: "bag", thumb: "images/store/tavalon-bag-serenity.svg", q: "타바론 세레니티 15티백",
      title: { ko: "타바론 세레니티 15티백", en: "Tavalon Serenity, 15 tea bags", "zh-CN": "Tavalon 宁静花草茶包 15入", "zh-TW": "Tavalon 寧靜花草茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-cool-mint", cat: "bag", thumb: "images/store/tavalon-bag-cool-mint.svg", q: "타바론 쿨민트 15티백",
      title: { ko: "타바론 쿨민트 15티백", en: "Tavalon Cool Mint, 15 tea bags", "zh-CN": "Tavalon 清凉薄荷茶包 15入", "zh-TW": "Tavalon 清涼薄荷茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-mango-melange", cat: "bag", thumb: "images/store/tavalon-bag-mango-melange.svg", q: "타바론 망고 멜랑 15티백",
      title: { ko: "타바론 망고 멜랑 15티백", en: "Tavalon Mango Melange, 15 tea bags", "zh-CN": "Tavalon 芒果混合茶包 15入", "zh-TW": "Tavalon 芒果混合茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-jasmine-pearl", cat: "bag", thumb: "images/store/tavalon-bag-jasmine-pearl.svg", q: "타바론 자스민 펄 15티백",
      title: { ko: "타바론 자스민 펄 15티백", en: "Tavalon Jasmine Pearl, 15 tea bags", "zh-CN": "Tavalon 茉莉珍珠茶包 15入", "zh-TW": "Tavalon 茉莉珍珠茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-sweet-lemongrass", cat: "bag", thumb: "images/store/tavalon-bag-sweet-lemongrass.svg", q: "타바론 스위트 레몬그라스 15티백",
      title: { ko: "타바론 스위트 레몬그라스 15티백", en: "Tavalon Sweet Lemongrass, 15 tea bags", "zh-CN": "Tavalon 甜柠檬草茶包 15入", "zh-TW": "Tavalon 甜檸檬草茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-rooibos-lemon", cat: "bag", thumb: "images/store/tavalon-bag-rooibos-lemon.svg", q: "타바론 루이보스 레몬 15티백",
      title: { ko: "타바론 루이보스 레몬 15티백", en: "Tavalon Rooibos Lemon, 15 tea bags", "zh-CN": "Tavalon 路易波士柠檬茶包 15入", "zh-TW": "Tavalon 路易波士檸檬茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-milky-oolong", cat: "bag", thumb: "images/store/tavalon-bag-milky-oolong.svg", q: "타바론 밀키 우롱 15티백",
      title: { ko: "타바론 밀키 우롱 15티백", en: "Tavalon Milky Oolong, 15 tea bags", "zh-CN": "Tavalon 奶香乌龙茶包 15入", "zh-TW": "Tavalon 奶香烏龍茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-bag-jade-jasmine", cat: "bag", thumb: "images/store/tavalon-bag-jade-jasmine.svg", q: "타바론 제이드 자스민 15티백",
      title: { ko: "타바론 제이드 자스민 15티백", en: "Tavalon Jade Jasmine, 15 tea bags", "zh-CN": "Tavalon 玉茉莉茶包 15入", "zh-TW": "Tavalon 玉茉莉茶包 15入" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-variety-t12", cat: "bag", thumb: "images/store/tavalon-variety-t12.svg", q: "타바론 버라이어티 T12 선물세트",
      title: { ko: "타바론 버라이어티 T12 선물세트", en: "Tavalon Variety T12 gift set", "zh-CN": "Tavalon 精选 T12 礼盒", "zh-TW": "Tavalon 精選 T12 禮盒" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-variety-t36", cat: "bag", thumb: "images/store/tavalon-variety-t36.svg", q: "타바론 버라이어티 T36 선물세트",
      title: { ko: "타바론 버라이어티 T36 선물세트", en: "Tavalon Variety T36 gift set", "zh-CN": "Tavalon 精选 T36 礼盒", "zh-TW": "Tavalon 精選 T36 禮盒" },
      badge: { ko: "티백", en: "Tea bags", "zh-CN": "茶包", "zh-TW": "茶包" } },
    { id: "tavalon-leaf-nyc-breakfast", cat: "leaf", thumb: "images/store/tavalon-leaf-nyc-breakfast.svg", q: "타바론 NYC 브렉퍼스트 잎차 50g",
      title: { ko: "타바론 NYC 브렉퍼스트 잎차 50g", en: "Tavalon NYC Breakfast loose leaf 50g", "zh-CN": "Tavalon NYC 早餐散茶 50g", "zh-TW": "Tavalon NYC 早餐散茶 50g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-leaf-oriental-beauty", cat: "leaf", thumb: "images/store/tavalon-leaf-oriental-beauty.svg", q: "타바론 동방미인 잎차 35g",
      title: { ko: "타바론 동방미인 잎차 35g", en: "Tavalon Oriental Beauty loose leaf 35g", "zh-CN": "Tavalon 东方美人散茶 35g", "zh-TW": "Tavalon 東方美人散茶 35g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-leaf-milky-oolong", cat: "leaf", thumb: "images/store/tavalon-leaf-milky-oolong.svg", q: "타바론 밀키 우롱 잎차 40g",
      title: { ko: "타바론 밀키 우롱 잎차 40g", en: "Tavalon Milky Oolong loose leaf 40g", "zh-CN": "Tavalon 奶香乌龙散茶 40g", "zh-TW": "Tavalon 奶香烏龍散茶 40g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-leaf-jade-jasmine", cat: "leaf", thumb: "images/store/tavalon-leaf-jade-jasmine.svg", q: "타바론 제이드 자스민 잎차 50g",
      title: { ko: "타바론 제이드 자스민 잎차 50g", en: "Tavalon Jade Jasmine loose leaf 50g", "zh-CN": "Tavalon 玉茉莉散茶 50g", "zh-TW": "Tavalon 玉茉莉散茶 50g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-leaf-serenity", cat: "leaf", thumb: "images/store/tavalon-leaf-serenity.svg", q: "타바론 세레니티 잎차 28g",
      title: { ko: "타바론 세레니티 잎차 28g", en: "Tavalon Serenity loose leaf 28g", "zh-CN": "Tavalon 宁静花草散茶 28g", "zh-TW": "Tavalon 寧靜花草散茶 28g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinm-smoky-lapsang", cat: "leaf", thumb: "images/store/tavalon-tinm-smoky-lapsang.svg", q: "타바론 스모키 랍상소우총 미디움 틴 50g",
      title: { ko: "타바론 스모키 랍상소우총 미디움 틴 50g", en: "Tavalon Smoky Lapsang Souchong medium tin 50g", "zh-CN": "Tavalon 烟熏正山小种中罐 50g", "zh-TW": "Tavalon 煙燻正山小種中罐 50g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinm-great-white", cat: "leaf", thumb: "images/store/tavalon-tinm-great-white.svg", q: "타바론 그레이트 화이트 백차 미디움 틴 20g",
      title: { ko: "타바론 그레이트 화이트 백차 미디움 틴 20g", en: "Tavalon Great White white tea medium tin 20g", "zh-CN": "Tavalon 大白白茶中罐 20g", "zh-TW": "Tavalon 大白白茶中罐 20g" },
      badge: { ko: "백차", en: "White tea", "zh-CN": "白茶", "zh-TW": "白茶" } },
    { id: "tavalon-tinm-rooibos-bilberry", cat: "leaf", thumb: "images/store/tavalon-tinm-rooibos-bilberry.svg", q: "타바론 루이보스 빌베리 미디움 틴 50g",
      title: { ko: "타바론 루이보스 빌베리 미디움 틴 50g", en: "Tavalon Rooibos Bilberry medium tin 50g", "zh-CN": "Tavalon 路易波士越橘中罐 50g", "zh-TW": "Tavalon 路易波士越橘中罐 50g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinm-rooibos-lemonmint", cat: "leaf", thumb: "images/store/tavalon-tinm-rooibos-lemonmint.svg", q: "타바론 루이보스 레몬민트 미디움 틴 60g",
      title: { ko: "타바론 루이보스 레몬민트 미디움 틴 60g", en: "Tavalon Rooibos Lemon Mint medium tin 60g", "zh-CN": "Tavalon 路易波士柠檬薄荷中罐 60g", "zh-TW": "Tavalon 路易波士檸檬薄荷中罐 60g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinm-rooibos-supreme", cat: "leaf", thumb: "images/store/tavalon-tinm-rooibos-supreme.svg", q: "타바론 루이보스 슈프림 미디움 틴 60g",
      title: { ko: "타바론 루이보스 슈프림 미디움 틴 60g", en: "Tavalon Rooibos Supreme medium tin 60g", "zh-CN": "Tavalon 路易波士至尊中罐 60g", "zh-TW": "Tavalon 路易波士至尊中罐 60g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinm-peachy-oolong", cat: "leaf", thumb: "images/store/tavalon-tinm-peachy-oolong.svg", q: "타바론 피치 우롱 미디움 틴 44g",
      title: { ko: "타바론 피치 우롱 미디움 틴 44g", en: "Tavalon Peachy Oolong medium tin 44g", "zh-CN": "Tavalon 蜜桃乌龙中罐 44g", "zh-TW": "Tavalon 蜜桃烏龍中罐 44g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-tinm-earl-grey-reserve", cat: "leaf", thumb: "images/store/tavalon-tinm-earl-grey-reserve.svg", q: "타바론 얼그레이 리저브 미디움 틴 44g",
      title: { ko: "타바론 얼그레이 리저브 미디움 틴 44g", en: "Tavalon Earl Grey Reserve medium tin 44g", "zh-CN": "Tavalon 伯爵珍藏中罐 44g", "zh-TW": "Tavalon 伯爵珍藏中罐 44g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinm-crimson-punch", cat: "leaf", thumb: "images/store/tavalon-tinm-crimson-punch.svg", q: "타바론 크림슨 펀치 미디움 틴 60g",
      title: { ko: "타바론 크림슨 펀치 미디움 틴 60g", en: "Tavalon Crimson Punch medium tin 60g", "zh-CN": "Tavalon 绯红潘趣中罐 60g", "zh-TW": "Tavalon 緋紅潘趣中罐 60g" },
      badge: { ko: "과일차", en: "Fruit tea", "zh-CN": "果茶", "zh-TW": "果茶" } },
    { id: "tavalon-tinm-darjeeling", cat: "leaf", thumb: "images/store/tavalon-tinm-darjeeling.svg", q: "타바론 다즐링 미디움 틴 50g",
      title: { ko: "타바론 다즐링 미디움 틴 50g", en: "Tavalon Darjeeling medium tin 50g", "zh-CN": "Tavalon 大吉岭中罐 50g", "zh-TW": "Tavalon 大吉嶺中罐 50g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-rooibos-bilberry", cat: "leaf", thumb: "images/store/tavalon-tinl-rooibos-bilberry.svg", q: "타바론 루이보스 빌베리 라지 틴 160g",
      title: { ko: "타바론 루이보스 빌베리 라지 틴 160g", en: "Tavalon Rooibos Bilberry large tin 160g", "zh-CN": "Tavalon 路易波士越橘大罐 160g", "zh-TW": "Tavalon 路易波士越橘大罐 160g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinl-rooibos-supreme", cat: "leaf", thumb: "images/store/tavalon-tinl-rooibos-supreme.svg", q: "타바론 루이보스 슈프림 라지 틴 160g",
      title: { ko: "타바론 루이보스 슈프림 라지 틴 160g", en: "Tavalon Rooibos Supreme large tin 160g", "zh-CN": "Tavalon 路易波士至尊大罐 160g", "zh-TW": "Tavalon 路易波士至尊大罐 160g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinl-rooibos-lemonmint", cat: "leaf", thumb: "images/store/tavalon-tinl-rooibos-lemonmint.svg", q: "타바론 루이보스 레몬민트 라지 틴 160g",
      title: { ko: "타바론 루이보스 레몬민트 라지 틴 160g", en: "Tavalon Rooibos Lemon Mint large tin 160g", "zh-CN": "Tavalon 路易波士柠檬薄荷大罐 160g", "zh-TW": "Tavalon 路易波士檸檬薄荷大罐 160g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinl-rooibos-vanilla", cat: "leaf", thumb: "images/store/tavalon-tinl-rooibos-vanilla.svg", q: "타바론 루이보스 바닐라 라지 틴 158g",
      title: { ko: "타바론 루이보스 바닐라 라지 틴 158g", en: "Tavalon Rooibos Vanilla large tin 158g", "zh-CN": "Tavalon 路易波士香草大罐 158g", "zh-TW": "Tavalon 路易波士香草大罐 158g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinl-crimson-punch", cat: "leaf", thumb: "images/store/tavalon-tinl-crimson-punch.svg", q: "타바론 크림슨 펀치 라지 틴 158g",
      title: { ko: "타바론 크림슨 펀치 라지 틴 158g", en: "Tavalon Crimson Punch large tin 158g", "zh-CN": "Tavalon 绯红潘趣大罐 158g", "zh-TW": "Tavalon 緋紅潘趣大罐 158g" },
      badge: { ko: "과일차", en: "Fruit tea", "zh-CN": "果茶", "zh-TW": "果茶" } },
    { id: "tavalon-tinl-peachy-oolong", cat: "leaf", thumb: "images/store/tavalon-tinl-peachy-oolong.svg", q: "타바론 피치 우롱 라지 틴 116g",
      title: { ko: "타바론 피치 우롱 라지 틴 116g", en: "Tavalon Peachy Oolong large tin 116g", "zh-CN": "Tavalon 蜜桃乌龙大罐 116g", "zh-TW": "Tavalon 蜜桃烏龍大罐 116g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-tinl-royal-chamomile", cat: "leaf", thumb: "images/store/tavalon-tinl-royal-chamomile.svg", q: "타바론 로얄 캐모마일 라지 틴 60g",
      title: { ko: "타바론 로얄 캐모마일 라지 틴 60g", en: "Tavalon Royal Chamomile large tin 60g", "zh-CN": "Tavalon 皇家洋甘菊大罐 60g", "zh-TW": "Tavalon 皇家洋甘菊大罐 60g" },
      badge: { ko: "허브차", en: "Herbal", "zh-CN": "花草茶", "zh-TW": "花草茶" } },
    { id: "tavalon-tinl-darjeeling", cat: "leaf", thumb: "images/store/tavalon-tinl-darjeeling.svg", q: "타바론 다즐링 라지 틴 130g",
      title: { ko: "타바론 다즐링 라지 틴 130g", en: "Tavalon Darjeeling large tin 130g", "zh-CN": "Tavalon 大吉岭大罐 130g", "zh-TW": "Tavalon 大吉嶺大罐 130g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-uva", cat: "leaf", thumb: "images/store/tavalon-tinl-uva.svg", q: "타바론 우바 라지 틴 130g",
      title: { ko: "타바론 우바 라지 틴 130g", en: "Tavalon Uva large tin 130g", "zh-CN": "Tavalon 乌瓦大罐 130g", "zh-TW": "Tavalon 烏瓦大罐 130g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-smoky-lapsang", cat: "leaf", thumb: "images/store/tavalon-tinl-smoky-lapsang.svg", q: "타바론 스모키 랍상소우총 라지 틴 130g",
      title: { ko: "타바론 스모키 랍상소우총 라지 틴 130g", en: "Tavalon Smoky Lapsang Souchong large tin 130g", "zh-CN": "Tavalon 烟熏正山小种大罐 130g", "zh-TW": "Tavalon 煙燻正山小種大罐 130g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-jasmine-pearl", cat: "leaf", thumb: "images/store/tavalon-tinl-jasmine-pearl.svg", q: "타바론 자스민 펄 라지 틴 150g",
      title: { ko: "타바론 자스민 펄 라지 틴 150g", en: "Tavalon Jasmine Pearl large tin 150g", "zh-CN": "Tavalon 茉莉珍珠大罐 150g", "zh-TW": "Tavalon 茉莉珍珠大罐 150g" },
      badge: { ko: "꽃차", en: "Scented tea", "zh-CN": "花茶", "zh-TW": "花茶" } },
    { id: "tavalon-tinl-oriental-beauty", cat: "leaf", thumb: "images/store/tavalon-tinl-oriental-beauty.svg", q: "타바론 동방미인 라지 틴 80g",
      title: { ko: "타바론 동방미인 라지 틴 80g", en: "Tavalon Oriental Beauty large tin 80g", "zh-CN": "Tavalon 东方美人大罐 80g", "zh-TW": "Tavalon 東方美人大罐 80g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-tinl-mango-melange", cat: "leaf", thumb: "images/store/tavalon-tinl-mango-melange.svg", q: "타바론 망고 멜랑 라지 틴 134g",
      title: { ko: "타바론 망고 멜랑 라지 틴 134g", en: "Tavalon Mango Melange large tin 134g", "zh-CN": "Tavalon 芒果混合大罐 134g", "zh-TW": "Tavalon 芒果混合大罐 134g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-nyc-breakfast", cat: "leaf", thumb: "images/store/tavalon-tinl-nyc-breakfast.svg", q: "타바론 NYC 브렉퍼스트 라지 틴 134g",
      title: { ko: "타바론 NYC 브렉퍼스트 라지 틴 134g", en: "Tavalon NYC Breakfast large tin 134g", "zh-CN": "Tavalon NYC 早餐大罐 134g", "zh-TW": "Tavalon NYC 早餐大罐 134g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-summer-peach", cat: "leaf", thumb: "images/store/tavalon-tinl-summer-peach.svg", q: "타바론 썸머 피치 라지 틴 134g",
      title: { ko: "타바론 썸머 피치 라지 틴 134g", en: "Tavalon Summer Peach large tin 134g", "zh-CN": "Tavalon 夏日蜜桃大罐 134g", "zh-TW": "Tavalon 夏日蜜桃大罐 134g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-kama-chai", cat: "leaf", thumb: "images/store/tavalon-tinl-kama-chai.svg", q: "타바론 카마 차이 수트라 라지 틴 134g",
      title: { ko: "타바론 카마 차이 수트라 라지 틴 134g", en: "Tavalon Kama Chai Sutra large tin 134g", "zh-CN": "Tavalon 香料茶大罐 134g", "zh-TW": "Tavalon 香料茶大罐 134g" },
      badge: { ko: "홍차", en: "Black tea", "zh-CN": "红茶", "zh-TW": "紅茶" } },
    { id: "tavalon-tinl-genmaicha", cat: "leaf", thumb: "images/store/tavalon-tinl-genmaicha.svg", q: "타바론 현미 녹차 라지 틴 150g",
      title: { ko: "타바론 현미 녹차 라지 틴 150g", en: "Tavalon Genmaicha large tin 150g", "zh-CN": "Tavalon 玄米绿茶大罐 150g", "zh-TW": "Tavalon 玄米綠茶大罐 150g" },
      badge: { ko: "녹차", en: "Green tea", "zh-CN": "绿茶", "zh-TW": "綠茶" } },
    { id: "tavalon-tinl-jade-jasmine", cat: "leaf", thumb: "images/store/tavalon-tinl-jade-jasmine.svg", q: "타바론 제이드 자스민 라지 틴 130g",
      title: { ko: "타바론 제이드 자스민 라지 틴 130g", en: "Tavalon Jade Jasmine large tin 130g", "zh-CN": "Tavalon 玉茉莉大罐 130g", "zh-TW": "Tavalon 玉茉莉大罐 130g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } },
    { id: "tavalon-tinl-milky-oolong", cat: "leaf", thumb: "images/store/tavalon-tinl-milky-oolong.svg", q: "타바론 밀키 우롱 라지 틴 110g",
      title: { ko: "타바론 밀키 우롱 라지 틴 110g", en: "Tavalon Milky Oolong large tin 110g", "zh-CN": "Tavalon 奶香乌龙大罐 110g", "zh-TW": "Tavalon 奶香烏龍大罐 110g" },
      badge: { ko: "우롱차", en: "Oolong", "zh-CN": "乌龙茶", "zh-TW": "烏龍茶" } }
  ];

  /* ---------------- 스토어 상태 ---------------- */
  var storeState = { cat: "all", q: "", bagId: null, itemId: null };

  function affiliate() {
    return (bridge() && A.partner && A.partner.affiliate) || null;
  }

  function normTitle(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    var key = lang() === "yue" ? "yue" : lang();
    var out = obj[key];
    if (!out && key === "yue") out = obj["zh-TW"];
    if (out && window.TEAFaiI18N) {
      if (lang() === "yue") return window.TEAFaiI18N.toCantonese(out);
      if (lang() === "zh-TW") return window.TEAFaiI18N.toTraditional(out);
    }
    return out || obj.en || obj.ko || "";
  }

  /* 쿠팡 배송이 되는 한국에서만 쿠팡 링크를 쓰고, 그 외 지역으로 추정되면
     구글 쇼핑 검색으로 연결합니다 (국가 추정은 시간대·언어 기반) */
  function coupangOK() {
    var c = "";
    try {
      c = userCountry();
    } catch (e) {}
    return !c || c === "KR";
  }
  function googleShopUrl(q) {
    return "https://www.google.com/search?tbm=shop&q=" + encodeURIComponent(q || "");
  }
  function enTitle(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return obj.en || obj.ko || normTitle(obj);
  }

  /* 상품명의 모든 언어 표기를 한 줄로 — 스마트렌즈가 영문 포장(Carnation 등)을
     읽어도 한글 상품명과 대조할 수 있게 합니다 */
  function allText(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    if (typeof obj === "object") return Object.keys(obj).map(function (k) { return allText(obj[k]); }).join(" ");
    return String(obj);
  }

  function storeItems() {
    var cok = coupangOK();
    var out = [];
    var aff = affiliate();
    (aff && aff.items ? aff.items : []).forEach(function (it) {
      if (it.active === false || it.is_active === false) return;
      if (!it.url) return;
      out.push({
        id: it.id,
        cat: it.kind === "teaware" ? "teaware" : "leaf",
        paid: it.paid !== false,
        badge: normTitle(it.badge) || (it.kind === "teaware" ? t("store.catTeaware") : t("store.catLeaf")),
        title: normTitle(it.title) || normTitle(it.name),
        match: allText(it.title) + " " + allText(it.name) + " " + allText(it.badge),
        sub: "",
        price: it.price_krw || null,
        /* 다원 회원 상품은 쿠팡이 아니라 회원이 올린 판매 링크로 바로 나갑니다 */
        url: it.vendor === "maker" || cok ? String(it.url) : googleShopUrl(enTitle(it.title)),
        google: it.vendor !== "maker" && !cok,
        maker: it.maker || null,
        teaIds: it.tea_ids || (it.tea_id ? [it.tea_id] : []),
        thumb: it.thumb || null
      });
    });

    var bags = (bridge() && A.feature && A.feature.bags && A.feature.bags.bags) || [];
    bags.forEach(function (bag) {
      var brand = A.bagBrandName ? A.bagBrandName(bag) : bag.brand || "";
      var name = normTitle(bag.name);
      var aff = bag.affiliate && bag.affiliate.url ? bag.affiliate : null;
      out.push({
        id: "bag-" + bag.id,
        cat: "bag",
        paid: true,
        badge: t("store.catBag"),
        title: (brand ? brand + " · " : "") + name,
        match: brand + " " + allText(bag.brand) + " " + allText(bag.name),
        sub: t("bag.brew", { temp: bag.temp, dur: fmtDur(bag.seconds) }),
        price: (aff && aff.price) || null,
        url: cok
          ? aff
            ? String(aff.url)
            : SEARCH + encodeURIComponent((brand ? brand + " " : "") + name + " 티백")
          : googleShopUrl((brand ? brand + " " : "") + enTitle(bag.name) + " tea bags"),
        google: !cok,
        thumb: (aff && aff.thumb) || bag.thumb || (bag.photo && bag.photo.f) || null
      });
    });

    SEARCH_ITEMS.forEach(function (f) {
      out.push({
        id: "search-" + f.id,
        cat: f.cat,
        paid: false,
        badge: normTitle(f.badge),
        title: normTitle(f.title),
        match: (f.q || "") + " " + allText(f.title),
        sub: "",
        price: null,
        url: cok ? SEARCH + encodeURIComponent(f.q) : googleShopUrl(enTitle(f.title)),
        google: !cok,
        thumb: f.thumb || null
      });
    });

    FINISHED.forEach(function (f) {
      out.push({
        id: "fin-" + f.id,
        cat: "milk",
        paid: true,
        badge: t("store.catMilk"),
        title: normTitle(f.title),
        match: (f.q || "") + " " + allText(f.title) + " " + allText(f.note),
        sub: normTitle(f.note),
        price: f.price || null,
        url: cok
          ? f.url
            ? String(f.url)
            : SEARCH + encodeURIComponent(f.q)
          : googleShopUrl(enTitle(f.title)),
        google: !cok,
        thumb: f.thumb || null
      });
    });
    return out;
  }

  function storeHaystack(item) {
    return [item.title, item.sub, item.badge].join(" ").toLowerCase();
  }

  function visibleStoreItems() {
    var q = storeState.q.trim().toLowerCase();
    return storeItems().filter(function (it) {
      if (storeState.bagId && it.id !== "bag-" + storeState.bagId) return false;
      if (storeState.itemId && it.id !== storeState.itemId) return false;
      if (storeState.cat !== "all" && it.cat !== storeState.cat) return false;
      if (q && storeHaystack(it).indexOf(q) < 0) return false;
      return true;
    });
  }

  var CATS = [
    { id: "all", key: "store.catAll", glyph: "茶" },
    { id: "leaf", key: "store.catLeaf", glyph: "葉" },
    { id: "teaware", key: "store.catTeaware", glyph: "具" },
    { id: "bag", key: "store.catBag", glyph: "包" },
    { id: "milk", key: "store.catMilk", glyph: "他", img: "images/store/fin-milk-hongkong.jpg" }
  ];

  function renderStoreCats() {
    var wrap = $("#storeCats");
    if (!wrap) return;
    wrap.innerHTML = "";
    CATS.forEach(function (c) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
      btn.setAttribute("aria-pressed", String(storeState.cat === c.id));
      if (c.img) {
        var catIm = document.createElement("img");
        catIm.className = "cat-chip-img";
        catIm.src = c.img;
        catIm.alt = "";
        catIm.width = 18;
        catIm.height = 18;
        btn.appendChild(catIm);
        var catLb = document.createElement("span");
        catLb.textContent = t(c.key);
        btn.appendChild(catLb);
      } else {
        btn.textContent = t(c.key);
      }
      btn.addEventListener("click", function () {
        storeState.cat = c.id;
        storeState.bagId = null;
        storeState.itemId = null;
        renderStore();
      });
      wrap.appendChild(btn);
    });
  }

  function storeItemHtml(it) {
    var glyph = "茶";
    var catImg = "";
    for (var i = 0; i < CATS.length; i++)
      if (CATS[i].id === it.cat) {
        glyph = CATS[i].glyph;
        catImg = CATS[i].img || "";
      }
    var thumbSrc = it.thumb || catImg;
    return (
      '<a class="store-item" href="' +
      esc(it.url) +
      '" target="_blank" rel="' +
      (it.google ? "noopener" : it.paid ? "sponsored noopener" : "noopener") +
      '">' +
      '<span class="store-thumb' +
      (thumbSrc ? " has-photo" : "") +
      '" aria-hidden="true">' +
      '<em class="store-glyph">' +
      esc(glyph) +
      "</em>" +
      (thumbSrc
        ? '<img src="' + esc(thumbSrc) + '" alt="" loading="lazy" decoding="async" width="160" height="160" />'
        : "") +
      "</span>" +
      '<span class="store-body"><span class="store-badge' +
      (it.paid ? "" : " plain") +
      '">' +
      esc(it.badge || "") +
      "</span><b>" +
      esc(it.title) +
      '</b><span class="store-sub">' +
      esc(it.sub || "") +
      "</span>" +
      (it.price ? '<span class="store-price">' + esc(won(it.price)) + "</span>" : '<span class="store-price unknown">' + esc(t("shop.priceUnknown")) + "</span>") +
      "</span>" +
      '<span class="store-cta">' +
      esc(it.google ? t("store.shopGoogle") : it.paid ? t("store.buy") : t("store.browse")) +
      '<svg width="12" height="12"><use href="#ic-arrow"/></svg></span></a>'
    );
  }

  function renderStore() {
    var list = $("#storeList");
    if (!list) return;
    var regionNote = $("#storeRegionNote");
    if (!coupangOK()) {
      if (!regionNote) {
        regionNote = document.createElement("p");
        regionNote.id = "storeRegionNote";
        regionNote.className = "store-region-note";
        list.parentNode.insertBefore(regionNote, list);
      }
      regionNote.textContent = t("store.noCoupang");
      regionNote.hidden = false;
    } else if (regionNote) {
      regionNote.hidden = true;
    }
    renderStoreCats();
    var items = visibleStoreItems();
    var count = $("#storeCount");
    if (count) count.textContent = t("store.count", { n: items.length });
    list.innerHTML = items.length
      ? items.map(storeItemHtml).join("")
      : '<div class="empty">' + esc(t("store.empty")) + "</div>";
    var disc = $("#storeDisclosure");
    if (disc) {
      var aff = affiliate();
      disc.textContent = aff && aff.disclosure ? normTitle(aff.disclosure) : t("store.disclosure");
    }
    var input = $("#storeSearchInput");
    if (input && input.value !== storeState.q) input.value = storeState.q;
    /* 사진이 없는 상품만 한자 글리프로 남도록, 사진 로딩에 실패하면 글리프로 되돌립니다 */
    [].forEach.call(list.querySelectorAll(".store-thumb img"), function (img) {
      img.addEventListener("error", function () {
        var wrap = img.parentNode;
        img.parentNode.removeChild(img);
        if (wrap) wrap.classList.remove("has-photo");
      });
    });
    /* 스토어를 다시 그릴 때 스마트렌즈의 문구도 현재 언어로 맞춥니다 */
    renderLens();
  }

  /* 백과의 "이 차 사기" → 스토어에서 그 차 이름으로 찾습니다 */
  function openStoreFor(teaId) {
    var tea = D.byId(teaId);
    storeState.cat = "all";
    storeState.bagId = null;
    storeState.itemId = null;
    storeState.q = tea ? tea.name : "";
    renderStore();
    if (bridge()) A.go("store");
    toast(t("store.forTea"));
  }

  /* 백과의 티백 "이 티백 사기" → 스토어의 그 티백 카드로 바로 갑니다 */
  function openStoreForBag(bagId) {
    var bags = (bridge() && A.feature && A.feature.bags && A.feature.bags.bags) || [];
    var found = null;
    bags.forEach(function (bag) {
      if (bag.id === bagId) found = bag;
    });
    if (!found) return;
    storeState.cat = "all";
    storeState.q = "";
    storeState.itemId = null;
    storeState.bagId = bagId;
    renderStore();
    if (bridge()) A.go("store");
    toast(t("bag.buy"));
  }

  /* 스마트렌즈 스토어 후보 → 그 제품 카드만 스토어 맨 위에 바로 보여 줍니다 */
  function openStoreItem(itemId) {
    storeState.cat = "all";
    storeState.q = "";
    storeState.bagId = null;
    storeState.itemId = itemId;
    renderStore();
    if (bridge()) A.go("store");
    window.scrollTo(0, 0);
  }


  /* ---------------- 사진으로 차 찾기 (Google Vision) ----------------
     사진은 기기에서 축소·EXIF 제거 후 Supabase Edge Function 프록시로만
     보내고 저장하지 않습니다. API 키는 서버 비밀값에만 있습니다.
     키가 아직 없으면 함수가 not_configured를 돌려주고 "준비 중" 안내가
     나옵니다. */
  var CAM_I18N = {
    ko:{prep:"사진 인식은 준비 중이에요.",tip:"포장의 글자·라벨·로고가 잘 보이게 찍어주세요.",limit:"오늘 사진 인식 횟수를 다 썼어요. 내일 다시 이용해 주세요.",privacy:"사진은 인식에만 쓰이고 저장되지 않아요. 사진 인식은 무료 회원 하루 1회, 다우 회원 5회, 다실 회원 10회, 다원 회원 15회까지 쓸 수 있어요.",remain:"오늘 남은 횟수: {n}회",ocr:"사진에서 읽은 글자",cand:"이 차가 맞나요?"},
    en:{prep:"Photo recognition is being prepared.",tip:"Please take the photo so the text, label, and logo on the package are clearly visible.",limit:"You have used today's photo recognition limit. Please try again tomorrow.",privacy:"Your photo is used only for recognition and is not stored. Photo recognition limits: Free 1/day, Tea Friend 5/day, Tea House 10/day, Maker 15/day.",remain:"Remaining today: {n}",ocr:"Text read from the photo",cand:"Is this the tea?"},
    "zh-CN":{prep:"照片识别正在准备中。",tip:"请拍摄时让包装上的文字、标签和标志清晰可见。",limit:"今天的照片识别次数已用完，请明天再试。",privacy:"照片仅用于识别，不会保存。照片识别次数：免费会员每天1次，个人会员5次，茶馆会员10次，制茶会员15次。",remain:"今天剩余次数：{n}次",ocr:"从照片中读取的文字",cand:"是这款茶吗？"},
    "zh-TW":{prep:"照片辨識正在準備中。",tip:"請拍攝時讓包裝上的文字、標籤和標誌清晰可見。",limit:"今天的照片辨識次數已用完，請明天再試。",privacy:"照片僅用於辨識，不會保存。照片辨識次數：免費會員每天1次，個人會員5次，茶館會員10次，製茶會員15次。",remain:"今天剩餘次數：{n}次",ocr:"從照片中讀取的文字",cand:"是這款茶嗎？"},
    ja:{prep:"写真認識は準備中です。",tip:"パッケージの文字・ラベル・ロゴがはっきり見えるように撮影してください。",limit:"本日の写真認識の回数を使い切りました。明日またお試しください。",privacy:"写真は認識にのみ使われ、保存されません。写真認識は無料会員1日1回、個人会員5回、茶館会員10回、メーカー会員15回まで使えます。",remain:"本日の残り回数：{n}回",ocr:"写真から読み取った文字",cand:"このお茶ですか？"},
    yue:{prep:"相片辨識準備緊。",tip:"影相嗰陣，請令包裝上面嘅文字、標籤同標誌清晰可見。",limit:"今日相片辨識次數用完喇，聽日再試啦。",privacy:"相片只會用嚟辨識，唔會儲存。相片辨識次數：免費會員每日1次，個人會員5次，茶館會員10次，製茶會員15次。",remain:"今日剩餘次數：{n}次",ocr:"由相片讀到嘅文字",cand:"係呢款茶嗎？"},
    hi:{prep:"फ़ोटो पहचान तैयार की जा रही है।",tip:"कृपया फ़ोटो ऐसे लें कि पैकेज पर लिखा टेक्स्ट, लेबल और लोगो साफ़ दिखे।",limit:"आज की फ़ोटो पहचान सीमा पूरी हो गई है। कल फिर कोशिश करें।",privacy:"फ़ोटो केवल पहचान के लिए उपयोग होती है, सहेजी नहीं जाती। फ़ोटो पहचान सीमा: मुफ़्त सदस्य 1/दिन, व्यक्तिगत सदस्य 5/दिन, चायघर सदस्य 10/दिन, निर्माता सदस्य 15/दिन।",remain:"आज शेष: {n} बार",ocr:"फ़ोटो से पढ़ा गया पाठ",cand:"क्या यह वही चाय है?"},
    th:{prep:"การจดจำภาพกำลังเตรียมอยู่",tip:"โปรดถ่ายภาพให้เห็นตัวอักษร ฉลาก และโลโก้บนบรรจุภัณฑ์ชัดเจน",limit:"ใช้โควตาการจดจำภาพวันนี้ครบแล้ว โปรดลองใหม่พรุ่งนี้",privacy:"ภาพใช้เพื่อการจดจำเท่านั้นและไม่ถูกเก็บไว้ โควตาการจดจำภาพ: สมาชิกฟรี 1 ครั้ง/วัน สมาชิกส่วนบุคคล 5 ครั้ง/วัน สมาชิกร้านชา 10 ครั้ง/วัน สมาชิกผู้ผลิต 15 ครั้ง/วัน",remain:"เหลือวันนี้: {n} ครั้ง",ocr:"ข้อความที่อ่านจากภาพ",cand:"ใช่ชานี้หรือไม่?"},
    vi:{prep:"Nhận diện ảnh đang được chuẩn bị.",tip:"Hãy chụp sao cho chữ, nhãn và logo trên bao bì hiện rõ.",limit:"Bạn đã dùng hết lượt nhận diện ảnh hôm nay. Hãy thử lại vào ngày mai.",privacy:"Ảnh chỉ dùng để nhận diện và không được lưu. Giới hạn nhận diện ảnh: thành viên miễn phí 1 lần/ngày, thành viên cá nhân 5 lần/ngày, thành viên quán trà 10 lần/ngày, thành viên nhà sản xuất 15 lần/ngày.",remain:"Còn lại hôm nay: {n} lần",ocr:"Chữ đọc được từ ảnh",cand:"Có phải loại trà này không?"},
    ar:{prep:"التعرف على الصور قيد التحضير.",tip:"يرجى التقاط الصورة بحيث يظهر النص والملصق والشعار على العبوة بوضوح.",limit:"لقد استخدمت حد التعرف على الصور اليوم. حاول مرة أخرى غدًا.",privacy:"تُستخدم الصورة للتعرف فقط ولا تُحفظ. حدود التعرف على الصور: العضو المجاني مرة واحدة يوميًا، العضو الشخصي 5 مرات، عضو بيت الشاي 10 مرة، عضو الصانع 15 مرة.",remain:"المتبقي اليوم: {n} مرة",ocr:"النص المقروء من الصورة",cand:"هل هذا هو الشاي؟"},
    ind:{prep:"Pengenalan foto sedang disiapkan.",tip:"Ambil foto agar teks, label, dan logo pada kemasan terlihat jelas.",limit:"Batas pengenalan foto hari ini sudah habis. Coba lagi besok.",privacy:"Foto hanya digunakan untuk pengenalan dan tidak disimpan. Batas pengenalan foto: anggota gratis 1 kali/hari, anggota personal 5 kali/hari, anggota kedai teh 10 kali/hari, anggota produsen 15 kali/hari.",remain:"Sisa hari ini: {n} kali",ocr:"Teks yang dibaca dari foto",cand:"Apakah ini tehnya?"},
    tur:{prep:"Fotoğraf tanıma hazırlanıyor.",tip:"Lütfen fotoğrafı, ambalajdaki yazı, etiket ve logo net görünecek şekilde çekin.",limit:"Bugünkü fotoğraf tanıma hakkınız doldu. Yarın tekrar deneyin.",privacy:"Fotoğraf yalnızca tanıma için kullanılır, saklanmaz. Fotoğraf tanıma sınırları: ücretsiz üye günde 1, kişisel üye 5, çay evi üyesi 10, üretici üye 15.",remain:"Bugün kalan: {n} hak",ocr:"Fotoğraftan okunan metin",cand:"Bu çay mı?"},
    es:{prep:"El reconocimiento de fotos se está preparando.",tip:"Toma la foto de modo que el texto, la etiqueta y el logotipo del envase se vean con claridad.",limit:"Has agotado el límite de reconocimiento de hoy. Inténtalo mañana.",privacy:"La foto solo se usa para reconocer y no se guarda. Límites de reconocimiento: miembro gratuito 1/día, miembro personal 5/día, casa de té 10/día, productor 15/día.",remain:"Restantes hoy: {n}",ocr:"Texto leído de la foto",cand:"¿Es este té?"},
    fr:{prep:"La reconnaissance photo est en préparation.",tip:"Prenez la photo de façon à ce que le texte, l'étiquette et le logo de l'emballage soient bien visibles.",limit:"Vous avez atteint la limite de reconnaissance du jour. Réessayez demain.",privacy:"La photo sert uniquement à la reconnaissance et n'est pas conservée. Limites de reconnaissance : membre gratuit 1/jour, membre personnel 5/jour, maison de thé 10/jour, producteur 15/jour.",remain:"Restant aujourd'hui : {n}",ocr:"Texte lu sur la photo",cand:"Est-ce ce thé ?"},
    ms:{prep:"Pengecaman foto sedang disediakan.",tip:"Ambil foto supaya teks, label dan logo pada bungkusan kelihatan jelas.",limit:"Had pengecaman foto hari ini telah habis. Cuba lagi esok.",privacy:"Foto hanya digunakan untuk pengecaman dan tidak disimpan. Had pengecaman foto: ahli percuma 1 kali/hari, ahli peribadi 5 kali/hari, ahli rumah teh 10 kali/hari, ahli pengeluar 15 kali/hari.",remain:"Baki hari ini: {n} kali",ocr:"Teks yang dibaca daripada foto",cand:"Adakah ini tehnya?"},
    de:{prep:"Die Fotoerkennung wird vorbereitet.",tip:"Bitte fotografieren Sie so, dass Text, Etikett und Logo auf der Verpackung gut sichtbar sind.",limit:"Das heutige Limit für die Fotoerkennung ist erreicht. Bitte morgen erneut versuchen.",privacy:"Das Foto wird nur zur Erkennung verwendet und nicht gespeichert. Limits der Fotoerkennung: kostenloses Mitglied 1/Tag, persönliches Mitglied 5/Tag, Teehaus-Mitglied 10/Tag, Hersteller-Mitglied 15/Tag.",remain:"Heute übrig: {n}",ocr:"Aus dem Foto gelesener Text",cand:"Ist es dieser Tee?"},
    ru:{prep:"Распознавание по фото готовится.",tip:"Сфотографируйте так, чтобы текст, этикетка и логотип на упаковке были хорошо видны.",limit:"Дневной лимит распознавания исчерпан. Попробуйте завтра.",privacy:"Фото используется только для распознавания и не сохраняется. Лимиты распознавания: бесплатный участник — 1 раз в день, личный участник — 5 раз, чайный дом — 10, производитель — 15.",remain:"Осталось сегодня: {n}",ocr:"Текст, прочитанный с фото",cand:"Это этот чай?"},
    pt:{prep:"O reconhecimento de fotos está sendo preparado.",tip:"Tire a foto de forma que o texto, o rótulo e o logotipo da embalagem fiquem bem visíveis.",limit:"Você atingiu o limite de reconhecimento de hoje. Tente amanhã.",privacy:"A foto é usada apenas para reconhecimento e não é salva. Limites de reconhecimento: membro gratuito 1/dia, membro pessoal 5/dia, casa de chá 10/dia, produtor 15/dia.",remain:"Restantes hoje: {n}",ocr:"Texto lido da foto",cand:"É este chá?"},
    pl:{prep:"Rozpoznawanie zdjęć jest w przygotowaniu.",tip:"Zrób zdjęcie tak, aby tekst, etykieta i logo na opakowaniu były wyraźnie widoczne.",limit:"Wykorzystano dzisiejszy limit rozpoznawania zdjęć. Spróbuj jutro.",privacy:"Zdjęcie służy tylko do rozpoznawania i nie jest zapisywane. Limity rozpoznawania: członek bezpłatny 1 dziennie, członek osobisty 5 dziennie, herbaciarnia 10 dziennie, producent 15 dziennie.",remain:"Pozostało dziś: {n}",ocr:"Tekst odczytany ze zdjęcia",cand:"Czy to ta herbata?"},
    nl:{prep:"Fotoherkenning wordt voorbereid.",tip:"Maak de foto zo dat de tekst, het etiket en het logo op de verpakking goed zichtbaar zijn.",limit:"Je hebt de limiet voor fotoherkenning van vandaag bereikt. Probeer het morgen opnieuw.",privacy:"De foto wordt alleen voor herkenning gebruikt en niet opgeslagen. Limieten voor fotoherkenning: gratis lid 1 per dag, persoonlijk lid 5 per dag, theehuis-lid 10 per dag, producent-lid 15 per dag.",remain:"Vandaag over: {n}",ocr:"Tekst gelezen van de foto",cand:"Is dit de thee?"},
    mn:{prep:"Зураг таних функц бэлтгэгдэж байна.",tip:"Савлагаан дээрх бичиг, шошго, лого тодорхой харагдахаар зураг аваарай.",limit:"Өнөөдрийн зураг таних хязгаар дууслаа. Маргааш дахин оролдоно уу.",privacy:"Зураг зөвхөн танихад хэрэглэгдэж, хадгалагдахгүй. Зураг таних хязгаар: үнэгүй гишүүн өдөрт 1, хувийн гишүүн 5, цайны газар 10, үйлдвэрлэгч 15.",remain:"Өнөөдөр үлдсэн: {n}",ocr:"Зургаас уншсан текст",cand:"Энэ цай мөн үү?"},
    my:{prep:"ဓာတ်ပုံမှတ်မိခြင်းကို ပြင်ဆင်နေပါသည်။",tip:"ထုပ်ပိုးမှုပေါ်ရှိ စာသား၊ တံဆိပ်နှင့် လိုဂိုတို့ ရှင်းလင်းစွာ မြင်ရအောင် ဓာတ်ပုံရိုက်ပါ။",limit:"ယနေ့ ဓာတ်ပုံမှတ်မိမှု အကြိမ်ရေ ကုန်သွားပါပြီ။ မနက်ဖြန် ပြန်ကြိုးစားပါ။",privacy:"ဓာတ်ပုံကို မှတ်မိရန်အတွက်သာ သုံးပြီး သိမ်းမထားပါ။ ဓာတ်ပုံမှတ်မိမှု ကန့်သတ်ချက်- အခမဲ့အသင်းဝင် တစ်နေ့ ၁ ကြိမ်၊ ကိုယ်ပိုင်အသင်းဝင် ၅ ကြိမ်၊ လက်ဖက်ရည်ဆိုင် အသင်းဝင် ၁၀ ကြိမ်၊ ထုတ်လုပ်သူ အသင်းဝင် ၁၅ ကြိမ်။",remain:"ယနေ့ ကျန်ရှိသည်: {n} ကြိမ်",ocr:"ဓာတ်ပုံမှ ဖတ်ရသော စာသား",cand:"ဒီလက်ဖက်ရည် ဟုတ်ပါသလား?"},
    km:{prep:"ការស្គាល់រូបថតកំពុងរៀបចំ។",tip:"សូមថតរូបឱ្យអក្សរ ស្លាក និងនិមិត្តសញ្ញានៅលើកញ្ចប់មើលឃើញច្បាស់។",limit:"អ្នកបានប្រើអស់ចំនួនស្គាល់រូបថតថ្ងៃនេះហើយ។ សូមសាកល្បងម្តងទៀតនៅថ្ងៃស្អែក។",privacy:"រូបថតប្រើសម្រាប់តែការស្គាល់ប៉ុណ្ណោះ ហើយមិនត្រូវបានរក្សាទុកទេ។ ដែនកំណត់ស្គាល់រូបថត៖ សមាជិកឥតគិតថ្លៃ ១ ដង/ថ្ងៃ សមាជិកផ្ទាល់ខ្លួន ៥ ដង/ថ្ងៃ ហាងតែ ១០ ដង/ថ្ងៃ អ្នកផលិត ១៥ ដង/ថ្ងៃ។",remain:"នៅសល់ថ្ងៃនេះ៖ {n} ដង",ocr:"អត្ថបទដែលអានពីរូបថត",cand:"តើនេះជាតែនេះមែនទេ?"},
    da:{prep:"Fotogenkendelse er under forberedelse.",tip:"Tag billedet, så teksten, etiketten og logoet på pakken er tydeligt synlige.",limit:"Du har brugt dagens grænse for fotogenkendelse. Prøv igen i morgen.",privacy:"Fotoet bruges kun til genkendelse og gemmes ikke. Grænser for fotogenkendelse: gratis medlem 1/dag, personligt medlem 5/dag, tehus-medlem 10/dag, producent-medlem 15/dag.",remain:"Tilbage i dag: {n}",ocr:"Tekst læst fra fotoet",cand:"Er det denne te?"},
    fi:{prep:"Kuvantunnistus on valmisteilla.",tip:"Ota kuva niin, että pakkauksen teksti, etiketti ja logo näkyvät selvästi.",limit:"Olet käyttänyt tämän päivän kuvantunnistusrajan. Yritä uudelleen huomenna.",privacy:"Kuvaa käytetään vain tunnistukseen eikä sitä tallenneta. Kuvantunnistuksen rajat: ilmaisjäsen 1/päivä, henkilöjäsen 5/päivä, teehuonejäsen 10/päivä, valmistajajäsen 15/päivä.",remain:"Jäljellä tänään: {n}",ocr:"Kuvasta luettu teksti",cand:"Onko tämä se tee?"},
    it:{prep:"Il riconoscimento fotografico è in preparazione.",tip:"Scatta la foto in modo che testo, etichetta e logo sulla confezione siano ben visibili.",limit:"Hai esaurito il limite di riconoscimento fotografico di oggi. Riprova domani.",privacy:"La foto viene usata solo per il riconoscimento e non viene salvata. Limiti di riconoscimento fotografico: membro gratuito 1/giorno, membro personale 5/giorno, sala da tè 10/giorno, produttore 15/giorno.",remain:"Rimanenti oggi: {n}",ocr:"Testo letto dalla foto",cand:"È questo il tè?"},
    sv:{prep:"Fotigenkänning förbereds.",tip:"Ta bilden så att texten, etiketten och logotypen på förpackningen syns tydligt.",limit:"Du har använt dagens gräns för fotigenkänning. Försök igen i morgon.",privacy:"Fotot används bara för igenkänning och sparas inte. Gränser för fotigenkänning: gratismedlem 1/dag, personlig medlem 5/dag, tehusmedlem 10/dag, tillverkarmedlem 15/dag.",remain:"Kvar idag: {n}",ocr:"Text läst från fotot",cand:"Är det detta te?"}
  };
  /* 사진 인식 무료 안내 — 무료 하루 1회, 다우부터 하루 5회 */
  var CAM_LOCK_I18N = {
    ko:{title:"무료 회원은 하루 1회 쓸 수 있어요",body:"사진 인식은 무료 회원 하루 1회, 다우 회원부터 하루 5회까지 쓸 수 있어요."},
    en:{title:"Free members get 1 use a day",body:"Photo recognition is free once a day; Tea Friend members get 5 uses a day."},
    "zh-CN":{title:"免费会员每天可用1次",body:"照片识别免费会员每天1次，个人会员每天5次。"},
    "zh-TW":{title:"免費會員每天可用1次",body:"照片辨識免費會員每天1次，個人會員每天5次。"},
    ja:{title:"無料会員は1日1回使えます",body:"写真認識は無料会員1日1回、個人会員から1日5回まで使えます。"},
    yue:{title:"免費會員每日可以用1次",body:"相片辨識免費會員每日1次，個人會員每日5次。"},
    hi:{title:"मुफ़्त सदस्य दिन में 1 बार उपयोग कर सकते हैं",body:"फ़ोटो पहचान मुफ़्त सदस्यों के लिए दिन में 1 बार, व्यक्तिगत सदस्यों के लिए दिन में 5 बार है।"},
    th:{title:"สมาชิกฟรีใช้ได้วันละ 1 ครั้ง",body:"การจดจำภาพ สมาชิกฟรีวันละ 1 ครั้ง สมาชิกส่วนบุคคลวันละ 5 ครั้ง"},
    vi:{title:"Thành viên miễn phí dùng 1 lần mỗi ngày",body:"Nhận diện ảnh: thành viên miễn phí 1 lần/ngày, thành viên cá nhân 5 lần/ngày."},
    ar:{title:"الأعضاء المجانيون مرة واحدة يوميًا",body:"التعرف على الصور مرة واحدة يوميًا للأعضاء المجانيين، و5 مرات يوميًا للأعضاء الشخصيين."},
    ind:{title:"Anggota gratis 1 kali sehari",body:"Pengenalan foto: anggota gratis 1 kali/hari, anggota personal 5 kali/hari."},
    tur:{title:"Ücretsiz üyeler günde 1 kez kullanabilir",body:"Fotoğraf tanıma ücretsiz üyeler için günde 1, kişisel üyeler için günde 5 kezdir."},
    es:{title:"Los miembros gratuitos tienen 1 uso al día",body:"Reconocimiento de fotos: miembro gratuito 1/día, miembro personal 5/día."},
    fr:{title:"Les membres gratuits ont 1 usage par jour",body:"Reconnaissance photo : membre gratuit 1/jour, membre personnel 5/jour."},
    ms:{title:"Ahli percuma 1 kali sehari",body:"Pengecaman foto: ahli percuma 1 kali/hari, ahli peribadi 5 kali/hari."},
    de:{title:"Kostenlose Mitglieder 1-mal pro Tag",body:"Fotoerkennung: kostenloses Mitglied 1/Tag, persönliches Mitglied 5/Tag."},
    ru:{title:"Бесплатным участникам — 1 раз в день",body:"Распознавание по фото: бесплатный участник — 1 раз в день, личный — 5 раз в день."},
    pt:{title:"Membros gratuitos têm 1 uso por dia",body:"Reconhecimento de fotos: membro gratuito 1/dia, membro pessoal 5/dia."},
    pl:{title:"Członkowie bezpłatni 1 raz dziennie",body:"Rozpoznawanie zdjęć: członek bezpłatny 1 dziennie, członek osobisty 5 dziennie."},
    nl:{title:"Gratis leden 1 keer per dag",body:"Fotoherkenning: gratis lid 1 per dag, persoonlijk lid 5 per dag."},
    mn:{title:"Үнэгүй гишүүд өдөрт 1 удаа",body:"Зураг таних: үнэгүй гишүүн өдөрт 1, хувийн гишүүн өдөрт 5 удаа."},
    my:{title:"အခမဲ့အသင်းဝင်များ တစ်နေ့ ၁ ကြိမ် သုံးနိုင်သည်",body:"ဓာတ်ပုံမှတ်မိခြင်း- အခမဲ့အသင်းဝင် တစ်နေ့ ၁ ကြိမ်၊ ကိုယ်ပိုင်အသင်းဝင် တစ်နေ့ ၅ ကြိမ်။"},
    km:{title:"សមាជិកឥតគិតថ្លៃប្រើបាន ១ ដងក្នុងមួយថ្ងៃ",body:"ការស្គាល់រូបថត៖ សមាជិកឥតគិតថ្លៃ ១ ដង/ថ្ងៃ សមាជិកផ្ទាល់ខ្លួន ៥ ដង/ថ្ងៃ។"},
    da:{title:"Gratis medlemmer får 1 brug om dagen",body:"Fotogenkendelse: gratis medlem 1/dag, personligt medlem 5/dag."},
    fi:{title:"Ilmaisjäsenet saavat 1 käyttökerran päivässä",body:"Kuvantunnistus: ilmaisjäsen 1/päivä, henkilöjäsen 5/päivä."},
    it:{title:"I membri gratuiti hanno 1 utilizzo al giorno",body:"Riconoscimento fotografico: membro gratuito 1/giorno, membro personale 5/giorno."},
    sv:{title:"Gratismedlemmar får 1 användning per dag",body:"Fotigenkänning: gratismedlem 1/dag, personlig medlem 5/dag."},
  };

  /* 구독료 인상 안내 (2027-02-01 인상, 2026-12-14 CHOI 확정) — 인상 전 가입자는
     구독 유지 동안 지금 가격 유지. 가격 자체는 바꾸지 않음. */
  var EARLY_PRICE_I18N = {
    ko:{claim:"먼저 선점하세요",body:"2027년 2월 1일부로 구독료가 소폭 인상됩니다. 지금은 프로모션 기간이오니 미리 선점하세요! 다우 월 3,900원(연 39,000원), 다실 월 15,900원(연 159,000원), 다원 월 27,900원(연 279,000원)으로 바뀌며, 지금 구독하시면 구독을 유지하는 동안 지금 가격 그대로 이용하실 수 있어요."},
    en:{claim:"Lock in this price",body:"Subscription prices rise slightly on February 1, 2027: Personal ₩3,900/month (₩39,000/year), Tea house ₩15,900/month (₩159,000/year), Maker ₩27,900/month (₩279,000/year). Subscribe now and keep today's price for as long as your subscription stays active. Lock it in early!"},
    "zh-CN":{claim:"先锁定价格",body:"2027年2月1日起订阅费小幅上调：个人会员每月 3,900 韩元（每年 39,000 韩元），茶馆会员每月 15,900 韩元（每年 159,000 韩元），厂商会员每月 27,900 韩元（每年 279,000 韩元）。现在订阅，只要保持订阅，就能一直按现在的价格使用。请提前锁定！"},
    "zh-TW":{claim:"先鎖定價格",body:"2027年2月1日起訂閱費小幅上調：個人會員每月 3,900 韓元（每年 39,000 韓元），茶館會員每月 15,900 韓元（每年 159,000 韓元），廠商會員每月 27,900 韓元（每年 279,000 韓元）。現在訂閱，只要保持訂閱，就能一直按現在的價格使用。請提前鎖定！"},
    ja:{claim:"今の価格を確保",body:"現在の価格はリリース記念価格です。通常料金に上がる前に加入すれば、購読を続ける間、今の価格のまま利用できます。お早めに確保してください。"},
    yue:{claim:"先鎖定價錢",body:"2027年2月1號起訂閱費會小幅上調：個人會員每月 3,900 韓圜（每年 39,000 韓圜），茶館會員每月 15,900 韓圜（每年 159,000 韓圜），廠商會員每月 27,900 韓圜（每年 279,000 韓圜）。而家訂閱，只要保持訂閱，就可以一直用而家嘅價錢。快啲先鎖定啦！"},
    hi:{claim:"कीमत पहले लॉक करें",body:"ये लॉन्च कीमतें हैं। नियमित कीमतें लागू होने से पहले जुड़ें और जब तक आपकी सदस्यता चालू रहे, आज की कीमत बनाए रखें। पहले ही लॉक कर लें।"},
    th:{claim:"ล็อกราคานี้ไว้ก่อน",body:"นี่คือราคาฉลองเปิดตัว สมัครก่อนราคาปกติจะมีผล และใช้ราคาเดิมต่อไปตราบใดที่ยังสมัครสมาชิกอยู่ ล็อกไว้ก่อนเลย"},
    vi:{claim:"Giữ giá này ngay",body:"Đây là giá ra mắt. Đăng ký trước khi giá chính thức áp dụng và giữ nguyên giá hôm nay chừng nào bạn còn duy trì gói đăng ký. Hãy giữ chỗ sớm."},
    ar:{claim:"احجز هذا السعر",body:"هذه أسعار الإطلاق. اشترك قبل أن تسري الأسعار العادية واحتفظ بسعر اليوم طوال فترة استمرار اشتراكك. احجزه مبكرًا."},
    ind:{claim:"Kunci harga ini",body:"Ini harga peluncuran. Bergabunglah sebelum harga reguler berlaku dan pertahankan harga hari ini selama langganan Anda tetap aktif. Kunci lebih awal."},
    tur:{claim:"Bu fiyatı sabitleyin",body:"Bunlar lansman fiyatlarıdır. Normal fiyatlar yürürlüğe girmeden katılın ve aboneliğiniz sürdükçe bugünkü fiyatı koruyun. Erken sabitleyin."},
    es:{claim:"Asegura este precio",body:"Estos son precios de lanzamiento. Únete antes de que entren en vigor los precios regulares y mantén el precio de hoy mientras tu suscripción siga activa. Asegúralo pronto."},
    fr:{claim:"Bloquez ce prix",body:"Ce sont les prix de lancement. Rejoignez-nous avant l'entrée en vigueur des prix réguliers et gardez le prix d'aujourd'hui tant que votre abonnement reste actif. Bloquez-le tôt."},
    ms:{claim:"Kunci harga ini",body:"Ini harga pelancaran. Sertai sebelum harga biasa berkuat kuasa dan kekalkan harga hari ini selagi langganan anda aktif. Kuncinya awal-awal."},
    de:{claim:"Preis jetzt sichern",body:"Dies sind Einführungspreise. Treten Sie bei, bevor die regulären Preise gelten, und behalten Sie den heutigen Preis, solange Ihr Abonnement aktiv bleibt. Sichern Sie ihn sich früh."},
    ru:{claim:"Зафиксируйте цену",body:"Это стартовые цены. Подключитесь до вступления в силу обычных цен и сохраняйте сегодняшнюю цену, пока подписка активна. Зафиксируйте её заранее."},
    pt:{claim:"Garanta este preço",body:"Estes são preços de lançamento. Assine antes que os preços regulares entrem em vigor e mantenha o preço de hoje enquanto sua assinatura estiver ativa. Garanta cedo."},
    pl:{claim:"Zablokuj tę cenę",body:"To ceny na start. Dołącz, zanim zaczną obowiązywać ceny regularne, i zachowaj dzisiejszą cenę, dopóki subskrypcja jest aktywna. Zablokuj ją wcześniej."},
    nl:{claim:"Leg deze prijs vast",body:"Dit zijn introductieprijzen. Word lid voordat de reguliere prijzen ingaan en behoud de prijs van vandaag zolang je abonnement actief blijft. Leg hem vroeg vast."},
    mn:{claim:"Энэ үнийг баталгаажуул",body:"Эдгээр нь нээлтийн үнэ юм. Ердийн үнэ хүчин төгөлдөр болохоос өмнө нэгдэж, захиалга идэвхтэй байх хугацаанд өнөөдрийн үнийг хадгална уу. Эрт баталгаажуулаарай."},
    my:{claim:"ဤစျေးနှုန်းကို ကြိုတင်သော့ခတ်ပါ",body:"ဒါတွေက စတင်မိတ်ဆက်စျေးနှုန်းတွေပါ။ ပုံမှန်စျေးနှုန်းများ အသက်မဝင်ခင် ပါဝင်ပြီး စာရင်းသွင်းမှု ဆက်လက်တည်ရှိနေသမျှ ယနေ့စျေးနှုန်းကို ထိန်းထားပါ။ ကြိုတင်သော့ခတ်ပါ။"},
    km:{claim:"ចាក់សោតម្លៃនេះ",body:"នេះជាតម្លៃបើកដំណើរការ។ ចូលរួមមុនពេលតម្លៃធម្មតាមានប្រសិទ្ធភាព ហើយរក្សាតម្លៃថ្ងៃនេះដរាបណាការជាវរបស់អ្នកនៅសកម្ម។ ចាក់សោវាឱ្យបានឆាប់។"},
    da:{claim:"Lås denne pris fast",body:"Dette er lanceringpriser. Bliv medlem, før de almindelige priser træder i kraft, og behold dagens pris, så længe dit abonnement er aktivt. Lås den fast tidligt."},
    fi:{claim:"Lukitse tämä hinta",body:"Nämä ovat lanseeraushintoja. Liity ennen kuin normaalihinnat tulevat voimaan ja pidä tämän päivän hinta niin kauan kuin tilauksesi on voimassa. Lukitse se ajoissa."},
    it:{claim:"Blocca questo prezzo",body:"Questi sono prezzi di lancio. Iscriviti prima che entrino in vigore i prezzi regolari e mantieni il prezzo di oggi finché il tuo abbonamento resta attivo. Bloccalo in anticipo."},
    sv:{claim:"Lås detta pris",body:"Detta är lanseringspriser. Gå med innan de ordinarie priserna börjar gälla och behåll dagens pris så länge din prenumeration är aktiv. Lås det tidigt."}
  };
  function earlyPriceT(key) {
    var pack = EARLY_PRICE_I18N[lang()] || EARLY_PRICE_I18N.en;
    return pack[key] || EARLY_PRICE_I18N.en[key] || key;
  }
  function camLockT(key) {
    var pack = CAM_LOCK_I18N[lang()] || CAM_LOCK_I18N.en;
    return pack[key] || CAM_LOCK_I18N.en[key] || key;
  }
  function camLockHtml() {
    return '<div class="lock-card" style="margin:10px 0"><h3>' + esc(camLockT("title")) + "</h3><p>" +
      esc(camLockT("body")) + "</p>" +
      '<button class="btn btn-dark" type="button" data-member-plans>' +
      esc(t("member.commPlansBtn")) + "</button></div>";
  }
  function camT(key, vars) {
    var pack = CAM_I18N[lang()] || CAM_I18N.en;
    var text = pack[key] || CAM_I18N.en[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.replace("{" + k + "}", String(vars[k]));
      });
    }
    return text;
  }
  function camRemaining() {
    return Math.max(0, camLimit() - camUsage().count);
  }
  var CAM_USAGE_KEY = "teafai.camUsage.v1";
  function camLimit() { /* 등급별 하루 제한 — 무료 1회·다우 5회·다실 10회·다원 15회 */
    var r = rank();
    return r >= 3 ? 15 : r === 2 ? 10 : r === 1 ? 5 : 1;
  }
  function camUsage() {
    var today = new Date().toISOString().slice(0, 10);
    var u = storeGet(CAM_USAGE_KEY, null);
    if (!u || u.date !== today) u = { date: today, count: 0 };
    return u;
  }
  function camCountUp() {
    var u = camUsage();
    u.count += 1;
    storeSet(CAM_USAGE_KEY, u);
  }
  /* 관리자 전용 API 사용량 실시간 동기화 (2026-12-14 CHOI 지시).
     Vision 호출 성공(사진 1장=3유닛)마다 서버 community_posts에 사용 기록
     행을 하나 남기고, 관리자 화면이 이번 달 기록 수를 조회해 표시합니다.
     기록 행은 커뮤니티 목록에서 제외됩니다(fetchPosts 필터). 월이 바뀌면
     조회 범위가 새 달로 넘어가 자동으로 0부터 셉니다.
     API_BASELINE: 기록 시작 전 이미 쓴 유닛 수(콘솔 확인값으로 조정 가능). */
  var API_FREE_UNITS = 1000;
  var API_UNITS_PER_PHOTO = 3;
  var API_BASELINE = { month: "2026-12", units: 36 }; /* 2026-12-14 콘솔 확인: 12월 요청 12건×3유닛 */
  var API_USAGE_NICK = "__api_usage__";
  function apiUsageRecord() {
    var cfg = window.SUPABASE_CONFIG;
    if (!cfg || !cfg.url || !cfg.anonKey) return;
    try {
      fetch(String(cfg.url).replace(/\/+$/, "") + "/rest/v1/community_posts", {
        method: "POST",
        headers: {
          apikey: cfg.anonKey,
          Authorization: "Bearer " + cfg.anonKey,
          "Content-Type": "application/json",
          Prefer: "return=minimal"
        },
        body: JSON.stringify({
          client_id: "apiusage-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
          post_type: "question",
          nickname: API_USAGE_NICK,
          body: "[api-usage] vision " + API_UNITS_PER_PHOTO + " units",
          lang: "ko",
          status: "published"
        })
      }).catch(function () {});
    } catch (e) {}
  }
  function apiUsageFetch() {
    var cfg = window.SUPABASE_CONFIG;
    if (!cfg || !cfg.url || !cfg.anonKey) return Promise.resolve(null);
    var now = new Date();
    var month = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    var since = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    var url = String(cfg.url).replace(/\/+$/, "") +
      "/rest/v1/community_posts?select=client_id&nickname=eq." + API_USAGE_NICK +
      "&created_at=gte." + encodeURIComponent(since) + "&limit=1";
    return fetch(url, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: "Bearer " + cfg.anonKey,
        Prefer: "count=exact"
      }
    }).then(function (res) {
      if (!res.ok) return null;
      var range = res.headers.get("content-range") || "";
      var total = parseInt(range.split("/")[1], 10);
      if (isNaN(total)) return null;
      var used = (API_BASELINE.month === month ? API_BASELINE.units : 0) +
        total * API_UNITS_PER_PHOTO;
      return { used: used, remain: Math.max(0, API_FREE_UNITS - used) };
    }).catch(function () { return null; });
  }
  function apiUsageHtml() {
    if (!isOwnerDevice()) return "";
    return '<p class="lens-note lens-api-usage">API 무료사용 … / 무료잔여 …</p>';
  }
  function refreshApiUsage(mount) {
    if (!mount || !isOwnerDevice()) return;
    var el = mount.querySelector(".lens-api-usage");
    if (!el) return;
    apiUsageFetch().then(function (u) {
      if (!u || !el.isConnected) return;
      /* 표시는 사진 장수 기준(유닛÷3) — 월 무료 약 333장 */
      el.textContent = "API 무료사용 " + Math.round(u.used / API_UNITS_PER_PHOTO).toLocaleString() +
        " / 무료잔여 " + Math.floor(u.remain / API_UNITS_PER_PHOTO).toLocaleString();
    });
  }
  function camNorm(s) {
    return String(s || "").toLowerCase().replace(/[\s\-_·.,/()\[\]'"]/g, "");
  }
  /* OCR 글자·로고·라벨로 517종 DB와 스토어 260개를 대조해 후보를 뽑습니다 */
  function camMatch(texts) {
    var hay = camNorm(texts.join(" "));
    if (!hay) return { teas: [], items: [] };
    /* 브랜드 영문↔한글 대응 — 영문 포장을 읽어도 한글 상품명과 이어집니다 */
    var CAM_BRANDS = [
      ["carnation", "카네이션"], ["tavalon", "타바론"], ["twinings", "트와이닝"],
      ["taylors", "테일러스"], ["ahmad", "아마드"], ["dilmah", "딜마"],
      ["lipton", "립톤"], ["osulloc", "오설록"], ["mariage", "마리아주"],
      ["harney", "하니"], ["lupicia", "루피시아"], ["eilles", "아일레스"],
      ["yorkshire", "요크셔"], ["nestle", "네슬레"], ["aman", "아만"],
      ["damtuh", "담터"], ["ssanggye", "쌍계"]
    ];
    CAM_BRANDS.forEach(function (pair) {
      if (hay.indexOf(pair[0]) >= 0 && hay.indexOf(pair[1]) < 0) hay += pair[1];
      if (hay.indexOf(pair[1]) >= 0 && hay.indexOf(pair[0]) < 0) hay += pair[0];
    });
    var teaScored = [];
    (D.teas || []).forEach(function (tea) {
      var score = 0;
      /* 이름·영문·병음·한자(정체/간체)·별칭을 모두 대조합니다.
         노백차 포장의 LAO BAI CHA·老白茶가 백호은침으로 새지 않게,
         이름 정확 일치는 키워드보다 확실히 높게 칩니다 (2026-12-13). */
      var seenName = {};
      [tea.name, tea.sub, tea.rom, tea.hz, tea.hs].concat(tea.alias || []).forEach(function (n) {
        var nn = camNorm(n);
        if (nn.length < 2 || seenName[nn]) return;
        seenName[nn] = 1;
        if (hay.indexOf(nn) >= 0) score += nn.length >= 4 ? 20 : 12;
      });
      var kwScore = 0;
      String(tea.keywords || "").split(/\s+/).forEach(function (kw) {
        var kk = camNorm(kw);
        if (kk.length >= 3 && hay.indexOf(kk) >= 0) kwScore += 2;
      });
      score += Math.min(kwScore, 8);
      if (score >= 6) teaScored.push({ tea: tea, score: score });
    });
    teaScored.sort(function (a, b) { return b.score - a.score; });
    var itemScored = [];
    /* 흔한 낱말은 단독으로 후보가 되지 않게 제외합니다 */
    var CAM_STOP = { tea: 1, teas: 1, milk: 1, green: 1, black: 1, organic: 1, premium: 1, bag: 1, bags: 1, the: 1, and: 1, with: 1, for: 1 };
    storeItems().forEach(function (item) {
      var score = 0;
      var seen = {};
      /* 현재 언어 상품명만이 아니라 모든 언어 표기(item.match)와 대조합니다.
         영문 포장 "Carnation" → 한글 "카네이션 무가당 연유"도 찾아냅니다 */
      String((item.title || "") + " " + (item.match || "")).split(/[\s·,()\/-]+/).forEach(function (w) {
        var ww = camNorm(w);
        if (ww.length < 2 || seen[ww] || CAM_STOP[ww] || /^\d+$/.test(ww)) return;
        seen[ww] = 1;
        if (hay.indexOf(ww) >= 0) score += ww.length >= 7 ? 6 : ww.length >= 5 ? 5 : ww.length >= 3 ? 3 : 2;
      });
      if (score >= 5) itemScored.push({ item: item, score: score });
    });
    itemScored.sort(function (a, b) { return b.score - a.score; });
    return {
      teas: teaScored.slice(0, 3).map(function (x) { return x.tea; }),
      items: itemScored.slice(0, 3).map(function (x) { return x.item; })
    };
  }
  /* 기기에서 축소·재인코딩해 EXIF(위치 등)를 제거한 base64를 만듭니다 */
  function camShrink(file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var max = 1024;
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL("image/jpeg", 0.82).split(",")[1] || null);
        } catch (e) { resolve(null); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }
  function camRecognize(file) {
    /* 사진 인식은 무료 회원도 하루 1회 — 등급별 제한은 camLimit() */
    if (camUsage().count >= camLimit()) {
      return Promise.resolve({ state: "limit" });
    }
    var cfg = window.SUPABASE_CONFIG;
    if (!cfg || !cfg.url || !cfg.anonKey) return Promise.resolve({ state: "prep" });
    return camShrink(file).then(function (b64) {
      if (!b64) return { state: "prep" };
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      return fetch(String(cfg.url).replace(/\/+$/, "") + "/functions/v1/recognize-tea", {
        method: "POST",
        headers: {
          apikey: cfg.anonKey,
          Authorization: "Bearer " + cfg.anonKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ image: b64 }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) return { state: "prep" };
        return res.json().then(function (data) {
          if (!data || !data.ok) return { state: "prep" };
          camCountUp();
          apiUsageRecord();
          var texts = (data.texts || []).concat(data.logos || [], data.labels || []);
          return { state: "ok", texts: data.texts || [], match: camMatch(texts) };
        });
      }).catch(function () {
        if (timer) clearTimeout(timer);
        return { state: "prep" };
      });
    });
  }

  /* ---------------- 스마트렌즈 ---------------- */
  var lensState = { busy: false, preview: null, barcode: null, hits: [], done: false, register: false, cam: null, guideOpen: false, file: null };

  function bagHits(q) {
    var needle = String(q || "").trim().toLowerCase();
    if (!needle) return [];
    var bags = (bridge() && A.feature && A.feature.bags && A.feature.bags.bags) || [];
    var out = [];
    bags.forEach(function (bag) {
      var brand = A.bagBrandName ? A.bagBrandName(bag) : bag.brand || "";
      var hay = [brand, normTitle(bag.name), normTitle(bag.note), bag.bag, (bag.tags || []).join(" ")].join(" ").toLowerCase();
      if (hay.indexOf(needle) < 0) return;
      out.push({
        id: bag.id,
        title: (brand ? brand + " · " : "") + normTitle(bag.name),
        sub: t("bag.brew", { temp: bag.temp, dur: fmtDur(bag.seconds) }),
        glyph: "包",
        url: coupangOK()
          ? SEARCH + encodeURIComponent((brand ? brand + " " : "") + normTitle(bag.name) + " 티백")
          : googleShopUrl((brand ? brand + " " : "") + enTitle(bag.name) + " tea bags")
      });
    });
    if (!out.length) {
      D.teas.forEach(function (tea) {
        var hay = [tea.name, tea.sub, tea.groupName, tea.oneLine, (tea.alias || []).join(" ")].join(" ").toLowerCase();
        if (hay.indexOf(needle) < 0) return;
        var g = null;
        for (var i = 0; i < D.groups.length; i++) if (D.groups[i].id === tea.group) g = D.groups[i];
        out.push({
          id: tea.id,
          title: tea.name,
          sub: tea.groupName || "",
          glyph: tea.hanja || "茶",
          url: coupangOK()
            ? SEARCH + encodeURIComponent(tea.name + " 찻잎")
            : googleShopUrl(tea.name + " tea"),
          accent: g ? g.accent : null
        });
      });
    }
    return out.slice(0, 4);
  }

  function lensHitHtml(hit) {
    return (
      '<a class="lens-hit" href="' +
      esc(hit.url) +
      '" target="_blank" rel="noopener">' +
      '<span class="store-thumb" aria-hidden="true">' +
      esc(hit.glyph || "茶") +
      "</span><span class=\"lh-text\"><b>" +
      esc(hit.title) +
      "</b><em>" +
      esc(hit.sub || "") +
      "</em></span>" +
      '<span class="store-cta">' +
      esc(t("store.browse")) +
      "</span></a>"
    );
  }

  function lensResultHtml() {
    if (!lensState.done) return "";
    var html = '<div class="lens-result"><h4>' + esc(t("lens.result")) + "</h4>";
    if (lensState.barcode) {
      html += '<p class="lens-note">' + esc(t("lens.barcode", { code: lensState.barcode })) + "</p>";
    }
    if (lensState.cam) {
      var cam = lensState.cam;
      if (cam.state === "locked") html += "";
      else if (cam.state === "prep") html += '<p class="lens-empty">' + esc(camT("prep")) + "</p>" +
        '<button class="lens-btn" type="button" data-cam-request style="margin-top:8px">' +
        esc(t("req.btn")) + "</button>";
      else if (cam.state === "limit") html += '<p class="lens-empty">' + esc(camT("limit")) + "</p>";
      else if (cam.state === "ok") {
        if (cam.texts && cam.texts.length) {
          html += '<p class="lens-note"><b>' + esc(camT("ocr")) + "</b><br>" +
            esc(cam.texts.slice(0, 6).join(" · ")) + "</p>";
        }
        var m = cam.match || { teas: [], items: [] };
        if (m.teas.length || m.items.length) {
          html += '<p class="lens-note"><b>' + esc(camT("cand")) + "</b></p>";
          html += m.teas.map(function (tea) {
            var teaImg = tea.photo && tea.photo.f ? "images/teas/" + tea.photo.f : "";
            return '<button type="button" class="lens-hit" data-cam-tea="' + esc(tea.id) +
              '" style="width:100%;text-align:left;cursor:pointer">' +
              '<span class="store-thumb' + (teaImg ? " has-photo" : "") + '" aria-hidden="true">' +
              esc(tea.hanja || "茶") +
              (teaImg ? '<img src="' + esc(teaImg) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()" />' : "") +
              "</span>" +
              '<span class="lh-text"><b>' + esc(tea.name) + "</b><em>" +
              esc(tea.groupName || "") + "</em></span></button>";
          }).join("");
          html += m.items.map(function (item) {
            return '<button type="button" class="lens-hit" data-cam-item="' + esc(item.id) +
              '" style="width:100%;text-align:left;cursor:pointer">' +
              '<span class="store-thumb' + (item.thumb ? " has-photo" : "") + '" aria-hidden="true">店' +
              (item.thumb ? '<img src="' + esc(item.thumb) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()" />' : "") +
              "</span>" +
              '<span class="lh-text"><b>' + esc(item.title) + "</b><em>" +
              esc(item.badge || "") + "</em></span></button>";
          }).join("");
        } else {
          html += '<p class="lens-empty">' + esc(t("lens.noMatch")) + "</p>" +
            '<button class="lens-btn" type="button" data-cam-request style="margin-top:8px">' +
            esc(t("req.btn")) + "</button>";
        }
      }
    }
    if (lensState.hits.length) {
      html += lensState.hits.map(lensHitHtml).join("");
      html +=
        '<button class="lens-btn" type="button" data-lens-register style="margin-top:8px">' +
        esc(t("lens.register")) +
        "</button>";
    } else if (lensState.cam && lensState.cam.state !== "locked") {
      /* 사진 인식 결과에서 이미 안내했으므로 문장은 반복하지 않고 등록 버튼만 둡니다 */
      html +=
        '<button class="lens-btn primary" type="button" data-lens-register style="margin-top:8px">' +
        esc(t("lens.register")) +
        "</button>";
    } else if (!lensState.cam) {
      html += '<p class="lens-empty">' + esc(t("lens.noMatch")) + "</p>";
      html +=
        '<button class="lens-btn primary" type="button" data-lens-register style="margin-top:8px">' +
        esc(t("lens.register")) +
        "</button>";
    }
    html += "</div>";
    if (lensState.register) html += lensFormHtml();
    return html;
  }

  function lensFormHtml() {
    var opts = D.groups
      .map(function (g) {
        return '<option value="' + esc(g.id) + '">' + esc(g.name) + "</option>";
      })
      .join("");
    return (
      '<form class="lens-form" autocomplete="off">' +
      '<div class="field"><label>' +
      esc(t("lens.regName")) +
      '</label><input class="lens-name" type="text" maxlength="60" required /></div>' +
      '<div class="field"><label>' +
      esc(t("lens.regBrand")) +
      '</label><input class="lens-brand" type="text" maxlength="40" /></div>' +
      '<div class="field"><label>' +
      esc(t("lens.regType")) +
      '</label><select class="lens-type">' +
      opts +
      "</select></div>" +
      '<div class="field"><label>' +
      esc(t("lens.regNote")) +
      '</label><textarea class="lens-note-input" maxlength="200"></textarea></div>' +
      '<button class="lens-btn primary" type="submit">' +
      esc(t("lens.regSubmit")) +
      "</button></form>"
    );
  }

  function lensModalOpen() {
    var m = $("#lensModal");
    return !!(m && !m.hidden);
  }
  function setLensModal(open) {
    var m = $("#lensModal");
    if (!m) return;
    m.hidden = !open;
    if (open) renderLens();
    Array.prototype.forEach.call(document.querySelectorAll("[data-lens-open]"), function (btn) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  /* 후보를 눌러 상세로 간 뒤 뒤로 가면 원래 화면과 스마트렌즈 결과로 돌아옵니다 */
  var lensReturnView = null;
  function lensPushBack() {
    lensReturnView = bridge() && A.view ? A.view : null;
    try { history.pushState({ teafaiLens: 1 }, ""); } catch (e) {}
  }
  function lensHandleBack(e) {
    /* 연관 차종에서 원래 차로 돌아오는 뒤로 가기는 렌즈 복귀로 처리하지 않습니다 */
    if (e && e.state && (e.state.teafaiTeaBack || e.state.teafaiTea)) return;
    if (!lensReturnView && lensReturnView !== "") return;
    var view = lensReturnView;
    lensReturnView = null;
    if (view && bridge()) A.go(view);
    setLensModal(true);
  }

  function renderLens() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-lens-open]"), function (btn) {
      btn.title = t("lens.title");
      btn.setAttribute("aria-label", t("lens.title"));
      btn.setAttribute("aria-expanded", lensModalOpen() ? "true" : "false");
    });
    renderLensInto($("#lensMount"));
  }

  function renderLensInto(mount) {
    if (!mount) return;
    mount.innerHTML =
      '<div class="lens-card">' +
      '<div class="lens-head"><svg width="17" height="17"><use href="#ic-camera"/></svg><b>' +
      esc(t("lens.title")) +
      "</b></div>" +
      '<p class="lens-lead">' +
      esc(t("lens.lead")) +
      "</p>" +
      '<p class="lens-note lens-tip">' +
      esc(camT("tip")) +
      "</p>" +
      (rank() < 1 ? camLockHtml() : "") +
      '<div class="lens-actions">' +
      '<label class="lens-btn primary"><svg width="14" height="14"><use href="#ic-camera"/></svg>' +
      esc(t("lens.shoot")) +
      '<input type="file" accept="image/*" capture="environment" class="lens-camera-input" /></label>' +
      '<label class="lens-btn"><svg width="14" height="14"><use href="#ic-bag"/></svg>' +
      esc(t("lens.pick")) +
      '<input type="file" accept="image/*" class="lens-file-input" /></label>' +
      "</div>" +
      '<p class="lens-note lens-remaining">' +
      esc(camT("remain", { n: camRemaining() })) +
      "</p>" +
      apiUsageHtml() +
      (lensState.preview
        ? '<div class="lens-preview"><img src="' +
          esc(lensState.preview) +
          '" alt="" />' +
          (lensState.busy
            ? '<span class="lens-empty">' + esc(t("lens.reading")) + "</span>"
            : "") +
          "</div>"
        : "") +
      lensResultHtml() +
      '<p class="lens-note">' +
      esc(camT("privacy")) +
      "</p>" +
      "</div>";
    refreshApiUsage(mount);

    [".lens-camera-input", ".lens-file-input"].forEach(function (sel) {
      var input = $(sel, mount);
      if (input) {
        input.addEventListener("change", function () {
          var file = input.files && input.files[0];
          if (file) readLensImage(file);
        });
      }
    });
    var regBtn = $("[data-lens-register]", mount);
    if (regBtn) {
      regBtn.addEventListener("click", function () {
        lensState.register = true;
        renderLens();
      });
    }
    Array.prototype.forEach.call(mount.querySelectorAll("[data-cam-tea]"), function (btn) {
      btn.addEventListener("click", function () {
        lensPushBack();
        setLensModal(false);
        if (bridge() && A.openTea) A.openTea(btn.getAttribute("data-cam-tea"), true);
      });
    });
    Array.prototype.forEach.call(mount.querySelectorAll("[data-cam-item]"), function (btn) {
      btn.addEventListener("click", function () {
        lensPushBack();
        setLensModal(false);
        openStoreItem(btn.getAttribute("data-cam-item"));
      });
    });
    var reqBtn = $("[data-cam-request]", mount);
    if (reqBtn) {
      reqBtn.addEventListener("click", function () {
        var cam = lensState.cam || {};
        var texts = cam.texts || [];
        var name = "";
        for (var i = 0; i < texts.length; i++) {
          var line = String(texts[i] || "").trim();
          if (line.length >= 2 && !/^[0-9\s.,-]+$/.test(line)) { name = line; break; }
        }
        var send = function (dataUrl) {
          setLensModal(false);
          if (bridge() && A.requestMissingTea) {
            A.requestMissingTea({ name: name, texts: texts, photoDataUrl: dataUrl || null });
          }
        };
        if (lensState.file) {
          camShrink(lensState.file).then(function (b64) {
            send(b64 ? "data:image/jpeg;base64," + b64 : null);
          }).catch(function () { send(null); });
        } else {
          send(null);
        }
      });
    }
    var form = $(".lens-form", mount);
    if (form) form.addEventListener("submit", submitLensProduct);
  }

  /* 사진에서 읽을 수 있는 것(바코드)은 읽고, 나머지는 제품명으로 찾습니다.
     실제 이미지 인식(Vision API)은 아직 연결하지 않았고 화면에 그렇게 적습니다. */
  function readLensImage(file) {
    lensState.file = file;
    lensState.busy = true;
    lensState.done = false;
    lensState.hits = [];
    lensState.barcode = null;
    lensState.cam = null;
    try {
      lensState.preview = URL.createObjectURL(file);
    } catch (e) {
      lensState.preview = null;
    }
    renderLens();

    var finish = function () {
      lensState.busy = false;
      lensState.done = true;
      renderLens();
    };

    var detect = function () {
      if (!("BarcodeDetector" in window)) return Promise.resolve(null);
      var detector;
      try {
        detector = new window.BarcodeDetector();
      } catch (e) {
        return Promise.resolve(null);
      }
      return detector
        .detect(file)
        .then(function (codes) {
          if (codes && codes.length) return String(codes[0].rawValue || "");
          return null;
        })
        .catch(function () {
          return null;
        });
    };

    Promise.all([
      detect().catch(function () { return null; }),
      camRecognize(file).catch(function () { return { state: "prep" }; })
    ]).then(function (res) {
      var code = res[0];
      if (code) {
        lensState.barcode = code;
        lensState.hits = bagHits(code);
      }
      lensState.cam = res[1];
      finish();
    }).catch(finish);
  }

  function submitLensProduct(e) {
    e.preventDefault();
    var formEl = e.target;
    var nameEl = $(".lens-name", formEl);
    var name = nameEl ? nameEl.value.trim() : "";
    if (!name) {
      if (nameEl) nameEl.focus();
      return;
    }
    var brandEl = $(".lens-brand", formEl);
    var typeEl = $(".lens-type", formEl);
    var noteEl = $(".lens-note-input", formEl);
    var entry = {
      id: "tb" + Date.now().toString(36),
      name: name.slice(0, 60),
      brand: brandEl ? brandEl.value.trim().slice(0, 40) : "",
      type: typeEl ? typeEl.value : "",
      note: noteEl ? noteEl.value.trim().slice(0, 200) : "",
      barcode: lensState.barcode || "",
      createdAt: Date.now(),
      lang: lang()
    };
    var list = storeGet("teafai.submissions.v1", []);
    if (!Array.isArray(list)) list = [];
    list.push(entry);
    storeSet("teafai.submissions.v1", list);
    renderLens();

    if (window.TeaFaiSupabase && window.TeaFaiSupabase.isConfigured && window.TeaFaiSupabase.isConfigured()) {
      window.TeaFaiSupabase.submitTeaBag(entry).then(function (res) {
        toast(res && res.ok ? t("lens.regOk") : t("lens.regLocal"));
      });
    } else {
      toast(t("lens.regLocal"));
    }
    lensState.register = false;
    lensState.done = false;
    lensState.hits = [];
    renderLens();
  }

  /* ---------------- 회원 등급 3단계 ----------------
     개인(1,900) ⊂ 찻집(11,900) ⊂ 제조사(21,900) — 위 등급은 아래 등급의 기능을 모두 포함합니다.
     결제는 Google Play 인앱 정기구독 상품으로 엽니다. */
  var MEMBER_KEY = "teafai.member.v1";
  /* 회원 게이팅 활성화 스위치 — Play Console에 구독 상품 3개를 등록·활성화한 뒤
     true로 바꾸면 파트너 목록 잠금과 구독 버튼이 켜집니다. 꺼져 있는 동안은
     오픈 무료 기간으로 전 기능이 열립니다. */
  var MEMBERSHIP_LIVE = true;
  function membershipLive() {
    return MEMBERSHIP_LIVE;
  }
  var SKU = {
    personal: "teakipedia_personal_monthly",
    teahouse: "teakipedia_teahouse_monthly",
    maker: "teakipedia_maker_monthly"
  };
  /* 연간 구독 — 월간의 10개월 값(2개월 무료). 등급은 월간과 동일합니다. */
  var SKU_ANNUAL = {
    personal: "teakipedia_personal_annual",
    teahouse: "teakipedia_teahouse_annual",
    maker: "teakipedia_maker_annual"
  };
  var billingPeriod = "monthly";
  try {
    if (window.localStorage.getItem("teafai.billingPeriod.v1") === "annual") billingPeriod = "annual";
  } catch (e) {}
  function skuFor(plan) {
    var table = billingPeriod === "annual" ? SKU_ANNUAL : SKU;
    return table[plan] || table.personal;
  }
  var PLAN_ORDER = ["personal", "teahouse", "maker"];
  var RANK = { none: 0, personal: 1, teahouse: 2, maker: 3 };
  var LEGACY = { member: "personal", partner: "teahouse" };

  function memberState() {
    var s = storeGet(MEMBER_KEY, null);
    if (!s) return { plan: "none", rank: 0 };
    var plan = LEGACY[s.plan] || s.plan;
    if (RANK[plan] == null) return { plan: "none", rank: 0 };
    s.plan = plan;
    s.rank = RANK[plan];
    return s;
  }
  function rank() {
    return memberState().rank || 0;
  }
  /* 개인 회원 이상 — 파트너 목록·지도 열람 */
  function unlocked() {
    return rank() >= 1;
  }
  /* 찻집 회원 이상 — 매장 정보·메뉴 업로드 */
  function canUploadShop() {
    return rank() >= 2;
  }
  /* 제조사 회원 — 자사 제품 업로드 */
  function shopPhotoMax() {
    return canUploadProduct() ? 5 : 3;
  }
  function canUploadProduct() {
    return rank() >= 3;
  }

  /* Google Play 디지털 상품 서비스 어댑터 — 안드로이드 앱(TWA)에서만 열립니다. */
  function playService() {
    if (!("getDigitalGoodsService" in window)) return Promise.resolve(null);
    try {
      return Promise.resolve(window.getDigitalGoodsService("https://play.google.com/billing")).catch(function () {
        return null;
      });
    } catch (e) {
      return Promise.resolve(null);
    }
  }

  /* 헤더 버전 배지 — 웹에서 앱 버전을 직접 읽을 수 없어 결제 서비스
     사용 가능 여부로 판정합니다.
       결제 서비스 가능 = Play Billing이 들어간 1.2.6 이상
       결제 서비스 불가 = 1.2.3 이하 구버전 앱 또는 일반 브라우저
     새 빌드가 나오면 아래 두 숫자만 바꾸면 됩니다. */
  var VERSION_WITH_BILLING = "1.2.6";
  var VERSION_WITHOUT_BILLING = "1.2.3";
  var versionIsLatest = null; /* null = 판정 전(배지 숨김), true = 최신, false = 구버전 */
  function paintVersionBadge() {
    var el = document.getElementById("brandVersion");
    if (!el || versionIsLatest === null) return;
    var version = versionIsLatest ? VERSION_WITH_BILLING : VERSION_WITHOUT_BILLING;
    var label = versionIsLatest ? version + " (" + t("brand.latest") + ")" : version;
    el.textContent = label;
    el.setAttribute("aria-label", label);
    el.hidden = false;
  }
  function renderVersionBadge() {
    playService().then(function (service) {
      versionIsLatest = !!service;
      paintVersionBadge();
    });
  }

  function savePlan(plan, sku, source) {
    storeSet(MEMBER_KEY, { plan: plan, sku: sku, since: Date.now(), source: source });
  }

  function checkPurchases() {
    return playService().then(function (service) {
      if (!service) return { ok: false, reason: "no_service" };
      return service
        .listPurchases()
        .then(function (purchases) {
          var list = purchases || [];
          var best = null;
          var bestSku = null;
          for (var i = 0; i < list.length; i++) {
            var sku = list[i].itemId || list[i].sku || "";
            for (var k = 0; k < PLAN_ORDER.length; k++) {
              if (sku === SKU[PLAN_ORDER[k]] || sku === SKU_ANNUAL[PLAN_ORDER[k]]) {
                if (!best || RANK[PLAN_ORDER[k]] > RANK[best]) {
                  best = PLAN_ORDER[k];
                  bestSku = sku;
                }
              }
            }
          }
          if (best) {
            savePlan(best, bestSku, "play");
            return { ok: true, plan: best };
          }
          return { ok: false, reason: "none" };
        })
        .catch(function () {
          return { ok: false, reason: "error" };
        });
    });
  }

  function startSubscribe(plan) {
    toast(t("member.checking"));
    checkPurchases().then(function (res) {
      if (res.ok) {
        toast(t("member.unlocked"));
        renderMemberPanel();
        if (bridge()) A.renderPartnerShops();
        return;
      }
      playService().then(function (service) {
        if (!service) {
          toast(t("member.playMissing"));
          return;
        }
        /* Digital Goods API + PaymentRequest로 Play 구독 결제 창을 엽니다.
           웹에서는 이 창이 열리지 않아 webNote 안내로 떨어집니다. */
        var sku = skuFor(plan);
        try {
          var req = new PaymentRequest(
            [
              {
                supportedMethods: "https://play.google.com/billing",
                data: { sku: sku }
              }
            ],
            { total: { label: "Teakipedia", amount: { currency: "KRW", value: "0" } } }
          );
          req
            .show()
            .then(function (resp) {
              var token =
                (resp.details && (resp.details.purchaseToken || resp.details.token)) || "";
              var done = function () {
                checkPurchases().then(function (r2) {
                  if (r2.ok) {
                    toast(t("member.unlocked"));
                    renderMemberPanel();
                    if (bridge()) A.renderPartnerShops();
                  }
                });
              };
              resp.complete("success").then(function () {
                if (token && typeof service.acknowledge === "function") {
                  service.acknowledge(token, "repeatable").then(done, done);
                } else {
                  done();
                }
              }, done);
            })
            .catch(function () {
              /* 사용자가 결제 창을 닫았습니다 */
            });
        } catch (e) {
          toast(t("member.webNote"));
        }
      });
    });
  }

  function planBoxHtml(plan) {
    var feats = [
      "member." + plan + "F1",
      "member." + plan + "F2",
      "member." + plan + "F3"
    ];
    return (
      '<div class="plan-box' +
      (plan === "maker" ? " biz" : "") +
      '"><div class="pb-top"><b>' +
      esc(t("member." + plan)) +
      '</b><span class="pb-price">' +
      esc(t("member." + plan + (billingPeriod === "annual" ? "PriceAnnual" : "Price"))) +
      '</span></div><span class="pb-claim">' +
      esc(earlyPriceT("claim")) +
      "</span>" +
      (billingPeriod === "annual"
        ? '<span class="pb-save">' + esc(t("member.annualSave")) + "</span>"
        : "") +
      (MEMBERSHIP_LIVE
        ? '<button class="btn btn-dark btn-block plan-sub" type="button" data-subscribe="' +
          plan +
          '">' +
          esc(t("member.subscribe")) +
          "</button>"
        : '<span class="pb-soon">' + esc(t("partner.soon")) + "</span>") +
      "<ul>" +
      feats
        .map(function (f) {
          return "<li>" + esc(t(f)) + "</li>";
        })
        .join("") +
      "</ul></div>"
    );
  }

  /* 소유자 전용 잠금 해제: 헤더 브랜드를 5번 연속 탭하면 코드 입력창이 열리고,
     코드가 맞으면 이 기기에서 제조사 회원(전 권한)으로 고정됩니다.
     checkPurchases는 구매가 있을 때만 상태를 쓰므로 소유자 상태를 덮지 않습니다. */
  (function ownerUnlock() {
    try {
      var brand = document.querySelector(".brand");
      if (!brand) return;
      var taps = 0,
        last = 0;
      brand.addEventListener("click", function () {
        var now = Date.now();
        taps = now - last < 600 ? taps + 1 : 1;
        last = now;
        if (taps < 5) return;
        taps = 0;
        var code = window.prompt("관리자 코드를 입력하세요");
        if (!code) return;
        code = code.trim();
        var S = window.TeaFaiSupabase;
        if (!S || typeof S.checkAdminCode !== "function") {
          if (typeof toast === "function") toast("서버에 연결할 수 없어 관리자 확인을 못 했습니다.");
          return;
        }
        S.checkAdminCode(code).then(function (ok) {
          if (ok) {
            try {
              window.localStorage.setItem("teafai.owner.v1", JSON.stringify({ code: code }));
            } catch (e) {}
            storeSet(MEMBER_KEY, { plan: "maker", sku: null, since: Date.now(), source: "owner" });
            if (typeof toast === "function") toast("관리자 권한이 켜졌습니다 — 다원 회원으로 고정됩니다.");
            renderMemberPanel();
            if (bridge() && bridge().renderPartnerShops) bridge().renderPartnerShops();
          } else if (typeof toast === "function") {
            toast("코드가 맞지 않습니다.");
          }
        });
      });
    } catch (e) {}
  })();

  /* MEMBERSHIP_LIVE가 꺼져 있는 동안은 오픈 무료 기간 — 잠금 없이 무료 안내를
     보여 줍니다. 켜지면 파트너 목록이 잠기고 요금제에 구독 버튼이 붙습니다. */

  /* 소유자 전용 등급 테스트: 관리자 코드 인증된 기기에서만 회원 패널에
     버튼이 보이고, 누를 때마다 무료 → 개인 → 찻집 → 제조사 순으로
     로컬 등급이 바뀝니다. 결제 창·잠금 동작 테스트용이며, 제조사로
     돌아오면 소유자 고정 상태로 복원됩니다. 일반 사용자에게는 안 보입니다. */
  function isOwnerDevice() {
    try {
      var raw = window.localStorage.getItem("teafai.owner.v1");
      if (raw && JSON.parse(raw).code) return true;
    } catch (e) {}
    var st = memberState();
    return st.source === "owner" || st.source === "owner-test";
  }
  var GRADE_TEST_ORDER = ["none", "personal", "teahouse", "maker"];
  var GRADE_TEST_LABEL = { none: "무료", personal: "개인 회원", teahouse: "찻집 회원", maker: "제조사(다원) 회원" };
  function gradeTestHtml() {
    if (!isOwnerDevice()) return "";
    var cur = memberState().plan;
    var next = GRADE_TEST_ORDER[(GRADE_TEST_ORDER.indexOf(cur) + 1) % GRADE_TEST_ORDER.length];
    return (
      '<div class="lock-card" style="margin-top:12px"><h3>등급 테스트 (소유자 전용)</h3>' +
      "<p>현재 등급: <b>" + GRADE_TEST_LABEL[cur] + "</b>. 버튼을 누르면 다음 등급으로 바뀝니다. " +
      "무료로 내리면 커뮤니티·내 기록 잠금과 구독 버튼이 보여 결제 창을 테스트할 수 있습니다.</p>" +
      '<button class="btn btn-dark btn-block" type="button" id="gradeTestBtn">' +
      GRADE_TEST_LABEL[next] + "(으)로 바꾸기</button></div>"
    );
  }
  function bindGradeTest(box) {
    var btn = box.querySelector("#gradeTestBtn");
    if (!btn) return;
    btn.addEventListener("click", function () {
      var cur = memberState().plan;
      var next = GRADE_TEST_ORDER[(GRADE_TEST_ORDER.indexOf(cur) + 1) % GRADE_TEST_ORDER.length];
      storeSet(MEMBER_KEY, {
        plan: next,
        sku: null,
        since: Date.now(),
        source: next === "maker" ? "owner" : "owner-test"
      });
      try {
        window.localStorage.setItem("teafai.gradeTest.v1", JSON.stringify({ plan: next }));
      } catch (e) {}
      if (typeof toast === "function") toast("등급 테스트: " + GRADE_TEST_LABEL[next] + " 상태입니다.");
      renderMemberPanel();
      if (bridge() && bridge().renderPartnerShops) bridge().renderPartnerShops();
    });
  }


  /* 소유자 기기는 처음 한 번 비구독(무료) 상태로 시작해 잠금·구독 버튼·
     결제 창을 바로 테스트할 수 있게 합니다. 등급 테스트 버튼으로 바꾼
     등급은 그대로 유지되며, 제조사로 되돌리면 소유자 고정으로 복원됩니다. */
  function applyGradeTestDefault() {
    if (!isOwnerDevice()) return;
    var flag = null;
    try {
      flag = JSON.parse(window.localStorage.getItem("teafai.gradeTest.v1") || "null");
    } catch (e) {}
    if (flag && GRADE_TEST_ORDER.indexOf(flag.plan) >= 0) return;
    storeSet(MEMBER_KEY, { plan: "none", sku: null, since: Date.now(), source: "owner-test" });
    try {
      window.localStorage.setItem("teafai.gradeTest.v1", JSON.stringify({ plan: "none" }));
    } catch (e) {}
  }

  function renderMemberPanel() {
    paintVersionBadge(); /* 언어 전환 시 rerender가 이 함수를 부르므로 배지 문구도 새 언어로 */
    var box = $("#memberPanel");
    var main = $("#partnerMain");
    if (main) main.hidden = MEMBERSHIP_LIVE && !unlocked();
    if (!box) return;
    var state = memberState();
    if (state.plan !== "none") {
      box.innerHTML =
        '<span class="member-state"><svg width="13" height="13"><use href="#ic-check"/></svg>' +
        esc(t("member.current")) +
        " · " +
        esc(t("member." + state.plan)) +
        "</span>" +
        '<p class="member-note">' +
        esc(t("member.upgrade")) +
        "</p>" +
        gradeTestHtml();
      bindGradeTest(box);
      renderUploads();
      renderPartnerMap();
      return;
    }

    box.innerHTML =
      '<div class="section-head"><h2>' +
      esc(t("partner.plansTitle")) +
      "</h2></div>" +
      (MEMBERSHIP_LIVE
        ? '<div class="lock-card"><h3>' +
          esc(t("member.lockTitle")) +
          "</h3><p>" +
          esc(t("member.lockBody")) +
          "</p></div>"
        : '<div class="lock-card free">' +
          '<span class="free-pill">' +
          esc(t("partner.freePill")) +
          "</span><h3>" +
          esc(t("member.freeTitle")) +
          "</h3><p>" +
          esc(t("member.freeBody")) +
          "</p></div>") +
      '<div class="plan-box free-box"><div class="pb-top"><b>' +
      esc(t("member.free")) +
      '</b></div><ul><li>' +
      esc(t("member.freeF1")) +
      "</li><li>" +
      esc(t("member.freeF2")) +
      "</li><li>" +
      esc(t("member.freeF3")) +
      "</li></ul></div>" +
      '<div class="billing-toggle" role="group" aria-label="' +
      esc(t("member.billingMonthly")) +
      " / " +
      esc(t("member.billingAnnual")) +
      '">' +
      '<button type="button" data-billing="monthly" class="' +
      (billingPeriod === "monthly" ? "on" : "") +
      '" aria-pressed="' +
      (billingPeriod === "monthly") +
      '">' +
      esc(t("member.billingMonthly")) +
      "</button>" +
      '<button type="button" data-billing="annual" class="' +
      (billingPeriod === "annual" ? "on" : "") +
      '" aria-pressed="' +
      (billingPeriod === "annual") +
      '">' +
      esc(t("member.billingAnnual")) +
      ' <span class="bt-save">' +
      esc(t("member.annualSave")) +
      "</span></button></div>" +
      '<div class="plan-grid three">' +
      PLAN_ORDER.map(planBoxHtml).join("") +
      "</div>" +
      '<div class="lock-card" style="margin-top:12px"><h3>' +
      esc(earlyPriceT("claim")) +
      "</h3><p>" +
      esc(earlyPriceT("body")) +
      "</p></div>" +
      (MEMBERSHIP_LIVE
        ? '<button class="btn btn-ghost btn-block" type="button" id="memberRestore">' +
          esc(t("member.restore")) +
          "</button>"
        : "") +
      '<p class="member-note">' +
      esc(t("member.priceNote")) +
      "</p>" +
      gradeTestHtml();
    bindGradeTest(box);

    var btoggles = box.querySelectorAll("[data-billing]");
    for (var b = 0; b < btoggles.length; b++) {
      btoggles[b].addEventListener("click", function () {
        billingPeriod = this.getAttribute("data-billing") === "annual" ? "annual" : "monthly";
        try {
          window.localStorage.setItem("teafai.billingPeriod.v1", billingPeriod);
        } catch (e) {}
        renderMemberPanel();
      });
    }
    var subs = box.querySelectorAll("[data-subscribe]");
    for (var i = 0; i < subs.length; i++) {
      subs[i].addEventListener("click", function () {
        startSubscribe(this.getAttribute("data-subscribe"));
      });
    }
    var restore = $("#memberRestore");
    if (restore) {
      restore.addEventListener("click", function () {
        toast(t("member.checking"));
        checkPurchases().then(function (res) {
          toast(res.ok ? t("member.unlocked") : t("member.none"));
          renderMemberPanel();
          if (bridge()) A.renderPartnerShops();
        });
      });
    }

    renderUploads();
    renderPartnerMap();
  }

  /* ---------------- 찻집 회원 · 제조사 회원 업로드 ---------------- */
  function renderUploads() {
    var mount = $("#bizMount");
    if (!mount) return;
    var shop = canUploadShop();
    var prod = canUploadProduct();
    if (!shop && !prod) {
      mount.innerHTML =
        '<div class="section-head"><h2>' +
        esc(t("upload.soonTitle")) +
        '</h2></div><p class="member-note" style="margin-top:-6px">' +
        esc(t("upload.soonBody")) +
        "</p>";
      return;
    }
    var openBtns =
      '<div class="biz-open-row">' +
      (shop
        ? '<button class="btn btn-dark" type="button" id="bizOpenShop" aria-expanded="false">' +
          esc(t("upload.btnShop")) +
          "</button>"
        : "") +
      (prod
        ? '<button class="btn btn-dark" type="button" id="bizOpenProd" aria-expanded="false">' +
          esc(t("upload.btnProd")) +
          "</button>"
        : "") +
      "</div>";
    var groupOpts = "";
    try {
      (D.use(lang()).groups || []).forEach(function (g) {
        groupOpts += '<option value="' + g.id + '">' + esc(g.name) + "</option>";
      });
    } catch (e) {}
    var cafOpts = '<option value=""></option>';
    ["none", "low", "mid", "high"].forEach(function (lv) {
      cafOpts += '<option value="' + lv + '">' + esc(t("caf." + lv)) + "</option>";
    });
    mount.innerHTML =
      openBtns +
      (shop
        ? '<div id="shopUploadWrap" hidden><div class="section-head"><h2>' +
          esc(t("upload.shopTitle")) +
          "</h2></div>" +
          '<p class="member-note" style="margin-top:-6px">' +
          esc(t("upload.shopLead")) +
          "</p>" +
          '<form class="form-card biz-form" id="shopForm" autocomplete="off">' +
          '<div class="field"><label for="upShopName">' +
          esc(t("upload.shopName")) +
          '</label><input id="upShopName" type="text" maxlength="80" required /></div>' +
          '<div class="field"><label for="upShopAddress">' +
          esc(t("upload.shopAddress")) +
          '</label><input id="upShopAddress" type="text" maxlength="200" required /></div>' +
          '<div class="field"><label for="upShopPlace">' +
          esc(t("upload.shopPlace")) +
          '</label><input id="upShopPlace" type="text" maxlength="200" /></div>' +
          '<div class="field"><label for="upShopHours">' +
          esc(t("upload.shopHours")) +
          '</label><input id="upShopHours" type="text" maxlength="120" placeholder="11:00-21:00" /></div>' +
          '<div class="field"><label for="upShopMenu">' +
          esc(t("upload.shopMenu")) +
          '</label><textarea id="upShopMenu" maxlength="600"></textarea><p class="field-hint">' +
          esc(t("upload.shopMenuHint")) +
          "</p></div>" +
          '<div class="field"><label for="upShopContact">' +
          esc(t("upload.shopContact")) +
          '</label><input id="upShopContact" type="text" maxlength="80" /></div>' +
          '<div class="field"><label for="upShopPhotos">' +
          esc(t("upload.shopPhotos")) +
          '</label><input id="upShopPhotos" type="file" accept="image/*" multiple /><p class="field-hint">' +
          esc(t("upload.shopPhotosHint", { n: shopPhotoMax() })) +
          '</p><div class="cert-preview" id="upShopPhotoPreview" hidden></div></div>' +
          '<button class="btn btn-dark btn-block" type="submit">' +
          esc(t("upload.shopSubmit")) +
          "</button></form></div>"
        : '<p class="member-note">' + esc(t("member.gateShop")) + "</p>") +
      (prod
        ? '<div id="prodUploadWrap" hidden><div class="section-head"><h2>' +
          esc(t("upload.prodTitle")) +
          "</h2></div>" +
          '<p class="member-note" style="margin-top:-6px">' +
          esc(t("upload.prodLead")) +
          "</p>" +
          '<form class="form-card biz-form" id="bizForm" autocomplete="off">' +
          '<div class="field"><label for="bizMaker">' +
          esc(t("upload.makerName")) +
          '</label><input id="bizMaker" type="text" maxlength="60" required /></div>' +
          '<div class="field"><label for="bizName">' +
          esc(t("upload.prodName")) +
          '</label><input id="bizName" type="text" maxlength="80" required /></div>' +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizKind">' +
          esc(t("upload.kind")) +
          '</label><select id="bizKind"><option value="leaf">' +
          esc(t("upload.kindLeaf")) +
          '</option><option value="bag">' +
          esc(t("upload.kindBag")) +
          '</option><option value="teaware">' +
          esc(t("upload.kindTeaware")) +
          '</option><option value="other">' +
          esc(t("upload.kindOther")) +
          "</option></select></div>" +
          "</div>" +
          '<div id="bizDetailFields">' +
          '<div class="section-head"><h3>' +
          esc(t("upload.detailSection")) +
          '</h3></div><p class="member-note" style="margin-top:-6px">' +
          esc(t("upload.detailSectionBody")) +
          "</p>" +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizGroup">' +
          esc(t("upload.fGroup")) +
          '</label><select id="bizGroup">' +
          groupOpts +
          "</select></div>" +
          '<div class="field"><label for="bizCountry">' +
          esc(t("upload.fCountry")) +
          '</label><input id="bizCountry" type="text" maxlength="60" /></div>' +
          "</div>" +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizSub">' +
          esc(t("upload.fSub")) +
          '</label><input id="bizSub" type="text" maxlength="80" /></div>' +
          '<div class="field"><label for="bizOneLine">' +
          esc(t("upload.fOneLine")) +
          '</label><input id="bizOneLine" type="text" maxlength="160" /></div>' +
          "</div>" +
          '<div class="field"><label for="bizDesc">' +
          esc(t("upload.fDesc")) +
          '</label><textarea id="bizDesc" maxlength="600"></textarea></div>' +
          '<div class="field"><label for="bizIngredients">' +
          esc(t("upload.fIngredients")) +
          '</label><textarea id="bizIngredients" maxlength="300"></textarea></div>' +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizOx">' +
          esc(t("upload.fOxidation")) +
          '</label><input id="bizOx" type="text" maxlength="30" /></div>' +
          '<div class="field"><label for="bizTemp">' +
          esc(t("upload.fTemp")) +
          '</label><input id="bizTemp" type="text" maxlength="30" /></div>' +
          "</div>" +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizLeafAmt">' +
          esc(t("upload.fLeaf")) +
          '</label><input id="bizLeafAmt" type="text" maxlength="30" /></div>' +
          '<div class="field"><label for="bizWater">' +
          esc(t("upload.fWater")) +
          '</label><input id="bizWater" type="text" maxlength="30" /></div>' +
          "</div>" +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizSteep">' +
          esc(t("upload.fSteep")) +
          '</label><input id="bizSteep" type="text" maxlength="30" /></div>' +
          '<div class="field"><label for="bizRounds">' +
          esc(t("upload.fRounds")) +
          '</label><input id="bizRounds" type="text" maxlength="30" /></div>' +
          "</div>" +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizCafLevel">' +
          esc(t("upload.fCafLevel")) +
          '</label><select id="bizCafLevel">' +
          cafOpts +
          "</select></div>" +
          '<div class="field"><label for="bizCafRange">' +
          esc(t("upload.fCafRange")) +
          '</label><input id="bizCafRange" type="text" maxlength="30" /></div>' +
          "</div>" +
          '<div class="field"><label for="bizProcess">' +
          esc(t("detail.process")) +
          '</label><textarea id="bizProcess" maxlength="400"></textarea></div>' +
          '<div class="field"><label for="bizStory">' +
          esc(t("detail.story")) +
          '</label><textarea id="bizStory" maxlength="400"></textarea></div>' +
          '<div class="field"><label for="bizFlavor">' +
          esc(t("detail.flavor")) +
          '</label><textarea id="bizFlavor" maxlength="300"></textarea></div>' +
          '<div class="field"><label for="bizPairing">' +
          esc(t("detail.pairing")) +
          '</label><textarea id="bizPairing" maxlength="300"></textarea></div>' +
          '<div class="field"><label for="bizKeep">' +
          esc(t("detail.keep")) +
          '</label><textarea id="bizKeep" maxlength="300"></textarea></div>' +
          '<div class="field"><label for="bizBrew">' +
          esc(t("detail.brew")) +
          '</label><textarea id="bizBrew" maxlength="300"></textarea></div>' +
          '<div class="field"><label for="bizPhoto">' +
          esc(t("upload.fProdPhoto")) +
          '</label><input id="bizPhoto" type="file" accept="image/*" /><div class="cert-preview" id="bizPhotoPreview" hidden></div></div>' +
          "</div>" +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizWeight">' +
          esc(t("upload.prodWeight")) +
          '</label><input id="bizWeight" type="text" maxlength="30" placeholder="100g" /></div>' +
          '<div class="field"><label for="bizOrigin">' +
          esc(t("upload.prodOrigin")) +
          '</label><input id="bizOrigin" type="text" maxlength="80" /></div>' +
          "</div>" +
          '<div class="form-grid">' +
          '<div class="field"><label for="bizPrice">' +
          esc(t("upload.prodPrice")) +
          '</label><input id="bizPrice" type="text" inputmode="numeric" maxlength="20" placeholder="30000" /></div>' +
          '<div class="field"><label for="bizStoreUrl">' +
          esc(t("upload.storeUrl")) +
          '</label><input id="bizStoreUrl" type="url" maxlength="300" placeholder="https://" required /></div>' +
          "</div>" +
          '<p class="member-note" style="margin-top:-6px">' +
          esc(t("upload.storeUrlHint")) +
          "</p>" +
          '<div class="field"><label for="bizNote">' +
          esc(t("upload.prodNote")) +
          '</label><textarea id="bizNote" maxlength="300"></textarea></div>' +
          '<button class="btn btn-dark btn-block" type="submit">' +
          esc(t("upload.prodSubmit")) +
          "</button></form></div>"
        : '<p class="member-note">' + esc(t("member.gateProduct")) + "</p>");

    var shopForm = $("#shopForm");
    if (shopForm) shopForm.addEventListener("submit", submitShopProfile);
    var shopPhotosInput = $("#upShopPhotos");
    if (shopPhotosInput) shopPhotosInput.addEventListener("change", onShopPhotosChange);
    var prodForm = $("#bizForm");
    if (prodForm) prodForm.addEventListener("submit", submitProduct);
    var prodPhoto = $("#bizPhoto");
    if (prodPhoto) prodPhoto.addEventListener("change", onBizPhotoChange);
    var openShopBtn = $("#bizOpenShop");
    if (openShopBtn)
      openShopBtn.addEventListener("click", function () {
        toggleUploadWrap("#shopUploadWrap", openShopBtn);
      });
    var openProdBtn = $("#bizOpenProd");
    if (openProdBtn)
      openProdBtn.addEventListener("click", function () {
        toggleUploadWrap("#prodUploadWrap", openProdBtn);
      });
  }

  function toggleUploadWrap(sel, btn) {
    var wrap = $(sel);
    if (!wrap) return;
    wrap.hidden = !wrap.hidden;
    if (btn) btn.setAttribute("aria-expanded", String(!wrap.hidden));
    if (!wrap.hidden) wrap.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  var productPhotoItem = null;
  function onBizPhotoChange() {
    var input = $("#bizPhoto");
    productPhotoItem = null;
    var prev = $("#bizPhotoPreview");
    if (prev) {
      prev.innerHTML = "";
      prev.hidden = true;
    }
    if (!input || !input.files || !input.files[0]) return;
    readShopPhoto(input.files[0], function (item) {
      if (!item) return;
      productPhotoItem = item;
      if (prev && item.dataUrl) {
        prev.innerHTML = '<img src="' + item.dataUrl + '" alt="" />';
        prev.hidden = false;
      }
    });
  }

  /* 매장 사진: 등급별 최대 장수(다실 3장·다원 5장), 올리기 전에 1200px JPEG로 줄여 둡니다 */
  var shopPhotoItems = [];
  function onShopPhotosChange() {
    var input = $("#upShopPhotos");
    var preview = $("#upShopPhotoPreview");
    shopPhotoItems = [];
    if (preview) {
      preview.innerHTML = "";
      preview.hidden = true;
    }
    if (!input || !input.files || !input.files.length) return;
    var maxPhotos = shopPhotoMax();
    if (input.files.length > maxPhotos)
      toast(t("upload.shopPhotosMax", { n: maxPhotos }));
    var files = Array.prototype.slice.call(input.files, 0, maxPhotos);
    files.forEach(function (file) {
      readShopPhoto(file, function (item) {
        if (!item) return;
        shopPhotoItems.push(item);
        if (preview) {
          if (item.dataUrl) {
            var im = document.createElement("img");
            im.src = item.dataUrl;
            im.alt = "";
            preview.appendChild(im);
          }
          var cap = document.createElement("span");
          cap.textContent = file.name;
          preview.appendChild(cap);
          preview.hidden = false;
        }
      });
    });
  }
  function readShopPhoto(file, done) {
    var url = URL.createObjectURL(file);
    var image = new Image();
    image.onload = function () {
      var dataUrl = null;
      try {
        var scale = Math.min(1, 1200 / Math.max(image.width, image.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        dataUrl = canvas.toDataURL("image/jpeg", 0.75);
      } catch (e) {
        dataUrl = null;
      }
      URL.revokeObjectURL(url);
      done({ file: file, dataUrl: dataUrl });
    };
    image.onerror = function () {
      URL.revokeObjectURL(url);
      done(null);
    };
    image.src = url;
  }

  function submitShopProfile(e) {
    e.preventDefault();
    if (!canUploadShop()) {
      toast(t("member.gateShop"));
      return;
    }
    var nameEl = $("#upShopName");
    var name = nameEl ? nameEl.value.trim() : "";
    if (!name) {
      if (nameEl) nameEl.focus();
      return;
    }
    var entry = {
      id: "sh" + Date.now().toString(36),
      shopName: name.slice(0, 80),
      address: ($("#upShopAddress") ? $("#upShopAddress").value.trim() : "").slice(0, 200),
      place: ($("#upShopPlace") ? $("#upShopPlace").value.trim() : "").slice(0, 200),
      hours: ($("#upShopHours") ? $("#upShopHours").value.trim() : "").slice(0, 120),
      menu: ($("#upShopMenu") ? $("#upShopMenu").value.trim() : "")
        .split(/\r?\n/)
        .map(function (line) { return line.trim(); })
        .filter(Boolean)
        .slice(0, 10)
        .join("\n")
        .slice(0, 600),
      contact: ($("#upShopContact") ? $("#upShopContact").value.trim() : "").slice(0, 80),
      photos: [],
      plan: memberState().plan,
      createdAt: Date.now(),
      lang: lang()
    };
    var form = e.target;
    var btn = form.querySelector('button[type="submit"]');
    var finish = function () {
      var list = storeGet("teafai.shop_uploads.v1", []);
      if (!Array.isArray(list)) list = [];
      list.push(entry);
      storeSet("teafai.shop_uploads.v1", list);

      if (window.TeaFaiSupabase && window.TeaFaiSupabase.isConfigured && window.TeaFaiSupabase.isConfigured()) {
        window.TeaFaiSupabase.submitShopUpload(entry).then(function (res) {
          toast(res && res.ok ? t("upload.shopOk") : t("upload.shopFail"));
        });
      } else {
        toast(t("upload.shopOk"));
      }
      shopPhotoItems = [];
      form.reset();
      var preview = $("#upShopPhotoPreview");
      if (preview) {
        preview.innerHTML = "";
        preview.hidden = true;
      }
      if (btn) btn.disabled = false;
    };
    /* 사진이 있으면 먼저 Storage에 올리고 경로를 신청에 남깁니다(실패해도 신청은 진행) */
    var items = shopPhotoItems.slice(0, shopPhotoMax());
    if (
      items.length &&
      window.TeaFaiSupabase &&
      window.TeaFaiSupabase.uploadShopPhoto &&
      window.TeaFaiSupabase.isConfigured &&
      window.TeaFaiSupabase.isConfigured()
    ) {
      if (btn) btn.disabled = true;
      var chain = Promise.resolve();
      items.forEach(function (item) {
        chain = chain.then(function () {
          return window.TeaFaiSupabase.uploadShopPhoto(item.file, item.dataUrl).then(function (up) {
            if (up && up.ok) entry.photos.push(up.path);
          });
        });
      });
      chain.then(finish, finish);
    } else {
      finish();
    }
  }

  function submitProduct(e) {
    e.preventDefault();
    if (!canUploadProduct()) {
      toast(t("member.gateProduct"));
      return;
    }
    var makerEl = $("#bizMaker");
    var maker = makerEl ? makerEl.value.trim() : "";
    if (!maker) {
      if (makerEl) makerEl.focus();
      return;
    }
    var nameEl = $("#bizName");
    var name = nameEl ? nameEl.value.trim() : "";
    if (!name) {
      if (nameEl) nameEl.focus();
      return;
    }
    var kind = $("#bizKind") ? $("#bizKind").value : "leaf";
    var storeUrlEl = $("#bizStoreUrl");
    var storeUrl = storeUrlEl ? storeUrlEl.value.trim() : "";
    if (!storeUrl || !/^https?:\/\//i.test(storeUrl)) {
      toast(t("upload.storeUrlRequired"));
      if (storeUrlEl) storeUrlEl.focus();
      return;
    }
    var entry = {
      id: "pz" + Date.now().toString(36),
      maker: maker.slice(0, 60),
      target: "db+store",
      price: $("#bizPrice") ? $("#bizPrice").value.trim().slice(0, 20) : "",
      storeUrl: storeUrl.slice(0, 300),
      name: name.slice(0, 80),
      kind: kind,
      weight: $("#bizWeight") ? $("#bizWeight").value.trim().slice(0, 30) : "",
      origin: $("#bizOrigin") ? $("#bizOrigin").value.trim().slice(0, 80) : "",
      note: $("#bizNote") ? $("#bizNote").value.trim().slice(0, 300) : "",
      createdAt: Date.now(),
      lang: lang()
    };
    {
      var gv = function (sel, max) {
        var el = $(sel);
        return el ? el.value.trim().slice(0, max) : "";
      };
      entry.tea = {
        group: gv("#bizGroup", 30),
        country: gv("#bizCountry", 60),
        sub: gv("#bizSub", 80),
        oneLine: gv("#bizOneLine", 160),
        oxidation: gv("#bizOx", 30),
        temp: gv("#bizTemp", 30),
        leaf: gv("#bizLeafAmt", 30),
        water: gv("#bizWater", 30),
        steep: gv("#bizSteep", 30),
        rounds: gv("#bizRounds", 30),
        cafLevel: gv("#bizCafLevel", 10),
        cafRange: gv("#bizCafRange", 30),
        process: gv("#bizProcess", 400),
        story: gv("#bizStory", 400),
        flavor: gv("#bizFlavor", 300),
        pairing: gv("#bizPairing", 300),
        keep: gv("#bizKeep", 300),
        brewTip: gv("#bizBrew", 300),
        desc: gv("#bizDesc", 600),
        ingredients: gv("#bizIngredients", 300)
      };
      entry.detail = entry.tea;
    }
    var form = e.target;
    var btn = form.querySelector('button[type="submit"]');
    var finish = function () {
      var list = storeGet("teafai.maker_products.v1", []);
      if (!Array.isArray(list)) list = [];
      list.push(entry);
      storeSet("teafai.maker_products.v1", list);

      if (window.TeaFaiSupabase && window.TeaFaiSupabase.isConfigured && window.TeaFaiSupabase.isConfigured()) {
        window.TeaFaiSupabase.submitMakerProduct(entry).then(function (res) {
          toast(res && res.ok ? t("upload.prodOk") : t("upload.prodFail"));
        });
      } else {
        toast(t("upload.prodOk"));
      }
      productPhotoItem = null;
      form.reset();
      var prev = $("#bizPhotoPreview");
      if (prev) {
        prev.innerHTML = "";
        prev.hidden = true;
      }
      if (btn) btn.disabled = false;
    };
    /* 제품 사진이 있으면 먼저 Storage에 올리고 경로를 신청에 남깁니다(실패해도 신청은 진행) */
    if (
      productPhotoItem &&
      window.TeaFaiSupabase &&
      window.TeaFaiSupabase.uploadProductPhoto &&
      window.TeaFaiSupabase.isConfigured &&
      window.TeaFaiSupabase.isConfigured()
    ) {
      if (btn) btn.disabled = true;
      window.TeaFaiSupabase.uploadProductPhoto(productPhotoItem.file, productPhotoItem.dataUrl).then(
        function (up) {
          if (up && up.ok) entry.photo = up.path;
          finish();
        },
        function () {
          finish();
        }
      );
    } else {
      finish();
    }
  }

  /* ---------------- 파트너 지도 (Leaflet + OpenStreetMap) ----------------
     shops.json의 lat/lng로 파트너 매장을 지도에 표시합니다.
     Leaflet은 CDN에서 동적으로 불러오고, 실패하면 지도만 숨깁니다. */
  var partnerMap = null;
  var partnerMapMarkers = [];
  var partnerRegionLayer = null;
  var partnerRegionCache = {};
  var partnerRegionToken = 0;
  var partnerMeMarker = null;
  var partnerLocateBound = false;

  /* 현재 위치 버튼 — 누르면 기기 위치로 지도를 이동하고 내 위치를 표시합니다 */
  function bindPartnerLocate() {
    var btn = document.getElementById("partnerLocate");
    if (!btn || partnerLocateBound) return;
    partnerLocateBound = true;
    btn.addEventListener("click", function () {
      if (!navigator.geolocation) {
        toast(t("partner.locateFail"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          var ll = [pos.coords.latitude, pos.coords.longitude];
          var tries = 0;
          (function place() {
            if (partnerMap && window.L) {
              partnerMap.setView(ll, 15);
              if (partnerMeMarker) partnerMap.removeLayer(partnerMeMarker);
              var meIcon = L.divIcon({
                className: "me-dot-wrap",
                html: '<span class="me-dot-pulse"></span><span class="me-dot-core"></span>',
                iconSize: [44, 44],
                iconAnchor: [22, 22]
              });
              partnerMeMarker = L.marker(ll, { icon: meIcon, zIndexOffset: 1000 })
                .addTo(partnerMap)
                .bindPopup(esc(t("partner.locate")));
            } else if (tries++ < 3) {
              renderPartnerMap();
              setTimeout(place, 1200);
            } else {
              toast(t("partner.locateFail"));
            }
          })();
        },
        function () {
          toast(t("partner.locateFail"));
        },
        { timeout: 10000, maximumAge: 60000 }
      );
    });
  }

  /* 사용자 국가 추정 — 위치 권한 없이 기기 시간대·언어 지역으로 판단합니다.
     구독자의 국가에 입점 파트너가 있으면 그 국가 지도를 먼저 보여 줍니다. */
  var TZ_COUNTRY = {
    "Asia/Seoul": "KR", "Asia/Shanghai": "CN", "Asia/Chongqing": "CN",
    "Asia/Taipei": "TW", "Asia/Hong_Kong": "HK", "Asia/Tokyo": "JP",
    "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Bangkok": "TH",
    "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN", "Asia/Jakarta": "ID",
    "Asia/Kuala_Lumpur": "MY", "Asia/Singapore": "SG", "Asia/Manila": "PH",
    "Asia/Dubai": "AE", "Europe/Istanbul": "TR", "Asia/Istanbul": "TR",
    "Europe/Madrid": "ES", "Europe/Paris": "FR", "Europe/Moscow": "RU",
    "Europe/London": "GB", "Europe/Berlin": "DE", "America/New_York": "US",
    "America/Chicago": "US", "America/Denver": "US", "America/Los_Angeles": "US",
    "America/Anchorage": "US", "Pacific/Honolulu": "US", "America/Toronto": "CA",
    "America/Vancouver": "CA", "America/Mexico_City": "MX",
    "America/Sao_Paulo": "BR", "Australia/Sydney": "AU", "Australia/Perth": "AU",
    "Pacific/Auckland": "NZ"
  };
  function userCountry() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (TZ_COUNTRY[tz]) return TZ_COUNTRY[tz];
      if (tz.indexOf("America/") === 0) return "US";
      if (tz.indexOf("Australia/") === 0) return "AU";
    } catch (e) {}
    try {
      var loc = navigator.language || "";
      var parts = loc.split("-");
      if (parts.length > 1) return parts[parts.length - 1].toUpperCase();
    } catch (e) {}
    return "";
  }

  function loadLeaflet() {
    return new Promise(function (resolve) {
      if (window.L) return resolve(true);
      try {
        var css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(css);
        var sc = document.createElement("script");
        sc.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
        sc.onload = function () {
          resolve(!!window.L);
        };
        sc.onerror = function () {
          resolve(false);
        };
        document.head.appendChild(sc);
      } catch (e) {
        resolve(false);
      }
    });
  }

  /* 선택한 지역의 행정구역 경계를 OpenStreetMap(Nominatim)에서 받아
     대비되는 색으로 채워 강조합니다. 전체 지역이면 강조를 지웁니다.
     경계를 못 받으면 지도만 그대로 두고 조용히 넘어갑니다. */
  function highlightPartnerRegion(A) {
    var region = A && A.partnerRegion ? A.partnerRegion() : "all";
    var token = ++partnerRegionToken;
    function clear() {
      if (partnerRegionLayer && partnerMap) partnerMap.removeLayer(partnerRegionLayer);
      partnerRegionLayer = null;
    }
    if (!region || region === "all" || !partnerMap || !window.L) {
      clear();
      return;
    }
    function draw(geo) {
      if (token !== partnerRegionToken || !partnerMap) return;
      clear();
      partnerRegionLayer = L.geoJSON(geo, {
        style: {
          color: "#d32f2f",
          weight: 3,
          opacity: 0.95,
          fillColor: "#ff5722",
          fillOpacity: 0.28
        },
        interactive: false
      }).addTo(partnerMap);
      try {
        partnerMap.fitBounds(partnerRegionLayer.getBounds(), { padding: [20, 20] });
      } catch (e) {}
    }
    if (partnerRegionCache[region]) {
      draw(partnerRegionCache[region]);
      return;
    }
    var url =
      "https://nominatim.openstreetmap.org/search?format=jsonv2&polygon_geojson=1&polygon_threshold=0.0005&limit=1&q=" +
      encodeURIComponent(region);
    fetch(url, { headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) {
        var geo = rows && rows[0] && rows[0].geojson;
        if (!geo || (geo.type !== "Polygon" && geo.type !== "MultiPolygon")) return;
        partnerRegionCache[region] = geo;
        draw(geo);
      })
      .catch(function () {});
  }

  function renderPartnerMap() {
    try {
      var el = document.getElementById("partnerMap");
      if (!el) return;
      var A = bridge();
      if (!A || !A.partner) return;
      var shops = (A.partner.shops || []).filter(function (sh) {
        return typeof sh.lat === "number" && typeof sh.lng === "number";
      });
      if (!shops.length) {
        el.hidden = true;
        return;
      }
      el.hidden = false;
      bindPartnerLocate();
      loadLeaflet().then(function (ok) {
        if (!ok || !window.L) {
          el.hidden = true;
          return;
        }
        if (!partnerMap) {
          partnerMap = L.map(el, { scrollWheelZoom: false });
          L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap"
          }).addTo(partnerMap);
        }
        partnerMapMarkers.forEach(function (m) {
          partnerMap.removeLayer(m);
        });
        partnerMapMarkers = [];
        var pts = [];
        shops.forEach(function (sh) {
          var name = A.l10n ? A.l10n(sh.name) : (sh.name && (sh.name[lang()] || sh.name.ko)) || "";
          var addr = A.l10n ? A.l10n(sh.address) : "";
          var html = "<b>" + esc(name) + "</b>";
          if (addr) html += "<br>" + esc(addr);
          if (sh.maps && sh.maps.naver) {
            html +=
              '<br><a href="' +
              sh.maps.naver +
              '" target="_blank" rel="noopener">Naver Map</a>';
          }
          var m = L.marker([sh.lat, sh.lng]).addTo(partnerMap).bindPopup(html);
          partnerMapMarkers.push(m);
          pts.push([sh.lat, sh.lng]);
        });
        var uc = userCountry();
        var home = shops.filter(function (sh) {
          return (sh.country || "KR") === uc;
        });
        var focus = home.length
          ? home.map(function (sh) {
              return [sh.lat, sh.lng];
            })
          : pts;
        if (focus.length === 1) partnerMap.setView(focus[0], 13);
        else if (focus.length > 1) partnerMap.fitBounds(focus, { padding: [24, 24] });
        highlightPartnerRegion(A);
        setTimeout(function () {
          if (partnerMap) partnerMap.invalidateSize();
        }, 80);
      });
    } catch (e) {
      /* 지도는 부가 기능 — 실패해도 파트너 탭은 그대로 씁니다 */
    }
  }

  /* ---------------- 시작 ---------------- */
  /* init은 app.js와 이 파일 양쪽에서 불릴 수 있어 한 번만 실행합니다.
     두 번 실행되면 카메라 버튼 클릭 핸들러가 두 개 붙어 한 번 눌러도
     열렸다 바로 닫혀 반응이 없어 보입니다. */
  var inited = false;
  function init() {
    if (inited) return;
    inited = true;
    bridge();
    renderVersionBadge();
    applyGradeTestDefault();
    var storeInput = $("#storeSearchInput");
    if (storeInput) {
      storeInput.addEventListener("input", function () {
        storeState.q = storeInput.value;
        storeState.bagId = null;
        storeState.itemId = null;
        renderStore();
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll("[data-lens-open]"), function (btn) {
      btn.addEventListener("click", function () { setLensModal(true); });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-lens-close]"), function (btn) {
      btn.addEventListener("click", function () { setLensModal(false); });
    });
    window.addEventListener("popstate", lensHandleBack);
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest(".tab")) lensReturnView = null;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lensModalOpen()) setLensModal(false);
    });
    document.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-member-plans]") && lensModalOpen()) setLensModal(false);
    });
    renderStore();
    renderLens();
    renderMemberPanel();
    /* 이미 구독 중인 사용자는 앱을 열 때 등급을 복원합니다.
       소유자 등급 테스트 중에는 테스트 등급을 덮지 않습니다. */
    if (!isOwnerDevice()) {
      checkPurchases().then(function (res) {
        if (res.ok) renderMemberPanel();
      });
    }
  }

  window.TeaFaiExtra = {
    init: init,
    renderStore: renderStore,
    renderLens: renderLens,
    renderMemberPanel: renderMemberPanel,
    renderPartnerMap: renderPartnerMap,
    userCountry: userCountry,
    partnerMapCenter: function () {
      return partnerMap ? partnerMap.getCenter() : null;
    },
    openStoreFor: openStoreFor,
    coupangOK: coupangOK,
    openStoreForBag: openStoreForBag,
    unlocked: unlocked,
    canUploadShop: canUploadShop,
    canUploadProduct: canUploadProduct,
    memberState: memberState,
    membershipLive: membershipLive,
    rank: rank,
    checkPurchases: checkPurchases
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      window.setTimeout(init, 0);
    });
  } else {
    window.setTimeout(init, 0);
  }
})();
