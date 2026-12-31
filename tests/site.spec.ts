import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { PNG } from "pngjs";
import { readFileSync } from "node:fs";
import jsQR from "jsqr";

import {
  community as c,
  vip,
  contributor,
  daysSinceFoundation,
} from "../src/config/community";
const errorsByPage = new WeakMap<object, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("response", (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.url());
  });
  errorsByPage.set(page, errors);
  await page.goto("/");
  await page.locator("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
});
test.afterEach(({ page }) => {
  expect(errorsByPage.get(page)).toEqual([]);
});
for (const [width, height] of [
  [320, 640],
  [360, 800],
  [375, 812],
  [430, 932],
  [820, 1180],
  [1024, 768],
  [1024, 1366],
  [1280, 720],
  [1440, 900],
  [2560, 1440],
  [390, 844],
  [412, 915],
  [768, 1024],
  [1366, 768],
  [1920, 1080],
]) {
  test.describe(width + "px × " + height, () => {
    test.use({ viewport: { width, height } });
    test("portada y navegación", async ({ page }) => {
      await expect(page.locator(".intro")).toHaveCount(0);
      await expect(page.locator(".hero .join")).toBeInViewport({ ratio: 1 });
      const links = [
        c.communityUrl,
        c.communityUrl,
        c.mainGroupUrl,
        vip,
        c.cinebotGroupUrl,
        c.cinebotGroupUrl,
        contributor,
        c.communityUrl,
      ];
      await expect(page.locator(".join")).toHaveCount(links.length);
      for (const [i, url] of links.entries()) {
        const join = page.locator(".join").nth(i);
        if (url) {
          await expect(join).toHaveAttribute("href", url);
          await expect(join).toHaveAttribute("target", "_blank");
        } else {
          await expect(join).toBeDisabled();
          await expect(join).toContainText("Próximamente");
        }
      }

      await page.locator(".explore").click();
      await expect(page.locator("#salas h2")).toBeInViewport();

      for (const link of await page.locator("#nav a").all()) {
        if (width < 1060) await page.locator(".hamburger").click();
        if (!(await link.isVisible()))
          await page.locator(".community-menu button").click();
        await link.click();
        await expect(
          page.locator((await link.getAttribute("href")) as string),
        ).toBeInViewport();
      }
      await page.locator(".pass").click();
      await expect(page.locator("#entrada h2")).toBeInViewport();
      await page.locator(".top").click();
      await expect(page.locator("h1")).toBeInViewport();
      const overflow = await page.evaluate(() =>
        Array.from(
          document.querySelectorAll(
            "header,main>section,footer,.wrap,.hero,.room",
          ),
        )
          .filter((el) => el.scrollWidth > el.clientWidth + 1)
          .map((el) => el.id || el.className),
      );
      expect(overflow).toEqual([]);
      if (width === 390 || width === 1366) {
        const result = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(
          result.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        ).toEqual([]);
      }
    });
  });
}
test("chat, encuesta, acordeones, sonido y sorpresa", async ({ page }) => {
  await page.locator(".audio").click();
  await expect(page.locator(".audio")).toHaveAttribute("aria-pressed", "true");
  await page.locator(".audio").click();
  await page.locator(".crest button").click({ clickCount: 5 });
  await expect(page.locator(".secret")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".scroll").click();
  await expect(page.locator("#salas h2")).toBeInViewport();
  await page.locator(".bot-link").click();
  for (const [cmd, response] of [
    [".menu", "Elige"],
    [".pelicula", "Cinema Paradiso"],
    [".serie", "Dark"],
    [".ranking", "Spider-Man"],
    [".trivia", "¿Quién"],
    ["Hayao Miyazaki", "¡Correcto!"],
  ]) {
    await page.getByRole("button", { name: cmd, exact: true }).click();
    await expect(page.getByRole("log").locator("p").last()).toContainText(
      response,
    );
  }
  await page.getByLabel("Comando").fill(".otro");
  await page.getByLabel("Enviar").click();
  await expect(page.getByRole("log")).toContainText("No reconocí");
  const values = await page.locator(".chart strong").allTextContents();
  expect(values).toHaveLength(12);
  expect(values.reduce((s, v) => s + Number(v), 0)).toBe(100);
  for (const row of await page.locator("summary").all()) {
    await row.focus();
    await row.press("Enter");
    await expect(row.locator("..")).toHaveAttribute("open", "");
    await row.press("Space");
  }
});
test("entrada, descarga y compartir", async ({ page }) => {
  await page.addInitScript(() => {
    Object.assign(navigator, {
      canShare: () => true,
      share: async (data: ShareData) => {
        document.title = data.files?.[0]?.name || data.url || "";
      },
    });
  });
  await page.reload();
  await page.locator(".share button").click();
  await page
    .locator("dialog[open]")
    .getByRole("button", { name: "Compartir comunidad" })
    .click();
  await page.keyboard.press("Escape");
  await expect(page).toHaveTitle(c.communityUrl || "http://127.0.0.1:4173/");
  await page.locator(".pass").click();
  await page.getByLabel("Nombre o apodo").fill("María G.");
  await page
    .getByLabel("Género favorito")
    .selectOption({ label: "Ciencia ficción" });
  await page.getByLabel("Color").selectOption({ label: "Medianoche" });
  await page.getByText("Generar entrada").click();
  await expect(page.locator(".printed")).toHaveAttribute(
    "alt",
    /María G., Ciencia ficción, butaca [A-P]-\d\d/,
  );
  const downloaded = page.waitForEvent("download");
  await page.getByText("Descargar PNG").click();
  const file = await downloaded;
  const data = PNG.sync.read(readFileSync(await file.path()));
  expect([data.width, data.height]).toEqual([2100, 900]);
  if (c.communityUrl) expect(readCode(data)?.data).toBe(c.communityUrl);
  else expect(readCode(data)).toBeNull();
  await page
    .locator("#entrada")
    .getByRole("button", { name: "Compartir", exact: true })
    .click();
  await expect(page).toHaveTitle(file.suggestedFilename());
  const first = await page.locator(".printed").getAttribute("alt");
  await page.getByText("Cambiar butaca").click();
  await expect(page.locator(".printed")).not.toHaveAttribute("alt", first!);
  await expect(page.locator(".printed")).toBeVisible();
  await page.getByLabel("Nombre o apodo").fill(" ");
  await expect(page.getByText("Generar entrada")).toBeDisabled();
});
test.describe("movimiento", () => {
  test.use({ reducedMotion: "no-preference" });
  test("intro y desplazamiento sin WebGL", async ({ page }) => {
    await page.evaluate(() => sessionStorage.clear());
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
        value: function (type: string) {
          return type === "webgl2" ? null : get.call(this, type);
        },
      });
    });
    await page.reload();
    await expect(page.locator(".intro button")).toHaveCount(0);
    await expect(page.locator("[inert]")).toHaveCount(1);
    await page.keyboard.press("Tab");
    await expect(page.locator(".intro")).toBeVisible();
    await expect(page.locator(".intro")).toHaveCount(0);
    await page.reload();
    await expect(page.locator(".intro")).toBeVisible();
    await expect(page.locator(".intro")).toHaveCount(0, { timeout: 6000 });
    await expect(page.locator("h1")).toBeVisible();
    await page.locator(".explore").click();
    await expect(page.locator("#salas h2")).toBeInViewport();
    await expect(page.locator("#salas h2")).toHaveCSS("clip-path", "none");
    await expect(page.locator(".reel canvas")).toHaveCount(0);
  });
});

