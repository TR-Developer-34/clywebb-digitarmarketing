import { useEffect, useState } from "react";
import { BrandWordmark } from "./brand";
import { BrandWordmark } from "./brand";

const KEY = "clywebb.splash.seen.v2";

/** Uygulama açılış ekranı — oturum başına bir kez, ClyWebb.io ambiyansı. */
export function SplashScreen() {
  const [show, setShow] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem(KEY)) return;
    setShow(true);
    const t1 = window.setTimeout(() => setLeaving(true), 1700);
    const t2 = window.setTimeout(() => {
      window.sessionStorage.setItem(KEY, "1");
      setShow(false);
    }, 2400);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-background transition-opacity duration-700 ${
        leaving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      {/* Ambiyans katmanları */}
      <div
        className="absolute inset-0 opacity-70"
        style={{ background: "var(--gradient-glow)" }}
      />
      <div className="absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px] animate-[splashpulse_3.2s_ease-in-out_infinite]" />
      <div className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-3/10 blur-[90px]" />

      {/* Halkalar */}
      <div className="relative grid place-items-center">
        <span className="absolute h-56 w-56 rounded-full border border-primary/20 animate-[splashring_2.6s_ease-out_infinite]" />
        <span className="absolute h-40 w-40 rounded-full border border-primary/25 animate-[splashring_2.6s_ease-out_infinite_.5s]" />
        <span className="absolute h-28 w-28 rounded-full border border-primary/30" />

        <h1 className="relative text-4xl sm:text-5xl font-bold tracking-tight animate-[splashin_.9s_cubic-bezier(.2,.8,.2,1)_both]">
          <BrandWordmark className="text-4xl sm:text-5xl" />
        </h1>
      </div>

      <p className="relative mt-6 text-[11px] uppercase tracking-[0.35em] text-muted-foreground animate-[splashin_.9s_.25s_cubic-bezier(.2,.8,.2,1)_both]">
        Radar · CRM · Growth
      </p>

      <div className="relative mt-8 h-[3px] w-48 overflow-hidden rounded-full bg-border/60">
        <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-primary to-chart-3 animate-[splashbar_1.4s_ease-in-out_infinite]" />
      </div>

      <style>{`
        @keyframes splashbar{0%{transform:translateX(-110%)}100%{transform:translateX(320%)}}
        @keyframes splashring{0%{transform:scale(.85);opacity:.9}100%{transform:scale(1.45);opacity:0}}
        @keyframes splashpulse{0%,100%{opacity:.55;transform:translate(-50%,-50%) scale(1)}50%{opacity:.9;transform:translate(-50%,-50%) scale(1.08)}}
        @keyframes splashin{from{opacity:0;transform:translateY(14px) scale(.96);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
      `}</style>
    </div>
  );
}
