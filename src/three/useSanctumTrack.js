import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { isDesignRoute, stationIndexForRoute } from "@/three/sanctumFlight";
import { useSceneControl } from "@/three/SceneContext";

/**
 * Indique si la scène 3D doit être visible pour la route courante.
 *
 * La maquette n'affiche le sanctuaire que sur ses cinq pages ; les pages
 * historiques du site gardent leurs routes mais restent déliées, sans scène.
 */
export function useSanctumTrack() {
  const { pathname } = useLocation();
  const { inspectMode, flyToStation } = useSceneControl();

  const onStation = isDesignRoute(pathname);

  useEffect(() => {
    if (onStation) flyToStation(stationIndexForRoute(pathname));
  }, [onStation, pathname, flyToStation]);

  return onStation && !inspectMode;
}
