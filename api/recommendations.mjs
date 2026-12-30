import {
  asuncionDay,
  officialTrailer,
  rating,
  tmdbQuery,
  tmdbToken,
} from "../server/tmdb.mjs";

// Solo se fija el orden de los IDs. La ficha completa se obtiene de TMDB cada día.
// Una lista de popularidad podría cambiar entre visitas durante la misma jornada.
const dailyIds = [
  11216, 157336, 129, 105, 496243, 21187, 550, 77338, 530915, 324857, 13, 155,
  265195, 120, 372058, 238, 313369, 862, 603, 10193, 27205, 335, 14160, 244786,
  389, 497, 680, 1891, 98, 807, 424, 277834, 598, 671, 37257, 475557, 128, 769,
  264644, 311, 278, 329, 6977, 637, 11, 10681, 857, 185, 4935, 64690, 62, 19995,
  489, 55, 8587, 16869, 38, 1417, 20352, 8358,
];

// Nombres comunes para los filtros de cine y televisión.
const genres = {
  12: "Aventura",
  14: "Fantasía",
  16: "Animación",
  18: "Drama",
  27: "Terror",
  28: "Acción",
  35: "Comedia",
  36: "Historia",
  37: "Wéstern",
  53: "Suspenso",
  80: "Crimen",
  99: "Documental",
  878: "Ciencia ficción",
  9648: "Misterio",
  10402: "Música",
  10749: "Romance",
  10751: "Familia",
  10752: "Bélica",
  10759: ["Acción", "Aventura"],
  10762: "Infantil",
  10763: "Noticias",
  10764: "Reality",
  10765: ["Ciencia ficción", "Fantasía"],
  10766: "Telenovela",
  10767: "Entrevistas",
  10768: "Guerra y política",
  10770: "Película de TV",
};

function card(item, media, type, day) {
  const date = item.release_date || item.first_air_date;
  const title = (item.title || item.name)?.trim();
  if (
    item.adult ||
    !Number.isSafeInteger(item.id) ||
    !title ||
    !item.overview?.trim() ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    date > day ||
    !/^\/[\w.-]+$/.test(item.poster_path)
  )
    return null;
  const ids = item.genre_ids ?? item.genres?.map((g) => g.id) ?? [];
  const labels = [...new Set(ids.flatMap((id) => genres[id] ?? []))];
  return {
    title,
    type,
    genres: labels,
    year: date.slice(0, 4),
    summary: item.overview.trim(),
    poster: "https://image.tmdb.org/t/p/w342" + item.poster_path,
    rating: rating(item),
    tmdb: "https://www.themoviedb.org/" + media + "/" + item.id,
  };
}

async function dailyFilm(query, serial, day) {
  const id = dailyIds[serial % dailyIds.length];
  const params = {
    append_to_response: "videos",
    include_video_language: "es,en",
  };
  let item = await query("movie/" + id, params);
  if (!item.overview?.trim())
    item = await query("movie/" + id, { ...params, language: "es-ES" });
  const movie = card(item, "movie", "Películas", day);
  return (
    movie && {
      ...movie,
      runtime: item.runtime || null,
      trailer: officialTrailer(item.videos),
    }
  );
}

const anime = { with_original_language: "ja", with_genres: "16" };
const sources = [
  ["movie", "Películas", {}],
  ["tv", "Series", {}],
  ["tv", "Anime", anime],
  [
    "tv",
    "K-dramas",
    {
      with_origin_country: "KR",
      with_original_language: "ko",
      with_genres: "18",
    },
  ],
  ["movie", "Anime", anime],
];

async function discover(query, [media, type, filters], serial, day) {
  const date =
    media === "movie" ? "primary_release_date.lte" : "first_air_date.lte";
  const data = await query("discover/" + media, {
    include_adult: "false",
    [date]: day,
    sort_by: "popularity.desc",
    "vote_average.gte": "6",
    "vote_count.gte": "50",
    page: String(1 + (serial % 5)),
    ...filters,
  });
  return data.results.flatMap((item) => {
    const ids = item.genre_ids ?? [];
    const isAnime = item.original_language === "ja" && ids.includes(16);
    const isKDrama =
      media === "tv" &&
      item.original_language === "ko" &&
      item.origin_country?.includes("KR") === true &&
      ids.includes(18);
    if ((type === "Anime") !== isAnime || (type === "K-dramas") !== isKDrama)
      return [];
    const entry = card(item, media, type, day);
    return entry && entry.genres.length ? [entry] : [];
  });
}

export async function recommendations(token, now = new Date()) {
  const day = asuncionDay(now);
  const serial = Date.parse(day) / 86400000;
  const query = tmdbQuery(token);
  // Una categoría vacía o caída no impide usar las demás.
  const [daily, ...groups] = await Promise.all([
    dailyFilm(query, serial, day).catch(() => null),
    ...sources.map((source) =>
      discover(query, source, serial, day).catch(() => []),
    ),
  ]);
  const items = new Map();
  for (let i = 0; i < 20; i++) {
    for (const group of groups) {
      const entry = group[i];
      if (entry) items.set(entry.tmdb, entry);
    }
  }
  return { day, daily, roulette: [...items.values()] };
}

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const token = tmdbToken();
  const result = token
    ? await recommendations(token)
    : { day: asuncionDay(new Date()), daily: null, roulette: [] };
  const formats = new Set(result.roulette.map((row) => row.type));
  if (process.env.VERCEL_ENV === "preview" && req.query?.estado === "1") {
    res.setHeader("Cache-Control", "private, no-store");
    return res.status(200).json({
      fecha: result.day,
      pelicula: result.daily?.title ?? null,
      ruleta: Object.fromEntries(
        [...formats].map((type) => [
          type,
          result.roulette.filter((row) => row.type === type).length,
        ]),
      ),
    });
  }
  // La caché de la CDN y la del navegador vencen antes de cambiar de día.
  const now = new Date();
  const [hh, mm, ss] = now
    .toLocaleTimeString("en-GB", {
      timeZone: "America/Asuncion",
      hourCycle: "h23",
    })
    .split(":")
    .map(Number);
  const remaining =
    result.day === asuncionDay(now) ? 86400 - hh * 3600 - mm * 60 - ss : 0;
  const ttl = Math.min(
    remaining,
    result.daily && formats.size === 4 ? 21600 : 120,
  );
  res.setHeader(
    "Cache-Control",
    "public, max-age=" + Math.min(300, ttl) + ", s-maxage=" + ttl,
  );
  return res.status(200).json(result);
}
