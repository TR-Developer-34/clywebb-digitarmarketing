/** Ek paket hakları — fiyatlar TRY (KDV dahil). Sunucu ve arayüz ortak kullanır. */
export type AddonKind = "roam" | "scan" | "view";
export type AddonPack = {
  id: "roam1" | "roam3" | "roam5" | "scan10" | "scan30" | "scan100" | "view25" | "view100";
  kind: AddonKind;
  amount: number;
  priceTry: number;
};

export const ADDON_PACKS: AddonPack[] = [
  { id: "roam1", kind: "roam", amount: 1, priceTry: 100 },
  { id: "roam3", kind: "roam", amount: 3, priceTry: 285 },
  { id: "roam5", kind: "roam", amount: 5, priceTry: 450 },
  { id: "scan10", kind: "scan", amount: 10, priceTry: 50 },
  { id: "scan30", kind: "scan", amount: 30, priceTry: 135 },
  { id: "scan100", kind: "scan", amount: 100, priceTry: 400 },
  { id: "view25", kind: "view", amount: 25, priceTry: 125 },
  { id: "view100", kind: "view", amount: 100, priceTry: 250 },
];

export const findPack = (id: string) => ADDON_PACKS.find((p) => p.id === id);
