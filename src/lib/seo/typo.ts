// Typographie française des textes générés (brief, brouillon), d'après la
// règle globale typo-fr : insécables avant ; : ? ! et dans « », petits mots
// liés au mot suivant, nombres jamais coupés, aucun tiret long ou moyen.

const NB = " ";

const SMALL_WORDS =
  "de|le|la|les|un|une|des|du|en|et|ou|à|y|dans|pour|avec|sans|sur|par|ce|se|ne|on|il|qui|que|au|aux";
const SMALL_RE = new RegExp(`(?<=^|[\\s\\u00a0(«])(${SMALL_WORDS})[ ]+(?=\\S)`, "giu");

// Texte brut (sans balises).
export function typo(s: string): string {
  return s
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/[  ]*([;:?!])/g, `${NB}$1`)
    .replace(/(https?) :/g, "$1:") // ne pas casser les URL
    .replace(/(\d) :(\d)/g, "$1:$2") // heures 10:30
    .replace(/«[  ]*/g, `«${NB}`)
    .replace(/[  ]*»/g, `${NB}»`)
    .replace(/(\d) (?=\d{3}\b)/g, `$1${NB}`)
    .replace(/(\d) (?=(?:%|€|ans?\b|mois\b))/g, `$1${NB}`)
    .replace(SMALL_RE, `$1${NB}`);
}

// HTML : corrige seulement les nœuds de texte (jamais les balises ni les
// attributs, donc jamais les URL).
export function typoHtml(html: string): string {
  return html
    .split(/(<[^>]*>)/)
    .map((part) => (part.startsWith("<") ? part : typo(part)))
    .join("");
}
