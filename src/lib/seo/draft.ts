// Rédaction assistée d'un mot-clé, en tâche de fond (lancée par
// /api/seo/draft avec after()). Étapes, toutes tracées dans seo_drafts :
//   1. brief (réutilise le dernier, sinon le génère) ;
//   2. guide SERPmantics : termes et fréquences, longueur, plans concurrents
//      (réutilisé 90 jours pour économiser le quota) ;
//   3. rédaction par Gemini, partie par partie, en suivant le plan du brief et
//      en comptant au fil de l'eau les termes encore insuffisants ;
//   4. score SERPmantics (gratuit) + couverture locale des termes ;
//   5. si besoin, une passe d'optimisation, puis nouveau score.
// Le brouillon n'est jamais publié : l'éditeur le reprend dans un dossier.

import { createAdminClient } from "@/lib/supabase/admin";
import { loadSeoSetup } from "@/lib/seo/google";
import { KEYWORD_COLUMNS, type SeoKeyword } from "@/lib/seo/keywords";
import { generateBrief, targetWords, withLength, type Brief } from "@/lib/seo/brief";
import { splitAlternatives } from "@/lib/seo/match";
import { GEMINI_FLASH, GEMINI_PRO, geminiGrounded, geminiJson, type WebSource } from "@/lib/seo/gemini";
import { typo, typoHtml } from "@/lib/seo/typo";
import { publicError } from "@/lib/seo/public-error";
import { createGuide, readGuide, scoreContent, serpmanticsConfigured, waitGuide, type GuideSummary, type GuideTerm } from "@/lib/seo/serpmantics";

type Admin = ReturnType<typeof createAdminClient>;

export const TARGET_SCORE = 75;
// Au-delà, le texte en fait trop (répétitions) : on allège.
export const MAX_SCORE = 100;
const GUIDE_REUSE_DAYS = 90;
// Au-delà, un brouillon « en cours » est considéré comme interrompu
// (redémarrage du serveur pendant la rédaction).
export const STALE_MINUTES = 20;

export type Coverage = {
  total: number;
  covered: number;
  missing: { expression: string; count: number; from: number }[];
  excess: { expression: string; count: number; to: number }[];
};

export type FactCheck = {
  claim: string;
  verdict: "confirme" | "corrige" | "incertain";
  correction?: string;
  sources: WebSource[];
};

export type DraftRow = {
  id: string;
  keyword_id: string;
  status: "queued" | "guide" | "writing" | "scoring" | "optimizing" | "done" | "error";
  step: string | null;
  guide_id: string | null;
  guide: GuideSummary | null;
  title: string | null;
  content: string | null;
  word_count: number | null;
  score: number | null;
  coverage: Coverage | null;
  // Faits vérifiés sur le web (anciens brouillons : simples chaînes).
  verify: (FactCheck | string)[] | null;
  error: string | null;
  created_at: string;
  updated_at: string;
};

async function update(admin: Admin, id: string, patch: Partial<DraftRow>) {
  const { error } = await admin
    .from("seo_drafts")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) console.error("[seo/draft] update:", error.message);
}

// ------------------------------------------------------------------ texte

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’`]/g, "'")
    .replace(/[\s ]+/g, " ");

export const plainText = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const wordCount = (html: string) => plainText(html).split(/\s+/).filter(Boolean).length;

function countTerm(normText: string, expression: string): number {
  const e = norm(expression).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (!e.trim()) return 0;
  return (normText.match(new RegExp(`(?<![a-z0-9])${e}(?![a-z0-9])`, "g")) ?? []).length;
}

export function coverage(html: string, terms: GuideTerm[]): Coverage {
  const text = norm(plainText(html));
  const missing: Coverage["missing"] = [];
  const excess: Coverage["excess"] = [];
  let covered = 0;
  for (const t of terms) {
    const count = countTerm(text, t.expression);
    if (count >= t.from) covered++;
    else missing.push({ expression: t.expression, count, from: t.from });
    // Sur-optimisation : nettement au-delà de ce que font les pages les mieux
    // classées (borne haute + 30 %, et au moins 2 de plus).
    if (t.to > 0 && count > Math.max(t.to + 2, Math.ceil(t.to * 1.3))) excess.push({ expression: t.expression, count, to: t.to });
  }
  return { total: terms.length, covered, missing, excess };
}

// Balises autorisées dans l'éditeur des dossiers ; tout le reste est retiré.
function sanitize(html: string): string {
  return html
    .replace(/```(?:html)?/g, "")
    .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, "")
    .replace(/<\/?h1\b[^>]*>/gi, (m) => m.replace(/h1/i, "h3"))
    .replace(/<\/?h2\b[^>]*>/gi, (m) => m.replace(/h2/i, "h3"))
    .replace(/<(\/?)([a-z0-9]+)\b([^>]*)>/gi, (_m, slash: string, tag: string, attrs: string) => {
      const t = tag.toLowerCase();
      const ok = ["h3", "h4", "p", "ul", "ol", "li", "strong", "em", "a", "table", "thead", "tbody", "tr", "th", "td", "br", "blockquote"];
      if (!ok.includes(t)) return "";
      if (t === "a" && !slash) {
        const href = /href\s*=\s*"([^"]+)"/i.exec(attrs)?.[1];
        return href ? `<a href="${href}">` : "<a>";
      }
      return `<${slash}${t}>`;
    })
    .trim();
}

