"use client";

import { canSeo } from "@/lib/roles";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KeywordsPanel } from "@/components/seo/keywords-panel";
import { GscPanel } from "@/components/seo/gsc-panel";
import { Ga4Panel } from "@/components/seo/ga4-panel";
import { ConnectionPanel } from "@/components/seo/connection-panel";
import { PERIOD_OPTIONS } from "@/lib/seo/format";

const TABS = ["keywords", "gsc", "ga4", "connexion"] as const;
type Tab = (typeof TABS)[number];

// Module SEO (admin et éditeur SEO) : mots-clés suivis, statistiques Search Console et GA4,
// connexion des comptes Google. Les routes /api/seo/* refont le contrôle
// admin côté serveur ; la vérification ici ne sert qu'à rediriger proprement.
export default function SeoPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [days, setDays] = useState<number>(28);
  const [tab, setTab] = useState<Tab>("keywords");
  // Les comptes Google (onglet Connexion) restent réservés aux admins.
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return router.push("/login");
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (!canSeo(profile?.role)) return router.push("/dashboard");
      setIsAdmin(profile?.role === "admin");

      // Retour de l'écran d'autorisation Google (cf. /api/seo/google/callback).
      const params = new URLSearchParams(window.location.search);
      const t = params.get("tab");
      if (t && (TABS as readonly string[]).includes(t) && (t !== "connexion" || profile?.role === "admin")) setTab(t as Tab);
      const google = params.get("google");
      if (google === "ok") toast.success(`Compte Google connecté : ${params.get("email") ?? ""}`);
      if (google === "error") toast.error(params.get("msg") ?? "Connexion Google impossible");
      if (params.size) window.history.replaceState(null, "", "/dashboard/seo");

      setReady(true);
    })();
  }, [router]);

  if (!ready) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  const goSetup = isAdmin ? () => setTab("connexion") : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">SEO</h1>
          <p className="text-muted-foreground">Mots-clés suivis, Search Console et Google Analytics</p>
        </div>
        {tab !== "connexion" && (
          <div className="flex gap-1" role="group" aria-label="Période">
            {PERIOD_OPTIONS.map((p) => (
              <Button key={p.days} size="sm" variant={days === p.days ? "default" : "outline"} onClick={() => setDays(p.days)}>
                {p.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList>
          <TabsTrigger value="keywords">Mots-clés</TabsTrigger>
          <TabsTrigger value="gsc">Search Console</TabsTrigger>
          <TabsTrigger value="ga4">Analytics</TabsTrigger>
          {isAdmin && <TabsTrigger value="connexion">Connexion</TabsTrigger>}
        </TabsList>
        <TabsContent value="keywords" className="pt-4">
          <KeywordsPanel days={days} onSetup={goSetup} />
        </TabsContent>
        <TabsContent value="gsc" className="pt-4">
          <GscPanel days={days} onSetup={goSetup} />
        </TabsContent>
        <TabsContent value="ga4" className="pt-4">
          <Ga4Panel days={days} onSetup={goSetup} />
        </TabsContent>
        {isAdmin && (
          <TabsContent value="connexion" className="pt-4">
            {/* Les autres onglets se rechargent d'eux-mêmes à l'ouverture. */}
            <ConnectionPanel onChanged={() => {}} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
