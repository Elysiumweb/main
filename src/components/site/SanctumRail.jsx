// Rail des salles 3D — portage JavaScript de 3d-experience-studio
// (src/components/site/SanctumRail.tsx).
import { useLang } from "@/lib/i18n";
import { useSceneControl } from "@/three/SceneContext";
import { SANCTUM_STATIONS } from "@/three/sanctumFlight";

export function SanctumRail() {
  const { activeStationIndex, flyToStation, inspectMode } = useSceneControl();
  const { t } = useLang();

  if (inspectMode) return null;

  return (
    <nav
      aria-label={t("sanctum.rail.label")}
      className="fixed right-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex"
    >
      {SANCTUM_STATIONS.map((st) => {
        const active = st.index === activeStationIndex;
        return (
          <button
            key={st.id}
            type="button"
            onClick={() => flyToStation(st.index)}
            className="group flex items-center gap-2.5 py-0.5 focus-visible:outline-none"
          >
            <span
              className={`font-label text-[0.62rem] font-semibold uppercase tracking-[0.26em] transition-all duration-300 ${
                active
                  ? "translate-x-0 text-primary opacity-100"
                  : "translate-x-2 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
              }`}
            >
              {st.code} · {t(`sanctum.station.${st.id}`)}
            </span>
            <span
              className={`block transition-all duration-300 ${
                active
                  ? "h-2.5 w-6 bg-primary shadow-[0_0_12px_oklch(0.83_0.125_90/0.8)]"
                  : "h-1.5 w-2.5 bg-border group-hover:w-4 group-hover:bg-primary/70"
              }`}
            />
          </button>
        );
      })}
    </nav>
  );
}
