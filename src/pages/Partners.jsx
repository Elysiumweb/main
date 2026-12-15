import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useLang } from "../lib/i18n";
import { ANALYTICS_EVENTS, trackEvent } from "../lib/analytics";
import { getHoneypotProps, isHoneypotFilled, checkSessionRateLimit, rateLimitMessage } from "../lib/antiSpam";
import { callProtected, protectedErrorMessage } from "../lib/secureForms";
import { toast } from "sonner";
import { LoadingState, ErrorState, EmptyState } from "../components/States";
import { Handshake, Shield, Users, Lightbulb, Trophy, Mail, ArrowRight, Heart, Check, X } from "lucide-react";
import { DonateBlock } from "../components/DonateButton";
import { PageBreadcrumb } from "../components/PageBreadcrumb";
import { Button } from "../components/ui/button";
import { partnerFichePath, partnerLogoSrc, partnerTier, visiblePartners } from "../lib/partners";

const values = [
  { key: "compete", icon: Trophy },
  { key: "integrity", icon: Shield },
  { key: "community", icon: Users },
  { key: "innovation", icon: Lightbulb },
];

const tiersOrder = ["gold", "silver", "bronze"];

const PartnerLogo = ({ src, name, className }) => {
  const [err, setErr] = useState(false);
  const safeName = (name || "Partenaire").trim();
  if (!src || err) {
    const initials = safeName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "?";
    return (
      <div
        role="img"
        aria-label={`Logo du partenaire indisponible : ${safeName}`}
        className={`${className} bg-background/70 flex items-center justify-center text-muted-foreground font-display tracking-widest text-sm uppercase border border-border/50`}
      >
        <span aria-hidden="true">{initials}</span>
      </div>
    );
  }
  return <img src={src} alt={`Logo du partenaire : ${safeName}`} onError={() => setErr(true)} className={`${className} object-contain`} />;
};

// Données EXACTES issues de l'Annexe 3 pages 15-16 - Grille ElyWalk pour l'association Elysium
// Textes confidentiels de la convention supprimés sur demande, on ne parle que des offres partenaire.
//
// Trois points ont été arbitrés pour le palier GOLD, en dérogation à la grille :
//   - logo sur maillot : inclus pour le Gold seul (non prévu Bronze / Argent) ;
//   - offres simultanément actives : illimitées pour le Gold (1 Bronze / 5 Argent) ;
//   - invitations / places en évènement : incluses mais limitées pour le Gold.
export const grille = {
  bronze: {
    label: "BRONZE",
    tarifRef: "196 € HT",
    tarif12: "196 € HT",
    engagement: "Sans engagement",
    renouvellement: "Mensuel",
    resiliation: "1 mois avant l'échéance du mois",
    offresActives: "1",
    dureeOffre: "Au choix du Partenaire, sans maximum",
    attractivite: "Faible",
    part: "75 % / 25 %",
    logoTwitch: false,
    elyCoins: false,
    affiches: false,
    affichesDetail: "",
    stand: false,
    miseEnAvant: false,
    invitations: false,
    invitationsDetail: "",
    maillots: false,
    maillotsDetail: "—",
    bandeElywalk: false,
    bandeSite: false,
    videos: false,
    videosDetail: "—",
    futursProjets: false,
    futursDetail: "—",
    nombreAdmis: "Illimité",
  },
  argent: {
    label: "ARGENT",
    tarifRef: "356 € HT",
    tarif12: "356 € HT",
    engagement: "3 mois minimum",
    renouvellement: "Par périodes de 3 mois",
    resiliation: "1 mois avant l'échéance de la période",
    offresActives: "5",
    dureeOffre: "Idem",
    attractivite: "Normal",
    part: "50 % / 50 %",
    logoTwitch: true,
    elyCoins: true,
    affiches: true,
    affichesDetail: "logo à chaque affiche",
    stand: false,
    miseEnAvant: false,
    invitations: false,
    invitationsDetail: "",
    maillots: false,
    maillotsDetail: "—",
    bandeElywalk: false,
    bandeSite: false,
    videos: false,
    videosDetail: "—",
    futursProjets: false,
    futursDetail: "—",
    nombreAdmis: "Illimité",
  },
  gold: {
    label: "GOLD",
    tarifRef: "676 € HT",
    tarif12: "676 € HT",
    engagement: "6 mois minimum",
    renouvellement: "Par périodes de 6 mois",
    resiliation: "1 mois avant l'échéance de la période",
    offresActives: "Illimité",
    dureeOffre: "Idem",
    attractivite: "Élevé",
    part: "25 % / 75 %",
    logoTwitch: true,
    elyCoins: true,
    affiches: true,
    affichesDetail: "logo à chaque affiche",
    stand: true,
    miseEnAvant: true,
    invitations: true,
    invitationsDetail: "limité",
    maillots: true,
    maillotsDetail: "",
    bandeElywalk: true,
    bandeSite: true,
    videos: true,
    videosDetail: "sans limite de nombre, 60 s max, montage au Partenaire",
    futursProjets: true,
    futursDetail: "selon supports disponibles",
    nombreAdmis: "limité",
  },
};

