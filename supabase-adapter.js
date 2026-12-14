/* ============================================================
   티키피디아(Teakipedia) — Supabase 연결 어댑터
   · 지금은 설정이 비어 있어 모든 요청이 "로컬 모드"로 떨어집니다.
     앱은 localStorage 로 그대로 동작하고, 아래 값을 채우면
     같은 화면이 서버 저장으로 바뀝니다.
   · 테이블 정의는 tea_fai_platform/schema.sql 과 맞춰 두었습니다.
       커뮤니티 글  → public.community_posts   (§15)
     글 신고      → public.community_reports (§12-3, 없으면 기기 기록만)
       입점 신청    → public.shop_applications (§6)
       새 티백 등록 → public.community_posts (post_type=bag, 제목에 [새 티백])
       찻집 회원 업로드 → public.shop_applications (message 첫 줄에 [찻집 회원 업로드])
       제조사 제품  → public.community_posts (post_type=bag, 제목에 [제조사 제품])
     두 등록은 새 표를 만들지 않고 이미 RLS 가 열린 community_posts 에 쌓습니다
     (앱 안의 백과·스토어 반영은 운영자가 검수한 뒤 합니다).
   · anon 키는 공개되어도 되는 키지만, 쓰기 권한은 RLS 정책으로만
     열립니다. 서버를 붙일 때는 schema.sql 의 정책을 먼저 적용하세요.
   ============================================================ */
window.SUPABASE_CONFIG = {
  url: "https://zbjvwvaluywjxzvnohcv.supabase.co",
  anonKey: "sb_publishable_HtZSSUA4WzFwY3SrskQeEw_rBjlhuUn",  // 공개용 publishable 키 (RLS 로만 쓰기 허용)
  enabled: true,      // true 이고 url·anonKey 가 있으면 서버 모드
  tables: {
    posts: "community_posts",
    applications: "shop_applications",
    reports: "community_reports"
  },
  timeoutMs: 8000
};

