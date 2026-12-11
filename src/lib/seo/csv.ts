// Lecture du tableau de mots-clés (export CSV Excel / Numbers / Sheets).
// Pur, utilisé côté client pour l'aperçu avant import.

export type ImportRow = {
  label: string;
  section: string | null;
  theme: string | null;
  popularity: string | null;
  variant_of: string | null;
  caution: string | null;
  seed_keyword: string | null;
  monthly_volume: number | null;
  cpc: number | null;
  competition: number | null;
  remark: string | null;
  // Présent uniquement si le fichier a une colonne « Page visée » : sinon
  // l'import ne touche pas aux pages visées déjà saisies.
  target_url?: string | null;
};

// Excel FR enregistre souvent en Windows-1252 : on tente l'UTF-8 strict
// d'abord, puis on retombe sur windows-1252.
export function decodeCsv(buffer: ArrayBuffer): string {
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    text = new TextDecoder("windows-1252").decode(buffer);
  }
  return text.replace(/^﻿/, "");
}

// Découpe CSV conforme (guillemets doublés, séparateur dans un champ cité,
// retours à la ligne dans un champ). Séparateur deviné sur la 1re ligne.
export function parseCsv(text: string): string[][] {
  const firstLine = text.split(/\r?\n/, 1)[0] ?? "";
  const sep = (firstLine.match(/;/g)?.length ?? 0) >= (firstLine.match(/,/g)?.length ?? 0) ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === sep) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

function norm(h: string): string {
  return h
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// En-têtes reconnus (après normalisation), du plus spécifique au plus large.
const COLUMNS: [keyof ImportRow, (h: string) => boolean][] = [
  ["seed_keyword", (h) => h.includes("depart")],
  ["label", (h) => h === "mot cle" || h === "mots cles" || h === "keyword" || h === "requete"],
  ["section", (h) => h.startsWith("section")],
  ["theme", (h) => h.startsWith("theme")],
  ["popularity", (h) => h.startsWith("popularite")],
  ["variant_of", (h) => h.includes("variante")],
  ["caution", (h) => h.startsWith("attention")],
  ["monthly_volume", (h) => h.startsWith("volume")],
  ["cpc", (h) => h.startsWith("cpc")],
  ["competition", (h) => h.startsWith("concurrence")],
  ["remark", (h) => h.startsWith("remarque") || h.startsWith("note")],
  ["target_url", (h) => h.startsWith("page") || h.startsWith("url") || h.includes("cible")],
];

function text(v: string | undefined): string | null {
  const t = (v ?? "").trim();
  return t ? t : null;
}

// « 3,3 » → 3.3 ; « 16 600 » → 16600 ; « n.d. » / vide → null.
function num(v: string | undefined): number | null {
  const t = (v ?? "").replace(/[\s  €]/g, "").replace(",", ".");
  if (!t || !/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

export function rowsFromCsv(text_: string): { rows: ImportRow[]; error?: string } {
  const table = parseCsv(text_);
  if (table.length < 2) return { rows: [], error: "Le fichier est vide." };
  const headers = table[0].map(norm);
  const index: Partial<Record<keyof ImportRow, number>> = {};
  headers.forEach((h, i) => {
    const col = COLUMNS.find(([key, test]) => index[key] === undefined && test(h));
    if (col) index[col[0]] = i;
  });
  if (index.label === undefined) {
    return { rows: [], error: "Colonne « Mot-clé » introuvable dans la première ligne." };
  }
  const get = (r: string[], k: keyof ImportRow) => (index[k] === undefined ? undefined : r[index[k]!]);
  const rows = table
    .slice(1)
    .map((r) => ({
      label: (get(r, "label") ?? "").replace(/\s+/g, " ").trim(),
      section: text(get(r, "section")),
      theme: text(get(r, "theme")),
      popularity: text(get(r, "popularity")),
      variant_of: text(get(r, "variant_of")),
      caution: text(get(r, "caution")),
      seed_keyword: text(get(r, "seed_keyword")),
      monthly_volume: num(get(r, "monthly_volume")),
      cpc: num(get(r, "cpc")),
      competition: num(get(r, "competition")),
      remark: text(get(r, "remark")),
      ...(index.target_url !== undefined ? { target_url: text(get(r, "target_url")) } : {}),
    }))
    .filter((r) => r.label);
  return { rows };
}
