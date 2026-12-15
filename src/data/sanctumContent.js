// Contenus éditoriaux du sanctuaire — reprise de 3d-experience-studio
// (src/data/sanctumContent.ts). Chaque salle de la maquette a son affiche :
// un sur-titre, un titre monumental, une accroche et une couleur d'accent.
// Les textes français sont ceux de la maquette, mot pour mot ; l'anglais sert
// la bascule de langue du site.

const POSTERS = {
  manifeste: {
    accent: "#dbb965",
    fr: {
      eyebrow: "L'ELYSIUM",
      headline: "NOT GIVEN.\nEARNED.",
      subline:
        "Dans la mythologie grecque, l'Elysium est la demeure des hommes vertueux après la mort. Un paradis réservé aux héros et aux guerriers qui ont prouvé leur valeur.",
    },
    en: {
      eyebrow: "ELYSIUM",
      headline: "NOT GIVEN.\nEARNED.",
      subline:
        "In Greek mythology, Elysium is the home of the virtuous after death. A paradise reserved for heroes and warriors who have proven their worth.",
    },
  },
  actus: {
    accent: "#dbb965",
    fr: {
      eyebrow: "Actualités",
      headline: "LE FIL\nELYSIUM",
      subline: "Annonces, résultats, coulisses et interviews de l'équipe",
    },
    en: {
      eyebrow: "News",
      headline: "THE\nELYSIUM FEED",
      subline: "Announcements, results, behind the scenes and team interviews",
    },
  },
  medias: {
    accent: "#d8c388",
    fr: {
      eyebrow: "Médiathèque",
      headline: "PHOTOS\nVIDÉOS",
      subline: "Photos, vidéos, replays et clips de l'équipe",
    },
    en: {
      eyebrow: "Media library",
      headline: "PHOTOS\nVIDEOS",
      subline: "Photos, videos, replays and clips from the team",
    },
  },
  staff: {
    accent: "#dbb965",
    fr: {
      eyebrow: "Staff & encadrement",
      headline: "DERRIÈRE\nL'ÉCUSSON",
      subline:
        "Managers, coachs et membres du bureau qui accompagnent les joueurs et développent le projet Elysium.",
    },
    en: {
      eyebrow: "Staff & coaching",
      headline: "BEHIND\nTHE CREST",
      subline:
        "Managers, coaches and board members who support the players and grow the Elysium project.",
    },
  },
  adversaires: {
    accent: "#f06a38",
    fr: {
      eyebrow: "Adversaires",
      headline: "FACE À\nFACE",
      subline: "Bilan complet par adversaire, logos et historique des confrontations.",
    },
    en: {
      eyebrow: "Opponents",
      headline: "HEAD\nTO HEAD",
      subline: "Full record per opponent, logos and head-to-head history.",
    },
  },
  competitions: {
    accent: "#dbb965",
    fr: {
      eyebrow: "Classement & compétitions",
      headline: "LA\nCONQUÊTE",
      subline:
        "Les compétitions disputées par Elysium, leur saison et notre position au classement.",
    },
    en: {
      eyebrow: "Standings & competitions",
      headline: "THE\nCONQUEST",
      subline: "The competitions Elysium plays, their season and our place in the standings.",
    },
  },
  statistiques: {
    accent: "#d8c388",
    fr: {
      eyebrow: "Statistiques d'équipe",
      headline: "LES\nPREUVES",
      subline: "Résultats, séries et historique à partir du score",
    },
    en: {
      eyebrow: "Team statistics",
      headline: "THE\nPROOF",
      subline: "Results, streaks and history built from the score",
    },
  },
  calendrier: {
    accent: "#dbb965",
    fr: {
      eyebrow: "Calendrier communautaire",
      headline: "LE\nRENDEZ-VOUS",
      subline: "Tournois, événements, streams et sessions ouvertes",
    },
    en: {
      eyebrow: "Community calendar",
      headline: "THE\nRENDEZVOUS",
      subline: "Tournaments, events, streams and open sessions",
    },
  },
  partenaires: {
    accent: "#dbb965",
    fr: {
      eyebrow: "Nos partenaires",
      headline: "GRANDIR\nENSEMBLE",
      subline:
        "Les entreprises qui soutiennent Elysium et partagent nos valeurs d'excellence.",
    },
    en: {
      eyebrow: "Our partners",
      headline: "GROW\nTOGETHER",
      subline: "The companies that support Elysium and share our values of excellence.",
    },
  },
  presse: {
    accent: "#d8c388",
    fr: {
      eyebrow: "Espace presse & médias",
      headline: "RESSOURCES\nDE MARQUE",
      subline: "Logos, charte et visuels téléchargeables pour les médias et partenaires.",
    },
    en: {
      eyebrow: "Press & media",
      headline: "BRAND\nRESOURCES",
      subline: "Logos, guidelines and visuals for media and partners to download.",
    },
  },
  "a-propos": {
    accent: "#dbb965",
    fr: {
      eyebrow: "À propos d'Elysium",
      headline: "NOTRE\nHISTOIRE",
      subline: "Histoire, valeurs, organisation — l'association derrière l'écusson.",
    },
    en: {
      eyebrow: "About Elysium",
      headline: "OUR\nSTORY",
      subline: "History, values, organisation — the association behind the crest.",
    },
  },
  support: {
    accent: "#d8c388",
    fr: {
      eyebrow: "Support",
      headline: "À VOS\nCÔTÉS",
      subline: "Une question, un problème ? Notre équipe vous répond en direct.",
    },
    en: {
      eyebrow: "Support",
      headline: "BY YOUR\nSIDE",
      subline: "A question, an issue? Our team answers you live.",
    },
  },
  soutenir: {
    accent: "#dbb965",
    fr: {
      eyebrow: "Soutien à l'association",
      headline: "PORTER\nL'ÉCUSSON",
      subline:
        "Chaque don finance directement la structure : matériel, déplacements en LAN, inscriptions aux compétitions et vie de la communauté.",
    },
    en: {
      eyebrow: "Support the association",
      headline: "CARRY\nTHE CREST",
      subline:
        "Every donation directly funds the organisation: equipment, LAN travel, competition entries and community life.",
    },
  },
};

