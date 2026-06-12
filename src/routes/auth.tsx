import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { Sparkles, Loader2, Mail, Lock, User as UserIcon, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Giriş — ClyApp" },
      { name: "description", content: "ClyApp hesabınıza giriş yapın veya yeni bir hesap oluşturun." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, loading, signIn, signUp } = useAuth();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/" });
  }, [user, loading, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const res = mode === "signin" ? await signIn(email, password) : await signUp(email, password, fullName || email.split("@")[0]);
    setBusy(false);
    if (res.error) setError(res.error);
    else navigate({ to: "/" });
  };

  const isModEmail = email.trim().toLowerCase() === "mustafaeenesozkaya@gmail.com";

  return (
    <div className="min-h-screen grid place-items-center bg-background px-4 py-12 relative overflow-hidden">
      <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ background: "var(--gradient-glow)" }} />
      <div className="relative w-full max-w-md">
        <Link to="/" className="flex items-center gap-2.5 justify-center mb-8">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-chart-3 grid place-items-center shadow-[var(--shadow-glow)]">
            <Sparkles className="h-5 w-5 text-primary-foreground" />
          </div>
          <div className="text-2xl font-bold tracking-tight">
            Cly<span className="gradient-text">App</span>
          </div>
        </Link>

        <div className="rounded-2xl glass-strong p-6 lg:p-8">
          <div className="flex gap-2 mb-6 p-1 rounded-xl bg-white/[0.04] border border-border">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(null); }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                  mode === m ? "bg-primary/20 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "signin"
                  ? (lang === "tr" ? "Giriş yap" : "Sign in")
                  : (lang === "tr" ? "Kayıt ol" : "Sign up")}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="space-y-3">
            {mode === "signup" && (
              <Field icon={<UserIcon className="h-4 w-4" />} placeholder={lang === "tr" ? "Ad Soyad" : "Full name"} value={fullName} onChange={setFullName} />
            )}
            <Field icon={<Mail className="h-4 w-4" />} type="email" placeholder={lang === "tr" ? "E-posta" : "Email"} value={email} onChange={setEmail} required />
            <Field icon={<Lock className="h-4 w-4" />} type="password" placeholder={lang === "tr" ? "Şifre (en az 6 karakter)" : "Password (min 6)"} value={password} onChange={setPassword} required minLength={6} />

            {isModEmail && mode === "signup" && (
              <div className="flex items-start gap-2 p-3 rounded-xl border border-primary/40 bg-primary/10 text-xs">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-primary">{lang === "tr" ? "Yapımcı hesabı tespit edildi" : "Maker account detected"}</p>
                  <p className="text-muted-foreground mt-0.5">
                    {lang === "tr"
                      ? "Bu e-posta kayıt olduğunda otomatik olarak moderatör yetkilerine sahip olacak."
                      : "This email will be granted moderator privileges automatically on signup."}
                  </p>
                </div>
              </div>
            )}

            {error && <p className="text-xs text-destructive">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === "signin"
                ? (lang === "tr" ? "Giriş yap" : "Sign in")
                : (lang === "tr" ? "Hesap oluştur" : "Create account")}
            </button>
          </form>

          <p className="mt-4 text-[11px] text-muted-foreground text-center">
            {lang === "tr"
              ? "Devam ederek KVKK Aydınlatma Metni'ni kabul etmiş olursunuz."
              : "By continuing you accept the KVKK disclosure."}
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon, value, onChange, placeholder, type = "text", required, minLength,
}: {
  icon: React.ReactNode; value: string; onChange: (v: string) => void;
  placeholder: string; type?: string; required?: boolean; minLength?: number;
}) {
  return (
    <div className="relative">
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        className="w-full h-11 pl-10 pr-3 rounded-xl bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-sm"
      />
    </div>
  );
}
