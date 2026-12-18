"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { canSeo } from "@/lib/roles";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Générateur de liens UTM. Les valeurs source / support des canaux suivent
// le regroupement par défaut de GA4, pour que chaque visite tombe dans le bon
// canal (E-mail, Réseaux sociaux, Réseaux sociaux payants…) de l'onglet
// Analytics. Rien n'est envoyé au serveur : l'historique reste dans le
// navigateur.

const NB = " ";
const SITE = "https://www.lenoncote.fr/";
const HISTORY_KEY = "utm_history";

type Channel = { id: string; label: string; source: string; medium: string; ga4: string; sourceHint?: string };

const CHANNELS: Channel[] = [
  { id: "newsletter", label: "Newsletter", source: "newsletter", medium: "email", ga4: "E-mail" },
  { id: "email", label: "E-mail individuel / signature", source: "email", medium: "email", ga4: "E-mail" },
  { id: "linkedin", label: "LinkedIn (publication)", source: "linkedin", medium: "social", ga4: "Réseaux sociaux" },
  { id: "linkedin-ads", label: "LinkedIn Ads", source: "linkedin", medium: "cpc", ga4: "Réseaux sociaux payants" },
  { id: "facebook", label: "Facebook (publication)", source: "facebook", medium: "social", ga4: "Réseaux sociaux" },
  { id: "instagram", label: "Instagram (publication)", source: "instagram", medium: "social", ga4: "Réseaux sociaux" },
  { id: "meta-ads", label: "Meta Ads (Facebook / Instagram)", source: "facebook", medium: "cpc", ga4: "Réseaux sociaux payants" },
  { id: "x", label: "X (Twitter)", source: "twitter", medium: "social", ga4: "Réseaux sociaux" },
  { id: "youtube", label: "YouTube", source: "youtube", medium: "video", ga4: "Vidéo" },
  {
    id: "partenaire",
    label: "Site partenaire / article invité",
    source: "",
    medium: "referral",
    ga4: "Sites référents",
    sourceHint: "nom du partenaire, ex. boursorama",
  },
  { id: "sms", label: "SMS", source: "sms", medium: "sms", ga4: "SMS" },
  { id: "display", label: "Bannière publicitaire", source: "", medium: "display", ga4: "Display", sourceHint: "nom du site, ex. lesechos" },
  { id: "autre", label: "Autre (saisie libre)", source: "", medium: "", ga4: "selon les valeurs saisies" },
];

// Minuscules, sans accents ni espaces : « Lettre de Mars » → « lettre-de-mars ».
function slug(v: string): string {
  return v
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_.-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

type HistoryItem = { url: string; channel: string; campaign: string; at: string };

function readHistory(): HistoryItem[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
  } catch {
    return [];
  }
}

