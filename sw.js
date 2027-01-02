/* 티키피디아 서비스 워커 — 앱 껍데기를 캐시해 오프라인에서도 열립니다
   (온라인일 때는 네트워크를 먼저 보고, 새 파일이 오면 캐시를 갱신합니다.
    data/ 아래 파트너·추천 데이터는 캐시를 먼저 주고 뒤에서 갱신하는
    stale-while-revalidate 로 두어, 앱을 다시 설치하지 않아도 내용이 바뀝니다) */
var CACHE = "teafai-v2363";
var DATA_PREFIX = "data/";
/* 배포로 CACHE가 바뀌어도 지우지 않는 런타임 캐시 — 언어팩·지연 로딩 파일이
   배포마다 다시 받아지지 않게 따로 둡니다 */
var RUNTIME = "teafai-runtime-v1";
var ASSETS = [
  "./",
  "./index.html",
  "./offline.html",
  "./styles.css?v=1327",
  "./manifest.webmanifest",
  "./icons/logo_teakipedia.svg",
  "./images/latte-teahouse.svg"
];

/* 이전 캐시에 이미 있는 버전 파일은 네트워크로 다시 받지 않고
   런타임 캐시로 옮겨 둡니다. 배포마다 큰 파일을 재다운로드하지 않기 위해서입니다. */
var MIGRATE = [
  "./i18n.js?v=1278",
  "./supabase-adapter.js?v=1187",
  "./data.js?v=1988",
  "./overlay-teas.js?v=5",
  "./sensory.js?v=13",
  "./features.js?v=1070",
  "./app.js?v=1395",
  "./quotes.js?v=3"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    Promise.all([
      caches.open(CACHE).then(function (cache) {
        return Promise.all(
          ASSETS.map(function (asset) {
            if (asset.indexOf("?v=") >= 0) {
              return caches.match(asset).then(function (hit) {
                return hit ? cache.put(asset, hit) : cache.add(asset);
              });
            }
            return fetch(asset, { cache: "no-store" })
              .then(function (res) {
                if (res && res.status === 200) return cache.put(asset, res);
                return cache.add(asset);
              })
              .catch(function () { return cache.add(asset); });
          })
        );
      }),
      caches.open(RUNTIME).then(function (runtime) {
        return Promise.all(
          MIGRATE.map(function (asset) {
            return caches.match(asset).then(function (hit) {
              return hit ? runtime.put(asset, hit) : null;
            });
          })
        );
      })
    ]).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches
      .keys()
      .then(function (keys) {
        return Promise.all(
          keys.map(function (key) {
            if (key !== CACHE && key !== RUNTIME) return caches.delete(key);
            return null;
          })
        );
      })
      .then(function () {
        return Promise.all([caches.open(CACHE), caches.open(RUNTIME)])
          .then(function (stores) {
            return stores[0].match("./index.html").then(function (shell) {
              if (shell) return stores[1].put("./index.html", shell.clone());
              return null;
            });
          })
          .catch(function () { return null; });
      })
      .then(function () {
        return self.clients.claim();
      })
  );
});

