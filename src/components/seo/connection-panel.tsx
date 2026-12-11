"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { DeleteConfirmDialog } from "@/components/delete-confirm-dialog";
import { useSeoFetch } from "@/components/seo/use-seo-fetch";
import { fmtDateTime } from "@/lib/seo/format";

type Account = {
  id: string;
  google_email: string;
  connected_at: string;
  missingScopes: string[];
  sites: { siteUrl: string; permissionLevel: string }[];
  sitesError: string | null;
  properties: { propertyId: string; propertyName: string; accountName: string }[];
  propertiesError: string | null;
};

type Settings = {
  gsc_account_id: string | null;
  gsc_site_url: string | null;
  ga4_account_id: string | null;
  ga4_property_id: string | null;
  ga4_property_name: string | null;
};

type ConnectionResponse = {
  oauthConfigured: boolean;
  redirectUri: string;
  accounts: Account[];
  settings: Settings;
  ready: { gsc: boolean; ga4: boolean };
  problems: { gsc: string | null; ga4: string | null };
};

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-transparent px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const card = "space-y-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10";

// Onglet « Connexion » : comptes Google connectés (OAuth) et choix des
// propriétés Search Console / GA4. Plusieurs comptes possibles : la Search
// Console peut venir d'un compte et GA4 d'un autre.
export function ConnectionPanel({ onChanged }: { onChanged: () => void }) {
  const { data, error, loading, reload } = useSeoFetch<ConnectionResponse>("/api/seo/google");

  if (error) return <p className="text-sm text-red-700">{error}</p>;
  if (loading && !data) return <p className="py-12 text-center text-sm text-muted-foreground">Chargement des comptes Google…</p>;
  if (!data) return null;

  return (
    <ConnectionForm
      // Remonté à chaque changement des réglages enregistrés : les listes
      // déroulantes repartent des valeurs en base.
      key={JSON.stringify(data.settings) + data.accounts.map((a) => a.id).join()}
      data={data}
      onSaved={() => {
        reload();
        onChanged();
      }}
    />
  );
}

