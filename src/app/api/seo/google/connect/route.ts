import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { buildAuthUrl, oauthClient, publicOrigin, redirectUri } from "@/lib/seo/google";
import { requireAdmin } from "@/lib/seo/keywords";

// Bouton « Connecter un compte Google » (onglet Connexion du module SEO) :
// redirige vers l'écran d'autorisation Google. Le `state` aléatoire, gardé en
// cookie httpOnly, est revérifié au retour (protection CSRF).

export const dynamic = "force-dynamic";

// Même nom que dans callback/route.ts (un fichier de route ne peut exporter
// que ses méthodes HTTP et sa config).
const STATE_COOKIE = "seo_oauth_state";

export async function GET(request: Request) {
  const back = (msg: string) =>
    NextResponse.redirect(
      `${publicOrigin(request)}/dashboard/seo?tab=connexion&google=error&msg=${encodeURIComponent(msg)}`
    );
  try {
    const denied = await requireAdmin();
    if (denied) return back("Réservé aux administrateurs");
    if (!oauthClient()) {
      return back("Client OAuth non configuré : ajoutez GOOGLE_OAUTH_CLIENT_ID et GOOGLE_OAUTH_CLIENT_SECRET dans Coolify");
    }

    const state = randomBytes(24).toString("hex");
    const res = NextResponse.redirect(buildAuthUrl(state, redirectUri(request)));
    res.cookies.set(STATE_COOKIE, state, {
      httpOnly: true,
      secure: publicOrigin(request).startsWith("https://"),
      sameSite: "lax",
      path: "/api/seo/google",
      maxAge: 600,
    });
    return res;
  } catch (err) {
    console.error("[seo/google/connect] Erreur:", err);
    return back(err instanceof Error ? err.message : "Erreur inconnue");
  }
}
