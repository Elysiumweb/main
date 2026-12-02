// Visibilité de la piste du sanctuaire (accueil) : le rail, le dock et l'overlay
// n'accompagnent que les 7 stations ; ils s'effacent dès que l'on passe aux
// sections de contenu qui suivent.
import { useEffect, useState } from "react";

export function useSanctumTrack() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const update = () => {
      const track = document.getElementById("sanctum-track");
      if (!track) {
        setVisible(false);
        return;
      }
      setVisible(track.getBoundingClientRect().bottom > window.innerHeight);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return visible;
}
