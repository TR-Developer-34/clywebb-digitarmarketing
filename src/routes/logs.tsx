import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { getAccessLogs } from "@/lib/logs.functions";
import { DashboardLayout } from "@/components/dashboard-layout";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShieldAlert, MapPin, Globe, Calendar, Activity } from "lucide-react";

export const Route = createFileRoute("/logs")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://clywebb-digitarmarketing.lovable.app/logs" }],
    meta: [
      { title: "Erişim Kayıtları — ClyWebb" },
      { name: "description", content: "ClyWebb yetkili paneli: kullanıcı giriş, konum ve IP erişim kayıtlarını inceleyin ve denetleyin." },
      { property: "og:title", content: "Erişim Kayıtları — ClyWebb" },
      { property: "og:description", content: "Kullanıcı giriş, konum ve IP erişim kayıtlarını yetkili panelinden inceleyin." },
      { property: "og:url", content: "https://clywebb-digitarmarketing.lovable.app/logs" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LogsPage,
});

function LogsPage() {
  const { t } = useI18n();
  const { user, isModerator, loading: authLoading } = useAuth();
  const fetchLogs = useServerFn(getAccessLogs);

  const { data, isLoading } = useQuery({
    queryKey: ["access-logs"],
    queryFn: () => fetchLogs(),
    enabled: !!user && isModerator,
    staleTime: 60_000,
  });

  if (authLoading) {
    return (
      <DashboardLayout title={t("logs.title")} subtitle={t("logs.subtitle")}>
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  if (!user) {
    return (
      <DashboardLayout title={t("logs.title")} subtitle={t("logs.subtitle")}>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <ShieldAlert className="h-12 w-12 text-muted-foreground" />
          <p className="text-muted-foreground">{t("logs.signinRequired")}</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!isModerator) {
    return (
      <DashboardLayout title={t("logs.title")} subtitle={t("logs.subtitle")}>
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <ShieldAlert className="h-12 w-12 text-destructive" />
          <p className="text-destructive font-medium">{t("logs.forbidden")}</p>
        </div>
      </DashboardLayout>
    );
  }

  const logs = data?.logs ?? [];

  return (
    <DashboardLayout
      title={t("logs.title")}
      subtitle={t("logs.subtitle")}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Activity className="h-4 w-4" />
          <span>
            {logs.length} {t("logs.records")}
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
        ) : logs.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {t("logs.noData")}
          </div>
        ) : (
          <div className="glass rounded-xl border border-border/60 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="whitespace-nowrap">{t("logs.user")}</TableHead>
                    <TableHead className="whitespace-nowrap">{t("logs.action")}</TableHead>
                    <TableHead className="whitespace-nowrap">{t("logs.ip")}</TableHead>
                    <TableHead className="whitespace-nowrap">{t("logs.location")}</TableHead>
                    <TableHead className="whitespace-nowrap">{t("logs.device")}</TableHead>
                    <TableHead className="whitespace-nowrap">{t("logs.date")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="font-medium whitespace-nowrap">
                        {log.user_name ?? "—"}
                        <div className="text-[10px] text-muted-foreground font-mono truncate max-w-[140px]">
                          {log.user_id.slice(0, 8)}…
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${
                            log.action === "sign_up"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : "bg-primary/15 text-primary"
                          }`}
                        >
                          {log.action === "sign_up" ? t("logs.actionSignUp") : t("logs.actionSignIn")}
                        </span>
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        {log.ip_address ?? "—"}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <div className="flex items-center gap-1 text-xs">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span>
                            {[log.city, log.region, log.country]
                              .filter(Boolean)
                              .join(", ") || "—"}
                          </span>
                        </div>
                        {log.latitude != null && log.longitude != null && (
                          <div className="text-[10px] text-muted-foreground font-mono mt-0.5">
                            {log.latitude.toFixed(4)}, {log.longitude.toFixed(4)}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate text-xs text-muted-foreground" title={log.user_agent ?? undefined}>
                          {log.user_agent ? getBrowser(log.user_agent) : "—"}
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-xs">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          {formatDate(log.created_at)}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("tr-TR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getBrowser(ua: string) {
  if (ua.includes("Chrome/") && !ua.includes("Edg/")) return "Chrome";
  if (ua.includes("Safari/") && !ua.includes("Chrome/")) return "Safari";
  if (ua.includes("Firefox/")) return "Firefox";
  if (ua.includes("Edg/")) return "Edge";
  if (ua.includes("Opera/") || ua.includes("OPR/")) return "Opera";
  return ua.slice(0, 40) + (ua.length > 40 ? "…" : "");
}
