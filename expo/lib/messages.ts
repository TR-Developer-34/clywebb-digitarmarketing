export type Lang = "tr" | "en";

const tr = {
  today: "Bugün",
  language: "Dil",
  rightsLeft: "kalan işletme hakkı",
  rightsUsed: "Bu ay kullanılan",
  plan: "Paket",
  radarRange: "Radar mesafesi",
  nearby: "Yakınınızdaki fırsatlar",
  score: "Skor",
  plans: "Paketler",
  perMonth: "/ ay",
  monthlyBusinesses: "işletme / ay",
  radar: "radar",
  free: "Ücretsiz",
  example: "Örnek veriler",
  exampleNote: "Hesabınız bağlandığında kendi paketiniz, haklarınız ve işletmeleriniz burada görünür.",
  cafe: "Örnek kafe",
  studio: "Örnek tasarım atölyesi",
  boutique: "Örnek butik",
  food: "Yeme & içme",
  local: "Yerel hizmet",
  retail: "Perakende",
  needSite: "Web sitesi fırsatı",
  needVisibility: "Dijital görünürlük",
  needGrowth: "Gelişim potansiyeli",
} as const;

export type MessageKey = keyof typeof tr;

const en: Record<MessageKey, string> = {
  today: "Today",
  language: "Language",
  rightsLeft: "business credits left",
  rightsUsed: "Used this month",
  plan: "Plan",
  radarRange: "Radar range",
  nearby: "Opportunities near you",
  score: "Score",
  plans: "Plans",
  perMonth: "/ mo",
  monthlyBusinesses: "businesses / mo",
  radar: "radar",
  free: "Free",
  example: "Example data",
  exampleNote: "Once your account is connected, your own plan, credits and businesses appear here.",
  cafe: "Sample café",
  studio: "Sample design studio",
  boutique: "Sample boutique",
  food: "Food & drink",
  local: "Local service",
  retail: "Retail",
  needSite: "Website opportunity",
  needVisibility: "Digital visibility",
  needGrowth: "Growth potential",
};

const messages: Record<Lang, Record<MessageKey, string>> = { tr, en };

export function translate(key: MessageKey, lang: Lang): string {
  return messages[lang][key];
}
