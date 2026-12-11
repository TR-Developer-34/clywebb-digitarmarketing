import { z } from "zod";

export const verificationEmailSchema = z.string().trim().toLowerCase().email().max(254);

export function verificationAction(currentEmail: string | undefined, confirmed: boolean, target: string) {
  if (currentEmail?.trim().toLowerCase() !== target) return "change";
  return confirmed ? "already_verified" : "resend";
}

export function verificationError(error: { status?: number; code?: string; message?: string }) {
  if (error.status === 429 || error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit") {
    return "Çok sık gönderim istendi. Biraz bekleyip tekrar deneyin.";
  }
  if (error.code === "email_exists") return "Bu e-posta başka bir hesapta kullanılıyor.";
  return "Doğrulama e-postası gönderilemedi. Lütfen daha sonra tekrar deneyin.";
}