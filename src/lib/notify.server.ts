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

/**
 * Ana destek alanına atanmış moderatörlere ve adminlere kalıcı bildirim gönderir.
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
  const { data: thread, error: threadError } = await supabaseAdmin.from("support_threads").select("category").eq("id", args.threadId).single();
  if (threadError) throw new Error("Destek alanı alınamadı.");
  const [{ data: assignments, error: assignmentError }, { data: admins, error: adminError }] = await Promise.all([
    supabaseAdmin.from("moderator_support_assignments").select("moderator_id").eq("category", thread.category),
    supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin"),
  ]);
  if (assignmentError || adminError) throw new Error("Bildirim alıcıları alınamadı.");
  const recipients = new Set([...(assignments ?? []).map(a => a.moderator_id), ...(admins ?? []).map(a => a.user_id)]);
  const targets = ((data ?? []) as ModeratorTarget[]).filter(t => recipients.has(t.user_id));
  if (targets.length === 0) return { notified: 0 };

  const link = `${process.env["PUBLIC_APP_URL"] ?? "https://clywebb-digitarmarketing.lovable.app"}/support`;


  const rows: {
    moderator_id: string;
    thread_id: string;
    title: string;
    body: string;
    channels: string[];
  }[] = [];

  for (const t of targets) {
    const channels = ["app"];

    rows.push({
      moderator_id: t.user_id,
      thread_id: args.threadId,
      title: args.title,
      body: `${args.body}\n\nSohbete git: ${link}`,
      channels,
    });
  }

  const { error: insErr } = await supabaseAdmin.from("moderator_notifications").insert(rows);
  if (insErr) throw new Error("Uygulama içi bildirim kaydedilemedi.");
  return { notified: rows.length };
}
