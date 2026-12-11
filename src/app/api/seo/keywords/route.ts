import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSeoConfig, periodRanges, addDays, isoDate } from "@/lib/seo/google";
import {
  aggregate,
  backfillRange,
  currentUserId,
  EDITORIAL_FIELDS,
  fetchDailyRows,
  KEYWORD_COLUMNS,
  normalizeKeyword,
  requireAdmin,
  syncKeyword,
  type MatchType,
  type SeoKeyword,
} from "@/lib/seo/keywords";

// CRUD des mots-clés suivis + leurs chiffres Search Console agrégés.
//
// GET  ?days=28              → liste + période courante / précédente + série
// GET  ?history=<id>&days=…  → historique quotidien d'un mot-clé (days=all ok)
// GET  ?names=1              → juste les mots-clés suivis
// POST { keyword, match_type?, target_url?, notes?, …éditorial } → crée + rattrapage 16 mois
// PUT  { id, ...champs }     → modifie (re-rattrapage si formulation/correspondance changée)
// DELETE ?id=<id>
// Import CSV en masse : /api/seo/keywords/import

export const dynamic = "force-dynamic";

function errorResponse(err: unknown, tag: string) {
  console.error(`[seo/keywords] ${tag}:`, err);
  return NextResponse.json(
    { error: err instanceof Error ? err.message : "Erreur inconnue" },
    { status: 500 }
  );
}

function cleanMatch(v: unknown): MatchType {
  return v === "contains" || v === "exact" ? v : "variants";
}

function cleanText(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t : null;
}

function cleanNumber(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v.replace(/[\s ]/g, "").replace(",", "."));
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

// Champs éditoriaux présents dans le body (mise à jour partielle).
function editorialPatch(body: Record<string, unknown>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  for (const f of EDITORIAL_FIELDS) {
    if (body[f] === undefined) continue;
    patch[f] =
      f === "monthly_volume"
        ? (() => {
            const n = cleanNumber(body[f]);
            return n == null ? null : Math.round(n);
          })()
        : f === "cpc" || f === "competition"
          ? cleanNumber(body[f])
          : cleanText(body[f]);
  }
  return patch;
}

