#!/usr/bin/env node
/**
 * Génère le jumeau social manquant (`<nom>-og.jpg`, 1200×630) à côté de chaque
 * cover AVIF déjà présente dans le Storage.
 *
 * Pourquoi : LinkedIn, Facebook et X n'affichent pas l'AVIF dans leurs aperçus
 * (ils acceptent JPEG, PNG, GIF). Les contenus publiés avant la mise en place
 * du jumeau automatique côté upload sortiraient donc sans visuel au partage.
 *
 * Pour chaque cover de `dossiers` et `contributions` :
 *   1. Si l'URL ne pointe pas vers notre bucket 'media' → skip
 *   2. Si le jumeau `-og.jpg` existe déjà → skip
 *   3. Download l'original, recadre en 1200×630 (cover, centré), encode JPEG q82
 *   4. Upload à côté, même dossier, même basename suffixé `-og`
 *
 * Aucune écriture en base : le site dérive l'URL par convention.
 *
 * Idempotent : relancer ne régénère pas ce qui existe.
 *
 * Usage :
 *   node scripts/backfill-og-images.mjs --dry-run      # liste sans rien écrire
 *   node scripts/backfill-og-images.mjs                # exécute
 *   node scripts/backfill-og-images.mjs --limit=3      # s'arrête après 3
 *   node scripts/backfill-og-images.mjs --force        # régénère même si présent
 */

import { readFileSync } from "node:fs";
import { resolve, join, dirname, basename } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";

// ─── Args ──────────────────────────────────────────────────
const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const FORCE = args.includes("--force");
const LIMIT = (() => {
  const a = args.find((x) => x.startsWith("--limit="));
  return a ? parseInt(a.split("=")[1], 10) || Infinity : Infinity;
})();

// ─── Env ───────────────────────────────────────────────────
const ROOT = resolve(fileURLToPath(import.meta.url), "../..");
const envFile = readFileSync(join(ROOT, ".env.local"), "utf8");
const env = Object.fromEntries(
  envFile
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#") && l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("❌ Manque SUPABASE_URL ou SERVICE_ROLE_KEY dans .env.local");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const BUCKET = "media";

// Doit rester aligné sur src/lib/image.ts — toute divergence produirait des
// jumeaux que le site ne saurait pas trouver.
const SOCIAL_SUFFIX = "-og";
const SOCIAL_WIDTH = 1200;
const SOCIAL_HEIGHT = 630;

// ─── Helpers ───────────────────────────────────────────────

function parseStorageUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const m = u.pathname.match(/\/storage\/v1\/object\/public\/([^/]+)\/(.+)$/);
    if (!m) return null;
    const [, bucket, path] = m;
    if (bucket !== BUCKET) return null;
    return decodeURIComponent(path);
  } catch {
    return null;
  }
}

function socialPath(path) {
  const dot = path.lastIndexOf(".");
  const base = dot > 0 ? path.slice(0, dot) : path;
  return `${base}${SOCIAL_SUFFIX}.jpg`;
}

async function exists(path) {
  const dir = dirname(path);
  const name = basename(path);
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .list(dir === "." ? "" : dir, { search: name, limit: 100 });
  if (error) return false;
  return (data || []).some((f) => f.name === name);
}

async function download(path) {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw new Error(`download ${path} : ${error.message}`);
  return Buffer.from(await data.arrayBuffer());
}

// ─── Collecte ──────────────────────────────────────────────

async function collect() {
  const rows = [];
  for (const table of ["dossiers", "contributions"]) {
    const { data, error } = await supabase
      .from(table)
      .select("id, slug, cover_image_url");
    if (error) {
      console.error(`❌ lecture ${table} : ${error.message}`);
      process.exit(1);
    }
    for (const r of data || []) {
      if (r.cover_image_url) rows.push({ table, ...r });
    }
  }
  return rows;
}

// ─── Main ──────────────────────────────────────────────────

const rows = await collect();
console.log(`${rows.length} contenu(s) avec une cover\n`);

let done = 0;
let skipped = 0;
let failed = 0;

for (const row of rows) {
  if (done >= LIMIT) {
    console.log(`\n(limite de ${LIMIT} atteinte)`);
    break;
  }

  const label = `${row.table}/${row.slug}`.slice(0, 54).padEnd(56);
  const src = parseStorageUrl(row.cover_image_url);

  if (!src) {
    console.log(`${label} skip — cover hors de notre bucket`);
    skipped++;
    continue;
  }

  const dest = socialPath(src);

  if (!FORCE && (await exists(dest))) {
    console.log(`${label} skip — jumeau déjà présent`);
    skipped++;
    continue;
  }

  if (DRY_RUN) {
    console.log(`${label} À GÉNÉRER → ${dest}`);
    done++;
    continue;
  }

  try {
    const input = await download(src);
    const out = await sharp(input, { failOn: "none" })
      .rotate()
      .resize(SOCIAL_WIDTH, SOCIAL_HEIGHT, { fit: "cover", position: "centre" })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(dest, out, { contentType: "image/jpeg", upsert: true });
    if (error) throw new Error(error.message);

    console.log(`${label} ok — ${(out.length / 1024).toFixed(0)} ko`);
    done++;
  } catch (err) {
    console.error(`${label} ÉCHEC — ${err.message}`);
    failed++;
  }
}

console.log(
  `\n${DRY_RUN ? "[dry-run] " : ""}${done} généré(s), ${skipped} ignoré(s), ${failed} échec(s)`
);
if (failed) process.exitCode = 1;
