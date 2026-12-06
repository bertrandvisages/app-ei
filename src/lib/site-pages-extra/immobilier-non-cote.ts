import type { SitePageDef } from "../site-pages";

export const page: SitePageDef = {
  key: "immobilier-non-cote",
  label: "Immobilier non coté",
  group: "Types d'investissements",
  path: "/immobilier-non-cote",
  seo: {
    title: "Immobilier non coté : SCPI, club deals, FPCI, OPCI",
    description:
      "Les véhicules de l'immobilier non coté : SCPI, club deals, FPCI, FCPR, OPCI, crowdfunding. Stratégies, risques et fiscalité comparés.",
  },
  zones: [
    // Héro
    { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/home-concept-3-paris-skyline.avif", defaultAlt: "Toits de Paris au coucher du soleil avec la skyline de La Défense" },
    { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Immobilier" },
    { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "Immobilier {non&nbsp;coté}" },
    { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Classes d'actifs, stratégies d'investissement et véhicules." },
    // Introduction
    { key: "intro.lead", label: "Accroche", kind: "text", section: "Introduction", multiline: true, defaultValue: "L'immobilier non&nbsp;coté regroupe un ensemble de stratégies d'investissement reposant sur des actifs physiques détenus hors marchés financiers." },
    { key: "intro.paragraph", label: "Paragraphe", kind: "text", section: "Introduction", multiline: true, defaultValue: "La performance d'un investissement immobilier non&nbsp;coté dépend avant tout de trois paramètres structurants&nbsp;:" },
    { key: "intro.points", label: "Trois paramètres (une ligne = une puce)", kind: "text", section: "Introduction", multiline: true, defaultValue: "<strong>la classe d'actifs immobiliers</strong> sous-jacente,\n<strong>la stratégie de gestion</strong> mise en œuvre,\n<strong>le véhicule d'investissement</strong> utilisé." },
    { key: "intro.note", label: "Note (italique)", kind: "text", section: "Introduction", multiline: true, defaultValue: "Les analyses de place (EY, ASPIM) montrent que la majorité de la création de valeur provient de l'allocation par type d'actifs et par style d'investissement, bien avant le choix du véhicule juridique." },
    // Classes d'actifs — en-tête
    { key: "classes.eyebrow", label: "Sur-titre", kind: "text", section: "Classes d'actifs — en-tête", help: "Précédé de « 01 — » (fixe).", defaultValue: "Classes d'actifs" },
    { key: "classes.title", label: "Titre", kind: "text", section: "Classes d'actifs — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Les principales {classes d'actifs} de l'immobilier non&nbsp;coté" },
    // Classe 1
    { key: "classe.1.title", label: "Nom", kind: "text", section: "Classe 1 : Bureaux", defaultValue: "Bureaux" },
    { key: "classe.1.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Classe 1 : Bureaux", multiline: true, defaultValue: "Actifs tertiaires loués à des entreprises.\nSensibles au cycle économique et aux évolutions des usages.\nSélectivité accrue&nbsp;: localisation, qualité environnementale, flexibilité." },
    { key: "classe.1.profil", label: "Profil", kind: "text", section: "Classe 1 : Bureaux", multiline: true, defaultValue: "Rendement intermédiaire, risque locatif dépendant de la qualité intrinsèque." },
    // Classe 2
    { key: "classe.2.title", label: "Nom", kind: "text", section: "Classe 2 : Résidentiel", defaultValue: "Résidentiel" },
    { key: "classe.2.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Classe 2 : Résidentiel", multiline: true, defaultValue: "Logement classique ou intermédiaire.\nDemande structurellement soutenue.\nRendements plus faibles mais flux prévisibles." },
    { key: "classe.2.profil", label: "Profil", kind: "text", section: "Classe 2 : Résidentiel", multiline: true, defaultValue: "Défensif, patrimonial, faible volatilité." },
    // Classe 3
    { key: "classe.3.title", label: "Nom", kind: "text", section: "Classe 3 : Commerces", defaultValue: "Commerces" },
    { key: "classe.3.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Classe 3 : Commerces", multiline: true, defaultValue: "Commerces de proximité, retail parks, centres commerciaux.\nSegment très hétérogène.\nForte dépendance à l'emplacement et au format." },
    { key: "classe.3.profil", label: "Profil", kind: "text", section: "Classe 3 : Commerces", multiline: true, defaultValue: "Rendement potentiellement élevé, risque structurel différencié." },
    // Classe 4
    { key: "classe.4.title", label: "Nom", kind: "text", section: "Classe 4 : Logistique et locaux d'activité", defaultValue: "Logistique et locaux d'activité" },
    { key: "classe.4.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Classe 4 : Logistique et locaux d'activité", multiline: true, defaultValue: "Entrepôts, plateformes logistiques, locaux industriels.\nPortés par l'e-commerce et la réorganisation des flux.\nBaux souvent longs." },
    { key: "classe.4.profil", label: "Profil", kind: "text", section: "Classe 4 : Logistique et locaux d'activité", multiline: true, defaultValue: "Forte visibilité des cash-flows, risque modéré." },
    // Classe 5
    { key: "classe.5.title", label: "Nom", kind: "text", section: "Classe 5 : Hôtellerie", defaultValue: "Hôtellerie" },
    { key: "classe.5.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Classe 5 : Hôtellerie", multiline: true, defaultValue: "Hôtels, résidences de tourisme.\nDépendance à l'activité touristique et à l'exploitation.\nCyclicité élevée." },
    { key: "classe.5.profil", label: "Profil", kind: "text", section: "Classe 5 : Hôtellerie", multiline: true, defaultValue: "Rendement élevé possible, volatilité marquée." },
    // Classe 6
    { key: "classe.6.title", label: "Nom", kind: "text", section: "Classe 6 : Résidences gérées", defaultValue: "Résidences gérées (étudiantes, seniors, santé)" },
    { key: "classe.6.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Classe 6 : Résidences gérées", multiline: true, defaultValue: "Actifs spécialisés exploités par des opérateurs.\nDemande structurelle.\nRisque concentré sur l'exploitant." },
    { key: "classe.6.profil", label: "Profil", kind: "text", section: "Classe 6 : Résidences gérées", multiline: true, defaultValue: "Revenus lisibles, dépendance à la solidité de l'opérateur." },
    // Stratégies — en-tête
    { key: "strategies.eyebrow", label: "Sur-titre", kind: "text", section: "Stratégies — en-tête", help: "Précédé de « 02 — » (fixe).", defaultValue: "Stratégies" },
    { key: "strategies.title", label: "Titre", kind: "text", section: "Stratégies — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Les {stratégies} d'investissement immobilier" },
    // Stratégie 1
    { key: "strat.1.name", label: "Nom", kind: "text", section: "Stratégie 1 : Core", defaultValue: "Core" },
    { key: "strat.1.risk", label: "Niveau de risque", kind: "text", section: "Stratégie 1 : Core", help: "Sert aussi à colorer le badge.", defaultValue: "Faible" },
    { key: "strat.1.objectif", label: "Objectif", kind: "text", section: "Stratégie 1 : Core", defaultValue: "Préservation du capital et revenus stables" },
    { key: "strat.1.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Stratégie 1 : Core", multiline: true, defaultValue: "Actifs prime, déjà loués.\nLocalisation centrale.\nFaible levier financier." },
    { key: "strat.1.summary", label: "Synthèse", kind: "text", section: "Stratégie 1 : Core", multiline: true, defaultValue: "Risque faible, rendement modéré. Typiquement utilisé dans les SCPI patrimoniales." },
    // Stratégie 2
    { key: "strat.2.name", label: "Nom", kind: "text", section: "Stratégie 2 : Core+", defaultValue: "Core+" },
    { key: "strat.2.risk", label: "Niveau de risque", kind: "text", section: "Stratégie 2 : Core+", help: "Sert aussi à colorer le badge.", defaultValue: "Modéré" },
    { key: "strat.2.objectif", label: "Objectif", kind: "text", section: "Stratégie 2 : Core+", defaultValue: "Rendement légèrement supérieur avec risque maîtrisé" },
    { key: "strat.2.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Stratégie 2 : Core+", multiline: true, defaultValue: "Actifs de bonne qualité mais situés en zones secondaires, ou présentant un léger risque locatif, ou nécessitant des optimisations limitées (travaux, ESG).\nLevier financier modéré." },
    { key: "strat.2.summary", label: "Synthèse", kind: "text", section: "Stratégie 2 : Core+", multiline: true, defaultValue: "Compromis rendement / risque. Très répandu dans les SCPI récentes, OPCI et SCI." },
    // Stratégie 3
    { key: "strat.3.name", label: "Nom", kind: "text", section: "Stratégie 3 : Value Add", defaultValue: "Value Add" },
    { key: "strat.3.risk", label: "Niveau de risque", kind: "text", section: "Stratégie 3 : Value Add", help: "Sert aussi à colorer le badge.", defaultValue: "Intermédiaire à élevé" },
    { key: "strat.3.objectif", label: "Objectif", kind: "text", section: "Stratégie 3 : Value Add", defaultValue: "Création de valeur active" },
    { key: "strat.3.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Stratégie 3 : Value Add", multiline: true, defaultValue: "Actifs nécessitant restructuration, repositionnement, amélioration locative ou énergétique.\nLevier plus significatif." },
    { key: "strat.3.summary", label: "Synthèse", kind: "text", section: "Stratégie 3 : Value Add", multiline: true, defaultValue: "Risque intermédiaire à élevé. Fréquent dans les club deals multi-actifs et fonds professionnels, FPCI, FPS." },
    // Stratégie 4
    { key: "strat.4.name", label: "Nom", kind: "text", section: "Stratégie 4 : Opportunistic", defaultValue: "Opportunistic" },
    { key: "strat.4.risk", label: "Niveau de risque", kind: "text", section: "Stratégie 4 : Opportunistic", help: "Sert aussi à colorer le badge.", defaultValue: "Élevé" },
    { key: "strat.4.objectif", label: "Objectif", kind: "text", section: "Stratégie 4 : Opportunistic", defaultValue: "Maximisation de la performance" },
    { key: "strat.4.items", label: "Caractéristiques (une ligne = une puce)", kind: "text", section: "Stratégie 4 : Opportunistic", multiline: true, defaultValue: "Actifs en difficulté ou très transformants.\nForte dépendance au timing et au cycle.\nLevier financier élevé." },
    { key: "strat.4.summary", label: "Synthèse", kind: "text", section: "Stratégie 4 : Opportunistic", multiline: true, defaultValue: "Risque élevé. Réservé aux investisseurs avertis. Fréquent dans les fonds professionnels." },
    // Clé de lecture (stratégies)
    { key: "cle1.label", label: "Intitulé", kind: "text", section: "Clé de lecture (stratégies)", defaultValue: "Clé de lecture essentielle" },
    { key: "cle1.text", label: "Texte", kind: "richtext", section: "Clé de lecture (stratégies)", help: "La phrase en gras orange est conservée.", defaultValue: "<p>Le couple <strong class=\"text-unc-orange\">classe d'actifs × stratégie</strong> est plus déterminant que le véhicule lui-même.</p>" },
    // Véhicules — en-tête
    { key: "vehicules.eyebrow", label: "Sur-titre", kind: "text", section: "Véhicules — en-tête", help: "Précédé de « 03 — » (fixe).", defaultValue: "Véhicules" },
    { key: "vehicules.title", label: "Titre", kind: "text", section: "Véhicules — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Les {véhicules d'investissement} en immobilier non&nbsp;coté" },
    { key: "vehicules.intro.lead", label: "Accroche", kind: "text", section: "Véhicules — en-tête", multiline: true, defaultValue: "Fonctionnement, positionnement… et risques associés." },
    { key: "vehicules.intro.paragraph", label: "Paragraphe", kind: "text", section: "Véhicules — en-tête", multiline: true, defaultValue: "En immobilier non&nbsp;coté, le rendement potentiel est indissociable du risque pris. Chaque véhicule présente une combinaison spécifique de risques liés&nbsp;:" },
    { key: "vehicules.intro.points", label: "Combinaison de risques (une ligne = une puce)", kind: "text", section: "Véhicules — en-tête", multiline: true, defaultValue: "à la nature des actifs détenus,\nau degré de mutualisation,\nà la liquidité,\nà la structure juridique et financière." },
    { key: "vehicules.intro.note", label: "Conclusion", kind: "text", section: "Véhicules — en-tête", multiline: true, defaultValue: "Comprendre ces risques est essentiel pour positionner chaque véhicule dans une allocation cohérente." },
    // Véhicule 1 : SCPI
    { key: "veh.1.sigle", label: "Sigle", kind: "text", section: "Véhicule 1 : SCPI", defaultValue: "SCPI" },
    { key: "veh.1.name", label: "Nom", kind: "text", section: "Véhicule 1 : SCPI", defaultValue: "Sociétés Civiles de Placement Immobilier" },
    { key: "veh.1.intro", label: "Introduction", kind: "richtext", section: "Véhicule 1 : SCPI", defaultValue: "<p>Les SCPI permettent d'investir dans un portefeuille diversifié d'actifs immobiliers (bureaux, logistique, commerces, santé, résidentiel) géré par une société de gestion agréée.</p>" },
    { key: "veh.1.positionnement", label: "Positionnement (une ligne = une puce)", kind: "text", section: "Véhicule 1 : SCPI", multiline: true, defaultValue: "Mutualisation élevée (actifs, locataires, zones géographiques).\nOrientation majoritairement core ou core+, parfois value add.\nRevenus potentiels issus des loyers distribués." },
    { key: "veh.1.risques", label: "Principaux risques (une ligne = une puce)", kind: "text", section: "Véhicule 1 : SCPI", multiline: true, defaultValue: "<strong>Risque de marché immobilier&nbsp;:</strong> baisse de la valeur des actifs en cas de retournement de cycle ou de hausse des taux.\n<strong>Risque de liquidité&nbsp;:</strong> revente des parts dépendante de l'existence d'un marché secondaire.\n<strong>Risque locatif&nbsp;:</strong> vacance, défaut de locataire, renégociation des loyers.\n<strong>Risque de gestion&nbsp;:</strong> qualité de l'allocation, arbitrages, pilotage ESG.\n<strong>Risque fiscal&nbsp;:</strong> imposition des revenus fonciers pouvant peser sur la performance nette." },
    { key: "veh.1.fiscalite", label: "Fiscalité (une ligne = une puce)", kind: "text", section: "Véhicule 1 : SCPI", multiline: true, defaultValue: "<strong>En détention directe&nbsp;:</strong> revenus imposés comme revenus fonciers. Imposition au barème de l'IR + prélèvements sociaux. Fiscalité potentiellement pénalisante pour les TMI élevées.\n<strong>En <a class='unc-link' href='/fiscalite-par-support'>assurance-vie</a> ou contrat de capitalisation (via SCPI éligibles)&nbsp;:</strong> fiscalité de l'enveloppe. Différé d'imposition tant qu'il n'y a pas de rachat. Outil efficace d'optimisation patrimoniale." },
    { key: "veh.1.risqueGlobal", label: "Risque global", kind: "text", section: "Véhicule 1 : SCPI", help: "Sert aussi à colorer le badge.", defaultValue: "Faible à modéré" },
    { key: "veh.1.avantageFiscal", label: "Avantage fiscal clé", kind: "richtext", section: "Véhicule 1 : SCPI", defaultValue: "<p>Possibilité d'adossement à une enveloppe assurantielle pour lisser la fiscalité dans le temps.</p>" },
    // Véhicule 2 : Club deals mono-actif
    { key: "veh.2.sigle", label: "Sigle", kind: "text", section: "Véhicule 2 : Club deals mono-actif", defaultValue: "CLUB DEAL" },
    { key: "veh.2.name", label: "Nom", kind: "text", section: "Véhicule 2 : Club deals mono-actif", defaultValue: "Club deals mono-actif" },
    { key: "veh.2.intro", label: "Introduction", kind: "richtext", section: "Véhicule 2 : Club deals mono-actif", defaultValue: "<p>Les <strong>club deals</strong> reposent sur un nombre restreint d'investisseurs réunis autour d'une stratégie définie, via une structure fermée. Il s'agit souvent de structure ad-hoc sous forme de SAS ou autre FIA créé pour la structuration.</p>" },
    { key: "veh.2.positionnement", label: "Positionnement (une ligne = une puce)", kind: "text", section: "Véhicule 2 : Club deals mono-actif", multiline: true, defaultValue: "Investissement dans un <strong>actif unique.</strong>\nTransparence maximale sur le sous-jacent.\nStratégies souvent <strong>value add</strong> ou <strong>opportunistic</strong>." },
    { key: "veh.2.risques", label: "Principaux risques (une ligne = une puce)", kind: "text", section: "Véhicule 2 : Club deals mono-actif", multiline: true, defaultValue: "<strong>Risque de concentration extrême&nbsp;:</strong> un seul actif, un nombre limité de locataires.\n<strong>Risque opérationnel&nbsp;:</strong> travaux, délais, surcoûts, aléas techniques.\n<strong>Risque de sortie&nbsp;:</strong> dépendance au timing de marché et aux conditions de cession.\n<strong>Risque de liquidité totale&nbsp;:</strong> impossibilité de sortir avant la fin du projet.\n<strong>Risque sponsor&nbsp;:</strong> dépendance à l'expertise et à l'exécution du porteur de projet." },
    { key: "veh.2.fiscalite", label: "Fiscalité (une ligne = une puce)", kind: "text", section: "Véhicule 2 : Club deals mono-actif", multiline: true, defaultValue: "<strong>Dépend entièrement du montage juridique</strong> (SCI, SAS, holding).\nRevenus généralement imposés comme revenus fonciers (SCI) ou dividendes / plus-values (SAS).\nFiscalité souvent <strong>peu optimisée</strong>, sauf structuration sur mesure." },
    { key: "veh.2.risqueGlobal", label: "Risque global", kind: "text", section: "Véhicule 2 : Club deals mono-actif", help: "Sert aussi à colorer le badge.", defaultValue: "Élevé" },
    { key: "veh.2.avantageFiscal", label: "Avantage fiscal clé", kind: "richtext", section: "Véhicule 2 : Club deals mono-actif", defaultValue: "<p>Potentiel de structuration spécifique pour investisseurs avertis (holding, IS, démembrement).</p>" },
    // Véhicule 3 : Club deals multi-actifs (pas d'introduction sur le site)
    { key: "veh.3.sigle", label: "Sigle", kind: "text", section: "Véhicule 3 : Club deals multi-actifs", defaultValue: "CLUB DEAL" },
    { key: "veh.3.name", label: "Nom", kind: "text", section: "Véhicule 3 : Club deals multi-actifs", defaultValue: "Club deals multi-actifs" },
    { key: "veh.3.positionnement", label: "Positionnement (une ligne = une puce)", kind: "text", section: "Véhicule 3 : Club deals multi-actifs", multiline: true, defaultValue: "Portefeuille de plusieurs actifs au sein d'une même structure.\nMutualisation partielle.\nStratégies <strong>core+</strong> à <strong>value add</strong>." },
    { key: "veh.3.risques", label: "Principaux risques (une ligne = une puce)", kind: "text", section: "Véhicule 3 : Club deals multi-actifs", multiline: true, defaultValue: "<strong>Risque de concentration résiduel&nbsp;:</strong> diversification limitée par rapport à un fonds ouvert.\n<strong>Risque de gestion active&nbsp;:</strong> performance dépendante des arbitrages.\n<strong>Risque de liquidité&nbsp;:</strong> sortie uniquement à l'échéance.\n<strong>Risque de levier&nbsp;:</strong> endettement parfois significatif." },
    { key: "veh.3.fiscalite", label: "Fiscalité (une ligne = une puce)", kind: "text", section: "Véhicule 3 : Club deals multi-actifs", multiline: true, defaultValue: "Similaire au mono-actif, dépendante de la structure.\nPeut offrir <strong>une meilleure visibilité sur la plus-value finale</strong>.\nMoins fiscalement standardisé qu'une SCPI." },
    { key: "veh.3.risqueGlobal", label: "Risque global", kind: "text", section: "Véhicule 3 : Club deals multi-actifs", help: "Sert aussi à colorer le badge.", defaultValue: "Modéré" },
    { key: "veh.3.avantageFiscal", label: "Avantage fiscal clé", kind: "richtext", section: "Véhicule 3 : Club deals multi-actifs", defaultValue: "<p>Arbitrage possible entre revenus et plus-value selon la structuration.</p>" },
    // Véhicule 4 : FPCI
    { key: "veh.4.sigle", label: "Sigle", kind: "text", section: "Véhicule 4 : FPCI", defaultValue: "FPCI" },
    { key: "veh.4.name", label: "Nom", kind: "text", section: "Véhicule 4 : FPCI", defaultValue: "Fonds Professionnels de Capital Investissement" },
    { key: "veh.4.intro", label: "Introduction", kind: "richtext", section: "Véhicule 4 : FPCI", defaultValue: "<p>Les FPCI sont des fonds fermés de private equity immobilier, destinés aux investisseurs avertis.</p>" },
    { key: "veh.4.positionnement", label: "Positionnement (une ligne = une puce)", kind: "text", section: "Véhicule 4 : FPCI", multiline: true, defaultValue: "Investissements indirects ou directs dans des sociétés ou projets immobiliers.\nStratégies <strong>value add</strong> ou <strong>opportunistic</strong>.\nForte logique de création de valeur à la sortie." },
    { key: "veh.4.risques", label: "Principaux risques (une ligne = une puce)", kind: "text", section: "Véhicule 4 : FPCI", multiline: true, defaultValue: "<strong>Risque de perte en capital élevé.</strong>\n<strong>Risque de levier financier&nbsp;:</strong> amplification des pertes en cas de scénario défavorable.\n<strong>Risque de durée&nbsp;:</strong> capital immobilisé sur une longue période.\n<strong>Risque de marché et de cycle&nbsp;:</strong> dépendance au timing de sortie.\n<strong>Risque de valorisation&nbsp;:</strong> actifs peu liquides, valorisations internes." },
    { key: "veh.4.fiscalite", label: "Fiscalité (une ligne = une puce)", kind: "text", section: "Véhicule 4 : FPCI", multiline: true, defaultValue: "<strong>Régime des fonds de <a class='unc-link' href='/capital-investissement'>capital-investissement</a>.</strong>\nPlus-values généralement imposées comme <strong>revenus mobiliers</strong>.\nPossibilité d'exonération partielle d'IR (hors prélèvements sociaux) sous conditions de durée de détention.\nFiscalité attractive pour les investisseurs fortement imposés." },
    { key: "veh.4.risqueGlobal", label: "Risque global", kind: "text", section: "Véhicule 4 : FPCI", help: "Sert aussi à colorer le badge.", defaultValue: "Élevé" },
    { key: "veh.4.avantageFiscal", label: "Avantage fiscal clé", kind: "richtext", section: "Véhicule 4 : FPCI", defaultValue: "<p>Traitement favorable des plus-values à long terme, comparé aux revenus fonciers.</p>" },
    // Véhicule 5 : FCPR
    { key: "veh.5.sigle", label: "Sigle", kind: "text", section: "Véhicule 5 : FCPR", defaultValue: "FCPR" },
    { key: "veh.5.name", label: "Nom", kind: "text", section: "Véhicule 5 : FCPR", defaultValue: "Fonds Communs de Placement à Risque" },
    { key: "veh.5.intro", label: "Introduction", kind: "richtext", section: "Véhicule 5 : FCPR", defaultValue: "<p>Les <strong>FCPR</strong> offrent une exposition indirecte à l'immobilier via des participations dans des sociétés non&nbsp;cotées.</p>" },
    { key: "veh.5.positionnement", label: "Positionnement (une ligne = une puce)", kind: "text", section: "Véhicule 5 : FCPR", multiline: true, defaultValue: "Logique entrepreneuriale plus que patrimoniale.\nExposition parfois marginalement immobilière." },
    { key: "veh.5.risques", label: "Principaux risques (une ligne = une puce)", kind: "text", section: "Véhicule 5 : FCPR", multiline: true, defaultValue: "<strong>Risque entrepreneurial&nbsp;:</strong> défaillance des sociétés détenues.\n<strong>Risque de volatilité élevée.</strong>\n<strong>Risque de liquidité&nbsp;:</strong> capital bloqué pendant la durée du fonds.\n<strong>Risque de non-réalisation du scénario de sortie.</strong>" },
    { key: "veh.5.fiscalite", label: "Fiscalité (une ligne = une puce)", kind: "text", section: "Véhicule 5 : FCPR", multiline: true, defaultValue: "Régime fiscal du capital-risque.\nExonération d'IR sur les plus-values (hors prélèvements sociaux), sous conditions.\nFiscalité différée jusqu'à la liquidation du fonds." },
    { key: "veh.5.risqueGlobal", label: "Risque global", kind: "text", section: "Véhicule 5 : FCPR", help: "Sert aussi à colorer le badge.", defaultValue: "Élevé à très élevé" },
    { key: "veh.5.avantageFiscal", label: "Avantage fiscal clé", kind: "richtext", section: "Véhicule 5 : FCPR", defaultValue: "<p>Fiscalité orientée plus-value plutôt que revenu courant.</p>" },
    // Véhicule 6 : OPCI
    { key: "veh.6.sigle", label: "Sigle", kind: "text", section: "Véhicule 6 : OPCI", defaultValue: "OPCI" },
    { key: "veh.6.name", label: "Nom", kind: "text", section: "Véhicule 6 : OPCI", defaultValue: "Organismes de Placement Collectif Immobilier" },
    { key: "veh.6.intro", label: "Introduction", kind: "richtext", section: "Véhicule 6 : OPCI", defaultValue: "<p>Les <strong>OPCI</strong> combinent immobilier physique et actifs financiers.</p>" },
    { key: "veh.6.positionnement", label: "Positionnement (une ligne = une puce)", kind: "text", section: "Véhicule 6 : OPCI", multiline: true, defaultValue: "≥&nbsp;60&nbsp;% immobilier, ≤&nbsp;40&nbsp;% actifs financiers.\nIntégrables facilement dans des enveloppes type assurance-vie." },
    { key: "veh.6.risques", label: "Principaux risques (une ligne = une puce)", kind: "text", section: "Véhicule 6 : OPCI", multiline: true, defaultValue: "<strong>Risque immobilier&nbsp;:</strong> identique aux SCPI sur la poche immobilière.\n<strong>Risque de marché financier&nbsp;:</strong> volatilité liée aux actions et obligations détenues.\n<strong>Risque de corrélation&nbsp;:</strong> performance dépendante de deux marchés simultanément.\n<strong>Risque de dilution du rendement immobilier.</strong>" },
    { key: "veh.6.fiscalite", label: "Fiscalité (une ligne = une puce)", kind: "text", section: "Véhicule 6 : OPCI", multiline: true, defaultValue: "<strong>En assurance-vie&nbsp;:</strong> fiscalité de l'enveloppe (atout majeur).\nHors enveloppe&nbsp;: fiscalité mixte (revenus fonciers + financiers).\nMoins lisible fiscalement que la SCPI en direct." },
    { key: "veh.6.risqueGlobal", label: "Risque global", kind: "text", section: "Véhicule 6 : OPCI", help: "Sert aussi à colorer le badge.", defaultValue: "Modéré" },
    { key: "veh.6.avantageFiscal", label: "Avantage fiscal clé", kind: "richtext", section: "Véhicule 6 : OPCI", defaultValue: "<p>Très bonne compatibilité avec l'assurance-vie pour une exposition immobilière liquide.</p>" },
    // Véhicule 7 : Crowdfunding immobilier
    { key: "veh.7.sigle", label: "Sigle", kind: "text", section: "Véhicule 7 : Crowdfunding immobilier", defaultValue: "CROWD" },
    { key: "veh.7.name", label: "Nom", kind: "text", section: "Véhicule 7 : Crowdfunding immobilier", defaultValue: "Crowdfunding immobilier" },
    { key: "veh.7.intro", label: "Introduction", kind: "richtext", section: "Véhicule 7 : Crowdfunding immobilier", defaultValue: "<p>Le <strong>crowdfunding</strong> immobilier permet de financer des projets spécifiques via des plateformes en ligne, sous forme de prêt ou de capital.</p>" },
    { key: "veh.7.positionnement", label: "Positionnement (une ligne = une puce)", kind: "text", section: "Véhicule 7 : Crowdfunding immobilier", multiline: true, defaultValue: "Ticket d'entrée faible.\nHorizon court à moyen terme.\nRendement potentiel élevé." },
    { key: "veh.7.risques", label: "Principaux risques (une ligne = une puce)", kind: "text", section: "Véhicule 7 : Crowdfunding immobilier", multiline: true, defaultValue: "<strong>Risque de défaut du promoteur.</strong>\n<strong>Risque de projet&nbsp;:</strong> retard, surcoûts, non-commercialisation.\n<strong>Risque de liquidité totale</strong> pendant la durée de l'opération.\n<strong>Absence de mutualisation</strong> (projet unique).\n<strong>Risque plateforme</strong> (opérationnel et juridique)." },
    { key: "veh.7.fiscalite", label: "Fiscalité (une ligne = une puce)", kind: "text", section: "Véhicule 7 : Crowdfunding immobilier", multiline: true, defaultValue: "Revenus le plus souvent assimilés à des <strong>intérêts</strong>.\nImposition au <strong>PFU (flat tax).</strong>\nFiscalité simple mais immédiate." },
    { key: "veh.7.risqueGlobal", label: "Risque global", kind: "text", section: "Véhicule 7 : Crowdfunding immobilier", help: "Sert aussi à colorer le badge.", defaultValue: "Très élevé" },
    { key: "veh.7.avantageFiscal", label: "Avantage fiscal clé", kind: "richtext", section: "Véhicule 7 : Crowdfunding immobilier", defaultValue: "<p>Lisibilité et simplicité fiscale, adaptée à des stratégies.</p>" },
    // Tableau comparatif — en-tête (le corps du tableau reste codé en dur)
    { key: "tableau.eyebrow", label: "Sur-titre", kind: "text", section: "Tableau comparatif — en-tête", help: "Précédé de « 04 — » (fixe).", defaultValue: "Synthèse" },
    { key: "tableau.title", label: "Titre", kind: "text", section: "Tableau comparatif — en-tête", help: "Mot entre {accolades} = orange.", defaultValue: "Tableau {comparatif}" },
    // Clé de lecture (synthèse)
    { key: "cle2.label", label: "Intitulé", kind: "text", section: "Clé de lecture (synthèse)", defaultValue: "Clé de lecture finale" },
    { key: "cle2.strong", label: "Texte en gras", kind: "richtext", section: "Clé de lecture (synthèse)", defaultValue: "<p><strong>En immobilier non&nbsp;coté, le couple rendement / risque doit toujours être analysé «&nbsp;net de fiscalité&nbsp;». Plus le véhicule est concentré et illiquide, plus la maîtrise du risque repose sur la sélection du gestionnaire et la qualité du projet.</strong></p>" },
    { key: "cle2.text", label: "Paragraphe", kind: "text", section: "Clé de lecture (synthèse)", multiline: true, defaultValue: "Les véhicules générant des revenus réguliers sont souvent fiscalement plus lourds que ceux orientés plus-value, ce qui explique l'intérêt croissant pour les fonds fermés (FPCI, club deals) chez les investisseurs fortement imposés." },
    // FAQ
    { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
    { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
    { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Quelle est la différence entre une SCPI et un OPCI&nbsp;?" },
    { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p>La SCPI investit principalement dans l'immobilier physique (bureaux, commerces, santé) et verse des revenus locatifs réguliers. L'OPCI est un produit hybride qui combine au minimum 60&nbsp;% d'immobilier et jusqu'à 40&nbsp;% d'actifs financiers. Résultat&nbsp;: l'OPCI offre une meilleure liquidité mais des rendements moins stables, car il est aussi sensible aux marchés financiers.</p>" },
    { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Combien de temps faut-il pour revendre&nbsp;? Quelle est la liquidité des différents véhicules&nbsp;?" },
    { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>Cela dépend du produit. Les OPCI offrent la meilleure liquidité avec des possibilités de rachat relativement rapides. Les SCPI nécessitent 2 à 3 mois pour revendre vos parts. Les club deals et le crowdfunding immobilier sont totalement illiquides&nbsp;: votre argent reste bloqué jusqu'à la fin du projet (2 à 4 ans pour le crowdfunding, plus long pour les club deals).</p>" },
    { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "À partir de quel montant peut-on investir en immobilier non&nbsp;coté&nbsp;?" },
    { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>Le crowdfunding immobilier est le plus accessible avec un ticket d'entrée dès 100&nbsp;€. Les SCPI démarrent à environ 1&nbsp;000&nbsp;€, ce qui reste abordable. Les OPCI ont des tickets variables selon les produits. Les club deals sont réservés aux investisseurs disposant de capitaux importants, avec souvent un minimum de 50&nbsp;000&nbsp;€.</p>" },
  ],
};
