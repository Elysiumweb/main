// Garde-fou de fidélité : le vol du sanctuaire doit rester celui de
// 3d-experience-studio (src/three/sanctumFlight.test.ts) — 19 salles, du
// Sanctuaire à La Légion, chaque page publique ayant la sienne.
import {
  DESIGN_ROUTES,
  MAX_FLIGHT_INDEX,
  SANCTUM_STATIONS,
  isDesignRoute,
  sampleFlight,
  stationIndexForId,
  stationIndexForRoute,
} from "./sanctumFlight";

describe("Vol du sanctuaire 3D", () => {
  test("part assemblé du Sanctuaire et se réassemble à l'autel final", () => {
    const start = sampleFlight(0, false);
    const end = sampleFlight(MAX_FLIGHT_INDEX, false);
    expect(start.activeStation.id).toBe("sanctuaire");
    expect(start.logoExplode).toBe(0);
    expect(end.activeStation.id).toBe("recrutement");
    expect(end.logoExplode).toBe(0);
  });

  test("descend physiquement dans les 19 salles", () => {
    const start = sampleFlight(0, false);
    const mid = sampleFlight(9, false);
    const end = sampleFlight(MAX_FLIGHT_INDEX, false);
    expect(mid.camera.z).toBeLessThan(start.camera.z - 50);
    expect(end.camera.z).toBeLessThan(mid.camera.z - 50);
    expect(SANCTUM_STATIONS).toHaveLength(19);
  });

  test("associe chaque adresse publique à sa salle", () => {
    expect(stationIndexForRoute("/")).toBe(0);
    for (const route of [
      "/actus",
      "/medias",
      "/staff",
      "/adversaires",
      "/competitions",
      "/statistiques",
      "/calendrier",
      "/partenaires",
      "/presse",
      "/a-propos",
      "/support",
      "/soutenir",
      "/equipe",
      "/resultats",
      "/boutique",
    ]) {
      expect(SANCTUM_STATIONS[stationIndexForRoute(route)].route).toBe(route);
      expect(isDesignRoute(route)).toBe(true);
    }
    expect(stationIndexForRoute("/recrutement")).toBe(MAX_FLIGHT_INDEX);
  });

  test("n'ouvre la scène que sur les adresses de la maquette", () => {
    expect(DESIGN_ROUTES).toHaveLength(17);
    expect(isDesignRoute("/admin")).toBe(false);
    expect(isDesignRoute("/espace-joueur")).toBe(false);
    expect(stationIndexForId("boutique")).toBe(13);
  });
});
