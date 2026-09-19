export type Business = {
  id: string;
  name: string;
  industry: string;
  city: string;
  district: string;
  score: number;
  website: "missing" | "outdated" | "modern";
  social: number; // 0-100
  reviews: number; // avg rating 0-5
  reviewCount: number;
  revenuePotential: number; // TRY (monthly deal potential)
  status: "new" | "contacted" | "qualified" | "proposal" | "won" | "lost";
  needs: string[];
  lat: number;
  lng: number;
  email?: string;
  phone?: string;
  /* --- genişletilmiş detaylar --- */
  employees: number;
  size: "micro" | "small" | "medium" | "large";
  foundedYear: number;
  verified: boolean;
  adsActive: boolean;
  hasEcommerce: boolean;
  priceLevel: 1 | 2 | 3 | 4;
  growth: number; // % yıllık tahmini büyüme (-15..45)
  lastActivityDays: number; // son dijital aktiviteden bu yana geçen gün
  competition: "low" | "medium" | "high";
  chain: boolean;
};


type BusinessCore = Omit<
  Business,
  | "employees" | "size" | "foundedYear" | "verified" | "adsActive"
  | "hasEcommerce" | "priceLevel" | "growth" | "lastActivityDays"
  | "competition" | "chain"
>;

const seedBusinesses: BusinessCore[] = [
  {
    id: "b-001",
    name: "Anatolia Coffee Roasters",
    industry: "F&B",
    city: "Istanbul",
    district: "Kadıköy",
    score: 92,
    website: "missing",
    social: 38,
    reviews: 4.6,
    reviewCount: 312,
    revenuePotential: 32000,
    status: "new",
    needs: ["Web Design", "SEO", "Social Media"],
    lat: 40.99, lng: 29.03,
  },
  {
    id: "b-002",
    name: "Bosphorus Dental Clinic",
    industry: "Healthcare",
    city: "Istanbul",
    district: "Beşiktaş",
    score: 88,
    website: "outdated",
    social: 52,
    reviews: 4.4,
    reviewCount: 184,
    revenuePotential: 68000,
    status: "contacted",
    needs: ["Web Redesign", "Google Ads", "Branding"],
    lat: 41.04, lng: 29.00,
  },
  {
    id: "b-003",
    name: "Ege Boutique Hotel",
    industry: "Hospitality",
    city: "İzmir",
    district: "Alsancak",
    score: 81,
    website: "outdated",
    social: 64,
    reviews: 4.7,
    reviewCount: 521,
    revenuePotential: 54000,
    status: "qualified",
    needs: ["SEO", "Email Automation"],
    lat: 38.43, lng: 27.14,
  },
  {
    id: "b-004",
    name: "Kapadokya Tours",
    industry: "Travel",
    city: "Nevşehir",
    district: "Göreme",
    score: 76,
    website: "modern",
    social: 71,
    reviews: 4.8,
    reviewCount: 1240,
    revenuePotential: 45000,
    status: "proposal",
    needs: ["Performance Ads", "Conversion Optimization"],
    lat: 38.64, lng: 34.83,
  },
  {
    id: "b-005",
    name: "Ankara Auto Service",
    industry: "Automotive",
    city: "Ankara",
    district: "Çankaya",
    score: 69,
    website: "missing",
    social: 22,
    reviews: 4.1,
    reviewCount: 96,
    revenuePotential: 22000,
    status: "new",
    needs: ["Website", "Local SEO"],
    lat: 39.92, lng: 32.85,
  },
  {
    id: "b-006",
    name: "Antalya Beach Resort",
    industry: "Hospitality",
    city: "Antalya",
    district: "Konyaaltı",
    score: 84,
    website: "outdated",
    social: 58,
    reviews: 4.5,
    reviewCount: 803,
    revenuePotential: 88000,
    status: "contacted",
    needs: ["Web Redesign", "Booking Funnel", "SEO"],
    lat: 36.85, lng: 30.65,
  },
  {
    id: "b-007",
    name: "Bursa Textile Co.",
    industry: "Manufacturing",
    city: "Bursa",
    district: "Osmangazi",
    score: 73,
    website: "outdated",
    social: 18,
    reviews: 4.2,
    reviewCount: 47,
    revenuePotential: 61000,
    status: "new",
    needs: ["B2B Web", "LinkedIn Ads", "Automation"],
    lat: 40.19, lng: 29.06,
  },
  {
    id: "b-008",
    name: "Konya Bakery Chain",
    industry: "F&B",
    city: "Konya",
    district: "Selçuklu",
    score: 79,
    website: "missing",
    social: 44,
    reviews: 4.6,
    reviewCount: 612,
    revenuePotential: 38000,
    status: "qualified",
    needs: ["E-commerce", "Loyalty", "Social Media"],
    lat: 37.87, lng: 32.49,
  },
];

/* ------------------------------------------------------------------ *
 * Genişletilmiş işletme havuzu — deterministik üretim (SSR uyumlu).
 * Arama alanında çok daha fazla işletmeye ulaşılabilmesi için.
 * ------------------------------------------------------------------ */