// ------------------------------------------------------------------ liens

const normUrl = (u: string) => u.trim().replace(/[?#].*$/, "").replace(/\/+$/, "").toLowerCase();

// Liens du brief pas encore placés dans les parties déjà rédigées.
function unusedLinks(brief: Brief, html: string) {
  const used = new Set([...html.matchAll(/<a href="([^"]+)"/g)].map((m) => normUrl(m[1])));
  return brief.internal_links.filter((l) => !used.has(normUrl(l.url)));
}

// Un même lien une seule fois dans l'article : les suivants deviennent du
// texte simple (l'ancre est conservée).
export function dedupeLinks(html: string): string {
  const seen = new Set<string>();
  return html.replace(/<a href="([^"]+)">([\s\S]*?)<\/a>/g, (whole, href: string, text: string) => {
    const key = normUrl(href);
    if (seen.has(key)) return text;
    seen.add(key);
    return whole;
  });
}

// ------------------------------------------------------------------ Gemini

const SECTION_SCHEMA = {
  type: "object",
  properties: {
    html: { type: "string" },
    verify: { type: "array", items: { type: "string" } },
  },
  required: ["html", "verify"],
};

type SectionOut = { html: string; verify: string[] };

const STYLE = `Site : « Le Non Coté » (lenoncote.fr), média pédagogique français sur l'investissement non coté (private equity, dette privée, infrastructure, immobilier non coté, FCPI, FIP, fiscalité). Lecteurs : épargnants, investisseurs particuliers et conseillers en gestion de patrimoine.
Style : français clair et précis, phrases courtes, vouvoiement, exemples concrets, ton expert mais accessible, jamais promotionnel. Aucune promesse de rendement, rappeler les risques (perte en capital, illiquidité) quand c'est pertinent. Pas de tiret long ni moyen, pas de formules creuses (« dans un monde en constante évolution », « il est important de noter »), pas d'anglicismes inutiles. Ne jamais inventer de source, d'étude ou de citation.`;

function termsBlock(terms: { expression: string; need: number }[]): string {
  if (!terms.length) return "(tous les termes du guide sont déjà assez présents)";
  return terms.map((t) => `- ${t.expression} (encore ${t.need} fois au total dans l'article)`).join("\n");
}

