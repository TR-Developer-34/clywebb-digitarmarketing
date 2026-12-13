import { confirmedOrderStatus } from "@/lib/payment-approval";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { validSupportCategory, supportCategoryLabel, type SupportCategory } from "@/lib/support-categories";

export type SupportRole = "user" | "bot" | "moderator" | "system";
export type ThreadStatus = "bot" | "escalated" | "moderator" | "closed";

export type SupportMessage = {
  id: string;
  role: SupportRole;
  content: string;
  created_at: string;
};

export type SupportThread = {
  id: string;
  status: ThreadStatus;
  subject: string;
  category: SupportCategory;
  last_message_at: string;
};

const ESCALATE_TAG = "[DEVRET]";

const SYSTEM_PROMPT_TR = `Sen ClyBot'sun — ClyWebb (dijital pazarlama için işletme keşif ve radar uygulaması) destek asistanısın.
Yapıcı, kısa ve çözüm odaklı yanıt ver. Adım adım, uygulanabilir çözümler sun.
Ürün bilgisi: Radar (çevredeki işletmeleri tarar; Free 750 m/10 işletme, Pro 2 km/100, Pro Plus 5 km/250), Keşfet (serbest gezinme; Free kapalı, Pro ayda 8, Pro Plus 12), İşletme arama ve filtreler, AI önerileri (Free kapalı, Pro kısmi, Pro Plus tam), paketler: Free 0₺, Pro 500₺/ay, Pro Plus 1500₺/ay. Ödeme kart (PayTR) veya PayPal ile yapılır; ödeme onaylanınca paket otomatik yükselir.
Kurallar:
- Hesap silme, iade, ödeme arızası, hatalı ücretlendirme, güvenlik/veri talebi, hesap erişimi veya çözemediğin teknik arıza gibi durumlarda yanıtının SONUNA ${ESCALATE_TAG} etiketini ekle ve kullanıcıya bir yetkiliye aktardığını söyle.
- Kullanıcı açıkça insan/yetkili/moderatör istiyorsa yine ${ESCALATE_TAG} ekle.
- Bilmediğin bir şeyi uydurma.
- Kullanıcının yazdığı dilde yanıtla (Türkçe veya İngilizce).`;

async function botReply(history: { role: SupportRole; content: string }[]) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) return null;
  try {
    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        reasoning_effort: "low",
        messages: [
          { role: "system", content: SYSTEM_PROMPT_TR },
          ...history.slice(-14).map((m) => ({
            role: m.role === "user" ? "user" : "assistant",
            content: m.content,
          })),
        ],
      }),
    });
    if (!res.ok) {
      console.error("[clybot] gateway error:", res.status);
      return null;
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return json.choices?.[0]?.message?.content?.trim() ?? null;
  } catch (e) {
    console.error("[clybot] request failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

/** Kullanıcının açık sohbetini döner, yoksa oluşturur. */
export const openThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { category: string }) => {
    if (!input || !validSupportCategory(input.category)) throw new Error("Destek başlığı seçin.");
    return { category: input.category };
  })
  .handler(
    async ({ data: input, context }): Promise<{ thread: SupportThread; messages: SupportMessage[] }> => {
      const { enforceActionGuard } = await import("@/lib/guard.server");
      await enforceActionGuard(context.supabase, "support");
      const { data: existing } = await context.supabase
        .from("support_threads")
        .select("id, status, subject, category, last_message_at")
        .eq("user_id", context.userId)
        .eq("category", input.category)
        .neq("status", "closed")
        .order("last_message_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      let thread = existing as SupportThread | null;
      if (!thread) {
        const { data, error } = await context.supabase
          .from("support_threads")
          .insert({ user_id: context.userId, subject: supportCategoryLabel(input.category), category: input.category })
          .select("id, status, subject, category, last_message_at")
          .single();
        if (error) throw new Error("Sohbet başlatılamadı.");
        thread = data as SupportThread;
      }

      const { data: msgs } = await context.supabase
        .from("support_messages")
        .select("id, role, content, created_at")
        .eq("thread_id", thread.id)
        .order("created_at", { ascending: true });

      return { thread, messages: (msgs ?? []) as SupportMessage[] };
    },
  );

/** Sohbetin güncel mesajları (moderatör devraldığında da aynı akış kullanılır). */
export const getThreadMessages = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string }) => {
    if (!input?.threadId) throw new Error("Geçersiz istek");
    return input;
  })
  .handler(
    async ({ data, context }): Promise<{ status: ThreadStatus; messages: SupportMessage[] }> => {
      const { data: thread } = await context.supabase
        .from("support_threads")
        .select("status")
        .eq("id", data.threadId)
        .maybeSingle();
      const { data: msgs } = await context.supabase
        .from("support_messages")
        .select("id, role, content, created_at")
        .eq("thread_id", data.threadId)
        .order("created_at", { ascending: true });
      return {
        status: (thread?.status ?? "bot") as ThreadStatus,
        messages: (msgs ?? []) as SupportMessage[],
      };
    },
  );

