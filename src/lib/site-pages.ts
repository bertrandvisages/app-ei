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

// Pages converties en modules séparés (src/lib/site-pages-extra/), pour que
// plusieurs pages puissent être ajoutées sans conflit sur ce fichier.
import { page as immobilierNonCote } from "./site-pages-extra/immobilier-non-cote";
import { page as dettePrivee } from "./site-pages-extra/dette-privee";
import { page as infrastructures } from "./site-pages-extra/infrastructures";
import { page as marcheSecondaire } from "./site-pages-extra/marche-secondaire";
import { page as fondsMultiActifs } from "./site-pages-extra/fonds-multi-actifs";
import { page as actifsAlternatifs } from "./site-pages-extra/actifs-alternatifs";
import { page as questQue } from "./site-pages-extra/quest-que-le-non-cote";
import { page as pourquoiInvestir } from "./site-pages-extra/pourquoi-investir-dans-le-non-cote";
import { page as aQuiSadresse } from "./site-pages-extra/a-qui-sadresse-t-il";
import { page as lesActeurs } from "./site-pages-extra/les-acteurs-et-lecosysteme";
import { page as fiscaliteDeBase } from "./site-pages-extra/fiscalite-de-base";
import { page as fiscaliteParSupport } from "./site-pages-extra/fiscalite-par-support";
import { page as avantagesFiscaux } from "./site-pages-extra/avantages-fiscaux";
import { page as exemplesChiffres } from "./site-pages-extra/exemples-chiffres";
import { page as evaluerSonProfil } from "./site-pages-extra/evaluer-son-profil";
import { page as vosDroits } from "./site-pages-extra/vos-droits";
import { page as questionsASePoser } from "./site-pages-extra/questions-a-se-poser";
import { page as erreursAEviter } from "./site-pages-extra/erreurs-a-eviter";
import { page as commentInvestir } from "./site-pages-extra/comment-investir-concretement";
import { page as glossaire } from "./site-pages-extra/glossaire";
import { page as liensUtiles } from "./site-pages-extra/liens-utiles";
import { page as formation } from "./site-pages-extra/formation";
import { page as devenirContributeur } from "./site-pages-extra/devenir-contributeur";

export type ZoneKind = "text" | "richtext" | "image";

