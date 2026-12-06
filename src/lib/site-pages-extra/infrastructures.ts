import type { SitePageDef } from "../site-pages";

export const page: SitePageDef =
  {
    key: "infrastructures",
    label: "Infrastructures",
    group: "Types d'investissements",
    path: "/infrastructures",
    seo: {
      title: "Infrastructures non cotées : les 4 secteurs à connaître",
      description:
        "Les 4 grands secteurs des infrastructures non cotées : énergies renouvelables, transport, numérique, santé. Profil risque/rendement de chacun.",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/wp/2025/10/Vision-nocturne-futuriste-et-eco-technologique-1-1024x546.webp", defaultAlt: "Éolienne, pont suspendu et hôpital illuminés la nuit se reflétant dans l'eau" },
      { key: "hero.eyebrow", label: "Sur-titre", kind: "text", section: "Héro", defaultValue: "Actifs réels" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "{Infrastructures}" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", defaultValue: "Financer des projets utiles et durables." },
      // Introduction
      { key: "intro.paragraph", label: "Paragraphe d'introduction", kind: "text", section: "Introduction", multiline: true, defaultValue: "L'investissement dans les infrastructures est souvent de long terme, avec des flux de revenus prévisibles et stables. Ces actifs réels jouent un rôle essentiel dans le développement économique et la transition écologique, tout en offrant une certaine protection contre l'inflation." },
      // Secteur 1 : Énergies renouvelables
      { key: "sector.1.name", label: "Nom", kind: "text", section: "Secteur 1 : Énergies renouvelables", defaultValue: "Énergies renouvelables" },
      { key: "sector.1.subtitle", label: "Sous-titre (projets)", kind: "text", section: "Secteur 1 : Énergies renouvelables", defaultValue: "Projets : Parcs éoliens, centrales solaires, biomasse" },
      { key: "sector.1.body", label: "Description", kind: "richtext", section: "Secteur 1 : Énergies renouvelables", defaultValue: "<p>Investir dans des projets de transition énergétique : parcs éoliens, centrales solaires, biomasse, etc. Ces projets sont soutenus par des politiques publiques et répondent à une demande croissante d'énergie verte.</p>" },
      { key: "sector.1.contextLabel", label: "Encadré — intitulé", kind: "text", section: "Secteur 1 : Énergies renouvelables", defaultValue: "Contexte" },
      { key: "sector.1.context", label: "Encadré — texte", kind: "richtext", section: "Secteur 1 : Énergies renouvelables", defaultValue: "<p>Les objectifs climatiques européens et mondiaux garantissent un soutien structurel à long terme pour ces investissements.</p>" },
      { key: "sector.1.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Secteur 1 : Énergies renouvelables", multiline: true, defaultValue: "Revenus prévisibles (contrats long terme)\nSoutien des politiques publiques\nImpact environnemental positif\nProtection contre l'inflation, revenus souvent indexés\nDemande structurellement croissante" },
      { key: "sector.1.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Secteur 1 : Énergies renouvelables", multiline: true, defaultValue: "Risque réglementaire et politique\nDépendance aux conditions météorologiques\nDurée d'investissement très longue (15-25 ans)\nÉvolution technologique rapide\nComplexité technique des projets" },
      // Secteur 2 : Transport et logistique
      { key: "sector.2.name", label: "Nom", kind: "text", section: "Secteur 2 : Transport et logistique", defaultValue: "Transport et logistique" },
      { key: "sector.2.subtitle", label: "Sous-titre (projets)", kind: "text", section: "Secteur 2 : Transport et logistique", defaultValue: "Projets : Ponts, autoroutes, ports, entrepôts" },
      { key: "sector.2.body", label: "Description", kind: "richtext", section: "Secteur 2 : Transport et logistique", defaultValue: "<p>Financement d'infrastructures telles que des ponts, autoroutes, ports ou entrepôts logistiques. Ce sont des projets lourds mais générant des revenus réguliers via des concessions ou péages.</p>" },
      { key: "sector.2.contextLabel", label: "Encadré — intitulé", kind: "text", section: "Secteur 2 : Transport et logistique", defaultValue: "Modèle économique" },
      { key: "sector.2.context", label: "Encadré — texte", kind: "richtext", section: "Secteur 2 : Transport et logistique", defaultValue: "<p>Revenus basés sur des péages, redevances d'usage ou contrats de location longue durée.</p>" },
      { key: "sector.2.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Secteur 2 : Transport et logistique", multiline: true, defaultValue: "Flux de revenus stables et prévisibles\nActifs tangibles et essentiels\nDurée de vie très longue des actifs\nFaible corrélation avec les marchés financiers\nProtection naturelle contre l'inflation\nBarrières à l'entrée élevées (monopole naturel)" },
      { key: "sector.2.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Secteur 2 : Transport et logistique", multiline: true, defaultValue: "Ticket d'entrée très élevé\nRisque de sous-utilisation\nCoûts d'entretien importants\nRisque réglementaire (tarification)\nIlliquidité\nSensibilité aux cycles économiques" },
      // Secteur 3 : Numérique et télécoms
      { key: "sector.3.name", label: "Nom", kind: "text", section: "Secteur 3 : Numérique et télécoms", defaultValue: "Numérique et télécoms" },
      { key: "sector.3.subtitle", label: "Sous-titre (projets)", kind: "text", section: "Secteur 3 : Numérique et télécoms", defaultValue: "Projets : Data centers, réseaux de fibre optique, antennes 5G" },
      { key: "sector.3.body", label: "Description", kind: "richtext", section: "Secteur 3 : Numérique et télécoms", defaultValue: "<p>Soutenir le développement des réseaux digitaux : fibre optique, data centers, antennes télécoms. La demande explose avec la numérisation de l'économie.</p>" },
      { key: "sector.3.contextLabel", label: "Encadré — intitulé", kind: "text", section: "Secteur 3 : Numérique et télécoms", defaultValue: "Tendances" },
      { key: "sector.3.context", label: "Encadré — texte", kind: "richtext", section: "Secteur 3 : Numérique et télécoms", defaultValue: "<p>L'essor du cloud, de l'IA et du télétravail accélère les besoins en infrastructures numériques.</p>" },
      { key: "sector.3.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Secteur 3 : Numérique et télécoms", multiline: true, defaultValue: "Demande en forte croissance\nRevenus récurrents (contrats long terme)\nSecteur stratégique et résilient\nMarges opérationnelles attractives\nDiversification sectorielle\nImpact sur la transformation digitale" },
      { key: "sector.3.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Secteur 3 : Numérique et télécoms", multiline: true, defaultValue: "Obsolescence technologique rapide\nInvestissements de maintenance élevés\nConsommation énergétique importante\nConcurrence accrue\nRisque réglementaire (données, neutralité du net)\nCoûts initiaux très élevés" },
      // Secteur 4 : Santé et social
      { key: "sector.4.name", label: "Nom", kind: "text", section: "Secteur 4 : Santé et social", defaultValue: "Santé et social" },
      { key: "sector.4.subtitle", label: "Sous-titre (projets)", kind: "text", section: "Secteur 4 : Santé et social", defaultValue: "Projets : Hôpitaux, cliniques, résidences seniors, EHPAD" },
      { key: "sector.4.body", label: "Description", kind: "richtext", section: "Secteur 4 : Santé et social", defaultValue: "<p>Investir dans des infrastructures médicales et sociales comme des hôpitaux, cliniques ou résidences pour seniors. Ces projets répondent à des besoins essentiels et croissants liés au vieillissement de la population.</p>" },
      { key: "sector.4.contextLabel", label: "Encadré — intitulé", kind: "text", section: "Secteur 4 : Santé et social", defaultValue: "Démographie" },
      { key: "sector.4.context", label: "Encadré — texte", kind: "richtext", section: "Secteur 4 : Santé et social", defaultValue: "<p>Le vieillissement de la population européenne garantit une demande structurelle à long terme.</p>" },
      { key: "sector.4.avantages", label: "Avantages (une ligne = une puce)", kind: "text", section: "Secteur 4 : Santé et social", multiline: true, defaultValue: "Demande démographique structurelle\nRevenus stables et prévisibles\nSecteur résilient aux crises économiques\nImpact social positif\nContrats long terme sécurisés\nProtection contre l'inflation" },
      { key: "sector.4.inconvenients", label: "Inconvénients (une ligne = une puce)", kind: "text", section: "Secteur 4 : Santé et social", multiline: true, defaultValue: "Forte dépendance aux financements publics\nRéglementation stricte et évolutive\nRisque d'image en cas de défaillance\nCoûts d'exploitation élevés\nDifficulté de recrutement du personnel\nRentabilité parfois modérée" },
      // Tableau comparatif
      { key: "tableau.eyebrow", label: "Sur-titre", kind: "text", section: "Tableau comparatif", defaultValue: "Synthèse" },
      { key: "tableau.title", label: "Titre", kind: "text", section: "Tableau comparatif", help: "Mot entre {accolades} = orange.", defaultValue: "Tableau {comparatif}" },
      { key: "tableau.headers", label: "En-têtes de colonnes (une ligne = une colonne)", kind: "text", section: "Tableau comparatif", multiline: true, defaultValue: "Critère\nÉnergies renouvelables\nTransport & Logistique\nNumérique & Télécoms\nSanté & Social" },
      { key: "tableau.row.1", label: "Ligne 1 (une ligne = une cellule)", kind: "text", section: "Tableau comparatif", multiline: true, defaultValue: "Rendement cible\n4-7 %\n5-8 %\n6-9 %\n4-6 %" },
      { key: "tableau.row.2", label: "Ligne 2 (une ligne = une cellule)", kind: "text", section: "Tableau comparatif", multiline: true, defaultValue: "Durée\n15-25 ans\n20-30 ans\n10-15 ans\n15-25 ans" },
      { key: "tableau.row.3", label: "Ligne 3 (une ligne = une cellule)", kind: "text", section: "Tableau comparatif", multiline: true, defaultValue: "Niveau de risque\nModéré\nFaible à modéré\nModéré\nFaible" },
      { key: "tableau.row.4", label: "Ligne 4 (une ligne = une cellule)", kind: "text", section: "Tableau comparatif", multiline: true, defaultValue: "Liquidité\nTrès faible\nTrès faible\nFaible\nTrès faible" },
      { key: "tableau.row.5", label: "Ligne 5 (une ligne = une cellule)", kind: "text", section: "Tableau comparatif", multiline: true, defaultValue: "Protection inflation\nExcellente\nTrès bonne\nBonne\nBonne" },
      { key: "tableau.row.6", label: "Ligne 6 (une ligne = une cellule)", kind: "text", section: "Tableau comparatif", multiline: true, defaultValue: "Impact ESG\nTrès élevé\nModéré\nModéré\nÉlevé" },
      // FAQ
      { key: "faq.eyebrow", label: "Sur-titre", kind: "text", section: "FAQ", defaultValue: "FAQ" },
      { key: "faq.title", label: "Titre", kind: "text", section: "FAQ", help: "Mot entre {accolades} = orange.", defaultValue: "Questions {fréquentes}" },
      { key: "faq.1.q", label: "Question 1", kind: "text", section: "FAQ", defaultValue: "Pourquoi les infrastructures protègent-elles contre l'inflation ?" },
      { key: "faq.1.a", label: "Réponse 1", kind: "richtext", section: "FAQ", defaultValue: "<p>Les revenus générés par les infrastructures sont souvent indexés sur l'inflation ou basés sur des contrats long terme qui intègrent des mécanismes d'ajustement. Par exemple, les tarifs des péages autoroutiers ou les prix de l'électricité peuvent être révisés régulièrement. Cette protection est particulièrement forte pour les énergies renouvelables et le transport, ce qui préserve le pouvoir d'achat des investisseurs sur la durée.</p>" },
      { key: "faq.2.q", label: "Question 2", kind: "text", section: "FAQ", defaultValue: "Quel est le ticket d'entrée minimum pour investir ?" },
      { key: "faq.2.a", label: "Réponse 2", kind: "richtext", section: "FAQ", defaultValue: "<p>Les infrastructures nécessitent généralement des capitaux importants. Les énergies renouvelables et la santé sont accessibles à partir de 50 000 €, tandis que le transport, la logistique et le numérique demandent au minimum 100 000 €. Ces montants élevés réservent ces investissements aux investisseurs institutionnels ou fortunés, sauf via des fonds dédiés qui peuvent mutualiser l'accès.</p>" },
      { key: "faq.3.q", label: "Question 3", kind: "text", section: "FAQ", defaultValue: "Quels secteurs offrent le meilleur compromis risque/rendement ?" },
      { key: "faq.3.a", label: "Réponse 3", kind: "richtext", section: "FAQ", defaultValue: "<p>Le transport et la logistique présentent le profil le plus sécurisé avec des rendements de 5 à 8 % et un risque faible à modéré, grâce à des flux stables et prévisibles. Les énergies renouvelables offrent 4 à 7 % avec un risque modéré mais un fort impact ESG. Le numérique vise 6 à 9 % mais comporte un risque d'obsolescence technologique. La santé propose 4 à 6 % avec une forte stabilité mais une dépendance aux financements publics.</p>" },
      { key: "faq.4.q", label: "Question 4", kind: "text", section: "FAQ", defaultValue: "Quelle est la durée d'investissement dans les infrastructures ?" },
      { key: "faq.4.a", label: "Réponse 4", kind: "richtext", section: "FAQ", defaultValue: "<p>Les infrastructures sont des placements de très long terme. Comptez 15 à 25 ans pour les énergies renouvelables et la santé, 20 à 30 ans pour le transport et la logistique, et 10 à 15 ans pour le numérique. Cette durée s'explique par le temps nécessaire pour amortir les investissements initiaux très élevés et par la nature des contrats de concession ou d'exploitation.</p>" },
    ],
  };
