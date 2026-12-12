// Vol du sanctuaire 3D — adaptation du parcours de 3d-experience-studio au site
// Elysium. La maquette a 7 salles ; le site a 26 écrans publics (plus les
// écrans connexes). Chacun reçoit sa salle : le corridor 3D ne s'arrête donc
// jamais, et le logo doré accompagne chaque page.
//
// Trois familles d'écrans, chacune avec sa mise en scène :
//   • sanctuaire — les 7 salles historiques, mises en scène de la maquette ;
//   • chapters   — les salles de contenu du site, même corridor, même autel,
//                  cadrage alterné (le logo prend la place laissée libre par la
//                  plaque de titre) et densité d'architecture croissante ;
//   • portals    — les écrans fonctionnels (connexion, profil, administration,
//                  espace joueur), dans de petites alcôves dorées.
//
// Le champ `route` accepte un motif : les segments dynamiques (`:id`, `:slug`,
// `:token`) matchent n'importe quelle valeur non vide.

const SPACING = 24;

const RADII = {
  sanctuaire: { cam: 9.7, side: 2.55, scale: 0.95, explode: 0, tilt: -0.2 },
  chapter: { cam: 10.2, side: 2.45, scale: 0.8, explode: 0.5, tilt: 0.4 },
  portal: { cam: 10.6, side: 2.25, scale: 0.7, explode: 0.34, tilt: -0.34 },
};

/**
 * Position du logo et pose caméra autour d'un autel.
 * `side` < 0 : logo à gauche (la plaque de titre est à droite), et l'inverse.
 */
function stage(index, { side, cam, scale, explode, tilt }, overrides = {}) {
  const z = -SPACING * index;
  const dir = side < 0 ? -1 : 1;
  return {
    index,
    z,
    side,
    camDesktop: { x: -dir * 0.85, y: 0.7, z: z + cam },
    camCompact: { x: 0, y: 0.6, z: z + cam + 0.9 },
    lookOffset: { x: dir * 0.55, y: 0.28, z: -2.4 },
    logoOffsetDesktop: { x: side, y: 0.85, z: -2.1 },
    logoOffsetCompact: { x: 0, y: 1.9, z: -2.1 },
    logoScaleDesktop: scale,
    logoScaleCompact: Math.min(0.54, scale * 0.62),
    logoExplode: explode,
    logoTiltY: tilt,
    plaque: { desktopX: -dir * 3.3, rotation: -dir * 0.3, size: [2.6, 3.2, 0.22] },
    ...overrides,
  };
}

/* ══════════════════════════════════════════════════════════════════════
   Salles du sanctuaire — les 7 stations de la maquette, inchangées.
   ══════════════════════════════════════════════════════════════════════ */
