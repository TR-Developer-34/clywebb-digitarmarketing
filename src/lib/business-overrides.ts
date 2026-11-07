import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Business } from "@/lib/mock-data";

export type BusinessOverride = {
  business_id: string;
  name: string | null;
  industry: string | null;
  city: string | null;
  phone: string | null;
  email: string | null;
  hidden: boolean;
  deleted: boolean;
};

export const OVERRIDES_KEY = ["business-overrides"] as const;

/** Moderatörlerin işletmelere yaptığı düzenleme / gizleme / silme kayıtları. */
export function useBusinessOverrides() {
  return useQuery({
    queryKey: OVERRIDES_KEY,
    staleTime: 60_000,
    queryFn: async () => {
      // İletişim alanları yalnızca Pro Plus ve yetkililere döner (sunucuda filtrelenir).
      const { data } = await supabase.rpc("get_business_overrides");
      return new Map((data ?? []).map((o) => [o.business_id, o as BusinessOverride]));
    },
  });
}

export function mergeBusiness(b: Business, o?: BusinessOverride): Business {
  if (!o) return b;
  return {
    ...b,
    name: o.name ?? b.name,
    industry: o.industry ?? b.industry,
    city: o.city ?? b.city,
    phone: o.phone ?? b.phone,
    email: o.email ?? b.email,
  };
}

/** Gizlenen ve silinen işletmeleri listeden çıkarır, düzenlemeleri uygular. */
export function visibleBusinesses(list: Business[], map?: Map<string, BusinessOverride>) {
  if (!map || map.size === 0) return list;
  const out: Business[] = [];
  for (const b of list) {
    const o = map.get(b.id);
    if (o?.hidden || o?.deleted) continue;
    out.push(mergeBusiness(b, o));
  }
  return out;
}
