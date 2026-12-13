"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { fmtDateTime, fmtInt, fmtPos, shortPath } from "@/lib/seo/format";
import type { Brief } from "@/lib/seo/brief";
import { briefToHtml, DOSSIER_PREFILL_KEY } from "@/lib/seo/brief-html";
import { DraftPanel } from "@/components/seo/draft-panel";


const NB = " ";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{title}</h3>
      {children}
    </section>
  );
}

function Field({ label, value, max }: { label: string; value: string; max?: number }) {
  const over = max != null && value.length > max;
  return (
    <div className="rounded-md border px-3 py-2">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{label}</span>
        {max != null && (
          <span className={over ? "text-amber-800" : ""}>
            {value.length}/{max} caractères
          </span>
        )}
      </div>
      <p className="text-sm">{value}</p>
    </div>
  );
}

const DECISION_LABEL: Record<Brief["decision"]["action"], string> = {
  creer: "Créer un nouveau contenu",
  enrichir: "Enrichir le contenu existant",
  completer: "Écrire un dossier complémentaire",
};

const DECISION_STYLE: Record<Brief["decision"]["action"], string> = {
  creer: "border-emerald-300 bg-emerald-50 text-emerald-950",
  enrichir: "border-amber-300 bg-amber-50 text-amber-950",
  completer: "border-sky-300 bg-sky-50 text-sky-950",
};

function briefAsText(b: Brief): string {
  const lines = [
    `BRIEF${NB}: ${b.keyword}`,
    "",
    `${DECISION_LABEL[b.decision.action]}${NB}: ${b.decision.reason}`,
    ...(b.focus_keyword ? [`Requête visée par le dossier${NB}: ${b.focus_keyword}`] : []),
    "",
    `Intention${NB}: ${b.intent}`,
    `Lecteur${NB}: ${b.audience}`,
    `Format${NB}: ${b.format}`,
    `Angle${NB}: ${b.angle}`,
    `Longueur conseillée${NB}: environ ${b.word_count} mots${b.length_range ? ` (pages les mieux classées${NB}: ${b.length_range.from} à ${b.length_range.to} mots)` : ""}`,
    "",
    `Titre (H1)${NB}: ${b.title}`,
    `Title SEO${NB}: ${b.seo_title}`,
    `Meta description${NB}: ${b.meta_description}`,
    `Chapô${NB}: ${b.excerpt}`,
    "",
    "PLAN",
    ...b.outline.flatMap((s) => [`## ${s.h2}`, `   ${s.notes}`, ...s.h3.map((h) => `   ### ${h}`)]),
    "",
    "QUESTIONS À TRAITER",
    ...b.questions.map((q) => `- ${q}`),
    "",
    `VOCABULAIRE${NB}: ${b.terms.join(", ")}`,
    ...(b.avoid.length ? ["", "À ÉVITER", ...b.avoid.map((a) => `- ${a}`)] : []),
    ...(b.internal_links.length
      ? ["", "LIENS INTERNES", ...b.internal_links.map((l) => `- «${NB}${l.anchor}${NB}» → ${l.url} (${l.why})`)]
      : []),
  ];
  return lines.join("\n");
}

export function BriefDialog({ keywordId, label, onClose }: { keywordId: string; label: string; onClose: () => void }) {
  const router = useRouter();
  const [brief, setBrief] = useState<Brief | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/seo/brief?id=${keywordId}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) setError(data.error ?? `Erreur ${res.status}`);
        else {
          setBrief(data.brief);
        }
      })
      .catch(() => !cancelled && setError("Erreur réseau"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [keywordId]);

  const generate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/seo/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: keywordId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? `Erreur ${res.status}`);
      setBrief(data.brief);
      toast.success("Brief prêt");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur");
    } finally {
      setGenerating(false);
    }
  };

  const copy = async () => {
    if (!brief) return;
    try {
      await navigator.clipboard.writeText(briefAsText(brief));
      toast.success("Brief copié");
    } catch {
      toast.error("Copie impossible");
    }
  };

  const createDossier = () => {
    if (!brief) return;
    try {
      sessionStorage.setItem(DOSSIER_PREFILL_KEY, JSON.stringify({
          title: brief.title,
          content: briefToHtml(brief),
          seo_title: brief.seo_title,
          seo_description: brief.meta_description,
          excerpt: brief.excerpt,
        }));
    } catch {
      toast.error("Impossible de préparer le dossier");
      return;
    }
    router.push("/dashboard/dossiers");
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Brief{NB}: {label}</DialogTitle>
          <DialogDescription>
            {brief
              ? `Généré le ${fmtDateTime(brief.generated_at)}, à partir de Search Console, du tableau de mots-clés et des pages du site.`
              : "Ce qu'il faut écrire pour se positionner sur ce mot-clé, préparé à partir de Search Console, du tableau de mots-clés et des pages du site."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap gap-2">
          <Button onClick={generate} disabled={generating || loading}>
            {generating ? "Préparation… (30 s environ)" : brief ? "Régénérer" : "Générer le brief"}
          </Button>
          {brief && (
            <>
              <Button variant="outline" onClick={copy}>
                Copier le brief
              </Button>
              <Button variant="outline" onClick={createDossier}>
                Créer le dossier à partir du brief
              </Button>
            </>
          )}
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}
        {loading && <p className="py-6 text-center text-sm text-muted-foreground">Chargement…</p>}

        {brief && <DraftPanel keywordId={keywordId} brief={brief} />}

        {brief && <BriefView brief={brief} />}
      </DialogContent>
    </Dialog>
  );
}