/** Kullanıcı mesajı gönderir; sohbet botta ise ClyBot yanıtlar. */
export const sendSupportMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string; text: string }) => {
    if (!input?.threadId || !input.text?.trim()) throw new Error("Geçersiz istek");
    if (input.text.length > 4000) throw new Error("Mesaj çok uzun");
    return { threadId: input.threadId, text: input.text.trim() };
  })
  .handler(
    async ({
      data,
      context,
    }): Promise<{ status: ThreadStatus; messages: SupportMessage[]; escalated: boolean }> => {
      const { data: thread } = await context.supabase
        .from("support_threads")
        .select("id, status, user_id")
        .eq("id", data.threadId)
        .maybeSingle();
      if (!thread || thread.user_id !== context.userId) throw new Error("Sohbet bulunamadı.");

      const { enforceActionGuard } = await import("@/lib/guard.server");
      await enforceActionGuard(context.supabase, "support");
      await context.supabase.from("support_messages").insert({
        thread_id: thread.id,
        role: "user",
        content: data.text,
        author_id: context.userId,
      });
      await context.supabase
        .from("support_threads")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", thread.id);

      let status = thread.status as ThreadStatus;
      let escalated = false;

      // Moderatör devraldıysa bot susar.
      if (status === "bot") {
        const { data: history } = await context.supabase
          .from("support_messages")
          .select("role, content")
          .eq("thread_id", thread.id)
          .order("created_at", { ascending: true });

        const raw = await botReply((history ?? []) as { role: SupportRole; content: string }[]);
        const needsHuman = raw === null || raw.includes(ESCALATE_TAG);
        const content =
          raw === null
            ? "Şu anda yanıt üretemiyorum, sorununuzu bir yetkiliye aktarıyorum. En kısa sürede dönüş yapılacak."
            : raw.replace(ESCALATE_TAG, "").trim();

        const { supabaseAdmin: botDb } = await import("@/integrations/supabase/client.server");
        await botDb.from("support_messages").insert({
          thread_id: thread.id,
          role: "bot",
          content,
        });

        if (needsHuman) {
          status = "escalated";
          escalated = true;
          await context.supabase
            .from("support_threads")
            .update({ status: "escalated" })
            .eq("id", thread.id);
          const { notifyModerators } = await import("@/lib/notify.server");
          await notifyModerators({
            threadId: thread.id,
            title: "ClyBot: yetkili desteği gerekiyor",
            body: "Ana destek alanınızda ClyBot tarafından çözülemeyen bir sorun var. Ayrıntılar için destek kutusunu açın.",
          });
        }
      }

      const { data: msgs } = await context.supabase
        .from("support_messages")
        .select("id, role, content, created_at")
        .eq("thread_id", thread.id)
        .order("created_at", { ascending: true });

      return { status, messages: (msgs ?? []) as SupportMessage[], escalated };
    },
  );

