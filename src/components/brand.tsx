/** Ortak marka yazımı — tüm ekranlarda tutarlı "Cly___ .io" görünümü. */
export function DotIo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`ml-1.5 inline-flex items-center self-center rounded-full bg-gradient-to-r from-primary to-chart-3 px-2 py-[2px] text-[0.42em] font-extrabold lowercase tracking-[0.14em] text-primary-foreground shadow-[var(--shadow-glow)] ${className}`}
    >
      .io
    </span>
  );
}

/** Marka kelime işareti. name: "Webb" (uygulama) veya "Studio" (giriş ekranı). */
export function BrandWordmark({
  name = "Webb",
  className = "",
}: {
  name?: "Webb" | "Studio";
  className?: string;
}) {
  return (
    <span className={`inline-flex items-baseline font-bold tracking-tight ${className}`}>
      Cly<span className="gradient-text">{name}</span>
      <DotIo />
    </span>
  );
}
