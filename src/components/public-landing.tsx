import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Radar, Building2, ChartNoAxesCombined, Check, ShieldCheck, Compass, Plus, Minus } from "lucide-react";
import { BrandWordmark } from "@/components/brand";
import { RadarTerminal } from "@/components/radar-terminal";
import { TIER_QUOTAS, type Tier } from "@/lib/tier";
import { useI18n } from "@/lib/i18n";

export function PublicLanding() {
  const { lang, setLang } = useI18n();
  const [motionPaused, setMotionPaused] = useState(false);
  const tr = lang === "tr";
  const text = (turkish: string, english: string) => tr ? turkish : english;
  const features = [
    { icon: Radar, number: "01", title: text("Bölgenizi keşfedin", "Discover your area"), description: text("Konuma ve sektöre göre işletmeleri bulun. Radar ile yakınınızdaki fırsatları tek bir yerde inceleyin.", "Find businesses by location and sector. Explore nearby opportunities in one place with Radar.") },
    { icon: Building2, number: "02", title: text("İhtiyacı görün", "See the need"), description: text("Web sitesi ve Google puanı gibi sinyalleri inceleyin. Dijital hizmetlerinize ihtiyaç duyabilecek işletmeleri belirleyin.", "Explore signals such as websites and Google ratings. Identify businesses that may need your digital services.") },
    { icon: ChartNoAxesCombined, number: "03", title: text("Fırsatları takip edin", "Track opportunities"), description: text("İşletme bilgilerini ve analizleri panelinizden değerlendirin. Paketinizin haklarıyla keşfinizi genişletin.", "Review business information and analytics from your dashboard. Expand your discovery with your plan’s allowances.") },
  ];
  const plans: { tier: Tier; name: string; price: string; radius: string; tagline: string }[] = [
    { tier: "free", name: "Free", price: "0", radius: "250 m", tagline: text("İlk fırsatınızı keşfedin", "Discover your first opportunity") },
    { tier: "pro", name: "Pro", price: "500", radius: "1 km", tagline: text("Keşif alanınızı büyütün", "Expand your discovery") },
    { tier: "proPlus", name: "Pro Plus", price: "1.500", radius: "2 km", tagline: text("Daha geniş alan, daha çok işletme", "More reach, more businesses") },
  ];
  return (
    <div className={`public-site min-h-screen bg-background text-foreground ${motionPaused ? "motion-paused" : ""}`}>
      <div className="public-ambient" aria-hidden="true" />
      <a href="#public-main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-background focus:p-3">{text("İçeriğe geç", "Skip to content")}</a>
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
          <Link to="/" aria-label="ClyWebb" className="public-brand shrink-0"><BrandWordmark className="text-xl sm:text-2xl" /></Link>
          <nav aria-label={text("Site menüsü", "Website navigation")} className="hidden items-center gap-7 text-sm text-muted-foreground lg:flex">
            <a href="#ozellikler" className="hover:text-foreground">{text("Nasıl çalışır?", "How it works")}</a>
            <a href="#paketler" className="hover:text-foreground">{text("Paketler", "Plans")}</a>
            <a href="#sorular" className="hover:text-foreground">{text("Sık sorulan sorular", "FAQ")}</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-4">
            <button type="button" aria-label={text("Switch to English", "Türkçeye geç")} onClick={() => setLang(tr ? "en" : "tr")} className="hidden rounded-md px-2 py-2 text-xs text-muted-foreground hover:text-foreground sm:block">{tr ? "EN" : "TR"}</button>
            <Link to="/auth" search={{ mode: "signin" }} className="whitespace-nowrap text-xs font-semibold sm:text-sm">{text("Üye girişi", "Member login")}</Link>
            <Link to="/auth" search={{ mode: "signup" }} className="public-cta hidden rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90 sm:inline-flex">{text("Ücretsiz kayıt ol", "Sign up free")}</Link>
          </div>
        </div>
      </header>
      <main id="public-main">
        <section className="public-hero relative overflow-hidden border-b border-border">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="public-intro relative min-w-0">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" />{text("Dijital hizmetler için akıllı işletme keşfi", "Smart business discovery for digital services")}</p>
              <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight sm:text-5xl xl:text-6xl">{text("Bir sonraki müşteriniz", "Your next customer")}<br /><span className="text-primary">{text("sandığınızdan yakın.", "is closer than you think.")}</span></h1>
              <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground">{text("ClyWebb ile işletmeleri keşfedin, dijital ihtiyaçlarını anlayın ve yeni müşteri fırsatlarına odaklanın. Radar, işletme analizi ve keşif araçları tek bir panelde.", "Discover businesses, understand their digital needs and focus on new customer opportunities. Radar, business insights and discovery tools in one dashboard.")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/auth" search={{ mode: "signup" }} className="public-cta inline-flex items-center gap-3 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground hover:opacity-90">{text("Ücretsiz kayıt ol", "Sign up free")}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
                <a href="#ozellikler" className="public-cta inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3.5 text-sm font-medium">{text("Sistemi incele", "Explore ClyWebb")}<Compass className="h-4 w-4" aria-hidden="true" /></a>
              </div>
              <button type="button" aria-pressed={motionPaused} onClick={() => setMotionPaused(value => !value)} className="mt-5 rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground">{motionPaused ? text("Arka plan hareketini aç", "Resume background motion") : text("Arka plan hareketini durdur", "Pause background motion")}</button>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />{text("Free paketle başlayın · İhtiyacınıza göre yükseltin", "Start with Free · Upgrade when you need more")}</p>
            </div>
            <div className="relative min-w-0">
              <RadarTerminal editorOnly />
              <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">{text("Örnek gösterimdir. Gerçek tarama başlatmaz ve paket hakkı kullanmaz.", "Illustrative demo. Does not run a real scan or use plan allowances.")}</p>
            </div>
          </div>
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-5 pb-8 text-sm text-muted-foreground sm:grid-cols-3 sm:px-8">
            {[text("Konum odaklı radar", "Location-based radar"), text("Dijital ihtiyaç analizi", "Digital needs insights"), text("Paketinize uygun keşif", "Discovery that fits your plan")].map(label => <div key={label} className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" aria-hidden="true" />{label}</div>)}
          </div>
        </section>
        <section id="ozellikler" aria-labelledby="features-title" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 sm:px-8 sm:py-20">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">{text("Keşiften fırsata", "From discovery to opportunity")}</p>
          <h2 id="features-title" className="mt-3 text-3xl font-semibold tracking-tight">{text("Daha az arama. Daha net bir yön.", "Less searching. More direction.")}</h2>
          <div className="mt-9 grid gap-5 md:grid-cols-3">
            {features.map(({icon: Icon,number,title,description}) => <article key={number} className="rounded-2xl border border-border bg-card p-6"><div className="mb-8 flex items-center justify-between"><span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-6 w-6" aria-hidden="true" /></span><span className="font-mono text-xs text-muted-foreground">/ {number}</span></div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p></article>)}
          </div>
        </section>
        <section id="paketler" aria-labelledby="plans-title" className="border-y border-border bg-muted/25">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="text-center"><p className="text-xs font-semibold uppercase tracking-widest text-primary">{text("Size uygun başlangıç", "Your starting point")}</p><h2 id="plans-title" className="mt-3 text-3xl font-semibold">{text("Hedefiniz büyüdükçe, alanınız büyüsün.", "Grow your reach as your goals grow.")}</h2><p className="mt-3 text-sm text-muted-foreground">{text("Önce ücretsiz deneyin. Daha fazlası için paketinizi seçin.", "Try Free first. Choose a plan when you need more.")}</p></div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {plans.map(plan => <article key={plan.tier} className={`relative flex flex-col rounded-2xl border bg-card p-6 ${plan.tier === "pro" ? "border-primary" : "border-border"}`}>
                <h3 className="text-xl font-semibold">{plan.name}</h3><p className="mt-2 text-sm text-muted-foreground">{plan.tagline}</p><p className="mt-6"><span className="text-4xl font-semibold tracking-tight">₺{plan.price}</span><span className="ml-2 text-xs text-muted-foreground">/ {text("ay", "month")}</span></p>
                <ul className="my-7 space-y-3 text-sm"><li className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{TIER_QUOTAS[plan.tier].monthlyScans} {text("aylık işletme tarama hakkı", "monthly business scans")}</li><li className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{plan.radius} {text("radar mesafesi", "radar range")}</li><li className="flex gap-2"><Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{text("İşletme keşfi ve temel analiz", "Business discovery and basic insights")}</li></ul>
                <Link to="/auth" search={{ mode: "signup" }} className={`mt-auto inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold ${plan.tier === "pro" ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"}`}>{text("Kayıt ol ve başla", "Sign up to get started")}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </article>)}
            </div>
            <p className="mt-5 text-center text-xs text-muted-foreground">{text("Ücretli paketler, hesabınızdan satın alındıktan ve ödeme doğrulandıktan sonra aktif olur.", "Paid plans activate after purchase and verified payment in your account.")}</p>
          </div>
        </section>
        <section id="sorular" aria-labelledby="faq-title" className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
          <h2 id="faq-title" className="mb-8 text-3xl font-semibold tracking-tight">{text("Aklınızdaki sorular", "Your questions, answered")}</h2>
          {[
            [text("ClyWebb kimler için?", "Who is ClyWebb for?"),text("Dijital pazarlama uzmanları, ajanslar ve işletmelere web sitesi ya da dijital hizmet sunan kişiler için işletme keşif araçları sunar.", "ClyWebb offers business discovery tools for digital marketers, agencies and people offering websites or digital services to businesses.")],
            [text("Kayıt olmadan sistemi inceleyebilir miyim?", "Can I explore without an account?"),text("Evet. Bu sayfadan sistemi ve paketleri inceleyebilirsiniz. Radar ve kişisel panelinizi kullanmak için kayıt olup giriş yapmanız gerekir.", "Yes. Explore the product and plans here. Create an account and sign in to use Radar and your personal dashboard.")],
            [text("Zaten üyeyim, nasıl giriş yaparım?", "I already have an account. How do I sign in?"),text("Sayfanın üstündeki Üye girişi bağlantısını kullanın. Giriş yaptıktan sonra mevcut panelinize geçersiniz.", "Use Member login at the top of this page. After signing in, you will reach your existing dashboard.")],
            [text("Verilerim ve haklarım nerede açıklanıyor?", "Where can I read about my data and rights?"),text("KVKK aydınlatma metnini sayfanın altındaki bağlantıdan okuyabilirsiniz. Kayıt sonrası mevcut KVKK onay adımı korunur.", "Read the KVKK disclosure using the link below. The existing consent step after registration is preserved.")],
          ].map(([question,answer]) => <details key={question} className="group border-b border-border py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{question}<Plus className="h-4 w-4 shrink-0 group-open:hidden" aria-hidden="true" /><Minus className="hidden h-4 w-4 shrink-0 group-open:block" aria-hidden="true" /></summary><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{answer}</p></details>)}
        </section>
        <section className="mx-5 mb-16 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-10 text-center sm:mx-8">
          <h2 className="text-2xl font-semibold sm:text-3xl">{text("Yeni fırsatlara bir adım atın.", "Take a step towards new opportunities.")}</h2><p className="mt-3 text-sm text-muted-foreground">{text("ClyWebb’i tanıdınız. Şimdi kendi bölgenizi keşfedin.", "You’ve met ClyWebb. Now discover your own area.")}</p><Link to="/auth" search={{ mode: "signup" }} className="public-cta mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">{text("Ücretsiz kayıt ol", "Sign up free")}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </section>
      </main>
      <footer className="border-t border-border"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-5 py-7 sm:px-8"><div><BrandWordmark className="text-xl" /><p className="mt-2 text-xs text-muted-foreground">{text("İşletmeleri keşfedin. Fırsatlara odaklanın.", "Discover businesses. Focus on opportunities.")}</p></div><div className="flex items-center gap-5 text-xs text-muted-foreground"><Link to="/kvkk" className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" aria-hidden="true" />{text("KVKK aydınlatma metni", "KVKK disclosure")}</Link><Link to="/auth" search={{ mode: "signin" }}>{text("Üye girişi", "Member login")}</Link></div></div></footer>
    </div>
  );
}