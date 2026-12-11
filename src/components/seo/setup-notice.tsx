"use client";

import { Button } from "@/components/ui/button";

// Affiché tant que Google n'est pas connecté ou qu'aucune propriété n'est
// choisie (onglet Connexion).
export function SetupNotice({ problem, onSetup }: { problem: string | null; onSetup?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
      <div>
        <p className="font-medium">Connexion Google à terminer</p>
        <p>{problem ?? "Connectez un compte Google et choisissez la propriété."}</p>
      </div>
      {onSetup && (
        <Button size="sm" variant="outline" onClick={onSetup}>
          Ouvrir l&apos;onglet Connexion
        </Button>
      )}
    </div>
  );
}