/** Kullanıcı doğrudan yetkili ister. */
export const escalateThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string }) => {
    if (!input?.threadId) throw new Error("Geçersiz istek");
    return input;
  })
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    const { data: ownThread } = await context.supabase.from("support_threads").select("user_id").eq("id", data.threadId).maybeSingle();
    if (ownThread?.user_id !== context.userId) throw new Error("Sohbet bulunamadı.");
    const { enforceActionGuard } = await import("@/lib/guard.server");
    await enforceActionGuard(context.supabase, "support");
    const { data: updated, error } = await context.supabase
      .from("support_threads")
      .update({ status: "escalated" })
      .eq("id", data.threadId)
      .select("id");
    if (error || !updated?.length) return { ok: false };
    const { supabaseAdmin: sysDb } = await import("@/integrations/supabase/client.server");
    await sysDb.from("support_messages").insert({
      thread_id: data.threadId,
      role: "system",
      content: "Sohbet yetkili moderatöre aktarıldı.",
    });
    const { notifyModerators } = await import("@/lib/notify.server");
    await notifyModerators({
      threadId: data.threadId,
      title: "ClyBot: kullanıcı yetkili istedi",
      body: "Bir kullanıcı doğrudan yetkili desteği talep etti.",
    });
    return { ok: true };
  });

// ---------------- Moderatör tarafı ----------------

export type ModeratorThread = SupportThread & {
  user_id: string | null;
  assigned_to: string | null;
  preview: string;
  verified: boolean;
};

export const listSupportThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<ModeratorThread[]> => {
    const { data } = await context.supabase
      .from("support_threads")
      .select("id, status, subject, category, last_message_at, user_id, assigned_to")
      .order("last_message_at", { ascending: false })
      .limit(100);
    const threads = (data ?? []) as Omit<ModeratorThread, "preview">[];
    if (threads.length === 0) return [];
    const { data: msgs } = await context.supabase
      .from("support_messages")
      .select("thread_id, content, created_at")
      .in(
        "thread_id",
        threads.map((t) => t.id),
      )
      .order("created_at", { ascending: false });
    const seen = new Set<string>();
    const preview = new Map<string, string>();
    for (const m of msgs ?? []) {
      if (seen.has(m.thread_id)) continue;
      seen.add(m.thread_id);
      preview.set(m.thread_id, m.content.slice(0, 120));
    }
    return threads.map((t) => ({ ...t, preview: preview.get(t.id) ?? "" }));
  });

/** Moderatör yanıtı — sohbet bottan moderatöre devredilir. */
export const moderatorReply = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string; text: string }) => {
    if (!input?.threadId || !input.text?.trim()) throw new Error("Geçersiz istek");
    return { threadId: input.threadId, text: input.text.trim() };
  })
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    const { data: isMod } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "moderator",
    });
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!isMod && !isAdmin) throw new Error("Bu işlem için yetkiniz yok.");

    const { error } = await context.supabase.from("support_messages").insert({
      thread_id: data.threadId,
      role: "moderator",
      content: data.text,
      author_id: context.userId,
    });
    if (error) return { ok: false };
    await context.supabase
      .from("support_threads")
      .update({
        status: "moderator",
        assigned_to: context.userId,
        last_message_at: new Date().toISOString(),
      })
      .eq("id", data.threadId);
    return { ok: true };
  });

export const closeThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { threadId: string }) => {
    if (!input?.threadId) throw new Error("Geçersiz istek");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { data: thread } = await context.supabase.from("support_threads").select("category").eq("id", data.threadId).maybeSingle();
    if (!thread) throw new Error("Sohbet bulunamadı.");
    const { data: permitted } = await context.supabase.rpc("can_handle_support", { _category: thread.category });
    if (!permitted) throw new Error("Bu destek alanında yetkiniz yok.");
    const { error: messageError } = await context.supabase.from("support_messages").insert({
      thread_id: data.threadId,
      role: "system",
      content: "Sohbet yetkili tarafından kapatıldı.",
      author_id: context.userId,
    });
    if (messageError) throw new Error("Sohbet kapatılamadı.");
    const { error: closeError } = await context.supabase
      .from("support_threads")
      .update({ status: "closed" })
      .eq("id", data.threadId);
    if (closeError) throw new Error("Sohbet kapatılamadı.");
    return { ok: true };
  });

