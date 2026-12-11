import { createSign } from "node:crypto";

// Accès serveur aux API Google (Search Console + GA4 Data API) via un compte
// de service. Pas de SDK : on signe nous-mêmes le JWT (RS256) et on l'échange
// contre un access token OAuth, mis en cache en mémoire jusqu'à expiration.
//
// Env vars (Runtime, Coolify) :
//   - GOOGLE_SERVICE_ACCOUNT_JSON : le fichier JSON de la clé du compte de
//     service, collé tel quel OU encodé en base64 (plus sûr dans Coolify, qui
//     peut abîmer les retours à la ligne de la clé privée).
//   - GSC_SITE_URL : la propriété Search Console, ex. « sc-domain:lenoncote.fr »
//     (propriété domaine) ou « https://www.lenoncote.fr/ » (préfixe d'URL).
//   - GA4_PROPERTY_ID : l'ID NUMÉRIQUE de la propriété GA4 (Admin → Paramètres
//     de la propriété), pas l'ID de mesure « G-… ».

const SCOPES = [
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/analytics.readonly",
].join(" ");

type ServiceAccount = { client_email: string; private_key: string };

export type SeoConfigStatus = {
  configured: boolean;
  missing: string[];
  serviceAccountEmail: string | null;
  gscSiteUrl: string | null;
  ga4PropertyId: string | null;
};

function readServiceAccount(): ServiceAccount | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;
  const candidates = [raw];
  if (!raw.startsWith("{")) {
    try {
      candidates.push(Buffer.from(raw, "base64").toString("utf8"));
    } catch {
      // pas du base64 : on s'en tient au brut
    }
  }
  for (const text of candidates) {
    try {
      const parsed = JSON.parse(text) as Partial<ServiceAccount>;
      if (parsed.client_email && parsed.private_key) {
        return {
          client_email: parsed.client_email,
          // Coolify / .env transforment parfois les vrais retours à la ligne
          // en « \n » littéraux : on les restaure.
          private_key: parsed.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      // candidat suivant
    }
  }
  return null;
}

export function getSeoConfig(): SeoConfigStatus {
  const sa = readServiceAccount();
  const gscSiteUrl = process.env.GSC_SITE_URL?.trim() || null;
  const ga4PropertyId = process.env.GA4_PROPERTY_ID?.trim() || null;
  const missing: string[] = [];
  if (!sa) missing.push("GOOGLE_SERVICE_ACCOUNT_JSON");
  if (!gscSiteUrl) missing.push("GSC_SITE_URL");
  if (!ga4PropertyId) missing.push("GA4_PROPERTY_ID");
  return {
    configured: missing.length === 0,
    missing,
    serviceAccountEmail: sa?.client_email ?? null,
    gscSiteUrl,
    ga4PropertyId,
  };
}

function base64url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=+$/, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

let cachedToken: { token: string; expiresAt: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.token;
  }
  const sa = readServiceAccount();
  if (!sa) throw new Error("GOOGLE_SERVICE_ACCOUNT_JSON absent ou illisible");

  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: SCOPES,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const signature = base64url(signer.sign(sa.private_key));

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${header}.${claims}.${signature}`,
    }),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as {
    access_token?: string;
    expires_in?: number;
    error_description?: string;
    error?: string;
  };
  if (!res.ok || !data.access_token) {
    throw new Error(
      `Authentification Google refusée : ${data.error_description ?? data.error ?? res.status}`
    );
  }
  cachedToken = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return data.access_token;
}

// Erreur Google avec un message exploitable par l'admin (le plus fréquent :
// le compte de service n'a pas été ajouté à la propriété → 403).
export class GoogleApiError extends Error {
  status: number;
  constructor(service: string, status: number, message: string) {
    const hint =
      status === 403
        ? ` (le compte de service n'a probablement pas accès à la propriété ${service})`
        : "";
    super(`${service} : ${message}${hint}`);
    this.status = status;
  }
}

async function googlePost<T>(service: string, url: string, body: unknown): Promise<T> {
  const token = await getAccessToken();
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as T & {
    error?: { message?: string };
  };
  if (!res.ok) {
    throw new GoogleApiError(service, res.status, data.error?.message ?? `HTTP ${res.status}`);
  }
  return data;
}

// ---------------------------------------------------------------- Search Console

export type GscRow = {
  keys?: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

export type GscQuery = {
  startDate: string;
  endDate: string;
  dimensions?: ("date" | "query" | "page" | "country" | "device")[];
  filters?: {
    dimension: "query" | "page";
    // includingRegex : syntaxe RE2 (cf. src/lib/seo/match.ts)
    operator: "equals" | "contains" | "includingRegex";
    expression: string;
  }[];
  rowLimit?: number;
};

export async function gscQuery(q: GscQuery): Promise<GscRow[]> {
  const site = process.env.GSC_SITE_URL?.trim();
  if (!site) throw new Error("GSC_SITE_URL manquant");
  const data = await googlePost<{ rows?: GscRow[] }>(
    "Search Console",
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    {
      startDate: q.startDate,
      endDate: q.endDate,
      dimensions: q.dimensions ?? [],
      dimensionFilterGroups: q.filters?.length ? [{ filters: q.filters }] : undefined,
      rowLimit: q.rowLimit ?? 1000,
      // Inclut les chiffres des derniers jours, encore provisoires : le cron
      // les réécrit ensuite avec les valeurs consolidées.
      dataState: "all",
    }
  );
  return data.rows ?? [];
}

// ---------------------------------------------------------------- GA4

export type Ga4Report = {
  rows?: {
    dimensionValues?: { value: string }[];
    metricValues?: { value: string }[];
  }[];
};

export async function ga4RunReport(body: {
  dateRanges: { startDate: string; endDate: string }[];
  dimensions?: { name: string }[];
  metrics: { name: string }[];
  orderBys?: unknown[];
  limit?: number;
}): Promise<Ga4Report> {
  const property = process.env.GA4_PROPERTY_ID?.trim();
  if (!property) throw new Error("GA4_PROPERTY_ID manquant");
  return googlePost<Ga4Report>(
    "Google Analytics",
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(property)}:runReport`,
    body
  );
}

// ---------------------------------------------------------------- Dates

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return isoDate(d);
}

export const ALLOWED_PERIODS = [7, 28, 90, 365] as const;

// Période courante = les `days` derniers jours jusqu'à hier inclus ;
// période précédente = les `days` jours d'avant (pour les écarts).
export function periodRanges(daysParam: string | null) {
  const n = Number(daysParam);
  const days = (ALLOWED_PERIODS as readonly number[]).includes(n) ? n : 28;
  const end = addDays(isoDate(new Date()), -1);
  const start = addDays(end, -(days - 1));
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -(days - 1));
  return { days, start, end, prevStart, prevEnd };
}
