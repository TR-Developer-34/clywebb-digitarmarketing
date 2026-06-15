import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "tr" | "en";

type Dict = Record<string, string>;

const tr: Dict = {
  "nav.logs": "Loglar",
  "nav.overview": "Genel Bakış",
  "nav.search": "İşletme Arama",
  "nav.radar": "Radar",
  "nav.discover": "Keşfet",
  "nav.analytics": "Analitik",
  "nav.profile": "Profil",
  "nav.kvkk": "KVKK",
  "brand.tagline": "Yapay Zekâ İstihbaratı",
  "pro.title": "Pro Plan",
  "pro.headline": "Sınırsız yapay zekâ taraması",
  "pro.body": "Türkiye genelinde tüm sektörlere ulaşın.",
  "pro.cta": "Yükselt",

  "auth.signin": "Giriş yap",
  "auth.signout": "Çıkış yap",
  "auth.signup": "Kayıt ol",
  "auth.guest": "Misafir",

  "radar.title": "Radar",
  "radar.subtitle": "50 km yarıçapındaki işletmeleri tarayın ve reklam ihtiyacını görün",
  "radar.scan": "Çevremi tara",
  "radar.found": "Bulunan",
  "radar.avgNeed": "Ort. ihtiyaç",
  "radar.highNeed": "Yüksek ihtiyaç",
  "radar.notLocated": "Konum bekleniyor — 'Çevremi tara'ya basın",
  "radar.empty": "Henüz veri yok. 'Çevremi tara' ile başlayın.",
  "radar.scanning": "İşletmeler taranıyor…",

  "profile.title": "Profil",
  "profile.subtitle": "Hesap, ajans bilgileri ve tercihler",
  "profile.save": "Değişiklikleri kaydet",
  "profile.saved": "Kaydedildi ✓",
  "profile.account": "Profil düzenleme",
  "profile.agency": "Şirket bilgileri",
  "profile.notifications": "Bildirim ayarları",
  "profile.app": "Uygulama ayarları",
  "profile.privacy": "KVKK ve Gizlilik",
  "profile.billing": "Faturalama",
  "profile.security": "Güvenlik",
  "profile.moderator": "Moderatör Paneli",
  "profile.name": "Ad Soyad",
  "profile.email": "E-posta",
  "profile.phone": "Telefon",
  "profile.city": "Şehir",
  "profile.company": "Şirket adı",
  "profile.website": "Web sitesi",
  "profile.bio": "Hakkında",
  "profile.scans": "Tarama",
  "profile.leads": "Aday",
  "profile.won": "Kazanılan",
  "profile.notif.opps": "Yeni fırsat bildirimleri",
  "profile.notif.weekly": "Haftalık özet e-postası",
  "profile.notif.product": "Ürün güncellemeleri",
  "profile.notif.radar": "Radar uyarıları",
  "profile.app.darkMode": "Karanlık tema",
  "profile.app.compact": "Kompakt görünüm",
  "profile.app.autoScan": "Konumda otomatik tarama",
  "profile.privacy.consent": "Pazarlama amaçlı veri paylaşımına izin ver",
  "profile.privacy.analytics": "Anonim kullanım analitiğine izin ver",
  "profile.privacy.download": "Verilerimi indir",
  "profile.privacy.delete": "Hesabımı ve verilerimi sil",
  "profile.nextBill": "Sonraki ödeme",
  "profile.manage": "Yönet",
  "profile.changePass": "Şifreyi değiştir",
  "profile.enable2fa": "İki faktörlü doğrulamayı etkinleştir",
  "profile.signOut": "Çıkış yap",

  "logs.title": "Erişim Logları",
  "logs.subtitle": "Güvenlik denetimi — kullanıcı giriş ve kayıt kayıtları",
  "logs.user": "Kullanıcı",
  "logs.action": "İşlem",
  "logs.ip": "IP Adresi",
  "logs.location": "Konum",
  "logs.device": "Cihaz",
  "logs.date": "Tarih",
  "logs.noData": "Henüz erişim logu bulunmuyor.",
  "logs.records": "kayıt",
  "logs.signinRequired": "Logları görüntülemek için giriş yapmalısınız.",
  "logs.forbidden": "Bu sayfaya erişim yetkiniz yok. Sadece moderatörler görüntüleyebilir.",
  "logs.actionSignUp": "Kayıt",
  "logs.actionSignIn": "Giriş",
  "profile.guestTitle": "Hesabınıza giriş yapın",
  "profile.guestBody": "Profilinizi düzenlemek ve verilerinizi kaydetmek için giriş yapın.",


  "overview.title": "Genel Bakış",
  "overview.subtitle": "Pazarınızdan gerçek zamanlı yapay zekâ sinyalleri",
  "overview.newScan": "Yeni tarama",
  "stat.analyzed": "Analiz Edilen İşletme",
  "stat.opportunities": "Yeni Fırsatlar",
  "stat.conversion": "Dönüşüm Oranı",
  "stat.revenue": "Gelir Potansiyeli",
  "vsLastMonth": "geçen aya göre",
  "chart.pipeline": "Pipeline büyümesi",
  "chart.pipelineSub": "Taranan vs nitelikli müşteri adayı — son 7 ay",
  "chart.scanned": "Taranan",
  "chart.leads": "Adaylar",
  "ai.insights": "Yapay Zekâ İçgörüleri",
  "ai.insightsSub": "Verinizden gelen canlı öneriler",
  "top.title": "En iyi fırsatlar",
  "top.sub": "Bu haftanın en yüksek puanlı işletmeleri",
  "top.viewAll": "Tümünü gör",
  "th.business": "İşletme",
  "th.industry": "Sektör",
  "th.city": "Şehir",
  "th.score": "Skor",
  "th.revenue": "Gelir",
  "cta.discover": "Yeni işletmeler keşfedin",
  "cta.discoverSub": "Şehir, sektör ve fırsat skoruna göre yapay zekâ taraması başlatın.",
  "cta.openSearch": "İşletme Aramayı Aç",

  "pricing.title": "Şeffaf fiyatlandırma",
  "pricing.sub": "Türkiye pazarına göre aylık planlar — istediğin zaman iptal et.",
  "pricing.vatNote": "KDV dahil değildir.",
  "pricing.month": "ay",
  "pricing.popular": "En çok tercih edilen",
  "pricing.choose": "Bu planı seç",
  "pricing.starter": "Başlangıç",
  "pricing.starterTag": "Freelancer'lar ve yeni başlayanlar için.",
  "pricing.pro": "Profesyonel",
  "pricing.proTag": "Aktif satış ve pazarlama ekipleri için.",
  "pricing.agency": "Ajans",
  "pricing.agencyTag": "Çoklu marka yöneten ajanslar için.",
  "pricing.f.scans250": "Aylık 250 işletme taraması",
  "pricing.f.scans1500": "Aylık 1.500 işletme taraması",
  "pricing.f.scansUnlimited": "Sınırsız işletme taraması",
  "pricing.f.radar25": "25 km radar yarıçapı",
  "pricing.f.radar50": "50 km radar yarıçapı",
  "pricing.f.export": "CSV / Excel dışa aktarım",
  "pricing.f.aiInsights": "AI içgörü ve skorlama",
  "pricing.f.crmSync": "CRM senkronizasyonu",
  "pricing.f.seats5": "5 kullanıcı koltuğu",
  "pricing.f.whiteLabel": "Beyaz etiket raporlar",
  "pricing.f.api": "API erişimi",
  "pricing.f.emailSupport": "E-posta desteği",
  "pricing.f.prioritySupport": "Öncelikli destek",
  "pricing.f.dedicated": "Atanmış müşteri temsilcisi",

  "costs.title": "AI ile hesaplanmış aylık işletme maliyeti",
  "costs.live": "Canlı",
  "costs.assumptionsDefault": "Türkiye 2026 piyasa fiyatlarına göre gerçekçi operasyonel maliyet tahmini.",
  "costs.recalc": "Yeniden hesapla",
  "costs.totalMonth": "Toplam / ay",
  "costs.perScan": "Tarama başına",
  "costs.perLead": "Lead başına",

  "notfound.title": "Sayfa bulunamadı",
  "notfound.body": "Aradığınız sayfa mevcut değil veya taşınmış.",
  "notfound.home": "Ana sayfaya dön",
  "err.title": "Bu sayfa yüklenemedi",
  "err.body": "Tarafımızda bir sorun oluştu. Yenileyebilir veya ana sayfaya dönebilirsiniz.",
  "err.retry": "Tekrar dene",

  "search.title": "İşletme Arama",
  "search.matchSuffix": "işletme filtrelerle eşleşiyor",
  "search.placeholder": "İşletme adı, anahtar kelime veya alan adı ile ara…",
  "search.scoreAtLeast": "Fırsat skoru ≥",
  "search.mapTitle": "Canlı fırsat haritası",
  "search.mapSub": "Türkiye — gerçek zamanlı sinyaller",
  "search.empty": "Bu filtrelerle eşleşen işletme yok. Fırsat skorunu düşürmeyi deneyin.",
  "search.revenuePotential": "Gelir potansiyeli",

  "detail.back": "Geri",
  "detail.startOutreach": "İletişimi başlat",
  "detail.addToCrm": "CRM'e ekle",
  "detail.opportunity": "Fırsat",
  "detail.aiTitle": "Yapay Zekâ Önerileri",
  "detail.aiSub": "Dönüşüme göre sıralanmış pazarlama açıları",
  "detail.scoreBreakdown": "Skor dağılımı",
  "detail.contact": "İletişim",
  "detail.deal": "Tahmini anlaşma değeri",
  "detail.window": "· 14 günlük pitch penceresi açık.",
  "ch.website": "Web Sitesi",
  "ch.social": "Sosyal Medya",
  "ch.reviews": "Yorumlar",




  "analytics.title": "Analitik",
  "analytics.subtitle": "Büyüme, dönüşüm ve yapay zekâ tahminleri",
  "an.velocity": "Pipeline hızı",
  "an.mqlSql": "MQL→SQL oranı",
  "an.activeLeads": "Aktif adaylar",
  "an.accuracy": "Yapay zekâ doğruluğu",
  "an.scannedWon": "Taranan vs kazanılan",
  "an.scannedWonSub": "Aylık performans",
  "an.industryMix": "Sektör dağılımı",
  "an.industryMixSub": "Fırsatların bulunduğu yer",
  "an.forecast": "90 günlük yapay zekâ tahmini",
  "an.forecastSub": "Mevcut iletişim hızına göre öngörülen pipeline",

  "search.allCities": "Tüm şehirler",
  "search.allIndustries": "Tüm sektörler",
  "search.beta": "Beta",
  "search.pinned": "işletme haritada",
  "search.socialSuffix": "sosyal",

  "detail.notFoundTitle": "Bulunamadı",
  "detail.notFoundBody": "Aradığınız işletme mevcut değil.",
  "detail.errorTitle": "Hata",
  "detail.websiteMissing": "Web sitesi yok",
  "detail.websiteOutdated": "Eski tasarımlı site",
  "detail.websiteModern": "Modern site",
  "detail.websiteDetail": "Mobil skor 38 • LCP 4.8s • Yapısal veri yok",
  "detail.socialMetricSuffix": "/100 aktivite",
  "detail.socialDetail": "Son gönderi 11 gün önce • 1.2k takipçi • %2.3 etkileşim",
  "detail.reviewsMetricSuffix": "★ ortalama",
  "detail.reviewsDetailSuffix": "yorum • Son 30 günde 3 yanıtsız • Duygu +0.62",
  "rec.r1.title": "Modern web sitesi yenilemesiyle başlayın",
  "rec.r1.body": "Mevcut siteleri mobil optimizasyon ve dönüşüm takibinden yoksun. Lighthouse öncesi/sonrası karşılaştırması gösterin.",
  "rec.r1.uplift": "+%38 kapanış oranı",
  "rec.r2.title": "Yerel SEO + Google İşletme paketi sunun",
  "rec.r2.body": "Bölgedeki ilk 3 rakip, 20 öncelikli anahtar kelimenin 14'ünde üst sırada.",
  "rec.r2.uplift": "+₺2.400 MRR",
  "rec.r3.title": "Yorum yanıtlarını otomatikleştirin",
  "rec.r3.body": "Son 30 günde 3 yanıtsız 3★ yorum. AI otomatik yanıtı hızlı kazanım olarak sunun.",
  "rec.r3.uplift": "Hızlı evet",
  "sb.website": "Web sitesi kalitesi",
  "sb.social": "Sosyal sinyal",
  "sb.reviews": "Yorum sağlığı",
  "sb.gap": "Rakip farkı",
  "sb.budget": "Bütçe uyumu",

  "kvkk.nav": "KVKK & Gizlilik",
  "kvkk.title": "KVKK Aydınlatma Metni",
  "kvkk.subtitle": "Kişisel Verilerin Korunması Kanunu kapsamında haklarınız",
};

