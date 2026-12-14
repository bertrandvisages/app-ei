"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { Delta, LineChart, Sparkline } from "@/components/seo/charts";
import { ImportDialog } from "@/components/seo/import-dialog";
import { BriefDialog } from "@/components/seo/brief-dialog";
import { SetupNotice } from "@/components/seo/setup-notice";
import { useSeoFetch } from "@/components/seo/use-seo-fetch";
import { fmtDateTime, fmtInt, fmtPct, fmtPos, relDelta, samePage, shortPath } from "@/lib/seo/format";
import { SortTh, useSorted, type SortValue } from "@/components/seo/sortable";
import { MATCH_LABELS, splitAlternatives, type MatchType } from "@/lib/seo/match";
import type { Aggregate, DailyRow, SeoKeyword } from "@/lib/seo/keywords";

type KwItem = SeoKeyword & {
  current: Aggregate;
  previous: Aggregate;
  series: { date: string; position: number }[];
};

type ListResponse = {
  config: { configured: boolean; problem: string | null };
  keywords: KwItem[];
};

type SortKey = "keyword" | "volume" | "position" | "clicks" | "impressions" | "ctr" | "page" | "trend";

// Évolution = places gagnées sur la période (positif = progression).
const trendOf = (k: { current: Aggregate; previous: Aggregate }) =>
  k.current.position != null && k.previous.position != null ? k.previous.position - k.current.position : null;

function sortValue(k: KwItem, key: SortKey): SortValue {
  switch (key) {
    case "keyword":
      return labelOf(k).toLowerCase();
    case "volume":
      return k.monthly_volume;
    case "ctr":
      return k.current.ctr;
    case "page":
      return k.top_page ? shortPath(k.top_page) : null;
    case "trend":
      return trendOf(k);
    default:
      return k.current[key];
  }
}

const ALL = "__all__";

const selectClass =
  "h-8 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const labelOf = (k: SeoKeyword) => k.label ?? k.keyword;

