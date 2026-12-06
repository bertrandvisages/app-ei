import type { SitePageDef } from "../site-pages";

export const page: SitePageDef =
  {
    key: "a-qui-sadresse-t-il",
    label: "À qui s'adresse-t-il ?",
    group: "Comprendre le non coté",
    path: "/a-qui-sadresse-t-il",
    seo: {
      title: "À qui s'adresse le non coté ? — L'Université du non coté",
      description:
        "Longtemps réservé aux institutionnels et aux grandes fortunes, le non coté s'ouvre à un public plus large. À qui s'adresse-t-il vraiment ?",
    },
    zones: [
      // Héro
      { key: "hero.image", label: "Image de bannière", kind: "image", section: "Héro", defaultValue: "/images/ai/a-qui-sadresse-hero.avif", defaultAlt: "Quatre personnes de dos conversant dans un hall moderne tamisé" },
      { key: "hero.title", label: "Titre", kind: "text", section: "Héro", help: "Mot entre {accolades} = orange.", defaultValue: "À qui s'adresse le&nbsp;{non&nbsp;coté}&nbsp;?" },
      { key: "hero.subtitle", label: "Sous-titre", kind: "text", section: "Héro", multiline: true, defaultValue: "Le marché du non&nbsp;coté s'est longtemps réservé aux investisseurs institutionnels et aux grandes fortunes. Aujourd'hui, il s'ouvre progressivement à un public plus large." },
      // Public 1 : Aux particuliers
      { key: "audience.1.title", label: "Titre", kind: "text", section: "Public 1 : Aux particuliers", defaultValue: "Aux particuliers" },
      { key: "audience.1.image", label: "Image", kind: "image", section: "Public 1 : Aux particuliers", defaultValue: "/images/ai/a-qui-particuliers.avif", defaultAlt: "Un couple consulte son patrimoine sur une tablette à la maison" },
      { key: "audience.1.body", label: "Texte", kind: "richtext", section: "Public 1 : Aux particuliers", defaultValue: "Grâce à des tickets d'entrée de plus en plus accessibles (parfois dès 100&nbsp;€) et à la multiplication des plateformes en ligne, les épargnants peuvent diversifier leur <a class='unc-link' href='/evaluer-son-profil'>patrimoine</a> avec des actifs non&nbsp;cotés." },
      // Public 2 : Aux investisseurs professionnels
      { key: "audience.2.title", label: "Titre", kind: "text", section: "Public 2 : Aux investisseurs professionnels", defaultValue: "Aux investisseurs professionnels" },
      { key: "audience.2.image", label: "Image", kind: "image", section: "Public 2 : Aux investisseurs professionnels", defaultValue: "/images/ai/a-qui-professionnels.avif", defaultAlt: "Une conseillère en gestion de patrimoine discute avec un client" },
      { key: "audience.2.body", label: "Texte", kind: "richtext", section: "Public 2 : Aux investisseurs professionnels", defaultValue: "Family offices, <a class='unc-link' href='/les-acteurs-et-lecosysteme'>conseillers en gestion de patrimoine</a>, qui recherchent des rendements décorrélés des marchés boursiers pour leurs clients." },
    ],
  };
