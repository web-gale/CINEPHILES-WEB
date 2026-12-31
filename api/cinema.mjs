import { genreLabels } from "../server/genres.mjs";
import {
  tmdbToken,
  tmdbQuery,
  asuncionDay,
  officialTrailer,
  rating,
} from "../server/tmdb.mjs";
import { birthday } from "../server/birthdays.mjs";
import markets from "../src/data/markets.json" with { type: "json" };

const mediaTypes = ["movie", "tv", "person"];
const image = (path, size = "w342") =>
  /^\/[\w.-]+$/.test(path) ? "https://image.tmdb.org/t/p/" + size + path : null;
function list(items = [], fallback, limit = 20) {
  const titles = new Map();
  for (const item of items) {
    const media = item.media_type || fallback;
    const title = (item.title || item.name)?.trim();
    if (
      !title ||
      !mediaTypes.includes(media) ||
      item.adult ||
      !Number.isSafeInteger(item.id) ||
      item.id < 1
    )
      continue;
    const ref = media + "/" + item.id;
    if (titles.has(ref)) continue;
    titles.set(ref, {
      ref,
      title,
      poster: image(item.poster_path || item.profile_path),
      backdrop: image(item.backdrop_path, "w1280"),
      date: item.release_date || item.first_air_date || null,
      score: rating(item),
      role: item.character || item.job || item.known_for_department || null,
    });
    if (titles.size >= limit) break;
  }
  return [...titles.values()];
}

function providers(data) {
  const output = {};
  for (const [iso, market] of Object.entries(data?.results || {})) {
    if (!Object.hasOwn(markets, iso)) continue;
    const options = {};
    for (const key of ["flatrate", "free", "ads", "rent", "buy"]) {
      const names = [
        ...new Set(
          (market[key] || []).map((v) => v.provider_name).filter(Boolean),
        ),
      ];
      if (names.length) options[key] = names;
    }
    if (Object.keys(options).length)
      output[iso] = {
        options,
        link: /^https:\/\/www\.themoviedb\.org\//.test(market.link)
          ? market.link
          : null,
      };
  }
  return output;
}

async function detail(query, ref) {
  const media = ref.split("/")[0];
  const person = media === "person";
  const item = await query(ref, {
    append_to_response: person
      ? "combined_credits"
      : "credits,videos,similar,watch/providers",
    include_video_language: "es,en",
  });
  const [base] = list([item], media);
  if (!base || base.ref !== ref) return null;
  if (person) {
    const credits = item.combined_credits || {};
    const works = [
      ...(credits.cast || []),
      ...(credits.crew || []).filter((v) =>
        ["Director", "Creator", "Writer"].includes(v.job),
      ),
    ].sort((a, b) => b.popularity - a.popularity);
    return {
      ...base,
      summary: item.biography,
      born: item.birthday,
      place: item.place_of_birth,
      related: list(works, undefined, 12),
    };
  }
  // Algunas fichas de TV no incluyen plataformas en la respuesta combinada.
  const availability =
    item["watch/providers"] ??
    (await query(ref + "/watch/providers").catch(() => null));
  const directors =
    media === "tv"
      ? item.created_by
      : item.credits?.crew?.filter((v) => v.job === "Director");
  return {
    ...base,
    summary: item.overview,
    genres: item.genres?.map((v) => v.name),
    runtime: item.runtime || item.episode_run_time?.[0],
    seasons: item.number_of_seasons,
    trailer: officialTrailer(item.videos),
    cast: list(item.credits?.cast, "person", 10),
    directors: list(directors, "person", 5),
    related: list(item.similar?.results, media, 10),
    markets: providers(availability),
  };
}

