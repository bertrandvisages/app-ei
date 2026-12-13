// Brief de contenu pour un mot-clé : « qu'est-ce que j'écris ? ».
//
// Données réunies côté serveur, puis mises en forme par Gemini :
//   - Search Console : les recherches réelles qui CONTIENNENT le mot-clé
//     (90 jours), et les pages du site qui ressortent déjà dessus ;
//   - le tableau de mots-clés : volume, consignes, variantes, mots-clés liés ;
//   - le site : dossiers et opinions publiés + pages fixes (sitemap), seuls
//     liens internes que Gemini a le droit de proposer ;
//   - facultatif : les termes collés depuis l'outil d'analyse sémantique.
//
// Le choix « créer ou enrichir » est calculé ici, pas par Gemini.

import { createAdminClient } from "@/lib/supabase/admin";
import { addDays, gscQuery, isoDate, type GscTarget } from "@/lib/seo/google";
import { containsVariantsExpression, gscFilterFor, splitAlternatives } from "@/lib/seo/match";
import type { SeoKeyword } from "@/lib/seo/keywords";

type Admin = ReturnType<typeof createAdminClient>;

const MODEL = "gemini-2.5-flash";
export const PUBLIC_SITE = (process.env.PUBLIC_SITE_URL ?? "https://www.lenoncote.fr").replace(/\/+$/, "");

export type BriefQuery = { query: string; impressions: number; clicks: number; position: number };
export type BriefPage = { url: string; impressions: number; clicks: number; position: number };
export type LinkCandidate = { url: string; title: string; kind: "dossier" | "opinion" | "page" };

export type Brief = {
  generated_at: string;
  keyword: string;
  // Calculé : enrichir la page existante, ou créer un contenu.
  decision: { action: "creer" | "enrichir"; page: string | null; reason: string };
  intent: string;
  audience: string;
  format: string;
  angle: string;
  word_count: number;
  title: string;
  seo_title: string;
  meta_description: string;
  excerpt: string;
  outline: { h2: string; notes: string; h3: string[] }[];
  questions: string[];
  terms: string[];
  avoid: string[];
  internal_links: { url: string; anchor: string; why: string }[];
  // Données d'entrée, affichées pour que l'éditeur voie d'où vient le brief.
  data: {
    queries: BriefQuery[];
    pages: BriefPage[];
    gsc_problem: string | null;
    related_keywords: string[];
  };
};

// ------------------------------------------------------------------ données