function BriefView({ brief: b }: { brief: Brief }) {
  const d = b.decision;
  return (
    <div className="space-y-6">
      <div className={`rounded-lg border px-3 py-2 text-sm ${DECISION_STYLE[d.action]}`}>
        <p className="font-medium">{DECISION_LABEL[d.action]}</p>
        <p>{d.reason}</p>
        {d.action === "completer" && b.focus_keyword && (
          <p className="mt-1">
            Requête visée par le dossier{NB}: <strong>{b.focus_keyword}</strong>
          </p>
        )}
        {d.page && (
          <a href={d.page} target="_blank" rel="noreferrer" className="underline">
            {d.action === "completer" ? "Voir la page de référence" : "Ouvrir"} {shortPath(d.page)}
          </a>
        )}
      </div>

      <dl className="grid gap-3 text-sm sm:grid-cols-2">
        {[
          ["Ce que cherche l'internaute", b.intent],
          ["À qui on s'adresse", b.audience],
          ["Format conseillé", b.format],
          ["Angle", b.angle],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
        <div>
          <dt className="text-xs text-muted-foreground">Longueur conseillée</dt>
          <dd>
            environ {fmtInt(b.word_count)}{NB}mots
            {b.length_range ? (
              <span className="block text-xs text-muted-foreground">
                Pages les mieux classées{NB}: {fmtInt(b.length_range.from)} à {fmtInt(b.length_range.to)}{NB}mots
              </span>
            ) : (
              <span className="block text-xs text-muted-foreground">
                Estimation{NB}: elle sera mesurée sur les pages concurrentes à la première rédaction.
              </span>
            )}
          </dd>
        </div>
      </dl>

      <Section title="Titres">
        <div className="grid gap-2">
          <Field label="Titre de l'article (H1)" value={b.title} />
          <Field label="Title SEO (onglet du navigateur, résultat Google)" value={b.seo_title} max={60} />
          <Field label="Meta description (texte sous le lien Google)" value={b.meta_description} max={155} />
          <Field label="Chapô" value={b.excerpt} />
        </div>
      </Section>

      <Section title="Plan">
        <ol className="space-y-3">
          {b.outline.map((s, i) => (
            <li key={i} className="rounded-md border px-3 py-2">
              <p className="font-medium">
                {i + 1}. {s.h2}
              </p>
              <p className="text-sm text-muted-foreground">{s.notes}</p>
              {s.h3.length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {s.h3.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Questions auxquelles répondre">
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {b.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </Section>

      <Section title="Vocabulaire à employer">
        <div className="flex flex-wrap gap-1.5">
          {b.terms.map((t) => (
            <span key={t} className="rounded-full bg-muted px-2 py-0.5 text-xs">
              {t}
            </span>
          ))}
        </div>
      </Section>

      {b.avoid.length > 0 && (
        <Section title="À éviter">
          <ul className="list-disc space-y-1 pl-5 text-sm text-amber-900">
            {b.avoid.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </Section>
      )}

      {b.internal_links.length > 0 && (
        <Section title="Liens internes à placer">
          <ul className="space-y-2 text-sm">
            {b.internal_links.map((l) => (
              <li key={l.url}>
                «{NB}{l.anchor}{NB}» vers{" "}
                <a href={l.url} target="_blank" rel="noreferrer" className="underline">
                  {shortPath(l.url)}
                </a>
                <span className="block text-xs text-muted-foreground">{l.why}</span>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title="D'où viennent ces recommandations">
        {b.data.gsc_problem && (
          <p className="text-xs text-amber-800">Search Console non utilisée{NB}: {b.data.gsc_problem}</p>
        )}
        <p className="text-xs text-muted-foreground">
          {b.data.semantic_terms
            ? `Champ sémantique des pages les mieux classées${NB}: ${b.data.semantic_terms} termes pris en compte.`
            : `Champ sémantique des concurrents non encore disponible${NB}: il sera intégré au prochain brief, après une première rédaction.`}
        </p>
        {b.data.google_questions && b.data.google_questions.length > 0 && (
          <div className="text-xs text-muted-foreground">
            <p>Questions que Google affiche sur cette recherche{NB}:</p>
            <ul className="list-disc pl-5">
              {b.data.google_questions.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
          </div>
        )}
        {b.data.related_keywords.length > 0 && (
          <p className="text-xs text-muted-foreground">
            Mots-clés liés dans votre tableau{NB}: {b.data.related_keywords.join(", ")}
          </p>
        )}
        {b.data.queries.length > 0 ? (
          <div className="overflow-hidden rounded-md border">
            <p className="border-b bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
              Recherches réelles qui contiennent le mot-clé (Search Console, 90{NB}jours)
            </p>
            <table className="w-full text-sm">
              <tbody>
                {b.data.queries.slice(0, 25).map((q) => (
                  <tr key={q.query} className="border-b last:border-0">
                    <td className="px-3 py-1">{q.query}</td>
                    <td className="px-3 py-1 text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums">
                      {fmtInt(q.impressions)} impr. · pos. {fmtPos(q.position)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          !b.data.gsc_problem && (
            <p className="text-xs text-muted-foreground">
              Le site n&apos;apparaît encore sur aucune recherche contenant ce mot-clé{NB}: le plan s&apos;appuie sur la
              connaissance du sujet.
            </p>
          )
        )}
      </Section>
    </div>
  );
}
