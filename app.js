/* ============================================================
   티키피디아(Teakipedia) — 화면 로직
   · 오늘의 차 / 우림 타이머 / 차 백과 / 시음 노트
   ============================================================ */
(function () {
  "use strict";

  var D = window.TEAFaiData;
  var L = window.TEAFaiI18N;

  var NOTES_KEY = "teafai.notes.v1";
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
    hi: "data_hi.js",
    th: "data_th.js",
    vi: "data_vi.js",
    ar: "data_ar.js",
    ind: "data_id.js",
    tur: "data_tur.js",
    es: "data_es.js",
    fr: "data_fr.js",
    ms: "data_ms.js",
    ru: "data_ru.js",
    de: "data_de.js",
    ja: "data_ja.js"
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

  function loadPackAndRefresh(code) {
    ensureLangPack(code, function () {
      if (lang !== code) return;
      /* 팩이 없던 시점에 만들어진 언어별 화면 캐시를 버리고 다시 짓습니다 */
      if (D.dropCache) D.dropCache(code);
      D.use(lang);
      rerender();
      renderBanners();
    });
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

  function starsMark(n) {
    var out = "";
    for (var i = 1; i <= 5; i++) out += i <= n ? "★" : "☆";
    return out;
  }

  /* ---------------- 화면 전환 ---------------- */
  /* 차 백과가 1번 탭이자 기본 첫 화면입니다. */
  var currentView = "guide";
  var VIEWS = ["guide", "culture", "timer", "store", "partner", "community", "quiz", "exam"];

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

  /* 찻잎 정렬은 지금 고른 언어의 차 이름 기준입니다
     (한국어는 가나다순, 영어는 A–Z, 중국어·일본어는 그 언어의 차자 순). */
  var NAME_LOCALE = {
    ko: "ko",
    en: "en",
    "zh-CN": "zh-Hans-CN",
    "zh-TW": "zh-Hant-TW",
    ja: "ja",
    yue: "zh-Hant-HK"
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

  function sortedTeas(groupId) {
    var list = D.teasOf(groupId).slice();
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

  function titleFor(view) {
    return t("title." + view);
  }

  function go(view) {
    if (VIEWS.indexOf(view) < 0) return;
    currentView = view;
    $$(".view").forEach(function (sec) {
      sec.classList.toggle("active", sec.id === "view-" + view);
    });
    $$(".tab").forEach(function (tab) {
      /* 취향 테스트는 차 백과에서 열리므로 백과 탭을 켜 둡니다 */
      var on = tab.getAttribute("data-view") === (view === "quiz" ? "guide" : view === "exam" ? "guide" : view);
      tab.classList.toggle("active", on);
      if (on) tab.setAttribute("aria-current", "page");
      else tab.removeAttribute("aria-current");
    });
    document.title = titleFor(view);
    window.scrollTo(0, 0);
    if (view === "partner") {
      renderMemberPanel();
      renderPartnerShops();
    }
    if (view === "community") renderPostList();
    if (view === "store") renderStore();
    if (view === "culture") renderCulture();
    if (view === "guide") {
      renderTeaList();
      renderBagList();
    }
  }

  $$(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      go(tab.getAttribute("data-view"));
    });
  });


  /* ============================================================
     차 문화 — 나라별 다례 · 다구 입문 · 차 상식 (culture.js)
     ============================================================ */
  var cultureOpenId = null;

  function cultureField(obj) {
    if (!obj) return "";
    if (obj[lang]) return obj[lang];
    if (lang === "yue" && obj["zh-TW"]) return obj["zh-TW"];
    return obj.ko || obj.en || "";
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
      '<h2 class="culture-cat">' + esc(t("news.title")) + '</h2><div class="news-board">';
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

  function renderCulture() {
    var listEl = $("#cultureList");
    var detailEl = $("#cultureDetail");
    if (!listEl || !detailEl) return;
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
      markCultureRead(art.id);
      var body =
        art.body && (art.body[lang] || (lang === "yue" ? art.body["zh-TW"] : null) || art.body.ko) || [];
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
        '<p class="culture-summary">' +
        esc(cultureField(art.summary)) +
        "</p>";
      var photos = art.photos || {};
      body.forEach(function (sec, idx) {
        html += '<div class="culture-sec"><h3>' + esc(sec.h || "") + "</h3>";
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
          html += "<p>" + esc(p || "") + "</p>";
        });
        html += "</div>";
      });
      var courseIdx = COURSE_IDS.indexOf(art.id);
      if (courseIdx >= 0) {
        html +=
          '<div class="course-nav"><span class="course-pos">' +
          esc(t("course.title")) +
          " · " +
          esc(t("course.step", { n: courseIdx + 1 })) +
          '</span><div class="course-nav-btns">';
        if (courseIdx > 0)
          html +=
            '<button type="button" class="chip small" data-course="' +
            esc(COURSE_IDS[courseIdx - 1]) +
            '">' +
            esc(t("course.prev")) +
            "</button>";
        if (courseIdx < COURSE_IDS.length - 1)
          html +=
            '<button type="button" class="chip small" data-course="' +
            esc(COURSE_IDS[courseIdx + 1]) +
            '">' +
            esc(t("course.next")) +
            "</button>";
        html += "</div></div>";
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
      $$("[data-course]", detailEl).forEach(function (btn) {
        btn.addEventListener("click", function () {
          cultureOpenId = btn.getAttribute("data-course");
          renderCulture();
          window.scrollTo(0, 0);
        });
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
    var cats = [
      ["basics", t("culture.cat.basics")],
      ["ceremony", t("culture.cat.ceremony")],
      ["ware", t("culture.cat.ware")]
    ];
    var out = "";
    out += newsSectionHtml();
    out += '<div id="adSlotCulture" class="ad-slot" hidden></div>';
    out +=
      '<h2 class="culture-cat">' +
      esc(t("gloss.title")) +
      '</h2><p class="course-sub">' +
      esc(t("gloss.lead")) +
      '</p><div class="course-list"><button type="button" class="course-item" id="glossEntry"><span class="course-num">' +
      glossTerms().length +
      '</span><span class="course-txt"><b>' +
      esc(t("gloss.open")) +
      "</b><span>" +
      esc(t("gloss.count", { n: glossTerms().length })) +
      "</span></span></button></div>";
    var readSet = cultureReadSet();
    var courseArts = COURSE_IDS.map(function (id) {
      return (
        arts.filter(function (x) {
          return x.id === id;
        })[0] || null
      );
    }).filter(function (x) {
      return !!x;
    });
    if (courseArts.length) {
      var readCount = courseArts.filter(function (x) {
        return readSet.indexOf(x.id) >= 0;
      }).length;
      out +=
        '<h2 class="culture-cat">' +
        esc(t("course.title")) +
        '</h2><p class="course-sub">' +
        esc(t("course.sub")) +
        " · " +
        esc(t("course.progress", { n: readCount, total: courseArts.length })) +
        '</p><div class="course-list">';
      courseArts.forEach(function (x, i) {
        var read = readSet.indexOf(x.id) >= 0;
        out +=
          '<button type="button" class="course-item" data-culture="' +
          esc(x.id) +
          '"><span class="course-num">' +
          (i + 1) +
          '</span><span class="course-txt"><b>' +
          esc(cultureField(x.title)) +
          "</b><span>" +
          esc(cultureField(x.summary)) +
          "</span></span>" +
          (read
            ? '<span class="course-badge">' + esc(t("course.read")) + "</span>"
            : "") +
          "</button>";
      });
      out += "</div>";
    }
    var merged = [];
    cats.forEach(function (pair) {
      arts
        .filter(function (x) {
          return x.cat === pair[0];
        })
        .forEach(function (x) {
          merged.push(x);
        });
    });
    if (merged.length) {
      var items = merged;
      out +=
        '<h2 class="culture-cat">' +
        esc(t("culture.cat.basics")) +
        '</h2><div class="culture-grid">';
      items.forEach(function (x) {
        out +=
          '<button type="button" class="culture-card" data-culture="' +
          esc(x.id) +
          '"><img class="culture-thumb" src="' +
          esc(x.img || "images/culture/" + x.id + ".jpg") +
          '" alt="" loading="lazy"><span class="culture-card-txt"><b>' +
          esc(cultureField(x.title)) +
          "</b><span>" +
          esc(cultureField(x.summary)) +
          "</span></span></button>";
      });
      out += "</div>";
    }
    listEl.innerHTML = out;
    renderBanners();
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
    return obj[lang] || (lang === "yue" ? obj["zh-TW"] : null) || obj.en || obj.ko || "";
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
      '<input type="search" id="glossSearch" placeholder="' +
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
     1. 차 백과 (기본 첫 화면) — 계열 필터 · 490종 이상 · 실물 사진 · 원산지
     ============================================================ */

  /* ============================================================
     입문 동선 · 기록 기반 추천 · 차 문화 입문 코스
     ============================================================ */
  var CULTURE_READ_KEY = "teafai.cultureRead.v1";
  var STARTER_IDS = [
    "green-longjing", "green-sencha", "green-sejak", "green-matcha",
    "white-silverneedle", "oolong-tieguanyin", "oolong-beauty",
    "black-darjeeling-first", "black-keemun", "blend-earlgrey"
  ];
  var COLLECTIONS = [
    { id: "starter", key: "begin.col.starter", ids: STARTER_IDS },
    { id: "morning", key: "begin.col.morning", trait: "t-morning" },
    { id: "nocaf", key: "begin.col.nocaf", trait: "c-none" },
    { id: "floral", key: "begin.col.floral", trait: "a-floral" }
  ];
  var COURSE_IDS = [
    "basics-six-types", "basics-temp-time", "basics-caffeine", "basics-storage",
    "ware-types", "culture-korea", "culture-china-gongfu"
  ];
  var beginnerState = { col: "starter" };

  function miniCardHtml(tea) {
    var src = tea.photo ? photoSrc(tea.photo) : "";
    return (
      '<button type="button" class="mini-card" data-minitea="' +
      esc(tea.id) +
      '">' +
      (src ? '<img src="' + esc(src) + '" alt="" loading="lazy">' : "") +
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

  function collectionTeas(col) {
    var list;
    if (col.ids) {
      list = col.ids
        .map(function (id) { return D.byId(id); })
        .filter(function (x) { return !!x; });
    } else {
      list = D.teas.filter(function (tea) { return hasTrait(tea.id, col.trait); });
    }
    return list.slice(0, 12);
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

  /* 차 백과 첫머리 — 처음이라면: 퀴즈 진입 + 상황별 큐레이션 */
  function renderBeginner() {
    var box = $("#beginnerBox");
    if (!box) return;
    var show =
      guideState.tab === "leaf" && !guideState.q.trim() && guideState.filter === "all";
    if (!show) {
      /* 필터·검색 중에도 퀴즈 버튼만은 항상 보이게 (2026-12-04 CHOI: 퀴즈가 안 보인다는 지적) */
      box.hidden = false;
      box.innerHTML =
        '<div class="begin-duo">' +
        '<button type="button" class="begin-quiz" id="beginQuiz"><span class="qs-spark" aria-hidden="true">✦</span><span class="qs-text"><b>' +
        esc(t("begin.quizCta")) +
        '</b></span><span class="qs-cta"><svg width="13" height="13"><use href="#ic-arrow" /></svg></span></button>' +
        '<button type="button" class="begin-quiz begin-exam" id="beginExam"><span class="qs-spark" aria-hidden="true">✎</span><span class="qs-text"><b>' +
        esc(t("begin.examCta")) +
        '</b></span><span class="qs-cta"><svg width="13" height="13"><use href="#ic-arrow" /></svg></span></button>' +
        "</div>";
      var qSolo = $("#beginQuiz", box);
      if (qSolo) qSolo.addEventListener("click", openQuiz);
      var qeSolo = $("#beginExam", box);
      if (qeSolo) qeSolo.addEventListener("click", openExam);
      return;
    }
    box.hidden = false;
    var col =
      COLLECTIONS.filter(function (c) { return c.id === beginnerState.col; })[0] ||
      COLLECTIONS[0];
    var teas = collectionTeas(col);
    var html =
      '<div class="begin-heads"><div class="begin-head"><h2>' +
      esc(t("begin.title")) +
      "</h2><p>" +
      esc(t("begin.sub")) +
      '</p></div><div class="begin-head"><h2>' +
      esc(t("begin.examTitle")) +
      "</h2><p>" +
      esc(t("begin.examSub")) +
      "</p></div></div>" +
      '<div class="begin-duo">' +
      '<button type="button" class="begin-quiz" id="beginQuiz"><span class="qs-spark" aria-hidden="true">✦</span><span class="qs-text"><b>' +
      esc(t("begin.quizCta")) +
      "</b></span>" +
      '<span class="qs-cta"><svg width="13" height="13"><use href="#ic-arrow" /></svg></span></button>' +
      '<button type="button" class="begin-quiz begin-exam" id="beginExam"><span class="qs-spark" aria-hidden="true">✎</span><span class="qs-text"><b>' +
      esc(t("begin.examCta")) +
      "</b></span>" +
      '<span class="qs-cta"><svg width="13" height="13"><use href="#ic-arrow" /></svg></span></button>' +
      "</div>" +
      '<div class="chip-row wrap begin-chips">';
    COLLECTIONS.forEach(function (c) {
      html +=
        '<button type="button" class="chip small" data-col="' +
        c.id +
        '" aria-pressed="' +
        String(c.id === col.id) +
        '">' +
        esc(t(c.key)) +
        "</button>";
    });
    html +=
      '</div><div class="mini-strip">' + teas.map(miniCardHtml).join("") + "</div>";
    box.innerHTML = html;
    var q = $("#beginQuiz", box);
    if (q) q.addEventListener("click", openQuiz);
    var qe = $("#beginExam", box);
    if (qe) qe.addEventListener("click", openExam);
    $$("[data-col]", box).forEach(function (btn) {
      btn.addEventListener("click", function () {
        beginnerState.col = btn.getAttribute("data-col");
        renderBeginner();
      });
    });
    bindMiniCards(box);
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
      var liked = notes.filter(function (n) {
        return n.teaId && (Number(n.rating) || 0) >= 4;
      });
      var base = liked.length ? liked : notes.filter(function (n) { return n.teaId; });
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

  /* 차 문화 입문 코스 — 읽은 글을 기기에 기억합니다 */
  function cultureReadSet() {
    var raw = storeGet(CULTURE_READ_KEY, []);
    return Array.isArray(raw) ? raw : [];
  }
  function markCultureRead(id) {
    if (!id) return;
    var set = cultureReadSet();
    if (set.indexOf(id) < 0) {
      set.push(id);
      storeSet(CULTURE_READ_KEY, set);
    }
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
    wakeLock: null,
    audio: null,
    /* 티백 제품을 골랐을 때만 채워집니다(제품별 온도·시간으로 우리기) */
    custom: null
  };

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

  function renderGroupChips() {
    var wrap = $("#groupChips");
    if (!wrap) return;
    wrap.innerHTML = "";
    orderedGroups().forEach(function (g) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
      btn.setAttribute("aria-pressed", String(g.id === timer.groupId));
      btn.innerHTML =
        '<span class="dot" style="background:' + g.accent + '"></span><span>' + esc(g.name) + "</span>";
      btn.addEventListener("click", function () {
        if (timer.groupId === g.id) return;
        var list = sortedTeas(g.id);
        if (list.length) setTimerTea(list[0].id, 1);
      });
      wrap.appendChild(btn);
    });
  }

  function renderTeaChips() {
    var wrap = $("#teaChips");
    if (!wrap) return;
    wrap.innerHTML = "";
    var list = sortedTeas(timer.groupId);
    list.forEach(function (tea) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
      btn.setAttribute("aria-pressed", String(tea.id === timer.teaId));
      btn.innerHTML =
        "<span>" +
        esc(tea.name) +
        "</span><span style='opacity:.55;font-size:11px'>" +
        esc(tea.temp) +
        "℃</span>";
      btn.addEventListener("click", function () {
        setTimerTea(tea.id, 1);
      });
      wrap.appendChild(btn);
    });
  }

  function renderSteepRow() {
    var wrap = $("#steepRow");
    if (!wrap) return;
    var view = timerView();
    wrap.innerHTML = "";
    if (view.isBag) {
      var one = document.createElement("button");
      one.type = "button";
      one.className = "steep-btn bag";
      one.setAttribute("aria-pressed", "true");
      one.innerHTML = "<b>" + esc(t("bag.tabBag")) + "</b><span>" + esc(fmtDur(baseSeconds())) + "</span>";
      one.addEventListener("click", function () {});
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

    var startBtn = $("#startBtn");
    if (timer.done) startBtn.textContent = timer.steep < maxSteep() ? t("btn.next") : t("btn.again");
    else if (timer.running) startBtn.textContent = t("btn.pause");
    else if (timer.remaining < timer.total) startBtn.textContent = t("btn.resume");
    else startBtn.textContent = t("btn.start");

    $("#adjustLabel").textContent =
      timer.adjust === 0
        ? t("adjust.zero")
        : timer.adjust > 0
        ? t("adjust.plus", { n: timer.adjust })
        : t("adjust.minus", { n: timer.adjust });
    $("#minus10").disabled = timer.total <= 10;
    $("#plus10").disabled = timer.total >= 1200;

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
    stopTick();
    timer.running = false;
    timer.done = false;
    if (!keepAdjust) timer.adjust = 0;
    timer.total = clamp(baseSeconds() + timer.adjust, 10, 1200);
    timer.remaining = timer.total;
    renderTimerText();
    renderDoneExtra();
  }

  function setTimerTea(id, steep) {
    var tea = D.byId(id);
    timer.custom = null;
    timer.teaId = tea.id;
    timer.groupId = tea.group;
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
    if (timer.done) {
      timer.done = false;
      if (timer.steep < maxSteep()) timer.steep += 1;
      timer.adjust = 0;
      renderSteepRow();
      renderBrewInfo();
      renderDoneExtra();
      timer.total = clamp(baseSeconds(), 10, 1200);
      timer.remaining = timer.total;
    }
    if (timer.remaining <= 0) timer.remaining = timer.total;
    timer.endAt = Date.now() + timer.remaining * 1000;
    timer.running = true;
    startTick();
    renderTimerText();
    unlockAudio();
    requestWakeLock();
  }

  function pauseTimer() {
    if (!timer.running) return;
    timer.remaining = Math.max(0, (timer.endAt - Date.now()) / 1000);
    timer.running = false;
    stopTick();
    releaseWakeLock();
    renderTimerText();
  }

  function finishTimer() {
    timer.remaining = 0;
    timer.running = false;
    timer.done = true;
    stopTick();
    releaseWakeLock();
    renderTimerText();
    playChime(true);
    if (navigator.vibrate) {
      try {
        navigator.vibrate([90, 70, 90]);
      } catch (e) {}
    }
    toast(t("toast.done", { name: timerView().name, n: timer.steep }));
    renderDoneExtra();
  }

  function adjustTimer(delta) {
    var proposed = clamp(timer.total + delta, 10, 1200);
    var applied = proposed - timer.total;
    if (!applied) return;
    timer.total = proposed;
    timer.adjust += applied;
    if (timer.remaining + applied < 1) timer.remaining = 1;
    else timer.remaining += applied;
    if (timer.running) timer.endAt += applied * 1000;
    if (timer.done) {
      timer.done = false;
      timer.remaining = timer.total;
    }
    renderTimerText();
  }

  /* ---- Web Audio: 은은한 종소리 ---- */
  function unlockAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!timer.audio) timer.audio = new AC();
      if (timer.audio.state === "suspended") timer.audio.resume();
    } catch (e) {}
  }

  function playChime(long) {
    if (timer.muted) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!timer.audio) timer.audio = new AC();
      var ctx = timer.audio;
      if (ctx.state === "suspended") ctx.resume();
      var now = ctx.currentTime + 0.03;

      /* 리미터는 최대 출력 바로 아래에서만 잡습니다. 세게 걸면 커진 소리가
         다시 눌려 버립니다 (2026-12-10: 소리 3배 추가 상향에 맞춰 천장을 올림) */
      var out = ctx.createDynamicsCompressor();
      out.threshold.value = -0.5;
      out.knee.value = 3;
      out.ratio.value = 20;
      out.attack.value = 0.002;
      out.release.value = 0.18;
      out.connect(ctx.destination);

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
        playPhrase(now, 16);
        playPhrase(now + 16 * STEP + 0.4, 16);
      } else {
        playPhrase(now, 8);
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
    $("#muteToggle").addEventListener("click", function () {
      timer.muted = !timer.muted;
      storeSet(MUTE_KEY, timer.muted);
      renderMute();
      if (!timer.muted) playChime();
    });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && timer.running) tick();
    });
  }

  /* ============================================================
     3. 차 백과
     ============================================================ */
  var guideState = { q: "", filter: "all", open: null, sort: "name" };

  /* ---------- 보기 방식: 1열 리스트 ↔ 2열 그리드 ---------- */
  var VIEW_KEY = "teafai.viewmode.v1";
  var viewPref = storeGet(VIEW_KEY, null);
  if (viewPref === "grid") viewPref = "grid3";
  if (viewPref !== "grid2" && viewPref !== "grid3") viewPref = null;

  function narrowScreen() {
    if (window.matchMedia) return window.matchMedia("(max-width: 899px)").matches;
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
  }

  /* 상단 고정 영역이 브랜드 헤더 바로 아래에 붙도록 헤더 높이를 재서
     CSS 변수(--guide-top)에 넣습니다. 헤더는 폰에서 두 줄이라
     글꼴·언어에 따라 높이가 달라집니다. */
  function syncHeaderHeight() {
    var header = $(".app-header");
    if (!header || typeof header.getBoundingClientRect !== "function") return;
    /* 글자 크기 확대(body zoom) 상태에서는 실측 높이에 확대 배율이 이미
       포함돼 있습니다. 그 값을 그대로 CSS 변수에 넣으면 sticky top 과
       본문 여백이 한 번 더 확대돼 헤더 아래에 빈 띠가 생기므로,
       배율로 나눈 원래 높이로 되돌려 넣습니다. */
    var zoom = 1;
    if (document.body && document.body.style) {
      var z = parseFloat(document.body.style.zoom);
      if (z && z > 0) zoom = z;
    }
    var h = Math.round(header.getBoundingClientRect().height / zoom);
    if (!h || h <= 0) return;
    var root = document.documentElement;
    if (root && root.style && typeof root.style.setProperty === "function") {
      root.style.setProperty("--guide-top", h + "px");
      root.style.setProperty("--header-live", h + "px");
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
      var mq = window.matchMedia("(max-width: 899px)");
      var onChange = function () {
        if (!viewPref) applyViewMode();
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* 계열 버튼: 전체 → 녹차·우롱차·홍차·흑차(보이차)·백차·황차 → 화차·대용차·허브차·과일차
     가로 스크롤 없이 한눈에 보이도록 CSS(.chip-row.wrap)에서 줄바꿈합니다. */
  function renderFilterChips() {
    var wrap = $("#filterChips");
    if (!wrap) return;
    renderSortSelects();
    var items = [{ id: "all", name: t("guide.all"), count: D.teas.length }].concat(
      orderedGroups().map(function (g) {
        return { id: g.id, name: g.name, count: D.teasOf(g.id).length };
      })
    );
    wrap.innerHTML = "";
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
      btn.setAttribute("aria-pressed", String(guideState.filter === item.id));
      btn.setAttribute("data-filter-chip", item.id);
      btn.textContent = item.name + " (" + item.count + ")";
      btn.addEventListener("click", function () {
        guideState.filter = item.id;
        renderFilterChips();
        renderTeaList();
      });
      wrap.appendChild(btn);
    });
  }

  /* 원산지 국가 이름 — 검색창에 나라 이름만 넣어도 그 나라 차가 나오게 합니다.
     나라마다 흔히 쓰는 다른 표기(영문·한글 약칭)도 함께 넣습니다. */
  var ORIGIN_ALIAS = {
    kr: "대한민국 코리아 Korea Republic of Korea",
    cn: "중국 China",
    tw: "대만 타이완 Taiwan",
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
    fr: "프랑스 France"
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
    return c[lang] || c["zh-TW"] || c.en || c.ko || "";
  }

  function photoSrc(photo) {
    return "images/teas/" + photo.f;
  }

  /* 상세 안의 실물 사진 — 찍은 사람과 라이선스를 정확히 적습니다(CC BY-SA 등) */
  function teaPhotoHtml(item) {
    var p = item.photo;
    if (!p) return "";
    var tag = p.m === "exact" ? t("photo.exact") : t("photo.family");
    var artist = p.cr || (p.pg ? p.pg.split("/")[2] : "—");
    var lic = p.lu
      ? '<a href="' + esc(p.lu) + '" target="_blank" rel="noopener">' + esc(p.lic || "") + "</a>"
      : esc(p.lic || "");
    var licBit = lic ? " \u00b7 " + lic : "";
    var src = p.pg
      ? ' · <a href="' + esc(p.pg) + '" target="_blank" rel="noopener">' + esc(t("photo.source")) + "</a>"
      : "";
    return (
      '<figure class="tea-photo">' +
      '<img src="' +
      esc(photoSrc(p)) +
      '" alt="' +
      esc(item.name) +
      '" loading="lazy" width="560" height="560" onerror="this.style.display=\'none\'" />' +
      '<figcaption><span class="ph-tag">' +
      esc(tag) +
      "</span>" +
      esc(artist) +
      licBit +
      src +
      "</figcaption></figure>"
    );
  }

  /* 품종별 읽을거리 — reading.js 의 한국어 본문. 다른 언어 본문이 준비될 때까지
     한국어 화면에서만 보여 줍니다(없는 차는 기존 섹션만 나옵니다).
     별도 카드로 띄우지 않고 원래 상세 섹션 흐름에 같은 폼으로 섞어 넣으며,
     기존 필드(이름과 유래·향미 노트)와 겹치는 내용은 한곳으로 합칩니다. */
  function readingFor(item) {
    if (lang !== "ko" || item.kind === "group") return null;
    var all = typeof window !== "undefined" ? window.TEAFaiReading : null;
    return (all && all[item.id]) || null;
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

  /* 기존 짧은 필드를 읽을거리 본문에 합칩니다. 내용이 이미 본문에 녹아 있으면
     (겹침이 크면) 버리고, 새로운 정보면 앞(prepend)이나 뒤에 한 문장으로 붙입니다. */
  function mergeInto(body, extra, prepend) {
    if (!extra) return body || "";
    if (!body) return extra;
    if (textOverlap(extra, body) >= 0.35) return body;
    var e = /[.!?。]$/.test(extra.trim()) ? extra.trim() : extra.trim() + ".";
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

  function cardHtml(item) {
    var open = guideState.open === item.id;
    var isGroup = item.kind === "group";
    var native = D.nativeOf(item, lang);
    var nativeLine = [];
    var enName = item.sub || "";
    var nameLow = (item.name || "").toLowerCase();
    if (enName && enName.toLowerCase() !== nameLow) nativeLine.push(esc(enName));
    if (native && native.toLowerCase() !== nameLow && native.toLowerCase() !== enName.toLowerCase()) nativeLine.push(esc(native));

    var facts = [
      [t("fact.temp"), item.tempRange],
      [t("fact.leaf"), item.leaf + " / " + item.water],
      [t("fact.first"), fmtDur(item.steeps[0]) + (!isGroup && item.rounds ? " · " + item.rounds : "")]
    ];
    if (!isGroup && item.caffeine) {
      var cf2 = item.caffeine;
      facts.push([t("caf.label"), cf2[0] === "none" ? t("caf.none") : t("caf." + cf2[0]) + " " + cf2[1] + "~" + cf2[2] + "mg"]);
    }

    var details = [];
    if (isGroup) {
      details.push([t("detail.process"), item.process]);
      details.push(["", (item.varieties || []).map(function (v) {
        return '<span class="tag">' + esc(v) + "</span>";
      }).join("")]);
      if (item.flavor) details.push([t("detail.flavor"), item.flavor]);
      if (item.pairing) details.push([t("detail.pairing"), item.pairing]);
      if (item.keep) details.push([t("detail.keep"), item.keep]);
      if (item.brewTip) details.push([t("detail.brew"), item.brewTip]);
    } else {
      /* CHOI가 정한 순서로 묶어 보여 줍니다:
         산지·떼루아 → 역사와 문화·이야기(이름과 유래 흡수) →
         제다 핵심·우리기 포인트 → 향미와 감각(향미 노트 흡수) →
         성분과 화학·카페인 → 음식 페어링 → 보관·구매.
         읽을거리가 없는 차와 다른 언어 화면에서는 기존 필드만으로
         같은 순서·합침이 적용됩니다. */
      var rd = readingFor(item);

      var originPart = item.origin;
      if (originPart && rd && rd.terroir && textOverlap(originPart, rd.terroir) >= 0.7) originPart = "";
      var originTerroir = joinParts([originPart, rd && rd.terroir]);
      if (originTerroir) details.push([t("detail.originTerroir"), originTerroir]);

      var historyStory = joinParts([rd && rd.history, item.story, rd && rd.story]);
      if (historyStory) details.push([t("detail.historyStory"), historyStory]);

      var processBrew = joinParts([item.process, item.brewTip]);
      if (processBrew) details.push([t("detail.processBrew"), processBrew]);

      var sensory = rd && rd.sensory ? mergeInto(rd.sensory, item.flavor, true) : item.flavor;
      if (sensory) details.push([t("detail.sensory"), sensory]);

      var caffeineText = "";
      if (item.caffeine) {
        var cf = item.caffeine;
        caffeineText = t("caf.label") + ": " + t("caf." + cf[0]) +
          (cf[0] === "none" ? " · 0mg" : " · " + t("caf.range", { min: cf[1], max: cf[2] }));
      }
      var chemistryCaffeine = joinParts([rd && rd.chemistry, caffeineText]);
      if (chemistryCaffeine) details.push([t("detail.chemistryCaffeine"), chemistryCaffeine]);

      if (item.pairing) details.push([t("detail.pairing"), item.pairing]);
      if (item.keep) details.push([t("detail.keep"), item.keep]);
    }

    var detailHtml = details
      .map(function (d) {
        if (!d[1]) return "";
        if (!d[0]) return '<div class="detail"><div class="tags">' + d[1] + "</div></div>";
        return '<div class="detail"><h4>' + esc(d[0]) + "</h4><p>" + esc(d[1]) + "</p></div>";
      })
      .join("");

    /* 계열 카드는 사진이 없으니 한자 배지를, 품종 카드는 실제 찻잎 사진을 씁니다 */
    var lead = isGroup
      ? '<span class="tea-glyph" style="background:' + item.accentSoft + ";color:" + item.accent + '">' + esc(item.hanja) + "</span>"
      : item.photo
        ? '<span class="tea-thumb"><img src="' + esc(photoSrc(item.photo)) + '" alt="" loading="lazy" width="54" height="54" /></span>'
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
      '<span class="tea-caret"><svg width="17" height="17"><use href="#ic-caret"/></svg></span>' +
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
          return '<div class="tea-fact"><span>' + esc(f[0]) + "</span><b>" + esc(f[1]) + "</b></div>";
        })
        .join("") +
      "</div>" +
      "</button>" +
      '<div class="tea-more"><div><div class="tea-more-inner">' +
      (isGroup ? "" : teaPhotoHtml(item)) +
      detailHtml +
      (isGroup ? "" : teaShopBlockHtml(item.id) + buyBlockHtml(item)) +
      (isGroup
        ? ""
        : '<button class="btn btn-outline btn-block" type="button" data-store-tea="' +
          item.id +
          '"><svg width="15" height="15" style="vertical-align:-2px;margin-right:5px"><use href="#ic-store"/></svg>' +
          esc(t("store.forTea")) +
          "</button>") +
      (isGroup
        ? ""
        : '<button class="btn btn-outline btn-block" type="button" data-tea-reviews="' +
          item.id +
          '">' +
          esc(t("detail.reviews")) +
          "</button>") +
      '<button class="btn btn-dark btn-block" type="button" data-timer="' +
      item.id +
      '">' +
      esc(t("guide.toTimer")) +
      "</button>" +
      "</div></div></div>" +
      "</article>"
    );
  }

  function renderTeaList() {
    var list = $("#teaList");
    if (!list) return;
    renderBeginner();
    var q = guideState.q.trim().toLowerCase();
    var out = [];

    orderedGroups().forEach(function (g) {
      if (guideState.filter !== "all" && guideState.filter !== g.id) return;
      var cards = sortedTeas(g.id).filter(function (item) {
        if (!q) return true;
        return haystack(item).indexOf(q) >= 0;
      });
      if (guideState.sort === "popular" && cards.length > 1) {
        cards = cards.slice().sort(function (a, b) {
          return popularRank(POPULAR_TEA_RANK, a.id) - popularRank(POPULAR_TEA_RANK, b.id);
        });
      }
      if (!cards.length) return;
      if (guideState.filter === "all") {
        out.push(
          '<div class="group-head" data-group-head="' + g.id + '"><h2>' +
            esc(g.name) +
            "</h2></div>"
        );
      }
      cards.forEach(function (item) {
        out.push(cardHtml(item));
      });
      if (guideState.filter === "all" && !q) {
        var gad = { green: "adSlotGuide", oolong: "adSlotGuide2", black: "adSlotGuide3", dark: "adSlotGuide4", white: "adSlotGuide5", yellow: "adSlotGuide6", fruit: "adSlotGuide8" }[g.id];
        if (gad) out.push('<div id="' + gad + '" class="ad-slot" hidden></div>');
      }
    });

    if (!out.length) {
      list.innerHTML =
        '<div class="empty">' +
        t("guide.empty", { q: esc(guideState.q) }) +
        "</div>";
      return;
    }
    list.innerHTML = out.join("");
    renderBanners();

    $$("[data-toggle]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-toggle");
        var card = list.querySelector('[data-tea="' + id + '"]');
        var wasOpen = card && card.classList.contains("open");
        $$(".tea-card.open", list).forEach(function (c) {
          c.classList.remove("open");
          var b = c.querySelector("[data-toggle]");
          if (b) b.setAttribute("aria-expanded", "false");
        });
        if (wasOpen) {
          guideState.open = null;
          return;
        }
        guideState.open = id;
        card.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        window.setTimeout(function () {
          card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 160);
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
    /* 이 차의 시음 리뷰 → 커뮤니티에서 그 차 리뷰만 모아 보여 줍니다 */
    $$("[data-tea-reviews]", list).forEach(function (btn) {
      btn.addEventListener("click", function () {
        openTeaReviews(btn.getAttribute("data-tea-reviews"));
      });
    });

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

  /* 백과의 해당 카드를 펼쳐 보여 줍니다 (퀴즈 결과 연결) */
  function openTeaInGuide(id) {
    guideState.q = "";
    guideState.filter = "all";
    guideState.open = id;
    var input = $("#searchInput");
    if (input) input.value = "";
    renderFilterChips();
    openGuideTab("leaf");
    window.setTimeout(function () {
      var card = $('#teaList [data-tea="' + id + '"]');
      if (card) card.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 200);
  }

  /* ============================================================
     4. 시음 노트
     ============================================================ */
  var noteState = { rating: 0 };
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

  function loadNotes() {
    var raw = storeGet(NOTES_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(function (n) {
        if (!n || !n.id) return false;
        return !!(n.customTea && String(n.customTea).trim()) || !!D.byId(n.teaId);
      })
      .sort(function (a, b) {
        return b.createdAt - a.createdAt;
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

  function renderStarRow() {
    var row = $("#starRow");
    if (!row) return;
    row.innerHTML = "";
    for (var i = 1; i <= 5; i++) {
      (function (v) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "star" + (v <= noteState.rating ? " on" : "");
        b.textContent = "★";
        b.setAttribute("aria-label", t("a11y.star", { n: v }));
        b.setAttribute("aria-pressed", String(v <= noteState.rating));
        b.addEventListener("click", function () {
          noteState.rating = v;
          renderStarRow();
        });
        row.appendChild(b);
      })(i);
    }
    var label = document.createElement("span");
    label.className = "stars-num";
    label.textContent = noteState.rating ? noteState.rating + ".0" : t("notes.starNone");
    row.appendChild(label);
  }

  function renderNotes() {
    if (!$("#noteList")) return; /* 시음 노트 화면이 없으면(커뮤니티 시음 리뷰로 대체됨) 건너뜁니다 */
    var notes = loadNotes();
    var list = $("#noteList");
    var count = notes.length;
    $("#statCount").innerHTML = count + "<small>" + esc(t("unit.cup")) + "</small>";
    $("#noteCountLabel").textContent = t("count.cups", { n: count });

    if (count) {
      var sum = notes.reduce(function (acc, n) {
        return acc + (Number(n.rating) || 0);
      }, 0);
      $("#statAvg").innerHTML = (sum / count).toFixed(1) + "<small>" + esc(t("unit.point")) + "</small>";
    } else {
      $("#statAvg").textContent = "—";
    }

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
          '<span class="note-stars">' +
          starsMark(Number(n.rating)) +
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
    if (!noteState.rating) {
      toast(t("toast.ratingNeeded"));
      return;
    }
    var notes = loadNotes();
    var now = Date.now();
    notes.push({
      id: "n" + now + Math.random().toString(36).slice(2, 6),
      teaId: isCustomTea(teaId) ? null : teaId,
      customTea: customName || null,
      name: name,
      rating: noteState.rating,
      note: text,
      createdAt: now,
      dateLabel: L.fmtDateTime(lang, now)
    });
    saveNotes(notes);
    $("#noteName").value = "";
    $("#noteText").value = "";
    noteState.rating = 0;
    renderStarRow();
    renderNotes();
    toast(t("toast.saved"));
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

  /* ───────── 차 지식 퀴즈 (문제집) — 10개 카테고리 순서대로 한 문제씩, 모두 이용 가능 ───────── */
  var examState = { list: [], idx: 0, score: 0, picked: -1 };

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

  /* 2026-12-11 CHOI 재편성: 아래 10개 카테고리 순서대로 한 문제씩, 총 10문제 */
  var EXAM_CATS = ["exam.cat1", "exam.cat2", "exam.cat3", "exam.cat4", "exam.cat5",
    "exam.cat6", "exam.cat7", "exam.cat8", "exam.cat9", "exam.cat10"];

  /* 데이터로 만들 수 없는 카테고리(떼루아·이름의 유래·입문 코스·차 상식)는 고정 문제은행에서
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
        stem: { ko: "안길백차가 백차가 아니라 녹차인 까닭과 이름의 배경은?",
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
        explain: { ko: "안길백차는 온도 민감형 백화 품종으로 만드는 녹차입니다. 이름의 '백'은 잎 색에서 왔습니다.",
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
          { ko: "차씨를 볶아 잎과 함께 우리는 방식",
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
      }
    ],
    cat9: [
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
      }
    ],
    cat10: [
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
      }
    ]
  };

  function examBankQ(catKey) {
    var bank = EXAM_BANK[catKey] || [];
    if (!bank.length) return null;
    var item = bank[Math.floor(Math.random() * bank.length)];
    var correct = glossField(item.choices[item.answer]);
    var made = examChoices(correct, item.choices.filter(function (c, ix) { return ix !== item.answer; })
      .map(function (c) { return glossField(c); }));
    return { stem: glossField(item.stem), choices: made.choices, answer: made.answer, explain: glossField(item.explain) };
  }

  function buildExam() {
    var teas = D.teas.slice();
    var qs = [];
    var used = {};
    function freshTea() {
      var pool = teas.filter(function (x) { return !used[x.id]; });
      if (!pool.length) return null;
      var tea = pool[Math.floor(Math.random() * pool.length)];
      used[tea.id] = 1;
      return tea;
    }
    /* 2026-12-11 CHOI: 품종명을 가리지 않습니다. 대신 출제 방향을 바꿔
       품종명·용어명을 문제에 제시하고 속성·설명을 고르게 하며, 설명 안에
       그 차/용어 이름이 들어간 항목은 가리지 않고 출제 후보에서 제외합니다. */
    function examFragments(names) {
      var frags = [];
      (names || []).forEach(function (nm) {
        if (!nm) return;
        var clean = String(nm).replace(/[\s()·・\-_/]/g, "");
        if (clean.length >= 2 || (clean.length === 1 && /[가-힣一-鿿ぁ-んァ-ヶ]/.test(clean))) frags.push(clean);
        if (/[가-힣一-鿿ぁ-んァ-ヶ]/.test(clean) && clean.length >= 3) {
          for (var i = 0; i + 2 <= clean.length; i++) frags.push(clean.slice(i, i + 2));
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
    function fieldQ(catIx, stemKey, field) {
      var val = function (x) {
        if (x[field]) return x[field];
        if (field === "flavor") return x.oneLine || "";
        return "";
      };
      for (var attempt = 0; attempt < 80; attempt++) {
        var tea = freshTea();
        if (!tea) return;
        if (!val(tea)) continue;
        /* 정답 설명에 품종명이 들어가면 가리지 않고 다른 차로 바꿉니다 */
        if (examMentionsName(val(tea), teaNames(tea))) continue;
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
        }).slice(0, 40);
        var picked = examSample(cands, Math.min(14, cands.length));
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
        qs.push({ cat: EXAM_CATS[catIx], stem: t(stemKey, { name: tea.name }),
          choices: made.choices, answer: made.answer, explain: tea.oneLine });
        return;
      }
    }
    function bankQ(catIx, catKey) {
      var q = examBankQ(catKey);
      if (q) { q.cat = EXAM_CATS[catIx]; qs.push(q); }
    }
    /* ① 떼루아 — 산지가 아니라 토양·기후·고도·환경의 영향만 출제 */
    bankQ(0, "cat1");
    /* ② 역사와 문화 이야기 */
    fieldQ(1, "exam.qStory", "story");
    /* ③ 이름의 유래 */
    bankQ(2, "cat3");
    /* ④ 제다 핵심·우리기 포인트 — 제다 핵심과 우림 온도·시간을 번갈아.
       온도·시간 오답은 정답과 가까운 수치로 만듭니다. */
    if (Math.random() < 0.5) {
      fieldQ(3, "exam.qProcess", "process");
    } else {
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
            choices: made4.choices, answer: made4.answer, explain: tea4.oneLine });
        } else {
          fieldQ(3, "exam.qProcess", "process");
        }
      } else {
        fieldQ(3, "exam.qProcess", "process");
      }
    }
    /* ⑤ 향미와 감각 */
    fieldQ(4, "exam.qFlavor", "flavor");
    /* ⑥ 성분과 화학·카페인 — 오답은 정답과 가까운 수치 범위 */
    var tea6 = freshTea();
    if (tea6 && tea6.caffeine) {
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
      if (cVars.length >= 3) {
        var made6 = examChoices(myCaf, examSample(cVars, 3));
        qs.push({ cat: EXAM_CATS[5], stem: t("exam.qCaffeine", { name: tea6.name }),
          choices: made6.choices, answer: made6.answer, explain: tea6.oneLine });
      }
    }
    /* ⑦ 음식 페어링 */
    fieldQ(6, "exam.qPairing", "pairing");
    /* ⑧ 용어사전 상식 — 용어명을 제시하고 맞는 설명을 고르기.
       오답은 같은 분류 용어의 설명에서, 설명에 용어명이 들어간 항목은 제외합니다. */
    (function () {
      var allTerms = examShuffle(glossTerms());
      for (var ti = 0; ti < allTerms.length; ti++) {
        var term = allTerms[ti];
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
          cat: EXAM_CATS[7],
          stem: t("exam.qTermDef"),
          body: glossName(term) + (term.script ? " (" + term.script + ")" : ""),
          choices: made8.choices,
          answer: made8.answer,
          explain: glossName(term) + (term.script ? " (" + term.script + ")" : "")
        });
        return;
      }
    })();
    /* ⑨ 입문 코스 */
    bankQ(8, "cat9");
    /* ⑩ 차 상식 */
    bankQ(9, "cat10");
    return qs;
  }

  function openExam() {
    go("exam");
    startExam();
  }

  function startExam() {
    examState = { list: buildExam(), idx: 0, score: 0, picked: -1 };
    renderExamQ();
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
    if (native && native.toLowerCase() !== teaNameLow && native.toLowerCase() !== enName.toLowerCase()) nameParts.push(native);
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
      ? '<span class="qr-photo"><img src="' +
        esc(photoSrc(tea.photo)) +
        '" alt="" loading="lazy" width="46" height="46" /></span>'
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
        openTeaInGuide(btn.getAttribute("data-guide"));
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
        go("guide");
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
    renderHomeShops();
    renderTeaList();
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

  /* 취향 태그가 겹치는 수 — 퀴즈 결과가 있으면 그 차, 없으면 오늘의 차 기준 */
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

  function shopCardHtml(shop) {
    var st = shopStatus(shop);
    var stateText = st.key ? t("shop." + st.key, st.time ? { time: st.time } : null) : "";
    var stateCls = st.key === "open" ? " is-open" : "";
    var name = l10n(shop.name);
    var menu = (shop.menus || [])
      .filter(function (m) {
        return m.signature;
      })
      .slice(0, 2);
    var match = tasteMatch(shop);
    var phone = shop.phone || null;
    var secondBtn = phone
      ? '<a class="sc-btn" href="tel:' +
        esc(phone.tel) +
        '" aria-label="' +
        esc(l10n(shop.phoneNote) || t("shop.call")) +
        '"><svg width="14" height="14"><use href="#ic-sound"/></svg>' +
        esc(t("shop.call")) +
        "</a>"
      : '<a class="sc-btn" href="' +
        esc(shop.placeUrl || mapHref(shop)) +
        '" target="_blank" rel="noopener"><svg width="14" height="14"><use href="#ic-globe"/></svg>' +
        esc(t("shop.place")) +
        "</a>";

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

    var menuRows = (shop.menus || [])
      .map(function (m) {
        return (
          '<li><span>' +
          esc(l10n(m.name)) +
          "</span><b>" +
          esc(m.price == null ? t("shop.priceUnknown") : won(m.price)) +
          "</b></li>"
        );
      })
      .join("");

    var maps = shop.maps || {};
    var mapLinks = [
      ["naver", "NAVER"],
      ["kakao", "Kakao"],
      ["google", "Google"]
    ]
      .filter(function (m) {
        return maps[m[0]];
      })
      .map(function (m) {
        return (
          '<a class="sc-maplink" href="' +
          esc(maps[m[0]]) +
          '" target="_blank" rel="noopener">' +
          esc(m[1]) +
          "</a>"
        );
      })
      .join("");

    var shopPhotos = (shop.photos && shop.photos.length ? shop.photos : shop.photo ? [shop.photo] : []).slice(0, 3);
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
      '<span class="sc-region">' +
      esc(l10n(shop.region)) +
      " · " +
      esc(l10n(shop.near)) +
      "</span>" +
      '<p class="sc-desc">' +
      linkify(esc(l10n(shop.desc))) +
      "</p>" +
      '<div class="sc-signature">' +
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
      "</div>" +
      (match ? '<span class="sc-match">' + esc(t("shop.match", { n: match })) + "</span>" : "") +
      /* 고정 매장은 카드 앞면에 지도 핀 링크(네이버·카카오·구글)를 바로 보여 줍니다 */
      (shop.pinned && mapLinks ? '<div class="sc-maps sc-maps-top">' + mapLinks + "</div>" : "") +
      '<div class="sc-actions">' +
      '<a class="sc-btn primary" href="' +
      esc(mapHref(shop)) +
      '" target="_blank" rel="noopener" aria-label="' +
      esc(t("shop.mapAria", { name: name })) +
      '"><svg width="14" height="14"><use href="#ic-globe"/></svg>' +
      esc(t("shop.map")) +
      "</a>" +
      secondBtn +
      '<button class="sc-btn ghost" type="button" data-shop-more="' +
      esc(shop.slug) +
      '" aria-expanded="false">' +
      esc(t("shop.detail")) +
      "</button>" +
      "</div>" +
      '<div class="sc-more" data-more="' +
      esc(shop.slug) +
      '" hidden>' +
      "<h4>" +
      esc(t("shop.hours")) +
      "</h4><ul class=\"sc-hours\">" +
      hoursRows +
      "</ul>" +
      (shop.hoursNote ? '<p class="sc-note">' + esc(l10n(shop.hoursNote)) + "</p>" : "") +
      "<h4>" +
      esc(t("shop.menu")) +
      "</h4><ul class=\"sc-hours\">" +
      menuRows +
      "</ul>" +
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
      "<h4>" +
      esc(t("shop.address")) +
      "</h4><p class=\"sc-addr\">" +
      esc(l10n(shop.address)) +
      "<br />" +
      esc(l10n(shop.near)) +
      "</p>" +
      (mapLinks ? '<div class="sc-maps">' + mapLinks + "</div>" : "") +
      (phone ? '<p class="sc-note">' + esc(phone.display) + "</p>" : "") +
      "</div>" +
      "</article>"
    );
  }

  function bindShop(root) {
    $$("[data-shop-more]", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var slug = btn.getAttribute("data-shop-more");
        var panel = root.querySelector('[data-more="' + slug + '"]');
        if (!panel) return;
        var wasOpen = !panel.hidden;
        $$("[data-more]", root).forEach(function (p) {
          p.hidden = true;
        });
        $$("[data-shop-more]", root).forEach(function (b) {
          b.textContent = t("shop.detail");
          b.setAttribute("aria-expanded", "false");
        });
        if (!wasOpen) {
          panel.hidden = false;
          btn.textContent = t("shop.collapse");
          btn.setAttribute("aria-expanded", "true");
        }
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

  /* 이 차를 메뉴에 두는 파트너 티룸 */
  function shopsForTea(teaId) {
    return (PARTNER.shops || []).filter(function (shop) {
      return (shop.menus || []).some(function (m) {
        return m.teaId === teaId;
      });
    });
  }

  function teaShopBlockHtml(teaId) {
    /* 파트너 목록·지도는 로그인·결제 없이 누구나 봅니다(오픈 무료 기간) */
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
            '<a class="qrs-item" href="' +
            esc(mapHref(shop)) +
            '" target="_blank" rel="noopener"><b>' +
            esc(l10n(shop.name)) +
            "</b><span>" +
            esc(l10n(shop.region)) +
            " · " +
            esc(t("shop.map")) +
            "</span></a>"
          );
        })
        .join("") +
      "</div>"
    );
  }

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

  /* 추천 찻잎·다구 — 실제 제휴 링크가 오면 items 로, 그 전에는 둘러보기(검색) 링크 */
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
        return (b.priority || 0) - (a.priority || 0);
      })
      .forEach(function (it) {
        if (it.kind === "leaf" && !leaf) leaf = affItem(it);
        else if (it.kind === "teaware" && !teaware) teaware = affItem(it);
      });

    var koName = koNameOf(tea.id);
    (aff.browse || []).forEach(function (b) {
      if (b.kind !== "leaf" && b.kind !== "teaware") return;
      if (b.kind === "leaf" && leaf) return;
      if (b.kind === "teaware" && teaware) return;
      var query = String(b.query || "").replace("{koName}", koName);
      var entry = {
        kind: b.kind,
        url: String(b.url || "").replace("{q}", encodeURIComponent(query)),
        paid: !!b.paid,
        badge: l10n(b.badge),
        label: l10n(b.label),
        title: b.kind === "leaf" ? tea.name : l10n(b.title) || l10n(b.label),
        price_krw: null
      };
      if (b.kind === "leaf") leaf = entry;
      else teaware = entry;
    });

    var items = [leaf, teaware].filter(Boolean);
    if (!items.length && !aff.books) return null;
    return {
      items: items,
      book: (aff.books || [])[0] || null,
      disclosure: aff.disclosure
    };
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
  var commState = { filter: "all", type: "review", rating: 0, reportId: null, reportReason: "spam", reportFocus: null, teaId: null };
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

  function loadNewsData() {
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


  /* 광고 배너 (data/banners.json) — 유료 광고 슬롯입니다.
     배너가 없으면 슬롯이 숨겨진 채로 화면에 아무 변화가 없고,
     광고주가 생기면 banners.json 에 항목만 추가해 게시합니다 (앱 업데이트 불필요).
     항목: {id, img, url, alt:{ko,en,...}, placement:"store"|"guide", starts, ends, sponsor}
     starts/ends 는 YYYY-MM-DD, 비우면 상시 게시. 이미지는 원본 비율 그대로 표시합니다. */
  var BANNERS_KEY = "teafai.banners.v1";
  var BANNERS = null;
  var AD_LABEL = { ko: "광고", en: "Ad", "zh-CN": "广告", "zh-TW": "廣告", ja: "広告", yue: "廣告", hi: "विज्ञापन", th: "โฆษณา", vi: "Quảng cáo", ar: "إعلان", ind: "Iklan", tur: "Reklam", es: "Publicidad", fr: "Publicité", ms: "Iklan", ru: "Реклама" };

  var RECRUIT_TEXT = {
    ko: { title: "광고사 모집 중", sub: "이 자리에 광고를 게재할 수 있습니다", size: "배너 이미지 1200 × 628 px" },
    en: { title: "Advertisers Wanted", sub: "Your ad can be placed here", size: "Banner image 1200 × 628 px" },
    "zh-CN": { title: "广告商招募中", sub: "您的广告可以刊登在这里", size: "横幅图片 1200 × 628 像素" },
    "zh-TW": { title: "廣告商招募中", sub: "您的廣告可以刊登在這裡", size: "橫幅圖片 1200 × 628 像素" },
    ja: { title: "広告主募集中", sub: "このスペースに広告を掲載できます", size: "バナー画像 1200 × 628 px" },
    yue: { title: "廣告商招募中", sub: "您的廣告可以刊登喺呢度", size: "橫幅圖片 1200 × 628 像素" },
    hi: { title: "विज्ञापनदाता आमंत्रित हैं", sub: "आपका विज्ञापन यहाँ लगाया जा सकता है", size: "बैनर छवि 1200 × 628 px" },
    th: { title: "เปิดรับผู้ลงโฆษณา", sub: "โฆษณาของคุณสามารถแสดงที่นี่ได้", size: "ภาพแบนเนอร์ 1200 × 628 px" },
    vi: { title: "Đang tuyển nhà quảng cáo", sub: "Quảng cáo của bạn có thể xuất hiện tại đây", size: "Ảnh banner 1200 × 628 px" },
    ar: { title: "مطلوب معلنون", sub: "يمكن عرض إعلانك هنا", size: "صورة البانر 1200 × 628 بكسل" },
    ind: { title: "Dicari Pengiklan", sub: "Iklan Anda dapat ditampilkan di sini", size: "Gambar banner 1200 × 628 px" },
    tur: { title: "Reklamverenler Aranıyor", sub: "Reklamınız burada yayınlanabilir", size: "Banner görseli 1200 × 628 px" },
    es: { title: "Se buscan anunciantes", sub: "Su anuncio puede aparecer aquí", size: "Imagen del banner 1200 × 628 px" },
    fr: { title: "Annonceurs recherchés", sub: "Votre publicité peut apparaître ici", size: "Image de la bannière 1200 × 628 px" },
    ms: { title: "Pengiklan Diperlukan", sub: "Iklan anda boleh dipaparkan di sini", size: "Imej banner 1200 × 628 px" },
    ru: { title: "Приглашаем рекламодателей", sub: "Ваша реклама может быть размещена здесь", size: "Изображение баннера 1200 × 628 px" }
  };

  function loadBanners() {
    try {
      var raw = localStorage.getItem(BANNERS_KEY);
      if (raw) BANNERS = JSON.parse(raw);
    } catch (e) {}
    renderBanners();
    if (!("fetch" in window) || location.protocol === "file:") return;
    readJson("data/banners.json", BANNERS_KEY)
      .then(function (data) {
        if (data && data.banners) {
          BANNERS = data;
          renderBanners();
        }
      })
      .catch(function () {});
  }

  function activeBanners(place) {
    if (!BANNERS || !BANNERS.banners) return [];
    var today = new Date();
    var t = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
    return BANNERS.banners.filter(function (b) {
      if (!b || !b.img) return false;
      if ((b.placement || "store") !== place) return false;
      if (b.starts && t < b.starts) return false;
      if (b.ends && t > b.ends) return false;
      return true;
    });
  }

  function renderBanners() {
    [["#adSlotStore", "store"], ["#adSlotGuide", "guide"], ["#adSlotGuide2", "guide2"], ["#adSlotGuide3", "guide3"], ["#adSlotGuide4", "guide4"], ["#adSlotGuide5", "guide5"], ["#adSlotGuide6", "guide6"], ["#adSlotGuide8", "guide8"], ["#adSlotCulture", "culture"], ["#adSlotTimer", "timer"], ["#adSlotPartner", "partner"], ["#adSlotCommunity", "community"]].forEach(function (pair) {
      var slot = $(pair[0]);
      if (!slot) return;
      var list = activeBanners(pair[1]);
      if (!list.length) {
        slot.hidden = true;
        slot.innerHTML = "";
        return;
      }
      var label = AD_LABEL[lang] || AD_LABEL.en;
      slot.innerHTML = list
        .map(function (b) {
          if (b.txt) {
            var rt2 = RECRUIT_TEXT[lang] || RECRUIT_TEXT.en;
            return (
              '<div class="ad-banner ad-text"><div class="ad-text-in">' +
              '<div class="ad-text-title">' + esc(rt2.title) + "</div>" +
              '<div class="ad-text-sub">' + esc(rt2.sub) + "</div>" +
              '<div class="ad-text-brand">TEAKIPEDIA</div>' +
              '<div class="ad-text-size">' + esc(rt2.size) + "</div>" +
              '</div><span class="ad-badge">' + esc(label) + "</span></div>"
            );
          }
          var alt = b.alt ? b.alt[lang] || b.alt.ko || b.alt.en || "" : "";
          var inner =
            '<img src="' + esc(b.img) + '" alt="' + esc(alt) + '" loading="lazy" />' +
            '<span class="ad-badge">' + esc(label) + "</span>";
          return b.url
            ? '<a class="ad-banner" href="' + esc(b.url) + '" target="_blank" rel="noopener sponsored">' + inner + "</a>"
            : '<div class="ad-banner">' + inner + "</div>";
        })
        .join("");
      slot.hidden = false;
    });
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
      '<button class="btn btn-outline btn-block" type="button" data-bag-store="' +
      esc(bag.id) +
      '"><svg width="15" height="15" style="vertical-align:-2px;margin-right:5px"><use href="#ic-store"/></svg>' +
      esc(t("bag.buy")) +
      "</button>" +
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
    if (cafeState.region !== "all" && l10n(shop.region) !== cafeState.region) return false;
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
  function partnerRegions() {
    var out = [];
    (PARTNER.shops || []).forEach(function (shop) {
      var name = l10n(shop.region);
      if (name && out.indexOf(name) < 0) out.push(name);
    });
    return out;
  }

  function renderRegionChips() {
    var wrap = $("#regionChips");
    if (!wrap) return;
    var regions = partnerRegions();
    if (cafeState.region !== "all" && regions.indexOf(cafeState.region) < 0) cafeState.region = "all";
    wrap.innerHTML = "";
    [{ id: "all", name: t("cafe.regionAll") }]
      .concat(
        regions.map(function (name) {
          return { id: name, name: name };
        })
      )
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
    if (rc) rc.hidden = few;
    /* 딥링크(#partner/<slug>)로 들어오면 해당 매장 카드를 펼쳐 보여 줍니다 */
    if (!pendingShopSlug) return;
    var slug = pendingShopSlug;
    var card = document.querySelector('.shop-card[data-slug="' + slug + '"]');
    if (!card) return;
    pendingShopSlug = null;
    var main = $("#partnerMain");
    if (main && main.hidden && main.contains(card)) return;
    var btn = card.querySelector('[data-shop-more="' + slug + '"]');
    if (btn) btn.click();
    setTimeout(function () {
      card.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 60);
  }

  function renderPartnerShops() {
    var row = $("#partnerShops");
    var pinnedRow = $("#partnerPinned");
    var head = $("#partnerHead");
    var count = $("#partnerCount");
    var othersHead = $("#partnerOthersHead");
    var othersCount = $("#partnerOthersCount");
    if (!row) return;

    var pinned = pinnedShops();
    var rest = (PARTNER.shops || []).filter(function (shop) {
      return !shop.pinned;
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
      /* 아직 다른 입점 매장이 없으면 안내 문구로 다음 자리를 채웁니다 */
      row.innerHTML = '<div class="empty">' + esc(t(rest.length ? "cafe.empty" : "partner.othersEmpty")) + "</div>";
      partnerAfterRender();
      return;
    }
    row.innerHTML = others.map(shopCardHtml).join("");
    bindShop(row);
    partnerAfterRender();
  }

  function cafeCardHtml(cafe) {
    var open = cafeState.open === cafe.slug;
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
    var mapLinks = [
      ["naver", "NAVER"],
      ["kakao", "Kakao"],
      ["google", "Google"]
    ]
      .filter(function (m) {
        return links[m[0]];
      })
      .map(function (m) {
        return (
          '<a class="sc-maplink" href="' +
          esc(links[m[0]]) +
          '" target="_blank" rel="noopener">' +
          esc(m[1]) +
          "</a>"
        );
      })
      .join("");
    return (
      '<article class="cafe-card' +
      (open ? " open" : "") +
      '" data-cafe="' +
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
      '<button class="sc-btn ghost" type="button" data-cafe-more="' +
      esc(cafe.slug) +
      '" aria-expanded="' +
      open +
      '">' +
      esc(open ? t("cafe.collapse") : t("cafe.detail")) +
      "</button>" +
      "</div>" +
      '<div class="sc-more" data-cafe-panel="' +
      esc(cafe.slug) +
      '"' +
      (open ? "" : " hidden") +
      ">" +
      "<h4>" +
      esc(t("cafe.hours")) +
      "</h4><ul class=\"sc-hours\">" +
      hoursRows +
      "</ul>" +
      (cafe.hoursNote ? '<p class="sc-note">' + esc(l10n(cafe.hoursNote)) + "</p>" : "") +
      "<h4>" +
      esc(t("cafe.address")) +
      "</h4><p class=\"sc-addr\">" +
      esc(l10n(cafe.address)) +
      "</p>" +
      (mapLinks ? '<div class="sc-maps">' + mapLinks + "</div>" : "") +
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
  var SEED_POSTS = [
    {
      id: "seed-1",
      seed: true,
      type: "review",
      rating: 5,
      teaId: "blend-earlgrey",
      teaName: "얼그레이",
      nickname: "베르가못",
      yue: { teaName: "伯爵茶", nickname: "佛手柑", body: "96度沖3分鐘。加奶之前先飲一啖，佛手柑香即刻標上嚟。第二泡沖4分鐘就啱啱好。" },
      body: "96도에서 3분. 우유를 넣기 전에 한 모금 마셔 보니 베르가못이 확 올라옵니다. 두 번째 우리는 4분이 딱이었어요.",
      likes: 14,
      helpful: 9,
      createdAt: Date.parse("2026-11-20T21:10:00+09:00"),
      lang: "ko"
    },
    {
      id: "seed-2",
      seed: true,
      type: "bag",
      rating: 4,
      bagId: "twinings-earl-grey",
      teaName: "트와이닝스 얼그레이",
      nickname: "주전자",
      yue: { teaName: "Twinings 伯爵茶", nickname: "茶壺", body: "公司茶水房日日飲嘅茶包。95度飲水機水沖3分鐘，香已經夠。加奶會有啲淋，我多數淨飲。" },
      body: "회사 탕비실에서 늘 마시는 티백. 95도 정수기 물에 3분 두면 향이 충분합니다. 우유를 넣으면 조금 눅눅해져서 저는 맨잔으로 마십니다.",
      likes: 8,
      helpful: 6,
      createdAt: Date.parse("2026-11-19T09:35:00+09:00"),
      lang: "ko"
    },
    {
      id: "seed-3",
      seed: true,
      type: "question",
      rating: 0,
      teaId: null,
      teaName: "",
      nickname: "첫잔",
      yue: { teaName: "", nickname: "第一杯", body: "話綠茶要70度沖，但我冇溫度計。滾水倒去另一個杯一次，大約會係幾多度？" },
      body: "녹차를 70도에서 우리라고 하는데 온도계가 없습니다. 끓인 물을 다른 컵에 한 번 옮기면 대략 몇 도쯤 될까요?",
      likes: 5,
      helpful: 11,
      createdAt: Date.parse("2026-11-18T18:20:00+09:00"),
      lang: "ko"
    },
    {
      id: "seed-4",
      seed: true,
      type: "bag",
      rating: 5,
      bagId: "osulloc-sejak",
      teaName: "오설록 세작 20입",
      nickname: "제주바람",
      yue: { teaName: "Osulloc 細雀 20包", nickname: "濟州風", body: "70度1分30秒，跟到足，冇澀味，仲留低果仁般嘅甜。茶包都有啲似原葉茶嘅質感。" },
      body: "70도 1분 30초, 정확히 지켰더니 떫지 않고 견과 같은 단맛이 남습니다. 티백인데도 잎차 같은 결이 있어요.",
      likes: 21,
      helpful: 13,
      createdAt: Date.parse("2026-11-17T14:05:00+09:00"),
      lang: "ko"
    },
    {
      id: "seed-5",
      seed: true,
      type: "review",
      rating: 4,
      teaId: "green-hojicha",
      teaName: "호지차",
      nickname: "저녁차",
      yue: { teaName: "焙茶", nickname: "夜晚茶", body: "90度1分30秒。咖啡因低，夜晚飲都瞓得着。加少少奶，焙香更出。" },
      body: "90도에서 1분 30초. 카페인이 낮아 밤에 마셔도 잠이 잘 옵니다. 우유를 조금 넣으면 고소함이 더 살아나요.",
      likes: 6,
      helpful: 4,
      createdAt: Date.parse("2026-11-15T22:40:00+09:00"),
      lang: "ko"
    }
  ];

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
     features.js 의 ownerUnlock 이 남긴 source:"owner" 표시를 봅니다. */
  function isOwnerDevice() {
    var X = window.TeaFaiExtra;
    if (X && typeof X.memberState === "function") {
      var s = X.memberState();
      if (s) return s.source === "owner";
    }
    var raw = storeGet("teafai.member.v1", null);
    return !!(raw && raw.source === "owner");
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
    var fixed = effectiveNickname();
    if (fixed) {
      input.value = fixed;
      input.readOnly = true;
      input.classList.add("nick-fixed");
    } else {
      input.readOnly = false;
      input.classList.remove("nick-fixed");
    }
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

  /* 서버(community_posts)에 올라간 다른 기기의 글 — 어댑터 fetchPosts 로
     한 번 읽어 로컬 글과 합칩니다. 내 글은 로컬 사본이 우선이라
     client_id 가 겹치는 서버 사본은 뺍니다. */
  var remotePosts = [];
  var remotePostsState = "idle"; /* idle | loading | done */
  function rowToPost(row) {
    var type = row.post_type;
    if (["review", "bag", "question", "notice"].indexOf(type) < 0) type = "review";
    return {
      id: String(row.client_id || ""),
      type: type,
      rating: row.rating || 0,
      teaId: row.tea_id || null,
      bagId: row.teabag_id || null,
      teaName: row.tea_name || "",
      nickname: row.nickname || "",
      body: row.body || "",
      likes: row.likes || 0,
      helpful: row.helpful || 0,
      createdAt: row.created_at ? Date.parse(row.created_at) : 0,
      imagePath: row.image_path || null,
      remote: true
    };
  }
  function loadRemotePosts() {
    if (remotePostsState !== "idle") return;
    if (
      !(
        window.TeaFaiSupabase &&
        typeof window.TeaFaiSupabase.fetchPosts === "function" &&
        window.TeaFaiSupabase.isConfigured &&
        window.TeaFaiSupabase.isConfigured()
      )
    )
      return;
    remotePostsState = "loading";
    window.TeaFaiSupabase.fetchPosts(100)
      .then(function (res) {
        remotePostsState = "done";
        if (res && res.ok && Array.isArray(res.data)) {
          var localIds = {};
          loadPosts().forEach(function (p) {
            localIds[p.id] = true;
          });
          remotePosts = res.data.map(rowToPost).filter(function (p) {
            return p.id && !localIds[p.id];
          });
          renderPostList();
        }
      })
      .catch(function () {
        remotePostsState = "done";
      });
  }

  function allPosts() {
    return SEED_POSTS.concat(remotePosts)
      .concat(loadPosts())
      .sort(function (a, b) {
        return (b.createdAt || 0) - (a.createdAt || 0);
      });
  }

  function postTypeLabel(type) {
    if (type === "bag") return t("comm.typeBag");
    if (type === "question") return t("comm.typeQ");
    if (type === "notice") return t("comm.typeNotice");
    return t("comm.typeReview");
  }

  function postHtml(p) {
    var react = loadReactions()[p.id] || {};
    var likeN = (p.likes || 0) + (react.like ? 1 : 0);
    var helpN = (p.helpful || 0) + (react.help ? 1 : 0);
    /* 예시 글은 광동어 문구를 따로 갖고 있습니다(직접 쓴 글은 그대로) */
    var yv = lang === "yue" && p.yue ? p.yue : null;
    function pv(field, fallback) {
      return (yv && yv[field]) || fallback || "";
    }
    var subject = pv("teaName", p.teaName);
    var photoSrc = "";
    if (p.imagePath && window.TeaFaiSupabase && typeof window.TeaFaiSupabase.postPhotoUrl === "function")
      photoSrc = window.TeaFaiSupabase.postPhotoUrl(p.imagePath);
    else if (p.imageData) photoSrc = p.imageData;
    return (
      '<article class="post' +
      (p.type === "notice" ? " notice" : "") +
      '" data-post="' +
      esc(p.id) +
      '" data-post-id="' +
      esc(p.id) +
      '">' +
      '<div class="post-top"><span class="post-type ' +
      esc(p.type) +
      '">' +
      esc(postTypeLabel(p.type)) +
      "</span>" +
      (p.rating ? '<span class="post-stars">' + esc(starsMark(p.rating)) + "</span>" : "") +
      (p.type === "notice"
        ? '<span class="post-badge notice">' + esc(t("comm.noticeBadge")) + "</span>"
        : p.seed
          ? '<span class="post-badge">' + esc(t("comm.sample")) + "</span>"
          : p.remote
            ? ""
            : '<span class="post-badge mine">' + esc(t("comm.mine")) + "</span>") +
      "</div>" +
      (subject ? '<b class="post-subject">' + esc(subject) + "</b>" : "") +
      '<p class="post-body">' +
      esc(pv("body", p.body)).replace(/\n/g, "<br />") +
      "</p>" +
      (photoSrc ? '<img class="post-img" loading="lazy" alt="" src="' + esc(photoSrc) + '" />' : "") +
      '<div class="post-foot"><span class="post-nick">' +
      esc(pv("nickname", p.nickname)) +
      "</span><span class=\"post-date\">" +
      esc(p.createdAt ? L.fmtDateTime(lang, p.createdAt) : "") +
      '</span></div><div class="post-actions">' +
      '<button class="re-btn' +
      (react.like ? " on" : "") +
      '" type="button" data-react="like" data-id="' +
      esc(p.id) +
      '" aria-pressed="' +
      (!!react.like) +
      '"><svg width="14" height="14"><use href="#ic-heart"/></svg><span>' +
      esc(t("comm.like")) +
      " " +
      likeN +
      "</span></button>" +
      '<button class="re-btn' +
      (react.help ? " on" : "") +
      '" type="button" data-react="help" data-id="' +
      esc(p.id) +
      '" aria-pressed="' +
      (!!react.help) +
      '"><svg width="14" height="14"><use href="#ic-thumb"/></svg><span>' +
      esc(t("comm.helpful")) +
      " " +
      helpN +
      "</span></button>" +
      '<button class="post-report" type="button" data-report data-id="' +
      esc(p.id) +
      '" aria-label="' +
      esc(t("comm.reportAria", { nick: pv("nickname", p.nickname) })) +
      '">' +
      esc(t("comm.report")) +
      "</button>" +
      (!p.seed && (isOwnerDevice() || isMyPost(p))
        ? '<button class="re-btn del" type="button" data-post-del="' + esc(p.id) + '">' + esc(t("comm.delete")) + "</button>"
        : "") +
      "</div></article>"
    );
  }

  function renderCommFilters() {
    var wrap = $("#commFilterChips");
    if (!wrap) return;
    var items = [
      { id: "all", name: t("comm.filterAll") },
      { id: "review", name: t("comm.filterReview") },
      { id: "bag", name: t("comm.filterBag") },
      { id: "question", name: t("comm.filterQ") }
    ];
    wrap.innerHTML = "";
    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "chip small";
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
    var X = window.TeaFaiExtra;
    return !!(X && X.membershipLive && X.membershipLive() && X.unlocked && !X.unlocked());
  }

  /* 비구독 회원이면 커뮤니티 본문을 숨기고 잠금 안내를 보여 줍니다 */
  function renderCommunityGate() {
    var locked = communityLocked();
    var actions = $("#view-community .comm-actions");
    if (actions) actions.hidden = locked;
    ["commLead", "commRules", "commDemoNote", "commFilterChips", "commTeaFilter", "postList", "commHiddenNote"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = locked;
    });
    var form = $("#postForm");
    if (form) form.hidden = true;
    var mount = $("#commLock");
    if (!mount) return locked;
    if (!locked) {
      mount.innerHTML = "";
      mount.hidden = true;
      return false;
    }
    mount.hidden = false;
    mount.innerHTML =
      '<div class="lock-card"><h3>' +
      esc(t("member.commLockTitle")) +
      "</h3><p>" +
      esc(t("member.commLockBody")) +
      "</p>" +
      '<button class="btn btn-dark" type="button" id="commPlansBtn">' +
      esc(t("member.commPlansBtn")) +
      "</button></div>";
    var btn = $("#commPlansBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        go("partner");
      });
    }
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
    go("community");
    renderCommFilters();
    renderPostForm();
    var sel = $("#postSubject");
    if (sel) sel.value = "tea:" + id;
    renderPostList();
  }

  function renderPostList() {
    if (renderCommunityGate()) return;
    var list = $("#postList");
    if (!list) return;
    loadRemotePosts();
    var hiddenIds = loadHidden();
    var posts = allPosts().filter(function (p) {
      if (isPostHidden(p.id, hiddenIds)) return false;
      if (commState.teaId) return p.teaId === commState.teaId && p.type === "review";
      if (p.type === "notice") return true; /* 공지는 필터와 무관하게 항상 보입니다 */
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
    var note = $("#commDemoNote");
    if (note) {
      var server = window.TeaFaiSupabase && window.TeaFaiSupabase.isConfigured && window.TeaFaiSupabase.isConfigured();
      note.innerHTML =
        "<b>" +
        esc(t("comm.demoTitle")) +
        "</b><span>" +
        esc(t("comm.demoBody")) +
        "</span><em>" +
        esc(server ? t("comm.server") : t("comm.local")) +
        "</em>";
    }
    if (!posts.length) {
      list.innerHTML = '<div class="empty">' + esc(t("comm.empty")) + "</div>";
      renderHiddenNote(hiddenIds);
      return;
    }
    list.innerHTML = posts.map(postHtml).join("");
    renderHiddenNote(hiddenIds);
  }

  /* 신고로 숨긴 글이 있으면 개수와 되돌리기를 보여 줍니다 */
  function renderHiddenNote(hiddenIds) {
    var note = $("#commHiddenNote");
    if (!note) return;
    var n = (hiddenIds || []).length;
    if (!n) {
      note.hidden = true;
      note.innerHTML = "";
      return;
    }
    note.hidden = false;
    note.innerHTML =
      "<span>" +
      esc(t("comm.hiddenNote", { n: n })) +
      '</span><button class="comm-undo" type="button" id="commUndoHide">' +
      esc(t("comm.undo")) +
      "</button>";
  }

  function renderPostForm() {
    var typeWrap = $("#postTypeChips");
    if (!typeWrap) return;
    applyNicknameLock();
    var items = [
      { id: "review", name: t("comm.typeReview") },
      { id: "bag", name: t("comm.typeBag") },
      { id: "question", name: t("comm.typeQ") }
    ];
    /* 공지 칩은 관리자(소유자) 기기에서만 보입니다 */
    if (isOwnerDevice()) items.push({ id: "notice", name: t("comm.typeNotice") });
    else if (commState.type === "notice") commState.type = "review";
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
      });
      typeWrap.appendChild(btn);
    });

    var ratingField = $("#postRatingField");
    if (ratingField) ratingField.hidden = commState.type === "question" || commState.type === "notice";

    var row = $("#postStarRow");
    if (row) {
      row.innerHTML = "";
      for (var i = 1; i <= 5; i++) {
        (function (v) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "star" + (v <= commState.rating ? " on" : "");
          b.textContent = "★";
          b.setAttribute("aria-label", t("a11y.star", { n: v }));
          b.setAttribute("aria-pressed", String(v <= commState.rating));
          b.addEventListener("click", function () {
            commState.rating = v;
            renderPostForm();
          });
          row.appendChild(b);
        })(i);
      }
      var label = document.createElement("span");
      label.className = "stars-num";
      label.textContent = commState.rating ? commState.rating + ".0" : t("notes.starNone");
      row.appendChild(label);
    }

    var sel = $("#postSubject");
    if (sel) {
      var prev = sel.value;
      var html = '<option value="">' + esc(t("comm.subjectNone")) + "</option>";
      orderedGroups().forEach(function (g) {
        html += '<optgroup label="' + esc(g.name) + '">';
        sortedTeas(g.id).forEach(function (tea) {
          html += '<option value="tea:' + esc(tea.id) + '">' + esc(tea.name) + "</option>";
        });
        html += "</optgroup>";
      });
      html += '<optgroup label="' + esc(t("comm.subjectBag")) + '">';
      ((FEATURE.bags && FEATURE.bags.bags) || []).forEach(function (bag) {
        html += '<option value="bag:' + esc(bag.id) + '">' + esc(bagBrandName(bag) + " · " + l10n(bag.name)) + "</option>";
      });
      html += "</optgroup>";
      sel.innerHTML = html;
      sel.value = prev || "";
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
    document.body.classList.add("modal-open");
    var first = $("#reportReasons .report-reason");
    if (first) first.focus();
  }

  function closeReport() {
    var modal = $("#reportModal");
    if (!modal) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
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
    var undo = $("#commHiddenNote");
    if (undo) {
      undo.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("#commUndoHide") : null;
        if (!btn) return;
        var ids = loadHidden();
        if (ids.length) unhidePost(ids[ids.length - 1]);
        renderPostList();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && modal && !modal.hidden) closeReport();
    });
  }

  function bindCommunity() {
    var writeBtn = $("#commWriteBtn");
    var form = $("#postForm");
    var cancel = $("#postCancel");
    if (writeBtn && form) {
      writeBtn.addEventListener("click", function () {
        form.hidden = !form.hidden;
        renderPostForm();
        if (!form.hidden) {
          form.scrollIntoView({ behavior: "smooth", block: "nearest" });
          var nick = $("#postNick");
          if (nick) nick.focus();
        }
      });
    }
    if (cancel && form) {
      cancel.addEventListener("click", function () {
        form.hidden = true;
        clearPostPhoto();
      });
    }
    /* 시음 리뷰 쓰기 → 글 종류를 시음 리뷰로 맞춰 글쓰기 폼을 엽니다 */
    var reviewBtn = $("#commReviewBtn");
    if (reviewBtn && form) {
      reviewBtn.addEventListener("click", function () {
        commState.type = "review";
        form.hidden = false;
        renderPostForm();
        form.scrollIntoView({ behavior: "smooth", block: "nearest" });
        var body = $("#postBody");
        if (body) body.focus();
      });
    }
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
        var nick = effectiveNickname() || ($("#postNick").value || "").trim();
        var body = ($("#postBody").value || "").trim();
        if (!nick || !body) {
          toast(t("comm.required"));
          return;
        }
        if (!isOwnerDevice() && !savedNickname()) {
          storeSet("teafai.nickname.v1", nick.slice(0, 20));
          applyNicknameLock();
        }
        if (commState.type === "notice" && !isOwnerDevice()) return;
        var isQ = commState.type === "question" || commState.type === "notice";
        if (!isQ && !commState.rating) {
          toast(t("comm.ratingRequired"));
          return;
        }
        var subj = $("#postSubject").value || "";
        var teaId = null;
        var bagId = null;
        var teaName = "";
        if (subj.indexOf("tea:") === 0) {
          teaId = subj.slice(4);
          teaName = D.byId(teaId).name;
        } else if (subj.indexOf("bag:") === 0) {
          bagId = subj.slice(4);
          ((FEATURE.bags && FEATURE.bags.bags) || []).forEach(function (b) {
            if (b.id === bagId) teaName = bagBrandName(b) + " · " + l10n(b.name);
          });
        }
        if (!isQ && !teaId && !bagId) {
          toast(t("comm.pick"));
          return;
        }
        var post = {
          id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          type: commState.type,
          rating: isQ ? 0 : commState.rating,
          teaId: teaId,
          bagId: bagId,
          teaName: teaName,
          nickname: nick.slice(0, 20),
          body: body.slice(0, 300),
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
            window.TeaFaiSupabase.submitPost(post).then(function (res) {
              if (res && res.ok) renderPostList();
            });
          }
          $("#postBody").value = "";
          $("#postSubject").value = "";
          commState.rating = 0;
          form.hidden = true;
          renderPostForm();
          renderPostList();
          clearPostPhoto();
          toast(photoFailed ? t("comm.photoFail") : t("comm.posted"));
        };
        if (postPhoto) post.imageData = postPhoto.dataUrl;
        if (postPhoto && window.TeaFaiSupabase && typeof window.TeaFaiSupabase.uploadPostPhoto === "function") {
          window.TeaFaiSupabase.uploadPostPhoto(postPhoto, postPhoto.dataUrl).then(function (up) {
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
          renderPostList();
          return;
        }
        var delBtn = e.target.closest ? e.target.closest("[data-post-del]") : null;
        if (delBtn) {
          var pid = delBtn.getAttribute("data-post-del");
          var wasRemote = remotePosts.some(function (p) {
            return p.id === pid;
          });
          savePosts(
            loadPosts().filter(function (p) {
              return p.id !== pid;
            })
          );
          forgetMyPostId(pid);
          hidePost(pid);
          var map2 = loadReactions();
          delete map2[pid];
          saveReactions(map2);
          var S = window.TeaFaiSupabase;
          if (wasRemote && isOwnerDevice() && S && typeof S.adminDeletePost === "function") {
            var code = ownerCodeStored();
            if (!code) {
              code = (window.prompt(t("comm.adminCodeAsk")) || "").trim();
              if (code) {
                try {
                  window.localStorage.setItem("teafai.owner.v1", JSON.stringify({ code: code }));
                } catch (e) {}
              }
            }
            if (code) {
              S.adminDeletePost(pid, code).then(function (ok) {
                if (ok) {
                  remotePosts = remotePosts.filter(function (p) {
                    return p.id !== pid;
                  });
                  renderPostList();
                  toast(t("comm.deleted"));
                } else {
                  toast(t("comm.deleteFail"));
                }
              });
              renderPostList();
              return;
            }
          }
          renderPostList();
          toast(wasRemote && !isOwnerDevice() ? t("comm.deleteLocalOnly") : t("comm.deleted"));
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
            '<span class="plan-sum">' +
            esc(l10n(plan.summary)) +
            "</span><ul>" +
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
    document.body.classList.add("modal-open");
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
    document.body.classList.remove("modal-open");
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
          proceed();
        });
      } else {
        proceed();
      }
    });
  }

  function initGuideTabs() {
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
    bagBrandName: function (bag) {
      return bagBrandName(bag);
    },
    renderPartnerShops: function () {
      renderPartnerShops();
    },
    partner: PARTNER,
    feature: FEATURE
  };
  try {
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
  function rerender() {
    renderGroupChips();
    renderTeaChips();
    renderSteepRow();
    renderBrewInfo();
    renderMute();
    renderTimerText();
    renderFilterChips();
    renderTeaList();
    renderNoteSelect();
    renderStarRow();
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
    if (currentView === "quiz") renderQuiz();
    document.title = titleFor(currentView);
    syncHeaderHeight();
  }

  function closeLangPicker() {
    var p = $("#langPicker");
    if (p) p.hidden = true;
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
  }

  function pickTheme(next) {
    themePref = next;
    storeSet(THEME_KEY, next);
    applyTheme();
    closeThemePicker();
  }

  /* ---------- 글자 크기 (보통 · 크게 · 아주 크게) ---------- */
  var FONT_KEY = "teafai.font.v1";
  var FONT_MODES = [
    { id: "normal", key: "font.normal", scale: "1", glyph: 15 },
    { id: "large", key: "font.large", scale: "1.15", glyph: 19 },
    { id: "xlarge", key: "font.xlarge", scale: "1.3", glyph: 23 }
  ];
  var fontPref = storeGet(FONT_KEY, "normal");
  if (fontPref !== "large" && fontPref !== "xlarge") fontPref = "normal";

  function fontMode() {
    for (var i = 0; i < FONT_MODES.length; i++)
      if (FONT_MODES[i].id === fontPref) return FONT_MODES[i];
    return FONT_MODES[0];
  }

  function applyFont() {
    document.documentElement.setAttribute("data-font", fontPref);
    if (document.body) document.body.style.zoom = fontMode().scale;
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
      ic.textContent = "가";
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
    var lbl = $("#langOpenLabel");
    if (lbl) lbl.textContent = L.LABEL[lang] || lang;
  }

  function setLang(next) {
    var picked = L.normalize(next);
    if (!picked || picked === lang) return;
    lang = picked;
    L.save(lang);
    L.applyStatic(lang);
    L.setDocumentLang(lang);
    D.use(lang);
    L.mountSwitcher($("#langSwitch"), lang, setLang);
    syncLangUI();
    rerender();
    /* 방문 통계 하단 문구도 새 언어로 다시 채웁니다 */
    try { if (window.TeaFaiSupabase && window.TeaFaiSupabase.fillVisitStats) window.TeaFaiSupabase.fillVisitStats(); } catch (e) {}
    renderBanners();
    syncHeaderHeight();
    /* 추가 언어팩이 필요한 언어면 받아온 뒤 번역으로 다시 그립니다 */
    loadPackAndRefresh(lang);
  }

  function init() {
    L.applyStatic(lang);
    L.setDocumentLang(lang);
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
      });
    var langBackBtn = $("#langPickerBack");
    if (langBackBtn) langBackBtn.addEventListener("click", closeLangPicker);

    applyTheme();
    var themeOpenBtn = $("#themeOpen");
    if (themeOpenBtn)
      themeOpenBtn.addEventListener("click", function () {
        var p = $("#themePicker");
        if (p) p.hidden = false;
      });
    var themeBackBtn = $("#themePickerBack");
    if (themeBackBtn) themeBackBtn.addEventListener("click", closeThemePicker);

    applyFont();
    var fontOpenBtn = $("#fontOpen");
    if (fontOpenBtn)
      fontOpenBtn.addEventListener("click", function () {
        var p = $("#fontPicker");
        if (p) p.hidden = false;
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
        guideState.q = input.value;
        renderTeaList();
      });
    }
    renderTeaList();
    bindViewToggle();
    applyViewMode();

    renderNoteSelect();
    renderStarRow();
    renderNotes();
    renderCommFilters();
    initGuideTabs();
    bindCommunity();
    bindReportSheet();
    bindApply();
    bindQuiz();
    var noteFormEl = $("#noteForm");
    if (noteFormEl) noteFormEl.addEventListener("submit", submitNote);
    bindNoteCustom();
    loadPartnerData();
    loadFeatureData();
    loadNewsData();
    loadBanners();
    if (window.TeaFaiExtra) window.TeaFaiExtra.init();

    document.title = titleFor(currentView);
    syncHeaderHeight();
    window.addEventListener("resize", syncHeaderHeight);

    function routeHash(h) {
      if (h === "quiz") {
        openQuiz();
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
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      });
    }
  }

  /* 로딩 화면: 최소 0.65초는 브랜드를 보여 주고, 준비가 끝나면 부드럽게 걷습니다 */
  function hideSplash() {
    var el = document.getElementById("splash");
    if (!el) return;
    var elapsed = Date.now() - (window.__splashT0 || 0);
    var wait = Math.max(0, 650 - elapsed);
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