function sectionPrompt(ctx: {
  brief: Brief;
  guide: GuideSummary;
  kind: "intro" | "section" | "conclusion";
  index: number;
  words: number;
  stillNeeded: { expression: string; need: number }[];
  written: string[];
  caution: string | null;
  usedHtml: string;
}): string {
  const { brief, guide, kind, index, words, stillNeeded, written, caution, usedHtml } = ctx;
  const ref = brief.decision?.action === "completer" ? brief.decision.page : null;
  const focus = (ref && brief.focus_keyword?.trim()) || brief.keyword;
  const sec = kind === "section" ? brief.outline[index] : null;
  const plan = brief.outline.map((s, i) => `${i + 1}. ${s.h2}${s.h3.length ? ` (${s.h3.join(" ; ")})` : ""}`).join("\n");
  const competitors = guide.competitors
    .slice(0, 6)
    .map((c) => `- ${c.title || c.url} : ${c.headings.filter((h) => h.hn === 2).map((h) => h.text).slice(0, 10).join(" | ")}`)
    .join("\n");
  const task =
    kind === "intro"
      ? `Écris l'INTRODUCTION (sans titre) : accroche concrète, problème du lecteur, ce que l'article va lui apprendre. La requête « ${focus} » apparaît dans la première phrase ou la deuxième.${ref ? ` Place dans l'introduction le lien vers la page de référence <a href="${ref}">…</a> avec une ancre contenant « ${brief.keyword} ».` : ""}`
      : kind === "conclusion"
        ? `Écris la CONCLUSION (sans titre H2, il est ajouté automatiquement) : synthèse en quelques phrases ou une courte liste des points clés, puis une ouverture utile (prochaine étape pour le lecteur).`
        : `Écris le CONTENU de la partie « ${sec!.h2} » (le titre H2 est ajouté automatiquement, ne le répète pas).
Ce qu'elle doit dire : ${sec!.notes}
${sec!.h3.length ? `Sous-parties à traiter en <h3> : ${sec!.h3.join(" ; ")}` : "Ajoute des <h3> seulement si la partie dépasse 300 mots."}`;

  return `${STYLE}

Tu rédiges un article sur « ${focus} ».${ref ? `
CET ARTICLE COMPLÈTE la page de référence du site ${ref} (sujet général : « ${brief.keyword} »). Ne refais PAS un article général sur ce sujet (pas de définition longue, pas de « tout comprendre ») : reste sur l'angle de l'article, et renvoie vers la page de référence pour les bases.` : ""}
Titre : ${brief.title}
Intention de recherche : ${brief.intent}
Angle : ${brief.angle}
Lecteur : ${brief.audience}
${caution ? `CONSIGNE ÉDITORIALE IMPÉRATIVE : ${caution}\n` : ""}${brief.avoid.length ? `À éviter : ${brief.avoid.join(" ; ")}\n` : ""}
Plan complet de l'article :
${plan}

Parties déjà écrites : ${written.length ? written.join(" | ") : "aucune"} (ne répète pas ce qu'elles disent).

${guide.questions?.length ? `Questions que Google affiche sur ce sujet (réponds clairement à celles qui relèvent de CETTE partie, sans les recopier en titre) :\n${guide.questions.map((q) => `- ${q}`).join("\n")}\n\n` : ""}Plans des articles concurrents les mieux classés (pour ne rien oublier, ne pas copier) :
${competitors || "(indisponible)"}

TÂCHE : ${task}
Longueur visée : environ ${words} mots.

Termes à intégrer NATURELLEMENT, seulement ceux qui ont leur place dans CETTE partie (jamais de bourrage, une phrase forcée est pire qu'un terme absent) :
${termsBlock(stillNeeded.slice(0, 40))}
${guide.avoid.length ? `Termes à ne pas employer : ${guide.avoid.slice(0, 20).join(", ")}\n` : ""}
Liens internes : si un de ces liens a naturellement sa place dans CETTE partie, insère-le une seule fois avec <a href="URL">ancre</a> (chaque lien une seule fois dans tout l'article) :
${unusedLinks(brief, written.length ? usedHtml : "").map((l) => `- ${l.url} (ancre conseillée : ${l.anchor})`).join("\n") || "(aucun : tous les liens sont déjà placés, n'en ajoute pas)"}

Format de sortie (JSON) :
- html : uniquement des balises <p>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <a>, <table> (pas de <h1>, pas de <h2>, pas de Markdown).
- verify : chaque affirmation chiffrée ou réglementaire précise de cette partie (taux, plafond, durée de détention, montant, date, article de loi) que l'éditeur doit vérifier avant publication, formulée brièvement. Liste vide s'il n'y en a pas.
Si un chiffre précis est incertain, préfère une formulation prudente (« de l'ordre de », « selon la réglementation en vigueur ») plutôt que d'inventer.`;
}

function trimPrompt(brief: Brief, sectionHtml: string, excess: Coverage["excess"]): string {
  return `${STYLE}

Voici une partie d'un article sur « ${brief.focus_keyword?.trim() || brief.keyword} » (HTML). L'article est SUR-OPTIMISÉ : certains termes reviennent trop souvent, ce qui alourdit la lecture et peut être pénalisé par Google. Réécris cette partie en remplaçant une partie des répétitions des termes ci-dessous par des pronoms, des synonymes ou des tournures équivalentes, sans perdre d'information. Garde la structure, les liens <a> et une longueur proche.

Termes trop répétés dans l'ensemble de l'article (nombre actuel → maximum conseillé pour TOUT l'article) :
${excess.map((e) => `- ${e.expression} : ${e.count} → ${e.to}`).join("\n")}

Partie à réécrire :
${sectionHtml}

Format de sortie (JSON) : html (balises autorisées : <p>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <a>, <table>), verify (liste vide sauf nouvelle affirmation chiffrée).`;
}

