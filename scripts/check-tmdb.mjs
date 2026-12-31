// Prueba opcional después de compilar en un entorno con la variable privada.
import { readFile, readdir } from "node:fs/promises";
import cinema from "../api/cinema.mjs";
import releases from "../api/releases.mjs";
import recommendations from "../api/recommendations.mjs";
import { tmdbToken } from "../server/tmdb.mjs";

const token = tmdbToken();
if (!token) throw Error("Falta la variable de lectura de TMDB.");
const assets = new URL("../dist/assets/", import.meta.url);
const expected = new Set([
  "/api/releases",
  "/api/recommendations",
  "/api/cinema",
  "view=club",
]);
for (const name of await readdir(assets)) {
  if (!name.endsWith(".js")) continue;
  const bundle = await readFile(new URL(name, assets), "utf8");
  if (bundle.includes(token)) throw Error("El cliente contiene la credencial.");
  for (const path of expected) if (bundle.includes(path)) expected.delete(path);
}
if (expected.size) throw Error("Faltan consultas de TMDB en el cliente.");

async function get(handler, query = {}) {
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
  await handler({ method: "GET", query }, response);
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
const week = await get(cinema, { view: "week" });
if (
  week.items.length !== 10 ||
  !week.items.some((v) => v.ref.startsWith("movie/") && v.backdrop)
)
  throw Error("Faltan tendencias o fondos.");
const club = await get(cinema, { view: "club" });
const films = club.items.filter(
  (film) =>
    film.ref.startsWith("movie/") &&
    film.title &&
    film.date &&
    film.date <= club.day &&
    film.genres?.length &&
    film.summary &&
    film.poster?.startsWith("https://image.tmdb.org/t/p/"),
);
if (
  new Set(films.map((film) => film.ref)).size < 8 ||
  films.length !== club.items.length
)
  throw Error("Faltan películas completas para el Club.");
async function hasImage(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    await res.body?.cancel();
    return res.ok && res.headers.get("content-type")?.startsWith("image/");
  } catch {
    return false;
  }
}
await Promise.all(
  films.slice(0, 4).map(async ({ backdrop, poster }) => {
    if (backdrop && (await hasImage(backdrop))) return;
    if (!(await hasImage(poster))) throw Error("Falta una portada del Club.");
  }),
);
console.log("Películas del Club recibidas", films.length);
console.log("Las cuatro portadas del Club están disponibles.");
const found = await get(cinema, { view: "search", q: "Interstellar" });
if (!found.items.some((v) => v.ref === "movie/157336"))
  throw Error("No se encontró la ficha solicitada.");
const details = await get(cinema, { view: "detail", ref: "movie/157336" });
if (
  !details.cast.length ||
  !details.directors.length ||
  !details.related.length
)
  throw Error("Faltan créditos o similares.");
const regions = Object.keys(details.markets);
if (
  !regions.includes("CA") ||
  !regions.includes("US") ||
  !regions.some((code) => ["MX", "AR", "CO", "PY", "BR", "CL"].includes(code))
)
  throw Error("Faltan datos regionales.");
const person = await get(cinema, {
  view: "detail",
  ref: details.directors[0].ref,
});
if (!person.related.length) throw Error("No se obtuvo la filmografía.");
const upcoming = await get(cinema, { view: "calendar" });
if (!upcoming.items.length) throw Error("No hay próximos estrenos.");
const past = await get(cinema, { view: "history" });
if (!past.items.length && !past.birthdays.length)
  throw Error("No se recibieron efemérides.");
console.log(
  "Búsqueda, tendencias, créditos, efemérides, estrenos y disponibilidad de TMDB comprobados.",
);
