#!/usr/bin/env node
/* 티키피디아 검색용 정적 페이지 생성기
   차·다류·차 상식·용어사전·읽을거리·메뉴마다 고유 링크 페이지를 만들어
   검색엔진이 개별 색인할 수 있게 합니다. 앱 본체는 건드리지 않습니다.
   사용법: 저장소 루트에서  node tools/generate-seo-pages.js
   새 차·카드·용어를 추가한 뒤 다시 실행하면 페이지와 sitemap.xml이 갱신됩니다. */
"use strict";
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const SITE = "https://teakipedia.wiki";
const OG = "https://zbjvwvaluywjxzvnohcv.supabase.co/storage/v1/object/public/post-photos/posts/og-image-v6-20261229.jpg";
const PLAY = "https://play.google.com/store/apps/details?id=io.github.choitea.teakipedia";

global.window = global;
for (const f of ["data.js", "overlay-teas.js", "culture.js", "glossary.js", "reading.js"]) {
  eval(fs.readFileSync(path.join(ROOT, f), "utf8"));
}
const D = window.TEAFaiData;
D.use("ko");
const teas = D.teas;
const groups = D.groups;
const culture = window.TEAFaiCulture || [];
const glossary = (window.TEAFaiGlossary && window.TEAFaiGlossary.terms) || [];
const reading = window.TEAFaiReading || {};
const teaById = new Map(teas.map((t) => [t.id, t]));

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");
const clip = (s, n) => { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1) + "…" : s; };

const urls = [];
function writePage(rel, title, desc, bodyHtml, jsonLd) {
  const url = SITE + "/" + rel.replace(/index\.html$/, "");
  urls.push(url);
  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<script>if(location.hostname==="choitea.github.io"){location.replace("https://teakipedia.wiki/"+location.pathname.replace(/^\\/teakipedia\\/?/,"")+location.search+location.hash);}</script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(clip(desc, 155))}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="티키피디아 TEAKIPEDIA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(clip(desc, 155))}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG}">
