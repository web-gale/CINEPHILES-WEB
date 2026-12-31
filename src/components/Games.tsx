import { useState } from "react";
import { openFilm, stamp } from "../cinema";
import { Art, useClub, year, type ClubFilm } from "./ClubCatalog";
import { ArrowUpRight } from "lucide-react";
import { readLocal, saveLocal, effect } from "../audio";
import { ShareCard } from "./Member";
function shuffled<T>(items: T[]) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
type Props = { films: ClubFilm[] };
export const games = {
  mystery: Mystery,
  duel: Duel,
  quiz: Quiz,
  profile: Profile,
};
export function Game({ route }: { route: keyof typeof games }) {
  const { films, pending, remote } = useClub();
  const Component = games[route];
  if (pending) return <p role="status">Preparando películas…</p>;
  return (
    <>
      <Component films={films} />
      <p>
        <small>
          {remote >= 8
            ? "Películas de TMDB"
            : remote
              ? "TMDB y selección local"
              : "Selección local"}
        </small>
      </p>
    </>
  );
}
function MovieResult({ film }: { film: ClubFilm }) {
  return (
    <button className="game-film" onClick={() => openFilm(film.ref)}>
      <Art film={film} />
      <span>
        <strong>{film.title}</strong>
        <span>
          {[year(film), film.genres[0], film.score && "★ " + film.score]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <span>Ver ficha y plataformas ↗</span>
      </span>
    </button>
  );
}
function synopsis(film: ClubFilm) {
  const title = film.title.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
  const wholeTitle = new RegExp(
    "(?<![\\p{L}\\p{N}])" + title + "(?![\\p{L}\\p{N}])",
    "giu",
  );
  const clue = film.summary.trim().replace(wholeTitle, "…");
  return clue.length > 220
    ? clue.slice(0, 220).replace(/\s+\S*$/, "") + "…"
    : clue;
}
function mystery(films: ClubFilm[], previous?: ClubFilm) {
  const answer = shuffled(films.filter((f) => f.ref !== previous?.ref))[0];
  return {
    answer,
    choices: shuffled([
      answer,
      ...shuffled(films.filter((v) => v.ref !== answer.ref)).slice(0, 3),
    ]),
  };
}
function Mystery({ films }: Props) {
  const [round, set] = useState(() => mystery(films));
  const [clues, more] = useState(1);
  const [pick, select] = useState("");
  const { answer, choices } = round;
  const hints = [
    answer.genres.join(" · "),
    "Se estrenó en " + year(answer),
    synopsis(answer),
  ];
  return (
    <>
      <h2>Película misteriosa</h2>
      <div className="mystery">
        <div
          className="blurry"
          style={{ filter: "blur(" + (pick ? 0 : 17 - clues * 4) + "px)" }}
        >
          <Art key={answer.ref} film={answer} />
        </div>
        <div>
          <span className="eyebrow">Pista {clues} de 3</span>
          {hints.slice(0, clues).map((text) => (
            <p key={text}>{text}</p>
          ))}
          {!pick && clues < 3 && (
            <button className="text-gold" onClick={() => more(clues + 1)}>
              Otra pista
            </button>
          )}
          <div className="answers">
            {choices.map((v) => (
              <button
                disabled={!!pick}
                key={v.ref}
                className={
                  pick && v === answer
                    ? "correct"
                    : pick === v.ref
                      ? "wrong"
                      : ""
                }
                onClick={() => {
                  select(v.ref);
                  stamp("Misterio");
                  if (v === answer) effect("applause");
                }}
              >
                {v.title}
              </button>
            ))}
          </div>
          {pick && (
            <>
              <p role="status">
                {answer.ref === pick
                  ? "¡Acertaste!"
                  : "Era " + answer.title + "."}
              </p>
              <button
                className="btn gold"
                onClick={() => {
                  set(mystery(films, answer));
                  select("");
                  more(1);
                }}
              >
                Otra película
              </button>
              <button
                className="text-gold game-link"
                onClick={() => openFilm(answer.ref)}
              >
                Ver ficha <ArrowUpRight size={16} />
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function bracket(films: ClubFilm[]) {
  return shuffled(films).slice(0, 8);
}
function Duel({ films }: Props) {
  const [pairs, update] = useState(() => bracket(films));
  const [size, round] = useState(8);
  const [won, next] = useState<ClubFilm[]>([]);
  function play(movie: ClubFilm) {
    const winners = [...won, movie];
    if (pairs.length > 2) {
      next(winners);
      update(pairs.slice(2));
      return;
    }
    update(winners);
    next([]);
    round(winners.length);
    if (winners.length === 1) {
      stamp("Duelo");
      effect("applause");
    }
  }
  return (
    <>
      <h2>Duelo de películas</h2>
      <span className="eyebrow">
        {size === 1
          ? "Tu favorita"
          : size === 2
            ? "Gran final"
            : size === 4
              ? "Semifinal"
              : "Primera ronda"}{" "}
        {size > 1 && " · " + (won.length + 1) + " de " + size / 2}
      </span>
      <div key={pairs[0].ref + "-" + size} className="duel">
        {pairs.slice(0, 2).map((v) => (
          <button
            className="tilt"
            key={v.ref}
            onClick={() => (size === 1 ? openFilm(v.ref) : play(v))}
          >
            <Art film={v} />
            <strong>{v.title}</strong>
            <span>
              {year(v)} · {v.genres[0]}
            </span>
            {size === 1 && (
              <span className="text-gold">Ver ficha y plataformas ↗</span>
            )}
          </button>
        ))}
      </div>
      {size === 1 && (
        <button
          className="btn gold"
          onClick={() => {
            round(8);
            update(bracket(films));
          }}
        >
          Nuevo duelo
        </button>
      )}
    </>
  );
}

const levels = ["Fácil", "Medio", "Difícil"];
function question(pool: ClubFilm[], level: number, previous?: ClubFilm) {
  const correct = shuffled(pool.filter((f) => f.ref !== previous?.ref))[0];
  const date = year(correct);
  const other = shuffled(pool.filter((f) => f.ref !== correct.ref));
  const different = other.filter((f) => year(f) !== date);
  if (level === 0 || (level === 1 && different.length < 3)) {
    return {
      correct,
      prompt: "¿A qué película pertenece esta sinopsis?",
      hint: synopsis(correct),
      answer: correct.title,
      options: shuffled([correct, ...other.slice(0, 3)]).map((f) => f.title),
    };
  }
  if (level === 1)
    return {
      correct,
      prompt: "¿Qué película se estrenó en " + date + "?",
      hint: "",
      answer: correct.title,
      options: shuffled([correct, ...different.slice(0, 3)]).map(
        (f) => f.title,
      ),
    };
  const wrong = shuffled(
    [-5, -4, -3, -2, -1, 1, 2, 3]
      .map((delta) => Number(date) + delta)
      .filter((y) => y <= new Date().getFullYear()),
  ).slice(0, 3);
  return {
    correct,
    prompt: "¿En qué año se estrenó «" + correct.title + "»?",
    hint: "",
    answer: date,
    options: shuffled([date, ...wrong.map(String)]),
  };
}
function Round({ pool, level }: { pool: ClubFilm[]; level: number }) {
  const record = "trivia" + level;
  const [best, raise] = useState(() => Number(readLocal(record)) || 0);
  const [score, points] = useState(0);
  const [q, deal] = useState(() => question(pool, level));
  const [pick, select] = useState("");
  function answer(text: string) {
    if (pick) return;
    select(text);
    stamp("Trivia");
    if (q.answer === text) {
      points(score + 1);
      if (score + 1 > best) {
        raise(score + 1);
        saveLocal(record, String(score + 1));
      }
    } else points(0);
  }
  return (
    <>
      <p className="meta">
        Racha {score} · Récord {best}
      </p>
      <h3>{q.prompt}</h3>
      {q.hint && <p>{q.hint}</p>}
      <div className="answers">
        {q.options.map((option) => (
          <button
            className={
              pick && option === q.answer
                ? "correct"
                : pick === option
                  ? "wrong"
                  : ""
            }
            disabled={!!pick}
            onClick={() => answer(option)}
            key={option}
          >
            {option}
          </button>
        ))}
      </div>
      {pick && (
        <>
          <p role="status">
            {pick === q.answer
              ? "¡Correcto!"
              : "La respuesta era " + q.answer + "."}
          </p>
          <MovieResult film={q.correct} />
          <button
            className="btn gold"
            onClick={() => {
              deal(question(pool, level, q.correct));
              select("");
            }}
          >
            Siguiente pregunta
          </button>
        </>
      )}
    </>
  );
}
function Quiz({ films }: Props) {
  const [level, set] = useState(0);
  return (
    <>
      <h2>Trivia infinita</h2>
      <div className="pills">
        {levels.map((text, i) => (
          <button key={text} aria-pressed={level === i} onClick={() => set(i)}>
            {text}
          </button>
        ))}
      </div>
      <Round key={level} level={level} pool={films} />
    </>
  );
}

const scenes = [
  [
    "Se corta la luz en la sala. ¿Qué hacés?",
    "Organizo la salida",
    "Busco el origen del fallo",
    "Improviso una historia",
    "Tranquilizo a los demás",
  ],
  [
    "Elegí una locación.",
    "Una estación de tren",
    "Un observatorio",
    "Un teatro en ruinas",
    "Un café de barrio",
  ],
  [
    "Solo queda una toma.",
    "Armo un plan",
    "Cambio el ángulo",
    "Me lanzo sin guion",
    "Escucho al equipo",
  ],
  [
    "¿Qué llevarías al rodaje?",
    "Una brújula",
    "Una cámara antigua",
    "Un cuaderno vacío",
    "Cartas de mis amigos",
  ],
  [
    "Elegí la última escena.",
    "Un viaje comienza",
    "Una pista lo cambia todo",
    "El público se ríe",
    "Dos amigos se reencuentran",
  ],
];
const roles = [
  [
    "La capitana del alba",
    "Siempre encontrás una salida, incluso cuando el mapa termina.",
  ],
  ["El detective de la niebla", "Ves las pistas que todo el mundo dejó pasar."],
  ["La guionista del caos", "Un imprevisto es tu escena favorita."],
  [
    "El guardián de la sala",
    "Las mejores historias empiezan cuando juntás a tu gente.",
  ],
];
const preferences = [
  ["Aventura", "Acción", "Ciencia ficción"],
  ["Misterio", "Crimen", "Suspenso"],
  ["Comedia", "Fantasía", "Animación"],
  ["Drama", "Familia", "Romance"],
];
function Profile({ films }: Props) {
  const [picks, choose] = useState<number[]>([]);
  const current = scenes[picks.length];
  const scores = roles.map((_, i) => picks.filter((v) => v === i).length);
  const winner = picks.find((n) => scores[n] === Math.max(...scores)) ?? 0;
  const genres = preferences[winner];
  const movie =
    genres.map((g) => films.find((f) => f.genres.includes(g))).find(Boolean) ??
    films[winner];
  return (
    <>
      {current ? (
        <>
          <span className="eyebrow">
            Escena {picks.length + 1} de {scenes.length}
          </span>
          <h2>{current[0]}</h2>
          <div className="answers" key={picks.length}>
            {current.slice(1).map((s, i) => (
              <button
                key={s}
                onClick={() => {
                  choose([...picks, i]);
                  if (picks.length === scenes.length - 1) stamp("Personaje");
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <h2>Tu personaje</h2>
          <ShareCard
            name={roles[winner][0]}
            line={roles[winner][1]}
            index={winner}
            film={movie.title + " (" + year(movie) + ")"}
          />
          <h3 className="profile-recommendation">
            Una película para tu personaje
          </h3>
          <MovieResult film={movie} />
          <button className="text-gold" onClick={() => choose([])}>
            Repetir el test
          </button>
        </>
      )}
    </>
  );
}
