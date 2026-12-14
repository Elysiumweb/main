import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { Menu, X, Shield, LogOut, Gamepad2, Search, ChevronDown, User, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLang } from "../lib/i18n";
import { NotificationsBell } from "./NotificationsBell";
import { ANALYTICS_EVENTS, trackEvent } from "../lib/analytics";
import { cn } from "../lib/utils";
import { useSceneControlOptional } from "../three/SceneContext";
import { MAX_FLIGHT_INDEX, routeForStation, stationIndexForId } from "../three/sanctumFlight";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "./ui/dropdown-menu";

/* ---------- Design primitives (ELYSIUM: obsidian + divine gold) ---------- */

/** Bladed gold CTA — same look as the primary button of the design system. */
const goldBtnCls =
  "inline-flex items-center justify-center gap-2 clip-blade-sm bg-gold font-display text-xs font-bold uppercase tracking-widest text-primary-foreground px-4 min-h-[44px] transition-shadow duration-200 hover:shadow-[0_0_20px_oklch(var(--primary)/0.45)]";

const iconBtnCls =
  "inline-flex items-center justify-center border border-border/40 text-muted-foreground hover:text-primary hover:border-primary/60 transition-colors duration-200 w-11 h-11 min-w-[44px] min-h-[44px] clip-blade-sm";

const navLinkCls = ({ isActive }) =>
  cn(
    "group relative font-label text-xs font-semibold uppercase tracking-[0.24em] min-h-[44px] flex items-center transition-colors duration-200",
    isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
  );

const mobileLinkCls = ({ isActive }) =>
  cn(
    "flex items-baseline gap-4 border-b border-border/20 py-3.5 font-display text-lg font-bold uppercase transition-colors min-h-[44px]",
    isActive ? "text-primary" : "text-foreground hover:text-primary"
  );

export const UserAvatar = ({ src, name, className = "h-8 w-8" }) => {
  const [err, setErr] = useState(false);
  const initials = (name || "U")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("") || "E";

  if (!src || err) {
    return (
      <div className={cn(className, "rounded-full bg-secondary border border-primary/40 flex items-center justify-center text-xs font-display font-bold text-primary select-none shrink-0")} aria-hidden="true">
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name || "Avatar"}
      onError={() => setErr(true)}
      className={cn(className, "rounded-full object-cover border border-primary/40 shrink-0")}
    />
  );
};

/**
 * En-tête du site — la maquette 3D : les cinq salles (Sanctuaire, Pôles,
 * Équipe, Résultats, Boutique), « Nous rejoindre », puis un pavé mobile qui
 * reprend exactement les mêmes entrées. Un lien de salle fait d'abord voler la
 * caméra, puis change de route.
 *
 * Les pages historiques du site (actus, calendrier, support, partenaires,
 * espace joueur, admin…) gardent leurs routes : elles ne sont plus liées ici.
 */
