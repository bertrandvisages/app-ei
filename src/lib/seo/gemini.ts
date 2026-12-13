// Appel Gemini en JSON structuré (responseSchema), commun au brief et à la
// rédaction assistée.

export const GEMINI_FLASH = "gemini-2.5-flash";
export const GEMINI_PRO = "gemini-2.5-pro";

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
  const model = opts.model ?? GEMINI_FLASH;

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
          thinkingConfig: { thinkingBudget: opts.thinkingBudget ?? 2048 },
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
