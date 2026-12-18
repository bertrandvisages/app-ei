import { createAdminClient } from "@/lib/supabase/admin";

// Accès serveur aux API Google (Search Console, GA4 Data API, GA Admin API)
// via OAuth : un ou plusieurs comptes Google sont connectés depuis l'onglet
// « Connexion » du module SEO. On stocke leur refresh token (table
// seo_google_accounts) et on l'échange contre un access token, mis en cache
// en mémoire jusqu'à expiration. Pas de SDK, uniquement fetch.
//
// Env vars (Runtime, Coolify) — le client OAuth « Application Web » créé dans
// Google Cloud :
//   - GOOGLE_OAUTH_CLIENT_ID
//   - GOOGLE_OAUTH_CLIENT_SECRET
//   - GOOGLE_OAUTH_REDIRECT_URI (facultatif) : sinon déduite de l'hôte de la
//     requête, ex. https://dash.lenoncote.fr/api/seo/google/callback
//
// Le choix des propriétés (Search Console, GA4) se fait dans le dashboard
// (table seo_settings), pas en variable d'environnement.

type Admin = ReturnType<typeof createAdminClient>;

export const SCOPE_GSC = "https://www.googleapis.com/auth/webmasters.readonly";
export const SCOPE_GA = "https://www.googleapis.com/auth/analytics.readonly";
const OAUTH_SCOPES = ["openid", "email", SCOPE_GSC, SCOPE_GA];

export function oauthClient(): { id: string; secret: string } | null {
  const id = process.env.GOOGLE_OAUTH_CLIENT_ID?.trim();
  const secret = process.env.GOOGLE_OAUTH_CLIENT_SECRET?.trim();
  return id && secret ? { id, secret } : null;
}

// Origine publique du dashboard. Derrière Coolify/Traefik, request.url vaut
// l'adresse interne du conteneur : on se fie aux en-têtes transmis.
export function publicOrigin(request: Request): string {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "localhost:3001";
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const proto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ?? (local ? "http" : "https");
  return `${proto}://${host}`;
}

export function redirectUri(request: Request): string {
  return process.env.GOOGLE_OAUTH_REDIRECT_URI?.trim() || `${publicOrigin(request)}/api/seo/google/callback`;
}

export function buildAuthUrl(state: string, redirect: string): string {
  const client = oauthClient();
  if (!client) throw new Error("GOOGLE_OAUTH_CLIENT_ID / GOOGLE_OAUTH_CLIENT_SECRET manquants");
  const params = new URLSearchParams({
    client_id: client.id,
    redirect_uri: redirect,
    response_type: "code",
    scope: OAUTH_SCOPES.join(" "),
    // offline + consent : garantit un refresh token à chaque connexion.
    access_type: "offline",
    prompt: "consent select_account",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

type TokenResponse = {
  access_token?: string;
  refresh_token?: string;
  id_token?: string;
  scope?: string;
  expires_in?: number;
  error?: string;
  error_description?: string;
};

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
    cache: "no-store",
  });
  return (await res.json().catch(() => ({}))) as TokenResponse;
}

// Échange du code d'autorisation (callback OAuth).
export async function exchangeCode(code: string, redirect: string) {
  const client = oauthClient();
  if (!client) throw new Error("Client OAuth Google non configuré");
  const data = await tokenRequest({
    grant_type: "authorization_code",
    code,
    client_id: client.id,
    client_secret: client.secret,
    redirect_uri: redirect,
  });
  if (!data.refresh_token || !data.id_token) {
    throw new Error(`Google n'a pas renvoyé d'autorisation exploitable : ${data.error_description ?? data.error ?? "réponse incomplète"}`);
  }
  // id_token reçu directement de Google en HTTPS : on lit l'e-mail sans
  // revérifier la signature.
  const payload = JSON.parse(Buffer.from(data.id_token.split(".")[1], "base64url").toString("utf8")) as {
    email?: string;
  };
  if (!payload.email) throw new Error("Adresse e-mail du compte Google introuvable");
  return { email: payload.email.toLowerCase(), refreshToken: data.refresh_token, scope: data.scope ?? "" };
}