// El código se imprime en el talón derecho. Excluir los adornos y las perforaciones.
function readCode(image: PNG) {
  const qr = new PNG({ width: 396, height: 396 });
  PNG.bitblt(image, qr, 1566, 402, 396, 396, 0, 0);
  return jsQR(new Uint8ClampedArray(qr.data), qr.width, qr.height);
}
test("decodifica el QR de una URL local sin publicar una invitación", async ({
  page,
}) => {
  const url = "http://127.0.0.1:5182/";
  await page.route("**/src/config/community.ts*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body:
        (await response.text()) +
        '\ncommunity.communityUrl = location.origin + "/";',
    });
  });
  await page.goto(url);
  await expect(page.locator(".hero .join")).toHaveAttribute("href", url);
  await expect(page.locator(".room .join").first()).toHaveAttribute(
    "href",
    url,
  );
  await page.getByLabel("Nombre o apodo").fill("Prueba QR");
  await page.getByText("Generar entrada").click();
  const download = page.waitForEvent("download");
  await page.getByText("Descargar PNG").click();
  const data = PNG.sync.read(readFileSync(await (await download).path()));
  expect(readCode(data)?.data).toBe(url);
});
test.describe("celular", () => {
  test.use({
    reducedMotion: "no-preference",
    viewport: { width: 412, height: 915 },
    hasTouch: true,
  });
  test("intro automática, recursos y teclado", async ({ page }) => {
    await expect(page.locator(".intro")).toHaveCount(0, { timeout: 6000 });
    await expect(page.locator(".hero")).toHaveCSS("opacity", "1");
    await expect(page.locator(".hero .join")).toBeInViewport();
    await expect(page.locator("h1")).toBeInViewport();
    await page.locator(".hamburger").tap();
    await page.keyboard.press("Escape");
    await expect(page.locator(".hamburger")).toBeFocused();
    await expect(page.locator("#nav")).toBeHidden();
    await page.locator(".scroll").tap();
    await expect(page.locator("#salas h2")).toBeInViewport();
    await page.locator(".bot-link").tap();
    await expect(page.locator(".chat")).toBeInViewport();
    const resources = await page.evaluate(() =>
      performance.getEntriesByType("resource").map((e) => e.name),
    );
    expect(
      resources.some(
        (url) => url.includes("reelScene") || url.includes("/images/sala.webp"),
      ),
    ).toBe(false);
    expect(resources.some((url) => url.includes("/images/vertical.webp"))).toBe(
      true,
    );
  });
});

