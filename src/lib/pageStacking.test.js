import fs from "fs";
import path from "path";

/* ---------------------------------------------------------------------------
 * Garde-fou de superposition des pages 2D.
 *
 * Le fond 3D est un élément `fixed`, opaque (`z-0`). Si `main#main-content`
 * perd son `position: relative` + `z-index`, tous les blocs **statiques** de la
 * page (onglets d'admin, filtres des résultats, tableaux, formulaires) passent
 * DERRIÈRE ce fond : seuls les éléments positionnés (panneaux, cartes) restent
 * visibles. C'est exactement le bug « il y a un grand trou », « les catégories
 * d'admin ont disparu », « le formulaire ne s'affiche pas ».
 * ------------------------------------------------------------------------- */

const css = fs.readFileSync(path.resolve(__dirname, "..", "index.css"), "utf8");

const block = (selector) => {
  const re = new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*\\{([^}]*)\\}");
  const match = css.match(re);
  return match ? match[1] : null;
};

describe("Superposition des pages 2D au-dessus du fond 3D", () => {
  test("main#main-content garde une position et un z-index (jamais static)", () => {
    const rules = block("html.sanctum-page main#main-content");
    expect(rules).toBeTruthy();
    expect(rules).toMatch(/position:\s*relative/);
    expect(rules).toMatch(/z-index:\s*10/);
    expect(rules).not.toMatch(/position:\s*static/);
    // Le mode « page » doit aussi annuler le rognage sr-only du mode scène.
    expect(rules).toMatch(/clip:\s*auto/);
  });

  test("le pied de page passe lui aussi au-dessus du fond 3D", () => {
    const rules = block("html.sanctum-page footer");
    expect(rules).toBeTruthy();
    expect(rules).toMatch(/position:\s*relative/);
    expect(rules).toMatch(/z-index:\s*\d+/);
  });
});
