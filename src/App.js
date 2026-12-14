import "@/App.css";
import { lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";
import { LanguageProvider } from "@/lib/i18n";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { SceneBackdrop } from "@/components/site/SceneBackdrop";
import { isDesignRoute } from "@/three/sanctumFlight";
import { SceneControlProvider } from "@/three/SceneContext";
import { SanctumStage } from "@/components/site/SanctumStage";
import { Footer } from "@/components/Footer";
import { GlobalSearch } from "@/components/GlobalSearch";
import { PushConsent } from "@/components/PushConsent";
import { registerSW } from "@/lib/pwa";
import { RouteChunkBoundary } from "@/components/RouteChunkBoundary";
import { VerifyEmailBanner } from "@/components/VerifyEmailBanner";
import { CookieConsent } from "@/components/CookieConsent";
import { SEOManager } from "@/components/SEOManager";
import { UpdatePrompt } from "@/components/UpdatePrompt";
import { AnnouncementBanner } from "@/components/AnnouncementBanner";
import { RedirectGate } from "@/components/RedirectGate";
import { trackPageView } from "@/lib/analytics";
import { registerFirestoreAnalyticsSink } from "@/lib/analyticsFirestore";
// La page d'accueil reste en import statique : c'est la cible la plus
// fréquente, lui imposer un aller-retour réseau supplémentaire dégraderait
// le LCP. Toutes les autres routes sont chargées à la demande.
import Home from "@/pages/Home";

const Results = lazy(() => import("@/pages/Results"));
const MatchDetail = lazy(() => import("@/pages/MatchDetail"));
const Opponents = lazy(() => import("@/pages/Opponents"));
const OpponentDetail = lazy(() => import("@/pages/OpponentDetail"));
const Support = lazy(() => import("@/pages/Support"));
const SupportTrack = lazy(() => import("@/pages/SupportTrack"));
const Recruitment = lazy(() => import("@/pages/Recruitment"));
const Login = lazy(() => import("@/pages/Login"));
const Admin = lazy(() => import("@/pages/Admin"));
const Team = lazy(() => import("@/pages/Team"));
const Staff = lazy(() => import("@/pages/Staff"));
const PlayerDetail = lazy(() => import("@/pages/PlayerDetail"));
const Profile = lazy(() => import("@/pages/Profile"));
const LegalPage = lazy(() => import("@/pages/LegalPage"));
const Stats = lazy(() => import("@/pages/Stats"));
const Partners = lazy(() => import("@/pages/Partners"));
const PartnerDetail = lazy(() => import("@/pages/PartnerDetail"));
const Shop = lazy(() => import("@/pages/Shop"));
const Donate = lazy(() => import("@/pages/Donate"));
const News = lazy(() => import("@/pages/News"));
const ArticleDetail = lazy(() => import("@/pages/ArticleDetail"));
const MediaGallery = lazy(() => import("@/pages/MediaGallery"));
const CommunityCalendar = lazy(() => import("@/pages/CommunityCalendar"));
const Competitions = lazy(() => import("@/pages/Competitions"));
const About = lazy(() => import("@/pages/About"));
const Press = lazy(() => import("@/pages/Press"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const Offline = lazy(() => import("@/pages/Offline"));

// Composants exportés nommément : React.lazy attend un export default.
const NewsletterSignup = lazy(() =>
  import("@/components/NewsletterSignup").then((m) => ({ default: m.NewsletterSignup }))
);
const NewsletterConfirm = lazy(() =>
  import("@/components/NewsletterConfirm").then((m) => ({ default: m.NewsletterConfirm }))
);

// L'espace joueur est privé : son layout et ses onglets forment un groupe
// de chunks que les visiteurs publics ne téléchargent jamais.
const PlayerLayout = lazy(() => import("@/pages/player/PlayerLayout"));
const ChatSpace = lazy(() => import("@/pages/player/ChatSpace"));
const Planning = lazy(() => import("@/pages/player/Planning"));
const Notes = lazy(() => import("@/pages/player/Notes"));
const CanvasSpace = lazy(() => import("@/pages/player/CanvasSpace"));
const ActivityLog = lazy(() => import("@/pages/player/ActivityLog"));

// Branche la collecte analytics consentie (Firestore) et le service worker.
registerFirestoreAnalyticsSink();
registerSW();

/** Émet `page_view` à chaque navigation (hors admin / espace joueur). */
const PageViewTracker = () => {
  const { pathname, search } = useLocation();
  useEffect(() => {
    // Laisse le temps au SEOManager de poser le titre de la page.
    const timer = setTimeout(() => {
      trackPageView(pathname, {
        title: typeof document !== "undefined" ? document.title.slice(0, 120) : "",
        search,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [pathname, search]);
  return null;
};

const SkipLink = () => (
  <a href="#main-content" className="skip-link" data-testid="skip-link">
    Aller au contenu
  </a>
);

/**
 * Les cinq pages du design sont des scènes plein écran : le document ne défile
 * pas. Les pages historiques du site, elles, retrouvent leur défilement.
 * (Classes posées sur `<html>`, voir src/index.css.)
 */
/**
 * Mode d'affichage : scène 3D (`true`) ou page 2D classique (`false`).
 *
 * Les salles du sanctuaire ont aussi leur page 2D d'origine : le paramètre
 * `?plein=1` la rouvre telle qu'elle était avant la maquette (c'est ce que
 * font les liens « voir la page complète » des petites fenêtres).
 */
const useStageMode = () => {
  const { pathname, search } = useLocation();
  const fullPage = new URLSearchParams(search).get("plein") === "1";
  return isDesignRoute(pathname) && !fullPage;
};

const usePageMode = () => {
  const design = useStageMode();
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("sanctum-stage", design);
    root.classList.toggle("sanctum-page", !design);
  }, [design]);
  return design;
};

/** La navbar appartient à la scène sur les cinq pages du design ; les pages
 *  déliées, elles, gardent l'en-tête du site. */
const NavbarShim = () => (useStageMode() ? null : <Navbar />);

/**
 * Mise en page publique — deux modes.
 *
 * Les cinq pages de la maquette (`/`, `/equipe`, `/resultats`, `/boutique`,
 * `/recrutement`) forment une scène plein écran : `<SanctumStage>` porte la
 * navbar, la scène 3D, l'overlay du sanctuaire, le rail, le dock et les toasts ;
 * le contenu de la page vit dans le `main` en `sr-only` (SEO, lecteurs d'écran).
 *
 * Les pages historiques du site (actus, calendrier, support, partenaires,
 * espace joueur, admin…) ne sont plus liées : elles gardent leur route, leur
 * code et leur propre mise en page, avec le fond 3D en toile de fond.
 */
const PublicLayout = () => (useStageMode() ? <SanctumStage /> : <LegacyLayout />);

const LegacyLayout = () => {
  const { pathname } = useLocation();
  return (
    <>
      <SceneBackdrop dimmed />
      <main id="main-content" tabIndex={-1} className="outline-none focus-visible:outline-none relative z-10">
        <RouteChunkBoundary routeKey={pathname}>
          <Outlet />
        </RouteChunkBoundary>
      </main>
      <Footer />
    </>
  );
};

const LazyPlayerLayout = () => {
  const { pathname } = useLocation();
  return (
    <RouteChunkBoundary routeKey={pathname}>
      <PlayerLayout />
    </RouteChunkBoundary>
  );
};

function PageChrome() {
  const design = usePageMode();
  return (
    <>
      <SkipLink />
      <NavbarShim />
      <GlobalSearch />
      {/* Sur les cinq pages du design, les bandeaux du site restent montés et
          annoncés (fonctionnalité intacte) mais ne s'affichent pas sur la scène. */}
      {design ? (
        <div className="sr-only">
          <AnnouncementBanner />
          <VerifyEmailBanner />
        </div>
      ) : (
        <>
          <AnnouncementBanner />
          <VerifyEmailBanner />
        </>
      )}
    </>
  );
}

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <SceneControlProvider>
            <SEOManager />
            <RedirectGate />
            <PageViewTracker />
            <PageChrome />
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/resultats" element={<Results />} />
                <Route path="/resultats/:id" element={<MatchDetail />} />
                <Route path="/adversaires" element={<Opponents />} />
                <Route path="/adversaires/:slug" element={<OpponentDetail />} />
                <Route path="/equipe" element={<Team />} />
                <Route path="/staff" element={<Staff />} />
                <Route path="/equipe/:id" element={<PlayerDetail />} />
                <Route path="/actus" element={<News />} />
                <Route path="/actus/:id" element={<ArticleDetail />} />
                <Route path="/medias" element={<MediaGallery />} />
                <Route path="/calendrier" element={<CommunityCalendar />} />
                <Route path="/competitions" element={<Competitions />} />
                <Route path="/a-propos" element={<About />} />
                <Route path="/presse" element={<Press />} />
                <Route path="/support" element={<Support />} />
                <Route path="/suivi-demande" element={<SupportTrack />} />
                <Route path="/recrutement" element={<Recruitment />} />
                <Route path="/statistiques" element={<Stats />} />
                <Route path="/partenaires" element={<Partners />} />
                <Route path="/partenaires/:slug" element={<PartnerDetail />} />
                <Route path="/boutique" element={<Shop />} />
                <Route path="/soutenir" element={<Donate />} />
                <Route path="/newsletter" element={<NewsletterSignup />} />
                <Route path="/newsletter/confirm/:token" element={<NewsletterConfirm />} />
                <Route path="/connexion" element={<Login />} />
                <Route path="/profil" element={<Profile />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/mentions-legales" element={<LegalPage kind="mentions" />} />
                <Route path="/confidentialite" element={<LegalPage kind="privacy" />} />
                <Route path="/cgu" element={<LegalPage kind="terms" />} />
                <Route path="/offline" element={<Offline />} />
              </Route>
              <Route path="/espace-joueur" element={<LazyPlayerLayout />}>
                <Route index element={<Navigate to="chat" replace />} />
                <Route path="chat" element={<ChatSpace />} />
                <Route path="planning" element={<Planning />} />
                <Route path="notes" element={<Notes />} />
                <Route path="tableau" element={<CanvasSpace />} />
                <Route path="activite" element={<ActivityLog />} />
              </Route>
              <Route element={<PublicLayout />}>
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
            <UpdatePrompt />
            <PushConsent />
            <CookieConsent />
            <Analytics />
          </SceneControlProvider>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
