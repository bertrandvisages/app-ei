import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { triggerLenoncoteRebuild } from "@/lib/trigger-deploy";
import { SITE_PAGES } from "@/lib/site-pages";

// Lit le timestamp du dernier déploiement depuis site_meta (singleton id=1).
// Renvoie null si la table n'existe pas encore — le compteur tombe alors
// sur "toutes les publications" et n'est pas bloquant.
async function readLastDeployAt(
  supabase: Awaited<ReturnType<typeof createClient>>
): Promise<string | null> {
  const { data, error } = await supabase
    .from("site_meta")
    .select("last_deploy_at")
    .eq("id", 1)
    .maybeSingle();
  if (error || !data) return null;
  return data.last_deploy_at as string;
}

export type PendingItem = { kind: "Dossier" | "Opinion" | "Auteur" | "Page"; label: string; detail?: string };

// Ce qui partira au prochain « Mettre à jour le site » : le compteur (même
// calcul qu'avant) et la liste détaillée affichée au survol du bouton.
async function listPending(
  supabase: Awaited<ReturnType<typeof createClient>>,
  lastDeployAt: string | null
): Promise<{ count: number; items: PendingItem[] }> {
  // Dossiers / contributions : les "publié" dont la date de publication est
  // postérieure au dernier déploiement.
  const published = (table: "dossiers" | "contributions") => {
    let q = supabase
      .from(table)
      .select("title, published_at")
      .eq("status", "publie")
      .order("published_at", { ascending: false });
    if (lastDeployAt) q = q.gt("published_at", lastDeployAt);
    return q;
  };

  // Auteurs : créés ou modifiés depuis le dernier déploiement (le trigger
  // update_authors_updated_at maintient updated_at à jour).
  let authorsQ = supabase.from("authors").select("name, updated_at").order("updated_at", { ascending: false });
  if (lastDeployAt) authorsQ = authorsQ.gt("updated_at", lastDeployAt);

  const [d, c, a] = await Promise.all([published("dossiers"), published("contributions"), authorsQ]);

  const items: PendingItem[] = [
    ...((d.data ?? []) as { title: string }[]).map((r) => ({ kind: "Dossier" as const, label: r.title })),
    ...((c.data ?? []) as { title: string }[]).map((r) => ({ kind: "Opinion" as const, label: r.title })),
    ...((a.data ?? []) as { name: string }[]).map((r) => ({ kind: "Auteur" as const, label: r.name })),
  ];
  let count = items.length;

  // Pages statiques modifiées depuis le dernier déploiement (module « Contenu
  // des pages ») : 1 par page, quel que soit le nombre de zones, avec la date
  // de la dernière modification. Résilient : table absente → rien compté.
  try {
    let zq = supabase.from("site_zones").select("page, updated_at");
    if (lastDeployAt) zq = zq.gt("updated_at", lastDeployAt);
    const z = await zq;
    const byPage = new Map<string, { last: string }>();
    for (const row of (z.data ?? []) as { page: string; updated_at: string }[]) {
      const cur = byPage.get(row.page)?.last ?? row.updated_at;
      byPage.set(row.page, { last: row.updated_at > cur ? row.updated_at : cur });
    }
    const fmt = (iso: string) => {
      const parts = new Intl.DateTimeFormat("fr-FR", {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Paris",
      }).formatToParts(new Date(iso));
      const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
      return `${get("day")}\u00a0${get("month")} à ${get("hour")}\u00a0h\u00a0${get("minute")}`;
    };
    for (const [page, info] of byPage) {
      const label = SITE_PAGES.find((p) => p.key === page)?.label ?? page;
      const date = fmt(info.last);
      items.push({
        kind: "Page",
        label,
        // Pas de nombre de zones : les enregistrements d'avant le 14 déc. 2026
        // réécrivaient toutes les zones de la page, le chiffre serait faux.
        detail: `modifiée le ${date}`,
      });
      count += 1;
    }
  } catch {
    // table absente
  }

  return { count, items };
}

// GET : renvoie { last_deploy_at, pending_count, pending_items }
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  try {
    const lastDeployAt = await readLastDeployAt(supabase);
    const pending = await listPending(supabase, lastDeployAt);
    return NextResponse.json({
      last_deploy_at: lastDeployAt,
      pending_count: pending.count,
      pending_items: pending.items,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur" },
      { status: 500 }
    );
  }
}

// POST : déclenche le rebuild Coolify et bump last_deploy_at à now()
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  try {
    // Bump le timestamp AVANT le rebuild pour que les publications faites
    // pendant le build ne disparaissent pas du compteur. UPDATE via service_role
    // car les policies de site_meta n'autorisent que SELECT aux authentifiés.
    const admin = createAdminClient();
    const now = new Date().toISOString();
    const { error: upErr } = await admin
      .from("site_meta")
      .update({ last_deploy_at: now })
      .eq("id", 1);
    if (upErr) {
      return NextResponse.json({ error: upErr.message }, { status: 500 });
    }

    // Fire-and-forget : on n'attend pas la fin du build Astro (~1 min)
    triggerLenoncoteRebuild();

    return NextResponse.json({ success: true, last_deploy_at: now });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur" },
      { status: 500 }
    );
  }
}
