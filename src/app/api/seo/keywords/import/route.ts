import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadSeoSetup } from "@/lib/seo/google";
import {
  backfillRange,
  EDITORIAL_FIELDS,
  normalizeKeyword,
  requireAdmin,
  syncMany,
  type SeoKeyword,
} from "@/lib/seo/keywords";

// Import du tableau de mots-clés (lu et prévisualisé côté client, cf.
// src/lib/seo/csv.ts). Le tableau fait foi pour les colonnes éditoriales
// (thème, volume, CPC, consignes…) : réimporter met à jour les mots-clés
// existants SANS toucher à leur correspondance, page visée, notes ni
// historique. Les nouveaux mots-clés partent en mode « variantes » et
// reçoivent leurs 16 mois d'historique Search Console.
//
// POST { rows: ImportRow[] }

export const dynamic = "force-dynamic";

const MAX_ROWS = 1000;

type Incoming = Record<string, unknown> & { label?: unknown };

function str(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t : null;
}

function numOrNull(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export async function POST(request: Request) {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    let body: { rows?: Incoming[] };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Body JSON invalide" }, { status: 400 });
    }
    const incoming = Array.isArray(body.rows) ? body.rows : [];
    if (incoming.length === 0) {
      return NextResponse.json({ error: "Aucune ligne à importer" }, { status: 400 });
    }
    if (incoming.length > MAX_ROWS) {
      return NextResponse.json({ error: `Maximum ${MAX_ROWS} lignes par import` }, { status: 400 });
    }

    // Colonne « Page visée » présente dans le fichier : elle fait foi.
    const withTarget = incoming.some((r) => "target_url" in r);

    // Une ligne par mot-clé normalisé (la dernière l'emporte).
    const byKeyword = new Map<string, Record<string, unknown>>();
    for (const r of incoming) {
      const label = (str(r.label) ?? "").replace(/\s+/g, " ");
      const keyword = normalizeKeyword(label);
      if (!keyword || keyword.length > 300) continue;
      const record: Record<string, unknown> = { keyword, label };
      for (const f of EDITORIAL_FIELDS) {
        record[f] =
          f === "monthly_volume"
            ? (() => {
                const n = numOrNull(r[f]);
                return n == null ? null : Math.round(n);
              })()
            : f === "cpc" || f === "competition"
              ? numOrNull(r[f])
              : str(r[f]);
      }
      if (withTarget) record.target_url = str(r.target_url);
      byKeyword.set(keyword, record);
    }
    const records = [...byKeyword.values()];

    const admin = createAdminClient();
    const { data: existing, error: readError } = await admin.from("seo_keywords").select("keyword");
    if (readError) throw new Error(readError.message);
    const known = new Set((existing ?? []).map((k: { keyword: string }) => k.keyword));

    // Upsert sur `keyword` : ne contient ni match_type ni notes (ni
    // target_url si le fichier n'a pas cette colonne) → ces colonnes restent
    // intactes pour les mots-clés existants ; match_type prend sa valeur par
    // défaut (variants) pour les nouveaux.
    const saved: Pick<SeoKeyword, "id" | "keyword" | "match_type">[] = [];
    for (let i = 0; i < records.length; i += 200) {
      const { data, error } = await admin
        .from("seo_keywords")
        .upsert(records.slice(i, i + 200), { onConflict: "keyword" })
        .select("id, keyword, match_type");
      if (error) throw new Error(error.message);
      saved.push(...((data ?? []) as Pick<SeoKeyword, "id" | "keyword" | "match_type">[]));
    }

    const created = saved.filter((k) => !known.has(k.keyword));
    let synced = 0;
    let failed: { keyword: string; error?: string }[] = [];
    const { gsc } = await loadSeoSetup(admin);
    if (gsc && created.length > 0) {
      const { start, end } = backfillRange();
      const results = await syncMany(admin, gsc, created, start, end);
      failed = results.filter((r) => r.error);
      synced = results.length - failed.length;
    }

    return NextResponse.json({
      ok: true,
      created: created.length,
      updated: saved.length - created.length,
      skipped: incoming.length - records.length,
      synced,
      failed,
      googleConfigured: gsc !== null,
    });
  } catch (err) {
    console.error("[seo/keywords/import] Erreur:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erreur inconnue" },
      { status: 500 }
    );
  }
}