const en: Dict = {
  "nav.logs": "Logs",
  "nav.overview": "Overview",
  "nav.search": "Business Search",
  "nav.radar": "Radar",
  "nav.discover": "Discover",
  "nav.analytics": "Analytics",
  "nav.profile": "Profile",
  "nav.kvkk": "KVKK",
  "brand.tagline": "AI Intelligence",
  "pro.title": "Pro Plan",
  "pro.headline": "Unlock unlimited AI scans",
  "pro.body": "Scale outreach across all of Türkiye.",
  "pro.cta": "Upgrade",

  "auth.signin": "Sign in",
  "auth.signout": "Sign out",
  "auth.signup": "Sign up",
  "auth.guest": "Guest",

  "radar.title": "Radar",
  "radar.subtitle": "Scan businesses within a 50 km radius and see ad-need scores",
  "radar.scan": "Scan near me",
  "radar.found": "Found",
  "radar.avgNeed": "Avg need",
  "radar.highNeed": "High need",
  "radar.notLocated": "Waiting for location — press 'Scan near me'",
  "radar.empty": "No data yet. Start with 'Scan near me'.",
  "radar.scanning": "Scanning businesses…",

  "profile.title": "Profile",
  "profile.subtitle": "Account, agency details, and preferences",
  "profile.save": "Save changes",
  "profile.saved": "Saved ✓",
  "profile.account": "Profile details",
  "profile.agency": "Company info",
  "profile.notifications": "Notifications",
  "profile.app": "App settings",
  "profile.privacy": "KVKK & Privacy",
  "profile.billing": "Billing",
  "profile.security": "Security",
  "profile.moderator": "Moderator Panel",
  "profile.name": "Full name",
  "profile.email": "Email",
  "profile.phone": "Phone",
  "profile.city": "City",
  "profile.company": "Company",
  "profile.website": "Website",
  "profile.bio": "About",
  "profile.scans": "Scans",
  "profile.leads": "Leads",
  "profile.won": "Won",
  "profile.notif.opps": "New opportunity alerts",
  "profile.notif.weekly": "Weekly summary email",
  "profile.notif.product": "Product updates",
  "profile.notif.radar": "Radar alerts",
  "profile.app.darkMode": "Dark theme",
  "profile.app.compact": "Compact view",
  "profile.app.autoScan": "Auto-scan on location",
  "profile.privacy.consent": "Allow marketing data sharing",
  "profile.privacy.analytics": "Allow anonymous usage analytics",
  "profile.privacy.download": "Download my data",
  "profile.privacy.delete": "Delete my account & data",
  "profile.nextBill": "Next bill",
  "profile.manage": "Manage",
  "profile.changePass": "Change password",
  "profile.enable2fa": "Enable two-factor auth",
  "profile.signOut": "Sign out",

  "logs.title": "Access Logs",
  "logs.subtitle": "Security audit — user sign-in and sign-up records",
  "logs.user": "User",
  "logs.action": "Action",
  "logs.ip": "IP Address",
  "logs.location": "Location",
  "logs.device": "Device",
  "logs.date": "Date",
  "logs.noData": "No access logs yet.",
  "logs.records": "records",
  "logs.signinRequired": "Sign in to view logs.",
  "logs.forbidden": "You do not have permission to view this page. Moderators only.",
  "logs.actionSignUp": "Sign up",
  "logs.actionSignIn": "Sign in",
  "profile.guestTitle": "Sign in to your account",
  "profile.guestBody": "Sign in to edit your profile and save your data.",

  "overview.title": "Overview",
  "overview.subtitle": "Real-time AI signals across your market",
  "overview.newScan": "New scan",
  "stat.analyzed": "Businesses Analyzed",
  "stat.opportunities": "New Opportunities",
  "stat.conversion": "Conversion Rate",
  "stat.revenue": "Revenue Potential",
  "vsLastMonth": "vs last month",
  "chart.pipeline": "Pipeline growth",
  "chart.pipelineSub": "Scanned vs qualified leads — last 7 months",
  "chart.scanned": "Scanned",
  "chart.leads": "Leads",
  "ai.insights": "AI Insights",
  "ai.insightsSub": "Live recommendations from your data",
  "top.title": "Top opportunities",
  "top.sub": "Highest-scoring businesses this week",
  "top.viewAll": "View all",
  "th.business": "Business",
  "th.industry": "Industry",
  "th.city": "City",
  "th.score": "Score",
  "th.revenue": "Revenue",
  "cta.discover": "Discover new businesses now",
  "cta.discoverSub": "Run an AI scan across cities, industries, and opportunity scores.",
  "cta.openSearch": "Open Business Search",

  "pricing.title": "Transparent pricing",
  "pricing.sub": "Monthly plans tuned for the Turkish market — cancel anytime.",
  "pricing.vatNote": "VAT not included.",
  "pricing.month": "mo",
  "pricing.popular": "Most popular",
  "pricing.choose": "Choose plan",
  "pricing.starter": "Starter",
  "pricing.starterTag": "For freelancers and early-stage operators.",
  "pricing.pro": "Professional",
  "pricing.proTag": "For active sales and marketing teams.",
  "pricing.agency": "Agency",
  "pricing.agencyTag": "For agencies managing multiple brands.",
  "pricing.f.scans250": "250 business scans / month",
  "pricing.f.scans1500": "1,500 business scans / month",
  "pricing.f.scansUnlimited": "Unlimited business scans",
  "pricing.f.radar25": "25 km radar radius",
  "pricing.f.radar50": "50 km radar radius",
  "pricing.f.export": "CSV / Excel export",
  "pricing.f.aiInsights": "AI insights & scoring",
  "pricing.f.crmSync": "CRM sync",
  "pricing.f.seats5": "5 user seats",
  "pricing.f.whiteLabel": "White-label reports",
  "pricing.f.api": "API access",
  "pricing.f.emailSupport": "Email support",
  "pricing.f.prioritySupport": "Priority support",
  "pricing.f.dedicated": "Dedicated account manager",

  "costs.title": "AI-calculated monthly operating cost",
  "costs.live": "Live",
  "costs.assumptionsDefault": "Realistic operating cost estimate based on 2026 Türkiye market pricing.",
  "costs.recalc": "Recalculate",
  "costs.totalMonth": "Total / month",
  "costs.perScan": "Per scan",
  "costs.perLead": "Per lead",

  "notfound.title": "Page not found",
  "notfound.body": "The page you're looking for doesn't exist or has been moved.",
  "notfound.home": "Go home",
  "err.title": "This page didn't load",
  "err.body": "Something went wrong on our end. You can try refreshing or head back home.",
  "err.retry": "Try again",

  "search.title": "Business Search",
  "search.matchSuffix": "businesses match your filters",
  "search.placeholder": "Search by business name, keyword, or domain…",
  "search.scoreAtLeast": "Opportunity score ≥",
  "search.mapTitle": "Live opportunity map",
  "search.mapSub": "Türkiye — real-time signals",
  "search.empty": "No businesses match these filters. Try lowering the opportunity score.",
  "search.revenuePotential": "Revenue potential",

  "detail.back": "Back",
  "detail.startOutreach": "Start outreach",
  "detail.addToCrm": "Add to CRM",
  "detail.opportunity": "Opportunity",
  "detail.aiTitle": "AI Recommendations",
  "detail.aiSub": "Pitch angles ranked by likelihood to convert",
  "detail.scoreBreakdown": "Score breakdown",
  "detail.contact": "Contact",
  "detail.deal": "Estimated deal value",
  "detail.window": "· 14-day pitch window open.",
  "ch.website": "Website",
  "ch.social": "Social Media",
  "ch.reviews": "Reviews",




  "analytics.title": "Analytics",
  "analytics.subtitle": "Growth, conversion, and AI predictions",
  "an.velocity": "Pipeline velocity",
  "an.mqlSql": "MQL→SQL rate",
  "an.activeLeads": "Active leads",
  "an.accuracy": "AI accuracy",
  "an.scannedWon": "Scanned vs. won",
  "an.scannedWonSub": "Monthly performance",
  "an.industryMix": "Industry mix",
  "an.industryMixSub": "Where opportunities are",
  "an.forecast": "AI 90-day forecast",
  "an.forecastSub": "Predicted pipeline given current outreach velocity",

  "kvkk.nav": "KVKK & Privacy",
  "kvkk.title": "KVKK Disclosure Statement",
  "kvkk.subtitle": "Your rights under Türkiye's Personal Data Protection Law",
};

const dicts: Record<Lang, Dict> = { tr, en };

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: string) => string;
};

const I18nContext = createContext<Ctx | null>(null);

const DEFAULT_LANG: Lang = "tr";

export function I18nProvider({ children }: { children: ReactNode }) {
  // SSR-safe: always start with DEFAULT_LANG so server/client first render match.
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("clyapp.lang") as Lang | null;
      if (saved === "tr" || saved === "en") setLangState(saved);
    } catch {
      // ignore
    }
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("clyapp.lang", l);
    } catch {
      // ignore
    }
  };

  const t = (k: string) => dicts[lang][k] ?? dicts.en[k] ?? k;

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

// Pin locale so SSR/client output match regardless of host locale.
const moneyFmt = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
export function fmtMoney(n: number) {
  return `€${moneyFmt.format(n)}`;
}
const numFmt = new Intl.NumberFormat("tr-TR");
export function fmtNum(n: number) {
  return numFmt.format(n);
}
