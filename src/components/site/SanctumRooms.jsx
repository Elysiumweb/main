// Contenu des salles éditoriales du sanctuaire — les « petites fenêtres » de
// la maquette montrent les informations réelles du site, et chaque ligne ouvre
// la page 2D correspondante (fiche article, joueur, adversaire, partenaire…)
// ou la page complète en mode 2D.
import { Link } from "react-router-dom";
import { ArrowRight, Check, ExternalLink } from "lucide-react";
import { fmtDate } from "@/lib/formatters";
import { markdownToText } from "@/lib/markdown";
import { getEffectiveMatchStatus } from "@/lib/matchStatus";
import { getElysiumTeamName, getGameShortLabel, isRemovedGame } from "@/lib/constants";
import { partnerFichePath, partnerLogoSrc, partnerTier, visiblePartners } from "@/lib/partners";
import { DonateBlock, DonateSecureNote } from "@/components/DonateButton";
import { useLang } from "@/lib/i18n";

const MAX_ROWS = 4;

const rowCls =
  "flex items-center justify-between gap-3 border border-border/60 bg-background/65 px-3.5 py-2.5 transition-colors";

const linkRowCls = `${rowCls} hover:border-primary/60`;

/** Timestamp Firestore → Date (les salles affichent des dates courtes). */
const asDate = (value) => {
  if (!value) return value;
  if (typeof value.toDate === "function") return value.toDate();
  if (typeof value.seconds === "number") return new Date(value.seconds * 1000);
  return value;
};

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "adversaire";

const Row = ({ to, children }) =>
  to ? (
    <Link to={to} className={linkRowCls}>
      {children}
    </Link>
  ) : (
    <div className={rowCls}>{children}</div>
  );

const Label = ({ children }) => (
  <p className="font-label text-[0.6rem] uppercase tracking-[0.22em] text-primary">{children}</p>
);

const Title = ({ children }) => (
  <p className="font-display text-xs font-bold text-foreground sm:text-sm">{children}</p>
);

const Empty = ({ text }) => <p className="mt-3 text-xs text-muted-foreground">{text}</p>;

/** Pied de fenêtre : « tout voir » vers la page 2D complète. */
const SeeAll = ({ to, label }) => (
  <Link
    to={to}
    className="mt-3 inline-flex items-center gap-1.5 font-label text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-primary hover:underline"
  >
    {label} <ArrowRight size={12} aria-hidden="true" />
  </Link>
);

const blockTitle = "mt-4 border-t border-border/50 pt-3 font-label text-[0.62rem] uppercase tracking-[0.22em] text-muted-foreground";

/* ---------------------------------------------------------------- Actualités */
/** Accroche d'un article : `excerpt`, sinon les 140 premiers caractères du corps. */
const newsPreview = (article) =>
  (article.excerpt || "").trim() || markdownToText(article.content).slice(0, 140);

export const NewsRoom = ({ articles = [] }) => {
  const { t, lang } = useLang();
  const list = articles
    .filter((a) => a.status === "published")
    .sort(
      (a, b) =>
        ((b.publishedAt || b.createdAt)?.seconds || 0) - ((a.publishedAt || a.createdAt)?.seconds || 0)
    )
    .slice(0, MAX_ROWS);

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.news")}</p>
      {list.length === 0 ? (
        <Empty text={t("sanctum.room.empty")} />
      ) : (
        <div className="mt-3 space-y-2.5">
          {list.map((a) => (
            <Row key={a.id} to={`/actus/${a.id}`}>
              <div className="min-w-0">
                <Label>{a.category ? t(`news.cat.${a.category}`) : t("sanctum.station.actus")}</Label>
                <Title>{a.title}</Title>
                {/* Le texte de l'article : la fenêtre annonce de quoi il parle
                    avant d'ouvrir la fiche complète (accroche, sinon début du
                    corps markdown). */}
                {newsPreview(a) ? (
                  <p className="mt-1 line-clamp-2 text-[0.68rem] leading-snug text-muted-foreground">
                    {newsPreview(a)}
                  </p>
                ) : null}
              </div>
              <span className="shrink-0 font-label text-[0.62rem] font-bold uppercase tracking-[0.2em] text-primary">
                {fmtDate(asDate(a.publishedAt || a.createdAt), lang, { year: undefined })}
              </span>
            </Row>
          ))}
        </div>
      )}
      <SeeAll to="/actus?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* --------------------------------------------------------------- Médiathèque */
export const MediaRoom = ({ media = [] }) => {
  const { t } = useLang();
  const list = media
    .slice()
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0))
    .slice(0, MAX_ROWS);

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.media")}</p>
      {list.length === 0 ? (
        <Empty text={t("sanctum.room.empty")} />
      ) : (
        <div className="mt-3 space-y-2.5">
          {list.map((m) => (
            <Row key={m.id} to="/medias?plein=1">
              <div className="min-w-0">
                <Label>
                  {t(`media.type.${m.type === "video" ? "video" : "photo"}`)}
                  {m.game ? ` · ${getGameShortLabel(m.game)}` : ""}
                </Label>
                <Title>{m.title || m.event || t("sanctum.station.medias")}</Title>
              </div>
              <span className="shrink-0 font-label text-[0.62rem] font-bold uppercase tracking-[0.2em] text-primary">
                {fmtDate(asDate(m.createdAt), "fr", { year: undefined })}
              </span>
            </Row>
          ))}
        </div>
      )}
      <SeeAll to="/medias?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* ---------------------------------------------------------------- Adversaires */