/** Affiches de la maquette, dans la langue demandée (français par défaut). */
export function getPosterCopy(stationId, lang = "fr") {
  const poster = POSTERS[stationId];
  if (!poster) return null;
  const copy = lang === "en" ? poster.en : poster.fr;
  return { ...copy, accent: poster.accent };
}

/** Toutes les affiches, dans la langue demandée, indexées par salle. */
export function getSanctumPosters(lang = "fr") {
  const out = {};
  for (const id of Object.keys(POSTERS)) {
    out[id] = getPosterCopy(id, lang);
  }
  return out;
}

/** Salles qui ont un panneau 2D dédié dans la maquette (les autres affichent
 *  leur affiche éditoriale). */
export const SPECIAL_PANEL_IDS = [
  "sanctuaire",
  "manifeste",
  "poles",
  "equipe",
  "resultats",
  "boutique",
  "recrutement",
];

export const PARTNER_TIERS = [
  {
    id: "bronze",
    label: "BRONZE",
    price: "196 € HT",
    engagement: "Sans engagement",
    description: "Logo sur le site web et mentions dans les publications.",
    en: {
      engagement: "No commitment",
      description: "Logo on the website and mentions in our publications.",
    },
  },
  {
    id: "argent",
    label: "ARGENT",
    price: "356 € HT",
    engagement: "3 mois minimum",
    description: "Logo site web, présence sur les streams, accès aux événements.",
    en: {
      engagement: "3 months minimum",
      description: "Website logo, presence on streams, access to events.",
    },
  },
  {
    id: "gold",
    label: "GOLD",
    price: "676 € HT",
    engagement: "6 mois minimum",
    description:
      "Visibilité maximale : logo sur maillots, réseaux sociaux, événements exclusifs.",
    en: {
      engagement: "6 months minimum",
      description:
        "Maximum visibility: logo on jerseys, social networks, exclusive events.",
    },
  },
];

export const ABOUT_VALUES = [
  {
    title: "Excellence",
    text: "Nous ne participons pas, nous gagnons. Chaque entraînement, chaque match, chaque contenu doit porter l'écusson au plus haut.",
    en: "We don't just take part, we win. Every practice, every match, every piece of content must carry the crest as high as possible.",
  },
  {
    title: "Intégrité",
    text: "Fair-play, respect et transparence. Les comptes de l'association sont présentés chaque année à l'assemblée générale.",
    en: "Fair play, respect and transparency. The association's accounts are presented every year at the general assembly.",
  },
  {
    title: "Communauté",
    text: "Une communauté soudée de joueurs, fans et partenaires. L'esport se vit ensemble, sur le serveur comme en arène.",
    en: "A tight-knit community of players, fans and partners. Esport is lived together, on the server as in the arena.",
  },
];

export const DONATION_USES = [
  {
    title: "Matériel & serveurs",
    text: "Périphériques, licences, serveurs d'entraînement et outils de production pour les streams.",
    en: "Peripherals, licences, practice servers and production tools for streams.",
  },
  {
    title: "Déplacements en LAN",
    text: "Transport, hébergement et repas des joueurs lors des tournois en présentiel.",
    en: "Transport, accommodation and meals for players at offline tournaments.",
  },
  {
    title: "Inscriptions & compétitions",
    text: "Frais d'inscription aux ligues et tournois officiels sur EVA et Rocket League.",
    en: "Entry fees for official leagues and tournaments on EVA and Rocket League.",
  },
  {
    title: "Vie de la communauté",
    text: "Événements Discord, lots pour les tournois communautaires et créations visuelles.",
    en: "Discord events, prizes for community tournaments and visual creations.",
  },
];

/** Fichiers de marque téléchargeables depuis la salle Presse. */
export const BRAND_FILES = [
  "logo-horizontal-white.png",
  "logo-vertical-gold.png",
  "logo-icon-gold.png",
  "wordmark-gold.png",
];
