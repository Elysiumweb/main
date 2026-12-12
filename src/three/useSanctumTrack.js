// Visibilité de la piste du sanctuaire (accueil) : le rail, le dock et l'overlay
// n'accompagnent que les 7 stations ; ils s'effacent dès que l'on passe aux
// sections de contenu qui suivent.
import { useEffect, useState } from "react";

export function useSanctumTrack() {
  // Hors accueil, il n'y a pas de piste : la valeur initiale doit donc dire
  // « visible » tant que l'effet n'a pas conclu (le rail/dock des autres pages
  // n'attend pas le premier cycle de rendu).
  const onHome = typeof window !== "undefined" && window.location.pathname === "/";
  const [visible, setVisible] = useState(onHome);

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
