// Dock de pilotage de la scène 3D — portage JavaScript de 3d-experience-studio
// (src/components/site/SceneHudDock.tsx).
import { ChevronDown, ChevronUp, Orbit, Sparkles, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { useSceneControl } from "@/three/SceneContext";
import { MAX_FLIGHT_INDEX } from "@/three/sanctumFlight";

export function SceneHudDock() {
  const {
    inspectMode,
    toggleInspectMode,
    manualExplode,
    toggleManualExplode,
    activeStation,
    activeStationIndex,
    stepStation,
  } = useSceneControl();
  const { t } = useLang();

  return (
    <div className="fixed bottom-3 right-3 z-40 flex flex-col items-end gap-2 sm:bottom-5 sm:right-5">
      {inspectMode && (
        <div className="panel clip-blade-sm px-3.5 py-2 text-right">
          <p className="font-label text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-primary">
            {t("sanctum.hud.drag")}
          </p>
        </div>
      )}
      <div className="panel clip-blade-sm flex items-center gap-1 px-2 py-1.5">
        <div className="flex items-center gap-0.5 pr-1">
          <button
            type="button"
            onClick={() => stepStation(-1)}
            disabled={activeStationIndex <= 0}
            aria-label={t("sanctum.hud.prev")}
            className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-primary disabled:opacity-30"
          >
            <ChevronUp size={15} />
          </button>
          <button
            type="button"
            onClick={() => stepStation(1)}
            disabled={activeStationIndex >= MAX_FLIGHT_INDEX}
            aria-label={t("sanctum.hud.next")}
            className="inline-flex h-8 w-8 items-center justify-center text-muted-foreground transition-colors hover:text-primary disabled:opacity-30"
          >
            <ChevronDown size={15} />
          </button>
        </div>
        <span className="hidden px-2 font-label text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-muted-foreground sm:inline-block">
          {activeStation.code} · {t(`sanctum.station.${activeStation.id}`)}
        </span>
        <span className="h-4 w-px bg-border" aria-hidden="true" />
        <button
          type="button"
          onClick={toggleManualExplode}
          aria-pressed={manualExplode}
          className={`clip-blade-sm inline-flex items-center gap-1.5 px-2.5 py-1.5 font-label text-[0.65rem] font-semibold uppercase tracking-[0.18em] transition-colors ${
            manualExplode
              ? "bg-gold text-primary-foreground"
              : "text-foreground/85 hover:bg-primary/10 hover:text-primary"
          }`}
        >
          <Sparkles size={13} aria-hidden="true" />
          {manualExplode ? t("sanctum.hud.assemble") : t("sanctum.hud.explode")}
        </button>
        <button
          type="button"
          onClick={toggleInspectMode}
          aria-pressed={inspectMode}
          className={`clip-blade-sm inline-flex items-center gap-1.5 px-2.5 py-1.5 font-label text-[0.65rem] font-semibold uppercase tracking-[0.18em] transition-colors ${
            inspectMode
              ? "bg-gold text-primary-foreground"
              : "text-foreground/85 hover:bg-primary/10 hover:text-primary"
          }`}
        >
          {inspectMode ? (
            <>
              <X size={13} aria-hidden="true" /> {t("sanctum.hud.quit")}
            </>
          ) : (
            <>
              <Orbit size={13} aria-hidden="true" /> 360°
            </>
          )}
        </button>
      </div>
    </div>
  );
}
