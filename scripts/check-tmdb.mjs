// Comprobación puntual en Vercel con el manejador real de la cartelera.
import { readFile, readdir } from "node:fs/promises";
import releases from "../api/releases.mjs";

const token = process.env.TMDB_READ_TOKEN?.trim().replace(/^Bearer\s+/i, "");
if (!token) throw Error("Falta la variable de lectura de TMDB.");

const assets = new URL("../dist/assets/", import.meta.url);
let hasReleases = false;
for (const name of await readdir(assets)) {
  if (!name.endsWith(".js")) continue;
  const bundle = await readFile(new URL(name, assets), "utf8");
  if (bundle.includes(token)) throw Error("El cliente contiene la credencial.");
  if (bundle.includes("/api/releases")) hasReleases = true;
}
if (!hasReleases) throw Error("El cliente no solicita la cartelera.");

// Adaptador mínimo para invocar el GET de Vercel sin abrir un puerto en el build.
const response = {
  setHeader() {},
  status(code) {
    this.code = code;
    return this;
  },
  json(items) {
    this.items = items;
  },
};
await releases({ method: "GET", query: {} }, response);
if (response.code !== 200 || !Array.isArray(response.items))
  throw Error("No se pudo consultar TMDB desde Vercel.");
const cards = response.items.filter(
  (item) =>
    item.title?.trim() &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.date) &&
    item.poster?.startsWith("https://image.tmdb.org/t/p/"),
);
if (!cards.length)
  throw Error("TMDB no devolvió fichas con título, fecha y póster.");
console.log("TMDB conectado. Fichas con fecha y póster recibidas:", cards.length);
