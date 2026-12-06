import type { SitePageDef } from "../site-pages";

export const page: SitePageDef =
  {
    key: "quest-que-le-non-cote",
    label: "Qu'est-ce que le non coté ?",
    group: "Comprendre le non coté",
    path: "/quest-que-le-non-cote",
    seo: {
      title: "Qu'est-ce que le non coté ? — L'Université du non coté",
      description:
        "Le non coté désigne l'ensemble des investissements dans des entreprises, projets ou actifs qui ne sont pas échangés en Bourse.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/quest-que-hero.avif", defaultAlt: "Artisan en tablier assemblant un mécanisme d'engrenages en laiton dans son atelier" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Qu'est-ce que le&nbsp;{non&nbsp;coté}&nbsp;?" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", multiline: true, defaultValue: "Le non&nbsp;coté désigne l'ensemble des investissements dans des entreprises, projets ou actifs qui ne sont pas échangés en Bourse." },
      // Coté vs non coté
      { key: "definition.eyebrow", label: "Sur-titre", kind: "text", section: "Coté vs non coté", defaultValue: "Définition" },
      { key: "definition.title", label: "Titre", kind: "text", section: "Coté vs non coté", help: "Mot entre {accolades} = orange.", defaultValue: "Coté vs non&nbsp;coté&nbsp;: {quelle différence&nbsp;?}" },
      { key: "definition.p1", label: "Paragraphe 1", kind: "richtext", section: "Coté vs non coté", defaultValue: "<p><strong class=\"text-unc-black\">Une entreprise cotée</strong> est présente sur un marché boursier (Euronext, Nasdaq, etc.). Ses actions sont librement échangeables et leur prix fluctue en temps réel selon l'offre et la demande. N'importe quel investisseur peut acheter ou vendre ces actions via un courtier.</p>" },
      { key: "definition.p2", label: "Paragraphe 2", kind: "richtext", section: "Coté vs non coté", defaultValue: "<p><strong class=\"text-unc-black\">Une entreprise non&nbsp;cotée</strong>, à l'inverse, n'est pas inscrite en Bourse. Ses parts ne s'échangent pas librement sur un marché public. Pour y investir, il faut passer par des canaux spécifiques&nbsp;: fonds d'investissement, plateformes de financement participatif, ou parfois directement auprès de l'entreprise. Ces investissements sont généralement bloqués pendant plusieurs années.</p>" },
      // Pourquoi un marché du non coté
      { key: "marche.eyebrow", label: "Sur-titre", kind: "text", section: "Pourquoi un marché du non coté", defaultValue: "Marché" },
      { key: "marche.title", label: "Titre", kind: "text", section: "Pourquoi un marché du non coté", help: "Mot entre {accolades} = orange.", defaultValue: "Pourquoi existe-t-il un {marché du non&nbsp;coté}&nbsp;?" },
      { key: "marche.1.title", label: "Carte 1 — titre", kind: "text", section: "Pourquoi un marché du non coté", defaultValue: "Un besoin de financement crucial" },
      { key: "marche.1.body", label: "Carte 1 — texte", kind: "richtext", section: "Pourquoi un marché du non coté", defaultValue: "<p>Les entreprises et projets ont besoin de capitaux pour se développer, innover ou se transformer. Si les grandes entreprises peuvent lever des fonds en Bourse, la majorité des <a class='unc-link' href='/les-acteurs-et-lecosysteme'>PME</a>, startups et projets d'<a class='unc-link' href='/infrastructures'>infrastructures</a> n'y ont pas accès. Le non&nbsp;coté répond à ce besoin en offrant des solutions de financement alternatives.</p>" },
      { key: "marche.2.title", label: "Carte 2 — titre", kind: "text", section: "Pourquoi un marché du non coté", defaultValue: "Des différences fondamentales avec la Bourse" },
      { key: "marche.2.body", label: "Carte 2 — texte", kind: "richtext", section: "Pourquoi un marché du non coté", defaultValue: "<p><strong>Plus discret&nbsp;:</strong> les transactions ne sont pas publiques et les entreprises ne sont pas soumises aux mêmes obligations de communication que les sociétés cotées.<br/><strong>Moins liquide&nbsp;:</strong> impossible de revendre ses parts du jour au lendemain. Les investissements sont généralement bloqués pendant 5 à 10 ans, voire plus.<br/><strong>Moins de spéculation&nbsp;:</strong> l'absence de cotation quotidienne limite les mouvements spéculatifs. L'investisseur se concentre sur la performance à long terme du projet.</p>" },
      { key: "marche.3.title", label: "Carte 3 — titre", kind: "text", section: "Pourquoi un marché du non coté", defaultValue: "Un rôle majeur dans l'économie réelle" },
      { key: "marche.3.body", label: "Carte 3 — texte", kind: "richtext", section: "Pourquoi un marché du non coté", defaultValue: "<p>Le non&nbsp;coté finance directement des projets concrets&nbsp;: la création d'emplois dans une PME, la construction d'infrastructures essentielles, le développement de technologies innovantes ou la transition énergétique. C'est un maillon essentiel du tissu économique qui contribue à la croissance et à l'innovation.</p>" },
      // Exemples concrets
      { key: "exemples.eyebrow", label: "Sur-titre", kind: "text", section: "Exemples concrets", defaultValue: "Illustrations" },
      { key: "exemples.title", label: "Titre", kind: "text", section: "Exemples concrets", help: "Mot entre {accolades} = orange.", defaultValue: "Exemples {concrets}" },
      { key: "ex.1.title", label: "Exemple 1 — titre", kind: "text", section: "Exemples concrets", defaultValue: "Une PME familiale" },
      { key: "ex.1.body", label: "Exemple 1 — texte", kind: "text", section: "Exemples concrets", multiline: true, defaultValue: "Une entreprise de travaux publics qui cherche des fonds pour moderniser ses équipements et se développer à l'international." },
      { key: "ex.1.image", label: "Exemple 1 — image", kind: "image", section: "Exemples concrets", defaultValue: "/images/wp/2025/09/Usine-de-fabrication-high-tech-moderne-1024x683.avif", defaultAlt: "Usine de fabrication high tech moderne" },
      { key: "ex.2.title", label: "Exemple 2 — titre", kind: "text", section: "Exemples concrets", defaultValue: "Une startup" },
      { key: "ex.2.body", label: "Exemple 2 — texte", kind: "text", section: "Exemples concrets", multiline: true, defaultValue: "Une jeune entreprise d'intelligence artificielle en phase d'amorçage, qui développe un logiciel innovant mais n'a pas encore atteint la rentabilité." },
      { key: "ex.2.image", label: "Exemple 2 — image", kind: "image", section: "Exemples concrets", defaultValue: "/images/wp/2025/10/Collaboration-dans-un-bureau-moderne-copie-1024x683.webp", defaultAlt: "Collaboration dans un bureau moderne" },
      { key: "ex.3.title", label: "Exemple 3 — titre", kind: "text", section: "Exemples concrets", defaultValue: "Un projet immobilier" },
      { key: "ex.3.body", label: "Exemple 3 — texte", kind: "text", section: "Exemples concrets", multiline: true, defaultValue: "La construction d'une résidence étudiante dans une ville universitaire, financée collectivement par des investisseurs particuliers." },
      { key: "ex.3.image", label: "Exemple 3 — image", kind: "image", section: "Exemples concrets", defaultValue: "/images/wp/2025/10/Etudiants-devant-un-batiment-moderne-copie-1024x683.webp", defaultAlt: "Étudiants devant un bâtiment moderne" },
      { key: "ex.4.title", label: "Exemple 4 — titre", kind: "text", section: "Exemples concrets", defaultValue: "Une ferme d'éoliennes" },
      { key: "ex.4.body", label: "Exemple 4 — texte", kind: "text", section: "Exemples concrets", multiline: true, defaultValue: "Un parc éolien terrestre qui produira de l'électricité verte pendant 20 ans et générera des revenus réguliers grâce à la revente d'énergie." },
      { key: "ex.4.image", label: "Exemple 4 — image", kind: "image", section: "Exemples concrets", defaultValue: "/images/wp/2025/10/ChatGPT-Image-3-oct.-2025-08_17_26-copie-1024x683.webp", defaultAlt: "Ferme d'éoliennes terrestre" },
    ],
  };