function optimizePrompt(brief: Brief, sectionHtml: string, needed: { expression: string; need: number }[], avoid: string[]): string {
  return `${STYLE}

Voici une partie d'un article sur « ${brief.focus_keyword?.trim() || brief.keyword} » (HTML). Réécris-la en y intégrant NATURELLEMENT ceux des termes suivants qui ont leur place dans cette partie, en ajoutant au besoin une ou deux phrases utiles. Garde le sens, la structure, les liens <a> existants et une longueur proche (+20 % maximum). Pas de bourrage : un terme qui n'a pas sa place ici doit être ignoré.

Termes à renforcer :
${termsBlock(needed.slice(0, 30))}
${avoid.length ? `Termes à ne pas employer : ${avoid.slice(0, 20).join(", ")}\n` : ""}
Partie à réécrire :
${sectionHtml}

Format de sortie (JSON) : html (mêmes balises autorisées : <p>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <a>, <table>), verify (affirmations chiffrées ou réglementaires à vérifier, liste vide sinon).`;
}

// ------------------------------------------------------------------ faits

const FACTS_SCHEMA = { type: "object", properties: { facts: { type: "array", items: { type: "string" } } }, required: ["facts"] };
const FIX_SCHEMA = {
  type: "object",
  properties: { changed: { type: "boolean" }, html: { type: "string" } },
  required: ["changed", "html"],
};

// Regroupe les affirmations signalées par la rédaction en faits uniques.
async function uniqueFacts(claims: string[]): Promise<string[]> {
  if (!claims.length) return [];
  const out = await geminiJson<{ facts: string[] }>(
    `Voici des affirmations chiffrées ou réglementaires relevées dans un article français sur l'investissement. Plusieurs disent la même chose. Regroupe-les en FAITS UNIQUES (12 au maximum, les plus importants d'abord), chacun formulé en une phrase précise et vérifiable, avec ses chiffres.

${claims.map((c) => `- ${c}`).join("\n")}

Réponds en JSON : facts (liste de phrases).`,
    FACTS_SCHEMA,
    { model: GEMINI_FLASH, temperature: 0, thinkingBudget: 512 }
  );
  return (out.facts ?? []).map((f) => f.trim()).filter(Boolean).slice(0, 12);
}

async function checkFact(fact: string): Promise<FactCheck> {
  const today = new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  try {
    const { data, sources } = await geminiGrounded<{ verdict?: string; correction?: string }>(
      `Tu es vérificateur pour un média financier français. Nous sommes le ${today}. Vérifie l'affirmation suivante pour la France, en cherchant sur le web et en privilégiant les sources officielles (impots.gouv.fr, bofip.impots.gouv.fr, service-public.fr, legifrance.gouv.fr, amf-france.org, economie.gouv.fr), dans leur version la plus récente.

Affirmation : « ${fact} »

Réponds UNIQUEMENT par un objet JSON :
{"verdict": "confirme" | "faux" | "incertain", "correction": "si faux : l'affirmation corrigée en une phrase, sinon chaîne vide"}
« confirme » seulement si une source fiable le dit explicitement ; « incertain » si les sources manquent, divergent ou datent.`
    );
    const verdict = data.verdict === "confirme" ? "confirme" : data.verdict === "faux" && data.correction?.trim() ? "corrige" : "incertain";
    return { claim: fact, verdict, correction: verdict === "corrige" ? data.correction!.trim() : undefined, sources };
  } catch (err) {
    console.error("[seo/draft] vérification:", err);
    return { claim: fact, verdict: "incertain", sources: [] };
  }
}

