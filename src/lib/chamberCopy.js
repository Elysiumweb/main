// Contenu des salles du sanctuaire 3D : texte de la plaque (gravé en texture),
// libellé court pour le rail, description lue par les lecteurs d'écran.
// Les textes « produits » d'une page (titre, intro, CTA) restent dans le DOM
// pour l'accessibilité et le SEO ; ici on ne grave que la signalétique 3D.
import { SANCTUM_CHAMBERS } from "../three/sanctumFlight";

const GOLD = "#dbb965";
const EMBER = "#f06a38";

const CHAMBER_COPY = {
  /* ── Les 7 salles du sanctuaire ───────────────────────────────────── */
  sanctuaire: {
    eyebrow: "Elysium Esport · Est. 2026",
    headline: "Accueil",
    subline: "Le cœur du sanctuaire. Not given. Earned.",
  },
  manifeste: {
    eyebrow: "Le manifeste",
    headline: "Not given.",
    subline: "Earned. Chaque place se gagne dans l'arène.",
    accent: EMBER,
  },
  poles: {
    eyebrow: "Nos deux arènes",
    headline: "EVA · RL",
    subline: "EVA et Rocket League, même écusson, même exigence.",
  },
  equipe: {
    eyebrow: "Effectifs 2026",
    headline: "L'Équipe",
    subline: "Les joueurs qui portent l'obsidienne et l'or divin.",
  },
  resultats: {
    eyebrow: "Saison 2026",
    headline: "Résultats",
    subline: "Scores, palmarès et feuilles de match.",
  },
  boutique: {
    eyebrow: "Official Merch 2026",
    headline: "Boutique",
    subline: "Maillot officiel et manchettes de compétition.",
  },
  recrutement: {
    eyebrow: "La Légion",
    headline: "Rejoindre",
    subline: "Postes ouverts et candidatures spontanées.",
    accent: EMBER,
  },

  /* ── Salles de contenu ────────────────────────────────────────────── */
  staff: {
    eyebrow: "Encadrement",
    headline: "Le Staff",
    subline: "Coachs, analystes et gestion qui tiennent la maison.",
  },
  adversaires: {
    eyebrow: "Adversaires",
    headline: "Les Rivales",
    subline: "Les organisations qui croisent notre route.",
  },
  adversaire: {
    eyebrow: "Face-à-face",
    headline: "Le Duel",
    subline: "Historique des confrontations, joueur par joueur.",
    accent: EMBER,
  },
  joueur: {
    eyebrow: "Fiche joueur",
    headline: "Le Portrait",
    subline: "Rôle, statistiques et parcours du joueur.",
  },
  match: {
    eyebrow: "Feuille de match",
    headline: "La Rencontre",
    subline: "Composition, cartes et score final.",
  },
  actus: {
    eyebrow: "Actualités",
    headline: "Chroniques",
    subline: "Nouvelles de l'organisation et de ses équipes.",
  },
  article: {
    eyebrow: "Article",
    headline: "Le Récit",
    subline: "Une histoire, écrite au fil des saisons.",
  },
  medias: {
    eyebrow: "Médiathèque",
    headline: "La Galerie",
    subline: "Photos, vidéos et temps forts.",
  },
  calendrier: {
    eyebrow: "Agenda",
    headline: "Calendrier",
    subline: "Matchs, entraînements et rendez-vous publics.",
  },
  competitions: {
    eyebrow: "Compétitions",
    headline: "Les Arènes",
    subline: "Les circuits et tournois que nous disputons.",
  },
  statistiques: {
    eyebrow: "Statistiques",
    headline: "Les Chiffres",
    subline: "Victoires, séries et taux de réussite.",
  },
  "a-propos": {
    eyebrow: "À propos",
    headline: "L'Origine",
    subline: "L'histoire, les valeurs et l'ambition Elysium.",
  },
  presse: {
    eyebrow: "Espace presse",
    headline: "La Voix",
    subline: "Kit média, logos et contacts journalistes.",
  },
  support: {
    eyebrow: "Support",
    headline: "Le Secours",
    subline: "Une question, un souci ? L'équipe répond.",
  },
  "suivi-demande": {
    eyebrow: "Suivi",
    headline: "Le Fil",
    subline: "L'état de votre demande, réponse par réponse.",
  },
  partenaires: {
    eyebrow: "Partenaires",
    headline: "Les Alliés",
    subline: "Les marques qui soutiennent le projet.",
  },
  partenaire: {
    eyebrow: "Fiche partenaire",
    headline: "Le Sceau",
    subline: "Le partenariat et ce qu'il rend possible.",
  },
  soutenir: {
    eyebrow: "Mécénat",
    headline: "Soutenir",
    subline: "Chaque contribution nourrit la prochaine victoire.",
    accent: EMBER,
  },
  newsletter: {
    eyebrow: "Newsletter",
    headline: "La Lettre",
    subline: "Les nouvelles Elysium, directement par mail.",
  },
  "newsletter-confirm": {
    eyebrow: "Confirmation",
    headline: "Le Sceau",
    subline: "Un clic et l'inscription est scellée.",
  },
  mentions: {
    eyebrow: "Mentions légales",
    headline: "Le Texte",
    subline: "Éditeur, hébergeur et responsabilités.",
  },
  confidentialite: {
    eyebrow: "Confidentialité",
    headline: "Le Serment",
    subline: "Vos données, ce qu'on en fait, vos droits.",
  },
  cgu: {
    eyebrow: "Conditions d'utilisation",
    headline: "La Règle",
    subline: "Les règles du site et des services Elysium.",
  },
  "hors-ligne": {
    eyebrow: "Hors ligne",
    headline: "La Veille",
    subline: "La connexion reviendra. Elysium reste.",
  },
  introuvable: {
    eyebrow: "Erreur 404",
    headline: "Le Vide",
    subline: "Cette salle n'existe pas — le sanctuaire, si.",
  },

  /* ── Portails ─────────────────────────────────────────────────────── */
  connexion: {
    eyebrow: "Connexion",
    headline: "Le Seuil",
    subline: "Identifiez-vous pour entrer dans le cercle.",
  },
  profil: {
    eyebrow: "Mon profil",
    headline: "Le Miroir",
    subline: "Vos informations, votre avatar, vos préférences.",
  },
  "espace-joueur": {
    eyebrow: "Espace joueur",
    headline: "Le Cercle",
    subline: "Chat, planning, notes et tableau partagé.",
  },
  admin: {
    eyebrow: "Espace officiel",
    headline: "Le Conseil",
    subline: "Rosters, matchs, contenus et modération.",
  },
};