export const Navbar = () => {
  const { user, profile, hasPlayerAccess, isOfficial, role, displayName, logout } = useAuth();
  const { t, lang, toggle } = useLang();
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const navigate = useNavigate();
  // Contexte optionnel : la navbar est aussi rendue hors du provider (tests).
  const scene = useSceneControlOptional();

  const photoUrl = profile?.photoURL || user?.photoURL || "";

  // La maquette enrichie : cinq salles en tête de nav, le reste dans
  // « Découvrir ». Chaque entrée fait voler la caméra puis pose l'URL.
  const principalLinks = [
    { id: "sanctuaire", key: "sanctum.nav.accueil" },
    { id: "equipe", key: "sanctum.nav.equipe" },
    { id: "resultats", key: "sanctum.nav.resultats" },
    { id: "actus", key: "sanctum.nav.actus" },
    { id: "calendrier", key: "sanctum.nav.calendrier" },
  ].map(({ id, key }) => {
    const index = stationIndexForId(id);
    return { id, index, to: routeForStation(index), label: t(key), testId: id === "sanctuaire" ? "home" : id };
  });

  const discoverLinks = [
    { id: "medias", key: "sanctum.nav.medias" },
    { id: "boutique", key: "sanctum.nav.boutique" },
    { id: "competitions", key: "sanctum.nav.competitions" },
    { id: "statistiques", key: "sanctum.nav.statistiques" },
    { id: "adversaires", key: "sanctum.nav.adversaires" },
    { id: "staff", key: "sanctum.nav.staff" },
    { id: "a-propos", key: "sanctum.nav.apropos" },
    { id: "presse", key: "sanctum.nav.presse" },
    { id: "partenaires", key: "sanctum.nav.partenaires" },
    { id: "support", key: "sanctum.nav.support" },
    { id: "soutenir", key: "sanctum.nav.soutenir" },
  ].map(({ id, key }) => {
    const index = stationIndexForId(id);
    return { id, index, to: routeForStation(index), label: t(key) };
  });

  const recruitIndex = stationIndexForId("recrutement");

  /* Vol vers la salle puis navigation, comme la maquette. */
  const goToStation = (index, to) => {
    scene?.flyToStation?.(index);
    setOpen(false);
    setMoreOpen(false);
    navigate(to);
  };

  const openSearch = (e) => {
    e.preventDefault();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true }));
  };

  // Verre dépoli dès que la page bouge — même comportement que la maquette.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Esc") setOpen(false);
    };
    const handleClickOutside = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [open]);

  const activeStationIndex = scene?.activeStationIndex ?? null;
  const inspectMode = !!scene?.inspectMode;
  const progress =
    activeStationIndex === null ? 0 : (activeStationIndex / Math.max(1, MAX_FLIGHT_INDEX)) * 100;
  const discoverActive = discoverLinks.some((l) => l.index === activeStationIndex);

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-border/40 transition-[background-color,backdrop-filter,opacity] duration-400",
        inspectMode ? "opacity-25 hover:opacity-100" : "opacity-100",
        scrolled ? "bg-background/70 backdrop-blur-xl" : "bg-background/55 backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-18 sm:px-8">
        <Link
          to="/"
          data-testid="nav-logo-link"
          aria-label="Elysium — Accueil"
          onClick={() => scene?.flyToStation?.(0)}
          className="flex min-h-[44px] shrink-0 items-center gap-3"
        >
          <img src="/brand/logo-horizontal-white.png" alt="Elysium Esport" className="hidden h-6 w-auto object-contain sm:block sm:h-7" />
          <img src="/brand/logo-icon-gold.png" alt="Elysium Esport" className="h-8 w-auto object-contain sm:hidden" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navigation principale">
          {principalLinks.map((l) => (
            <NavLink
              key={l.id}
              to={l.to}
              end={l.to === "/"}
              className={navLinkCls}
              data-testid={`nav-link-${l.testId}`}
              onClick={() => scene?.flyToStation?.(l.index)}
            >
              {l.label}
              <span aria-hidden="true" className="nav-underline" />
            </NavLink>
          ))}
          {/* « Découvrir » : les salles secondaires de la maquette. */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreOpen((v) => !v)}
              aria-expanded={moreOpen}
              data-testid="nav-link-decouvrir"
              className={cn(
                "py-2 font-label text-xs font-semibold uppercase tracking-[0.24em] transition-colors min-h-[44px]",
                discoverActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t("sanctum.nav.decouvrir")} ▾
            </button>
            {moreOpen && (
              <div
                className="panel clip-blade-sm absolute right-0 top-full mt-3 grid w-72 grid-cols-2 gap-1 p-3"
                data-testid="nav-discover-menu"
              >
                {discoverLinks.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => goToStation(l.index, l.to)}
                    data-testid={`nav-link-${l.id}`}
                    className={cn(
                      "px-2 py-2 text-left font-label text-[0.68rem] font-semibold uppercase tracking-[0.18em] hover:text-primary",
                      activeStationIndex === l.index ? "text-primary" : "text-foreground/85"
                    )}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          {hasPlayerAccess && (
            <NavLink to="/espace-joueur" className={navLinkCls} data-testid="nav-link-player-space">
              <span className="inline-flex items-center gap-1.5"><Gamepad2 size={14} aria-hidden="true" />{t("nav.playerSpace")}</span>
              <span aria-hidden="true" className="nav-underline" />
            </NavLink>
          )}
          {isOfficial && (
            <NavLink to="/admin" className={navLinkCls} data-testid="nav-link-admin">
              <span className="inline-flex items-center gap-1.5"><Shield size={14} aria-hidden="true" />{t("nav.admin")}</span>
              <span aria-hidden="true" className="nav-underline" />
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/recrutement"
            data-testid="nav-cta-join"
            onClick={() => {
              scene?.flyToStation?.(recruitIndex);
              trackEvent(ANALYTICS_EVENTS.RECRUIT_CLICK, { source: "navbar" });
            }}
            className={cn(goldBtnCls, "hidden sm:inline-flex")}
          >
            {t("sanctum.nav.join")} <ArrowRight size={14} aria-hidden="true" />
          </Link>

          {/* Actions du site conservées : recherche, notifications, langue, compte. */}
          <button
            onClick={openSearch}
            data-testid="nav-search-btn"
            aria-label={`${t("search.title")} (${t("search.shortcut")})`}
            className={cn(iconBtnCls, "hidden sm:flex")}
            title={`${t("search.title")} (${t("search.shortcut")})`}
          >
            <Search size={16} aria-hidden="true" />
          </button>
          {user && <NotificationsBell />}
          <button
            onClick={toggle}
            data-testid="lang-toggle-btn"
            aria-label={lang === "fr" ? "Switch to English" : "Passer en français"}
            className={cn(iconBtnCls, "font-label tracking-widest")}
          >
            <span aria-hidden="true">{lang === "fr" ? "EN" : "FR"}</span>
          </button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  data-testid="nav-username"
                  className="flex min-h-[44px] items-center gap-2 clip-blade-sm border border-border/40 bg-secondary/60 px-2 py-1.5 transition-colors hover:border-primary/60 focus:outline-none"
                  aria-label={`${displayName} — ${t("nav.profile")}`}
                >
                  <UserAvatar src={photoUrl} name={displayName} className="h-7 w-7" />
                  <span className="hidden max-w-[110px] truncate text-xs font-semibold text-foreground sm:inline">
                    {displayName}
                  </span>
                  <ChevronDown size={12} className="text-muted-foreground" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="panel clip-blade-sm min-w-[230px] rounded-none p-2 text-foreground" data-testid="nav-user-dropdown">
                <div className="mb-1 border-b border-border/20 px-3 py-2">
                  <p className="truncate text-xs font-display font-bold text-primary">{displayName}</p>
                  {user.email && <p className="truncate text-xs text-muted-foreground">{user.email}</p>}
                  <span className="mt-1 inline-block eyebrow border border-primary/30 px-1.5 py-0.5 text-[0.6rem] clip-blade-sm">
                    {isOfficial ? "Officiel" : t(`admin.role.${role}`)}
                  </span>
                </div>
                <DropdownMenuItem asChild className="cursor-pointer rounded-none focus:bg-primary/10 focus:text-primary">
                  <Link to="/profil" className="flex items-center gap-2 px-3 py-2 font-label text-xs uppercase tracking-[0.15em]" data-testid="nav-menu-profile">
                    <User size={13} aria-hidden="true" /> {t("nav.profile")}
                  </Link>
                </DropdownMenuItem>
                {hasPlayerAccess && (
                  <DropdownMenuItem asChild className="cursor-pointer rounded-none focus:bg-primary/10 focus:text-primary">
                    <Link to="/espace-joueur" className="flex items-center gap-2 px-3 py-2 font-label text-xs uppercase tracking-[0.15em]" data-testid="nav-menu-player-space">
                      <Gamepad2 size={13} aria-hidden="true" /> {t("nav.playerSpace")}
                    </Link>
                  </DropdownMenuItem>
                )}
                {isOfficial && (
                  <DropdownMenuItem asChild className="cursor-pointer rounded-none focus:bg-primary/10 focus:text-primary">
                    <Link to="/admin" className="flex items-center gap-2 px-3 py-2 font-label text-xs uppercase tracking-[0.15em]" data-testid="nav-menu-admin">
                      <Shield size={13} aria-hidden="true" /> {t("nav.admin")}
                    </Link>
                  </DropdownMenuItem>
                )}
                <div className="gold-line my-1 opacity-40" />
                <DropdownMenuItem asChild className="cursor-pointer rounded-none text-red-300/80 focus:bg-red-500/10 focus:text-red-300">
                  <button
                    onClick={() => { logout(); navigate("/"); }}
                    data-testid="nav-logout-btn"
                    className="flex w-full items-center gap-2 px-3 py-2 text-left font-label text-xs uppercase tracking-[0.15em] text-red-300/80 hover:text-red-300"
                  >
                    <LogOut size={13} aria-hidden="true" /> {t("nav.logout")}
                  </button>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link
              to="/connexion"
              data-testid="nav-login-btn"
              className="clip-blade-sm border border-border/40 px-3 py-2 font-label text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary min-h-[44px] inline-flex items-center"
            >
              {t("nav.login")}
            </Link>
          )}

          <button
            id="nav-mobile-toggle-btn"
            aria-expanded={open}
            aria-controls="nav-mobile-menu"
            aria-label={open ? t("nav.menu.close") : t("nav.menu.open")}
            className={cn(iconBtnCls, "lg:hidden")}
            onClick={() => setOpen(!open)}
            data-testid="nav-mobile-toggle"
          >
            {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="nav-mobile-menu"
          aria-label={t("nav.menu.open")}
          className="fixed inset-0 top-16 z-40 flex flex-col overflow-y-auto border-t border-border/20 bg-background/95 px-5 py-6 backdrop-blur-xl lg:hidden"
          data-testid="nav-mobile-menu"
        >
          {user && (
            <div className="mb-5 flex items-center gap-3 border-b border-border/20 pb-4">
              <UserAvatar src={photoUrl} name={displayName} className="h-10 w-10" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                <p className="eyebrow mt-0.5 text-[0.6rem]">{isOfficial ? "Officiel" : t(`admin.role.${role}`)}</p>
              </div>
            </div>
          )}

          <div className="flex flex-col">
            {[...principalLinks, ...discoverLinks].map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => goToStation(l.index, l.to)}
                className={cn(mobileLinkCls({ isActive: false }), "text-left")}
                data-testid={`nav-mobile-link-${l.testId ?? l.id}`}
              >
                <span className="font-label text-xs text-primary/70">{String(l.index + 1).padStart(2, "0")}</span>
                {l.label}
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2">
            <Link
              to="/recrutement"
              className={cn(goldBtnCls, "w-full")}
              onClick={() => {
                setOpen(false);
                scene?.flyToStation?.(recruitIndex);
                trackEvent(ANALYTICS_EVENTS.RECRUIT_CLICK, { source: "mobile_navbar" });
              }}
              data-testid="nav-mobile-link-recrutement"
            >
              {t("sanctum.nav.join")} <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <button
              onClick={(e) => { setOpen(false); openSearch(e); }}
              className="clip-blade-sm inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-primary/40 font-display text-xs font-bold uppercase tracking-widest text-primary"
            >
              <Search size={14} aria-hidden="true" /> {t("search.title")}
            </button>
            {user && (
              <Link to="/profil" className="clip-blade-sm inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-primary/40 font-display text-xs font-bold uppercase tracking-widest text-primary" onClick={() => setOpen(false)} data-testid="nav-mobile-profile">
                <User size={14} aria-hidden="true" />{t("nav.profile")}
              </Link>
            )}
            {user && (
              <button
                onClick={() => { setOpen(false); logout(); navigate("/"); }}
                className="flex min-h-[44px] items-center justify-center gap-2 clip-blade-sm border border-red-400/40 font-display text-xs font-bold uppercase tracking-widest text-red-300/90 hover:bg-red-500/10"
              >
                <LogOut size={14} aria-hidden="true" /> {t("nav.logout")}
              </button>
            )}
          </div>
        </nav>
      )}
      {/* Barre de progression du vol entre les stations (bas de la navbar). */}
      <div className="pointer-events-none h-px w-full bg-border/30">
        <div className="h-full bg-primary transition-[width] duration-500" style={{ width: `${progress}%` }} />
      </div>
    </header>
  );
};
