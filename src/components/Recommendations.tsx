import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Dices, Star } from "lucide-react";
import { asset } from "../asset";
import { type Recommendation } from "../data/catalog";
import { motionAllowed } from "../motion";

import { Trailer } from "./Cinema";
import { openFilm, filmRef, stamp } from "../cinema";
function Poster({ item }: { item: Recommendation }) {
  return (
    <img
      src={item.poster}
      loading="lazy"
      decoding="async"
      alt=""
      onError={(e) => {
        const img = e.currentTarget;
        if (!img.classList.contains("missing-poster")) {
          img.classList.add("missing-poster");
          img.src = asset("/cabra.svg");
        }
      }}
    />
  );
}

function Facts({ item }: { item: Recommendation }) {
  const meta = [
    item.year,
    item.runtime && item.runtime + " min",
    ...item.genres,
  ].filter(Boolean);
  return (
    <div className="film-facts">
      {item.rating && (
        <span className="score">
          <Star size={15} fill="currentColor" aria-hidden />
          {item.rating}/10
        </span>
      )}
      <span>{meta.join(" · ")}</span>
    </div>
  );
}

function FilmLink({ item }: { item: Recommendation }) {
  return item.tmdb ? (
    <a
      className="film-link"
      href={item.tmdb}
      target="_blank"
      rel="noreferrer"
      aria-label={"Ver " + item.title + " en TMDB"}
    >
      Ficha en TMDB <ArrowUpRight aria-hidden size={17} />
    </a>
  ) : null;
}

