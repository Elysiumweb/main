// Scène d'une salle : tout le contenu du site est posé dans le monde 3D.
//
// Sur la maquette, rien n'est « à plat » : le sanctuaire occupe le fond, le logo
// flotte dans la salle et les informations sont des panneaux de verre qui
// accompagnent la caméra. Ce composant transpose exactement ce principe : le
// contenu de chaque page est monté dans un panneau de verre incliné dans la
// perspective de la scène, éclairé par le même or, avec ses équerres gravées.
// Seuls les champs de saisie restent des éléments natifs (un curseur et un
// clavier ne peuvent pas vivre dans un canvas), mais ils sont posés dans le
// même panneau 3D.
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useSceneControl } from "@/three/SceneContext";
import { MAX_FLIGHT_INDEX, SANCTUM_CHAMBERS, chamberIndexForRoute } from "@/three/sanctumFlight";
import { chamberCopy } from "@/lib/chamberCopy";
import { useLang } from "@/lib/i18n";

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Parallaxe douce du panneau : il suit la caméra comme un panneau suspendu. */
function usePanelParallax(ref) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    if (window.matchMedia("(hover: none)").matches) return undefined;

    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth) * 2 - 1;
        const ny = (e.clientY / window.innerHeight) * 2 - 1;
        setTilt({ x: ny * -1.3, y: nx * 1.8 });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return tilt;
}

export function ChamberStage({ children }) {
  const { pathname } = useLocation();
  const { inspectMode, flyToStation, manualExplode, toggleManualExplode } = useSceneControl();
  const { t, lang } = useLang();
  const panelRef = useRef(null);
  const tilt = usePanelParallax(panelRef);
  // La salle affichée est celle de la route : la scène 3D peut mettre quelques
  // images à se charger, le panneau doit déjà porter le bon nom.
  const activeStation = SANCTUM_CHAMBERS[chamberIndexForRoute(pathname)] ?? SANCTUM_CHAMBERS[0];
  const copy = chamberCopy(activeStation, lang);
  // Les flèches du dock partent de la salle de la route (la scène peut encore
  // être en vol) et visent la suivante : le panneau et la caméra restent
  // cohérents même si la 3D n'est pas encore chargée.
  const sceneIndex = activeStation.index;

  // Changer de salle replace le panneau en haut de sa lecture.
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    // `scrollTo` n'existe pas partout (jsdom, navigateurs anciens) : on retombe
    // sur l'affectation directe, le résultat est identique.
    if (typeof el.scrollTo === "function") el.scrollTo({ top: 0, behavior: "auto" });
    else el.scrollTop = 0;
  }, [pathname]);

  return (
    <div className="chamber-stage" data-chamber={activeStation.id}>
      <div className="chamber-hatch" aria-hidden="true" />
      <div className="chamber-deck">
        <div
          className="chamber-panel"
          style={{ "--tilt-x": `${tilt.x}deg`, "--tilt-y": `${tilt.y}deg` }}
        >
          {/* Épaisseur de la dalle : une réplique du panneau reculée dans la
              profondeur, qui donne un vrai volume (tranche métallique) plutôt
              qu'une simple carte à plat. */}
          <div className="chamber-panel__slab" aria-hidden="true" />
          <div className="chamber-panel__frame" aria-hidden="true">
            <span className="chamber-bracket tl" />
            <span className="chamber-bracket tr" />
            <span className="chamber-bracket bl" />
            <span className="chamber-bracket br" />
            <div className="chamber-panel__rail">
              <span className="chamber-panel__code">{activeStation.code}</span>
              <span className="chamber-panel__label">{copy.headline}</span>
            </div>
          </div>

          <div className="chamber-panel__body" ref={panelRef} data-chamber-body>
            <div className="chamber-panel__content">{children}</div>
          </div>

          <div className="chamber-panel__dock">
            <button
              type="button"
              onClick={() => flyToStation(activeStation.index - 1)}
              disabled={sceneIndex <= 0}
              aria-label={t("sanctum.hud.prev")}
              className="chamber-dock-btn"
            >
              <ChevronUp size={14} aria-hidden="true" />
            </button>
            <span className="chamber-dock-count">
              {activeStation.code} / {String(MAX_FLIGHT_INDEX + 1).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => flyToStation(activeStation.index + 1)}
              disabled={sceneIndex >= MAX_FLIGHT_INDEX}
              aria-label={t("sanctum.hud.next")}
              className="chamber-dock-btn"
            >
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            <span className="chamber-dock-sep" aria-hidden="true" />
            <button
              type="button"
              onClick={toggleManualExplode}
              aria-pressed={manualExplode}
              className="chamber-dock-btn chamber-dock-btn--wide"
            >
              {manualExplode ? t("sanctum.hud.assemble") : t("sanctum.hud.explode")}
            </button>
          </div>
        </div>
      </div>
      {inspectMode && <div className="chamber-inspect-veil" aria-hidden="true" />}
    </div>
  );
}

export default ChamberStage;