// Applique les corrections dans les parties qui contiennent l'erreur.
async function applyCorrections(parts: Part[], fixes: FactCheck[]): Promise<Part[]> {
  const list = fixes.map((f) => `- Erroné : ${f.claim}\n  Correct : ${f.correction}`).join("\n");
  const out: Part[] = [];
  for (const p of parts) {
    try {
      const r = await geminiJson<{ changed: boolean; html: string }>(
        `Voici une partie d'article (HTML) et une liste de corrections factuelles. Si la partie contient une des informations erronées, corrige-la avec l'information correcte en changeant le moins de mots possible (garde balises, liens et style). Sinon, renvoie changed = false.

Corrections :
${list}

Partie :
${p.html}

Réponds en JSON : changed (booléen), html (la partie, corrigée ou identique).`,
        FIX_SCHEMA,
        { model: GEMINI_FLASH, temperature: 0, thinkingBudget: 512 }
      );
      const next = r.changed ? sanitize(r.html ?? "") : p.html;
      out.push(r.changed && wordCount(next) >= wordCount(p.html) * 0.8 ? { ...p, html: next } : p);
    } catch {
      out.push(p);
    }
  }
  return out;
}

// ------------------------------------------------------------------ tâche

// Requête que vise réellement l'article.
function subjectOf(brief: Brief, kw: SeoKeyword): string {
  if (brief.decision?.action === "completer" && brief.focus_keyword?.trim()) return brief.focus_keyword.trim();
  return splitAlternatives(kw.keyword)[0] ?? kw.keyword;
}

// Temps restant affiché à l'écran : ~45 s par partie rédigée, + le score.
function remaining(partsLeft: number): string {
  const min = Math.max(1, Math.round((partsLeft * 45 + 30) / 60));
  return `environ ${min}\u00a0min`;
}

type Part = { h2: string | null; html: string };

function assemble(parts: Part[]): string {
  return parts.map((p) => (p.h2 ? `<h2>${p.h2.replace(/</g, "&lt;")}</h2>` : "") + p.html).join("");
}

function needed(html: string, terms: GuideTerm[]) {
  return coverage(html, terms).missing.map((m) => ({ expression: m.expression, need: m.from - m.count }));
}

// Dernier guide CONTRÔLÉ pour ce mot-clé (moins de 90 jours), ou null.
const sameQuery = (g: GuideSummary, subject: string) =>
  (g.requested ?? g.query).trim().toLowerCase() === subject.trim().toLowerCase();

export async function latestGuide(admin: Admin, keywordId: string, subject?: string): Promise<GuideSummary | null> {
  const since = new Date(Date.now() - GUIDE_REUSE_DAYS * 86400_000).toISOString();
  const { data } = await admin
    .from("seo_drafts")
    .select("guide")
    .eq("keyword_id", keywordId)
    .not("guide", "is", null)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(5);
  const guides = (data ?? []).map((r) => r.guide as GuideSummary);
  return guides.find((g) => g.checked && (!subject || sameQuery(g, subject))) ?? null;
}

// Guides enregistrés avant l'ajout des questions Google : on les relit
// (lecture gratuite) pour récupérer ces questions.
export async function ensureQuestions(guide: GuideSummary | null): Promise<GuideSummary | null> {
  if (!guide || guide.questions || !serpmanticsConfigured()) return guide;
  try {
    const fresh = await readGuide(guide.id);
    return fresh ? { ...guide, questions: fresh.questions ?? [] } : guide;
  } catch {
    return guide;
  }
}

// Contrôle de pertinence : sur un mot-clé ambigu (« fip » = la radio), les
// pages qui se classent peuvent parler d'autre chose que d'investissement.
// Gemini garde les termes et concurrents pertinents et, si l'analyse est
// hors sujet, propose une requête précisée.
const CHECK_SCHEMA = {
  type: "object",
  properties: {
    off_topic: { type: "boolean" },
    better_query: { type: "string" },
    relevant_competitors: { type: "array", items: { type: "integer" } },
    irrelevant_terms: { type: "array", items: { type: "string" } },
  },
  required: ["off_topic", "better_query", "relevant_competitors", "irrelevant_terms"],
};

