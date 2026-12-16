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


export const cities = ["All cities", "Istanbul", "Ankara", "İzmir", "Antalya", "Bursa", "Konya", "Nevşehir", "Adana", "Gaziantep", "Trabzon", "Eskisehir", "Mugla"];
export const industries = ["All industries", "F&B", "Healthcare", "Hospitality", "Travel", "Automotive", "Manufacturing", "Retail", "Beauty", "Fitness", "Education", "Real Estate", "Professional Services"];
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
