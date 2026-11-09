/** Ortak marka yazımı — tüm ekranlarda tutarlı "Cly___ .io" görünümü. */
export function DotIo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`ml-1 inline-flex items-center rounded-md border border-primary/40 bg-gradient-to-r from-primary/25 to-chart-3/25 px-1.5 py-[1px] align-middle text-[0.5em] font-bold lowercase tracking-[0.22em] text-primary shadow-[var(--shadow-glow)] ${className}`}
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
