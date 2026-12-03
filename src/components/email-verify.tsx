import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Loader2, MailCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

/** Kullanıcı kendi e-postasını tanımlar; gelen kodla doğrular ve hesap doğrulanmış olur. */
export function EmailVerify() {
  const { user } = useAuth();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const verified = Boolean(user?.email_confirmed_at);

  const send = async () => {
    const e = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return toast.error("Geçerli bir e-posta girin.");
    setBusy(true);
    const { error } =
      e === user?.email
        ? await supabase.auth.resend({ type: "signup", email: e })
        : await supabase.auth.updateUser({ email: e }, { emailRedirectTo: `${window.location.origin}/profile` });
    setBusy(false);
    if (error) return toast.error("Kod gönderilemedi. Biraz sonra tekrar deneyin.");
    setSent(e);
    toast.success("Doğrulama kodu e-postanıza gönderildi.");
  };

  const verify = async () => {
    if (!sent || !/^\d{6,8}$/.test(code.trim())) return toast.error("E-postadaki kodu girin.");
    setBusy(true);
    const type = sent === user?.email ? "signup" : "email_change";
    const { error } = await supabase.auth.verifyOtp({ email: sent, token: code.trim(), type });
    setBusy(false);
    if (error) return toast.error("Kod hatalı ya da süresi dolmuş.");
    await supabase.auth.refreshSession();
    toast.success("E-postanız doğrulandı.");
    setSent(null); setCode(""); setEmail("");
  };

  return (
    <div className="rounded-xl border border-border p-4 space-y-3">
      <div className="flex items-center gap-2 text-sm">
        {verified ? <BadgeCheck className="h-4 w-4 text-primary" /> : <MailCheck className="h-4 w-4 text-muted-foreground" />}
        <span className="font-medium">{verified ? `Doğrulanmış hesap · ${user?.email}` : "E-posta doğrulanmadı"}</span>
      </div>
      <p className="text-xs text-muted-foreground">Kendi e-posta adresinizi girin; gelen doğrulama kodu ile adresinizi onaylayın.</p>
      {!sent ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@eposta.com"
            className="h-9 flex-1 px-3 rounded-lg bg-white/[0.04] border border-border text-sm" />
          <button type="button" onClick={() => void send()} disabled={busy}
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-2">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}Kod gönder
          </button>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-2">
          <input inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} placeholder={`${sent} adresine gelen kod`}
            className="h-9 flex-1 px-3 rounded-lg bg-white/[0.04] border border-border text-sm tracking-widest" />
          <button type="button" onClick={() => void verify()} disabled={busy}
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-60 inline-flex items-center gap-2">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}Doğrula
          </button>
          <button type="button" onClick={() => setSent(null)} className="h-9 px-3 rounded-lg border border-border text-xs">Vazgeç</button>
        </div>
      )}
    </div>
  );
}
