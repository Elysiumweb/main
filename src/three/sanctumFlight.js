// Vol du sanctuaire 3D — portage JavaScript de 3d-experience-studio
// (src/three/sanctumFlight.ts). Mêmes stations, mêmes poses caméra/logo.

export const STATION_SPACING = 24;

export const SANCTUM_STATIONS = [
  {
    index: 0,
    id: "sanctuaire",
    route: "/",
    code: "01",
    label: "Sanctuaire",
    z: 0,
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
    route: "/",
    code: "02",
    label: "L'Éclat",
    z: -STATION_SPACING * 1,
    camDesktop: { x: 1.4, y: 0.85, z: -STATION_SPACING * 1 + 9.8 },
    camCompact: { x: 0.35, y: 0.65, z: -STATION_SPACING * 1 + 11 },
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
    route: "/",
    code: "03",
    label: "Les Pôles",
    z: -STATION_SPACING * 2,
    camDesktop: { x: 0, y: 1.05, z: -STATION_SPACING * 2 + 10.8 },
    camCompact: { x: 0, y: 0.85, z: -STATION_SPACING * 2 + 11.8 },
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
    route: "/equipe",
    code: "04",
    label: "L'Équipe",
    z: -STATION_SPACING * 3,
    camDesktop: { x: -1.1, y: 0.7, z: -STATION_SPACING * 3 + 10.4 },
    camCompact: { x: 0, y: 0.6, z: -STATION_SPACING * 3 + 11.5 },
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
    route: "/resultats",
    code: "05",
    label: "Résultats",
    z: -STATION_SPACING * 4,
    camDesktop: { x: 1.15, y: 0.75, z: -STATION_SPACING * 4 + 10.2 },
    camCompact: { x: 0, y: 0.65, z: -STATION_SPACING * 4 + 11.2 },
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
    route: "/boutique",
    code: "06",
    label: "Boutique",
    z: -STATION_SPACING * 5,
    camDesktop: { x: -0.8, y: 0.65, z: -STATION_SPACING * 5 + 10 },
    camCompact: { x: 0, y: 0.55, z: -STATION_SPACING * 5 + 11.2 },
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
    route: "/recrutement",
    code: "07",
    label: "La Légion",
    z: -STATION_SPACING * 6,
    camDesktop: { x: 0, y: 0.5, z: -STATION_SPACING * 6 + 9.4 },
    camCompact: { x: 0, y: 0.45, z: -STATION_SPACING * 6 + 10.6 },
    lookOffset: { x: 0, y: 0.35, z: -2.2 },
    logoOffsetDesktop: { x: 2.35, y: 0.65, z: -1.0 },
    logoOffsetCompact: { x: 0, y: 1.75, z: -1.0 },
    logoScaleDesktop: 0.94,
    logoScaleCompact: 0.54,
    logoExplode: 0,
    logoTiltY: 0.18,
  },
];

export const MAX_FLIGHT_INDEX = SANCTUM_STATIONS.length - 1;

/**
 * Salles visibles sur le site — exactement celles de la maquette :
 * 01 Sanctuaire, 02 L'Éclat, 03 Les Pôles, 04 L'Équipe, 05 Résultats,
 * 06 Boutique, 07 La Légion. Les autres pages du site restent dans le code
 * (routes, back-office, espace joueur) mais ne sont plus liées ni affichées.
 */
export const VISIBLE_STATIONS = SANCTUM_STATIONS;

/** Les cinq adresses de la maquette : accueil, équipe, résultats, boutique,
 *  recrutement. Toute autre page garde sa route mais reste déliée. */
export const DESIGN_ROUTES = ["/", "/equipe", "/resultats", "/boutique", "/recrutement"];

export function isDesignRoute(pathname) {
  const clean = pathname && pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  return DESIGN_ROUTES.includes(clean);
}

/** Salle affichée pour une URL : les pages non liées retombent sur l'accueil. */
export function visibleStationForRoute(pathname) {
  const index = stationIndexForRoute(pathname);
  return SANCTUM_STATIONS[index] ?? SANCTUM_STATIONS[0];
}

export function stationIndexForRoute(pathname) {
  const clean = pathname && pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  if (clean === "/equipe") return 3;
  if (clean === "/resultats") return 4;
  if (clean === "/boutique") return 5;
  if (clean === "/recrutement") return 6;
  return 0;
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

  // Add dramatic mid-flight shard bloom while soaring between stations
  const transitLift = frac <= 0 || frac >= 1 ? 0 : Math.sin(frac * Math.PI) * 0.35;
  const logoExplode = lerp(a.logoExplode, b.logoExplode, frac) + transitLift;
  const logoTiltY = lerp(a.logoTiltY, b.logoTiltY, frac);

  const nearest = Math.round(clamped);
  const activeStation = SANCTUM_STATIONS[nearest];

  return { camera, lookAt, logoPos, logoScale, logoExplode, logoTiltY, activeStation };
}
