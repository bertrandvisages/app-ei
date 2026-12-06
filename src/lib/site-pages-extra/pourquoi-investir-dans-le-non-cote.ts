import type { SitePageDef } from "../site-pages";

export const page: SitePageDef =
  {
    key: "pourquoi-investir-dans-le-non-cote",
    label: "Pourquoi investir dans le non coté ?",
    group: "Comprendre le non coté",
    path: "/pourquoi-investir-dans-le-non-cote",
    seo: {
      title: "Pourquoi investir dans le non coté ? 4 raisons clés",
      description:
        "Diversifier son patrimoine, viser des rendements attractifs, soutenir l'économie réelle, alléger sa fiscalité : pourquoi investir dans le non coté.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/pourquoi-investir-hero.avif", defaultAlt: "Trois personnes analysant des graphiques financiers autour d'une table" },
      { key: "hero.badge", label: "Badge", kind: "text", section: "Héro", defaultValue: "4&nbsp;raisons d'investir" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Pourquoi investir dans&nbsp;le&nbsp;{non&nbsp;coté}&nbsp;?" },
      // Raison 1 : Diversifier
      { key: "raison.1.eyebrow", label: "Sur-titre", kind: "text", section: "Raison 1 : Diversifier", defaultValue: "Patrimoine" },
      { key: "raison.1.title", label: "Titre", kind: "text", section: "Raison 1 : Diversifier", defaultValue: "Diversifier" },
      { key: "raison.1.titleAccent", label: "Titre — suite (orange)", kind: "text", section: "Raison 1 : Diversifier", defaultValue: "son patrimoine" },
      { key: "raison.1.body", label: "Description", kind: "richtext", section: "Raison 1 : Diversifier", help: "Pas de paragraphe englobant (texte au fil).", defaultValue: "Le non coté permet de réduire la dépendance aux marchés boursiers et de <a class='unc-link' href='/fonds-multi-actifs'>diversifier</a> ses sources de rendement. En cas de crise financière, certains actifs non cotés peuvent mieux résister grâce à leur déconnexion relative des marchés publics." },
      { key: "raison.1.cta.label", label: "Bouton — libellé", kind: "text", section: "Raison 1 : Diversifier", defaultValue: "En savoir plus" },
      { key: "raison.1.cta.href", label: "Bouton — lien", kind: "text", section: "Raison 1 : Diversifier", defaultValue: "/quest-que-le-non-cote" },
      { key: "raison.1.image", label: "Image", kind: "image", section: "Raison 1 : Diversifier", defaultValue: "/images/wp/2025/11/diversifier-copie-1024x765.webp", defaultAlt: "Diversifier son patrimoine" },
      // Raison 2 : Rechercher des rendements
      { key: "raison.2.eyebrow", label: "Sur-titre", kind: "text", section: "Raison 2 : Rechercher des rendements", defaultValue: "Rendement" },
      { key: "raison.2.title", label: "Titre", kind: "text", section: "Raison 2 : Rechercher des rendements", defaultValue: "Rechercher des rendements" },
      { key: "raison.2.titleAccent", label: "Titre — suite (orange)", kind: "text", section: "Raison 2 : Rechercher des rendements", defaultValue: "potentiellement attractifs" },
      { key: "raison.2.body", label: "Description", kind: "richtext", section: "Raison 2 : Rechercher des rendements", help: "Pas de paragraphe englobant (texte au fil).", defaultValue: "Historiquement, le non coté a généré des performances intéressantes, souvent supérieures aux marchés cotés sur le long terme. Cependant, ces rendements s'accompagnent de risques plus élevés et d'une illiquidité importante." },
      { key: "raison.2.cta.label", label: "Bouton — libellé", kind: "text", section: "Raison 2 : Rechercher des rendements", defaultValue: "En savoir plus" },
      { key: "raison.2.cta.href", label: "Bouton — lien", kind: "text", section: "Raison 2 : Rechercher des rendements", defaultValue: "/comprendre-le-non-cote" },
      { key: "raison.2.image", label: "Image", kind: "image", section: "Raison 2 : Rechercher des rendements", defaultValue: "/images/wp/2025/11/rechercher-copie-1024x765.webp", defaultAlt: "Rechercher des rendements attractifs" },
      // Raison 3 : Soutenir
      { key: "raison.3.eyebrow", label: "Sur-titre", kind: "text", section: "Raison 3 : Soutenir", defaultValue: "Impact" },
      { key: "raison.3.title", label: "Titre", kind: "text", section: "Raison 3 : Soutenir", defaultValue: "Soutenir" },
      { key: "raison.3.titleAccent", label: "Titre — suite (orange)", kind: "text", section: "Raison 3 : Soutenir", defaultValue: "l'économie réelle" },
      { key: "raison.3.body", label: "Description", kind: "richtext", section: "Raison 3 : Soutenir", help: "Pas de paragraphe englobant (texte au fil).", defaultValue: "Investir dans le non coté, c'est financer directement des entreprises, des projets locaux ou des <a class='unc-link' href='/infrastructures'>infrastructures</a> durables. C'est donner du sens à son épargne en participant concrètement au développement économique et à la transition écologique." },
      { key: "raison.3.cta.label", label: "Bouton — libellé", kind: "text", section: "Raison 3 : Soutenir", defaultValue: "En savoir plus" },
      { key: "raison.3.cta.href", label: "Bouton — lien", kind: "text", section: "Raison 3 : Soutenir", defaultValue: "/capital-investissement" },
      { key: "raison.3.image", label: "Image", kind: "image", section: "Raison 3 : Soutenir", defaultValue: "/images/wp/2025/11/soutenir-copie-1024x765.webp", defaultAlt: "Soutenir l'économie réelle" },
      // Raison 4 : Bénéficier
      { key: "raison.4.eyebrow", label: "Sur-titre", kind: "text", section: "Raison 4 : Bénéficier", defaultValue: "Fiscalité" },
      { key: "raison.4.title", label: "Titre", kind: "text", section: "Raison 4 : Bénéficier", defaultValue: "Bénéficier" },
      { key: "raison.4.titleAccent", label: "Titre — suite (orange)", kind: "text", section: "Raison 4 : Bénéficier", defaultValue: "d'avantages fiscaux" },
      { key: "raison.4.body", label: "Description", kind: "richtext", section: "Raison 4 : Bénéficier", help: "Pas de paragraphe englobant (texte au fil).", defaultValue: "Certains supports d'investissement dans le non coté (FCPI, FIP, IR-PME) offrent des réductions d'impôt attractives, sous conditions de détention et de respect de certains critères." },
      { key: "raison.4.cta.label", label: "Bouton — libellé", kind: "text", section: "Raison 4 : Bénéficier", defaultValue: "En savoir plus" },
      { key: "raison.4.cta.href", label: "Bouton — lien", kind: "text", section: "Raison 4 : Bénéficier", defaultValue: "/avantages-fiscaux" },
      { key: "raison.4.image", label: "Image", kind: "image", section: "Raison 4 : Bénéficier", defaultValue: "/images/wp/2025/11/impot-copie-1024x765.webp", defaultAlt: "Avantages fiscaux du non coté" },
    ],
  };
