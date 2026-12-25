import { useUiCopy } from "@/lib/ui-copy";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { verificationAction, verificationEmailSchema, verificationError } from "@/lib/email-verification";

/** Uses the standard confirmation link until custom code-bearing emails are configured. */
export function EmailVerify() {
  const copy = useUiCopy();
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const verified = Boolean(user?.email_confirmed_at);

  const send = async () => {
    if (busy || !user) return;
    const parsed = verificationEmailSchema.safeParse(email || user.email);
    if (!parsed.success) { setError(copy("Geçerli bir e-posta girin.")); return; }
    const e = parsed.data;
    const action = verificationAction(user.email, verified, e);
    if (action === "already_verified") { toast.success(copy("Bu e-posta zaten doğrulanmış.")); return; }
    setBusy(true);
    setError(null);
    try {
      const result = action === "resend"
        ? await supabase.auth.resend({ type: "signup", email: e, options: { emailRedirectTo: `${window.location.origin}/profile` } })
        : await supabase.auth.updateUser({ email: e }, { emailRedirectTo: `${window.location.origin}/profile` });
      if (result.error) { setError(copy(verificationError(result.error))); return; }
      setSent(e);
    } catch {
      setError(copy("Bağlantı kurulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin."));
    } finally { setBusy(false); }
  };

  return (
    <div className="rounded-xl border border-border p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm">
        {verified ? <BadgeCheck className="h-4 w-4 text-primary" /> : <MailCheck className="h-4 w-4 text-muted-foreground" />}
        <span className="font-medium">{verified ? `${copy("Doğrulanmış hesap")} · ${user?.email}` : copy("E-posta doğrulanmadı")}</span>
      </div>
      <p className="text-xs text-muted-foreground">{verified ? copy("Mevcut e-postanız doğrulanmış. Adresinizi değiştirirseniz yeni adres için doğrulama gerekir.") : copy("Hesabınızı doğrulamak için e-postanıza gelen onay bağlantısını açın. Spam ve gereksiz klasörünü de kontrol edin.")}</p>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
      {verified && !editing && !sent && <button type="button" onClick={() => setEditing(true)} className="rounded-lg border border-border px-3 py-2 text-xs font-medium">{copy("E-posta adresini değiştir")}</button>}
      {!sent && (!verified || editing) && (
        <div className="flex flex-col sm:flex-row gap-2">
          <input aria-label={copy("Doğrulanacak e-posta")} type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder={user?.email ?? "ornek@eposta.com"}
            className="h-9 min-w-0 flex-1 px-3 rounded-lg bg-muted/40 border border-border text-sm" />
          <button type="button" onClick={() => void send()} disabled={busy}
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-2">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}{copy("Doğrulama bağlantısı gönder")}</button>
        </div>
      )}
      {sent && (
        <div role="status" className="space-y-2 text-xs">
          <p className="text-primary">{copy("{email} için doğrulama isteği alındı. Gelen e-postadaki bağlantıyı açın.").replace("{email}", sent)}</p>
          <p className="text-muted-foreground">{copy("Adres değişikliğinde güvenlik ayarları gereği eski ve yeni adresinize gelen onay bağlantılarının ikisini de açmanız istenebilir. Onay tamamlanana kadar mevcut adresiniz geçerlidir.")}</p>
          <button type="button" onClick={() => { setSent(null); setError(null); }} className="h-9 px-3 rounded-lg border border-border text-xs">{copy("Adresi düzenle")}</button>
        </div>
      )}
    </div>
  );
}
