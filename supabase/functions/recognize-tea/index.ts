// 티키피디아 사진으로 차 찾기 — Google Vision + Cloud Translation 프록시
// API 키는 Supabase 비밀값 GOOGLE_VISION_API_KEY / GOOGLE_TRANSLATE_API_KEY 에만 둡니다.
// 사진은 저장하지 않고 Vision API로 전달한 뒤 버립니다.
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, "Content-Type": "application/json" },
    });

  const key = Deno.env.get("GOOGLE_VISION_API_KEY");
  if (!key) return json({ ok: false, error: "not_configured" });

  let image = "";
  let target = "";
  try {
    const body = await req.json();
    image = String(body?.image || "");
    target = String(body?.target || "");
  } catch {
    return json({ ok: false, error: "bad_request" }, 400);
  }
  // 축소된 JPEG base64 상한 (약 1.5MB) — 비용 공격 방지
  if (!image || image.length > 2_000_000) {
    return json({ ok: false, error: "bad_image" }, 400);
  }

  const visionRes = await fetch(
    `https://vision.googleapis.com/v1/images:annotate?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requests: [{
          image: { content: image },
          features: [
            { type: "TEXT_DETECTION", maxResults: 20 },
            { type: "LOGO_DETECTION", maxResults: 5 },
            { type: "LABEL_DETECTION", maxResults: 10 },
          ],
        }],
      }),
    },
  );
  if (!visionRes.ok) return json({ ok: false, error: "vision_error" }, 502);
  const data = await visionRes.json();
  const r = data?.responses?.[0] || {};

  const texts: string[] = [];
  const full = r.fullTextAnnotation?.text;
  if (full) {
    for (const line of String(full).split("\n")) {
      const s = line.trim();
      if (s) texts.push(s);
    }
  }
  const logos = (r.logoAnnotations || []).map((x: any) => x.description).filter(Boolean);
  const labels = (r.labelAnnotations || [])
    .filter((x: any) => (x.score ?? 0) >= 0.7)
    .map((x: any) => x.description)
    .filter(Boolean);

  const outTexts = texts.slice(0, 30);

  // 포장지 글자를 사용자 언어로 번역합니다 (Cloud Translation Basic v2).
  // 키가 없거나 번역이 실패해도 인식 결과는 그대로 돌려줍니다.
  // 월 50만 자까지 무료, 이후 100만 자당 $20 (2026-12 확인).
  const TARGETS: Record<string, string> = {
    ko: "ko", en: "en", "zh-CN": "zh-CN", "zh-TW": "zh-TW", ja: "ja",
    yue: "yue", hi: "hi", th: "th", vi: "vi", ar: "ar", ind: "id",
    tur: "tr", es: "es", fr: "fr", ms: "ms", de: "de", ru: "ru",
    pt: "pt", pl: "pl", nl: "nl", mn: "mn", my: "my", km: "km",
    da: "da", fi: "fi", it: "it", sv: "sv", he: "he", tl: "tl",
    sw: "sw", si: "si", bn: "bn",
  };
  let translations: { source: string; translated: string; detected: string }[] = [];
  const tKey = Deno.env.get("GOOGLE_TRANSLATE_API_KEY");
  const tTarget = TARGETS[target];
  if (tKey && tTarget && outTexts.length) {
    // 비용 공격 방지: 최대 12줄·합계 2,000자만 번역
    const lines: string[] = [];
    let total = 0;
    for (const line of outTexts) {
      if (lines.length >= 12 || total + line.length > 2000) break;
      lines.push(line);
      total += line.length;
    }
    try {
      const tRes = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${tKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ q: lines, target: tTarget, format: "text" }),
        },
      );
      if (tRes.ok) {
        const tData = await tRes.json();
        const list = tData?.data?.translations || [];
        translations = lines.map((source, i) => ({
          source,
          translated: String(list[i]?.translatedText || ""),
          detected: String(list[i]?.detectedSourceLanguage || ""),
        })).filter((x) => x.translated);
      }
    } catch { /* 번역 실패 시 인식 결과만 반환 */ }
  }

  return json({
    ok: true,
    texts: outTexts,
    logos,
    labels,
    translations,
    translateConfigured: Boolean(tKey),
  });
});
