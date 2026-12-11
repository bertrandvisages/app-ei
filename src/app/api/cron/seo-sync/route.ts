import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadSeoSetup } from "@/lib/seo/google";
import { syncAll } from "@/lib/seo/keywords";

// Cron : archive chaque jour l'historique Search Console des mots-clés suivis
// (10 derniers jours réécrits). Appelé par une Scheduled Task Coolify :
//   curl -fsS -H "Authorization: Bearer $CRON_SECRET" \
//     https://dash.lenoncote.fr/api/cron/seo-sync
//
// Env vars requises (Runtime) : CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY,
// GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET. Le compte Google et la
// propriété Search Console viennent de l'onglet Connexion (seo_settings).

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret) {
      console.error("[cron/seo-sync] CRON_SECRET manquant");
      return NextResponse.json({ error: "Configuration serveur incomplète." }, { status: 500 });
    }
    if (request.headers.get("authorization") !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ error: "Configuration serveur incomplète." }, { status: 500 });
    }
    const admin = createAdminClient();
    const setup = await loadSeoSetup(admin);
    if (!setup.gsc) {
      return NextResponse.json(
        { error: `Search Console non configurée : ${setup.problems.gsc}` },
        { status: 500 }
      );
    }

    const result = await syncAll(admin, setup.gsc);
    console.info(
      `[cron/seo-sync] ${result.keywords} mot(s)-clé(s), ${result.failed.length} échec(s), ${result.start} → ${result.end}`
    );
    return NextResponse.json({ ok: result.failed.length === 0, ...result });
  } catch (err) {
    console.error("[cron/seo-sync] Erreur:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur inconnue" },
      { status: 500 }
    );
  }
}
