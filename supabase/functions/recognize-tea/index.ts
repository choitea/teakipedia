// 티키피디아 사진으로 차 찾기 — Google Vision 프록시
// API 키는 Supabase 비밀값 GOOGLE_VISION_API_KEY 에만 둡니다.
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
  try {
    const body = await req.json();
    image = String(body?.image || "");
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

  return json({ ok: true, texts: texts.slice(0, 30), logos, labels });
});
