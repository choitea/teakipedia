#!/usr/bin/env python3
"""입점 신청(Supabase shop_applications 행 또는 앱 로컬 신청 객체)을
data/shops.json 항목 초안으로 변환합니다.

사용법:
  python3 tools/application_to_shop.py <신청 JSON 파일> [--slug <slug>]

입력 JSON은 다음 키 중 있는 것만 사용합니다(둘 다 허용):
  Supabase 행: shop_name, owner, region, address, menu, tags, hours, contact, links, biz_cert_path
  앱 로컬 객체: shopName, owner, region, address, menu, tags, hours, contact, links

출력: shops.json의 shops 배열에 붙여 넣을 항목(JSON). 좌표(lat/lng)는 신청만으로
알 수 없어 null로 두며, 등록 전에 카카오맵 지오코딩으로 채워야 합니다.
다국어 필드는 한국어 원문만 채우고 나머지는 빈 문자열로 두니, 등록 전에
번역을 채우세요(빈 값은 앱에서 한국어→영어 순으로 폴백됩니다).
"""
import json, re, sys

LANGS = ["ko", "en", "zh-CN", "zh-TW", "ja", "yue", "hi", "th", "vi", "ar", "ind", "tur", "es", "fr", "ms", "ru"]


def pick(app, *keys):
    for k in keys:
        v = app.get(k)
        if v:
            return v
    return ""


def l10n(ko_text):
    d = {lang: "" for lang in LANGS}
    d["ko"] = ko_text or ""
    return d


def slugify(text, fallback):
    s = re.sub(r"[^a-z0-9]+", "-", (text or "").lower()).strip("-")
    return s or fallback


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return 1
    app = json.load(open(sys.argv[1], encoding="utf-8"))
    if isinstance(app, list):
        app = app[0]
    slug = None
    if "--slug" in sys.argv:
        slug = sys.argv[sys.argv.index("--slug") + 1]
    name = pick(app, "shop_name", "shopName", "name")
    address = pick(app, "address")
    menu_text = pick(app, "menu")
    menus = []
    for line in [ln.strip() for ln in re.split(r"[\n,]", menu_text) if ln.strip()]:
        m = re.match(r"(.+?)\s*[—-]?\s*([\d,]+)\s*원?$", line)
        if m:
            menus.append({"name": l10n(m.group(1).strip()), "price": int(m.group(2).replace(",", "")), "signature": False, "teaId": None})
        else:
            menus.append({"name": l10n(line), "price": None, "signature": False, "teaId": None})
    photos = app.get("photos") or []
    if not photos:
        m = re.search(r"사진:\s*(.+)", pick(app, "message"))
        if m:
            photos = [p.strip() for p in m.group(1).split(",") if p.strip()][:3]
    entry = {
        "slug": slug or slugify(pick(app, "shop_name_en", "nameEn"), "new-shop"),
        "country": "KR",
        "pinned": 0,
        "photo": photos[0] if photos else None,
        "photos": photos,
        "name": l10n(name),
        "partner": True,
        "tier": 0,
        "region": l10n(pick(app, "region")),
        "address": l10n(address),
        "near": l10n(""),
        "lat": None,  # TODO: 카카오맵 지오코딩으로 채울 것
        "lng": None,  # TODO
        "hours": {d: pick(app, "hours") or "11:00-21:00" for d in ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]},
        "lastOrder": None,
        "closedDays": [],
        "hoursNote": l10n(""),
        "phone": None,
        "phoneNote": l10n(""),
        "placeUrl": pick(app, "links") or None,
        "maps": {"naver": None, "kakao": None, "google": None},
        "tasteTags": [],
        "desc": l10n(""),
        "menus": menus,
    }
    print(json.dumps(entry, ensure_ascii=False, indent=1))
    print("// TODO: lat/lng 지오코딩, desc·near·hoursNote 작성, 16개 언어 번역, maps 링크, tasteTags", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