const CITY_GEO: Record<string, { lat: number; lng: number; districts: string[] }> = {
  Istanbul: { lat: 41.01, lng: 28.98, districts: ["Kadıköy", "Beşiktaş", "Şişli", "Bakırköy", "Üsküdar", "Ataşehir", "Beyoğlu", "Maltepe"] },
  Ankara: { lat: 39.93, lng: 32.86, districts: ["Çankaya", "Keçiören", "Yenimahalle", "Etimesgut", "Mamak"] },
  "İzmir": { lat: 38.42, lng: 27.14, districts: ["Alsancak", "Karşıyaka", "Bornova", "Buca", "Konak"] },
  Antalya: { lat: 36.9, lng: 30.7, districts: ["Muratpaşa", "Konyaaltı", "Kepez", "Lara"] },
  Bursa: { lat: 40.19, lng: 29.06, districts: ["Osmangazi", "Nilüfer", "Yıldırım"] },
  Konya: { lat: 37.87, lng: 32.49, districts: ["Selçuklu", "Meram", "Karatay"] },
  "Nevşehir": { lat: 38.62, lng: 34.71, districts: ["Ürgüp", "Göreme", "Avanos"] },
  Adana: { lat: 37.0, lng: 35.32, districts: ["Seyhan", "Çukurova", "Yüreğir"] },
  Gaziantep: { lat: 37.07, lng: 37.38, districts: ["Şahinbey", "Şehitkamil"] },
  Trabzon: { lat: 41.0, lng: 39.72, districts: ["Ortahisar", "Akçaabat"] },
  Eskisehir: { lat: 39.78, lng: 30.52, districts: ["Odunpazarı", "Tepebaşı"] },
  Mugla: { lat: 37.21, lng: 28.36, districts: ["Bodrum", "Fethiye", "Marmaris"] },
};

const INDUSTRY_POOL = [
  "F&B", "Healthcare", "Hospitality", "Travel", "Automotive", "Manufacturing",
  "Retail", "Beauty", "Fitness", "Education", "Real Estate", "Professional Services",
];

const NAME_PREFIX = [
  "Anadolu", "Marmara", "Ege", "Akdeniz", "Karadeniz", "Nova", "Prime", "Vega",
  "Atlas", "Orkide", "Zümrüt", "Safir", "Lotus", "Meridyen", "Kervan", "Panorama",
  "Bereket", "Vizyon", "Delta", "Anka",
];

const NAME_SUFFIX: Record<string, string[]> = {
  "F&B": ["Kahve", "Restoran", "Fırın", "Bistro", "Lokanta"],
  Healthcare: ["Diş Kliniği", "Tıp Merkezi", "Poliklinik", "Göz Merkezi"],
  Hospitality: ["Otel", "Konak", "Suites", "Resort"],
  Travel: ["Turizm", "Seyahat", "Tur"],
  Automotive: ["Oto Servis", "Motors", "Lastik"],
  Manufacturing: ["Endüstri", "Makine", "Metal"],
  Retail: ["Mağaza", "Market", "Butik"],
  Beauty: ["Güzellik", "Kuaför", "Spa"],
  Fitness: ["Spor Salonu", "Fitness", "Pilates"],
  Education: ["Akademi", "Kurs Merkezi", "Etüt"],
  "Real Estate": ["Emlak", "Gayrimenkul", "Yapı"],
  "Professional Services": ["Danışmanlık", "Hukuk Bürosu", "Mali Müşavirlik"],
};

const NEEDS_POOL = [
  "Web Design", "SEO", "Google Ads", "Social Media", "Branding", "E-commerce",
  "Content", "Automation", "CRM", "Local SEO", "Photography", "Reputation",
];

const STATUSES: Business["status"][] = ["new", "contacted", "qualified", "proposal", "won", "lost"];
const SITES: Business["website"][] = ["missing", "outdated", "modern"];

/** Deterministik pseudo-random (SSR/CSR aynı sonucu üretir). */
function rnd(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/ı/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g")
    .replace(/ü/g, "u").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "");

