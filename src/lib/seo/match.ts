// Correspondance entre un mot-clé suivi et les requêtes Search Console.
// Pur (aucune dépendance) : utilisé côté serveur ET côté client.
//
// Syntaxe d'un mot-clé :
//   - « a / b »          → plusieurs formulations suivies ensemble
//   - « multiple (TVPI) » → la parenthèse devient une formulation de plus
//
// Modes :
//   - exact    → la requête est exactement l'une des formulations
//   - contains → la requête contient l'une des formulations
//   - variants → comme exact, mais tolère accents, tirets, apostrophes et
//                pluriel/accord : « capital-risque » couvre « capital risque »,
//                « définition » couvre « definition », « coté » couvre « cotées ».
//                Les internautes tapent sans accents ni tirets : c'est le mode
//                par défaut.

export type MatchType = "exact" | "contains" | "variants";

export const MATCH_LABELS: Record<MatchType, string> = {
  variants: "Variantes (accents, tirets, pluriel)",
  exact: "Requête exacte",
  contains: "Requêtes qui contiennent",
};

// Search Console renvoie les requêtes en minuscules, espaces simples.
export function normalizeKeyword(raw: string): string {
  return raw.toLowerCase().replace(/\s+/g, " ").trim();
}

export function splitAlternatives(keyword: string): string[] {
  const k = normalizeKeyword(keyword);
  const inner = [...k.matchAll(/\(([^)]*)\)/g)].map((m) => m[1]);
  const outer = k.replace(/\([^)]*\)/g, " ");
  const alts = [outer, ...inner]
    .flatMap((part) => part.split("/"))
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return [...new Set(alts)];
}

export function isComposite(keyword: string): boolean {
  return splitAlternatives(keyword).length > 1;
}

const ACCENT_CLASS: Record<string, string> = {
  a: "[aàâä]",
  e: "[eéèêë]",
  i: "[iîï]",
  o: "[oôö]",
  u: "[uùûü]",
  c: "[cç]",
  y: "[yÿ]",
};

const SEP = "[\\s\\-'’]*";

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
}

function stripAccents(s: string): string {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function letters(s: string): string {
  return [...s].map((ch) => ACCENT_CLASS[ch] ?? escapeRe(ch)).join("");
}

// Accord / pluriel facultatifs dans les deux sens :
//   coté → cote, cotée, cotés, cotées ; plus-values → plus value ;
//   entreprises → entreprise. Rien sur les nombres, sigles d'une lettre et
//   mots en x/z.
function wordPattern(word: string): string {
  if (word.length < 2 || !/[a-z]$/.test(word) || /[xz]$/.test(word)) return letters(word);
  let stem = word;
  if (stem.length > 3 && stem.endsWith("s")) stem = stem.slice(0, -1); // cotees → cotee
  if (stem.endsWith("ee")) stem = stem.slice(0, -1); // cotee → cote
  return stem.endsWith("e") ? `${letters(stem)}e?s?` : `${letters(stem)}s?`;
}

function variantPattern(alt: string): string {
  const words = stripAccents(alt).split(/[\s\-'’]+/).filter(Boolean);
  return words.map(wordPattern).join(SEP);
}

// Filtre Search Console (opérateur + expression) pour un mot-clé.
// Les regex sont en syntaxe RE2 (celle de l'API) : classes, ?, *, (?:…), ^$.
export function gscFilterFor(
  keyword: string,
  match: MatchType
): { operator: "equals" | "contains" | "includingRegex"; expression: string } {
  const alts = splitAlternatives(keyword);
  if (match === "variants") {
    return { operator: "includingRegex", expression: `^(?:${alts.map(variantPattern).join("|")})$` };
  }
  if (alts.length === 1) {
    return { operator: match === "contains" ? "contains" : "equals", expression: alts[0] };
  }
  const group = `(?:${alts.map(escapeRe).join("|")})`;
  return { operator: "includingRegex", expression: match === "contains" ? group : `^${group}$` };
}

// Regex RE2 « la requête CONTIENT le mot-clé », en tolérant les variantes
// (accents, tirets, pluriel). Sert au brief : toutes les recherches réelles
// autour du mot-clé (« fcpi definition » → « fcpi definition et avantages »).
export function containsVariantsExpression(keyword: string): string {
  return `(?:${splitAlternatives(keyword).map(variantPattern).join("|")})`;
}

// Forme canonique pour repérer deux mots-clés qui visent les mêmes requêtes
// (« sociétés de capital risque » ≈ « société de capital-risque »).
export function canonical(text: string): string {
  return stripAccents(normalizeKeyword(text))
    .split(/[\s\-'’]+/)
    .filter(Boolean)
    .map((w) => w.replace(/(?:e?s|x|e)$/, ""))
    .join(" ");
}
