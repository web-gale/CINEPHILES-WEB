// Ejecutar con el servidor Vite local iniciado.
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  await mkdir("docs", { recursive: true });
  for (const [width, height] of [
    [1366, 768],
    [390, 844],
    [820, 1180],
    [1200, 630],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      reducedMotion: "reduce",
    });
    await page.goto(process.env.CAPTURE_URL || "http://127.0.0.1:5173/");
    await page.locator("h1").waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((img) => {
          img.loading = "eager";
          return img.decode();
        }),
      );
    });
    if (width === 1200) {
      await page.addStyleTag({
        content:
          "header,.hero .actions,.scroll,.bot-link,.quick,.lead{display:none} .theater{--bar:0px;min-height:630px;padding:0 0 45px} h1{font-size:102px} .crest img{width:75px}",
      });
      await page.screenshot({ path: "public/portada.jpg", quality: 91 });
      continue;
    }
    for (const id of ["inicio", "salas", "cinebot", "especiales", "entrada"]) {
      const target = page.locator("#" + id);
      if (id === "cinebot") {
        await page.getByText(".trivia", { exact: true }).click();
        await page.getByRole("button", { name: "Hayao Miyazaki" }).waitFor();
      }
      if (id === "entrada") {
        await page.getByLabel("Nombre o apodo").fill("Cinéfilo");
        await page.getByText("Generar entrada").click();
        await page.getByText("Ver reverso").waitFor();
      }
      if (id !== "inicio") {
        // La captura de sección se extiende a toda su altura sin superponer la barra fija.
        const rect = await target.boundingBox();
        await page.setViewportSize({
          width,
          height: Math.max(height, Math.ceil(rect.height) + 190),
        });
      }
      await target.evaluate((el) => el.scrollIntoView());
      await page.waitForTimeout(240);
      if (id === "inicio")
        await page.screenshot({
          path: "docs/" + id + "-" + width + ".jpg",
          quality: 88,
        });
      else
        await target.screenshot({
          path: "docs/" + id + "-" + width + ".jpg",
          quality: 87,
        });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
