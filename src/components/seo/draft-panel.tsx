"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { fmtInt } from "@/lib/seo/format";
import { DOSSIER_PREFILL_KEY } from "@/lib/seo/brief-html";
import type { Brief } from "@/lib/seo/brief";
import type { DraftRow, FactCheck } from "@/lib/seo/draft";

// Rédaction en un clic, volontairement simple : un bouton, une ligne
// d'avancement, puis le dossier prêt et les seuls points restant à vérifier.
// Scores et termes restent en coulisse.

const NB = " ";
const RUNNING = ["queued", "guide", "writing", "scoring", "optimizing"];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Anciens brouillons : simples phrases, considérées comme à vérifier.
const asFacts = (v: DraftRow["verify"]): FactCheck[] =>
  (v ?? []).map((f) => (typeof f === "string" ? { claim: f, verdict: "incertain", sources: [] } : f));

export function DraftPanel({
  keywordId,
  brief,
  onFinished,
}: {
  keywordId: string;
  brief: Brief | null;
  onFinished: () => void;
}) {
  const router = useRouter();
  const [draft, setDraft] = useState<DraftRow | null>(null);
  const [available, setAvailable] = useState(true);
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
    setAvailable(data.available !== false);
    setDraft((prev) => {
      // Fin de rédaction : le plan a pu être créé ou mis à jour.
      if (prev && RUNNING.includes(prev.status) && data.draft && !RUNNING.includes(data.draft.status)) onFinished();
      return data.draft;
    });
  }, [keywordId, onFinished]);

  useEffect(() => {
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
    setPreview(false);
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

  const facts = asFacts(draft?.verify ?? null);
  const toCheck = facts.filter((f) => f.verdict === "incertain");
  const corrected = facts.filter((f) => f.verdict === "corrige").length;
  const checked = facts.length - toCheck.length;

  const openDossier = () => {
    if (!draft?.content) return;
    const checks = toCheck.length
      ? `<p><em>À vérifier avant publication (puis supprimer ce paragraphe)${NB}: ${toCheck.map((f) => esc(f.claim)).join(`${NB}; `)}</em></p>`
      : "";
    try {
      sessionStorage.setItem(
        DOSSIER_PREFILL_KEY,
        JSON.stringify({
          title: draft.title ?? brief?.title ?? "",
          content: checks + draft.content,
          seo_title: brief?.seo_title ?? "",
          seo_description: brief?.meta_description ?? "",
          excerpt: brief?.excerpt ?? "",
        })
      );
    } catch {
      toast.error("Impossible de préparer le dossier");
      return;
    }
    router.push("/dashboard/dossiers");
  };

  if (!available) {
    return <p className="text-sm text-amber-800">La rédaction automatique est momentanément indisponible.</p>;
  }

  const done = draft?.status === "done" && !!draft.content;

  return (
    <section className="space-y-3">
      {error && <p className="text-sm text-red-700">{error}</p>}

      {running ? (
        <div className="rounded-lg border bg-muted/30 px-4 py-3">
          <p className="flex items-center gap-2 text-sm font-medium">
            <span className="inline-block size-2 animate-pulse rounded-full bg-[#E35205]" aria-hidden="true" />
            {draft?.step ?? "Rédaction en cours…"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Comptez 5 à 10{NB}minutes au total. Vous pouvez fermer cette fenêtre et revenir plus tard.
          </p>
        </div>
      ) : done ? (
        <div className="space-y-3 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-950">
          <p className="font-medium">
            Le dossier est prêt{NB}: {fmtInt(draft.word_count)}{NB}mots.
          </p>
          {checked > 0 && (
            <p className="text-sm">
              {checked === 1 ? "1 chiffre ou règle vérifié" : `${checked} chiffres et règles vérifiés`} sur des sources
              officielles{corrected > 0 ? `, dont ${corrected} corrigé${corrected > 1 ? "s" : ""} dans le texte` : ""}.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button onClick={openDossier}>Ouvrir dans un nouveau dossier</Button>
            <Button variant="outline" onClick={() => setPreview((v) => !v)}>
              {preview ? "Masquer" : "Lire"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {draft?.status === "error" && <p className="text-sm text-red-700">La rédaction a échoué{NB}: {draft.error}</p>}
          <Button size="lg" onClick={start} disabled={starting}>
            {starting ? "Lancement…" : "Rédiger le dossier"}
          </Button>
          <p className="text-xs text-muted-foreground">Plan, rédaction et vérification des chiffres{NB}: 5 à 10{NB}minutes.</p>
        </div>
      )}

      {done && toCheck.length > 0 && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-medium">
            {toCheck.length === 1 ? "1 point à vérifier" : `${toCheck.length} points à vérifier`} avant publication
          </p>
          <p className="text-xs">Aucune source officielle ne les confirme clairement.</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {toCheck.map((f) => (
              <li key={f.claim}>
                {f.claim}
                {f.sources.length > 0 && (
                  <span className="block text-xs">
                    Pistes{NB}:{" "}
                    {f.sources.map((s, i) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="underline">
                        {s.title}
                        {i < f.sources.length - 1 ? ", " : ""}
                      </a>
                    ))}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {done && preview && (
        <article className="max-w-none rounded-md border bg-background p-4 text-sm [&_a]:underline [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mt-3 [&_h3]:font-medium [&_li]:ml-5 [&_ol]:list-decimal [&_p]:my-2 [&_ul]:list-disc">
          <h1 className="text-lg font-semibold">{draft.title}</h1>
          {/* HTML assaini côté serveur (balises autorisées uniquement). */}
          <div dangerouslySetInnerHTML={{ __html: draft.content! }} />
        </article>
      )}

      {done && (
        <button type="button" className="text-xs text-muted-foreground underline-offset-2 hover:underline" onClick={start}>
          Rédiger une nouvelle version
        </button>
      )}
    </section>
  );
}
