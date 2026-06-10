import { createFileRoute, Link } from "@tanstack/react-router";
import { DashboardLayout } from "@/components/dashboard-layout";
import { Badge } from "@/components/ui-bits";
import { businesses, type Business } from "@/lib/mock-data";
import { useI18n, fmtMoney } from "@/lib/i18n";
import { Plus, Calendar, MessageSquare, Mail, Phone } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/crm")({
  head: () => ({
    meta: [
      { title: "Leads CRM — ClyApp" },
      { name: "description", content: "Manage leads, contact status, notes, and follow-ups in a unified sales pipeline." },
    ],
  }),
  component: CRM,
});

const stages: { key: Business["status"]; label: string }[] = [
  { key: "new", label: "New" },
  { key: "contacted", label: "Contacted" },
  { key: "qualified", label: "Qualified" },
  { key: "proposal", label: "Proposal" },
  { key: "won", label: "Won" },
];

const statusVariant: Record<Business["status"], "default" | "primary" | "success" | "warning" | "muted"> = {
  new: "primary",
  contacted: "default",
  qualified: "warning",
  proposal: "warning",
  won: "success",
  lost: "muted",
};

export default CRM;

function CRM() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<Business>(businesses[1]);

  // distribute over stages
  const groups = stages.map((s) => ({
    ...s,
    items:
      s.key === "new"
        ? businesses.slice(0, 3)
        : s.key === "contacted"
        ? businesses.slice(3, 5)
        : s.key === "qualified"
        ? businesses.slice(5, 6)
        : s.key === "proposal"
        ? businesses.slice(6, 7)
        : businesses.slice(7),
  }));

  return (
    <DashboardLayout
      title={t("crm.title")}
      subtitle={t("crm.subtitle")}
      actions={
        <button className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold bg-gradient-to-r from-primary to-chart-3 text-primary-foreground hover:opacity-90">
          <Plus className="h-4 w-4" /> {t("crm.addLead")}
        </button>
      }
    >
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 lg:gap-6">
        {/* Kanban */}
        <div className="xl:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-4">
            {groups.map((g) => (
              <div key={g.key} className="rounded-2xl glass p-3 min-h-[400px]">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    <h4 className="text-sm font-semibold">{t(`stage.${g.key}`)}</h4>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {g.items.length}
                  </span>
                </div>
                <div className="space-y-2">
                  {g.items.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => setSelected(b)}
                      className={`w-full text-left p-3 rounded-xl bg-white/[0.03] border transition ${
                        selected.id === b.id
                          ? "border-primary/50 bg-primary/5"
                          : "border-border hover:border-primary/30"
                      }`}
                    >
                      <p className="font-medium text-sm truncate">{b.name}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {b.industry} · {b.city}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <Badge variant={statusVariant[b.status]}>
                          score {b.score}
                        </Badge>
                        <span className="text-xs font-semibold tabular-nums">
                          €{(b.revenuePotential / 1000).toFixed(1)}k
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        <aside className="rounded-2xl glass p-5 h-fit xl:sticky xl:top-20">
          <p className="text-xs text-muted-foreground uppercase tracking-wider">{t("crm.activeLead")}</p>
          <h3 className="mt-1 text-lg font-bold">{selected.name}</h3>
          <p className="text-sm text-muted-foreground">
            {selected.industry} · {selected.district}, {selected.city}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="p-3 rounded-xl bg-white/[0.03] border border-border">
              <p className="text-muted-foreground">{t("crm.stage")}</p>
              <p className="mt-1 font-semibold capitalize">{t(`stage.${selected.status}`)}</p>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.03] border border-border">
              <p className="text-muted-foreground">{t("crm.value")}</p>
              <p className="mt-1 font-semibold tabular-nums">
                {fmtMoney(selected.revenuePotential)}
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <button className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-border">
              <Mail className="h-4 w-4 text-primary" /> {t("crm.sendEmail")}
            </button>
            <button className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-border">
              <Phone className="h-4 w-4 text-primary" /> {t("crm.logCall")}
            </button>
            <button className="w-full inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-border">
              <Calendar className="h-4 w-4 text-primary" /> {t("crm.schedule")}
            </button>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
              {t("crm.notes")}
            </p>
            <div className="space-y-2">
              {[
                { who: "You", t: "2d ago", body: "Sent intro email referencing their outdated landing page." },
                { who: "AI", t: "3d ago", body: "Detected new Instagram campaign — adjust pitch to performance ads." },
              ].map((n) => (
                <div key={n.t} className="p-3 rounded-xl bg-white/[0.03] border border-border text-xs">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold">{n.who}</span>
                    <span className="text-muted-foreground">{n.t}</span>
                  </div>
                  <p className="text-muted-foreground leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <input
                placeholder={t("crm.addNote")}
                className="flex-1 min-w-0 h-9 px-3 rounded-lg bg-white/[0.04] border border-border focus:border-primary/50 focus:outline-none text-xs"
              />
              <button className="px-3 rounded-lg bg-primary text-primary-foreground text-xs font-semibold">
                <MessageSquare className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <Link
            to="/business/$id"
            params={{ id: selected.id }}
            className="mt-5 block text-center text-xs text-primary hover:opacity-80"
          >
            Open full business profile →
          </Link>
        </aside>
      </div>
    </DashboardLayout>
  );
}
