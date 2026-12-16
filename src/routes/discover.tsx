/// <reference types="google.maps" />
import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { useI18n } from "@/lib/i18n";
import { useServerFn } from "@tanstack/react-start";
import { searchNearbyBusinesses, type RadarPlace } from "@/lib/radar.functions";
import { useEffect, useRef, useState, useCallback } from "react";
import { Compass, Loader2, TrendingUp, MapPin, Building2, Sparkles, Lock, Crown, Globe, Phone, Star, ExternalLink, Globe2 } from "lucide-react";
import { useTier, TIER_QUOTAS } from "@/lib/tier";
import { useBusinessCatalogue } from "@/lib/business-catalogue";
import { useBusinessOverrides, visibleBusinesses } from "@/lib/business-overrides";
import { consumeDiscoverView, getDiscoverStatus, type DiscoverStatus } from "@/lib/tier.functions";

export const Route = createFileRoute("/discover")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/discover" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/discover" },
      { title: "Keşfet — ClyWebb" },
      { property: "og:title", content: "Keşfet — ClyWebb" },
      { property: "og:description", content: "Trend şehirlerde ve sektörlerde yeni ClyWebb işletme fırsatlarını keşfedin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "description", content: "Türkiye genelinde trend şehirler, sektörler ve harita üzerinde serbest işletme keşfi." },
    ],
  }),
  component: DiscoverPage,
});

const CITIES: Array<{ name: string; lat: number; lng: number; trend: number }> = [
  { name: "İstanbul", lat: 41.0082, lng: 28.9784, trend: 92 },
  { name: "Ankara", lat: 39.9334, lng: 32.8597, trend: 78 },
  { name: "İzmir", lat: 38.4192, lng: 27.1287, trend: 84 },
  { name: "Bursa", lat: 40.1828, lng: 29.0665, trend: 71 },
  { name: "Antalya", lat: 36.8969, lng: 30.7133, trend: 88 },
  { name: "Adana", lat: 37.0, lng: 35.3213, trend: 64 },
  { name: "Konya", lat: 37.8746, lng: 32.4932, trend: 58 },
  { name: "Gaziantep", lat: 37.0662, lng: 37.3833, trend: 69 },
];

/** Yurt dışı keşif noktaları — Pro ve Pro Plus üyeler için. */
const WORLD_CITIES: Array<{ name: string; country: string; flag: string; lat: number; lng: number }> = [
  { name: "London", country: "UK", flag: "🇬🇧", lat: 51.5074, lng: -0.1278 },
  { name: "Berlin", country: "DE", flag: "🇩🇪", lat: 52.52, lng: 13.405 },
  { name: "Amsterdam", country: "NL", flag: "🇳🇱", lat: 52.3676, lng: 4.9041 },
  { name: "Dubai", country: "AE", flag: "🇦🇪", lat: 25.2048, lng: 55.2708 },
  { name: "New York", country: "US", flag: "🇺🇸", lat: 40.7128, lng: -74.006 },
  { name: "Paris", country: "FR", flag: "🇫🇷", lat: 48.8566, lng: 2.3522 },
];


const SECTORS: Array<{ key: string; tr: string; en: string; growth: number }> = [
  { key: "restaurant", tr: "Restoran & Kafe", en: "Restaurants & Cafés", growth: 34 },
  { key: "beauty_salon", tr: "Güzellik & Bakım", en: "Beauty & Care", growth: 47 },
  { key: "clothing_store", tr: "Giyim Mağazaları", en: "Clothing Stores", growth: 22 },
  { key: "gym", tr: "Spor Salonları", en: "Gyms & Fitness", growth: 41 },
  { key: "dentist", tr: "Diş Hekimleri", en: "Dental Clinics", growth: 19 },
  { key: "real_estate_agency", tr: "Emlak Ofisleri", en: "Real Estate", growth: 28 },
];

function colorFor(score: number): string {
  if (score >= 75) return "#ef4444";
  if (score >= 55) return "#f59e0b";
  if (score >= 35) return "#3b82f6";
  return "#10b981";
}

