import type { SitePageDef } from "../site-pages";

export const page: SitePageDef =
  {
    key: "vos-droits",
    label: "Vos droits",
    group: "Guide pratique",
    path: "/vos-droits",
    seo: {
      title: "Vos droits d'investisseur dans le non coté",
      description:
        "Connaître vos droits est essentiel pour investir en toute sérénité : droit à l'information, rétractation, réclamation, et limites de la protection AMF.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/vos-droits-hero.avif", defaultAlt: "Marteau de juge en cuivre et son socle sur fond sombre" },
      { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Investisseur" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Vos {droits}" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Connaître vos droits est essentiel pour investir en toute sérénité et savoir comment agir en cas de difficulté." },
      // Introduction
      { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "Cette page présente les droits fondamentaux dont vous bénéficiez lorsque vous investissez, ainsi que les recours possibles en cas de litige. Vous y trouverez également des informations sur les limites de la protection offerte par les autorités de régulation." },
      // Droit 1 : Droit à l'information
      { key: "droit.1.name", label: "Nom", kind: "text", section: "Droit 1 : Droit à l'information", defaultValue: "Droit à l'information" },
      { key: "droit.1.body", label: "Description", kind: "richtext", section: "Droit 1 : Droit à l'information", defaultValue: "<p>Avant de vous engager dans un investissement, vous devez recevoir une documentation complète et compréhensible. Les sociétés de gestion sont tenues de vous présenter clairement les caractéristiques du produit financier, notamment les risques encourus, les frais appliqués et les perspectives de rendement. Une fois votre investissement réalisé, vous conservez le droit d'accéder régulièrement à des rapports détaillant l'évolution de votre placement et sa performance.</p>" },
      // Droit 2 : Droit de rétractation
      { key: "droit.2.name", label: "Nom", kind: "text", section: "Droit 2 : Droit de rétractation", defaultValue: "Droit de rétractation" },
      { key: "droit.2.body", label: "Description", kind: "richtext", section: "Droit 2 : Droit de rétractation", defaultValue: "<p>Pour certains produits financiers, la réglementation vous accorde un délai de réflexion de 14&nbsp;jours suivant la souscription. Ce droit de rétractation vous permet de revenir sur votre décision sans avoir à vous justifier. Toutefois, cette possibilité n'est pas systématique et dépend du type d'investissement choisi. Il est donc essentiel de consulter attentivement les conditions générales de votre contrat pour vérifier si ce droit s'applique à votre situation.</p>" },
      // Droit 3 : Droit de réclamation
      { key: "droit.3.name", label: "Nom", kind: "text", section: "Droit 3 : Droit de réclamation", defaultValue: "Droit de réclamation" },
      { key: "droit.3.body", label: "Description", kind: "richtext", section: "Droit 3 : Droit de réclamation", defaultValue: "<p>Si vous rencontrez un problème avec votre investissement ou si vous estimez que vos droits n'ont pas été respectés, plusieurs niveaux de recours s'offrent à vous. Vous pouvez d'abord adresser une réclamation directement à la <a class=\"unc-link\" href=\"/les-acteurs-et-lecosysteme\">société de gestion</a> concernée. Si la réponse ne vous satisfait pas, vous avez la possibilité de saisir le médiateur de l'<a class=\"unc-link\" href=\"/les-acteurs-et-lecosysteme\">AMF</a>, qui interviendra gratuitement pour tenter de trouver une solution amiable. En dernier recours, vous pouvez porter votre affaire devant les tribunaux compétents.</p>" },
      // Droit 4 : Limites de la protection
      { key: "droit.4.name", label: "Nom", kind: "text", section: "Droit 4 : Limites de la protection", defaultValue: "Limites de la protection" },
      { key: "droit.4.body", label: "Description", kind: "richtext", section: "Droit 4 : Limites de la protection", defaultValue: "<p>Il est important de comprendre que la surveillance exercée par l'AMF ne constitue pas une garantie de gains. L'autorité veille au respect des règles du marché et à la transparence des informations, mais elle n'intervient pas dans les performances des investissements. En cas de perte financière liée aux fluctuations du marché ou à l'échec d'un projet, vous ne serez pas remboursé par l'AMF. La régulation protège l'intégrité du système financier, pas contre les risques inhérents à tout investissement.</p>" },
      // FAQ
      { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
      { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
      { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Que faire si je ne comprends pas les informations fournies avant d'investir&nbsp;?" },
      { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p>Vous avez le droit de demander des explications complémentaires à votre conseiller ou à la société de gestion. N'investissez jamais dans un produit que vous ne comprenez pas parfaitement. Les professionnels ont l'obligation de s'assurer que vous avez bien saisi les caractéristiques et les risques de l'investissement proposé.</p>" },
      { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Puis-je récupérer mon argent si je change d'avis après avoir investi&nbsp;?" },
      { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>Cela dépend du produit souscrit. Certains placements offrent un délai de rétractation de 14&nbsp;jours, pendant lequel vous pouvez annuler votre investissement. Pour d'autres produits, notamment les actions ou les obligations, il n'existe pas de droit de rétractation automatique. Consultez toujours les conditions générales avant de vous engager.</p>" },
      { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "L'AMF peut-elle m'aider à récupérer mon argent en cas de perte&nbsp;?" },
      { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>Non, l'AMF ne rembourse pas les pertes liées aux performances négatives d'un investissement. Son rôle est de surveiller le respect des règles du marché et de sanctionner les pratiques frauduleuses. Si vous estimez avoir été victime d'une fraude ou d'un manquement grave, vous pouvez saisir le médiateur de l'AMF ou engager une action en justice.</p>" },
    ],
  };
