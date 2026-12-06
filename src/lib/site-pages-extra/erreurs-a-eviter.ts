import type { SitePageDef } from "../site-pages";

export const page: SitePageDef = {
  key: "erreurs-a-eviter",
  label: "Erreurs à éviter",
  group: "Guide pratique",
  path: "/erreurs-a-eviter",
  seo: {
    title: "Erreurs à éviter — L'Université du non coté",
    description:
      "Les pièges du non coté : défaut de diversification, documents mal lus, fiscalité négligée. Les erreurs des débutants, et comment les éviter.",
  },
  zones: [
    // Héro
    { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/erreurs-hero.avif", defaultAlt: "Panneau d'avertissement triangulaire en cuivre avec une courbe boursière en baisse" },
    { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Pièges à éviter" },
    { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Erreurs à {éviter}" },
    { key: "hero.subtitle", label: "Sous-titre", kind: "richtext", section: "Héro", defaultValue: "<p><strong>Investissez sereinement en connaissant les pièges à éviter.</strong></p>" },

    // Introduction
    { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "Le non&nbsp;coté est un investissement passionnant mais exigeant. Beaucoup d'investisseurs débutants commettent des erreurs qui auraient pu être évitées avec quelques précautions simples. Cette page vous présente les pièges les plus fréquents et comment les éviter pour protéger votre capital et maximiser vos chances de succès." },

    // Erreur 01 — en-tête
    { key: "err1.eyebrow", label: "Sur-titre", kind: "text", section: "Erreur 01 — En-tête", defaultValue: "Erreur 01" },
    { key: "err1.title", label: "Titre (h2)", kind: "text", section: "Erreur 01 — En-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Tout miser sur un seul {projet en création}" },
    { key: "err1.intro", label: "Chapô", kind: "text", section: "Erreur 01 — En-tête", multiline: true, defaultValue: "C'est l'erreur numéro 1, et malheureusement la plus courante chez les débutants." },

    // Erreur 01 — Bloc « Pourquoi c'est tentant »
    { key: "err1.block1.title", label: "Titre", kind: "text", section: "Erreur 01 — Bloc « Pourquoi c'est tentant »", defaultValue: "Pourquoi c'est tentant" },
    { key: "err1.block1.body", label: "Texte d'intro", kind: "richtext", section: "Erreur 01 — Bloc « Pourquoi c'est tentant »", defaultValue: "<p>Vous découvrez un projet qui vous enthousiasme&nbsp;:</p>" },
    { key: "err1.block1.items", label: "Puces (une ligne = une puce)", kind: "text", section: "Erreur 01 — Bloc « Pourquoi c'est tentant »", multiline: true, defaultValue: "L'entrepreneur est charismatique et convaincant\nLe produit vous semble révolutionnaire\nLe secteur est en pleine croissance\nTout le monde autour de vous trouve l'idée géniale" },
    { key: "err1.block1.conclusion", label: "Conclusion (italique)", kind: "richtext", section: "Erreur 01 — Bloc « Pourquoi c'est tentant »", defaultValue: "<p>Vous vous dites&nbsp;: «&nbsp;Cette startup va exploser, je vais investir un maximum pour maximiser mes gains&nbsp;!&nbsp;»</p>" },

    // Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »
    { key: "err1.block2.title", label: "Titre", kind: "text", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", defaultValue: "Pourquoi c'est à manier avec précaution" },
    { key: "err1.block2.body", label: "Texte d'intro", kind: "richtext", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", defaultValue: "<p>C'est une mauvaise idée s'il s'agit du seul investissement que vous réalisez, il ne s'agit pas d'un investissement patrimonial.</p>" },
    { key: "err1.block2.subtitle", label: "Sous-titre 1", kind: "text", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", defaultValue: "Les statistiques sont implacables" },
    { key: "err1.block2.item1", label: "Sous-titre 1 — puce 1", kind: "richtext", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", defaultValue: "Environ <strong>50&nbsp;% des startups échouent</strong> dans les 5 premières années" },
    { key: "err1.block2.item2", label: "Sous-titre 1 — puce 2", kind: "richtext", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", defaultValue: "Seulement <strong>10 à 20&nbsp;% connaissent un réel succès</strong>" },
    { key: "err1.block2.item3", label: "Sous-titre 1 — puce 3", kind: "richtext", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", defaultValue: "Même les meilleurs investisseurs professionnels se trompent régulièrement" },
    { key: "err1.block2.subtitle2", label: "Sous-titre 2", kind: "text", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", defaultValue: "Personne ne peut prédire l'avenir" },
    { key: "err1.block2.items2", label: "Sous-titre 2 — puces (une ligne = une puce)", kind: "text", section: "Erreur 01 — Bloc « Pourquoi c'est à manier avec précaution »", multiline: true, defaultValue: "Un concurrent inattendu peut arriver\nLa technologie peut évoluer différemment\nL'équipe dirigeante peut se séparer\nUn problème de trésorerie peut survenir\nLe marché peut ne pas être au rendez-vous" },

    // Erreur 01 — Exemple concret
    { key: "err1.example.title", label: "Intitulé de l'encadré", kind: "text", section: "Erreur 01 — Exemple concret", defaultValue: "Un exemple concret" },
    { key: "err1.example.intro", label: "Paragraphe 1", kind: "richtext", section: "Erreur 01 — Exemple concret", defaultValue: "<p>Imaginez que vous investissez 20&nbsp;000&nbsp;€ dans une seule startup qui vous semble extraordinaire. Si elle échoue (1 chance sur 2), vous perdez tout. C'est fini, 20&nbsp;000&nbsp;€ envolés.</p>" },
    { key: "err1.example.intro2", label: "Paragraphe 2", kind: "richtext", section: "Erreur 01 — Exemple concret", defaultValue: "<p>Maintenant, imaginez que vous répartissez ces 20&nbsp;000&nbsp;€ sur 10 startups (2&nbsp;000&nbsp;€ chacune)&nbsp;:</p>" },
    { key: "err1.example.items", label: "Puces (une ligne = une puce)", kind: "text", section: "Erreur 01 — Exemple concret", multiline: true, defaultValue: "5 échouent totalement&nbsp;: vous perdez 10&nbsp;000&nbsp;€\n3 stagnent ou vous rendent votre mise&nbsp;: 0&nbsp;€ de gain\n1 triple votre mise&nbsp;: gain de 4&nbsp;000&nbsp;€\n1 fait ×10&nbsp;: gain de 18&nbsp;000&nbsp;€" },
    { key: "err1.example.result", label: "Résultat (orange)", kind: "richtext", section: "Erreur 01 — Exemple concret", defaultValue: "<p><strong>Résultat&nbsp;:</strong> Vous récupérez 32&nbsp;000&nbsp;€, soit un gain net de 12&nbsp;000&nbsp;€ malgré 50&nbsp;% d'échecs&nbsp;!</p>" },

    // Erreur 01 — Solution
    { key: "err1.solution.title", label: "Titre", kind: "text", section: "Erreur 01 — Solution", defaultValue: "Comment éviter cette erreur" },
    { key: "err1.solution.rule", label: "Règle d'or (orange)", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "<p>Règle d'or&nbsp;: diversifiez, toujours et privilégiez des sociétés plus matures.</p>" },
    { key: "err1.solution.block1.title", label: "Colonne 1 — titre", kind: "text", section: "Erreur 01 — Solution", defaultValue: "Si vous investissez en direct" },
    { key: "err1.solution.block1.item1", label: "Colonne 1 — puce 1", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "Minimum <strong>5 à 10 projets différents</strong>" },
    { key: "err1.solution.block1.item2", label: "Colonne 1 — puce 2", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "Jamais plus de 20&nbsp;% de votre budget non&nbsp;coté sur un seul projet" },
    { key: "err1.solution.block1.item3", label: "Colonne 1 — puce 3", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "Budget minimum conseillé&nbsp;: 10&nbsp;000&nbsp;€ à 20&nbsp;000&nbsp;€ pour pouvoir <a class='unc-link' href='/fonds-multi-actifs'>diversifier</a>" },
    { key: "err1.solution.block2.title", label: "Colonne 2 — titre", kind: "text", section: "Erreur 01 — Solution", defaultValue: "Si vous investissez via des fonds" },
    { key: "err1.solution.block2.item1", label: "Colonne 2 — puce 1", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "Choisissez <strong>2 à 3 fonds différents</strong> avec des stratégies variées" },
    { key: "err1.solution.block2.item2", label: "Colonne 2 — puce 2", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "Ne mettez pas tous vos œufs dans le même panier de gestion" },
    { key: "err1.solution.block3.title", label: "Colonne 3 — titre", kind: "text", section: "Erreur 01 — Solution", defaultValue: "Diversifiez aussi par" },
    { key: "err1.solution.block3.item1", label: "Colonne 3 — puce 1", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "<strong>Secteur d'activité</strong>&nbsp;: tech, santé, énergie, industrie…" },
    { key: "err1.solution.block3.item2", label: "Colonne 3 — puce 2", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "<strong>Stade de développement</strong>&nbsp;: amorçage, croissance, rentabilité" },
    { key: "err1.solution.block3.item3", label: "Colonne 3 — puce 3", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "<strong>Géographie</strong>&nbsp;: région parisienne, régions, international" },
    { key: "err1.solution.block3.item4", label: "Colonne 3 — puce 4", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "<strong>Années d'investissement</strong>&nbsp;: ne mettez pas tout la même année" },
    { key: "err1.solution.advice", label: "Encadré « Notre conseil »", kind: "richtext", section: "Erreur 01 — Solution", defaultValue: "<p><strong>Notre conseil&nbsp;:</strong> Si vous n'avez pas le budget pour diversifier correctement (moins de 10&nbsp;000&nbsp;€), préférez un FCPR plutôt que l'investissement direct. Le fonds diversifiera pour vous.</p>" },

    // Erreur 02 — en-tête
    { key: "err2.eyebrow", label: "Sur-titre", kind: "text", section: "Erreur 02 — En-tête", defaultValue: "Erreur 02" },
    { key: "err2.title", label: "Titre (h2)", kind: "text", section: "Erreur 02 — En-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Ne pas lire les {documents légaux}" },
    { key: "err2.intro", label: "Chapô", kind: "text", section: "Erreur 02 — En-tête", multiline: true, defaultValue: "Beaucoup d'investisseurs signent sans vraiment comprendre ce qu'ils acceptent. C'est une erreur qui peut coûter très cher." },

    // Erreur 02 — Les documents importants
    { key: "err2.h.documents", label: "Titre de la sous-section", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "Les documents importants" },
    { key: "err2.doc1.name", label: "Document 1 — nom", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "Le DICI" },
    { key: "err2.doc1.subtitle", label: "Document 1 — sous-titre (laisser vide si aucun)", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "Document d'Information Clé pour l'Investisseur" },
    { key: "err2.doc1.items", label: "Document 1 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Les documents importants", multiline: true, defaultValue: "Résumé de 2 pages du fonds\nObjectifs, risques, frais, performances passées\nC'est le minimum à lire absolument" },
    { key: "err2.doc2.name", label: "Document 2 — nom", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "Le prospectus ou business plan" },
    { key: "err2.doc2.subtitle", label: "Document 2 — sous-titre (laisser vide si aucun)", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "" },
    { key: "err2.doc2.items", label: "Document 2 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Les documents importants", multiline: true, defaultValue: "Document complet (souvent 50 à 100 pages)\nStratégie détaillée, équipe, marché, finances\nPlus long mais très important" },
    { key: "err2.doc3.name", label: "Document 3 — nom", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "Le pacte d'actionnaires" },
    { key: "err2.doc3.subtitle", label: "Document 3 — sous-titre (laisser vide si aucun)", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "Investissement direct" },
    { key: "err2.doc3.items", label: "Document 3 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Les documents importants", multiline: true, defaultValue: "Règles entre tous les actionnaires\nVos droits et obligations\nConditions de sortie" },
    { key: "err2.doc4.name", label: "Document 4 — nom", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "Le bulletin de souscription" },
    { key: "err2.doc4.subtitle", label: "Document 4 — sous-titre (laisser vide si aucun)", kind: "text", section: "Erreur 02 — Les documents importants", defaultValue: "" },
    { key: "err2.doc4.items", label: "Document 4 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Les documents importants", multiline: true, defaultValue: "Contrat que vous signez\nMontant investi, engagements, durée" },

    // Erreur 02 — Pourquoi c'est crucial
    { key: "err2.h.pourquoi", label: "Titre de la sous-section", kind: "text", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Pourquoi c'est crucial de les lire" },
    { key: "err2.risques.title", label: "Carte 1 — titre", kind: "text", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Vous découvrez les vrais risques" },
    { key: "err2.risques.items", label: "Carte 1 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Pourquoi c'est crucial", multiline: true, defaultValue: "Risque de perte totale (toujours mentionné)\nDurée de blocage réelle\nConditions de sortie anticipée (souvent inexistantes)\nFrais réels (parfois plus élevés que ce qu'on vous a dit oralement)" },
    { key: "err2.comprendre.title", label: "Carte 2 — titre", kind: "text", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Vous comprenez ce que vous signez" },
    { key: "err2.comprendre.item1", label: "Carte 2 — puce 1", kind: "richtext", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Engagement de conservation (5 ans pour l'<a class='unc-link' href='/avantages-fiscaux'>IR-PME</a>)" },
    { key: "err2.comprendre.item2", label: "Carte 2 — puce 2", kind: "richtext", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Appels de fonds échelonnés (vous devrez verser de l'argent plusieurs fois)" },
    { key: "err2.comprendre.item3", label: "Carte 2 — puce 3", kind: "richtext", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Clauses de dilution" },
    { key: "err2.comprendre.item4", label: "Carte 2 — puce 4", kind: "richtext", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Conditions de revente de vos parts" },
    { key: "err2.surprises.title", label: "Carte 3 — titre", kind: "text", section: "Erreur 02 — Pourquoi c'est crucial", defaultValue: "Vous évitez les mauvaises surprises" },
    { key: "err2.surprises.items", label: "Carte 3 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Pourquoi c'est crucial", multiline: true, defaultValue: "«&nbsp;Je ne savais pas que je ne pouvais pas sortir avant 10&nbsp;ans&nbsp;»\n«&nbsp;On ne m'avait pas dit que les frais étaient si élevés&nbsp;»\n«&nbsp;Je ne savais pas qu'il y aurait plusieurs appels de fonds&nbsp;»\n«&nbsp;Je pensais pouvoir récupérer mon argent en cas d'urgence&nbsp;»" },

    // Erreur 02 — Comment éviter les pièges
    { key: "err2.h.comment", label: "Titre de la sous-section", kind: "text", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "Comment éviter les pièges&nbsp;?" },
    { key: "err2.comment1.title", label: "Carte 1 — titre", kind: "text", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "Prenez le temps de lire" },
    { key: "err2.comment1.items", label: "Carte 1 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Comment éviter les pièges", multiline: true, defaultValue: "Ne signez jamais le jour même d'une présentation\nDemandez les documents à l'avance\nLisez au minimum le DICI en entier (2 pages, 10 minutes)\nParcourez au moins le sommaire et les sections clés du prospectus" },
    { key: "err2.comment2.title", label: "Carte 2 — titre", kind: "text", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "Les sections à lire en priorité" },
    { key: "err2.comment2.item1", label: "Carte 2 — puce 1", kind: "richtext", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "<strong>Objectifs et stratégie</strong>&nbsp;: dans quoi votre argent sera investi&nbsp;?" },
    { key: "err2.comment2.item2", label: "Carte 2 — puce 2", kind: "richtext", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "<strong>Risques</strong>&nbsp;: tous les risques sont listés, lisez-les&nbsp;!" },
    { key: "err2.comment2.item3", label: "Carte 2 — puce 3", kind: "richtext", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "<strong>Frais</strong>&nbsp;: tableau récapitulatif des frais" },
    { key: "err2.comment2.item4", label: "Carte 2 — puce 4", kind: "richtext", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "<strong>Durée et liquidité</strong>&nbsp;: quand pourrez-vous sortir&nbsp;?" },
    { key: "err2.comment2.item5", label: "Carte 2 — puce 5", kind: "richtext", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "<strong>Performances passées</strong>&nbsp;: historique du gérant (si disponible)" },
    { key: "err2.comment3.title", label: "Carte 3 — titre", kind: "text", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "Posez des questions" },
    { key: "err2.comment3.intro", label: "Carte 3 — intro", kind: "richtext", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "<p>Si vous ne comprenez pas quelque chose, demandez des éclaircissements&nbsp;:</p>" },
    { key: "err2.comment3.items", label: "Carte 3 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Comment éviter les pièges", multiline: true, defaultValue: "«&nbsp;Concrètement, quand est-ce que je peux récupérer mon argent&nbsp;?&nbsp;»\n«&nbsp;Que se passe-t-il si j'ai besoin de liquidités avant 10&nbsp;ans&nbsp;?&nbsp;»\n«&nbsp;Combien vais-je payer en frais au total sur 10&nbsp;ans&nbsp;?&nbsp;»\n«&nbsp;Quelles sont les performances du gérant sur ses précédents fonds&nbsp;?&nbsp;»\n«&nbsp;Dans le pire des cas, combien puis-je perdre&nbsp;?&nbsp;»" },
    { key: "err2.comment4.title", label: "Carte 4 — titre", kind: "text", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "Faites-vous accompagner" },
    { key: "err2.comment4.items", label: "Carte 4 — puces (une ligne = une puce)", kind: "text", section: "Erreur 02 — Comment éviter les pièges", multiline: true, defaultValue: "Conseiller en gestion de patrimoine\nAvocat spécialisé" },
    { key: "err2.rule", label: "Encadré « Règle d'or »", kind: "richtext", section: "Erreur 02 — Comment éviter les pièges", defaultValue: "<p><strong>Règle d'or&nbsp;:</strong> Si vous ne comprenez pas un document ou une clause, ne signez pas. Un bon conseiller ou un bon gérant prendra le temps de tout vous expliquer clairement. Si on vous presse de signer rapidement, c'est mauvais signe.</p>" },

    // Erreur 03 — en-tête
    { key: "err3.eyebrow", label: "Sur-titre", kind: "text", section: "Erreur 03 — En-tête", defaultValue: "Erreur 03" },
    { key: "err3.title", label: "Titre (h2)", kind: "text", section: "Erreur 03 — En-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Oublier l'aspect {fiscal}" },
    { key: "err3.intro", label: "Chapô", kind: "text", section: "Erreur 03 — En-tête", multiline: true, defaultValue: "La fiscalité du non&nbsp;coté peut être avantageuse, mais elle est aussi complexe. Beaucoup d'investisseurs passent à côté d'opportunités ou, pire, se retrouvent avec des mauvaises surprises fiscales." },

    // Erreur 03 — Sous-erreur 1 : réductions d'impôt
    { key: "fisc.1.title", label: "Titre", kind: "text", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "Ne pas profiter des réductions d'impôt" },
    { key: "fisc.1.perte", label: "Encadré « Ce que vous perdez »", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "<p>Si vous investissez 10&nbsp;000&nbsp;€ en direct dans une PME éligible IR-PME sans le savoir&nbsp;: vous auriez pu déduire <strong>18&nbsp;% = 1&nbsp;800&nbsp;€</strong> d'impôts. C'est 1&nbsp;800&nbsp;€ perdus définitivement&nbsp;!</p>" },
    { key: "fisc.1.disp1.name", label: "Dispositif 1 — nom", kind: "text", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "IR-PME (investissement direct)" },
    { key: "fisc.1.disp1.item1", label: "Dispositif 1 — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "<strong>18&nbsp;% de réduction d'impôt</strong> sur votre investissement" },
    { key: "fisc.1.disp1.item2", label: "Dispositif 1 — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "Plafond&nbsp;: 50&nbsp;000&nbsp;€ (personne seule) ou 100&nbsp;000&nbsp;€ (couple)" },
    { key: "fisc.1.disp1.item3", label: "Dispositif 1 — puce 3", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "Engagement&nbsp;: 5&nbsp;ans minimum" },
    { key: "fisc.1.disp1.item4", label: "Dispositif 1 — puce 4", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "Conditions&nbsp;: PME de moins de 7&nbsp;ans, moins de 50 salariés" },
    { key: "fisc.1.disp2.name", label: "Dispositif 2 — nom", kind: "text", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "FCPI" },
    { key: "fisc.1.disp2.item1", label: "Dispositif 2 — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "<strong>25&nbsp;% de réduction d'impôt</strong>" },
    { key: "fisc.1.disp2.item2", label: "Dispositif 2 — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "Plafond&nbsp;: 12&nbsp;000&nbsp;€ (personne seule) ou 24&nbsp;000&nbsp;€ (couple)" },
    { key: "fisc.1.disp2.item3", label: "Dispositif 2 — puce 3", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "Réduction maximale&nbsp;: 3&nbsp;000&nbsp;€ ou 6&nbsp;000&nbsp;€" },
    { key: "fisc.1.disp2.item4", label: "Dispositif 2 — puce 4", kind: "richtext", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", defaultValue: "Engagement&nbsp;: 5&nbsp;ans minimum" },
    { key: "fisc.1.eviter", label: "« Comment l'éviter » (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 1 : réductions d'impôt", multiline: true, defaultValue: "Avant d'investir, vérifiez toujours si le dispositif est éligible à une réduction\nDemandez explicitement au conseiller ou à la plateforme\nConservez tous les documents pour votre déclaration d'impôts\nDéclarez correctement l'année suivante (case spécifique sur la déclaration)" },

    // Erreur 03 — Sous-erreur 2 : support fiscal
    { key: "fisc.2.title", label: "Titre", kind: "text", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Mal choisir son support fiscal" },
    { key: "fisc.2.intro", label: "Chapô", kind: "richtext", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "<p>Chaque enveloppe (compte-titres, <a class='unc-link' href='/fiscalite-par-support'>assurance-vie</a>, PER) a sa <a class='unc-link' href='/fiscalite-de-base'>fiscalité</a> propre.</p>" },
    { key: "fisc.2.err1.title", label: "Erreur classique 1 — titre", kind: "text", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Erreur classique n°1&nbsp;: Investir en assurance-vie pour profiter de l'IR-PME" },
    { key: "fisc.2.err1.item1", label: "Erreur classique 1 — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "<strong>C'est impossible&nbsp;!</strong> L'IR-PME ne fonctionne que sur compte-titres" },
    { key: "fisc.2.err1.item2", label: "Erreur classique 1 — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Vous perdez la réduction de 18&nbsp;%" },
    { key: "fisc.2.err2.title", label: "Erreur classique 2 — titre", kind: "text", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Erreur classique n°2&nbsp;: Mettre du non&nbsp;coté en PER sans réfléchir" },
    { key: "fisc.2.err2.items", label: "Erreur classique 2 — puces (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 2 : support fiscal", multiline: true, defaultValue: "Pas adapté si vous êtes à moins de 10&nbsp;ans de la retraite" },
    { key: "fisc.2.err3.title", label: "Erreur classique 3 — titre", kind: "text", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Erreur classique n°3&nbsp;: Ne pas penser à la transmission" },
    { key: "fisc.2.err3.items", label: "Erreur classique 3 — puces (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 2 : support fiscal", multiline: true, defaultValue: "Si vous avez des enfants et un patrimoine conséquent, l'assurance-vie est souvent plus intéressante\nAbattement de 152&nbsp;500&nbsp;€ par bénéficiaire\nPensez-y avant d'investir" },
    { key: "fisc.2.reflexe.title", label: "« Le bon réflexe » — titre", kind: "text", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Le bon réflexe" },
    { key: "fisc.2.reflexe.item1", label: "« Le bon réflexe » — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Réfléchissez à votre objectif avant de choisir le support" },
    { key: "fisc.2.reflexe.item2", label: "« Le bon réflexe » — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Pour les réductions d'impôt immédiates&nbsp;: compte-titres" },
    { key: "fisc.2.reflexe.item3", label: "« Le bon réflexe » — puce 3", kind: "richtext", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Pour la <a class='unc-link' href='/avantages-fiscaux'>transmission</a>&nbsp;: assurance-vie" },
    { key: "fisc.2.reflexe.item4", label: "« Le bon réflexe » — puce 4", kind: "richtext", section: "Erreur 03 — Sous-erreur 2 : support fiscal", defaultValue: "Pour réduire vos impôts aujourd'hui si vous êtes à 15+&nbsp;ans de la retraite&nbsp;: PER" },

    // Erreur 03 — Sous-erreur 3 : fiscalité à la sortie
    { key: "fisc.3.title", label: "Titre", kind: "text", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "Oublier la fiscalité à la sortie" },
    { key: "fisc.3.intro", label: "Chapô", kind: "richtext", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "<p>Il faut indiquer l'intérêt d'un FCPR fiscal, imposition limitée sur les plus-values à la sortie. À noter, pas d'impôt sur les plus-values à la sortie pour les FCPR et FPCI dit fiscaux. Vous êtes tellement content de réaliser une plus-value que vous oubliez l'impôt&nbsp;!</p>" },
    { key: "fisc.3.scenario.title", label: "Scénario — titre", kind: "text", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "La réalité" },
    { key: "fisc.3.scenario.intro", label: "Scénario — intro", kind: "richtext", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "<p>Vous investissez 10&nbsp;000&nbsp;€ et revendez 5&nbsp;ans plus tard 30&nbsp;000&nbsp;€. Bravo, vous avez gagné 20&nbsp;000&nbsp;€&nbsp;!</p>" },
    { key: "fisc.3.scenario.item1", label: "Scénario — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "Plus-value&nbsp;: 20&nbsp;000&nbsp;€" },
    { key: "fisc.3.scenario.item2", label: "Scénario — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "Impôt (flat tax 31,4&nbsp;%*)&nbsp;: <strong>6&nbsp;280&nbsp;€</strong>" },
    { key: "fisc.3.scenario.item3", label: "Scénario — puce 3", kind: "richtext", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "Gain net&nbsp;: 13&nbsp;720&nbsp;€" },
    { key: "fisc.3.scenario.note", label: "Scénario — note (italique)", kind: "richtext", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "<p>*depuis le 1<sup>er</sup>&nbsp;janvier 2026 (12,8&nbsp;% IR + 18,6&nbsp;% prélèvements sociaux). Dépend de la fiscalité en vigueur et du cas particulier du souscripteur.</p>" },
    { key: "fisc.3.scenario.conclusion", label: "Scénario — conclusion", kind: "richtext", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", defaultValue: "<p><strong>Moins beau, mais toujours bien&nbsp;!</strong> La même situation mais en souscrivant un FCPR ou FPCI fiscaux, la plus-value de 20&nbsp;000&nbsp;€ serait uniquement soumise aux prélèvements sociaux (18,6&nbsp;%)&nbsp;: 20&nbsp;000&nbsp;€ − 3&nbsp;720&nbsp;€ = 16&nbsp;280&nbsp;€. Soit une performance supplémentaire de plus de 18&nbsp;%&nbsp;: 2&nbsp;560&nbsp;€.</p>" },
    { key: "fisc.3.anticiper", label: "« Comment anticiper » (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 3 : fiscalité à la sortie", multiline: true, defaultValue: "Prévoyez toujours 31,4&nbsp;% d'impôt sur vos gains (compte-titres)\nOu 24,7&nbsp;% après 8&nbsp;ans en assurance-vie (après abattement)\nMettez cet argent de côté, ne comptez pas le dépenser\nGardez des liquidités pour payer l'impôt l'année suivante" },

    // Erreur 03 — Sous-erreur 4 : tranche d'imposition
    { key: "fisc.4.title", label: "Titre", kind: "text", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", defaultValue: "Ne pas tenir compte de sa tranche d'imposition" },
    { key: "fisc.4.intro", label: "Chapô", kind: "richtext", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", defaultValue: "<p>Votre tranche marginale d'imposition change tout.</p>" },
    { key: "fisc.4.case1.label", label: "Cas 1 — intitulé", kind: "text", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", defaultValue: "Si vous êtes peu imposé (TMI 0&nbsp;% ou 11&nbsp;%)" },
    { key: "fisc.4.case1.items", label: "Cas 1 — puces (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", multiline: true, defaultValue: "Les réductions d'impôt ne vous servent pas à grand-chose\nL'IR-PME et le FCPI ont peu d'intérêt pour vous\nPréférez les placements sans contrainte fiscale" },
    { key: "fisc.4.case2.label", label: "Cas 2 — intitulé", kind: "text", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", defaultValue: "Si vous êtes moyennement imposé (TMI 30&nbsp;%)" },
    { key: "fisc.4.case2.items", label: "Cas 2 — puces (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", multiline: true, defaultValue: "Les réductions d'impôt sont intéressantes mais pas décisives\nInvestissez pour le projet d'abord, la fiscalité ensuite" },
    { key: "fisc.4.case3.label", label: "Cas 3 — intitulé", kind: "text", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", defaultValue: "Si vous êtes fortement imposé (TMI 41&nbsp;% ou 45&nbsp;%)" },
    { key: "fisc.4.case3.items", label: "Cas 3 — puces (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 4 : tranche d'imposition", multiline: true, defaultValue: "Les dispositifs fiscaux sont très avantageux\nIR-PME et FCPI peuvent réduire significativement votre impôt\nLe PER est particulièrement intéressant" },

    // Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience
    { key: "fisc.5.title", label: "Titre", kind: "text", section: "Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience", defaultValue: "Perdre le bénéfice fiscal par impatience" },
    { key: "fisc.5.intro", label: "Chapô", kind: "richtext", section: "Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience", defaultValue: "<p>Vous avez investi avec une réduction IR-PME de 18&nbsp;%, mais vous revendez au bout de 3&nbsp;ans au lieu de 5&nbsp;ans.</p>" },
    { key: "fisc.5.cons1", label: "Conséquence — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience", defaultValue: "Vous devez <strong>rembourser la réduction d'impôt</strong> dont vous avez bénéficié" },
    { key: "fisc.5.cons2", label: "Conséquence — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience", defaultValue: "Plus les intérêts de retard&nbsp;!" },
    { key: "fisc.5.cons3", label: "Conséquence — puce 3", kind: "richtext", section: "Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience", defaultValue: "Vous perdez tout l'avantage fiscal" },
    { key: "fisc.5.eviter", label: "« Comment l'éviter » (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience", multiline: true, defaultValue: "Respectez toujours l'engagement de conservation minimum (5&nbsp;ans pour IR-PME et FCPI)\nNotez dans votre agenda la date de fin d'engagement\nNe vendez jamais avant, même si on vous fait une belle offre" },
    { key: "fisc.5.exception", label: "Encadré « Exception »", kind: "richtext", section: "Erreur 03 — Sous-erreur 5 : bénéfice fiscal par impatience", defaultValue: "<p><strong>Exception&nbsp;:</strong> En cas de liquidation judiciaire de l'entreprise, vous ne perdez pas l'avantage fiscal (ce n'est pas de votre faute).</p>" },

    // Erreur 03 — Sous-erreur 6 : déclaration
    { key: "fisc.6.title", label: "Titre", kind: "text", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Ne pas déclarer correctement" },
    { key: "fisc.6.intro", label: "Chapô", kind: "richtext", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "<p>Vous oubliez de déclarer votre investissement ou vous vous trompez de case sur votre déclaration d'impôts.</p>" },
    { key: "fisc.6.consequences", label: "Conséquence (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 6 : déclaration", multiline: true, defaultValue: "Vous ne bénéficiez pas de la réduction d'impôt\nL'administration fiscale peut vous redresser en cas d'erreur\nVous perdez du temps et de l'argent" },
    { key: "fisc.6.decl1.label", label: "Déclaration 1 — intitulé", kind: "text", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Pour l'IR-PME" },
    { key: "fisc.6.decl1.item1", label: "Déclaration 1 — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Case <strong>7CF</strong> de la déclaration de revenus (souscription au capital de PME)" },
    { key: "fisc.6.decl1.item2", label: "Déclaration 1 — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Joindre l'attestation fiscale fournie par l'entreprise ou la plateforme" },
    { key: "fisc.6.decl2.label", label: "Déclaration 2 — intitulé", kind: "text", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Pour le FCPI" },
    { key: "fisc.6.decl2.item1", label: "Déclaration 2 — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Case <strong>7GQ</strong> (FCPI)" },
    { key: "fisc.6.decl2.item2", label: "Déclaration 2 — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Joindre l'attestation fiscale fournie par le fonds" },
    { key: "fisc.6.decl3.label", label: "Déclaration 3 — intitulé", kind: "text", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Pour les plus-values à la sortie" },
    { key: "fisc.6.decl3.item1", label: "Déclaration 3 — puce 1", kind: "richtext", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Formulaire <strong>2074</strong> (plus-values mobilières)" },
    { key: "fisc.6.decl3.item2", label: "Déclaration 3 — puce 2", kind: "richtext", section: "Erreur 03 — Sous-erreur 6 : déclaration", defaultValue: "Reporter le montant dans la déclaration principale" },
    { key: "fisc.6.reflexe", label: "« Le bon réflexe » (une ligne = une puce)", kind: "text", section: "Erreur 03 — Sous-erreur 6 : déclaration", multiline: true, defaultValue: "Conservez précieusement toutes les attestations fiscales\nCréez un dossier «&nbsp;Investissement non&nbsp;coté&nbsp;» avec tous les documents\nSi vous avez un doute, faites-vous aider par un expert-comptable ou votre conseiller" },

    // Autres erreurs — en-tête
    { key: "autres.eyebrow", label: "Sur-titre", kind: "text", section: "Autres erreurs — En-tête", defaultValue: "Erreurs 04+" },
    { key: "autres.title", label: "Titre (h2)", kind: "text", section: "Autres erreurs — En-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Autres erreurs {fréquentes}" },

    // Autres erreurs — 04
    { key: "autres.1.title", label: "Titre", kind: "text", section: "Autres erreurs — 04 : argent dont vous pourriez avoir besoin", help: "Le numéro « 04. » est ajouté automatiquement.", defaultValue: "Investir de l'argent dont vous pourriez avoir besoin" },
    { key: "autres.1.erreur", label: "« L'erreur »", kind: "richtext", section: "Autres erreurs — 04 : argent dont vous pourriez avoir besoin", defaultValue: "<p>Vous investissez 15&nbsp;000&nbsp;€ alors que vous avez prévu d'acheter une voiture dans 2&nbsp;ans ou que vous n'avez que 3&nbsp;mois de dépenses d'épargne de sécurité.</p>" },
    { key: "autres.1.grave", label: "« Pourquoi c'est grave » (une ligne = une puce)", kind: "text", section: "Autres erreurs — 04 : argent dont vous pourriez avoir besoin", multiline: true, defaultValue: "Votre argent est bloqué pendant 7 à 10&nbsp;ans minimum\nSi vous avez besoin de liquidités, impossible de les récupérer\nVous risquez de vous retrouver dans une situation financière difficile" },
    { key: "autres.1.eviter.item1", label: "« Comment l'éviter » — puce 1", kind: "richtext", section: "Autres erreurs — 04 : argent dont vous pourriez avoir besoin", defaultValue: "N'investissez que l'argent dont vous êtes <strong>absolument certain</strong> de ne pas avoir besoin" },
    { key: "autres.1.eviter.item2", label: "« Comment l'éviter » — puce 2", kind: "richtext", section: "Autres erreurs — 04 : argent dont vous pourriez avoir besoin", defaultValue: "Ayez d'abord une épargne de sécurité (6&nbsp;mois de dépenses) sur des placements liquides" },
    { key: "autres.1.eviter.item3", label: "« Comment l'éviter » — puce 3", kind: "richtext", section: "Autres erreurs — 04 : argent dont vous pourriez avoir besoin", defaultValue: "Gardez des liquidités pour vos projets à court/moyen terme (moins de 5&nbsp;ans)" },

    // Autres erreurs — 05
    { key: "autres.2.title", label: "Titre", kind: "text", section: "Autres erreurs — 05 : enthousiasme", help: "Le numéro « 05. » est ajouté automatiquement.", defaultValue: "Se laisser influencer par l'enthousiasme" },
    { key: "autres.2.erreur", label: "« L'erreur »", kind: "richtext", section: "Autres erreurs — 05 : enthousiasme", defaultValue: "<p>L'entrepreneur est passionné, convaincant, le projet est excitant… vous signez sous le coup de l'émotion.</p>" },
    { key: "autres.2.grave", label: "« Pourquoi c'est grave » (une ligne = une puce)", kind: "text", section: "Autres erreurs — 05 : enthousiasme", multiline: true, defaultValue: "L'enthousiasme n'est pas une analyse financière\nBeaucoup de projets passionnants échouent\nVous risquez d'oublier les fondamentaux (marché, concurrence, équipe, finances)" },
    { key: "autres.2.eviter", label: "« Comment l'éviter » (une ligne = une puce)", kind: "text", section: "Autres erreurs — 05 : enthousiasme", multiline: true, defaultValue: "Ne jamais investir le jour même d'une présentation\nPrenez au moins 48h de recul pour réfléchir\nFaites votre propre analyse rationnelle\nPosez les questions difficiles&nbsp;: «&nbsp;Et si ça ne marche pas&nbsp;?&nbsp;», «&nbsp;Qui sont vos concurrents&nbsp;?&nbsp;», «&nbsp;Comment allez-vous gagner de l'argent&nbsp;?&nbsp;»" },

    // Autres erreurs — 06
    { key: "autres.3.title", label: "Titre", kind: "text", section: "Autres erreurs — 06 : rendements mirobolants", help: "Le numéro « 06. » est ajouté automatiquement.", defaultValue: "Croire aux rendements mirobolants" },
    { key: "autres.3.erreur", label: "« L'erreur »", kind: "richtext", section: "Autres erreurs — 06 : rendements mirobolants", defaultValue: "<p>On vous promet un rendement de 50&nbsp;% par an, garanti, sans risque. Vous y croyez.</p>" },
    { key: "autres.3.grave.item1", label: "« Pourquoi c'est grave » — puce 1", kind: "richtext", section: "Autres erreurs — 06 : rendements mirobolants", defaultValue: "Les rendements exceptionnels (×10, ×20) existent mais sont <strong>très rares</strong>" },
    { key: "autres.3.grave.item2", label: "« Pourquoi c'est grave » — puce 2", kind: "richtext", section: "Autres erreurs — 06 : rendements mirobolants", defaultValue: "Un bon fonds vise un TRI de 8 à 12&nbsp;% par an" },
    { key: "autres.3.grave.item3", label: "« Pourquoi c'est grave » — puce 3", kind: "richtext", section: "Autres erreurs — 06 : rendements mirobolants", defaultValue: "Tout ce qui promet plus de 15&nbsp;% par an garanti est <strong>suspect</strong>" },
    { key: "autres.3.grave.item4", label: "« Pourquoi c'est grave » — puce 4", kind: "richtext", section: "Autres erreurs — 06 : rendements mirobolants", defaultValue: "Plus le rendement promis est élevé, plus le risque est élevé" },
    { key: "autres.3.eviter", label: "« Comment l'éviter » (une ligne = une puce)", kind: "text", section: "Autres erreurs — 06 : rendements mirobolants", multiline: true, defaultValue: "Soyez réaliste sur les performances attendues\nMéfiez-vous des promesses trop belles\nSi ça semble trop beau pour être vrai, c'est probablement le cas\nVérifiez le track record du gérant ou de la plateforme" },
  ],
};
