// Registre des pages statiques éditables et de leurs zones (module
// « Contenu des pages » du dashboard).
//
// Chaque zone correspond 1:1 à un appel getZone / getZoneHtml / getZoneImage
// dans la page .astro du repo lenoncote. La clé `key` de la page et la clé
// `key` de la zone DOIVENT être identiques des deux côtés.
//
// `defaultValue` / `defaultAlt` = le contenu ACTUEL du site. Il sert à
// pré-remplir l'éditeur tant qu'aucune valeur n'a été enregistrée en base,
// pour qu'on édite le texte existant au lieu de repartir d'une page blanche.
// ⚠️ Seule duplication inter-repos assumée : ces valeurs doivent rester
// identiques au `fallback` passé dans la page .astro correspondante. Le site
// ne s'appuie JAMAIS sur ce fichier (il a son propre fallback) ; ici c'est
// uniquement du confort d'édition.

export type ZoneKind = "text" | "richtext" | "image";

export interface ZoneDef {
  key: string;
  label: string;
  kind: ZoneKind;
  help?: string;
  defaultValue?: string;
  defaultAlt?: string;
}

export interface SitePageDef {
  key: string;
  label: string;
  group: string;
  /** Chemin public, pour le lien « Voir la page ». */
  path: string;
  zones: ZoneDef[];
}

export const SITE_BASE_URL = "https://www.lenoncote.fr";