let mapsLoaderPromise: Promise<typeof google> | null = null;
function loadGoogleMaps(): Promise<typeof google> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (mapsLoaderPromise) return mapsLoaderPromise;
  const key = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
  const channel = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID;
  mapsLoaderPromise = new Promise((resolve, reject) => {
    if ((window as any).google?.maps) return resolve((window as any).google);
    (window as any).__clyMapsInit = () => resolve((window as any).google);
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=__clyMapsInit&channel=${channel}`;
    s.async = true;
    s.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
  return mapsLoaderPromise;
}

function DiscoverPage() {
  const { t, lang } = useI18n();
  const { tier } = useTier();
  const quota = TIER_QUOTAS[tier];
  const readStatus = useServerFn(getDiscoverStatus);
  const [status, setStatus] = useState<DiscoverStatus | null>(null);

  useEffect(() => {
    let cancelled = false;
    readStatus()
      .then((s) => { if (!cancelled) setStatus(s); })
      .catch(() => { if (!cancelled) setStatus({ tier: "free", used: 0, limit: 0, remaining: 0 }); });
    return () => { cancelled = true; };
  }, [readStatus]);

  // Free plan tamamen bloklu
  if (!quota.discoverAllowed) {
    return (
      <DashboardLayout title={lang === "tr" ? "Keşfet" : "Discover"}
        subtitle={t("discover.freeBlockTitle")}>
        <div className="max-w-xl mx-auto mt-8 rounded-2xl glass p-8 text-center">
          <Lock className="h-10 w-10 mx-auto text-primary mb-3" />
          <h2 className="text-lg font-bold">{t("discover.freeBlockTitle")}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{t("discover.freeBlockBody")}</p>
          <Link to="/profile"
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground">
            <Crown className="h-4 w-4" /> {t("profile.upgrade")}
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const remaining = status?.remaining ?? 0;
  const usedCount = status?.used ?? 0;
  const totalQuota = status?.limit ?? quota.discoverMonthlyViews;
  return (
    <DiscoverInner
      remaining={remaining}
      onConsume={(s) => setStatus(s)}
      usedCount={usedCount}
      totalQuota={totalQuota}
    />
  );
}

function DiscoverInner({
  remaining, onConsume, usedCount, totalQuota,
}: {
  remaining: number;
  onConsume: (s: DiscoverStatus) => void;
  usedCount: number;
  totalQuota: number;
}) {

  const { t, lang } = useI18n();
  const { tier } = useTier();
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const centerMarkerRef = useRef<google.maps.Marker | null>(null);
  const [places, setPlaces] = useState<RadarPlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeCity, setActiveCity] = useState("İstanbul");
  const [selected, setSelected] = useState<RadarPlace | null>(null);
  const [cityOpen, setCityOpen] = useState<string | null>(null);

  const fetchNearby = useServerFn(searchNearbyBusinesses);
  const consumeQuota = useServerFn(consumeDiscoverView);

  // Kademe kısıtları:
  //  - Pro: yalnızca ilk 6 şehir, yükselen sektörler yok
  //  - Pro Plus: tüm şehirler + yükselen sektörler
  const visibleCities = tier === "proPlus" ? CITIES : CITIES.slice(0, 6);
  const showRisingSectors = tier === "proPlus";

  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps().then((g) => {
      if (cancelled || !mapRef.current) return;
      mapInstance.current = new g.maps.Map(mapRef.current, {
        center: { lat: 39.0, lng: 35.0 },
        zoom: 6,
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: "greedy",
        styles: darkMapStyles,
      });
      mapInstance.current.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (!e.latLng) return;
        const c = { lat: e.latLng.lat(), lng: e.latLng.lng() };
        scanAt(c);
      });
    }).catch((e) => setError(String(e?.message ?? e)));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scanAt = useCallback(async (c: { lat: number; lng: number }) => {
    // Kota sunucu tarafında atomik olarak doğrulanır ve tüketilir.
    let quotaState: DiscoverStatus;
    try {
      const consumed = await consumeQuota();
      quotaState = consumed;
      onConsume(consumed);
      if (!consumed.allowed) {
        setError(t("discover.limitBody"));
        return;
      }
    } catch {
      setError(t("discover.limitBody"));
      return;
    }
    setError(null);
    setPlaces([]);
    setSelected(null);
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    setLoading(true);

    const g = (window as any).google as typeof google | undefined;
    const map = mapInstance.current;
    if (g && map) {
      map.panTo(c); map.setZoom(12);
      if (centerMarkerRef.current) centerMarkerRef.current.setMap(null);
      centerMarkerRef.current = new g.maps.Marker({
        position: c, map,
        icon: { path: g.maps.SymbolPath.CIRCLE, scale: 9, fillColor: "#60a5fa", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3 },
      });
    }

    try {
      const res = await fetchNearby({ data: { ...c, radius: 25000 } });
      // Limit shown places to remaining views (kullanıcının hakkı kadarı göster)
      const shown = res.places.slice(0, Math.max(1, quotaState.remaining + 1));
      setPlaces(shown);

      if (g && map) {
        markersRef.current = shown.map((p) => {
          const marker = new g.maps.Marker({
            position: { lat: p.lat, lng: p.lng }, map, title: p.name,
            icon: {
              path: g.maps.SymbolPath.CIRCLE,
              scale: 7 + (p.adNeed / 100) * 5,
              fillColor: colorFor(p.adNeed), fillOpacity: 0.85,
              strokeColor: "#0b1020", strokeWeight: 2,
            },
          });
          marker.addListener("click", () => {
            setSelected(p);
            map.panTo({ lat: p.lat, lng: p.lng });
            if ((map.getZoom() ?? 12) < 15) map.setZoom(15);
          });
          return marker;
        });
      }
    } catch (e: any) {
      setError(String(e?.message ?? e));
    } finally {
      setLoading(false);
    }
  }, [fetchNearby, consumeQuota, onConsume, t]);

  const onCityClick = (city: { name: string; lat: number; lng: number }) => {
    setActiveCity(city.name);
    setCityOpen(city.name);
    if (remaining > 0) scanAt({ lat: city.lat, lng: city.lng });
    else mapInstance.current?.panTo({ lat: city.lat, lng: city.lng });
  };


  return (
    <DashboardLayout
      title={lang === "tr" ? "Keşfet" : "Discover"}
      subtitle={lang === "tr"
        ? "Trend şehirler, sektörler ve harita üzerinde serbest işletme keşfi"
        : "Trending cities, sectors and free map exploration"}
    >
      {/* Kullanım bandı */}
      <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-border bg-white/[0.03] px-4 py-2 text-xs">
        <span className="text-muted-foreground">
          {t("discover.usage")}: <span className="font-semibold text-foreground">{usedCount}/{totalQuota}</span>
        </span>
        <span className={remaining === 0 ? "text-destructive font-semibold" : "text-primary font-semibold"}>
          {remaining} {t("discover.remaining")}
        </span>
      </div>

      <section className="mb-6">
        <SectionTitle icon={<TrendingUp className="h-4 w-4" />} title={lang === "tr" ? "Trend Şehirler" : "Trending Cities"} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {visibleCities.map((c) => (
            <button
              key={c.name}
              onClick={() => onCityClick(c)}
              className={`rounded-2xl glass p-4 text-left hover:border-primary/40 transition border disabled:opacity-40 disabled:cursor-not-allowed ${
                activeCity === c.name ? "border-primary/60 bg-primary/5" : "border-border"
              }`}
            >
              <div className="flex items-center justify-between">
                <MapPin className="h-4 w-4 text-primary" />
                <span className="text-[10px] font-bold tabular-nums text-primary">{c.trend}</span>
              </div>
              <p className="mt-2 font-semibold text-sm">{c.name}</p>
              <p className="text-[11px] text-muted-foreground">
                {lang === "tr" ? "AI trend skoru" : "AI trend score"}
              </p>
            </button>
          ))}
          {tier === "pro" && (
            <div className="rounded-2xl glass p-4 border border-dashed border-primary/30 flex items-center gap-2 text-xs text-muted-foreground">
              <Crown className="h-4 w-4 text-primary shrink-0" />
              {lang === "tr" ? "Tüm şehirler için Pro Plus" : "Upgrade to Pro Plus for all cities"}
            </div>
          )}
        </div>
        {cityOpen && <CityDetail city={cityOpen} tier={tier} lang={lang} onClose={() => setCityOpen(null)} />}
      </section>

      {showRisingSectors ? (
        <section className="mb-6">
          <SectionTitle icon={<Building2 className="h-4 w-4" />} title={lang === "tr" ? "Yükselen Sektörler" : "Rising Sectors"} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {SECTORS.map((s) => (
              <div key={s.key} className="rounded-2xl glass p-4 flex items-center justify-between">
                <div className="min-w-0">
                  <p className="font-semibold text-sm truncate">{lang === "tr" ? s.tr : s.en}</p>
                  <p className="text-[11px] text-muted-foreground">{lang === "tr" ? "Yıllık büyüme" : "Yearly growth"}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-bold text-emerald-400 tabular-nums">+{s.growth}%</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="mb-6">
          <div className="rounded-2xl glass p-5 border border-dashed border-primary/30 flex items-center gap-3">
            <Lock className="h-5 w-5 text-primary shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-semibold">{lang === "tr" ? "Yükselen Sektörler — Pro Plus" : "Rising Sectors — Pro Plus"}</p>
              <p className="text-[11px] text-muted-foreground">
                {lang === "tr"
                  ? "Sektör bazlı yıllık büyüme verileri yalnızca Pro Plus üyelere sunulur."
                  : "Sector-level yearly growth data is only available on Pro Plus."}
              </p>
            </div>
          </div>
        </section>
      )}
      {/* Yurt dışı keşif — Pro ve Pro Plus */}
      <section className="mb-6">
        <SectionTitle
          icon={<Globe2 className="h-4 w-4" />}
          title={lang === "tr" ? "Yurt Dışı Keşif" : "International Discovery"}
          hint={lang === "tr" ? "Global şehirlerdeki işletmeleri tarayın" : "Scan businesses in global cities"}
        />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {WORLD_CITIES.map((c) => (
            <button
              key={c.name}
              onClick={() => onCityClick(c)}
              className={`rounded-2xl glass p-3 text-left border transition hover:border-primary/40 disabled:opacity-40 disabled:cursor-not-allowed ${
                activeCity === c.name ? "border-primary/60 bg-primary/5" : "border-border"
              }`}
            >
              <span className="text-lg leading-none">{c.flag}</span>
              <p className="mt-1.5 font-semibold text-sm truncate">{c.name}</p>
              <p className="text-[11px] text-muted-foreground">{c.country}</p>
            </button>
          ))}
        </div>
      </section>

      <section>
        <SectionTitle
          icon={<Compass className="h-4 w-4" />}
          title={lang === "tr" ? "Serbest Harita Keşfi" : "Free Map Exploration"}
          hint={lang === "tr" ? "Bir şehre tıklayın veya haritada herhangi bir noktaya tıklayarak işletmeleri tarayın" : "Click a city above or any point on the map to scan businesses"}
        />
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2 rounded-2xl glass p-3">
            <div ref={mapRef} className="w-full h-[500px] rounded-xl overflow-hidden bg-[oklch(0.16_0.02_260)]" />
            {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
            {selected && <PlaceDetail place={selected} tier={tier} lang={lang} onClose={() => setSelected(null)} />}
          </div>
          <div className="rounded-2xl glass p-3 max-h-[500px] overflow-auto">
            {remaining <= 0 && (
              <div className="text-center py-8 px-2">
                <Lock className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-semibold">{t("discover.limitTitle")}</p>
                <p className="text-xs text-muted-foreground mt-1">{t("discover.limitBody")}</p>
              </div>
            )}
            {loading && (
              <div className="text-center py-12 text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                {lang === "tr" ? "Taranıyor…" : "Scanning…"}
              </div>
            )}
            {!loading && places.length === 0 && remaining > 0 && (
              <div className="text-center py-12 text-sm text-muted-foreground">
                <Sparkles className="h-6 w-6 mx-auto mb-2 text-primary" />
                {lang === "tr" ? "Keşfetmek için bir şehir veya harita noktası seçin." : "Pick a city or click the map to explore."}
              </div>
            )}
            <ul className="space-y-2">
              {[...places].sort((a, b) => b.adNeed - a.adNeed).map((p) => (
                <li
                  key={p.id}
                  onClick={() => setSelected(p)}
                  className={`p-3 rounded-xl border cursor-pointer transition ${
                    selected?.id === p.id ? "border-primary/60 bg-primary/5" : "border-border bg-white/[0.03] hover:border-primary/30"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{p.name}</p>
                      <p className="text-[11px] text-muted-foreground truncate">{p.primaryType?.replace(/_/g, " ")}</p>
                    </div>
                    <span
                      className="shrink-0 h-9 px-2 rounded-full grid place-items-center text-[11px] font-bold tabular-nums"
                      style={{
                        background: `color-mix(in oklab, ${colorFor(p.adNeed)} 25%, transparent)`,
                        color: colorFor(p.adNeed),
                        border: `1.5px solid ${colorFor(p.adNeed)}`,
                      }}
                    >
                      {p.adNeed}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

    </DashboardLayout>
  );
}

/** Seçilen işletmenin bilgi kartı. Pro kısmi, Pro Plus tam görünüm alır. */
function PlaceDetail({
  place: p,
  tier,
  lang,
  onClose,
}: {
  place: RadarPlace;
  tier: "free" | "pro" | "proPlus";
  lang: "tr" | "en";
  onClose: () => void;
}) {
  const full = tier === "proPlus";
  const tr = lang === "tr";
  return (
    <div className="mt-3 rounded-xl border border-border bg-white/[0.03] p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold text-sm truncate">{p.name}</p>
          <p className="text-[11px] text-muted-foreground capitalize">{p.primaryType?.replace(/_/g, " ")}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span
            className="px-2 py-1 rounded-full text-[11px] font-bold tabular-nums"
            style={{
              background: `color-mix(in oklab, ${colorFor(p.adNeed)} 25%, transparent)`,
              color: colorFor(p.adNeed),
              border: `1.5px solid ${colorFor(p.adNeed)}`,
            }}
          >
            {p.adNeed}%
          </span>
          <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground px-1.5">✕</button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.03] border border-border">
          <Star className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
          <span>{p.rating !== undefined ? `${p.rating.toFixed(1)}★ (${p.userRatingCount ?? 0})` : "—"}</span>
        </div>
        <div className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.03] border border-border min-w-0">
          <Globe className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
          {p.website ? (
            full ? (
              <a href={p.website} target="_blank" rel="noreferrer" className="text-primary hover:underline truncate inline-flex items-center gap-1">
                {p.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                <ExternalLink className="h-3 w-3" />
              </a>
            ) : (
              <span>{tr ? "Web sitesi var" : "Has a website"}</span>
            )
          ) : (
            <span className="text-amber-500">{tr ? "Web sitesi yok" : "No website"}</span>
          )}
        </div>
        {full && p.address && (
          <div className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.03] border border-border sm:col-span-2">
            <MapPin className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
            <span>{p.address}</span>
          </div>
        )}
        {full && p.phone && (
          <div className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.03] border border-border">
            <Phone className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
            <a href={`tel:${p.phone}`} className="text-primary hover:underline">{p.phone}</a>
          </div>
        )}
      </div>

      <p className="mt-3 text-[11px] text-muted-foreground">
        <span className="font-semibold text-foreground">{tr ? "Radar notu: " : "Radar note: "}</span>
        {p.reason}
      </p>

      {!full && (
        <p className="mt-2 inline-flex items-center gap-1 text-[11px] text-primary">
          <Crown className="h-3 w-3" />
          {tr ? "Adres, telefon ve tam detay için Pro Plus" : "Address, phone and full detail on Pro Plus"}
        </p>
      )}
    </div>
  );
}


