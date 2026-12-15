import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isDesignRoute, SANCTUM_STATIONS, stationIndexForRoute } from "@/three/sanctumFlight";
import { useSceneControl } from "@/three/SceneContext";

/** Adresse de chaque salle, dans l'ordre de la maquette (19 salles). */
const ROUTE_BY_STATION = SANCTUM_STATIONS.map((station) => station.route);

/**
 * Indique si la scène 3D doit être visible pour la route courante.
 *
 * La maquette enrichie donne une salle à chaque page publique ; les pages
 * hors maquette (fiches, espace joueur, admin, mentions légales…) gardent
 * leurs routes et leur mise en page habituelle, sans scène.
 *
 * Elle garde aussi l'URL et la salle synchronisées : à l'arrivée sur une page,
 * la caméra vole vers la salle correspondante ; quand la molette, les flèches
 * ou un glissement font changer de salle, l'URL suit (sans empiler d'historique).
 */
export function useSanctumTrack() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { inspectMode, activeStationIndex, flyToStation } = useSceneControl();
  const routeStation = stationIndexForRoute(pathname);
  const onStation = isDesignRoute(pathname);
  const lastRouteRef = useRef(null);

  // Route → caméra : uniquement quand l'URL change, pour ne pas ramener la
  // caméra en arrière quand l'URL suit la salle (effet suivant).
  useEffect(() => {
    if (!onStation) return;
    if (lastRouteRef.current === pathname) return;
    lastRouteRef.current = pathname;
    flyToStation(routeStation);
  }, [onStation, pathname, routeStation, flyToStation]);

  // Caméra → route : la barre d'adresse reflète la salle courante, comme dans
  // la maquette (chaque salle a son adresse).
  useEffect(() => {
    if (!onStation) return;
    const target = ROUTE_BY_STATION[activeStationIndex];
    if (!target || target === pathname) return;
    lastRouteRef.current = target;
    navigate(target, { replace: true });
  }, [activeStationIndex, onStation, pathname, navigate]);

  return onStation && !inspectMode;
}