export type UserOrder = {
  id: string;
  merchant_oid: string;
  provider: string;
  tier: string;
  amount_try: number;
  status: string;
  failed_reason: string | null;
  created_at: string;
};

/** Moderatör: üyenin paket satın alma kayıtları ve güncel paketi. */
export const getUserOrders = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string }) => {
    if (!input?.userId) throw new Error("Geçersiz istek");
    return input;
  })
  .handler(async ({ data, context }): Promise<{ tier: string; orders: UserOrder[] }> => {
    const { data: isMod } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "moderator",
    });
    if (!isMod) throw new Error("Yetkisiz");
    const [{ data: orders }, { data: sub }] = await Promise.all([
      context.supabase
        .from("payment_orders")
        .select("id, merchant_oid, provider, tier, amount_try, status, failed_reason, created_at")
        .eq("user_id", data.userId)
        .order("created_at", { ascending: false })
        .limit(20),
      context.supabase.from("subscriptions").select("tier").eq("user_id", data.userId).maybeSingle(),
    ]);
    return { tier: sub?.tier ?? "free", orders: (orders ?? []) as UserOrder[] };
  });

/** Moderatör: üyeye paketi elle teslim eder. */
export const deliverPackage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; tier: "free" | "pro" | "proPlus"; threadId?: string }) => {
    if (!input?.userId || !["free", "pro", "proPlus"].includes(input.tier))
      throw new Error("Geçersiz istek");
    return input;
  })
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    const { error } = await context.supabase.rpc("set_user_tier", {
      _target: data.userId,
      _tier: data.tier,
    });
    if (error) return { ok: false };
    if (data.threadId) {
      const name = data.tier === "proPlus" ? "Pro Plus" : data.tier === "pro" ? "Pro" : "Free";
      await context.supabase.from("support_messages").insert({
        thread_id: data.threadId,
        role: "system",
        content: `${name} paketiniz yetkili tarafından hesabınıza tanımlandı.`,
        author_id: context.userId,
      });
    }
    return { ok: true };
  });

export const listMyModeratorNotifications = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: staff, error: roleError } = await context.supabase.rpc("is_staff");
    if (roleError || staff !== true) return [];
    const { data, error } = await context.supabase
      .from("moderator_notifications")
      .select("id, title, body, channels, thread_id, read_at, created_at")
      .eq("moderator_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error("Bildirimler yüklenemedi.");
    return data ?? [];
  });

export const markNotificationRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => {
    if (!input?.id) throw new Error("Geçersiz istek");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { data: staff, error: roleError } = await context.supabase.rpc("is_staff");
    if (roleError || staff !== true) return { ok: false };
    const { data: updated, error } = await context.supabase
      .from("moderator_notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("id", data.id)
      .eq("moderator_id", context.userId)
      .select("id");
    return { ok: !error && (updated?.length ?? 0) === 1 };
  });

/** Legacy action is read-only; only verified provider paths may fulfil orders. */
export const approvePendingOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { merchantOid: string }) => {
    if (!input?.merchantOid || input.merchantOid.length > 64) throw new Error("Geçersiz istek");
    return input;
  })
  .handler(async ({ data, context }): Promise<{ ok: boolean }> => {
    const [{ data: mod }, { data: admin }] = await Promise.all([
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "moderator" }),
      context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" }),
    ]);
    if (!mod && !admin) return { ok: false };
    const { data: order, error } = await context.supabase.from("payment_orders")
      .select("status").eq("merchant_oid", data.merchantOid).maybeSingle();
    return { ok: !error && confirmedOrderStatus(order, Boolean(mod || admin)) };
  });
