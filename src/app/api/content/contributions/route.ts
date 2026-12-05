import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateSlug, uniqueSlug } from "@/lib/slug";
import { deleteStorageObjectByPublicUrl } from "@/lib/storage";
import { decodeEntities } from "@/lib/utils";

type ContribRow = {
  id: string;
  wp_id: number | null;
  dossier_id: string | null;
  author_id: string | null;
  author_id_2: string | null;
  slug: string;
  title: string;
  content: string | null;
  excerpt: string | null;
  citation: string | null;
  cover_image_url: string | null;
  cover_alt: string | null;
  seo_title: string | null;
  seo_description: string | null;
  homepage: boolean;
  status: "draft" | "programme" | "publie" | "archive";
  published_at: string | null;
  first_published_at: string | null;
  scheduled_publish_at: string | null;
  revised_at: string | null;
  created_at: string;
  updated_at: string;
};

const SELECT_COLS =
  "id, wp_id, dossier_id, author_id, author_id_2, slug, title, content, excerpt, citation, cover_image_url, cover_alt, seo_title, seo_description, homepage, status, published_at, first_published_at, scheduled_publish_at, revised_at, created_at, updated_at";

// Modifié = publié mais updated_at postérieur à published_at (tolérance 2s)
function isModifiedSincePublish(c: ContribRow): boolean {
  if (c.status !== "publie" || !c.published_at || !c.updated_at) return false;
  return new Date(c.updated_at).getTime() > new Date(c.published_at).getTime() + 2000;
}

// Map Supabase row → shape attendue par le dashboard (rétrocompat WP API)
function toApiShape(c: ContribRow) {
  return {
    id: c.id,
    title: decodeEntities(c.title),
    content: c.content ?? "",
    citation: c.citation ?? "",
    status: c.status === "publie" ? "publish" : c.status, // map publié vers vocabulaire WP du front
    is_modified: isModifiedSincePublish(c),
    author: c.author_id,
    author2: c.author_id_2,
    date: c.published_at ?? c.created_at,
    published_at: c.published_at,
    first_published_at: c.first_published_at,
    created_at: c.created_at,
    updated_at: c.updated_at,
    scheduled_publish_at: c.scheduled_publish_at,
    revised_at: c.revised_at,
    link: "",
    slug: c.slug,
    image: c.cover_image_url ?? "",
    cover_alt: c.cover_alt ?? "",
    image_id: null,
    seo_title: c.seo_title ?? "",
    seo_description: c.seo_description ?? "",
    homepage: c.homepage ?? false,
  };
}

// GET : liste des contributions (filtre optionnel author_id)
export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const authorId = searchParams.get("author_id");

  let query = supabase
    .from("contributions")
    .select(
      SELECT_COLS
    )
    .order("created_at", { ascending: false });

  if (authorId) {
    query = query.eq("author_id", authorId);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json((data as ContribRow[]).map(toApiShape));
}

// POST : création d'une contribution
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await request.json();

  if (!body.title || !body.author_id) {
    return NextResponse.json({ error: "Titre et auteur requis" }, { status: 400 });
  }

  // Deux opinions au titre identique produiraient le meme slug, donc la meme
  // URL, et le build Astro n'en servirait qu'un. On suffixe au besoin.
  const slug = await uniqueSlug(generateSlug(body.title), async (candidate) => {
    const { data } = await supabase
      .from("contributions")
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    return !!data;
  });

  const insertPayload = {
    slug,
    title: body.title,
    content: body.content ?? null,
    citation: body.citation ?? null,
    author_id: String(body.author_id),
    author_id_2: body.author_id_2 ?? null,
    dossier_id: body.dossier_id ?? null,
    status: "draft" as const,
  };

  const { data, error } = await supabase
    .from("contributions")
    .insert(insertPayload)
    .select(
      SELECT_COLS
    )
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(toApiShape(data as ContribRow));
}

