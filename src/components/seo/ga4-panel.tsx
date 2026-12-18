"use client";

import { BarList, Delta, LineChart, StatTile } from "@/components/seo/charts";
import { useSeoFetch } from "@/components/seo/use-seo-fetch";
import { SetupNotice } from "@/components/seo/setup-notice";
import { SortTh, useSorted } from "@/components/seo/sortable";

type GKey = "path" | "views" | "users";
type PageRow = { path: string; views: number; users: number };
import { fmtCompact, fmtDuration, fmtInt, fmtPct, relDelta } from "@/lib/seo/format";

type Totals = {
  activeUsers: number;
  sessions: number;
  screenPageViews: number;
  averageSessionDuration: number;
  engagementRate: number;
};

type Ga4Response = {
  configured: boolean;
  problem?: string | null;
  propertyName?: string | null;
  current: Totals;
  previous: Totals;
  daily: { date: string; activeUsers: number; sessions: number; screenPageViews: number }[];
  pages: { path: string; views: number; users: number }[];
  channels: { channel: string; sessions: number }[];
  campaigns?: { campaign: string; source: string; medium: string; sessions: number; users: number }[];
};

// Noms des canaux GA4 (renvoyés en anglais par l'API).
const CHANNELS: Record<string, string> = {
  "Organic Search": "Recherche naturelle",
  Direct: "Accès direct",
  Referral: "Sites référents",
  "Organic Social": "Réseaux sociaux",
  "Paid Search": "Recherche payante",
  "Paid Social": "Réseaux sociaux payants",
  Email: "E-mail",
  Display: "Display",
  "Organic Video": "Vidéo",
  "Cross-network": "Multiréseau",
  Unassigned: "Non attribué",
};

export function Ga4Panel({ days, onSetup }: { days: number; onSetup?: () => void }) {
  const { data, error, loading } = useSeoFetch<Ga4Response>(`/api/seo/ga4?days=${days}`);
  const pages = useSorted<PageRow, GKey>(data?.pages ?? [], { key: "views", asc: false }, (r, k) => r[k], ["path"]);

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (loading || !data) return <p className="py-12 text-center text-sm text-muted-foreground">Chargement de Google Analytics…</p>;
  if (!data.configured) return <SetupNotice problem={data.problem ?? null} onSetup={onSetup} />;

  const { current: c, previous: p } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatTile
          label="Visiteurs"
          value={fmtInt(c.activeUsers)}
          delta={<Delta value={relDelta(c.activeUsers, p.activeUsers)} kind="percent" />}
        />
        <StatTile label="Visites" value={fmtInt(c.sessions)} delta={<Delta value={relDelta(c.sessions, p.sessions)} kind="percent" />} />
        <StatTile
          label="Pages vues"
          value={fmtInt(c.screenPageViews)}
          delta={<Delta value={relDelta(c.screenPageViews, p.screenPageViews)} kind="percent" />}
        />
        <StatTile
          label="Durée moyenne d'une visite"
          value={fmtDuration(c.averageSessionDuration)}
          delta={<Delta value={relDelta(c.averageSessionDuration, p.averageSessionDuration)} kind="percent" />}
        />
        <StatTile
          label="Taux d'engagement"
          value={fmtPct(c.engagementRate)}
          delta={<Delta value={relDelta(c.engagementRate, p.engagementRate)} kind="percent" />}
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Propriété{"\u00a0"}: {data.propertyName ?? "GA4"}. GA4 ne compte que les visiteurs qui ont accepté les cookies de mesure.
      </p>

      <div className="grid gap-6 rounded-xl bg-card p-4 ring-1 ring-foreground/10 lg:grid-cols-2">
        <LineChart
          title="Visiteurs par jour"
          data={data.daily.map((d) => ({ date: d.date, value: d.activeUsers }))}
          format={(v) => `${fmtInt(v)} visiteur${v > 1 ? "s" : ""}`}
          axisFormat={fmtCompact}
        />
        <LineChart
          title="Pages vues par jour"
          data={data.daily.map((d) => ({ date: d.date, value: d.screenPageViews }))}
          format={(v) => `${fmtInt(v)} page${v > 1 ? "s" : ""} vue${v > 1 ? "s" : ""}`}
          axisFormat={fmtCompact}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <h3 className="border-b px-4 py-3 text-sm font-medium">Pages les plus vues</h3>
          <div className="max-h-[520px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
                <tr className="border-b">
                  <SortTh k="path" label="Page" align="left" sort={pages.sort} onSort={pages.toggle} />
                  <SortTh k="views" label="Vues" sort={pages.sort} onSort={pages.toggle} />
                  <SortTh k="users" label="Visiteurs" sort={pages.sort} onSort={pages.toggle} />
                </tr>
              </thead>
              <tbody>
                {pages.sorted.map((pg) => (
                  <tr key={pg.path} className="border-b last:border-0">
                    <td className="max-w-[360px] truncate px-3 py-1.5" title={pg.path}>
                      {pg.path}
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(pg.views)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(pg.users)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
          <h3 className="mb-4 text-sm font-medium">D&apos;où viennent les visites</h3>
          <BarList
            items={data.channels.map((ch) => ({ label: CHANNELS[ch.channel] ?? ch.channel, value: ch.sessions }))}
            format={(v) => `${fmtInt(v)} visite${v > 1 ? "s" : ""}`}
          />
        </section>
      </div>

      <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
        <div className="border-b px-4 py-3">
          <h3 className="text-sm font-medium">Campagnes (liens UTM)</h3>
          <p className="text-xs text-muted-foreground">
            Visites arrivées par un lien du générateur UTM. Délai d&apos;affichage{"\u00a0"}: jusqu&apos;à 24{"\u00a0"}h.
          </p>
        </div>
        {(data.campaigns ?? []).length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted-foreground">Aucune visite par lien UTM sur la période.</p>
        ) : (
          <div className="max-h-[420px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
                <tr className="border-b">
                  <th className="px-3 py-2 text-left font-medium">Campagne</th>
                  <th className="px-3 py-2 text-left font-medium">Source</th>
                  <th className="px-3 py-2 text-left font-medium">Support</th>
                  <th className="px-3 py-2 text-right font-medium">Visites</th>
                  <th className="px-3 py-2 text-right font-medium">Visiteurs</th>
                </tr>
              </thead>
              <tbody>
                {(data.campaigns ?? []).map((cp) => (
                  <tr key={`${cp.campaign}|${cp.source}|${cp.medium}`} className="border-b last:border-0">
                    <td className="max-w-[280px] truncate px-3 py-1.5" title={cp.campaign}>
                      {cp.campaign}
                    </td>
                    <td className="px-3 py-1.5">{cp.source}</td>
                    <td className="px-3 py-1.5">{cp.medium}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(cp.sessions)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(cp.users)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
