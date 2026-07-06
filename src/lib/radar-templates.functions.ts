import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type RadarTemplate = {
  slug: string;
  category: "seo" | "web" | "ads" | "reviews" | "social";
  title: string;
  body: string;
  uplift: string;
};

export type RadarTemplatesPayload = {
  generatedAt: string;
  templates: RadarTemplate[];
};

const FALLBACK: RadarTemplatesPayload = {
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

/** Radar için AI önerileri — arka plandaki 6 saatlik job tarafından güncellenir. */
export const getRadarTemplates = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<RadarTemplatesPayload> => {
    try {
      const { data } = await context.supabase
        .from("ai_cache")
        .select("payload, generated_at")
        .eq("key", "radar_templates")
        .maybeSingle();
      const payload = data?.payload as RadarTemplatesPayload | undefined;
      if (payload && Array.isArray(payload.templates) && payload.templates.length > 0) {
        return { generatedAt: data?.generated_at ?? payload.generatedAt, templates: payload.templates };
      }
    } catch {
      // fall through
    }
    return FALLBACK;
  });