async function send(method: string, url: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Erreur ${res.status}`);
  return data;
}

export function KeywordsPanel({ days, onSetup }: { days: number; onSetup?: () => void }) {
  const { data, error, loading, reload } = useSeoFetch<ListResponse>(`/api/seo/keywords?days=${days}`);
  const [keyword, setKeyword] = useState("");
  const [match, setMatch] = useState<MatchType>("variants");
  const [target, setTarget] = useState("");
  const [adding, setAdding] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [theme, setTheme] = useState(ALL);
  const [section, setSection] = useState(ALL);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<KwItem | null>(null);
  const [briefFor, setBriefFor] = useState<KwItem | null>(null);

  const all = useMemo(() => data?.keywords ?? [], [data]);
  const themes = useMemo(() => [...new Set(all.map((k) => k.theme).filter(Boolean) as string[])].sort(), [all]);
  const sections = useMemo(() => [...new Set(all.map((k) => k.section).filter(Boolean) as string[])].sort(), [all]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all.filter(
      (k) =>
        (theme === ALL || k.theme === theme) &&
        (section === ALL || k.section === section) &&
        (!q ||
          k.keyword.includes(q) ||
          (k.notes ?? "").toLowerCase().includes(q) ||
          (k.top_page ?? "").toLowerCase().includes(q) ||
          (k.target_url ?? "").toLowerCase().includes(q))
    );
  }, [all, search, theme, section]);
  const { sorted: rows, sort, toggle } = useSorted<KwItem, SortKey>(
    filtered,
    { key: "volume", asc: false },
    sortValue,
    ["keyword", "position", "page"]
  );

  const lastSync = useMemo(() => {
    const dates = all.map((k) => k.last_synced_at).filter(Boolean) as string[];
    return dates.sort().at(-1) ?? null;
  }, [all]);

  const detail = all.find((k) => k.id === detailId) ?? null;

  const onAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;
    setAdding(true);
    try {
      const res = await send("POST", "/api/seo/keywords", { keyword, match_type: match, target_url: target });
      if (res.syncError) toast.warning(`Mot-clé ajouté, historique non chargé : ${res.syncError}`);
      else toast.success("Mot-clé ajouté avec ses 16 derniers mois");
      setKeyword("");
      setTarget("");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setAdding(false);
    }
  };

  const onSync = async () => {
    setSyncing(true);
    try {
      const res = await send("POST", "/api/seo/sync");
      if (res.failed?.length) toast.warning(`${res.failed.length} mot(s)-clé(s) en échec : ${res.failed[0].error}`);
      else toast.success("Chiffres mis à jour");
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={onAdd} className="flex flex-wrap items-end gap-2 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <label className="flex min-w-56 flex-1 flex-col gap-1 text-xs text-muted-foreground">
          Mot-clé à suivre (plusieurs formulations{" "}: séparez par /)
          <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="ex. FCPI définition / FCPI def" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Correspondance
          <select className={selectClass} value={match} onChange={(e) => setMatch(e.target.value as MatchType)}>
            {(Object.keys(MATCH_LABELS) as MatchType[]).map((m) => (
              <option key={m} value={m}>
                {MATCH_LABELS[m]}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs text-muted-foreground">
          Page visée (facultatif)
          <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="/comprendre-le-non-cote" />
        </label>
        <Button type="submit" disabled={adding || !keyword.trim()}>
          {adding ? "Ajout…" : "Ajouter"}
        </Button>
        <Button type="button" variant="outline" onClick={() => setImportOpen(true)}>
          Importer un tableau (CSV)
        </Button>
      </form>

      {error && <p className="text-sm text-red-700">{error}</p>}
      {data && !data.config.configured && (
        <SetupNotice problem={data.config.problem} onSetup={onSetup} />
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Input
          className="w-56"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un mot-clé"
          aria-label="Rechercher un mot-clé"
        />
        {themes.length > 0 && (
          <select className={selectClass} value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Thème">
            <option value={ALL}>Tous les thèmes</option>
            {themes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        )}
        {sections.length > 1 && (
          <select className={selectClass} value={section} onChange={(e) => setSection(e.target.value)} aria-label="Section">
            <option value={ALL}>Toutes les sections</option>
            {sections.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
        <span className="text-xs text-muted-foreground">
          {rows.length} mot{rows.length > 1 ? "s" : ""}-clé{rows.length > 1 ? "s" : ""}
          {rows.length !== all.length && ` sur ${all.length}`}
        </span>
        <span className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
          Mise à jour{" "}: {fmtDateTime(lastSync)}
          <Button variant="outline" size="sm" onClick={onSync} disabled={syncing || !data?.config.configured}>
            {syncing ? "Mise à jour…" : "Mettre à jour"}
          </Button>
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              <SortTh k="keyword" label="Mot-clé" align="left" sort={sort} onSort={toggle} />
              <SortTh k="volume" label="Volume/mois" sort={sort} onSort={toggle} />
              <SortTh k="position" label="Position" sort={sort} onSort={toggle} />
              <SortTh k="clicks" label="Clics" sort={sort} onSort={toggle} />
              <SortTh k="impressions" label="Impressions" sort={sort} onSort={toggle} />
              <SortTh k="ctr" label="Taux de clic" sort={sort} onSort={toggle} />
              <SortTh k="page" label="Page qui se positionne (90 j)" align="left" sort={sort} onSort={toggle} />
              <SortTh k="trend" label="Évolution" align="left" sort={sort} onSort={toggle} />
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-muted-foreground">
                  Chargement…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-3 py-8 text-center text-muted-foreground">
                  {all.length === 0
                    ? "Aucun mot-clé suivi. Ajoutez-en un, importez votre tableau, ou passez par l'onglet Search Console."
                    : "Aucun mot-clé ne correspond aux filtres."}
                </td>
              </tr>
            ) : (
              rows.map((k) => (
                <tr key={k.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2">
                    <button type="button" className="text-left font-medium hover:underline" onClick={() => setDetailId(k.id)}>
                      {labelOf(k)}
                    </button>
                    <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                      {k.theme && <span>{k.theme}</span>}
                      {k.section && k.section !== "Liste initiale" && <span className="text-[#E35205]">{k.section}</span>}
                      {k.caution && <span title={k.caution}>⚠ consigne</span>}
                      {k.target_url && <span>vise {k.target_url}</span>}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground">{fmtInt(k.monthly_volume)}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="tabular-nums">{fmtPos(k.current.position)}</div>
                    <Delta
                      value={k.current.position != null && k.previous.position != null ? k.current.position - k.previous.position : null}
                      kind="places"
                      betterWhenLower
                    />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="tabular-nums">{fmtInt(k.current.clicks)}</div>
                    <Delta value={relDelta(k.current.clicks, k.previous.clicks)} kind="percent" />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <div className="tabular-nums">{fmtInt(k.current.impressions)}</div>
                    <Delta value={relDelta(k.current.impressions, k.previous.impressions)} kind="percent" />
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{fmtPct(k.current.ctr)}</td>
                  <td className="max-w-[260px] px-3 py-2">
                    <RankingPage kw={k} />
                  </td>
                  <td className="px-3 py-2">
                    <Sparkline values={k.series.map((s) => s.position)} />
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    <Button variant="ghost" size="sm" onClick={() => setBriefFor(k)} title="Rédiger un dossier pour ce mot-clé">
                      Rédiger
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDetailId(k.id)}>
                      Détail
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-700" onClick={() => setToDelete(k)}>
                      Retirer
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {detail && (
        <KeywordDialog
          key={detail.id}
          kw={detail}
          onClose={() => setDetailId(null)}
          onSaved={() => {
            setDetailId(null);
            reload();
          }}
        />
      )}

      {briefFor && <BriefDialog keywordId={briefFor.id} label={labelOf(briefFor)} onClose={() => setBriefFor(null)} />}

      <ImportDialog open={importOpen} onOpenChange={setImportOpen} existing={all.map((k) => k.keyword)} onImported={reload} />

      <DeleteConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        itemLabel={`le suivi de « ${toDelete ? labelOf(toDelete) : ""} »`}
        description="Son historique de positions sera effacé. Le site n'est pas concerné."
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await send("DELETE", `/api/seo/keywords?id=${toDelete.id}`);
            toast.success("Mot-clé retiré");
            reload();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erreur");
          }
        }}
      />
    </div>
  );
}

// Page que Google affiche sur ce mot-clé, comparée à la page visée.
function RankingPage({ kw }: { kw: KwItem }) {
  if (!kw.top_page) {
    return (
      <span className="text-xs text-muted-foreground">
        {kw.last_synced_at ? "aucune page" : "à synchroniser"}
        {kw.target_url && <span className="block text-amber-800">visée{"\u00a0"}: {kw.target_url}, pas encore positionnée</span>}
      </span>
    );
  }
  const mismatch = kw.target_url && !samePage(kw.target_url, kw.top_page);
  return (
    <div className="min-w-0 text-xs">
      <a href={kw.top_page} target="_blank" rel="noreferrer" className="block truncate text-sm hover:underline" title={kw.top_page}>
        {shortPath(kw.top_page)}
      </a>
      <span className="text-muted-foreground tabular-nums">
        {fmtInt(kw.top_page_clicks)} clic{(kw.top_page_clicks ?? 0) > 1 ? "s" : ""} · position {fmtPos(kw.top_page_position)}
        {(kw.ranking_pages ?? 0) > 1 && ` · ${kw.ranking_pages} pages en concurrence`}
      </span>
      {mismatch && (
        <span className="block text-amber-800" title={`Page visée : ${kw.target_url}`}>
          ⚠ ≠ page visée {kw.target_url}
        </span>
      )}
    </div>
  );
}

const HISTORY_RANGES = [
  { value: "90", label: "3 mois" },
  { value: "365", label: "12 mois" },
  { value: "all", label: "Tout" },
] as const;

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  if (value == null || value === "") return null;
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function KeywordDialog({ kw, onClose, onSaved }: { kw: KwItem; onClose: () => void; onSaved: () => void }) {
  const [range, setRange] = useState<string>("90");
  const history = useSeoFetch<{ rows: DailyRow[] }>(`/api/seo/keywords?history=${kw.id}&days=${range}`);
  const pages = useSeoFetch<{ pages?: { page: string; clicks: number; impressions: number; position: number }[] }>(
    `/api/seo/gsc?days=28&keyword=${encodeURIComponent(kw.keyword)}&match=${kw.match_type}`
  );
  const [formulations, setFormulations] = useState(labelOf(kw));
  const [match, setMatch] = useState<MatchType>(kw.match_type);
  const [target, setTarget] = useState(kw.target_url ?? "");
  const [notes, setNotes] = useState(kw.notes ?? "");
  const [saving, setSaving] = useState(false);

  const rows = history.data?.rows ?? [];
  const queryChanged = formulations.trim() !== labelOf(kw) || match !== kw.match_type;
  const dirty = queryChanged || target !== (kw.target_url ?? "") || notes !== (kw.notes ?? "");
  const alts = splitAlternatives(formulations);

  const onSave = async () => {
    setSaving(true);
    try {
      const res = await send("PUT", "/api/seo/keywords", {
        id: kw.id,
        ...(queryChanged ? { keyword: formulations, match_type: match } : {}),
        target_url: target,
        notes,
      });
      if (res.syncError) toast.warning(`Enregistré, historique non rechargé : ${res.syncError}`);
      else toast.success(queryChanged ? "Enregistré, historique rechargé" : "Enregistré");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const fmtEuro = (n: number | null) =>
    n == null ? null : new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{labelOf(kw)}</DialogTitle>
          <DialogDescription>
            {[kw.theme, kw.section, MATCH_LABELS[kw.match_type]].filter(Boolean).join(" · ")}
          </DialogDescription>
        </DialogHeader>

        {kw.caution && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
            <span className="font-medium">Attention{" "}:</span> {kw.caution}
          </div>
        )}

        <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          <Info label="Volume mensuel" value={kw.monthly_volume != null ? fmtInt(kw.monthly_volume) : null} />
          <Info label="Popularité" value={kw.popularity} />
          <Info label="CPC Ads" value={fmtEuro(kw.cpc)} />
          <Info label="Concurrence Ads" value={kw.competition != null ? fmtPct(kw.competition) : null} />
          <div className="col-span-2">
            <Info label="À utiliser en variante de" value={kw.variant_of} />
          </div>
          <div className="col-span-2">
            <Info label="Mot-clé de départ" value={kw.seed_keyword} />
          </div>
          <div className="col-span-2 sm:col-span-4">
            <Info label="Remarque" value={kw.remark} />
          </div>
        </dl>

        <div className="flex gap-1">
          {HISTORY_RANGES.map((r) => (
            <Button key={r.value} size="sm" variant={range === r.value ? "default" : "outline"} onClick={() => setRange(r.value)}>
              {r.label}
            </Button>
          ))}
        </div>

        {history.loading && !history.data ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Chargement…</p>
        ) : (
          <div className="space-y-6">
            <LineChart
              title="Position moyenne (1 = premier résultat Google)"
              data={rows.map((r) => ({ date: r.date, value: r.position }))}
              format={(v) => `Position ${fmtPos(v)}`}
              axisFormat={(v) => fmtInt(v)}
              invert
            />
            <LineChart
              title="Clics par jour"
              data={rows.map((r) => ({ date: r.date, value: r.clicks }))}
              format={(v) => `${fmtInt(v)} clic${v > 1 ? "s" : ""}`}
              axisFormat={(v) => fmtInt(v)}
            />
          </div>
        )}

        <div className="space-y-2">
          <p className="text-sm font-medium">Pages qui ressortent sur ce mot-clé (28 derniers jours)</p>
          {pages.error ? (
            <p className="text-xs text-red-700">{pages.error}</p>
          ) : !pages.data?.pages?.length ? (
            <p className="text-xs text-muted-foreground">{pages.loading ? "Chargement…" : "Aucune page sur cette période."}</p>
          ) : (
            <ul className="divide-y rounded-md border text-sm">
              {pages.data.pages.map((p) => (
                <li key={p.page} className="flex items-center justify-between gap-3 px-3 py-1.5">
                  <a href={p.page} target="_blank" rel="noreferrer" className="truncate hover:underline">
                    {shortPath(p.page)}
                  </a>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                    position {fmtPos(p.position)} · {fmtInt(p.clicks)} clics
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-muted-foreground sm:col-span-2">
            Formulations suivies (séparées par /)
            <Input value={formulations} onChange={(e) => setFormulations(e.target.value)} />
            {alts.length > 1 && <span>Cherché séparément puis additionné{" "}: {alts.join("  +  ")}</span>}
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Correspondance
            <select className={selectClass} value={match} onChange={(e) => setMatch(e.target.value as MatchType)}>
              {(Object.keys(MATCH_LABELS) as MatchType[]).map((m) => (
                <option key={m} value={m}>
                  {MATCH_LABELS[m]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Page visée
            <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="/comprendre-le-non-cote" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground sm:col-span-2">
            Notes
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ex. article prévu en janvier" />
          </label>
          {queryChanged && (
            <p className="text-xs text-amber-800 sm:col-span-2">
              Formulation ou correspondance modifiée{" "}: l&apos;historique sera rechargé depuis Search Console (16 mois).
            </p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
          <Button onClick={onSave} disabled={!dirty || saving || !formulations.trim()}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
