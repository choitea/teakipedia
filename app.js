/* ============================================================
   티키피디아(Teakipedia) — 화면 로직
   · 우림 타이머 / 차 백과 / 시음 노트
   ============================================================ */
(function () {
  "use strict";

  var D = window.TEAFaiData;
  var L = window.TEAFaiI18N;

  var NOTES_KEY = "teafai.notes.v1";
  var MARKS_KEY = "teafai.marks.v1";
  var MUTE_KEY = "teafai.muted.v1";
  var LAST_TEA_KEY = "teafai.lastTea.v1";

  var RING_R = 116;
  var RING_C = 2 * Math.PI * RING_R;

  var lang = L.detect();

  /* ---------------- 추가 언어팩 지연 로딩 ----------------
     기본 언어(ko·en·zh-CN·zh-TW·ja 본문)는 data.js에 있고, 나머지 언어팩은
     그 언어를 고른 사람만 그때 내려받습니다. 언어팩 파일은 받는 즉시
     TEAFaiData에 스스로 얹히므로, 받은 뒤 다시 그리면 번역이 나타납니다. */
  var LANG_PACKS = {
    yue: "data_yue.js",
    si: "data_si.js",
    hi: "data_hi.js",
    th: "data_th.js",
    vi: "data_vi.js",
    ar: "data_ar.js",
    ind: "data_id.js",
    tur: "data_tur.js",
    it: "data_it.js",
    es: "data_es.js",
    fr: "data_fr.js",
    ms: "data_ms.js",
    ru: "data_ru.js",
    de: "data_de.js",
    ja: "data_ja.js?v=6",
    pt: "data_pt.js",
    pl: "data_pl.js",
    nl: "data_nl.js",
    mn: "data_mn.js",
    my: "data_my.js",
    km: "data_km.js",
    da: "data_da.js",
    fi: "data_fi.js",
    sv: "data_sv.js",
    he: "data_he.js",
    tl: "data_tl.js",
    sw: "data_sw.js",
    bn: "data_bn.js"
  };
  var packState = {};
  var packWaiters = {};

  function ensureLangPack(code, done) {
    var file = LANG_PACKS[code];
    if (!file || packState[code] === "done") {
      if (done) done();
      return;
    }
    if (packState[code] === "loading") {
      (packWaiters[code] = packWaiters[code] || []).push(done);
      return;
    }
    packState[code] = "loading";
    packWaiters[code] = done ? [done] : [];
    var s = document.createElement("script");
    s.src = file;
    s.onload = s.onerror = function () {
      packState[code] = "done";
      var ws = packWaiters[code] || [];
      packWaiters[code] = [];
      ws.forEach(function (fn) {
        if (fn) fn();
      });
    };
    document.head.appendChild(s);
  }

  /* 읽을거리 언어팩 — 한국어·영어·간체 본문은 reading.js·reading-i18n.js에 있고,
     그 외 언어는 reading_<언어>.js로 따로 받아 TEAFaiReadingI18n에 얹습니다.
     번역이 있는 차만 그 언어로 나오고, 없는 차는 영어 본문으로 보여 줍니다. */
  var READING_PACKS = {
    ar: ["reading_ar.js?v=2165", "green-reading.js?v=2166"],
    hi: ["reading_hi.js?v=2165", "reading_hi2.js?v=2165", "green-reading.js?v=2166"],
    vi: ["reading_vi.js?v=2165", "green-reading.js?v=2166"],
    fr: ["reading_fr.js?v=2165", "green-reading.js?v=2166"],
    th: ["reading_th.js?v=2165", "reading_th2.js?v=2165", "green-reading.js?v=2166"],
    es: ["reading_es.js?v=2165", "green-reading.js?v=2166"],
    ru: ["reading_ru.js?v=2165", "reading_ru2.js?v=2165", "green-reading.js?v=2166"],
    tur: ["reading_tur.js?v=2165", "green-reading.js?v=2166"],
    it: ["reading_it.js?v=2165", "green-reading.js?v=2166"],
    ms: ["reading_ms.js?v=2165", "green-reading.js?v=2166"],
    ind: ["reading_ind.js?v=2165", "green-reading.js?v=2166"],
    de: ["reading_de.js?v=2165", "green-reading.js?v=2166"],
    pt: ["reading_pt.js?v=2165", "green-reading.js?v=2166"],
    nl: ["reading_nl.js?v=2165", "green-reading.js?v=2166"],
    pl: ["reading_pl.js?v=2165", "green-reading.js?v=2166"],
    sv: ["reading_sv.js?v=2165", "green-reading.js?v=2166"],
    da: ["reading_da.js?v=2165", "green-reading.js?v=2166"],
    fi: ["reading_fi.js?v=2165", "green-reading.js?v=2166"],
    he: ["reading_he.js?v=2165", "green-reading.js?v=2166"],
    tl: ["reading_tl.js?v=2165", "green-reading.js?v=2166"],
    sw: ["reading_sw.js?v=2165", "green-reading.js?v=2166"],
    ja: ["reading_ja.js?v=2165", "green-reading.js?v=2166"],
    my: ["reading_my.js?v=2165", "reading_my2.js?v=2165", "reading_my3.js?v=2165", "green-reading.js?v=2166"],
    km: ["reading_km.js?v=2165", "reading_km2.js?v=2165", "green-reading.js?v=2166"],
    mn: ["reading_mn.js?v=2165", "reading_mn2.js?v=2165", "green-reading.js?v=2166"],
    "zh-TW": ["reading_zh-tw.js?v=2165", "green-reading.js?v=2166"],
    yue: ["reading_yue.js?v=2165", "green-reading.js?v=2166"],
    si: ["reading_si.js?v=2165", "reading_si2.js?v=2165", "green-reading.js?v=2166"],
    bn: ["reading_bn.js?v=2165", "reading_bn2.js?v=2165", "green-reading.js?v=2166"]
  };
  var readingPackState = {};
  var readingPackWaiters = {};

  function ensureReadingPack(code, done) {
    var file = READING_PACKS[code];
    if (!file || readingPackState[code] === "done") {
      if (done) done();
      return;
    }
    if (readingPackState[code] === "loading") {
      (readingPackWaiters[code] = readingPackWaiters[code] || []).push(done);
      return;
    }
    readingPackState[code] = "loading";
    readingPackWaiters[code] = done ? [done] : [];
    var files = Array.isArray(file) ? file.slice() : [file];
    (function loadNextPack() {
      if (!files.length) {
        readingPackState[code] = "done";
        var ws = readingPackWaiters[code] || [];
        readingPackWaiters[code] = [];
        ws.forEach(function (fn) {
          if (fn) fn();
        });
        return;
      }
      var sc = document.createElement("script");
      sc.src = files.shift();
      sc.onload = sc.onerror = loadNextPack;
      document.head.appendChild(sc);
    })();
  }

  function loadPackAndRefresh(code) {
    ensureLangPack(code, function () {
      if (lang !== code) return;
      /* 팩이 없던 시점에 만들어진 언어별 화면 캐시를 버리고 다시 짓습니다 */
      if (D.dropCache) D.dropCache(code);
      D.use(lang);
      rerender();
      /* 읽을거리를 이미 받은 뒤 언어를 바꾼 경우, 새 언어 읽을거리 팩도 받아 다시 그립니다 */
      if (lazyLoaded("reading") && READING_PACKS[code] && readingPackState[code] !== "done") {
        ensureReadingPack(code, function () {
          if (lang !== code) return;
          rerender();
        });
      }
    });
  }

  /* ---------------- 큰 데이터 파일 지연 로딩 ----------------
     차 문화(culture.js)·용어사전(glossary.js)·읽을거리(reading.js)는
     첫 화면에서 받지 않고, 해당 화면·기능에 처음 들어갈 때 불러옵니다.
     한 번 받으면 서비스 워커가 캐시해 재방문·오프라인에서도 동작합니다. */
  var LAZY_FILES = {
    culture: { file: "culture.js", global: "TEAFaiCulture" },
    glossary: { file: "glossary.js", global: "TEAFaiGlossary" },
    reading: { files: ["reading.js?v=2173", "reading-i18n.js?v=2165", "reading-i18n-zh.js?v=2165", "green-reading.js?v=2166"], globals: ["TEAFaiReading", "TEAFaiReadingI18n"] },
    deep: { file: "deep.js", global: "TEAFaiDeep" },
    events: { file: "events.js?v=3", global: "TEAFaiEvents" }
  };
  var lazyState = {};
  var lazyWaiters = {};

  function lazyLoaded(name) {
    var e = LAZY_FILES[name];
    var gs = e.globals || [e.global];
    if (!gs.every(function (g) { return !!window[g]; })) return false;
    if (name === "reading") {
      /* 2026-12-25: 매화·연꽃 병합이 만든 빈 껍데기(항목 2개)를 로드 완료로
         오인하면 reading.js를 영원히 받지 못해 긴 설명이 사라집니다.
         실제 항목 수가 충분히 들어왔을 때만 로드 완료로 봅니다. */
      var ko = window.TEAFaiReading;
      var i18n = window.TEAFaiReadingI18n;
      if (!ko || Object.keys(ko).length <= 100) return false;
      var hasLang = Object.keys(i18n || {}).some(function (l) {
        return i18n[l] && Object.keys(i18n[l]).length > 100;
      });
      if (!hasLang) return false;
    }
    return true;
  }
  /* 실제 읽을거리가 로드된 뒤 매화·연꽃 설명을 합칩니다 (plum-lotus.js가 등록) */
  function mergePlumLotusReading() {
    if (typeof window.__teafaiPlumLotusMerge === "function") {
      try { window.__teafaiPlumLotusMerge(); } catch (e) {}
    }
  }
  function ensureLazy(name, done, fail) {
    if (lazyLoaded(name)) {
      if (name === "reading") mergePlumLotusReading();
      if (name === "reading" && READING_PACKS[lang] && readingPackState[lang] !== "done") {
        ensureReadingPack(lang, done);
        return;
      }
      if (done) done();
      return;
    }
    var w = lazyWaiters[name] || (lazyWaiters[name] = []);
    w.push({ done: done, fail: fail });
    if (lazyState[name] === "loading") return;
    lazyState[name] = "loading";
    var files = LAZY_FILES[name].files || [LAZY_FILES[name].file];
    var idx = 0;
    function finish(ok) {
      lazyState[name] = ok ? "done" : "error";
      var ws = lazyWaiters[name] || [];
      lazyWaiters[name] = [];
      ws.forEach(function (x) {
        if (ok) { if (x.done) x.done(); }
        else if (x.fail) x.fail();
      });
    }
    function loadNext() {
      if (idx >= files.length) {
        if (name === "reading") mergePlumLotusReading();
        if (name === "reading" && lazyLoaded(name)) {
          ensureReadingPack(lang, function () { finish(true); });
          return;
        }
        finish(lazyLoaded(name));
        return;
      }
      var sc = document.createElement("script");
      sc.src = files[idx++];
      sc.onload = loadNext;
      sc.onerror = function () { finish(false); };
      document.head.appendChild(sc);
    }
    loadNext();
  }
  function ensureLazyAll(names, done, fail) {
    var left = names.length, failed = false;
    if (!left) { if (done) done(); return; }
    names.forEach(function (name) {
      ensureLazy(name, function () {
        if (--left === 0 && !failed && done) done();
      }, function () {
        if (!failed) { failed = true; if (fail) fail(); }
      });
    });
  }
  /* 지연 로딩 문구 — 32개 언어 전부 해당 언어로 (2026-12-19 번역 계속) */
  function lazyText(kind) {
    var map = {
      ko: { loading: "불러오는 중이에요…", failed: "내용을 불러오지 못했어요. 연결을 확인해 주세요.", retry: "다시 시도" },
      en: { loading: "Loading…", failed: "Could not load this content. Please check your connection.", retry: "Try again" },
      "zh-CN": { loading: "加载中…", failed: "无法加载内容，请检查网络连接。", retry: "重试" },
      "zh-TW": { loading: "載入中…", failed: "無法載入內容，請檢查網路連線。", retry: "重試" },
      ja: { loading: "読み込み中…", failed: "内容を読み込めませんでした。接続を確認してください。", retry: "もう一度試す" },
      hi: { loading: "लोड हो रहा है…", failed: "सामग्री लोड नहीं हो सकी। कृपया अपना कनेक्शन जाँचें।", retry: "फिर कोशिश करें" },
      yue: { loading: "載入緊…", failed: "載入唔到內容，請檢查網絡連線。", retry: "再試一次" },
      ar: { loading: "جارٍ التحميل…", failed: "تعذّر تحميل هذا المحتوى. يرجى التحقق من اتصالك.", retry: "حاول مرة أخرى" },
      vi: { loading: "Đang tải…", failed: "Không thể tải nội dung này. Vui lòng kiểm tra kết nối của bạn.", retry: "Thử lại" },
      fr: { loading: "Chargement…", failed: "Impossible de charger ce contenu. Veuillez vérifier votre connexion.", retry: "Réessayer" },
      th: { loading: "กำลังโหลด…", failed: "โหลดเนื้อหานี้ไม่สำเร็จ โปรดตรวจสอบการเชื่อมต่อของคุณ", retry: "ลองอีกครั้ง" },
      es: { loading: "Cargando…", failed: "No se pudo cargar este contenido. Comprueba tu conexión.", retry: "Intentar de nuevo" },
      ru: { loading: "Загрузка…", failed: "Не удалось загрузить содержимое. Проверьте подключение.", retry: "Повторить" },
      tur: { loading: "Yükleniyor…", failed: "Bu içerik yüklenemedi. Lütfen bağlantınızı kontrol edin.", retry: "Tekrar dene" },
      it: { loading: "Caricamento…", failed: "Impossibile caricare questo contenuto. Controlla la tua connessione.", retry: "Riprova" },
      ms: { loading: "Memuatkan…", failed: "Tidak dapat memuatkan kandungan ini. Sila semak sambungan anda.", retry: "Cuba lagi" },
      sw: { loading: "Inapakia…", failed: "Haikuweza kupakia maudhui haya. Tafadhali angalia muunganisho wako.", retry: "Jaribu tena" },
      my: { loading: "ဖွင့်နေသည်…", failed: "ဤအကြောင်းအရာကို ဖွင့်၍မရပါ။ သင့်ချိတ်ဆက်မှုကို စစ်ဆေးပါ။", retry: "ထပ်စမ်းကြည့်ပါ" },
      km: { loading: "កំពុងផ្ទុក…", failed: "មិនអាចផ្ទុកមាតិកានេះបានទេ។ សូមពិនិត្យការតភ្ជាប់របស់អ្នក។", retry: "សាកល្បងម្តងទៀត" },
      mn: { loading: "Ачаалж байна…", failed: "Энэ агуулгыг ачаалж чадсангүй. Холболтоо шалгана уу.", retry: "Дахин оролдох" },
      ind: { loading: "Memuat…", failed: "Tidak dapat memuat konten ini. Periksa koneksi Anda.", retry: "Coba lagi" },
      tl: { loading: "Naglo-load…", failed: "Hindi ma-load ang content na ito. Pakisuri ang iyong koneksyon.", retry: "Subukan muli" },
      pt: { loading: "Carregando…", failed: "Não foi possível carregar este conteúdo. Verifique sua conexão.", retry: "Tentar novamente" },
      he: { loading: "טוען…", failed: "לא ניתן לטעון את התוכן הזה. בדקו את החיבור שלכם.", retry: "נסו שוב" },
      de: { loading: "Wird geladen…", failed: "Dieser Inhalt konnte nicht geladen werden. Bitte prüfen Sie Ihre Verbindung.", retry: "Erneut versuchen" },
      sv: { loading: "Laddar…", failed: "Det gick inte att ladda innehållet. Kontrollera din anslutning.", retry: "Försök igen" },
      da: { loading: "Indlæser…", failed: "Kunne ikke indlæse dette indhold. Tjek din forbindelse.", retry: "Prøv igen" },
      nl: { loading: "Laden…", failed: "Kan deze inhoud niet laden. Controleer uw verbinding.", retry: "Opnieuw proberen" },
      pl: { loading: "Ładowanie…", failed: "Nie udało się wczytać tej treści. Sprawdź połączenie.", retry: "Spróbuj ponownie" },
      fi: { loading: "Ladataan…", failed: "Sisältöä ei voitu ladata. Tarkista yhteytesi.", retry: "Yritä uudelleen" },
      si: {"failed":"මෙම අන්තර්ගතය පූරණය කළ නොහැකි විය. කරුණාකර ඔබේ සම්බන්ධතාව පරීක්ෂා කරන්න.","loading":"පූරණය වෙමින්…","retry":"නැවත උත්සාහ කරන්න"},
      bn: {"loading":"লোড হচ্ছে…","failed":"এই বিষয়বস্তু লোড করা যায়নি। অনুগ্রহ করে আপনার সংযোগ পরীক্ষা করুন।","retry":"আবার চেষ্টা করুন"}
    };
    var m = map[lang] || map.en;
    return m[kind] || map.en[kind] || "";
  }
  /* 지연 로딩 자리 표시 — 기존 빈 상태(.empty) 폼을 그대로 씁니다 */
  function lazyPlaceholderHtml(failed) {
    if (!failed) return '<div class="empty">' + esc(lazyText("loading")) + "</div>";
    return '<div class="empty">' + esc(lazyText("failed")) +
      '<br><button type="button" class="btn btn-outline" data-lazy-retry style="margin-top:10px">' +
      esc(lazyText("retry")) + "</button></div>";
  }
  function bindLazyRetry(root, retry) {
    var btn = root && root.querySelector("[data-lazy-retry]");
    if (btn) btn.addEventListener("click", retry);
  }

  /* ---------------- 공용 유틸 ---------------- */
  function t(key, vars) {
    return L.t(lang, key, vars);
  }
  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $$(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }
  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }
  function fmtClock(sec) {
    sec = Math.max(0, Math.round(sec));
    return pad2(Math.floor(sec / 60)) + ":" + pad2(sec % 60);
  }
  function fmtDur(sec) {
    return L.fmtDuration(lang, sec);
  }
  function clamp(v, lo, hi) {
    return Math.min(hi, Math.max(lo, v));
  }
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function linkify(html) {
    return String(html || "").replace(
      /(https?:\/\/[^\s<]+|www\.[^\s<]+)/g,
      function (m) {
        var trail = "";
        var mm = m.match(/[.,!?;:'")\]]+$/);
        if (mm) {
          trail = mm[0];
          m = m.slice(0, m.length - trail.length);
        }
        var href = m.indexOf("www.") === 0 ? "https://" + m : m;
        return (
          '<a href="' + href + '" target="_blank" rel="noopener">' + m + "</a>" + trail
        );
      }
    );
  }
  function storeGet(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }
  function storeSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* 저장 공간이 없으면 조용히 넘어갑니다 */
    }
  }

  /* 모달이 하나라도 열려 있으면 body.modal-open 으로 배경 스크롤을 잠급니다.
     모달마다 직접 클래스를 떼면 겹쳐 열린 다른 모달까지 풀리므로, 실제 열린
     모달(.modal·언어/테마/글자 선택 화면·종료 안내)이 있는지 보고 맞춥니다.
     features.js 의 스마트렌즈 모달처럼 다른 파일이 여닫는 경우도 잡도록
     hidden·style·class 변화를 지켜봅니다. 토스트가 모달 뒤에 가리는 것은
     z-index(CSS) 쪽에서 맞춥니다. */
  function syncModalOpen() {
    if (!document.body) return;
    var nodes = document.querySelectorAll(".modal, .lang-picker, #exitArmed");
    var open = false;
    for (var i = 0; i < nodes.length; i++) {
      if (!nodes[i].hidden && nodes[i].style.display !== "none") { open = true; break; }
    }
    if (document.body.classList.contains("modal-open") !== open)
      document.body.classList.toggle("modal-open", open);
  }
  var modalSyncQueued = false;
  function queueModalSync() {
    if (modalSyncQueued) return;
    modalSyncQueued = true;
    var run = function () { modalSyncQueued = false; syncModalOpen(); };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else window.setTimeout(run, 0);
  }
  if (window.MutationObserver && document.body) {
    new MutationObserver(queueModalSync).observe(document.body, {
      subtree: true, childList: true, attributes: true,
      attributeFilter: ["hidden", "style", "class"]
    });
  }

  /* 키보드가 올라오면 입력칸과 그 폼의 제출 버튼이 가리지 않게 끌어올립니다.
     제출 버튼이 입력칸 가까이 있는데 화면(visualViewport) 아래로 밀렸으면
     버튼까지, 멀면 입력칸을 가운데로 스크롤합니다. */
  function scrollFieldAboveKeyboard(el) {
    if (!el || document.activeElement !== el) return;
    var scope = el.closest ? el.closest(".modal, .lang-picker, form") : null;
    if (!scope) return;
    var vvH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var submit = scope.querySelector('button[type="submit"], input[type="submit"]');
    var target = el, block = "center";
    if (submit && submit !== el) {
      var sr = submit.getBoundingClientRect();
      var er = el.getBoundingClientRect();
      if (sr.bottom > vvH && sr.top - er.bottom < vvH * 0.5) { target = submit; block = "end"; }
    }
    try { target.scrollIntoView({ block: block, behavior: "smooth" }); }
    catch (e) { target.scrollIntoView(); }
  }
  document.addEventListener("focusin", function (e) {
    var el = e.target;
    if (!el || !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName || "")) return;
    if (el.type === "checkbox" || el.type === "radio" || el.type === "file" || el.type === "hidden") return;
    if (!el.closest || !el.closest(".modal, .lang-picker, form")) return;
    window.setTimeout(function () { scrollFieldAboveKeyboard(el); }, 350);
  });
  if (window.visualViewport && window.visualViewport.addEventListener) {
    var lastVvH = window.visualViewport.height;
    window.visualViewport.addEventListener("resize", function () {
      var h = window.visualViewport.height;
      var shrank = h < lastVvH - 80; /* 키보드가 올라온 경우만 */
      lastVvH = h;
      if (shrank) scrollFieldAboveKeyboard(document.activeElement);
    });
  }

  var toastTimer = null;
  function toast(msg) {
    var node = $("#toast");
    if (!node) return;
    node.textContent = msg;
    node.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      node.classList.remove("show");
    }, 2400);
  }


  /* ---------------- 화면 전환 ---------------- */
  /* 차 백과가 1번 탭이자 기본 첫 화면입니다. */
  var currentView = "guide";
  var VIEWS = ["guide", "culture", "timer", "store", "partner", "community", "quiz", "exam", "records"];

  /* 계열 버튼·백과 목록 순서 — 녹차·우롱차·홍차·흑차(보이차)·백차·황차 다음에
     블렌딩차·대용차·전통차·허브차·과일차가 옵니다. */
  var GROUP_ORDER = ["green", "oolong", "black", "dark", "white", "yellow", "blend", "everyday", "fruit", "etc"];

  function orderedGroups() {
    var out = [];
    GROUP_ORDER.forEach(function (id) {
      D.groups.forEach(function (g) {
        if (g.id === id) out.push(g);
      });
    });
    D.groups.forEach(function (g) {
      if (GROUP_ORDER.indexOf(g.id) < 0) out.push(g);
    });
    return out;
  }


  /* 무카페인(everyday) 재분류 (2026-12-26 CHOI): 허브차·약초차 / 꽃차·과일차.
     내부 그룹은 everyday 그대로 두고 버튼·목록만 두 부류로 나눕니다.
     꽃·열매를 재료로 쓰는 차는 꽃차·과일차, 잎·뿌리·곡물·콩·버섯 등은 허브차·약초차. */
  var FLOWER_FRUIT = { "fruit-daechu": 1, "fruit-yuja": 1, "fruit-omija": 1, "herb-chamomile": 1, "herb-hibiscus": 1, "herb-lavender": 1, "herb-chrysanthemum": 1, "herb-lily": 1, "blend-daidaihua": 1, "herb-azalea": 1, "herb-hongqiaomei": 1, "herb-honeysuckle": 1, "herb-calendula": 1, "herb-carnation": 1, "herb-peony-flower": 1, "herb-lemon-slice": 1, "herb-apple-blossom": 1, "herb-hawthorn": 1, "herb-sanbaozha": 1, "herb-sanqi-flower": 1, "herb-peach-blossom": 1, "herb-xinhui-chenpi": 1, "herb-china-rose": 1, "herb-gugija": 1, "herb-maesil": 1, "herb-grapefruit": 1, "herb-greentangerine": 1, "herb-raisintree": 1, "herb-passionflower": 1, "herb-sunflower": 1, "herb-safflower": 1, "herb-mallow": 1, "herb-jasmine": 1, "herb-linden": 1, "herb-cornflower": 1, "herb-elderflower": 1, "herb-rosehip": 1, "herb-marigold": 1, "herb-saffron": 1, "herb-rose": 1, "herb-butterflypea": 1, "herb-mogwa": 1, "herb-camellia": 1, "herb-magnolia": 1, "herb-cherryblossom": 1, "herb-acacia": 1, "herb-edelweiss": 1, "herb-osmanthus": 1, "herb-celosia": 1, "herb-violet": 1, "herb-iris": 1, "herb-pansy": 1, "herb-freesia": 1, "herb-plum-blossom": 1, "herb-lotus-flower": 1, "herb-bittermelon": 1, "herb-wintermelon": 1, "herb-tamarind": 1, "herb-kunlun-snow-chrysanthemum": 1 };
  var SUBGROUP_NAMES = {
    "ko": ["허브차·약초차", "꽃차·과일차"],
    "en": ["Herbal & medicinal tea", "Flower & fruit tea"],
    "zh-CN": ["草本茶·药草茶", "花茶·果茶"],
    "zh-TW": ["草本茶·藥草茶", "花茶·果茶"],
    "ja": ["ハーブティー・薬草茶", "花茶・果実茶"],
    "yue": ["草本茶·藥草茶", "花茶·果茶"],
    "si": ["ඖෂධීය හා ශාක තේ", "මල් හා පළතුරු තේ"],
    "hi": ["हर्बल व औषधीय चाय", "फूल व फल चाय"],
    "es": ["Té de hierbas y medicinal", "Té de flores y frutas"],
    "ar": ["شاي الأعشاب والطبية", "شاي الزهور والفواكه"],
    "fr": ["Tisanes et plantes médicinales", "Tisanes de fleurs et fruits"],
    "ru": ["Травяной и лекарственный чай", "Цветочный и фруктовый чай"],
    "ind": ["Teh herbal & obat", "Teh bunga & buah"],
    "de": ["Kräuter- & Heiltee", "Blüten- & Früchtetee"],
    "tur": ["Bitki ve şifalı çay", "Çiçek ve meyve çayı"],
    "it": ["Tisane erboristiche e medicinali", "Tisane di fiori e frutta"],
    "vi": ["Trà thảo mộc & thuốc", "Trà hoa & trái cây"],
    "th": ["ชาสมุนไพรและยา", "ชาดอกไม้และผลไม้"],
    "ms": ["Teh herba & ubatan", "Teh bunga & buah"],
    "pt": ["Chá de ervas e medicinal", "Chá de flores e frutas"],
    "pl": ["Herbata ziołowa i lecznicza", "Herbata kwiatowa i owocowa"],
    "nl": ["Kruiden- & medicinale thee", "Bloemen- & vruchtenthee"],
    "mn": ["Ургамлын болон эмийн цай", "Цэцэг, жимсний цай"],
    "my": ["ဆေးဖက်ဝင် အပင်လက်ဖက်ရည်", "ပန်းနှင့် သစ်သီး လက်ဖက်ရည်"],
    "km": ["តែរុក្ខជាតិ និងថ្នាំ", "តែផ្កា និងផ្លែឈើ"],
    "da": ["Urte- og medicinsk te", "Blomster- og frugt te"],
    "fi": ["Yrtti- ja lääketeet", "Kukka- ja hedelmäteet"],
    "sv": ["Ört- och medicinskt te", "Blom- och fruktte"],
    "he": ["תה צמחים ורפואי", "תה פרחים ופירות"],
    "tl": ["Tsaa ng halamang gamot", "Tsaa ng bulaklak at prutas"],
    "sw": ["Chai ya mitishamba na dawa", "Chai ya maua na matunda"],
    "bn": ["ভেষজ ও ঔষধি চা", "ফুল ও ফলের চা"]
  };
  function subGroupName(kind) {
    var n = SUBGROUP_NAMES[lang] || SUBGROUP_NAMES.en;
    return kind === "flower" ? n[1] : n[0];
  }
  function isFlowerFruit(item) { return !!(item && FLOWER_FRUIT[item.id]); }
  function filterMatch(item, filter) {
    if (!filter || filter === "all") return true;
    if (filter === "herb") return item.group === "everyday" && !isFlowerFruit(item);
    if (filter === "flower") return item.group === "everyday" && isFlowerFruit(item);
    return item.group === filter;
  }
  function groupChipItems() {
    var items = [{ id: "all", name: t("guide.all"), count: D.teas.length }];
    orderedGroups().forEach(function (g) {
      if (g.id === "everyday") return;
      items.push({ id: g.id, name: g.name, count: D.teasOf(g.id).length });
    });
    var everyday = D.teasOf("everyday");
    var flowerCount = everyday.filter(isFlowerFruit).length;
    items.push({ id: "herb", name: subGroupName("herb"), count: everyday.length - flowerCount });
    items.push({ id: "flower", name: subGroupName("flower"), count: flowerCount });
    return items;
  }

  /* 찻잎 정렬은 지금 고른 언어의 차 이름 기준입니다
     (한국어는 가나다순, 영어는 A–Z, 중국어·일본어는 그 언어의 차자 순). */
  var NAME_LOCALE = {
    ko: "ko",
    en: "en",
    "zh-CN": "zh-Hans-CN",
    "zh-TW": "zh-Hant-TW",
    ja: "ja",
    yue: "zh-Hant-HK",
    it: "it",
    si: "si-LK",
    bn: "bn-BD"
  };

  var cnNameMap = null;
  /* 번체·광동어에서도 간체 품명(병음) 순서를 쓰기 위한 간체 이름표.
     D.use는 활성 데이터를 통째로 바꾸므로, 간체 이름을 훑은 뒤 원래 언어로 되돌립니다. */
  function zhCnNames() {
    if (cnNameMap) return cnNameMap;
    var cur = lang;
    D.use("zh-CN");
    var map = {};
    D.teas.forEach(function (t) {
      map[t.id] = t.name || "";
    });
    D.use(cur);
    cnNameMap = map;
    return map;
  }

  function sortTeaList(list) {
    var loc = NAME_LOCALE[lang] || lang || "ko";
    var keyMap = null;
    if (lang === "zh-TW" || lang === "yue") {
      keyMap = zhCnNames();
      loc = NAME_LOCALE["zh-CN"];
    }
    list.sort(function (a, b) {
      var x = String(keyMap ? keyMap[a.id] || a.name || "" : a.name || "");
      var y = String(keyMap ? keyMap[b.id] || b.name || "" : b.name || "");
      var r;
      try {
        r = x.localeCompare(y, loc);
      } catch (e) {
        r = x < y ? -1 : x > y ? 1 : 0;
      }
      if (r !== 0) return r;
      return String(a.id).localeCompare(String(b.id));
    });
    return list;
  }

  function sortedTeas(groupId) {
    return sortTeaList(D.teasOf(groupId).slice());
  }

  function titleFor(view) {
    return t("title." + view);
  }

  var viewScrollY = {};
  var currentMenu = "encyc";
  function go(view, restoreScroll) {
    if (VIEWS.indexOf(view) < 0) return;
    /* 탭을 오갈 때 보던 자리를 잃지 않게 화면별 스크롤 위치를 기억합니다 */
    viewScrollY[currentView] = window.scrollY || 0;
    currentView = view;
    $$(".view").forEach(function (sec) {
      sec.classList.toggle("active", sec.id === "view-" + view);
    });
    /* 새로고침 버튼은 모든 화면 헤더에 같은 위치·크기·간격으로 보입니다 */
    var refreshBtn = $("#guideRefreshBtn");
    if (refreshBtn) refreshBtn.hidden = false;
    var appHeader = $(".app-header");
    if (appHeader) appHeader.classList.add("guide-refresh-on");
    $$(".tab").forEach(function (tab) {
      /* 티 큐레이션(quiz)은 차 백과에서, 차 퀴즈(exam)는 차 문화에서 열리므로
         각각 백과·차 문화 탭을 켜 둡니다 */
      var menuKey = tab.getAttribute("data-menu");
      var on = menuKey ? menuKey === currentMenu : tab.getAttribute("data-view") === (view === "quiz" ? "guide" : view === "exam" ? "culture" : view === "records" ? "community" : view);
      tab.classList.toggle("active", on);
      if (on) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
    document.title = titleFor(view);
    window.scrollTo(0, restoreScroll ? (viewScrollY[view] || 0) : 0);
    if (view === "partner") {
      renderMemberPanel();
      renderPartnerShops();
    }
    if (view === "community") { renderCommRecordsEntry(); renderPostList(); }
    if (view === "store") renderStore();
    if (view === "culture") { if (!memberLocked()) loadNewsData(); renderCulture(); }
    if (view === "guide") {
      renderTeaList();
      renderBagList();
    }
    if (view === "records") renderRecords();
    if (view === "timer") { unlockAudio(); latteFadeIn(); }
    if (restoreScroll && viewScrollY[view]) {
      var restoreY = viewScrollY[view];
      window.requestAnimationFrame(function () {
        if (currentView === view) window.scrollTo(0, restoreY);
      });
    }
  }

  $$(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var menuKey = tab.getAttribute("data-menu");
      var view = tab.getAttribute("data-view");
      if (!menuKey) { go(view, true); return; }
      currentMenu = menuKey;
      if (view === "culture") { cultureOpenId = null; glossaryOpen = false; }
      go(view, false);
      var targetId = tab.getAttribute("data-target");
      if (targetId) {
        var scrollToTarget = function () {
          var el = document.getElementById(targetId);
          if (!el) return;
          var y = el.getBoundingClientRect().top + (window.scrollY || 0) - 84;
          window.scrollTo(0, Math.max(0, y));
        };
        window.requestAnimationFrame(scrollToTarget);
        setTimeout(scrollToTarget, 350);
      }
    });
  });


  /* ============================================================
     차 문화 — 나라별 다례 · 다구 입문 · 차 상식 (culture.js)
     ============================================================ */
  var cultureOpenId = null;

  /* 번체·광동어 화면에서 간체/번체 문어체로 내려온 문구를 맞춥니다.
     광동어는 구어체(嘅·唔·係·冇·啲·咗 등)까지 바꿉니다. */
  function hanConv(str) {
    if (typeof str !== "string" || !str || !L) return str;
    if (lang === "yue") return L.toCantonese(str);
    if (lang === "zh-TW") return L.toTraditional(str);
    return str;
  }
  function hanConvBody(body) {
    if (!body || (lang !== "yue" && lang !== "zh-TW")) return body;
    var out = {};
    for (var k in body) out[k] = hanConv(body[k]);
    return out;
  }

  function cultureField(obj) {
    if (!obj) return "";
    if (obj[lang]) return hanConv(obj[lang]);
    if (lang === "yue" && obj["zh-TW"]) return hanConv(obj["zh-TW"]);
    if ((lang === "yue" || lang === "zh-TW") && obj["zh-CN"]) return hanConv(obj["zh-CN"]);
    return lang === "ko" ? obj.ko || obj.en || "" : obj.en || obj.ko || "";
  }

  /* 차 뉴스 (data/news.json) — 게시판 목록 스타일: [출처] 제목 한 줄 + 페이지네이션.
     줄을 누르면 요약이 펼쳐지고 원문 링크가 나옵니다. */
  var newsPage = 1;
  var newsOpenId = null;
  var NEWS_PER_PAGE = 10;

  function newsSectionHtml() {
    var items = (NEWS && NEWS.items) || [];
    if (!items.length) return "";
    var pages = Math.max(1, Math.ceil(items.length / NEWS_PER_PAGE));
    if (newsPage > pages) newsPage = pages;
    if (newsPage < 1) newsPage = 1;
    var out =
      '<h2 class="culture-cat" id="cultureNews">' + esc(t("news.title")) + '</h2><div class="news-board">';
    var start = (newsPage - 1) * NEWS_PER_PAGE;
    items.slice(start, start + NEWS_PER_PAGE).forEach(function (n) {
      var open = !!newsOpenId && n.id === newsOpenId;
      out += '<div class="news-item' + (open ? " open" : "") + '">';
      out +=
        '<button type="button" class="news-row" data-news-row="' +
        esc(n.id) +
        '"><span class="news-src">[' +
        esc(n.source || "") +
        ']</span><span class="news-ttl">' +
        esc(l10n(n.title)) +
        '</span><span class="news-date">' +
        esc((n.date || "").slice(5)) +
        "</span></button>";
      if (open) {
        out +=
          '<div class="news-body"><p class="news-sum">' +
          esc(l10n(n.summary)) +
          '</p><span class="news-meta">' +
          esc(n.date || "") +
          (n.source ? " · " + esc(n.source) : "") +
          "</span>";
        if (n.url)
          out +=
            '<a class="news-link" href="' +
            esc(n.url) +
            '" target="_blank" rel="noopener">' +
            esc(t("news.open")) +
            "</a>";
        out += "</div>";
      }
      out += "</div>";
    });
    out += "</div>";
    if (pages > 1) {
      out += '<div class="news-pages">';
      for (var p = 1; p <= pages; p++) {
        out +=
          '<button type="button" class="news-page' +
          (p === newsPage ? " on" : "") +
          '" data-news-page="' +
          p +
          '">' +
          p +
          "</button>";
      }
      out += "</div>";
    }
    return out;
  }

  /* 차 행사 캘린더 (events.js) — 차 뉴스와 용어사전 사이 (2026-12-26 CHOI 지시).
     다가오는 행사를 날짜순으로 보여 주고, 지난 행사는 숨깁니다. */
  function calendarSectionHtml() {
    var head =
      '<h2 class="culture-cat" id="cultureCalendar">' + esc(t("cal.title")) + "</h2>" +
      '<p class="course-sub cal-lead">' + esc(t("cal.lead")) + "</p>";
    if (!window.TEAFaiEvents) {
      ensureLazy("events", function () {
        if (currentView === "culture" && !cultureOpenId && !glossaryOpen) renderCulture();
      });
      return head;
    }
    var today = new Date();
    today.setHours(0, 0, 0, 0);
    function parseDay(s) {
      var p = String(s || "").split("-");
      return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1);
    }
    var locMap = { ind: "id", tur: "tr", yue: "zh-HK" };
    var loc = locMap[lang] || NAME_LOCALE[lang] || lang || "ko";
    /* 날짜 칸은 27.03.22 (월) ~ 27.03.24 (수) 형식 (2026-12-26 CHOI 지시).
       요일은 현재 언어의 약어(한 글자 우선, 언어 관례대로)로 괄호 안에 넣습니다.
       행사명 아래 날짜 줄은 배지와 중복이라 두지 않습니다. */
    function pad2(n) { return (n < 10 ? "0" : "") + n; }
    function weekdayTxt(d) {
      try {
        var narrowFirst = (lang === "ko" || lang === "ja" || lang === "zh-CN" ||
          lang === "zh-TW" || lang === "yue");
        var s = new Intl.DateTimeFormat(loc,
          { weekday: narrowFirst ? "narrow" : "short" }).format(d).replace(/\.$/, "");
        if (Array.from(s).length > 4) {
          s = new Intl.DateTimeFormat(loc, { weekday: "narrow" }).format(d);
        }
        return s;
      } catch (e) {
        return "";
      }
    }
    function fmtYmd(d) {
      var w = weekdayTxt(d);
      return pad2(d.getFullYear() % 100) + "." + pad2(d.getMonth() + 1) + "." +
        pad2(d.getDate()) + (w ? " (" + w + ")" : "");
    }
    var rows = [];
    window.TEAFaiEvents.forEach(function (ev) {
      var start, end, dateTxt, badgeHtml, dday = null, badgeCls = "cal-badge";
      if (ev.monthOnly) {
        start = new Date(ev.monthOnly.y, ev.monthOnly.m - 1, 1);
        end = new Date(ev.monthOnly.y, ev.monthOnly.m, 0);
        dateTxt = t("cal.monthOnly", { y: ev.monthOnly.y, m: ev.monthOnly.m });
        badgeHtml = "__TBA_BADGE__";
      } else {
        start = parseDay(ev.start);
        end = parseDay(ev.end || ev.start);
        badgeHtml = '<span class="cal-badge-d">' + fmtYmd(start) + "</span>" +
          (ev.end && ev.end !== ev.start
            ? '<span class="cal-badge-e">' + fmtYmd(end) + "</span>" : "");
        dday = Math.round((start - today) / 86400000);
      }
      if (end < today) return;
      var name = ev.name[lang] || ev.name.en || ev.name.ko;
      var orig = ev.name.orig && ev.name.orig !== name ? ev.name.orig : "";
      var place = ev.place[lang] || ev.place.en || ev.place.ko;
      /* 한 줄 열 배치: 날짜 | 행사명 | 장소 | D-DAY (2026-12-26 CHOI 지시).
         날짜 미정 행사는 D-DAY 자리에 날짜 미정 표시를 둡니다. */
      var chip = "";
      if (dday !== null) {
        if (dday > 0) chip = '<span class="cal-dday">D-' + dday + "</span>";
        else chip = '<span class="cal-dday on">' + esc(t("cal.ongoing")) + "</span>";
      } else {
        /* 날짜 미정: 날짜 칸에 '04월 (날짜 미정)' (2026-12-26 CHOI 지시) */
        var parts = dateTxt.split("·");
        var tbaTxt = parts.slice(1).join("·").trim();
        var monthTxt = pad2(ev.monthOnly.m) +
          (lang === "ko" ? "월" : (lang === "ja" || lang === "zh-CN" || lang === "zh-TW" || lang === "yue") ? "月" : "");
        badgeCls = "cal-badge tba";
        badgeHtml = '<span class="cal-badge-d">' + esc(monthTxt) + "</span>" +
          '<span class="cal-badge-e">(' + esc(tbaTxt) + ")</span>";
        chip = '<span class="cal-dday tba" aria-hidden="true"></span>';
      }
      rows.push({ sort: start.getTime(), html:
        '<div class="cal-item"><div class="' + badgeCls + '">' + badgeHtml + "</div>" +
        '<div class="cal-txt"><b>' + esc(name) + "</b>" +
        (orig ? '<span class="cal-orig">' + esc(orig) + "</span>" : "") + "</div>" +
        '<div class="cal-place">' + esc(place) + "</div>" +
        chip + "</div>" });
    });
    if (!rows.length) return "";
    rows.sort(function (a, b) { return a.sort - b.sort; });
    return head + '<div class="cal-list">' + rows.map(function (r) { return r.html; }).join("") + "</div>";
  }

  function renderCulture() {
    var listEl = $("#cultureList");
    var detailEl = $("#cultureDetail");
    if (!listEl || !detailEl) return;
    /* 차 문화 권한 (2026-12-28 CHOI): 차 뉴스·행사 캘린더·용어사전·
       차 상식 카드를 포함한 차 문화 화면 전체를 다우 회원부터 봅니다. */
    if (memberLocked()) {
      cultureOpenId = null;
      glossaryOpen = false;
      listEl.hidden = false;
      detailEl.hidden = true;
      var glossElLock = $("#glossaryPanel");
      if (glossElLock) glossElLock.hidden = true;
      listEl.innerHTML = memberLockHtml("member.cultureLockTitle", "member.cultureLockBody");
      return;
    }
    if (!lazyLoaded("culture") || !lazyLoaded("glossary")) {
      /* 차 문화 화면에 처음 들어올 때 문화 글과 용어사전을 함께 받습니다
         (목록에 용어 개수가 함께 보이기 때문입니다) */
      listEl.hidden = false;
      detailEl.hidden = true;
      var glossElL = $("#glossaryPanel");
      if (glossElL) glossElL.hidden = true;
      listEl.innerHTML = lazyPlaceholderHtml(false);
      ensureLazyAll(["culture", "glossary", "deep"], function () {
        if (currentView === "culture") renderCulture();
      }, function () {
        if (currentView !== "culture") return;
        listEl.innerHTML = lazyPlaceholderHtml(true);
        bindLazyRetry(listEl, renderCulture);
      });
      return;
    }
    var arts = window.TEAFaiCulture || [];
    var art = null;
    if (cultureOpenId) {
      arts.forEach(function (x) {
        if (x.id === cultureOpenId) art = x;
      });
      if (!art) cultureOpenId = null;
    }
    if (art) {
      listEl.hidden = true;
      detailEl.hidden = false;
      var glossEl0 = $("#glossaryPanel");
      if (glossEl0) glossEl0.hidden = true;
      var body =
        art.body && (art.body[lang] || (lang === "yue" ? art.body["zh-TW"] : null) || ((lang === "yue" || lang === "zh-TW") ? art.body["zh-CN"] : null) || (lang === "ko" ? art.body.ko : art.body.en || art.body.ko)) || [];
      var html =
        '<button type="button" class="culture-back" id="cultureBack">' +
        esc(t("culture.back")) +
        "</button>" +
        '<h1 class="culture-title">' +
        esc(cultureField(art.title)) +
        "</h1>" +
        '<img class="culture-hero" src="' +
        esc(art.img || "images/culture/" + art.id + ".jpg") +
        '" alt="" loading="lazy">' +
        (art.imgCredit
          ? '<p class="culture-cap">' + esc(art.imgCredit) + "</p>"
          : "") +
        '<p class="culture-summary">' +
        esc(cultureField(art.summary)) +
        "</p>";
      var photos = art.photos || {};
      body.forEach(function (sec, idx) {
        html += '<div class="culture-sec"><h3>' + esc(hanConv(sec.h || "")) + "</h3>";
        var ph = photos[idx];
        if (ph) {
          html +=
            '<img class="culture-photo" src="' +
            esc(ph[0]) +
            '" alt="" loading="lazy">' +
            (ph[1] ? '<p class="culture-cap">' + esc(ph[1]) + "</p>" : "");
        }
        var ps = Array.isArray(sec.p) ? sec.p : [sec.p];
        ps.forEach(function (p) {
          html += "<p>" + esc(hanConv(p || "")) + "</p>";
        });
        html += "</div>";
      });
      /* 2026-12-22 CHOI 지시: 차 상식 카드 32종 심화 — 카드별 심화 문단과
         실용 문단을 deep.js(32개 언어)에서 이어 붙입니다. 다른 화면은 건드리지 않습니다. */
      var dp = (window.TEAFaiDeep && (window.TEAFaiDeep[lang] || window.TEAFaiDeep.en)) || null;
      if (dp && dp.cards && dp.cards[art.id]) {
        html += '<div class="culture-sec"><h3>' + esc(dp.title) + "</h3>";
        html += "<p>" + esc(dp.cards[art.id]) + "</p>";
        html += "</div>";
      }
      var rel = (art.related || []).filter(function (id) {
        return !!D.byId(id);
      });
      if (rel.length) {
        html += '<div class="culture-related"><span>' + esc(t("culture.related")) + "</span>";
        rel.forEach(function (id) {
          var tea = D.byId(id);
          html +=
            '<button type="button" class="chip small" data-reltea="' +
            esc(id) +
            '">' +
            esc(tea.name) +
            "</button>";
        });
        html += "</div>";
      }
      detailEl.innerHTML = html;
      var back = $("#cultureBack", detailEl);
      if (back)
        back.addEventListener("click", function () {
          cultureOpenId = null;
          renderCulture();
          window.scrollTo(0, 0);
        });
      $$("[data-reltea]", detailEl).forEach(function (btn) {
        btn.addEventListener("click", function () {
          openTeaInGuide(btn.getAttribute("data-reltea"));
        });
      });
      return;
    }
    if (glossaryOpen) {
      listEl.hidden = true;
      detailEl.hidden = true;
      var glossEl1 = $("#glossaryPanel");
      if (glossEl1) {
        glossEl1.hidden = false;
        renderGlossary();
      }
      return;
    }
    var glossEl2 = $("#glossaryPanel");
    if (glossEl2) glossEl2.hidden = true;
    detailEl.hidden = true;
    listEl.hidden = false;
    var out = "";
    out += newsSectionHtml();
    out += calendarSectionHtml();
    /* 용어사전·차 지식 퀴즈: 차 상식 카드와 같은 큰 카드 2장, 카드 전체가 버튼
       (2026-12-28 CHOI: 작은 버튼이 차 상식 카드에 묻혀 큰 카드+이미지로).
       이미지는 기존 찻잎 썸네일 재사용 — 용어사전 철관음(책 배지),
       퀴즈 목단왕(물음표 배지). 아래 문화 카드 사진과 겹치지 않는다. */
    /* 제목은 카드 밖 위쪽에 섹션 제목(culture-cat)으로 뺀다
       (2026-12-28 CHOI: "둘 다 제목을 밖으로 빼줘", 작은 설명은 그대로).
       제목 두 개를 한 행, 카드 두 장을 다음 행에 두어 긴 외국어 제목이
       줄바꿈돼도 제목 행·카드 행 높이가 각각 맞는다. */
    out +=
      '<div class="culture-grid gq-grid">' +
      '<h2 class="culture-cat gq-title">' +
      esc(t("gloss.title")) +
      '</h2><h2 class="culture-cat gq-title">' +
      esc(t("begin.examCta")) +
      '</h2>' +
      '<button type="button" class="culture-card gq-card" id="glossEntry" aria-label="' +
      esc(t("gloss.title")) +
      '">' +
      '<span class="gq-imgwrap"><img class="culture-thumb" src="images/teas-thumb/oolong-tieguanyin.svg" alt="" loading="lazy">' +
      '<span class="gq-badge" aria-hidden="true"><svg width="20" height="20"><use href="#ic-book"/></svg></span></span>' +
      '<span class="culture-card-txt"><span>' +
      esc(t("gloss.lead")) +
      '</span><span class="gq-cta">' +
      esc(t("gloss.open")) +
      " ›</span></span></button>" +
      '<button type="button" class="culture-card gq-card" id="cultureExam" aria-label="' +
      esc(t("begin.examCta")) +
      '">' +
      '<span class="gq-imgwrap"><img class="culture-thumb" src="images/teas-thumb/white-mudanwang.svg" alt="" loading="lazy">' +
      '<span class="gq-badge gq-badge-q" aria-hidden="true">?</span></span>' +
      '<span class="culture-card-txt"><span>' +
      esc(t("begin.examSub")) +
      '</span><span class="gq-cta">' +
      esc(t("exam.open")) +
      " ›</span></span></button></div>";
    /* 카드 순서는 culture.js 배열 순서 그대로(2열 왼쪽·오른쪽 번갈아) */
    var merged = arts.slice();
    if (merged.length) {
      var items = merged;
      out +=
        '<h2 class="culture-cat">' +
        esc(t("culture.cat.basics")) +
        '</h2><div class="culture-grid">';
      items.forEach(function (x) {
        var isNew =
          x.newUntil && new Date().toISOString().slice(0, 10) <= x.newUntil;
        out +=
          '<button type="button" class="culture-card" data-culture="' +
          esc(x.id) +
          '"><img class="culture-thumb" src="' +
          esc(x.img || "images/culture/" + x.id + ".jpg") +
          '" alt="" loading="lazy"><span class="culture-card-txt">' +
          (isNew ? '<span class="culture-new">NEW</span>' : "") +
          "<b>" +
          esc(cultureField(x.title)) +
          "</b><span>" +
          esc(cultureField(x.summary)) +
          "</span></span></button>";
      });
      out += "</div>";
    }
    listEl.innerHTML = out;
    $$("[data-culture]", listEl).forEach(function (btn) {
      btn.addEventListener("click", function () {
        cultureOpenId = btn.getAttribute("data-culture");
        renderCulture();
        window.scrollTo(0, 0);
      });
    });
    var glossEntry = $("#glossEntry", listEl);
    if (glossEntry)
      glossEntry.addEventListener("click", function () {
        glossaryOpen = true;
        renderCulture();
        window.scrollTo(0, 0);
      });
    var cultureExam = $("#cultureExam", listEl);
    if (cultureExam) cultureExam.addEventListener("click", openExam);
    $$("[data-news-row]", listEl).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-news-row");
        newsOpenId = newsOpenId === id ? null : id;
        renderCulture();
      });
    });
    $$("[data-news-page]", listEl).forEach(function (btn) {
      btn.addEventListener("click", function () {
        newsPage = parseInt(btn.getAttribute("data-news-page"), 10) || 1;
        renderCulture();
      });
    });
  }

  /* ---------------- 차 용어사전 ---------------- */
  var glossaryOpen = false;
  var glossState = { q: "", cat: "all", sort: "alpha" };
  var GLOSS_CATS = ["make", "leaf", "brew", "ware", "taste", "etc"];

  function glossTerms() {
    return (window.TEAFaiGlossary && window.TEAFaiGlossary.terms) || [];
  }
  function glossField(obj) {
    if (!obj) return "";
    var out = obj[lang] || (lang === "yue" ? obj["zh-TW"] : null) || obj.en || obj.ko || "";
    /* 용어명·퀴즈 문구도 광동어 구어체/번체로 맞춥니다(간체 폴백 방지) */
    if (obj[lang] || (lang === "yue" && obj["zh-TW"])) return hanConv(out);
    return out;
  }
  function glossName(term) {
    return glossField(term.name);
  }
  function glossFiltered() {
    var q = glossState.q.trim().toLowerCase();
    return glossTerms().filter(function (term) {
      if (glossState.cat !== "all" && term.cat !== glossState.cat) return false;
      if (!q) return true;
      var hay = [
        glossName(term),
        (term.name && term.name.ko) || "",
        (term.name && term.name.en) || "",
        term.script || "",
        glossField(term.def)
      ]
        .join(" ")
        .toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }
  function glossSorted(list) {
    var loc = NAME_LOCALE[lang] || lang;
    return list.slice().sort(function (a, b) {
      return glossName(a).localeCompare(glossName(b), loc);
    });
  }
  function glossItemHtml(term) {
    var sub = "";
    if (lang === "en") sub = term.script || "";
    else
      sub = [term.script, term.name && term.name.en]
        .filter(function (x) {
          return !!x;
        })
        .join(" · ");
    return (
      '<div class="gloss-item"><div class="gloss-head"><b>' +
      esc(glossName(term)) +
      "</b>" +
      (sub ? '<span class="gloss-sub">' + esc(sub) + "</span>" : "") +
      '</div><p class="gloss-def">' +
      esc(glossField(term.def)) +
      "</p></div>"
    );
  }
  function renderGlossList() {
    var box = $("#glossList");
    if (!box) return;
    var list = glossFiltered();
    var count = $("#glossCount");
    if (count) count.textContent = t("gloss.count", { n: list.length });
    if (!list.length) {
      box.innerHTML = '<div class="empty">' + esc(t("gloss.empty")) + "</div>";
      return;
    }
    if (glossState.sort === "cat") {
      var html = "";
      GLOSS_CATS.forEach(function (cat) {
        var items = glossSorted(
          list.filter(function (x) {
            return x.cat === cat;
          })
        );
        if (!items.length) return;
        html += '<h3 class="gloss-cat">' + esc(t("gloss.cat." + cat)) + "</h3>";
        items.forEach(function (term) {
          html += glossItemHtml(term);
        });
      });
      box.innerHTML = html;
    } else {
      box.innerHTML = glossSorted(list).map(glossItemHtml).join("");
    }
  }
  function renderGlossary() {
    var panel = $("#glossaryPanel");
    if (!panel) return;
    panel.innerHTML =
      '<button type="button" class="culture-back" id="glossBack">' +
      esc(t("culture.back")) +
      "</button>" +
      '<h1 class="culture-title">' +
      esc(t("gloss.title")) +
      "</h1>" +
      '<p class="culture-summary">' +
      esc(t("gloss.lead")) +
      "</p>" +
      '<div class="search-row"><div class="search-box"><svg><use href="#ic-search"/></svg>' +
      '<input type="search" enterkeyhint="search" id="glossSearch" placeholder="' +
      esc(t("gloss.searchPh")) +
      '" autocomplete="off"></div>' +
      '<label class="field-inline sort-inline"><span>' +
      esc(t("sort.label")) +
      '</span><select id="glossSort"><option value="alpha">' +
      esc(t("gloss.sortAlpha")) +
      '</option><option value="cat">' +
      esc(t("gloss.sortCat")) +
      "</option></select></label></div>" +
      '<div class="chip-row wrap" id="glossChips"></div>' +
      '<p class="bag-source" id="glossCount" aria-live="polite"></p>' +
      '<div id="glossList"></div>';
    var chips = $("#glossChips", panel);
    var chipDefs = [["all", t("gloss.all")]].concat(
      GLOSS_CATS.map(function (c) {
        return [c, t("gloss.cat." + c)];
      })
    );
    chips.innerHTML = chipDefs
      .map(function (pair) {
        return (
          '<button type="button" class="chip" data-gloss-cat="' +
          pair[0] +
          '" aria-pressed="' +
          (glossState.cat === pair[0] ? "true" : "false") +
          '">' +
          esc(pair[1]) +
          "</button>"
        );
      })
      .join("");
    $$("[data-gloss-cat]", chips).forEach(function (btn) {
      btn.addEventListener("click", function () {
        glossState.cat = btn.getAttribute("data-gloss-cat");
        $$("[data-gloss-cat]", chips).forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        renderGlossList();
      });
    });
    var input = $("#glossSearch", panel);
    input.value = glossState.q;
    input.addEventListener("input", function () {
      glossState.q = input.value;
      renderGlossList();
    });
    var sel = $("#glossSort", panel);
    sel.value = glossState.sort;
    sel.addEventListener("change", function () {
      glossState.sort = sel.value;
      renderGlossList();
    });
    var back = $("#glossBack", panel);
    back.addEventListener("click", function () {
      glossaryOpen = false;
      renderCulture();
      window.scrollTo(0, 0);
    });
    renderGlossList();
  }

  /* ============================================================
     1. 차 백과 (기본 첫 화면) — 계열 필터 · 500종 이상 · 실물 사진 · 원산지
     ============================================================ */

  /* ============================================================
     입문 동선 · 기록 기반 추천
     ============================================================ */
  /* 입문 추천 12종 — 계열이 고루 섞이고 구하기 쉬운 대표 차로 구성 (2026-12-12) */
  var STARTER_IDS = [
    "green-longjing", "green-sejak", "green-matcha", "blend-jasmine",
    "white-silverneedle", "oolong-tieguanyin", "oolong-beauty",
    "black-darjeeling-first", "black-assam", "blend-earlgrey",
    "dark-shou", "herb-rooibos"
  ];
  function miniCardHtml(tea) {
    var src = tea.photo ? thumbSrc(tea.photo) : "";
    return (
      '<button type="button" class="mini-card" data-minitea="' +
      esc(tea.id) +
      '">' +
      (src ? '<span class="photo-circle mini-circle"><img data-save-photo="' + esc(tea.id) + '" src="' + esc(src) + '" alt="" loading="lazy"' + photoStyle(tea.photo) + '></span>' : "") +
      "<span>" +
      esc(tea.name) +
      "</span></button>"
    );
  }
  function bindMiniCards(root) {
    $$("[data-minitea]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        openTeaInGuide(btn.getAttribute("data-minitea"));
      });
    });
  }

  /* 없는 차 요청 — 커뮤니티에 요청 글로 올립니다 (2026-12-12 CHOI 승인,
     메일 흐름 폐기). 스마트렌즈 인식 실패 시에도 같은 함수를 씁니다. */
  var pendingReqPhoto = null; /* 요청 글쓰기 폼으로 넘길 때의 첨부 사진 */
  function teaRequestHtml(q) {
    return (
      '<div class="req-card"><b>' + esc(t("req.title")) + "</b><p>" +
      esc(t("req.body")) + "</p>" +
      '<button type="button" class="btn btn-outline" data-req-tea data-q="' +
      esc(q || "") + '">' + esc(t("req.btn")) + "</button></div>"
    );
  }
  function bindTeaRequest(rootEl) {
    $$("[data-req-tea]", rootEl).forEach(function (btn) {
      btn.addEventListener("click", function () {
        requestMissingTea({ name: btn.getAttribute("data-q") || "" });
      });
    });
  }
  /* opts: { name, texts:[읽어낸 글자], photoDataUrl } */
  function requestMissingTea(opts) {
    var o = opts || {};
    var name = String(o.name || "").trim().slice(0, 80);
    var texts = (o.texts || []).filter(Boolean).join(" / ").slice(0, 200);
    if (memberLocked()) {
      toast(t("member.commLockTitle"));
      go("community");
      renderPostList();
      return;
    }
    var title = t("req.prefix") + (name ? " " + name : "");
    var lines = [];
    if (texts) lines.push(t("req.ocr", { texts: texts }));
    var body = lines.join("\n").slice(0, 300);
    /* 닉네임이 있어도 자동 게시하지 않고, 커뮤니티 요청 글 작성 폼으로
       바로 보냅니다 (2026-12-21 CHOI: 버튼을 누르면 차 시음 리뷰
       화면이 나오던 문제 수정). 글 종류를 '질문·요청'으로 고정해
       시음 리뷰 폼(향미 평가표)이 보이지 않게 합니다. */
    commState.type = "request";
    commState.teaId = null;
    commState.filter = "all";
    commState.formOpen = true;
    if (o.photoDataUrl) commState.photoOpen = true;
    pendingReqPhoto = o.photoDataUrl
      ? { name: "tea-request.jpg", size: 0, type: "image/jpeg", dataUrl: o.photoDataUrl }
      : null;
    go("community");
    renderCommFilters();
    renderPostForm();
    renderPostList();
    var form = $("#postForm");
    if (form) form.hidden = false;
    updatePostPreview();
    var subjEl = $("#postSubject");
    if (subjEl) subjEl.value = "";
    var subjSearchEl = $("#postSubjectSearch");
    if (subjSearchEl) subjSearchEl.value = name.slice(0, 60);
    var bodyEl = $("#postBody");
    if (bodyEl) bodyEl.value = (title + (body ? "\n" + body : "")).slice(0, 300);
    updatePostPreview();
    var prev = $("#postPhotoPreview");
    if (pendingReqPhoto && prev) {
      prev.hidden = false;
      var im = $("#postPhotoImg");
      if (im) im.src = pendingReqPhoto.dataUrl;
      var nm = $("#postPhotoName");
      if (nm) nm.textContent = pendingReqPhoto.name;
    }
    if (form) form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    var nickEl = $("#postNick");
    if (nickEl && !effectiveNickname()) nickEl.focus();
    else if (bodyEl) bodyEl.focus();
    toast(t("req.draft"));
  }

  /* 정렬 — 인기순은 널리 알려진 차부터 (목록 안에서는 가나다순 유지) */
  var SORT_KEY = "teafai.sort.v1";
  var POPULAR_TEA_IDS = [
    "green-longjing", "green-matcha", "green-sencha", "green-sejak", "green-biluochun",
    "green-gyokuro", "green-jeju", "green-hadong", "green-hojicha", "green-houkui",
    "green-maojian", "green-luanguapian", "green-anji-baipian",
    "oolong-tieguanyin", "oolong-dahongpao", "oolong-beauty", "oolong-dongding",
    "oolong-alishan", "oolong-dancong", "oolong-muzha-tieguanyin",
    "blend-earlgrey", "black-darjeeling-first", "black-assam", "black-keemun",
    "black-hongyun", "black-lapsang", "black-uva", "black-nilgiri", "black-kenya",
    "white-silverneedle", "white-peony", "white-shoumei", "white-darjeeling",
    "yellow-junshan", "yellow-mengding", "yellow-huoshan",
    "dark-shou", "dark-sheng", "dark-liubao", "dark-tianjian",
    "herb-rooibos", "herb-chamomile", "herb-peppermint", "herb-hibiscus",
    "herb-brownrice", "herb-barley", "herb-jujube", "herb-ginger", "herb-yuja", "herb-omija"
  ];
  var POPULAR_BAG_IDS = [
    "twinings-earl-grey", "twinings-english-breakfast", "ahmad-earl-grey",
    "twinings-lady-grey", "twg-1837-black", "mariage-marco-polo", "harney-paris",
    "yorkshire-tea", "twinings-assam", "twinings-darjeeling", "twinings-ceylon",
    "ahmad-english-breakfast", "dilmah-earl-grey", "osulloc-sejak",
    "osulloc-jeju-pure-green", "twinings-pure-camomile", "twg-earl-grey-french-blue",
    "harney-earl-grey-supreme", "yorkshire-gold", "dilmah-jasmine-green",
    "dongsuh-hyeonmi-green", "damtuh-rooibos", "osulloc-jeju-hojicha",
    "twg-moroccan-mint", "mariage-earl-grey-french-blue", "dilmah-english-breakfast",
    "damtuh-peppermint", "damtuh-camomile", "lipton-rooibos", "osulloc-yuja-earlgrey",
    "osulloc-volcanic-oolong", "twinings-strong-english-breakfast",
    "ahmad-camomile-lemongrass", "osulloc-peach-camomile"
  ];
  function rankMap(ids) {
    var m = {};
    ids.forEach(function (id, i) { m[id] = i; });
    return m;
  }
  var POPULAR_TEA_RANK = rankMap(POPULAR_TEA_IDS);
  var POPULAR_BAG_RANK = rankMap(POPULAR_BAG_IDS);
  function popularRank(map, id) {
    return Object.prototype.hasOwnProperty.call(map, id) ? map[id] : 100000;
  }
  function saveSortPrefs() {
    storeSet(SORT_KEY, { leaf: guideState.sort, bag: bagState.sort });
  }
  function loadSortPrefs() {
    var p = storeGet(SORT_KEY, null);
    if (!p) return;
    if (p.leaf === "popular" || p.leaf === "name") guideState.sort = p.leaf;
    if (p.bag === "popular" || p.bag === "name") bagState.sort = p.bag;
  }
  function renderSortSelects() {
    [["#leafSort", guideState.sort], ["#bagSort", bagState.sort]].forEach(function (pair) {
      var sel = $(pair[0]);
      if (!sel) return;
      sel.innerHTML =
        '<option value="name">' + esc(t("sort.name")) + "</option>" +
        '<option value="popular">' + esc(t("sort.popular")) + "</option>";
      sel.value = pair[1];
    });
  }

  /* 시음 노트 기반 추천 — 좋아한 차의 향미 태그·계열로 다음 차를 고릅니다 */
  function renderReco() {
    var box = $("#noteReco");
    if (!box) return;
    var notes = loadNotes();
    var notedIds = {};
    notes.forEach(function (n) { if (n.teaId) notedIds[n.teaId] = true; });
    var hasTeaNotes = Object.keys(notedIds).length > 0;
    var html = '<div class="reco-head"><h2>' + esc(t("reco.title")) + "</h2>";
    var picks = [];
    if (!hasTeaNotes) {
      html += "<p>" + esc(t("reco.empty")) + "</p></div>";
      picks = STARTER_IDS.map(function (id) { return D.byId(id); })
        .filter(function (x) { return !!x; })
        .slice(0, 6);
    } else {
      html += "<p>" + esc(t("reco.sub")) + "</p></div>";
      var base = notes.filter(function (n) { return n.teaId; });
      var traitScore = {};
      var groupScore = {};
      base.forEach(function (n) {
        traitList(n.teaId).forEach(function (tag) {
          traitScore[tag] = (traitScore[tag] || 0) + 1;
        });
        var g = D.groupOf(n.teaId);
        if (g && g.id) groupScore[g.id] = (groupScore[g.id] || 0) + 1;
      });
      var scored = D.teas
        .filter(function (tea) { return !notedIds[tea.id]; })
        .map(function (tea) {
          var score = 0;
          traitList(tea.id).forEach(function (tag) {
            score += (traitScore[tag] || 0) * 2;
          });
          var g = D.groupOf(tea.id);
          if (g && groupScore[g.id]) score += groupScore[g.id] * 3;
          return { tea: tea, score: score };
        })
        .filter(function (x) { return x.score > 0; })
        .sort(function (a, b) { return b.score - a.score; });
      picks = scored.slice(0, 6).map(function (x) { return x.tea; });
      if (!picks.length) {
        picks = STARTER_IDS.map(function (id) { return D.byId(id); })
          .filter(function (x) { return !!x && !notedIds[x.id]; })
          .slice(0, 6);
      }
    }
    if (!picks.length) { box.innerHTML = ""; return; }
    html += '<div class="mini-strip">' + picks.map(miniCardHtml).join("") + "</div>";
    if (hasTeaNotes) html += '<p class="reco-hint">' + esc(t("reco.hint")) + "</p>";
    box.innerHTML = html;
    bindMiniCards(box);
  }

  /* 취향 태그 비교의 기준 차 — 퀴즈 결과가 있으면 그 차 */
  function referenceTeaId() {
    if (quizState.result && quizState.result.best && quizState.result.best.tea) return quizState.result.best.tea.id;
    return (D.teas[0] && D.teas[0].id) || "green-longjing";
  }

  /* ============================================================
     2. 우림 타이머
     ============================================================ */
  var timer = {
    teaId: null,
    groupId: "green",
    steep: 1,
    adjust: 0,
    total: 90,
    remaining: 90,
    running: false,
    done: false,
    endAt: 0,
    interval: null,
    muted: storeGet(MUTE_KEY, false),
    autoInc: storeGet("teafai.autoinc.v1", false),
    wakeLock: null,
    audio: null,
    /* 티백 제품을 골랐을 때만 채워집니다(제품별 온도·시간으로 우리기) */
    custom: null
  };

  /* 타이머 차 고르기 — 백과처럼 검색 + 카테고리 칩으로 좁힙니다
     (2026-12-22 CHOI: 찻잎이 많으면 스크롤이 너무 길어짐).
     group이 null이면 지금 고른 차의 계열을 따르고, 칩은 한 번에
     24개까지만 보여 준 뒤 '더 보기'로 늘립니다. */
  var timerPick = { q: "", group: null, limit: 24 };


  /* ---------- 티키피디아 찻집: 찻집 알바 라떼 ----------
     타이머에 들어오면 라떼가 맞이하고, 우리기 시작하면 기다림 문구,
     다 우리면 알람과 함께 위로 문구(여러 개 중 무작위)로 페이드 전환합니다. */
  var LATTE = {"ko":["티키피디아 찻집","찻집 알바 라떼","어서오세요. 오늘은 어떤 차를 우려드릴까요?","맛있게 우려드릴게요. 잠시만 기다려 주세요.","고마워요",["오늘 하루도 수고했어요. 이 한 잔만큼은 천천히 쉬어요.","찻잔이 따뜻해지는 동안, 마음도 조금 놓아도 돼요.","잘 우려낸 차처럼, 오늘의 일도 천천히 가라앉을 거예요.","잠깐 멈춰도 괜찮아요. 차는 여기서 기다리고 있어요.","한 모금씩 마시다 보면, 어깨의 힘도 조금 풀릴 거예요."]],"en":["Teakipedia Tea House","Latte, tea-house helper","Welcome in. Which tea shall I brew for you today?","I'll brew it nicely. Please wait a moment.","Thank you",["You've worked hard today. Take your time and rest with this cup.","While your cup warms up, you can let your mind relax a little too.","Like a well-brewed tea, today's worries will slowly settle.","It's okay to pause for a moment. Your tea is waiting here for you.","Sip by sip, the tension in your shoulders will ease a little."]],"zh-CN":["Teakipedia 茶馆","茶馆帮手拿铁","欢迎光临。今天想让我为您泡什么茶？","我会好好为您泡的。请稍等一下。","谢谢",["今天也辛苦了。至少喝这一杯的时候，慢慢休息吧。","茶杯变暖的时候，心也可以稍微放松一下。","像泡好的茶一样，今天的事情也会慢慢沉淀下来。","停一会儿也没关系。茶在这里等着您。","一口一口喝下去，肩膀的紧张也会慢慢松开。"]],"zh-TW":["Teakipedia 茶館","茶館幫手拿鐵","歡迎光臨。今天想讓我為您泡什麼茶？","我會好好為您泡的。請稍等一下。","謝謝",["今天也辛苦了。至少喝這一杯的時候，慢慢休息吧。","茶杯變暖的時候，心也可以稍微放鬆一下。","像泡好的茶一樣，今天的事情也會慢慢沉澱下來。","停一會兒也沒關係。茶在這裡等著您。","一口一口喝下去，肩膀的緊張也會慢慢鬆開。"]],"ja":["ティキペディア茶屋","茶屋のアルバイト、ラテ","いらっしゃいませ。今日はどのお茶をお淹れしましょうか？","おいしくお淹れします。少しお待ちください。","ありがとう",["今日もお疲れさまでした。この一杯の間だけでも、ゆっくり休んでください。","茶碗が温まる間、心も少し緩めて大丈夫です。","よく淹れたお茶のように、今日のこともゆっくり落ち着いていきます。","少し止まっても大丈夫です。お茶はここで待っています。","一口ずつ飲むうちに、肩の力も少し抜けていきます。"]],"yue":["Teakipedia 茶館","茶館幫手拿鐵","歡迎光臨。今日想我幫你沖咩茶？","我會好好幫你沖。等一陣啦。","多謝",["今日都辛苦晒。至少飲呢一杯嗰陣，慢慢休息啦。","茶杯暖起嚟嗰陣，心都可以放鬆少少。","好似沖好嘅茶咁，今日嘅事都會慢慢沉澱落嚟。","停一陣都唔緊要。茶喺度等緊你。","一啖一啖飲落去，膊頭嘅繃緊都會慢慢鬆開。"]],"hi":["टीकीपीडिया चायघर","चायघर की सहायिका लाटे","स्वागत है। आज मैं आपके लिए कौन-सी चाय बनाऊँ?","मैं अच्छी तरह बनाऊँगी। कृपया थोड़ा इंतज़ार करें।","धन्यवाद",["आज भी आपने बहुत मेहनत की। कम से कम इस कप के साथ धीरे-धीरे आराम करें।","जब तक कप गर्म होता है, आप मन को भी थोड़ा ढीला छोड़ सकते हैं।","अच्छी बनी चाय की तरह, आज की बातें भी धीरे-धीरे बैठ जाएँगी।","थोड़ी देर रुकना ठीक है। चाय यहाँ आपका इंतज़ार कर रही है।","घूँट-घूँट पीते हुए कंधों का तनाव भी थोड़ा कम होगा।"]],"si":["ටීකිපීඩියා තේ නිවස","තේ නිවසේ සහායිකා ලාටේ","සාදරයෙන් පිළිගනිමු. අද මම ඔබට කුමන තේ එකක් සාදන්නද?","මම හොඳින් සාදන්නම්. කරුණාකර මොහොතක් රැඳී සිටින්න.","ස්තූතියි",["අදත් ඔබ බොහෝ වෙහෙස වුණා. අවම වශයෙන් මේ කෝප්පය සමඟ සෙමින් විවේක ගන්න.","කෝප්පය උණුසුම් වන අතරතුර, සිතත් ටිකක් ලිහිල් කරන්න පුළුවන්.","හොඳින් සාදාගත් තේ එකක් මෙන්, අද දවසේ දේවලුත් සෙමින් පහව යනු ඇත.","මොහොතක් නැවතුණත් කමක් නැහැ. තේ එක මෙහි ඔබ එනතුරු බලා සිටිනවා.","උගුරෙන් උගුර බොන විට, උරහිස්වල ආතතියත් ටිකක් අඩු වේවි."]],"vi":["Quán trà Teakipedia","Latte, phụ quán trà","Chào mừng bạn. Hôm nay tôi pha trà gì cho bạn?","Tôi sẽ pha thật ngon. Xin chờ một chút.","Cảm ơn bạn",["Hôm nay bạn cũng đã vất vả rồi. Ít nhất với tách này, hãy nghỉ ngơi thật chậm rãi.","Trong lúc tách trà ấm lên, bạn cũng có thể thả lỏng tâm trí một chút.","Như tách trà pha ngon, những việc hôm nay rồi cũng sẽ lắng xuống từ từ.","Dừng lại một lúc cũng không sao. Trà đang chờ bạn ở đây.","Từng ngụm một, căng thẳng trên vai cũng sẽ dịu đi đôi chút."]],"th":["ร้านชา Teakipedia","ลาเต้ ผู้ช่วยร้านชา","ยินดีต้อนรับ วันนี้ให้ฉันชงชาอะไรให้ดีคะ?","ฉันจะชงให้อร่อย ๆ รอสักครู่นะคะ","ขอบคุณค่ะ",["วันนี้ก็เหนื่อยมาทั้งวันแล้ว อย่างน้อยกับถ้วยนี้ พักช้า ๆ นะคะ","ระหว่างที่ถ้วยชาอุ่นขึ้น ปล่อยใจให้ผ่อนคลายลงบ้างก็ได้นะคะ","เหมือนชาที่ชงดี ๆ เรื่องของวันนี้ก็จะค่อย ๆ สงบลงค่ะ","หยุดพักสักครู่ก็ไม่เป็นไรค่ะ ชารออยู่ตรงนี้ค่ะ","จิบไปทีละนิด ความตึงที่ไหล่ก็จะคลายลงบ้างค่ะ"]],"my":["Teakipedia လက်ဖက်ရည်ဆိုင်","လက်ဖက်ရည်ဆိုင် အကူ လာတေး","ကြိုဆိုပါတယ်။ ဒီနေ့ ဘယ်လက်ဖက်ရည်ကို ဖျော်ပေးရမလဲ?","ကောင်းကောင်း ဖျော်ပေးပါမယ်။ ခဏစောင့်ပါ။","ကျေးဇူးတင်ပါတယ်",["ဒီနေ့လည်း ပင်ပန်းခဲ့ပါတယ်။ အနည်းဆုံး ဒီတစ်ခွက်နဲ့တော့ ဖြည်းဖြည်းအနားယူပါ။","ခွက်နွေးလာချိန်မှာ စိတ်ကိုလည်း နည်းနည်းလျှော့ထားလို့ ရပါတယ်။","ကောင်းကောင်းဖျော်ထားတဲ့ လက်ဖက်ရည်လိုပဲ ဒီနေ့အကြောင်းတွေလည်း ဖြည်းဖြည်းငြိမ်သက်သွားပါလိမ့်မယ်။","ခဏရပ်နေလည်း အဆင်ပြေပါတယ်။ လက်ဖက်ရည်က ဒီမှာ စောင့်နေပါတယ်။","တစ်ငုံချင်း သောက်သွားရင်း ပခုံးပေါ်က တင်းအားလည်း နည်းနည်းလျော့သွားပါလိမ့်မယ်။"]],"km":["ហាងតែ Teakipedia","ឡាតេ អ្នកជួយហាងតែ","សូមស្វាគមន៍។ ថ្ងៃនេះខ្ញុំឆុងតែអ្វីជូនអ្នក?","ខ្ញុំនឹងឆុងឱ្យឆ្ងាញ់។ សូមរង់ចាំបន្តិច។","អរគុណ",["ថ្ងៃនេះអ្នកក៏នឿយហត់ច្រើនដែរ។ យ៉ាងហោចណាស់ជាមួយពែងនេះ សូមសម្រាកយឺតៗ។","ខណៈពែងតែឡើងក្តៅ អ្នកក៏អាចបន្ធូរចិត្តបន្តិចបានដែរ។","ដូចតែដែលឆុងបានល្អ រឿងថ្ងៃនេះក៏នឹងស្ងប់ចុះយឺតៗដែរ។","ឈប់បន្តិចក៏មិនអីដែរ។ តែកំពុងរង់ចាំអ្នកនៅទីនេះ។","ផឹកមួយក្អឹកម្តងៗ ភាពតានតឹងនៅស្មាក៏នឹងធូរស្រាលបន្តិចដែរ។"]],"ind":["Kedai Teh Teakipedia","Latte, pembantu kedai teh","Selamat datang. Teh apa yang akan saya seduh untuk Anda hari ini?","Saya akan menyeduhnya dengan baik. Mohon tunggu sebentar.","Terima kasih",["Anda sudah bekerja keras hari ini. Setidaknya dengan cangkir ini, beristirahatlah perlahan.","Selagi cangkir menghangat, Anda juga boleh melepaskan pikiran sedikit.","Seperti teh yang diseduh dengan baik, urusan hari ini juga akan perlahan mengendap.","Tidak apa-apa berhenti sebentar. Tehnya menunggu Anda di sini.","Seteguk demi seteguk, ketegangan di bahu Anda juga akan sedikit mereda."]],"ms":["Kedai Teh Teakipedia","Latte, pembantu kedai teh","Selamat datang. Teh apa yang patut saya bancuh untuk anda hari ini?","Saya akan bancuh dengan baik. Sila tunggu sebentar.","Terima kasih",["Anda telah bekerja keras hari ini. Sekurang-kurangnya dengan cawan ini, berehatlah perlahan-lahan.","Sementara cawan menjadi panas, anda juga boleh melepaskan fikiran sedikit.","Seperti teh yang dibancuh dengan baik, urusan hari ini juga akan perlahan-lahan reda.","Tidak mengapa berhenti seketika. Teh sedang menunggu anda di sini.","Seteguk demi seteguk, ketegangan di bahu anda juga akan sedikit reda."]],"tl":["Bahay-tsaa ng Teakipedia","Latte, katulong sa bahay-tsaa","Maligayang pagdating. Anong tsaa ang ititimpla ko para sa iyo ngayon?","Titimplahin ko nang mabuti. Maghintay lang sandali.","Salamat",["Pagod ka na ngayong araw. Kahit sa tasang ito, magpahinga ka nang dahan-dahan.","Habang umiinit ang tasa, maaari mo ring pakawalan nang kaunti ang isip mo.","Tulad ng tsaa na maayos ang timpla, ang mga bagay ngayon ay dahan-dahan ding huhupa.","Ayos lang huminto sandali. Naghihintay dito ang tsaa para sa iyo.","Sa bawat higop, ang tensyon sa iyong balikat ay bahagyang luluwag."]],"bn":["টিকিপিডিয়া চা-ঘর","চা-ঘরের সহায়িকা লাটে","স্বাগতম। আজ আমি আপনার জন্য কোন চা বানাব?","আমি ভালো করে বানাব। একটু অপেক্ষা করুন।","ধন্যবাদ",["আজও অনেক পরিশ্রম করেছেন। অন্তত এই কাপটার সঙ্গে ধীরে ধীরে বিশ্রাম নিন।","কাপটা গরম হওয়ার ফাঁকে মনটাকেও একটু ছেড়ে দিতে পারেন।","ভালো করে বানানো চায়ের মতো, আজকের ব্যাপারগুলোও ধীরে ধীরে থিতিয়ে যাবে।","একটু থামলেও সমস্যা নেই। চা এখানে আপনার জন্য অপেক্ষা করছে।","চুমুকের পর চুমুক দিতে দিতে কাঁধের টানও একটু কমবে।"]],"ar":["بيت شاي تيكيبيديا","لاتيه، مساعدة بيت الشاي","أهلاً وسهلاً. ما الشاي الذي أحضّره لك اليوم؟","سأحضّره جيداً. انتظر قليلاً من فضلك.","شكراً لك",["لقد تعبت اليوم أيضًا. على الأقل مع هذا الكوب، استرح ببطء.","بينما يسخن الكوب، يمكنك أيضًا أن تريح ذهنك قليلًا.","مثل شاي مُحضّر جيدًا، ستستقر أمور اليوم ببطء أيضًا.","لا بأس أن تتوقف لحظة. الشاي ينتظرك هنا.","رشفة بعد رشفة، سيخف التوتر في كتفيك قليلًا أيضًا."]],"he":["בית התה של טיקיפדיה","לאטה, עוזרת בבית התה","ברוכים הבאים. איזה תה אכין לכם היום?","אכין אותו היטב. חכו רגע בבקשה.","תודה",["היה יום ארוך של עבודה. עם הכוס הזאת, אפשר לנוח לאט.","בזמן שכוס התה מתחממת, אפשר גם להרפות קצת מהלב.","כמו תה שנחלט היטב, גם ענייני היום ישקעו לאט.","מותר לעצור לרגע. התה מחכה כאן.","לגימה אחר לגימה, גם המתח בכתפיים יתרכך קצת."]],"tur":["Teakipedia Çay Evi","Latte, çay evi yardımcısı","Hoş geldiniz. Bugün size hangi çayı demleyeyim?","Güzelce demleyeceğim. Lütfen biraz bekleyin.","Teşekkür ederim",["Bugün de çok çalıştınız. En azından bu fincan boyunca yavaşça dinlenin.","Fincan ısınırken, zihninizi de biraz bırakabilirsiniz.","İyi demlenmiş bir çay gibi, bugünün işleri de yavaşça yatışacak.","Bir an durmak sorun değil. Çay burada sizi bekliyor.","Yudum yudum içtikçe, omuzlarınızdaki gerginlik de biraz gevşeyecek."]],"mn":["Teakipedia цайны газар","Цайны газрын туслах Латте","Тавтай морил. Өнөөдөр танд ямар цай чанах вэ?","Сайн чанаж өгнө. Түр хүлээнэ үү.","Баярлалаа",["Өнөөдөр ч бас их зүтгэлээ. Ядаж энэ нэг аяганы турш аажмаар амарна уу.","Цайны аяга дулаарах зуур сэтгэлээ ч бага зэрэг тавьж болно.","Сайн хандалсан цай шиг өнөөдрийн ажил ч аажмаар намжих болно.","Түр зогссон ч зүгээр. Цай энд хүлээж байна.","Балга балгаар уух тусам мөрний чангарал ч бага зэрэг сулрах болно."]],"sw":["Nyumba ya Chai ya Teakipedia","Latte, msaidizi wa nyumba ya chai","Karibu. Nikupikie chai gani leo?","Nitaitengeneza vizuri. Tafadhali subiri kidogo.","Asante",["Umefanya kazi kwa bidii leo pia. Kwa kikombe hiki angalau, pumzika polepole.","Wakati kikombe cha chai kinapopata joto, unaweza pia kuachilia moyo wako kidogo.","Kama chai iliyotiwa vizuri, mambo ya leo pia yatatulia polepole.","Ni sawa kusimama kwa muda. Chai inakusubiri hapa.","Unapokunywa funda baada ya funda, mvutano mabegani mwako pia utalegea kidogo."]],"fr":["Maison de thé Teakipedia","Latte, aide de la maison de thé","Bienvenue. Quel thé vais-je vous préparer aujourd'hui ?","Je vais bien le préparer. Attendez un instant, s'il vous plaît.","Merci",["Vous avez bien travaillé aujourd'hui aussi. Le temps de cette tasse, reposez-vous lentement.","Pendant que la tasse se réchauffe, vous pouvez aussi relâcher un peu votre esprit.","Comme un thé bien infusé, les affaires du jour finiront aussi par se déposer doucement.","C'est normal de s'arrêter un instant. Le thé vous attend ici.","Gorgée après gorgée, la tension dans vos épaules se relâchera aussi un peu."]],"es":["Casa de té Teakipedia","Latte, ayudante de la casa de té","Bienvenido. ¿Qué té le preparo hoy?","Lo prepararé bien. Espere un momento, por favor.","Gracias",["Hoy también has trabajado mucho. Al menos con esta taza, descansa despacio.","Mientras la taza se calienta, también puedes soltar un poco la mente.","Como un té bien infusionado, los asuntos de hoy también se asentarán poco a poco.","Está bien detenerse un momento. El té te espera aquí.","Sorbo a sorbo, también se aflojará un poco la tensión de tus hombros."]],"pt":["Casa de chá Teakipedia","Latte, ajudante da casa de chá","Bem-vindo. Que chá vou preparar para você hoje?","Vou prepará-lo bem. Aguarde um momento, por favor.","Obrigado",["Você trabalhou muito hoje também. Pelo menos com esta xícara, descanse devagar.","Enquanto a xícara esquenta, você também pode relaxar um pouco a mente.","Como um chá bem infundido, as coisas de hoje também vão se acalmar aos poucos.","Tudo bem parar por um momento. O chá está esperando por você aqui.","Gole a gole, a tensão nos seus ombros também vai relaxar um pouco."]],"ru":["Чайный дом Teakipedia","Латте, помощница чайного дома","Добро пожаловать. Какой чай заварить вам сегодня?","Я заварю его хорошо. Подождите немного, пожалуйста.","Спасибо",["Сегодня вы тоже хорошо поработали. Хотя бы с этой чашкой отдохните не спеша.","Пока чашка согревается, можно немного отпустить и мысли.","Как хорошо заваренный чай, дела сегодняшнего дня тоже постепенно улягутся.","Ничего страшного, если остановиться на минуту. Чай ждёт вас здесь.","Глоток за глотком напряжение в плечах тоже немного ослабнет."]],"it":["Casa da tè Teakipedia","Latte, aiutante della casa da tè","Benvenuto. Quale tè le preparo oggi?","Lo preparerò bene. Aspetti un momento, per favore.","Grazie",["Anche oggi hai lavorato tanto. Almeno con questa tazza, riposati con calma.","Mentre la tazza si scalda, puoi anche lasciare andare un po' la mente.","Come un tè ben infuso, anche le cose di oggi si depositeranno lentamente.","Va bene fermarsi un momento. Il tè ti aspetta qui.","Sorso dopo sorso, anche la tensione nelle spalle si allenterà un po'."]],"de":["Teakipedia Teehaus","Latte, Teehaus-Hilfe","Willkommen. Welchen Tee soll ich Ihnen heute zubereiten?","Ich bereite ihn gut zu. Bitte warten Sie einen Moment.","Danke",["Auch heute haben Sie viel geleistet. Gönnen Sie sich bei dieser Tasse eine langsame Pause.","Während die Tasse warm wird, dürfen Sie auch den Kopf ein wenig loslassen.","Wie gut aufgebrühter Tee werden sich auch die Dinge des Tages langsam setzen.","Es ist in Ordnung, kurz anzuhalten. Der Tee wartet hier auf Sie.","Schluck für Schluck wird sich auch die Anspannung in Ihren Schultern ein wenig lösen."]],"nl":["Teakipedia Theehuis","Latte, hulp in het theehuis","Welkom. Welke thee zal ik vandaag voor u zetten?","Ik zet hem goed. Wacht even, alstublieft.","Dank u",["Ook vandaag heb je hard gewerkt. Rust bij dit kopje tenminste langzaam uit.","Terwijl het kopje warm wordt, mag je ook je hoofd een beetje loslaten.","Net als goed gezette thee zullen de dingen van vandaag ook langzaam tot rust komen.","Het is oké om even stil te staan. De thee wacht hier op je.","Slokje voor slokje zal ook de spanning in je schouders een beetje loslaten."]],"pl":["Herbaciarnia Teakipedia","Latte, pomocnica herbaciarni","Witamy. Jaką herbatę mam dziś dla Ciebie zaparzyć?","Zaparzę ją dobrze. Poczekaj chwilę, proszę.","Dziękuję",["Dzisiejszy dzień też był pracowity. Przynajmniej przy tej filiżance odpocznij powoli.","Gdy filiżanka się ogrzewa, możesz też trochę odpuścić w głowie.","Jak dobrze zaparzona herbata, sprawy dzisiejszego dnia też powoli się ułożą.","Można się na chwilę zatrzymać. Herbata czeka tu na ciebie.","Łyk po łyku napięcie w ramionach też trochę się rozluźni."]],"sv":["Teakipedia tehus","Latte, tehushjälp","Välkommen. Vilket te ska jag brygga åt dig i dag?","Jag brygger det ordentligt. Vänta en stund, tack.","Tack",["Du har arbetat hårt även idag. Vila långsamt, åtminstone med den här koppen.","Medan koppen blir varm får du också släppa tankarna lite.","Precis som välbryggt te kommer dagens saker också att lägga sig långsamt.","Det är okej att stanna upp en stund. Teet väntar här på dig.","Klunk för klunk kommer spänningen i axlarna också att släppa lite."]],"da":["Teakipedia tehus","Latte, tehushjælper","Velkommen. Hvilken te skal jeg brygge til dig i dag?","Jeg brygger den godt. Vent et øjeblik, tak.","Tak",["Du har også arbejdet hårdt i dag. Hvil dig langsomt, i det mindste med denne kop.","Mens koppen bliver varm, må du også give slip på tankerne lidt.","Ligesom velbrygget te vil dagens ting også falde til ro langsomt.","Det er okay at stoppe et øjeblik. Teen venter på dig her.","Slurk for slurk vil spændingen i skuldrene også løsne sig lidt."]],"fi":["Teakipedian teehuone","Latte, teehuoneen apulainen","Tervetuloa. Minkä teen haudutan sinulle tänään?","Haudutan sen hyvin. Odota hetki, kiitos.","Kiitos",["Olet tehnyt kovasti töitä tänäänkin. Lepää hitaasti, ainakin tämän kupin äärellä.","Kupin lämmetessä voit myös päästää mielestäsi hieman irti.","Kuten hyvin haudutettu tee, myös tämän päivän asiat asettuvat hitaasti.","On ihan ok pysähtyä hetkeksi. Tee odottaa sinua täällä.","Kulaus kulaukselta myös hartioiden jännitys hellittää hieman."]]};
  var LATTE_GREET = {"ko": ["안녕하세요. 티키피디아 알바생 라떼입니다. 어떤 차를 드시고 싶으세요?", "안녕하세요. 티키피디아 알바생 라떼입니다. 어떤 차를 드시고 싶으세요?", "안녕하세요. 티키피디아 알바생 라떼입니다. 어떤 차를 드시고 싶으세요?", "안녕하세요. 티키피디아 알바생 라떼입니다. 밤에는 카페인이 아예 없는 차를 추천합니다."], "en": ["Hello. I'm Latte, the Teakipedia tea-house helper. Which tea would you like?", "Hello. I'm Latte, the Teakipedia tea-house helper. Which tea would you like?", "Hello. I'm Latte, the Teakipedia tea-house helper. Which tea would you like?", "Hello. I'm Latte, the Teakipedia tea-house helper. At night, I recommend a completely caffeine-free tea."], "zh-CN": ["您好。我是 Teakipedia 的茶馆帮手拿铁。您想喝什么茶？", "您好。我是 Teakipedia 的茶馆帮手拿铁。您想喝什么茶？", "您好。我是 Teakipedia 的茶馆帮手拿铁。您想喝什么茶？", "您好。我是 Teakipedia 的茶馆帮手拿铁。夜里我推荐完全不含咖啡因的茶。"], "zh-TW": ["您好。我是 Teakipedia 的茶館幫手拿鐵。您想喝什麼茶？", "您好。我是 Teakipedia 的茶館幫手拿鐵。您想喝什麼茶？", "您好。我是 Teakipedia 的茶館幫手拿鐵。您想喝什麼茶？", "您好。我是 Teakipedia 的茶館幫手拿鐵。夜裡我推薦完全不含咖啡因的茶。"], "ja": ["こんにちは。ティキペディア茶屋のアルバイト、ラテです。どのお茶をお飲みになりたいですか？", "こんにちは。ティキペディア茶屋のアルバイト、ラテです。どのお茶をお飲みになりたいですか？", "こんにちは。ティキペディア茶屋のアルバイト、ラテです。どのお茶をお飲みになりたいですか？", "こんにちは。ティキペディア茶屋のアルバイト、ラテです。夜はカフェインがまったくないお茶をおすすめします。"], "yue": ["你好。我係 Teakipedia 茶館幫手拿鐵。你想飲咩茶？", "你好。我係 Teakipedia 茶館幫手拿鐵。你想飲咩茶？", "你好。我係 Teakipedia 茶館幫手拿鐵。你想飲咩茶？", "你好。我係 Teakipedia 茶館幫手拿鐵。夜晚我推薦完全冇咖啡因嘅茶。"], "hi": ["नमस्ते। मैं टीकीपीडिया चायघर की सहायिका लाटे हूँ। आप कौन-सी चाय पीना चाहेंगे?", "नमस्ते। मैं टीकीपीडिया चायघर की सहायिका लाटे हूँ। आप कौन-सी चाय पीना चाहेंगे?", "नमस्ते। मैं टीकीपीडिया चायघर की सहायिका लाटे हूँ। आप कौन-सी चाय पीना चाहेंगे?", "नमस्ते। मैं टीकीपीडिया चायघर की सहायिका लाटे हूँ। रात में मैं बिल्कुल कैफीन-रहित चाय की सलाह देती हूँ।"], "si": ["ආයුබෝවන්. මම ටීකිපීඩියා තේ නිවසේ සහායිකා ලාටේ. ඔබට කුමන තේ එකක් බොන්න ඕනෑද?", "ආයුබෝවන්. මම ටීකිපීඩියා තේ නිවසේ සහායිකා ලාටේ. ඔබට කුමන තේ එකක් බොන්න ඕනෑද?", "ආයුබෝවන්. මම ටීකිපීඩියා තේ නිවසේ සහායිකා ලාටේ. ඔබට කුමන තේ එකක් බොන්න ඕනෑද?", "ආයුබෝවන්. මම ටීකිපීඩියා තේ නිවසේ සහායිකා ලාටේ. රාත්‍රියට මම සම්පූර්ණයෙන්ම කැෆේන් නැති තේ එකක් නිර්දේශ කරමි."], "vi": ["Xin chào. Tôi là Latte, phụ quán trà Teakipedia. Bạn muốn uống trà gì?", "Xin chào. Tôi là Latte, phụ quán trà Teakipedia. Bạn muốn uống trà gì?", "Xin chào. Tôi là Latte, phụ quán trà Teakipedia. Bạn muốn uống trà gì?", "Xin chào. Tôi là Latte, phụ quán trà Teakipedia. Buổi tối, tôi gợi ý trà hoàn toàn không có caffeine."], "th": ["สวัสดีค่ะ ฉันคือลาเต้ ผู้ช่วยร้านชา Teakipedia ค่ะ อยากดื่มชาอะไรคะ?", "สวัสดีค่ะ ฉันคือลาเต้ ผู้ช่วยร้านชา Teakipedia ค่ะ อยากดื่มชาอะไรคะ?", "สวัสดีค่ะ ฉันคือลาเต้ ผู้ช่วยร้านชา Teakipedia ค่ะ อยากดื่มชาอะไรคะ?", "สวัสดีค่ะ ฉันคือลาเต้ ผู้ช่วยร้านชา Teakipedia ค่ะ ตอนกลางคืนฉันแนะนำชาที่ไม่มีคาเฟอีนเลยค่ะ"], "my": ["မင်္ဂလာပါ။ ကျွန်မက Teakipedia လက်ဖက်ရည်ဆိုင် အကူ လာတေးပါ။ ဘယ်လက်ဖက်ရည်ကို သောက်ချင်ပါသလဲ?", "မင်္ဂလာပါ။ ကျွန်မက Teakipedia လက်ဖက်ရည်ဆိုင် အကူ လာတေးပါ။ ဘယ်လက်ဖက်ရည်ကို သောက်ချင်ပါသလဲ?", "မင်္ဂလာပါ။ ကျွန်မက Teakipedia လက်ဖက်ရည်ဆိုင် အကူ လာတေးပါ။ ဘယ်လက်ဖက်ရည်ကို သောက်ချင်ပါသလဲ?", "မင်္ဂလာပါ။ ကျွန်မက Teakipedia လက်ဖက်ရည်ဆိုင် အကူ လာတေးပါ။ ညဘက်မှာ ကဖိန်းလုံးဝမပါတဲ့ လက်ဖက်ရည်ကို အကြံပြုပါတယ်။"], "km": ["សួស្តី។ ខ្ញុំគឺឡាតេ អ្នកជួយហាងតែ Teakipedia។ អ្នកចង់ផឹកតែអ្វី?", "សួស្តី។ ខ្ញុំគឺឡាតេ អ្នកជួយហាងតែ Teakipedia។ អ្នកចង់ផឹកតែអ្វី?", "សួស្តី។ ខ្ញុំគឺឡាតេ អ្នកជួយហាងតែ Teakipedia។ អ្នកចង់ផឹកតែអ្វី?", "សួស្តី។ ខ្ញុំគឺឡាតេ អ្នកជួយហាងតែ Teakipedia។ ពេលយប់ ខ្ញុំសូមណែនាំតែដែលគ្មានកាហ្វេអ៊ីនទាល់តែសោះ។"], "ind": ["Halo. Saya Latte, pembantu kedai teh Teakipedia. Anda ingin minum teh apa?", "Halo. Saya Latte, pembantu kedai teh Teakipedia. Anda ingin minum teh apa?", "Halo. Saya Latte, pembantu kedai teh Teakipedia. Anda ingin minum teh apa?", "Halo. Saya Latte, pembantu kedai teh Teakipedia. Pada malam hari, saya merekomendasikan teh yang sama sekali tanpa kafein."], "ms": ["Helo. Saya Latte, pembantu kedai teh Teakipedia. Anda ingin minum teh apa?", "Helo. Saya Latte, pembantu kedai teh Teakipedia. Anda ingin minum teh apa?", "Helo. Saya Latte, pembantu kedai teh Teakipedia. Anda ingin minum teh apa?", "Helo. Saya Latte, pembantu kedai teh Teakipedia. Pada waktu malam, saya mengesyorkan teh yang langsung tiada kafein."], "tl": ["Kumusta. Ako si Latte, katulong sa bahay-tsaa ng Teakipedia. Anong tsaa ang gusto mong inumin?", "Kumusta. Ako si Latte, katulong sa bahay-tsaa ng Teakipedia. Anong tsaa ang gusto mong inumin?", "Kumusta. Ako si Latte, katulong sa bahay-tsaa ng Teakipedia. Anong tsaa ang gusto mong inumin?", "Kumusta. Ako si Latte, katulong sa bahay-tsaa ng Teakipedia. Sa gabi, inirerekomenda ko ang tsaang walang caffeine talaga."], "bn": ["নমস্কার। আমি টিকিপিডিয়া চা-ঘরের সহায়িকা লাটে। আপনি কোন চা খেতে চান?", "নমস্কার। আমি টিকিপিডিয়া চা-ঘরের সহায়িকা লাটে। আপনি কোন চা খেতে চান?", "নমস্কার। আমি টিকিপিডিয়া চা-ঘরের সহায়িকা লাটে। আপনি কোন চা খেতে চান?", "নমস্কার। আমি টিকিপিডিয়া চা-ঘরের সহায়িকা লাটে। রাতে আমি একেবারে ক্যাফেইনহীন চা সুপারিশ করি।"], "ar": ["مرحباً. أنا لاتيه، مساعدة بيت شاي تيكيبيديا. ما الشاي الذي تودّ شربه؟", "مرحباً. أنا لاتيه، مساعدة بيت شاي تيكيبيديا. ما الشاي الذي تودّ شربه؟", "مرحباً. أنا لاتيه، مساعدة بيت شاي تيكيبيديا. ما الشاي الذي تودّ شربه؟", "مرحباً. أنا لاتيه، مساعدة بيت شاي تيكيبيديا. في الليل أنصح بشاي خالٍ تماماً من الكافيين."], "he": ["שלום. אני לאטה, עוזרת בבית התה של טיקיפדיה. איזה תה תרצו לשתות?", "שלום. אני לאטה, עוזרת בבית התה של טיקיפדיה. איזה תה תרצו לשתות?", "שלום. אני לאטה, עוזרת בבית התה של טיקיפדיה. איזה תה תרצו לשתות?", "שלום. אני לאטה, עוזרת בבית התה של טיקיפדיה. בלילה אני ממליצה על תה ללא קפאין כלל."], "tur": ["Merhaba. Ben Latte, Teakipedia çay evi yardımcısıyım. Hangi çayı içmek istersiniz?", "Merhaba. Ben Latte, Teakipedia çay evi yardımcısıyım. Hangi çayı içmek istersiniz?", "Merhaba. Ben Latte, Teakipedia çay evi yardımcısıyım. Hangi çayı içmek istersiniz?", "Merhaba. Ben Latte, Teakipedia çay evi yardımcısıyım. Gece tamamen kafeinsiz bir çay öneririm."], "mn": ["Сайн байна уу. Би Teakipedia цайны газрын туслах Латте байна. Та ямар цай уухыг хүсэж байна вэ?", "Сайн байна уу. Би Teakipedia цайны газрын туслах Латте байна. Та ямар цай уухыг хүсэж байна вэ?", "Сайн байна уу. Би Teakipedia цайны газрын туслах Латте байна. Та ямар цай уухыг хүсэж байна вэ?", "Сайн байна уу. Би Teakipedia цайны газрын туслах Латте байна. Орой би кофеин огт байхгүй цай санал болгоно."], "sw": ["Habari. Mimi ni Latte, msaidizi wa nyumba ya chai ya Teakipedia. Ungependa kunywa chai gani?", "Habari. Mimi ni Latte, msaidizi wa nyumba ya chai ya Teakipedia. Ungependa kunywa chai gani?", "Habari. Mimi ni Latte, msaidizi wa nyumba ya chai ya Teakipedia. Ungependa kunywa chai gani?", "Habari. Mimi ni Latte, msaidizi wa nyumba ya chai ya Teakipedia. Usiku napendekeza chai isiyo na kafeini kabisa."], "fr": ["Bonjour. Je suis Latte, aide de la maison de thé Teakipedia. Quel thé souhaitez-vous boire ?", "Bonjour. Je suis Latte, aide de la maison de thé Teakipedia. Quel thé souhaitez-vous boire ?", "Bonjour. Je suis Latte, aide de la maison de thé Teakipedia. Quel thé souhaitez-vous boire ?", "Bonjour. Je suis Latte, aide de la maison de thé Teakipedia. Le soir, je recommande un thé totalement sans caféine."], "es": ["Hola. Soy Latte, ayudante de la casa de té Teakipedia. ¿Qué té le gustaría tomar?", "Hola. Soy Latte, ayudante de la casa de té Teakipedia. ¿Qué té le gustaría tomar?", "Hola. Soy Latte, ayudante de la casa de té Teakipedia. ¿Qué té le gustaría tomar?", "Hola. Soy Latte, ayudante de la casa de té Teakipedia. Por la noche recomiendo un té totalmente sin cafeína."], "pt": ["Olá. Sou Latte, ajudante da casa de chá Teakipedia. Que chá você gostaria de beber?", "Olá. Sou Latte, ajudante da casa de chá Teakipedia. Que chá você gostaria de beber?", "Olá. Sou Latte, ajudante da casa de chá Teakipedia. Que chá você gostaria de beber?", "Olá. Sou Latte, ajudante da casa de chá Teakipedia. À noite, recomendo um chá totalmente sem cafeína."], "ru": ["Здравствуйте. Я Латте, помощница чайного дома Teakipedia. Какой чай вы хотели бы выпить?", "Здравствуйте. Я Латте, помощница чайного дома Teakipedia. Какой чай вы хотели бы выпить?", "Здравствуйте. Я Латте, помощница чайного дома Teakipedia. Какой чай вы хотели бы выпить?", "Здравствуйте. Я Латте, помощница чайного дома Teakipedia. Вечером я рекомендую чай совсем без кофеина."], "it": ["Ciao. Sono Latte, aiutante della casa da tè Teakipedia. Quale tè desidera bere?", "Ciao. Sono Latte, aiutante della casa da tè Teakipedia. Quale tè desidera bere?", "Ciao. Sono Latte, aiutante della casa da tè Teakipedia. Quale tè desidera bere?", "Ciao. Sono Latte, aiutante della casa da tè Teakipedia. Di sera consiglio un tè totalmente senza caffeina."], "de": ["Hallo. Ich bin Latte, die Teehaus-Hilfe von Teakipedia. Welchen Tee möchten Sie trinken?", "Hallo. Ich bin Latte, die Teehaus-Hilfe von Teakipedia. Welchen Tee möchten Sie trinken?", "Hallo. Ich bin Latte, die Teehaus-Hilfe von Teakipedia. Welchen Tee möchten Sie trinken?", "Hallo. Ich bin Latte, die Teehaus-Hilfe von Teakipedia. Abends empfehle ich einen Tee ganz ohne Koffein."], "nl": ["Hallo. Ik ben Latte, hulp in het Teakipedia-theehuis. Welke thee wilt u drinken?", "Hallo. Ik ben Latte, hulp in het Teakipedia-theehuis. Welke thee wilt u drinken?", "Hallo. Ik ben Latte, hulp in het Teakipedia-theehuis. Welke thee wilt u drinken?", "Hallo. Ik ben Latte, hulp in het Teakipedia-theehuis. 's Avonds raad ik thee aan die helemaal geen cafeïne bevat."], "pl": ["Cześć. Jestem Latte, pomocnicą herbaciarni Teakipedia. Jaką herbatę chcesz wypić?", "Cześć. Jestem Latte, pomocnicą herbaciarni Teakipedia. Jaką herbatę chcesz wypić?", "Cześć. Jestem Latte, pomocnicą herbaciarni Teakipedia. Jaką herbatę chcesz wypić?", "Cześć. Jestem Latte, pomocnicą herbaciarni Teakipedia. Wieczorem polecam herbatę całkowicie bez kofeiny."], "sv": ["Hej. Jag är Latte, tehushjälp på Teakipedia. Vilket te vill du dricka?", "Hej. Jag är Latte, tehushjälp på Teakipedia. Vilket te vill du dricka?", "Hej. Jag är Latte, tehushjälp på Teakipedia. Vilket te vill du dricka?", "Hej. Jag är Latte, tehushjälp på Teakipedia. På kvällen rekommenderar jag te helt utan koffein."], "da": ["Hej. Jeg er Latte, tehushjælper hos Teakipedia. Hvilken te vil du drikke?", "Hej. Jeg er Latte, tehushjælper hos Teakipedia. Hvilken te vil du drikke?", "Hej. Jeg er Latte, tehushjælper hos Teakipedia. Hvilken te vil du drikke?", "Hej. Jeg er Latte, tehushjælper hos Teakipedia. Om aftenen anbefaler jeg te helt uden koffein."], "fi": ["Hei. Olen Latte, Teakipedian teehuoneen apulainen. Mitä teetä haluaisit juoda?", "Hei. Olen Latte, Teakipedian teehuoneen apulainen. Mitä teetä haluaisit juoda?", "Hei. Olen Latte, Teakipedian teehuoneen apulainen. Mitä teetä haluaisit juoda?", "Hei. Olen Latte, Teakipedian teehuoneen apulainen. Illalla suosittelen teetä, jossa ei ole lainkaan kofeiinia."]};
  function latteGreetSlot() {
    var h = new Date().getHours();
    return h >= 5 && h < 11 ? 0 : h >= 11 && h < 17 ? 1 : h >= 17 && h < 22 ? 2 : 3;
  }
  function latteGreetLine() {
    var g = LATTE_GREET[lang] || LATTE_GREET.en;
    return g[latteGreetSlot()];
  }
  function latteGreetingHtml() {
    var nm = (LATTE[lang] || LATTE.en)[1];
    return '<button type="button" class="latte-greet" id="latteGreetBtn"><img src="images/latte-teahouse.svg" alt="" loading="lazy" /><p><b>' +
      esc(nm) + "</b><span>" + esc(latteGreetLine()) + "</span></p></button>";
  }
  var latteComfortIdx = 0;
  var latteShownState = "";
  function latteText() {
    var v = LATTE[lang] || LATTE.en;
    return { sign: v[0], name: v[1], welcome: latteGreetLine(), brewing: v[3], thanks: v[4], comfort: v[5] };
  }
  function latteState() {
    return timer.done ? "done" : timer.running ? "brewing" : "welcome";
  }
  function renderLatte(animate) {
    var shop = $("#latteShop"), speech = $("#latteSpeech");
    if (!shop || !speech) return;
    var state = latteState();
    var txt = latteText();
    var line = state === "done" ? txt.comfort[latteComfortIdx % txt.comfort.length]
      : state === "brewing" ? txt.brewing : txt.welcome;
    var apply = function () {
      $("#latteSign").textContent = txt.sign;
      $("#latteName").textContent = txt.name;
      $("#latteLine").textContent = line;
      var th = $("#latteThanks");
      th.textContent = txt.thanks;
      th.hidden = state !== "done";
      speech.classList.remove("latte-fading");
      latteShownState = state + "|" + lang + "|" + latteComfortIdx + "|" + latteGreetSlot();
    };
    var key = state + "|" + lang + "|" + latteComfortIdx + "|" + latteGreetSlot();
    if (!animate || key === latteShownState) { apply(); return; }
    speech.classList.add("latte-fading");
    window.setTimeout(apply, 300);
  }
  function latteFadeIn() {
    var shop = $("#latteShop");
    if (!shop) return;
    shop.classList.add("latte-fading");
    renderLatte(false);
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { shop.classList.remove("latte-fading"); });
    });
    /* 라떼가 투명 상태로 멈추지 않게 안전장치 */
    window.setTimeout(function () { shop.classList.remove("latte-fading"); }, 700);
  }
  /* 다 우린 뒤에는 라떼가 바로 튀어나오지 않게, 화면이 라떼 쪽으로
     움직이는 동안 잠시 투명하게 두었다가 천천히 페이드 인합니다. */
  function latteDoneFadeIn() {
    var shop = $("#latteShop");
    if (!shop) return;
    var reduceMotion = false;
    try {
      reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) {}
    if (reduceMotion || currentView !== "timer") {
      shop.classList.remove("latte-fading", "latte-done-fadein");
      renderLatte(true);
      if (currentView === "timer") {
        try { shop.scrollIntoView({ behavior: "auto", block: "start" }); } catch (e) {}
      }
      return;
    }
    shop.classList.add("latte-done-fadein", "latte-fading");
    renderLatte(false);
    window.setTimeout(function () {
      if (!timer.done || currentView !== "timer") {
        shop.classList.remove("latte-fading", "latte-done-fadein");
        return;
      }
      try { shop.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
    }, 250);
    window.setTimeout(function () {
      shop.classList.remove("latte-fading");
      window.setTimeout(function () {
        shop.classList.remove("latte-done-fadein");
      }, 1200);
    }, 650);
  }

  function timerTea() {
    return D.byId(timer.teaId || "green-longjing");
  }

  /* 타이머 화면이 쓰는 값 — 잎차면 그 차, 티백이면 제품의 우리기 기준 */
  function timerView() {
    var tea = timerTea();
    var c = timer.custom;
    if (!c) return tea;
    return {
      name: c.name,
      accent: c.accent || tea.accent,
      tempRange: c.temp + "℃",
      temp: c.temp,
      leaf: c.bag || "1",
      water: "200ml",
      ratioNote: "",
      rounds: c.rounds || "1",
      steeps: [c.seconds],
      maxSteep: 1,
      steepBasis: c.note || "",
      brewTip: c.note || "",
      group: c.group || tea.group,
      isBag: true,
      brand: c.brand || ""
    };
  }
  function maxSteep() {
    return Math.min(3, timerView().maxSteep || 3);
  }
  function baseSeconds() {
    var view = timerView();
    return view.steeps[clamp(timer.steep, 1, view.steeps.length) - 1];
  }

  function timerPickGroup() {
    return timerPick.group || timer.groupId;
  }

  function renderGroupChips() {
    var wrap = $("#groupChips");
    if (!wrap) return;
    /* 백과 계열 칩과 같은 모양: 전체 (554) · 녹차 (161) … 줄바꿈으로 한눈에 */
    var items = groupChipItems();
    wrap.innerHTML = "";
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
      btn.setAttribute("aria-pressed", String(timerPickGroup() === item.id));
      btn.setAttribute("data-timer-group-chip", item.id);
      btn.textContent = item.name;
      btn.addEventListener("click", function () {
        if (timerPickGroup() === item.id) return;
        /* 카테고리는 목록만 좁히고, 지금 고른 차와 타이머는 그대로 둡니다 */
        timerPick.group = item.id;
        timerPick.limit = 24;
        renderGroupChips();
        renderTeaChips();
      });
      wrap.appendChild(btn);
    });
  }

  function renderTeaChips() {
    var wrap = $("#teaChips");
    if (!wrap) return;
    wrap.innerHTML = "";
    var group = timerPickGroup();
    var list = group === "all" ? sortTeaList(D.teas.slice())
      : (group === "herb" || group === "flower")
        ? sortedTeas("everyday").filter(function (tea) { return filterMatch(tea, group); })
        : sortedTeas(group);
    var q = timerPick.q.trim().toLowerCase();
    if (q) {
      var qn = foldName(q);
      list = list.filter(function (tea) {
        return haystack(tea).indexOf(q) >= 0 || (qn && nameHaystack(tea).indexOf(qn) >= 0);
      });
      /* 이름이 검색어와 같은·시작하는·포함하는 차를 먼저 (백과 검색과 같은 순서) */
      list.sort(function (a, b) {
        function rank(tea) {
          var name = foldName(tea.name);
          if (name === qn) return 0;
          if (name.indexOf(qn) === 0) return 1;
          if (name.indexOf(qn) !== -1) return 2;
          if (nameHaystack(tea).indexOf(qn) !== -1) return 3;
          return 4;
        }
        return rank(a) - rank(b);
      });
    }
    if (!list.length) {
      var empty = document.createElement("div");
      empty.className = "empty";
      empty.innerHTML = t("guide.empty", { q: esc(timerPick.q.trim()) });
      wrap.appendChild(empty);
      return;
    }
    var shown = list.slice(0, timerPick.limit);
    /* 지금 고른 차는 첫 24개 밖에 있어도 칩이 보이게 뒤에 붙입니다 */
    if (!q && timer.teaId && shown.every(function (tea) { return tea.id !== timer.teaId; })) {
      var current = list.filter(function (tea) { return tea.id === timer.teaId; })[0];
      if (current) shown.push(current);
    }
    shown.forEach(function (tea) {
      /* 대분류 버튼 밑 사진 목록 — 비교 후보 목록과 같은 사진+이름 카드, 2열 */
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmp-item timer-tea-item";
      btn.setAttribute("aria-pressed", String(tea.id === timer.teaId));
      var thumb = tea.photo
        ? '<img data-save-photo="' + esc(tea.id) + '" src="' + esc(thumbSrc(tea.photo)) + '" alt="" loading="lazy" decoding="async" width="40" height="40"' + photoStyle(tea.photo) + " />"
        : '<span class="cmp-glyph-sm" style="background:' + tea.accentSoft + ";color:" + tea.accent + '">' + esc(tea.hanja || "") + "</span>";
      btn.innerHTML =
        '<span class="cmp-item-thumb">' + thumb + "</span>" +
        /* 타이머 버튼은 이름만 (2026-12-30 CHOI: 온도는 아래 타이머 영역에서 다시 본다) */
        '<span class="cmp-item-text"><b>' + esc(tea.name) + "</b></span>";
      btn.addEventListener("click", function () {
        setTimerTea(tea.id, 1, true);
      });
      wrap.appendChild(btn);
    });
    var rest = list.length - Math.min(timerPick.limit, list.length);
    if (rest > 0) {
      var more = document.createElement("button");
      more.type = "button";
      more.className = "chip small timer-more";
      more.id = "timerMoreChips";
      more.textContent = t("timer.more", { n: rest });
      more.addEventListener("click", function () {
        timerPick.limit += 48;
        renderTeaChips();
        var next = $("#timerMoreChips");
        if (next) next.focus();
      });
      wrap.appendChild(more);
    }
  }

  function renderSteepRow() {
    var wrap = $("#steepRow");
    if (!wrap) return;
    var view = timerView();
    wrap.innerHTML = "";
    if (view.isBag) {
      /* 티백은 한 번만 우려 고를 포가 없으므로 버튼이 아닌 표시로 둡니다
         (눌러도 반응 없는 죽은 버튼 방지). 다시 우리기는 시작 버튼이 맡습니다. */
      var one = document.createElement("div");
      one.className = "steep-btn bag";
      one.setAttribute("aria-pressed", "true");
      one.innerHTML = "<b>" + esc(t("bag.tabBag")) + "</b><span>" + esc(fmtDur(baseSeconds())) + "</span>";
      wrap.appendChild(one);
      wrap.className = "steep-row one";
      return;
    }
    var count = maxSteep();
    for (var i = 1; i <= count; i++) {
      (function (idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "steep-btn";
        btn.setAttribute("aria-pressed", String(idx === timer.steep));
        btn.innerHTML =
          "<b>" +
          esc(t("timer.steep", { n: idx })) +
          "</b><span>" +
          esc(fmtDur(view.steeps[idx - 1])) +
          "</span>";
        btn.addEventListener("click", function () {
          if (timer.steep === idx && !timer.done) return;
          setTimerSteep(idx);
        });
        wrap.appendChild(btn);
      })(i);
    }
    wrap.className = "steep-row" + (count === 2 ? " two" : count === 1 ? " one" : "");
  }

  function renderTimerText() {
    var view = timerView();
    $("#ringTime").textContent = fmtClock(timer.remaining);
    $("#ringTea").textContent = t("timer.ring", { name: view.name, n: timer.steep });
    var stateNode = $("#ringState");
    var ring = $("#ring");
    ring.classList.toggle("running", timer.running);
    ring.classList.toggle("done", timer.done);
    if (timer.done) stateNode.textContent = t("state.done");
    else if (timer.running) stateNode.textContent = t("state.running");
    else if (timer.remaining < timer.total) stateNode.textContent = t("state.paused");
    else stateNode.textContent = t("state.ready");

    var progress = timer.total > 0 ? 1 - timer.remaining / timer.total : 0;
    var circle = $("#ringProgress");
    circle.style.strokeDasharray = String(RING_C);
    circle.style.strokeDashoffset = timer.done ? "0" : String(-RING_C * clamp(progress, 0, 1));
    circle.style.stroke = timer.done ? "#B97A3D" : view.accent;

    renderAlarmStop();
    var startBtn = $("#startBtn");
    if (timer.done) startBtn.textContent = timer.steep < maxSteep() ? t("btn.next") : t("btn.again");
    else if (timer.running) startBtn.textContent = t("btn.pause");
    else if (timer.remaining < timer.total) startBtn.textContent = t("btn.resume");
    else startBtn.textContent = t("btn.start");

    $("#adjustLabel").textContent =
      timer.adjust === 0
        ? "±5/10"
        : timer.adjust > 0
        ? t("adjust.plus", { n: timer.adjust })
        : t("adjust.minus", { n: timer.adjust });
    $("#minus10").disabled = timer.total <= 10;
    $("#plus10").disabled = timer.total >= 1200;
    var m5 = $("#minus5"), p5 = $("#plus5");
    if (m5) m5.disabled = timer.total <= 10;
    if (p5) p5.disabled = timer.total >= 1200;

    var note = view.isBag ? t("bag.timerNote") : view.steepBasis || "";
    if (!view.isBag && timer.steep > maxSteep() && view.steepBasis) {
      note = t("timer.thirdNote", { basis: view.steepBasis });
    }
    $("#steepNote").textContent = note;
  }

  function renderBrewInfo() {
    var view = timerView();
    $("#panelTemp").textContent = view.tempRange;
    var rows;
    if (view.isBag) {
      rows = [
        [t("info.temp"), t("info.tempValue", { range: view.tempRange, temp: view.temp })],
        [t("bag.size"), view.brand ? view.brand + " · " + view.leaf : view.leaf],
        [t("info.rounds"), view.rounds],
        [t("info.this"), fmtDur(baseSeconds())],
        [t("info.tip"), view.brewTip]
      ];
    } else {
      rows = [
        [t("info.temp"), t("info.tempValue", { range: view.tempRange, temp: view.temp })],
        [t("info.leaf"), t("info.leafValue", { leaf: view.leaf, water: view.water, ratio: view.ratioNote || "" })],
        [t("info.rounds"), view.rounds || ""],
        [t("info.this"), t("info.thisValue", { dur: fmtDur(baseSeconds()), base: fmtDur(view.steeps[0]) })],
        [t("info.tip"), view.brewTip || ""]
      ];
      if (view.group === "dark") rows.splice(3, 0, [t("info.rinse"), t("rinse.dark")]);
      if (view.group === "oolong") rows.splice(3, 0, [t("info.rinse"), t("rinse.oolong")]);
    }
    $("#brewInfo").innerHTML = rows
      .map(function (r) {
        return '<div class="kv"><dt>' + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd></div>";
      })
      .join("");
  }

  function renderMute() {
    var sw = $("#muteToggle");
    if (!sw) return;
    sw.setAttribute("aria-checked", String(timer.muted));
    $("#muteDesc").textContent = timer.muted ? t("timer.muteOff") : t("timer.muteOn");
    var ico = $("#muteIcon");
    if (ico) ico.innerHTML = '<use href="#ic-' + (timer.muted ? "mute" : "sound") + '"/>';
  }

  function resetTimer(keepAdjust) {
    stopTimerAlarm();
    stopTick();
    timer.running = false;
    timer.done = false;
    if (!keepAdjust) timer.adjust = 0;
    timer.total = clamp(baseSeconds() + timer.adjust, 10, 1200);
    timer.remaining = timer.total;
    renderTimerText();
    renderDoneExtra();
    renderLatte(true);
  }

  function setTimerTea(id, steep, keepPick) {
    var tea = D.byId(id);
    timer.custom = null;
    timer.teaId = tea.id;
    timer.groupId = tea.group;
    if (!keepPick) {
      /* 백과 등 밖에서 차를 골라 오면 검색을 비우고 그 차의 계열부터 보여 줍니다 */
      timerPick.q = "";
      timerPick.group = tea.group;
      timerPick.limit = 24;
      var pickInput = $("#timerSearchInput");
      if (pickInput) pickInput.value = "";
    }
    timer.steep = steep || 1;
    timer.adjust = 0;
    storeSet(LAST_TEA_KEY, tea.id);
    renderBagMode();
    renderGroupChips();
    renderTeaChips();
    renderSteepRow();
    renderBrewInfo();
    resetTimer();
  }

  function setTimerSteep(idx) {
    timer.steep = idx;
    timer.adjust = 0;
    renderSteepRow();
    renderBrewInfo();
    resetTimer();
  }

  function stopTick() {
    if (timer.interval) {
      window.clearInterval(timer.interval);
      timer.interval = null;
    }
  }

  function startTick() {
    stopTick();
    timer.interval = window.setInterval(tick, 200);
  }

  function tick() {
    if (!timer.running) return;
    var left = (timer.endAt - Date.now()) / 1000;
    if (left <= 0) {
      finishTimer();
      return;
    }
    timer.remaining = left;
    renderTimerText();
  }

  function startTimer() {
    if (timer.running) return;
    stopTimerAlarm();
    if (timer.done) {
      timer.done = false;
      if (timer.steep < maxSteep()) timer.steep += 1;
      /* 자동 증가 옵션: 다음 포마다 10초씩 더해 우립니다 */
      timer.adjust = timer.autoInc ? (timer.steep - 1) * 10 : 0;
      renderSteepRow();
      renderBrewInfo();
      renderDoneExtra();
      timer.total = clamp(baseSeconds() + timer.adjust, 10, 1200);
      timer.remaining = timer.total;
    }
    if (timer.remaining <= 0) timer.remaining = timer.total;
    timer.endAt = Date.now() + timer.remaining * 1000;
    timer.running = true;
    renderLatte(true);
    startTick();
    renderTimerText();
    unlockAudio();
    requestWakeLock();
    requestNotifyPermission();
    scheduleTimerAlarm();
    notifyTimerStart();
  }

  function pauseTimer() {
    if (!timer.running) return;
    timer.remaining = Math.max(0, (timer.endAt - Date.now()) / 1000);
    timer.running = false;
    stopTick();
    stopTimerAlarm();
    releaseWakeLock();
    renderLatte(true);
    renderTimerText();
  }

  function finishTimer() {
    timer.remaining = 0;
    timer.running = false;
    timer.done = true;
    stopTick();
    renderTimerText();
    if (alarmScheduled && alarmSource && Date.now() >= alarmStartsAt - 250) {
      /* 잠금 중 예약 재생이 이미 시작된 경우 — 다시 틀지 않고 이어받습니다 */
      alarmScheduled = false;
      alarmRinging = true;
      alarmRingStartedAt = Date.now();
      startKeepAlive();
      renderAlarmStop();
    } else {
      playChime(true);
    }
    notifyTimerDone();
    /* 알람은 끄기 버튼이나 뒤로 가기 전까지 계속 울리므로,
       울리는 동안은 화면이 꺼지지 않게 Wake Lock을 유지합니다 */
    if (timer.muted) releaseWakeLock();
    else requestWakeLock();
    if (navigator.vibrate) {
      try {
        navigator.vibrate([90, 70, 90]);
      } catch (e) {}
    }
    toast(t("toast.done", { name: timerView().name, n: timer.steep }));
    renderDoneExtra();
    latteComfortIdx = Math.floor(Math.random() * latteText().comfort.length);
    latteDoneFadeIn();
  }

  function adjustTimer(delta) {
    var proposed = clamp(timer.total + delta, 10, 1200);
    var applied = proposed - timer.total;
    if (!applied) return;
    timer.total = proposed;
    timer.adjust += applied;
    if (timer.remaining + applied < 1) timer.remaining = 1;
    else timer.remaining += applied;
    if (timer.running) {
      timer.endAt += applied * 1000;
      scheduleTimerAlarm();
    }
    if (timer.done) {
      timer.done = false;
      timer.remaining = timer.total;
    }
    renderTimerText();
  }

  /* ---- Web Audio: 우림 타이머 완료음 ---- */
  /* 완료음은 CHOI가 고른 Afternoon Tea 1번 편집본(timer-alarm.js, 약 20초,
     페이드인 1.6초·페이드아웃 8초)입니다. 파일이 커서 첫 화면에서는 받지
     않고 타이머를 시작할 때 한 번만 지연 로딩해 디코딩해 둡니다. 시작
     버튼을 누른 시점에 오디오를 열어 두고 Wake Lock으로 화면 꺼짐을 막으므로
     화면이 꺼진 상태에서도 완료음이 울립니다. 파일을 받지 못한 경우에만
     아래 기존 캐논 합성음으로 대신 울립니다 (2026-12-20 교체). */
  var alarmBuffer = null;
  var alarmLoadPromise = null;
  var alarmPlaySeq = 0;
  var alarmSource = null;
  var alarmGain = null;
  var alarmLoopTimer = null;
  var alarmRinging = false;
  /* 잠금 상태 대비: 완료음을 오디오 스레드에 미리 예약해 두면
     화면이 잠겨 JS 타이머가 멈춰도 예약 시각에 소리가 납니다 */
  var alarmScheduled = false;
  var alarmStartsAt = 0;
  var keepAliveAudio = null;
  var keepAliveOsc = null;
  var keepAliveGain = null;
  /* 완료음 출력을 <audio> 미디어 재생으로 내보내기 위한 노드들.
     Web Audio만으로는 잠금 상태에서 1초쯤 울리다 컨텍스트가 멈출 수 있어
     (2026-12-22 CHOI 기기 확인), 실제 미디어 재생으로 인정받게 합니다 */
  var alarmOut = null;
  var alarmStreamDest = null;
  var alarmOutFallback = false;
  var alarmWatchdog = null;
  var alarmRingStartedAt = 0;

  /* 동그라미 안 알람 끄기 버튼은 알람이 울릴 때만 보입니다 */
  function renderAlarmStop() {
    var btn = $("#alarmStopBtn");
    if (!btn) return;
    btn.hidden = !alarmRinging;
    if (alarmRinging) btn.textContent = t("timer.stopAlarm");
  }

  function loadTimerAlarm() {
    if (alarmBuffer) return Promise.resolve(alarmBuffer);
    if (alarmLoadPromise) return alarmLoadPromise;
    if (!timer.audio) return Promise.resolve(null);
    alarmLoadPromise = new Promise(function (resolve) {
      var settled = false;
      function done(buffer) {
        if (settled) return;
        settled = true;
        alarmBuffer = buffer || null;
        if (!alarmBuffer) alarmLoadPromise = null;
        resolve(alarmBuffer);
      }
      function fail() {
        if (settled) return;
        settled = true;
        alarmLoadPromise = null;
        resolve(null);
      }
      var script = document.createElement("script");
      /* v=1로 한 번이라도 잘못 잡힌 캐시가 있으면 그대로 남으므로,
         새 주소로 강제 갱신해 실제 알람 파일을 다시 받습니다. */
      script.src = "timer-alarm.js?v=2";
      script.onload = function () {
        try {
          var data = window.TEAKIPEDIA_TIMER_ALARM || "";
          var comma = data.indexOf(",");
          if (comma < 0) { fail(); return; }
          var bin = window.atob(data.slice(comma + 1));
          var bytes = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          var p = timer.audio.decodeAudioData(bytes.buffer, done, fail);
          if (p && p.then) p.then(done, fail);
        } catch (e) {
          fail();
        }
      };
      script.onerror = fail;
      document.head.appendChild(script);
    });
    return alarmLoadPromise;
  }

  function stopTimerAlarm() {
    /* 로딩을 기다리던 미리듣기·완료 알람도 함께 취소합니다 */
    alarmPlaySeq += 1;
    var wasRinging = alarmRinging;
    alarmRinging = false;
    alarmScheduled = false;
    alarmStartsAt = 0;
    alarmRingStartedAt = 0;
    stopKeepAlive();
    if (alarmLoopTimer) {
      window.clearInterval(alarmLoopTimer);
      alarmLoopTimer = null;
    }
    if (alarmSource) {
      try { alarmSource.stop(); } catch (e) {}
      alarmSource = null;
    }
    if (alarmGain) {
      try { alarmGain.disconnect(); } catch (e) {}
      alarmGain = null;
    }
    if (wasRinging && !timer.running) releaseWakeLock();
    renderAlarmStop();
  }


  /* 잠금·백그라운드에서도 오디오 세션이 살아 있게 무음에 가까운
     루프를 재생하고 Media Session으로 잠금화면에 타이머를 표시합니다.
     안드로이드 크롬/TWA는 재생 중인 미디어가 있으면 페이지를 얼리지
     않아 예약된 완료음이 잠금 상태에서도 울립니다. */
  /* 완료음·keep-alive를 하나의 출력 노드로 모아 <audio> 요소로 재생합니다.
     안드로이드 크롬/TWA는 재생 중인 미디어가 있을 때만 잠금·백그라운드에서
     페이지를 얼리지 않으므로, Web Audio를 MediaStream으로 내보내 실제
     미디어 재생 상태로 만듭니다. 지원하지 않거나 재생이 거부되면 기존처럼
     스피커(destination)로 직접 냅니다. */
  function audioOutNode() {
    if (!timer.audio) return null;
    if (alarmOut) return alarmOut;
    var ctx = timer.audio;
    alarmOut = ctx.createGain();
    alarmOut.gain.value = 1;
    var isIOS = /(iPhone|iPad|iPod)/.test(navigator.userAgent || "");
    try {
      if (!isIOS && ctx.createMediaStreamDestination) {
        alarmStreamDest = ctx.createMediaStreamDestination();
        alarmOut.connect(alarmStreamDest);
        if (!keepAliveAudio) keepAliveAudio = new Audio();
        keepAliveAudio.srcObject = alarmStreamDest.stream;
        keepAliveAudio.volume = 1;
      } else {
        alarmOut.connect(ctx.destination);
        alarmOutFallback = true;
      }
    } catch (e) {
      try { alarmOut.connect(ctx.destination); alarmOutFallback = true; } catch (e2) {}
    }
    try {
      ctx.onstatechange = function () {
        if ((timer.running || alarmRinging || alarmScheduled) && ctx.state === "suspended") {
          var pr = ctx.resume();
          if (pr && pr.catch) pr.catch(function () {});
        }
      };
    } catch (e) {}
    return alarmOut;
  }

  function playKeepAliveAudio() {
    if (!keepAliveAudio || !keepAliveAudio.paused) return;
    /* 스피커 직접 출력으로 폴백한 뒤에는 미디어 요소를 다시 틀지 않습니다(중복 재생 방지) */
    if (alarmOutFallback && alarmStreamDest) return;
    try {
      var pr = keepAliveAudio.play();
      if (pr && pr.catch) {
        pr.catch(function (err) {
          /* 자동재생 거부면 미디어 경로를 포기하고 스피커로 직접 냅니다.
             일시정지로 중단된 경우(AbortError)는 다음 재생에서 회복됩니다 */
          if (err && err.name === "NotAllowedError" && alarmOut && timer.audio && !alarmOutFallback) {
            try { alarmOut.connect(timer.audio.destination); alarmOutFallback = true; } catch (e) {}
          }
        });
      }
    } catch (e) {}
  }

  /* 잠금 중 시스템이 오디오를 멈춰도 되살리는 감시 타이머.
     미디어가 재생 중이면 페이지가 얼지 않아 이 타이머도 계속 돕니다 */
  function startAlarmWatchdog() {
    if (alarmWatchdog) return;
    alarmWatchdog = window.setInterval(function () {
      if (!timer.running && !alarmRinging && !alarmScheduled) {
        stopAlarmWatchdog();
        return;
      }
      try {
        if (timer.audio && timer.audio.state === "suspended") {
          var pr = timer.audio.resume();
          if (pr && pr.catch) pr.catch(function () {});
        }
        playKeepAliveAudio();
        if ("mediaSession" in navigator && navigator.mediaSession.playbackState !== "playing") {
          navigator.mediaSession.playbackState = "playing";
        }
      } catch (e) {}
      if (timer.running) tick();
    }, 1000);
  }
  function stopAlarmWatchdog() {
    if (alarmWatchdog) {
      window.clearInterval(alarmWatchdog);
      alarmWatchdog = null;
    }
  }

  function startKeepAlive() {
    try {
      if (timer.audio) audioOutNode();
      if (!keepAliveAudio) {
        /* Web Audio가 없을 때만 쓰는 무음 루프 폴백 */
        var sr = 8000, n = sr / 2;
        var buf = new ArrayBuffer(44 + n * 2);
        var v = new DataView(buf);
        function wstr(off, str) { for (var i = 0; i < str.length; i++) v.setUint8(off + i, str.charCodeAt(i)); }
        wstr(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); wstr(8, "WAVEfmt ");
        v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
        v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
        v.setUint16(32, 2, true); v.setUint16(34, 16, true);
        wstr(36, "data"); v.setUint32(40, n * 2, true);
        for (var j = 0; j < n; j++) v.setInt16(44 + j * 2, 1, true);
        keepAliveAudio = new Audio(URL.createObjectURL(new Blob([buf], { type: "audio/wav" })));
        keepAliveAudio.loop = true;
        keepAliveAudio.volume = 0.01;
      }
      playKeepAliveAudio();
      if ("mediaSession" in navigator) {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: t("timer.ring", { name: timerView().name, n: timer.steep }),
            artist: "TEAKIPEDIA"
          });
          navigator.mediaSession.playbackState = "playing";
          /* 시스템이 알림·오디오 포커스 회수로 pause를 보내도 알람을 끄지
             않습니다. 예전에는 이 pause가 알람을 멈춰 잠금 상태에서
             1초만 울리고 사라졌습니다. 알람은 알림을 눌러 앱에서 끕니다 */
          navigator.mediaSession.setActionHandler("pause", function () {
            if (alarmRinging || timer.running) {
              window.setTimeout(function () {
                if (alarmRinging || timer.running) startKeepAlive();
              }, 800);
            }
          });
          navigator.mediaSession.setActionHandler("stop", function () {
            if (document.hidden && (alarmRinging || timer.running)) {
              window.setTimeout(function () {
                if (alarmRinging || timer.running) startKeepAlive();
              }, 800);
            } else if (alarmRinging) stopTimerAlarm();
            else if (timer.running) pauseTimer();
          });
          navigator.mediaSession.setActionHandler("play", function () {
            startKeepAlive();
          });
        } catch (e) {}
      }
      /* 들리지 않는 낮은 주파수 신호를 계속 흘려 미디어 재생이
         무음으로 판정되어 멈추지 않게 합니다 */
      if (timer.audio && !keepAliveOsc) {
        keepAliveOsc = timer.audio.createOscillator();
        keepAliveOsc.frequency.value = 25;
        keepAliveGain = timer.audio.createGain();
        keepAliveGain.gain.value = 0.008;
        keepAliveOsc.connect(keepAliveGain);
        keepAliveGain.connect(audioOutNode() || timer.audio.destination);
        keepAliveOsc.start();
      }
      startAlarmWatchdog();
    } catch (e) {}
  }
  function stopKeepAlive() {
    stopAlarmWatchdog();
    try {
      if (keepAliveAudio) keepAliveAudio.pause();
      if (keepAliveOsc) { try { keepAliveOsc.stop(); } catch (e) {} keepAliveOsc = null; }
      if (keepAliveGain) { try { keepAliveGain.disconnect(); } catch (e) {} keepAliveGain = null; }
      if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "none";
    } catch (e) {}
  }

  /* 완료음을 종료 시각에 미리 예약합니다. JS setInterval이 잠금으로
     멈춰도 오디오 스레드가 예약 시각에 반복 재생을 시작합니다. */
  function scheduleTimerAlarm() {
    if (timer.muted || !timer.running) return;
    unlockAudio();
    startKeepAlive();
    if (!timer.audio) return;
    var endAt = timer.endAt;
    function arm(buffer) {
      if (!timer.running || timer.endAt !== endAt || timer.muted) return;
      if (!buffer) return; /* 폴백 합성음은 finishTimer에서 재생 */
      stopTimerAlarm();
      startKeepAlive();
      try {
        var ctx = timer.audio;
        if (ctx.state === "suspended") ctx.resume();
        var when = ctx.currentTime + Math.max(0, (endAt - Date.now()) / 1000);
        var source = ctx.createBufferSource();
        var gain = ctx.createGain();
        source.buffer = buffer;
        source.loop = true;
        gain.gain.setValueAtTime(1, when);
        source.connect(gain);
        gain.connect(audioOutNode() || ctx.destination);
        alarmSource = source;
        alarmGain = gain;
        alarmScheduled = true;
        alarmStartsAt = endAt;
        source.onended = function () { if (alarmSource === source) alarmSource = null; };
        source.start(when);
      } catch (e) {}
    }
    if (alarmBuffer) arm(alarmBuffer);
    else loadTimerAlarm().then(arm);
  }

  /* 잠금화면 알림 — 소리와 함께 시스템 알림·진동으로도 알립니다 */
  function notifyTimerDone() {
    try {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      var title = t("toast.done", { name: timerView().name, n: timer.steep });
      var opts = {
        body: title,
        tag: "teakipedia-timer",
        /* 알림음이 오디오 포커스를 빼앗아 울리던 알람을 끊지 않게 합니다.
           소리는 완료 알람 자체가 냅니다 */
        silent: true,
        renotify: true,
        requireInteraction: true,
        vibrate: [200, 100, 200, 100, 200],
        icon: "icons/logo_tea_mark.svg"
      };
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (reg && reg.showNotification) reg.showNotification("TEAKIPEDIA", opts);
          else new Notification("TEAKIPEDIA", opts);
        }).catch(function () {});
      } else {
        new Notification("TEAKIPEDIA", opts);
      }
    } catch (e) {}
  }
  function notifyTimerStart() {
    try {
      if (!("Notification" in window) || Notification.permission !== "granted") return;
      var end = new Date(timer.endAt);
      var hh = String(end.getHours()).padStart(2, "0");
      var mm = String(end.getMinutes()).padStart(2, "0");
      var opts = { body: timerView().name + " · " + hh + ":" + mm, tag: "teakipedia-timer", silent: true, icon: "icons/logo_tea_mark.svg" };
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.getRegistration().then(function (reg) {
          if (reg && reg.showNotification) reg.showNotification("TEAKIPEDIA", opts);
        }).catch(function () {});
      }
    } catch (e) {}
  }
  function requestNotifyPermission() {
    try {
      if (timer.muted || !("Notification" in window)) return;
      if (Notification.permission === "default") {
        var pr = Notification.requestPermission();
        if (pr && pr.catch) pr.catch(function () {});
      }
    } catch (e) {}
  }

  function unlockAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!timer.audio) timer.audio = new AC();
      if (timer.audio.state === "suspended") timer.audio.resume();
      audioOutNode();
      loadTimerAlarm();
    } catch (e) {}
  }

  function playChime(long, allowFallback) {
    if (timer.muted) return;
    stopTimerAlarm();
    var playSeq = ++alarmPlaySeq;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!timer.audio) timer.audio = new AC();
      var ctx = timer.audio;
      if (ctx.state === "suspended") ctx.resume();
      audioOutNode();
      startKeepAlive();
      var now = ctx.currentTime + 0.03;

      if (alarmBuffer) {
        var source = ctx.createBufferSource();
        var gain = ctx.createGain();
        source.buffer = alarmBuffer;
        /* 완료 알람은 끄기 버튼이나 뒤로 가기 전까지 계속 반복됩니다 */
        source.loop = !!long;
        gain.gain.setValueAtTime(1, now);
        source.connect(gain);
        gain.connect(audioOutNode() || ctx.destination);
        alarmSource = source;
        alarmGain = gain;
        if (long) {
          alarmRinging = true;
          alarmRingStartedAt = Date.now();
          renderAlarmStop();
        }
        source.onended = function () {
          if (alarmSource === source) alarmSource = null;
          if (!long && !timer.running && !alarmRinging) stopKeepAlive();
        };
        source.start(now);
        if (!long) {
          /* 알림음 미리듣기는 6초만 들려주고 서서히 줄입니다 */
          gain.gain.setValueAtTime(1, now + 5);
          gain.gain.linearRampToValueAtTime(0.0001, now + 6);
          source.stop(now + 6.05);
        }
        return;
      }
      if (!allowFallback) {
        if (long) {
          alarmRinging = true;
          alarmRingStartedAt = Date.now();
          renderAlarmStop();
        }
        loadTimerAlarm().then(function (buffer) {
          if (playSeq !== alarmPlaySeq || timer.muted) return;
          playChime(long, !buffer);
        });
        return;
      }

      /* 리미터는 최대 출력 바로 아래에서만 잡습니다. 세게 걸면 커진 소리가
         다시 눌려 버립니다 (2026-12-10: 소리 3배 추가 상향에 맞춰 천장을 올림) */
      var out = ctx.createDynamicsCompressor();
      out.threshold.value = -0.5;
      out.knee.value = 3;
      out.ratio.value = 20;
      out.attack.value = 0.002;
      out.release.value = 0.18;
      alarmGain = ctx.createGain();
      alarmGain.gain.setValueAtTime(1, now);
      out.connect(alarmGain);
      alarmGain.connect(audioOutNode() || ctx.destination);

      function bell(freq, start, peak, dur) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        /* 빠르게 치고 올라가 한동안 음량을 유지한 뒤 길게 잦아듭니다.
           예전처럼 곧바로 지수 감소하면 실제로 들리는 구간이 1초도 안 됐습니다 */
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(Math.max(peak * 0.32, 0.0011), start + 0.55);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + dur + 0.05);
      }

      /* 완료음은 파헬벨 캐논(D장조) 첫 바이올린 선율을 직접 합성해 연주합니다.
         작곡은 퍼블릭 도메인이고, 남의 연주 녹음이 아닌 자체 합성이라
         저작권 문제가 없습니다 (2026-12-10 운영자 선택) */
      var MELODY = [
        739.99, 659.25, 587.33, 554.37, 493.88, 440.0, 493.88, 554.37,
        587.33, 554.37, 493.88, 440.0, 392.0, 369.99, 392.0, 329.63
      ];
      /* 캐논의 베이스 진행: D-A-B-F#-G-D-G-A */
      var BASS = [146.83, 110.0, 123.47, 92.5, 98.0, 146.83, 98.0, 110.0];
      var STEP = 0.55;

      function playPhrase(base, count) {
        for (var i = 0; i < count; i++) {
          var f = MELODY[i];
          var t0 = base + i * STEP;
          bell(f, t0, 1.5, 2.4);
          bell(f * 2, t0, 0.35, 1.1);
          if (i % 2 === 0) bell(BASS[(i / 2) % 8], t0, 0.55, 2.6);
        }
      }

      if (long) {
        alarmRinging = true;
        alarmRingStartedAt = Date.now();
        renderAlarmStop();
        playPhrase(now, 16);
        playPhrase(now + 16 * STEP + 0.4, 16);
        /* 폴백 합성음도 끄기 버튼이나 뒤로 가기 전까지 계속 반복됩니다 */
        alarmLoopTimer = window.setInterval(function () {
          if (!alarmRinging) return;
          var base = ctx.currentTime + 0.03;
          playPhrase(base, 16);
          playPhrase(base + 16 * STEP + 0.4, 16);
        }, (16 * STEP + 0.4) * 2 * 1000);
      } else {
        playPhrase(now, 8);
        window.setTimeout(function () {
          if (!timer.running && !alarmRinging) stopKeepAlive();
        }, 7000);
      }
    } catch (e) {}
  }

  function requestWakeLock() {
    try {
      if (!("wakeLock" in navigator) || timer.wakeLock) return;
      navigator.wakeLock
        .request("screen")
        .then(function (lock) {
          timer.wakeLock = lock;
          lock.addEventListener("release", function () {
            timer.wakeLock = null;
          });
        })
        .catch(function () {});
    } catch (e) {}
  }
  function releaseWakeLock() {
    try {
      if (timer.wakeLock) {
        timer.wakeLock.release();
        timer.wakeLock = null;
      }
    } catch (e) {}
  }

  function bindTimer() {
    var pickInput = $("#timerSearchInput");
    if (pickInput && !pickInput.__bound) {
      pickInput.__bound = true;
      pickInput.addEventListener("input", function () {
        timerPick.q = pickInput.value;
        timerPick.limit = 24;
        renderTeaChips();
      });
    }
    $("#startBtn").addEventListener("click", function () {
      if (timer.done) {
        startTimer();
        return;
      }
      if (timer.running) pauseTimer();
      else startTimer();
    });
    $("#resetBtn").addEventListener("click", function () {
      resetTimer();
      toast(t("toast.reset"));
    });
    $("#minus10").addEventListener("click", function () {
      adjustTimer(-10);
    });
    $("#plus10").addEventListener("click", function () {
      adjustTimer(10);
    });
    var minus5 = $("#minus5"), plus5 = $("#plus5");
    if (minus5) minus5.addEventListener("click", function () { adjustTimer(-5); });
    if (plus5) plus5.addEventListener("click", function () { adjustTimer(5); });
    var autoToggle = $("#autoIncToggle");
    if (autoToggle) {
      var renderAutoInc = function () {
        autoToggle.setAttribute("aria-checked", String(timer.autoInc));
      };
      renderAutoInc();
      autoToggle.addEventListener("click", function () {
        timer.autoInc = !timer.autoInc;
        storeSet("teafai.autoinc.v1", timer.autoInc);
        renderAutoInc();
      });
    }
    var latteThanks = $("#latteThanks");
    if (latteThanks) {
      latteThanks.addEventListener("click", function () {
        stopTimerAlarm();
        if (navigator.vibrate) {
          try { navigator.vibrate(0); } catch (e) {}
        }
        latteThanks.hidden = true;
      });
    }
    var alarmStopBtn = $("#alarmStopBtn");
    if (alarmStopBtn) {
      alarmStopBtn.addEventListener("click", function () {
        stopTimerAlarm();
        if (navigator.vibrate) {
          try { navigator.vibrate(0); } catch (e) {}
        }
      });
    }
    /* 뒤로 가기를 누르면 울리던 알람을 멈춥니다 */
    window.addEventListener("popstate", function () {
      if (alarmRinging) stopTimerAlarm();
    });
    $("#muteToggle").addEventListener("click", function () {
      timer.muted = !timer.muted;
      storeSet(MUTE_KEY, timer.muted);
      renderMute();
      if (timer.muted) stopTimerAlarm();
      else playChime();
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && (timer.running || alarmRinging)) {
        if (timer.audio && timer.audio.state === "suspended") {
          var pr = timer.audio.resume();
          if (pr && pr.catch) pr.catch(function () {});
        }
        startKeepAlive();
        if (timer.running) tick();
        /* 화면이 다시 켜지면 Wake Lock을 다시 잡아 타이머 중 화면 꺼짐을 막습니다 */
        requestWakeLock();
      }
    });
  }

  /* ============================================================
     3. 차 백과
     ============================================================ */
  var guideState = { q: "", filter: "all", open: null, sort: "name", mark: null, focus: null };

  /* ---------- 보기 방식: 1열 리스트 ↔ 2열 그리드 ---------- */
  var VIEW_KEY = "teafai.viewmode.v1";
  var viewPref = storeGet(VIEW_KEY, null);
  if (viewPref === "grid") viewPref = "grid3";
  if (viewPref !== "grid2" && viewPref !== "grid3") viewPref = null;

  function narrowScreen() {
    if (window.matchMedia) return window.matchMedia("(max-width: 899px), (hover: none) and (pointer: coarse) and (max-aspect-ratio: 59/100), (hover: none) and (pointer: coarse) and (max-height: 500px) and (min-aspect-ratio: 1/1)").matches;
    return (window.innerWidth || 390) < 900;
  }

  /* 보기 방식은 2열 그리드와 3열 그리드 두 가지입니다 (1열 리스트는 2026-12-04 삭제) */
  function viewMode() {
    if (viewPref) return viewPref;
    return "grid3";
  }

  function applyViewMode() {
    var mode = viewMode();
    ["view-guide", "view-store", "bagPanel"].forEach(function (id) {
      var sec = document.getElementById(id);
      if (!sec) return;
      sec.classList.add("mode-grid");
      sec.classList.remove("mode-list");
      sec.classList.toggle("mode-grid2", mode === "grid2");
      sec.classList.toggle("mode-grid3", mode === "grid3");
    });
    ["#viewToggle", "#storeViewToggle", "#bagViewToggle"].forEach(function (sel) {
      var btn = $(sel);
      if (!btn) return;
      var label = mode === "grid2" ? t("view.toGrid3") : t("view.toGrid2");
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    });
    scheduleTeaMasonry();
  }

  /* ---------- 차 백과 메이슨리 (넓은 화면 2열/3열) ----------
     그리드 행 높이는 가장 긴 카드에 맞춰져서, 카드를 펼치면 같은 줄
     옆 카드 아래가 텅 비어 보입니다 (2026-12-13 CHOI).
     넓은 화면에서는 카드를 가장 짧은 열에 차례로 쌓아, 펼친 카드
     옆 빈 공간을 다음 카드가 채우고 같은 줄 카드가 다 보이게 합니다.
     계열 제목은 전체 폭으로 열을 다시 맞춥니다. */
  var masonryRaf = 0;
  var masonryRO = null;
  var masonryListW = 0;
  function layoutTeaMasonry() {
    masonryRaf = 0;
    var list = $("#teaList");
    if (!list) return;
    var kids = Array.prototype.slice.call(list.children);
    if (narrowScreen() || !kids.length) {
      list.classList.remove("masonry");
      list.style.height = "";
      kids.forEach(function (el) {
        el.style.position = "";
        el.style.width = "";
        el.style.transform = "";
      });
      return;
    }
    var W = list.clientWidth;
    if (!W) return;
    masonryListW = W;
    /* 카드 형태는 너비와 무관하게 큰 동그라미 사진 카드로 통일하고
       (2026-12-19 CHOI), 열 수만 너비에 맞춰 늘립니다 */
    var cols = viewMode() === "grid2"
      ? Math.max(2, Math.min(4, Math.floor((W + 16) / 340)))
      : Math.max(3, Math.min(6, Math.floor((W + 16) / 230)));
    var gap = 16;
    var colW = Math.floor((W - gap * (cols - 1)) / cols);
    list.classList.add("masonry");
    /* 먼저 폭을 정해야 높이를 제대로 잽니다 */
    kids.forEach(function (el) {
      if (el.hidden) return;
      var full = el.classList.contains("group-head") ||
        el.classList.contains("empty") ||
        el.classList.contains("req-card") ||
        (el.classList.contains("tea-card") &&
          (el.classList.contains("open") || el.classList.contains("is-group")));
      el.style.position = "absolute";
      el.style.width = (full ? W : colW) + "px";
    });
    var colY = [];
    for (var i = 0; i < cols; i++) colY.push(0);
    kids.forEach(function (el) {
      if (el.hidden) return;
      var full = el.classList.contains("group-head") ||
        el.classList.contains("empty") ||
        el.classList.contains("req-card") ||
        (el.classList.contains("tea-card") &&
          (el.classList.contains("open") || el.classList.contains("is-group")));
      var h = el.offsetHeight;
      var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
      var mt = cs ? parseFloat(cs.marginTop) || 0 : 0;
      var mb = cs ? parseFloat(cs.marginBottom) || 0 : 0;
      if (full) {
        var y = Math.max.apply(null, colY);
        if (y > 0) y += mt;
        el.style.transform = "translate(0px," + y + "px)";
        var ny = y + h + Math.max(mb, gap);
        for (var j = 0; j < cols; j++) colY[j] = ny;
      } else {
        var c = 0;
        for (var k = 1; k < cols; k++) if (colY[k] < colY[c]) c = k;
        el.style.transform =
          "translate(" + (c * (colW + gap)) + "px," + colY[c] + "px)";
        colY[c] += h + gap;
      }
    });
    list.style.height = Math.max(0, Math.max.apply(null, colY) - gap) + "px";
  }
  function scheduleTeaMasonry() {
    if (masonryRaf) return;
    if (window.requestAnimationFrame)
      masonryRaf = window.requestAnimationFrame(layoutTeaMasonry);
    else layoutTeaMasonry();
  }
  /* 카드를 누르면 그 자리에서 열립니다 (2026-12-25 CHOI).
     위에 열려 있던 카드가 접히며 클릭한 카드가 위아래로 밀려도,
     펼침 애니메이션이 끝날 때까지 클릭한 카드의 화면 위치를
     그대로 붙잡아 둡니다. 사용자가 직접 스크롤하면 바로 놓습니다. */
  var anchorCancel = null;
  function anchorCardInPlace(card, top) {
    if (!card || !window.requestAnimationFrame) return;
    if (anchorCancel) anchorCancel();
    var stop = false;
    var end = Date.now() + 500;
    function cancel() {
      stop = true;
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
      if (anchorCancel === cancel) anchorCancel = null;
    }
    anchorCancel = cancel;
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    (function step() {
      if (stop) return;
      var delta = card.getBoundingClientRect().top - top;
      if (Math.abs(delta) > 0.5) window.scrollBy(0, delta);
      if (Date.now() < end) window.requestAnimationFrame(step);
      else cancel();
    })();
  }
  /* 카드 높이가 바뀌면(펼침 애니메이션·사진 로딩·기록 폼) 다시 쌓습니다 */
  function watchTeaMasonry(list) {
    if (typeof ResizeObserver === "undefined") { scheduleTeaMasonry(); return; }
    if (masonryRO) masonryRO.disconnect();
    masonryRO = new ResizeObserver(function (entries) {
      var need = false;
      entries.forEach(function (e) {
        if (e.target === list) {
          if (Math.abs(list.clientWidth - masonryListW) > 1) need = true;
        } else need = true;
      });
      if (need) scheduleTeaMasonry();
    });
    masonryRO.observe(list);
    Array.prototype.forEach.call(list.children, function (el) {
      masonryRO.observe(el);
    });
    scheduleTeaMasonry();
  }

  /* 상단 고정 영역이 브랜드 헤더 바로 아래에 붙도록 헤더 높이를 재서
     CSS 변수(--guide-top)에 넣습니다. 헤더는 폰에서 두 줄이라
     글꼴·언어에 따라 높이가 달라집니다. */
  function syncHeaderHeight() {
    var header = $(".app-header");
    if (!header || typeof header.getBoundingClientRect !== "function") return;
    /* 헤더 글자도 함께 커지므로 실측 높이가 단계마다 달라집니다.
       다만 이 값을 쓰는 본문 여백과 sticky top 은
       확대되는 본문 안에 있어, 배율로 나눈 값을 넣어야 확대 후
       실제 위치가 헤더 바로 아래에 맞습니다. 반올림하면 아주
       크게에서 1px 가까이 어긋나므로 소수 그대로 넣습니다. */
    var zoom = 1;
    var df = document.documentElement.getAttribute("data-font");
    if (df === "large") zoom = 1.45;
    else if (df === "xlarge") zoom = 1.9;
    else if (df === "xxlarge") zoom = 2.35;
    else if (df === "xxxlarge") zoom = 2.8;
    /* 30% 확대는 길쭉한 폰만(2026-12-24 CHOI 정정). CSS 맨 아래
       길쭉한 폰 규칙과 같은 판정입니다. 노트·일반 폰은 원래 배율. */
    if (window.matchMedia &&
        window.matchMedia("(hover: none) and (pointer: coarse) and (max-aspect-ratio: 47/100)").matches)
      zoom *= 1.3;
    var h = header.getBoundingClientRect().height / zoom;
    if (!h || h <= 0) return;
    /* 폰 브라우저 주소창이 접혔다 펴질 때 resize가 연달아 오고
       실측값이 1px 안팎으로 흔들려 상단 메뉴(검색·칩 블록)가
       왔다갔다 했습니다. 의미 있는 변화(0.5px 초과)일 때만
       반영해 자리를 고정합니다. */
    if (syncHeaderHeight._last && Math.abs(syncHeaderHeight._last - h) <= 0.5) return;
    syncHeaderHeight._last = h;
    var root = document.documentElement;
    if (root && root.style && typeof root.style.setProperty === "function") {
      root.style.setProperty("--guide-top", h + "px");
      root.style.setProperty("--header-live", h + "px");
    }
  }

  /* 하단 메뉴 이름이 길어 두 줄이 될 것 같으면 그 이름의 폰트만
     줄여 한 줄로 맞춥니다(2026-12-28 CHOI). 짧은 이름은 원래 크기
     그대로이고, 언어·화면 폭이 바뀔 때마다 다시 재서 맞춥니다. */
  function fitTabbarLabels() {
    var spans = document.querySelectorAll(".tabbar .tab .tab-lines > span");
    for (var i = 0; i < spans.length; i++) {
      var span = spans[i];
      span.style.fontSize = "";
      var avail = span.clientWidth;
      if (!avail) continue; /* 상단 메뉴 화면에서는 하단 바가 숨겨져 있음 */
      /* 가운데 정렬이라 scrollWidth는 넘친 만큼을 절반만 세어 실제보다
         작게 나옵니다(Theecultuur의 r, Community의 y가 잘렸음).
         글자 범위(Range)의 실제 너비로 재고, 양옆 2px씩 여유를 둡니다. */
      var target = Math.max(0, avail - 4);
      var textWidth = function () {
        try {
          var range = document.createRange();
          range.selectNodeContents(span);
          return range.getBoundingClientRect().width;
        } catch (e) {
          return span.scrollWidth;
        }
      };
      var need = textWidth();
      if (need <= target) continue;
      var size = parseFloat(window.getComputedStyle(span).fontSize) || 0;
      if (!size) continue;
      for (var k = 0; k < 5 && need > target && size > 8; k++) {
        size = Math.max(8, Math.floor(size * target / need * 10) / 10);
        span.style.fontSize = size + "px";
        need = textWidth();
      }
    }
  }

  function bindViewToggle() {
    ["#viewToggle", "#storeViewToggle", "#bagViewToggle"].forEach(function (sel) {
      var btn = $(sel);
      if (!btn) return;
      btn.addEventListener("click", function () {
        viewPref = viewMode() === "grid2" ? "grid3" : "grid2";
        storeSet(VIEW_KEY, viewPref);
        applyViewMode();
      });
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(max-width: 899px), (hover: none) and (pointer: coarse) and (max-aspect-ratio: 59/100), (hover: none) and (pointer: coarse) and (max-height: 500px) and (min-aspect-ratio: 1/1)");
      var onChange = function () {
        if (!viewPref) applyViewMode();
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* 계열 버튼: 전체 → 녹차·우롱차·홍차·흑차(보이차)·백차·황차 → 화차·대용차·허브차·과일차
     가로 스크롤 없이 한눈에 보이도록 CSS(.chip-row.wrap)에서 줄바꿈합니다. */
  /* 내 보유·위시리스트·마셔봄만 보기 (2026-12-13 CHOI).
     계열 칩 아래 한 줄, 다시 누르면 해제되어 전체로 돌아갑니다. */
  function renderMarkChips() {
    var wrap = $("#markChips");
    if (!wrap || typeof MARK_KINDS === "undefined") return;
    var all = loadMarks();
    var counts = { owned: 0, wish: 0, tried: 0 };
    Object.keys(all).forEach(function (id) {
      if (!D.byId(id)) return;
      MARK_KINDS.forEach(function (k) { if (all[id] && all[id][k]) counts[k]++; });
    });
    wrap.innerHTML = "";
    MARK_KINDS.forEach(function (kind) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small mark-chip";
      btn.setAttribute("aria-pressed", String(guideState.mark === kind));
      btn.setAttribute("data-mark-chip", kind);
      btn.innerHTML = '<span class="mark-dot mark-' + kind + '" aria-hidden="true"></span>' +
        esc(t("marks." + kind)) + " (" + counts[kind] + ")";
      btn.addEventListener("click", function () {
        guideState.focus = null;
        guideState.mark = guideState.mark === kind ? null : kind;
        renderMarkChips();
        renderTeaList();
      });
      wrap.appendChild(btn);
    });
  }

  function renderFilterChips() {
    var wrap = $("#filterChips");
    if (!wrap) return;
    renderSortSelects();
    renderMarkChips();
    var items = groupChipItems();
    wrap.innerHTML = "";
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
      btn.setAttribute("aria-pressed", String(guideState.filter === item.id));
      btn.setAttribute("data-filter-chip", item.id);
      btn.textContent = item.name;
      btn.addEventListener("click", function () {
        guideState.focus = null;
        guideState.filter = item.id;
        renderFilterChips();
        renderTeaList();
        /* 카테고리를 바꾸면 목록 맨 위부터 보여 줍니다 (2026-12-16 CHOI).
           목록 길이가 달라져 이전 스크롤 위치가 맨 아래로 밀리는 것을 막습니다. */
        window.scrollTo(0, 0);
        window.requestAnimationFrame(function () { window.scrollTo(0, 0); });
      });
      wrap.appendChild(btn);
    });
  }

  /* 원산지 국가 이름 — 검색창에 나라 이름만 넣어도 그 나라 차가 나오게 합니다.
     나라마다 흔히 쓰는 다른 표기(영문·한글 약칭)도 함께 넣습니다. */
  var ORIGIN_ALIAS = {
    kr: "대한민국 코리아 Korea Republic of Korea",
    cn: "중국 China",
    tw: "대만 대만 Taiwan",
    jp: "일본 Japan",
    in: "인도 India",
    lk: "스리랑카 실론 Ceylon Sri Lanka",
    th: "태국 Thailand",
    vn: "베트남 Vietnam",
    np: "네팔 Nepal",
    ke: "케냐 Kenya",
    za: "남아공 남아프리카 South Africa",
    hk: "홍콩 Hong Kong",
    my: "말레이시아 Malaysia",
    ru: "러시아 Russia",
    tr: "튀르키예 터키 Türkiye Turkey",
    ma: "모로코 Morocco",
    eg: "이집트 Egypt",
    sd: "수단 Sudan",
    rw: "르완다 Rwanda",
    ar: "아르헨티나 Argentina",
    ie: "아일랜드 Ireland",
    uk: "영국 United Kingdom England Britain UK",
    de: "독일 Germany",
    fr: "프랑스 France",
    bg: "불가리아 Bulgaria 카잔루크 Kazanlak",
    co: "콜롬비아 Colombia 보고타 Bogota",
    it: "이탈리아 Italy 시칠리아 Sicily 제노바 Genoa",
    us: "미국 United States America",
    bo: "티베트 Tibet བོད",
    mn: "몽골 Mongolia Монгол"
  };

  function originText(item) {
    var c = (item && item.country) || null;
    if (!c && item && item.id && D.origin) c = D.origin[item.id] || null;
    if (!c) return "";
    var parts = [c.ko, c.en, c["zh-CN"], c["zh-TW"], c.yue, c.ja, c.code];
    if (c.code && ORIGIN_ALIAS[c.code]) parts.push(ORIGIN_ALIAS[c.code]);
    return parts
      .filter(function (v) {
        return !!v;
      })
      .join(" ");
  }

  /* 이름 검색은 표기 차이를 흡수합니다 — 병음 성조(lóngjǐng)·띄어쓰기·하이픈이
     달라도, 한자(龙井/龍井)로 쳐도 같은 차를 찾게 합니다. */
  function foldName(v) {
    return String(v || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[\s\-'’.·()（）]/g, "");
  }

  function nameHaystack(item) {
    return foldName(
      [
        item.name,
        item.sub,
        item.hz,
        item.hs,
        item.rom,
        item.hanja,
        (item.alias || []).join(" "),
        (item.varieties || []).join(" ")
      ].join(" ")
    );
  }

  function haystack(item) {
    var rd = (typeof window !== "undefined" && window.TEAFaiReading && window.TEAFaiReading[item.id]) || {};
    return [
      item.name,
      item.sub,
      item.oneLine,
      item.process,
      item.story,
      rd.history,
      rd.terroir,
      rd.sensory,
      rd.chemistry,
      rd.story,
      item.origin,
      originText(item),
      item.flavor,
      item.pairing,
      item.keep,
      item.brewTip,
      item.rounds,
      item.groupName,
      (item.alias || []).join(" "),
      (item.varieties || []).join(" "),
      D.searchText(item.id)
    ]
      .join(" ")
      .toLowerCase();
  }

  /* 원산지 배지 — 차 데이터의 country(4개 언어 + 광동어) 를 그대로 씁니다 */
  function countryName(item) {
    var c = item.country;
    if (!c) return "";
    return c[lang] || c.en || c["zh-TW"] || c.ko || "";
  }

  function photoSrc(photo) {
    /* f가 http(s) 주소면 자유 라이선스 원본(Wikimedia 등)을 그대로 씁니다 */
    if (/^(https?:\/\/|data:)/.test(photo.f)) return photo.f;
    return "images/teas/" + photo.f;
  }

  /* 목록·작은 카드용 썸네일 (2026-12-19 CHOI): 목록에서는 480px 작은
     파일을 먼저 보여주고, 차를 눌러 들어간 상세·줌인·저장에서는 기존
     2048px 큰 사진을 씁니다. 썸네일 img도 data-save-photo를 그대로 달아
     우클릭·길게 누르기 금지 등 사진 보호가 똑같이 적용됩니다. */
  function thumbSrc(photo) {
    if (!photo || /^(https?:\/\/|data:)/.test(photo.f)) return photoSrc(photo);
    return "images/teas-thumb/" + photo.f;
  }

  /* 사진별 맞춤 확대 — 흰 여백이 많은 사진은 PHOTOS의 z(배율)와
     fx/fy(초점, 0~1)를 적어 원 안에 잎이 꽉 차게 합니다. 기본 1.35배 */
  function photoZoom(photo) {
    return photo && photo.z ? photo.z : 1.35;
  }
  function photoStyle(photo) {
    if (!photo || (!photo.z && photo.fx == null && photo.fy == null)) return "";
    var fx = photo.fx == null ? 50 : Math.round(photo.fx * 100);
    var fy = photo.fy == null ? 50 : Math.round(photo.fy * 100);
    return ' style="transform:scale(' + photoZoom(photo) + ");transform-origin:" + fx + "% " + fy + '%"';
  }

  /* 사진 출처는 라이선스 의무인 경우(CC BY·CC BY-SA)에만 최소로 적습니다.
     CC0·Public domain·본인 제공 사진은 표기하지 않습니다(2026-12-14 CHOI). */
  function photoNeedsCredit(p) {
    return /^CC BY/.test((p && p.lic) || "");
  }
  /* 생성 이미지처럼 별도 출처·라이선스 정보가 없는 exact 사진은
     티키피디아 출처로 표시합니다. 유사·계열 사진과 CC BY 의무 표기는 그대로 둡니다. */
  function photoTag(p) {
    if (p && p.m === "exact" && !p.lic && !p.cr && !p.pg) return t("photo.teakipediaSource");
    return p && p.m === "exact" ? t("photo.exact") : p && p.m === "similar" ? t("photo.similar") : t("photo.family");
  }
  var PHOTO_ZOOM_HINT = {
    ko: "줌인해서 선명한 찻잎을 감상하세요.",
    en: "Zoom in to admire the tea leaves in crisp detail.",
    "zh-CN": "放大欣赏清晰的茶叶。",
    "zh-TW": "放大欣賞清晰的茶葉。",
    ja: "ズームインして、鮮明な茶葉をお楽しみください。",
    hi: "ज़ूम इन करके चाय की पत्तियों को स्पष्ट रूप से देखें।",
    yue: "放大嚟欣賞清晰嘅茶葉。",
    ar: "كبّر الصورة للاستمتاع بأوراق الشاي بوضوح.",
    vi: "Phóng to để ngắm lá trà rõ nét.",
    fr: "Zoomez pour admirer les feuilles de thé en toute netteté.",
    th: "ซูมเข้าเพื่อชมใบชาอย่างคมชัด",
    es: "Amplía para admirar las hojas de té con nitidez.",
    ru: "Увеличьте, чтобы рассмотреть чайные листья во всей чёткости.",
    tur: "Çay yapraklarını net bir şekilde görmek için yakınlaştırın.",
    it: "Ingrandisci per ammirare le foglie di tè in tutta la loro nitidezza.",
    ms: "Zum masuk untuk menghayati daun teh dengan jelas.",
    sw: "Kuza ili kufurahia majani ya chai kwa uwazi.",
    my: "လက်ဖက်ရွက်များကို ရှင်းလင်းစွာ ကြည့်ရှုရန် ချဲ့ကြည့်ပါ။",
    km: "ពង្រីកដើម្បីមើលស្លឹកតែឱ្យច្បាស់។",
    mn: "Цайны навчийг тод харахын тулд томруулна уу.",
    ind: "Perbesar untuk menikmati daun teh dengan jelas.",
    tl: "I-zoom in upang humanga sa malinaw na dahon ng tsaa.",
    pt: "Amplie para apreciar as folhas de chá com nitidez.",
    he: "הגדילו כדי ליהנות מעלי התה בחדות.",
    de: "Zoomen Sie hinein, um die Teeblätter in scharfen Details zu bewundern.",
    sv: "Zooma in för att beundra tebladen i skarp detalj.",
    da: "Zoom ind for at beundre tebladene i skarp detalje.",
    nl: "Zoom in om de theebladeren scherp te bewonderen.",
    pl: "Powiększ, aby podziwiać liście herbaty w wyraźnych szczegółach.",
    fi: "Lähentä ihaillaksesi teenlehtiä terävästi.",
    si: "තේ කොළ පැහැදිලි විස්තරයෙන් අගය කිරීමට විශාලනය කරන්න.",
    bn: "জুম ইন করে স্পষ্ট বিস্তারিতভাবে চা পাতা উপভোগ করুন।"
  };
  function teaPhotoHtml(item) {
    var p = item.photo;
    if (!p) return "";
    var tag = photoTag(p);
    var credit = "";
    if (photoNeedsCredit(p)) {
      var artist = p.cr || (p.pg ? p.pg.split("/")[2] : "—");
      var lic = p.lu
        ? '<a href="' + esc(p.lu) + '" target="_blank" rel="noopener">' + esc(p.lic || "") + "</a>"
        : esc(p.lic || "");
      var src = p.pg
        ? ' · <a href="' + esc(p.pg) + '" target="_blank" rel="noopener">' + esc(t("photo.source")) + "</a>"
        : "";
      credit = '<span class="ph-credit">' + esc(artist) + (lic ? " \u00b7 " + lic : "") + src + "</span>";
    }
    /* 원본 사진 주소를 img src에 직접 넣지 않습니다. 합성본이 준비되기 전
       길게 눌러 저장해도 전체 찻잎 원본이 나가지 않도록, 화면 표시는
       배경으로 하고 저장 대상 img는 투명 자리표시자로 둡니다. */
    var fx = p.fx == null ? 50 : Math.round(p.fx * 100);
    var fy = p.fy == null ? 50 : Math.round(p.fy * 100);
    return (
      '<figure class="tea-photo">' +
      /* 큰 사진 주소는 data-bg에만 둡니다. 접힌 카드 554장에 background-image를
         바로 넣으면 보이지도 않는 2048px 사진(장당 약 1.8MB)을 전부 받으려 해
         첫 로딩이 수십 초로 늘어납니다. 카드를 펼칠 때 prepareOpenTeaPhoto가
         그 한 장만 배경으로 겁니다 (2026-12-19 CHOI 로딩 보고). */
      '<span class="photo-circle detail-circle"><span class="detail-photo-bg" data-bg="' +
      esc(photoSrc(p)) +
      '" style="--base-zoom:' + photoZoom(p) + ';transform-origin:' + fx + '% ' + fy + '%"></span>' +
      '<img class="direct-save-photo" data-save-photo="' + esc(item.id) +
      '" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==" alt="' +
      esc(item.name) +
      '" width="1120" height="1120" /><span class="detail-photo-mask" aria-hidden="true"></span></span>' +
      '<figcaption><span class="ph-zoom-hint">' +
      esc(PHOTO_ZOOM_HINT[lang] || PHOTO_ZOOM_HINT.en) +
      '</span><span class="ph-tag">' +
      esc(tag) +
      "</span>" +
      credit +
      "</figcaption></figure>"
    );
  }


  /* 웹에서 사진을 직접 저장(우클릭·길게 누르기)해도 사진 자체 워터마크 한 겹과
     출처 표기가 함께 남도록, 펼친 상세 사진은 합성본으로 바꿔 둡니다. 썸네일은 직접
     저장하려는 순간 같은 합성본을 만들어 내려받습니다(2026-12-16 CHOI). */
  var directSavePhotoCache = {};
  function photoSourceText(item) {
    var p = item && item.photo;
    if (!p) return t("photo.teakipediaSource");
    if (p.m === "exact" && !p.lic && !p.cr && !p.pg) return t("photo.teakipediaSource");
    var artist = p.cr || (p.pg ? p.pg.split("/")[2] : "");
    var bits = [];
    if (artist) bits.push(artist);
    if (p.lic) bits.push(p.lic);
    bits.push(photoTag(p));
    return "Source: " + bits.join(" · ");
  }
  function svgDirectSavePhoto(item) {
    var p = item.photo;
    var href = photoSrc(p);
    try { href = new URL(href, window.location.href).href; } catch (e) {}
    var xmlEsc = function (v) {
      return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    };
    var zoom = photoZoom(p);
    var w = 2048 * zoom, h = 2048 * zoom;
    var fx = p.fx == null ? 0.5 : p.fx, fy = p.fy == null ? 0.5 : p.fy;
    var source = xmlEsc(photoSourceText(item));
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="2048" height="2382" viewBox="0 0 2048 2382">' +
      '<defs><clipPath id="c"><circle cx="1024" cy="1024" r="1024"/></clipPath></defs>' +
      '<g clip-path="url(#c)"><rect width="2048" height="2048" fill="#fff"/>' +
      '<image x="' + (1024 - fx * w) + '" y="' + (1024 - fy * h) + '" width="' + w + '" height="' + h +
      '" preserveAspectRatio="xMidYMid slice" href="' + xmlEsc(href) + '" xlink:href="' + xmlEsc(href) + '"/></g>' +
      '<circle cx="1024" cy="1024" r="1022" fill="none" stroke="rgba(90,90,90,0.35)" stroke-width="4"/>' +
      '<rect x="401" y="2133" width="1247" height="165" rx="82" fill="#202622"/>' +
      '<text x="1024" y="2237" text-anchor="middle" font-family="sans-serif" font-size="80" font-weight="700" fill="#fff">' + source + '</text>' +
      '<desc>' + xmlEsc(teaSourcesPlainText(item)) + '</desc></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function makeDirectSavePhoto(item) {
    if (!item || !item.photo || typeof document === "undefined") return Promise.resolve(null);
    var key = item.id + "|" + lang + "|" + photoSrc(item.photo);
    if (directSavePhotoCache[key]) return directSavePhotoCache[key];
    directSavePhotoCache[key] = new Promise(function (resolve) {
      var img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = function () {
        try {
          var W = 2048, H = 2382, cx = W / 2, cy = 1024, d = 2048;
          var canvas = document.createElement("canvas");
          canvas.width = W;
          canvas.height = H;
          var ctx = canvas.getContext("2d");
          var fontStack = '"Pretendard Variable", Pretendard, "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
          /* 원 바깥은 투명하게 비워 둥근 동그라미 안쪽 보이는 만큼만
             다운로드됩니다. 아래 Source 표기만 함께 남습니다. */
          ctx.clearRect(0, 0, W, H);
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
          ctx.clip();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(cx - d / 2, cy - d / 2, d, d);
          if ("filter" in ctx) ctx.filter = "saturate(1.18) contrast(1.07) brightness(1.01)";
          var pz = photoZoom(item.photo);
          var scale = Math.max(d / img.naturalWidth, d / img.naturalHeight) * pz;
          var dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
          var sq = Math.min(img.naturalWidth, img.naturalHeight);
          var fpx = ((img.naturalWidth - sq) / 2 + (item.photo.fx != null ? item.photo.fx : 0.5) * sq) * scale;
          var fpy = ((img.naturalHeight - sq) / 2 + (item.photo.fy != null ? item.photo.fy : 0.5) * sq) * scale;
          ctx.drawImage(img, cx - fpx, cy - fpy, dw, dh);
          ctx.filter = "none";
          /* 워터마크는 사진 자체에 새긴 한 겹만 남깁니다. 합성본에 또
             그리면 두 겹으로 보입니다(2026-12-16 CHOI). */
          ctx.restore();
          ctx.beginPath();
          ctx.arc(cx, cy, d / 2 - 1, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(90,90,90,0.35)";
          ctx.lineWidth = 4;
          ctx.stroke();
          /* 출처 표기 알약 */
          var source = photoSourceText(item);
          var size = 80;
          ctx.font = "700 " + size + "px " + fontStack;
          var lines = canvasWrap(ctx, source, 1870, 2);
          while (size > 58 && lines.some(function (ln) { return ctx.measureText(ln).width > 1870; })) {
            size -= 4;
            ctx.font = "700 " + size + "px " + fontStack;
            lines = canvasWrap(ctx, source, 1870, 2);
          }
          var textW = Math.max.apply(null, lines.map(function (ln) { return ctx.measureText(ln).width; }));
          var pillW = Math.min(1958, Math.ceil(textW) + 142);
          var pillH = lines.length * 98 + 67;
          var pillX = (W - pillW) / 2, pillY = 2215 - pillH / 2;
          canvasRoundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
          ctx.fillStyle = "#202622";
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          lines.forEach(function (ln, i) {
            ctx.fillText(ln, cx, 2215 + (i - (lines.length - 1) / 2) * 98);
          });
          resolve(pngWithSourcesText(canvas.toDataURL("image/png"),
            teaSourcesPlainText(item)));
        } catch (e) {
          resolve(svgDirectSavePhoto(item));
        }
      };
      img.onerror = function () { resolve(svgDirectSavePhoto(item)); };
      img.src = photoSrc(item.photo);
    });
    return directSavePhotoCache[key];
  }
  function prepareDirectSavePhoto(img) {
    if (!img || img.getAttribute("data-direct-save-ready")) return;
    var item = D.byId(img.getAttribute("data-save-photo"));
    if (!item) return;
    makeDirectSavePhoto(item).then(function (url) {
      if (!url || !img.isConnected) return;
      img.src = url;
      img.removeAttribute("style");
      img.setAttribute("data-direct-save-ready", "1");
      var figure = img.closest ? img.closest(".tea-photo") : null;
      if (figure) figure.classList.add("save-ready");
    });
  }
  function prepareOpenTeaPhoto(card) {
    if (!card) return;
    var bg = card.querySelector(".detail-photo-bg[data-bg]");
    if (bg && !bg.style.backgroundImage) {
      bg.style.backgroundImage = 'url("' + bg.getAttribute("data-bg") + '")';
    }
    var img = card.querySelector(".tea-photo img[data-save-photo]");
    if (img) prepareDirectSavePhoto(img);
  }
  if (typeof document !== "undefined" && !document.__teakipediaDirectSavePhoto) {
    document.__teakipediaDirectSavePhoto = true;
    document.addEventListener("dragstart", function (e) {
      if (e.target && e.target.closest && e.target.closest("img[data-save-photo]")) e.preventDefault();
    });
    document.addEventListener("contextmenu", function (e) {
      var img = e.target && e.target.closest ? e.target.closest("img[data-save-photo]") : null;
      if (!img) return;
      var item = D.byId(img.getAttribute("data-save-photo"));
      if (!item) return;
      e.preventDefault();
      /* 그림 길게 눌러 다운로드는 관리자 기기만 (2026-12-19 CHOI).
         비관리자(무료·구독 회원 포함)는 기본 메뉴도 다운로드도 없이 막습니다.
         카드 저장·공유(다우부터)는 별도 기능이라 그대로 둡니다. */
      if (!isOwnerDevice()) return;
      makeDirectSavePhoto(item).then(function (url) {
        if (!url) return;
        var a = document.createElement("a");
        a.href = url;
        a.download = "티키피디아-" + String(item.name || item.id).replace(/[\\/:*?"<>|]/g, "") + (url.indexOf("data:image/svg") === 0 ? ".svg" : ".png");
        document.body.appendChild(a);
        a.click();
        a.remove();
      });
    });
  }


  /* 차 상세 사진 줌 (2026-12-19 테스터 피드백): 사진 레이어를 표시 크기보다
     크게(4배) 렌더링해 두고 마스크를 덮으므로, 탭·핀치로 줌인해도
     2048 원본 해상도가 그대로 살아납니다. */
  if (typeof document !== "undefined" && !document.__teakipediaPhotoZoom) {
    document.__teakipediaPhotoZoom = true;
    var zoomState = new WeakMap();
    function stageState(stage) {
      var s = zoomState.get(stage);
      if (!s) { s = { zoom: 1, panX: 0, panY: 0, pointers: {}, pinchDist: 0, moved: 0, downAt: 0 }; zoomState.set(stage, s); }
      return s;
    }
    function applyZoom(stage, s) {
      var r = stage.getBoundingClientRect();
      var maxPan = r.width * Math.max(0, s.zoom - 1) / 2 + 40;
      s.panX = Math.max(-maxPan, Math.min(maxPan, s.panX));
      s.panY = Math.max(-maxPan, Math.min(maxPan, s.panY));
      if (s.zoom <= 1.01) { s.zoom = 1; s.panX = 0; s.panY = 0; }
      stage.style.setProperty("--user-zoom", s.zoom);
      stage.style.setProperty("--pan-x", s.panX + "px");
      stage.style.setProperty("--pan-y", s.panY + "px");
      stage.classList.toggle("is-zoomed", s.zoom > 1.01);
    }
    document.addEventListener("pointerdown", function (e) {
      var stage = e.target && e.target.closest ? e.target.closest(".detail-circle") : null;
      if (!stage) return;
      var s = stageState(stage);
      s.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      s.moved = 0; s.downAt = Date.now();
      var pts = Object.values(s.pointers);
      if (pts.length === 2) {
        s.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        stage.classList.add("is-pinching");
      }
      if (s.zoom > 1.01 || pts.length === 2) { try { stage.setPointerCapture(e.pointerId); } catch (err) {} }
    });
    document.addEventListener("pointermove", function (e) {
      var stage = e.target && e.target.closest ? e.target.closest(".detail-circle") : null;
      if (!stage) return;
      var s = stageState(stage);
      var prev = s.pointers[e.pointerId];
      if (!prev) return;
      var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
      s.moved += Math.abs(dx) + Math.abs(dy);
      s.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var pts = Object.values(s.pointers);
      if (pts.length === 2 && s.pinchDist > 0) {
        var dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        s.zoom = Math.max(1, Math.min(4, s.zoom * dist / s.pinchDist));
        s.pinchDist = dist;
        s.panX += dx / 2; s.panY += dy / 2;
        applyZoom(stage, s);
        e.preventDefault();
      } else if (pts.length === 1 && s.zoom > 1.01) {
        s.panX += dx; s.panY += dy;
        applyZoom(stage, s);
        e.preventDefault();
      }
    }, { passive: false });
    function endPointer(e) {
      var stage = e.target && e.target.closest ? e.target.closest(".detail-circle") : null;
      if (!stage) return;
      var s = stageState(stage);
      var wasPinch = Object.keys(s.pointers).length > 1;
      delete s.pointers[e.pointerId];
      if (Object.keys(s.pointers).length < 2) stage.classList.remove("is-pinching");
      if (e.type === "pointerup" && !wasPinch && s.moved < 8 && Date.now() - s.downAt < 450) {
        s.zoom = s.zoom > 1.01 ? 1 : 2.5;
        s.panX = 0; s.panY = 0;
        applyZoom(stage, s);
      }
    }
    document.addEventListener("pointerup", endPointer);
    document.addEventListener("pointercancel", endPointer);
  }

  /* 품종별 읽을거리 — reading.js 의 본문. 한국어는 TEAFaiReading,
     영어·중국어 간체는 TEAFaiReadingI18n 에 있습니다(대표 차종부터 채우는 중).
     상세 화면에서는 해당 언어 본문이 없으면 영어 본문으로라도 보여 줍니다
     (중국어권은 간체 본문 우선). 별도 카드로 띄우지 않고 원래 상세 섹션
     흐름에 같은 폼으로 섞어 넣으며, 기존 필드(이름과 유래·향미 노트)와
     겹치는 내용은 한곳으로 합칩니다. */
  function readingBody(item, code) {
    if (typeof window === "undefined" || !item || item.kind === "group") return null;
    if (code === "ko") {
      var ko = window.TEAFaiReading;
      return (ko && ko[item.id]) || null;
    }
    var i18n = window.TEAFaiReadingI18n;
    var byLang = i18n && i18n[code];
    return (byLang && byLang[item.id]) || null;
  }
  function readingFor(item) {
    if (lang === "ko") return readingBody(item, "ko");
    if (lang === "zh-CN") return readingBody(item, "zh-CN") || readingBody(item, "en");
    /* 번체·광동어는 전용 팩 본문이 있으면 그것을, 없으면 간체 변환을 보여 줍니다. */
    if (lang === "zh-TW") {
      return readingBody(item, "zh-TW") || hanConvBody(readingBody(item, "zh-CN")) || readingBody(item, "en");
    }
    if (lang === "yue") {
      return readingBody(item, "yue") || hanConvBody(readingBody(item, "zh-CN")) || readingBody(item, "en");
    }
    return readingBody(item, lang) || readingBody(item, "en");
  }
  /* 성분·화학 보완 — 다섯 섹션 읽을거리가 없는 차(2026-12-14 기준 한국어 193종,
     영어·중국어 본문은 대표 60종만 있어 그 외 전부)는 상세의 "성분과 화학·카페인"
     칸에 카페인 수치만 나왔습니다(CHOI 지적, 예: 구화 불차). 읽을거리 본문이
     없는 차에는 분류·산화도·제다·향미 특성에 맞는 성분·화학 설명을 여기서
     채워 넣습니다. 새 차가 추가돼도 칸이 비지 않습니다. 건강 효능은 단정하지
     않고 성분 사실만 적습니다. 번체·광동어는 간체 문장을 변환해 보여 줍니다. */
  var CHEM_SPECIFIC = {
    "green-jiuhua-focha": [
      "구화산의 어린 잎을 가볍게 덖어 살청한 녹차라, 효소가 멈춰 산화가 막히고 카테킨이 많이 남아 맑은 떫음이 맛의 뼈대를 이룹니다. 아미노산의 감칠맛과 단맛이 그 떫음을 눌러, 청향과 옅은 꽃향이 차분하게 이어지는 균형이 됩니다.",
      "Young leaves from Mount Jiuhua are lightly pan-fired to stop the enzymes, so oxidation is prevented and much of the catechins remain, giving a clear astringency that forms the backbone of the flavor. Amino acids add umami and sweetness that soften that astringency, leaving the calm balance of green aroma and faint flowers.",
      "九华山的嫩叶轻炒杀青，酶被止住、氧化被阻断，儿茶素保留较多，清爽的涩味成为滋味的骨架。氨基酸的鲜味与甜味压住涩感，形成青香带淡花香的沉静平衡。"
    ],
    "etc-yaupon": [
      "감탕나무과 식물의 잎이라 차의 카테킨·테아닌 대신 카페인과 소량의 테오브로민이 각성 성분입니다. 폴리페놀의 떫음은 차보다 약해 부드럽게 마실 수 있습니다.",
      "As a holly leaf rather than tea, its stimulants are caffeine with a little theobromine instead of tea catechins and theanine. Its polyphenol astringency is milder than tea, so it drinks softly.",
      "它是冬青科植物的叶，提神成分是咖啡因和少量可可碱，而不是茶的儿茶素与茶氨酸。多酚的涩感比茶弱，口感柔和。"
    ],
    "etc-guayusa": [
      "감탕나무과 식물의 잎으로, 카페인과 소량의 테오브로민이 들어 있고 테아닌도 보고돼 있습니다. 차의 카테킨 중심 구성과는 달라 떫음이 적고 단맛이 둥글게 느껴집니다.",
      "A holly leaf containing caffeine with a little theobromine, and theanine has also been reported in it. Unlike catechin-centered tea, it is low in astringency and roundly sweet.",
      "它是冬青科植物的叶，含咖啡因和少量可可碱，也有茶氨酸的报道。与以儿茶素为中心的茶不同，它涩感低、甜味圆润。"
    ],
    "etc-coffee-leaf": [
      "커피나무 잎에는 카페인과 클로로겐산, 망기페린 같은 폴리페놀이 들어 있습니다. 커피콩보다 카페인은 적고, 떫음과 풀향이 차에 가까운 인상을 줍니다.",
      "Coffee leaves contain caffeine and polyphenols such as chlorogenic acid and mangiferin. They carry less caffeine than coffee beans, with an astringency and green aroma closer to tea.",
      "咖啡叶含咖啡因，以及绿原酸、芒果苷等多酚。咖啡因比咖啡豆少，涩感与青草香更接近茶。"
    ],
    "etc-cacao": [
      "카카오의 각성 성분은 카페인보다 테오브로민이 중심이고, 플라바놀 같은 폴리페놀이 쌉싸름한 맛을 만듭니다. 볶는 과정에서 피라진류가 생겨 초콜릿 같은 고소한 향이 납니다.",
      "Cacao's main stimulant is theobromine rather than caffeine, and polyphenols such as flavanols give its bitterness. Roasting creates pyrazines, the source of its chocolate-like roasted aroma.",
      "可可的主要提神成分是可可碱而非咖啡因，黄烷醇等多酚带来苦味。烘焙产生的吡嗪类是巧克力般香气的来源。"
    ],
    "blend-dahonggan": [
      "숙보이차의 후발효 성분 위에 홍귤 껍질의 헤스페리딘과 리모넨 등 감귤 정유 성분이 겹쳐집니다. 껍질과 차가 함께 익으며 향기 성분이 서로 스며들어, 떫음은 줄고 감귤 향이 남습니다.",
      "Over the post-fermented compounds of ripe pu-erh sit hesperidin and citrus oils such as limonene from the tangerine peel. As peel and tea age together their aromatics mingle, softening astringency and leaving a citrus scent.",
      "熟普洱的后发酵成分之上，叠加了红橘皮的橙皮苷与柠檬烯等柑橘精油。皮与茶一同陈化，香气互相渗透，涩感减弱而柑橘香留下。"
    ],
    "herb-lily": [
      "백합 꽃잎의 플라보노이드와 다당류가 은은한 단맛과 매끄러운 질감을 만듭니다. 수술의 꽃가루를 떼어 내고 말리면 쓴맛이 줄고 꽃향만 남습니다.",
      "Flavonoids and polysaccharides in the lily petals give a gentle sweetness and smooth texture. Removing the pollen-bearing stamens before drying reduces bitterness and leaves the floral scent.",
      "百合花瓣的黄酮类与多糖带来淡淡的甜味和顺滑质感。去掉带花粉的雄蕊再干燥，苦味减少，只留花香。"
    ],
    "herb-azalea": [
      "진달래 꽃잎의 안토시아닌이 연분홍 수색을, 플라보노이드가 은은한 꽃향과 가벼운 단맛을 만듭니다. 꽃받침과 수술을 정리하고 꽃잎만 쓰는 것이 보통입니다.",
      "Anthocyanins in the azalea petals give the pale pink liquor, and flavonoids the gentle floral scent and light sweetness. Only the petals are used, with calyx and stamens removed.",
      "杜鹃花瓣的花青素带来浅粉汤色，黄酮类带来淡淡花香与轻甜。通常只用花瓣，去掉花萼与雄蕊。"
    ],
    "herb-senna": [
      "번사엽의 센노사이드 성분은 장 운동에 영향을 주는 것으로 알려져 있어, 양과 빈도를 조심해야 하는 재료입니다. 맛은 담담하고 쓴맛이 조금 남습니다.",
      "Senna leaf contains sennosides, known to affect bowel movement, so amount and frequency need care. The taste is plain with a little bitterness.",
      "番泻叶含番泻苷，已知会影响肠道蠕动，用量与频率需谨慎。滋味平淡，带一点苦味。"
    ],
    "herb-hongqiaomei": [
      "작은 꽃송이의 안토시아닌 색소가 연한 분홍빛 수색을 만듭니다. 향기 성분은 많지 않아 향보다 색과 모양을 즐기는 꽃차입니다.",
      "Anthocyanin pigments in the small blossoms give the pale pink liquor. Aromatic compounds are few, so this is a flower tea enjoyed for color and shape more than scent.",
      "小花朵的花青素色素带来浅粉汤色。香气成分不多，是重在欣赏颜色与形态的花茶。"
    ],
    "herb-jiaogulan": [
      "교고람에는 지페노사이드라 불리는 사포닌 성분이 들어 있어 쌉싸름하면서도 단맛이 뒤에 남습니다. 차나무 잎이 아니라 덩굴식물의 잎입니다.",
      "Jiaogulan contains saponins called gypenosides, giving a bittersweet taste with sweetness in the finish. It is a vine leaf, not tea leaf.",
      "绞股蓝含称为绞股蓝皂苷的皂苷成分，微苦而回甘。它是藤本植物的叶，不是茶树叶。"
    ],
    "herb-honeysuckle": [
      "금은화에는 클로로겐산과 루테올린 같은 폴리페놀이 들어 있습니다. 꽃봉오리를 말려 우린 수색은 연하고, 향은 맑은 꽃향에 가깝습니다.",
      "Honeysuckle contains polyphenols such as chlorogenic acid and luteolin. The dried buds brew a pale liquor with a clear floral scent.",
      "金银花含绿原酸、木犀草素等多酚。干花蕾泡出的汤色浅淡，香气清雅如花香。"
    ],
    "herb-calendula": [
      "금잔화 꽃잎의 카로티노이드(루테인 등)가 노란 수색을, 플라보노이드가 은은한 쓴맛과 향을 만듭니다.",
      "Carotenoids such as lutein in the calendula petals give the yellow liquor, and flavonoids its gentle bitterness and scent.",
      "金盏花瓣的类胡萝卜素（如叶黄素）带来黄色汤色，黄酮类带来淡淡的苦味与香气。"
    ],
    "herb-carnation": [
      "카네이션 꽃잎의 안토시아닌이 분홍빛 수색을 만들고, 소량의 유제놀 같은 향기 성분이 정향에 가까운 향을 냅니다.",
      "Anthocyanins in the carnation petals give the pink liquor, and aromatic compounds such as a little eugenol give a clove-like scent.",
      "康乃馨花瓣的花青素带来粉色汤色，少量丁香酚等香气成分带来近似丁香的香气。"
    ],
    "herb-kuding": [
      "고정은 트리테르페노이드 사포닌과 클로로겐산이 강한 쓴맛을 만드는 재료입니다. 쓴맛 뒤에 단맛이 남는 것이 특징입니다.",
      "Kuding's strong bitterness comes from triterpenoid saponins and chlorogenic acid, with sweetness returning after the bitterness.",
      "苦丁的强苦味来自三萜皂苷与绿原酸，苦后回甘是其特点。"
    ],
    "herb-lotus-seed-heart": [
      "연자심에는 리엔시닌 같은 알칼로이드가 들어 있어 또렷한 쓴맛이 납니다. 적은 양으로도 맛이 강해 양 조절이 중요합니다.",
      "Lotus plumule contains alkaloids such as liensinine, giving a clear bitterness. A little goes a long way, so amount matters.",
      "莲子心含莲心碱等生物碱，苦味明显。用量虽少味道却强，需注意分量。"
    ],
    "herb-luobuma": [
      "나포마 잎에는 루틴·퀘르세틴 같은 플라보노이드가 들어 있습니다. 떫음은 약하고 담담한 풀향이 남습니다.",
      "Luobuma leaves contain flavonoids such as rutin and quercetin, with mild astringency and a plain green scent.",
      "罗布麻叶含芦丁、槲皮素等黄酮类，涩感弱，留有平淡的青草香。"
    ],
    "herb-peony-flower": [
      "모란 꽃잎의 안토시아닌과 플라보노이드가 분홍빛 수색과 은은한 꽃향을 만듭니다.",
      "Anthocyanins and flavonoids in the peony petals give the pink liquor and gentle floral scent.",
      "牡丹花瓣的花青素与黄酮类带来粉色汤色与淡淡花香。"
    ],
    "herb-lemon-slice": [
      "레몬의 구연산이 새콤한 맛을, 껍질의 헤스페리딘과 리모넨이 감귤 향과 쌉싸름함을 만듭니다. 말리는 과정에서 비타민 C는 줄어듭니다.",
      "Citric acid gives the tartness, while hesperidin and limonene in the peel give citrus scent and bitterness. Vitamin C decreases during drying.",
      "柠檬酸带来酸味，皮中的橙皮苷与柠檬烯带来柑橘香与微苦。干燥过程中维生素C会减少。"
    ],
    "herb-apple-blossom": [
      "사과꽃의 플라보노이드와 폴리페놀이 연한 수색과 은은한 꽃향을 만듭니다. 향은 옅고 단맛이 가볍게 남습니다.",
      "Flavonoids and polyphenols in apple blossom give a pale liquor and gentle floral scent, with light sweetness.",
      "苹果花的黄酮类与多酚带来浅淡汤色与淡淡花香，甜味轻盈。"
    ],
    "herb-hawthorn": [
      "산사 열매의 유기산이 새콤한 맛을, 플라보노이드와 프로시아니딘이 쌉싸름한 떫음을 만듭니다.",
      "Organic acids in hawthorn fruit give tartness, and flavonoids and procyanidins a bittersweet astringency.",
      "山楂果的有机酸带来酸味，黄酮类与原花青素带来微苦的涩感。"
    ],
    "herb-sanbaozha": [
      "진피의 헤스페리딘과 감귤 정유, 절인 올리브의 소금과 유기산이 겹쳐 짭조름하고 새콤한 맛이 됩니다. 오래 숙성하며 향이 서로 스며듭니다.",
      "Hesperidin and citrus oils from the aged peel meet salt and organic acids from the pickled olive, giving a salty-tart taste. Long aging lets the aromatics mingle.",
      "陈皮的橙皮苷与柑橘精油，遇上腌橄榄的盐与有机酸，形成咸酸滋味。久藏使香气互相渗透。"
    ],
    "herb-sanqi-flower": [
      "삼칠화에는 진세노사이드류 사포닌이 들어 있어 쌉싸름한 맛 뒤에 단맛이 남습니다. 뿌리가 아닌 꽃을 쓰는 재료입니다.",
      "Sanqi flowers contain ginsenoside-type saponins, leaving sweetness after a bittersweet taste. The flower, not the root, is used.",
      "三七花含人参皂苷类皂苷，微苦而回甘。用的是花，不是根。"
    ],
    "herb-peach-blossom": [
      "복숭아꽃의 플라보노이드가 연분홍 수색과 은은한 꽃향을 만듭니다. 향은 옅고 맛은 담담합니다.",
      "Flavonoids in peach blossom give a pale pink liquor and gentle floral scent; the taste is plain and light.",
      "桃花黄酮类带来浅粉汤色与淡淡花香，滋味平淡轻盈。"
    ],
    "herb-xinhui-chenpi": [
      "진피의 헤스페리딘과 리모넨 등 감귤 정유 성분이 향과 쌉싸름함을 만듭니다. 오래 말리고 숙성할수록 정유의 자극은 줄고 향이 둥글어집니다.",
      "Hesperidin and citrus oils such as limonene give chenpi its scent and bitterness. Longer aging softens the sharpness of the oils and rounds the aroma.",
      "陈皮的橙皮苷与柠檬烯等柑橘精油带来香气与微苦。陈放越久，精油的刺激越弱，香气越圆润。"
    ],
    "herb-china-rose": [
      "월계화 꽃잎의 안토시아닌이 붉은 수색을, 탄닌 성분이 가벼운 떫음을 만듭니다.",
      "Anthocyanins in the China rose petals give the red liquor, and tannins a light astringency.",
      "月季花瓣的花青素带来红色汤色，单宁带来轻微涩感。"
    ],
    "herb-bamboo-leaf": [
      "죽엽에는 플라보노이드가 들어 있어 연한 수색과 맑은 풀향을 만듭니다. 떫음은 약한 편입니다.",
      "Bamboo leaves contain flavonoids, giving a pale liquor and clear green scent with mild astringency.",
      "竹叶含黄酮类，汤色浅淡，青草香清雅，涩感弱。"
    ],
    "herb-nurungji": [
      "누룽지는 쌀 전분이 열에 덱스트린으로 변하고 마이야르 반응으로 피라진류가 생겨 구수한 향이 납니다. 차 성분은 들어 있지 않습니다.",
      "In nurungji, rice starch turns to dextrins under heat and the Maillard reaction creates pyrazines for its roasted scent. It contains no tea compounds.",
      "锅巴中米淀粉受热变为糊精，美拉德反应产生吡嗪类，带来焦香。不含茶成分。"
    ],
    "herb-angelica": [
      "당귀 뿌리에는 쿠마린·페룰산과 정유 성분이 들어 있어 특유의 알싸하고 달큰한 향이 납니다. 향이 강해 적은 양으로도 또렷합니다.",
      "Angelica root contains coumarins, ferulic acid and essential oils, giving its distinctive pungent-sweet scent. A little is clearly noticeable.",
      "当归根含香豆素、阿魏酸与精油成分，带来特有的辛香甘甜。少量即很明显。"
    ],
    "herb-camellia": [
      "동백꽃 꽃잎의 안토시아닌이 연분홍 수색을, 플라보노이드가 은은한 단맛을 만듭니다. 꽃잎이 두꺼워 성분이 천천히 우러납니다.",
      "Anthocyanins in the camellia petals give a pale pink liquor and flavonoids a gentle sweetness. The thick petals release their compounds slowly.",
      "山茶花瓣的花青素带来浅粉汤色，黄酮类带来淡淡甜味。花瓣厚，成分浸出缓慢。"
    ],
    "herb-magnolia": [
      "목련 봉오리의 정유와 리그난 성분이 알싸하고 시원한 꽃향을 만듭니다. 가벼운 쓴맛이 함께 남습니다.",
      "Essential oils and lignans in magnolia buds give a pungent, cool floral scent with light bitterness.",
      "木兰花蕾的精油与木脂素带来辛凉花香，并留有轻微苦味。"
    ],
    "herb-cherryblossom": [
      "벚꽃의 쿠마린 성분이 특유의 은은한 향을, 플라보노이드가 연한 수색을 만듭니다. 소금에 절인 꽃은 짠맛이 함께 우러납니다.",
      "Coumarin in cherry blossom gives its distinctive gentle scent, and flavonoids the pale liquor. Salt-pickled blossoms also release saltiness.",
      "樱花的香豆素带来特有的淡淡香气，黄酮类带来浅淡汤色。盐渍樱花还会泡出咸味。"
    ],
    "herb-loquat": [
      "비파잎에는 우르솔산 같은 트리테르페노이드와 플라보노이드가 들어 있습니다. 떫음은 약하고 담담한 맛입니다.",
      "Loquat leaves contain triterpenoids such as ursolic acid and flavonoids, with mild astringency and a plain taste.",
      "枇杷叶含熊果酸等三萜类与黄酮类，涩感弱，滋味平淡。"
    ],
    "herb-cinnamon": [
      "계피의 신남알데하이드가 따뜻하고 달큰한 향의 중심입니다. 종류에 따라 쿠마린 함량이 달라, 많이 쓰는 재료는 종류를 확인하는 것이 좋습니다.",
      "Cinnamaldehyde is the center of cinnamon's warm, sweet scent. Coumarin content varies by species, so the type is worth checking for frequent use.",
      "肉桂醛是肉桂温暖甘甜香气的核心。香豆素含量因种类而异，常用时值得确认种类。"
    ],
    "herb-tamarind": [
      "타마린드 과육의 주석산 등 유기산이 새콤한 맛을, 당류가 단맛을 만듭니다. 새콤달콤한 균형이 특징입니다.",
      "Organic acids such as tartaric acid in tamarind pulp give tartness and sugars give sweetness, in a sweet-sour balance.",
      "罗望子果肉的酒石酸等有机酸带来酸味，糖类带来甜味，形成酸甜平衡。"
    ],
    "herb-marjoram": [
      "마조람 잎의 정유(테르피넨-4-올 등)가 달큰한 허브향을 만듭니다. 말리면 향이 농축돼 적은 양으로도 또렷합니다.",
      "Essential oils in marjoram leaves, such as terpinen-4-ol, give its sweet herbal scent. Drying concentrates the aroma.",
      "马郁兰叶的精油（如松油烯-4-醇）带来甘甜的香草香。干燥使香气浓缩。"
    ],
    "herb-acacia": [
      "아카시아꽃의 플라보노이드와 향기 성분이 달콤한 꽃향과 연한 수색을 만듭니다.",
      "Flavonoids and aromatic compounds in acacia flowers give a sweet floral scent and pale liquor.",
      "洋槐花的黄酮类与香气成分带来甜花香与浅淡汤色。"
    ],
    "herb-edelweiss": [
      "에델바이스 꽃에는 클로로겐산과 플라보노이드가 들어 있어 담백한 맛과 옅은 꽃향을 만듭니다. 재배한 꽃을 쓰는 재료입니다.",
      "Edelweiss flowers contain chlorogenic acid and flavonoids, giving a plain taste and faint floral scent. Cultivated flowers are used.",
      "雪绒花含绿原酸与黄酮类，滋味平淡，花香清淡。用的是栽培花。"
    ],
    "herb-osmanthus": [
      "오스만투스 꽃의 카로티노이드가 노란 수색을, 리날룰과 베타-이오논 같은 향기 성분이 살구·복숭아를 닮은 달콤한 향을 만듭니다.",
      "Carotenoids in osmanthus flowers give the yellow liquor, and aromatics such as linalool and beta-ionone a sweet apricot-peach scent.",
      "桂花的类胡萝卜素带来黄色汤色，芳樟醇与β-紫罗兰酮等香气成分带来杏桃般的甜香。"
    ],
    "herb-celosia": [
      "맨드라미 꽃의 베타레인 색소가 붉은 색을 만들지만, 우린 수색은 옅은 분홍빛에 그칩니다. 맛은 담백하고 향은 은은합니다.",
      "Betalain pigments make the celosia flower red, though the brewed liquor stays pale pink. The taste is plain with a gentle scent.",
      "鸡冠花的甜菜红素使花呈红色，但泡出的汤色只是浅粉。滋味平淡，香气清淡。"
    ],
    "herb-violet": [
      "제비꽃 꽃잎의 안토시아닌이 보랏빛 수색을 만듭니다. 산을 더하면 색이 붉게 변하는 안토시아닌 특유의 반응을 볼 수 있습니다.",
      "Anthocyanins in violet petals give the purple liquor, which turns redder with acid — the characteristic anthocyanin reaction.",
      "紫罗兰花瓣的花青素带来紫色汤色，加酸会变红，是花青素特有的反应。"
    ],
    "herb-iris": [
      "붓꽃은 차로 흔히 마시는 꽃이 아니어서 성분보다 안전이 먼저입니다. 식용으로 가공되어 판매되는 제품만 써야 합니다.",
      "Iris is not a flower commonly drunk as tea, so safety comes before compounds. Only products processed and sold as food should be used.",
      "鸢尾不是常作茶饮的花，安全比成分更重要。只能使用加工成食品出售的产品。"
    ],
    "herb-pansy": [
      "팬지 꽃잎의 안토시아닌이 보랏빛 수색을, 루틴 같은 플라보노이드가 은은한 맛을 만듭니다.",
      "Anthocyanins in pansy petals give the purple liquor, and flavonoids such as rutin a gentle taste.",
      "三色堇花瓣的花青素带来紫色汤色，芦丁等黄酮类带来淡淡滋味。"
    ],
    "herb-freesia": [
      "프리지아 꽃의 리날룰 등 휘발성 향기 성분이 달콤한 꽃향을 만듭니다. 향에 비해 맛은 담담한 편입니다.",
      "Volatile aromatics such as linalool in freesia flowers give the sweet floral scent, while the taste stays plain.",
      "小苍兰花的芳樟醇等挥发性香气成分带来甜花香，滋味则平淡。"
    ]
  };
  var CHEM_BASE = {
    ko: {
      green: [
        "살청으로 효소를 멈춰 산화를 막은 녹차라 카테킨이 많이 남아, 맑은 떫음이 맛의 뼈대를 이룹니다. 테아닌을 비롯한 아미노산의 감칠맛과 단맛이 그 떫음을 눌러 균형을 잡습니다.",
        "산화를 막고 만든 녹차답게 카테킨의 산뜻한 떫음이 살아 있습니다. 어린 잎에 많은 아미노산이 감칠맛을 더해 떫음만 도드라지지 않습니다.",
        "열로 효소를 빠르게 멈춰 잎의 녹색과 카테킨을 보존한 차입니다. 폴리페놀의 떫음과 아미노산의 단맛이 맞물려 깔끔한 여운을 만듭니다."
      ],
      white: [
        "위조와 건조만으로 만들어 산화가 최소에 그치므로, 카테킨이 일부만 변하고 아미노산의 단맛이 그대로 남습니다. 떫음이 약하고 부드러운 질감이 여기서 나옵니다.",
        "덖거나 비비지 않아 잎 속 성분이 천천히 변하는 백차입니다. 폴리페놀의 떫음은 옅고, 아미노산과 당류의 은은한 단맛이 앞섭니다."
      ],
      yellow: [
        "살청 뒤 따뜻하게 쌓아 두는 민황 과정에서 카테킨 일부가 변해 떫음이 줄고 단맛이 둥글어집니다. 산화는 가볍게만 진행돼 녹차와 우롱차 사이의 성격을 보입니다.",
        "민황으로 잎 속 폴리페놀이 부드럽게 바뀌어, 녹차보다 떫음이 적고 익힌 곡물 같은 단맛이 살아납니다. 아미노산의 감칠맛도 함께 남습니다."
      ],
      oolong: [
        "잎 가장자리부터 {ox}만큼 산화시킨 우롱차라, 카테킨 일부가 테아플라빈 등으로 바뀌어 떫음과 단맛이 함께 있습니다. 요청과 배화 과정에서 리날룰·네롤리돌 같은 향기 성분이 만들어져 꽃향과 과일향의 바탕이 됩니다.",
        "부분 산화로 카테킨의 떫음이 한결 부드러워지고, 산화 과정에서 생긴 향기 성분이 향의 중심을 이룹니다. 산화도가 {ox}인 만큼 녹차의 맑음과 홍차의 깊이 사이에 자리합니다.",
        "위조와 요청으로 잎 속 효소가 향기 성분을 만들고, 살청으로 그 변화를 멈춘 차입니다. 남은 카테킨의 떫음과 아미노산의 단맛, 향기 성분이 겹쳐 입체적인 맛이 됩니다."
      ],
      black: [
        "완전히 산화시킨 홍차라 카테킨이 테아플라빈과 테아루비긴으로 바뀌어 붉은 수색과 둥근 떫음을 만듭니다. 산화 과정에서 생긴 향기 성분이 과일향과 꽃향의 바탕입니다.",
        "산화(발효)를 끝까지 진행해 폴리페놀의 떫음이 부드러운 수렴성으로 바뀌었습니다. 테아플라빈이 수색의 밝기를, 테아루비긴이 깊이를 맡습니다."
      ],
      dark: [
        "쌓아 발효시키는 후발효 과정에서 미생물이 카테킨을 분해해 떫음과 쓴맛이 줄고, 테아브라운 같은 갈색 성분이 늘어 수색이 짙어집니다. 시간이 지날수록 성분 변화가 이어져 맛이 익어 갑니다.",
        "후발효로 폴리페놀이 부드럽게 바뀌어 떫음보다 구수함과 단맛이 앞섭니다. 미생물 발효가 만든 향기 성분이 흙·나무 같은 향의 바탕입니다."
      ],
      blend: [
        "베이스 차의 카테킨과 아미노산 위에, 향을 입힌 재료의 휘발성 향기 성분이 겹쳐진 차입니다. 향은 찻잎이 향기 성분을 흡착해 머금는 성질을 이용한 것입니다.",
        "여러 재료의 성분이 한 잔에 섞이는 블렌딩차로, 베이스 차의 폴리페놀 떫음과 더해진 재료의 향기 성분이 균형을 이룹니다."
      ],
      everyday: [
        "차나무 잎이 아니므로 카테킨과 테아닌 대신, 원료 자체의 폴리페놀과 향기 성분이 맛과 향을 만듭니다.",
        "대용차라 차의 카테킨·테아닌은 없고, 재료에 든 플라보노이드와 휘발성 향기 성분이 수색과 향을 결정합니다."
      ],
      etc: [
        "차나무가 아닌 식물의 잎이라 카테킨·테아닌 중심의 차와 성분 구성이 다릅니다. 폴리페놀과 향기 성분이 맛의 바탕입니다."
      ]
    },
    en: {
      green: [
        "Fixation stops the enzymes and prevents oxidation, so much of the catechins remain and a clear astringency forms the backbone of the flavor. Amino acids such as theanine add umami and sweetness that balance that astringency.",
        "As a green tea made without oxidation, the fresh astringency of catechins stays alive. Amino acids abundant in young leaves add umami, so the astringency does not stand alone.",
        "Heat quickly stops the enzymes, preserving the leaf's green color and catechins. Polyphenol astringency and amino-acid sweetness meet to leave a clean finish."
      ],
      white: [
        "Made only by withering and drying, oxidation stays minimal, so catechins change only slightly and amino-acid sweetness remains. That is where the low astringency and soft texture come from.",
        "A white tea whose leaf compounds change slowly because it is neither fired nor rolled. Polyphenol astringency is faint, and the gentle sweetness of amino acids and sugars leads."
      ],
      yellow: [
        "During the warm piling of menhuang after fixation, some catechins change, reducing astringency and rounding the sweetness. Oxidation proceeds only lightly, between green tea and oolong in character.",
        "Menhuang softens the leaf polyphenols, so astringency is lower than in green tea and a cooked-grain sweetness emerges, with amino-acid umami remaining."
      ],
      oolong: [
        "Oxidized about {ox} from the leaf edges, some catechins turn into theaflavins and similar compounds, so astringency and sweetness coexist. Shaking and roasting create aromatics such as linalool and nerolidol, the base of its floral and fruity scent.",
        "Partial oxidation softens catechin astringency, and aromatics formed during oxidation take the center of the scent. At {ox} oxidation it sits between green tea clarity and black tea depth.",
        "Withering and shaking let leaf enzymes create aromatic compounds, and fixation stops the change. Remaining catechin astringency, amino-acid sweetness and aromatics layer into a dimensional flavor."
      ],
      black: [
        "Fully oxidized, its catechins turn into theaflavins and thearubigins, giving a red liquor and rounded astringency. Aromatics formed during oxidation underlie its fruity and floral scent.",
        "Oxidation carried to the end turns polyphenol astringency into a soft briskness. Theaflavins give the liquor its brightness and thearubigins its depth."
      ],
      dark: [
        "In pile fermentation, microbes break down catechins, reducing astringency and bitterness, while brown compounds such as theabrownins deepen the liquor. The compounds keep changing over time as the flavor matures.",
        "Post-fermentation softens the polyphenols, so roasted depth and sweetness lead over astringency. Aromatics from microbial fermentation underlie its earthy, woody scent."
      ],
      blend: [
        "Over the catechins and amino acids of the base tea sit the volatile aromatics of the scenting ingredient, using the leaf's ability to absorb and hold aroma compounds.",
        "A blend where several ingredients meet in one cup: the base tea's polyphenol astringency balances the aromatics of the added ingredients."
      ],
      everyday: [
        "Not made from tea leaves, so instead of catechins and theanine, the ingredient's own polyphenols and aromatic compounds make the flavor and scent.",
        "As a caffeine-free infusion it has no tea catechins or theanine; flavonoids and volatile aromatics in the ingredient decide liquor color and scent."
      ],
      etc: [
        "A leaf other than tea, so its compound makeup differs from catechin- and theanine-centered tea. Polyphenols and aromatics form the base of its flavor."
      ]
    },
    zh: {
      green: [
        "杀青止住酶、阻断氧化，儿茶素保留较多，清爽的涩味成为滋味的骨架。茶氨酸等氨基酸的鲜味与甜味压住涩感，形成平衡。",
        "作为不经氧化制成的绿茶，儿茶素的清新涩感鲜活。嫩叶中丰富的氨基酸增添鲜味，使涩感不显突兀。",
        "热量迅速止住酶，保住叶的绿色与儿茶素。多酚的涩感与氨基酸的甜味相扣，留下干净的余韵。"
      ],
      white: [
        "只经萎凋与干燥，氧化极轻，儿茶素只少量变化，氨基酸的甜味得以保留。涩感弱、质地柔和正源于此。",
        "不炒不揉，叶内成分变化缓慢的白茶。多酚涩感清淡，氨基酸与糖类的淡淡甜味占先。"
      ],
      yellow: [
        "杀青后闷黄的温热堆积中，部分儿茶素发生变化，涩感减少、甜味变圆。氧化只轻微进行，性格在绿茶与乌龙茶之间。",
        "闷黄使叶中多酚变得柔和，涩感低于绿茶，熟谷物般的甜味显现，氨基酸的鲜味也得以保留。"
      ],
      oolong: [
        "自叶缘氧化约{ox}，部分儿茶素转化为茶黄素等成分，涩感与甜味并存。摇青与焙火产生芳樟醇、橙花叔醇等香气成分，是花香果香的基础。",
        "部分氧化使儿茶素涩感柔和，氧化中生成的香气成分成为香气中心。氧化度{ox}，位于绿茶的清爽与红茶的深厚之间。",
        "萎凋与摇青使叶中酶生成香气成分，杀青止住变化。残留的儿茶素涩感、氨基酸甜味与香气成分叠加，滋味立体。"
      ],
      black: [
        "完全氧化，儿茶素转化为茶黄素与茶红素，带来红色汤色与圆润涩感。氧化中生成的香气成分是果香花香的基础。",
        "氧化进行到底，多酚涩感变为柔和的收敛感。茶黄素决定汤色明亮，茶红素决定深度。"
      ],
      dark: [
        "渥堆后发酵中，微生物分解儿茶素，涩味苦味减少，茶褐素等褐色成分增多使汤色变深。成分随时间继续变化，滋味逐渐醇化。",
        "后发酵使多酚变得柔和，醇厚与甜味胜过涩感。微生物发酵生成的香气成分是土木香气的基础。"
      ],
      blend: [
        "基底茶的儿茶素与氨基酸之上，叠加窨香材料的挥发性香气成分，利用的是茶叶吸附并留住香气成分的性质。",
        "多种材料在一杯中相汇的拼配茶，基底茶的多酚涩感与添加材料的香气成分形成平衡。"
      ],
      everyday: [
        "不是茶树叶，因此代替儿茶素与茶氨酸的，是原料本身的多酚与香气成分在塑造滋味与香气。",
        "作为代用茶，没有茶的儿茶素与茶氨酸，材料中的黄酮类与挥发性香气成分决定汤色与香气。"
      ],
      etc: [
        "不是茶树的叶，成分构成与以儿茶素、茶氨酸为中心的茶不同。多酚与香气成分是滋味的基础。"
      ]
    }
  };

  /* 같은 분류 차끼리 문장이 겹치지 않게 변형을 더합니다 */
  CHEM_BASE.ko.green.push(
    "살청으로 산화를 막아 카테킨과 엽록소가 함께 남은 녹차입니다. 아미노산의 감칠맛이 떫음을 감싸, 맑고 산뜻한 인상이 됩니다.",
    "효소를 멈춰 만든 녹차라 폴리페놀의 떫음이 또렷하지만, 어린 잎의 아미노산과 당류가 단맛으로 균형을 잡습니다."
  );
  CHEM_BASE.ko.oolong.push("부분 산화와 배화로 카테킨 일부가 바뀌고 향기 성분이 늘어난 우롱차입니다. 산화도가 {ox}라 떫음은 부드럽고 향의 층이 두텁습니다.");
  CHEM_BASE.ko.black.push("완전 산화로 카테킨이 테아루비긴 등으로 바뀌어 붉은 수색과 둥근 수렴성을 갖는 홍차입니다. 아미노산의 단맛이 그 위에 겹칩니다.");
  CHEM_BASE.ko.dark.push("후발효로 카테킨이 분해되고 갈색 성분이 늘어난 흑차입니다. 떫음은 줄고 구수함과 단맛이 앞서는 성분 구성이 됩니다.");
  CHEM_BASE.ko.yellow.push("민황 과정에서 카테킨 일부가 변해 떫음이 부드러워진 황차입니다. 가벼운 산화로 단맛과 감칠맛이 둥글게 남습니다.");
  CHEM_BASE.ko.white.push("위조·건조만 거친 백차라 성분 변화가 적어, 카테킨의 떫음은 옅고 아미노산의 단맛이 맑게 남습니다.");
  CHEM_BASE.ko.blend.push("베이스 차의 폴리페놀과 아미노산에 더해진 재료의 향기 성분이 겹치는 블렌딩차입니다. 향과 맛의 균형이 배합으로 정해집니다.");
  CHEM_BASE.ko.everyday.push("원료 자체의 플라보노이드와 향기 성분이 수색·향·맛을 만드는 대용차입니다. 차의 카테킨과 테아닌은 들어 있지 않습니다.");
  CHEM_BASE.en.green.push(
    "Fixation prevents oxidation, so catechins and chlorophyll remain together in this green tea. Amino-acid umami wraps the astringency into a clear, fresh impression.",
    "With enzymes stopped, polyphenol astringency is clear, but amino acids and sugars in the young leaf balance it with sweetness."
  );
  CHEM_BASE.en.oolong.push("Partial oxidation and roasting change some catechins and increase aromatics in this oolong. At {ox} oxidation, astringency is soft and the layers of scent are thick.");
  CHEM_BASE.en.black.push("Fully oxidized, catechins turn into thearubigins and similar compounds, giving a red liquor and rounded briskness, with amino-acid sweetness layered over it.");
  CHEM_BASE.en.dark.push("Post-fermentation breaks down catechins and increases brown compounds in this dark tea, reducing astringency and bringing roasted depth and sweetness forward.");
  CHEM_BASE.en.yellow.push("During menhuang some catechins change and astringency softens in this yellow tea. Light oxidation leaves sweetness and umami rounded.");
  CHEM_BASE.en.white.push("Withered and dried only, this white tea changes little in compounds: catechin astringency is faint and amino-acid sweetness stays clear.");
  CHEM_BASE.en.blend.push("A blend where aromatics from the added ingredients layer over the base tea's polyphenols and amino acids; the balance of scent and flavor is set by the recipe.");
  CHEM_BASE.en.everyday.push("A caffeine-free infusion whose color, scent and flavor come from the ingredient's own flavonoids and aromatics, with no tea catechins or theanine.");
  CHEM_BASE.zh.green.push(
    "杀青阻断氧化，儿茶素与叶绿素一同保留的绿茶。氨基酸的鲜味包裹涩感，印象清爽。",
    "酶被止住，多酚涩感清晰，但嫩叶的氨基酸与糖类以甜味形成平衡。"
  );
  CHEM_BASE.zh.oolong.push("部分氧化与焙火使部分儿茶素变化、香气成分增多的乌龙茶。氧化度{ox}，涩感柔和，香气层次厚。");
  CHEM_BASE.zh.black.push("完全氧化，儿茶素转化为茶红素等成分，汤色红、收敛感圆润的红茶，氨基酸的甜味叠加其上。");
  CHEM_BASE.zh.dark.push("后发酵分解儿茶素、增多褐色成分的黑茶，涩感减少，醇厚与甜味占先。");
  CHEM_BASE.zh.yellow.push("闷黄中部分儿茶素变化、涩感变柔的黄茶。轻微氧化使甜味与鲜味圆润保留。");
  CHEM_BASE.zh.white.push("只经萎凋干燥的白茶，成分变化少，儿茶素涩感清淡，氨基酸甜味清澈保留。");
  CHEM_BASE.zh.blend.push("添加材料的香气成分叠加在基底茶多酚与氨基酸之上的拼配茶，香气与滋味的平衡由配方决定。");
  CHEM_BASE.zh.everyday.push("由原料本身的黄酮类与香气成分塑造汤色、香气与滋味的代用茶，不含茶的儿茶素与茶氨酸。");
  var CHEM_AROMA = {
    ko: {
      "a-floral": "꽃향은 리날룰·게라니올 같은 휘발성 향기 성분에서 옵니다.",
      "a-fruit": "과일향은 에스터류를 비롯한 향기 성분이 만듭니다.",
      "a-grass": "풀향은 헥세날 등 청엽 향기 성분이 맡습니다.",
      "a-roast": "고소한 향은 열을 가할 때 생기는 피라진류 등 마이야르 반응 산물에서 옵니다.",
      "a-malt": "맥아 같은 향은 볶는 과정의 마이야르 반응이 만듭니다.",
      "a-herb": "허브향은 정유 성분이 맡습니다.",
      "a-grain": "곡물향은 볶을 때 생기는 피라진류가 만듭니다.",
      "r-smoke": "훈연향은 연기의 페놀류 성분이 잎에 배어 생깁니다."
    },
    en: {
      "a-floral": "The floral scent comes from volatile aromatics such as linalool and geraniol.",
      "a-fruit": "The fruity scent is made by aromatic compounds including esters.",
      "a-grass": "The green scent is carried by leaf aromatics such as hexenal.",
      "a-roast": "The roasted scent comes from Maillard products such as pyrazines formed under heat.",
      "a-malt": "The malty scent is created by the Maillard reaction during roasting.",
      "a-herb": "The herbal scent is carried by essential-oil compounds.",
      "a-grain": "The grain scent is made by pyrazines formed when roasting.",
      "r-smoke": "The smoky scent comes from phenols in the smoke absorbed into the leaf."
    },
    zh: {
      "a-floral": "花香来自芳樟醇、香叶醇等挥发性香气成分。",
      "a-fruit": "果香由酯类等香气成分形成。",
      "a-grass": "青草香由己烯醛等青叶香气成分承担。",
      "a-roast": "焦香来自加热时生成的吡嗪类等美拉德反应产物。",
      "a-malt": "麦芽般的香气由烘焙中的美拉德反应形成。",
      "a-herb": "香草香由精油成分承担。",
      "a-grain": "谷物香由烘炒时生成的吡嗪类形成。",
      "r-smoke": "烟熏香来自烟中酚类成分渗入叶片。"
    }
  };
  var CHEM_CAF = {
    ko: { low: "카페인은 낮은 편입니다.", mid: "카페인은 중간 정도입니다.", high: "카페인은 높은 편이라 각성감이 분명합니다.", none: "카페인은 없습니다." },
    en: { low: "Caffeine is on the low side.", mid: "Caffeine is moderate.", high: "Caffeine is high, with a clear sense of alertness.", none: "There is no caffeine." },
    zh: { low: "咖啡因偏低。", mid: "咖啡因适中。", high: "咖啡因偏高，提神感明显。", none: "不含咖啡因。" }
  };
  function chemistryFallback(item) {
    if (!item || item.kind === "group") return "";
    var code = lang === "ko" ? "ko" : (lang === "zh-CN" || lang === "zh-TW" || lang === "yue") ? "zh" : "en";
    var ix = code === "ko" ? 0 : code === "en" ? 1 : 2;
    var parts = [];
    var spec = CHEM_SPECIFIC[item.id];
    if (spec) {
      parts.push(spec[ix]);
    } else {
      var base = (CHEM_BASE[code] && CHEM_BASE[code][item.group]) || CHEM_BASE[code].etc;
      var h = 0;
      for (var i = 0; i < item.id.length; i++) h = (h * 31 + item.id.charCodeAt(i)) >>> 0;
      var ox = item.oxidationValue ? item.oxidationValue + "%" : (item.oxidation || "");
      parts.push(base[h % base.length].replace("{ox}", ox));
      var proc = item.process || "";
      var extra = "";
      if (item.group === "green" && /증청|찌|steam|蒸/.test(proc)) {
        extra = code === "ko" ? "증청은 효소를 빠르게 멈춰 잎의 녹색과 카테킨을 잘 보존합니다."
          : code === "en" ? "Steaming stops the enzymes quickly, preserving the leaf's green color and catechins well."
          : "蒸青能迅速止住酶，很好地保住叶的绿色与儿茶素。";
      } else if (item.group === "oolong" && /배전|배화|焙|roast/.test(proc)) {
        extra = code === "ko" ? "배전이 강할수록 피라진류의 고소한 향이 늘고 꽃향은 가라앉습니다."
          : code === "en" ? "Heavier roasting increases pyrazine roasted notes and settles the floral scent."
          : "焙火越重，吡嗪类的焦香越浓，花香越沉稳。";
      } else if (/CTC/.test(proc) || /CTC/.test(item.name || "")) {
        extra = code === "ko" ? "잘게 부순 잎은 물과 닿는 면이 넓어 카테킨과 카페인이 빠르게 우러납니다."
          : code === "en" ? "The finely cut leaf has a wide surface in water, so catechins and caffeine extract quickly."
          : "切碎的叶与水接触面大，儿茶素与咖啡因浸出迅速。";
      }
      if (!extra) {
        var traits = (item.traits || "").split(" ");
        var aromas = [];
        for (var j = 0; j < traits.length && aromas.length < 2; j++) {
          if (CHEM_AROMA[code][traits[j]]) aromas.push(CHEM_AROMA[code][traits[j]]);
        }
        extra = aromas.join(" ");
      }
      if (extra) parts.push(extra);
    }
    if (item.caffeine && CHEM_CAF[code][item.caffeine[0]]) parts.push(CHEM_CAF[code][item.caffeine[0]]);
    var out = parts.join(" ");
    return code === "zh" ? hanConv(out) : out;
  }
  /* 퀴즈 추출용 — 화면 언어와 같은 본문만 씁니다(영어 폴백 문장이
     다른 언어 문제에 섞이지 않게). */
  function readingExact(item) {
    if (lang === "ko") return readingBody(item, "ko");
    if (lang === "en") return readingBody(item, "en");
    if (lang === "zh-CN") return readingBody(item, "zh-CN");
    if (lang === "zh-TW") return readingBody(item, "zh-TW") || hanConvBody(readingBody(item, "zh-CN"));
    if (lang === "yue") return readingBody(item, "yue") || hanConvBody(readingBody(item, "zh-CN"));
    return readingBody(item, lang);
  }

  /* 두 문장이 얼마나 겹치는지 — 글자 두 개 단위 집합의 겹침 비율.
     읽을거리와 기존 필드가 같은 내용을 반복하는지 가리는 데 씁니다. */
  function textOverlap(a, b) {
    function grams(s) {
      s = (s || "").replace(/[\s.,·~\-—()「」]/g, "");
      var set = {};
      for (var i = 0; i + 1 < s.length; i++) set[s.slice(i, i + 2)] = 1;
      return set;
    }
    var A = grams(a);
    var B = grams(b);
    var total = 0;
    var hit = 0;
    for (var k in A) {
      total++;
      if (B[k]) hit++;
    }
    return total ? hit / total : 0;
  }

  /* 문장 단위로 나눕니다. "No. 1" 같은 약어 뒤 마침표는 문장 끝으로 보지 않습니다. */
  function splitSentences(s) {
    var prot = (s || "").replace(/\b(No|St|Dr|Mr|Mrs|Ms|vs|approx)\.\s/g, "$1\u0001 ");
    return prot.split(/(?<=[.!?])\s+|(?<=。)\s*/).map(function (x) {
      return x.replace(/\u0001/g, ".").trim();
    }).filter(Boolean);
  }

  /* 기존 짧은 필드를 읽을거리 본문에 합칩니다. 내용이 이미 본문에 녹아 있으면
     (겹침이 크면) 버리고, 새로운 정보면 앞(prepend)이나 뒤에 한 문장으로 붙입니다.
     본문 전체 겹침이 낮아도 개별 문장이 앞 문장과 거의 같으면 그 문장만 버립니다.
     (예: 동방미인 영국 여왕 이야기가 역사·이름 유래·이야기에 겹쳐 나오던 현상) */
  function mergeInto(body, extra, prepend) {
    if (!extra) return body || "";
    if (!body) return extra;
    if (textOverlap(extra, body) >= 0.35) return body;
    var bodySents = splitSentences(body);
    var kept = splitSentences(extra).filter(function (s) {
      if (s.length < 15) return true;
      return !bodySents.some(function (b) {
        return Math.min(textOverlap(s, b), textOverlap(b, s)) >= 0.5;
      });
    });
    if (!kept.length) return body;
    var e = kept.join(" ");
    e = /[.!?。]$/.test(e) ? e : e + ".";
    if (prepend) return e + " " + body;
    var b = /[.!?。」)]$/.test(body.trim()) ? body.trim() : body.trim() + ".";
    return b + " " + e;
  }

  /* 여러 본문을 순서대로 한 섹션으로 합칩니다. 뒤 본문이 앞 내용과 크게
     겹치면(같은 문장 반복) 건너뛰고, 새로운 내용이면 문장으로 이어 붙입니다. */
  function joinParts(parts) {
    var body = "";
    (parts || []).forEach(function (p) {
      if (p) body = mergeInto(body, p, false);
    });
    return body;
  }

  /* 2026-12-17 설명 보강문(*Add)은 기존 본문과 겹치지 않게 새로 쓴 글이라
     중복 제거(mergeInto)를 거치지 않고 그대로 이어 붙입니다. 거치면
     글자 겹침 판정으로 보강문 절반가량이 통째로 버려지는 것을 확인했습니다. */
  function appendAdd(body, add) {
    if (!add) return body || "";
    return body ? body + " " + add : add;
  }

  /* ============================================================
     연관 차종 — 설명 밑에 이어서 읽을 차를 열거합니다.
     연결고리는 점수로 매깁니다: 설명 언급(교배 부모·자손, 재료·원료는
     문맥으로 가중) > 같은 제다 방식(CTC·무이 암차·안계 우롱·보이 등)
     > 이름 계열 > 같은 산지 > 비슷한 향미. 잎차·블렌딩·기타는 가장
     연관 깊은 딱 4개만 보여주고, 무카페인은 실제 언급·이름 계열이
     있을 때만 잇습니다. 기타(마테 계열 등)는 서로 이어 줍니다.
     대표 산품·원료·부모 품종처럼 핵심 연관이 점수에서 밀려 빠지는
     차는 REL_PINNED에 고정해 무조건 먼저 넣고, 나머지는 로직대로
     채웁니다. 새 고정이 필요하면 이 표에 차 id와 이유만 더하면 됩니다.
     펼친 카드에서만 계산해 목록 렌더링을 무겁게 하지 않습니다.
     ============================================================ */
  var REL_PINNED = {
    /* 아쌈 말차 — 일본 말차, 같은 아쌈 산지 홍차·CTC, 말차 원료 텐차 */
    "green-assam-matcha": [
      { id: "green-matcha", reason: "rel.family" },
      { id: "black-assam", reason: "rel.origin" },
      { id: "black-assam-ctc", reason: "rel.origin" },
      { id: "green-tencha", reason: "rel.family" }
    ],
    /* 곤륜설국 — 이름이 겹치는 국화, 노란 꽃차 금잔화·메리골드·수레국화 */
    "herb-kunlun-snow-chrysanthemum": [
      { id: "herb-chrysanthemum", reason: "rel.family" },
      { id: "herb-calendula", reason: "rel.family" },
      { id: "herb-marigold", reason: "rel.family" },
      { id: "herb-cornflower", reason: "rel.family" }
    ],
    /* 자스민 녹차 — 대표 산품 벽담표설, 원료 자스민꽃, 자스민 용주는
       무조건, 네 번째는 백란화차 같은 꽃 가향차가 로직대로 채웁니다 */
    "blend-jasmine": [
      { id: "green-bitan", reason: "rel.mention" },
      { id: "herb-jasmine", reason: "rel.ingredient" },
      { id: "oolong-jasmine", reason: "rel.family" }
    ],
    /* 옥란 — 베이스인 사계춘 우롱 */
    "oolong-yulan": [{ id: "oolong-si-ji-chun", reason: "rel.ingredient" }],
    /* 소청감·대홍감 — 귤 껍질 원료인 진피 */
    "dark-xiaoqinggan": [{ id: "herb-xinhui-chenpi", reason: "rel.ingredient" }],
    "dark-dahonggan": [{ id: "herb-xinhui-chenpi", reason: "rel.ingredient" }],
    /* 얼 그레이 — 블렌드의 상징 꽃잎 수레국화 */
    "blend-earlgrey": [{ id: "herb-cornflower", reason: "rel.ingredient" }],
    /* 센차 — 센차로 만드는 대표 산품 겐마이차 */
    "green-sencha": [{ id: "green-genmaicha", reason: "rel.family" }],
    /* 철관음 (안계) — 같은 품종의 목책 철관음, 자손 품종 황관음 */
    "oolong-tieguanyin": [
      { id: "oolong-muzha-tieguanyin", reason: "rel.family" },
      { id: "oolong-huangguanyin", reason: "rel.lineage" }
    ],
    /* 가바 우롱 — 같은 가바 처리의 가바 녹차 */
    "oolong-gaba": [{ id: "green-gaba", reason: "rel.family" }],
    /* 황매괴 — 대홍포·육계와 함께 전통 품종으로 꼽히는 무이수선 */
    "oolong-huangmeigui": [{ id: "oolong-shuixian", reason: "rel.rock" }],
    /* 피치 우롱(대만) — 베이스인 사계춘 우롱, 같은 가향차 계화 우롱·자스민 녹차, 대만 우롱 금훤 */
    "blend-peach-oolong": [
      { id: "oolong-si-ji-chun", reason: "rel.ingredient" },
      { id: "blend-guihua", reason: "rel.family" },
      { id: "blend-jasmine", reason: "rel.family" },
      { id: "oolong-jin-xuan", reason: "rel.family" }
    ],
    /* 유자 보이차(샹그릴라) — 같은 감귤 보이 계열 소청감·대홍감,
       베이스인 보이 숙차, 재료인 유자로 이어 읽게 합니다 */
    "blend-yuzu-puer": [
      { id: "dark-xiaoqinggan", reason: "rel.family" },
      { id: "dark-dahonggan", reason: "rel.family" },
      { id: "dark-shou", reason: "rel.ingredient" },
      { id: "fruit-yuja", reason: "rel.ingredient" }
    ],
    /* 봉황고산(대만 녹곡 봉황산) — 같은 봉황촌의 동정우롱, 대만 고산차 아리산·삼림계·리산 */
    "oolong-fenghuang-gaoshan": [
      { id: "oolong-dongding", reason: "rel.origin" },
      { id: "oolong-alishan", reason: "rel.family" },
      { id: "oolong-shanlinxi", reason: "rel.family" },
      { id: "oolong-lishan", reason: "rel.family" }
    ],
    /* 노총수선 — 같은 수선 품종의 무이수선을 첫 번째로, 무이암차
       무이육계·대홍포·황매괴로 이어 읽게 합니다. 무이수선 쪽에서도
       노총수선이 연관에 보이도록 함께 고정합니다 */
    "oolong-laocong-shuixian": [
      { id: "oolong-shuixian", reason: "rel.family" },
      { id: "oolong-rougui", reason: "rel.rock" },
      { id: "oolong-dahongpao", reason: "rel.rock" },
      { id: "oolong-huangmeigui", reason: "rel.rock" }
    ],
    "oolong-shuixian": [{ id: "oolong-laocong-shuixian", reason: "rel.family" }],
    /* 몽정감로·몽정석화 — 같은 몽정산 명차 계열이라 양쪽 상세에서
       서로를 첫 번째 연관 차종으로 고정합니다 */
    "green-mengding-ganlu": [
      { id: "green-mengding-shihua", reason: "rel.origin", label: "같은 몽정산 명차" }
    ],
    "green-mengding-shihua": [
      { id: "green-mengding-ganlu", reason: "rel.origin", label: "같은 몽정산 명차" }
    ],
    /* 홍콩 블렌딩 — 재료가 되는 실론 산지 우바·캔디·딤불라,
       같은 블렌딩 홍차 잉글리쉬 브렉퍼스트로 이어 읽게 합니다 (CHOI 지정) */
    "blend-hongkong": [
      { id: "black-uva", reason: "rel.ingredient" },
      { id: "black-kandy", reason: "rel.ingredient" },
      { id: "black-dimbula", reason: "rel.ingredient" },
      { id: "blend-englishbreakfast", reason: "rel.family" }
    ],
    /* 조경 황차 — 같은 광동 황차 대엽청, 대표 황차 군산은침·몽정황아·곽산황아 */
    "yellow-zhaoqing": [
      { id: "yellow-dayeqing", reason: "rel.origin" },
      { id: "yellow-junshan", reason: "rel.family" },
      { id: "yellow-mengding", reason: "rel.family" },
      { id: "yellow-huoshan", reason: "rel.family" }
    ],
    /* 대오 황차 — 같은 호북 황차 원안녹원, 대별산 성엽 황차 환서황대·곽산황아, 대엽 황차 대엽청 */
    "yellow-dawu-huangcha": [
      { id: "yellow-yuanan-luyuan", reason: "rel.origin", label: "같은 호북 황차" },
      { id: "yellow-wanxi-huangdacha", reason: "rel.origin", label: "같은 대별산 성엽 황차" },
      { id: "yellow-huoshan", reason: "rel.origin", label: "같은 대별산 황차" },
      { id: "yellow-dayeqing", reason: "rel.family", label: "같은 대엽 황차" }
    ],
    /* 십전대보탕 — 열 가지 재료 중 황기 */
    "herb-sipjeondaebotang": [{ id: "herb-astragalus", reason: "rel.ingredient" }],
    /* 명전황금아 — 같은 황엽 품종 중황 1호, 절강 연한 잎 품종 안지백차,
       대표 황아차 몽정황아·군산은침 */
    "yellow-mingqian-huangjinya": [
      { id: "yellow-zhonghuang-1", reason: "rel.family" },
      { id: "green-anji-baipian", reason: "rel.family" },
      { id: "yellow-mengding", reason: "rel.family" },
      { id: "yellow-junshan", reason: "rel.family" }
    ],
    /* 목단왕 — 같은 백목단 특급, 싹 위주 백호은침, 잎 위주 공미·수미 */
    "white-mudanwang": [
      { id: "white-peony", reason: "rel.family", label: "같은 백목단" },
      { id: "white-silverneedle", reason: "rel.family", label: "싹 위주 백차" },
      { id: "white-gongmei", reason: "rel.family" },
      { id: "white-shoumei", reason: "rel.family" }
    ],
    /* 송계구룡대백 — 같은 품종의 싹 형태 백호은침, 잎 형태 백목단·목단왕, 잎 위주 공미 */
    "white-songxi-jiulong-dabai": [
      { id: "white-silverneedle", reason: "rel.family", label: "싹 형태 백차" },
      { id: "white-peony", reason: "rel.family", label: "잎 형태 백차" },
      { id: "white-mudanwang", reason: "rel.family", label: "통통한 싹 백차" },
      { id: "white-gongmei", reason: "rel.family" }
    ],
    /* 수선백 — 같은 싹·잎 등급 백목단, 같은 건양 채차 공미, 같은 수선 품종 우롱, 싹 등급 백호은침 */
    "white-shuixian-bai": [
      { id: "white-peony", reason: "rel.family", label: "같은 싹·잎 등급" },
      { id: "white-gongmei", reason: "rel.origin", label: "같은 건양 백차" },
      { id: "oolong-shuixian", reason: "rel.family", label: "같은 수선 품종" },
      { id: "white-silverneedle", reason: "rel.family", label: "싹 등급 백차" }
    ],
    /* 소법타 — 같은 보이 숙차, 대비되는 보이 생차, 악퇴 부산물 노차두, 같은 숙차 원료 황편 */
    "dark-xiaofa-tuo": [
      { id: "dark-shou", reason: "rel.family", label: "같은 보이 숙차" },
      { id: "dark-sheng", reason: "rel.family", label: "대비되는 보이 생차" },
      { id: "dark-laochatou", reason: "rel.family", label: "악퇴 부산물" },
      { id: "dark-huangpian", reason: "rel.family", label: "같은 숙차 원료" }
    ],
    /* 맹해 — 같은 보이 생차, 대비되는 보이 숙차, 맹해 숙차 계열 소법타, 악퇴 부산물 노차두 */
    "dark-menghai": [
      { id: "dark-sheng", reason: "rel.family", label: "같은 보이 생차" },
      { id: "dark-shou", reason: "rel.family", label: "대비되는 보이 숙차" },
      { id: "dark-xiaofa-tuo", reason: "rel.family", label: "압착 보이차" },
      { id: "dark-laochatou", reason: "rel.family", label: "악퇴 부산물" }
    ],
    /* 차나무꽃 — 같은 차나무의 잎, 닮은 동백꽃, 잎 아닌 부분으로 우리는 커피잎·카카오 */
    "etc-tea-flower": [
      { id: "green-longjing", reason: "rel.family", label: "같은 차나무의 잎" },
      { id: "herb-camellia", reason: "rel.family", label: "닮은 동백꽃" },
      { id: "etc-coffee-leaf", reason: "rel.family", label: "잎 아닌 부분으로 우림" },
      { id: "etc-cacao", reason: "rel.family", label: "같은 기타 계열" }
    ],
    /* 청심포종 — 같은 포종 제다의 문산포종, 같은 청심오룡 품종의 동정·아리산, 대만 청향 조형의 사계춘 */
    /* 단총 (말리향) — 같은 봉황단총 향형 */
    "oolong-dancong-moli": [
      { id: "oolong-dancong-huangzhi", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-milan", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-yangmei", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-huangcha", reason: "rel.family", label: "같은 봉황단총 향형" }
    ],
    /* 단총 (양매향) — 같은 봉황단총 향형 */
    "oolong-dancong-yangmei": [
      { id: "oolong-dancong-huangzhi", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-milan", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-moli", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-huangcha", reason: "rel.family", label: "같은 봉황단총 향형" }
    ],
    /* 단총 (황차향) — 같은 봉황단총 향형 */
    "oolong-dancong-huangcha": [
      { id: "oolong-dancong-huangzhi", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-milan", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-moli", reason: "rel.family", label: "같은 봉황단총 향형" },
      { id: "oolong-dancong-yangmei", reason: "rel.family", label: "같은 봉황단총 향형" }
    ],
    "oolong-qingxin-baozhong": [
      { id: "oolong-pouchong", reason: "rel.family", label: "같은 포종 제다" },
      { id: "oolong-dongding", reason: "rel.family", label: "같은 청심오룡 품종" },
      { id: "oolong-alishan", reason: "rel.family", label: "청심오룡 고산차" },
      { id: "oolong-si-ji-chun", reason: "rel.family", label: "대만 청향 조형" }
    ]
  };
  var REL_GENERIC = {
    "홍차": 1, "녹차": 1, "우롱차": 1, "백차": 1, "황차": 1, "흑차": 1, "보이차": 1,
    "블렌딩차": 1, "무카페인": 1, "차": 1, "잎차": 1, "허브차": 1, "꽃차": 1, "대용차": 1,
    "암차": 1, "무이암차": 1, "안계 우롱": 1, "고산 우롱": 1, "우롱": 1, "중국 홍차": 1,
    "산차": 1, "계화향": 1, "먹는 차": 1, "대만 홍차": 1, "호남 홍차": 1, "하이난 홍차": 1,
    "아미산 녹차": 1, "고산 녹차": 1, "기문계 홍차": 1, "일본 3대 명차": 1,
    "중국": 1, "대만": 1, "일본": 1, "한국": 1, "인도": 1, "스리랑카": 1
  };
  var REL_METHODS = [
    { key: "ctc", w: 65, test: function (x, s) {
        return x.group === "black" && !/오서독스|Orthodox/i.test(x.name) && /(^|[^A-Za-z])CTC([^A-Za-z]|$)/.test(s) &&
          !/CTC\s*(없이|가 아닌|와 달리)/.test(s) &&
          (/CTC/.test(x.name) || /(대부분|주류|가공|방식|분쇄|기계)[^。]{0,14}CTC|CTC[^。]{0,14}(방식|가공|분쇄|기계|홍차|잎|주류)/.test(s));
      } },
    { key: "rock", w: 55, test: function (x, s) { return x.group === "oolong" && /암차|岩茶|rock tea/i.test(s); } },
    { key: "anxi", w: 55, test: function (x, s) { return x.group === "oolong" && /안계|安溪|Anxi/.test(s); } },
    { key: "puer", w: 50, test: function (x, s) { return x.group === "dark" && /보이|普洱|pu-?er/i.test(s); } },
    /* 흑차끼리 — 육보차·안화 흑차도 보이차와 같은 후발효 계열로 잇습니다 */
    { key: "dark", w: 45, test: function (x, s) { return x.group === "dark"; } },
    { key: "smoked", w: 45, test: function (x, s) { return /훈연|연기 향|smoked|smoky/i.test(s); } },
    { key: "scented", w: 40, test: function (x, s) { return /가향|인향|착향|窨制|향 입히|scented/i.test(s); } },
    { key: "powder", w: 40, test: function (x, s) { return /말차|분말|가루차|matcha|powder/i.test(x.name + " " + (x.process || "")); } },
    { key: "pressed", w: 35, test: function (x, s) { return /병차|압착|긴압|pressed/i.test(s); } }
  ];
  var relIndexCache = { lang: null, index: null };

  function relText(item) {
    var rd = readingFor(item) || {};
    return [item.oneLine, item.origin, item.story, item.process, rd.history, rd.terroir, rd.story]
      .filter(function (v) { return !!v; }).join("\n");
  }
  function relBaseName(name) {
    return String(name || "").replace(/\s*\([^)]*\)\s*$/, "").trim();
  }
  function relIsLetter(c) {
    return !!c && /[0-9A-Za-z\u3130-\uD7A3\u4E00-\u9FFF\u3040-\u30FF]/.test(c);
  }
  function relOriginTokens(item) {
    var out = {};
    String(item.origin || "").split(/[^0-9A-Za-z\u3130-\uD7A3\u4E00-\u9FFF]+/).forEach(function (tok) {
      if (!tok || tok.length < 2 || REL_GENERIC[tok]) return;
      if (/^(해발|일대|지역|산지|고원|차밭|차나무|야생|오래된|자락|고산|지대|언덕|계곡|숲속|중심|대표|유명|곳|입니다|만듭니다|흩어져|있습니다|모인|자라는|자랍니다)/.test(tok)) return;
      out[tok] = 1;
      var stripped = tok.replace(/(성|현|시|군|구|섬)$/, "");
      if (stripped.length >= 2 && stripped !== tok) out[stripped] = 1;
    });
    return out;
  }

  function buildRelIndex() {
    if (relIndexCache.lang === lang && relIndexCache.index) return relIndexCache.index;
    var teas = D.teas || [];
    /* 이름·별칭 → 차. 이름이 겹치면 이름 > 별칭 > 괄호 뺀 이름 순으로
       한 차만 남기고, 같은 등급에서 겹치면 어느 쪽인지 알 수 없어 버립니다.
       (철관음은 안계 철관음의 별칭이라 그쪽으로 이어집니다) */
    var termMap = {};
    function addTerm(term, id, kind) {
      term = String(term || "").trim();
      if (term.length < 2 || REL_GENERIC[term]) return;
      if (/^[A-Za-z][A-Za-z ]*$/.test(term) && term.length < 4) return;
      var cur = termMap[term];
      if (!cur || kind < cur.kind) termMap[term] = { ids: [id], kind: kind };
      else if (kind === cur.kind && cur.ids.indexOf(id) < 0) cur.ids.push(id);
    }
    teas.forEach(function (x) {
      addTerm(x.name, x.id, 0);
      (x.alias || []).forEach(function (a) { addTerm(a, x.id, 1); });
      if (x.sub && x.sub.length >= 5) addTerm(x.sub, x.id, 1);
      var base = relBaseName(x.name);
      if (base !== x.name) addTerm(base, x.id, 2);
    });
    var byFirst = {};
    Object.keys(termMap).forEach(function (term) {
      var v = termMap[term];
      if (v.ids.length !== 1) return;
      var k = term.charAt(0).toLowerCase();
      (byFirst[k] = byFirst[k] || []).push({ term: term, id: v.ids[0] });
    });
    Object.keys(byFirst).forEach(function (k) {
      byFirst[k].sort(function (a, b) { return b.term.length - a.term.length; });
    });
    /* 설명 언급 그래프 — 긴 이름 우선, 앞 글자가 이어진 말(무이산의 이산)은 제외 */
    var mentions = {};
    var groupById = {};
    teas.forEach(function (x) { groupById[x.id] = x.group; });
    teas.forEach(function (x) {
      var text = relText(x);
      var found = {};
      var i = 0;
      while (i < text.length) {
        var arr = byFirst[text.charAt(i).toLowerCase()];
        var hit = null;
        if (arr && !relIsLetter(text.charAt(i - 1))) {
          for (var n = 0; n < arr.length; n++) {
            if (arr[n].id === x.id) continue;
            var seg = text.substr(i, arr[n].term.length);
            if (seg === arr[n].term || seg.toLowerCase() === arr[n].term.toLowerCase()) { hit = arr[n]; break; }
          }
        }
        if (hit) {
          /* 무카페인이 끼는 언급은 향 비유("누룽지 고소함", "장미 향")를
             빼고 재료 문맥만 남깁니다. */
          var after = text.slice(i + hit.term.length, i + hit.term.length + 30);
          var simile = (x.group === "everyday" || groupById[hit.id] === "everyday") &&
            /(향|단맛|고소함|같은|닮은|닮아|처럼)/.test(after) &&
            !/넣고|넣어|섞어|섞은|함께|채워|채운|겹쳐|겹친|입힌|입혀|옮긴|옮겨|블렌드|재료로|재료가|쓰이는|쓰입니다|향을 더해/.test(after);
          if (!simile && !found[hit.id]) {
            found[hit.id] = text.slice(Math.max(0, i - 80), i + hit.term.length + 80);
          }
          i += hit.term.length;
        } else i++;
      }
      mentions[x.id] = found;
    });
    var tokenFreq = {};
    var firstToken = {};
    teas.forEach(function (x) {
      var tok = relBaseName(x.name).split(/\s+/)[0];
      firstToken[x.id] = tok;
      if (tok && tok.length >= 2) tokenFreq[tok] = (tokenFreq[tok] || 0) + 1;
    });
    var originTokens = {};
    var originFreq = {};
    teas.forEach(function (x) {
      originTokens[x.id] = relOriginTokens(x);
      Object.keys(originTokens[x.id]).forEach(function (tok) {
        originFreq[tok] = (originFreq[tok] || 0) + 1;
      });
    });
    var methods = {};
    teas.forEach(function (x) {
      var s = [x.name, x.oneLine, x.origin, x.story, x.process].filter(Boolean).join(" ");
      methods[x.id] = REL_METHODS.filter(function (m) { return m.test(x, s); });
    });
    /* 같은 가향·혼합 재료 — 얼 그레이·레이디 그레이의 베르가못처럼
       제다 설명에 같은 재료가 나오면 친척으로 잇습니다. 향 비유가
       섞이지 않게 소개·제다 문장만 봅니다. */
    var REL_INGREDIENTS = ["베르가못", "자스민", "백란", "주란", "대대화", "계화",
      "연꽃", "진피", "청귤", "홍귤", "찹쌀향", "나미향", "현미", "연유",
      "수레국화", "장미꽃잎"];
    var ingredients = {};
    teas.forEach(function (x) {
      /* 소개 문장의 향 비유("자스민 같은 꽃향")가 끼지 않게 제다만 봅니다 */
      var s = x.process || "";
      ingredients[x.id] = REL_INGREDIENTS.filter(function (w) { return s.indexOf(w) >= 0; });
    });
    /* 명차 묶음 — "안계 4대 명차", "무이 4대 명총", "세계 3대 홍차"처럼
       설명에 같은 묶음 표현이 나오면 그 묶음끼리 잇습니다.
       "세계 3대 홍차 수출국" 같은 우연한 표현은 제외합니다. */
    var sets = {};
    teas.forEach(function (x) {
      var text = relText(x);
      var found = {};
      var re = /([가-힣]{2,4})\s*(3|4|10)대\s*(명차|명총|공부홍차|공부|홍차)(?!\s*수출)/g;
      var m;
      while ((m = re.exec(text))) {
        if (/[0-9]/.test(text.charAt(m.index - 1))) continue;
        found[m[1] + " " + m[2] + "대 " + m[3]] = 1;
      }
      sets[x.id] = Object.keys(found);
    });
    /* 이름 속 낱말 — 레이디 그레이의 "그레이"가 얼 그레이 안에 있는
       것처럼, 이름 어느 자리에든 같은 낱말이 있으면 계열로 봅니다. */
    var nameWords = {};
    var wordFreq = {};
    teas.forEach(function (x) {
      var words = relBaseName(x.name).split(/\s+/).filter(function (w) {
        return w.length >= 2 && !REL_GENERIC[w];
      });
      nameWords[x.id] = words;
      words.forEach(function (w) { wordFreq[w] = (wordFreq[w] || 0) + 1; });
    });
    var index = {
      mentions: mentions, firstToken: firstToken, tokenFreq: tokenFreq,
      originTokens: originTokens, originFreq: originFreq, methods: methods,
      ingredients: ingredients, sets: sets, nameWords: nameWords, wordFreq: wordFreq
    };
    relIndexCache = { lang: lang, index: index };
    return index;
  }

  function relatedTeas(item) {
    if (!item || item.kind === "group") return [];
    var idx = buildRelIndex();
    var out = [];
    (D.teas || []).forEach(function (x) {
      if (x.id === item.id) return;
      var score = 0;
      var reasons = [];
      function add(points, key, label) {
        if (points <= 0) return;
        score += points;
        reasons.push({ points: points, key: key, label: label || null });
      }
      var everyday = item.group === "everyday" || x.group === "everyday";
      /* 설명 언급 — 교배·재료 문맥이면 이유를 그렇게 적습니다.
         무카페인이 끼면 재료 문맥일 때만 셉니다. "대추 단맛"·"장미 향" 같은
         향 비유나 "동아시아"의 동아 같은 우연한 글자는 연관이 아닙니다. */
      var fwd = idx.mentions[item.id] && idx.mentions[item.id][x.id];
      var rev = idx.mentions[x.id] && idx.mentions[x.id][item.id];
      if (everyday && (fwd || rev)) {
        var ectx = (fwd || "") + " " + (rev || "");
        if (!/넣고|넣어|섞어|섞은|함께|채워|채운|겹쳐|겹친|입힌|입혀|옮긴|옮겨|블렌드|재료로|재료가|쓰이는|쓰입니다|향으로 유명|향을 더해|향신료|ingredient|blended with/i.test(ectx)) {
          fwd = null;
          rev = null;
        }
      }
      if (fwd || rev) {
        var ctx = (fwd || "") + " " + (rev || "");
        var key = /교배|부모|모본|부본|자손|품종|cross|parent|cultivar/i.test(ctx) ? "rel.lineage"
          : /재료|원료|베이스|가향|인향|향(을|를)?\s*입히|향을 입힌|ingredient|base leaf/i.test(ctx) ? "rel.ingredient"
          : "rel.mention";
        add((fwd ? 55 : 0) + (rev ? 50 : 0) + (fwd && rev ? 15 : 0), key);
        /* 블렌딩차의 재료 차 — 잉글리쉬 브렉퍼스트의 아쌈·기문처럼
           배합 재료로 언급된 차는 재료 차로 앞세웁니다 */
        if ((item.group === "blend" || x.group === "blend") &&
            /섞|베이스|바탕|비중|중심|주 재료|앞세워|배합/.test(ctx)) {
          add(70, "rel.ingredient", "재료 차");
        }
      }
      /* 이름 계열 — 자스민 녹차·자스민꽃·자스민 용주, 우전 (제주)·우전 (하동) */
      var baseA = relBaseName(item.name);
      var baseB = relBaseName(x.name);
      var tokA = idx.firstToken[item.id];
      var tokB = idx.firstToken[x.id];
      if (baseA && baseA === baseB) add(60, "rel.family");
      else if (tokA && tokA.length >= 2 && !REL_GENERIC[tokA] && (idx.tokenFreq[tokA] || 0) <= 20 &&
               (tokA === tokB || baseB.indexOf(tokA) === 0)) add(45, "rel.family");
      else if (tokB && tokB.length >= 2 && !REL_GENERIC[tokB] && (idx.tokenFreq[tokB] || 0) <= 20 &&
               baseA.indexOf(tokB) === 0) add(45, "rel.family");
      if (!everyday) {
        /* 이름 속 같은 낱말 — 얼 그레이↔레이디 그레이의 "그레이" */
        var sharedWord = (idx.nameWords[item.id] || []).some(function (w) {
          return (idx.wordFreq[w] || 0) <= 10 && baseB.indexOf(w) >= 0 && w !== baseA;
        }) || (idx.nameWords[x.id] || []).some(function (w) {
          return (idx.wordFreq[w] || 0) <= 10 && baseA.indexOf(w) >= 0 && w !== baseB;
        });
        if (sharedWord) add(50, "rel.family");
        /* 같은 가향·혼합 재료 — 베르가못, 자스민, 진피 등 */
        var sharedIng = (idx.ingredients[item.id] || []).filter(function (w) {
          return (idx.ingredients[x.id] || []).indexOf(w) >= 0;
        });
        if (sharedIng.length) {
          var scentWords = { "베르가못": 1, "자스민": 1, "백란": 1, "주란": 1, "대대화": 1, "계화": 1, "연꽃": 1 };
          add(45, "rel.ingredient",
            sharedIng[0] + (scentWords[sharedIng[0]] ? " 가향" : " 재료"));
        }
        /* 명차 묶음 — 안계 4대 명차, 무이 4대 명총 등 */
        var sharedSet = (idx.sets[item.id] || []).filter(function (k) {
          return (idx.sets[x.id] || []).indexOf(k) >= 0;
        })[0];
        if (sharedSet) add(80, "rel.set", sharedSet);
        /* 같은 제다 방식 — CTC끼리, 무이 암차끼리, 안계 우롱끼리 */
        var mine = idx.methods[item.id] || [];
        var theirs = idx.methods[x.id] || [];
        mine.forEach(function (m) {
          if (theirs.indexOf(m) >= 0) add(m.w, "rel." + m.key);
        });
        /* 흑차는 대표인 보이차로 먼저 이어 줍니다 (육보차↔보이차) */
        if (item.group === "dark" && /보이/.test(x.name)) add(12, "rel.puer");
        /* 기타는 서로 이어 줍니다. 마테·야우폰·구아유사는 감탕나무 계열 */
        if (item.group === "etc" && x.group === "etc") {
          var ilex = { "herb-mate": 1, "etc-yaupon": 1, "etc-guayusa": 1 };
          add(45, ilex[item.id] && ilex[x.id] ? "rel.mate" : "rel.etc");
          if (ilex[item.id] && ilex[x.id]) add(45, "rel.mate");
        }
        /* 같은 산지 — 산지 토큰이 겹치고 같은 계열이면 */
        var sharedOrigin = 0;
        Object.keys(idx.originTokens[item.id] || {}).forEach(function (tok) {
          if (idx.originTokens[x.id] && idx.originTokens[x.id][tok]) {
            var f = idx.originFreq[tok] || 0;
            if (f >= 2 && f <= 25) sharedOrigin++;
          }
        });
        if (sharedOrigin) add(item.group === x.group ? 30 : 15, "rel.origin");
        /* 비슷한 향미 — 같은 계열 안에서 향 태그가 겹치는 만큼 */
        if (item.group === x.group) {
          var aromaA = {};
          String(item.traits || "").split(/\s+/).forEach(function (c) { if (c.indexOf("a-") === 0) aromaA[c] = 1; });
          var sharedAroma = 0;
          String(x.traits || "").split(/\s+/).forEach(function (c) { if (aromaA[c]) sharedAroma++; });
          if (sharedAroma) add(Math.min(24, sharedAroma * 8), "rel.flavor");
          if (item.country && x.country && item.country.code === x.country.code) add(10, "rel.origin");
        }
      }
      if (score >= 40) {
        reasons.sort(function (a, b) { return b.points - a.points; });
        var mateReason = reasons.filter(function (r) { return r.key === "rel.mate"; })[0];
        var labeled = reasons.filter(function (r) { return r.label && r.label !== "재료 차"; })[0] ||
          reasons.filter(function (r) { return r.label; })[0];
        var topReason = mateReason || labeled || reasons[0];
        out.push({
          tea: x, score: score,
          reason: topReason ? topReason.key : "rel.mention",
          reasonLabel: lang === "ko" && topReason ? topReason.label : null
        });
      }
    });
    out.sort(function (a, b) {
      return b.score - a.score || String(a.tea.name).localeCompare(String(b.tea.name));
    });
    /* 고정 연관은 점수와 상관없이 먼저 넣고, 나머지는 로직 순으로 채웁니다 */
    var pinned = (REL_PINNED[item.id] || []).map(function (p) {
      var pid = typeof p === "string" ? p : p.id;
      var tea = null;
      (D.teas || []).forEach(function (x) { if (x.id === pid) tea = x; });
      if (!tea || tea.id === item.id) return null;
      var scored = out.filter(function (r) { return r.tea.id === pid; })[0];
      return {
        tea: tea,
        score: scored ? scored.score : 0,
        reason: (typeof p === "object" && p.reason) || (scored && scored.reason) || "rel.mention",
        reasonLabel: lang === "ko" && typeof p === "object" ? p.label || null : null
      };
    }).filter(Boolean);
    if (pinned.length) {
      var pinnedIds = {};
      pinned.forEach(function (r) { pinnedIds[r.tea.id] = 1; });
      out = pinned.concat(out.filter(function (r) { return !pinnedIds[r.tea.id]; }));
    }
    out = out.slice(0, 4);
    /* 잎차·블렌딩은 파도타기가 끊기지 않게 최소 4개까지 잇습니다.
       산지 토큰이 겹치는 차(잭살↔하동 차들)를 먼저, 그다음 같은 계열
       (육보차↔보이차 같은 흑차)·같은 나라·비슷한 향미 순으로 채웁니다.
       무카페인은 실제 관계가 있을 때만 보여주므로 채움 대상에서 뺍니다. */
    if (item.group !== "everyday" && out.length < 4) {
      var have = {};
      out.forEach(function (r) { have[r.tea.id] = 1; });
      var aromaMine = {};
      String(item.traits || "").split(/\s+/).forEach(function (c) {
        if (c.indexOf("a-") === 0) aromaMine[c] = 1;
      });
      var fill = [];
      (D.teas || []).forEach(function (x) {
        if (x.id === item.id || have[x.id] || x.group === "everyday") return;
        if (item.group !== "etc" && x.group === "etc") return;
        var s = 0;
        var originScore = 0;
        Object.keys(idx.originTokens[item.id] || {}).forEach(function (tok) {
          if (idx.originTokens[x.id] && idx.originTokens[x.id][tok]) {
            var f = idx.originFreq[tok] || 0;
            originScore += f <= 25 ? 30 : f <= 60 ? 15 : 5;
          }
        });
        originScore = Math.min(60, originScore);
        s += originScore;
        if (item.group === x.group) s += 25;
        if (item.country && x.country && item.country.code === x.country.code) s += 10;
        var sharedAroma = 0;
        String(x.traits || "").split(/\s+/).forEach(function (c) {
          if (aromaMine[c]) sharedAroma++;
        });
        s += Math.min(18, sharedAroma * 6);
        var mineM = idx.methods[item.id] || [];
        var theirsM = idx.methods[x.id] || [];
        mineM.forEach(function (m) { if (theirsM.indexOf(m) >= 0) s += 20; });
        if (s > 0) {
          fill.push({
            tea: x, score: s,
            reason: originScore >= 30 ? "rel.origin"
              : item.group === x.group ? "rel.family" : "rel.flavor"
          });
        }
      });
      fill.sort(function (a, b) {
        return b.score - a.score || String(a.tea.name).localeCompare(String(b.tea.name));
      });
      while (out.length < 4 && fill.length) out.push(fill.shift());
      /* 그래도 모자라면 같은 분류, 그다음 전체에서 채워 딱 4개를 맞춥니다. */
      if (out.length < 4) {
        var rest = (D.teas || []).filter(function (x) {
          return x.id !== item.id && !have[x.id] && x.group !== "everyday" &&
            !out.some(function (r) { return r.tea.id === x.id; });
        }).sort(function (a, b) {
          var ga = a.group === item.group ? 0 : 1;
          var gb = b.group === item.group ? 0 : 1;
          return ga - gb || String(a.name).localeCompare(String(b.name));
        });
        while (out.length < 4 && rest.length) {
          out.push({ tea: rest.shift(), score: 0, reason: "rel.family" });
        }
      }
    }
    return out;
  }

  function relatedHtml(item) {
    var rel = relatedTeas(item);
    if (!rel.length) return "";
    return (
      '<div class="detail rel-teas"><h4>' + esc(t("rel.title")) + '</h4><div class="rel-grid">' +
      rel.map(function (r) {
        var x = r.tea;
        var thumb = x.photo
          ? '<img data-save-photo="' + esc(x.id) + '" src="' + esc(thumbSrc(x.photo)) + '" alt="" loading="lazy" width="44" height="44"' + photoStyle(x.photo) + ' />'
          : '<span class="rel-glyph" style="background:' + x.accentSoft + ";color:" + x.accent + '">' + esc(x.hanja) + "</span>";
        return (
          '<button type="button" class="rel-card" data-rel-open="' + esc(x.id) + '">' +
          '<span class="rel-thumb">' + thumb + "</span>" +
          '<span class="rel-name">' + esc(x.name) + "</span>" +
          '<span class="rel-why">' + esc(r.reasonLabel || t(r.reason)) + "</span>" +
          "</button>"
        );
      }).join("") +
      "</div></div>"
    );
  }

  /* 펼친 카드에만 연관 차종을 채우고, 누르면 그 차 상세가 바로 열립니다.
     뒤로 가면 원래 차로 돌아오도록 지금 상태를 히스토리에 남깁니다. */
  function fillRelated(card) {
    if (!card) return;
    var slot = card.querySelector("[data-related-slot]");
    if (!slot || slot.getAttribute("data-filled")) return;
    slot.setAttribute("data-filled", "1");
    var item = D.byId(slot.getAttribute("data-related-slot"));
    if (!item || item.kind === "group") return;
    slot.innerHTML = relatedHtml(item);
    $$("[data-rel-open]", slot).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var back = {
          open: guideState.open, focus: guideState.focus, filter: guideState.filter,
          q: guideState.q, mark: guideState.mark, scrollY: window.scrollY || 0
        };
        try {
          history.replaceState({ teafaiTeaBack: back }, "");
          history.pushState({ teafaiTea: btn.getAttribute("data-rel-open") }, "");
        } catch (e) {}
        openTeaInGuide(btn.getAttribute("data-rel-open"), true);
      });
    });
  }
  /* 관능 평가표 — 차마다 표는 무조건 하나만 보여 줍니다. 티키피디아
     기본 평가(sensory.js)와 회원 시음 리뷰(커뮤니티)·내 개인 시음 기록을
     모두 같은 표에 데이터로 쌓아 향6·맛6 평균(소수)으로 표시합니다.
     무카페인 제외 433종은 처음에 총 5개 평가가 평균에 들어갑니다:
     회원 평가가 없으면 티키피디아 평가 5개, 회원 리뷰 2건이 있으면
     (예: 철관음) 티키피디아 평가 3개만 더해 총 5개입니다. 더한 평가
     2개는 기존 평균이 0인 요소에만 1.25~1.75점을 주어 표시 평균이
     0.5~0.7점이 되게 하되, 상큼하지 않은 차(상큼한맛이 원래 0이던
     100종)는 상큼한맛 표시 평균이 0.3~0.4점(0.5 아래)이 되게 했고,
     0이 아닌 요소의 표시 평균은 그대로입니다. 모든 요소에 조금이라도
     점수가 있게 하려는 것입니다. 이후 회원
     평가가 쌓이면 같은 평균에 계속 누적됩니다(티키피디아 기본 평가와
     이번 평가 1세트는 기준 데이터로 남아 0점이 다시 남지 않습니다).
     무카페인은 새 평가를 추가하지 않고 기존 기본 평가 1개와 회원
     평가를 한 표 평균으로 합칩니다. */
  function sensoryData(item) {
    var hiddenIds = loadHidden();
    var seen = {}, sum = {}, memberCount = 0;
    function addScores(key, radar, flavors) {
      if (!key || seen[key]) return;
      var scores = normRadar(radar, flavors);
      var has = Object.keys(scores).some(function (k) { return scores[k] > 0; });
      if (!has) return;
      seen[key] = true;
      memberCount++;
      Object.keys(scores).forEach(function (k) { sum[k] = (sum[k] || 0) + scores[k]; });
    }
    allPosts().forEach(function (post) {
      if (!post || post.seed || post.type !== "review") return;
      if (isPostHidden(post.id, hiddenIds)) return;
      var match = post.teaId === item.id ||
        (!post.teaId && String(post.teaName || "").trim() === item.name);
      if (!match) return;
      addScores("post:" + post.id, post.radar, post.flavors);
    });
    loadNotes().forEach(function (note) {
      if (!note || note.teaId !== item.id) return;
      addScores("note:" + note.id, note.radar, note.flavors);
    });
    /* 티키피디아 기본 평가 데이터 — 모든 차종 처음 총 5개가 되도록
       회원 평가 수에 맞춰 넣습니다. 추가 평가 앞 세트가 0인 요소를
       채우므로, 회원 평가가 많아도 최소 기본+추가 1세트(2개)는 남깁니다. */
    var basic = basicSensoryScores(item);
    var extras = extraSensoryScores(item);
    var seeds = [];
    if (basic) {
      if (extras.length) {
        var seedCount = Math.max(2, 5 - memberCount);
        seeds = [basic].concat(extras).slice(0, seedCount);
      } else {
        seeds = [basic];
      }
    }
    seeds.forEach(function (scores) {
      Object.keys(scores).forEach(function (k) { sum[k] = (sum[k] || 0) + scores[k]; });
    });
    var count = memberCount + seeds.length;
    var avg = {};
    RADAR_GROUPS.forEach(function (g) { g.axes.forEach(function (a) {
      avg[a.id] = count ? (sum[a.id] || 0) / count : 0;
    }); });
    var caution = (item.id === "herb-iris" || item.id === "herb-freesia")
      ? " " + radarText(23) : "";
    var title = radarText(15) + (count ? " · " + radarText(24).replace("{n}", count) : "");
    var note = basic ? caution.trim()
      : (memberCount ? radarText(17).replace("{n}", memberCount) : radarText(18));
    return { avg: avg, count: count, memberCount: memberCount,
      seedCount: seeds.length, title: title, note: note };
  }
  function sensoryScoresRaw(raw) {
    if (!raw || raw.length !== 12) return null;
    var ids = ["floral", "fruit", "medicinal", "roast", "grain", "herb",
      "sweet", "tangy", "umami", "bitter", "nutty", "refreshing"], out = {};
    ids.forEach(function (id, i) { out[id] = Math.max(0, Math.min(5, Number(raw[i]) || 0)); });
    return out;
  }
  function basicSensoryScores(item) {
    return sensoryScoresRaw((window.TEAFaiSensory || {})[item.id]);
  }
  function extraSensoryScores(item) {
    var raw = (window.TEAFaiSensoryExtra || {})[item.id];
    if (!Array.isArray(raw)) return [];
    return raw.map(sensoryScoresRaw).filter(Boolean);
  }
  /* 표는 하나만: 쌓인 평가 전체의 평균 레이더 하나를 보여 줍니다. */
  function sensoryHtml(item) {
    var data = sensoryData(item);
    return '<div class="detail sensory-detail"><h4>' + esc(data.title) + "</h4>" +
      flavorRadarHtml(data.avg, false, null, true) +
      (data.note ? '<p class="sensory-note">' + esc(data.note) + "</p>" : "") + "</div>";
  }
  function fillSensory(card) {
    if (!card) return;
    var slot = card.querySelector("[data-sensory-slot]");
    if (!slot) return;
    var item = D.byId(slot.getAttribute("data-sensory-slot"));
    if (!item || item.kind === "group") return;
    loadRemotePosts();
    slot.innerHTML = sensoryHtml(item);
  }
  function refreshSensory() {
    $$("[data-sensory-slot]").forEach(function (slot) {
      var card = slot.closest(".tea-card");
      if (card && card.classList.contains("open")) fillSensory(card);
    });
  }
  window.addEventListener("popstate", function (e) {
    if (window.__teafaiExiting) return;
    var st = e.state || {};
    if (st.teafaiTeaBack) {
      var back = st.teafaiTeaBack;
      guideState.open = back.open;
      guideState.focus = back.focus;
      guideState.filter = back.filter || "all";
      guideState.q = back.q || "";
      guideState.mark = back.mark || null;
      var input = $("#searchInput");
      if (input) input.value = guideState.q;
      renderFilterChips();
      ensureReadingForGuide();
      openGuideTab("leaf");
      window.scrollTo(0, back.scrollY || 0);
    } else if (st.teafaiTea) {
      openTeaInGuide(st.teafaiTea, true);
    }
  });

  /* 앱 종료 확인 (2026-12-18 CHOI): 첫 화면에서 뒤로 가기를 누르면
     바로 나가지 않고 "티키피디아에서 나가시겠습니까?" 대화창을 띄웁니다.
     가드 히스토리를 하나 쌓아 두고, 그 가드가 빠지는 순간(앱을 떠나려는
     뒤로 가기)에 대화창을 보여 줍니다. 취소하면 가드를 다시 쌓고,
     나가기를 누르면 히스토리를 한 칸씩 되짚어 앱을 나갑니다.
     (history.go(-2)는 남은 기록이 모자라면 아무 일도 하지 않고,
      기록이 많으면 앱 안쪽에 떨어져 나가기가 안 되는 문제가 있었습니다) */
  function exitText(kind) {
    var map = {
      ko: { ask: "티키피디아에서 나가시겠습니까?", leave: "나가기", cancel: "취소" , again: "뒤로 가기를 한 번 더 누르면 나갑니다", stay: "계속 사용하기" },
      en: { ask: "Leave TEAKIPEDIA?", leave: "Leave", cancel: "Cancel" , again: "Press Back once more to leave", stay: "Keep using" },
      "zh-CN": { ask: "要退出 TEAKIPEDIA 吗？", leave: "退出", cancel: "取消" , again: "再按一次返回键即可退出", stay: "继续使用" },
      "zh-TW": { ask: "要離開 TEAKIPEDIA 嗎？", leave: "離開", cancel: "取消" , again: "再按一次返回鍵即可離開", stay: "繼續使用" },
      yue: { ask: "要離開 TEAKIPEDIA 嗎？", leave: "離開", cancel: "取消" , again: "再撳一次返回掣就可以離開", stay: "繼續使用" },
      ja: { ask: "TEAKIPEDIA を終了しますか？", leave: "終了", cancel: "キャンセル" , again: "もう一度戻るボタンを押すと終了します", stay: "使い続ける" },
      hi: { ask: "क्या आप TEAKIPEDIA छोड़ना चाहते हैं?", leave: "छोड़ें", cancel: "रद्द करें" , again: "बाहर निकलने के लिए बैक एक बार और दबाएँ", stay: "इस्तेमाल जारी रखें" },
      ar: { ask: "هل تريد مغادرة TEAKIPEDIA؟", leave: "مغادرة", cancel: "إلغاء" , again: "اضغط زر الرجوع مرة أخرى للمغادرة", stay: "متابعة الاستخدام" },
      vi: { ask: "Bạn có muốn rời TEAKIPEDIA không?", leave: "Rời đi", cancel: "Hủy" , again: "Nhấn Quay lại một lần nữa để rời đi", stay: "Tiếp tục sử dụng" },
      fr: { ask: "Quitter TEAKIPEDIA ?", leave: "Quitter", cancel: "Annuler" , again: "Appuyez encore une fois sur Retour pour quitter", stay: "Continuer" },
      th: { ask: "ต้องการออกจาก TEAKIPEDIA หรือไม่?", leave: "ออก", cancel: "ยกเลิก" , again: "กดย้อนกลับอีกครั้งเพื่อออก", stay: "ใช้ต่อ" },
      es: { ask: "¿Salir de TEAKIPEDIA?", leave: "Salir", cancel: "Cancelar" , again: "Pulsa Atrás una vez más para salir", stay: "Seguir usando" },
      ru: { ask: "Выйти из TEAKIPEDIA?", leave: "Выйти", cancel: "Отмена" , again: "Нажмите «Назад» ещё раз, чтобы выйти", stay: "Продолжить" },
      tur: { ask: "TEAKIPEDIA'dan çıkmak istiyor musunuz?", leave: "Çık", cancel: "İptal" , again: "Çıkmak için Geri'ye bir kez daha basın", stay: "Kullanmaya devam et" },
      it: { ask: "Uscire da TEAKIPEDIA?", leave: "Esci", cancel: "Annulla" , again: "Premi ancora Indietro per uscire", stay: "Continua a usare" },
      ms: { ask: "Keluar dari TEAKIPEDIA?", leave: "Keluar", cancel: "Batal" , again: "Tekan Kembali sekali lagi untuk keluar", stay: "Terus guna" },
      my: { ask: "TEAKIPEDIA မှ ထွက်လိုပါသလား?", leave: "ထွက်မည်", cancel: "ပယ်ဖျက်မည်" , again: "ထွက်ရန် နောက်သို့ တစ်ကြိမ် ထပ်နှိပ်ပါ", stay: "ဆက်သုံးရန်" },
      km: { ask: "តើអ្នកចង់ចាកចេញពី TEAKIPEDIA ទេ?", leave: "ចាកចេញ", cancel: "បោះបង់" , again: "ចុចថយក្រោយម្តងទៀតដើម្បីចេញ", stay: "បន្តប្រើ" },
      mn: { ask: "TEAKIPEDIA-аас гарах уу?", leave: "Гарах", cancel: "Цуцлах" , again: "Гарахын тулд Буцах товчийг дахин нэг удаа дарна уу", stay: "Үргэлжлүүлэн ашиглах" },
      ind: { ask: "Keluar dari TEAKIPEDIA?", leave: "Keluar", cancel: "Batal" , again: "Tekan Kembali sekali lagi untuk keluar", stay: "Terus gunakan" },
      pt: { ask: "Sair do TEAKIPEDIA?", leave: "Sair", cancel: "Cancelar" , again: "Prima Voltar mais uma vez para sair", stay: "Continuar a usar" },
      de: { ask: "TEAKIPEDIA verlassen?", leave: "Verlassen", cancel: "Abbrechen" , again: "Drücken Sie noch einmal Zurück, um zu verlassen", stay: "Weiter verwenden" },
      sv: { ask: "Lämna TEAKIPEDIA?", leave: "Lämna", cancel: "Avbryt" , again: "Tryck på Tillbaka en gång till för att lämna", stay: "Fortsätt använda" },
      da: { ask: "Forlad TEAKIPEDIA?", leave: "Forlad", cancel: "Annuller" , again: "Tryk på Tilbage en gang til for at forlade", stay: "Fortsæt med at bruge" },
      nl: { ask: "TEAKIPEDIA verlaten?", leave: "Verlaten", cancel: "Annuleren" , again: "Druk nogmaals op Terug om te verlaten", stay: "Blijven gebruiken" },
      pl: { ask: "Opuścić TEAKIPEDIA?", leave: "Opuść", cancel: "Anuluj" , again: "Naciśnij Wstecz jeszcze raz, aby wyjść", stay: "Używaj dalej" },
      fi: { ask: "Poistutaanko TEAKIPEDIAsta?", leave: "Poistu", cancel: "Peruuta" , again: "Paina Takaisin vielä kerran poistuaksesi", stay: "Jatka käyttöä" },
      he: { ask: "לצאת מ-TEAKIPEDIA?", leave: "יציאה", cancel: "ביטול" , again: "לחצו שוב על חזרה כדי לצאת", stay: "המשך להשתמש" },
      tl: { ask: "Lumabas sa TEAKIPEDIA?", leave: "Lumabas", cancel: "Kanselahin" , again: "Pindutin muli ang Back para lumabas", stay: "Magpatuloy sa paggamit" },
      sw: { ask: "Kuondoka TEAKIPEDIA?", leave: "Ondoka", cancel: "Ghairi" , again: "Bonyeza Rudi tena ili kuondoka", stay: "Endelea kutumia" },
      si: {"ask":"ටීකිපීඩියා වෙතින් ඉවත් වෙන්නද?","cancel":"අවලංගු කරන්න","leave":"ඉවත් වන්න","again":"ඉවත් වීමට ආපසු බොත්තම තවත් වරක් ඔබන්න","stay":"දිගටම භාවිත කරන්න"},
      bn: {"ask":"TEAKIPEDIA থেকে বেরিয়ে যাবেন?","leave":"বেরিয়ে যান","cancel":"বাতিল করুন","again":"বেরিয়ে যেতে ব্যাক আবার একবার চাপুন","stay":"ব্যবহার চালিয়ে যান"}
    };
    var m = map[lang] || map.en;
    return m[kind] || map.en[kind] || "";
  }
  var exitDialogOpen = false;
  var exitConfirmed = false;
  var exitArmed = false;
  var exitStepTimer = null;
  var exitSteps = 0;
  /* 나가기 확정 후에는 popstate가 올 때마다 한 칸씩 더 뒤로 갑니다.
     이전 페이지가 있으면 그쪽으로 나가고, 앱 첫 진입 기록이 바닥이면
     더 갈 곳이 없어 popstate가 오지 않습니다. 그때 window.close()를
     시도하지만, 가드 기록 때문에 히스토리가 2칸 이상이라 크롬은
     스크립트 닫기를 막습니다(첫 기록에서 history.back()도 무동작).
     앱(TWA·PWA)을 실제로 끝내는 것은 기록이 없을 때의 기기 뒤로
     가기뿐이므로, 닫기가 막히면 가드를 다시 쌓지 않고 종료를
     무장합니다. 이어서 뒤로 가기를 한 번 더 누르면 그대로 나갑니다.
     무장 뒤에는 안내 토스트를 띄우지 않습니다(기존 질문 문구를 다시
     보여주면 대화창이 또 뜬 것처럼 보여 헷갈렸습니다). 무장은
     시간으로 풀지 않고, 빈 화면을 눌러도 풀지 않습니다(토스트를
     보고 화면을 누르면 가드가 복원돼 다음 뒤로 가기에서 대화창이
     다시 뜨는 순환이 됐습니다). 탭·버튼·입력칸처럼 머물겠다는
     조작을 할 때만 가드를 복원합니다. 나가기 확정 표시는
     sessionStorage에 잠시 남겨, 되짚는 도중 이전 티키피디아
     문서로 넘어가도 그 문서가 가드를 쌓지 않고 계속 나가게 합니다. */
  var EXIT_FLAG_KEY = "teafai.exiting.v1";
  function exitFlagSet() {
    try { sessionStorage.setItem(EXIT_FLAG_KEY, String(Date.now())); } catch (e) {}
  }
  function exitFlagClear() {
    try { sessionStorage.removeItem(EXIT_FLAG_KEY); } catch (e) {}
  }
  function exitFlagFresh() {
    try {
      var t = Number(sessionStorage.getItem(EXIT_FLAG_KEY) || 0);
      return t > 0 && Date.now() - t < 30000;
    } catch (e) { return false; }
  }
  function exitFinish() {
    exitConfirmed = false;
    window.__teafaiExiting = false;
    try { window.close(); } catch (e) {}
    if (exitDialogOpen) return;
    exitArmed = true;
    exitFlagClear();
    showExitArmed();
  }
  /* 나가기 확정 뒤에는 안내 화면이 전체를 덮습니다. 화면을 누르거나
     가장자리에서 뒤로 가기 제스처를 시작해도 무장이 풀리지 않습니다.
     (예전에는 pointerdown이 탭·버튼 위에서 무장을 풀고 가드를 복원해,
     제스처 뒤로 가기나 화면 탭 뒤에 대화창이 다시 뜨는 순환이 됐습니다.)
     머물려면 안내 화면의 계속 사용하기 버튼을 눌러야 합니다. */
  function exitStay() {
    exitArmed = false;
    exitConfirmed = false;
    window.__teafaiExiting = false;
    if (exitStepTimer) { clearTimeout(exitStepTimer); exitStepTimer = null; }
    exitFlagClear();
    hideExitArmed();
    pushExitGuard();
  }
  function hideExitArmed() {
    var el = $("#exitArmed");
    if (el) { el.hidden = true; el.style.display = "none"; }
    syncModalOpen();
  }
  function showExitArmed() {
    var el = $("#exitArmed");
    if (!el) {
      el = document.createElement("div");
      el.id = "exitArmed";
      el.setAttribute("role", "alertdialog");
      el.setAttribute("aria-modal", "true");
      el.style.cssText = "position:fixed;inset:0;z-index:400;display:flex;" +
        "align-items:center;justify-content:center;padding:24px;" +
        "background:rgba(20,32,24,.55)";
      el.innerHTML =
        '<div style="background:#f7f3eb;color:#1b3b2b;border-radius:18px;' +
        'padding:28px 24px;max-width:340px;width:100%;text-align:center;' +
        'box-shadow:0 18px 50px rgba(0,0,0,.35)">' +
        '<p id="exitArmedText" style="margin:0 0 20px;font-size:17px;' +
        'font-weight:700;line-height:1.5"></p>' +
        '<button type="button" id="exitStay" style="width:100%;padding:13px;' +
        'border:0;border-radius:12px;background:#1b3b2b;color:#f7f3eb;' +
        'font-size:15px;font-weight:700;cursor:pointer"></button></div>';
      document.body.appendChild(el);
      el.querySelector("#exitStay").addEventListener("click", exitStay);
    }
    el.querySelector("#exitArmedText").textContent = exitText("again");
    el.querySelector("#exitStay").textContent = exitText("stay");
    el.hidden = false;
    el.style.display = "flex";
    syncModalOpen();
  }
  function exitStep() {
    if (!exitConfirmed || exitSteps > 100) return;
    exitSteps++;
    if (exitStepTimer) clearTimeout(exitStepTimer);
    exitStepTimer = setTimeout(exitFinish, 800);
    try { history.back(); } catch (e) {}
  }
  /* 가드마다 순번을 붙입니다. 첫 화면에서는 가드가 두 겹 쌓일 수 있어
     (조기 가드 + 첫 터치 가드, 또는 옛 껍데기와 새 앱 파일이 섞인 경우)
     뒤로 가기가 옛 가드 기록에 떨어지는데, 예전에는 그 기록을 그냥
     지나쳐 대화창이 안 뜨고 가드만 소모됐습니다. 순번이 지금보다
     작은 가드에 떨어지면 앱을 떠나려는 뒤로 가기로 봅니다. */
  var exitSeq = Number(window.__teafaiExitSeq || 0) || 0;
  function pushExitGuard() {
    exitSeq++;
    window.__teafaiExitSeq = exitSeq;
    try {
      history.pushState({ teafaiExitGuard: true, teafaiExitSeq: exitSeq }, "");
    } catch (e) {}
  }
  /* 크롬은 사용자가 화면을 한 번도 누르지 않은 문서가 쌓은 히스토리
     기록을 뒤로 가기에서 건너뜁니다(history manipulation intervention).
     그래서 앱을 열고 첫 화면(녹차 목록)에서 아무것도 누르지 않은 채
     뒤로 가기를 누르면 가드를 건너뛰어 대화창 없이 나가 버리고,
     메뉴를 한 번 눌러 본 다른 화면에서는 대화창이 떴습니다.
     첫 터치·스크롤 시작·키 입력이 있을 때 그 순간 가드를 한 겹 더
     쌓으면, 그 기록은 사용자 조작으로 쌓인 것이라 건너뛰어지지
     않습니다. 조기 가드(index.html)가 이미 이 일을 했으면 건너뜁니다. */
  function exitActivateOnce() {
    if (window.__teafaiExitActivated) return;
    window.__teafaiExitActivated = true;
    document.removeEventListener("pointerdown", exitActivateOnce, true);
    document.removeEventListener("keydown", exitActivateOnce, true);
    if (exitConfirmed || exitArmed || exitDialogOpen) return;
    if (exitFlagFresh()) return;
    pushExitGuard();
  }
  if (!window.__teafaiExitActivated) {
    document.addEventListener("pointerdown", exitActivateOnce, true);
    document.addEventListener("keydown", exitActivateOnce, true);
  }
  function closeExitDialog() {
    var modal = $("#exitModal");
    if (modal) modal.hidden = true;
    syncModalOpen();
    exitDialogOpen = false;
  }
  function showExitDialog() {
    if (exitDialogOpen) return;
    var modal = $("#exitModal");
    if (!modal) {
      modal = document.createElement("div");
      modal.className = "modal";
      modal.id = "exitModal";
      modal.innerHTML =
        '<div class="modal-back" data-exit-cancel></div>' +
        '<div class="sheet" role="alertdialog" aria-modal="true" aria-labelledby="exitTitle">' +
          '<div class="sheet-head"><h2 id="exitTitle"></h2></div>' +
          '<div class="sheet-body"><div class="form-row">' +
            '<button class="btn btn-dark" type="button" id="exitLeave"></button>' +
            '<button class="btn btn-ghost" type="button" data-exit-cancel></button>' +
          "</div></div>" +
        "</div>";
      document.body.appendChild(modal);
      modal.querySelectorAll("[data-exit-cancel]").forEach(function (el) {
        el.addEventListener("click", function () {
          exitFlagClear();
          hideExitArmed();
          closeExitDialog();
        });
      });
      modal.querySelector("#exitLeave").addEventListener("click", function () {
        closeExitDialog();
        exitFlagSet();
        /* 되짚는 동안 화면을 덮어, 탭이 무장을 풀거나 다른 화면으로
           새지 않게 하고 다음 뒤로 가기가 나가기임을 분명히 보여 줍니다 */
        showExitArmed();
        if (history.length <= 1) {
          try { window.close(); } catch (e) {}
          exitArmed = true;
          exitFlagClear();
          return;
        }
        exitConfirmed = true;
        window.__teafaiExiting = true;
        exitSteps = 0;
        exitStep();
      });
    }
    modal.querySelector("#exitTitle").textContent = exitText("ask");
    modal.querySelector("[data-exit-cancel].btn").textContent = exitText("cancel");
    modal.querySelector("#exitLeave").textContent = exitText("leave");
    modal.hidden = false;
    syncModalOpen();
    exitDialogOpen = true;
  }
  function exitResume() {
    if (exitConfirmed || exitArmed || exitDialogOpen) return;
    if (!exitFlagFresh()) return;
    exitConfirmed = true;
    window.__teafaiExiting = true;
    exitSteps = 0;
    showExitArmed();
    setTimeout(exitStep, 50);
  }
  window.__teafaiExitReady = true;
  if (exitFlagFresh()) {
    /* 나가기를 확정한 뒤 되짚어 온 이전 티키피디아 문서입니다.
       가드를 쌓지 않고 계속 나갑니다. */
    exitResume();
  } else if (!window.__teafaiExitGuardEarly) {
    pushExitGuard();
  }
  if (window.__teafaiExitDialogPending) {
    /* 앱 파일이 늦게 도착하는 동안 뒤로 가기를 눌러 조기 가드가
       막아 둔 경우입니다. 이제 종료 대화창을 띄웁니다. */
    window.__teafaiExitDialogPending = false;
    showExitDialog();
  }
  window.addEventListener("pageshow", function (e) {
    if (e && e.persisted) exitResume();
  });
  window.addEventListener("popstate", function (e) {
    if (exitConfirmed) { exitStep(); return; }
    if (exitArmed) {
      /* 무장했는데 내부 기록이 남아 있으면 바닥까지 계속 되짚습니다.
         바닥이면 이 popstate 자체가 오지 않고 기기 뒤로 가기가
         앱을 끝냅니다. 안내 화면은 그대로 둡니다. */
      showExitArmed();
      try { history.back(); } catch (err) {}
      return;
    }
    var st = e.state || {};
    if (st.teafaiTeaBack || st.teafaiTea) return;
    if (st.teafaiExitGuard) {
      var seq = Number(st.teafaiExitSeq || 0) || 0;
      if (seq >= exitSeq) {
        /* 앞으로 가기로 가드에 다시 온 경우입니다. */
        exitSeq = seq;
        window.__teafaiExitSeq = exitSeq;
        return;
      }
      /* 뒤로 가기가 옛 가드 기록에 떨어졌습니다(첫 화면에서 가드가
         두 겹 쌓인 경우). 가드만 소모하지 않고 종료를 확인합니다. */
    }
    /* 해시(#guide 등)로 들어온 첫 화면도 여기로 옵니다. 예전에는
       해시가 있으면 그냥 돌아가 가드만 소모되고 대화창이 안 떴습니다. */
    /* 앱을 떠나려는 뒤로 가기 — 가드를 다시 쌓고 종료를 확인합니다 */
    pushExitGuard();
    showExitDialog();
  });


  /* ---------------- 카드 이미지 저장·공유 (2026-12-14 CHOI) ----------------
     저장·공유 버튼을 누르면 지금 언어·테마 그대로 카드 이미지를 그려
     PNG로 내려받습니다. 사진은 자유 라이선스라 출처·라이선스를
     이미지 아래에 함께 적습니다. */
  function cardSaveText(kind) {
    var map = {
      ko: { save: "저장", share: "공유", copied: "링크를 복사했어요", hint: "저장 버튼을 누르면 카드 이미지를 저장할 수 있어요", saved: "카드 이미지를 저장했어요", failed: "이미지를 만들지 못했어요", locked: "다우 회원부터 이용 가능합니다" },
      en: { save: "Save", share: "Share", copied: "Link copied", hint: "Tap the Save button to save the card as an image", saved: "Card image saved", failed: "Could not create the image", locked: "Available from the Tea Friend plan" },
      "zh-CN": { save: "保存", share: "分享", copied: "链接已复制", hint: "点保存按钮可将卡片保存为图片", saved: "卡片图片已保存", failed: "无法生成图片", locked: "茶友会员起可使用" },
      "zh-TW": { save: "儲存", share: "分享", copied: "連結已複製", hint: "點儲存按鈕可將卡片儲存為圖片", saved: "卡片圖片已儲存", failed: "無法產生圖片", locked: "茶友會員起可使用" },
      yue: { save: "儲存", share: "分享", copied: "連結複製咗", hint: "撳儲存掣可以將卡片儲存做圖片", saved: "卡片圖片儲存咗", failed: "整唔到圖片", locked: "茶友會員先可以用" },
      ja: { save: "保存", share: "共有", copied: "リンクをコピーしました", hint: "保存ボタンを押すとカードを画像として保存できます", saved: "カード画像を保存しました", failed: "画像を作成できませんでした", locked: "茶友会員から利用できます" },
      hi: { save: "सहेजें", share: "साझा करें", copied: "लिंक कॉपी हो गया", hint: "कार्ड को छवि के रूप में सहेजने के लिए सहेजें बटन दबाएँ", saved: "कार्ड छवि सहेज ली गई", failed: "छवि नहीं बन सकी", locked: "चाय मित्र योजना से उपलब्ध है" },
      ar: { save: "حفظ", share: "مشاركة", copied: "تم نسخ الرابط", hint: "اضغط زر الحفظ لحفظ البطاقة كصورة", saved: "تم حفظ صورة البطاقة", failed: "تعذّر إنشاء الصورة", locked: "متاح من خطة صديق الشاي" },
      vi: { save: "Lưu", share: "Chia sẻ", copied: "Đã sao chép liên kết", hint: "Nhấn nút Lưu để lưu thẻ dưới dạng hình ảnh", saved: "Đã lưu hình ảnh thẻ", failed: "Không thể tạo hình ảnh", locked: "Có sẵn từ gói Bạn trà" },
      fr: { save: "Enregistrer", share: "Partager", copied: "Lien copié", hint: "Touchez le bouton Enregistrer pour enregistrer la carte en image", saved: "Image de la carte enregistrée", failed: "Impossible de créer l'image", locked: "Disponible dès le forfait Ami du Thé" },
      th: { save: "บันทึก", share: "แชร์", copied: "คัดลอกลิงก์แล้ว", hint: "แตะปุ่มบันทึกเพื่อบันทึกการ์ดเป็นรูปภาพ", saved: "บันทึกรูปการ์ดแล้ว", failed: "สร้างรูปภาพไม่สำเร็จ", locked: "ใช้ได้ตั้งแต่แพ็กเกจเพื่อนชา" },
      es: { save: "Guardar", share: "Compartir", copied: "Enlace copiado", hint: "Toca el botón Guardar para guardar la tarjeta como imagen", saved: "Imagen de la tarjeta guardada", failed: "No se pudo crear la imagen", locked: "Disponible desde el plan Amigo del Té" },
      ru: { save: "Сохранить", share: "Поделиться", copied: "Ссылка скопирована", hint: "Нажмите кнопку «Сохранить», чтобы сохранить карточку как изображение", saved: "Изображение карточки сохранено", failed: "Не удалось создать изображение", locked: "Доступно с тарифа «Друг чая»" },
      tur: { save: "Kaydet", share: "Paylaş", copied: "Bağlantı kopyalandı", hint: "Kartı resim olarak kaydetmek için Kaydet düğmesine dokunun", saved: "Kart resmi kaydedildi", failed: "Resim oluşturulamadı", locked: "Çay Dostu planından itibaren kullanılabilir" },
      it: { save: "Salva", share: "Condividi", copied: "Link copiato", hint: "Tocca il pulsante Salva per salvare la scheda come immagine", saved: "Immagine della scheda salvata", failed: "Impossibile creare l'immagine", locked: "Disponibile dal piano Amico del Tè" },
      ms: { save: "Simpan", share: "Kongsi", copied: "Pautan disalin", hint: "Ketik butang Simpan untuk menyimpan kad sebagai imej", saved: "Imej kad disimpan", failed: "Tidak dapat mencipta imej", locked: "Tersedia dari pelan Rakan Teh" },
      sw: { save: "Hifadhi", share: "Shiriki", copied: "Kiungo kimenakiliwa", hint: "Gusa kitufe cha Hifadhi ili kuhifadhi kadi kama picha", saved: "Picha ya kadi imehifadhiwa", failed: "Haikuweza kuunda picha", locked: "Inapatikana kuanzia mpango wa Rafiki wa Chai" },
      my: { save: "သိမ်းရန်", share: "မျှဝေရန်", copied: "လင့်ခ်ကို ကူးယူပြီး", hint: "ကတ်ကို ပုံအဖြစ် သိမ်းရန် သိမ်းရန် ခလုတ်ကို နှိပ်ပါ", saved: "ကတ်ပုံကို သိမ်းပြီး", failed: "ပုံကို ဖန်တီး၍မရပါ", locked: "လက်ဖက်ရည်မိတ်ဆွေ အစီအစဉ်မှစ၍ ရနိုင်သည်" },
      km: { save: "រក្សាទុក", share: "ចែករំលែក", copied: "បានចម្លងតំណ", hint: "ចុចប៊ូតុងរក្សាទុក ដើម្បីរក្សាទុកកាតជាគំនូររូបភាព", saved: "បានរក្សាទុករូបភាពកាត", failed: "មិនអាចបង្កើតរូបភាពបានទេ", locked: "អាចប្រើបានចាប់ពីគម្រោង មិត្តតែ" },
      mn: { save: "Хадгалах", share: "Хуваалцах", copied: "Холбоосыг хуулсан", hint: "Картыг зураг болгон хадгалахын тулд Хадгалах товчийг дарна уу", saved: "Картын зургийг хадгаллаа", failed: "Зургийг үүсгэж чадсангүй", locked: "Цайны найз багцаас ашиглах боломжтой" },
      ind: { save: "Simpan", share: "Bagikan", copied: "Tautan disalin", hint: "Ketuk tombol Simpan untuk menyimpan kartu sebagai gambar", saved: "Gambar kartu tersimpan", failed: "Tidak dapat membuat gambar", locked: "Tersedia mulai paket Teman Teh" },
      tl: { save: "I-save", share: "Ibahagi", copied: "Nakopya ang link", hint: "I-tap ang button na I-save para i-save ang card bilang larawan", saved: "Na-save ang larawan ng card", failed: "Hindi magawa ang larawan", locked: "Available mula sa planong Tea Friend" },
      pt: { save: "Salvar", share: "Compartilhar", copied: "Link copiado", hint: "Toque no botão Salvar para salvar o cartão como imagem", saved: "Imagem do cartão salva", failed: "Não foi possível criar a imagem", locked: "Disponível a partir do plano Amigo do Chá" },
      he: { save: "שמירה", share: "שיתוף", copied: "הקישור הועתק", hint: "הקישו על כפתור השמירה כדי לשמור את הכרטיס כתמונה", saved: "תמונת הכרטיס נשמרה", failed: "לא ניתן ליצור את התמונה", locked: "זמין מתוכנית ידיד תה" },
      de: { save: "Speichern", share: "Teilen", copied: "Link kopiert", hint: "Tippen Sie auf „Speichern“, um die Karte als Bild zu speichern", saved: "Kartenbild gespeichert", failed: "Das Bild konnte nicht erstellt werden", locked: "Ab dem Tea-Friend-Tarif verfügbar" },
      sv: { save: "Spara", share: "Dela", copied: "Länken har kopierats", hint: "Tryck på knappen Spara för att spara kortet som en bild", saved: "Kortbilden har sparats", failed: "Det gick inte att skapa bilden", locked: "Tillgängligt från Tevän-planen" },
      da: { save: "Gem", share: "Del", copied: "Link kopieret", hint: "Tryk på Gem-knappen for at gemme kortet som billede", saved: "Kortbilledet er gemt", failed: "Kunne ikke oprette billedet", locked: "Tilgængelig fra Teven-planen" },
      nl: { save: "Opslaan", share: "Delen", copied: "Link gekopieerd", hint: "Tik op de knop Opslaan om de kaart als afbeelding op te slaan", saved: "Kaartafbeelding opgeslagen", failed: "Kan de afbeelding niet maken", locked: "Beschikbaar vanaf het Theevriend-abonnement" },
      pl: { save: "Zapisz", share: "Udostępnij", copied: "Skopiowano link", hint: "Dotknij przycisku Zapisz, aby zapisać kartę jako obraz", saved: "Zapisano obraz karty", failed: "Nie udało się utworzyć obrazu", locked: "Dostępne od planu Przyjaciel Herbaty" },
      fi: { save: "Tallenna", share: "Jaa", copied: "Linkki kopioitu", hint: "Napauta Tallenna-painiketta tallentaaksesi kortin kuvana", saved: "Kortin kuva tallennettu", failed: "Kuvaa ei voitu luoda", locked: "Käytettävissä Tea Friend -tilauksesta alkaen" },
      si: {"copied":"සබැඳිය පිටපත් කරන ලදී","failed":"රූපය සෑදිය නොහැකි විය","hint":"කාඩ්පත රූපයක් ලෙස සුරැකීමට සුරකින්න බොත්තම තට්ටු කරන්න","locked":"තේ මිතුරා සැලැස්මේ සිට ලබා ගත හැකිය","save":"සුරකින්න","saved":"කාඩ්පත් රූපය සුරැකිණි","share":"බෙදා ගන්න"},
      bn: {"save":"সংরক্ষণ করুন","share":"শেয়ার করুন","copied":"লিঙ্ক কপি হয়েছে","hint":"কার্ডটি ছবি হিসেবে সংরক্ষণ করতে সংরক্ষণ বোতামে চাপুন","saved":"কার্ডের ছবি সংরক্ষিত হয়েছে","failed":"ছবি তৈরি করা যায়নি","locked":"চা বন্ধু প্ল্যান থেকে পাওয়া যাবে"}
    };
    var m = map[lang] || map.en;
    return m[kind] || map.en[kind] || "";
  }

  function canvasRoundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* 단어 단위로 접습니다 — 영어처럼 띄어쓰기가 있는 언어는 단어 중간에서
     끊기지 않게 하고, 한자·한글·가나·태국 문자처럼 띄어쓰기 없이 이어지는
     글자는 글자 단위로 나눠 기존 동작을 유지합니다. 한 단어가 칸보다
     길 때만 그 단어를 글자 단위로 나눕니다. */
  function canvasWrap(ctx, text, maxWidth, maxLines) {
    var src = String(text || "");
    if (src.indexOf("\n") !== -1) {
      var out = [];
      src.split(/\n{2,}/).forEach(function (para, pi) {
        if (pi) out.push("");
        canvasWrap(ctx, para.replace(/\n/g, " "), maxWidth, maxLines).forEach(function (ln) { out.push(ln); });
      });
      return out.slice(0, maxLines);
    }
    var breakable = /[ᄀ-ᇿ⺀-⻿　-〿぀-ヿㇰ-ㇿ㐀-䶿一-鿿ꀀ-꒏가-힣豈-﫿︰-﹏＀-￯฀-๿]/;
    /* 토큰: 공백 / 끊을 수 있는 글자 한 자 / 그 밖의 단어 조각
       (하이픈 뒤에서는 끊을 수 있게 조각을 나눕니다) */
    var tokens = [];
    src.split(/(\s+)/).forEach(function (part) {
      if (!part) return;
      if (/^\s+$/.test(part)) { tokens.push({ s: " ", space: true }); return; }
      var buf = "";
      part.split("").forEach(function (ch) {
        if (breakable.test(ch)) {
          if (buf) { tokens.push({ s: buf }); buf = ""; }
          tokens.push({ s: ch });
        } else {
          buf += ch;
          if (ch === "-" || ch === "–" || ch === "/") {
            tokens.push({ s: buf });
            buf = "";
          }
        }
      });
      if (buf) tokens.push({ s: buf });
    });

    var lines = [];
    var line = "";
    var truncated = false;
    var pushLine = function () {
      lines.push(line.replace(/\s+$/, ""));
      line = "";
    };
    for (var i = 0; i < tokens.length; i++) {
      var tok = tokens[i];
      if (tok.space) {
        if (line && ctx.measureText(line + " ").width <= maxWidth) line += " ";
        continue;
      }
      var next = line + tok.s;
      if (ctx.measureText(next).width <= maxWidth) { line = next; continue; }
      if (line.replace(/\s+$/, "")) {
        pushLine();
        if (lines.length === maxLines) { truncated = true; break; }
      }
      if (ctx.measureText(tok.s).width <= maxWidth) { line = tok.s; continue; }
      /* 칸보다 긴 단어 하나는 글자 단위로 나눕니다 */
      var rest = tok.s;
      while (rest && ctx.measureText(rest).width > maxWidth) {
        var cut = rest.length - 1;
        while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut--;
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
        if (lines.length === maxLines) { truncated = true; break; }
      }
      if (truncated) break;
      line = rest;
    }
    if (!truncated && lines.length < maxLines && line.replace(/\s+$/, "")) pushLine();
    if (lines.length === maxLines) {
      var joined = lines.join("");
      if (truncated || joined.replace(/\s/g, "").length < src.replace(/\s/g, "").length) {
        var last = lines[maxLines - 1].replace(/\s+$/, "");
        while (last && ctx.measureText(last + "…").width > maxWidth) {
          last = last.replace(/\s*\S+$/, "");
          if (last && ctx.measureText(last + "…").width > maxWidth && !/\s/.test(last)) {
            last = last.slice(0, -1);
          }
        }
        lines[maxLines - 1] = last + "…";
      }
    }
    return lines;
  }

  function canvasFitFont(ctx, text, weight, size, minSize, maxWidth) {
    var s = size;
    while (s > minSize) {
      ctx.font = weight + " " + s + 'px "Pretendard Variable", Pretendard, "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
      if (ctx.measureText(text).width <= maxWidth) break;
      s -= 4;
    }
    return s;
  }

  /* 저장·공유 경로용 출처 평문 (2027-01-02 CHOI 확정: 저장할 때 본문
     각주와 출처 목록이 다 같이 저장됩니다). 화면 상세와 같은
     TEA_SOURCES·SRC_L10N·anchors를 그대로 써서 번호가 어긋나지 않게 합니다. */
  function teaCiteText(item, sectionKey, paraIdx, paraCount) {
    var rec = (typeof TEA_SOURCES !== "undefined") && TEA_SOURCES[item.id];
    if (!rec || !sectionKey) return "";
    var out = "";
    rec.sources.forEach(function (src, i) {
      (src.anchors || []).forEach(function (a) {
        if (a.section !== sectionKey) return;
        if (Math.min(a.para, paraCount - 1) !== paraIdx) return;
        out += "[" + (i + 1) + "]";
      });
    });
    return out;
  }
  function teaSourcesPlainText(item) {
    if (!item || item.kind === "group") return "";
    var L10 = (typeof SRC_L10N !== "undefined" && (SRC_L10N[lang] || SRC_L10N.en)) || ["Sources"];
    var rec = (typeof TEA_SOURCES !== "undefined") && TEA_SOURCES[item.id];
    if (!rec) return L10[0] + ": " + L10[7] + " · " + L10[8];
    var conf = rec.confidence === "high" ? L10[3] : rec.confidence === "low" ? L10[5] : L10[4];
    var lines = [L10[0] + " (" + L10[1] + ": " + rec.checked + " · " + L10[2] + " " + conf + ")"];
    rec.sources.forEach(function (src, i) {
      lines.push("[" + (i + 1) + "] " + src.title + " — " + src.publisher);
      lines.push(src.url);
    });
    var unc = rec.uncertainty && (rec.uncertainty[lang] || rec.uncertainty.en);
    if (unc) lines.push(L10[6] + ": " + unc);
    return lines.join("\n");
  }
  /* PNG iTXt 메타데이터에 출처 목록을 넣어 그림 파일 자체에도 남깁니다.
     화면에 보이는 그림은 바꾸지 않습니다(관리자 그림 다운로드·직접 저장). */
  function pngWithSourcesText(dataUrl, text) {
    try {
      if (!text || String(dataUrl).indexOf("data:image/png;base64,") !== 0) return dataUrl;
      var bin = atob(String(dataUrl).slice(22));
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var keyword = "Description";
      var utf8 = new TextEncoder().encode(text);
      var data = new Uint8Array(keyword.length + 1 + 1 + 1 + 1 + 1 + utf8.length);
      var o = 0;
      for (var k = 0; k < keyword.length; k++) data[o++] = keyword.charCodeAt(k);
      data[o++] = 0; /* keyword 끝 */
      data[o++] = 0; /* compression flag: 없음 */
      data[o++] = 0; /* compression method */
      data[o++] = 0; /* language tag 끝 (빈 값) */
      data[o++] = 0; /* translated keyword 끝 (빈 값) */
      data.set(utf8, o);
      var type = [0x69, 0x54, 0x58, 0x74]; /* iTXt */
      var crcTable = pngWithSourcesText._crc;
      if (!crcTable) {
        crcTable = [];
        for (var n = 0; n < 256; n++) {
          var c = n;
          for (var m = 0; m < 8; m++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
          crcTable[n] = c >>> 0;
        }
        pngWithSourcesText._crc = crcTable;
      }
      var crc = 0xFFFFFFFF;
      var feed = function (b) { crc = crcTable[(crc ^ b) & 0xFF] ^ (crc >>> 8); };
      type.forEach(feed);
      data.forEach(feed);
      crc = (crc ^ 0xFFFFFFFF) >>> 0;
      var chunk = new Uint8Array(12 + data.length);
      var dv = new DataView(chunk.buffer);
      dv.setUint32(0, data.length);
      chunk.set(type, 4);
      chunk.set(data, 8);
      dv.setUint32(8 + data.length, crc);
      /* IHDR 다음(서명 8 + IHDR 청크 25 = 33)에 끼웁니다 */
      var out = new Uint8Array(bytes.length + chunk.length);
      out.set(bytes.subarray(0, 33), 0);
      out.set(chunk, 33);
      out.set(bytes.subarray(33), 33 + chunk.length);
      var s2 = "";
      for (var j = 0; j < out.length; j += 32768) {
        s2 += String.fromCharCode.apply(null, out.subarray(j, j + 32768));
      }
      return "data:image/png;base64," + btoa(s2);
    } catch (e) { return dataUrl; }
  }

  var cardSaveBusy = false;
  function saveTeaCardImage(item, readingReady, mode) {
    if (!item || cardSaveBusy) return;
    /* 카드 저장·공유는 다우 회원부터 (2026-12-15 CHOI) — 무료 회원은
       아이콘이 보이지만 누르면 안내만 나옵니다 */
    if (memberLocked()) { toast(cardSaveText("locked")); return; }
    /* 읽을거리가 아직 안 받아졌으면 먼저 받아 상세와 같은 내용으로 저장합니다 */
    if (!readingReady && item.kind !== "group" && !lazyLoaded("reading")) {
      ensureLazy("reading", function () { saveTeaCardImage(item, true, mode); },
        function () { saveTeaCardImage(item, true, mode); });
      return;
    }
    cardSaveBusy = true;
    var finish = function () { cardSaveBusy = false; };

    var rel = item.kind === "group" ? [] : relatedTeas(item);
    var loadPhoto = function (photo) {
      return new Promise(function (resolve) {
        if (!photo) { resolve(null); return; }
        var img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = function () { resolve(img); };
        img.onerror = function () { resolve(null); };
        img.src = photoSrc(photo);
      });
    };
    var fontsPromise = (document.fonts && document.fonts.ready)
      ? document.fonts.ready.catch(function () {})
      : Promise.resolve();

    /* 관능 평가표 평균에 서버 시음 리뷰까지 들어가도록, 저장 전에
       서버 글을 한 번 받아 둡니다(늦어지면 4초까지만 기다립니다). */
    var remotePromise = Promise.resolve();
    try {
      var rp = loadRemotePosts();
      if (rp && rp.then) {
        remotePromise = Promise.race([
          rp.catch(function () {}),
          new Promise(function (resolve) { window.setTimeout(resolve, 4000); })
        ]);
      }
    } catch (e) {}
    Promise.all([loadPhoto(item.photo), fontsPromise, remotePromise].concat(
      rel.map(function (r) { return loadPhoto(r.tea.photo); })
    )).then(function (res) {
      var img = res[0];
      var relImgs = res.slice(3);
      var W = 1080, PAD = 64, CW = W - PAD * 2;
      var canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = 10;
      var ctx = canvas.getContext("2d");
      var fontStack = '"Pretendard Variable", Pretendard, "Noto Sans KR", "Noto Sans CJK KR", sans-serif';
      var rtl = lang === "ar" || lang === "he";

      /* 먼저 줄바꿈을 재서 전체 높이를 정합니다 — 품종명부터 연관 차종까지
         세로로 길게 이어지는 이미지입니다 (2026-12-14 CHOI) */
      var native = D.nativeOf(item, lang);
      var nativeLine = [];
      var enName = item.sub || "";
      var nameLow = (item.name || "").toLowerCase();
      if (enName && enName.toLowerCase() !== nameLow) nativeLine.push(enName);
      if (native && native.toLowerCase() !== nameLow && native.toLowerCase() !== enName.toLowerCase() && nameLow.indexOf(native.toLowerCase()) === -1 && native.toLowerCase().indexOf(nameLow) === -1) nativeLine.push(native);

      ctx.font = "400 32px " + fontStack;
      var nativeLines = nativeLine.length ? canvasWrap(ctx, nativeLine.join(" · "), CW, 2) : [];
      ctx.font = "400 36px " + fontStack;
      var oneLines = canvasWrap(ctx, item.oneLine, CW, 10);
      var sections = teaDetailSections(item).map(function (d) {
        ctx.font = "400 34px " + fontStack;
        var lines = [];
        var paras = String(d[1] || "").split("\n\n");
        paras.forEach(function (par, i) {
          if (i) lines.push("");
          /* 화면 상세와 같은 문단 끝에 같은 각주 번호를 붙입니다 */
          var cite = teaCiteText(item, d[3], i, paras.length);
          lines = lines.concat(canvasWrap(ctx, cite ? par + " " + cite : par, CW, 200));
        });
        return { title: d[0], lines: lines };
      });

      var photoH = img ? 560 : 360;

      /* 수치 칸 — 값이 칸 너비를 넘으면 글자를 줄이고, 그래도 넘으면
         두 줄로 접어 옆 칸과 겹치지 않게 합니다 */
      var facts = [
        [t("fact.temp"), item.tempRange],
        [t("fact.leaf"), item.leaf + " / " + item.water],
        [t("fact.first"), fmtDur(item.steeps[0]) + (item.kind !== "group" && item.rounds ? " · " + item.rounds : "")]
      ];
      if (item.kind !== "group" && item.caffeine) {
        var cf = item.caffeine;
        facts.push([t("caf.label"), cf[0] === "none" ? t("caf.none") : t("caf." + cf[0]) + " " + cf[1] + "~" + cf[2] + "mg"]);
      }
      var factColW = CW / facts.length;
      var factLayouts = facts.map(function (f) {
        var value = String(f[1] || "");
        var size = canvasFitFont(ctx, value, "700", 34, 26, factColW - 16);
        ctx.font = "700 " + size + "px " + fontStack;
        if (ctx.measureText(value).width <= factColW - 16) {
          return { label: f[0], lines: [value], size: size };
        }
        ctx.font = "700 30px " + fontStack;
        return { label: f[0], lines: canvasWrap(ctx, value, factColW - 16, 2), size: 30 };
      });
      var factMaxLines = factLayouts.reduce(function (m, f) {
        return Math.max(m, f.lines.length);
      }, 1);
      var factRowH = 84 + (factMaxLines - 1) * 42 + 36;

      var H = 64 + 44 + 54 + 96 + nativeLines.length * 46 + 18 +
        oneLines.length * 54 + 36 + 44 + 30 + factRowH +
        photoH + 44;
      sections.forEach(function (sec) {
        H += (sec.title ? 58 : 0) + sec.lines.length * 52 + 44;
      });
      /* 관능 평가표 — 상세와 같은 자리(보관·구매 다음, 연관 차종 앞)에
         향 먼저, 그 다음 맛으로 함께 저장합니다 (2026-12-15 CHOI) */
      var sensory = item.kind === "group" ? null : sensoryData(item);
      var sensoryNoteLines = [];
      if (sensory) {
        ctx.font = "400 28px " + fontStack;
        sensoryNoteLines = sensory.note ? canvasWrap(ctx, sensory.note, CW, 3) : [];
        H += 14 + 58 + 470 + 16 + sensoryNoteLines.length * 42 + 30;
      }
      if (rel.length) {
        H += 58 + Math.ceil(rel.length / 2) * 170 - 20 + 44;
      }
      /* 출처 목록 — 세로로 긴 카드라 별도 이미지가 아니라 카드 맨 아래
         (연관 차종 다음, 브랜드 앞)에 같은 번호로 함께 저장합니다.
         주소까지 적어 인쇄·전달 뒤에도 출처를 찾을 수 있게 합니다. */
      var srcPlain = teaSourcesPlainText(item);
      var srcLines = [];
      if (srcPlain) {
        srcPlain.split("\n").forEach(function (ln, li) {
          var isUrl = /^https?:\/\//.test(ln);
          var size = li === 0 ? 32 : isUrl ? 24 : 28;
          ctx.font = (li === 0 ? "700 " : "400 ") + size + "px " + fontStack;
          canvasWrap(ctx, ln, CW, 20).forEach(function (w) {
            srcLines.push({ text: w, size: size, head: li === 0, url: isUrl,
              lineH: li === 0 ? 58 : isUrl ? 36 : 44 });
          });
        });
        H += 14 + srcLines.reduce(function (a, l) { return a + l.lineH; }, 0) + 30;
      }
      H += 70 + 64;
      canvas.height = H;
      ctx = canvas.getContext("2d");

      var cs = getComputedStyle(document.documentElement);
      var col = function (name, fallback) {
        var v = cs.getPropertyValue(name);
        return (v && v.trim()) || fallback;
      };
      var paper = col("--paper", "#f7f3eb");
      var paper2 = col("--paper-2", "#fffdf8");
      var paper3 = col("--paper-3", "#f1ebdd");
      var ink = col("--ink", "#243e32");
      var inkSoft = col("--ink-soft", "#42584c");
      var muted = col("--muted", "#8b8371");
      var lineCol = col("--line", "#e5ddcb");
      var amber = col("--amber", "#b97a3d");
      var textX = rtl ? W - PAD : PAD;

      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, W, H);
      canvasRoundRect(ctx, 32, 32, W - 64, H - 64, 48);
      ctx.fillStyle = paper2;
      ctx.fill();
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 2;
      ctx.stroke();

      var y = 64;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = rtl ? "right" : "left";

      /* 브랜드 */
      ctx.fillStyle = muted;
      ctx.font = "600 28px " + fontStack;
      ctx.fillText("茶  티키피디아  TEAKIPEDIA", textX, y + 32);
      y += 44;

      /* 분류 · 원산지 */
      var metaBits = [];
      if (item.groupName) metaBits.push(item.groupName);
      var country = item.kind === "group" ? "" : countryName(item);
      if (country) metaBits.push(country);
      ctx.font = "600 30px " + fontStack;
      ctx.fillText(metaBits.join("  ·  "), textX, y + 36);
      y += 54;

      /* 품종명 */
      ctx.fillStyle = ink;
      canvasFitFont(ctx, item.name, "700", 80, 42, CW);
      ctx.fillText(item.name, textX, y + 78);
      y += 96;

      if (nativeLines.length) {
        ctx.fillStyle = muted;
        ctx.font = "400 32px " + fontStack;
        nativeLines.forEach(function (ln, i) { ctx.fillText(ln, textX, y + 34 + i * 46); });
        y += nativeLines.length * 46;
      }
      y += 18;

      /* 한 줄 설명 */
      ctx.fillStyle = inkSoft;
      ctx.font = "400 36px " + fontStack;
      oneLines.forEach(function (ln, i) { ctx.fillText(ln, textX, y + 38 + i * 54); });
      y += oneLines.length * 54 + 36;

      /* 산화도 */
      ctx.font = "400 30px " + fontStack;
      ctx.fillStyle = muted;
      ctx.textAlign = rtl ? "right" : "left";
      ctx.fillText(t("guide.ox"), textX, y + 32);
      ctx.fillStyle = ink;
      ctx.font = "700 32px " + fontStack;
      ctx.textAlign = rtl ? "left" : "right";
      ctx.fillText(item.oxidation || "", rtl ? PAD : W - PAD, y + 32);
      y += 44;
      canvasRoundRect(ctx, PAD, y, CW, 14, 7);
      ctx.fillStyle = paper3;
      ctx.fill();
      var oxW = Math.max(0, Math.min(100, item.oxidationValue || 0)) / 100 * CW;
      if (oxW > 0) {
        canvasRoundRect(ctx, rtl ? W - PAD - oxW : PAD, y, oxW, 14, 7);
        ctx.fillStyle = item.accent || amber;
        ctx.fill();
      }
      y += 30;

      /* 수치 네 칸 — 위에서 미리 잰 배치대로 그립니다 */
      factLayouts.forEach(function (f, i) {
        var x = PAD + factColW * i;
        ctx.textAlign = "left";
        ctx.fillStyle = muted;
        ctx.font = "400 27px " + fontStack;
        var lab = canvasWrap(ctx, f.label, factColW - 16, 1);
        if (lab.length) ctx.fillText(lab[0], x, y + 28);
        ctx.fillStyle = ink;
        ctx.font = "700 " + f.size + "px " + fontStack;
        f.lines.forEach(function (ln, j) {
          ctx.fillText(ln, x, y + 78 + j * 42);
        });
      });
      y += factRowH;

      /* 사진 — 흰 바탕에 둥근 원 안에 찻잎 (2026-12-14 CHOI) */
      canvasRoundRect(ctx, PAD, y, CW, photoH, 36);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      var pd = photoH - 72;
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, y + photoH / 2, pd / 2, 0, Math.PI * 2);
      ctx.clip();
      if (img && img.naturalWidth) {
        var pz = photoZoom(item.photo);
        var scale = Math.max(pd / img.naturalWidth, pd / img.naturalHeight) * pz;
        var dw = img.naturalWidth * scale, dh = img.naturalHeight * scale;
        var sq = Math.min(img.naturalWidth, img.naturalHeight);
        var fpx = ((img.naturalWidth - sq) / 2 + (item.photo && item.photo.fx != null ? item.photo.fx : 0.5) * sq) * scale;
        var fpy = ((img.naturalHeight - sq) / 2 + (item.photo && item.photo.fy != null ? item.photo.fy : 0.5) * sq) * scale;
        try { ctx.filter = "saturate(1.18) contrast(1.06)"; } catch (e) {}
        ctx.drawImage(img, W / 2 - fpx, y + photoH / 2 - fpy, dw, dh);
        try { ctx.filter = "none"; } catch (e) {}
      } else {
        ctx.fillStyle = item.accentSoft || paper3;
        ctx.fillRect(PAD, y, CW, photoH);
        ctx.fillStyle = item.accent || ink;
        ctx.font = "700 200px " + fontStack;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(item.hanja || "茶", W / 2, y + photoH / 2 + 8);
        ctx.textBaseline = "alphabetic";
      }
      ctx.restore();
      y += photoH;

      /* 사진 출처 */
      if (item.photo) {
        var p = item.photo;
        var tag = photoTag(p);
        var credit = (photoNeedsCredit(p) ? [tag, p.cr, p.lic] : [tag]).filter(Boolean).join(" · ");
        ctx.fillStyle = muted;
        ctx.font = "400 20px " + fontStack;
        ctx.textAlign = "right";
        var creditLines = canvasWrap(ctx, credit, CW, 1);
        if (creditLines.length) ctx.fillText(creditLines[0], W - PAD, y + 34);
      }
      y += 44;

      /* 상세 섹션 전부 */
      sections.forEach(function (sec) {
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(PAD, y);
        ctx.lineTo(W - PAD, y);
        ctx.stroke();
        y += 14;
        if (sec.title) {
          ctx.fillStyle = amber;
          ctx.font = "700 32px " + fontStack;
          ctx.textAlign = rtl ? "right" : "left";
          ctx.fillText(sec.title, textX, y + 36);
          y += 58;
        }
        ctx.fillStyle = inkSoft;
        ctx.font = "400 34px " + fontStack;
        ctx.textAlign = rtl ? "right" : "left";
        sec.lines.forEach(function (ln, i) { ctx.fillText(ln, textX, y + 38 + i * 52); });
        y += sec.lines.length * 52 + 30;
      });

      /* 관능 평가표 — 쌓인 평가 전체의 평균을 향·맛 6각형 하나로 함께 그립니다 */
      if (sensory) {
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(PAD, y);
        ctx.lineTo(W - PAD, y);
        ctx.stroke();
        y += 14;
        ctx.fillStyle = amber;
        ctx.font = "700 32px " + fontStack;
        ctx.textAlign = rtl ? "right" : "left";
        ctx.fillText(sensory.title, textX, y + 36);
        y += 58;
        var panelW = (CW - 20) / 2, panelH = 470;
        RADAR_GROUPS.forEach(function (group, gi) {
          var px = PAD + gi * (panelW + 20);
          canvasRoundRect(ctx, px, y, panelW, panelH, 28);
          ctx.fillStyle = paper2;
          ctx.fill();
          ctx.strokeStyle = lineCol;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = ink;
          ctx.font = "700 34px " + fontStack;
          ctx.textAlign = "center";
          ctx.fillText(radarLabel(group), px + panelW / 2, y + 52);
          var cx = px + panelW / 2, cy = y + 272, r = 118;
          var pt = function (i, v) {
            var ang = (-90 + i * 60) * Math.PI / 180;
            return [cx + Math.cos(ang) * r * v / 5, cy + Math.sin(ang) * r * v / 5];
          };
          var poly = function (vals) {
            ctx.beginPath();
            vals.forEach(function (v, i) {
              var p = pt(i, v);
              if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]);
            });
            ctx.closePath();
          };
          for (var step = 5; step >= 1; step--) {
            poly(group.axes.map(function () { return step; }));
            ctx.fillStyle = "rgba(120,160,90,0.06)";
            ctx.fill();
            ctx.strokeStyle = lineCol;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
          group.axes.forEach(function (a, i) {
            var end = pt(i, 5);
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(end[0], end[1]);
            ctx.strokeStyle = lineCol;
            ctx.lineWidth = 1.5;
            ctx.stroke();
          });
          poly(group.axes.map(function (a) { return sensory.avg[a.id] || 0; }));
          ctx.fillStyle = gi === 0 ? "rgba(126,204,110,0.34)" : "rgba(242,152,62,0.36)";
          ctx.fill();
          ctx.strokeStyle = gi === 0 ? "#6fbf5a" : "#e07f2e";
          ctx.lineWidth = 3;
          ctx.lineJoin = "round";
          ctx.stroke();
          group.axes.forEach(function (a, i) {
            var v = sensory.avg[a.id] || 0;
            var p = pt(i, v), vertex = pt(i, 5), lp, anchor;
            ctx.beginPath();
            ctx.arc(p[0], p[1], 6, 0, Math.PI * 2);
            ctx.fillStyle = gi === 0 ? "#57a047" : "#c96a1e";
            ctx.fill();
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 2;
            ctx.stroke();
            if (i === 0) { lp = [cx, vertex[1] - 46]; anchor = "center"; }
            else if (i === 3) { lp = [cx, vertex[1] + 34]; anchor = "center"; }
            else if (vertex[0] > cx) { lp = [vertex[0] + 12, vertex[1] + 10]; anchor = "left"; }
            else { lp = [vertex[0] - 12, vertex[1] + 10]; anchor = "right"; }
            var vLabel = Math.round(v * 10) % 10 === 0 ? String(Math.round(v)) : v.toFixed(1);
            /* 항목명 줄 밑에 평균 점수 숫자를 따로 크게 둡니다. */
            var lines = radarLabelLines(radarLabel(a));
            var available = (i === 0 || i === 3) ? panelW - 28 : panelW / 2 - 114;
            var fontSize = radarFontSize(lines, available, 31, 16);
            ctx.font = "400 " + fontSize.toFixed(1) + "px " + fontStack;
            /* 실제 글꼴 폭으로도 한 번 더 맞춰 옆 패널을 침범하지 않게 합니다. */
            while (fontSize > 14 && Math.max.apply(null, lines.map(function (line) { return ctx.measureText(line).width; })) > available) {
              fontSize -= 1;
              ctx.font = "400 " + fontSize.toFixed(1) + "px " + fontStack;
            }
            var numSize = Math.min(44, fontSize * 1.45);
            var nameH = lines.length * fontSize * 1.16, totalH = nameH + numSize * 1.12;
            var cyLabel = Math.max(y + totalH / 2 + 4, Math.min(y + panelH - totalH / 2 - 4, lp[1]));
            var firstY = cyLabel - totalH / 2 + fontSize * 0.58;
            ctx.fillStyle = inkSoft;
            ctx.textAlign = anchor;
            ctx.textBaseline = "middle";
            lines.forEach(function (line, li) {
              ctx.fillText(line, lp[0], firstY + li * fontSize * 1.16);
            });
            ctx.font = "700 " + numSize.toFixed(1) + "px " + fontStack;
            ctx.fillStyle = ink;
            ctx.fillText(vLabel, lp[0], firstY + (lines.length - 1) * fontSize * 1.16 + fontSize * 0.58 + numSize * 0.62);
          });
        });
        y += panelH + 16;
        ctx.fillStyle = muted;
        ctx.font = "400 28px " + fontStack;
        ctx.textAlign = rtl ? "right" : "left";
        sensoryNoteLines.forEach(function (ln, i) { ctx.fillText(ln, textX, y + 30 + i * 42); });
        y += sensoryNoteLines.length * 42 + 30;
      }

      /* 연관 차종 */
      if (rel.length) {
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(PAD, y);
        ctx.lineTo(W - PAD, y);
        ctx.stroke();
        y += 14;
        ctx.fillStyle = amber;
        ctx.font = "700 32px " + fontStack;
        ctx.textAlign = rtl ? "right" : "left";
        ctx.fillText(t("rel.title"), textX, y + 36);
        y += 58;
        var relW = (CW - 20) / 2;
        rel.forEach(function (r, i) {
          var x = PAD + (i % 2) * (relW + 20);
          var ry = y + Math.floor(i / 2) * 170;
          canvasRoundRect(ctx, x, ry, relW, 150, 28);
          ctx.fillStyle = paper;
          ctx.fill();
          ctx.strokeStyle = lineCol;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          var rimg = relImgs[i];
          ctx.beginPath();
          ctx.arc(x + 75, ry + 75, 55, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();
          ctx.save();
          ctx.beginPath();
          ctx.arc(x + 75, ry + 75, 55, 0, Math.PI * 2);
          ctx.clip();
          if (rimg && rimg.naturalWidth) {
            var rs = Math.max(110 / rimg.naturalWidth, 110 / rimg.naturalHeight) * photoZoom(r.tea.photo);
            var rsq = Math.min(rimg.naturalWidth, rimg.naturalHeight);
            var rfx = ((rimg.naturalWidth - rsq) / 2 + (r.tea.photo && r.tea.photo.fx != null ? r.tea.photo.fx : 0.5) * rsq) * rs;
            var rfy = ((rimg.naturalHeight - rsq) / 2 + (r.tea.photo && r.tea.photo.fy != null ? r.tea.photo.fy : 0.5) * rsq) * rs;
            try { ctx.filter = "saturate(1.18) contrast(1.06)"; } catch (e) {}
            ctx.drawImage(rimg, x + 75 - rfx, ry + 75 - rfy,
              rimg.naturalWidth * rs, rimg.naturalHeight * rs);
            try { ctx.filter = "none"; } catch (e) {}
          } else {
            ctx.fillStyle = r.tea.accentSoft || paper3;
            ctx.fillRect(x + 20, ry + 20, 110, 110);
            ctx.fillStyle = r.tea.accent || ink;
            ctx.font = "700 56px " + fontStack;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(r.tea.hanja || "茶", x + 75, ry + 78);
            ctx.textBaseline = "alphabetic";
          }
          ctx.restore();
          ctx.textAlign = "left";
          ctx.fillStyle = ink;
          /* 이름이 길면 글자를 줄여 한 줄로 맞추고, 그래도 넘으면
             두 줄로 접되 이유 문구를 그 아래로 밀어 겹치지 않게 합니다 */
          var relTextW = relW - 166;
          var nameSize = canvasFitFont(ctx, r.tea.name, "700", 34, 26, relTextW);
          ctx.font = "700 " + nameSize + "px " + fontStack;
          var nameLines, whyY;
          if (ctx.measureText(r.tea.name).width <= relTextW) {
            nameLines = [r.tea.name];
            ctx.fillText(nameLines[0], x + 150, ry + 64);
            whyY = ry + 114;
          } else {
            ctx.font = "700 30px " + fontStack;
            nameLines = canvasWrap(ctx, r.tea.name, relTextW, 2);
            nameLines.forEach(function (ln, j) {
              ctx.fillText(ln, x + 150, ry + 50 + j * 40);
            });
            whyY = ry + 50 + nameLines.length * 40 + 4;
          }
          ctx.fillStyle = amber;
          var whyText = r.reasonLabel || t(r.reason);
          var whySize = canvasFitFont(ctx, whyText, "400", 28, 22, relTextW);
          ctx.font = "400 " + whySize + "px " + fontStack;
          var why = canvasWrap(ctx, whyText, relTextW, 1);
          if (why.length) ctx.fillText(why[0], x + 150, Math.min(whyY, ry + 132));
        });
        y += Math.ceil(rel.length / 2) * 170 - 20 + 30;
      }

      /* 출처 목록 그리기 */
      if (srcLines.length) {
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(PAD, y);
        ctx.lineTo(W - PAD, y);
        ctx.stroke();
        y += 14;
        srcLines.forEach(function (l) {
          ctx.fillStyle = l.head ? amber : l.url ? muted : inkSoft;
          ctx.font = (l.head ? "700 " : "400 ") + l.size + "px " + fontStack;
          ctx.textAlign = l.url ? "left" : rtl ? "right" : "left";
          ctx.fillText(l.text, l.url ? PAD : textX, y + l.size + 6);
          y += l.lineH;
        });
        y += 30;
      }

      /* 아래쪽 브랜드 */
      ctx.fillStyle = muted;
      ctx.font = "600 26px " + fontStack;
      ctx.textAlign = "left";
      ctx.fillText("티키피디아  TEAKIPEDIA", PAD, y + 40);

      var fileName = "티키피디아-" + String(item.name || item.id).replace(/[\\/:*?"<>|]/g, "") + ".png";
      var download = function (href) {
        var a = document.createElement("a");
        a.href = href;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast(cardSaveText("saved"));
        finish();
      };
      var shareUrl = "https://teakipedia.wiki/#tea/" + item.id;
      var shareText = item.name + " — " + (item.oneLine || "") +
        (srcPlain ? "\n\n" + srcPlain : "");
      var doDownload = function (blob) {
        var url = URL.createObjectURL(blob);
        download(url);
        window.setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      };
      var shareFallback = function (blob) {
        if (navigator.share) {
          navigator.share({ title: item.name, text: shareText, url: shareUrl })
            .then(finish)
            .catch(function (err) {
              if (err && err.name === "AbortError") { finish(); return; }
              doDownload(blob);
            });
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareText + "\n" + shareUrl).then(function () {
            toast(cardSaveText("copied"));
            finish();
          }).catch(function () { doDownload(blob); });
        } else {
          doDownload(blob);
        }
      };
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (!blob) { toast(cardSaveText("failed")); finish(); return; }
          /* 보이는 출처 목록과 같은 내용을 PNG 메타데이터에도 남깁니다 */
          if (srcPlain && blob.arrayBuffer) {
            blob.arrayBuffer().then(function (buf) {
              var bytes = new Uint8Array(buf), bin = "";
              for (var bi = 0; bi < bytes.length; bi += 32768) {
                bin += String.fromCharCode.apply(null, bytes.subarray(bi, bi + 32768));
              }
              var withMeta = pngWithSourcesText("data:image/png;base64," + btoa(bin), srcPlain);
              var metaBlob = blob;
              try {
                var mb = atob(withMeta.slice(22)), marr = new Uint8Array(mb.length);
                for (var mi = 0; mi < mb.length; mi++) marr[mi] = mb.charCodeAt(mi);
                metaBlob = new Blob([marr], { type: "image/png" });
              } catch (e) {}
              deliverCardBlob(metaBlob);
            }).catch(function () { deliverCardBlob(blob); });
            return;
          }
          deliverCardBlob(blob);
        }, "image/png");
      } else {
        download(pngWithSourcesText(canvas.toDataURL("image/png"), srcPlain));
      }
    }).catch(function () {
      toast(cardSaveText("failed"));
      finish();
    });
    function deliverCardBlob(blob) {
          if (mode !== "share") { doDownload(blob); return; }
          var file = null;
          try { file = new File([blob], fileName, { type: "image/png" }); } catch (e) {}
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ files: [file], title: item.name, text: shareText, url: shareUrl })
              .then(finish)
              .catch(function (err) {
                if (err && err.name === "AbortError") { finish(); return; }
                shareFallback(blob);
              });
          } else {
            shareFallback(blob);
          }
    }
  }

  /* 차 상세 섹션 — 화면 카드와 이미지 저장이 같은 순서·내용을 씁니다 */
  /* 2026-12-18 CHOI 지시: 주의점은 음식 페어링 설명이 끝나면 한 줄 띄워서,
     보관 방법은 구매 요령 설명이 끝나면 한 줄 띄워서 적습니다. */
  function blankLineBeforeLabel(text, label) {
    var s = String(text || "");
    var i = s.indexOf(label);
    if (i <= 0) return s;
    return s.slice(0, i).replace(/\s+$/, "") + "\n\n" + s.slice(i);
  }

  function teaDetailSections(item) {
    var details = [];
    /* 2026-12-18 CHOI 지시: 합쳐진 섹션은 "산지: … / 떼루아: …"처럼
       이름표를 붙인 문단으로 나누고, 문단 사이는 한 줄 띄웁니다.
       산지·떼루아, 역사와 문화·이야기, 제다 핵심·우리기 포인트,
       향미와 감각·센서링, 성분과 화학·카페인 모두 마찬가지입니다. */
    var para = function (label, text) {
      text = (text || "").trim();
      return text ? label + ": " + text : "";
    };
    var joinParas = function (parts) {
      return parts.filter(Boolean).join("\n\n");
    };
    /* 2026-12-18 CHOI 지시: 한국어 상세는 아래 구조로 바꿉니다.
       산지 · 떼루아(- 산지 / - 떼루아),
       역사와 문화 · 이야깃거리(- 역사와 문화 / - 이야깃거리),
       제다 핵심 · 마시는 방법(- 제다 핵심 / - 우리기 포인트 / - 공부차 스타일로 마시기),
       향미와 감각 · 센서링(- 향미 / - 센서링 요소),
       성분과 화학 · 카페인(- 유효 성분 / - 화학적 요소 / - 카페인),
       음식 페어링 · 주의점(- 음식 페어링 / - 페어링 주의사항),
       구매 요령 · 보관 방법(- 구매 요령 / - 보관 방법).
       기존 본문 문장은 버리거나 새로 만들지 않고 주제별로 나눠 담습니다.
       2026-12-18 CHOI 지시: 수정된 제목·소제목 구조는 전체 언어에
       같은 방식으로 보정합니다. 본문에 구분 표기가 없는 언어는
       필드가 나뉜 부분부터 소제목을 붙이고, 없는 소제목은 만들지 않습니다. */
    var ko = lang === "ko";
    var paraKo = function (label, text) {
      text = (text || "").trim();
      return text ? "- " + label + ": " + text : "";
    };
    var sec = function (name) { return t("detail.sec." + name); };
    var paraSub = function (name, text) { return paraKo(sec(name), text); };
    /* 문장을 규칙 순서대로 나눕니다. 마지막 칸이 기본값입니다. */
    var bucket = function (text, rules) {
      var out = rules.map(function () { return []; });
      splitSentences(text || "").forEach(function (sent) {
        for (var i = 0; i < rules.length - 1; i++) {
          if (rules[i].test(sent)) { out[i].push(sent); return; }
        }
        out[out.length - 1].push(sent);
      });
      return out.map(function (a) { return a.join(" "); });
    };
    /* 2026-12-18 CHOI 지시: 음식 페어링 · 주의점(- 음식 페어링 /
       - 페어링 주의사항) 두 소제목만 남기고, 기존 티타임 페어링 내용은
       음식 페어링 문단에 함께 옮겨 붙입니다. */
    var splitAtMarker = function (text, markers) {
      var s = String(text || "");
      for (var i = 0; i < markers.length; i++) {
        var j = s.indexOf(markers[i]);
        if (j >= 0) return [s.slice(0, j), s.slice(j + markers[i].length).split(markers[i]).join(" ")];
      }
      return [s, ""];
    };
    var pairingKo = function (text) {
      var parts = splitAtMarker(text, ["주의점:", "Caution:", "注意：", "注意:", "注意事項：", "注意事項:"]);
      if (!parts[1].trim()) {
        /* 2026-12-25 CHOI 지시: 주의점 소제목이 빠진 차가 없도록,
           기존 문장 중 주의에 해당하는 문장을 옮겨 담고, 찾을 수 없으면
           언어별 기본 주의 문장을 채웁니다. 기존 문장은 버리지 않습니다. */
        var cautionRe = /(avoid|cover|mask|hide|suppress|overwhelm|clash|flatten|bury|drown|overpower|dominate|compete|unsuitable|too strong|too heavy|keep .* apart|keep .* separate|take over|takes the lead|stand out more|vanish|가리|덮|피하|충돌|掩盖|遮住|压住|避免|过强|過強|隠|覆|避け|強すぎ|合わな|ocultar|cubr|evitar|chocar|تحجب|يغطي|تجنب|masquer|couvrir|éviter|заглуш|перебив|избегать|menutupi|menutup|hindari|menghindari|überdecken|verdecken|vermeiden|gölgele|ört|kaçın|coprire|evitare|che lấp|tránh|กลบ|หลีกเลี่ยง|encobrir|evitar|przytłumić|unikać|maskeren|vermijd|далдлах|зайлсхий|ဖုံးကွယ်|ရှောင်ကြဉ်|បិទបាំង|ជៀសវាង|overskygge|undgå|peittää|peittää|vältä|dölja|undvik|להסתיר|להימנע|matakpan|iwasan|kuficha|epuka|ঢেকে|এড়িয়ে|ढक|बचें|වසන්|වළක්වා)/i;
        var food = [], caution = [];
        splitSentences(parts[0]).forEach(function (sent) {
          (cautionRe.test(sent) ? caution : food).push(sent);
        });
        if (!food.length && caution.length > 1) food.push(caution.shift());
        if (!caution.length) {
          var fallback = {
            ko: "향이 강하거나 단맛·기름기가 지나친 음식은 이 차의 향과 맛의 균형을 가릴 수 있으니, 담백한 음식과 함께하거나 차만 따로 즐기시는 편이 좋습니다.",
            en: "Foods with strong aromas or excessive sweetness or richness may mask this tea's balance of aroma and flavor, so it is best enjoyed with light, mild foods or on its own.",
            "zh-CN": "香气浓烈或甜味、油腻感过重的食物，可能会掩盖这款茶的香气与滋味平衡，因此建议搭配清淡的食物，或单独品饮。",
            "zh-TW": "香氣濃烈或甜味、油膩感過重的食物，可能會掩蓋這款茶的香氣與滋味平衡，因此建議搭配清淡的食物，或單獨品飲。",
            ja: "香りが強いものや、甘み・油っぽさが過度な食べ物は、このお茶の香りと味わいのバランスを損なうことがありますので、淡泊な食べ物と合わせるか、お茶だけでお楽しみいただくのがおすすめです。",
            yue: "味太濃、太甜或者太油膩嘅食物，可能會遮住呢款茶嘅香氣同味道平衡，所以最好配啲清淡嘅嘢食，或者淨係飲茶慢慢品嚐。",
            si: "ප්‍රබල සුවඳක් ඇති හෝ අධික පැණිරස හා තෙල් සහිත ආහාර මෙම තේයේ සුවඳ සහ රසයේ සමතුලිතතාවය වසන් කළ හැකි බැවින්, සැහැල්ලු ආහාර සමඟ හෝ තේ පමණක් වෙනම රස විඳීම වඩාත් සුදුසුය.",
            hi: "तेज़ सुगंध वाले या अत्यधिक मीठे व तैलीय खाद्य पदार्थ इस चाय की सुगंध और स्वाद के संतुलन को ढक सकते हैं, इसलिए इसे हल्के भोजन के साथ या केवल चाय के रूप में अलग से आनंद लेना बेहतर है।",
            es: "Los alimentos con aromas intensos o con exceso de dulzor o grasa pueden ocultar el equilibrio de aroma y sabor de este té, por lo que es mejor disfrutarlo con comidas ligeras o solo.",
            ar: "قد تحجب الأطعمة ذات الرائحة القوية أو الحلاوة أو الدهنية المفرطة توازن رائحة هذا الشاي ونكهته، لذا يُفضّل تناوله مع أطعمة خفيفة أو الاستمتاع به وحده.",
            fr: "Les aliments aux arômes forts ou trop sucrés ou gras peuvent masquer l'équilibre entre le parfum et le goût de ce thé ; il vaut donc mieux l'apprécier avec des mets légers ou seul.",
            ru: "Пища с сильным ароматом или чрезмерной сладостью и жирностью может заглушить баланс аромата и вкуса этого чая, поэтому лучше сочетать его с лёгкими блюдами или пить отдельно.",
            ind: "Makanan dengan aroma kuat atau rasa manis dan berminyak yang berlebihan dapat menutupi keseimbangan aroma dan rasa teh ini, jadi sebaiknya dinikmati bersama makanan ringan atau tersendiri.",
            de: "Speisen mit starkem Aroma oder übermäßiger Süße und Fettigkeit können die Balance von Duft und Geschmack dieses Tees überdecken; genießen Sie ihn daher am besten zu leichten Speisen oder pur.",
            tur: "Güçlü aromalı veya aşırı tatlı ve yağlı yiyecekler bu çayın koku ve tat dengesini gölgeleyebilir; bu nedenle hafif yiyeceklerle birlikte ya da tek başına içmeniz daha iyidir.",
            it: "I cibi con aromi intensi o eccessivamente dolci e grassi possono coprire l'equilibrio tra profumo e gusto di questo tè, quindi è meglio gustarlo con piatti leggeri o da solo.",
            vi: "Những món ăn có mùi thơm nồng hoặc quá ngọt, quá béo có thể che lấp sự cân bằng hương vị của loại trà này, vì vậy nên dùng kèm món ăn thanh đạm hoặc thưởng thức trà riêng.",
            th: "อาหารที่มีกลิ่นแรงหรือหวานและมันมากเกินไปอาจกลบความสมดุลของกลิ่นและรสชาติของชานี้ได้ จึงควรดื่มคู่กับอาหารรสอ่อน หรือดื่มชาเพียงอย่างเดียว",
            ms: "Makanan yang beraroma kuat atau terlalu manis dan berminyak boleh menutupi keseimbangan aroma dan rasa teh ini, jadi lebih baik dinikmati bersama makanan ringan atau secara berasingan.",
            pt: "Alimentos com aroma forte ou doçura e gordura excessivas podem encobrir o equilíbrio de aroma e sabor deste chá, por isso é melhor apreciá-lo com comidas leves ou sozinho.",
            pl: "Potrawy o intensywnym aromacie lub nadmiernej słodyczy i tłustości mogą przytłumić równowagę aromatu i smaku tej herbaty, dlatego najlepiej pić ją do lekkich dań lub samą.",
            nl: "Gerechten met een sterk aroma of te veel zoetigheid en vettigheid kunnen de balans van geur en smaak van deze thee maskeren; geniet er daarom het best van met lichte gerechten of puur.",
            mn: "Хүчтэй үнэртэй эсвэл хэт чихэрлэг, тослог хоол нь энэ цайны үнэр, амтны тэнцвэрийг далдлах тул хөнгөн хоолтой хамт эсвэл цайг дангаар нь уух нь зүйтэй.",
            my: "အနံ့ပြင်းသော သို့မဟုတ် အချိုနှင့် အဆီလွန်ကဲသော အစားအစာများသည် ဤလက်ဖက်ရည်၏ ရနံ့နှင့် အရသာ ဟန်ချက်ကို ဖုံးကွယ်နိုင်သဖြင့် ပေါ့ပါးသော အစားအစာများနှင့် တွဲဖက်သောက်သုံးခြင်း သို့မဟုတ် လက်ဖက်ရည်သီးသန့် သောက်သုံးခြင်းက ပိုကောင်းပါသည်။",
            km: "អាហារដែលមានក្លិនខ្លាំង ឬផ្អែម និងខ្លាញ់ច្រើនពេក អាចបិទបាំងតុល្យភាពក្លិន និងរសជាតិរបស់តែនេះ ដូច្នេះគួរទទួលទានជាមួយអាហារស្រាលៗ ឬតែតែឯងទើបប្រសើរ។",
            da: "Mad med kraftig aroma eller overdreven sødme og fedme kan overskygge balancen mellem denne tes duft og smag, så den nydes bedst med let mad eller alene.",
            fi: "Voimakkaasti tuoksuvat tai liian makeat ja rasvaiset ruoat voivat peittää tämän teen tuoksun ja maun tasapainon, joten se kannattaa nauttia kevyiden ruokien kanssa tai sellaisenaan.",
            sv: "Mat med stark arom eller överdriven sötma och fetma kan dölja balansen mellan detta tes doft och smak, så det avnjuts bäst med lätt mat eller för sig självt.",
            he: "מזונות בעלי ניחוח חזק או מתיקות ושמנוניות מוגזמות עלולים להסתיר את האיזון בין ניחוחו לטעמו של התה הזה, ולכן עדיף ליהנות ממנו עם מאכלים קלים או בפני עצמו.",
            tl: "Ang mga pagkaing may matapang na amoy o labis na tamis at mantika ay maaaring matakpan ang balanse ng amoy at lasa ng tsaa na ito, kaya mas mainam itong inumin kasama ng magaan na pagkain o nang mag-isa.",
            sw: "Vyakula vyenye harufu kali au utamu na mafuta kupita kiasi vinaweza kuficha uwiano wa harufu na ladha ya chai hii, hivyo ni bora kuinywa pamoja na vyakula vyepesi au peke yake.",
            bn: "তীব্র গন্ধযুক্ত বা অতিরিক্ত মিষ্টি ও তৈলাক্ত খাবার এই চায়ের গন্ধ ও স্বাদের ভারসাম্যকে ঢেকে দিতে পারে, তাই হালকা খাবারের সঙ্গে বা শুধু চা আলাদাভাবে উপভোগ করাই ভালো।"
          };
          caution.push(fallback[lang] || fallback.en);
        }
        parts = [food.join(" "), caution.join(" ")];
      }
      return joinParas([
        paraSub("foodPairing", parts[0]),
        paraSub("pairingCautions", parts[1])
      ]);
    };
    var keepKo = function (text) {
      var s = String(text || "");
      var parts = splitAtMarker(s, ["보관 방법:", "Storage:", "保存方法：", "保存方法:", "保存："]);
      if (!parts[1]) {
        /* 구분 표기가 없는 번역 본문은 대부분 보관 설명이라 보관 방법에 둡니다. */
        return joinParas([paraSub("storageMethod",
          s.replace(/^\s*(구매 요령|Buying tips?|选购要点|選購要點)[:：]\s*/, ""))]);
      }
      return joinParas([
        paraSub("buyingTips", (parts[0] || "").replace(/^\s*(구매 요령|Buying tips?|选购要点|選購要點)[:：]\s*/, "")),
        paraSub("storageMethod", parts[1])
      ]);
    };
    if (item.kind === "group") {
      var gParts = splitAtMarker(item.brewTip || "", ["공부차식:", "Gongfu:", "工夫茶：", "工夫茶:"]);
      details.push([sec("processDrinkTitle"), joinParas([
        paraSub("processCore", item.process),
        paraSub("brewPoints", gParts[0]),
        paraSub("gongfu", gParts[1])
      ]), null, "processDrink"]);
      details.push(["", (item.varieties || []).join(" · "), item.varieties || [], "varieties"]);
      if (item.flavor) details.push([sec("sensoryTitle"), paraSub("flavor", item.flavor), null, "sensory"]);
      if (item.pairing) details.push([sec("pairingTitle"), pairingKo(item.pairing), null, "pairing"]);
      if (item.keep) details.push([sec("buyingStorageTitle"), keepKo(item.keep), null, "buyingStorage"]);
    } else {
      /* CHOI가 정한 순서로 묶어 보여 줍니다:
         산지·떼루아 → 역사와 문화·이야기(이름과 유래 흡수) →
         제다 핵심·우리기 포인트 → 향미와 감각(향미 노트 흡수) →
         성분과 화학·카페인 → 음식 페어링 → 보관·구매.
         2026-12-17 CHOI 지시로 전종 한국어 설명을 떼루아부터 음식 페어링까지
         약 30% 늘린 보강문(*Add)을 각 섹션 끝에 이어 붙입니다.
         읽을거리가 없는 차와 다른 언어 화면에서는 기존 필드만으로
         같은 순서·합침이 적용됩니다. */
      var rd = readingFor(item);

      /* 2026-12-18 CHOI 지시: 산지 설명이 떼루아와 겹쳐도 "- 산지:"
         소제목이 보이도록 산지 문단을 숨기지 않습니다. */
      var originPart = item.origin;
      var originTerroir = joinParas([
        paraSub("originLabel", originPart),
        paraSub("terroir", appendAdd(rd && rd.terroir, rd && rd.terroirAdd) || lazyText("loading"))
      ]);
      if (originTerroir) details.push([sec("originTerroirTitle"), originTerroir, null, "originTerroir"]);

      var historyText = appendAdd(rd && rd.history, rd && rd.historyAdd);
      var storyText = joinParts([item.story, rd && rd.story]);
      /* 2026-12-18 CHOI 지시: 역사와 문화 · 이야깃거리(- 역사와 문화 /
         - 이야깃거리) 두 소제목만 남기고, 기존 문화 내용은 역사와 문화
         문단에 함께 옮겨 붙입니다. 전체 언어도 같은 구조로 보정합니다. */
      var historyStory = joinParas([
        paraSub("historyCulture", historyText || lazyText("loading")),
        paraSub("anecdote", storyText)
      ]);
      if (historyStory) details.push([sec("historyCultureTitle"), historyStory, null, "historyCulture"]);

      /* 2026-12-18 CHOI 지시: 이 섹션 안 순서는 제다 핵심 → 일반적으로
         우리는 포인트 → 공부차식으로 우리는 포인트입니다. 보강문
         (processAdd)은 제다·우리기·보관 문장이 섞여 있어, 그대로 끝에
         붙이면 우리기 뒤에 다시 제다 핵심이 나옵니다. 문장 단위로 갈라
         제다 문장은 제다 핵심 뒤에, 우리기 문장은 일반 우리기 뒤(공부차식
         앞)에, 보관 문장은 아래 구매 요령·보관 방법 섹션 끝에 붙입니다. */
      var brewSplit = splitAtMarker(item.brewTip || "", ["공부차식:", "Gongfu:", "工夫茶：", "工夫茶:"]);
      var generalBrew = (brewSplit[0] || "").trim();
      var gongfuBrew = (brewSplit[1] || "").trim();
      var addProcess = [], addBrew = [], addKeep = [];
      splitSentences((rd && rd.processAdd) || "").forEach(function (sent) {
        if (/(우리(?!나라)|우림|물 온도|온도에서|높은 온도|낮은 온도|냉침|추출|첫 포|두 번째 포|뚜껑을 덮|잔에|잔의|잔벽|잎량|투차|물줄기|그릇을|급스|개완|다관|따라내|붓|체에 치|차선|송곳|잎을 더 넣|잎을 넣|시간을 조절|담그|거름|건져|격불|끓여|달이|첫 잔|두 번째 잔|다음 잔|뒤 잔|잔이|잔에서|뜨거운 물|물을 부|물에 넣|찻잔|주전자|티팟|머그|유리잔|숙우|공도배)/.test(sent)) addBrew.push(sent);
        else if (/(보관|개봉 후|개봉 뒤|밀봉)/.test(sent)) addKeep.push(sent);
        else addProcess.push(sent);
      });
      var processBrew = joinParas([
        paraSub("processCore", appendAdd(item.process, addProcess.join(" "))),
        paraSub("brewPoints", appendAdd(generalBrew, addBrew.join(" "))),
        paraSub("gongfu", gongfuBrew)
      ]);
      if (processBrew) details.push([sec("processDrinkTitle"), processBrew, null, "processDrink"]);

      var sensoryMain = appendAdd(rd && rd.sensory, rd && rd.sensoryAdd);
      /* 섹션 제목이 이미 detail.sensory라 본문 이름표로 다시 쓰지 않습니다
         (제목과 중복 표시 방지, 2026-12-18 CHOI 지시). */
      var sensory;
      if (ko) {
        var sb = bucket(sensoryMain || item.flavor || "", [
          /(입안|여운|목넘김|목으로|식은 뒤|식으면|한 모금|끝맛|뒷맛|마실 때|마시면|삼킨|혀끝|혀에|입에 머금)/,
          /(기준|평가|판단|수색|등급|신호|품질|마른 잎|잎의 모양|잎빛|솜털|부스러기|고르게|살펴|확인)/,
          /$^/
        ]);
        var flavorNote = sensoryMain && item.flavor && textOverlap(item.flavor, sensoryMain) < 0.35 ? item.flavor : "";
        /* 2026-12-18 CHOI 지시: "- 티 소믈리에처럼 마시기" 소제목은 삭제합니다.
           그 문장(sb[0])은 버리지 않고 "- 향미" 문단 뒤에 이어 붙입니다.
           2026-12-18 CHOI 지시: "- 맛과 향"은 "- 향미"로 적습니다. */
        sensory = joinParas([
          paraSub("flavor", appendAdd(appendAdd(flavorNote, sb[2]), sb[0])),
          paraSub("sensingElements", sb[1])
        ]);
      } else {
        sensory = joinParas([
          paraSub("flavor",
            sensoryMain && item.flavor && textOverlap(item.flavor, sensoryMain) < 0.35 ? item.flavor : (sensoryMain ? "" : item.flavor)),
          paraSub("sensingElements", sensoryMain)
        ]);
      }
      if (sensory) details.push([sec("sensoryTitle"), sensory, null, "sensory"]);

      var caffeineText = "";
      if (item.caffeine) {
        var cf = item.caffeine;
        caffeineText = t("caf.label") + ": " + t("caf." + cf[0]) +
          (cf[0] === "none" ? " · 0mg" : " · " + t("caf.range", { min: cf[1], max: cf[2] }));
      }
      var chemistryText = appendAdd((rd && rd.chemistry) || chemistryFallback(item), rd && rd.chemistryAdd);
      var chemRules = ko ? [
          /카페인/,
          /(카테킨|테아닌|아미노산|폴리페놀|리날로올|게라니올|플라보|안토시아닌|비타민|미네랄|휘발성|향기 성분|유효 성분|성분|당류|단백질|엽록소|탄닌|알칼로이드|사포닌|정유|유기산)/,
          /$^/
        ] : (lang === "zh-CN" || lang === "zh-TW" || lang === "yue") ? [
          /咖啡因/,
          /(兒茶素|儿茶素|茶氨酸|氨基酸|多酚|芳樟醇|香葉醇|香叶醇|黃酮|黄酮|花青素|維生素|维生素|礦物質|矿物质|揮發|挥发|香氣成分|香气成分|有效成分|成分|糖類|糖类|蛋白|葉綠素|叶绿素|單寧|单宁|生物鹼|生物碱|皂苷|精油|有機酸|有机酸)/,
          /$^/
        ] : [
          /caffeine/i,
          /(catechin|theanine|amino|polyphenol|linalool|geraniol|flavon|anthocyanin|vitamin|mineral|volatile|aroma compound|active compound|component|sugar|protein|chlorophyll|tannin|alkaloid|saponin|essential oil|organic acid)/i,
          /$^/
        ];
      var cb = bucket(chemistryText, chemRules);
      var chemistryCaffeine = joinParas([
        paraSub("activeComponents", cb[1]),
        paraSub("chemicalElements", cb[2]),
        paraSub("caffeine", appendAdd(caffeineText.replace(/^[^:：]*[:：]\s*/, ""), cb[0]))
      ]);
      if (chemistryCaffeine) details.push([sec("componentsTitle"), chemistryCaffeine, null, "components"]);

      /* 음식 페어링 • 주의점(2026-12-18 CHOI 지시): 한국어는 앞부분에 어울리는 음식,
         뒷부분(주의점:)에 맞지 않는 음식을 쓴 pairingKo 문단을 우선 보여 줍니다. */
      var pairingText = (lang === "ko" && rd && rd.pairingKo) ? rd.pairingKo : appendAdd(item.pairing, rd && rd.pairingAdd);
      if (pairingText) details.push([sec("pairingTitle"), pairingKo(pairingText), null, "pairing"]);
      var keepText = appendAdd(item.keep, addKeep.join(" "));
      if (keepText) details.push([sec("buyingStorageTitle"), keepKo(keepText), null, "buyingStorage"]);
    }
    return details.filter(function (d) { return !!d[1]; });
  }

  /* 다원 회원이 등록한 차는 다원 이름을 그대로 표시합니다(CHOI 지시).
     maker 필드(문자열 또는 {name, url})가 있을 때만 나오고,
     url(판매 링크 또는 다원 홈페이지)이 있으면 이름을 누르면 바로 이동합니다. */
  function makerProvidedHtml(item) {
    var maker = item && item.maker;
    var name = typeof maker === "string" ? maker : maker && maker.name ? String(maker.name) : "";
    if (!name.trim()) return "";
    var label = esc(t("detail.makerProvided", { name: name.trim() }));
    var url = maker && maker.url ? String(maker.url).trim() : "";
    if (/^https?:\/\//i.test(url)) {
      return '<p class="tea-maker">' + label + '<br><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(url) + "</a></p>";
    }
    return '<p class="tea-maker">' + label + "</p>";
  }


  /* 상세 본문은 카드를 펼칠 때만 만듭니다. 접힌 카드 554장 전부에
     상세 HTML을 미리 넣으면 안 보이는 DOM이 수만 개 생겨 첫 로딩과
     스크롤이 무거워지고 기기가 뜨거워집니다 (2026-12-19 전수 점검). */

  /* 출처 절충안 (2027-01-02 CHOI 확정): '출처와 검증' 상자를 없애고
     본문 문단 끝에 작은 출처 번호를 붙이며, 연관 차종 바로 아래에 작은
     출처 목록만 둡니다 (2027-01-02 CHOI 최종 위치 지시). 목록 제목·폰트·
     색감·카드 질감은 관능 평가표(.detail 제목 + 레이더 카드)를 따릅니다. 확인일·신뢰도는 목록 제목 옆에 작게 표시합니다.
     파일럿 10종만 실제 출처를 표시하고, 나머지는 번호 없이 검증 진행
     중으로 표시합니다. 출처 제목·발행처 원문은 translate="no"로 번역에서
     제외합니다. 번호는 32개 언어 모두 같은 섹션/문단 구조를 전제로 문단
     끝에만 붙이므로, 구세대 번역본(옛 요약본)에서도 같은 위치에 번호가
     붙는 한계가 있습니다. 해당 문단이 없는 언어에서는 그 섹션의 마지막
     문단 끝에 붙여 번호가 사라지지 않게 합니다.
     양방향 이동 (2027-01-02): 본문 번호마다 tea-cite-{id}-{n}-{occurrence}
     고유 id를 붙이고, 출처 목록 번호를 그 위치로 돌아가는 링크로 만듭니다.
     같은 출처가 여러 번 인용되면 occurrence를 구분해 목록에 돌아갈 링크를
     각각 표시합니다. 실제로 렌더링된 인용 횟수(citeCounts)를 세어 목록에
     넘기므로, 섹션이 비어 인용이 없는 출처는 깨진 링크 대신 번호만
     표시합니다. aria-label은 SRC_L10N[13](출처로 이동)·[14](본문으로
     돌아가기) 32개 언어를 씁니다. */
  var SRC_L10N = {"ko": ["출처", "마지막 확인", "신뢰도", "높음", "보통", "낮음", "불확실한 부분", "검증 진행 중", "미검증", "없음", "확인일", "아래 출처는 파일럿 감사에서 확인한 범위만 뒷받침합니다.", "이 차는 아직 출처 검증을 마치지 않았습니다. 가짜 출처를 표시하지 않습니다.", "출처 {n}번으로 이동", "출처 {n}번을 인용한 본문 위치 {o}로 돌아가기"], "en": ["Sources", "Last checked", "Confidence", "High", "Medium", "Low", "Uncertain points", "Verification in progress", "Not yet verified", "None", "Checked", "The sources below support only the scope checked in the pilot audit.", "This tea has not completed source verification yet. No placeholder sources are shown.", "Go to source {n}", "Return to citation {o} of source {n} in the text"], "zh-CN": ["来源", "最后核查", "可信度", "高", "中", "低", "不确定之处", "核查进行中", "尚未核查", "无", "核查日期", "以下来源仅支持试点核查中确认的范围。", "此茶尚未完成来源核查，不显示虚构来源。", "前往来源 {n}", "返回正文中引用来源 {n} 的第 {o} 处"], "zh-TW": ["來源", "最後核查", "可信度", "高", "中", "低", "不確定之處", "核查進行中", "尚未核查", "無", "核查日期", "以下來源僅支持試點核查中確認的範圍。", "此茶尚未完成來源核查，不顯示虛構來源。", "前往來源 {n}", "返回正文中引用來源 {n} 的第 {o} 處"], "ja": ["出典", "最終確認", "信頼度", "高", "中", "低", "不確かな点", "検証中", "未検証", "なし", "確認日", "以下の出典は、パイロット監査で確認した範囲のみを裏付けます。", "このお茶は出典検証がまだ完了していません。架空の出典は表示しません。", "出典 {n} へ移動", "出典 {n} を引用した本文の {o} か所目へ戻る"], "yue": ["來源", "最後核查", "可信度", "高", "中", "低", "唔確定嘅地方", "核查進行中", "未核查", "冇", "核查日期", "以下來源只支持試點核查入面確認咗嘅範圍。", "呢隻茶仲未完成來源核查，唔會顯示假來源。", "前往來源 {n}", "返回正文中引用來源 {n} 嘅第 {o} 處"], "hi": ["स्रोत", "अंतिम जाँच", "विश्वसनीयता", "उच्च", "मध्यम", "निम्न", "अनिश्चित बिंदु", "सत्यापन जारी है", "अभी सत्यापित नहीं", "कोई नहीं", "जाँच तिथि", "नीचे के स्रोत केवल पायलट ऑडिट में जाँचे गए दायरे का समर्थन करते हैं।", "इस चाय का स्रोत सत्यापन अभी पूरा नहीं हुआ है। कोई काल्पनिक स्रोत नहीं दिखाया गया है।", "स्रोत {n} पर जाएँ", "पाठ में स्रोत {n} के उद्धरण {o} पर लौटें"], "si": ["මූලාශ්‍ර", "අවසන් පරීක්ෂාව", "විශ්වසනීයත්වය", "ඉහළ", "මධ්‍යම", "අඩු", "අවිනිශ්චිත කරුණු", "සත්‍යාපනය සිදුවෙමින් පවතී", "තවම සත්‍යාපනය කර නැත", "නැත", "පරීක්ෂා කළ දිනය", "පහත මූලාශ්‍ර නියමු විගණනයේ පරීක්ෂා කළ විෂය පථයට පමණක් සහාය දක්වයි.", "මෙම තේ සඳහා මූලාශ්‍ර සත්‍යාපනය තවම අවසන් වී නැත. ව්‍යාජ මූලාශ්‍ර නොපෙන්වයි.", "මූලාශ්‍රය {n} වෙත යන්න", "පෙළෙහි මූලාශ්‍රය {n} උපුටා දැක්වීම {o} වෙත ආපසු යන්න"], "vi": ["Nguồn", "Kiểm tra lần cuối", "Độ tin cậy", "Cao", "Trung bình", "Thấp", "Điểm chưa chắc chắn", "Đang kiểm chứng", "Chưa kiểm chứng", "Không có", "Ngày kiểm tra", "Các nguồn dưới đây chỉ hỗ trợ phạm vi đã kiểm tra trong đợt kiểm toán thí điểm.", "Loại trà này chưa hoàn tất kiểm chứng nguồn. Không hiển thị nguồn giả.", "Đến nguồn {n}", "Quay lại vị trí trích dẫn {o} của nguồn {n} trong bài"], "th": ["แหล่งข้อมูล", "ตรวจสอบล่าสุด", "ความน่าเชื่อถือ", "สูง", "ปานกลาง", "ต่ำ", "จุดที่ไม่แน่นอน", "กำลังตรวจสอบ", "ยังไม่ได้ตรวจสอบ", "ไม่มี", "วันที่ตรวจสอบ", "แหล่งข้อมูลด้านล่างสนับสนุนเฉพาะขอบเขตที่ตรวจสอบในการตรวจสอบนำร่อง", "ชานี้ยังตรวจสอบแหล่งข้อมูลไม่เสร็จ จะไม่แสดงแหล่งข้อมูลปลอม", "ไปยังแหล่งข้อมูล {n}", "กลับไปยังจุดอ้างอิง {o} ของแหล่งข้อมูล {n} ในเนื้อหา"], "my": ["ရင်းမြစ်", "နောက်ဆုံးစစ်ဆေးမှု", "ယုံကြည်နိုင်မှု", "မြင့်", "အလယ်အလတ်", "နိမ့်", "မသေချာသောအချက်များ", "စစ်ဆေးနေဆဲ", "မစစ်ဆေးရသေး", "မရှိ", "စစ်ဆေးသည့်ရက်", "အောက်ပါရင်းမြစ်များသည် စမ်းသပ်စစ်ဆေးမှုတွင် စစ်ဆေးခဲ့သော အတိုင်းအတာကိုသာ ထောက်ပံ့သည်။", "ဤလက်ဖက်ရည်အတွက် ရင်းမြစ်စစ်ဆေးမှု မပြီးသေးပါ။ အတုရင်းမြစ်များ မပြပါ။", "ရင်းမြစ် {n} သို့ သွားရန်", "စာသားထဲတွင် ရင်းမြစ် {n} ကို ကိုးကားထားသော နေရာ {o} သို့ ပြန်သွားရန်"], "km": ["ប្រភព", "ពិនិត្យចុងក្រោយ", "ភាពជឿជាក់", "ខ្ពស់", "មធ្យម", "ទាប", "ចំណុចមិនប្រាកដ", "កំពុងផ្ទៀងផ្ទាត់", "មិនទាន់ផ្ទៀងផ្ទាត់", "គ្មាន", "ថ្ងៃពិនិត្យ", "ប្រភពខាងក្រោមគាំទ្រតែវិសាលភាពដែលបានពិនិត្យក្នុងការសវនកម្មសាកល្បង។", "តែនេះមិនទាន់ផ្ទៀងផ្ទាត់ប្រភពរួចរាល់ទេ។ មិនបង្ហាញប្រភពក្លែងក្លាយឡើយ។", "ទៅកាន់ប្រភព {n}", "ត្រឡប់ទៅកន្លែងដកស្រង់ {o} នៃប្រភព {n} ក្នុងអត្ថបទ"], "ind": ["Sumber", "Terakhir diperiksa", "Kepercayaan", "Tinggi", "Sedang", "Rendah", "Hal yang belum pasti", "Verifikasi berlangsung", "Belum terverifikasi", "Tidak ada", "Tanggal pemeriksaan", "Sumber di bawah hanya mendukung cakupan yang diperiksa dalam audit percontohan.", "Teh ini belum selesai diverifikasi sumbernya. Tidak ada sumber palsu yang ditampilkan.", "Ke sumber {n}", "Kembali ke kutipan {o} sumber {n} dalam teks"], "ms": ["Sumber", "Terakhir disemak", "Keyakinan", "Tinggi", "Sederhana", "Rendah", "Perkara yang tidak pasti", "Pengesahan sedang berjalan", "Belum disahkan", "Tiada", "Tarikh semakan", "Sumber di bawah hanya menyokong skop yang disemak dalam audit rintis.", "Teh ini belum selesai pengesahan sumber. Tiada sumber palsu dipaparkan.", "Ke sumber {n}", "Kembali ke petikan {o} sumber {n} dalam teks"], "tl": ["Mga sanggunian", "Huling sinuri", "Kumpiyansa", "Mataas", "Katamtaman", "Mababa", "Mga hindi tiyak na punto", "Isinasagawa ang beripikasyon", "Hindi pa nabeberipika", "Wala", "Petsa ng pagsusuri", "Sinusuportahan lamang ng mga sanggunian sa ibaba ang saklaw na sinuri sa pilot audit.", "Hindi pa tapos ang beripikasyon ng sanggunian para sa tsaa na ito. Walang ipinapakitang pekeng sanggunian.", "Pumunta sa sanggunian {n}", "Bumalik sa sipi {o} ng sanggunian {n} sa teksto"], "bn": ["উৎস", "সর্বশেষ যাচাই", "নির্ভরযোগ্যতা", "উচ্চ", "মাঝারি", "নিম্ন", "অনিশ্চিত বিষয়", "যাচাই চলছে", "এখনো যাচাই হয়নি", "নেই", "যাচাইয়ের তারিখ", "নিচের উৎসগুলো শুধু পাইলট নিরীক্ষায় যাচাই করা পরিধিকে সমর্থন করে।", "এই চায়ের উৎস যাচাই এখনো শেষ হয়নি। কোনো ভুয়া উৎস দেখানো হয় না।", "উৎস {n}-এ যান", "পাঠ্যে উৎস {n}-এর উদ্ধৃতি {o}-এ ফিরে যান"], "ar": ["المصادر", "آخر فحص", "الثقة", "عالية", "متوسطة", "منخفضة", "نقاط غير مؤكدة", "التحقق جارٍ", "لم يتم التحقق بعد", "لا يوجد", "تاريخ الفحص", "المصادر أدناه تدعم فقط النطاق الذي تم فحصه في التدقيق التجريبي.", "لم يكتمل التحقق من مصادر هذا الشاي بعد. لا تُعرض مصادر وهمية.", "الانتقال إلى المصدر {n}", "العودة إلى موضع الاستشهاد {o} بالمصدر {n} في النص"], "he": ["מקורות", "נבדק לאחרונה", "אמינות", "גבוהה", "בינונית", "נמוכה", "נקודות לא ודאיות", "האימות מתבצע", "טרם אומת", "אין", "תאריך בדיקה", "המקורות שלהלן תומכים רק בהיקף שנבדק בביקורת הניסיונית.", "אימות המקורות של תה זה טרם הושלם. לא מוצגים מקורות מדומים.", "מעבר למקור {n}", "חזרה לציטוט {o} של מקור {n} בטקסט"], "tur": ["Kaynaklar", "Son kontrol", "Güven", "Yüksek", "Orta", "Düşük", "Belirsiz noktalar", "Doğrulama sürüyor", "Henüz doğrulanmadı", "Yok", "Kontrol tarihi", "Aşağıdaki kaynaklar yalnızca pilot denetimde kontrol edilen kapsamı destekler.", "Bu çayın kaynak doğrulaması henüz tamamlanmadı. Sahte kaynak gösterilmez.", "{n} numaralı kaynağa git", "Metinde {n} numaralı kaynağın {o}. alıntısına dön"], "mn": ["Эх сурвалж", "Сүүлд шалгасан", "Итгэлцэл", "Өндөр", "Дунд", "Бага", "Тодорхойгүй зүйлс", "Баталгаажуулалт үргэлжилж байна", "Хараахан баталгаажаагүй", "Байхгүй", "Шалгасан огноо", "Доорх эх сурвалжууд нь туршилтын аудитаар шалгасан хүрээг л дэмжинэ.", "Энэ цайны эх сурвалжийн баталгаажуулалт хараахан дуусаагүй байна. Хуурамч эх сурвалж харуулахгүй.", "{n} дугаар эх сурвалж руу очих", "Текст дэх {n} дугаар эх сурвалжийн {o} дугаар эшлэл рүү буцах"], "sw": ["Vyanzo", "Ilikaguliwa mwisho", "Uaminifu", "Juu", "Wastani", "Chini", "Mambo yasiyo na uhakika", "Uhakiki unaendelea", "Bado haijahakikiwa", "Hakuna", "Tarehe ya ukaguzi", "Vyanzo vilivyo hapa chini vinaunga mkono tu wigo uliokaguliwa katika ukaguzi wa majaribio.", "Chai hii haijamaliza uhakiki wa vyanzo bado. Hakuna vyanzo bandia vinavyoonyeshwa.", "Nenda kwenye chanzo {n}", "Rudi kwenye nukuu {o} ya chanzo {n} katika maandishi"], "fr": ["Sources", "Dernière vérification", "Confiance", "Élevée", "Moyenne", "Faible", "Points incertains", "Vérification en cours", "Pas encore vérifié", "Aucune", "Date de vérification", "Les sources ci-dessous ne soutiennent que le périmètre vérifié lors de l'audit pilote.", "La vérification des sources de ce thé n'est pas encore terminée. Aucune source fictive n'est affichée.", "Aller à la source {n}", "Revenir à la citation {o} de la source {n} dans le texte"], "es": ["Fuentes", "Última comprobación", "Confianza", "Alta", "Media", "Baja", "Puntos inciertos", "Verificación en curso", "Aún no verificado", "Ninguna", "Fecha de comprobación", "Las fuentes siguientes solo respaldan el alcance comprobado en la auditoría piloto.", "Este té aún no ha completado la verificación de fuentes. No se muestran fuentes ficticias.", "Ir a la fuente {n}", "Volver a la cita {o} de la fuente {n} en el texto"], "pt": ["Fontes", "Última verificação", "Confiança", "Alta", "Média", "Baixa", "Pontos incertos", "Verificação em andamento", "Ainda não verificado", "Nenhuma", "Data da verificação", "As fontes abaixo apoiam apenas o escopo verificado na auditoria piloto.", "Este chá ainda não concluiu a verificação de fontes. Nenhuma fonte fictícia é exibida.", "Ir para a fonte {n}", "Voltar à citação {o} da fonte {n} no texto"], "ru": ["Источники", "Последняя проверка", "Достоверность", "Высокая", "Средняя", "Низкая", "Неопределённые моменты", "Проверка продолжается", "Ещё не проверено", "Нет", "Дата проверки", "Источники ниже подтверждают только объём, проверенный в пилотном аудите.", "Проверка источников этого чая ещё не завершена. Вымышленные источники не показываются.", "Перейти к источнику {n}", "Вернуться к ссылке {o} на источник {n} в тексте"], "it": ["Fonti", "Ultimo controllo", "Affidabilità", "Alta", "Media", "Bassa", "Punti incerti", "Verifica in corso", "Non ancora verificato", "Nessuna", "Data di controllo", "Le fonti seguenti supportano solo l'ambito controllato nell'audit pilota.", "La verifica delle fonti di questo tè non è ancora completata. Non vengono mostrate fonti fittizie.", "Vai alla fonte {n}", "Torna alla citazione {o} della fonte {n} nel testo"], "de": ["Quellen", "Zuletzt geprüft", "Vertrauen", "Hoch", "Mittel", "Niedrig", "Unsichere Punkte", "Prüfung läuft", "Noch nicht geprüft", "Keine", "Prüfdatum", "Die folgenden Quellen stützen nur den im Pilot-Audit geprüften Umfang.", "Die Quellenprüfung dieses Tees ist noch nicht abgeschlossen. Es werden keine erfundenen Quellen gezeigt.", "Zu Quelle {n}", "Zurück zu Zitat {o} von Quelle {n} im Text"], "nl": ["Bronnen", "Laatst gecontroleerd", "Betrouwbaarheid", "Hoog", "Gemiddeld", "Laag", "Onzekere punten", "Verificatie loopt", "Nog niet geverifieerd", "Geen", "Controledatum", "De onderstaande bronnen ondersteunen alleen de reikwijdte die in de pilotaudit is gecontroleerd.", "De bronverificatie van deze thee is nog niet voltooid. Er worden geen verzonnen bronnen getoond.", "Ga naar bron {n}", "Terug naar citaat {o} van bron {n} in de tekst"], "pl": ["Źródła", "Ostatnie sprawdzenie", "Wiarygodność", "Wysoka", "Średnia", "Niska", "Niepewne kwestie", "Weryfikacja w toku", "Jeszcze niezweryfikowane", "Brak", "Data sprawdzenia", "Poniższe źródła wspierają wyłącznie zakres sprawdzony w audycie pilotażowym.", "Weryfikacja źródeł tej herbaty nie została jeszcze zakończona. Nie pokazujemy fikcyjnych źródeł.", "Przejdź do źródła {n}", "Wróć do cytatu {o} źródła {n} w tekście"], "sv": ["Källor", "Senast kontrollerad", "Tillförlitlighet", "Hög", "Medel", "Låg", "Osäkra punkter", "Verifiering pågår", "Ännu inte verifierad", "Ingen", "Kontrolldatum", "Källorna nedan stöder endast det omfång som kontrollerades i pilotgranskningen.", "Källverifieringen för detta te är ännu inte klar. Inga påhittade källor visas.", "Gå till källa {n}", "Återvänd till citat {o} av källa {n} i texten"], "da": ["Kilder", "Sidst kontrolleret", "Pålidelighed", "Høj", "Mellem", "Lav", "Usikre punkter", "Verifikation i gang", "Endnu ikke verificeret", "Ingen", "Kontroldato", "Kilderne nedenfor understøtter kun det omfang, der blev kontrolleret i pilottjekket.", "Kildeverifikationen for denne te er endnu ikke færdig. Der vises ingen opdigtede kilder.", "Gå til kilde {n}", "Vend tilbage til citat {o} af kilde {n} i teksten"], "fi": ["Lähteet", "Viimeksi tarkistettu", "Luotettavuus", "Korkea", "Keskitaso", "Matala", "Epävarmat kohdat", "Tarkistus käynnissä", "Ei vielä tarkistettu", "Ei ole", "Tarkistuspäivä", "Alla olevat lähteet tukevat vain pilottitarkistuksessa tarkistettua laajuutta.", "Tämän teen lähdetarkistus ei ole vielä valmis. Keksittyjä lähteitä ei näytetä.", "Siirry lähteeseen {n}", "Palaa lähteen {n} viittaukseen {o} tekstissä"]};
  var TEA_SOURCES = {"green-longjing": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "황제와 18그루 이야기는 전승이며, 산지 사이의 우열과 명전·우전의 품질 순위는 확정되지 않았습니다. 서호 산구 면적과 항저우 조례 설명은 언론 보조 출처에 기대고 있어 공식 출처 확인이 더 필요합니다. 유네스코 등재는 중국 전통 제다 기법 전반에 관한 것으로, 개별 상품의 품질을 보증하지 않습니다.", "en": "The emperor and 18-bushes story is a tradition; rankings among growing areas and harvest periods are not established. Area and ordinance details rest on a secondary news source and need official confirmation. The UNESCO listing covers Chinese tea-making practices in general and does not certify individual products."}, "sources": [{"title": "Publication of an application … ‘Longjing Cha’", "publisher": "EUR-Lex, 유럽연합 관보", "url": "https://eur-lex.europa.eu/LexUriServ/LexUriServ.do?uri=OJ:C:2010:254:0006:0009:EN:PDF", "scope": "서호·전당·월주 표시", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "GB/T 18650-2008 Product of geographical indication - Longjing tea 미리보기", "publisher": "ChinaStandards.org(표준 원문 미리보기)", "url": "https://chinastandards.org/preview/gb-t-18650-2008.pdf?v=7244272", "scope": "표준 번호·발행 기관·시행일", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "龙井茶≠西湖龙井，怎么买正宗的西湖龙井？", "publisher": "腾讯新闻", "url": "https://news.qq.com/rain/a/20230414A01CGA00", "scope": "세 산구, 168km², 2022년 조례와 식별표", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Traditional tea processing techniques and associated social practices in China", "publisher": "UNESCO Intangible Cultural Heritage", "url": "https://ich.unesco.org/en/RL/rituals-m-gouna-01884", "scope": "2022년 등재, 여섯 다류와 제다 실천", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "oolong-tieguanyin": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "철관음 발견담은 여러 전승이 병존합니다. 유네스코 등재는 중국 전통 제다 기법 전반에 관한 것으로, 개별 상품의 지리적 표시 적합성을 보증하지 않습니다.", "en": "Several origin traditions coexist. The UNESCO listing covers Chinese tea-making practices in general and does not certify individual products."}, "sources": [{"title": "GB/T 19598-2025 地理标志产品质量要求 安溪铁观音", "publisher": "全国标准信息公共服务平台, 국가시장감독관리총국·국가표준화관리위원회", "url": "https://std.samr.gov.cn/gb/search/gbDetailed?id=2FF37940EB2CD753E06397BE0A0AB82A", "scope": "현행 표준, 산지, 정의, 청향·농향·진향 분류", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Anxi Tieguanyin Tea Culture System", "publisher": "FAO GIAHS", "url": "https://www.fao.org/giahs/around-the-world/detail/china-anxi/en", "scope": "2022년 GIAHS 지정", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 1}]}, {"title": "Three sites in China designated FAO Globally Important Agricultural Heritage Systems", "publisher": "FAO", "url": "https://www.fao.org/newsroom/detail/three-china-sites-designated-global-agricultural-heritage-systems-200522/en", "scope": "안계 차 역사, 철관음, 우롱 분류", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Traditional tea processing techniques and associated social practices in China", "publisher": "UNESCO Intangible Cultural Heritage", "url": "https://ich.unesco.org/en/RL/rituals-m-gouna-01884", "scope": "전통 제다 기법 등재 범위", "confidence": "high", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "Anxi Tieguanyin", "publisher": "Cha.fyi", "url": "https://cha.fyi/teas/anxi-tieguanyin/", "scope": "공정 단계와 유형 해설의 보조 확인", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "black-darjeeling-first": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "머스캣 향의 원인은 논쟁 중이며, 플러시 날짜는 해와 차원에 따라 달라집니다.", "en": "The cause of muscatel aroma is disputed, and flush dates vary by year and garden."}, "sources": [{"title": "‘Darjeeling’ PGI application, Official Journal C 246", "publisher": "EUR-Lex, 유럽연합 관보", "url": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=uriserv%3AOJ.C_.2009.246.01.0012.01.ENG&toc=OJ%3AC%3A2009%3A246%3AFULL", "scope": "산지, 오서독스 제조", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Registration details of geographical indications", "publisher": "인도 특허·디자인·상표 총괄청(IP India)", "url": "https://ipindia.gov.in/frontend/pdf/gi/registered/Total_Registered_GI_details_of_GI_Application_in_India.pdf", "scope": "Darjeeling Tea 단어·로고 GI 등록", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "President complements Darjeeling Tea Association", "publisher": "인도 대통령실", "url": "https://presidentofindia.nic.in/shri-pranab-mukherjee/press_releases/president-complements-darjeeling-tea-association-having-upheld", "scope": "인도 최초 GI, 유럽 PGI 인정", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Darjeeling tea, India", "publisher": "FAO", "url": "https://www.fao.org/docrep/013/i1592e/i1592e03.pdf", "scope": "2004년 등록, 산지 획정, 보호 제도", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Darjeeling Flushes Guide", "publisher": "Byahut Tea Company", "url": "https://www.byahutgreentea.com/tea-knowledge/darjeeling-flushes/", "scope": "플러시 구분의 보조 확인", "confidence": "medium", "anchors": [{"section": "sensory", "para": 0}]}, {"title": "Darjeeling Muscatel Tea: What It Is and Who Named It", "publisher": "Teabox", "url": "https://www.teabox.com/blogs/tea-101/darjeeling-muscatel-tea", "scope": "머스캣 향 원인 논쟁", "confidence": "medium", "anchors": [{"section": "sensory", "para": 0}]}]}, "green-matcha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "말차의 기원을 한 나라와 한 연도로 확정하기 어렵습니다. 세레모니얼 등급이 공식 등급이 아니라는 설명은 상업 보조 출처에 기대고 있습니다.", "en": "Matcha's origin cannot be fixed to one country and year. The note that ceremonial grade is not official rests on a commercial secondary source."}, "sources": [{"title": "ISO 20715:2023 Tea — Classification of tea types", "publisher": "ISO", "url": "https://www.iso.org/standard/75419.html", "scope": "차 분류 표준의 존재와 적용 범위", "confidence": "high", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "ISO/TR 21380:2022 Matcha tea — Definition and characteristics", "publisher": "ISO", "url": "https://www.iso.org/standard/80777.html", "scope": "말차 정의, 재배·제조·분쇄, 제외 범위", "confidence": "high", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "宇治茶（うじちゃ）", "publisher": "일본 농림수산성", "url": "https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/uzitya.html", "scope": "차광 재배, 전차, 말차 제조, 우지차 역사", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "緑茶の表示基準", "publisher": "일본차업중앙회", "url": "https://www.nihon-cha.or.jp/pdf/hyoujikijyun.pdf", "scope": "말차 표시 정의", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Matcha Grades Explained", "publisher": "Meguri Group", "url": "https://meguri-group.co.jp/en/matcha/journal/grades/", "scope": "세레모니얼 등 등급이 공식 기준이 아니라는 보조 확인", "confidence": "medium", "anchors": [{"section": "buyingStorage", "para": 0}]}]}, "dark-shou": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "숙차의 정의와 1970년대 공정 체계화 설명은 전문 해설 보조 출처에 기대고 있어 표준 원문 근거 보강이 필요합니다. 유네스코 등재는 중국 전통 제다 기법 전반에 관한 것입니다.", "en": "The definition of ripe pu-erh and its 1970s process history rest on specialist secondary sources and need primary standard support. The UNESCO listing covers Chinese tea-making practices in general."}, "sources": [{"title": "GB/T 22111-2008 地理标志产品 普洱茶", "publisher": "全国标准信息公共服务平台", "url": "https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D77589D3A7E05397BE0A0AB82A", "scope": "현행 표준, 발행·시행·복심 기록", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "普洱熟茶", "publisher": "找找茶", "url": "https://zzctea.com/wiki/article/a65166-pu-er-shu-cha-4.html", "scope": "숙차 정의, 악퇴, 생차와의 차이", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "Pu-erh Tea History: Kunming 1973 and Guangdong’s Cold Water", "publisher": "Chinese Tea Guide", "url": "https://www.chineseteaguide.com/pu-erh-tea-history/", "scope": "1970년대 숙차 공정 체계화", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "white-silverneedle": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "산지별 향미 대조와 기원 연도는 확정되지 않았습니다.", "en": "Regional flavour contrasts and origin years are not established."}, "sources": [{"title": "White tea grades: Silver Needle, White Peony, Shoumei", "publisher": "theteatrade.com", "url": "https://theteatrade.com/en/guides/white-tea-grades/", "scope": "GB/T 22291-2017의 백호은침 정의(대백/수선 단일 싹, 특급·1급)", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "White tea · 白茶", "publisher": "cha.fyi", "url": "https://cha.fyi/teas/white-tea/", "scope": "위조·건조 공정", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "Agreement between the EU and the PRC on geographical indications (OJ L 408I)", "publisher": "EUR-Lex / 유럽연합", "url": "https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX:22020A1204(01)", "scope": "복정백차가 EU-중국 GI 협정 보호 대상임", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Chemical constituents analysis of white tea of different qualities and different storage times (Eur Food Res Technol 2016)", "publisher": "Springer", "url": "https://doi.org/10.1007/s00217-016-2706-0", "scope": "싹의 아미노산·카페인", "confidence": "high", "anchors": [{"section": "components", "para": 0}]}, {"title": "Aged White Tea: Does It Improve?", "publisher": "myteaexplorer.com", "url": "https://myteaexplorer.com/blog/aged-white-tea-does-it-improve", "scope": "보관 방법", "confidence": "medium", "anchors": [{"section": "buyingStorage", "para": 1}]}]}, "oolong-dahongpao": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "모수의 정확한 수령은 추정이며, 채엽 중단 연도는 2006년과 2007년으로 자료가 갈립니다.", "en": "The mother bushes' age is an estimate, and sources differ on whether picking stopped in 2006 or 2007."}, "sources": [{"title": "Agreement between the EU and the PRC on geographical indications (OJ L 408I)", "publisher": "EUR-Lex / 유럽연합", "url": "https://eur-lex.europa.eu/legal-content/EN/ALL/?uri=CELEX:22020A1204(01)", "scope": "무이산대홍포·무이암차가 협정 보호 대상임", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Oolong tea grades: Tieguanyin, Wuyi rock tea and more", "publisher": "theteatrade.com", "url": "https://theteatrade.com/en/guides/oolong-tea-grades/", "scope": "GB/T 18745-2006 구조, 두 보호 이름, 2006 개정에서 구역 구분 삭제", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Wǔyí yánchá", "publisher": "thetea.app", "url": "https://thetea.app/article/wuyi-yancha", "scope": "모수 보호와 채엽 중단", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Da Hong Pao", "publisher": "Edgepedia", "url": "https://www.edgepedia.org/da-hong-pao", "scope": "모수 6그루, 2005년 마지막 채엽, 2006년 5월부터 채엽 중단, 무형유산", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "oolong-beauty": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "동방미인 명명의 경위는 전승이 병존하며, 산화도 수치는 출처마다 다릅니다.", "en": "Naming accounts coexist as traditions, and oxidation figures differ by source."}, "sources": [{"title": "東方美人茶 (茶葉主題館)", "publisher": "대만 농업부 차및음료작물개량장 (kmweb.moa.gov.tw)", "url": "https://kmweb.moa.gov.tw/subject/subject.php?id=43241&print=Y", "scope": "별칭, 청심대모, 착엽, 중위조·중교반·회윤, 주요 생산지 목록", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}, {"section": "processDrink", "para": 0}]}, {"title": "臺灣特色茶風味輪簡介", "publisher": "대만 농업부 (kmweb.moa.gov.tw)", "url": "https://kmweb.moa.gov.tw/redirect_files.php?theme=knowledgebase&id=663197", "scope": "동방미인 풍미륜, 생산지, 향 표현", "confidence": "high", "anchors": [{"section": "sensory", "para": 0}]}, {"title": "Chemical Profiling and Gene Expression Profiling during the Manufacturing Process of Taiwan Oolong Tea “Oriental Beauty” (Biosci Biotechnol Biochem 2007)", "publisher": "일본농예화학회지 (초록 경유)", "url": "https://www.bohrium.com/en/paper-details/other/811983501740998656-4553", "scope": "착엽 잎의 휘발성 성분 증가, 청심대모 시료", "confidence": "high", "anchors": [{"section": "components", "para": 0}]}, {"title": "Tracing aroma characteristics changes during processing of Oriental Beauty (ICOS proceedings)", "publisher": "o-cha.net (국제차학술회의)", "url": "https://www.o-cha.net/english/conference2/pdf/2004/files/PROC/Pr-P-16.pdf", "scope": "Jacobiasca formosana, 고산화, 향 성분 변화", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}, {"title": "Studies on aroma formation mechanisms during tea manufacturing (ICOS 2010)", "publisher": "o-cha.net", "url": "https://www.o-cha.net/english/conference2/pdf/2010/files/PROC/pr-s-08.pdf", "scope": "호트리에놀 등 착엽 잎 성분", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}, {"title": "What Is Oriental Beauty Tea?", "publisher": "howtotea.me", "url": "https://howtotea.me/teas/oolong/dong-fang-mei-ren", "scope": "명명 전승의 이설", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "blend-earlgrey": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "이름의 유래는 확정되지 않았으며, 보호원산지명칭 베르가못 오일이 모든 얼 그레이에 쓰이는 것은 아닙니다.", "en": "The name's origin is not established, and PDO bergamot oil is not used in every Earl Grey."}, "sources": [{"title": "The results of the OED Appeal on Earl Grey tea", "publisher": "Oxford English Dictionary (oed.com)", "url": "https://www.oed.com/discover/earl-grey/?tl=true", "scope": "1884년 최초 광고 기록, 1867년 Grey Mixture, 대안 가설", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Bergamotto di Reggio Calabria – Olio essenziale", "publisher": "영국 환경식품농무부 (gov.uk)", "url": "https://www.gov.uk/protected-food-drink-names/bergamotto-di-reggio-calabria-olio-essenziale", "scope": "PDO 등록, EU 원등록일 2001-03-16, 정유 범주", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Earl Grey tea", "publisher": "Wikipedia (en)", "url": "https://en.wikipedia.org/wiki/Earl_Grey_tea", "scope": "전승 이설의 개관", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "Tea Oxidation Levels Across All Styles", "publisher": "teatrade.co.uk", "url": "https://teatrade.co.uk/learning/oxidation-levels-across-all-styles-0100", "scope": "산화도 %에 ISO 정의가 없고 관행 표기라는 지적", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "herb-rooibos": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "원주민 지식의 귀속은 논쟁 중이며, 성분의 존재를 건강 효능으로 단정하지 않습니다.", "en": "Attribution of Indigenous knowledge is disputed, and constituent presence is not stated as a health effect."}, "sources": [{"title": "Commission Implementing Regulation (EU) 2021/865 — ‘Rooibos’/‘Red Bush’ (PDO)", "publisher": "EUR-Lex / 유럽연합", "url": "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32021R0865", "scope": "PDO 등록과 생산 지역", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "MEC Ivan Meyer welcomes EC designation ‘Rooibos’/‘Red Bush’", "publisher": "남아프리카공화국 정부 (gov.za)", "url": "https://www.gov.za/news/mec-ivan-meyer-welcomes-european-commission-designation-%E2%80%98rooibos%E2%80%99%E2%80%99red-bush%E2%80%99-protected-product", "scope": "PDO 등록, 지정 지역 원료만 명칭 사용 가능", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Global lessons from South Africa’s rooibos compensation agreement", "publisher": "Nature", "url": "https://www.nature.com/articles/d41586-019-03488-2", "scope": "2019년 이익공유 합의, 1.5% 분배, 지식 귀속 논쟁", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-biluochun": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "GB/T 18957-2008 원문은 직접 열람하지 못했습니다. 표준번호·보호구역은 2차 출처 경유입니다. 곡우 이후 채엽 금지 등 세부 규격은 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Biluochun Green Tea: Dongting Origin, Grades, and Brewing", "publisher": "Tea with Mind", "url": "https://teawithmind.com/varieties/biluochun/", "scope": "동정 벽라춘은 소주 동정산 동산·서산(금정진) 보호구역 차입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Dòngtíng bìluóchūn", "publisher": "thetea.app", "url": "https://thetea.app/article/dongting-biluochun", "scope": "동정 벽라춘은 GB/T 18957-2008 지리표지 표준과 5등급 체계를 따릅니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-gyokuro": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "일본차업중앙회 표시기준 원문 PDF는 직접 확인하지 못했습니다. 생산량 비중은 연도별 통계 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Gyokuro", "publisher": "Wikipedia (en)", "url": "https://en.wikipedia.org/wiki/Gyokuro", "scope": "교쿠로는 첫물 싹이 자라기 시작할 때부터 약 20일간 거의 완전히 차광한 잎을 센차 방식으로 만든 차입니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "What Is Gyokuro? Shade-Grown Japanese Tea", "publisher": "howtotea.me", "url": "https://howtotea.me/teas/green/gyokuro", "scope": "교쿠로 주요 산지는 후쿠오카 야메, 교토 우지, 미에 등입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-sencha": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "후손 기업 공식 페이지이므로 이해관계가 있습니다. 교토부 원출처 대조가 필요합니다. 소비 비중 60% 주장은 이 출처로 확인되지 않았습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "What is the surprising thing actually created by the ancestor of Nagatanien!?", "publisher": "Nagatanien (공식)", "url": "https://note.nagatanien.co.jp/n/nb57e7f476df7?hl=en&gs=ccb68d82245cf12afc2fe625443aa476", "scope": "나가타니 소엔이 1738년 우지 제법 청제 센차를 완성했다는 기록이 전해집니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Who Invented Sencha? A Short History of Sencha", "publisher": "EdoMatcha", "url": "https://edomatcha.com.au/blogs/journal/who-invented-sencha-a-short-history", "scope": "증청 후 비비며 건조하는 제법", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "white-peony": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표준 원문은 직접 열람하지 못해 등급 정의는 2차 출처 경유입니다. 목단왕은 시장 별칭이며 공식 등급이 아닙니다.", "en": "The standard text was not read directly, so grade definitions come via secondary sources. Mudanwang is a market name, not an official grade."}, "sources": [{"title": "White tea grades: Silver Needle, White Peony, Shoumei", "publisher": "theteatrade.com", "url": "https://theteatrade.com/en/guides/white-tea-grades/", "scope": "백목단은 GB/T 22291-2017에서 대백·수선 품종의 한 싹 한두 잎으로 정의되며 특급·1·2·3급으로 나뉩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "White Tea Grades", "publisher": "whitetea.biz", "url": "https://whitetea.biz/grades", "scope": "백목단 채엽 기준은 한 싹에 한두 잎입니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "oolong-dongding": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "산화도 수치는 출처마다 15~30%로 갈립니다. 녹곡향지 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Dong Ding oolong", "publisher": "cha.fyi", "url": "https://cha.fyi/teas/dong-ding-oolong/", "scope": "동정 우롱은 난터우 녹곡의 청심오룡 중심이며 이름은 녹곡 밖으로 확산됐습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "What Is Dong Ding Oolong?", "publisher": "howtotea.me", "url": "https://howtotea.me/teas/oolong/dong-ding", "scope": "1855년 임봉지 묘목 36주 이야기는 전승이며 확정 기록으로 보기 어렵습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "oolong-alishan": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "주루차를 아리산 전체와 동일시하면 안 됩니다. 법정 GI가 아니며 대만 차업개량장 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Ālǐshān zhū lù chá", "publisher": "thetea.app", "url": "https://thetea.app/article/alishan-zhu-lu-cha", "scope": "아리산 주루차는 1987년 석탁 산지의 공동 브랜드명으로 정해졌습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "Alishan Tea: The Complete Guide to Taiwan's High Mountain Oolong", "publisher": "teadelight.net", "url": "https://teadelight.net/tea-types/oolong-tea/alishan/", "scope": "고산 우롱은 해발 1,000m 이상 산지 차를 가리키는 관습적 범주입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "oolong-dancong": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "보호구역 경계는 제도마다 다르게 기술됩니다. 현대 상업 생산은 한 그루씩이 아니라 무성번식 계통 블록이 중심입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Phoenix Dancong", "publisher": "cha.fyi", "url": "https://cha.fyi/teas/fenghuang-dancong/", "scope": "봉황단총은 조주 보호구역에서 봉황수선 선발 계통으로 만드는 우롱으로 DB4451/T 1-2021과 GB/T 30357.6-2017이 관련 표준입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Regional styles", "publisher": "cha.fyi", "url": "https://cha.fyi/learn/south-china-taiwan-and-hong-kong/", "scope": "봉황단총 향형은 전통 10대 향형으로 정리됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "black-assam": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록증 일자는 신청별로 2008-12-02와 2008-12-08이 함께 보입니다. 해외 시장에서의 보호 범위는 나라마다 다릅니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Geographical Indications Application Details 118", "publisher": "Intellectual Property India", "url": "https://search.ipindia.gov.in/GIRPublicSearch/Application/Details/118", "scope": "Assam (Orthodox)는 인도 지리표시 신청 115·118호로 2008년 12월 등록됐습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "What the Name on an Assam Orthodox Tin Guarantees", "publisher": "assam.biz", "url": "http://assam.biz/assam-orthodox-gi-tag", "scope": "지리표시 이름은 오서독스 아삼에 한정되며 CTC는 그 이름에 들지 않습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "black-keemun": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "여간신·호원룡 중 선후는 확정하지 못했습니다. 현행 협회 표준의 기문현 한정 여부와 구분해야 합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Keemun (Qimen) Black Tea", "publisher": "howtotea.me", "url": "https://howtotea.me/teas/black/qimen", "scope": "기문 홍차는 1875년 무렵 복건 제법을 들여와 시작됐고 창제자 설이 갈립니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Qǐ Mèn Hóng Chá", "publisher": "tea.community", "url": "https://tea.community/en-US/products/qimen-hongcha", "scope": "전통 기홍 산구는 기문현과 인근 동지·석대·이현·귀지·부량까지 넓게 잡히기도 합니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "black-lapsang": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "EU 규격의 산지 범위는 이보다 넓습니다. eAmbrosia 원등록 페이지는 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Chinese black tea grades: Keemun, Dianhong and Lapsang", "publisher": "theteatrade.com", "url": "https://theteatrade.com/en/guides/chinese-black-tea-grades/", "scope": "정산소종은 GB/T 13738.3-2012에서 동목촌·무이산 자연보호구역 원료와 전통 제법으로 정의됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Lapsang Souchong: what it is and how it tastes", "publisher": "towardia.org", "url": "https://towardia.org/en/lapsang-souchong/", "scope": "정산소종은 2021년 발효한 EU-중국 GI 협정으로 EU에서도 보호되며 무연형도 보호 이름에 포함됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "dark-sheng": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "GB/T 22111-2008 원문은 직접 열람하지 못했습니다. 시장에서 생차 산차로 파는 제품 표기와 구분해야 합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Pu-erh tea grades: raw, ripe, loose and pressed", "publisher": "theteatrade.com", "url": "https://theteatrade.com/en/guides/pu-erh-tea-grades/", "scope": "보이차 지리표지 구역은 운남 11개 시·주 75개 현에 걸칩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Pu’er tea explained: raw, ripe, ageing and brewing", "publisher": "realitea.eu", "url": "https://realitea.eu/puer-tea/", "scope": "표준상 보이 생차는 압착형이며, 압착 전 산차는 쇄청모차입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "dark-fuzhuan": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "학명은 Aspergillus cristatus로도 표기됩니다. 징양 생산 지속 여부는 출처마다 다릅니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Fu Brick Tea: Golden Flowers, Hunan vs Shaanxi", "publisher": "chineseteaguide.com", "url": "https://www.chineseteaguide.com/fu-brick-tea/", "scope": "복전차 금화는 관돌산낭균 군락이며 GB/T 9833.3-2013이 품질 지표로 삼습니다.", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}, {"title": "Fú zhuān chá", "publisher": "puerh.app", "url": "https://puerh.app/article/fu-zhuan-cha", "scope": "안화 복전차는 1953년 첫 성공 생산, 1958년 생산 이전으로 정리됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "blend-masala": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "카다 전통과의 직접 계승은 확정되지 않았습니다. 상업 출처이므로 학술 원출처 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Masala Chai and Indian Tea Culture", "publisher": "howtotea.me", "url": "https://howtotea.me/traditions/south-and-southeast-asia/south-asia", "scope": "현대 마살라 차이는 1903년 차 보급 제도와 1930년대 국내 시장 확대, 거리 상인의 변형 속에서 형성됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "The Story of Chai · Kadha to Masala Chai", "publisher": "Better Chai", "url": "https://betterchai.org/story.html", "scope": "향신료 달인 물 전통이 마살라 차이의 직접 기원이라는 주장은 전승 층위로 구분해야 합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "blend-moroccan-mint": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "지역·가정마다 재료와 비율이 다릅니다. 1856년 무역 조약 이후 확산 설명이 기록에 더 가깝습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Maghrebi mint tea", "publisher": "Edgepedia", "url": "https://www.edgepedia.org/maghrebi-mint-tea", "scope": "마그레브 민트차는 중국 화약차 녹차, 신선한 스피어민트, 설탕으로 만듭니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "What Marrakesh Drinks: Mint Tea and More", "publisher": "cocktailsabc.com", "url": "https://cocktailsabc.com/blog/what-marrakesh-drinks", "scope": "크림전쟁 때 영국 상인이 화약차를 모로코에 풀었다는 이야기는 동시대 출처로 확인되지 않았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "herb-chamomile": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "EMA 모노그래프 원문은 직접 열람하지 못했습니다. 효능은 전통 사용 층위이며 단정하면 안 됩니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Chamomile", "publisher": "Teagachad", "url": "https://teagachad.com/teas/chamomile/", "scope": "캐모마일차는 주로 독일 캐모마일 Matricaria chamomilla의 말린 꽃송이를 우려 마시는 음료입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Chamomile tea: benefits, how to make it, safety (EMA)", "publisher": "firmusmedicus.com", "url": "https://firmusmedicus.com/guides/herbs/chamomile", "scope": "국화과 알레르기가 있는 사람은 캐모마일 사용에 주의해야 합니다.", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}]}, "herb-peppermint": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "중국 박하 Mentha haplocalyx와 구분해야 합니다. EMA 평가보고서 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Peppermint tea and oil: how to use them", "publisher": "christiane.co", "url": "https://www.christiane.co/en/encyclopedia/peppermint", "scope": "페퍼민트는 워터민트와 스피어민트의 교잡종 Mentha × piperita입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Peppermint: Tea Library", "publisher": "Tea Life", "url": "https://www.tealife.co.nz/pages/tea-library-peppermint", "scope": "멘톨은 TRPM8 수용체를 자극해 실제 온도 하강 없이 서늘하게 느껴지게 합니다.", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}]}, "green-boseong": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록일은 2002-01-25로 전하는 자료가 있습니다. 당시 보도 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "지리적표시제란?", "publisher": "보성군청", "url": "https://tour.boseong.go.kr/tea/boseong_greentea/quality_guarantee/geographical_Indication", "scope": "보성녹차는 2002년 1월 우리나라 지리적표시 제1호로 등록됐습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "보성녹차 지리적표시 제1호 등록", "publisher": "중앙일보", "url": "https://www.joongang.co.kr/article/4217703", "scope": "보성녹차 지리적표시 등록은 2002년 1월 25일입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-jeju": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "기업 브랜드 역사와 제주 전체 산지 역사를 구분해야 합니다. 아모레퍼시픽 공식 연표 원문 대조가 막힌 항목입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "제주 흙·물·빛·바람·안개 머금은 햇차 나왔어요", "publisher": "한국경제", "url": "https://www.hankyung.com/amp/2019051419741", "scope": "제주 차 재배는 1979년 도순 지역 황무지 개간에서 시작됐다고 전합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "[메가히트 상품 탄생 스토리] 오설록", "publisher": "메트로서울", "url": "https://www.metroseoul.co.kr/article/20250507500172", "scope": "서광·돌송이·한남 차밭 조성 연도는 출처마다 다르게 전합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "yellow-junshan": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "면적은 0.96과 0.97㎢ 표기가 함께 있습니다. GB/T 21726-2018은 황차 일반 표준입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Jun Shan Yin Zhen (Junshan Silver Needle)", "publisher": "howtotea.me", "url": "https://howtotea.me/teas/yellow/jun-shan-yin-zhen", "scope": "군산은 동정호의 약 0.96㎢ 섬이며 싹만으로 군산은침을 만듭니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Junshan Yinzhen: How Yellow Tea Is Sealed Yellow", "publisher": "Camellia Tea Knowledge Base", "url": "https://chashixinzhi.cn/en/04-processing/junshan-yinzhen/", "scope": "군산은침은 종이에 싸서 두 차례 민황합니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-gaba": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "1987년 논문 원문 전문은 직접 열람하지 못했습니다. 동물 실험 결과를 사람 효능으로 확장하면 안 됩니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Conversion of Glutamic Acid to γ-Aminobutyric Acid in Tea Leaves under Anaerobic Conditions", "publisher": "Agricultural and Biological Chemistry (초록 경유)", "url": "https://www.bohrium.com/en/paper-details/conversion-of-glutamic-acid-to-aminobutyric-acid-in-tea-leaves-under-anaerobic-conditions/811648063385894913-25472", "scope": "혐기 조건에서 글루탐산이 가바로 전환됩니다.", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}, {"title": "Anaerobically Treated Tea and Its Hypotensive Effects", "publisher": "JIRCAS JARQ", "url": "https://www.jircas.go.jp/sites/default/files/publication/jarq/24-2-105-110_0.pdf", "scope": "가바론차는 혐기 처리로 가바를 늘린 차로 1990년 학술 리뷰에서 정리됐습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-jietan-green": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 직접 열람하지 못했습니다. 보호 명칭은 '갈탄녹차'가 아니라 '갈탄차'입니다. 1973년 차밭 복원 개시 주장은 이 출처로 확인되지 않았습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "碣滩茶", "publisher": "国际品牌之窗", "url": "https://ibw.ccen.tv/techan/2023/03/20/1538.html", "scope": "갈탄차는 2011년 3월 28일 국가질검총국 공고 2011년 제38호로 지리표지 제품 보호를 받았고 보호 범위는 원릉현 현행 행정구역입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "乡村振兴中的产业发展与文化传承", "publisher": "乡村发现网", "url": "https://www.zgxcfx.com/sannonglunjian/122588.html", "scope": "1972년 다나카 가쿠에이가 저우언라이에게 갈탄차를 칭찬해 '중일 우호의 차'로 불렸다고 전합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-jiangshan-lvmudan": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "1982년 순위는 자료마다 '2위'와 '전국 10대 명차'로 갈립니다. 상업 출처의 공고 독해이며 국가지식산권국 원문 대조가 필요합니다. 2021년 등록설도 있습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "提升江山茶产业发展的思考", "publisher": "期刊之家 (학술지 전재)", "url": "http://www.qikanzj.com/tuijianlunwen/3485.html", "scope": "강산록모단은 1980년 봄 보안향 화룡계 일대에서 복원 시제에 성공해 이름을 얻었고 1982년 전국 명차 품평에서 인정받았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Jiangshan 江山", "publisher": "Meridian Chá", "url": "https://meridiancha.com/atlas/jiangshan", "scope": "2004년 제59호 공고는 원산지 표기 신청 심사와 이의제기 공고이며, 농산물 지리표지 등록은 2018년으로 전하는 자료가 있어 2004년 지리표지 제품 단정은 재확인이 필요합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-kaihua-longding": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "학술지 논문 경유이며 상표·지리표지 등록 원문은 확인하지 못했습니다. 2003년 지리표지 승인 주장은 이 출처와 별도 자료가 갈려 원문 확인이 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "开化茶文化农旅项目的开发与思考", "publisher": "浙江农业科学 (zjnykx.cn)", "url": "https://www.zjnykx.cn/CN/PDF/10.16178/j.issn.0528-9017.20220710", "scope": "개화용정은 1979년 이름을 정했고 1985년 전국 명차, 2004년 절강 십대 명차 총점 1위로 뽑혔습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Kāihuà lóng dǐng", "publisher": "thetea.app", "url": "https://thetea.app/article/kaihua-long-ding", "scope": "개화용정의 품질 기준은 마른잎·수색·엽저가 푸른 삼록이며 싹 끝이 서는 외형이 특징입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-jingshan": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "대학 브랜드 페이지 경유이며 상표 등록 원부는 확인하지 못했습니다. 유네스코 등재 주체는 다연 단독이 아니라 전통 제다 기예 전체입니다. 2014년 지리표지 제품·2019년 농산물 지리표지도 함께 전합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "良渚文化，径山禅茶", "publisher": "浙江大学品牌网", "url": "http://www.brand.zju.edu.cn/2012/0222/c57340a2294341/page.htm", "scope": "경산차는 2003년 2월 14일 원산지 증명상표 등록이 핵준됐습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "径山茶详细介绍", "publisher": "特色谷", "url": "https://www.tesegu.com/techan/2084.html", "scope": "경산 다연은 2011년 국가급 무형유산에 올랐고 2022년에는 경산 다연을 포함한 '중국 전통 제다 기예와 관련 습속'이 유네스코 인류무형유산 대표목록에 등재됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-jingting-lvxue": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "선성 시장감독관리국 자료를 인용한 2차 출처 경유입니다. 2010년 안휘성 무형유산 등재와 2025년 지리표지 제품 인정은 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Jìngtíng lǜ xuě", "publisher": "thetea.app", "url": "https://thetea.app/zh-cn/article/jingting-lu-xue", "scope": "경정록설은 청말에 끊겼다가 1972년 경정산 차장이 복원을 시작해 1978년 되살렸고 1976년 곽말약이 글씨를 썼습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Jingting Lüxue", "publisher": "cha.fyi", "url": "https://cha.fyi/teas/jingting-lvxue/", "scope": "경정록설은 홍청 녹차로 살청·성형·홍건으로 만들며 현대 제품은 1972~1978년 복원 연구의 산물입니다.", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}]}, "green-jingxian-lanxiang": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 전재본으로 확인했습니다. 보호 요구 전문은 별도 첨부입니다. 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "国家知识产权局公告第632号 (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/pinpai/gonggao/530-pdf.html", "scope": "경현난향차 보호 범위는 경현 아홉 향진 마흔여섯 개 행정촌이며 2025년 국가지식산권국 공고 제632호로 지리표지 제품으로 인정됐습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "泾县兰香茶", "publisher": "试茶么", "url": "https://m.milulu.com.cn/techan/13516.html", "scope": "경현난향차는 안휘 지방표준 DB34/T 1842를 따르고 2018년 9월 5일 농산물 지리표지 등록 보호가 승인됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-gaoqiao-yinfeng": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "연구소 공식 연표 원문은 확인하지 못했습니다. 공정 단계 수는 자료마다 여덟 단계와 열 단계로 갈립니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "高桥银峰的制作工艺是怎样的？", "publisher": "汉同文 (민속 문헌 전재)", "url": "https://m.hantongwen.com/info/minsu/20161031/PWPWILTBXVXV.shtml", "scope": "고교은봉은 호남성 차업연구소가 1959년 건국 10주년 헌례로 개발한 신창 명차입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Gāoqiáo yín fēng", "publisher": "thetea.app", "url": "https://thetea.app/article/gaoqiao-yin-feng", "scope": "제호는 덖음 중 잎 표면에 생긴 얇은 막을 깨뜨려 솜털이 드러나 서게 하는 공정입니다.", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}]}, "green-guzhang-maojian": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "정부 포털의 지역 홍보 서술이며 수상 원기록은 확인하지 못했습니다. 상업 출처이며 지리표지 보호 요구 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "茶文化之：古丈毛尖", "publisher": "湖南省人民政府门户网站", "url": "https://www.hunan.gov.cn/hnszf/jxxx/hxwh/cwd/201711/t20171111_4685392.html?hl=ko-KR", "scope": "고장모첨은 1929년 프랑스 국제박람회에서 국제명차상을, 1957년 라이프치히 국제박람회에서 금상을 받았고 2007년 국가 지리표지 보호 제품으로 신고됐습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "古丈毛尖简介", "publisher": "榜中榜", "url": "https://www.bang.cn/article/53116.html", "scope": "고장모첨 제다는 세 번 덖고 두 번 유념한 뒤 조형·제호·수과로 마무리합니다.", "confidence": "medium", "anchors": [{"section": "components", "para": 0}]}]}, "green-guzhu-zisun": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "신당서 등 원사료 직접 대조는 하지 못했습니다. 복원 개시 연도는 1978년과 1979년으로 갈립니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Guzhu Zisun", "publisher": "cha.fyi", "url": "https://cha.fyi/teas/guzhu-zisun/", "scope": "당 대종 연간인 770년 고저에 공차원이 설치돼 호주와 장주 자사가 제작을 감독했다고 전합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "中国品茶地图·顾渚紫笋", "publisher": "金玉米", "url": "https://www.goldcorn.cn/meishi_1001/38973.html", "scope": "오늘의 고저자순은 1970년대 후반 복원 생산이 시작된 산차이며 당대의 증제 병차와 형태가 다릅니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-gougunao": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "박람회 수상 원기록과 승인 공고 원문은 직접 열람하지 못했습니다. 보호 범위는 길안시 정부 회신 경유 2차 서술입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "狗牯脑茶", "publisher": "试茶么", "url": "https://m.milulu.com.cn/techan/13967.html", "scope": "구고뇌차는 1915년 샌프란시스코 파나마태평양 국제박람회에서 금상을 받았고 2004년 1월 29일 원산지역 제품 보호가 승인됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Gǒugǔnǎo chá", "publisher": "thetea.app", "url": "https://thetea.app/zh-cn/article/gougunao-cha", "scope": "구고뇌차 보호 범위는 수천현 현행 행정구역이며 핵심 산지는 탕후진 구고뇌산입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-jiuhua-focha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 사본으로 확인했습니다. 적용 범위는 지주시 경내 생산품입니다. 상표 등록 원부는 확인하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB34/T 365—2015 九华佛茶", "publisher": "安徽省地方标准 (표준문서 사본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_2FF0588B58CB818220250628.pdf", "scope": "구화불차는 안휘 지방표준 DB34/T 365-2015에서 편직형과 조형으로 나뉘고 특급·일급·이급으로 등급이 갈립니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "池州市地理标志农产品商标品牌之九华佛茶", "publisher": "池州知识产权网", "url": "http://chizhou.ah01.cn/hangye/908.html", "scope": "'구화불차' 증명상표는 2003년 출원해 2011년 6월 28일 등록 공고됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-quxiang-simian": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "농업부 공고 원문은 직접 열람하지 못했습니다. 2025년 국가지식산권국 공고 제640호 보호 요구를 인용한 2차 정리입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "屈乡丝绵茶", "publisher": "试茶么", "url": "https://m.milulu.com.cn/techan/15054.html", "scope": "굴향사면차는 2012년 8월 3일 농산물 지리표지 등록 보호가 승인됐고 보호 범위는 자귀현 열한 개 진·향입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "屈乡丝绵茶档案", "publisher": "茶序", "url": "https://teaenc.com/tea/tea_gi_b3dee2943d/", "scope": "굴향사면차 원료는 구완계 채가파 사면차 기지의 모수를 영양 번식한 계통이 중심입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-guiding-xueya": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "비문 원문 대조는 하지 못했습니다. 글자는 流芳이 아니라 留芳입니다. 2차 출처 단독 주장이며 2024년 지리표지 제품 주장도 원문 확인이 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "贵州十大古茶树之乡", "publisher": "多彩贵州网", "url": "http://news.gog.cn/system/2014/08/22/013754631_01.shtml", "scope": "1790년 운무산 조왕촌에 '만고유방(萬古留芳)' 공차비가 세워져 공차 정량과 농가 부담 경감 규정을 새겼습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Guìdìng xuě yá", "publisher": "thetea.app", "url": "https://thetea.app/article/guiding-xue-ya", "scope": "'귀정설아'라는 이름은 1982년 새 제품에 붙은 현대 명칭으로 전하며 운무공차 계열의 상위 등급입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-guiding-yunwu": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "비문 전문 대조는 하지 못했습니다. 표준과 등록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "贵州十大古茶树之乡", "publisher": "多彩贵州网", "url": "http://news.gog.cn/system/2014/08/22/013754631_01.shtml", "scope": "1790년 공차비는 공차 정량을 정하고 추가 파견을 멈추며 은 420냥을 출연해 공차를 사들이게 한 행정 기록입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Yúnwù gòngchá", "publisher": "thetea.app", "url": "https://thetea.app/zh-tw/article/yunwu-gongcha", "scope": "운무산 주봉 해발은 1,583.6미터이며 귀정 운무공차는 지방표준 DB52/T 547-2008과 2010년 농산물 지리표지로 관리된다고 전합니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-jintan-queshe": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "승인 공고 원문은 직접 열람하지 못했습니다. 개발 착수와 정명의 선후는 자료마다 다르게 서술됩니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "金坛雀舌茶", "publisher": "蜘蛛旅游", "url": "https://zhizhuyule.com/10145.html", "scope": "금단작설차는 2012년 12월 26일 지리표지 제품 보호가 승인됐고 산지 범위는 설포·지전·주림·직계 네 개 진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Jīntán què shé", "publisher": "thetea.app", "url": "https://thetea.app/article/jintan-que-she", "scope": "금단작설은 1982년 현명과 잎 모양으로 정명됐고 1985년 기술 감정, 1986년 상업부 전국 명차 칭호를 받았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-jinshan-cuiya": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "신문 보도 경유이며 개발 착수는 1981년과 1982년으로 갈립니다. 등록 원문과 보호 범위 세부 행정구역은 직접 대조하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "镇江金山翠芽缘何成为获奖大户", "publisher": "新华日报", "url": "https://xh.xhby.net/pc/con/202109/28/content_976507.html", "scope": "금산취아는 1983년 시제품을 안휘농학원에 보내 진연 교수의 심평을 받으며 이름을 얻었고 1985년 기술 감정과 전국 명차 칭호를 받았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Jīnshān cuìyá", "publisher": "thetea.app", "url": "https://thetea.app/article/jinshan-cuiya", "scope": "금산취아는 2009년 농산물 지리표지 인정을, 2015년 지리표지 증명상표 등록 승인을 받았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-lanxi-maofeng": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "농업부 공고 원문은 직접 열람하지 못했습니다. 난계 농업 기록의 1973년 농민 창제설과 갈립니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "兰溪毛峰", "publisher": "试茶么", "url": "https://m.milulu.com.cn/tea/3730.html", "scope": "난계모봉은 2017년 12월 22일 농산물 지리표지 등록 보호가 승인됐고 보호 범위는 열여섯 개 향진·가도 330개 행정촌입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}, {"title": "Lánxī máofēng", "publisher": "thetea.app", "url": "https://thetea.app/article/lanxi-maofeng", "scope": "1972년 운무모봉 제작과 선물용 차 이야기는 지역 연구자 글을 옮긴 보도에 기대며 실제 전달 여부는 확인되지 않았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-yuhua": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 원문은 직접 열람하지 못했습니다. 창제 경위의 세부 일화는 2차 서술 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "雨花茶", "publisher": "维基百科 (zh)", "url": "https://zh.wikipedia.org/wiki/%E9%9B%A8%E8%8A%B1%E8%8C%B6", "scope": "남경우화차는 GB/T 20605-2006 지리표지 제품 표준으로 중산릉원·우화대 열사릉원과 강녕·율수·고순·포구·육합·우화대·서하 구역 생산품으로 한정됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}, {"title": "Nánjīng yǔhuā chá", "publisher": "thetea.app", "url": "https://thetea.app/article/nanjing-yuhua-cha", "scope": "남경우화차는 1958년 창제 위원회가 조직돼 1959년 4월 20일 첫 차를 만들었고 같은 해 전국 명차로 뽑혔습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-nanyue-yunwu": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "단체표준 사본으로 확인했습니다. 지리표지 증명상표 등록 연도는 확인하지 못했습니다. 공정별 명칭은 등급마다 다르므로 상세 제다 한 줄로 합치면 안 됩니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "T/HNTI 026—2020 南岳云雾茶 绿茶", "publisher": "湖南省茶叶学会 (단체표준 사본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_7784DE9CE7C7E77720250712.pdf", "scope": "남악운무차는 단체표준 T/HNTI 026-2020에서 은침·모첨·운무녹차로 나뉩니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "T/HNTI 025—2020 南岳云雾茶 绿茶加工技术规程", "publisher": "湖南省茶叶学会 (단체표준 사본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_399B10A8845924C220250712.pdf", "scope": "은침 원료는 단아, 모첨은 일아일엽에서 일아이엽, 운무녹차는 일아삼엽과 같은 연함의 대엽을 주로 씁니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-ningqiang-queshe": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "상업 출처이며 특需용 차 지정 원기록은 확인하지 못했습니다. 1993년 연제설과 갈려 창제·심사 연도를 나눠 써야 합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "宁强雀舌", "publisher": "榜中榜", "url": "https://www.bang.cn/article/1222792.html", "scope": "녕강작설은 1996년 국가 특需용 차에 들었고 2002년 섬서에서 처음으로 유기차 인증을 받았으며 2007년 한중선호로 브랜드가 통합됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Níngqiáng Què Shé", "publisher": "thetea.app", "url": "https://thetea.app/article/ningqiang-que-she", "scope": "현대 녕강작설은 1992년 창제돼 1993년 농업부 전문가 심사를 통과했다고 전합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-laoshan": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "표준 GB/T 26530-2011 원문은 직접 열람하지 못했습니다. 현재 본문은 1957년 시험 단계를 생략합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "崂山绿茶", "publisher": "青岛市史志办公室 (청도시 지방지)", "url": "http://qdsq.qingdao.gov.cn/szfzg/qdyx/ssqd_86/wc_86/202204/t20220414_5500957.shtml", "scope": "노산 녹차 보호구역은 청도 노산구 왕가장·사자구·중한·북택 4개 가도이며 2006년 지리표지 보호제품으로 승인됐습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "崂山绿茶", "publisher": "青岛市史志办公室 (청도시 지방지)", "url": "http://qdsq.qingdao.gov.cn/szfzg/qdyx/ssqd_86/wc_86/202204/t20220414_5500957.shtml", "scope": "1957년 이식 시험 뒤 1959년 남방 차나무 정착이 성공했고 잎이 두껍고 완두향이 나며 맛이 진하고 내포성이 좋다는 특징이 굳어졌습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-lvyangchun": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "농업부 공고 원문은 직접 열람하지 못했습니다. 논문은 1991년, 지역 자료는 1990년으로 적습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "仪征绿杨春茶", "publisher": "试茶么 (지리표지 등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/13225.html", "scope": "의징 녹양춘은 2011년 11월 22일 농산물 지리표지로 등록됐고 보호 범위는 의징시 9개 향진과 1개 판사처입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "不同茶树品种绿杨春茶的适制性评价及其抗氧化活性研究", "publisher": "中国茶叶 (학술지)", "url": "https://www.casb.org.cn/CN/abstract/article/1000-6850/30657", "scope": "녹양춘은 1988년 무렵 개발이 시작되어 1990~1991년 납산에서 창제된 현대 명차입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-leishan-yinqiu": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "표준 PDF 본문을 검색 결과로 확인했습니다. 현재 본문은 허용 오차와 해발 범위를 생략합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB52/T 713-2025 地理标志产品质量要求 雷山银球茶", "publisher": "贵州省市场监督管理局 (지방표준)", "url": "https://dbba.sacinfo.org.cn/portal/download/99dae94cf35b839137dcd26f451d3484acf28d61e10593f816dad9feeefed5f2", "scope": "뇌산은구차 보호 범위는 뇌산현 단강·망풍·낭덕·대당·서강·영락·달지·방상 8개 향진이며 2014년 제96호 공고로 승인됐습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "DB52/T 713-2025 地理标志产品质量要求 雷山银球茶", "publisher": "贵州省市场监督管理局 (지방표준)", "url": "https://dbba.sacinfo.org.cn/portal/download/99dae94cf35b839137dcd26f451d3484acf28d61e10593f816dad9feeefed5f2", "scope": "공 지름은 18~20mm, 무게는 2.5±0.2g이며 해발 1,000~1,500m 황양토 조건이 규정됩니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-tamaryokucha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "특허청 등록 원문은 직접 열람하지 못했습니다. 상업 출처이므로 보조 근거로만 씁니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "嬉野茶", "publisher": "Wikipedia (ja)", "url": "http://ja.wikipedia.org/wiki/嬉野茶", "scope": "우레시노차는 사가·나가사키 원료 100% 사용으로 2002년 규정됐고 2008년 지역단체상표로 등록됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "嬉野茶のはじまり", "publisher": "京都 三条 ちきりや (상업)", "url": "https://kyo-chikiriya.com/blog/tea_about/ureshino/", "scope": "다마료쿠차는 정형 공정을 거치지 않아 잎이 둥글게 말리며 구리차의 옛 이름과 1932년 개명이 전해집니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-dali-gantong": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "고전 원문과 공식 산지 자료를 직접 확인하지 못했습니다. 원전 대조 전에는 인용 전재로 표시합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Dàlǐ gǎntōng chá", "publisher": "thetea.app", "url": "https://thetea.app/article/dali-gantong-cha", "scope": "감통차는 명대 문헌에 보이·태화와 함께 거론되고 청대 여회가 전차제일이라 불렀다고 전해집니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "历史大事", "publisher": "云特食汇 (지역 자료 전재)", "url": "https://www.weixindalianmeng.com/articles/01a22b26-c25b-723b-9c58-d4a561dbc170/", "scope": "서하객은 1639년 기록에서 감통사 주변 차나무가 석 장에서 넉 장 높이였다고 적었다고 전해집니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-dafo-longjing": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "현 정부 공고 원문은 직접 열람하지 못했습니다. 표준 원문은 직접 열람하지 못해 언론 경유로 표시합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "大佛龙井：茶禅一味", "publisher": "浙江大学品牌研究 (대학)", "url": "http://www.brand.zju.edu.cn/2012/0222/c57340a2294339/page.htm", "scope": "대불용정은 1994년 말 신창현이 정한 지역 브랜드명이며 2001년 신창이 용정차 월주 산구 원산지역 보호에 포함됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "西湖龙井茶产区对比", "publisher": "腾讯新闻 (언론 보조)", "url": "https://news.qq.com/rain/a/20260413A0305J00", "scope": "용정차는 GB/T 18650-2008에서 서호·전당·월주 산구로 나뉘고 서호용정은 서호 산구 제품만 가리킵니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-daejak": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "법령 원문을 확인했습니다. 적용 범위는 녹차로 한정됩니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "차산업 발전 및 차문화 진흥에 관한 법률 시행규칙 별표 1", "publisher": "국가법령정보센터", "url": "https://www.law.go.kr/LSW/flDownload.do?gubun=&flSeq=137895907&bylClsCd=110201", "scope": "표시기준에서 대작은 6월 이후 채취한 차나무 잎을 사용한 녹차이며 잎 구성 기준이 없습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "차산업 발전 및 차문화 진흥에 관한 법률 시행규칙 별표 1", "publisher": "국가법령정보센터", "url": "https://www.law.go.kr/LSW/flDownload.do?gubun=&flSeq=137895907&bylClsCd=110201", "scope": "우전·곡우·세작·중작·대작은 채취 시기에 따른 표시 종류입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-tongbai-yuye": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 원문은 기계 제작 표준만 확인했습니다. 기계 제작 표준 기준이며 수공 기준과 다를 수 있습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "桐柏茶叶缘何香飘海外", "publisher": "河南县域经济网 (지역 언론)", "url": "https://m.henance.com/nanyang/show-21995.html", "scope": "동백옥엽은 2002년 하남 십대 명차로 뽑혔고 2005년 기술표준이 하남성 지방표준으로 공포됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "DB4113/T 015-2021 桐柏玉叶茶机械制作工艺技术规程", "publisher": "南阳市市场监督管理局 (지방표준)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_7D5EB71094D7576820250804.pdf", "scope": "원료는 용정43·용정장엽 등 중소엽 품종의 일아일엽 초전에서 일아이엽 싹이 중심입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-tongcheng-xiaohua": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "농업농촌부 공고 원문은 직접 열람하지 못했습니다. 향 형성 기전은 단정하지 않습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "桐城小花茶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://www.milulu.com.cn/techan/13492.html", "scope": "동성소화는 2018년 7월 3일 농산물 지리표지로 등록됐고 보호 범위는 7개 진·가도 33개 촌입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "桐城小花", "publisher": "中国茶叶百科", "url": "https://www.3ctea.com/tong-cheng-xiao-hua/", "scope": "동성소화는 꽃을 섞지 않고 난초 향이 서는 홍청 녹차로 소개됩니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-duyun": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "귀정 포함 여부가 자료마다 갈립니다. 원본 서신 소재 확인이 엇갈립니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "都匀毛尖茶", "publisher": "可名百科 (공고 전재)", "url": "https://www.kemingbaike.com/baike/2025072213301.html", "scope": "두균모첨차는 2010년 11월 23일 지리표지 제품으로 승인됐고 보호 범위는 검남 여러 현·시입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "都匀毛尖茶", "publisher": "试茶么 (지역 서술 전재)", "url": "https://m.milulu.com.cn/tea/3240.html", "scope": "1956년 모택동이 모첨이라는 이름을 붙였다는 이야기는 전승으로 읽는 편이 정확합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-tunlv": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "상업·2차 출처이므로 보조 근거입니다. 원기록 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "屯溪绿茶", "publisher": "榜中榜 (지역 자료 전재)", "url": "https://www.bang.cn/article/306494.html", "scope": "둔록은 휘주와 접경 산지 덖음 녹차를 둔계에서 정제해 내보내던 유통 체계의 이름입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "屯溪绿茶", "publisher": "榜中榜 (지역 자료 전재)", "url": "https://www.bang.cn/article/306494.html", "scope": "1896년 복화창 여백도가 추진을 시험해 만들어 외상의 호응을 얻었다고 기록됩니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-magu": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했습니다. 고전 원문을 확인하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Mágū chá", "publisher": "thetea.app", "url": "https://thetea.app/article/magu-cha", "scope": "마고차는 2016년 농산물 지리표지로 등록됐고 보호 범위는 건창·주량·홍문·천정원·심계 다섯 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "南城麻姑茶地理标志证明商标报道", "publisher": "知春路网 (상표 보도 전재)", "url": "https://www.zhichunlu.cn/tag/dilibiaozhishangbiao/index_2.html", "scope": "남성현지를 인용한 자료는 당대 번성과 서광계 평가를 전하지만 원전 대조가 필요합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-wanghai": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "첫해 수량은 9량으로 적혀 0.9kg 자료와 갈립니다. 지역 언론 보조 근거입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "千年茶乡的复兴密码", "publisher": "今日宁海 (현 신문)", "url": "http://jrnh.yunpaper.cn/article/index.html?aid=2886323", "scope": "1980년 망해강촌에서 일아일엽으로 시험 제작해 어린 밤 향의 망해차가 만들어졌습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "千年茶乡的复兴密码", "publisher": "今日宁海 (현 신문)", "url": "http://jrnh.yunpaper.cn/article/index.html?aid=2886323", "scope": "망해차 품질은 건엽 취록·수색 청록·엽저 연록의 삼록으로 요약됩니다.", "confidence": "medium", "anchors": [{"section": "sensory", "para": 0}]}]}, "green-maoshan-changqing": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "완성 연도는 자료마다 다릅니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "茅山长青记忆", "publisher": "江苏苏讯网 (지역 자료)", "url": "https://www.025ct.com/renwuzhuanfang/628218.html", "scope": "모산장청은 1986년 모산차장이 연구를 시작한 현대 녹차입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "五朵金花扮靓茅山老区", "publisher": "中国镇江金山网 (지역 언론)", "url": "https://www.jsw.com.cn/2023/0924/1816023.shtml", "scope": "모산장청은 2020년 농산물 지리표지를 취득했고 보호 범위는 구용 전체입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-mengding-ganlu": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "협회 자료이나 표준 원문 대조가 함께 필요합니다. 표준 전재본 본문을 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "中国茶叶流通协会感官审评报告——蒙顶甘露", "publisher": "中国茶叶流通协会 (협회)", "url": "https://www.ctma.com.cn/peixunxinxi/24631.html", "scope": "몽정감로는 일아일엽 초전을 고온 살청한 뒤 삼초·삼유·삼홍과 정형을 거쳐 말린 잎으로 완성됩니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "GB/T 18665-2008 地理标志产品 蒙山茶", "publisher": "국가표준 (전재본)", "url": "https://kkk.kqqw.com/bzgf3/BZ-CAA17EBBDCE3EC4020250810pd.pdf", "scope": "몽정감로는 몽산차 지리표지 제품 GB/T 18665-2008의 특색 명차에 속합니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-mengding-shihua": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 원문 공정표와 대조가 필요합니다. 황아는 황차로 별도 구분합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "蒙山茶", "publisher": "试茶么 (표준 내용 전재)", "url": "https://m.milulu.com.cn/techan/16858.html", "scope": "몽정석화는 살청 뒤 솥 안에서 정형하고 식힌 뒤 다시 덖어 저온 건조해 납작하고 곧은 싹으로 완성됩니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "GB/T 18665-2008 地理标志产品 蒙山茶", "publisher": "국가표준 (전재본)", "url": "https://kkk.kqqw.com/bzgf3/BZ-CAA17EBBDCE3EC4020250810pd.pdf", "scope": "몽산차 특색 명차에는 몽정황아·몽정석화·몽정감로가 함께 속하며 형태와 공정이 다릅니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-wudang-dao": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "농업부 공고 원문은 직접 열람하지 못했습니다. 브랜드 통합 경위는 지역 자료 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "武当道茶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/14999.html", "scope": "무당도차는 2010년 11월 15일 농산물 지리표지로 등록됐고 범위는 십언 9개 현·시·구입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Wǔdāng dào chá", "publisher": "thetea.app", "url": "https://thetea.app/article/wudang-dao-cha", "scope": "무당도차는 십언 산지 차를 묶은 지역 공공 브랜드이며 대표 제품은 녹차입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-wuyang-chunyu": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "현 정부 원기록 대조가 필요합니다. 전재본으로 확인해 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "武阳春雨茶为什么越炒越香", "publisher": "茶和天下网 (지역 언론 전재)", "url": "http://tea.zjol.com.cn/wycyxwgw/202207/t20220724_24564121.shtml", "scope": "무양춘우는 1994년 무의현 농업국이 영상 품종을 중심으로 개발한 현대 명차입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "武阳春雨农产品地理标志使用管理办法", "publisher": "武义县农业农村局 (전재본)", "url": "https://www.nbxinxi.com/a/wuyixian/20210606/284573.html", "scope": "무양춘우는 2017년 농산물 지리표지로 등록됐고 보호 범위는 무의현 17개 향진·가도입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-wuyuan-mingmei": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "현재 본문 진품 기준이 표준과 다릅니다. 창제 기록 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB36/T 752-2024 地理标志产品 婺源绿茶", "publisher": "江西省市场监督管理局 (지방표준)", "url": "https://kkk.kqqw.com/bzgf3/BZ-0716617E41113AAB20241106ey.pdf", "scope": "무원명미는 공품과 진품으로 나뉘며 공품 단아 80% 이상, 진품 단아·일아일엽 80% 이상이 기준입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "婺源茗眉绿茶", "publisher": "试茶么 (지역 자료 전재)", "url": "https://m.milulu.com.cn/techan/42296.html", "scope": "무원명미는 1958년 상매주 원료로 새로 만든 제품으로 소개됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-wuyuan-xianzhi": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "고전 원문 대조가 필요합니다. 선지가 표준 품목이 아니라는 점이 현재 본문에 없습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Wùyuán xiān zhī", "publisher": "thetea.app", "url": "https://thetea.app/article/wuyuan-xian-zhi", "scope": "선지라는 이름은 명대 홍치 연간 『휘주부지』 차 이름 목록에 오릅니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "DB36/T 752-2024 地理标志产品 婺源绿茶", "publisher": "江西省市场监督管理局 (지방표준)", "url": "https://kkk.kqqw.com/bzgf3/BZ-0716617E41113AAB20241106ey.pdf", "scope": "무원녹차는 2008년 지리표지 제품으로 보호되며 표준 품목은 명미·특공·진미입니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-wenjun": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "국가 지식산권국 공고 원문은 직접 열람하지 못했습니다. 1979년 창제 기록의 1차 출처는 확인하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "邛崃文君茶 地理标志详情", "publisher": "味探中国 (공고 전재)", "url": "https://taste.taoliapp.com/ingredient/qiong-lai-wen-jun-cha", "scope": "공래 문군차는 2021년 농산물 지리표지로 등록됐고 2025년 제646호 공고로 지리표지 제품이 됐으며 범위는 문군·공명 2개 가도 42개 마을입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "邛崃文君茶：山好水好，自然茶好", "publisher": "四川新闻网 成都频道", "url": "https://cd.newssc.org/system/20221125/003364961.html", "scope": "공래 문군차의 특색 제품으로는 화차와 흑차도 소개되어 녹차만으로 단정하기 어렵습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-meitan-cuiya": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 표준 전재본 본문을 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "质检总局2017年第39号公告 (전재)", "publisher": "食品安全智库", "url": "https://www.shianzhiku.cn/article/fa7b27be-ca84-41bc-9849-3d711f5784af", "scope": "미담취아는 2017년 제39호 공고로 지리표지 제품 보호를 받았고 범위는 미담·봉강·여경·정안·도진·무천 여섯 현입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "DB52/T 478-2018 湄潭翠芽茶", "publisher": "贵州省 (지방표준 전재본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_B47728A4A3150E7320250811.pdf", "scope": "지방표준 DB52/T 478-2018은 특급·일급·이급과 해발 700~1,600m, 황양·황종양 입지를 규정합니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-bancha": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "표시기준 원문은 보고서 인용으로 확인했습니다. 지역 전통 반차의 제법은 별도 확인이 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "天日干し番茶 조사보고서", "publisher": "文化庁 (일본 문화청)", "url": "https://www.bunka.go.jp/seisaku/bunkazai/joseishien/syokubunka_story/pdf/94414901_27.pdf", "scope": "반차는 굳어진 잎·오래된 잎·줄기를 원료로 하거나 차기 사이에 딴 잎으로 만든 차로 정의됩니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "茶畑から美味しいお茶が届くまで", "publisher": "農林水産省 (일본 농림수산성)", "url": "https://www.maff.go.jp/j/pr/aff/2204/spe1_02.html", "scope": "일번차·이번차·삼번차는 채엽 시기의 구분이며 반차라는 차 이름과 같은 뜻이 아닙니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-baimaohou": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "논문 원문은 직접 열람하지 못했습니다. 1910년 창제와 위조 시간은 2차 출처 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "政和白茶的发展历史", "publisher": "egoll (지역 자료 전재)", "url": "https://www.egoll.com/zhenghebaicha/", "scope": "진촨의 1941년 논문은 백모후가 안남과 산두 방면으로 전용 수출되던 정화 차종이라고 기록합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Bái máo hóu", "publisher": "thetea.app", "url": "https://thetea.app/article/bai-mao-hou", "scope": "정화 백모후는 긴 위조 뒤 살청하는 제법으로 홍차와 녹차 사이에 있다고 설명됩니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-baisha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 광물과 맛의 인과는 단정하지 않습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "白沙绿茶", "publisher": "试茶么 (공고 전재)", "url": "https://m.milulu.com.cn/techan/16019.html", "scope": "백사 녹차는 2004년 10월 29일 원산지역 제품 보호를 받았고 범위는 국영 백사농장 관할 구역입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "白沙：陨石坑的绿茶韵味长", "publisher": "央广网", "url": "https://www.cnr.cn/hn/qt/20221230/t20221230_526110157.shtml", "scope": "백사 운석구덩이는 지름 약 3.5km이며 약 70만 년 전 충돌로 생긴 것으로 소개됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-sanxia-biluochun": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "농회 원기록은 직접 열람하지 못했습니다. 위조 시간과 산화 정도는 자료마다 다릅니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "從碧螺春茶香，品味三角湧開發史", "publisher": "Greenformosa", "url": "https://greenformosa.tw/%e5%be%9e%e7%a2%a7%e8%9e%ba%e6%98%a5%e8%8c%b6%e9%a6%99%ef%bc%8c%e5%93%81%e5%91%b3%e4%b8%89%e8%a7%92%e6%b9%a7%e9%96%8b%e7%99%bc%e5%8f%b2/", "scope": "삼협 벽라춘은 1998년 삼협진 농회가 정명한 지역 브랜드이며 청심간자이 품종이 중심입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "三峽茶：從青心柑仔的螺旋轉向", "publisher": "Taiwan.md", "url": "https://taiwan.md/food/sanxia-tea/", "scope": "삼협 벽라춘 제법에는 살청 전 실내 정지 위조가 포함된다는 설명이 있습니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-duobei": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 전재본 본문을 확인했습니다. 현 정부 자료도 전승 경위를 확정하지 않습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB52/T 1070-2015 地理标志产品 朵贝茶", "publisher": "贵州省 (지방표준 전재본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_47FB72DD7431B67E20250811.pdf", "scope": "타패차 보호 범위는 2013년 제26호 공고로 보정현 11개 향진으로 정해졌습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "普定：以茶赋能县域经济高质量发展", "publisher": "普定县人民政府", "url": "https://www.aspd.gov.cn/xwzx/jrpd/202405/t20240514_84632900.html?isMobile=true", "scope": "공차 전승의 시작 시점은 명대 초와 명대 말로 갈려 전승으로 한정합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-baojing-huangjin": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "고전 원문과 공식 공고는 직접 확인하지 못했습니다. 측정 조건과 시료 범위를 확인하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Bǎojìng huáng jīn lǜchá", "publisher": "thetea.app", "url": "https://thetea.app/article/baojing-huang-jin-lucha", "scope": "1539년 육걸과 황금 답례 이야기는 명명 전승으로 읽는 편이 정확합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Bǎojìng huáng jīn lǜchá", "publisher": "thetea.app", "url": "https://thetea.app/article/baojing-huang-jin-lucha", "scope": "아미노산 7.47%는 특정 계통·시료의 보고 수치로 소개됩니다.", "confidence": "low", "anchors": [{"section": "components", "para": 0}]}]}, "green-putuo-focha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "国家知识产权局第625号公告 (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/announcement/529.html", "scope": "보타 불차 보호 범위는 정해구·보타구·대산현의 향진·가도이며 품종은 구갱 군체종과 영상·절농 113 등이 중심입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "普陀佛茶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/13385.html", "scope": "보타 불차는 2011년 농산물 지리표지로 등록됐고 2020년 중·유럽 지리표지 명단에 올랐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-fenggang": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고와 표준 원문은 직접 열람하지 못했습니다. 침출량과 섭취량은 별도 문제입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "凤冈富锌富硒茶", "publisher": "试茶么 (공고 전재)", "url": "https://m.milulu.com.cn/techan/17246.html", "scope": "봉강 부아연 부셀레늄차는 2006년 1월 24일 지리표지 제품 보호를 받았고 범위는 봉강현 관할 구역입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "凤冈富锌富硒茶", "publisher": "试茶么 (공고 전재)", "url": "https://m.milulu.com.cn/techan/17246.html", "scope": "건차 아연 40~100mg/kg, 셀레늄 0.25~3.50mg/kg 범위가 제시되지만 제품마다 다릅니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-fulaiqing": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "지역 언론 연표로 확인했습니다. 공고 원문은 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "日照绿茶飘香50年专题", "publisher": "大众网 日照", "url": "http://rizhao.dzwww.com/zhuanti/rzlcpx/", "scope": "일조 남차북인은 1959년 시험이 성공하지 못했고 1966년 이식이 성공했습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "日照绿茶", "publisher": "试茶么 (공고 전재)", "url": "https://m.milulu.com.cn/techan/14127.html", "scope": "일조녹차 지리표지 범위는 동항구·람산구·거현·오련현입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-fuyao-xianzhi": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "복원 기록 원문은 직접 열람하지 못했습니다. 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "景德镇浮梁县：瓷茶文旅齐发力", "publisher": "中国日报网 江西", "url": "https://jx.chinadaily.com.cn/a/202011/24/WS5fbcb8b0a3101e7ce973160b.html", "scope": "부요선지는 1991년 복원된 역사 명차로 소개되며 같은 해 문화명차 칭호를 받았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Fúliáng chá", "publisher": "thetea.app", "url": "https://thetea.app/article/fuliang-cha", "scope": "부량차는 2010년 농산물 지리표지로 등록됐고 보호 범위는 요리 등 13개 향진입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-sayama": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "협회 규정 원문은 직접 열람하지 못했습니다. 현 자료 인용으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "狭山茶", "publisher": "Wikipedia (ja)", "url": "https://ja.wikipedia.org/wiki/%E7%8B%AD%E5%B1%B1%E8%8C%B6", "scope": "사야마차 산지는 사이타마현 안과 인접한 도쿄 서부로 규정됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "味は狭山でとどめさす", "publisher": "さいたマガジン", "url": "https://www.saitama-e.com/sayamacha/", "scope": "사야마 화입은 마지막 강한 화입으로 구수한 향과 보관성을 세우는 공정입니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-shantuyet": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "정부 자료 인용이나 상업 출처이므로 보조 근거로만 씁니다. 지식재산청 결정 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Trà Shan Tuyết Là Gì", "publisher": "Thuận Trà Thái Nguyên (상업·자료 정리)", "url": "https://thuantrathainguyen.com/blogs/news/giai-dap-tu-a-den-z-ve-tra-shan-tuyet-nguon-goc-phan-loai-cong-dung", "scope": "샨투옛은 샨 품종 차나무 싹으로 만드는 차를 가리키며 녹차·홍차·백차로 만들 수 있습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "Khám phá trà Shan Tuyết", "publisher": "HTX Tâm Trà Việt", "url": "https://htxtamtraviet.com/kham-pha-tra-shan-tuyet/", "scope": "하장 샨투옛 차는 2018년 8월 16일 지리표지 제00069호를 받았습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-changshan-yinhao": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "상표 현재 유효 여부는 별도 확인이 필요합니다. 현 정부 연표로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "2013年1-6月份新增地理标志商标名录", "publisher": "国家知识产权局商标局", "url": "https://sbj.cnipa.gov.cn/sbj/jtzmsb/jtzmsb_xwbd/201307/t20130716_7151.html", "scope": "상산은호는 2013년 지리표지 단체상표로 등록됐고 등록번호는 8981415입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "1989年-1993年常山大事纪要", "publisher": "常山县人民政府", "url": "https://www.zjcs.gov.cn/art/2013/4/10/art_1256538_3818215.html", "scope": "상산은호는 1991년 항주 국제 차문화제 두차회에서 명차신수 일등상을 받았습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-shangrao-baimei": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "창제 기록 원문은 직접 열람하지 못했습니다. 2025년 제640호 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Shàngráo bái méi", "publisher": "thetea.app", "url": "https://thetea.app/article/shangrao-bai-mei", "scope": "상요백미는 1983년 존교향 차장에서 처음 만들어진 것으로 정리됩니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "上饶白眉（绿茶）档案", "publisher": "茶序 (공고 전재)", "url": "https://teaenc.com/tea/tea_v11_shangrao_baimei/", "scope": "상요백미 보호 범위는 광신구 화탄산·오부산·동단·상호·존교 등 향진이며 은호·모첨·취봉 세 갈래가 있습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-xijian-chunxue": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 개발 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "国家知识产权局第632号公告 (전재)", "publisher": "中国地理标志产品网", "url": "https://cpgi.org.cn/?c=i&a=detail&cataid=3&id=5013", "scope": "서간춘설 보호 범위는 남초구 시집진 10개 마을·지역사회입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}, {"title": "Xījiàn chūnxuě", "publisher": "thetea.app", "url": "https://thetea.app/article/xijian-chunxue", "scope": "서간춘설은 1989년 시험 제작하고 1991년 정식 생산했다는 서술이 있습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-shucheng-xiaolanhua": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "표준 전재본 본문을 확인했습니다. 표준 전재본 본문을 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB34/T 451-2017 地理标志产品 舒城小兰花", "publisher": "安徽省质量技术监督局 (지방표준 전재본)", "url": "https://kkk.kqqw.com/bzgf/B0984AD5C7E3D70AA20200325gv.pdf", "scope": "서성소란화 보호 범위는 2016년 제128호 공고로 서성현 16개 향진입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "DB34/T 451-2017 地理标志产品 舒城小兰花", "publisher": "安徽省质量技术监督局 (지방표준 전재본)", "url": "https://kkk.kqqw.com/bzgf/B0984AD5C7E3D70AA20200325gv.pdf", "scope": "서성소란화는 난초의 색·향·형태인 삼란을 지닌 홍청 녹차로 정의됩니다.", "confidence": "high", "anchors": [{"section": "sensory", "para": 0}]}]}, "green-yashan-ruicaokui": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "복원 기록과 공고 원문은 직접 열람하지 못했습니다. 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Yāshān ruìcǎokuí", "publisher": "thetea.app", "url": "https://thetea.app/article/yashan-ruicaokui", "scope": "서초괴는 1985년 복원 작업이 시작되어 1986년 복원품이 평가를 받았습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "鸦山瑞草魁茶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/13519.html", "scope": "아산서초괴 보호 범위는 낭계현 7개 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-shiqian-tai": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 표준 전재본 본문을 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "2009年第88号公告 (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/pinpai/gonggao/25-pdf.html", "scope": "석천 태차는 2009년 제88호 공고로 지리표지 제품 보호를 받았고 범위는 석천현 관할 구역입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "DB5206/T 168-2023 地理标志产品 石阡苔茶加工技术规程", "publisher": "铜仁市 (지방표준 전재본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_9E588DA0D0FEFDDD20250811.pdf", "scope": "현행 가공 표준 DB5206/T 168-2023은 석천 태차를 납작한 녹차로 정의하고 탄방·살청·탄량·조형·건조·제향 공정을 규정합니다.", "confidence": "high", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-xianrenzhang": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "농업부 공고 원문은 직접 열람하지 못했고 관영 매체 보도로 확인했습니다. 무형문화유산 등급은 지역 보도 전재로만 확인해 성급 명단 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "最新地理标志登记保护农产品 你家乡的上榜没", "publisher": "央广网 (중국중앙방송)", "url": "https://country.cnr.cn/gundong/20151124/t20151124_520584776.shtml", "scope": "옥천 선인장차 농산물 지리표지는 2015년 등록되었고 보호 범위는 당양시 전역이 아니라 옥천가도 11개 촌과 왕점진 3개 촌입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 1}]}, {"title": "玉泉仙人掌茶的地理标志", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/zhishi/18245.html", "scope": "제작 기술의 무형문화유산 등급은 국가급이 아니라 호북성 성급으로 보도되어, 국가급 표기는 근거가 확인되지 않습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-sejak": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "별표 원문은 법령 페이지와 별표 인용 보도를 함께 대조했습니다. 언론 인용이므로 법령 별표 원문 대조를 우선합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "차산업 발전 및 차문화 진흥에 관한 법률 시행규칙", "publisher": "국가법령정보센터", "url": "https://www.law.go.kr/LSW/lsInfoR.do?lsiSeq=260683&efYd=20240217&chrClsCd=010202&ancYnChk=0", "scope": "세작 표시기준은 곡우 이후 8일에서 10일 사이에 채취한 1심3엽이며, 첫물·두물 특례 표시도 규정되어 있습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "차 산업 발전 막는 엉터리같은 차 산업법", "publisher": "식품음료신문 (별표 인용)", "url": "https://www.foodnews.co.kr/news/articleView.html?idxno=62202", "scope": "표시기준에는 채취 시기뿐 아니라 잎 구성(1심3엽, 특례는 1심2엽)이 함께 규정되어 있습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-xiaokeng": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했고 정부 보도와 등록 전재로 확인했습니다. 상표 분쟁 경위는 지역 에세이 전재 경유라 세부 연도는 한정 표기가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "霄坑绿茶品牌价值13连涨的密码", "publisher": "池州市人民政府 (지주시 정부)", "url": "https://www.chizhou.gov.cn/Content/show/746904.html", "scope": "소갱 녹차는 2010년 12월 국가 농산물 지리표지로 등록되었고 보호 범위는 소갱촌 12개 촌민조와 서산촌 고당조입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 1}]}, {"title": "霄坑绿茶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/13567.html", "scope": "마을 이름은 원래 소갱(肖坑)이었으나 2003년 행정 개편에서 비 우를 더한 소갱(霄坑)으로 바뀌었습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-shaowu-suitong": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 전통 산지 해발 소개와 공고 입지 조건이 갈려 두 층을 나누어 표기해야 합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "质检总局关于批准对邵武碎铜茶等实施地理标志产品保护的公告（2012年第205号）", "publisher": "地理标志公告 전재", "url": "https://www.171001.com/pinpai/gonggao/473-pdf.html", "scope": "소무쇄동차는 2012년 12월 14일 지리표지 제품 보호를 받았고 산지 범위는 소무시 현 관할 행정구역입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "邵武碎铜茶", "publisher": "试茶么 (공고 내용 전재)", "url": "https://m.milulu.com.cn/techan/25973.html", "scope": "지리표지 품질 요구의 입지 조건은 해발 300~800m이며, 해발 1,500m 이상이라는 전통 산지 소개와 구분됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-zhaoping-yinshan": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "농업부 공고 원문은 직접 열람하지 못했습니다. 공고 PDF 원문은 직접 열람하지 못하고 인용 자료로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "昭平银杉茶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/15766.html", "scope": "소평은삼차 보호 범위는 소평현 12개 향진 128개 촌이며 2010년 농산물 지리표지로 등록되었습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "昭平银杉茶（绿茶）：产地、制作工艺与冲泡档案", "publisher": "茶序 (공고 인용)", "url": "https://teaenc.com/tea/tea_gi_0b1b66c20b/", "scope": "2025년 지리표지 제품 인정은 국가지식재산국 제640호 공고에 따른 것으로 2차 자료가 전합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-songyang-yinhou": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "창제 연도는 1980년 시험과 1981년 창제로 갈려 대표 연도 결정이 필요합니다. 2008년 지리표지 보호 주장은 2차 출처 경유라 공고 대조 전에는 본문에 넣지 않습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "松阳的茶产业", "publisher": "松阳新闻网 (현 신문망)", "url": "http://syxww.zjol.com.cn/syxww/system/2021/12/17/033375776.shtml", "scope": "송양은후는 1980년 봄 적수향 반고월촌에서 복운지변3호로 시험 제작에 성공했다는 현 기록과 1981년 창제라는 서술이 함께 있습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "松阳银猴", "publisher": "品茗荟 (지역 자료 전재)", "url": "https://www.pinminghui.com/lvbaike/4103.html", "scope": "송양은후는 1984년 절강성 명차 증서를 받았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-shuiman": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "1984년 우량종 인정과 1985년 국가 품종 인정을 구분해야 합니다. 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "长在五指山的茶芯片", "publisher": "海南日报 (해남일보)", "url": "https://news.hndaily.cn/html/2022-03/14/content_58475_14597725.htm", "scope": "해남대엽종은 1984년 제1차 국가급 차나무 우량종으로 인정되었고 1985년 국가 품종으로 인정되어 번호가 부여되었습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "冠诸黎山的水满茶，怎么变成了一杯红茶", "publisher": "椰岛春秋 (지역 자료)", "url": "https://www.hiyedao.com/index.php/archives/419/", "scope": "지리표지로 등록된 것은 수만 녹차가 아니라 오지산홍차이며 2015년 농산물 지리표지, 2025년 지리표지 제품 인정이 이어졌습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-jiukeng": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했고 전재 자료로 확인했습니다. 솜털 정도는 품종 기술 자료와 갈려 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "鸠坑茶", "publisher": "中华特产网 (등록 내용 전재)", "url": "https://hezhou.zsoute.com/news/202509/05/4983.html", "scope": "구갱차 농산물 지리표지 보호 범위는 순안현 23개 향진 425개 행정촌으로 구갱향 한 곳보다 넓습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "一片叶子泡出35.1亿元产业 淳安推动茶产业全链条提质升级", "publisher": "千岛湖新闻网 (현 신문망)", "url": "https://www.qdhnews.com.cn/news/content/2026-11/11/content_9943244.html", "scope": "구갱종은 1984년 국가급 차나무 우량종으로 인정되었고 솜털이 적은 편으로 기술됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-shengzhou-huibai": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "권위 있는 공식 출처를 확인하지 못해 신뢰도를 낮게 표시합니다. 2차 출처 경유이며 지방지 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "嵊州辉白", "publisher": "thetea.app", "url": "https://thetea.app/zh-cn/article/shengzhou-hui-bai", "scope": "핵심 산지는 하왕진 천강촌(泉崗村)이며 옛 이름은 전강(前崗)휘백으로, 천강휘백·전강휘백 표기를 한자로 고정해야 합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "嵊州辉白", "publisher": "Tea Community", "url": "https://tea.community/zh-CN/products/shengzhou-hui-bai", "scope": "휘백은 둥근 듯 둥글지 않은 형태를 지키며 수출용 평수주차와 갈라지는 계보로 설명됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-shizuoka": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "최대라는 표기는 면적·생산량·산출액 중 무엇을 가리키는지 나누어 적어야 합니다. 수치는 연도 표기와 함께 적어야 낡지 않습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "茶をめぐる情勢", "publisher": "農林水産省 (일본 농림수산성)", "url": "https://www.maff.go.jp/j/seisan/tokusan/cha/attach/pdf/ocha-187.pdf", "scope": "시즈오카는 차 재배면적이 일본에서 가장 넓지만 아라차 생산량은 2024년부터 가고시마가 통계 시작 이래 처음으로 앞섰습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "第2次静岡市茶どころ日本一計画の進捗状況について", "publisher": "静岡市 (시즈오카시)", "url": "https://www.city.shizuoka.lg.jp/documents/8551/r7kaigisiryou.pdf", "scope": "2024년 아라차 생산량은 시즈오카 25,800t, 가고시마 27,000t으로 역전되었습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 1}]}]}, "green-maojian": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 본문은 직접 열람하지 못하고 플랫폼 메타데이터로 확인했습니다. 핵심 산지 명칭의 한국어 음차는 한자 병기로 고정해야 합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "地理标志产品 信阳毛尖茶", "publisher": "全国标准信息公共服务平台 (국가표준 플랫폼)", "url": "https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D7CB73D3A7E05397BE0A0AB82A", "scope": "신양모첨 지리표지 국가표준 GB/T 22737-2008은 현행이며 2025년 재심사에서도 계속 유효하다고 확인됩니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Xinyang Maojian: Henan Needle Green Tea", "publisher": "Encyclopedia Tea", "url": "https://www.encyclopediatea.com/green-tea/xinyang-maojian.html", "scope": "보호 구역은 신양시 8개 구·현에 걸치며 핵심 산지는 오운·양담·일채(五雲兩潭一寨)로 묶입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-shincha": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "협회 표시 기준 원문은 직접 열람하지 못하고 인용 자료로 확인했습니다. 장수 속신은 전승으로 한정하는 현재 서술이 정확합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Shincha and the Japanese Tea Harvest Calendar", "publisher": "My Tea Explorer (일본차업중앙회 표시 인용)", "url": "https://myteaexplorer.com/blog/shincha-japanese-tea-harvest-calendar", "scope": "신차는 그해 봄 처음 생산된 차라는 표시 정의이며 전국 공통 날짜나 등급이 정해진 이름이 아닙니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "新茶と一番茶の時期とは", "publisher": "jpnculture.net", "url": "https://jpnculture.net/nihoncha/", "scope": "팔십팔야는 입춘부터 88일째로 평년 5월 2일, 윤년 5월 1일 무렵입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-shuangjinglv": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "원문은 백아(白芽)이며 백차로 옮기면 차류 오해를 부릅니다. 고전 원전 대조가 필요합니다. 현대 제법의 창제 연도는 확인되지 않아 단정하지 않습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "欧阳修与修水双井茶之缘", "publisher": "修水网 (지역 자료)", "url": "http://www.xiushui.net/html/caijing/tea/201405/95405.html", "scope": "구양수의 『귀전록』은 경우 연간 이후 홍주 쌍정백아가 성해 초차 제일이 되었다고 적었습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "茶人轶事--欧阳修", "publisher": "欧阳氏宗亲网", "url": "https://huashijia.com/baijiaxing/ouyang/article/202556/", "scope": "송대의 쌍정차는 솜털 많은 싹을 갈아 점다하던 형태라 오늘날 둥글게 말린 녹차와 제법이 같지 않습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-aracha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공식 규격 수치가 아니라 제다 관행 수치로 한정합니다. 상업 출처이므로 보조 근거로만 씁니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "仕上げ加工", "publisher": "お茶ミュージアム (시즈오카 차 박물관 자료)", "url": "https://museum.ichikawaen.co.jp/knowledge/step-finish.php", "scope": "아라차 수분은 약 5% 안팎이며 마무리 화입으로 약 3%까지 낮춥니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "お茶を作る", "publisher": "カネイ一言製茶 (제다 업체)", "url": "https://www.hitokotoseicha.jp/grow-teas", "scope": "아라차는 선별·절단·화입·블렌딩의 마무리 제조를 거치기 전의 중간재입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-emei-maofeng": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "원래 이름은 봉계모봉이라는 이표기도 있어 한자 병기가 필요합니다. 해발 범위는 자료마다 달라 근사 표기로 한정해야 합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "峨眉毛峰", "publisher": "试茶么 (지역 자료 전재)", "url": "https://m.milulu.com.cn/tea/3247.html", "scope": "아미모봉은 1978년 아안 지역 차엽공사와 봉명향 계화촌이 덖음과 건조를 결합해 창제한 차로, 원래 이름은 봉명모봉으로 전해집니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "中国茶文化今古大观", "publisher": "舒玉杰 (도서 전재)", "url": "https://www.99csw.com/book/797/24268.htm", "scope": "차밭 해발은 600~800m라는 현재 서술과 1,000m 안팎이라는 자료가 갈립니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-emei-xueya": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "상업 출처이므로 보조 근거로만 쓰고 해발은 전통 산지 소개로 한정합니다. 시집 원전 대조 전에는 인용 전재로 표시합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "峨眉雪芽茶介绍", "publisher": "中国酒茶网 (상업·지역 자료)", "url": "https://jiutea.com/hao/emeixueya/", "scope": "전통 산지는 해발 800~1,200m의 봉우리 아래와 만년사 일대로 소개되며, 더 넓은 차밭은 800~1,500m로 소개되기도 합니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "峨眉雪芽", "publisher": "thetea.app", "url": "https://thetea.app/zh-tw/article/emei-xue-ya", "scope": "육유의 설아 시구는 아미산에서 얻은 설아를 고저산 봄차에 견준 것으로 전해집니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-yuexi-cuilan": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "명명 확정 연도는 1985년이라는 자료도 있어 이설로 남깁니다. 공고 원문은 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "岳西县不同产地岳西翠兰品质比较分析", "publisher": "中国茶叶加工 (학술지)", "url": "https://www.sciopen.com/local/article_pdf/10.15905/j.zgcyjg.2095-0306.2024.04.06.pdf", "scope": "악서취란은 1983년 모봉차와 소란화차 제법으로 시험 제작되어 1984년 악서취봉으로 불리다가 뒤에 악서취란으로 정해졌습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "质检总局关于批准对戎子酒庄葡萄酒等产品实施地理标志产品保护的公告（2013年第175号）", "publisher": "地理标志公告 전재", "url": "https://www.171001.com/announcement/447.html", "scope": "악서취란은 2013년 지리표지 보호제품으로 승인되었고 산지 범위는 악서현 현 관할 행정구역입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-ankang": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "수치는 확인되나 한국어 본문에 일본어 잔존 표기가 있어 문장 수정이 필요합니다. 토양 평균 0.60mg/kg 수치는 이번 학술 자료에서 직접 확인하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "陕西安康地区茶叶硒含量空间分布及硒肥后效研究", "publisher": "西北农林科技大学学报 (학술지)", "url": "http://www.xnxbz.net/xbnlkjdxzren/ch/reader/create_pdf.aspx?file_no=20250209&flag=1&year_id=2025&quarter_id=2", "scope": "안강 차 521개 시료의 건차 셀레늄은 0.003~3.99mg/kg이었고 섬서성 기준 충족률은 41.46%, 농업 업계 표준 기준은 25.14%였습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "安康富硒茶系列标准", "publisher": "安康市工业和信息化局 (시 정부 게재)", "url": "https://gxj.ankang.gov.cn/UploadFiles/akjyhfj34/file/20230915/20230915145904_1705.pdf", "scope": "안강 부셀렌 녹차 단체표준은 천연 부셀렌 토양에서 자란 잎을 원료로 하며 셀레늄 기준은 DB61/T 556-2018을 따릅니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-anji-baipian": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "현재 한국어·영어·간체·번체 이름이 안길백차로 되어 있어 백편으로 고쳐야 합니다. 상업 출처이므로 협회 자료와 함께 보조 근거로 씁니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "安吉有一片神奇的树叶要上市了", "publisher": "中国农业国际合作促进会茶产业分会 (협회)", "url": "https://www.capiaccti.org.cn/membernews/5b5be87f6119fdb1014558ca5f68c33f/", "scope": "안길백편은 1981년 창제된 반덖음·반건조 녹차로, 백엽1호로 만드는 안길백차와 품종·제법이 다릅니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "安吉白茶与白片的区别", "publisher": "安吉龙王山茶叶开发有限公司 (상업)", "url": "https://www.longwangshan.com/detail-201233-9089.html", "scope": "백편 원료는 지방 군체종과 용정43호, 영상(迎霜) 계통이며 백차의 백엽1호와 다릅니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-yandang-maofeng": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 본문은 직접 열람하지 못하고 플랫폼 메타데이터로 확인했습니다. 지리표지 등록 공고 원문 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "雁荡毛峰茶", "publisher": "全国标准信息公共服务平台 (국가표준 플랫폼)", "url": "https://std.samr.gov.cn/hb/search/stdHBDetailed?id=E7E97285A9F4B51EE05397BE0A0A9374", "scope": "안탕모봉차 업계표준은 GH/T 1374-2022이며 2022년 6월 13일 발표, 9월 1일 시행되었습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "五名视域下雁荡山文旅深度融合的文化路径", "publisher": "中国社会科学网", "url": "https://www.cssn.cn/ztzl/yyxc/wzx/llts/202612/t20261210_6083742.shtml", "scope": "안탕모봉은 2018년 국가 농산물 지리표지로 인정되었다는 지역·학술 보도가 있습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-anhua-songzhen": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "국가 지식산권국 제640호 공고 원문은 직접 열람하지 못했습니다. 지역 언론·기관 소개 경유이며 창제 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "安化松针（绿茶）：产地、制作工艺与冲泡档案", "publisher": "茶序 (공고 전재)", "url": "https://teaenc.com/tea/tea_ext_00f1a4a1f5/", "scope": "안화송침 보호 범위는 안화현 23개 향진 391개 행정촌이며 생육 해발은 300~800m로 제시됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "一杯褒茶，百年情深", "publisher": "正观新闻", "url": "https://wap.zhengguannews.cn/html/zgh/156603.html", "scope": "안화송침은 보가충다장에서 1959년에 창제되어 건국 10주년 헌례로 제시됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-ruoyang-longzhen": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했습니다. 지역 언론 보도이며 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "助力脱贫攻坚，最高检发布公益诉讼检察典型案例", "publisher": "广东省农业农村厅 (최고검 사례 전재)", "url": "https://dara.gd.gov.cn/yasf/content/post_3232392.html", "scope": "약양용진은 2020년 9월 22일 농산물 지리표지 등록 심사를 통과했고 보호 면적과 54개 행정촌이 제시됐습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "“箬阳龙珍”再获国家级金字招牌", "publisher": "婺城新闻网", "url": "https://jhwcw.zjol.com.cn/wcnews/system/2025/07/23/035012022.shtml", "scope": "보호 범위는 약양·탑석·신범·사범 4개 향 54개 행정촌이며 평균 해발 600~1,000m 산지로 소개됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-yangxian-xueya": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "창제 기록 원문은 직접 열람하지 못했습니다. 제640호 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "阳羡雪芽", "publisher": "中国茶叶百科", "url": "https://www.3ctea.com/yang-xian-xue-ya/", "scope": "양선설아는 1984년 장지징의 주도로 창제됐고 1985년 창제 성공·기술 감정으로 정리되는 자료가 있습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "阳羡雪芽（绿茶）：产地、制作工艺与冲泡档案", "publisher": "茶序 (공고 전재)", "url": "https://teaenc.com/tea/tea_gi_c985ef40e6/", "scope": "보호 범위는 장저·서저·태화·신가·정촉·호부·서사·의성·환과원 9개 진·가도·원입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-yangyan-gouqing": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "생산자 원기록은 직접 열람하지 못했습니다. 생산자 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Yángyán gōu qīng", "publisher": "thetea.app", "url": "https://thetea.app/article/yangyan-gou-qing", "scope": "양암구청은 1984년에 창제됐다는 서술이 널리 있으나 생산자 자료와는 연도가 갈립니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "羊岩勾青（绿茶）：产地、制作工艺与冲泡档案", "publisher": "茶序", "url": "https://teaenc.com/tea/tea_yangyan_gouqing/", "scope": "제법은 탄방·살청·유념·초홍·조형·복홍·정리로 허리가 둥글고 갈고리처럼 굽은 조형을 만듭니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-lushan": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 본문 전체는 직접 열람하지 못했습니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "国家标准《地理标志产品 庐山云雾茶》", "publisher": "全国标准信息公共服务平台", "url": "https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D789BED3A7E05397BE0A0AB82A", "scope": "여산운무차 국가표준 GB/T 21003-2007은 2007년 12월 1일 시행됐고 2025년 복심에서도 계속 유효합니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "庐山云雾茶", "publisher": "中国茶叶百科", "url": "https://www.3ctea.com/lu-shan-yun-wu-cha/", "scope": "농산물 지리표지 범위는 여산 및 파양호·여산서해 주변 185개 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-liping-queshe": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "상표 관리 규칙 원문은 직접 열람하지 못했습니다. 등록 기록 전재이며 관리 규칙 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "全省地理标志商标汇总表 (첨부)", "publisher": "贵州省市场监督管理局", "url": "https://amr.guizhou.gov.cn/ztzl_85/zscqzl/zscqtzgg/202208/P020220823559935928735.docx", "scope": "여평작설 지리표지 증명상표는 2018년 4월 14일 승인됐고 권리자는 여평현 농업산업협회입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Liping Queshe Tea (黎平雀舌)", "publisher": "taste.taoliapp.com (등록 기록 정리)", "url": "https://taste.taoliapp.com/en/ingredient/li-ping-que-she", "scope": "여평작설 원료는 단아부터 일아일엽 초전까지이며 편형 녹차입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-yingshan-yunwu": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 공고 전재와 대조했으나 2차 출처입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "2009年第128号公告 (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/announcement/287.html", "scope": "영산운무차는 2009년 제128호 공고로 지리표지 제품 보호를 받았고 범위는 영산현 11개 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Yīngshān yúnwùchá", "publisher": "thetea.app", "url": "https://thetea.app/article/yingshan-yunwucha", "scope": "춘순은 단아, 춘예는 일아일엽 초전, 춘명은 일아일엽 초전부터 일아이엽 초전까지의 원료로 만듭니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-yongchuan-xiuya": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "지역 정부 자료이며 명명 기록 원문은 직접 열람하지 못했습니다. 상표 등록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "档案里的重庆特产 | 永川秀芽", "publisher": "重庆市档案局", "url": "https://jda.cq.gov.cn/web/article/web/content_1461660512179675136.html", "scope": "영천수아는 1959년 개발됐고 1964년 진촨 교수가 이름을 확정했습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "从一片叶子到一个产业 永川秀芽", "publisher": "重庆市人民政府", "url": "https://www.cq.gov.cn/zwgk/zfxxgkzl/fdzdgknr/zdmsxx/fp/fplyzyxxgk/202203/t20220331_10574920.html", "scope": "영천수아는 2010년 지리표지 증명상표로 등록되어 중경 첫 차 지역 공공 브랜드가 됐습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-wujiatai-gong": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 표준 전재본 본문을 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "2008年第133号公告 (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/pinpai/gonggao/85-pdf.html", "scope": "오가대공차는 2008년 제133호 공고로 지리표지 제품 보호를 받았고 범위는 선은현 7개 촌입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "DB42/T 391—2024 地理标志产品 伍家台贡茶", "publisher": "湖北省市场监督管理局 (표준 전재본)", "url": "https://kkk.kqqw.com/bzgf3/BZ-A498EDE7FDF3505820241106rr.pdf", "scope": "지방표준 DB42/T 391-2024는 공아와 녹침 두 종류, 각 특급·일급과 해발 400~900m를 규정합니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-wufeng-maojian": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "상표 등록 원문은 직접 열람하지 못했습니다. 채화모첨 지리표지 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "地理标志专用标志使用人名单（第51批）", "publisher": "湖北省知识产权局", "url": "https://zscqj.hubei.gov.cn/fbjd/zc/qtzdgkwj/202510/P020251104633310527537.pdf", "scope": "오봉모첨은 지리표지 증명상표 등록번호 17790714로 관리됩니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Cǎihuā máo jiān", "publisher": "thetea.app", "url": "https://thetea.app/article/caihua-mao-jian", "scope": "채화모첨은 오봉 채화향 송봉산 남쪽 해발 600~900m를 핵심으로 하는 별도 브랜드로 소개됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-wuniuzao": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표준 전재본 본문을 확인했습니다. 복원 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB33/604-2006 地理标志产品 乌牛早茶", "publisher": "浙江省质量技术监督局 (표준 전재본)", "url": "https://www.bzfxw.com/doc/DB33604-2006/", "scope": "오우조차 지리표지 범위는 영가현 관할 구역이며 원료 품종은 가명 1호입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Wūniú zǎo", "publisher": "thetea.app", "url": "https://thetea.app/article/wuniu-zao", "scope": "오우조는 1985년 복원되고 1988년 영가오우조로 명명됐으며 2004년 원산지 보호를 받았습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-yongxi-huoqing": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "国家知识产权局第632号公告 (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/pinpai/gonggao/530-pdf.html", "scope": "용계화청은 2025년 제632호로 지리표지 제품이 됐고 범위는 낭교진 12개 행정촌입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "涌溪火青", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/13506.html", "scope": "용계화청은 2011년 9월 13일 농산물 지리표지 등록 보호를 받았습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-hadong": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "표시 기준이며 품질 등급 자체와는 구분합니다. 등재 대상은 화개면 전통 차농업 시스템입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "차산업 발전 및 차문화 진흥에 관한 법률 시행규칙 [별표 1]", "publisher": "국가법령정보센터", "url": "https://www.law.go.kr/LSW/flDownload.do?gubun=&flSeq=137895907&bylClsCd=110201", "scope": "우전은 평년 곡우 전에 채취한 1심2엽 녹차로 표시 기준이 정해져 있습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "5 new GIAHS sites are designated in China, Korea and Spain", "publisher": "FAO", "url": "https://www.fao.org/giahs/news-and-events/news/news-detail/5-new-GIAHS-sites-are-designated-in-China-Korea-and-Spain/en", "scope": "하동 전통 차농업 시스템은 2017년 FAO 세계중요농업유산으로 지정됐습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-uji": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "정의 원문은 교토부 자료 인용으로 확인했습니다. 상표 등록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "京都山城「宇治茶の郷づくり」構想", "publisher": "京都府", "url": "https://www.pref.kyoto.jp/nosan/documents/05ujisatokoso.pdf", "scope": "우지차는 교토·나라·시가·미에 4개 부현산 차를 교토부 내 업자가 부내에서 마무리한 차로 정의됩니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "京都府和束町基本計画（第２期）", "publisher": "京都府", "url": "https://www.pref.kyoto.jp/sanroso/documents/20240401_10.pdf", "scope": "우지차 지역단체상표는 4개 부현산 차를 교토부 내 업자가 우지 유래 제법으로 마무리한 녹차입니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-luanguapian": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 공고 전재와 대조했으나 2차 출처입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "关于批准对六安瓜片实施地理标志产品保护的公告(2007年第222号) (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/announcement/43.html", "scope": "육안과편은 2007년 제222호 공고로 지리표지 제품 보호를 받았고 범위는 5개 구·현 26개 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "識茶篇—詳解六安瓜片", "publisher": "紫藝茶聊", "url": "https://www.teartchat.com/%e8%ad%98%e8%8c%b6%e7%af%87-%e8%a9%b3%e8%a7%a3%e5%85%ad%e5%ae%89%e7%93%9c%e7%89%87/", "scope": "공정은 생과 살청·숙과 조형·모화·소화·노화로 이어지며 노화에서 잎에 흰 서리가 돕니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-enshi-yulu": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공고 원문은 직접 열람하지 못했습니다. 개명 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "湖北省地理标志名单", "publisher": "湖北省知识产权局", "url": "https://zscqj.hubei.gov.cn/bmdt/gxhlm/zcwd/xmrc/202201/t20220113_3963137.shtml", "scope": "은시옥로는 2007년 제48호 공고로 지리표지 제품 보호를 받았고 지방표준은 DB42/T 351-2010입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Ēnshī yùlù", "publisher": "thetea.app", "url": "https://thetea.app/article/enshi-yulu", "scope": "1936년 양윤지가 증청으로 개량하며 옥록을 옥로로 고쳤다는 서술이 있습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-baohong": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공차 기록 원문과 무형유산 공고 원문은 직접 열람하지 못했습니다. 품종 분류 근거는 2차 출처 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "宜良宝洪茶这样注解“云茶大产业”", "publisher": "中华普洱茶网", "url": "https://m.puerwang.cn/puerchaxinwen/a-29.html", "scope": "보홍차는 명 가정 연간부터 청 함풍 연간까지 공차였다고 전해지며 2016년 운남성 무형문화유산에 올랐습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "宝洪茶", "publisher": "品茗荟", "url": "https://www.pinminghui.com/lvbaike/4134.html", "scope": "보홍차는 운남의 소엽종 편형 덖음 녹차로 소개됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-yibin-zao": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했습니다. 등록 내용 전재이며 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "中外嘉宾云集共话宜宾早茶国际合作与交流", "publisher": "央广网", "url": "https://sc.cnr.cn/sc/2014dfdt/20150318/t20150318_518035006.shtml", "scope": "의빈조차는 2010년 농산물 지리표지 보호 인증을 받았고 2014년 지리표지 증명상표를 받았습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "宜宾早茶", "publisher": "中国茶叶百科", "url": "https://www.3ctea.com/yi-bin-zao-cha/", "scope": "보호 범위는 9개 현·1개 구 123개 향진 991개 촌이며 해발 600m 이하 차구입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-rizhao": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 제646호 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "日照绿茶", "publisher": "试茶么 (공고 전재)", "url": "https://m.milulu.com.cn/techan/14127.html", "scope": "일조 녹차는 2006년 3월 23일 지리표지 제품 보호를 받았고 범위는 동항·람산·거현·오련입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "日照绿茶（绿茶）：产地、制作工艺与冲泡档案", "publisher": "茶序 (공고 전재)", "url": "https://teaenc.com/tea/tea_021/", "scope": "원료 품종은 황산 군체종·용정 43·복정대백차·구갱 등 중소엽종이 제시됩니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-zijuan-taiwan": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "상업 출처이며 대만 재배 규모와 품종 동일성은 독립 확인하지 못했습니다. 자운 공식 자료이며 자권 대만 재배 근거는 아닙니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Zi Juan Purple Beauty", "publisher": "Curious Tea (상업)", "url": "https://www.curioustea.com/tea/green-tea/zi-juan-purple-beauty-2/", "scope": "대만 난터우 명간에서 운남 자권 품종으로 녹차를 만든 상업 사례가 소개됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "茶樹新品種「臺茶 25 號（紫韻）」", "publisher": "農業部 (대만 농업부)", "url": "https://www.moa.gov.tw/redirect_files.php?id=54548&file_name=qbSltvBanrijZqx8tRDjWrmE1QRn4BDpWGSlashf6gWGEqualWGEqualrgebeLPrmj9V62VXwu8F0fc6FCIkTpNKAgPWGPlusDc1CFyNzqLecQt", "scope": "대차 25호 자운은 2021년 명명된 대만 육성 자아 품종으로 자권과 다릅니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-zijuan-yunnan": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "품종권 공고 원문은 직접 열람하지 못했습니다. 신초 총함량의 원측정 조건은 별도 대조가 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "茶树特异品种“紫娟”中的花青素组分分析", "publisher": "食品科学 2012, Vol.33 No.22", "url": "https://www.sciengine.com/parse/pdf/1002-6630/AA4F71F0D6834D5FA91578FDD5CB6205.pdf", "scope": "자권은 1985년 운남성 차엽연구소 군체종 다원에서 선발됐고 2005년 식물신품종 보호를 받았습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "茶树特异品种“紫娟”中的花青素组分分析", "publisher": "食品科学 2012, Vol.33 No.22", "url": "https://www.sciengine.com/parse/pdf/1002-6630/AA4F71F0D6834D5FA91578FDD5CB6205.pdf", "scope": "2012년 분석은 자권 홍청 녹차에서 네 가지 안토시아닌 성분을 확인했고 함량은 μg/g 단위였습니다.", "confidence": "high", "anchors": [{"section": "components", "para": 0}]}]}, "green-ziyang-maojian": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "국가 지식산권국 공고 원문은 직접 열람하지 못했습니다. 공고 원문은 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "紫阳富硒茶（绿茶）：产地、制作工艺与冲泡档案", "publisher": "茶序 (2025년 제646호 공고 전재)", "url": "https://teaenc.com/tea/tea_ext_e86c42eb43/", "scope": "자양 부셀렌차 보호 범위는 자양현 20개 향진이며 품종은 자양 군체종입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "紫阳富硒茶", "publisher": "试茶么 (공고 전재)", "url": "https://m.milulu.com.cn/techan/17857.html", "scope": "공고 공정은 탄방·살청·조형·홍(초)배·조형·족건배향·선별이며 셀렌 함량 기준은 0.3mg/kg 이상입니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-dianlv": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공식 표준 정의는 확인하지 못했습니다. 제법 분류는 2차 출처 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Dian Green Tea (Dianlv)", "publisher": "Yunnan Exploration", "url": "https://www.yunnanexploration.com/dian-green-tea-dianlv.html", "scope": "전록은 운남 대엽종 홍청 녹차의 총칭이며 단일 산지 차가 아닙니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Yúnnán lǜchá", "publisher": "thetea.app", "url": "https://thetea.app/article/yunnan-lucha", "scope": "전록은 단계 건조 홍청이 중심이고 쇄청모차인 전청과 건조 방식으로 갈립니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-jinggang-cuilv": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "무형문화유산 등재 공고 원문은 직접 열람하지 못했습니다. 공정 명칭은 자료마다 조금씩 다릅니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Jǐnggāng cuì lǜ", "publisher": "thetea.app", "url": "https://thetea.app/article/jinggang-cui-lu", "scope": "정강취록은 자평 차창이 개발해 1982년 강서 8대 명차로 꼽혔고 제다 기술은 성급 무형문화유산입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "井冈翠绿属于什么茶", "publisher": "大道家园 (자료 전재)", "url": "http://www.dadaojiayuan.com/jinji/18468.html", "scope": "공정은 탄방·살청·초유·재덖음·복유·가닥 잡기·솜털 세우기·건조의 8단계로 소개됩니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-dinggudafang": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "표준 전재본 본문을 확인했습니다. 현행 표준에서는 정곡 정의가 삭제됐습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB34/T 1354—2018 地理标志产品 大方茶", "publisher": "安徽省市场监督管理局 (지방표준 전재본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_C2C3E8F5074A993020250628.pdf", "scope": "대방차 지리표지 범위는 2016년 제128호 공고로 흡현 현할 행정구역입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "DB34/T 092-1993 顶谷大方茶", "publisher": "安徽省技术监督局 (지방표준 전재본)", "url": "https://kkk.kqqw.com/bzgf/B059919E4E423278520191111jb.pdf", "scope": "옛 표준 DB34/T 092-1993은 정곡대방을 노죽포·금천 일대의 고급 편형 녹차로 정의합니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-dingjun-mingmei": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 감정 연도는 1990년과 1991년으로 갈립니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "关于批准对汉中仙毫实施地理标志产品保护的公告(2007年第178号)", "publisher": "农民合作社服务网 (공고 전재)", "url": "https://www.171001.com/announcement/210.html", "scope": "한중선호는 2007년 제178호 공고로 지리표지 보호를 받았고 범위는 112개 향진입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "定军茗眉是什么绿茶", "publisher": "买购APP (자료 전재)", "url": "https://m.maigoo.com/citiao/1002124.html", "scope": "정군명미는 복정대백·용정장엽·자양군체종 원료로 개발됐고 1990년 전후 감정을 거쳤습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-jingan-baicha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표준 전재본 본문을 확인했습니다. 2012년 공고 원문은 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB36/T 712-2018 地理标志产品 靖安白茶", "publisher": "江西省质量技术监督局 (지방표준 전재본)", "url": "https://m.ichabaike.com/d/file/content/202503/30/67e8dfa117439.pdf", "scope": "정안 백차 보호 범위는 정안현 5개 향진이며 해발 400m 이상 산지가 조건입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "靖安白茶", "publisher": "试茶么 (공고 전재)", "url": "https://m.milulu.com.cn/techan/13921.html", "scope": "표준은 정안 백차를 백화 품종 신초로 만든 녹차로 정의합니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-zhengan-baicha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 표준 전재본 본문을 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "2011年第69号公告 (전재)", "publisher": "农民合作社服务网", "url": "https://www.171001.com/pinpai/gonggao/82-pdf.html", "scope": "정안 백차는 2011년 제69호 공고로 보호받았고 범위는 정안현 19개 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "DB52/T 835—2015 地理标志产品 正安白茶", "publisher": "贵州省市场监督管理局 (지방표준 전재본)", "url": "https://www.3ctea.com/wp-content/uploads/2024/06/db52t8352015-zheng-an-bai-cha.pdf", "scope": "표준 DB52/T 835-2015는 정안 백차를 백엽1호 백화 싹으로 만든 녹차로 정의합니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-zhuji-majian": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "감정 기록 원문은 직접 열람하지 못했습니다. 공정 횟수는 브랜드 자료 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Zhūjì mǎ jiàn", "publisher": "thetea.app", "url": "https://thetea.app/zh-cn/article/zhuji-ma-jian", "scope": "마검차는 1990년대 창제해 1999년 품질 평가와 성급 신제품 감정을 받았습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "马剑茶是哪里的特产", "publisher": "展庭百科汇 (자료 전재)", "url": "https://www.zhantingshejigs.com/zhjj/20859.html", "scope": "마검차는 세 번 말리고 네 번 덖는 삼홍사초 공정으로 소개됩니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-jukro": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "명인 지정 공고 원문은 도청 보도로 확인했습니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "경상남도 식품명인 신규 지정", "publisher": "경상남도", "url": "https://www.gyeongnam.go.kr/board/view.gyeong?menuCd=DOM_000000135001002000&boardId=BBS_0000049&dataSid=42060269", "scope": "죽로차는 대나무 아래 재배해 향을 입히는 기법의 차로 식품명인 제30-가호 지정 품목입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "우리 고장 대표 브랜드 <5> 하동녹차", "publisher": "국제신문", "url": "https://kookje.co.kr/news2011/asp/newsbody.asp?code=0300&key=20120305.22014193622", "scope": "하동녹차는 2003년 5월 2일 지리적표시 제2호로 등록됐고 죽로는 그 자체로 지리적표시가 아닙니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-zhuyeqing": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표준 전재본 본문을 확인했습니다. 상표 심결 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "DB5111/T 7—2021 地理标志产品 峨眉山茶", "publisher": "乐山市市场监督管理局 (지방표준 전재본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_3E7BCBB577CE3B0C20250812.pdf", "scope": "아미산차 지리표지 범위는 낙산시 11개 구·현이며 편형 녹차로 정의됩니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "茶界茅台竹叶青", "publisher": "知乎专栏", "url": "https://zhuanlan.zhihu.com/p/101832029", "scope": "죽엽청 상표는 1999년 특정 기업이 독점 사용권을 인정받았다는 경위가 전해집니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-zunyi-maofeng": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "연구소 창제 기록 원문은 직접 열람하지 못했습니다. 수상 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Zūnyì máofēngchá", "publisher": "thetea.app", "url": "https://thetea.app/article/zunyi-maofengcha", "scope": "준의모봉은 1974년 귀주성 차엽연구소가 준의회의를 기념해 창제했습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "遵义毛峰", "publisher": "超赞特产网 (자료 전재)", "url": "https://techan.isgoodgood.com/guizhou-techan/zunyi-techan/22932.html", "scope": "준의모봉은 미담현에서 복정대백차 원료로 만들며 1983년 부급 우수제품상을 받았습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-jungjak": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "법령 별표 원문을 확인했습니다. 하동 관습 기준의 1차 출처는 별도 확인이 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "차산업 발전 및 차문화 진흥에 관한 법률 시행규칙 [별표 1]", "publisher": "국가법령정보센터", "url": "https://www.law.go.kr/LSW/flDownload.do?gubun=&flSeq=137895907&bylClsCd=110201", "scope": "표시기준은 중작을 5월에 채취한 1심3엽 녹차로 정합니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Korean Tea Grades", "publisher": "KTeaShop", "url": "https://kteashop.com/pages/korean-tea-grades", "scope": "표시기준은 녹차에만 적용되며 채취 시기와 지역 표시를 요구합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-cangshan-xuelv": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "1959년 시제 기록과 연도가 갈립니다. 원전 본문은 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Cāngshān xuě lǜ", "publisher": "thetea.app", "url": "https://thetea.app/article/cangshan-xue-lu", "scope": "창산설록은 하관차창이 개발한 현대 명차로 1964년 정형화됐다고 소개됩니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "苍山雪绿", "publisher": "彻茶到底 (中国茶图鉴 전재)", "url": "https://www.teaspedia.com/tea/tb-34", "scope": "원료는 운남 쌍강 맹고 대엽종이며 대리 창산 기슭에서 만듭니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-caihua-maojian": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "증명상표 등록 공고 원문은 직접 열람하지 못했습니다. 상표 현재 유효 여부는 별도 확인이 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "湖北五峰实施茶叶加工能源替代工程的做法和成效", "publisher": "五峰土家族自治县茶叶工作领导小组 (茶和天下网)", "url": "https://tea.zjol.com.cn/201905/t20190514_10121303.shtml", "scope": "오봉모첨은 2017년 지리표지 증명상표로 승인됐고 채화모첨은驰名商标 브랜드입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "湖北省优势商标名录", "publisher": "湖北省人民政府", "url": "http://www.hubei.gov.cn/pphb/202405/t20240508_5184074.shtml", "scope": "호북성 명단은 오봉모첨을 지리표지 상표로, 등록번호 17790714로 기록합니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-qiandao-yuye": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "명명 기록 원문은 직접 열람하지 못했습니다. 2007년 지리표지 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Qiāndǎo yù yè", "publisher": "thetea.app", "url": "https://thetea.app/article/qiandao-yu-ye", "scope": "천도옥엽은 1982년 창제하고 1983년 장만방이 명명했습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "2021年淳安县知识产权服务万里行工作汇报", "publisher": "浙江知识产权在线", "url": "https://zscqyjs.zjamr.zj.gov.cn/api/othing/cms/tzggDetail/2/93c95d01e5844383896c2ef915967f54.html", "scope": "천도옥엽은 지리표지 증명상표 보호 대상이며 순안현이 관리합니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-tianmu-qingding": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "등록 공고 원문은 전재본으로 확인했습니다. 복원 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "天目青顶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/20711.html", "scope": "천목청정은 2012년 농산물 지리표지로 등록됐고 보호 범위는 임안 16개 향진 78개 촌으로 제시됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Tiānmù qīngdǐng", "publisher": "thetea.app", "url": "https://thetea.app/article/tianmu-qingding", "scope": "천목청정은 1979년 천목운무차를 복원하며 붙인 이름으로 소개됩니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-tianmuhu-baicha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "국가 지식산권국 공고 원문은 직접 열람하지 못했습니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "天目湖白茶（绿茶）档案", "publisher": "茶序 (2025년 제640호 공고 전재)", "url": "https://teaenc.com/tea/tea_gi_8974da6e36/", "scope": "천목호 백차 보호 범위는 율양시 8개 진이며 2025년 제640호 공고에 올랐습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "天目湖白茶", "publisher": "陈瑞轩 (등록 내용 전재)", "url": "https://www.chenruixuan.com/archives/20250803/tianmuhubaicha.html", "scope": "천목호 백차는 2010년 4월 16일 농산물 지리표지로 등록됐습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-tianzun-gongya": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "상표 등록 공고 원문은 직접 열람하지 못했습니다. 공정 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Tiānzūn gòngyá", "publisher": "thetea.app", "url": "https://thetea.app/article/tianzun-gongya", "scope": "천존공아 복원 연도는 1985년과 1987년으로 갈리고 2013년 증명상표가 등록됐습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}, {"title": "天尊贡芽", "publisher": "试茶么 (자료 전재)", "url": "https://m.milulu.com.cn/techan/19201.html", "scope": "천존공아는 반홍·반덖음 녹차로 일아일엽 초전 원료를 씁니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-tianzhu-jianhao": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "심사 기록 원문은 직접 열람하지 못했습니다. 창제자 회고 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Tiānzhù jiàn háo", "publisher": "thetea.app", "url": "https://thetea.app/zh-cn/article/tianzhu-jian-hao", "scope": "천주검호는 1985년 진촨 지도 아래 정명되고 전국 10대 신명차에 올랐습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "天柱剑毫有什么历史渊源", "publisher": "饮茶吧 (자료 전재)", "url": "https://www.yinchaba.com/fenlei/lvcha/12144.html", "scope": "창제 공정은搭과 제호를 더하고 건조를 세 차례 나누는 방식입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 1}]}]}, "green-tiantai-yunwu": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했습니다. 2차 출처이며 지방지 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Tiāntáishān yúnwùchá", "publisher": "thetea.app", "url": "https://thetea.app/article/tiantaishan-yunwucha", "scope": "천태산 운무차는 2010년 지리표지 증명상표로 등록됐고 보호 지역은 천태현 15개 향진·가도입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Tiantai Yunwu Tea", "publisher": "smalltownchina.com", "url": "https://smalltownchina.com/tiantai/tea/", "scope": "주봉 화정산은 해발 1,098m이며 그 일대 차는 화정 운무차로도 불립니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-qingcheng-xueya": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "창제 기록 원문은 직접 열람하지 못했고 1959년설도 있습니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Qīngchéng xuě yá", "publisher": "thetea.app", "url": "https://thetea.app/article/qingcheng-xue-ya", "scope": "청성설아는 1958년 국영 관현차장에서 창제됐다는 서술이 널리 있습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "都江堰茶叶", "publisher": "中国茶叶百科", "url": "https://www.3ctea.com/du-jiang-yan-cha-ye/", "scope": "도강언차 농산물 지리표지 보호 범위는 도강언시 12개 향진이며 청성설아는 그 안의 제품입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-chunseol": {"checked": "2027-01-02", "confidence": "high", "uncertainty": {"ko": "공식 지역 자료이며 생산자 기록 원문은 직접 열람하지 못했습니다. 같은 공식 자료의 다른 주장이며 별도 생산 기록은 확인하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "무등산춘설차", "publisher": "광주광역시 무등산웹생태박물관", "url": "https://geopark.gwangju.go.kr/gallery.do?M=020100000000&S=S03&b_code=0000000011&b_list=16&cg_code=MUD05&keyField=&keyWord=&list_no=133&mod=view&nPage=1", "scope": "무등산 춘설차는 허백련이 1946년 차밭을 인수해 삼애다원을 열면서 시작됐고 이름은 나대경 시구에서 왔습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "무등산춘설차", "publisher": "광주광역시 무등산웹생태박물관", "url": "https://geopark.gwangju.go.kr/gallery.do?M=020100000000&S=S03&b_code=0000000011&b_list=16&cg_code=MUD05&keyField=&keyWord=&list_no=133&mod=view&nPage=1", "scope": "춘설차밭은 증심사 북쪽 99,174㎡이며 곡우부터 입하 무렵 첫 순을 땁니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-kaga-boucha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공식 전통식품 자료입니다. 상표 등록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "加賀棒茶（かがぼうちゃ）", "publisher": "農林水産省", "url": "https://www.maff.go.jp/j/keikaku/syokubunka/traditional-foods/menu/kaga_botya.html", "scope": "카가보우차는 1902년 가나자와 차상 하야시야 신베이가 줄기를 덖어 판매한 데서 시작됐습니다.", "confidence": "high", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "捨てていた茎が一転ブランドに", "publisher": "朝日新聞", "url": "https://www.asahi.com/articles/ASR860329R83PISC00X.html", "scope": "카가보우차는 2020년 지역단체상표로 등록됐고 이시카와현 안에서 줄기차로마무리 가공한 차입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-karigane": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "업계·협회 정의 원문은 직접 열람하지 못했습니다. 2차 출처이며 지역별 사용 범위는 제품 표기를 확인해야 합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "茎茶とかりがねの違い", "publisher": "お茶時間", "url": "https://ochajikan1.com/178/", "scope": "카리가네는 교쿠로·가부세차 등 고급 차의 줄기를 가리키는 이름으로 쓰입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "かりがね茶の魅力", "publisher": "nightskyinfo.com", "url": "https://nightskyinfo.com/howto/kariganecha-85448/", "scope": "시라오레는 규슈 등에서 줄기차를 부르는 지역 명칭입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-kamairicha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "학술지 논문이며 현재 생산량 통계는 별도 확인이 필요합니다. 표시기준 원문은 인용으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "傾斜釜でつくられる釜炒り茶", "publisher": "茶業研究報告", "url": "https://agriknowledge.affrc.go.jp/RN/2030920738.pdf", "scope": "카마이리차는 증청 대신 솥에서 덖어 산화효소를 멈추며 우레시노 경사솥과 구마모토·미야자키 아오야기 제법이 있습니다.", "confidence": "high", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "製法と種類をやさしく整理", "publisher": "プチデミー (일본차업중앙회 기준 인용)", "url": "https://puchidemy.com/apps/nihoncha/text/2/", "scope": "카마이리 옥록차는 센차 공정의 증청을 덖음으로 바꿔 곡옥 모양으로 만든 차로 정의됩니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-kabusecha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표시기준 원문은 인용으로 확인했습니다. 수치는 2024년산 기준입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "かぶせ茶とは？", "publisher": "カテキンのこと (일본차업중앙회 기준 인용)", "url": "https://katekin.214mpv.com/1519", "scope": "카부세차 표시기준은 채취 전 7일 정도 덮은 차밭 잎을 센차와 같이 만든 차입니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "三重県｜農産園芸：茶業の振興", "publisher": "三重県", "url": "https://www.pref.mie.lg.jp/NOUSAN/HP/77019045892.htm", "scope": "미에현 카부세차 생산량은 전국 1위로 약 59%를 차지하고 북세 지역이 중심입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-konacha": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표시기준 원문은 직접 열람하지 못했습니다. 2차 출처입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "粉茶", "publisher": "Wikipedia (일본어)", "url": "http://ja.wikipedia.org/wiki/粉茶", "scope": "코나차는 센차 제조 공정에서 나온 가루 모양 조각을 모은 차이며 말차·분말차와 다릅니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "Konacha: The Japanese Powder Tea", "publisher": "foodinjapan.org", "url": "https://www.foodinjapan.org/japan/tea/konacha/", "scope": "아가리는 초밥집에서 차를 부르는 은어이며 코나차가 흔히 쓰입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-kolkhida": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "상업·생산자 자료이며 품종 등록 원문은 직접 열람하지 못했습니다. 초기 도입 연도는 자료마다 다릅니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Georgian Tea Cultivars", "publisher": "Georgian Tea Makers", "url": "https://georgianteamakers.com/knowledge-base/georgian-tea-cultivars/", "scope": "콜히다는 1950~1970년대에 육성된 조지아 차 품종입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Georgian tea: Soviet plantations, forest gardens and revival", "publisher": "RealiTea", "url": "https://realitea.eu/georgia-tea-producer/", "scope": "1893년 류쥔저우가 차크비에서 조지아 차 상업 재배를 본격화했습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-kukicha": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표시기준 원문은 인용으로 확인했습니다. 상업 자료이며 표시기준 원문은 인용으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Kukicha vs Hojicha", "publisher": "Prefectures Tea", "url": "https://www.prefecturestea.com/learn/kukicha-vs-hojicha", "scope": "쿠키차는 센차·교쿠로마무리 가공에서 분리한 줄기를 모은 차이며 덖으면 줄기 호지차가 됩니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "茎茶・粉茶・芽茶の違い", "publisher": "FAR EAST TEA COMPANY", "url": "https://fareastteacompany.com/ja/blogs/fareastteaclub/tea-types-kukicha-konacha-mecha", "scope": "보차는 표시기준에서 줄기차와 나란히 쓰이나 이시카와현에서는 덖은 줄기차를 가리킵니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-thainguyen": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 결정 원문은 직접 열람하지 못했습니다. 2025년 행정 개편 뒤 명칭은 별도 확인이 필요합니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Tan Cuong Tea Hills", "publisher": "govietnam.travel", "url": "https://govietnam.travel/en/destination/tan-cuong-tea-hill-en/", "scope": "떤끄엉 차는 2007년 9월 20일 결정 제1144호로 지리표시가 등록됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Tea products bearing Tan Cuong GI further promoted", "publisher": "Vietnam Economic News", "url": "https://ven.congthuong.vn/tea-products-bearing-tan-cuong-gi-further-promoted-51010.html", "scope": "떤끄엉 지리표시는 여섯 개 사에서 재배·가공·포장한 차에 적용됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-taishan-nver": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "지방지 자료이며 원전은 직접 열람하지 못했습니다. 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "泰山女儿茶", "publisher": "山东地情档案", "url": "https://shandong-chorography.org/database/b9/section/9-newsite-3506/article/441/", "scope": "명대 여아차는 청동나무 싹 음료였고 차나무 재배는 1960년대 중반부터입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Tàishān lǜchá", "publisher": "Tea Community", "url": "https://tea.community/en-US/encyclopedia/taishan-lucha", "scope": "태산 녹차는 2012년 농산물 지리표지, 2025년 제646호 지리표지 제품이며 범위는 태안시 전역입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-taishun-sanbeixiang": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "제640호 공고 원문은 전재로 확인했습니다. 협정 명단 자료입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "泰顺三杯香（绿茶）", "publisher": "茶序 (공고 전재)", "url": "https://teaenc.com/tea/tea_ext_8504fac9c8/", "scope": "삼배향차 보호 범위는 태순현 현 관할 구역이며 해발 200m 이상 산지 기준이 있습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "中欧地理标志协定", "publisher": "商务部知识产权公共服务", "url": "http://ipr.mofcom.gov.cn/hwwq_2/chn_eu_gi/chn/chn-cat-02-1.8.html", "scope": "태순삼배향차는 중·유럽 지리표시 협정 명단에 오르고 신청인은 태순현 차업협회입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-houkui": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "국가표준 원문은 직접 열람하지 못했습니다. 비물질문화유산 자료 인용이며 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Tàipíng hóu kuí", "publisher": "thetea.app", "url": "https://thetea.app/article/taiping-hou-kui", "scope": "태평후괴 핵심 산지는 후갱·후강·안가이며 법정 범위는 황산구 전역입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "太平猴魁：两叶一芽、三烘工艺", "publisher": "茶与境", "url": "https://cha.mahacinasthana.com/chaye/lvcha/minglu/tai-ping-hou-kui/", "scope": "1900년 왕규성이 일아이엽을 골라 만든 차에서 태평후괴 이름이 형성됐습니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-tencha": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표시기준 원문은 인용으로 확인했습니다. 상업 자료이며 통계 원문은 인용으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "碾茶", "publisher": "Wikipedia (일본어, 표시기준 인용)", "url": "http://ja.wikipedia.org/wiki/碾茶", "scope": "텐차는 채취 전 2~3주 덮은 잎을 증청해 비비지 않고 건조한 차입니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "てん茶（碾茶）とは？", "publisher": "森尾園 (농림수산성 자료 인용)", "url": "https://www.morioen.jp/blog/2026/12/14/181657", "scope": "텐차 주요 산지는 가고시마·교토·시즈오카입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-banan-yinzhen": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "지역 정부 자료입니다. 생산자 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "档案里的重庆特产 | 巴南茶叶", "publisher": "重庆市档案局", "url": "https://jda.cq.gov.cn/web/article/web/content_1461673786057121792.html", "scope": "파남은침은 1995년 정명됐고 이성진 백상산이 원산지입니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Bānán yín zhēn", "publisher": "thetea.app", "url": "https://thetea.app/article/banan-yin-zhen", "scope": "원료 등급은 단아, 일아일엽 초전, 일아일엽, 일아이엽으로 나뉩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-bashan-queshe": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "생산 기록 원문은 직접 열람하지 못했고 1987년 연제설도 있습니다. 등록 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Bā shān què shé", "publisher": "thetea.app", "url": "https://thetea.app/article/ba-shan-que-she", "scope": "파산작설은 1985년 창제, 1987년 생산, 1989년 상표 등록으로 소개됩니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "巴山雀舌", "publisher": "百度百科", "url": "https://baike.baidu.com/item/%E5%B7%B4%E5%B1%B1%E9%9B%80%E8%88%8C/1141577", "scope": "만원 토양 셀레늄은 0.28~0.51μg/g로 소개되고 만원 부셀렌차 지리표시는 2010년 등록됐습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-pingli-nuwa": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했고 등록일 표기가 갈리는 자료도 있습니다. 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "平利女娲茶", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/17831.html", "scope": "평리여와차는 2010년 농산물 지리표지로 등록됐고 범위는 11개 향진 50개 촌입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Pínglì Nǚwā chá", "publisher": "thetea.app", "url": "https://thetea.app/article/pingli-nuwa-cha", "scope": "은봉·운무·모첨은 원료 비율과 외형이 다른 세 등급입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-pingshui-rizhu": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했습니다. 상업 자료이며 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Píngshuǐ rìzhù chá", "publisher": "thetea.app", "url": "https://thetea.app/article/pingshui-rizhu-cha", "scope": "평수일주차는 2019년 1월 17일 농산물 지리표지 AGI02540으로 등록됐습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Keqiao · Tea Origins", "publisher": "MyTeaPal", "url": "https://www.myteapal.com/tea-origins/keqiao", "scope": "평수일주와 평수주차는 이름이 겹치나 다른 제품입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-pujiang-queshe": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "공고 원문은 직접 열람하지 못했습니다. 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Pújiāng què shé", "publisher": "thetea.app", "url": "https://thetea.app/article/pujiang-que-she", "scope": "포강작설은 2008년 지리표지 제품 보호를 받았고 범위는 포강현 전역입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "蒲江雀舌", "publisher": "thetea.app (중국어판)", "url": "https://thetea.app/zh-cn/article/pujiang-que-she", "scope": "특급은 2.5cm 이하 단아, 일급은 일아일엽 초전, 이급은 일아이엽입니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-kanghe": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했습니다. 신문 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Kānghé chá", "publisher": "thetea.app", "url": "https://thetea.app/article/kanghe-cha", "scope": "강화차는 2012년 제작 기예가 광동성 무형문화유산에 올랐고 2023년 국가 지리표지 증명상표로 등록됐습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "千年茗香今更盛 贡茶走进百姓家", "publisher": "河源日报 (2023-12-29)", "url": "http://epaper.hyrbnews.cn/resfile/2023-12-29/11/hyrbs-20231229-011.pdf", "scope": "전통 공정은 중소엽 신초를 선별해 살청·유념·초홍·포유·복홍·휘과·재선별하며 볶은 쌀 향이 특징으로 소개됩니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-hanzhong-xianhao": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "공고 원문은 전재본으로 확인했습니다. 표준 전재본 본문을 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "关于批准对汉中仙毫实施地理标志产品保护的公告(2007年第178号)", "publisher": "农民合作社服务网 (공고 전재)", "url": "https://www.171001.com/announcement/210.html", "scope": "한중선호는 2007년 제178호 공고로 보호받았고 범위는 8개 현의 112개 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "DB61/T 1412—2021 地理标志产品 汉中仙毫", "publisher": "陕西省市场监督管理局 (지방표준 전재본)", "url": "https://bzw.kqqw.com/BBBW/BZXZ_6CC886C790C1B01C20250813.pdf", "scope": "표준 DB61/T 1412-2021은 한중선호를 탄청·살청·이조·조형·제호·홍건·정선으로 만든 미편형 녹차로 정의합니다.", "confidence": "high", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-hainan": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "품종 심정 공고 원문은 직접 열람하지 못했습니다. 2차 출처 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "冠诸黎山的水满茶，怎么变成了一杯红茶", "publisher": "椰岛春秋", "url": "https://www.hiyedao.com/index.php/archives/419/", "scope": "해남 대엽종은 1984년 화차 16호로 인정됐고 수만 야생 대엽종의 폴리페놀 고함량이 보고됐습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Shuǐmǎn chá", "publisher": "thetea.app", "url": "https://thetea.app/zh-tw/article/shuiman-cha", "scope": "수만차는 녹차와 홍차 두 갈래가 있으며 오지산 홍차 지리표지와 같은 제품이 아닙니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-xiazhou-bifeng": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "등록 공고 원문은 직접 열람하지 못했습니다. 등록 공고 원문은 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Xiázhōu bìfēng", "publisher": "thetea.app", "url": "https://thetea.app/article/xiazhou-bifeng", "scope": "협주벽봉은 1979년 개발해 1983년 명명됐고 2017년 지리표지로 등록됐습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "峡州碧峰_湖北省宜昌市夷陵区茶叶特产", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/38788.html", "scope": "보호 범위는 이릉구 네 향진이며 2017년 제2520호 공고로 등록됐습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-huiming": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "수상 기록 원문은 직접 열람하지 못했습니다. 지리표지 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Huìmíngchá", "publisher": "thetea.app", "url": "https://thetea.app/article/huimingcha", "scope": "혜명차는 1915년 파나마 박람회 금질장을 받았고 1979년 생산이 재개됐습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "惠明茶介绍-惠明茶是什么茶", "publisher": "jiutea.com (자료 전재)", "url": "https://jiutea.com/hao/huimingcha/", "scope": "혜명차는 2010년 국가 지리표지 보호제품이 됐고 핵심 산지는 적목산 혜명사 일대입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-hojicha": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "표시기준 원문은 인용 경유로 확인했습니다. 상업 해설 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "ほうじ茶", "publisher": "Wikipedia (일본어판)", "url": "https://ja.wikipedia.org/wiki/%E3%81%BB%E3%81%86%E3%81%98%E8%8C%B6", "scope": "일본차업중앙회 표시기준은 호지차를 센차·반차 등을 강한 불로 덖어 만든 차로 정의합니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "ほうじ茶とは？ 緑茶・番茶との違い、カフェイン、味といれ方", "publisher": "FOODBOAT by マルイ物産", "url": "https://foodboat.jp/view/page/tea-hojicha", "scope": "가리가네는 교토에서 줄기차를 부르는 이름이고 줄기를 덖은 것은 가리가네 호지차로 구분됩니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-hongan-laojunmei": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "승인 공고 원문은 직접 열람하지 못했습니다. 개발 연도는 자료마다 갈립니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "跟着唐艺，吃在红安！", "publisher": "湖北日报", "url": "https://news.hubeidaily.net/mobile/c_3398193.html", "scope": "노군미차는 2011년 7월 지리표지 제품으로 보호받기 시작했습니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "红安县老君眉茶场 用笨功夫守住 有机茶本真味道", "publisher": "中国茶叶流通协会", "url": "https://www.ctma.com.cn/hangyeyaowen/84208.html", "scope": "홍안노군미는 1998년부터 표준 탐색을 이어 왔고 차원은 해발 600~800m로 소개됩니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-gunpowder": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표준 원문은 직접 열람하지 못했습니다. 2차 백과 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "píngshuǐ zhūchá", "publisher": "thetea.app", "url": "https://thetea.app/article/pingshui-zhucha", "scope": "평수주차는 소흥 평수를 중심으로 한 둥근 덖음 녹차이며 건파우더로 수출됐습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Gunpowder tea", "publisher": "Wikipedia (영어판)", "url": "https://en.wikipedia.org/wiki/Gunpowder_Tea", "scope": "건파우더는 절강을 중심으로 대만·인도네시아 등에서도 생산되는 알갱이형 차입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-huanggangshan-yulv": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "등록 공고 원문은 전재본으로 확인했습니다. 공고 원문은 전재본으로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "黄岗山玉绿_江西省上饶市铅山县茶叶特产", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/14090.html", "scope": "황강산옥록은 2013년 농산물 지리표지로 등록됐고 범위는 연산현 여섯 향진입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "黄岗山玉绿地理标志查询", "publisher": "知识产权信息网 (공고 전재)", "url": "https://www.zscqxxw.com/tool/dlbz/id1535.html", "scope": "등급은 운호부터 운편까지 일곱 등급이며 공정은 탄청·살청·유념·초건·선별입니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "green-maofeng": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "창제 기록 원문은 직접 열람하지 못했습니다. 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Huángshān máo fēng", "publisher": "thetea.app", "url": "https://thetea.app/zh-cn/article/huangshan-mao-feng", "scope": "황산모봉은 1875년 사정안이 창제한 것으로 소개됩니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "黄山毛峰：黄山产地、烘青工艺、风味与冲泡", "publisher": "茶与境", "url": "https://cha.mahacinasthana.com/chaye/lvcha/minglu/huang-shan-mao-feng/", "scope": "보호 범위는 황산시 일곱 구·현이며 홍청 녹차로 정의됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-fukamushi": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표시기준 원문은 인용 경유로 확인했습니다. 발상지 문헌은 확인되지 않았습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "深蒸し茶", "publisher": "Wikipedia (일본어판)", "url": "http://ja.wikipedia.org/wiki/深蒸し茶", "scope": "후카무시는 보통 60~100초 안팎 증청하며 180초까지는 특증으로 구분되기도 합니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "深蒸し茶とは？煎茶の2倍以上蒸す製法と色や味の違い", "publisher": "カテキンのこと", "url": "https://katekin.214mpv.com/1488", "scope": "제법은 마키노하라 대지 일대에서 확립됐으나 발상지는 특정되지 않았습니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-funmatsu": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표시기준 원문은 인용 경유로 확인했습니다. 상업·해설 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "粉末茶", "publisher": "Wikipedia (일본어판)", "url": "http://ja.wikipedia.org/wiki/粉末茶", "scope": "표시기준은 분말차를 차를 분쇄기로 분말로 만든 것으로 정의하고 말차·분차와 구분합니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "Funmatsucha: powdered green tea that is not matcha", "publisher": "jimmybraun.org", "url": "https://jimmybraun.org/matcha/en/how-to-choose-matcha/funmatsucha-green-tea-powder", "scope": "말차는 텐차만 원료로 하며 그 밖의 잎 가루는 분말차로 구분됩니다.", "confidence": "low", "anchors": [{"section": "processDrink", "para": 0}]}]}, "green-songluo": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "연대는 자료마다 갈립니다. 표준 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Sōngluó chá", "publisher": "thetea.app", "url": "https://thetea.app/article/songluo-cha", "scope": "송라차는 명대 대방 승려의 덖음 제법과 연결되며 2012년 지리표지 보호를 받았습니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}, {"title": "徽州的茶（上）", "publisher": "新安晚报", "url": "https://epaper.ahwang.cn/xawb/20260506/html/content_20260506009001.htm", "scope": "보호 범위는 휴녕현 열두 향진으로 소개됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "green-gelao-yucui": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "상표 공고 원문은 직접 열람하지 못했습니다. 공고 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Gēlǎo yù cuì", "publisher": "thetea.app", "url": "https://thetea.app/article/gelao-yu-cui", "scope": "흘로옥취는 도진의 편형 녹차 브랜드이며 2015년 귀주성 저명상표로 소개됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Dàozhēn lǜchá", "publisher": "Tea Community", "url": "https://tea.community/en-US/encyclopedia/daozhen-lucha", "scope": "도진녹차는 2015년 제44호 공고로 보호받았고 해발 600~1,200m가 기준입니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "white-gongmei": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표준 원문은 해설 경유로 확인했습니다. 기원 기록 원문은 직접 열람하지 못했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Gongmei vs Shoumei: Which White Tea Grade to Choose", "publisher": "minteashop.com (표준 해설)", "url": "https://minteashop.com/chinese-tea-blog/gongmei-vs-shoumei/", "scope": "국가표준은 공미를 군체종 어린 싹으로, 수미를 대백·수선·군체종 싹이나 잎으로 구분합니다.", "confidence": "medium", "anchors": [{"section": "processDrink", "para": 0}]}, {"title": "传统白茶、再加工白茶的分类产地详解", "publisher": "fdbcha.com (자료 전재)", "url": "https://www.fdbcha.com/zhishi/tea_94.html", "scope": "전통 공미는 건양 장돈 남갱의 채차로 만든 소백에서 비롯됐다고 소개됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "white-aged": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표준 원문은 해설 경유로 확인했습니다. 민간 표현의 기원은 확정되지 않았습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "老白茶｜陈化期口径", "publisher": "找找茶·茶百科", "url": "https://zzctea.com/wiki/article/a64946-lao-bai-cha.html", "scope": "노백차는 백차의 시간 차원 형태이며 3년 이상은 민간 기준입니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "老白茶：一年茶三年药七年宝", "publisher": "老茶白皮书", "url": "https://www.mulanteastory.cn/laotea/lao-baicha.html", "scope": "'1년은 차, 3년은 약, 7년은 보배'는 민간 표현이며 국가표준은 장기 보관을 허용합니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "white-lingyun-baihao": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "승인 공고 원문은 전재본으로 확인했습니다. 품종 인정 연도는 자료마다 갈립니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "凌云白毫茶_广西壮族自治区百色市凌云县茶叶特产", "publisher": "试茶么 (등록 내용 전재)", "url": "https://m.milulu.com.cn/techan/15876.html", "scope": "능운백호차는 2005년 지리표지 제품으로 보호받았고 녹차류로 소개됩니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Língyún lǜchá", "publisher": "thetea.app", "url": "https://thetea.app/article/lingyun-lucha", "scope": "능운백호종은 화차 26호 대엽종으로 여섯 다류를 만들 수 있다고 소개됩니다.", "confidence": "low", "anchors": [{"section": "historyCulture", "para": 0}]}]}, "white-darjeeling": {"checked": "2027-01-02", "confidence": "medium", "uncertainty": {"ko": "다원 수는 보고서 시점 기준입니다. 2차 백과 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Darjeeling tea, India", "publisher": "FAO", "url": "http://www.fao.org/docrep/013/i1592e/i1592e03.pdf", "scope": "다즐링차는 87개 다원에서 생산되며 2004년 인도 최초 GI로 등록됐습니다.", "confidence": "high", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "Darjeeling tea", "publisher": "Wikipedia (영어판)", "url": "https://en.wikipedia.org/wiki/Darjeeling_tea", "scope": "다즐링에서는 홍차가 중심이며 일부 다원이 백차·녹차·우롱차를 만듭니다.", "confidence": "medium", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "white-dongpian": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "상업·해설 경유입니다. 상업 해설 경유입니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "福鼎白茶的四季韵律：从春茶到冬茶的全方位品鉴", "publisher": "翠府石记", "url": "https://www.cflsj.cn/y/KAeO.html", "scope": "복정 동편은 싹 없이 잎으로 이뤄진 겨울 백차로 소개됩니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "冬片是烏龍嗎？深入解析冬片茶的秘密", "publisher": "懂王問答", "url": "https://www.dongwangask.com/ask/1758137187185205", "scope": "대만 동편은 겨울 뒤 다시 돋은 싹으로 만드는 우롱차로 복건 동편 백차와 다릅니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}]}, "white-mudanwang": {"checked": "2027-01-02", "confidence": "low", "uncertainty": {"ko": "표준 원문은 직접 열람하지 못했습니다. 표준 원문은 해설 경유로 확인했습니다.", "en": "Some details rest on secondary sources and need primary-source confirmation; disputed points are noted in the Korean text."}, "sources": [{"title": "Mǔdān wáng", "publisher": "thetea.app", "url": "https://thetea.app/article/mudan-wang", "scope": "목단왕은 특급 백목단의 민간·시장 호칭이며 국가표준 등급명이 아닙니다.", "confidence": "low", "anchors": [{"section": "originTerroir", "para": 0}]}, {"title": "白牡丹茶：一芽一二叶、等级、毫香花香与冲泡", "publisher": "茶与境", "url": "https://cha.mahacinasthana.com/chaye/baicha/minglu/bai-mu-dan/", "scope": "국가표준은 백목단을 대백·수선 품종 일아일·이엽으로 정의하고 네 등급으로 나눕니다.", "confidence": "medium", "anchors": [{"section": "historyCulture", "para": 0}]}]}};
  function teaSrcLabel(tpl, n, o) {
    return String(tpl).replace("{n}", n).replace("{o}", o);
  }

  function teaSourcesHtml(item, citeCounts) {
    var L10 = SRC_L10N[lang] || SRC_L10N.en;
    var rec = TEA_SOURCES[item.id];
    var confWord = function (c) { return c === "high" ? L10[3] : c === "low" ? L10[5] : L10[4]; };
    if (!rec) {
      return '<div class="detail tea-sources"><h4 class="tea-src-head"><span>' + esc(L10[0]) + "</span> " +
        '<span class="tea-src-meta">' + esc(L10[7]) + " · " + esc(L10[8]) + "</span></h4></div>";
    }
    var unc = rec.uncertainty[lang] || rec.uncertainty.en;
    var items = rec.sources.map(function (src, i) {
      var n = i + 1;
      var occ = citeCounts ? (citeCounts[i] || 0) : (src.anchors || []).length;
      var num = "";
      if (!occ) {
        num = '<span class="tea-src-num">[' + n + "]</span> ";
      } else {
        for (var o = 1; o <= occ; o++) {
          num += '<a class="tea-src-num" href="#tea-cite-' + esc(item.id) + "-" + n + "-" + o +
            '" aria-label="' + esc(teaSrcLabel(L10[14], n, o)) + '">[' + n + "\u21a9" +
            (occ > 1 ? o : "") + "]</a> ";
        }
      }
      return '<li id="tea-src-' + esc(item.id) + "-" + n + '" tabindex="-1">' + num +
        '<a href="' + esc(src.url) + '" target="_blank" rel="noopener noreferrer" translate="no">' + esc(src.title) + "</a> " +
        '<span class="tea-src-pub" translate="no">' + esc(src.publisher) + "</span></li>";
    }).join("");
    return '<div class="detail tea-sources"><h4 class="tea-src-head"><span>' + esc(L10[0]) + "</span> " +
      '<span class="tea-src-meta">' + esc(L10[1]) + ": " + esc(rec.checked) + " · " +
      esc(L10[2]) + " " + esc(confWord(rec.confidence)) + "</span></h4>" +
      '<ol class="tea-src-list">' + items + "</ol>" +
      '<p class="tea-src-unc"><b>' + esc(L10[6]) + "</b> " + esc(unc) + "</p></div>";
  }

  /* 본문 문단 끝 출처 번호. anchors의 섹션 키·문단 인덱스(0부터)와
     맞는 출처를 목록 순서 번호 그대로 붙입니다. 문단 인덱스가 그 언어
     본문의 문단 수를 넘으면 마지막 문단에 붙입니다. citeCounts는 출처
     인덱스별 렌더링 횟수를 세어 occurrence id와 목록 돌아가기 링크를
     맞춥니다. */
  function teaCiteHtml(item, sectionKey, paraIdx, paraCount, citeCounts) {
    var rec = TEA_SOURCES[item.id];
    if (!rec || !sectionKey) return "";
    var L10 = SRC_L10N[lang] || SRC_L10N.en;
    var out = "";
    rec.sources.forEach(function (src, i) {
      (src.anchors || []).forEach(function (a) {
        if (a.section !== sectionKey) return;
        var target = Math.min(a.para, paraCount - 1);
        if (target !== paraIdx) return;
        var n = i + 1;
        var occ = citeCounts ? (citeCounts[i] = (citeCounts[i] || 0) + 1) : 1;
        out += '<sup class="tea-cite"><a id="tea-cite-' + esc(item.id) + "-" + n + "-" + occ +
          '" href="#tea-src-' + esc(item.id) + "-" + n +
          '" aria-label="' + esc(teaSrcLabel(L10[13], n, occ)) + '">[' + n + "]</a></sup>";
      });
    });
    return out;
  }

  function teaMoreInnerHtml(item) {
    var isGroup = item.kind === "group";
    var citeCounts = {};
    var details = teaDetailSections(item);
    var detailHtml = details
      .map(function (d) {
        if (!d[1]) return "";
        if (!d[0]) return '<div class="detail"><div class="tags">' + (d[2] || []).map(function (v) {
          return '<span class="tag">' + esc(v) + "</span>";
        }).join("") + "</div></div>";
        var paras = String(d[1]).split("\n\n");
        var body = paras.map(function (par, pi) {
          return esc(par) + teaCiteHtml(item, d[3], pi, paras.length, citeCounts);
        }).join("\n\n");
        return '<div class="detail"><h4>' + esc(d[0]) + "</h4><p>" + body + "</p></div>";
      })
      .join("");
    /* 상세 버튼 4개는 2×2로 둡니다(2026-12-21 CHOI 그림 지시):
       이 차의 시음 리뷰 | 이 차의 시음 기록 추가
       다른 차와 비교하기 | 이 차로 타이머 설정
       기록 추가는 다우 회원부터라 무료 회원에게는 버튼이 없어
       타이머가 마지막 줄 전체 폭으로 늘어납니다(CSS). */
    var timerBtn =
      '<button class="btn btn-outline btn-block" type="button" data-timer="' +
      item.id +
      '">' +
      esc(t("guide.toTimer")) +
      "</button>";
    var detailActions = isGroup
      ? timerBtn
      : '<div class="tea-detail-actions">' +
        '<button class="btn btn-outline btn-block" type="button" data-tea-reviews="' +
        item.id +
        '">' +
        esc(t("detail.reviews")) +
        "</button>" +
        (memberLocked()
          ? ""
          : '<button class="btn btn-outline btn-block" type="button" data-rec-add="' +
            item.id +
            '">' +
            esc(t("records.addTea")) +
            "</button>") +
        '<button class="btn btn-outline btn-block" type="button" data-compare-tea="' +
        item.id +
        '">' +
        esc(t("compare.btn")) +
        "</button>" +
        timerBtn +
        "</div>" +
        (memberLocked() ? "" : '<div data-rec-form-slot></div>');
    return (
      (isGroup ? "" : teaPhotoHtml(item)) +
      (isGroup ? "" : makerProvidedHtml(item)) +
      (isGroup ? "" : marksHtml(item)) +
      detailHtml +
      (isGroup ? "" : '<div data-sensory-slot="' + item.id + '"></div>') +
      (isGroup ? "" : '<div data-related-slot="' + item.id + '"></div>') +
      (isGroup ? "" : teaSourcesHtml(item, citeCounts)) +
      (isGroup ? "" : myRecordHtml(item)) +
      (isGroup ? "" : teaShopBlockHtml(item.id) + buyBlockHtml(item)) +
      (isGroup || !hasDirectStore(item)
        ? ""
        : '<button class="btn btn-outline btn-block" type="button" data-store-tea="' +
          item.id +
          '"><svg width="15" height="15" style="vertical-align:-2px;margin-right:5px"><use href="#ic-store"/></svg>' +
          esc(t("store.forTea")) +
          "</button>") +
      detailActions +
      '<p class="card-save-hint">' +
      esc(cardSaveText("hint")) +
      "</p>" 
    );
  }

  function cardHtml(item) {
    var open = guideState.open === item.id;
    var isGroup = item.kind === "group";
    var native = D.nativeOf(item, lang);
    var nativeLine = [];
    var enName = item.sub || "";
    var nameLow = (item.name || "").toLowerCase();
    if (enName && enName.toLowerCase() !== nameLow) nativeLine.push(esc(enName));
    if (native && native.toLowerCase() !== nameLow && native.toLowerCase() !== enName.toLowerCase() && nameLow.indexOf(native.toLowerCase()) === -1 && native.toLowerCase().indexOf(nameLow) === -1) nativeLine.push(esc(native));

    var facts = [
      [t("fact.temp"), item.tempRange],
      [t("fact.leaf"), item.leaf + " / " + item.water],
      [t("fact.first"), fmtDur(item.steeps[0]) + (!isGroup && item.rounds ? " · " + item.rounds : "")]
    ];
    if (!isGroup && item.caffeine) {
      var cf2 = item.caffeine;
      /* 목록(닫힌 카드)에서는 없음·낮음·보통·높음만 보이고,
         수치(mg)는 카드를 펼쳤을 때만 CSS로 드러냅니다. */
      facts.push([
        t("caf.label"),
        t("caf." + cf2[0]),
        cf2[0] === "none" ? "" : " " + cf2[1] + "~" + cf2[2] + "mg"
      ]);
    }

    /* 계열 카드는 사진이 없으니 한자 배지를, 품종 카드는 실제 찻잎 사진을 씁니다 */
    var lead = isGroup
      ? '<span class="tea-glyph" style="background:' + item.accentSoft + ";color:" + item.accent + '">' + esc(item.hanja) + "</span>"
      : item.photo
        ? '<span class="tea-thumb"><img data-save-photo="' + esc(item.id) + '" src="' + esc(thumbSrc(item.photo)) + '" alt="" loading="lazy" decoding="async" width="54" height="54"' + photoStyle(item.photo) + ' />' + markDotsHtml(item) + "</span>"
        : '<span class="tea-glyph" style="background:' + item.accentSoft + ";color:" + item.accent + '">' + esc(item.hanja) + "</span>";

    var country = isGroup ? "" : countryName(item);
    var meta = isGroup ? esc(item.groupName) + " · " + esc(t("unit.teas", { n: item.count })) : "";

    return (
      '<article class="tea-card' +
      (open ? " open" : "") +
      (isGroup ? " is-group" : "") +
      '" data-tea="' +
      item.id +
      '">' +
      '<span class="tea-card-actions">' +
      '<button class="tea-save" type="button" data-save-card="' +
      item.id +
      '" aria-label="' +
      esc(cardSaveText("save")) +
      '" title="' +
      esc(cardSaveText("hint")) +
      '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="m7 11 5 5 5-5"/><path d="M4 21h16"/></svg></button>' +
      '<button class="tea-share" type="button" data-share-card="' +
      item.id +
      '" aria-label="' +
      esc(cardSaveText("share")) +
      '" title="' +
      esc(cardSaveText("share")) +
      '"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6"/><path d="m8.2 13.2 7.6 3.6"/></svg></button></span>' +
      '<button class="tea-main" type="button" data-toggle="' +
      item.id +
      '" aria-expanded="' +
      open +
      '">' +
      '<div class="tea-head">' +
      '<span class="tea-lead">' +
      lead +
      (country ? '<span class="tea-country">' + esc(country) + "</span>" : "") +
      "</span>" +
      '<span class="tea-title"><b>' +
      esc(item.name) +
      '</b><span class="tea-native">' +
      nativeLine.join(" · ") +
      "</span>" +
      (isGroup ? '<span class="tea-meta">' + meta + "</span>" : "") +
      "</span>" +
      "</div>" +
      '<p class="tea-oneline">' +
      esc(item.oneLine) +
      "</p>" +
      '<div class="ox"><div class="ox-top"><span>' +
      esc(t("guide.ox")) +
      "</span><b>" +
      esc(item.oxidation || "") +
      '</b></div><div class="ox-track"><div class="ox-fill' +
      (/^\d/.test(item.oxidation || "") ? "" : " qual") +
      '" style="width:' +
      item.oxidationValue +
      "%;background:" +
      item.accent +
      '"></div></div></div>' +
      '<div class="tea-facts">' +
      facts
        .map(function (f) {
          return '<div class="tea-fact"><span>' + esc(f[0]) + "</span><b>" + esc(f[1]) +
            (f[2] ? '<span class="caf-amount">' + esc(f[2]) + "</span>" : "") + "</b></div>";
        })
        .join("") +
      "</div>" +
      "</button>" +
      '<div class="tea-more"><div><div class="tea-more-inner" data-detail-slot="' + item.id + '">' +
      (open ? teaMoreInnerHtml(item) : "") +
      "</div></div></div>" +
      "</article>"
    );
  }

  /* 차 백과 첫머리 — 라떼 인사를 누르면 오늘의 차 한잔(10문항) 화면으로 이동합니다. 별도 버튼 행은 두지 않습니다. */
  function renderBeginner() {
    var box = $("#beginnerBox");
    if (!box) return;
    if (guideState.focus) { box.hidden = true; box.innerHTML = ""; return; }
    if (guideState.filter !== "all") { box.hidden = true; box.innerHTML = ""; return; }
    var full =
      guideState.tab === "leaf" && !guideState.q.trim() && !guideState.mark;
    if (!full) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.innerHTML = latteGreetingHtml();
    var lg = $("#latteGreetBtn", box);
    if (lg) lg.addEventListener("click", openQuiz);
  }


  /* 펼친 카드의 상세 본문을 그때 만들어 넣고, 안쪽 버튼들을 연결합니다 */
  function fillTeaDetail(card) {
    if (!card) return;
    var slot = card.querySelector("[data-detail-slot]");
    if (!slot || slot.getAttribute("data-filled")) return;
    var item = D.byId(slot.getAttribute("data-detail-slot"));
    if (!item) return;
    slot.setAttribute("data-filled", "1");
    slot.innerHTML = teaMoreInnerHtml(item);
    bindRecordControls(card);
    bindMarkControls(card);
    $$("[data-timer]", card).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tid = btn.getAttribute("data-timer");
        setTimerTea(tid, 1);
        go("timer");
        toast(t("toast.toTimer", { name: D.byId(tid).name }));
      });
    });
    $$("[data-store-tea]", card).forEach(function (btn) {
      btn.addEventListener("click", function () { openStoreFor(btn.getAttribute("data-store-tea")); });
    });
    $$("[data-tea-reviews]", card).forEach(function (btn) {
      btn.addEventListener("click", function () { openTeaReviews(btn.getAttribute("data-tea-reviews")); });
    });
    if (markCountsLoaded) paintMarkCounts(item.id);
  }

  function renderTeaList() {
    /* 2026-12-25 CHOI: 백호은침처럼 떼루아·역사와 문화가 비어 보이지 않도록
       백과 목록을 그릴 때 읽을거리를 미리 받아 둡니다. 카드를 펼친 뒤
       도착하면 ensureReadingForGuide가 목록을 다시 그려 본문을 채웁니다. */
    ensureReadingForGuide();
    var list = $("#teaList");
    if (!list) return;
    renderBeginner();
    var q = guideState.q.trim().toLowerCase();
    /* 중국 지명은 한자음, 대만 일반 지명은 원래 발음, 대만 고유 산지는 한자명으로 표기하되 반대 표기로 검색해도 찾도록 바꿔 줍니다 */
    [["쓰촨", "사천"], ["푸젠", "복건"], ["윈난", "운남"], ["광둥", "광동"], ["광시", "광서"],
     ["장쑤", "강소"], ["안후이", "안휘"], ["후난", "호남"], ["후베이", "호북"], ["구이저우", "귀주"],
     ["산둥", "산동"], ["허난", "하남"], ["허베이", "하북"], ["간쑤", "감숙"], ["칭하이", "청해"],
     ["신장", "신강"], ["하이난", "해남"], ["장시", "강서"], ["닝샤", "영하"], ["타이완", "대만"],
     ["베이징", "북경"], ["상하이", "상해"], ["톈진", "천진"], ["충칭", "중경"], ["광저우", "광주"],
     ["선전", "심천"], ["항저우", "항주"], ["쑤저우", "소주"], ["난징", "남경"], ["청두", "성도"],
     ["쿤밍", "곤명"], ["푸저우", "복주"], ["샤먼", "하문"], ["우이산", "무이산"],
     ["대북", "타이베이"], ["대남", "타이난"], ["대동", "타이둥"], ["고웅", "가오슝"], ["남투", "난터우"],
     ["가의", "자이"], ["신죽", "신주"], ["신북", "신베이"],
     ["핑린", "평림"], ["루구", "녹곡"], ["둥딩", "동정"], ["화련", "화롄"], ["묘율", "먀오리"],
     ["병동", "핑둥"], ["차오저우", "조주"], ["저장성", "절강성"]].forEach(function (pair) {
      if (q.indexOf(pair[0]) >= 0) q = q.split(pair[0]).join(pair[1]);
    });
    var out = [];
    /* 검색 중에는 검색한 글자가 먼저 보이게 관련도 순으로 모읍니다.
       이름이 검색어와 똑같은 차, 이름이 검색어로 시작하는 차(예: 철관음 →
       철관음 (안계)), 이름에 검색어가 든 차, 별칭에 든 차, 그 밖의 설명에만
       든 차 순입니다. 설명에만 철관음이 언급된 금관음·금모단이 철관음보다
       앞에 나오지 않게 합니다. */
    var qn = foldName(q);
    function searchRank(item) {
      function norm(v) {
        return foldName(v);
      }
      var name = norm(item.name);
      if (name === qn) return 0;
      if (name.indexOf(qn) === 0) return 1;
      if (name.indexOf(qn) !== -1) return 2;
      var alias = (item.alias || [])
        .concat(item.varieties || [])
        .concat([item.sub, item.hz, item.hs, item.rom])
        .map(norm);
      if (alias.some(function (a) { return a === qn || a.indexOf(qn) === 0; })) return 3;
      if (alias.some(function (a) { return a.indexOf(qn) !== -1; })) return 4;
      if (norm(item.sub).indexOf(qn) !== -1) return 5;
      if (norm(D.searchText ? D.searchText(item.id) : "").indexOf(qn) !== -1) return 6;
      return 7;
    }
    var searchCards = [];

    orderedGroups().forEach(function (g) {
      if (guideState.filter !== "all" && guideState.filter !== g.id &&
          !((guideState.filter === "herb" || guideState.filter === "flower") && g.id === "everyday")) return;
      var cards = sortedTeas(g.id).filter(function (item) {
        if (!filterMatch(item, guideState.filter)) return false;
        if (guideState.focus && item.id !== guideState.focus) return false;
        if (guideState.mark && !markOf(item.id)[guideState.mark]) return false;
        if (!q) return true;
        return haystack(item).indexOf(q) >= 0 || (qn && nameHaystack(item).indexOf(qn) >= 0);
      });
      if (q) {
        cards.forEach(function (item) {
          searchCards.push({ item: item, rank: searchRank(item), order: searchCards.length });
        });
        return;
      }
      if (guideState.sort === "popular" && cards.length > 1) {
        cards = cards.slice().sort(function (a, b) {
          return popularRank(POPULAR_TEA_RANK, a.id) - popularRank(POPULAR_TEA_RANK, b.id);
        });
      }
      if (!cards.length) return;
      if (g.id === "everyday" && guideState.filter === "all" && !guideState.focus) {
        ["herb", "flower"].forEach(function (kind) {
          var sub = cards.filter(function (item) {
            return kind === "flower" ? isFlowerFruit(item) : !isFlowerFruit(item);
          });
          if (!sub.length) return;
          out.push(
            '<div class="group-head" data-group-head="' + kind + '"><h2>' +
              esc(subGroupName(kind)) +
              "</h2></div>"
          );
          sub.forEach(function (item) { out.push(cardHtml(item)); });
        });
      } else {
        if (guideState.filter === "all" && !guideState.focus) {
          out.push(
            '<div class="group-head" data-group-head="' + g.id + '"><h2>' +
              esc(g.name) +
              "</h2></div>"
          );
        }
        cards.forEach(function (item) {
          out.push(cardHtml(item));
        });
      }
    });

    if (q) {
      searchCards
        .sort(function (a, b) {
          return a.rank - b.rank || a.order - b.order;
        })
        .forEach(function (entry) {
          out.push(cardHtml(entry.item));
        });
    }

    if (!out.length) {
      list.innerHTML =
        '<div class="empty">' +
        (guideState.mark && !q
          ? esc(t("marks.empty", { mark: t("marks." + guideState.mark) }))
          : t("guide.empty", { q: esc(guideState.q) })) +
        "</div>" +
        (guideState.mark && !q ? "" : teaRequestHtml(guideState.q.trim()));
      bindTeaRequest(list);
      watchTeaMasonry(list);
      return;
    }
    /* 없는 차 요청 박스는 모든 차종·분류에서 똑같이 목록 제일 밑줄에
       한 번만 둡니다 (2026-12-26 CHOI). 그리드 칸을 차지해 펼친
       카드를 좁게 만들지 않도록 전체 폭 줄로 뺍니다. */
    if (!guideState.focus) {
      out.push(teaRequestHtml(guideState.q.trim()));
    }
    list.innerHTML = out.join("");
    bindTeaRequest(list);

    $$("[data-toggle]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-toggle");
        var card = list.querySelector('[data-tea="' + id + '"]');
        var wasOpen = card && card.classList.contains("open");
        var anchorTop = card ? card.getBoundingClientRect().top : 0;
        $$(".tea-card.open", list).forEach(function (c) {
          c.classList.remove("open");
          var b = c.querySelector("[data-toggle]");
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (wasOpen) {
          guideState.open = null;
          scheduleTeaMasonry();
          anchorCardInPlace(card, anchorTop);
          return;
        }
        guideState.open = id;
        ensureReadingForGuide();
        fillTeaDetail(card);
        fillSensory(card);
        fillRelated(card);
        prepareOpenTeaPhoto(card);
        card.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        scheduleTeaMasonry();
        /* 화면을 옮기지 않고 클릭한 자리에서 바로 펼칩니다
           (2026-12-25 CHOI). */
        anchorCardInPlace(card, anchorTop);
      });
    });
    $$("[data-save-card]", list).forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        saveTeaCardImage(D.byId(btn.getAttribute("data-save-card")));
      });
    });
    $$("[data-share-card]", list).forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        saveTeaCardImage(D.byId(btn.getAttribute("data-share-card")), false, "share");
      });
    });
    $$("[data-timer]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-timer");
        setTimerTea(id, 1);
        go("timer");
        toast(t("toast.toTimer", { name: D.byId(id).name }));
      });
    });
    /* 이 차 사기 → 스토어에서 같은 이름으로 찾아 줍니다 */
    $$("[data-store-tea]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-store-tea");
        openStoreFor(id);
      });
    });
    bindRecordControls(list);
    bindMarkControls(list);
    if (markCountsLoaded) Object.keys(markCounts).forEach(paintMarkCounts);
    else loadMarkCounts();
    /* 이 차의 시음 리뷰 → 커뮤니티에서 그 차 리뷰만 모아 보여 줍니다 */
    $$("[data-tea-reviews]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        openTeaReviews(btn.getAttribute("data-tea-reviews"));
      });
    });

    if (guideState.open) { var openCard = list.querySelector('[data-tea="' + guideState.open + '"]'); fillTeaDetail(openCard); fillSensory(openCard); fillRelated(openCard); prepareOpenTeaPhoto(openCard); }
    watchTeaMasonry(list);
    updateChipSpy();
  }

  /* 스크롤 위치에 따라 지금 보고 있는 계열 칩도 함께 녹색으로 표시합니다 */
  var spyTick = false;
  function updateChipSpy() {
    spyTick = false;
    var chips = $$("#filterChips [data-filter-chip]");
    if (!chips.length) return;
    var current = null;
    if (currentView === "guide" && guideState.tab === "leaf" && guideState.filter === "all") {
      var sticky = $("#guideSticky");
      var offset = sticky ? sticky.getBoundingClientRect().bottom : 0;
      $$("#teaList [data-group-head]").forEach(function (h) {
        if (h.getBoundingClientRect().top <= offset + 12)
          current = h.getAttribute("data-group-head");
      });
    }
    chips.forEach(function (chip) {
      chip.classList.toggle("spy-on", chip.getAttribute("data-filter-chip") === current);
    });
  }
  function requestChipSpy() {
    if (spyTick) return;
    spyTick = true;
    window.requestAnimationFrame(updateChipSpy);
  }

  /* 읽을거리(reading.js)는 카드를 처음 펼치거나 검색을 시작할 때 받습니다.
     받은 뒤에는 펼친 카드·검색어를 유지한 채 목록만 다시 그려 본문을 채웁니다. */
  var readingRefreshQueued = false;
  function ensureReadingForGuide() {
    if (lazyLoaded("reading") || readingRefreshQueued) return;
    readingRefreshQueued = true;
    ensureLazy("reading", function () {
      readingRefreshQueued = false;
      if (currentView !== "guide") return;
      if (!guideState.open && !guideState.q) return;
      var y = window.scrollY || window.pageYOffset || 0;
      /* 읽을거리 없이 만든 연관 차종 색인은 버리고 다시 만듭니다 */
      relIndexCache = { lang: null, index: null };
      renderTeaList();
      window.scrollTo(0, y);
    }, function () {
      readingRefreshQueued = false;
    });
  }

  /* 백과의 해당 카드를 펼쳐 보여 줍니다 (퀴즈 결과 연결) */
  function openTeaInGuide(id, instant) {
    guideState.q = "";
    guideState.filter = "all";
    guideState.mark = null;
    guideState.open = id;
    ensureReadingForGuide();
    /* 스마트렌즈 후보는 목록을 스크롤해 찾아가지 않고 그 차만 펼쳐 바로 보여 줍니다 */
    guideState.focus = instant ? id : null;
    var input = $("#searchInput");
    if (input) input.value = "";
    renderFilterChips();
    openGuideTab("leaf");
    if (instant) {
      window.scrollTo(0, 0);
      return;
    }
    window.setTimeout(function () {
      var card = $('#teaList [data-tea="' + id + '"]');
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 200);
  }

  /* ============================================================
     4. 시음 노트
     ============================================================ */
  /* 목록에 없는 차는 직접 이름을 적어 남길 수 있습니다 */
  var CUSTOM_TEA = "__custom__";

  function isCustomTea(v) {
    return v === CUSTOM_TEA;
  }

  /* 노트 한 건이 가리키는 차 — 직접 적은 이름이 있으면 그것을 먼저 씁니다 */
  function noteTeaOf(n) {
    var custom = n && n.customTea ? String(n.customTea).trim() : "";
    if (custom) return { name: custom, accent: "", accentSoft: "", custom: true };
    var tea = D.byId(n && n.teaId);
    return tea || { name: "", accent: "", accentSoft: "", custom: true };
  }


  /* 보유·위시리스트·마셔봄 표시 — 기기 로컬 저장, 무료 회원도 사용 가능 */
  var MARK_KINDS = ["owned", "wish", "tried"];
  function loadMarks() {
    var raw = storeGet(MARKS_KEY, {});
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  }
  function markOf(id) {
    var m = loadMarks()[id];
    return m && typeof m === "object" ? m : {};
  }
  function toggleMark(id, kind) {
    var all = loadMarks();
    var m = all[id] && typeof all[id] === "object" ? all[id] : {};
    if (m[kind]) delete m[kind]; else m[kind] = true;
    if (Object.keys(m).length) all[id] = m; else delete all[id];
    storeSet(MARKS_KEY, all);
    return !!m[kind];
  }
  function marksHtml(item) {
    var m = markOf(item.id);
    return '<div class="tea-marks" role="group">' + MARK_KINDS.map(function (kind) {
      var on = !!m[kind];
      return '<button class="mark-btn' + (on ? " on" : "") + '" type="button" data-mark="' + kind +
        '" data-mark-tea="' + item.id + '" aria-pressed="' + on + '">' +
        '<span class="mark-name"><span class="mark-dot mark-' + kind + '" aria-hidden="true"></span>' +
        esc(t("marks." + kind)) +
        '<span class="mark-n" data-mark-n="' + kind + '"' + (markCount(item.id, kind) ? "" : " hidden") + ">" +
        (markCount(item.id, kind) || "") + "</span></span>" +
        '<span class="mark-check">' + esc(t("marks.check")) + "</span></button>";
    }).join("") + "</div>";
  }
  function markDotsHtml(item) {
    var m = markOf(item.id);
    var dots = MARK_KINDS.filter(function (k) { return m[k]; }).map(function (k) {
      return '<i class="mark-dot mark-' + k + '"></i>';
    }).join("");
    return '<span class="mark-dots" data-mark-dots="' + item.id + '"' + (dots ? "" : " hidden") + ">" + dots + "</span>";
  }
  function marksCountsHtml() {
    var all = loadMarks();
    var counts = { owned: 0, wish: 0, tried: 0 };
    Object.keys(all).forEach(function (id) {
      if (!D.byId(id)) return;
      MARK_KINDS.forEach(function (k) { if (all[id] && all[id][k]) counts[k]++; });
    });
    return '<div class="marks-counts">' + MARK_KINDS.map(function (kind) {
      return '<span class="marks-count"><span class="mark-dot mark-' + kind + '" aria-hidden="true"></span>' +
        esc(t("marks." + kind)) + " <b>" + counts[kind] + "</b></span>";
    }).join("") + "</div>";
  }
  /* 서버 익명 집계 — 다른 사람도 개수를 볼 수 있게 (2026-12-13).
     기기 임의 ID만 보내고 개인 정보는 보내지 않습니다. 서버가 없거나
     실패하면 기기 표시는 그대로 두고 다음 접속 때 다시 동기화합니다. */
  var markCounts = {}; /* teaId -> {owned:n, wish:n, tried:n} */
  var markCountsLoaded = false;
  function deviceKey() {
    var k = storeGet("teafai.device.v1", "");
    if (!k || typeof k !== "string" || k.length < 16) {
      k = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2) +
          Math.random().toString(36).slice(2);
      storeSet("teafai.device.v1", k);
    }
    return k;
  }
  function markCount(id, kind) {
    var c = markCounts[id];
    return c && c[kind] ? c[kind] : 0;
  }
  function paintMarkCounts(id) {
    $$('[data-mark-tea="' + id + '"]').forEach(function (btn) {
      var kind = btn.getAttribute("data-mark");
      var span = btn.querySelector("[data-mark-n]");
      if (!span) return;
      var n = markCount(id, kind);
      span.textContent = n ? String(n) : "";
      span.hidden = !n;
    });
  }
  function supaMarks() {
    var S = window.TeaFaiSupabase;
    return S && S.isConfigured && S.isConfigured() && S.setTeaMark ? S : null;
  }
  function queueMarkSync(id, kind, on) {
    var q = storeGet("teafai.marksSync.v1", []);
    if (!Array.isArray(q)) q = [];
    q = q.filter(function (e) { return !(e.id === id && e.kind === kind); });
    q.push({ id: id, kind: kind, on: !!on });
    storeSet("teafai.marksSync.v1", q.slice(-200));
  }
  function syncMark(id, kind, on) {
    var S = supaMarks();
    if (!S) { queueMarkSync(id, kind, on); return; }
    S.setTeaMark(id, kind, deviceKey(), on).then(function (res) {
      if (res && res.ok && res.data) {
        markCounts[id] = res.data;
        markCountsLoaded = true;
        paintMarkCounts(id);
        var q = storeGet("teafai.marksSync.v1", []);
        if (Array.isArray(q)) {
          storeSet("teafai.marksSync.v1", q.filter(function (e) {
            return !(e.id === id && e.kind === kind && !!e.on === !!on);
          }));
        }
      } else {
        queueMarkSync(id, kind, on);
      }
    }).catch(function () { queueMarkSync(id, kind, on); });
  }
  function loadMarkCounts() {
    var S = supaMarks();
    if (!S || !S.fetchTeaMarkCounts) return;
    S.fetchTeaMarkCounts().then(function (res) {
      if (!res || !res.ok || !Array.isArray(res.data)) return;
      markCounts = {};
      res.data.forEach(function (row) {
        if (!row || !row.tea_id) return;
        if (!markCounts[row.tea_id]) markCounts[row.tea_id] = {};
        markCounts[row.tea_id][row.mark] = Number(row.n || 0);
      });
      markCountsLoaded = true;
      Object.keys(markCounts).forEach(paintMarkCounts);
      flushMarkSync();
    }).catch(function () {});
  }
  /* 못 보낸 토글과, 기능 도입 전에 기기에만 있던 표시를 서버에 올립니다 */
  function flushMarkSync() {
    var q = storeGet("teafai.marksSync.v1", []);
    if (Array.isArray(q)) q.forEach(function (e) { syncMark(e.id, e.kind, e.on); });
    if (!storeGet("teafai.marksSynced.v1", false)) {
      var all = loadMarks();
      var jobs = [];
      Object.keys(all).forEach(function (id) {
        MARK_KINDS.forEach(function (k) { if (all[id] && all[id][k]) jobs.push([id, k]); });
      });
      if (!jobs.length) { storeSet("teafai.marksSynced.v1", true); return; }
      var S = supaMarks();
      if (!S) return;
      var left = jobs.length, failed = false;
      jobs.forEach(function (job) {
        S.setTeaMark(job[0], job[1], deviceKey(), true).then(function (res) {
          if (res && res.ok && res.data) { markCounts[job[0]] = res.data; paintMarkCounts(job[0]); }
          else failed = true;
          if (--left === 0 && !failed) storeSet("teafai.marksSynced.v1", true);
        }).catch(function () { failed = true; --left; });
      });
    }
  }

  function bindMarkControls(root) {
    if (!root) return;
    $$("[data-mark]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-mark-tea");
        var kind = btn.getAttribute("data-mark");
        var on = toggleMark(id, kind);
        if (markCountsLoaded) {
          if (!markCounts[id]) markCounts[id] = {};
          markCounts[id][kind] = Math.max(0, (markCounts[id][kind] || 0) + (on ? 1 : -1));
          paintMarkCounts(id);
        }
        syncMark(id, kind, on);
        btn.classList.toggle("on", on);
        btn.setAttribute("aria-pressed", String(on));
        renderMarkChips();
        if (guideState.mark === kind && !on) { renderTeaList(); return; }
        var card = btn.closest("[data-tea]");
        var dots = card ? card.querySelector("[data-mark-dots]") : null;
        if (dots) {
          var m = markOf(id);
          dots.innerHTML = MARK_KINDS.filter(function (k) { return m[k]; }).map(function (k) {
            return '<i class="mark-dot mark-' + k + '"></i>';
          }).join("");
          dots.hidden = !dots.innerHTML;
        }
      });
    });
  }

  function loadNotes() {
    var raw = storeGet(NOTES_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(function (n) {
        if (!n || !n.id) return false;
        return !!(n.customTea && String(n.customTea).trim()) || !!D.byId(n.teaId);
      })
      .sort(function (a, b) {
        return recordTs(b) - recordTs(a) || b.createdAt - a.createdAt;
      });
  }
  function saveNotes(list) {
    storeSet(NOTES_KEY, list);
  }
  function noteDate(n) {
    return n.createdAt ? L.fmtDateTime(lang, n.createdAt) : n.dateLabel || "";
  }

  function renderNoteSelect() {
    var sel = $("#noteTea");
    if (!sel) return;
    var prev = sel.value;
    var html =
      '<option value="' +
      CUSTOM_TEA +
      '">' +
      esc(t("notes.custom")) +
      "</option>" +
      D.groups
        .map(function (g) {
          var opts = sortedTeas(g.id)
            .map(function (tea) {
              return '<option value="' + tea.id + '">' + esc(tea.name) + "</option>";
            })
            .join("");
          return '<optgroup label="' + esc(g.name) + '">' + opts + "</optgroup>";
        })
        .join("");
    sel.innerHTML = html;
    var last = storeGet(LAST_TEA_KEY, null);
    if (prev && (isCustomTea(prev) || D.byId(prev).id === prev)) sel.value = prev;
    else if (last && D.byId(last).id === last) sel.value = last;
    syncNoteCustom();
  }

  /* '직접 작성'을 고르면 바로 아래에 차 이름 입력칸을 펼칩니다 */
  function syncNoteCustom() {
    var sel = $("#noteTea");
    var field = $("#noteTeaCustomField");
    if (!sel || !field) return;
    if (isCustomTea(sel.value)) field.removeAttribute("hidden");
    else field.setAttribute("hidden", "");
  }

  function bindNoteCustom() {
    var sel = $("#noteTea");
    var input = $("#noteTeaCustom");
    if (sel) {
      sel.addEventListener("change", function () {
        syncNoteCustom();
        if (isCustomTea(sel.value) && input) input.focus();
      });
    }
    syncNoteCustom();
  }

  function renderNotes() {
    if (!$("#noteList")) return; /* 시음 노트 화면이 없으면(커뮤니티 시음 리뷰로 대체됨) 건너뜁니다 */
    var notes = loadNotes();
    var list = $("#noteList");
    var count = notes.length;
    $("#statCount").innerHTML = count + "<small>" + esc(t("unit.cup")) + "</small>";
    $("#noteCountLabel").textContent = t("count.cups", { n: count });


    renderReco();

    if (!count) {
      list.innerHTML = '<div class="empty">' + t("notes.empty") + "</div>";
      return;
    }

    list.innerHTML = notes
      .map(function (n) {
        var tea = noteTeaOf(n);
        return (
          '<article class="note-item">' +
          '<div class="note-top">' +
          '<span class="note-tea' +
          (tea.custom ? " note-tea-custom" : "") +
          '"' +
          (tea.custom ? "" : ' style="background:' + tea.accentSoft + ";color:" + tea.accent + '"') +
          ">" +
          esc(tea.name) +
          "</span>" +
          '<span class="note-date">' +
          esc(noteDate(n)) +
          "</span>" +
          "</div>" +
          '<h3 class="note-name">' +
          esc(n.name) +
          "</h3>" +
          (n.note ? '<p class="note-text">' + esc(n.note) + "</p>" : "") +
          '<button class="note-del" type="button" data-del="' +
          n.id +
          '" aria-label="' +
          esc(t("a11y.delete", { name: n.name })) +
          '"><svg width="16" height="16"><use href="#ic-trash"/></svg></button>' +
          "</article>"
        );
      })
      .join("");

    $$("[data-del]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-del");
        var next = loadNotes().filter(function (n) {
          return n.id !== id;
        });
        saveNotes(next);
        renderNotes();
        toast(t("toast.deleted"));
      });
    });
  }

  function submitNote(e) {
    e.preventDefault();
    var teaId = $("#noteTea").value;
    var name = $("#noteName").value.trim();
    var text = $("#noteText").value.trim();
    var customEl = $("#noteTeaCustom");
    var customName = isCustomTea(teaId) && customEl ? customEl.value.trim() : "";
    if (isCustomTea(teaId) && !customName) {
      toast(t("toast.customNeeded"));
      if (customEl) customEl.focus();
      return;
    }
    /* 직접 적은 차는 그 이름을 노트 이름으로도 씁니다 */
    if (!name && customName) name = customName;
    if (!name && !isCustomTea(teaId)) {
      var selTea = D.byId(teaId);
      if (selTea && selTea.name) name = selTea.name;
    }
    if (!name) {
      toast(t("toast.nameNeeded"));
      $("#noteName").focus();
      return;
    }
    var notes = loadNotes();
    var now = Date.now();
    notes.push({
      id: "n" + now + Math.random().toString(36).slice(2, 6),
      teaId: isCustomTea(teaId) ? null : teaId,
      customTea: customName || null,
      name: name,
      note: text,
      createdAt: now,
      dateLabel: L.fmtDateTime(lang, now)
    });
    saveNotes(notes);
    $("#noteName").value = "";
    $("#noteText").value = "";
    renderNotes();
    toast(t("toast.saved"));
  }

  /* ============================================================
     4-1. 내 기록 — 개인 시음 기록 (기기 로컬 저장)
     예전 시음 노트와 같은 저장소(teafai.notes.v1)를 써서, 기기에
     남아 있던 옛 노트도 그대로 이어서 보입니다. 같은 차에 여러 번
     기록할 수 있고, 향미 평가·마신 날짜·메모를 남깁니다.
     ============================================================ */
  var FLAVOR_TAGS = ["floral", "fruit", "roast", "sweet", "smoke", "herb", "fresh", "gosap"];
  /* 옛 태그(쓴맛·떫음)는 고삽미로 합쳐 표시·집계합니다. 저장값은 그대로 두고
     화면에서만 바꾸며, 기록을 수정해 저장하면 고삽미로 옮겨집니다. */
  function normFlavors(list) {
    var out = [];
    (list || []).forEach(function (f) {
      if (f === "bitter" || f === "astringent") f = "gosap";
      if (FLAVOR_TAGS.indexOf(f) >= 0 && out.indexOf(f) < 0) out.push(f);
    });
    return out;
  }

  /* 향미 평가표 — 6각형 레이더 2개(향/맛), 중심 0 · 꼭짓점 5 */
  /* 향미·관능 평가표 문구 — 32개 언어 전부 */
  var RADAR_TEXT = {"ko": ["향", "맛", "꽃향", "과일향", "약초향", "탄배향", "곡물향", "허브향", "달콤한맛", "상큼한맛", "상쾌한맛", "쌉쌀한맛", "구수한맛", "산뜻한맛", "향미 평가", "관능 평가표", "아래 항목에서 0~5점을 눌러 주세요. 누른 점수가 위 평가표에 찍힙니다.", "회원 시음 리뷰 {n}건의 평균입니다.", "아직 회원 평가가 없어요. 시음 리뷰에서 향과 맛을 평가하면 평균이 여기에 나타납니다.", "기록할 때 향미 평가를 남겨 보세요. 평균이 여기에 모입니다.", "티키피디아 관능 평가표", "", "회원 관능 평가표", "음용용으로 권하지 않는 재료라 향 중심으로만 참고해 주세요.", "({n})회 평균"], "en": ["Aroma", "Taste", "Floral", "Fruity", "Medicinal", "Roasted", "Grainy", "Herbal", "Sweet", "Tangy", "Refreshing", "Bitter", "Savory", "Clean", "Flavor profile", "Sensory profile", "Tap 0–5 under each item; your score appears on the chart above.", "Average of {n} member review(s).", "No member reviews yet. Rate aroma and taste in a tasting review and the average will appear here.", "Leave a flavor profile when you record. Your averages collect here.", "Teakipedia sensory profile", "", "Member sensory profile", "This ingredient is not recommended for drinking, so please use the aroma side only as a reference.", "Average of ({n}) evaluations"], "zh-CN": ["香气", "味道", "花香", "果香", "药草香", "焙火香", "谷物香", "草本香", "甜味", "酸爽", "清爽", "苦味", "醇厚", "清新", "风味评价", "感官评价表", "请在下方每项点选0–5分，分数会显示在上方图表中。", "这是{n}条会员品茶评价的平均值。", "暂无会员评价。在品茶评价中为香气和味道打分，平均值会显示在这里。", "记录时留下风味评价，平均值会汇集在这里。", "Teakipedia 感官评价表", "", "会员感官评价表", "该材料不建议饮用，请仅参考香气部分。", "({n})条评价的平均值"], "zh-TW": ["香氣", "味道", "花香", "果香", "藥草香", "焙火香", "穀物香", "草本香", "甜味", "酸爽", "清爽", "苦味", "醇厚", "清新", "風味評價", "感官評價表", "請在下方每項點選0–5分，分數會顯示在上方圖表中。", "這是{n}則會員品茶評價的平均值。", "暫無會員評價。在品茶評價中為香氣和味道打分，平均值會顯示在這裡。", "記錄時留下風味評價，平均值會匯集在這裡。", "Teakipedia 感官評價表", "", "會員感官評價表", "該材料不建議飲用，請僅參考香氣部分。", "({n})則評價的平均值"], "ja": ["香り", "味", "花の香り", "果実の香り", "薬草の香り", "焙煎の香り", "穀物の香り", "ハーブの香り", "甘み", "爽やかな酸味", "清涼感", "苦み", "香ばしいコク", "すっきり", "風味評価", "官能評価表", "下の各項目で0〜5点を選んでください。点数が上の表に表示されます。", "会員テイスティングレビュー{n}件の平均です。", "まだ会員の評価がありません。テイスティングレビューで香りと味を評価すると平均がここに表示されます。", "記録のときに風味評価を残してみてください。平均がここに集まります。", "Teakipedia 官能評価表", "", "会員官能評価表", "飲用にはおすすめしない材料のため、香りのみ参考にしてください。", "評価({n})件の平均"], "yue": ["香氣", "味道", "花香", "果香", "藥草香", "焙火香", "穀物香", "草本香", "甜味", "酸爽", "清爽", "苦味", "醇厚", "清新", "風味評價", "感官評價表", "喺下面每項㩒0–5分，分數會顯示喺上面張表。", "呢個係{n}則會員試茶評價嘅平均值。", "暫時未有會員評價。喺試茶評價入面俾香氣同味道評分，平均值就會喺呢度出現。", "記錄嗰陣留低風味評價，平均值會匯集喺呢度。", "Teakipedia 感官評價表", "", "會員感官評價表", "呢種材料唔建議飲用，請只參考香氣部分。", "({n})則評價嘅平均值"], "hi": ["सुगंध", "स्वाद", "फूलों जैसी", "फल जैसी", "औषधीय", "भुनी हुई", "अनाज जैसी", "जड़ी-बूटी", "मीठा", "खट्टा-ताज़ा", "ताज़गीभरा", "कड़वा", "गहरा स्वाद", "साफ़ ताज़ा", "स्वाद प्रोफ़ाइल", "संवेदी प्रोफ़ाइल", "नीचे हर मद में 0–5 चुनें; आपका स्कोर ऊपर चार्ट में दिखेगा।", "{n} सदस्य समीक्षाओं का औसत।", "अभी कोई सदस्य समीक्षा नहीं है। चखने की समीक्षा में सुगंध और स्वाद का मूल्यांकन करें, औसत यहाँ दिखेगा।", "रिकॉर्ड करते समय स्वाद प्रोफ़ाइल छोड़ें। आपके औसत यहाँ जमा होंगे।", "Teakipedia संवेदी प्रोफ़ाइल", "", "सदस्य संवेदी प्रोफ़ाइल", "यह सामग्री पीने के लिए अनुशंसित नहीं है, कृपया केवल सुगंध को संदर्भ के रूप में देखें।", "({n}) मूल्यांकनों का औसत"], "th": ["กลิ่น", "รสชาติ", "ดอกไม้", "ผลไม้", "ยาสมุนไพร", "คั่ว", "ธัญพืช", "สมุนไพร", "หวาน", "เปรี้ยวสดชื่น", "สดชื่น", "ขม", "กลมกล่อม", "สะอาดสดชื่น", "การประเมินรสชาติ", "ตารางประเมินประสาทสัมผัส", "แตะ 0–5 ใต้แต่ละรายการ คะแนนจะปรากฏบนแผนภูมิด้านบน", "ค่าเฉลี่ยจากรีวิวสมาชิก {n} รายการ", "ยังไม่มีรีวิวจากสมาชิก ให้คะแนนกลิ่นและรสชาติในรีวิวชิม แล้วค่าเฉลี่ยจะปรากฏที่นี่", "ฝากการประเมินรสชาติไว้เมื่อบันทึก ค่าเฉลี่ยของคุณจะรวมอยู่ที่นี่", "ตารางประเมินประสาทสัมผัสของ Teakipedia", "", "ตารางประเมินประสาทสัมผัสของสมาชิก", "วัตถุดิบนี้ไม่แนะนำให้ดื่ม โปรดใช้เฉพาะด้านกลิ่นเป็นข้อมูลอ้างอิง", "ค่าเฉลี่ยจากการประเมิน ({n}) รายการ"], "vi": ["Hương", "Vị", "Hương hoa", "Hương trái cây", "Hương dược thảo", "Hương rang", "Hương ngũ cốc", "Hương thảo mộc", "Ngọt", "Chua thanh", "Thanh mát", "Đắng", "Đậm đà", "Thanh sạch", "Đánh giá hương vị", "Bảng đánh giá cảm quan", "Chạm 0–5 dưới mỗi mục; điểm của bạn sẽ hiện trên biểu đồ phía trên.", "Trung bình của {n} đánh giá của thành viên.", "Chưa có đánh giá của thành viên. Hãy chấm hương và vị trong bài đánh giá nếm trà, điểm trung bình sẽ hiện ở đây.", "Hãy để lại đánh giá hương vị khi ghi chép. Điểm trung bình của bạn sẽ tập hợp ở đây.", "Bảng đánh giá cảm quan Teakipedia", "", "Bảng đánh giá cảm quan của thành viên", "Nguyên liệu này không được khuyến khích để uống, vui lòng chỉ tham khảo phần hương.", "Trung bình của ({n}) đánh giá"], "ar": ["الرائحة", "الطعم", "زهري", "فاكهي", "عشبي طبي", "محمّص", "حبوبي", "عشبي", "حلو", "حامض منعش", "منعش", "مرّ", "غني النكهة", "صافٍ منعش", "تقييم النكهة", "جدول التقييم الحسي", "اضغط 0–5 أسفل كل عنصر؛ ستظهر درجتك في الرسم أعلاه.", "متوسط {n} من تقييمات الأعضاء.", "لا توجد تقييمات أعضاء بعد. قيّم الرائحة والطعم في مراجعة تذوق وسيظهر المتوسط هنا.", "اترك تقييمًا للنكهة عند التسجيل. ستتجمع متوسطاتك هنا.", "جدول التقييم الحسي من Teakipedia", "", "جدول التقييم الحسي للأعضاء", "لا يُنصح بشرب هذا المكوّن، لذا يُرجى الرجوع إلى جانب الرائحة فقط.", "متوسط ({n}) من التقييمات"], "ind": ["Aroma", "Rasa", "Bunga", "Buah", "Herbal obat", "Sangrai", "Biji-bijian", "Herbal", "Manis", "Asam segar", "Menyegarkan", "Pahit", "Gurih", "Bersih segar", "Profil rasa", "Tabel penilaian sensori", "Ketuk 0–5 di bawah tiap item; skor Anda muncul di bagan di atas.", "Rata-rata dari {n} ulasan anggota.", "Belum ada ulasan anggota. Nilai aroma dan rasa dalam ulasan cicip, rata-ratanya akan muncul di sini.", "Tinggalkan profil rasa saat mencatat. Rata-rata Anda terkumpul di sini.", "Tabel penilaian sensori Teakipedia", "", "Tabel penilaian sensori anggota", "Bahan ini tidak dianjurkan untuk diminum, jadi gunakan sisi aroma saja sebagai referensi.", "Rata-rata dari ({n}) penilaian"], "de": ["Aroma", "Geschmack", "Blumig", "Fruchtig", "Medizinisch", "Geröstet", "Getreidig", "Kräuterig", "Süß", "Säuerlich-frisch", "Erfrischend", "Bitter", "Herzhaft", "Klar-frisch", "Geschmacksprofil", "Sensorik-Tabelle", "Tippen Sie unter jedem Punkt auf 0–5; Ihre Punktzahl erscheint oben im Diagramm.", "Durchschnitt aus {n} Mitgliederbewertung(en).", "Noch keine Mitgliederbewertungen. Bewerten Sie Aroma und Geschmack in einer Verkostung, dann erscheint hier der Durchschnitt.", "Hinterlassen Sie beim Eintragen ein Geschmacksprofil. Ihre Durchschnitte sammeln sich hier.", "Sensorik-Tabelle von Teakipedia", "", "Sensorik-Tabelle der Mitglieder", "Diese Zutat wird nicht zum Trinken empfohlen; bitte nur die Aromaseite als Referenz nutzen.", "Durchschnitt aus ({n}) Bewertungen"], "tur": ["Koku", "Tat", "Çiçeksi", "Meyvemsi", "Tıbbi bitkisel", "Kavrulmuş", "Tahılsı", "Bitkisel", "Tatlı", "Ekşi ferah", "Ferahlatıcı", "Acı", "Tok lezzet", "Temiz ferah", "Lezzet profili", "Duyusal değerlendirme tablosu", "Her maddenin altında 0–5'e dokunun; puanınız yukarıdaki grafikte görünür.", "{n} üye yorumunun ortalaması.", "Henüz üye yorumu yok. Tadım yorumunda koku ve tadı puanlayın, ortalama burada görünsün.", "Kaydederken lezzet profili bırakın. Ortalamalarınız burada toplanır.", "Teakipedia duyusal değerlendirme tablosu", "", "Üye duyusal değerlendirme tablosu", "Bu malzemenin içilmesi önerilmez; lütfen yalnızca koku tarafını referans alın.", "({n}) değerlendirmenin ortalaması"], "it": ["Aroma", "Gusto", "Floreale", "Fruttato", "Medicinale", "Tostato", "Cereali", "Erbaceo", "Dolce", "Acidulo", "Rinfrescante", "Amaro", "Saporito", "Pulito", "Profilo di gusto", "Tabella sensoriale", "Tocca 0–5 sotto ogni voce; il punteggio appare nel grafico sopra.", "Media di {n} recensione/i dei membri.", "Ancora nessuna recensione dei membri. Valuta aroma e gusto in una recensione di degustazione e la media apparirà qui.", "Lascia un profilo di gusto quando registri. Le tue medie si raccolgono qui.", "Tabella sensoriale Teakipedia", "", "Tabella sensoriale dei membri", "Questo ingrediente non è consigliato da bere; usa solo il lato aroma come riferimento.", "Media di ({n}) valutazioni"], "es": ["Aroma", "Sabor", "Floral", "Afrutado", "Medicinal", "Tostado", "Cereal", "Herbal", "Dulce", "Ácido fresco", "Refrescante", "Amargo", "Sabroso", "Limpio", "Perfil de sabor", "Tabla sensorial", "Toca 0–5 debajo de cada elemento; tu puntuación aparece en el gráfico superior.", "Promedio de {n} reseña(s) de miembros.", "Aún no hay reseñas de miembros. Valora el aroma y el sabor en una reseña de cata y el promedio aparecerá aquí.", "Deja un perfil de sabor al registrar. Tus promedios se reúnen aquí.", "Tabla sensorial de Teakipedia", "", "Tabla sensorial de miembros", "Este ingrediente no se recomienda para beber; usa solo el lado del aroma como referencia.", "Promedio de ({n}) evaluaciones"], "fr": ["Arôme", "Goût", "Floral", "Fruité", "Médicinal", "Torréfié", "Céréales", "Herbacé", "Doux", "Acidulé", "Rafraîchissant", "Amer", "Savoureux", "Net", "Profil de saveur", "Tableau sensoriel", "Touchez 0–5 sous chaque élément ; votre note apparaît dans le graphique ci-dessus.", "Moyenne de {n} avis de membre(s).", "Aucun avis de membre pour l'instant. Notez l'arôme et le goût dans un avis de dégustation et la moyenne apparaîtra ici.", "Laissez un profil de saveur lors de l'enregistrement. Vos moyennes se rassemblent ici.", "Tableau sensoriel Teakipedia", "", "Tableau sensoriel des membres", "Cet ingrédient n'est pas recommandé à boire ; ne prenez que le côté arôme comme référence.", "Moyenne de ({n}) évaluations"], "ms": ["Aroma", "Rasa", "Bunga", "Buah", "Ubat herba", "Panggang", "Bijirin", "Herba", "Manis", "Masam segar", "Menyegarkan", "Pahit", "Gurih", "Bersih segar", "Profil perisa", "Jadual penilaian deria", "Ketik 0–5 di bawah setiap item; skor anda muncul pada carta di atas.", "Purata {n} ulasan ahli.", "Belum ada ulasan ahli. Nilai aroma dan rasa dalam ulasan rasa, purata akan muncul di sini.", "Tinggalkan profil perisa semasa merekod. Purata anda terkumpul di sini.", "Jadual penilaian deria Teakipedia", "", "Jadual penilaian deria ahli", "Bahan ini tidak disyorkan untuk diminum, jadi gunakan bahagian aroma sahaja sebagai rujukan.", "Purata ({n}) penilaian"], "ru": ["Аромат", "Вкус", "Цветочный", "Фруктовый", "Лекарственный", "Жареный", "Зерновой", "Травяной", "Сладкий", "Кисло-свежий", "Освежающий", "Горький", "Насыщенный", "Чистый", "Вкусовой профиль", "Сенсорная таблица", "Нажмите 0–5 под каждым пунктом; ваша оценка появится на диаграмме выше.", "Среднее по {n} отзыву(ам) участников.", "Отзывов участников пока нет. Оцените аромат и вкус в дегустационном отзыве, и среднее появится здесь.", "Оставляйте вкусовой профиль при записи. Ваши средние значения соберутся здесь.", "Сенсорная таблица Teakipedia", "", "Сенсорная таблица участников", "Этот ингредиент не рекомендуется пить, поэтому ориентируйтесь только на аромат.", "Среднее по ({n}) оценкам"], "pt": ["Aroma", "Sabor", "Floral", "Frutado", "Medicinal", "Torrado", "Cereal", "Herbal", "Doce", "Ácido fresco", "Refrescante", "Amargo", "Saboroso", "Limpo", "Perfil de sabor", "Tabela sensorial", "Toque em 0–5 abaixo de cada item; sua nota aparece no gráfico acima.", "Média de {n} avaliação(ões) de membros.", "Ainda não há avaliações de membros. Avalie aroma e sabor numa degustação e a média aparecerá aqui.", "Deixe um perfil de sabor ao registrar. Suas médias se reúnem aqui.", "Tabela sensorial da Teakipedia", "", "Tabela sensorial dos membros", "Este ingrediente não é recomendado para beber; use apenas o lado do aroma como referência.", "Média de ({n}) avaliações"], "pl": ["Aromat", "Smak", "Kwiatowy", "Owocowy", "Leczniczy", "Prażony", "Zbożowy", "Ziołowy", "Słodki", "Kwaśno-świeży", "Orzeźwiający", "Gorzki", "Wytrawny", "Czysty", "Profil smaku", "Tabela sensoryczna", "Dotknij 0–5 pod każdą pozycją; wynik pojawi się na wykresie powyżej.", "Średnia z {n} recenzji członków.", "Brak recenzji członków. Oceń aromat i smak w recenzji degustacji, a średnia pojawi się tutaj.", "Zostaw profil smaku przy zapisie. Twoje średnie zbiorą się tutaj.", "Tabela sensoryczna Teakipedia", "", "Tabela sensoryczna członków", "Ten składnik nie jest zalecany do picia, więc traktuj wyłącznie aromat jako odniesienie.", "Średnia z ({n}) ocen"], "nl": ["Aroma", "Smaak", "Bloemig", "Fruitig", "Medicinaal", "Geroosterd", "Granig", "Kruidig", "Zoet", "Friszuur", "Verfrissend", "Bitter", "Hartig", "Schoon-fris", "Smaakprofiel", "Sensorische tabel", "Tik op 0–5 onder elk item; je score verschijnt in de grafiek hierboven.", "Gemiddelde van {n} ledenreview(s).", "Nog geen ledenreviews. Beoordeel aroma en smaak in een proefreview en het gemiddelde verschijnt hier.", "Laat een smaakprofiel achter bij het vastleggen. Je gemiddelden verzamelen zich hier.", "Sensorische tabel van Teakipedia", "", "Sensorische tabel van leden", "Dit ingrediënt wordt niet aanbevolen om te drinken; gebruik alleen de aromakant als referentie.", "Gemiddelde van ({n}) beoordelingen"], "mn": ["Үнэр", "Амт", "Цэцгийн", "Жимсний", "Эм ургамлын", "Хуурсан", "Үр тарианы", "Ургамлын", "Чихэрлэг", "Исгэлэн сэрүүн", "Сэрүүцүүлэх", "Гашуун", "Өтгөн амт", "Цэвэр сэрүүн", "Амтны үнэлгээ", "Мэдрэхүйн үнэлгээний хүснэгт", "Доорх зүйл бүрд 0–5 дарна уу; оноо тань дээд график дээр гарна.", "Гишүүдийн {n} сэтгэгдлийн дундаж.", "Одоогоор гишүүдийн сэтгэгдэл алга. Амталгааны сэтгэгдэлд үнэр, амтыг үнэлбэл дундаж энд гарна.", "Бичихдээ амтны үнэлгээ үлдээгээрэй. Дундаж утгууд тань энд цугларна.", "Teakipedia мэдрэхүйн үнэлгээний хүснэгт", "", "Гишүүдийн мэдрэхүйн үнэлгээний хүснэгт", "Энэ орцыг уухад зөвлөдөггүй тул зөвхөн үнэрийг лавлагаа болгоно уу.", "({n}) үнэлгээний дундаж"], "my": ["ရနံ့", "အရသာ", "ပန်းရနံ့", "သစ်သီးရနံ့", "ဆေးမြစ်ရနံ့", "လှော်ထားသောရနံ့", "ကောက်နှံရနံ့", "ဟင်းခတ်ရနံ့", "ချိုသော", "ချဉ်လန်းသော", "လန်းဆန်းသော", "ခါးသော", "အရသာပြည့်ဝ", "သန့်ရှင်းလန်းဆန်း", "အရသာအကဲဖြတ်ချက်", "အာရုံခံအကဲဖြတ်ဇယား", "အချက်တစ်ခုစီအောက်တွင် 0–5 ကိုနှိပ်ပါ၊ သင့်အမှတ် အထက်ဇယားတွင် ပေါ်လာမည်။", "အဖွဲ့ဝင်သုံးသပ်ချက် {n} ခု၏ ပျမ်းမျှ။", "အဖွဲ့ဝင်သုံးသပ်ချက် မရှိသေးပါ။ မြည်းစမ်းသုံးသပ်ချက်တွင် ရနံ့နှင့်အရသာကို အကဲဖြတ်ပါ၊ ပျမ်းမျှ ဤနေရာတွင် ပေါ်လာမည်။", "မှတ်တမ်းတင်ချိန်တွင် အရသာအကဲဖြတ်ချက် ချန်ထားပါ။ သင့်ပျမ်းမျှများ ဤနေရာတွင် စုစည်းမည်။", "Teakipedia အာရုံခံအကဲဖြတ်ဇယား", "", "အဖွဲ့ဝင် အာရုံခံအကဲဖြတ်ဇယား", "ဤပါဝင်ပစ္စည်းကို သောက်ရန် မအကြံပြုပါ၊ ရနံ့ဘက်ကိုသာ ကိုးကားပါ။", "အကဲဖြတ်ချက် ({n}) ခု၏ ပျမ်းမျှ"], "km": ["ក្លិន", "រសជាតិ", "ផ្កា", "ផ្លែឈើ", "ឱសថ", "លីង", "គ្រាប់ធញ្ញជាតិ", "រុក្ខជាតិ", "ផ្អែម", "ជូរស្រស់", "ស្រស់ស្រាយ", "ល្វីង", "ឈ្ងុយឆ្ងាញ់", "ស្អាតស្រស់", "ការវាយតម្លៃរសជាតិ", "តារាងវាយតម្លៃអារម្មណ៍", "ចុច 0–5 នៅក្រោមធាតុនីមួយៗ ពិន្ទុរបស់អ្នកនឹងបង្ហាញលើតារាងខាងលើ។", "មធ្យមភាគនៃការវាយតម្លៃសមាជិក {n}។", "មិនទាន់មានការវាយតម្លៃសមាជិកទេ។ វាយតម្លៃក្លិននិងរសជាតិក្នុងការភ្លក់ ហើយមធ្យមភាគនឹងបង្ហាញនៅទីនេះ។", "ទុកការវាយតម្លៃរសជាតិនៅពេលកត់ត្រា។ មធ្យមភាគរបស់អ្នកនឹងប្រមូលនៅទីនេះ។", "តារាងវាយតម្លៃអារម្មណ៍ Teakipedia", "", "តារាងវាយតម្លៃអារម្មណ៍សមាជិក", "គ្រឿងផ្សំនេះមិនត្រូវបានណែនាំឱ្យផឹកទេ សូមយោងតែផ្នែកក្លិនប៉ុណ្ណោះ។", "មធ្យមភាគនៃការវាយតម្លៃ ({n})"], "da": ["Aroma", "Smag", "Blomstret", "Frugtig", "Medicinsk", "Ristet", "Kornagtig", "Urteagtig", "Sød", "Syrlig-frisk", "Forfriskende", "Bitter", "Fyldig", "Ren-frisk", "Smagsprofil", "Sensorisk tabel", "Tryk på 0–5 under hvert punkt; din score vises i diagrammet ovenfor.", "Gennemsnit af {n} medlemsanmeldelse(r).", "Ingen medlemsanmeldelser endnu. Bedøm aroma og smag i en smagsanmeldelse, så vises gennemsnittet her.", "Efterlad en smagsprofil, når du registrerer. Dine gennemsnit samles her.", "Sensorisk tabel fra Teakipedia", "", "Medlemmernes sensoriske tabel", "Denne ingrediens anbefales ikke til at drikke, så brug kun aromasiden som reference.", "Gennemsnit af ({n}) vurderinger"], "fi": ["Tuoksu", "Maku", "Kukkaista", "Hedelmäistä", "Lääkinnällistä", "Paahdettua", "Viljaista", "Yrttistä", "Makea", "Kirpeän raikas", "Raikastava", "Kitkerä", "Täyteläinen", "Puhdas raikas", "Makuprofiili", "Aistinvarainen taulukko", "Napauta 0–5 kunkin kohdan alla; pisteesi näkyy yllä olevassa kaaviossa.", "Keskiarvo {n} jäsenarvostelusta.", "Ei vielä jäsenarvosteluja. Arvioi tuoksu ja maku maisteluarvostelussa, niin keskiarvo näkyy tässä.", "Jätä makuprofiili kirjatessasi. Keskiarvosi kerääntyvät tähän.", "Teakipedian aistinvarainen taulukko", "", "Jäsenten aistinvarainen taulukko", "Tätä ainesosaa ei suositella juotavaksi, joten käytä vain tuoksupuolta viitteenä.", "Keskiarvo ({n}) arviosta"], "sv": ["Arom", "Smak", "Blommig", "Fruktig", "Medicinsk", "Rostad", "Spannmål", "Örtig", "Söt", "Syrligt frisk", "Uppfriskande", "Bitter", "Mustig", "Ren-fräsch", "Smakprofil", "Sensorisk tabell", "Tryck på 0–5 under varje punkt; din poäng visas i diagrammet ovan.", "Genomsnitt av {n} medlemsrecension(er).", "Inga medlemsrecensioner än. Betygsätt arom och smak i en provningsrecension så visas genomsnittet här.", "Lämna en smakprofil när du registrerar. Dina genomsnitt samlas här.", "Sensorisk tabell från Teakipedia", "", "Medlemmarnas sensoriska tabell", "Denna ingrediens rekommenderas inte att dricka, så använd endast aromsidan som referens.", "Genomsnitt av ({n}) bedömningar"], "he": ["ניחוח", "טעם", "פרחוני", "פירותי", "צמחי מרפא", "קלוי", "דגנים", "עשבי תיבול", "מתוק", "חמצמץ רענן", "מרענן", "מריר", "עשיר", "נקי", "פרופיל טעם", "טבלת הערכה חושית", "הקישו 0–5 מתחת לכל פריט; הציון יופיע בתרשים שלמעלה.", "ממוצע של {n} חוות דעת של חברים.", "עדיין אין חוות דעת של חברים. דרגו ניחוח וטעם בחוות דעת טעימה והממוצע יופיע כאן.", "השאירו פרופיל טעם כשאתם רושמים. הממוצעים שלכם יתאספו כאן.", "טבלת הערכה חושית של Teakipedia", "", "טבלת הערכה חושית של חברים", "מרכיב זה אינו מומלץ לשתייה, לכן יש להתייחס רק לצד הניחוח.", "ממוצע של ({n}) הערכות"], "tl": ["Aroma", "Lasa", "Mabulaklak", "Maprutas", "Halamang gamot", "Inihaw", "Mabutil", "Madahon", "Matamis", "Maasim na sariwa", "Nakakapresko", "Mapait", "Malasa", "Malinis", "Profile ng lasa", "Talahanayan ng pandama", "I-tap ang 0–5 sa ilalim ng bawat aytem; lalabas ang puntos mo sa tsart sa itaas.", "Katamtaman ng {n} review ng miyembro.", "Wala pang review ng miyembro. Bigyan ng puntos ang aroma at lasa sa review ng pagtikim at lalabas dito ang katamtaman.", "Mag-iwan ng profile ng lasa kapag nagtatala. Dito maiipon ang iyong mga katamtaman.", "Talahanayan ng pandama ng Teakipedia", "", "Talahanayan ng pandama ng mga miyembro", "Hindi inirerekomendang inumin ang sangkap na ito, kaya ang aroma lamang ang gawing sanggunian.", "Katamtaman ng ({n}) pagsusuri"], "sw": ["Harufu", "Ladha", "Ya maua", "Ya matunda", "Ya dawa za mitishamba", "Ya kuchoma", "Ya nafaka", "Ya majani", "Tamu", "Chachu safi", "Inayoburudisha", "Kali", "Tajiri", "Safi", "Wasifu wa ladha", "Jedwali la tathmini ya hisi", "Gusa 0–5 chini ya kila kipengee; alama yako itaonekana kwenye chati iliyo juu.", "Wastani wa mapitio {n} ya wanachama.", "Bado hakuna mapitio ya wanachama. Tathmini harufu na ladha katika mapitio ya kuonja na wastani utaonekana hapa.", "Acha wasifu wa ladha unaporekodi. Wastani wako utakusanyika hapa.", "Jedwali la tathmini ya hisi la Teakipedia", "", "Jedwali la tathmini ya hisi la wanachama", "Kiungo hiki hakipendekezwi kunywewa, kwa hivyo tumia upande wa harufu tu kama rejea.", "Wastani wa tathmini ({n})"]};
  RADAR_TEXT.si = ["සුවඳ","රසය","මල් සුවඳ","පලතුරු","ඖෂධීය","බැදපු","ධාන්‍ය","ඖෂධ පැළෑටි","පැණි රස","ඇඹුල් මිහිරි","නැවුම්","තිත්ත","රසවත්","ප්‍රබෝධමත්","රස පැතිකඩ","සංවේදී ඇගයීම","සෑම අයිතමයක් යටම 0–5 තට්ටු කරන්න; ඔබේ ලකුණ ඉහත ප්‍රස්තාරයේ දිස් වේ.","සාමාජික සමාලෝචන {n}ක සාමාන්‍යය.","තවම සාමාජික සමාලෝචන නැත. රස බැලීමේ සමාලෝචනයක සුවඳ සහ රසය ශ්‍රේණිගත කරන්න, සාමාන්‍යය මෙහි දිස් වනු ඇත.","ඔබ වාර්තා කරන විට රස පැතිකඩක් තබන්න. ඔබේ සාමාන්‍යයන් මෙහි එකතු වේ.","ටීකිපීඩියා සංවේදී ඇගයීම","","සාමාජික සංවේදී ඇගයීම","මෙම අමුද්‍රව්‍යය පානය සඳහා නිර්දේශ නොකරන බැවින්, කරුණාකර සුවඳ පැත්ත යොමුවක් ලෙස පමණක් භාවිතා කරන්න.","ඇගයීම් ({n})ක සාමාන්‍යය"];
  RADAR_TEXT.bn = ["সুগন্ধ","স্বাদ","ফুলের","ফলমূলের","ঔষধি","ভাজা","শস্যের","ভেষজ","মিষ্টি","টক-সতেজ","সতেজ","তেতো","গভীর সুস্বাদু","নির্মল","স্বাদ-সুগন্ধের প্রোফাইল","সংবেদনশীল প্রোফাইল","প্রতিটি 항목ের নিচে 0–5 চাপুন; আপনার স্কোর উপরের চার্টে দেখা যাবে।","সদস্যদের {n}টি পর্যালোচনার গড়।","এখনো সদস্যদের কোনো পর্যালোচনা নেই। স্বাদ গ্রহণের পর্যালোচনায় সুগন্ধ ও স্বাদের মূল্যায়ন করুন, তাহলে গড় এখানে দেখা যাবে।","রেকর্ড করার সময় স্বাদ-সুগন্ধের প্রোফাইল রেখে যান। আপনার গড়গুলো এখানে জমা হবে।","টিকিপিডিয়ার সংবেদনশীল প্রোফাইল","","সদস্যদের সংবেদনশীল প্রোফাইল","এই উপাদানটি পান করার জন্য সুপারিশ করা হয় না, তাই অনুগ্রহ করে শুধু সুগন্ধের অংশটি রেফারেন্স হিসেবে নিন।","({n})টি মূল্যায়নের গড়"];
  function radarText(i) { var a = RADAR_TEXT[lang] || RADAR_TEXT.en; return a[i] || RADAR_TEXT.en[i]; }
  var RADAR_GROUPS = [
    { id: "aroma", ko: "향", en: "Aroma", axes: [
      { id: "floral", ko: "꽃향", en: "Floral" },
      { id: "fruit", ko: "과일향", en: "Fruity" },
      { id: "medicinal", ko: "약초향", en: "Medicinal" },
      { id: "roast", ko: "탄배향", en: "Roasted" },
      { id: "grain", ko: "곡물향", en: "Grainy" },
      { id: "herb", ko: "허브향", en: "Herbal" }
    ] },
    { id: "taste", ko: "맛", en: "Taste", axes: [
      { id: "sweet", ko: "달콤한맛", en: "Sweet" },
      { id: "tangy", ko: "상큼한맛", en: "Tangy" },
      { id: "umami", ko: "산뜻한맛", en: "Clean" },
      { id: "bitter", ko: "쌉쌀한맛", en: "Bitter" },
      { id: "nutty", ko: "구수한맛", en: "Savory" },
      { id: "refreshing", ko: "상쾌한맛", en: "Refreshing" }
    ] }
  ];
  function radarLabel(x) {
    var idx = { aroma: 0, taste: 1, floral: 2, fruit: 3, medicinal: 4, roast: 5, grain: 6, herb: 7,
      sweet: 8, tangy: 9, refreshing: 10, bitter: 11, nutty: 12, umami: 13 };
    return idx[x.id] != null ? radarText(idx[x.id]) : (lang === "ko" ? x.ko : x.en);
  }
  /* 외국어 항목명이 길면 두 줄로 나누고, 표를 덮지 않게 글자를 줄입니다. */
  function radarLabelLines(label) {
    var text = String(label || "");
    if (text.length <= 9 || text.indexOf(" ") < 0) return [text];
    var words = text.split(/\s+/), best = null;
    for (var i = 1; i < words.length; i++) {
      var a = words.slice(0, i).join(" "), b = words.slice(i).join(" ");
      var score = Math.max(a.length, b.length);
      if (!best || score < best.score) best = { score: score, lines: [a, b] };
    }
    return best ? best.lines : [text];
  }
  function radarTextUnits(text) {
    var units = 0;
    String(text || "").split("").forEach(function (ch) {
      var c = ch.charCodeAt(0);
      if (ch === " ") units += 0.32;
      else if (c >= 0x1100 && (c <= 0x11ff || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) || (c >= 0xf900 && c <= 0xfaff))) units += 1;
      else if (c >= 0x0900 && c <= 0x0e7f) units += 0.72;
      else units += 0.58;
    });
    return units;
  }
  function radarFontSize(lines, available, maxSize, minSize) {
    var widest = Math.max.apply(null, lines.map(radarTextUnits).concat([1]));
    return Math.max(minSize, Math.min(maxSize, available / widest));
  }
  function normRadar(scores, flavors) {
    var out = {};
    RADAR_GROUPS.forEach(function (g) { g.axes.forEach(function (a) {
      var v = scores ? Math.round(Number(scores[a.id]) || 0) : 0;
      out[a.id] = Math.max(0, Math.min(5, v));
    }); });
    if (!scores && flavors) {
      var old = normFlavors(flavors);
      var map = { floral: "floral", fruit: "fruit", herb: "herb", roast: "roast", smoke: "roast", sweet: "sweet", fresh: "refreshing", gosap: "bitter" };
      old.forEach(function (f) { if (map[f]) out[map[f]] = 3; });
    }
    return out;
  }
  function radarHas(scores) {
    var n = normRadar(scores);
    return Object.keys(n).some(function (k) { return n[k] > 0; });
  }
  function flavorsFromRadar(scores) {
    var n = normRadar(scores), out = [];
    function add(f) { if (out.indexOf(f) < 0) out.push(f); }
    if (n.floral) add("floral");
    if (n.fruit) add("fruit");
    if (n.grain || n.roast) add("roast");
    if (n.sweet) add("sweet");
    if (n.roast) add("smoke");
    if (n.herb || n.medicinal) add("herb");
    if (n.tangy || n.refreshing) add("fresh");
    if (n.bitter) add("gosap");
    return normFlavors(out);
  }
  function radarPoint(cx, cy, r, i, v) {
    var ang = (-90 + i * 60) * Math.PI / 180;
    return [cx + Math.cos(ang) * r * v / 5, cy + Math.sin(ang) * r * v / 5];
  }
  function radarSvg(group, scores, editable) {
    var cx = 140, cy = 100, r = 58, html = "";
    html += '<svg class="flavor-radar-svg" viewBox="0 0 280 200" role="img" aria-label="' + esc(radarLabel(group)) + '">';
    for (var step = 5; step >= 1; step--) {
      var pts = group.axes.map(function (_, i) {
        return radarPoint(cx, cy, r, i, step).map(function (n) { return n.toFixed(1); }).join(",");
      }).join(" ");
      html += '<polygon class="radar-grid" points="' + pts + '"></polygon>';
    }
    group.axes.forEach(function (a, i) {
      var end = radarPoint(cx, cy, r, i, 5);
      html += '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + end[0].toFixed(1) + '" y2="' + end[1].toFixed(1) + '"></line>';
    });
    var valuePts = group.axes.map(function (a, i) {
      return radarPoint(cx, cy, r, i, scores[a.id]).map(function (n) { return n.toFixed(1); }).join(",");
    }).join(" ");
    html += '<polygon class="radar-value" points="' + valuePts + '"></polygon>';
    group.axes.forEach(function (a, i) {
      var v = scores[a.id], pt = radarPoint(cx, cy, r, i, v);
      /* 글자는 꼭짓점에 붙인다: 위·아래는 꼭짓점 바로 위·아래 가운데,
         옆은 꼭짓점과 같은 높이에 두고 바깥쪽으로만 살짝 띄운다. */
      var vertex = radarPoint(cx, cy, r, i, 5), lp, anchor;
      if (i === 0) { lp = [cx, vertex[1] - 16]; anchor = "middle"; }
      else if (i === 3) { lp = [cx, vertex[1] + 22]; anchor = "middle"; }
      else if (vertex[0] > cx) { lp = [vertex[0] + 7, vertex[1]]; anchor = "start"; }
      else { lp = [vertex[0] - 7, vertex[1]]; anchor = "end"; }
      var vLabel = Math.round(v * 10) % 10 === 0 ? String(Math.round(v)) : v.toFixed(1);
      /* 항목명 줄 밑에 평균 점수 숫자를 따로 크게 둡니다. */
      var lines = radarLabelLines(radarLabel(a));
      var available = (i === 0 || i === 3) ? 140 : 82;
      var fontSize = radarFontSize(lines, available, 13, 7);
      var numSize = Math.min(18, fontSize * 1.45);
      var nameH = lines.length * fontSize * 1.16, totalH = nameH + numSize * 1.12;
      var cyLabel = Math.max(totalH / 2 + 1, Math.min(199 - totalH / 2, lp[1]));
      var firstY = cyLabel - totalH / 2 + fontSize * 0.58;
      html += '<text class="radar-label" x="' + lp[0].toFixed(1) + '" y="' + firstY.toFixed(1) +
        '" text-anchor="' + anchor + '" dominant-baseline="middle" style="font-size:' + fontSize.toFixed(1) + 'px">' +
        lines.map(function (line, li) {
          return '<tspan x="' + lp[0].toFixed(1) + '" dy="' + (li === 0 ? 0 : fontSize * 1.16).toFixed(1) + '">' + esc(line) + '</tspan>';
        }).join("") +
        '<tspan class="radar-score-num" x="' + lp[0].toFixed(1) + '" dy="' + (fontSize * 0.58 + numSize * 0.62).toFixed(1) +
        '" style="font-size:' + numSize.toFixed(1) + 'px;font-weight:700">' + esc(vLabel) + '</tspan></text>';
      html += '<circle class="radar-dot" cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="3.6"></circle>';
    });
    return html + "</svg>";
  }
  /* 평가 입력은 차트 아래 항목별 0~5점 버튼으로 한다(축 위 점은 작아 누르기 어려움).
     버튼을 누르면 위 6각형에 점이 찍혀 나타난다. */
  function radarScoreRows(group, scores) {
    return '<div class="radar-score-rows">' + group.axes.map(function (a) {
      var v = scores[a.id], btns = "";
      for (var s = 0; s <= 5; s++) {
        btns += '<button type="button" class="radar-score-btn' + (s === v ? " is-on" : (s < v ? " is-fill" : "")) +
          '" data-radar-point data-radar-axis="' + a.id + '" data-radar-score="' + s +
          '" aria-pressed="' + (s === v) + '" aria-label="' + esc(radarLabel(a)) + ' ' + s + '">' + s + '</button>';
      }
      return '<div class="radar-score-row"><span class="radar-score-name">' + esc(radarLabel(a)) +
        '</span><span class="radar-score-btns">' + btns + '</span></div>';
    }).join("") + '</div>';
  }
  function flavorRadarHtml(scores, editable, flavors, rawScores) {
    var n = normRadar(scores, flavors);
    if (rawScores && scores) {
      /* 통계 평균처럼 소수 점수를 그대로 그릴 때 씁니다. */
      RADAR_GROUPS.forEach(function (g) { g.axes.forEach(function (a) {
        n[a.id] = Math.max(0, Math.min(5, Number(scores[a.id]) || 0));
      }); });
    }
    return '<div class="flavor-radars' + (editable ? " is-editable" : " is-readonly") + '" data-radar-wrap data-radar-scores="' +
      esc(JSON.stringify(n)) + '">' + RADAR_GROUPS.map(function (g) {
        return '<figure class="flavor-radar flavor-radar--' + g.id + '"><figcaption>' + esc(radarLabel(g)) + '</figcaption>' + radarSvg(g, n, editable) +
          (editable ? radarScoreRows(g, n) : "") + '</figure>';
      }).join("") + (editable ? '<p class="radar-hint">' + esc(radarText(16)) + '</p>' : "") + '</div>';
  }
  function readRadar(root) {
    var wrap = root && root.querySelector ? root.querySelector("[data-radar-wrap]") : null;
    if (!wrap) return normRadar(null);
    try { return normRadar(JSON.parse(wrap.getAttribute("data-radar-scores") || "{}")); }
    catch (e) { return normRadar(null); }
  }
  function setRadarPoint(point) {
    var wrap = point.closest("[data-radar-wrap]");
    if (!wrap) return;
    var scores = readRadar(wrap.parentNode || wrap);
    /* readRadar는 부모에서 찾으므로 wrap 자체 값도 직접 반영 */
    try { scores = normRadar(JSON.parse(wrap.getAttribute("data-radar-scores") || "{}")); } catch (e) {}
    var axis = point.getAttribute("data-radar-axis"), score = point.getAttribute("data-radar-score");
    scores[axis] = Number(score) || 0;
    var holder = document.createElement("div");
    holder.innerHTML = flavorRadarHtml(scores, true);
    var fresh = holder.firstChild;
    wrap.replaceWith(fresh);
    var btn = fresh.querySelector('[data-radar-axis="' + axis + '"][data-radar-score="' + score + '"]');
    if (btn && btn.focus) btn.focus({ preventScroll: true });
  }
  document.addEventListener("click", function (e) {
    var point = e.target && e.target.closest ? e.target.closest("[data-radar-point]") : null;
    if (point) setRadarPoint(point);
  });
  function recordTs(n) {
    if (n && n.drankAt) {
      var ts = Date.parse(n.drankAt + "T12:00:00");
      if (!isNaN(ts)) return ts;
    }
    return (n && n.createdAt) || 0;
  }
  function recordDateLabel(n) {
    var ts = recordTs(n);
    return ts ? L.fmtDate(lang, new Date(ts)) : noteDate(n);
  }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function recordsOfTea(teaId) {
    return loadNotes().filter(function (n) {
      return n.teaId === teaId;
    });
  }

  function recordFormHtml(teaId, rec) {
    return (
      '<div class="rec-form" data-rec-form data-tea-id="' + esc(teaId || "") +
      '" data-rec-id="' + esc(rec ? rec.id : "") + '">' +
      '<div class="field"><label>' + esc(t("records.date")) + '</label>' +
      '<input type="date" data-rec-date value="' + esc(rec && rec.drankAt ? rec.drankAt : todayStr()) + '" /></div>' +
      '<div class="field"><label>' + esc(radarText(14)) + '</label>' +
      flavorRadarHtml(rec ? rec.radar : null, true, rec ? rec.flavors : null) +
      "</div>" +
      '<div class="field"><label>' + esc(t("records.memo")) + '</label>' +
      '<textarea data-rec-memo placeholder="' + esc(t("records.memoPh")) + '">' +
      esc(rec ? rec.note || "" : "") + "</textarea></div>" +
      '<div class="rec-form-btns">' +
      '<button type="button" class="btn btn-outline" data-rec-cancel>' + esc(t("records.cancel")) + "</button>" +
      '<button type="button" class="btn btn-dark" data-rec-save>' + esc(t("records.save")) + "</button>" +
      "</div></div>"
    );
  }

  function recordItemHtml(n, showTea) {
    var tea = noteTeaOf(n);
    var chip = "";
    if (showTea) {
      chip = tea.custom
        ? '<span class="note-tea note-tea-custom">' + esc(tea.name) + "</span>"
        : '<button type="button" class="note-tea note-tea-btn" data-rec-open="' + esc(n.teaId) +
          '" style="background:' + tea.accentSoft + ";color:" + tea.accent + '">' + esc(tea.name) + "</button>";
    }
    return (
      '<div class="rec-item" data-rec-item="' + esc(n.id) + '">' +
      '<div class="rec-top">' + chip +
      '<span class="rec-date">' + esc(recordDateLabel(n)) + "</span>" +
      '<span class="rec-actions">' +
      '<button type="button" class="rec-act" data-rec-edit="' + esc(n.id) + '">' + esc(t("records.edit")) + "</button>" +
      '<button type="button" class="rec-act" data-rec-del="' + esc(n.id) +
      '" aria-label="' + esc(t("a11y.delete", { name: tea.name || n.name || "" })) + '">' +
      '<svg width="14" height="14"><use href="#ic-trash"/></svg></button>' +
      "</span></div>" +
      (radarHas(n.radar)
        ? flavorRadarHtml(n.radar, false)
        : normFlavors(n.flavors).length
          ? '<div class="rec-tags">' + normFlavors(n.flavors).map(function (f) {
              return '<span class="rec-tag">' + esc(t("flavor." + f)) + "</span>";
            }).join("") + "</div>"
          : "") +
      (n.note ? '<p class="rec-memo">' + esc(n.note) + "</p>" : "") +
      "</div>"
    );
  }

  /* 다우 회원(rank>=1)부터 열리는 기능 잠금 — 차 문화·커뮤니티·내 기록 공용 */
  function memberLocked() {
    var X = window.TeaFaiExtra;
    return !!(X && X.membershipLive && X.membershipLive() && X.unlocked && !X.unlocked());
  }
  function memberLockHtml(titleKey, bodyKey) {
    return (
      '<div class="lock-card"><h3>' + esc(t(titleKey)) + "</h3><p>" +
      esc(t(bodyKey)) + "</p>" +
      '<button class="btn btn-dark" type="button" data-member-plans>' +
      esc(t("member.commPlansBtn")) + "</button></div>"
    );
  }
  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest("[data-member-plans]")) go("partner");
  });

  /* 차 1:1 비교 (2026-12-21 CHOI) — 다우 회원부터. 상세의 비교 버튼을
     누르면 다른 차를 골라 향미·카페인·우림 등을 나란히 보여 줍니다. */
  var compareState = { baseId: null, otherId: null, group: "all", q: "" };
  function compareGroupName(item) {
    if (item.groupName) return item.groupName;
    var g = (D.groups || []).filter(function (x) { return x.id === item.group; })[0];
    return g ? g.name : "";
  }
  function compareCaffeine(item) {
    if (!item.caffeine) return "";
    var cf = item.caffeine;
    return cf[0] === "none" ? t("caf.none") : t("caf." + cf[0]) + " " + cf[1] + "~" + cf[2] + "mg";
  }
  function compareRows(a, b) {
    var first = function (x) {
      return (x.steeps && x.steeps[0] ? fmtDur(x.steeps[0]) : "") +
        (x.rounds ? " · " + x.rounds : "");
    };
    return [
      [t("compare.group"), compareGroupName(a), compareGroupName(b)],
      [t("detail.sec.originLabel"), a.origin, b.origin],
      [t("guide.ox"), a.oxidation, b.oxidation],
      [t("detail.sec.flavor"), a.flavor, b.flavor],
      [t("caf.label"), compareCaffeine(a), compareCaffeine(b)],
      [t("fact.temp"), a.tempRange, b.tempRange],
      [t("fact.leaf"), (a.leaf || "") + " / " + (a.water || ""), (b.leaf || "") + " / " + (b.water || "")],
      [t("fact.first"), first(a), first(b)],
      [t("detail.sec.brewPoints"), a.brewTip, b.brewTip],
      [t("detail.sec.pairingTitle"), a.pairing, b.pairing]
    ].filter(function (r) { return (r[1] || "").trim() || (r[2] || "").trim(); });
  }
  function compareHeadHtml(item) {
    var thumb = item.photo
      ? '<span class="cmp-thumb"><img src="' + esc(thumbSrc(item.photo)) + '" alt="" loading="lazy" width="72" height="72"' + photoStyle(item.photo) + " /></span>"
      : '<span class="cmp-thumb cmp-glyph" style="background:' + item.accentSoft + ";color:" + item.accent + '">' + esc(item.hanja || "") + "</span>";
    return '<div class="cmp-head">' + thumb + "<b>" + esc(item.name) + "</b>" +
      (item.oneLine ? "<p>" + esc(item.oneLine) + "</p>" : "") + "</div>";
  }
  /* 관능평가표 비교 — 상세와 같은 평균(sensoryData)을 향·맛 레이더
     두 개에 두 차를 겹쳐 그리고, 항목별 점수도 나란히 보여 줍니다. */
  function compareScoreText(v) {
    v = Math.max(0, Math.min(5, Number(v) || 0));
    return Math.round(v * 10) % 10 === 0 ? String(Math.round(v)) : v.toFixed(1);
  }
  function compareRadarSvg(group, avgA, avgB) {
    var cx = 140, cy = 100, r = 58, html = "";
    html += '<svg class="flavor-radar-svg" viewBox="0 0 280 200" role="img" aria-label="' + esc(radarLabel(group)) + '">';
    for (var step = 5; step >= 1; step--) {
      var pts = group.axes.map(function (_, i) {
        return radarPoint(cx, cy, r, i, step).map(function (n) { return n.toFixed(1); }).join(",");
      }).join(" ");
      html += '<polygon class="radar-grid" points="' + pts + '"></polygon>';
    }
    group.axes.forEach(function (a, i) {
      var end = radarPoint(cx, cy, r, i, 5);
      html += '<line class="radar-axis" x1="' + cx + '" y1="' + cy + '" x2="' + end[0].toFixed(1) + '" y2="' + end[1].toFixed(1) + '"></line>';
    });
    [avgA, avgB].forEach(function (avg, k) {
      var valuePts = group.axes.map(function (a, i) {
        return radarPoint(cx, cy, r, i, avg[a.id] || 0).map(function (n) { return n.toFixed(1); }).join(",");
      }).join(" ");
      html += '<polygon class="cmp-radar-value cmp-radar-' + (k ? "b" : "a") + '" points="' + valuePts + '"></polygon>';
      group.axes.forEach(function (a, i) {
        var pt = radarPoint(cx, cy, r, i, avg[a.id] || 0);
        html += '<circle class="cmp-radar-dot cmp-radar-' + (k ? "b" : "a") + '" cx="' + pt[0].toFixed(1) + '" cy="' + pt[1].toFixed(1) + '" r="3.2"></circle>';
      });
    });
    group.axes.forEach(function (a, i) {
      var vertex = radarPoint(cx, cy, r, i, 5), lp, anchor;
      if (i === 0) { lp = [cx, vertex[1] - 14]; anchor = "middle"; }
      else if (i === 3) { lp = [cx, vertex[1] + 20]; anchor = "middle"; }
      else if (vertex[0] > cx) { lp = [vertex[0] + 7, vertex[1]]; anchor = "start"; }
      else { lp = [vertex[0] - 7, vertex[1]]; anchor = "end"; }
      var lines = radarLabelLines(radarLabel(a));
      var available = (i === 0 || i === 3) ? 140 : 82;
      var fontSize = radarFontSize(lines, available, 13, 7);
      var totalH = lines.length * fontSize * 1.16;
      var cyLabel = Math.max(totalH / 2 + 1, Math.min(199 - totalH / 2, lp[1]));
      var firstY = cyLabel - totalH / 2 + fontSize * 0.58;
      html += '<text class="radar-label" x="' + lp[0].toFixed(1) + '" y="' + firstY.toFixed(1) +
        '" text-anchor="' + anchor + '" dominant-baseline="middle" style="font-size:' + fontSize.toFixed(1) + 'px">' +
        lines.map(function (line, li) {
          return '<tspan x="' + lp[0].toFixed(1) + '" dy="' + (li === 0 ? 0 : fontSize * 1.16).toFixed(1) + '">' + esc(line) + '</tspan>';
        }).join("") + "</text>";
    });
    return html + "</svg>";
  }
  function compareSensoryHtml(a, b) {
    var dataA = sensoryData(a), dataB = sensoryData(b);
    var legend = function (item, data, cls) {
      return '<span class="cmp-legend-item"><span class="cmp-legend-dot ' + cls + '"></span>' +
        esc(item.name) +
        (data.count ? " · " + esc(radarText(24).replace("{n}", data.count)) : "") + "</span>";
    };
    var charts = '<div class="cmp-sensory-charts">' + RADAR_GROUPS.map(function (g) {
      return '<figure class="flavor-radar flavor-radar--' + g.id + '"><figcaption>' +
        esc(radarLabel(g)) + "</figcaption>" + compareRadarSvg(g, dataA.avg, dataB.avg) + "</figure>";
    }).join("") + "</div>";
    var rows = RADAR_GROUPS.map(function (g) {
      return '<div class="cmp-score-group"><div class="cmp-label">' + esc(radarLabel(g)) + "</div>" +
        g.axes.map(function (ax) {
          return '<div class="cmp-score-row"><span class="cmp-score-name">' + esc(radarLabel(ax)) + "</span>" +
            '<span class="cmp-score cmp-score-a">' + esc(compareScoreText(dataA.avg[ax.id])) + "</span>" +
            '<span class="cmp-score cmp-score-b">' + esc(compareScoreText(dataB.avg[ax.id])) + "</span></div>";
        }).join("") + "</div>";
    }).join("");
    rows = '<div class="cmp-scores">' + rows + "</div>";
    var notes = [dataA.note, dataB.note].filter(function (n, i, arr) {
      return n && arr.indexOf(n) === i;
    }).map(function (n) { return '<p class="cmp-sensory-note">' + esc(n) + "</p>"; }).join("");
    return '<div class="cmp-label cmp-sensory-title">' + esc(radarText(15)) + "</div>" +
      '<div class="cmp-legend">' + legend(a, dataA, "cmp-legend-a") + legend(b, dataB, "cmp-legend-b") + "</div>" +
      charts + rows + notes;
  }
  function compareTableHtml(a, b) {
    return '<div class="cmp-grid">' + compareHeadHtml(a) + compareHeadHtml(b) +
      compareRows(a, b).map(function (r) {
        return '<div class="cmp-label">' + esc(r[0]) + "</div>" +
          '<div class="cmp-cell">' + esc(r[1] || "-") + "</div>" +
          '<div class="cmp-cell">' + esc(r[2] || "-") + "</div>";
      }).join("") + compareSensoryHtml(a, b) + "</div>" +
      '<button class="btn btn-outline btn-block" type="button" data-cmp-change>' +
      esc(t("compare.change")) + "</button>";
  }
  function compareCandidates(base, q) {
    q = (q || "").trim().toLowerCase();
    var group = compareState.group || "all";
    var inGroup = function (x) { return filterMatch(x, group); };
    var pool;
    if (q) {
      pool = (D.teas || []).filter(function (x) {
        if (x.id === base.id || x.kind === "group" || !inGroup(x)) return false;
        var hay = [x.name, x.sub, x.hz, x.hs, x.rom].concat(x.alias || []).join(" ").toLowerCase();
        return hay.indexOf(q) >= 0;
      });
      return sortTeaList(pool).slice(0, 80);
    }
    var seen = {};
    pool = [];
    var push = function (x) {
      if (x && x.id !== base.id && x.kind !== "group" && inGroup(x) && !seen[x.id]) {
        seen[x.id] = 1; pool.push(x);
      }
    };
    (D.teas || []).forEach(push);
    /* 비교 목록은 지금 언어의 차 이름순(한국어 가나다순)으로 보여 줍니다. */
    return sortTeaList(pool);
  }
  /* 계열 필터 칩 — 백과 계열 칩과 같은 순서·개수 표기. */
  function compareChipsHtml(base) {
    var countOf = function (gid) {
      return (D.teas || []).filter(function (x) {
        return x.id !== base.id && x.kind !== "group" && filterMatch(x, gid);
      }).length;
    };
    var items = groupChipItems();
    return '<div class="chip-row wrap cmp-chips">' + items.map(function (item) {
      return '<button type="button" class="chip small" data-cmp-group="' + esc(item.id) +
        '" aria-pressed="' + (compareState.group === item.id) + '">' +
        esc(item.name) + "</button>";
    }).join("") + "</div>";
  }
  function comparePickerHtml(base, q) {
    var list = compareCandidates(base, q);
    return '<p class="sheet-lead">' + esc(t("compare.pick")) + "</p>" +
      '<input class="cmp-search" type="search" enterkeyhint="search" data-cmp-search placeholder="' +
      esc(t("compare.searchPh")) + '" value="' + esc(q || "") + '" />' +
      compareChipsHtml(base) +
      '<div class="cmp-list">' +
      (list.length ? list.map(function (x) {
        var thumb = x.photo
          ? '<img src="' + esc(thumbSrc(x.photo)) + '" alt="" loading="lazy" width="40" height="40"' + photoStyle(x.photo) + " />"
          : '<span class="cmp-glyph-sm" style="background:' + x.accentSoft + ";color:" + x.accent + '">' + esc(x.hanja || "") + "</span>";
        var meta = [compareGroupName(x), countryName(x)].filter(Boolean).join(" · ");
        return '<button type="button" class="cmp-item" data-cmp-pick="' + esc(x.id) + '">' +
          '<span class="cmp-item-thumb">' + thumb + "</span>" +
          '<span class="cmp-item-text"><b>' + esc(x.name) + "</b>" +
          (meta ? "<small>" + esc(meta) + "</small>" : "") + "</span></button>";
      }).join("") : '<p class="cmp-empty">' + esc(t("compare.empty")) + "</p>") +
      "</div>";
  }
  function compareModal() {
    var modal = $("#compareModal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.className = "modal";
    modal.id = "compareModal";
    modal.innerHTML =
      '<div class="modal-back" data-cmp-close></div>' +
      '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="compareTitle">' +
        '<div class="sheet-head"><h2 id="compareTitle"></h2>' +
        '<button class="sheet-close" type="button" data-cmp-close aria-label="">' +
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>' +
        "</button></div>" +
        '<div class="sheet-body" data-cmp-body></div>' +
      "</div>";
    document.body.appendChild(modal);
    modal.addEventListener("click", function (e) {
      var close = e.target.closest && e.target.closest("[data-cmp-close]");
      if (close) { closeCompare(); return; }
      var chip = e.target.closest && e.target.closest("[data-cmp-group]");
      if (chip) {
        compareState.group = chip.getAttribute("data-cmp-group");
        renderCompare();
        return;
      }
      var pick = e.target.closest && e.target.closest("[data-cmp-pick]");
      if (pick) {
        compareState.otherId = pick.getAttribute("data-cmp-pick");
        renderCompare();
        return;
      }
      if (e.target.closest && e.target.closest("[data-cmp-change]")) {
        compareState.otherId = null;
        renderCompare();
      }
    });
    modal.addEventListener("input", function (e) {
      if (!e.target.matches || !e.target.matches("[data-cmp-search]")) return;
      var base = D.byId(compareState.baseId);
      if (!base) return;
      var body = modal.querySelector("[data-cmp-body]");
      var q = e.target.value;
      compareState.q = q;
      body.innerHTML = comparePickerHtml(base, q);
      var input = body.querySelector("[data-cmp-search]");
      if (input) {
        input.focus();
        try { input.setSelectionRange(q.length, q.length); } catch (err) {}
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeCompare();
    });
    return modal;
  }
  function renderCompare() {
    var modal = compareModal();
    var base = D.byId(compareState.baseId);
    if (!base) { closeCompare(); return; }
    modal.querySelector("#compareTitle").textContent = t("compare.title");
    modal.querySelector(".sheet-close").setAttribute("aria-label", t("comm.close"));
    var other = compareState.otherId ? D.byId(compareState.otherId) : null;
    modal.querySelector("[data-cmp-body]").innerHTML =
      other ? compareTableHtml(base, other) : comparePickerHtml(base, compareState.q || "");
    modal.hidden = false;
    syncModalOpen();
  }
  function closeCompare() {
    var modal = $("#compareModal");
    if (modal) modal.hidden = true;
    syncModalOpen();
  }
  function openCompare(id) {
    if (memberLocked()) {
      toast(t("compare.locked"));
      go("partner");
      return;
    }
    compareState.baseId = id;
    compareState.otherId = null;
    compareState.group = "all";
    compareState.q = "";
    renderCompare();
  }
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest && e.target.closest("[data-compare-tea]");
    if (btn) openCompare(btn.getAttribute("data-compare-tea"));
  });

  /* 차 상세 안의 내 기록 섹션 — 기존 .detail 폼 그대로 */
  function myRecordInnerHtml(item) {
    if (memberLocked()) {
      return (
        "<h4>" + esc(t("records.title")) + "</h4>" +
        "<p>" + esc(t("member.recordsLockBody")) + "</p>" +
        '<button class="btn btn-outline btn-block" type="button" data-member-plans>' +
        esc(t("member.commPlansBtn")) + "</button>"
      );
    }
    var recs = recordsOfTea(item.id);
    /* 기록이 없으면 제목만 홀로 남지 않게 섹션 자체를 비웁니다.
       기록 추가는 버튼 묶음의 "이 차의 시음 기록 추가"로 그대로 들어갑니다. */
    if (!recs.length) return "";
    return (
      "<h4>" + esc(t("records.title")) +
      " · " + esc(t("records.count", { n: recs.length })) + "</h4>" +
      recs.map(function (n) { return recordItemHtml(n, false); }).join("")
    );
  }
  function myRecordHtml(item) {
    var inner = myRecordInnerHtml(item);
    return '<div class="detail my-record" data-my-record="' + esc(item.id) + '"' +
      (inner ? "" : " hidden") + ">" + inner + "</div>";
  }
  function refreshMyRecord(teaId) {
    var sec = $('[data-my-record="' + teaId + '"]');
    var tea = D.byId(teaId);
    if (!sec || !tea || tea.id !== teaId) return;
    sec.innerHTML = myRecordInnerHtml(tea);
    sec.hidden = !sec.innerHTML;
    bindRecordControls(sec);
  }

  function recordsEntryHtml() {
    var count = loadNotes().length;
    return (
      '<button type="button" class="begin-quiz begin-records" id="beginRecords">' +
      '<span class="qs-spark" aria-hidden="true">★</span><span class="qs-text"><b>' +
      esc(t("records.title")) +
      (count ? " · " + esc(t("records.count", { n: count })) : "") +
      '</b></span><span class="qs-cta"><svg width="13" height="13"><use href="#ic-arrow" /></svg></span></button>'
    );
  }
  function bindRecordsEntry(box) {
    var b = $("#beginRecords", box);
    if (b) b.addEventListener("click", function () { go("records"); });
  }
  /* 커뮤니티 탭 상단의 내 기록 진입 버튼 */
  function renderCommRecordsEntry() {
    var box = $("#commRecordsEntry");
    if (!box) return;
    if (memberLocked()) { box.innerHTML = ""; box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = recordsEntryHtml();
    bindRecordsEntry(box);
  }

  /* 내 기록 통계 · 월간 리캡 · 향미 분포 */
  function recordsStatsHtml(notes) {
    var now = new Date();
    var monthNotes = notes.filter(function (n) {
      var d = new Date(recordTs(n));
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    });
    function topOf(list, keyFn) {
      var counts = {};
      var best = null;
      list.forEach(function (n) {
        var k = keyFn(n);
        if (!k) return;
        counts[k] = (counts[k] || 0) + 1;
        if (!best || counts[k] > counts[best]) best = k;
      });
      return best ? { key: best, n: counts[best] } : null;
    }
    function teaName(id) {
      var tea = id ? D.byId(id) : null;
      return tea ? tea.name : "";
    }
    var monthTop = topOf(monthNotes, function (n) { return n.teaId; });
    var topTea = topOf(notes, function (n) { return n.teaId; });
    var topGroup = topOf(notes, function (n) {
      var g = n.teaId ? D.groupOf(n.teaId) : null;
      return g ? g.id : null;
    });
    var groupName = "";
    if (topGroup) {
      var gObj = orderedGroups().filter(function (g) { return g.id === topGroup.key; })[0];
      groupName = gObj ? gObj.name : topGroup.key;
    }
    function row(label, value) {
      return '<div class="stat-row"><span>' + esc(label) + "</span><b>" + esc(value) + "</b></div>";
    }
    var html = '<div class="records-stats"><h2>' + esc(t("stats.title")) + "</h2>";
    if (notes.length) {
      html += row(t("stats.month"), t("records.count", { n: monthNotes.length }));
      html += row(t("stats.monthTop"), monthTop ? teaName(monthTop.key) + " · " + t("stats.times", { n: monthTop.n }) : t("stats.none"));
      html += row(t("stats.topTea"), topTea ? teaName(topTea.key) + " · " + t("stats.times", { n: topTea.n }) : t("stats.none"));
      html += row(t("stats.topGroup"), topGroup ? groupName + " · " + t("stats.times", { n: topGroup.n }) : t("stats.none"));
    }
    /* 향미 평가표(향 먼저, 그 다음 맛)를 그대로 가져와, 평가한 기록들의
       평균으로 보여 줍니다. 옛 향미 태그 항목은 더 이상 쓰지 않습니다. */
    var radarSum = {}, radarCount = 0;
    notes.forEach(function (n) {
      var scores = normRadar(n.radar, n.flavors);
      var has = Object.keys(scores).some(function (k) { return scores[k] > 0; });
      if (!has) return;
      radarCount++;
      Object.keys(scores).forEach(function (k) { radarSum[k] = (radarSum[k] || 0) + scores[k]; });
    });
    var radarAvg = {};
    RADAR_GROUPS.forEach(function (g) { g.axes.forEach(function (a) {
      radarAvg[a.id] = radarCount ? (radarSum[a.id] || 0) / radarCount : 0;
    }); });
    html += '<div class="stat-flavor"><span class="stat-flavor-title">' +
      esc(radarText(14)) + "</span>" +
      flavorRadarHtml(radarAvg, false, null, true);
    if (!radarCount) {
      html += '<p class="stat-none">' +
        esc(radarText(19)) + "</p>";
    }
    html += "</div></div>";
    return html;
  }

  /* 내 기록 목록 화면 — 날짜순, 눌러서 차 상세로 */
  function renderRecords() {
    var body = $("#recordsBody");
    if (!body) return;
    if (memberLocked()) {
      body.innerHTML =
        '<div class="records-head"><h1>' + esc(t("records.title")) + "</h1></div>" +
        marksCountsHtml() +
        memberLockHtml("member.recordsLockTitle", "member.recordsLockBody");
      return;
    }
    var notes = loadNotes();
    var count = notes.length;
    var html =
      '<div class="records-head"><h1>' + esc(t("records.title")) + "</h1>" +
      "<p>" + esc(t("records.lead")) + "</p></div>" +
      '<div class="note-stats">' +
      '<div class="note-stat"><span>' + esc(t("notes.statCups")) + "</span><b>" + count +
      "<small>" + esc(t("unit.cup")) + "</small></b></div>" +
      "</div>" +
      marksCountsHtml() +
      recordsStatsHtml(notes);
    if (!count) {
      html += '<div class="empty">' + t("records.empty") + "</div>";
    } else {
      html += '<div class="records-list">' + notes.map(function (n) {
        return '<article class="note-item">' + recordItemHtml(n, true) + "</article>";
      }).join("") + "</div>";
    }
    body.innerHTML = html;
    bindRecordControls(body);
  }

  function bindRecordControls(root) {
    if (!root) return;
    $$("[data-rec-add]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sec = btn.closest("[data-my-record]");
        var slot = sec ? $("[data-rec-form-slot]", sec) : null;
        /* 2×2 버튼 묶음에서는 폼 슬롯이 묶음 바로 아래에 있습니다 */
        if (!slot) {
          var more = btn.closest(".tea-more-inner");
          if (more) slot = $("[data-rec-form-slot]", more);
        }
        if (!slot && btn.nextElementSibling && btn.nextElementSibling.hasAttribute("data-rec-form-slot"))
          slot = btn.nextElementSibling;
        if (!slot) return;
        if (slot.innerHTML) { slot.innerHTML = ""; return; }
        slot.innerHTML = recordFormHtml(btn.getAttribute("data-rec-add"), null);
        bindRecordControls(slot);
        slot.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    });
    $$("[data-rec-cancel]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var form = btn.closest("[data-rec-form]");
        if (!form) return;
        var slot = form.closest("[data-rec-form-slot]");
        if (form.closest("#view-records")) renderRecords();
        else refreshMyRecord(form.getAttribute("data-tea-id"));
        if (slot) slot.innerHTML = "";
      });
    });
    $$("[data-rec-save]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var form = btn.closest("[data-rec-form]");
        if (!form) return;
        var teaId = form.getAttribute("data-tea-id") || null;
        var recId = form.getAttribute("data-rec-id") || "";
        var dateEl = $("[data-rec-date]", form);
        var memoEl = $("[data-rec-memo]", form);
        var drankAt = dateEl && dateEl.value ? dateEl.value : todayStr();
        var memo = memoEl ? memoEl.value.trim() : "";
        var radar = readRadar(form);
        var flavors = flavorsFromRadar(radar);
        var notes = loadNotes();
        var now = Date.now();
        if (recId) {
          notes.forEach(function (n) {
            if (n.id === recId) {
              delete n.rating;
              n.note = memo;
              n.drankAt = drankAt;
              n.flavors = flavors;
              n.radar = radar;
            }
          });
        } else {
          var tea = teaId ? D.byId(teaId) : null;
          notes.push({
            id: "n" + now + Math.random().toString(36).slice(2, 6),
            teaId: teaId,
            customTea: null,
            name: tea && tea.name ? tea.name : "",
            note: memo,
            flavors: flavors,
            radar: radar,
            drankAt: drankAt,
            createdAt: now,
            dateLabel: L.fmtDateTime(lang, now)
          });
        }
        saveNotes(notes);
        toast(t("toast.saved"));
        var slot = form.closest("[data-rec-form-slot]");
        if (form.closest("#view-records")) renderRecords();
        else { refreshMyRecord(teaId); refreshSensory(); }
        if (slot) slot.innerHTML = "";
      });
    });
    $$("[data-rec-edit]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-rec-edit");
        var rec = loadNotes().filter(function (n) { return n.id === id; })[0];
        var itemEl = btn.closest("[data-rec-item]");
        if (!rec || !itemEl) return;
        itemEl.innerHTML = recordFormHtml(rec.teaId, rec);
        bindRecordControls(itemEl);
      });
    });
    $$("[data-rec-del]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-rec-del");
        var rec = loadNotes().filter(function (n) { return n.id === id; })[0];
        saveNotes(loadNotes().filter(function (n) { return n.id !== id; }));
        toast(t("toast.deleted"));
        if (btn.closest("#view-records")) renderRecords();
        else if (rec) { refreshMyRecord(rec.teaId); refreshSensory(); }
      });
    });
    $$("[data-rec-open]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        go("guide");
        openTeaInGuide(btn.getAttribute("data-rec-open"));
      });
    });
  }

  /* ============================================================
     5. 나에게 맞는 차 찾기 (10문항 취향 테스트)
     ============================================================ */
  /* 문항과 선택지의 태그 점수 — data.js의 TRAITS 태그와 맞춥니다 */
  var QUIZ = [
    {
      key: "quiz.q1",
      opts: [
        { key: "quiz.q1a", tags: { "t-morning": 6, "m-energy": 4 } },
        { key: "quiz.q1b", tags: { "t-aftermeal": 6, "k-crisp": 3 } },
        { key: "quiz.q1c", tags: { "t-afternoon": 6, "m-calm": 3 } },
        { key: "quiz.q1d", tags: { "t-night": 7, "c-none": 5, "c-low": 3, "c-high": -4, "c-mid": -1 } }
      ]
    },
    {
      key: "quiz.q2",
      opts: [
        { key: "quiz.q2a", tags: { "a-roast": 7, "r-smoke": 2 } },
        { key: "quiz.q2b", tags: { "a-floral": 7, "m-calm": 2 } },
        { key: "quiz.q2c", tags: { "a-fruit": 7, "k-sweet": 2 } },
        { key: "quiz.q2d", tags: { "a-grass": 7, "m-refresh": 3 } },
        { key: "quiz.q2e", tags: { "a-malt": 7, "b-full": 2, "k-sweet": 2 } },
        { key: "quiz.q2f", tags: { "a-herb": 7, "m-refresh": 2 } }
      ]
    },
    {
      key: "quiz.q3",
      opts: [
        { key: "quiz.q3a", tags: { "b-light": 7, "m-refresh": 2 } },
        { key: "quiz.q3b", tags: { "b-medium": 7, "k-sweet": 2 } },
        { key: "quiz.q3c", tags: { "b-full": 7, "k-crisp": 1 } }
      ]
    },
    {
      key: "quiz.q4",
      opts: [
        { key: "quiz.q4a", tags: { "s-hot": 6 } },
        { key: "quiz.q4b", tags: { "s-iced": 6, "m-refresh": 3 } },
        { key: "quiz.q4c", tags: { "s-milk": 7, "b-full": 2, "k-sweet": 2 } }
      ]
    },
    {
      key: "quiz.q5",
      opts: [
        { key: "quiz.q5a", tags: { "c-high": 7, "c-mid": 4, "c-low": 1 } },
        { key: "quiz.q5b", tags: { "c-mid": 7, "c-low": 4, "c-high": 1 } },
        {
          key: "quiz.q5c",
          tags: { "c-none": 8, "c-low": 3, "c-mid": -2, "c-high": -9 },
          caffeineFree: true
        }
      ]
    },
    {
      key: "quiz.q6",
      opts: [
        { key: "quiz.q6a", tags: { "k-sweet": 7, "b-medium": 1 } },
        { key: "quiz.q6b", tags: { "k-crisp": 7, "r-clean": 1 } },
        { key: "quiz.q6c", tags: { "k-blend": 10, "a-fruit": 2, "a-floral": 2 }, groups: ["black"] },
        { key: "quiz.q6d", tags: { "k-grain": 10, "a-roast": 2 }, groups: ["everyday"] }
      ]
    },
    {
      key: "quiz.q7",
      opts: [
        { key: "quiz.q7a", tags: { "r-smoke": 7, "a-roast": 3 } },
        { key: "quiz.q7b", tags: { "r-smoke": 3, "r-clean": 3 } },
        { key: "quiz.q7c", tags: { "r-clean": 7 } }
      ]
    },
    {
      key: "quiz.q8",
      opts: [
        { key: "quiz.q8a", tags: { "p-meal": 7 } },
        { key: "quiz.q8b", tags: { "p-dessert": 7, "k-sweet": 2 } },
        { key: "quiz.q8c", tags: { "p-solo": 7, "m-calm": 3 } }
      ]
    },
    {
      key: "quiz.q9",
      opts: [
        { key: "quiz.q9a", tags: { "w-quick": 7 } },
        { key: "quiz.q9b", tags: { "w-gongfu": 7, "m-calm": 2 } }
      ]
    },
    {
      key: "quiz.q10",
      opts: [
        { key: "quiz.q10a", tags: { "m-calm": 7 } },
        { key: "quiz.q10b", tags: { "m-energy": 7, "c-high": 1 } },
        { key: "quiz.q10c", tags: { "m-cozy": 7 } },
        { key: "quiz.q10d", tags: { "m-refresh": 7 } }
      ]
    }
  ];

  var quizState = { step: 0, answers: [], result: null, timer: null };

  function traitList(teaId) {
    var raw = (D.traits && D.traits[teaId]) || "";
    return raw ? raw.split(" ") : [];
  }
  function hasTrait(teaId, tag) {
    return traitList(teaId).indexOf(tag) >= 0;
  }

  function openQuiz() {
    quizState = { step: 0, answers: [], result: null, timer: null };
    go("quiz");
    renderQuiz();
  }

  /* ───────── 차 지식 퀴즈 (문제집) — 주제별 10문제 랜덤 순서, 모두 이용 가능 ───────── */
  var examState = { list: [], idx: 0, score: 0, picked: -1 };
  var examLang = null; /* 출제 당시 언어 — 언어를 바꾸면 새 언어로 다시 출제합니다 */

  function examShuffle(a) {
    var arr = a.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function examSample(a, n) {
    return examShuffle(a).slice(0, n);
  }

  function examChoices(correct, distractors) {
    var opts = examShuffle([correct].concat(distractors));
    return { choices: opts, answer: opts.indexOf(correct) };
  }

  /* 2026-12-20 CHOI 재편성: 떼루아, 이야깃거리, 제다 핵심,
     우리기 포인트와 공부차 스타일로 마시기, 향미, 화학적 요소,
     음식 페어링 각 1문제, 용어사전 1문제, 찻잎 사진 그림문제 1문제
     (2026-12-28 CHOI: 한 문제 정도는 그림문제), 차상식 카드 1문제.
     총 10문제, 출제 순서는 무작위. 데이터는 모든 찻잎(558종)이다. */
  var EXAM_CATS = ["exam.cat1", "exam.cat2", "exam.cat4", "exam.cat4",
    "exam.cat5", "exam.cat6", "exam.cat7", "exam.cat8", "exam.catPhoto", "exam.cat10"];
  /* 화학적 요소·차상식 카드 발췌 문항 문구 — 32개 언어 전부 */
  var EXAM_STEMS = {
    ko: { chem: "{name}의 화학적 요소 설명으로 맞는 것은?", culture: "다음 내용은 어느 차 상식 카드에서 발췌한 것일까요?", photo: "사진 속 차는 어떤 차일까요?", photoExplain: "{name}입니다. 사진 속 모양·크기·색이 이 차의 외관 특징입니다." },
    en: { chem: "Which statement about the chemical elements of {name} is correct?", culture: "From which tea-basics card is the following excerpt taken?", photo: "Which tea is shown in this photo?", photoExplain: "It is {name}. The shape, size and colour in the photo are its visual hallmarks." },
    "zh-CN": { chem: "关于{name}化学要素的说明，正确的是？", culture: "以下内容摘自哪一张茶常识卡片？", photo: "照片中的茶是哪一种茶？", photoExplain: "这是{name}。照片中的形状、大小和颜色是它的外观特征。" },
    "zh-TW": { chem: "關於{name}化學要素的說明，正確的是？", culture: "以下內容摘自哪一張茶常識卡片？", photo: "照片中的茶是哪一種茶？", photoExplain: "這是{name}。照片中的形狀、大小和顏色是它的外觀特徵。" },
    ja: { chem: "{name}の化学的要素の説明として正しいのは？", culture: "次の内容はどの茶の常識カードから抜粋したものでしょうか？", photo: "写真のお茶はどのお茶でしょうか？", photoExplain: "{name}です。写真の形・大きさ・色がこのお茶の外観の特徴です。" },
    yue: { chem: "關於{name}化學要素嘅說明，邊個啱？", culture: "以下內容係摘自邊張茶常識卡？", photo: "相入面嘅茶係邊種茶？", photoExplain: "係{name}。相入面嘅形狀、大小同顏色就係佢嘅外觀特徵。" },
    hi: { chem: "{name} के रासायनिक तत्वों के बारे में कौन-सा कथन सही है?", culture: "निम्नलिखित अंश किस चाय-ज्ञान कार्ड से लिया गया है?", photo: "तस्वीर में दिख रही चाय कौन-सी है?", photoExplain: "यह {name} है। तस्वीर में आकार, माप और रंग इसकी बाहरी पहचान है।" },
    si: { chem: "{name} හි රසායනික මූලද්‍රව්‍ය ගැන නිවැරදි ප්‍රකාශය කුමක්ද?", culture: "පහත උපුටනය කුමන තේ දැනුම කාඩ්පතෙන් ගත් එකක්ද?", photo: "ඡායාරූපයේ ඇති තේ කුමන වර්ගයට අයත්ද?", photoExplain: "මෙය {name} ය. ඡායාරූපයේ හැඩය, ප්‍රමාණය සහ වර්ණය එහි බාහිර ලක්ෂණයි." },
    vi: { chem: "Phát biểu nào về yếu tố hóa học của {name} là đúng?", culture: "Đoạn trích sau được lấy từ thẻ kiến thức trà nào?", photo: "Trà trong ảnh là loại trà nào?", photoExplain: "Đây là {name}. Hình dạng, kích thước và màu sắc trong ảnh là đặc điểm ngoại hình của nó." },
    th: { chem: "ข้อใดถูกต้องเกี่ยวกับองค์ประกอบทางเคมีของ {name}?", culture: "ข้อความต่อไปนี้คัดมาจากการ์ดความรู้เรื่องชาใบใด?", photo: "ชาในภาพเป็นชาชนิดใด?", photoExplain: "นี่คือ{name} รูปร่าง ขนาด และสีในภาพคือลักษณะเด่นภายนอกของชาชนิดนี้" },
    my: { chem: "{name} ၏ ဓာတုဒြပ်စင်များအကြောင်း မည်သည့်ဖော်ပြချက်မှန်သနည်း?", culture: "အောက်ပါစာပိုဒ်ကို မည်သည့်လက်ဖက်ရည်ဗဟုသုတကတ်မှ ကောက်နုတ်ထားသနည်း?", photo: "ဓာတ်ပုံထဲက လက်ဖက်ရည်သည် မည်သည့်အမျိုးအစားနည်း?", photoExplain: "ဒါသည် {name} ဖြစ်သည်။ ဓာတ်ပုံထဲက ပုံသဏ္ဌာန်၊ အရွယ်အစားနှင့် အရောင်သည် ၎င်း၏ ပြင်ပလက္ခဏာဖြစ်သည်။" },
    km: { chem: "តើសេចក្តីថ្លែងណាមួយអំពីធាតុគីមីនៃ {name} ត្រឹមត្រូវ?", culture: "អត្ថបទខាងក្រោមដកស្រង់ពីកាតចំណេះដឹងតែមួយណា?", photo: "តែក្នុងរូបថតជាតែប្រភេទណា?", photoExplain: "នេះគឺជា{name}។ រូបរាង ទំហំ និងពណ៌ក្នុងរូបថតជាលក្ខណៈខាងក្រៅរបស់វា។" },
    ind: { chem: "Pernyataan mana tentang unsur kimia {name} yang benar?", culture: "Kutipan berikut diambil dari kartu pengetahuan teh yang mana?", photo: "Teh apa yang tampak pada foto ini?", photoExplain: "Ini adalah {name}. Bentuk, ukuran, dan warna pada foto adalah ciri tampilannya." },
    ms: { chem: "Pernyataan manakah tentang unsur kimia {name} yang betul?", culture: "Petikan berikut diambil daripada kad pengetahuan teh yang mana?", photo: "Teh apakah yang ditunjukkan dalam foto ini?", photoExplain: "Ini ialah {name}. Bentuk, saiz dan warna dalam foto ialah ciri penampilannya." },
    tl: { chem: "Aling pahayag tungkol sa mga elementong kemikal ng {name} ang tama?", culture: "Sa aling card ng kaalaman tungkol sa tsaa kinuha ang sumusunod na sipi?", photo: "Anong tsaa ang nasa larawan?", photoExplain: "Ito ay {name}. Ang hugis, laki at kulay sa larawan ang panlabas na katangian nito." },
    bn: { chem: "{name}-এর রাসায়নিক উপাদান সম্পর্কে কোন বক্তব্যটি সঠিক?", culture: "নিম্নলিখিত অংশটি কোন চা-জ্ঞান কার্ড থেকে নেওয়া হয়েছে?", photo: "ছবির চা কোন চায়ের?", photoExplain: "এটি {name}। ছবিতে আকার, মাপ ও রংই এর বাহ্যিক বৈশিষ্ট্য।" },
    ar: { chem: "أي عبارة عن العناصر الكيميائية في {name} صحيحة؟", culture: "من أي بطاقة لمعارف الشاي أُخذ المقتطف التالي؟", photo: "ما نوع الشاي الظاهر في الصورة؟", photoExplain: "هذا هو {name}. الشكل والحجم واللون في الصورة هي سماته الظاهرية." },
    he: { chem: "איזו קביעה על היסודות הכימיים של {name} נכונה?", culture: "מאיזה כרטיס ידע על תה נלקח הקטע הבא?", photo: "איזה תה מופיע בתמונה?", photoExplain: "זהו {name}. הצורה, הגודל והצבע בתמונה הם מאפייניו החיצוניים." },
    tur: { chem: "{name} çayının kimyasal unsurlarıyla ilgili hangi ifade doğrudur?", culture: "Aşağıdaki alıntı hangi çay bilgisi kartından alınmıştır?", photo: "Fotoğraftaki çay hangi çaydır?", photoExplain: "Bu, {name}. Fotoğraftaki şekil, büyüklük ve renk onun dış görünüş özellikleridir." },
    mn: { chem: "{name}-ийн химийн элементийн тухай аль мэдэгдэл зөв бэ?", culture: "Дараах ишлэлийг аль цайны мэдлэгийн картаас авсан бэ?", photo: "Зураг дээрх цай аль цай вэ?", photoExplain: "Энэ бол {name}. Зураг дээрх хэлбэр, хэмжээ, өнгө нь түүний гадаад онцлог юм." },
    sw: { chem: "Kauli ipi kuhusu elementi za kikemikali za {name} ni sahihi?", culture: "Dondoo lifuatalo limetolewa kwenye kadi ipi ya maarifa ya chai?", photo: "Chai iliyo pichani ni chai gani?", photoExplain: "Hii ni {name}. Umbo, ukubwa na rangi yaliyo pichani ndiyo sifa zake za nje." },
    fr: { chem: "Quelle affirmation sur les éléments chimiques de {name} est correcte ?", culture: "De quelle carte de connaissances sur le thé l'extrait suivant est-il tiré ?", photo: "Quel thé est montré sur cette photo ?", photoExplain: "C'est le {name}. La forme, la taille et la couleur sur la photo sont ses traits visuels." },
    es: { chem: "¿Qué afirmación sobre los elementos químicos de {name} es correcta?", culture: "¿De qué tarjeta de conocimientos sobre el té se ha extraído el siguiente fragmento?", photo: "¿Qué té se muestra en esta foto?", photoExplain: "Es {name}. La forma, el tamaño y el color de la foto son sus rasgos visuales." },
    pt: { chem: "Qual afirmação sobre os elementos químicos de {name} está correta?", culture: "De qual cartão de conhecimentos sobre chá foi retirado o trecho a seguir?", photo: "Que chá é mostrado nesta foto?", photoExplain: "É {name}. A forma, o tamanho e a cor na foto são suas características visuais." },
    ru: { chem: "Какое утверждение о химических элементах чая {name} верно?", culture: "Из какой карточки чайных знаний взят следующий отрывок?", photo: "Какой чай показан на этой фотографии?", photoExplain: "Это {name}. Форма, размер и цвет на фотографии — его внешние признаки." },
    it: { chem: "Quale affermazione sugli elementi chimici di {name} è corretta?", culture: "Da quale scheda di conoscenze sul tè è tratto il seguente estratto?", photo: "Quale tè è mostrato in questa foto?", photoExplain: "È {name}. La forma, la dimensione e il colore nella foto sono i suoi tratti visivi." },
    de: { chem: "Welche Aussage über die chemischen Elemente von {name} ist richtig?", culture: "Von welcher Teewissenskarte stammt der folgende Auszug?", photo: "Welcher Tee ist auf diesem Foto zu sehen?", photoExplain: "Das ist {name}. Form, Größe und Farbe auf dem Foto sind seine äußeren Merkmale." },
    nl: { chem: "Welke uitspraak over de chemische elementen van {name} is juist?", culture: "Van welke theekenniskaart is het volgende fragment afkomstig?", photo: "Welke thee is op deze foto te zien?", photoExplain: "Dit is {name}. De vorm, grootte en kleur op de foto zijn de uiterlijke kenmerken ervan." },
    pl: { chem: "Które stwierdzenie o pierwiastkach chemicznych herbaty {name} jest prawdziwe?", culture: "Z której karty wiedzy o herbacie pochodzi poniższy fragment?", photo: "Która herbata jest pokazana na tym zdjęciu?", photoExplain: "To {name}. Kształt, wielkość i kolor na zdjęciu to jego cechy zewnętrzne." },
    sv: { chem: "Vilket påstående om de kemiska elementen i {name} är riktigt?", culture: "Från vilket tekunskapskort är följande utdrag hämtat?", photo: "Vilket te visas på det här fotot?", photoExplain: "Det är {name}. Formen, storleken och färgen på fotot är dess yttre kännetecken." },
    da: { chem: "Hvilken påstand om de kemiske elementer i {name} er korrekt?", culture: "Fra hvilket tevidenkort er følgende uddrag taget?", photo: "Hvilken te vises på dette foto?", photoExplain: "Det er {name}. Formen, størrelsen og farven på fotoet er dens ydre kendetegn." },
    fi: { chem: "Mikä väite teen {name} kemiallisista alkuaineista on oikea?", culture: "Mistä tietokortista seuraava katkelma on otettu?", photo: "Mikä tee näkyy tässä kuvassa?", photoExplain: "Tämä on {name}. Kuvassa näkyvä muoto, koko ja väri ovat sen ulkoiset tunnusmerkit." }
  };
  function examStem(kind, name) {
    var m = EXAM_STEMS[lang] || EXAM_STEMS.en;
    return String(m[kind] || "").replace("{name}", name || "");
  }
  /* 그림문제 외관 설명 — 형태별로 구체적으로, 잎이 아닌 것에 잎이라 쓰지 않습니다 (32개 언어) */
  var EXAM_PHOTO_FORMS = {
    ko: { powder: "{name}입니다. 잎 모양이 사라진 고운 녹색 가루가 특징입니다.", needle: "{name}입니다. 바늘처럼 가늘고 곧게 선 싹과 잎이 특징입니다.", downy: "{name}입니다. 싹을 덮은 은백색 솜털이 특징입니다.", ball: "{name}입니다. 잎을 둥근 알갱이처럼 말아 놓은 모양이 특징입니다.", flat: "{name}입니다. 납작하게 눌린 잎 모양이 특징입니다.", spiral: "{name}입니다. 나선처럼 단단히 꼬인 잎 모양이 특징입니다.", pressed: "{name}입니다. 병차처럼 단단히 압착한 덩어리 모양이 특징입니다.", flower: "{name}입니다. 꽃 모양과 꽃잎이 그대로 보이는 것이 특징입니다.", pod: "{name}입니다. 열매 모양이 그대로 보이는 것이 특징입니다.", root: "{name}입니다. 굵은 뿌리 조각 모양이 특징입니다.", seed: "{name}입니다. 작은 씨앗·곡물 알갱이 모양이 특징입니다.", generic: "{name}입니다. 사진 속 모양·크기·색이 이 차의 외관 특징입니다." },
    en: { powder: "It is {name}. The fine green powder, with no leaf shape left, is its hallmark.", needle: "It is {name}. The slender, straight, needle-like buds and leaves are its hallmark.", downy: "It is {name}. The silvery-white down covering the buds is its hallmark.", ball: "It is {name}. The leaves rolled into round pellets are its hallmark.", flat: "It is {name}. The flat, pressed leaves are its hallmark.", spiral: "It is {name}. The tightly twisted, spiral leaves are its hallmark.", pressed: "It is {name}. The firmly pressed cake shape is its hallmark.", flower: "It is {name}. The flower shape and petals, kept as they are, are its hallmark.", pod: "It is {name}. The fruit shape, just as it is, is its hallmark.", root: "It is {name}. The thick root pieces are its hallmark.", seed: "It is {name}. The small seed- and grain-like pieces are its hallmark.", generic: "It is {name}. The shape, size and colour in the photo are its visual hallmarks." },
    "zh-CN": { powder: "这是{name}。没有叶形的细腻绿色粉末是它的特征。", needle: "这是{name}。细长笔直如针的芽叶是它的特征。", downy: "这是{name}。覆盖芽头的银白色茸毛是它的特征。", ball: "这是{name}。叶子卷成圆粒状是它的特征。", flat: "这是{name}。扁平的叶片是它的特征。", spiral: "这是{name}。紧卷成螺旋状的叶子是它的特征。", pressed: "这是{name}。紧压成饼的形状是它的特征。", flower: "这是{name}。花形和花瓣保持原样是它的特征。", pod: "这是{name}。果实的形状原样可见是它的特征。", root: "这是{name}。粗大的根块形状是它的特征。", seed: "这是{name}。细小的种子、谷粒形状是它的特征。", generic: "这是{name}。照片中的形状、大小和颜色是它的外观特征。" },
    "zh-TW": { powder: "這是{name}。沒有葉形的細膩綠色粉末是它的特徵。", needle: "這是{name}。細長筆直如針的芽葉是它的特徵。", downy: "這是{name}。覆蓋芽頭的銀白色茸毛是它的特徵。", ball: "這是{name}。葉子捲成圓粒狀是它的特徵。", flat: "這是{name}。扁平的葉片是它的特徵。", spiral: "這是{name}。緊捲成螺旋狀的葉子是它的特徵。", pressed: "這是{name}。緊壓成餅的形狀是它的特徵。", flower: "這是{name}。花形和花瓣保持原樣是它的特徵。", pod: "這是{name}。果實的形狀原樣可見是它的特徵。", root: "這是{name}。粗大的根塊形狀是它的特徵。", seed: "這是{name}。細小的種子、穀粒形狀是它的特徵。", generic: "這是{name}。照片中的形狀、大小和顏色是它的外觀特徵。" },
    ja: { powder: "{name}です。葉の形が残らない細かな緑の粉が特徴です。", needle: "{name}です。針のように細くまっすぐな芽と葉が特徴です。", downy: "{name}です。芽を覆う銀白色の産毛が特徴です。", ball: "{name}です。葉を丸い粒状に丸めた形が特徴です。", flat: "{name}です。平たく押された葉の形が特徴です。", spiral: "{name}です。螺旋のように固くよれた葉が特徴です。", pressed: "{name}です。餅茶のように固く圧縮された塊が特徴です。", flower: "{name}です。花の形と花びらがそのまま見えるのが特徴です。", pod: "{name}です。果実の形がそのまま見えるのが特徴です。", root: "{name}です。太い根の切れ端の形が特徴です。", seed: "{name}です。小さな種・穀粒のような形が特徴です。", generic: "{name}です。写真の形・大きさ・色がこのお茶の外観の特徴です。" },
    yue: { powder: "係{name}。冇晒葉形嘅幼細綠色粉末就係佢嘅特徵。", needle: "係{name}。好似針咁幼直嘅芽同葉就係佢嘅特徵。", downy: "係{name}。包住芽頭嘅銀白色茸毛就係佢嘅特徵。", ball: "係{name}。葉捲成圓粒狀就係佢嘅特徵。", flat: "係{name}。扁平嘅葉片就係佢嘅特徵。", spiral: "係{name}。捲到好似螺旋咁嘅葉就係佢嘅特徵。", pressed: "係{name}。壓到實一實嘅餅狀就係佢嘅特徵。", flower: "係{name}。花形同花瓣保持原樣就係佢嘅特徵。", pod: "係{name}。果實嘅形狀原樣睇到就係佢嘅特徵。", root: "係{name}。粗大嘅根塊形狀就係佢嘅特徵。", seed: "係{name}。細小嘅種子、穀粒形狀就係佢嘅特徵。", generic: "係{name}。相入面嘅形狀、大小同顏色就係佢嘅外觀特徵。" },
    hi: { powder: "यह {name} है। पत्ती का आकार न बचा महीन हरा चूर्ण इसकी पहचान है।", needle: "यह {name} है। सुई जैसी पतली, सीधी कलियाँ और पत्तियाँ इसकी पहचान हैं।", downy: "यह {name} है। कलियों को ढके चाँदी-सफ़ेद रोएँ इसकी पहचान हैं।", ball: "यह {name} है। गोल दानों जैसी लिपटी पत्तियाँ इसकी पहचान हैं।", flat: "यह {name} है। चपटी, दबी हुई पत्तियाँ इसकी पहचान हैं।", spiral: "यह {name} है। कसकर मुड़ी, सर्पिल पत्तियाँ इसकी पहचान हैं।", pressed: "यह {name} है। कसकर दबाई टिक्की का आकार इसकी पहचान है।", flower: "यह {name} है। फूल का आकार और पंखुड़ियाँ ज्यों की त्यों दिखना इसकी पहचान है।", pod: "यह {name} है। फल का आकार जैसा है वैसा दिखना इसकी पहचान है।", root: "यह {name} है। मोटी जड़ के टुकड़े इसकी पहचान हैं।", seed: "यह {name} है। छोटे बीज- और दाना-जैसे टुकड़े इसकी पहचान हैं।", generic: "यह {name} है। तस्वीर में आकार, माप और रंग इसकी बाहरी पहचान है।" },
    si: { powder: "මෙය {name} ය. කොළ හැඩය ඉතිරි නොවූ සියුම් කොළ කුඩු එහි ලක්ෂණයයි.", needle: "මෙය {name} ය. ඉඳිකටු මෙන් සිහින්, කෙළින් අංකුර සහ කොළ එහි ලක්ෂණයයි.", downy: "මෙය {name} ය. අංකුර වසා ඇති රිදී-සුදු බූව එහි ලක්ෂණයයි.", ball: "මෙය {name} ය. රවුම් ඇට මෙන් රෝල් වූ කොළ එහි ලක්ෂණයයි.", flat: "මෙය {name} ය. පැතලි, තද වූ කොළ එහි ලක්ෂණයයි.", spiral: "මෙය {name} ය. තදින් ඇඹරුණු, සර්පිලාකාර කොළ එහි ලක්ෂණයයි.", pressed: "මෙය {name} ය. තදින් තද කළ කේක් හැඩය එහි ලක්ෂණයයි.", flower: "මෙය {name} ය. මල් හැඩය සහ පෙති එලෙසම පෙනීම එහි ලක්ෂණයයි.", pod: "මෙය {name} ය. පලතුරේ හැඩය එලෙසම පෙනීම එහි ලක්ෂණයයි.", root: "මෙය {name} ය. ඝන මුල් කැබලි එහි ලක්ෂණයයි.", seed: "මෙය {name} ය. කුඩා බීජ- සහ ධාන්‍ය වැනි කැබලි එහි ලක්ෂණයයි.", generic: "මෙය {name} ය. ඡායාරූපයේ හැඩය, ප්‍රමාණය සහ වර්ණය එහි බාහිර ලක්ෂණයි." },
    vi: { powder: "Đây là {name}. Bột xanh mịn, không còn hình lá, là đặc điểm của nó.", needle: "Đây là {name}. Búp và lá mảnh, thẳng như kim là đặc điểm của nó.", downy: "Đây là {name}. Lớp lông tơ trắng bạc phủ trên búp là đặc điểm của nó.", ball: "Đây là {name}. Lá cuộn thành viên tròn là đặc điểm của nó.", flat: "Đây là {name}. Lá dẹt, ép phẳng là đặc điểm của nó.", spiral: "Đây là {name}. Lá xoắn chặt thành hình xoắn ốc là đặc điểm của nó.", pressed: "Đây là {name}. Dạng bánh ép chặt là đặc điểm của nó.", flower: "Đây là {name}. Hình hoa và cánh hoa giữ nguyên là đặc điểm của nó.", pod: "Đây là {name}. Hình dáng trái cây hiện rõ nguyên vẹn là đặc điểm của nó.", root: "Đây là {name}. Các miếng rễ dày là đặc điểm của nó.", seed: "Đây là {name}. Các miếng nhỏ như hạt và ngũ cốc là đặc điểm của nó.", generic: "Đây là {name}. Hình dạng, kích thước và màu sắc trong ảnh là đặc điểm ngoại hình của nó." },
    th: { powder: "นี่คือ{name} ผงสีเขียวละเอียดที่ไม่มีรูปใบเหลืออยู่คือลักษณะเด่น", needle: "นี่คือ{name} ยอดและใบเรียวตรงเหมือนเข็มคือลักษณะเด่น", downy: "นี่คือ{name} ขนอ่อนสีขาวเงินที่คลุมยอดคือลักษณะเด่น", ball: "นี่คือ{name} ใบที่ม้วนเป็นเม็ดกลมคือลักษณะเด่น", flat: "นี่คือ{name} ใบแบนที่ถูกกดคือลักษณะเด่น", spiral: "นี่คือ{name} ใบที่บิดแน่นเป็นเกลียวคือลักษณะเด่น", pressed: "นี่คือ{name} รูปแผ่นที่อัดแน่นคือลักษณะเด่น", flower: "นี่คือ{name} รูปดอกและกลีบดอกที่คงเดิมคือลักษณะเด่น", pod: "นี่คือ{name} รูปทรงผลไม้ที่เห็นชัดเจนตามสภาพเดิมคือลักษณะเด่น", root: "นี่คือ{name} ชิ้นรากหนาคือลักษณะเด่น", seed: "นี่คือ{name} ชิ้นเล็กเหมือนเมล็ดและธัญพืชคือลักษณะเด่น", generic: "นี่คือ{name} รูปร่าง ขนาด และสีในภาพคือลักษณะเด่นภายนอกของชาชนิดนี้" },
    my: { powder: "ဒါသည် {name} ဖြစ်သည်။ အရွက်ပုံမကျန်သော နူးညံ့စိမ်းရောင်အမှုန့်သည် ၎င်း၏လက္ခဏာဖြစ်သည်။", needle: "ဒါသည် {name} ဖြစ်သည်။ အပ်ကဲ့သို့ သွယ်လျ၍ ဖြောင့်သော အဖူးနှင့် အရွက်သည် ၎င်း၏လက္ခဏာဖြစ်သည်။", downy: "ဒါသည် {name} ဖြစ်သည်။ အဖူးများကို ဖုံးထားသော ငွေဖြူရောင်အမွေးနုသည် ၎င်း၏လက္ခဏာဖြစ်သည်။", ball: "ဒါသည် {name} ဖြစ်သည်။ လုံးဝိုင်းသောအစေ့များကဲ့သို့ လိပ်ထားသောအရွက်သည် ၎င်း၏လက္ခဏာဖြစ်သည်။", flat: "ဒါသည် {name} ဖြစ်သည်။ ပြား၍ ဖိထားသောအရွက်သည် ၎င်း၏လက္ခဏာဖြစ်သည်။", spiral: "ဒါသည် {name} ဖြစ်သည်။ တင်းကျပ်စွာ လိမ်ထားသော ခရုပတ်ပုံအရွက်သည် ၎င်း၏လက္ခဏာဖြစ်သည်။", pressed: "ဒါသည် {name} ဖြစ်သည်။ တင်းကျပ်စွာ ဖိထားသော ကိတ်ပုံသည် ၎င်း၏လက္ခဏာဖြစ်သည်။", flower: "ဒါသည် {name} ဖြစ်သည်။ ပန်းပုံနှင့် ပွင့်ချပ်များ မူလအတိုင်း မြင်ရခြင်းသည် ၎င်း၏လက္ခဏာဖြစ်သည်။", pod: "ဒါသည် {name} ဖြစ်သည်။ အသီးပုံသဏ္ဌာန် အတိုင်းမြင်ရခြင်းသည် ၎င်း၏လက္ခဏာဖြစ်သည်။", root: "ဒါသည် {name} ဖြစ်သည်။ ထူသော အမြစ်အပိုင်းများသည် ၎င်း၏လက္ခဏာဖြစ်သည်။", seed: "ဒါသည် {name} ဖြစ်သည်။ သေးငယ်သော မျိုးစေ့နှင့် ကောက်နှံကဲ့သို့ အပိုင်းများသည် ၎င်း၏လက္ခဏာဖြစ်သည်။", generic: "ဒါသည် {name} ဖြစ်သည်။ ဓာတ်ပုံထဲက ပုံသဏ္ဌာန်၊ အရွယ်အစားနှင့် အရောင်သည် ၎င်း၏ ပြင်ပလက္ခဏာဖြစ်သည်။" },
    km: { powder: "នេះគឺជា{name}។ ម្សៅបៃតងម៉ដ្ឋ ដែលគ្មានរូបស្លឹកនៅសល់ ជាលក្ខណៈរបស់វា។", needle: "នេះគឺជា{name}។ ពន្លក និងស្លឹកស្តើងត្រង់ដូចម្ជុល ជាលក្ខណៈរបស់វា។", downy: "នេះគឺជា{name}។ រោមទន់ពណ៌សប្រាក់គ្របពន្លក ជាលក្ខណៈរបស់វា។", ball: "នេះគឺជា{name}។ ស្លឹករមូរជាគ្រាប់មូល ជាលក្ខណៈរបស់វា។", flat: "នេះគឺជា{name}។ ស្លឹកសំប៉ែតដែលត្រូវបានសង្កត់ ជាលក្ខណៈរបស់វា។", spiral: "នេះគឺជា{name}។ ស្លឹករមួលជាប់ជាវង់ ជាលក្ខណៈរបស់វា។", pressed: "នេះគឺជា{name}។ រូបរាងនំដែលសង្កត់ជាប់ ជាលក្ខណៈរបស់វា។", flower: "នេះគឺជា{name}។ រូបផ្កា និងត្របកផ្កានៅដដែល ជាលក្ខណៈរបស់វា។", pod: "នេះគឺជា{name}។ រូបរាងផ្លែឈើដែលមើលឃើញតាមដើម ជាលក្ខណៈរបស់វា។", root: "នេះគឺជា{name}។ ដុំឫសក្រាស់ ជាលក្ខណៈរបស់វា។", seed: "នេះគឺជា{name}។ ដុំតូចៗដូចគ្រាប់ និងធញ្ញជាតិ ជាលក្ខណៈរបស់វា។", generic: "នេះគឺជា{name}។ រូបរាង ទំហំ និងពណ៌ក្នុងរូបថតជាលក្ខណៈខាងក្រៅរបស់វា។" },
    ind: { powder: "Ini adalah {name}. Bubuk hijau halus tanpa bentuk daun adalah cirinya.", needle: "Ini adalah {name}. Kuncup dan daun ramping lurus seperti jarum adalah cirinya.", downy: "Ini adalah {name}. Bulu halus putih keperakan yang menutupi kuncup adalah cirinya.", ball: "Ini adalah {name}. Daun yang digulung menjadi butiran bulat adalah cirinya.", flat: "Ini adalah {name}. Daun pipih yang ditekan adalah cirinya.", spiral: "Ini adalah {name}. Daun yang terpilin rapat berbentuk spiral adalah cirinya.", pressed: "Ini adalah {name}. Bentuk kue yang ditekan rapat adalah cirinya.", flower: "Ini adalah {name}. Bentuk bunga dan kelopak yang tetap utuh adalah cirinya.", pod: "Ini adalah {name}. Bentuk buah yang terlihat apa adanya adalah cirinya.", root: "Ini adalah {name}. Potongan akar yang tebal adalah cirinya.", seed: "Ini adalah {name}. Potongan kecil seperti biji dan biji-bijian adalah cirinya.", generic: "Ini adalah {name}. Bentuk, ukuran, dan warna pada foto adalah ciri tampilannya." },
    ms: { powder: "Ini ialah {name}. Serbuk hijau halus tanpa bentuk daun ialah cirinya.", needle: "Ini ialah {name}. Pucuk dan daun langsing lurus seperti jarum ialah cirinya.", downy: "Ini ialah {name}. Bulu halus putih keperakan yang menutupi pucuk ialah cirinya.", ball: "Ini ialah {name}. Daun yang digulung menjadi butiran bulat ialah cirinya.", flat: "Ini ialah {name}. Daun leper yang ditekan ialah cirinya.", spiral: "Ini ialah {name}. Daun yang berpintal rapat berbentuk lingkaran ialah cirinya.", pressed: "Ini ialah {name}. Bentuk kek yang ditekan rapat ialah cirinya.", flower: "Ini ialah {name}. Bentuk bunga dan kelopak yang kekal utuh ialah cirinya.", pod: "Ini ialah {name}. Bentuk buah yang kelihatan seadanya ialah cirinya.", root: "Ini ialah {name}. Potongan akar yang tebal ialah cirinya.", seed: "Ini ialah {name}. Potongan kecil seperti biji dan bijirin ialah cirinya.", generic: "Ini ialah {name}. Bentuk, saiz dan warna dalam foto ialah ciri penampilannya." },
    tl: { powder: "Ito ay {name}. Ang pinong berdeng pulbos na walang hugis-dahon ang katangian nito.", needle: "Ito ay {name}. Ang payat at tuwid na parang karayom na usbong at dahon ang katangian nito.", downy: "Ito ay {name}. Ang mala-pilak na puting balahibo sa usbong ang katangian nito.", ball: "Ito ay {name}. Ang dahong nirolyo na parang bilog na butil ang katangian nito.", flat: "Ito ay {name}. Ang patag at pinisang dahon ang katangian nito.", spiral: "Ito ay {name}. Ang mahigpit na pinilipit na dahong hugis-ikid ang katangian nito.", pressed: "Ito ay {name}. Ang mahigpit na pinisang hugis-keyk ang katangian nito.", flower: "Ito ay {name}. Ang hugis-bulaklak at talulot na buo pa rin ang katangian nito.", pod: "Ito ay {name}. Ang hugis ng prutas na nakikita nang buo ang katangian nito.", root: "Ito ay {name}. Ang makakapal na piraso ng ugat ang katangian nito.", seed: "Ito ay {name}. Ang maliliit na pirasong parang buto at butil ang katangian nito.", generic: "Ito ay {name}. Ang hugis, laki at kulay sa larawan ang panlabas na katangian nito." },
    bn: { powder: "এটি {name}। পাতার আকার না থাকা মিহি সবুজ গুঁড়োই এর বৈশিষ্ট্য।", needle: "এটি {name}। সূঁচের মতো সরু, সোজা কুঁড়ি ও পাতাই এর বৈশিষ্ট্য।", downy: "এটি {name}। কুঁড়ি ঢাকা রুপালি-সাদা রোঁয়াই এর বৈশিষ্ট্য।", ball: "এটি {name}। গোল দানার মতো গোটানো পাতাই এর বৈশিষ্ট্য।", flat: "এটি {name}। চ্যাপ্টা, চাপা পাতাই এর বৈশিষ্ট্য।", spiral: "এটি {name}। শক্ত করে পাকানো, সর্পিল পাতাই এর বৈশিষ্ট্য।", pressed: "এটি {name}। শক্ত করে চাপা পিঠার আকারই এর বৈশিষ্ট্য।", flower: "এটি {name}। ফুলের আকার ও পাপড়ি 그대로 থাকাই এর বৈশিষ্ট্য।", pod: "এটি {name}। ফলের আকৃতি যেমন আছে তেমনই দেখা যাওয়াই এর বৈশিষ্ট্য।", root: "এটি {name}। মোটা শিকড়ের টুকরোই এর বৈশিষ্ট্য।", seed: "এটি {name}। ছোট বীজ- ও শস্য-মতো টুকরোই এর বৈশিষ্ট্য।", generic: "এটি {name}। ছবিতে আকার, মাপ ও রংই এর বাহ্যিক বৈশিষ্ট্য।" },
    ar: { powder: "هذا هو {name}. المسحوق الأخضر الناعم بلا شكل ورقة هو سمته.", needle: "هذا هو {name}. البراعم والأوراق النحيلة المستقيمة كالإبر هي سمته.", downy: "هذا هو {name}. الزغب الأبيض الفضي الذي يغطي البراعم هو سمته.", ball: "هذا هو {name}. الأوراق الملفوفة حبيبات مستديرة هي سمته.", flat: "هذا هو {name}. الأوراق المسطحة المضغوطة هي سمته.", spiral: "هذا هو {name}. الأوراق الملتوية بإحكام بشكل حلزوني هي سمته.", pressed: "هذا هو {name}. شكل القرص المضغوط بإحكام هو سمته.", flower: "هذا هو {name}. شكل الزهرة وبتلاتها كما هي هو سمته.", pod: "هذا هو {name}. شكل الفاكهة كما هو ظاهر هو سمته.", root: "هذا هو {name}. قطع الجذور السميكة هي سمته.", seed: "هذا هو {name}. القطع الصغيرة الشبيهة بالبذور والحبوب هي سمته.", generic: "هذا هو {name}. الشكل والحجم واللون في الصورة هي سماته الظاهرية." },
    he: { powder: "זהו {name}. האבקה הירוקה העדינה, בלי צורת עלה, היא מאפיינו.", needle: "זהו {name}. הניצנים והעלים הדקים והישרים כמחטים הם מאפיינו.", downy: "זהו {name}. הפלומה הלבנה-כסופה המכסה את הניצנים היא מאפיינו.", ball: "זהו {name}. העלים המגולגלים לגרגרים עגולים הם מאפיינו.", flat: "זהו {name}. העלים השטוחים והלחוצים הם מאפיינו.", spiral: "זהו {name}. העלים המפותלים בחוזקה בצורת ספירלה הם מאפיינו.", pressed: "זהו {name}. צורת העוגה הלחוצה בחוזקה היא מאפיינו.", flower: "זהו {name}. צורת הפרח ועלי הכותרת כפי שהם הם מאפיינו.", pod: "זהו {name}. צורת הפרי כפי שהיא נראית היא מאפיינו.", root: "זהו {name}. חתיכות השורש העבות הן מאפיינו.", seed: "זהו {name}. החתיכות הקטנות דמויות הזרעים והדגנים הן מאפיינו.", generic: "זהו {name}. הצורה, הגודל והצבע בתמונה הם מאפייניו החיצוניים." },
    tur: { powder: "Bu, {name}. Yaprak biçimi kalmamış ince yeşil toz onun özelliğidir.", needle: "Bu, {name}. İğne gibi ince ve düz tomurcuklar ve yapraklar onun özelliğidir.", downy: "Bu, {name}. Tomurcukları kaplayan gümüşi beyaz tüyler onun özelliğidir.", ball: "Bu, {name}. Yuvarlak taneler hâlinde sarılmış yapraklar onun özelliğidir.", flat: "Bu, {name}. Yassı, bastırılmış yapraklar onun özelliğidir.", spiral: "Bu, {name}. Sıkıca burulmuş, sarmal yapraklar onun özelliğidir.", pressed: "Bu, {name}. Sıkıca bastırılmış kek biçimi onun özelliğidir.", flower: "Bu, {name}. Olduğu gibi kalan çiçek biçimi ve taç yapraklar onun özelliğidir.", pod: "Bu, {name}. Meyve biçiminin olduğu gibi görünmesi onun özelliğidir.", root: "Bu, {name}. Kalın kök parçaları onun özelliğidir.", seed: "Bu, {name}. Küçük tohum ve tahıl benzeri parçalar onun özelliğidir.", generic: "Bu, {name}. Fotoğraftaki şekil, büyüklük ve renk onun dış görünüş özellikleridir." },
    mn: { powder: "Энэ бол {name}. Навчны хэлбэр үлдээгүй нарийн ногоон нунтаг нь түүний онцлог юм.", needle: "Энэ бол {name}. Зүү шиг нарийн, шулуун нахиа, навч нь түүний онцлог юм.", downy: "Энэ бол {name}. Нахиаг бүрхсэн мөнгөлөг цагаан хөвсгөр нь түүний онцлог юм.", ball: "Энэ бол {name}. Дугуй үрэл шиг ороосон навч нь түүний онцлог юм.", flat: "Энэ бол {name}. Хавтгай дарсан навч нь түүний онцлог юм.", spiral: "Энэ бол {name}. Чанга мушгисан, спираль навч нь түүний онцлог юм.", pressed: "Энэ бол {name}. Чанга дарсан бялуу хэлбэр нь түүний онцлог юм.", flower: "Энэ бол {name}. Цэцгийн хэлбэр, дэлбээ хэвээрээ байгаа нь түүний онцлог юм.", pod: "Энэ бол {name}. Жимсний хэлбэр тэр чигээрээ харагдах нь түүний онцлог юм.", root: "Энэ бол {name}. Зузаан үндэс хэсгүүд нь түүний онцлог юм.", seed: "Энэ бол {name}. Жижиг үр, тариа шиг хэсгүүд нь түүний онцлог юм.", generic: "Энэ бол {name}. Зураг дээрх хэлбэр, хэмжээ, өнгө нь түүний гадаад онцлог юм." },
    sw: { powder: "Hii ni {name}. Unga mwembamba wa kijani usio na umbo la jani ndiyo sifa yake.", needle: "Hii ni {name}. Machipukizi na majani membamba yaliyonyooka kama sindano ndiyo sifa yake.", downy: "Hii ni {name}. Manyoya meupe ya fedha yanayofunika machipukizi ndiyo sifa yake.", ball: "Hii ni {name}. Majani yaliyovingirishwa kuwa chembe za mviringo ndiyo sifa yake.", flat: "Hii ni {name}. Majani bapa yaliyobanwa ndiyo sifa yake.", spiral: "Hii ni {name}. Majani yaliyosokotwa kwa nguvu yenye umbo la mzunguko ndiyo sifa yake.", pressed: "Hii ni {name}. Umbo la keki iliyobanwa kwa nguvu ndiyo sifa yake.", flower: "Hii ni {name}. Umbo la ua na petali kama zilivyo ndiyo sifa yake.", pod: "Hii ni {name}. Umbo la tunda linavyoonekana kama lilivyo ndiyo sifa yake.", root: "Hii ni {name}. Vipande vinene vya mizizi ndiyo sifa yake.", seed: "Hii ni {name}. Vipande vidogo kama mbegu na nafaka ndiyo sifa yake.", generic: "Hii ni {name}. Umbo, ukubwa na rangi yaliyo pichani ndiyo sifa zake za nje." },
    fr: { powder: "C'est le {name}. La fine poudre verte, sans forme de feuille, est son trait distinctif.", needle: "C'est le {name}. Les bourgeons et feuilles fins et droits comme des aiguilles sont son trait distinctif.", downy: "C'est le {name}. Le duvet blanc argenté qui couvre les bourgeons est son trait distinctif.", ball: "C'est le {name}. Les feuilles roulées en grains ronds sont son trait distinctif.", flat: "C'est le {name}. Les feuilles plates et pressées sont son trait distinctif.", spiral: "C'est le {name}. Les feuilles torsadées serrées en spirale sont son trait distinctif.", pressed: "C'est le {name}. La forme de galette fermement pressée est son trait distinctif.", flower: "C'est le {name}. La forme de la fleur et ses pétales, tels quels, sont son trait distinctif.", pod: "C'est le {name}. La forme du fruit, visible telle quelle, est son trait distinctif.", root: "C'est le {name}. Les épais morceaux de racine sont son trait distinctif.", seed: "C'est le {name}. Les petits morceaux semblables à des graines et céréales sont son trait distinctif.", generic: "C'est le {name}. La forme, la taille et la couleur sur la photo sont ses traits visuels." },
    es: { powder: "Es {name}. El fino polvo verde, sin forma de hoja, es su rasgo distintivo.", needle: "Es {name}. Los brotes y hojas finos y rectos como agujas son su rasgo distintivo.", downy: "Es {name}. La pelusa blanco plateada que cubre los brotes es su rasgo distintivo.", ball: "Es {name}. Las hojas enrolladas en gránulos redondos son su rasgo distintivo.", flat: "Es {name}. Las hojas planas y prensadas son su rasgo distintivo.", spiral: "Es {name}. Las hojas retorcidas firmemente en espiral son su rasgo distintivo.", pressed: "Es {name}. La forma de torta firmemente prensada es su rasgo distintivo.", flower: "Es {name}. La forma de la flor y sus pétalos, tal cual, son su rasgo distintivo.", pod: "Es {name}. La forma de la fruta, visible tal cual, es su rasgo distintivo.", root: "Es {name}. Los gruesos trozos de raíz son su rasgo distintivo.", seed: "Es {name}. Los trozos pequeños como semillas y granos son su rasgo distintivo.", generic: "Es {name}. La forma, el tamaño y el color de la foto son sus rasgos visuales." },
    pt: { powder: "É {name}. O pó verde fino, sem forma de folha, é sua característica.", needle: "É {name}. Os brotos e folhas finos e retos como agulhas são sua característica.", downy: "É {name}. A penugem branco-prateada que cobre os brotos é sua característica.", ball: "É {name}. As folhas enroladas em grãos redondos são sua característica.", flat: "É {name}. As folhas planas e prensadas são sua característica.", spiral: "É {name}. As folhas torcidas firmemente em espiral são sua característica.", pressed: "É {name}. A forma de bolo firmemente prensado é sua característica.", flower: "É {name}. A forma da flor e suas pétalas, como são, são sua característica.", pod: "É {name}. A forma da fruta, visível tal como é, é sua característica.", root: "É {name}. Os pedaços grossos de raiz são sua característica.", seed: "É {name}. Os pedaços pequenos como sementes e grãos são sua característica.", generic: "É {name}. A forma, o tamanho e a cor na foto são suas características visuais." },
    ru: { powder: "Это {name}. Мелкий зелёный порошок без формы листа — его признак.", needle: "Это {name}. Тонкие прямые, как иглы, почки и листья — его признак.", downy: "Это {name}. Серебристо-белый пушок на почках — его признак.", ball: "Это {name}. Листья, свёрнутые в круглые гранулы, — его признак.", flat: "Это {name}. Плоские прессованные листья — его признак.", spiral: "Это {name}. Туго скрученные спиральные листья — его признак.", pressed: "Это {name}. Плотно спрессованная форма блина — его признак.", flower: "Это {name}. Форма цветка и лепестки как есть — его признак.", pod: "Это {name}. Форма плода, видимая как есть, — его признак.", root: "Это {name}. Толстые кусочки корня — его признак.", seed: "Это {name}. Мелкие кусочки, похожие на семена и зерно, — его признак.", generic: "Это {name}. Форма, размер и цвет на фотографии — его внешние признаки." },
    it: { powder: "È {name}. La fine polvere verde, senza forma di foglia, è il suo tratto distintivo.", needle: "È {name}. I germogli e le foglie sottili e dritti come aghi sono il suo tratto distintivo.", downy: "È {name}. La lanugine bianco-argentea che copre i germogli è il suo tratto distintivo.", ball: "È {name}. Le foglie arrotolate in granuli rotondi sono il suo tratto distintivo.", flat: "È {name}. Le foglie piatte e pressate sono il suo tratto distintivo.", spiral: "È {name}. Le foglie attorcigliate strettamente a spirale sono il suo tratto distintivo.", pressed: "È {name}. La forma di torta fermamente pressata è il suo tratto distintivo.", flower: "È {name}. La forma del fiore e i suoi petali, così come sono, sono il suo tratto distintivo.", pod: "È {name}. La forma del frutto, visibile così com'è, è il suo tratto distintivo.", root: "È {name}. I grossi pezzi di radice sono il suo tratto distintivo.", seed: "È {name}. I piccoli pezzi simili a semi e cereali sono il suo tratto distintivo.", generic: "È {name}. La forma, la dimensione e il colore nella foto sono i suoi tratti visivi." },
    de: { powder: "Das ist {name}. Das feine grüne Pulver ohne Blattform ist sein Merkmal.", needle: "Das ist {name}. Die schlanken, geraden, nadelartigen Knospen und Blätter sind sein Merkmal.", downy: "Das ist {name}. Der silberweiße Flaum auf den Knospen ist sein Merkmal.", ball: "Das ist {name}. Die zu runden Körnern gerollten Blätter sind sein Merkmal.", flat: "Das ist {name}. Die flachen, gepressten Blätter sind sein Merkmal.", spiral: "Das ist {name}. Die fest gedrehten, spiralförmigen Blätter sind sein Merkmal.", pressed: "Das ist {name}. Die fest gepresste Kuchenform ist sein Merkmal.", flower: "Das ist {name}. Die Blütenform und die Blütenblätter, wie sie sind, sind sein Merkmal.", pod: "Das ist {name}. Die Fruchtform, so wie sie ist, ist sein Merkmal.", root: "Das ist {name}. Die dicken Wurzelstücke sind sein Merkmal.", seed: "Das ist {name}. Die kleinen samen- und getreideähnlichen Stücke sind sein Merkmal.", generic: "Das ist {name}. Form, Größe und Farbe auf dem Foto sind seine äußeren Merkmale." },
    nl: { powder: "Dit is {name}. Het fijne groene poeder zonder bladvorm is het kenmerk ervan.", needle: "Dit is {name}. De slanke, rechte, naaldachtige knoppen en bladeren zijn het kenmerk ervan.", downy: "Dit is {name}. Het zilverachtig witte dons op de knoppen is het kenmerk ervan.", ball: "Dit is {name}. De tot ronde korrels gerolde bladeren zijn het kenmerk ervan.", flat: "Dit is {name}. De platte, geperste bladeren zijn het kenmerk ervan.", spiral: "Dit is {name}. De stevig gedraaide, spiraalvormige bladeren zijn het kenmerk ervan.", pressed: "Dit is {name}. De stevig geperste koekvorm is het kenmerk ervan.", flower: "Dit is {name}. De bloemvorm en bloemblaadjes zoals ze zijn, zijn het kenmerk ervan.", pod: "Dit is {name}. De vruchtvorm, zichtbaar zoals die is, is het kenmerk ervan.", root: "Dit is {name}. De dikke wortelstukken zijn het kenmerk ervan.", seed: "Dit is {name}. De kleine zaad- en graanachtige stukken zijn het kenmerk ervan.", generic: "Dit is {name}. De vorm, grootte en kleur op de foto zijn de uiterlijke kenmerken ervan." },
    pl: { powder: "To {name}. Drobny zielony proszek bez kształtu liścia to jego cecha.", needle: "To {name}. Smukłe, proste, igiełkowate pąki i liście to jego cecha.", downy: "To {name}. Srebrzystobiały meszek na pąkach to jego cecha.", ball: "To {name}. Liście zwinięte w okrągłe granulki to jego cecha.", flat: "To {name}. Płaskie, sprasowane liście to jego cecha.", spiral: "To {name}. Mocno skręcone, spiralne liście to jego cecha.", pressed: "To {name}. Mocno sprasowany kształt placka to jego cecha.", flower: "To {name}. Kształt kwiatu i płatki takie, jakie są, to jego cecha.", pod: "To {name}. Kształt owocu, widoczny taki, jaki jest, to jego cecha.", root: "To {name}. Grube kawałki korzenia to jego cecha.", seed: "To {name}. Małe kawałki podobne do nasion i ziaren to jego cecha.", generic: "To {name}. Kształt, wielkość i kolor na zdjęciu to jego cechy zewnętrzne." },
    sv: { powder: "Det är {name}. Det fina gröna pulvret utan bladform är dess kännetecken.", needle: "Det är {name}. De smala, raka, nålliknande knopparna och bladen är dess kännetecken.", downy: "Det är {name}. Det silvervita dunet på knopparna är dess kännetecken.", ball: "Det är {name}. Bladen rullade till runda korn är dess kännetecken.", flat: "Det är {name}. De platta, pressade bladen är dess kännetecken.", spiral: "Det är {name}. De hårt tvinnade, spiralformade bladen är dess kännetecken.", pressed: "Det är {name}. Den hårt pressade kakformen är dess kännetecken.", flower: "Det är {name}. Blomformen och kronbladen som de är är dess kännetecken.", pod: "Det är {name}. Fruktformen, synlig som den är, är dess kännetecken.", root: "Det är {name}. De tjocka rotbitarna är dess kännetecken.", seed: "Det är {name}. De små frö- och spannmålsliknande bitarna är dess kännetecken.", generic: "Det är {name}. Formen, storleken och färgen på fotot är dess yttre kännetecken." },
    da: { powder: "Det er {name}. Det fine grønne pulver uden bladform er dets kendetegn.", needle: "Det er {name}. De slanke, lige, nåleagtige knopper og blade er dets kendetegn.", downy: "Det er {name}. Det sølvhvide dun på knopperne er dets kendetegn.", ball: "Det er {name}. Bladene rullet til runde korn er dets kendetegn.", flat: "Det er {name}. De flade, pressede blade er dets kendetegn.", spiral: "Det er {name}. De stramt snoede, spiralformede blade er dets kendetegn.", pressed: "Det er {name}. Den stramt pressede kageform er dets kendetegn.", flower: "Det er {name}. Blomsterformen og kronbladene, som de er, er dets kendetegn.", pod: "Det er {name}. Frugtformen, synlig som den er, er dets kendetegn.", root: "Det er {name}. De tykke rodstykker er dets kendetegn.", seed: "Det er {name}. De små frø- og kornlignende stykker er dets kendetegn.", generic: "Det er {name}. Formen, størrelsen og farven på fotoet er dens ydre kendetegn." },
    fi: { powder: "Tämä on {name}. Hieno vihreä jauhe ilman lehden muotoa on sen tunnusmerkki.", needle: "Tämä on {name}. Hoikat, suorat, neulamaiset silmut ja lehdet ovat sen tunnusmerkki.", downy: "Tämä on {name}. Silmuja peittävä hopeanvalkoinen nukka on sen tunnusmerkki.", ball: "Tämä on {name}. Pyöreiksi rakeiksi rullatut lehdet ovat sen tunnusmerkki.", flat: "Tämä on {name}. Litteät, puristetut lehdet ovat sen tunnusmerkki.", spiral: "Tämä on {name}. Tiukasti kiertyneet, kierteiset lehdet ovat sen tunnusmerkki.", pressed: "Tämä on {name}. Tiukasti puristettu kakun muoto on sen tunnusmerkki.", flower: "Tämä on {name}. Kukan muoto ja terälehdet sellaisinaan ovat sen tunnusmerkki.", pod: "Tämä on {name}. Hedelmän muoto sellaisenaan näkyvänä on sen tunnusmerkki.", root: "Tämä on {name}. Paksut juuren palat ovat sen tunnusmerkki.", seed: "Tämä on {name}. Pienet siemen- ja viljamaiset palat ovat sen tunnusmerkki.", generic: "Tämä on {name}. Kuvassa näkyvä muoto, koko ja väri ovat sen ulkoiset tunnusmerkit." }
  };
  function examPhotoForm(form, name) {
    var m = EXAM_PHOTO_FORMS[lang] || EXAM_PHOTO_FORMS.en;
    return String(m[form] || m.generic || "").replace("{name}", name || "");
  }

  /* 데이터로 만들 수 없는 카테고리(떼루아·이름의 유래·차 상식)는 고정 문제은행에서
     하나를 골라 출제합니다. 없는 언어는 영어 본문으로 내려갑니다. */
  var EXAM_BANK = {
    cat1: [
      {
        stem: { ko: "고산지 차가 평지 차보다 감칠맛이 도드라지는 경향의 주된 이유는?",
          en: "Why do high-mountain teas tend to taste more savory/umami than lowland teas?",
          "zh-CN": "高山茶往往比平地茶更鲜爽,主要原因是什么?", "zh-TW": "高山茶往往比平地茶更鮮爽,主要原因是什麼?",
          ja: "高山茶が平地の茶より旨みが際立つ傾向の主な理由は?" },
        choices: [
          { ko: "서늘한 기온과 큰 일교차로 잎이 천천히 자라 아미노산이 상대적으로 풍부해진다",
            en: "Cool air and big day-night swings slow growth, so amino acids build up relatively more",
            "zh-CN": "气温凉爽、昼夜温差大,叶子生长慢,氨基酸相对更丰富",
            "zh-TW": "氣溫涼爽、晝夜溫差大,葉子生長慢,氨基酸相對更豐富",
            ja: "涼しい気温と大きな寒暖差で葉がゆっくり育ち、アミノ酸が相対的に豊かになる" },
          { ko: "고도가 높을수록 산소가 많아 잎이 저절로 산화된다",
            en: "Higher altitude means more oxygen, so leaves oxidize by themselves",
            "zh-CN": "海拔越高氧气越多,叶子会自行氧化", "zh-TW": "海拔越高氧氣越多,葉子會自行氧化",
            ja: "標高が高いほど酸素が多く、葉が自然に酸化する" },
          { ko: "강한 자외선이 아미노산을 모두 카테킨으로 바꾼다",
            en: "Strong UV turns all amino acids into catechins",
            "zh-CN": "强紫外线把氨基酸全部变成儿茶素", "zh-TW": "強紫外線把氨基酸全部變成兒茶素",
            ja: "強い紫外線がアミノ酸をすべてカテキンに変える" },
          { ko: "낮은 기압 때문에 잎 속 수분이 모두 증발한다",
            en: "Low pressure makes all the water in the leaf evaporate",
            "zh-CN": "气压低使叶中水分全部蒸发", "zh-TW": "氣壓低使葉中水分全部蒸發",
            ja: "気圧が低く葉の水分がすべて蒸発する" }
        ],
        answer: 0,
        explain: { ko: "고산의 서늘함과 일교차는 생장을 늦추고 아미노산을 상대적으로 늘려 감칠맛을 돕습니다.",
          en: "Cool high-mountain air and diurnal swings slow growth and favor amino acids.",
          "zh-CN": "高山的凉爽与温差使生长变慢,有利于氨基酸积累。", "zh-TW": "高山的涼爽與溫差使生長變慢,有利於氨基酸積累。",
          ja: "高山の涼しさと寒暖差は生育を遅らせ、アミノ酸を相対的に増やします。" }
      },
      {
        stem: { ko: "차나무가 잘 자라는 토양 조건으로 맞는 조합은?",
          en: "Which soil combination suits tea plants?",
          "zh-CN": "哪种土壤组合适合茶树生长?", "zh-TW": "哪種土壤組合適合茶樹生長?",
          ja: "茶の木がよく育つ土壌条件の組み合わせは?" },
        choices: [
          { ko: "배수가 좋고 약산성(pH 4.5~5.5)인 토양",
            en: "Well-drained, mildly acidic soil (pH 4.5-5.5)",
            "zh-CN": "排水好、弱酸性(pH 4.5~5.5)的土壤", "zh-TW": "排水好、弱酸性(pH 4.5~5.5)的土壤",
            ja: "排水がよく弱酸性(pH 4.5〜5.5)の土壌" },
          { ko: "칼슘이 풍부한 석회암 토양이라야 철 흡수가 좋아진다",
            en: "Calcium-rich limestone soil, which improves iron uptake",
            "zh-CN": "富含钙的石灰岩土壤才能让铁吸收更好", "zh-TW": "富含鈣的石灰岩土壤才能讓鐵吸收更好",
            ja: "カルシウム豊富な石灰岩土壌でこそ鉄の吸収がよくなる" },
          { ko: "배수가 나빠 뿌리가 늘 젖어 있어야 향이 깊어진다",
            en: "Poor drainage, so roots stay wet and aroma deepens",
            "zh-CN": "排水差、根常泡在水里香气才深", "zh-TW": "排水差、根常泡在水裡香氣才深",
            ja: "排水が悪く根が常に濡れていてこそ香りが深まる" },
          { ko: "토양 산도는 잎 성분과 무관하고 고도만 작용한다",
            en: "Soil acidity is irrelevant; only altitude matters",
            "zh-CN": "土壤酸度与成分无关,只有海拔起作用", "zh-TW": "土壤酸度與成分無關,只有海拔起作用",
            ja: "土壌の酸度は成分と無関係で、標高だけが作用する" }
        ],
        answer: 0,
        explain: { ko: "차나무는 호산성 식물입니다. 알칼리성 토양에서는 철 흡수가 막혀 잎이 누래지기 쉽습니다.",
          en: "Tea is acid-loving; alkaline soil blocks iron uptake and yellows leaves.",
          "zh-CN": "茶树喜酸,碱性土壤会阻碍铁吸收使叶发黄。", "zh-TW": "茶樹喜酸,鹼性土壤會阻礙鐵吸收使葉發黃。",
          ja: "茶の木は酸性土壌を好み、アルカリ性では鉄の吸収が妨げられ葉が黄ばみます。" }
      },
      {
        stem: { ko: "안개와 산란광이 많은 산지 환경이 찻잎에 주는 영향으로 맞는 것은?",
          en: "What effect do fog and diffused light in mountain gardens have on leaves?",
          "zh-CN": "山地多雾和散射光对茶叶有什么影响?", "zh-TW": "山地多霧和散射光對茶葉有什麼影響?",
          ja: "霧と散乱光が多い山地環境が茶葉に与える影響は?" },
        choices: [
          { ko: "직사광이 줄어 엽록소와 아미노산 형성에 유리하고 떫음이 부드러워지는 경향이 있다",
            en: "Less direct sun favors chlorophyll and amino acids, softening astringency",
            "zh-CN": "直射光减少,有利于叶绿素和氨基酸形成,涩味趋于柔和",
            "zh-TW": "直射光減少,有利於葉綠素和氨基酸形成,澀味趨於柔和",
            ja: "直射日光が減り、葉緑素とアミノ酸の形成に有利で渋みが柔らかくなる傾向がある" },
          { ko: "광합성이 멈춰 잎에 카페인만 축적된다",
            en: "Photosynthesis stops and only caffeine accumulates",
            "zh-CN": "光合作用停止,叶中只积累咖啡因", "zh-TW": "光合作用停止,葉中只積累咖啡因",
            ja: "光合成が止まり、カフェインだけが蓄積する" },
          { ko: "습도가 높아 잎 표면에서 발효가 완성된다",
            en: "Humidity completes fermentation on the leaf surface",
            "zh-CN": "湿度高使发酵在叶面完成", "zh-TW": "濕度高使發酵在葉面完成",
            ja: "湿度が高く葉の表面で発酵が完成する" },
          { ko: "안개 속 미네랄이 직접 흡수돼 소금맛이 난다",
            en: "Minerals in fog are absorbed directly, giving a salty taste",
            "zh-CN": "雾中矿物质被直接吸收,带来咸味", "zh-TW": "霧中礦物質被直接吸收,帶來鹹味",
            ja: "霧のミネラルが直接吸収され塩味がする" }
        ],
        answer: 0,
        explain: { ko: "산란광은 차광과 비슷하게 작용해 감칠맛 성분을 돕고 떫음을 누그러뜨립니다.",
          en: "Diffused light acts like shading, helping savory compounds and softening astringency.",
          "zh-CN": "散射光类似遮阴,有助于鲜爽成分并柔和涩味。", "zh-TW": "散射光類似遮陰,有助於鮮爽成分並柔和澀味。",
          ja: "散乱光は遮光に似て、旨み成分を助け渋みを和らげます。" }
      },
      {
        stem: { ko: "무이암차의 '암운(岩韻)'과 연결되는 산지 지형의 특징은?", en: "What terrain feature is linked to the 'rock rhyme' of Wuyi rock tea?", "zh-CN": "武夷岩茶的“岩韵”与哪种地形特征有关?", "zh-TW": "武夷岩茶的「岩韻」與哪種地形特徵有關?", ja: "武夷岩茶の「岩韻」に関わる地形の特徴は?" },
        choices: [
          { ko: "붉은 단하 지형의 풍화암 토양과 바위 골짜기의 미기후가 함께 작용한다", en: "Weathered Danxia rock soil plus the microclimate of rocky gullies", "zh-CN": "丹霞地貌的风化岩土壤与岩谷小气候共同作用", "zh-TW": "丹霞地貌的風化岩土壤與岩谷小氣候共同作用", ja: "丹霞地形の風化岩土壌と岩谷の微気候が共に作用する" },
          { ko: "해안 모래밭의 염분이 잎에 스며든다", en: "Salt from coastal sand soaking into leaves", "zh-CN": "海滨沙地的盐分渗入叶片", "zh-TW": "海濱沙地的鹽分滲入葉片", ja: "海岸の砂地の塩分が葉に染み込む" },
          { ko: "화산 분화구의 유황 가스가 향을 만든다", en: "Sulfur gas from a volcanic crater", "zh-CN": "火山口的硫磺气体造就香气", "zh-TW": "火山口的硫磺氣體造就香氣", ja: "火口の硫黄ガスが香りを作る" },
          { ko: "빙하가 녹은 물만으로 자라 미네랄이 없다", en: "Glacial meltwater with no minerals", "zh-CN": "只靠冰川融水生长,没有矿物质", "zh-TW": "只靠冰川融水生長,沒有礦物質", ja: "氷河の融水だけで育ちミネラルがない" }
        ],
        answer: 0,
        explain: { ko: "무이산은 단하 지형으로, 풍화된 암석 토양과 골짜기 미기후가 암운의 바탕이 됩니다.", en: "Wuyi's Danxia terrain and gully microclimate underpin its rock rhyme.", "zh-CN": "武夷山是丹霞地貌,风化岩土壤与山谷小气候是岩韵的基础。", "zh-TW": "武夷山是丹霞地貌,風化岩土壤與山谷小氣候是岩韻的基礎。", ja: "武夷山は丹霞地形で、風化岩土壌と谷の微気候が岩韻の土台です。" }
      },
      {
        stem: { ko: "벽라춘 산지에서 과수와 차나무를 섞어 심는 전통이 향에 주는 영향으로 알려진 것은?", en: "In Biluochun's home area, what is intercropping tea with fruit trees said to do?", "zh-CN": "碧螺春产地茶果间作的传统据说对香气有什么影响?", "zh-TW": "碧螺春產地茶果間作的傳統據說對香氣有什麼影響?", ja: "碧螺春の産地で果樹と茶を混植する伝統が香りに与えるとされる影響は?" },
        choices: [
          { ko: "복숭아·자두 등 과수의 꽃향이 잎에 은은히 배어든다고 여겨진다", en: "Peach and plum blossom scent is thought to settle faintly into the leaves", "zh-CN": "桃、李等果树的花香被认为淡淡地浸入茶叶", "zh-TW": "桃、李等果樹的花香被認為淡淡地浸入茶葉", ja: "桃や李などの花の香りが葉にほのかに移るとされる" },
          { ko: "과수 뿌리가 카페인을 흡수해 무카페인이 된다", en: "Fruit roots absorb caffeine, making it caffeine-free", "zh-CN": "果树根吸收咖啡因,使茶无咖啡因", "zh-TW": "果樹根吸收咖啡因,使茶無咖啡因", ja: "果樹の根がカフェインを吸い無カフェインになる" },
          { ko: "그늘 때문에 잎이 모두 황차로 변한다", en: "Shade turns all leaves into yellow tea", "zh-CN": "树荫使叶子全部变成黄茶", "zh-TW": "樹蔭使葉子全部變成黃茶", ja: "木陰で葉がすべて黄茶に変わる" },
          { ko: "과일 당분이 잎으로 이동해 단맛만 남는다", en: "Fruit sugar moves into leaves leaving only sweetness", "zh-CN": "果实糖分移入叶子,只剩甜味", "zh-TW": "果實糖分移入葉子,只剩甜味", ja: "果実の糖が葉に移り甘みだけ残る" }
        ],
        answer: 0,
        explain: { ko: "동정산 일대는 과수 혼작으로 유명하며, 꽃향이 배어든다는 이야기가 전합니다.", en: "Dongting's fruit-tree intercropping is famous; blossom scent is said to infuse the leaf.", "zh-CN": "洞庭山一带以茶果间作闻名,相传花香会浸入茶叶。", "zh-TW": "洞庭山一帶以茶果間作聞名,相傳花香會浸入茶葉。", ja: "洞庭山一帯は果樹との混植で有名で、花の香りが移ると伝わります。" }
      },
      {
        stem: { ko: "수확기에 비가 잦은 해의 찻잎에서 나타날 수 있는 경향은?", en: "What tends to happen to leaves in a rainy harvest season?", "zh-CN": "采摘期多雨的年份,茶叶可能出现什么倾向?", "zh-TW": "採摘期多雨的年份,茶葉可能出現什麼傾向?", ja: "収穫期に雨が多い年の茶葉に起こりうる傾向は?" },
        choices: [
          { ko: "잎이 물을 머금어 향미가 묽어지고 제다에서 수분 조절이 어려워진다", en: "Leaves hold water, flavor dilutes, and moisture control in processing gets harder", "zh-CN": "叶子含水多,滋味变淡,加工中水分控制更难", "zh-TW": "葉子含水多,滋味變淡,加工中水分控制更難", ja: "葉が水を含み風味が薄くなり、製茶の水分調整が難しくなる" },
          { ko: "비가 올수록 아미노산이 두 배로 늘어난다", en: "Rain doubles amino acids", "zh-CN": "雨越多氨基酸翻倍", "zh-TW": "雨越多氨基酸翻倍", ja: "雨が多いほどアミノ酸が倍になる" },
          { ko: "젖은 잎은 살청 없이도 녹차가 완성된다", en: "Wet leaves become green tea without fixing", "zh-CN": "湿叶不用杀青也能成绿茶", "zh-TW": "濕葉不用殺青也能成綠茶", ja: "濡れた葉は殺青なしで緑茶が完成する" },
          { ko: "강우량은 잎 성분과 전혀 무관하다", en: "Rainfall has no relation to leaf composition", "zh-CN": "降雨量与茶叶成分完全无关", "zh-TW": "降雨量與茶葉成分完全無關", ja: "降雨量は葉の成分と全く無関係" }
        ],
        answer: 0,
        explain: { ko: "수확기 강우는 잎의 수분을 늘려 향미를 묽게 하고 가공을 어렵게 합니다.", en: "Harvest rain raises leaf moisture, diluting flavor and complicating processing.", "zh-CN": "采摘期降雨增加叶含水量,使滋味变淡、加工更难。", "zh-TW": "採摘期降雨增加葉含水量,使滋味變淡、加工更難。", ja: "収穫期の雨は葉の水分を増やし風味を薄くし加工を難しくします。" }
      },
      {
        stem: { ko: "질소 비료를 과하게 준 차밭 잎의 경향으로 맞는 것은?", en: "What happens when a tea garden gets excess nitrogen fertilizer?", "zh-CN": "氮肥过量的茶园,叶子有什么倾向?", "zh-TW": "氮肥過量的茶園,葉子有什麼傾向?", ja: "窒素肥料を与えすぎた茶畑の葉の傾向は?" },
        choices: [
          { ko: "잎이 무성하고 짙어지지만 향의 섬세함이 떨어지고 떫음이 거칠어질 수 있다", en: "Leaves grow lush and dark, but aroma finesse drops and astringency can roughen", "zh-CN": "叶子茂盛浓绿,但香气细腻度下降,涩味可能变粗", "zh-TW": "葉子茂盛濃綠,但香氣細膩度下降,澀味可能變粗", ja: "葉は茂って濃くなるが香りの繊細さが落ち、渋みが粗くなることがある" },
          { ko: "카페인이 완전히 사라져 아이도 마실 수 있게 된다", en: "Caffeine vanishes completely", "zh-CN": "咖啡因完全消失", "zh-TW": "咖啡因完全消失", ja: "カフェインが完全になくなる" },
          { ko: "잎이 저절로 백차처럼 하얘진다", en: "Leaves whiten like white tea by themselves", "zh-CN": "叶子自行变白如白茶", "zh-TW": "葉子自行變白如白茶", ja: "葉が自然に白茶のように白くなる" },
          { ko: "수확량이 줄고 향만 깊어진다", en: "Yield falls and only aroma deepens", "zh-CN": "产量下降,只有香气变深", "zh-TW": "產量下降,只有香氣變深", ja: "収量が減り香りだけ深まる" }
        ],
        answer: 0,
        explain: { ko: "과도한 질소는 생장을 촉진하지만 향의 균형을 해칠 수 있습니다.", en: "Excess nitrogen pushes growth but can harm aromatic balance.", "zh-CN": "过量氮肥促进生长,但可能破坏香气平衡。", "zh-TW": "過量氮肥促進生長,但可能破壞香氣平衡。", ja: "過剰な窒素は生育を促しますが香りの均衡を損なうことがあります。" }
      },
      {
        stem: { ko: "다즐링 퍼스트 플러시와 세컨드 플러시의 차이로 맞는 것은?", en: "How do Darjeeling first and second flush differ?", "zh-CN": "大吉岭春摘与夏摘的区别是?", "zh-TW": "大吉嶺春摘與夏摘的區別是?", ja: "ダージリンのファーストとセカンドフラッシュの違いは?" },
        choices: [
          { ko: "봄 첫물인 퍼스트는 가볍고 꽃향이, 초여름 세컨드는 머스캣 향이 도드라진다", en: "Spring first flush is light and floral; early-summer second flush shows muscatel notes", "zh-CN": "春季头采轻盈花香,初夏二采麝香葡萄香突出", "zh-TW": "春季頭採輕盈花香,初夏二採麝香葡萄香突出", ja: "春の一番摘みは軽く花の香り、初夏の二番摘みはマスカット香が際立つ" },
          { ko: "퍼스트는 숙성 10년, 세컨드는 20년 된 차를 말한다", en: "First means aged 10 years, second 20 years", "zh-CN": "春摘指陈放10年,夏摘20年", "zh-TW": "春摘指陳放10年,夏摘20年", ja: "ファーストは10年、セカンドは20年熟成の意" },
          { ko: "세컨드는 두 번째로 우려낸 물이라는 뜻이다", en: "Second flush means the second infusion", "zh-CN": "夏摘指第二泡茶汤", "zh-TW": "夏摘指第二泡茶湯", ja: "セカンドは二煎目の意" },
          { ko: "퍼스트는 녹차, 세컨드는 홍차로 제다법이 다르다", en: "First is green tea, second is black tea", "zh-CN": "春摘是绿茶,夏摘是红茶", "zh-TW": "春摘是綠茶,夏摘是紅茶", ja: "ファーストは緑茶、セカンドは紅茶" }
        ],
        answer: 0,
        explain: { ko: "다즐링은 수확 시기(플러시)마다 향미가 크게 달라집니다.", en: "Darjeeling flavor shifts strongly by harvest flush.", "zh-CN": "大吉岭的风味随采摘季节变化很大。", "zh-TW": "大吉嶺的風味隨採摘季節變化很大。", ja: "ダージリンは摘採時期で風味が大きく変わります。" }
      },
      {
        stem: { ko: "해안 가까운 산지(제주·시즈오카 등)의 차 재배에서 바다의 영향으로 맞는 것은?", en: "How does the sea affect tea growing in coastal areas like Jeju or Shizuoka?", "zh-CN": "济州、静冈等近海产区,海洋对茶树栽培的影响是?", "zh-TW": "濟州、靜岡等近海產區,海洋對茶樹栽培的影響是?", ja: "済州や静岡など海岸近くの産地で、海が栽培に与える影響は?" },
        choices: [
          { ko: "해양성 기후가 서리 피해를 줄이고 생장 기간을 늘리는 데 도움이 된다", en: "Maritime climate reduces frost damage and extends the growing season", "zh-CN": "海洋性气候减少霜害,延长生长期", "zh-TW": "海洋性氣候減少霜害,延長生長期", ja: "海洋性気候が霜害を減らし生育期間を延ばす" },
          { ko: "바닷물이 직접 잎에 닿아야 향이 난다", en: "Seawater must touch leaves for aroma", "zh-CN": "海水必须直接接触叶子才有香气", "zh-TW": "海水必須直接接觸葉子才有香氣", ja: "海水が直接葉に触れてこそ香る" },
          { ko: "염분 때문에 차나무가 매년 새로 심어야 한다", en: "Salt forces replanting every year", "zh-CN": "盐分使茶树每年都要重栽", "zh-TW": "鹽分使茶樹每年都要重栽", ja: "塩分で毎年植え替えが必要" },
          { ko: "해풍이 카페인을 모두 날려 보낸다", en: "Sea wind blows away all caffeine", "zh-CN": "海风把咖啡因全部吹走", "zh-TW": "海風把咖啡因全部吹走", ja: "海風がカフェインをすべて飛ばす" }
        ],
        answer: 0,
        explain: { ko: "바다는 기온을 완만하게 해 서리 피해를 줄이는 역할을 합니다.", en: "The sea moderates temperature and reduces frost damage.", "zh-CN": "海洋使气温缓和,减少霜害。", "zh-TW": "海洋使氣溫緩和,減少霜害。", ja: "海は気温を緩やかにし霜害を減らします。" }
      },
      {
        stem: { ko: "북쪽 한계지(한국·일본 북부 등) 차 산지의 특징으로 맞는 것은?", en: "What characterizes northern-limit tea regions (Korea, northern Japan)?", "zh-CN": "韩国、日本北部等北限产区的特点是?", "zh-TW": "韓國、日本北部等北限產區的特點是?", ja: "韓国や日本北部など北限産地の特徴は?" },
        choices: [
          { ko: "겨울 추위로 수확 횟수가 적고, 봄 첫물에 아미노산이 모이는 경향이 있다", en: "Cold winters mean fewer harvests, with amino acids concentrating in spring first pickings", "zh-CN": "冬季寒冷,采摘次数少,氨基酸倾向集中在春茶", "zh-TW": "冬季寒冷,採摘次數少,氨基酸傾向集中在春茶", ja: "冬の寒さで摘採回数が少なく、アミノ酸が春の一番茶に集まる傾向" },
          { ko: "연중 수확이 가능해 한 달에 한 번씩 딴다", en: "Year-round harvest, once a month", "zh-CN": "全年可采,每月一次", "zh-TW": "全年可採,每月一次", ja: "通年収穫でき月に一度摘む" },
          { ko: "추위 때문에 잎이 모두 홍차로만 가공된다", en: "Cold forces all leaves into black tea", "zh-CN": "寒冷使叶子只能做红茶", "zh-TW": "寒冷使葉子只能做紅茶", ja: "寒さで葉はすべて紅茶にしかならない" },
          { ko: "고위도에서는 카테킨이 생기지 않는다", en: "Catechins do not form at high latitude", "zh-CN": "高纬度不产生儿茶素", "zh-TW": "高緯度不產生兒茶素", ja: "高緯度ではカテキンが生じない" }
        ],
        answer: 0,
        explain: { ko: "한랭지에서는 생장 기간이 짧아 수확 횟수가 적습니다.", en: "Short growing seasons in cold regions mean fewer harvests.", "zh-CN": "寒冷地区生长期短,采摘次数少。", "zh-TW": "寒冷地區生長期短,採摘次數少。", ja: "寒冷地は生育期間が短く摘採回数が少ないです。" }
      },
      {
        stem: { ko: "같은 품종이라도 산지가 다르면 맛이 달라지는 떼루아 요소의 조합으로 맞는 것은?", en: "Which combination of terroir factors makes the same cultivar taste different by origin?", "zh-CN": "同一品种产地不同味道不同,风土要素的组合是?", "zh-TW": "同一品種產地不同味道不同,風土要素的組合是?", ja: "同じ品種でも産地で味が変わるテロワール要素の組み合わせは?" },
        choices: [
          { ko: "토양·기후·고도·일조·강우가 함께 작용한다", en: "Soil, climate, altitude, sunlight and rainfall acting together", "zh-CN": "土壤、气候、海拔、日照、降雨共同作用", "zh-TW": "土壤、氣候、海拔、日照、降雨共同作用", ja: "土壌・気候・標高・日照・降雨が共に作用する" },
          { ko: "포장 디자인과 가격표가 맛을 결정한다", en: "Packaging design and price tag", "zh-CN": "包装设计和价格决定味道", "zh-TW": "包裝設計和價格決定味道", ja: "包装デザインと価格が味を決める" },
          { ko: "수확한 사람의 손 온도만으로 결정된다", en: "Only the picker's hand temperature", "zh-CN": "只由采茶人的手温决定", "zh-TW": "只由採茶人的手溫決定", ja: "摘む人の手の温度だけで決まる" },
          { ko: "운송 거리만 길면 무조건 깊어진다", en: "Longer transport always deepens flavor", "zh-CN": "运输越远味道必然越深", "zh-TW": "運輸越遠味道必然越深", ja: "輸送距離が長いほど必ず深まる" }
        ],
        answer: 0,
        explain: { ko: "떼루아는 토양·기후·고도 등 환경 요소의 합입니다.", en: "Terroir is the sum of soil, climate, altitude and other environmental factors.", "zh-CN": "风土是土壤、气候、海拔等环境要素的总和。", "zh-TW": "風土是土壤、氣候、海拔等環境要素的總和。", ja: "テロワールは土壌・気候・標高など環境要素の合計です。" }
      },
      {
        stem: { ko: "화산재 토양(제주·가고시마 등) 차밭의 장점으로 꼽히는 것은?", en: "What advantage is cited for volcanic-ash soil tea gardens (Jeju, Kagoshima)?", "zh-CN": "济州、鹿儿岛等火山灰土壤茶园的优点是?", "zh-TW": "濟州、鹿兒島等火山灰土壤茶園的優點是?", ja: "済州や鹿児島など火山灰土壌の茶畑の利点は?" },
        choices: [
          { ko: "배수가 좋고 미네랄이 풍부해 뿌리 생육에 유리하다", en: "Good drainage and rich minerals favor root growth", "zh-CN": "排水好、矿物质丰富,有利于根系生长", "zh-TW": "排水好、礦物質豐富,有利於根系生長", ja: "排水がよくミネラル豊富で根の生育に有利" },
          { ko: "물이 전혀 빠지지 않아 뿌리가 늘 잠긴다", en: "No drainage at all, roots always submerged", "zh-CN": "完全不排水,根常浸泡", "zh-TW": "完全不排水,根常浸泡", ja: "全く排水せず根が常に浸かる" },
          { ko: "알칼리성이 강해 차나무가 가장 좋아한다", en: "Strong alkalinity that tea loves most", "zh-CN": "碱性强,是茶树最喜欢的", "zh-TW": "鹼性強,是茶樹最喜歡的", ja: "アルカリ性が強く茶が最も好む" },
          { ko: "토양이 굳어 기계 수확만 가능하다", en: "Soil so hard only machines can harvest", "zh-CN": "土壤坚硬,只能机器采摘", "zh-TW": "土壤堅硬,只能機器採摘", ja: "土が固く機械摘採しかできない" }
        ],
        answer: 0,
        explain: { ko: "화산재 토양은 배수와 미네랄 면에서 차 재배에 유리하다고 봅니다.", en: "Volcanic ash soil offers drainage and minerals good for tea roots.", "zh-CN": "火山灰土壤排水与矿物质方面利于茶树根系。", "zh-TW": "火山灰土壤排水與礦物質方面利於茶樹根系。", ja: "火山灰土壌は排水とミネラルの面で茶の根に有利です。" }
      }
,
      {
        stem: { ko: "북반구 산지에서 남향 경사면 차밭이 북향보다 봄 싹이 일찍 트는 경향의 이유는?", en: "Why do south-facing slopes in the Northern Hemisphere tend to bud earlier in spring?", "zh-CN": "北半球南向坡茶园为何往往比北向坡更早发芽?", "zh-TW": "北半球南向坡茶園為何往往比北向坡更早發芽?", ja: "北半球で南向き斜面の茶畑が北向きより春の芽吹きが早い傾向の理由は?" },
        choices: [
          { ko: "햇빛을 더 오래 받아 지온과 기온이 먼저 오른다", en: "Longer sunlight warms soil and air sooner", "zh-CN": "日照更久,地温和气温先升高", "zh-TW": "日照更久,地溫和氣溫先升高", ja: "日光を長く受け地温と気温が先に上がる" },
          { ko: "남향에서는 중력이 약해 잎이 빨리 자란다", en: "Gravity is weaker on south slopes", "zh-CN": "南向坡重力较弱", "zh-TW": "南向坡重力較弱", ja: "南向きでは重力が弱い" },
          { ko: "북향 차밭은 봄에도 눈이 녹지 않는다", en: "Snow never melts on north slopes in spring", "zh-CN": "北向坡春雪不化", "zh-TW": "北向坡春雪不化", ja: "北向きは春も雪が解けない" },
          { ko: "남향 잎은 광합성을 하지 않아도 자란다", en: "South-facing leaves grow without photosynthesis", "zh-CN": "南向叶无需光合作用", "zh-TW": "南向葉無需光合作用", ja: "南向きの葉は光合成なしで育つ" }
        ],
        answer: 0,
        explain: { ko: "경사 방향은 일조와 지온을 바꿔 싹트는 시기를 앞당기거나 늦춥니다.", en: "Slope aspect changes sunlight and soil temperature, shifting budding time.", "zh-CN": "坡向改变日照与地温,从而提前或推迟发芽。", "zh-TW": "坡向改變日照與地溫,從而提前或推遲發芽。", ja: "斜面の向きは日照と地温を変え、芽吹きを早めたり遅らせたりします。" }
      },
      {
        stem: { ko: "수확 전 일정 기간 비가 적고 건조한 날씨가 이어질 때 잎 향미에 나타날 수 있는 경향은?", en: "What can a dry spell before harvest do to leaf flavor?", "zh-CN": "采摘前一段干燥少雨天气可能给茶叶风味带来什么倾向?", "zh-TW": "採摘前一段乾燥少雨天氣可能給茶葉風味帶來什麼傾向?", ja: "収穫前の乾燥した天気が続くと葉の風味に起こりうる傾向は?" },
        choices: [
          { ko: "생장이 느려지고 향미 성분이 상대적으로 응축돼 또렷해질 수 있다", en: "Slower growth can concentrate flavor compounds and sharpen taste", "zh-CN": "生长变慢,风味成分相对浓缩而更清晰", "zh-TW": "生長變慢,風味成分相對濃縮而更清晰", ja: "生育が遅れ風味成分が相対的に凝縮し輪郭がはっきりしうる" },
          { ko: "잎 속 카페인이 모두 물로 변한다", en: "All caffeine turns into water", "zh-CN": "叶中咖啡因全部变成水", "zh-TW": "葉中咖啡因全部變成水", ja: "葉のカフェインがすべて水になる" },
          { ko: "건조할수록 잎이 저절로 홍차가 된다", en: "Dry weather automatically makes black tea", "zh-CN": "越干燥叶子自动成红茶", "zh-TW": "越乾燥葉子自動成紅茶", ja: "乾燥するほど自動的に紅茶になる" },
          { ko: "향 성분은 비가 올 때만 생긴다", en: "Aroma compounds form only when it rains", "zh-CN": "香气成分只在下雨时形成", "zh-TW": "香氣成分只在下雨時形成", ja: "香り成分は雨の時だけ生じる" }
        ],
        answer: 0,
        explain: { ko: "적당한 건조 스트레스는 생장을 늦추고 성분을 응축시킬 수 있으나 지나치면 잎이 상합니다.", en: "Moderate dry stress can concentrate compounds, but excess damages leaves.", "zh-CN": "适度干旱胁迫可浓缩成分,过度则伤叶。", "zh-TW": "適度乾旱脅迫可濃縮成分,過度則傷葉。", ja: "適度な乾燥ストレスは成分を凝縮しうるが、過ぎると葉を傷めます。" }
      },
      {
        stem: { ko: "유기물이 풍부한 차밭 토양이 잎 품질에 도움이 되는 주된 이유는?", en: "Why does organic-matter-rich soil help tea leaf quality?", "zh-CN": "富含有机质的茶园土壤为何有助于茶叶品质?", "zh-TW": "富含有機質的茶園土壤為何有助於茶葉品質?", ja: "有機物豊富な茶畑土壌が葉の品質に役立つ主な理由は?" },
        choices: [
          { ko: "수분과 양분을 붙잡고 뿌리 주변 미생물 활동을 도와 생육을 안정시킨다", en: "It holds moisture and nutrients and supports root-zone microbes, stabilizing growth", "zh-CN": "保水保肥并支持根际微生物,使生长稳定", "zh-TW": "保水保肥並支持根際微生物,使生長穩定", ja: "水分と養分を保ち根圏微生物を助け生育を安定させる" },
          { ko: "유기물이 잎을 직접 발효시켜 홍차로 만든다", en: "Organic matter ferments leaves into black tea", "zh-CN": "有机质直接发酵叶子成红茶", "zh-TW": "有機質直接發酵葉子成紅茶", ja: "有機物が葉を直接発酵させ紅茶にする" },
          { ko: "토양이 검을수록 카페인이 사라진다", en: "Darker soil removes caffeine", "zh-CN": "土壤越黑咖啡因越消失", "zh-TW": "土壤越黑咖啡因越消失", ja: "土が黒いほどカフェインが消える" },
          { ko: "유기물은 배수를 막아 뿌리를 늘 잠기게 한다", en: "Organic matter blocks drainage and submerges roots", "zh-CN": "有机质阻碍排水使根常浸泡", "zh-TW": "有機質阻礙排水使根常浸泡", ja: "有機物は排水を妨げ根を常に浸す" }
        ],
        answer: 0,
        explain: { ko: "유기물은 보비·보수력과 토양 생물 활동을 높여 차나무 생육을 돕습니다.", en: "Organic matter improves nutrient and water retention and soil biology.", "zh-CN": "有机质提高保肥保水与土壤生物活动。", "zh-TW": "有機質提高保肥保水與土壤生物活動。", ja: "有機物は保肥・保水と土壌生物活動を高めます。" }
      },
      {
        stem: { ko: "같은 위도에서 해발이 높아질수록 봄 수확 시기가 늦어지는 경향의 이유는?", en: "At the same latitude, why does spring harvest tend to come later at higher altitude?", "zh-CN": "同一纬度下,海拔越高春茶采摘为何往往越晚?", "zh-TW": "同一緯度下,海拔越高春茶採摘為何往往越晚?", ja: "同じ緯度で標高が高いほど春の収穫が遅れる傾向の理由は?" },
        choices: [
          { ko: "기온이 낮아 싹이 자라는 속도가 느려진다", en: "Lower temperatures slow bud growth", "zh-CN": "气温较低,芽生长较慢", "zh-TW": "氣溫較低,芽生長較慢", ja: "気温が低く芽の生育が遅い" },
          { ko: "고도가 높으면 계절이 거꾸로 흐른다", en: "Seasons run backwards at altitude", "zh-CN": "高海拔季节倒流", "zh-TW": "高海拔季節倒流", ja: "高地では季節が逆流する" },
          { ko: "산 위에서는 비가 전혀 오지 않는다", en: "It never rains in mountains", "zh-CN": "山上完全不下雨", "zh-TW": "山上完全不下雨", ja: "山では全く雨が降らない" },
          { ko: "높은 곳의 잎은 햇빛을 받지 못한다", en: "High leaves receive no sunlight", "zh-CN": "高处叶子不受日照", "zh-TW": "高處葉子不受日照", ja: "高い所の葉は日光を受けない" }
        ],
        answer: 0,
        explain: { ko: "해발이 오르면 기온이 내려가 생육과 수확 시기가 늦어집니다.", en: "Higher altitude means cooler air and later growth and harvest.", "zh-CN": "海拔升高气温下降,生长与采摘推迟。", "zh-TW": "海拔升高氣溫下降,生長與採摘推遲。", ja: "標高が上がると気温が下がり生育と収穫が遅れます。" }
      }
    ],
    cat3: [
      {
        stem: { ko: "벽라춘의 옛 이름과 개명 이야기로 맞는 것은?",
          en: "Which story about Biluochun's old name and renaming is right?",
          "zh-CN": "关于碧螺春旧名与改名的说法,哪项正确?", "zh-TW": "關於碧螺春舊名與改名的說法,哪項正確?",
          ja: "碧螺春の旧名と改名の話として正しいのは?" },
        choices: [
          { ko: "향이 너무 강해 '사람을 놀라게 하는 향'이라 불리다 강희제가 지금 이름으로 바꿨다는 이야기가 전한다",
            en: "Its scent was so strong it was called 'frighteningly fragrant' until Emperor Kangxi renamed it",
            "zh-CN": "因香气太盛被称为\u201c吓煞人香\u201d,后康熙帝改成现名",
            "zh-TW": "因香氣太盛被稱為\u201c嚇煞人香\u201d,後康熙帝改成現名",
            ja: "香りが強すぎて「人を驚かす香り」と呼ばれ、康熙帝が今の名に改めたという" },
          { ko: "원래 '동정춘'이라 불리다 건륭제가 잎 모양을 보고 바꿨다",
            en: "It was 'Dongting Chun' until Emperor Qianlong renamed it for the leaf shape",
            "zh-CN": "原叫\u201c洞庭春\u201d,乾隆帝看叶形后改名", "zh-TW": "原叫\u201c洞庭春\u201d,乾隆帝看葉形後改名",
            ja: "もとは「洞庭春」で、乾隆帝が葉の形を見て改名した" },
          { ko: "송 휘종이 소라 모양을 보고 처음부터 지금 이름으로 지었다",
            en: "Emperor Huizong of Song named it so from the start for its snail shape",
            "zh-CN": "宋徽宗看其螺形,最初就起了现名", "zh-TW": "宋徽宗看其螺形,最初就起了現名",
            ja: "宋の徽宗が巻貝の形を見て最初から今の名を付けた" },
          { ko: "명 태조가 공차로 지정하며 옛 이름을 금지했다",
            en: "The Ming founder banned its old name when making it tribute tea",
            "zh-CN": "明太祖定为贡茶时禁用了旧名", "zh-TW": "明太祖定為貢茶時禁用了舊名",
            ja: "明の太祖が貢茶に定める際、旧名を禁じた" }
        ],
        answer: 0,
        explain: { ko: "동정 벽라춘의 옛 이름은 혁살인향(嚇煞人香), 강희제 개명 이야기가 전합니다.",
          en: "Dongting Biluochun was once 'Xia Sha Ren Xiang'; Kangxi is said to have renamed it.",
          "zh-CN": "洞庭碧螺春旧名\u201c吓煞人香\u201d,相传康熙改名。", "zh-TW": "洞庭碧螺春舊名\u201c嚇煞人香\u201d,相傳康熙改名。",
          ja: "洞庭碧螺春の旧名は嚇煞人香で、康熙帝の改名話が伝わります。" }
      },
      {
        stem: { ko: "안길 백차가 백차가 아니라 녹차인 까닭과 이름의 배경은?",
          en: "Why is Anji Bai Cha a green tea, not a white tea, despite its name?",
          "zh-CN": "安吉白茶为什么是绿茶而非白茶,名字背景是什么?", "zh-TW": "安吉白茶為什麼是綠茶而非白茶,名字背景是什麼?",
          ja: "安吉白茶が白茶でなく緑茶である理由と名の背景は?" },
        choices: [
          { ko: "저온에서 잎이 일시적으로 희게 변하는 품종으로 만들지만 제다는 녹차 방식이다",
            en: "The cultivar whitens temporarily in cool weather, but it is processed as green tea",
            "zh-CN": "品种在低温时叶子暂时变白,但制法是绿茶工艺",
            "zh-TW": "品種在低溫時葉子暫時變白,但製法是綠茶工藝",
            ja: "低温で葉が一時的に白くなる品種で作るが、製茶は緑茶の方法である" },
          { ko: "백호가 많아 백차로 분류되지만 수출용으로만 녹차라 부른다",
            en: "It is classed as white tea for its white hairs, called green only for export",
            "zh-CN": "因白毫多属白茶,只是出口时称绿茶", "zh-TW": "因白毫多屬白茶,只是出口時稱綠茶",
            ja: "白毫が多く白茶に分類されるが、輸出用に緑茶と呼ぶ" },
          { ko: "위조만 하고 살청을 하지 않아 이름과 달리 황차에 가깝다",
            en: "It is only withered without fixing, closer to yellow tea",
            "zh-CN": "只萎凋不杀青,更接近黄茶", "zh-TW": "只萎凋不殺青,更接近黃茶",
            ja: "萎凋のみで殺青せず、黄茶に近い" },
          { ko: "송대 백차(단차)의 제법을 그대로 이어받아서이다",
            en: "It directly inherits Song-dynasty white tea cake methods",
            "zh-CN": "它直接继承了宋代白茶团茶的制法", "zh-TW": "它直接繼承了宋代白茶團茶的製法",
            ja: "宋代の白茶（団茶）の製法をそのまま受け継いだから" }
        ],
        answer: 0,
        explain: { ko: "안길 백차는 온도 민감형 백화 품종으로 만드는 녹차입니다. 이름의 '백'은 잎 색에서 왔습니다.",
          en: "Anji Bai Cha is a green tea from a temperature-sensitive whitening cultivar.",
          "zh-CN": "安吉白茶是用温度敏感型白化品种做的绿茶。", "zh-TW": "安吉白茶是用溫度敏感型白化品種做的綠茶。",
          ja: "安吉白茶は温度感受性の白化品種で作る緑茶です。" }
      },
      {
        stem: { ko: "육안과편 이름의 '과편'은 무엇을 가리킬까?",
          en: "In Lu'an Guapian, what does 'Guapian' refer to?",
          "zh-CN": "六安瓜片名字中的\u201c瓜片\u201d指什么?", "zh-TW": "六安瓜片名字中的\u201c瓜片\u201d指什麼?",
          ja: "六安瓜片の名の「瓜片」は何を指すでしょう?" },
        choices: [
          { ko: "줄기와 싹을 떼고 잎만 써서 해바라기씨처럼 생긴 잎 모양",
            en: "Leaf-only tea, stems and buds removed, shaped like melon seeds",
            "zh-CN": "去梗去芽只用叶片,形似瓜子的叶形", "zh-TW": "去梗去芽只用葉片,形似瓜子的葉形",
            ja: "茎と芽を取り葉だけを使い、瓜の種のような葉の形" },
          { ko: "과일 조각을 섞어 향을 입힌 제법",
            en: "A method of scenting with fruit pieces",
            "zh-CN": "混入果片熏香的制法", "zh-TW": "混入果片燻香的製法",
            ja: "果物の欠片を混ぜて香りを付ける製法" },
          { ko: "차씨를 덖어 잎과 함께 우리는 방식",
            en: "Roasting tea seeds to brew with the leaves",
            "zh-CN": "把茶籽炒后与叶同泡", "zh-TW": "把茶籽炒後與葉同泡",
            ja: "茶の種を炒って葉と一緒に淹れる方式" },
          { ko: "열매 껍질에 잎을 싸서 말리는 포장",
            en: "Wrapping leaves in fruit rind to dry",
            "zh-CN": "用果皮包叶晾干的包装", "zh-TW": "用果皮包葉晾乾的包裝",
            ja: "果実の皮に葉を包んで乾かす包装" }
        ],
        answer: 0,
        explain: { ko: "육안과편은 싹과 줄기를 제거하고 잎만으로 만드는 드문 녹차로, 잎 모양이 이름이 됐습니다.",
          en: "Lu'an Guapian is a rare leaf-only green tea; the seed-like leaf shape named it.",
          "zh-CN": "六安瓜片是去芽去梗、只用叶片的绿茶,叶形给了它名字。",
          "zh-TW": "六安瓜片是去芽去梗、只用葉片的綠茶,葉形給了它名字。",
          ja: "六安瓜片は芽と茎を除き葉だけで作る珍しい緑茶で、葉の形が名になりました。" }
      },
      {
        stem: { ko: "대홍포 이름의 유래로 전하는 이야기는?", en: "What story explains the name Da Hong Pao (Big Red Robe)?", "zh-CN": "大红袍名字的由来传说是?", "zh-TW": "大紅袍名字的由來傳說是?", ja: "大紅袍の名の由来として伝わる話は?" },
        choices: [
          { ko: "병이 나은 과거 급제자가 차나무에 붉은 옷(홍포)을 걸쳐 감사했다는 이야기", en: "A scholar cured by the tea draped a red robe over the bushes in thanks", "zh-CN": "被茶治好的进士把红袍披在茶树上致谢", "zh-TW": "被茶治好的進士把紅袍披在茶樹上致謝", ja: "茶で病が治った科挙合格者が茶樹に赤い衣を掛けて感謝した" },
          { ko: "잎이 붉은 포대기에 싸여 운반돼서", en: "Leaves were carried in red cloth bundles", "zh-CN": "叶子用红布包运输", "zh-TW": "葉子用紅布包運輸", ja: "葉が赤い布に包まれ運ばれた" },
          { ko: "황제가 붉은 도포를 입고 직접 따서", en: "The emperor picked it wearing a red robe", "zh-CN": "皇帝穿红袍亲自采摘", "zh-TW": "皇帝穿紅袍親自採摘", ja: "皇帝が赤い衣で自ら摘んだ" },
          { ko: "탕색이 피처럼 붉어 붙은 이름", en: "Named for liquor red as blood", "zh-CN": "因茶汤红如血得名", "zh-TW": "因茶湯紅如血得名", ja: "水色が血のように赤いから" }
        ],
        answer: 0,
        explain: { ko: "대홍포는 붉은 옷을 걸쳐 주었다는 전설에서 이름이 왔다고 전합니다.", en: "Legend says a red robe was draped over the bushes in gratitude.", "zh-CN": "相传大红袍源于把红袍披在茶树上的传说。", "zh-TW": "相傳大紅袍源於把紅袍披在茶樹上的傳說。", ja: "大紅袍は赤い衣を掛けたという伝説から名が来たと伝わります。" }
      },
      {
        stem: { ko: "동방미인이라는 이름이 붙은 배경으로 알려진 것은?", en: "How did Oriental Beauty get its name?", "zh-CN": "东方美人名字的背景是?", "zh-TW": "東方美人名字的背景是?", ja: "東方美人という名が付いた背景は?" },
        choices: [
          { ko: "영국 상인이 빅토리아 여왕에게 바쳤고 여왕이 동방의 미인이라 칭했다는 이야기", en: "A British merchant presented it to Queen Victoria, who praised it as an oriental beauty", "zh-CN": "英国商人献给维多利亚女王,女王称之为东方美人", "zh-TW": "英國商人獻給維多利亞女王,女王稱之為東方美人", ja: "英国商人がヴィクトリア女王に献上し、女王が東洋の美人と称えたという話" },
          { ko: "미인 선발 대회 우승자에게만 팔아서", en: "Sold only to beauty-pageant winners", "zh-CN": "只卖给选美冠军", "zh-TW": "只賣給選美冠軍", ja: "ミスコン優勝者にだけ売ったから" },
          { ko: "잎 모양이 미인의 눈썹을 닮아서", en: "Leaves resemble a beauty's eyebrows", "zh-CN": "叶形像美人的眉毛", "zh-TW": "葉形像美人的眉毛", ja: "葉の形が美人の眉に似るから" },
          { ko: "동쪽 산의 미인 바위 옆에서 자라서", en: "It grows beside Beauty Rock on the east mountain", "zh-CN": "长在东山美人岩旁", "zh-TW": "長在東山美人岩旁", ja: "東の山の美人岩のそばで育つから" }
        ],
        answer: 0,
        explain: { ko: "동방미인은 빅토리아 여왕이 칭했다는 이야기가 유명합니다.", en: "Queen Victoria is said to have praised it as an oriental beauty.", "zh-CN": "相传维多利亚女王称赞它为东方美人。", "zh-TW": "相傳維多利亞女王稱讚它為東方美人。", ja: "ヴィクトリア女王が東洋の美人と称えた話が有名です。" }
      },
      {
        stem: { ko: "철관음 이름의 '철'과 '관음'이 각각 가리키는 것으로 전하는 것은?", en: "In Tieguanyin, what do 'tie' (iron) and 'guanyin' refer to?", "zh-CN": "铁观音的“铁”和“观音”分别指什么?", "zh-TW": "鐵觀音的「鐵」和「觀音」分別指什麼?", ja: "鉄観音の「鉄」と「観音」が指すと伝わるのは?" },
        choices: [
          { ko: "철처럼 무겁고 단단한 잎, 관음상 아래에서 얻었다는 전설", en: "Iron-heavy dense leaves, and a legend of finding it beneath a Guanyin statue", "zh-CN": "如铁沉重的叶片,以及在观音像下得茶的传说", "zh-TW": "如鐵沉重的葉片,以及在觀音像下得茶的傳說", ja: "鉄のように重く堅い葉と、観音像の下で得たという伝説" },
          { ko: "철제 솥에서 덖고 관음사에서 팔아서", en: "Roasted in iron pans and sold at Guanyin temple", "zh-CN": "在铁锅炒制、在观音寺售卖", "zh-TW": "在鐵鍋炒製、在觀音寺售賣", ja: "鉄鍋で炒り観音寺で売ったから" },
          { ko: "철분이 많아 관절에 좋아서", en: "Rich in iron, good for joints", "zh-CN": "含铁多,对关节好", "zh-TW": "含鐵多,對關節好", ja: "鉄分が多く関節に良いから" },
          { ko: "철로 만든 관음상 모양 다구로 우려서", en: "Brewed in an iron Guanyin-shaped pot", "zh-CN": "用铁制观音形茶具冲泡", "zh-TW": "用鐵製觀音形茶具沖泡", ja: "鉄製の観音形茶器で淹れるから" }
        ],
        answer: 0,
        explain: { ko: "철관음은 무거운 잎과 관음 전설이 이름에 함께 담겼다고 전합니다.", en: "The name combines iron-heavy leaves with a Guanyin legend.", "zh-CN": "铁观音名字兼含沉重叶片与观音传说。", "zh-TW": "鐵觀音名字兼含沉重葉片與觀音傳說。", ja: "鉄観音は重い葉と観音伝説が名に込められたと伝わります。" }
      },
      {
        stem: { ko: "군산은침의 '군산'과 '은침'이 가리키는 것은?", en: "In Junshan Yinzhen, what do 'Junshan' and 'Yinzhen' mean?", "zh-CN": "君山银针的“君山”和“银针”指什么?", "zh-TW": "君山銀針的「君山」和「銀針」指什麼?", ja: "君山銀針の「君山」と「銀針」が指すのは?" },
        choices: [
          { ko: "동정호 군산도 산지, 은빛 솜털을 입은 바늘 같은 싹", en: "Junshan Island in Dongting Lake, and silver-downed needle-like buds", "zh-CN": "洞庭湖君山岛产地,披银毫的针形芽头", "zh-TW": "洞庭湖君山島產地,披銀毫的針形芽頭", ja: "洞庭湖の君山島という産地と、銀の産毛をまとった針のような芽" },
          { ko: "군대 산에서 은으로 만든 바늘로 따서", en: "Picked with silver needles on Army Mountain", "zh-CN": "在军山用银针采摘", "zh-TW": "在軍山用銀針採摘", ja: "軍山で銀の針で摘むから" },
          { ko: "은침이라는 품종을 군산에서 개량해서", en: "A cultivar named Yinzhen bred in Junshan", "zh-CN": "在君山育成的银针品种", "zh-TW": "在君山育成的銀針品種", ja: "君山で育成した銀針という品種" },
          { ko: "은색 찻잔에 바늘처럼 가늘게 우려서", en: "Brewed thin as a needle in a silver cup", "zh-CN": "在银杯中泡得细如针", "zh-TW": "在銀杯中泡得細如針", ja: "銀の杯に針のように細く淹れるから" }
        ],
        answer: 0,
        explain: { ko: "군산은침은 산지 군산도와 은빛 싹 모양에서 이름이 왔습니다.", en: "The name comes from Junshan Island and silver needle buds.", "zh-CN": "君山银针得名于产地君山岛与银色芽头。", "zh-TW": "君山銀針得名於產地君山島與銀色芽頭。", ja: "君山銀針は産地の君山島と銀色の芽の形から名が来ました。" }
      },
      {
        stem: { ko: "태평후괴 이름의 '후괴'는 무엇을 뜻할까?", en: "What does 'Houkui' in Taiping Houkui mean?", "zh-CN": "太平猴魁的“猴魁”是什么意思?", "zh-TW": "太平猴魁的「猴魁」是什麼意思?", ja: "太平猴魁の「猴魁」は何を意味するでしょう?" },
        choices: [
          { ko: "원숭이 우두머리라는 뜻으로, 후갱(猴坑) 산지와 얽힌 이름", en: "Monkey chief, tied to the Houkeng (Monkey Pit) origin", "zh-CN": "猴子首领,与猴坑产地相关", "zh-TW": "猴子首領,與猴坑產地相關", ja: "猿の頭領という意で、猴坑という産地と結びつく" },
          { ko: "후추처럼 매운 향이라는 뜻", en: "Pepper-hot aroma", "zh-CN": "胡椒般辛辣的香气", "zh-TW": "胡椒般辛辣的香氣", ja: "胡椒のように辛い香りの意" },
          { ko: "황후가 괴상하게 여겼다는 뜻", en: "The empress found it strange", "zh-CN": "皇后觉得奇怪", "zh-TW": "皇后覺得奇怪", ja: "皇后が奇妙に思った意" },
          { ko: "뒤늦게 수확하는 괴이한 잎이라는 뜻", en: "Strange late-harvested leaves", "zh-CN": "晚采的奇异叶子", "zh-TW": "晚採的奇異葉子", ja: "遅く収穫する奇異な葉の意" }
        ],
        answer: 0,
        explain: { ko: "태평후괴의 후괴는 원숭이 우두머리, 산지 후갱과 연결됩니다.", en: "Houkui means monkey chief, linked to Houkeng origin.", "zh-CN": "猴魁意为猴子首领,与产地猴坑相关。", "zh-TW": "猴魁意為猴子首領,與產地猴坑相關。", ja: "猴魁は猿の頭領で、産地の猴坑と結びつきます。" }
      },
      {
        stem: { ko: "정산소종의 '소종'은 무엇을 가리킬까?", en: "What does 'Souchong' in Lapsang Souchong refer to?", "zh-CN": "正山小种的“小种”指什么?", "zh-TW": "正山小種的「小種」指什麼?", ja: "正山小種の「小種」は何を指すでしょう?" },
        choices: [
          { ko: "작은 잎 품종(소엽종)이라는 뜻으로, 정산 일대 산지와 함께 붙은 이름", en: "Small-leaf cultivar, paired with the Zhengshan origin name", "zh-CN": "小叶种茶树,与正山产地名合称", "zh-TW": "小葉種茶樹,與正山產地名合稱", ja: "小葉種という意で、正山という産地名と合わさった名" },
          { ko: "작은 종을 울리며 수확해서", en: "Harvested while ringing small bells", "zh-CN": "摇着小钟采摘", "zh-TW": "搖著小鐘採摘", ja: "小さな鐘を鳴らしながら収穫するから" },
          { ko: "소나무 종자를 섞어 훈연해서", en: "Smoked with pine seeds mixed in", "zh-CN": "混松子熏制", "zh-TW": "混松子燻製", ja: "松の種を混ぜて燻すから" },
          { ko: "종이처럼 얇은 잎이라는 뜻", en: "Paper-thin leaves", "zh-CN": "纸一样薄的叶子", "zh-TW": "紙一樣薄的葉子", ja: "紙のように薄い葉の意" }
        ],
        answer: 0,
        explain: { ko: "소종은 소엽종을 뜻하며 정산은 산지 이름입니다.", en: "Souchong means small-leaf cultivar; Zhengshan is the origin.", "zh-CN": "小种指小叶种,正山是产地名。", "zh-TW": "小種指小葉種,正山是產地名。", ja: "小種は小葉種の意で、正山は産地名です。" }
      },
      {
        stem: { ko: "한국 녹차 등급 이름 '우전'과 '세작'의 구분 기준은?", en: "How are Korean green tea grades Ujeon and Sejak distinguished?", "zh-CN": "韩国绿茶等级“雨前”与“细雀”的区分是?", "zh-TW": "韓國綠茶等級「雨前」與「細雀」的區分是?", ja: "韓国緑茶の等級「雨前」と「細雀」の区別は?" },
        choices: [
          { ko: "우전은 곡우 전에 딴 첫물, 세작은 그 뒤 여린 잎으로 딴 차를 가리킨다", en: "Ujeon is first picking before Grain Rain; Sejak is tender leaves picked after", "zh-CN": "雨前是谷雨前头采,细雀是其后嫩叶采摘", "zh-TW": "雨前是穀雨前頭採,細雀是其後嫩葉採摘", ja: "雨前は穀雨前の一番摘み、細雀はその後の柔らかい葉" },
          { ko: "우전은 비 오는 날, 세작은 맑은 날 딴 차다", en: "Ujeon picked on rainy days, Sejak on clear days", "zh-CN": "雨前雨天采,细雀晴天采", "zh-TW": "雨前雨天採,細雀晴天採", ja: "雨前は雨の日、細雀は晴れの日に摘む" },
          { ko: "우전은 덖음, 세작은 증제 방식의 이름이다", en: "Ujeon is pan-fired, Sejak steamed", "zh-CN": "雨前是炒青,细雀是蒸青", "zh-TW": "雨前是炒青,細雀是蒸青", ja: "雨前は釜炒り、細雀は蒸しの名" },
          { ko: "우전은 잎차, 세작은 가루차라는 뜻이다", en: "Ujeon is leaf tea, Sejak powdered tea", "zh-CN": "雨前是叶茶,细雀是粉茶", "zh-TW": "雨前是葉茶,細雀是粉茶", ja: "雨前は葉茶、細雀は粉茶の意" }
        ],
        answer: 0,
        explain: { ko: "우전·세작은 수확 시기와 잎의 여림으로 나뉩니다.", en: "Ujeon and Sejak differ by picking time and leaf tenderness.", "zh-CN": "雨前与细雀按采摘时期和嫩度区分。", "zh-TW": "雨前與細雀按採摘時期和嫩度區分。", ja: "雨前と細雀は摘採時期と葉の柔らかさで分かれます。" }
      },
      {
        stem: { ko: "보이차 이름의 유래로 맞는 것은?", en: "Where does the name Pu-erh come from?", "zh-CN": "普洱茶名字的由来是?", "zh-TW": "普洱茶名字的由來是?", ja: "プーアル茶の名の由来は?" },
        choices: [
          { ko: "운남 보이(普洱) 일대에서 거래·집산되던 차라는 지명에서 왔다", en: "The place name Pu'er in Yunnan, where the tea was traded and collected", "zh-CN": "来自云南普洱地名,那里是茶叶集散地", "zh-TW": "來自雲南普洱地名,那裡是茶葉集散地", ja: "雲南の普洱という地名で、茶の集散地だったことから" },
          { ko: "보이차를 만든 사람 이름이다", en: "The name of its inventor", "zh-CN": "发明者的名字", "zh-TW": "發明者的名字", ja: "作った人の名前" },
          { ko: "보리처럼 덖었다는 뜻이다", en: "Roasted like barley", "zh-CN": "像大麦一样炒制之意", "zh-TW": "像大麥一樣炒製之意", ja: "大麦のように炒った意" },
          { ko: "보석처럼 귀하다는 뜻의 옛말이다", en: "An old word meaning precious as a jewel", "zh-CN": "古语中如宝石珍贵之意", "zh-TW": "古語中如寶石珍貴之意", ja: "宝石のように貴いという古語" }
        ],
        answer: 0,
        explain: { ko: "보이차는 운남의 지명 보이에서 이름이 왔습니다.", en: "Pu-erh takes its name from Pu'er in Yunnan.", "zh-CN": "普洱茶得名于云南地名普洱。", "zh-TW": "普洱茶得名於雲南地名普洱。", ja: "プーアル茶は雲南の地名普洱から名が来ました。" }
      },
      {
        stem: { ko: "서호용정의 '용정'이 가리키는 것은?", en: "What does 'Longjing' in West Lake Longjing refer to?", "zh-CN": "西湖龙井的“龙井”指什么?", "zh-TW": "西湖龍井的「龍井」指什麼?", ja: "西湖龍井茶の「龍井」が指すのは?" },
        choices: [
          { ko: "항주 서호 서쪽 용정촌·용정 우물 일대의 지명", en: "The Longjing village and well area west of West Lake, Hangzhou", "zh-CN": "杭州西湖西侧龙井村、龙井一带地名", "zh-TW": "杭州西湖西側龍井村、龍井一帶地名", ja: "杭州西湖の西側、龍井村・龍井の井戸一帯の地名" },
          { ko: "용 모양으로 잎을 말았다는 뜻", en: "Leaves rolled into dragon shapes", "zh-CN": "叶子卷成龙形", "zh-TW": "葉子捲成龍形", ja: "葉を龍の形に巻いた意" },
          { ko: "용의 우물물로만 우려야 한다는 뜻", en: "Must be brewed only with dragon-well water", "zh-CN": "只能用龙井水冲泡", "zh-TW": "只能用龍井水沖泡", ja: "龍の井戸水でしか淹れられない意" },
          { ko: "황제가 용포를 입고 마셨다는 뜻", en: "The emperor drank it in a dragon robe", "zh-CN": "皇帝穿龙袍饮用", "zh-TW": "皇帝穿龍袍飲用", ja: "皇帝が龍袍で飲んだ意" }
        ],
        answer: 0,
        explain: { ko: "용정은 항주 서호 서쪽의 지명입니다.", en: "Longjing is a place name west of West Lake in Hangzhou.", "zh-CN": "龙井是杭州西湖西侧的地名。", "zh-TW": "龍井是杭州西湖西側的地名。", ja: "龍井は杭州西湖の西側の地名です。" }
      }
,
      {
        stem: { ko: "백호은침이라는 이름에서 앞부분과 뒷부분이 각각 가리키는 것은?", en: "In the name Baihao Yinzhen, what do its two parts refer to?", "zh-CN": "白毫银针之名中,前后两部分各指什么?", "zh-TW": "白毫銀針之名中,前後兩部分各指什麼?", ja: "白毫銀針という名の前半と後半はそれぞれ何を指すか?" },
        choices: [
          { ko: "하얀 솜털과 바늘처럼 곧은 싹 모양", en: "White down and a straight needle-like bud", "zh-CN": "白色茸毛与针一样挺直的芽形", "zh-TW": "白色茸毛與針一樣挺直的芽形", ja: "白い産毛と針のようにまっすぐな芽の形" },
          { ko: "흰 꽃과 은으로 만든 바늘", en: "White flowers and a silver needle", "zh-CN": "白花与银针", "zh-TW": "白花與銀針", ja: "白い花と銀の針" },
          { ko: "백차 산지와 은광이 있던 마을", en: "A white-tea region and a silver-mining village", "zh-CN": "白茶产地与银矿村", "zh-TW": "白茶產地與銀礦村", ja: "白茶産地と銀山の村" },
          { ko: "하얀 포장과 침엽수 향", en: "White packaging and conifer scent", "zh-CN": "白色包装与针叶香", "zh-TW": "白色包裝與針葉香", ja: "白い包装と針葉樹の香り" }
        ],
        answer: 0,
        explain: { ko: "백호은침은 솜털 덮인 곧은 단일 싹의 모습을 이름에 담았습니다.", en: "The name describes a downy, straight single bud.", "zh-CN": "此名描绘披毫挺直的单芽。", "zh-TW": "此名描繪披毫挺直的單芽。", ja: "産毛に覆われたまっすぐな単芽の姿を名に込めています。" }
      },
      {
        stem: { ko: "신양모첨이라는 이름의 구성으로 맞는 것은?", en: "How is the name Xinyang Maojian composed?", "zh-CN": "信阳毛尖之名的构成是?", "zh-TW": "信陽毛尖之名的構成是?", ja: "信陽毛尖という名の構成は?" },
        choices: [
          { ko: "산지 이름에 솜털 있는 뾰족한 싹의 모습을 붙였다", en: "A place name plus the look of a downy pointed bud", "zh-CN": "地名加上多毫尖芽的形态", "zh-TW": "地名加上多毫尖芽的形態", ja: "産地名に産毛のある尖った芽の姿を付けた" },
          { ko: "새로운 태양과 고양이 발톱을 뜻한다", en: "It means new sun and cat claw", "zh-CN": "意为新太阳与猫爪", "zh-TW": "意為新太陽與貓爪", ja: "新しい太陽と猫の爪の意" },
          { ko: "제다한 사람의 성과 모자 모양을 뜻한다", en: "A maker's surname and a hat shape", "zh-CN": "制茶人姓氏与帽形", "zh-TW": "製茶人姓氏與帽形", ja: "作り手の姓と帽子の形" },
          { ko: "신선한 양털로 만든 찻잔을 뜻한다", en: "A teacup made of fresh wool", "zh-CN": "新羊毛做的茶杯", "zh-TW": "新羊毛做的茶杯", ja: "新鮮な羊毛の茶碗" }
        ],
        answer: 0,
        explain: { ko: "신양은 산지, 모첨은 솜털과 뾰족한 싹 모양을 가리킵니다.", en: "Xinyang is the place; maojian describes the downy pointed bud.", "zh-CN": "信阳是产地,毛尖指多毫尖芽。", "zh-TW": "信陽是產地,毛尖指多毫尖芽。", ja: "信陽は産地、毛尖は産毛のある尖った芽を指します。" }
      },
      {
        stem: { ko: "몽정감로라는 이름에서 뒤쪽 두 글자가 전하는 인상은?", en: "What impression do the last two characters of Mengding Ganlu convey?", "zh-CN": "蒙顶甘露之名后两字传达什么印象?", "zh-TW": "蒙頂甘露之名後兩字傳達什麼印象?", ja: "蒙頂甘露という名の後ろ二字が伝える印象は?" },
        choices: [
          { ko: "달고 맑은 이슬 같은 맛", en: "A sweet, clear, dew-like taste", "zh-CN": "甘甜清润如露的滋味", "zh-TW": "甘甜清潤如露的滋味", ja: "甘く澄んだ露のような味" },
          { ko: "짠 바닷물 같은 맛", en: "A salty seawater taste", "zh-CN": "咸如海水的滋味", "zh-TW": "鹹如海水的滋味", ja: "塩辛い海水のような味" },
          { ko: "연기처럼 매운 향", en: "A smoky, spicy aroma", "zh-CN": "烟熏辛辣的香气", "zh-TW": "煙燻辛辣的香氣", ja: "煙のように辛い香り" },
          { ko: "돌처럼 단단한 잎", en: "Leaves hard as stone", "zh-CN": "硬如石头的叶子", "zh-TW": "硬如石頭的葉子", ja: "石のように硬い葉" }
        ],
        answer: 0,
        explain: { ko: "몽정은 산 이름, 감로는 달고 맑은 맛의 인상을 담습니다.", en: "Mengding is the mountain; ganlu suggests sweet clarity.", "zh-CN": "蒙顶是山名,甘露喻甘甜清润。", "zh-TW": "蒙頂是山名,甘露喻甘甜清潤。", ja: "蒙頂は山名、甘露は甘く澄んだ味の印象です。" }
      },
      {
        stem: { ko: "황산모봉이라는 이름의 구성으로 맞는 것은?", en: "How is the name Huangshan Maofeng composed?", "zh-CN": "黄山毛峰之名的构成是?", "zh-TW": "黃山毛峰之名的構成是?", ja: "黄山毛峰という名の構成は?" },
        choices: [
          { ko: "산 이름에 솜털 싹과 봉긋한 모양을 붙였다", en: "A mountain name plus downy buds with a peaked shape", "zh-CN": "山名加上多毫芽与峰尖形态", "zh-TW": "山名加上多毫芽與峰尖形態", ja: "山名に産毛の芽と峰のような形を付けた" },
          { ko: "노란 산과 고양이 봉우리를 뜻한다", en: "Yellow mountain and cat peak", "zh-CN": "黄色的山与猫峰", "zh-TW": "黃色的山與貓峰", ja: "黄色い山と猫の峰" },
          { ko: "황제의 산과 털모자를 뜻한다", en: "Emperor's mountain and a fur hat", "zh-CN": "皇帝的山与毛帽", "zh-TW": "皇帝的山與毛帽", ja: "皇帝の山と毛の帽子" },
          { ko: "황금빛 포장과 벌집 모양을 뜻한다", en: "Golden packaging and honeycomb shape", "zh-CN": "金色包装与蜂窝形", "zh-TW": "金色包裝與蜂窩形", ja: "金色の包装と蜂の巣の形" }
        ],
        answer: 0,
        explain: { ko: "황산은 산지, 모봉은 솜털 많은 싹의 봉긋한 모양을 가리킵니다.", en: "Huangshan is the place; maofeng describes downy peaked buds.", "zh-CN": "黄山是产地,毛峰指多毫芽的峰尖形态。", "zh-TW": "黃山是產地,毛峰指多毫芽的峰尖形態。", ja: "黄山は産地、毛峰は産毛多い芽の峰のような形です。" }
      }
    ],
    cat10: [
      {
        stem: { ko: "세차(첫물을 버리는 우림)를 하지 않는 편이 나은 경우는?",
          en: "When is it better NOT to rinse the leaves (discard the first infusion)?",
          "zh-CN": "什么情况下最好不要洗茶(弃去第一泡)?", "zh-TW": "什麼情況下最好不要洗茶(棄去第一泡)?",
          ja: "洗茶（最初の一煎を捨てる）をしない方がよい場合は?" },
        choices: [
          { ko: "향이 섬세한 고급 녹차·백차는 첫 향을 잃을 수 있어 보통 세차하지 않는다",
            en: "Delicate fine green or white teas can lose their first aroma, so they are usually not rinsed",
            "zh-CN": "香气细腻的高级绿茶、白茶会失去头香,通常不洗茶",
            "zh-TW": "香氣細膩的高級綠茶、白茶會失去頭香,通常不洗茶",
            ja: "香りが繊細な高級緑茶・白茶は最初の香りを失うため通常洗茶しない" },
          { ko: "보이 숙차는 세차하면 미생물 발효가 그 자리에서 멈춘다",
            en: "Rinsing ripe pu-erh stops its microbial fermentation on the spot",
            "zh-CN": "熟普洱一洗茶微生物发酵立刻停止", "zh-TW": "熟普洱一洗茶微生物發酵立刻停止",
            ja: "熟プーアルは洗茶すると微生物発酵がその場で止まる" },
          { ko: "우롱차는 세차하면 잎이 펴지지 않아 영영 우러나지 않는다",
            en: "Rinsed oolong leaves never open and cannot brew",
            "zh-CN": "乌龙茶洗后叶子展不开,再也泡不出", "zh-TW": "烏龍茶洗後葉子展不開,再也泡不出",
            ja: "烏龍茶は洗茶すると葉が開かず二度と出ない" },
          { ko: "홍차는 세차하는 순간 산화가 완성돼 쓴맛만 남는다",
            en: "Rinsing black tea completes oxidation, leaving only bitterness",
            "zh-CN": "红茶一洗茶氧化完成,只剩苦味", "zh-TW": "紅茶一洗茶氧化完成,只剩苦味",
            ja: "紅茶は洗茶した瞬間に酸化が完成し苦みだけ残る" }
        ],
        answer: 0,
        explain: { ko: "세차는 보이차·우롱 등에서 잎을 깨우는 용도입니다. 섬세한 녹차·백차는 첫물을 마시는 편이 좋습니다.",
          en: "Rinsing wakes up pu-erh and oolong; delicate green/white teas are better drunk from the first infusion.",
          "zh-CN": "洗茶多用于普洱、乌龙唤醒茶叶;细腻的绿茶白茶宜喝头泡。",
          "zh-TW": "洗茶多用於普洱、烏龍喚醒茶葉;細膩的綠茶白茶宜喝頭泡。",
          ja: "洗茶はプーアルや烏龍を目覚めさせるもの。繊細な緑茶・白茶は一煎目から飲む方がよいです。" }
      },
      {
        stem: { ko: "경도가 높은 물로 차를 우리면 나타날 수 있는 변화는?",
          en: "What can happen when brewing with very hard water?",
          "zh-CN": "用硬度高的水泡茶可能出现什么变化?", "zh-TW": "用硬度高的水泡茶可能出現什麼變化?",
          ja: "硬度の高い水で淹れると起こりうる変化は?" },
        choices: [
          { ko: "미네랄이 향을 둔하게 하고 탕색이 탁해지거나 침전이 생길 수 있다",
            en: "Minerals can dull aroma, cloud the liquor, or form sediment",
            "zh-CN": "矿物质会使香气变钝、茶汤浑浊或产生沉淀",
            "zh-TW": "礦物質會使香氣變鈍、茶湯渾濁或產生沉澱",
            ja: "ミネラルが香りを鈍らせ、水色が濁ったり沈殿が生じたりする" },
          { ko: "칼슘이 카테킨을 모두 분해해 카페인이 사라진다",
            en: "Calcium breaks down all catechins and caffeine disappears",
            "zh-CN": "钙分解全部儿茶素,咖啡因消失", "zh-TW": "鈣分解全部兒茶素,咖啡因消失",
            ja: "カルシウムがカテキンをすべて分解しカフェインが消える" },
          { ko: "물이 알칼리성이 돼 녹차가 홍차로 변한다",
            en: "The water turns alkaline and green tea becomes black tea",
            "zh-CN": "水变碱性,绿茶变成红茶", "zh-TW": "水變鹼性,綠茶變成紅茶",
            ja: "水がアルカリ性になり緑茶が紅茶に変わる" },
          { ko: "미네랄이 잎을 코팅해 몇 번을 우려도 맛이 일정하다",
            en: "Minerals coat leaves so every infusion tastes identical",
            "zh-CN": "矿物质包裹叶子,每泡味道都一样", "zh-TW": "礦物質包裹葉子,每泡味道都一樣",
            ja: "ミネラルが葉を覆い、何煎でも味が一定になる" }
        ],
        answer: 0,
        explain: { ko: "경수는 차 향을 둔하게 하고 탁함·침전의 원인이 됩니다. 연수에 가까운 물이 무난합니다.",
          en: "Hard water dulls aroma and can cloud the liquor; softer water is safer.",
          "zh-CN": "硬水会钝化茶香并导致浑浊沉淀,软水更稳妥。", "zh-TW": "硬水會鈍化茶香並導致渾濁沉澱,軟水更穩妥。",
          ja: "硬水は香りを鈍らせ濁りや沈殿の原因に。軟水寄りが無難です。" }
      },
      {
        stem: { ko: "같은 잎으로 여러 번 우릴 때 시간 조절의 기본은?",
          en: "How should steeping time change across multiple infusions of the same leaves?",
          "zh-CN": "同一茶叶多次冲泡时,时间调节的基本原则是?", "zh-TW": "同一茶葉多次沖泡時,時間調節的基本原則是?",
          ja: "同じ葉で何煎も淹れる時の時間調整の基本は?" },
        choices: [
          { ko: "잎이 열린 두 번째 우림은 짧게, 이후 회차마다 조금씩 길게",
            en: "Shorter for the second infusion once leaves open, then gradually longer each round",
            "zh-CN": "叶子展开后的第二泡短些,之后每泡逐渐延长",
            "zh-TW": "葉子展開後的第二泡短些,之後每泡逐漸延長",
            ja: "葉が開いた二煎目は短く、その後は一煎ごとに少しずつ長く" },
          { ko: "매 회차 물 온도를 10℃씩 낮춰야 한다",
            en: "Lower the water temperature by 10C every round",
            "zh-CN": "每泡水温降低10℃", "zh-TW": "每泡水溫降低10℃",
            ja: "一煎ごとに湯温を10℃ずつ下げる" },
          { ko: "회차가 늘수록 잎을 조금씩 더 넣어야 한다",
            en: "Add a little more leaf each round",
            "zh-CN": "泡数越多越要加茶叶", "zh-TW": "泡數越多越要加茶葉",
            ja: "煎数が増えるほど葉を少しずつ足す" },
          { ko: "첫 우림을 가장 길게 하면 뒤는 모두 같은 시간으로 충분하다",
            en: "Make the first infusion longest; the rest can all be equal",
            "zh-CN": "第一泡最长,后面每泡时间相同即可", "zh-TW": "第一泡最長,後面每泡時間相同即可",
            ja: "一煎目を最長にすれば後はすべて同じ時間でよい" }
        ],
        answer: 0,
        explain: { ko: "열린 잎은 빨리 우러납니다. 두 번째를 짧게 잡고 이후 조금씩 늘리는 것이 기본입니다.",
          en: "Opened leaves extract fast: keep the second infusion short, then lengthen gradually.",
          "zh-CN": "展开的叶子出味快,第二泡宜短,之后逐渐延长。", "zh-TW": "展開的葉子出味快,第二泡宜短,之後逐漸延長。",
          ja: "開いた葉は早く出ます。二煎目を短くし、その後少しずつ延ばすのが基本です。" }
      },
      {
        stem: { ko: "물을 오래 끓이는 것이 차 맛에 불리할 수 있는 이유는?", en: "Why can boiling water too long hurt tea flavor?", "zh-CN": "水久沸为什么可能不利于茶味?", "zh-TW": "水久沸為什麼可能不利於茶味?", ja: "水を長く沸かすことが茶の味に不利な理由は?" },
        choices: [
          { ko: "용존 산소가 줄고 물맛이 답답해져 향이 덜 살아날 수 있다", en: "Dissolved oxygen drops and the water tastes flat, dulling aroma", "zh-CN": "溶解氧减少,水味发闷,香气不易扬起", "zh-TW": "溶解氧減少,水味發悶,香氣不易揚起", ja: "溶存酸素が減り水の味が重くなって香りが立ちにくくなる" },
          { ko: "끓일수록 물이 산성으로 변해 잎이 녹는다", en: "Water turns acidic and melts leaves", "zh-CN": "水变酸性,叶子溶解", "zh-TW": "水變酸性,葉子溶解", ja: "水が酸性になり葉が溶ける" },
          { ko: "미네랄이 모두 증발해 증류수가 된다", en: "All minerals evaporate into distilled water", "zh-CN": "矿物质全部蒸发成蒸馏水", "zh-TW": "礦物質全部蒸發成蒸餾水", ja: "ミネラルがすべて蒸発し蒸留水になる" },
          { ko: "카페인이 물에서 생성된다", en: "Caffeine is created in the water", "zh-CN": "水中生成咖啡因", "zh-TW": "水中生成咖啡因", ja: "水の中でカフェインが生じる" }
        ],
        answer: 0,
        explain: { ko: "과도하게 끓인 물은 용존 산소가 줄어 향이 둔해질 수 있습니다.", en: "Over-boiled water loses dissolved oxygen and can dull aroma.", "zh-CN": "久沸的水溶解氧减少,香气可能变钝。", "zh-TW": "久沸的水溶解氧減少,香氣可能變鈍。", ja: "沸かしすぎた水は溶存酸素が減り香りが鈍ることがあります。" }
      },
      {
        stem: { ko: "다구를 미리 데우는(온기) 주된 목적은?", en: "What is the main purpose of pre-warming teaware?", "zh-CN": "温杯(预热茶具)的主要目的是?", "zh-TW": "溫杯(預熱茶具)的主要目的是?", ja: "茶器を温める主な目的は?" },
        choices: [
          { ko: "차가운 다구가 물 온도를 떨어뜨리는 것을 막아 우림 온도를 지키는 것", en: "Preventing cold vessels from dropping brew temperature", "zh-CN": "防止冷茶具拉低水温,保持冲泡温度", "zh-TW": "防止冷茶具拉低水溫,保持沖泡溫度", ja: "冷たい茶器が湯温を下げるのを防ぎ、淹れる温度を守ること" },
          { ko: "다구의 세균을 완전히 멸균하는 것", en: "Fully sterilizing the ware", "zh-CN": "完全灭菌茶具", "zh-TW": "完全滅菌茶具", ja: "茶器を完全に滅菌すること" },
          { ko: "잎을 다구 안에서 덖기 위해서", en: "Roasting leaves inside the pot", "zh-CN": "在茶具里炒茶叶", "zh-TW": "在茶具裡炒茶葉", ja: "茶器の中で葉を炒るため" },
          { ko: "찻잔 색을 바꾸기 위해서", en: "Changing the cup color", "zh-CN": "改变茶杯颜色", "zh-TW": "改變茶杯顏色", ja: "茶碗の色を変えるため" }
        ],
        answer: 0,
        explain: { ko: "온기는 우림 온도 유지가 주된 목적입니다.", en: "Pre-warming mainly keeps brewing temperature stable.", "zh-CN": "温杯主要是保持冲泡温度。", "zh-TW": "溫杯主要是保持沖泡溫度。", ja: "温めるのは淹れる温度を保つためです。" }
      },
      {
        stem: { ko: "찻잎 양을 부피(숟가락)로 재면 오차가 큰 이유는?", en: "Why is measuring leaf by volume (spoon) error-prone?", "zh-CN": "用体积(勺)量茶叶为什么误差大?", "zh-TW": "用體積(勺)量茶葉為什麼誤差大?", ja: "茶葉を体積（スプーン）で量ると誤差が大きい理由は?" },
        choices: [
          { ko: "잎의 크기와 말린 정도에 따라 같은 부피라도 무게가 크게 다르기 때문", en: "Leaf size and rolling make the same volume weigh very differently", "zh-CN": "叶形大小和卷曲程度不同,同体积重量差异很大", "zh-TW": "葉形大小和捲曲程度不同,同體積重量差異很大", ja: "葉の大きさや巻き方で同じ体積でも重さが大きく違うため" },
          { ko: "숟가락은 금속이라 카페인을 흡수하기 때문", en: "Metal spoons absorb caffeine", "zh-CN": "金属勺吸收咖啡因", "zh-TW": "金屬勺吸收咖啡因", ja: "金属スプーンがカフェインを吸うため" },
          { ko: "부피로 재면 잎이 부서지기 때문", en: "Volume measuring crushes leaves", "zh-CN": "体积量取会压碎叶子", "zh-TW": "體積量取會壓碎葉子", ja: "体積で量ると葉が砕けるため" },
          { ko: "물 온도마다 숟가락 크기가 변하기 때문", en: "Spoon size changes with water temperature", "zh-CN": "勺子大小随水温变化", "zh-TW": "勺子大小隨水溫變化", ja: "湯温でスプーンの大きさが変わるため" }
        ],
        answer: 0,
        explain: { ko: "잎 형태가 다르면 부피 대비 무게가 크게 달라집니다.", en: "Different leaf forms mean very different weight per volume.", "zh-CN": "叶形不同,同体积重量差异很大。", "zh-TW": "葉形不同,同體積重量差異很大。", ja: "葉の形が違えば体積あたりの重さが大きく変わります。" }
      },
      {
        stem: { ko: "찻잎 보관의 다섯 가지 적으로 꼽히는 조합은?", en: "Which set is the five enemies of tea storage?", "zh-CN": "茶叶保存的五大敌人组合是?", "zh-TW": "茶葉保存的五大敵人組合是?", ja: "茶葉保存の五つの敵の組み合わせは?" },
        choices: [
          { ko: "빛·습기·냄새·열·공기(산소)", en: "Light, moisture, odor, heat, air (oxygen)", "zh-CN": "光、潮气、异味、热、空气(氧气)", "zh-TW": "光、潮氣、異味、熱、空氣(氧氣)", ja: "光・湿気・匂い・熱・空気（酸素）" },
          { ko: "소리·진동·압력·자석·전기", en: "Sound, vibration, pressure, magnets, electricity", "zh-CN": "声音、振动、压力、磁铁、电", "zh-TW": "聲音、振動、壓力、磁鐵、電", ja: "音・振動・圧力・磁石・電気" },
          { ko: "설탕·소금·식초·기름·후추", en: "Sugar, salt, vinegar, oil, pepper", "zh-CN": "糖、盐、醋、油、胡椒", "zh-TW": "糖、鹽、醋、油、胡椒", ja: "砂糖・塩・酢・油・胡椒" },
          { ko: "종이·나무·유리·도자기·금속", en: "Paper, wood, glass, porcelain, metal", "zh-CN": "纸、木、玻璃、陶瓷、金属", "zh-TW": "紙、木、玻璃、陶瓷、金屬", ja: "紙・木・ガラス・陶器・金属" }
        ],
        answer: 0,
        explain: { ko: "차 보관의 적은 빛·습기·냄새·열·공기입니다.", en: "Tea storage enemies: light, moisture, odor, heat and air.", "zh-CN": "茶叶保存之敌是光、潮、异味、热与空气。", "zh-TW": "茶葉保存之敵是光、潮、異味、熱與空氣。", ja: "茶保存の敵は光・湿気・匂い・熱・空気です。" }
      },
      {
        stem: { ko: "냉침(찬물 우림)이 뜨거운 우림과 다른 경향은?", en: "How does cold brewing differ from hot brewing?", "zh-CN": "冷泡与热泡的不同倾向是?", "zh-TW": "冷泡與熱泡的不同傾向是?", ja: "水出しが湯淹れと違う傾向は?" },
        choices: [
          { ko: "카페인과 떫은 성분이 천천히·적게 나와 부드럽고 단맛이 도드라지기 쉽다", en: "Caffeine and astringent compounds extract slowly and less, giving soft sweetness", "zh-CN": "咖啡因和涩味成分缓慢少量析出,口感柔和甘甜", "zh-TW": "咖啡因和澀味成分緩慢少量析出,口感柔和甘甜", ja: "カフェインや渋み成分がゆっくり少なく出て、柔らかく甘みが際立ちやすい" },
          { ko: "카페인이 두 배로 나와 각성 효과가 강해진다", en: "Caffeine doubles for stronger stimulation", "zh-CN": "咖啡因翻倍,提神更强", "zh-TW": "咖啡因翻倍,提神更強", ja: "カフェインが倍になり覚醒効果が強い" },
          { ko: "잎이 발효돼 알코올이 생긴다", en: "Leaves ferment and produce alcohol", "zh-CN": "叶子发酵产生酒精", "zh-TW": "葉子發酵產生酒精", ja: "葉が発酵してアルコールが生じる" },
          { ko: "향이 전혀 나지 않아 물과 같다", en: "No aroma at all, like plain water", "zh-CN": "完全无香,如白水", "zh-TW": "完全無香,如白水", ja: "香りが全くなく水と同じ" }
        ],
        answer: 0,
        explain: { ko: "냉침은 추출이 느려 부드러운 맛이 나기 쉽습니다.", en: "Cold brewing extracts slowly, favoring soft sweetness.", "zh-CN": "冷泡萃取缓慢,易得柔和甘甜。", "zh-TW": "冷泡萃取緩慢,易得柔和甘甜。", ja: "水出しは抽出が遅く柔らかい味になりやすいです。" }
      },
      {
        stem: { ko: "첫물을 버리면 카페인을 크게 줄일 수 있다는 말에 대한 설명으로 맞는 것은?", en: "What is true about discarding the first infusion to cut caffeine?", "zh-CN": "关于弃头泡能大幅减少咖啡因的说法,正确的是?", "zh-TW": "關於棄頭泡能大幅減少咖啡因的說法,正確的是?", ja: "一煎目を捨てるとカフェインを大きく減らせるという話について正しいのは?" },
        choices: [
          { ko: "카페인은 여러 우림에 걸쳐 나오므로 첫물만 버려서는 제거 효과가 제한적이다", en: "Caffeine extracts across infusions, so discarding only the first has limited effect", "zh-CN": "咖啡因在多泡中持续析出,只弃头泡效果有限", "zh-TW": "咖啡因在多泡中持續析出,只棄頭泡效果有限", ja: "カフェインは複数煎にわたり出るため、一煎目だけでは効果が限られる" },
          { ko: "첫물에 카페인의 95%가 들어 있어 거의 다 제거된다", en: "95% of caffeine is in the first infusion", "zh-CN": "头泡含95%咖啡因,几乎全除", "zh-TW": "頭泡含95%咖啡因,幾乎全除", ja: "一煎目に95%が含まれほぼ除ける" },
          { ko: "세차하면 카페인이 잎으로 다시 흡수된다", en: "Rinsing makes caffeine reabsorb into leaves", "zh-CN": "洗茶使咖啡因重新被叶吸收", "zh-TW": "洗茶使咖啡因重新被葉吸收", ja: "洗茶でカフェインが葉に再吸収される" },
          { ko: "찬물로 세차하면 카페인이 완전히 사라진다", en: "Cold rinsing removes caffeine completely", "zh-CN": "冷水洗茶可完全去除咖啡因", "zh-TW": "冷水洗茶可完全去除咖啡因", ja: "冷水で洗えば完全になくなる" }
        ],
        answer: 0,
        explain: { ko: "카페인은 반복 우림에도 계속 나오므로 세차만으로 크게 줄이기 어렵습니다.", en: "Caffeine keeps extracting over infusions; one rinse removes little.", "zh-CN": "咖啡因持续析出,只洗一次难以大幅减少。", "zh-TW": "咖啡因持續析出,只洗一次難以大幅減少。", ja: "カフェインは煎を重ねても出続けるため洗茶だけでは大きく減らせません。" }
      },
      {
        stem: { ko: "뜨거운 물을 식혀 원하는 온도로 맞추는 실용적인 방법은?", en: "What is a practical way to cool hot water to target temperature?", "zh-CN": "把热水降到目标温度的实用方法是?", "zh-TW": "把熱水降到目標溫度的實用方法是?", ja: "湯を冷まして狙いの温度にする実用的な方法は?" },
        choices: [
          { ko: "숙우(식힘 그릇)나 다른 그릇에 옮겨 부으며 온도를 낮춘다", en: "Pour it into a cooling bowl (sukwoo) or another vessel to drop temperature", "zh-CN": "倒入公道杯等器皿中降温", "zh-TW": "倒入公道杯等器皿中降溫", ja: "湯冷ましや別の器に移し替えて温度を下げる" },
          { ko: "얼음을 잎 위에 직접 올려 녹인다", en: "Put ice directly on leaves", "zh-CN": "把冰直接放在茶叶上", "zh-TW": "把冰直接放在茶葉上", ja: "氷を直接葉の上に置く" },
          { ko: "물을 냉동실에 넣어 급속 냉각한다", en: "Freeze the water rapidly", "zh-CN": "把水放冰箱速冻", "zh-TW": "把水放冰箱速凍", ja: "水を冷凍庫で急冷する" },
          { ko: "소금을 넣어 끓는점을 낮춘다", en: "Add salt to lower boiling point", "zh-CN": "加盐降低沸点", "zh-TW": "加鹽降低沸點", ja: "塩を入れて沸点を下げる" }
        ],
        answer: 0,
        explain: { ko: "숙우에 옮겨 붓는 것이 온도를 낮추는 전통적인 방법입니다.", en: "Pouring into a cooling vessel is the traditional way to drop temperature.", "zh-CN": "倒入凉水器皿是传统的降温方法。", "zh-TW": "倒入涼水器皿是傳統的降溫方法。", ja: "湯冷ましに移すのが伝統的な下げ方です。" }
      },
      {
        stem: { ko: "잎을 다 우렸는지 판단하는 신호로 맞는 것은?", en: "What signals leaves are spent?", "zh-CN": "判断茶叶已泡尽的信号是?", "zh-TW": "判斷茶葉已泡盡的信號是?", ja: "葉を淹れ切ったと判断する合図は?" },
        choices: [
          { ko: "향과 맛이 크게 옅어지고 잎이 완전히 펴져 더 나올 것이 적어진다", en: "Aroma and taste fade greatly and leaves are fully opened with little left", "zh-CN": "香气滋味大减,叶子完全展开,所剩无几", "zh-TW": "香氣滋味大減,葉子完全展開,所剩無幾", ja: "香りと味が大きく薄くなり、葉が完全に開いて出るものが少なくなる" },
          { ko: "잎이 다시 말려 처음 모양으로 돌아간다", en: "Leaves roll back to original shape", "zh-CN": "叶子重新卷回原形", "zh-TW": "葉子重新捲回原形", ja: "葉が再び巻いて元の形に戻る" },
          { ko: "탕색이 검게 변하면 그때부터 진해진다", en: "Liquor turns black and then gets stronger", "zh-CN": "茶汤变黑后才变浓", "zh-TW": "茶湯變黑後才變濃", ja: "水色が黒くなってから濃くなる" },
          { ko: "거품이 생기면 우림이 시작된다는 신호다", en: "Foam means brewing is starting", "zh-CN": "起泡沫表示开始冲泡", "zh-TW": "起泡沫表示開始沖泡", ja: "泡が出ると淹れ始めの合図" }
        ],
        answer: 0,
        explain: { ko: "향미가 옅어지고 잎이 다 펴지면 우림이 끝난 신호입니다.", en: "Faded flavor and fully opened leaves signal the end.", "zh-CN": "滋味变淡、叶子全展是泡尽的信号。", "zh-TW": "滋味變淡、葉子全展是泡盡的信號。", ja: "風味が薄くなり葉が開き切れば終わりの合図です。" }
      },
      {
        stem: { ko: "작은 찻잔에 조금씩 나눠 마시는 방식이 향을 즐기기에 유리한 이유는?", en: "Why does sipping from small cups help enjoy aroma?", "zh-CN": "用小杯分饮为什么有利于品香?", "zh-TW": "用小杯分飲為什麼有利於品香?", ja: "小さな茶杯に分けて飲む方式が香りを楽しむのに有利な理由は?" },
        choices: [
          { ko: "온도가 빨리 식지 않으면서 향을 코 가까이에서 맡을 수 있고 회차별 변화를 비교하기 쉽다", en: "Tea stays warm, aroma is close to the nose, and infusions are easy to compare", "zh-CN": "温度不易降,香气近鼻,且便于比较每泡变化", "zh-TW": "溫度不易降,香氣近鼻,且便於比較每泡變化", ja: "温度が下がりにくく香りを鼻の近くで感じられ、煎ごとの変化を比べやすい" },
          { ko: "잔이 작으면 카페인이 줄어든다", en: "Small cups reduce caffeine", "zh-CN": "小杯减少咖啡因", "zh-TW": "小杯減少咖啡因", ja: "小さい杯はカフェインを減らす" },
          { ko: "작은 잔에서는 잎이 계속 발효된다", en: "Leaves keep fermenting in small cups", "zh-CN": "小杯中叶子持续发酵", "zh-TW": "小杯中葉子持續發酵", ja: "小さい杯では葉が発酵し続ける" },
          { ko: "큰 잔은 법으로 금지돼 있다", en: "Large cups are legally banned", "zh-CN": "大杯被法律禁止", "zh-TW": "大杯被法律禁止", ja: "大きな杯は法律で禁止" }
        ],
        answer: 0,
        explain: { ko: "작은 잔은 향 감상과 회차 비교에 유리합니다.", en: "Small cups aid aroma appreciation and comparing infusions.", "zh-CN": "小杯利于品香和比较各泡。", "zh-TW": "小杯利於品香和比較各泡。", ja: "小さい杯は香りの鑑賞と比較に有利です。" }
      },
      {
        stem: { ko: "홍차와 흑차의 '발효'가 다른 점은?",
          en: "How does 'fermentation' differ between black tea and dark tea?",
          "zh-CN": "红茶与黑茶的\u201c发酵\u201d有何不同?", "zh-TW": "紅茶與黑茶的\u201c發酵\u201d有何不同?",
          ja: "紅茶と黒茶の「発酵」の違いは?" },
        choices: [
          { ko: "홍차는 잎 자체 효소에 의한 산화, 흑차는 미생물이 관여하는 후발효가 핵심이다",
            en: "Black tea is enzymatic oxidation in the leaf; dark tea centers on microbial post-fermentation",
            "zh-CN": "红茶是叶内酶促氧化,黑茶核心是微生物参与的后发酵",
            "zh-TW": "紅茶是葉內酶促氧化,黑茶核心是微生物參與的後發酵",
            ja: "紅茶は葉自体の酵素による酸化、黒茶は微生物が関わる後発酵が核心" },
          { ko: "홍차는 미생물 발효, 흑차는 효소 산화만으로 만든다",
            en: "Black tea is microbial; dark tea is only enzymatic oxidation",
            "zh-CN": "红茶靠微生物,黑茶只靠酶促氧化", "zh-TW": "紅茶靠微生物,黑茶只靠酶促氧化",
            ja: "紅茶は微生物発酵、黒茶は酵素酸化のみで作る" },
          { ko: "둘 다 효모를 넣어 술처럼 발효시킨다",
            en: "Both add yeast and ferment like alcohol",
            "zh-CN": "两者都加酵母像酿酒一样发酵", "zh-TW": "兩者都加酵母像釀酒一樣發酵",
            ja: "どちらも酵母を入れ酒のように発酵させる" },
          { ko: "차이는 이름뿐이고 공정은 완전히 같다",
            en: "Only the names differ; the process is identical",
            "zh-CN": "只是名字不同,工艺完全相同", "zh-TW": "只是名字不同,工藝完全相同",
            ja: "名前が違うだけで工程は完全に同じ" }
        ],
        answer: 0,
        explain: { ko: "홍차의 '완전발효'는 실은 효소 산화입니다. 흑차는 미생물 후발효가 차를 바꿉니다.",
          en: "Black tea 'full fermentation' is really enzymatic oxidation; dark tea is changed by microbes.",
          "zh-CN": "红茶的\u201c全发酵\u201d实为酶促氧化,黑茶由微生物后发酵改变。",
          "zh-TW": "紅茶的\u201c全發酵\u201d實為酶促氧化,黑茶由微生物後發酵改變。",
          ja: "紅茶の「完全発酵」は実は酵素酸化。黒茶は微生物の後発酵が茶を変えます。" }
      },
      {
        stem: { ko: "황차를 녹차와 가르는 핵심 공정은?",
          en: "Which key step separates yellow tea from green tea?",
          "zh-CN": "把黄茶与绿茶分开的核心工序是?", "zh-TW": "把黃茶與綠茶分開的核心工序是?",
          ja: "黄茶を緑茶と分ける核心の工程は?" },
        choices: [
          { ko: "살청 뒤 따뜻하고 습한 상태로 쌓아 두는 민황으로 떫음을 누그러뜨린다",
            en: "Menhuang: piling warm and damp after fixing to soften astringency",
            "zh-CN": "杀青后趁热潮湿堆积闷黄,柔和涩味", "zh-TW": "殺青後趁熱潮濕堆積悶黃,柔和澀味",
            ja: "殺青後、温かく湿った状態で積む悶黄で渋みを和らげる" },
          { ko: "잎을 완전히 산화시켜 탕색을 붉게 만든다",
            en: "Fully oxidizing leaves to redden the liquor",
            "zh-CN": "让叶子完全氧化使茶汤变红", "zh-TW": "讓葉子完全氧化使茶湯變紅",
            ja: "葉を完全に酸化させ水色を赤くする" },
          { ko: "소나무 연기로 훈연해 향을 입힌다",
            en: "Smoking over pine to scent the leaves",
            "zh-CN": "用松烟熏香", "zh-TW": "用松煙燻香",
            ja: "松の煙で燻して香りを付ける" },
          { ko: "미생물 발효를 몇 년간 이어 간다",
            en: "Continuing microbial fermentation for years",
            "zh-CN": "让微生物发酵持续数年", "zh-TW": "讓微生物發酵持續數年",
            ja: "微生物発酵を何年も続ける" }
        ],
        answer: 0,
        explain: { ko: "민황(闷黄)은 황차만의 공정으로, 엽록소가 변하며 황색 탕과 부드러운 맛이 됩니다.",
          en: "Menhuang is unique to yellow tea, turning liquor yellow and taste mellow.",
          "zh-CN": "闷黄是黄茶独有工序,使茶汤黄、滋味柔和。", "zh-TW": "悶黃是黃茶獨有工序,使茶湯黃、滋味柔和。",
          ja: "悶黄は黄茶だけの工程で、水色が黄に、味がまろやかになります。" }
      },
      {
        stem: { ko: "차광 재배한 잎(말차·옥로 등)의 성분 변화로 맞는 것은?",
          en: "What changes in shade-grown leaves (matcha, gyokuro)?",
          "zh-CN": "遮阴栽培的茶叶(抹茶、玉露等)成分变化哪项正确?", "zh-TW": "遮陰栽培的茶葉(抹茶、玉露等)成分變化哪項正確?",
          ja: "遮光栽培の葉（抹茶・玉露など）の成分変化として正しいのは?" },
        choices: [
          { ko: "빛을 줄이면 아미노산(테아닌)이 늘고 카테킨의 떫음이 상대적으로 부드러워진다",
            en: "Less light raises amino acids (theanine) and softens catechin astringency relatively",
            "zh-CN": "减少光照使氨基酸(茶氨酸)增加,儿茶素涩味相对柔和",
            "zh-TW": "減少光照使氨基酸(茶氨酸)增加,兒茶素澀味相對柔和",
            ja: "光を減らすとアミノ酸（テアニン）が増え、カテキンの渋みが相対的に柔らかくなる" },
          { ko: "차광하면 카페인이 완전히 사라진다",
            en: "Shading removes caffeine completely",
            "zh-CN": "遮阴后咖啡因完全消失", "zh-TW": "遮陰後咖啡因完全消失",
            ja: "遮光するとカフェインが完全になくなる" },
          { ko: "엽록소가 줄어 잎이 누렇게 변한다",
            en: "Chlorophyll drops and leaves turn yellow",
            "zh-CN": "叶绿素减少,叶子变黄", "zh-TW": "葉綠素減少,葉子變黃",
            ja: "葉緑素が減り葉が黄ばむ" },
          { ko: "당분이 발효돼 알코올이 생긴다",
            en: "Sugars ferment and produce alcohol",
            "zh-CN": "糖分发酵产生酒精", "zh-TW": "糖分發酵產生酒精",
            ja: "糖分が発酵してアルコールが生じる" }
        ],
        answer: 0,
        explain: { ko: "차광은 테아닌을 지키고 엽록소를 늘려 진한 녹색과 감칠맛을 만듭니다. 카페인은 오히려 많은 편입니다.",
          en: "Shading preserves theanine and boosts chlorophyll; caffeine tends to be high, not gone.",
          "zh-CN": "遮阴保留茶氨酸、增加叶绿素,咖啡因反而偏高。", "zh-TW": "遮陰保留茶氨酸、增加葉綠素,咖啡因反而偏高。",
          ja: "遮光はテアニンを守り葉緑素を増やします。カフェインはむしろ多めです。" }
      },
      {
        stem: { ko: "여섯 차류(녹·백·황·청·홍·흑)를 가르는 주된 기준은?", en: "What mainly separates the six tea categories (green, white, yellow, oolong, black, dark)?", "zh-CN": "六大茶类(绿、白、黄、青、红、黑)的主要划分标准是?", "zh-TW": "六大茶類(綠、白、黃、青、紅、黑)的主要劃分標準是?", ja: "六大茶類（緑・白・黄・青・紅・黒）を分ける主な基準は?" },
        choices: [
          { ko: "제다 과정에서의 산화·발효 정도와 방식", en: "Degree and method of oxidation/fermentation in processing", "zh-CN": "制茶中的氧化、发酵程度与方式", "zh-TW": "製茶中的氧化、發酵程度與方式", ja: "製茶における酸化・発酵の程度と方式" },
          { ko: "잎의 크기 순서", en: "Leaf size order", "zh-CN": "叶大小顺序", "zh-TW": "葉大小順序", ja: "葉の大きさの順" },
          { ko: "가격대 순서", en: "Price order", "zh-CN": "价格顺序", "zh-TW": "價格順序", ja: "価格の順" },
          { ko: "수확 계절 순서", en: "Harvest season order", "zh-CN": "采摘季节顺序", "zh-TW": "採摘季節順序", ja: "収穫季節の順" }
        ],
        answer: 0,
        explain: { ko: "차류 분류의 핵심은 제다와 산화·발효 방식입니다.", en: "Tea categories hinge on processing and oxidation/fermentation.", "zh-CN": "茶类划分核心是工艺与氧化发酵方式。", "zh-TW": "茶類劃分核心是工藝與氧化發酵方式。", ja: "茶類分類の核心は製茶と酸化・発酵の方式です。" }
      },
      {
        stem: { ko: "백차 제다의 핵심으로 맞는 것은?", en: "What is the core of white tea processing?", "zh-CN": "白茶制茶的核心是?", "zh-TW": "白茶製茶的核心是?", ja: "白茶製茶の核心は?" },
        choices: [
          { ko: "위조와 건조가 중심이며 살청·유념을 거의 하지 않는다", en: "Withering and drying, with almost no fixing or rolling", "zh-CN": "以萎凋和干燥为主,几乎不杀青不揉捻", "zh-TW": "以萎凋和乾燥為主,幾乎不殺青不揉捻", ja: "萎凋と乾燥が中心で、殺青・揉捻をほぼしない" },
          { ko: "강하게 덖어 효소를 죽이는 것이 핵심이다", en: "Heavy pan-firing to kill enzymes", "zh-CN": "高温炒制杀酶是核心", "zh-TW": "高溫炒製殺酶是核心", ja: "強く炒って酵素を止めるのが核心" },
          { ko: "완전히 산화시킨 뒤 훈연한다", en: "Full oxidation then smoking", "zh-CN": "完全氧化后熏制", "zh-TW": "完全氧化後燻製", ja: "完全に酸化させて燻す" },
          { ko: "미생물 발효를 몇 년 이어 간다", en: "Years of microbial fermentation", "zh-CN": "微生物发酵数年", "zh-TW": "微生物發酵數年", ja: "微生物発酵を何年も続ける" }
        ],
        answer: 0,
        explain: { ko: "백차는 위조·건조 중심의 최소 가공 차입니다.", en: "White tea is minimally processed: wither and dry.", "zh-CN": "白茶是萎凋干燥为主的最小加工茶。", "zh-TW": "白茶是萎凋乾燥為主的最小加工茶。", ja: "白茶は萎凋・乾燥中心の最小加工の茶です。" }
      },
      {
        stem: { ko: "우롱차(청차)의 산화 정도에 대한 설명으로 맞는 것은?", en: "What is true about oolong oxidation?", "zh-CN": "关于乌龙茶氧化程度的说法正确的是?", "zh-TW": "關於烏龍茶氧化程度的說法正確的是?", ja: "烏龍茶の酸化程度について正しいのは?" },
        choices: [
          { ko: "녹차와 홍차 사이 부분 산화로, 품종·산지마다 범위가 넓다", en: "Partial oxidation between green and black, with a wide range by cultivar and origin", "zh-CN": "介于绿茶与红茶之间的部分氧化,范围很宽", "zh-TW": "介於綠茶與紅茶之間的部分氧化,範圍很寬", ja: "緑茶と紅茶の間の部分酸化で、品種・産地ごとに範囲が広い" },
          { ko: "항상 정확히 50% 산화시킨다", en: "Always exactly 50% oxidized", "zh-CN": "总是恰好50%氧化", "zh-TW": "總是恰好50%氧化", ja: "常にちょうど50%酸化させる" },
          { ko: "전혀 산화시키지 않는다", en: "No oxidation at all", "zh-CN": "完全不氧化", "zh-TW": "完全不氧化", ja: "全く酸化させない" },
          { ko: "홍차보다 더 산화시킨다", en: "More oxidized than black tea", "zh-CN": "比红茶氧化更重", "zh-TW": "比紅茶氧化更重", ja: "紅茶より酸化させる" }
        ],
        answer: 0,
        explain: { ko: "우롱은 부분 산화의 범위가 매우 넓은 차류입니다.", en: "Oolong spans a very wide partial-oxidation range.", "zh-CN": "乌龙是部分氧化范围很宽的茶类。", "zh-TW": "烏龍是部分氧化範圍很寬的茶類。", ja: "烏龍は部分酸化の範囲が非常に広い茶類です。" }
      },
      {
        stem: { ko: "보이 생차와 숙차의 차이로 맞는 것은?", en: "How do raw (sheng) and ripe (shou) pu-erh differ?", "zh-CN": "普洱生茶与熟茶的区别是?", "zh-TW": "普洱生茶與熟茶的區別是?", ja: "プーアル生茶と熟茶の違いは?" },
        choices: [
          { ko: "생차는 천천히 후발효되며 익고, 숙차는 악퇴 공정으로 빠르게 발효시킨다", en: "Sheng post-ferments slowly; shou is fast-fermented by wet-piling", "zh-CN": "生茶缓慢后发酵,熟茶以渥堆快速发酵", "zh-TW": "生茶緩慢後發酵,熟茶以渥堆快速發酵", ja: "生茶はゆっくり後発酵し、熟茶は渥堆で速く発酵させる" },
          { ko: "생차는 익힌 잎, 숙차는 생잎으로 만든다", en: "Sheng uses cooked leaves, shou raw leaves", "zh-CN": "生茶用熟叶,熟茶用生叶", "zh-TW": "生茶用熟葉,熟茶用生葉", ja: "生茶は加熱した葉、熟茶は生葉で作る" },
          { ko: "숙차는 녹차, 생차는 홍차의 다른 이름이다", en: "Shou is green tea, sheng is black tea", "zh-CN": "熟茶是绿茶,生茶是红茶", "zh-TW": "熟茶是綠茶,生茶是紅茶", ja: "熟茶は緑茶、生茶は紅茶の別名" },
          { ko: "둘의 차이는 포장 색뿐이다", en: "Only packaging color differs", "zh-CN": "只是包装颜色不同", "zh-TW": "只是包裝顏色不同", ja: "包装の色だけ違う" }
        ],
        answer: 0,
        explain: { ko: "숙차는 1970년대 악퇴 공정으로 빠르게 익힌 차입니다.", en: "Shou pu-erh is fast-fermented by wet-piling, a 1970s method.", "zh-CN": "熟茶是1970年代渥堆工艺快速发酵的茶。", "zh-TW": "熟茶是1970年代渥堆工藝快速發酵的茶。", ja: "熟茶は1970年代の渥堆で速く熟成させた茶です。" }
      },
      {
        stem: { ko: "말차와 일반 가루녹차의 차이로 맞는 것은?", en: "How does matcha differ from ordinary powdered green tea?", "zh-CN": "抹茶与普通绿茶粉的区别是?", "zh-TW": "抹茶與普通綠茶粉的區別是?", ja: "抹茶と一般の粉末緑茶の違いは?" },
        choices: [
          { ko: "말차는 차광 재배한 잎의 잎맥·줄기를 제거해 맷돌 등으로 곱게 간 것이다", en: "Matcha is shade-grown leaf, deveined and destemmed, finely stone-ground", "zh-CN": "抹茶是遮阴栽培、去梗去脉后精细研磨的茶", "zh-TW": "抹茶是遮陰栽培、去梗去脈後精細研磨的茶", ja: "抹茶は遮光栽培の葉の葉脈・茎を除き、石臼などで細かく挽いたもの" },
          { ko: "말차는 홍차를 갈아 만든다", en: "Matcha is ground black tea", "zh-CN": "抹茶是红茶磨成的", "zh-TW": "抹茶是紅茶磨成的", ja: "抹茶は紅茶を挽いて作る" },
          { ko: "가루녹차는 항상 말차보다 비싸다", en: "Powdered green tea is always pricier than matcha", "zh-CN": "绿茶粉总是比抹茶贵", "zh-TW": "綠茶粉總是比抹茶貴", ja: "粉末緑茶は常に抹茶より高い" },
          { ko: "말차에는 찻잎이 들어가지 않는다", en: "Matcha contains no tea leaf", "zh-CN": "抹茶不含茶叶", "zh-TW": "抹茶不含茶葉", ja: "抹茶には茶葉が入っていない" }
        ],
        answer: 0,
        explain: { ko: "말차는 차광 재배와 정밀한 분쇄가 핵심입니다.", en: "Matcha hinges on shading and fine grinding.", "zh-CN": "抹茶核心是遮阴栽培与精细研磨。", "zh-TW": "抹茶核心是遮陰栽培與精細研磨。", ja: "抹茶は遮光栽培と精密な粉砕が核心です。" }
      },
      {
        stem: { ko: "홍차 등급 표기 OP와 BOP의 차이로 맞는 것은?", en: "What do black tea grades OP and BOP indicate?", "zh-CN": "红茶等级OP与BOP的区别是?", "zh-TW": "紅茶等級OP與BOP的區別是?", ja: "紅茶等級OPとBOPの違いは?" },
        choices: [
          { ko: "OP는 길게 말린 온전한 잎, BOP는 잘게 부서진 잎 등급을 가리킨다", en: "OP is whole long-rolled leaf; BOP is broken leaf grade", "zh-CN": "OP是完整长条叶,BOP是碎叶等级", "zh-TW": "OP是完整長條葉,BOP是碎葉等級", ja: "OPは長く巻いた完全な葉、BOPは細かく砕けた葉の等級" },
          { ko: "OP는 유기농, BOP는 일반 재배라는 뜻이다", en: "OP organic, BOP conventional", "zh-CN": "OP有机,BOP普通栽培", "zh-TW": "OP有機,BOP普通栽培", ja: "OPは有機、BOPは通常栽培の意" },
          { ko: "OP는 봄, BOP는 가을 수확이라는 뜻이다", en: "OP spring harvest, BOP autumn", "zh-CN": "OP春摘,BOP秋摘", "zh-TW": "OP春摘,BOP秋摘", ja: "OPは春、BOPは秋収穫の意" },
          { ko: "OP는 카페인 있음, BOP는 없음이라는 뜻이다", en: "OP caffeinated, BOP decaf", "zh-CN": "OP含咖啡因,BOP不含", "zh-TW": "OP含咖啡因,BOP不含", ja: "OPはカフェイン有り、BOPは無しの意" }
        ],
        answer: 0,
        explain: { ko: "OP/BOP는 잎의 크기와 형태를 나타내는 등급 표기입니다.", en: "OP/BOP denote leaf size and form grades.", "zh-CN": "OP/BOP表示叶大小形态的等级。", "zh-TW": "OP/BOP表示葉大小形態的等級。", ja: "OP/BOPは葉の大きさと形の等級表示です。" }
      },
      {
        stem: { ko: "'녹차는 홍차보다 카페인이 적다'는 일반론에 대한 설명으로 맞는 것은?", en: "What is true about the claim 'green tea has less caffeine than black tea'?", "zh-CN": "关于“绿茶咖啡因比红茶少”的说法正确的是?", "zh-TW": "關於「綠茶咖啡因比紅茶少」的說法正確的是?", ja: "「緑茶は紅茶よりカフェインが少ない」という一般論について正しいのは?" },
        choices: [
          { ko: "잎 양·수확 시기·우림 방식에 따라 달라져 차류만으로 단정할 수 없다", en: "It depends on leaf amount, harvest and brewing; category alone does not decide", "zh-CN": "取决于投茶量、采摘时期和冲泡方式,不能只看茶类", "zh-TW": "取決於投茶量、採摘時期和沖泡方式,不能只看茶類", ja: "葉の量・収穫時期・淹れ方で変わり、茶類だけでは断定できない" },
          { ko: "언제나 녹차가 홍차의 절반 이하이다", en: "Green is always under half of black", "zh-CN": "绿茶总是红茶一半以下", "zh-TW": "綠茶總是紅茶一半以下", ja: "緑茶は常に紅茶の半分以下" },
          { ko: "홍차는 산화 과정에서 카페인이 두 배가 된다", en: "Oxidation doubles caffeine in black tea", "zh-CN": "氧化使红茶咖啡因翻倍", "zh-TW": "氧化使紅茶咖啡因翻倍", ja: "酸化で紅茶のカフェインが倍になる" },
          { ko: "녹차에는 원래 카페인이 없다", en: "Green tea naturally has no caffeine", "zh-CN": "绿茶本来没有咖啡因", "zh-TW": "綠茶本來沒有咖啡因", ja: "緑茶には元々カフェインがない" }
        ],
        answer: 0,
        explain: { ko: "카페인은 차류보다 잎과 우림 조건의 영향을 크게 받습니다.", en: "Caffeine depends more on leaf and brewing than category.", "zh-CN": "咖啡因受茶叶与冲泡条件影响大于茶类。", "zh-TW": "咖啡因受茶葉與沖泡條件影響大於茶類。", ja: "カフェインは茶類より葉と淹れる条件の影響が大きいです。" }
      },
      {
        stem: { ko: "차나무 학명과 변종의 설명으로 맞는 것은?", en: "What is correct about the tea plant's scientific name and varieties?", "zh-CN": "关于茶树学名与变种的说法正确的是?", "zh-TW": "關於茶樹學名與變種的說法正確的是?", ja: "茶の木の学名と変種について正しいのは?" },
        choices: [
          { ko: "Camellia sinensis이며, 소엽종과 대엽종(아삼종) 등이 대표 변종이다", en: "Camellia sinensis, with small-leaf and Assam (large-leaf) varieties", "zh-CN": "Camellia sinensis,代表变种有小叶种与阿萨姆大叶种", "zh-TW": "Camellia sinensis,代表變種有小葉種與阿薩姆大葉種", ja: "Camellia sinensisで、小葉種とアッサム大葉種などが代表変種" },
          { ko: "학명은 Thea japonica 하나로 통일돼 있다", en: "The name is unified as Thea japonica", "zh-CN": "学名统一为Thea japonica", "zh-TW": "學名統一為Thea japonica", ja: "学名はThea japonicaに統一" },
          { ko: "차나무는 커피나무와 같은 종이다", en: "Tea and coffee are the same species", "zh-CN": "茶树与咖啡树同种", "zh-TW": "茶樹與咖啡樹同種", ja: "茶とコーヒーは同じ種" },
          { ko: "대엽종은 허브 식물이라 차가 아니다", en: "Large-leaf type is an herb, not tea", "zh-CN": "大叶种是草本植物,不是茶", "zh-TW": "大葉種是草本植物,不是茶", ja: "大葉種はハーブで茶ではない" }
        ],
        answer: 0,
        explain: { ko: "차나무는 Camellia sinensis, 대표 변종으로 소엽종·아삼종이 있습니다.", en: "Tea is Camellia sinensis with small-leaf and Assam varieties.", "zh-CN": "茶树是Camellia sinensis,有小叶种与阿萨姆种等变种。", "zh-TW": "茶樹是Camellia sinensis,有小葉種與阿薩姆種等變種。", ja: "茶はCamellia sinensisで小葉種・アッサム種などの変種があります。" }
      },
      {
        stem: { ko: "명전차(明前茶)가 귀하게 여겨지는 이유는?", en: "Why is Mingqian (pre-Qingming) tea prized?", "zh-CN": "明前茶为什么珍贵?", "zh-TW": "明前茶為什麼珍貴?", ja: "明前茶が珍重される理由は?" },
        choices: [
          { ko: "청명 전에 딴 여린 첫물이라 양이 적고 향미가 섬세하기 때문", en: "Tender first pickings before Qingming are scarce and delicate", "zh-CN": "清明前采的嫩芽量少味细腻", "zh-TW": "清明前採的嫩芽量少味細膩", ja: "清明前に摘む柔らかい一番茶で量が少なく風味が繊細だから" },
          { ko: "명나라 황제가 처음 마셔서", en: "A Ming emperor drank it first", "zh-CN": "明朝皇帝最先饮用", "zh-TW": "明朝皇帝最先飲用", ja: "明の皇帝が最初に飲んだから" },
          { ko: "명전이라는 품종으로만 만들어서", en: "Made only from the Mingqian cultivar", "zh-CN": "只用明前品种制作", "zh-TW": "只用明前品種製作", ja: "明前という品種だけで作るから" },
          { ko: "겨울에 얼었다 녹은 잎이라서", en: "Leaves frozen and thawed in winter", "zh-CN": "冬天冻融过的叶子", "zh-TW": "冬天凍融過的葉子", ja: "冬に凍って溶けた葉だから" }
        ],
        answer: 0,
        explain: { ko: "명전차는 청명 전 첫 수확이라 희소합니다.", en: "Pre-Qingming first pickings are scarce and delicate.", "zh-CN": "明前茶是清明前头采,稀少细腻。", "zh-TW": "明前茶是清明前頭採,稀少細膩。", ja: "明前茶は清明前の一番摘みで希少です。" }
      },
      {
        stem: { ko: "말차의 '세레모니얼' 표기에 대한 설명으로 맞는 것은?", en: "Which statement about the 'ceremonial' label on matcha is correct?", "zh-CN": "关于抹茶“仪式级”标识,哪项正确?", "zh-TW": "關於抹茶「儀式級」標識,哪項正確?", ja: "抹茶の「セレモニアル」表記について正しいのは?" },
        choices: [
          { ko: "일본 공식 등급이 아니라 판매자가 붙이는 마케팅 구분이다", en: "It is a marketing label from sellers, not an official Japanese grade", "zh-CN": "不是日本官方等级,而是卖家的营销区分", "zh-TW": "不是日本官方等級,而是賣家的營銷區分", ja: "日本の公式等級ではなく販売者のマーケティング区分" },
          { ko: "일본 정부가 매년 심사해 부여하는 최고 등급이다", en: "It is the top grade awarded yearly by the Japanese government", "zh-CN": "是日本政府每年审查授予的最高等级", "zh-TW": "是日本政府每年審查授予的最高等級", ja: "日本政府が毎年審査して与える最高等級" },
          { ko: "석구로 갈았다는 국가 인증 표시이다", en: "It is a national certification for stone milling", "zh-CN": "是石磨研磨的国家认证标志", "zh-TW": "是石磨研磨的國家認證標誌", ja: "石臼挽きの国家認証表示" },
          { ko: "카페인이 없다는 뜻의 표기이다", en: "It means the matcha contains no caffeine", "zh-CN": "表示不含咖啡因", "zh-TW": "表示不含咖啡因", ja: "カフェインがないという意味の表記" }
        ],
        answer: 0,
        explain: { ko: "말차에는 공식 등급 제도가 없어 표기보다 산지·품종·제분 방식을 보는 편이 정확합니다.", en: "Matcha has no official grading; origin, cultivar and milling tell you more than the label.", "zh-CN": "抹茶没有官方等级制度,产地、品种、研磨方式比标识更可靠。", "zh-TW": "抹茶沒有官方等級制度,產地、品種、研磨方式比標識更可靠。", ja: "抹茶に公式等級はなく、産地・品種・製粉方法を見る方が正確です。" }
      },
      {
        stem: { ko: "찬물로 오래 우린 냉침차가 뜨거운 우림보다 부드럽게 느껴지는 이유는?", en: "Why does cold-brewed tea taste smoother than hot-brewed tea?", "zh-CN": "冷泡茶比热泡更柔和的原因是?", "zh-TW": "冷泡茶比熱泡更柔和的原因是?", ja: "水出し茶が熱い抽出より柔らかく感じられる理由は?" },
        choices: [
          { ko: "떫음·쓴맛 성분이 천천히 적게 우러나 단맛이 상대적으로 도드라진다", en: "Bitter and astringent compounds extract slowly and sparingly, so sweetness stands out", "zh-CN": "苦涩成分溶出慢而少,甜味相对突出", "zh-TW": "苦澀成分溶出慢而少,甜味相對突出", ja: "苦み・渋み成分がゆっくり少なく溶け、甘みが相対的に際立つ" },
          { ko: "찬물이 카페인을 모두 분해한다", en: "Cold water breaks down all caffeine", "zh-CN": "冷水分解全部咖啡因", "zh-TW": "冷水分解全部咖啡因", ja: "冷水がカフェインをすべて分解する" },
          { ko: "잎 속 당분이 찬물에서 새로 생성된다", en: "Sugar is newly created in cold water", "zh-CN": "冷水中会新生成糖分", "zh-TW": "冷水中會新生成糖分", ja: "冷水で糖分が新たに生成される" },
          { ko: "떫은 성분이 얼어붙어 입에 닿지 않는다", en: "Astringent compounds freeze and never reach the palate", "zh-CN": "涩味成分冻住,接触不到口腔", "zh-TW": "澀味成分凍住,接觸不到口腔", ja: "渋み成分が凍って口に触れない" }
        ],
        answer: 0,
        explain: { ko: "냉침은 떫음·쓴맛 추출이 적어 단맛과 감칠맛이 도드라집니다.", en: "Cold brewing extracts less bitterness and astringency, letting sweetness and umami stand out.", "zh-CN": "冷泡苦涩溶出少,甜味与鲜味更突出。", "zh-TW": "冷泡苦澀溶出少,甜味與鮮味更突出。", ja: "水出しは苦み・渋みの抽出が少なく甘みと旨みが際立ちます。" }
      },
      {
        stem: { ko: "우롱차에서 산화도가 높을수록 나타나는 경향은?", en: "As oolong oxidation increases, what tendency appears?", "zh-CN": "乌龙茶氧化程度越高,会出现什么倾向?", "zh-TW": "烏龍茶氧化程度越高,會出現什麼傾向?", ja: "烏龍茶で酸化度が高いほど現れる傾向は?" },
        choices: [
          { ko: "꽃향·풀향에서 과일향·꿀향 쪽으로 향이 이동한다", en: "Aroma shifts from floral and green toward fruity and honeyed", "zh-CN": "香气从花香、青草香转向果香、蜜香", "zh-TW": "香氣從花香、青草香轉向果香、蜜香", ja: "花の香り・青い香りから果実香・蜂蜜香へ移る" },
          { ko: "카페인이 완전히 사라진다", en: "Caffeine disappears completely", "zh-CN": "咖啡因完全消失", "zh-TW": "咖啡因完全消失", ja: "カフェインが完全になくなる" },
          { ko: "잎이 백차처럼 하얘진다", en: "Leaves turn white like white tea", "zh-CN": "叶子变白如白茶", "zh-TW": "葉子變白如白茶", ja: "葉が白茶のように白くなる" },
          { ko: "우릴 수 있는 횟수가 한 번으로 줄어든다", en: "It can only be infused once", "zh-CN": "只能泡一次", "zh-TW": "只能泡一次", ja: "一煎しか淹れられなくなる" }
        ],
        answer: 0,
        explain: { ko: "산화도가 높은 우롱은 동방미인처럼 꿀향·과일향이 도드라집니다.", en: "Heavily oxidized oolong, like Oriental Beauty, shows honeyed, fruity aroma.", "zh-CN": "氧化度高的乌龙如东方美人,蜜香果香突出。", "zh-TW": "氧化度高的烏龍如東方美人,蜜香果香突出。", ja: "酸化度の高い烏龍は東方美人のように蜂蜜香・果実香が際立ちます。" }
      },
      {
        stem: { ko: "식사 중 진한 차가 철분 흡수와 관련해 주의되는 이유는?", en: "Why is strong tea with meals a concern for iron absorption?", "zh-CN": "用餐时喝浓茶为何要注意铁吸收?", "zh-TW": "用餐時喝濃茶為何要注意鐵吸收?", ja: "食事中の濃い茶が鉄吸収で注意される理由は?" },
        choices: [
          { ko: "타닌이 식물성 철분 흡수를 방해할 수 있다", en: "Tannins can hinder absorption of plant-based iron", "zh-CN": "单宁可能妨碍植物性铁的吸收", "zh-TW": "單寧可能妨礙植物性鐵的吸收", ja: "タンニンが植物性鉄の吸収を妨げることがある" },
          { ko: "카페인이 철분을 모두 배출시킨다", en: "Caffeine expels all iron from the body", "zh-CN": "咖啡因把铁全部排出体外", "zh-TW": "咖啡因把鐵全部排出體外", ja: "カフェインが鉄をすべて排出させる" },
          { ko: "차의 산성이 위산을 없앤다", en: "Tea acidity eliminates stomach acid", "zh-CN": "茶的酸性消除胃酸", "zh-TW": "茶的酸性消除胃酸", ja: "茶の酸性が胃酸をなくす" },
          { ko: "뜨거운 차가 혈액을 묽게 만든다", en: "Hot tea thins the blood", "zh-CN": "热茶使血液变稀", "zh-TW": "熱茶使血液變稀", ja: "熱い茶が血液を薄める" }
        ],
        answer: 0,
        explain: { ko: "빈혈이 걱정되면 식사와 진한 차 사이에 시간을 두는 편이 좋습니다.", en: "If anemia is a concern, leave a gap between meals and strong tea.", "zh-CN": "担心贫血时,正餐与浓茶之间留间隔较好。", "zh-TW": "擔心貧血時,正餐與濃茶之間留間隔較好。", ja: "貧血が心配なら食事と濃い茶の間に時間を置く方がよいです。" }
      },
      {
        stem: { ko: "블렌딩에서 베이스·미들·탑으로 나누는 설계의 의미는?", en: "In blending, what does the base-middle-top design mean?", "zh-CN": "拼配中基底、中段、顶香的设计意味着什么?", "zh-TW": "拼配中基底、中段、頂香的設計意味著什麼?", ja: "ブレンドでベース・ミドル・トップに分ける設計の意味は?" },
        choices: [
          { ko: "바디를 맡는 바탕, 단맛의 중간, 향을 얹는 상층을 나눠 균형을 맞춘다", en: "Balancing a body-giving base, a sweet middle, and an aromatic top layer", "zh-CN": "以基底撑醇厚度、中段补甜、顶香提香来平衡", "zh-TW": "以基底撐醇厚度、中段補甜、頂香提香來平衡", ja: "ボディの土台、甘みの中間、香りの上層に分けて均衡を取る" },
          { ko: "잎을 크기순으로 세 층 쌓아 포장한다는 뜻이다", en: "Packing leaves in three layers by size", "zh-CN": "按大小把茶叶分三层包装", "zh-TW": "按大小把茶葉分三層包裝", ja: "葉を大きさ順に三層積んで包装する意" },
          { ko: "세 번 우려야 완성되는 차라는 뜻이다", en: "Tea completed only after three infusions", "zh-CN": "泡三次才完成的茶", "zh-TW": "泡三次才完成的茶", ja: "三煎淹れて完成する茶の意" },
          { ko: "가격을 세 단계로 나눈다는 뜻이다", en: "Pricing in three tiers", "zh-CN": "价格分三档", "zh-TW": "價格分三檔", ja: "価格を三段階に分ける意" }
        ],
        answer: 0,
        explain: { ko: "블렌딩은 바디·단맛·향의 역할을 나눠 설계합니다.", en: "Blending assigns roles for body, sweetness and aroma.", "zh-CN": "拼配按醇厚度、甜味、香气分工设计。", "zh-TW": "拼配按醇厚度、甜味、香氣分工設計。", ja: "ブレンドはボディ・甘み・香りの役割を分けて設計します。" }
      },
      {
        stem: { ko: "물을 반복해 오래 끓여 차를 우리면 나타날 수 있는 변화는?", en: "What can happen if you brew tea with water boiled repeatedly for a long time?", "zh-CN": "反复久煮的水泡茶可能出现什么变化?", "zh-TW": "反覆久煮的水泡茶可能出現什麼變化?", ja: "繰り返し長く沸かした水で淹れると起こりうる変化は?" },
        choices: [
          { ko: "용존 산소가 줄고 미네랄이 농축돼 맛이 무겁게 느껴질 수 있다", en: "Dissolved oxygen drops and minerals concentrate, making tea taste heavier", "zh-CN": "溶解氧减少、矿物质浓缩,茶味可能变重", "zh-TW": "溶解氧減少、礦物質濃縮,茶味可能變重", ja: "溶存酸素が減りミネラルが濃縮して味が重く感じられる" },
          { ko: "물이 증류수가 돼 향이 두 배가 된다", en: "Water becomes distilled and aroma doubles", "zh-CN": "水变成蒸馏水,香气翻倍", "zh-TW": "水變成蒸餾水,香氣翻倍", ja: "水が蒸留水になり香りが倍になる" },
          { ko: "카페인이 물에 녹지 않게 된다", en: "Caffeine stops dissolving in water", "zh-CN": "咖啡因不再溶于水", "zh-TW": "咖啡因不再溶於水", ja: "カフェインが水に溶けなくなる" },
          { ko: "잎이 저절로 발효된다", en: "Leaves ferment by themselves", "zh-CN": "叶子自行发酵", "zh-TW": "葉子自行發酵", ja: "葉が自然に発酵する" }
        ],
        answer: 0,
        explain: { ko: "필요한 만큼만 끓이고 새 물을 쓰는 편이 향이 맑습니다.", en: "Boiling only what you need and using fresh water keeps aroma clearer.", "zh-CN": "只烧所需水量、用新水,香气更清。", "zh-TW": "只燒所需水量、用新水,香氣更清。", ja: "必要な分だけ沸かし新しい水を使う方が香りが澄みます。" }
      }
,
      {
        stem: { ko: "유명 산지 이름만 크게 내세우고 생산자와 수확 시기가 없는 차를 볼 때 알맞은 태도는?", en: "What is the right attitude to a tea touting a famous origin but lacking producer and harvest date?", "zh-CN": "面对只强调著名产地、却无生产者与采摘时间的茶,应持什么态度?", "zh-TW": "面對只強調著名產地、卻無生產者與採摘時間的茶,應持什麼態度?", ja: "有名産地だけを掲げ生産者と収穫時期がない茶への態度は?" },
        choices: [
          { ko: "이름값만 믿지 말고 정보와 맛을 확인한 뒤 판단한다", en: "Do not trust the name alone; check information and taste first", "zh-CN": "不只信名气,先核对信息与滋味", "zh-TW": "不只信名氣,先核對資訊與滋味", ja: "名前だけを信じず情報と味を確認して判断する" },
          { ko: "비쌀수록 무조건 진짜라고 본다", en: "Assume pricier always means genuine", "zh-CN": "越贵越认定为真", "zh-TW": "越貴越認定為真", ja: "高いほど必ず本物とみなす" },
          { ko: "포장이 화려하면 산지가 보장된다고 본다", en: "Fancy packaging guarantees origin", "zh-CN": "包装华丽即保证产地", "zh-TW": "包裝華麗即保證產地", ja: "包装が豪華なら産地が保証される" },
          { ko: "수확 시기는 맛과 무관하므로 묻지 않는다", en: "Never ask harvest date; it is irrelevant", "zh-CN": "采摘时间与滋味无关,不必问", "zh-TW": "採摘時間與滋味無關,不必問", ja: "収穫時期は味と無関係で聞かない" }
        ],
        answer: 0,
        explain: { ko: "산지 이름보다 생산자·수확 시기·실제 맛을 확인하는 것이 안전합니다.", en: "Producer, harvest date and actual taste matter more than a famous name.", "zh-CN": "生产者、采摘时间与实际滋味比名气更重要。", "zh-TW": "生產者、採摘時間與實際滋味比名氣更重要。", ja: "有名な名前より生産者・収穫時期・実際の味が大切です。" }
      },
      {
        stem: { ko: "차 가격이 만들어지는 요소의 조합으로 맞는 것은?", en: "Which combination shapes a tea's price?", "zh-CN": "构成茶价格的要素组合是?", "zh-TW": "構成茶價格的要素組合是?", ja: "茶の価格を作る要素の組み合わせは?" },
        choices: [
          { ko: "원료 희소성·수확 시기·손으로 딴 정도·제다·산지 이름·유통 단계", en: "Rarity, harvest timing, hand-picking, processing, origin name and distribution", "zh-CN": "原料稀缺性、采摘时间、手工采摘、制作、产地名与流通", "zh-TW": "原料稀缺性、採摘時間、手工採摘、製作、產地名與流通", ja: "原料の希少性・収穫時期・手摘み・製茶・産地名・流通段階" },
          { ko: "포장 색깔 하나로만 결정된다", en: "Only packaging color", "zh-CN": "只由包装颜色决定", "zh-TW": "只由包裝顏色決定", ja: "包装の色だけで決まる" },
          { ko: "카페인 양에 비례해 자동으로 정해진다", en: "Automatically proportional to caffeine", "zh-CN": "与咖啡因量成正比自动决定", "zh-TW": "與咖啡因量成正比自動決定", ja: "カフェイン量に比例して自動決定" },
          { ko: "잎이 클수록 언제나 비싸진다", en: "Bigger leaves always cost more", "zh-CN": "叶子越大总是越贵", "zh-TW": "葉子越大總是越貴", ja: "葉が大きいほど常に高い" }
        ],
        answer: 0,
        explain: { ko: "차 가격은 원료부터 유통까지 여러 요소가 겹쳐 만들어집니다.", en: "Price layers rarity through distribution.", "zh-CN": "价格由原料到流通多因素叠加。", "zh-TW": "價格由原料到流通多因素疊加。", ja: "価格は原料から流通まで多くの要素が重なります。" }
      },
      {
        stem: { ko: "명차를 시세보다 크게 싸게 판다는 제안을 받았을 때 먼저 할 일은?", en: "What should you do first when offered a famous tea far below market price?", "zh-CN": "有人以远低于市价出售名茶时,首先应做什么?", "zh-TW": "有人以遠低於市價出售名茶時,首先應做什麼?", ja: "名茶を相場より大幅に安く売ると言われたらまず何をすべきか?" },
        choices: [
          { ko: "한 번 멈추고 생산자·수확 시기·판매처를 비교해 확인한다", en: "Pause and verify producer, harvest date and sellers", "zh-CN": "先停下,核对生产者、采摘时间并比较卖家", "zh-TW": "先停下,核對生產者、採摘時間並比較賣家", ja: "一度止まり生産者・収穫時期・販売店を比べて確認する" },
          { ko: "싸니까 큰 포장부터 산다", en: "Buy a large pack because it is cheap", "zh-CN": "便宜就先买大包装", "zh-TW": "便宜就先買大包裝", ja: "安いので大袋から買う" },
          { ko: "향이 강하면 진짜라고 단정한다", en: "Strong aroma proves authenticity", "zh-CN": "香气强即断定为真", "zh-TW": "香氣強即斷定為真", ja: "香りが強ければ本物と断定する" },
          { ko: "수상 이야기만 듣고 값을 치른다", en: "Pay based only on award stories", "zh-CN": "只听获奖故事就付款", "zh-TW": "只聽獲獎故事就付款", ja: "受賞話だけ聞いて払う" }
        ],
        answer: 0,
        explain: { ko: "시세가 크게 무너진 가격은 위조와 과장의 신호일 수 있습니다.", en: "A collapsed price can signal fakes or exaggeration.", "zh-CN": "价格远低于市价可能是造假与夸大的信号。", "zh-TW": "價格遠低於市價可能是造假與誇大的信號。", ja: "相場を大きく下回る価格は偽物や誇張の信号になりえます。" }
      },
      {
        stem: { ko: "비싼 차를 사기 전 가장 확실한 확인 순서로 맞는 것은?", en: "What is the surest check before buying expensive tea?", "zh-CN": "购买贵茶前最可靠的确认顺序是?", "zh-TW": "購買貴茶前最可靠的確認順序是?", ja: "高い茶を買う前のもっとも確かな確認順序は?" },
        choices: [
          { ko: "생산자·산지·수확 시기를 보고 소포장이나 시음으로 맛을 확인한다", en: "Check producer, origin and harvest, then taste a small pack or sample", "zh-CN": "看生产者、产地、采摘时间,再以小包装或试饮确认滋味", "zh-TW": "看生產者、產地、採摘時間,再以小包裝或試飲確認滋味", ja: "生産者・産地・収穫時期を見て小袋や試飲で味を確認する" },
          { ko: "이야기부터 듣고 큰 포장을 산다", en: "Hear the story, then buy large", "zh-CN": "先听故事再买大包装", "zh-TW": "先聽故事再買大包裝", ja: "話を聞いて大袋を買う" },
          { ko: "가격표만 비교하고 맛은 보지 않는다", en: "Compare price tags only, never taste", "zh-CN": "只比价格不尝味", "zh-TW": "只比價格不嚐味", ja: "価格だけ比べ味は見ない" },
          { ko: "포장 무게가 무거울수록 좋은 차로 본다", en: "Heavier packaging means better tea", "zh-CN": "包装越重茶越好", "zh-TW": "包裝越重茶越好", ja: "包装が重いほど良い茶とみなす" }
        ],
        answer: 0,
        explain: { ko: "이야기에 값을 치르기 전에 내 입에 맞는 맛인지 확인하세요.", en: "Confirm the taste suits you before paying for a story.", "zh-CN": "为故事付费前,先确认滋味是否合口。", "zh-TW": "為故事付費前,先確認滋味是否合口。", ja: "物語に払う前に自分の口に合う味か確認しましょう。" }
      },
      {
        stem: { ko: "차 박람회에서 시음 순서를 섬세한 차부터 진한 차로 잡는 이유는?", en: "Why taste delicate teas before stronger ones at an expo?", "zh-CN": "茶博会为何先尝清淡茶再尝浓强茶?", "zh-TW": "茶博會為何先嚐清淡茶再嚐濃強茶?", ja: "茶博覧会で繊細な茶から濃い茶へ試飲する理由は?" },
        choices: [
          { ko: "앞 차의 강한 향에 뒤 차가 가려지는 일을 줄이기 위해서다", en: "To keep strong earlier aromas from masking later teas", "zh-CN": "减少前茶浓香掩盖后茶", "zh-TW": "減少前茶濃香掩蓋後茶", ja: "前の強い香りに後の茶が隠れるのを減らすため" },
          { ko: "녹차는 오후에만 마셔야 하기 때문이다", en: "Green tea must be drunk only in the afternoon", "zh-CN": "绿茶只能下午喝", "zh-TW": "綠茶只能下午喝", ja: "緑茶は午後だけ飲むべきだから" },
          { ko: "진한 차는 식으면 독이 되기 때문이다", en: "Strong tea becomes toxic when cool", "zh-CN": "浓茶凉了有毒", "zh-TW": "濃茶涼了有毒", ja: "濃い茶は冷めると毒になるから" },
          { ko: "부스마다 정해진 법적 순서이기 때문이다", en: "It is a legal order for every booth", "zh-CN": "这是每个展位的法定顺序", "zh-TW": "這是每個展位的法定順序", ja: "全ブースの法的順序だから" }
        ],
        answer: 0,
        explain: { ko: "녹차·백차부터 우롱차·홍차·흑차 순으로 맛보면 비교가 쉽습니다.", en: "Green and white first, then oolong, black and dark teas, eases comparison.", "zh-CN": "先绿茶白茶,再乌龙红茶黑茶,便于比较。", "zh-TW": "先綠茶白茶,再烏龍紅茶黑茶,便於比較。", ja: "緑茶・白茶から烏龍・紅・黒茶の順が比べやすいです。" }
      },
      {
        stem: { ko: "박람회에서 마음에 든 차를 바로 기록해 두면 좋은 항목은?", en: "What should you note right away about a tea you like at an expo?", "zh-CN": "在茶博会上遇到喜欢的茶,应立即记录什么?", "zh-TW": "在茶博會上遇到喜歡的茶,應立即記錄什麼?", ja: "博覧会で気に入った茶をすぐ記録すべき項目は?" },
        choices: [
          { ko: "차 이름과 산지, 가격", en: "Tea name, origin and price", "zh-CN": "茶名、产地与价格", "zh-TW": "茶名、產地與價格", ja: "茶の名前と産地、価格" },
          { ko: "부스 직원의 신발 색깔", en: "Staff shoe color", "zh-CN": "展位人员的鞋色", "zh-TW": "展位人員的鞋色", ja: "スタッフの靴の色" },
          { ko: "옆 방문객의 이름", en: "The neighboring visitor's name", "zh-CN": "旁边访客的名字", "zh-TW": "旁邊訪客的名字", ja: "隣の来場者の名前" },
          { ko: "전시장 천장 높이", en: "Exhibition hall ceiling height", "zh-CN": "展厅天花板高度", "zh-TW": "展廳天花板高度", ja: "会場の天井の高さ" }
        ],
        answer: 0,
        explain: { ko: "이름·산지·가격을 적어 두면 나중에 비교와 재구매가 쉽습니다.", en: "Name, origin and price make later comparison and rebuying easy.", "zh-CN": "记录茶名、产地、价格便于日后比较与复购。", "zh-TW": "記錄茶名、產地、價格便於日後比較與復購。", ja: "名前・産地・価格を書けば後の比較と再購入が楽です。" }
      },
      {
        stem: { ko: "박람회에서 처음 만난 차를 살 때 안전한 방법은?", en: "What is a safe way to buy a tea first met at an expo?", "zh-CN": "在茶博会上初次遇到的茶,怎样买更稳妥?", "zh-TW": "在茶博會上初次遇到的茶,怎樣買更穩妥?", ja: "博覧会で初めて出会った茶を買う安全な方法は?" },
        choices: [
          { ko: "작은 포장으로 집에서 다시 우려 보고 수확 시기와 보관 상태도 확인한다", en: "Buy a small pack, brew again at home, and check harvest and storage", "zh-CN": "买小包装回家再泡,并确认采摘时间与保存状态", "zh-TW": "買小包裝回家再泡,並確認採摘時間與保存狀態", ja: "小袋を家で淹れ直し収穫時期と保存状態も確認する" },
          { ko: "행사 가격만 보고 가장 큰 포장을 산다", en: "Buy the largest pack on event price alone", "zh-CN": "只看活动价买最大包装", "zh-TW": "只看活動價買最大包裝", ja: "催事価格だけ見て最大袋を買う" },
          { ko: "시음 없이 포장만 보고 산다", en: "Buy by packaging without tasting", "zh-CN": "不试饮只看包装买", "zh-TW": "不試飲只看包裝買", ja: "試飲なしで包装だけ見て買う" },
          { ko: "수확 시기는 묻지 않는 것이 예의다", en: "Never ask harvest date; it is rude", "zh-CN": "不问采摘时间才是礼貌", "zh-TW": "不問採摘時間才是禮貌", ja: "収穫時期を聞かないのが礼儀" }
        ],
        answer: 0,
        explain: { ko: "작은 포장으로 다시 우려 보는 편이 안전합니다.", en: "A small pack re-brewed at home is safer.", "zh-CN": "小包装回家再泡更稳妥。", "zh-TW": "小包裝回家再泡更穩妥。", ja: "小袋を家で淹れ直す方が安全です。" }
      },
      {
        stem: { ko: "박람회 시음을 많이 할수록 맛을 가리기 어려워지는 까닭과 대처로 맞는 것은?", en: "Why does heavy expo tasting blur flavors, and what helps?", "zh-CN": "茶博会试饮越多越难分辨滋味的原因与对策是?", "zh-TW": "茶博會試飲越多越難分辨滋味的原因與對策是?", ja: "博覧会で試飲が多いほど味が分かりにくくなる理由と対処は?" },
        choices: [
          { ko: "입이 지치므로 조금씩 맛보고 물을 자주 마신다", en: "The palate tires, so sip little and drink water often", "zh-CN": "味觉疲劳,故小口品尝并常喝水", "zh-TW": "味覺疲勞,故小口品嚐並常喝水", ja: "口が疲れるので少しずつ味わい水をよく飲む" },
          { ko: "카페인이 사라져 맛이 없어지므로 더 많이 마신다", en: "Caffeine vanishes, so drink more", "zh-CN": "咖啡因消失,故喝更多", "zh-TW": "咖啡因消失,故喝更多", ja: "カフェインが消えるのでもっと飲む" },
          { ko: "물 마시면 향이 모두 지워지므로 피한다", en: "Avoid water; it erases all aroma", "zh-CN": "喝水会抹去香气,应避免", "zh-TW": "喝水會抹去香氣,應避免", ja: "水は香りを消すので避ける" },
          { ko: "진한 차부터 마시면 입이 새로워진다", en: "Starting strong refreshes the palate", "zh-CN": "先喝浓茶能刷新味觉", "zh-TW": "先喝濃茶能刷新味覺", ja: "濃い茶から飲むと口が新しくなる" }
        ],
        answer: 0,
        explain: { ko: "시음은 조금씩, 물은 자주 마시는 것이 비교에 도움이 됩니다.", en: "Small sips and frequent water help comparison.", "zh-CN": "小口品尝、常喝水有助于比较。", "zh-TW": "小口品嚐、常喝水有助於比較。", ja: "少しずつの試飲とこまめな水が比較を助けます。" }
      }
    ]
,
    cat8: [
      {
        stem: { ko: "봉황산 일대에서 한 그루씩 골라 따는 우롱차를 가리키는 말은?", en: "What term denotes oolong picked bush by bush around Fenghuang Mountain?", "zh-CN": "指凤凰山一带单株采摘乌龙茶的词是?", "zh-TW": "指鳳凰山一帶單株採摘烏龍茶的詞是?", ja: "鳳凰山一帯で一株ずつ摘む烏龍茶を指す言葉は?" },
        choices: [
          { ko: "단총", en: "Dancong", "zh-CN": "单丛", "zh-TW": "單叢", ja: "単叢" },
          { ko: "변차", en: "Biancha (long-spout performance)", "zh-CN": "变茶", "zh-TW": "變茶", ja: "変茶" },
          { ko: "의흥자사", en: "Yixing zisha", "zh-CN": "宜兴紫砂", "zh-TW": "宜興紫砂", ja: "宜興紫砂" },
          { ko: "화차비", en: "Tea money", "zh-CN": "茶钱", "zh-TW": "茶錢", ja: "茶代" }
        ],
        answer: 0,
        explain: { ko: "정답은 단총입니다.", en: "The answer is Dancong.", "zh-CN": "答案是单丛。", "zh-TW": "答案是單叢。", ja: "正解は単叢です。" }
      },
      {
        stem: { ko: "긴 주둥이 주전자로 끓는 물을 부으며 무술 같은 동작을 선보이는 공연은?", en: "What performance pours boiling water from a long-spout kettle with martial-arts-like moves?", "zh-CN": "用长嘴壶倒沸水并表演武术般动作的是?", "zh-TW": "用長嘴壺倒沸水並表演武術般動作的是?", ja: "長い注ぎ口の急須で熱湯を注ぎ武術のような動きを見せる演技は?" },
        choices: [
          { ko: "변차", en: "Biancha (long-spout performance)", "zh-CN": "变茶", "zh-TW": "變茶", ja: "変茶" },
          { ko: "생태차", en: "Eco tea", "zh-CN": "生态茶", "zh-TW": "生態茶", ja: "生態茶" },
          { ko: "자차", en: "Purple tea", "zh-CN": "紫茶", "zh-TW": "紫茶", ja: "紫茶" },
          { ko: "가바차", en: "GABA tea", "zh-CN": "佳叶龙茶", "zh-TW": "佳葉龍茶", ja: "ギャバ茶" }
        ],
        answer: 0,
        explain: { ko: "정답은 변차입니다.", en: "The answer is Biancha (long-spout performance).", "zh-CN": "答案是变茶。", "zh-TW": "答案是變茶。", ja: "正解は変茶です。" }
      },
      {
        stem: { ko: "화학비료와 농약을 줄이고 자연에 가깝게 기른 차를 내세우는 말은?", en: "What term highlights tea grown with fewer chemicals, closer to nature?", "zh-CN": "强调少用化肥农药、接近自然栽培的茶称为什么?", "zh-TW": "強調少用化肥農藥、接近自然栽培的茶稱為什麼?", ja: "化学肥料や農薬を減らし自然に近く育てた茶を表す言葉は?" },
        choices: [
          { ko: "생태차", en: "Eco tea", "zh-CN": "生态茶", "zh-TW": "生態茶", ja: "生態茶" },
          { ko: "수공차", en: "Handmade tea", "zh-CN": "手工茶", "zh-TW": "手工茶", ja: "手作り茶" },
          { ko: "조미차", en: "Flavored tea", "zh-CN": "调味茶", "zh-TW": "調味茶", ja: "調味茶" },
          { ko: "국유림", en: "State-forest tea", "zh-CN": "国有林", "zh-TW": "國有林", ja: "国有林" }
        ],
        answer: 0,
        explain: { ko: "정답은 생태차입니다.", en: "The answer is Eco tea.", "zh-CN": "答案是生态茶。", "zh-TW": "答案是生態茶。", ja: "正解は生態茶です。" }
      },
      {
        stem: { ko: "기계보다 사람의 손으로 덖고 비비는 과정을 강조한 차는?", en: "What tea emphasizes hand-firing and hand-rolling over machines?", "zh-CN": "强调以手工炒制揉捻而非机器的茶是?", "zh-TW": "強調以手工炒製揉捻而非機器的茶是?", ja: "機械より手で炒り揉む工程を強調した茶は?" },
        choices: [
          { ko: "수공차", en: "Handmade tea", "zh-CN": "手工茶", "zh-TW": "手工茶", ja: "手作り茶" },
          { ko: "아포", en: "Yabao (bud tea)", "zh-CN": "芽孢", "zh-TW": "芽孢", ja: "芽胞" },
          { ko: "차박회", en: "Tea expo / fair", "zh-CN": "茶博会", "zh-TW": "茶博會", ja: "茶博覧会" },
          { ko: "쇄홍", en: "Sun-dried black tea", "zh-CN": "晒红", "zh-TW": "曬紅", ja: "晒紅" }
        ],
        answer: 0,
        explain: { ko: "정답은 수공차입니다.", en: "The answer is Handmade tea.", "zh-CN": "答案是手工茶。", "zh-TW": "答案是手工茶。", ja: "正解は手作り茶です。" }
      },
      {
        stem: { ko: "차나무의 통통한 싹눈을 따서 만든 차를 가리키는 말은?", en: "What term denotes tea made from plump tea-tree buds?", "zh-CN": "指以茶树饱满芽苞制成的茶是?", "zh-TW": "指以茶樹飽滿芽苞製成的茶是?", ja: "茶の木のふっくらした芽を摘んで作る茶を指す言葉は?" },
        choices: [
          { ko: "아포", en: "Yabao (bud tea)", "zh-CN": "芽孢", "zh-TW": "芽孢", ja: "芽胞" },
          { ko: "의흥자사", en: "Yixing zisha", "zh-CN": "宜兴紫砂", "zh-TW": "宜興紫砂", ja: "宜興紫砂" },
          { ko: "화차비", en: "Tea money", "zh-CN": "茶钱", "zh-TW": "茶錢", ja: "茶代" },
          { ko: "죽통차", en: "Bamboo-tube tea", "zh-CN": "竹筒茶", "zh-TW": "竹筒茶", ja: "竹筒茶" }
        ],
        answer: 0,
        explain: { ko: "정답은 아포입니다.", en: "The answer is Yabao (bud tea).", "zh-CN": "答案是芽孢。", "zh-TW": "答案是芽孢。", ja: "正解は芽胞です。" }
      },
      {
        stem: { ko: "강소성의 붉은 보라빛 점토로 만든 다구를 가리키는 말은?", en: "What term denotes teaware made from purplish-red clay of Jiangsu?", "zh-CN": "指以江苏紫红色陶土制成的茶具是?", "zh-TW": "指以江蘇紫紅色陶土製成的茶具是?", ja: "江蘇省の赤紫色の粘土で作る茶器を指す言葉は?" },
        choices: [
          { ko: "의흥자사", en: "Yixing zisha", "zh-CN": "宜兴紫砂", "zh-TW": "宜興紫砂", ja: "宜興紫砂" },
          { ko: "자차", en: "Purple tea", "zh-CN": "紫茶", "zh-TW": "紫茶", ja: "紫茶" },
          { ko: "가바차", en: "GABA tea", "zh-CN": "佳叶龙茶", "zh-TW": "佳葉龍茶", ja: "ギャバ茶" },
          { ko: "모봉", en: "Maofeng", "zh-CN": "毛峰", "zh-TW": "毛峰", ja: "毛峰" }
        ],
        answer: 0,
        explain: { ko: "정답은 의흥자사입니다.", en: "The answer is Yixing zisha.", "zh-CN": "答案是宜兴紫砂。", "zh-TW": "答案是宜興紫砂。", ja: "正解は宜興紫砂です。" }
      },
      {
        stem: { ko: "보랏빛을 띠는 잎으로 만든 차를 가리키는 말은?", en: "What term denotes tea made from purplish leaves?", "zh-CN": "指以带紫色叶片制成的茶是?", "zh-TW": "指以帶紫色葉片製成的茶是?", ja: "紫がかった葉で作る茶を指す言葉は?" },
        choices: [
          { ko: "자차", en: "Purple tea", "zh-CN": "紫茶", "zh-TW": "紫茶", ja: "紫茶" },
          { ko: "조미차", en: "Flavored tea", "zh-CN": "调味茶", "zh-TW": "調味茶", ja: "調味茶" },
          { ko: "국유림", en: "State-forest tea", "zh-CN": "国有林", "zh-TW": "國有林", ja: "国有林" },
          { ko: "단총", en: "Dancong", "zh-CN": "单丛", "zh-TW": "單叢", ja: "単叢" }
        ],
        answer: 0,
        explain: { ko: "정답은 자차입니다.", en: "The answer is Purple tea.", "zh-CN": "答案是紫茶。", "zh-TW": "答案是紫茶。", ja: "正解は紫茶です。" }
      },
      {
        stem: { ko: "꽃·과일·향료 등을 더해 향미를 입힌 차를 가리키는 말은?", en: "What term denotes tea scented or flavored with flowers, fruit or flavorings?", "zh-CN": "指添加花、果或香料调味的茶是?", "zh-TW": "指添加花、果或香料調味的茶是?", ja: "花・果物・香料などを加え風味を付けた茶を指す言葉は?" },
        choices: [
          { ko: "조미차", en: "Flavored tea", "zh-CN": "调味茶", "zh-TW": "調味茶", ja: "調味茶" },
          { ko: "차박회", en: "Tea expo / fair", "zh-CN": "茶博会", "zh-TW": "茶博會", ja: "茶博覧会" },
          { ko: "쇄홍", en: "Sun-dried black tea", "zh-CN": "晒红", "zh-TW": "曬紅", ja: "晒紅" },
          { ko: "변차", en: "Biancha (long-spout performance)", "zh-CN": "变茶", "zh-TW": "變茶", ja: "変茶" }
        ],
        answer: 0,
        explain: { ko: "정답은 조미차입니다.", en: "The answer is Flavored tea.", "zh-CN": "答案是调味茶。", "zh-TW": "答案是調味茶。", ja: "正解は調味茶です。" }
      },
      {
        stem: { ko: "산지·다구·식품과 문화 프로그램을 한자리에서 만나는 행사는?", en: "What event brings origins, teaware, foods and culture programs together?", "zh-CN": "汇集产地、茶具、食品与文化活动的展会是?", "zh-TW": "匯集產地、茶具、食品與文化活動的展會是?", ja: "産地・茶器・食品・文化プログラムを一堂に集める催しは?" },
        choices: [
          { ko: "차박회", en: "Tea expo / fair", "zh-CN": "茶博会", "zh-TW": "茶博會", ja: "茶博覧会" },
          { ko: "화차비", en: "Tea money", "zh-CN": "茶钱", "zh-TW": "茶錢", ja: "茶代" },
          { ko: "죽통차", en: "Bamboo-tube tea", "zh-CN": "竹筒茶", "zh-TW": "竹筒茶", ja: "竹筒茶" },
          { ko: "생태차", en: "Eco tea", "zh-CN": "生态茶", "zh-TW": "生態茶", ja: "生態茶" }
        ],
        answer: 0,
        explain: { ko: "정답은 차박회입니다.", en: "The answer is Tea expo / fair.", "zh-CN": "答案是茶博会。", "zh-TW": "答案是茶博會。", ja: "正解は茶博覧会です。" }
      },
      {
        stem: { ko: "찻집에서 차를 마신 뒤 내는 값을 가리키는 옛말은?", en: "What old term means the money paid for tea at a teahouse?", "zh-CN": "指在茶馆喝茶后付的钱的旧称是?", "zh-TW": "指在茶館喝茶後付的錢的舊稱是?", ja: "茶館で茶を飲んだ後に払う代金を指す古い言葉は?" },
        choices: [
          { ko: "화차비", en: "Tea money", "zh-CN": "茶钱", "zh-TW": "茶錢", ja: "茶代" },
          { ko: "가바차", en: "GABA tea", "zh-CN": "佳叶龙茶", "zh-TW": "佳葉龍茶", ja: "ギャバ茶" },
          { ko: "모봉", en: "Maofeng", "zh-CN": "毛峰", "zh-TW": "毛峰", ja: "毛峰" },
          { ko: "수공차", en: "Handmade tea", "zh-CN": "手工茶", "zh-TW": "手工茶", ja: "手作り茶" }
        ],
        answer: 0,
        explain: { ko: "정답은 화차비입니다.", en: "The answer is Tea money.", "zh-CN": "答案是茶钱。", "zh-TW": "答案是茶錢。", ja: "正解は茶代です。" }
      },
      {
        stem: { ko: "산소가 적은 조건에서 감마아미노뷰티르산을 늘린 차는?", en: "What tea is made under low oxygen to increase gamma-aminobutyric acid?", "zh-CN": "在低氧条件下增加γ-氨基丁酸的茶是?", "zh-TW": "在低氧條件下增加γ-氨基丁酸的茶是?", ja: "酸素の少ない条件でγ-アミノ酪酸を増やした茶は?" },
        choices: [
          { ko: "가바차", en: "GABA tea", "zh-CN": "佳叶龙茶", "zh-TW": "佳葉龍茶", ja: "ギャバ茶" },
          { ko: "국유림", en: "State-forest tea", "zh-CN": "国有林", "zh-TW": "國有林", ja: "国有林" },
          { ko: "단총", en: "Dancong", "zh-CN": "单丛", "zh-TW": "單叢", ja: "単叢" },
          { ko: "아포", en: "Yabao (bud tea)", "zh-CN": "芽孢", "zh-TW": "芽孢", ja: "芽胞" }
        ],
        answer: 0,
        explain: { ko: "정답은 가바차입니다.", en: "The answer is GABA tea.", "zh-CN": "答案是佳叶龙茶。", "zh-TW": "答案是佳葉龍茶。", ja: "正解はギャバ茶です。" }
      },
      {
        stem: { ko: "국가가 관리하는 산림 안의 차나무에서 딴 차를 가리키는 말은?", en: "What term denotes tea picked from trees inside state-managed forest?", "zh-CN": "指采自国家管理山林内茶树的茶是?", "zh-TW": "指採自國家管理山林內茶樹的茶是?", ja: "国が管理する森林内の茶の木から摘んだ茶を指す言葉は?" },
        choices: [
          { ko: "국유림", en: "State-forest tea", "zh-CN": "国有林", "zh-TW": "國有林", ja: "国有林" },
          { ko: "쇄홍", en: "Sun-dried black tea", "zh-CN": "晒红", "zh-TW": "曬紅", ja: "晒紅" },
          { ko: "변차", en: "Biancha (long-spout performance)", "zh-CN": "变茶", "zh-TW": "變茶", ja: "変茶" },
          { ko: "의흥자사", en: "Yixing zisha", "zh-CN": "宜兴紫砂", "zh-TW": "宜興紫砂", ja: "宜興紫砂" }
        ],
        answer: 0,
        explain: { ko: "정답은 국유림입니다.", en: "The answer is State-forest tea.", "zh-CN": "答案是国有林。", "zh-TW": "答案是國有林。", ja: "正解は国有林です。" }
      },
      {
        stem: { ko: "홍차 제다 뒤 마지막 건조를 햇볕으로 마친 차는?", en: "What black tea finishes its final drying in the sun?", "zh-CN": "红茶制作后以日晒完成最后干燥的茶是?", "zh-TW": "紅茶製作後以日曬完成最後乾燥的茶是?", ja: "紅茶の最後の乾燥を日光で仕上げた茶は?" },
        choices: [
          { ko: "쇄홍", en: "Sun-dried black tea", "zh-CN": "晒红", "zh-TW": "曬紅", ja: "晒紅" },
          { ko: "죽통차", en: "Bamboo-tube tea", "zh-CN": "竹筒茶", "zh-TW": "竹筒茶", ja: "竹筒茶" },
          { ko: "생태차", en: "Eco tea", "zh-CN": "生态茶", "zh-TW": "生態茶", ja: "生態茶" },
          { ko: "자차", en: "Purple tea", "zh-CN": "紫茶", "zh-TW": "紫茶", ja: "紫茶" }
        ],
        answer: 0,
        explain: { ko: "정답은 쇄홍입니다.", en: "The answer is Sun-dried black tea.", "zh-CN": "答案是晒红。", "zh-TW": "答案是曬紅。", ja: "正解は晒紅です。" }
      },
      {
        stem: { ko: "대나무 통 안에 잎을 채워 눌러 담거나 구워 만든 차는?", en: "What tea is packed or roasted inside a bamboo tube?", "zh-CN": "将茶叶填入竹筒压制或烘烤的茶是?", "zh-TW": "將茶葉填入竹筒壓製或烘烤的茶是?", ja: "竹筒に葉を詰め圧したり焼いたりして作る茶は?" },
        choices: [
          { ko: "죽통차", en: "Bamboo-tube tea", "zh-CN": "竹筒茶", "zh-TW": "竹筒茶", ja: "竹筒茶" },
          { ko: "모봉", en: "Maofeng", "zh-CN": "毛峰", "zh-TW": "毛峰", ja: "毛峰" },
          { ko: "수공차", en: "Handmade tea", "zh-CN": "手工茶", "zh-TW": "手工茶", ja: "手作り茶" },
          { ko: "조미차", en: "Flavored tea", "zh-CN": "调味茶", "zh-TW": "調味茶", ja: "調味茶" }
        ],
        answer: 0,
        explain: { ko: "정답은 죽통차입니다.", en: "The answer is Bamboo-tube tea.", "zh-CN": "答案是竹筒茶。", "zh-TW": "答案是竹筒茶。", ja: "正解は竹筒茶です。" }
      },
      {
        stem: { ko: "솜털 많은 싹으로 만든 봉긋한 모양의 녹차를 가리키는 이름은?", en: "What name denotes green tea of downy buds with a peaked shape?", "zh-CN": "指以多毫嫩芽制成、形如峰尖的绿茶之名是?", "zh-TW": "指以多毫嫩芽製成、形如峰尖的綠茶之名是?", ja: "産毛多い芽で作る峰のような形の緑茶を指す名は?" },
        choices: [
          { ko: "모봉", en: "Maofeng", "zh-CN": "毛峰", "zh-TW": "毛峰", ja: "毛峰" },
          { ko: "단총", en: "Dancong", "zh-CN": "单丛", "zh-TW": "單叢", ja: "単叢" },
          { ko: "아포", en: "Yabao (bud tea)", "zh-CN": "芽孢", "zh-TW": "芽孢", ja: "芽胞" },
          { ko: "차박회", en: "Tea expo / fair", "zh-CN": "茶博会", "zh-TW": "茶博會", ja: "茶博覧会" }
        ],
        answer: 0,
        explain: { ko: "정답은 모봉입니다.", en: "The answer is Maofeng.", "zh-CN": "答案是毛峰。", "zh-TW": "答案是毛峰。", ja: "正解は毛峰です。" }
      }
    ]
  };

  /* 2026-12-22 CHOI: 차상식 카드 32종마다 일반 상식으로 풀 수 있는 문제 3개씩(총 96개).
     섹션 위치를 묻는 발췌 문제는 내지 않습니다. 카드 하나와 그 안의 문제 하나를 무작위로 고릅니다.
     형식: [ko문제,en문제,ko정답,en정답,ko오답1,en오답1,ko오답2,en오답2,ko오답3,en오답3] */
  var EXAM_CULTURE_BANK = {"basics-caffeine":[["유럽식품안전청(EFSA, 2015)이 안전성 우려가 없는 수준으로 평가한 카페인 섭취량은 건강한 성인과 임신·수유 중인 경우 각각 하루 얼마까지인가?","Up to what daily caffeine intake did the European Food Safety Authority (EFSA, 2015) assess as raising no safety concerns for healthy adults and during pregnancy and breastfeeding respectively?","건강한 성인 하루 400mg, 임신·수유 중 하루 200mg까지","Up to 400 mg per day for healthy adults and up to 200 mg per day during pregnancy and breastfeeding","건강한 성인 하루 200mg, 임신·수유 중 하루 400mg까지","Up to 200 mg per day for healthy adults and up to 400 mg per day during pregnancy and breastfeeding","건강한 성인 하루 600mg, 임신·수유 중 하루 300mg까지","Up to 600 mg per day for healthy adults and up to 300 mg per day during pregnancy and breastfeeding","잔당 400mg까지이며 하루 총량은 평가 대상이 아니다","Up to 400 mg per cup, with the daily total not being assessed"],["같은 양의 카페인을 마셔도 취침 시 잔존량이 사람과 시각에 따라 크게 달라질 수 있는 근거로 제시된 혈중 반감기와, 취침에 가까운 단일 섭취에 대한 지적을 바르게 짝지은 것은?","Which pairing correctly gives the plasma half-life cited for why the amount of caffeine remaining at bedtime varies greatly with drinking time and the individual, together with the note on a single dose close to bedtime?","반감기는 평균 약 4시간(범위 2~8시간)이며, 취침에 가까운 단일 100mg 섭취도 일부 성인에서 수면 잠복기를 늘리고 수면 시간을 줄일 수 있다","The half-life averages about four hours (range two to eight hours), and a single 100 mg dose close to bedtime may increase sleep latency and reduce sleep duration in some adults","반감기는 평균 약 30분이며, 취침 직전 단일 100mg 섭취는 수면에 영향을 주지 않는다","The half-life averages about 30 minutes, and a single 100 mg dose just before bedtime does not affect sleep","반감기는 모든 성인에서 정확히 4시간으로 같아 마시는 시각만으로 잔존량이 정해진다","The half-life is exactly four hours in every adult, so the residual amount is set by drinking time alone","테아닌이 카페인의 양 자체를 제거하므로 차분하게 느껴지면 잔존량도 적다고 볼 수 있다","Theanine removes the caffeine itself, so feeling calm shows that little remains"],["짧은 첫 우림을 버리는 세척이 카페인 총량 조절 수단으로 예측 가능성이 낮다고 보는 측정 근거는 무엇인가?","What measurement evidence makes discarding a short first infusion a poorly predictable way to control total caffeine?","30초 세척 시 카페인 제거가 약 9%에 그친 것으로 보고됐기 때문이다(Hicks et al., 1996)","A 30-second wash was reported to remove only about 9 percent of the caffeine (Hicks et al., 1996)","30초 세척만으로 카페인의 약 90%가 제거되는 것으로 보고됐기 때문이다","A 30-second wash was reported to remove about 90 percent of the caffeine","첫 우림에는 카페인이 전혀 나오지 않아 버려도 총량이 줄지 않기 때문이다","No caffeine emerges in the first infusion at all, so discarding it does not reduce the total","세척하면 카페인 대신 테아닌만 선택적으로 제거되기 때문이다","Rinsing selectively removes only theanine instead of caffeine"]],"basics-ceylon":[["스리랑카 차위원회가 관리하는 사자 로고 사용이 허용되는 제품의 조건은 무엇인가?","On what products is use of the lion logo administered by the Sri Lanka Tea Board permitted?","100% 실론차를 스리랑카 안에서 포장한 제품에만 허용되며, 해외에서 포장하면 내용물이 전부 스리랑카산이어도 사용할 수 없다","Only on 100 percent Ceylon tea packed in Sri Lanka; tea packed overseas cannot carry it even if the contents are entirely Sri Lankan","해외에서 포장해도 원료의 절반 이상이 스리랑카산이면 사용할 수 있다","It may be used on tea packed overseas as long as more than half the leaf is Sri Lankan","다른 나라 차를 섞어도 스리랑카 안에서 포장하면 사용할 수 있다","It may be used if the tea is packed in Sri Lanka, even when leaf from other countries is blended in","실론이라는 품종을 사용한 차라면 원산지와 포장 장소를 묻지 않고 사용할 수 있다","It may be used on any tea made from the cultivar called Ceylon, regardless of origin or place of packing"],["실론차 재배 지역의 고도대 경향을 바르게 설명한 것은?","Which statement correctly describes the elevation-band tendencies of Ceylon tea growing regions?","해발 1,200m를 넘는 고지대차는 가볍고 향긋한 경향이, 600m 아래의 저지대차는 수색이 짙고 맛이 진한 경향이 있다","High-grown teas above 1,200 metres tend to be light and fragrant, while low-grown teas below 600 metres tend toward a darker liquor and fuller flavour","해발 1,200m를 넘는 고지대차는 수색이 짙고 맛이 진하며, 600m 아래의 저지대차는 가볍고 향긋한 경향이 있다","High-grown teas above 1,200 metres tend toward a darker liquor and fuller flavour, while low-grown teas below 600 metres tend to be light and fragrant","고도는 기온과 생장 속도를 거치지 않고 풍미를 결정하므로 지역명만으로 개별 제품의 맛이 확정된다","Elevation determines flavour directly, without acting through temperature and growth rate, so a region name alone settles an individual product's taste","일곱 재배 지역은 모두 같은 고도대에 속해 고도 구분이 풍미 경향과 무관하다","All seven growing regions lie in the same elevation band, so elevation grouping is unrelated to flavour tendency"],["포장에 사자 로고가 없다는 사실을 위조의 증거로 읽으면 안 되는 이유는 무엇인가?","Why should the absence of the lion logo on a pack not be read as evidence of counterfeiting?","로고 부재는 원료 출처와 포장 장소가 함께 인증되지 않았다는 뜻일 뿐, 원료 자체가 스리랑카산이 아니라는 결론을 허용하지 않기 때문이다","Because its absence means only that origin of leaf and place of packing are not jointly certified; it does not license the conclusion that the leaf itself is not Sri Lankan","로고가 없으면 원료는 반드시 다른 나라산이라는 뜻이기 때문이다","Because absence of the logo necessarily means the leaf comes from another country","사자 로고는 품종 표시이므로 원산지 인증과는 아무 관계가 없기 때문이다","Because the lion logo is a cultivar mark with no relation to origin certification","해외에서 포장한 제품은 내용물도 전부 해외산일 수밖에 없기 때문이다","Because a product packed overseas must have contents that are entirely from overseas as well"]],"basics-leafies-2026":[["The Leafies 메달이 부문 내 순위에 따라 정해진 개수를 배분하는 방식이 아니라는 설명의 핵심은 무엇인가?","What is the core of the explanation that The Leafies medals are not allocated as a fixed number by rank within a category?","심사 점수가 기준을 넘는지를 묻는 준거참조 방식에 가까워 금·은·동 메달 수에 고정된 상한이 없으므로 한 부문에서 금메달이 여러 개 나오거나 하나도 나오지 않을 수 있다","They approximate a criterion-referenced system asking whether judging scores clear a threshold, with no fixed limit on the number of gold, silver or bronze medals, so a category may produce several golds or none","부문마다 금메달은 정확히 하나만 나와야 하며 은·동도 순위에 따라 하나씩 배분된다","Each category must produce exactly one gold medal, with silver and bronze likewise allocated one each by rank","메달 수는 출품 수에 비례해 미리 정해지므로 출품이 많을수록 금메달도 자동으로 늘어난다","The number of medals is fixed in advance in proportion to entries, so more entries automatically mean more golds","기준 점수를 넘지 못해도 부문 내 최고 순위이면 반드시 금메달을 받는다","The highest-ranked entry in a category always receives gold even if it does not clear the threshold score"],["The Leafies 출품 자격에서 차나무 차에 요구되는 조건으로 옳은 것은?","Which entry-eligibility conditions apply to Camellia sinensis teas at The Leafies?","티백이 아닌 잎차여야 하고 천연 재료만 사용하며 온라인으로 구매할 수 있어야 한다","It must be loose leaf rather than a teabag, contain only natural ingredients and be available to buy online","티백 형태여야 하고 인공 향료 사용이 허용되며 오프라인에서만 판매되어야 한다","It must be in teabag form, may use artificial flavouring and must be sold only offline","잎차이기만 하면 인공 재료를 제한 없이 쓸 수 있고 구매 가능 여부는 묻지 않는다","As long as it is loose leaf, artificial ingredients may be used without limit and purchasability is not asked about","온라인으로 구매할 수 없어야 하며 수확한 달은 제출하지 않는다","It must not be available to buy online, and the harvest month is not submitted"],["수상 메달이 붙은 제품을 살 때 메달의 색보다 먼저 검증해야 한다고 설명되는 것은 무엇인가?","When buying a product bearing an award medal, what should be verified before the colour of the medal is considered?","수상한 해와 부문, 그리고 현재 판매 중인 제품이 같은 수확 시기의 같은 로트인지라는 식별 정보의 일치","Whether the award year and category are known and the product on sale is the same lot from the same harvest","메달을 근거로 붙은 가격 프리미엄이 얼마나 큰지","How large the price premium justified by the medal is","포장 디자인이 수상 당시와 같은지 여부만으로 충분하다","Whether the pack design matches that at the time of the award, which is sufficient on its own","상품명이 같으면 모든 생산분이 수상 시료와 동일하다는 보장","The guarantee that, under an identical product name, every production run is identical to the awarded sample"]],"basics-puerh":[["중국 국가표준 GB/T 22111-2008에서 보이차로 정의되는 원료와 생산 범위를 바르게 설명한 것은?","Which statement correctly gives the raw material and production area in the definition of pu'er in China's national standard GB/T 22111-2008?","지리적 표시 보호 범위인 윈난의 11개 시·주 안에서, 그 범위에서 자란 윈난 대엽종 쇄청차를 원료로 만든 차","Tea made within the geographical-indication area spanning 11 prefectures and cities of Yunnan, from sun-dried leaf of Yunnan large-leaf bushes grown in that area","중국 전역에서 자란 소엽종 잎을 윈난 밖에서 압병한 차","Tea pressed outside Yunnan from small-leaf bushes grown anywhere in China","윈난 대엽종 잎을 쓰기만 하면 어느 지역에서 만들어도 지리적 표시 범위 안의 차로 본다","Tea regarded as within the geographical-indication area wherever it is made, as long as Yunnan large-leaf material is used","관능 품질과 숙성 연수 검정을 통과한 제품에만 붙는 품질 등급명이다","A quality grade name given only to products that pass an assay of sensory quality and ageing period"],["생차와 숙차를 하나의 미생물 발효 개념으로 묶으면 분류가 흐려지는 이유는 무엇인가?","Why does grouping raw and ripe pu'er under a single concept of microbial fermentation blur the classification?","생차는 살청·유념·일광건조한 모차를 압병하는 경로이고 숙차는 악퇴 발효를 거치는 경로로 공정 경로가 다르기 때문이다","Because their process pathways diverge: raw pu'er is pressed from leaf that has been fixed, rolled and sun-dried, whereas ripe pu'er passes through pile-fermentation","생차와 숙차 모두 악퇴 발효를 거치며 차이는 압병 모양뿐이기 때문이다","Because both raw and ripe pu'er pass through pile-fermentation and differ only in the shape of pressing","생차만 악퇴 발효를 거치고 숙차는 일광건조만으로 완성되기 때문이다","Because only raw pu'er passes through pile-fermentation while ripe pu'er is finished by sun-drying alone","두 차의 차이는 원료 산지가 아니라 포장 연도 표기뿐이기 때문이다","Because the two teas differ only in the year printed on the pack, not in the origin of the leaf"],["포장에 적힌 연도 하나만으로 오래된 보이차의 가격을 판단할 수 없는 이유는 무엇인가?","Why can the price of an allegedly old pu'er not be judged from a single year printed on the pack?","그 숫자가 수확한 해인지 병차를 압제한 해인지 판매자가 주장하는 숙성 연수인지 구분되지 않으면 가격 판단의 근거로 사용할 수 없기 때문이다","Because if the number does not distinguish the harvest year, the year the cake was pressed and the ageing period claimed by the seller, it cannot serve as a basis for judging price","포장의 연도는 언제나 수확한 해를 뜻하므로 숙성 상태까지 자동으로 확정되기 때문이다","Because a year on the pack always means the harvest year, so the state of ageing is settled automatically","지리적 표시가 개별 제품의 숙성 연수를 보증하므로 연도를 따로 확인할 필요가 없기 때문이다","Because the geographical indication guarantees the ageing period of each product, so the year need not be checked separately","온습도와 냄새 환경 같은 보관 이력은 오래된 차의 가치와 무관하기 때문이다","Because storage history such as temperature, humidity and odour environment is unrelated to the value of an old tea"]],"basics-shelf-life":[["한국의 소비기한은 설정 실험으로 확인한 품질안전한계기간에 안전계수를 적용해 정하는데, 식품의약품안전처가 안내하는 그 설정 지점은 대략 어느 수준인가?","Korea's use-by date is set by applying a safety factor to the quality-and-safety limit period established by testing; at roughly what point does the Ministry of Food and Drug Safety place that setting?","품질안전한계기간의 약 80~90% 지점","About 80 to 90 percent of the quality-and-safety limit period","품질안전한계기간의 약 50~60% 지점","About 50 to 60 percent of the quality-and-safety limit period","품질안전한계기간을 지난 약 110~120% 지점","About 110 to 120 percent, beyond the quality-and-safety limit period","변질이 실제로 시작되는 시점과 정확히 같은 지점","Exactly the point at which spoilage actually begins"],["건조한 찻잎에서 휘발성 향 성분의 소실이 미생물학적 위험보다 먼저 체감되는 경우가 많다는 관찰이, 소비기한을 임의로 연장할 근거가 되지 못하는 이유는 무엇인가?","Why does the observation that loss of volatile aroma compounds in dried leaf is often perceived before any microbiological risk not justify unilaterally extending the use-by date?","품질 저하와 안전성 평가는 서로 다른 종말점을 가지며, 소비기한은 안전성을 기준으로 설정된 표시이기 때문이다","Because quality decline and safety assessment have different endpoints, and the use-by date is a label set by reference to safety","향이 빠진 차에서는 카페인도 함께 사라져 안전성 평가가 무의미해지기 때문이다","Because once aroma has faded the caffeine has also disappeared, making safety assessment meaningless","미생물학적 위험이 향의 소실보다 항상 먼저 체감되기 때문이다","Because microbiological risk is always perceived before aroma loss","소비기한이 개봉 이후의 향 보존까지 보증하기 때문이다","Because the use-by date also guarantees aroma retention after opening"],["소비기한 안의 차라도 습기로 뭉치거나 곰팡이 냄새가 날 때 날짜와 무관하게 폐기하는 것이 타당하다고 보는 이유는 무엇인가?","Why is disposal warranted regardless of the printed date when tea within its use-by date has clumped from moisture or smells mouldy?","표시된 보관 방법을 지킨 미개봉 제품을 전제로 한 검증 구간의 보관 전제가 무너진 신호이기 때문이다","Because it signals that the storage premise of the verified interval, which presupposes an unopened product stored as directed, has failed","기한 안의 차는 어떤 상태에서도 안전하므로 냄새만 제거하면 되기 때문이다","Because tea within its date is safe in any condition, so only the smell needs removing","곰팡이 냄새는 건조한 찻잎이 정상적으로 숙성되고 있다는 신호이기 때문이다","Because a mouldy smell signals that dried leaf is ageing normally","건조식품은 날짜가 지나도 제조사가 확인한 구간 안에 머물기 때문이다","Because a dry food remains within the interval the maker verified even after its date"]],"basics-six-types":[["여섯 종류 분류가 잎의 색이나 산지명이 아닌 수확 후 변환 경로를 묻는 공정 분류학일 때, 그 중심축으로 설명되는 반응은 무엇인가?","If the sixfold classification is a taxonomy of the transformation pathway after plucking rather than of leaf colour or place-name, what reaction is described as its central axis?","세포 구획이 무너져 카테킨이 폴리페놀산화효소와 산소를 만나 퀴논을 거쳐 테아플라빈·테아루비긴으로 중합되는 효소적 산화","Enzymatic oxidation in which disrupted cellular compartmentation brings catechins into contact with polyphenol oxidase and oxygen, generating quinones that polymerise toward theaflavins and thearubigins","열로 효소를 먼저 실활성화해 모든 변환 경로를 차단하는 살청 그 자체","Heat fixation itself, which first inactivates the enzyme and closes every transformation pathway","미생물이 잎 성분을 발효시켜 색과 맛을 바꾸는 과정만이 여섯 종류 전체를 관통한다","Microbial fermentation of leaf compounds alone runs through all six types","잎 표면의 색소가 햇빛에 탈색되면서 최종 수색이 결정되는 과정","The bleaching of leaf-surface pigments by sunlight, which determines the final liquor colour"],["황차의 민황이 흑차나 숙보이차의 미생물 발효와 기전이 다르다고 보는 핵심 이유는 무엇인가?","Why is the yellowing of yellow tea considered mechanistically different from the microbial fermentation of dark tea and ripe pu'er?","살청 이후 따뜻하고 습한 잎을 감싸 두는 동안 일어나는 비효소적 변화가 중심이기 때문이다","Because it centres on non-enzymatic change in warm, moist leaf held after fixation","살청 전에 효소적 산화를 끝까지 진행시켜 테아루비긴을 최대한 만들기 때문이다","Because enzymatic oxidation is driven to completion before fixation to maximise thearubigins","미생물 군집이 잎을 장기간 발효시키는 과정이 중심이기 때문이다","Because prolonged fermentation of the leaf by a microbial community is central to it","일광건조로 수분만 제거해 잎 색이 노랗게 보이기 때문이다","Because sun-drying merely removes moisture and makes the leaf look yellow"],["백차의 긴 위조 중에도 약한 자연 산화가 일어날 수 있다면, 여섯 종류 사이의 경계는 어떻게 이해하는 편이 정확하다고 설명되는가?","If weak natural oxidation can occur even during the prolonged withering of white tea, how are the boundaries between the six types more accurately understood?","산화의 유무라는 이분법보다 개입 시점과 지배적 반응으로 이해해야 한다","Through the timing of intervention and the dominant reaction rather than a binary presence or absence of oxidation","최종 수색이 얼마나 짙은지만으로 계열을 역추정해야 한다","By inferring the family solely from how dark the final liquor is","산지명이 같은 차는 공정과 무관하게 같은 계열로 묶어야 한다","By grouping teas with the same place-name into one family regardless of process","잎의 최종 색이 밝으면 산화가 전혀 없었다고 단정해야 한다","By assuming that a pale final leaf colour proves no oxidation occurred at all"]],"basics-storage":[["건조한 찻잎의 수분 상태를 총수분량보다 정확히 기술하는 지표와, 미국 식품의약품청의 기술지침을 인용한 자료가 미생물 증식이 일어나지 않는다고 정리한 그 지표의 기준은 무엇인가?","What measure describes the moisture state of dried leaf more accurately than total moisture content, and below what value of it does material citing the U.S. Food and Drug Administration's technical guidance summarise that microbial proliferation does not occur?","수분활성도이며, 0.60 아래에서는 미생물 증식이 일어나지 않는다","Water activity; microbial proliferation does not occur below 0.60","총수분량이며, 60% 아래에서는 미생물 증식이 일어나지 않는다","Total moisture content; microbial proliferation does not occur below 60 percent","수분활성도이며, 0.90 아래에서는 미생물 증식이 일어나지 않는다","Water activity; microbial proliferation does not occur below 0.90","상대습도이며, 0.60% 아래에서만 미생물 증식이 일어나지 않는다","Relative humidity; microbial proliferation does not occur only below 0.60 percent"],["수분활성도가 미생물 증식 임계값보다 낮아도 보관 관리가 끝나지 않는 이유는 무엇인가?","Why does storage management not end even when water activity is below the threshold for microbial proliferation?","향의 소실과 산화는 그 임계값보다 훨씬 건조한 조건에서도 서서히 진행돼 미생물학적 안전 기준과 풍미 보존 기준이 일치하지 않기 때문이다","Because aroma loss and oxidation proceed gradually even under much drier conditions than that threshold, so the microbiological safety threshold and the flavour-preservation threshold do not coincide","건조할수록 잎 안에서 새로운 향 성분이 계속 생성되기 때문이다","Because the drier the leaf, the more new aroma compounds keep being generated inside it","산화는 잎이 습기를 머금었을 때만 일어나기 때문이다","Because oxidation occurs only when the leaf has absorbed moisture","미생물학적으로 안전하면 풍미도 무기한 보존되기 때문이다","Because microbiological safety preserves flavour indefinitely"],["용기 속 잎이 절반 이하로 줄었을 때 더 작은 용기로 옮기거나 공기를 빼고 다시 밀봉하는 것이 합리적인 이유는 무엇인가?","Why is it reasonable, once less than half the leaf in a container remains, to transfer it to a smaller container or expel air before resealing?","잎이 줄수록 함께 갇힌 공기의 비율이 커져 산소 노출이 상대적으로 늘어나므로 두부 공간(headspace)을 줄여야 하기 때문이다","Because as the leaf is used up the proportion of trapped air grows and relative oxygen exposure increases, so the headspace should be reduced","잎이 줄면 주변 공기의 상대습도와 평형을 이루려는 움직임이 멈추기 때문이다","Because once the leaf decreases it stops moving toward equilibrium with ambient relative humidity","작은 용기에서는 차갑게 보관한 잎의 결로가 저절로 사라지기 때문이다","Because condensation on chilled leaf disappears by itself in a smaller container","잎이 줄수록 함께 갇힌 공기의 비율이 작아져 산소 노출이 사라지기 때문이다","Because as the leaf decreases the proportion of trapped air shrinks and oxygen exposure disappears"]],"basics-temp-time":[["녹차 추출 연구에서 전체 추출 속도를 지배하는 단계로 보고된 것은 무엇인가?","In green-tea extraction research, what step has been reported as governing the overall extraction rate?","잎 입자 내부에서 성분이 이동하는 입자 내부 확산","Intra-particle diffusion, in which compounds move from inside the leaf particle","물이 잎 표면을 적시는 속도","The speed at which water wets the leaf surface","붓는 순간 열이 다관과 잔의 벽으로 빠져나가는 속도","The speed at which heat escapes into the walls of the pot and cup at pouring","카페인만이 선택적으로 물에 녹아 나오는 속도","The speed at which caffeine alone selectively dissolves into the water"],["온도를 올리는 조작과 시간을 늘리는 조작이 단순히 서로 대체되지 않는 이유는 무엇인가?","Why are raising the temperature and extending the time not simple substitutes for one another?","에피갈로카테킨·에피카테킨·카페인과 갈레이트형 카테킨류처럼 성분마다 온도와 시간에 대한 최적 추출 조합이 달라 쓴맛·떫음·감칠맛의 비율 자체가 바뀌기 때문이다","Because the optimal extraction combinations of temperature and time differ by compound, as with epigallocatechin, epicatechin and caffeine versus galloylated catechins, so the proportions of bitterness, astringency and umami themselves change","모든 성분이 온도와 시간에 정확히 같은 비율로 반응해 총량만 달라지기 때문이다","Because every compound responds to temperature and time in exactly the same proportion, so only the total amount changes","온도를 올리면 시간의 효과가 완전히 사라져 우림 시간을 잴 필요가 없어지기 때문이다","Because raising the temperature completely removes any effect of time, making steeping time irrelevant","시간을 늘리면 카페인만 추출되고 카테킨류는 더 이상 나오지 않기 때문이다","Because extending the time extracts only caffeine while catechins stop emerging"],["관능 검사용 표준 ISO 3103:2019가 잎 2g에 끓는 물 100ml를 붓는 조건에서 홍차·잎녹차·파쇄형 녹차에 각각 규정한 시간과, 그 표준의 목적을 바르게 짝지은 것은?","Under the sensory-testing standard ISO 3103:2019, which specifies 2 g of leaf in 100 ml of freshly boiling water, what times are set for black tea, leafy green tea and fanning green tea, and what is the standard's purpose?","홍차 6분, 잎녹차 5분, 파쇄형 녹차 3분이며, 가장 맛있는 잔을 처방하기보다 변수를 고정해 시료 간 비교 가능성을 확보하려는 통제 설계이다","Six minutes for black tea, five for leafy green tea and three for fanning green tea; it is a control design that holds variables constant for comparability between samples rather than a prescription for the most pleasant cup","홍차 3분, 잎녹차 5분, 파쇄형 녹차 6분이며, 각 차에서 가장 맛있는 잔을 만드는 처방이다","Three minutes for black tea, five for leafy green tea and six for fanning green tea; it is a prescription for making the most pleasant cup of each tea","세 종류 모두 6분으로 같으며, 가정에서 그대로 따라야 하는 맛의 기준이다","Six minutes for all three types; it is a flavour standard to be followed unchanged at home","홍차 6분, 잎녹차 3분, 파쇄형 녹차 5분이며, 잎이 잘게 부서질수록 더 오래 우려야 한다는 원칙을 보여준다","Six minutes for black tea, three for leafy green tea and five for fanning green tea, showing that more broken leaf must be steeped longer"]],"basics-pairing":[["Zhou 등(2025)의 연구에서 갈로일기를 가진 EGCG가 침 단백질 응집을 촉진함으로써 강화된다고 본, 침막의 윤활성 변화와 관련된 촉각적 지각은 무엇인가?","In the study by Zhou and colleagues (2025), EGCG carrying a galloyl group was shown to promote salivary protein aggregation and thereby strengthen which tactile perception linked to changes in the lubricating properties of the salivary film?","떫음(수렴성)","Astringency","쓴맛","Bitterness","단맛","Sweetness","짠맛","Saltiness"],["산미와 염분이 또렷한 음식 뒤에서는 차의 수렴성이 입안을 정돈하는 쪽으로 지각될 수 있음을 고려할 때, 페어링을 설계하면서 가장 먼저 정해야 할 것은 무엇인가?","Given that after food with pronounced acidity or saltiness, a tea's astringency may be perceived as clearing the palate, what should be decided first when designing a pairing?","조화를 지향할지 대비를 지향할지","Whether to aim for harmony or for contrast","단백질과 지방이 많은 음식을 무조건 늘려 수렴성을 완전히 없앨지","Whether to maximise protein- and fat-rich food so as to eliminate astringency entirely","섬세한 꽃향을 가진 차를 음식보다 뒤에 내어 향이 덮이게 할지","Whether to serve a delicately floral tea after the food so that its aroma is covered","음식의 산미와 염분을 모두 제거해 차만 남길지","Whether to remove all acidity and saltiness from the food so that only the tea remains"],["차와 음식의 조합이 실패했을 때, 차종 자체를 원인으로 단정하기 전에 먼저 해야 할 점검은 무엇인가?","When a tea-and-food combination fails, what check should be made before blaming the tea type alone?","추출 강도를 한 단계 바꿔 다시 시험해 보는 것","Retesting the combination at a different extraction strength","훈연·민트 같은 휘발성 향이 강한 재료를 더해 차 향을 가리는 것","Adding ingredients with dominant volatile aroma, such as smoke or mint, to mask the tea's aroma","단백질과 지방이 풍부한 음식을 더해 섬세한 꽃향까지 덮는 것","Adding protein- and fat-rich food so that even a delicate floral aroma is covered","차 이름만 보고 음식의 한 입 강도는 무시하는 것","Going by the tea's name alone and ignoring the intensity of a single bite of the food"]],"basics-health":[["유럽식품안전청(EFSA, 2015)이 임신부를 제외한 일반 성인에 대해, 모든 급원을 합산했을 때 안전성 우려가 제기되지 않는 수준으로 평가한 카페인 하루 섭취량은 얼마인가?","What daily caffeine intake from all sources did the European Food Safety Authority (EFSA, 2015) assess as not raising safety concerns for adults in the general population, excluding pregnant women?","하루 400mg까지","Up to 400 mg per day","하루 200mg까지","Up to 200 mg per day","하루 100mg까지","Up to 100 mg per day","하루 800mg까지","Up to 800 mg per day"],["녹차 카테킨에 관한 EFSA(2018) 평가에서, 보충제로 섭취하는 EGCG에 대해 하루 800mg이라는 수치와 함께 제시된 해석으로 옳은 것은 무엇인가?","In EFSA's (2018) assessment of green tea catechins, which interpretation of the 800 mg per day figure for EGCG taken as a supplement is correct?","그보다 적게 섭취해도 우려가 없는 양이 확정된 것은 아니므로, 안전이 보장되는 경계로 읽어서는 안 된다","Intakes below that level were not established as free of concern, so it should not be read as a guaranteed safe boundary","그 수치 미만이면 간 효소 상승이 일어날 수 없음이 보장된다","Below that figure, a rise in liver enzymes is guaranteed not to occur","전통적으로 우린 녹차 음료와 보충제 캡슐은 노출량이 같아 동일하게 평가된다","Traditionally brewed green tea infusions and supplement capsules have the same exposure and are assessed identically","혈청 트랜스아미나아제 상승은 질병 예방 효과를 입증하는 지표이다","A rise in serum transaminases is an indicator proving a disease-prevention effect"],["차 제품에 질병 예방이나 치료를 암시하는 주장이 붙어 있을 때, EFSA의 안전성 평가들을 근거로 삼는 태도로 옳은 것은 무엇인가?","When a tea product carries claims implying disease prevention or treatment, what is the correct stance toward EFSA's safety assessments as evidence?","그런 주장은 안전성 평가에서 도출되지 않으므로, 근거의 종류와 대상 집단을 따로 확인해야 한다","Such claims do not follow from safety assessments, so the type of evidence and the population studied must be examined separately","일반 성인 기준을 임신 중이거나 약물을 복용 중인 사람에게도 그대로 적용할 수 있다","The general adult reference levels can be applied as they are to people who are pregnant or taking medication","농축 추출물 캡슐은 우린 차와 같은 범주로 취급해도 된다","A concentrated extract capsule may be treated as belonging to the same category as brewed tea","카페인 총량은 차에서 섭취한 양만 계산하면 충분하다","It is enough to count only the caffeine consumed from tea when totalling intake"]],"basics-water":[["Giacomin 등(2023)이 계면 유변학으로 측정한 결과에 따르면, 차 표면에 생기는 막은 무엇으로 이루어져 있는가?","According to measurements by interfacial rheology reported by Giacomin and colleagues (2023), what does the film that forms on a tea surface consist of?","폴리페놀과 수중 이온의 착물","Complexes of polyphenols with ions from the water","잎 표면에서 떨어져 나온 왁스 성분만으로 이루어진 층","A layer made only of wax shed from the leaf surface","카페인이 결정화되어 떠오른 고체 입자","Solid particles of crystallised caffeine","끓이는 과정에서 번식한 미생물 군집","A colony of microbes that multiplied during boiling"],["ISO 3103:2019가 관능 검사용 차액 제조를 표준화한 취지에 따르면, 시료를 비교할 때 잎과 함께 통제해야 평가의 재현성이 확보되는 것은 무엇인가?","In line with the purpose of ISO 3103:2019 in standardising liquor preparation for sensory tests, what must be controlled alongside the leaf when comparing samples if evaluation is to be reproducible?","물과 제조 조건","The water and the preparation conditions","시음자의 개인 취향과 선호 순위","The taster's personal preferences and rankings","차의 산지명과 브랜드 표기","The tea's origin name and brand labelling","건엽의 색만으로 정한 등급 글자","Grade letters determined from dry-leaf colour alone"],["염소 냄새가 강한 수돗물로 차를 우릴 때, 향의 간섭을 줄이기 위한 실무적 조치로 옳은 것은 무엇인가?","When brewing tea with tap water that has a strong chlorine odour, what is the sound practical step for reducing interference with aroma?","끓이기 전에 정수하되, 소독 방식에 따라 끓이기만으로는 충분하지 않을 수 있음을 감안하는 것","Filtering the water before boiling, bearing in mind that depending on the disinfection method, boiling alone may not suffice","같은 물을 반복해 끓여 냄새와 맛을 모두 진하게 만드는 것","Reboiling the same water repeatedly to intensify both odour and taste","미네랄이 전혀 없는 물로 바꿔 맛이 비어 보여도 그대로 두는 것","Switching to water with no minerals at all and leaving it even if the taste seems hollow","경수는 무조건 나쁘고 연수는 무조건 좋다고 규정해 비교 없이 고르는 것","Declaring hard water simply bad and soft water simply good and choosing without comparison"]],"basics-oolong-oxidation":[["주청 과정에서 잎 가장자리가 상해 국소적인 산화가 진행될 때, 우롱차의 최종 산화 수준을 결정하는 공정상의 시점은 언제인가?","When bruised leaf edges undergo local oxidation during the making-green stage, at what point in the process is an oolong's final level of oxidation determined?","살청으로 효소 활성을 멈추는 시점","The point at which fixation stops the enzyme's activity","위조를 시작해 잎을 처음 펼쳐 놓는 시점","The point at which withering begins and the leaves are first spread out","성형이 끝나 잎 모양이 고정되는 시점","The point at which shaping ends and the leaf form is fixed","건조 후 포장해 보관에 들어가는 시점","The point at which the dried tea is packaged and put into storage"],["철관음을 대상으로 한 연구에서 고온 배화 시 증가했다고 보고된, 구운 향과 관련된 성분의 조합은 무엇인가?","In a study of Tieguanyin, which combination of roast-related compounds was reported to increase under high-temperature roasting?","피라진·피롤·푸란","Pyrazines, pyrroles, and furans","카테킨·테아닌·카페인","Catechins, theanine, and caffeine","아미노산·당류·유기산","Amino acids, sugars, and organic acids","엽록소·카로티노이드·안토시아닌","Chlorophyll, carotenoids, and anthocyanins"],["배화가 강한 우롱차를 두고 산화 정도까지 함께 추론하려 할 때, 피해야 할 오판은 무엇인가?","When inferring the degree of oxidation of a heavily roasted oolong, which misjudgement should be avoided?","배화가 강하면 산화도 강하다고 단정하는 것","Assuming that a heavily roasted tea is necessarily heavily oxidised","산화가 약한 차에서 맑은 꽃향이 두드러질 수 있음을 고려하는 것","Considering that a clear floral aroma may stand out in a lightly oxidised tea","첫 우림의 향이 꽃 계열인지 과일 계열인지 나누어 기록하는 것","Recording separately whether the first infusion smells floral or fruity","여운이 구수한지를 산화도와 분리해 적어 두는 것","Noting whether the finish is toasty separately from the degree of oxidation"]],"basics-blending":[["FAO AGRIS에 수록된 TeaPot 연구가, 소매용 차가 여러 등급과 비율의 혼합물인 경우가 많다는 전제에서 제안한 것은 무엇인가?","On the premise that retail teas are often mixtures of grades in various proportions, what did the TeaPot study indexed in FAO AGRIS propose?","계절·공정·품종에서 오는 차이를 상쇄하기 위해 배합 비율을 추정하는 화학계량학적 도구","A chemometric tool for estimating blend recipes to offset differences arising from season, process, and species","단일 산지명으로 블렌드의 맛을 설명하는 명명 체계","A naming system that explains a blend's taste by a single origin name","개성이 부족한 잎을 숨기기 위한 가향 처리법","A flavouring treatment for hiding characterless leaf","원료가 바뀔 때마다 목표 향미를 새로 정하는 방식","A method of resetting the target flavour whenever raw materials change"],["원료의 계절·산지·로트가 달라지는 상황에서도 블렌드의 품질을 평가하는 기준으로 옳은 것은 무엇인가?","Which criterion correctly judges a blend's quality even as season, origin, and lot of the raw material change?","원료가 바뀌어도 같은 인상을 유지하는 재현성과 각 재료가 맡은 기능의 명확성","Reproducibility that maintains the same impression as raw materials change, and clarity in each component's function","재료 목록이 얼마나 화려하게 보이는가","How glamorous the ingredient list looks","단일 산지차처럼 특정 로트의 개성을 그대로 드러내는가","Whether it presents a particular lot's character as it is, like a single-origin tea","가장 비싼 재료의 비율이 가장 높은가","Whether the most expensive ingredient makes up the largest share"],["잎 크기가 크게 다른 재료를 섞어 같은 시간 동안 우릴 때, 추출 속도 차이 때문에 일어나는 현상은 무엇인가?","When materials of very different leaf size are blended and steeped for the same length of time, what happens because of the difference in extraction speed?","작은 잎의 성분이 먼저 지배하게 된다","The smaller leaf's compounds come to dominate first","큰 잎의 성분이 먼저 지배하게 된다","The larger leaf's compounds come to dominate first","잎의 밀도 차이가 사라져 부피로 기록해도 오차가 없어진다","Differences in leaf density disappear, so recording by volume introduces no error","모든 재료가 같은 속도로 우러나 입자 크기를 변수로 볼 필요가 없어진다","All materials infuse at the same speed, so particle size no longer needs to be treated as a variable"]],"basics-coldbrew":[["냉침에서 감칠맛과 단맛의 인상이 상대적으로 도드라지고 쓴맛과 떫음이 뒤로 물러나는 경향이 생기는 추출상의 이유는 무엇인가?","What extraction-related reason explains the tendency in cold brewing for savoury and sweet impressions to stand out relatively while bitterness and astringency recede?","아미노산류는 낮은 온도에서도 비교적 잘 우러나는 반면, 카테킨과 카페인의 추출은 열에 더 크게 의존하기 때문이다","Amino acids infuse relatively well even at low temperature, whereas catechin and caffeine extraction depends more heavily on heat","냉침에서는 모든 성분이 뜨거운 우림보다 균일하게 적게 우러나기 때문이다","Because in cold brewing every compound infuses uniformly less than in hot brewing","긴 침출이 카페인 차이를 항상 완전히 없애기 때문이다","Because long steeping always eliminates any caffeine difference completely","낮은 온도에서는 아미노산이 전혀 우러나지 않기 때문이다","Because amino acids do not infuse at all at low temperature"],["아이오와 주립대 익스텐션(2018)의 안내가 햇볕에 두는 선티를 권장하지 않는 이유는 무엇인가?","Why does the guidance from Iowa State University Extension and Outreach (2018) discourage sun tea left in sunlight?","미생물이 자라기 쉬운 따뜻한 온도에 차가 오래 머무는 조건을 피하기 위해서이다","To avoid conditions in which tea sits for long at warm temperatures favourable to microbial growth","햇볕이 카페인을 모두 분해해 냉침의 의미가 사라지기 때문이다","Because sunlight breaks down all the caffeine, removing the point of cold brewing","냉장고에서 최소 6시간 우려야 향이 무거워지기 때문이다","Because steeping in the refrigerator for at least six hours makes the aroma heavy","선티에서는 아미노산이 카테킨보다 먼저 지배하게 되기 때문이다","Because in sun tea amino acids come to dominate before catechins"],["냉침차의 맛이 약하게 느껴질 때, 변수를 통제하면서 맛을 조정하는 실무적 방법으로 옳은 것은 무엇인가?","When a cold brew tastes weak, what is the sound practical way to adjust the flavour while keeping variables under control?","시간을 무한정 늘리기보다 다음 배치에서 잎 양을 조정하는 것","Adjusting the leaf dose in the next batch rather than extending the time indefinitely","맛이 진해질 때까지 햇볕이 드는 따뜻한 곳에 오래 두는 것","Leaving it for long in a warm, sunny place until the taste strengthens","끈적한 질감이나 시큼한 냄새가 나도 남은 양이 많으면 계속 마시는 것","Continuing to drink it if much remains, even if it has a syrupy texture or sour smell","저녁에 마시는 냉침차는 카페인이 사라졌다고 보고 양과 시각을 조절하지 않는 것","Assuming an evening cold brew has lost its caffeine and not adjusting amount or timing"]],"basics-terroir":[["FAO의 다즐링 사례에서 지리적 기원과 결합해 특유의 향미와 명성을 형성한다고 설명된 요소의 조합은 무엇인가?","In FAO's Darjeeling case, which combination of factors is described as combining with geographical origin to form its distinctive flavour and reputation?","토양 특성, 재배 조건, 전통적인 사람의 기술","Soil characteristics, plantation conditions, and traditional human skills","고도, 산지명의 인지도, 포장 디자인","Altitude, recognition of the origin name, and packaging design","품종명, 등급 글자, 가격대","Cultivar name, grade letters, and price range","토양과 기후만으로 이루어진 자연 조건","Natural conditions consisting of soil and climate alone"],["고도가 높아 기온이 낮고 생장이 느려지면 성분 균형이 달라질 수 있다는 설명을 올바르게 해석한 것은 무엇인가?","Which is the correct interpretation of the explanation that higher altitude, with lower temperatures and slower growth, can change the balance of constituents?","경향에 대한 설명일 뿐, 고도 자체가 품질을 결정한다는 인과 주장은 아니다","It explains a tendency only; it is not the causal claim that altitude itself determines quality","고도가 높을수록 산지명과 관계없이 품질이 보장된다","The higher the altitude, the more quality is guaranteed regardless of origin name","같은 지명 안에서는 품종과 제다 방식이 달라도 결과물이 같다","Within the same place name, results are the same even if cultivar and processing differ","산지 표기는 향미의 원인을 지목하는 최종 답이다","An origin label is the final answer naming the cause of flavour"],["한 잔의 차에서 가공이 기여한 바를 드러내려면, 어떤 대조 비교가 적절한가?","To reveal the contribution of manufacture in a cup of tea, which contrast is appropriate?","같은 산지의 차를 제다 방식만 달리해 비교하는 것","Comparing teas from the same origin that differ only in processing","같은 품종을 다른 산지에서 만든 차를 나란히 마시는 것","Tasting the same cultivar made in different origins side by side","유명 산지라는 이유만으로 프리미엄을 수용하는 것","Accepting a premium merely because the origin is famous","수확 시기와 품종을 읽지 않고 산지명만으로 판단하는 것","Judging by the origin name alone without reading harvest season or cultivar"]],"basics-grades":[["패닝스나 더스트처럼 입자가 작은 차가 온전한 잎보다 짧은 시간에 진하게 우러나는 추출 물리학상의 이유는 무엇인가?","What extraction-physics reason explains why small-particle teas such as fannings and dust infuse strongly in a shorter time than whole leaf?","입자가 작을수록 단위 질량당 표면적이 커져 물과의 접촉이 늘어나기 때문이다","The smaller the particle, the greater the surface area per unit mass and the more contact with water","작은 입자일수록 품질 순위가 높아 성분이 더 많이 들어 있기 때문이다","Because smaller particles rank higher in quality and therefore contain more compounds","온전한 잎은 물과 접촉해도 성분이 우러나지 않기 때문이다","Because whole leaf does not release compounds even in contact with water","등급 글자가 길수록 추출 속도가 빨라지기 때문이다","Because longer grade names make extraction faster"],["ISO 11286:2004가 입자 크기 분석으로 차 등급을 분류하는 방법을 규정하면서 명시한 적용상의 한계는 무엇인가?","What limitation of application does ISO 11286:2004 state while specifying a method for classifying tea grades by particle size analysis?","큰 잎 등급에는 적용되지 않아, 등급 체계 전체를 포괄하지 않는다","It is not applicable to large, leafy grades, so it does not cover the whole grade system","스리랑카산 홍차에만 적용되고 인도산에는 적용되지 않는다","It applies only to Sri Lankan black tea and not to Indian tea","입자 크기가 아니라 향미 순위를 측정하는 표준이다","It is a standard for measuring flavour ranking rather than particle size","OP부터 더스트까지 모든 등급을 빠짐없이 측정한다","It measures every grade from OP to dust without exception"],["OP, BOP 같은 알파벳 등급 체계를 중국·대만·일본차의 품종명과 제다 중심 표기에 그대로 대입할 때 생기는 문제는 무엇인가?","What problem arises when the alphabetic grade system such as OP and BOP is applied directly to the cultivar- and processing-centred labelling of Chinese, Taiwanese, and Japanese teas?","주로 인도와 스리랑카식 홍차 거래에서 발달한 언어를 다른 표기 체계에 적용하는 범주 오류가 생긴다","A category error arises from applying a language developed mainly in the Indian and Sri Lankan black tea trade to a different labelling system","작은 입자의 차를 저급으로 오인하는 오류가 자동으로 사라진다","The error of mistaking small-particle tea for inferior tea automatically disappears","등급이 맛의 우열을 선언하는 지표로 정확히 전환된다","Grade is accurately converted into an index declaring better or worse taste","추출 속도와 용도를 예측하는 정보가 더 풍부해진다","Information for predicting extraction speed and use becomes richer"]],"basics-buying":[["식품의약품안전처의 표시기준에서 소비기한이나 품질유지기한을 원칙으로 하면서도, 발효를 거치는 침출차에 예외적으로 허용되는 날짜 표기는 무엇입니까?","Under South Korea's Ministry of Food and Drug Safety labelling standard, which date marking is exceptionally permitted for infused teas that undergo fermentation, even though a use-by or quality-retention date is the general rule?","제조연월일 표시","A production-date marking","수확연도만의 표시","A harvest-year-only marking","개봉 후 사용 기한의 표시","An after-opening use period marking","판매자가 정한 권장 음용일의 표시","A seller-set recommended drinking date marking"],["ISO 3103:2019가 관능 검사용 차액을 만들 때 잎 양·물·용기·시간을 고정하는 것은 어떤 전제를 제도화한 것입니까?","What premise is institutionalised by ISO 3103:2019 fixing leaf quantity, water, vessel, and time when preparing liquor for sensory tests?","우림 조건이 달라지면 같은 잎에 대한 평가도 달라진다는 전제","The premise that the same leaf is judged differently when brewing conditions change","잎의 등급만 같으면 보관 이력과 무관하게 평가가 일정하다는 전제","The premise that equal leaf grade guarantees a constant judgement regardless of storage history","산지명이 확인되면 우림 조건의 영향은 사라진다는 전제","The premise that a verified origin name removes the effect of brewing conditions","가격이 높을수록 관능 평가 조건을 완화해도 된다는 전제","The premise that higher price justifies relaxing sensory-test conditions"],["차 가격을 중량당 금액만으로 비교하지 않고 합리적으로 환산하려면, 재탕을 포함한 어떤 요소들을 함께 반영해야 합니까?","To compare tea prices rationally rather than by weight alone, which factors, including reinfusions, must be reflected together?","우림 횟수, 실패 확률, 소진 속도를 반영한 기대 효용","Expected utility reflecting number of infusions, probability of failure, and speed of consumption","포장 디자인, 브랜드 인지도, 선물 적합성을 반영한 상징 가치","Symbolic value reflecting packaging design, brand recognition, and suitability as a gift","잎의 크기와 색상만으로 산출한 외관 점수","An appearance score calculated only from leaf size and colour","판매처의 할인율과 배송비만을 합한 최종 결제액","The final payment total combining only the seller's discount rate and shipping fee"]],"basics-price-fakes":[["세계지식재산기구(WIPO)가 설명하는 지리적 표시는 다즐링처럼 명성 있는 산지명과 관련해 어떤 통제 기능을 합니까?","As explained by the World Intellectual Property Organization (WIPO), what control function does a geographical indication serve for a renowned origin name such as Darjeeling?","특정 지역의 품질·명성과 결부된 명칭의 사용을 권리자가 통제하게 한다","It lets right holders control use of a name tied to a place's quality or reputation","산지명을 누구나 자유롭게 쓰되 가격 상한만 정하게 한다","It lets anyone use the origin name freely while only setting a price ceiling","수확 연도와 수상 경력을 자동으로 보증하게 한다","It automatically guarantees harvest year and awards","잎의 맛만으로 원산지를 판정하는 검사법을 제공한다","It provides a test that determines origin from leaf flavour alone"],["비정상적으로 낮은 가격이나 강한 향 같은 개별 신호만으로 차의 위조를 단정할 수 없는 이유는 무엇입니까?","Why can a single signal such as an abnormally low price or a strong aroma not by itself prove that a tea is counterfeit?","재고 처분이나 가향 방식으로도 설명될 수 있기 때문이다","Because it can also be explained by stock clearance or the scenting method","위조품은 언제나 정품보다 비싸게 팔리기 때문이다","Because counterfeit goods are always sold for more than genuine ones","강한 향은 산지 인증을 대신하는 공식 지표이기 때문이다","Because strong aroma is an official indicator that substitutes for origin certification","낮은 가격은 추적 기록이 완벽하다는 뜻이기 때문이다","Because a low price means the traceability records are perfect"],["고가의 숙성 보이차를 결제하기 전에, 로트와 포장 사진 확인에 더해 검증 비용을 낮추기 위해 요구해야 할 이력 정보는 무엇입니까?","Before paying for expensive aged pu-erh, what history information should be requested, in addition to checking the lot and packaging photographs, to lower the cost of verification?","보관 장소와 소유 이전 기록","Storage location and ownership-transfer records","판매자가 기억하는 시음 점수와 추천 우림 횟수","The seller's remembered tasting score and recommended number of infusions","이전 구매자들의 별점과 포장 디자인 평가","Previous buyers' star ratings and packaging-design evaluations","차 이름의 유래와 판매자가 들려주는 산지 이야기","The origin of the tea's name and the seller's story about its region"]],"basics-tea-expo":[["박람회 부스마다 물·온도·잎 양이 다를 때, 부스 간 맛 차이를 품질 서열로 바로 번역하면 안 되는 핵심 이유는 무엇입니까?","When water, temperature, and leaf quantity differ between expo booths, what is the core reason flavour differences between booths must not be translated directly into a quality ranking?","잎 자체의 특성과 우림 조건의 효과를 분리할 수 없기 때문이다","Because the leaf's own character cannot be separated from the effect of brewing conditions","시음용 차는 판매용 차보다 언제나 등급이 낮기 때문이다","Because tasting teas are always lower grade than teas for sale","부스에서는 향만 맡고 맛은 평가할 수 없기 때문이다","Because at booths one can only smell aroma and cannot judge flavour","산지가 다르면 맛 비교 자체가 법적으로 금지되기 때문이다","Because comparing flavours across different origins is legally prohibited"],["박람회에서 연속 시음을 할 때 후반부 시료의 평가가 체계적으로 왜곡될 수 있는 감각적 기전은 무엇입니까?","What sensory mechanism can systematically distort judgements of later samples during consecutive tasting at an expo?","감각 적응과 앞 시료의 잔향이 겹치는 것","Sensory adaptation combined with carryover from the previous sample","시료 수가 많을수록 미각이 비례해 예민해지는 것","Taste becoming proportionally more sensitive as the number of samples grows","물로 입을 헹구면 앞 시료의 향이 더 강하게 남는 것","Rinsing with water making the previous sample's aroma linger more strongly","후반부 부스일수록 우림 조건이 자동으로 표준화되는 것","Brewing conditions automatically becoming standardised at later booths"],["잔향 간섭과 충동 구매를 함께 줄이기 위해 박람회 방문 전에 세워야 할 동선 설계는 무엇입니까?","What route design should be planned before visiting an expo to reduce both carryover interference and impulse buying?","관심 차종과 예산 상한을 정하고 섬세한 차에서 진한 차 순으로 도는 것","Deciding target tea types and a budget ceiling, then moving from delicate to stronger teas","가장 진한 차부터 마셔 미각을 먼저 단련한 뒤 섬세한 차로 가는 것","Drinking the strongest teas first to train the palate before moving to delicate teas","예산은 정하지 않고 마음에 드는 차를 대용량으로 먼저 확정하는 것","Leaving the budget open and confirming favoured teas in bulk first","동선 없이 부스를 무작위로 돌며 시음량을 최대한 늘리는 것","Wandering booths at random without a route and maximising tasting volume"]],"basics-kombucha":[["콤부차의 단맛·산미·탄산·알코올이 고정된 성분이 아니라 계속 이동하는 변수인 이유는 어떤 전환 과정 때문입니까?","Why are kombucha's sweetness, acidity, carbonation, and alcohol variables that keep moving rather than fixed components?","효모와 초산균을 포함한 복합 배양체가 당을 에탄올과 유기산으로 전환하기 때문이다","Because a mixed culture of yeasts and acetic acid bacteria converts sugar into ethanol and organic acids","차 추출물이 병 안에서 스스로 당을 새로 합성하기 때문이다","Because tea extract synthesises new sugar by itself inside the bottle","탄산이 주입되는 순간 모든 성분이 영구히 고정되기 때문이다","Because all components become permanently fixed the moment carbonation is injected","카페인이 산으로 바뀌면서 알코올을 중화하기 때문이다","Because caffeine turns into acid and neutralises the alcohol"],["미국 주류·담배세무역국(TTB)이 콤부차를 주류 규제 대상으로 보는 알코올 도수 기준과, 병입 후 일어날 수 있는 변화는 무엇입니까?","At what alcohol level does the U.S. Alcohol and Tobacco Tax and Trade Bureau (TTB) treat kombucha as subject to alcohol regulation, and what change can occur after bottling?","0.5% 이상이며, 병입 후 발효가 지속되면 도수가 상승할 수 있다","At or above 0.5% alcohol by volume, and continued fermentation after bottling can raise the level","5% 이상이며, 병입 후에는 도수가 반드시 0%로 떨어진다","At or above 5%, and after bottling the level necessarily falls to 0%","0.05% 이상이며, 냉장하면 도수가 두 배로 오른다","At or above 0.05%, and refrigeration doubles the level","도수 기준은 없고, 병입 후 발효는 법적으로 중단된 것으로 본다","There is no alcohol threshold, and fermentation after bottling is legally deemed stopped"],["Kapp과 Sumner의 2019년 체계적 문헌고찰이 콤부차의 건강 효과 주장에 대해 내린 결론은 무엇입니까?","What conclusion did Kapp and Sumner's 2019 systematic review reach about claims of kombucha's health effects?","인체 연구가 극히 제한적이어서 기능성 주장과 음료로서의 평가를 분리해야 한다","Human research is extremely limited, so functional claims must be separated from evaluation as a beverage","대규모 인체 연구로 주요 효능이 모두 확정되었다","Large-scale human studies have confirmed all major effects","동물 연구만으로 인체 효능을 단정할 수 있다","Animal studies alone are enough to assert effects in humans","건강 서사가 강할수록 품질 판단의 근거로 삼아야 한다","The stronger the health narrative, the more it should ground quality judgement"]],"ware-types":[["유약이 있는 도자기와 무유약 토기가 차종 교체와 전용 사용에서 서로 다르게 취급되는 재료적 이유는 무엇입니까?","What material reason explains why glazed porcelain and unglazed clay are treated differently for rotating tea types versus dedicated use?","도자기는 표면 흡착이 적고, 무유약 토기는 기공이 향 성분을 머금을 수 있기 때문이다","Because porcelain adsorbs little at the surface, while pores in unglazed clay can retain aromatic compounds","도자기는 향을 강하게 흡수하고, 무유약 토기는 어떤 향도 머금지 않기 때문이다","Because porcelain strongly absorbs aroma, while unglazed clay retains no aroma at all","두 재료 모두 기공이 없어 사용 방식의 차이는 장식 관습일 뿐이기 때문이다","Because neither material has pores, so the difference in use is merely a decorative custom","무유약 토기는 물을 전혀 머금지 않아 전용 사용이 필요 없기 때문이다","Because unglazed clay holds no water at all, making dedicated use unnecessary"],["ISO 3103:2019가 관능 검사용으로 백색 도자기·유약 토기 용기를 지정하는 사실은 용기에 대해 무엇을 뒷받침합니까?","What does ISO 3103:2019 specifying white porcelain or glazed earthenware vessels for sensory tests support about vessels?","용기 재질과 색이 수색·향 평가의 통제 변수라는 점","That vessel material and colour are control variables in judging liquor colour and aroma","용기 색이 진할수록 수색 평가가 정확해진다는 점","That darker vessel colour makes liquor-colour judgement more accurate","재질이 다르면 같은 차의 향이 법적으로 다른 차로 분류된다는 점","That different materials legally classify the same tea's aroma as a different tea","관능 검사에서는 용기를 무작위로 바꿔야 편향이 줄어든다는 점","That randomly changing vessels in sensory tests reduces bias"],["찻잔을 고를 때 용량과 입술에 닿는 두께를 평소 우리는 양에 맞춰야 하는 이유는 무엇입니까?","Why should a cup's capacity and rim thickness be matched to the amount usually brewed?","한 모금의 양과 온도를 바꿔 과다 우림과 식은 차를 줄일 수 있기 때문이다","Because they change sip size and temperature, helping reduce over-brewing and lukewarm tea","잔이 클수록 잎의 등급이 자동으로 높아지기 때문이다","Because a larger cup automatically raises the leaf grade","두께가 얇을수록 차의 카페인 함량이 줄어들기 때문이다","Because a thinner rim reduces the tea's caffeine content","용량이 클수록 세척 동선이 짧아지기 때문이다","Because larger capacity shortens the washing routine"]],"ware-gongfu-set":[["공부차에서 공도배가 단순한 중간 그릇이 아니라 핵심 장치로 여겨지는 두 가지 기능은 무엇입니까?","What two functions make the fairness pitcher a core device in gongfu brewing rather than a mere intermediate bowl?","먼저 따른 잔과 나중 잔의 농도 차를 제거하고, 잎과 차액을 분리해 과추출을 멈춘다","It removes strength differences between first and last cups and stops over-extraction by separating leaf from liquor","차액을 다시 가열하고, 잎에 물을 보충해 우림을 계속 이어간다","It reheats the liquor and adds water to the leaves to keep extraction going","잔마다 농도를 다르게 만들어 취향 차이를 드러내고, 잎을 차액에 계속 담가 둔다","It makes each cup a different strength to reveal taste differences and keeps leaves soaking in liquor","향을 흡착해 차종군을 나누고, 뜨거운 물의 배출을 막는다","It adsorbs aroma to divide tea families and blocks hot-water drainage"],["유네스코가 2022년 중국의 전통 제다 기법과 관련 사회적 실천을 인류무형문화유산 대표목록에 등재한 맥락에서, 차를 우리는 행위는 어떻게 설명됩니까?","In the context of UNESCO's 2022 inscription of traditional tea processing techniques and associated social practices in China on the Representative List of the Intangible Cultural Heritage of Humanity, how is the act of brewing tea explained?","제다 지식과 손님 접대의 사회적 실천이 결합된 것으로 설명된다","It is explained as tea-making knowledge combined with the social practice of receiving guests","잎의 화학 성분만을 측정하는 실험 절차로 설명된다","It is explained as a laboratory procedure measuring only the leaf's chemical components","기물의 수를 늘리는 수집 문화로 설명된다","It is explained as a collecting culture of increasing the number of utensils","판매 속도를 높이기 위한 상업 기술로만 설명된다","It is explained solely as a commercial technique for increasing sales speed"],["공부차 입문 단계에서 변수 조절의 감각을 가장 빠르게 익히려면 어떤 크기의 기물 하나로 무엇을 기록해야 합니까?","At the entry stage of gongfu brewing, what size of single vessel and what records teach variable control fastest?","100~150ml 안팎의 개완이나 다관 하나로 잎 양과 우림 초수를 기록한다","Record leaf quantity and steeping seconds with one gaiwan or pot of about 100 to 150 ml","500ml 이상의 큰 주전자 하나로 하루 총 음용량만 기록한다","Record only total daily intake with one large kettle of 500 ml or more","잔 여러 개를 번갈아 쓰며 잔의 색상 변화만 기록한다","Alternate several cups and record only changes in cup colour","기물 크기는 정하지 않고 향의 인상만 감성적으로 기록한다","Leave vessel size undecided and record only emotional impressions of aroma"]],"basics-world-milk-tea":[["홍콩 무형문화유산사무소가 2017년 대표목록에 오른 홍콩식 밀크티 제조 기술의 핵심으로 기술한 요소는 무엇입니까?","What elements does Hong Kong's Intangible Cultural Heritage Office describe as the core of the Hong Kong-style milk tea making technique entered on the Representative List in 2017?","찻잎 배합과 끓이기, 천 거름망을 통한 반복 붓기, 무가당 연유 사용","Leaf blending and boiling, repeated pouring through a cloth strainer, and the use of evaporated milk","타피오카 펄과 당도·얼음량 단계화 주문 체계","Tapioca pearls and an ordering system grading sweetness and ice","향신료와 우유를 차와 함께 끓이는 동시 추출·가향","Simultaneous extraction and flavouring by simmering spices and milk with tea","가볍게 우린 홍차에 우유를 더하는 일상 음용 방식","Everyday drinking by adding milk to moderately brewed black tea"],["세계 밀크티의 지역 차이를 취향의 우연이 아니라 기술적 해법의 차이로 읽을 수 있는 근거는 무엇입니까?","On what basis can regional differences among the world's milk teas be read as differences in technical solutions rather than accidents of taste?","보존 가능한 유제품의 형태, 판매 속도, 향신료 자원이 만든 차이이기 때문이다","Because they were shaped by preservable dairy forms, speed of sale, and spice resources","모든 지역이 같은 우유와 같은 가열 방식을 쓰기 때문이다","Because every region uses the same milk and the same heating method","홍차 품종이 지역마다 법으로 고정되어 있기 때문이다","Because black tea cultivars are legally fixed for each region","단맛의 조정 폭이 지역 정체성과 무관하기 때문이다","Because the width of sweetness adjustment is unrelated to regional identity"],["어떤 지역식이든 밀크티용 차를 스트레이트로 마실 때와 다르게 설계해야 하는 공통 원리와 그 이유는 무엇입니까?","What common principle governs designing tea for milk tea differently from tea drunk straight, in every regional style, and why?","우유가 차 향을 희석하고 지방이 떫음을 완화하므로 차를 더 진하게 설계한다","Design the tea stronger, because milk dilutes tea aroma and fat softens astringency","우유가 차 향을 증폭하므로 차를 더 연하게 설계한다","Design the tea weaker, because milk amplifies tea aroma","지방이 떫음을 강화하므로 우림 시간을 최소로 줄인다","Minimise steeping time, because fat intensifies astringency","단맛을 먼저 확정하면 차의 농도는 결과에 영향을 주지 않는다","Fix sweetness first, because tea strength does not affect the result"]],"basics-matcha-grades":[["일본 농림수산성과 일본차업중앙회의 표시기준이 말차로 정의하는 원료와 가공 방식은 무엇입니까?","What raw material and processing method do Japan's Ministry of Agriculture, Forestry and Fisheries and the Japan Tea Central Association's labelling standard define as matcha?","수확 전 약 2~3주간 차광 재배한 잎을 찌고 비비지 않고 말린 덴차를 곱게 간 가루","The fine powder of tencha — leaf shade-grown for about two to three weeks before harvest, steamed, and dried without rolling — milled fine","차광 없이 재배한 잎을 비벼 말린 뒤 거칠게 부순 가루","Coarsely crushed powder of leaf grown without shading, rolled, and dried","홍차를 발효시킨 뒤 우유와 섞어 건조한 가루","Powder made by fermenting black tea, mixing it with milk, and drying it","어떤 녹차든 분말로 만들면 원료와 무관하게 말차로 정의된다","Any green tea made into powder is defined as matcha regardless of raw material"],["말차 포장에 적힌 세레모니얼·프리미엄·컬리너리 같은 표기를 해석할 때 주의해야 할 점은 무엇입니까?","What caution applies when interpreting labels such as ceremonial, premium, and culinary on matcha packaging?","공적 등급제가 아니라 판매자가 음용·라테·제과 용도를 나누는 표현이라, 동일 표기라도 원료와 제분 수준이 크게 다를 수 있다","They are not an official grading system but seller expressions dividing use among drinking, lattes, and baking, so identical labels can cover widely different raw material and milling levels","국가 기관이 원료와 제분 수준을 동일하게 보증하는 공적 등급이다","They are official grades by which a state body guarantees identical raw material and milling levels","표기가 같으면 산지와 제조일이 달라도 품질이 동일하다고 봐야 한다","Identical labels mean identical quality even if origin and production date differ","컬리너리 표기는 물에 풀어 마시는 용도에만 허용되는 법적 명칭이다","Culinary is a legal name permitted only for matcha whisked with water"],["Kochman 등의 2021년 총설에 따르면, 말차 잎의 차광 재배가 색과 감칠맛으로 이어지는 화학적 근거는 무엇입니까?","According to Kochman and colleagues' 2021 review, what is the chemical basis by which shade-growing matcha leaf leads to its colour and umami?","테아닌·카페인·엽록소 등 생리활성 성분의 축적이 촉진된다","Accumulation of bioactive compounds including theanine, caffeine, and chlorophyll is promoted","엽록소가 분해되어 색이 옅어지고 감칠맛 성분이 사라진다","Chlorophyll breaks down, fading the colour and removing umami compounds","차광이 잎의 모든 성분을 균일하게 감소시켜 맛이 평평해진다","Shading uniformly reduces all leaf compounds, flattening the flavour","색과 감칠맛은 재배 조건과 무관하게 제분 속도만으로 결정된다","Colour and umami are determined only by milling speed, unrelated to cultivation conditions"]],"culture-britain":[["애프터눈티에서 짭짤한 음식부터 시작해 마지막 코스로 옮겨 가는 진행이 차 맛과 사교 양면에서 노리는 효과는 무엇인가?","What effect does the progression from savoury food to the final course in afternoon tea aim for, in both taste and social terms?","단맛이 홍차의 수렴성을 가리는 시점을 늦추고 대화를 길게 유지한다","It delays the point at which sweetness masks the astringency of black tea and prolongs conversation","카페인이 음식에 흡수되는 것을 막아 차의 각성 효과를 없앤다","It prevents caffeine from being absorbed with food, removing the tea's stimulating effect","뜨거운 차가 식기 전에 단맛으로 쓴맛을 완전히 덮어 버린다","It completely covers bitterness with sweetness before the hot tea cools","손님마다 먹는 속도를 강제로 맞춰 식사 시간을 최대한 줄인다","It forces every guest to eat at the same pace so the meal ends as quickly as possible"],["대영박물관의 설명에서 1840년 무렵 제7대 베드퍼드 공작부인 애나 마리아 러셀이 차와 빵·케이크를 청한 직접적인 배경은 무엇인가?","In the British Museum's account, what was the immediate background to Anna Maria Russell, seventh Duchess of Bedford, asking for tea with bread and cake around 1840?","점심과 늦은 저녁 사이의 긴 공백을 메울 간식이 필요했다","She needed refreshment to bridge the long gap between luncheon and a late dinner","공장 노동자들의 짧은 휴식 시간을 제도화할 필요가 있었다","She needed to institutionalise a short break for factory workers","차에 대한 세금이 폐지되어 남은 재고를 소비해야 했다","A tea tax had been abolished and surplus stock had to be consumed","호텔들이 예약 상품을 만들면서 공작부인에게 시연을 요청했다","Hotels creating a bookable product asked the duchess to demonstrate it"],["스콘에 잼과 클로티드 크림을 얹는 순서가 지역마다 다른 현상을 어떻게 해석하는 편이 정확한가?","How does the deep text interpret the regional difference in the order of adding jam and clotted cream to a scone?","우열의 문제가 아니라 지역 정체성이 식탁 위에서 수행되는 사례다","It is not a contest with a correct winner but a case of regional identity performed at the table","도자기를 보호하기 위한 온도 관리 규칙이 지역별로 굳어진 결과다","It is the result of temperature-control rules for protecting porcelain hardening differently by region","식품 위생 규정이 지역마다 달라 생긴 법적 차이다","It is a legal difference arising from food-hygiene regulations varying by region","크림의 지방 함량이 높아 잼보다 먼저 바르는 쪽이 과학적으로 옳다","Because cream is high in fat, applying it before jam is scientifically correct"]],"culture-china-gongfu":[["2022년 유네스코 등재가 보여 주는 공부차 가치의 핵심으로 강조되는 것은 무엇인가?","What does this account emphasise as the core value of gongfu cha shown by the 2022 UNESCO inscription?","특정 다구의 소유가 아니라 재배·제다·음용을 잇는 지식 체계다","Not ownership of particular utensils but a body of knowledge linking cultivation, processing and drinking","무술 수련과 결합한 신체 단련법으로서의 희소성이다","Its rarity as a form of physical training combined with martial arts practice","한 번의 추출로 농도를 정확히 고정하는 표준화된 기술이다","A standardised technique for fixing strength precisely in a single extraction","여섯 범주 가운데 우롱차 하나만을 대표로 삼는 전문성이다","Specialisation in oolong alone as the representative of the six categories"],["공부차 추출의 합리적인 출발점과 그 조건을 조정할 때 살펴야 할 잎의 변수 조합으로 옳은 것은?","Which combination gives a reasonable starting point for gongfu extraction and the leaf variables to consider when adjusting it?","물 100ml당 찻잎 5~7g, 첫 우림 10~30초를 잎의 산화도와 압축 정도에 따라 조정한다","5–7 grams of leaf per 100 ml of water and a first infusion of 10–30 seconds, adjusted for the leaf's oxidation and compression","물 100ml당 찻잎 2~3g, 첫 우림 60~90초를 잔의 크기에 따라 조정한다","2–3 grams of leaf per 100 ml of water and a first infusion of 60–90 seconds, adjusted for cup size","물 100ml당 찻잎 10~12g, 첫 우림 3~5초를 물의 경도에만 따라 조정한다","10–12 grams of leaf per 100 ml of water and a first infusion of 3–5 seconds, adjusted only for water hardness","물 100ml당 찻잎 5~7g, 첫 우림 3분 이상을 잎의 가격에 따라 조정한다","5–7 grams of leaf per 100 ml of water and a first infusion of over three minutes, adjusted for the leaf's price"],["세차를 모든 차종에 일률적으로 적용하지 말고 차종에 따라 생략 여부를 판단해야 하는 이유는 무엇인가?","Why should rinsing not be applied uniformly to every tea, but decided according to tea type?","섬세한 녹차나 백차에서는 향의 첫 층을 버릴 수 있기 때문이다","With delicate green or white teas it may discard the first layer of aroma","세차를 하면 잎의 카페인이 완전히 제거되어 각성 효과가 사라지기 때문이다","Rinsing completely removes the leaf's caffeine, so the stimulating effect disappears","세차한 잎은 산화가 급격히 진행되어 홍차로 변하기 때문이다","Rinsed leaves oxidise rapidly and turn into black tea","공도배를 쓰면 세차의 농도 편차 해소 기능이 중복되기 때문이다","Using a fairness pitcher duplicates rinsing's function of evening out strength"]],"culture-japan-sado":[["센노 리큐의 와비 미학에서 절제가 수행하는 기능으로 설명되는 것은 무엇인가?","What function of restraint in Sen no Rikyu's wabi aesthetic does this account describe?","계절·도구·몸짓의 선택을 좁혀 참석자의 주의를 한 사발에 집중시킨다","By narrowing the choices of season, utensils and gesture, it concentrates attention on a single bowl","빈곤한 생활을 재현해 참석자에게 검소함을 강제로 체험시킨다","It re-enacts a life of poverty, forcing guests to experience frugality","화려한 수입 다구의 가치를 높이기 위해 배경을 비워 둔다","It empties the background to raise the value of splendid imported ware","주인의 권위를 드러내기 위해 손님의 선택지를 모두 없앤다","It removes all of the guest's choices to display the host's authority"],["일본 다도에서 주인과 손님의 역할이 엄격히 나뉘어 보이는 이유를 어떻게 재해석하는 편이 맞는가?","How does this account reinterpret why the roles of host and guest in Japanese sado appear so strictly divided?","서로의 움직임을 예측 가능하게 만들어 침묵과 관찰이 가능한 공간을 확보하기 때문이다","It makes each person's movements predictable and thereby secures a space for silence and observation","신분 서열을 과시해 손님이 주인에게 복종하도록 하기 때문이다","It displays rank so that the guest submits to the host","동작을 통일해 다도를 대량으로 가르치기 쉽게 하기 때문이다","It standardises movement so sado can be taught to large groups easily","값비싼 도구를 손님이 만지지 못하게 막기 위한 장치이기 때문이다","It is a device to stop guests from touching expensive utensils"],["일본 정부가 다도의 정신적 골격으로 소개하는 구성은 무엇인가?","What composition does the Government of Japan present as the spiritual framework of sado?","화·경·청·적의 네 원칙과 일기일회","The four principles of wa, kei, sei and jaku together with ichigo ichie","화·경·청·적의 네 원칙과 와비사비","The four principles of wa, kei, sei and jaku together with wabi-sabi","일기일회와 다섯 가지 오행의 조화","Ichigo ichie together with harmony of the five elements","청·적·공·무의 네 원칙과 일기일회","The four principles of sei, jaku, ku and mu together with ichigo ichie"]],"culture-korea":[["『삼국사기』의 기록을 근거로 흥덕왕 3년의 사건만을 한국 차 문화의 절대적 시작으로 보지 말아야 하는 이유는 무엇인가?","Based on the Samguk sagi record, why should the event of King Heungdeok's third year not be treated as the absolute beginning of Korean tea culture?","선덕여왕 때부터 차가 있었고, 828년은 대렴이 가져온 종자를 지리산에 심어 성행한 시점이기 때문이다","Tea already existed in Queen Seondeok's time, and 828 was when seeds brought by Daeryeom were planted on Mount Jiri and tea flourished","828년 이전의 기록은 모두 차가 아닌 약초에 관한 것이기 때문이다","All records before 828 concern medicinal herbs rather than tea","대렴이 가져온 것은 종자가 아니라 완성된 차 제품이었기 때문이다","What Daeryeom brought was finished tea products, not seeds","지리산에 심은 종자가 자라지 못해 재배가 수백 년 뒤에야 시작됐기 때문이다","The seeds planted on Mount Jiri failed to grow, so cultivation began only centuries later"],["2017년 하동 화개면 전통 차 농업의 FAO 지정이 확장한 보전의 범위는 무엇인가?","What did the 2017 FAO designation of the traditional tea agrosystem of Hwagae-myeon in Hadong extend preservation to cover?","다례의 미학뿐 아니라 산지 경관과 재배 지식까지 보전 대상으로 삼았다","Beyond the aesthetics of darye, it made the producing landscape and cultivation knowledge itself objects of preservation","다례 도구 제작 기술을 무형문화유산으로만 한정해 보전했다","It limited preservation to the craft of making darye utensils as intangible heritage","차 수출 물량을 늘리기 위한 상업적 인증으로 범위를 넓혔다","It broadened the scope into a commercial certification for increasing tea exports","고려 궁중 의례의 복원만을 보전 목표로 삼았다","It made restoration of Goryeo court rites the sole goal of preservation"],["우전·세작·중작·대작이라는 채엽 시기 구분을 구매 판단에 적용할 때 경계해야 할 오해와 그 근거는 무엇인가?","When applying the picking-time grades ujeon, sejak, jungjak and daejak to buying decisions, what misunderstanding does this account warn against, and on what grounds?","절대적 품질 서열이 아니며, 늦게 딴 잎도 구수함과 농도에서 장점을 가질 수 있다","They are not an absolute hierarchy of quality, and later-picked leaves can offer advantages in roasted depth and body","이른 잎일수록 카페인이 없어 누구나 마실 수 있다는 오해다","The misunderstanding is that earlier leaves contain no caffeine and suit everyone","늦게 딴 잎은 향이 섬세해 가격이 항상 더 높다는 오해다","The misunderstanding is that later-picked leaves are more delicate and always pricier","채엽 시기보다 포장 디자인이 품질을 결정한다는 오해다","The misunderstanding is that packaging design determines quality more than picking time"]],"culture-morocco":[["모로코 아타이의 풍미 구조가 성립하는 재료와 기전의 조합으로 옳은 것은?","Which combination of ingredients and mechanism establishes the flavour structure of Moroccan atay?","단단히 말린 중국 건파우더 녹차의 떫은맛을 스피어민트의 청량감과 강한 단맛이 감싼다","Fresh spearmint and pronounced sweetness wrap the astringency of tightly rolled Chinese gunpowder green tea","토착 허브차의 쓴맛을 페퍼민트를 오래 끓인 풀내가 덮는다","The grassy note of long-boiled peppermint covers the bitterness of an indigenous herbal tea","가루 녹차의 감칠맛을 우유와 설탕이 부드럽게 중화한다","Milk and sugar gently neutralise the umami of powdered green tea","발효 홍차의 무게감을 레몬의 산미가 가볍게 덜어 낸다","Lemon acidity lightens the weight of fermented black tea"],["아타이를 마지막에 높이 들어 가늘게 따르는 동작의 물리적·감각적 효과는 무엇인가?","What is the physical and sensory effect of the final high, thin pour of atay?","공기가 섞여 거품이 생기고 차가 약간 식어 뜨거운 단맛과 민트 향이 한꺼번에 몰리지 않는다","Air is incorporated to form foam and the tea cools slightly, so hot sweetness and mint aroma do not arrive all at once","찻잎이 잔으로 넘어가는 것을 막아 농도가 더 진해진다","It stops leaves passing into the glass, making the strength greater","설탕이 바닥에 가라앉아 단맛이 거의 느껴지지 않게 된다","Sugar settles to the bottom so sweetness is barely perceptible","민트 향이 증발해 차 본래의 떫은맛만 남는다","Mint aroma evaporates, leaving only the tea's original astringency"],["세 잔을 삶·사랑·죽음에 비유한 속담을 어떻게 이해하는 편이 맞는가?","How does this account say the proverb likening three glasses to life, love and death should be understood?","모든 자리에서 강제되는 규칙이 아니라 같은 주전자에서 맛이 변해 가는 시간을 서사로 조직한 민속적 해석이다","Not a rule enforced at every gathering but a folk narrative organising the changing taste of one pot over time","손님은 반드시 세 잔을 마셔야 한다는 환대의 법적 의무다","A legal duty of hospitality requiring the guest to drink exactly three glasses","잔마다 설탕의 양을 세 단계로 줄이라는 제조 지침이다","A preparation instruction to reduce sugar in three stages, glass by glass","주전자를 세 번 끓여야 한다는 위생상의 규칙이다","A hygiene rule requiring the pot to be boiled three times"]],"culture-russia":[["사모바르를 단순한 보온 기물이 아니라 사회적 인프라로 보는 근거는 무엇인가?","What is the basis for seeing the samovar not as a mere heating vessel but as social infrastructure?","물을 오래 뜨겁게 유지해 사람들이 식탁 둘레에 머무는 시간을 연장했기 때문이다","By keeping water hot for a long time, it extended the time people remained around the table","차르의 궁전에서만 사용되어 권위의 상징이 됐기 때문이다","It was used only in the tsar's palace and became a symbol of authority","한 번 우려낸 차를 빠르게 식혀 회전을 높였기 때문이다","It cooled a single brewing quickly, increasing turnover","대상 무역의 운송 수단으로 쓰이며 차를 시베리아 너머로 날랐기 때문이다","It served as transport in caravan trade, carrying tea across Siberia"],["농축차 자바르카를 따로 두는 방식이 만든 음용 체계의 핵심은 무엇인가?","What is the core of the drinking system created by keeping the strong concentrate zavarka separate?","뜨거운 물의 상시 공급과 결합해 각 음용자가 농도를 개별 조정할 수 있다","Combined with a constant supply of hot water, each drinker can adjust strength individually","주인이 정한 농도를 모든 손님이 동일하게 마시게 된다","Every guest drinks the same strength set by the host","농축차를 식혀 두어 떫은맛을 키우는 재가열이 필요해진다","The concentrate is kept cold, requiring reheating that heightens astringency","설탕을 처음부터 많이 넣어 단맛을 한 번에 고정한다","Much sugar is added at the start, fixing sweetness in one go"],["금속공업 도시 툴라가 사모바르의 대명사가 된 역사적 단서로 기록은 무엇인가?","What record does this account cite as the historical clue to the metalworking city of Tula becoming synonymous with the samovar?","1778년 리시친 형제의 작업장이 기록상 초기 사모바르 제작 사례로 남았다","The Lisitsyn brothers' workshop of 1778 remains an early documented case of samovar making","1638년 캬흐타 상인 길드가 툴라에 첫 사모바르 공장을 세웠다","In 1638 the Kyakhta merchants' guild built the first samovar factory in Tula","1778년 차르가 툴라를 황실 전용 다구 제작지로 지정했다","In 1778 the tsar designated Tula as the imperial maker of tea utensils","리시친 형제가 몽골에서 사모바르 원형을 들여와 복제했다","The Lisitsyn brothers imported a samovar prototype from Mongolia and copied it"]],"culture-taiwan":[["대만 차·음료작물개량장의 기준에서 고산차라는 표지가 가리키는 것은 무엇인가?","By the criterion of Taiwan's Tea and Beverage Crops Improvement Station, what does the label high-mountain tea indicate?","품종명이 아니라 해발 1,000m를 넘는 차원의 재배 환경 범주다","Not a cultivar name but a category of growing environment for gardens above 1,000 metres","해발과 무관하게 특정 품종으로 만든 우롱차의 이름이다","The name of an oolong made from a specific cultivar regardless of altitude","배화가 강한 동정우롱만을 가리키는 공정상의 등급이다","A processing grade referring only to heavily roasted Dong Ding oolong","벌레 먹은 잎에서 꿀 같은 향이 나는 차의 통칭이다","A general term for teas with honey-like aroma from insect-bitten leaves"],["고도만으로 대만 우롱차의 품질을 단정하면 지워 버리게 되는 변수 조합은 무엇인가?","Which combination of variables is erased if Taiwanese oolong quality is judged by altitude alone?","산화도와 배화, 그리고 수확 시기","Oxidation, roasting and harvest timing","잔의 재질과 문향배의 높이","Cup material and the height of the aroma cup","산지명의 인지도와 포장의 가격","Fame of the place name and packaging price","우림 횟수와 회감의 지속 시간","Number of infusions and duration of hui gan"],["여러 번 우려도 향이 이어지는지와 함께 잎의 밀도와 제다의 완성도를 가늠할 때 함께 봐야 할 것은 무엇인가?","Alongside whether aroma persists over many infusions, what does this account say to observe when gauging leaf density and processing quality?","삼킨 뒤 목에서 단맛이 되돌아오는 회감이 얼마나 이어지는지","How long hui gan, the sweetness returning in the throat after swallowing, lasts","첫 잔의 색이 얼마나 짙고 붉게 나타나는지","How dark and red the colour of the first cup appears","거품이 잔 표면에 얼마나 오래 남아 있는지","How long foam remains on the surface of the cup","잎이 물 위로 떠오르는 속도가 얼마나 빠른지","How quickly the leaves float to the surface of the water"]],"culture-turkiye":[["2022년 아제르바이잔과 공동으로 신청해 유네스코 인류무형문화유산 대표목록에 등재된 차이 문화의 공식 명칭이 강조하는 세 가지는 무엇인가?","What three things does the official title emphasise of the Culture of Çay inscribed in 2022 on UNESCO's Representative List, nominated jointly with Azerbaijan?","정체성·환대·사회적 교류의 상징","A symbol of identity, hospitality and social interaction","영양·기호·수출 경쟁력의 상징","A symbol of nutrition, preference and export competitiveness","재배·제다·유통 기술의 상징","A symbol of cultivation, processing and distribution techniques","종교 의례·금욕·침묵 수행의 상징","A symbol of religious rite, abstinence and silent practice"],["튤립 모양 유리잔의 형태와 작은 용량이 각각 수행하는 기능은 무엇인가?","What functions do the tulip-shaped glass's form and its small volume each perform?","붉은 빛깔을 드러내 농도를 눈으로 확인하게 하고, 자주 다시 채우는 순환을 만든다","It reveals the red colour so strength can be judged visually, and creates a cycle of frequent refilling","열을 가두어 차를 오래 뜨겁게 유지하고, 한 번에 많이 마시게 한다","It traps heat to keep tea hot for long, and lets one drink a large amount at once","거품을 만들어 향을 가두고, 잔을 비우는 속도를 늦춘다","It creates foam that traps aroma, and slows the pace of emptying the glass","농축액과 물을 잔 안에서 분리해 층을 유지하게 한다","It keeps concentrate and water separated in layers inside the glass"],["각설탕으로 단맛을 조절하고 우유를 넣지 않는 튀르키예 차이의 관행을 어떤 선택으로 해석하는 편이 맞는가?","How does this account interpret the Turkish çay practice of adjusting sweetness with sugar cubes and not adding milk?","홍차 본래의 색과 수렴성을 유지하려는 선택이다","A choice preserving the black tea's original colour and astringency","우유가 귀했던 시절의 결핍이 굳어진 관습이다","A custom hardened from an era when milk was scarce","설탕 섭취를 줄이기 위한 건강 정책의 결과다","The result of a health policy to reduce sugar intake","농도를 눈으로 확인할 수 없게 감추려는 선택이다","A choice to hide strength so it cannot be judged visually"]],"basics-yanghu":[["오래 사용한 자사호와 주니호 표면에서 추출한 방수성 피막을 기체 크로마토그래피-질량분석으로 살펴본 연구(Chung 등, 2015)에서, 피막의 주성분으로 확인된 것은 무엇인가?","In the study (Chung et al., 2015) that extracted the water-resistant film from well-used zisha and zhuni pots and analysed it by gas chromatography-mass spectrometry, what was the film mainly composed of?","지방산과 직쇄형 탄화수소이며, 특히 팔미트산과 스테아르산이 풍부했다","Fatty acids and linear hydrocarbons, particularly rich in palmitic acid and stearic acid","카테킨과 카페인이며, 특히 에피갈로카테킨 갈레이트가 풍부했다","Catechins and caffeine, particularly rich in epigallocatechin gallate","테아닌과 아미노산이며, 특히 글루타민이 풍부했다","Theanine and amino acids, particularly rich in glutamine","탄산칼슘과 규산염이며, 특히 석영 결정이 풍부했다","Calcium carbonate and silicates, particularly rich in quartz crystals"],["자사·주니·스테인리스강·도자기·유리·플라스틱 여섯 재질로 우롱차를 우려 비교한 연구(Liao 등, 2018)의 결과를 바르게 설명한 것은?","Which statement correctly describes the study (Liao et al., 2018) that brewed oolong tea in six materials - zisha, zhuni, stainless steel, ceramic, glass and plastic - and compared the infusions?","자사와 주니의 차에서 일부 성분이 높고 카페인과 휘발성 화합물이 낮은 경향이 있었지만, 스테인리스강과의 차이가 모두 통계적으로 유의하지는 않았다","The zisha and zhuni infusions tended to contain more of some catechins and less caffeine and fewer volatile compounds, but not every difference from stainless steel was statistically significant","자사와 주니의 차에서 모든 성분이 다른 재질보다 통계적으로 유의하게 높았다","Every measured compound was statistically significantly higher in the zisha and zhuni infusions than in all other materials","여섯 재질 사이에서 어떤 성분 차이도 전혀 나타나지 않았다","No compositional differences appeared among the six materials at all","플라스틱으로 우린 차에서 향기 성분이 가장 풍부하게 나타났다","The infusion brewed in plastic showed the richest volatile compounds"],["본산주 자사 도자기를 분석한 연구(Lin 등, 2021)가 보고한 구조와, 그 구조만으로 알 수 없는 것을 바르게 짝지은 것은?","Which pairing correctly gives the structure reported for Benshanzhu zisha ceramic (Lin et al., 2021) and what that structure alone cannot tell us?","소성 뒤 적철석과 비정질상이 많고 나노미터에서 마이크로미터 크기의 얇은 기공이 흩어져 있으나, 기공이 많다는 사실만으로 향의 흡착량이나 다음 우림으로의 방출량은 계산할 수 없다","After firing it contains abundant hematite and amorphous phase with dispersed thin pores from nanometres to micrometres, but pore abundance alone cannot calculate how much aroma is adsorbed or later released into a brew","소성 뒤 유약층이 표면을 완전히 덮어 기공이 전혀 없으므로, 향이 흡착될 자리 자체가 없다","After firing a glaze layer covers the surface completely with no pores at all, so there is nowhere for aroma to adsorb","기공이 클수록 향을 더 많이 흡착하므로, 기공 크기만 재면 다음 우림의 향 강도를 정확히 예측할 수 있다","Larger pores adsorb more aroma, so measuring pore size alone predicts the next brew's aroma strength exactly","적철석이 차의 카페인을 분해하므로, 오래 쓴 호일수록 카페인이 크게 줄어든다","Hematite breaks down the tea's caffeine, so a longer-used pot greatly reduces caffeine"]],"basics-zisha-shapes":[["흔히 도는 '원형 다관 27종' 같은 목록에 대해 바르게 설명한 것은?","Which statement correctly describes the widely circulated lists of '27 classic round shapes'?","어떤 모양을 한 종으로 셀지는 시대와 책마다 달라, 고정된 공식 목록은 아니다","What counts as one shape varies by period and book, so there is no single fixed official list","청나라 황실이 공인한 공식 목록이라 지금도 그대로 따른다","It is an official list authorised by the Qing imperial court and is still followed as such","국제표준화기구(ISO)가 정한 분류라 나라마다 같다","It is a classification set by the International Organization for Standardization (ISO), identical in every country","의흥의 모든 공방이 같은 27종만 제작하기로 합의한 목록이다","It is a list on which every Yixing workshop has agreed to make only those 27 shapes"],["화남 지역의 공부차 문화와 함께 생겨난 작은 호인 수평호의 이름은 어디에서 왔는가?","Where does the name of the Shuiping, the small pot born of southern China's gongfu tea culture, come from?","주둥이 끝과 손잡이 위쪽과 입구 테두리가 한 수평선에 놓인다고 해서 붙은 이름이다","It is named because the spout tip, the top of the handle and the rim of the mouth sit on one level line","물에 띄우면 수평을 유지하며 가라앉지 않아서 붙은 이름이다","It is named because it floats level on water without sinking","바닥이 완전히 평평해 어느 탁자에서도 흔들리지 않아서 붙은 이름이다","It is named because its completely flat base never rocks on any table","뚜껑을 열면 물이 수평으로 고여 넘치지 않아서 붙은 이름이다","It is named because water pools level inside without spilling when the lid is opened"],["서시호와 문단호처럼 서로 닮은 기형을 고를 때, 이름만으로 판단하면 안 되는 이유와 대신 봐야 할 것을 바르게 짝지은 것은?","When choosing between similar shapes such as Xishi and Wendan, which pairing correctly gives why the name alone is unreliable and what to look at instead?","판매처마다 이름이 엇갈리기도 하므로, 몸통의 비례와 주둥이·손잡이의 붙임새를 함께 보는 편이 정확하다","Sellers sometimes name them inconsistently, so judging by the proportions of the body and how the spout and handle join it is more reliable","이름이 시대마다 바뀌어 왔으므로, 호의 무게만 재면 시대와 가치를 알 수 있다","Names have changed over time, so weighing the pot alone reveals its age and value","두 기형은 원래 같은 호를 가리키므로, 색상만 보고 고르면 된다","The two names originally refer to the same pot, so colour alone is enough to choose by","이름은 작가가 임의로 붙이므로, 용량이 큰 쪽이 항상 더 오래된 호이다","Names are assigned arbitrarily by makers, so the larger-capacity pot is always the older one"]]};

  /* 2026-12-11 CHOI: 한두 번 풀면 중복이 많다는 지적 — 최근 출제된
     문제은행 항목·품종·용어를 기기에 기록해 다음 회차에서 피합니다. */
  var EXAM_RECENT_KEY = "teakipedia.examRecent.v1";
  function examRecentLoad() {
    try {
      var raw = localStorage.getItem(EXAM_RECENT_KEY);
      var data = raw ? JSON.parse(raw) : null;
      if (data && typeof data === "object") {
        return { bank: data.bank || {}, teas: data.teas || [], terms: data.terms || [], culture: data.culture || [] };
      }
    } catch (e) { /* 저장소를 못 쓰는 환경에서는 기록 없이 출제 */ }
    return { bank: {}, teas: [], terms: [], culture: [] };
  }
  function examRecentSave(recent, qs) {
    qs.forEach(function (q) {
      if (q.bankKey && typeof q.bankIx === "number") {
        var arr = recent.bank[q.bankKey] || (recent.bank[q.bankKey] = []);
        arr.push(q.bankIx);
        /* 최근 16개까지 피하면 같은 문제가 연달아 나오지 않습니다 */
        if (arr.length > 16) arr.splice(0, arr.length - 16);
      }
      if (q.teaId && recent.teas.indexOf(q.teaId) < 0) recent.teas.push(q.teaId);
      if (q.termId && recent.terms.indexOf(q.termId) < 0) recent.terms.push(q.termId);
      if (q.cultureId && recent.culture.indexOf(q.cultureId) < 0) recent.culture.push(q.cultureId);
    });
    /* 2026-12-17 CHOI: 차종이 552종으로 늘어난 만큼 문제은행 후보와
       최근 회피 범위도 함께 넓혀 같은 문제가 늦게 반복되게 합니다. */
    if (recent.teas.length > 240) recent.teas.splice(0, recent.teas.length - 240);
    if (recent.terms.length > 120) recent.terms.splice(0, recent.terms.length - 120);
    if (recent.culture.length > 20) recent.culture.splice(0, recent.culture.length - 20);
    try { localStorage.setItem(EXAM_RECENT_KEY, JSON.stringify(recent)); } catch (e) { /* 무시 */ }
  }

  function examBankQ(catKey, recent, excludeIx) {
    var bank = EXAM_BANK[catKey] || [];
    if (!bank.length) return null;
    var seen = (recent && recent.bank[catKey]) || [];
    var pool = bank.map(function (_, ix) { return ix; })
      .filter(function (ix) { return seen.indexOf(ix) < 0 && (!excludeIx || excludeIx.indexOf(ix) < 0); });
    if (!pool.length) pool = bank.map(function (_, ix) { return ix; })
      .filter(function (ix) { return !excludeIx || excludeIx.indexOf(ix) < 0; });
    var bankIx = pool[Math.floor(Math.random() * pool.length)];
    var item = bank[bankIx];
    var correct = glossField(item.choices[item.answer]);
    var made = examChoices(correct, item.choices.filter(function (c, ix) { return ix !== item.answer; })
      .map(function (c) { return glossField(c); }));
    return { stem: glossField(item.stem), choices: made.choices, answer: made.answer,
      explain: glossField(item.explain), bankKey: catKey, bankIx: bankIx };
  }

  function buildExam() {
    /* 2026-12-20 CHOI: 퀴즈 데이터는 모든 찻잎(무카페인 포함, 2026-12-27 기준 558종)이다.
       새 차종이 추가되면 자동으로 후보에 들어갑니다. */
    var teas = D.teas.slice();
    var qs = [];
    var used = {};
    var recent = examRecentLoad();
    function freshTea() {
      var pool = teas.filter(function (x) { return !used[x.id]; });
      if (!pool.length) return null;
      /* 최근 회차에 나온 품종은 피하고, 후보가 모자라면 전체에서 고릅니다 */
      var fresh = pool.filter(function (x) { return recent.teas.indexOf(x.id) < 0; });
      if (fresh.length >= 40) pool = fresh;
      var tea = pool[Math.floor(Math.random() * pool.length)];
      used[tea.id] = 1;
      return tea;
    }
    /* 2026-12-11 CHOI: 품종명을 가리지 않습니다. 대신 출제 방향을 바꿔
       품종명·용어명을 문제에 제시하고 속성·설명을 고르게 하며, 설명 안에
       그 차/용어 이름이 들어간 항목은 가리지 않고 출제 후보에서 제외합니다. */
    /* 이름 조각: 전체 이름은 모두, 두 글자 조각은 대표 이름에서만 뽑습니다.
       별칭의 조각(운남·녹차 같은 일반어)까지 막으면 설명 문장이 거의 다
       제외돼 후보가 크게 줄기 때문입니다. 차 종류 같은 일반어는 조각에서 뺍니다. */
    var EXAM_GENERIC = { "녹차": 1, "홍차": 1, "백차": 1, "황차": 1, "흑차": 1, "우롱": 1, "보이": 1, "차잎": 1, "잎차": 1, "명차": 1, "산지": 1, "고향": 1, "지방": 1, "지역": 1, "중국": 1, "일본": 1, "대만": 1, "한국": 1, "인도": 1, "나무": 1, "꽃차": 1, "허브": 1, "블렌": 1, "딩차": 1, "가향": 1, "향차": 1, "전통": 1, "수제": 1, "야생": 1, "고산": 1, "특급": 1, "대표": 1, "유명": 1, "단총": 1, "공부": 1, "토루": 1 };
    function examFragments(names) {
      var frags = [];
      (names || []).forEach(function (nm, ix) {
        if (!nm) return;
        var clean = String(nm).replace(/[\s()·・\-_/]/g, "");
        if (clean.length >= 2 || (clean.length === 1 && /[가-힣一-鿿ぁ-んァ-ヶ]/.test(clean))) frags.push(clean);
        if (ix === 0 && /[가-힣一-鿿ぁ-んァ-ヶ]/.test(clean) && clean.length >= 3) {
          for (var i = 0; i + 2 <= clean.length; i++) {
            var frag = clean.slice(i, i + 2);
            if (!EXAM_GENERIC[frag]) frags.push(frag);
          }
        }
        String(nm).split(/[^A-Za-zÀ-ÿ]+/).forEach(function (w) {
          if (w.length >= 4) frags.push(w);
        });
      });
      return frags.filter(function (v, ix, arr) { return arr.indexOf(v) === ix; });
    }
    function examMentionsName(text, names) {
      var hay = String(text || "").toLowerCase();
      return examFragments(names).some(function (fr) {
        return hay.indexOf(fr.toLowerCase()) >= 0;
      });
    }
    function teaNames(x) {
      return [x.name, x.hz, x.hs, x.rom, x.sub].concat(x.alias || []);
    }
    /* 2026-12-11 CHOI: 떼루아·이름의 유래·역사와 문화 이야기는 고정 문제은행이
       아니라 수록된 모든 잎차(무카페인 허브·기타 제외)의 데이터에서 추출해
       출제합니다. 읽을거리(한국어)와 품종 필드에서 해당 문장을 골라내며,
       추출이 안 되는 언어·품종만 고정 문제은행으로 내려갑니다. */
    var EXAM_TERR_RE = /차밭|자락|일대|고장|재배|북방|남방|서늘|추운|따뜻|계곡|평야|고원|해안|내륙|위도|경사|바위|모래|점토|황토|화산|계절|토양|기후|고도|해발|안개|일교차|바람|습도|습한|습기|강우|햇|일조|골짜기|산지|고산|호수|강가|바닷|섬|숲|soil|climate|altitude|elevation|fog|mist|rain|wind|humid|valley|mountain|highland|lake|river|coast|island|forest|slope|土壤|气候|氣候|海拔|雾|霧|山|湖|河|土壌|気候|標高|霧|山/;
    var EXAM_NAME_RE = /이름(은|이|의|을| 붙)|유래|불리|명명|뜻(하|을|이|은)|에서 (왔다|온 이름)|따서|named|called|means|meaning|name (comes|derives)|得名|由来|由來|称为|稱為|呼ばれる|由来は/;
    function examSentences(text) {
      var parts = String(text || "").match(/[^.!?。！？]+[.!?。！？]+["'’”)]?|[^.!?。！？]+$/g) || [];
      return parts.map(function (x) { return x.trim(); })
        .filter(function (x) { return x.length >= 12 && x.length <= 200; });
    }
    /* 후보 문장 중 키워드가 있고 품종명이 안 들어간, 길이가 적당한 문장을 고릅니다 */
    function examPickSentence(x, texts, re) {
      var best = "", bestScore = -1;
      (texts || []).forEach(function (tx) {
        examSentences(tx).forEach(function (sent) {
          if (re && !re.test(sent)) return;
          if (examMentionsName(sent, teaNames(x))) return;
          var score = 100 - Math.abs(sent.length - 80) / 2;
          if (score > bestScore) { bestScore = score; best = sent; }
        });
      });
      return best;
    }
    /* 문장 단위로 이름이 걸리면 쉼표·주어 뒤에서 끊어 이름 없는 절만 씁니다.
       가리거나 지어내지 않고, 있는 설명의 일부를 그대로 고르는 방식입니다. */
    function examClauses(text) {
      var out = [];
      String(text || "").split(/[.!?。！？;；\n]+/).forEach(function (part) {
        part.split(/[,，、]|—|–/).forEach(function (seg) {
          seg.replace(/([은는이가])\s+/g, "$1\u0001").split("\u0001").forEach(function (cl) {
            cl = cl.trim();
            if (cl.length >= 8 && cl.length <= 200) out.push(cl);
          });
        });
      });
      return out;
    }
    function examPickClause(x, texts, re) {
      var best = "", bestScore = -1;
      (texts || []).forEach(function (tx) {
        examClauses(tx).forEach(function (cl) {
          if (re && !re.test(cl)) return;
          if (examMentionsName(cl, teaNames(x))) return;
          var score = 100 - Math.abs(cl.length - 70) / 2;
          if (score > bestScore) { bestScore = score; best = cl; }
        });
      });
      return best;
    }
    var EXAM_NAME_BROAD_RE = /이름|유래|불리|명명|뜻|따서|지명|별명|호칭|표기|한자|원어|닮았|모양에서|향에서|색에서|named|called|means|meaning|name|resembl|shape|得名|由来|由來|称为|稱為|名字|名稱|名称|含义|含義|形似|香气|香氣/;
    /* 2026-12-12 CHOI: 잎차가 515종으로 늘었으니 출제 데이터 범위도 넓힙니다.
       떼루아·이름의 유래는 키워드 문장만 골라내므로, 읽을거리의 다른 섹션과
       품종 필드까지 출처를 넓혀도 카테고리 성격은 그대로 유지됩니다.
       (한국어 기준 후보: 떼루아 306→346종, 이름의 유래 104→122종) */
    /* 2026-12-12 CHOI: 문제은행 범위를 전체 잎차로. 문장 → 절 → 산지 절
       순으로 내려가며, 한국어 기준 떼루아·역사·이름 모두 잎차 410종 전부가
       후보가 됩니다(이름은 아래 원산지 표기 문제로 보완). */
    function examTerroirVal(x) {
      var rd = readingExact(x);
      return examPickSentence(x, [rd && rd.terroir, x.origin, rd && rd.history, rd && rd.story, x.story], EXAM_TERR_RE) ||
        examPickClause(x, [rd && rd.terroir, x.origin, rd && rd.history, rd && rd.story, x.story, x.oneLine], EXAM_TERR_RE) ||
        examPickClause(x, [rd && rd.terroir, x.origin], null);
    }
    function examNameVal(x) {
      var rd = readingExact(x);
      return examPickSentence(x, [x.story, rd && rd.history, rd && rd.story, x.oneLine, x.origin, rd && rd.terroir], EXAM_NAME_RE) ||
        examPickClause(x, [x.story, rd && rd.history, rd && rd.story, x.oneLine, x.origin, rd && rd.terroir, rd && rd.sensory, x.flavor, x.process], EXAM_NAME_BROAD_RE);
    }
    function examHistoryVal(x) {
      var rd = readingExact(x);
      return examPickSentence(x, [rd && rd.history, x.story, rd && rd.story], null) ||
        examPickClause(x, [rd && rd.history, x.story, rd && rd.story, x.oneLine], null);
    }
    function examSensoryVal(x) {
      var rd = readingExact(x);
      return examPickSentence(x, [rd && rd.sensory, x.flavor], null) ||
        examPickClause(x, [rd && rd.sensory, x.flavor], null);
    }
    function examChemistryVal(x) {
      var rd = readingExact(x);
      return examPickSentence(x, [rd && rd.chemistry], null) ||
        examPickClause(x, [rd && rd.chemistry], null);
    }
    /* 이름 유래 문장이 없는 차는 원산지 언어 표기(한자·원어 이름)로 출제합니다.
       제시한 이름과 같은 표기는 정답이 될 수 없습니다. */
    function examNotationVal(x) {
      var fields = ["hz", "hs", "rom", "sub"];
      for (var i = 0; i < fields.length; i++) {
        var v = x[fields[i]];
        if (v && v.length >= 2 && v !== x.name && v.indexOf(x.name) < 0)
          return { val: (lang === "yue" || lang === "zh-TW") && L ? L.toTraditional(v) : v, field: fields[i] };
      }
      return null;
    }
    /* 잎차 전체에서 추출한 문장으로 출제. 후보가 없으면 false를 돌려
       고정 문제은행으로 내려가게 합니다. */
    function extractQ(catIx, stemKey, valFn, notationStemKey) {
      var pool = [];
      teas.forEach(function (x) {
        if (used[x.id]) return;
        var v = valFn(x);
        if (v && v.length >= 8) { pool.push({ tea: x, val: v }); return; }
        if (notationStemKey) {
          var nv = examNotationVal(x);
          if (nv) pool.push({ tea: x, val: nv.val, notationField: nv.field });
        }
      });
      if (pool.length < 4) return false;
      var fresh = pool.filter(function (c) { return recent.teas.indexOf(c.tea.id) < 0; });
      var pickFrom = fresh.length >= 12 ? fresh : pool;
      for (var attempt = 0; attempt < 30; attempt++) {
        var cand = pickFrom[Math.floor(Math.random() * pickFrom.length)];
        var tea = cand.tea, correct = cand.val;
        if (cand.notationField) {
          /* 표기 문제: 같은 표기 칸의 다른 차 표기를 오답으로 */
          var nCands = teas.filter(function (x) {
            return x.id !== tea.id && x[cand.notationField] &&
              x[cand.notationField] !== correct &&
              teaNames(tea).indexOf(x[cand.notationField]) < 0;
          }).sort(function (a, b) {
            function nScore(x) {
              var sc = Math.abs(x[cand.notationField].length - correct.length);
              if (x.group !== tea.group) sc += 1000;
              var ca = x.country && (x.country.code || x.country.en);
              var cb = tea.country && (tea.country.code || tea.country.en);
              if (ca !== cb) sc += 200;
              return sc;
            }
            return nScore(a) - nScore(b);
          }).slice(0, 90);
          var nDistractors = [];
          examSample(nCands, Math.min(30, nCands.length)).forEach(function (x) {
            var tx = x[cand.notationField];
            if (nDistractors.indexOf(tx) < 0) nDistractors.push(tx);
          });
          if (nDistractors.length < 3) continue;
          var nMade = examChoices(correct, nDistractors.slice(0, 3));
          used[tea.id] = 1;
          qs.push({ cat: EXAM_CATS[catIx], stem: t(notationStemKey, { name: tea.name }),
            choices: nMade.choices, answer: nMade.answer, explain: tea.oneLine, teaId: tea.id });
          return true;
        }
        /* 난이도: 같은 차류·같은 나라권에서 길이가 비슷한 문장을 오답으로 */
        var cands = pool.filter(function (c) {
          return !c.notationField && c.tea.id !== tea.id && c.val !== correct;
        }).sort(function (a, b) {
          function score(c) {
            var sc = Math.abs(c.val.length - correct.length);
            if (c.tea.group !== tea.group) sc += 1000;
            var ca = c.tea.country && (c.tea.country.code || c.tea.country.en);
            var cb = tea.country && (tea.country.code || tea.country.en);
            if (ca !== cb) sc += 200;
            return sc;
          }
          return score(a) - score(b);
        }).slice(0, 90);
        var distractors = [];
        examSample(cands, Math.min(30, cands.length)).forEach(function (c) {
          if (examMentionsName(c.val, teaNames(c.tea).concat(teaNames(tea)))) return;
          if (distractors.indexOf(c.val) < 0) distractors.push(c.val);
        });
        if (distractors.length < 3) continue;
        var made = examChoices(correct, distractors.slice(0, 3));
        used[tea.id] = 1;
        qs.push({ cat: EXAM_CATS[catIx],
          stem: stemKey === "__chem" ? examStem("chem", tea.name) : t(stemKey, { name: tea.name }),
          choices: made.choices, answer: made.answer, explain: tea.oneLine, teaId: tea.id });
        return true;
      }
      return false;
    }
    function fieldQ(catIx, stemKey, field) {
      var val = function (x) {
        if (x[field]) return x[field];
        if (field === "flavor") return x.oneLine || "";
        return "";
      };
      /* 전체 품종에서 후보를 추려 섞은 뒤 차례로 시도합니다.
         무작위 재시도 횟수 제한 때문에 후보 일부가 영영 안 뽑히는 일이 없습니다.
         최근 회차에 나온 품종은 뒤로 미룹니다. */
      var pool = examShuffle(teas.filter(function (x) {
        return !used[x.id] && val(x) && val(x).length >= 4 &&
          !examMentionsName(val(x), teaNames(x));
      }));
      pool.sort(function (a, b) {
        var ra = recent.teas.indexOf(a.id) < 0 ? 0 : 1;
        var rb = recent.teas.indexOf(b.id) < 0 ? 0 : 1;
        return ra - rb;
      });
      for (var attempt = 0; attempt < pool.length; attempt++) {
        var tea = pool[attempt];
        /* 난이도: 같은 차류·같은 나라권에서, 길이가 비슷한 설명을 오답으로 */
        var cands = teas.filter(function (x) {
          return x.id !== tea.id && val(x) && val(x) !== val(tea);
        }).sort(function (a, b) {
          function score(x) {
            var sc = Math.abs(val(x).length - val(tea).length);
            if (x.group !== tea.group) sc += 1000;
            var ca = x.country && (x.country.code || x.country.en);
            var cb = tea.country && (tea.country.code || tea.country.en);
            if (ca !== cb) sc += 200;
            return sc;
          }
          return score(a) - score(b);
        }).slice(0, 90);
        var picked = examSample(cands, Math.min(30, cands.length));
        var correct = val(tea);
        var distractors = [];
        picked.forEach(function (x) {
          var tx = val(x);
          /* 오답 설명에 그 차 이름이나 정답 차 이름이 들어가면 제외합니다 */
          if (examMentionsName(tx, teaNames(x).concat(teaNames(tea)))) return;
          if (tx.length >= 4 && tx !== correct && distractors.indexOf(tx) < 0) distractors.push(tx);
        });
        if (correct.length < 4 || distractors.length < 3) continue;
        var made = examChoices(correct, distractors.slice(0, 3));
        used[tea.id] = 1;
        qs.push({ cat: EXAM_CATS[catIx], stem: t(stemKey, { name: tea.name }),
          choices: made.choices, answer: made.answer, explain: tea.oneLine, teaId: tea.id });
        return true;
      }
      return false;
    }
    var usedBankIx = {};
    function bankQ(catIx, catKey) {
      var q = examBankQ(catKey, recent, usedBankIx[catKey]);
      if (q) {
        q.cat = EXAM_CATS[catIx];
        qs.push(q);
        (usedBankIx[catKey] = usedBankIx[catKey] || []).push(q.bankIx);
      }
    }
    /* ① 떼루아 — 모든 잎차의 떼루아·산지 데이터에서 추출 */
    if (!extractQ(0, "exam.qTerroir", examTerroirVal)) fieldQ(0, "exam.qTerroir", "origin");
    /* ② 역사와 문화 이야기 — 모든 잎차의 역사·이야기 데이터에서 추출 */
    if (!extractQ(1, "exam.qStory", examHistoryVal)) fieldQ(1, "exam.qStory", "story");
    /* ③ 제다 핵심 — 모든 찻잎의 제다 핵심 데이터에서 */
    fieldQ(2, "exam.qProcess", "process");
    /* ④ 우리기 포인트와 공부차 스타일로 마시기 — brewTip 본문에
       일반 우리기 포인트와 공부차식 문단이 함께 들어 있습니다.
       실패하면 우림 온도·시간으로 보완합니다. */
    if (!fieldQ(3, "exam.qBrewTip", "brewTip")) {
      var tea4 = freshTea();
      if (tea4 && tea4.tempRange && tea4.steeps && tea4.steeps.length) {
        var nums = String(tea4.tempRange).match(/\d+/g) || [];
        var lo = parseInt(nums[0], 10), hi = parseInt(nums[1] || nums[0], 10);
        var steep0 = tea4.steeps[0];
        function pairText(dTemp, mul) {
          var a = Math.max(40, Math.min(100, lo + dTemp));
          var b = Math.max(a, Math.min(100, hi + dTemp));
          var range = a === b ? a + "℃" : a + "~" + b + "℃";
          return range + " · " + fmtDur(Math.max(5, Math.round(steep0 * mul)));
        }
        var myPair = pairText(0, 1);
        var variants = [pairText(-10, 1), pairText(10, 1), pairText(-5, 2),
          pairText(5, 0.5), pairText(0, 2), pairText(0, 0.5), pairText(-10, 0.5), pairText(10, 2)]
          .filter(function (v, ix, arr) { return v !== myPair && arr.indexOf(v) === ix; });
        if (variants.length >= 3) {
          var made4 = examChoices(myPair, examSample(variants, 3));
          qs.push({ cat: EXAM_CATS[3], stem: t("exam.qTempTime", { name: tea4.name }),
            choices: made4.choices, answer: made4.answer, explain: tea4.oneLine, teaId: tea4.id });
        }
      }
    }
    /* ⑤ 향미 — 향미 필드와 읽을거리의 감각 섹션을 번갈아 냅니다 */
    if (Math.random() < 0.5 || !extractQ(4, "exam.qFlavor", examSensoryVal)) {
      fieldQ(4, "exam.qFlavor", "flavor");
    }
    /* ⑥ 화학적 요소 — 읽을거리 성분·화학 문장과 카페인 수치를 번갈아 냅니다 */
    function caffeineQ() {
      var tea6 = freshTea();
      if (!tea6 || !tea6.caffeine) return false;
      var cLo = tea6.caffeine[0] === "none" ? 0 : tea6.caffeine[1];
      var cHi = tea6.caffeine[0] === "none" ? 0 : tea6.caffeine[2];
      function cafText(a, b) { return a === 0 && b === 0 ? "0mg" : a + "~" + b + "mg"; }
      var myCaf = cafText(cLo, cHi);
      var cVars = [];
      [10, -10, 20, -20, 15].forEach(function (d) {
        var a = Math.max(0, cLo + d), b = Math.max(a, cHi + d);
        var tx = cafText(a, b);
        if (tx !== myCaf && cVars.indexOf(tx) < 0) cVars.push(tx);
      });
      if (cLo === 0 && cHi === 0) cVars = ["5~15mg", "10~20mg", "20~30mg"];
      if (cVars.length < 3) return false;
      var made6 = examChoices(myCaf, examSample(cVars, 3));
      qs.push({ cat: EXAM_CATS[5], stem: t("exam.qCaffeine", { name: tea6.name }),
        choices: made6.choices, answer: made6.answer, explain: tea6.oneLine, teaId: tea6.id });
      return true;
    }
    if (Math.random() < 0.5) {
      if (!extractQ(5, "__chem", examChemistryVal)) caffeineQ();
    } else if (!caffeineQ()) {
      extractQ(5, "__chem", examChemistryVal);
    }
    /* ⑦ 음식 페어링 */
    fieldQ(6, "exam.qPairing", "pairing");
    /* ⑧⑨ 용어사전 두 문제 — 용어명을 제시하고 맞는 설명을 고르기.
       오답은 같은 분류 용어의 설명에서, 설명에 용어명이 들어간 항목은 제외합니다.
       두 문제는 서로 다른 용어로 냅니다. */
    function glossaryQ(catIx) {
      /* 용어도 잎차 전체 데이터에 실제로 등장하는 용어만 후보로 삼습니다.
         잎차 설명·제다·향미·산지·이야기 본문을 모아 용어명·원어 표기가
         들어 있는 용어를 고르므로, 새 차종·새 용어가 늘면 후보도 함께 늡니다. */
      /* 2026-12-27 일요일 퀴즈 업데이트: 새 화학 용어(아스팔라틴 등)는 읽을거리
         성분·화학 섹션에만 등장하므로, 읽을거리 본문까지 출제 범위에 넣습니다.
         (한국어 기준 후보 용어 178개 → 250개, 전체 296개 중) */
      var leafCorpus = teas.map(function (x) {
        var rd = readingExact(x);
        return [x.name, x.oneLine, x.origin, x.flavor, x.pairing, x.keep,
          x.brewTip, x.process, x.story, x.keywords,
          rd && rd.history, rd && rd.terroir, rd && rd.sensory,
          rd && rd.chemistry, rd && rd.story].join(" ");
      }).join(" ").toLowerCase();
      var inLeaf = glossTerms().filter(function (term) {
        return [term.name && term.name.ko, term.name && term.name.en, term.script]
          .some(function (nm) {
            return nm && nm.length >= 2 && leafCorpus.indexOf(String(nm).toLowerCase()) >= 0;
          });
      });
      var allTerms = examShuffle(inLeaf.length >= 12 ? inLeaf : glossTerms());
      /* 최근 회차에 나온 용어는 뒤로 미룹니다 */
      allTerms.sort(function (a, b) {
        var ra = recent.terms.indexOf(a.id) < 0 ? 0 : 1;
        var rb = recent.terms.indexOf(b.id) < 0 ? 0 : 1;
        return ra - rb;
      });
      for (var ti = 0; ti < allTerms.length; ti++) {
        var term = allTerms[ti];
        if (qs.some(function (q) { return q.termId === term.id; })) continue;
        function termNames(x) {
          var arr = [glossName(x)];
          if (x.script) arr.push(x.script);
          if (x.name) { arr.push(x.name.ko); arr.push(x.name.en); }
          return arr;
        }
        var correctDef = glossField(term.def);
        if (!correctDef || examMentionsName(correctDef, termNames(term))) continue;
        var sameCat = glossTerms().filter(function (x) { return x.id !== term.id && x.cat === term.cat; });
        var otherPool = sameCat.length >= 3 ? sameCat
          : glossTerms().filter(function (x) { return x.id !== term.id; });
        var distractors = [];
        examShuffle(otherPool).forEach(function (x) {
          if (distractors.length >= 3) return;
          var def = glossField(x.def);
          if (!def || def === correctDef || distractors.indexOf(def) >= 0) return;
          if (examMentionsName(def, termNames(x).concat(termNames(term)))) return;
          distractors.push(def);
        });
        if (distractors.length < 3) continue;
        var made8 = examChoices(correctDef, distractors);
        qs.push({
          cat: EXAM_CATS[catIx],
          stem: t("exam.qTermDef"),
          body: glossName(term) + (term.script ? " (" + term.script + ")" : ""),
          choices: made8.choices,
          answer: made8.answer,
          explain: glossName(term) + (term.script ? " (" + term.script + ")" : ""),
          termId: term.id
        });
        return;
      }
    }

    /* ⑨ 그림문제 1문제 (2026-12-28 CHOI) — 사진을 보여주고 차 이름을
       고르게 합니다. 출제 풀은 "이름이 익숙하거나 특징이 명확한" 차만:
       양선설아처럼 이름도 낯설고 특징도 비슷한 잎차는 뺍니다. 목단왕(모란왕)처럼
       이름이 인상적이거나 싹이 크고 특징이 명확한 차는 포함합니다. 특히 녹차는
       서로 사진이 너무 비슷해 분별력이 없으므로 일반 녹차는 대부분 빼고
       말차(가루)·용정차(납작한 잎)·겐마이차(쌀알)·호지차(갈색 줄기)처럼
       형태가 한눈에 다른 것만 남깁니다. 외형이 평균적인 찻잎 분포에서 벗어나는
       아웃라이어(가루·꼬투리·꽃·압착·뿌리·씨앗·둥글게 말린 형태 등)에
       가중치를 3배로 주고, 이름만 익숙하고 평균적인 잎 모양인 차는 비중을
       낮춥니다. 오답 3개도 이름이 익숙한 차 중에서 같은 계열 우선으로 뽑되
       정답과 같은 외관 형태는 제외하고, 비슷한 녹차는 최대 1개만 넣습니다.
       정답 뒤 설명은 향미·역사가 아니라 외관 위주로 씁니다. */
    function photoQ(catIx) {
      var FORMS = [
        { key: "powder", re: /말차|분말|가루|抹茶|matcha|powder/i },
        { key: "needle", re: /침형|바늘|송침|은침|针形|針形|needle|yinzhen|baihao/i },
        { key: "downy", re: /솜털|백호|毫|downy|silvery|baihao|yinzhen/i },
        { key: "ball", re: /둥글게 말|구형|알갱이|뭉툭|球形|ball-rolled|pellet|tieguanyin|dongding|alishan/i },
        { key: "flat", re: /납작|편형|扁形|flat|longjing/i },
        { key: "spiral", re: /나선|소라|꼬인|꼬아|螺|spiral|twisted|biluochun/i },
        { key: "pressed", re: /병차|전차|타차|압착|긴압|饼茶|pressed/i },
        { key: "pod", re: /꼬투리|타마린드|대추|유자|오미자|구기자|매실|모과|산사|tamarind|jujube|yuzu|omija|goji|quince|hawthorn|pod/i },
        { key: "root", re: /뿌리|인삼|황기|도라지|칡|ginseng|astragalus|bellflower|kudzu|root/i },
        { key: "seed", re: /씨앗|종자|메밀|보리차|옥수수|buckwheat|barley|corn silk|seed/i }
      ];
      function formOf(x) {
        var tx = [x.id, x.name, x.oneLine, x.process, x.keywords].join(" ");
        for (var i = 0; i < FORMS.length; i++)
          if (FORMS[i].re.test(tx)) return FORMS[i].key;
        if (isFlowerFruit(x)) return "flower";
        return "";
      }
      /* 이름이 익숙한 차 (id 기준이라 언어와 무관). 일반인이 이름을 들어본 차만. */
      var FAMILIAR = {};
      ("green-matcha green-longjing green-hojicha green-genmaicha " +
       "white-silverneedle white-mudanwang white-peony white-shoumei white-gongmei white-aged " +
       "oolong-tieguanyin oolong-muzha-tieguanyin oolong-dahongpao oolong-dongding oolong-alishan " +
       "black-darjeeling-first black-assam black-assam-ctc black-keemun black-lapsang black-jinjunmei black-dianhong black-nilgiri black-ruby18 " +
       "dark-sheng dark-shou dark-liubao dark-fuzhuan " +
       "blend-masala blend-earlgrey blend-ladygrey blend-englishbreakfast blend-jasmine blend-peach-oolong blend-moroccan-mint blend-irish-breakfast oolong-jasmine " +
       "fruit-daechu herb-ginger fruit-yuja fruit-omija herb-ssanghwa herb-dunggulle herb-barley herb-persimmon herb-mulberry herb-lotus herb-balloonflower herb-mugwort herb-chamomile herb-peppermint herb-hibiscus herb-rooibos herb-lavender herb-lemongrass herb-chrysanthemum herb-buckwheat herb-lily herb-azalea herb-honeysuckle herb-calendula herb-carnation herb-lemon-slice herb-apple-blossom herb-hawthorn herb-peach-blossom herb-bamboo-leaf herb-cassia-seed herb-burdock herb-gugija herb-cornsilk herb-licorice herb-deodeok herb-jerusalemartichoke herb-maesil herb-bittermelon herb-reishi herb-coix herb-ginseng herb-grapefruit herb-swordbean herb-greentangerine herb-chicory herb-redbean herb-raisintree herb-redginseng herb-astragalus herb-sipjeondaebotang herb-lemonbalm herb-rosemary herb-basil herb-moringa herb-honeybush herb-nettle herb-echinacea herb-sunflower herb-jasmine herb-orangeblossom herb-cornflower herb-rosehip herb-spearmint herb-thyme herb-fennel herb-anise herb-marigold herb-sage herb-saffron herb-rose herb-butterflypea herb-dandelion herb-mogwa herb-pine herb-geranium herb-nurungji herb-angelica herb-camellia herb-magnolia herb-cherryblossom herb-cinnamon herb-tamarind herb-acacia herb-edelweiss herb-osmanthus herb-celosia herb-violet herb-iris herb-pansy herb-freesia herb-peony-flower herb-plum-blossom herb-lotus-flower herb-mate etc-cacao"
      ).split(" ").forEach(function (id) { FAMILIAR[id] = 1; });
      /* 녹차 예외: 형태가 한눈에 다른 것만 (말차·용정·겐마이·호지) */
      var GREEN_OK = { "green-matcha": 1, "green-longjing": 1, "green-hojicha": 1, "green-genmaicha": 1 };
      /* 평균 분포에서 벗어난 외형(아웃라이어) 형태 */
      var CLEAR = { powder: 1, pod: 1, flower: 1, pressed: 1, root: 1, seed: 1, ball: 1 };
      var OUTLIER = { "white-mudanwang": 1, "white-silverneedle": 1, "green-longjing": 1, "green-genmaicha": 1, "green-hojicha": 1 };
      /* 특징이 명확한지 판정: 이름·한 줄 소개만 보고, 계열이 맞는 형태만 인정해
         본문 속 단어 언급(황아의 '씨앗', 흑차의 '유자' 등) 오탐을 막습니다. */
      function clearFormOf(x) {
        var tx = [x.id, x.name, x.oneLine].join(" ");
        var ok = {
          powder: 1, flower: 1,
          pod: x.group === "everyday" || x.group === "etc" || x.group === "blend",
          root: x.group === "everyday" || x.group === "etc",
          seed: x.group === "everyday" || x.group === "etc" || x.group === "blend",
          pressed: x.group === "dark" || x.group === "white" || x.group === "black" || x.group === "blend",
          ball: x.group === "oolong"
        };
        for (var i = 0; i < FORMS.length; i++)
          if (CLEAR[FORMS[i].key] && ok[FORMS[i].key] && FORMS[i].re.test(tx)) return FORMS[i].key;
        if (isFlowerFruit(x)) return "flower";
        return "";
      }
      function familiar(x) { return !!FAMILIAR[x.id]; }
      function outlier(x) { return !!(clearFormOf(x) || OUTLIER[x.id]); }
      var pool = teas.filter(function (x) {
        return x.photo && x.photo.f && !used[x.id] &&
          (familiar(x) || clearFormOf(x)) &&
          (x.group !== "green" || GREEN_OK[x.id]);
      });
      if (!pool.length) return;
      var freshPool = pool.filter(function (x) { return recent.teas.indexOf(x.id) < 0; });
      if (freshPool.length >= 8) pool = freshPool;
      /* 아웃라이어 가중치 3, 이름만 익숙한 평균적 잎차는 1 */
      var weighted = [];
      pool.forEach(function (x) {
        var w = outlier(x) ? 3 : 1;
        for (var i = 0; i < w; i++) weighted.push(x);
      });
      var tea = weighted[Math.floor(Math.random() * weighted.length)];
      used[tea.id] = 1;
      var myForm = formOf(tea);
      /* 오답도 이름이 익숙한 차 중에서. 같은 계열 우선, 같은 외관 형태 제외,
         비슷한 녹차는 최대 1개(녹차 오답은 형태가 다른 예외 4종만). */
      function distractorsFrom(sameGroupOnly, excludeSameForm, familiarOnly) {
        var out = [], greenCount = 0;
        examShuffle(teas.filter(function (x) {
          return x.id !== tea.id && x.name && x.name !== tea.name &&
            (!familiarOnly || familiar(x)) &&
            (!sameGroupOnly || x.group === tea.group) &&
            (!excludeSameForm || !myForm || formOf(x) !== myForm) &&
            (x.group !== "green" || GREEN_OK[x.id]);
        })).forEach(function (x) {
          if (out.length >= 3 || out.indexOf(x.name) >= 0) return;
          if (x.group === "green" && greenCount >= 1) return;
          if (x.group === "green") greenCount++;
          out.push(x.name);
        });
        return out;
      }
      var distractors = distractorsFrom(true, true, true);
      if (distractors.length < 3) distractors = distractorsFrom(false, true, true);
      if (distractors.length < 3) distractors = distractorsFrom(false, false, true);
      if (distractors.length < 3) distractors = distractorsFrom(false, false, false);
      if (distractors.length < 3) return;
      var madeP = examChoices(tea.name, distractors);
      /* 외관 설명: 한 줄 소개·제다에서 잎 모양·색·형태 문장을 우선 고르고,
         없으면 외관 기본 문구로 채웁니다(빈 설명 금지). */
      var APPEAR_RE = /잎|모양|색|크기|솜털|말린|말려|꼬인|둥글|납작|바늘|가루|꽃잎|싹|leaf|leaves|shape|colour|color|rolled|twisted|flat|needle|powder|petal|downy|bud|叶|葉|形|芽|毫|卷|扁|花瓣|粉/;
      var appear = examPickSentence(tea, [tea.oneLine], APPEAR_RE) ||
        examPickSentence(tea, [tea.process, tea.oneLine], APPEAR_RE) ||
        examPickClause(tea, [tea.oneLine, tea.process], APPEAR_RE);
      /* 형태별 외관 문장을 앞에 두고, 잎이 아닌 형태(꼬투리·뿌리·씨앗·꽃·가루·압착)에
         '잎'이라 쓴 문장은 붙이지 않습니다. */
      var nonLeaf = { pod: 1, root: 1, seed: 1, flower: 1, powder: 1, pressed: 1 };
      if (appear && nonLeaf[myForm] && /잎|leaf|leaves|叶|葉|ใบ|पत्त|කොළ|lá|dahon|পাতা|أوراق|עלים|yaprak|навч|majani|feuille|hoja|folha|лист|foglia|blatt|blad|liść|blad|lehti/i.test(appear))
        appear = "";
      var formExplain = examPhotoForm(myForm || "generic", tea.name);
      qs.push({
        cat: EXAM_CATS[catIx],
        stem: examStem("photo", ""),
        photo: thumbSrc(tea.photo),
        choices: madeP.choices,
        answer: madeP.answer,
        explain: formExplain + (appear ? " " + appear : ""),
        teaId: tea.id
      });
    }
    glossaryQ(7);
    photoQ(8);
    /* ⑩ 차상식 카드 — 2026-12-22 CHOI: 카드마다 만들어 둔 문제 3개 중
       하나를 무작위로 냅니다. 심화 내용을 근거로 출제하며, 발췌문이 어느
       섹션에 있는지 묻지 않습니다. 2026-12-27: 카드 34종 전부(양호·자사호
       원형 다관 포함) 문제은행에 들어갔습니다. */
    (function cultureCardQ() {
      var ids = Object.keys(EXAM_CULTURE_BANK);
      if (!ids.length) return;
      var order = examShuffle(ids);
      order.sort(function (a, b) {
        var ra = recent.culture.indexOf(a) < 0 ? 0 : 1;
        var rb = recent.culture.indexOf(b) < 0 ? 0 : 1;
        return ra - rb;
      });
      var cardId = order[0];
      var bank = EXAM_CULTURE_BANK[cardId];
      var seen = (recent.bank["culture:" + cardId] || []);
      var pool = bank.map(function (_, ix) { return ix; })
        .filter(function (ix) { return seen.indexOf(ix) < 0; });
      if (!pool.length) pool = bank.map(function (_, ix) { return ix; });
      var qIx = pool[Math.floor(Math.random() * pool.length)];
      var item = bank[qIx];
      var ko = lang === "ko";
      var correct = ko ? item[2] : item[3];
      var madeC = examChoices(correct, ko ? [item[4], item[6], item[8]] : [item[5], item[7], item[9]]);
      var art = (window.TEAFaiCulture || []).filter(function (a) { return a.id === cardId; })[0];
      qs.push({ cat: EXAM_CATS[9],
        stem: ko ? item[0] : item[1],
        choices: madeC.choices, answer: madeC.answer,
        explain: (art ? cultureField(art.title) + " — " : "") + correct,
        cultureId: cardId, bankKey: "culture:" + cardId, bankIx: qIx });
    })();
    /* 출제 순서는 무작위 (2026-12-20 CHOI) */
    qs = examShuffle(qs);
    examRecentSave(recent, qs);
    return qs;
  }

  function openExam() {
    go("exam");
    startExam();
  }

  function startExam() {
    if (!lazyLoaded("reading") || !lazyLoaded("glossary") || !lazyLoaded("culture")) {
      /* 퀴즈는 읽을거리·용어사전·차상식 카드에서 출제하므로 시작할 때 먼저 받습니다 */
      var body = $("#examBody");
      if (body) body.innerHTML = lazyPlaceholderHtml(false);
      ensureLazyAll(["reading", "glossary", "culture"], function () {
        if (currentView === "exam") startExam();
      }, function () {
        if (currentView !== "exam" || !body) return;
        body.innerHTML = lazyPlaceholderHtml(true);
        bindLazyRetry(body, startExam);
      });
      return;
    }
    examState = { list: buildExam(), idx: 0, score: 0, picked: -1 };
    examLang = lang;
    renderExamQ();
  }


  /* 문제를 넘길 때 퀴즈 상단(진행 막대·질문 시작)으로 스크롤을 맞춰
     사진 상단이 고정 헤더 뒤에 가리지 않게 합니다. */
  function examScrollTop() {
    var top = $("#view-exam .quiz-top") || $("#examBody");
    if (!top) return;
    var header = $(".app-header");
    var hh = header ? header.offsetHeight : 0;
    var y = top.getBoundingClientRect().top + (window.scrollY || 0) - hh - 8;
    window.scrollTo(0, Math.max(0, y));
  }

  function renderExamQ() {
    var body = $("#examBody");
    if (!body) return;
    var total = examState.list.length;
    var bar = $("#examBar");
    if (bar) bar.style.width = Math.round(((examState.idx + 1) / total) * 100) + "%";
    var cnt = $("#examCount");
    if (cnt) cnt.textContent = examState.idx + 1 + " / " + total;
    var q = examState.list[examState.idx];
    if (!q) return;
    var html = '<div class="exam-card">';
    html += '<h3 class="exam-stem"><span class="exam-qno">Q' + (examState.idx + 1) + ".</span> " + esc(q.stem) + "</h3>";
    if (q.photo) html += '<img class="exam-photo" src="' + esc(q.photo) + '" alt="" />';
    if (q.body) html += '<p class="exam-qbody">' + esc(q.body) + "</p>";
    html += '<div class="exam-opts">';
    q.choices.forEach(function (c, ix) {
      html += '<button type="button" class="exam-opt" data-ix="' + ix + '">' + esc(c) + "</button>";
    });
    html += "</div>";
    html += '<div class="exam-after" hidden></div>';
    html += "</div>";
    body.innerHTML = html;
    $$(".exam-opt", body).forEach(function (btn) {
      btn.addEventListener("click", function () {
        pickExam(Number(btn.getAttribute("data-ix")));
      });
    });
    examScrollTop();
    window.requestAnimationFrame(examScrollTop);
  }

  function pickExam(ix) {
    if (examState.picked >= 0) return;
    examState.picked = ix;
    var q = examState.list[examState.idx];
    var ok = ix === q.answer;
    if (ok) examState.score += 1;
    var body = $("#examBody");
    $$(".exam-opt", body).forEach(function (btn) {
      var bix = Number(btn.getAttribute("data-ix"));
      btn.disabled = true;
      if (bix === q.answer) btn.classList.add("ok");
      else if (bix === ix) btn.classList.add("no");
    });
    var after = $(".exam-after", body);
    if (after) {
      after.hidden = false;
      var last = examState.idx + 1 >= examState.list.length;
      after.innerHTML =
        '<p class="exam-verdict">' + esc(ok ? t("exam.correct") : t("exam.wrong")) + "</p>" +
        (q.explain ? '<p class="exam-explain">' + esc(q.explain) + "</p>" : "") +
        '<button type="button" class="btn btn-dark exam-next">' + esc(last ? t("exam.showResult") : t("exam.next")) + "</button>";
      var nb = $(".exam-next", after);
      if (nb)
        nb.addEventListener("click", function () {
          if (last) renderExamResult();
          else {
            examState.idx += 1;
            examState.picked = -1;
            renderExamQ();
          }
        });
    }
  }

  function renderExamResult() {
    var body = $("#examBody");
    if (!body) return;
    var total = examState.list.length;
    var score = examState.score;
    var msg = score >= total ? t("exam.msgPerfect") : score >= 7 ? t("exam.msgGreat") : score >= 4 ? t("exam.msgGood") : t("exam.msgStart");
    body.innerHTML =
      '<div class="exam-card exam-result"><h3>' + esc(t("exam.resultTitle")) + "</h3>" +
      '<p class="exam-score">' + esc(t("exam.scoreLine", { score: score, total: total })) + "</p>" +
      '<p class="exam-msg">' + esc(msg) + "</p>" +
      '<div class="exam-result-btns"><button type="button" class="btn btn-dark" id="examRetry">' + esc(t("exam.retry")) + "</button>" +
      '<button type="button" class="btn" id="examToGuide">' + esc(t("exam.toGuide")) + "</button></div></div>";
    var r = $("#examRetry", body);
    if (r) r.addEventListener("click", startExam);
    var g = $("#examToGuide", body);
    if (g)
      g.addEventListener("click", function () {
        go("guide");
      });
    examScrollTop();
    window.requestAnimationFrame(examScrollTop);
  }

  function quizAnswered(i) {
    return quizState.answers[i] != null;
  }

  function quizOptionPressed(i, o) {
    return quizState.answers[i] === o;
  }

  function chooseQuizOption(i, o) {
    quizState.answers[i] = o;
    var nodes = $$(".quiz-opt", $("#quizBody"));
    nodes.forEach(function (btn) {
      var on = Number(btn.getAttribute("data-opt")) === o;
      btn.classList.toggle("pressed", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    window.clearTimeout(quizState.timer);
    quizState.timer = window.setTimeout(function () {
      quizState.step = Math.min(quizState.step + 1, QUIZ.length);
      renderQuiz();
    }, 170);
  }

  function quizBack() {
    window.clearTimeout(quizState.timer);
    if (quizState.step === 0) {
      go("guide");
      return;
    }
    quizState.step -= 1;
    quizState.answers = quizState.answers.slice(0, quizState.step);
    renderQuiz();
  }

  function quizRanking() {
    var freeOnly = quizAnswered(4) && QUIZ[4].opts[quizState.answers[4]].caffeineFree;
    /* 블렌딩차·곡물차처럼 계열을 콕 집은 답은 그 계열 안에서 고릅니다 */
    var onlyGroups = null;
    QUIZ.forEach(function (q, i) {
      if (!quizAnswered(i)) return;
      var g = q.opts[quizState.answers[i]].groups;
      if (g) onlyGroups = onlyGroups ? onlyGroups.filter(function (x) { return g.indexOf(x) >= 0; }) : g.slice();
    });
    var rows = D.teas.map(function (tea, order) {
      var tags = traitList(tea.id);
      var score = 0;
      var parts = [];
      QUIZ.forEach(function (q, i) {
        if (!quizAnswered(i)) return;
        var map = q.opts[quizState.answers[i]].tags;
        var add = 0;
        for (var k in map) if (tags.indexOf(k) >= 0) add += map[k];
        score += add;
        parts.push({ i: i, add: add });
      });
      return { tea: tea, score: score, parts: parts, order: order };
    });
    function keep(r, useGroups) {
      if (useGroups && onlyGroups && onlyGroups.length && onlyGroups.indexOf(r.tea.group) < 0) return false;
      return !freeOnly || hasTrait(r.tea.id, "c-none");
    }
    var picked = rows.filter(function (r) {
      return keep(r, true);
    });
    /* 계열과 카페인 조건이 서로 맞지 않으면 카페인 조건을 먼저 지킵니다 */
    if (!picked.length) {
      picked = rows.filter(function (r) {
        return keep(r, false);
      });
    }
    if (!picked.length) picked = rows;
    picked.sort(function (a, b) {
      return b.score - a.score || a.order - b.order;
    });
    return picked;
  }

  function quizPick(rows) {
    if (!rows.length) return null;
    var best = rows[0];
    /* 1·2순위는 계열을 달리해 고르되, 점수가 너무 낮은 차는 넣지 않습니다 */
    var floor = best.score * 0.55;
    var near = rows.filter(function (r) {
      return r.score >= floor;
    });
    var used = {};
    used[best.tea.group] = true;
    var alts = [];
    var i;
    for (i = 1; i < near.length && alts.length < 2; i++) {
      if (used[near[i].tea.group]) continue;
      used[near[i].tea.group] = true;
      alts.push(near[i]);
    }
    for (i = 1; i < near.length && alts.length < 2; i++) {
      if (near[i] === best || alts.indexOf(near[i]) >= 0) continue;
      alts.push(near[i]);
    }
    for (i = 1; i < rows.length && alts.length < 2; i++) {
      if (rows[i] === best || alts.indexOf(rows[i]) >= 0) continue;
      alts.push(rows[i]);
    }
    return { best: best, alts: alts };
  }

  /* 가장 크게 기여한 답변 두 개를 골라 추천 이유에 씁니다 */
  function quizReasonChips(best) {
    var sorted = best.parts
      .filter(function (p) {
        return p.add > 0;
      })
      .sort(function (a, b) {
        return b.add - a.add;
      });
    var out = [];
    for (var i = 0; i < sorted.length && out.length < 2; i++) {
      out.push(QUIZ[sorted[i].i].opts[quizState.answers[sorted[i].i]].key);
    }
    return out;
  }

  function shortText(text, max) {
    var s = String(text || "").trim();
    if (s.length <= max) return s;
    var cut = s.slice(0, max);
    var stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("。"), cut.lastIndexOf("다. "));
    if (stop > max * 0.45) return cut.slice(0, stop + 1).trim();
    return cut.replace(/[,、·\s]+$/, "") + "…";
  }

  function quizCardHtml(tea, opt) {
    var native = D.nativeOf(tea, lang);
    var enName = tea.sub || "";
    var teaNameLow = (tea.name || "").toLowerCase();
    var nameParts = [];
    if (enName && enName.toLowerCase() !== teaNameLow) nameParts.push(enName);
    if (native && native.toLowerCase() !== teaNameLow && native.toLowerCase() !== enName.toLowerCase() && teaNameLow.indexOf(native.toLowerCase()) === -1 && native.toLowerCase().indexOf(teaNameLow) === -1) nameParts.push(native);
    var nativeText = nameParts.join(" · ");
    var meta = [tea.groupName, tea.tempRange].filter(Boolean).join(" · ");
    var chips = opt.chips || [];
    var chipHtml = chips.length
      ? '<div class="qr-chips">' +
        chips
          .map(function (k) {
            return '<span class="qr-chip">' + esc(t(k)) + "</span>";
          })
          .join("") +
        "</div>"
      : "";
    var origin = tea.origin || "";
    if (!opt.best) origin = shortText(origin, 90);
    var headMedia = tea.photo
      ? '<span class="qr-photo"><img data-save-photo="' + esc(tea.id) + '" src="' +
        esc(thumbSrc(tea.photo)) +
        '" alt="" loading="lazy" width="46" height="46"' + photoStyle(tea.photo) + ' /></span>'
      : '<span class="qr-glyph" style="background:' +
        tea.accent +
        "1f;color:" +
        tea.accent +
        ";border-color:" +
        tea.accent +
        '55">' +
        esc(tea.hanja) +
        "</span>";
    return (
      '<article class="qr-card' +
      (opt.best ? " best" : "") +
      '">' +
      (opt.best ? '<span class="qr-badge">' + esc(t("quiz.best")) + "</span>" : "") +
      '<div class="qr-head">' +
      headMedia +
      '<span class="qr-id"><b>' +
      esc(tea.name) +
      '</b><span class="qr-native">' +
      esc(nativeText) +
      '</span><span class="qr-group">' +
      esc(meta) +
      "</span></span></div>" +
      chipHtml +
      (opt.reason ? '<p class="qr-reason">' + esc(opt.reason) + "</p>" : "") +
      '<p class="qr-flavor">' +
      esc(tea.flavor || tea.oneLine || "") +
      "</p>" +
      (origin
        ? '<p class="qr-origin"><b>' +
          esc(t("quiz.origin")) +
          "</b> " +
          esc(origin) +
          "</p>"
        : "") +
      '<div class="qr-stats">' +
      '<div class="qr-stat"><b>' +
      esc(tea.temp) +
      "℃</b><span>" +
      esc(tea.tempRange) +
      "</span></div>" +
      '<div class="qr-stat"><b>' +
      esc(tea.leaf) +
      "</b><span>" +
      esc(tea.water) +
      "</span></div>" +
      '<div class="qr-stat"><b>' +
      esc(fmtDur(tea.steeps[0])) +
      "</b><span>" +
      esc(t("quiz.firstSteep")) +
      "</span></div>" +
      "</div>" +
      '<div class="qr-actions">' +
      '<button class="btn btn-primary" type="button" data-brew="' +
      tea.id +
      '">' +
      esc(t("quiz.brew")) +
      "</button>" +
      '<button class="btn btn-outline" type="button" data-guide="' +
      tea.id +
      '">' +
      esc(t("quiz.guide")) +
      "</button>" +
      "</div>" +
      (opt.best ? teaShopBlockHtml(tea.id) + buyBlockHtml(tea) : "") +
      "</article>"
    );
  }

  function bindQuizActions(root) {
    $$("[data-brew]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-brew");
        setTimerTea(id, 1);
        go("timer");
        var tea = D.byId(id);
        toast(t("toast.toTimer", { name: tea.name }));
      });
    });
    $$("[data-guide]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        openTeaInGuide(btn.getAttribute("data-guide"), true);
      });
    });
    var again = $("#quizRestart", root);
    if (again) {
      again.addEventListener("click", function () {
        openQuiz();
      });
    }
  }

  function renderQuizQuestion(body) {
    var total = QUIZ.length;
    var step = quizState.step;
    var q = QUIZ[step];
    var opts = q.opts
      .map(function (o, idx) {
        var on = quizOptionPressed(step, idx);
        return (
          '<button class="quiz-opt' +
          (on ? " pressed" : "") +
          '" type="button" data-opt="' +
          idx +
          '" aria-pressed="' +
          on +
          '"><span class="qo-mark" aria-hidden="true"></span><span>' +
          esc(t(o.key)) +
          "</span></button>"
        );
      })
      .join("");

    body.innerHTML =
      '<div class="quiz-step">' +
      '<p class="eyebrow">' +
      esc(t("quiz.kicker")) +
      "</p>" +
      '<h1 class="quiz-q">' +
      esc(t(q.key)) +
      "</h1>" +
      (step === 0 ? '<p class="quiz-lead">' + esc(t("quiz.lead")) + "</p>" : "") +
      '<div class="quiz-opts" role="group" aria-label="' +
      esc(t(q.key)) +
      '">' +
      opts +
      "</div>" +
      "</div>";

    $$(".quiz-opt", body).forEach(function (btn) {
      btn.addEventListener("click", function () {
        chooseQuizOption(step, Number(btn.getAttribute("data-opt")));
      });
    });
  }

  function renderQuizResult(body) {
    var rows = quizRanking();
    var pick = quizPick(rows);
    if (!pick) {
      body.innerHTML = '<div class="empty">' + esc(t("quiz.resultLead")) + "</div>";
      return;
    }
    quizState.result = pick;
    var best = pick.best.tea;
    var chips = quizReasonChips(pick.best);
    var why = "";
    if (chips.length === 2) why = t("quiz.whyTwo", { a: t(chips[0]), b: t(chips[1]) });
    else if (chips.length === 1) why = t("quiz.whyOne", { a: t(chips[0]) });

    body.innerHTML =
      '<div class="quiz-result">' +
      '<p class="eyebrow">' +
      esc(t("quiz.resultKicker")) +
      "</p>" +
      '<h1 class="quiz-q">' +
      esc(t("quiz.resultTitle")) +
      "</h1>" +
      '<p class="quiz-lead">' +
      esc(t("quiz.resultLead")) +
      "</p>" +
      quizCardHtml(best, { best: true, reason: why, chips: chips }) +
      '<div class="section-head"><h2>' +
      esc(t("quiz.altTitle")) +
      "</h2><span>" +
      esc(t("quiz.altCount")) +
      "</span></div>" +
      pick.alts
        .map(function (row) {
          return quizCardHtml(row.tea, { best: false });
        })
        .join("") +
      '<button class="btn btn-dark btn-block quiz-restart" type="button" id="quizRestart">' +
      esc(t("quiz.restart")) +
      "</button>" +
      "</div>";

    bindQuizActions(body);
    window.scrollTo(0, 0);
  }

  function renderQuiz() {
    var body = $("#quizBody");
    if (!body) return;
    var total = QUIZ.length;
    var step = Math.min(quizState.step, total);
    var bar = $("#quizBar");
    var count = $("#quizCount");
    /* 막대는 지금 보고 있는 문항 번호에 맞춥니다 (3 / 10 → 30%) */
    var pct = step >= total ? 100 : Math.round(((step + 1) / total) * 100);
    if (bar) bar.style.width = pct + "%";
    if (count) count.textContent = t("quiz.progress", { n: Math.min(step + 1, total), total: total });
    if (step >= total) {
      renderQuizResult(body);
      return;
    }
    renderQuizQuestion(body);
  }

  function bindQuiz() {
    var back = $("#quizBack");
    if (back) back.addEventListener("click", quizBack);
    var eback = $("#examBack");
    if (eback)
      eback.addEventListener("click", function () {
        go("culture");
      });
  }

  /* ============================================================
     6. 파트너 티룸 · 전자책·커머스 연결
     ============================================================ */
  var SHOPS_KEY = "teafai.shops.v1";
  var AFF_KEY = "teafai.affiliate.v1";
  var PARTNER = { shops: [], affiliate: null };
  var DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var WEEK_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

  /* 데이터 파일은 4개 언어 문구를 함께 갖습니다 */
  function l10n(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    /* 광동어는 광동어 문구를 먼저 쓰고, 없으면 번체 중국어 → 영어 */
    var key = lang === "yue" ? "yue" : lang;
    var out = obj[key];
    if (!out && key === "yue") out = obj["zh-TW"];
    if (out && (lang === "yue" || lang === "zh-TW")) return hanConv(out);
    return out || obj.en || obj.ko || "";
  }

  function seedJson() {
    var node = document.getElementById("teafai-seed");
    if (!node) return null;
    try {
      return JSON.parse(node.textContent || "");
    } catch (e) {
      return null;
    }
  }

  function readJson(url, storeKey) {
    return window
      .fetch(url, { credentials: "same-origin" })
      .then(function (res) {
        if (!res.ok) throw new Error("http " + res.status);
        return res.json();
      })
      .then(function (data) {
        storeSet(storeKey, data);
        return data;
      });
  }

  function loadPartnerData() {
    var seed = seedJson() || {};
    var cachedShops = storeGet(SHOPS_KEY, null);
    var cachedAff = storeGet(AFF_KEY, null);
    PARTNER.shops = (cachedShops && cachedShops.shops) || seed.shops || [];
    PARTNER.affiliate = cachedAff || seed.affiliate || null;
    renderPartnerSections();

    /* 단일 파일(file://)에서는 fetch 가 막히므로 내장 사본만 씁니다 */
    if (!("fetch" in window) || location.protocol === "file:") return;
    Promise.all([
      readJson("data/shops.json", SHOPS_KEY).catch(function () {
        return null;
      }),
      readJson("data/affiliate.json", AFF_KEY).catch(function () {
        return null;
      })
    ]).then(function (res) {
      var changed = false;
      if (res[0] && res[0].shops) {
        PARTNER.shops = res[0].shops;
        changed = true;
      }
      if (res[1]) {
        PARTNER.affiliate = res[1];
        changed = true;
      }
      if (changed) renderPartnerSections();
    });
  }

  function renderPartnerSections() {
    renderRegionChips();
    renderPartnerShops();
    renderHomeShops();
    /* 차 목록은 여기서 다시 그리지 않습니다. 파트너 데이터가 도착할 때마다
       554장 목록을 통째로 다시 만드는 중복 렌더링이었고, 상세의 구매·
       찻집 블록은 카드를 펼칠 때 최신 데이터로 만들어집니다 */
    renderDoneExtra();
    if (currentView === "quiz") renderQuiz();
  }

  /* 서울 시간 기준 영업 상태 (해외에서도 매장 시간대로 판단) */
  function seoulClock() {
    var d = new Date();
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Seoul",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).formatToParts(d);
      var out = {};
      for (var i = 0; i < parts.length; i++) out[parts[i].type] = parts[i].value;
      var wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(out.weekday);
      var hh = parseInt(out.hour, 10) % 24;
      var mm = parseInt(out.minute, 10);
      if (wd >= 0 && !isNaN(hh) && !isNaN(mm)) return { day: wd, minutes: hh * 60 + mm };
    } catch (e) {
      /* Intl 을 못 쓰면 기기 시간대로 */
    }
    return { day: d.getDay(), minutes: d.getHours() * 60 + d.getMinutes() };
  }

  function shopStatus(shop) {
    var clock = seoulClock();
    var span = (shop.hours || {})[DAY_KEYS[clock.day]];
    /* 영업시간 정보가 아예 없는 매장은 휴무로 단정하지 않습니다 */
    if (!span && !WEEK_ORDER.some(function (day) { return (shop.hours || {})[day]; })) return { key: "" };
    if (!span) return { key: "closedToday" };
    var m = /^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/.exec(String(span));
    if (!m) return { key: "" };
    var open = Number(m[1]) * 60 + Number(m[2]);
    var close = Number(m[3]) * 60 + Number(m[4]);
    if (clock.minutes < open) return { key: "before", time: m[1] + ":" + m[2] };
    if (clock.minutes >= close) return { key: "closed" };
    return { key: "open" };
  }

  function won(n) {
    if (n == null || n === "") return "";
    var num = Number(n).toLocaleString("en-US");
    return lang === "ko" ? num + "원" : "₩" + num;
  }

  function koNameOf(id) {
    var list = D.TEAS || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return (list[i].ko && list[i].ko.name) || list[i].sub || "";
    }
    return "";
  }

  /* 취향 태그가 겹치는 수 — 퀴즈 결과가 있으면 그 차 기준 */
  function tasteMatch(shop) {
    var mine = traitList(referenceTeaId());
    var n = 0;
    (shop.tasteTags || []).forEach(function (tag) {
      if (mine.indexOf(tag) >= 0) n += 1;
    });
    return n;
  }

  function mapHref(shop) {
    return (shop.maps && (shop.maps.naver || shop.maps.kakao || shop.maps.google)) || shop.placeUrl || "";
  }

  /* 지도 앱 아이콘 버튼 (2026-12-21 CHOI 지시: 네이버지도·카카오맵·구글맵 아이콘 + 밑에 이름) */
  var MAP_APP_ICONS = {
    naver:
      '<svg viewBox="0 0 48 48" aria-hidden="true" style="clip-path:inset(0 round 11px)"><image href="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCADAAMADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD83KKM9qKAEJ5xSk4qW1tLm8uI7OzgkmnmYJHHGu5mY9AAOtfe/wCy5/wTivPEC2fjT40h7e0cLNDo6HDsDyPNPb/doA+Pfhl8Efib8Xr9bHwL4Uu75S217koUhT1y54/CvuH4Pf8ABLS28uDVPi54jkuJDhmsbEmOP6F/vV98+EvA3hbwRpUOj+GdEtbC1gUKqQxhRgfSt+gDx74f/sofA74cKj+HfAmmxXCf8vBj3Stj1Y8mvU7XRdKslCWtjFGB2VcVeooAYsMSj5Y1FOwPQUtFAB9KOaKKADmiiigBMdjikaKNvvID9RTqKAKlzpWnXSFJ7SN1PUEV5548/Zv+D3xGhZPFPgfTL1yOHkhBZT6g9jXp1FAHwJ8Xf+CW/hHVIp9R+F2tz6Pc8slrOxlgY+nPKj6V8NfFr9mj4vfBq4kXxf4WnNlG2Fv7ZTJAw9SRyv41+8GKzdb8O6L4ispdO1nTbe7t5l2vHLGGVh9DQB/O8ODx1pRyc1+lv7T/APwTf0vVkuvF/wAFwlhffNLLpbcQzHvsP8Le3evzi17QdY8MatdaDr2nT2N9ZyGKaCZCrKwODxQBQI70gGfwpKcBigBB1p0UUtxMkEEbPJIwVEUZLE9AKZX2t/wTu/ZcX4j+Ix8WfGFiJNC0eXFhBIvFzcr/ABH1Vf50Ae0/sKfsS2/hK1tPit8T9NWTWp0Eun2My5FopGQ7A/xkflX3lHHHEoSNQFHTFNghjt4liiUKqjAAGKkoAKKKKACiiigAorzP4o/tBeAPhdFJBqF99v1QD5LC1IZ8/wC0eij3r5a8a/tYfEzxdJJHo08ehWbZ2x2/zSY93Pf6Yr6nKOD8yzde0hHlh3eh4+OzzC4H3ZO77I+5b3WNJ01C+oala26jvLMq/wAzXM33xi+GGnOUvfG2lxkdR52f5V+eN3qWv+IpzPrOrXl87HJM8zOPyJxUsOjORxx9BX2VLw4oU1/tFZ38kfOVuL5p2pwX3n6DWnxo+Fl84jtfHOlOx6DzcfzrpbDxDoWqgNpusWdznoIp1Y/kDX5qy6PIB9PUZqtbz6to83n6XfXFnIOQ8EhQ5/CnV8OMPOP7is0/NE0eMKl/fgmfqHn9aK/P7wf+018VPBs0aXGrjV7VBgw3g3Ej2brX098Lf2nvAfxEWLT7+X+xNXY7fs1y48uQ/wCw/Q/Svkc24LzPK4upy88O6/yPocFn+Exj5b8r8z2OijIIBByDzRXyNmtGe4tQooooARlDAqVBB6g18m/to/sb6N8a9Cl8WeE7WK08W2MZMbqoAvFH/LN/f0P4V9Z0jqrqVYZB60Afzt63oup+HNWutD1qzktb6ylaGeGRcMjg4INUsn1r9Hv+CkP7LkU1o/xv8GaeFuLcAazDEv8ArI+02B3HevzgzQBveAvCGqeP/GWkeDdHiZ7rVbpLdcDO1SfmY+wFfu/8HfhzpHwt+H2j+DtHt0ii0+2SM4H3mx8xJ7knNfnB/wAEwPhInib4g6p8StRtt9voMYtbUsvHnuMsR/wHAr9VFAUAAcCgBaKKKACiiigBskiRI0kjBVUZJJwAPWvkr9oT9q+WGS68F/Da5CMCYrrU1PI7FY/8am/az/aBm01pfhv4RvSkzLjUbiJuVB/gBHf1r46aZ2YknJPJr9h4H4KhVgsxzCN1vGL/ADZ8bnmdyi3h8O/Vl2a8uL24a4vLiSaWRizPIxJY+pJrRs9px+lYsZJYVo20jKAOlfrVSnGEeWCsj4ypeWrOm094k6kVqw3kacZHPeuUhnfkZxip/tEn9815dWhzPU5ZU7nSTXyMCMjNZd1OjEjIrLed88sagknfJO6nTw6jsEadhLsqT15FZrTNE++NyrA5BB5BqzLIWz0qjLzmvRpwTVmdEFY+j/gD+1VqnhR4PCfj25kvtILBIbt2LS2wPYk/eX+Vfa1hf2eqWcOoWFwk9vOgkjkQ5DKehFfko25RwK+kf2Vfj9deF9Vh8BeKr5n0m7YJaSSNn7PIei59DX5lxrwTCrCWYZfG0lrKK6+aPr8kzuVOSw+Id10fY+4qKRWV1DIQQRkEd6WvxNqzsz7hO4UUUUAZPirw9p/inQL3QtUt1mtryFoZUYAhlYYNfhb+0T8J7z4MfFjXPBc0LJaxTNPYsejwMcrg98dDX70HkYr89/8AgqZ8Io7rw9o/xX0+3/f6bKLO8ZV5MMhwufo2DQB7b/wT5+Hg8Dfs8aFcT2/l3WtK2pykjDHzCSoP0HFfTdc/4B0S28OeENK0Wzj2Q2lqkSL6ADpXQUAFFFFABXn3xz+JEPwy8AX2uBwLuVTBarnkyMOCPpXoNfDH7aHjuXXfHMPhK2nLWejxjcoPBmbrn6V9Pwjk/wDbOZwoy+Fav0R5WcYz6lhXJbvRHzvqmoXmq31xqN9M0txcyNJI7HJZic1WjjOfrUqxlmx+FWoLRmOCOK/pnmhQp8i0SPzKUru7IoUPHFadvENmW44oSyIXp2Nff3wg+HHga9+HWh3d54V06aeW1VpJHhBZjjqTXx3EvE8clpxm43uzty7L5ZlUdODtY+CokUHaDU2xSK/R6X4V/DyaJom8H6WAylTiADrXxl8dfhRcfDfxY6W8Df2RfEyWcgHA9U+o/lXi5Nxph83rOjKPLLpfqbZnkVbL4KrJ3R5W8QbjHWmS2zkcKfyrQhtg0yAjgsAa+/vBvw08BzeFdLlm8J6bI72sbMzQ5JJFdme8UQyNRbjzcxz5Xlk8zm4wdrH5zPAwzhTmqxjODkf/AF6/SvxB8MPh+miX0kfhHS0ZbdyCIACOK/PHUrFEu7lUXaqzOB7AMa6OHOLKeeuSjBx5TTM8tnlbjGbvc5mRKbCzxOJEYqykFWHUEdxWpPZkc4qg8JSvtlONSNmeapH6Afss/FRviD4HTTNSuN+qaMBDMSfmdP4Wr2yvzo/Zl8dz+CPilp4MxWy1RvslypPGD0P1Br9F+OCOciv5z44yZZTmcnTVoT1X6n6VkONeLwqUt46BRRRXxh7YV5d+0t4Ah+JPwa8TeFXiVnvLCRYiR92THDD3Feo1V1O2W7sZreQArIhUj2oAltV2W6KOgFS0iqAoA7CloAKKKKAI7iUQW8sx6RozfkK/Lr4jau/iHxxrWrO5k8+7kIY+ma/THxlcNa+ENbulODDp07gj1CGvy/uYzLdSykHLyM35mv1vwvpRjKvXfkj4ziyrb2dP5lK3tyzdOta9takds5otLUccVrW9ofSv0rHYtR2Ph5TKotDtPFfoZ8GwB8NtBA/59F/lXwQ1vhDwelffXwgUr8OdCHparX5Tx3X9rh6fqfUcJSviZeh2WB6Vx/xS+Hun/EXwnd6FdRoJ2QtazMP9VKOhrsSQoJJ6VGHWZMqwKnuK/NqFaeHqKrTdmj7zEUoV6bpTV0z84dV8Pal4e1mbRtWtTDdWs3lyKR3B6+4PX8a/QbwQMeE9KB/59Y//AEGvIP2jvhQdctV8baLDm8tMC6RRzJGP4vqK9f8ABYK+FtLBH/LrHn/vkV9Pn2bRzXCUp/aW58xkeAngMbVpyWnQt+IgP7Cv/wDr3k/lX5w6jak3t1gf8t5P/QjX6P8AiEZ0O/8A+vd/5V+fV9aD7ZcEjrM//oRr2OA63sXV+R5/GMuWpT9Dkrizf0+tZVzZnnjNdhc2px0NZVza5ycHNfruDxXMfHRmc7ZPLp2o21/ESjW8quCPUGv1E8E6t/bvhDRtYBz9rsopCfcqM1+ZM1sCcYr9D/gDdG8+EPhuYknFu0f/AHy2K+C8Taaq4WjX6p2+8+z4TrP206fdXPQaKKK/Gj7wKbINyEe1OoPIxQADoKKB0ooAKKKKAMTxzEZ/BWvwryX0y4Ufihr80ntmEzLtP3iP1r9QNQtlvNPurRxkTQvGR9RX5wa9pT6Zr9/YyDDQ3LoR9Ca/U/DnFKnGtS66M+G4wi1KnP1RnWdqcjiteC1wB8pptlbjjIJ5rYig46fXivrcwxPvPU+ElMpNbMUOV4r7p+EuB8PdFHT/AEZf5V8VG3AU544r7W+FfHgPSEPa3Wvzjiuv7WjD1Pq+D3fFy9Dp74kWc5BwRG38q8V+CXxNa91nUvAus3BNxDcSvZyOeXTccp9RXtV//wAeU4/6Zt/Kvhu+vLvSPE9zqenSmK7tr2SWJx2YMa+by6hCvTnGe/Q9/iDMJ5dWo1I7dUfcjRxyo0cqB1cEEEcGnwQxwxLHEgRVGFA6AVyfwz8dWnjzw3b6pHhblVCXMXdJAOfwPWuwHYV5004NwZ9Fh61PFQjWp7NGbr//ACBb4esDj9K+D7yEm5nBB/1r/wDoRr7y10D+x73PaF/5V8OXMYN3cDH/AC1f+Zr67hWt7HnPhONHarT9DBlticjB/Ksy6tPlzt556V08kAPQVnXcA2HjrX6XgsXdpo+JjM5C4tSTkA198/s+WxtPhB4dhYYPlSN+b5r4da1aSVYlHLMFA+tfoF8ONMbR/Amh6c67Whsoww9yMmvnvELEqWCpUr6t3PtuD4uWInPsjpKKKK/Iz9DCiiigAFFIOgpaACiiigAr4s/aJ8Ft4d+IdxeRxFbXU1+0xsF43fxCvtOvN/jp4EXxn4Qke3iDXthmaE45IHUV9Bw3mf8AZmMUm/dlozweIsC8bg3y/FHVHxnYwexrXih4+7UEVsYZTGUOVbBHvWnDGMZI/Cv0DMMWpe8j8jm7OxA0RKn5exr7J+GLxp4H0kGVAfs6jBYZ6V8irCG7cVZS5v41CRX06KOiq5Ar4LNq8aqtJ7Hr5Nmv9lVXU5b3Vj7WvpoTZT/vo8+W38Y9K+ItYhL61fHsbqT/ANCNWftupkEHULgg+shqDyySSep5zXgU8ZGgmos6c5zr+1uX3bWOi+F3jO88DeJI7oOTY3JEV3Fngrnh/qP5Zr63stRtL22juYLqJ45VDqwccg18TeTu6jmrkMt7GoSO+mQAcKHNDrwrvV6mmUcQ1Mrg6bXNE+x9cliOj3v76M/uX/jHpXxXcQhbidsdZXz+Zq+09+ylTqFwQeoMhwaiePK/U17eU1Y0Xo9zkzvOf7WlGXLaxlyRd8VnXEec46VuSRYzWdcR4yMfjX3uAxV7HhIu/DTwlJ4r8c6ZpUcJdPNEspA6IvJNfc8caQxrFGoCIoVQOwFeN/s5eBP7G0aXxRfQ7bnUPli3DlY//r17NXxXFOaf2hiuSL92Gh+r8LYB4TCe0n8U9fl0CiiivmD6cKKKKAGocoD6inVHbtuhUg9qkoAKKKKACkIDAqwyDwQe4paKE7Ba6sz5Y+O/w8HhbXDr2mwbdP1B8kKOI5D1H415tDnAB719teKvDen+LNDudE1KMNFOpAJ6q3ZhXx/4n8M33hTXLnRL+NleBvlYjh07NX0NPN5ToKE3qj8t4lyj6lX9vTXuS/BlOMZwDUmxQTxUcY7YqUkdO9fIZpmfK3qfMJAoUcnFLhf7tN689aAc/l6V8fiM4UZaM0UR6queFqQVEnJHQVIACelTQzluW4nEeMZ6UOo9aAB60EcCvsMszNSa1MZRK0o+XrXS/DHwHJ428RxQzRn7FasJLhu2Afu/jWHZabd6rfQ6dYxGWa4cIigdSa+rvh74LtPBPh+HToUH2hxvuJO7OetfY/2rKlQtB6s+g4dyh5jieaXwR3/yOjtreC0gjtbaNY4olCIo6ACpKKK+fbcndn63GKirIKKKKQwpD0NLTXOFP0oApaJdLd6dDcIflkQMPxq/Xl/7OXjmL4gfCLwx4ojkDm/06KV8dmxyD716hQAUUUUAFFFFABXnfxj+HqeMNEOoadADqlgpaMjrIndD6+1eiUfjQ9VY5cZhKeOoyo1Foz4cAZGKuCGUkEeh7inFjk1678cvh2NJvj4u0m3C2l03+koi8RyH+LHoa8lwW5r814gxNTC1nCZ+R43AzwFd0anT8RPqRSr1xkUoHUUuMV8XUxEpPc5RyDB7U/imr1xUm0ketKniZRle4mhF98dKDgdxwKXaR1rvPhN4DbxfrIvb2I/2bYsGkJHDt2Svr8ixdXEVVTgaYbCTxlaNGmtWd58D/h+NOtf+Eu1a3H2m6XFqjDmNP731P8q9dpERY1CIoVVAAAGAB6Clr9OirJJn6/l2Ap5dh40afTfzYUUUVR3BRRRQAVDdyCOBmPpU1YHjfWYND8PXupXEqxx20LSszHgACgD4x/4JhfE9NY+Gt74Du583Ph+8bywx5MMnzLgegzivuxWDKGHevxI/Yt+LR+FHxs0ua7uDHpmuEadd88AsfkP596/ajRdQiv7KOaNwwZQQQaANCiiigAooooAKKKKAK2p6daatYT6bfRCSC4Qo6kZ4NfJ3j3wbeeCdel06ZGNtIS9vIejJX11XK/ETwRa+NtCks2VRdwgvbSEdG9Poa+e4iyhZnhm4fHHb/I8HPsqWYUeeC9+O3+R8mjkkjpS1Pe6fd6XeTafewtFPAxR1YYPFQV+NTg6cnGW6Py+acXZ7ir1FWIxhcVAgJYYFTIskjrFGhZ3IVQOST2qEnN8sSLN6I0vD+g3vifV7fR9PjLSSsNxxwq9ya+rPDHh2x8L6Nb6RYxhViX52H8Tdya5T4SeAF8J6QuoX0YGo3ihnyOY17LXoFfsHDGT/ANnYdVai9+X4H6Xw7lCwVL29Re/L8EFFFFfUn0wUUUUAFFFFAASAMnpXy5+318T4/AnwJ1yG3n2XmsINOt8HDAyHBYfQc19NahcpbW7yMcADNfkp/wAFGvjEPG3xLtvAWm3XmWPhxS8+1uDcOP1wKAPkKOWSGRZYpCjxsGRh1Ug5Br9ev2Gf2iLf4rfDe20/VbtTruiKtpfIW+ZwBhZMehFfkGAM16P8BfjJrfwQ+INl4u0p2e23CK+t8/LPAT8wI9R1FAH70xSLIgdTkEU+vMvhF8WfDnxF8MWHiLw/qMd1ZXsYaNw2Sp7o3oR0Ir0tJEkGUYGgB1FFFABRRRQAUUUUAeRfG74dS6rbHxVokGbu3H+kxqOZI/UepFeBL8/cV9suiyKUdQVYYIPcV4b4++Bd/LqEmq+ESjxTEu9qx2lW/wBk9MV+fcUcOTrT+t4SN291+p8RxDkcpy+s4aN77pHjkagdSK9g+C3w8e/uE8XatEDbR/8AHpGR99v7/wBKqeEPgVr1zfRz+JgtnaRnc0QYM8ntxwBXvdnaW9jaxWdrEscUKhEVRgACubhnhqoqv1rGRslsn3OfIMhnKp9YxUbJbImooor9KPv9gooooAKKKKACkZgg3McCgsFG5jwK4/x1440rwxpN1qGo38Vra2sTSzTyMAqIBySaAPN/2pPjrpXwd+HOp+I7idDdBDDZQbvmlnbhQB7da/FTXtb1HxLrV7r+rTma81Cd7idz3djk17R+1p+0PefHXx24sJnXw5pLtFp8RP8ArOxlI9T/ACrwnGOlACAYpc8YpoHOadg4zQB7Z+zP+0z4j+AfiJVZpr3w7eOPtlju6f8ATRPRh+tfrJ8I/jl4R+JPh+31/wAMaxFe2kqjcAw8yJv7rr1Br8Lq7L4Y/Fvx18I9cXXfBWsyWr8edbsSYZx6Ov8AWgD99rTUba6QNHIDVvIPQ18AfBD/AIKC+B/FCW+l+N5P+Ec1Q4QtIc28rdMq3bJ7V9e+HfiTpmr2sd1ZX0N1BIAVkibcDQB6FRWRa+I7K4A/eir6X9tJ92QUAWKKYJom6OKduX+8KAFooyPWjI9aACiijI9aACikLKP4hTTLGOrCgB9FV5L62j+9IKpXfiGytxnzQcUAatV7m9gt0LO4GK4/WPH1nZQySyXCRRqMl3OABXy38a/27vht4DS4sdL1L/hINWTKi1tG+RW/236CgD6V8f8AxS0Dwho11rGtatBYWNshaWeZ8AD29T7V+WH7WP7XuqfGa9k8KeEpp7PwvA53nOHvWB+83+z6CvL/AIy/tBfEP426mbjxPqbRafGxNvp0DFYYx2yP4j7mvNOgoAbSg4oJyaXrQB//2Q==" width="48" height="48"/></svg>',
    kakao:
      '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="11" fill="#fee500"/><path d="M24 7c6.6 0 12 5.2 12 11.7C36 27.5 24 41 24 41S12 27.5 12 18.7C12 12.2 17.4 7 24 7z" fill="#2d6cdf"/><circle cx="24" cy="18.5" r="5" fill="#fff"/></svg>',
    google:
      '<svg viewBox="0 0 48 48" aria-hidden="true" style="clip-path:inset(0 round 11px)"><image href="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgICAgMCAgIDAwMDBAYEBAQEBAgGBgUGCQgKCgkICQkKDA8MCgsOCwkJDRENDg8QEBEQCgwSExIQEw8QEBD/2wBDAQMDAwQDBAgEBAgQCwkLEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBD/wAARCADAAMADASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD83CO1HSiigAByKUAd6ktbW5vriOzs4JJp5mCRxxqWZmPQADqa+9v2XP8AgnFea+ln40+NO+C0cLNDo6cOwPI809v92gD4/wDhl8Efib8Xb9bHwL4Vu75S217kqUhT1y54/Cvt/wCD3/BLO28uHU/i54jkuHOGNhYkxxj2L/er768JeBvC3gjSodH8M6Ja2FrAoVUhjCjA+lb9AHj3w/8A2UPgd8N1R/DvgPTYrhMf6QY90rfVjya9TtdF0qyQJa2MUY9AuKvUUAMWGJR8sainYHoKWigA+lHNFFABzRRRQAmOxxSNFG33kB+op1FAFS50rTrpCk9pG6nqCK888efs3/B74jQsninwPpl65HDyQgsp9Qexr06igD4E+Lv/AAS48I6pFPqPwt1ufR7rlktZyZYGPpzyo+lfDXxa/Zq+L3wYuZR4u8LTmyQnF/bKZIGHqSOV/Gv3gxWbrfh3RfEVlLp2s6bb3dvMpV0ljDKw+hoA/ndLGjca/S79qD/gm9perLdeMPguEsL/AJll0tv9TN3Oz+63t3r84te0DWPC+rXOha9p09jfWchimgmQqysDg8UAZ4NKSTSUoOO1ADQfm5qSGGW4lSCCNnkkYKiqMliegFMA56V9r/8ABO79l1fiP4jHxZ8YWIk0LR5cWEMi8XNwP4j6qv8AOgD2f9hT9iW38I2lp8Vvihpqya3Ool0+xmUEWinkOwP8ZHT0r7zjjjiUJGoCjpimwQx28SxRKFVRgADFSUAFFFFABRRRQAUUda53xN8QfCPg+Pf4g1u3tj2j3bpG+iirp051ZcsFdjUXLY6KivCNf/aw8O2cpi0Dw7e6go482VxCPyIJritS/a38XOx/s7w5p0I7eazOf0Ir38NwrmeJXNGnZebOatiqeH+Nn1ZRXyXbftdeNI3zeeH9LmX0Qup/U11OifthaTJMsWv+Eru2Q/elt51l2/8AAcA/rW1bg7N6K5vZ39GjiWc4S9nKx9F0VxnhP4v/AA/8asItD8QQGcjP2ef91L+R/wAa7P39a+er4athZclaLi/NHo0q1Osr03cKKKKwNAooooARlDDaVBB6g18m/tofsbaN8a9Cl8WeE7WKz8XWMZMciqFF2o/5Zv7+h/CvrOkdVdSrDIPUUAfzt63omqeHNWutD1qzltb2ylaGeGRcMjg4INUQc1+kH/BSH9lyKa0k+N/gzTwtxbgDWYYl/wBZH2mwO471+b/HagDf8BeD9T8f+MtI8G6PEz3WrXSW64GdoJ+Zj7AV+73wd+HOkfC34f6P4O0e2SKHT7ZIzgfebHzEnvk5r84P+CYHwkTxN8QtU+JWoW2+30GMW1qWXjz3GWI/4DgV+qigKAAOBQAtFFFABRRRQAVn61rmmeH7CXU9XvIra2hUlpJGwPoPU+1ReJPEWmeF9JudZ1e4WC2tkLuzH9B718XfFD4t6v8AEnV2ZpHg0uBz9ltgeMf3m9WrCriIUmovdn0WQcPV86qXWlNbv9Eei/Eb9pHVtXkm0zwWWsbPJU3RH72Qe390frXi93eXV7M1zeXMk0shyzyMWJ+pNU4m4qbORwK+14eqRjZpan02Y5TRwNP2dGJBJnHeqc464q7IOozVWYZXIr9UwNTmSPybOaHLJlNh71EwG4d6mfioiORXuLY+ExMbNj4ppYZVeKRkZTlWU4IPtXsnw0/aM8V+EpYtO8QTPq+mZCkSnMsS+qt3/GvGAPmzVmMHrXj5rgMNjqbhXin+Zy0cXWwkuelKx+hfhPxjoPjXS01bQL5J4WHzDOHjPow7GtuvgX4f+Ptc+H+uR6rpEp2MQJ4CfklT0I/lX2t4E8baT460KDWdJlBVxiSMn5o37qa/Gc8yOWV1OaGsHt5ep91lGcwzCPJLSaOkooor589wKKKKAMnxV4e0/wAU6Be6Fqlus1teQtDKjAEMrDBr8Lf2ifhPefBj4sa54LmhZLWKZp7Fj0eBjlcHvjoa/eg8jFfnv/wVM+EUd34e0f4rafb/AL/TJRZ3jBeTFIcLn6Ng0Ae2/wDBPn4ef8IN+zxoNxPB5d1rStqUpIwx80kgH6Divpuuf8A6HbeHPCGlaLZxiOG0tUiRfQAdK6CgAooooAKQkKCxIwOtLXA/GzxuPAvgLUNSiZRdTqbe2BOMuw7fSs6tRUoOcuh04PCzxteGHp7ydj53/aR+K8virxA/hPSp/wDiWaa22UqeJpR1+oFeOwtgg1Vd5JZXmmYs7sWZj3J5JqaM8gCvkI4qVau6knuf0hgMrpZVgo4Wktlr5vuaMb89cGrQPA5qjE3QmvX/AIN/Be98eyLrGr77bRomxnGGnI7L7e9fo2S42NCHPN6I+J4inTw8HOo7I4DR/DOveJJxa6LpdxdyHqI0JA+p7V32l/syfEbU4i93DbaeD0E0mSfyzX1d4f8ADmjeGLJNP0SwitYUG0BFwT9T1NaeBXuS4vxVP3cMkl56n4/jeTFyd1ofHerfsrfEe0hM1k1nfMP+WcUmDj8cV5p4m8CeLfCMvleINDubTsHZPkP0boa/Q8gVT1XSdO1q0ex1SziuoJFKtHKoYYP16fhXdguPsbSkliYqUfLRnz2LyKlXTdN2Z+byjpntVhO1e5/Gz9ns+GopvFfg1Hk05fnuLTBZ4R6r6r/KvDo1zX3VHN6GZ0FWoPT8j4TMMLVwVR06qJVXkHFej/Bf4j3PgLxPH50rHTb1ljuY88A9A34V52i8+9TBcdRXzmZVIV4Spz2ZxUMTPC1VVpvVH6IW1xFdwR3MDq8cqh1YHIIPSpa8k/Zz8aP4j8HjSLtw11pJ8rJblo/4TXrdfmFek6NRw7H63gcVHGUI1o9QooorI6wry79pbwDF8Sfg14n8KyRq0l5YSLESPuvjhh7ivUaq6nbLd2M1vIAVkQqR7UAS2q7LdFHQCpaRVAUAdhS0AFFFFABXyx+1/wCJBcappHhmCQn7NGbiZe24/d/Svqc9K+Jv2ipjf/FPUjnPkKkP5CvFz2v7HC27s+24Bw0a2bKcvsps8oVCetTohHGKsJasccVZiszn7p5r4qGLUGfuVaorG98NvBtx458XWPh+MERyN5k7D+GMct+fT8a+7dH0my0XTbbTNPhWG3toxGiKMAAV8/fso6BHHca1rskQ3qEt42I6A5JA/ECvo6vvsrqOrhoz7n4VxrjniMe6Cfuw/MKKKK9E+MCiiigCOeCK5ieCZA8bqVZSMgg9q+Kfjd8Ph4C8ZSJaRbdP1AG4tgBwnPzL+FfbVeKftTaLHeeC7bVtgMtjdJg45Ctwf5V7OSY+eDr8qfuy3PnuJMHHEYN1PtR1PlKNTnPFTAd6REI4xUirxXq47MFfc/MbXPVv2b9fXR/H6WU0hWLUojDj1f8Ahr65ByMmvhP4e3ZsfG2i3YOBHdoc/jX3WpyM18vXrKtPmP0PhKs5YaVN9H+YtFFFYn1gU2QbkI9qdQeRigAHQUUDpRQAUUUUAFfF/wAabFn+JetOyk7psjjqK+0D0NfMPxx0Vo/Hk1xswtxEjg+pxXyXGE3TwSmujPtOB8QsPmEr9YnjcennPQflV2HTwMADP4Vuppf+zV2DSwMZWvyyePZ+o1scrbntH7NSxw+HNRgUAOLvc30I4r2OvD/gZeppurXelyfKLtA6f7y9vyNe4e9frvCuLji8tg09VdM/FuIk/wC0Jz76hRRRX0Z4YUUUUAFeY/tEzQxfDLUFlxmR40TP94nivTq8E/am8RRppem+GIX3S3Ev2mUD+FV6fmc0nU9l7/Y8rOqyo4Go31Vj5tAA5NABPTpTlU/hTtgPIFcGIzBz6n5VY1PCiO3iXTFUcm6j/wDQhX3ov3R9B/KviL4XWEmoeP8ARLZU3A3Ks3HQDvX26v3RmqwU3Ui2z7rhKDVOpLu0LRRRXcfYBRRRQACikHQUtABRRRQAV5b8bdA+2W9lq8ceTATG5A7Hua9SrP17SotZ0u4sJRkSocex7V4+fYF5jgKlBbtaeqO3LsU8HiY1V0PmSPTVzkdPpVqPT1Hatu60yWxupLSeMq8TFSDTDDjqMV/OdSc6c3CWjR+gVcw5o3TKunTTaTeQ6hasUlhYMpB/SvfPDXiGz8RabHe20g3YxImeVbuDXgdxhQag0rxdqnhW9F7p0xxnDxt91x6GvtOEc7qZXWcJ6wlv5eZ8LnWMhKXNLofTXFFcB4X+MfhbXESG/vF0+6PBjmOFJ9jXcxXlpOgeC5ikVuQVcHNftNDE0sTBTpu6PGp4ilVV4STJqKjkubeIFpZ40A5yzgVw/jH4zeCvCcMgbU0vbtQdtvbncSfQnoK0lUjBXkya2Lo4ePNUkkjqPEfiHTfDOkXGsarcrFBApJJOCx7KPc18V+OvFd7428S3eu3ZbbI22BGbPlxjoB/nrWl8Q/ihr/xCvd98/kWUR/c2qH5V9z6muQz2FeLjMY6r5YbH59necf2jL2dP4F+I3il5HSjHtT4opJ5EhhQvI7BVUdST0FeY5SbPASu7I9m/Zj8PveeKLvX5Ysw2UJjVmHBdvT3r6dAxwK4f4Q+DF8G+DrW1kTF3cAT3H+8e34V3FfT4Ol7Gkovc/Uckwn1PBxi93qwooorpPXCiiigBqHKA+op1R27boVPtUlABRRRQAUUUUAcJ8QfDJnQ6zZR5dB+9UDqPWvN5Thc8V9AyRpIhR1DBhgg15L498LPosxv7RGNpMecD/Vk9vpX5Hxrww4VHmOGXuv4l28z1MPjnGn7OXQ4O+kABFc1qMnU4rdv3xn6Vzl82c5PXivmsro6o+UzrE81zAvWO4lfwqomua1af8euq3UQ7bZTVq76kCsmYAZ9a+/wbdOOh+e4ipJSumS3ev67djbc6vdyKOxlas5mLEs5LE9yeac2aRgDXoqbluzjnOU37zI6MkUEYordWaM3oLuOa9p/Z8+Gh1vU18W6xATY2jf6MjDiWT1+grjPhV8Nr/wCIeurDtePTbZg11PjgD+6PUmvsTSdKstG0+DTbC3SGC3QJGqjAAFehgsHzS9pJaH1HD2UvETWJqr3Vt5l0AKMAYAooor2j9BCiiigApD0NLTXOFP0oApaLdLd6dDcJ0kQMPxq/Xl/7OXjmL4g/CPwx4oilDm/06KV8dmxyDXqFABRRRQAUUUUAFQ3lpb31tJaXUSyRSrtZT3FTUVM4RqRcJq6YHz58RPCF14WvCyK0ljMSYpOuP9k+9edXj8Zr661vRbHXtNm03UIQ8UwwfUHsR718w+P/AAhf+D9VezuAXgcloZccOv8AjX55mPD/APZ9X2tBe4/wPmc7ozprnjscTcnLc1lzryTWlN1JrPm6GtaCsj4erqyi4pnSpXHeoj1rqTOZiEZro/AfgXV/H2uxaPpibI8hricj5YU7k+/oKqeFfC2q+L9Zg0XSYWeWY8t/Ci92NfY/w/8AAek+AdCj0rT41aVsNcTkfNK/qfb0FengcNKu+aWx7eTZRLMKnNLSC3/yLvhHwnpHgzRIND0e3EcMPJb+KR+7t7mtqiivoklFWR+k06caUVCCskFFFFMsKKKKACobuQRwMx9KmrA8b6xDofh691K4lWOO2haVmboABQB8Yf8ABMH4oJrHwzvPAd3cZufD923lqx5MMnzDHsM4r7tVgyhh3r8R/wBiz4tN8KPjdpct3cmPTNbI067ycAFj8h/PvX7U6LqEV/ZRzRuGDKCCDwRQBoUUUUAFFFFABRRRQAVz/jPwjYeL9Gl028QB8ExSY5RuxroKMZGKipTjVi4yWjM6lONWLhNaM+K/Euh33h3Vp9I1CMpLCxGezDsRWBL15FfUPxt+Hy+I9GfXNPiH26xUsQo5kTuK+X5eGOQQQeRXyWKwjwlTl6dD80zbAywNZw6PYpSjFLY2VzqV5DY2ULSzTuERFGSSaJOeK9//AGdvhttiPjbVYBufiyRx0Hd6eFw7xFRRRy4DBTx9dUo/P0O/+EvwztPAeiqZEV9SuVDXEuOR/sj6V6BQBgUV9ZThGlFRjsfqOGw0MJSVKmtEFFFFWdAUUUUAFFFFAATgZNfLn7ffxPj8B/AjXIIJ9l5rCDTrcA/MDIcFh9BzX01qFyltbtIxwAM1+Sn/AAUa+MY8bfEq28Babd+ZY+HVLz7Twbhx+uBQB8gpJLFIssTlHRgysDggg5Br9e/2GP2iLf4q/De207VrtTruiKtpeoW+ZwBhZMehFfkHXo/wF+Mmt/BD4g2Xi7SnZrcsIr63z8s8BPII9R1FAH70xSLIgdTkEU+vMvhH8WfDfxF8MWHiLw/qKXVlexho2DZKnHKN6EdCK9LSRJBlGzQA6iiigAooooAKKKKAGyRrKhjcAhhgg+lfI3xk8GSeEPFk/kQMthfEzW79sn7y/gf519d1R1fQ9J161+xaxp8F3AeqSoGFcmMwqxULdTys2y1ZlS5U7SWzPjDwP4VuvGfiez0W3iZo3cNOwH3Ih94n09Pxr7T03T7fSrGDT7RAkNvGI0UdgBVTQvC3h/w1G0Wh6Ra2Sv8Ae8mPBP1PWtWpwWEWFi76tmWT5Sstg3J3kwooortPaCiiigAooooAKRmCDcx4FBYKNzHgVx/jnxxpPhjSbrUNRv4rW1tYmkmmkYKqIBySaAPN/wBqT46aV8HfhzqfiS4uE+07DDYw7vmlnYYUD6da/FTXtb1HxLrV7r+rztNeahO9xO57uxya9o/a1/aHvPjr47cWEzr4d0l2i0+I8CQ55lI9T/KvCKAFxxmkxzRkZxRnnFAHt37M/wC0z4j+AniIBnlvPDt44+22O77v/TRPRh+tfrH8I/jl4R+JPh+31/wxrEV7aSqNwDDzIm/uuvUGvwuI712Xwx+Lnjr4R64uu+CtZltXyPNt2JMM49HX+tAH77Wmo210gaOQGreQehr4A+CH/BQXwP4oS30zxvJ/wjmqHCFpDm3lb1DdsntX174d+JOmavax3VnfQ3UEgBWSJtwNAHoVFZFr4jsrgD96Kvpf20n3ZBQBYopgmiPRxTty/wB4UALQaMj1oyPWgAoooyPWgAopCyj+IU0yxjqwoAfRVeS+to/vSCqV34hsbcZ80HFAGrVe5vYLZCzuBiuP1jx9Z2UMkr3EccaDJdzgAfWvlv41/t3/AA28BpcWGl6l/wAJBq6ZUWto3yK3+2/QUAfSvxA+KWgeENGutY1rVoLGxtkLSTyuAB9PU+1flh+1l+15qfxmvJPCvhKeez8LwOd5yQ96w/ib0X0FeYfGX9oP4h/GzUzc+J9TaLT43Jt9OgYrDGO2R/Efc15j3oAAMUUUUAf/2Q==" width="48" height="48"/></svg>'
  };
  function mapAppLinks(links) {
    return [
      ["naver", "네이버지도"],
      ["kakao", "카카오맵"],
      ["google", "구글맵"]
    ]
      .filter(function (m) {
        return links[m[0]];
      })
      .map(function (m) {
        return (
          '<a class="sc-maplink" href="' +
          esc(links[m[0]]) +
          '" target="_blank" rel="noopener" aria-label="' +
          esc(m[1]) +
          '">' +
          MAP_APP_ICONS[m[0]] +
          '<span class="sc-mapname">' +
          esc(m[1]) +
          "</span></a>"
        );
      })
      .join("");
  }

  /* 입점 매장 카드 틀 — 홍콩티 기준 하나로 통일 (2026-12-21 CHOI 지시).
     모든 입점 매장이 이 함수 하나로 그려지며, 구성·순서·표시 방식이 같다:
     사진(최대 5장) → 배지·영업 상태 → 이름 → 지역·가까운 역 → 소개 →
     대표메뉴(최대 7종 — 영업시간 7줄과 줄을 맞춤) → 영업시간 → 메뉴판 사진 → 오시는 길 주소 →
     멤버십 화면에서는 대표메뉴 왼쪽·영업시간 오른쪽으로 좌우로 나누고,
     오시는 길+주소는 왼쪽, 지도 아이콘은 오른쪽에 둔다.
     네이버지도·카카오맵·구글맵 아이콘 버튼 → 전화번호.
     매장별 실제 정보만 각자 것을 쓰고, 없는 정보는 그 칸만 비워 틀이 깨지지 않게 한다. */
  function shopCardHtml(shop) {
    var st = shopStatus(shop);
    var stateText = st.key ? t("shop." + st.key, st.time ? { time: st.time } : null) : "";
    var stateCls = st.key === "open" ? " is-open" : "";
    var name = l10n(shop.name);
    var menu = (shop.menus || []).slice(0, 7); /* 대표메뉴는 코드에서 7종까지만 표시 */
    var phone = shop.phone || null;
    var regionLine = [l10n(shop.region), l10n(shop.near)].filter(Boolean).join(" · ");
    var desc = l10n(shop.desc);
    var address = l10n(shop.address);
    var near = l10n(shop.near);
    var hasHours = WEEK_ORDER.some(function (day) {
      return (shop.hours || {})[day];
    });

    var hoursRows = WEEK_ORDER.map(function (day) {
      var span = (shop.hours || {})[day];
      var today = DAY_KEYS[seoulClock().day] === day;
      return (
        '<li' +
        (today ? ' class="today"' : "") +
        "><span>" +
        esc(t("weekday." + day)) +
        "</span><b>" +
        esc(span || t("shop.closedToday")) +
        "</b></li>"
      );
    }).join("");

    var maps = shop.maps || {};
    if (!maps.naver && !maps.kakao && !maps.google && shop.placeUrl) maps = { naver: shop.placeUrl };
    var mapLinks = mapAppLinks(maps);

    var shopPhotos = (shop.photos && shop.photos.length ? shop.photos : shop.photo ? [shop.photo] : [])
      .filter(Boolean)
      .slice(0, 5);
    return (
      '<article class="shop-card" data-slug="' +
      esc(shop.slug) +
      '">' +
      (shopPhotos.length
        ? '<img class="sc-photo" src="' +
          esc(shopPhotos[0]) +
          '" alt="' +
          esc(name) +
          '" loading="lazy" />' +
          (shopPhotos.length > 1
            ? '<div class="sc-photo-row">' +
              shopPhotos
                .slice(1)
                .map(function (p) {
                  return (
                    '<a href="' +
                    esc(p) +
                    '" target="_blank" rel="noopener"><img class="sc-photo-thumb" src="' +
                    esc(p) +
                    '" alt="" loading="lazy" /></a>'
                  );
                })
                .join("") +
              "</div>"
            : "")
        : "") +
      '<div class="sc-top">' +
      (shop.pinned
        ? '<span class="sc-badge top">' + esc(t("partner.featuredBadge")) + "</span>"
        : shop.sponsor
          ? '<span class="sc-badge top">' + esc(t("cafe.top")) + "</span>"
          : '<span class="sc-badge">' + esc(t("shop.partner")) + "</span>") +
      (stateText ? '<span class="sc-state' + stateCls + '">' + esc(stateText) + "</span>" : "") +
      "</div>" +
      '<b class="sc-name">' +
      esc(name) +
      "</b>" +
      (regionLine ? '<span class="sc-region">' + esc(regionLine) + "</span>" : "") +
      /* 소개 오른쪽 빈 공간에 자세히 버튼 — 모든 파트너 카드 공통 구조.
         나중에 매장을 2열로 배치해도 카드마다 같은 틀로 접고 펼칩니다. */
      '<div class="sc-desc-row">' +
      (desc ? '<p class="sc-desc">' + linkify(esc(desc)) + "</p>" : '<p class="sc-desc"></p>') +
      '<button type="button" class="sc-detail-btn" data-detail="' +
      esc(shop.slug) +
      '" aria-expanded="false">' +
      esc(t("shop.detail")) +
      "</button></div>" +
      '<div class="sc-detail" data-detail-panel="' +
      esc(shop.slug) +
      '" hidden>' +
      (menu.length || hasHours ? '<div class="sc-menu-hours">' : "") +
      (menu.length
        ? /* 배치는 인라인 스타일 없이 CSS 하나로 통일합니다(홈·멤버십 같은 틀) */
          '<div class="sc-signature"><h4 class="sc-menu-title">' +
          esc(t("shop.menu")) +
          "</h4>" +
          menu
            .map(function (m) {
              return (
                '<span class="sc-menu-item"><span>' +
                esc(l10n(m.name)) +
                "</span><b>" +
                esc(m.price == null ? t("shop.priceUnknown") : won(m.price)) +
                "</b></span>"
              );
            })
            .join("") +
          "</div>"
        : "") +
      (hasHours
        ? '<div class="sc-hours-block"><h4 class="sc-hours-title">' +
          esc(t("shop.hours")) +
          '</h4><ul class="sc-hours">' +
          hoursRows +
          "</ul></div>"
        : "") +
      (menu.length || hasHours ? "</div>" : "") +
      '<div class="sc-more" data-more="' +
      esc(shop.slug) +
      '">' +
      (shop.hoursNote ? '<p class="sc-note">' + esc(l10n(shop.hoursNote)) + "</p>" : "") +
      (shop.menuPhoto
        ? "<h4>" +
          esc(t("shop.menuBoard")) +
          '</h4><a href="' +
          esc(shop.menuPhoto) +
          '" target="_blank" rel="noopener"><img class="sc-menu-photo" src="' +
          esc(shop.menuPhoto) +
          '" alt="' +
          esc(name) +
          '" loading="lazy" /></a><p class="sc-note">' +
          esc(t("shop.menuZoom")) +
          "</p>"
        : "") +
      (address || near || mapLinks
        ? '<div class="sc-addr-row"><div class="sc-addr-left">' +
          (address || near ? "<h4>" + esc(t("shop.address")) + "</h4>" : "") +
          (address || near
            ? '<p class="sc-addr">' +
              esc(address) +
              (address && near ? "<br />" : "") +
              esc(near) +
              "</p>"
            : "") +
          "</div>" +
          (mapLinks ? '<div class="sc-maps">' + mapLinks + "</div>" : "") +
          "</div>"
        : "") +
      (phone && phone.display
        ? '<p class="sc-note">' +
          (phone.tel
            ? '<a href="tel:' + esc(phone.tel) + '">' + esc(phone.display) + "</a>"
            : esc(phone.display)) +
          "</p>"
        : "") +
      (shop.siteUrl && /^https?:\/\//i.test(shop.siteUrl)
        ? '<p class="sc-note"><a href="' +
          esc(shop.siteUrl) +
          '" target="_blank" rel="noopener">' +
          esc(t("upload.shopSite")) +
          "</a></p>"
        : "") +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  /* 자세히 버튼으로 대표 메뉴·영업시간·메뉴판·오시는 길을 접고 펼칩니다
     (2026-12-24 CHOI 지시, 모든 파트너 카드 공통) */
  function bindShop(root) {
    if (!root) return;
    root.querySelectorAll(".sc-detail-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = btn.closest(".shop-card");
        var panel = card && card.querySelector(".sc-detail");
        if (!panel) return;
        var open = panel.hidden;
        panel.hidden = !open;
        btn.setAttribute("aria-expanded", String(open));
        btn.textContent = open ? t("shop.collapse") : t("shop.detail");
      });
    });
  }

  function renderHomeShops() {
    var head = $("#shopHead");
    var row = $("#shopHome");
    var sub = $("#shopSub");
    if (!head || !row) return;
    var shops = PARTNER.shops || [];
    if (!shops.length) {
      head.hidden = true;
      row.hidden = true;
      row.innerHTML = "";
      return;
    }
    head.hidden = false;
    row.hidden = false;
    if (sub) sub.textContent = t("shop.sub", { n: shops.length });
    row.innerHTML = shops.map(shopCardHtml).join("");
    bindShop(row);
  }

  /* 이 차를 메뉴에 두거나 판매하는 파트너 티룸.
     대표메뉴 7종에 다 담기지 않는 판매 차종은 shops.json 의 teaIds 로 잇습니다. */
  function shopsForTea(teaId) {
    return (PARTNER.shops || []).filter(function (shop) {
      return (
        (shop.teaIds || []).indexOf(teaId) >= 0 ||
        (shop.menus || []).some(function (m) {
          return m.teaId === teaId;
        })
      );
    });
  }

  function shopShortName(shop) {
    return String(l10n(shop.name) || "").split(/\s*[(（]/)[0];
  }

  function teaShopBlockHtml(teaId) {
    /* 대표 파트너 카드는 로그인·결제 없이 누구나 봅니다 */
    var list = shopsForTea(teaId);
    if (!list.length) return "";
    return (
      '<div class="qr-shops">' +
      '<div class="qrs-head">' +
      esc(t("shop.atTea")) +
      '<span>' +
      esc(t("shop.atTeaSub")) +
      "</span></div>" +
      list
        .map(function (shop) {
          return (
            '<button class="qrs-item" type="button" data-shop-open="' +
            esc(shop.slug) +
            '"><b>' +
            esc(t("shop.soldAt", { name: shopShortName(shop) })) +
            "</b><span>" +
            esc(l10n(shop.region)) +
            " · " +
            esc(t("shop.viewPartner")) +
            "</span></button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  /* 차 상세의 판매 표시를 누르면 파트너 화면의 해당 매장 카드를 펼쳐 보여 줍니다 */
  document.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest && e.target.closest("[data-shop-open]");
    if (!btn) return;
    cafeState.region = "all";
    cafeState.q = "";
    var input = $("#cafeSearchInput");
    if (input) input.value = "";
    pendingShopSlug = btn.getAttribute("data-shop-open");
    go("partner");
  });

  /* 제휴 상품 항목은 4개 언어 문구를 갖고 오므로 현재 언어로 풀어 씁니다 */
  function affItem(it) {
    return {
      kind: it.kind,
      url: String(it.url || ""),
      paid: it.paid !== false,
      badge: l10n(it.badge),
      label: l10n(it.label),
      title: l10n(it.title) || l10n(it.name) || "",
      price_krw: it.price_krw || null
    };
  }

  /* 추천 찻잎·다구 — 직접 링크 상품만 보여 줍니다 (2026-12-14 CHOI 지시: 검색 둘러보기 제거). 전기 포트는 모든 차 공통 다구로 연결합니다. */
  function buyPack(tea) {
    var aff = PARTNER.affiliate;
    if (!aff) return null;
    var leaf = null;
    var teaware = null;
    (aff.items || [])
      .filter(function (it) {
        if (it.active === false || it.is_active === false) return false;
        if (it.tea_id && it.tea_id !== tea.id) return false;
        if (it.group_id && it.group_id !== tea.group) return false;
        if (it.tea_ids && it.tea_ids.indexOf(tea.id) < 0) return false;
        if (it.group_ids && it.group_ids.indexOf(tea.group) < 0) return false;
        return true;
      })
      .sort(function (a, b) {
        /* 다원 회원 상품(회원 판매 링크)을 제휴 상품보다 먼저 보여 줍니다 */
        var am = a.vendor === "maker" ? 10000 : 0;
        var bm = b.vendor === "maker" ? 10000 : 0;
        return bm + (b.priority || 0) - (am + (a.priority || 0));
      })
      .forEach(function (it) {
        if (it.kind === "leaf" && !leaf) leaf = affItem(it);
        else if (it.kind === "teaware" && (!teaware || it.id === "coupang-kettle-temp-1.5l"))
          teaware = affItem(it);
      });

    var items = [leaf, teaware].filter(Boolean);
    if (!items.length && !aff.books) return null;
    return {
      items: items,
      book: (aff.books || [])[0] || null,
      disclosure: aff.disclosure
    };
  }

  /* 이 차에 직접 연결된 스토어 상품(잎차·다원)이 있는지 — 없으면 구매 버튼을 숨깁니다 */
  function hasDirectStore(tea) {
    var aff = PARTNER.affiliate;
    if (!aff) return false;
    return (aff.items || []).some(function (it) {
      if (it.active === false || it.is_active === false || !it.url) return false;
      if (it.kind !== "leaf" && it.vendor !== "maker") return false;
      if (it.tea_id === tea.id) return true;
      return !!(it.tea_ids && it.tea_ids.indexOf(tea.id) >= 0);
    });
  }

  function buyBlockHtml(tea) {
    var pack = buyPack(tea);
    if (!pack) return "";
    var paid = pack.items.some(function (it) {
      return it.paid;
    });
    var html =
      '<div class="buy-block">' +
      '<div class="bb-head"><span class="bb-kicker">' +
      esc(t("buy.sub")) +
      "</span><b>" +
      esc(t("buy.title")) +
      "</b></div>";
    if (pack.items.length) {
      html +=
        '<div class="bb-items">' +
        pack.items
          .map(function (it) {
            return (
              '<a class="bb-item" href="' +
              esc(it.url) +
              '" target="_blank" rel="' +
              (it.paid ? "sponsored noopener" : "noopener") +
              '"><span class="bb-badge">' +
              esc(it.badge || "") +
              '</span><span class="bb-name">' +
              esc(it.title || it.label || "") +
              (it.price_krw
                ? '<em>' + esc(t("buy.priceNote")) + " " + esc(won(it.price_krw)) + "</em>"
                : "") +
              '</span><span class="bb-cta">' +
              esc(it.label || "") +
              '</span></a>'
            );
          })
          .join("") +
        "</div>";
      if (paid) {
        html += '<p class="bb-note">' + esc(l10n(pack.disclosure)) + "</p>";
      }
    }
    var links = [];
    if (pack.book) {
      links.push(
        '<a class="bb-link" href="' +
          esc(pack.book.url) +
          '" target="_blank" rel="noopener" title="' +
          esc(l10n(pack.book.title)) +
          '"><svg width="14" height="14"><use href="#ic-book"/></svg>' +
          esc(l10n(pack.book.label)) +
          "</a>"
      );
    }
    if (links.length) html += '<div class="bb-links">' + links.join("") + "</div>";
    return html + "</div>";
  }

  /* 타이머가 끝나면 이 차 이야기와 이 차를 내는 찻집으로 이어 줍니다 */
  function renderDoneExtra() {
    var box = $("#doneExtra");
    if (!box) return;
    if (!timer.done) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    var view = timerView();
    if (view.isBag) {
      box.hidden = false;
      box.innerHTML =
        '<button class="de-link" type="button" data-open-bags><svg width="13" height="13"><use href="#ic-bag"/></svg>' +
        esc(t("bag.tabBag")) +
        "</button>" +
        '<button class="de-link" type="button" data-open-guide><svg width="13" height="13"><use href="#ic-book"/></svg>' +
        esc(t("bag.toGuide")) +
        "</button>";
      $$("[data-open-bags]", box).forEach(function (b) {
        b.addEventListener("click", function () {
          openGuideTab("bag");
        });
      });
      $$("[data-open-guide]", box).forEach(function (b) {
        b.addEventListener("click", function () {
          openTeaInGuide(view.group ? sortedTeas(view.group)[0].id : timer.teaId);
        });
      });
      return;
    }
    var tea = timerTea();
    var links = [];
    var shopList = shopsForTea(tea.id);
    shopList.forEach(function (shop) {
      links.push(
        '<a class="de-link" href="' +
          esc(mapHref(shop)) +
          '" target="_blank" rel="noopener"><svg width="13" height="13"><use href="#ic-globe"/></svg>' +
          esc(l10n(shop.name)) +
          "</a>"
      );
    });
    if (!links.length) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.hidden = false;
    box.innerHTML = links.join("");
  }

  /* ============================================================
     5. 티백 검색 — 브랜드·차종·향미로 찾고 그대로 우리기
     ============================================================ */
  var BAGS_KEY = "teafai.bags.v1";
  var PLANS_KEY = "teafai.plans.v1";
  var POSTS_KEY = "teafai.posts.v1";
  var APPS_KEY = "teafai.applications.v1";
  var REACT_KEY = "teafai.reactions.v1";
  /* UGC 신고 — 신고 기록과 "내 화면에서 숨긴 글" 목록 (Google Play 정책 대응) */
  var REPORTS_KEY = "teafai.reports.v1";
  var HIDDEN_KEY = "teafai.posts.hidden.v1";

  var FEATURE = { bags: null, cafes: null, plans: null };
  var bagState = { q: "", brand: "all", type: "all", tag: "all", caffeine: "all", open: null, sort: "name" };
  var cafeState = { q: "", region: "all", tag: "all", open: null };
  var commState = { filter: "all", type: "review", flavors: [], radar: null, reportId: null, reportReason: "spam", reportFocus: null, teaId: null,
    openId: null, editId: null, formOpen: false, flavorOpen: false, photoOpen: false,
    comments: {}, commentCounts: null, reactionCounts: null, countsState: "idle" };
  var applyState = { plan: null, tags: [], result: null };
  var applyCert = null; /* 사업자등록증 첨부 {name, size, type, dataUrl} */

  /* 취향 태그 가운데 화면에 보여 줄 8개 (TRAITS 어휘와 같습니다) */
  var TAG_KEYS = ["a-floral", "a-fruit", "a-roast", "a-grass", "a-malt", "a-herb", "k-sweet", "k-crisp"];

  /* 파트너 매장은 shops.json 의 지역 표기가 달라 슬러그로 지역을 맞춥니다 */
  function anyText(obj) {
    if (obj == null) return "";
    if (typeof obj === "string") return obj;
    return [obj.ko, obj.en, obj["zh-CN"], obj["zh-TW"], obj.yue].filter(Boolean).join(" ");
  }

  function cacheOrSeed(key, seedVal) {
    var cached = storeGet(key, null);
    if (!cached) return seedVal || null;
    if (seedVal && String(cached.updated || "") < String(seedVal.updated || "")) return seedVal;
    return cached;
  }

  function loadFeatureData() {
    var seed = seedJson() || {};
    FEATURE.bags = cacheOrSeed(BAGS_KEY, seed.teabags);
    FEATURE.cafes = null; /* 무료 찻집 데이터는 삭제했습니다 */
    FEATURE.plans = cacheOrSeed(PLANS_KEY, seed.plans);
    renderFeatureSections();

    if (!("fetch" in window) || location.protocol === "file:") return;
    Promise.all([
      readJson("data/teabags.json", BAGS_KEY).catch(function () {
        return null;
      }),
      readJson("data/onboarding_plans.json", PLANS_KEY).catch(function () {
        return null;
      })
    ]).then(function (res) {
      var changed = false;
      if (res[0] && res[0].bags) {
        FEATURE.bags = res[0];
        changed = true;
      }
      if (res[1] && res[1].plans) {
        FEATURE.plans = res[1];
        changed = true;
      }
      if (changed) renderFeatureSections();
    });
  }

  /* 차 뉴스 데이터 (data/news.json) — 티백과 같은 방식으로 캐시·시드를 먼저 쓰고 뒤에서 갱신합니다 */
  var NEWS_KEY = "teafai.news.v1";
  var NEWS = null;

  /* 뉴스는 최신 9건만 유지합니다 — 새 뉴스가 들어온 만큼 오래된 뉴스부터 버립니다 */
  function capNews(data) {
    if (data && data.items) {
      data.items = data.items
        .slice()
        .sort(function (a, b) {
          return (b.date || "") < (a.date || "") ? -1 : (b.date || "") > (a.date || "") ? 1 : 0;
        });
    }
    return data;
  }

  var newsLoadStarted = false;
  function loadNewsData() {
    if (newsLoadStarted) return;
    newsLoadStarted = true;
    var seed = seedJson() || {};
    NEWS = capNews(cacheOrSeed(NEWS_KEY, seed.news));
    if (!("fetch" in window) || location.protocol === "file:") return;
    readJson("data/news.json", NEWS_KEY)
      .then(function (data) {
        if (data && data.items) {
          NEWS = capNews(data);
          if (currentView === "culture") renderCulture();
        }
      })
      .catch(function () {});
  }


  function renderFeatureSections() {
    renderBagFilters();
    renderBagList();
    renderRegionChips();
    renderPartnerShops();
    renderApplyMeta();
    renderPostForm();
    renderPostList();
    renderBagMode();
    /* 티백 목록이 늦게 도착하면 스토어의 티백 상품도 다시 그립니다 */
    renderStore();
  }

  /* ---------------- 티백 ---------------- */
  function bagBrandLabel(bag) {
    var b = FEATURE.bags && FEATURE.bags.brands ? FEATURE.bags.brands[bag.brand] : null;
    if (!b) return bag.brand || "";
    if (lang === "ko") return b.ko || b.name;
    var local = b[lang];
    return local && local !== b.name ? local + " · " + b.name : b.name;
  }

  function bagBrandName(bag) {
    return bagBrandLabel(bag);
  }

  function groupNameOf(id) {
    for (var i = 0; i < D.groups.length; i++) if (D.groups[i].id === id) return D.groups[i].name;
    return id;
  }

  function bagHaystack(bag) {
    return [
      anyText(bag.name),
      bagBrandLabel(bag),
      anyText(bag.note),
      groupNameOf(bag.type),
      (bag.tags || []).join(" "),
      bag.bag
    ]
      .join(" ")
      .toLowerCase();
  }

  function bagsOfState() {
    var bags = (FEATURE.bags && FEATURE.bags.bags) || [];
    var q = bagState.q.trim().toLowerCase();
    var filtered = bags.filter(function (bag) {
      if (bagState.brand !== "all" && bag.brand !== bagState.brand) return false;
      if (bagState.type !== "all" && bag.type !== bagState.type) return false;
      if (bagState.tag !== "all" && (bag.tags || []).indexOf(bagState.tag) < 0) return false;
      if (bagState.caffeine === "yes" && !bag.caffeine) return false;
      if (bagState.caffeine === "no" && bag.caffeine) return false;
      if (q && bagHaystack(bag).indexOf(q) < 0) return false;
      return true;
    });
    var loc = NAME_LOCALE[lang] || lang;
    var keyOf = function (bag) { return l10n(bag.name) || ""; };
    if (bagState.sort === "popular") {
      filtered.sort(function (a, b) {
        return (
          popularRank(POPULAR_BAG_RANK, a.id) - popularRank(POPULAR_BAG_RANK, b.id) ||
          keyOf(a).localeCompare(keyOf(b), loc)
        );
      });
    } else {
      filtered.sort(function (a, b) {
        return keyOf(a).localeCompare(keyOf(b), loc);
      });
    }
    return filtered;
  }

  function renderBagFilters() {
    var sel = $("#bagBrand");
    renderSortSelects();
    var wrap = $("#bagTypeChips");
    if (!sel || !wrap) return;
    var brands = (FEATURE.bags && FEATURE.bags.brands) || {};
    var keys = Object.keys(brands);
    var prev = bagState.brand;
    sel.innerHTML =
      '<option value="all">' +
      esc(t("bag.brandAll")) +
      "</option>" +
      keys
        .map(function (k) {
          var b = brands[k];
          var label = lang === "ko" ? b.ko || b.name : (b[lang] || b.name) + (b.name && b[lang] && b[lang] !== b.name ? " · " + b.name : "");
          return '<option value="' + esc(k) + '">' + esc(label) + "</option>";
        })
        .join("");
    sel.value = keys.indexOf(prev) >= 0 || prev === "all" ? prev : "all";
    bagState.brand = sel.value;

    var types = [];
    ((FEATURE.bags && FEATURE.bags.bags) || []).forEach(function (bag) {
      if (types.indexOf(bag.type) < 0) types.push(bag.type);
    });
    wrap.innerHTML = "";
    [{ id: "all", name: t("bag.typeAll") }]
      .concat(
        types.map(function (id) {
          return { id: id, name: groupNameOf(id) };
        })
      )
      .forEach(function (item) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip small";
        btn.setAttribute("aria-pressed", String(bagState.type === item.id));
        btn.textContent = item.name;
        btn.addEventListener("click", function () {
          bagState.type = item.id;
          renderBagFilters();
          renderBagList();
        });
        wrap.appendChild(btn);
      });

    var tagSel = $("#bagTag");
    if (tagSel) {
      var prevTag = bagState.tag;
      tagSel.innerHTML =
        '<option value="all">' +
        esc(t("cafe.tagAll")) +
        "</option>" +
        TAG_KEYS.map(function (tag) {
          return '<option value="' + esc(tag) + '">' + esc(t("tag." + tag)) + "</option>";
        }).join("");
      tagSel.value = prevTag;
      bagState.tag = tagSel.value;
    }

    var caffWrap = $("#bagCaffChips");
    if (caffWrap) {
      caffWrap.innerHTML = "";
      [
        { id: "all", name: t("bag.caffAll") },
        { id: "yes", name: t("bag.caffeine") },
        { id: "no", name: t("bag.noCaffeine") }
      ].forEach(function (item) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip small";
        btn.setAttribute("aria-pressed", String(bagState.caffeine === item.id));
        btn.textContent = item.name;
        btn.addEventListener("click", function () {
          bagState.caffeine = item.id;
          renderBagFilters();
          renderBagList();
        });
        caffWrap.appendChild(btn);
      });
    }

    var segBag = $("#segBagCount");
    if (segBag) segBag.textContent = String(((FEATURE.bags && FEATURE.bags.bags) || []).length);
    var segLeaf = $("#segLeafCount");
    if (segLeaf) segLeaf.textContent = String(D.teas.length);
  }

  function bagCardHtml(bag) {
    var open = bagState.open === bag.id;
    var accent = "#B2762B";
    var g = null;
    for (var i = 0; i < D.groups.length; i++) if (D.groups[i].id === bag.type) g = D.groups[i];
    if (g) accent = g.accent;
    var tags = (bag.tags || [])
      .filter(function (tag) {
        return TAG_KEYS.indexOf(tag) >= 0;
      })
      .slice(0, 4)
      .map(function (tag) {
        return '<span class="tag">' + esc(t("tag." + tag)) + "</span>";
      })
      .join("");
    return (
      '<article class="bag-card' +
      (open ? " open" : "") +
      '" data-bag="' +
      esc(bag.id) +
      '">' +
      '<button class="bag-main" type="button" data-bag-toggle="' +
      esc(bag.id) +
      '" aria-expanded="' +
      open +
      '">' +
      (bag.photo && bag.photo.f
        ? '<span class="bag-thumb"><img src="' + esc(bag.photo.f) + '" alt="" loading="lazy" width="560" height="560" /></span>'
        : '<span class="bag-thumb empty"><svg width="22" height="22"><use href="#ic-bag"/></svg></span>') +
      '<span class="bag-body"><span class="bag-top"><span class="bag-brand">' +
      esc(bagBrandLabel(bag)) +
      '</span><span class="bag-caff' +
      (bag.caffeine ? " on" : "") +
      '">' +
      esc(bag.caffeine ? t("bag.caffeine") : t("bag.noCaffeine")) +
      "</span></span>" +
      '<span class="bag-line"><b>' +
      esc(l10n(bag.name)) +
      "</b><span>" +
      esc(groupNameOf(bag.type)) +
      " · " +
      esc(bag.bag || "") +
      "</span></span>" +
      '<p class="bag-note">' +
      linkify(esc(l10n(bag.note))) +
      "</p>" +
      '<span class="bag-brew"><span>' +
      esc(t("bag.brew", { temp: bag.temp, dur: fmtDur(bag.seconds) })) +
      "</span><span class=\"bag-caret\"><svg width=\"15\" height=\"15\"><use href=\"#ic-caret\"/></svg></span></span></span>" +
      "</button>" +
      '<div class="bag-more"><div><div class="bag-more-inner">' +
      '<div class="detail"><h4>' +
      esc(t("bag.brewTitle")) +
      "</h4><p>" +
      esc(t("bag.brewLine", { temp: bag.temp, dur: fmtDur(bag.seconds) })) +
      '<em class="bag-src">' +
      esc(bag.brewSource === "brand" ? t("bag.sourceBrand") : t("bag.sourceCategory")) +
      "</em></p></div>" +
      (tags ? '<div class="detail"><h4>' + esc(t("bag.tagsTitle")) + "</h4><div class=\"tags\">" + tags + "</div></div>" : "") +
      '<div class="bag-actions">' +
      '<button class="btn btn-dark btn-block" type="button" data-bag-timer="' +
      esc(bag.id) +
      '"><svg width="15" height="15" style="vertical-align:-2px;margin-right:5px"><use href="#ic-timer"/></svg>' +
      esc(t("bag.toTimer")) +
      "</button>" +
      '<button class="btn btn-ghost btn-block" type="button" data-bag-guide="' +
      esc(bag.type) +
      '">' +
      esc(t("bag.toGuide")) +
      "</button>" +
      /* 스토어에는 직접 링크가 있는 티백만 있으므로, 링크 없는 티백은
         구매 버튼을 숨깁니다 (2026-12-14 검색 링크 제품 삭제) */
      (bag.affiliate && bag.affiliate.url
        ? '<button class="btn btn-outline btn-block" type="button" data-bag-store="' +
          esc(bag.id) +
          '"><svg width="15" height="15" style="vertical-align:-2px;margin-right:5px"><use href="#ic-store"/></svg>' +
          esc(t("bag.buy")) +
          "</button>"
        : "") +
      "</div></div></div></div>" +
      "</article>"
    );
  }

  function renderBagList() {
    var list = $("#bagList");
    if (!list) return;
    var bags = bagsOfState();
    var count = $("#bagCount");
    if (count) count.textContent = t("bag.count", { n: bags.length });
    if (!bags.length) {
      list.innerHTML = '<div class="empty">' + esc(t("bag.empty")) + "</div>";
      return;
    }
    list.innerHTML = bags.map(bagCardHtml).join("");

    $$("[data-bag-toggle]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-bag-toggle");
        var card = list.querySelector('[data-bag="' + id + '"]');
        var wasOpen = card && card.classList.contains("open");
        bagState.open = wasOpen ? null : id;
        renderBagList();
      });
    });
    $$("[data-bag-timer]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-bag-timer");
        var bag = null;
        ((FEATURE.bags && FEATURE.bags.bags) || []).forEach(function (b) {
          if (b.id === id) bag = b;
        });
        if (bag) setTimerBag(bag);
      });
    });
    $$("[data-bag-store]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-bag-store");
        if (window.TeaFaiExtra && window.TeaFaiExtra.openStoreForBag) window.TeaFaiExtra.openStoreForBag(id);
      });
    });
    $$("[data-bag-guide]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var group = btn.getAttribute("data-bag-guide");
        var list2 = sortedTeas(group);
        if (list2.length) openTeaInGuide(list2[0].id);
      });
    });
  }

  function setTimerBag(bag) {
    var group = null;
    for (var i = 0; i < D.groups.length; i++) if (D.groups[i].id === bag.type) group = D.groups[i];
    timer.custom = {
      name: l10n(bag.name),
      brand: bagBrandName(bag),
      temp: bag.temp,
      seconds: bag.seconds,
      bag: bag.bag || "",
      group: bag.type,
      accent: group ? group.accent : "#B2762B",
      note: l10n(bag.note),
      rounds: t("bag.tabBag")
    };
    timer.steep = 1;
    timer.adjust = 0;
    renderBagMode();
    renderGroupChips();
    renderTeaChips();
    renderSteepRow();
    renderBrewInfo();
    resetTimer();
    go("timer");
    toast(t("toast.bagTimer", { name: timer.custom.name }));
  }

  function renderBagMode() {
    var bar = $("#bagModeBar");
    if (!bar) return;
    bar.hidden = !timer.custom;
    var text = $("#bagModeText");
    if (text && timer.custom) text.textContent = t("bag.timerOn", { name: timer.custom.name });
    var exit = $("#bagModeExit");
    if (exit && !exit.__bound) {
      exit.__bound = true;
      exit.addEventListener("click", function () {
        setTimerTea(timer.teaId || D.teas[0].id, 1);
        toast(t("bag.timerOff"));
      });
    }
  }

  /* ============================================================
     6. 찻집 찾기 — 파트너 우선 + 지역·취향 디렉터리
     ============================================================ */
  function cafeQuery() {
    return cafeState.q.trim().toLowerCase();
  }

  function cafeMatches(cafe) {
    var q = cafeQuery();
    if (cafeState.region !== "all" && cafe.region !== cafeState.region) return false;
    if (cafeState.tag !== "all" && (cafe.tasteTags || []).indexOf(cafeState.tag) < 0) return false;
    if (!q) return true;
    return (
      [anyText(cafe.name), anyText(cafe.regionName || {}), anyText(cafe.near), anyText(cafe.address), anyText(cafe.signature), anyText(cafe.desc)]
        .join(" ")
        .toLowerCase()
        .indexOf(q) >= 0
    );
  }

  function partnerMatches(shop) {
    var q = cafeQuery();
    if (cafeState.tag !== "all" && (shop.tasteTags || []).indexOf(cafeState.tag) < 0) return false;
    if (cafeState.region !== "all" && shopRegionKey(shop) !== cafeState.region) return false;
    if (!q) return true;
    var hay = [anyText(shop.name), anyText(shop.region), anyText(shop.near), anyText(shop.address), anyText(shop.desc)]
      .concat(
        (shop.menus || []).map(function (m) {
          return anyText(m.name);
        })
      )
      .join(" ")
      .toLowerCase();
    return hay.indexOf(q) >= 0;
  }

  /* 지역 칩 — 입점 파트너 매장의 지역 표기에서 그대로 만듭니다
     (서울 주요 찻집 14곳의 무료 데이터는 삭제했습니다) */
  /* 지역 키는 언어와 무관하게 고정합니다(region.ko 우선, 없으면 주소 앞부분) */
  function shopRegionKey(shop) {
    var r = shop.region;
    if (typeof r === "string" && r) return r;
    if (r && (r.ko || r.en)) return r.ko || r.en;
    var addr = shop.address && (shop.address.ko || shop.address.en);
    if (addr) return addr.split(/[ ,]/).filter(Boolean).slice(0, 2).join(" ");
    return "";
  }

  function partnerRegions() {
    var out = [];
    var seen = {};
    (PARTNER.shops || []).forEach(function (shop) {
      var key = shopRegionKey(shop);
      if (key && !seen[key]) {
        seen[key] = true;
        out.push({ id: key, name: l10n(shop.region) || key });
      }
    });
    return out;
  }

  function renderRegionChips() {
    var wrap = $("#regionChips");
    if (!wrap) return;
    var regions = partnerRegions();
    if (
      cafeState.region !== "all" &&
      !regions.some(function (r) {
        return r.id === cafeState.region;
      })
    )
      cafeState.region = "all";
    wrap.innerHTML = "";
    [{ id: "all", name: t("cafe.regionAll") }].concat(regions)
      .forEach(function (r) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip small";
        btn.setAttribute("aria-pressed", String(cafeState.region === r.id));
        btn.textContent = r.name;
        btn.addEventListener("click", function () {
          cafeState.region = r.id;
          renderRegionChips();
          renderPartnerShops();
          if (window.TeaFaiExtra && window.TeaFaiExtra.renderPartnerMap) window.TeaFaiExtra.renderPartnerMap();
        });
        wrap.appendChild(btn);
      });
  }

  /* 파트너 목록 — 고정 매장(pinned)을 맨 위에 두고, 그 아래에 나머지 입점 매장을 잇습니다.
     오픈 무료 기간이라 로그인·결제 없이 누구나 바로 봅니다. */
  function pinnedShops() {
    return (PARTNER.shops || [])
      .filter(function (shop) {
        return shop.pinned;
      })
      .sort(function (a, b) {
        return (b.pinned || 0) - (a.pinned || 0);
      });
  }

  var pendingShopSlug = null;

  function partnerAfterRender() {
    /* 매장이 적을 때는 검색·필터를 숨겨 화면을 가볍게 유지합니다 */
    var few = (PARTNER.shops || []).length <= 3;
    var sb = $("#partnerSearchBox");
    if (sb) sb.hidden = few;
    var rc = $("#regionChips");
    if (rc) rc.hidden = !(PARTNER.shops || []).length;
    /* 딥링크(#partner/<slug>)로 들어오면 해당 매장 카드를 펼쳐 보여 줍니다 */
    if (!pendingShopSlug) return;
    var slug = pendingShopSlug;
    var card = document.querySelector('.shop-card[data-slug="' + slug + '"]');
    if (!card) return;
    pendingShopSlug = null;
    var main = $("#partnerMain");
    if (main && main.hidden && main.contains(card)) return;
    setTimeout(function () {
      card.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 60);
  }

  /* 다원 회원 사이트맵 — 로고와 사이트 링크가 등록된 매장을 푸터 격자에 게재합니다.
     등록된 매장이 5곳보다 적으면 남은 칸은 index.html에 적힌 티키피디아
     SNS 채널 칸으로 채웁니다. 매장이 들어올수록 SNS 칸이 하나씩 밀려납니다. */
  var sitemapFallback = null;
  function renderSitemap() {
    var grids = document.querySelectorAll(".comm-sitemap-grid");
    if (!grids.length) return;
    if (!sitemapFallback) {
      sitemapFallback = Array.prototype.map.call(
        grids[0].querySelectorAll("a.comm-sitemap-cell"),
        function (cell) { return cell.outerHTML; }
      );
    }
    var listed = (PARTNER.shops || []).filter(function (shop) {
      return shop.logo && shop.siteUrl && /^https?:\/\//i.test(shop.siteUrl);
    });
    var cells = listed.map(function (shop) {
      /* 링크명은 입력한 이름 그대로 표시하고 번역에서 제외합니다 */
      var rawName =
        typeof shop.name === "string"
          ? shop.name
          : (shop.name && (shop.name.ko || shop.name.en)) || "";
      return (
        '<a class="comm-sitemap-cell" href="' +
        esc(shop.siteUrl) +
        '" target="_blank" rel="noopener">' +
        '<span class="comm-sitemap-logo"><img src="' +
        esc(shop.logo) +
        '" alt="' +
        esc(rawName) +
        '" loading="lazy" /></span>' +
        '<span class="comm-sitemap-name" translate="no">' +
        esc(rawName) +
        "</span></a>"
      );
    });
    for (var i = 0; i < sitemapFallback.length && cells.length < 5; i++) {
      cells.push(sitemapFallback[i]);
    }
    while (cells.length < 5) {
      cells.push(
        '<span class="comm-sitemap-cell"><span class="comm-sitemap-logo"></span>' +
          '<span class="comm-sitemap-name">' +
          esc(t("comm.sitemapLinkWaiting")) +
          "</span></span>"
      );
    }
    grids.forEach(function (grid) {
      grid.innerHTML = cells.join("");
      if (listed.length || sitemapFallback.length) grid.removeAttribute("aria-hidden");
      else grid.setAttribute("aria-hidden", "true");
    });
  }

  function renderPartnerShops() {
    renderSitemap();
    var row = $("#partnerShops");
    var pinnedRow = $("#partnerPinned");
    var head = $("#partnerHead");
    var count = $("#partnerCount");
    var othersHead = $("#partnerOthersHead");
    var othersCount = $("#partnerOthersCount");
    if (!row) return;

    /* 홍콩티 고정 카드는 전체에서만 최상단. 지역 선택 시에는 그 지역 매장 목록만 보입니다 */
    var pinned = cafeState.region === "all" ? pinnedShops() : [];
    var rest = (PARTNER.shops || []).filter(function (shop) {
      return cafeState.region !== "all" || !shop.pinned;
    });
    var others = rest.filter(partnerMatches).sort(function (a, b) {
      return (b.sponsor ? 1 : 0) - (a.sponsor ? 1 : 0) || (b.tier || 0) - (a.tier || 0);
    });

    if (head) head.hidden = false;
    if (count) count.textContent = t("cafe.partnerSub", { n: pinned.length + others.length });

    if (pinnedRow) {
      pinnedRow.hidden = !pinned.length;
      pinnedRow.innerHTML = pinned.map(shopCardHtml).join("");
      if (pinned.length) bindShop(pinnedRow);
    }

    if (othersHead) othersHead.hidden = !others.length;
    if (othersCount) othersCount.textContent = others.length ? t("cafe.count", { n: others.length }) : "";

    if (!others.length) {
      /* 다른 입점 매장이 없으면 안내 박스 없이 비워 아래 칸이 바로 붙게 합니다.
         검색·지역 필터로 결과가 없을 때만 빈 결과 문구를 보여 줍니다 */
      if (rest.length || cafeState.region !== "all") {
        row.hidden = false;
        row.innerHTML = '<div class="empty">' + esc(t("cafe.empty")) + "</div>";
      } else {
        row.hidden = true;
        row.innerHTML = "";
      }
      partnerAfterRender();
      return;
    }
    row.hidden = false;
    row.innerHTML = others.map(shopCardHtml).join("");
    bindShop(row);
    partnerAfterRender();
  }

  function cafeCardHtml(cafe) {
    var st = shopStatus(cafe);
    var stateText = st.key ? t("shop." + st.key, st.time ? { time: st.time } : null) : "";
    var stateCls = st.key === "open" ? " is-open" : "";
    var tags = (cafe.tasteTags || [])
      .filter(function (tag) {
        return TAG_KEYS.indexOf(tag) >= 0;
      })
      .slice(0, 3)
      .map(function (tag) {
        return '<span class="tag">' + esc(t("tag." + tag)) + "</span>";
      })
      .join("");
    var hoursRows = WEEK_ORDER.map(function (day) {
      var span = (cafe.hours || {})[day];
      var today = DAY_KEYS[seoulClock().day] === day;
      return (
        '<li' +
        (today ? ' class="today"' : "") +
        "><span>" +
        esc(t("weekday." + day)) +
        "</span><b>" +
        esc(span || t("shop.closedToday")) +
        "</b></li>"
      );
    }).join("");
    var links = cafe.links || {};
    var mapLinks = mapAppLinks(links);
    return (
      '<article class="cafe-card open" data-cafe="' +
      esc(cafe.slug) +
      '">' +
      '<div class="cf-top"><span class="cf-cat' +
      (cafe.sponsor ? " top" : "") +
      '">' +
      esc(cafe.sponsor ? t("cafe.top") : l10n(cafe.categoryName)) +
      "</span>" +
      (stateText ? '<span class="sc-state' + stateCls + '">' + esc(stateText) + "</span>" : "") +
      "</div>" +
      '<b class="cf-name">' +
      esc(l10n(cafe.name)) +
      "</b>" +
      '<span class="cf-region">' +
      esc(l10n(cafe.regionName)) +
      " · " +
      esc(l10n(cafe.near)) +
      "</span>" +
      '<p class="cf-sign"><span>' +
      esc(t("cafe.signature")) +
      "</span>" +
      esc(l10n(cafe.signature)) +
      "</p>" +
      '<p class="cf-desc">' +
      linkify(esc(l10n(cafe.desc))) +
      "</p>" +
      (tags ? '<div class="cf-tags">' + tags + "</div>" : "") +
      '<div class="sc-actions">' +
      '<a class="sc-btn primary" href="' +
      esc(links.naver || links.google || "#") +
      '" target="_blank" rel="noopener"><svg width="14" height="14"><use href="#ic-pin"/></svg>' +
      esc(t("cafe.map")) +
      "</a>" +
      "</div>" +
      '<div class="sc-more" data-cafe-panel="' +
      esc(cafe.slug) +
      '">' +
      "<h4>" +
      esc(t("cafe.hours")) +
      "</h4><ul class=\"sc-hours\">" +
      hoursRows +
      "</ul>" +
      (cafe.hoursNote ? '<p class="sc-note">' + esc(l10n(cafe.hoursNote)) + "</p>" : "") +
      '<div class="sc-addr-row"><div class="sc-addr-left"><h4>' +
      esc(t("cafe.address")) +
      '</h4><p class="sc-addr">' +
      esc(l10n(cafe.address)) +
      "</p></div>" +
      (mapLinks ? '<div class="sc-maps">' + mapLinks + "</div>" : "") +
      "</div>" +
      (cafe.source ? '<p class="sc-note">' + esc(t("cafe.source")) + " · " + esc(cafe.source) + "</p>" : "") +
      "</div></article>"
    );
  }

  /* 무료 찻집 디렉터리는 삭제했습니다 — 파트너 목록만 남습니다. */
  function renderCafeList() {
    return null;
  }

  /* ============================================================
     7. 커뮤니티 — 로컬 저장 + Supabase 어댑터
     ============================================================ */
  function loadPosts() {
    var raw = storeGet(POSTS_KEY, []);
    return Array.isArray(raw) ? raw : [];
  }
  function savePosts(list) {
    storeSet(POSTS_KEY, list);
  }
  function loadReactions() {
    var raw = storeGet(REACT_KEY, {});
    return raw && typeof raw === "object" ? raw : {};
  }
  function saveReactions(map) {
    storeSet(REACT_KEY, map);
  }

  /* ---------------- 신고·숨김 (UGC 정책) ----------------
     신고는 이 기기에 먼저 기록하고, 서버(community_reports)가 열려 있으면
     함께 올립니다. 신고한 글은 즉시 내 화면에서 숨기고, 새로고침해도 유지합니다. */
  function loadHidden() {
    var raw = storeGet(HIDDEN_KEY, []);
    return Array.isArray(raw) ? raw : [];
  }
  function isPostHidden(id, list) {
    return (list || loadHidden()).indexOf(id) >= 0;
  }
  function hidePost(id) {
    var list = loadHidden();
    if (list.indexOf(id) < 0) {
      list.push(id);
      storeSet(HIDDEN_KEY, list);
    }
  }
  function unhidePost(id) {
    storeSet(
      HIDDEN_KEY,
      loadHidden().filter(function (x) {
        return x !== id;
      })
    );
  }
  function saveReportRecord(rec) {
    var list = storeGet(REPORTS_KEY, []);
    if (!Array.isArray(list)) list = [];
    list.push(rec);
    storeSet(REPORTS_KEY, list);
  }
  function postById(id) {
    var all = allPosts();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }

  /* 관리자(소유자) 기기인지 — 공지 작성 권한 판별용.
     features.js 의 isOwnerDevice 와 같은 기준으로 봅니다.
     회원 상태의 source 만 보면 구독 확인(checkPurchases)이
     source 를 "play" 로 덮어쓴 뒤 공지 칩이 사라집니다
     (2026-12-24 CHOI: 공지 글쓰기 버튼이 없음). 그래서 관리자
     코드 기록과 쿠키 표시를 먼저 봅니다. */
  function isOwnerDevice() {
    try {
      var raw = window.localStorage.getItem("teafai.owner.v1");
      if (raw && JSON.parse(raw).code) return true;
    } catch (e) {}
    try {
      if (/(?:^|;\s*)teafai_owner=1(?:;|$)/.test(document.cookie || "")) return true;
    } catch (e) {}
    var X = window.TeaFaiExtra;
    if (X && typeof X.memberState === "function") {
      var s = X.memberState();
      if (s) return s.source === "owner" || s.source === "owner-test";
    }
    var m = storeGet("teafai.member.v1", null);
    return !!(m && (m.source === "owner" || m.source === "owner-test"));
  }

  /* 관리자 기기에 저장된 관리자 코드(서버 삭제 호출용) */
  function ownerCodeStored() {
    try {
      var raw = window.localStorage.getItem("teafai.owner.v1");
      var o = raw ? JSON.parse(raw) : null;
      return o && o.code ? String(o.code) : "";
    } catch (e) {
      return "";
    }
  }

  /* 닉네임 — 한 번 정하면 이 기기에 고정됩니다. 관리자 기기는 항상 "관리자"로 씁니다 */
  function savedNickname() {
    var v = storeGet("teafai.nickname.v1", "");
    return typeof v === "string" ? v : "";
  }
  function effectiveNickname() {
    if (isOwnerDevice()) return "관리자";
    return savedNickname();
  }
  function applyNicknameLock() {
    var input = $("#postNick");
    if (!input) return;
    var nickField = $("#postNickField");
    var fixed = effectiveNickname();
    if (fixed) {
      input.value = fixed;
      input.readOnly = true;
      input.classList.add("nick-fixed");
    } else {
      input.readOnly = false;
      input.classList.remove("nick-fixed");
    }
    /* 닉네임은 처음 한 번만 묻고, 정해진 뒤에는 입력란을 숨깁니다 */
    if (nickField) nickField.hidden = !!fixed;
  }

  /* ---------- 댓글·추천 (서버 표 + 기기 기록) ----------
     서버 표(supabase/community_comments_reactions.sql)가 아직 없으면
     기기 기록만으로 동작하고, 표가 생기면 같은 코드로 서버와 합쳐집니다. */
  var COMMENTS_KEY = "teafai.comments.v1";
  var DEVICE_KEY = "teafai.device.v1";
  function commDeviceId() {
    var v = storeGet(DEVICE_KEY, "");
    if (!v || String(v).length < 16) {
      v = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 14) +
        Math.random().toString(36).slice(2, 10);
      storeSet(DEVICE_KEY, v);
    }
    return String(v);
  }
  function loadLocalComments() {
    var v = storeGet(COMMENTS_KEY, []);
    return Array.isArray(v) ? v : [];
  }
  function saveLocalComments(list) {
    storeSet(COMMENTS_KEY, list.slice(-500));
  }
  function commentsFor(postId) {
    var byId = {};
    (commState.comments[postId] || []).forEach(function (c) { byId[c.id] = c; });
    loadLocalComments().forEach(function (c) {
      if (c.postId === postId && !byId[c.id]) byId[c.id] = c;
    });
    return Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
  }
  function commentCountFor(postId) {
    var local = commentsFor(postId).length;
    if (commState.commentCounts && commState.commentCounts[postId] != null)
      return Math.max(local, commState.commentCounts[postId]);
    return local;
  }
  function supaReady(fn) {
    var S = window.TeaFaiSupabase;
    return S && typeof S[fn] === "function" && S.isConfigured && S.isConfigured() ? S : null;
  }
  function loadCommCounts() {
    if (commState.countsState !== "idle") return;
    var S = supaReady("fetchCommentCounts");
    /* 어댑터는 첫 화면 뒤 한가할 때 늦게 실립니다. 아직 없으면 done으로
       닫지 않고 idle로 두어, 어댑터가 뜬 뒤 다시 조회하게 합니다.
       (닫아 버리면 반응을 누른 기기에서만 숫자가 보이고 다른 기기는 0) */
    if (!S) return;
    commState.countsState = "loading";
    Promise.all([
      S.fetchCommentCounts().catch(function () { return null; }),
      supaReady("fetchReactionCounts") ? S.fetchReactionCounts().catch(function () { return null; }) : null
    ]).then(function (res) {
      var gotAny = (res[0] && res[0].ok) || (res[1] && res[1].ok);
      commState.countsState = gotAny ? "done" : "idle";
      var changed = false;
      if (res[0] && res[0].ok && Array.isArray(res[0].data)) {
        commState.commentCounts = {};
        res[0].data.forEach(function (r) {
          commState.commentCounts[String(r.post_client_id)] = Number(r.n || 0);
        });
        changed = true;
      }
      if (res[1] && res[1].ok && Array.isArray(res[1].data)) {
        commState.reactionCounts = {};
        res[1].data.forEach(function (r) {
          var id = String(r.post_client_id);
          if (!commState.reactionCounts[id]) commState.reactionCounts[id] = { like: 0, help: 0 };
          commState.reactionCounts[id][r.kind === "help" ? "help" : "like"] = Number(r.n || 0);
        });
        changed = true;
        syncLocalReactions();
      }
      if (changed && currentView === "community") renderPostList();
    });
  }
  /* 표가 생기기 전에 기기에만 눌러 둔 추천을 서버로 한 번 올려 맞춥니다 */
  var reactionsSyncedThisSession = false;
  function syncLocalReactions() {
    var S = supaReady("setReaction");
    /* 어댑터가 뜨기 전에 눌린 반응도 잃지 않게 세션마다 한 번 올립니다.
       서버 삽입은 기기 해시 기준 멱등이라 중복으로 세지 않습니다. */
    if (!S || reactionsSyncedThisSession) return;
    reactionsSyncedThisSession = true;
    var map = loadReactions();
    var jobs = [];
    Object.keys(map).forEach(function (id) {
      ["like", "help"].forEach(function (kind) {
        if (map[id] && map[id][kind])
          jobs.push(S.setReaction(id, kind, commDeviceId(), true).catch(function () { return null; }));
      });
    });
    if (!jobs.length) return;
    Promise.all(jobs).then(function (res) {
      if (res.every(function (r) { return r && r.ok; })) {
        storeSet("teafai.reactions.synced.v1", true);
        commState.countsState = "idle";
        commState.reactionCounts = null;
        loadCommCounts();
      }
    });
  }
  function loadComments(postId) {
    var S = supaReady("fetchComments");
    if (!S) return;
    S.fetchComments(postId).then(function (res) {
      if (res && res.ok && Array.isArray(res.data)) {
        commState.comments[postId] = res.data.map(function (r) {
          return {
            id: String(r.client_id || ""), postId: String(r.post_client_id || postId),
            nickname: r.nickname || "", body: r.body || "", lang: r.lang || "",
            createdAt: r.created_at ? Date.parse(r.created_at) : 0, remote: true
          };
        }).filter(function (c) { return c.id; });
        if (commState.commentCounts)
          commState.commentCounts[postId] = Math.max(
            commState.commentCounts[postId] || 0, commState.comments[postId].length);
        if (currentView === "community" && commState.openId === postId) renderPostList();
      }
    }).catch(function () {});
  }
  function reactionCountFor(post, kind, react) {
    if (commState.reactionCounts) {
      var c = commState.reactionCounts[post.id];
      return c ? Number(c[kind] || 0) : 0;
    }
    return (kind === "like" ? post.likes || 0 : post.helpful || 0) + (react[kind] ? 1 : 0);
  }
  function commentsHtml(p) {
    var list = commentsFor(p.id);
    var nick = effectiveNickname();
    var items = list.length
      ? list.map(function (c) {
          var mine = loadLocalComments().some(function (x) { return x.id === c.id; });
          return '<li class="comm-comment"><div class="comm-comment-head"><b>' + esc(c.nickname) +
            '</b><span>' + esc(c.createdAt ? L.fmtDateTime(lang, c.createdAt) : "") + "</span>" +
            (!c.seed && (isOwnerDevice() || mine)
              ? '<button class="comm-comment-del" type="button" data-comment-del="' + esc(c.id) +
                '" data-post-id="' + esc(p.id) + '">' + esc(t("comm.delete")) + "</button>"
              : "") +
            '</div><p>' + esc(c.body).replace(/\n/g, "<br />") + "</p></li>";
        }).join("")
      : '<li class="comm-comment-empty">' + esc(t("comm.commentEmpty")) + "</li>";
    return '<div class="comm-comments"><h3>' + esc(t("comm.comment")) + " " + list.length + "</h3>" +
      '<ul class="comm-comment-list">' + items + "</ul>" +
      '<form class="comm-comment-form" data-comment-form="' + esc(p.id) + '">' +
      (nick ? "" : '<input type="text" maxlength="20" data-comment-nick placeholder="' + esc(t("comm.nickPh")) + '" aria-label="' + esc(t("comm.nick")) + '" />') +
      '<textarea maxlength="300" rows="2" data-comment-body placeholder="' + esc(t("comm.commentPh")) +
      '" aria-label="' + esc(t("comm.comment")) + '"></textarea>' +
      '<button class="btn btn-dark comm-comment-submit" type="submit">' + esc(t("comm.commentSubmit")) + "</button></form></div>";
  }

  /* 이 기기에서 쓴 글의 id 목록 — 서버 사본만 남은 내 글을 알아보려고 남깁니다 */
  function loadMyPostIds() {
    var v = storeGet("teafai.myposts.v1", []);
    return Array.isArray(v) ? v : [];
  }
  function rememberMyPostId(id) {
    var ids = loadMyPostIds();
    if (ids.indexOf(id) < 0) {
      ids.push(id);
      storeSet("teafai.myposts.v1", ids.slice(-200));
    }
  }
  function forgetMyPostId(id) {
    storeSet(
      "teafai.myposts.v1",
      loadMyPostIds().filter(function (x) {
        return x !== id;
      })
    );
  }
  function isMyPost(p) {
    if (!p || p.seed) return false;
    if (!p.remote) return true;
    return loadMyPostIds().indexOf(p.id) >= 0;
  }

  /* 글 수정 토큰 — 이 기기에서 쓴 글만 고칠 수 있게 글마다 비밀 토큰을
     이 기기에 두고, 서버에는 해시만 등록합니다(community_post_edit.sql).
     관리자 글(공지 포함)은 관리자 코드로 고치므로 토큰이 필요 없습니다. */
  function loadPostTokens() {
    var v = storeGet("teafai.posttokens.v1", {});
    return v && typeof v === "object" ? v : {};
  }
  function makeOwnerToken() {
    try {
      var bytes = new Uint8Array(18);
      window.crypto.getRandomValues(bytes);
      var out = "e";
      for (var i = 0; i < bytes.length; i++) out += bytes[i].toString(36);
      return out;
    } catch (e) {
      return "e" + Date.now().toString(36) +
        Math.random().toString(36).slice(2, 14) + Math.random().toString(36).slice(2, 14);
    }
  }
  function postEditToken(id, create) {
    var map = loadPostTokens();
    if (map[id]) return map[id];
    if (!create) return "";
    var token = makeOwnerToken();
    map[id] = token;
    storeSet("teafai.posttokens.v1", map);
    return token;
  }
  /* 댓글 삭제 토큰 — 글과 같은 방식으로 댓글마다 비밀 토큰을 이 기기에
     두고 서버에는 해시만 등록합니다(community_own_delete.sql). */
  function loadCommentTokens() {
    var v = storeGet("teafai.commenttokens.v1", {});
    return v && typeof v === "object" ? v : {};
  }
  function commentToken(id, create) {
    var map = loadCommentTokens();
    if (map[id]) return map[id];
    if (!create) return "";
    var token = makeOwnerToken();
    map[id] = token;
    storeSet("teafai.commenttokens.v1", map);
    return token;
  }
  function isAdminPost(p) {
    return !!p && (p.type === "notice" || String(p.nickname || "").trim() === "관리자");
  }
  function canEditPost(p) {
    if (!p || p.seed) return false;
    if (isOwnerDevice() && isAdminPost(p)) return true;
    return isMyPost(p);
  }
  /* 수정 기능이 생기기 전에 쓴 내 글도 고칠 수 있게, 내 글 토큰을
     서버에 한 번 등록해 둡니다. 실패하면 다음 접속 때 다시 시도합니다. */
  var postTokensClaimed = false;
  function claimMyPostTokens() {
    if (postTokensClaimed) return;
    var S = supaReady("registerPostOwner");
    if (!S) return;
    var ids = {};
    loadMyPostIds().forEach(function (id) { ids[id] = true; });
    loadPosts().forEach(function (p) { if (p && p.id && !p.seed) ids[p.id] = true; });
    var list = Object.keys(ids);
    var commentIds = loadLocalComments().map(function (c) { return c.id; }).filter(Boolean);
    if (!list.length && !commentIds.length) { postTokensClaimed = true; return; }
    postTokensClaimed = true;
    var jobs = list.map(function (id) {
      return S.registerPostOwner(id, postEditToken(id, true)).catch(function () { return false; });
    });
    if (typeof S.registerCommentOwner === "function") {
      commentIds.forEach(function (id) {
        jobs.push(S.registerCommentOwner(id, commentToken(id, true)).catch(function () { return false; }));
      });
    }
    Promise.all(jobs).then(function (res) {
      if (!res.every(Boolean)) postTokensClaimed = false;
    });
  }

  /* 서버(community_posts)에 올라간 다른 기기의 글 — 어댑터 fetchPosts 로
     한 번 읽어 로컬 글과 합칩니다. 내 글은 로컬 사본이 우선이라
     client_id 가 겹치는 서버 사본은 뺍니다. */
  var remotePosts = [];
  var remotePostsState = "idle"; /* idle | loading | done */
  var remotePostsPromise = null;
  function rowToPost(row) {
    var type = row.post_type;
    if (["review", "bag", "question", "notice"].indexOf(type) < 0) type = "review";
    /* 향미 태그는 전용 컬럼이 없어 본문 끝 표시([flavors:...])로 오갑니다.
       화면에서는 표시를 떼어 내고 태그로만 보여 줍니다. */
    var body = row.body || "";
    var flavors = [];
    var radar = null;
    var rm = body.match(/\n\[radar:([a-z0-9,]+)\]\s*$/);
    if (rm) {
      radar = {};
      rm[1].split(",").forEach(function (pair) {
        var mm = pair.match(/^([a-z]+)([0-5])$/);
        if (mm) radar[mm[1]] = Number(mm[2]);
      });
      radar = normRadar(radar);
      body = body.slice(0, rm.index);
    }
    var m = body.match(/\n\[flavors:([a-z,]+)\]\s*$/);
    if (m) {
      flavors = normFlavors(m[1].split(","));
      body = body.slice(0, m.index);
    }
    return {
      id: String(row.client_id || ""),
      type: type,
      teaId: row.tea_id || null,
      bagId: row.teabag_id || null,
      teaName: row.tea_name || "",
      nickname: row.nickname || "",
      body: body,
      flavors: flavors,
      radar: radar,
      likes: row.likes || 0,
      helpful: row.helpful || 0,
      createdAt: row.created_at ? Date.parse(row.created_at) : 0,
      imagePath: row.image_path || null,
      remote: true
    };
  }
  function loadRemotePosts() {
    if (remotePostsState !== "idle") return remotePostsPromise || Promise.resolve();
    if (
      !(
        window.TeaFaiSupabase &&
        typeof window.TeaFaiSupabase.fetchPosts === "function" &&
        window.TeaFaiSupabase.isConfigured &&
        window.TeaFaiSupabase.isConfigured()
      )
    )
      return Promise.resolve();
    remotePostsState = "loading";
    remotePostsPromise = window.TeaFaiSupabase.fetchPosts(100)
      .then(function (res) {
        remotePostsState = "done";
        if (res && res.ok && Array.isArray(res.data)) {
          var localIds = {};
          loadPosts().forEach(function (p) {
            localIds[p.id] = true;
          });
          remotePosts = res.data.map(rowToPost).filter(function (p) {
            return p.id && !localIds[p.id] && p.nickname !== "__api_usage__";
          });
          renderPostList();
          refreshSensory();
        }
      })
      .catch(function () {
        remotePostsState = "done";
      });
    return remotePostsPromise;
  }

  function allPosts() {
    return remotePosts.slice()
      .concat(loadPosts())
      .sort(function (a, b) {
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  /* 다원 제품 등록 글 — community_posts에 post_type=bag으로 쌓이며
     본문 첫 줄 표식으로 구분합니다(새 티백 등록은 [새 티백] 표식이라
     여기 걸리지 않습니다). 검수용 글이라 일반 회원 목록에서는 빼고,
     관리자 기기에서만 검수할 수 있게 보이게 둡니다(2026-12-24 CHOI). */
  function isMakerProductPost(p) {
    if (!p || p.type !== "bag") return false;
    var first = String(p.body || "").split("\n")[0].trim();
    return first.indexOf("[다원 제품") === 0 || first.indexOf("[제조사 제품") === 0;
  }

  function postTypeLabel(type) {
    if (type === "bag") return t("comm.typeBag");
    if (type === "question") return t("comm.typeQ");
    if (type === "request") return t("req.prefix").replace(/^\[|\]$/g, "");
    if (type === "notice") return t("comm.typeNotice");
    return t("comm.typeReview");
  }

  /* 내 시음 리뷰 중 같은 차가 여러 건이면 평가표를 하나로 합쳐 평균으로
     보여 줍니다(CHOI 지시, 철관음 (안계) 리뷰 2건 스크린샷).
     가장 최근 글에만 평균 평가표(소수)를 달고, 나머지 같은 차 글은
     본문·좋아요·삭제는 그대로 두되 평가표만 겹쳐 보여주지 않습니다.
     신고로 숨긴 글은 평균에서 빼고, 차 상세 관능 평가표의 전체 평균
     계산은 기존 그대로입니다. */
  function postRadarTeaKey(p) {
    if (p.teaId) return "tea:" + p.teaId;
    if (p.bagId) return "bag:" + p.bagId;
    var name = String(p.teaName || "").trim();
    if (!name) return "";
    var teas = D.teas || [];
    for (var i = 0; i < teas.length; i++) {
      if (teas[i].name === name) return "tea:" + teas[i].id;
    }
    return "name:" + name;
  }
  function isMineForRadar(p) {
    return isMyPost(p) ||
      (isOwnerDevice() && String(p.nickname || "").trim() === "관리자");
  }
  function myPostRadarGroups(hiddenIds) {
    var groups = {}, byPostId = {};
    /* allPosts()는 최신순이라, 그룹에서 처음 만난 글이 가장 최근 글입니다 */
    allPosts().forEach(function (p) {
      if (!p || p.seed || p.type !== "review") return;
      if (isPostHidden(p.id, hiddenIds)) return;
      if (!isMineForRadar(p)) return;
      var key = postRadarTeaKey(p);
      if (!key) return;
      var scores = normRadar(p.radar, p.flavors);
      var has = Object.keys(scores).some(function (k) { return scores[k] > 0; });
      if (!has) return;
      var g = groups[key];
      if (!g) g = groups[key] = { count: 0, sum: {}, avg: {}, primaryId: p.id };
      g.count++;
      Object.keys(scores).forEach(function (k) {
        g.sum[k] = (g.sum[k] || 0) + scores[k];
      });
      byPostId[p.id] = g;
    });
    Object.keys(groups).forEach(function (key) {
      var g = groups[key];
      RADAR_GROUPS.forEach(function (grp) { grp.axes.forEach(function (a) {
        g.avg[a.id] = g.count ? (g.sum[a.id] || 0) / g.count : 0;
      }); });
    });
    return byPostId;
  }

  function postHtml(p, radarGroup) {
    var react = loadReactions()[p.id] || {};
    var likeN = reactionCountFor(p, "like", react);
    var helpN = reactionCountFor(p, "help", react);
    var open = commState.openId === p.id;
    var noticeOnly = communityLocked() && p.type === "notice";
    /* 광동어 문구를 따로 가진 글은 그 문구를 씁니다(직접 쓴 글은 그대로) */
    var yv = lang === "yue" && p.yue ? p.yue : null;
    function pv(field, fallback) {
      return (yv && yv[field]) || fallback || "";
    }
    var subject = pv("teaName", p.teaName);
    var bodyText = pv("body", p.body);
    var firstLine = String(bodyText || "").split("\n")[0];
    var photoSrc = "";
    if (p.imagePath && window.TeaFaiSupabase && typeof window.TeaFaiSupabase.postPhotoUrl === "function")
      photoSrc = window.TeaFaiSupabase.postPhotoUrl(p.imagePath);
    else if (p.imageData) photoSrc = p.imageData;
    var radarBlock;
    if (radarGroup && radarGroup.count > 1) {
      radarBlock = radarGroup.primaryId === p.id
        ? flavorRadarHtml(radarGroup.avg, false, null, true) +
          '<p class="sensory-note">' +
          esc(radarText(17).replace("{n}", radarGroup.count)) + "</p>"
        : "";
    } else if (radarHas(p.radar)) {
      radarBlock = flavorRadarHtml(p.radar, false);
    } else if (normFlavors(p.flavors).length) {
      radarBlock = '<div class="rec-tags">' + normFlavors(p.flavors).map(function (f) {
        return '<span class="rec-tag">' + esc(t("flavor." + f)) + "</span>";
      }).join("") + "</div>";
    } else {
      radarBlock = "";
    }
    var detail = "";
    if (open) {
      var editing = commState.editId === p.id && canEditPost(p);
      var editForm = editing
        ? '<form class="comm-edit-form" data-edit-form="' + esc(p.id) + '">' +
          '<label>' + esc(t(p.type === "notice" ? "comm.noticeTitle" : "comm.subject")) +
          '<input type="text" maxlength="60" data-edit-subject value="' + esc(p.teaName || "") +
          '" aria-label="' + esc(t(p.type === "notice" ? "comm.noticeTitle" : "comm.subject")) + '" /></label>' +
          '<label>' + esc(t("comm.body")) +
          '<textarea maxlength="300" rows="4" data-edit-body aria-label="' + esc(t("comm.body")) + '">' +
          esc(p.body || "") + "</textarea></label>" +
          '<div class="comm-edit-btns">' +
          '<button class="btn btn-ghost" type="button" data-edit-cancel="' + esc(p.id) + '">' +
          esc(t("records.cancel")) + "</button>" +
          '<button class="btn btn-dark" type="submit">' + esc(t("comm.editSave")) + "</button>" +
          "</div></form>"
        : "";
      detail =
        '<div class="post-detail" id="post-detail-' + esc(p.id) + '">' +
        /* 펼친 화면에서는 목록 줄과 중복되는 제목·작성자·시간 반복을 빼고
           본문부터 보여 줍니다(2026-12-24 CHOI) */
        (editing ? editForm
          : '<p class="post-body">' + esc(bodyText).replace(/\n/g, "<br />") + "</p>") +
        (photoSrc ? '<img class="post-img" loading="lazy" alt="" src="' + esc(photoSrc) + '" />' : "") +
        radarBlock +
        (noticeOnly ? "" : '<div class="post-actions">' +
        '<button class="re-btn' + (react.like ? " on" : "") +
        '" type="button" data-react="like" data-id="' + esc(p.id) +
        '" aria-pressed="' + (!!react.like) +
        '"><svg width="14" height="14"><use href="#ic-heart"/></svg><span>' +
        esc(t("comm.like")) + " " + likeN + "</span></button>" +
        '<button class="re-btn' + (react.help ? " on" : "") +
        '" type="button" data-react="help" data-id="' + esc(p.id) +
        '" aria-pressed="' + (!!react.help) +
        '"><svg width="14" height="14"><use href="#ic-thumb"/></svg><span>' +
        esc(t("comm.helpful")) + " " + helpN + "</span></button>" +
        '<span class="re-btn comm-comment-count"><svg width="14" height="14"><use href="#ic-chat"/></svg><span>' +
        esc(t("comm.comment")) + " " + commentCountFor(p.id) + "</span></span>" +
        '<button class="post-report" type="button" data-report data-id="' + esc(p.id) +
        '" aria-label="' + esc(t("comm.reportAria", { nick: pv("nickname", p.nickname) })) + '">' +
        esc(t("comm.report")) + "</button>" +
        (canEditPost(p)
          ? '<button class="re-btn edit" type="button" data-post-edit="' + esc(p.id) + '">' + esc(t("comm.edit")) + "</button>"
          : "") +
        (!p.seed && (isOwnerDevice() || isMyPost(p))
          ? '<button class="re-btn del" type="button" data-post-del="' + esc(p.id) + '">' + esc(t("comm.delete")) + "</button>"
          : "") +
        "</div>") + (noticeOnly ? "" : commentsHtml(p)) + "</div>";
    }
    return (
      '<article class="post news' +
      (p.type === "notice" ? " notice" : "") +
      (open ? " open" : "") +
      '" data-post="' + esc(p.id) + '" data-post-id="' + esc(p.id) + '">' +
      '<button class="post-line" type="button" data-post-toggle="' + esc(p.id) +
      '" aria-expanded="' + open + '" aria-controls="post-detail-' + esc(p.id) +
      '" aria-label="' + esc(t(open ? "comm.collapsePost" : "comm.expandPost")) + '">' +
      /* 목록 한 줄 배치(2026-12-24 CHOI): 제목·작성자 / 내용 한 줄 /
         작성시간·좋아요·도움돼요·댓글 세 줄로 보여 줍니다 */
      '<span class="post-line-rows">' +
      '<span class="post-line-row post-line-head">' +
      '<span class="post-type ' + esc(p.type) + '">[' + esc(postTypeLabel(p.type)) + "]</span>" +
      (subject ? '<b class="post-line-subject">' + esc(subject) + "</b>" : "") +
      (photoSrc
        ? '<span class="post-photo-mark" role="img" aria-label="' + esc(t("comm.hasPhoto")) +
          '"><svg width="15" height="15" aria-hidden="true"><use href="#ic-camera"/></svg></span>'
        : "") +
      '<span class="post-line-nick">' + esc(pv("nickname", p.nickname)) + "</span></span>" +
      '<span class="post-line-body">' + esc(firstLine) + "</span>" +
      '<span class="post-line-row post-line-foot"><span class="post-line-date">' +
      esc(p.createdAt ? L.fmtDateTime(lang, p.createdAt) : "") +
      '</span>' + (noticeOnly ? "" : '<span class="post-line-counts">' +
      '<span class="post-line-count" aria-label="' + esc(t("comm.like")) + " " + likeN + '">' +
      '<svg width="13" height="13" aria-hidden="true"><use href="#ic-heart"/></svg>' + likeN + "</span>" +
      '<span class="post-line-count" aria-label="' + esc(t("comm.helpful")) + " " + helpN + '">' +
      '<svg width="13" height="13" aria-hidden="true"><use href="#ic-thumb"/></svg>' + helpN + "</span>" +
      '<span class="post-line-count post-line-comments" aria-label="' + esc(t("comm.comment")) + " " + commentCountFor(p.id) + '">' +
      '<svg width="13" height="13" aria-hidden="true"><use href="#ic-chat"/></svg>' +
      commentCountFor(p.id) + "</span></span>") + "</span></span>" +
      '<svg class="post-line-caret" width="16" height="16" aria-hidden="true"><use href="#ic-caret"/></svg>' +
      "</button>" + detail + "</article>"
    );
  }

  function renderCommFilters() {
    var wrap = $("#commFilterChips");
    if (!wrap) return;
    if (commState.filter === "bag") commState.filter = "all";
    var items = [
      { id: "all", name: t("comm.filterAll") },
      { id: "review", name: t("comm.filterReview") },
      { id: "question", name: t("comm.filterQ") },
      { id: "notice", name: t("comm.filterNotice") }
    ];
    wrap.innerHTML = "";
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small comm-filter-" + item.id;
      btn.setAttribute("aria-pressed", String(commState.filter === item.id));
      btn.textContent = item.name;
      btn.addEventListener("click", function () {
        commState.filter = item.id;
        commState.teaId = null; /* 필터를 직접 고르면 차별 모아보기는 해제됩니다 */
        renderCommFilters();
        renderPostList();
      });
      wrap.appendChild(btn);
    });
  }


  function communityLocked() {
    /* 커뮤니티는 다우 회원부터 보입니다. 관리자 기기도 비구독 등급
       테스트 상태에서는 일반 비구독 회원과 똑같이 잠급니다. 평소
       관리자 상태는 다원 등급이라 그대로 열립니다. */
    return memberLocked();
  }


  /* ---------- 공지 푸시 알림 (2026-12-30 CHOI) ----------
     운영자가 공지글을 올릴 때만 알림이 갑니다. 일반 글·댓글·
     좋아요 알림은 없습니다. 허용은 사용자가 버튼을 눌렀을 때만
     요청하고, 강제로 띄우지 않습니다. */
  function pushSupported() {
    return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  }
  function urlB64ToUint8(base64) {
    var pad = "=".repeat((4 - (base64.length % 4)) % 4);
    var raw = window.atob((base64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function renderPushCard() {
    var box = document.getElementById("pushNoticeCard");
    if (!box) return;
    if (!pushSupported()) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.innerHTML =
      '<div class="form-card" style="margin:0 0 12px">' +
      "<strong>" + esc(t("push.title")) + "</strong>" +
      '<p style="margin:6px 0 10px">' + esc(t("push.body")) + "</p>" +
      '<button type="button" class="chip" id="pushToggleBtn">' + esc(t("push.on")) + "</button>" +
      "</div>";
    var btn = document.getElementById("pushToggleBtn");
    if (!btn) return;
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg || !reg.pushManager) return;
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      if (sub && Notification.permission === "granted") btn.textContent = t("push.off");
    }).catch(function () {});
    btn.addEventListener("click", function () {
      btn.disabled = true;
      navigator.serviceWorker.ready.then(function (reg) {
        return reg.pushManager.getSubscription().then(function (sub) {
          if (sub) {
            var endpoint = sub.endpoint;
            return sub.unsubscribe().then(function () {
              if (window.TeaFaiSupabase) window.TeaFaiSupabase.unregisterPushSubscription(endpoint);
              btn.textContent = t("push.on");
            });
          }
          return Notification.requestPermission().then(function (perm) {
            if (perm !== "granted") { toast(t("push.denied")); return null; }
            if (!window.TeaFaiSupabase || !window.TeaFaiSupabase.fetchVapidPublicKey) {
              toast(t("push.unsupported")); return null;
            }
            return window.TeaFaiSupabase.fetchVapidPublicKey().then(function (key) {
              if (!key) { toast(t("push.keyFail")); return null; }
              return reg.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlB64ToUint8(key)
              });
            }).then(function (newSub) {
              if (!newSub) return null;
              return window.TeaFaiSupabase.registerPushSubscription(newSub, lang).then(function (ok) {
                if (ok) { btn.textContent = t("push.off"); toast(t("push.done")); }
                else toast(t("push.regFail"));
              });
            });
          });
        });
      }).catch(function () { toast(t("push.subFail")); })
        .then(function () { btn.disabled = false; });
    });
  }

  /* 비구독 회원이면 커뮤니티 본문을 숨기고 잠금 안내를 보여 줍니다 */
  function renderCommunityGate() {
    renderPushCard();
    var locked = communityLocked();
    /* 공지글은 비구독자 포함 전체 공개입니다(2026-12-30 CHOI).
       잠금 상태에서도 공지 목록·본문은 보이고, 일반 글·댓글·
       좋아요·글쓰기는 다우 회원부터 잠급니다. */
    ["commLead", "commRules", "commFilterChips", "commTeaFilter"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = locked;
    });
    var noticeList = document.getElementById("postList");
    if (noticeList) noticeList.hidden = false;
    var form = $("#postForm");
    /* 평소에는 한 줄 글쓰기 바만 보이고, 누르면 폼이 펼쳐집니다 */
    if (form) form.hidden = locked || !commState.formOpen;
    var writeBar = $("#postWriteBar");
    if (writeBar) {
      writeBar.hidden = locked;
      writeBar.setAttribute("aria-expanded", String(!locked && commState.formOpen));
    }
    var mount = $("#commLock");
    if (!mount) return locked;
    if (!locked) {
      mount.innerHTML = "";
      mount.hidden = true;
      return false;
    }
    mount.hidden = false;
    mount.innerHTML = memberLockHtml("member.commLockTitle", "member.commLockBody");
    return true;
  }

  /* 차 상세에서 들어온 경우: 그 차의 시음 리뷰만 보는 중임을 알리고 해제할 수 있게 합니다 */
  function renderCommTeaFilter() {
    var box = $("#commTeaFilter");
    if (!box) return;
    if (!commState.teaId) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    var tea = D.byId(commState.teaId);
    box.hidden = false;
    box.innerHTML =
      "<span>" +
      esc(t("comm.teaOnly", { tea: tea ? tea.name : "" })) +
      '</span><button class="comm-undo" type="button" id="commTeaClear">' +
      esc(t("comm.teaClear")) +
      "</button>";
    var btn = $("#commTeaClear", box);
    if (btn) {
      btn.addEventListener("click", function () {
        commState.teaId = null;
        commState.filter = "all";
        renderCommFilters();
        renderPostList();
      });
    }
  }

  /* 차 백과 상세에서 그 차의 시음 리뷰로 바로 이동합니다 (글쓰기 폼에 그 차를 미리 골라 둡니다) */
  function openTeaReviews(id) {
    commState.filter = "review";
    commState.type = "review";
    commState.teaId = id;
    commState.formOpen = true;
    go("community");
    renderCommFilters();
    renderCommRecordsEntry();
    renderPostForm();
    var sel = $("#postSubject");
    if (sel) sel.value = "tea:" + id;
    renderPostList();
  }

  function renderPostList() {
    var commLocked = renderCommunityGate();
    var list = $("#postList");
    if (!list) return;
    loadRemotePosts();
    loadCommCounts();
    claimMyPostTokens();
    var hiddenIds = loadHidden();
    var posts = allPosts().filter(function (p) {
      if (isPostHidden(p.id, hiddenIds)) return false;
      if (commLocked) return p.type === "notice";
      if (isMakerProductPost(p) && !isOwnerDevice()) return false;
      if (commState.teaId) return p.teaId === commState.teaId && p.type === "review";
      if (commState.filter === "notice") return p.type === "notice";
      if (p.type === "notice") return true; /* 공지는 맨 위에 고정해 항상 보입니다 */
      return commState.filter === "all" || p.type === commState.filter;
    });
    renderCommTeaFilter();
    /* 공지글은 항상 목록 맨 위에 고정합니다 */
    posts = posts
      .filter(function (p) {
        return p.type === "notice";
      })
      .concat(
        posts.filter(function (p) {
          return p.type !== "notice";
        })
      );
    /* 데모 안내는 삭제했습니다(2026-12-21 CHOI 승인). 예전 마크업이 남아 있어도 숨깁니다. */
    var note = $("#commDemoNote");
    if (note) { note.hidden = true; note.innerHTML = ""; }
    if (!posts.length) {
      list.innerHTML = '<div class="empty">' + esc(t("comm.empty")) + "</div>";
      return;
    }
    var radarGroups = myPostRadarGroups(hiddenIds);
    list.innerHTML = posts.map(function (p) {
      return postHtml(p, radarGroups[p.id]);
    }).join("");
  }


  /* 차·티백 고르는 목록 — 검색창에 입력하면 이름·별칭이 맞는 것만 남겨
     긴 스크롤 없이 바로 고를 수 있게 합니다. 이미 고른 항목은 검색 결과에
     없어도 맨 위에 남겨 선택이 사라지지 않게 합니다. */
  function renderPostSubjectOptions() {
    var sel = $("#postSubject");
    if (!sel) return;
    var prev = sel.value;
    var search = $("#postSubjectSearch");
    var q = search ? String(search.value || "").trim().toLowerCase().replace(/\s+/g, "") : "";
    function match(text) {
      if (!q) return true;
      return String(text || "").toLowerCase().replace(/\s+/g, "").indexOf(q) !== -1;
    }
    var html = '<option value="">' + esc(t("comm.subjectNone")) + "</option>";
    var prevKept = !prev;
    orderedGroups().forEach(function (g) {
      var opts = "";
      sortedTeas(g.id).forEach(function (tea) {
        var value = "tea:" + tea.id;
        if (value === prev) prevKept = true;
        if (value === prev || match(tea.name) || match(D.searchText ? D.searchText(tea.id) : "")) {
          opts += '<option value="' + esc(value) + '">' + esc(tea.name) + "</option>";
        }
      });
      if (opts) html += '<optgroup label="' + esc(g.name) + '">' + opts + "</optgroup>";
    });
    var bagOpts = "";
    ((FEATURE.bags && FEATURE.bags.bags) || []).forEach(function (bag) {
      var value = "bag:" + bag.id;
      var label = bagBrandName(bag) + " · " + l10n(bag.name);
      if (value === prev) prevKept = true;
      if (value === prev || match(label)) {
        bagOpts += '<option value="' + esc(value) + '">' + esc(label) + "</option>";
      }
    });
    if (bagOpts) html += '<optgroup label="' + esc(t("comm.subjectBag")) + '">' + bagOpts + "</optgroup>";
    sel.innerHTML = html;
    sel.value = prevKept ? prev || "" : "";
    var results = $("#postSubjectResults");
    if (results) {
      if (!q) {
        results.hidden = true;
        results.innerHTML = "";
      } else {
        var found = [];
        /* 한 글자(예: 철)만 쳐도 바로 나오게, 이름이 그 글자로 시작하는 차를
           맨 앞에 두고 이름에 든 차, 별칭에만 든 차 순으로 보여 줍니다. */
        function rankOf(label, extra) {
          var name = String(label || "").toLowerCase().replace(/\s+/g, "");
          if (name.indexOf(q) === 0) return 0;
          if (name.indexOf(q) !== -1) return 1;
          return match(extra) ? 2 : -1;
        }
        orderedGroups().forEach(function (g) {
          sortedTeas(g.id).forEach(function (tea) {
            var rank = rankOf(tea.name, D.searchText ? D.searchText(tea.id) : "");
            if (rank !== -1) {
              found.push({ value: "tea:" + tea.id, label: tea.name, group: g.name, rank: rank });
            }
          });
        });
        ((FEATURE.bags && FEATURE.bags.bags) || []).forEach(function (bag) {
          var label = bagBrandName(bag) + " · " + l10n(bag.name);
          var rank = rankOf(label, "");
          if (rank !== -1) found.push({ value: "bag:" + bag.id, label: label, group: t("comm.subjectBag"), rank: rank });
        });
        found.sort(function (a, b) { return a.rank - b.rank; });
        var rawName = search ? String(search.value || "").trim() : "";
        var exact = found.some(function (item) { return item.label === rawName; });
        results.innerHTML = found.slice(0, 12).map(function (item) {
          return '<button type="button" class="subject-result" data-subject-value="' + esc(item.value) + '" data-subject-label="' + esc(item.label) + '">' + esc(item.label) + "<small>" + esc(item.group) + "</small></button>";
        }).join("") + (rawName && !exact
          ? '<button type="button" class="subject-result subject-custom" data-subject-custom="1">' + esc(t("comm.subjectCustom", { name: rawName })) + "</button>"
          : "");
        results.hidden = !results.innerHTML;
        results.querySelectorAll("[data-subject-value]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            sel.value = btn.getAttribute("data-subject-value");
            if (search) search.value = btn.getAttribute("data-subject-label") || "";
            results.hidden = true;
            updatePostPreview();
          });
        });
        var customBtn = results.querySelector("[data-subject-custom]");
        if (customBtn) {
          customBtn.addEventListener("click", function () {
            /* 데이터베이스에 없는 차는 직접 쓴 이름을 그대로 씁니다. */
            sel.value = "";
            if (search) search.value = rawName;
            results.hidden = true;
            updatePostPreview();
          });
        }
      }
    }
  }

  /* 한 줄 미리보기 + 본문 글자수 — 목록 한 줄과 같은 모양으로 보여 줍니다 */
  function updatePostPreview() {
    var bodyEl = $("#postBody");
    var count = $("#postCharCount");
    if (count) count.textContent = (bodyEl ? bodyEl.value.length : 0) + " / 300";
    var prev = $("#postPreview");
    if (!prev) return;
    var sel = $("#postSubject");
    var picked = sel && sel.value && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
    var search = $("#postSubjectSearch");
    var noticeTitle = $("#postNoticeTitle");
    var subject = commState.type === "notice"
      ? (noticeTitle ? noticeTitle.value.trim() : "")
      : picked ? picked.textContent : search ? search.value.trim() : "";
    var first = bodyEl ? String(bodyEl.value || "").split("\n")[0].trim() : "";
    prev.textContent = t("comm.preview") + ": [" + postTypeLabel(commState.type) + "] " +
      (subject ? subject + " " : "") + first;
  }

  function renderPostForm() {
    var typeWrap = $("#postTypeChips");
    if (!typeWrap) return;
    applyNicknameLock();
    var items = [
      { id: "review", name: t("comm.typeReview") },
      { id: "question", name: t("comm.typeQ") },
      { id: "request", name: t("req.prefix").replace(/^\[|\]$/g, "") }
    ];
    /* 공지 칩은 관리자(소유자) 기기에서만 보입니다 */
    if (isOwnerDevice()) items.push({ id: "notice", name: t("comm.typeNotice") });
    else if (commState.type === "notice") commState.type = "review";
    if (commState.type === "bag") commState.type = "review";
    typeWrap.innerHTML = "";
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
      btn.setAttribute("aria-pressed", String(commState.type === item.id));
      btn.textContent = item.name;
      btn.addEventListener("click", function () {
        commState.type = item.id;
        renderPostForm();
        var subjSearchEl = $("#postSubjectSearch");
        var bodyEl2 = $("#postBody");
        if (item.id === "request") {
          if (bodyEl2 && !bodyEl2.value.trim()) bodyEl2.value = t("req.prefix");
        }
        if (item.id === "notice") {
          var titleEl = $("#postNoticeTitle");
          if (titleEl) titleEl.focus();
        }
        updatePostPreview();
      });
      typeWrap.appendChild(btn);
    });

    /* 공지는 차·티백을 고르지 않고 제목과 내용만 씁니다. */
    var isNotice = commState.type === "notice";
    var noticeTitleField = $("#postNoticeTitleField");
    if (noticeTitleField) noticeTitleField.hidden = !isNotice;
    var subjectField = $("#postSubjectField");
    if (subjectField) subjectField.hidden = isNotice;
    var optionalRow = $("#postOptionalRow");
    if (optionalRow) optionalRow.hidden = isNotice;
    if (isNotice) {
      var nickField = $("#postNickField");
      if (nickField) nickField.hidden = true;
    }

    /* 향미 평가표 — '향미 평가 추가'를 눌렀을 때만 펼칩니다 */
    var flavorField = $("#postFlavorField");
    if (flavorField) { var fl = flavorField.querySelector("label"); if (fl) fl.textContent = radarText(14); }
    var flavorUsable = commState.type !== "question" && commState.type !== "notice" && commState.type !== "request";
    if (flavorField) flavorField.hidden = !flavorUsable || !commState.flavorOpen;
    var flavorToggle = $("#postFlavorToggle");
    if (flavorToggle) {
      flavorToggle.hidden = !flavorUsable;
      flavorToggle.setAttribute("aria-expanded", String(flavorUsable && commState.flavorOpen));
      var ftl = $("#postFlavorToggleLabel");
      if (ftl) ftl.textContent = t(commState.flavorOpen ? "comm.hideFlavor" : "comm.addFlavor");
    }
    var photoField = $("#postPhotoField");
    if (photoField) photoField.hidden = isNotice || !commState.photoOpen;
    var photoToggle = $("#postPhotoToggle");
    if (photoToggle) photoToggle.setAttribute("aria-expanded", String(commState.photoOpen));
    updatePostPreview();
    var flavorWrap = $("#postFlavorChips");
    if (flavorWrap) {
      if (flavorWrap.querySelector("[data-radar-wrap]")) commState.radar = readRadar(flavorWrap);
      flavorWrap.innerHTML = flavorRadarHtml(commState.radar, true);
    }

    renderPostSubjectOptions();
    var subjectSearch = $("#postSubjectSearch");
    if (subjectSearch && !subjectSearch.dataset.bound) {
      subjectSearch.dataset.bound = "1";
      subjectSearch.addEventListener("input", function () {
        var sel = $("#postSubject");
        var picked = sel && sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex] : null;
        /* 고른 차 이름과 다르게 고쳐 쓰면 직접 입력으로 봅니다. */
        if (sel && sel.value && (!picked || picked.textContent !== subjectSearch.value.trim())) sel.value = "";
        renderPostSubjectOptions();
      });
      subjectSearch.addEventListener("keydown", function (e) {
        if (e.key === "Enter") e.preventDefault();
      });
      /* 한글 조합 중 input 이벤트를 놓치는 기기에서도 한 글자부터 바로 보여 줍니다. */
      subjectSearch.addEventListener("compositionend", renderPostSubjectOptions);
      subjectSearch.addEventListener("keyup", renderPostSubjectOptions);
      subjectSearch.addEventListener("search", renderPostSubjectOptions);
    }
  }

  /* ---------------- 신고 시트 (사유 선택) ---------------- */
  var REPORT_REASONS = [
    { id: "spam", key: "comm.reportSpam" },
    { id: "abuse", key: "comm.reportAbuse" },
    { id: "false", key: "comm.reportFalse" },
    { id: "other", key: "comm.reportOther" }
  ];

  function renderReportSheet() {
    var wrap = $("#reportReasons");
    if (!wrap) return;
    wrap.innerHTML = "";
    REPORT_REASONS.forEach(function (item) {
      var on = commState.reportReason === item.id;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "report-reason" + (on ? " on" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", String(on));
      btn.setAttribute("data-reason", item.id);
      btn.textContent = t(item.key);
      btn.addEventListener("click", function () {
        commState.reportReason = item.id;
        renderReportSheet();
      });
      wrap.appendChild(btn);
    });
  }

  function openReport(id, fromEl) {
    if (!postById(id)) return;
    commState.reportId = id;
    commState.reportReason = "spam";
    commState.reportFocus = fromEl || null;
    var modal = $("#reportModal");
    if (!modal) return;
    renderReportSheet();
    modal.hidden = false;
    syncModalOpen();
    var first = $("#reportReasons .report-reason");
    if (first) first.focus();
  }

  function closeReport() {
    var modal = $("#reportModal");
    if (!modal) return;
    modal.hidden = true;
    syncModalOpen();
    commState.reportId = null;
    if (commState.reportFocus && commState.reportFocus.focus) {
      try {
        commState.reportFocus.focus();
      } catch (e) {}
    }
    commState.reportFocus = null;
  }

  /* 신고 접수 — 기기에 기록 → 서버 신고표가 있으면 함께 전송 → 내 화면에서 숨김 */
  function submitReport() {
    var id = commState.reportId;
    if (!id) return;
    var post = postById(id);
    var rec = {
      postId: id,
      reason: commState.reportReason || "other",
      postType: (post && post.type) || "",
      lang: lang,
      createdAt: Date.now()
    };
    saveReportRecord(rec);
    hidePost(id);
    closeReport();
    renderPostList();
    toast(t("comm.reported"));
    if (window.TeaFaiSupabase && typeof window.TeaFaiSupabase.submitReport === "function") {
      try {
        window.TeaFaiSupabase.submitReport(rec).catch(function () {});
      } catch (e) {}
    }
  }

  function bindReportSheet() {
    var modal = $("#reportModal");
    if (!modal) return;
    var closers = modal.querySelectorAll("[data-report-close]");
    for (var i = 0; i < closers.length; i++) {
      closers[i].addEventListener("click", closeReport);
    }
    var submit = $("#reportSubmit");
    if (submit) submit.addEventListener("click", submitReport);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal && !modal.hidden) closeReport();
    });
  }

  function bindCommunity() {
    var form = $("#postForm");
    var writeBar = $("#postWriteBar");
    if (writeBar) writeBar.addEventListener("click", function () {
      commState.formOpen = !commState.formOpen;
      renderCommunityGate();
      renderPostForm();
      if (commState.formOpen) {
        var focusEl = commState.type === "notice" ? $("#postNoticeTitle") : $("#postBody");
        if (focusEl) focusEl.focus();
      }
    });
    var flavorToggle = $("#postFlavorToggle");
    if (flavorToggle) flavorToggle.addEventListener("click", function () {
      commState.flavorOpen = !commState.flavorOpen;
      renderPostForm();
    });
    var photoToggle = $("#postPhotoToggle");
    if (photoToggle) photoToggle.addEventListener("click", function () {
      commState.photoOpen = !commState.photoOpen;
      renderPostForm();
    });
    var bodyInput = $("#postBody");
    if (bodyInput) bodyInput.addEventListener("input", updatePostPreview);
    var noticeTitleInput = $("#postNoticeTitle");
    if (noticeTitleInput) noticeTitleInput.addEventListener("input", updatePostPreview);
    var subjectSelect = $("#postSubject");
    if (subjectSelect) subjectSelect.addEventListener("change", updatePostPreview);
    /* 글 사진 첨부 — 고른 사진을 1200px JPEG로 줄여 들고 있다가 올릴 때 함께 보냅니다 */
    var photoInput = $("#postPhotoInput");
    var postPhoto = null;
    function clearPostPhoto() {
      postPhoto = null;
      if (photoInput) photoInput.value = "";
      var prev = $("#postPhotoPreview");
      if (prev) prev.hidden = true;
      var nm = $("#postPhotoName");
      if (nm) nm.textContent = "";
      var im = $("#postPhotoImg");
      if (im) im.removeAttribute("src");
    }
    if (photoInput) {
      photoInput.addEventListener("change", function () {
        var file = photoInput.files && photoInput.files[0];
        if (!file) {
          clearPostPhoto();
          return;
        }
        if (!/^image\//.test(file.type || "")) {
          clearPostPhoto();
          toast(t("comm.photoBad"));
          return;
        }
        var url = URL.createObjectURL(file);
        var image = new Image();
        image.onload = function () {
          try {
            var scale = Math.min(1, 1200 / Math.max(image.width, image.height));
            var canvas = document.createElement("canvas");
            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);
            canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
            var dataUrl = canvas.toDataURL("image/jpeg", 0.75);
            postPhoto = { name: file.name, size: file.size, type: "image/jpeg", dataUrl: dataUrl };
            var im = $("#postPhotoImg");
            if (im) im.src = dataUrl;
            var prev = $("#postPhotoPreview");
            if (prev) prev.hidden = false;
            var nm = $("#postPhotoName");
            if (nm) nm.textContent = file.name;
            commState.photoOpen = true;
            renderPostForm();
          } catch (e) {
            clearPostPhoto();
            toast(t("comm.photoBad"));
          }
          URL.revokeObjectURL(url);
        };
        image.onerror = function () {
          URL.revokeObjectURL(url);
          clearPostPhoto();
          toast(t("comm.photoBad"));
        };
        image.src = url;
      });
    }
    var photoRemove = $("#postPhotoRemove");
    if (photoRemove) photoRemove.addEventListener("click", clearPostPhoto);
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        /* 검색창에서 엔터·검색 키를 눌러 제출돼도 글 올리기로 보지 않습니다.
           닉네임·내용 안내를 띄우지 않고 검색 결과만 다시 보여 줍니다. */
        if (document.activeElement && document.activeElement.id === "postSubjectSearch") {
          renderPostSubjectOptions();
          return;
        }
        var nick = effectiveNickname() || ($("#postNick").value || "").trim();
        var body = ($("#postBody").value || "").trim();
        var noticeTitle = ($("#postNoticeTitle").value || "").trim().slice(0, 60);
        if (!nick || !body || (commState.type === "notice" && !noticeTitle)) {
          toast(t("comm.required"));
          return;
        }
        if (!isOwnerDevice() && !savedNickname()) {
          storeSet("teafai.nickname.v1", nick.slice(0, 20));
          applyNicknameLock();
        }
        if (commState.type === "notice" && !isOwnerDevice()) return;
        var isQ = commState.type === "question" || commState.type === "notice" || commState.type === "request";
        var subj = $("#postSubject").value || "";
        var teaId = null;
        var bagId = null;
        var teaName = commState.type === "notice" ? noticeTitle : "";
        if (commState.type !== "notice" && subj.indexOf("tea:") === 0) {
          teaId = subj.slice(4);
          teaName = D.byId(teaId).name;
        } else if (commState.type !== "notice" && subj.indexOf("bag:") === 0) {
          bagId = subj.slice(4);
          ((FEATURE.bags && FEATURE.bags.bags) || []).forEach(function (b) {
            if (b.id === bagId) teaName = bagBrandName(b) + " · " + l10n(b.name);
          });
        }
        /* 데이터베이스에 없는 차는 검색창에 직접 쓴 이름을 그대로 받아 넘어갑니다. */
        if (commState.type !== "notice" && !teaId && !bagId) {
          var customName = ($("#postSubjectSearch").value || "").trim().slice(0, 60);
          if (customName) teaName = customName;
        }
        if (!isQ && !teaId && !bagId && !teaName) {
          toast(t("comm.pick"));
          return;
        }
        var post = {
          id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          type: commState.type === "request" ? "question" : commState.type,
          teaId: teaId,
          bagId: bagId,
          teaName: teaName,
          nickname: nick.slice(0, 20),
          body: body.slice(0, 300),
          flavors: isQ ? [] : flavorsFromRadar(readRadar($("#postForm"))),
          radar: isQ ? null : readRadar($("#postForm")),
          likes: 0,
          helpful: 0,
          createdAt: Date.now(),
          lang: lang
        };
        var finishPost = function (photoFailed) {
          var list = loadPosts();
          list.push(post);
          savePosts(list);
          rememberMyPostId(post.id);
          if (window.TeaFaiSupabase && window.TeaFaiSupabase.isConfigured && window.TeaFaiSupabase.isConfigured()) {
            var editToken = postEditToken(post.id, true);
            window.TeaFaiSupabase.submitPost(post).then(function (res) {
              if (res && res.ok) {
                /* 공지글만 푸시 — 서버가 관리자 코드와 공지 여부를 다시 확인합니다 */
                if (post.type === "notice" && isOwnerDevice() &&
                    typeof window.TeaFaiSupabase.sendNoticePush === "function") {
                  window.TeaFaiSupabase.sendNoticePush(post.id, ownerCodeStored());
                }
                renderPostList();
                if (typeof window.TeaFaiSupabase.registerPostOwner === "function")
                  window.TeaFaiSupabase.registerPostOwner(post.id, editToken).catch(function () {});
              }
            });
          }
          $("#postBody").value = "";
          $("#postNoticeTitle").value = "";
          $("#postSubject").value = "";
          $("#postSubjectSearch").value = "";
          commState.flavors = [];
          commState.radar = null;
          commState.formOpen = false;
          commState.flavorOpen = false;
          commState.photoOpen = false;
          commState.filter = "all";
          commState.teaId = null;
          commState.openId = post.id;
          renderCommFilters();
          var fw = $("#postFlavorChips"); if (fw) fw.innerHTML = "";
          renderPostForm();
          renderPostList();
          clearPostPhoto();
          pendingReqPhoto = null;
          toast(photoFailed ? t("comm.photoFail") : t("comm.posted"));
        };
        var photoToSend = commState.type === "notice" ? null : (postPhoto || pendingReqPhoto);
        if (photoToSend) post.imageData = photoToSend.dataUrl;
        if (photoToSend && window.TeaFaiSupabase && typeof window.TeaFaiSupabase.uploadPostPhoto === "function") {
          window.TeaFaiSupabase.uploadPostPhoto(photoToSend, photoToSend.dataUrl).then(function (up) {
            if (up && up.ok) {
              post.imagePath = up.path;
              finishPost(false);
            } else {
              finishPost(true);
            }
          });
        } else {
          finishPost(false);
        }
      });
    }

    var list = $("#postList");
    if (list) {
      list.addEventListener("click", function (e) {
        var toggleBtn = e.target.closest ? e.target.closest("[data-post-toggle]") : null;
        if (toggleBtn) {
          var tid = toggleBtn.getAttribute("data-post-toggle");
          commState.openId = commState.openId === tid ? null : tid;
          if (commState.editId !== commState.openId) commState.editId = null;
          renderPostList();
          if (commState.openId) loadComments(tid);
          return;
        }
        var cDelBtn = e.target.closest ? e.target.closest("[data-comment-del]") : null;
        if (cDelBtn) {
          var cid = cDelBtn.getAttribute("data-comment-del");
          var cpid = cDelBtn.getAttribute("data-post-id");
          var mineComment = loadLocalComments().some(function (c) { return c.id === cid; });
          var cleanupComment = function () {
            saveLocalComments(loadLocalComments().filter(function (c) { return c.id !== cid; }));
            var ctMap = loadCommentTokens();
            if (ctMap[cid]) { delete ctMap[cid]; storeSet("teafai.commenttokens.v1", ctMap); }
            if (commState.comments[cpid])
              commState.comments[cpid] = commState.comments[cpid].filter(function (c) { return c.id !== cid; });
            if (commState.commentCounts && commState.commentCounts[cpid] > 0)
              commState.commentCounts[cpid]--;
            renderPostList();
            toast(t("comm.deleted"));
          };
          var failComment = function () { toast(t("comm.deleteFail")); };
          if (window.navigator && window.navigator.onLine === false) {
            cleanupComment();
            toast(t("comm.deleteLocalOnly"));
            return;
          }
          var CS = window.TeaFaiSupabase;
          if (isOwnerDevice() && !mineComment && CS && typeof CS.adminDeleteComment === "function") {
            var ccode = ownerCodeStored();
            if (!ccode) {
              ccode = (window.prompt(t("comm.adminCodeAsk")) || "").trim();
              if (ccode) {
                try { window.localStorage.setItem("teafai.owner.v1", JSON.stringify({ code: ccode })); } catch (err) {}
              }
            }
            if (!ccode) { failComment(); return; }
            CS.adminDeleteComment(cid, ccode).then(function (ok) {
              if (ok) cleanupComment(); else failComment();
            }).catch(failComment);
            return;
          }
          if (mineComment && CS && typeof CS.deleteOwnComment === "function" &&
              typeof CS.registerCommentOwner === "function") {
            var ownCToken = commentToken(cid, true);
            CS.registerCommentOwner(cid, ownCToken).then(function (registered) {
              if (!registered) return false;
              return CS.deleteOwnComment(cid, ownCToken);
            }).then(function (ok) {
              if (ok) cleanupComment(); else failComment();
            }).catch(failComment);
            return;
          }
          failComment();
          return;
        }
        var repBtn = e.target.closest ? e.target.closest("[data-report]") : null;
        if (repBtn) {
          openReport(repBtn.getAttribute("data-id"), repBtn);
          return;
        }
        var reactBtn = e.target.closest ? e.target.closest("[data-react]") : null;
        if (reactBtn) {
          var id = reactBtn.getAttribute("data-id");
          var kind = reactBtn.getAttribute("data-react");
          var map = loadReactions();
          if (!map[id]) map[id] = {};
          if (kind === "like") map[id].like = !map[id].like;
          else map[id].help = !map[id].help;
          saveReactions(map);
          var on = !!map[id][kind];
          if (commState.reactionCounts) {
            if (!commState.reactionCounts[id]) commState.reactionCounts[id] = { like: 0, help: 0 };
            commState.reactionCounts[id][kind] = Math.max(
              0, commState.reactionCounts[id][kind] + (on ? 1 : -1));
          }
          renderPostList();
          var RS = supaReady("setReaction");
          if (RS) {
            RS.setReaction(id, kind, commDeviceId(), on).then(function (res) {
              if (res && res.ok && res.data) {
                if (!commState.reactionCounts) commState.reactionCounts = {};
                commState.reactionCounts[id] = {
                  like: Number(res.data.like || 0), help: Number(res.data.help || 0)
                };
                if (currentView === "community") renderPostList();
              }
            }).catch(function () {});
          }
          return;
        }
        var editBtn = e.target.closest ? e.target.closest("[data-post-edit]") : null;
        if (editBtn) {
          commState.editId = editBtn.getAttribute("data-post-edit");
          commState.openId = commState.editId;
          renderPostList();
          var editBody = list.querySelector("[data-edit-body]");
          if (editBody) editBody.focus();
          return;
        }
        var editCancelBtn = e.target.closest ? e.target.closest("[data-edit-cancel]") : null;
        if (editCancelBtn) {
          commState.editId = null;
          renderPostList();
          return;
        }
        var delBtn = e.target.closest ? e.target.closest("[data-post-del]") : null;
        if (delBtn) {
          var pid = delBtn.getAttribute("data-post-del");
          var targetPost = postById(pid);
          var minePost = targetPost ? isMyPost(targetPost) : loadMyPostIds().indexOf(pid) >= 0;
          var cleanupPost = function () {
            savePosts(loadPosts().filter(function (p) { return p.id !== pid; }));
            saveLocalComments(loadLocalComments().filter(function (c) { return c.postId !== pid; }));
            forgetMyPostId(pid);
            var tokenMap = loadPostTokens();
            if (tokenMap[pid]) { delete tokenMap[pid]; storeSet("teafai.posttokens.v1", tokenMap); }
            if (commState.editId === pid) commState.editId = null;
            if (commState.openId === pid) commState.openId = null;
            hidePost(pid);
            var map2 = loadReactions();
            delete map2[pid];
            saveReactions(map2);
            remotePosts = remotePosts.filter(function (p) { return p.id !== pid; });
            renderPostList();
            toast(t("comm.deleted"));
          };
          var failPost = function () { toast(t("comm.deleteFail")); };
          if (window.navigator && window.navigator.onLine === false) {
            cleanupPost();
            toast(t("comm.deleteLocalOnly"));
            return;
          }
          var S = window.TeaFaiSupabase;
          var adminPath = isOwnerDevice() && (!minePost || (targetPost && isAdminPost(targetPost)));
          if (adminPath && S && typeof S.adminDeletePost === "function") {
            var code = ownerCodeStored();
            if (!code) {
              code = (window.prompt(t("comm.adminCodeAsk")) || "").trim();
              if (code) {
                try { window.localStorage.setItem("teafai.owner.v1", JSON.stringify({ code: code })); } catch (e) {}
              }
            }
            if (!code) { failPost(); return; }
            S.adminDeletePost(pid, code).then(function (ok) {
              if (ok) { cleanupPost(); return; }
              /* 서버 행이 이미 없는 로컬 전용 글이면 코드 확인만으로 정리합니다 */
              if (typeof S.checkAdminCode === "function") {
                return S.checkAdminCode(code).then(function (valid) {
                  if (valid) cleanupPost(); else failPost();
                });
              }
              failPost();
            }).catch(failPost);
            return;
          }
          if (minePost && S && typeof S.deleteOwnPost === "function" &&
              typeof S.registerPostOwner === "function") {
            var ownToken = postEditToken(pid, true);
            S.registerPostOwner(pid, ownToken).then(function (registered) {
              if (!registered) return false;
              return S.deleteOwnPost(pid, ownToken);
            }).then(function (ok) {
              if (ok) cleanupPost(); else failPost();
            }).catch(failPost);
            return;
          }
          failPost();
        }
      });
      list.addEventListener("submit", function (e) {
        var eform = e.target.closest ? e.target.closest("[data-edit-form]") : null;
        if (eform) {
          e.preventDefault();
          var epid = eform.getAttribute("data-edit-form");
          var epost = postById(epid);
          if (!epost || !canEditPost(epost)) return;
          var esubjEl = eform.querySelector("[data-edit-subject]");
          var ebodyEl = eform.querySelector("[data-edit-body]");
          var enewSubject = (esubjEl ? esubjEl.value : "").trim().slice(0, 60);
          var enewBody = (ebodyEl ? ebodyEl.value : "").trim().slice(0, 300);
          if (!enewBody || (epost.type === "notice" && !enewSubject)) {
            toast(t("comm.required"));
            return;
          }
          var updated = {};
          for (var ek in epost) updated[ek] = epost[ek];
          updated.teaName = enewSubject;
          updated.body = enewBody;
          var applyEdit = function () {
            var locals = loadPosts();
            var changedLocal = false;
            locals.forEach(function (p) {
              if (p.id === epid) { p.teaName = enewSubject; p.body = enewBody; changedLocal = true; }
            });
            if (changedLocal) savePosts(locals);
            remotePosts.forEach(function (p) {
              if (p.id === epid) { p.teaName = enewSubject; p.body = enewBody; }
            });
            commState.editId = null;
            renderPostList();
            toast(t("comm.edited"));
          };
          var ES = window.TeaFaiSupabase;
          var serverReady = ES && ES.isConfigured && ES.isConfigured();
          if (!serverReady) { applyEdit(); return; }
          var saveBtn = eform.querySelector('[type="submit"]');
          if (saveBtn) saveBtn.disabled = true;
          var editDone = function (ok) {
            if (ok) applyEdit();
            else {
              if (saveBtn) saveBtn.disabled = false;
              toast(t("comm.editFail"));
            }
          };
          if (isOwnerDevice() && isAdminPost(epost) && typeof ES.adminUpdatePost === "function") {
            var ecode = ownerCodeStored();
            if (!ecode) {
              ecode = (window.prompt(t("comm.adminCodeAsk")) || "").trim();
              if (ecode) {
                try { window.localStorage.setItem("teafai.owner.v1", JSON.stringify({ code: ecode })); } catch (err) {}
              }
            }
            if (!ecode) { editDone(false); return; }
            ES.adminUpdatePost(updated, ecode).then(editDone).catch(function () { editDone(false); });
          } else if (typeof ES.updateOwnPost === "function" && typeof ES.registerPostOwner === "function") {
            var etoken = postEditToken(epid, true);
            ES.registerPostOwner(epid, etoken).then(function (registered) {
              if (!registered) return false;
              return ES.updateOwnPost(updated, etoken);
            }).then(editDone).catch(function () { editDone(false); });
          } else {
            editDone(false);
          }
          return;
        }
        var cform = e.target.closest ? e.target.closest("[data-comment-form]") : null;
        if (!cform) return;
        e.preventDefault();
        var postId = cform.getAttribute("data-comment-form");
        var nickEl = cform.querySelector("[data-comment-nick]");
        var bodyEl = cform.querySelector("[data-comment-body]");
        var nick = effectiveNickname() || (nickEl ? nickEl.value.trim() : "");
        var body = bodyEl ? bodyEl.value.trim() : "";
        if (!nick || !body) {
          toast(t("comm.commentRequired"));
          return;
        }
        if (!isOwnerDevice() && !savedNickname()) {
          storeSet("teafai.nickname.v1", nick.slice(0, 20));
          applyNicknameLock();
        }
        var comment = {
          id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
          postId: postId,
          nickname: nick.slice(0, 20),
          body: body.slice(0, 300),
          lang: lang,
          createdAt: Date.now()
        };
        var locals = loadLocalComments();
        locals.push(comment);
        saveLocalComments(locals);
        if (commState.commentCounts)
          commState.commentCounts[postId] = (commState.commentCounts[postId] || 0) + 1;
        renderPostList();
        toast(t("comm.commentPosted"));
        var SS = supaReady("submitComment");
        if (SS) {
          var cToken = commentToken(comment.id, true);
          SS.submitComment(comment).then(function (res) {
            if (res && res.ok) {
              if (typeof SS.registerCommentOwner === "function")
                SS.registerCommentOwner(comment.id, cToken).catch(function () {});
              loadComments(postId);
            }
          }).catch(function () {});
        }
      });
    }
  }

  /* ============================================================
     8. 업체 입점 신청 — 월정액 플랜 + 로컬 저장/메일 전달
     ============================================================ */
  function planById(id) {
    var plans = (FEATURE.plans && FEATURE.plans.plans) || [];
    for (var i = 0; i < plans.length; i++) if (plans[i].id === id) return plans[i];
    return plans[0] || null;
  }

  function wonPlain(n) {
    return Number(n || 0).toLocaleString("en-US");
  }

  function renderApplyMeta() {
    var plans = (FEATURE.plans && FEATURE.plans.plans) || [];
    if (!applyState.plan && plans.length) applyState.plan = plans[0].id;

    var sub = $("#applyBarSub");
    if (sub && plans.length) sub.textContent = t("cafe.applySub", { price: wonPlain(plans[0].price) });

    var box = $("#applyPlans");
    if (box) {
      box.innerHTML = plans
        .map(function (plan) {
          var on = applyState.plan === plan.id;
          return (
            '<label class="plan-card' +
            (on ? " on" : "") +
            '"><input type="radio" name="applyPlan" value="' +
            esc(plan.id) +
            '"' +
            (on ? " checked" : "") +
            " />" +
            '<span class="plan-head"><b>' +
            esc(l10n(plan.name)) +
            "</b><em>" +
            esc(t("apply.planMonthly", { price: wonPlain(plan.price) })) +
            "</em></span>" +
            (l10n(plan.summary) ? '<span class="plan-sum">' + esc(l10n(plan.summary)) + "</span>" : "") +
            "<ul>" +
            (plan.features || [])
              .map(function (f) {
                return "<li>" + esc(l10n(f)) + "</li>";
              })
              .join("") +
            "</ul>" +
            (on ? '<span class="plan-on">' + esc(t("apply.selected")) + "</span>" : "") +
            "</label>"
          );
        })
        .join("");
      $$("input[name=applyPlan]", box).forEach(function (input) {
        input.addEventListener("change", function () {
          applyState.plan = input.value;
          renderApplyMeta();
        });
      });
    }

    var vat = $("#applyVatNote");
    if (vat) vat.textContent = FEATURE.plans ? l10n(FEATURE.plans.vatNote) : "";

    var steps = $("#applySteps");
    if (steps) {
      steps.innerHTML = ((FEATURE.plans && FEATURE.plans.steps) || [])
        .map(function (s) {
          return (
            '<li><span class="step-no">' +
            esc(s.no || "") +
            "</span><div><b>" +
            esc(l10n(s.title)) +
            "</b><p>" +
            esc(l10n(s.desc)) +
            "</p></div></li>"
          );
        })
        .join("");
    }

    var promo = $("#applyPromo");
    if (promo) {
      var p = FEATURE.plans && FEATURE.plans.promotion;
      var on = p && p.active && l10n(p.text);
      promo.hidden = !on;
      promo.textContent = on ? l10n(p.text) : "";
    }

    renderMyApps();

    var tagWrap = $("#applyTags");
    if (tagWrap) {
      tagWrap.innerHTML = "";
      TAG_KEYS.forEach(function (tag) {
        var on = applyState.tags.indexOf(tag) >= 0;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chip small";
        btn.setAttribute("aria-pressed", String(on));
        btn.textContent = t("tag." + tag);
        btn.addEventListener("click", function () {
          var at = applyState.tags.indexOf(tag);
          if (at >= 0) applyState.tags.splice(at, 1);
          else applyState.tags.push(tag);
          renderApplyMeta();
        });
        tagWrap.appendChild(btn);
      });
    }
  }

  function renderMyApps() {
    var box = $("#myApps");
    if (!box) return;
    var list = storeGet(APPS_KEY, []);
    if (!Array.isArray(list) || !list.length) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.hidden = false;
    box.innerHTML =
      '<b class="my-apps-title">' +
      esc(t("apply.myApps")) +
      "</b>" +
      list
        .slice(-3)
        .reverse()
        .map(function (a) {
          return (
            '<div class="my-app"><span class="ma-name">' +
            esc(a.shopName || "") +
            "</span><span class='ma-plan'>" +
            esc(a.planName || "") +
            "</span><span class='ma-date'>" +
            esc(a.createdAt ? L.fmtDateTime(lang, a.createdAt) : "") +
            "</span></div>"
          );
        })
        .join("");
  }

  function openApply(planId) {
    var modal = $("#applyModal");
    if (!modal) return;
    if (planId && planById(planId)) applyState.plan = planId;
    applyState.result = null;
    var result = $("#applyResult");
    if (result) {
      result.hidden = true;
      result.innerHTML = "";
    }
    renderApplyMeta();
    modal.hidden = false;
    syncModalOpen();
    var body = $("#applyBody");
    if (body) body.scrollTop = 0;
    var sheet = $(".sheet", modal);
    if (sheet) {
      sheet.setAttribute("tabindex", "-1");
      sheet.focus({ preventScroll: true });
    }
  }

  function closeApply() {
    var modal = $("#applyModal");
    if (!modal) return;
    modal.hidden = true;
    syncModalOpen();
  }

  function applyFormState() {
    var plan = planById(applyState.plan);
    return {
      planId: plan ? plan.id : "",
      planName: plan ? l10n(plan.name) : "",
      planPrice: plan ? plan.price : "",
      shopName: ($("#applyShopName") || {}).value || "",
      ownerName: ($("#applyOwner") || {}).value || "",
      region: ($("#applyRegion") || {}).value || "",
      address: ($("#applyAddress") || {}).value || "",
      menu: ($("#applyMenu") || {}).value || "",
      tags: applyState.tags.slice(),
      hours: ($("#applyHours") || {}).value || "",
      contact: ($("#applyContact") || {}).value || "",
      links: ($("#applyLinks") || {}).value || "",
      memo: ($("#applyMemo") || {}).value || "",
      bizCert: applyCert
        ? { name: applyCert.name, size: applyCert.size, type: applyCert.type }
        : null,
      bizCertData: applyCert ? applyCert.dataUrl : null
    };
  }

  function applySummaryText(app) {
    var L1 = [];
    L1.push("[" + t("apply.title") + "]");
    L1.push(
      t("apply.planLabel") +
        ": " +
        app.planName +
        " (" +
        t("apply.planMonthly", { price: wonPlain(app.planPrice) }) +
        ", " +
        l10n(FEATURE.plans && FEATURE.plans.vatNote) +
        ")"
    );
    L1.push(t("apply.shopName") + ": " + app.shopName);
    L1.push(t("apply.owner") + ": " + app.ownerName);
    L1.push(t("apply.region") + ": " + app.region);
    L1.push(t("apply.address") + ": " + app.address);
    L1.push(t("apply.menu") + ": " + app.menu);
    L1.push(t("apply.hours") + ": " + app.hours);
    L1.push(
      t("apply.tags") +
        ": " +
        app.tags
          .map(function (tag) {
            return t("tag." + tag);
          })
          .join(", ")
    );
    L1.push(t("apply.contact") + ": " + app.contact);
    if (app.bizCert) L1.push(t("apply.bizCert") + ": " + app.bizCert.name + (app.bizCertPath ? " · " + app.bizCertPath : ""));
    L1.push(t("apply.links") + ": " + app.links);
    L1.push(t("apply.memo") + ": " + app.memo);
    return L1.join("\n");
  }

  function copyText(text) {
    var done = function (ok) {
      toast(ok ? t("apply.copied") : t("apply.error"));
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(function () {
          done(true);
        })
        .catch(function () {
          fallbackCopy(text, done);
        });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(ta);
      done(ok);
    } catch (e) {
      done(false);
    }
  }

  function showApplyResult(app, mode) {
    var box = $("#applyResult");
    if (!box) return;
    var text = applySummaryText(app);
    applyState.result = { app: app, mode: mode, text: text };
    var mail = "mailto:" + ((FEATURE.plans && FEATURE.plans.contactEmail) || "teakipedia@gmail.com");
    mail += "?subject=" + encodeURIComponent("[" + t("apply.title") + "] " + app.shopName);
    mail += "&body=" + encodeURIComponent(text);
    box.hidden = false;
    box.innerHTML =
      '<div class="ar-head"><span class="ar-check"><svg width="16" height="16"><use href="#ic-check"/></svg></span><b>' +
      esc(t("apply.ok")) +
      "</b></div><p>" +
      esc(mode === "server" ? t("apply.serverOk") : t("apply.localOk")) +
      "</p><h4>" +
      esc(t("apply.summary")) +
      '</h4><pre class="ar-summary">' +
      esc(text) +
      '</pre><div class="ar-actions">' +
      '<button class="btn btn-dark" type="button" id="applyCopy">' +
      esc(t("apply.copy")) +
      "</button>" +
      '<a class="btn btn-outline" href="' +
      esc(mail) +
      '">' +
      esc(t("apply.mail")) +
      "</a>" +
      '<button class="btn btn-ghost" type="button" id="applyEdit">' +
      esc(t("apply.again")) +
      "</button></div>";
    var copyBtn = $("#applyCopy");
    if (copyBtn)
      copyBtn.addEventListener("click", function () {
        copyText(text);
      });
    var edit = $("#applyEdit");
    if (edit)
      edit.addEventListener("click", function () {
        box.hidden = true;
      });
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }


  /* 사업자등록증 첨부 — 이미지는 긴 변 1200px JPEG로 줄여 신청 기록에 보관합니다 */
  function handleCertFile(input) {
    var preview = $("#applyCertPreview");
    var file = input.files && input.files[0];
    if (!file) {
      applyCert = null;
      if (preview) {
        preview.hidden = true;
        preview.innerHTML = "";
      }
      return;
    }
    var isPdf =
      file.type === "application/pdf" || /\.pdf$/i.test(file.name || "");
    var isImg = (file.type || "").indexOf("image/") === 0;
    if (!isImg && !isPdf) {
      toast(t("apply.bizCertBad"));
      input.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast(t("apply.bizCertBig"));
      input.value = "";
      return;
    }
    var showPreview = function (dataUrl) {
      if (!preview) return;
      preview.innerHTML = "";
      if (dataUrl) {
        var img = document.createElement("img");
        img.src = dataUrl;
        img.alt = file.name;
        preview.appendChild(img);
      }
      var cap = document.createElement("span");
      cap.textContent =
        file.name + " · " + Math.max(1, Math.round(file.size / 1024)) + "KB";
      preview.appendChild(cap);
      preview.hidden = false;
    };
    if (isPdf) {
      applyCert = { name: file.name, size: file.size, type: "application/pdf", dataUrl: null };
      showPreview(null);
      return;
    }
    var url = URL.createObjectURL(file);
    var image = new Image();
    image.onload = function () {
      try {
        var scale = Math.min(1, 1200 / Math.max(image.width, image.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        var dataUrl = canvas.toDataURL("image/jpeg", 0.75);
        applyCert = { name: file.name, size: file.size, type: "image/jpeg", dataUrl: dataUrl };
        showPreview(dataUrl);
      } catch (e) {
        applyCert = { name: file.name, size: file.size, type: file.type, dataUrl: null };
        showPreview(null);
      }
      URL.revokeObjectURL(url);
    };
    image.onerror = function () {
      URL.revokeObjectURL(url);
      toast(t("apply.bizCertBad"));
      input.value = "";
    };
    image.src = url;
  }

  function bindApply() {
    $$("[data-apply-open]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openApply();
      });
    });
    $$("[data-apply-close]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        closeApply();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var modal = $("#applyModal");
        if (modal && !modal.hidden) closeApply();
      }
    });

    var certInput = $("#applyBizCert");
    if (certInput) {
      certInput.addEventListener("change", function () {
        handleCertFile(certInput);
      });
    }

    var form = $("#applyForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var app = applyFormState();
      if (
        !app.shopName.trim() ||
        !app.ownerName.trim() ||
        !app.contact.trim() ||
        app.contact.trim().length < 5 ||
        !app.address.trim()
      ) {
        toast(t("apply.error"));
        return;
      }
      app.shopName = app.shopName.trim().slice(0, 80);
      app.ownerName = app.ownerName.trim().slice(0, 40);
      app.address = app.address.trim().slice(0, 200);

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      var finishLocal = function () {
        var list = storeGet(APPS_KEY, []);
        if (!Array.isArray(list)) list = [];
        app.id = "a" + Date.now().toString(36);
        app.createdAt = Date.now();
        app.status = "pending";
        list.push(app);
        storeSet(APPS_KEY, list);
        renderMyApps();
        showApplyResult(app, "local");
        toast(t("apply.ok"));
        if (submitBtn) submitBtn.disabled = false;
      };

      var proceed = function () {
        if (window.TeaFaiSupabase && window.TeaFaiSupabase.isConfigured && window.TeaFaiSupabase.isConfigured()) {
          window.TeaFaiSupabase.submitApplication(app).then(function (res) {
            if (res && res.ok) {
              showApplyResult(app, "server");
              toast(t("apply.ok"));
              if (submitBtn) submitBtn.disabled = false;
            } else {
              finishLocal();
            }
          });
        } else {
          finishLocal();
        }
      };

      /* 사업자등록증이 첨부돼 있으면 먼저 Storage에 올리고 경로를 신청서에 남깁니다 */
      var certInputEl = $("#applyBizCert");
      var certFile =
        applyCert && certInputEl && certInputEl.files ? certInputEl.files[0] : null;
      if (
        certFile &&
        window.TeaFaiSupabase &&
        window.TeaFaiSupabase.uploadBizCert &&
        window.TeaFaiSupabase.isConfigured()
      ) {
        window.TeaFaiSupabase.uploadBizCert(certFile, applyCert.dataUrl).then(function (up) {
          if (up && up.ok) app.bizCertPath = up.path;
          else toast(t("apply.bizCertBad") + (certFile.name ? " (" + certFile.name + ")" : ""));
          proceed();
        });
      } else {
        proceed();
      }
    });
  }

  /* 검색·카테고리 블록 접기 (2026-12-24 CHOI) — 상태는 기기에 기억합니다 */
  var GUIDE_BAR_KEY = "teafai.guidebar.v1";
  function applyGuideBar(collapsed) {
    var sticky = $("#guideSticky");
    var btn = $("#guideCollapseBtn");
    if (!sticky || !btn) return;
    sticky.classList.toggle("collapsed", !!collapsed);
    btn.setAttribute("aria-expanded", String(!collapsed));
    var label = t(collapsed ? "guide.expandBar" : "guide.collapseBar");
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    var refreshBtn = $("#guideRefreshBtn");
    if (refreshBtn) {
      var refreshLabel = t("guide.refresh");
      refreshBtn.setAttribute("aria-label", refreshLabel);
      refreshBtn.setAttribute("title", refreshLabel);
    }
  }
  function initGuideBar() {
    var btn = $("#guideCollapseBtn");
    if (!btn) return;
    var refreshBtn = $("#guideRefreshBtn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", function () {
        refreshBtn.classList.add("spinning");
        /* 업데이트 버튼은 새 서비스워커를 먼저 받아 적용한 뒤 새로고침합니다.
           그냥 reload만 하면 옛 워커가 옛 화면을 계속 줄 수 있습니다. */
        if ("serviceWorker" in navigator) {
          var done = false;
          var go = function () { if (!done) { done = true; window.location.reload(); } };
          navigator.serviceWorker.addEventListener("controllerchange", go);
          navigator.serviceWorker.getRegistration().then(function (reg) {
            if (!reg) { go(); return; }
            return reg.update().then(function () {
              if (reg.waiting) reg.waiting.postMessage("skip-waiting");
              setTimeout(go, 1200);
            });
          }).catch(go);
          setTimeout(go, 3000);
        } else {
          window.location.reload();
        }
      });
    }
    applyGuideBar(storeGet(GUIDE_BAR_KEY, false) === true);
    btn.addEventListener("click", function () {
      var sticky = $("#guideSticky");
      var next = !(sticky && sticky.classList.contains("collapsed"));
      storeSet(GUIDE_BAR_KEY, next);
      applyGuideBar(next);
    });
  }

  function initGuideTabs() {
    initGuideBar();
    $$("[data-guide-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openGuideTab(btn.getAttribute("data-guide-tab"));
      });
    });
    var bagInput = $("#bagSearchInput");
    if (bagInput) {
      bagInput.addEventListener("input", function () {
        bagState.q = bagInput.value;
        renderBagList();
      });
    }
    var brandSel = $("#bagBrand");
    if (brandSel) {
      brandSel.addEventListener("change", function () {
        bagState.brand = brandSel.value;
        renderBagList();
      });
    }
    var tagSel = $("#bagTag");
    if (tagSel) {
      tagSel.addEventListener("change", function () {
        bagState.tag = tagSel.value;
        renderBagList();
      });
    }
    var cafeInput = $("#cafeSearchInput");
    if (cafeInput) {
      cafeInput.addEventListener("input", function () {
        cafeState.q = cafeInput.value;
        renderPartnerShops();
      });
    }
    loadSortPrefs();
    window.addEventListener("scroll", requestChipSpy, { passive: true });
    var leafSortSel = $("#leafSort");
    if (leafSortSel)
      leafSortSel.addEventListener("change", function () {
        guideState.sort = leafSortSel.value;
        saveSortPrefs();
        renderTeaList();
      });
    var bagSortSel = $("#bagSort");
    if (bagSortSel)
      bagSortSel.addEventListener("change", function () {
        bagState.sort = bagSortSel.value;
        saveSortPrefs();
        renderBagList();
      });
    openGuideTab(guideState.tab || "leaf", false);
  }

  function openGuideTab(tab, navigate) {
    guideState.tab = "leaf"; /* 차 백과는 잎차만 (티백은 파트너 제품용으로 추후 개편) */
    var leafPanel = $("#leafPanel");
    var bagPanel = $("#bagPanel");
    var leafFilters = $("#leafFilters");
    var bagFilters = $("#bagFilters");
    if (leafPanel) leafPanel.hidden = guideState.tab !== "leaf";
    if (bagPanel) bagPanel.hidden = guideState.tab !== "bag";
    if (leafFilters) leafFilters.hidden = guideState.tab !== "leaf";
    if (bagFilters) bagFilters.hidden = guideState.tab !== "bag";
    $$("[data-guide-tab]").forEach(function (btn) {
      var on = btn.getAttribute("data-guide-tab") === guideState.tab;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    if (guideState.tab === "bag") renderBagList();
    else renderTeaList();
    if (navigate !== false && currentView !== "guide") go("guide");
  }

  /* ============================================================
     스토어 · 파트너 회원 — features.js 로 넘깁니다
     ============================================================ */
  function renderStore() {
    if (window.TeaFaiExtra) window.TeaFaiExtra.renderStore();
  }
  function renderMemberPanel() {
    if (window.TeaFaiExtra) window.TeaFaiExtra.renderMemberPanel();
  }
  function openStoreFor(id) {
    if (window.TeaFaiExtra) window.TeaFaiExtra.openStoreFor(id);
  }

  /* features.js 가 쓰는 공용 함수 — app.js 안의 것을 그대로 넘겨 줍니다 */
  window.TeaFaiApp = {
    t: t,
    esc: esc,
    go: go,
    toast: toast,
    D: D,
    L: L,
    l10n: l10n,
    won: won,
    fmtDur: fmtDur,
    storeGet: storeGet,
    storeSet: storeSet,
    openTea: function (id, instant) {
      openTeaInGuide(id, instant);
    },
    bagBrandName: function (bag) {
      return bagBrandName(bag);
    },
    renderPartnerShops: function () {
      renderPartnerShops();
    },
    requestMissingTea: requestMissingTea,
    /* features.js 로드 뒤 회원 판정이 생기므로, 커뮤니티로 바로
       들어온 경우 잠금·글쓰기 바를 다시 그립니다. */
    renderCommunity: function () {
      renderPostForm();
      renderPostList();
    },
    /* features.js 로드·구독 복원 뒤 차 문화 잠금을 다시 판정합니다. */
    renderCulture: function () {
      if (currentView === "culture") {
        if (!memberLocked()) loadNewsData();
        renderCulture();
      }
    },
    partner: PARTNER,
    partnerRegion: function () {
      return cafeState.region;
    },
    feature: FEATURE,
    refreshSensory: refreshSensory,
    loadMarkCounts: loadMarkCounts,
    refreshCommunityCounts: loadCommCounts
  };
  try {
    Object.defineProperty(window.TeaFaiApp, "view", {
      get: function () {
        return currentView;
      }
    });
    Object.defineProperty(window.TeaFaiApp, "lang", {
      get: function () {
        return lang;
      }
    });
  } catch (e) {
    window.TeaFaiApp.lang = lang;
  }

  /* ============================================================
     언어 전환 · 시작
     ============================================================ */
  /* 언어만 바뀌고 진행상황은 그대로 — 입력값·선택·스크롤·열린 화면을
     다시 그리기 전에 담아 두었다가 그대로 되돌립니다. */
  function uiFieldKey(el, ix) {
    return [el.tagName, el.type || "", el.id || "", el.name || "",
      el.getAttribute("data-cmp-search") != null ? "cmp-search" : "", ix].join("|");
  }
  function snapshotUiState() {
    var snap = { fields: [], scrolls: [], details: [], focus: null,
      x: window.scrollX || 0, y: window.scrollY || 0 };
    var fields = document.querySelectorAll("input, textarea, select");
    fields.forEach(function (el, ix) {
      if (el.type === "file" || el.type === "password") return;
      snap.fields.push({ key: uiFieldKey(el, ix), id: el.id || "",
        value: el.value, checked: !!el.checked });
      if (document.activeElement === el) {
        snap.focus = { key: uiFieldKey(el, ix), id: el.id || "",
          start: el.selectionStart, end: el.selectionEnd };
      }
    });
    var seen = {};
    document.querySelectorAll("*").forEach(function (el) {
      if (!el.scrollTop && !el.scrollLeft) return;
      var base = el.id ? "#" + el.id : el.tagName + "." + String(el.className || "");
      seen[base] = (seen[base] || 0) + 1;
      snap.scrolls.push({ key: base + "|" + seen[base], top: el.scrollTop, left: el.scrollLeft });
    });
    document.querySelectorAll("details").forEach(function (el, ix) {
      snap.details.push({ id: el.id || "", ix: ix, open: !!el.open });
    });
    var cmp = $("#compareModal");
    snap.compareOpen = !!(cmp && !cmp.hidden);
    return snap;
  }
  function restoreUiState(snap) {
    if (!snap) return;
    var fields = document.querySelectorAll("input, textarea, select");
    var byKey = {}, byId = {};
    fields.forEach(function (el, ix) {
      byKey[uiFieldKey(el, ix)] = el;
      if (el.id) byId[el.id] = el;
    });
    snap.fields.forEach(function (f) {
      var el = (f.id && byId[f.id]) || byKey[f.key];
      if (!el || el.type === "file" || el.type === "password") return;
      if (el.type === "checkbox" || el.type === "radio") el.checked = f.checked;
      else if (el.value !== f.value) el.value = f.value;
    });
    var details = document.querySelectorAll("details");
    snap.details.forEach(function (d) {
      var el = (d.id && document.getElementById(d.id)) || details[d.ix];
      if (el) el.open = d.open;
    });
    var seen = {}, scrollByKey = {};
    document.querySelectorAll("*").forEach(function (el) {
      var base = el.id ? "#" + el.id : el.tagName + "." + String(el.className || "");
      seen[base] = (seen[base] || 0) + 1;
      scrollByKey[base + "|" + seen[base]] = el;
    });
    snap.scrolls.forEach(function (sc) {
      var el = scrollByKey[sc.key];
      if (el) { el.scrollTop = sc.top; el.scrollLeft = sc.left; }
    });
    try { window.scrollTo(snap.x, snap.y); } catch (e) {}
    if (snap.focus) {
      var fel = (snap.focus.id && byId[snap.focus.id]) || byKey[snap.focus.key];
      if (fel) {
        try { fel.focus({ preventScroll: true }); } catch (e) { fel.focus(); }
        try {
          if (snap.focus.start != null) fel.setSelectionRange(snap.focus.start, snap.focus.end);
        } catch (e) {}
      }
    }
  }

  function rerender() {
    var snap = snapshotUiState();
    renderGroupChips();
    renderTeaChips();
    renderSteepRow();
    renderBrewInfo();
    renderMute();
    renderTimerText();
    renderLatte(false);
    renderFilterChips();
    renderTeaList();
    renderNoteSelect();
    renderNotes();
    renderHomeShops();
    renderDoneExtra();
    renderBagFilters();
    renderBagList();
    renderRegionChips();
    renderPartnerShops();
    renderMemberPanel();
    renderStore();
    applyViewMode();
    renderCommFilters();
    renderPostForm();
    renderPostList();
    renderReportSheet();
    renderApplyMeta();
    renderBagMode();
    renderCommRecordsEntry();
    /* 2026-12-27 CHOI: 어느 화면에서 언어를 바꿔도 보고 있는 페이지 내용이
       곧바로 새 언어로 바뀌어야 합니다. 차 문화(뉴스·행사 캘린더·상식 카드·
       용어사전·열린 글), 내 기록, 스마트렌즈가 재렌더 목록에서 빠져 있어
       옛 언어가 남던 것을 채웁니다. 열린 글·용어 검색어·뉴스 펼침 상태는
       상태 변수에 있어 그대로 유지됩니다. */
    if (currentView === "culture") renderCulture();
    if (currentView === "records") renderRecords();
    if (window.TeaFaiExtra && window.TeaFaiExtra.renderLens) window.TeaFaiExtra.renderLens();
    if (currentView === "partner" && window.TeaFaiExtra && window.TeaFaiExtra.renderPartnerMap)
      window.TeaFaiExtra.renderPartnerMap();
    applyGuideBar(storeGet(GUIDE_BAR_KEY, false) === true);
    if (currentView === "quiz") renderQuiz();
    if (currentView === "exam" && examState.list.length && examLang !== lang) {
      /* 시험 문제는 출제 시점 언어로 만들어져 있어, 언어를 바꾸면 결과 화면은
         결과만 다시 그리고 진행 중인 시험은 새 언어로 다시 출제합니다.
         언어팩 도착 뒤 rerender가 한 번 더 불려도 examLang이 같아 중복 재출제하지 않습니다. */
      var examBody = $("#examBody");
      if (examBody && examBody.querySelector(".exam-result")) {
        examLang = lang;
        renderExamResult();
      } else {
        startExam();
      }
    }
    /* 비교 화면이 열려 있었으면 고른 차·계열·검색어를 그대로 두고 언어만 바꿉니다 */
    if (snap.compareOpen && compareState.baseId) renderCompare();
    document.title = titleFor(currentView);
    syncHeaderHeight();
    fitTabbarLabels();
    restoreUiState(snap);
  }

  function closeLangPicker() {
    var p = $("#langPicker");
    if (p) p.hidden = true;
    syncModalOpen();
  }

  function pickLang(code) {
    setLang(code);
    closeLangPicker();
  }

  /* ---------- 화면 모드 (라이트 · 다크 · 기기 설정) ---------- */
  var THEME_KEY = "teafai.theme.v1";
  var THEME_MODES = [
    { id: "light", icon: "ic-sun", key: "theme.light" },
    { id: "dark", icon: "ic-moon", key: "theme.dark" },
    { id: "system", icon: "ic-auto", key: "theme.system" }
  ];
  var themePref = storeGet(THEME_KEY, "light");
  if (themePref !== "dark" && themePref !== "system") themePref = "light";
  var themeMq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function themeResolved() {
    if (themePref === "dark") return "dark";
    if (themePref === "system" && themeMq && themeMq.matches) return "dark";
    return "light";
  }

  function applyTheme() {
    var resolved = themeResolved();
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-pref", themePref);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", resolved === "dark" ? "#161C17" : "#F7F3EB");
    renderThemeRows();
  }

  function renderThemeRows() {
    var list = $("#themePickerList");
    if (!list) return;
    list.innerHTML = "";
    THEME_MODES.forEach(function (mode) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lang-row";
      b.setAttribute("data-theme-mode", mode.id);
      b.setAttribute("aria-pressed", String(mode.id === themePref));
      var ic = document.createElement("span");
      ic.className = "theme-row-ic";
      ic.innerHTML = '<svg width="20" height="20" aria-hidden="true"><use href="#' + mode.icon + '" /></svg>';
      var span = document.createElement("span");
      span.textContent = t(mode.key);
      b.appendChild(ic);
      b.appendChild(span);
      if (mode.id === themePref) {
        var check = document.createElement("span");
        check.className = "lang-row-check";
        check.textContent = "✓";
        check.setAttribute("aria-hidden", "true");
        b.appendChild(check);
      }
      b.addEventListener("click", function () {
        pickTheme(mode.id);
      });
      list.appendChild(b);
    });
  }

  function closeThemePicker() {
    var p = $("#themePicker");
    if (p) p.hidden = true;
    syncModalOpen();
  }

  function pickTheme(next) {
    themePref = next;
    storeSet(THEME_KEY, next);
    applyTheme();
    closeThemePicker();
  }

  /* ---------- 글자 크기 5단계 (보통 · 크게 · 아주 크게 · 더 크게 · 가장 크게) ---------- */
  var FONT_KEY = "teafai.font.v1";
  var FONT_MODES = [
    { id: "normal", key: "font.normal", scale: "1", glyph: 15 },
    { id: "large", key: "font.large", scale: "1.45", glyph: 19 },
    { id: "xlarge", key: "font.xlarge", scale: "1.9", glyph: 23 },
    { id: "xxlarge", key: "font.xxlarge", scale: "2.35", glyph: 27 },
    { id: "xxxlarge", key: "font.xxxlarge", scale: "2.8", glyph: 31 }
  ];
  var fontPref = storeGet(FONT_KEY, "normal");
  if (!FONT_MODES.some(function (m) { return m.id === fontPref; })) fontPref = "normal";

  function fontMode() {
    for (var i = 0; i < FONT_MODES.length; i++)
      if (FONT_MODES[i].id === fontPref) return FONT_MODES[i];
    return FONT_MODES[0];
  }

  function applyFont() {
    document.documentElement.setAttribute("data-font", fontPref);
    /* 확대는 CSS가 적용합니다(styles.css data-font 규칙). 본문은
       zoom으로, 위·아래 메뉴바는 글자 크기 배율로 함께 커집니다.
       body 전체 zoom은 고정 메뉴바를 흔들게 해 쓰지 않습니다. */
    if (document.body) document.body.style.zoom = "";
    renderFontRows();
  }

  function renderFontRows() {
    var list = $("#fontPickerList");
    if (!list) return;
    list.innerHTML = "";
    FONT_MODES.forEach(function (mode) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lang-row";
      b.setAttribute("data-font-mode", mode.id);
      b.setAttribute("aria-pressed", String(mode.id === fontPref));
      var ic = document.createElement("span");
      ic.className = "font-row-ic";
      ic.style.fontSize = mode.glyph + "px";
      ic.textContent = "A";
      ic.setAttribute("aria-hidden", "true");
      var span = document.createElement("span");
      span.textContent = t(mode.key);
      b.appendChild(ic);
      b.appendChild(span);
      if (mode.id === fontPref) {
        var check = document.createElement("span");
        check.className = "lang-row-check";
        check.textContent = "✓";
        check.setAttribute("aria-hidden", "true");
        b.appendChild(check);
      }
      b.addEventListener("click", function () {
        pickFont(mode.id);
      });
      list.appendChild(b);
    });
  }

  function closeFontPicker() {
    var p = $("#fontPicker");
    if (p) p.hidden = true;
    syncModalOpen();
  }

  function pickFont(next) {
    fontPref = next;
    storeSet(FONT_KEY, next);
    applyFont();
    syncHeaderHeight();
    closeFontPicker();
  }

  /* 폰용 언어 선택 화면과 헤더 언어 버튼의 현재 언어 표시를 맞춥니다 */
  function syncLangUI() {
    L.mountPicker($("#langPickerList"), lang, pickLang);
    renderThemeRows();
    renderFontRows();
    /* 상단 언어 버튼은 글자 대신 현재 언어의 국기만 보여 줍니다.
       언어명은 접근성 라벨과 title 에 남깁니다. */
    var flagImg = $("#langOpenFlag");
    if (flagImg && L.flagSrc) flagImg.src = L.flagSrc(lang);
    var langBtn = $("#langOpen");
    if (langBtn) {
      var langName = (L.FULL_LABEL && L.FULL_LABEL[lang]) || L.LABEL[lang] || lang;
      langBtn.setAttribute("aria-label", t("a11y.lang") + ": " + langName);
      langBtn.title = langName;
    }
  }

  /* 아랍어·히브리어는 오른쪽에서 왼쪽으로 읽습니다.
     i18n 의 setDocumentLang 은 아랍어만 잡으므로 여기서 두 언어를 모두 맞춥니다. */
  function applyDir() {
    try {
      document.documentElement.dir = lang === "ar" || lang === "he" ? "rtl" : "ltr";
      document.documentElement.lang = lang;
    } catch (e) {}
  }

  function setLang(next) {
    var picked = L.normalize(next);
    if (!picked || picked === lang) return;
    lang = picked;
    L.save(lang);
    L.applyStatic(lang);
    L.setDocumentLang(lang);
    applyDir();
    D.use(lang);
    L.mountSwitcher($("#langSwitch"), lang, setLang);
    syncLangUI();
    rerender();
    /* 방문 통계 하단 문구도 새 언어로 다시 채웁니다 */
    try { if (window.TeaFaiSupabase) { if (window.TeaFaiSupabase.fillVisitStats) window.TeaFaiSupabase.fillVisitStats(); if (window.TeaFaiSupabase.fillReferrerStats) window.TeaFaiSupabase.fillReferrerStats(); } } catch (e) {}
    applyGuideBar(storeGet(GUIDE_BAR_KEY, false) === true);
    syncHeaderHeight();
    /* 추가 언어팩이 필요한 언어면 받아온 뒤 번역으로 다시 그립니다 */
    loadPackAndRefresh(lang);
  }

  function init() {
    L.applyStatic(lang);
    L.setDocumentLang(lang);
    applyDir();
    D.use(lang);
    L.mountSwitcher($("#langSwitch"), lang, setLang);
    syncLangUI();
    /* 저장된 언어가 추가 언어팩을 쓰면 받아서 다시 그립니다 */
    loadPackAndRefresh(lang);

    var langOpenBtn = $("#langOpen");
    if (langOpenBtn)
      langOpenBtn.addEventListener("click", function () {
        var p = $("#langPicker");
        if (p) p.hidden = false;
        syncModalOpen();
      });
    var langBackBtn = $("#langPickerBack");
    if (langBackBtn) langBackBtn.addEventListener("click", closeLangPicker);

    applyTheme();
    var themeOpenBtn = $("#themeOpen");
    if (themeOpenBtn)
      themeOpenBtn.addEventListener("click", function () {
        var p = $("#themePicker");
        if (p) p.hidden = false;
        syncModalOpen();
      });
    var themeBackBtn = $("#themePickerBack");
    if (themeBackBtn) themeBackBtn.addEventListener("click", closeThemePicker);

    applyFont();
    var fontOpenBtn = $("#fontOpen");
    if (fontOpenBtn)
      fontOpenBtn.addEventListener("click", function () {
        var p = $("#fontPicker");
        if (p) p.hidden = false;
        syncModalOpen();
      });
    var fontBackBtn = $("#fontPickerBack");
    if (fontBackBtn) fontBackBtn.addEventListener("click", closeFontPicker);
    if (themeMq && themeMq.addEventListener)
      themeMq.addEventListener("change", function () {
        if (themePref === "system") applyTheme();
      });

    var lastTea = storeGet(LAST_TEA_KEY, null);
    var startId = lastTea && D.byId(lastTea).id === lastTea ? lastTea : D.teas[0].id;
    timer.teaId = startId;
    timer.groupId = D.byId(startId).group;
    timerPick.group = timer.groupId;
    renderGroupChips();
    renderTeaChips();
    renderSteepRow();
    renderBrewInfo();
    renderMute();
    resetTimer();
    bindTimer();

    renderFilterChips();
    var input = $("#searchInput");
    if (input) {
      input.addEventListener("input", function () {
        guideState.focus = null;
        guideState.q = input.value;
        if (guideState.q) ensureReadingForGuide();
        renderTeaList();
      });
    }
    renderTeaList();
    bindViewToggle();
    applyViewMode();

    renderNoteSelect();
    renderNotes();
    renderCommFilters();
    initGuideTabs();
    bindCommunity();
    bindReportSheet();
    bindApply();
    bindQuiz();
    var recordsBackBtn = $("#recordsBack");
    if (recordsBackBtn)
      recordsBackBtn.addEventListener("click", function () {
        go("community");
      });
    var noteFormEl = $("#noteForm");
    if (noteFormEl) noteFormEl.addEventListener("submit", submitNote);
    bindNoteCustom();
    loadPartnerData();
    loadFeatureData();
    /* 뉴스(data/news.json 약 417KB)는 차 상식 화면에서만 쓰므로
       첫 진입 때 받지 않고 그 화면에 처음 들어갈 때 받습니다 */
    if (window.TeaFaiExtra) window.TeaFaiExtra.init();

    document.title = titleFor(currentView);
    syncHeaderHeight();
    fitTabbarLabels();
    if (document.fonts && document.fonts.ready)
      document.fonts.ready.then(function () { fitTabbarLabels(); });
    /* 주소창 접힘 같은 높이만 바뀌는 resize에서는 헤더 높이를
       다시 재지 않습니다. 폭이 바뀔 때(회전·창 크기)만 다시 잽니다. */
    var lastWinW = window.innerWidth;
    window.addEventListener("resize", function () {
      if (Math.abs(window.innerWidth - lastWinW) <= 1) return;
      lastWinW = window.innerWidth;
      syncHeaderHeight();
      fitTabbarLabels();
    });

    function routeHash(h) {
      if (h === "quiz") {
        openQuiz();
        return true;
      }
      if (h.indexOf("tea/") === 0) {
        var teaId = h.slice("tea/".length);
        if (teaId && D.byId(teaId)) {
          openTeaInGuide(teaId, true);
          return true;
        }
        return false;
      }
      if (h.indexOf("notice/") === 0) {
        var noticeId = decodeURIComponent(h.slice("notice/".length));
        commState.filter = "notice";
        commState.teaId = null;
        if (noticeId) commState.openId = noticeId;
        go("community");
        renderCommFilters();
        renderPostList();
        return true;
      }
      if (h.indexOf("partner/") === 0) {
        pendingShopSlug = h.slice("partner/".length) || null;
        go("partner");
        renderPartnerShops();
        return true;
      }
      if (VIEWS.indexOf(h) >= 0) {
        go(h);
        return true;
      }
      return false;
    }
    var hash = (location.hash || "").replace("#", "");
    if (!routeHash(hash)) go("guide");
    window.addEventListener("hashchange", function () {
      routeHash((location.hash || "").replace("#", ""));
    });

    hideSplash();
    if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
      /* 서비스워커가 교체돼도 스스로 새로고침하지 않습니다.
         새 버전은 다음 진입 때 자연스럽게 적용됩니다. */
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js?v=2206", { updateViaCache: "none" }).then(function (reg) {
          if (reg && reg.update) reg.update().catch(function () {});
        }).catch(function () {});
      });
    }
  }

  /* 로딩 화면: 최소 0.25초만 브랜드를 보여 주고, 준비가 끝나면 부드럽게 걷습니다 */
  function hideSplash() {
    var el = document.getElementById("splash");
    if (!el) return;
    var elapsed = Date.now() - (window.__splashT0 || 0);
    var wait = Math.max(0, 250 - elapsed);
    setTimeout(function () {
      if (!el.parentNode) return;
      el.classList.add("splash-hide");
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 500);
    }, wait);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
