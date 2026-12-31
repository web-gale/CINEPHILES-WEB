import { useState, useEffect, useRef, lazy, Suspense } from "react";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  X,
  ArrowLeft,
  MapPin,
  ArrowUpRight,
  Clapperboard,
  Star,
  CalendarDays,
} from "lucide-react";
import { asset } from "../asset";
import { readLocal, saveLocal } from "../audio";
import {
  type Movie,
  type Detail,
  online,
  library,
  category,
  displayDate,
  panel,
  openFilm,
  useDay,
  useCinema,
} from "../cinema";
import markets from "../data/markets.json";
import { motionAllowed, useQuality } from "../motion";
import { Clue } from "./Clue";
const ClubPanel = lazy(() => import("./ClubPanel"));
const Options = lazy(() => import("./Options"));
export function Projection() {
  const { data } = useCinema("view=week");
  const covers =
    data?.items
      .filter((v) => v.backdrop && v.ref.startsWith("movie/"))
      .slice(0, 5) || [];
  const [index, choose] = useState(0);
  const [playing, play] = useState(true);
  const mode = useQuality();
  const [visible, show] = useState(true);
  const cover = covers[index % covers.length];
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => show(e.isIntersecting));
    watch.observe(document.getElementById("inicio")!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!playing || covers.length < 2 || !visible || mode === "light") return;
    const interval = setInterval(() => {
      if (
        !document.hidden &&
        !document.querySelector("dialog[open]") &&
        motionAllowed()
      )
        choose((i) => (i + 1) % covers.length);
    }, 9000);
    return () => clearInterval(interval);
  }, [playing, covers.length, visible, mode]);
  if (!cover) return null;
  return (
    <>
      <div className="projection" aria-hidden>
        <img
          key={cover.ref}
          alt=""
          src={cover.backdrop}
          fetchPriority="low"
          onError={(e) => (e.currentTarget.hidden = true)}
        />
      </div>
      <div className="playing">
        {mode !== "light" && covers.length > 1 && (
          <button
            aria-label={playing ? "Pausar fondos" : "Reanudar fondos"}
            onClick={() => play(!playing)}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
          </button>
        )}
        <button title={cover.title} onClick={() => openFilm(cover.ref)}>
          <span>{cover.title}</span>
        </button>
        <button
          aria-label="Siguiente fondo"
          onClick={() => choose((index + 1) % covers.length)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </>
  );
}

