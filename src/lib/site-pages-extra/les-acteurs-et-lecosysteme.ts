import type { SitePageDef } from "../site-pages";

export const page: SitePageDef = {
  key: "les-acteurs-et-lecosysteme",
  label: "Les acteurs et l'écosystème",
  group: "Comprendre le non coté",
  path: "/les-acteurs-et-lecosysteme",
  seo: {
    title: "Acteurs du non coté : fonds, CGP, plateformes, régulateurs",
    description:
      "Investisseurs, intermédiaires et régulateurs : comprendre qui fait quoi dans l'écosystème du non coté et votre place en tant qu'investisseur.",
  },
  zones: [
    // Héro
    { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/wp/2025/11/reunion-copie-1-1024x576.webp", defaultAlt: "Poignée de main autour d'une table de réunion avec des graphiques en hausse" },
    { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Écosystème" },
    { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Les acteurs et l'{écosystème}" },
    { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Investisseurs, intermédiaires et régulateurs." },

    // Introduction
    { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "Le monde du non&nbsp;coté réunit de nombreux acteurs différents, chacun avec son rôle spécifique. Comprendre qui fait quoi vous permet de mieux vous situer et de savoir à qui vous adresser selon vos besoins. Cette page vous présente simplement l'écosystème du non&nbsp;coté et la place que vous y occupez en tant qu'investisseur." },

    // 01. Investisseurs — en-tête
    { key: "investisseurs.eyebrow", label: "Sur-titre (après « 01 — »)", kind: "text", section: "01. Les investisseurs — en-tête", defaultValue: "Section" },
    { key: "investisseurs.title", label: "Titre", kind: "text", section: "01. Les investisseurs — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Les {investisseurs}" },
    { key: "investisseurs.intro", label: "Accroche (en gras)", kind: "text", section: "01. Les investisseurs — en-tête", defaultValue: "Particulier vs investisseur institutionnel." },

    // 01. L'investisseur particulier
    { key: "particulier.title", label: "Titre", kind: "text", section: "01. L'investisseur particulier", defaultValue: "L'investisseur particulier" },
    { key: "particulier.intro", label: "Paragraphe", kind: "text", section: "01. L'investisseur particulier", multiline: true, defaultValue: "C'est une personne physique qui investit son épargne personnelle. Vous êtes au cœur du système. Sans vous, pas de financement pour les entreprises. Mais tous les investisseurs ne sont pas identiques." },
    { key: "particulier.col1.title", label: "Colonne 1 — titre", kind: "text", section: "01. L'investisseur particulier", defaultValue: "Caractéristiques" },
    { key: "particulier.col1.items", label: "Colonne 1 — puces (une ligne = une puce)", kind: "text", section: "01. L'investisseur particulier", multiline: true, defaultValue: "Investit entre quelques milliers et quelques centaines de milliers d'euros\nCherche à diversifier son patrimoine et à obtenir un rendement supérieur aux placements classiques\nParfois motivé par la réduction d'impôt (IR-PME, FCPI)\nPeut investir pour donner du sens à son épargne (innovation, écologie, économie locale)" },
    { key: "particulier.col2.title", label: "Colonne 2 — titre", kind: "text", section: "01. L'investisseur particulier", defaultValue: "Vos avantages" },
    { key: "particulier.col2.items", label: "Colonne 2 — puces (une ligne = une puce)", kind: "text", section: "01. L'investisseur particulier", multiline: true, defaultValue: "Vous choisissez librement vos investissements\nVous pouvez investir dans des projets qui vous tiennent à cœur\nVous bénéficiez de dispositifs fiscaux attractifs (IR-PME 18&nbsp;%, FCPI 25&nbsp;%)\nVous pouvez avoir une relation directe avec les entrepreneurs" },
    { key: "particulier.col3.title", label: "Colonne 3 — titre", kind: "text", section: "01. L'investisseur particulier", defaultValue: "Vos contraintes" },
    { key: "particulier.col3.items", label: "Colonne 3 — puces (une ligne = une puce)", kind: "text", section: "01. L'investisseur particulier", multiline: true, defaultValue: "Protection moindre en cas de problème (vous êtes remboursé en dernier)\nTickets d'entrée parfois élevés (5&nbsp;000&nbsp;€ à 100&nbsp;000&nbsp;€ selon les fonds)\nBesoin de diversifier, donc d'un capital minimum\nMoins d'accès aux meilleures opportunités que les institutionnels" },

    // 01. L'investisseur institutionnel
    { key: "institutionnel.title", label: "Titre", kind: "text", section: "01. L'investisseur institutionnel", defaultValue: "L'investisseur institutionnel" },
    { key: "institutionnel.intro", label: "Paragraphe", kind: "text", section: "01. L'investisseur institutionnel", multiline: true, defaultValue: "Ce sont les «&nbsp;gros&nbsp;» investisseurs&nbsp;: assurances, banques, fonds de pension, SGP, family offices, caisses de retraite." },
    { key: "institutionnel.col1.title", label: "Colonne 1 — titre", kind: "text", section: "01. L'investisseur institutionnel", defaultValue: "Caractéristiques" },
    { key: "institutionnel.col1.items", label: "Colonne 1 — puces (une ligne = une puce)", kind: "text", section: "01. L'investisseur institutionnel", multiline: true, defaultValue: "Investit des montants importants (plusieurs millions d'euros)\nCherche à placer l'épargne de ses clients ou de ses assurés\nInvestit de manière professionnelle avec des équipes dédiées\nAccède aux meilleurs fonds et aux meilleures conditions" },
    { key: "institutionnel.col2.title", label: "Colonne 2 — titre", kind: "text", section: "01. L'investisseur institutionnel", defaultValue: "Leurs avantages" },
    { key: "institutionnel.col2.items", label: "Colonne 2 — puces (une ligne = une puce)", kind: "text", section: "01. L'investisseur institutionnel", multiline: true, defaultValue: "Tickets d'entrée avantageux et frais négociés\nAccès prioritaire aux opportunités\nClauses protectrices (liquidation preference, anti-dilution)\nPoids dans les décisions stratégiques" },
    { key: "institutionnel.callout.title", label: "Encadré — titre", kind: "text", section: "01. L'investisseur institutionnel", defaultValue: "Pourquoi c'est important pour vous&nbsp;?" },
    { key: "institutionnel.callout.body", label: "Encadré — texte", kind: "text", section: "01. L'investisseur institutionnel", multiline: true, defaultValue: "Quand vous investissez dans une entreprise, vous côtoyez souvent des institutionnels. Ils ont des conditions meilleures que les vôtres. En cas de problème ou de revente, ils seront remboursés en priorité. C'est normal, mais il faut le savoir." },

    // 02. Intermédiaires — en-tête
    { key: "intermediaires.eyebrow", label: "Sur-titre (après « 02 — »)", kind: "text", section: "02. Les intermédiaires — en-tête", defaultValue: "Section" },
    { key: "intermediaires.title", label: "Titre", kind: "text", section: "02. Les intermédiaires — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Les {intermédiaires}" },

    // 02. Sociétés de gestion
    { key: "sg.title", label: "Titre", kind: "text", section: "02. Sociétés de gestion", defaultValue: "Les sociétés de gestion" },
    { key: "sg.act1.title", label: "Activité 1 — titre", kind: "text", section: "02. Sociétés de gestion", defaultValue: "Sourcing des opportunités" },
    { key: "sg.act1.items", label: "Activité 1 — puces (une ligne = une puce)", kind: "text", section: "02. Sociétés de gestion", multiline: true, defaultValue: "Elles recherchent activement les meilleures entreprises à financer\nElles reçoivent des centaines de dossiers par an\nElles en sélectionnent 5 à 10&nbsp;% seulement" },
    { key: "sg.act2.title", label: "Activité 2 — titre", kind: "text", section: "02. Sociétés de gestion", defaultValue: "Analyse et sélection (due diligence)" },
    { key: "sg.act2.items", label: "Activité 2 — puces (une ligne = une puce)", kind: "text", section: "02. Sociétés de gestion", multiline: true, defaultValue: "Elles analysent en profondeur chaque projet&nbsp;: équipe, marché, finances, technologie\nElles rencontrent les entrepreneurs plusieurs fois\nElles vérifient tout (contrats, clients, brevets, fiscalité)" },
    { key: "sg.act3.title", label: "Activité 3 — titre", kind: "text", section: "02. Sociétés de gestion", defaultValue: "Gestion des participations" },
    { key: "sg.act3.items", label: "Activité 3 — puces (une ligne = une puce)", kind: "text", section: "02. Sociétés de gestion", multiline: true, defaultValue: "Elles suivent activement les entreprises en portefeuille\nElles siègent souvent au conseil d'administration\nElles apportent leur réseau et leur expertise\nElles aident aux levées de fonds suivantes" },
    { key: "sg.act4.title", label: "Activité 4 — titre", kind: "text", section: "02. Sociétés de gestion", defaultValue: "Optimisation des sorties" },
    { key: "sg.act4.items", label: "Activité 4 — puces (une ligne = une puce)", kind: "text", section: "02. Sociétés de gestion", multiline: true, defaultValue: "Elles identifient les acheteurs potentiels\nElles négocient les meilleures conditions de revente\nElles choisissent le bon moment pour vendre" },
    { key: "sg.p1", label: "Paragraphe 1", kind: "text", section: "02. Sociétés de gestion", multiline: true, defaultValue: "Rien qu'en France, plusieurs centaines (dizaines) de sociétés de gestion se positionnent sur le non&nbsp;coté." },
    { key: "sg.p2", label: "Paragraphe 2", kind: "text", section: "02. Sociétés de gestion", multiline: true, defaultValue: "La plupart développent un savoir-faire spécifique, tant en termes de secteurs d'activités (innovation, santé…), de taille d'entreprises accompagnées (large, mid, small cap, amorçage…) ou de typologie de financement (dettes vs actions)." },

    // 02. Sociétés de gestion — rémunération
    { key: "sg.remun.title", label: "Titre", kind: "text", section: "02. Sociétés de gestion — rémunération", defaultValue: "Leur rémunération" },
    { key: "sg.remun.intro", label: "Introduction", kind: "text", section: "02. Sociétés de gestion — rémunération", defaultValue: "Les sociétés de gestion sont payées de deux façons&nbsp;:" },
    { key: "sg.remun.card1.title", label: "Carte 1 — titre", kind: "text", section: "02. Sociétés de gestion — rémunération", defaultValue: "Frais de gestion annuels" },
    { key: "sg.remun.card1.items", label: "Carte 1 — puces (une ligne = une puce)", kind: "text", section: "02. Sociétés de gestion — rémunération", multiline: true, defaultValue: "2 à 3&nbsp;% de l'actif sous gestion par an\nPrélevés automatiquement sur le fonds\nCouvrent leurs coûts de fonctionnement (équipe, bureaux, analyses)" },
    { key: "sg.remun.card2.title", label: "Carte 2 — titre", kind: "text", section: "02. Sociétés de gestion — rémunération", defaultValue: "Commission de surperformance (carried interest)" },
    { key: "sg.remun.card2.items", label: "Carte 2 — puces (une ligne = une puce)", kind: "text", section: "02. Sociétés de gestion — rémunération", multiline: true, defaultValue: "15 à 20&nbsp;% des gains au-delà d'un certain seuil (généralement 8&nbsp;% de rendement annuel)\nNe s'applique que si le fonds performe\nAligne les intérêts du gérant avec les vôtres" },
    { key: "sg.exemple.label", label: "Encadré — intitulé", kind: "text", section: "02. Sociétés de gestion — rémunération", defaultValue: "Exemple chiffré" },
    { key: "sg.exemple.intro", label: "Encadré — phrase d'intro", kind: "richtext", section: "02. Sociétés de gestion — rémunération", defaultValue: "<p>Vous investissez <strong>10&nbsp;000&nbsp;€</strong> dans un fonds. 10 ans plus tard, vous récupérez <strong>25&nbsp;000&nbsp;€</strong>.</p>" },
    { key: "sg.exemple.items", label: "Encadré — lignes (une ligne = une puce)", kind: "text", section: "02. Sociétés de gestion — rémunération", multiline: true, defaultValue: "Gain brut&nbsp;: 15&nbsp;000&nbsp;€\nSeuil de performance (8&nbsp;% par an sur 10 ans)&nbsp;: environ 11&nbsp;600&nbsp;€\nSurperformance&nbsp;: 25&nbsp;000 – 21&nbsp;600 = 3&nbsp;400&nbsp;€\nCarried interest (20&nbsp;%)&nbsp;: 680&nbsp;€\nFrais de gestion sur 10 ans&nbsp;: environ 2&nbsp;000&nbsp;€ à 3&nbsp;000&nbsp;€" },
    { key: "sg.exemple.total", label: "Encadré — ligne de total (en gras)", kind: "text", section: "02. Sociétés de gestion — rémunération", defaultValue: "Votre gain net&nbsp;: environ 10&nbsp;000&nbsp;€ à 11&nbsp;000&nbsp;€" },

    // 02. Banques privées et CGP
    { key: "cgp.title", label: "Titre", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Les banques privées et conseillers en gestion de patrimoine (CGP)" },
    { key: "cgp.intro", label: "Paragraphe", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Ce sont vos interlocuteurs de proximité pour accéder au non&nbsp;coté." },
    { key: "cgp.role.title", label: "Carte « Leur rôle » — titre", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Leur rôle" },
    { key: "cgp.role.1.label", label: "Rôle 1 — intitulé", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Conseil et orientation" },
    { key: "cgp.role.1.items", label: "Rôle 1 — puces (une ligne = une puce)", kind: "text", section: "02. Banques privées et CGP", multiline: true, help: "Le HTML en ligne est autorisé (ex. lien <a>).", defaultValue: "Ils analysent votre situation patrimoniale globale\nIls évaluent votre <a class='unc-link' href='/evaluer-son-profil'>profil de risque</a>\nIls vous orientent vers les solutions adaptées (fonds, investissement direct)" },
    { key: "cgp.role.2.label", label: "Rôle 2 — intitulé", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Sélection des fonds" },
    { key: "cgp.role.2.items", label: "Rôle 2 — puces (une ligne = une puce)", kind: "text", section: "02. Banques privées et CGP", multiline: true, defaultValue: "Ils ont des partenariats avec plusieurs sociétés de gestion\nIls vous présentent une sélection de fonds correspondant à vos objectifs\nIls négocient parfois des conditions avantageuses (frais réduits)" },
    { key: "cgp.role.3.label", label: "Rôle 3 — intitulé", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Accompagnement administratif" },
    { key: "cgp.role.3.items", label: "Rôle 3 — puces (une ligne = une puce)", kind: "text", section: "02. Banques privées et CGP", multiline: true, defaultValue: "Ils s'occupent de la souscription\nIls suivent vos investissements\nIls vous informent régulièrement" },
    { key: "cgp.role.4.label", label: "Rôle 4 — intitulé", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Suivi fiscal" },
    { key: "cgp.role.4.items", label: "Rôle 4 — puces (une ligne = une puce)", kind: "text", section: "02. Banques privées et CGP", multiline: true, defaultValue: "Ils vous aident à optimiser votre fiscalité\nIls vous fournissent les documents nécessaires pour votre déclaration" },
    { key: "cgp.choisir.title", label: "Carte « Comment les choisir » — titre", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Comment les choisir&nbsp;?" },
    { key: "cgp.choisir.sub1.label", label: "Bloc 1 — intitulé", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Un bon conseiller doit" },
    { key: "cgp.choisir.sub1.items", label: "Bloc 1 — puces (une ligne = une puce)", kind: "text", section: "02. Banques privées et CGP", multiline: true, defaultValue: "Être indépendant (pas lié à une seule société de gestion)\nAvoir une certification professionnelle (CIF, CGPI)\nÊtre transparent sur sa rémunération\nPrendre le temps d'écouter vos besoins\nVous expliquer clairement les risques" },
    { key: "cgp.choisir.sub2.label", label: "Bloc 2 — intitulé", kind: "text", section: "02. Banques privées et CGP", defaultValue: "Leur rémunération" },
    { key: "cgp.choisir.sub2.items", label: "Bloc 2 — puces (une ligne = une puce)", kind: "text", section: "02. Banques privées et CGP", multiline: true, defaultValue: "Rétrocession de commissions des sociétés de gestion (0,5 à 2&nbsp;%)\nOu honoraires directs à votre charge (1 à 2&nbsp;% du montant investi)\nParfois les deux (à vérifier)" },
    { key: "cgp.choisir.conseil", label: "Encadré « Notre conseil »", kind: "richtext", section: "02. Banques privées et CGP", defaultValue: "<p><strong>Notre conseil&nbsp;:</strong> Privilégiez un conseiller indépendant qui vous présente plusieurs options et prend le temps de vous expliquer.</p>" },

    // 02. Plateformes de crowdfunding
    { key: "plateformes.title", label: "Titre", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Les plateformes de crowdfunding" },
    { key: "plateformes.intro", label: "Paragraphe", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Ce sont des sites internet qui mettent directement en relation entrepreneurs et investisseurs particuliers." },
    { key: "plateformes.role.1.label", label: "Rôle 1 — intitulé", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Sourcing et présélection" },
    { key: "plateformes.role.1.items", label: "Rôle 1 — puces (une ligne = une puce)", kind: "text", section: "02. Plateformes de crowdfunding", multiline: true, defaultValue: "Elles reçoivent des centaines de projets\nElles en sélectionnent 5 à 10&nbsp;% après analyse\nElles vérifient la solidité du projet et la fiabilité de l'équipe" },
    { key: "plateformes.role.2.label", label: "Rôle 2 — intitulé", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Présentation des projets" },
    { key: "plateformes.role.2.items", label: "Rôle 2 — puces (une ligne = une puce)", kind: "text", section: "02. Plateformes de crowdfunding", multiline: true, defaultValue: "Elles créent des pages détaillées avec business plan, vidéos, documents financiers\nElles organisent parfois des webinaires avec les entrepreneurs\nElles répondent aux questions des investisseurs" },
    { key: "plateformes.role.3.label", label: "Rôle 3 — intitulé", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Gestion administrative" },
    { key: "plateformes.role.3.items", label: "Rôle 3 — puces (une ligne = une puce)", kind: "text", section: "02. Plateformes de crowdfunding", multiline: true, defaultValue: "Elles s'occupent de toute la partie juridique et contractuelle\nElles collectent les fonds et les reversent à l'entreprise\nElles gèrent le registre des actionnaires" },
    { key: "plateformes.role.4.label", label: "Rôle 4 — intitulé", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Suivi post-investissement" },
    { key: "plateformes.role.4.items", label: "Rôle 4 — puces (une ligne = une puce)", kind: "text", section: "02. Plateformes de crowdfunding", multiline: true, defaultValue: "Elles transmettent les actualités des entreprises\nElles organisent les assemblées générales en ligne\nElles facilitent les éventuelles sorties" },
    { key: "plateformes.commission.title", label: "Carte « Commission » — titre", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Commission de succès" },
    { key: "plateformes.commission.items", label: "Carte « Commission » — puces (une ligne = une puce)", kind: "text", section: "02. Plateformes de crowdfunding", multiline: true, defaultValue: "5 à 10&nbsp;% du montant levé, payé par l'entreprise\nAucun frais direct pour l'investisseur dans la plupart des cas\nParfois frais de gestion annuels minimes (0,5&nbsp;% à 1&nbsp;%)" },
    { key: "plateformes.avantages.title", label: "Carte « Avantages » — titre", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Avantages" },
    { key: "plateformes.avantages.items", label: "Carte « Avantages » — puces (une ligne = une puce)", kind: "text", section: "02. Plateformes de crowdfunding", multiline: true, defaultValue: "Tickets d'entrée faibles (à partir de 100&nbsp;€ à 1&nbsp;000&nbsp;€)\nAccès simple et rapide\nGrande diversité de projets\nTransparence sur les projets" },
    { key: "plateformes.inconvenients.title", label: "Carte « Inconvénients » — titre", kind: "text", section: "02. Plateformes de crowdfunding", defaultValue: "Inconvénients" },
    { key: "plateformes.inconvenients.items", label: "Carte « Inconvénients » — puces (une ligne = une puce)", kind: "text", section: "02. Plateformes de crowdfunding", multiline: true, defaultValue: "Moins de filtrage qu'un fonds professionnel\nVous devez analyser vous-même les projets\nTaux d'échec potentiellement élevé" },

    // 02. Plateformes françaises (liste)
    { key: "plateformes.liste.title", label: "Titre de la liste", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "Les principales plateformes françaises" },
    { key: "plateformes.cat1.type", label: "Catégorie 1 — intitulé", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "Equity crowdfunding (actions)" },
    { key: "plateformes.cat1.1.name", label: "Cat. 1 — plateforme 1 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "WiSEED" },
    { key: "plateformes.cat1.1.desc", label: "Cat. 1 — plateforme 1 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "généraliste, tous secteurs" },
    { key: "plateformes.cat1.2.name", label: "Cat. 1 — plateforme 2 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "Anaxago" },
    { key: "plateformes.cat1.2.desc", label: "Cat. 1 — plateforme 2 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "immobilier et private equity" },
    { key: "plateformes.cat1.3.name", label: "Cat. 1 — plateforme 3 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "Blast Club" },
    { key: "plateformes.cat1.3.desc", label: "Cat. 1 — plateforme 3 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "startups et entreprises innovantes" },
    { key: "plateformes.cat1.4.name", label: "Cat. 1 — plateforme 4 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "Sowefund" },
    { key: "plateformes.cat1.4.desc", label: "Cat. 1 — plateforme 4 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "startups en croissance" },
    { key: "plateformes.cat2.type", label: "Catégorie 2 — intitulé", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "Crowdlending (prêts)" },
    { key: "plateformes.cat2.1.name", label: "Cat. 2 — plateforme 1 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "PretUp" },
    { key: "plateformes.cat2.1.desc", label: "Cat. 2 — plateforme 1 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "prêts aux PME" },
    { key: "plateformes.cat2.2.name", label: "Cat. 2 — plateforme 2 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "Enerfip" },
    { key: "plateformes.cat2.2.desc", label: "Cat. 2 — plateforme 2 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "projets d'énergies renouvelables" },
    { key: "plateformes.cat2.3.name", label: "Cat. 2 — plateforme 3 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "ClubFunding" },
    { key: "plateformes.cat2.3.desc", label: "Cat. 2 — plateforme 3 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "immobilier et financement des PME" },
    { key: "plateformes.cat2.4.name", label: "Cat. 2 — plateforme 4 (nom)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "MiiMOSA" },
    { key: "plateformes.cat2.4.desc", label: "Cat. 2 — plateforme 4 (description)", kind: "text", section: "02. Plateformes françaises (liste)", defaultValue: "agriculture et agroalimentaire" },

    // 03. Entreprises financées — en-tête
    { key: "entreprises.eyebrow", label: "Sur-titre (après « 03 — »)", kind: "text", section: "03. Entreprises financées — en-tête", defaultValue: "Section" },
    { key: "entreprises.title", label: "Titre", kind: "text", section: "03. Entreprises financées — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Les {entreprises et projets} financés" },
    { key: "entreprises.intro", label: "Paragraphe", kind: "text", section: "03. Entreprises financées — en-tête", defaultValue: "C'est pour elles que tout existe. Voici les principaux types de projets accessibles via le non&nbsp;coté." },

    // 03. Startups
    { key: "ent.startups.title", label: "Titre", kind: "text", section: "03. Startups", defaultValue: "Les startups" },
    { key: "ent.startups.subtitle", label: "Sous-titre", kind: "richtext", section: "03. Startups", defaultValue: "<p>Une jeune entreprise innovante qui vise une croissance rapide et importante.</p>" },
    { key: "ent.startups.risk", label: "Profil de risque", kind: "text", section: "03. Startups", defaultValue: "Très élevé" },
    { key: "ent.startups.riskRange", label: "Profil de risque — détail", kind: "text", section: "03. Startups", defaultValue: "50 à 70&nbsp;% d'échec" },
    { key: "ent.startups.yield", label: "Rendement", kind: "text", section: "03. Startups", defaultValue: "×10, ×20, voire plus" },
    { key: "ent.startups.horizon", label: "Horizon", kind: "text", section: "03. Startups", defaultValue: "8 à 15 ans" },
    { key: "ent.startups.caracteristiques", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "03. Startups", multiline: true, defaultValue: "Moins de 10 ans d'existence\nModèle économique innovant (nouveau produit, nouvelle technologie, nouveau service)\nObjectif de croissance forte (×10, ×100)\nSouvent déficitaire les premières années (phase d'investissement)\nBesoin de plusieurs levées de fonds successives" },
    { key: "ent.startups.secteurs", label: "Secteurs typiques (une ligne = une puce)", kind: "text", section: "03. Startups", multiline: true, defaultValue: "Technologies (IA, logiciels, cybersécurité)\nSanté et biotech (nouveaux traitements, medtech)\nGreentech (énergies renouvelables, économie circulaire)\nFintech (services financiers innovants)\nFoodtech, mobilité, éducation…" },
    { key: "ent.startups.ouInvestir", label: "Où investir ? (une ligne = une puce)", kind: "text", section: "03. Startups", multiline: true, defaultValue: "Plateformes de crowdfunding\nRéseaux de business angels\nFCPI spécialisés" },

    // 03. PME
    { key: "ent.pme.title", label: "Titre", kind: "text", section: "03. PME", defaultValue: "Les PME" },
    { key: "ent.pme.subtitle", label: "Sous-titre", kind: "richtext", section: "03. PME", defaultValue: "<p>Une entreprise établie, souvent rentable, qui cherche à financer sa croissance, sa transmission ou son développement.</p>" },
    { key: "ent.pme.risk", label: "Profil de risque", kind: "text", section: "03. PME", defaultValue: "Moyen" },
    { key: "ent.pme.riskRange", label: "Profil de risque — détail", kind: "text", section: "03. PME", defaultValue: "10 à 20&nbsp;% d'échec" },
    { key: "ent.pme.yield", label: "Rendement", kind: "text", section: "03. PME", defaultValue: "×2 à ×5" },
    { key: "ent.pme.horizon", label: "Horizon", kind: "text", section: "03. PME", defaultValue: "5 à 10 ans" },
    { key: "ent.pme.caracteristiques", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "03. PME", multiline: true, defaultValue: "Plus de 10 ans d'existence généralement\nModèle économique éprouvé\nChiffre d'affaires stable et récurrent\nSouvent rentable\nCherche des fonds pour grandir, se moderniser ou se transmettre" },
    { key: "ent.pme.secteurs", label: "Secteurs typiques (une ligne = une puce)", kind: "text", section: "03. PME", multiline: true, defaultValue: "Industrie (machines, composants, agroalimentaire)\nServices B2B (conseil, logistique, maintenance)\nCommerce et distribution\nArtisanat et métiers traditionnels" },
    { key: "ent.pme.ouInvestir", label: "Où investir ? (une ligne = une puce)", kind: "text", section: "03. PME", multiline: true, defaultValue: "Investissement direct (via votre réseau)\nFCPR généralistes\nFPCI\nFonds de transmission" },

    // 03. ETI
    { key: "ent.eti.title", label: "Titre", kind: "text", section: "03. ETI", defaultValue: "Les ETI" },
    { key: "ent.eti.subtitle", label: "Sous-titre", kind: "richtext", section: "03. ETI", defaultValue: "<p>Une entreprise établie, de plus de 250 salariés, souvent rentable, qui cherche à financer sa croissance, sa transmission ou son développement.</p>" },
    { key: "ent.eti.risk", label: "Profil de risque", kind: "text", section: "03. ETI", defaultValue: "Faible à moyen" },
    { key: "ent.eti.riskRange", label: "Profil de risque — détail", kind: "text", section: "03. ETI", defaultValue: "5 à 10&nbsp;% d'échec" },
    { key: "ent.eti.yield", label: "Rendement", kind: "text", section: "03. ETI", defaultValue: "×2 à ×3" },
    { key: "ent.eti.horizon", label: "Horizon", kind: "text", section: "03. ETI", defaultValue: "5 à 10 ans" },
    { key: "ent.eti.caracteristiques", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "03. ETI", multiline: true, defaultValue: "Plus de 10 ans d'existence généralement\nModèle économique éprouvé\nChiffre d'affaires stable et récurrent\nSouvent rentable\nCherche des fonds pour grandir, se moderniser ou se transmettre" },
    { key: "ent.eti.secteurs", label: "Secteurs typiques (une ligne = une puce)", kind: "text", section: "03. ETI", multiline: true, defaultValue: "Industrie (machines, composants, agroalimentaire)\nServices B2B (conseil, logistique, maintenance)\nCommerce et distribution" },
    { key: "ent.eti.ouInvestir", label: "Où investir ? (une ligne = une puce)", kind: "text", section: "03. ETI", multiline: true, defaultValue: "FCPR généralistes\nFPCI\nFonds de transmission\nFPS" },

    // 03. Immobilier et infrastructures
    { key: "ent.immobilier.title", label: "Titre", kind: "text", section: "03. Immobilier et infrastructures", defaultValue: "Les projets immobiliers et infrastructures" },
    { key: "ent.immobilier.subtitle", label: "Sous-titre", kind: "richtext", section: "03. Immobilier et infrastructures", defaultValue: "<p>Financement de projets de construction, rénovation ou développement d'<a class='unc-link' href='/infrastructures'>infrastructures</a>.</p>" },
    { key: "ent.immobilier.risk", label: "Profil de risque", kind: "text", section: "03. Immobilier et infrastructures", defaultValue: "Moyen" },
    { key: "ent.immobilier.riskRange", label: "Profil de risque — détail", kind: "text", section: "03. Immobilier et infrastructures", defaultValue: "10 à 30&nbsp;% d'échec selon les projets" },
    { key: "ent.immobilier.yield", label: "Rendement", kind: "text", section: "03. Immobilier et infrastructures", defaultValue: "4 à 8&nbsp;% par an" },
    { key: "ent.immobilier.horizon", label: "Horizon", kind: "text", section: "03. Immobilier et infrastructures", defaultValue: "3 à 7 ans" },
    { key: "ent.immobilier.caracteristiques", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "03. Immobilier et infrastructures", multiline: true, defaultValue: "Projets concrets et tangibles\nDurée définie à l'avance (3 à 7 ans généralement)\nRevenus potentiels réguliers (loyers, production d'énergie)\nGaranties souvent adossées à des actifs réels" },
    { key: "ent.immobilier.secteurs", label: "Secteurs typiques (une ligne = une puce)", kind: "text", section: "03. Immobilier et infrastructures", multiline: true, defaultValue: "Promotion immobilière (construction de logements, bureaux)\nRénovation énergétique de bâtiments\nRésidences spécialisées (EHPAD, résidences étudiantes)\nÉnergies renouvelables (parcs solaires, éoliennes)\nInfrastructures de transport\nRéseaux numériques (fibre optique, data centers)" },
    { key: "ent.immobilier.ouInvestir", label: "Où investir ? (une ligne = une puce)", kind: "text", section: "03. Immobilier et infrastructures", multiline: true, defaultValue: "Plateformes de crowdfunding immobilier (Anaxago, Fundimmo)\nSCPI non&nbsp;cotées\nFonds d'infrastructures" },

    // 04. Le régulateur — en-tête
    { key: "regulateur.eyebrow", label: "Sur-titre (après « 04 — »)", kind: "text", section: "04. Le régulateur — en-tête", defaultValue: "Section" },
    { key: "regulateur.title", label: "Titre", kind: "text", section: "04. Le régulateur — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Le {régulateur} et la protection des investisseurs" },

    // 04. AMF
    { key: "amf.title", label: "Titre", kind: "text", section: "04. AMF", defaultValue: "L'AMF (Autorité des marchés financiers)" },
    { key: "amf.who.title", label: "Encadré « Qui est l'AMF » — titre", kind: "text", section: "04. AMF", defaultValue: "Qui est l'AMF&nbsp;?" },
    { key: "amf.who.body", label: "Encadré « Qui est l'AMF » — texte", kind: "text", section: "04. AMF", multiline: true, defaultValue: "L'AMF est le gendarme des marchés financiers en France. Elle régule et surveille tous les acteurs du secteur financier." },
    { key: "amf.missions.title", label: "Sous-titre « Ses missions »", kind: "text", section: "04. AMF", defaultValue: "Ses missions principales" },
    { key: "amf.mission1.label", label: "Mission 1 — intitulé", kind: "text", section: "04. AMF", defaultValue: "Agrément et surveillance des sociétés de gestion" },
    { key: "amf.mission1.items", label: "Mission 1 — puces (une ligne = une puce)", kind: "text", section: "04. AMF", multiline: true, defaultValue: "Elle autorise les sociétés de gestion à exercer (agrément AMF obligatoire)\nElle vérifie qu'elles respectent les règles (contrôles réguliers)\nElle peut sanctionner en cas de manquement" },
    { key: "amf.mission2.label", label: "Mission 2 — intitulé", kind: "text", section: "04. AMF", defaultValue: "Protection des épargnants" },
    { key: "amf.mission2.items", label: "Mission 2 — puces (une ligne = une puce)", kind: "text", section: "04. AMF", multiline: true, defaultValue: "Elle veille à ce que les informations données aux investisseurs soient claires et complètes\nElle s'assure que les risques sont bien expliqués\nElle peut interdire la commercialisation de produits dangereux" },
    { key: "amf.mission3.label", label: "Mission 3 — intitulé", kind: "text", section: "04. AMF", defaultValue: "Information et pédagogie" },
    { key: "amf.mission3.items", label: "Mission 3 — puces (une ligne = une puce)", kind: "text", section: "04. AMF", multiline: true, defaultValue: "Elle publie des guides pour les investisseurs\nElle alerte sur les arnaques et les produits suspects\nElle tient une liste noire des sites et sociétés non autorisés" },
    { key: "amf.mission4.label", label: "Mission 4 — intitulé", kind: "text", section: "04. AMF", defaultValue: "Règlement des litiges" },
    { key: "amf.mission4.items", label: "Mission 4 — puces (une ligne = une puce)", kind: "text", section: "04. AMF", multiline: true, defaultValue: "Elle peut être saisie en cas de litige entre investisseur et professionnel\nElle émet des recommandations (non contraignantes)\nElle peut transmettre aux tribunaux si nécessaire" },

    // 04. Autorités européennes
    { key: "eu.title", label: "Titre", kind: "text", section: "04. Autorités européennes", defaultValue: "Les autorités européennes" },
    { key: "eu.intro", label: "Paragraphe", kind: "text", section: "04. Autorités européennes", defaultValue: "Au niveau européen, plusieurs organismes surveillent aussi les marchés." },
    { key: "eu.esma.title", label: "ESMA — titre", kind: "text", section: "04. Autorités européennes", defaultValue: "ESMA" },
    { key: "eu.esma.subtitle", label: "ESMA — sous-titre", kind: "text", section: "04. Autorités européennes", defaultValue: "Autorité européenne des marchés financiers" },
    { key: "eu.esma.items", label: "ESMA — puces (une ligne = une puce)", kind: "text", section: "04. Autorités européennes", multiline: true, defaultValue: "Coordination entre les régulateurs nationaux (AMF, BaFin, etc.)\nHarmonisation des règles européennes\nSurveillance des risques systémiques" },
    { key: "eu.acpr.title", label: "ACPR — titre", kind: "text", section: "04. Autorités européennes", defaultValue: "ACPR" },
    { key: "eu.acpr.subtitle", label: "ACPR — sous-titre", kind: "text", section: "04. Autorités européennes", defaultValue: "Autorité de contrôle prudentiel et de résolution" },
    { key: "eu.acpr.items", label: "ACPR — puces (une ligne = une puce)", kind: "text", section: "04. Autorités européennes", multiline: true, defaultValue: "Surveille les banques et les assurances en France\nCompétente si vous investissez via une assurance-vie" },

    // 04. Vérifier un acteur
    { key: "verifier.title", label: "Titre", kind: "text", section: "04. Vérifier un acteur", defaultValue: "Comment vérifier qu'un acteur est sérieux&nbsp;?" },
    { key: "verifier.intro", label: "Accroche (en gras)", kind: "text", section: "04. Vérifier un acteur", defaultValue: "Avant d'investir, vérifiez toujours&nbsp;:" },
    { key: "verifier.check1.title", label: "Point 1 — question", kind: "text", section: "04. Vérifier un acteur", defaultValue: "La société de gestion ou la plateforme est-elle agréée AMF&nbsp;?" },
    { key: "verifier.check1.items", label: "Point 1 — puces (une ligne = une puce)", kind: "text", section: "04. Vérifier un acteur", multiline: true, help: "Le HTML en ligne est autorisé (ex. lien <a>).", defaultValue: "Consultez le registre officiel sur le site de l'AMF&nbsp;: <a href=\"https://www.amf-france.org\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-unc-orange underline hover:no-underline\">www.amf-france.org</a>\nCherchez le numéro d'agrément dans les documents" },
    { key: "verifier.check2.title", label: "Point 2 — question", kind: "text", section: "04. Vérifier un acteur", defaultValue: "Y a-t-il des alertes ou mises en garde&nbsp;?" },
    { key: "verifier.check2.items", label: "Point 2 — puces (une ligne = une puce)", kind: "text", section: "04. Vérifier un acteur", multiline: true, defaultValue: "Consultez la liste noire de l'AMF\nCherchez le nom de la société dans les communiqués de presse de l'AMF" },
    { key: "verifier.check3.title", label: "Point 3 — question", kind: "text", section: "04. Vérifier un acteur", defaultValue: "Les documents sont-ils conformes&nbsp;?" },
    { key: "verifier.check3.items", label: "Point 3 — puces (une ligne = une puce)", kind: "text", section: "04. Vérifier un acteur", multiline: true, defaultValue: "Présence d'un DICI (Document d'Information Clé)\nMention des risques de manière claire\nCoordonnées complètes de la société" },
    { key: "verifier.warning.label", label: "Encadré d'alerte — intitulé", kind: "text", section: "04. Vérifier un acteur", defaultValue: "En cas de doute" },
    { key: "verifier.warning.body", label: "Encadré d'alerte — texte", kind: "richtext", section: "04. Vérifier un acteur", defaultValue: "<p><strong class=\"text-unc-black\">Si vous avez un doute, n'investissez pas.</strong> Contactez d'abord l'AMF via son service Épargne Info Service&nbsp;: <a href=\"tel:+33153456200\" class=\"text-unc-orange hover:underline font-semibold\">01&nbsp;53&nbsp;45&nbsp;62&nbsp;00</a>.</p>" },

    // 05. En résumé
    { key: "resume.eyebrow", label: "Sur-titre (après « 05 — »)", kind: "text", section: "05. En résumé", defaultValue: "Synthèse" },
    { key: "resume.title", label: "Titre", kind: "text", section: "05. En résumé", help: "Mot entre {accolades} = orange.", defaultValue: "En résumé&nbsp;: {votre place} dans l'écosystème" },
    { key: "resume.left.1.label", label: "Carte gauche — bloc 1 — intitulé", kind: "text", section: "05. En résumé", defaultValue: "Vous êtes l'investisseur" },
    { key: "resume.left.1.items", label: "Carte gauche — bloc 1 — puces (une ligne = une puce)", kind: "text", section: "05. En résumé", multiline: true, defaultValue: "Vous apportez les fonds nécessaires aux entreprises\nVous prenez le risque en échange d'un rendement potentiel\nVous devez connaître votre profil et vos limites" },
    { key: "resume.left.2.label", label: "Carte gauche — bloc 2 — intitulé", kind: "text", section: "05. En résumé", defaultValue: "Les intermédiaires vous aident" },
    { key: "resume.left.2.items", label: "Carte gauche — bloc 2 — puces (une ligne = une puce)", kind: "text", section: "05. En résumé", multiline: true, help: "Le HTML en ligne est autorisé (ex. <strong>).", defaultValue: "<strong>Sociétés de gestion&nbsp;:</strong> elles gèrent des fonds et sélectionnent les entreprises pour vous\n<strong>Conseillers&nbsp;:</strong> ils vous orientent selon votre situation\n<strong>Plateformes&nbsp;:</strong> elles facilitent l'investissement direct" },
    { key: "resume.left.3.label", label: "Carte gauche — bloc 3 — intitulé", kind: "text", section: "05. En résumé", defaultValue: "Les entreprises utilisent votre argent" },
    { key: "resume.left.3.items", label: "Carte gauche — bloc 3 — puces (une ligne = une puce)", kind: "text", section: "05. En résumé", multiline: true, help: "Le HTML en ligne est autorisé (ex. <strong>).", defaultValue: "<strong>Startups&nbsp;:</strong> forte croissance, risque élevé\n<strong>PME&nbsp;:</strong> développement, risque moyen\n<strong>Immobilier / Infra&nbsp;:</strong> projets concrets, risque modéré" },
    { key: "resume.right.1.label", label: "Carte droite — bloc 1 — intitulé", kind: "text", section: "05. En résumé", defaultValue: "Le régulateur vous protège" },
    { key: "resume.right.1.items", label: "Carte droite — bloc 1 — puces (une ligne = une puce)", kind: "text", section: "05. En résumé", multiline: true, help: "Le HTML en ligne est autorisé (ex. <strong>).", defaultValue: "<strong>AMF&nbsp;:</strong> surveille les acteurs et protège les épargnants\nVérifiez toujours l'agrément AMF avant d'investir" },
    { key: "resume.right.2.label", label: "Carte droite — bloc 2 — intitulé", kind: "text", section: "05. En résumé", defaultValue: "Votre checklist avant d'investir" },
    { key: "resume.right.2.items", label: "Carte droite — bloc 2 — puces (une ligne = une puce)", kind: "text", section: "05. En résumé", multiline: true, defaultValue: "L'acteur est-il agréé AMF&nbsp;?\nLes risques sont-ils clairement expliqués&nbsp;?\nAi-je bien compris qui fait quoi&nbsp;?\nMon conseiller est-il transparent sur sa rémunération&nbsp;?\nLes frais sont-ils raisonnables&nbsp;?" },
    { key: "resume.note", label: "Encadré de clôture", kind: "richtext", section: "05. En résumé", defaultValue: "<p><strong class=\"text-unc-orange\">N'oubliez pas&nbsp;:</strong> dans cet écosystème, vous êtes l'acteur le plus important mais aussi le plus vulnérable. Prenez le temps de bien comprendre qui fait quoi et n'hésitez jamais à poser des questions.</p>" },
  ],
};
