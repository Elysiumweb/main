// Contenu réel des plaques 3D du sanctuaire (effectif, palmarès).
// Les monolithes de 3d-experience-studio portent des textes de démonstration ;
// ici ils affichent les données Firestore du site dès qu'elles sont disponibles
// et retombent sinon sur le contenu de la maquette (voir SanctumArchitecture).
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import { getElysiumTeamName, getGameShortLabel, isRemovedGame } from "../lib/constants";
import { getEffectiveMatchStatus } from "../lib/matchStatus";
import { getSanctumPosters } from "../data/sanctumContent";
import { useLang } from "../lib/i18n";

const GOLD = "#dbb965";
const EMBER = "#f06a38";
const MAX_ROSTER_SLABS = 4;
const STATUS_ORDER = ["player", "sub", "staff"];

const trim = (text, max) => {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  return clean.length <= max ? clean : `${clean.slice(0, max - 1).trimEnd()}…`;
};

const buildRoster = (members) =>
  members
    .filter((m) => m.status !== "staff" && m.pseudo)
    .sort(
      (a, b) =>
        STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
        (a.pseudo || "").localeCompare(b.pseudo || "")
    )
    .slice(0, MAX_ROSTER_SLABS)
    .map((m) => ({
      eyebrow: `${getGameShortLabel(m.game)} · ${trim(m.ingameRole || "Joueur", 26)}`,
      headline: trim(m.pseudo, 18),
      subline: trim(m.bio || getElysiumTeamName(m.roster), 110),
      accent: m.game === "Rocket League" ? EMBER : GOLD,
    }));

const buildResults = (matches) => {
  const now = Date.now();
  const finished = matches.filter((m) => getEffectiveMatchStatus(m, now) === "finished");
  if (!finished.length) return null;

  const wins = finished.filter((m) => Number(m.scoreUs) > Number(m.scoreThem)).length;
  const winRate = Math.round((wins / finished.length) * 100);
  const next = matches
    .filter((m) => getEffectiveMatchStatus(m, now) === "upcoming")
    .sort((a, b) =>
      `${a.date || ""}T${a.time || "00:00"}`.localeCompare(`${b.date || ""}T${b.time || "00:00"}`)
    )[0];

  const bilan = `${wins} victoire${wins > 1 ? "s" : ""} sur ${finished.length} match${
    finished.length > 1 ? "s" : ""
  }.`;
  return {
    eyebrow: "Saison 2026 · Palmarès",
    headline: `${winRate}% WR`,
    subline: next?.opponentName
      ? `${bilan} Prochain duel : ${trim(next.opponentName, 40)}.`
      : bilan,
    accent: GOLD,
  };
};

/** `null` tant que Firestore n'a rien renvoyé : la scène garde alors la maquette. */
export function useSanctumContent() {
  const [content, setContent] = useState(null);
  const { lang } = useLang();
  // Les affiches 3D suivent la langue du site (textes de la maquette en FR).
  const posters = useMemo(() => getSanctumPosters(lang), [lang]);

  useEffect(() => {
    let members = null;
    let matches = null;
    let cancelled = false;

    const publish = () => {
      if (cancelled || !members || !matches) return;
      setContent({ roster: buildRoster(members), results: buildResults(matches) });
    };
    const listen = (name, apply) => {
      try {
        return onSnapshot(
          collection(db, name),
          (snap) => {
            apply(snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((m) => !isRemovedGame(m.game)));
            publish();
          },
          () => {}
        );
      } catch {
        // Firestore indisponible (configuration absente) : la maquette reste affichée.
        return () => {};
      }
    };

    const unsubRoster = listen("roster", (docs) => {
      members = docs;
    });
    const unsubMatches = listen("matches", (docs) => {
      matches = docs;
    });

    return () => {
      cancelled = true;
      unsubRoster();
      unsubMatches();
    };
  }, []);

  return useMemo(() => ({ ...(content || {}), posters }), [content, posters]);
}