export function Daily({
  movie,
  pending,
}: {
  movie: Recommendation;
  pending: boolean;
}) {
  const [more, expand] = useState(false);
  const long = movie.summary.length > 280;
  return (
    <article className="daily" aria-busy={pending}>
      {pending ? (
        <div className="poster-placeholder" />
      ) : filmRef(movie.tmdb) ? (
        <button
          className="daily-poster tilt"
          aria-label={"Abrir ficha de " + movie.title}
          onClick={() => openFilm(filmRef(movie.tmdb)!)}
        >
          <Poster key={movie.poster} item={movie} />
        </button>
      ) : (
        <Poster key={movie.poster} item={movie} />
      )}
      <div>
        <span className="eyebrow">Película del día</span>
        {pending ? (
          <p role="status">Cargando la función de hoy…</p>
        ) : (
          <>
            <h3>{movie.title}</h3>
            <Facts item={movie} />
            <p id="daily-summary">
              {long && !more
                ? movie.summary.slice(0, 280).replace(/\s+\S*$/, "") + "…"
                : movie.summary}
              {long && (
                <>
                  {" "}
                  <button
                    className="more-film"
                    aria-expanded={more}
                    aria-controls="daily-summary"
                    onClick={() => expand(!more)}
                  >
                    {more ? "Leer menos" : "Leer más"}
                  </button>
                </>
              )}
            </p>
            {movie.tmdb && (
              <div className="movie-links">
                {movie.trailer && <Trailer url={movie.trailer} />}
                {filmRef(movie.tmdb) && (
                  <button
                    className="btn"
                    onClick={() => openFilm(filmRef(movie.tmdb)!)}
                  >
                    Dónde verla
                  </button>
                )}
                <FilmLink item={movie} />
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}

// La tira mueve un máximo de diez pósteres. La imagen elegida queda centrada
// entre sus vecinas y la selección se hace sobre todas las coincidencias.
function reel(matches: Recommendation[], pick?: Recommendation) {
  if (matches.length <= 1) return matches;
  const center = pick ? matches.indexOf(pick) : 0;
  const before = pick ? 8 : 1;
  const start = center + matches.length - (before % matches.length);
  return Array.from(
    { length: before + 2 },
    (_, i) => matches[(start + i) % matches.length],
  );
}

export function Roulette({
  choices,
  pending,
}: {
  choices: Recommendation[];
  pending: boolean;
}) {
  const [type, setType] = useState("");
  const [genre, setGenre] = useState("");
  const [pick, setPick] = useState<Recommendation>();
  const [running, spin] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const types = ["Películas", "Series", "Anime", "K-dramas"];
  const filtered = choices.filter((v) => !type || v.type === type);
  const genres = [...new Set(filtered.flatMap((v) => v.genres))].sort((a, b) =>
    a.localeCompare(b, "es"),
  );
  const matches = filtered.filter((v) => !genre || v.genres.includes(genre));
  const single = matches.length === 1;

  function buttonText() {
    if (pending) return "Cargando…";
    if (running) return "Girando…";
    if (single) return pick ? "Quitar filtros" : "Ver recomendación";
    return pick ? "Volver a girar" : "Girar ruleta";
  }

  function selectType(next: string) {
    setType(next);
    setGenre("");
    setPick(undefined);
  }

  function start() {
    if (single && pick) {
      selectType("");
      return;
    }
    const pool = single
      ? matches
      : matches.filter((v) =>
          v.tmdb ? v.tmdb !== pick?.tmdb : v.title !== pick?.title,
        );
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPick(chosen);
    stamp("Ruleta");
    stamp(chosen.genres[0]);
    spin(!single && motionAllowed());
  }

  useEffect(() => {
    if (!running) return;
    const row = strip.current!;
    if (!row.animate) {
      spin(false);
      return;
    }
    const animation = row.animate(
      [
        { transform: "translateX(calc(-1 * var(--poster) - 12px))" },
        { transform: "translateX(calc(-100% + 2 * var(--poster) + 12px))" },
      ],
      { duration: 1750, easing: "cubic-bezier(.47,.03,.16,1)" },
    );
    animation.onfinish = () => spin(false);
    return () => animation.cancel();
  }, [running]);

  return (
    <div className="roulette" aria-busy={pending}>
      <div className="filter">
        <span className="eyebrow">Ruleta cinematográfica</span>
        <h3>¿Qué vemos hoy?</h3>
        <div className="pair">
          <label>
            Formato
            <select
              disabled={pending || running}
              value={type}
              onChange={(e) => selectType(e.target.value)}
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
              disabled={pending || running}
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
        <button
          className="btn gold"
          disabled={pending || running || !matches.length}
          onClick={start}
        >
          <Dices aria-hidden />
          {buttonText()}
        </button>
        {!pending && (
          <small className="match-count">
            {single ? "1 título" : matches.length + " títulos"} con estos
            filtros
          </small>
        )}
      </div>
      <div className={"slot" + (running ? " spinning" : pick ? " landed" : "")}>
        {pick && !running && filmRef(pick.tmdb) && (
          <button
            aria-label={"Abrir ficha de " + pick.title + " en la ruleta"}
            className="winning-poster"
            onClick={() => openFilm(filmRef(pick.tmdb)!)}
          />
        )}
        <div
          aria-hidden
          className={single || pending ? "strip single" : "strip"}
          ref={strip}
        >
          {pending ? (
            <div className="poster-placeholder" />
          ) : (
            reel(matches, pick).map((v, i) => (
              <Poster key={i + v.poster} item={v} />
            ))
          )}
        </div>
      </div>
      <div className="verdict" role="status" aria-atomic="true">
        {pick && !running && (
          <div key={pick.tmdb ?? pick.title}>
            <h4>{pick.title}</h4>
            <small>{pick.type}</small>
            <Facts item={pick} />
            <details>
              <summary>Ver sinopsis</summary>
              <p>{pick.summary}</p>
            </details>
            {filmRef(pick.tmdb) && (
              <button
                className="btn"
                onClick={() => openFilm(filmRef(pick.tmdb)!)}
              >
                Ficha y plataformas
              </button>
            )}
            <FilmLink item={pick} />
          </div>
        )}
      </div>
    </div>
  );
}