function offset(day, n) {
  return new Date(Date.parse(day) + n * 86400000).toISOString().slice(0, 10);
}
// Dos selecciones complementarias. Cada partida usa un conjunto estable y
// puede continuar si TMDB deja de responder después de la carga inicial.
async function clubMovies(query, day) {
  const page = 1 + ((Date.parse(day) / 86400000) % 6);
  const sources = await Promise.allSettled(
    ["popularity.desc", "vote_average.desc"].map((sort_by) =>
      query("discover/movie", {
        sort_by,
        page: String(page),
        include_adult: "false",
        include_video: "false",
        "primary_release_date.lte": day,
        "vote_count.gte": sort_by === "popularity.desc" ? "300" : "2000",
        "vote_average.gte": "6",
      }),
    ),
  );
  if (sources.every((r) => r.status === "rejected")) throw Error("TMDB");
  const films = new Map();
  const names = new Set();
  const rows = sources.map((r) =>
    r.status === "fulfilled" ? (r.value.results ?? []) : [],
  );
  for (let n = 0; n < 20; n++)
    for (const batch of rows) {
      const movie = batch[n];
      if (
        !movie ||
        (movie.media_type && movie.media_type !== "movie") ||
        !movie.overview?.trim()
      )
        continue;
      const [base] = list([movie], "movie");
      if (
        !base?.poster ||
        !/^\d{4}-\d{2}-\d{2}$/.test(base.date) ||
        base.date > day ||
        films.has(base.ref)
      )
        continue;
      const genres = genreLabels(movie);
      const name = base.title.normalize("NFKC").toLocaleLowerCase("es");
      if (!genres.length || names.has(name)) continue;
      names.add(name);
      films.set(base.ref, { ...base, genres, summary: movie.overview.trim() });
    }
  return { day, items: [...films.values()] };
}

async function calendar(query, day) {
  const first = offset(day, 1),
    last = offset(day, 90);
  const data = await query("discover/movie", {
    "primary_release_date.gte": first,
    "primary_release_date.lte": last,
    sort_by: "popularity.desc",
    include_adult: "false",
  });
  return list(data.results, "movie")
    .filter((v) => v.date >= first && v.date <= last)
    .sort((a, b) => a.date.localeCompare(b.date));
}

async function history(query, day) {
  const year = Number(day.slice(0, 4));
  const date = day.slice(4);
  const dates = [5, 10, 15, 20, 25, 30, 40, 50]
    .map((n) => String(year - n) + date)
    .filter((d) => offset(d, 0) === d);
  const [actor, ...premieres] = await Promise.all([
    birthday(query, day).catch(() => null),
    ...dates.map(async (d) => {
      const r = await query("discover/movie", {
        "primary_release_date.gte": d,
        "primary_release_date.lte": d,
        include_adult: "false",
        sort_by: "popularity.desc",
      }).catch(() => null);
      return list(r?.results, "movie").find((v) => v.date === d);
    }),
  ]);
  return {
    day,
    birthdays: actor ? list([actor], "person") : [],
    items: premieres.filter(Boolean),
  };
}

export async function cinema(req, res, token, now = new Date()) {
  if (req.method !== "GET") return res.status(405).end();
  if (!token) return res.status(503).json({ unavailable: true });
  const { view, ref, q } = req.query;
  const day = asuncionDay(now);
  const query = tmdbQuery(token);
  let result;
  try {
    switch (view) {
      case "club":
        result = await clubMovies(query, day);
        break;
      case "week": {
        const r = await query("trending/all/week");
        result = {
          items: list(
            r.results.filter((v) => v.media_type !== "person"),
            undefined,
            10,
          ),
        };
        break;
      }
      case "calendar":
        result = { day, items: await calendar(query, day) };
        break;
      case "history":
        result = await history(query, day);
        break;
      case "search": {
        if (typeof q !== "string" || q.trim().length < 2 || q.length > 80)
          return res.status(400).end();
        const r = await query("search/multi", {
          query: q.trim(),
          include_adult: "false",
        });
        result = { items: list(r.results) };
        break;
      }
      case "detail":
        if (
          typeof ref !== "string" ||
          !/^(movie|tv|person)\/[1-9]\d{0,8}$/.test(ref)
        )
          return res.status(400).end();
        result = await detail(query, ref);
        if (!result) return res.status(404).end();
        break;
      default:
        return res.status(400).end();
    }
    res.setHeader(
      "Cache-Control",
      view === "search"
        ? "private, no-store"
        : "public, max-age=180, s-maxage=3600",
    );
    return res.status(200).json(result);
  } catch (e) {
    return res.status(e.status === 404 ? 404 : 503).json({ unavailable: true });
  }
}
export default function handler(req, res) {
  return cinema(req, res, tmdbToken());
}