function ConnectionForm({ data, onSaved }: { data: ConnectionResponse; onSaved: () => void }) {
  const s = data.settings;
  const multi = data.accounts.length > 1;
  const [gsc, setGsc] = useState(s.gsc_account_id && s.gsc_site_url ? `${s.gsc_account_id}|${s.gsc_site_url}` : "");
  const [ga4, setGa4] = useState(s.ga4_account_id && s.ga4_property_id ? `${s.ga4_account_id}|${s.ga4_property_id}` : "");
  const [saving, setSaving] = useState<"gsc" | "ga4" | null>(null);
  const [toRemove, setToRemove] = useState<Account | null>(null);

  const gscSaved = s.gsc_account_id && s.gsc_site_url ? `${s.gsc_account_id}|${s.gsc_site_url}` : "";
  const ga4Saved = s.ga4_account_id && s.ga4_property_id ? `${s.ga4_account_id}|${s.ga4_property_id}` : "";
  const gscSiteChanges = gsc && s.gsc_site_url && gsc.split("|").slice(1).join("|") !== s.gsc_site_url;

  const put = async (kind: "gsc" | "ga4", body: Record<string, unknown>) => {
    setSaving(kind);
    try {
      const res = await fetch("/api/seo/google", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error ?? `Erreur ${res.status}`);
      if (out.resync) {
        toast.success(`Enregistré. Historique rechargé pour ${out.resync.keywords} mot(s)-clé(s)`);
      } else toast.success("Enregistré");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur");
    } finally {
      setSaving(null);
    }
  };

  const saveGsc = () => {
    const [accountId, ...rest] = gsc.split("|");
    put("gsc", { gsc_account_id: accountId, gsc_site_url: rest.join("|") });
  };

  const saveGa4 = () => {
    const [accountId, propertyId] = ga4.split("|");
    const prop = data.accounts.find((a) => a.id === accountId)?.properties.find((p) => p.propertyId === propertyId);
    put("ga4", { ga4_account_id: accountId, ga4_property_id: propertyId, ga4_property_name: prop?.propertyName ?? null });
  };

  return (
    <div className="space-y-6">
      {!data.oauthConfigured && (
        <div className="space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-medium">Client OAuth Google à créer</p>
          <ol className="list-decimal space-y-1 pl-5">
            <li>
              Google Cloud, Google Auth Platform{" "}: écran de consentement en audience «{" "}Externe{" "}», puis
              «{" "}Publier l&apos;application{" "}» (en mode Test, la connexion expire au bout de 7{" "}jours).
            </li>
            <li>
              Clients, Créer un client, type «{" "}Application Web{" "}», URI de redirection autorisé{" "}:
              <code className="ml-1 rounded bg-amber-100 px-1 break-all">{data.redirectUri}</code>
            </li>
            <li>Activer les API Search Console, Google Analytics Data et Google Analytics Admin.</li>
            <li>
              Coolify{" "}: <code>GOOGLE_OAUTH_CLIENT_ID</code> et <code>GOOGLE_OAUTH_CLIENT_SECRET</code> en Runtime, puis
              Redeploy.
            </li>
          </ol>
        </div>
      )}

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-medium">Comptes Google connectés</h3>
            <p className="text-xs text-muted-foreground">
              Accès en lecture seule à Search Console et Google Analytics. Un compte par personne si besoin (agence, client).
            </p>
          </div>
          {data.oauthConfigured ? (
            // Navigation complète (pas fetch) : on part chez Google et on revient.
            <a href="/api/seo/google/connect" className={buttonVariants()}>
              Connecter un compte Google
            </a>
          ) : (
            <Button disabled>Connecter un compte Google</Button>
          )}
        </div>
        {data.accounts.length === 0 ? (
          <p className="text-sm text-muted-foreground">Aucun compte connecté.</p>
        ) : (
          <ul className="divide-y rounded-md border">
            {data.accounts.map((a) => (
              <li key={a.id} className="flex flex-wrap items-start justify-between gap-2 px-3 py-2 text-sm">
                <div className="space-y-0.5">
                  <p className="font-medium">{a.google_email}</p>
                  <p className="text-xs text-muted-foreground">
                    Connecté le {fmtDateTime(a.connected_at)} · {a.sites.length} propriété(s) Search Console ·{" "}
                    {a.properties.length} propriété(s) GA4
                  </p>
                  {a.missingScopes.length > 0 && (
                    <p className="text-xs text-red-700">
                      Accès non accordé{" "}: {a.missingScopes.join(", ")}. Reconnectez le compte en cochant toutes les cases.
                    </p>
                  )}
                  {a.sitesError && <p className="text-xs text-red-700">{a.sitesError}</p>}
                  {a.propertiesError && <p className="text-xs text-red-700">{a.propertiesError}</p>}
                </div>
                <Button variant="ghost" size="sm" className="text-red-700" onClick={() => setToRemove(a)}>
                  Déconnecter
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className={card}>
          <div>
            <h3 className="font-medium">Search Console</h3>
            <p className="text-xs text-muted-foreground">Sert aux mots-clés et à l&apos;onglet Search Console.</p>
          </div>
          <select className={selectClass} value={gsc} onChange={(e) => setGsc(e.target.value)} aria-label="Propriété Search Console">
            <option value="">Choisir une propriété…</option>
            {data.accounts.flatMap((a) =>
              a.sites.map((site) => (
                <option key={`${a.id}|${site.siteUrl}`} value={`${a.id}|${site.siteUrl}`}>
                  {site.siteUrl}
                  {multi ? ` (${a.google_email})` : ""}
                </option>
              ))
            )}
          </select>
          {!data.ready.gsc && data.problems.gsc && <p className="text-xs text-amber-800">{data.problems.gsc}</p>}
          {s.gsc_site_url && !s.gsc_account_id && (
            <p className="text-xs text-amber-800">
              {s.gsc_site_url} était choisie, mais son compte a été déconnecté. Reconnectez-le ou choisissez une autre propriété.
            </p>
          )}
          {gscSiteChanges && (
            <p className="text-xs text-amber-800">
              Changer de propriété efface l&apos;historique des mots-clés et recharge 16 mois depuis la nouvelle.
            </p>
          )}
          <Button onClick={saveGsc} disabled={!gsc || gsc === gscSaved || saving !== null}>
            {saving === "gsc" ? (gscSiteChanges ? "Rechargement de l'historique…" : "Enregistrement…") : "Enregistrer"}
          </Button>
        </section>

        <section className={card}>
          <div>
            <h3 className="font-medium">Google Analytics 4</h3>
            <p className="text-xs text-muted-foreground">Sert à l&apos;onglet Analytics.</p>
          </div>
          <select className={selectClass} value={ga4} onChange={(e) => setGa4(e.target.value)} aria-label="Propriété GA4">
            <option value="">Choisir une propriété…</option>
            {data.accounts.flatMap((a) =>
              a.properties.map((p) => (
                <option key={`${a.id}|${p.propertyId}`} value={`${a.id}|${p.propertyId}`}>
                  {p.accountName} › {p.propertyName} ({p.propertyId}){multi ? ` (${a.google_email})` : ""}
                </option>
              ))
            )}
          </select>
          {!data.ready.ga4 && data.problems.ga4 && <p className="text-xs text-amber-800">{data.problems.ga4}</p>}
          <Button onClick={saveGa4} disabled={!ga4 || ga4 === ga4Saved || saving !== null}>
            {saving === "ga4" ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </section>
      </div>

      <DeleteConfirmDialog
        open={toRemove !== null}
        onOpenChange={(o) => !o && setToRemove(null)}
        itemLabel={`la connexion du compte ${toRemove?.google_email ?? ""}`}
        description="L'accès est révoqué chez Google. L'historique des mots-clés est conservé ; la propriété choisie sera rattachée à nouveau si vous reconnectez ce compte."
        onConfirm={async () => {
          if (!toRemove) return;
          try {
            const res = await fetch(`/api/seo/google?account=${toRemove.id}`, { method: "DELETE" });
            const out = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(out.error ?? `Erreur ${res.status}`);
            toast.success("Compte déconnecté");
            onSaved();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erreur");
          }
        }}
      />
    </div>
  );
}
