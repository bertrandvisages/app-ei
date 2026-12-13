// Appel Gemini en JSON structuré (responseSchema), commun au brief et à la
// rédaction assistée.

export const GEMINI_FLASH = "gemini-2.5-flash";
// Rédaction : le meilleur modèle disponible pour ce compte, puis repli. Google
// retire les anciens modèles aux nouveaux comptes (404 « no longer
// available ») : on passe alors au suivant de la liste. GEMINI_WRITER_MODEL
// (Coolify) permet d'en imposer un sans redéployer de code.
export const GEMINI_PRO = "writer";
const WRITER_CHAIN = [process.env.GEMINI_WRITER_MODEL, "gemini-3.8-flash", GEMINI_FLASH].filter(Boolean) as string[];

type Resp = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
};

export async function geminiJson<T>(
  prompt: string,
  schema: object,
  opts: { model?: string; temperature?: number; thinkingBudget?: number; maxOutputTokens?: number } = {}
): Promise<T> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY non configurée côté serveur");
  const chain = opts.model === GEMINI_PRO ? WRITER_CHAIN : [opts.model ?? GEMINI_FLASH];
  let lastError: Error | null = null;
  for (const model of chain) {
    try {
      return await callModel<T>(apiKey, model, prompt, schema, opts);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // Modèle retiré (404) ou réglage refusé par ce modèle (400) : on essaie
      // le suivant. Autre erreur : on arrête.
      if (!/^Gemini (404|400)\b/.test(lastError.message) || model === chain.at(-1)) throw lastError;
      console.warn(`[gemini] ${model} indisponible, repli sur le modèle suivant`);
    }
  }
  throw lastError ?? new Error("Aucun modèle Gemini disponible");
}

async function callModel<T>(
  apiKey: string,
  model: string,
  prompt: string,
  schema: object,
  opts: { temperature?: number; thinkingBudget?: number; maxOutputTokens?: number }
): Promise<T> {
  let res: Response | null = null;
  // 2 tentatives : Gemini renvoie parfois 429/503 sous charge.
  for (let attempt = 0; attempt < 2; attempt++) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: opts.temperature ?? 0.4,
          maxOutputTokens: opts.maxOutputTokens ?? 16384,
          // thinkingBudget est propre aux modèles 2.5 (les suivants ont leur
          // propre réglage par défaut).
          ...(model.startsWith("gemini-2.5") ? { thinkingConfig: { thinkingBudget: opts.thinkingBudget ?? 2048 } } : {}),
          responseMimeType: "application/json",
          responseSchema: schema,
        },
      }),
    });
    if (res.ok || (res.status !== 429 && res.status !== 503)) break;
    await new Promise((r) => setTimeout(r, 5000));
  }
  if (!res || !res.ok) {
    const text = res ? await res.text().catch(() => "") : "";
    throw new Error(`Gemini ${res?.status ?? "?"} : ${text.slice(0, 200)}`);
  }
  const data = (await res.json()) as Resp;
  const cand = data.candidates?.[0];
  const raw = (cand?.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("")
    .trim();
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(
      cand?.finishReason === "MAX_TOKENS" ? "Réponse Gemini tronquée, relancez." : "Réponse Gemini illisible."
    );
  }
}

// ------------------------------------------------------------------ recherche web

export type WebSource = { url: string; title: string };

type GroundedResp = Resp & {
  candidates?: {
    groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] };
  }[];
};

// Appel avec l'outil « recherche Google » : Gemini consulte de vraies pages
// avant de répondre et renvoie ses sources. La sortie JSON stricte n'est pas
// compatible avec cet outil : on demande du JSON dans le texte et on l'extrait.
export async function geminiGrounded<T>(prompt: string, model = GEMINI_FLASH): Promise<{ data: T; sources: WebSource[] }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY non configurée côté serveur");
  let res: Response | null = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "x-goog-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0 },
      }),
    });
    if (res.ok || (res.status !== 429 && res.status !== 503)) break;
    await new Promise((r) => setTimeout(r, 5000));
  }
  if (!res || !res.ok) {
    const text = res ? await res.text().catch(() => "") : "";
    throw new Error(`Gemini ${res?.status ?? "?"} : ${text.slice(0, 200)}`);
  }
  const body = (await res.json()) as GroundedResp;
  const cand = body.candidates?.[0];
  const raw = (cand?.content?.parts ?? [])
    .filter((p) => !p.thought && typeof p.text === "string")
    .map((p) => p.text)
    .join("");
  const json = raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1);
  let data: T;
  try {
    data = JSON.parse(json) as T;
  } catch {
    throw new Error("Réponse Gemini illisible (vérification).");
  }
  const seen = new Set<string>();
  const sources: WebSource[] = [];
  for (const c of cand?.groundingMetadata?.groundingChunks ?? []) {
    const url = c.web?.uri;
    if (!url || seen.has(url)) continue;
    seen.add(url);
    sources.push({ url, title: c.web?.title ?? url });
  }
  return { data, sources: sources.slice(0, 3) };
}