async function searchConsoleData(gsc: GscTarget, kw: Pick<SeoKeyword, "keyword" | "match_type">) {
  const end = isoDate(new Date());
  const start = addDays(end, -89);
  const [queries, pages] = await Promise.all([
    gscQuery(gsc, {
      startDate: start,
      endDate: end,
      dimensions: ["query"],
      filters: [{ dimension: "query", operator: "includingRegex", expression: containsVariantsExpression(kw.keyword) }],
      rowLimit: 200,
    }),
    gscQuery(gsc, {
      startDate: start,
      endDate: end,
      dimensions: ["page"],
      filters: [{ dimension: "query", ...gscFilterFor(kw.keyword, kw.match_type) }],
      rowLimit: 10,
    }),
  ]);
  return {
    queries: queries
      .filter((r) => r.keys?.[0])
      .map((r) => ({ query: r.keys![0], impressions: r.impressions, clicks: r.clicks, position: r.position }))
      .sort((a, b) => b.impressions - a.impressions)
      .slice(0, 80),
    pages: pages
      .filter((r) => r.keys?.[0])
      .map((r) => ({ url: r.keys![0], impressions: r.impressions, clicks: r.clicks, position: r.position }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions),
  };
}

// Pages fixes du site (hors dossiers/opinions, déjà lus en base) via le sitemap.
const EXCLUDED_PATHS = /^\/(auteurs|dossiers|opinion|cgu|mentions-legales|politique-|vos-droits|nous-contacter|login|inscription|lost-password|reset-password|devenir-contributeur|liens-utiles)(\/|$)/;

async function sitemapPages(): Promise<LinkCandidate[]> {
  try {
    const index = await fetch(`${PUBLIC_SITE}/sitemap-index.xml`, { cache: "no-store" }).then((r) => r.text());
    const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    const urls: string[] = [];
    for (const map of maps.slice(0, 5)) {
      const xml = await fetch(map, { cache: "no-store" }).then((r) => r.text());
      urls.push(...[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
    }
    return urls
      .filter((u) => {
        const path = new URL(u).pathname;
        return path !== "/" && !EXCLUDED_PATHS.test(path);
      })
      .map((u) => {
        const slug = new URL(u).pathname.replace(/^\/|\/$/g, "");
        return { url: u, title: slug.replace(/-/g, " "), kind: "page" as const };
      });
  } catch {
    return [];
  }
}

async function linkCandidates(admin: Admin): Promise<LinkCandidate[]> {
  const [dossiers, opinions, pages] = await Promise.all([
    admin.from("dossiers").select("slug, title").eq("status", "publie"),
    admin.from("contributions").select("slug, title").eq("status", "publie"),
    sitemapPages(),
  ]);
  const out: LinkCandidate[] = [...pages];
  for (const d of (dossiers.data ?? []) as { slug: string; title: string }[]) {
    if (d.slug) out.push({ url: `${PUBLIC_SITE}/dossiers/${d.slug}/`, title: d.title, kind: "dossier" });
  }
  for (const o of (opinions.data ?? []) as { slug: string; title: string }[]) {
    if (o.slug) out.push({ url: `${PUBLIC_SITE}/opinion/${o.slug}/`, title: o.title, kind: "opinion" });
  }
  return out;
}

// Mots-clés du tableau liés à celui-ci (variantes déclarées, même mot de départ).
async function relatedKeywords(admin: Admin, kw: SeoKeyword): Promise<string[]> {
  const { data } = await admin.from("seo_keywords").select("keyword, label, variant_of, seed_keyword");
  const me = kw.keyword;
  const out = new Set<string>();
  for (const k of (data ?? []) as Pick<SeoKeyword, "keyword" | "label" | "variant_of" | "seed_keyword">[]) {
    if (k.keyword === me) continue;
    const linked =
      (k.variant_of && k.variant_of.toLowerCase().includes(me)) ||
      (kw.variant_of && kw.variant_of.toLowerCase().includes(k.keyword)) ||
      (kw.seed_keyword && k.seed_keyword && k.seed_keyword === kw.seed_keyword);
    if (linked) out.add(k.label ?? k.keyword);
  }
  return [...out].slice(0, 15);
}

// ------------------------------------------------------------------ décision

const pos = (n: number) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });

function decide(kw: SeoKeyword, pages: BriefPage[]): Brief["decision"] {
  const d = decideRaw(kw, pages);
  return { ...d, reason: typo(d.reason) };
}

function decideRaw(kw: SeoKeyword, pages: BriefPage[]): Brief["decision"] {
  const best = pages[0];
  if (best && best.position <= 30) {
    return {
      action: "enrichir",
      page: best.url,
      reason: `Google montre déjà ${best.url} sur ce mot-clé (position ${pos(best.position)}). Une nouvelle page la concurrencerait : il vaut mieux l'enrichir avec ce brief.`,
    };
  }
  if (kw.target_url) {
    return {
      action: "enrichir",
      page: kw.target_url,
      reason: `Le tableau désigne ${kw.target_url} comme page visée : c'est elle qu'il faut travailler avec ce brief.`,
    };
  }
  return {
    action: "creer",
    page: null,
    reason: best
      ? `Seule ${best.url} ressort, trop loin (position ${pos(best.position)}) : un contenu dédié a sa place.`
      : "Aucune page du site ne ressort sur ce mot-clé : un contenu dédié a sa place.",
  };
}

// ------------------------------------------------------------------ Gemini

const SCHEMA = {
  type: "object",
  properties: {
    intent: { type: "string" },
    audience: { type: "string" },
    format: { type: "string" },
    angle: { type: "string" },
    word_count: { type: "integer" },
    title: { type: "string" },
    seo_title: { type: "string" },
    meta_description: { type: "string" },
    excerpt: { type: "string" },
    outline: {
      type: "array",
      items: {
        type: "object",
        properties: {
          h2: { type: "string" },
          notes: { type: "string" },
          h3: { type: "array", items: { type: "string" } },
        },
        required: ["h2", "notes", "h3"],
      },
    },
    questions: { type: "array", items: { type: "string" } },
    terms: { type: "array", items: { type: "string" } },
    avoid: { type: "array", items: { type: "string" } },
    internal_links: {
      type: "array",
      items: {
        type: "object",
        properties: { url: { type: "string" }, anchor: { type: "string" }, why: { type: "string" } },
        required: ["url", "anchor", "why"],
      },
    },
  },
  required: [
    "intent", "audience", "format", "angle", "word_count", "title", "seo_title", "meta_description",
    "excerpt", "outline", "questions", "terms", "avoid", "internal_links",
  ],
};

type GeminiBrief = Omit<Brief, "generated_at" | "keyword" | "decision" | "data">;

function buildPrompt(input: {
  kw: SeoKeyword;
  decision: Brief["decision"];
  queries: BriefQuery[];
  related: string[];
  candidates: LinkCandidate[];
  terms: string;
}): string {
  const { kw, decision, queries, related, candidates, terms } = input;
  const facts = [
    `Formulations : ${splitAlternatives(kw.keyword).join(" | ")}`,
    kw.monthly_volume != null && `Volume mensuel estimé : ${kw.monthly_volume}`,
    kw.theme && `Thème du tableau : ${kw.theme}`,
    kw.variant_of && `À utiliser en variante de : ${kw.variant_of}`,
    kw.caution && `CONSIGNE ÉDITORIALE (à respecter impérativement) : ${kw.caution}`,
    kw.remark && `Remarque : ${kw.remark}`,
    kw.notes && `Notes internes : ${kw.notes}`,
  ].filter(Boolean);

  return `Tu es rédacteur en chef SEO du site « Le Non Coté » (lenoncote.fr), média pédagogique français sur l'investissement non coté (private equity, dette privée, infrastructure, immobilier non coté, FCPI, FIP, fiscalité). Lecteurs : épargnants et investisseurs particuliers, et conseillers en gestion de patrimoine. Ton : clair, pédagogique, rigoureux, jamais promotionnel, aucune promesse de rendement.

Prépare un BRIEF pour un rédacteur DÉBUTANT en SEO, sur le mot-clé « ${kw.label ?? kw.keyword} ».

${facts.join("\n")}

DÉCISION (déjà prise, ne la remets pas en cause) : ${decision.action === "enrichir" ? `enrichir la page existante ${decision.page}` : "créer un nouveau contenu"}.

RECHERCHES RÉELLES DES INTERNAUTES qui contiennent ce mot-clé (Search Console, 90 jours, par impressions décroissantes) :
${queries.length ? queries.map((q) => `- ${q.query} (${Math.round(q.impressions)} impressions)`).join("\n") : "(aucune donnée : le site n'apparaît pas encore sur ces recherches ; appuie-toi sur ta connaissance du sujet)"}

${related.length ? `MOTS-CLÉS SECONDAIRES du tableau, à intégrer naturellement :\n${related.map((r) => `- ${r}`).join("\n")}\n` : ""}
${terms.trim() ? `TERMES RECOMMANDÉS PAR L'OUTIL D'ANALYSE SÉMANTIQUE (à répartir dans le plan) :\n${terms.trim()}\n` : ""}
PAGES DU SITE pour le maillage interne (tu ne peux proposer QUE ces URL, recopiées à l'identique) :
${candidates.map((c) => `- ${c.url} : ${c.title}`).join("\n")}

À produire :
- intent : l'intention de recherche en une phrase (que veut savoir ou faire la personne ?).
- audience : à qui on s'adresse, en une phrase.
- format : le format adapté (guide complet, définition, comparatif, liste, FAQ…) et pourquoi, en une phrase.
- angle : l'angle éditorial qui distingue le contenu, en une ou deux phrases.
- word_count : longueur conseillée en mots (nombre entier réaliste pour couvrir le sujet).
- title : titre H1 accrocheur et clair, contenant le mot-clé.
- seo_title : balise title, 60 caractères maximum, mot-clé au début si possible.
- meta_description : 150 caractères maximum, incitative, contenant le mot-clé.
- excerpt : chapô de 2 phrases.
- outline : 4 à 7 parties H2 dans l'ordre de lecture ; pour chacune, notes = ce qu'il faut y dire concrètement (2 à 3 phrases, en citant les recherches réelles qui s'y rattachent) ; h3 = sous-parties éventuelles (peut être vide).
- questions : 5 à 10 questions précises auxquelles le texte doit répondre, tirées en priorité des recherches réelles.
- terms : 10 à 20 mots ou expressions du champ lexical à employer.
- avoid : erreurs à éviter (consigne éditoriale incluse si elle existe, termes à ne pas employer, confusions fréquentes). Peut être vide.
- internal_links : 3 à 6 liens internes pertinents (url exacte de la liste, texte d'ancre naturel, why = où et pourquoi le placer).

Règles d'écriture : français impeccable, pas de tiret long ni de tiret moyen, pas d'anglicismes inutiles. Réponds uniquement en JSON.`;
}

async function callGemini(prompt: string): Promise<GeminiBrief> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY non configurée côté serveur");
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 16384,
        thinkingConfig: { thinkingBudget: 2048 },
        responseMimeType: "application/json",
        responseSchema: SCHEMA,
      },
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Gemini ${res.status} : ${text.slice(0, 200)}`);
  }
  type Resp = { candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[] };
  const data = (await res.json()) as Resp;
  const cand = data.candidates?.[0];
  const raw = (cand?.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("")
    .trim();
  try {
    return JSON.parse(raw) as GeminiBrief;
  } catch {
    throw new Error(
      cand?.finishReason === "MAX_TOKENS" ? "Réponse Gemini tronquée, relancez la génération." : "Réponse Gemini illisible."
    );
  }
}

// ------------------------------------------------------------------ typographie

// Espaces insécables avant ; : ? ! et dans les guillemets, plus de tirets longs.
function typo(s: string): string {
  return s
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/[  ]*([;:?!])/g, " $1")
    .replace(/«[  ]*/g, "« ")
    .replace(/[  ]*»/g, " »")
    .replace(/(https?) :/g, "$1:"); // ne pas casser les URL
}

function cleanBrief(g: GeminiBrief, candidates: LinkCandidate[]): GeminiBrief {
  const t = (s: unknown) => typo(String(s ?? "").trim());
  const list = (a: unknown) => (Array.isArray(a) ? a.map(t).filter(Boolean) : []);
  const allowed = new Map(candidates.map((c) => [c.url.replace(/\/+$/, ""), c.url]));
  return {
    intent: t(g.intent),
    audience: t(g.audience),
    format: t(g.format),
    angle: t(g.angle),
    word_count: Math.max(300, Math.min(5000, Math.round(Number(g.word_count) || 1200))),
    title: t(g.title),
    seo_title: t(g.seo_title),
    meta_description: t(g.meta_description),
    excerpt: t(g.excerpt),
    outline: (Array.isArray(g.outline) ? g.outline : [])
      .map((s) => ({ h2: t(s.h2), notes: t(s.notes), h3: list(s.h3) }))
      .filter((s) => s.h2),
    questions: list(g.questions),
    terms: list(g.terms),
    avoid: list(g.avoid),
    // Uniquement des URL réelles du site (Gemini peut en inventer).
    internal_links: (Array.isArray(g.internal_links) ? g.internal_links : [])
      .map((l) => ({ url: allowed.get(String(l.url ?? "").trim().replace(/\/+$/, "")) ?? "", anchor: t(l.anchor), why: t(l.why) }))
      .filter((l) => l.url),
  };
}

// ------------------------------------------------------------------ entrée

export async function generateBrief(
  admin: Admin,
  gsc: GscTarget | null,
  gscProblem: string | null,
  kw: SeoKeyword,
  terms: string
): Promise<Brief> {
  let queries: BriefQuery[] = [];
  let pages: BriefPage[] = [];
  let problem = gsc ? null : gscProblem ?? "Search Console non configurée";
  if (gsc) {
    try {
      ({ queries, pages } = await searchConsoleData(gsc, kw));
    } catch (err) {
      problem = err instanceof Error ? err.message : "Search Console indisponible";
    }
  }
  const [candidates, related] = await Promise.all([linkCandidates(admin), relatedKeywords(admin, kw)]);
  const decision = decide(kw, pages);
  const g = await callGemini(buildPrompt({ kw, decision, queries, related, candidates, terms }));
  return {
    generated_at: new Date().toISOString(),
    keyword: kw.label ?? kw.keyword,
    decision,
    ...cleanBrief(g, candidates),
    data: { queries, pages, gsc_problem: problem, related_keywords: related },
  };
}