const CHAMBER_COPY_EN = {
  sanctuaire: { eyebrow: "Elysium Esport · Est. 2026", headline: "Home", subline: "The heart of the sanctum. Not given. Earned." },
  manifeste: { eyebrow: "The manifesto", headline: "Not given.", subline: "Earned. Every place is won in the arena.", accent: EMBER },
  poles: { eyebrow: "Our two arenas", headline: "EVA · RL", subline: "EVA and Rocket League, one crest, one standard." },
  equipe: { eyebrow: "2026 rosters", headline: "The Team", subline: "The players who wear obsidian and divine gold." },
  resultats: { eyebrow: "2026 season", headline: "Results", subline: "Scores, track record and match sheets." },
  boutique: { eyebrow: "Official Merch 2026", headline: "Shop", subline: "Official jersey and competition arm warmers." },
  recrutement: { eyebrow: "The Legion", headline: "Join", subline: "Open positions and open applications.", accent: EMBER },
  staff: { eyebrow: "Coaching staff", headline: "The Staff", subline: "Coaches, analysts and management holding the house." },
  adversaires: { eyebrow: "Opponents", headline: "The Rivals", subline: "The organisations that cross our path." },
  adversaire: { eyebrow: "Head to head", headline: "The Duel", subline: "Head-to-head history, player by player.", accent: EMBER },
  joueur: { eyebrow: "Player profile", headline: "The Portrait", subline: "Role, statistics and the player's journey." },
  match: { eyebrow: "Match sheet", headline: "The Encounter", subline: "Line-up, maps and final score." },
  actus: { eyebrow: "News", headline: "Chronicles", subline: "News from the organisation and its teams." },
  article: { eyebrow: "Article", headline: "The Tale", subline: "A story, written across seasons." },
  medias: { eyebrow: "Media library", headline: "The Gallery", subline: "Photos, videos and highlights." },
  calendrier: { eyebrow: "Agenda", headline: "Calendar", subline: "Matches, practice and public events." },
  competitions: { eyebrow: "Competitions", headline: "The Arenas", subline: "The circuits and tournaments we play." },
  statistiques: { eyebrow: "Statistics", headline: "The Numbers", subline: "Wins, streaks and success rates." },
  "a-propos": { eyebrow: "About", headline: "The Origin", subline: "The history, values and ambition of Elysium." },
  presse: { eyebrow: "Press room", headline: "The Voice", subline: "Media kit, logos and press contacts." },
  support: { eyebrow: "Support", headline: "The Aid", subline: "A question, an issue? The team answers." },
  "suivi-demande": { eyebrow: "Tracking", headline: "The Thread", subline: "Your request, reply by reply." },
  partenaires: { eyebrow: "Partners", headline: "The Allies", subline: "The brands backing the project." },
  partenaire: { eyebrow: "Partner profile", headline: "The Seal", subline: "The partnership and what it makes possible." },
  soutenir: { eyebrow: "Patronage", headline: "Support", subline: "Every contribution feeds the next victory.", accent: EMBER },
  newsletter: { eyebrow: "Newsletter", headline: "The Letter", subline: "Elysium news, straight to your inbox." },
  "newsletter-confirm": { eyebrow: "Confirmation", headline: "The Seal", subline: "One click and the subscription is sealed." },
  mentions: { eyebrow: "Legal notice", headline: "The Text", subline: "Publisher, host and responsibilities." },
  confidentialite: { eyebrow: "Privacy", headline: "The Oath", subline: "Your data, what we do with it, your rights." },
  cgu: { eyebrow: "Terms of use", headline: "The Rule", subline: "The rules of the site and Elysium services." },
  "hors-ligne": { eyebrow: "Offline", headline: "The Vigil", subline: "The connection will return. Elysium remains." },
  introuvable: { eyebrow: "Error 404", headline: "The Void", subline: "This room does not exist — the sanctum does." },
  connexion: { eyebrow: "Sign in", headline: "The Threshold", subline: "Identify yourself to enter the circle." },
  profil: { eyebrow: "My profile", headline: "The Mirror", subline: "Your details, avatar and preferences." },
  "espace-joueur": { eyebrow: "Player space", headline: "The Circle", subline: "Chat, planning, notes and shared board." },
  admin: { eyebrow: "Official space", headline: "The Council", subline: "Rosters, matches, content and moderation." },
};

/** Texte gravé sur la plaque d'une salle (repli : son libellé). */
export function chamberCopy(chamber, lang = "fr") {
  const copy = (lang === "en" ? CHAMBER_COPY_EN[chamber?.id] : null) || CHAMBER_COPY[chamber?.id] || {};
  return {
    eyebrow: copy.eyebrow ?? chamber?.eyebrow ?? "",
    headline: copy.headline ?? chamber?.label ?? "",
    subline: copy.subline ?? "",
    accent: copy.accent ?? GOLD,
  };
}

/** Libellé court pour le rail / le dock / les lecteurs d'écran. */
export function chamberLabel(chamber, lang = "fr") {
  return chamberCopy(chamber, lang).headline;
}

export const SANCTUM_CHAMBER_COUNT = SANCTUM_CHAMBERS.length;