export default function UtmPage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [url, setUrl] = useState(SITE);
  const [channelId, setChannelId] = useState("newsletter");
  const [source, setSource] = useState("newsletter");
  const [medium, setMedium] = useState("email");
  const [campaign, setCampaign] = useState("");
  const [content, setContent] = useState("");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return router.push("/login");
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
      if (!canSeo(profile?.role)) return router.push("/dashboard");
      setHistory(readHistory());
      setReady(true);
    })();
  }, [router]);

  const channel = CHANNELS.find((c) => c.id === channelId)!;

  const pickChannel = (id: string) => {
    const c = CHANNELS.find((x) => x.id === id)!;
    setChannelId(id);
    setSource(c.source);
    setMedium(c.medium);
  };

  const result = useMemo((): { link?: string; problem?: string; warning?: string } => {
    let target: URL;
    try {
      target = new URL(url.trim());
    } catch {
      return { problem: "Adresse invalide\u00a0: collez une adresse complète, commençant par https://" };
    }
    const s = slug(source);
    const m = slug(medium);
    const c = slug(campaign);
    if (!s) return { problem: "Indiquez la source." };
    if (!m) return { problem: "Indiquez le support." };
    if (!c) return { problem: "Donnez un nom à la campagne." };
    target.searchParams.set("utm_source", s);
    target.searchParams.set("utm_medium", m);
    target.searchParams.set("utm_campaign", c);
    const ct = slug(content);
    if (ct) target.searchParams.set("utm_content", ct);
    else target.searchParams.delete("utm_content");
    const warning = /(^|\.)lenoncote\.fr$/.test(target.hostname)
      ? undefined
      : "Cette adresse n'est pas sur lenoncote.fr : les visites ne seront pas mesurées dans notre Analytics.";
    return { link: target.toString(), warning };
  }, [url, source, medium, campaign, content]);

  const copy = async () => {
    if (!result.link) return;
    try {
      await navigator.clipboard.writeText(result.link);
      toast.success("Lien copié");
    } catch {
      toast.error("Copie impossible\u00a0: sélectionnez le lien à la main.");
      return;
    }
    const item: HistoryItem = { url: result.link, channel: channel.label, campaign: slug(campaign), at: new Date().toISOString() };
    const next = [item, ...history.filter((h) => h.url !== item.url)].slice(0, 20);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // stockage indisponible : l'historique reste en mémoire
    }
  };

  if (!ready) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Générateur UTM</h1>
        <p className="text-muted-foreground">
          Un lien tracé par canal de communication, pour retrouver ses visites dans SEO{NB}› Analytics{NB}› Campagnes.
        </p>
      </div>

      <section className="space-y-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <div className="space-y-2">
          <Label htmlFor="utm-url">Page du site à partager</Label>
          <Input id="utm-url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder={SITE} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="utm-channel">Canal</Label>
          <select
            id="utm-channel"
            value={channelId}
            onChange={(e) => pickChannel(e.target.value)}
            className="h-9 w-full rounded-md border bg-background px-3 text-sm"
          >
            {CHANNELS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">
            Apparaîtra dans Analytics sous «{NB}{channel.ga4}{NB}».
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="utm-campaign">Nom de la campagne</Label>
            <Input
              id="utm-campaign"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              placeholder="ex. newsletter-janvier-2027"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="utm-content">
              Variante <span className="font-normal text-muted-foreground">(facultatif)</span>
            </Label>
            <Input
              id="utm-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="ex. bouton-haut, visuel-b"
            />
          </div>
        </div>

        <details className="text-sm" open={!channel.source || !channel.medium}>
          <summary className="cursor-pointer text-muted-foreground">Source et support</summary>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="utm-source">Source (utm_source)</Label>
              <Input
                id="utm-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder={channel.sourceHint ?? "ex. linkedin"}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="utm-medium">Support (utm_medium)</Label>
              <Input id="utm-medium" value={medium} onChange={(e) => setMedium(e.target.value)} placeholder="ex. social" />
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Pré-remplis selon le canal. Ne les changez que si vous savez ce que vous faites{NB}: un support inconnu de
            Google range les visites en «{NB}Non attribué{NB}».
          </p>
        </details>

        <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
          {result.link ? (
            <>
              <p className="break-all font-mono text-sm">{result.link}</p>
              {result.warning && <p className="text-xs text-amber-800">{result.warning}</p>}
              <Button onClick={copy}>Copier le lien</Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">{result.problem}</p>
          )}
        </div>
      </section>

      <section className="space-y-2 text-sm text-muted-foreground">
        <p>
          Les visites n&apos;apparaissent que si le visiteur accepte les cookies de mesure, avec jusqu&apos;à
          24{NB}h de délai. Un même nom de campagne sur plusieurs canaux permet de comparer les canaux entre eux.
        </p>
      </section>

      {history.length > 0 && (
        <section className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
          <h3 className="border-b px-4 py-3 text-sm font-medium">Derniers liens copiés (sur cet ordinateur)</h3>
          <ul className="divide-y">
            {history.map((h) => (
              <li key={h.url} className="flex items-center gap-3 px-4 py-2 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs" title={h.url}>
                    {h.url}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {h.channel}, {h.campaign}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs"
                  onClick={() => navigator.clipboard.writeText(h.url).then(() => toast.success("Lien copié"))}
                >
                  Copier
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
