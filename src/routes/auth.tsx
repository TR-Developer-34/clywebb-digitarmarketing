import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { lovable } from "@/integrations/lovable";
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

          <button
            type="button"
            onClick={async () => {
              setError(null);
              setBusy(true);
              const res = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
              });
              const err = (res as { error?: unknown }).error;
              if (err) {
                setBusy(false);
                setError(
                  typeof err === "string"
                    ? err
                    : (err as Error)?.message ?? (lang === "tr" ? "Google ile giriş başarısız" : "Google sign-in failed"),
                );
              }
              // On redirected/success the page navigates; no further action.
            }}
            disabled={busy}
            className="w-full mb-4 py-2.5 rounded-xl text-sm font-semibold bg-white text-gray-900 hover:bg-gray-100 disabled:opacity-60 inline-flex items-center justify-center gap-2 border border-border"
          >
            <GoogleIcon />
            {lang === "tr" ? "Google ile devam et" : "Continue with Google"}
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="h-px bg-border flex-1" />
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {lang === "tr" ? "veya e-posta ile" : "or with email"}
            </span>
            <div className="h-px bg-border flex-1" />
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

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.3-.4-3.5z"/>
      <path fill="#FF3D00" d="M6.3 14.1l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.1z"/>
      <path fill="#4CAF50" d="M24 44c5.4 0 10.3-2.1 14-5.5l-6.5-5.3C29.6 34.6 26.9 36 24 36c-5.3 0-9.7-3.1-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.5 5.3C41.7 35.6 44 30.2 44 24c0-1.3-.1-2.3-.4-3.5z"/>
    </svg>
  );
}
