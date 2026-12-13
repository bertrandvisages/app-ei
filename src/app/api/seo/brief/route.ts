import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadSeoSetup } from "@/lib/seo/google";
import { KEYWORD_COLUMNS, requireAdmin, type SeoKeyword } from "@/lib/seo/keywords";
import { generateBrief } from "@/lib/seo/brief";
import { publicError } from "@/lib/seo/public-error";
import { ensureQuestions, latestGuide } from "@/lib/seo/draft";

// Brief de contenu d'un mot-clé.
//   GET  ?id=…               → dernier brief enregistré (ou null) + termes
//   POST { id }              → génère un nouveau brief (avec les termes du
//                              dernier guide d'analyse sémantique s'il existe)

export const dynamic = "force-dynamic";

const MISSING_V5 = "Colonnes du brief absentes\u00a0: exécutez la partie v5 de supabase-seo.sql.";

function fail(err: unknown) {
  const msg = err instanceof Error ? err.message : "Erreur inconnue";
  console.error("[seo/brief] Erreur:", err);
  return NextResponse.json({ error: /brief/.test(msg) && /column/.test(msg) ? MISSING_V5 : publicError(msg) }, { status: 500 });
}

export async function GET(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id requis" }, { status: 400 });

    const { data, error } = await createAdminClient()
      .from("seo_keywords")
      .select("brief, brief_at")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return NextResponse.json({ error: "Mot-clé introuvable" }, { status: 404 });
    return NextResponse.json({ brief: data.brief ?? null });
  } catch (err) {
    return fail(err);
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;
    const body = (await request.json().catch(() => ({}))) as { id?: string };
    if (!body.id) return NextResponse.json({ error: "id requis" }, { status: 400 });

    const admin = createAdminClient();
    const { data: kw, error } = await admin.from("seo_keywords").select(KEYWORD_COLUMNS).eq("id", body.id).maybeSingle();
    if (error) throw new Error(error.message);
    if (!kw) return NextResponse.json({ error: "Mot-clé introuvable" }, { status: 404 });

    const setup = await loadSeoSetup(admin);
    const brief = await generateBrief(admin, setup.gsc, setup.problems.gsc ?? null, kw as unknown as SeoKeyword, await ensureQuestions(await latestGuide(admin, body.id)));

    const { error: saveError } = await admin
      .from("seo_keywords")
      .update({ brief, brief_at: brief.generated_at })
      .eq("id", body.id);
    if (saveError) throw new Error(saveError.message);

    return NextResponse.json({ brief });
  } catch (err) {
    return fail(err);
  }
}
