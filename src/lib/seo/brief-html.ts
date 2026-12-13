// Pur (aucune dépendance serveur) : utilisé côté client par le bouton
// « Créer le dossier à partir du brief ».

import type { Brief } from "@/lib/seo/brief";

// Clé lue par la page Dossiers pour pré-remplir « Nouveau dossier ».
export const DOSSIER_PREFILL_KEY = "dossier_prefill";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Squelette HTML du dossier : le plan, avec sous chaque titre la consigne
// à remplacer par le texte (en italique, préfixée « À rédiger »).
export function briefToHtml(b: Pick<Brief, "outline" | "questions" | "internal_links" | "angle">): string {
  const todo = (s: string) => `<p><em>À rédiger : ${esc(s)}</em></p>`;
  const parts: string[] = [todo(`introduction. ${b.angle}`)];
  for (const s of b.outline) {
    parts.push(`<h2>${esc(s.h2)}</h2>`, todo(s.notes));
    for (const h3 of s.h3) parts.push(`<h3>${esc(h3)}</h3>`, todo("développer ce point."));
  }
  if (b.internal_links.length) {
    parts.push(
      todo(
        `placer ces liens dans le texte : ${b.internal_links.map((l) => `«\u00a0${l.anchor}\u00a0» vers ${l.url}`).join("\u00a0; ")}.`
      )
    );
  }
  return parts.join("");
}
