import type { SitePageDef } from "../site-pages";

export const page: SitePageDef = {
  key: "dette-privee",
  label: "Dette privée",
  group: "Types d'investissements",
  path: "/dette-privee",
  seo: {
    title: "Dette privée : prêter aux entreprises hors banque",
    description:
      "Prêter aux entreprises hors circuit bancaire : dette privée, dette mezzanine, crowdlending. Risques, rendements et fiscalité.",
  },
  zones: [
    // Héro
    { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/wp/2025/11/detteV2-copie-1024x765.webp", defaultAlt: "Vue aérienne de deux hommes se serrant la main autour de maquettes de dette privée" },
    { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Direct Lending" },
    { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Dette {privée}" },
    { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Prêter directement à des entreprises ou projets, en dehors du circuit bancaire traditionnel." },
    // Introduction
    { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "La dette privée consiste à prêter de l'argent directement à des entreprises non&nbsp;cotées, sans passer par une banque. En échange, l'investisseur perçoit des intérêts réguliers et bénéficie d'une priorité de remboursement en cas de difficultés." },
    // Segment 1 : Dette privée
    { key: "seg.1.name", label: "Nom", kind: "text", section: "Segment 1 : Dette privée", defaultValue: "Dette privée" },
    { key: "seg.1.subtitle", label: "Sous-titre", kind: "text", section: "Segment 1 : Dette privée", defaultValue: "Prêts aux PME ou ETI (Entreprises de Taille Intermédiaire)" },
    { key: "seg.1.body", label: "Description", kind: "richtext", section: "Segment 1 : Dette privée", defaultValue: "<p>La dette privée consiste à prêter de l'argent directement à des <a class=\"unc-link\" href=\"/les-acteurs-et-lecosysteme\">PME ou ETI</a>, sans passer par une banque. En échange, l'investisseur perçoit des intérêts réguliers. C'est un marché en croissance depuis la baisse des financements bancaires classiques.</p>" },
    { key: "seg.1.contextLabel", label: "Encadré — intitulé", kind: "text", section: "Segment 1 : Dette privée", defaultValue: "Contexte" },
    { key: "seg.1.context", label: "Encadré — texte", kind: "richtext", section: "Segment 1 : Dette privée", defaultValue: "<p>Face au durcissement des règles bancaires (Bâle&nbsp;III), les fonds de dette privée sont devenus une alternative majeure en Europe pour les entreprises de taille moyenne.</p>" },
    { key: "seg.1.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Segment 1 : Dette privée", multiline: true, defaultValue: "Revenus réguliers prévisibles\nPriorité de remboursement sur les actionnaires. Elle est, dans la plupart des cas, considérée comme une dette senior\nRisque inférieur au <a class=\"unc-link\" href=\"/capital-investissement\">capital-investissement</a>\nRendements attractifs (5-8&nbsp;% par an)\nDiversification du portefeuille\nCorrélation faible avec les marchés actions" },
    { key: "seg.1.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Segment 1 : Dette privée", multiline: true, defaultValue: "Ticket d'entrée élevé (institutionnels)\nIlliquidité pendant toute la durée sauf fonds semi-liquides\nRisque de défaut de l'emprunteur\nNécessite une analyse crédit approfondie\nSensible au cycle économique\nDurée d'engagement longue (5-7 ans)" },
    // Segment 2 : Dette mezzanine
    { key: "seg.2.name", label: "Nom", kind: "text", section: "Segment 2 : Dette mezzanine", defaultValue: "Dette mezzanine" },
    { key: "seg.2.subtitle", label: "Sous-titre", kind: "text", section: "Segment 2 : Dette mezzanine", defaultValue: "Une solution hybride entre dette et capital" },
    { key: "seg.2.body", label: "Description", kind: "richtext", section: "Segment 2 : Dette mezzanine", defaultValue: "<p>La dette mezzanine se situe entre la dette classique et le capital. Elle est plus risquée qu'un prêt standard, mais elle peut offrir un rendement plus élevé grâce à des intérêts majorés ou une participation aux bénéfices.</p>" },
    { key: "seg.2.contextLabel", label: "Encadré — intitulé", kind: "text", section: "Segment 2 : Dette mezzanine", defaultValue: "Caractéristique" },
    { key: "seg.2.context", label: "Encadré — texte", kind: "richtext", section: "Segment 2 : Dette mezzanine", defaultValue: "<p>Souvent utilisée pour financer des croissances rapides, des LBO (Leveraged Buy-Out) ou des restructurations.</p>" },
    { key: "seg.2.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Segment 2 : Dette mezzanine", multiline: true, defaultValue: "Rendements supérieurs à la dette senior (8-12&nbsp;%)\nParticipation potentielle au capital (warrants)\nRevenus réguliers via les intérêts\nDiversification risque/rendement\nMoins dilutif que le capital pour l'entreprise\nDurée moyenne (5-7 ans)" },
    { key: "seg.2.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Segment 2 : Dette mezzanine", multiline: true, defaultValue: "Risque plus élevé que la dette classique\nRemboursement en second rang\nComplexité juridique et financière\nTicket d'entrée très élevé\nExposition au risque de faillite\nIlliquidité" },
    // Segment 3 : Crowdlending
    { key: "seg.3.name", label: "Nom", kind: "text", section: "Segment 3 : Crowdlending", defaultValue: "Crowdlending" },
    { key: "seg.3.subtitle", label: "Sous-titre", kind: "text", section: "Segment 3 : Crowdlending", defaultValue: "La version participative du direct lending" },
    { key: "seg.3.body", label: "Description", kind: "richtext", section: "Segment 3 : Crowdlending", defaultValue: "<p>Grâce à une plateforme en ligne, chacun peut prêter une petite somme à une entreprise et toucher des intérêts en retour. Très accessible, mais dépend fortement de la solidité des projets financés.</p>" },
    { key: "seg.3.contextLabel", label: "Encadré — intitulé", kind: "text", section: "Segment 3 : Crowdlending", defaultValue: "Modèle" },
    { key: "seg.3.context", label: "Encadré — texte", kind: "richtext", section: "Segment 3 : Crowdlending", defaultValue: "<p>Des plateformes mettent en relation entreprises emprunteuses et investisseurs particuliers pour des prêts à court ou moyen terme.</p>" },
    { key: "seg.3.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Segment 3 : Crowdlending", multiline: true, defaultValue: "Ticket d'entrée très accessible (dès 20&nbsp;€)\nRendements attractifs (4-9&nbsp;% par an)\nDiversification entre plusieurs prêts possible\nChoix des entreprises financées\nDurée courte à moyenne (1-5 ans)\nSimplicité et accessibilité en ligne" },
    { key: "seg.3.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Segment 3 : Crowdlending", multiline: true, defaultValue: "Risque de défaut élevé\nAucune garantie en capital\nIlliquidité totale jusqu'à l'échéance\nPas de marché secondaire développé\nNécessite une sélection rigoureuse\nRisque de faillite de la plateforme" },
    // Tableau comparatif (en-tête éditable ; corps du tableau conservé en code)
    { key: "tableau.eyebrow", label: "Sur-titre", kind: "text", section: "Tableau comparatif", defaultValue: "Synthèse" },
    { key: "tableau.title", label: "Titre", kind: "text", section: "Tableau comparatif", help: "Mot entre {accolades} = orange.", defaultValue: "Tableau {comparatif}" },
    // FAQ
    { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
    { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
    { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Quelle est la différence entre la dette privée et la dette mezzanine ?" },
    { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p>Le Direct Lending est un prêt classique aux entreprises avec un remboursement prioritaire et des rendements modérés (5-8 %). La dette mezzanine est hybride : elle se situe entre le prêt et le capital, avec un remboursement en second rang mais des rendements plus élevés (8-12 %). Elle peut aussi inclure une participation au capital via des warrants. La mezzanine est donc plus risquée mais plus rémunératrice.</p>" },
    { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Le crowdlending est-il accessible aux particuliers ?" },
    { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>Oui, c'est justement l'avantage majeur du crowdlending. Vous pouvez commencer à prêter dès 20 € via des plateformes en ligne. En comparaison, le Direct Lending nécessite au minimum 100 000 € et la dette mezzanine 250 000 €, ce qui les réserve aux investisseurs institutionnels. Le crowdlending démocratise l'accès à la dette privée pour les particuliers.</p>" },
    { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "Quels sont les rendements attendus ?" },
    { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>Les rendements varient selon le niveau de risque. Le Direct Lending offre entre 5 et 8 % par an avec un risque modéré. La dette mezzanine vise 8 à 12 % avec un risque plus élevé. Le crowdlending propose 4 à 9 % selon les projets. Attention : ces rendements ne sont jamais garantis et dépendent de la capacité des entreprises à rembourser leurs prêts.</p>" },
    { key: "faq.4.q", label: "Question 4", kind: "text", section: "FAQ", defaultValue: "Puis-je récupérer mon argent avant la fin du prêt ?" },
    { key: "faq.4.a", label: "Réponse 4", kind: "richtext", section: "FAQ", defaultValue: "<p>Non, la dette privée est un placement totalement illiquide. Votre argent reste bloqué jusqu'à l'échéance du prêt : 5 à 7 ans pour le Direct Lending et la dette mezzanine, 1 à 5 ans pour le crowdlending. Il n'existe pas de marché secondaire développé pour revendre vos positions. C'est un engagement long terme à anticiper dans votre stratégie patrimoniale.</p>" },
  ],
};