test("identidad, fecha de fundación, cuentas y normas por sala", async ({
  page,
}) => {
  await expect(page.locator("#nosotros time")).toHaveText(
    "19 de noviembre de 2025",
  );
  expect(daysSinceFoundation(new Date(2025, 10, 19, 23))).toBe(0);
  expect(daysSinceFoundation(new Date(2026, 10, 19, 0))).toBe(365);
  await expect(page.locator(".stats strong")).toHaveText([
    String(c.statistics.Integrantes),
    String(daysSinceFoundation()),
  ]);
  await expect(page.locator(".stats")).toContainText("Último recuento");
  await expect(page.locator(".vip")).toContainText("cero reacciones");
  for (const [room, count] of [
    ["popcorn", 6],
    ["bot", 10],
  ] as const) {
    await page.locator(".room." + room + " summary").click();
    await expect(page.locator(".room." + room + " ol")).toBeVisible();
    await expect(page.locator(".room." + room + " li")).toHaveCount(count);
  }
  await expect(page.locator(".cast")).toContainText("Fundador y dueño");
  const contact = new URL(
    (await page.locator("#equipo .join").getAttribute("href"))!,
  );
  expect(contact.origin).toBe("https://wa.me");
  expect(contact.pathname).toBe("/" + c.contributorContact);
  expect(contact.searchParams.get("text")).toBe(
    "¡Hola! Me gustaría formar parte del equipo de aportadores de CINEPHILES. ¿Cuáles son los requisitos para colaborar con la comunidad?",
  );
  for (const [name, url] of [
    ["Instagram", c.instagramUrl],
    ["TikTok", c.tiktokUrl],
  ]) {
    await expect(
      page.getByRole("link", { name: name + " · @kine.x7" }),
    ).toHaveAttribute("href", url);
  }
});
test("edición secreta, mapa, reverso y colección", async ({ page }) => {
  const goat = page.locator(".crest button");
  for (let i = 0; i < 5; i++) await goat.press("Enter");
  await page.getByText("Crear mi entrada").click();
  await page.getByLabel("Nombre o apodo").fill("Alvaro");
  await page.getByLabel("Edición").selectOption({ label: "Cabra secreta" });
  await page.locator(".map").click();
  await page.getByLabel("Butaca D-05").click();
  await page.getByText("Confirmar D-05").click();
  await page.getByText("Generar entrada").click();
  await expect(page.locator(".printed")).toHaveAttribute("alt", /D-05/);
  await page.getByText("Ver reverso").click();
  const download = page.waitForEvent("download");
  await page.getByText("Descargar PNG").click();
  const png = PNG.sync.read(readFileSync(await (await download).path()));
  expect(readCode(png)?.data).toBe(c.communityUrl);
  await page.getByText("Guardar en colección").click();
  await page.reload();
  await page.locator(".collection summary").click();
  await page.getByText(/Alvaro · Cabra/).click();
  await expect(page.locator(".printed")).toHaveAttribute("alt", /D-05/);
  await page.getByText("Eliminar", { exact: true }).click();
  await expect(page.locator(".collection")).toHaveCount(0);
});
test("QR independiente, ruleta, guía y preferencias", async ({ page }) => {
  const daily = await page.locator(".daily h3").innerText();
  await page.locator(".audio").click();
  await page.reload();
  await expect(page.locator(".audio")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".daily h3")).toHaveText(daily);
  await page.locator(".sharequick button").click();
  const download = page.waitForEvent("download");
  await page.getByText("Descargar QR").click();
  const png = PNG.sync.read(readFileSync(await (await download).path()));
  expect(
    jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data,
  ).toBe(c.communityUrl);
  await page.keyboard.press("Escape");
  await page.locator(".guide summary").click();
  await page
    .getByRole("button", { name: "¿Dónde encuentro los eventos?" })
    .click();
  await page.getByText("Ir a especiales", { exact: false }).click();
  await page.getByLabel("Formato").selectOption("Anime");
  await page.locator(".filter select").last().selectOption("Fantasía");
  await page.getByText("Girar ruleta").click();
  await expect(page.locator(".verdict")).toContainText("Fantasía");
  await page.getByText("Ver sinopsis").click();
  await expect(page.locator(".verdict p")).toBeVisible();
  await page.getByText("Volver a girar").click();
  await expect(page.locator(".verdict")).toContainText("Anime");
});
test("agenda de prueba, ICS y votos de prueba", async ({ page }) => {
  const start = new Date(Date.now() - 60000).toISOString();
  const end = new Date(Date.now() + 600000).toISOString();
  const poll = {
    start,
    end,
    id: "test",
    title: "Prueba",
    kind: "Encuesta",
    options: [
      { name: "A", poster: "/posters/0.webp" },
      { name: "B", poster: "/posters/1.webp" },
    ],
  };
  await page.route("**/src/data/program.json*", (route) =>
    route.fulfill({
      contentType: "application/javascript",
      body: "export default " + JSON.stringify({ events: [], polls: [poll] }),
    }),
  );
  let voted = false;
  await page.route("**/api/polls*", (route) => {
    if (route.request().method() === "POST") voted = true;
    return route.fulfill({ json: voted ? [1, 0] : [0, 0] });
  });
  await page.goto("http://127.0.0.1:5182/");
  await expect(page.locator(".session")).toContainText("Termina en");
  const download = page.waitForEvent("download");
  await page.getByText("Agregar al calendario").click();
  const value = readFileSync(await (await download).path(), "utf8");
  expect(value).toContain(
    "DTSTART:" + start.replace(/[-:]/g, "").split(".")[0] + "Z",
  );
  await page.getByText("Votar por A").click();
  await expect(page.locator(".candidates")).toContainText("100.0%");
  await expect(page.getByText("Votar por B")).toBeDisabled();
});
test.describe("orientación y navegación inferior", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("acceso táctil, giro y vuelta a inicio", async ({ page }) => {
    await page.locator(".explore").tap();
    await page.locator('.dock a[href="#entrada"]').tap();
    await expect(page.locator("#entrada h2")).toBeInViewport();
    await page.setViewportSize({ width: 844, height: 390 });
    await page.locator(".map").tap();
    await page.locator(".seats button").last().tap();
    await page.getByText("Confirmar H-08").tap();
    await expect(page.locator(".map")).toContainText("H-08");
    await page.locator(".brand").tap();
    await expect(page.locator("h1")).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(844);
  });
});