export const rows = [
  { key: "ficheSite", label: "Fiche partenaire : site Elysium", type: "text", bronze: "✓", argent: "✓", gold: "✓" },
  { key: "ficheMap", label: "Fiche partenaire : map ElyWalk", type: "text", bronze: "✓", argent: "✓", gold: "✓" },
  { key: "offresActives", label: "Offres simultanément actives dans Elywalk", type: "text" },
  { key: "dureeOffre", label: "Durée de chaque offre", type: "text" },
  { key: "tarifRef", label: "Tarif mensuel de référence", type: "price" },
  { key: "tarif12", label: "Tarif mensuel pour un engagement de 12 mois", type: "price" },
  { key: "engagement", label: "Engagement", type: "text" },
  { key: "renouvellement", label: "Renouvellement", type: "text" },
  { key: "resiliation", label: "Résiliation", type: "text" },
  { key: "attractivite", label: "Niveau d'attractivité des offres", type: "text" },
  { key: "part", label: "Part d'Elysium / part de l'Utilisateur", type: "text" },
  { key: "logoTwitch", label: "Logo sur les streams Twitch", type: "bool" },
  { key: "elyCoins", label: "Retrait des ElyCoins en cartes cadeaux ou de réduction", type: "bool" },
  { key: "affiches", label: "Présence sur les affiches de communication", type: "boolDetail" },
  { key: "stand", label: "Stand autorisé à chaque évènement", type: "bool" },
  { key: "miseEnAvant", label: "Mise en avant du partenaire en évènement", type: "bool" },
  { key: "invitations", label: "Invitations ou places en évènement", type: "boolDetail" },
  { key: "maillots", label: "Logo sur les maillots", type: "boolDetailCustom" },
  { key: "bandeElywalk", label: "Bande publicitaire : Elywalk", type: "bool" },
  { key: "bandeSite", label: "Bande publicitaire : site Elysium", type: "bool" },
  { key: "videos", label: "Vidéos publicitaires dans Elywalk", type: "boolDetail" },
  { key: "futursProjets", label: "Présence sur les futurs projets numériques", type: "boolDetail" },
  { key: "nombreAdmis", label: "Nombre de partenaires admis", type: "textLong" },
];

