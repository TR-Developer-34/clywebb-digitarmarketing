import { z } from "zod";

export const guardDecisionSchema = z.object({
  allowed: z.boolean(), retrySeconds: z.number().int().min(0).max(300), level: z.number().int().min(0).max(4),
});
export type GuardAction = "radar" | "support" | "checkout";
export function guardWaitMessage(seconds: number) {
  return `Çok sık işlem yaptınız. Güvenliğiniz için lütfen ${Math.max(1, Math.ceil(seconds))} saniye bekleyin. Bu işlem şu anda geçici olarak durduruldu.`;
}
export function guardWaitSeconds(error: unknown): number {
  const message = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  if (!message.startsWith("Çok sık işlem yaptınız.")) return 0;
  const match = message.match(/(\d+) saniye bekleyin/);
  return Math.min(300, Math.max(0, Number(match?.[1] ?? 0)));
}
