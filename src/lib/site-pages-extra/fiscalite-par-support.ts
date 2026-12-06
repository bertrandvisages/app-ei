import type { SitePageDef } from "../site-pages";

export const page: SitePageDef = {
  key: "fiscalite-par-support",
  label: "Fiscalité par support",
  group: "Fiscalité & Réglementation",
  path: "/fiscalite-par-support",
  seo: {
    title: "Fiscalité par support — L'Université du non coté",
    description:
      "Compte-titres, assurance-vie, PER, apport-cession : chaque enveloppe a ses propres règles fiscales pour vos investissements non cotés.",
  },
  zones: [
    // Héro
    { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/wp/2025/10/Choix-dinvestissement-dans-un-couloir-moderne-1024x683.webp", defaultAlt: "Homme de dos face à quatre portes représentant des supports fiscaux" },
    { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Enveloppes fiscales" },
    { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Fiscalité par {support}" },
    { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Le choix du support d'investissement a un impact majeur sur la fiscalité applicable à vos investissements non&nbsp;cotés." },
    // Introduction
    { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "Chaque enveloppe — compte-titres, assurance-vie, plan d'épargne retraite ou apport-cession — obéit à ses propres règles fiscales, influençant directement le rendement net et la stratégie patrimoniale. Comprendre ces mécanismes permet d'optimiser la fiscalité de vos investissements non&nbsp;cotés, selon vos objectifs de liquidité, de transmission ou de long terme." },
    // Compte-titres ordinaire
    { key: "cto.sigle", label: "Badge (sigle)", kind: "text", section: "Compte-titres ordinaire", defaultValue: "CTO" },
    { key: "cto.title", label: "Titre", kind: "text", section: "Compte-titres ordinaire", help: "Mot entre {accolades} = orange.", defaultValue: "Compte-titres {ordinaire}" },
    { key: "cto.1.title", label: "Bloc 1 — intitulé", kind: "text", section: "Compte-titres ordinaire", defaultValue: "Imposition des plus-values" },
    { key: "cto.1.items", label: "Bloc 1 — puces (une ligne = une puce)", kind: "text", section: "Compte-titres ordinaire", multiline: true, defaultValue: "Application de la <a class=\"unc-link\" href=\"/fiscalite-de-base\">flat tax</a> (31,4&nbsp;% depuis le 1<sup>er</sup>&nbsp;janvier 2026) ou option pour le barème progressif\n<strong>Pour les titres acquis ou souscrits avant le 1er&nbsp;janvier 2018 uniquement&nbsp;:</strong> abattement pour durée de détention possible si option pour le barème (50&nbsp;% après 2&nbsp;ans, 65&nbsp;% après 8&nbsp;ans). <strong>Important&nbsp;:</strong> l'abattement ne s'applique que sur l'impôt sur le revenu, pas sur les prélèvements sociaux qui restent calculés sur la plus-value brute.\n<strong>Pour les titres acquis à compter du 1er&nbsp;janvier 2018&nbsp;:</strong> aucun abattement pour durée de détention n'est applicable\nCompensation possible entre plus-values et moins-values sur l'année et les 10&nbsp;années suivantes\nÀ noter que les souscriptions via un <strong>FCPR fiscal</strong>, avec une détention de plus de cinq ans, ne supportent pas de plus-values mais seulement les prélèvements sociaux à hauteur de 18,6&nbsp;%." },
    { key: "cto.2.title", label: "Bloc 2 — intitulé", kind: "text", section: "Compte-titres ordinaire", defaultValue: "Imposition des dividendes" },
    { key: "cto.2.items", label: "Bloc 2 — puces (une ligne = une puce)", kind: "text", section: "Compte-titres ordinaire", multiline: true, defaultValue: "Flat tax (31,4&nbsp;%) ou barème progressif avec abattement de 40&nbsp;%\nLes prélèvements sociaux s'appliquent systématiquement" },
    // Assurance-vie
    { key: "av.sigle", label: "Badge (sigle)", kind: "text", section: "Assurance-vie", defaultValue: "AV" },
    { key: "av.title", label: "Titre", kind: "text", section: "Assurance-vie", help: "Mot entre {accolades} = orange.", defaultValue: "{Assurance}-vie" },
    { key: "av.1.title", label: "Bloc 1 — intitulé", kind: "text", section: "Assurance-vie", defaultValue: "Fiscalité en cas de rachat" },
    { key: "av.1.items", label: "Bloc 1 — puces (une ligne = une puce)", kind: "text", section: "Assurance-vie", multiline: true, defaultValue: "Avant 8&nbsp;ans&nbsp;: prélèvement de 12,8&nbsp;% (+ 17,2&nbsp;% de PS) ou barème progressif\nAprès 8&nbsp;ans&nbsp;: prélèvement de 7,5&nbsp;% (+ 17,2&nbsp;% de PS) après abattement annuel de 4&nbsp;600&nbsp;€ (personne seule) ou 9&nbsp;200&nbsp;€ (couple)\nAu-delà de 150&nbsp;000&nbsp;€ de versements&nbsp;: prélèvement de 12,8&nbsp;%" },
    { key: "av.2.title", label: "Bloc 2 — intitulé", kind: "text", section: "Assurance-vie", defaultValue: "Avantages patrimoniaux" },
    { key: "av.2.items", label: "Bloc 2 — puces (une ligne = une puce)", kind: "text", section: "Assurance-vie", multiline: true, defaultValue: "Transmission facilitée avec abattement de 152&nbsp;500&nbsp;€ par bénéficiaire\nHors succession pour les versements avant 70&nbsp;ans" },
    { key: "av.3.title", label: "Bloc 3 — intitulé", kind: "text", section: "Assurance-vie", defaultValue: "Contraintes" },
    { key: "av.3.items", label: "Bloc 3 — puces (une ligne = une puce)", kind: "text", section: "Assurance-vie", multiline: true, defaultValue: "Investissement indirect via des contrats spécialisés\nLimitations dans le choix des supports non&nbsp;cotés" },
    // Plan d'épargne retraite (PER)
    { key: "per.sigle", label: "Badge (sigle)", kind: "text", section: "Plan d'épargne retraite (PER)", defaultValue: "PER" },
    { key: "per.title", label: "Titre", kind: "text", section: "Plan d'épargne retraite (PER)", help: "Mot entre {accolades} = orange.", defaultValue: "Plan d'épargne {retraite}" },
    { key: "per.entree.title", label: "Entrée — intitulé", kind: "text", section: "Plan d'épargne retraite (PER)", defaultValue: "Avantages à l'entrée" },
    { key: "per.entree.items", label: "Entrée — puces (une ligne = une puce)", kind: "text", section: "Plan d'épargne retraite (PER)", multiline: true, defaultValue: "Déduction des versements volontaires du revenu imposable\nPlafond&nbsp;: 10&nbsp;% des revenus professionnels (ou 10&nbsp;% du PASS si plus favorable)\nReport possible des plafonds non utilisés sur 3&nbsp;ans" },
    { key: "per.sortie.heading", label: "Sortie — sous-titre", kind: "text", section: "Plan d'épargne retraite (PER)", defaultValue: "Fiscalité à la sortie en capital" },
    { key: "per.sortie.1.title", label: "Sortie — bloc 1 intitulé", kind: "text", section: "Plan d'épargne retraite (PER)", defaultValue: "Versements déduits du revenu imposable" },
    { key: "per.sortie.1.items", label: "Sortie — bloc 1 puces (une ligne = une puce)", kind: "text", section: "Plan d'épargne retraite (PER)", multiline: true, defaultValue: "Part correspondant aux versements&nbsp;: imposée au barème progressif de l'IR (sans abattement de 10&nbsp;%), mais exonérée de prélèvements sociaux\nPart correspondant aux gains&nbsp;: soumise au PFU de 31,4&nbsp;% (12,8&nbsp;% d'IR + 18,6&nbsp;% de PS, depuis le 1<sup>er</sup>&nbsp;janvier 2026)" },
    { key: "per.sortie.2.title", label: "Sortie — bloc 2 intitulé", kind: "text", section: "Plan d'épargne retraite (PER)", defaultValue: "Versements non déduits" },
    { key: "per.sortie.2.items", label: "Sortie — bloc 2 puces (une ligne = une puce)", kind: "text", section: "Plan d'épargne retraite (PER)", multiline: true, defaultValue: "Part correspondant aux versements&nbsp;: exonérée d'impôt sur le revenu et de prélèvements sociaux\nPart correspondant aux gains&nbsp;: soumise au PFU de 31,4&nbsp;% (12,8&nbsp;% d'IR + 18,6&nbsp;% de PS, depuis le 1<sup>er</sup>&nbsp;janvier 2026)" },
    { key: "per.sortie.3.title", label: "Sortie — bloc 3 intitulé", kind: "text", section: "Plan d'épargne retraite (PER)", defaultValue: "Sortie en rente viagère" },
    { key: "per.sortie.3.items", label: "Sortie — bloc 3 puces (une ligne = une puce)", kind: "text", section: "Plan d'épargne retraite (PER)", multiline: true, defaultValue: "Imposition selon le barème progressif de l'IR après abattement de 10&nbsp;%\nPrélèvements sociaux de 18,6&nbsp;% sur une fraction de la rente selon l'âge" },
    { key: "per.sortie.4.title", label: "Sortie — bloc 4 intitulé", kind: "text", section: "Plan d'épargne retraite (PER)", defaultValue: "Points d'attention" },
    { key: "per.sortie.4.items", label: "Sortie — bloc 4 puces (une ligne = une puce)", kind: "text", section: "Plan d'épargne retraite (PER)", multiline: true, defaultValue: "Épargne bloquée jusqu'à la retraite (sauf cas de déblocage anticipé)\nFiscalité différée, pas d'exonération" },
    // Apport-cession
    { key: "apport.sigle", label: "Badge (sigle)", kind: "text", section: "Apport-cession", defaultValue: "Article 150-0 B ter" },
    { key: "apport.title", label: "Titre", kind: "text", section: "Apport-cession", help: "Mot entre {accolades} = orange.", defaultValue: "Apport-cession avec {report d'imposition}" },
    { key: "apport.1.title", label: "Bloc 1 — intitulé", kind: "text", section: "Apport-cession", defaultValue: "Mécanisme" },
    { key: "apport.1.items", label: "Bloc 1 — puces (une ligne = une puce)", kind: "text", section: "Apport-cession", multiline: true, defaultValue: "Apport de titres à une société que vous contrôlez (holding)\nReport d'imposition de la plus-value d'apport\nLa plus-value devient imposable lors de la cession ultérieure des titres reçus en échange ou en cas de cession des titres apportés par la holding" },
    { key: "apport.2.title", label: "Bloc 2 — intitulé", kind: "text", section: "Apport-cession", defaultValue: "Conditions principales" },
    { key: "apport.2.items", label: "Bloc 2 — puces (une ligne = une puce)", kind: "text", section: "Apport-cession", multiline: true, defaultValue: "La société bénéficiaire de l'apport doit être contrôlée par l'apporteur\nEngagement de réinvestissement&nbsp;: au moins 50&nbsp;% du produit de cession des titres apportés doit être réinvesti dans une activité économique dans les 2&nbsp;ans\nEngagement de conservation des titres reçus en échange" },
    { key: "apport.3.title", label: "Bloc 3 — intitulé", kind: "text", section: "Apport-cession", defaultValue: "Intérêt" },
    { key: "apport.3.items", label: "Bloc 3 — puces (une ligne = une puce)", kind: "text", section: "Apport-cession", multiline: true, defaultValue: "Différer l'imposition pour réinvestir l'intégralité de la plus-value\nOptimiser les opérations de restructuration patrimoniale\nPréparer une transmission progressive" },
    { key: "apport.vigilance.title", label: "Encadré vigilance — intitulé", kind: "text", section: "Apport-cession", defaultValue: "Point de vigilance" },
    { key: "apport.vigilance.items", label: "Encadré vigilance — puces (une ligne = une puce)", kind: "text", section: "Apport-cession", multiline: true, defaultValue: "Le report n'est pas une exonération&nbsp;: la plus-value reste imposable ultérieurement\nRespect strict des conditions pour éviter la remise en cause du dispositif" },
    // FAQ
    { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
    { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
    { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Quelle est la différence de fiscalité entre les titres achetés avant et après 2018&nbsp;?" },
    { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p>Pour les titres acquis avant le 1<sup>er</sup>&nbsp;janvier 2018 sur un compte-titres, vous pouvez bénéficier d'abattements pour durée de détention si vous optez pour le barème progressif&nbsp;: 50&nbsp;% après 2&nbsp;ans et 65&nbsp;% après 8&nbsp;ans (uniquement sur l'impôt, pas sur les prélèvements sociaux). Pour les titres achetés à partir de 2018, ces abattements n'existent plus. Vous devez choisir entre la flat tax (31,4&nbsp;% depuis le 1<sup>er</sup>&nbsp;janvier 2026) ou le barème progressif sans abattement.</p>" },
    { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Comment fonctionne la déduction fiscale du PER&nbsp;?" },
    { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>Le Plan d'Épargne Retraite permet de déduire vos versements volontaires de votre revenu imposable, dans la limite de 10&nbsp;% de vos revenus professionnels. Cette déduction procure une économie d'impôt immédiate selon votre tranche marginale. En contrepartie, à la sortie en capital, la part correspondant aux versements déduits sera imposée au barème progressif (sans les prélèvements sociaux), tandis que les gains seront soumis à la flat tax de 31,4&nbsp;% (taux en vigueur depuis le 1<sup>er</sup>&nbsp;janvier 2026).</p>" },
    { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "Pourquoi l'assurance-vie est-elle intéressante après 8 ans&nbsp;?" },
    { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>Après 8&nbsp;ans de détention, l'assurance-vie bénéficie d'une fiscalité très avantageuse en cas de rachat&nbsp;: seulement 7,5&nbsp;% d'impôt (au lieu de 12,8&nbsp;%) après un abattement annuel de 4&nbsp;600&nbsp;€ (personne seule) ou 9&nbsp;200&nbsp;€ (couple). Les prélèvements sociaux de 17,2&nbsp;% s'ajoutent toujours. Pour la transmission, chaque bénéficiaire profite d'un abattement de 152&nbsp;500&nbsp;€ sur les versements effectués avant 70&nbsp;ans, hors succession.</p>" },
    { key: "faq.4.q", label: "Question 4", kind: "text", section: "FAQ", defaultValue: "Qu'est-ce que l'apport-cession et quel est son intérêt&nbsp;?" },
    { key: "faq.4.a", label: "Réponse 4", kind: "richtext", section: "FAQ", defaultValue: "<p>L'apport-cession (article 150-0 B ter) permet de reporter l'imposition d'une plus-value en apportant vos titres à une holding que vous contrôlez. La plus-value n'est pas taxée immédiatement, vous permettant de réinvestir l'intégralité du montant. Vous devez réinvestir au moins 50&nbsp;% du produit de cession dans une activité économique sous 2&nbsp;ans. Attention&nbsp;: ce n'est qu'un report, pas une exonération. La plus-value sera imposée lors de la cession ultérieure.</p>" },
  ],
};
