import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";

export const KVKK_VERSION = "2026-11";

/** Kayıt sonrası tek seferlik KVKK onayı. Onaylanmadan uygulama kullanılamaz. */
export function KvkkConsentGate() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { lang } = useI18n();
  const TR = lang === "tr";
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!user || !profile || profile.kvkk_accepted_at) return null;

  const accept = async () => {
    setBusy(true);
    setErr(null);
    const { error } = await supabase.rpc("accept_kvkk", { _version: KVKK_VERSION });
    if (error) setErr(TR ? "Onay kaydedilemedi, tekrar deneyin." : "Could not save, try again.");
    else await refreshProfile();
    setBusy(false);
  };

  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-background/90 backdrop-blur px-4">
      <div className="w-full max-w-lg rounded-2xl glass-strong p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/15 text-primary grid place-items-center">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold">{TR ? "KVKK Aydınlatma Metni" : "KVKK Privacy Notice"}</h2>
        </div>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {TR
            ? "Hesabınızı kullanabilmek için kişisel verilerinizin (ad, e-posta, telefon, IP ve konum kayıtları, ödeme geçmişi, destek sohbetleri) hizmetin sunulması, güvenlik ve yasal yükümlülükler amacıyla işlendiğini onaylamanız gerekir. Verilerinizi görme, düzeltme, silme ve dışa aktarma haklarınız saklıdır."
            : "To use your account, confirm that your personal data (name, email, phone, IP and location logs, payment history, support chats) is processed to provide the service, for security and legal obligations. You keep the right to view, correct, delete and export your data."}{" "}
          <Link to="/kvkk" target="_blank" className="text-primary underline">{TR ? "Metnin tamamı" : "Full text"}</Link>
        </p>
        <label className="flex items-start gap-2 text-sm cursor-pointer">
          <input type="checkbox" className="mt-1" checked={checked} onChange={(e) => setChecked(e.target.checked)} />
          <span>{TR ? "Okudum, anladım, onaylıyorum." : "I have read, understood and accept."}</span>
        </label>
        {err && <p className="text-xs text-destructive">{err}</p>}
        <div className="flex gap-2 justify-end">
          <button type="button" onClick={() => void signOut()} className="px-4 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground">
            {TR ? "Çıkış yap" : "Sign out"}
          </button>
          <button
            type="button"
            disabled={!checked || busy}
            onClick={() => void accept()}
            className="px-4 py-2 rounded-xl text-sm font-semibold bg-primary text-primary-foreground disabled:opacity-50 inline-flex items-center gap-2"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {TR ? "Onaylıyorum" : "Accept"}
          </button>
        </div>
      </div>
    </div>
  );
}