function generateBusinesses(count: number): BusinessCore[] {
  const cityNames = Object.keys(CITY_GEO);
  const out: BusinessCore[] = [];
  for (let i = 0; i < count; i++) {
    const s = i + 1;
    const city = cityNames[Math.floor(rnd(s * 3.1) * cityNames.length)]!;
    const geo = CITY_GEO[city]!;
    const district = geo.districts[Math.floor(rnd(s * 5.7) * geo.districts.length)]!;
    const industry = INDUSTRY_POOL[Math.floor(rnd(s * 7.3) * INDUSTRY_POOL.length)]!;
    const prefix = NAME_PREFIX[Math.floor(rnd(s * 11.9) * NAME_PREFIX.length)]!;
    const sufList = NAME_SUFFIX[industry]!;
    const suffix = sufList[Math.floor(rnd(s * 13.7) * sufList.length)]!;
    const name = `${prefix} ${suffix}`;
    const website = SITES[Math.floor(rnd(s * 17.3) * SITES.length)]!;
    const reviewCount = Math.round(12 + rnd(s * 19.1) * 900);
    const reviews = Math.round((3.2 + rnd(s * 23.3) * 1.8) * 10) / 10;
    const social = Math.round(8 + rnd(s * 29.7) * 88);
    const base = website === "missing" ? 82 : website === "outdated" ? 70 : 55;
    const score = Math.max(38, Math.min(98, Math.round(base + (rnd(s * 31.1) * 22 - 9) + (reviews < 4 ? 6 : -3))));
    const revenuePotential = Math.round((9000 + rnd(s * 37.9) * 96000) / 500) * 500;
    const needs = [
      NEEDS_POOL[Math.floor(rnd(s * 41.3) * NEEDS_POOL.length)]!,
      NEEDS_POOL[Math.floor(rnd(s * 43.7) * NEEDS_POOL.length)]!,
      NEEDS_POOL[Math.floor(rnd(s * 47.1) * NEEDS_POOL.length)]!,
    ].filter((v, idx, arr) => arr.indexOf(v) === idx);

    out.push({
      id: `g-${String(s).padStart(3, "0")}`,
      name: `${name} ${city === "Istanbul" ? district : city}`,
      industry,
      city,
      district,
      score,
      website,
      social,
      reviews,
      reviewCount,
      revenuePotential,
      status: STATUSES[Math.floor(rnd(s * 53.3) * STATUSES.length)]!,
      needs,
      lat: Math.round((geo.lat + (rnd(s * 59.1) - 0.5) * 0.22) * 1000) / 1000,
      lng: Math.round((geo.lng + (rnd(s * 61.7) - 0.5) * 0.28) * 1000) / 1000,
      email: `info@${slug(name)}.com.tr`,
      phone: `+90 ${Math.floor(500 + rnd(s * 67.3) * 45)} ${Math.floor(100 + rnd(s * 71.9) * 899)} ${Math.floor(10 + rnd(s * 73.1) * 89)} ${Math.floor(10 + rnd(s * 79.3) * 89)}`,
    });
  }
  return out;
}

/** Çekirdek kayda deterministik ek detaylar ekler. */
function enrich(b: BusinessCore, i: number): Business {
  const s = i + 7;
  const employees =
    b.industry === "Manufacturing"
      ? Math.round(18 + rnd(s * 3.7) * 320)
      : Math.round(2 + rnd(s * 3.7) * 120);
  const size: Business["size"] =
    employees < 10 ? "micro" : employees < 50 ? "small" : employees < 150 ? "medium" : "large";
  const foundedYear = Math.round(1978 + rnd(s * 5.3) * 45);
  const growth = Math.round((rnd(s * 9.7) * 60 - 15) * 10) / 10;
  const competition: Business["competition"] =
    rnd(s * 13.1) > 0.66 ? "high" : rnd(s * 13.1) > 0.33 ? "medium" : "low";
  return {
    ...b,
    email: b.email ?? `info@${slug(b.name)}.com`,
    phone: b.phone ?? "+90 212 000 00 00",
    employees,
    size,
    foundedYear,
    verified: rnd(s * 17.9) > 0.45,
    adsActive: rnd(s * 19.3) > 0.55,
    hasEcommerce: b.website !== "missing" && rnd(s * 23.7) > 0.6,
    priceLevel: (Math.floor(rnd(s * 29.1) * 4) + 1) as Business["priceLevel"],
    growth,
    lastActivityDays: Math.round(rnd(s * 31.7) * 400),
    competition,
    chain: rnd(s * 37.3) > 0.82,
  };
}

export const businesses: Business[] = [...seedBusinesses, ...generateBusinesses(560)].map(enrich);

export const cities = ["All cities", ...Object.keys(CITY_GEO)];
export const industries = ["All industries", ...INDUSTRY_POOL];
export const sizes = ["all", "micro", "small", "medium", "large"] as const;

export const aiInsights = [
  {
    title: "High-intent cluster detected",
    body: "12 F&B businesses in Kadıköy lack websites — projected close rate 38%.",
    tag: "Opportunity",
  },
  {
    title: "Outreach window",
    body: "Best time to email Hospitality leads this week: Tue 10:00–12:00 EET.",
    tag: "Timing",
  },
  {
    title: "Pricing signal",
    body: "Dental clinics in Beşiktaş show 22% higher LTV than national average.",
    tag: "Revenue",
  },
];

export const growthSeries = [
  { m: "Jan", scanned: 320, leads: 48, won: 6 },
  { m: "Feb", scanned: 410, leads: 62, won: 9 },
  { m: "Mar", scanned: 540, leads: 88, won: 14 },
  { m: "Apr", scanned: 612, leads: 104, won: 18 },
  { m: "May", scanned: 730, leads: 132, won: 22 },
  { m: "Jun", scanned: 884, leads: 168, won: 29 },
  { m: "Jul", scanned: 1024, leads: 201, won: 36 },
];

export const industryMix = [
  { name: "F&B", value: 32 },
  { name: "Healthcare", value: 18 },
  { name: "Hospitality", value: 22 },
  { name: "Automotive", value: 12 },
  { name: "Other", value: 16 },
];
