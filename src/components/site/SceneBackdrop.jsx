// Fond 3D persistant — portage de 3d-experience-studio
// (src/components/site/SceneBackdrop.tsx), branché sur react-router.
//
// La maquette capture la molette pour piloter le vol entre les 7 stations et
// masque le contenu des routes. Ici les pages du site restent de vraies pages
// défilables : sur l'accueil, c'est le défilement de la piste du sanctuaire
// (`#sanctum-track`) qui pilote le vol ; sur les autres routes, la station est
// déduite de l'URL (voir sanctumFlight.stationIndexForRoute).
import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSceneControl } from "@/three/SceneContext";
import {
  MAX_FLIGHT_INDEX,
  SANCTUM_CHAMBERS,
  chamberIndexForRoute,
  navigableChamberNear,
} from "@/three/sanctumFlight";
import { useSanctumContent } from "@/three/useSanctumContent";

const EmblemScene = lazy(() => import("@/three/EmblemScene"));

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Repères des stations du sanctuaire (accueil), en coordonnées document. */
function stationMarks() {
  const nodes = document.querySelectorAll("#sanctum-track [data-station]");
  if (!nodes.length) return null;
  const marks = [];
  nodes.forEach((el) => {
    const index = Number(el.getAttribute("data-station"));
    if (!Number.isFinite(index)) return;
    marks[index] = el.getBoundingClientRect().top + window.scrollY;
  });
  return marks.length ? marks : null;
}

export function SceneBackdrop() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(true);
  const { inspectMode, targetProgressRef, registerScrollDriver } = useSceneControl();
  const content = useSanctumContent();
  const pendingStationRef = useRef(null);
  const previousPathRef = useRef(pathname);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setEnabled(hasWebGL());
  }, []);

  // Le fond 3D est persistant : on coupe le rendu dès que l'onglet passe en
  // arrière-plan (le GPU ne doit pas tourner à vide).
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Mode 360° : la page s'efface pour laisser le logo 3D à nu (comme la maquette,
  // où l'overlay disparaît) et le défilement est verrouillé.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("sanctum-inspect", inspectMode);
    return () => root.classList.remove("sanctum-inspect");
  }, [inspectMode]);

  const scrollToStation = useCallback((index, behavior) => {
    if (index <= 0) {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const marks = stationMarks();
    if (!marks) return;
    const mark = marks[index] ?? marks[marks.length - 1];
    window.scrollTo({ top: mark, behavior });
  }, []);

  // Pilote de navigation : sur l'accueil, viser une salle y fait défiler ; sur
  // une page, viser une salle navigue vers la route correspondante (le vol est
  // pris en charge par l'effet de route plus bas).
  useEffect(() => {
    const driver = (index) => {
      if (window.location.pathname === "/") {
        scrollToStation(index, prefersReducedMotion() ? "auto" : "smooth");
        return;
      }
      if (index === 0) {
        navigate("/");
        return;
      }
      const chamber = SANCTUM_CHAMBERS[index];
      if (!chamber || chamber.route.includes(":") || chamber.route.includes("*")) {
        // Salle sans adresse propre : on vise la plus proche qui en a une.
        const fallback = navigableChamberNear(index, index >= chamberIndexForRoute("/") ? 1 : -1);
        const target = fallback === null ? null : SANCTUM_CHAMBERS[fallback];
        if (target) navigate(target.route);
        return;
      }
      navigate(chamber.route);
    };
    return registerScrollDriver(driver);
  }, [navigate, registerScrollDriver, scrollToStation]);

  // Toutes les pages ont leur salle : la caméra rejoint celle de l'URL.
  useEffect(() => {
    if (pathname === "/") return;
    targetProgressRef.current = chamberIndexForRoute(pathname);
  }, [pathname, targetProgressRef]);

  // Chaque route repart du haut de sa page (le site n'avait pas de remise à
  // zéro du défilement), sauf quand une station de l'accueil est demandée.
  useEffect(() => {
    const previous = previousPathRef.current;
    previousPathRef.current = pathname;
    if (previous === pathname) return;
    if (pathname === "/" && pendingStationRef.current !== null) {
      const index = pendingStationRef.current;
      pendingStationRef.current = null;
      const id = requestAnimationFrame(() =>
        scrollToStation(index, prefersReducedMotion() ? "auto" : "smooth")
      );
      return () => cancelAnimationFrame(id);
    }
    window.scrollTo(0, 0);
  }, [pathname, scrollToStation]);

  // Accueil : le vol suit le défilement de la piste du sanctuaire.
  useEffect(() => {
    if (pathname !== "/") return undefined;

    /* Position du vol = interpolation entre les repères de station : la caméra
       arrive pile sur une salle quand son contenu occupe l'écran, même si les
       sections n'ont pas toutes la même hauteur. */
    const sync = () => {
      const marks = stationMarks();
      if (!marks) return;
      const y = window.scrollY;
      let progress = 0;
      for (let i = marks.length - 1; i >= 0; i -= 1) {
        if (y >= marks[i] - 1) {
          const from = marks[i];
          const to = marks[i + 1];
          progress = to === undefined ? MAX_FLIGHT_INDEX : i + Math.min(1, Math.max(0, (y - from) / Math.max(1, to - from)));
          break;
        }
      }
      targetProgressRef.current = progress;
    };
    const onScroll = () => {
      if (!inspectMode) sync();
    };

    if (!inspectMode) sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname, inspectMode, targetProgressRef]);

  return (
    <div className="fixed inset-0 z-0 bg-background" data-testid="scene-background">
      {enabled && visible && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <EmblemScene pathname={pathname} content={content} />
          </Suspense>
        </SceneErrorBoundary>
      )}
      <div className="veil pointer-events-none absolute inset-0 opacity-65" />
    </div>
  );
}

export default SceneBackdrop;
