import { asset } from "../asset";
import { useState, useEffect, useRef } from "react";
import { Dices, Play } from "lucide-react";
import { catalog, filmOfDay } from "../data/catalog";
import { motionAllowed } from "../motion";
type Release = {
  title: string;
  type: string;
  date?: string;
  poster?: string;
  genre?: string;
  summary?: string;
  rating?: string;
  trailer?: string;
  region: string;
};
function Releases() {
  const [list, update] = useState<Release[]>([]);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!import.meta.env.RELEASES) return;
    const c = new AbortController();
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        fetch("/api/releases", { signal: c.signal })
          .then((r) => r.json())
          .then((rows) => {
            if (Array.isArray(rows)) update(rows);
          })
          .catch(() => {});
      },
      { rootMargin: "600px" },
    );
    obs.observe(host.current!);
    return () => {
      c.abort();
      obs.disconnect();
    };
  }, []);
  return (
    <div ref={host}>
      {list.length > 0 && (
        <div className="premieres">
          <h3>Estrenos de la semana</h3>
          <div
            className="rail"
            tabIndex={0}
            aria-label="Estrenos"
            role="region"
          >
            {list.map((v, i) => (
              <article key={i}>
                {v.poster && <img loading="lazy" src={v.poster} alt="" />}
                <small>
                  {v.type} · {v.region}
                </small>
                <h4>{v.title}</h4>
                {v.date && (
                  <time dateTime={v.date}>
                    {v.date.split("-").reverse().join("/")}
                  </time>
                )}
                {v.rating && <span> · ★ {v.rating}/10</span>}
                <p>{v.genre}</p>
                {v.summary && (
                  <details>
                    <summary>Sinopsis</summary>
                    <p>{v.summary}</p>
                  </details>
                )}
                {v.trailer && (
                  <a
                    className="btn"
                    href={v.trailer}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <Play /> Tráiler oficial
                  </a>
                )}
              </article>
            ))}
          </div>
          <small>
            <a
              href="https://www.themoviedb.org/"
              rel="noreferrer"
              target="_blank"
            >
              <img
                loading="lazy"
                width="50"
                alt="TMDB"
                src={asset("/tmdb.svg")}
              />
            </a>{" "}
            This product uses the TMDB API but is not endorsed or certified by
            TMDB.
          </small>
        </div>
      )}
    </div>
  );
}
function Roulette() {
  const [type, setType] = useState(""),
    [genre, setGenre] = useState("");
  const [pick, setPick] = useState<(typeof catalog)[number]>();
  const [running, spin] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const types = Array.from(new Set(catalog.map((v) => v.type)));
  const filtered = catalog.filter((v) => !type || v.type === type);
  const genres = Array.from(new Set(filtered.map((v) => v.genre)));
  const matches = filtered.filter((v) => !genre || v.genre === genre);
  const posters = pick ? [...catalog.filter((v) => v !== pick), pick] : catalog;
  function start() {
    const pool =
      matches.length > 1 ? matches.filter((v) => v !== pick) : matches;
    setPick(pool[Math.floor(Math.random() * pool.length)]);
    spin(true);
  }
  useEffect(() => {
    if (!running) return;
    const row = strip.current!;
    if (!motionAllowed() || !row.animate) {
      spin(false);
      return;
    }
    const animation = row.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(calc(-100% + var(--poster)))" },
      ],
      { duration: 1900, easing: "cubic-bezier(.15,.55,.18,1)" },
    );
    animation.onfinish = () => spin(false);
    return () => animation.cancel();
  }, [running]);
  return (
    <div className="roulette">
      <div className="filter">
        <span className="eyebrow">Ruleta cinematográfica</span>
        <h3>¿Qué vemos hoy?</h3>
        <div className="pair">
          <label>
            Formato
            <select
              disabled={running}
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setGenre("");
                setPick(undefined);
              }}
            >
              <option value="">Todos</option>
              {types.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Género
            <select
              disabled={running}
              value={genre}
              onChange={(e) => {
                setGenre(e.target.value);
                setPick(undefined);
              }}
            >
              <option value="">Todos</option>
              {genres.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </select>
          </label>
        </div>
        <button className="btn gold" disabled={running} onClick={start}>
          <Dices />
          {running ? "Girando…" : pick ? "Volver a girar" : "Girar ruleta"}
        </button>
      </div>
      <div className="slot" aria-hidden>
        <div className={pick ? "strip chosen" : "strip"} ref={strip}>
          {posters.map((v) => (
            <img loading="lazy" key={v.title} src={v.poster} alt="" />
          ))}
        </div>
      </div>
      <div className="verdict" role="status">
        {pick && !running && (
          <div key={pick.title}>
            <h4>{pick.title}</h4>
            <small>
              {pick.year} · {pick.type} · {pick.genre}
            </small>
            <details>
              <summary>Ver sinopsis</summary>
              <p>{pick.summary}</p>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
export function Billboard() {
  const [movie, change] = useState(() => filmOfDay());
  useEffect(() => {
    function refresh() {
      if (!document.hidden) change(filmOfDay());
    }
    const t = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return (
    <>
      <div className="daily">
        <img
          loading="lazy"
          src={movie.poster}
          alt=""
          width={307}
          height={411}
        />
        <div>
          <span className="eyebrow">Película del día</span>
          <h3>{movie.title}</h3>
          <strong>
            {movie.year} · {movie.genre}
          </strong>
          <p>{movie.summary}</p>
        </div>
      </div>
      <Releases />
      <Roulette />
    </>
  );
}
