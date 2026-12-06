import type { SitePageDef } from "../site-pages";

export const page: SitePageDef = {
  key: "fonds-multi-actifs",
  label: "Fonds multi-actifs",
  group: "Types d'investissements",
  path: "/fonds-multi-actifs",
  seo: {
    title: "Fonds multi-actifs et fonds de fonds : FCPR, FPS, ELTIF",
    description:
      "Diversification clé en main dans plusieurs catégories non cotées : structures FCPR, FPS, AV, ELTIF, avantages, inconvénients et fiscalité.",
  },
  zones: [
    // Héro
    { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/wp/2025/11/orchestre-1024x541.avif", defaultAlt: "Chef d'orchestre dirigeant un ensemble devant un écran de répartition d'actifs" },
    { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Diversification clé en main" },
    { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Fonds {multi-actifs}" },
    { key: "hero.title.alt", label: "Titre — seconde ligne (grise)", kind: "text", section: "Héro", defaultValue: "/ Fonds de fonds" },
    { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Investir dans plusieurs catégories non cotées pour offrir une diversification clé en main." },
    // Introduction
    { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "Les fonds multi-actifs et les fonds de fonds sont des solutions d'investissement conçues pour ceux qui préfèrent déléguer et diversifier automatiquement. Ils permettent de réduire le risque en mutualisant différents projets et secteurs. En général, ces fonds investissent dans plusieurs catégories (PME + immobilier + infrastructures) et permettent de réduire le risque en mutualisant." },
    // Définition — en-tête
    { key: "definition.eyebrow", label: "Sur-titre", kind: "text", section: "Définition — en-tête", defaultValue: "01 — Définition" },
    { key: "definition.title", label: "Titre", kind: "text", section: "Définition — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Qu'est-ce qu'un {fonds multi-actifs / fonds de fonds} ?" },
    // Définition — cartes
    { key: "definition.card1.title", label: "Carte 1 — titre", kind: "text", section: "Définition — cartes", defaultValue: "Fonds multi-actifs" },
    { key: "definition.card1.body", label: "Carte 1 — texte", kind: "richtext", section: "Définition — cartes", defaultValue: "<p>Un fonds qui investit directement dans plusieurs classes d'actifs non cotés (capital-investissement, immobilier, dette privée, infrastructures).</p>" },
    { key: "definition.card2.title", label: "Carte 2 — titre", kind: "text", section: "Définition — cartes", defaultValue: "Fonds de fonds" },
    { key: "definition.card2.body", label: "Carte 2 — texte", kind: "richtext", section: "Définition — cartes", defaultValue: "<p>Un fonds qui investit dans d'autres fonds d'investissement plutôt que directement dans des entreprises ou des actifs. Il sélectionne et combine plusieurs fonds spécialisés pour créer un portefeuille diversifié.</p>" },
    // Définition — principe clé
    { key: "definition.principe.eyebrow", label: "Encadré — sur-titre", kind: "text", section: "Définition — principe clé", defaultValue: "Principe clé" },
    { key: "definition.principe.body", label: "Encadré — texte", kind: "richtext", section: "Définition — principe clé", defaultValue: "<p>Au lieu de choisir vous-même entre un FCPR, une SCPI, un fonds d'infrastructures ou un fonds de dette privée, vous investissez dans <strong class=\"text-unc-orange\">un seul véhicule</strong> qui fait tout ce travail de sélection et de diversification pour vous.</p>" },
    // Définition — avantages / inconvénients
    { key: "definition.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Définition — avantages / inconvénients", multiline: true, defaultValue: "Diversification automatique multi-stratégies\nTicket d'entrée plus accessible\nGestion professionnelle déléguée\nRéduction significative du risque\nAccès à plusieurs classes d'actifs\nSimplification administrative\nSolution clé en main pour débutants" },
    { key: "definition.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Définition — avantages / inconvénients", multiline: true, defaultValue: "Double couche de frais (fonds + sous-jacents)\nMoins de contrôle sur l'allocation\nPerformance diluée par la diversification\nComplexité de compréhension des positions\nIlliquidité cumulative\nDépendance totale au gestionnaire\nTransparence parfois limitée" },
    // Pour qui — en-tête
    { key: "pour-qui.eyebrow", label: "Sur-titre", kind: "text", section: "Pour qui — en-tête", defaultValue: "02 — Cibles" },
    { key: "pour-qui.title", label: "Titre", kind: "text", section: "Pour qui — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Pour qui sont-ils {adaptés} ?" },
    // Pour qui — colonnes
    { key: "pour-qui.considerer.title", label: "Colonne « oui » — titre", kind: "text", section: "Pour qui — colonnes", defaultValue: "Vous devriez considérer un fonds multi-actifs si :" },
    { key: "pour-qui.considerer.items", label: "Colonne « oui » (une ligne = une puce)", kind: "text", section: "Pour qui — colonnes", multiline: true, defaultValue: "Vous souhaitez vous exposer aux actifs non cotés sans expertise approfondie\nVous n'avez pas le temps ou les compétences pour sélectionner individuellement des fonds\nVotre ticket d'investissement ne permet pas une diversification suffisante en direct\nVous préférez une approche passive avec une gestion déléguée\nVous recherchez une solution simple avec un seul point d'entrée\nVous voulez réduire le risque de concentration sur un seul secteur ou stratégie" },
    { key: "pour-qui.moins.title", label: "Colonne « non » — titre", kind: "text", section: "Pour qui — colonnes", defaultValue: "Ces fonds sont moins adaptés si :" },
    { key: "pour-qui.moins.items", label: "Colonne « non » (une ligne = une puce)", kind: "text", section: "Pour qui — colonnes", multiline: true, defaultValue: "Vous avez une expertise pointue et souhaitez construire votre propre allocation\nVous disposez d'un capital important permettant une diversification directe\nVous êtes sensible aux frais de gestion cumulés\nVous souhaitez un contrôle total sur chaque investissement\nVous recherchez la performance maximale d'une stratégie spécifique" },
    // Caractéristiques — en-tête
    { key: "caracteristiques.eyebrow", label: "Sur-titre", kind: "text", section: "Caractéristiques — en-tête", defaultValue: "03 — Repères" },
    { key: "caracteristiques.title", label: "Titre", kind: "text", section: "Caractéristiques — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Caractéristiques {clés}" },
    // Caractéristiques — repères
    { key: "carac.1.label", label: "Repère 1 — libellé", kind: "text", section: "Caractéristiques — repères", defaultValue: "Ticket minimum" },
    { key: "carac.1.value", label: "Repère 1 — valeur", kind: "richtext", section: "Caractéristiques — repères", defaultValue: "<p>10 000 € – 50 000 € (plus accessible qu'en direct)<br/>si FCPR sinon 100 000 € si FPCI</p>" },
    { key: "carac.2.label", label: "Repère 2 — libellé", kind: "text", section: "Caractéristiques — repères", defaultValue: "Durée d'investissement" },
    { key: "carac.2.value", label: "Repère 2 — valeur", kind: "richtext", section: "Caractéristiques — repères", defaultValue: "<p>8-10 ans en moyenne</p>" },
    { key: "carac.3.label", label: "Repère 3 — libellé", kind: "text", section: "Caractéristiques — repères", defaultValue: "Liquidité" },
    { key: "carac.3.value", label: "Repère 3 — valeur", kind: "richtext", section: "Caractéristiques — repères", defaultValue: "<p>Très faible à nulle</p>" },
    { key: "carac.4.label", label: "Repère 4 — libellé", kind: "text", section: "Caractéristiques — repères", defaultValue: "Rendement cible" },
    { key: "carac.4.value", label: "Repère 4 — valeur", kind: "richtext", section: "Caractéristiques — repères", defaultValue: "<p>4-7 % par an (selon allocation et classe d'actifs choisie)</p>" },
    { key: "carac.5.label", label: "Repère 5 — libellé", kind: "text", section: "Caractéristiques — repères", defaultValue: "Frais de gestion" },
    { key: "carac.5.value", label: "Repère 5 — valeur", kind: "richtext", section: "Caractéristiques — repères", defaultValue: "<p>1,5-3 % + frais des fonds sous-jacents</p>" },
    { key: "carac.6.label", label: "Repère 6 — libellé", kind: "text", section: "Caractéristiques — repères", defaultValue: "Niveau de risque" },
    { key: "carac.6.value", label: "Repère 6 — valeur", kind: "richtext", section: "Caractéristiques — repères", defaultValue: "<p>Modéré (grâce à la diversification)</p>" },
    { key: "carac.7.label", label: "Repère 7 — libellé", kind: "text", section: "Caractéristiques — repères", defaultValue: "Fiscalité" },
    { key: "carac.7.value", label: "Repère 7 — valeur", kind: "richtext", section: "Caractéristiques — repères", defaultValue: "<p>Variable selon la structure (PEA-PME possible)</p>" },
    // Types de structures — en-tête
    { key: "structures.eyebrow", label: "Sur-titre", kind: "text", section: "Types de structures — en-tête", defaultValue: "04 — Véhicules" },
    { key: "structures.title", label: "Titre", kind: "text", section: "Types de structures — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Types de {structures}" },
    // Types de structures
    { key: "struct.1.name", label: "Structure 1 — nom", kind: "text", section: "Types de structures", defaultValue: "FCPR multi-stratégies" },
    { key: "struct.1.items", label: "Structure 1 (une ligne = une puce)", kind: "text", section: "Types de structures", multiline: true, defaultValue: "Investit dans plusieurs types d'entreprises non cotées\nAvantages fiscaux sous conditions\nDurée de blocage : 8-10 ans" },
    { key: "struct.2.name", label: "Structure 2 — nom", kind: "text", section: "Types de structures", defaultValue: "FPS (Fonds Professionnels Spécialisés)" },
    { key: "struct.2.items", label: "Structure 2 (une ligne = une puce)", kind: "text", section: "Types de structures", multiline: true, defaultValue: "Réservé aux investisseurs avertis\nPlus de flexibilité dans l'allocation\nTicket minimum généralement plus élevé" },
    { key: "struct.3.name", label: "Structure 3 — nom", kind: "text", section: "Types de structures", defaultValue: "Contrats d'assurance-vie avec fonds multi-actifs" },
    { key: "struct.3.items", label: "Structure 3 (une ligne = une puce)", kind: "text", section: "Types de structures", multiline: true, defaultValue: "Enveloppe fiscale avantageuse\nAccessibilité accrue\nLiquidité partielle possible (selon contrat)" },
    { key: "struct.4.name", label: "Structure 4 — nom", kind: "text", section: "Types de structures", defaultValue: "ELTIF (European Long-Term Investment Funds)" },
    { key: "struct.4.items", label: "Structure 4 (une ligne = une puce)", kind: "text", section: "Types de structures", multiline: true, defaultValue: "Cadre européen harmonisé\nAccessible aux particuliers sous conditions\nFocus sur le long terme" },
    // FAQ
    { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
    { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
    { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Quelle est la différence entre un fonds multi-actifs et un fonds de fonds ?" },
    { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p><strong>Fonds multi-actifs :</strong> Investit <strong>directement</strong> dans des entreprises, des immeubles, des <a class='unc-link' href='/infrastructures'>infrastructures</a>, etc., en diversifiant entre plusieurs classes d'actifs.<br/><strong>Fonds de fonds :</strong> Investit dans <strong>d'autres fonds</strong> qui eux-mêmes investissent dans des actifs. C'est une diversification de second niveau.</p>" },
    { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Pourquoi y a-t-il une double couche de frais ?" },
    { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>Vous payez :<br/>• Les frais de gestion du fonds principal (celui dans lequel vous investissez)<br/>• Les frais des fonds ou actifs sous-jacents dans lesquels le fonds principal investit<br/><br/>Cette structure peut paraître coûteuse, mais elle offre en contrepartie une expertise professionnelle et une diversification difficile à obtenir seul.</p>" },
    { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "Comment est répartie la diversification ?" },
    { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>La répartition dépend de la stratégie du fonds et de son profil de risque :<br/><strong>Défensif :</strong> Privilégie l'<a class='unc-link' href='/immobilier-non-cote'>immobilier</a> et la <a class='unc-link' href='/dette-privee'>dette privée</a> (revenus réguliers)<br/><strong>Équilibré :</strong> Mix entre tous les actifs<br/><strong>Dynamique :</strong> Surpondère le <a class='unc-link' href='/capital-investissement'>capital-investissement</a> (croissance)</p>" },
    { key: "faq.4.q", label: "Question 4", kind: "text", section: "FAQ", defaultValue: "Puis-je sortir avant la fin de la durée du fonds ?" },
    { key: "faq.4.a", label: "Réponse 4", kind: "richtext", section: "FAQ", defaultValue: "<p>En principe, <strong>non</strong>. Ces fonds sont conçus pour une durée longue (8-10 ans). Certaines structures peuvent offrir une liquidité exceptionnelle, mais c'est rare et souvent pénalisant.</p>" },
  ],
};
