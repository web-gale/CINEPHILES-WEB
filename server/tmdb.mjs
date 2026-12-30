// Conserva solo el código HTTP. Los errores de TMDB no se reenvían al cliente.
export class TmdbError extends Error {
  constructor(status) {
    super("TMDB");
    this.status = status;
  }
}

export function tmdbToken() {
  return process.env.TMDB_READ_TOKEN?.trim().replace(/^Bearer\s+/i, "");
}

export function tmdbQuery(token) {
  const signal = AbortSignal.timeout(8000);
  return async function query(path, params = {}) {
    const r = await fetch(
      "https://api.themoviedb.org/3/" +
        path +
        "?" +
        new URLSearchParams({ language: "es-MX", ...params }),
      { headers: { Authorization: "Bearer " + token }, signal },
    );
    if (!r.ok) throw new TmdbError(r.status);
    return r.json();
  };
}

export function officialTrailer(videos) {
  const video = videos?.results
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
  return video ? "https://www.youtube.com/watch?v=" + video.key : null;
}

export function rating(item) {
  return item.vote_count > 0 && Number.isFinite(item.vote_average)
    ? item.vote_average.toFixed(1)
    : null;
}

export function asuncionDay(now) {
  return now.toLocaleDateString("sv-SE", { timeZone: "America/Asuncion" });
}
