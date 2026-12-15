// Overlay du sanctuaire — portage JavaScript de 3d-experience-studio
// (src/components/site/SanctumOverlay.tsx). Mêmes panneaux, mêmes positions,
// mêmes classes ; les textes viennent de l'i18n du site et les données de
// Firestore (effectif, matchs, postes ouverts, boutique).
import { ArrowDown, ArrowRight, Check, ExternalLink, PlayCircle, Send, Youtube } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { toast } from "sonner";
import { Button } from "./Button";
import { RiseTitle } from "./MotionPrimitives";
import { db } from "@/lib/firebase";
import { useLang } from "@/lib/i18n";
import {
  DISCORD_INVITE_URL,
  GAMES,
  SOCIALS,
  getElysiumTeamName,
  getGameShortLabel,
  isRemovedGame,
} from "@/lib/constants";
import { fmtDate } from "@/lib/formatters";
import { getEffectiveMatchStatus } from "@/lib/matchStatus";
import { ANALYTICS_EVENTS, trackEvent } from "@/lib/analytics";
import {
  PRODUCT_IMAGE,
  PRODUCT_PRICE,
  PRODUCT_URL,
  WARMERS_IMAGE,
  WARMERS_PRICES,
  WARMERS_URL,
} from "@/lib/shopProducts";
import { useSceneControl } from "@/three/SceneContext";
import { stationIndexForId } from "@/three/sanctumFlight";
import { useSanctumTrack } from "@/three/useSanctumTrack";
import {
  ABOUT_VALUES,
  BRAND_FILES,
  DONATION_USES,
  getPosterCopy,
  PARTNER_TIERS,
} from "@/data/sanctumContent";
import { useSanctumRoom } from "@/hooks/useSanctumRoom";
import {
  CalendarRoom,
  CompetitionsRoom,
  DonateRoom,
  DonateScreen,
  MediaRoom,
  NewsRoom,
  OpponentsRoom,
  PartnersRoom,
  PressRoom,
  StaffRoom,
  StatsRoom,
} from "./SanctumRooms";
import { cn } from "@/lib/utils";

const MAX_PLAYERS = 8;
const MAX_MATCH_ROWS = 4;
const SPONTANEOUS = "__spontaneous__";
const RECRUIT_INDEX = stationIndexForId("recrutement");
const TWITCH_URL = SOCIALS.find((s) => s.icon === "twitch")?.url || "https://www.twitch.tv/elysiumxeva";
const YOUTUBE_URL = SOCIALS.find((s) => s.icon === "youtube")?.url || "https://www.youtube.com/@elysiumfr";

