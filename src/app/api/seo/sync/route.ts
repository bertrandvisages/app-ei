import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadSeoSetup } from "@/lib/seo/google";
import { requireAdmin, syncAll } from "@/lib/seo/keywords";

// Bouton « Mettre à jour » du module SEO : même synchro que le cron, à la
// demande. Body optionnel { full: true } pour refaire les 16 mois.

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const admin = createAdminClient();
    const setup = await loadSeoSetup(admin);
    if (!setup.gsc) {
      return NextResponse.json({ error: setup.problems.gsc ?? "Search Console non configurée" }, { status: 400 });
    }

    const body = (await request.json().catch(() => ({}))) as { full?: boolean };
    const result = await syncAll(admin, setup.gsc, body.full === true);
    return NextResponse.json({ ok: result.failed.length === 0, ...result });
  } catch (err) {
    console.error("[seo/sync] Erreur:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur inconnue" },
      { status: 500 }
    );
  }
}
