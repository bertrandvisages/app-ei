import { NextResponse } from "next/server";
import { GoogleApiError, ga4RunReport, loadSeoSetup, periodRanges, type Ga4Report } from "@/lib/seo/google";
import { requireSeo } from "@/lib/seo/keywords";

// Statistiques GA4, lues en direct via la Data API (rien n'est stocké).
// Rappel : le site ne charge GA4 qu'après consentement cookies (tarteaucitron),
// ces chiffres ne couvrent donc que les visiteurs qui ont accepté.
//
// GET ?days=28 → totaux (période + précédente), courbe, top pages, canaux,
//               campagnes (liens UTM du générateur)

export const dynamic = "force-dynamic";

const TOTAL_METRICS = [
  "activeUsers",
  "sessions",
  "screenPageViews",
  "averageSessionDuration",
  "engagementRate",
] as const;

type Totals = Record<(typeof TOTAL_METRICS)[number], number>;

function readTotals(report: Ga4Report): Totals {
  const values = report.rows?.[0]?.metricValues ?? [];
  return Object.fromEntries(
    TOTAL_METRICS.map((name, i) => [name, Number(values[i]?.value ?? 0)])
  ) as Totals;
}

function rowsOf(report: Ga4Report) {
  return (report.rows ?? []).map((r) => ({
    dims: (r.dimensionValues ?? []).map((d) => d.value),
    nums: (r.metricValues ?? []).map((m) => Number(m.value)),
  }));
}

// GA4 renvoie les dates en « 20261211 ».
function gaDate(v: string): string {
  return v.length === 8 ? `${v.slice(0, 4)}-${v.slice(4, 6)}-${v.slice(6, 8)}` : v;
}

export async function GET(request: Request) {
  try {
    const denied = await requireSeo();
    if (denied) return denied;

    const { ga4, problems } = await loadSeoSetup();
    if (!ga4) {
      return NextResponse.json({ configured: false, problem: problems.ga4 });
    }

    const period = periodRanges(new URL(request.url).searchParams.get("days"));
    const current = [{ startDate: period.start, endDate: period.end }];
    const metrics = (names: readonly string[]) => names.map((name) => ({ name }));

    const [cur, prev, daily, pages, channels, campaigns] = await Promise.all([
      ga4RunReport(ga4, { dateRanges: current, metrics: metrics(TOTAL_METRICS) }),
      ga4RunReport(ga4, {
        dateRanges: [{ startDate: period.prevStart, endDate: period.prevEnd }],
        metrics: metrics(TOTAL_METRICS),
      }),
      ga4RunReport(ga4, {
        dateRanges: current,
        dimensions: [{ name: "date" }],
        metrics: metrics(["activeUsers", "sessions", "screenPageViews"]),
        orderBys: [{ dimension: { dimensionName: "date" } }],
        limit: 500,
      }),
      ga4RunReport(ga4, {
        dateRanges: current,
        dimensions: [{ name: "pagePath" }],
        metrics: metrics(["screenPageViews", "activeUsers"]),
        orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
        limit: 25,
      }),
      ga4RunReport(ga4, {
        dateRanges: current,
        dimensions: [{ name: "sessionDefaultChannelGroup" }],
        metrics: metrics(["sessions"]),
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 12,
      }),
      // Visites arrivées par un lien UTM : GA4 range les visites sans
      // campagne sous « (direct) », « (organic) », « (referral) »…
      ga4RunReport(ga4, {
        dateRanges: current,
        dimensions: [{ name: "sessionCampaignName" }, { name: "sessionSource" }, { name: "sessionMedium" }],
        metrics: metrics(["sessions", "activeUsers"]),
        dimensionFilter: {
          notExpression: {
            filter: {
              fieldName: "sessionCampaignName",
              inListFilter: { values: ["(not set)", "(direct)", "(organic)", "(referral)", "(none)", ""] },
            },
          },
        },
        orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
        limit: 50,
      }),
    ]);

    return NextResponse.json({
      configured: true,
      propertyName: ga4.propertyName,
      period,
      current: readTotals(cur),
      previous: readTotals(prev),
      daily: rowsOf(daily).map(({ dims, nums }) => ({
        date: gaDate(dims[0] ?? ""),
        activeUsers: nums[0] ?? 0,
        sessions: nums[1] ?? 0,
        screenPageViews: nums[2] ?? 0,
      })),
      pages: rowsOf(pages).map(({ dims, nums }) => ({
        path: dims[0] ?? "",
        views: nums[0] ?? 0,
        users: nums[1] ?? 0,
      })),
      channels: rowsOf(channels).map(({ dims, nums }) => ({
        channel: dims[0] ?? "",
        sessions: nums[0] ?? 0,
      })),
      campaigns: rowsOf(campaigns).map(({ dims, nums }) => ({
        campaign: dims[0] ?? "",
        source: dims[1] ?? "",
        medium: dims[2] ?? "",
        sessions: nums[0] ?? 0,
        users: nums[1] ?? 0,
      })),
    });
  } catch (err) {
    console.error("[seo/ga4] Erreur:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur inconnue" },
      { status: err instanceof GoogleApiError && err.status === 403 ? 403 : 500 }
    );
  }
}
