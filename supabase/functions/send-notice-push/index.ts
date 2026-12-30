// 공지 푸시 발송 (2026-12-30 CHOI: "내가 쓴 글만 푸시 되도록 해줘")
// 관리자 코드가 서버 해시와 맞고, 대상 글이 post_type=notice 인
// 공개 글일 때만 구독자 전원에게 보냅니다. 일반 글·댓글·좋아요는
// 이 함수를 부르지 않으며, 불러도 공지가 아니면 보내지 않습니다.
// 같은 공지는 push_notice_log 로 한 번만 보냅니다.
//
// VAPID 키는 Secrets에 넣지 않습니다. 처음 필요할 때 이 함수가
// 키 쌍을 생성해 push_vapid_keys 표에 저장하고(service role만 접근),
// 공개키만 클라이언트에 내려줍니다.
// (SUPABASE_URL 과 secret 키는 자동 주입. 새 키 체계는 SUPABASE_SECRET_KEYS)
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ ok: false, reason: "method" }, 405);

  let payload: { action?: string; client_id?: string; code?: string } = {};
  try {
    payload = await req.json();
  } catch {
    return json({ ok: false, reason: "bad_json" }, 400);
  }
  // 새 API 키 체계 프로젝트는 SUPABASE_SERVICE_ROLE_KEY 가 없고
  // SUPABASE_SECRET_KEYS(JSON, 이름별) 로 secret 키가 주입됩니다.
  let secretKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
  if (!secretKey) {
    try {
      const parsed = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
      secretKey = parsed.default || Object.values(parsed)[0] || "";
    } catch { /* 아래에서 not_configured 로 처리 */ }
  }
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") || "",
    secretKey,
  );

  // VAPID 키 확보 — 없으면 생성해 표에 저장합니다. 동시 생성 시
  // 먼저 저장한 쪽이 이기고, 진 쪽은 저장된 키를 다시 읽습니다.
  async function vapidKeys() {
    const { data: row } = await supabase
      .from("push_vapid_keys")
      .select("public_key, private_key, subject")
      .eq("id", 1)
      .maybeSingle();
    if (row) return row;
    const generated = webpush.generateVAPIDKeys();
    const { data: inserted } = await supabase
      .from("push_vapid_keys")
      .insert({
        id: 1,
        public_key: generated.publicKey,
        private_key: generated.privateKey,
        subject: "mailto:teakipedia@gmail.com",
      })
      .select("public_key, private_key, subject")
      .maybeSingle();
    if (inserted) return inserted;
    const { data: winner } = await supabase
      .from("push_vapid_keys")
      .select("public_key, private_key, subject")
      .eq("id", 1)
      .maybeSingle();
    return winner;
  }

  // 공개키 요청 — 구독 등록 전에 클라이언트가 부릅니다.
  // 개인키는 절대 내려주지 않습니다.
  if (payload.action === "public_key") {
    const keys = await vapidKeys();
    if (!keys) return json({ ok: false, reason: "not_configured" }, 500);
    return json({ ok: true, public_key: keys.public_key });
  }

  const clientId = String(payload.client_id || "");
  const code = String(payload.code || "");
  if (!clientId || clientId.length > 80 || !code) {
    return json({ ok: false, reason: "bad_request" }, 400);
  }

  // 1) 관리자 코드 확인 (서버 해시 대조)
  const { data: isAdmin, error: adminErr } = await supabase.rpc("check_admin_code", {
    p_code: code,
  });
  if (adminErr || isAdmin !== true) return json({ ok: false, reason: "not_admin" }, 403);

  // 2) 대상이 실제 공지글인지 확인 — 아니면 절대 보내지 않음
  const { data: post, error: postErr } = await supabase
    .from("community_posts")
    .select("client_id, post_type, tea_name, body, status")
    .eq("client_id", clientId)
    .maybeSingle();
  if (postErr || !post || post.post_type !== "notice" || post.status !== "published") {
    return json({ ok: false, reason: "not_notice" }, 403);
  }

  const keys = await vapidKeys();
  if (!keys) return json({ ok: false, reason: "not_configured" }, 500);
  // 3) 같은 공지 중복 발송 방지 — 먼저 기록을 잡은 쪽만 보냄
  const { error: logErr } = await supabase
    .from("push_notice_log")
    .insert({ client_id: clientId, recipients: 0 });
  if (logErr) return json({ ok: true, reason: "already_sent", sent: 0 });

  const { data: subs, error: subErr } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth");
  if (subErr) return json({ ok: false, reason: "subs_error" }, 500);

  webpush.setVapidDetails(keys.subject, keys.public_key, keys.private_key);
  const message = JSON.stringify({
    title: String(post.tea_name || "티키피디아 공지").slice(0, 80),
    body: String(post.body || "").replace(/\s+/g, " ").slice(0, 160),
    url: "/#notice/" + encodeURIComponent(clientId),
    tag: "notice-" + clientId,
  });

  let sent = 0;
  const dead: string[] = [];
  await Promise.all(
    (subs || []).map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          message,
          { TTL: 60 * 60 * 24 },
        );
        sent++;
      } catch (e) {
        const status = (e as { statusCode?: number })?.statusCode;
        if (status === 404 || status === 410) dead.push(s.endpoint);
      }
    }),
  );
  if (dead.length) {
    await supabase.from("push_subscriptions").delete().in("endpoint", dead);
  }
  await supabase
    .from("push_notice_log")
    .update({ recipients: sent })
    .eq("client_id", clientId);

  return json({ ok: true, sent, removed: dead.length });
});
