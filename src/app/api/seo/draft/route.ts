import { after, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { currentUserId, requireAdmin } from "@/lib/seo/keywords";
import { runDraft, STALE_MINUTES, type DraftRow } from "@/lib/seo/draft";
import { serpmanticsConfigured } from "@/lib/seo/serpmantics";
import { publicError } from "@/lib/seo/public-error";

// Rédaction assistée.
//   GET  ?keyword=…   → dernier brouillon du mot-clé (ou null)
//   POST { keywordId } → lance une rédaction en tâche de fond (3 à 10 min) ;
//                        l'écran suit l'avancement en relisant GET.

export const dynamic = "force-dynamic";
export const maxDuration = 900;

const MISSING_V6 = "Table seo_drafts absente : exécutez la partie v6 de supabase-seo.sql.";
const RUNNING = ["queued", "guide", "writing", "scoring", "optimizing"];

function fail(err: unknown) {
  const msg = err instanceof Error ? err.message : "Erreur inconnue";
  console.error("[seo/draft] Erreur:", err);
  const missing = /seo_drafts/.test(msg) && /does not exist|schema cache|relation/i.test(msg);
  return NextResponse.json({ error: missing ? MISSING_V6 : publicError(msg) }, { status: 500 });
}

// Un brouillon « en cours » qui n'avance plus a été interrompu (redémarrage).
function withStale(row: DraftRow | null): DraftRow | null {
  if (!row || !RUNNING.includes(row.status)) return row;
  const idle = Date.now() - new Date(row.updated_at).getTime();
  if (idle < STALE_MINUTES * 60_000) return row;
  return { ...row, status: "error", step: null, error: "Rédaction interrompue (serveur redémarré\u00a0?)\u00a0: relancez." };
}

export async function GET(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;
    const keyword = new URL(request.url).searchParams.get("keyword");
    if (!keyword) return NextResponse.json({ error: "keyword requis" }, { status: 400 });
    const { data, error } = await createAdminClient()
      .from("seo_drafts")
      .select("*")
      .eq("keyword_id", keyword)
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw new Error(`seo_drafts : ${error.message}`);
    return NextResponse.json({
      draft: withStale((data?.[0] as DraftRow | undefined) ?? null),
      available: serpmanticsConfigured(),
    });
  } catch (err) {
    return fail(err);
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;
    if (!serpmanticsConfigured()) {
      return NextResponse.json(
        { error: "Rédaction automatique indisponible\u00a0: configuration du serveur incomplète." },
        { status: 400 }
      );
    }
    const body = (await request.json().catch(() => ({}))) as { keywordId?: string };
    if (!body.keywordId) return NextResponse.json({ error: "keywordId requis" }, { status: 400 });

    const admin = createAdminClient();
    const { data: last, error: lastError } = await admin
      .from("seo_drafts")
      .select("*")
      .eq("keyword_id", body.keywordId)
      .order("created_at", { ascending: false })
      .limit(1);
    if (lastError) throw new Error(`seo_drafts : ${lastError.message}`);
    const current = withStale((last?.[0] as DraftRow | undefined) ?? null);
    if (current && RUNNING.includes(current.status)) {
      return NextResponse.json({ draft: current });
    }

    const { data: row, error } = await admin
      .from("seo_drafts")
      .insert({ keyword_id: body.keywordId, status: "queued", step: "En file d'attente", created_by: await currentUserId() })
      .select("*")
      .single();
    if (error) throw new Error(`seo_drafts : ${error.message}`);

    after(() => runDraft(row.id, body.keywordId!));
    return NextResponse.json({ draft: row });
  } catch (err) {
    return fail(err);
  }
}