export const OpponentsRoom = ({ matches = [], opponents = [] }) => {
  const { t } = useLang();
  const map = new Map();
  matches.forEach((m) => {
    if (!m.opponentName) return;
    const slug = slugify(m.opponentName);
    const entry =
      map.get(slug) ||
      { slug, name: m.opponentName, logo: m.opponentLogo, count: 0, wins: 0, losses: 0 };
    entry.count += 1;
    const us = Number(m.scoreUs);
    const them = Number(m.scoreThem);
    if (!Number.isNaN(us) && !Number.isNaN(them) && m.status === "finished") {
      if (us > them) entry.wins += 1;
      else if (us < them) entry.losses += 1;
    }
    if (m.opponentLogo && !entry.logo) entry.logo = m.opponentLogo;
    map.set(slug, entry);
  });
  const colBySlug = new Map(
    opponents.map((o) => [slugify(o.slug || o.name), o]).filter(([slug]) => Boolean(slug))
  );
  const list = [...map.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, MAX_ROWS)
    .map((o) => {
      const col = colBySlug.get(o.slug);
      return { ...o, logo: col?.logo || o.logo };
    });

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.opponents")}</p>
      {list.length === 0 ? (
        <Empty text={t("sanctum.room.empty")} />
      ) : (
        <div className="mt-3 space-y-2.5">
          {list.map((o) => (
            <Row key={o.slug} to={`/adversaires/${o.slug}`}>
              <div className="flex min-w-0 items-center gap-2.5">
                {o.logo ? (
                  <img
                    src={o.logo}
                    alt=""
                    className="h-7 w-7 shrink-0 border border-border/60 bg-background/80 object-contain p-0.5"
                  />
                ) : null}
                <div className="min-w-0">
                  <Title>{o.name}</Title>
                  <Label>
                    {o.count} {t("sanctum.room.meetings")}
                  </Label>
                </div>
              </div>
              <span className="shrink-0 font-display text-xs font-black text-victory">
                {o.wins}V · {o.losses}D
              </span>
            </Row>
          ))}
        </div>
      )}
      <SeeAll to="/adversaires?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* --------------------------------------------------------------- Compétitions */
export const CompetitionsRoom = ({ competitions = [] }) => {
  const { t } = useLang();
  // L'ordre est celui défini dans l'admin (champ `order`, réordonnable dans
  // l'onglet Compétitions) ; les compétitions sans ordre passent à la fin.
  const orderOf = (c) => (typeof c.order === "number" ? c.order : Number.MAX_SAFE_INTEGER);
  const list = competitions
    .slice()
    .sort(
      (a, b) =>
        orderOf(a) - orderOf(b) ||
        (Number(b.season) || 0) - (Number(a.season) || 0) ||
        String(a.name || "").localeCompare(String(b.name || ""))
    )
    .slice(0, MAX_ROWS);

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.competitions")}</p>
      {list.length === 0 ? (
        <Empty text={t("sanctum.room.empty")} />
      ) : (
        <div className="mt-3 space-y-2.5">
          {list.map((c) => (
            <Row key={c.id} to="/competitions?plein=1">
              <div className="min-w-0">
                <Title>{c.name}</Title>
                <Label>
                  {c.season || "2026"}
                  {c.position ? ` · ${c.position}` : ""}
                </Label>
              </div>
              {c.status ? (
                <span className="shrink-0 font-label text-[0.62rem] font-bold uppercase tracking-[0.2em] text-primary">
                  {t(`competitions.status.${c.status}`)}
                </span>
              ) : null}
            </Row>
          ))}
        </div>
      )}
      <SeeAll to="/competitions?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* -------------------------------------------------------------- Statistiques */
export const StatsRoom = ({ matches = [] }) => {
  const { t } = useLang();
  const finished = matches.filter((m) => m.status === "finished" && !isRemovedGame(m.game));
  const total = finished.length;
  const wins = finished.filter((m) => Number(m.scoreUs) > Number(m.scoreThem)).length;
  const losses = finished.filter((m) => Number(m.scoreUs) < Number(m.scoreThem)).length;
  const winRate = total ? Math.round((wins / total) * 100) : 0;

  const tiles = [
    { label: t("sanctum.room.matches"), value: total },
    { label: t("sanctum.room.wins"), value: wins },
    { label: t("sanctum.room.losses"), value: losses },
    { label: t("sanctum.room.winRate"), value: `${winRate}%` },
  ];

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.stats")}</p>
      <div className="mt-3 grid grid-cols-2 gap-2.5">
        {tiles.map((tile) => (
          <div key={tile.label} className="border border-border/70 bg-background/60 p-2.5">
            <Label>{tile.label}</Label>
            <p className="font-display text-lg font-black text-primary">{tile.value}</p>
          </div>
        ))}
      </div>
      <SeeAll to="/statistiques?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* ---------------------------------------------------------------- Calendrier */
export const CalendarRoom = ({ events = [], matches = [] }) => {
  const { t, lang } = useLang();
  const now = new Date().toISOString().slice(0, 16);
  const rows = [
    ...events
      .filter((e) => e.date && e.date >= now)
      .map((e) => ({ id: `e-${e.id}`, date: e.date, title: e.title, kind: t(`cal.type.${e.type}`) })),
    ...matches
      .filter((m) => getEffectiveMatchStatus(m) === "upcoming")
      .map((m) => ({
        id: `m-${m.id}`,
        date: `${m.date || ""}T${m.time || "00:00"}`,
        title: `${getElysiumTeamName(m.roster)} vs ${m.opponentName || t("common.adversary")}`,
        kind: t("sanctum.room.match"),
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, MAX_ROWS);

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.calendar")}</p>
      {rows.length === 0 ? (
        <Empty text={t("sanctum.room.empty")} />
      ) : (
        <div className="mt-3 space-y-2.5">
          {rows.map((row) => (
            <Row key={row.id} to="/calendrier?plein=1">
              <div className="min-w-0">
                <Label>{row.kind}</Label>
                <Title>{row.title}</Title>
              </div>
              <span className="shrink-0 font-label text-[0.62rem] font-bold uppercase tracking-[0.2em] text-primary">
                {fmtDate(row.date, lang, { year: undefined })}
              </span>
            </Row>
          ))}
        </div>
      )}
      <SeeAll to="/calendrier?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* --------------------------------------------------------------------- Staff */
export const StaffRoom = ({ roster = [], max = 6 }) => {
  const { t } = useLang();
  const list = roster
    .filter((m) => m.status === "staff" && !isRemovedGame(m.game))
    .sort((a, b) => (a.ingameRole || "").localeCompare(b.ingameRole || "") || (a.pseudo || "").localeCompare(b.pseudo || ""))
    .slice(0, max);

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.staff")}</p>
      {list.length === 0 ? (
        <Empty text={t("sanctum.room.empty")} />
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {list.map((member) => (
            <Link
              key={member.id}
              to={`/equipe/${member.id}`}
              className="border border-border/70 bg-background/60 p-3 transition-colors hover:border-primary/60"
            >
              <Label>{member.ingameRole || t("team.status.staff")}</Label>
              <p className="mt-0.5 font-display text-sm font-bold uppercase text-foreground">
                {member.pseudo}
              </p>
              <p className="text-xs text-muted-foreground">
                {member.game || "Elysium"}
                {member.role === "bureau" || member.isAdmin ? ` · ${t("sanctum.room.admin")}` : ""}
              </p>
            </Link>
          ))}
        </div>
      )}
      <SeeAll to="/staff?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* --------------------------------------------------------------- Partenaires */
export const PartnersRoom = ({ partners = [], max = 6 }) => {
  const { t } = useLang();
  const list = visiblePartners(partners).slice(0, max);

  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.partners")}</p>
      {list.length === 0 ? (
        <Empty text={t("sanctum.room.empty")} />
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {list.map((partner) => {
            const logo = partnerLogoSrc(partner);
            return (
              <Link
                key={partner.id}
                to={partnerFichePath(partner)}
                className="flex items-center gap-2.5 border border-border/70 bg-background/60 p-2.5 transition-colors hover:border-primary/60"
              >
                {logo ? (
                  <img
                    src={logo}
                    alt={partner.name}
                    className="h-8 w-8 shrink-0 object-contain"
                  />
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center border border-border/60 text-[0.6rem] uppercase text-muted-foreground">
                    {(partner.name || "?").slice(0, 2)}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold uppercase text-foreground">
                    {partner.name}
                  </p>
                  <Label>{t(`partners.tiers.${partnerTier(partner)}`)}</Label>
                </div>
              </Link>
            );
          })}
        </div>
      )}
      <Link
        to="/partenaires?plein=1#offres"
        data-testid="sanctum-partners-offers"
        className="mt-3 flex w-full items-center justify-center gap-2 clip-blade-sm bg-gold px-4 py-2 font-display text-xs font-bold uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90"
      >
        {t("sanctum.room.partnersOffers")} <ArrowRight size={12} aria-hidden="true" />
      </Link>
      <SeeAll to="/partenaires?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/* ------------------------------------------------------------------ Soutenir */
/** Petite fenêtre : ce que financent les dons (l'écran de don est à côté). */
export const DonateRoom = ({ uses = [] }) => {
  const { t } = useLang();
  return (
    <div className="mt-4 space-y-3">
      {uses.length > 0 && (
        <ul className="grid grid-cols-2 gap-2">
          {uses.map((use) => (
            <li
              key={use.title}
              className="flex items-start gap-1.5 border border-border/70 bg-background/60 p-2 text-[0.68rem] text-muted-foreground"
            >
              <Check size={11} className="mt-0.5 shrink-0 text-primary" aria-hidden="true" />
              {use.title}
            </li>
          ))}
        </ul>
      )}
      <SeeAll to="/soutenir?plein=1" label={t("sanctum.room.all")} />
    </div>
  );
};

/** Grand écran de don, posé à droite de la petite fenêtre. */
export const DonateScreen = ({ testId = "sanctum-donate-screen" }) => (
  <div data-testid="sanctum-donate-block">
    <DonateBlock testId={testId} hideMoreLink />
    <DonateSecureNote testId="sanctum-donate-secure-note" />
  </div>
);

/* -------------------------------------------------------------------- Presse */
export const PressRoom = ({ files = [] }) => {
  const { t } = useLang();
  return (
    <div className="mt-4">
      <p className={blockTitle}>{t("sanctum.room.press")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {files.map((file) => (
          <a
            key={file}
            href={`/brand/${file}`}
            download
            className="clip-blade-sm border border-border px-2.5 py-1 font-label text-[0.6rem] uppercase tracking-[0.18em] text-muted-foreground hover:text-primary"
          >
            {file.replace(".png", "")}
          </a>
        ))}
      </div>
      <Link
        to="/presse?plein=1"
        className="mt-4 inline-flex items-center justify-center gap-2 clip-blade-sm bg-gold px-4 py-2 font-display text-xs font-bold uppercase tracking-widest text-primary-foreground"
        data-testid="sanctum-press-page-link"
      >
        {t("sanctum.room.pressPage")} <ExternalLink size={12} aria-hidden="true" />
      </Link>
    </div>
  );
};
