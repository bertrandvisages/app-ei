import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  listGa4Properties,
  listGscSites,
  loadSeoSetup,
  redirectUri,
  revokeToken,
  type GoogleTarget,
} from "@/lib/seo/google";
import { requireAdmin, syncAll } from "@/lib/seo/keywords";

// Onglet « Connexion » du module SEO.
//
// GET              → comptes connectés + propriétés Search Console / GA4 de chacun + réglages
// PUT { … }        → choisit la propriété Search Console et/ou GA4 (et le compte qui la sert)
// DELETE ?account= → déconnecte un compte (jeton révoqué chez Google)

export const dynamic = "force-dynamic";

function fail(err: unknown, tag: string) {
  console.error(`[seo/google] ${tag}:`, err);
  return NextResponse.json({ error: err instanceof Error ? err.message : "Erreur inconnue" }, { status: 500 });
}

export async function GET(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const admin = createAdminClient();
    const setup = await loadSeoSetup(admin);
    const { data: rows } = await admin.from("seo_google_accounts").select("id, google_email, refresh_token");
    const tokens = new Map((rows ?? []).map((r: { id: string; refresh_token: string }) => [r.id, r.refresh_token]));

    const accounts = await Promise.all(
      setup.accounts.map(async (a) => {
        const target: GoogleTarget = { accountId: a.id, email: a.google_email, refreshToken: tokens.get(a.id) ?? "" };
        const [sites, properties] = await Promise.allSettled([listGscSites(target), listGa4Properties(target)]);
        return {
          ...a,
          sites: sites.status === "fulfilled" ? sites.value : [],
          sitesError: sites.status === "rejected" ? String(sites.reason?.message ?? sites.reason) : null,
          properties: properties.status === "fulfilled" ? properties.value : [],
          propertiesError: properties.status === "rejected" ? String(properties.reason?.message ?? properties.reason) : null,
        };
      })
    );

    return NextResponse.json({
      oauthConfigured: setup.oauthConfigured,
      redirectUri: redirectUri(request),
      accounts,
      settings: setup.settings,
      ready: { gsc: setup.gsc !== null, ga4: setup.ga4 !== null },
      problems: setup.problems,
    });
  } catch (err) {
    return fail(err, "GET");
  }
}

export async function PUT(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 });
    }

    const admin = createAdminClient();
    const before = await loadSeoSetup(admin);
    const known = new Set(before.accounts.map((a) => a.id));
    const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);

    const patch: Record<string, unknown> = {};
    if (body.gsc_site_url !== undefined) {
      const acc = str(body.gsc_account_id);
      if (acc && !known.has(acc)) return NextResponse.json({ error: "Compte Google inconnu" }, { status: 400 });
      patch.gsc_account_id = acc;
      patch.gsc_site_url = str(body.gsc_site_url);
    }
    if (body.ga4_property_id !== undefined) {
      const acc = str(body.ga4_account_id);
      if (acc && !known.has(acc)) return NextResponse.json({ error: "Compte Google inconnu" }, { status: 400 });
      const id = str(body.ga4_property_id);
      if (id && !/^\d+$/.test(id)) return NextResponse.json({ error: "ID de propriété GA4 invalide" }, { status: 400 });
      patch.ga4_account_id = acc;
      patch.ga4_property_id = id;
      patch.ga4_property_name = str(body.ga4_property_name);
    }
    if (!Object.keys(patch).length) return NextResponse.json({ error: "Rien à enregistrer" }, { status: 400 });

    const { error } = await admin.from("seo_settings").upsert({ id: 1, ...patch, updated_at: new Date().toISOString() });
    if (error) throw new Error(error.message);

    // Autre propriété Search Console : l'historique des mots-clés ne vaut
    // plus rien. On le vide puis on recharge 16 mois pour la nouvelle.
    const gscChanged =
      patch.gsc_site_url !== undefined && patch.gsc_site_url !== before.settings.gsc_site_url;
    let resync: { keywords: number; failed: number } | null = null;
    if (gscChanged) {
      await admin.from("seo_keyword_daily").delete().gte("date", "1900-01-01");
      await admin.from("seo_keywords").update({ last_synced_at: null }).not("id", "is", null);
      const after = await loadSeoSetup(admin);
      if (after.gsc) {
        const r = await syncAll(admin, after.gsc);
        resync = { keywords: r.keywords, failed: r.failed.length };
      }
    }

    return NextResponse.json({ ok: true, resync });
  } catch (err) {
    return fail(err, "PUT");
  }
}

export async function DELETE(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const id = new URL(request.url).searchParams.get("account");
    if (!id) return NextResponse.json({ error: "account manquant" }, { status: 400 });

    const admin = createAdminClient();
    const { data: row } = await admin.from("seo_google_accounts").select("refresh_token").eq("id", id).maybeSingle();
    if (!row) return NextResponse.json({ error: "Compte introuvable" }, { status: 404 });

    await revokeToken(row.refresh_token as string);
    // Les réglages qui pointaient dessus passent à null (on delete set null).
    const { error } = await admin.from("seo_google_accounts").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return fail(err, "DELETE");
  }
}
