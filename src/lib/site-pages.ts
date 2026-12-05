// Registre des pages statiques éditables et de leurs zones (module
// « Contenu des pages » du dashboard).
//
// Chaque zone correspond 1:1 à un appel getZone / getZoneHtml / getZoneImage /
// getZoneAccent dans la page .astro du repo lenoncote. La clé `key` de la page
// et la clé `key` de la zone DOIVENT être identiques des deux côtés.
//
// `defaultValue` / `defaultAlt` = le contenu ACTUEL du site. Il pré-remplit
// l'éditeur tant qu'aucune valeur n'a été enregistrée, pour qu'on édite le
// texte existant. ⚠️ Doit rester identique au `fallback` passé dans la page
// .astro. Le site ne s'appuie JAMAIS sur ce fichier (il a son propre fallback).
//
// Titres à accent : convention {accolades} = mot en orange (cf. getZoneAccent).

export type ZoneKind = "text" | "richtext" | "image";

export interface ZoneDef {
  key: string;
  label: string;
  kind: ZoneKind;
  /** Regroupement visuel dans l'éditeur (ex. « Héro », « FAQ »). */
  section?: string;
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
  /** Balises SEO éditables, communes à toutes les pages. */
  seo: { title: string; description: string };
  zones: ZoneDef[];
}

export const SITE_BASE_URL = "https://www.lenoncote.fr";

const SEO_SECTION = "Référencement (SEO)";

// Zones SEO (titre + description), identiques sur chaque page, générées depuis
// `def.seo`. Renvoyées en tête de la liste des zones par pageZones().
export function pageZones(def: SitePageDef): ZoneDef[] {
  return [
    {
      key: "seo.title",
      label: "Titre SEO (onglet + Google)",
      kind: "text",
      section: SEO_SECTION,
      help: "Balise <title> : onglet du navigateur et titre bleu sur Google.",
      defaultValue: def.seo.title,
    },
    {
      key: "seo.description",
      label: "Description SEO (Google)",
      kind: "text",
      section: SEO_SECTION,
      help: "Résumé sous le titre dans les résultats Google (~155 caractères).",
      defaultValue: def.seo.description,
    },
    ...def.zones,
  ];
}

