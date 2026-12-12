// Scène racine du site — copie de l'AppChrome de 3d-experience-studio
// (src/routes/__root.tsx) : une seule scène plein écran, la navbar, l'overlay
// du sanctuaire, le rail, le dock et les toasts. Aucun défilement : la molette,
// les flèches et le glissement vertical déplacent la caméra entre les salles,
// exactement comme la maquette.
import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { SceneBackdrop } from "./SceneBackdrop";
import { SanctumOverlay } from "./SanctumOverlay";
import { SanctumRail } from "./SanctumRail";
import { SceneHudDock } from "./SceneHudDock";
import { Navbar } from "@/components/Navbar";
import { useSceneControl } from "@/three/SceneContext";
import { MAX_FLIGHT_INDEX, isDesignRoute } from "@/three/sanctumFlight";
import { useLang } from "@/lib/i18n";

export function SanctumStage() {
  const { inspectMode, targetProgressRef, stepStation } = useSceneControl();
  const { t } = useLang();
  const { pathname } = useLocation();
  const design = isDesignRoute(pathname);
  const touchStartY = useRef(null);

  useEffect(() => {
    /* La molette est captée par la scène (et non par la page) : c'est elle qui
       fait avancer la caméra. Les champs de saisie restent utilisables. */
    const onWheel = (e) => {
      if (inspectMode) return;
      const tag = e.target?.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return;
      e.preventDefault();
      const delta = Math.max(-0.45, Math.min(0.45, e.deltaY * 0.0014));
      targetProgressRef.current = Math.max(
        0,
        Math.min(MAX_FLIGHT_INDEX, targetProgressRef.current + delta)
      );
    };

    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        stepStation(1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        stepStation(-1);
      }
    };

    const onTouchStart = (e) => {
      if (inspectMode) return;
      touchStartY.current = e.touches[0]?.clientY ?? null;
    };

    const onTouchEnd = (e) => {
      if (inspectMode || touchStartY.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
      const dy = touchStartY.current - endY;
      touchStartY.current = null;
      if (Math.abs(dy) > 36) stepStation(dy > 0 ? 1 : -1);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [inspectMode, stepStation, targetProgressRef]);

  return (
    <>
      {/* Même cadre que la maquette : h-screen, pas de défilement, le contenu des
          pages reste dans le DOM en lecture seule (SEO / accessibilité). */}
      <div
        id="sanctum-stage"
        className="relative h-[100svh] w-full overflow-hidden bg-background text-foreground"
      >
        <SceneBackdrop dimmed={!design} />
        <Navbar />
        <main id="main-content" tabIndex={-1} className="sr-only">
          <Outlet />
        </main>
        <SanctumOverlay />
        <SanctumRail />
        <SceneHudDock />
        <Toaster
          theme="dark"
          position="bottom-left"
          toastOptions={{
            className: "panel clip-blade-sm text-foreground font-sans",
            style: {
              background: "oklch(var(--card) / 96%)",
              border: "1px solid oklch(var(--primary) / 24%)",
              color: "oklch(var(--foreground))",
              borderRadius: 0,
            },
          }}
        />
        <p className="sr-only">{t("sanctum.stage.a11y")}</p>
      </div>
    </>
  );
}

export default SanctumStage;