const SANCTUAIRE = [
  {
    index: 0,
    id: "sanctuaire",
    family: "sanctuaire",
    route: "/",
    code: "01",
    label: "Sanctuaire",
    eyebrow: "ElYsiuM · Est. 2026",
    z: 0,
    side: 1,
    camDesktop: { x: -0.35, y: 0.45, z: 9.6 },
    camCompact: { x: 0, y: 0.35, z: 10.6 },
    lookOffset: { x: 0.4, y: 0.25, z: -2 },
    logoOffsetDesktop: { x: 2.35, y: 0.45, z: -0.6 },
    logoOffsetCompact: { x: 0, y: 1.65, z: -0.8 },
    logoScaleDesktop: 0.96,
    logoScaleCompact: 0.56,
    logoExplode: 0,
    logoTiltY: -0.22,
  },
  {
    index: 1,
    id: "manifeste",
    family: "sanctuaire",
    route: "/",
    code: "02",
    label: "L'Éclat",
    eyebrow: "Not given. Earned.",
    z: -SPACING * 1,
    side: -1,
    camDesktop: { x: 1.4, y: 0.85, z: -SPACING * 1 + 9.8 },
    camCompact: { x: 0.35, y: 0.65, z: -SPACING * 1 + 11 },
    lookOffset: { x: -0.9, y: 0.2, z: -2.2 },
    logoOffsetDesktop: { x: -2.1, y: 0.55, z: -1.4 },
    logoOffsetCompact: { x: 0, y: 1.7, z: -1.6 },
    logoScaleDesktop: 0.88,
    logoScaleCompact: 0.52,
    logoExplode: 1.05,
    logoTiltY: 0.48,
  },
  {
    index: 2,
    id: "poles",
    family: "sanctuaire",
    route: "/",
    code: "03",
    label: "Les Pôles",
    eyebrow: "Deux arènes",
    z: -SPACING * 2,
    side: 1,
    camDesktop: { x: 0, y: 1.05, z: -SPACING * 2 + 10.8 },
    camCompact: { x: 0, y: 0.85, z: -SPACING * 2 + 11.8 },
    lookOffset: { x: 0, y: 0.35, z: -2.5 },
    logoOffsetDesktop: { x: 0, y: 2.25, z: -4.2 },
    logoOffsetCompact: { x: 0, y: 2.35, z: -4.2 },
    logoScaleDesktop: 0.68,
    logoScaleCompact: 0.46,
    logoExplode: 0.38,
    logoTiltY: -0.15,
  },
  {
    index: 3,
    id: "equipe",
    family: "sanctuaire",
    route: "/equipe",
    code: "04",
    label: "L'Équipe",
    eyebrow: "Effectifs 2026",
    z: -SPACING * 3,
    side: -1,
    camDesktop: { x: -1.1, y: 0.7, z: -SPACING * 3 + 10.4 },
    camCompact: { x: 0, y: 0.6, z: -SPACING * 3 + 11.5 },
    lookOffset: { x: 0.6, y: 0.3, z: -2.5 },
    logoOffsetDesktop: { x: 2.8, y: 1.15, z: -2.6 },
    logoOffsetCompact: { x: 0, y: 1.95, z: -2.5 },
    logoScaleDesktop: 0.74,
    logoScaleCompact: 0.48,
    logoExplode: 0.55,
    logoTiltY: -0.45,
  },
  {
    index: 4,
    id: "resultats",
    family: "sanctuaire",
    route: "/resultats",
    code: "05",
    label: "Résultats",
    eyebrow: "Saison 2026",
    z: -SPACING * 4,
    side: 1,
    camDesktop: { x: 1.15, y: 0.75, z: -SPACING * 4 + 10.2 },
    camCompact: { x: 0, y: 0.65, z: -SPACING * 4 + 11.2 },
    lookOffset: { x: -0.5, y: 0.25, z: -2.4 },
    logoOffsetDesktop: { x: -2.65, y: 0.95, z: -2.1 },
    logoOffsetCompact: { x: 0, y: 1.85, z: -2.1 },
    logoScaleDesktop: 0.78,
    logoScaleCompact: 0.48,
    logoExplode: 0.72,
    logoTiltY: 0.36,
  },
  {
    index: 5,
    id: "boutique",
    family: "sanctuaire",
    route: "/boutique",
    code: "06",
    label: "Boutique",
    eyebrow: "Official Merch 2026",
    z: -SPACING * 5,
    side: -1,
    camDesktop: { x: -0.8, y: 0.65, z: -SPACING * 5 + 10 },
    camCompact: { x: 0, y: 0.55, z: -SPACING * 5 + 11.2 },
    lookOffset: { x: 0.4, y: 0.25, z: -2.2 },
    logoOffsetDesktop: { x: 2.65, y: 0.85, z: -1.8 },
    logoOffsetCompact: { x: 0, y: 1.9, z: -1.9 },
    logoScaleDesktop: 0.76,
    logoScaleCompact: 0.48,
    logoExplode: 0.18,
    logoTiltY: -0.52,
  },
  {
    index: 6,
    id: "recrutement",
    family: "sanctuaire",
    route: "/recrutement",
    code: "07",
    label: "La Légion",
    eyebrow: "La Légion",
    z: -SPACING * 6,
    side: 1,
    camDesktop: { x: 0, y: 0.5, z: -SPACING * 6 + 9.4 },
    camCompact: { x: 0, y: 0.45, z: -SPACING * 6 + 10.6 },
    lookOffset: { x: 0, y: 0.35, z: -2.2 },
    logoOffsetDesktop: { x: 2.35, y: 0.65, z: -1.0 },
    logoOffsetCompact: { x: 0, y: 1.75, z: -1.0 },
    logoScaleDesktop: 0.94,
    logoScaleCompact: 0.54,
    logoExplode: 0,
    logoTiltY: 0.18,
  },
];

/* ══════════════════════════════════════════════════════════════════════
   Salles de contenu — une par page du site (hors les 7 du sanctuaire).
   ══════════════════════════════════════════════════════════════════════ */
