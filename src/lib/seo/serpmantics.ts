// SERPmantics (optimisation sémantique) via son serveur MCP en JSON-RPC,
// comme l'outil du blog BSA (site-bsa/blog-kit/tools/serpmantics.py).
//
// Règle : guide + score UNIQUEMENT. Les outils à jetons IA (plan, meta,
// intention, liens internes, EEAT) sont payants et refusés ici : le brief les
// produit déjà avec Gemini. create_score est gratuit.

const URL_MCP = "https://app.serpmantics.com/api/v1/mcp";
const FORBIDDEN = new Set([
  "create_outline",
  "create_meta",
  "create_intent",
  "create_internal_links",
  "create_eeat",
  "create_eeat_competitors",
]);

export function serpmanticsConfigured(): boolean {
  return !!process.env.SERPMANTICS_API_KEY;
}

// Le texte renvoyé peut contenir des caractères de contrôle bruts dans les
// chaînes (JSON.parse les refuse) : on les remplace par des espaces.
function parseLoose<T>(text: string): T {
  return JSON.parse(text.replace(/[\u0000-\u001f]+/g, " ")) as T;
}

async function call<T>(tool: string, args: Record<string, unknown>): Promise<T> {
  if (FORBIDDEN.has(tool)) throw new Error(`Outil SERPmantics interdit (jetons IA payants) : ${tool}`);
  const key = process.env.SERPMANTICS_API_KEY;
  if (!key) throw new Error("SERPMANTICS_API_KEY non configurée dans Coolify");

  const res = await fetch(URL_MCP, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: tool, arguments: args } }),
    signal: AbortSignal.timeout(180_000),
  });
  const raw = await res.text();
  if (!res.ok) throw new Error(`SERPmantics ${res.status} : ${raw.slice(0, 200)}`);

  // Réponse JSON directe, ou flux SSE (« data: {…} »).
  const body = raw.trimStart().startsWith("{")
    ? raw
    : raw
        .split("\n")
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5))
        .join("");
  type Rpc = { error?: { message?: string }; result?: { isError?: boolean; content?: { text?: string }[] } };
  const rpc = parseLoose<Rpc>(body);
  if (rpc.error) throw new Error(`SERPmantics : ${rpc.error.message ?? "erreur"}`);
  const text = (rpc.result?.content ?? []).map((c) => c.text ?? "").join("");
  if (rpc.result?.isError) throw new Error(`SERPmantics ${tool} : ${text.slice(0, 300)}`);
  return parseLoose<T>(text);
}

// ------------------------------------------------------------------ guide

export type Range = { from: number; to: number };
export type GuideTerm = { expression: string; from: number; to: number };
export type Competitor = { url: string; position: number; title: string; headings: { hn: number; text: string }[]; length: number };

// Extrait utile d'un guide (le guide complet pèse plusieurs centaines de Ko).
export type GuideSummary = {
  id: string;
  query: string;
  length: Range;
  headings: Range;
  add: GuideTerm[];
  avoid: string[];
  competitors: Competitor[];
  // Contrôle de pertinence passé (termes et concurrents hors sujet retirés,
  // cf. checkGuide dans draft.ts). Seuls les guides contrôlés sont utilisés.
  checked?: boolean;
  // Termes retirés car hors sujet (pour l'affichage et le débogage).
  dropped?: string[];
  // « Autres questions posées » affichées par Google sur la requête.
  questions?: string[];
  // Requête demandée (la requête analysée peut avoir été précisée ensuite).
  requested?: string;
};

type RawGuide = {
  guide?: {
    id: string;
    query: string;
    isReady?: boolean;
    guide?: {
      structure?: { length?: Range; headings?: Range };
      add?: GuideTerm[];
      avoid?: { expression: string }[];
    };
    serpQuestions?: { question?: string }[];
    topSERPResultsDetails?: {
      url: string;
      position: number;
      structure?: { length?: number };
      headingsMeta?: { title?: string; headings?: { hn: number; text: string }[] };
    }[];
  };
};

export async function createGuide(query: string): Promise<string> {
  const out = await call<{ guides?: { id: string }[] }>("create_guides", { queries: [query], lang: "fr-fr" });
  const id = out.guides?.[0]?.id;
  if (!id) throw new Error("SERPmantics n'a pas renvoyé d'identifiant de guide");
  return id;
}

// null tant que l'analyse n'est pas terminée.
export async function readGuide(id: string): Promise<GuideSummary | null> {
  const raw = await call<RawGuide>("get_guide", { id });
  const g = raw.guide;
  const st = g?.guide?.structure;
  if (!g || !st?.length) return null;
  return {
    id: g.id,
    query: g.query,
    length: st.length,
    headings: st.headings ?? { from: 0, to: 0 },
    add: (g.guide?.add ?? []).map((t) => ({ expression: t.expression, from: t.from, to: t.to })),
    avoid: (g.guide?.avoid ?? []).map((t) => t.expression),
    questions: [...new Set((g.serpQuestions ?? []).map((q) => (q.question ?? "").trim()).filter(Boolean))].slice(0, 20),
    competitors: (g.topSERPResultsDetails ?? [])
      .sort((a, b) => a.position - b.position)
      .slice(0, 10)
      .map((r) => ({
        url: r.url,
        position: r.position,
        title: r.headingsMeta?.title ?? "",
        length: r.structure?.length ?? 0,
        headings: (r.headingsMeta?.headings ?? []).filter((h) => h.hn <= 3).slice(0, 30),
      })),
  };
}

// Crée le guide puis attend la fin de l'analyse (une à quelques minutes).
export async function waitGuide(id: string, onTick?: (n: number) => Promise<void>): Promise<GuideSummary> {
  for (let i = 0; i < 40; i++) {
    const g = await readGuide(id);
    if (g) return g;
    await onTick?.(i);
    await new Promise((r) => setTimeout(r, 12_000));
  }
  throw new Error("Le guide SERPmantics n'est pas prêt après 8 minutes : relancez plus tard.");
}

// ------------------------------------------------------------------ score

export async function scoreContent(guideId: string, html: string): Promise<number | null> {
  const out = await call<{ contentAnalysis?: { score?: number } }>("create_score", {
    guideId,
    content: html,
    saveToGuide: true,
  });
  return typeof out.contentAnalysis?.score === "number" ? out.contentAnalysis.score : null;
}