self.addEventListener("message", function (event) {
  if (event.data === "skip-waiting") self.skipWaiting();
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;

  var url;
  try {
    url = new URL(req.url);
  } catch (e) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  // 파트너·추천 데이터는 stale-while-revalidate (프리캐시에는 넣지 않습니다)
  if (url.pathname.indexOf(DATA_PREFIX) >= 0) {
    event.respondWith(
      caches.open(RUNTIME).then(function (cache) {
        return cache.match(req).then(function (hit) {
          var fresh = fetch(req, { cache: "no-store" })
            .then(function (res) {
              if (res && res.status === 200 && res.type === "basic") cache.put(req, res.clone());
              return res;
            })
            .catch(function () {
              return hit || Response.error();
            });
          if (hit) {
            event.waitUntil(fresh);
            return hit;
          }
          return fresh;
        });
      })
    );
    return;
  }

  // 버전 쿼리(?v=)가 붙은 파일은 내용이 바뀌면 숫자가 바뀌므로
  // 캐시를 먼저 주어 재방문 때 네트워크 확인 없이 바로 뜨게 합니다.
  if (url.searchParams.has("v")) {
    event.respondWith(
      caches.match(req).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (res) {
          if (res && res.status === 200 && res.type === "basic") {
            var copy = res.clone();
            caches.open(RUNTIME).then(function (cache) { cache.put(req, copy); });
          }
          return res;
        });
      })
    );
    return;
  }

  // 언어팩·지연 로딩 파일은 캐시를 먼저 주고 뒤에서 갱신합니다.
  // 프리캐시에는 없으며, 런타임 캐시에 남아 배포가 잦아도 다시 받지 않습니다.
  if (/\/(data_[a-z-]+|reading([_-][a-z0-9-]+)?|culture|glossary)\.js$/.test(url.pathname)) {
    event.respondWith(
      caches.open(RUNTIME).then(function (cache) {
        return cache.match(req).then(function (hit) {
          var fresh = fetch(req, { cache: "default" })
            .then(function (res) {
              if (res && res.status === 200 && res.type === "basic") cache.put(req, res.clone());
              return res;
            })
            .catch(function () {
              return hit || Response.error();
            });
          if (hit) {
            event.waitUntil(fresh);
            return hit;
          }
          return fresh;
        });
      })
    );
    return;
  }

  // 목록 썸네일과 상세 큰 사진은 캐시를 먼저 주고 뒤에서 갱신합니다. 한 번 받은 사진은
  // 재방문 때 네트워크를 기다리지 않고 바로 뜨고, 배포가 있어도 런타임
  // 캐시에 남아 다시 받지 않습니다.
  if (url.pathname.indexOf("/images/teas-thumb/") >= 0 || url.pathname.indexOf("/images/teas/") >= 0) {
    event.respondWith(
      caches.open(RUNTIME).then(function (cache) {
        return cache.match(req).then(function (hit) {
          var fresh = fetch(req, { cache: "default" })
            .then(function (res) {
              if (res && res.status === 200 && res.type === "basic") cache.put(req, res.clone());
              return res;
            })
            .catch(function () {
              return hit || Response.error();
            });
          if (hit) {
            event.waitUntil(fresh);
            return hit;
          }
          return fresh;
        });
      })
    );
    return;
  }

  // 첫 화면(껍데기)은 온라인일 때 네트워크를 먼저 봐서 웹과 앱이 같은
  // 최신 화면을 보여 줍니다. 오프라인이면 캐시된 껍데기로 엽니다.
  var scopePath = new URL(self.registration.scope).pathname;
  if (
    req.mode === "navigate" &&
    (url.pathname === scopePath || url.pathname === scopePath + "index.html")
  ) {
    event.respondWith(
      caches.open(RUNTIME).then(function (runtime) {
        return runtime.match("./index.html").then(function (hit) {
          var fresh = fetch(req, { cache: "no-cache" })
            .then(function (res) {
              if (res && res.status === 200 && res.type === "basic") {
                runtime.put("./index.html", res.clone());
              }
              return res;
            })
            .catch(function () {
              if (hit) return hit;
              return caches.match("./index.html").then(function (shell) {
                return shell || caches.match("./offline.html");
              });
            });
          return fresh;
        });
      })
    );
    return;
  }

  // 아이콘·국기·개인정보처리방침처럼 거의 바뀌지 않는 파일은 캐시를 먼저
  // 주고 뒤에서 갱신합니다. 프리캐시에는 넣지 않아 배포마다 다시 받지 않습니다.
  if (
    url.pathname.indexOf("/icons/") >= 0 ||
    /\/(privacy\.html|manifest\.webmanifest)$/.test(url.pathname)
  ) {
    event.respondWith(
      caches.open(RUNTIME).then(function (cache) {
        return cache.match(req).then(function (hit) {
          var fresh = fetch(req, { cache: "default" })
            .then(function (res) {
              if (res && res.status === 200 && res.type === "basic") cache.put(req, res.clone());
              return res;
            })
            .catch(function () {
              return hit || Response.error();
            });
          if (hit) {
            event.waitUntil(fresh);
            return hit;
          }
          return fresh;
        });
      })
    );
    return;
  }

  // 그 밖의 버전 없는 앱 파일은 네트워크 먼저, 실패하면 캐시.
  // 지연 로딩 파일(culture·glossary·reading·언어팩)도 여기서 캐시되어
  // 한 번 받은 뒤에는 오프라인·재방문에서 그대로 동작합니다.
  event.respondWith(
    fetch(req, { cache: "no-cache" })
      .then(function (res) {
        if (res && res.status === 200 && res.type === "basic") {
          var copy = res.clone();
          caches.open(RUNTIME).then(function (cache) {
            cache.put(req, copy);
          });
        }
        return res;
      })
      .catch(function () {
        return caches.match(req).then(function (hit) {
          if (hit) return hit;
          if (req.mode === "navigate") {
            return caches.match("./index.html").then(function (shell) {
              return shell || caches.match("./offline.html");
            });
          }
          return Response.error();
        });
      })
  );
});

/* 타이머 완료 알림을 누르면 앱으로 돌아옵니다 */
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ("focus" in list[i]) return list[i].focus();
      }
      return clients.openWindow("./");
    })
  );
});

/* 공지 푸시 — 운영자 공지글만 서버에서 보냅니다 (2026-12-30) */
self.addEventListener("push", function (event) {
  var data = {};
  try { data = event.data ? event.data.json() : {}; } catch (e) {}
  var title = data.title || "티키피디아 공지";
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || "",
      icon: "./icons/logo_teakipedia.svg",
      badge: "./icons/logo_teakipedia.svg",
      tag: data.tag || "teakipedia-notice",
      data: { url: data.url || "/#community" }
    })
  );
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url) || "/#community";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ("focus" in list[i]) {
          if ("navigate" in list[i]) list[i].navigate(url).catch(function () {});
          return list[i].focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