const CHAPTERS = [
  ["staff", "Le Staff", "Encadrement", "/staff"],
  ["adversaires", "Les Rivales", "Adversaires", "/adversaires"],
  ["adversaire", "Le Duel", "Face-à-face", "/adversaires/:slug"],
  ["joueur", "Le Portrait", "Fiche joueur", "/equipe/:id"],
  ["match", "La Rencontre", "Feuille de match", "/resultats/:id"],
  ["actus", "Les Chroniques", "Actualités", "/actus"],
  ["article", "Le Récit", "Article", "/actus/:id"],
  ["medias", "La Galerie", "Médiathèque", "/medias"],
  ["calendrier", "Le Calendrier", "Agenda", "/calendrier"],
  ["competitions", "Les Arènes", "Compétitions", "/competitions"],
  ["statistiques", "Les Chiffres", "Statistiques", "/statistiques"],
  ["a-propos", "L'Origine", "À propos", "/a-propos"],
  ["presse", "La Voix", "Presse", "/presse"],
  ["support", "Le Secours", "Support", "/support"],
  ["suivi-demande", "Le Fil", "Suivi de demande", "/suivi-demande"],
  ["partenaires", "Les Alliés", "Partenaires", "/partenaires"],
  ["partenaire", "Le Sceau", "Fiche partenaire", "/partenaires/:slug"],
  ["soutenir", "Le Mécénat", "Soutenir", "/soutenir"],
  ["newsletter", "La Lettre", "Newsletter", "/newsletter"],
  ["newsletter-confirm", "Le Sceau", "Confirmation", "/newsletter/confirm/:token"],
  ["mentions", "Le Texte", "Mentions légales", "/mentions-legales"],
  ["confidentialite", "Le Serment", "Confidentialité", "/confidentialite"],
  ["cgu", "La Règle", "CGU", "/cgu"],
  ["hors-ligne", "La Veille", "Hors ligne", "/offline"],
  ["introuvable", "Le Vide", "Page introuvable", "**"],
];

/* ══════════════════════════════════════════════════════════════════════
   Portails — écrans fonctionnels, dans des alcôves plus étroites.
   ══════════════════════════════════════════════════════════════════════ */
const PORTALS = [
  ["connexion", "Le Seuil", "Connexion", "/connexion"],
  ["profil", "Le Miroir", "Mon profil", "/profil"],
  ["espace-joueur", "Le Cercle", "Espace joueur", "/espace-joueur/*"],
  ["admin", "Le Conseil", "Espace officiel", "/admin/*"],
];

const buildChamber = ([id, label, eyebrow, route], offset, family) => {
  const index = SANCTUAIRE.length + offset;
  // Cadrage alterné : le logo occupe le côté laissé libre par la plaque.
  const side = index % 2 === 0 ? 1 : -1;
  const rhythm = RADII[family];
  return {
    ...stage(index, {
      side: side > 0 ? rhythm.side : -rhythm.side,
      cam: rhythm.cam,
      scale: rhythm.scale + ((index % 3) - 1) * 0.03,
      explode: rhythm.explode + ((index % 4) - 1.5) * 0.04,
      tilt: side > 0 ? rhythm.tilt : -rhythm.tilt,
    }),
    id,
    family,
    route,
    code: String(index + 1).padStart(2, "0"),
    label,
    eyebrow,
  };
};

export const SANCTUM_CHAMBERS = [
  ...SANCTUAIRE,
  ...CHAPTERS.map((c, i) => buildChamber(c, i, "chapter")),
  ...PORTALS.map((p, i) => buildChamber(p, CHAPTERS.length + i, "portal")),
];

export const MAX_FLIGHT_INDEX = SANCTUM_CHAMBERS.length - 1;

/** Salles mises en avant dans le rail de navigation (le reste se rejoint par
 *  le dock, la barre de progression montre toujours la position exacte). */
export const SANCTUM_RAIL = SANCTUAIRE.map((s) => s.index);

const PATTERN_CACHE = new Map();

const escapeSegment = (segment) => segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Motif d'URL -> expression régulière. « * » couvre la fin du chemin
    (`/espace-joueur/chat`), « ** » couvre tout (page introuvable). */
function routePattern(route) {
  const key = `p:${route}`;
  if (PATTERN_CACHE.has(key)) return PATTERN_CACHE.get(key);

  // Le motif est écrit par segments, jokers (`,`) compris.
  const tokens = route.split("/").map((segment) => {
    if (segment.startsWith(":")) return "[^/]+";
    if (segment === "*") return ".*";
    if (segment === "**") return ".*";
    return escapeSegment(segment);
  });

  // Un joker final facultatif : `/admin/*` couvre `/admin` et ses sous-écrans.
  const head = tokens[tokens.length - 1] === ".*" ? tokens.slice(0, -1) : null;
  const regex = head
    ? new RegExp(`^${head.join("/")}(?:/.*)?/?$`)
    : new RegExp(`^${tokens.join("/")}/?$`);
  PATTERN_CACHE.set(key, regex);
  return regex;
}