// PUT : mise à jour
export async function PUT(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await request.json();
  if (!body.id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 });
  }

  const updatePayload: Record<string, unknown> = {};
  if (body.title !== undefined) updatePayload.title = body.title;
  // Slug : JAMAIS recalcule depuis le titre. Retitrer un contenu publie
  // casserait sinon son URL, ses liens entrants et son indexation sans que
  // personne ne l'ait demande — c'est volontaire. L'editeur le change
  // explicitement, et on normalise ce qu'il tape pour qu'un espace ou un
  // accent ne produise pas une URL invalide.
  if (body.slug !== undefined) {
    const slug = generateSlug(body.slug);
    if (!slug) {
      return NextResponse.json(
        { error: "Le slug est vide après normalisation" },
        { status: 400 }
      );
    }
    const { data: clash } = await supabase
      .from("contributions")
      .select("id")
      .eq("slug", slug)
      .neq("id", body.id)
      .maybeSingle();
    if (clash) {
      return NextResponse.json(
        { error: `Le slug « ${slug} » est déjà pris par une autre opinion` },
        { status: 409 }
      );
    }
    updatePayload.slug = slug;
  }
  if (body.content !== undefined) updatePayload.content = body.content;
  if (body.citation !== undefined) updatePayload.citation = body.citation;
  // Si on remplace la cover, on récupère l'ancienne URL pour la supprimer
  // du Storage après le UPDATE (best-effort, voir lib/storage.ts).
  let previousCoverUrl: string | null = null;
  if (body.cover_image_url !== undefined) {
    updatePayload.cover_image_url = body.cover_image_url;
    const { data: current } = await supabase
      .from("contributions")
      .select("cover_image_url")
      .eq("id", body.id)
      .single();
    if (
      current?.cover_image_url &&
      current.cover_image_url !== body.cover_image_url
    ) {
      previousCoverUrl = current.cover_image_url;
    }
  }
  if (body.dossier_id !== undefined) updatePayload.dossier_id = body.dossier_id;
  if (body.author_id !== undefined) updatePayload.author_id = body.author_id;
  if (body.author_id_2 !== undefined)
    updatePayload.author_id_2 = body.author_id_2 || null;
  if (body.homepage !== undefined) updatePayload.homepage = body.homepage;
  // Champs SEO : on stocke null si l'éditeur vide la case pour activer
  // le fallback côté site Astro (qui retombe sur title/citation/excerpt si null).
  if (body.seo_title !== undefined)
    updatePayload.seo_title = body.seo_title || null;
  // Texte alternatif de la couverture. Vide = null, le site traite alors
  // l'image comme decorative (alt="").
  if (body.cover_alt !== undefined)
    updatePayload.cover_alt = body.cover_alt || null;
  if (body.seo_description !== undefined)
    updatePayload.seo_description = body.seo_description || null;
  // Date de mise a jour editoriale, saisie a la main. null = jamais mise a
  // jour : le site n'affiche alors que la date de publication.
  if (body.revised_at !== undefined)
    updatePayload.revised_at = body.revised_at || null;
  if (body.status !== undefined) {
    // Map: front peut envoyer 'publish' (vocab WP) → on stocke 'publie'
    const s = body.status === "publish" ? "publie" : body.status;
    updatePayload.status = s;
    if (s === "publie") {
      updatePayload.published_at = new Date().toISOString();
      updatePayload.scheduled_publish_at = null;
    } else if (s === "programme") {
      if (!body.scheduled_publish_at) {
        return NextResponse.json(
          { error: "scheduled_publish_at requis pour programmer" },
          { status: 400 }
        );
      }
      updatePayload.scheduled_publish_at = body.scheduled_publish_at;
    } else if (s === "draft") {
      updatePayload.scheduled_publish_at = null;
    }
  } else if (body.scheduled_publish_at !== undefined) {
    updatePayload.scheduled_publish_at = body.scheduled_publish_at || null;
  }

  if (Object.keys(updatePayload).length === 0) {
    return NextResponse.json({ success: true });
  }

  const { error } = await supabase
    .from("contributions")
    .update(updatePayload)
    .eq("id", body.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (previousCoverUrl) {
    await deleteStorageObjectByPublicUrl(supabase, previousCoverUrl);
  }

  // Rebuild Astro déclenché manuellement via le bouton "Mettre à jour le site"
  // (route /api/content/deploy), pour permettre de batcher plusieurs publications.

  return NextResponse.json({ success: true });
}

// DELETE : suppression (editeur et admin autorises, confirmation cote UI)
export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID requis" }, { status: 400 });
  }

  const { error } = await supabase.from("contributions").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