async function checkGuide(guide: GuideSummary, kw: SeoKeyword, subject: string) {
  const prompt = `Site : « Le Non Coté », média français sur l'investissement non coté (private equity, dette privée, FCPI, FIP, fiscalité de l'épargne, gestion de patrimoine).
Mot-clé visé : « ${subject} »${kw.theme ? ` (thème : ${kw.theme})` : ""}.
Une analyse des 10 premiers résultats Google pour la requête « ${guide.query} » a donné :

PAGES (numérotées) :
${guide.competitors.map((c, i) => `${i}. ${c.url} : ${c.title}`).join("\n")}

TERMES RECOMMANDÉS :
${guide.add.map((t) => t.expression).join(", ")}

Réponds en JSON :
- relevant_competitors : numéros des pages qui traitent du sujet tel que l'entend le site (investissement, finance, fiscalité).
- off_topic : true si la MAJORITÉ des pages parle d'autre chose (homonyme : radio, marque, lieu…).
- better_query : si off_topic, une requête Google courte et précise qui lève l'ambiguïté dans le sens du site (ex. « fip fonds d'investissement de proximité ») ; sinon chaîne vide.
- irrelevant_terms : termes de la liste sans rapport avec le sujet du site (recopiés à l'identique).`;
  return geminiJson<{ off_topic: boolean; better_query: string; relevant_competitors: number[]; irrelevant_terms: string[] }>(
    prompt,
    CHECK_SCHEMA,
    { temperature: 0, thinkingBudget: 512 }
  );
}

function applyCheck(guide: GuideSummary, c: Awaited<ReturnType<typeof checkGuide>>, subject: string): GuideSummary {
  const drop = new Set(c.irrelevant_terms.map((t) => t.trim().toLowerCase()));
  const keepIdx = new Set(c.relevant_competitors);
  return {
    ...guide,
    add: guide.add.filter((t) => !drop.has(t.expression.toLowerCase())),
    competitors: guide.competitors.filter((_, i) => keepIdx.has(i)),
    dropped: guide.add.filter((t) => drop.has(t.expression.toLowerCase())).map((t) => t.expression),
    checked: true,
    requested: subject,
  };
}

async function analyse(admin: Admin, draftId: string, query: string, label: string): Promise<GuideSummary> {
  await update(admin, draftId, { status: "guide", step: `${label} (1 à 5\u00a0min)` });
  const id = await createGuide(query);
  await update(admin, draftId, { guide_id: id });
  return waitGuide(id, (n) =>
    update(admin, draftId, {
      step: `${label} (${Math.max(1, Math.round(((n + 1) * 12) / 60))}\u00a0min écoulées, 1 à 5\u00a0min au total)`,
    })
  );
}

export async function loadGuide(admin: Admin, draftId: string, kw: SeoKeyword, subject: string): Promise<GuideSummary> {
  const reuse = await ensureQuestions(await latestGuide(admin, kw.id, subject));
  if (reuse) {
    await update(admin, draftId, { status: "guide", step: "Analyse récente des pages concurrentes réutilisée", guide_id: reuse.id, guide: reuse });
    return reuse;
  }

  // Guide déjà payé mais pas encore contrôlé (brouillons d'avant le contrôle) :
  // on le contrôle plutôt que d'en recréer un.
  const { data: prev } = await admin
    .from("seo_drafts")
    .select("guide")
    .eq("keyword_id", kw.id)
    .not("guide", "is", null)
    .gte("created_at", new Date(Date.now() - GUIDE_REUSE_DAYS * 86400_000).toISOString())
    .order("created_at", { ascending: false })
    .limit(5);
  let guide = ((prev ?? []).map((r) => r.guide as GuideSummary).find((g) => sameQuery(g, subject))) ?? null;
  if (!guide) guide = await analyse(admin, draftId, subject, "Analyse des pages concurrentes");

  await update(admin, draftId, { status: "guide", step: "Contrôle de pertinence de l'analyse (quelques secondes)" });
  let check = await checkGuide(guide, kw, subject);
  if (check.off_topic && check.better_query.trim() && check.better_query.trim().toLowerCase() !== guide.query.toLowerCase()) {
    // Analyse hors sujet (homonyme) : une seule relance avec la requête précisée.
    guide = await analyse(admin, draftId, check.better_query.trim(), `Résultats hors sujet, nouvelle analyse sur «\u00a0${check.better_query.trim()}\u00a0»`);
    check = await checkGuide(guide, kw, subject);
  }
  const checked = applyCheck(guide, check, subject);
  await update(admin, draftId, { guide: checked, guide_id: checked.id });
  return checked;
}

