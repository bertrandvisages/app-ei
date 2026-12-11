"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { decodeCsv, rowsFromCsv, type ImportRow } from "@/lib/seo/csv";
import { canonical, normalizeKeyword, splitAlternatives } from "@/lib/seo/match";

// Import du tableau de mots-clés : lecture locale du CSV, aperçu, puis envoi.
export function ImportDialog({
  open,
  onOpenChange,
  existing,
  onImported,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  existing: string[]; // mots-clés déjà suivis (forme normalisée)
  onImported: () => void;
}) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const reset = () => {
    setFileName(null);
    setRows([]);
    setParseError(null);
  };

  const onFile = async (file: File | undefined) => {
    reset();
    if (!file) return;
    setFileName(file.name);
    const { rows: parsed, error } = rowsFromCsv(decodeCsv(await file.arrayBuffer()));
    if (error) setParseError(error);
    setRows(parsed);
  };

  const preview = useMemo(() => {
    const known = new Set(existing);
    const keys = rows.map((r) => normalizeKeyword(r.label));
    const unique = new Set(keys);
    const created = [...unique].filter((k) => !known.has(k)).length;
    const composites = rows.filter((r) => splitAlternatives(r.label).length > 1);
    // Mots-clés différents qui visent les mêmes requêtes (mode variantes).
    const groups = new Map<string, Set<string>>();
    for (const r of rows) {
      for (const alt of splitAlternatives(r.label)) {
        const c = canonical(alt);
        if (!groups.has(c)) groups.set(c, new Set());
        groups.get(c)!.add(r.label);
      }
    }
    const overlaps = [...groups.values()].filter((s) => s.size > 1).map((s) => [...s]);
    const themes = new Map<string, number>();
    for (const r of rows) themes.set(r.theme ?? "Sans thème", (themes.get(r.theme ?? "Sans thème") ?? 0) + 1);
    const targets = rows.filter((r) => r.target_url).length;
    const hasTargetColumn = rows.some((r) => "target_url" in r);
    return {
      targets,
      hasTargetColumn,
      unique: unique.size,
      created,
      updated: unique.size - created,
      duplicates: rows.length - unique.size,
      composites,
      overlaps,
      themes: [...themes.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [rows, existing]);

  const onImport = async () => {
    setSending(true);
    try {
      const res = await fetch("/api/seo/keywords/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Erreur ${res.status}`);
      const parts = [`${data.created} ajouté(s)`, `${data.updated} mis à jour`];
      if (!data.googleConfigured) {
        toast.success(`${parts.join(", ")}. Historique chargé dès que Google sera connecté.`);
      } else if (data.failed?.length) {
        toast.warning(`${parts.join(", ")}. ${data.failed.length} historique(s) en échec : ${data.failed[0].error}`);
      } else {
        toast.success(`${parts.join(", ")}, avec 16 mois d'historique`);
      }
      reset();
      onOpenChange(false);
      onImported();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) reset();
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importer un tableau de mots-clés</DialogTitle>
          <DialogDescription>
            Fichier CSV avec au moins une colonne «{" "}Mot-clé{" "}». Colonnes reconnues en plus{" "}: Section,
            Thème, Popularité, Variante de, Attention, Mot-clé de départ, Volume mensuel, CPC, Concurrence, Remarque, Page visée.
            Réimporter met à jour ces colonnes sans toucher à l&apos;historique.
          </DialogDescription>
        </DialogHeader>

        <label className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed p-6 text-center text-sm hover:bg-muted/40">
          <span className="font-medium">{fileName ?? "Choisir un fichier .csv"}</span>
          <span className="text-xs text-muted-foreground">Depuis Excel ou Numbers{" "}: Exporter, format CSV</span>
          <input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
        </label>

        {parseError && <p className="text-sm text-red-700">{parseError}</p>}

        {rows.length > 0 && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-2xl font-semibold tabular-nums">{preview.created}</p>
                <p className="text-xs text-muted-foreground">nouveaux</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-2xl font-semibold tabular-nums">{preview.updated}</p>
                <p className="text-xs text-muted-foreground">déjà suivis, mis à jour</p>
              </div>
              <div className="rounded-lg bg-muted/50 p-3">
                <p className="text-2xl font-semibold tabular-nums">{preview.themes.length}</p>
                <p className="text-xs text-muted-foreground">thèmes</p>
              </div>
            </div>

            {preview.hasTargetColumn && (
              <p className="text-xs text-muted-foreground">
                Colonne «{"\u00a0"}Page visée{"\u00a0"}» détectée{"\u00a0"}: {preview.targets} mot(s)-clé(s) avec une page. Elle remplace les pages
                visées déjà saisies.
              </p>
            )}

            {preview.duplicates > 0 && (
              <p className="text-xs text-muted-foreground">
                {preview.duplicates} ligne(s) en double dans le fichier{" "}: seule la dernière est gardée.
              </p>
            )}

            {preview.composites.length > 0 && (
              <div className="space-y-1">
                <p className="font-medium">Plusieurs formulations suivies ensemble</p>
                <p className="text-xs text-muted-foreground">
                  Chaque partie est cherchée séparément dans Google, puis les chiffres sont additionnés. Modifiable ensuite
                  dans la fiche du mot-clé.
                </p>
                <ul className="divide-y rounded-md border text-xs">
                  {preview.composites.map((r) => (
                    <li key={r.label} className="flex flex-wrap justify-between gap-2 px-3 py-1.5">
                      <span>{r.label}</span>
                      <span className="text-muted-foreground">{splitAlternatives(r.label).join("  +  ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {preview.overlaps.length > 0 && (
              <div className="space-y-1">
                <p className="font-medium">Mots-clés qui visent les mêmes requêtes</p>
                <p className="text-xs text-muted-foreground">
                  Aux accents, tirets et pluriel près, ils auront les mêmes chiffres. Rien de bloquant.
                </p>
                <ul className="divide-y rounded-md border text-xs">
                  {preview.overlaps.map((g) => (
                    <li key={g.join("|")} className="px-3 py-1.5">
                      {g.join("  ≈  ")}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <details className="text-xs">
              <summary className="cursor-pointer text-muted-foreground">Répartition par thème</summary>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
                {preview.themes.map(([t, n]) => (
                  <li key={t} className="flex justify-between">
                    <span>{t}</span>
                    <span className="tabular-nums text-muted-foreground">{n}</span>
                  </li>
                ))}
              </ul>
            </details>
          </div>
        )}

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sending}>
            Annuler
          </Button>
          <Button onClick={onImport} disabled={rows.length === 0 || sending}>
            {sending ? "Import et chargement de l'historique…" : `Importer ${preview.unique} mot(s)-clé(s)`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