window.TeaFaiSupabase = (function () {
  "use strict";

  function cfg() {
    return window.SUPABASE_CONFIG;
  }

  function isConfigured() {
    var c = cfg();
    return !!(c && c.enabled && c.url && c.anonKey);
  }

  function endpoint(table, query) {
    return String(cfg().url).replace(/\/+$/, "") + "/rest/v1/" + table + (query || "");
  }

  function headers(extra) {
    var h = {
      apikey: cfg().anonKey,
      Authorization: "Bearer " + cfg().anonKey,
      "Content-Type": "application/json",
      Accept: "application/json"
    };
    for (var k in extra || {}) h[k] = extra[k];
    return h;
  }

  /* 서버가 느리거나 막혀도 화면이 멈추지 않도록 시간 제한을 둡니다 */
  function request(method, table, body, query, prefer) {
    if (!isConfigured()) {
      return Promise.resolve({ ok: false, mode: "local", reason: "not_configured" });
    }
    if (typeof fetch !== "function") {
      return Promise.resolve({ ok: false, mode: "local", reason: "no_fetch" });
    }
    var ctrl = null;
    var timer = null;
    try {
      ctrl = new AbortController();
      timer = window.setTimeout(function () {
        if (ctrl) ctrl.abort();
      }, cfg().timeoutMs || 6000);
    } catch (e) {
      ctrl = null;
    }
    return fetch(endpoint(table, query), {
      method: method,
      headers: headers({ Prefer: prefer || "return=representation" }),
      body: body == null ? undefined : JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined
    })
      .then(function (res) {
        if (timer) window.clearTimeout(timer);
        if (!res.ok) {
          return res.text().then(function (text) {
            return {
              ok: false,
              mode: "server_error",
              status: res.status,
              reason: text ? text.slice(0, 300) : "http_" + res.status
            };
          });
        }
        return res.text().then(function (text) {
          var data = null;
          try {
            data = text ? JSON.parse(text) : null;
          } catch (e) {
            data = null;
          }
          return { ok: true, mode: "server", data: data };
        });
      })
      .catch(function (err) {
        if (timer) window.clearTimeout(timer);
        return {
          ok: false,
          mode: "network_error",
          reason: (err && err.name === "AbortError" ? "timeout" : String(err && err.message ? err.message : err))
        };
      });
  }

  /* ---------- 커뮤니티 글 ---------- */
  /* 앱의 글 한 건을 community_posts 행으로 옮깁니다. */
  function postRow(post) {
    var p = post || {};
    var rating = Number(p.rating);
    /* 향미 태그는 community_posts에 전용 컬럼이 없어(2026-12-12 확인)
       본문 끝에 [flavors:...] 표시를 붙여 보냅니다. 앱이 읽을 때 떼어 냅니다. */
    var flavors = (p.flavors || []).filter(function (f) {
      return ["floral", "fruit", "roast", "sweet", "smoke", "herb", "fresh", "gosap"].indexOf(f) >= 0;
    });
    var body = String(p.body || "").slice(0, 300);
    if (flavors.length) body += "\n[flavors:" + flavors.join(",") + "]";
    return {
      client_id: String(p.id || ""),
      post_type: p.type === "bag" ? "bag" : p.type === "question" ? "question" : p.type === "notice" ? "notice" : "review",
      rating: p.type === "question" || p.type === "notice" || !rating ? null : Math.max(1, Math.min(5, rating)),
      tea_id: p.teaId || null,
      teabag_id: p.bagId || null,
      tea_name: String(p.teaName || "").slice(0, 120) || null,
      nickname: String(p.nickname || "").slice(0, 20),
      body: body.slice(0, 1000),
      image_path: p.imagePath || null,
      lang: p.lang === "yue" ? "zh-TW" : p.lang || "ko",
      status: "published"
    };
  }

  /* teas 카탈로그(93종)가 시드되어 있는지 한 번만 확인해 둡니다.
     비어 있는 동안에는 tea_id 를 보내지 않아 외래키 오류 없이 저장됩니다. */
  var teaCatalog = null;
  function hasTeaCatalog() {
    if (!teaCatalog) {
      teaCatalog = request("GET", "teas", null, "?select=id&limit=1").then(function (res) {
        if (res && res.ok) return !!(res.data && res.data.length);
        return null; // 판단할 수 없으면 서버에 맡기고 폴백을 씁니다
      });
    }
    return teaCatalog;
  }

  function submitPost(post) {
    var row = postRow(post);
    var ready = row.tea_id ? hasTeaCatalog() : Promise.resolve(null);
    return ready
      .then(function (hasTeas) {
        if (hasTeas === false) delete row.tea_id;
        return request("POST", cfg().tables.posts, row);
      })
      .then(function (res) {
        /* 카탈로그 상태를 알 수 없을 때를 대비한 안전망:
           외래키(23503) 에 걸리면 차 이름만 남기고 다시 저장합니다. */
        if (res && !res.ok && row.tea_id && (res.status === 409 || res.status === 400) &&
            /23503|foreign key/i.test(String(res.reason || ""))) {
          var retry = {};
          for (var k in row) if (k !== "tea_id") retry[k] = row[k];
          return request("POST", cfg().tables.posts, retry);
        }
        return res;
      });
  }

  /* 공개 글 읽기 — 최신순. 실패하면 로컬 글만 보여 줍니다. */
  function fetchPosts(limit) {
    var q =
      "?select=client_id,post_type,rating,tea_id,teabag_id,tea_name,nickname,body,image_path,likes,helpful,created_at" +
      "&status=eq.published&nickname=neq.__api_usage__&order=created_at.desc&limit=" +
      (limit || 100);
    return request("GET", cfg().tables.posts, null, q);
  }

  /* ---------- 커뮤니티 글 신고 ---------- */
  /* 앱의 신고 한 건을 community_reports 행으로 옮깁니다.
     표가 아직 없거나(404) 쓰기가 막혀 있어도 앱은 기기 기록으로 계속 동작합니다. */
  function reportRow(rec) {
    var r = rec || {};
    var reason = String(r.reason || "other");
    if (["spam", "abuse", "false", "other"].indexOf(reason) < 0) reason = "other";
    return {
      post_client_id: String(r.postId || "").slice(0, 80),
      reason: reason,
      lang: r.lang === "yue" ? "zh-TW" : r.lang || "ko"
    };
  }

  function submitReport(rec) {
    if (!rec || !rec.postId) {
      return Promise.resolve({ ok: false, mode: "local", reason: "no_post" });
    }
    return request("POST", cfg().tables.reports || "community_reports", reportRow(rec), null, "return=minimal");
  }

  /* ---------- 입점 신청 ---------- */
  /* 신청서 한 건을 shop_applications 행으로 옮깁니다.
     플랜·영업시간·태그·링크는 아직 전용 컬럼이 없어 message 에 함께 적습니다. */
  function applicationRow(app) {
    var a = app || {};
    var lines = [];
    if (a.planName) lines.push("[플랜] " + a.planName + (a.planPrice ? " / 월 " + a.planPrice + "원" : ""));
    if (a.hours) lines.push("[영업시간] " + a.hours);
    if (a.menu) lines.push("[대표 차] " + a.menu);
    if (a.tags && a.tags.length) lines.push("[취향 태그] " + a.tags.join(", "));
    if (a.links) lines.push("[SNS·지도] " + a.links);
    if (a.bizCertPath) lines.push("[사업자등록증] 서버 저장: " + a.bizCertPath);
    else if (a.bizCert) lines.push("[사업자등록증] " + a.bizCert.name + " (" + Math.round((a.bizCert.size || 0) / 1024) + "KB 첨부)");
    if (a.memo) lines.push("[메모] " + a.memo);
    return {
      shop_name: String(a.shopName || "").slice(0, 80),
      owner_name: String(a.ownerName || "").slice(0, 40),
      phone: String(a.contact || "").slice(0, 20),
      email: a.email ? String(a.email).slice(0, 120) : null,
      region: a.region ? String(a.region).slice(0, 60) : null,
      address: String(a.address || "").slice(0, 200),
      business_no: a.businessNo ? String(a.businessNo).slice(0, 40) : null,
      message: lines.join("\n").slice(0, 1000),
      status: "pending"
    };
  }

  /* 신청서에는 이름·연락처가 들어 있어 anon 에게 SELECT 권한을 열지 않았습니다.
     그래서 RETURNING 없이 보냅니다(return=minimal). */
  function submitApplication(app) {
    return request("POST", cfg().tables.applications, applicationRow(app), null, "return=minimal");
  }

  /* ---------- 사업자등록증 파일 업로드 (Storage: business-certs 버킷) ----------
     버킷이 없거나 정책이 닫혀 있으면 조용히 실패를 돌려주고, 신청 자체는
     파일 없이 진행됩니다. 이미지는 앱이 줄인 JPEG(dataUrl)를 올립니다. */
  function uploadToBucket(file, dataUrl, folder, bucket) {
    if (!isConfigured() || !file || typeof fetch !== "function") {
      return Promise.resolve({ ok: false, reason: "not_ready" });
    }
    var bucketName = bucket || "business-certs";
    var c = cfg();
    var base = String(c.url).replace(/\/+$/, "");
    var safe = String(file.name || "cert").replace(/[^\w.\-]+/g, "_").slice(-60);
    var path = folder + "/" + Date.now().toString(36) + "-" + safe;
    var toBlob = dataUrl
      ? fetch(dataUrl).then(function (r) {
          return r.blob();
        })
      : Promise.resolve(file);
    return toBlob
      .then(function (blob) {
        return fetch(base + "/storage/v1/object/" + bucketName + "/" + encodeURI(path), {
          method: "POST",
          headers: {
            apikey: cfg().anonKey,
            Authorization: "Bearer " + c.anonKey,
            "Content-Type": blob.type || file.type || "application/octet-stream",
            "x-upsert": "false"
          },
          body: blob
        });
      })
      .then(function (res) {
        return res.ok
          ? { ok: true, path: bucketName + "/" + path }
          : { ok: false, reason: "http_" + res.status };
      })
      .catch(function () {
        return { ok: false, reason: "network" };
      });
  }

  function uploadBizCert(file, dataUrl) {
    return uploadToBucket(file, dataUrl, "certs");
  }

  /* ---------- 매장 사진 업로드 (Storage: business-certs 버킷, shop-photos 폴더) ----------
     검수용으로만 쌓고, 노출 사진은 등록 단계에서 images/shops 로 옮깁니다. */
  function uploadShopPhoto(file, dataUrl) {
    return uploadToBucket(file, dataUrl, "shop-photos");
  }

  /* ---------- 제품 사진 업로드 (Storage: business-certs 버킷, product-photos 폴더) ---------- */
  function uploadProductPhoto(file, dataUrl) {
    return uploadToBucket(file, dataUrl, "product-photos");
  }

  /* ---------- 커뮤니티 글 사진 업로드 (Storage: post-photos 공개 버킷) ---------- */
  function uploadPostPhoto(file, dataUrl) {
    return uploadToBucket(file, dataUrl, "posts", "post-photos");
  }

  /* ---------- 관리자 확인·삭제 (서버 함수에서 코드 해시를 대조합니다) ---------- */
  function checkAdminCode(code) {
    return request("POST", "rpc/check_admin_code", { p_code: String(code || "") }, null, "return=representation").then(function (res) {
      return !!(res && res.ok && res.data === true);
    });
  }

  function adminDeletePost(clientId, code) {
    return request(
      "POST",
      "rpc/admin_delete_post",
      { p_client_id: String(clientId || ""), p_code: String(code || "") },
      null,
      "return=representation"
    ).then(function (res) {
      return !!(res && res.ok && res.data === true);
    });
  }

  /* 저장된 사진 경로(post-photos/...)를 공개 주소로 바꿉니다 */
  function postPhotoUrl(path) {
    if (!path) return "";
    var c = cfg();
    var base = String(c.url || "").replace(/\/+$/, "");
    return base + "/storage/v1/object/public/" + path;
  }

  /* ---------- 새 티백 등록 (스마트렌즈) ---------- */
  /* community_posts 는 post_type 이 review|bag|question|notice 를 허용합니다.
     새 티백은 post_type=bag 으로, 본문 첫 줄에 표식을 남겨 구분합니다. */
  function submitTeaBag(entry) {
    var e = entry || {};
    var lines = ["[새 티백] 스마트렌즈 등록"];
    if (e.brand) lines.push("브랜드: " + e.brand);
    if (e.type) lines.push("차 종류: " + e.type);
    if (e.barcode) lines.push("바코드: " + e.barcode);
    if (e.note) lines.push("메모: " + e.note);
    var row = {
      client_id: String(e.id || "tb" + Date.now()),
      post_type: "bag",
      rating: null,
      teabag_id: null,
      tea_name: String(e.name || "").slice(0, 120),
      nickname: String(e.brand || "티백 등록").slice(0, 20),
      body: lines.join("\n").slice(0, 1000),
      lang: e.lang === "yue" ? "zh-TW" : e.lang || "ko",
      status: "published"
    };
    return request("POST", cfg().tables.posts, row, null, "return=minimal");
  }

  /* ---------- 찻집 회원: 매장 위치·정보·메뉴 업로드 ----------
     tea_shops 는 로그인한 사장님만 쓸 수 있어(RLS), 회원 업로드는 검수용
     shop_applications 에 [찻집 회원 업로드] 표식과 함께 쌓습니다. */
  function submitShopUpload(entry) {
    var e = entry || {};
    var lines = ["[찻집 회원 업로드]", "등급: " + (e.plan || "")];
    if (e.place) lines.push("위치·지도: " + e.place);
    if (e.hours) lines.push("영업시간: " + e.hours);
    if (e.menu) lines.push("메뉴: " + e.menu);
    if (e.photos && e.photos.length) lines.push("사진: " + e.photos.join(", "));
    var row = {
      shop_name: String(e.shopName || "").slice(0, 80) || "이름 없음",
      owner_name: "찻집 회원".slice(0, 40),
      phone: String(e.contact || "000-0000-0000").slice(0, 20),
      email: null,
      region: null,
      address: String(e.address || "").slice(0, 200) || "주소 미입력",
      business_no: null,
      message: lines.join("\n").slice(0, 1000),
      status: "pending"
    };
    return request("POST", cfg().tables.applications, row, null, "return=minimal");
  }

  /* ---------- 제조사 회원: 자사 제품(찻잎·티백·다구) 등록 ---------- */
  function submitMakerProduct(entry) {
    var e = entry || {};
    var lines = ["[다원 제품 · 검수 대기] " + (e.kind || "leaf"), "[등록 대상] 스토어 전용 (잎차 DB는 운영진만)"];
    if (e.maker) lines.push("[다원] " + e.maker);
    if (e.storeUrl) lines.push("판매 링크: " + e.storeUrl);
    if (e.price) lines.push("가격: " + e.price + "원");
    if (e.weight) lines.push("용량: " + e.weight);
    if (e.origin) lines.push("산지: " + e.origin);
    if (e.note) lines.push("소개: " + e.note);
    var tea = e.tea || {};
    if (tea.group) lines.push("차 종류: " + tea.group);
    if (tea.country) lines.push("원산지 국가: " + tea.country);
    if (tea.sub) lines.push("영어 이름: " + tea.sub);
    if (tea.oneLine) lines.push("한 줄 설명: " + tea.oneLine);
    if (tea.desc) lines.push("상세 설명: " + tea.desc);
    if (tea.ingredients) lines.push("성분·재료: " + tea.ingredients);
    if (tea.oxidation) lines.push("산화도: " + tea.oxidation);
    if (tea.temp) lines.push("우림 온도: " + tea.temp);
    if (tea.leaf || tea.water) lines.push("찻잎·물: " + [tea.leaf, tea.water].filter(Boolean).join(" / "));
    if (tea.steep) lines.push("첫 우림: " + tea.steep);
    if (tea.rounds) lines.push("우림 횟수: " + tea.rounds);
    if (tea.cafLevel || tea.cafRange) lines.push("카페인: " + [tea.cafLevel, tea.cafRange].filter(Boolean).join(" "));
    if (tea.process) lines.push("제다 핵심: " + tea.process);
    if (tea.story) lines.push("이름과 유래: " + tea.story);
    if (tea.flavor) lines.push("향미 노트: " + tea.flavor);
    if (tea.pairing) lines.push("음식 페어링: " + tea.pairing);
    if (tea.keep) lines.push("보관·구매: " + tea.keep);
    if (tea.brewTip) lines.push("우리기 포인트: " + tea.brewTip);
    if (e.photo) lines.push("사진: " + e.photo);
    var row = {
      client_id: String(e.id || "bz" + Date.now()),
      post_type: "bag",
      rating: null,
      teabag_id: null,
      tea_name: String(e.name || "").slice(0, 120),
      nickname: String(e.maker || e.owner || "다원 등록").slice(0, 20),
      body: lines.join("\n").slice(0, 6000),
      lang: e.lang === "yue" ? "zh-TW" : e.lang || "ko",
      status: "published"
    };
    return request("POST", cfg().tables.posts, row, null, "return=minimal");
  }

  /* 방문 카운터 — 세션당 1회만 기록합니다 (언어와 접속 국가 코드만, IP 자체는 저장하지 않음) */
  function lookupCountry() {
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 2500) : null;
    var done = function () { if (timer) clearTimeout(timer); };
    return fetch("https://api.country.is/", { signal: ctrl ? ctrl.signal : undefined, cache: "no-store" })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        done();
        var c = j && j.country ? String(j.country).toUpperCase() : "";
        return /^[A-Z]{2}$/.test(c) ? c : null;
      })
      .catch(function () {
        done();
        return fetch("https://ipapi.co/country/", { cache: "no-store" })
          .then(function (r) { return r.text(); })
          .then(function (t) {
            var c = String(t || "").trim().toUpperCase();
            return /^[A-Z]{2}$/.test(c) ? c : null;
          })
          .catch(function () { return null; });
      });
  }
  /* 검증용 접속(?notrack=1)은 방문 통계에서 제외합니다 — 2026-12-04 CHOI 지시 */
  function trackOptOut() {
    try {
      if (/[?&]notrack(=|&|$)/.test(window.location.search)) {
        window.localStorage.setItem("teafai.notrack", "1");
        return true;
      }
      return window.localStorage.getItem("teafai.notrack") === "1";
    } catch (e) {
      return false;
    }
  }

  /* 게시 링크 꼬리표(utm_source·utm_content)를 referrer보다 먼저 읽습니다.
     우리가 붙인 값만 허용 목록으로 검증해 instagram/ko처럼 기록합니다(2026-12-14 CHOI 지시). */
  function utmTag() {
    try {
      var q = new URLSearchParams(window.location.search);
      var src = String(q.get("utm_source") || "").toLowerCase();
      var sources = ["blog", "youtube", "instagram", "threads", "x", "tiktok", "xiaohongshu", "facebook", "naver", "google", "kakao", "whatsapp", "telegram", "pinterest", "reddit", "linkedin", "douyin", "bilibili", "wechat", "line", "discord", "baidu", "weibo", "snapchat", "twitch"];
      if (sources.indexOf(src) < 0) return null;
      var content = String(q.get("utm_content") || "");
      var contents = ["ko", "zh-TW", "zh-CN", "en"];
      return contents.indexOf(content) >= 0 ? src + "/" + content : src;
    } catch (e) {
      return null;
    }
  }

  /* 유입 경로 도메인만 뽑습니다. 전체 URL·검색어는 기록하지 않습니다. */
  function referrerHost() {
    try {
      var r = document.referrer;
      if (!r) return "direct";
      var h = new URL(r).hostname.toLowerCase();
      if (!h || h === window.location.hostname) return "direct";
      return h.slice(0, 100);
    } catch (e) {
      return "direct";
    }
  }

  /* 관리자 기기인지 — features.js isOwnerDevice 와 같은 기준 */
  function isOwnerDeviceLocal() {
    try {
      var raw = window.localStorage.getItem("teafai.owner.v1");
      if (raw && JSON.parse(raw).code) return true;
    } catch (e) {}
    try {
      var m = window.localStorage.getItem("teafai.member.v1");
      if (m) {
        var s = JSON.parse(m);
        return s.source === "owner" || s.source === "owner-test";
      }
    } catch (e) {}
    return false;
  }

  /* 유입 경로는 플랫폼 대표 아이콘으로만 표시합니다(2026-12-14 CHOI 지시).
     티키피디아 자체(direct·choitea.github.io)는 티키피디아 아이콘, 언어 구분은 작은 글씨로 유지. */
  function refSvg(inner, color) {
    return '<svg class="ref-ico" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }
  function refText(t, color, size) {
    return '<svg class="ref-ico" viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="17.5" text-anchor="middle" font-size="' + (size || 15) + '" font-weight="800" fill="' + color + '" font-family="Arial,sans-serif">' + t + "</text></svg>";
  }
  var REF_ICONS = {
    teakipedia: '<img class="ref-ico ref-ico-img" src="icons/favicon-32.png" alt="" aria-hidden="true">',
    youtube: refSvg('<rect x="2.5" y="6" width="19" height="12" rx="3.5" fill="#ff0000" stroke="none"/><path d="M10.2 9.4v5.2L14.8 12z" fill="#fff" stroke="none"/>', "#ff0000"),
    instagram: refSvg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="#e1306c" stroke="none"/>', "#e1306c"),
    threads: refText("@", "currentColor", 16),
    tiktok: refSvg('<path d="M9.5 18.5V6.2"/><path d="M9.5 6.2c.6 2.6 2.4 4.3 5.2 4.6"/><circle cx="6.8" cy="18.5" r="2.7"/>', "currentColor"),
    xiaohongshu: '<svg class="ref-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="#ff2442"/><text x="12" y="17" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">小</text></svg>',
    x: refSvg('<path d="M4.5 4.5l15 15M19.5 4.5l-15 15" stroke-width="2.6"/>', "currentColor"),
    facebook: refText("f", "#1877f2", 17),
    google: refText("G", "#4285f4", 16),
    naver: refText("N", "#03c75a", 16),
    blog: refSvg('<path d="M6 3.5h8l4 4v13H6z"/><path d="M14 3.5v4h4"/><path d="M9 12h6M9 15.5h6"/>', "#03c75a"),
    kakao: refSvg('<path d="M12 4c4.7 0 8.5 3 8.5 6.7S16.7 17.4 12 17.4c-.8 0-1.6-.1-2.3-.3L5.5 19l1.1-3.2C4.9 14.4 3.5 12.7 3.5 10.7 3.5 7 7.3 4 12 4z" fill="#f9e000"/>', "#3c1e1e"),
    whatsapp: refSvg('<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z"/><circle cx="12" cy="12" r="1.4" fill="#25d366" stroke="none"/>', "#25d366"),
    telegram: refSvg('<path d="M21 4L3.5 11l5.5 2 2 5.5 3-3.8 4.8 3.6z"/><path d="M9 13l8.5-6.5"/>', "#229ed9"),
    pinterest: refText("P", "#e60023", 16),
    reddit: refSvg('<circle cx="12" cy="13.5" r="6.5"/><path d="M12 7l1.2-3.2 3.4.8"/><circle cx="9.6" cy="13" r="1" fill="#ff4500" stroke="none"/><circle cx="14.4" cy="13" r="1" fill="#ff4500" stroke="none"/><path d="M9.5 16.2c1.6 1 3.4 1 5 0"/>', "#ff4500"),
    linkedin: refText("in", "#0a66c2", 13),
    douyin: refSvg('<path d="M9.5 18.5V6.2"/><path d="M9.5 6.2c.6 2.6 2.4 4.3 5.2 4.6"/><circle cx="6.8" cy="18.5" r="2.7"/>', "#fe2c55"),
    bilibili: refSvg('<rect x="3" y="7" width="18" height="12" rx="3"/><path d="M8 3.5L11 7M16 3.5L13 7"/><circle cx="9" cy="12.5" r="1" fill="#fb7299" stroke="none"/><circle cx="15" cy="12.5" r="1" fill="#fb7299" stroke="none"/>', "#fb7299"),
    wechat: refSvg('<path d="M9 5c3.6 0 6.5 2.3 6.5 5.2S12.6 15.4 9 15.4c-.6 0-1.2-.1-1.8-.2L4.5 16.5l.8-2.4C4 13 3.2 11.7 3.2 10.2 3.2 7.3 5.8 5 9 5z"/><path d="M16.5 10.5c2.6.5 4.4 2.2 4.4 4.4 0 2.4-2.4 4.3-5.3 4.3-.5 0-1 0-1.5-.2l-2.2 1 .7-2"/>', "#07c160"),
    line: refSvg('<path d="M12 4c4.7 0 8.5 3 8.5 6.7S16.7 17.4 12 17.4c-.8 0-1.6-.1-2.3-.3L5.5 19l1.1-3.2C4.9 14.4 3.5 12.7 3.5 10.7 3.5 7 7.3 4 12 4z"/>', "#06c755"),
    discord: refSvg('<path d="M5 6.5C8 5.2 16 5.2 19 6.5l1.2 10c-2 1.4-4 2.1-5.7 2.4l-.9-1.6c2.3-.7 3.4-1.4 3.4-1.4s-.6.4-1.6.7c-2 .6-4.8.6-6.8 0-1-.3-1.6-.7-1.6-.7s1.1.7 3.4 1.4l-.9 1.6C7.8 18.6 5.8 17.9 3.8 16.5z"/><circle cx="8.8" cy="12.5" r="1.2" fill="#5865f2" stroke="none"/><circle cx="15.2" cy="12.5" r="1.2" fill="#5865f2" stroke="none"/>', "#5865f2"),
    baidu: refSvg('<circle cx="7" cy="8" r="1.8"/><circle cx="12" cy="6.2" r="1.8"/><circle cx="17" cy="8" r="1.8"/><path d="M12 11.5c3 0 5.5 2.2 5.5 4.7 0 1.9-1.6 3.3-3.7 3.3-1.2 0-2-.4-3.6-.4s-2.4.4-3.6.4c-2.1 0-3.7-1.4-3.7-3.3 0-2.5 2.5-4.7 5.5-4.7z"/>', "#306eff"),
    weibo: refSvg('<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.2"/>', "#e6162d"),
    snapchat: refSvg('<path d="M12 3.5c3 0 5 2.2 5 5.4 0 1.2.1 2.3.4 3.3l2.1 1.4-2.3 1c.3.8.2 1.6-.6 1.9-.9.4-2-.2-2.9.2-.7.3-1 .8-1.7.8s-1-.5-1.7-.8c-.9-.4-2 .2-2.9-.2-.8-.3-.9-1.1-.6-1.9l-2.3-1 2.1-1.4c.3-1 .4-2.1.4-3.3 0-3.2 2-5.4 5-5.4z"/>', "#c9a227"),
    twitch: refSvg('<path d="M5 3.5h15v10l-4 4h-4l-2.5 2.5H7v-2.5H5z"/><path d="M10.5 8v4M15.5 8v4"/>', "#9146ff"),
    unknown: refSvg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>', "currentColor")
  };
  /* 기록값(꼬리표 instagram/ko 또는 도메인 instagram.com 등)을 플랫폼 키로 바꿉니다 */
  function refPlatform(raw) {
    var v = String(raw || "direct").toLowerCase().trim();
    var lang = "";
    var slash = v.indexOf("/");
    if (slash >= 0) {
      var tail = v.slice(slash + 1);
      if (["ko", "zh-cn", "zh-tw", "en"].indexOf(tail) >= 0) lang = tail === "ko" ? "ko" : tail === "en" ? "en" : tail === "zh-cn" ? "简" : "繁";
      v = v.slice(0, slash);
    }
    if (!v || v === "direct" || v.indexOf("github.io") >= 0 || v.indexOf("teakipedia") >= 0) return { key: "teakipedia", lang: lang };
    var rules = [
      ["instagram", "instagram"], ["youtube", "youtube"], ["youtu.be", "youtube"],
      ["tiktok", "tiktok"], ["xiaohongshu", "xiaohongshu"], ["rednote", "xiaohongshu"],
      ["threads", "threads"], ["facebook", "facebook"], ["fb.com", "facebook"],
      ["blog.naver", "blog"], ["naver", "naver"], ["google", "google"],
      ["kakao", "kakao"], ["whatsapp", "whatsapp"], ["telegram", "telegram"], ["t.me", "telegram"],
      ["pinterest", "pinterest"], ["reddit", "reddit"], ["linkedin", "linkedin"],
      ["douyin", "douyin"], ["bilibili", "bilibili"], ["wechat", "wechat"], ["weixin", "wechat"],
      ["line.me", "line"], ["discord", "discord"], ["baidu", "baidu"], ["weibo", "weibo"],
      ["snapchat", "snapchat"], ["twitch", "twitch"], ["t.co", "x"], ["twitter", "x"], ["x.com", "x"]
    ];
    for (var i = 0; i < rules.length; i++) if (v.indexOf(rules[i][0]) >= 0) return { key: rules[i][1], lang: lang };
    if (REF_ICONS[v]) return { key: v, lang: lang };
    return { key: "unknown", lang: lang, host: v.replace(/[<>&"]/g, "").split(".")[0].slice(0, 12) };
  }
  /* 유입 경로별 개수(오늘·누적) — 관리자 기기에서만, 방문 통계 바로 밑에 아이콘으로 표시 */
  function fillReferrerLine(rpc, selector, label) {
    return request("POST", rpc, {}, null, "return=representation").then(function (res) {
      if (!res || !res.ok || !res.data) return;
      var rows = Array.isArray(res.data) ? res.data : [];
      var merged = {}, order = [];
      for (var i = 0; i < rows.length; i++) {
        var p = refPlatform(rows[i].referrer);
        var mk = p.key + "|" + p.lang + "|" + (p.host || "");
        if (!merged[mk]) { merged[mk] = { p: p, n: 0 }; order.push(mk); }
        merged[mk].n += Number(rows[i].n || 0);
      }
      order.sort(function (a, b) { return merged[b].n - merged[a].n; });
      var parts = [];
      for (var k = 0; k < order.length; k++) {
        var m = merged[order[k]];
        var sub = m.p.lang ? '<span class="ref-lang">' + m.p.lang + "</span>" : (m.p.host ? '<span class="ref-lang">' + m.p.host + "</span>" : "");
        parts.push('<span class="ref-item">' + (REF_ICONS[m.p.key] || REF_ICONS.unknown) + sub + " " + m.n.toLocaleString() + "</span>");
      }
      var html = label + (parts.length ? " " + parts.join(" · ") : " 기록 없음");
      var els = document.querySelectorAll(selector);
      for (var j = 0; j < els.length; j++) { els[j].innerHTML = html; els[j].hidden = false; }
    }).catch(function () {});
  }
  function fillReferrerStats() {
    if (!isConfigured() || !isOwnerDeviceLocal()) return Promise.resolve();
    /* 누적 RPC가 아직 없으면(SQL 미실행) 누적 줄만 숨긴 채 오늘 줄은 그대로 표시 */
    return Promise.all([
      fillReferrerLine("rpc/referrer_stats", ".referrer-stats", "오늘 유입"),
      fillReferrerLine("rpc/referrer_stats_total", ".referrer-stats-total", "누적 유입")
    ]);
  }

  function recordVisit() {
    if (trackOptOut()) return Promise.resolve({ ok: true, skipped: "notrack" });
    /* 자동화 브라우저(점검 도구 등) 접속은 방문 통계에서 제외합니다 — 2026-12-09 CHOI 지시 */
    try { if (navigator.webdriver) return Promise.resolve({ ok: true, skipped: "automation" }); } catch (e) {}
    if (!isConfigured()) return Promise.resolve({ ok: false, mode: "local" });
    try {
      if (window.sessionStorage.getItem("teafai.visit.v1")) return Promise.resolve({ ok: true, skipped: true });
      window.sessionStorage.setItem("teafai.visit.v1", "1");
    } catch (e) {}
    var lang = null;
    try { lang = window.localStorage.getItem("teafai.lang.v1"); } catch (e) {}
    if (lang) lang = String(lang).replace(/"/g, "").slice(0, 10) || null;
    return lookupCountry().then(function (country) {
      if (!country) return { ok: true, skipped: "nocountry" };
      /* 유입 경로는 도메인만 익명으로 기록합니다(2026-12-14 CHOI 지시).
         직접 접속·앱 실행·같은 사이트 안에서 온 경우는 direct. */
      var row = { lang: lang, country: country, referrer: utmTag() || referrerHost() };
      return request("POST", "visits", row, null, "return=minimal").then(function (res) {
        if (res && res.ok !== false) return res;
        /* referrer 컬럼이 아직 없으면(SQL 미실행) 국가 기록은 살려서 재시도 */
        return request("POST", "visits", { lang: lang, country: country }, null, "return=minimal").then(function (res2) {
          if (res2 && res2.ok === false) return request("POST", "visits", { lang: lang }, null, "return=minimal");
          return res2;
        });
      });
    });
  }

  /* 방문 통계 — 하단 작은 글씨로 누적·오늘 방문 수를 채웁니다 */
  var VISIT_LABEL = {
    ko: ["누적 방문", "오늘 방문"], en: ["Total visits", "Today"],
    "zh-CN": ["累计访问", "今天"], "zh-TW": ["累計訪問", "今天"],
    ja: ["累計アクセス", "今日"], yue: ["累積訪問", "今日"],
    hi: ["कुल विज़िट", "आज"], es: ["Visitas totales", "Hoy"],
    ar: ["إجمالي الزيارات", "اليوم"], fr: ["Visites totales", "Aujourd'hui"],
    ru: ["Всего посещений", "Сегодня"], ind: ["Total kunjungan", "Hari ini"],
    tur: ["Toplam ziyaret", "Bugün"], vi: ["Tổng lượt truy cập", "Hôm nay"],
    th: ["เข้าชมทั้งหมด", "วันนี้"], ms: ["Jumlah lawatan", "Hari ini"],
    de: ["Besuche gesamt", "Heute"]
  };
  function currentLang() {
    var lang = null;
    try { lang = window.localStorage.getItem("teafai.lang.v1"); } catch (e) {}
    return lang ? String(lang).replace(/"/g, "") : "ko";
  }
  /* 방문 국가는 국기만 표시하고 국명은 쓰지 않습니다(2026-12-14 CHOI 지시) */
  function flagEmoji(code) {
    if (!/^[A-Z]{2}$/.test(code || "")) return "";
    return String.fromCodePoint(0x1F1E6 + code.charCodeAt(0) - 65, 0x1F1E6 + code.charCodeAt(1) - 65);
  }
  function countrySuffix(list) {
    var rows = (list || []).slice();
    var kr = 0;
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].country === "KR") { kr = Number(rows[i].n || 0); rows.splice(i, 1); }
      else if (!rows[i].country || rows[i].country === "XX") { rows.splice(i, 1); }
    }
    var parts = ['<span class="visit-flag">' + flagEmoji("KR") + "</span> " + kr.toLocaleString()];
    for (var j = 0; j < rows.length; j++) parts.push('<span class="visit-flag">' + flagEmoji(rows[j].country) + "</span> " + Number(rows[j].n || 0).toLocaleString());
    return " (" + parts.join(" · ") + ")";
  }
  function sumKnown(list, fallback) {
    if (!list) return Number(fallback || 0);
    var s = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].country && list[i].country !== "XX") s += Number(list[i].n || 0);
    }
    return s;
  }
  function fillVisitStats() {
    if (!isConfigured()) return Promise.resolve();
    return request("POST", "rpc/visit_stats_v2", {}, null, "return=representation").then(function (res) {
      if (!res || !res.ok || !res.data) throw new Error("v2");
      var lab = VISIT_LABEL[currentLang()] || VISIT_LABEL.en;
      var html = lab[1] + " " + sumKnown(res.data.today_by_country, res.data.today).toLocaleString() + countrySuffix(res.data.today_by_country) + "<br>" + lab[0] + " " + sumKnown(res.data.total_by_country, res.data.total).toLocaleString() + countrySuffix(res.data.total_by_country);
      var els = document.querySelectorAll(".visit-stats");
      for (var i = 0; i < els.length; i++) { els[i].innerHTML = html; els[i].hidden = false; }
    }).catch(function () {
      return request("POST", "rpc/visit_stats", {}, null, "return=representation").then(function (res) {
        if (!res || !res.ok || !res.data) return;
        var lab = VISIT_LABEL[currentLang()] || VISIT_LABEL.en;
        var html = lab[1] + " " + Number(res.data.today || 0).toLocaleString() + "<br>" + lab[0] + " " + Number(res.data.total || 0).toLocaleString();
        var els = document.querySelectorAll(".visit-stats");
        for (var i = 0; i < els.length; i++) { els[i].innerHTML = html; els[i].hidden = false; }
      }).catch(function () {});
    });
  }

  /* ---------- 보유·위시리스트·마셔봄 익명 집계 ----------
     기기 임의 ID만 보내고 서버는 해시로 저장합니다(supabase/tea_marks.sql).
     표·함수가 아직 없으면 실패를 돌려주고 앱은 기기 기록으로 계속 동작합니다. */
  function setTeaMark(teaId, mark, device, on) {
    return request(
      "POST",
      "rpc/set_tea_mark",
      { p_tea_id: String(teaId || ""), p_mark: String(mark || ""), p_device: String(device || ""), p_on: !!on },
      null,
      "return=representation"
    );
  }
  function fetchTeaMarkCounts() {
    return request("POST", "rpc/tea_mark_counts", {}, null, "return=representation");
  }

  /* 화면에 현재 저장 위치를 알려 줄 문구용 */
  function mode() {
    return isConfigured() ? "server" : "local";
  }

  try {
    recordVisit().then(function () { fillVisitStats(); fillReferrerStats(); });
  } catch (e) {}

  return {
    isConfigured: isConfigured,
    mode: mode,
    recordVisit: recordVisit,
    fillVisitStats: fillVisitStats,
    submitPost: submitPost,
    fetchPosts: fetchPosts,
    submitReport: submitReport,
    reportRow: reportRow,
    submitApplication: submitApplication,
    uploadBizCert: uploadBizCert,
    uploadShopPhoto: uploadShopPhoto,
    submitTeaBag: submitTeaBag,
    submitShopUpload: submitShopUpload,
    submitMakerProduct: submitMakerProduct,
    uploadProductPhoto: uploadProductPhoto,
    uploadPostPhoto: uploadPostPhoto,
    postPhotoUrl: postPhotoUrl,
    setTeaMark: setTeaMark,
    fetchTeaMarkCounts: fetchTeaMarkCounts,
    checkAdminCode: checkAdminCode,
    adminDeletePost: adminDeletePost,
    postRow: postRow,
    applicationRow: applicationRow
  };
})();
