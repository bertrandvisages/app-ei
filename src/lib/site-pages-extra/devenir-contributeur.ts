import type { SitePageDef } from "../site-pages";

export const page: SitePageDef =
  {
    key: "devenir-contributeur",
    label: "Devenir contributeur",
    group: "À propos",
    path: "/devenir-contributeur",
    seo: {
      title: "Devenir contributeur — L'Université du non coté",
      description:
        "Proposez un dossier ou une opinion à L'Université du non coté. Nous publions les contributions d'experts de toutes les familles du non coté.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/devenir-contributeur-hero.avif", defaultAlt: "Homme à lunettes écrivant dans un carnet entouré de documents imprimés" },
      { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Contributeurs" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Devenir {contributeur}" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", multiline: true, defaultValue: "Vous êtes un expert du non&nbsp;coté&nbsp;? Proposez un dossier ou une opinion à L'Université. Notre comité de rédaction étudie chaque contribution avec attention." },
      // Message de succès
      { key: "success.titre", label: "Message de succès — titre", kind: "text", section: "Message de succès", defaultValue: "Merci pour votre proposition&nbsp;!" },
      { key: "success.texte", label: "Message de succès — texte", kind: "text", section: "Message de succès", defaultValue: "Notre comité de rédaction l'étudie et reviendra vers vous très bientôt." },
    ],
  };
