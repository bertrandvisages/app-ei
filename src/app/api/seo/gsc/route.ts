import { NextResponse } from "next/server";
import { GoogleApiError, gscQuery, loadSeoSetup, periodRanges, type GscRow } from "@/lib/seo/google";
import { requireAdmin } from "@/lib/seo/keywords";
import { gscFilterFor, type MatchType } from "@/lib/seo/match";

function cleanMatch(v: string | null): MatchType {
  return v === "contains" || v === "exact" ? v : "variants";
}

// Statistiques Search Console, lues en direct (rien n'est stocké).
//
// GET ?days=28                            → totaux, courbe, top requêtes, top pages
// GET ?days=28&keyword=…&match=variants|exact|contains → pages qui se positionnent sur ce mot-clé

export const dynamic = "force-dynamic";

function totals(rows: GscRow[]) {
  const r = rows[0];
  return {
    clicks: r?.clicks ?? 0,
    impressions: r?.impressions ?? 0,
    ctr: r && r.impressions > 0 ? r.ctr : null,
    position: r && r.impressions > 0 ? r.position : null,
  };
}

export async function GET(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const { gsc, problems } = await loadSeoSetup();
    if (!gsc) {
      return NextResponse.json({ configured: false, problem: problems.gsc });
    }

    const url = new URL(request.url);
    const period = periodRanges(url.searchParams.get("days"));
    const range = { startDate: period.start, endDate: period.end };

    const keywordParam = url.searchParams.get("keyword");
    if (keywordParam) {
      const pages = await gscQuery(gsc, {
        ...range,
        dimensions: ["page"],
        filters: [{ dimension: "query", ...gscFilterFor(keywordParam, cleanMatch(url.searchParams.get("match"))) }],
        rowLimit: 10,
      });
      return NextResponse.json({
        configured: true,
        period,
        pages: pages.map((r) => ({
          page: r.keys?.[0] ?? "",
          clicks: r.clicks,
          impressions: r.impressions,
          ctr: r.ctr,
          position: r.position,
        })),
      });
    }

    const [current, previous, daily, queries, pages] = await Promise.all([
      gscQuery(gsc, { ...range }),
      gscQuery(gsc, { startDate: period.prevStart, endDate: period.prevEnd }),
      gscQuery(gsc, { ...range, dimensions: ["date"], rowLimit: 500 }),
      gscQuery(gsc, { ...range, dimensions: ["query"], rowLimit: 1000 }),
      gscQuery(gsc, { ...range, dimensions: ["page"], rowLimit: 500 }),
    ]);

    return NextResponse.json({
      configured: true,
      siteUrl: gsc.siteUrl,
      period,
      current: totals(current),
      previous: totals(previous),
      daily: daily.map((r) => ({
        date: r.keys?.[0] ?? "",
        clicks: r.clicks,
        impressions: r.impressions,
        position: r.position,
      })),
      queries: queries.map((r) => ({
        query: r.keys?.[0] ?? "",
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      })),
      pages: pages.map((r) => ({
        page: r.keys?.[0] ?? "",
        clicks: r.clicks,
        impressions: r.impressions,
        ctr: r.ctr,
        position: r.position,
      })),
    });
  } catch (err) {
    console.error("[seo/gsc] Erreur:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur inconnue" },
      { status: err instanceof GoogleApiError && err.status === 403 ? 403 : 500 }
    );
  }
}
