// Enveloppe des pages : le contenu de chaque écran est monté dans une salle du
// sanctuaire 3D (voir ChamberStage). Toutes les pages du site passent par ici,
// sauf l'accueil, qui déroule ses sept salles historiques au défilement.
import { Outlet, useLocation } from "react-router-dom";
import { ChamberStage } from "./ChamberStage";

export function ChamberPage() {
  const { pathname } = useLocation();
  return (
    <ChamberStage>
      {/* La clé est le chemin : changer de salle remonte le contenu de la page,
          comme le fait un changement de route. */}
      <div className="chamber-page" key={pathname}>
        <Outlet />
      </div>
    </ChamberStage>
  );
}

export default ChamberPage;
