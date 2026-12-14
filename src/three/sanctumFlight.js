// Vol du sanctuaire 3D — portage JavaScript de 3d-experience-studio
// (src/three/sanctumFlight.ts). Mêmes stations, mêmes poses caméra/logo.
//
// La maquette a enrichi le sanctuaire : chaque page publique a désormais sa
// salle (19 au total), du Sanctuaire jusqu'à La Légion.

export const STATION_SPACING = 24;

const STATION_BLUEPRINTS = [
  { id: "sanctuaire", route: "/", label: "Sanctuaire" },
  { id: "manifeste", route: "/", label: "L'Éclat" },
  { id: "poles", route: "/", label: "Les Pôles" },
  { id: "actus", route: "/actus", label: "Actualités" },
  { id: "medias", route: "/medias", label: "Médiathèque" },
  { id: "equipe", route: "/equipe", label: "L'Équipe" },
  { id: "staff", route: "/staff", label: "Staff" },
  { id: "resultats", route: "/resultats", label: "Résultats" },
  { id: "adversaires", route: "/adversaires", label: "Adversaires" },
  { id: "competitions", route: "/competitions", label: "Compétitions" },
  { id: "statistiques", route: "/statistiques", label: "Statistiques" },
  { id: "calendrier", route: "/calendrier", label: "Calendrier" },
  { id: "partenaires", route: "/partenaires", label: "Partenaires" },
  { id: "boutique", route: "/boutique", label: "Boutique" },
  { id: "presse", route: "/presse", label: "Presse" },
  { id: "a-propos", route: "/a-propos", label: "À propos" },
  { id: "support", route: "/support", label: "Support" },
  { id: "soutenir", route: "/soutenir", label: "Soutenir" },
  { id: "recrutement", route: "/recrutement", label: "La Légion" },
];

/** Poses des trois premières salles : réglées à la main dans la maquette. */
function stationPose(index) {
  if (index === 0) {
    return {
      camDesktop: { x: -0.35, y: 0.45, z: 9.6 },
      camCompact: { x: 0, y: 0.35, z: 10.6 },
      lookOffset: { x: 0.4, y: 0.25, z: -2 },
      logoOffsetDesktop: { x: 2.35, y: 0.45, z: -0.6 },
      logoOffsetCompact: { x: 0, y: 1.65, z: -0.8 },
      logoScaleDesktop: 0.96,
      logoScaleCompact: 0.56,
      logoExplode: 0,
      logoTiltY: -0.22,
    };
  }
  if (index === 1) {
    return {
      camDesktop: { x: 1.4, y: 0.85, z: -STATION_SPACING + 9.8 },
      camCompact: { x: 0.35, y: 0.65, z: -STATION_SPACING + 11 },
      lookOffset: { x: -0.9, y: 0.2, z: -2.2 },
      logoOffsetDesktop: { x: -2.1, y: 0.55, z: -1.4 },
      logoOffsetCompact: { x: 0, y: 1.7, z: -1.6 },
      logoScaleDesktop: 0.88,
      logoScaleCompact: 0.52,
      logoExplode: 1.05,
      logoTiltY: 0.48,
    };
  }
  if (index === 2) {
    return {
      camDesktop: { x: 0, y: 1.05, z: -STATION_SPACING * 2 + 10.8 },
      camCompact: { x: 0, y: 0.85, z: -STATION_SPACING * 2 + 11.8 },
      lookOffset: { x: 0, y: 0.35, z: -2.5 },
      logoOffsetDesktop: { x: 0, y: 2.25, z: -4.2 },
      logoOffsetCompact: { x: 0, y: 2.35, z: -4.2 },
      logoScaleDesktop: 0.68,
      logoScaleCompact: 0.46,
      logoExplode: 0.38,
      logoTiltY: -0.15,
    };
  }

  // Salles suivantes : alternance gauche/droite pour que chaque panneau 2D
  // et chaque affiche 3D aient un côté libre.
  const z = -STATION_SPACING * index;
  const camX = [-1.1, 1.15, -0.8][index % 3] ?? 0;
  const logoX = camX > 0 ? -2.65 : 2.65;
  const isFinal = index === STATION_BLUEPRINTS.length - 1;
  return {
    camDesktop: { x: camX, y: 0.72, z: z + 10.2 },
    camCompact: { x: 0, y: 0.62, z: z + 11.2 },
    lookOffset: { x: -camX * 0.42, y: 0.3, z: -2.4 },
    logoOffsetDesktop: { x: logoX, y: 0.92, z: -2.1 },
    logoOffsetCompact: { x: 0, y: 1.88, z: -2.1 },
    logoScaleDesktop: isFinal ? 0.94 : 0.76,
    logoScaleCompact: isFinal ? 0.54 : 0.48,
    logoExplode: isFinal ? 0 : 0.2 + (index % 5) * 0.13,
    logoTiltY: isFinal ? 0.18 : -logoX * 0.16,
  };
}

export const SANCTUM_STATIONS = STATION_BLUEPRINTS.map((station, index) => ({
  ...station,
  index,
  code: String(index + 1).padStart(2, "0"),
  z: -STATION_SPACING * index,
  ...stationPose(index),
}));

export const MAX_FLIGHT_INDEX = SANCTUM_STATIONS.length - 1;

/** Salles visibles sur le site : les 19 salles de la maquette. */
export const VISIBLE_STATIONS = SANCTUM_STATIONS;

/** Les adresses publiques de la maquette, sanctuaires de l'accueil compris. */
export const DESIGN_ROUTES = Array.from(new Set(SANCTUM_STATIONS.map((station) => station.route)));

export function isDesignRoute(pathname) {
  const clean = pathname && pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  return DESIGN_ROUTES.includes(clean);
}

/** Salle affichée pour une URL : les pages hors maquette retombent sur l'accueil. */
export function visibleStationForRoute(pathname) {
  const index = stationIndexForRoute(pathname);
  return SANCTUM_STATIONS[index] ?? SANCTUM_STATIONS[0];
}

export function stationIndexForRoute(pathname) {
  const clean = pathname && pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  const index = SANCTUM_STATIONS.findIndex((station) => station.route === clean);
  return index >= 0 ? index : 0;
}

/** Index d'une salle à partir de son identifiant (ex. "recrutement"). */
export function stationIndexForId(id) {
  return SANCTUM_STATIONS.findIndex((station) => station.id === id);
}

/** Adresse publique d'une salle. */
export function routeForStation(index) {
  return SANCTUM_STATIONS[index]?.route ?? "/";
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(t) {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
}

function lerpVec3(a, b, t) {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), z: lerp(a.z, b.z, t) };
}

export function sampleFlight(progress, compact) {
  const clamped = Math.max(0, Math.min(MAX_FLIGHT_INDEX, progress));
  const i = Math.min(MAX_FLIGHT_INDEX - 1, Math.floor(clamped));
  const frac = smoothstep(clamped - i);
  const a = SANCTUM_STATIONS[i];
  const b = SANCTUM_STATIONS[i + 1];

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

  // Éclosion des éclats en plein vol, entre deux salles.
  const transitLift = frac <= 0 || frac >= 1 ? 0 : Math.sin(frac * Math.PI) * 0.35;
  const logoExplode = lerp(a.logoExplode, b.logoExplode, frac) + transitLift;
  const logoTiltY = lerp(a.logoTiltY, b.logoTiltY, frac);

  const nearest = Math.round(clamped);
  const activeStation = SANCTUM_STATIONS[nearest];

  return { camera, lookAt, logoPos, logoScale, logoExplode, logoTiltY, activeStation };
}