const normalize = (pathname) =>
  pathname && pathname.length > 1 ? pathname.replace(/\/+$/, "") || "/" : "/";

/** Salle correspondant à l'URL : motifs dynamiques inclus, sinon accueil.
    Les routes sont triées de la plus spécifique à la plus générale, le joker
    « page introuvable » passant en dernier, et testées dans cet ordre. */
export function chamberIndexForRoute(pathname) {
  const clean = normalize(pathname);
  const ordered = [...SANCTUM_CHAMBERS].sort(
    (a, b) => Number(a.route === "**") - Number(b.route === "**")
  );
  for (const chamber of ordered) {
    if (routePattern(chamber.route).test(clean)) return chamber.index;
  }
  return 0;
}

/** Salle navigable la plus proche dans une direction : les salles à URL
    dynamique (`/equipe/:id`) ou joker n'ont pas d'adresse propre, le dock les
    saute donc au lieu de faire tourner la caméra dans le vide. */
export function navigableChamberNear(index, delta) {
  const isNavigable = (c) => c && !c.route.includes(":") && !c.route.includes("*");
  let next = index + Math.sign(delta || 1);
  while (next >= 0 && next <= MAX_FLIGHT_INDEX) {
    if (isNavigable(SANCTUM_CHAMBERS[next])) return next;
    next += Math.sign(delta || 1);
  }
  return null;
}

export function chamberForRoute(pathname) {
  return SANCTUM_CHAMBERS[chamberIndexForRoute(pathname)];
}

/** Rétro-compatibilité : les 7 salles du sanctuaire. */
export const SANCTUM_STATIONS = SANCTUAIRE;
export const STATION_SPACING = SPACING;

export function stationIndexForRoute(pathname) {
  return chamberIndexForRoute(pathname);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpVec3(a, b, t) {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) };
}

export function sampleFlight(progress, compact) {
  const clamped = Math.max(0, Math.min(MAX_FLIGHT_INDEX, progress));
  const i = Math.min(MAX_FLIGHT_INDEX - 1, Math.floor(clamped));
  const raw = clamped - i;
  // Le trajet doit rester lisible sur 24 salles : interpolation franche au
  // début et à la fin, léger flottement au milieu (on ne « saute » pas de salle).
  const eased = raw * raw * (3 - 2 * raw);
  const frac = eased * 0.82 + raw * 0.18;
  const a = SANCTUM_CHAMBERS[i];
  const b = SANCTUM_CHAMBERS[i + 1];

  const camA = compact ? a.camCompact : a.camDesktop;
  const camB = compact ? b.camCompact : b.camDesktop;
  const camera = lerpVec3(camA, camB, frac);

  const lookA = { x: a.lookOffset.x, y: a.lookOffset.y, z: a.z + a.lookOffset.z };
  const lookB = { x: b.lookOffset.x, y: b.lookOffset.y, z: b.z + b.lookOffset.z };
  const lookAt = lerpVec3(lookA, lookB, frac);

  const loA = compact ? a.logoOffsetCompact : a.logoOffsetDesktop;
  const loB = compact ? b.logoOffsetCompact : b.logoOffsetDesktop;
  const logoWorldA = { x: loA.x, y: loA.y, z: a.z + loA.z };
  const logoWorldB = { x: loB.x, y: loB.y, z: b.z + loB.z };
  const logoPos = lerpVec3(logoWorldA, logoWorldB, frac);

  const logoScale = lerp(
    compact ? a.logoScaleCompact : a.logoScaleDesktop,
    compact ? b.logoScaleCompact : b.logoScaleDesktop,
    frac
  );

  // Éclosion des éclats pendant le voyage entre deux salles.
  const transitLift = frac <= 0 || frac >= 1 ? 0 : Math.sin(frac * Math.PI) * 0.32;
  const logoExplode = lerp(a.logoExplode, b.logoExplode, frac) + transitLift;
  const logoTiltY = lerp(a.logoTiltY, b.logoTiltY, frac);

  const nearest = Math.round(clamped);
  const activeStation = SANCTUM_CHAMBERS[nearest];

  return { camera, lookAt, logoPos, logoScale, logoExplode, logoTiltY, activeStation };
}