function Tile({
  item,
  rank,
  note,
}: {
  item: Movie;
  rank?: number;
  note?: string;
}) {
  return (
    <button
      className={"tile" + (rank ? " ranked" : "")}
      onClick={() => openFilm(item.ref)}
    >
      <span className={category(item) === "Persona" ? "art" : "art tilt"}>
        {item.poster ? (
          <img
            src={item.poster}
            alt=""
            loading="lazy"
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
          />
        ) : (
          <Clapperboard />
        )}
        {item.score && (
          <span className="tile-score">
            <Star size={13} fill="currentColor" />
            {item.score}
          </span>
        )}
      </span>
      {rank && <b aria-label={"Puesto " + rank}>{rank}</b>}
      <strong>{item.title}</strong>
      <span>
        {note ||
          [category(item), item.date?.slice(0, 4)].filter(Boolean).join(" · ")}
      </span>
    </button>
  );
}
function Rail({
  items,
  ranked = false,
  calendar = false,
  label,
}: {
  items: Movie[];
  ranked?: boolean;
  calendar?: boolean;
  label: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!calendar) return;
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, [calendar]);
  function countdown(date: string) {
    const minutes = Math.max(
      0,
      Math.ceil((Date.parse(date + "T00:00:00-03:00") - now) / 60000),
    );
    return (
      displayDate(date) +
      " · " +
      (minutes
        ? Math.floor(minutes / 1440) +
          " d " +
          (Math.floor(minutes / 60) % 24) +
          " h " +
          (minutes % 60) +
          " min"
        : "Hoy")
    );
  }
  const scroll = (direction: number) =>
    track.current?.scrollBy({
      left: direction * track.current.clientWidth * 0.85,
      behavior: motionAllowed() ? "smooth" : "auto",
    });
  return (
    <div className="shelf">
      <div className="shelf-head">
        <h3>{label}</h3>
        <button
          className="icon"
          aria-label={"Anterior en " + label}
          onClick={() => scroll(-1)}
        >
          <ChevronLeft />
        </button>
        <button
          className="icon"
          aria-label={"Siguiente en " + label}
          onClick={() => scroll(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div ref={track} className="shelf-track">
        {items.map((v, i) => (
          <Tile
            key={v.ref}
            item={v}
            rank={ranked ? i + 1 : undefined}
            note={calendar && v.date ? countdown(v.date) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
export function Credit() {
  return (
    <small className="tmdb-credit">
      <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">
        <img src={asset("/tmdb.svg")} alt="TMDB" width="53" />
      </a>{" "}
      This product uses the TMDB API but is not endorsed or certified by TMDB.
    </small>
  );
}
export function Discover() {
  const [view, set] = useState("week");
  const day = useDay();
  const { data, pending, reload } = useCinema(
    "view=" + view + (view === "week" ? "" : "&day=" + day),
  );
  return (
    <section id="explorar">
      <div className="wrap">
        <span className="eyebrow">Selección de cine y series</span>
        <div className="title-row">
          <h2 className="reveal">
            Descubrí <em>tu próxima función</em>
          </h2>
          <button className="btn" onClick={() => panel("search")}>
            <Search />
            Buscar en el catálogo
          </button>
        </div>
        <div className="pills">
          {Object.entries({
            week: "Top 10",
            calendar: "Próximamente",
            history: "Tal día como hoy",
          }).map(([key, text]) => (
            <button
              key={key}
              aria-pressed={view === key}
              onClick={() => set(key)}
            >
              {text}
            </button>
          ))}
        </div>
        <div key={view} className="discover-content">
          {pending ? (
            <p role="status">Preparando la cartelera…</p>
          ) : !data ? (
            <>
              {!online && view !== "week" && (
                <p>
                  Esta sección necesita una conexión a TMDB. Mientras tanto,
                  podés explorar la selección local.
                </p>
              )}
              {online && (
                <p role="status">
                  TMDB no está disponible.{" "}
                  <button className="text-gold" onClick={reload}>
                    Reintentar
                  </button>
                </p>
              )}
              <Rail label="Selección de la comunidad" items={library} />
            </>
          ) : view === "history" ? (
            <>
              <p className="date-line">
                <CalendarDays />
                {displayDate(data.day || day)}
              </p>
              {data.birthdays?.map((actor) => (
                <button
                  className="birthday"
                  key={actor.ref}
                  onClick={() => openFilm(actor.ref)}
                >
                  {actor.poster && <img src={actor.poster} alt="" />}
                  <span>
                    Hoy cumple años <strong>{actor.title}</strong>Ver
                    filmografía ↗
                  </span>
                </button>
              ))}
              {data.items.length > 0 ? (
                <Rail label="Aniversarios de estreno" items={data.items} />
              ) : (
                <p>No encontramos aniversarios para hoy.</p>
              )}
            </>
          ) : data.items.length ? (
            <Rail
              items={data.items}
              label={
                view === "week"
                  ? "Tendencias de la semana"
                  : "Estrenos internacionales · próximos 90 días"
              }
              ranked={view === "week"}
              calendar={view === "calendar"}
            />
          ) : (
            <p>Sin títulos confirmados por el momento.</p>
          )}
        </div>
        {data && <Credit />}
        <Clue index={1} />
      </div>
    </section>
  );
}

function Finder() {
  const [text, set] = useState("");
  const [query, search] = useState("");
  useEffect(() => {
    const t = setTimeout(() => search(text.trim()), 350);
    return () => clearTimeout(t);
  }, [text]);
  const { data, pending, reload } = useCinema(
    query.length >= 2 ? "view=search&q=" + encodeURIComponent(query) : "",
  );
  const matches =
    data?.items ||
    library.filter((v) => v.title.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <h2>Buscar en el catálogo</h2>
      <label>
        Películas, series, anime, intérpretes y dirección
        <input
          type="search"
          autoFocus
          placeholder="Probá con un título o un nombre"
          maxLength={80}
          value={text}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {query.length < 2 ? (
        <p>Escribí al menos dos caracteres.</p>
      ) : pending ? (
        <p role="status">Buscando…</p>
      ) : (
        <>
          {!data && (
            <p>
              Solo se muestran títulos locales.{" "}
              {online && (
                <button className="text-gold" onClick={reload}>
                  Reintentar
                </button>
              )}
            </p>
          )}
          <p role="status">
            {matches.length
              ? matches.length + " resultados"
              : "Sin resultados. Probá otro nombre."}
          </p>
          <div className="tiles">
            {matches.map((v) => (
              <Tile item={v} key={v.ref} />
            ))}
          </div>
        </>
      )}
      {online && <Credit />}
    </>
  );
}
const countries = Object.entries(markets).sort((a, b) =>
  a[1].localeCompare(b[1], "es"),
);
const modes: Record<string, string> = {
  flatrate: "Suscripción",
  free: "Gratis",
  ads: "Con anuncios",
  rent: "Alquiler",
  buy: "Compra",
};
function Availability({ item }: { item: Detail }) {
  const [country, select] = useState(() => {
    const saved = readLocal("market");
    return saved && Object.hasOwn(markets, saved) ? saved : "PY";
  });
  const result = item.markets?.[country];
  return (
    <div className="availability">
      <h3>
        <MapPin size={22} />
        Dónde verla
      </h3>
      <label>
        País o territorio
        <select
          value={country}
          onChange={(e) => {
            select(e.target.value);
            saveLocal("market", e.target.value);
          }}
        >
          {countries.map(([code, name]) => (
            <option value={code} key={code}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div aria-live="polite" className="services">
        {result ? (
          <>
            {Object.entries(result.options).map(([key, values]) => (
              <div key={key}>
                <strong>{modes[key]}</strong>
                {values.join(" · ")}
              </div>
            ))}
            {result.link && (
              <a
                className="text-gold"
                href={result.link}
                target="_blank"
                rel="noreferrer"
              >
                Consultar opciones en TMDB ↗
              </a>
            )}
          </>
        ) : (
          <p>
            No hay datos de disponibilidad para{" "}
            {markets[country as keyof typeof markets]}. Podés elegir otro país.
          </p>
        )}
      </div>
      <small>
        Disponibilidad por{" "}
        <a href="https://www.justwatch.com/" target="_blank" rel="noreferrer">
          JustWatch
        </a>{" "}
        vía TMDB. Puede variar según la región.
      </small>
    </div>
  );
}
export function Trailer({ url }: { url: string }) {
  const id = url.match(
    /^https:\/\/www\.youtube\.com\/watch\?v=([\w-]{11})$/,
  )?.[1];
  return (
    <a
      className="btn gold"
      href={url}
      target="_blank"
      rel="noreferrer"
      onClick={(e) => {
        if (id && !e.metaKey && !e.ctrlKey) {
          e.preventDefault();
          panel("trailer/" + id);
        }
      }}
    >
      <Play fill="currentColor" size={17} />
      Tráiler oficial
    </a>
  );
}
function People({ label, people }: { label: string; people?: Movie[] }) {
  if (!people?.length) return null;
  return (
    <p className="people">
      <b>{label}</b>
      {people.map((v) => (
        <button key={v.ref} onClick={() => panel(v.ref)}>
          {v.title}
          {v.role && v.role !== "Director" ? " · " + v.role : ""}
        </button>
      ))}
    </p>
  );
}
function Sheet({ route }: { route: string }) {
  const { data, pending, reload } = useCinema<Detail>(
    "view=detail&ref=" + encodeURIComponent(route),
  );
  if (pending) return <p role="status">Cargando la ficha…</p>;
  const item: Detail | undefined = data || library.find((v) => v.ref === route);
  if (!item)
    return (
      <p role="alert">
        No pudimos abrir la ficha.{" "}
        <button className="text-gold" onClick={reload}>
          Reintentar
        </button>
      </p>
    );
  const person = category(item) === "Persona";
  const info = [
    category(item),
    item.date?.slice(0, 4),
    item.born && displayDate(item.born),
    item.place,
    item.runtime && item.runtime + " min",
    item.seasons && item.seasons + " temp.",
    item.score && "★ " + item.score,
    ...(item.genres || []),
  ].filter(Boolean);
  return (
    <>
      <div className="sheet-top">
        {item.poster && (
          <img className={person ? "" : "tilt"} alt="" src={item.poster} />
        )}
        <div>
          <span className="eyebrow">
            {person ? "Filmografía" : "Ficha de cine"}
          </span>
          <h2>{item.title}</h2>
          <p className="meta">{info.join(" · ")}</p>
          {item.trailer && <Trailer url={item.trailer} />}
          <a
            href={"https://www.themoviedb.org/" + route}
            target="_blank"
            rel="noreferrer"
            className="film-link"
          >
            Ficha en TMDB <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
      {!data && (
        <p>
          Ficha local. No pudimos consultar la disponibilidad.{" "}
          {online && (
            <button className="text-gold" onClick={reload}>
              Reintentar
            </button>
          )}
        </p>
      )}
      {item.summary && <Synopsis text={item.summary} />}
      <People
        label={item.ref.startsWith("tv/") ? "Creación" : "Dirección"}
        people={item.directors}
      />
      <People label="Reparto" people={item.cast} />
      {!person && data && <Availability item={item} />}
      {!!item.related?.length && (
        <Rail
          label={person ? "Filmografía" : "También te puede gustar"}
          items={item.related}
        />
      )}
      {data && <Credit />}
    </>
  );
}
function Synopsis({ text }: { text: string }) {
  const [all, expand] = useState(false);
  return (
    <p>
      {text.length > 320 && !all
        ? text.slice(0, 320).replace(/\s+\S*$/, "") + "…"
        : text}{" "}
      {text.length > 320 && (
        <button
          className="text-gold"
          aria-expanded={all}
          onClick={() => expand(!all)}
        >
          {all ? "Leer menos" : "Leer más"}
        </button>
      )}
    </p>
  );
}
function Player({ id }: { id: string }) {
  return (
    <div className="screening">
      <iframe
        allowFullScreen
        title="Tráiler oficial"
        allow="autoplay; encrypted-media; picture-in-picture"
        src={
          "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0"
        }
        referrerPolicy="strict-origin-when-cross-origin"
      />
      <a
        href={"https://www.youtube.com/watch?v=" + id}
        target="_blank"
        rel="noreferrer"
      >
        Abrir en YouTube ↗
      </a>
    </div>
  );
}

function Content({ route }: { route: string }) {
  if (route === "search") return <Finder />;
  if (route === "settings") return <Options />;
  if (/^trailer\/[\w-]{11}$/.test(route)) return <Player id={route.slice(8)} />;
  if (/^(movie|tv|person)\/\d+$/.test(route)) return <Sheet route={route} />;
  return <ClubPanel route={route} />;
}

export function Screens() {
  const modal = useRef<HTMLDialogElement>(null);
  const [stack, update] = useState<string[]>([]);
  useEffect(() => {
    const push = (e: Event) =>
      update((rows) => [...rows.slice(-6), (e as CustomEvent<string>).detail]);
    const close = () => update([]);
    document.addEventListener("close-screens", close);
    window.addEventListener("cinema:open", push);
    return () => {
      window.removeEventListener("cinema:open", push);
      document.removeEventListener("close-screens", close);
    };
  }, []);
  const route = stack.at(-1);
  useEffect(() => {
    const el = modal.current!;
    if (!route) {
      el.close();
      return;
    }
    if (!el.open) el.showModal();
    const active = el.querySelector<HTMLElement>(".screen-body:not([hidden])");
    const input = active?.querySelector<HTMLInputElement>("input[type=search]");
    (input || active)?.focus({ preventScroll: true });
  }, [stack]);
  const back = () => update((s) => s.slice(0, -1));
  return (
    <dialog
      className={
        "cinema-dialog" + (route?.startsWith("trailer/") ? " wide-player" : "")
      }
      ref={modal}
      aria-label="CINEPHILES"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          back();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
    >
      <div className="screen-bar">
        {stack.length > 1 && (
          <button className="icon" aria-label="Volver" onClick={back}>
            <ArrowLeft />
          </button>
        )}
        <span>CINEPHILES</span>
        <button
          aria-label="Cerrar ventana"
          className="icon"
          onClick={() => update([])}
        >
          <X />
        </button>
      </div>
      {stack.map((r, i) => (
        <div
          tabIndex={-1}
          className="screen-body"
          hidden={i < stack.length - 1}
          key={i + "-" + r}
        >
          <Suspense fallback={<p>Preparando la sala…</p>}>
            <Content route={r} />
          </Suspense>
        </div>
      ))}
    </dialog>
  );
}
