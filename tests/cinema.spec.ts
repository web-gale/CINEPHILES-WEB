import { test, expect, type Page } from "@playwright/test";
const items = [
  {
    ref: "movie/1",
    title: "La travesía",
    date: "2006-08-07",
    poster: "/posters/0.webp",
    backdrop: "/images/entrada.webp",
  },
  {
    ref: "movie/2",
    title: "Rumbo a casa",
    poster: "/posters/4.webp",
    date: "2022-08-09",
    backdrop: "/images/vertical.webp",
  },
];
const cast = { ref: "person/11", title: "Lucía", role: "Dirección" };
async function club(page: Page, button: string) {
  await page.locator(".club-card").filter({ hasText: button }).click();
  await expect(page.locator(".cinema-dialog")).toBeVisible();
}
const close = (page: Page) =>
  page.getByRole("button", { name: "Cerrar ventana" }).click();

test("Explorar, disponibilidad internacional, filmografía y tráiler sin perder la búsqueda", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("**/api/cinema?*", (route) => {
    const query = new URL(route.request().url()).searchParams;
    const view = query.get("view"),
      ref = query.get("ref");
    if (view === "detail") {
      if (ref === cast.ref)
        return route.fulfill({ json: { ...cast, related: items } });
      return route.fulfill({
        json: {
          ...items[0],
          directors: [cast],
          runtime: 98,
          summary: "Una travesía inesperada.",
          related: [items[1]],
          trailer: "https://www.youtube.com/watch?v=abcdefghijk",
          markets: {
            PY: { options: { rent: ["Proveedor A"] } },
            MX: { options: { ads: ["Proveedor B"] } },
            US: { options: { free: ["Proveedor C"] } },
            CA: { options: { buy: ["Proveedor D"] } },
          },
        },
      });
    }
    if (view === "history")
      return route.fulfill({
        json: { day: "2026-01-01", items, birthdays: [cast] },
      });
    return route.fulfill({ json: { items } });
  });
  await page.route("https://www.youtube-nocookie.com/**", (r) =>
    r.fulfill({ contentType: "text/html", body: "Prueba local" }),
  );
  await page.goto("http://127.0.0.1:5182/");
  await page.getByLabel("Siguiente fondo").click();
  await expect(page.locator(".playing")).toContainText("Rumbo a casa");
  await page.getByLabel("Buscar películas y personas").click();
  await page.getByRole("searchbox").fill("travesía");
  await page.locator(".tiles .tile").first().click();
  const country = page.getByLabel("País o territorio");
  await expect(country.locator("option")).toHaveCount(31);
  for (const [code, label] of [
    ["PY", "Alquiler"],
    ["MX", "Con anuncios"],
    ["US", "Gratis"],
    ["CU", "No hay datos"],
    ["CA", "Compra"],
  ]) {
    await country.selectOption(code);
    await expect(page.locator(".services")).toContainText(label);
  }
  await page.locator(".people button").click();
  await expect(page.locator(".screen-body:visible h2")).toHaveText("Lucía");
  await page.locator(".screen-body:visible .tile").last().click();
  await expect(page.locator(".screen-body:visible select")).toHaveValue("CA");
  await page.locator(".screen-body:visible .btn.gold").click();
  await expect(page.locator(".screening iframe")).toHaveAttribute(
    "src",
    /youtube-nocookie\.com\/embed\/abcdefghijk/,
  );
  for (let i = 0; i < 4; i++) await page.keyboard.press("Escape");
  await expect(page.getByRole("searchbox")).toHaveValue("travesía");
  await close(page);
  await page
    .locator("#explorar")
    .getByText("Próximamente", { exact: true })
    .click();
  await expect(page.locator(".shelf h3")).toContainText("90 días");
  await page.getByText("Tal día como hoy").click();
  await expect(page.locator(".birthday")).toContainText("Lucía");
  await page.reload();
  await page.locator(".tile").first().click();
  await expect(country).toHaveValue("CA");
});