export async function revokeToken(refreshToken: string): Promise<void> {
  await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(refreshToken)}`, {
    method: "POST",
    cache: "no-store",
  }).catch(() => {});
}

export function missingScopes(scope: string | null): string[] {
  const granted = new Set((scope ?? "").split(/\s+/));
  const out: string[] = [];
  if (!granted.has(SCOPE_GSC)) out.push("Search Console");
  if (!granted.has(SCOPE_GA)) out.push("Google Analytics");
  return out;
}

// ---------------------------------------------------------------- Comptes et réglages

export type GoogleTarget = { accountId: string; email: string; refreshToken: string };
export type GscTarget = GoogleTarget & { siteUrl: string };
export type Ga4Target = GoogleTarget & { propertyId: string; propertyName: string | null };

export type PublicAccount = {
  id: string;
  google_email: string;
  connected_at: string;
  missingScopes: string[];
};

export type SeoSetup = {
  oauthConfigured: boolean;
  accounts: PublicAccount[];
  gsc: GscTarget | null;
  ga4: Ga4Target | null;
  settings: {
    gsc_account_id: string | null;
    gsc_site_url: string | null;
    ga4_account_id: string | null;
    ga4_property_id: string | null;
    ga4_property_name: string | null;
  };
  // Ce qui manque, en clair, pour l'affichage.
  problems: { gsc: string | null; ga4: string | null };
};

type AccountRow = { id: string; google_email: string; refresh_token: string; scope: string | null; connected_at: string };

export async function loadSeoSetup(admin: Admin = createAdminClient()): Promise<SeoSetup> {
  const [{ data: accounts, error: accError }, { data: settings, error: setError }] = await Promise.all([
    admin.from("seo_google_accounts").select("id, google_email, refresh_token, scope, connected_at").order("connected_at"),
    admin
      .from("seo_settings")
      .select("gsc_account_id, gsc_site_url, ga4_account_id, ga4_property_id, ga4_property_name")
      .eq("id", 1)
      .maybeSingle(),
  ]);
  if (accError) throw new Error(`seo_google_accounts : ${accError.message}`);
  if (setError) throw new Error(`seo_settings : ${setError.message}`);

  const rows = (accounts ?? []) as AccountRow[];
  const s = settings ?? {
    gsc_account_id: null,
    gsc_site_url: null,
    ga4_account_id: null,
    ga4_property_id: null,
    ga4_property_name: null,
  };
  const target = (id: string | null): GoogleTarget | null => {
    const a = rows.find((r) => r.id === id);
    return a ? { accountId: a.id, email: a.google_email, refreshToken: a.refresh_token } : null;
  };
  const gscAcc = target(s.gsc_account_id);
  const ga4Acc = target(s.ga4_account_id);
  const oauthConfigured = oauthClient() !== null;

  const problem = (acc: GoogleTarget | null, value: string | null, what: string) =>
    !oauthConfigured
      ? "Client OAuth Google non configuré dans Coolify"
      : rows.length === 0
        ? "Aucun compte Google connecté"
        : !acc || !value
          ? `Aucune propriété ${what} choisie`
          : null;

  return {
    oauthConfigured,
    accounts: rows.map((r) => ({
      id: r.id,
      google_email: r.google_email,
      connected_at: r.connected_at,
      missingScopes: missingScopes(r.scope),
    })),
    gsc: oauthConfigured && gscAcc && s.gsc_site_url ? { ...gscAcc, siteUrl: s.gsc_site_url } : null,
    ga4:
      oauthConfigured && ga4Acc && s.ga4_property_id
        ? { ...ga4Acc, propertyId: s.ga4_property_id, propertyName: s.ga4_property_name }
        : null,
    settings: s,
    problems: {
      gsc: problem(gscAcc, s.gsc_site_url, "Search Console"),
      ga4: problem(ga4Acc, s.ga4_property_id, "GA4"),
    },
  };
}

// ---------------------------------------------------------------- Appels API

const tokenCache = new Map<string, { token: string; expiresAt: number }>();

// Erreur Google avec un message exploitable par l'admin.
export class GoogleApiError extends Error {
  status: number;
  constructor(service: string, status: number, message: string) {
    const hint =
      status === 403
        ? ` (ce compte Google n'a pas accès à cette propriété ${service}, ou l'API n'est pas activée dans Google Cloud)`
        : "";
    super(`${service} : ${message}${hint}`);
    this.status = status;
  }
}

