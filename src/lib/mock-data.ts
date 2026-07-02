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
};

export const businesses: Business[] = [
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

export const cities = ["All cities", "Istanbul", "İzmir", "Ankara", "Antalya", "Bursa", "Konya", "Nevşehir"];
export const industries = ["All industries", "F&B", "Healthcare", "Hospitality", "Travel", "Automotive", "Manufacturing"];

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
