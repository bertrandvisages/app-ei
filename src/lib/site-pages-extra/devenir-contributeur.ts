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
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/devenir-contributeur-hero.avif", defaultAlt: "" },
      { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Contributeurs" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Devenir {contributeur}" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", multiline: true, defaultValue: "Vous êtes un expert du non&nbsp;coté&nbsp;? Proposez un dossier ou une opinion à L'Université. Notre comité de rédaction étudie chaque contribution avec attention." },
      // Formulaire — bloc « Vous »
      { key: "form.identity.title", label: "Bloc identité — titre", kind: "text", section: "Formulaire", defaultValue: "Vous" },
      { key: "form.identity.hint", label: "Bloc identité — intro", kind: "text", section: "Formulaire", defaultValue: "Pour qu'on puisse vous recontacter." },
      // Formulaire — bloc « Votre proposition »
      { key: "form.proposal.title", label: "Bloc proposition — titre", kind: "text", section: "Formulaire", defaultValue: "Votre proposition" },
      { key: "form.proposal.hint", label: "Bloc proposition — intro", kind: "text", section: "Formulaire", defaultValue: "Présentez brièvement votre intention, puis détaillez votre contribution." },
      // Message de succès
      { key: "success.titre", label: "Message de succès — titre", kind: "text", section: "Message de succès", defaultValue: "Merci pour votre proposition&nbsp;!" },
      { key: "success.texte", label: "Message de succès — texte", kind: "text", section: "Message de succès", defaultValue: "Notre comité de rédaction l'étudie et reviendra vers vous très bientôt." },
    ],
  };
