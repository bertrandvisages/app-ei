import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSeoConfig } from "@/lib/seo/google";
import { requireAdmin, syncAll } from "@/lib/seo/keywords";

// Bouton « Mettre à jour » du module SEO : même synchro que le cron, à la
// demande. Body optionnel { full: true } pour refaire les 16 mois.

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const config = getSeoConfig();
    if (!config.configured) {
      return NextResponse.json(
        { error: `Google non configuré : ${config.missing.join(", ")}` },
        { status: 400 }
      );
    }

    const body = (await request.json().catch(() => ({}))) as { full?: boolean };
    const result = await syncAll(createAdminClient(), body.full === true);
    return NextResponse.json({ ok: result.failed.length === 0, ...result });
  } catch (err) {
    console.error("[seo/sync] Erreur:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur inconnue" },
      { status: 500 }
    );
  }
}
