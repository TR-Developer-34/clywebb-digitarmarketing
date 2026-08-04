/**
 * Background refresh — pg_cron calls this endpoint every 6 hours to
 * regenerate the AI-derived operational cost table and the radar
 * recommendation templates. Results are upserted into `public.ai_cache`
 * so browser requests never wait on the AI gateway.
 *
 * Auth: the pg_cron job sends a private shared secret in the
 * `x-refresh-secret` header. The secret lives in `public.private_config`,
 * which only the service role can read, so the public anon key alone
 * cannot trigger this endpoint.
 */
import { createFileRoute } from "@tanstack/react-router";

type CostItem = { key: string; label: string; monthly: number; note: string };
type CostBreakdown = {
  currency: "TRY";
  generatedAt: string;
  items: CostItem[];
  totalMonthly: number;
  perScan: number;
  perLead: number;
  assumptions: string;
};

type RadarTemplate = {
  slug: string;
  title: string;
  body: string;
  uplift: string;
  category: "seo" | "web" | "ads" | "reviews" | "social";
};

type RadarTemplatesPayload = {
  generatedAt: string;
  templates: RadarTemplate[];
};

const COSTS_FALLBACK: CostBreakdown = {
  currency: "TRY",
  generatedAt: new Date().toISOString(),
  items: [
    { key: "infra", label: "Sunucu & veritabanı (Lovable Cloud)", monthly: 1850, note: "Orta yoğunluk, ~10k MAU" },
    { key: "maps", label: "Google Maps Platform (Places + Geocoding)", monthly: 4200, note: "~120k istek/ay" },
    { key: "ai", label: "AI Gateway (Gemini Flash, skorlama)", monthly: 2750, note: "~1.5M token/ay" },
    { key: "email", label: "Transactional e-posta (Resend)", monthly: 480, note: "~25k e-posta/ay" },
    { key: "domain", label: "Alan adı + SSL + CDN", monthly: 320, note: "Yıllık ortalama" },
    { key: "support", label: "Müşteri desteği (1 part-time)", monthly: 7500, note: "20 sa/hafta" },
  ],
  totalMonthly: 17100,
  perScan: 0.42,
  perLead: 18.5,
  assumptions: "Aylık ~40.000 işletme taraması ve ~920 nitelikli müşteri adayı varsayımı.",
};

const RADAR_FALLBACK: RadarTemplatesPayload = {
  generatedAt: new Date().toISOString(),
  templates: [
    { slug: "web-missing",     category: "web",     title: "Modern web sitesi eksik", body: "Google İşletme kaydı var ama web sitesi yok. Tek sayfa dönüşüm odaklı bir site kapanış oranını yükseltebilir.", uplift: "+%35 dönüşüm" },
    { slug: "local-seo",       category: "seo",     title: "Yerel SEO fırsatı", body: "Yerel SEO + Google İşletme optimizasyonu ilk 3'e taşıyabilir.", uplift: "+%50 trafik" },
    { slug: "tech-seo",        category: "seo",     title: "Teknik SEO iyileştirme", body: "Site hızı, mobil uygunluk ve schema.org işaretlemesi sıralamayı yükseltir.", uplift: "+%18 organik" },
    { slug: "reviews-low",     category: "reviews", title: "Yorum sayısı düşük", body: "SMS/QR ile otomatik yorum toplama kurulmalı.", uplift: "+2.0★ sosyal kanıt" },
    { slug: "reviews-manage",  category: "reviews", title: "Yorum yönetimi", body: "Olumsuz yorumlara profesyonel yanıt + müşteri deneyimi iyileştirmesi.", uplift: "+0.4★ hedef" },
    { slug: "ads-local",       category: "ads",     title: "Google & Meta reklam", body: "5 km coğrafi hedefli kampanya, günlük ₺100 test bütçe.", uplift: "3-4x ROAS" },
    { slug: "social-ig",       category: "social",  title: "Instagram içerik takvimi", body: "Haftada 3 gönderi + günlük hikaye ile organik erişim.", uplift: "+%40 etkileşim" },
  ],
};

