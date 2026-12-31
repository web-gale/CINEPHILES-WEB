import {
  TmdbError,
  tmdbToken,
  tmdbQuery,
  officialTrailer,
  rating,
  asuncionDay,
} from "../server/tmdb.mjs";

export async function weekly(token, now = new Date()) {
  const today = asuncionDay(now);
  const last = new Date(Date.parse(today) + 6 * 86400000)
    .toISOString()
    .slice(0, 10);
  const query = tmdbQuery(token);
  async function discover(type, py = false) {
    const field = type === "tv" ? "first_air_date" : "release_date";
    const movies = await query("discover/" + type, {
      [field + ".gte"]: today,
      [field + ".lte"]: last,
      include_adult: "false",
      sort_by: "popularity.desc",
      ...(type === "movie"
        ? { with_release_type: "2|3", ...(py ? { region: "PY" } : {}) }
        : {}),
    });
    return movies.results
      .filter((m) => !m.adult && Number.isInteger(m.id))
      .slice(0, 5)
      .map((m) => ({ ...m, type, py }));
  }
  const [movies, tv] = await Promise.all([
    discover("movie", true).then((list) =>
      list.length ? list : discover("movie"),
    ),
    discover("tv"),
  ]);
  const list = await Promise.all(
    [...movies, ...tv].map(async (m) => {
      const d = await query(m.type + "/" + m.id, {
        append_to_response:
          m.type === "movie" ? "videos,release_dates" : "videos",
        include_video_language: "es,en",
      }).catch(() => ({}));
      const dates = d.release_dates?.results
        ?.filter((r) => !m.py || r.iso_3166_1 === "PY")
        .flatMap((r) => r.release_dates)
        .filter((r) => [2, 3].includes(r.type))
        .map((r) => r.release_date.slice(0, 10))
        .filter((day) => day >= today && day <= last)
        .sort();
      const date =
        dates?.[0] || m.first_air_date || (!m.py ? m.release_date : null);
      return {
        ref: m.type + "/" + m.id,
        title: m.title || m.name,
        date,
        region: m.py ? "Paraguay" : "Internacional",
        type: m.type === "tv" ? "Serie" : "Película",
        summary: d.overview || m.overview,
        genre: d.genres?.map((g) => g.name).join(" · "),
        rating: rating(m),
        poster: m.poster_path
          ? "https://image.tmdb.org/t/p/w342" + m.poster_path
          : null,
        trailer: officialTrailer(d.videos),
      };
    }),
  );
  return list.sort((a, b) => (a.date || last).localeCompare(b.date || last));
}
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const check =
    process.env.VERCEL_ENV === "preview" && req.query?.estado === "1";
  const token = tmdbToken();
  if (check) {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
  }
  if (!token) {
    if (check)
      return res
        .status(200)
        .end(
          "Falta TMDB_READ_TOKEN en este despliegue. Guardá la variable en Preview y volvé a desplegar la rama.",
        );
    return res.status(200).json([]);
  }
  try {
    const items = await weekly(token);
    if (check) {
      return res
        .status(200)
        .end(
          items.length
            ? `TMDB conectado. La cartelera de esta semana tiene ${items.length === 1 ? "un título" : items.length + " títulos"}.`
            : "TMDB conectado. La consulta de esta semana no devolvió estrenos.",
        );
    }
    res.setHeader(
      "Cache-Control",
      "public, max-age=300, s-maxage=21600, stale-while-revalidate=3600",
    );
    return res.status(200).json(items);
  } catch (error) {
    if (check) {
      const status = error instanceof TmdbError ? error.status : null;
      if (status === 401 || status === 403)
        return res
          .status(502)
          .end(
            "TMDB rechazó el acceso. Revisá el API Read Access Token en Vercel y volvé a desplegar la rama.",
          );
      if (status === 429)
        return res
          .status(503)
          .end(
            "TMDB recibió demasiadas consultas. Volvé a intentarlo en unos minutos.",
          );
      return res
        .status(503)
        .end(
          "No se pudo consultar TMDB en este momento. Volvé a intentarlo en unos minutos.",
        );
    }
    return res.status(503).json([]);
  }
}
