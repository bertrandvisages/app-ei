// Message d'erreur montré à l'écran : jamais le nom des services utilisés
// (SERPmantics, Gemini). Le message complet reste dans les logs serveur.
export function publicError(message: string): string {
  if (/SERPMANTICS_API_KEY|GEMINI_API_KEY/.test(message)) {
    return "Service momentanément indisponible : configuration du serveur incomplète.";
  }
  if (/pas prêt après/.test(message)) {
    return "L'analyse des pages concurrentes prend plus de temps que prévu : relancez dans quelques minutes.";
  }
  return message
    .replace(/SERPmantics/gi, "Analyse sémantique")
    .replace(/Gemini/gi, "Rédaction");
}
