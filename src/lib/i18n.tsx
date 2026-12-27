import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "tr" | "en";

type Dict = Record<string, string>;

const tr: Dict = {
  "mb.city": "Şehir",
  "mb.allCities": "Tüm şehirler",
  "mb.breakdown": "Dönem Kırılımı",
  "mb.breakdownSub": "Bir sütuna tıklayarak dönemi seçin, nedenini AI açıklasın",
  "mb.daily": "Gün gün",
  "mb.weekly": "Hafta hafta",
  "mb.whyLocked": "Dönem nedeni açıklaması Pro ve Pro Plus paketlerinde açılır.",
  "mb.signals": "Özetin Dayandığı Sinyaller",
  "mb.signalsSub": "Seçili şehir ve filtrelere göre hesaplanır",
  "mb.sig.reviews": "Yorum sağlığı",
  "mb.sig.social": "Sosyal sinyal",
  "mb.sig.web": "Zayıf web sitesi oranı",
  "mb.title": "Performans Özeti",
  "mb.sub": "Dönüşüm hunisi, son 30 günlük fırsat trendi ve yapay zekâ özeti",
  "mb.funnel": "Dönüşüm Hunisi",
  "mb.f.scanned": "Taranan işletme",
  "mb.f.opportunity": "Fırsat (skor 70+)",
  "mb.f.contacted": "İletişime geçilen",
  "mb.f.proposal": "Teklif gönderilen",
  "mb.f.won": "Kazanılan müşteri",
  "mb.trend": "Son 30 Gün Fırsat Trendi",
  "mb.trendSub": "Günlük yeni yüksek skorlu işletme sayısı",
  "mb.trendTotal": "30 günlük toplam",
  "mb.trendAvg": "Günlük ortalama",
  "mb.trendChange": "Önceki 15 güne göre",
  "mb.ai": "AI Özeti",
  "mb.aiLocked": "AI özeti Pro ve Pro Plus paketlerinde açılır.",
  "mb.step": "adım",
  "mb.ofPrev": "önceki adımın",
  "mb.aiFree": "Free pakette yalnızca temel metrikler gösterilir.",
  "ov.hello": "Merhaba",

  "ov.guest": "Misafir",
  "ov.welcome": "Panelinize hoş geldiniz",
  "ov.livePanel": "Canlı Panel",
  "ov.plan": "Paketiniz",
  "usage.title": "Paket haklarım",
  "usage.locked": "Kapalı",
  "usage.hint": "Ayrıntılar ve yükseltme için profiline git.",
  "ov.quotaTitle": "Kullanım ve Kotalar",
  "ov.quotaSub": "Bu ayki hakların gerçek zamanlı durumu",
  "ov.scans": "Aylık tarama hakkı",
  "ov.discover": "Serbest gezinme hakkı",
  "ov.radar": "Radar yarıçapı",
  "ov.remaining": "kalan",
  "ov.used": "kullanıldı",
  "ov.unlimited": "Sınırsız",
  "ov.noDiscover": "Free pakette kapalı",
  "ov.quick": "Hızlı işlemler",
  "ov.qRadar": "Radar taraması başlat",
  "ov.qRadarSub": "Çevrendeki işletmeleri tara",
  "ov.qSearch": "İşletme ara",
  "ov.qSearchSub": "Filtrele, sırala, dışa aktar",
  "ov.qDiscover": "Serbest gezinme",
  "ov.qDiscoverSub": "Harita üzerinde keşfet",
  "ov.qAnalytics": "Analitik",
  "ov.qAnalyticsSub": "Dönüşüm ve pipeline",
  "ov.upgradeTitle": "Daha fazlası için yükselt",
  "ov.upgradeFree": "Pro'ya geçerek 50 tarama, 1 km radar ve AI önerilerini aç.",
  "ov.upgradePro": "Pro Plus ile 200 tarama, 2 km radar ve tam AI desteği.",
  "ov.upgradeCta": "Paketleri gör",
  "ov.aiLockedFree": "AI önerileri Pro ve üzeri paketlerde açılır.",
  "ov.aiPartialPro": "Pro pakette özet AI önerileri gösterilir.",
  "ov.lastUpdate": "Son güncelleme",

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
  "radar.subtitle": "Paketinize göre çevrenizdeki işletmeleri tarayın ve reklam ihtiyacını görün",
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

  "ai.i1.title": "Yüksek niyetli küme tespit edildi",
  "ai.i1.body": "Kadıköy'de 12 yeme-içme işletmesinin web sitesi yok — öngörülen kapanış oranı %38.",
  "ai.i1.tag": "Fırsat",
  "ai.i2.title": "İletişim penceresi",
  "ai.i2.body": "Bu hafta konaklama liderlerine e-posta göndermek için en iyi zaman: Salı 10:00–12:00.",
  "ai.i2.tag": "Zamanlama",
  "ai.i3.title": "Fiyatlandırma sinyali",
  "ai.i3.body": "Beşiktaş'taki diş kliniklerinin müşteri yaşam boyu değeri ülke ortalamasının %22 üzerinde.",
  "ai.i3.tag": "Gelir",

  "industry.fnb": "Yeme-İçme",
  "industry.healthcare": "Sağlık",
  "industry.hospitality": "Konaklama",
  "industry.travel": "Turizm",
  "industry.automotive": "Otomotiv",
  "industry.manufacturing": "Üretim",
  "industry.other": "Diğer",
  "city.istanbul": "İstanbul",
  "city.izmir": "İzmir",
  "city.ankara": "Ankara",
  "city.antalya": "Antalya",
  "city.bursa": "Bursa",
  "city.konya": "Konya",
  "city.nevsehir": "Nevşehir",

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


  "overview.title": "İşletme Fırsatlarını Keşfedin",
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
  "pricing.free": "Ücretsiz",
  "pricing.freeTag": "Denemek isteyenler için temel özellikler.",
  "pricing.pro": "Pro",
  "pricing.proTag": "Aktif satış ve pazarlama ekipleri için.",
  "pricing.proPlus": "Pro Plus",
  "pricing.proPlusTag": "Ajanslar ve yoğun kullanım için sınırsız erişim.",
  "pricing.starter": "Başlangıç",
  "pricing.starterTag": "Freelancer'lar ve yeni başlayanlar için.",
  "pricing.agency": "Ajans",
  "pricing.agencyTag": "Çoklu marka yöneten ajanslar için.",
  "pricing.f.scans10": "Aylık 10 işletme taraması",
  "pricing.f.scans200": "Aylık 50 işletme taraması",
  "pricing.f.scans400": "Aylık 200 işletme taraması",
  "pricing.f.radar1": "250 m radar yarıçapı",
  "pricing.f.radar5": "1 km radar yarıçapı",
  "pricing.f.radar8": "2 km radar yarıçapı",
  "pricing.f.discoverNo": "Serbest gezinme (yok)",
  "pricing.f.discover8": "Serbest gezinmede aylık 8 işletme",
  "pricing.f.discover12": "Serbest gezinmede aylık 12 işletme",
  "pricing.f.export": "CSV / Excel dışa aktarım",
  "pricing.f.aiInsights": "AI içgörü ve skorlama",
  "pricing.f.aiNo": "AI önerileri (yok)",
  "pricing.f.exportNo": "CSV / Excel dışa aktarım (yok)",
  "pricing.f.apiNo": "API erişimi (yok)",
  "pricing.f.aiPartial": "Kısmi AI önerileri",
  "pricing.f.aiFull": "Tam AI destek (detaylı öneriler)",
  "pricing.f.crmSync": "CRM senkronizasyonu",
  "pricing.f.api": "API erişimi",
  "pricing.f.emailSupport": "E-posta desteği",
  "pricing.f.emailSupportNo": "E-posta desteği (yok) — kendi e-postanızı doğrulayın",
  "pricing.f.prioritySupport": "Öncelikli destek",
  "pricing.f.dedicated": "Atanmış müşteri temsilcisi",
  "a11y.info": "Açıklama",
  "pricing.tt.scans": "Bir ay içinde yapabileceğin toplam işletme taraması sayısı. Tarama, bir işletmenin web, sosyal ve SEO sinyallerini analiz eder.",
  "pricing.tt.radar": "Radar taramasında çevrendeki işletmelerin tarandığı maksimum mesafe (km). Yarıçap büyüdükçe daha fazla işletme ulaşır.",
  "pricing.tt.discover": "Serbest gezinme modunda haritada gezinirken ay içinde detaylı bilgi görüntüleyebileceğin işletme sayısı.",
  "pricing.tt.discoverNo": "Serbest gezinme modu bu planda kapalıdır; harita üzerinde serbest dolaşıp işletme keşfedemezsin.",
  "pricing.tt.ai": "AI öneri ve içgörülerinin kapsamı. Free'de kapalı, Pro'da kısmi, Pro Plus'ta tam detay.",
  "pricing.tt.aiNo": "AI önerileri bu planda sunulmaz; yalnızca temel metrikler görünür.",
  "pricing.tt.aiPartial": "Pro planda AI yalnızca kısa, özet niteliğinde öneriler verir (yuvarlak cevaplar).",
  "pricing.tt.aiFull": "Pro Plus'ta AI detaylı SEO, reklam ve dönüşüm önerileri ile yüzdelik dilimler sunar.",
  "pricing.tt.export": "Taranan işletmeleri CSV/Excel olarak dışa aktararak kendi listeni oluşturabilirsin.",
  "pricing.tt.exportNo": "CSV/Excel dışa aktarım bu planda kapalıdır.",
  "pricing.tt.api": "Uygulamaya dışarıdan programatik erişim için API anahtarı. Pro Plus'ta dahildir.",
  "pricing.tt.apiNo": "API erişimi bu planda sunulmaz.",
  "pricing.tt.support": "Destek kanalı ve yanıt süresi pakete göre değişir.",
  "pricing.tt.price": "Aylık fiyat KDV hariçtir, Türk Lirası cinsinden. İstediğin zaman iptal edebilirsin.",
  "pricing.tt.popular": "En çok tercih edilen plan — aktif ekipler için en iyi değer.",
  "pricing.compareTitle": "Özellik karşılaştırması",
  "pricing.compareSub": "Üç planı özellik bazında yan yana karşılaştır.",
  "pricing.compare.feature": "Özellik",
  "pricing.cf.scans": "Aylık işletme taraması",
  "pricing.cf.radar": "Radar yarıçapı",
  "pricing.cf.discover": "Serbest gezinme",
  "pricing.cf.ai": "AI önerileri",
  "pricing.cf.export": "CSV / Excel dışa aktarım",
  "pricing.cf.api": "API erişimi",
  "pricing.cf.support": "Destek",
  "pricing.cf.price": "Aylık fiyat",
  "pricing.cf.none": "Yok",
  "costs.updated": "6 saatte bir otomatik güncellenir",
  "discover.proOnly": "Pro",
  "discover.freeBlockTitle": "Serbest gezinme Pro planında",
  "discover.freeBlockBody": "Serbest harita gezintisi Free planda kapalıdır. Pro veya Pro Plus'a geçerek şehirleri ve haritayı serbestçe keşfedin.",
  "discover.limitTitle": "Aylık görüntüleme limitine ulaşıldı",
  "discover.limitBody": "Bu ay planınıza tanımlı işletme görüntüleme hakkınızı kullandınız. Sonraki takvim ayında sıfırlanır.",
  "discover.usage": "Bu ay",
  "discover.remaining": "kalan",
  "beta.label": "Beta",
  "beta.role.title": "Beta program üyeliği",
  "beta.role.body": "Beta rolüne katılırsan yalnızca beta olarak işaretlenmiş özellikleri kullanmayı deneyebilirsin.",
  "beta.enable": "Beta rolünü etkinleştir",
  "profile.upgrade": "Planı yükselt",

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
  "mb.city": "City",
  "mb.allCities": "All cities",
  "mb.breakdown": "Period breakdown",
  "mb.breakdownSub": "Click a bar to select a period and let AI explain why",
  "mb.daily": "Day by day",
  "mb.weekly": "Week by week",
  "mb.whyLocked": "Period explanations unlock on Pro and Pro Plus.",
  "mb.signals": "Signals behind the summary",
  "mb.signalsSub": "Computed from the selected city and filters",
  "mb.sig.reviews": "Review health",
  "mb.sig.social": "Social signal",
  "mb.sig.web": "Weak website share",
  "mb.title": "Performance snapshot",
  "mb.sub": "Conversion funnel, last 30-day opportunity trend and AI summary",
  "mb.funnel": "Conversion funnel",
  "mb.f.scanned": "Businesses scanned",
  "mb.f.opportunity": "Opportunities (score 70+)",
  "mb.f.contacted": "Contacted",
  "mb.f.proposal": "Proposals sent",
  "mb.f.won": "Customers won",
  "mb.trend": "Last 30 days opportunity trend",
  "mb.trendSub": "New high-scoring businesses per day",
  "mb.trendTotal": "30-day total",
  "mb.trendAvg": "Daily average",
  "mb.trendChange": "vs. previous 15 days",
  "mb.ai": "AI summary",
  "mb.aiLocked": "The AI summary unlocks on Pro and Pro Plus.",
  "mb.step": "step",
  "mb.ofPrev": "of previous step",
  "mb.aiFree": "Free plan shows core metrics only.",
  "ov.hello": "Hello",

  "ov.guest": "Guest",
  "ov.welcome": "Welcome to your dashboard",
  "ov.livePanel": "Live panel",
  "ov.plan": "Your plan",
  "usage.title": "My allowances",
  "usage.locked": "Locked",
  "usage.hint": "Open your profile for details and upgrades.",
  "ov.quotaTitle": "Usage & quotas",
  "ov.quotaSub": "Real-time status of this month's allowances",
  "ov.scans": "Monthly scans",
  "ov.discover": "Discover views",
  "ov.radar": "Radar radius",
  "ov.remaining": "left",
  "ov.used": "used",
  "ov.unlimited": "Unlimited",
  "ov.noDiscover": "Not included in Free",
  "ov.quick": "Quick actions",
  "ov.qRadar": "Start a radar scan",
  "ov.qRadarSub": "Scan businesses around you",
  "ov.qSearch": "Search businesses",
  "ov.qSearchSub": "Filter, sort, export",
  "ov.qDiscover": "Free roaming",
  "ov.qDiscoverSub": "Explore on the map",
  "ov.qAnalytics": "Analytics",
  "ov.qAnalyticsSub": "Conversion and pipeline",
  "ov.upgradeTitle": "Upgrade for more",
  "ov.upgradeFree": "Go Pro for 50 scans, 1 km radar and AI recommendations.",
  "ov.upgradePro": "Pro Plus unlocks 200 scans, 2 km radar and full AI support.",
  "ov.upgradeCta": "See plans",
  "ov.aiLockedFree": "AI recommendations unlock on Pro and above.",
  "ov.aiPartialPro": "Pro shows summarized AI recommendations.",
  "ov.lastUpdate": "Last update",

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
  "radar.subtitle": "Scan nearby businesses within your plan radius and see ad-need scores",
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

  "ai.i1.title": "High-intent cluster detected",
  "ai.i1.body": "12 F&B businesses in Kadıköy lack websites — projected close rate 38%.",
  "ai.i1.tag": "Opportunity",
  "ai.i2.title": "Outreach window",
  "ai.i2.body": "Best time to email Hospitality leads this week: Tue 10:00–12:00 EET.",
  "ai.i2.tag": "Timing",
  "ai.i3.title": "Pricing signal",
  "ai.i3.body": "Dental clinics in Beşiktaş show 22% higher LTV than the national average.",
  "ai.i3.tag": "Revenue",

  "industry.fnb": "F&B",
  "industry.healthcare": "Healthcare",
  "industry.hospitality": "Hospitality",
  "industry.travel": "Travel",
  "industry.automotive": "Automotive",
  "industry.manufacturing": "Manufacturing",
  "industry.other": "Other",
  "city.istanbul": "Istanbul",
  "city.izmir": "Izmir",
  "city.ankara": "Ankara",
  "city.antalya": "Antalya",
  "city.bursa": "Bursa",
  "city.konya": "Konya",
  "city.nevsehir": "Nevşehir",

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

  "overview.title": "Discover Business Leads",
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
  "pricing.free": "Free",
  "pricing.freeTag": "Core features to try things out.",
  "pricing.pro": "Pro",
  "pricing.proTag": "For active sales and marketing teams.",
  "pricing.proPlus": "Pro Plus",
  "pricing.proPlusTag": "Unlimited access for agencies and power users.",
  "pricing.starter": "Starter",
  "pricing.starterTag": "For freelancers and early-stage operators.",
  "pricing.agency": "Agency",
  "pricing.agencyTag": "For agencies managing multiple brands.",
  "pricing.f.scans10": "10 business scans / month",
  "pricing.f.scans200": "50 business scans / month",
  "pricing.f.scans400": "200 business scans / month",
  "pricing.f.radar1": "250 m radar radius",
  "pricing.f.radar5": "1 km radar radius",
  "pricing.f.radar8": "2 km radar radius",
  "pricing.f.discoverNo": "Free exploration (none)",
  "pricing.f.discover8": "8 businesses / month in free exploration",
  "pricing.f.discover12": "12 businesses / month in free exploration",
  "pricing.f.export": "CSV / Excel export",
  "pricing.f.aiInsights": "AI insights & scoring",
  "pricing.f.aiNo": "AI recommendations (not included)",
  "pricing.f.exportNo": "CSV / Excel export (not included)",
  "pricing.f.apiNo": "API access (not included)",
  "pricing.f.aiPartial": "Partial AI recommendations",
  "pricing.f.aiFull": "Full AI support (detailed insights)",
  "pricing.f.crmSync": "CRM sync",
  "pricing.f.api": "API access",
  "pricing.f.emailSupport": "Email support",
  "pricing.f.emailSupportNo": "Email support (none) — verify your own email",
  "pricing.f.prioritySupport": "Priority support",
  "pricing.f.dedicated": "Dedicated account manager",
  "a11y.info": "Details",
  "pricing.tt.scans": "Total business scans you can run per month. A scan analyzes a business's web, social, and SEO signals.",
  "pricing.tt.radar": "Maximum distance (km) around you within which radar scanning finds businesses. Larger radius reaches more businesses.",
  "pricing.tt.discover": "Number of businesses you can view in detail per month while freely browsing the map in Discover mode.",
  "pricing.tt.discoverNo": "Free exploration mode is closed on this plan; you can't roam the map to discover businesses.",
  "pricing.tt.ai": "Scope of AI recommendations. Off on Free, partial on Pro, fully detailed on Pro Plus.",
  "pricing.tt.aiNo": "AI recommendations are not available on this plan; only basic metrics are shown.",
  "pricing.tt.aiPartial": "On Pro, AI gives short summary-style recommendations only.",
  "pricing.tt.aiFull": "On Pro Plus, AI provides detailed SEO, ad, and conversion recommendations with percentages.",
  "pricing.tt.export": "Export scanned businesses to CSV/Excel to build your own list.",
  "pricing.tt.exportNo": "CSV/Excel export is not available on this plan.",
  "pricing.tt.api": "An API key for programmatic access to the app. Included with Pro Plus.",
  "pricing.tt.apiNo": "API access is not available on this plan.",
  "pricing.tt.support": "Support channel and response time vary by plan.",
  "pricing.tt.price": "Monthly price excludes VAT and is in TRY. Cancel anytime.",
  "pricing.tt.popular": "Most popular plan — best value for active teams.",
  "pricing.compareTitle": "Feature comparison",
  "pricing.compareSub": "Compare the three plans side by side by feature.",
  "pricing.compare.feature": "Feature",
  "pricing.cf.scans": "Monthly business scans",
  "pricing.cf.radar": "Radar radius",
  "pricing.cf.discover": "Free exploration",
  "pricing.cf.ai": "AI recommendations",
  "pricing.cf.export": "CSV / Excel export",
  "pricing.cf.api": "API access",
  "pricing.cf.support": "Support",
  "pricing.cf.price": "Monthly price",
  "pricing.cf.none": "Not included",
  "costs.updated": "Auto-refreshes every 6 hours",
  "discover.proOnly": "Pro",
  "discover.freeBlockTitle": "Free exploration is on Pro",
  "discover.freeBlockBody": "Free map exploration isn't included in the Free plan. Upgrade to Pro or Pro Plus to explore cities and the map freely.",
  "discover.limitTitle": "Monthly view limit reached",
  "discover.limitBody": "You've used your monthly business views on this plan. It resets next calendar month.",
  "discover.usage": "This month",
  "discover.remaining": "left",
  "beta.label": "Beta",
  "beta.role.title": "Beta program membership",
  "beta.role.body": "Join the beta role to try features that are marked as beta.",
  "beta.enable": "Enable beta role",
  "profile.upgrade": "Upgrade plan",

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

  "search.allCities": "All cities",
  "search.allIndustries": "All industries",
  "search.beta": "Beta",
  "search.pinned": "businesses pinned",
  "search.socialSuffix": "social",

  "detail.notFoundTitle": "Not found",
  "detail.notFoundBody": "That business does not exist.",
  "detail.errorTitle": "Error",
  "detail.websiteMissing": "No website detected",
  "detail.websiteOutdated": "Outdated website",
  "detail.websiteModern": "Modern website",
  "detail.websiteDetail": "Mobile score 38 • Largest Contentful Paint 4.8s • No structured data",
  "detail.socialMetricSuffix": "/100 activity",
  "detail.socialDetail": "Last post 11 days ago • 1.2k followers • 2.3% engagement",
  "detail.reviewsMetricSuffix": "★ avg",
  "detail.reviewsDetailSuffix": "reviews • 3 unanswered in last 30d • Sentiment +0.62",
  "rec.r1.title": "Lead with a modern website rebuild",
  "rec.r1.body": "Their current site lacks mobile optimization and conversion tracking. Showcase a Lighthouse before/after.",
  "rec.r1.uplift": "+38% close rate",
  "rec.r2.title": "Bundle local SEO + Google Business",
  "rec.r2.body": "Top 3 competitors outrank them on 14 of 20 priority keywords in this district.",
  "rec.r2.uplift": "+€2,400 MRR",
  "rec.r3.title": "Automate review responses",
  "rec.r3.body": "3 unanswered 3★ reviews in the last 30 days. Position AI auto-reply as a quick win.",
  "rec.r3.uplift": "Fast yes",
  "sb.website": "Website quality",
  "sb.social": "Social signal",
  "sb.reviews": "Review health",
  "sb.gap": "Competitor gap",
  "sb.budget": "Budget fit",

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

// Module-level current language; updated by I18nProvider so pure formatters
// (fmtMoney) stay lang-aware without needing a hook at every call site.
let _currentLang: Lang = DEFAULT_LANG;

export function I18nProvider({ children }: { children: ReactNode }) {
  // SSR-safe: always start with DEFAULT_LANG so server/client first render match.
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("clywebb.lang") as Lang | null;
      if (saved === "tr" || saved === "en") {
        setLangState(saved);
        _currentLang = saved;
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    _currentLang = lang;
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (l: Lang) => {
    setLangState(l);
    _currentLang = l;
    try {
      localStorage.setItem("clywebb.lang", l);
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

/** Language for screens that can render outside the provider (root error and not-found fallbacks); never throws. */
export function useOptionalLang(): Lang {
  return useContext(I18nContext)?.lang ?? _currentLang;
}

// USD/TRY reference rate for 2026 display (approximate).
export const USD_TRY = 34;

// Pin locale so SSR/client output match regardless of host locale.
const tryFmt0 = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 });
const tryFmt2 = new Intl.NumberFormat("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usdFmt0 = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const usdFmt2 = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Money formatter. Values are stored in Turkish Lira (TRY). When the UI
 * language is English, the value is converted to USD at USD_TRY so numbers
 * feel native to English-speaking users.
 */
export function fmtMoney(n: number) {
  if (_currentLang === "en") {
    const usd = n / USD_TRY;
    const abs = Math.abs(usd);
    return `$${abs < 100 ? usdFmt2.format(usd) : usdFmt0.format(usd)}`;
  }
  const abs = Math.abs(n);
  return `₺${abs < 100 ? tryFmt2.format(n) : tryFmt0.format(n)}`;
}

/** Compact money for large dashboard figures: ₺444,7 Mn / $13.1M. */
export function fmtMoneyCompact(n: number) {
  if (_currentLang === "en") {
    const usd = n / USD_TRY;
    const abs = Math.abs(usd);
    if (abs >= 1e9) return `$${(usd / 1e9).toFixed(1)}B`;
    if (abs >= 1e6) return `$${(usd / 1e6).toFixed(1)}M`;
    if (abs >= 1e3) return `$${(usd / 1e3).toFixed(1)}K`;
    return fmtMoney(n);
  }
  const abs = Math.abs(n);
  const tr1 = (v: number) => v.toFixed(1).replace(".", ",");
  if (abs >= 1e9) return `₺${tr1(n / 1e9)} Mr`;
  if (abs >= 1e6) return `₺${tr1(n / 1e6)} Mn`;
  if (abs >= 1e3) return `₺${tr1(n / 1e3)} B`;
  return fmtMoney(n);
}

const numFmt = new Intl.NumberFormat("tr-TR");
export function fmtNum(n: number) {
  return numFmt.format(n);
}

// Industry & city label helpers. Mock data uses English canonical names;
// these map them to localized display strings for TR/EN.
const INDUSTRY_KEYS: Record<string, string> = {
  "F&B": "industry.fnb",
  "Healthcare": "industry.healthcare",
  "Hospitality": "industry.hospitality",
  "Travel": "industry.travel",
  "Automotive": "industry.automotive",
  "Manufacturing": "industry.manufacturing",
  "Other": "industry.other",
};
const CITY_KEYS: Record<string, string> = {
  "Istanbul": "city.istanbul",
  "İzmir": "city.izmir",
  "Izmir": "city.izmir",
  "Ankara": "city.ankara",
  "Antalya": "city.antalya",
  "Bursa": "city.bursa",
  "Konya": "city.konya",
  "Nevşehir": "city.nevsehir",
};

export function tIndustry(t: (k: string) => string, name: string) {
  const k = INDUSTRY_KEYS[name];
  return k ? t(k) : name;
}
export function tCity(t: (k: string) => string, name: string) {
  const k = CITY_KEYS[name];
  return k ? t(k) : name;
}

