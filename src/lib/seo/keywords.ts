import { canSeo } from "@/lib/roles";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { addDays, gscQuery, isoDate, type GscTarget } from "@/lib/seo/google";
import { gscFilterFor, type MatchType } from "@/lib/seo/match";

export { normalizeKeyword, type MatchType } from "@/lib/seo/match";

// Colonnes éditoriales du tableau de mots-clés (import CSV).
export const EDITORIAL_FIELDS = [
  "section",
  "theme",
  "popularity",
  "variant_of",
  "caution",
  "seed_keyword",
  "monthly_volume",
  "cpc",
  "competition",
  "remark",
] as const;

export const KEYWORD_COLUMNS = [
  "id",
  "keyword",
  "label",
  "match_type",
  "target_url",
  "notes",
  "last_synced_at",
  "created_at",
  ...EDITORIAL_FIELDS,
  "top_page",
  "top_page_clicks",
  "top_page_impressions",
  "top_page_position",
  "ranking_pages",
].join(", ");

export type SeoKeyword = {
  id: string;
  keyword: string;
  label: string | null;
  match_type: MatchType;
  target_url: string | null;
  notes: string | null;
  last_synced_at: string | null;
  created_at: string;
  section: string | null;
  theme: string | null;
  popularity: string | null;
  variant_of: string | null;
  caution: string | null;
  seed_keyword: string | null;
  monthly_volume: number | null;
  cpc: number | null;
  competition: number | null;
  remark: string | null;
  // Page que Google affiche le plus sur ce mot-clé (90 derniers jours).
  top_page: string | null;
  top_page_clicks: number | null;
  top_page_impressions: number | null;
  top_page_position: number | null;
  ranking_pages: number | null;
};

export type DailyRow = {
  keyword_id: string;
  date: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
};

type Admin = ReturnType<typeof createAdminClient>;

// Contrôle commun aux routes SEO : utilisateur connecté ET rôle autorisé.
// Renvoie une NextResponse d'erreur, ou null si l'accès est autorisé.
async function requireRole(allowed: (role: string | undefined) => boolean): Promise<NextResponse | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "Configuration serveur incomplète." }, { status: 500 });
  }
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!allowed(profile?.role)) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  return null;
}

// Module SEO : admin ou éditeur SEO.
export const requireSeo = () => requireRole(canSeo);

// Comptes Google (connexion, choix des propriétés) : admin seulement.
export const requireAdmin = () => requireRole((r) => r === "admin");

export async function currentUserId(): Promise<string | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

// Supabase self-host plafonne chaque SELECT à 1000 lignes : on pagine.
export async function fetchDailyRows(
  admin: Admin,
  from: string,
  to: string,
  keywordIds?: string[]
): Promise<DailyRow[]> {
  const out: DailyRow[] = [];
  const PAGE = 1000;
  for (let offset = 0; ; offset += PAGE) {
    let q = admin
      .from("seo_keyword_daily")
      .select("keyword_id, date, clicks, impressions, ctr, position")
      .gte("date", from)
      .lte("date", to)
      .order("date", { ascending: true })
      .order("keyword_id", { ascending: true })
      .range(offset, offset + PAGE - 1);
    if (keywordIds) q = q.in("keyword_id", keywordIds);
    const { data, error } = await q;
    if (error) throw new Error(`seo_keyword_daily : ${error.message}`);
    out.push(...((data ?? []) as DailyRow[]));
    if (!data || data.length < PAGE) break;
  }
  return out;
}

export type Aggregate = {
  clicks: number;
  impressions: number;
  ctr: number | null;
  position: number | null;
};

// Agrège des jours : sommes pour clics/impressions, CTR recalculé, position
// moyenne pondérée par les impressions (comme le fait Search Console).
export function aggregate(rows: DailyRow[]): Aggregate {
  let clicks = 0;
  let impressions = 0;
  let weighted = 0;
  for (const r of rows) {
    clicks += r.clicks;
    impressions += r.impressions;
    weighted += r.position * r.impressions;
  }
  return {
    clicks,
    impressions,
    ctr: impressions > 0 ? clicks / impressions : null,
    position: impressions > 0 ? weighted / impressions : null,
  };
}

