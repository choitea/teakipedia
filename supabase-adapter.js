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
    /* 향미 태그는 community_posts에 전용 컬럼이 없어(2026-12-12 확인)
       본문 끝에 [flavors:...] 표시를 붙여 보냅니다. 앱이 읽을 때 떼어 냅니다. */
    var flavors = (p.flavors || []).filter(function (f) {
      return ["floral", "fruit", "roast", "sweet", "smoke", "herb", "fresh", "gosap"].indexOf(f) >= 0;
    });
    var body = String(p.body || "").slice(0, 300);
    if (flavors.length) body += "\n[flavors:" + flavors.join(",") + "]";
    var radar = p.radar || {};
    var radarParts = Object.keys(radar).filter(function (k) { return Number(radar[k]) > 0; })
      .map(function (k) { return k + Math.max(0, Math.min(5, Math.round(Number(radar[k]) || 0))); });
    if (radarParts.length) body += "\n[radar:" + radarParts.join(",") + "]";
    return {
      client_id: String(p.id || ""),
      post_type: p.type === "bag" ? "bag" : p.type === "question" ? "question" : p.type === "notice" ? "notice" : "review",
      rating: null,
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
      "?select=client_id,post_type,tea_id,teabag_id,tea_name,nickname,body,image_path,likes,helpful,created_at" +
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

  /* ---------- 다원 회원 매장 로고 업로드 (Storage: business-certs 버킷, shop-logos 폴더) ----------
     푸터 사이트맵 게재용. 검수 뒤 등록 단계에서 노출 위치로 옮깁니다. */
  function uploadShopLogo(file, dataUrl) {
    return uploadToBucket(file, dataUrl, "shop-logos");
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

  /* ---------- 커뮤니티 글 수정 (supabase/community_post_edit.sql) ----------
     관리자 글은 관리자 코드로, 일반 글은 글을 쓴 기기의 수정 토큰으로
     고칩니다. 향미·평가표 표시는 postRow 가 본문 끝에 다시 붙입니다. */
  function adminUpdatePost(post, code) {
    var row = postRow(post);
    return request(
      "POST",
      "rpc/admin_update_post",
      {
        p_client_id: row.client_id,
        p_code: String(code || ""),
        p_tea_name: row.tea_name,
        p_body: row.body
      },
      null,
      "return=representation"
    ).then(function (res) {
      return !!(res && res.ok && res.data === true);
    });
  }

  function registerPostOwner(clientId, token) {
    return request(
      "POST",
      "rpc/register_post_owner",
      { p_client_id: String(clientId || ""), p_token: String(token || "") },
      null,
      "return=representation"
    ).then(function (res) {
      return !!(res && res.ok && res.data === true);
    });
  }

  function updateOwnPost(post, token) {
    var row = postRow(post);
    return request(
      "POST",
      "rpc/update_own_post",
      {
        p_client_id: row.client_id,
        p_token: String(token || ""),
        p_tea_name: row.tea_name,
        p_body: row.body
      },
      null,
      "return=representation"
    ).then(function (res) {
      return !!(res && res.ok && res.data === true);
    });
  }

  /* ---------- 커뮤니티 본인 글 삭제 (supabase/community_own_delete.sql) ----------
     글을 쓴 기기의 토큰 해시가 서버 등록값과 맞을 때만 지워집니다. */
  function deleteOwnPost(clientId, token) {
    return request(
      "POST",
      "rpc/delete_own_post",
      { p_client_id: String(clientId || ""), p_token: String(token || "") },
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
    if (e.logo) lines.push("로고: " + e.logo);
    if (e.siteUrl) lines.push("사이트: " + e.siteUrl);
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

  /* 방문 카운터 — 사이트에 들어올 때마다 기록합니다 (언어와 접속 국가 코드만, IP 자체는 저장하지 않음) */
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
          .catch(function () {
            return fetch("https://ipwho.is/", { cache: "no-store" })
              .then(function (r) { return r.json(); })
              .then(function (j) {
                var c = j && j.country_code ? String(j.country_code).toUpperCase() : "";
                return /^[A-Z]{2}$/.test(c) ? c : null;
              })
              .catch(function () { return null; });
          });
      });
  }
  /* 검증용 접속(?notrack=1)은 방문 통계에서 제외합니다 — 2026-12-04 CHOI 지시 */
  function trackOptOut() {
    try {
      /* ?notrack=1 접속만 제외합니다. 예전에 저장된 영구 제외 표시는 지워서
         평소 접속은 방문으로 기록되게 합니다(2026-12-15 CHOI 지적). */
      window.localStorage.removeItem("teafai.notrack");
      return /[?&]notrack(=|&|$)/.test(window.location.search);
    } catch (e) {
      return /[?&]notrack(=|&|$)/.test(window.location.search);
    }
  }

  /* 게시 링크 꼬리표(utm_source·utm_content)를 referrer보다 먼저 읽습니다.
     우리가 붙인 값만 허용 목록으로 검증해 instagram/ko처럼 기록합니다(2026-12-14 CHOI 지시). */
  function utmTag() {
    try {
      var q = new URLSearchParams(window.location.search);
      var src = String(q.get("utm_source") || "").toLowerCase();
      /* 옛 게시물 링크의 twitter는 x로, 구글검색 표기는 google로 모아 기록합니다
         (2026-12-21 CHOI 지시: X 유입 꼬리표 twitter도 잡히게, 구글검색도 유입 경로에) */
      var aliases = { twitter: "x", google_search: "google", "google-search": "google", googlesearch: "google",
        fb: "facebook", ig: "instagram", yt: "youtube", tt: "tiktok", rednote: "xiaohongshu", xhs: "xiaohongshu",
        ok: "odnoklassniki", ddg: "duckduckgo", openai: "chatgpt", google_news: "googlenews", apple_news: "applenews" };
      if (aliases[src]) src = aliases[src];
      /* 전 세계 주요 유입 경로 전부 (2026-12-21 CHOI 지시) */
      var sources = ["google", "bing", "yahoo", "duckduckgo", "yandex", "baidu", "naver", "daum", "sogou", "ecosia", "brave", "qwant", "chatgpt", "perplexity", "gemini", "claude", "copilot", "youtube", "instagram", "threads", "facebook", "messenger", "x", "tiktok", "douyin", "kuaishou", "xiaohongshu", "weibo", "bilibili", "snapchat", "pinterest", "reddit", "linkedin", "twitch", "discord", "tumblr", "mastodon", "bluesky", "vk", "odnoklassniki", "quora", "medium", "substack", "spotify", "vimeo", "zhihu", "toutiao", "dcard", "lemon8", "sharechat", "band", "note", "hatena", "kakao", "line", "whatsapp", "telegram", "wechat", "qq", "viber", "zalo", "signal", "blog", "tistory", "googlenews", "flipboard", "smartnews", "applenews", "wikipedia", "producthunt"];
      if (sources.indexOf(src) < 0) return null;
      var content = String(q.get("utm_content") || "");
      var contents = ["ko", "zh-TW", "zh-CN", "en", "ja"];
      return contents.indexOf(content) >= 0 ? src + "/" + content : src;
    } catch (e) {
      return null;
    }
  }

  /* 앱(TWA·홈 화면 앱) 실행인지 봅니다. 웹 접속과 앱 실행 모두 방문으로
     세며, 앱 실행은 기존 서버 기록과 같은 패키지명으로 남겨 합산합니다
     (2026-12-21 CHOI 지시: 방문은 웹+앱 모두 적용). */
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

  /* 유입 경로 도메인만 뽑습니다. 전체 URL·검색어는 기록하지 않습니다. */
  function referrerHost() {
    try {
      var r = document.referrer;
      if (r && r.indexOf("android-app://") === 0) {
        /* 앱에서 넘어온 경우 패키지명을 플랫폼으로 바꿔 기록합니다.
           구글 검색 앱도 구글검색 유입으로 잡고(2026-12-21 CHOI 지시),
           전 세계 주요 앱을 전부 넣었습니다. 모르는 패키지는 그대로 남깁니다. */
        var apps = [
          ["io.github.choitea.teakipedia", "io.github.choitea.teakipedia"],
          ["com.google.android.googlequicksearchbox", "google"],
          ["com.google.android.youtube", "youtube"],
          ["com.google.android.apps.bard", "gemini"],
          ["com.instagram.barcelona", "threads"],
          ["com.instagram.android", "instagram"],
          ["com.facebook.orca", "messenger"],
          ["com.facebook.katana", "facebook"],
          ["com.facebook.lite", "facebook"],
          ["com.twitter.android", "x"],
          ["com.zhiliaoapp.musically", "tiktok"],
          ["com.ss.android.ugc.trill", "tiktok"],
          ["com.ss.android.ugc.aweme", "douyin"],
          ["com.smile.gifmaker", "kuaishou"],
          ["com.xingin.xhs", "xiaohongshu"],
          ["com.sina.weibo", "weibo"],
          ["tv.danmaku.bili", "bilibili"],
          ["com.kakao.talk", "kakao"],
          ["jp.naver.line.android", "line"],
          ["com.whatsapp", "whatsapp"],
          ["org.telegram.messenger", "telegram"],
          ["com.tencent.mm", "wechat"],
          ["com.tencent.mobileqq", "qq"],
          ["com.snapchat.android", "snapchat"],
          ["com.pinterest", "pinterest"],
          ["com.reddit.frontpage", "reddit"],
          ["com.linkedin.android", "linkedin"],
          ["tv.twitch.android.app", "twitch"],
          ["com.discord", "discord"],
          ["com.vkontakte.android", "vk"],
          ["ru.ok.android", "odnoklassniki"],
          ["com.zing.zalo", "zalo"],
          ["com.viber.voip", "viber"],
          ["org.thoughtcrime.securesms", "signal"],
          ["com.nhn.android.search", "naver"],
          ["com.nhn.android.band", "band"],
          ["com.microsoft.bing", "bing"],
          ["com.duckduckgo.mobile.android", "duckduckgo"],
          ["ru.yandex", "yandex"],
          ["com.openai.chatgpt", "chatgpt"],
          ["ai.perplexity.app.android", "perplexity"],
          ["com.anthropic.claude", "claude"],
          ["com.microsoft.copilot", "copilot"],
          ["com.spotify.music", "spotify"],
          ["com.zhihu.android", "zhihu"],
          ["com.ss.android.article.news", "toutiao"],
          ["xyz.blueskyweb.app", "bluesky"],
          ["org.joinmastodon.android", "mastodon"],
          ["com.tumblr", "tumblr"],
          ["com.quora.android", "quora"],
          ["com.medium.reader", "medium"],
          ["com.substack.app", "substack"],
          ["com.flipboard.app", "flipboard"],
          ["jp.gocro.smartnews.android", "smartnews"],
          ["in.mohalla.sharechat", "sharechat"],
          ["com.dcard.app", "dcard"]
        ];
        for (var ai = 0; ai < apps.length; ai++) if (r.indexOf(apps[ai][0]) >= 0) return apps[ai][1];
        return r.slice("android-app://".length).split("/")[0].slice(0, 100) || "direct";
      }
      if (!r) return isAppLaunch() ? "io.github.choitea.teakipedia" : "direct";
      var h = new URL(r).hostname.toLowerCase();
      if (!h || h === window.location.hostname) {
        return isAppLaunch() ? "io.github.choitea.teakipedia" : "direct";
      }
      /* 깃허브에서 들어온 방문은 방문수에는 세되 유입 경로는
         티키피디아로 직접 들어온 것으로 기록합니다(2026-12-25 CHOI 지시). */
      if (h === "github.com" || h.slice(-11) === ".github.com" || h.slice(-10) === ".github.io") return "direct";
      return h.slice(0, 100);
    } catch (e) {
      return isAppLaunch() ? "io.github.choitea.teakipedia" : "direct";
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
     언어 구분 없이 플랫폼 단위로 합쳐 아이콘 + 개수만 보여 줍니다.
     티키피디아 자체(direct·choitea.github.io·github.com)는 티키피디아 아이콘. */
  function refSvg(inner, color) {
    return '<svg class="ref-ico" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + "</svg>";
  }
  function refText(t, color, size) {
    return '<svg class="ref-ico" viewBox="0 0 24 24" aria-hidden="true"><text x="12" y="17.5" text-anchor="middle" font-size="' + (size || 15) + '" font-weight="800" fill="' + color + '" font-family="Arial,sans-serif">' + t + "</text></svg>";
  }
  var REF_ICONS = {
    teakipedia: '<img class="ref-ico ref-ico-img" src="icons/favicon.svg" alt="" aria-hidden="true">',
    youtube: refSvg('<rect x="2.5" y="6" width="19" height="12" rx="3.5" fill="#ff0000" stroke="none"/><path d="M10.2 9.4v5.2L14.8 12z" fill="#fff" stroke="none"/>', "#ff0000"),
    instagram: refSvg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="#e1306c" stroke="none"/>', "#e1306c"),
    threads: '<svg class="ref-ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="#000" stroke="rgba(255,255,255,.35)"/><text x="12" y="17.5" text-anchor="middle" font-size="15" font-weight="700" fill="#fff" font-family="Arial,sans-serif">@</text></svg>',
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
    bing: refText("B", "#008373", 16),
    yahoo: refText("Y!", "#6001d2", 13),
    duckduckgo: refText("D", "#de5833", 16),
    yandex: refText("Я", "#fc3f1d", 16),
    daum: refText("D", "#ffcd00", 16),
    sogou: refText("S", "#ff6a00", 16),
    ecosia: refText("E", "#008009", 16),
    brave: refText("B", "#fb542b", 16),
    qwant: refText("Q", "#5c97ff", 16),
    chatgpt: refText("AI", "#10a37f", 13),
    perplexity: refText("P", "#20808d", 16),
    gemini: refText("✦", "#4796e3", 16),
    claude: refText("C", "#d97757", 16),
    copilot: refText("Co", "#7719aa", 13),
    messenger: refText("M", "#0084ff", 16),
    kuaishou: refText("快", "#ff4906", 16),
    tumblr: refText("t", "#36465d", 16),
    mastodon: refText("M", "#6364ff", 16),
    bluesky: refText("B", "#0285ff", 16),
    vk: refText("VK", "#0077ff", 13),
    odnoklassniki: refText("OK", "#ee8208", 13),
    quora: refText("Q", "#b92b27", 16),
    medium: refText("M", "#000000", 16),
    substack: refText("S", "#ff6719", 16),
    spotify: refText("S", "#1db954", 16),
    vimeo: refText("V", "#1ab7ea", 16),
    zhihu: refText("知", "#0066ff", 16),
    toutiao: refText("头", "#f04142", 16),
    dcard: refText("D", "#006aa6", 16),
    lemon8: refText("L8", "#f5c518", 13),
    sharechat: refText("S", "#e91e63", 16),
    band: refText("B", "#21c531", 16),
    note: refText("n", "#41c9b4", 16),
    hatena: refText("B!", "#00a4de", 13),
    qq: refText("QQ", "#12b7f5", 13),
    viber: refText("V", "#7360f2", 16),
    zalo: refText("Z", "#0068ff", 16),
    signal: refText("S", "#3a76f0", 16),
    tistory: refText("T", "#eb531f", 16),
    googlenews: refText("G", "#4285f4", 16),
    flipboard: refText("F", "#e12828", 16),
    smartnews: refText("S", "#1e88e5", 16),
    applenews: refText("", "#fa2d48", 16),
    wikipedia: refText("W", "#636466", 16),
    producthunt: refText("P", "#da552f", 16),
    unknown: refSvg('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>', "currentColor")
  };
  /* 기록값(꼬리표 instagram/ko 또는 도메인 instagram.com 등)을 플랫폼 키로 바꿉니다 */
  function refPlatform(raw) {
    var v = String(raw || "direct").toLowerCase().trim();
    var slash = v.indexOf("/");
    if (slash >= 0) v = v.slice(0, slash); /* 꼬리표 언어(ko·zh-CN 등)는 표시에서 버리고 플랫폼만 남김 */
    if (!v || v === "direct" || v === "github.com" || v.slice(-11) === ".github.com" || v.indexOf("github.io") >= 0 || v.indexOf("teakipedia") >= 0) return { key: "teakipedia" };
    var rules = [
      ["gemini.google", "gemini"], ["news.google", "googlenews"], ["googlequicksearchbox", "google"],
      ["blog.naver", "blog"], ["cafe.naver", "blog"], ["jp.naver.line", "line"],
      ["com.zhiliaoapp", "tiktok"], ["musically", "tiktok"], ["ugc.trill", "tiktok"],
      ["ugc.aweme", "douyin"], ["facebook.orca", "messenger"], ["messenger.com", "messenger"],
      ["barcelona", "threads"], ["chat.openai", "chatgpt"], ["chatgpt", "chatgpt"],
      ["perplexity", "perplexity"], ["claude.ai", "claude"], ["copilot.microsoft", "copilot"],
      ["instagram", "instagram"], ["youtube", "youtube"], ["youtu.be", "youtube"],
      ["tiktok", "tiktok"], ["douyin", "douyin"], ["kuaishou", "kuaishou"],
      ["kwai", "kuaishou"], ["xiaohongshu", "xiaohongshu"], ["rednote", "xiaohongshu"],
      ["xingin", "xiaohongshu"], ["threads", "threads"], ["facebook", "facebook"],
      ["fb.com", "facebook"], ["naver", "naver"], ["daum", "daum"],
      ["google", "google"], ["bing", "bing"], ["yahoo", "yahoo"],
      ["duckduckgo", "duckduckgo"], ["yandex", "yandex"], ["sogou", "sogou"],
      ["ecosia", "ecosia"], ["brave.com", "brave"], ["qwant", "qwant"],
      ["kakao", "kakao"], ["band.us", "band"], ["whatsapp", "whatsapp"],
      ["wa.me", "whatsapp"], ["telegram", "telegram"], ["t.me", "telegram"],
      ["wechat", "wechat"], ["weixin", "wechat"], ["tencent.mm", "wechat"],
      ["qq.com", "qq"], ["viber", "viber"], ["zalo", "zalo"],
      ["signal", "signal"], ["line.me", "line"], ["pinterest", "pinterest"],
      ["pin.it", "pinterest"], ["reddit", "reddit"], ["redd.it", "reddit"],
      ["linkedin", "linkedin"], ["lnkd.in", "linkedin"], ["bilibili", "bilibili"],
      ["weibo", "weibo"], ["zhihu", "zhihu"], ["toutiao", "toutiao"],
      ["snapchat", "snapchat"], ["twitch", "twitch"], ["discord", "discord"],
      ["tumblr", "tumblr"], ["mastodon", "mastodon"], ["mstdn", "mastodon"],
      ["bsky.app", "bluesky"], ["bluesky", "bluesky"], ["vk.com", "vk"],
      ["vk.ru", "vk"], ["vkontakte", "vk"], ["ok.ru", "odnoklassniki"],
      ["quora", "quora"], ["medium.com", "medium"], ["substack", "substack"],
      ["spotify", "spotify"], ["vimeo", "vimeo"], ["dcard", "dcard"],
      ["lemon8", "lemon8"], ["sharechat", "sharechat"], ["note.com", "note"],
      ["hatena", "hatena"], ["tistory", "tistory"], ["flipboard", "flipboard"],
      ["smartnews", "smartnews"], ["apple.news", "applenews"], ["wikipedia", "wikipedia"],
      ["producthunt", "producthunt"], ["baidu", "baidu"], ["t.co", "x"],
      ["twitter", "x"], ["x.com", "x"]
    ];
    for (var i = 0; i < rules.length; i++) if (v.indexOf(rules[i][0]) >= 0) return { key: rules[i][1] };
    if (REF_ICONS[v]) return { key: v };
    return { key: "unknown", host: v.replace(/[<>&"]/g, "").split(".")[0].slice(0, 12) };
  }
  /* 푸터 통계 표 한 줄: 이름 | 숫자 | 나라들·경로 (2026-12-18 CHOI 그림 지시, 항목 사이는 가운뎃점 없이 띄움).
     네 줄 모두 같은 열 너비를 써서 줄간이 맞습니다. */
  function statRow(label, total, detail) {
    return '<span class="footer-stat-row"><span class="fs-label">' + label + '</span>' +
      '<span class="fs-num">' + total + '</span>' +
      '<span class="fs-detail">' + (detail || "") + "</span></span>";
  }
  /* 유입 경로별 개수(오늘·누적) — 모든 방문자에게 공개, 방문 통계 바로 밑에 아이콘으로 표시 (2026-12-18 CHOI 지시) */
  function fillReferrerLine(rpc, selector, label, expectedTotal) {
    return request("POST", rpc, {}, null, "return=representation").then(function (res) {
      if (!res || !res.ok || !res.data) return;
      var rows = Array.isArray(res.data) ? res.data : [];
      var merged = {}, order = [], sum = 0;
      for (var i = 0; i < rows.length; i++) {
        var p = refPlatform(rows[i].referrer);
        var mk = p.key + "|" + (p.host || "");
        if (!merged[mk]) { merged[mk] = { p: p, n: 0 }; order.push(mk); }
        /* 오늘 유입 RPC는 개수를 cnt로, 누적 RPC는 n으로 줍니다. 둘 다 읽습니다.
           (cnt를 못 읽어 오늘 유입이 전부 0으로 보이던 문제, 2026-12-15 CHOI 지적) */
        var cnt = Number(rows[i].n != null ? rows[i].n : rows[i].cnt || 0);
        merged[mk].n += cnt;
        sum += cnt;
      }
      /* 방문 1건마다 유입도 1건이어야 합니다. 유입 경로가 비어 집계에서 빠진
         방문(referrer 없음)은 직접 접속으로 보고 티키피디아 아이콘에 더해
         방문 합계(오늘·누적)와 유입 합계를 1:1로 맞춥니다. */
      if (expectedTotal != null && sum < expectedTotal) {
        if (!merged["teakipedia|"]) { merged["teakipedia|"] = { p: { key: "teakipedia" }, n: 0 }; order.push("teakipedia|"); }
        merged["teakipedia|"].n += expectedTotal - sum;
      }
      order.sort(function (a, b) { return merged[b].n - merged[a].n; });
      var parts = [], total = 0;
      for (var k = 0; k < order.length; k++) {
        var m = merged[order[k]];
        total += m.n;
        var sub = m.p.host ? '<span class="ref-lang">' + m.p.host + "</span>" : "";
        parts.push('<span class="ref-item">' + (REF_ICONS[m.p.key] || REF_ICONS.unknown) + sub + " " + m.n.toLocaleString() + "</span>");
      }
      /* 표 양식: 이름 | 숫자 | 경로 아이콘들 (2026-12-18 CHOI 그림 지시) */
      var html = statRow(label, total.toLocaleString(), parts.join(" &nbsp; "));
      var els = document.querySelectorAll(selector);
      for (var j = 0; j < els.length; j++) { els[j].innerHTML = html; els[j].hidden = false; }
    }).catch(function () {});
  }
  function fillReferrerStats() {
    if (!isConfigured()) return Promise.resolve();
    /* 누적 RPC가 아직 없으면(SQL 미실행) 누적 줄만 숨긴 채 오늘 줄은 그대로 표시.
       오늘 유입은 오늘 방문 합계(국가 표시 합계)와 1:1로 맞추기 위해
       방문 통계를 함께 읽어 기대 합계를 넘깁니다. */
    return request("POST", "rpc/visit_stats_v2", {}, null, "return=representation").then(function (res) {
      var expected = null, expectedTotal = null;
      if (res && res.ok && res.data) {
        expected = sumKnown(res.data.today_by_country, res.data.today);
        /* 누적 유입도 누적 방문 표시 숫자와 1:1로 맞춥니다. 유입 경로가
           기록되지 않은 옛 방문과의 차이는 전부 티키피디아 직접 접속으로
           보고 티키피디아 아이콘에 더합니다(2026-12-25 CHOI 지시). */
        expectedTotal = sumKnown(res.data.total_by_country, res.data.total);
      }
      return Promise.all([
        fillReferrerLine("rpc/referrer_stats", ".referrer-stats", footerLabel("footer.referrerToday","오늘 유입 경로"), expected),
        fillReferrerLine("rpc/referrer_stats_total", ".referrer-stats-total", footerLabel("footer.referrerTotal","누적 유입 경로"), expectedTotal)
      ]);
    }).catch(function () {
      return Promise.all([
        fillReferrerLine("rpc/referrer_stats", ".referrer-stats", footerLabel("footer.referrerToday","오늘 유입 경로")),
        fillReferrerLine("rpc/referrer_stats_total", ".referrer-stats-total", footerLabel("footer.referrerTotal","누적 유입 경로"))
      ]);
    });
  }

  /* 오프라인에서 연 웹·앱 방문은 기기에 잠시 담아 두고, 연결이 돌아오면
     서버에 올려 방문수에 합산합니다. 중복 규칙은 기존과 같아 실행 1회당
     1건만 담습니다. */
  var VISIT_QUEUE_KEY = "teafai.visitQueue.v1";
  var visitFlushPromise = null;
  function readVisitQueue() {
    try {
      var rows = JSON.parse(window.localStorage.getItem(VISIT_QUEUE_KEY) || "[]");
      return Array.isArray(rows) ? rows.slice(0, 20) : [];
    } catch (e) { return []; }
  }
  function writeVisitQueue(rows) {
    try {
      if (rows && rows.length) window.localStorage.setItem(VISIT_QUEUE_KEY, JSON.stringify(rows.slice(0, 20)));
      else window.localStorage.removeItem(VISIT_QUEUE_KEY);
    } catch (e) {}
  }
  function queueVisit(row) {
    var rows = readVisitQueue();
    rows.push({ lang: row.lang || null, referrer: row.referrer || "direct" });
    writeVisitQueue(rows);
  }
  function postVisit(row) {
    return request("POST", "visits", row, null, "return=minimal").then(function (res) {
      if (res && res.ok !== false) return res;
      if (res && res.mode === "network_error") return res;
      /* referrer 컬럼이 아직 없으면(SQL 미실행) 국가 기록은 살려서 재시도 */
      return request("POST", "visits", { lang: row.lang, country: row.country }, null, "return=minimal").then(function (res2) {
        if (res2 && res2.ok === false && res2.mode !== "network_error") {
          return request("POST", "visits", { lang: row.lang }, null, "return=minimal");
        }
        return res2;
      });
    });
  }
  function flushVisitQueue() {
    if (visitFlushPromise) return visitFlushPromise;
    var rows = readVisitQueue();
    if (!rows.length || !isConfigured()) return Promise.resolve();
    try { if (window.navigator && window.navigator.onLine === false) return Promise.resolve(); } catch (e) {}
    writeVisitQueue([]);
    var chain = Promise.resolve();
    rows.forEach(function (queued) {
      chain = chain.then(function () {
        return lookupCountry().then(function (country) {
          return postVisit({
            lang: queued.lang || null,
            country: country || "XX",
            referrer: queued.referrer || "direct"
          });
        }).then(function (res) {
          if (res && res.mode === "network_error") queueVisit(queued);
        });
      });
    });
    visitFlushPromise = chain.then(function () { visitFlushPromise = null; }, function () { visitFlushPromise = null; });
    return visitFlushPromise;
  }

  function recordVisit() {
    if (trackOptOut()) return Promise.resolve({ ok: true, skipped: "notrack" });
    /* 자동화 브라우저(점검 도구 등) 접속은 방문 통계에서 제외합니다 — 2026-12-09 CHOI 지시 */
    try { if (navigator.webdriver) return Promise.resolve({ ok: true, skipped: "automation" }); } catch (e) {}
    if (!isConfigured()) return Promise.resolve({ ok: false, mode: "local" });
    var lang = null;
    try { lang = window.localStorage.getItem("teafai.lang.v1"); } catch (e) {}
    if (lang) lang = String(lang).replace(/"/g, "").slice(0, 10) || null;
    /* 유입 경로는 도메인만 익명으로 기록합니다(2026-12-14 CHOI 지시).
       웹 직접 접속은 direct, 앱(TWA) 실행은 패키지명으로 남겨 둘 다
       같은 방문수에 합산합니다. */
    var queued = { lang: lang, referrer: utmTag() || referrerHost() };
    try {
      if (window.navigator && window.navigator.onLine === false) {
        queueVisit(queued);
        return Promise.resolve({ ok: true, queued: "offline" });
      }
    } catch (e) {}
    return flushVisitQueue().then(function () {
      return lookupCountry();
    }).then(function (country) {
      if (!country) country = "XX";
      var row = { lang: lang, country: country, referrer: queued.referrer };
      return postVisit(row).then(function (res) {
        if (res && res.mode === "network_error") queueVisit(queued);
        return res;
      });
    });
  }

  /* 방문 통계 — 하단 작은 글씨로 누적·오늘 방문 수를 채웁니다 */
  var VISIT_LABEL = {
    ko: ["누적 방문 국가", "오늘 방문 국가"], en: ["Total visits", "Today"],
    "zh-CN": ["累计访问", "今天"], "zh-TW": ["累計訪問", "今天"],
    ja: ["累計アクセス", "今日"], yue: ["累積訪問", "今日"],
    hi: ["कुल विज़िट", "आज"], es: ["Visitas totales", "Hoy"],
    ar: ["إجمالي الزيارات", "اليوم"], fr: ["Visites totales", "Aujourd'hui"],
    ru: ["Всего посещений", "Сегодня"], ind: ["Total kunjungan", "Hari ini"],
    tur: ["Toplam ziyaret", "Bugün"], vi: ["Tổng lượt truy cập", "Hôm nay"],
    th: ["เข้าชมทั้งหมด", "วันนี้"], ms: ["Jumlah lawatan", "Hari ini"],
    de: ["Besuche gesamt", "Heute"]
  };
  function footerLabel(key, fallback) {
    try {
      if (window.TEAFaiI18N && typeof window.TEAFaiI18N.t === "function") {
        var v = window.TEAFaiI18N.t(currentLang(), key);
        if (v && v !== key) return v;
      }
    } catch (e) {}
    return fallback;
  }
  function currentLang() {
    var lang = null;
    try { lang = window.localStorage.getItem("teafai.lang.v1"); } catch (e) {}
    return lang ? String(lang).replace(/"/g, "") : "ko";
  }
  /* 방문 국가는 국기 아이콘만 표시하고 국명·코드는 쓰지 않습니다(2026-12-14 CHOI 지시).
     국기 이모지는 윈도우 크롬에서 KR·CN 같은 글자로 보여서, 앱 국기 자산과
     인라인 SVG 국기로 표시합니다. */
  var FLAG_FILE = {
    KR: "ko", CN: "zh-CN", TW: "zh-TW", JP: "ja", DE: "de", FR: "fr", IT: "it",
    ES: "es", RU: "ru", NL: "nl", PL: "pl", DK: "da", SE: "sv", FI: "fi",
    TR: "tur", TH: "th", VN: "vi", ID: "ind", MY: "ms",
    MM: "my", KH: "km", MN: "mn", NP: "ne", LK: "si", IN: "hi", HK: "yue"
  };
  function fh3(a, b, c) { return '<rect width="30" height="6.7" fill="' + a + '"/><rect y="6.7" width="30" height="6.7" fill="' + b + '"/><rect y="13.3" width="30" height="6.7" fill="' + c + '"/>'; }
  function fv3(a, b, c) { return '<rect width="10" height="20" fill="' + a + '"/><rect x="10" width="10" height="20" fill="' + b + '"/><rect x="20" width="10" height="20" fill="' + c + '"/>'; }
  function fh2(a, b) { return '<rect width="30" height="10" fill="' + a + '"/><rect y="10" width="30" height="10" fill="' + b + '"/>'; }
  function fDisc(bg, disc) { return '<rect width="30" height="20" fill="' + bg + '"/><circle cx="15" cy="10" r="5" fill="' + disc + '"/>'; }
  function fNordic(bg, outer, inner) {
    return '<rect width="30" height="20" fill="' + bg + '"/><path d="M9 0h6v20H9zM0 7h30v6H0z" fill="' + outer + '"/><path d="M10.5 0h3v20h-3zM0 8.5h30v3H0z" fill="' + inner + '"/>';
  }
  function fCanton(bg) {
    return '<rect width="30" height="20" fill="' + bg + '"/><rect width="15" height="10" fill="#012169"/><path d="M0 0l15 10M15 0L0 10" stroke="#fff" stroke-width="2"/><path d="M6 0h3v10H6zM0 3.5h15v3H0z" fill="#fff"/><path d="M6.7 0h1.6v10H6.7zM0 4.2h15v1.6H0z" fill="#C8102E"/>';
  }
  function fStars(color, pts) {
    var s = "";
    for (var i = 0; i < pts.length; i++) s += '<circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="1.1" fill="' + color + '"/>';
    return s;
  }
  var FLAG_INLINE = {
    US: '<rect width="30" height="20" fill="#fff"/><path d="M0 0h30v1.6H0zM0 3.1h30v1.6H0zM0 6.2h30v1.6H0zM0 9.3h30v1.6H0zM0 12.4h30v1.6H0zM0 15.5h30v1.6H0zM0 18.6h30V20H0z" fill="#B22234"/><rect width="13" height="10.9" fill="#3C3B6E"/>' + fStars("#fff", [[2.5, 2.5], [6.5, 2.5], [10.5, 2.5], [2.5, 5.5], [6.5, 5.5], [10.5, 5.5], [2.5, 8.5], [6.5, 8.5], [10.5, 8.5]]),
    HK: '<rect width="30" height="20" fill="#DE2910"/><g fill="#fff"><ellipse cx="15" cy="6.2" rx="2.1" ry="3.8"/><ellipse cx="15" cy="6.2" rx="2.1" ry="3.8" transform="rotate(72 15 10)"/><ellipse cx="15" cy="6.2" rx="2.1" ry="3.8" transform="rotate(144 15 10)"/><ellipse cx="15" cy="6.2" rx="2.1" ry="3.8" transform="rotate(216 15 10)"/><ellipse cx="15" cy="6.2" rx="2.1" ry="3.8" transform="rotate(288 15 10)"/></g>',
    MO: '<rect width="30" height="20" fill="#067662"/><g fill="#fff"><ellipse cx="15" cy="7" rx="1.8" ry="3.2"/><ellipse cx="11.5" cy="9" rx="1.8" ry="3.2" transform="rotate(-40 11.5 9)"/><ellipse cx="18.5" cy="9" rx="1.8" ry="3.2" transform="rotate(40 18.5 9)"/><path d="M8 15h14l-2 2H10z"/></g>',
    CA: '<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#D80621"/><rect x="22.5" width="7.5" height="20" fill="#D80621"/><path d="M15 3l1.6 3.4 2.9-1.2-1 3.1 3 .4-2.4 2.2 1.4 2.6-3.2-.8-.6 3.3h-1.4l-.6-3.3-3.2.8 1.4-2.6L10.5 8.7l3-.4-1-3.1 2.9 1.2z" fill="#D80621"/>',
    SG: fh2("#EF3340", "#fff") + '<circle cx="7" cy="5" r="3" fill="#fff"/><circle cx="8.4" cy="5" r="2.6" fill="#EF3340"/>' + fStars("#fff", [[12, 3], [14.5, 4.5], [13.5, 7], [10.5, 7], [9.8, 4.5]]),
    GB: fCanton("#012169").replace('width="15" height="10"', 'width="30" height="20"').replace('M0 0l15 10M15 0L0 10', 'M0 0l30 20M30 0L0 20').replace('M6 0h3v10H6zM0 3.5h15v3H0z', 'M12.5 0h5v20h-5zM0 7.5h30v5H0z').replace('M6.7 0h1.6v10H6.7zM0 4.2h15v1.6H0z', 'M13.5 0h3v20h-3zM0 8.5h30v3H0z'),
    AU: fCanton("#00247D") + fStars("#fff", [[7.5, 15], [22, 4], [25, 8], [22, 12], [25.5, 15.5], [20, 16.5]]),
    NZ: fCanton("#00247D") + fStars("#CC142B", [[22, 4], [25, 8], [22, 12], [24, 16]]),
    FJ: fCanton("#68BFE5") + '<rect x="19" y="4" width="7" height="9" fill="#fff"/>',
    BR: '<rect width="30" height="20" fill="#009739"/><path d="M15 2.5L27 10 15 17.5 3 10z" fill="#FEDD00"/><circle cx="15" cy="10" r="4" fill="#012169"/><path d="M11.5 8.5c2.5 1.8 5 2 7.5.8" stroke="#fff" fill="none"/>',
    PT: '<rect width="12" height="20" fill="#046A38"/><rect x="12" width="18" height="20" fill="#DA291C"/><circle cx="12" cy="10" r="4" fill="#FFE900"/><circle cx="12" cy="10" r="2.2" fill="#DA291C"/>',
    CH: '<rect width="30" height="20" fill="#DA291C"/><path d="M13 4h4v4h4v4h-4v4h-4v-4H9V8h4z" fill="#fff"/>',
    AT: fh3("#ED2939", "#fff", "#ED2939"),
    BE: fv3("#000", "#FDDA24", "#EF3340"),
    IE: fv3("#169B62", "#fff", "#FF883E"),
    NO: fNordic("#BA0C2F", "#fff", "#00205B"),
    IS: fNordic("#02529C", "#fff", "#DC1E35"),
    FO: fNordic("#fff", "#ED2939", "#005EB8"),
    UA: fh2("#005BBB", "#FFD500"),
    AE: fh3("#00732F", "#fff", "#000") + '<path d="M0 0h9l-3 10 3 10H0z" fill="#FF0000"/>',
    LY: '<rect width="30" height="5" fill="#E70013"/><rect y="5" width="30" height="10" fill="#000"/><rect y="15" width="30" height="5" fill="#239E46"/><circle cx="14.2" cy="10" r="3.1" fill="#fff"/><circle cx="15.3" cy="10" r="2.6" fill="#000"/><path d="M18.6 8.2l.55 1.25 1.35.1-1.05.85.35 1.3-1.2-.75-1.2.75.35-1.3-1.05-.85 1.35-.1z" fill="#fff"/>',
    EG: fh3("#CE1126", "#fff", "#000") + '<rect x="13.5" y="8" width="3" height="4" fill="#C09300"/>',
    ZA: fh3("#E03C31", "#fff", "#001489") + '<path d="M0 0l11 10L0 20z" fill="#007749"/><path d="M0 2.5L8.5 10 0 17.5" stroke="#FFB81C" stroke-width="1.6" fill="none"/>',
    MX: fv3("#006847", "#fff", "#CE1126") + '<circle cx="15" cy="10" r="2.4" fill="#8C6A3F"/>',
    AR: fh3("#74ACDF", "#fff", "#74ACDF") + '<circle cx="15" cy="10" r="2" fill="#F6B40E"/>',
    PK: '<rect width="30" height="20" fill="#01411C"/><rect width="7.5" height="20" fill="#fff"/><circle cx="19" cy="10" r="5" fill="#fff"/><circle cx="20.8" cy="8.8" r="4.3" fill="#01411C"/><circle cx="23" cy="6" r="1.2" fill="#fff"/>',
    BD: fDisc("#006A4E", "#F42A41"),
    LA: '<rect width="30" height="5" fill="#CE1126"/><rect y="5" width="30" height="10" fill="#002868"/><rect y="15" width="30" height="5" fill="#CE1126"/><circle cx="15" cy="10" r="3.4" fill="#fff"/>',
    KZ: '<rect width="30" height="20" fill="#00AFCA"/><circle cx="16" cy="8" r="3.4" fill="#FEC50C"/><path d="M9 15c4-2.4 10-2.4 14 0l-2 2H11z" fill="#FEC50C"/><rect width="4" height="20" fill="#FEC50C" opacity="0.55"/>',
    UZ: '<rect width="30" height="6.4" fill="#0099B5"/><rect y="6.4" width="30" height="1" fill="#CE1126"/><rect y="7.4" width="30" height="5.2" fill="#fff"/><rect y="12.6" width="30" height="1" fill="#CE1126"/><rect y="13.6" width="30" height="6.4" fill="#1EB53A"/><circle cx="6" cy="3.2" r="2" fill="#fff"/><circle cx="6.8" cy="3.2" r="1.7" fill="#0099B5"/>',
    GR: '<rect width="30" height="20" fill="#0D5EAF"/><path d="M0 2.2h30v2.2H0zM0 6.7h30v2.2H0zM0 11.1h30v2.2H0zM0 15.6h30v2.2H0z" fill="#fff"/><rect width="11.1" height="11.1" fill="#0D5EAF"/><path d="M4.4 0h2.2v11.1H4.4zM0 4.4h11.1v2.2H0z" fill="#fff"/>',
    CZ: fh2("#fff", "#D7141A") + '<path d="M0 0l15 10L0 20z" fill="#11457E"/>',
    HU: fh3("#CE2939", "#fff", "#477050"),
    RO: fv3("#002B7F", "#FCD116", "#CE1126"),
    MD: fv3("#0046AE", "#FFD200", "#CC092F"),
    AD: fv3("#0018A8", "#FEDF00", "#D50032"),
    BG: fh3("#fff", "#00966E", "#D62612"),
    HR: fh3("#E8112D", "#fff", "#003087") + '<rect x="13" y="7.5" width="4" height="5" fill="#E8112D"/>',
    RS: fh3("#C6363C", "#0C4076", "#fff"),
    SK: fh3("#fff", "#0B4EA2", "#EE1C25"),
    SI: fh3("#fff", "#005DA4", "#ED1C24"),
    LT: fh3("#FDB913", "#006A44", "#C1272D"),
    LV: '<rect width="30" height="8" fill="#9E3039"/><rect y="8" width="30" height="4" fill="#fff"/><rect y="12" width="30" height="8" fill="#9E3039"/>',
    EE: fh3("#0072CE", "#000", "#fff"),
    MT: '<rect width="15" height="20" fill="#fff"/><rect x="15" width="15" height="20" fill="#CF142B"/><rect x="2" y="2" width="4" height="4" fill="#A7A9AC"/>',
    CY: '<rect width="30" height="20" fill="#fff"/><path d="M10 5l7-1 4 4-2 5-6 2-4-4z" fill="#D57800"/>',
    QA: '<rect width="30" height="20" fill="#8A1538"/><path d="M0 0h9l2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2H0z" fill="#fff"/>',
    BH: '<rect width="30" height="20" fill="#CE1126"/><path d="M0 0h9l2 2.5-2 2.5 2 2.5-2 2.5 2 2.5-2 2.5 2 2.5H0z" fill="#fff"/>',
    KW: fh3("#007A3D", "#fff", "#CE1126") + '<path d="M0 0h8L4 10l4 10H0z" fill="#000"/>',
    OM: fh3("#fff", "#EF3340", "#009639") + '<rect width="7.5" height="20" fill="#EF3340"/>',
    JO: fh3("#000", "#fff", "#007A3D") + '<path d="M0 0l12 10L0 20z" fill="#CE1126"/>',
    PS: fh3("#000", "#fff", "#007A3D") + '<path d="M0 0l12 10L0 20z" fill="#EE1C25"/>',
    LB: '<rect width="30" height="5" fill="#ED1C24"/><rect y="5" width="30" height="10" fill="#fff"/><rect y="15" width="30" height="5" fill="#ED1C24"/><path d="M15 6l3 5h-2l2.5 3h-7L14 11h-2z" fill="#00A651"/>',
    IQ: fh3("#CE1126", "#fff", "#000") + '<rect x="11" y="8.6" width="8" height="2.8" fill="#007A3D"/>',
    YE: fh3("#CE1126", "#fff", "#000"),
    SY: fh3("#CE1126", "#fff", "#000") + fStars("#007A3D", [[12, 10], [18, 10]]),
    MA: '<rect width="30" height="20" fill="#C1272D"/><path d="M15 6l1.2 3.7H20l-3 2.2 1.1 3.6-3.1-2.2-3.1 2.2L13 11.9 10 9.7h3.8z" fill="none" stroke="#006233" stroke-width="1"/>',
    DZ: '<rect width="15" height="20" fill="#006233"/><rect x="15" width="15" height="20" fill="#fff"/><circle cx="15" cy="10" r="4.6" fill="#D21034"/><circle cx="16.6" cy="10" r="3.9" fill="#fff"/><circle cx="16.6" cy="10" r="3.9" fill="#006233" opacity="0.25"/>',
    TN: '<rect width="30" height="20" fill="#E70013"/><circle cx="15" cy="10" r="5.4" fill="#fff"/><circle cx="15" cy="10" r="4.2" fill="#E70013"/><circle cx="16.6" cy="10" r="3.5" fill="#fff"/>',
    KE: fh3("#000", "#BB0000", "#006600") + '<ellipse cx="15" cy="10" rx="3" ry="6" fill="#BB0000" stroke="#fff"/>',
    NG: fv3("#008751", "#fff", "#008751"),
    GH: fh3("#CE1126", "#FCD116", "#006B3F") + '<path d="M15 7l.9 2.8h2.9l-2.4 1.7.9 2.8-2.3-1.7-2.3 1.7.9-2.8-2.4-1.7h2.9z" fill="#000"/>',
    ET: fh3("#078930", "#FCDD09", "#DA121A") + '<circle cx="15" cy="10" r="3.6" fill="#0F47AF"/>',
    CL: '<rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#D52B1E"/><rect width="10" height="10" fill="#0039A6"/><circle cx="5" cy="5" r="1.8" fill="#fff"/>',
    PE: fv3("#D91023", "#fff", "#D91023"),
    CO: '<rect width="30" height="10" fill="#FCD116"/><rect y="10" width="30" height="5" fill="#003893"/><rect y="15" width="30" height="5" fill="#CE1126"/>',
    VE: fh3("#FCD116", "#00247D", "#CF142B") + fStars("#fff", [[11, 10], [15, 8.6], [19, 10]]),
    CU: '<rect width="30" height="20" fill="#002A8F"/><path d="M0 4h30v4H0zM0 12h30v4H0z" fill="#fff"/><path d="M0 0l13 10L0 20z" fill="#CF142B"/><circle cx="4.5" cy="10" r="1.6" fill="#fff"/>',
    PR: '<rect width="30" height="20" fill="#EF3340"/><path d="M0 4h30v4H0zM0 12h30v4H0z" fill="#fff"/><path d="M0 0l13 10L0 20z" fill="#0050F0"/><circle cx="4.5" cy="10" r="1.6" fill="#fff"/>',
    DO: '<rect width="30" height="20" fill="#002D62"/><path d="M13 0h4v20h-4zM0 8h30v4H0z" fill="#fff"/><rect x="17" width="13" height="8" fill="#CE1126"/><rect y="12" width="13" height="8" fill="#CE1126"/>',
    JM: '<rect width="30" height="20" fill="#009B3A"/><path d="M0 0l30 20M30 0L0 20" stroke="#FED100" stroke-width="3.4"/><path d="M0 0l11 10L0 20zM30 0L19 10l11 10z" fill="#000"/>',
    PG: '<path d="M0 20L30 0v20z" fill="#CE1126"/><path d="M0 0h30L0 20z" fill="#000"/>' + fStars("#fff", [[7, 5], [11, 8], [6, 11]]) + '<path d="M19 13c2-3 5-4 8-3-1 3-4 5-8 3z" fill="#FCD116"/>',
    BN: '<rect width="30" height="20" fill="#F7E017"/><path d="M0 5L30 15v5L0 10z" fill="#000"/><path d="M0 10L30 20h-6L0 14z" fill="#fff"/><circle cx="15" cy="10" r="2.6" fill="#CF1126"/>',
    BT: '<path d="M0 0h30L0 20z" fill="#FFD520"/><path d="M30 0v20H0z" fill="#FF4E12"/><path d="M11 12c3-4 7-5 10-3-2 3-6 5-10 3z" fill="#fff"/>',
    MV: '<rect width="30" height="20" fill="#D21034"/><rect x="6" y="4" width="18" height="12" fill="#007E3A"/><circle cx="15" cy="10" r="3.4" fill="#fff"/><circle cx="16.4" cy="10" r="2.9" fill="#007E3A"/>',
    AF: fv3("#000", "#D32011", "#007A36") + '<circle cx="15" cy="10" r="3" fill="#fff"/>',
    GE: '<rect width="30" height="20" fill="#fff"/><path d="M13 0h4v20h-4zM0 8h30v4H0z" fill="#FF0000"/>' + fStars("#FF0000", [[6, 4], [24, 4], [6, 16], [24, 16]]),
    AM: fh3("#D90012", "#0033A0", "#F2A800"),
    AZ: fh3("#00B5E2", "#EF3340", "#509E2F") + '<circle cx="14" cy="10" r="2.8" fill="#fff"/><circle cx="15.2" cy="10" r="2.4" fill="#EF3340"/>',
    BY: '<rect width="30" height="13.3" fill="#D22730"/><rect y="13.3" width="30" height="6.7" fill="#007C30"/><rect width="4" height="20" fill="#fff"/>',
    AL: '<rect width="30" height="20" fill="#E41E20"/><path d="M15 4l2 3 4-2-1.5 4L23 8l-2.5 3.5L24 14l-4.5-.5L18 17l-3-2.5L12 17l-1.5-3.5L6 14l3.5-2.5L7 8l3.5 1L9 5l4 2z" fill="#000"/>',
    MK: '<rect width="30" height="20" fill="#D20000"/><circle cx="15" cy="10" r="3.4" fill="#FFE600"/><path d="M15 0l1.6 6.5h-3.2zM15 20l-1.6-6.5h3.2zM0 10l6.5-1.6v3.2zM30 10l-6.5 1.6v-3.2z" fill="#FFE600"/>',
    BA: '<rect width="30" height="20" fill="#002395"/><path d="M11 0h13L11 20z" fill="#FECB00"/>' + fStars("#fff", [[8, 3], [8, 8], [8, 13], [8, 18]]),
    ME: '<rect width="30" height="20" fill="#C40308"/><rect x="1.4" y="1.4" width="27.2" height="17.2" fill="none" stroke="#D3AE3B" stroke-width="1.4"/><circle cx="15" cy="10" r="3.6" fill="#D3AE3B"/>',
    XK: '<rect width="30" height="20" fill="#244AA5"/><path d="M12 6l7 2-1 7-5 1-3-4z" fill="#D0A650"/>' + fStars("#fff", [[9, 4], [13, 3.4], [17, 3.4], [21, 4]]),
    MC: fh2("#CE1126", "#fff"),
    LI: fh2("#002B7F", "#CE1126") + '<rect x="3.5" y="2.5" width="4.5" height="3.4" fill="#FFD83D"/>',
    SM: fh2("#fff", "#5EB6E4") + '<circle cx="15" cy="10" r="2.6" fill="#D4A017"/>',
    VA: '<rect width="15" height="20" fill="#fff"/><rect x="15" width="15" height="20" fill="#FFE000"/>',
    GL: fh2("#fff", "#D00C33") + '<path d="M4 10a4.5 4.5 0 0 1 9 0z" fill="#D00C33"/><path d="M4 10a4.5 4.5 0 0 0 9 0z" fill="#fff"/>',
    LK: '<rect width="30" height="20" fill="#8D153A"/><rect width="5" height="20" fill="#00534E"/><rect x="5" width="5" height="20" fill="#EB7400"/><rect x="10" width="1.6" height="20" fill="#FFBE29"/><circle cx="20.5" cy="10" r="3.6" fill="#FFBE29"/>',
    PH: '<rect width="30" height="10" fill="#0038A8"/><rect y="10" width="30" height="10" fill="#CE1126"/><path d="M0 0l13 10L0 20z" fill="#fff"/><circle cx="4.5" cy="10" r="2" fill="#FCD116"/>',
    IR: fh3("#239F40", "#fff", "#DA0000") + '<circle cx="15" cy="10" r="2.2" fill="#DA0000"/>',
    IL: '<rect width="30" height="20" fill="#fff"/><rect y="3" width="30" height="3" fill="#0038B8"/><rect y="14" width="30" height="3" fill="#0038B8"/><path d="M15 7l2.6 4.5H12.4zM15 13l-2.6-4.5h5.2z" fill="none" stroke="#0038B8" stroke-width="0.9"/>'
  };
  var FLAG_FALLBACK = '<svg class="visit-flag-img" viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#8a8f98"/><path d="M7 3v14" stroke="#5c6068" stroke-width="2"/><path d="M7 3.5h13l-3 3.5 3 3.5H7z" fill="#c9ccd1"/></svg>';
  window.__teafaiFlagFallback = FLAG_FALLBACK;
  function flagIcon(code) {
    if (!/^[A-Z]{2}$/.test(code || "")) return FLAG_FALLBACK;
    if (FLAG_FILE[code]) return '<img class="visit-flag-img" src="icons/flags/' + FLAG_FILE[code] + '.svg" alt="" aria-hidden="true" onerror="this.outerHTML=window.__teafaiFlagFallback">';
    if (FLAG_INLINE[code]) return '<svg class="visit-flag-img" viewBox="0 0 30 20" aria-hidden="true">' + FLAG_INLINE[code] + "</svg>";
    return FLAG_FALLBACK;
  }
  function countrySuffix(list) {
    var rows = (list || []).slice();
    var kr = 0;
    for (var i = rows.length - 1; i >= 0; i--) {
      if (rows[i].country === "KR") { kr = Number(rows[i].n || 0); rows.splice(i, 1); }
      else if (!rows[i].country || rows[i].country === "XX") { rows.splice(i, 1); }
    }
    var parts = [flagIcon("KR") + " " + kr.toLocaleString()];
    for (var j = 0; j < rows.length; j++) parts.push(flagIcon(rows[j].country) + " " + Number(rows[j].n || 0).toLocaleString());
    return parts.join(" &nbsp; ");
  }
  function sumKnown(list, fallback) {
    if (!list) return Number(fallback || 0);
    var s = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].country && list[i].country !== "XX") s += Number(list[i].n || 0);
    }
    return s;
  }
  /* 방문수(오늘·누적, 국가별)는 모든 방문자에게 공개합니다(2026-12-23 CHOI 지시). */
  function fillVisitStats() {
    if (!isConfigured()) return Promise.resolve();
    return request("POST", "rpc/visit_stats_v2", {}, null, "return=representation").then(function (res) {
      if (!res || !res.ok || !res.data) throw new Error("v2");
      var lab = [footerLabel("footer.visitTotal", (VISIT_LABEL[currentLang()]||VISIT_LABEL.en)[0]), footerLabel("footer.visitToday", (VISIT_LABEL[currentLang()]||VISIT_LABEL.en)[1])];
      var html = statRow(lab[1], sumKnown(res.data.today_by_country, res.data.today).toLocaleString(), countrySuffix(res.data.today_by_country)) +
        statRow(lab[0], sumKnown(res.data.total_by_country, res.data.total).toLocaleString(), countrySuffix(res.data.total_by_country));
      var els = document.querySelectorAll(".visit-stats");
      for (var i = 0; i < els.length; i++) { els[i].innerHTML = html; els[i].hidden = false; }
    }).catch(function () {
      return request("POST", "rpc/visit_stats", {}, null, "return=representation").then(function (res) {
        if (!res || !res.ok || !res.data) return;
        var lab = [footerLabel("footer.visitTotal", (VISIT_LABEL[currentLang()]||VISIT_LABEL.en)[0]), footerLabel("footer.visitToday", (VISIT_LABEL[currentLang()]||VISIT_LABEL.en)[1])];
        var html = statRow(lab[1], Number(res.data.today || 0).toLocaleString(), "") +
          statRow(lab[0], Number(res.data.total || 0).toLocaleString(), "");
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

  /* ---------- 커뮤니티 댓글·추천 ----------
     표·함수는 supabase/community_comments_reactions.sql 로 만듭니다.
     아직 적용 전이면 실패를 돌려주고 앱은 기기 기록으로 계속 동작합니다. */
  function fetchComments(postId) {
    return request("POST", "rpc/list_community_comments",
      { p_post: String(postId || "") }, null, "return=representation");
  }
  function submitComment(comment) {
    var c = comment || {};
    return request("POST", "rpc/add_community_comment", {
      p_client_id: String(c.id || ""),
      p_post: String(c.postId || ""),
      p_nickname: String(c.nickname || "").slice(0, 20),
      p_body: String(c.body || "").slice(0, 300),
      p_lang: String(c.lang || "ko")
    }, null, "return=representation");
  }
  function fetchCommentCounts() {
    return request("POST", "rpc/community_comment_counts", {}, null, "return=representation");
  }
  function adminDeleteComment(clientId, code) {
    return request("POST", "rpc/admin_delete_comment",
      { p_client_id: String(clientId || ""), p_code: String(code || "") },
      null, "return=representation").then(function (res) {
        return !!(res && res.ok && res.data === true);
      });
  }
  /* 본인 댓글 삭제 토큰 등록·삭제 (supabase/community_own_delete.sql) */
  function registerCommentOwner(clientId, token) {
    return request("POST", "rpc/register_comment_owner",
      { p_client_id: String(clientId || ""), p_token: String(token || "") },
      null, "return=representation").then(function (res) {
        return !!(res && res.ok && res.data === true);
      });
  }
  function deleteOwnComment(clientId, token) {
    return request("POST", "rpc/delete_own_comment",
      { p_client_id: String(clientId || ""), p_token: String(token || "") },
      null, "return=representation").then(function (res) {
        return !!(res && res.ok && res.data === true);
      });
  }
  function setReaction(postId, kind, device, on) {
    return request("POST", "rpc/set_community_reaction", {
      p_post: String(postId || ""),
      p_kind: kind === "help" ? "help" : "like",
      p_device: String(device || ""),
      p_on: !!on
    }, null, "return=representation");
  }
  function fetchReactionCounts() {
    return request("POST", "rpc/community_reaction_counts", {}, null, "return=representation");
  }

  /* ---------- 증정 코드 사용 익명 건수 ----------
     코드 해시(이미 앱 파일에 공개된 값)와 종류만 기록합니다(supabase/gift_code_uses.sql).
     이메일·기기 정보는 보내지 않으며, 같은 코드는 해시가 같아 1건으로만 셉니다.
     표·함수가 아직 없으면 실패해도 코드 적용 자체는 막지 않습니다. */
  function recordGiftCodeUse(hash, kind) {
    return request(
      "POST",
      "rpc/record_gift_code_use",
      { p_hash: String(hash || ""), p_kind: kind === "week" ? "week" : "gift" },
      null,
      "return=minimal"
    ).catch(function () { return { ok: false }; });
  }
  /* 화면에 현재 저장 위치를 알려 줄 문구용 */
  function mode() {
    return isConfigured() ? "server" : "local";
  }

  try {
    recordVisit().then(function () { fillVisitStats(); fillReferrerStats(); });
    /* 오프라인 방문이 담겨 있으면 연결이 돌아올 때 올려 합산합니다. */
    window.addEventListener("online", function () {
      flushVisitQueue().then(function () { fillVisitStats(); fillReferrerStats(); });
    });
    /* 뒤로 가기 캐시에서 화면이 되살아난 경우도 새 방문으로 셉니다. */
    window.addEventListener("pageshow", function (event) {
      if (event && event.persisted) {
        recordVisit().then(function () { fillVisitStats(); fillReferrerStats(); });
      }
    });
  } catch (e) {}

  /* ---------- 공지 푸시 (2026-12-30) ----------
     운영자 공지글만 푸시로 갑니다. 구독 등록/해제는 서버 함수로만
     하고, 발송은 Edge Function 이 관리자 코드와 공지글을 확인한
     뒤에만 합니다. */
  /* 공개키는 서버 함수가 내려줍니다. 키 쌍은 서버가 생성해
     개인키는 외부에서 읽을 수 없는 표에 보관합니다. */
  function fetchVapidPublicKey() {
    if (!isConfigured()) return Promise.resolve("");
    return fetch(String(cfg().url).replace(/\/+$/, "") + "/functions/v1/send-notice-push", {
      method: "POST",
      headers: headers({}),
      body: JSON.stringify({ action: "public_key" })
    }).then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) { return data && data.public_key ? String(data.public_key) : ""; })
      .catch(function () { return ""; });
  }

  function registerPushSubscription(sub, lang) {
    var j = sub && typeof sub.toJSON === "function" ? sub.toJSON() : sub;
    if (!j || !j.endpoint || !j.keys) return Promise.resolve(false);
    return request("POST", "rpc/register_push_subscription", {
      p_endpoint: String(j.endpoint),
      p_p256dh: String(j.keys.p256dh || ""),
      p_auth: String(j.keys.auth || ""),
      p_lang: String(lang || "ko")
    }, null, "return=representation").then(function (res) {
      return !!(res && res.ok && res.data === true);
    });
  }

  function unregisterPushSubscription(endpoint) {
    return request("POST", "rpc/unregister_push_subscription", {
      p_endpoint: String(endpoint || "")
    }, null, "return=representation").then(function (res) {
      return !!(res && res.ok && res.data === true);
    });
  }

  /* 공지글을 올린 관리자 기기에서만 부릅니다. 서버가 코드와
     post_type=notice 를 다시 확인하므로 일반 글은 보내지지 않습니다. */
  function sendNoticePush(clientId, code) {
    if (!isConfigured() || !clientId || !code) return Promise.resolve(false);
    return fetch(String(cfg().url).replace(/\/+$/, "") + "/functions/v1/send-notice-push", {
      method: "POST",
      headers: headers({}),
      body: JSON.stringify({ client_id: String(clientId), code: String(code) })
    }).then(function (res) { return res.ok; }).catch(function () { return false; });
  }


  return {
    isConfigured: isConfigured,
    mode: mode,
    recordVisit: recordVisit,
    fillVisitStats: fillVisitStats,
    fillReferrerStats: fillReferrerStats,
    lookupCountry: lookupCountry,
    submitPost: submitPost,
    fetchPosts: fetchPosts,
    submitReport: submitReport,
    reportRow: reportRow,
    submitApplication: submitApplication,
    uploadBizCert: uploadBizCert,
    uploadShopPhoto: uploadShopPhoto,
    uploadShopLogo: uploadShopLogo,
    submitTeaBag: submitTeaBag,
    submitShopUpload: submitShopUpload,
    submitMakerProduct: submitMakerProduct,
    uploadProductPhoto: uploadProductPhoto,
    uploadPostPhoto: uploadPostPhoto,
    postPhotoUrl: postPhotoUrl,
    setTeaMark: setTeaMark,
    fetchTeaMarkCounts: fetchTeaMarkCounts,
    recordGiftCodeUse: recordGiftCodeUse,
    fetchComments: fetchComments,
    submitComment: submitComment,
    fetchCommentCounts: fetchCommentCounts,
    adminDeleteComment: adminDeleteComment,
    registerCommentOwner: registerCommentOwner,
    deleteOwnComment: deleteOwnComment,
    setReaction: setReaction,
    fetchReactionCounts: fetchReactionCounts,
    checkAdminCode: checkAdminCode,
    adminDeletePost: adminDeletePost,
    adminUpdatePost: adminUpdatePost,
    registerPostOwner: registerPostOwner,
    updateOwnPost: updateOwnPost,
    deleteOwnPost: deleteOwnPost,
    fetchVapidPublicKey: fetchVapidPublicKey,
    registerPushSubscription: registerPushSubscription,
    unregisterPushSubscription: unregisterPushSubscription,
    sendNoticePush: sendNoticePush,
    postRow: postRow,
    applicationRow: applicationRow
  };
})();
