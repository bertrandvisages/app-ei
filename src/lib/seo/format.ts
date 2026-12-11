// Formatage FR des chiffres du module SEO (utilisable côté client).
// Intl insère déjà les espaces insécables (milliers, « % »).

const int = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });
const dec1 = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const pct = new Intl.NumberFormat("fr-FR", { style: "percent", maximumFractionDigits: 1 });
const compact = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 });

export const fmtInt = (n: number | null | undefined) => (n == null ? "–" : int.format(n));
export const fmtCompact = (n: number) => (Math.abs(n) >= 10000 ? compact.format(n) : int.format(n));
export const fmtPct = (n: number | null | undefined) => (n == null ? "–" : pct.format(n));
export const fmtPos = (n: number | null | undefined) => (n == null ? "–" : dec1.format(n));

export function fmtDuration(seconds: number): string {
  const s = Math.round(seconds);
  const m = Math.floor(s / 60);
  return `${m} min ${String(s % 60).padStart(2, "0")} s`;
}

const dayMonth = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export const fmtDay = (iso: string) => dayMonth.format(new Date(`${iso}T00:00:00Z`));
export const fmtFullDate = (iso: string) => fullDate.format(new Date(`${iso}T00:00:00Z`));

export function fmtDateTime(iso: string | null): string {
  if (!iso) return "jamais";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(new Date(iso));
}

// Écart relatif entre deux périodes, null si la base est nulle.
export function relDelta(cur: number | null, prev: number | null): number | null {
  if (cur == null || prev == null || prev === 0) return null;
  return (cur - prev) / prev;
}

// Chemin court d'une URL du site pour l'affichage.
export function shortPath(url: string): string {
  try {
    const u = new URL(url);
    return decodeURIComponent(u.pathname) || "/";
  } catch {
    return url;
  }
}

// Chemin comparable d'une page : URL complète ou chemin seul, avec ou sans
// « / » final (« /comprendre-le-non-cote » = « https://www…/comprendre-le-non-cote/ »).
export function pagePath(urlOrPath: string): string {
  let path = urlOrPath.trim();
  try {
    path = new URL(path, "https://x.invalid").pathname;
  } catch {
    // on garde la saisie
  }
  try {
    path = decodeURIComponent(path);
  } catch {
    // encodage invalide : on garde tel quel
  }
  if (!path.startsWith("/")) path = `/${path}`;
  return path.length > 1 ? path.replace(/\/+$/, "").toLowerCase() : "/";
}

export const samePage = (a: string, b: string) => pagePath(a) === pagePath(b);

export const PERIOD_OPTIONS = [
  { days: 7, label: "7 jours" },
  { days: 28, label: "28 jours" },
  { days: 90, label: "3 mois" },
  { days: 365, label: "12 mois" },
] as const;
