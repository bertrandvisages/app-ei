"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fmtDateTime, fmtInt } from "@/lib/seo/format";
import { DOSSIER_PREFILL_KEY } from "@/lib/seo/brief-html";
import type { Brief } from "@/lib/seo/brief";
import type { DraftRow } from "@/lib/seo/draft";

const NB = " ";
const RUNNING = ["queued", "guide", "writing", "scoring", "optimizing"];
const TARGET = 75;
const MAX = 100;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function DraftPanel({ keywordId, brief }: { keywordId: string; brief: Brief }) {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftRow | null>(null);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [preview, setPreview] = useState(false);

  const running = !!draft && RUNNING.includes(draft.status);

  const load = useCallback(async () => {
    const res = await fetch(`/api/seo/draft?keyword=${keywordId}`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.error ?? `Erreur ${res.status}`);
      return;
    }
    setError(null);
    setDraft(data.draft);
    setConfigured(data.available !== false);
  }, [keywordId]);

  useEffect(() => {
    // Chargement initial, puis suivi toutes les 5 s tant que la rédaction tourne.
    const first = setTimeout(load, 0);
    return () => clearTimeout(first);
  }, [load]);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [running, load]);

  const start = async () => {
    setStarting(true);
    setError(null);
    try {
      const res = await fetch("/api/seo/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keywordId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Erreur ${res.status}`);
      setDraft(data.draft);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setStarting(false);
    }
  };

  const toDossier = () => {
    if (!draft?.content) return;
    const checks = draft.verify?.length
      ? `<p><em>À vérifier avant publication (puis supprimer ce paragraphe)${NB}: ${draft.verify.map(esc).join(" ; ")}</em></p>`
      : "";
    try {
      sessionStorage.setItem(
        DOSSIER_PREFILL_KEY,
        JSON.stringify({
          title: draft.title ?? brief.title,
          content: checks + draft.content,
          seo_title: brief.seo_title,
          seo_description: brief.meta_description,
          excerpt: brief.excerpt,
        })
      );
    } catch {
      toast.error("Impossible de préparer le dossier");
      return;
    }
    router.push("/dashboard/dossiers");
  };

  const cov = draft?.coverage;
  const score = draft?.score;

  return (
    <section className="space-y-3 rounded-lg border bg-muted/30 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Brouillon rédigé</p>
          <p className="text-xs text-muted-foreground">
            Un premier jet complet, optimisé pour ce mot-clé, à relire avant publication. Comptez 3 à 10{NB}minutes{NB};
            vous pouvez fermer cette fenêtre et revenir plus tard.
          </p>
        </div>
        <Button onClick={start} disabled={starting || running || !configured} variant={draft?.status === "done" ? "outline" : "default"}>
          {running ? "Rédaction en cours…" : draft?.status === "done" ? "Rédiger un nouveau brouillon" : "Rédiger le brouillon"}
        </Button>
      </div>

      {!configured && (
        <p className="text-xs text-amber-800">
          Rédaction automatique indisponible pour le moment (configuration du serveur incomplète).
        </p>
      )}
      {error && <p className="text-xs text-red-700">{error}</p>}

      {running && (
        <p className="flex items-center gap-2 text-sm">
          <span className="inline-block size-2 animate-pulse rounded-full bg-[#E35205]" aria-hidden="true" />
          {draft?.step ?? "En cours…"}
        </p>
      )}

      {draft?.status === "error" && <p className="text-sm text-red-700">Échec{NB}: {draft.error}</p>}

      {draft?.status === "done" && draft.content && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-md border bg-background px-2 py-1.5">
              <p className="text-xs text-muted-foreground">Score d&apos;optimisation</p>
              <p
                className={`text-lg font-semibold tabular-nums ${
                  score != null && score >= TARGET && score <= MAX ? "text-emerald-700" : "text-amber-800"
                }`}
              >
                {score != null ? Math.round(score) : "–"}
                <span className="text-xs font-normal text-muted-foreground">/100 (objectif {TARGET})</span>
              </p>
            </div>
            <div className="rounded-md border bg-background px-2 py-1.5">
              <p className="text-xs text-muted-foreground">Termes couverts</p>
              <p className="text-lg font-semibold tabular-nums">
                {cov ? `${cov.covered}/${cov.total}` : "–"}
              </p>
            </div>
            <div className="rounded-md border bg-background px-2 py-1.5">
              <p className="text-xs text-muted-foreground">Longueur</p>
              <p className="text-lg font-semibold tabular-nums">
                {fmtInt(draft.word_count)}
                <span className="text-xs font-normal text-muted-foreground">
                  {" "}mots{draft.guide ? ` (cible ${fmtInt(draft.guide.length.from)} à ${fmtInt(draft.guide.length.to)})` : ""}
                </span>
              </p>
            </div>
          </div>

          {((score != null && score > MAX) || (cov && cov.excess.length > 0)) && (
            <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              <p className="font-medium">Texte sur-optimisé{score != null && score > MAX ? ` (score ${Math.round(score)}, au-delà de ${MAX})` : ""}</p>
              <p className="text-xs">
                Certains termes reviennent plus souvent que sur les pages les mieux classées. Remplacez quelques répétitions
                par des pronoms ou des synonymes{cov && cov.excess.length > 0 ? `${NB}: ${cov.excess.map((e) => `${e.expression} (${e.count}, conseillé ${e.to} au plus)`).join(", ")}` : "."}
              </p>
            </div>
          )}

          {draft.verify && draft.verify.length > 0 && (
            <div className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              <p className="font-medium">À vérifier avant publication</p>
              <ul className="list-disc pl-5">
                {draft.verify.map((v) => (
                  <li key={v}>{v}</li>
                ))}
              </ul>
            </div>
          )}

          {cov && cov.missing.length > 0 && (
            <details className="text-xs">
              <summary className="cursor-pointer text-muted-foreground">
                {cov.missing.length} terme{cov.missing.length > 1 ? "s" : ""} encore sous la fréquence conseillée
              </summary>
              <p className="mt-1">
                {cov.missing.map((m) => `${m.expression} (${m.count}/${m.from})`).join(", ")}
              </p>
            </details>
          )}

          <div className="flex flex-wrap gap-2">
            <Button onClick={toDossier}>Créer le dossier avec ce texte</Button>
            <Button variant="outline" onClick={() => setPreview((v) => !v)}>
              {preview ? "Masquer l'aperçu" : "Lire le brouillon"}
            </Button>
            <span className="self-center text-xs text-muted-foreground">Rédigé le {fmtDateTime(draft.updated_at)}</span>
          </div>

          {preview && (
            <article
              className="prose prose-sm max-w-none rounded-md border bg-background p-4 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:font-medium [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:list-disc [&_a]:underline"
            >
              <h1 className="text-lg font-semibold">{draft.title}</h1>
              {/* HTML assaini côté serveur (balises autorisées uniquement). */}
              <div dangerouslySetInnerHTML={{ __html: draft.content }} />
            </article>
          )}
        </div>
      )}
    </section>
  );
}
