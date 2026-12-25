import { useUiCopy } from "@/lib/ui-copy";
/// <reference types="google.maps" />
import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge } from "@/components/ui-bits";
import { useI18n } from "@/lib/i18n";
import { useServerFn } from "@tanstack/react-start";
import { searchNearbyBusinesses, type RadarPlace } from "@/lib/radar.functions";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { Radar, MapPin, Loader2, Globe, Phone, Star, Search, Megaphone, Sparkles, TrendingUp, MessageSquare, ExternalLink, X, Lock, Crown } from "lucide-react";
import { useTier, TIER_QUOTAS } from "@/lib/tier";
import { TierBadge } from "@/components/tier-badge";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useGuardWait } from "@/lib/use-guard-wait";
import { RadarCreditPanel } from "@/components/radar-credit-panel";

export const Route = createFileRoute("/radar")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/radar" }],
    meta: [
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/radar" },
      { title: "Radar — ClyWebb" },
      { property: "og:title", content: "Radar — ClyWebb" },
      { property: "og:description", content: "Yakındaki işletmeleri haritada keşfedin ve dijital pazarlama fırsatlarını inceleyin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        name: "description",
        content:
          "Çevrenizdeki işletmeleri Google Maps ile gerçek zamanlı tarar; her birinin reklam ihtiyacını yüzdelik olarak gösterir.",
      },
    ],
  }),
  component: RadarPage,
});

