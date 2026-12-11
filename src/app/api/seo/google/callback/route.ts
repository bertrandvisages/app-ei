import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  exchangeCode,
  listGa4Properties,
  listGscSites,
  loadSeoSetup,
  publicOrigin,
  redirectUri,
} from "@/lib/seo/google";
import { currentUserId, requireAdmin } from "@/lib/seo/keywords";

// Retour de l'écran d'autorisation Google. Enregistre (ou met à jour) le
// compte connecté puis renvoie vers l'onglet Connexion. Si aucune propriété
// n'est encore choisie et que le compte n'en a qu'une, elle est sélectionnée
// d'office.

export const dynamic = "force-dynamic";

const STATE_COOKIE = "seo_oauth_state";

export async function GET(request: Request) {
  const origin = publicOrigin(request);
  const back = (params: Record<string, string>) => {
    const res = NextResponse.redirect(
      `${origin}/dashboard/seo?${new URLSearchParams({ tab: "connexion", ...params })}`
    );
    res.cookies.set(STATE_COOKIE, "", { path: "/api/seo/google", maxAge: 0 });
    return res;
  };

  try {
    const url = new URL(request.url);
    const denied = await requireAdmin();
    if (denied) return back({ google: "error", msg: "Réservé aux administrateurs" });

    const expected = (await cookies()).get(STATE_COOKIE)?.value;
    if (!expected || url.searchParams.get("state") !== expected) {
      return back({ google: "error", msg: "Session de connexion expirée, recommencez" });
    }
    if (url.searchParams.get("error")) {
      return back({ google: "error", msg: "Autorisation refusée dans Google" });
    }
    const code = url.searchParams.get("code");
    if (!code) return back({ google: "error", msg: "Réponse Google incomplète" });

    const { email, refreshToken, scope } = await exchangeCode(code, redirectUri(request));

    const admin = createAdminClient();
    const { data: account, error } = await admin
      .from("seo_google_accounts")
      .upsert(
        {
          google_email: email,
          refresh_token: refreshToken,
          scope,
          connected_at: new Date().toISOString(),
          connected_by: await currentUserId(),
        },
        { onConflict: "google_email" }
      )
      .select("id")
      .single();
    if (error || !account) throw new Error(error?.message ?? "Enregistrement du compte impossible");

    // Sélection automatique :
    //  - propriété déjà choisie mais orpheline (compte déconnecté puis
    //    reconnecté) et accessible par ce compte → on la rattache, sans
    //    toucher à l'historique ;
    //  - rien de choisi et une seule propriété possible → on la prend.
    const s = (await loadSeoSetup(admin)).settings;
    const target = { accountId: account.id as string, email, refreshToken };
    const patch: Record<string, unknown> = {};
    if (!s.gsc_account_id) {
      const sites = await listGscSites(target).catch(() => []);
      if (s.gsc_site_url && sites.some((x) => x.siteUrl === s.gsc_site_url)) {
        patch.gsc_account_id = account.id;
      } else if (!s.gsc_site_url && sites.length === 1) {
        Object.assign(patch, { gsc_account_id: account.id, gsc_site_url: sites[0].siteUrl });
      }
    }
    if (!s.ga4_account_id) {
      const props = await listGa4Properties(target).catch(() => []);
      if (s.ga4_property_id && props.some((p) => p.propertyId === s.ga4_property_id)) {
        patch.ga4_account_id = account.id;
      } else if (!s.ga4_property_id && props.length === 1) {
        Object.assign(patch, {
          ga4_account_id: account.id,
          ga4_property_id: props[0].propertyId,
          ga4_property_name: props[0].propertyName,
        });
      }
    }
    if (Object.keys(patch).length) {
      await admin.from("seo_settings").upsert({ id: 1, ...patch, updated_at: new Date().toISOString() });
    }

    return back({ google: "ok", email });
  } catch (err) {
    console.error("[seo/google/callback] Erreur:", err);
    return back({ google: "error", msg: err instanceof Error ? err.message : "Erreur inconnue" });
  }
}
