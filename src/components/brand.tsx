/** Ortak marka yazımı — .io kutusuz, kelime işaretiyle aynı satırda. */
export function DotIo({ className = "" }: { className?: string }) {
  return <span className={`brand-domain ${className}`}>.io</span>;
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