// Global script loader
let mapsLoaderPromise: Promise<typeof google> | null = null;
function loadGoogleMaps(): Promise<typeof google> {
  if (typeof window === "undefined") return Promise.reject(new Error("SSR"));
  if (mapsLoaderPromise) return mapsLoaderPromise;
  const key = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
  const channel = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID;
  mapsLoaderPromise = new Promise((resolve, reject) => {
    if ((window as any).google?.maps) {
      resolve((window as any).google);
      return;
    }
    (window as any).__clyMapsInit = () => resolve((window as any).google);
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${key}&loading=async&callback=__clyMapsInit&channel=${channel}`;
    s.async = true;
    s.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
  return mapsLoaderPromise;
}

function colorFor(score: number): string {
  if (score >= 75) return "#ef4444"; // high need - red (semantic urgency)
  if (score >= 55) return "#f59e0b"; // amber
  if (score >= 35) return "#3b82f6"; // blue
  return "#10b981"; // green - low need
}

/** Read a CSS custom property from :root, defaulting to the given fallback. */
function readCssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function RadarPage() {
  const copy = useUiCopy();
  const { t, lang } = useI18n();
  const { tier, theme } = useTier();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const radiusM = TIER_QUOTAS[tier].radarRadiusM;
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const markerByIdRef = useRef<Map<string, google.maps.Marker>>(new Map());
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const circleRef = useRef<google.maps.Circle | null>(null);
  const infoRef = useRef<google.maps.InfoWindow | null>(null);

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [places, setPlaces] = useState<Array<RadarPlace & { _ts: number }>>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<RadarPlace | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "closed" | "temp" | "perm">("all");
  const [minRating, setMinRating] = useState(0);
  const [sortBy, setSortBy] = useState<"need" | "rating" | "reviews">("need");
  const fetchNearby = useServerFn(searchNearbyBusinesses);
  const [creditNotice, setCreditNotice] = useState<string | null>(null);
  const guardWait = useGuardWait();
  const scan = useMutation({
    retry: false,
    mutationFn: fetchNearby,
    onSuccess: (res) => {
      const now = Date.now();
      setPlaces(prev => {
        const merged = new Map(prev.filter(p => p._ts >= now - 4 * 60 * 60 * 1000).map(p => [p.id, p]));
        for (const place of res.places) merged.set(place.id, { ...place, _ts: now });
        return [...merged.values()];
      });
      const c = res.credits;
      setCreditNotice(c.unlimited ? (lang === "tr" ? "Yetkili hesabınız kredi kullanmadan taradı." : "Staff scan completed without spending credits.") :
        lang === "tr" ? `${c.packageCharged + c.addonCharged} yeni işletme açıldı: ${c.packageCharged} paket hakkı, ${c.addonCharged} ek kredi. ${c.blocked} yeni işletme kalan hak nedeniyle açılmadı.` :
        `${c.packageCharged + c.addonCharged} new businesses unlocked: ${c.packageCharged} plan credits, ${c.addonCharged} extra credits. ${c.blocked} new businesses remain locked.`);
    },
    onError: (e) => { guardWait.handleError(e); setError(e instanceof Error ? e.message : copy("Radar taraması tamamlanamadı.")); },
    onSettled: () => {
      setLoading(false);
      void queryClient.invalidateQueries({ queryKey: ["radar-credits"] });
    },
  });

  // Balances and unlocks live in Cloud; do not share browser result caches between accounts.
  useEffect(() => {
    setPlaces([]);
    setSelected(null);
    setCreditNotice(null);
    try { localStorage.removeItem("cly.radar.cache.v1"); } catch {}
  }, [user?.id, tier]);

  // Init map
  useEffect(() => {
    let cancelled = false;
    loadGoogleMaps()
      .then((g) => {
        if (cancelled || !mapRef.current) return;
        mapInstance.current = new g.maps.Map(mapRef.current, {
          center: { lat: 41.0082, lng: 28.9784 },
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: true,
          gestureHandling: "greedy",
          styles: theme === "white" ? lightMapStyles : darkMapStyles,
        });
        infoRef.current = new g.maps.InfoWindow();
      })
      .catch((e) => setError(String(e?.message ?? e)));
    return () => {
      cancelled = true;
    };
    // Intentionally only on mount — theme switching handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-apply map styles when theme changes so the map matches the active palette.
  useEffect(() => {
    const m = mapInstance.current;
    if (!m) return;
    m.setOptions({ styles: theme === "white" ? lightMapStyles : darkMapStyles });
  }, [theme]);

  const visiblePlaces = useMemo(() => {
    const list = places.filter((p) => {
      if (minRating > 0 && (p.rating ?? 0) < minRating) return false;
      switch (statusFilter) {
        case "open":
          return p.businessStatus !== "CLOSED_PERMANENTLY" && p.businessStatus !== "CLOSED_TEMPORARILY" && p.openNow === true;
        case "closed":
          return p.openNow === false;
        case "temp":
          return p.businessStatus === "CLOSED_TEMPORARILY";
        case "perm":
          return p.businessStatus === "CLOSED_PERMANENTLY";
        default:
          return true;
      }
    });
    return list.sort((a, b) =>
      sortBy === "rating"
        ? (b.rating ?? 0) - (a.rating ?? 0)
        : sortBy === "reviews"
          ? (b.userRatingCount ?? 0) - (a.userRatingCount ?? 0)
          : b.adNeed - a.adNeed,
    );
  }, [places, statusFilter, minRating, sortBy]);

  /** Center the map on a place, zoom in, open its info window, and select it. */
  const focusPlace = useCallback((p: RadarPlace) => {
    setSelected(p);
    const map = mapInstance.current;
    if (!map) return;
    map.panTo({ lat: p.lat, lng: p.lng });
    if ((map.getZoom() ?? 13) < 16) map.setZoom(16);
    const marker = markerByIdRef.current.get(p.id);
    if (infoRef.current && marker) {
      const sub = tier === "free" ? "" : escapeHtml(p.primaryType ?? "");
      infoRef.current.setContent(
        `<div style="color:#0b1020;font-family:system-ui;padding:2px 4px;min-width:180px">
          <div style="font-weight:700;font-size:13px">${escapeHtml(p.name)}</div>
          ${sub ? `<div style="font-size:11px;opacity:.7">${sub}</div>` : ""}
          <div style="margin-top:6px;font-size:12px"><b>${p.adNeed}%</b> ${lang === "tr" ? "reklam ihtiyacı" : "ad need"}</div>
         </div>`
      );
      infoRef.current.open({ map, anchor: marker });
    }
  }, [lang, tier]);


  const locateAndScan = () => {
    if (loading) return;
    setError(null);
    setCreditNotice(null);
    if (!navigator.geolocation) {
      setError(lang === "tr" ? "Konum desteklenmiyor" : "Geolocation not supported");
      return;
    }
    // Keep previous results so re-scans accumulate; new results are merged below.
    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords({ ...c });
        scan.mutate({ data: { ...c, radius: radiusM } });
      },
      (err) => {
        setLoading(false);
        setError(
          lang === "tr"
            ? `Konum alınamadı: ${err.message}`
            : `Location error: ${err.message}`
        );
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
    );
  };

  // Update map markers
  useEffect(() => {
    const g = (window as any).google as typeof google | undefined;
    const map = mapInstance.current;
    if (!g || !map || !coords) return;

    map.panTo(coords);
    // radius'a göre yakınlık seviyesi
    const zoomForRadius = radiusM <= 1500 ? 15 : radiusM <= 5000 ? 14 : 13;
    map.setZoom(zoomForRadius);

    // User marker
    if (userMarkerRef.current) userMarkerRef.current.setMap(null);
    userMarkerRef.current = new g.maps.Marker({
      position: coords,
      map,
      title: lang === "tr" ? "Buradasınız" : "You are here",
      icon: {
        path: g.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: "#60a5fa",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 3,
      },
      zIndex: 9999,
    });

    // Radar circle — tier-based radius, painted with the active theme's primary.
    const themePrimary = readCssVar("--primary", "oklch(0.70 0.20 255)");
    const markerStroke = readCssVar("--background", "#0b1020");
    if (circleRef.current) circleRef.current.setMap(null);
    circleRef.current = new g.maps.Circle({
      map,
      center: coords,
      radius: radiusM,
      strokeColor: themePrimary,
      strokeOpacity: 0.7,
      strokeWeight: 1.5,
      fillColor: themePrimary,
      fillOpacity: 0.08,
    });

    // Place markers
    markersRef.current.forEach((m) => m.setMap(null));
    markerByIdRef.current.clear();
    markersRef.current = visiblePlaces.map((p) => {
      const marker = new g.maps.Marker({
        position: { lat: p.lat, lng: p.lng },
        map,
        title: p.name,
        icon: {
          path: g.maps.SymbolPath.CIRCLE,
          scale: 8 + (p.adNeed / 100) * 6,
          fillColor: colorFor(p.adNeed),
          fillOpacity: 0.9,
          strokeColor: markerStroke,
          strokeWeight: 2,
        },
      });
      marker.addListener("click", () => focusPlace(p));
      markerByIdRef.current.set(p.id, marker);
      return marker;
    });
  }, [visiblePlaces, coords, lang, radiusM, theme, focusPlace]);

  const avg =
    places.length > 0
      ? Math.round(places.reduce((s, p) => s + p.adNeed, 0) / places.length)
      : 0;
  const highNeed = places.filter((p) => p.adNeed >= 70).length;

  return (
    <DashboardLayout
      title={t("radar.title")}
      subtitle={`${radiusM < 1000 ? `${radiusM} m` : `${radiusM / 1000} km`} ${lang === "tr" ? "yarıçapındaki işletmeleri tarayın ve reklam ihtiyacını görün" : "radius scan of nearby businesses and their ad-need score"}`}
      actions={
        <button
          onClick={locateAndScan}
          disabled={loading || guardWait.remaining > 0}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Radar className="h-4 w-4" />
          )}
          {guardWait.remaining > 0 ? copy("{n} sn bekleyin").replace("{n}", String(guardWait.remaining)) : t("radar.scan")}
        </button>
      }
    >
      <div className="mb-5"><RadarCreditPanel /></div>
      {guardWait.remaining > 0 && <p role="status" className="mb-4 rounded-xl border border-warning/30 bg-warning/10 p-3 text-sm">{copy("Çok sık işlem yaptınız. Lütfen {n} saniye ara verin. Bekletilen işlem kredi kullanmadı.").replace("{n}", String(guardWait.remaining))}</p>}
      {creditNotice && <p role="status" className="mb-4 rounded-xl border border-primary/20 bg-primary/5 p-3 text-sm">{creditNotice}</p>}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4 lg:gap-6">
        {/* Map */}
        <div className="xl:col-span-3 rounded-2xl glass p-3 lg:p-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" />
              {coords
                ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
                : t("radar.notLocated")}
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <LegendDot color="#ef4444" /> 75+
              <LegendDot color="#f59e0b" /> 55+
              <LegendDot color="#3b82f6" /> 35+
              <LegendDot color="#10b981" /> &lt;35
            </div>
          </div>
          <div
            ref={mapRef}
            className="w-full h-[420px] lg:h-[560px] rounded-xl overflow-hidden bg-[oklch(0.16_0.02_260)]"
          />
          {error && (
            <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>
          )}
        </div>

        {/* Side panel */}
        <div className="xl:col-span-2 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <Stat label={t("radar.found")} value={places.length} />
            <Stat label={t("radar.avgNeed")} value={`${avg}%`} />
            <Stat label={t("radar.highNeed")} value={highNeed} />
          </div>

          <div className="rounded-2xl glass p-3 grid grid-cols-3 gap-2 text-xs">
            <label className="space-y-1">
              <span className="text-muted-foreground">{lang === "tr" ? "Durum" : "Status"}</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                className="w-full rounded-md border border-border bg-background px-2 py-1.5"
              >
                <option value="all">{lang === "tr" ? "Tümü" : "All"}</option>
                <option value="open">{lang === "tr" ? "Şu an açık" : "Open now"}</option>
                <option value="closed">{lang === "tr" ? "Şu an kapalı" : "Closed now"}</option>
                <option value="temp">{lang === "tr" ? "Geçici kapalı" : "Temporarily closed"}</option>
                <option value="perm">{lang === "tr" ? "Kalıcı kapalı" : "Permanently closed"}</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{lang === "tr" ? "Min. puan" : "Min. rating"}</span>
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full rounded-md border border-border bg-background px-2 py-1.5"
              >
                {[0, 3, 3.5, 4, 4.5].map((r) => (
                  <option key={r} value={r}>
                    {r === 0 ? (lang === "tr" ? "Hepsi" : "Any") : `★ ${r}+`}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-muted-foreground">{lang === "tr" ? "Sırala" : "Sort"}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="w-full rounded-md border border-border bg-background px-2 py-1.5"
              >
                <option value="need">{lang === "tr" ? "Reklam ihtiyacı" : "Ad need"}</option>
                <option value="rating">{lang === "tr" ? "Puan" : "Rating"}</option>
                <option value="reviews">{lang === "tr" ? "Yorum sayısı" : "Reviews"}</option>
              </select>
            </label>
          </div>

          <div className="rounded-2xl glass p-3 max-h-[520px] overflow-auto">
            {places.length === 0 && !loading && (
              <div className="text-center py-12 text-sm text-muted-foreground">
                {t("radar.empty")}
              </div>
            )}
            {loading && places.length === 0 && (
              <div className="text-center py-12 text-sm text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2" />
                {t("radar.scanning")}
              </div>
            )}
            <ul className="space-y-2">
              {visiblePlaces.length === 0 && places.length > 0 && (
                <li className="text-center py-8 text-xs text-muted-foreground">
                  {lang === "tr" ? "Filtrelere uyan işletme yok." : "No businesses match the filters."}
                </li>
              )}
              {visiblePlaces.map((p) => (
                  <li
                    key={p.id}
                    onClick={() => focusPlace(p)}
                    className={`p-3 rounded-xl cursor-pointer border transition ${
                      selected?.id === p.id
                        ? "border-primary/60 bg-primary/5"
                        : "border-border bg-white/[0.03] hover:border-primary/30"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{p.name}</p>
                        <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                          <StatusChip p={p} tr={lang === "tr"} />
                          {p.rating !== undefined && (
                            <span className="text-muted-foreground">
                              ★ {p.rating.toFixed(1)} · {p.userRatingCount ?? 0}
                            </span>
                          )}
                        </p>
                        {tier === "free" ? (
                          <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Lock className="h-3 w-3" />
                            {lang === "tr" ? "Detaylar Pro planında" : "Details on Pro"}
                          </p>
                        ) : (
                          <>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {p.primaryType?.replace(/_/g, " ") ?? ""}
                            </p>
                            <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                              {p.rating !== undefined && (
                                <span className="inline-flex items-center gap-0.5">
                                  <Star className="h-3 w-3" /> {p.rating.toFixed(1)}
                                  {p.userRatingCount ? ` (${p.userRatingCount})` : ""}
                                </span>
                              )}
                              {p.website ? (
                                <span className="inline-flex items-center gap-0.5">
                                  <Globe className="h-3 w-3" />{" "}
                                  {lang === "tr" ? "web var" : "site"}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-0.5 text-amber-400">
                                  <Globe className="h-3 w-3" />{" "}
                                  {lang === "tr" ? "web yok" : "no site"}
                                </span>
                              )}
                              {p.phone && (
                                <span className="inline-flex items-center gap-0.5">
                                  <Phone className="h-3 w-3" />
                                </span>
                              )}
                              {tier === "proPlus" && p.address && (
                                <span className="inline-flex items-center gap-0.5 truncate max-w-[10rem]">
                                  <MapPin className="h-3 w-3" /> {p.address}
                                </span>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                      <NeedBadge score={p.adNeed} />
                    </div>

                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>

      {selected && (
        <BusinessDetailModal
          place={selected}
          onClose={() => {
            setSelected(null);
            infoRef.current?.close();
          }}
          lang={lang}
        />
      )}
    </DashboardLayout>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl glass p-3 text-center">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function NeedBadge({ score }: { score: number }) {
  const c = colorFor(score);
  return (
    <div
      className="shrink-0 h-12 w-12 rounded-full grid place-items-center text-xs font-bold tabular-nums"
      style={{
        background: `color-mix(in oklab, ${c} 25%, transparent)`,
        color: c,
        border: `1.5px solid ${c}`,
      }}
    >
      {score}%
    </div>
  );
}

function LegendDot({ color }: { color: string }) {
  return (
    <span
      className="inline-block h-2 w-2 rounded-full"
      style={{ background: color }}
    />
  );
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const darkMapStyles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1a1f2e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#1a1f2e" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#9ca3af" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a3142" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#323a4d" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#3b4358" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0f1729" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#374151" }] },
];

const lightMapStyles: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#f5f7fb" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#ffffff" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#4b5563" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.arterial", elementType: "geometry", stylers: [{ color: "#eef1f6" }] },
  { featureType: "road.highway", elementType: "geometry", stylers: [{ color: "#e2e8f0" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#dbeafe" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#cbd5e1" }] },
];

/* ============ Business detail modal + AI recommendations ============ */

type Insight = { title: string; body: string; uplift?: string; n?: string; icon: "seo" | "web" | "ads" | "reviews" | "social" };

function computeInsights(p: RadarPlace): Insight[] {
  const out: Insight[] = [];
  if (!p.website) {
    out.push({
      icon: "web",
      title: "Modern web sitesi eksik",
      body: "Google İşletme kaydı var ama web sitesi yok. Tek sayfa dönüşüm odaklı bir site kapanış oranını yükseltebilir.",
      uplift: "+%35 dönüşüm",
    });
    out.push({
      icon: "seo",
      title: "Yerel SEO fırsatı",
      body: "Web sitesi olmadan Google aramada rakiplerin altında kalıyor. Yerel SEO + Google İşletme optimizasyonu ilk 3'e taşıyabilir.",
      uplift: "+%50 trafik",
    });
  } else {
    out.push({
      icon: "seo",
      title: "SEO iyileştirme",
      body: "Site mevcut; teknik SEO auditi (site hızı, mobil, schema) sıralamayı yükseltebilir.",
      uplift: "+%18 organik",
    });
  }
  if (!p.userRatingCount || p.userRatingCount < 30) {
    out.push({
      icon: "reviews",
      title: "Yorum sayısı düşük",
      body: "Yeni müşterilerin güvenini kazanmak için yorum toplama otomasyonu (SMS/QR) kurulmalı.",
      uplift: "+2.0★ sosyal kanıt",
    });
  } else if (p.rating !== undefined && p.rating < 4.2) {
    out.push({
      icon: "reviews",
      title: "Yorum yönetimi",
      body: "Ortalama {n}★ — olumsuz yorumlara profesyonel yanıt ve müşteri deneyimi iyileştirmesi öneriliyor.",
      n: p.rating.toFixed(1),
      uplift: "+0.4★ hedef",
    });
  }
  out.push({
    icon: "ads",
    title: "Google & Meta reklam",
    body: "Coğrafi hedefli 5 km yerel reklam kampanyası; günlük ₺100 bütçe ile test edilebilir.",
    uplift: "3-4x ROAS hedef",
  });
  out.push({
    icon: "social",
    title: "Instagram içerik takvimi",
    body: "Haftada 3 gönderi + günlük hikaye ile organik erişim ve doğrudan mesaj artırılabilir.",
    uplift: "+%40 etkileşim",
  });
  return out;
}

const insightIconMap = {
  seo: TrendingUp,
  web: Globe,
  ads: Megaphone,
  reviews: MessageSquare,
  social: Sparkles,
};

function BusinessDetailModal({
  place: p,
  onClose,
  lang,
}: {
  place: RadarPlace;
  onClose: () => void;
  lang: "tr" | "en";
}) {
  const copy = useUiCopy();
  const { tier } = useTier();
  const insights = computeInsights(p);
  const hasSite = !!p.website;
  const isFree = tier === "free";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-auto rounded-2xl glass-strong border border-border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 p-5 border-b border-border bg-[var(--color-card)]/95 backdrop-blur">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-xl font-bold truncate">{p.name}</h2>
              <NeedBadge score={p.adNeed} />
            </div>
            <p className="text-xs text-muted-foreground mt-1 capitalize">
              {p.primaryType?.replace(/_/g, " ") ?? ""}
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 p-2 rounded-lg hover:bg-white/10"
            aria-label={copy("Close")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5">
          {/* Basic info — Free planda gizli */}
          {!isFree && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {p.address && (
              <InfoRow icon={<MapPin className="h-4 w-4" />} label={lang === "tr" ? "Adres" : "Address"}>
                {p.address}
              </InfoRow>
            )}
            {p.phone && (
              <InfoRow icon={<Phone className="h-4 w-4" />} label={lang === "tr" ? "Telefon" : "Phone"}>
                <a href={`tel:${p.phone}`} className="text-primary hover:underline">{p.phone}</a>
              </InfoRow>
            )}
            <InfoRow icon={<Globe className="h-4 w-4" />} label={lang === "tr" ? "Web Sitesi" : "Website"}>
              {hasSite ? (
                <a href={p.website} target="_blank" rel="noreferrer" className="text-primary hover:underline inline-flex items-center gap-1 truncate">
                  {p.website!.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <span className="text-amber-500 font-medium">
                  {lang === "tr" ? "Web sitesi yok — büyük fırsat" : "No website — big opportunity"}
                </span>
              )}
            </InfoRow>
            <InfoRow icon={<Star className="h-4 w-4" />} label={lang === "tr" ? "Puan / Yorum" : "Rating / Reviews"}>
              {p.rating !== undefined ? `${p.rating.toFixed(1)}★ (${p.userRatingCount ?? 0})` : "—"}
            </InfoRow>
            {tier === "proPlus" && (
              <>
                <InfoRow icon={<MapPin className="h-4 w-4" />} label={lang === "tr" ? "Koordinat" : "Coordinates"}>
                  {p.lat.toFixed(5)}, {p.lng.toFixed(5)}
                </InfoRow>
                <InfoRow icon={<ExternalLink className="h-4 w-4" />} label={lang === "tr" ? "Google Haritalar" : "Google Maps"}>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name)}&query_place_id=${encodeURIComponent(p.id)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary hover:underline inline-flex items-center gap-1"
                  >
                    {lang === "tr" ? "Haritada aç" : "Open in Maps"}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </InfoRow>
              </>
            )}
          </div>
          )}

          {isFree && (
            <div className="rounded-xl border border-dashed border-primary/30 p-4 flex items-start gap-3">
              <Lock className="h-5 w-5 text-primary shrink-0" />
              <div>
                <p className="text-sm font-semibold">
                  {lang === "tr" ? "İşletme detayları kilitli" : "Business details locked"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {lang === "tr"
                    ? "Ücretsiz planda yalnızca işletme adını ve reklam ihtiyacı skorunu görürsünüz. Adres, telefon, web sitesi ve yorum verileri Pro planda açılır."
                    : "On the free plan you only see the business name and ad-need score. Address, phone, website and review data unlock on Pro."}
                </p>
              </div>
            </div>
          )}


          {/* Score breakdown */}
          <div className="rounded-xl bg-white/[0.03] border border-border p-4">
            <p className="text-xs uppercase font-semibold tracking-wider text-muted-foreground mb-3">
              {lang === "tr" ? "Skor Dağılımı" : "Score Breakdown"}
            </p>
            <ScoreBar label={lang === "tr" ? "Web varlığı" : "Web presence"} value={hasSite ? 70 : 15} />
            <ScoreBar label={lang === "tr" ? "SEO potansiyeli" : "SEO potential"} value={hasSite ? 60 : 90} />
            <ScoreBar label={lang === "tr" ? "Yorum sağlığı" : "Reviews health"} value={Math.min(95, Math.round(((p.rating ?? 3.5) / 5) * 80 + Math.min((p.userRatingCount ?? 0) / 5, 20)))} />
            <ScoreBar label={lang === "tr" ? "Reklam ihtiyacı" : "Ad need"} value={p.adNeed} accent />
          </div>

          {/* AI recommendations — tier gated */}
          <div className="rounded-xl border border-border overflow-hidden">
            <div className="flex items-center justify-between p-3 bg-white/[0.03] border-b border-border">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <p className="text-sm font-semibold">
                  {lang === "tr" ? "Yapay Zekâ Önerileri" : "AI Recommendations"}
                </p>
              </div>
              <TierBadge tier={tier} size="sm" />
            </div>

            {tier === "free" && (
              <div className="p-6 text-center">
                <Lock className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm font-semibold mb-1">
                  {lang === "tr" ? "AI önerileri Pro planında" : "AI insights on Pro plan"}
                </p>
                <p className="text-xs text-muted-foreground mb-3">
                  {lang === "tr"
                    ? "Ücretsiz planda AI önerileri gösterilmez. Pro ve Pro Plus üyelikte açılır."
                    : "Free plan doesn't include AI insights. Upgrade to Pro or Pro Plus."}
                </p>
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground"
                >
                  <Crown className="h-3.5 w-3.5" />
                  {lang === "tr" ? "Planı Yükselt" : "Upgrade Plan"}
                </Link>
              </div>
            )}

            {tier === "pro" && (
              <div className="p-4 space-y-2">
                <p className="text-[11px] text-muted-foreground mb-2">
                  {lang === "tr"
                    ? "Pro planda kısa/yuvarlak öneriler görüyorsunuz. Detaylı analiz için Pro Plus."
                    : "Pro shows short summaries. Upgrade to Pro Plus for full analysis."}
                </p>
                {insights.slice(0, 3).map((ins, i) => {
                  const Icon = insightIconMap[ins.icon];
                  return (
                    <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-white/[0.03]">
                      <Icon className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                      <p className="text-xs">{copy(ins.title)}</p>
                    </div>
                  );
                })}
                <Link
                  to="/profile"
                  className="mt-2 block text-center text-[11px] text-primary hover:underline"
                >
                  {lang === "tr" ? "Tam öneriler için Pro Plus'a geç →" : "Upgrade to Pro Plus for full insights →"}
                </Link>
              </div>
            )}

            {tier === "proPlus" && (
              <div className="p-4 space-y-3">
                {insights.map((ins, i) => {
                  const Icon = insightIconMap[ins.icon];
                  return (
                    <div key={i} className="p-3 rounded-lg border border-border bg-white/[0.03]">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                          <Icon className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">{copy(ins.title)}</p>
                            <p className="text-xs text-muted-foreground mt-1">{copy(ins.body).replace("{n}", ins.n ?? "")}</p>
                          </div>
                        </div>
                        {ins.uplift && (
                          <span className="shrink-0 text-[10px] font-bold px-2 py-1 rounded-md bg-[color:var(--success)]/15 text-[color:var(--success)] border border-[color:var(--success)]/30">
                            {copy(ins.uplift)}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Reason — Free planda gizli */}
          {!isFree && (
            <div className="text-xs text-muted-foreground p-3 rounded-lg bg-white/[0.02] border border-border">
              <span className="text-foreground font-semibold">
                {lang === "tr" ? "Radar notu: " : "Radar note: "}
              </span>
              {p.reason}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="p-3 rounded-lg bg-white/[0.03] border border-border">
      <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
        <span className="text-primary">{icon}</span>
        {label}
      </div>
      <div className="mt-1 text-sm truncate">{children}</div>
    </div>
  );
}

function ScoreBar({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
  const c = accent ? colorFor(value) : "var(--color-primary)";
  return (
    <div className="mb-2 last:mb-0">
      <div className="flex items-center justify-between text-[11px] mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{value}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${value}%`, background: c }}
        />
      </div>
    </div>
  );
}

function StatusChip({ p, tr }: { p: RadarPlace; tr: boolean }) {
  const st = p.businessStatus;
  const [label, cls] =
    st === "CLOSED_PERMANENTLY"
      ? [tr ? "Kalıcı kapalı" : "Permanently closed", "bg-destructive/15 text-destructive"]
      : st === "CLOSED_TEMPORARILY"
        ? [tr ? "Geçici kapalı" : "Temporarily closed", "bg-chart-4/20 text-foreground"]
        : p.openNow === true
          ? [tr ? "Açık" : "Open", "bg-primary/15 text-primary"]
          : p.openNow === false
            ? [tr ? "Kapalı" : "Closed", "bg-muted text-muted-foreground"]
            : [tr ? "Durum bilinmiyor" : "Unknown", "bg-muted text-muted-foreground"];
  return <span className={`rounded-full px-1.5 py-0.5 font-semibold ${cls}`}>{label}</span>;
}