export async function runDraft(draftId: string, keywordId: string): Promise<void> {
  const admin = createAdminClient();
  try {
    const { data: kwRow, error } = await admin
      .from("seo_keywords")
      .select(`${KEYWORD_COLUMNS}, brief`)
      .eq("id", keywordId)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!kwRow) throw new Error("Mot-clé introuvable");
    const kw = kwRow as unknown as SeoKeyword & { brief: Brief | null };

    // 1. Brief (réutilisé, sinon généré)
    let brief = kw.brief;
    if (!brief?.outline?.length) {
      await update(admin, draftId, { status: "writing", step: "Préparation du plan (moins d'une minute)" });
      const setup = await loadSeoSetup(admin);
      brief = await generateBrief(admin, setup.gsc, setup.problems.gsc ?? null, kw, await ensureQuestions(await latestGuide(admin, kw.id)));
      await admin.from("seo_keywords").update({ brief, brief_at: brief.generated_at }).eq("id", kw.id);
    }

    // 2. Analyse sémantique de la requête réellement visée : la requête
    //    précise d'un dossier complémentaire, sinon le mot-clé principal.
    const guide = await loadGuide(admin, draftId, kw, subjectOf(brief, kw));
    const terms = guide.add.slice(0, 80);
    if (!brief.length_range && guide.length?.from) {
      // Brief préparé avant l'analyse : on y reporte la longueur mesurée.
      brief = withLength(brief, guide.length);
      await admin.from("seo_keywords").update({ brief }).eq("id", kw.id);
    }

    // 3. Rédaction partie par partie
    const target = targetWords(brief.word_count, guide.length);
    const n = brief.outline.length;
    const introWords = 150;
    const conclusionWords = 150;
    const perSection = Math.max(180, Math.round((target - introWords - conclusionWords) / Math.max(1, n)));

    const parts: Part[] = [];
    const verify: string[] = [];
    const steps: { kind: "intro" | "section" | "conclusion"; index: number; h2: string | null; words: number }[] = [
      { kind: "intro", index: -1, h2: null, words: introWords },
      ...brief.outline.map((s, i) => ({ kind: "section" as const, index: i, h2: s.h2, words: perSection })),
      { kind: "conclusion", index: -1, h2: "En résumé", words: conclusionWords },
    ];

    for (let i = 0; i < steps.length; i++) {
      const s = steps[i];
      await update(admin, draftId, {
        status: "writing",
        step: typo(`Rédaction ${i + 1}/${steps.length} : ${s.h2 ?? "introduction"} (encore ${remaining(steps.length - i)})`),
      });
      const out = await geminiJson<SectionOut>(
        sectionPrompt({
          brief,
          guide,
          kind: s.kind,
          index: s.index,
          words: s.words,
          stillNeeded: needed(assemble(parts), terms),
          written: parts.map((p) => p.h2 ?? "introduction"),
          usedHtml: assemble(parts),
          caution: kw.caution,
        }),
        SECTION_SCHEMA,
        { model: GEMINI_PRO, temperature: 0.6, thinkingBudget: 1024 }
      );
      parts.push({ h2: s.h2, html: sanitize(out.html ?? "") });
      verify.push(...(out.verify ?? []));
    }

    // 4. Score
    await update(admin, draftId, { status: "scoring", step: "Calcul du score d'optimisation (moins d'une minute)" });
    let html = typoHtml(dedupeLinks(assemble(parts)));
    let score = await scoreContent(guide.id, `<h1>${brief.title}</h1>${html}`);
    let cov = coverage(html, terms);

    // 5. Optimisation (une passe) si le score ou la couverture est insuffisant
    // (seulement sous l'objectif : au-dessus, ajouter des termes mène à la
    // sur-optimisation)
    if (score == null ? cov.missing.length > cov.total * 0.25 : score < TARGET_SCORE) {
      for (let i = 0; i < parts.length; i++) {
        const need = needed(assemble(parts), terms);
        if (!need.length) break;
        await update(admin, draftId, {
          status: "optimizing",
          step: typo(`Optimisation ${i + 1}/${parts.length} : score ${score != null ? Math.round(score) : "?"}, objectif ${TARGET_SCORE} (encore ${remaining(parts.length - i)})`),
        });
        const out = await geminiJson<SectionOut>(optimizePrompt(brief, parts[i].html, need, guide.avoid), SECTION_SCHEMA, {
          model: GEMINI_PRO,
          temperature: 0.4,
          thinkingBudget: 1024,
        });
        const next = sanitize(out.html ?? "");
        // Garde-fou : on refuse une réécriture qui tronque la partie.
        if (wordCount(next) >= wordCount(parts[i].html) * 0.8) {
          parts[i] = { ...parts[i], html: next };
          verify.push(...(out.verify ?? []));
        }
      }
      html = typoHtml(dedupeLinks(assemble(parts)));
      await update(admin, draftId, { status: "scoring", step: "Nouveau calcul du score (moins d'une minute)" });
      score = await scoreContent(guide.id, `<h1>${brief.title}</h1>${html}`);
      cov = coverage(html, terms);
    }

    // 6. Garde-fou sur-optimisation : score au-delà de 100 ou termes nettement
    //    plus répétés que chez les concurrents → une passe d'allègement.
    if ((score != null && score > MAX_SCORE) || cov.excess.length > 0) {
      // Score > 100 sans terme franchement excessif : on vise ceux qui
      // dépassent simplement la borne haute des concurrents.
      const text = norm(plainText(html));
      const excess = cov.excess.length
        ? cov.excess
        : terms
            .map((t) => ({ expression: t.expression, count: countTerm(text, t.expression), to: t.to }))
            .filter((e) => e.to > 0 && e.count > e.to);
      if (excess.length) {
        for (let i = 0; i < parts.length; i++) {
          const local = norm(plainText(parts[i].html));
          const here = excess.filter((e) => countTerm(local, e.expression) > 0);
          if (!here.length) continue;
          await update(admin, draftId, {
            status: "optimizing",
            step: typo(`Allègement des répétitions ${i + 1}/${parts.length} (encore ${remaining(parts.length - i)})`),
          });
          const out = await geminiJson<SectionOut>(trimPrompt(brief, parts[i].html, here), SECTION_SCHEMA, {
            model: GEMINI_PRO,
            temperature: 0.3,
            thinkingBudget: 1024,
          });
          const next = sanitize(out.html ?? "");
          if (wordCount(next) >= wordCount(parts[i].html) * 0.8) parts[i] = { ...parts[i], html: next };
        }
        html = typoHtml(dedupeLinks(assemble(parts)));
        await update(admin, draftId, { status: "scoring", step: "Nouveau calcul du score (moins d'une minute)" });
        score = await scoreContent(guide.id, `<h1>${brief.title}</h1>${html}`);
        cov = coverage(html, terms);
      }
    }

    // 7. Vérification des faits sur le web, AVANT d'afficher le brouillon :
    //    les erreurs sont corrigées dans le texte, seuls les points sans
    //    source sûre restent à vérifier par l'éditeur.
    let facts: FactCheck[] = [];
    try {
      await update(admin, draftId, { status: "scoring", step: "Vérification des chiffres et de la réglementation (1 à 2\u00a0min)" });
      const unique = await uniqueFacts(verify.map((v) => v.trim()).filter(Boolean));
      for (let i = 0; i < unique.length; i += 3) {
        await update(admin, draftId, {
          step: `Vérification des chiffres et de la réglementation ${Math.min(i + 3, unique.length)}/${unique.length}`,
        });
        facts.push(...(await Promise.all(unique.slice(i, i + 3).map(checkFact))));
      }
      const fixes = facts.filter((f) => f.verdict === "corrige");
      if (fixes.length) {
        await update(admin, draftId, { step: "Correction des erreurs trouvées (moins d'une minute)" });
        const fixed = await applyCorrections(parts, fixes);
        parts.splice(0, parts.length, ...fixed);
        html = typoHtml(dedupeLinks(assemble(parts)));
        score = await scoreContent(guide.id, `<h1>${brief.title}</h1>${html}`);
        cov = coverage(html, terms);
      }
    } catch (err) {
      console.error("[seo/draft] vérification des faits:", err);
      facts = verify.map((v) => ({ claim: v, verdict: "incertain" as const, sources: [] }));
    }

    await update(admin, draftId, {
      status: "done",
      step: null,
      title: brief.title,
      content: html,
      word_count: wordCount(html),
      score,
      coverage: cov,
      verify: facts.map((f) => ({ ...f, claim: typo(f.claim), correction: f.correction ? typo(f.correction) : undefined })),
    });
  } catch (err) {
    console.error("[seo/draft] Erreur:", err);
    await update(admin, draftId, {
      status: "error",
      step: null,
      error: publicError(err instanceof Error ? err.message : "Erreur inconnue"),
    });
  }
}
