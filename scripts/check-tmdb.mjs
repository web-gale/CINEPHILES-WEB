// Prueba opcional después de compilar en un entorno con la variable privada.
import { readFile, readdir } from "node:fs/promises";
import releases from "../api/releases.mjs";
import recommendations from "../api/recommendations.mjs";
import { tmdbToken } from "../server/tmdb.mjs";

const token = tmdbToken();
if (!token) throw Error("Falta la variable de lectura de TMDB.");
const assets = new URL("../dist/assets/", import.meta.url);
const expected = new Set(["/api/releases", "/api/recommendations"]);
for (const name of await readdir(assets)) {
  if (!name.endsWith(".js")) continue;
  const bundle = await readFile(new URL(name, assets), "utf8");
  if (bundle.includes(token)) throw Error("El cliente contiene la credencial.");
  for (const path of expected) if (bundle.includes(path)) expected.delete(path);
}
if (expected.size) throw Error("Faltan consultas de TMDB en el cliente.");

async function get(handler) {
  const response = {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    json(data) {
      this.body = data;
    },
  };
  await handler({ method: "GET", query: {} }, response);
  if (response.code !== 200) throw Error("No se pudo consultar TMDB.");
  return response.body;
}
function valid(item) {
  return (
    item?.title &&
    item.summary &&
    item.year &&
    item.rating &&
    item.poster?.startsWith("https://image.tmdb.org/t/p/") &&
    item.tmdb?.startsWith("https://www.themoviedb.org/")
  );
}
const { daily, roulette } = await get(recommendations);
if (!valid(daily) || !daily.runtime)
  throw Error("Falta la ficha de la película del día.");
console.log("Película del día recibida.");
for (const type of ["Películas", "Series", "Anime", "K-dramas"]) {
  const count = roulette.filter(
    (item) => item.type === type && valid(item) && item.genres.length,
  ).length;
  if (count < 2) throw Error("Faltan resultados para " + type);
  console.log(type, count);
}
const weekly = await get(releases);
if (!weekly.some((item) => item.title && item.date && item.poster))
  throw Error("No hay estrenos con fecha y póster.");
console.log("Estrenos recibidos", weekly.length);
