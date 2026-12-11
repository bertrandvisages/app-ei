"use client";

// Affiché tant que les variables Google ne sont pas en place dans Coolify.
export function SetupNotice({ missing, serviceAccountEmail }: { missing: string[]; serviceAccountEmail?: string | null }) {
  return (
    <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <p className="font-medium">Connexion Google à terminer</p>
      <p>
        Variables manquantes dans Coolify (Runtime, puis Redeploy)
        {" "}: {missing.map((m) => <code key={m} className="mr-1 rounded bg-amber-100 px-1">{m}</code>)}
      </p>
      <ol className="list-decimal space-y-1 pl-5">
        <li>Google Cloud : créer un compte de service, activer «{" "}Google Search Console API{" "}» et «{" "}Google Analytics Data API{" "}», télécharger sa clé JSON.</li>
        <li>Search Console : Paramètres, Utilisateurs et autorisations, ajouter l&apos;e-mail du compte de service.</li>
        <li>GA4 : Administration, Gestion des accès à la propriété, ajouter le même e-mail en Lecteur.</li>
        <li>
          Coolify : <code>GOOGLE_SERVICE_ACCOUNT_JSON</code> (la clé, idéalement en base64), <code>GSC_SITE_URL</code> (ex.{" "}
          <code>sc-domain:lenoncote.fr</code>), <code>GA4_PROPERTY_ID</code> (l&apos;identifiant numérique de la propriété).
        </li>
      </ol>
      {serviceAccountEmail && (
        <p>
          Compte de service détecté{" "}: <code className="rounded bg-amber-100 px-1">{serviceAccountEmail}</code>
        </p>
      )}
    </div>
  );
}
