"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KeywordsPanel } from "@/components/seo/keywords-panel";
import { GscPanel } from "@/components/seo/gsc-panel";
import { Ga4Panel } from "@/components/seo/ga4-panel";
import { PERIOD_OPTIONS } from "@/lib/seo/format";

// Module SEO (admin) : mots-clés suivis + statistiques Search Console et GA4.
// Les routes /api/seo/* refont le contrôle admin côté serveur ; la
// vérification ici ne sert qu'à rediriger proprement.
export default function SeoPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [days, setDays] = useState<number>(28);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return router.push("/login");
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (profile?.role !== "admin") return router.push("/dashboard");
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">SEO</h1>
          <p className="text-muted-foreground">Mots-clés suivis, Search Console et Google Analytics</p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Période">
          {PERIOD_OPTIONS.map((p) => (
            <Button key={p.days} size="sm" variant={days === p.days ? "default" : "outline"} onClick={() => setDays(p.days)}>
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      <Tabs defaultValue="keywords">
        <TabsList>
          <TabsTrigger value="keywords">Mots-clés</TabsTrigger>
          <TabsTrigger value="gsc">Search Console</TabsTrigger>
          <TabsTrigger value="ga4">Analytics</TabsTrigger>
        </TabsList>
        <TabsContent value="keywords" className="pt-4">
          <KeywordsPanel days={days} />
        </TabsContent>
        <TabsContent value="gsc" className="pt-4">
          <GscPanel days={days} />
        </TabsContent>
        <TabsContent value="ga4" className="pt-4">
          <Ga4Panel days={days} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