async function refreshCosts(apiKey: string): Promise<CostBreakdown> {
  const prompt = `Türkiye'de 2026 yılında çalışan, KOBİ'lere yapay zekâ destekli işletme keşif/CRM SaaS'ı sunan bir startup'ın aylık operasyonel maliyetini hesapla.
Varsayımlar: ~10.000 aylık aktif kullanıcı, ~40.000 işletme taraması/ay, ~920 nitelikli lead/ay, Google Maps Platform + Lovable Cloud + Lovable AI Gateway (Gemini Flash) + Resend kullanımı, 1 part-time destek.
SADECE şu JSON şemasına uyan geçerli JSON döndür, başka metin yazma:
{"items":[{"key":string,"label":string,"monthly":number,"note":string}],"totalMonthly":number,"perScan":number,"perLead":number,"assumptions":string}
Tutarlar Türk Lirası, KDV hariç, gerçekçi 2026 piyasa fiyatları. 5-7 kalem.`;

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "You are a fintech analyst. Respond with valid JSON only." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`ai gateway ${res.status}`);
  const json = await res.json();
  const content: string = json?.choices?.[0]?.message?.content ?? "";
  const parsed = JSON.parse(content);
  const items: CostItem[] = Array.isArray(parsed.items)
    ? parsed.items.map((i: { key?: string; label: string; monthly: number; note?: string }) => ({
        key: i.key ?? i.label, label: i.label, monthly: Number(i.monthly) || 0, note: i.note ?? "",
      }))
    : [];
  if (items.length === 0) throw new Error("empty items");
  const totalMonthly = typeof parsed.totalMonthly === "number"
    ? parsed.totalMonthly
    : items.reduce((a, b) => a + (b.monthly ?? 0), 0);
  return {
    currency: "TRY",
    generatedAt: new Date().toISOString(),
    items,
    totalMonthly,
    perScan: Number(parsed.perScan) || COSTS_FALLBACK.perScan,
    perLead: Number(parsed.perLead) || COSTS_FALLBACK.perLead,
    assumptions: typeof parsed.assumptions === "string" ? parsed.assumptions : COSTS_FALLBACK.assumptions,
  };
}

async function refreshRadarTemplates(apiKey: string): Promise<RadarTemplatesPayload> {
  const prompt = `Türkiye'deki KOBİ'ler için genel amaçlı dijital pazarlama tavsiye şablonları üret. Tavsiyeler bir işletmenin (kategori: perakende/restoran/hizmet/klinik vb.) web sitesi eksikliği, düşük yorum sayısı, yerel SEO, reklam ve sosyal medya alanlarındaki sık karşılaşılan sorunlara çözüm sunmalı.
SADECE şu JSON şemasına uyan geçerli JSON döndür, başka metin yazma:
{"templates":[{"slug":string,"category":"seo"|"web"|"ads"|"reviews"|"social","title":string,"body":string,"uplift":string}]}
En az 7, en fazla 10 şablon üret. Metinler Türkçe, kısa ve uygulanabilir olsun.`;

  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey },
    body: JSON.stringify({
      model: "google/gemini-2.5-flash",
      messages: [
        { role: "system", content: "You are a local SEO consultant. Respond with valid JSON only." },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`ai gateway ${res.status}`);
  const json = await res.json();
  const content: string = json?.choices?.[0]?.message?.content ?? "";
  const parsed = JSON.parse(content);
  const templates: RadarTemplate[] = Array.isArray(parsed.templates)
    ? parsed.templates
        .filter((t: { title?: string; body?: string }) => t?.title && t?.body)
        .map((t: RadarTemplate, i: number) => ({
          slug: t.slug ?? `tpl-${i}`,
          category: (["seo", "web", "ads", "reviews", "social"].includes(t.category) ? t.category : "seo") as RadarTemplate["category"],
          title: String(t.title),
          body: String(t.body),
          uplift: String(t.uplift ?? ""),
        }))
    : [];
  if (templates.length === 0) throw new Error("empty templates");
  return { generatedAt: new Date().toISOString(), templates };
}

async function upsertCache(key: string, payload: unknown) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin
    .from("ai_cache")
    .upsert({ key, payload: payload as never, generated_at: new Date().toISOString() });
}

export const Route = createFileRoute("/api/public/hooks/refresh-ai-cache")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Only the scheduled pg_cron job knows this secret (stored in private_config,
        // readable exclusively by the service role). The public anon key is NOT accepted.
        const provided = request.headers.get("x-refresh-secret") ?? "";
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: cfg } = await supabaseAdmin
          .from("private_config")
          .select("value")
          .eq("key", "refresh_cache_secret")
          .maybeSingle();
        const expected = cfg?.value ?? "";
        if (!expected || provided.length !== expected.length || provided !== expected) {
          return new Response(JSON.stringify({ error: "unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }


        const lovableKey = process.env.LOVABLE_API_KEY;
        const results: Record<string, { ok: boolean; message?: string }> = {};

        try {
          const costs = lovableKey ? await refreshCosts(lovableKey).catch(() => COSTS_FALLBACK) : COSTS_FALLBACK;
          await upsertCache("realistic_costs", costs);
          results.realistic_costs = { ok: true };
        } catch (e) {
          results.realistic_costs = { ok: false, message: e instanceof Error ? e.message : String(e) };
        }

        try {
          const templates = lovableKey ? await refreshRadarTemplates(lovableKey).catch(() => RADAR_FALLBACK) : RADAR_FALLBACK;
          await upsertCache("radar_templates", templates);
          results.radar_templates = { ok: true };
        } catch (e) {
          results.radar_templates = { ok: false, message: e instanceof Error ? e.message : String(e) };
        }

        return new Response(JSON.stringify({ refreshed_at: new Date().toISOString(), results }), {
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});
