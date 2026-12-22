import { z } from "zod";

export const radarCreditBalanceSchema = z.object({
  tier: z.enum(["free", "pro", "proPlus"]), limit: z.number().int().nonnegative(),
  used: z.number().int().nonnegative(), packageRemaining: z.number().int().nonnegative(),
  addonRemaining: z.number().int().nonnegative(), remaining: z.number().int().nonnegative(),
  unlimited: z.boolean(), month: z.string(),
});
export const radarBusinessChargeSchema = z.object({
  allowed: z.array(z.string()), packageCharged: z.number().int().nonnegative(),
  addonCharged: z.number().int().nonnegative(), blocked: z.number().int().nonnegative(), unlimited: z.boolean(),
});

export const discoverChargeSchema = z.object({
  credits: radarBusinessChargeSchema,
  discover: z.object({
    allowed: z.literal(true), tier: z.enum(["free", "pro", "proPlus"]),
    used: z.number().int().nonnegative(), limit: z.number().int().nonnegative(),
    remaining: z.number().int().nonnegative(),
  }),
});

/** The database selects and debits only visible IDs in the same transaction as the view. */
export async function unlockDiscoverResults<T extends { id: string }>(
  places: T[], charge: (ids: string[]) => Promise<unknown>,
) {
  let discover: z.infer<typeof discoverChargeSchema>["discover"] | null = null;
  const result = await unlockRadarResults(places, async (ids) => {
    const charged = discoverChargeSchema.parse(await charge(ids));
    discover = charged.discover;
    return charged.credits;
  });
  return { ...result, discover };
}

/** Provider failures/empty results never debit; only charged/unlocked IDs can be returned. */
export async function unlockRadarResults<T extends { id: string }>(
  places: T[], charge: (ids: string[]) => Promise<unknown>,
) {
  const unique = [...new Map(places.map(place => [place.id, place])).values()];
  if (!unique.length) throw new Error("İşletme araması sonuç vermedi; kredi kullanılmadı.");
  const credits = radarBusinessChargeSchema.parse(await charge(unique.map(place => place.id)));
  const allowed = new Set(credits.allowed);
  const unlocked = unique.filter(place => allowed.has(place.id));
  if (!unlocked.length) throw new Error("Yeni işletme hakkınız bitti. Ek kredi alabilir veya paketinizi yükseltebilirsiniz.");
  return { places: unlocked, credits };
}