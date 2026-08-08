import { useEffect, useState } from "react";
import { Radar } from "lucide-react";

const KEY = "clywebb.splash.seen.v1";

/** Uygulama açılış ekranı — oturum başına bir kez gösterilir. */
export function SplashScreen() {
  const [show, setShow] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem(KEY)) return;
    setShow(true);
    const t1 = window.setTimeout(() => setLeaving(true), 1400);
    const t2 = window.setTimeout(() => {
      window.sessionStorage.setItem(KEY, "1");
      setShow(false);
    }, 2000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!show) return null;

  return (
    <div
      aria-hidden
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-500 ${
        leaving ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative flex items-center justify-center">
        <span className="absolute h-28 w-28 rounded-full bg-primary/20 animate-ping" />
        <span className="absolute h-20 w-20 rounded-full bg-primary/25" />
        <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
          <Radar className="h-8 w-8" />
        </span>
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight text-foreground">ClyWebb</h1>
      <p className="mt-1.5 text-xs text-muted-foreground">Radar · CRM · Dijital fırsat motoru</p>
      <div className="mt-5 h-1 w-40 overflow-hidden rounded-full bg-border">
        <div className="h-full w-1/2 animate-[splashbar_1.4s_ease-in-out_infinite] rounded-full bg-primary" />
      </div>
      <style>{`@keyframes splashbar{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}`}</style>
    </div>
  );
}
