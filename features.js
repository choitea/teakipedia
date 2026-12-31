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

  /* ---------------- 기타 — 밀크티·홍차 완제품 (쿠팡파트너스 직접 링크) ----------------
     직접 링크가 있는 품목만 스토어에 올립니다 (2026-12-14 CHOI 지시로
     검색 링크 제품은 삭제). */
  var FINISHED = [
    {
      id: "milk-hongkong",
      q: "홍콩 밀크티",
      title: { ko: "홍콩식 밀크티 (완제품·분말)", en: "Hong Kong style milk tea", "zh-CN": "港式奶茶", "zh-TW": "港式奶茶", ja: "香港式ミルクティー", yue: "港式奶茶（現成·粉）", si: "හොංකොං විලාසයේ කිරි තේ", bn: "হংকং-ধাঁচের মিল্ক টি" },
      note: { ko: "진한 홍차에 연유를 넣은 홍콩식", en: "Strong black tea with evaporated milk", "zh-CN": "浓红茶加淡奶", "zh-TW": "濃紅茶加淡奶", yue: "濃紅茶加淡奶嘅港式", si: "වාෂ්පීකරණය කළ කිරි සමඟ ශක්තිමත් කළු තේ", bn: "বাষ্পীভূত দুধসহ কড়া কালো চা" },
      url: "https://link.coupang.com/a/iR15M5wWbI",
      price: 6080,
      thumb: "images/store/fin-milk-hongkong.jpg"
    },
    {
      id: "milk-powder",
      q: "밀크티 파우더",
      title: { ko: "밀크티 파우더·베이스", en: "Milk tea powder or base", "zh-CN": "奶茶粉·基底", "zh-TW": "奶茶粉·基底", ja: "ミルクティーパウダー", yue: "奶茶粉·基底", si: "කිරි තේ කුඩු හෝ පාදම", bn: "মিল্ক টি পাউডার বা বেস" },
      note: { ko: "집에서 밀크티 만들 때 쓰는 베이스", en: "For making milk tea at home", "zh-CN": "在家做奶茶用", "zh-TW": "在家做奶茶用", yue: "喺屋企整奶茶用嘅基底", si: "නිවසේ කිරි තේ සෑදීම සඳහා", bn: "বাড়িতে মিল্ক টি তৈরির জন্য" },
      url: "https://link.coupang.com/a/iR162uSjtI",
      price: 5780,
      thumb: "images/store/fin-milk-powder.jpg"
    },
    {
      id: "milk-tapioca",
      q: "타피오카 펄",
      title: { ko: "타피오카 펄 (버블티)", en: "Tapioca pearls for bubble tea", "zh-CN": "珍珠粉圆", "zh-TW": "珍珠粉圓", ja: "タピオカパール", yue: "珍珠（珍珠奶茶用）", si: "බුබුළු තේ සඳහා ටැපියෝකා ඇට", bn: "বাবল টির জন্য ট্যাপিওকা পার্ল" },
      note: { ko: "버블티용 펄", en: "Pearls for bubble tea", "zh-CN": "做珍珠奶茶用", "zh-TW": "做珍珠奶茶用", yue: "整珍珠奶茶用嘅珍珠", si: "බුබුළු තේ සඳහා ඇට", bn: "বাবল টির পার্ল" },
      url: "https://link.coupang.com/a/iR18jIvX3s",
      price: 8700,
      thumb: "images/store/fin-milk-tapioca.jpg"
    },
    {
      id: "milk-evap",
      q: "연유",
      title: { ko: "연유 (홍콩 밀크티용)", en: "Evaporated milk", "zh-CN": "淡奶", "zh-TW": "淡奶", ja: "エバミルク", yue: "淡奶（港式奶茶用）", si: "වාෂ්පීකරණය කළ කිරි", bn: "বাষ্পীভূত দুধ" },
      note: { ko: "홍콩 밀크티의 진한 맛", en: "The body of Hong Kong milk tea", "zh-CN": "港式奶茶的厚度", "zh-TW": "港式奶茶的厚度", yue: "港式奶茶嘅厚度", si: "හොංකොං කිරි තේ හි ශරීරය", bn: "হংকং মিল্ক টির মূল ভিত্তি" },
      url: "https://link.coupang.com/a/iR19scSVy0",
      price: 5400,
      thumb: "images/store/fin-milk-evap.jpg"
    },
    {
      id: "black-ceylon-bag",
      q: "실론 홍차 티백",
      title: { ko: "실론 홍차 티백 (대용량)", en: "Ceylon black tea bags, large pack", "zh-CN": "锡兰红茶茶包（大包装）", "zh-TW": "錫蘭紅茶茶包（大包裝）", ja: "セイロン紅茶ティーバッグ", yue: "錫蘭紅茶茶包（大包）", si: "ලංකා කළු තේ බෑග්, විශාල ඇසුරුම", bn: "সিলন কালো চায়ের টি ব্যাগ, বড় প্যাক" },
      note: { ko: "밀크티 베이스로 좋은 진한 홍차", en: "A strong tea for milk tea", "zh-CN": "适合做奶茶基底", "zh-TW": "適合做奶茶基底", yue: "啱做奶茶基底嘅濃紅茶", si: "කිරි තේ සඳහා ශක්තිමත් තේ වර්ගයක්", bn: "মিল্ক টির জন্য কড়া চা" },
      url: "https://link.coupang.com/a/iR2aEhJymG",
      price: 18900,
      thumb: "images/store/fin-black-ceylon-bag.jpg"
    },
    {
      id: "black-assam-bag",
      q: "아쌈 홍차",
      title: { ko: "아쌈 홍차", en: "Assam black tea", "zh-CN": "阿萨姆红茶", "zh-TW": "阿薩姆紅茶", ja: "アッサム紅茶", yue: "阿薩姆紅茶", si: "අසාම් කළු තේ", bn: "আসাম কালো চা" },
      note: { ko: "몰트 향이 진한 홍차", en: "Malty and full", "zh-CN": "麦芽香浓", "zh-TW": "麥芽香濃", yue: "麥芽香濃嘅紅茶", si: "මෝල්ට් රස සහ පිරුණු", bn: "মল্টি ও ভরপুর স্বাদ" },
      url: "https://link.coupang.com/a/iR2bNt6k2e",
      price: 8900,
      thumb: "images/store/fin-black-assam-bag.jpg"
    },
    {
      id: "black-earlgrey-bulk",
      q: "얼그레이 티백",
      title: { ko: "얼그레이 티백 (대용량)", en: "Earl Grey tea bags, large pack", "zh-CN": "伯爵茶包（大包装）", "zh-TW": "伯爵茶包（大包裝）", ja: "アールグレイ ティーバッグ", yue: "伯爵茶包（大包）", si: "අර්ල් ග්‍රේ තේ බෑග්, විශාල ඇසුරුම", bn: "আর্ল গ্রে টি ব্যাগ, বড় প্যাক" },
      note: { ko: "매일 마시는 베르가못 홍차", en: "Everyday bergamot black tea", "zh-CN": "日常佛手柑红茶", "zh-TW": "日常佛手柑紅茶", yue: "日日飲嘅佛手柑紅茶", si: "එදිනෙදා බර්ගමොට් කළු තේ", bn: "প্রতিদিনের বার্গামট কালো চা" },
      url: "https://link.coupang.com/a/iR2cSQYflY",
      price: 24900,
      thumb: "images/store/fin-black-earlgrey-bulk.jpg"
    },
    {
      id: "black-chai",
      q: "마살라 차이",
      title: { ko: "마살라 차이 (향신료 홍차)", en: "Masala chai", "zh-CN": "玛萨拉香料红茶", "zh-TW": "瑪薩拉香料紅茶", ja: "マサラチャイ", yue: "瑪薩拉香料茶", si: "මසාලා චායි", bn: "মাসালা চা" },
      note: { ko: "우유와 향신료를 넣어 끓이는 인도 홍차", en: "Indian spiced milk tea", "zh-CN": "印度香料奶茶", "zh-TW": "印度香料奶茶", yue: "加奶同香料一齊煲嘅印度紅茶", si: "ඉන්දියානු කුළුබඩු කිරි තේ", bn: "ভারতীয় মসলাদার দুধ চা" },
      url: "https://link.coupang.com/a/iR2dTAmlAO",
      price: 14400,
      thumb: "images/store/fin-black-chai.jpg"
    }
  ];


  /* ---------------- 스토어 상태 ---------------- */
  var storeState = { cat: "all", q: "", bagId: null, itemId: null, teaId: null };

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
        /* 다원 상품은 쿠팡이 아니라 회원이 올린 판매 링크로 바로 나갑니다 */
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
      /* 직접 링크가 없는 티백은 스토어에 올리지 않습니다 (2026-12-14 CHOI 지시:
         검색 링크 제품 삭제). 티백 백과 목록에는 그대로 남습니다. */
      if (!aff) return;
      out.push({
        id: "bag-" + bag.id,
        cat: "bag",
        paid: true,
        badge: t("store.catBag"),
        title: (brand ? brand + " · " : "") + name,
        match: brand + " " + allText(bag.brand) + " " + allText(bag.name),
        sub: t("bag.brew", { temp: bag.temp, dur: fmtDur(bag.seconds) }),
        price: (aff && aff.price) || null,
        url: cok ? String(aff.url) : googleShopUrl((brand ? brand + " " : "") + enTitle(bag.name) + " tea bags"),
        google: !cok,
        thumb: (aff && aff.thumb) || bag.thumb || (bag.photo && bag.photo.f) || null
      });
    });

    FINISHED.forEach(function (f) {
      if (!f.url) return;
      out.push({
        id: "fin-" + f.id,
        cat: "milk",
        paid: true,
        badge: t("store.catMilk"),
        title: normTitle(f.title),
        match: (f.q || "") + " " + allText(f.title) + " " + allText(f.note),
        sub: normTitle(f.note),
        price: f.price || null,
        url: cok ? String(f.url) : googleShopUrl(enTitle(f.title)),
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
      if (storeState.teaId && !(it.teaIds && it.teaIds.indexOf(storeState.teaId) >= 0)) return false;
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
        storeState.teaId = null;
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

  /* 백과의 "이 차 사기" → 스토어에서 이 차에 직접 연결된 상품만 보여 줍니다 */
  function openStoreFor(teaId) {
    storeState.cat = "all";
    storeState.bagId = null;
    storeState.itemId = null;
    storeState.teaId = teaId;
    storeState.q = "";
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
    storeState.teaId = null;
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
    storeState.teaId = null;
    storeState.itemId = itemId;
    renderStore();
    if (bridge()) A.go("store");
    window.scrollTo(0, 0);
  }


  /* ---------------- 사진으로 차 찾기 (Google Vision) ----------------
     사진은 기기에서 축소·EXIF 제거 후 Supabase Edge Function 프록시로만
     보내고 저장하지 않습니다. API 키는 서버 비밀값에만 있습니다.
     설정 누락·서버 오류·네트워크 실패는 모두 오류 상태(error)로
     떨어져 다시 시도 안내가 나옵니다. */
  var CAM_I18N = {
    ko:{error:"사진 인식에 실패했어요. 연결을 확인하고 잠시 후 다시 시도해 주세요.",tip:"포장의 글자·라벨·로고가 잘 보이게 찍어주세요.",limit:"오늘 사진 인식 횟수를 다 썼어요. 내일 다시 이용해 주세요.",privacy:"사진은 인식에만 쓰이고 저장되지 않아요. 사진 인식은 무료 회원 하루 1회, 다우 회원 5회, 다실 회원 10회, 다원 회원 15회까지 쓸 수 있어요.",remain:"오늘 남은 횟수: {n}회",ocr:"사진에서 읽은 글자",cand:"이 차가 맞나요?",trans:"내 언어로 번역",similar:"비슷한 차 선택",apiUsage:"API 무료사용 {used} / 무료잔여 {remain}",transUsage:"번역 무료사용 {used}자 / 무료잔여 {remain}자"},
    en:{error:"Photo recognition failed. Check your connection and try again in a moment.",tip:"Please take the photo so the text, label, and logo on the package are clearly visible.",limit:"You have used today's photo recognition limit. Please try again tomorrow.",privacy:"Your photo is used only for recognition and is not stored. Photo recognition limits: Free 1/day, Tea Friend 5/day, Tea House 10/day, Maker 15/day.",remain:"Remaining today: {n}",ocr:"Text read from the photo",cand:"Is this the tea?",trans:"Translated for you",similar:"Similar teas",apiUsage:"API free used {used} / free left {remain}",transUsage:"Translation free used {used} chars / free left {remain} chars"},
    "zh-CN":{error:"照片识别失败。请检查网络连接，稍后再试。",tip:"请拍摄时让包装上的文字、标签和标志清晰可见。",limit:"今天的照片识别次数已用完，请明天再试。",privacy:"照片仅用于识别，不会保存。照片识别次数：免费会员每天1次，个人会员5次，茶馆会员10次，制茶会员15次。",remain:"今天剩余次数：{n}次",ocr:"从照片中读取的文字",cand:"是这款茶吗？",trans:"译成你的语言",similar:"相似的茶",apiUsage:"API 免费已用 {used} / 免费剩余 {remain}",transUsage:"翻译免费已用 {used} 字 / 免费剩余 {remain} 字"},
    "zh-TW":{error:"照片辨識失敗。請檢查網路連線，稍後再試。",tip:"請拍攝時讓包裝上的文字、標籤和標誌清晰可見。",limit:"今天的照片辨識次數已用完，請明天再試。",privacy:"照片僅用於辨識，不會保存。照片辨識次數：免費會員每天1次，個人會員5次，茶館會員10次，製茶會員15次。",remain:"今天剩餘次數：{n}次",ocr:"從照片中讀取的文字",cand:"是這款茶嗎？",trans:"譯成你的語言",similar:"相似的茶",apiUsage:"API 免費已用 {used} / 免費剩餘 {remain}",transUsage:"翻譯免費已用 {used} 字 / 免費剩餘 {remain} 字"},
    ja:{error:"写真認識に失敗しました。接続を確認して、しばらくしてからもう一度お試しください。",tip:"パッケージの文字・ラベル・ロゴがはっきり見えるように撮影してください。",limit:"本日の写真認識の回数を使い切りました。明日またお試しください。",privacy:"写真は認識にのみ使われ、保存されません。写真認識は無料会員1日1回、個人会員5回、茶館会員10回、メーカー会員15回まで使えます。",remain:"本日の残り回数：{n}回",ocr:"写真から読み取った文字",cand:"このお茶ですか？",trans:"あなたの言語に翻訳",similar:"似ているお茶",apiUsage:"API無料使用 {used} / 無料残り {remain}",transUsage:"翻訳無料使用 {used}文字 / 無料残り {remain}文字"},
    yue:{error:"相片辨識失敗。請檢查網絡連接，稍後再試。",tip:"影相嗰陣，請令包裝上面嘅文字、標籤同標誌清晰可見。",limit:"今日相片辨識次數用完喇，聽日再試啦。",privacy:"相片只會用嚟辨識，唔會儲存。相片辨識次數：免費會員每日1次，個人會員5次，茶館會員10次，製茶會員15次。",remain:"今日剩餘次數：{n}次",ocr:"由相片讀到嘅文字",cand:"係呢款茶嗎？",trans:"譯做你嘅語言",similar:"相似嘅茶",apiUsage:"API 免費已用 {used} / 免費剩餘 {remain}",transUsage:"翻譯免費已用 {used} 字 / 免費剩餘 {remain} 字"},
    hi:{error:"फ़ोटो पहचान विफल रही। अपना कनेक्शन जाँचें और कुछ देर बाद फिर कोशिश करें।",tip:"कृपया फ़ोटो ऐसे लें कि पैकेज पर लिखा टेक्स्ट, लेबल और लोगो साफ़ दिखे।",limit:"आज की फ़ोटो पहचान सीमा पूरी हो गई है। कल फिर कोशिश करें।",privacy:"फ़ोटो केवल पहचान के लिए उपयोग होती है, सहेजी नहीं जाती। फ़ोटो पहचान सीमा: मुफ़्त सदस्य 1/दिन, व्यक्तिगत सदस्य 5/दिन, चायघर सदस्य 10/दिन, निर्माता सदस्य 15/दिन।",remain:"आज शेष: {n} बार",ocr:"फ़ोटो से पढ़ा गया पाठ",cand:"क्या यह वही चाय है?",trans:"आपकी भाषा में अनुवाद",similar:"मिलती-जुलती चाय",apiUsage:"API मुफ़्त उपयोग {used} / मुफ़्त शेष {remain}",transUsage:"अनुवाद मुफ़्त उपयोग {used} अक्षर / मुफ़्त शेष {remain} अक्षर"},
    th:{error:"การจดจำภาพล้มเหลว โปรดตรวจสอบการเชื่อมต่อและลองอีกครั้งในอีกสักครู่",tip:"โปรดถ่ายภาพให้เห็นตัวอักษร ฉลาก และโลโก้บนบรรจุภัณฑ์ชัดเจน",limit:"ใช้โควตาการจดจำภาพวันนี้ครบแล้ว โปรดลองใหม่พรุ่งนี้",privacy:"ภาพใช้เพื่อการจดจำเท่านั้นและไม่ถูกเก็บไว้ โควตาการจดจำภาพ: สมาชิกฟรี 1 ครั้ง/วัน สมาชิกส่วนบุคคล 5 ครั้ง/วัน สมาชิกร้านชา 10 ครั้ง/วัน สมาชิกผู้ผลิต 15 ครั้ง/วัน",remain:"เหลือวันนี้: {n} ครั้ง",ocr:"ข้อความที่อ่านจากภาพ",cand:"ใช่ชานี้หรือไม่?",trans:"แปลเป็นภาษาของคุณ",similar:"ชาที่คล้ายกัน",apiUsage:"API ใช้ฟรีแล้ว {used} / ฟรีคงเหลือ {remain}",transUsage:"แปลใช้ฟรีแล้ว {used} ตัวอักษร / ฟรีคงเหลือ {remain} ตัวอักษร"},
    vi:{error:"Nhận diện ảnh thất bại. Hãy kiểm tra kết nối và thử lại sau ít phút.",tip:"Hãy chụp sao cho chữ, nhãn và logo trên bao bì hiện rõ.",limit:"Bạn đã dùng hết lượt nhận diện ảnh hôm nay. Hãy thử lại vào ngày mai.",privacy:"Ảnh chỉ dùng để nhận diện và không được lưu. Giới hạn nhận diện ảnh: thành viên miễn phí 1 lần/ngày, thành viên cá nhân 5 lần/ngày, thành viên quán trà 10 lần/ngày, thành viên nhà sản xuất 15 lần/ngày.",remain:"Còn lại hôm nay: {n} lần",ocr:"Chữ đọc được từ ảnh",cand:"Có phải loại trà này không?",trans:"Dịch sang ngôn ngữ của bạn",similar:"Trà tương tự",apiUsage:"API đã dùng miễn phí {used} / miễn phí còn lại {remain}",transUsage:"Dịch đã dùng miễn phí {used} ký tự / miễn phí còn lại {remain} ký tự"},
    ar:{error:"فشل التعرف على الصور. تحقق من اتصالك وحاول مرة أخرى بعد قليل.",tip:"يرجى التقاط الصورة بحيث يظهر النص والملصق والشعار على العبوة بوضوح.",limit:"لقد استخدمت حد التعرف على الصور اليوم. حاول مرة أخرى غدًا.",privacy:"تُستخدم الصورة للتعرف فقط ولا تُحفظ. حدود التعرف على الصور: العضو المجاني مرة واحدة يوميًا، العضو الشخصي 5 مرات، عضو بيت الشاي 10 مرة، عضو الصانع 15 مرة.",remain:"المتبقي اليوم: {n} مرة",ocr:"النص المقروء من الصورة",cand:"هل هذا هو الشاي؟",trans:"مترجم إلى لغتك",similar:"شاي مشابه",apiUsage:"API المجاني المستخدم {used} / المجاني المتبقي {remain}",transUsage:"الترجمة المجانية المستخدمة {used} حرفًا / المجاني المتبقي {remain} حرفًا"},
    ind:{error:"Pengenalan foto gagal. Periksa koneksi Anda dan coba lagi sebentar lagi.",tip:"Ambil foto agar teks, label, dan logo pada kemasan terlihat jelas.",limit:"Batas pengenalan foto hari ini sudah habis. Coba lagi besok.",privacy:"Foto hanya digunakan untuk pengenalan dan tidak disimpan. Batas pengenalan foto: anggota gratis 1 kali/hari, anggota personal 5 kali/hari, anggota kedai teh 10 kali/hari, anggota produsen 15 kali/hari.",remain:"Sisa hari ini: {n} kali",ocr:"Teks yang dibaca dari foto",cand:"Apakah ini tehnya?",trans:"Diterjemahkan ke bahasamu",similar:"Teh serupa",apiUsage:"API gratis terpakai {used} / gratis tersisa {remain}",transUsage:"Terjemahan gratis terpakai {used} karakter / gratis tersisa {remain} karakter"},
    tur:{error:"Fotoğraf tanıma başarısız oldu. Bağlantınızı kontrol edip kısa süre sonra tekrar deneyin.",tip:"Lütfen fotoğrafı, ambalajdaki yazı, etiket ve logo net görünecek şekilde çekin.",limit:"Bugünkü fotoğraf tanıma hakkınız doldu. Yarın tekrar deneyin.",privacy:"Fotoğraf yalnızca tanıma için kullanılır, saklanmaz. Fotoğraf tanıma sınırları: ücretsiz üye günde 1, kişisel üye 5, çay evi üyesi 10, üretici üye 15.",remain:"Bugün kalan: {n} hak",ocr:"Fotoğraftan okunan metin",cand:"Bu çay mı?",trans:"Dilinde çeviri",similar:"Benzer çaylar",apiUsage:"API ücretsiz kullanılan {used} / ücretsiz kalan {remain}",transUsage:"Çeviri ücretsiz kullanılan {used} karakter / ücretsiz kalan {remain} karakter"},
    es:{error:"El reconocimiento de fotos falló. Comprueba tu conexión e inténtalo de nuevo en un momento.",tip:"Toma la foto de modo que el texto, la etiqueta y el logotipo del envase se vean con claridad.",limit:"Has agotado el límite de reconocimiento de hoy. Inténtalo mañana.",privacy:"La foto solo se usa para reconocer y no se guarda. Límites de reconocimiento: miembro gratuito 1/día, miembro personal 5/día, casa de té 10/día, productor 15/día.",remain:"Restantes hoy: {n}",ocr:"Texto leído de la foto",cand:"¿Es este té?",trans:"Traducido a tu idioma",similar:"Tés similares",apiUsage:"API gratuito usado {used} / gratuito restante {remain}",transUsage:"Traducción gratuita usada {used} caracteres / gratuito restante {remain} caracteres"},
    fr:{error:"La reconnaissance photo a échoué. Vérifiez votre connexion et réessayez dans un instant.",tip:"Prenez la photo de façon à ce que le texte, l'étiquette et le logo de l'emballage soient bien visibles.",limit:"Vous avez atteint la limite de reconnaissance du jour. Réessayez demain.",privacy:"La photo sert uniquement à la reconnaissance et n'est pas conservée. Limites de reconnaissance : membre gratuit 1/jour, membre personnel 5/jour, maison de thé 10/jour, producteur 15/jour.",remain:"Restant aujourd'hui : {n}",ocr:"Texte lu sur la photo",cand:"Est-ce ce thé ?",trans:"Traduit dans votre langue",similar:"Thés similaires",apiUsage:"API gratuit utilisé {used} / gratuit restant {remain}",transUsage:"Traduction gratuite utilisée {used} caractères / gratuit restant {remain} caractères"},
    ms:{error:"Pengecaman foto gagal. Semak sambungan anda dan cuba lagi sebentar lagi.",tip:"Ambil foto supaya teks, label dan logo pada bungkusan kelihatan jelas.",limit:"Had pengecaman foto hari ini telah habis. Cuba lagi esok.",privacy:"Foto hanya digunakan untuk pengecaman dan tidak disimpan. Had pengecaman foto: ahli percuma 1 kali/hari, ahli peribadi 5 kali/hari, ahli rumah teh 10 kali/hari, ahli pengeluar 15 kali/hari.",remain:"Baki hari ini: {n} kali",ocr:"Teks yang dibaca daripada foto",cand:"Adakah ini tehnya?",trans:"Diterjemah ke bahasa anda",similar:"Teh yang serupa",apiUsage:"API percuma digunakan {used} / percuma berbaki {remain}",transUsage:"Terjemahan percuma digunakan {used} aksara / percuma berbaki {remain} aksara"},
    de:{error:"Die Fotoerkennung ist fehlgeschlagen. Prüfen Sie Ihre Verbindung und versuchen Sie es gleich noch einmal.",tip:"Bitte fotografieren Sie so, dass Text, Etikett und Logo auf der Verpackung gut sichtbar sind.",limit:"Das heutige Limit für die Fotoerkennung ist erreicht. Bitte morgen erneut versuchen.",privacy:"Das Foto wird nur zur Erkennung verwendet und nicht gespeichert. Limits der Fotoerkennung: kostenloses Mitglied 1/Tag, persönliches Mitglied 5/Tag, Teehaus-Mitglied 10/Tag, Hersteller-Mitglied 15/Tag.",remain:"Heute übrig: {n}",ocr:"Aus dem Foto gelesener Text",cand:"Ist es dieser Tee?",trans:"In Ihre Sprache übersetzt",similar:"Ähnliche Tees",apiUsage:"API kostenlos genutzt {used} / kostenlos übrig {remain}",transUsage:"Übersetzung kostenlos genutzt {used} Zeichen / kostenlos übrig {remain} Zeichen"},
    ru:{error:"Распознавание по фото не удалось. Проверьте соединение и попробуйте ещё раз через минуту.",tip:"Сфотографируйте так, чтобы текст, этикетка и логотип на упаковке были хорошо видны.",limit:"Дневной лимит распознавания исчерпан. Попробуйте завтра.",privacy:"Фото используется только для распознавания и не сохраняется. Лимиты распознавания: бесплатный участник — 1 раз в день, личный участник — 5 раз, чайный дом — 10, производитель — 15.",remain:"Осталось сегодня: {n}",ocr:"Текст, прочитанный с фото",cand:"Это этот чай?",trans:"Перевод на ваш язык",similar:"Похожие чаи",apiUsage:"API бесплатно использовано {used} / бесплатно осталось {remain}",transUsage:"Перевод бесплатно использовано {used} символов / бесплатно осталось {remain} символов"},
    pt:{error:"O reconhecimento de fotos falhou. Verifique sua conexão e tente novamente em instantes.",tip:"Tire a foto de forma que o texto, o rótulo e o logotipo da embalagem fiquem bem visíveis.",limit:"Você atingiu o limite de reconhecimento de hoje. Tente amanhã.",privacy:"A foto é usada apenas para reconhecimento e não é salva. Limites de reconhecimento: membro gratuito 1/dia, membro pessoal 5/dia, casa de chá 10/dia, produtor 15/dia.",remain:"Restantes hoje: {n}",ocr:"Texto lido da foto",cand:"É este chá?",trans:"Traduzido para o seu idioma",similar:"Chás semelhantes",apiUsage:"API gratuito usado {used} / gratuito restante {remain}",transUsage:"Tradução gratuita usada {used} caracteres / gratuito restante {remain} caracteres"},
    pl:{error:"Rozpoznawanie zdjęć nie powiodło się. Sprawdź połączenie i spróbuj ponownie za chwilę.",tip:"Zrób zdjęcie tak, aby tekst, etykieta i logo na opakowaniu były wyraźnie widoczne.",limit:"Wykorzystano dzisiejszy limit rozpoznawania zdjęć. Spróbuj jutro.",privacy:"Zdjęcie służy tylko do rozpoznawania i nie jest zapisywane. Limity rozpoznawania: członek bezpłatny 1 dziennie, członek osobisty 5 dziennie, herbaciarnia 10 dziennie, producent 15 dziennie.",remain:"Pozostało dziś: {n}",ocr:"Tekst odczytany ze zdjęcia",cand:"Czy to ta herbata?",trans:"Przetłumaczono na twój język",similar:"Podobne herbaty",apiUsage:"API bezpłatnie użyto {used} / bezpłatnie pozostało {remain}",transUsage:"Tłumaczenie bezpłatnie użyto {used} znaków / bezpłatnie pozostało {remain} znaków"},
    nl:{error:"Fotoherkenning is mislukt. Controleer je verbinding en probeer het zo opnieuw.",tip:"Maak de foto zo dat de tekst, het etiket en het logo op de verpakking goed zichtbaar zijn.",limit:"Je hebt de limiet voor fotoherkenning van vandaag bereikt. Probeer het morgen opnieuw.",privacy:"De foto wordt alleen voor herkenning gebruikt en niet opgeslagen. Limieten voor fotoherkenning: gratis lid 1 per dag, persoonlijk lid 5 per dag, theehuis-lid 10 per dag, producent-lid 15 per dag.",remain:"Vandaag over: {n}",ocr:"Tekst gelezen van de foto",cand:"Is dit de thee?",trans:"Vertaald naar jouw taal",similar:"Vergelijkbare theeën",apiUsage:"API gratis gebruikt {used} / gratis over {remain}",transUsage:"Vertaling gratis gebruikt {used} tekens / gratis over {remain} tekens"},
    mn:{error:"Зураг таних амжилтгүй боллоо. Холболтоо шалгаад хэсэг хугацааны дараа дахин оролдоно уу.",tip:"Савлагаан дээрх бичиг, шошго, лого тодорхой харагдахаар зураг аваарай.",limit:"Өнөөдрийн зураг таних хязгаар дууслаа. Маргааш дахин оролдоно уу.",privacy:"Зураг зөвхөн танихад хэрэглэгдэж, хадгалагдахгүй. Зураг таних хязгаар: үнэгүй гишүүн өдөрт 1, хувийн гишүүн 5, цайны газар 10, үйлдвэрлэгч 15.",remain:"Өнөөдөр үлдсэн: {n}",ocr:"Зургаас уншсан текст",cand:"Энэ цай мөн үү?",trans:"Таны хэл рүү орчуулсан",similar:"Төстэй цайнууд",apiUsage:"API үнэгүй ашигласан {used} / үнэгүй үлдсэн {remain}",transUsage:"Орчуулга үнэгүй ашигласан {used} тэмдэгт / үнэгүй үлдсэн {remain} тэмдэгт"},
    my:{error:"ဓာတ်ပုံမှတ်မိခြင်း မအောင်မြင်ပါ။ ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ခဏအကြာတွင် ပြန်ကြိုးစားပါ။",tip:"ထုပ်ပိုးမှုပေါ်ရှိ စာသား၊ တံဆိပ်နှင့် လိုဂိုတို့ ရှင်းလင်းစွာ မြင်ရအောင် ဓာတ်ပုံရိုက်ပါ။",limit:"ယနေ့ ဓာတ်ပုံမှတ်မိမှု အကြိမ်ရေ ကုန်သွားပါပြီ။ မနက်ဖြန် ပြန်ကြိုးစားပါ။",privacy:"ဓာတ်ပုံကို မှတ်မိရန်အတွက်သာ သုံးပြီး သိမ်းမထားပါ။ ဓာတ်ပုံမှတ်မိမှု ကန့်သတ်ချက်- အခမဲ့အသင်းဝင် တစ်နေ့ ၁ ကြိမ်၊ ကိုယ်ပိုင်အသင်းဝင် ၅ ကြိမ်၊ လက်ဖက်ရည်ဆိုင် အသင်းဝင် ၁၀ ကြိမ်၊ ထုတ်လုပ်သူ အသင်းဝင် ၁၅ ကြိမ်။",remain:"ယနေ့ ကျန်ရှိသည်: {n} ကြိမ်",ocr:"ဓာတ်ပုံမှ ဖတ်ရသော စာသား",cand:"ဒီလက်ဖက်ရည် ဟုတ်ပါသလား?",trans:"သင့်ဘာသာသို့ ဘာသာပြန်ပြီး",similar:"ဆင်တူသော လက်ဖက်ရည်များ",apiUsage:"API အခမဲ့ သုံးပြီး {used} / အခမဲ့ ကျန် {remain}",transUsage:"ဘာသာပြန် အခမဲ့ သုံးပြီး {used} လုံး / အခမဲ့ ကျန် {remain} လုံး"},
    km:{error:"ការស្គាល់រូបថតបានបរាជ័យ។ សូមពិនិត្យការតភ្ជាប់ ហើយសាកល្បងម្តងទៀតក្នុងពេលបន្តិចទៀត។",tip:"សូមថតរូបឱ្យអក្សរ ស្លាក និងនិមិត្តសញ្ញានៅលើកញ្ចប់មើលឃើញច្បាស់។",limit:"អ្នកបានប្រើអស់ចំនួនស្គាល់រូបថតថ្ងៃនេះហើយ។ សូមសាកល្បងម្តងទៀតនៅថ្ងៃស្អែក។",privacy:"រូបថតប្រើសម្រាប់តែការស្គាល់ប៉ុណ្ណោះ ហើយមិនត្រូវបានរក្សាទុកទេ។ ដែនកំណត់ស្គាល់រូបថត៖ សមាជិកឥតគិតថ្លៃ ១ ដង/ថ្ងៃ សមាជិកផ្ទាល់ខ្លួន ៥ ដង/ថ្ងៃ ហាងតែ ១០ ដង/ថ្ងៃ អ្នកផលិត ១៥ ដង/ថ្ងៃ។",remain:"នៅសល់ថ្ងៃនេះ៖ {n} ដង",ocr:"អត្ថបទដែលអានពីរូបថត",cand:"តើនេះជាតែនេះមែនទេ?",trans:"បកប្រែជាភាសារបស់អ្នក",similar:"តែស្រដៀងគ្នា",apiUsage:"API ប្រើឥតគិតថ្លៃហើយ {used} / ឥតគិតថ្លៃនៅសល់ {remain}",transUsage:"បកប្រែប្រើឥតគិតថ្លៃហើយ {used} តួអក្សរ / ឥតគិតថ្លៃនៅសល់ {remain} តួអក្សរ"},
    da:{error:"Fotogenkendelsen mislykkedes. Kontrollér din forbindelse, og prøv igen om lidt.",tip:"Tag billedet, så teksten, etiketten og logoet på pakken er tydeligt synlige.",limit:"Du har brugt dagens grænse for fotogenkendelse. Prøv igen i morgen.",privacy:"Fotoet bruges kun til genkendelse og gemmes ikke. Grænser for fotogenkendelse: gratis medlem 1/dag, personligt medlem 5/dag, tehus-medlem 10/dag, producent-medlem 15/dag.",remain:"Tilbage i dag: {n}",ocr:"Tekst læst fra fotoet",cand:"Er det denne te?",trans:"Oversat til dit sprog",similar:"Lignende teer",apiUsage:"API gratis brugt {used} / gratis tilbage {remain}",transUsage:"Oversættelse gratis brugt {used} tegn / gratis tilbage {remain} tegn"},
    fi:{error:"Kuvantunnistus epäonnistui. Tarkista yhteytesi ja yritä hetken kuluttua uudelleen.",tip:"Ota kuva niin, että pakkauksen teksti, etiketti ja logo näkyvät selvästi.",limit:"Olet käyttänyt tämän päivän kuvantunnistusrajan. Yritä uudelleen huomenna.",privacy:"Kuvaa käytetään vain tunnistukseen eikä sitä tallenneta. Kuvantunnistuksen rajat: ilmaisjäsen 1/päivä, henkilöjäsen 5/päivä, teehuonejäsen 10/päivä, valmistajajäsen 15/päivä.",remain:"Jäljellä tänään: {n}",ocr:"Kuvasta luettu teksti",cand:"Onko tämä se tee?",trans:"Käännetty kielellesi",similar:"Samankaltaiset teet",apiUsage:"API ilmaiseksi käytetty {used} / ilmaiseksi jäljellä {remain}",transUsage:"Käännös ilmaiseksi käytetty {used} merkkiä / ilmaiseksi jäljellä {remain} merkkiä"},
    it:{error:"Il riconoscimento fotografico non è riuscito. Controlla la connessione e riprova tra poco.",tip:"Scatta la foto in modo che testo, etichetta e logo sulla confezione siano ben visibili.",limit:"Hai esaurito il limite di riconoscimento fotografico di oggi. Riprova domani.",privacy:"La foto viene usata solo per il riconoscimento e non viene salvata. Limiti di riconoscimento fotografico: membro gratuito 1/giorno, membro personale 5/giorno, sala da tè 10/giorno, produttore 15/giorno.",remain:"Rimanenti oggi: {n}",ocr:"Testo letto dalla foto",cand:"È questo il tè?",trans:"Tradotto nella tua lingua",similar:"Tè simili",apiUsage:"API gratuito usato {used} / gratuito rimasto {remain}",transUsage:"Traduzione gratuita usata {used} caratteri / gratuito rimasto {remain} caratteri"},
    sv:{error:"Fotigenkänningen misslyckades. Kontrollera anslutningen och försök igen om en stund.",tip:"Ta bilden så att texten, etiketten och logotypen på förpackningen syns tydligt.",limit:"Du har använt dagens gräns för fotigenkänning. Försök igen i morgon.",privacy:"Fotot används bara för igenkänning och sparas inte. Gränser för fotigenkänning: gratismedlem 1/dag, personlig medlem 5/dag, tehusmedlem 10/dag, tillverkarmedlem 15/dag.",remain:"Kvar idag: {n}",ocr:"Text läst från fotot",cand:"Är det detta te?",trans:"Översatt till ditt språk",similar:"Liknande teer",apiUsage:"API gratis använt {used} / gratis kvar {remain}",transUsage:"Översättning gratis använt {used} tecken / gratis kvar {remain} tecken"},
    he:{error:"זיהוי התמונות נכשל. בדקו את החיבור ונסו שוב בעוד רגע.",tip:"צלמו כך שהטקסט, התווית והלוגו על האריזה ייראו בבירור.",limit:"השתמשתם במכסת זיהוי התמונות להיום. נסו שוב מחר.",privacy:"התמונה משמשת לזיהוי בלבד ואינה נשמרת. מכסות זיהוי תמונות: חבר חינמי 1 ביום, חבר אישי 5 ביום, בית תה 10 ביום, יצרן 15 ביום.",remain:"נותר היום: {n}",ocr:"טקסט שנקרא מהתמונה",cand:"זה התה?",trans:"מתורגם לשפה שלך",similar:"תה דומה",apiUsage:"API חינמי בשימוש {used} / חינמי נותר {remain}",transUsage:"תרגום חינמי בשימוש {used} תווים / חינמי נותר {remain} תווים"},
    tl:{error:"Nabigo ang pagkilala sa larawan. Suriin ang iyong koneksyon at subukang muli mamaya.",tip:"Kunan ang larawan nang malinaw na nakikita ang teksto, label, at logo sa pakete.",limit:"Naubos mo na ang limitasyon sa pagkilala ng larawan ngayon. Subukan ulit bukas.",privacy:"Ginagamit ang larawan para lamang sa pagkilala at hindi iniimbak. Limitasyon: libreng miyembro 1/araw, personal na miyembro 5/araw, bahay-tsaa 10/araw, gumagawa 15/araw.",remain:"Natitira ngayon: {n}",ocr:"Tekstong nabasa mula sa larawan",cand:"Ito ba ang tsaa?",trans:"Isinalin sa iyong wika",similar:"Magkatulad na tsaa",apiUsage:"API libreng nagamit {used} / libreng natitira {remain}",transUsage:"Pagsasalin libreng nagamit {used} karakter / libreng natitira {remain} karakter"},
    sw:{error:"Utambuzi wa picha umeshindwa. Angalia muunganisho wako na ujaribu tena baada ya muda mfupi.",tip:"Piga picha ili maandishi, lebo na nembo kwenye kifungashio vionekane wazi.",limit:"Umetumia kikomo cha utambuzi wa picha cha leo. Jaribu tena kesho.",privacy:"Picha hutumika kwa utambuzi pekee na haihifadhiwi. Vikomo: mwanachama wa bure 1/siku, mwanachama binafsi 5/siku, nyumba ya chai 10/siku, mtengenezaji 15/siku.",remain:"Imesalia leo: {n}",ocr:"Maandishi yaliyosomwa kutoka pichani",cand:"Je, hii ndiyo chai?",trans:"Imetafsiriwa kwa lugha yako",similar:"Chai zinazofanana",apiUsage:"API bure imetumika {used} / bure imesalia {remain}",transUsage:"Tafsiri bure imetumika herufi {used} / bure imesalia herufi {remain}"},
    si:{"cand":"මෙය එම තේ වර්ගයද?","limit":"ඔබ අද ඡායාරූප හඳුනා ගැනීමේ සීමාව භාවිතා කර ඇත. කරුණාකර හෙට නැවත උත්සාහ කරන්න.","ocr":"ඡායාරූපයෙන් කියවූ පෙළ",error:"ඡායාරූප හඳුනා ගැනීම අසාර්ථක විය. ඔබේ සම්බන්ධතාව පරීක්ෂා කර මොහොතකින් නැවත උත්සාහ කරන්න.","privacy":"ඔබේ ඡායාරූපය හඳුනා ගැනීම සඳහා පමණක් භාවිතා කරන අතර ගබඩා නොකෙරේ. ඡායාරූප හඳුනා ගැනීමේ සීමා: නොමිලේ දිනකට 1, 다우 දිනකට 5, 다실 දිනකට 10, 다원 දිනකට 15.","remain":"අද ඉතිරි: {n}","tip":"කරුණාකර ඇසුරුමේ පෙළ, ලේබලය සහ ලාංඡනය පැහැදිලිව පෙනෙන පරිදි ඡායාරූපය ගන්න.",trans:"ඔබේ භාෂාවට පරිවර්තනය කර ඇත",similar:"සමාන තේ වර්ග",apiUsage:"API නොමිලේ භාවිතා කළ {used} / නොමිලේ ඉතිරි {remain}",transUsage:"පරිවර්තනය නොමිලේ භාවිතා කළ අක්ෂර {used} / නොමිලේ ඉතිරි අක්ෂර {remain}"},
    bn:{error:"ছবি শনাক্তকরণ ব্যর্থ হয়েছে। সংযোগ পরীক্ষা করে কিছুক্ষণ পরে আবার চেষ্টা করুন।","tip":"অনুগ্রহ করে এমনভাবে ছবি তুলুন যাতে প্যাকেজের লেখা, লেবেল ও লোগো স্পষ্ট দেখা যায়।","limit":"আজকের ছবি শনাক্তকরণের সীমা শেষ হয়ে গেছে। অনুগ্রহ করে আগামীকাল আবার চেষ্টা করুন।","privacy":"আপনার ছবি শুধু শনাক্তকরণের জন্যই ব্যবহৃত হয় এবং সংরক্ষণ করা হয় না। ছবি শনাক্তকরণের সীমা: ফ্রি প্রতিদিন 1 বার, 다우 প্রতিদিন 5 বার, 다실 প্রতিদিন 10 বার, 다원 প্রতিদিন 15 বার।","remain":"আজ বাকি: {n}","ocr":"ছবি থেকে পড়া লেখা","cand":"এটাই কি সেই চা?",trans:"আপনার ভাষায় অনুবাদ করা হয়েছে",similar:"একই ধরনের চা",apiUsage:"API ফ্রি ব্যবহৃত {used} / ফ্রি বাকি {remain}",transUsage:"অনুবাদ ফ্রি ব্যবহৃত {used} অক্ষর / ফ্রি বাকি {remain} অক্ষর"}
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
    he:{title:"חברים חינמיים מקבלים שימוש אחד ביום",body:"זיהוי תמונות: חבר חינמי פעם ביום, חבר אישי 5 פעמים ביום."},
    tl:{title:"Ang libreng miyembro ay may 1 gamit bawat araw",body:"Pagkilala sa larawan: libreng miyembro 1/araw, personal na miyembro 5/araw."},
    sw:{title:"Wanachama wa bure hupata matumizi 1 kwa siku",body:"Utambuzi wa picha: mwanachama wa bure 1/siku, mwanachama binafsi 5/siku."},
    si:{"body":"ඡායාරූප හඳුනා ගැනීම දිනකට එක් වරක් නොමිලේය; තේ මිතුරා සාමාජිකයන්ට දිනකට 5 වතාවක් ලැබේ.","title":"නොමිලේ සාමාජිකයන්ට දිනකට 1 වතාවක් ලැබේ"},
    bn:{"title":"ফ্রি সদস্যরা প্রতিদিন 1 বার ব্যবহার করতে পারেন","body":"ছবি শনাক্তকরণ প্রতিদিন একবার ফ্রি; চা বন্ধু সদস্যরা প্রতিদিন 5 বার ব্যবহার করতে পারেন।"}
  };

  /* 구독료 인상 안내 (2027-02-01 지역별 인상, CHOI 확정) — 등급명은 전 언어
     다우·다실·다원 동일 표기, 가격만 국가 구간별로 다릅니다. 접속 국가
     구간 가격을 크게, 다른 구간은 작게 안내합니다. 인상 전 가입자는 구독
     유지 동안 지금 가격 유지. */
  var EARLY_PRICE_I18N = {
    ko:{claim:"창립 회원 가격 고정 안내입니다",body:"지금 가입하시면 구독을 유지하는 동안 가입하신 가격이 그대로 유지됩니다. 이후 신규 가입 가격이 오르더라도 먼저 가입하신 회원의 가격은 바뀌지 않습니다."},
    en:{claim:"Founding member price lock",body:"Join now and your price stays the same for as long as you keep your subscription, even if the price for new members goes up later."},
    "zh-CN":{claim:"先锁定价格",body:"现在订阅，只要保持订阅，就能一直按现在的价格使用。请提前锁定！"},
    "zh-TW":{claim:"先鎖定價格",body:"現在訂閱，只要保持訂閱，就能一直按現在的價格使用。請提前鎖定！"},
    ja:{claim:"今の価格を確保",body:"現在の価格はリリース記念価格です。通常料金に上がる前に加入すれば、購読を続ける間、今の価格のまま利用できます。お早めに確保してください。"},
    yue:{claim:"先鎖定價錢",body:"而家訂閱，只要保持訂閱，就可以一直用而家嘅價錢。快啲先鎖定啦！"},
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
    sv:{claim:"Lås detta pris",body:"Detta är lanseringspriser. Gå med innan de ordinarie priserna börjar gälla och behåll dagens pris så länge din prenumeration är aktiv. Lås det tidigt."},
    he:{claim:"נעלו את המחיר הזה",body:"אלה מחירי השקה. הצטרפו לפני שהמחירים הרגילים ייכנסו לתוקף ושמרו על המחיר של היום כל עוד המנוי שלכם פעיל. נעלו אותו מוקדם."},
    tl:{claim:"I-lock ang presyong ito",body:"Ito ay mga presyo sa paglulunsad. Sumali bago magkabisa ang regular na presyo at panatilihin ang presyo ngayon habang aktibo ang iyong subscription. I-lock ito nang maaga."},
    sw:{claim:"Funga bei hii",body:"Hizi ni bei za uzinduzi. Jiunge kabla bei za kawaida hazijaanza kutumika na uendelee na bei ya leo maadamu usajili wako unaendelea. Ifunge mapema."},
    si:{"body":"දැන් දායක වී ඔබේ දායකත්වය ක්‍රියාත්මකව පවතින තාක් අද මිල තබා ගන්න. එය කලින් තහවුරු කර ගන්න!","claim":"මෙම මිල තහවුරු කර ගන්න"},
    bn:{"claim":"এই দামটি নিশ্চিত করুন","body":"এখনই সাবস্ক্রাইব করুন এবং আপনার সাবস্ক্রিপশন সক্রিয় থাকা পর্যন্ত আজকের দামই ধরে রাখুন। আগেভাগেই নিশ্চিত করুন!"}
  };

  /* 비구독 회원 박스와 연간/월간 토글 사이 감사 문구 (2026-12-24 CHOI) */
  var SUPPORT_THANKS_I18N = {
    "ko": "구독은 제작자에게 큰 힘이 됩니다. 차(TEA)를 사랑하는 여러분, 감사드립니다.",
    "en": "Your subscription is a great support to the creator. Thank you to everyone who loves tea (TEA).",
    "zh-CN": "您的订阅是对创作者的莫大支持。感谢每一位热爱茶（TEA）的朋友。",
    "zh-TW": "您的訂閱是對創作者的莫大支持。感謝每一位熱愛茶（TEA）的朋友。",
    "ja": "ご購読は制作者にとって大きな力になります。お茶（TEA）を愛する皆さま、ありがとうございます。",
    "yue": "你嘅訂閱對創作者嚟講係好大嘅支持。多謝每一位愛茶（TEA）嘅朋友。",
    "hi": "आपकी सदस्यता निर्माता के लिए बहुत बड़ा सहारा है। चाय (TEA) से प्रेम करने वाले आप सभी का धन्यवाद।",
    "th": "การสมัครสมาชิกของคุณเป็นกำลังใจอย่างมากแก่ผู้สร้าง ขอบคุณทุกท่านที่รักชา (TEA)",
    "vi": "Việc đăng ký của bạn là nguồn động viên lớn đối với người tạo ra ứng dụng. Xin cảm ơn tất cả những ai yêu trà (TEA).",
    "ar": "اشتراككم دعم كبير للمبدع. شكرًا لكل من يحب الشاي (TEA).",
    "ind": "Langganan Anda adalah dukungan besar bagi pembuatnya. Terima kasih kepada semua yang mencintai teh (TEA).",
    "tur": "Aboneliğiniz, yapımcı için büyük bir destektir. Çayı (TEA) seven herkese teşekkür ederiz.",
    "es": "Tu suscripción es un gran apoyo para el creador. Gracias a todos los que aman el té (TEA).",
    "fr": "Votre abonnement est un grand soutien pour le créateur. Merci à toutes celles et ceux qui aiment le thé (TEA).",
    "ms": "Langganan anda adalah sokongan besar kepada pencipta. Terima kasih kepada semua yang menyayangi teh (TEA).",
    "de": "Ihr Abonnement ist eine große Unterstützung für den Ersteller. Vielen Dank an alle, die Tee (TEA) lieben.",
    "ru": "Ваша подписка — большая поддержка для создателя. Спасибо всем, кто любит чай (TEA).",
    "pt": "A sua assinatura é um grande apoio para o criador. Obrigado a todos que amam chá (TEA).",
    "pl": "Twoja subskrypcja to ogromne wsparcie dla twórcy. Dziękujemy wszystkim, którzy kochają herbatę (TEA).",
    "nl": "Je abonnement is een grote steun voor de maker. Bedankt aan iedereen die van thee (TEA) houdt.",
    "mn": "Таны захиалга бүтээгчид маш их дэмжлэг болдог. Цайнд (TEA) дуртай хүн бүрт баярлалаа.",
    "my": "သင်၏ စာရင်းသွင်းမှုသည် ဖန်တီးသူအတွက် ကြီးမားသော အထောက်အပံ့ဖြစ်ပါသည်။ လက်ဖက်ရည် (TEA) ကို ချစ်မြတ်နိုးသူအားလုံးကို ကျေးဇူးတင်ပါသည်။",
    "km": "ការជាវរបស់អ្នកគឺជាការគាំទ្រដ៏ធំសម្រាប់អ្នកបង្កើត។ សូមអរគុណដល់អ្នកទាំងអស់ដែលស្រឡាញ់តែ (TEA)។",
    "da": "Dit abonnement er en stor støtte for skaberen. Tak til alle, der elsker te (TEA).",
    "fi": "Tilauksesi on suuri tuki tekijälle. Kiitos kaikille, jotka rakastavat teetä (TEA).",
    "it": "Il tuo abbonamento è un grande sostegno per il creatore. Grazie a tutti coloro che amano il tè (TEA).",
    "sv": "Din prenumeration är ett stort stöd för skaparen. Tack till alla som älskar te (TEA).",
    "he": "המנוי שלכם הוא תמיכה גדולה ליוצר. תודה לכל מי שאוהב תה (TEA).",
    "tl": "Ang iyong subscription ay malaking suporta sa gumawa. Salamat sa lahat ng nagmamahal sa tsaa (TEA).",
    "sw": "Usajili wako ni msaada mkubwa kwa mtengenezaji. Asanteni wote mnaopenda chai (TEA).",
    "si": "ඔබේ දායකත්වය නිර්මාතෘට විශාල ශක්තියකි. තේ (TEA) වලට ආදරය කරන ඔබ සැමට ස්තුතියි.",
    "bn": "আপনার সাবস্ক্রিপশন নির্মাতার জন্য অনেক বড় সহায়। চা (TEA) ভালোবাসেন এমন সকলকে ধন্যবাদ।"
};
  function supportThanksT() {
    return SUPPORT_THANKS_I18N[lang()] || SUPPORT_THANKS_I18N.en;
  }

  function earlyPriceT(key) {
    var pack = EARLY_PRICE_I18N[lang()] || EARLY_PRICE_I18N.en;
    return pack[key] || EARLY_PRICE_I18N.en[key] || key;
  }

  /* 지역별 가격 구간 (2026-12-24 CHOI 확정 가격표, Play Console 적용값과 동일) —
     A(중간): 한국·중국·일본·대만·홍콩·마카오·싱가포르,
     B(높음): 미국·캐나다·유럽 전 국가·오세아니아 전체·중동 전 국가(이집트 포함)·튀르키예,
     C(낮음): 멕시코·중미·카리브·남미·남아시아 등 그 밖의 모든 국가(기본값).
     연간은 다우 월간의 10개월 값(2개월 무료), 다실·다원 월간의 6개월 값(6개월 무료). */
  var PRICE_REGION_A = { KR: 1, CN: 1, JP: 1, TW: 1, HK: 1, MO: 1, SG: 1 };
  var PRICE_REGION_B = {
    /* 유럽 전 국가·영토 — 러시아·동유럽 포함 유럽 전체는 유럽 가격(구간 B) */
    AL:1,AD:1,AM:1,AT:1,AZ:1,AX:1,BY:1,BE:1,BA:1,BG:1,HR:1,CY:1,CZ:1,DK:1,EE:1,FI:1,FO:1,FR:1,GE:1,DE:1,GI:1,GR:1,HU:1,IS:1,IE:1,IM:1,JE:1,GG:1,IT:1,LV:1,LI:1,LT:1,LU:1,MT:1,MD:1,MC:1,ME:1,NL:1,MK:1,NO:1,PL:1,PT:1,RO:1,RU:1,SM:1,RS:1,SK:1,SI:1,ES:1,SE:1,CH:1,UA:1,GB:1,UK:1,VA:1,SJ:1,XK:1,EU:1,FX:1,IC:1,EA:1,
    /* 북미 5,900원 구간은 미국·캐나다만(그린란드·버뮤다·생피에르미클롱 포함) */
    US:1,CA:1,GL:1,BM:1,PM:1,GU:1,MP:1,AS:1,UM:1,
    /* 중동 전 국가는 5,900원 구간 B (키프로스·튀르키예·이집트 포함) */
    AE:1,BH:1,IL:1,IQ:1,IR:1,JO:1,KW:1,LB:1,OM:1,PS:1,QA:1,SA:1,SY:1,TR:1,YE:1,EG:1,
    /* 호주·뉴질랜드와 오세아니아 전체(섬나라 포함)는 호주와 같은 구간 B */
    AU:1,NZ:1,CX:1,CC:1,NF:1,CK:1,NU:1,TK:1,FJ:1,PG:1,SB:1,VU:1,WS:1,TO:1,KI:1,TV:1,NR:1,PW:1,FM:1,MH:1,NC:1,PF:1,WF:1
  };
  /* 남아시아는 1,900원 구간 C */
  var PRICE_REGION_C_SOUTH_ASIA = { IN:1, PK:1, BD:1, NP:1, BT:1, LK:1, MV:1, AF:1 };
  /* 멕시코·중미·카리브·남미는 1,900원 구간 C */
  var PRICE_REGION_C_LATIN = { MX:1,BZ:1,CR:1,SV:1,GT:1,HN:1,NI:1,PA:1,AI:1,AG:1,AW:1,BS:1,BB:1,BQ:1,VG:1,KY:1,CU:1,CW:1,DM:1,DO:1,GD:1,GP:1,HT:1,JM:1,MQ:1,MS:1,PR:1,BL:1,KN:1,LC:1,MF:1,VC:1,SX:1,TT:1,TC:1,VI:1,AR:1,BO:1,BR:1,CL:1,CO:1,EC:1,FK:1,GF:1,GY:1,PY:1,PE:1,SR:1,UY:1,VE:1 };
  var PRICE_FUTURE = {
    A: { personal: [3900, 39000], teahouse: [15900, 95400], maker: [27900, 167400] },
    B: { personal: [5900, 59000], teahouse: [20900, 125400], maker: [35900, 215400] },
    C: { personal: [1900, 19000], teahouse: [11900, 71400], maker: [21900, 131400] }
  };
  var TIER_NAME = { personal: "다우", teahouse: "다실", maker: "다원" };
  var REGION_I18N = {"ko": ["접속 국가 기준", "{date}부터", "{date}부터 {country}에서는 멤버십 가격이 {prices}로 바뀝니다.", "{date}부터 {country}에서는 멤버십 가격이 {prices}로 현재 가격이 유지됩니다."], "en": ["For your country", "From {date}", "From {date}, membership prices in {country} will change to {prices}.", "From {date}, membership prices in {country} will stay at the current prices: {prices}."], "zh-CN": ["按您所在的国家", "自{date}起", "自{date}起，{country}的会员价格将调整为{prices}。", "自{date}起，{country}的会员价格将保持现价：{prices}。"], "zh-TW": ["依您所在的國家", "自{date}起", "自{date}起，{country}的會員價格將調整為{prices}。", "自{date}起，{country}的會員價格將維持現價：{prices}。"], "ja": ["お住まいの国向け", "{date}から", "{date}から、{country}ではメンバーシップ価格が{prices}に変わります。", "{date}から、{country}ではメンバーシップ価格は現在の{prices}のままです。"], "yue": ["按你所在國家", "由{date}起", "由{date}起，{country}嘅會員價錢會改為{prices}。", "由{date}起，{country}嘅會員價錢會維持現價：{prices}。"], "hi": ["आपके देश के लिए", "{date} से", "{date} से {country} में सदस्यता की कीमतें {prices} हो जाएँगी।", "{date} से {country} में सदस्यता की कीमतें वर्तमान कीमतों पर रहेंगी: {prices}।"], "si": ["ඔබේ රට සඳහා", "{date} සිට", "{date} සිට {country} හි සාමාජික මිල ගණන් {prices} ලෙස වෙනස් වේ.", "{date} සිට {country} හි සාමාජික මිල ගණන් වත්මන් මිල ගණන් ලෙසම පවතී: {prices}."], "vi": ["Cho quốc gia của bạn", "Từ {date}", "Từ {date}, giá thành viên tại {country} sẽ đổi thành {prices}.", "Từ {date}, giá thành viên tại {country} sẽ giữ nguyên giá hiện tại: {prices}."], "th": ["สำหรับประเทศของคุณ", "ตั้งแต่ {date}", "ตั้งแต่ {date} ราคาสมาชิกใน{country}จะเปลี่ยนเป็น {prices}", "ตั้งแต่ {date} ราคาสมาชิกใน{country}จะคงราคาเดิม: {prices}"], "my": ["သင့်နိုင်ငံအတွက်", "{date} မှစ၍", "{date} မှစ၍ {country} တွင် အသင်းဝင်စျေးနှုန်းများ {prices} သို့ ပြောင်းလဲပါမည်။", "{date} မှစ၍ {country} တွင် အသင်းဝင်စျေးနှုန်းများ လက်ရှိစျေးနှုန်းအတိုင်း ဆက်ရှိနေပါမည်: {prices}။"], "km": ["សម្រាប់ប្រទេសរបស់អ្នក", "ចាប់ពី {date}", "ចាប់ពី {date} តម្លៃសមាជិកនៅ{country}នឹងផ្លាស់ប្តូរទៅជា {prices}។", "ចាប់ពី {date} តម្លៃសមាជិកនៅ{country}នឹងនៅដដែល៖ {prices}។"], "ind": ["Untuk negara Anda", "Mulai {date}", "Mulai {date}, harga keanggotaan di {country} akan berubah menjadi {prices}.", "Mulai {date}, harga keanggotaan di {country} akan tetap pada harga saat ini: {prices}."], "ms": ["Untuk negara anda", "Mulai {date}", "Mulai {date}, harga keahlian di {country} akan berubah kepada {prices}.", "Mulai {date}, harga keahlian di {country} akan kekal pada harga semasa: {prices}."], "tl": ["Para sa iyong bansa", "Mula {date}", "Mula {date}, magbabago ang presyo ng membership sa {country} sa {prices}.", "Mula {date}, mananatili ang presyo ng membership sa {country} sa kasalukuyang presyo: {prices}."], "bn": ["আপনার দেশের জন্য", "{date} থেকে", "{date} থেকে {country}-এ সদস্যপদের দাম {prices} হয়ে যাবে।", "{date} থেকে {country}-এ সদস্যপদের দাম বর্তমান দামেই থাকবে: {prices}।"], "ar": ["لبلدك", "اعتبارًا من {date}", "اعتبارًا من {date}، ستتغير أسعار العضوية في {country} إلى {prices}.", "اعتبارًا من {date}، ستبقى أسعار العضوية في {country} عند الأسعار الحالية: {prices}."], "he": ["למדינה שלכם", "החל מ-{date}", "החל מ-{date}, מחירי החברות ב{country} ישתנו ל-{prices}.", "החל מ-{date}, מחירי החברות ב{country} יישארו במחירים הנוכחיים: {prices}."], "tur": ["Ülkeniz için", "{date} tarihinden itibaren", "{date} tarihinden itibaren {country} için üyelik fiyatları {prices} olacaktır.", "{date} tarihinden itibaren {country} için üyelik fiyatları mevcut fiyatlarda kalacaktır: {prices}."], "mn": ["Таны улсад", "{date}-ээс", "{date}-ээс {country}-д гишүүнчлэлийн үнэ {prices} болж өөрчлөгдөнө.", "{date}-ээс {country}-д гишүүнчлэлийн үнэ одоогийн үнээр хэвээр байна: {prices}."], "sw": ["Kwa nchi yako", "Kuanzia {date}", "Kuanzia {date}, bei za uanachama katika {country} zitabadilika kuwa {prices}.", "Kuanzia {date}, bei za uanachama katika {country} zitabaki bei za sasa: {prices}."], "fr": ["Pour votre pays", "À partir du {date}", "À partir du {date}, les prix d'abonnement en {country} passeront à {prices}.", "À partir du {date}, les prix d'abonnement en {country} resteront aux prix actuels : {prices}."], "es": ["Para tu país", "Desde el {date}", "Desde el {date}, los precios de membresía en {country} cambiarán a {prices}.", "Desde el {date}, los precios de membresía en {country} se mantendrán en los precios actuales: {prices}."], "pt": ["Para o seu país", "A partir de {date}", "A partir de {date}, os preços de assinatura em {country} mudarão para {prices}.", "A partir de {date}, os preços de assinatura em {country} permanecerão nos preços atuais: {prices}."], "ru": ["Для вашей страны", "С {date}", "С {date} цены на подписку в стране {country} изменятся на {prices}.", "С {date} цены на подписку в стране {country} останутся на текущем уровне: {prices}."], "it": ["Per il tuo paese", "Dal {date}", "Dal {date}, i prezzi di abbonamento in {country} cambieranno in {prices}.", "Dal {date}, i prezzi di abbonamento in {country} resteranno ai prezzi attuali: {prices}."], "de": ["Für Ihr Land", "Ab {date}", "Ab {date} ändern sich die Mitgliedschaftspreise in {country} auf {prices}.", "Ab {date} bleiben die Mitgliedschaftspreise in {country} bei den aktuellen Preisen: {prices}."], "nl": ["Voor jouw land", "Vanaf {date}", "Vanaf {date} veranderen de lidmaatschapsprijzen in {country} naar {prices}.", "Vanaf {date} blijven de lidmaatschapsprijzen in {country} op de huidige prijzen: {prices}."], "pl": ["Dla Twojego kraju", "Od {date}", "Od {date} ceny członkostwa w kraju {country} zmienią się na {prices}.", "Od {date} ceny członkostwa w kraju {country} pozostaną na obecnym poziomie: {prices}."], "sv": ["För ditt land", "Från {date}", "Från {date} ändras medlemspriserna i {country} till {prices}.", "Från {date} förblir medlemspriserna i {country} på nuvarande priser: {prices}."], "da": ["Til dit land", "Fra {date}", "Fra {date} ændres medlemspriserne i {country} til {prices}.", "Fra {date} forbliver medlemspriserne i {country} på de nuværende priser: {prices}."], "fi": ["Maallesi", "Alkaen {date}", "Alkaen {date} jäsenhinnat maassa {country} muuttuvat hintoihin {prices}.", "Alkaen {date} jäsenhinnat maassa {country} pysyvät nykyisissä hinnoissa: {prices}."]};
  function regionT(idx) {
    var pack = REGION_I18N[lang()] || REGION_I18N.en;
    return pack[idx] || REGION_I18N.en[idx] || "";
  }
  function priceRegionOf(country) {
    var c = String(country || "").toUpperCase();
    if (PRICE_REGION_A[c]) return "A";
    if (PRICE_REGION_C_SOUTH_ASIA[c] || PRICE_REGION_C_LATIN[c]) return "C";
    if (PRICE_REGION_B[c]) return "B";
    return "C";
  }
  /* 접속 국가 판정 우선순위: 1) 방문 통계 국가 조회가 노출돼 있으면 재사용
     (lookupCountry), 2) 기기 시간대, 3) 브라우저 언어의 국가 코드,
     4) 앱 언어 대표 국가. 2~4는 추정이라 안내 문구를 함께 보여 줍니다. */
  var priceCountryCache = null;
  var priceCountryTriedLookup = false;
  function priceCountryInfo() {
    if (priceCountryCache) return priceCountryCache;
    var est = estimateCountry();
    priceCountryCache = { code: est.code || "", region: est.region || priceRegionOf(est.code), estimated: true };
    return priceCountryCache;
  }
  function refreshPriceCountry() {
    if (priceCountryTriedLookup) return;
    priceCountryTriedLookup = true;
    try {
      var cached = window.localStorage.getItem("teafai.country.v1");
      if (cached) {
        var parsed = JSON.parse(cached);
        var cc = String((parsed && parsed.c) || parsed || "").toUpperCase();
        if (/^[A-Z]{2}$/.test(cc) && parsed && Date.now() - Number(parsed.ts || 0) < 2592000000) {
          priceCountryCache = { code: cc, region: priceRegionOf(cc), estimated: false };
          return;
        }
      }
    } catch (e) {}
    var S = window.TeaFaiSupabase;
    if (!S || typeof S.lookupCountry !== "function") return;
    try {
      S.lookupCountry().then(function (country) {
        var c = String(country || "").toUpperCase();
        if (!/^[A-Z]{2}$/.test(c)) return;
        var before = priceCountryCache && (priceCountryCache.region + ":" + priceCountryCache.code);
        priceCountryCache = { code: c, region: priceRegionOf(c), estimated: false };
        try { window.localStorage.setItem("teafai.country.v1", JSON.stringify({ c: c, ts: Date.now() })); } catch (e) {}
        if (before !== priceCountryCache.region + ":" + c && document.getElementById("memberPanel")) renderMemberPanel();
      }).catch(function () {});
    } catch (e) {}
  }
  function localeOf() {
    return (window.TEAFaiI18N && window.TEAFaiI18N.LOCALE && window.TEAFaiI18N.LOCALE[lang()]) || lang();
  }
  function countryName(code) {
    if (!code) return "";
    try {
      var dn = new Intl.DisplayNames([localeOf()], { type: "region" });
      return dn.of(code) || code;
    } catch (e) { return code; }
  }
  function regionLabel(region) {
    if (region === "A") {
      return ["KR", "CN", "JP", "TW", "HK", "MO", "SG"].map(countryName).join("·");
    }
    return "";
  }
  function priceText(plan, amount, annual) {
    var tpl = t("member." + plan + (annual ? "PriceAnnual" : "Price"));
    var m = tpl.match(/[0-9][0-9., ]*[0-9]|[0-9]/);
    if (!m) return "₩" + amount.toLocaleString("en-US");
    var token = m[0];
    var sep = token.indexOf(".") >= 0 && token.indexOf(",") < 0 ? "." : token.indexOf(" ") >= 0 ? " " : ",";
    var grouped = String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
    return tpl.replace(token, grouped);
  }
  function futureDateText() {
    var date = "2027-02-01";
    try {
      date = new Intl.DateTimeFormat(localeOf(), { year: "numeric", month: "long", day: "numeric", calendar: "gregory", numberingSystem: "latn" }).format(new Date(2027, 1, 1));
    } catch (e) {}
    return date;
  }
  function futureFromText() {
    return regionT(1).replace("{date}", futureDateText());
  }
  function regionPricesText(region) {
    return ["personal", "teahouse", "maker"].map(function (plan) {
      var p = PRICE_FUTURE[region][plan];
      return t("member." + plan) + " " + priceText(plan, p[0], false) + " (" + priceText(plan, p[1], true) + ")";
    }).join(" · ");
  }
  /* 등급 카드 안: 접속 국가 구간 가격을 크게(pb-price), 그 아래에
     어느 국가 기준 가격인지 보여 줍니다. */
  function planFutureLine(plan) {
    if (isIOSNative()) {
      var offer = iosIntroOfferText(plan);
      return offer ? '<div style="font-size:.92em;font-weight:700;opacity:.88;margin:2px 0 6px">' + esc(offer) + "</div>" : "";
    }
    refreshPriceCountry();
    var info = priceCountryInfo();
    var place = info.code ? countryName(info.code) : regionLabel(info.region);
    return '<div style="font-size:.92em;font-weight:700;opacity:.88;margin:2px 0 6px">' +
      esc(regionT(0) + (place ? " · " + place : "")) + "</div>";
  }
  /* 가격 안내 카드: 접속 국가 구간 가격만 크게·굵게 보여 줍니다.
     연간 혜택은 다우 2개월 무료, 다실·다원 6개월 무료로 등급별로 안내합니다. */
  function earlyPriceHtml() {
    if (isIOSNative()) return "";
    refreshPriceCountry();
    var info = priceCountryInfo();
    var place = info.code ? countryName(info.code) : regionLabel(info.region);
    var notice = (place ? place + " · " : "") + regionPricesText(info.region);
    var annualNote = t("member.personal") + ": " + annualSaveText("personal") +
      " · " + t("member.teahouse") + "·" + t("member.maker") + ": " + annualSaveText("teahouse");
    var html = '<p style="font-size:1.08em;font-weight:800;line-height:1.55;margin:6px 0">' +
      esc(notice) + "</p>" +
      '<p style="line-height:1.55;margin:6px 0">' + esc(annualNote) + "</p>";
    return html;
  }

  /* 다실·다원 연간 6개월 무료 문구 (다우는 기존 member.annualSave 2개월 무료) */
  var ANNUAL_SAVE6_I18N = {
    ko:"6개월 무료", en:"6 months free", "zh-CN":"年付享6个月免费", "zh-TW":"年付享6個月免費",
    ja:"年額なら6か月無料", yue:"年付送6個月", hi:"वार्षिक पर 6 महीने मुफ़्त", th:"รายปี ฟรี 6 เดือน",
    vi:"Gói năm: miễn phí 6 tháng", ar:"6 أشهر مجانًا مع السنوي", ind:"6 bulan gratis dengan tahunan",
    tur:"Yıllıkta 6 ay ücretsiz", es:"6 meses gratis con el plan anual", fr:"6 mois offerts avec l'annuel",
    ms:"6 bulan percuma dengan tahunan", de:"6 Monate gratis bei jährlicher Zahlung",
    ru:"6 месяцев бесплатно при годовом", pt:"6 meses grátis", pl:"6 miesięcy gratis",
    nl:"6 maanden gratis", mn:"6 сар үнэ төлбөргүй", my:"၆ လ အခမဲ့", km:"ឥតគិតថ្លៃ 6 ខែ",
    da:"6 måneder gratis", fi:"6 kuukautta ilmaiseksi", it:"6 mesi gratuiti", sv:"6 månader gratis",
    he:"6 חודשים חינם", tl:"6 buwang libre", sw:"Miezi 6 bure", si:"මාස 6ක් නොමිලේ", bn:"6 মাস বিনামূল্যে"
  };
  function annualSaveText(plan) {
    /* iOS에서는 소개 오퍼 조건을 StoreKit 값으로만 planFutureLine에 표시합니다.
       오퍼가 없는데 "6개월 무료"를 약속하지 않습니다. */
    if (isIOSNative()) return "";
    if (plan === "personal") return t("member.annualSave");
    return ANNUAL_SAVE6_I18N[lang()] || ANNUAL_SAVE6_I18N.en;
  }
  /* 접속 국가 구간 가격 (카드 현재가) */
  function planPriceText(plan) {
    if (isIOSNative()) {
      var prod = iosProductFor(plan);
      /* App Store 심사: 가격은 StoreKit이 준 현지 가격(priceString)만 표시.
         상품을 못 불러온 동안은 가격을 지어내지 않고 빈칸으로 둡니다. */
      if (!prod || !prod.priceString) return "";
      return prod.priceString + " / " + t(billingPeriod === "annual" ? "member.billingAnnual" : "member.billingMonthly");
    }
    refreshPriceCountry();
    var info = priceCountryInfo();
    var annual = typeof billingPeriod !== "undefined" && billingPeriod === "annual";
    return priceText(plan, PRICE_FUTURE[info.region][plan][annual ? 1 : 0], annual);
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

  /* 찻잎 자체를 찍었을 때 — 잎 모양·색으로 DB 사진과 비교한 유사 후보 (2026-12-26 CHOI) */
  var CAM_LEAF_I18N = {
    ko:{similar:"잎 모양·색이 비슷한 차",note:"사진 속 잎의 모양·색으로 DB 사진과 비교한 후보예요. 사진만으로는 차종을 확정할 수 없어요.",tip:"찻잎 자체를 찍어도 비슷한 차를 찾아드려요."},
    en:{similar:"Teas with similar leaf shape and color",note:"Candidates matched by comparing the leaf shape and color in your photo with our DB photos. A photo alone cannot confirm the exact tea.",tip:"You can also photograph the tea leaves themselves to find similar teas."},
    "zh-CN":{similar:"叶形与颜色相近的茶",note:"这是根据照片中茶叶的形状与颜色，与数据库照片比对得到的候选。仅凭照片无法确定具体茶种。",tip:"也可以直接拍摄茶叶本身来查找相近的茶。"},
    "zh-TW":{similar:"葉形與顏色相近的茶",note:"這是根據照片中茶葉的形狀與顏色，與資料庫照片比對得到的候選。僅憑照片無法確定具體茶種。",tip:"也可以直接拍攝茶葉本身來查找相近的茶。"},
    ja:{similar:"葉の形と色が似ているお茶",note:"写真の葉の形と色をDB写真と比べた候補です。写真だけでは茶種を確定できません。",tip:"茶葉そのものを撮っても、似ているお茶を探せます。"},
    yue:{similar:"葉形同顏色相近嘅茶",note:"呢啲係按相入面茶葉嘅形狀同顏色，同資料庫相片比對得出嘅候選。淨係靠相片唔可以確定茶種。",tip:"直接影茶葉本身都可以搵到相近嘅茶。"},
    hi:{similar:"पत्ती के आकार और रंग में मिलती-जुलती चाय",note:"ये उम्मीदवार आपकी फ़ोटो में पत्ती के आकार और रंग की तुलना हमारे DB फ़ोटो से करके चुने गए हैं। केवल फ़ोटो से सटीक चाय निश्चित नहीं की जा सकती।",tip:"आप चाय की पत्तियों की ही फ़ोटो लेकर भी मिलती-जुलती चाय खोज सकते हैं।"},
    th:{similar:"ชาที่รูปใบและสีคล้ายกัน",note:"ตัวเลือกเหล่านี้เทียบจากรูปใบและสีในภาพของคุณกับภาพในฐานข้อมูล ภาพเพียงอย่างเดียวไม่สามารถยืนยันชนิดชาได้",tip:"ถ่ายภาพใบชาโดยตรงก็ค้นหาชาที่คล้ายกันได้เช่นกัน"},
    vi:{similar:"Trà có hình lá và màu tương tự",note:"Các ứng viên được so sánh theo hình lá và màu trong ảnh của bạn với ảnh trong DB. Chỉ một bức ảnh không thể xác định chính xác loại trà.",tip:"Bạn cũng có thể chụp trực tiếp lá trà để tìm trà tương tự."},
    ar:{similar:"شاي متشابه في شكل الورقة ولونها",note:"هذه مرشحات بمقارنة شكل الورقة ولونها في صورتك مع صور قاعدة البيانات. الصورة وحدها لا تؤكد نوع الشاي بدقة.",tip:"يمكنك أيضًا تصوير أوراق الشاي نفسها للعثور على شاي مشابه."},
    ind:{similar:"Teh dengan bentuk dan warna daun serupa",note:"Kandidat ini dicocokkan dengan membandingkan bentuk dan warna daun di foto Anda dengan foto DB kami. Foto saja tidak dapat memastikan jenis tehnya.",tip:"Anda juga dapat memotret daun tehnya langsung untuk menemukan teh serupa."},
    tur:{similar:"Yaprak şekli ve rengi benzer çaylar",note:"Bu adaylar, fotoğrafınızdaki yaprak şekli ve renginin DB fotoğraflarımızla karşılaştırılmasıyla seçildi. Yalnızca fotoğraf çay türünü kesinleştirmez.",tip:"Benzer çaylar bulmak için çay yapraklarının kendisini de fotoğraflayabilirsiniz."},
    es:{similar:"Tés con forma y color de hoja similares",note:"Candidatos obtenidos comparando la forma y el color de la hoja de tu foto con nuestras fotos de la base de datos. Una foto sola no puede confirmar el té exacto.",tip:"También puedes fotografiar las propias hojas de té para encontrar tés similares."},
    fr:{similar:"Thés à la forme et couleur de feuille similaires",note:"Candidats obtenus en comparant la forme et la couleur des feuilles de votre photo avec nos photos de base de données. Une photo seule ne peut pas confirmer le thé exact.",tip:"Vous pouvez aussi photographier les feuilles de thé elles-mêmes pour trouver des thés similaires."},
    ms:{similar:"Teh dengan bentuk dan warna daun yang serupa",note:"Calon ini dipadankan dengan membandingkan bentuk dan warna daun dalam foto anda dengan foto DB kami. Foto sahaja tidak dapat mengesahkan jenis teh yang tepat.",tip:"Anda juga boleh mengambil gambar daun teh itu sendiri untuk mencari teh yang serupa."},
    de:{similar:"Tees mit ähnlicher Blattform und -farbe",note:"Kandidaten durch Vergleich von Blattform und -farbe auf Ihrem Foto mit unseren DB-Fotos. Ein Foto allein kann den genauen Tee nicht bestätigen.",tip:"Sie können auch die Teeblätter selbst fotografieren, um ähnliche Tees zu finden."},
    ru:{similar:"Чаи с похожей формой и цветом листа",note:"Кандидаты подобраны сравнением формы и цвета листа на вашем фото с фото из нашей базы. По одному фото точный чай подтвердить нельзя.",tip:"Можно фотографировать и сами чайные листья, чтобы найти похожие чаи."},
    pt:{similar:"Chás com forma e cor de folha semelhantes",note:"Candidatos obtidos comparando a forma e a cor da folha na sua foto com as fotos do nosso banco de dados. Uma foto sozinha não confirma o chá exato.",tip:"Você também pode fotografar as próprias folhas de chá para encontrar chás semelhantes."},
    pl:{similar:"Herbaty o podobnym kształcie i kolorze liścia",note:"Kandydaci dobrani przez porównanie kształtu i koloru liścia na Twoim zdjęciu ze zdjęciami z naszej bazy. Samo zdjęcie nie potwierdzi dokładnej herbaty.",tip:"Możesz też fotografować same liście herbaty, aby znaleźć podobne herbaty."},
    nl:{similar:"Theeën met vergelijkbare bladvorm en -kleur",note:"Kandidaten door de bladvorm en -kleur op je foto te vergelijken met onze DB-foto's. Een foto alleen kan de exacte thee niet bevestigen.",tip:"Je kunt ook de theebladeren zelf fotograferen om vergelijkbare theeën te vinden."},
    mn:{similar:"Навчны хэлбэр, өнгө төстэй цайнууд",note:"Эдгээр нь таны зураг дээрх навчны хэлбэр, өнгийг манай DB зургуудтай харьцуулж сонгосон нэр дэвшигчид юм. Зөвхөн зургаар цайг баттай тодорхойлох боломжгүй.",tip:"Төстэй цай олохын тулд цайны навчийг өөрөө ч зураг авч болно."},
    my:{similar:"အရွက်ပုံသဏ္ဍာန်နှင့် အရောင် ဆင်တူသော လက်ဖက်ရည်များ",note:"သင့်ဓာတ်ပုံရှိ အရွက်ပုံသဏ္ဍာန်နှင့် အရောင်ကို ကျွန်ုပ်တို့၏ DB ဓာတ်ပုံများနှင့် နှိုင်းယှဉ်၍ ရွေးချယ်ထားသော ကိုယ်စားလှယ်များဖြစ်သည်။ ဓာတ်ပုံတစ်ခုတည်းဖြင့် လက်ဖက်ရည်အမျိုးအစားကို အတည်မပြုနိုင်ပါ။",tip:"ဆင်တူသော လက်ဖက်ရည်များ ရှာရန် လက်ဖက်ရွက်များကိုယ်တိုင်ကိုလည်း ဓာတ်ပုံရိုက်နိုင်ပါသည်။"},
    km:{similar:"តែដែលមានរូបរាង និងពណ៌ស្លឹកស្រដៀងគ្នា",note:"បេក្ខជនទាំងនេះត្រូវបានជ្រើសរើសដោយប្រៀបធៀបរូបរាង និងពណ៌ស្លឹកក្នុងរូបថតរបស់អ្នក ជាមួយរូបថតក្នុងមូលដ្ឋានទិន្នន័យរបស់យើង។ រូបថតតែមួយមិនអាចបញ្ជាក់ប្រភេទតែបានច្បាស់ទេ។",tip:"អ្នកក៏អាចថតស្លឹកតែដោយផ្ទាល់ ដើម្បីស្វែងរកតែស្រដៀងគ្នាផងដែរ។"},
    da:{similar:"Teer med lignende bladform og -farve",note:"Kandidater fundet ved at sammenligne bladform og -farve på dit foto med vores DB-fotos. Et foto alene kan ikke bekræfte den nøjagtige te.",tip:"Du kan også fotografere selve tebladene for at finde lignende teer."},
    fi:{similar:"Samankaltaisen lehden muodon ja värin teet",note:"Ehdokkaat on valittu vertaamalla kuvasi lehden muotoa ja väriä DB-kuviimme. Pelkkä kuva ei voi vahvistaa tarkkaa teetä.",tip:"Voit myös kuvata itse teenlehtiä löytääksesi samankaltaisia teetä."},
    it:{similar:"Tè con forma e colore della foglia simili",note:"Candidati ottenuti confrontando forma e colore della foglia nella tua foto con le foto del nostro database. Una foto da sola non può confermare il tè esatto.",tip:"Puoi anche fotografare le foglie di tè stesse per trovare tè simili."},
    sv:{similar:"Teer med liknande bladform och färg",note:"Kandidater framtagna genom att jämföra bladform och färg på ditt foto med våra DB-foton. Ett foto ensamt kan inte bekräfta det exakta teet.",tip:"Du kan också fotografera själva tebladen för att hitta liknande teer."},
    he:{similar:"תה עם צורת עלה וצבע דומים",note:"מועמדים שנבחרו בהשוואת צורת העלה וצבעו בתמונה שלך לתמונות מסד הנתונים שלנו. תמונה לבדה אינה יכולה לאשר את התה המדויק.",tip:"אפשר גם לצלם את עלי התה עצמם כדי למצוא תה דומה."},
    tl:{similar:"Mga tsaang may katulad na hugis at kulay ng dahon",note:"Mga kandidatong pinili sa paghahambing ng hugis at kulay ng dahon sa iyong larawan sa aming mga larawan sa DB. Ang larawan lamang ay hindi makapagkumpirma ng eksaktong tsaa.",tip:"Maaari mo ring kunan ang mismong dahon ng tsaa upang makahanap ng katulad na tsaa."},
    sw:{similar:"Chai zenye umbo na rangi ya jani inayofanana",note:"Wagombea waliochaguliwa kwa kulinganisha umbo na rangi ya jani kwenye picha yako na picha za DB yetu. Picha pekee haiwezi kuthibitisha chai halisi.",tip:"Unaweza pia kupiga picha majani ya chai yenyewe kupata chai zinazofanana."},
    si:{similar:"කොළ හැඩය සහ වර්ණය සමාන තේ වර්ග",note:"ඔබේ ඡායාරූපයේ කොළ හැඩය සහ වර්ණය අපගේ DB ඡායාරූප සමඟ සංසන්දනය කර තෝරාගත් අපේක්ෂකයින්ය. ඡායාරූපයකින් පමණක් නිවැරදි තේ වර්ගය තහවුරු කළ නොහැක.",tip:"සමාන තේ වර්ග සොයා ගැනීමට තේ කොළම ඡායාරූප ගත හැකිය."},
    bn:{similar:"পাতার আকার ও রঙে মিল থাকা চা",note:"আপনার ছবির পাতার আকার ও রঙ আমাদের DB ছবির সঙ্গে তুলনা করে বেছে নেওয়া প্রার্থী। শুধু ছবি দিয়ে সঠিক চা নিশ্চিত করা যায় না।",tip:"মিল থাকা চা খুঁজতে চা পাতার ছবিও তুলতে পারেন।"}
  };
  function camLeafT(key) {
    var pack = CAM_LEAF_I18N[lang()] || CAM_LEAF_I18N.en;
    return pack[key] || CAM_LEAF_I18N.en[key] || key;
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
  var TRANS_FREE_CHARS = 500000; /* 번역 월 50만 자 무료 (2026-12-20 CHOI) */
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
  /* 번역 사용 글자 수 기록 — 같은 닉네임을 써서 커뮤니티 목록에서
     제외되고, 본문 접두사로 Vision 기록과 구분합니다. 글자 수만 남기고
     번역한 글 자체는 저장하지 않습니다. */
  function transUsageRecord(chars) {
    if (!chars || chars <= 0) return;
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
          client_id: "transusage-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
          post_type: "question",
          nickname: API_USAGE_NICK,
          body: "[translate-usage] " + chars + " chars",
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
      "/rest/v1/community_posts?select=body&nickname=eq." + API_USAGE_NICK +
      "&created_at=gte." + encodeURIComponent(since) + "&limit=10000";
    return fetch(url, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: "Bearer " + cfg.anonKey
      }
    }).then(function (res) {
      if (!res.ok) return null;
      return res.json().then(function (rows) {
        if (!Array.isArray(rows)) return null;
        var photos = 0, transChars = 0;
        rows.forEach(function (r) {
          var b = String((r && r.body) || "");
          if (b.indexOf("[translate-usage]") === 0) {
            var n = parseInt(b.replace(/[^0-9]/g, ""), 10);
            if (!isNaN(n)) transChars += n;
          } else if (b.indexOf("[api-usage]") === 0) {
            photos += 1;
          }
        });
        var used = (API_BASELINE.month === month ? API_BASELINE.units : 0) +
          photos * API_UNITS_PER_PHOTO;
        return {
          used: used, remain: Math.max(0, API_FREE_UNITS - used),
          transUsed: transChars,
          transRemain: Math.max(0, TRANS_FREE_CHARS - transChars)
        };
      });
    }).catch(function () { return null; });
  }
  /* 관리자 전용 — 스마트 카메라 잔여횟수 줄 바로 밑에 API·번역 무료
     사용량을 같은 형식으로 표시합니다 (2026-12-20 CHOI). 일반 사용자에게는
     보이지 않아 번역에 따로 횟수 제한이 있는 것처럼 보이지 않습니다. */
  function apiUsageHtml() {
    if (!isOwnerDevice()) return "";
    return '<p class="lens-note lens-api-usage">' +
      esc(camT("apiUsage", { used: "…", remain: "…" })) + "</p>" +
      '<p class="lens-note lens-trans-usage">' +
      esc(camT("transUsage", { used: "…", remain: "…" })) + "</p>";
  }
  function refreshApiUsage(mount) {
    if (!mount || !isOwnerDevice()) return;
    var el = mount.querySelector(".lens-api-usage");
    var tel = mount.querySelector(".lens-trans-usage");
    if (!el && !tel) return;
    apiUsageFetch().then(function (u) {
      if (!u) return;
      /* 표시는 사진 장수 기준(유닛÷3) — 월 무료 약 333장 */
      if (el && el.isConnected) {
        el.textContent = camT("apiUsage", {
          used: Math.round(u.used / API_UNITS_PER_PHOTO).toLocaleString(),
          remain: Math.floor(u.remain / API_UNITS_PER_PHOTO).toLocaleString()
        });
      }
      /* 번역은 글자 수 기준 — 월 50만 자 무료 */
      if (tel && tel.isConnected) {
        tel.textContent = camT("transUsage", {
          used: u.transUsed.toLocaleString(),
          remain: u.transRemain.toLocaleString()
        });
      }
    });
  }
  function camNorm(s) {
    return String(s || "").toLowerCase().replace(/[\s\-_·.,/()\[\]'"]/g, "");
  }
  /* OCR 글자·로고·라벨로 차 DB와 스토어 제품을 대조해 후보를 뽑습니다 */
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

  /* 번역·인식 결과가 보이차처럼 넓은 이름이면 보이 생차·보이 숙차 같은
     비슷한 차를 선택지로 보여 줍니다. 누르면 DB 상세로 이어집니다. */
  function camSimilar(texts, match) {
    var hay = camNorm((texts || []).join(" "));
    if (!hay) return [];
    var exclude = {};
    ((match && match.teas) || []).forEach(function (tea) { exclude[tea.id] = 1; });
    var scored = [];
    (D.teas || []).forEach(function (tea) {
      if (exclude[tea.id]) return;
      var score = 0;
      String(tea.name || "").split(/[\s()·\/-]+/).forEach(function (tok) {
        var tt = camNorm(tok);
        if (tt.length < 2) return;
        var core = tt.replace(/차$/, "");
        if (hay.indexOf(tt) >= 0) score += tt.length * 3;
        else if (core.length >= 2 && hay.indexOf(core) >= 0) score += core.length * 2;
      });
      [tea.hz, tea.hs].concat(tea.alias || []).forEach(function (n) {
        var nn = camNorm(n);
        if (nn.length >= 2 && hay.indexOf(nn) >= 0) score += 10;
      });
      if (score >= 4) scored.push({ tea: tea, score: score, len: camNorm(tea.name).length });
    });
    scored.sort(function (a, b) { return b.score - a.score || a.len - b.len; });
    return scored.slice(0, 6).map(function (x) { return x.tea; });
  }
  function camTeaBtn(tea) {
    var teaImg = tea.photo && tea.photo.f ? "images/teas-thumb/" + tea.photo.f : "";
    return '<button type="button" class="lens-hit" data-cam-tea="' + esc(tea.id) +
      '" style="width:100%;text-align:left;cursor:pointer">' +
      '<span class="store-thumb' + (teaImg ? " has-photo" : "") + '" aria-hidden="true">' +
      esc(tea.hanja || "茶") +
      (teaImg ? '<img data-save-photo="' + esc(tea.id) + '" src="' + esc(teaImg) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()" />' : "") +
      "</span>" +
      '<span class="lh-text"><b>' + esc(tea.name) + "</b><em>" +
      esc(tea.groupName || "") + "</em></span></button>";
  }
  /* 원문이 DB 차 이름·한자와 정확히 같으면 번역 대신 DB 표기를 씁니다.
     예: 蒙頂甘露 → 몽정감로 */
  function camDbName(text) {
    var nn = camNorm(text);
    if (nn.length < 2) return "";
    var found = "";
    (D.teas || []).forEach(function (tea) {
      if (found) return;
      [tea.name, tea.hz, tea.hs].concat(tea.alias || []).forEach(function (n) {
        if (!found && camNorm(n) === nn) found = tea.name;
      });
    });
    return found;
  }

  /* 찻잎 자체 사진 유사 추천 — 새 API 없이 기존 Vision 라벨로 잎 사진인지
     가리고, 사진 픽셀의 색·질감 특징을 DB 찻잎 사진 특징(leaf-features.js)과
     비교합니다. 포장지 인식(글자·로고) 흐름은 그대로 둡니다. */
  var leafDbPromise = null;
  function camLeafDb() {
    if (window.TEAFaiLeafFeatures) return Promise.resolve(window.TEAFaiLeafFeatures);
    if (!leafDbPromise) {
      leafDbPromise = new Promise(function (resolve) {
        var sc = document.createElement("script");
        sc.src = "leaf-features.js?v=1";
        sc.onload = function () { resolve(window.TEAFaiLeafFeatures || null); };
        sc.onerror = function () { resolve(null); };
        document.head.appendChild(sc);
      });
    }
    return leafDbPromise;
  }
  /* DB 특징과 같은 방식: 흰 배경을 빼고 색상 히스토그램·채도·밝기·질감 */
  function camLeafFeatures(file) {
    return new Promise(function (resolve) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        try {
          var size = 96;
          var side = Math.min(img.width, img.height);
          var canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
          URL.revokeObjectURL(url);
          var px = ctx.getImageData(0, 0, size, size).data;
          var hist = [0,0,0,0,0,0,0,0,0,0,0,0];
          var sat = 0, val = 0, dark = 0, light = 0, n = 0;
          var gray = new Float32Array(size * size);
          var mask = new Uint8Array(size * size);
          for (var i = 0; i < size * size; i++) {
            var r = px[i * 4] / 255, g = px[i * 4 + 1] / 255, b = px[i * 4 + 2] / 255;
            gray[i] = (r + g + b) / 3 * 255;
            var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
            var v = mx, sv = mx ? (mx - mn) / mx : 0;
            if (sv < 0.08 && v > 0.92) continue;
            var h = 0;
            if (mx !== mn) {
              var d = mx - mn;
              if (mx === r) h = ((g - b) / d) % 6;
              else if (mx === g) h = (b - r) / d + 2;
              else h = (r - g) / d + 4;
              h /= 6;
              if (h < 0) h += 1;
            }
            mask[i] = 1;
            n++;
            hist[Math.floor(h * 12) % 12] += sv;
            sat += sv; val += v;
            if (v < 0.35) dark++;
            if (v > 0.75) light++;
          }
          if (n < 200) { resolve(null); return; }
          var tot = hist.reduce(function (a, x) { return a + x; }, 0) || 1;
          var edge = 0, ec = 0;
          for (var y = 0; y < size; y++) {
            for (var x = 0; x < size - 1; x++) {
              var j = y * size + x;
              if (mask[j] && mask[j + 1]) { edge += Math.abs(gray[j + 1] - gray[j]); ec++; }
            }
          }
          var feat = hist.map(function (x) { return x / tot; });
          feat.push(sat / n, val / n, dark / n, light / n, Math.min(1, (ec ? edge / ec : 0) / 40));
          resolve(feat);
        } catch (e) { resolve(null); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(null); };
      img.src = url;
    });
  }
  function camLeafSimilar(file, labels, match) {
    var lab = (labels || []).join(" ").toLowerCase();
    var leafLike = /tea|leaf|leaves|herb|plant|matcha|oolong|sencha/.test(lab);
    return camLeafFeatures(file).then(function (feat) {
      if (!feat) return [];
      /* 잎 사진으로 볼 근거: Vision 라벨이 차·잎이거나, 초록·황록 잎 색이 뚜렷할 때 */
      var greenish = feat[1] + feat[2] + feat[3] + feat[4];
      if (!leafLike && greenish < 0.35) return [];
      return camLeafDb().then(function (db) {
        if (!db) return [];
        var groupBoost = {};
        if (/green tea|matcha|sencha/.test(lab)) groupBoost.green = 0.03;
        if (/black tea/.test(lab)) groupBoost.black = 0.03;
        if (/oolong/.test(lab)) groupBoost.oolong = 0.03;
        if (/white tea/.test(lab)) groupBoost.white = 0.03;
        if (/herb/.test(lab)) { groupBoost.herb = 0.02; groupBoost.flower = 0.02; }
        var exclude = {};
        ((match && match.teas) || []).forEach(function (tea) { exclude[tea.id] = 1; });
        var scored = [];
        (D.teas || []).forEach(function (tea) {
          if (exclude[tea.id]) return;
          var f = db[tea.id];
          if (!f) return;
          var hue = 0;
          for (var i = 0; i < 12; i++) hue += Math.abs(feat[i] - f[i] / 100);
          var dist = hue / 2 * 0.55 +
            Math.abs(feat[12] - f[12] / 100) * 0.15 +
            Math.abs(feat[13] - f[13] / 100) * 0.15 +
            Math.abs(feat[14] - f[14] / 100) * 0.08 +
            Math.abs(feat[15] - f[15] / 100) * 0.04 +
            Math.abs(feat[16] - f[16] / 100) * 0.03;
          dist -= groupBoost[tea.group] || 0;
          scored.push({ tea: tea, dist: dist });
        });
        scored.sort(function (a, b) { return a.dist - b.dist; });
        return scored.slice(0, 6).map(function (x) {
          return { tea: x.tea, pct: Math.max(50, Math.min(99, Math.round(100 * (1 - x.dist)))) };
        });
      });
    }).catch(function () { return []; });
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
    if (!cfg || !cfg.url || !cfg.anonKey) return Promise.resolve({ state: "error" });
    return camShrink(file).then(function (b64) {
      if (!b64) return { state: "error" };
      var ctrl = ("AbortController" in window) ? new AbortController() : null;
      var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 20000) : null;
      return fetch(String(cfg.url).replace(/\/+$/, "") + "/functions/v1/recognize-tea", {
        method: "POST",
        headers: {
          apikey: cfg.anonKey,
          Authorization: "Bearer " + cfg.anonKey,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ image: b64, target: lang() }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        if (timer) clearTimeout(timer);
        if (!res.ok) return { state: "error" };
        return res.json().then(function (data) {
          if (!data || !data.ok) return { state: "error" };
          camCountUp();
          apiUsageRecord();
          var transChars = (data.translations || []).reduce(function (sum, x) {
            return sum + String((x && x.source) || "").length;
          }, 0);
          transUsageRecord(transChars);
          var texts = (data.texts || []).concat(data.logos || [], data.labels || []);
          var match = camMatch(texts);
          var translations = (data.translations || []).filter(function (x) {
            return x && x.translated && camNorm(x.translated) !== camNorm(x.source);
          });
          var simTexts = texts.concat(translations.map(function (x) { return x.translated; }));
          return camLeafSimilar(file, data.labels || [], match).then(function (leaf) {
            return { state: "ok", texts: data.texts || [], translations: translations,
              match: match, similar: camSimilar(simTexts, match), leaf: leaf };
          });
        });
      }).catch(function () {
        if (timer) clearTimeout(timer);
        return { state: "error" };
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
      /* 직접 링크가 있는 티백만 후보로 보여 줍니다 (검색 링크 제거) */
      if (!(bag.affiliate && bag.affiliate.url)) return;
      out.push({
        id: bag.id,
        title: (brand ? brand + " · " : "") + normTitle(bag.name),
        sub: t("bag.brew", { temp: bag.temp, dur: fmtDur(bag.seconds) }),
        glyph: "包",
        url: String(bag.affiliate.url)
      });
    });
    if (!out.length) {
      D.teas.forEach(function (tea) {
        var hay = [tea.name, tea.sub, tea.groupName, tea.oneLine, (tea.alias || []).join(" ")].join(" ").toLowerCase();
        if (hay.indexOf(needle) < 0) return;
        var g = null;
        for (var i = 0; i < D.groups.length; i++) if (D.groups[i].id === tea.group) g = D.groups[i];
        /* 이 차에 직접 연결된 잎차 상품이 있을 때만 후보로 보여 줍니다 */
        var aff = affiliate();
        var direct = null;
        ((aff && aff.items) || []).forEach(function (it) {
          if (direct || it.kind !== "leaf" || !it.url) return;
          if (it.tea_id === tea.id || (it.tea_ids && it.tea_ids.indexOf(tea.id) >= 0)) direct = it;
        });
        if (!direct) return;
        out.push({
          id: tea.id,
          title: tea.name,
          sub: tea.groupName || "",
          glyph: tea.hanja || "茶",
          url: String(direct.url),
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
      else if (cam.state === "error") html += '<p class="lens-empty">' + esc(camT("error")) + "</p>" +
        '<button class="lens-btn" type="button" data-cam-request style="margin-top:8px">' +
        esc(t("req.btn")) + "</button>";
      else if (cam.state === "limit") html += '<p class="lens-empty">' + esc(camT("limit")) + "</p>";
      else if (cam.state === "ok") {
        if (cam.texts && cam.texts.length) {
          html += '<p class="lens-note"><b>' + esc(camT("ocr")) + "</b><br>" +
            esc(cam.texts.slice(0, 6).join(" · ")) + "</p>";
        }
        if (cam.translations && cam.translations.length) {
          html += '<p class="lens-note"><b>' + esc(camT("trans")) + "</b><br>" +
            cam.translations.slice(0, 6).map(function (x) {
              return esc(x.source) + " → " + esc(camDbName(x.source) || x.translated);
            }).join("<br>") + "</p>";
        }
        var m = cam.match || { teas: [], items: [] };
        if (m.teas.length || m.items.length) {
          html += '<p class="lens-note"><b>' + esc(camT("cand")) + "</b></p>";
          html += m.teas.map(function (tea) {
            var teaImg = tea.photo && tea.photo.f ? "images/teas-thumb/" + tea.photo.f : "";
            return '<button type="button" class="lens-hit" data-cam-tea="' + esc(tea.id) +
              '" style="width:100%;text-align:left;cursor:pointer">' +
              '<span class="store-thumb' + (teaImg ? " has-photo" : "") + '" aria-hidden="true">' +
              esc(tea.hanja || "茶") +
              (teaImg ? '<img data-save-photo="' + esc(tea.id) + '" src="' + esc(teaImg) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()" />' : "") +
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
          if (cam.similar && cam.similar.length) {
            html += '<p class="lens-note"><b>' + esc(camT("similar")) + "</b></p>";
            html += cam.similar.map(camTeaBtn).join("");
          }
        } else if (cam.similar && cam.similar.length) {
          html += '<p class="lens-note"><b>' + esc(camT("similar")) + "</b></p>";
          html += cam.similar.map(camTeaBtn).join("");
        } else if (!(cam.leaf && cam.leaf.length)) {
          html += '<p class="lens-empty">' + esc(t("lens.noMatch")) + "</p>" +
            '<button class="lens-btn" type="button" data-cam-request style="margin-top:8px">' +
            esc(t("req.btn")) + "</button>";
        }
        if (cam.leaf && cam.leaf.length) {
          html += '<p class="lens-note"><b>' + esc(camLeafT("similar")) + "</b><br>" +
            esc(camLeafT("note")) + "</p>";
          html += cam.leaf.map(function (x) {
            var tea = x.tea;
            var teaImg = tea.photo && tea.photo.f ? "images/teas-thumb/" + tea.photo.f : "";
            return '<button type="button" class="lens-hit" data-cam-tea="' + esc(tea.id) +
              '" style="width:100%;text-align:left;cursor:pointer">' +
              '<span class="store-thumb' + (teaImg ? " has-photo" : "") + '" aria-hidden="true">' +
              esc(tea.hanja || "茶") +
              (teaImg ? '<img data-save-photo="' + esc(tea.id) + '" src="' + esc(teaImg) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()" />' : "") +
              "</span>" +
              '<span class="lh-text"><b>' + esc(tea.name) + "</b><em>" +
              esc(tea.groupName || "") + " · " + x.pct + "%</em></span></button>";
          }).join("");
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
      esc(camT("tip")) + " " + esc(camLeafT("tip")) +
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
      camRecognize(file).catch(function () { return { state: "error" }; })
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
     다우(1,900) ⊂ 다실(11,900) ⊂ 다원(21,900) — 위 등급은 아래 등급의 기능을 모두 포함합니다.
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
  /* 기본 선택은 연간(2개월 무료)입니다. 직접 월간을 고른 기기만 그 선택을 유지합니다. */
  var billingPeriod = "annual";
  try {
    if (window.localStorage.getItem("teafai.billingPeriod.v2") === "monthly") billingPeriod = "monthly";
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
    if (s.expiresAt && Number(s.expiresAt) <= Date.now()) {
      storeSet(MEMBER_KEY, { plan: "none", sku: null, since: Date.now(), source: "expired-gift" });
      return { plan: "none", rank: 0 };
    }
    var plan = LEGACY[s.plan] || s.plan;
    if (RANK[plan] == null) return { plan: "none", rank: 0 };
    s.plan = plan;
    s.rank = RANK[plan];
    return s;
  }
  function rank() {
    return memberState().rank || 0;
  }
  /* 다우 이상 — 파트너 목록·지도 열람 */
  function unlocked() {
    return rank() >= 1;
  }
  /* 다실 이상 — 매장 정보·메뉴 업로드 */
  function canUploadShop() {
    return rank() >= 2;
  }
  /* 다원 — 자사 제품 업로드 */
  function shopPhotoMax() {
    return canUploadProduct() ? 5 : 3;
  }
  function canUploadProduct() {
    return rank() >= 3;
  }


  /* ---------------- iOS StoreKit (Capacitor 네이티브 셸) ----------------
     iOS 앱 안에서는 Google Play 결제를 절대 열지 않습니다(심사 3.1.1/3.1.2
     외부 결제 유도 금지). @capgo/native-purchases(StoreKit 2)로 구매·복원하고,
     가격 표시는 StoreKit priceString만 씁니다. 상품 6종은 SKU/SKU_ANNUAL과
     같은 ID를 App Store Connect에 등록해야 합니다. */
  function isIOSNative() {
    try {
      var C = window.Capacitor;
      if (!C) return false;
      if (typeof C.getPlatform === "function") return C.getPlatform() === "ios";
      return C.platform === "ios";
    } catch (e) { return false; }
  }
  var iosPluginCache = null;
  function iosPurchases() {
    if (iosPluginCache) return iosPluginCache;
    try {
      var C = window.Capacitor;
      if (!C) return null;
      if (C.Plugins && C.Plugins.NativePurchases) iosPluginCache = C.Plugins.NativePurchases;
      else if (typeof C.registerPlugin === "function") iosPluginCache = C.registerPlugin("NativePurchases");
    } catch (e) {}
    return iosPluginCache;
  }
  var iosProducts = {}; /* sku -> StoreKit Product */
  var iosProductsTried = false;
  function iosProductFor(plan) {
    return iosProducts[skuFor(plan)] || null;
  }
  function loadIOSProducts() {
    var plugin = iosPurchases();
    if (!plugin || iosProductsTried) return Promise.resolve(false);
    iosProductsTried = true;
    var ids = PLAN_ORDER.map(function (plan) { return SKU[plan]; })
      .concat(PLAN_ORDER.map(function (plan) { return SKU_ANNUAL[plan]; }));
    return plugin.getProducts({ productIdentifiers: ids, productType: "subs" })
      .then(function (res) {
        ((res && res.products) || []).forEach(function (prod) {
          if (prod && prod.identifier) iosProducts[prod.identifier] = prod;
        });
        if (document.getElementById("memberPanel")) renderMemberPanel();
        return true;
      })
      .catch(function () { iosProductsTried = false; return false; });
  }
  /* 소개 오퍼(다실·다원 연간 6개월 무료 등)는 App Store Connect 설정이
     원본입니다. StoreKit이 introductoryPrice를 줄 때만 그 조건을 표시하고,
     자격이 없다고 나오면 표시하지 않습니다. */
  function iosIntroOfferText(plan) {
    var prod = iosProductFor(plan);
    if (!prod || !prod.introductoryPrice) return "";
    if (prod.introEligibility && String(prod.introEligibility).indexOf("INELIGIBLE") >= 0) return "";
    var intro = prod.introductoryPrice;
    var periods = Number(intro.numberOfPeriods || 0);
    var unit = intro.subscriptionPeriod && intro.subscriptionPeriod.unitString;
    var units = Number((intro.subscriptionPeriod && intro.subscriptionPeriod.numberOfUnits) || 1);
    var count = periods * units;
    var free = Number(intro.price || 0) === 0;
    if (free && count > 0 && unit === "month") {
      return (IOS_I18N[lang()] || IOS_I18N.en).introFreeMonths.replace("{n}", count);
    }
    if (intro.priceString && count > 0 && unit) {
      return intro.priceString + " × " + count + " " + unit + " → " + prod.priceString;
    }
    return "";
  }
  var IOS_I18N = {
    ko: { restore: "구매 복원", manage: "구독 관리", terms: "이용약관", privacy: "개인정보처리방침",
      introFreeMonths: "처음 {n}개월 무료, 이후 자동 갱신",
      disclosure: "구독은 기간이 끝나기 최소 24시간 전에 해지하지 않으면 자동으로 갱신되며, 갱신 요금은 기간 종료 전 24시간 이내에 Apple ID 계정에 청구됩니다. 구매 후 App Store 계정 설정에서 구독을 관리·해지할 수 있습니다. 소개 오퍼가 있는 경우 오퍼 기간이 끝나면 표시된 정규 가격으로 자동 갱신됩니다." },
    en: { restore: "Restore Purchases", manage: "Manage Subscription", terms: "Terms of Use", privacy: "Privacy Policy",
      introFreeMonths: "First {n} months free, then auto-renews",
      disclosure: "Subscriptions renew automatically unless cancelled at least 24 hours before the end of the current period. Your Apple ID account will be charged for renewal within 24 hours before the period ends. You can manage or cancel your subscription in your App Store account settings after purchase. If an introductory offer applies, it renews at the regular price shown after the offer period ends." },
    ja: { restore: "購入を復元", manage: "サブスクリプション管理", terms: "利用規約", privacy: "プライバシーポリシー",
      introFreeMonths: "最初の{n}か月無料、その後自動更新",
      disclosure: "サブスクリプションは、現在の期間が終了する24時間前までに解約しない限り自動更新され、更新料金は期間終了前24時間以内にApple IDアカウントへ請求されます。購入後はApp Storeのアカウント設定で管理・解約できます。" },
    "zh-CN": { restore: "恢复购买", manage: "管理订阅", terms: "使用条款", privacy: "隐私政策",
      introFreeMonths: "前{n}个月免费，之后自动续订",
      disclosure: "订阅将在当前周期结束前至少24小时未取消时自动续订，续订费用将在周期结束前24小时内从您的Apple ID账户扣除。购买后可在App Store账户设置中管理或取消订阅。" },
    "zh-TW": { restore: "回復購買", manage: "管理訂閱", terms: "使用條款", privacy: "隱私權政策",
      introFreeMonths: "前{n}個月免費，之後自動續訂",
      disclosure: "訂閱將在目前週期結束前至少24小時未取消時自動續訂，續訂費用將在週期結束前24小時內從您的Apple ID帳戶扣除。購買後可在App Store帳戶設定中管理或取消訂閱。" }
  };
  function iosT(key) {
    var pack = IOS_I18N[lang()] || IOS_I18N.en;
    return pack[key] || IOS_I18N.en[key] || key;
  }
  function iosDisclosureHtml() {
    if (!isIOSNative()) return "";
    return '<p class="member-note" style="line-height:1.6">' + esc(iosT("disclosure")) + "</p>" +
      '<p class="member-note"><a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noopener">' +
      esc(iosT("terms")) + '</a> · <a href="https://teakipedia.wiki/privacy.html" target="_blank" rel="noopener">' +
      esc(iosT("privacy")) + "</a></p>" +
      '<button class="btn btn-ghost btn-block" type="button" id="memberManageSubs">' +
      esc(iosT("manage")) + "</button>";
  }
  function iosBestPurchase(purchases) {
    var best = null, bestSku = null, bestExpires = 0;
    (purchases || []).forEach(function (tx) {
      var sku = (tx && (tx.productIdentifier || tx.identifier)) || "";
      var expires = tx && tx.expirationDate ? Date.parse(tx.expirationDate) : 0;
      var active = tx && tx.isActive !== false && (!expires || expires > Date.now());
      if (!active) return;
      PLAN_ORDER.forEach(function (plan) {
        if (sku === SKU[plan] || sku === SKU_ANNUAL[plan]) {
          if (!best || RANK[plan] > RANK[best]) { best = plan; bestSku = sku; bestExpires = expires; }
        }
      });
    });
    return best ? { ok: true, plan: best, sku: bestSku, expiresAt: bestExpires || null } : { ok: false, reason: "none" };
  }
  function checkIOSPurchases() {
    var plugin = iosPurchases();
    if (!plugin) return Promise.resolve({ ok: false, reason: "no_service" });
    return plugin.getPurchases({ productType: "subs" })
      .then(function (res) {
        var found = iosBestPurchase(res && res.purchases);
        if (found.ok) {
          savePlan(found.plan, found.sku, "storekit", found.expiresAt);
        } else {
          /* 환불·만료로 활성 구독이 없으면 StoreKit로 받은 등급만 내립니다.
             증정 코드·관리자 등급은 건드리지 않습니다. */
          var state = memberState();
          if (state && state.source === "storekit" && !isOwnerDevice()) {
            storeSet(MEMBER_KEY, { plan: "none", sku: null, since: Date.now(), source: "storekit-expired" });
          }
        }
        return found;
      })
      .catch(function () { return { ok: false, reason: "error" }; });
  }
  function restoreIOSPurchases() {
    var plugin = iosPurchases();
    if (!plugin) return Promise.resolve({ ok: false, reason: "no_service" });
    /* restorePurchases() = AppStore.sync() — Apple ID 로그인 확인 뒤
       getPurchases로 활성 구독을 다시 읽습니다. */
    return plugin.restorePurchases()
      .then(function () { return checkIOSPurchases(); })
      .catch(function () { return { ok: false, reason: "error" }; });
  }
  function startIOSSubscribe(plan) {
    var plugin = iosPurchases();
    if (!plugin) { toast(t("member.webNote")); return; }
    toast(t("member.checking"));
    loadIOSProducts().then(function () {
      return checkIOSPurchases();
    }).then(function (res) {
      var targetSku = skuFor(plan);
      if (res.ok && res.sku === targetSku) {
        toast(t("member.unlocked"));
        renderMemberPanel();
        if (bridge()) A.renderPartnerShops();
        return null;
      }
      return plugin.purchaseProduct({
        productIdentifier: targetSku,
        productType: "subs",
        quantity: 1
      }).then(function () {
        return checkIOSPurchases();
      }).then(function (r2) {
        if (r2 && r2.ok) {
          toast(t("member.unlocked"));
          renderMemberPanel();
          if (bridge()) A.renderPartnerShops();
        }
      });
    }).catch(function () {
      /* 사용자가 StoreKit 결제 창을 닫았거나 결제가 실패했습니다.
         외부(Google/웹) 결제로 우회하지 않습니다. */
    });
  }
  var iosInitDone = false;
  function initIOSStoreKit() {
    if (!isIOSNative() || iosInitDone) return;
    iosInitDone = true;
    loadIOSProducts();
    checkIOSPurchases().then(function (res) {
      if (res.ok && document.getElementById("memberPanel")) renderMemberPanel();
    });
    var plugin = iosPurchases();
    if (plugin && typeof plugin.addListener === "function") {
      try {
        plugin.addListener("transactionUpdated", function () {
          checkIOSPurchases().then(function () {
            if (document.getElementById("memberPanel")) renderMemberPanel();
          });
        });
      } catch (e) {}
    }
  }
  /* 앱 시작 시 한 번: 상품 가격 로드 + 활성 구독 확인(등급 복원/만료 반영) */
  initIOSStoreKit();

  /* Google Play 디지털 상품 서비스 어댑터 — 검증된 TWA 오리진에서만 열립니다.
     도메인을 바꾼 직후 옛 앱(옛 오리진 기준)이 새 오리진으로 리다이렉트되면
     이 서비스가 열리지 않으며, 웹 코드만으로는 옛 앱에 새 오리진을 신뢰하게
     만들 수 없습니다. 새 호스트로 빌드한 앱이 배포돼야 결제가 복구됩니다. */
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
  /* 앱을 막 연 직후에는 결제 서비스 연결이 늦을 수 있어, 구독 버튼을 눌렀을
     때만 한 번 더 확인합니다. 오리진이 맞지 않는 옛 앱에서는 두 번 모두
     실패하므로 아래 Play 스토어 업데이트 안내로 이어집니다. */
  function playServiceWithRetry() {
    return playService().then(function (service) {
      if (service) return service;
      return new Promise(function (resolve) {
        window.setTimeout(function () {
          playService().then(resolve);
        }, 700);
      });
    });
  }

  /* 헤더 버전 배지 — 결제 가능 여부를 앱 버전으로 오인하지 않습니다.
       - 1.2.7부터 앱 시작 URL의 appVersion 값을 읽어 실제 빌드 버전을 표시
       - appVersion이 없어도 새 오리진에서 결제가 열리면 1.2.7 앱으로 판정
       - 결제가 안 열리면 버전을 단정하지 않고 배지를 숨김
         (도메인 전환 뒤 1.2.6 앱이 1.2.3으로 보이던 오표시 수정)
       - 일반 웹에서는 항상 숨김 (CHOI 지시)
     새 빌드를 낼 때는 CURRENT_APP_VERSION과 TWA startUrl의 appVersion을
     함께 올립니다. */
  var CURRENT_APP_VERSION = "1.2.7";
  var APP_VERSION_KEY = "teafai.appVersion.v1";
  var billingAvailable = null; /* null = 판정 전, true/false = 결제 서비스 결과 */
  function isAppLaunch() {
    try {
      if (document.referrer && document.referrer.indexOf("android-app://") === 0) return true;
      if (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) return true;
      if (window.matchMedia && window.matchMedia("(display-mode: fullscreen)").matches) return true;
      if (window.matchMedia && window.matchMedia("(display-mode: minimal-ui)").matches) return true;
      if (window.navigator && window.navigator.standalone) return true;
    } catch (e) {}
    return false;
  }
  function validAppVersion(value) {
    return /^\d+\.\d+\.\d+$/.test(String(value || "")) ? String(value) : "";
  }
  var launchAppVersionParam = "";
  var launchAppVersion = (function () {
    var version = "";
    try {
      var url = new URL(window.location.href);
      version = validAppVersion(url.searchParams.get("appVersion"));
      if (version) {
        launchAppVersionParam = version;
        try { window.localStorage.setItem(APP_VERSION_KEY, version); } catch (e) {}
        /* 공유 주소에 앱 버전이 남지 않게 쿼리만 지웁니다. 해시 화면은 유지. */
        url.searchParams.delete("appVersion");
        window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
        return version;
      }
    } catch (e) {}
    /* 저장된 옛 버전은 앱을 지우고 옛 버전을 다시 깔아도 남아 오표시되므로 쓰지 않습니다. */
    return "";
  })();
  function paintVersionBadge() {
    var el = document.getElementById("brandVersion");
    if (!el) return;
    var version = launchAppVersion;
    if (!version && billingAvailable && window.location.hostname === "teakipedia.wiki") {
      version = CURRENT_APP_VERSION;
    }
    if ((!isAppLaunch() && !launchAppVersionParam) || !version) {
      el.hidden = true;
      el.textContent = "";
      el.removeAttribute("aria-label");
      return;
    }
    var label = version === CURRENT_APP_VERSION
      ? version + " (" + t("brand.latest") + ")"
      : version;
    el.textContent = label;
    el.setAttribute("aria-label", label);
    el.hidden = false;
  }
  function renderVersionBadge() {
    paintVersionBadge();
    playService().then(function (service) {
      billingAvailable = !!service;
      paintVersionBadge();
    });
  }

  function savePlan(plan, sku, source, expiresAt) {
    /* 관리자 기기의 등급·표시는 구독 확인이나 증정 코드로 덮지 않습니다.
       덮으면 source:"owner" 가 사라져 공지 작성 칩이 없어집니다. */
    if (isOwnerDevice()) return;
    var state = { plan: plan, sku: sku, since: Date.now(), source: source };
    if (expiresAt) state.expiresAt = Number(expiresAt);
    storeSet(MEMBER_KEY, state);
  }

  function checkPurchases() {
    if (isIOSNative()) return checkIOSPurchases();
    return playService().then(function (service) {
      if (!service) return { ok: false, reason: "no_service" };
      return service
        .listPurchases()
        .then(function (purchases) {
          var list = purchases || [];
          var best = null;
          var bestSku = null;
          var bestToken = "";
          for (var i = 0; i < list.length; i++) {
            var sku = list[i].itemId || list[i].sku || "";
            for (var k = 0; k < PLAN_ORDER.length; k++) {
              if (sku === SKU[PLAN_ORDER[k]] || sku === SKU_ANNUAL[PLAN_ORDER[k]]) {
                if (!best || RANK[PLAN_ORDER[k]] > RANK[best]) {
                  best = PLAN_ORDER[k];
                  bestSku = sku;
                  bestToken = list[i].purchaseToken || "";
                }
              }
            }
          }
          if (best) {
            savePlan(best, bestSku, "play");
            return { ok: true, plan: best, sku: bestSku, purchaseToken: bestToken };
          }
          return { ok: false, reason: "none" };
        })
        .catch(function () {
          return { ok: false, reason: "error" };
        });
    });
  }

  function startSubscribe(plan) {
    if (isIOSNative()) { startIOSSubscribe(plan); return; }
    toast(t("member.checking"));
    checkPurchases().then(function (res) {
      var targetSku = skuFor(plan);
      if (res.ok && res.sku === targetSku) {
        toast(t("member.unlocked"));
        renderMemberPanel();
        if (bridge()) A.renderPartnerShops();
        return;
      }
      playServiceWithRetry().then(function (service) {
        if (!service) {
          toast(t("member.playMissing"));
          /* 옛 호스트 앱이 새 도메인으로 넘어온 상태에서는 웹에서 결제를
             열 수 없습니다. Play 스토어에서 새 호스트 앱으로 업데이트하도록
             안내합니다. 새 앱(appVersion 있음)에서 일시적으로 실패한 경우는
             스토어로 보내지 않고 안내만 보여 줍니다. */
          if (!launchAppVersion) {
            window.setTimeout(function () {
              window.location.href =
                "https://play.google.com/store/apps/details?id=io.github.choitea.teakipedia";
            }, 900);
          }
          return;
        }
        /* Digital Goods API + PaymentRequest로 Play 구독 결제 창을 엽니다.
           웹에서는 이 창이 열리지 않아 webNote 안내로 떨어집니다. */
        var sku = targetSku;
        var payData = { sku: sku };
        if (res.ok && res.sku && res.sku !== sku) {
          /* 등급·기간 변경은 기존 구독을 교체하는 업그레이드/다운그레이드 흐름입니다. */
          payData.oldSku = res.sku;
          if (res.purchaseToken) payData.purchaseToken = res.purchaseToken;
          var isUpgrade = RANK[plan] > RANK[res.plan] ||
            (RANK[plan] === RANK[res.plan] && sku === SKU_ANNUAL[plan]);
          payData.prorationMode = isUpgrade ? "immediateAndChargeProratedPrice" : "deferred";
          payData.replacementMode = isUpgrade ? "chargeProratedPrice" : "deferred";
        }
        try {
          var req = new PaymentRequest(
            [
              {
                supportedMethods: "https://play.google.com/billing",
                data: payData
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
    /* 등급 설명 최종 문구: 다우 9줄(찻잎 도감 저장은 카드 저장 줄 밑, 찻잎 1:1 비교는 시음 기록 줄 위)·다실 3줄·다원 5줄 */
    var counts = { personal: 7, teahouse: 3, maker: 5 };
    var feats = [];
    for (var fi = 1; fi <= (counts[plan] || 3); fi++) {
      if (plan === "personal" && fi === 2) feats.push("member.personalGuideSave");
      if (plan === "personal" && fi === 3) feats.push("member.personalCompare");
      feats.push("member." + plan + "F" + fi);
    }
    return (
      '<div class="plan-box' +
      (plan === "maker" ? " biz" : "") +
      '"><div class="pb-top"><b>' +
      esc(t("member." + plan)) +
      '</b><span class="pb-price">' +
      esc(planPriceText(plan)) +
      '</span></div>' +
      planFutureLine(plan) +
      '<span class="pb-claim">' +
      esc(annualSaveText(plan)) +
      "</span>" +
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
     코드가 맞으면 이 기기에서 다원(전 권한)으로 고정됩니다.
     checkPurchases는 구매가 있을 때만 상태를 쓰므로 소유자 상태를 덮지 않습니다. */
  /* 관리자 인증은 도메인별 localStorage에 남습니다. 도메인을 바꾸면
     (choitea.github.io → teakipedia.wiki) 옛 인증이 새 도메인에서
     보이지 않아 내 권한 스위치가 사라져 보입니다. 그래서 회원 패널
     아래에 작은 관리자 로그인 진입점을 두고, 한 번 다시 인증하면
     스위치가 바로 돌아오게 합니다. 코드는 서버에서 확인합니다. */
  function markOwnerDevice(code) {
    try {
      window.localStorage.setItem("teafai.owner.v1", JSON.stringify({ code: code }));
    } catch (e) {}
    try {
      /* localStorage가 지워져도 관리자 기기 표시가 남도록 쿠키에도 둡니다.
         코드 원문은 쿠키에 넣지 않습니다. */
      document.cookie =
        "teafai_owner=1; Max-Age=315360000; Path=/; SameSite=Lax" +
        (window.location.protocol === "https:" ? "; Secure" : "");
    } catch (e) {}
    try {
      /* 다음 실행 때 applyGradeTestDefault가 다원을 무료로 내리지 않게 합니다. */
      window.localStorage.setItem("teafai.gradeTest.v1", JSON.stringify({ plan: "maker" }));
    } catch (e) {}
  }
  function promptOwnerUnlock() {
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
        markOwnerDevice(code);
        storeSet(MEMBER_KEY, { plan: "maker", sku: null, since: Date.now(), source: "owner" });
        if (typeof toast === "function") toast("관리자 권한이 켜졌습니다 — 다원으로 고정됩니다.");
        renderMemberPanel();
        if (bridge() && bridge().renderPartnerShops) bridge().renderPartnerShops();
      } else if (typeof toast === "function") {
        toast("코드가 맞지 않습니다.");
      }
    });
  }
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
        promptOwnerUnlock();
      });
    } catch (e) {}
  })();

  /* MEMBERSHIP_LIVE가 꺼져 있는 동안은 오픈 무료 기간 — 잠금 없이 무료 안내를
     보여 줍니다. 켜지면 파트너 목록이 잠기고 요금제에 구독 버튼이 붙습니다. */

  /* 소유자 전용 등급 테스트: 관리자 코드 인증된 기기에서만 회원 패널에
     버튼이 보이고, 누를 때마다 비구독 회원 → 다우 → 다실 → 다원 순으로
     로컬 등급이 바뀝니다. 결제 창·잠금 동작 테스트용이며, 다원으로
     돌아오면 소유자 고정 상태로 복원됩니다. 일반 사용자에게는 안 보입니다. */
  function isOwnerDevice() {
    try {
      var raw = window.localStorage.getItem("teafai.owner.v1");
      if (raw && JSON.parse(raw).code) return true;
    } catch (e) {}
    try {
      if (/(?:^|;\s*)teafai_owner=1(?:;|$)/.test(document.cookie || "")) return true;
    } catch (e) {}
    var st = memberState();
    return st.source === "owner" || st.source === "owner-test";
  }
  var GRADE_TEST_ORDER = ["none", "personal", "teahouse", "maker"];
  var GRADE_TEST_LABEL = { none: "비구독 회원", personal: "다우", teahouse: "다실", maker: "다원" };
  function gradeTestHtml() {
    if (!isOwnerDevice()) {
      /* 관리자 관련 UI는 관리자 기기에서만 보입니다(2026-12-24 CHOI).
         일반 사용자 화면에는 관리자 로그인 링크를 내보내지 않습니다. */
      return "";
    }
    var cur = memberState().plan;
    return (
      '<div class="lock-card" style="margin-top:12px"><h3>내 권한 스위치 (소유자 전용)</h3>' +
      "<p>현재 등급: <b>" + GRADE_TEST_LABEL[cur] + "</b>. 아래 버튼으로 내 권한을 바로 바꿀 수 있습니다. " +
      "비구독 회원으로 내리면 커뮤니티·내 기록 잠금과 구독 버튼이 보여 결제 창을 테스트할 수 있습니다.</p>" +
      '<div class="billing-toggle" role="group" aria-label="내 권한 스위치">' +
      GRADE_TEST_ORDER.map(function (plan) {
        return (
          '<button type="button" data-grade-test="' + plan + '" class="' +
          (cur === plan ? "on" : "") + '" aria-pressed="' + (cur === plan) + '">' +
          GRADE_TEST_LABEL[plan] + "</button>"
        );
      }).join("") +
      "</div></div>"
    );
  }
  function bindGradeTest(box) {
    var loginBtn = box.querySelector("[data-owner-login]");
    if (loginBtn) loginBtn.addEventListener("click", promptOwnerUnlock);
    var btns = box.querySelectorAll("[data-grade-test]");
    Array.prototype.forEach.call(btns, function (btn) {
    btn.addEventListener("click", function () {
      var next = btn.getAttribute("data-grade-test");
      if (GRADE_TEST_ORDER.indexOf(next) < 0) return;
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
    });
  }


  /* 소유자 기기는 처음 한 번 비구독(무료) 상태로 시작해 잠금·구독 버튼·
     결제 창을 바로 테스트할 수 있게 합니다. 등급 테스트 버튼으로 바꾼
     등급은 그대로 유지되며, 다원으로 되돌리면 소유자 고정으로 복원됩니다. */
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

  /* 테스터 증정 코드 — 코드 원문은 넣지 않고 SHA-256 해시만 대조합니다.
     맞는 코드를 넣으면 이 기기에서 다우 회원 권한이 켜집니다. */
  var TESTER_GIFT_CODE_HASH = "0c2e466deb5e9102b50a78ce123d42bd598b5416152f82af60d91a1081995c53";
  /* 개인별 1주일 코드 — 원문은 넣지 않고 SHA-256 해시와 만료 시각만 둡니다.
     발송 시점에 개인 코드 해시를 채우며, 만료 뒤에는 코드 적용과 권한이 모두 끝납니다. */
  var TESTER_WEEK_CODE_HASHES = [
    { hash: "18a48543b2df159d9fbfacb987685a44640fd48aaf0ece0ae6bb48e285ebaae6", expiresAt: 1798083668376 },
    { hash: "7458426c34bc9d723d045c3ef754428604c9eb3c1a9e26a2adb4196291830c95", expiresAt: 1798083668376 },
    { hash: "2cb95df1ad90cb79adfac00c803156a108f12e40bd1e0294a918d27bd29a08a3", expiresAt: 1798083668376 },
    { hash: "7c249a021b627e36f4df460bf8f3bed373aaab7e0860e939d49b83b06f89666c", expiresAt: 1798083668376 },
    { hash: "775217f53ff87d67059d565479f53fe55e298b544b9889806161abe4ffc8a4d9", expiresAt: 1798083668376 },
    { hash: "41e3ebc84e6dcb9a2ba8e61d3d3e3ad6472c4448c7aa6a5f4dbe721a1a4abfbb", expiresAt: 1798083668376 },
    { hash: "284993aae7c469af909cb36a9f0526a09c470c88339b6c81f8e3b92f3f3c8a7b", expiresAt: 1798083668376 },
    { hash: "cfc8144b7ce8a6f54f8db5ef489f9a311db8afcfd1a0b30d95fd978e24de2ea4", expiresAt: 1798083668376 },
    { hash: "ac9dee6f4c4c7dad65ca3d3c5e3afd49a8910f73b20725dd01abb2b23be044d2", expiresAt: 1798083668376 },
    { hash: "1168771718386c194760f659babd64d06bc0824635971a9f3a1fabda3c592243", expiresAt: 1798083668376 },
    { hash: "73275809a5507e25730f371b71a3de8220e26043bbcffd6346843c90f6a2a5e8", expiresAt: 1798083668376 },
    { hash: "cb26648e0ddbba145e31ab67353b2c4b04d53873ebf295ff7a019b552e130ee7", expiresAt: 1798083668376 },
    { hash: "60005d6753f7c50644ee482d80a22b36b092cc6592e3293311290727de6a3382", expiresAt: 1798083668376 },
    { hash: "ff1e320c07171e7ff49a2c1a4154997c71323b334dffb5f1e5badcdba3377e50", expiresAt: 1798083668376 },
    { hash: "ff93c6caed44f661b96ecdfedb58824ebf5ecea815198ddb7c0d328e98276280", expiresAt: 1798083668376 },
    { hash: "c4dfab1ee0356e59f8737129140ace4e1ca2773688c80f7260ebc83b1b7b915d", expiresAt: 1798083668376 },
    { hash: "52cfd8e3f310e65d554146353a728af7c565d806870ce0abefb073dddb0c049d", expiresAt: 1798083668376 },
    { hash: "3f3bc11007051664b7f10245f9d7eb843d10967ede3d512b5832b0abc9fd8102", expiresAt: 1798083668376 },
    { hash: "d48cfeb334ea75e6b8312222b697e1e57ccea25df5a55e487dafc0417809f7a1", expiresAt: 1798083668376 },
    { hash: "31ca95bbef155c710244e3ab38000ffe4e9af5ef33ed607db711d32479052119", expiresAt: 1798083668376 },
    { hash: "0aac196e25c0a575e5350d183bc5bdae33b87b813b235ead145f5454d20d9843", expiresAt: 1798083668376 },
    { hash: "13b8dc1b724a8b29a0d0a49f15986f86c8e4b5981fe17ca75d0be5b3bc58e86f", expiresAt: 1798083668376 },
    { hash: "9558300df2d270096eeaa2eda5f825376f451e010cdf104fe4f98b8b91d25893", expiresAt: 1798083668376 },
    { hash: "5b58475acd8dae3603df93cee7bfe0bb09e5cc0ac5ebd21c804ffd13bd58692e", expiresAt: 1798083668376 },
    { hash: "1cbe86fff4f67eee9e8c8d943445b5efa83a74f1da4c30f5dfc3cc7d60cadf55", expiresAt: 1798083668376 },
    { hash: "460c5ff0a3c0b1bcb9145e2ac2cbadec3d6d95f4a50963626f61fc23fbb6dc54", expiresAt: 1798083668376 },
    { hash: "ce4d69a74e1a7c948e023d2df17a089f1bbe22d41dcf45bd97dc75050cc71168", expiresAt: 1798083668376 },
    { hash: "afa64f320bca2ca1def91858a7a8bdc3e9d5c198164a61573dbea2f8cd28138e", expiresAt: 1798083668376 },
    { hash: "4e16057682f15cd2889b4ee97bf963218fac1fd13d18ca12568609633b6f0916", expiresAt: 1798083668376 },
    { hash: "3c4af531ef9bc8d1228d6ea671722bfa3226c6ae2905f2322c65a0f7178e0161", expiresAt: 1798083668376 },
    { hash: "25e4130a87f444332aaedd27a1a940c1e73e6c8d32f2ed3582ca3583b10e26ef", expiresAt: 1798083668376 },
    { hash: "938acde172a6e0d4844530d0ba8c5df5f7d10225ccc545d4bf921cd7609c1277", expiresAt: 1798083668376 },
    { hash: "598a14787899a87d80dfee11aff55e2c13245d6e4301d61c3d7274bc3225441f", expiresAt: 1798083668376 },
    { hash: "f61fdb9ea5e136cbdbbd7545165624f53e688adf30b9240d902df657b980ff47", expiresAt: 1798083668376 },
    { hash: "021f37dcc46b6d6c23719ed9125acf3fd6d6b389678ed23659167ec7cf245763", expiresAt: 1798083668376 },
    { hash: "63a8945c960fc523c84a4db988605f70f3f36d52e16871393124012e02a0e513", expiresAt: 1798083668376 },
    { hash: "81efeaf63f28a05e0339d02dc51ea9b1dcd95f628e9c41de416373f5ab896342", expiresAt: 1798086240842 },
    { hash: "8630d3bd1ed3abdea5a70005c288132a2e94f13bc3c23f103dfc075b935bbccd", expiresAt: 1798086240842 },
    { hash: "b0d1c020c13b3a6f3d07080313cf38c5c14f84057a4f2e0ce7e43041050497de", expiresAt: 1798086240842 },
    { hash: "071760036cc6856d30147832806f5f8563ef284c668fa70301a90fa60d23ca51", expiresAt: 1798086240842 },
    { hash: "ddf59b72a7820f2cd92f35703f7a90b3724da63ee6deb417de5965480849a0a5", expiresAt: 1798086240842 },
    { hash: "10f345aa47c83ced57cc5000df9b91b5f40cc87f9337f0855678a38b949ecdfe", expiresAt: 1798086240842 },
    { hash: "6cd16d7e397fae0897536fa8e7876e1b012deda180102c3a35d467687397c7c9", expiresAt: 1798086240842 },
    { hash: "13f9084de73acc212be0fce90383b6808dbdbab4109ae8750bf81ed76918f1a9", expiresAt: 1798086240842 },
    { hash: "4f0b5305587f85c59db7a8b424f0ff76dd164f83c471f7bb426fb88fde9b0dd7", expiresAt: 1798086240842 },
    { hash: "bb5d36e8fe17eae4af6a295a0a5baa9617866b14bc3f04b3b87214e71d0bf202", expiresAt: 1798086240842 },
    { hash: "d87edd6943dbe0c0d8ed74a70b8e40922e1d6f15c3d760e07c475d7834388a3e", expiresAt: 1798086240842 },
    { hash: "a310e6f708b7d77560fc86ac96648ca225c9373745f4a87673624f4e25a122fe", expiresAt: 1798086240842 },
    { hash: "12568edb9681c07d9b32ed93ac7f2de71af903db43e5b5800b293d48966426b9", expiresAt: 1798086240842 },
    { hash: "e828255240bdf4a9549183e4fe930fbe1d11045c23ca59792b54e06fb6e68887", expiresAt: 1798086240842 },
    { hash: "477e1acfe63d00e271c25c3defcfdf87e7971bd1cc317e3c6f3773ce3c3cacd1", expiresAt: 1798086240842 },
    { hash: "59cecb72e2b26d861400764706de913dec55a58574a9a0d462090311b78d6e09", expiresAt: 1798086240842 },
    { hash: "fae4413dac8c2abda0163069d763a8f793d53f422133905c24891a667deab7c9", expiresAt: 1798086240842 },
    { hash: "4fc8c62ada752b0d2dae3546723a717a70c3cfc7adea3ef3477c82e2b48941fc", expiresAt: 1798086240842 },
    { hash: "d9d5d7b4b1a38ed2d1af85f11a025f44755334fd9fb155e0bf352628f6a152bf", expiresAt: 1798086240842 },
    { hash: "8d973d80e2daf456b4c46ee97934034d07dea62f00a92b4723bed0946ab56a64", expiresAt: 1798086240842 },
    { hash: "2e424ae55e81b1b0371d5a3186544beeb1738e96190f392af7f6c73d7ea3c707", expiresAt: 1798187310977 },
    { hash: "221ae90ed3109158592ca5be97b83e885b15f43feb97319ef56968f4e862422a", expiresAt: 1798385760000 },
    { hash: "bb259da7a77149f23946eb1d66f192f7c090f33085abc3edca8367461d29cf81", expiresAt: 1829660399000, kind: "year" },
    { hash: "8f8944efc14b7226fac5af55c8c6b377ebef689351a956bf58b679d3b3d092c7", expiresAt: 1829660399000, kind: "year" },
    { hash: "478a54cd09667652b520225187df9da4117674b6a11193f9d284eca52883983a", expiresAt: 1829660399000, kind: "year" },
    { hash: "d7790b0aa7a1b1803ddca5f8e879ab60d9481c5918ff46fb393ce8ab50cd9b96", expiresAt: 1829660399000, kind: "year" },
    { hash: "fa96bf4049d9f532ed2533cd5f4493045909403be30492e1c449cd9d89c44579", expiresAt: 1829660399000, kind: "year" },
    { hash: "df79a8f64847f2dd705efea3be9d410ad2d327f48999a8e7b90ed19707a21fc4", expiresAt: 1829660399000, kind: "year" },
    { hash: "c7c09cdeb4e4c0aaa2375ddc56025a78c5a0d63aa6f4594271e3c7ec5f8b3d49", expiresAt: 1829660399000, kind: "year" },
    { hash: "20af2987116d359c548f26b7f04191cd4c87874f77cf59af335748c95cb1157e", expiresAt: 1829660399000, kind: "year" },
    { hash: "9f4607552cb8f2b3df13bbe54f5aa7f36941120c8b8ec4a52acb4f1492dd1483", expiresAt: 1829660399000, kind: "year" },
    { hash: "eb0f59cceee51cd0ae08f2697d2baf24fc930a4289905772bed0502709e0edfd", expiresAt: 1829660399000, kind: "year" },
    { hash: "4d272c5e15e2995945902a6c7826a8ec8b1c3da180c2cb925e72f608cc14bc43", expiresAt: 1829660399000, kind: "year" },
    { hash: "ddf5bc931ffdc4a29b1e2baaba5d208e4dc5f3b54a1196f32b96c96bb1aa2800", expiresAt: 1829660399000, kind: "year" },
    { hash: "fd8362d765ff94ef558cb06900b070c05832a0a5c70f8be02fa0cf346c7b5201", expiresAt: 1829660399000, kind: "year" },
    { hash: "5c89e23826ed2140f6cd7b4914b87dd5dad9cc3f6ecf9c671f056aa63dc336a9", expiresAt: 1829660399000, kind: "year" },
    { hash: "64e6fd5ab16d5181ffd6a8119eb1b09eed2506424a43fcbe4cb36da47df5f028", expiresAt: 1829660399000, kind: "year" },
    { hash: "d8566a8b10506754ab8839c8d4635232eae18f6f12bb676356c1ce3b7a48e639", expiresAt: 1829660399000, kind: "year" },
    { hash: "057092962546941c24b928c0e22a320bfde8bd2b61757431e76724a85991cd60", expiresAt: 1829660399000, kind: "year" },
    { hash: "add603ff55daa2d661704e5af148d24078bc1d11edd39b37b904f8a49cc9bd97", expiresAt: 1829660399000, kind: "year" },
    { hash: "2772a2538503286d02a840cc3d73cd45c1e636bca251c57c7f87bf53a0339652", expiresAt: 1829660399000, kind: "year" },
    { hash: "a5509c94c00c0530caaee355008f25c1ee033a97a97fd2afd1a3ccc57f65c916", expiresAt: 1829660399000, kind: "year" },
    { hash: "4509dfca76d6286e8c18992e2a6e5145e10a1f5fbad4fd8db7ea6dc90f6fef3b", expiresAt: 1829660399000, kind: "year" },
    { hash: "94d1929d9132fa6b2d2ba03f51ce1b395d1efbd4de1e7b50f0f7be51dff5c304", expiresAt: 1829660399000, kind: "year" },
    { hash: "d001173607c00e38efe646184580c71cb87799a704a48a9ea20ba74a02102961", expiresAt: 1829660399000, kind: "year" },
    { hash: "b55c0b2e45ca68b2ba73e2bfab085680f9afdc04308ccf3eefb36e000d3dfbb8", expiresAt: 1829660399000, kind: "year" },
    { hash: "9a8217669c9931717a7aac4244760ea801883fe67a0af08cab0dc9fcb8c88378", expiresAt: 1829660399000, kind: "year" },
    { hash: "9e09abe78d484ae5a6e517842648d1c2bd824987a4159cf5ba3415afc16215be", expiresAt: 1829660399000, kind: "year" },
    { hash: "7d7c16cf3175dc1054bb593605be89892d0366f7c30f2d2962a66bb19db3c1ab", expiresAt: 1829660399000, kind: "year" },
    { hash: "5532bd5c5193c9dee2744e68c84328ea04d685143ba122364562a69411dfc324", expiresAt: 1829660399000, kind: "year" },
    { hash: "ee3aa50da3715221dfe2d9d82976187eeef1676efbde911544164bfa87fd7ae2", expiresAt: 1829660399000, kind: "year" },
    { hash: "56c412712107cd196dd6217332df55fd2b856cb5b5eb8dfa34e4ebe3bf41c8eb", expiresAt: 1829660399000, kind: "year" },
    { hash: "f6e7b09997ecb86d5e842c1794bf69cfe29f69511ed4365240415cd2d434e72d", expiresAt: 1829660399000, kind: "year" },
    { hash: "094454aa59cd10f1ba684ab1a1c16d808f620de69653a21eb5333cafa273fb72", expiresAt: 1829660399000, kind: "year" },
    { hash: "d79b850f8f217996dd403499f0f053130e3780aca7062a669c80e580857b6696", expiresAt: 1829660399000, kind: "year" },
    { hash: "fa1ecbe90b04c1c9b501da39e300ef2feb29c48993763d7d18741df2956b2d33", expiresAt: 1829660399000, kind: "year" },
    { hash: "9ff67aabff2e7bf5f6e28c8bdf039738f21ff3525306d9befabe274a6ebe1137", expiresAt: 1829660399000, kind: "year" },
    { hash: "cddc499068e09d96d0892f01117144be0696e589cc7a9d12394f4fa243f536b2", expiresAt: 1829660399000, kind: "year" },
    { hash: "14db5c6e33dca6ea002a4ffdaa760e748ce2bfcbdba961ee135c29ef91402d9c", expiresAt: 1829660399000, kind: "year" },
    { hash: "372080a1270364e783d0a044262b0ebd01fd6e4f61de416e457e74abd45d8461", expiresAt: 1829660399000, kind: "year" },
    { hash: "2b03c64634a065f483a46afd47118a40537eb70395bece6f66ae9c34f787c052", expiresAt: 1829660399000, kind: "year" },
    { hash: "94b3dd79497e9e1056a22897f4ee3ac72ec729da648d38401c6f24f23bc4c425", expiresAt: 1829660399000, kind: "year" }
  ];
  /* 증정 코드 문구: 제목·설명·입력란·버튼·확인 실패·코드 오류·성공 (32개 언어) */
  var GIFT_CODE_TEXT = {
    "ko": [
      "증정 코드",
      "",
      "코드",
      "코드 적용",
      "코드를 확인하지 못했습니다.",
      "코드가 맞지 않습니다.",
      "다우 권한이 켜졌습니다."
    ],
    "en": [
      "Gift code",
      "",
      "Code",
      "Apply code",
      "Could not verify the code.",
      "That code is not valid.",
      "다우 membership is unlocked."
    ],
    "zh-CN": [
      "赠送代码",
      "",
      "代码",
      "应用代码",
      "无法验证该代码。",
      "该代码不正确。",
      "다우权限已开通。"
    ],
    "zh-TW": [
      "贈送代碼",
      "",
      "代碼",
      "套用代碼",
      "無法驗證該代碼。",
      "該代碼不正確。",
      "다우權限已開通。"
    ],
    "ja": [
      "ギフトコード",
      "",
      "コード",
      "コードを適用",
      "コードを確認できませんでした。",
      "コードが正しくありません。",
      "다우権限が有効になりました。"
    ],
    "yue": [
      "贈送代碼",
      "",
      "代碼",
      "套用代碼",
      "驗證唔到個代碼。",
      "個代碼唔啱。",
      "다우權限已經開通。"
    ],
    "hi": [
      "उपहार कोड",
      "",
      "कोड",
      "कोड लागू करें",
      "कोड सत्यापित नहीं हो सका।",
      "यह कोड सही नहीं है।",
      "다우 चालू हो गई है।"
    ],
    "th": [
      "รหัสของขวัญ",
      "",
      "รหัส",
      "ใช้รหัส",
      "ไม่สามารถตรวจสอบรหัสได้",
      "รหัสไม่ถูกต้อง",
      "เปิดสิทธิ์다우แล้ว"
    ],
    "vi": [
      "Mã quà tặng",
      "",
      "Mã",
      "Áp dụng mã",
      "Không thể xác minh mã.",
      "Mã không đúng.",
      "Đã mở quyền 다우."
    ],
    "ar": [
      "رمز الهدية",
      "",
      "الرمز",
      "تطبيق الرمز",
      "تعذّر التحقق من الرمز.",
      "هذا الرمز غير صحيح.",
      "تم تفعيل 다우."
    ],
    "ind": [
      "Kode hadiah",
      "",
      "Kode",
      "Terapkan kode",
      "Kode tidak dapat diverifikasi.",
      "Kode tersebut tidak valid.",
      "Keanggotaan pribadi telah aktif."
    ],
    "de": [
      "Geschenkcode",
      "",
      "Code",
      "Code anwenden",
      "Der Code konnte nicht überprüft werden.",
      "Dieser Code ist ungültig.",
      "Die 다우 ist freigeschaltet."
    ],
    "tur": [
      "Hediye kodu",
      "",
      "Kod",
      "Kodu uygula",
      "Kod doğrulanamadı.",
      "Bu kod geçerli değil.",
      "다우 açıldı."
    ],
    "it": [
      "Codice regalo",
      "",
      "Codice",
      "Applica codice",
      "Impossibile verificare il codice.",
      "Questo codice non è valido.",
      "다우 attivato."
    ],
    "es": [
      "Código de regalo",
      "",
      "Código",
      "Aplicar código",
      "No se pudo verificar el código.",
      "Ese código no es válido.",
      "La 다우 está activada."
    ],
    "fr": [
      "Code cadeau",
      "",
      "Code",
      "Appliquer le code",
      "Impossible de vérifier le code.",
      "Ce code n'est pas valide.",
      "L'다우 est activé."
    ],
    "ms": [
      "Kod hadiah",
      "",
      "Kod",
      "Gunakan kod",
      "Kod tidak dapat disahkan.",
      "Kod itu tidak sah.",
      "Keahlian peribadi telah diaktifkan."
    ],
    "ru": [
      "Подарочный код",
      "",
      "Код",
      "Применить код",
      "Не удалось проверить код.",
      "Этот код недействителен.",
      "다우 включено."
    ],
    "pt": [
      "Código de presente",
      "",
      "Código",
      "Aplicar código",
      "Não foi possível verificar o código.",
      "Esse código não é válido.",
      "A 다우 foi ativada."
    ],
    "pl": [
      "Kod podarunkowy",
      "",
      "Kod",
      "Zastosuj kod",
      "Nie udało się zweryfikować kodu.",
      "Ten kod jest nieprawidłowy.",
      "다우 zostało włączone."
    ],
    "nl": [
      "Cadeauboncode",
      "",
      "Code",
      "Code toepassen",
      "De code kon niet worden geverifieerd.",
      "Deze code is ongeldig.",
      "Het 다우 is geactiveerd."
    ],
    "mn": [
      "Бэлгийн код",
      "",
      "Код",
      "Код хэрэглэх",
      "Кодыг шалгаж чадсангүй.",
      "Энэ код буруу байна.",
      "다우 идэвхжлээ."
    ],
    "my": [
      "လက်ဆောင်ကုဒ်",
      "",
      "ကုဒ်",
      "ကုဒ်အသုံးပြုရန်",
      "ကုဒ်ကို စစ်ဆေး၍မရပါ။",
      "ဤကုဒ် မမှန်ပါ။",
      "다우 ဖွင့်ပြီးပါပြီ။"
    ],
    "km": [
      "លេខកូដអំណោយ",
      "",
      "លេខកូដ",
      "អនុវត្តលេខកូដ",
      "មិនអាចផ្ទៀងផ្ទាត់លេខកូដបានទេ។",
      "លេខកូដនេះមិនត្រឹមត្រូវទេ។",
      "다우ត្រូវបានបើកហើយ។"
    ],
    "da": [
      "Gavekode",
      "",
      "Kode",
      "Brug kode",
      "Koden kunne ikke verificeres.",
      "Koden er ugyldig.",
      "다우 er aktiveret."
    ],
    "fi": [
      "Lahjakoodi",
      "",
      "Koodi",
      "Käytä koodia",
      "Koodia ei voitu vahvistaa.",
      "Koodi ei ole kelvollinen.",
      "다우 on aktivoitu."
    ],
    "sv": [
      "Presentkod",
      "",
      "Kod",
      "Använd kod",
      "Koden kunde inte verifieras.",
      "Koden är ogiltig.",
      "다우 är aktiverat."
    ],
    "he": [
      "קוד מתנה",
      "",
      "קוד",
      "הפעלת קוד",
      "לא ניתן היה לאמת את הקוד.",
      "הקוד אינו תקף.",
      "다우 הופעלה."
    ],
    "tl": [
      "Gift code",
      "",
      "Code",
      "Gamitin ang code",
      "Hindi ma-verify ang code.",
      "Hindi wasto ang code.",
      "Na-activate na ang 다우."
    ],
    "sw": [
      "Msimbo wa zawadi",
      "",
      "Msimbo",
      "Tumia msimbo",
      "Msimbo haukuweza kuthibitishwa.",
      "Msimbo si sahihi.",
      "다우 umeamilishwa."
    ],
    "si": ["තෑගි කේතය","","කේතය","කේතය යොදන්න","කේතය තහවුරු කළ නොහැකි විය.","එම කේතය වලංගු නැත.","다우 සාමාජිකත්වය අගුළු හැර ඇත."],
    "bn": ["উপহার কোড","","কোড","কোড প্রয়োগ করুন","কোডটি যাচাই করা যায়নি।","এই কোডটি বৈধ নয়।","다우 সদস্যপদ আনলক হয়েছে।"]
  };
  function giftCodeText(index) {
    var texts = GIFT_CODE_TEXT[lang()] || GIFT_CODE_TEXT.en;
    return texts[index];
  }
  function giftCodeHtml() {
    return (
      '<div class="lock-card" style="margin-top:12px"><h3>' +
      esc(giftCodeText(0)) +
      '</h3><div class="field" style="margin-top:12px;text-align:left"><label for="giftCodeInput">' +
      esc(giftCodeText(2)) +
      '</label><input id="giftCodeInput" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="TEAKI-XXXX-XXXX-XXXX-XXXX" /></div>' +
      '<button class="btn btn-dark btn-block" type="button" id="giftCodeBtn" style="margin-top:10px">' +
      esc(giftCodeText(3)) +
      "</button></div>"
    );
  }
  function bindGiftCode(box) {
    var btn = box.querySelector("#giftCodeBtn");
    var input = box.querySelector("#giftCodeInput");
    if (!btn || !input) return;
    function apply() {
      var normalized = String(input.value || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!normalized || !window.crypto || !window.crypto.subtle) {
        toast(giftCodeText(4));
        return;
      }
      btn.disabled = true;
      window.crypto.subtle
        .digest("SHA-256", new TextEncoder().encode(normalized))
        .then(function (buf) {
          var hash = Array.prototype.map
            .call(new Uint8Array(buf), function (b) {
              return ("0" + b.toString(16)).slice(-2);
            })
            .join("");
          var weekCode = null;
          for (var i = 0; i < TESTER_WEEK_CODE_HASHES.length; i++) {
            if (TESTER_WEEK_CODE_HASHES[i].hash === hash) {
              weekCode = TESTER_WEEK_CODE_HASHES[i];
              break;
            }
          }
          if (hash !== TESTER_GIFT_CODE_HASH && (!weekCode || Number(weekCode.expiresAt) <= Date.now())) {
            btn.disabled = false;
            toast(giftCodeText(5));
            return;
          }
          if (rank() < 1) {
            if (weekCode) savePlan("personal", null, "tester-week", weekCode.expiresAt);
            else savePlan("personal", null, "tester-gift");
          }
          /* 사용 건수만 익명으로 기록합니다. 실패해도 코드 적용은 그대로 둡니다. */
          try {
            if (window.TeaFaiSupabase && window.TeaFaiSupabase.recordGiftCodeUse) {
              window.TeaFaiSupabase.recordGiftCodeUse(hash, weekCode ? (weekCode.kind || "week") : "gift");
            }
          } catch (e) {}
          toast(giftCodeText(6));
          renderMemberPanel();
          if (bridge() && bridge().renderPartnerShops) bridge().renderPartnerShops();
        })
        .catch(function () {
          btn.disabled = false;
          toast(giftCodeText(4));
        });
    }
    btn.addEventListener("click", apply);
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") apply();
    });
  }

  function renderMemberPanel() {
    initIOSStoreKit();
    paintVersionBadge(); /* 언어 전환 시 rerender가 이 함수를 부르므로 배지 문구도 새 언어로 */
    var box = $("#memberPanel");
    var main = $("#partnerMain");
    if (main) main.hidden = MEMBERSHIP_LIVE && !unlocked();
    if (!box) return;
    var state = memberState();
    /* 이미 등급이 있어도 코드 입력·등급 설명·내 권한 스위치가 사라지지 않게
       현재 등급 표시만 위에 붙이고 전체 패널을 항상 보여 줍니다. */
    var currentHtml =
      state.plan !== "none"
        ? '<span class="member-state"><svg width="13" height="13"><use href="#ic-check"/></svg>' +
          esc(t("member.current")) +
          " · " +
          esc(t("member." + state.plan)) +
          "</span>" +
          '<p class="member-note">' +
          esc(t("member.upgrade")) +
          "</p>"
        : "";

    box.innerHTML =
      currentHtml +
      '<div class="section-head"><h2>' +
      esc(t("partner.plansTitle")) +
      "</h2></div>" +
      '<div class="lock-card"><h3>' + esc(earlyPriceT("claim")) + "</h3><p>" +
      esc(earlyPriceT("body")) + "</p>" + earlyPriceHtml() + "</div>" +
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
      '</b></div><ul>' +
      [1, 2, 3, 4, 5]
        .map(function (fi) {
          return "<li>" + esc(t("member.freeF" + fi)) + "</li>";
        })
        .join("") +
      "</ul></div>" +
      '<p class="member-thanks" style="text-align:center;font-size:15px;line-height:1.6;margin:12px 8px 0">' +
      esc(supportThanksT()) +
      "</p>" +
      '<div class="billing-toggle" role="group" aria-label="' +
      esc(t("member.billingAnnual")) +
      " / " +
      esc(t("member.billingMonthly")) +
      '">' +
      '<button type="button" data-billing="annual" class="' +
      (billingPeriod === "annual" ? "on" : "") +
      '" aria-pressed="' +
      (billingPeriod === "annual") +
      '">' +
      esc(t("member.billingAnnual")) +
      "</button>" +
      '<button type="button" data-billing="monthly" class="' +
      (billingPeriod === "monthly" ? "on" : "") +
      '" aria-pressed="' +
      (billingPeriod === "monthly") +
      '">' +
      esc(t("member.billingMonthly")) +
      "</button></div>" +
      '<div class="plan-grid three">' +
      PLAN_ORDER.map(planBoxHtml).join("") +
      "</div>" +
      (MEMBERSHIP_LIVE
        ? '<button class="btn btn-ghost btn-block" type="button" id="memberRestore">' +
          esc(isIOSNative() ? iosT("restore") : t("member.restore")) +
          "</button>"
        : "") +
      (isIOSNative()
        ? iosDisclosureHtml()
        : '<p class="member-note">' + esc(t("member.priceNote")) + "</p>") +
      giftCodeHtml() +
      gradeTestHtml();
    bindGiftCode(box);
    bindGradeTest(box);

    var btoggles = box.querySelectorAll("[data-billing]");
    for (var b = 0; b < btoggles.length; b++) {
      btoggles[b].addEventListener("click", function () {
        billingPeriod = this.getAttribute("data-billing") === "annual" ? "annual" : "monthly";
        try {
          window.localStorage.setItem("teafai.billingPeriod.v2", billingPeriod);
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
    var manageSubs = $("#memberManageSubs");
    if (manageSubs) {
      manageSubs.addEventListener("click", function () {
        var plugin = iosPurchases();
        if (plugin && typeof plugin.manageSubscriptions === "function") {
          plugin.manageSubscriptions().catch(function () {});
        }
      });
    }
    var restore = $("#memberRestore");
    if (restore) {
      restore.addEventListener("click", function () {
        toast(t("member.checking"));
        (isIOSNative() ? restoreIOSPurchases() : checkPurchases()).then(function (res) {
          toast(res.ok ? t("member.unlocked") : t("member.none"));
          renderMemberPanel();
          if (bridge()) A.renderPartnerShops();
        });
      });
    }

    renderUploads();
    renderPartnerMap();
  }

  /* ---------------- 다실 · 다원 업로드 ---------------- */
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
          (canUploadProduct()
            ? '<div class="field"><label for="upShopLogo">' +
              esc(t("upload.shopLogo")) +
              '</label><input id="upShopLogo" type="file" accept="image/*" /><p class="field-hint">' +
              esc(t("upload.shopLogoHint")) +
              '</p><div class="cert-preview" id="upShopLogoPreview" hidden></div></div>' +
              '<div class="field"><label for="upShopSite">' +
              esc(t("upload.shopSite")) +
              '</label><input id="upShopSite" type="url" maxlength="300" placeholder="https://" /><p class="field-hint">' +
              esc(t("upload.shopSiteHint")) +
              "</p></div>"
            : "") +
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
    var shopLogoInput = $("#upShopLogo");
    if (shopLogoInput) shopLogoInput.addEventListener("change", onShopLogoChange);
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
  /* 다원 회원 매장 로고 — 푸터 사이트맵 게재용, 1장만 1200px JPEG로 줄여 둡니다 */
  var shopLogoItem = null;
  function onShopLogoChange() {
    var input = $("#upShopLogo");
    var preview = $("#upShopLogoPreview");
    shopLogoItem = null;
    if (preview) {
      preview.innerHTML = "";
      preview.hidden = true;
    }
    if (!input || !input.files || !input.files[0]) return;
    var file = input.files[0];
    readShopPhoto(file, function (item) {
      if (!item) return;
      shopLogoItem = item;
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
  }
  function readShopPhoto(file, done) {
    /* 형식이 맞지 않는 사진은 조용히 빼지 않고 파일명과 함께 안내합니다 */
    if (!file || (file.type || "").indexOf("image/") !== 0) {
      toast(t("upload.shopPhotoBad") + (file && file.name ? " (" + file.name + ")" : ""));
      done(null);
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast(t("apply.bizCertBig") + (file.name ? " (" + file.name + ")" : ""));
      done(null);
      return;
    }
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
      toast(t("upload.shopPhotoBad") + (file.name ? " (" + file.name + ")" : ""));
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
    var siteEl = $("#upShopSite");
    var siteUrl = siteEl ? siteEl.value.trim() : "";
    if (siteUrl && !/^https?:\/\//i.test(siteUrl)) {
      toast(t("upload.shopSiteBad"));
      if (siteEl) siteEl.focus();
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
      siteUrl: siteUrl.slice(0, 300),
      logo: "",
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
      shopLogoItem = null;
      form.reset();
      var logoPreview = $("#upShopLogoPreview");
      if (logoPreview) {
        logoPreview.innerHTML = "";
        logoPreview.hidden = true;
      }
      var preview = $("#upShopPhotoPreview");
      if (preview) {
        preview.innerHTML = "";
        preview.hidden = true;
      }
      if (btn) btn.disabled = false;
    };
    /* 사진이 있으면 먼저 Storage에 올리고 경로를 신청에 남깁니다(실패해도 신청은 진행) */
    var items = shopPhotoItems.slice(0, shopPhotoMax());
    var logoItem = canUploadProduct() ? shopLogoItem : null;
    if (
      (items.length || logoItem) &&
      window.TeaFaiSupabase &&
      window.TeaFaiSupabase.uploadShopPhoto &&
      window.TeaFaiSupabase.isConfigured &&
      window.TeaFaiSupabase.isConfigured()
    ) {
      if (btn) btn.disabled = true;
      var chain = Promise.resolve();
      if (logoItem) {
        chain = chain.then(function () {
          var uploadLogo =
            window.TeaFaiSupabase.uploadShopLogo || window.TeaFaiSupabase.uploadShopPhoto;
          return uploadLogo(logoItem.file, logoItem.dataUrl).then(function (up) {
            if (up && up.ok) entry.logo = up.path;
            else toast(t("upload.shopFail") + (logoItem.file && logoItem.file.name ? " (" + logoItem.file.name + ")" : ""));
          });
        });
      }
      items.forEach(function (item) {
        chain = chain.then(function () {
          return window.TeaFaiSupabase.uploadShopPhoto(item.file, item.dataUrl).then(function (up) {
            if (up && up.ok) entry.photos.push(up.path);
            else toast(t("upload.shopFail") + (item.file && item.file.name ? " (" + item.file.name + ")" : ""));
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
     구독자의 국가에 입점 파트너가 있으면 그 국가 지도를 먼저 보여 주고,
     멤버십 가격 구간(A/B/C) 판정에도 같은 추정을 씁니다. 시간대 접두사로
     구간을 먼저 가릅니다: Europe/*는 전부 B, Australia/*·뉴질랜드는 B,
     Africa/*·그 밖의 Asia/*·남미 시간대는 C가 기본값입니다. */
  var TZ_COUNTRY = {
    /* 구간 A */
    "Asia/Seoul": "KR", "Asia/Shanghai": "CN", "Asia/Chongqing": "CN",
    "Asia/Harbin": "CN", "Asia/Urumqi": "CN", "Asia/Kashgar": "CN",
    "Asia/Taipei": "TW", "Asia/Hong_Kong": "HK", "Asia/Macau": "MO",
    "Asia/Macao": "MO", "Asia/Singapore": "SG", "Asia/Tokyo": "JP",
    /* 중동·캅카스 (구간 B) */
    "Asia/Dubai": "AE", "Asia/Qatar": "QA", "Asia/Riyadh": "SA",
    "Asia/Kuwait": "KW", "Asia/Muscat": "OM", "Asia/Bahrain": "BH",
    "Asia/Aden": "YE", "Asia/Baghdad": "IQ", "Asia/Tehran": "IR",
    "Asia/Jerusalem": "IL", "Asia/Tel_Aviv": "IL", "Asia/Gaza": "PS",
    "Asia/Hebron": "PS", "Asia/Amman": "JO", "Asia/Beirut": "LB",
    "Asia/Damascus": "SY", "Asia/Nicosia": "CY", "Asia/Famagusta": "CY",
    "Europe/Istanbul": "TR", "Asia/Istanbul": "TR", "Asia/Tbilisi": "GE",
    "Asia/Yerevan": "AM", "Asia/Baku": "AZ",
    /* 러시아 아시아 시간대 (유럽 국가로 보아 구간 B) */
    "Asia/Yekaterinburg": "RU", "Asia/Omsk": "RU", "Asia/Novosibirsk": "RU",
    "Asia/Barnaul": "RU", "Asia/Tomsk": "RU", "Asia/Novokuznetsk": "RU",
    "Asia/Krasnoyarsk": "RU", "Asia/Irkutsk": "RU", "Asia/Chita": "RU",
    "Asia/Yakutsk": "RU", "Asia/Khandyga": "RU", "Asia/Vladivostok": "RU",
    "Asia/Ust-Nera": "RU", "Asia/Magadan": "RU", "Asia/Sakhalin": "RU",
    "Asia/Srednekolymsk": "RU", "Asia/Kamchatka": "RU", "Asia/Anadyr": "RU",
    /* 유럽 (구간 B) */
    "Europe/Amsterdam": "NL", "Europe/Andorra": "AD", "Europe/Athens": "GR",
    "Europe/Belgrade": "RS", "Europe/Berlin": "DE", "Europe/Bratislava": "SK",
    "Europe/Brussels": "BE", "Europe/Bucharest": "RO", "Europe/Budapest": "HU",
    "Europe/Busingen": "DE", "Europe/Chisinau": "MD", "Europe/Copenhagen": "DK",
    "Europe/Dublin": "IE", "Europe/Gibraltar": "GI", "Europe/Guernsey": "GG",
    "Europe/Helsinki": "FI", "Europe/Isle_of_Man": "IM", "Europe/Jersey": "JE",
    "Europe/Kaliningrad": "RU", "Europe/Kyiv": "UA", "Europe/Kiev": "UA",
    "Europe/Lisbon": "PT", "Europe/Ljubljana": "SI", "Europe/London": "GB",
    "Europe/Luxembourg": "LU", "Europe/Madrid": "ES", "Europe/Malta": "MT",
    "Europe/Mariehamn": "AX", "Europe/Minsk": "BY", "Europe/Monaco": "MC",
    "Europe/Moscow": "RU", "Europe/Nicosia": "CY", "Europe/Oslo": "NO",
    "Europe/Paris": "FR", "Europe/Podgorica": "ME", "Europe/Prague": "CZ",
    "Europe/Riga": "LV", "Europe/Rome": "IT", "Europe/Samara": "RU",
    "Europe/San_Marino": "SM", "Europe/Sarajevo": "BA", "Europe/Saratov": "RU",
    "Europe/Simferopol": "UA", "Europe/Skopje": "MK", "Europe/Sofia": "BG",
    "Europe/Stockholm": "SE", "Europe/Tallinn": "EE", "Europe/Tirana": "AL",
    "Europe/Ulyanovsk": "RU", "Europe/Vaduz": "LI", "Europe/Vatican": "VA",
    "Europe/Vienna": "AT", "Europe/Vilnius": "LT", "Europe/Volgograd": "RU",
    "Europe/Warsaw": "PL", "Europe/Zagreb": "HR", "Europe/Zurich": "CH",
    "Europe/Astrakhan": "RU", "Europe/Kirov": "RU", "Arctic/Longyearbyen": "NO",
    "Atlantic/Reykjavik": "IS", "Atlantic/Faroe": "FO", "Atlantic/Azores": "PT",
    "Atlantic/Madeira": "PT", "Atlantic/Canary": "ES", "Atlantic/Bermuda": "BM",
    /* 미국·캐나다 (구간 B), 멕시코·중미·카리브 (구간 C) */
    "America/New_York": "US", "America/Chicago": "US", "America/Denver": "US",
    "America/Phoenix": "US", "America/Los_Angeles": "US", "America/Anchorage": "US",
    "America/Honolulu": "US", "America/Detroit": "US", "America/Boise": "US",
    "America/Juneau": "US", "America/Sitka": "US", "America/Nome": "US",
    "America/Yakutat": "US", "America/Menominee": "US", "America/Toronto": "CA",
    "America/Vancouver": "CA", "America/Winnipeg": "CA", "America/Edmonton": "CA",
    "America/Halifax": "CA", "America/St_Johns": "CA", "America/Regina": "CA",
    "America/Whitehorse": "CA", "America/Yellowknife": "CA", "America/Iqaluit": "CA",
    "America/Rankin_Inlet": "CA", "America/Resolute": "CA", "America/Atikokan": "CA",
    "America/Blanc-Sablon": "CA", "America/Creston": "CA", "America/Dawson": "CA",
    "America/Dawson_Creek": "CA", "America/Fort_Nelson": "CA", "America/Inuvik": "CA",
    "America/Moncton": "CA", "America/Swift_Current": "CA", "America/Mexico_City": "MX",
    "America/Cancun": "MX", "America/Merida": "MX", "America/Monterrey": "MX",
    "America/Matamoros": "MX", "America/Mazatlan": "MX", "America/Chihuahua": "MX",
    "America/Ciudad_Juarez": "MX", "America/Hermosillo": "MX", "America/Tijuana": "MX",
    "America/Bahia_Banderas": "MX", "America/Guatemala": "GT", "America/Belize": "BZ",
    "America/Tegucigalpa": "HN", "America/El_Salvador": "SV", "America/Managua": "NI",
    "America/Costa_Rica": "CR", "America/Panama": "PA", "America/Havana": "CU",
    "America/Santo_Domingo": "DO", "America/Port-au-Prince": "HT", "America/Jamaica": "JM",
    "America/Nassau": "BS", "America/Puerto_Rico": "PR", "America/St_Thomas": "VI",
    "America/Barbados": "BB", "America/Port_of_Spain": "TT", "America/Antigua": "AG",
    "America/Aruba": "AW", "America/Curacao": "CW", "America/Dominica": "DM",
    "America/Grenada": "GD", "America/Guadeloupe": "GP", "America/Martinique": "MQ",
    "America/Montserrat": "MS", "America/St_Barthelemy": "BL", "America/St_Kitts": "KN",
    "America/St_Lucia": "LC", "America/St_Vincent": "VC", "America/Marigot": "MF",
    "America/Lower_Princes": "SX", "America/Kralendijk": "BQ", "America/Grand_Turk": "TC",
    "America/Anguilla": "AI", "America/Tortola": "VG", "America/Cayman": "KY",
    "America/Nuuk": "GL", "America/Godthab": "GL", "America/Danmarkshavn": "GL",
    "America/Scoresbysund": "GL", "America/Thule": "GL", "America/Miquelon": "PM",
    /* 호주·뉴질랜드 (구간 B) */
    "Australia/Sydney": "AU", "Australia/Melbourne": "AU", "Australia/Brisbane": "AU",
    "Australia/Perth": "AU", "Australia/Adelaide": "AU", "Australia/Hobart": "AU",
    "Australia/Darwin": "AU", "Australia/Canberra": "AU", "Australia/Lindeman": "AU",
    "Australia/Lord_Howe": "AU", "Australia/Eucla": "AU", "Australia/Broken_Hill": "AU",
    "Pacific/Auckland": "NZ", "Pacific/Chatham": "NZ", "Pacific/Norfolk": "NF",
    "Pacific/Rarotonga": "CK", "Pacific/Niue": "NU", "Pacific/Fakaofo": "TK",
    "Indian/Christmas": "CX", "Indian/Cocos": "CC",
    "Pacific/Guam": "GU", "Pacific/Saipan": "MP", "Pacific/Pago_Pago": "AS",
    /* 남미 (구간 C) */
    "America/Sao_Paulo": "BR", "America/Bahia": "BR", "America/Belem": "BR",
    "America/Fortaleza": "BR", "America/Maceio": "BR", "America/Recife": "BR",
    "America/Araguaina": "BR", "America/Manaus": "BR", "America/Cuiaba": "BR",
    "America/Campo_Grande": "BR", "America/Porto_Velho": "BR", "America/Boa_Vista": "BR",
    "America/Rio_Branco": "BR", "America/Eirunepe": "BR", "America/Santarem": "BR",
    "America/Noronha": "BR", "America/Santiago": "CL", "America/Punta_Arenas": "CL",
    "America/Lima": "PE", "America/Bogota": "CO", "America/Caracas": "VE",
    "America/Guayaquil": "EC", "Pacific/Galapagos": "EC", "America/La_Paz": "BO",
    "America/Asuncion": "PY", "America/Montevideo": "UY", "America/Guyana": "GY",
    "America/Paramaribo": "SR", "America/Cayenne": "GF", "Atlantic/Stanley": "FK",
    /* 아시아 그 밖 (구간 C) */
    "Asia/Pyongyang": "KP", "Asia/Kabul": "AF", "Asia/Almaty": "KZ",
    "Asia/Aqtobe": "KZ", "Asia/Aqtau": "KZ", "Asia/Atyrau": "KZ", "Asia/Oral": "KZ",
    "Asia/Qyzylorda": "KZ", "Asia/Qostanay": "KZ", "Asia/Tashkent": "UZ",
    "Asia/Samarkand": "UZ", "Asia/Ashgabat": "TM", "Asia/Bishkek": "KG",
    "Asia/Dushanbe": "TJ", "Asia/Ulaanbaatar": "MN", "Asia/Hovd": "MN",
    "Asia/Choibalsan": "MN", "Asia/Karachi": "PK", "Asia/Dhaka": "BD",
    "Asia/Kathmandu": "NP", "Asia/Colombo": "LK", "Asia/Thimphu": "BT",
    "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Asia/Bangkok": "TH",
    "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN", "Asia/Jakarta": "ID",
    "Asia/Makassar": "ID", "Asia/Jayapura": "ID", "Asia/Pontianak": "ID",
    "Asia/Kuala_Lumpur": "MY", "Asia/Kuching": "MY", "Asia/Manila": "PH",
    "Asia/Brunei": "BN", "Asia/Dili": "TL", "Asia/Phnom_Penh": "KH",
    "Asia/Vientiane": "LA", "Asia/Yangon": "MM", "Asia/Rangoon": "MM",
    /* 아프리카·인도양·태평양 그 밖 (구간 C) */
    "Africa/Cairo": "EG", "Africa/Lagos": "NG", "Africa/Nairobi": "KE",
    "Africa/Johannesburg": "ZA", "Africa/Casablanca": "MA", "Africa/Algiers": "DZ",
    "Africa/Tunis": "TN", "Africa/Tripoli": "LY", "Africa/Khartoum": "SD",
    "Africa/Addis_Ababa": "ET", "Africa/Dar_es_Salaam": "TZ", "Africa/Kampala": "UG",
    "Africa/Accra": "GH", "Africa/Abidjan": "CI", "Africa/Dakar": "SN",
    "Africa/Luanda": "AO", "Africa/Maputo": "MZ", "Africa/Harare": "ZW",
    "Africa/Lusaka": "ZM", "Africa/Windhoek": "NA", "Africa/Gaborone": "BW",
    "Africa/Kinshasa": "CD", "Africa/Lubumbashi": "CD", "Africa/Brazzaville": "CG",
    "Africa/Douala": "CM", "Africa/Bamako": "ML", "Africa/Ouagadougou": "BF",
    "Africa/Niamey": "NE", "Africa/Ndjamena": "TD", "Africa/Mogadishu": "SO",
    "Africa/Djibouti": "DJ", "Africa/Asmara": "ER", "Africa/Juba": "SS",
    "Africa/Bangui": "CF", "Africa/Libreville": "GA", "Africa/Malabo": "GQ",
    "Africa/Sao_Tome": "ST", "Africa/Conakry": "GN", "Africa/Freetown": "SL",
    "Africa/Monrovia": "LR", "Africa/Bissau": "GW", "Africa/Banjul": "GM",
    "Africa/Nouakchott": "MR", "Africa/El_Aaiun": "EH", "Africa/Ceuta": "ES",
    "Africa/Maseru": "LS", "Africa/Mbabane": "SZ", "Africa/Blantyre": "MW",
    "Africa/Antananarivo": "MG", "Africa/Bujumbura": "BI", "Africa/Kigali": "RW",
    "Africa/Lome": "TG", "Africa/Porto-Novo": "BJ", "Africa/Praia": "CV",
    "Indian/Mauritius": "MU", "Indian/Mahe": "SC", "Indian/Comoro": "KM",
    "Indian/Mayotte": "YT", "Indian/Reunion": "RE", "Indian/Maldives": "MV",
    "Indian/Chagos": "IO", "Indian/Antananarivo": "MG", "Indian/Kerguelen": "TF",
    "Atlantic/St_Helena": "SH", "Atlantic/Cape_Verde": "CV", "Atlantic/Sao_Tome": "ST",
    "Atlantic/South_Georgia": "GS", "Pacific/Fiji": "FJ", "Pacific/Port_Moresby": "PG",
    "Pacific/Noumea": "NC", "Pacific/Tahiti": "PF", "Pacific/Apia": "WS",
    "Pacific/Tongatapu": "TO", "Pacific/Efate": "VU", "Pacific/Guadalcanal": "SB",
    "Pacific/Tarawa": "KI", "Pacific/Majuro": "MH", "Pacific/Palau": "PW",
    "Pacific/Chuuk": "FM", "Pacific/Pohnpei": "FM", "Pacific/Kosrae": "FM",
    "Pacific/Nauru": "NR", "Pacific/Funafuti": "TV", "Pacific/Wallis": "WF",
    "Pacific/Marquesas": "PF", "Pacific/Gambier": "PF", "Pacific/Easter": "CL",
    "Pacific/Kanton": "KI", "Pacific/Kiritimati": "KI", "Pacific/Bougainville": "PG"
  };
  var LANG_COUNTRY = {
    ko: "KR", en: "US", "zh-CN": "CN", "zh-TW": "TW", ja: "JP", yue: "HK",
    hi: "IN", si: "LK", vi: "VN", th: "TH", my: "MM", km: "KH", ind: "ID",
    ms: "MY", tl: "PH", bn: "BD", ar: "SA", he: "IL", tur: "TR", mn: "MN",
    sw: "KE", fr: "FR", es: "ES", pt: "PT", ru: "RU", it: "IT", de: "DE",
    nl: "NL", pl: "PL", sv: "SE", da: "DK", fi: "FI"
  };
  function estimateCountry() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (TZ_COUNTRY[tz]) return { code: TZ_COUNTRY[tz] };
      if (tz.indexOf("Europe/") === 0) return { code: "EU", region: "B" };
      if (tz.indexOf("Australia/") === 0) return { code: "AU" };
      if (tz.indexOf("America/Argentina/") === 0) return { code: "AR" };
      if (tz.indexOf("America/Indiana/") === 0 || tz.indexOf("America/Kentucky/") === 0 ||
          tz.indexOf("America/North_Dakota/") === 0) return { code: "US" };
      /* 미국·캐나다 시간대는 위에 전수 열거했으므로 남은 America/*는
         멕시코·중미·카리브·남미로 보아 구간 C입니다. */
      if (tz.indexOf("America/") === 0) return { code: "", region: "C" };
      /* 오세아니아 전체는 호주와 같은 구간 B (남미령 Pacific 시간대는 위에 열거) */
      if (tz.indexOf("Pacific/") === 0) return { code: "", region: "B" };
      if (tz.indexOf("Africa/") === 0 || tz.indexOf("Asia/") === 0 ||
          tz.indexOf("Indian/") === 0 ||
          tz.indexOf("Atlantic/") === 0 || tz.indexOf("Antarctica/") === 0)
        return { code: "", region: "C" };
    } catch (e) {}
    try {
      var langs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language];
      for (var i = 0; i < langs.length; i++) {
        var parts = String(langs[i] || "").split(/[-_]/);
        for (var j = 1; j < parts.length; j++) {
          var c = parts[j].toUpperCase();
          if (/^[A-Z]{2}$/.test(c) && c !== "ZZ") return { code: c };
        }
      }
    } catch (e) {}
    return { code: LANG_COUNTRY[lang()] || "" };
  }
  function userCountry() {
    return estimateCountry().code || "";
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
        storeState.teaId = null;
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
    /* app.js 가 먼저 그린 커뮤니티 잠금은 회원 판정 전 상태일 수 있어
       features 로드 뒤 한 번 다시 그립니다(공지 칩·글쓰기 바 포함). */
    if (bridge() && A.renderCommunity) A.renderCommunity();
    if (bridge() && A.renderCulture) A.renderCulture();
    /* 이미 구독 중인 사용자는 앱을 열 때 등급을 복원합니다.
       소유자 등급 테스트 중에는 테스트 등급을 덮지 않습니다. */
    if (!isOwnerDevice()) {
      checkPurchases().then(function (res) {
        if (res.ok) {
          renderMemberPanel();
          if (bridge() && A.renderCommunity) A.renderCommunity();
          if (bridge() && A.renderCulture) A.renderCulture();
        }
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
