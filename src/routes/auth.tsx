import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { lovable } from "@/integrations/lovable";
import { Radar, ArrowLeft, Loader2, Mail, Lock, User as UserIcon } from "lucide-react";
import { BrandWordmark } from "@/components/brand";

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): { mode?: string } =>
    typeof search["mode"] === "string" ? { mode: search["mode"] } : {},
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/auth" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/auth" },
      { title: "Giriş — ClyWebb" },
      { property: "og:title", content: "Giriş — ClyWebb" },
      { property: "og:description", content: "İşletme fırsatlarını keşfetmek için ClyWebb hesabınıza giriş yapın veya kayıt olun." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "description", content: "ClyWebb hesabınıza giriş yapın veya yeni bir hesap oluşturun." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, loading, signIn, signUp } = useAuth();
  const { lang } = useI18n();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const mode = search.mode === "signup" ? "signup" : "signin";
  const setMode = (next: "signin" | "signup") => { void navigate({ to: "/auth", search: { mode: next }, replace: true }); };
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/" });
  }, [user, loading, navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    const res = mode === "signin" ? await signIn(email.trim(), password) : await signUp(email.trim(), password, fullName || email.split("@")[0]);
    setBusy(false);
    if (res.error) {
      const m = res.error.toLowerCase();
      setError(
        lang !== "tr" ? res.error
        : m.includes("invalid login") ? "E-posta veya şifre hatalı."
        : m.includes("not confirmed") ? "E-postanız henüz doğrulanmadı. Gelen kutunuzdaki bağlantıya tıklayın."
        : m.includes("already registered") ? "Bu e-posta zaten kayıtlı. Giriş yapın."
        : m.includes("password") ? "Şifre çok zayıf veya sızdırılmış bir şifre. Daha güçlü bir şifre seçin."
        : res.error,
      );
    } else if (mode === "signup") {
      setInfo(lang === "tr"
        ? "Hesabınız oluşturuldu. E-postanıza gelen doğrulama bağlantısına tıklayıp giriş yapın."
        : "Account created. Click the confirmation link in your email, then sign in.");
      setMode("signin");
    } else navigate({ to: "/" });
  };

  return (
    <div className="public-site public-auth min-h-screen grid place-items-center bg-background px-4 py-12 relative overflow-hidden">
      <div className="auth-ambient absolute inset-0 pointer-events-none" aria-hidden="true" />
      <Link to="/" className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />{lang === "tr" ? "Ana sayfaya dön" : "Back to website"}</Link>
      <div className="relative w-full max-w-md">
        <Link to="/" className="public-brand flex items-center gap-2.5 justify-center mb-7">
          <div className="h-10 w-10 rounded-xl border border-primary/25 bg-primary/10 grid place-items-center">
            <Radar className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <BrandWordmark className="text-2xl" />


        </Link>

        <div className="auth-card rounded-2xl border border-border bg-card p-6 lg:p-8">
          <div className="mb-6 text-center"><h1 className="text-xl font-semibold tracking-tight">{mode === "signin" ? (lang === "tr" ? "Yeniden hoş geldiniz" : "Welcome back") : (lang === "tr" ? "Yeni fırsatlara ilk adım" : "Your first step to new opportunities")}</h1><p className="mt-2 text-xs leading-5 text-muted-foreground">{lang === "tr" ? "İşletmeleri keşfedin. Fırsatlara odaklanın." : "Discover businesses. Focus on opportunities."}</p></div>
          <div className="flex gap-2 mb-6 p-1 rounded-xl bg-muted/50 border border-border">
            {(["signin", "signup"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => { setMode(m); setError(null); setInfo(null); }}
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
              let res: unknown;
              try {
                res = await lovable.auth.signInWithOAuth("google", {
                redirect_uri: window.location.origin,
                });
              } catch (e) {
                res = { error: e };
              }
              const err = (res as { error?: unknown }).error;
              if (err) {
                setBusy(false);
                setError(
                  typeof err === "string"
                    ? err
                    : (err as Error)?.message ?? (lang === "tr" ? "Google ile giriş başarısız" : "Google sign-in failed"),
                );
              }
              if (err) return;
              if (!(res as { redirected?: boolean }).redirected) {
                // Pencere içi akış oturumu kurdu; ana sayfaya geç.
                setBusy(false);
                navigate({ to: "/" });
              }
            }}
            disabled={busy}
            className="auth-google w-full mb-4 py-3 rounded-xl disabled:opacity-60 inline-flex items-center justify-center"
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

            {error && <p className="text-xs text-destructive">{error}</p>}
            {info && <p className="text-xs text-primary">{info}</p>}

            <button
              type="submit"
              disabled={busy}
              className="public-cta amber-primary w-full py-3 rounded-xl text-sm font-semibold text-primary-foreground disabled:opacity-60 inline-flex items-center justify-center gap-2"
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
        aria-label={placeholder}
        required={required}
        minLength={minLength}
        className="w-full h-11 pl-10 pr-3 rounded-xl bg-muted/40 border border-border focus:border-primary focus:ring-2 focus:ring-primary/15 focus:outline-none text-sm"
      />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/>
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/>
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/>
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/>
    </svg>
  );
}
