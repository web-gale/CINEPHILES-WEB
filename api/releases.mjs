// Solo el servidor recibe la credencial de TMDB.
export async function weekly(token, now = new Date()) {
  const today = now.toLocaleDateString("sv-SE", {
    timeZone: "America/Asuncion",
  });
  const last = new Date(Date.parse(today) + 6 * 86400000)
    .toISOString()
    .slice(0, 10);
  const signal = AbortSignal.timeout(8000);
  async function query(path, params = {}) {
    const r = await fetch(
      "https://api.themoviedb.org/3/" +
        path +
        "?" +
        new URLSearchParams({ language: "es-MX", ...params }),
      { headers: { Authorization: "Bearer " + token }, signal },
    );
    if (!r.ok) throw Error("TMDB");
    return r.json();
  }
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
        append_to_response: "videos,release_dates",
        include_video_language: "es,en",
      }).catch(() => ({}));
      const dates = d.release_dates?.results
        ?.filter((r) => !m.py || r.iso_3166_1 === "PY")
        .flatMap((r) => r.release_dates)
        .filter((r) => [2, 3].includes(r.type))
        .map((r) => r.release_date.slice(0, 10))
        .filter((day) => day >= today && day <= last)
        .sort();
      const video = d.videos?.results
        ?.filter(
          (v) =>
            v.official &&
            v.site === "YouTube" &&
            v.type === "Trailer" &&
            /^[\w-]{11}$/.test(v.key),
        )
        .sort(
          (a, b) => Number(b.iso_639_1 === "es") - Number(a.iso_639_1 === "es"),
        )[0];
      const date =
        dates?.[0] || m.first_air_date || (!m.py ? m.release_date : null);
      return {
        title: m.title || m.name,
        date,
        region: m.py ? "Paraguay" : "Internacional",
        type: m.type === "tv" ? "Serie" : "Película",
        summary: d.overview || m.overview,
        genre: d.genres?.map((g) => g.name).join(" · "),
        rating: m.vote_count ? m.vote_average.toFixed(1) : null,
        poster: m.poster_path
          ? "https://image.tmdb.org/t/p/w342" + m.poster_path
          : null,
        trailer: video ? "https://www.youtube.com/watch?v=" + video.key : null,
      };
    }),
  );
  return list.sort((a, b) => (a.date || last).localeCompare(b.date || last));
}
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const token = process.env.TMDB_READ_TOKEN;
  if (!token) return res.status(200).json([]);
  try {
    const items = await weekly(token);
    res.setHeader(
      "Cache-Control",
      "public, max-age=300, s-maxage=21600, stale-while-revalidate=3600",
    );
    return res.status(200).json(items);
  } catch {
    return res.status(503).json([]);
  }
}
