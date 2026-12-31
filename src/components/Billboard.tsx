import { asset } from "../asset";
import { useState, useEffect, useRef } from "react";
import { Trailer } from "./Cinema";
import { openFilm } from "../cinema";
import {
  catalog,
  dayKey,
  filmOfDay,
  type Recommendation,
} from "../data/catalog";
import { Daily, Roulette } from "./Recommendations";
type Release = {
  ref?: string;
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
function Releases({ list }: { list: Release[] }) {
  return (
    <div className="premieres">
      <h3>Estrenos de la semana</h3>
      <div className="rail" tabIndex={0} aria-label="Estrenos" role="region">
        {list.map((v, i) => (
          <article key={i}>
            {v.ref ? (
              <button className="open-release" onClick={() => openFilm(v.ref!)}>
                {v.poster && <img loading="lazy" src={v.poster} alt="" />}
                {v.title} ↗
              </button>
            ) : (
              <h4>{v.title}</h4>
            )}
            <small>
              {v.type} · {v.region}
            </small>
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
            {v.trailer && <Trailer url={v.trailer} />}
          </article>
        ))}
      </div>
    </div>
  );
}
type Selection = {
  day: string;
  daily: Recommendation | null;
  roulette: Recommendation[];
};

function useBillboard() {
  const host = useRef<HTMLDivElement>(null);
  const [releases, show] = useState<Release[]>([]);
  const [selection, select] = useState<Selection | null>(null);
  const [pending, wait] = useState(Boolean(import.meta.env.RELEASES));
  const [day, setDay] = useState(() => dayKey());
  useEffect(() => {
    let active = false;
    let requested = "";
    let controller: AbortController | undefined;
    let timeout: number;
    function refresh() {
      if (document.hidden) return;
      const current = dayKey();
      setDay(current);
      if (!active || current === requested || !import.meta.env.RELEASES) return;
      requested = current;
      controller?.abort();
      clearTimeout(timeout);
      controller = new AbortController();
      const { signal } = controller;
      timeout = window.setTimeout(() => controller?.abort(), 12000);
      wait(true);
      select(null);
      show([]);
      async function load<T>(path: string): Promise<T | null> {
        try {
          const response = await fetch(path, { signal });
          if (response.ok) return await response.json();
        } catch {
          /* Si la conexión falla, se conserva el catálogo local. */
        }
        return null;
      }
      const picks = load<Selection>("/api/recommendations").then((data) => {
        if (current !== requested) return;
        if (data && Array.isArray(data.roulette)) select(data);
        wait(false);
      });
      const weekly = load<Release[]>("/api/releases").then((data) => {
        if (current === requested && Array.isArray(data)) show(data);
      });
      void Promise.all([picks, weekly]).then(() => {
        if (current === requested) clearTimeout(timeout);
      });
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        active = true;
        refresh();
      },
      { rootMargin: "900px" },
    );
    observer.observe(host.current!);
    const clock = setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      requested = "";
      observer.disconnect();
      clearInterval(clock);
      clearTimeout(timeout);
      controller?.abort();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return { host, day, releases, selection, pending };
}

export function Billboard() {
  const { host, day, releases, selection, pending } = useBillboard();
  const remote = selection?.roulette ?? [];
  const available = new Set(remote.map((v) => v.type));
  const choices = [...remote, ...catalog.filter((v) => !available.has(v.type))];
  return (
    <div ref={host}>
      <Daily
        key={"daily-" + day}
        movie={selection?.daily ?? filmOfDay()}
        pending={pending}
      />
      {releases.length > 0 && <Releases list={releases} />}
      <Roulette key={day} choices={choices} pending={pending} />
      {(releases.length > 0 || remote.length > 0 || selection?.daily) && (
        <small className="tmdb-credit">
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
      )}
    </div>
  );
}
