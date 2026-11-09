/** Ortak marka yazımı — tüm ekranlarda tutarlı "Cly___ .io" görünümü. */
export function DotIo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`ml-1.5 inline-flex items-center self-center rounded-sm bg-foreground px-1.5 py-1 text-[0.5em] leading-none font-bold lowercase tracking-normal text-background ${className}`}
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
    <span className={`inline-flex items-baseline font-bold tracking-normal ${className}`}>
      Cly<span className="gradient-text">{name}</span>
      <DotIo />
    </span>
  );
}
