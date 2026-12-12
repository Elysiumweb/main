import "@/App.css";
import { lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Outlet, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/react";
import { LanguageProvider } from "@/lib/i18n";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { SceneControlProvider } from "@/three/SceneContext";
import { useSanctumTrack } from "@/three/useSanctumTrack";
import { SceneBackdrop } from "@/components/site/SceneBackdrop";
import { ChamberPage } from "@/components/site/ChamberPage";
import { SanctumRail } from "@/components/site/SanctumRail";
import { SceneHudDock } from "@/components/site/SceneHudDock";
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
 * Mise en page publique.
 * L'accueil déroule ses sept salles au défilement (le fond 3D vole avec la
 * page) ; toutes les autres pages s'affichent dans une salle du sanctuaire :
 * leur contenu est monté dans le panneau de verre 3D (ChamberPage).
 */
const PublicLayout = () => {
  const { pathname } = useLocation();
  const isSanctumHome = pathname === "/";
  return (
    <>
      <SceneBackdrop />
      {isSanctumHome ? (
        <main
          id="main-content"
          tabIndex={-1}
          className="outline-none focus-visible:outline-none relative z-10"
        >
          <RouteChunkBoundary routeKey={pathname}>
            <Outlet />
          </RouteChunkBoundary>
        </main>
      ) : (
        <main
          id="main-content"
          tabIndex={-1}
          className="outline-none focus-visible:outline-none relative z-10 pt-16 sm:pt-20"
        >
          <RouteChunkBoundary routeKey={pathname}>
            <ChamberPage />
          </RouteChunkBoundary>
        </main>
      )}
      <Footer />
    </>
  );
};

/** Rail des salles 3D + dock 360° : uniquement pendant le sanctuaire de l'accueil. */
/** Rail des salles + dock de pilotage : présents dans tout le sanctuaire.
    Sur l'accueil ils n'accompagnent que les sept salles (le reste de la page est
    du contenu classique) ; sur les autres pages ils encadrent la salle affichée. */
const SanctumChrome = () => {
  const { pathname } = useLocation();
  const inSanctum = useSanctumTrack();
  const onHome = pathname === "/";
  if (onHome && !inSanctum) return null;
  return (
    <>
      <SanctumRail />
      <SceneHudDock />
    </>
  );
};

const SanctumHomeLayout = () => (
  <main
    id="main-content"
    tabIndex={-1}
    className="outline-none focus-visible:outline-none relative z-10"
  >
    <Home />
  </main>
);

const LazyPlayerLayout = () => {
  const { pathname } = useLocation();
  return (
    <RouteChunkBoundary routeKey={pathname}>
      <PlayerLayout />
    </RouteChunkBoundary>
  );
};

function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <SceneControlProvider>
            <SEOManager />
            <RedirectGate />
            <PageViewTracker />
            <SkipLink />
            <Navbar />
            <AnnouncementBanner />
            <VerifyEmailBanner />
            <GlobalSearch />
            <Routes>
              {/* L'accueil a sa propre mise en page : ses sept salles défilent
                  sur le fond 3D, sans panneau (voir Home.jsx). */}
              <Route element={<SanctumHomeLayout />}>
                <Route path="/" element={<Home />} />
              </Route>
              <Route element={<PublicLayout />}>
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
            <SanctumChrome />
            <UpdatePrompt />
            <PushConsent />
            <CookieConsent />
            <Toaster theme="dark" position="bottom-left" toastOptions={{ className: "panel clip-blade-sm text-foreground font-sans", style: { background: "oklch(0.145 0.008 85 / 96%)", border: "1px solid oklch(0.83 0.125 90 / 24%)", color: "oklch(0.955 0.012 95)", borderRadius: 0 } }} />
            <Analytics />
          </SceneControlProvider>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}

export default App;
