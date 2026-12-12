// Contexte de pilotage du sanctuaire 3D — portage JavaScript de
// 3d-experience-studio (src/three/SceneContext.tsx).
import { createContext, useCallback, useContext, useRef, useState } from "react";
import { MAX_FLIGHT_INDEX, SANCTUM_STATIONS } from "./sanctumFlight";

const SceneControlContext = createContext(null);

export function SceneControlProvider({ children }) {
  const [inspectMode, setInspectMode] = useState(false);
  const [manualExplode, setManualExplode] = useState(false);
  const [activeStationIndex, setActiveStationIndex] = useState(0);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const pulseRef = useRef(0);
  const lastStationRef = useRef(0);
  // Pilote optionnel : sur l'accueil le vol suit le défilement de la page,
  // donc viser une station revient à y faire défiler la page (voir SceneBackdrop).
  const scrollDriverRef = useRef(null);

  const triggerPulse = useCallback(() => {
    pulseRef.current = 1;
  }, []);

  const toggleInspectMode = useCallback(() => {
    setInspectMode((prev) => !prev);
    pulseRef.current = 0.85;
  }, []);

  const toggleManualExplode = useCallback(() => {
    setManualExplode((prev) => !prev);
    pulseRef.current = 1;
  }, []);

  const syncActiveStation = useCallback((index) => {
    const clamped = Math.max(0, Math.min(MAX_FLIGHT_INDEX, Math.round(index)));
    if (lastStationRef.current !== clamped) {
      lastStationRef.current = clamped;
      setActiveStationIndex(clamped);
    }
  }, []);

  /* Sans boucle de rendu (pas de WebGL), on garde le vol au moins au niveau de
     la salle visée : les panneaux ne dépendent pas du GPU. */

  /* La salle courante est publiée immédiatement (et non seulement par la boucle
     de rendu trois.js) : les panneaux 2D, le rail et le dock doivent suivre même
     quand la scène n'est pas encore montée, ou pas de WebGL du tout. */
  const intentStation = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(MAX_FLIGHT_INDEX, Math.round(index)));
      if (lastStationRef.current !== clamped) {
        lastStationRef.current = clamped;
        setActiveStationIndex(clamped);
      }
    },
    []
  );

  const flyToStation = useCallback(
    (index) => {
      const clamped = Math.max(0, Math.min(MAX_FLIGHT_INDEX, index));
      targetProgressRef.current = clamped;
      currentProgressRef.current = Math.round(clamped);
      intentStation(clamped);
      setInspectMode(false);
      pulseRef.current = 0.7;
      scrollDriverRef.current?.(clamped);
    },
    [intentStation]
  );

  const stepStation = useCallback(
    (delta) => {
      const next = Math.max(
        0,
        Math.min(MAX_FLIGHT_INDEX, Math.round(targetProgressRef.current) + delta)
      );
      targetProgressRef.current = next;
      intentStation(next);
      setInspectMode(false);
      pulseRef.current = 0.6;
      scrollDriverRef.current?.(next);
    },
    [intentStation]
  );

  /* Molette de la scène : on avance dans le vol, et la salle la plus proche est
     publiée tout de suite (la 3D, elle, interpole en douceur vers la cible). */
  const scrollFlight = useCallback(
    (delta) => {
      const next = Math.max(
        0,
        Math.min(MAX_FLIGHT_INDEX, targetProgressRef.current + delta)
      );
      targetProgressRef.current = next;
      intentStation(Math.round(next));
    },
    [intentStation]
  );

  const registerScrollDriver = useCallback((driver) => {
    scrollDriverRef.current = driver;
    return () => {
      if (scrollDriverRef.current === driver) scrollDriverRef.current = null;
    };
  }, []);

  const activeStation = SANCTUM_STATIONS[activeStationIndex] ?? SANCTUM_STATIONS[0];

  return (
    <SceneControlContext.Provider
      value={{
        inspectMode,
        setInspectMode,
        toggleInspectMode,
        manualExplode,
        toggleManualExplode,
        targetProgressRef,
        currentProgressRef,
        activeStationIndex,
        activeStation,
        syncActiveStation,
        flyToStation,
        stepStation,
        scrollFlight,
        pulseRef,
        triggerPulse,
        registerScrollDriver,
      }}
    >
      {children}
    </SceneControlContext.Provider>
  );
}

export function useSceneControl() {
  const ctx = useContext(SceneControlContext);
  if (!ctx) {
    throw new Error("useSceneControl must be used inside SceneControlProvider");
  }
  return ctx;
}

/** Variante sans provider (navbar testée isolément, pages hors scène 3D). */
export function useSceneControlOptional() {
  return useContext(SceneControlContext);
}