export interface ZoneDef {
  key: string;
  label: string;
  kind: ZoneKind;
  /** Regroupement visuel dans l'éditeur (ex. « Héro », « FAQ »). */
  section?: string;
  help?: string;
  /** kind "text" uniquement : rendu en textarea. Une ligne = un élément de
   *  liste côté site (getZoneLines). */
  multiline?: boolean;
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

// Ordre d'affichage des groupes dans la liste des pages, calqué sur le menu du
// site (data/navigation.ts). Les pages légales en dernier. Un groupe absent
// de cette liste est affiché à la fin, par ordre alphabétique.
export const GROUP_ORDER = [
  "L'Université du non coté",
  "Comprendre le non coté",
  "Types d'investissements",
  "Fiscalité & Réglementation",
  "Guide pratique",
  "Ressources",
  "Formation",
  "À propos",
  "Pages légales",
];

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
    group: "L'Université du non coté",
    path: "/comprendre-le-non-cote",
    seo: {
      title: "Comprendre le non coté : le guide de l'investisseur",
      description:
        "Un espace neutre et pédagogique pour comprendre les investissements non cotés. Pour les particuliers comme pour les professionnels.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/comprendre-hero.avif", defaultAlt: "Quatre personnes souriantes dans un salon moderne aux lumières chaudes" },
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
      { key: "audience.1.image", label: "Cible 1 — image", kind: "image", section: "Cibles", defaultValue: "/images/ai/a-qui-particuliers.avif", defaultAlt: "Couple d'âge mûr consultant une tablette sur un canapé" },
      { key: "audience.1.body", label: "Cible 1 — texte", kind: "richtext", section: "Cibles", defaultValue: "<p>Pour celles et ceux qui souhaitent <strong>découvrir</strong> ces solutions d'investissement et en <strong>comprendre les mécanismes</strong>, les <strong>opportunités</strong> mais aussi les <strong>risques</strong>.<br><strong>Objectif :</strong> donner les clés pour <strong>décider en toute conscience</strong>, sans jargon ni complexité inutile.</p>" },
      { key: "audience.2.title", label: "Cible 2 — titre", kind: "text", section: "Cibles", defaultValue: "Professionnels" },
      { key: "audience.2.image", label: "Cible 2 — image", kind: "image", section: "Cibles", defaultValue: "/images/ai/a-qui-professionnels.avif", defaultAlt: "Conseillère et client analysant un document financier dans un bureau" },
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
    group: "À propos",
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
  {
    key: "capital-investissement",
    label: "Capital-investissement",
    group: "Types d'investissements",
    path: "/capital-investissement",
    seo: {
      title: "Capital-investissement : les 4 stratégies du private equity",
      description:
        "Les 4 stratégies du capital-investissement : Venture Capital, Growth Capital, Buyout, Capital-retournement. Véhicules, risques et rendements.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/wp/2025/11/pme-1.avif", defaultAlt: "Open space d'une PME avec une équipe au travail et une courbe de croissance" },
      { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Private Equity" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Capital-{investissement}" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Financer la croissance ou la transformation d'entreprises non cotées." },
      // Introduction
      { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "Le capital-investissement regroupe différentes stratégies selon le stade de vie de l'entreprise. Les investissements se font principalement via des fonds spécialisés adaptés au profil de risque et aux objectifs de chaque investisseur." },
      // Stratégies — en-tête
      { key: "strategies.eyebrow", label: "Sur-titre", kind: "text", section: "Stratégies — en-tête", defaultValue: "Stratégies" },
      { key: "strategies.title", label: "Titre", kind: "text", section: "Stratégies — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Les 4 stratégies du {capital-investissement}" },
      // Stratégie 1
      { key: "strat.1.name", label: "Nom", kind: "text", section: "Stratégie 1 : Venture Capital", defaultValue: "Venture Capital" },
      { key: "strat.1.subname", label: "Sous-titre (italique)", kind: "text", section: "Stratégie 1 : Venture Capital", defaultValue: "capital-risque" },
      { key: "strat.1.cible", label: "Cible", kind: "text", section: "Stratégie 1 : Venture Capital", defaultValue: "Startups naissantes à fort potentiel d'innovation" },
      { key: "strat.1.body", label: "Description", kind: "richtext", section: "Stratégie 1 : Venture Capital", defaultValue: "<p>Le capital-risque finance les startups naissantes qui développent des projets innovants mais encore fragiles. C'est l'investissement le plus risqué, mais aussi celui qui peut offrir les plus fortes plus-values si la société réussit.</p>" },
      { key: "strat.1.exemple", label: "Exemple", kind: "text", section: "Stratégie 1 : Venture Capital", multiline: true, defaultValue: "Soutenir une jeune startup de biotechnologie avant la mise sur le marché de son premier médicament." },
      { key: "strat.1.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Stratégie 1 : Venture Capital", multiline: true, defaultValue: "Potentiel de rendement très élevé\nParticipation à l'innovation\nDiversification du portefeuille\nAccompagnement de projets porteurs de sens" },
      { key: "strat.1.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Stratégie 1 : Venture Capital", multiline: true, defaultValue: "Risque de perte totale important\nLiquidité très faible (blocage long)\nNécessite une expertise pointue\nHorizon d'investissement 8-15 ans" },
      // Stratégie 2
      { key: "strat.2.name", label: "Nom", kind: "text", section: "Stratégie 2 : Growth Capital", defaultValue: "Growth Capital" },
      { key: "strat.2.subname", label: "Sous-titre (italique)", kind: "text", section: "Stratégie 2 : Growth Capital", defaultValue: "capital-développement" },
      { key: "strat.2.cible", label: "Cible", kind: "text", section: "Stratégie 2 : Growth Capital", defaultValue: "PME déjà établies qui veulent accélérer leur croissance." },
      { key: "strat.2.body", label: "Description", kind: "richtext", section: "Stratégie 2 : Growth Capital", defaultValue: "<p>Ce type de financement s'adresse à des entreprises déjà établies, qui ont besoin de fonds pour accélérer leur croissance.</p>" },
      { key: "strat.2.exemple", label: "Exemple", kind: "text", section: "Stratégie 2 : Growth Capital", multiline: true, defaultValue: "Une PME locale qui veut se développer à l'international ou lancer une nouvelle gamme de produits." },
      { key: "strat.2.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Stratégie 2 : Growth Capital", multiline: true, defaultValue: "Risque modéré (entreprises prouvées)\nVisibilité sur le business model\nCroissance accélérée observable\nRatio risque/rendement équilibré" },
      { key: "strat.2.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Stratégie 2 : Growth Capital", multiline: true, defaultValue: "Rendements moins spectaculaires que le Venture\nDilution du capital pour les fondateurs\nDurée d'investissement moyenne (6-10 ans)\nNécessite une sélection rigoureuse" },
      // Stratégie 3
      { key: "strat.3.name", label: "Nom", kind: "text", section: "Stratégie 3 : Buyout", defaultValue: "Buyout" },
      { key: "strat.3.subname", label: "Sous-titre (italique)", kind: "text", section: "Stratégie 3 : Buyout", defaultValue: "capital-transmission" },
      { key: "strat.3.cible", label: "Cible", kind: "text", section: "Stratégie 3 : Buyout", defaultValue: "Rachat d'entreprises matures, souvent familiales." },
      { key: "strat.3.body", label: "Description", kind: "richtext", section: "Stratégie 3 : Buyout", defaultValue: "<p>Dans un rachat d'entreprise (Buyout), l'investisseur prend une participation majoritaire pour accompagner un changement important : transmission familiale, restructuration ou développement stratégique.</p>" },
      { key: "strat.3.exemple", label: "Exemple", kind: "text", section: "Stratégie 3 : Buyout", multiline: true, defaultValue: "Reprise d'une entreprise industrielle par un fonds d'investissement pour moderniser ses outils de production." },
      { key: "strat.3.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Stratégie 3 : Buyout", multiline: true, defaultValue: "Entreprises matures et rentables\nFlux de trésorerie prévisibles\nRisque relativement maîtrisé\nHorizon moyen (5-7 ans)" },
      { key: "strat.3.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Stratégie 3 : Buyout", multiline: true, defaultValue: "Tickets d'entrée élevés\nEffet de levier (endettement)\nSensibilité aux cycles économiques\nComplexité des opérations" },
      // Stratégie 4
      { key: "strat.4.name", label: "Nom", kind: "text", section: "Stratégie 4 : Capital-retournement", defaultValue: "Capital-retournement" },
      { key: "strat.4.subname", label: "Sous-titre (italique, laisser vide si aucun)", kind: "text", section: "Stratégie 4 : Capital-retournement", defaultValue: "" },
      { key: "strat.4.cible", label: "Cible", kind: "text", section: "Stratégie 4 : Capital-retournement", defaultValue: "Entreprises en difficulté à redresser" },
      { key: "strat.4.body", label: "Description", kind: "richtext", section: "Stratégie 4 : Capital-retournement", defaultValue: "<p>Le capital-retournement vise les entreprises en difficulté, en injectant des fonds et en apportant une expertise pour les sauver. Très risqué, ce type d'investissement peut être rentable si l'entreprise retrouve la croissance.</p>" },
      { key: "strat.4.exemple", label: "Exemple", kind: "text", section: "Stratégie 4 : Capital-retournement", multiline: true, defaultValue: "Sauver une société en crise grâce à un plan de relance." },
      { key: "strat.4.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Stratégie 4 : Capital-retournement", multiline: true, defaultValue: "Valorisations d'entrée attractives\nPotentiel de plus-value important\nImpact social positif (sauvetage d'emplois)\nDélais de retournement parfois courts" },
      { key: "strat.4.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Stratégie 4 : Capital-retournement", multiline: true, defaultValue: "Risque d'échec très élevé\nComplexité opérationnelle majeure\nNécessite une expertise spécialisée\nImage négative en cas d'échec" },
      // Véhicules
      { key: "vehicules.eyebrow", label: "Sur-titre", kind: "text", section: "Véhicules d'investissement", defaultValue: "Véhicules" },
      { key: "vehicules.title", label: "Titre", kind: "text", section: "Véhicules d'investissement", help: "Mot entre {accolades} = orange.", defaultValue: "Les {véhicules} d'investissement" },
      { key: "veh.1.sigle", label: "Véhicule 1 — sigle", kind: "text", section: "Véhicules d'investissement", defaultValue: "FCPR" },
      { key: "veh.1.name", label: "Véhicule 1 — nom", kind: "text", section: "Véhicules d'investissement", defaultValue: "Fonds Commun de Placement à Risque" },
      { key: "veh.1.body", label: "Véhicule 1 — description", kind: "richtext", section: "Véhicules d'investissement", defaultValue: "<p>Le FCPR est un fonds d'investissement collectif qui finance principalement des entreprises non cotées en Bourse. Il est destiné aux investisseurs souhaitant diversifier leur portefeuille en prenant part au développement de sociétés de tous secteurs, en croissance ou en phase de transmission. Ces fonds bénéficient d'un cadre fiscal avantageux sous certaines conditions, notamment en cas de détention de plus de 5 ans.</p>" },
      { key: "veh.2.sigle", label: "Véhicule 2 — sigle", kind: "text", section: "Véhicules d'investissement", defaultValue: "FCPI" },
      { key: "veh.2.name", label: "Véhicule 2 — nom", kind: "text", section: "Véhicules d'investissement", defaultValue: "Fonds Commun de Placement dans l'Innovation" },
      { key: "veh.2.body", label: "Véhicule 2 — description", kind: "richtext", section: "Véhicules d'investissement", defaultValue: "<p>Le FCPI est un type spécifique de FCPR, orienté vers les entreprises innovantes. Il doit investir au moins 70 % de ses actifs dans des PME non cotées jugées innovantes (fortes dépenses en R&amp;D, brevets, nouvelles technologies…). Il permet aux investisseurs de soutenir l'innovation tout en bénéficiant d'avantages fiscaux, en contrepartie d'un risque élevé et d'un blocage des fonds pendant 8 à 10 ans.</p>" },
      { key: "veh.3.sigle", label: "Véhicule 3 — sigle", kind: "text", section: "Véhicules d'investissement", defaultValue: "FPCI" },
      { key: "veh.3.name", label: "Véhicule 3 — nom", kind: "text", section: "Véhicules d'investissement", defaultValue: "Fonds Professionnels de capital investissement (FPS / FIPS)" },
      { key: "veh.3.body", label: "Véhicule 3 — description", kind: "richtext", section: "Véhicules d'investissement", defaultValue: "<p>Un FPCI permet d'investir dans des entreprises non cotées. Ce type de fonds est réservé aux investisseurs avertis. Défini par <a href=\"https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006072026/LEGISCTA000027776062/\" target=\"_blank\" rel=\"noopener noreferrer\">les articles R214-34 à D214-80-10 du Code monétaire et financier</a>, ce véhicule collectif nécessite un ticket minimum de 100 000 € et cible au moins 50 % d'actifs non cotés. Les sociétés de gestion agréées par l'AMF pilotent ces fonds.</p>" },
      // FAQ
      { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
      { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
      { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Quelle est la différence entre un FCPR et un FCPI ?" },
      { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p>Le FCPR investit dans des entreprises non cotées à différents stades (croissance, transmission, retournement). Le FCPI est plus spécialisé : il doit investir au moins 70 % dans des PME innovantes non cotées. Le FCPI offre des avantages fiscaux renforcés mais présente un risque plus élevé.</p>" },
      { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Combien de temps mon argent reste-t-il bloqué ?" },
      { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>La durée varie selon la stratégie : 7 à 10 ans pour le Venture Capital, 5 à 7 ans pour le Growth Capital, 4 à 6 ans pour le Buyout. Le Capital-retournement peut être plus court. Dans tous les cas, c'est un placement de long terme qui demande de la patience.</p>" },
      { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "Quel est le montant minimum pour investir ?" },
      { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>Les FCPI et FCPR grand public sont accessibles dès 5 000 € à 10 000 €. Les fonds de Buyout nécessitent des montants beaucoup plus élevés, réservés aux investisseurs institutionnels ou fortunés. Consultez un conseiller pour trouver la solution adaptée à votre <a class=\"unc-link\" href=\"/evaluer-son-profil\">profil</a>.</p>" },
      { key: "faq.4.q", label: "Question 4", kind: "text", section: "FAQ", defaultValue: "Quels sont les risques principaux ?" },
      { key: "faq.4.a", label: "Réponse 4", kind: "richtext", section: "FAQ", defaultValue: "<p>Trois risques majeurs : la perte en capital (faillite possible, surtout en Venture), l'illiquidité (blocage des fonds pendant plusieurs années), et la performance incertaine. Pour limiter ces risques, <a class=\"unc-link\" href=\"/fonds-multi-actifs\">diversifiez</a> et ne consacrez pas plus de 10 à 15 % de votre patrimoine au capital-investissement.</p>" },
    ],
  },
  immobilierNonCote,
  dettePrivee,
  infrastructures,
  marcheSecondaire,
  fondsMultiActifs,
  actifsAlternatifs,
  questQue,
  pourquoiInvestir,
  aQuiSadresse,
  lesActeurs,
  fiscaliteDeBase,
  fiscaliteParSupport,
  avantagesFiscaux,
  exemplesChiffres,
  evaluerSonProfil,
  vosDroits,
  questionsASePoser,
  erreursAEviter,
  commentInvestir,
  glossaire,
  liensUtiles,
  formation,
  devenirContributeur,
];

export function getSitePage(key: string): SitePageDef | undefined {
  return SITE_PAGES.find((p) => p.key === key);
}