export async function GET(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const url = new URL(request.url);
    const admin = createAdminClient();
    const config = getSeoConfig();

    // ---- Historique d'un mot-clé
    const historyId = url.searchParams.get("history");
    if (historyId) {
      const daysParam = url.searchParams.get("days");
      const end = addDays(isoDate(new Date()), -1);
      const from =
        daysParam === "all"
          ? "2000-01-01"
          : addDays(end, -(periodRanges(daysParam).days - 1));
      const rows = await fetchDailyRows(admin, from, end, [historyId]);
      return NextResponse.json({ rows });
    }

    // ---- Noms seuls (onglet Search Console : « déjà suivi ? »)
    if (url.searchParams.get("names") === "1") {
      const { data, error } = await admin.from("seo_keywords").select("keyword, match_type");
      if (error) throw new Error(error.message);
      return NextResponse.json({ keywords: data ?? [] });
    }

    // ---- Liste
    const period = periodRanges(url.searchParams.get("days"));
    const { data: keywords, error } = await admin
      .from("seo_keywords")
      .select(KEYWORD_COLUMNS)
      .order("keyword", { ascending: true });
    if (error) throw new Error(error.message);

    const rows = await fetchDailyRows(admin, period.prevStart, period.end);
    const byKeyword = new Map<string, typeof rows>();
    for (const r of rows) {
      const list = byKeyword.get(r.keyword_id) ?? [];
      list.push(r);
      byKeyword.set(r.keyword_id, list);
    }

    const list = ((keywords ?? []) as unknown as SeoKeyword[]).map((kw) => {
      const kwRows = byKeyword.get(kw.id) ?? [];
      const current = kwRows.filter((r) => r.date >= period.start);
      const previous = kwRows.filter((r) => r.date <= period.prevEnd);
      return {
        ...kw,
        current: aggregate(current),
        previous: aggregate(previous),
        series: current.map((r) => ({ date: r.date, position: r.position })),
      };
    });

    return NextResponse.json({
      config: {
        configured: config.configured,
        missing: config.missing,
        serviceAccountEmail: config.serviceAccountEmail,
      },
      period,
      keywords: list,
    });
  } catch (err) {
    return errorResponse(err, "GET");
  }
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 });
    }

    const raw = typeof body.keyword === "string" ? body.keyword.replace(/\s+/g, " ").trim() : "";
    const keyword = normalizeKeyword(raw);
    if (!keyword) {
      return NextResponse.json({ error: "Mot-clé vide" }, { status: 400 });
    }
    if (keyword.length > 300) {
      return NextResponse.json({ error: "Mot-clé trop long" }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: created, error } = await admin
      .from("seo_keywords")
      .insert({
        keyword,
        label: raw,
        match_type: cleanMatch(body.match_type),
        target_url: cleanText(body.target_url),
        notes: cleanText(body.notes),
        ...editorialPatch(body),
        created_by: await currentUserId(),
      })
      .select(KEYWORD_COLUMNS)
      .single();
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: `« ${raw} » est déjà suivi` }, { status: 409 });
      }
      throw new Error(error.message);
    }

    // Rattrapage immédiat des 16 mois disponibles. Si Google n'est pas encore
    // configuré ou refuse, le mot-clé reste créé : la prochaine synchro le
    // rattrapera (mot-clé jamais synchronisé → 16 mois).
    let syncError: string | null = null;
    if (getSeoConfig().configured) {
      try {
        const { start, end } = backfillRange();
        await syncKeyword(admin, created as unknown as SeoKeyword, start, end);
      } catch (err) {
        syncError = err instanceof Error ? err.message : String(err);
      }
    }

    return NextResponse.json({ keyword: created, syncError });
  } catch (err) {
    return errorResponse(err, "POST");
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
    const id = typeof body.id === "string" ? body.id : "";
    if (!id) return NextResponse.json({ error: "id manquant" }, { status: 400 });

    const admin = createAdminClient();
    const { data: before, error: readError } = await admin
      .from("seo_keywords")
      .select("id, keyword, match_type")
      .eq("id", id)
      .single();
    if (readError || !before) {
      return NextResponse.json({ error: "Mot-clé introuvable" }, { status: 404 });
    }

    // Mise à jour partielle : seuls les champs présents dans le body.
    const patch: Record<string, unknown> = editorialPatch(body);
    if (body.keyword !== undefined) {
      const raw = String(body.keyword).replace(/\s+/g, " ").trim();
      const k = normalizeKeyword(raw);
      if (!k) return NextResponse.json({ error: "Mot-clé vide" }, { status: 400 });
      patch.keyword = k;
      patch.label = raw;
    }
    if (body.match_type !== undefined) patch.match_type = cleanMatch(body.match_type);
    if (body.target_url !== undefined) patch.target_url = cleanText(body.target_url);
    if (body.notes !== undefined) patch.notes = cleanText(body.notes);

    const { data: updated, error } = await admin
      .from("seo_keywords")
      .update(patch)
      .eq("id", id)
      .select(KEYWORD_COLUMNS)
      .single();
    if (error) {
      if (error.code === "23505") {
        return NextResponse.json({ error: "Ce mot-clé est déjà suivi" }, { status: 409 });
      }
      throw new Error(error.message);
    }

    // Formulation ou type de correspondance changé : l'historique ne vaut
    // plus rien, on le vide et on refait le rattrapage.
    const kw = updated as unknown as SeoKeyword;
    let syncError: string | null = null;
    if (kw.keyword !== before.keyword || kw.match_type !== before.match_type) {
      await admin.from("seo_keyword_daily").delete().eq("keyword_id", id);
      await admin.from("seo_keywords").update({ last_synced_at: null }).eq("id", id);
      if (getSeoConfig().configured) {
        try {
          const { start, end } = backfillRange();
          await syncKeyword(admin, kw, start, end);
        } catch (err) {
          syncError = err instanceof Error ? err.message : String(err);
        }
      }
    }

    return NextResponse.json({ keyword: kw, syncError });
  } catch (err) {
    return errorResponse(err, "PUT");
  }
}

export async function DELETE(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id manquant" }, { status: 400 });

    const admin = createAdminClient();
    // L'historique part avec (on delete cascade).
    const { error } = await admin.from("seo_keywords").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return errorResponse(err, "DELETE");
  }
}