export function SanctumOverlay({ matches: matchesProp = [], members: membersProp = [] }) {
  const { activeStation, inspectMode, flyToStation } = useSceneControl();
  const { t, lang } = useLang();
  // Les petites fenêtres affichent les données réelles du site : effectif et
  // matchs pour tout le sanctuaire, plus la collection de la salle courante.
  const room = useSanctumRoom(activeStation.id);
  const matches = room.matches || matchesProp;
  const members = room.roster || membersProp;
  const inSanctum = useSanctumTrack();
  // Comme la maquette : le panneau affiché suit la salle où se trouve la caméra.
  // Sur l'accueil, la molette traverse donc les 7 salles (Sanctuaire, L'Éclat,
  // Les Pôles, L'Équipe, Résultats, Boutique, La Légion) ; la route ne fait que
  // poser la caméra au bon endroit à l'arrivée.
  const shown = activeStation;
  const [teamFilter, setTeamFilter] = useState("all");
  const [shopIdx, setShopIdx] = useState(0);
  const [positions, setPositions] = useState([]);
  const [pseudo, setPseudo] = useState("");
  const [discord, setDiscord] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    return onSnapshot(
      collection(db, "positions"),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((p) => p.open !== false && p.title && !isRemovedGame(p.game));
        list.sort((a, b) => (a.deadline || "9999-12-31").localeCompare(b.deadline || "9999-12-31"));
        setPositions(list);
      },
      () => {}
    );
  }, []);

  const players = useMemo(() => {
    const list = members.filter((m) => m.status !== "staff" && m.pseudo);
    list.sort((a, b) => (a.pseudo || "").localeCompare(b.pseudo || ""));
    return teamFilter === "all" ? list : list.filter((p) => p.game === teamFilter);
  }, [members, teamFilter]);

  const matchRows = useMemo(() => {
    const now = Date.now();
    const key = (m) => `${m.date || ""}T${m.time || "00:00"}`;
    const upcoming = matches
      .filter((m) => getEffectiveMatchStatus(m, now) === "upcoming")
      .sort((a, b) => key(a).localeCompare(key(b)));
    const finished = matches
      .filter((m) => getEffectiveMatchStatus(m, now) === "finished")
      .sort((a, b) => key(b).localeCompare(key(a)));
    return [...upcoming.slice(0, 2), ...finished.slice(0, MAX_MATCH_ROWS)].slice(0, MAX_MATCH_ROWS);
  }, [matches]);

  const shopItems = useMemo(
    () => [
      {
        id: "jersey-2026",
        tab: t("sanctum.shop.jersey"),
        image: PRODUCT_IMAGE,
        name: t("shop.productName"),
        price: PRODUCT_PRICE,
        features: [t("shop.feature.fabric"), t("shop.feature.made")],
        url: PRODUCT_URL,
        cta: t("shop.buy"),
      },
      {
        id: "manchettes-2026",
        tab: t("sanctum.shop.sleeves"),
        image: WARMERS_IMAGE,
        name: t("shop.manchettes.name"),
        price: WARMERS_PRICES.map((o) => o.price).join(" · "),
        features: WARMERS_PRICES.map((o) => `${t(o.labelKey)} — ${o.price}`),
        url: WARMERS_URL,
        cta: t("shop.manchettes.buy"),
      },
    ],
    [t]
  );
  const item = shopItems[shopIdx] ?? shopItems[0];
  // Affiche éditoriale de la salle (actus, médias, staff, partenaires…) :
  // même contenu que les monolithes 3D et que la maquette.
  const poster = getPosterCopy(shown.id, lang);
  // Salle Soutenir : petite affiche à gauche + grand écran de don à droite.
  const isDonateRoom = shown.id === "soutenir";
  const roleValue = role || positions[0]?.title || SPONTANEOUS;
  const roleLabel = roleValue === SPONTANEOUS ? t("sanctum.recruit.role.spontaneous") : roleValue;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!pseudo.trim() || !discord.trim() || message.trim().length < 15) {
      setError(t("sanctum.recruit.error"));
      return;
    }
    setError("");
    // Comme la maquette : le panneau confirme sur place et renvoie vers Discord.
    // La candidature complète (âge, consentement, anti-spam) se dépose depuis la
    // page /recrutement, qui reste dans le code.
    setSubmitted(true);
    trackEvent(ANALYTICS_EVENTS.RECRUIT_CLICK, { source: "home_sanctum_recruit" });
    toast.success(t("sanctum.recruit.toast"));
  };

  if (inspectMode) return null;

  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-4 pb-16 pt-20 transition-opacity duration-300 sm:px-8 sm:pb-20 md:justify-center",
        inSanctum ? "opacity-100" : "pointer-events-none invisible opacity-0"
      )}
    >
      <div className="mx-auto w-full max-w-7xl">
        {/* 01 · SANCTUAIRE */}
        {shown.id === "sanctuaire" && (
          <div key="sanctuaire" className="pointer-events-auto max-w-xl" data-testid="home-hero">
            <p className="eyebrow mb-3 sm:mb-4">{t("sanctum.eyebrow")}</p>
            <h1 className="whitespace-nowrap font-display text-[clamp(2.6rem,6.4vw,5.5rem)] font-black uppercase leading-[0.88]">
              <RiseTitle text="ELYSIUM" className="text-gold" />
            </h1>
            <p
              className="mt-3 font-display text-sm font-semibold uppercase tracking-[0.38em] text-primary sm:mt-4 sm:text-xl"
              data-testid="home-tagline"
            >
              {t("home.tagline")}
            </p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              {t("sanctum.hero.sub")}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              {/* Accueil de la maquette : « Explorer l'univers 3D » fait voler la
                  caméra, « Nous rejoindre » saute à la salle recrutement. */}
              <Button
                variant="gold"
                size="md"
                data-testid="home-cta-explore"
                onClick={() => flyToStation(1)}
              >
                {t("sanctum.hero.explore")} <ArrowDown size={15} aria-hidden="true" />
              </Button>
              <Button
                variant="frame"
                size="md"
                data-testid="home-cta-join"
                onClick={() => {
                  flyToStation(RECRUIT_INDEX);
                  trackEvent(ANALYTICS_EVENTS.RECRUIT_CLICK, { source: "home_hero" });
                }}
              >
                {t("home.cta.join")}
              </Button>
            </div>
          </div>
        )}

        {/* 02 · L'ÉCLAT (MANIFESTE) */}
        {shown.id === "manifeste" && (
          <div key="manifeste" className="pointer-events-auto ml-auto max-w-lg">
            <div className="panel clip-blade p-6 sm:p-8">
              <p className="eyebrow mb-2">02 · {t("home.manifesto.title")}</p>
              <h2 className="font-display text-2xl font-black uppercase leading-tight sm:text-4xl">
                Not given. <span className="text-gold">Earned.</span>
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {t("home.manifesto.text")}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="gold" size="sm" onClick={() => flyToStation(2)}>
                  {t("sanctum.manifesto.cta")} <ArrowRight size={14} aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* 03 · LES PÔLES */}
        {shown.id === "poles" && (
          <div key="poles" className="pointer-events-auto mx-auto mt-auto max-w-2xl md:mt-64">
            <div className="panel clip-blade-sm flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow">03 · {t("sanctum.poles.eyebrow")}</p>
                <p className="mt-1 font-display text-base font-bold uppercase text-foreground sm:text-lg">
                  EVA · {t("home.games.eva.short")} &amp; Rocket League
                </p>
              </div>
              <Button variant="gold" size="sm" onClick={() => flyToStation(stationIndexForId("equipe"))}>
                {t("sanctum.poles.cta")} <ArrowRight size={14} aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}

        {/* 04 · L'ÉQUIPE */}
        {shown.id === "equipe" && (
          <div key="equipe" className="pointer-events-auto max-w-2xl md:mt-52">
            <div className="panel clip-blade p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">04 · {t("sanctum.team.eyebrow")}</p>
                  <h2 className="font-display text-xl font-black uppercase text-foreground sm:text-2xl">
                    {t("sanctum.team.title")}
                  </h2>
                </div>
                <div className="flex gap-1.5">
                  {["all", ...GAMES].map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setTeamFilter(tab)}
                      className={`clip-blade-sm px-3 py-1.5 font-label text-[0.65rem] font-semibold uppercase tracking-[0.2em] transition-colors ${
                        teamFilter === tab
                          ? "bg-gold text-primary-foreground"
                          : "border border-border text-muted-foreground hover:text-primary"
                      }`}
                    >
                      {tab === "all" ? t("sanctum.team.all") : getGameShortLabel(tab)}
                    </button>
                  ))}
                </div>
              </div>
              {players.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">{t("sanctum.team.empty")}</p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {players.slice(0, MAX_PLAYERS).map((p) => (
                    <Link
                      key={p.id}
                      to={`/equipe/${p.id}`}
                      className="border border-border/70 bg-background/60 p-3 transition-colors hover:border-primary/60"
                      data-testid={`sanctum-player-${p.id}`}
                    >
                      <p className="font-label text-[0.6rem] uppercase tracking-[0.22em] text-primary">
                        {getGameShortLabel(p.game)}
                      </p>
                      <p className="mt-0.5 font-display text-sm font-bold uppercase text-foreground">
                        {p.pseudo}
                      </p>
                      <p className="text-xs text-muted-foreground">{p.ingameRole || "—"}</p>
                    </Link>
                  ))}
                </div>
              )}
              <Link
                to="/equipe?plein=1"
                className="mt-4 inline-flex items-center gap-1.5 font-label text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-primary hover:underline"
              >
                {t("sanctum.room.all")} <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {/* 05 · RÉSULTATS */}
        {shown.id === "resultats" && (
          <div key="resultats" className="pointer-events-auto max-w-lg">
            <div className="panel clip-blade p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="eyebrow">05 · {t("sanctum.results.eyebrow")}</p>
                  <h2 className="font-display text-xl font-black uppercase text-foreground sm:text-2xl">
                    {t("sanctum.results.title")}
                  </h2>
                </div>
                <a
                  href={TWITCH_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent(ANALYTICS_EVENTS.LIVE_CLICK, { source: "home_sanctum", platform: "twitch" })}
                  className="inline-flex items-center gap-1.5 font-label text-xs uppercase tracking-[0.2em] text-primary hover:underline"
                >
                  <PlayCircle size={14} aria-hidden="true" /> {t("sanctum.results.live")}
                </a>
              </div>
              {matchRows.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">{t("sanctum.results.empty")}</p>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {matchRows.map((m) => {
                    const finished = getEffectiveMatchStatus(m) === "finished";
                    return (
                      <Link
                        key={m.id}
                        to={`/resultats/${m.id}`}
                        className="flex items-center justify-between gap-3 border border-border/60 bg-background/65 px-3.5 py-2.5 transition-colors hover:border-primary/60"
                        data-testid={`sanctum-match-${m.id}`}
                      >
                        <div className="min-w-0">
                          <p className="font-label text-[0.6rem] uppercase tracking-[0.22em] text-primary">
                            {getGameShortLabel(m.game)} · {m.competition || "—"}
                          </p>
                          <p className="truncate font-display text-xs font-bold text-foreground sm:text-sm">
                            {getElysiumTeamName(m.roster)} vs {m.opponentName || "TBD"}
                          </p>
                        </div>
                        {finished ? (
                          <span className="shrink-0 font-display text-sm font-black text-victory">
                            {m.scoreUs}—{m.scoreThem}
                          </span>
                        ) : (
                          <span className="shrink-0 font-label text-[0.62rem] font-bold uppercase tracking-[0.2em] text-primary">
                            {fmtDate(m.date, lang)}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
              <Link
                to="/resultats?plein=1"
                className="mt-3 inline-flex items-center gap-1.5 font-label text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-primary hover:underline"
              >
                {t("sanctum.room.all")} <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {/* 06 · BOUTIQUE */}
        {shown.id === "boutique" && (
          <div key="boutique" className="pointer-events-auto ml-auto max-w-lg">
            <div className="panel clip-blade p-5 sm:p-7">
              <div className="flex items-center justify-between gap-2">
                <p className="eyebrow">06 · {t("sanctum.shop.eyebrow")}</p>
                <div className="flex gap-1.5">
                  {shopItems.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setShopIdx(idx)}
                      className={`clip-blade-sm px-2.5 py-1 font-label text-[0.62rem] font-semibold uppercase tracking-[0.2em] ${
                        shopIdx === idx
                          ? "bg-gold text-primary-foreground"
                          : "border border-border text-muted-foreground hover:text-primary"
                      }`}
                    >
                      {s.tab}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-24 w-24 shrink-0 border border-border/60 bg-background/80 object-contain p-1.5 sm:h-28 sm:w-28"
                />
                <div>
                  <h2 className="font-display text-lg font-black uppercase text-foreground sm:text-xl">
                    {item.name}
                  </h2>
                  <p className="mt-1 font-display text-lg font-black text-primary">{item.price}</p>
                  <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                    {item.features.slice(0, 2).map((f) => (
                      <li key={f} className="flex items-center gap-1.5">
                        <Check size={12} className="shrink-0 text-primary" aria-hidden="true" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <Button variant="gold" size="sm" asChild>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="home-shop-link"
                    onClick={() => trackEvent(ANALYTICS_EVENTS.MERCH_CLICK, { source: "home_sanctum_shop", product: item.id })}
                  >
                    {item.cta} <ExternalLink size={13} aria-hidden="true" />
                  </a>
                </Button>
                <span className="text-[0.7rem] text-muted-foreground">{t("sanctum.shop.partner")}</span>
              </div>
            </div>
          </div>
        )}

        {/* SALLES ÉDITORIALES — l'affiche de chaque salle de la maquette */}
        {poster && shown.id !== "manifeste" && (
          <div
            key={shown.id}
            className={cn(
              "pointer-events-auto",
              // La salle Soutenir garde sa petite affiche à gauche et pose
              // l'écran de don, large, sur la droite.
              isDonateRoom
                ? "flex w-full max-h-[calc(100svh-9rem)] flex-col gap-5 overflow-y-auto pr-1 lg:flex-row lg:items-start"
                : "max-w-lg"
            )}
          >
            <div className={cn("panel clip-blade p-5 sm:p-7", isDonateRoom && "w-full max-w-lg")}>
              <p className="eyebrow">
                {shown.code} · {poster.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-xl font-black uppercase text-foreground sm:text-3xl">
                {t(`sanctum.station.${shown.id}`)}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {poster.subline}
              </p>

              {/* Chaque salle montre ses informations réelles, cliquables vers
                  la page 2D correspondante (fiche ou page complète). */}
              {shown.id === "actus" && <NewsRoom articles={room.articles || []} />}
              {shown.id === "medias" && <MediaRoom media={room.media || []} />}
              {shown.id === "staff" && <StaffRoom roster={members} max={6} />}
              {shown.id === "adversaires" && (
                <OpponentsRoom matches={matches} opponents={room.opponents || []} />
              )}
              {shown.id === "competitions" && (
                <CompetitionsRoom competitions={room.competitions || []} />
              )}
              {shown.id === "statistiques" && <StatsRoom matches={matches} />}
              {shown.id === "calendrier" && (
                <CalendarRoom events={room.communityEvents || []} matches={matches} />
              )}

              {shown.id === "partenaires" && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {PARTNER_TIERS.map((tier) => (
                    <div key={tier.id} className="border border-border/70 bg-background/60 p-2.5">
                      <p className="font-label text-[0.6rem] uppercase tracking-[0.22em] text-primary">
                        {tier.label}
                      </p>
                      <p className="font-display text-xs font-bold text-foreground sm:text-sm">
                        {tier.price}
                      </p>
                      <p className="text-[0.65rem] text-muted-foreground">
                        {lang === "en" ? tier.en.engagement : tier.engagement}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {shown.id === "partenaires" && (
                <PartnersRoom partners={room.partners || []} max={4} />
              )}

              {shown.id === "a-propos" && (
                <ul className="mt-4 space-y-2">
                  {ABOUT_VALUES.map((value) => (
                    <li
                      key={value.title}
                      className="border-l border-primary/50 pl-3 text-xs text-muted-foreground"
                    >
                      <span className="font-display font-bold uppercase text-foreground">
                        {value.title}
                      </span>{" "}
                      — {lang === "en" ? value.en : value.text}
                    </li>
                  ))}
                </ul>
              )}

              {shown.id === "soutenir" && <DonateRoom uses={DONATION_USES} />}

              {shown.id === "support" && (
                <div className="mt-5">
                  <Button variant="discord" size="sm" asChild>
                    <a
                      href={DISCORD_INVITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent(ANALYTICS_EVENTS.DISCORD_CLICK, { source: "sanctum_support" })
                      }
                    >
                      {t("sanctum.poster.supportCta")} <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </Button>
                  <Link
                    to="/support?plein=1"
                    className="mt-3 inline-flex items-center gap-1.5 font-label text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-primary hover:underline"
                  >
                    {t("sanctum.room.all")} <ArrowRight size={12} aria-hidden="true" />
                  </Link>
                </div>
              )}

              {shown.id === "presse" && <PressRoom files={BRAND_FILES} />}
            </div>

            {/* Écran de don : grand panneau à droite de la petite affiche — il
                prend toute la largeur restante de l'overlay (max-w-7xl). */}
            {isDonateRoom && (
              <div className="w-full lg:min-w-0 lg:flex-1">
                <DonateScreen />
              </div>
            )}
          </div>
        )}

        {/* 07 · LA LÉGION (RECRUTEMENT & COMMUNAUTÉ) */}
        {shown.id === "recrutement" && (
          <div key="recrutement" className="pointer-events-auto max-w-lg">
            <div className="panel clip-blade p-5 sm:p-6">
              <p className="eyebrow">07 · {t("sanctum.recruit.eyebrow")}</p>
              <h2 className="mt-1 font-display text-xl font-black uppercase text-foreground sm:text-2xl">
                {t("sanctum.recruit.title")}
              </h2>
              <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={pseudo}
                    onChange={(e) => setPseudo(e.target.value)}
                    placeholder={t("sanctum.recruit.pseudo")}
                    aria-label={t("sanctum.recruit.pseudo")}
                    className="w-full border border-input bg-background/75 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    value={discord}
                    onChange={(e) => setDiscord(e.target.value)}
                    placeholder={t("sanctum.recruit.discord")}
                    aria-label={t("sanctum.recruit.discord")}
                    className="w-full border border-input bg-background/75 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <select
                  value={roleValue}
                  onChange={(e) => setRole(e.target.value)}
                  aria-label={t("sanctum.recruit.role")}
                  className="w-full border border-input bg-background/90 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                >
                  {positions.map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                  <option value={SPONTANEOUS}>{t("sanctum.recruit.role.spontaneous")}</option>
                </select>
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("sanctum.recruit.message")}
                  aria-label={t("sanctum.recruit.message")}
                  className="w-full border border-input bg-background/75 px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
                {error && <p className="text-xs text-destructive">{error}</p>}
                {submitted && !error && (
                  <p className="text-xs text-victory">
                    {t("sanctum.recruit.thanks")
                      .replace("{pseudo}", pseudo.trim())
                      .replace("{role}", roleLabel)}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Button type="submit" variant="gold" size="sm">
                    {t("sanctum.recruit.submit")} <Send size={13} aria-hidden="true" />
                  </Button>
                  <Button variant="discord" size="sm" asChild>
                    <a
                      href={DISCORD_INVITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => trackEvent(ANALYTICS_EVENTS.DISCORD_CLICK, { source: "home_sanctum_recruit" })}
                    >
                      Discord <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </Button>
                  <Button variant="frame" size="sm" asChild>
                    <a href={YOUTUBE_URL} target="_blank" rel="noopener noreferrer">
                      <Youtube size={13} aria-hidden="true" /> YT
                    </a>
                  </Button>
                </div>
              </form>
              <div className="mt-4 flex flex-wrap gap-3 border-t border-border/50 pt-3 font-label text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground">
                {SOCIALS.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-primary"
                  >
                    {s.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SanctumOverlay;