export const SITE_PAGES: SitePageDef[] = [
  {
    key: "mentions-legales",
    label: "Mentions légales",
    group: "Pages légales",
    path: "/mentions-legales",
    zones: [
      {
        key: "titre",
        label: "Titre de la page",
        kind: "text",
        defaultValue: "Mentions légales",
      },
      {
        key: "maj",
        label: "Date de dernière mise à jour",
        kind: "text",
        help: "S'affiche sous le titre et en bas de page. Ex. « 15 mai 2026 ».",
        defaultValue: "15 mai 2026",
      },
      {
        key: "editeur",
        label: "1. Éditeur du site",
        kind: "richtext",
        defaultValue:
          "<p>Le site internet « Université du non coté », accessible à l'adresse <a href=\"https://www.lenoncote.fr\">www.lenoncote.fr</a>, est édité par :</p><p><strong>ENTREPRENEUR INVEST</strong><br>Société par Actions Simplifiée à conseil d'administration<br>Capital social : 500 175,00 €<br>Siège social : 37 Avenue Pierre 1<sup>er</sup> de Serbie, 75008 Paris</p><p>SIRET : 431 633 452 00047<br>RCS Paris</p><p><strong>Directeur de la publication :</strong> Bertrand Folliet<br><strong>Webmaster :</strong> Bertrand Levet</p><p><strong>Contact :</strong><br>Email : <a href=\"mailto:contact@lenoncote.fr\">contact@lenoncote.fr</a><br>Adresse : 37 Avenue Pierre 1<sup>er</sup> de Serbie, 75008 Paris<br>Téléphone : <a href=\"tel:+33158186180\">01 58 18 61 80</a></p>",
      },
      {
        key: "hebergement",
        label: "2. Hébergement",
        kind: "richtext",
        defaultValue:
          "<p>Le site « Université du non coté » est hébergé par :</p><p><strong>Hostinger International Ltd.</strong><br>61 Lordou Vironos Street<br>6023 Larnaca<br>Chypre</p><p>Site web : <a href=\"https://www.hostinger.fr\" target=\"_blank\" rel=\"noopener\">www.hostinger.fr</a><br>Téléphone : +370 645 03378<br>Type d'hébergement : VPS (Serveur Privé Virtuel)</p>",
      },
      {
        key: "credits",
        label: "3. Crédits",
        kind: "richtext",
        defaultValue:
          "<p><strong>Conception :</strong> Entrepreneur Invest<br><strong>Réalisation et Webmaster :</strong> Bertrand Levet<br><strong>Directeur de la publication :</strong> Bertrand Folliet</p>",
      },
    ],
  },
  {
    key: "comprendre-le-non-cote",
    label: "Comprendre le non coté",
    group: "Pages éditoriales",
    path: "/comprendre-le-non-cote",
    zones: [
      {
        key: "hero.image",
        label: "Image de bannière (héro)",
        kind: "image",
        help: "Grande image en haut de la page.",
        defaultValue: "/images/ai/comprendre-hero.avif",
        defaultAlt: "",
      },
      {
        key: "audience.1.title",
        label: "Cible 1 — titre",
        kind: "text",
        defaultValue: "Particuliers",
      },
      {
        key: "audience.1.image",
        label: "Cible 1 — image",
        kind: "image",
        defaultValue: "/images/ai/a-qui-particuliers.avif",
        defaultAlt: "",
      },
      {
        key: "audience.1.body",
        label: "Cible 1 — texte",
        kind: "richtext",
        defaultValue:
          "<p>Pour celles et ceux qui souhaitent <strong>découvrir</strong> ces solutions d'investissement et en <strong>comprendre les mécanismes</strong>, les <strong>opportunités</strong> mais aussi les <strong>risques</strong>.<br><strong>Objectif :</strong> donner les clés pour <strong>décider en toute conscience</strong>, sans jargon ni complexité inutile.</p>",
      },
      {
        key: "audience.2.title",
        label: "Cible 2 — titre",
        kind: "text",
        defaultValue: "Professionnels",
      },
      {
        key: "audience.2.image",
        label: "Cible 2 — image",
        kind: "image",
        defaultValue: "/images/ai/a-qui-professionnels.avif",
        defaultAlt: "",
      },
      {
        key: "audience.2.body",
        label: "Cible 2 — texte",
        kind: "richtext",
        defaultValue:
          "<p>Conseillers en gestion de patrimoine, banquiers privés, family offices, courtiers, etc.<br>Ils y trouvent un <strong>outil de formation et de perfectionnement</strong> pour <strong>approfondir</strong> leurs connaissances et <strong>rester à jour</strong> dans un secteur en constante évolution, afin de <strong>mieux accompagner leurs clients</strong>.</p>",
      },
    ],
  },
  {
    key: "nous-contacter",
    label: "Nous contacter",
    group: "Pages éditoriales",
    path: "/nous-contacter",
    zones: [
      {
        key: "hero.eyebrow",
        label: "Sur-titre (eyebrow)",
        kind: "text",
        defaultValue: "Contact",
      },
      {
        key: "hero.subtitle",
        label: "Sous-titre d'introduction",
        kind: "richtext",
        defaultValue:
          'Une question, une suggestion ou une demande de partenariat ? Écrivez-nous via le formulaire ci-dessous ou directement à <a href="mailto:contact@lenoncote.fr">contact@lenoncote.fr</a>.',
      },
      {
        key: "success.titre",
        label: "Message de succès — titre",
        kind: "text",
        defaultValue: "Merci pour votre message !",
      },
      {
        key: "success.texte",
        label: "Message de succès — texte",
        kind: "text",
        defaultValue:
          "Nous l'avons bien reçu et reviendrons vers vous dès que possible.",
      },
    ],
  },
  {
    key: "cgu",
    label: "CGU",
    group: "Pages légales",
    path: "/cgu",
    zones: [
      {
        key: "titre",
        label: "Titre de la page",
        kind: "text",
        defaultValue: "Conditions Générales d'Utilisation",
      },
      {
        key: "header",
        label: "En-tête (site, URL, date)",
        kind: "richtext",
        help: "Le corps juridique (articles) reste géré dans le code.",
        defaultValue:
          'Site : Université du non coté — URL : <a href="https://www.lenoncote.fr">www.lenoncote.fr</a><br>Dernière mise à jour : 6 février 2026',
      },
    ],
  },
  {
    key: "politique-de-confidentialite",
    label: "Politique de confidentialité",
    group: "Pages légales",
    path: "/politique-de-confidentialite",
    zones: [
      {
        key: "titre",
        label: "Titre de la page",
        kind: "text",
        defaultValue: "Politique de Confidentialité",
      },
      {
        key: "header",
        label: "En-tête (site, URL, date)",
        kind: "richtext",
        help: "Le corps (sections numérotées) reste géré dans le code.",
        defaultValue:
          'Site : Université du non coté — URL : <a href="https://www.lenoncote.fr">www.lenoncote.fr</a><br>Dernière mise à jour : 6 février 2026',
      },
    ],
  },
  {
    key: "politique-de-cookies-ue",
    label: "Politique de cookies",
    group: "Pages légales",
    path: "/politique-de-cookies-ue",
    zones: [
      {
        key: "titre",
        label: "Titre de la page",
        kind: "text",
        defaultValue: "Politique de cookies",
      },
      {
        key: "header",
        label: "En-tête (site, URL, date)",
        kind: "richtext",
        help: "Le corps (sections + tableau) et la note EEA restent gérés dans le code.",
        defaultValue:
          'Site : Université du non coté<br>URL : <a href="https://www.lenoncote.fr">www.lenoncote.fr</a><br>Dernière mise à jour : 18 novembre 2026',
      },
    ],
  },
];

export function getSitePage(key: string): SitePageDef | undefined {
  return SITE_PAGES.find((p) => p.key === key);
}
