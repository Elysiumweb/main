// Données des salles du sanctuaire — chaque petite fenêtre montre les
// informations réelles du site (Firestore), comme les pages 2D qu'elle ouvre.
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";

/**
 * Collections écoutées par salle. On ne s'abonne qu'à la salle affichée pour
 * ne pas multiplier les écoutes Firestore sur tout le site.
 */
const BASE_COLLECTIONS = ["roster", "matches"];

const ROOM_COLLECTIONS = {
  actus: ["articles"],
  medias: ["media"],
  equipe: ["roster"],
  staff: ["roster"],
  resultats: ["matches"],
  adversaires: ["matches", "opponents"],
  competitions: ["competitions"],
  statistiques: ["matches"],
  calendrier: ["communityEvents", "matches"],
  partenaires: ["partners"],
};

/**
 * Renvoie les documents de la salle courante, indexés par nom de collection.
 * `{}` tant que rien n'est arrivé (ou pour les salles sans données).
 */
export function useSanctumRoom(stationId) {
  const [data, setData] = useState({});

  useEffect(() => {
    const names = Array.from(
      new Set([...BASE_COLLECTIONS, ...(ROOM_COLLECTIONS[stationId] || [])])
    );
    setData({});
    if (!names.length) return undefined;

    const unsubs = names.map((name) => {
      try {
        return onSnapshot(
          collection(db, name),
          (snap) => {
            const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
            setData((prev) => ({ ...prev, [name]: docs }));
          },
          () => {
            // Firestore indisponible : la salle garde son affiche seule.
          }
        );
      } catch {
        return () => {};
      }
    });

    return () => unsubs.forEach((unsub) => unsub());
  }, [stationId]);

  return data;
}

export default useSanctumRoom;