export default function Partners() {
  const { t } = useLang();
  const [partners, setPartners] = useState(null);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const formRef = useRef(null);
  const contactSectionRef = useRef(null);
  const [prefilled, setPrefilled] = useState({ budget: "", message: "" });

  useEffect(() => {
    setError(false); setPartners(null);
    const u = onSnapshot(collection(db, "partners"), (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.order ?? 99) - (b.order ?? 99));
      setPartners(list);
    }, (e) => { console.error(e); setError(true); });
    return () => u();
  }, [retryKey]);

  // Lien profond `#offres` (bouton « Tout savoir sur nos offres » du sanctuaire).
  useEffect(() => {
    if (window.location.hash !== "#offres") return;
    const timer = setTimeout(() => {
      document.getElementById("offres")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  const grouped = partners ? tiersOrder.map((tier) => ({
    tier,
    list: visiblePartners(partners).filter((p) => partnerTier(p) === tier),
  })).filter((g) => g.list.length > 0) : [];

  const scrollToContact = (tierKey) => {
    const mapTier = { bronze: "bronze", argent: "argent", gold: "gold" };
    const g = grille[mapTier[tierKey] || tierKey];
    if (!g) return;
    setPrefilled({
      budget: `${g.label} — ${g.tarifRef} / mois`,
      message: `Bonjour Elysium,\n\nNous sommes intéressés par le palier ${g.label} (${g.tarifRef} / mois, engagement ${g.engagement}).\n\nPrésentation entreprise : \nObjectifs : \n\nMerci de nous transmettre le contrat type et la fiche partenaire.\n`,
    });
    setTimeout(() => contactSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (isHoneypotFilled(fd.get("website"))) return;
    const pName = String(fd.get("name") || "").trim();
    const pCompany = String(fd.get("company") || "").trim();
    const pEmail = String(fd.get("email") || "").trim();
    const pBudget = String(fd.get("budget") || "").trim();
    const pMessage = String(fd.get("message") || "").trim();
    if (pName.length < 2 || pName.length > 120) { toast.error(`${t("partners.contact.name")} : 2 ${t("form.minChars")}`); return; }
    if (pCompany.length < 2 || pCompany.length > 160) { toast.error(`${t("partners.contact.company")} : 2 ${t("form.minChars")}`); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pEmail)) { toast.error(t("partners.contact.emailInvalid")); return; }
    if (pBudget.length > 80) { toast.error(`${t("partners.contact.budget")} : 80 ${t("form.maxChars")}`); return; }
    if (pMessage.length < 10) { toast.error(`${t("partners.contact.message")} : 10 ${t("form.minChars")}`); return; }
    if (pMessage.length > 3000) { toast.error(`${t("partners.contact.message")} : 3000 ${t("form.maxChars")}`); return; }
    const limit = checkSessionRateLimit("partner_request", { max: 2, windowMs: 10 * 60 * 1000 });
    if (!limit.allowed) { toast.error(rateLimitMessage(limit.retryAt)); return; }
    try {
      await callProtected("submitPartnerRequest", { name: pName, company: pCompany, email: pEmail, budget: pBudget, message: pMessage });
      toast.success(t("partners.contact.success"));
      e.target.reset();
      setPrefilled({ budget: "", message: "" });
    } catch (err) {
      console.error(err);
      toast.error(protectedErrorMessage(err, t("partners.contact.error")));
    }
  };

  const renderCell = (tierKey, row) => {
    const g = grille[tierKey];
    if (row.type === "text" || row.type === "textLong" || row.type === "price") {
      if (row.key === "offresActives") return g.offresActives;
      if (row.key === "dureeOffre") return g.dureeOffre;
      if (row.key === "tarifRef") return g.tarifRef;
      if (row.key === "tarif12") return g.tarif12;
      if (row.key === "engagement") return g.engagement;
      if (row.key === "renouvellement") return g.renouvellement;
      if (row.key === "resiliation") return g.resiliation;
      if (row.key === "attractivite") return g.attractivite;
      if (row.key === "part") return g.part;
      if (row.key === "nombreAdmis") return g.nombreAdmis;
      if (row.key === "ficheSite" || row.key === "ficheMap") return "✓";
      return "—";
    }
    if (row.type === "bool") {
      const val = g[row.key];
      return val ? <Check size={16} className="text-emerald-400 mx-auto" /> : <X size={14} className="text-muted-foreground mx-auto" />;
    }
    if (row.type === "boolDetail") {
      const val = g[row.key];
      const detailKey = row.key + "Detail";
      const detail = g[detailKey];
      if (!val) return <X size={14} className="text-muted-foreground mx-auto" />;
      return (
        <span className="inline-flex flex-col items-center">
          <Check size={16} className="text-emerald-400" />
          {detail && <span className="text-[11px] text-muted-foreground mt-1 text-center leading-tight">{detail}</span>}
        </span>
      );
    }
    if (row.type === "boolDetailCustom") {
      // Cellule « prestation absente » : une croix verte quand la prestation est
      // incluse (avec le détail éventuel), un simple tiret quand elle ne l'est
      // pas — l'absence n'est pas un refus.
      const val = g[row.key];
      const detail = g[row.key + "Detail"];
      if (!val) return <span className="text-muted-foreground">—</span>;
      return (
        <span className="inline-flex flex-col items-center">
          <Check size={16} className="text-emerald-400" />
          {detail && <span className="text-[11px] text-muted-foreground mt-1 text-center leading-tight">{detail}</span>}
        </span>
      );
    }
    return "—";
  };

  return (
    <div className="min-h-[70vh] bg-transparent">
      {/* HERO */}
      <section className="relative overflow-hidden pt-6 sm:pt-10">
        <div className="pattern-overlay" />
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16 relative">
          <PageBreadcrumb className="opacity-80" items={[{ label: t("partners.title") }]} />
          <h1 className="font-display font-black text-4xl sm:text-5xl lg:text-6xl uppercase leading-[0.95] text-gold" data-testid="partners-title">{t("partners.title")}</h1>
          <p className="text-muted-foreground mt-4 tracking-wide max-w-2xl">{t("partners.sub")}</p>
        </div>
      </section>

      {/* VALUES */}
      <section className="border-b border-border/50 bg-background/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16" data-testid="partners-values">
          <h2 className="eyebrow mb-10">{t("partners.values.title")}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map(({ key, icon: Icon }) => (
              <div key={key} className="panel clip-blade-sm p-6 hover:border-primary/50 transition-colors">
                <Icon className="text-primary mb-4" size={24} />
                <h3 className="font-display font-bold text-foreground mb-2">{t(`partners.values.${key}`)}</h3>
                <p className="text-sm text-foreground/50 leading-relaxed">{t(`partners.values.${key}.desc`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OFFRES PARTENAIRE - GRILLE COMMERCIALE ELYWALK */}
      <section id="offres" className="max-w-7xl mx-auto px-4 sm:px-8 py-16 scroll-mt-24" data-testid="partners-offers">
        <div className="flex items-center gap-4 mb-10">
          <h2 className="eyebrow">{t("partners.offers.title")}</h2>
          <div className="flex-1 gold-line opacity-50" />
        </div>

        {/* CARTES TARIFS */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          {[
            { key: "bronze", color: "border-[#CD7F32]/30 bg-[#CD7F32]/5", text: "text-[#CD7F32]" },
            { key: "argent", color: "border-[#C0C0C0]/30 bg-[#C0C0C0]/5", text: "text-[#C0C0C0]" },
            { key: "gold", color: "border-primary/50 bg-primary/5", text: "text-primary", popular: true },
          ].map(({ key, color, text, popular }) => {
            const g = grille[key];
            return (
              <div key={key} className={`relative border ${color} p-6 flex flex-col`} data-testid={`partners-offer-${key}`}>
                {popular && <div className="absolute -top-3 left-6 bg-gold text-primary-foreground text-[10px] font-display font-bold uppercase tracking-[0.2em] px-3 py-1">Recommandé</div>}
                <p className={`font-display font-black text-2xl uppercase mb-2 ${text}`}>{g.label}</p>
                <div className="space-y-1 mb-4 text-sm">
                  <p className="text-foreground"><span className="text-muted-foreground">Référence :</span> <span className="font-bold">{g.tarifRef}</span> / mois</p>
                  <p className="text-foreground"><span className="text-muted-foreground">12 mois :</span> <span className="font-bold">{g.tarif12}</span> / mois</p>
                  <p className="text-foreground"><span className="text-muted-foreground">Engagement :</span> {g.engagement}</p>
                  <p className="text-foreground"><span className="text-muted-foreground">Renouvellement :</span> {g.renouvellement}</p>
                  <p className="text-foreground"><span className="text-muted-foreground">Résiliation :</span> {g.resiliation}</p>
                </div>
                <div className="border-t border-border/50 pt-4 mt-auto">
                  <Button onClick={() => scrollToContact(key)} variant={key === "gold" ? "gold" : "outline"} size="md" className={`w-full ${key !== "gold" ? "border-border/70 text-foreground hover:border-primary hover:text-primary" : ""}`} data-testid={`partners-offer-cta-${key}`}>
                    Choisir {g.label}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* TABLEAU DETAILLE */}
        <div className="border border-border/50 overflow-hidden">
          <div className="bg-card p-4 border-b border-border/50">
            <h4 className="font-display text-sm uppercase tracking-[0.3em] text-foreground">Détail des offres par palier</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-background/70 border-b border-border/50">
                  <th className="text-left p-3 font-display uppercase tracking-widest text-[11px] text-muted-foreground min-w-[280px]">Prestation / Condition</th>
                  <th className="text-center p-3 font-display uppercase tracking-widest text-xs text-[#CD7F32] min-w-[160px]">BRONZE<br /><span className="text-[10px] normal-case tracking-normal text-muted-foreground">196€ HT/mois</span></th>
                  <th className="text-center p-3 font-display uppercase tracking-widest text-xs text-[#C0C0C0] min-w-[160px]">ARGENT<br /><span className="text-[10px] normal-case tracking-normal text-muted-foreground">356€ HT/mois</span></th>
                  <th className="text-center p-3 font-display uppercase tracking-widest text-xs text-primary min-w-[220px]">GOLD<br /><span className="text-[10px] normal-case tracking-normal text-muted-foreground">676€ HT/mois</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row.key} className={`${idx % 2 === 0 ? "bg-background" : "bg-card/50"} border-b border-border/40`}>
                    <td className="p-3 text-foreground/80 font-medium">{row.label}</td>
                    <td className="p-3 text-center text-foreground/70">{renderCell("bronze", row)}</td>
                    <td className="p-3 text-center text-foreground/70">{renderCell("argent", row)}</td>
                    <td className="p-3 text-center text-foreground/70">{renderCell("gold", row)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CONDITIONS COMMUNES - sans mention de convention confidentielle */}
        <div className="mt-8 border border-border/50 bg-background/70 p-6" data-testid="partners-conditions">
          <h4 className="font-display text-sm uppercase tracking-[0.3em] text-foreground mb-6">Conditions communes applicables aux trois paliers</h4>
          <ol className="space-y-4 text-sm text-muted-foreground leading-relaxed list-decimal list-inside">
            <li>Tarifs mensuels hors taxes, sans garantie de volume d'impressions, de clics, de visiteurs ni de remplissage des offres.</li>
            <li>Règlement mensuel à terme à échoir ; option de règlement anticipé de la période d'engagement ou de douze (12) mois avec maintien du tarif souscrit jusqu'au terme.</li>
            <li>Révision tarifaire à la reconduction selon la grille en vigueur, notifiée trois (3) mois avant le terme.</li>
            <li>Financement des offres : le Partenaire fixe la valeur unitaire de chaque tâche et la durée de son offre ; la répartition suit le niveau d'attractivité du palier (75/25, 50/50 ou 25/75) et la part Utilisateur est versée en ElyCoins au taux de 1 000 ElyCoins pour 1 €.</li>
            <li>Visuels, barèmes, contenus et vidéos fournis par le Partenaire, prêts à diffuser ; validation par Elysium, qui peut refuser sans motivation et décide seule des dates, fenêtres et durée de diffusion.</li>
            <li>Aucune exclusivité, sectorielle ni autre : l'association peut accueillir un nombre illimité de partenaires, y compris concurrents sur un même secteur. Une exclusivité ne peut résulter que d'un engagement écrit particulier.</li>
            <li>Cartes cadeaux émises par un Partenaire : l'association lui reverse la valeur faciale de chaque carte retirée et n'exerce aucune activité de négoci ou de change ; les frais d'émission et de traitement restent à la charge du Partenaire.</li>
            <li>Données des Utilisateurs : transmission uniquement avec le consentement explicite de l'Utilisateur ; aucune cession ni vente de fichier.</li>
            <li>Les offres, remises et paliers dérogatoires ne peuvent être consentis que par le Président ou son délégataire, par Écrit.</li>
            <li>La présence sur les futurs projets numériques est une opportunité de diffusion selon les supports et emplacements disponibles : elle n'est garantie ni sur un projet, ni sur un emplacement, ni sur un volume d'exposition.</li>
          </ol>
        </div>
      </section>

      {/* PARTNER LOGOS */}
      <section className="border-t border-border/50 bg-background/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16" data-testid="partners-logos">
          <div className="flex items-center gap-4 mb-10">
            <Handshake className="text-primary" size={20} aria-hidden="true" />
            <h2 className="eyebrow">{t("partners.logos.title")}</h2>
            <div className="flex-1 gold-line opacity-50" />
          </div>
          <p className="text-sm text-muted-foreground max-w-2xl mb-8">{t("partners.logos.sub")}</p>
          {error ? (
            <ErrorState onRetry={() => setRetryKey((k) => k + 1)} testId="partners-error" />
          ) : partners === null ? (
            <LoadingState testId="partners-loading" />
          ) : grouped.length === 0 ? (
            <EmptyState icon={Handshake} text={t("partners.empty")} testId="partners-empty" />
          ) : (
            <div className="space-y-12">
              {grouped.map(({ tier, list }) => (
                <div key={tier}>
                  <div className="flex items-center gap-4 mb-6">
                    <h3 className={`font-display text-sm tracking-[0.3em] uppercase ${tier === "gold" ? "text-primary" : tier === "silver" ? "text-[#C0C0C0]" : "text-[#CD7F32]"}`}>
                      {t(`partners.tiers.${tier}`)}
                    </h3>
                    <div className="flex-1 gold-line opacity-50" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {list.map((p) => (
                      <Link
                        key={p.id}
                        to={partnerFichePath(p)}
                        onClick={() => trackEvent(ANALYTICS_EVENTS.PARTNER_CLICK, { partnerId: p.id, tier: partnerTier(p), source: "partners_page" })}
                        data-testid={`partner-link-${p.id}`}
                        aria-label={`${p.name} — ${t("partners.logos.cta")}`}
                        className="group panel clip-blade-sm p-6 flex flex-col items-center gap-3 hover:border-primary/50 transition-colors focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
                      >
                        <PartnerLogo src={partnerLogoSrc(p)} name={p.name} className="w-full h-20" />
                        <p className="font-display font-bold text-sm text-foreground group-hover:text-primary transition-colors text-center">{p.name}</p>
                        <span className="mt-auto inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-muted-foreground group-hover:text-primary transition-colors">
                          {t("partners.logos.cta")} <ArrowRight size={11} className="u-micro group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* DON */}
      <section className="border-t border-border/50 bg-background/70" aria-labelledby="partners-donate-h2">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-16" data-testid="partners-donate">
          <div className="flex items-center gap-4 mb-10">
            <Heart className="text-primary" size={20} aria-hidden="true" />
            <h2 id="partners-donate-h2" className="eyebrow">{t("donate.title")}</h2>
            <div className="flex-1 gold-line opacity-50" />
          </div>
          <DonateBlock testId="partners-donate-block" />
        </div>
      </section>

      {/* CONTACT FORM */}
      <section ref={contactSectionRef} className="max-w-3xl mx-auto px-4 sm:px-8 py-16" data-testid="partners-contact">
        <h2 className="eyebrow mb-3">{t("partners.contact.title")}</h2>
        <p className="text-foreground/50 mb-10">{t("partners.contact.sub")}</p>
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-6" data-testid="partners-contact-form">
          <label htmlFor="partner-website" className="sr-only">Site web</label>
          <input id="partner-website" type="text" {...getHoneypotProps("website")} data-testid="partner-form-honeypot" />
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="partner-name" className="text-xs uppercase tracking-[0.25em] text-muted-foreground block mb-2">{t("partners.contact.name")}</label>
              <input id="partner-name" name="name" required data-testid="partner-form-name"
                className="w-full bg-card border border-border/70 px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label htmlFor="partner-company" className="text-xs uppercase tracking-[0.25em] text-muted-foreground block mb-2">{t("partners.contact.company")}</label>
              <input id="partner-company" name="company" required data-testid="partner-form-company"
                className="w-full bg-card border border-border/70 px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary" />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="partner-email" className="text-xs uppercase tracking-[0.25em] text-muted-foreground block mb-2">{t("partners.contact.email")}</label>
              <input id="partner-email" name="email" type="email" required data-testid="partner-form-email"
                className="w-full bg-card border border-border/70 px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary" />
            </div>
            <div>
              <label htmlFor="partner-budget" className="text-xs uppercase tracking-[0.25em] text-muted-foreground block mb-2">{t("partners.contact.budget")}</label>
              <input id="partner-budget" name="budget" value={prefilled.budget} onChange={(e) => setPrefilled((p) => ({ ...p, budget: e.target.value }))} placeholder={t("partners.contact.budget.placeholder")} data-testid="partner-form-budget"
                className="w-full bg-card border border-border/70 px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary placeholder:text-muted-foreground" />
            </div>
          </div>
          <div>
            <label htmlFor="partner-message" className="text-xs uppercase tracking-[0.25em] text-muted-foreground block mb-2">{t("partners.contact.message")}</label>
            <textarea id="partner-message" name="message" value={prefilled.message} onChange={(e) => setPrefilled((p) => ({ ...p, message: e.target.value }))} rows={6} required placeholder={t("partners.contact.message.placeholder")} data-testid="partner-form-message"
              className="w-full bg-card border border-border/70 px-4 py-3 text-sm text-foreground focus:outline-none focus:border-primary placeholder:text-muted-foreground resize-none" />
          </div>
          <Button type="submit" data-testid="partner-form-submit" variant="gold" size="lg" className="flex items-center gap-2">
            <Mail size={16} aria-hidden="true" /> {t("partners.contact.submit")}
          </Button>
        </form>
      </section>
    </div>
  );
}