test("Las cuatro actividades, el pasaporte, la sala y la credencial funcionan desde el móvil", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 820 });
  await page.goto("/#club");
  await club(page, "Película misteriosa");
  await page.getByText("Otra pista").click();
  await page.locator(".answers button").first().click();
  await expect(page.locator(".correct")).toHaveCount(1);
  await close(page);
  await club(page, "Duelo de películas");
  for (let i = 0; i < 7; i++)
    await page.locator(".duel button").first().click();
  await expect(page.getByText("Nuevo duelo")).toBeVisible();
  await close(page);
  await club(page, "personaje");
  for (let i = 0; i < 5; i++)
    await page.locator(".answers button").first().click();
  await expect(page.locator(".holo canvas")).toBeVisible();
  const save = page.waitForEvent("download");
  await page.getByText("Descargar tarjeta").click();
  expect((await save).suggestedFilename()).toContain("personaje");
  await close(page);
  await club(page, "Trivia infinita");
  for (const level of ["Medio", "Difícil", "Fácil"]) {
    await page.getByText(level, { exact: true }).click();
    await expect(page.locator(".answers button")).toHaveCount(4);
    await page.locator(".answers button").last().click();
    await page.getByText("Siguiente pregunta").click();
  }
  await close(page);
  await page.locator("#club").getByText("Mi butaca").click();
  await club(page, "Pasaporte");
  await expect(page.locator(".stamped")).toHaveCount(4);
  await page.getByText("Visitar la sala secreta").click();
  await expect(page.locator(".hint")).toHaveCount(3);
  await close(page);
  for (const clue of await page.locator(".frame").all()) await clue.click();
  await club(page, "Sala secreta");
  await page.getByRole("button", { name: "Aurora" }).click();
  await expect(page.locator(".night.scene1")).toBeVisible();
  await close(page);
  await club(page, "Credencial VIP");
  await page.getByLabel("Nombre o alias").fill("Luz");
  await page.locator(".cinema-dialog select").selectOption("2");
  const png = page.waitForEvent("download");
  await page.getByText("Descargar tarjeta").click();
  expect((await png).suggestedFilename()).toContain("VIP");
  await expect(page.locator(".screen-body h3")).toHaveText("Luz");
});
test("Activar inmersión y recuperar la navegación", async ({ page }) => {
  await page.goto("/#inicio");
  await page.getByLabel("Ajustes de proyección").click();
  await page.getByText("Ultra", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-quality", "light");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveAttribute("data-quality", "ultra");
  await page.getByText("Ligera", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-quality", "light");
  await page.getByText("Activar modo inmersivo").click();
  await expect(page.locator("header")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.locator("header")).toBeVisible();
});
test("El muro protege spoilers y los votos se registran por categoría", async ({
  page,
}) => {
  let body;
  await page.route("**/api/wall", (r) => {
    if (r.request().method() === "POST") {
      body = r.request().postDataJSON();
      return r.fulfill({ status: 202, body: "" });
    }
    return r.fulfill({
      json: [
        {
          id: "abc",
          title: "La última sala",
          alias: "Ana",
          opinion: "Final secreto",
          spoiler: true,
        },
      ],
    });
  });
  let sent = false;
  await page.route("**/api/polls?*", (r) => {
    if (r.request().method() === "POST") sent = true;
    return r.fulfill({ json: [Number(sent), 0, 0, 0] });
  });
  await page.goto("/#club");
  await page.locator("#club").getByText("Comunidad", { exact: true }).click();
  await club(page, "Muro");
  await expect(page.locator(".review")).toBeVisible();
  await expect(page.getByText("Final secreto")).toBeHidden();
  await page.getByText("Revelar spoiler", { exact: true }).click();
  await expect(page.getByText("Final secreto")).toBeVisible();
  await page.getByLabel("Tu alias").fill("Luz");
  await page.getByLabel("Título recomendado").fill("Prueba");
  await page.getByLabel("Tu opinión").fill("Una película genial");
  await page.getByText("Enviar a revisión").click();
  await expect(page.getByText(/Recibimos tu/)).toBeVisible();
  expect(body).toEqual({
    title: "Prueba",
    alias: "Luz",
    opinion: "Una película genial",
    spoiler: false,
  });
  await close(page);
  await club(page, "Premios");
  await page.locator(".gala select").selectOption("3");
  await page.getByText("Votar por Lucrecia Martel").click();
  await expect(page.getByText("¡Voto registrado!")).toBeVisible();
  await page.getByText("Última gala").click();
  await expect(page.locator(".gala .winner")).toContainText("Lucrecia Martel");
  await expect(page.locator(".gala .candidates button")).toHaveCount(0);
});

test("Club carga una selección de TMDB para las portadas y los cuatro juegos", async ({
  page,
}) => {
  const titles = Array.from({ length: 12 }, (_, i) => ({
    ref: "movie/" + (i + 1000),
    title: "Función " + (i + 1),
    date: 2000 + i + "-08-15",
    genres: [i === 0 ? "Aventura" : "Drama"],
    poster: "/posters/" + i + ".webp",
    backdrop: "/images/entrada.webp",
    summary:
      "Historia de Función " +
      (i + 1) +
      " en un pequeño pueblo. Función " +
      (i + 1) +
      " regresa.",
    score: "8.1",
  }));
  let requests = 0;
  await page.route("**/api/cinema?*", (route) => {
    const query = new URL(route.request().url()).searchParams;
    if (query.get("view") === "detail")
      return route.fulfill({
        json: titles.find((v) => v.ref === query.get("ref")),
      });
    if (query.get("view") === "club") {
      requests++;
      return route.fulfill({ json: { items: titles } });
    }
    return route.fulfill({ json: { items: [] } });
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("http://127.0.0.1:5182/#club");
  await expect(page.locator(".movie-cover")).toHaveCount(4);
  await expect(page.locator("#club")).toBeInViewport();
  for (let i = 0; i < 4; i++) {
    await expect(page.locator(".cover-credit").nth(i)).toContainText(
      titles[i].title,
    );
    await expect(page.locator(".movie-cover img").nth(i)).toHaveAttribute(
      "src",
      titles[i].backdrop,
    );
  }
  await club(page, "Película misteriosa");
  const poster = page.locator(".blurry img");
  const first = await poster.getAttribute("src");
  const answer = titles.find((v) => v.poster === first)!;
  await page.getByText("Otra pista").click();
  await page.getByText("Otra pista").click();
  await expect(page.locator(".mystery p").last()).not.toContainText(
    answer.title,
  );
  await page
    .locator(".answers")
    .getByText(answer.title, { exact: true })
    .click();
  await expect(page.locator(".correct")).toHaveText(answer.title);
  await page.getByText("Otra película").click();
  await expect(poster).not.toHaveAttribute("src", first!);
  await close(page);
  await club(page, "Duelo de películas");
  await expect(page.locator(".duel strong")).toHaveCount(2);
  const entries = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const names = await page.locator(".duel strong").allTextContents();
    expect(names).toHaveLength(2);
    names.forEach((name) => entries.add(name));
    await page.locator(".duel button").first().click();
  }
  expect(entries.size).toBe(8);
  expect([...entries].every((v) => v.startsWith("Función "))).toBe(true);
  await close(page);
  await club(page, "personaje");
  for (let i = 0; i < 5; i++)
    await page.locator(".answers button").first().click();
  await expect(page.locator(".game-film strong")).toHaveText(titles[0].title);
  await page.locator(".game-film").click();
  await expect(page.locator(".sheet-top h2")).toHaveText(titles[0].title);
  await page.keyboard.press("Escape");
  await expect(page.locator(".holo canvas")).toBeVisible();
  await close(page);
  await club(page, "Trivia infinita");
  await expect(page.locator(".answers button")).toHaveCount(4);
  await page.locator(".answers button").first().click();
  await expect(page.locator(".game-film strong")).toHaveText(/^Función /);
  expect(requests).toBe(1);
});
test("El duelo completa ocho opciones cuando TMDB devuelve pocos títulos", async ({
  page,
}) => {
  await page.route("**/api/cinema?*", (route) =>
    route.fulfill({
      json: {
        items: [{ ...items[0], summary: "Una película", genres: ["Drama"] }],
      },
    }),
  );
  await page.goto("http://127.0.0.1:5182/#club");
  await expect(page.locator(".movie-cover")).toHaveCount(1);
  await club(page, "Duelo de películas");
  await expect(page.getByText("TMDB y selección local")).toBeVisible();
  for (let i = 0; i < 7; i++)
    await page.locator(".duel button").first().click();
  await expect(page.getByText("Nuevo duelo")).toBeVisible();
});
