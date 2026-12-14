// Fond 3D persistant — copie de 3d-experience-studio
// (src/components/site/SceneBackdrop.tsx), branché sur react-router.
//
// Comme la maquette : une seule scène plein écran, sur toutes les pages, pour
// toute la vie de l'application. La scène ne se démonte jamais lors d'un
// changement de route, le logo 3D reste donc en place pendant le vol.
import { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSceneControl } from "@/three/SceneContext";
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

export function SceneBackdrop({ dimmed = false }) {
  const { pathname } = useLocation();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(true);
  const { inspectMode } = useSceneControl();
  const content = useSanctumContent();
  const hostRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setEnabled(hasWebGL());
  }, []);

  // Le rendu est suspendu quand l'onglet passe en arrière-plan : la scène est
  // persistante, le GPU ne doit pas tourner à vide.
  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const update = () => setVisible(!document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Mode 360° : le contenu s'efface, le logo 3D reste seul et reçoit les gestes.
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("sanctum-inspect", inspectMode);
    return () => root.classList.remove("sanctum-inspect");
  }, [inspectMode]);

  return (
    <div
      ref={hostRef}
      className="pointer-events-none fixed inset-0 z-0 bg-background"
      data-testid="scene-background"
      // La scène écoute les glissements en mode 360° : elle doit être la cible
      // du pointeur, sinon seuls les panneaux superposés le seraient. Sur les
      // pages déliées, le 360° n'existe pas : la page reste cliquable.
      style={{ pointerEvents: inspectMode && !dimmed ? "auto" : "none" }}
    >
      {enabled && visible && (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <EmblemScene pathname={pathname} content={content} />
          </Suspense>
        </SceneErrorBoundary>
      )}
      {/* Pages déliées : la scène reste en toile de fond, voilée. */}
      {dimmed && <div className="absolute inset-0 z-0 bg-background/80 backdrop-blur-sm" />}
      <div className="veil pointer-events-none absolute inset-0 opacity-65" />
    </div>
  );
}

export default SceneBackdrop;