// Recharge depuis Search Console l'historique quotidien d'un mot-clé entre
// deux dates (bornes incluses) et l'écrit dans seo_keyword_daily (upsert).
export async function syncKeyword(
  admin: Admin,
  gsc: GscTarget,
  kw: Pick<SeoKeyword, "id" | "keyword" | "match_type">,
  startDate: string,
  endDate: string
): Promise<number> {
  const rows = await gscQuery(gsc, {
    startDate,
    endDate,
    dimensions: ["date"],
    filters: [{ dimension: "query", ...gscFilterFor(kw.keyword, kw.match_type) }],
    rowLimit: 25000,
  });
  const records: DailyRow[] = rows
    .filter((r) => r.keys?.[0])
    .map((r) => ({
      keyword_id: kw.id,
      date: r.keys![0],
      clicks: Math.round(r.clicks),
      impressions: Math.round(r.impressions),
      ctr: r.ctr,
      position: r.position,
    }));
  for (let i = 0; i < records.length; i += 500) {
    const { error } = await admin
      .from("seo_keyword_daily")
      .upsert(records.slice(i, i + 500), { onConflict: "keyword_id,date" });
    if (error) throw new Error(`upsert historique « ${kw.keyword} » : ${error.message}`);
  }

  // Page qui se positionne : sur 90 jours (assez pour les mots-clés peu
  // recherchés), celle qui rapporte le plus de clics, puis d'impressions.
  const pages = await gscQuery(gsc, {
    startDate: addDays(endDate, -89),
    endDate,
    dimensions: ["page"],
    filters: [{ dimension: "query", ...gscFilterFor(kw.keyword, kw.match_type) }],
    rowLimit: 50,
  });
  const top = [...pages].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions)[0];

  await admin
    .from("seo_keywords")
    .update({
      last_synced_at: new Date().toISOString(),
      top_page: top?.keys?.[0] ?? null,
      top_page_clicks: top ? Math.round(top.clicks) : null,
      top_page_impressions: top ? Math.round(top.impressions) : null,
      top_page_position: top ? top.position : null,
      ranking_pages: pages.length,
    })
    .eq("id", kw.id);
  return records.length;
}

// Search Console conserve 16 mois : c'est le rattrapage fait à l'ajout.
export function backfillRange() {
  const end = addDays(isoDate(new Date()), -1);
  return { start: addDays(end, -486), end };
}

// Synchro de tous les mots-clés. Par défaut les 10 derniers jours (Search
// Console consolide ses chiffres avec 2-3 jours de retard) ; `full` refait
// les 16 mois (utile si le cron a été coupé longtemps).
export async function syncAll(admin: Admin, gsc: GscTarget, full = false) {
  const { data, error } = await admin
    .from("seo_keywords")
    .select("id, keyword, match_type, last_synced_at");
  if (error) throw new Error(`seo_keywords : ${error.message}`);
  const all = (data ?? []) as Pick<SeoKeyword, "id" | "keyword" | "match_type" | "last_synced_at">[];
  const end = addDays(isoDate(new Date()), -1);
  const recentStart = addDays(end, -9);
  const backfillStart = backfillRange().start;
  // Jamais synchronisés (ex. importés avant la connexion Google) : 16 mois.
  const fresh = full ? all : all.filter((k) => !k.last_synced_at);
  const known = full ? [] : all.filter((k) => k.last_synced_at);
  const results = [
    ...(await syncMany(admin, gsc, fresh, backfillStart, end)),
    ...(await syncMany(admin, gsc, known, recentStart, end)),
  ];
  return {
    keywords: results.length,
    backfilled: fresh.length,
    failed: results.filter((r) => r.error),
    start: full ? backfillStart : recentStart,
    end,
  };
}

// Synchronise plusieurs mots-clés, 4 à la fois (quota GSC très large, mais
// inutile de tout lancer d'un coup). Une erreur sur un mot-clé n'arrête pas
// les autres.
export async function syncMany(
  admin: Admin,
  gsc: GscTarget,
  keywords: Pick<SeoKeyword, "id" | "keyword" | "match_type">[],
  startDate: string,
  endDate: string
) {
  const results: { keyword: string; rows?: number; error?: string }[] = [];
  const queue = [...keywords];
  const worker = async () => {
    for (let kw = queue.shift(); kw; kw = queue.shift()) {
      try {
        const rows = await syncKeyword(admin, gsc, kw, startDate, endDate);
        results.push({ keyword: kw.keyword, rows });
      } catch (err) {
        results.push({
          keyword: kw.keyword,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, worker));
  return results;
}
