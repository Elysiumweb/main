import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react";
import { MemoryRouter } from "react-router-dom";

jest.mock("@/components/DonateButton", () => ({
  DonateBlock: ({ testId }) => <div data-testid={testId} />,
  DonateSecureNote: ({ testId }) => <p data-testid={testId} />,
}));

const { LanguageProvider } = require("@/lib/i18n");
const {
  NewsRoom,
  MediaRoom,
  OpponentsRoom,
  CompetitionsRoom,
  StatsRoom,
  CalendarRoom,
  StaffRoom,
  PartnersRoom,
  PressRoom,
  DonateRoom,
  DonateScreen,
} = require("./SanctumRooms");

const render = async (node) => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      <LanguageProvider>
        <MemoryRouter>{node}</MemoryRouter>
      </LanguageProvider>
    );
  });
  return container;
};

const hrefs = (container) =>
  [...container.querySelectorAll("a")].map((a) => a.getAttribute("href"));

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Petites fenêtres du sanctuaire", () => {
  test("actualités : chaque article ouvre sa fiche 2D", async () => {
    const container = await render(
      <NewsRoom
        articles={[
          { id: "a1", title: "Nouveau maillot", status: "published", category: "announcement" },
          { id: "a2", title: "Victoire en RLCS", status: "published", category: "result" },
          { id: "a3", title: "Brouillon", status: "draft" },
        ]}
      />
    );
    expect(container.textContent).toContain("Nouveau maillot");
    expect(container.textContent).not.toContain("Brouillon");
    expect(hrefs(container)).toContain("/actus/a1");
    expect(hrefs(container)).toContain("/actus?plein=1");
  });

  test("médiathèque : les médias renvoient vers la galerie 2D", async () => {
    const container = await render(
      <MediaRoom media={[{ id: "m1", title: "LAN Paris", type: "video", createdAt: { seconds: 2 } }]} />
    );
    expect(container.textContent).toContain("LAN Paris");
    expect(hrefs(container)).toContain("/medias?plein=1");
  });

  test("adversaires : bilan calculé et fiche par slug", async () => {
    const container = await render(
      <OpponentsRoom
        matches={[
          { id: "1", opponentName: "Nova Apex", status: "finished", scoreUs: 3, scoreThem: 1 },
          { id: "2", opponentName: "Nova Apex", status: "finished", scoreUs: 1, scoreThem: 2 },
        ]}
      />
    );
    expect(container.textContent).toContain("Nova Apex");
    expect(container.textContent).toContain("1V · 1D");
    expect(hrefs(container)).toContain("/adversaires/nova-apex");
  });

  test("compétitions et statistiques : chiffres réels + page complète", async () => {
    const comps = await render(
      <CompetitionsRoom competitions={[{ id: "c1", name: "EVA National League", season: "2026" }]} />
    );
    expect(comps.textContent).toContain("EVA National League");
    expect(hrefs(comps)).toContain("/competitions?plein=1");

    const stats = await render(
      <StatsRoom
        matches={[
          { id: "1", status: "finished", scoreUs: 3, scoreThem: 1 },
          { id: "2", status: "finished", scoreUs: 1, scoreThem: 2 },
          { id: "3", status: "finished", scoreUs: 2, scoreThem: 0 },
        ]}
      />
    );
    expect(stats.textContent).toContain("67%");
    expect(hrefs(stats)).toContain("/statistiques?plein=1");
  });

  test("calendrier : prochains événements et matchs", async () => {
    const container = await render(
      <CalendarRoom
        events={[{ id: "e1", title: "Tournoi communautaire", type: "tournament", date: "2099-01-05T18:00" }]}
        matches={[
          { id: "m1", roster: "Alpha", opponentName: "Nova", status: "upcoming", date: "2099-01-03", time: "20:00" },
        ]}
      />
    );
    expect(container.textContent).toContain("Tournoi communautaire");
    expect(container.textContent).toContain("Nova");
    expect(hrefs(container)).toContain("/calendrier?plein=1");
  });

  test("staff : chaque membre du staff ouvre sa fiche", async () => {
    const container = await render(
      <StaffRoom
        roster={[
          { id: "s1", pseudo: "Nyx", ingameRole: "Président", status: "staff", role: "bureau" },
          { id: "p1", pseudo: "Kaelen", status: "player" },
        ]}
      />
    );
    expect(container.textContent).toContain("Nyx");
    expect(container.textContent).not.toContain("Kaelen");
    expect(hrefs(container)).toContain("/equipe/s1");
    expect(hrefs(container)).toContain("/staff?plein=1");
  });

  test("partenaires : logos et fiches 2D", async () => {
    const container = await render(
      <PartnersRoom
        partners={[
          { id: "p1", name: "Eliminate", logo: "https://example.test/logo.png", tier: "gold" },
          { id: "p2", name: "Masqué", active: false },
        ]}
      />
    );
    expect(container.textContent).toContain("Eliminate");
    expect(container.textContent).not.toContain("Masqué");
    expect(hrefs(container)).toContain("/partenaires/eliminate");
    expect(container.querySelector("img")).toBeTruthy();
  });

  test("presse : bouton vers l'ancienne page 2D", async () => {
    const container = await render(<PressRoom files={["logo-icon-gold.png"]} />);
    const link = container.querySelector('[data-testid="sanctum-press-page-link"]');
    expect(link).toBeTruthy();
    expect(link.getAttribute("href")).toBe("/presse?plein=1");
  });
  test("compétitions : l'ordre défini dans l'admin est respecté", async () => {
    const container = await render(
      <CompetitionsRoom
        competitions={[
          { id: "c3", name: "Troisième", season: "2026", order: 2 },
          { id: "c1", name: "Première", season: "2025", order: 0 },
          { id: "c2", name: "Deuxième", season: "2024", order: 1 },
        ]}
      />
    );
    const text = container.textContent;
    expect(text.indexOf("Première")).toBeLessThan(text.indexOf("Deuxième"));
    expect(text.indexOf("Deuxième")).toBeLessThan(text.indexOf("Troisième"));
  });

  test("actualités : l'accroche de l'article est affichée dans la fenêtre", async () => {
    const container = await render(
      <NewsRoom
        articles={[
          {
            id: "a1",
            title: "Nouveau maillot",
            excerpt: "Le maillot 2026 est disponible.",
            status: "published",
            category: "announcement",
          },
        ]}
      />
    );
    expect(container.textContent).toContain("Le maillot 2026 est disponible.");
  });

  test("partenaires : bouton vers les offres de la page 2D", async () => {
    const container = await render(
      <PartnersRoom partners={[{ id: "p1", name: "Eliminate", tier: "gold" }]} />
    );
    const cta = container.querySelector('[data-testid="sanctum-partners-offers"]');
    expect(cta).toBeTruthy();
    expect(cta.getAttribute("href")).toBe("/partenaires?plein=1#offres");
  });
  test("soutenir : petite fenêtre (usages) et grand écran de don séparés", async () => {
    const small = await render(<DonateRoom uses={[{ title: "Matériel" }]} />);
    expect(small.textContent).toContain("Matériel");
    expect(small.querySelector('[data-testid="sanctum-donate-screen"]')).toBeNull();

    const screen = await render(<DonateScreen />);
    expect(screen.querySelector('[data-testid="sanctum-donate-screen"]')).toBeTruthy();
    expect(screen.querySelector('[data-testid="sanctum-donate-secure-note"]')).toBeTruthy();
  });
});
