"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { Delta, LineChart, Sparkline } from "@/components/seo/charts";
import { useSeoFetch } from "@/components/seo/use-seo-fetch";
import { SetupNotice } from "@/components/seo/setup-notice";
import { fmtDateTime, fmtInt, fmtPct, fmtPos, relDelta, shortPath } from "@/lib/seo/format";
import type { Aggregate, DailyRow, MatchType, SeoKeyword } from "@/lib/seo/keywords";

type KwItem = SeoKeyword & {
  current: Aggregate;
  previous: Aggregate;
  series: { date: string; position: number }[];
};

type ListResponse = {
  config: { configured: boolean; missing: string[]; serviceAccountEmail: string | null };
  keywords: KwItem[];
};

type SortKey = "keyword" | "position" | "clicks" | "impressions" | "ctr";

const selectClass =
  "h-8 rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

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

export function KeywordsPanel({ days }: { days: number }) {
  const { data, error, loading, reload } = useSeoFetch<ListResponse>(`/api/seo/keywords?days=${days}`);
  const [keyword, setKeyword] = useState("");
  const [match, setMatch] = useState<MatchType>("exact");
  const [target, setTarget] = useState("");
  const [adding, setAdding] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: "clicks", asc: false });
  const [detail, setDetail] = useState<KwItem | null>(null);
  const [toDelete, setToDelete] = useState<KwItem | null>(null);

  const rows = useMemo(() => {
    const list = [...(data?.keywords ?? [])];
    const val = (k: KwItem): number | string | null =>
      sort.key === "keyword" ? k.keyword : sort.key === "ctr" ? k.current.ctr : k.current[sort.key];
    list.sort((a, b) => {
      const va = val(a);
      const vb = val(b);
      if (va == null && vb == null) return 0;
      if (va == null) return 1; // sans données : toujours en bas
      if (vb == null) return -1;
      const cmp = typeof va === "string" ? va.localeCompare(String(vb), "fr") : va - (vb as number);
      return sort.asc ? cmp : -cmp;
    });
    return list;
  }, [data, sort]);

  const lastSync = useMemo(() => {
    const dates = (data?.keywords ?? []).map((k) => k.last_synced_at).filter(Boolean) as string[];
    return dates.sort().at(-1) ?? null;
  }, [data]);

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

  const header = (key: SortKey, label: string, align: "left" | "right" = "right") => (
    <th className={`px-3 py-2 font-medium ${align === "right" ? "text-right" : "text-left"}`}>
      <button
        type="button"
        className="inline-flex items-center gap-1 hover:text-foreground"
        onClick={() => setSort((s) => ({ key, asc: s.key === key ? !s.asc : key === "keyword" || key === "position" }))}
      >
        {label}
        {sort.key === key && <span aria-hidden="true">{sort.asc ? "↑" : "↓"}</span>}
      </button>
    </th>
  );

  return (
    <div className="space-y-4">
      <form onSubmit={onAdd} className="flex flex-wrap items-end gap-2 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
        <label className="flex min-w-56 flex-1 flex-col gap-1 text-xs text-muted-foreground">
          Mot-clé à suivre
          <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="ex. investir dans le non coté" />
        </label>
        <label className="flex flex-col gap-1 text-xs text-muted-foreground">
          Correspondance
          <select className={selectClass} value={match} onChange={(e) => setMatch(e.target.value as MatchType)}>
            <option value="exact">Requête exacte</option>
            <option value="contains">Requêtes qui contiennent</option>
          </select>
        </label>
        <label className="flex min-w-48 flex-1 flex-col gap-1 text-xs text-muted-foreground">
          Page visée (facultatif)
          <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="/comprendre-le-non-cote" />
        </label>
        <Button type="submit" disabled={adding || !keyword.trim()}>
          {adding ? "Ajout…" : "Ajouter"}
        </Button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Chiffres Search Console, mis à jour chaque jour. Dernière mise à jour{" "}: {fmtDateTime(lastSync)}
        </span>
        <Button variant="outline" size="sm" onClick={onSync} disabled={syncing || !data?.config.configured}>
          {syncing ? "Mise à jour…" : "Mettre à jour maintenant"}
        </Button>
      </div>

      {error && <p className="text-sm text-red-700">{error}</p>}
      {data && !data.config.configured && (
        <SetupNotice missing={data.config.missing} serviceAccountEmail={data.config.serviceAccountEmail} />
      )}

      <div className="overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full text-sm">
          <thead className="border-b text-xs text-muted-foreground">
            <tr>
              {header("keyword", "Mot-clé", "left")}
              {header("position", "Position")}
              {header("clicks", "Clics")}
              {header("impressions", "Impressions")}
              {header("ctr", "Taux de clic")}
              <th className="px-3 py-2 text-left font-medium">Évolution</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                  Chargement…
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground">
                  Aucun mot-clé suivi. Ajoutez-en un ci-dessus, ou depuis l&apos;onglet Search Console.
                </td>
              </tr>
            ) : (
              rows.map((k) => (
                <tr key={k.id} className="border-b last:border-0 hover:bg-muted/40">
                  <td className="px-3 py-2">
                    <button type="button" className="text-left font-medium hover:underline" onClick={() => setDetail(k)}>
                      {k.keyword}
                    </button>
                    <div className="flex flex-wrap gap-x-2 text-xs text-muted-foreground">
                      {k.match_type === "contains" && <span>requêtes qui contiennent</span>}
                      {k.target_url && <span>vise {k.target_url}</span>}
                    </div>
                  </td>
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
                  <td className="px-3 py-2">
                    <Sparkline values={k.series.map((s) => s.position)} />
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    <Button variant="ghost" size="sm" onClick={() => setDetail(k)}>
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
          kw={detail}
          onClose={() => setDetail(null)}
          onSaved={() => {
            setDetail(null);
            reload();
          }}
        />
      )}

      <DeleteConfirmDialog
        open={toDelete !== null}
        onOpenChange={(o) => !o && setToDelete(null)}
        itemLabel={`le suivi de « ${toDelete?.keyword ?? ""} »`}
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

const HISTORY_RANGES = [
  { value: "90", label: "3 mois" },
  { value: "365", label: "12 mois" },
  { value: "all", label: "Tout" },
] as const;

function KeywordDialog({ kw, onClose, onSaved }: { kw: KwItem; onClose: () => void; onSaved: () => void }) {
  const [range, setRange] = useState<string>("90");
  const history = useSeoFetch<{ rows: DailyRow[] }>(`/api/seo/keywords?history=${kw.id}&days=${range}`);
  const pages = useSeoFetch<{ pages?: { page: string; clicks: number; impressions: number; position: number }[] }>(
    `/api/seo/gsc?days=28&keyword=${encodeURIComponent(kw.keyword)}&match=${kw.match_type}`
  );
  const [target, setTarget] = useState(kw.target_url ?? "");
  const [notes, setNotes] = useState(kw.notes ?? "");
  const [saving, setSaving] = useState(false);

  const rows = history.data?.rows ?? [];
  const dirty = target !== (kw.target_url ?? "") || notes !== (kw.notes ?? "");

  const onSave = async () => {
    setSaving(true);
    try {
      await send("PUT", "/api/seo/keywords", { id: kw.id, target_url: target, notes });
      toast.success("Enregistré");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{kw.keyword}</DialogTitle>
          <DialogDescription>
            {kw.match_type === "contains" ? "Toutes les requêtes qui contiennent ce mot-clé" : "Requête exacte"}
          </DialogDescription>
        </DialogHeader>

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
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Page visée
            <Input value={target} onChange={(e) => setTarget(e.target.value)} placeholder="/comprendre-le-non-cote" />
          </label>
          <label className="flex flex-col gap-1 text-xs text-muted-foreground">
            Notes
            <Input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="ex. article prévu en janvier" />
          </label>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Fermer
          </Button>
          <Button onClick={onSave} disabled={!dirty || saving}>
            {saving ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
