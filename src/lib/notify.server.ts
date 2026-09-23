import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type ModeratorTarget = {
  user_id: string;
  email: string | null;
  phone: string | null;
  last_seen: string | null;
};

/** Son 15 dakikada oturum açmış moderatör "aktif" sayılır. */
const ACTIVE_WINDOW_MS = 15 * 60 * 1000;

export function isActive(target: ModeratorTarget) {
  if (!target.last_seen) return false;
  return Date.now() - new Date(target.last_seen).getTime() < ACTIVE_WINDOW_MS;
}

async function sendEmail(to: string, subject: string, text: string) {
  const key = process.env["RESEND_API_KEY"];
  const from = process.env["SUPPORT_FROM_EMAIL"] ?? "ClyWebb <destek@clywebb.io>";
  if (!key) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    if (!res.ok) console.error("[notify] email failed:", res.status);
    return res.ok;
  } catch (e) {
    console.error("[notify] email error:", e instanceof Error ? e.message : e);
    return false;
  }
}

async function sendSms(to: string, body: string) {
  const sid = process.env["TWILIO_ACCOUNT_SID"];
  const token = process.env["TWILIO_AUTH_TOKEN"];
  const from = process.env["TWILIO_FROM_NUMBER"];
  if (!sid || !token || !from) return false;
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: from, Body: body }),
    });
    if (!res.ok) console.error("[notify] sms failed:", res.status);
    return res.ok;
  } catch (e) {
    console.error("[notify] sms error:", e instanceof Error ? e.message : e);
    return false;
  }
}

/**
 * Tüm moderatörlere (aktif ve aktif olmayan) bildirim gönderir:
 * uygulama içi kayıt + e-posta + SMS (anahtarlar tanımlıysa).
 */
export async function notifyModerators(args: {
  threadId: string;
  title: string;
  body: string;
}) {
  const { data, error } = await supabaseAdmin.rpc("list_moderator_targets");
  if (error) {
    console.error("[notify] moderator list failed:", error.message);
    return { notified: 0 };
  }
  const targets = (data ?? []) as ModeratorTarget[];
  if (targets.length === 0) return { notified: 0 };

  const link = `${process.env["PUBLIC_APP_URL"] ?? "https://clywebb.io"}/support`;
  const text = `${args.body}\n\nSohbete git: ${link}`;

  const rows: {
    moderator_id: string;
    thread_id: string;
    title: string;
    body: string;
    channels: string[];
  }[] = [];

  for (const t of targets) {
    const channels = ["app"];
    if (t.email && (await sendEmail(t.email, args.title, text))) channels.push("email");
    if (t.phone && (await sendSms(t.phone, `${args.title} — ${args.body}`))) channels.push("sms");
    rows.push({
      moderator_id: t.user_id,
      thread_id: args.threadId,
      title: args.title,
      body: args.body,
      channels,
    });
  }

  const { error: insErr } = await supabaseAdmin.from("moderator_notifications").insert(rows);
  if (insErr) console.error("[notify] insert failed:", insErr.message);
  return { notified: rows.length };
}