function SectionTitle({ icon, title, hint }: { icon: React.ReactNode; title: string; hint?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-primary">{icon}</span>
        <h2 className="text-sm font-semibold uppercase tracking-wider">{title}</h2>
      </div>
      {hint && <p className="text-[11px] text-muted-foreground hidden md:block">{hint}</p>}
    </div>
  );
}

const darkMapStyles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1a1f2e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a1f2e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a3142" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0f1729" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

const norm = (x: string) => x.toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/i̇/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function CityDetail({ city, tier, lang, onClose }: { city: string; tier: string; lang: string; onClose: () => void }) {
  const { data: overrides } = useBusinessOverrides();
  const tr = lang === "tr";
  const full = tier === "proPlus";
  const { data: businesses } = useBusinessCatalogue();
  const list = visibleBusinesses(businesses, overrides).filter((b) => norm(b.city) === norm(city))
    .sort((a, b) => b.score - a.score);
  const shown = full ? list.slice(0, 40) : list.slice(0, 8);
  const avg = list.length ? Math.round(list.reduce((s, b) => s + b.score, 0) / list.length) : 0;
  const noSite = list.filter((b) => b.website === "missing").length;
  const sectors = Object.entries(list.reduce<Record<string, number>>((m, b) => { m[b.industry] = (m[b.industry] ?? 0) + 1; return m; }, {}))
    .sort((a, b) => b[1] - a[1]).slice(0, 3);
  return (
    <div className="mt-4 rounded-2xl glass p-5 border border-primary/30">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{city} — {tr ? "İşletmeler" : "Businesses"} ({list.length})</h3>
        <button onClick={onClose} className="text-xs text-muted-foreground hover:text-foreground">{tr ? "Kapat" : "Close"}</button>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-4 text-xs">
        <div className="rounded-xl bg-white/[0.04] p-3"><p className="text-muted-foreground">{tr ? "Ort. fırsat skoru" : "Avg. opportunity"}</p><p className="text-lg font-bold">{avg}</p></div>
        <div className="rounded-xl bg-white/[0.04] p-3"><p className="text-muted-foreground">{tr ? "Web sitesi yok" : "No website"}</p><p className="text-lg font-bold">{noSite}</p></div>
        <div className="rounded-xl bg-white/[0.04] p-3"><p className="text-muted-foreground">{tr ? "Öne çıkan sektörler" : "Top sectors"}</p><p className="font-semibold truncate">{sectors.map((s) => s[0]).join(", ") || "—"}</p></div>
      </div>
      {list.length === 0 ? <p className="text-sm text-muted-foreground">{tr ? "Bu şehirde kayıtlı işletme yok; haritada tarama yapabilirsiniz." : "No listed businesses here; scan the map instead."}</p> : (
        <div className="grid sm:grid-cols-2 gap-2">
          {shown.map((b) => (
            <Link key={b.id} to="/business/$id" params={{ id: b.id }} className="rounded-xl border border-border p-3 hover:border-primary/40 text-xs block">
              <div className="flex justify-between gap-2"><span className="font-semibold text-sm truncate">{b.name}</span><span className="font-bold text-primary">{b.score}</span></div>
              <p className="text-muted-foreground">{b.industry} · {b.district} · <Star className="inline h-3 w-3" /> {b.reviews.toFixed(1)} ({b.reviewCount})</p>
              {full ? (
                <div className="mt-1.5 space-y-0.5 text-muted-foreground">
                  <p>{tr ? "Web" : "Web"}: {b.website === "missing" ? (tr ? "yok" : "none") : b.website === "outdated" ? (tr ? "eski" : "outdated") : (tr ? "modern" : "modern")} · {tr ? "Sosyal" : "Social"} {b.social} · {tr ? "Büyüme" : "Growth"} %{b.growth} · {tr ? "Rekabet" : "Competition"} {b.competition}</p>
                  <p>{tr ? "İhtiyaçlar" : "Needs"}: {b.needs.join(", ")}</p>
                  <p>{b.phone ?? ""} {b.email ? "· " + b.email : ""}</p>
                  <p>{tr ? "Aylık potansiyel" : "Monthly potential"}: ₺{b.revenuePotential.toLocaleString("tr-TR")}</p>
                </div>
              ) : (
                <p className="mt-1 text-muted-foreground">{tr ? "İhtiyaç" : "Need"}: {b.needs[0] ?? "—"}</p>
              )}
            </Link>
          ))}
        </div>
      )}
      {!full && list.length > shown.length && (
        <p className="mt-3 text-xs text-muted-foreground flex items-center gap-1.5"><Crown className="h-3.5 w-3.5 text-primary" />
          {tr ? `Kalan ${list.length - shown.length} işletme, iletişim bilgileri ve AI analizleri Pro Plus'ta.` : `${list.length - shown.length} more businesses, contacts and AI analysis with Pro Plus.`}</p>
      )}
    </div>
  );
}