export const SITE_PAGES: SitePageDef[] = [
  {
    key: "mentions-legales",
    label: "Mentions légales",
    group: "Pages légales",
    path: "/mentions-legales",
    seo: {
      title: "Mentions légales — L'Université du non coté",
      description:
        "Mentions légales de L'Université du non coté, le média éducatif de l'investissement non coté : éditeur du site, hébergement et crédits.",
    },
    zones: [
      { key: "titre", label: "Titre de la page", kind: "text", defaultValue: "Mentions légales" },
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
    seo: {
      title: "Comprendre le non coté : le guide de l'investisseur",
      description:
        "Un espace neutre et pédagogique pour comprendre les investissements non cotés. Pour les particuliers comme pour les professionnels.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/comprendre-hero.avif", defaultAlt: "" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = affiché en orange.", defaultValue: "Pourquoi une {université du non coté} ?" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Un essor du non coté auprès des particuliers : comprendre, apprendre et décider en toute conscience." },
      // Introduction
      { key: "intro.eyebrow", label: "Sur-titre", kind: "text", section: "Introduction", defaultValue: "Contexte" },
      { key: "intro.punchline", label: "Accroche", kind: "text", section: "Introduction", help: "Mot entre {accolades} = orange.", defaultValue: "Le non coté ne se réserve plus aux {institutionnels}." },
      { key: "intro.paragraph", label: "Paragraphe", kind: "richtext", section: "Introduction", defaultValue: "<p>Ces dernières années, les investissements hors marché boursier, appelés « non cotés », connaissent une croissance spectaculaire : <strong>+29 %</strong> de progression de la collecte des fonds de capital-investissement en 2024 par rapport à 2023. Longtemps réservés aux investisseurs institutionnels (banques, fonds de pension, grandes entreprises), ces actifs s'ouvrent désormais aux particuliers, grâce à de nouveaux produits et à la démocratisation des outils d'investissement.</p>" },
      // Dynamisme
      { key: "dynamisme.eyebrow", label: "Sur-titre", kind: "text", section: "Dynamisme", defaultValue: "Dynamisme" },
      { key: "dynamisme.title", label: "Titre", kind: "text", section: "Dynamisme", help: "Mot entre {accolades} = orange.", defaultValue: "Pourquoi ce {dynamisme} ?" },
      { key: "dynamisme.item1", label: "Carte 1", kind: "text", section: "Dynamisme", defaultValue: "Une décorrélation avec les marchés financiers, ce qui permet de diversifier son patrimoine." },
      { key: "dynamisme.item2", label: "Carte 2", kind: "text", section: "Dynamisme", defaultValue: "Des opportunités de rendement attractives, notamment via des projets innovants et porteurs (startups, infrastructures, transition énergétique, etc.)." },
      { key: "dynamisme.item3", label: "Carte 3", kind: "text", section: "Dynamisme", defaultValue: "Une volonté des épargnants de donner du sens à leurs placements, en finançant directement l'économie réelle." },
      { key: "dynamisme.conclusion", label: "Conclusion", kind: "richtext", section: "Dynamisme", defaultValue: "<p>Les actifs non cotés deviennent courants dans la gestion patrimoniale. Leur montée en puissance soulève cependant un enjeu clé : <strong>la compréhension par le grand public</strong>.</p>" },
      // Cibles
      { key: "audience.eyebrow", label: "Sur-titre", kind: "text", section: "Cibles", defaultValue: "Cibles" },
      { key: "audience.title", label: "Titre", kind: "text", section: "Cibles", help: "Mot entre {accolades} = orange.", defaultValue: "À qui s'adresse {l'Université du non coté} ?" },
      { key: "audience.1.title", label: "Cible 1 — titre", kind: "text", section: "Cibles", defaultValue: "Particuliers" },
      { key: "audience.1.image", label: "Cible 1 — image", kind: "image", section: "Cibles", defaultValue: "/images/ai/a-qui-particuliers.avif", defaultAlt: "" },
      { key: "audience.1.body", label: "Cible 1 — texte", kind: "richtext", section: "Cibles", defaultValue: "<p>Pour celles et ceux qui souhaitent <strong>découvrir</strong> ces solutions d'investissement et en <strong>comprendre les mécanismes</strong>, les <strong>opportunités</strong> mais aussi les <strong>risques</strong>.<br><strong>Objectif :</strong> donner les clés pour <strong>décider en toute conscience</strong>, sans jargon ni complexité inutile.</p>" },
      { key: "audience.2.title", label: "Cible 2 — titre", kind: "text", section: "Cibles", defaultValue: "Professionnels" },
      { key: "audience.2.image", label: "Cible 2 — image", kind: "image", section: "Cibles", defaultValue: "/images/ai/a-qui-professionnels.avif", defaultAlt: "" },
      { key: "audience.2.body", label: "Cible 2 — texte", kind: "richtext", section: "Cibles", defaultValue: "<p>Conseillers en gestion de patrimoine, banquiers privés, family offices, courtiers, etc.<br>Ils y trouvent un <strong>outil de formation et de perfectionnement</strong> pour <strong>approfondir</strong> leurs connaissances et <strong>rester à jour</strong> dans un secteur en constante évolution, afin de <strong>mieux accompagner leurs clients</strong>.</p>" },
      // Univers mal connu
      { key: "univers.eyebrow", label: "Sur-titre", kind: "text", section: "Univers mal connu", defaultValue: "Enjeu" },
      { key: "univers.title", label: "Titre", kind: "text", section: "Univers mal connu", help: "Mot entre {accolades} = orange.", defaultValue: "Un univers d'investissement {encore mal connu}" },
      { key: "univers.p1", label: "Paragraphe 1", kind: "richtext", section: "Univers mal connu", defaultValue: "<p><strong>Un manque d'information claire et accessible.</strong> Vocabulaire technique voire opaque (FCPR, LBO, mezzanine…), barrières à l'entrée.</p>" },
      { key: "univers.p2", label: "Paragraphe 2", kind: "richtext", section: "Univers mal connu", defaultValue: "<p><strong>Une perception floue des risques et des opportunités.</strong> Le non coté reste perçu comme un monde d'« initiés », alors qu'il nécessite de comprendre :</p>" },
      { key: "univers.pillar1", label: "Pilier 1", kind: "text", section: "Univers mal connu", defaultValue: "Le potentiel de rendement" },
      { key: "univers.pillar2", label: "Pilier 2", kind: "text", section: "Univers mal connu", defaultValue: "Les risques de perte en capital" },
      { key: "univers.pillar3", label: "Pilier 3", kind: "text", section: "Univers mal connu", defaultValue: "La durée d'investissement" },
      // Notre approche
      { key: "approche.eyebrow", label: "Sur-titre", kind: "text", section: "Notre approche", defaultValue: "Méthode" },
      { key: "approche.title", label: "Titre", kind: "text", section: "Notre approche", help: "Mot entre {accolades} = orange.", defaultValue: "Notre {approche}" },
      { key: "approche.col1.title", label: "Colonne 1 — titre", kind: "text", section: "Notre approche", defaultValue: "Un espace neutre et pédagogique" },
      { key: "approche.col1.item1", label: "Colonne 1 — puce 1", kind: "richtext", section: "Notre approche", defaultValue: "<strong>Aucune incitation</strong> à investir dans un produit ou un acteur en particulier." },
      { key: "approche.col1.item2", label: "Colonne 1 — puce 2", kind: "richtext", section: "Notre approche", defaultValue: "<strong>Explications simples</strong>, illustrées d'<strong>exemples concrets</strong>." },
      { key: "approche.col1.item3", label: "Colonne 1 — puce 3", kind: "richtext", section: "Notre approche", defaultValue: "Un parcours <strong>progressif</strong>, du <strong>néophyte</strong> au <strong>professionnel averti</strong>." },
      { key: "approche.col2.title", label: "Colonne 2 — titre", kind: "text", section: "Notre approche", defaultValue: "Décrypter un univers passionnant mais complexe" },
      { key: "approche.col2.item1", label: "Colonne 2 — puce 1", kind: "richtext", section: "Notre approche", defaultValue: "Les <strong>types d'actifs</strong> : private equity, immobilier, dette privée, infrastructures, actifs alternatifs, etc." },
      { key: "approche.col2.item2", label: "Colonne 2 — puce 2", kind: "richtext", section: "Notre approche", defaultValue: "Les <strong>acteurs du marché</strong> et leurs rôles." },
      { key: "approche.col2.item3", label: "Colonne 2 — puce 3", kind: "richtext", section: "Notre approche", defaultValue: "Les <strong>mécanismes d'investissement</strong> et leurs implications pratiques." },
      { key: "approche.col2.item4", label: "Colonne 2 — puce 4", kind: "richtext", section: "Notre approche", defaultValue: "Les <strong>risques</strong>, <strong>opportunités</strong> et <strong>horizons de placement</strong>." },
      { key: "approche.col3.title", label: "Colonne 3 — titre", kind: "text", section: "Notre approche", defaultValue: "Favoriser la transparence pour…" },
      { key: "approche.col3.item1", label: "Colonne 3 — puce 1", kind: "richtext", section: "Notre approche", defaultValue: "<strong>Renforcer la confiance</strong> des épargnants vis-à-vis des actifs non cotés." },
      { key: "approche.col3.item2", label: "Colonne 3 — puce 2", kind: "richtext", section: "Notre approche", defaultValue: "Encourager une <strong>diversification raisonnée</strong> du patrimoine." },
      { key: "approche.col3.item3", label: "Colonne 3 — puce 3", kind: "richtext", section: "Notre approche", defaultValue: "Contribuer à la <strong>culture économique et financière</strong> collective en rendant l'investissement dans l'économie réelle plus lisible." },
      // Partenaire
      { key: "partenaire.eyebrow", label: "Sur-titre", kind: "text", section: "Partenaire fondateur", defaultValue: "Partenaire fondateur" },
      { key: "partenaire.title", label: "Titre", kind: "text", section: "Partenaire fondateur", help: "Mot entre {accolades} = orange.", defaultValue: "Une initiative portée par {Entrepreneur Invest}" },
      { key: "partenaire.body", label: "Texte", kind: "richtext", section: "Partenaire fondateur", defaultValue: "<p>Convaincus que le développement de l'<strong>économie réelle</strong> passe par une meilleure compréhension de ses <strong>mécanismes de financement</strong> et par leur <strong>accès au plus grand nombre</strong>, l'université du non coté est <strong>collaborative</strong>, <strong>ouverte à tous</strong> et <strong>sans vocation commerciale</strong>.</p>" },
      { key: "partenaire.cta.label", label: "Bouton — libellé", kind: "text", section: "Partenaire fondateur", defaultValue: "Découvrir Entrepreneur Invest" },
      { key: "partenaire.cta.href", label: "Bouton — lien", kind: "text", section: "Partenaire fondateur", defaultValue: "https://www.entrepreneurinvest.com/" },
      // FAQ
      { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
      { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
      { key: "faq.intro", label: "Introduction", kind: "text", section: "FAQ", defaultValue: "Tout ce qu'il faut savoir pour démarrer sereinement votre découverte de l'investissement non coté." },
      { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Le non coté est-il réservé aux experts ?" },
      { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p>Non. Il nécessite une <strong>bonne information</strong> et une <strong>compréhension des risques</strong>, c'est précisément ce que propose l'Université.</p>" },
      { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Peut-on perdre du capital ?" },
      { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>Oui, comme pour tout investissement. Le non coté comporte des <strong>risques de perte en capital</strong> et des <strong>durées d'immobilisation</strong> parfois longues.</p>" },
      { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "Proposez-vous des produits d'investissement ?" },
      { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>Non. L'Université est un <strong>espace neutre et pédagogique</strong> : pas de recommandations de produits, pas d'orientation commerciale.</p>" },
    ],
  },
  {
    key: "nous-contacter",
    label: "Nous contacter",
    group: "Pages éditoriales",
    path: "/nous-contacter",
    seo: {
      title: "Nous contacter — L'Université du non coté",
      description:
        "Une question, une suggestion ou une demande de partenariat ? Écrivez-nous via le formulaire ou directement à contact@lenoncote.fr.",
    },
    zones: [
      { key: "hero.eyebrow", label: "Sur-titre (eyebrow)", kind: "text", defaultValue: "Contact" },
      {
        key: "hero.subtitle",
        label: "Sous-titre d'introduction",
        kind: "richtext",
        defaultValue:
          'Une question, une suggestion ou une demande de partenariat ? Écrivez-nous via le formulaire ci-dessous ou directement à <a href="mailto:contact@lenoncote.fr">contact@lenoncote.fr</a>.',
      },
      { key: "success.titre", label: "Message de succès — titre", kind: "text", defaultValue: "Merci pour votre message !" },
      {
        key: "success.texte",
        label: "Message de succès — texte",
        kind: "text",
        defaultValue: "Nous l'avons bien reçu et reviendrons vers vous dès que possible.",
      },
    ],
  },
  {
    key: "cgu",
    label: "CGU",
    group: "Pages légales",
    path: "/cgu",
    seo: {
      title: "Conditions Générales d'Utilisation",
      description:
        "Conditions générales d'utilisation de L'Université du non coté : accès au site, création de compte, propriété intellectuelle et responsabilité.",
    },
    zones: [
      { key: "titre", label: "Titre de la page", kind: "text", defaultValue: "Conditions Générales d'Utilisation" },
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
    seo: {
      title: "Politique de Confidentialité — L'Université du non coté",
      description:
        "Politique de confidentialité du site Université du non coté : collecte, traitement et protection de vos données personnelles.",
    },
    zones: [
      { key: "titre", label: "Titre de la page", kind: "text", defaultValue: "Politique de Confidentialité" },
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
    seo: {
      title: "Politique de cookies — L'Université du non coté",
      description:
        "Politique de cookies du site Université du non coté : cookies et traceurs déposés, finalités, durées de conservation et gestion de votre consentement.",
    },
    zones: [
      { key: "titre", label: "Titre de la page", kind: "text", defaultValue: "Politique de cookies" },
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
