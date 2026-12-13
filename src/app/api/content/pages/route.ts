import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSitePage, pageZones } from "@/lib/site-pages";

type SiteZoneRow = {
  page: string;
  zone: string;
  kind: string;
  value: string | null;
  image_alt: string | null;
  updated_at: string;
};

// Normalise une chaîne vide en null : une zone vidée retombe alors sur le
// contenu codé en dur côté site (fallback), au lieu de masquer la section.
function nullIfBlank(v: unknown): string | null {
  if (typeof v !== "string") return null;
  return v.trim() === "" ? null : v;
}

// GET ?page=<clé> : renvoie les zones ENREGISTRÉES de la page (map clé → valeur).
// Les zones absentes ne figurent pas : le client pré-remplit alors avec le
// contenu par défaut du registre (src/lib/site-pages.ts).
export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const page = searchParams.get("page");
  if (!page || !getSitePage(page)) {
    return NextResponse.json({ error: "Page inconnue" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("site_zones")
    .select("page, zone, kind, value, image_alt, updated_at")
    .eq("page", page);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const zones: Record<
    string,
    { value: string | null; image_alt: string | null; updated_at: string }
  > = {};
  for (const r of (data ?? []) as SiteZoneRow[]) {
    zones[r.zone] = {
      value: r.value,
      image_alt: r.image_alt,
      updated_at: r.updated_at,
    };
  }

  return NextResponse.json({ page, zones });
}

// PUT : enregistre les zones d'une page.
// Body : { page: string, zones: [{ zone, kind, value, image_alt }] }
export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const pageKey: string | undefined = body?.page;
  const pageDef = pageKey ? getSitePage(pageKey) : undefined;
  if (!pageDef) {
    return NextResponse.json({ error: "Page inconnue" }, { status: 400 });
  }
  if (!Array.isArray(body.zones)) {
    return NextResponse.json({ error: "zones requis" }, { status: 400 });
  }

  const defs = pageZones(pageDef);
  const validKeys = new Map(defs.map((z) => [z.key, z.kind]));
  const defaults = new Map(defs.map((z) => [z.key, z]));

  // Zones déjà enregistrées : on ne réécrit QUE celles qui changent, pour que
  // le compteur « Mettre à jour le site » reflète les vraies modifications
  // (l'éditeur envoie toute la page à chaque enregistrement).
  const { data: existingRows, error: readError } = await supabase
    .from("site_zones")
    .select("zone, kind, value, image_alt")
    .eq("page", pageDef.key);
  if (readError) {
    return NextResponse.json({ error: readError.message }, { status: 500 });
  }
  const existing = new Map(
    ((existingRows ?? []) as { zone: string; kind: string; value: string | null; image_alt: string | null }[]).map(
      (r) => [r.zone, r]
    )
  );

  const rows = [];
  for (const z of body.zones as Array<{
    zone?: string;
    value?: unknown;
    image_alt?: unknown;
  }>) {
    const kind = z.zone ? validKeys.get(z.zone) : undefined;
    if (!z.zone || !kind) continue; // on ignore une zone inconnue du registre
    const value = nullIfBlank(z.value);
    const image_alt = kind === "image" ? nullIfBlank(z.image_alt) : null;
    const prev = existing.get(z.zone);
    if (prev) {
      if (prev.kind === kind && prev.value === value && prev.image_alt === image_alt) continue; // inchangée
    } else {
      // Jamais enregistrée : le site affiche la valeur par défaut. Inutile de
      // l'écrire si elle n'a pas été modifiée (ou laissée vide).
      const def = defaults.get(z.zone);
      const sameAsDefault =
        (value === null || value === nullIfBlank(def?.defaultValue)) &&
        (kind !== "image" || image_alt === null || image_alt === nullIfBlank(def?.defaultAlt));
      if (sameAsDefault) continue;
    }
    rows.push({
      page: pageDef.key,
      zone: z.zone,
      kind,
      value,
      image_alt,
      updated_by: user.id,
    });
  }

  if (rows.length === 0) {
    return NextResponse.json({ success: true, saved: 0 });
  }

  const { error } = await supabase
    .from("site_zones")
    .upsert(rows, { onConflict: "page,zone" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Pas de rebuild ici : comme pour les dossiers/opinions, la mise en ligne
  // se fait via le bouton global « Mettre à jour le site » (header), qui
  // batche les publications. Les zones modifiées sont comptées dans le badge
  // « à publier » (cf. /api/content/deploy).
  return NextResponse.json({ success: true, saved: rows.length });
}
