import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type CostBreakdown = {
  currency: "TRY";
  generatedAt: string;
  items: Array<{
    key: string;
    label: string;
    monthly: number;
    note: string;
  }>;
  totalMonthly: number;
  perScan: number;
  perLead: number;
  assumptions: string;
};

/**
 * AI-calculated realistic monthly operating cost for running ClyWebb
 * (Türkiye, 2026 prices). Falls back to a sensible static estimate if the
 * AI gateway is unavailable so the UI never breaks.
 */
export const getRealisticCosts = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(
  async ({ context }): Promise<CostBreakdown> => {
    const fallback: CostBreakdown = {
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

    // 1) Prefer the cached row written by the 6-hourly background refresh job.
    try {
      const { data: cached } = await context.supabase
        .from("ai_cache")
        .select("payload, generated_at")
        .eq("key", "realistic_costs")
        .maybeSingle();
      if (cached?.payload) {
        const p = cached.payload as Partial<CostBreakdown>;
        if (Array.isArray(p.items) && p.items.length > 0) {
          return {
            currency: "TRY",
            generatedAt: cached.generated_at ?? new Date().toISOString(),
            items: p.items,
            totalMonthly: Number(p.totalMonthly) || fallback.totalMonthly,
            perScan: Number(p.perScan) || fallback.perScan,
            perLead: Number(p.perLead) || fallback.perLead,
            assumptions: typeof p.assumptions === "string" ? p.assumptions : fallback.assumptions,
          };
        }
      }
    } catch {
      // fall through to live AI computation
    }

    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) return fallback;

    try {
      const prompt = `Türkiye'de 2026 yılında çalışan, KOBİ'lere yapay zekâ destekli işletme keşif/CRM SaaS'ı sunan bir startup'ın aylık operasyonel maliyetini hesapla.
Varsayımlar: ~10.000 aylık aktif kullanıcı, ~40.000 işletme taraması/ay, ~920 nitelikli lead/ay, Google Maps Platform + Lovable Cloud + Lovable AI Gateway (Gemini Flash) + Resend kullanımı, 1 part-time destek.
SADECE şu JSON şemasına uyan geçerli JSON döndür, başka metin yazma:
{"items":[{"key":string,"label":string,"monthly":number,"note":string}],"totalMonthly":number,"perScan":number,"perLead":number,"assumptions":string}
Tutarlar Türk Lirası, KDV hariç, gerçekçi 2026 piyasa fiyatları. 5-7 kalem.`;

      const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Lovable-API-Key": apiKey,
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            { role: "system", content: "You are a fintech analyst. Respond with valid JSON only." },
            { role: "user", content: prompt },
          ],
          response_format: { type: "json_object" },
        }),
      });

      if (!res.ok) return fallback;
      const json = await res.json();
      const content: string = json?.choices?.[0]?.message?.content ?? "";
      const parsed = JSON.parse(content);

      const items = Array.isArray(parsed.items) ? parsed.items : [];
      if (items.length === 0) return fallback;
      const totalMonthly =
        typeof parsed.totalMonthly === "number"
          ? parsed.totalMonthly
          : items.reduce((a: number, b: { monthly?: number }) => a + (b.monthly ?? 0), 0);

      return {
        currency: "TRY",
        generatedAt: new Date().toISOString(),
        items: items.map((i: { key?: string; label: string; monthly: number; note?: string }) => ({
          key: i.key ?? i.label,
          label: i.label,
          monthly: Number(i.monthly) || 0,
          note: i.note ?? "",
        })),
        totalMonthly,
        perScan: Number(parsed.perScan) || fallback.perScan,
        perLead: Number(parsed.perLead) || fallback.perLead,
        assumptions: typeof parsed.assumptions === "string" ? parsed.assumptions : fallback.assumptions,
      };
    } catch {
      return fallback;
    }
  },
);
