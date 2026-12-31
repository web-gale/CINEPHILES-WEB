import { expect, test } from "@playwright/test";

const daily = {
  title: "Cinema Paradiso",
  type: "Películas",
  genres: ["Drama", "Romance"],
  year: "1988",
  runtime: 124,
  rating: "8.5",
  poster: "/posters/0.webp",
  tmdb: "https://www.themoviedb.org/movie/11216",
  trailer: "https://www.youtube.com/watch?v=abcdefghijk",
  summary: "Una larga historia de amistad. ".repeat(12) + "Fin.",
};
const other = {
  ...daily,
  title: "Interestelar",
  genres: ["Ciencia ficción", "Drama"],
  poster: "/posters/4.webp",
  tmdb: "https://www.themoviedb.org/movie/157336",
};

test.beforeEach(async ({ page }) => {
  await page.route("**/api/releases", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/recommendations", (route) =>
    route.fulfill({
      json: { daily, roulette: [daily, other] },
    }),
  );
  await page.goto("http://127.0.0.1:5182/#especiales");
  await page.locator(".daily").scrollIntoViewIfNeeded();
  await expect(page.locator(".daily h3")).toHaveText(daily.title);
});

test("Película de TMDB y respaldo de la ruleta por formato", async ({
  page,
}) => {
  await expect(page.locator(".daily .film-facts")).toContainText("124 min");
  await expect(page.locator(".daily .film-link")).toHaveAttribute(
    "href",
    daily.tmdb,
  );
  await expect(page.getByText("Tráiler oficial")).toHaveAttribute(
    "href",
    daily.trailer,
  );
  await expect(page.locator(".tmdb-credit")).toBeVisible();
  await expect(page.locator("#daily-summary")).not.toContainText("Fin.");
  await page.getByText("Leer más", { exact: true }).click();
  await expect(page.locator("#daily-summary")).toContainText("Fin.");
  await page.getByLabel("Formato").selectOption("Anime");
  await expect(page.locator(".match-count")).toContainText("3 títulos");
  await page.getByLabel("Formato").selectOption("Películas");
  await page.locator(".filter select").last().selectOption("Ciencia ficción");
  await page.getByText("Ver recomendación", { exact: true }).click();
  await expect(page.locator(".verdict h4")).toHaveText(other.title);
  await page.getByText("Quitar filtros", { exact: true }).click();
  await expect(page.getByLabel("Formato")).toHaveValue("");
});

for (const width of [320, 1366]) {
  test(
    "Ruleta con géneros secundarios y póster centrado a " + width + " px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });
      if (width > 700)
        await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.getByLabel("Formato").selectOption("Películas");
      await page.locator(".filter select").last().selectOption("Drama");
      await expect(page.locator(".match-count")).toContainText("2 títulos");
      let previous = "";
      for (let i = 0; i < 2; i++) {
        await page.locator(".filter button").click();
        const title = page.locator(".verdict h4");
        await expect(title).toBeVisible();
        const pick = await title.innerText();
        expect(pick).not.toBe(previous);
        previous = pick;
        const expected = pick === daily.title ? daily : other;
        const winner = page.locator(".strip img").nth(-2);
        await expect(winner).toHaveAttribute("src", expected.poster);
        await expect(page.locator(".verdict .film-link")).toHaveAttribute(
          "href",
          expected.tmdb,
        );
        const box = (await page.locator(".slot").boundingBox())!;
        const image = (await winner.boundingBox())!;
        expect(
          Math.abs(box.x + box.width / 2 - image.x - image.width / 2),
        ).toBeLessThan(2);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
        ).toBe(width);
      }
    },
  );
}