<meta name="twitter:card" content="summary_large_image">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
<style>
body{margin:0;font-family:Pretendard,-apple-system,"Malgun Gothic",sans-serif;background:#f7f3eb;color:#22301f;line-height:1.75}
header{background:#123524;color:#f3ead2;padding:14px 20px}
header a{color:#f3ead2;text-decoration:none;font-weight:700}
main{max-width:760px;margin:0 auto;padding:24px 20px 48px}
h1{font-size:1.7rem;line-height:1.35;margin:.2em 0 .4em}
h2{font-size:1.15rem;margin:1.6em 0 .4em;color:#123524}
.lead{font-size:1.05rem;color:#3c4a38}
.meta{color:#6b7a66;font-size:.92rem}
table{border-collapse:collapse;margin:12px 0}
th,td{border:1px solid #d8d2c0;padding:6px 12px;text-align:left;font-size:.95rem}
th{background:#ece5d2}
a{color:#1d5c3a}
.cta{display:inline-block;background:#123524;color:#f3ead2;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700;margin:8px 8px 0 0}
.cta.alt{background:#fff;color:#123524;border:1px solid #123524}
ul.links{columns:2;padding-left:18px}
footer{max-width:760px;margin:0 auto;padding:0 20px 40px;color:#6b7a66;font-size:.88rem}
@media(max-width:560px){ul.links{columns:1}}
</style>
</head>
<body>
<header><a href="${SITE}/">티키피디아 TEAKIPEDIA</a> · 찻잎 백과·도감·커뮤니티</header>
<main>
${bodyHtml}
<p><a class="cta" href="${SITE}/">티키피디아에서 보기</a><a class="cta alt" href="${PLAY}">구글플레이에서 티키피디아 검색</a></p>
</main>
<footer>© 2026 티키피디아 TEAKIPEDIA. All Rights Reserved.</footer>
</body>
</html>
`;
  const dest = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}
const section = (h, p) => (p ? `<h2>${esc(h)}</h2><p>${esc(p)}</p>` : "");
const linkList = (items) =>
  `<ul class="links">${items.map((i) => `<li><a href="${i.href}">${esc(i.label)}</a></li>`).join("")}</ul>`;

/* ---- 차 561종 ---- */
for (const t of teas) {
  const title = `티키피디아 ${t.name} — ${t.groupName} 우림법·산지·향미`;
  const rows = [
    ["다류", t.groupName], ["원산지", t.country && t.country.ko],
    ["물 온도", t.tempRange || (t.temp ? t.temp + "℃" : "")],
    ["찻잎 양", t.ratioNote || t.leaf], ["우림 횟수", t.rounds],
    ["산화도", t.oxidation],
  ].filter((r) => r[1]);
  const body = `
<p class="meta"><a href="${SITE}/group/${t.group}/">${esc(t.groupName)}</a>${t.sub ? " · " + esc(t.sub) : ""}${t.hz ? " · " + esc(t.hz) : ""}</p>
<h1>티키피디아 ${esc(t.name)}</h1>
<p class="lead">${esc(t.oneLine)}</p>
<table>${rows.map((r) => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</table>
${section("우리기", t.steepBasis)}
${section("산지", t.origin)}
${section("향미", t.flavor)}
${section("제다", t.process)}
${section("이야기", t.story)}
${section("음식 페어링", t.pairing)}
${section("우리기 포인트", t.brewTip)}
${section("구매·보관", t.keep)}
${t.alias && t.alias.length ? `<p class="meta">다른 이름: ${esc(t.alias.join(", "))}</p>` : ""}
<p><a href="${SITE}/#tea/${t.id}">앱에서 ${esc(t.name)} 상세·관능 평가 보기</a>${reading[t.id] ? ` · <a href="${SITE}/reading/${t.id}/">${esc(t.name)} 읽을거리</a>` : ""}</p>`;
  writePage(`tea/${t.id}/index.html`, title, t.oneLine, body, {
    "@context": "https://schema.org", "@type": "Article",
    headline: title, description: clip(t.oneLine, 155),
    inLanguage: "ko", isPartOf: { "@type": "WebSite", name: "티키피디아", url: SITE + "/" },
  });
}
writePage("tea/index.html", "티키피디아 찻잎 백과·도감 — 560종 이상 차 목록",
  "티키피디아에 수록된 560종 이상 찻잎의 이름·다류·산지·우림법을 한곳에서 봅니다.",
  `<h1>티키피디아 찻잎 백과·도감</h1><p class="lead">수록 차 ${teas.length}종입니다. 차 이름을 눌러 우림법·산지·향미를 봅니다.</p>` +
  groups.map((g) => `<h2>${esc(g.name)}</h2>` + linkList(
    teas.filter((t) => t.group === g.id).map((t) => ({ href: `${SITE}/tea/${t.id}/`, label: t.name })))).join(""));

/* ---- 다류·백과 분류 ---- */
for (const g of groups) {
  const list = teas.filter((t) => t.group === g.id);
  writePage(`group/${g.id}/index.html`, `티키피디아 ${g.name} — 종류·우림법·대표 차 ${list.length}종`,
    g.oneLine || `${g.name}의 종류와 우림법을 티키피디아에서 봅니다.`,
    `<h1>티키피디아 ${esc(g.name)}</h1><p class="lead">${esc(g.oneLine || "")}</p>
${section("제다", g.process)}${section("향미", g.flavor)}${section("음식 페어링", g.pairing)}
<h2>${esc(g.name)} ${list.length}종</h2>` +
    linkList(list.map((t) => ({ href: `${SITE}/tea/${t.id}/`, label: t.name }))));
}
writePage("group/index.html", "티키피디아 다류 백과 — 녹차·백차·황차·우롱차·홍차·흑차",
  "6대 다류와 가향차·무카페인차까지, 티키피디아의 차 분류를 봅니다.",
  `<h1>티키피디아 다류 백과</h1>` + linkList(groups.map((g) => ({
    href: `${SITE}/group/${g.id}/`, label: `${g.name} (${teas.filter((t) => t.group === g.id).length}종)` }))));

/* ---- 차 상식 카드 ---- */
for (const c of culture) {
  const titleKo = (c.title && c.title.ko) || c.id;
  const summaryKo = (c.summary && c.summary.ko) || "";
  const secs = (c.body && c.body.ko) || [];
  writePage(`culture/${c.id}/index.html`, `티키피디아 차 상식 — ${titleKo}`,
    summaryKo,
    `<p class="meta">차 상식</p><h1>티키피디아 ${esc(titleKo)}</h1><p class="lead">${esc(summaryKo)}</p>` +
    secs.map((s) => section(s.h, s.p)).join("") +
    `<p><a href="${SITE}/#culture">앱에서 차 상식 카드 보기</a></p>`);
}
writePage("culture/index.html", "티키피디아 차 상식 카드 — 티백·카페인·보관·다례",
  "티백의 재질부터 카페인, 보관, 나라별 다례까지 티키피디아 차 상식 카드 목록입니다.",
  `<h1>티키피디아 차 상식</h1>` + linkList(culture.map((c) => ({
    href: `${SITE}/culture/${c.id}/`, label: (c.title && c.title.ko) || c.id }))));

/* ---- 용어사전 ---- */
for (const term of glossary) {
  const nameKo = (term.name && term.name.ko) || term.id;
  const defKo = (term.def && term.def.ko) || "";
  writePage(`glossary/${term.id}/index.html`, `티키피디아 차 용어사전 — ${nameKo}${term.script ? " (" + term.script + ")" : ""}`,
    defKo,
    `<p class="meta">차 용어사전</p><h1>티키피디아 ${esc(nameKo)}${term.script ? " " + esc(term.script) : ""}</h1>
<p class="lead">${esc(defKo)}</p>
<p><a href="${SITE}/#glossary">앱에서 용어사전 보기</a></p>`);
}
writePage("glossary/index.html", "티키피디아 차 용어사전 — 제법·찻잎·다법·다구 용어",
  `살청부터 숙우까지, 차 용어 ${glossary.length}개를 티키피디아 용어사전에서 봅니다.`,
  `<h1>티키피디아 차 용어사전</h1><p class="lead">용어 ${glossary.length}개입니다.</p>` +
  linkList(glossary.map((t) => ({ href: `${SITE}/glossary/${t.id}/`, label: (t.name && t.name.ko) || t.id }))));

/* ---- 읽을거리 ---- */
const readingHeads = { history: "역사와 문화", terroir: "떼루아", sensory: "향미와 감각",
  chemistry: "성분과 화학", story: "이야깃거리", pairing: "음식 페어링" };
let readingCount = 0;
for (const id of Object.keys(reading)) {
  const t = teaById.get(id);
  if (!t) continue;
  readingCount++;
  const r = reading[id];
  const secs = Object.keys(readingHeads).filter((k) => r[k])
    .map((k) => section(readingHeads[k], r[k])).join("");
  writePage(`reading/${id}/index.html`, `티키피디아 ${t.name} 읽을거리 — 역사·떼루아·향미`,
    clip(r.history || t.oneLine, 155),
    `<p class="meta">읽을거리 · <a href="${SITE}/tea/${id}/">${esc(t.name)}</a></p>
<h1>티키피디아 ${esc(t.name)} 읽을거리</h1>${secs}
<p><a href="${SITE}/#tea/${id}">앱에서 ${esc(t.name)} 상세 보기</a></p>`);
}
writePage("reading/index.html", "티키피디아 읽을거리 — 차의 역사·떼루아·향미 이야기",
  "차마다 역사와 문화, 떼루아, 향미와 감각을 담은 티키피디아 읽을거리 목록입니다.",
  `<h1>티키피디아 읽을거리</h1>` + linkList(Object.keys(reading).filter((id) => teaById.has(id))
    .map((id) => ({ href: `${SITE}/reading/${id}/`, label: teaById.get(id).name }))));

/* ---- 메뉴·퀴즈 ---- */
const menus = [
  ["guide", "백과·도감", "찻잎 560종 이상을 사진과 함께 보는 차 백과·도감입니다. 다류별·산지별로 찾고, 온도·양·시간까지 한 화면에서 확인합니다.", "#guide"],
  ["timer", "찻집·타이머", "차마다 다른 온도와 시간을 맞춰 주는 우림 타이머입니다. 찻집 알바 고양이 라떼와 함께 우립니다.", "#timer"],
  ["store", "입점·스토어", "티키피디아가 고른 차와 다구를 만나는 스토어입니다.", "#store"],
  ["partner", "파트너 찻집", "티키피디아 파트너 찻집의 대표메뉴와 영업시간, 오시는 길을 봅니다.", "#partner"],
  ["community", "기록·커뮤니티", "마신 차를 기록하고 시음 리뷰를 나누는 커뮤니티입니다.", "#community"],
  ["records", "내 기록", "보유·위시리스트·마셔본 차를 기록하는 내 기록입니다.", "#records"],
  ["quiz", "차 퀴즈", "떼루아·제다·향미·페어링·용어까지, 차 상식을 확인하는 10문제 퀴즈입니다.", "#quiz"],
];
for (const [slug, name, desc, hash] of menus) {
  writePage(`${slug}/index.html`, `티키피디아 ${name} — 찻잎 백과·도감·커뮤니티`, desc,
    `<h1>티키피디아 ${esc(name)}</h1><p class="lead">${esc(desc)}</p>
<p><a href="${SITE}/${hash}">앱에서 ${esc(name)} 열기</a></p>`);
}

/* ---- sitemap ---- */
const all = [SITE + "/", SITE + "/privacy.html", ...urls];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${all.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);
console.log(JSON.stringify({ teas: teas.length, groups: groups.length, culture: culture.length,
  glossary: glossary.length, reading: readingCount, menus: menus.length, pages: urls.length,
  sitemapUrls: all.length }));
