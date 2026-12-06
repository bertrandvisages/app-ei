import type { SitePageDef } from "../site-pages";

// Page glossaire : seul le contenu éditorial (héro) est éditable. Les termes
// et leurs définitions restent gérés dans le code du site
// (src/data/glossary.ts), fichier partagé avec le composant GlossaryTooltips.
export const page: SitePageDef =
  {
    key: "glossaire",
    label: "Glossaire",
    group: "Ressources",
    path: "/glossaire",
    seo: {
      title: "Glossaire — L'Université du non coté",
      description:
        "Tous les termes clés du non coté expliqués simplement : véhicules, acteurs, opérations, dette privée, performance, levée de fonds, réglementation, tokenisation.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/glossaire-hero.avif", defaultAlt: "Lettres en relief cuivré reliées par des lignes sur fond sombre" },
      { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Ressources" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "{Glossaire}" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Tous les termes clés du non&nbsp;coté expliqués simplement." },
    ],
  };