async function accessToken(t: GoogleTarget): Promise<string> {
  const key = `${t.accountId}:${t.refreshToken.slice(-12)}`;
  const cached = tokenCache.get(key);
  if (cached && cached.expiresAt > Date.now() + 60_000) return cached.token;
  const client = oauthClient();
  if (!client) throw new Error("Client OAuth Google non configuré");
  const data = await tokenRequest({
    grant_type: "refresh_token",
    refresh_token: t.refreshToken,
    client_id: client.id,
    client_secret: client.secret,
  });
  if (!data.access_token) {
    if (data.error === "invalid_grant") {
      throw new GoogleApiError(
        "Google",
        401,
        `la connexion du compte ${t.email} a expiré ou a été révoquée : reconnectez-le dans l'onglet Connexion`
      );
    }
    throw new GoogleApiError("Google", 401, data.error_description ?? data.error ?? "authentification refusée");
  }
  tokenCache.set(key, { token: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 });
  return data.access_token;
}

async function googleFetch<T>(service: string, t: GoogleTarget, url: string, body?: unknown): Promise<T> {
  const token = await accessToken(t);
  const res = await fetch(url, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) {
    throw new GoogleApiError(service, res.status, data.error?.message ?? `HTTP ${res.status}`);
  }
  return data;
}

// ---------------------------------------------------------------- Listes (onglet Connexion)

export async function listGscSites(t: GoogleTarget): Promise<{ siteUrl: string; permissionLevel: string }[]> {
  const data = await googleFetch<{ siteEntry?: { siteUrl: string; permissionLevel: string }[] }>(
    "Search Console",
    t,
    "https://searchconsole.googleapis.com/webmasters/v3/sites"
  );
  return (data.siteEntry ?? [])
    .filter((s) => s.permissionLevel !== "siteUnverifiedUser")
    .sort((a, b) => a.siteUrl.localeCompare(b.siteUrl));
}

export async function listGa4Properties(
  t: GoogleTarget
): Promise<{ propertyId: string; propertyName: string; accountName: string }[]> {
  const out: { propertyId: string; propertyName: string; accountName: string }[] = [];
  let pageToken: string | undefined;
  do {
    const data = await googleFetch<{
      accountSummaries?: { displayName: string; propertySummaries?: { property: string; displayName: string }[] }[];
      nextPageToken?: string;
    }>(
      "Google Analytics Admin",
      t,
      `https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200${pageToken ? `&pageToken=${pageToken}` : ""}`
    );
    for (const acc of data.accountSummaries ?? []) {
      for (const p of acc.propertySummaries ?? []) {
        out.push({
          propertyId: p.property.replace(/^properties\//, ""),
          propertyName: p.displayName,
          accountName: acc.displayName,
        });
      }
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return out;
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

export async function gscQuery(gsc: GscTarget, q: GscQuery): Promise<GscRow[]> {
  const data = await googleFetch<{ rows?: GscRow[] }>(
    "Search Console",
    gsc,
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(gsc.siteUrl)}/searchAnalytics/query`,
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

export async function ga4RunReport(
  ga4: Ga4Target,
  body: {
    dateRanges: { startDate: string; endDate: string }[];
    dimensions?: { name: string }[];
    metrics: { name: string }[];
    orderBys?: unknown[];
    dimensionFilter?: unknown;
    limit?: number;
  }
): Promise<Ga4Report> {
  return googleFetch<Ga4Report>(
    "Google Analytics",
    ga4,
    `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(ga4.propertyId)}:runReport`,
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
