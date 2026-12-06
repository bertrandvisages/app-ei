import type { SitePageDef } from "../site-pages";

export const page: SitePageDef =
  {
    key: "formation",
    label: "Formation",
    group: "Formation",
    path: "/formation",
    seo: {
      title: "Nos formations vidéo — L'Université du non coté",
      description:
        "Formations vidéo pour maîtriser les fondamentaux du non coté : modules courts de 2 à 3 minutes et master class d'une heure en replay.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/formation-hero.avif", defaultAlt: "Femme écrivant dans un carnet devant un ordinateur affichant des graphiques boursiers" },
      { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Formations vidéo" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Nos formations {vidéo}" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", multiline: true, defaultValue: "Maîtrisez les fondamentaux du non&nbsp;coté à votre rythme&nbsp;: des modules courts de 2 à 3&nbsp;minutes et nos master class d'une heure en replay." },
      // Formatrice
      { key: "formatrice.image", label: "Portrait", kind: "image", section: "Formatrice", defaultValue: "/images/DOUTEY-Ariane-2025.webp", defaultAlt: "Ariane Doutey" },
      { key: "formatrice.eyebrow", label: "Sur-titre", kind: "text", section: "Formatrice", defaultValue: "Votre formatrice" },
      { key: "formatrice.name", label: "Nom", kind: "text", section: "Formatrice", defaultValue: "Ariane Doutey" },
      { key: "formatrice.role", label: "Fonction", kind: "text", section: "Formatrice", defaultValue: "Directrice Commercial &amp; Marketing, Entrepreneur Invest" },
      { key: "formatrice.bioMore", label: "Bouton — ouvrir la bio", kind: "text", section: "Formatrice", defaultValue: "Lire la bio" },
      { key: "formatrice.bioLess", label: "Bouton — réduire la bio", kind: "text", section: "Formatrice", defaultValue: "Réduire" },
      { key: "formatrice.bio", label: "Biographie", kind: "richtext", section: "Formatrice", defaultValue: "<p>Ariane Doutey a rejoint Entrepreneur Invest en septembre&nbsp;2009, apportant avec elle une solide formation académique comprenant un DESS en Finances de marchés et un master en Commerce International avec une spécialité en Asie. En tant que Directrice Commercial &amp; Marketing et membre du Comité Exécutif, elle est responsable du développement des partenariats avec les cabinets de gestion de patrimoine.</p><p>Ariane joue un rôle clé dans la stratégie de développement d'Entrepreneur Invest, mettant son expertise au service de la structuration des offres, dans une recherche permanente d'innovation. Enfin, son goût pour la formation s'exprime dans les Universités d'Entrepreneur Invest qu'elle anime.</p>" },
      // Modules courts — en-tête + encart d'inscription
      { key: "modules.eyebrow", label: "Sur-titre", kind: "text", section: "Modules courts — en-tête", defaultValue: "2 à 3 minutes" },
      { key: "modules.title", label: "Titre", kind: "text", section: "Modules courts — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Nos modules courts" },
      { key: "cta.title", label: "Encart inscription — titre", kind: "text", section: "Modules courts — en-tête", defaultValue: "Accédez à l'intégralité de nos formations" },
      { key: "cta.subtitle", label: "Encart inscription — texte", kind: "text", section: "Modules courts — en-tête", multiline: true, defaultValue: "Inscrivez-vous gratuitement pour débloquer tous les modules courts ainsi que nos master class d'une heure animées par Ariane Doutey." },
      // Module court 1
      { key: "module.1.image", label: "Vignette", kind: "image", section: "Module court 1", defaultValue: "/images/ai/formation-module-01.avif", defaultAlt: "" },
      { key: "module.1.title", label: "Titre", kind: "text", section: "Module court 1", defaultValue: "Le non coté, un univers d'investissement insoupçonné" },
      { key: "module.1.desc", label: "Description", kind: "text", section: "Module court 1", multiline: true, defaultValue: "Le non coté, c'est 95 % de notre économie ! Découvrez pourquoi tant d'entreprises restent hors Bourse et comment les investisseurs financent leur croissance, de l'amorçage à la transmission. Un monde essentiel… mais souvent méconnu." },
      // Module court 2
      { key: "module.2.image", label: "Vignette", kind: "image", section: "Module court 2", defaultValue: "/images/ai/formation-module-02.avif", defaultAlt: "" },
      { key: "module.2.title", label: "Titre", kind: "text", section: "Module court 2", defaultValue: "Du capital-risque au LBO" },
      { key: "module.2.desc", label: "Description", kind: "text", section: "Module court 2", multiline: true, defaultValue: "Du capital-risque aux LBO, découvrez comment les fonds investissent dans les entreprises non cotées à chaque étape de leur croissance. Risques, rendements, stratégies : en quelques minutes, comprenez les coulisses du private equity." },
      // Module court 3
      { key: "module.3.image", label: "Vignette", kind: "image", section: "Module court 3", defaultValue: "/images/ai/formation-module-03.avif", defaultAlt: "" },
      { key: "module.3.title", label: "Titre", kind: "text", section: "Module court 3", defaultValue: "Du Private Equity à la Private Debt : l'éventail des financements" },
      { key: "module.3.desc", label: "Description", kind: "text", section: "Module court 3", multiline: true, defaultValue: "Actions, dettes, hybrides : plongez au cœur des instruments qui financent le non coté. Private Equity, Private Debt… découvrez comment entrepreneurs et investisseurs choisissent le bon levier pour booster la croissance." },
      // Module court 4
      { key: "module.4.image", label: "Vignette", kind: "image", section: "Module court 4", defaultValue: "/images/ai/formation-module-04.avif", defaultAlt: "" },
      { key: "module.4.title", label: "Titre", kind: "text", section: "Module court 4", defaultValue: "Les titres hybrides : le meilleur des 2 mondes" },
      { key: "module.4.desc", label: "Description", kind: "text", section: "Module court 4", multiline: true, defaultValue: "Découvrez les titres hybrides : OC, ORA, OBSA… des financements sur mesure entre dette et actions. Flexibilité pour l'entreprise, protections et potentiel pour l'investisseur : le meilleur des deux mondes dans le non coté." },
      // Module court 5
      { key: "module.5.image", label: "Vignette", kind: "image", section: "Module court 5", defaultValue: "/images/ai/formation-module-05.avif", defaultAlt: "" },
      { key: "module.5.title", label: "Titre", kind: "text", section: "Module court 5", defaultValue: "Illiquidité : risque ou opportunité ?" },
      { key: "module.5.desc", label: "Description", kind: "text", section: "Module court 5", multiline: true, defaultValue: "Rendement, volatilité, illiquidité : le non coté offre du potentiel… mais pas sans risques. Découvrez comment la diversification et la prime d'illiquidité transforment ces contraintes en opportunités sur le long terme." },
      // Module court 6
      { key: "module.6.image", label: "Vignette", kind: "image", section: "Module court 6", defaultValue: "/images/ai/formation-module-06.avif", defaultAlt: "" },
      { key: "module.6.title", label: "Titre", kind: "text", section: "Module court 6", defaultValue: "Le cycle de vie d'un fonds de NC : un marathon, pas un sprint" },
      { key: "module.6.desc", label: "Description", kind: "text", section: "Module court 6", multiline: true, defaultValue: "Du lancement à la liquidation, découvrez les coulisses de la vie d'un fonds non coté. Levée, investissements, désinvestissements : un long cycle où timing, stratégie et discipline font toute la performance." },
      // Module court 7
      { key: "module.7.image", label: "Vignette", kind: "image", section: "Module court 7", defaultValue: "/images/ai/formation-module-07.avif", defaultAlt: "" },
      { key: "module.7.title", label: "Titre", kind: "text", section: "Module court 7", defaultValue: "FCPR, FIP, ELTIF… la jungle des acronymes" },
      { key: "module.7.desc", label: "Description", kind: "text", section: "Module court 7", multiline: true, defaultValue: "FCPR, FPCI, FIP, FCPI, ELTIF… difficile de s'y retrouver ? Découvrez les grandes familles de fonds non cotés, du retail au pro, leurs règles, leurs avantages fiscaux et leurs niveaux de protection. Un guide essentiel pour investir en clair." },
      // Module court 8
      { key: "module.8.image", label: "Vignette", kind: "image", section: "Module court 8", defaultValue: "/images/ai/formation-module-08.avif", defaultAlt: "" },
      { key: "module.8.title", label: "Titre", kind: "text", section: "Module court 8", defaultValue: "Le secondaire" },
      { key: "module.8.desc", label: "Description", kind: "text", section: "Module court 8", multiline: true, defaultValue: "Illiquide, le non coté ? Pas tout à fait. Découvrez le marché secondaire : un moyen d'acheter des parts à mi-parcours, parfois décotées, avec moins de risque et une durée plus courte. Un marché en plein essor… mais encore très exclusif." },
      // Module court 9
      { key: "module.9.image", label: "Vignette", kind: "image", section: "Module court 9", defaultValue: "/images/ai/formation-module-09.avif", defaultAlt: "" },
      { key: "module.9.title", label: "Titre", kind: "text", section: "Module court 9", defaultValue: "Le secondaire : les coulisses" },
      { key: "module.9.desc", label: "Description", kind: "text", section: "Module court 9", multiline: true, defaultValue: "LP-led, GP-led, fonds de continuation… plongez dans les coulisses du marché secondaire et découvrez comment les fonds rachètent, restructurent ou prolongent la vie des meilleurs actifs. Deux stratégies, un même objectif : optimiser la performance." },
      // Module court 10
      { key: "module.10.image", label: "Vignette", kind: "image", section: "Module court 10", defaultValue: "/images/ai/formation-module-10.avif", defaultAlt: "" },
      { key: "module.10.title", label: "Titre", kind: "text", section: "Module court 10", defaultValue: "Le co-investissement" },
      { key: "module.10.desc", label: "Description", kind: "text", section: "Module court 10", multiline: true, defaultValue: "Le co-investissement, nouvelle star du non coté : investir aux côtés d'un fonds pour accéder à plus d'opportunités, partager les risques et réduire les frais. Découvrez pourquoi cette stratégie séduit gérants… et investisseurs." },
      // Module court 11
      { key: "module.11.image", label: "Vignette", kind: "image", section: "Module court 11", defaultValue: "/images/ai/formation-module-11.avif", defaultAlt: "" },
      { key: "module.11.title", label: "Titre", kind: "text", section: "Module court 11", defaultValue: "TRI Vs multiple" },
      { key: "module.11.desc", label: "Description", kind: "text", section: "Module court 11", multiline: true, defaultValue: "Multiple ou TRI ? Deux indicateurs, deux réalités. Découvrez pourquoi doubler sa mise ne veut rien dire sans le facteur temps, et comment certains mécanismes peuvent embellir le TRI sans améliorer la performance réelle." },
      // Module court 12
      { key: "module.12.image", label: "Vignette", kind: "image", section: "Module court 12", defaultValue: "/images/ai/formation-module-12.avif", defaultAlt: "" },
      { key: "module.12.title", label: "Titre", kind: "text", section: "Module court 12", defaultValue: "Track record : les indicateurs clés" },
      { key: "module.12.desc", label: "Description", kind: "text", section: "Module court 12", multiline: true, defaultValue: "Multiple, TRI, DPI, ratio loss : quatre indicateurs pour comprendre la vraie performance d'un fonds non coté. Cash réel, rythme, qualité de gestion… Découvrez comment lire au-delà des chiffres pour évaluer un fonds." },
      // Module court 13
      { key: "module.13.image", label: "Vignette", kind: "image", section: "Module court 13", defaultValue: "/images/ai/formation-module-13.avif", defaultAlt: "" },
      { key: "module.13.title", label: "Titre", kind: "text", section: "Module court 13", defaultValue: "Le SRI : un indicateur à décoder" },
      { key: "module.13.desc", label: "Description", kind: "text", section: "Module court 13", multiline: true, defaultValue: "SRI : l'indicateur censé simplifier le risque… mais qui peut brouiller les pistes. Découvrez pourquoi les fonds non cotés héritent souvent d'un score élevé, les limites de la méthode “historique” et pourquoi il faut regarder bien au-delà de cette note." },
      // Module court 14
      { key: "module.14.image", label: "Vignette", kind: "image", section: "Module court 14", defaultValue: "/images/ai/formation-module-14.avif", defaultAlt: "" },
      { key: "module.14.title", label: "Titre", kind: "text", section: "Module court 14", defaultValue: "Non coté : la fiscalité, un atout majeur" },
      { key: "module.14.desc", label: "Description", kind: "text", section: "Module court 14", multiline: true, defaultValue: "Fiscalité du non coté : un mécanisme exigeant mais puissant. Quota fiscal, exonérations, flat tax, règles pour particuliers et entreprises… Découvrez comment la maîtrise de ces règles peut booster votre performance finale." },
      // Master class — en-tête
      { key: "master.eyebrow", label: "Sur-titre", kind: "text", section: "Master class — en-tête", defaultValue: "Replay · 1 heure" },
      { key: "master.title", label: "Titre", kind: "text", section: "Master class — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Nos master class" },
      { key: "master.intro", label: "Introduction", kind: "text", section: "Master class — en-tête", multiline: true, defaultValue: "Accédez à l'expertise de professionnels reconnus du non&nbsp;coté grâce à nos master class vidéo dispensées par Entrepreneur&nbsp;Invest&nbsp;: des formations exclusives pour approfondir vos connaissances et affiner vos stratégies d'investissement, à votre rythme." },
      // Master class 1
      { key: "master.1.image", label: "Vignette", kind: "image", section: "Master class 1", defaultValue: "/images/ai/formation-master-1.avif", defaultAlt: "" },
      { key: "master.1.label", label: "Étiquette", kind: "text", section: "Master class 1", defaultValue: "Module 1" },
      { key: "master.1.title", label: "Titre", kind: "text", section: "Master class 1", defaultValue: "Le B A BA du Non coté" },
      { key: "master.1.desc", label: "Description", kind: "text", section: "Master class 1", multiline: true, defaultValue: "Maîtrisez les fondamentaux du non coté : ce premier module vous guide à travers les définitions essentielles, les typologies d'entreprises et les différentes catégories de fonds pour construire une base solide avant d'aborder les techniques de gestion." },
      // Master class 2
      { key: "master.2.image", label: "Vignette", kind: "image", section: "Master class 2", defaultValue: "/images/ai/formation-master-2.avif", defaultAlt: "" },
      { key: "master.2.label", label: "Étiquette", kind: "text", section: "Master class 2", defaultValue: "Module 2" },
      { key: "master.2.title", label: "Titre", kind: "text", section: "Master class 2", defaultValue: "Les techniques de gestion" },
      { key: "master.2.desc", label: "Description", kind: "text", section: "Master class 2", multiline: true, defaultValue: "Optimisez votre compréhension des mécanismes de gestion du non coté : appels de fonds, distributions, co-investissement et opérations secondaires. Ce module technique vous donne les clés pour analyser en profondeur les stratégies des gérants et leurs impacts sur vos investissements." },
      // Master class 3
      { key: "master.3.image", label: "Vignette", kind: "image", section: "Master class 3", defaultValue: "/images/ai/formation-master-3.avif", defaultAlt: "" },
      { key: "master.3.label", label: "Étiquette", kind: "text", section: "Master class 3", defaultValue: "Module 3" },
      { key: "master.3.title", label: "Titre", kind: "text", section: "Master class 3", defaultValue: "L'analyse d'un track record" },
      { key: "master.3.desc", label: "Description", kind: "text", section: "Master class 3", multiline: true, defaultValue: "Les chiffres ne disent pas toujours ce qu'on croit : découvrez comment une même performance peut se traduire par des indicateurs très différents, et comment un même chiffre peut masquer des réalités contrastées. Ce module vous donne les clés pour analyser un track record avec discernement et poser les questions qui comptent." },
      // Master class 4
      { key: "master.4.image", label: "Vignette", kind: "image", section: "Master class 4", defaultValue: "/images/ai/formation-master-4.avif", defaultAlt: "" },
      { key: "master.4.label", label: "Étiquette", kind: "text", section: "Master class 4", defaultValue: "Module 4" },
      { key: "master.4.title", label: "Titre", kind: "text", section: "Master class 4", defaultValue: "Les points juridiques à vérifier" },
      { key: "master.4.desc", label: "Description", kind: "text", section: "Master class 4", multiline: true, defaultValue: "Fonds, SLP, SCR, club deal : derrière des plaquettes parfois similaires se cachent des réalités juridiques très différentes. Ce module vous donne les clés pour analyser la documentation réglementaire, comprendre les implications de chaque structure et vérifier les points essentiels avant de conseiller vos clients." },
      // Master class 5
      { key: "master.5.image", label: "Vignette", kind: "image", section: "Master class 5", defaultValue: "/images/ai/formation-master-5.avif", defaultAlt: "" },
      { key: "master.5.label", label: "Étiquette", kind: "text", section: "Master class 5", defaultValue: "Module 5" },
      { key: "master.5.title", label: "Titre", kind: "text", section: "Master class 5", defaultValue: "Analyse d'une offre éligible au 150-0 B ter" },
      { key: "master.5.desc", label: "Description", kind: "text", section: "Master class 5", multiline: true, defaultValue: "Report d'imposition, réinvestissement dans l'économie réelle, optimisation fiscale : le 150-0 B ter répond à des règles précises qui impactent directement la structuration des offres. Ce module vous donne les clés pour analyser ces produits spécifiques et conseiller efficacement les dirigeants dans leur stratégie de remploi." },
    ],
  };
