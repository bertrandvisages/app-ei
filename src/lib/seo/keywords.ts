import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { addDays, gscQuery, isoDate } from "@/lib/seo/google";

export type MatchType = "exact" | "contains";

export type SeoKeyword = {
  id: string;
  keyword: string;
  match_type: MatchType;
  target_url: string | null;
  notes: string | null;
  last_synced_at: string | null;
  created_at: string;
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

// Search Console renvoie les requêtes en minuscules, espaces simples.
export function normalizeKeyword(raw: string): string {
  return raw.toLowerCase().replace(/\s+/g, " ").trim();
}

// Contrôle commun aux routes SEO : utilisateur connecté ET admin.
// Renvoie une NextResponse d'erreur, ou null si l'accès est autorisé.
export async function requireAdmin(): Promise<NextResponse | null> {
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
  if (profile?.role !== "admin") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  return null;
}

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
  kw: Pick<SeoKeyword, "id" | "keyword" | "match_type">,
  startDate: string,
  endDate: string
): Promise<number> {
  const rows = await gscQuery({
    startDate,
    endDate,
    dimensions: ["date"],
    filters: [
      {
        dimension: "query",
        // Vocabulaire de l'API Search Console : « equals », pas « exact ».
        operator: kw.match_type === "contains" ? "contains" : "equals",
        expression: kw.keyword,
      },
    ],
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
  await admin
    .from("seo_keywords")
    .update({ last_synced_at: new Date().toISOString() })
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
export async function syncAll(admin: Admin, full = false) {
  const { data, error } = await admin
    .from("seo_keywords")
    .select("id, keyword, match_type");
  if (error) throw new Error(`seo_keywords : ${error.message}`);
  const end = addDays(isoDate(new Date()), -1);
  const start = full ? backfillRange().start : addDays(end, -9);
  const results = await syncMany(admin, (data ?? []) as SeoKeyword[], start, end);
  return {
    keywords: results.length,
    failed: results.filter((r) => r.error),
    start,
    end,
  };
}

// Synchronise plusieurs mots-clés, 4 à la fois (quota GSC très large, mais
// inutile de tout lancer d'un coup). Une erreur sur un mot-clé n'arrête pas
// les autres.
export async function syncMany(
  admin: Admin,
  keywords: Pick<SeoKeyword, "id" | "keyword" | "match_type">[],
  startDate: string,
  endDate: string
) {
  const results: { keyword: string; rows?: number; error?: string }[] = [];
  const queue = [...keywords];
  const worker = async () => {
    for (let kw = queue.shift(); kw; kw = queue.shift()) {
      try {
        const rows = await syncKeyword(admin, kw, startDate, endDate);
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
