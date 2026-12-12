// Rail des salles du sanctuaire — portage de 3d-experience-studio
// (src/components/site/SanctumRail.tsx), étendu aux salles du site.
//
// La maquette n'a que 7 salles ; ici le rail marque les 7 salles historiques et
// affiche, sous la salle courante, le titre de la salle où l'on se trouve (les
// 29 autres salles se rejoignent par la navbar, le dock ou le défilement).
import { useLang } from "@/lib/i18n";
import { useSceneControl } from "@/three/SceneContext";
import { MAX_FLIGHT_INDEX, SANCTUM_CHAMBERS } from "@/three/sanctumFlight";
import { chamberCopy } from "@/lib/chamberCopy";

const RAIL_LIMIT = 6;

export function SanctumRail() {
  const { activeStationIndex, flyToStation, inspectMode } = useSceneControl();
  const { t, lang } = useLang();

  if (inspectMode) return null;

  const current = SANCTUM_CHAMBERS[activeStationIndex] ?? SANCTUM_CHAMBERS[0];
  // Les 7 premières salles sont les repères fixes ; la salle courante s'ajoute
  // si elle fait partie des suivantes, pour que le rail montre toujours où l'on
  // est sans devenir une liste de 36 entrées.
  const marks = SANCTUM_CHAMBERS.slice(0, RAIL_LIMIT + 1).map((c) => c.index);
  const withCurrent = marks.includes(current.index) ? marks : [...marks, current.index];

  return (
    <nav
      aria-label={t("sanctum.rail.label")}
      className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex"
    >
      {withCurrent.map((index) => {
        const chamber = SANCTUM_CHAMBERS[index];
        const active = index === current.index;
        return (
          <button
            key={chamber.id}
            type="button"
            onClick={() => flyToStation(index)}
            aria-current={active ? "true" : undefined}
            className="group flex items-center gap-2.5 py-0.5 focus-visible:outline-none"
          >
            <span
              className={`font-label text-[0.6rem] font-semibold uppercase tracking-[0.24em] transition-all duration-300 ${
                active
                  ? "translate-x-0 text-primary opacity-100"
                  : "translate-x-2 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
              }`}
            >
              {chamber.code} · {chamberCopy(chamber, lang).headline}
            </span>
            <span
              className={`block transition-all duration-300 ${
                active
                  ? "h-2.5 w-6 bg-primary shadow-[0_0_12px_oklch(var(--primary)/0.8)]"
                  : "h-1.5 w-2.5 bg-border group-hover:w-4 group-hover:bg-primary/70"
              }`}
            />
          </button>
        );
      })}
      <span className="mt-1 font-label text-[0.55rem] uppercase tracking-[0.24em] text-muted-foreground/70">
        {String(current.index + 1).padStart(2, "0")} / {String(MAX_FLIGHT_INDEX + 1).padStart(2, "0")}
      </span>
    </nav>
  );
}
