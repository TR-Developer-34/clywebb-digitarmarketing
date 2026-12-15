import { Link } from "@tanstack/react-router";
import { ArrowRight, Compass, Radar, Building2, ChartNoAxesCombined, ShieldCheck, Check, Pause, Play, Search, Sparkles } from "lucide-react";

type Props = { tr: boolean; motionPaused: boolean; onToggleMotion: () => void };

export function PublicAmberHero({ tr, motionPaused, onToggleMotion }: Props) {
  const text = (turkish: string, english: string) => tr ? turkish : english;
  return (
    <section className="public-hero amber-hero relative overflow-hidden border-b border-border">
      <div className="amber-grid" aria-hidden="true" />
      <div className="amber-beam" aria-hidden="true" />
      <div className="public-intro relative mx-auto max-w-4xl px-5 pb-12 pt-16 text-center sm:px-8 sm:pt-20">
        <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3.5 py-2 text-xs font-medium text-primary"><Sparkles className="h-3.5 w-3.5" aria-hidden="true" />{text("Dijital hizmetler için akıllı işletme keşfi", "Smart business discovery for digital services")}</p>
        <h1 className="mt-6 text-4xl font-medium leading-[1.12] tracking-[-0.045em] sm:text-6xl lg:text-7xl">{text("Potansiyeli keşfedin.", "Discover the potential.")}<br /><span className="amber-headline">{text("Yeni fırsatlara odaklanın.", "Focus on new opportunities.")}</span></h1>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{text("İşletmeleri keşfedin, dijital ihtiyaçlarını anlayın ve bir sonraki müşterinizi bulun. ClyWebb ile her keşif, yeni bir başlangıç.", "Discover businesses, understand their digital needs and find your next customer. With ClyWebb, every discovery is a new beginning.")}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/auth" search={{ mode: "signup" }} className="public-cta amber-primary inline-flex items-center gap-3 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground">{text("Ücretsiz kayıt ol", "Sign up free")}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          <a href="#ozellikler" className="public-cta inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-6 py-3.5 text-sm font-medium">{text("Sistemi incele", "Explore ClyWebb")}<Compass className="h-4 w-4" aria-hidden="true" /></a>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />{text("Free paketle başlayın", "Start with Free")}</span>
          <button type="button" aria-pressed={motionPaused} onClick={onToggleMotion} className="inline-flex items-center gap-1.5 rounded-full px-2 py-1.5 hover:text-foreground">{motionPaused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}{motionPaused ? text("Arka plan hareketini aç", "Resume background motion") : text("Arka plan hareketini durdur", "Pause background motion")}</button>
        </div>
      </div>
      <div className="amber-preview-wrap relative mx-auto max-w-5xl px-5 sm:px-8">
        <div className="amber-preview" role="img" aria-label={text("ClyWebb paneli örnek görünümü; gerçek hesap verisi değildir", "Illustrative ClyWebb dashboard; not real account data")}>
          <aside className="amber-preview-sidebar hidden sm:block">
            <div className="mb-8 flex items-center gap-2 text-sm font-semibold"><Radar className="h-5 w-5 text-primary" />ClyWebb<span className="text-primary">.io</span></div>
            <p className="mb-3 text-[9px] tracking-widest text-muted-foreground">{text("ÇALIŞMA ALANI", "WORKSPACE")}</p>
            {[{ icon: ChartNoAxesCombined, label: text("Genel bakış", "Overview") }, { icon: Radar, label: "Radar" }, { icon: Building2, label: text("İşletmeler", "Businesses") }, { icon: Compass, label: text("Keşfet", "Discover") }, { icon: ShieldCheck, label: "Guard" }].map(({ icon: Icon, label }, index) => <div key={label} className={`mb-2 flex items-center gap-2 rounded-lg px-3 py-2.5 text-[11px] ${index === 0 ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}><Icon className="h-3.5 w-3.5" />{label}</div>)}
            <div className="mt-12 rounded-lg border border-border p-3 text-[10px] leading-5 text-muted-foreground">{text("Bir sonraki fırsatınız, hemen yakınınızda.", "Your next opportunity is right around the corner.")}</div>
          </aside>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 text-[10px] text-muted-foreground sm:px-6"><span className="inline-flex items-center gap-2"><Search className="h-3 w-3" />{text("İşletmeleri ve fırsatları keşfedin", "Explore businesses and opportunities")}</span><span className="rounded-full border border-primary/20 bg-primary/5 px-2 py-1 text-primary">{text("Örnek panel", "Demo dashboard")}</span></div>
            <div className="p-4 sm:p-6">
              <div className="mb-5 flex items-center justify-between"><div><p className="text-lg font-semibold tracking-tight sm:text-xl">{text("Fırsatlarınıza genel bakış", "Your opportunity overview")}</p><p className="mt-1 text-[10px] text-muted-foreground">{text("Keşfedin. Analiz edin. Bir adım öne geçin.", "Discover. Analyse. Get one step ahead.")}</p></div><Radar className="hidden h-7 w-7 text-primary sm:block" /></div>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[{ label: text("Bulunan işletmeler", "Businesses found"), value: "48", note: text("Bölgenizdeki fırsatlar", "Opportunities nearby") }, { label: text("Dijital ihtiyaç", "Digital needs"), value: "32", note: text("Web sitesi sinyalleri", "Website signals") }, { label: text("Ortalama AI skoru", "Average AI score"), value: "86", note: text("Örnek değerlendirme", "Sample assessment") }, { label: text("Radar alanı", "Radar area"), value: "2 km", note: text("Pro Plus örneği", "Pro Plus example") }].map(item => <div key={item.label} className="amber-metric rounded-xl border border-border bg-card p-3"><p className="text-[10px] text-muted-foreground">{item.label}</p><p className="my-2 text-xl font-semibold sm:text-2xl">{item.value}</p><p className="text-[9px] text-primary">{item.note}</p></div>)}
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1.3fr_1fr]">
                <div className="rounded-xl border border-border bg-card p-4"><div className="flex justify-between text-xs"><span>{text("Fırsat dağılımı", "Opportunity trend")}</span><span className="text-[9px] text-muted-foreground">{text("Örnek analiz", "Sample analysis")}</span></div><svg viewBox="0 0 420 150" className="mt-4 w-full" aria-hidden="true"><defs><linearGradient id="amber-chart-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity=".3" /><stop offset="100%" stopColor="var(--primary)" stopOpacity="0" /></linearGradient></defs>{[35, 75, 115].map(y => <path key={y} d={`M0 ${y}H420`} stroke="var(--border)" strokeDasharray="4 5" />)}<path d="M0 120 C30 115 35 94 70 97 S115 122 150 80 S200 100 240 63 S280 79 320 42 S370 38 420 15 L420 150 H0Z" fill="url(#amber-chart-fill)" /><path d="M0 120 C30 115 35 94 70 97 S115 122 150 80 S200 100 240 63 S280 79 320 42 S370 38 420 15" fill="none" stroke="var(--primary)" strokeWidth="2.5" /></svg><div className="flex justify-between text-[9px] text-muted-foreground"><span>01</span><span>07</span><span>14</span><span>21</span><span>28</span></div></div>
                <div className="rounded-xl border border-border bg-card p-4"><p className="text-xs">{text("Dijital ihtiyaç sinyalleri", "Digital need signals")}</p><div className="mt-6 space-y-5">{[{ label: text("Eksik web sitesi", "No website"), width: "82%" }, { label: text("Düşük Google puanı", "Low Google rating"), width: "61%" }, { label: text("Gelişim potansiyeli", "Growth potential"), width: "72%" }].map(item => <div key={item.label}><p className="mb-2 text-[10px] text-muted-foreground">{item.label}</p><div className="h-2 rounded-full bg-muted"><div className="amber-signal h-full rounded-full" style={{ width: item.width }} /></div></div>)}</div></div>
              </div>
            </div>
          </div>
        </div>
        <p className="relative py-5 text-center text-[11px] text-muted-foreground">{text("Örnek gösterimdir. Gerçek tarama başlatmaz ve paket hakkı kullanmaz.", "Illustrative demo. Does not run a real scan or use plan allowances.")}</p>
      </div>
    </section>
  );
}