"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Delta, LineChart, StatTile } from "@/components/seo/charts";
import { useSeoFetch } from "@/components/seo/use-seo-fetch";
import { SetupNotice } from "@/components/seo/setup-notice";
import { fmtCompact, fmtInt, fmtPct, fmtPos, relDelta, shortPath } from "@/lib/seo/format";
import { canonical, splitAlternatives } from "@/lib/seo/match";
import { SortTh, useSorted } from "@/components/seo/sortable";

type QKey = "query" | "clicks" | "impressions" | "ctr" | "position";
type PKey = "page" | "clicks" | "impressions" | "ctr" | "position";

type Totals = { clicks: number; impressions: number; ctr: number | null; position: number | null };
type Row = { clicks: number; impressions: number; ctr: number; position: number };

type GscResponse = {
  configured: boolean;
  problem?: string | null;
  siteUrl?: string;
  current: Totals;
  previous: Totals;
  daily: { date: string; clicks: number; impressions: number; position: number }[];
  queries: (Row & { query: string })[];
  pages: (Row & { page: string })[];
};

export function GscPanel({ days, onSetup }: { days: number; onSetup?: () => void }) {
  const { data, error, loading } = useSeoFetch<GscResponse>(`/api/seo/gsc?days=${days}`);
  const tracked = useSeoFetch<{ keywords: { keyword: string; match_type: string }[] }>("/api/seo/keywords?names=1");
  const [added, setAdded] = useState<Set<string>>(new Set());
  const queries = useSorted<Row & { query: string }, QKey>(
    data?.queries ?? [],
    { key: "clicks", asc: false },
    (r, k) => (k === "query" ? r.query : r[k]),
    ["query", "position"]
  );
  const pages = useSorted<Row & { page: string }, PKey>(
    data?.pages ?? [],
    { key: "clicks", asc: false },
    (r, k) => (k === "page" ? shortPath(r.page) : r[k]),
    ["page", "position"]
  );

  // Forme canonique : « capital risque » est reconnu comme suivi si
  // « capital-risque » l'est (mode variantes, accents/tirets/pluriel).
  const trackedSet = useMemo(() => {
    const s = new Set([...added].map(canonical));
    for (const k of tracked.data?.keywords ?? []) for (const alt of splitAlternatives(k.keyword)) s.add(canonical(alt));
    return s;
  }, [tracked.data, added]);

  const follow = async (query: string) => {
    try {
      const res = await fetch("/api/seo/keywords", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: query, match_type: "variants" }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error ?? `Erreur ${res.status}`);
      setAdded((s) => new Set(s).add(query));
      toast.success(`« ${query} » ajouté aux mots-clés suivis`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    }
  };

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (loading || !data) return <p className="py-12 text-center text-sm text-muted-foreground">Chargement de Search Console…</p>;
  if (!data.configured) return <SetupNotice problem={data.problem ?? null} onSetup={onSetup} />;

  const { current: c, previous: p } = data;

  return (
    <div className="space-y-6">
      <p className="text-xs text-muted-foreground">Propriété{"\u00a0"}: {data.siteUrl}</p>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Clics" value={fmtInt(c.clicks)} delta={<Delta value={relDelta(c.clicks, p.clicks)} kind="percent" />} />
        <StatTile
          label="Impressions"
          value={fmtInt(c.impressions)}
          delta={<Delta value={relDelta(c.impressions, p.impressions)} kind="percent" />}
        />
        <StatTile label="Taux de clic" value={fmtPct(c.ctr)} delta={<Delta value={relDelta(c.ctr, p.ctr)} kind="percent" />} />
        <StatTile
          label="Position moyenne"
          value={fmtPos(c.position)}
          delta={
            <Delta
              value={c.position != null && p.position != null ? c.position - p.position : null}
              kind="places"
              betterWhenLower
            />
          }
        />
      </div>

      <div className="grid gap-6 rounded-xl bg-card p-4 ring-1 ring-foreground/10 lg:grid-cols-2">
        <LineChart
          title="Clics par jour"
          data={data.daily.map((d) => ({ date: d.date, value: d.clicks }))}
          format={(v) => `${fmtInt(v)} clic${v > 1 ? "s" : ""}`}
          axisFormat={fmtCompact}
        />
        <LineChart
          title="Impressions par jour"
          data={data.daily.map((d) => ({ date: d.date, value: d.impressions }))}
          format={(v) => `${fmtInt(v)} impression${v > 1 ? "s" : ""}`}
          axisFormat={fmtCompact}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <h3 className="border-b px-4 py-3 text-sm font-medium">Requêtes Google</h3>
          <div className="max-h-[560px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
                <tr className="border-b">
                  <SortTh k="query" label="Requête" align="left" sort={queries.sort} onSort={queries.toggle} />
                  <SortTh k="clicks" label="Clics" sort={queries.sort} onSort={queries.toggle} />
                  <SortTh k="impressions" label="Impr." sort={queries.sort} onSort={queries.toggle} />
                  <SortTh k="ctr" label="CTR" sort={queries.sort} onSort={queries.toggle} />
                  <SortTh k="position" label="Position" sort={queries.sort} onSort={queries.toggle} />
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody>
                {data.queries.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-muted-foreground">
                      Aucune requête sur cette période
                    </td>
                  </tr>
                )}
                {queries.sorted.map((q) => (
                  <tr key={q.query} className="border-b last:border-0">
                    <td className="px-3 py-1.5">{q.query}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(q.clicks)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(q.impressions)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtPct(q.ctr)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtPos(q.position)}</td>
                    <td className="px-3 py-1.5 text-right">
                      {trackedSet.has(canonical(q.query)) ? (
                        <span className="text-xs text-muted-foreground">suivi</span>
                      ) : (
                        <Button variant="ghost" size="sm" onClick={() => follow(q.query)}>
                          Suivre
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <h3 className="border-b px-4 py-3 text-sm font-medium">Pages</h3>
          <div className="max-h-[560px] overflow-auto">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-card text-xs text-muted-foreground">
                <tr className="border-b">
                  <SortTh k="page" label="Page" align="left" sort={pages.sort} onSort={pages.toggle} />
                  <SortTh k="clicks" label="Clics" sort={pages.sort} onSort={pages.toggle} />
                  <SortTh k="impressions" label="Impr." sort={pages.sort} onSort={pages.toggle} />
                  <SortTh k="ctr" label="CTR" sort={pages.sort} onSort={pages.toggle} />
                  <SortTh k="position" label="Position" sort={pages.sort} onSort={pages.toggle} />
                </tr>
              </thead>
              <tbody>
                {pages.sorted.map((pg) => (
                  <tr key={pg.page} className="border-b last:border-0">
                    <td className="max-w-[280px] truncate px-3 py-1.5">
                      <a href={pg.page} target="_blank" rel="noreferrer" className="hover:underline" title={pg.page}>
                        {shortPath(pg.page)}
                      </a>
                    </td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(pg.clicks)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtInt(pg.impressions)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtPct(pg.ctr)}</td>
                    <td className="px-3 py-1.5 text-right tabular-nums">{fmtPos(pg.position)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
