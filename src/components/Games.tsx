import { useState } from "react";
import {
  library,
  online,
  openFilm,
  stamp,
  useCinema,
  type Movie,
} from "../cinema";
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
const films = library.filter((v) => v.ref.startsWith("movie/"));
function mystery() {
  const answer = shuffled(films)[0];
  return {
    answer,
    choices: shuffled([
      answer,
      ...shuffled(films.filter((v) => v !== answer)).slice(0, 3),
    ]),
  };
}
export function Mystery() {
  const [round, set] = useState(mystery);
  const [clues, more] = useState(1);
  const [pick, select] = useState("");
  const { answer, choices } = round;
  const hints = [
    answer.genres.join(" · "),
    "Se estrenó en " + answer.date,
    answer.summary,
  ];
  return (
    <>
      <h2>Película misteriosa</h2>
      <div className="mystery">
        <div className="blurry">
          <img
            style={{ filter: "blur(" + (pick ? 0 : 17 - clues * 4) + "px)" }}
            src={answer.poster}
            alt=""
          />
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
                  set(mystery());
                  select("");
                  more(1);
                }}
              >
                Otra película
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
}

function bracket() {
  return shuffled(films).slice(0, 8);
}
export function Duel() {
  const [pairs, update] = useState(bracket);
  const [size, round] = useState(8);
  const [won, next] = useState<typeof films>([]);
  function play(movie: (typeof films)[number]) {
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
            <img alt="" src={v.poster} />
            <strong>{v.title}</strong>
            <span>{v.date}</span>
          </button>
        ))}
      </div>
      {size === 1 && (
        <button
          className="btn gold"
          onClick={() => {
            round(8);
            update(bracket());
          }}
        >
          Nuevo duelo
        </button>
      )}
    </>
  );
}

const levels = ["Fácil", "Medio", "Difícil"];
function question(pool: Movie[], level: number, previous?: Movie) {
  const options = shuffled(pool.filter((v) => v !== previous));
  const correct = options[0];
  const year = Number(correct.date!.slice(0, 4));
  let prompt = "¿En qué año se estrenó «" + correct.title + "»?";
  let answer = String(year);
  let wrong = shuffled([-3, -2, -1, 1, 2, 3])
    .slice(0, 3)
    .map((n) => String(year + n));
  if (level === 0) {
    const target = correct.ref.startsWith("tv/") ? "una serie" : "una película";
    prompt = "¿Cuál de estos títulos es " + target + "?";
    answer = correct.title;
    wrong = shuffled(
      pool.filter(
        (v) =>
          v.ref.split("/")[0] !== correct.ref.split("/")[0] &&
          v.title !== answer,
      ),
    )
      .slice(0, 3)
      .map((v) => v.title);
  }
  if (level === 1) {
    prompt = "¿Qué título se estrenó en " + year + "?";
    answer = correct.title;
    wrong = options
      .filter((v) => !v.date?.startsWith(String(year)) && v.title !== answer)
      .slice(0, 3)
      .map((v) => v.title);
  }
  return {
    correct,
    prompt,
    answer,
    options: shuffled([...new Set([answer, ...wrong])]),
  };
}
function Round({ pool, level }: { pool: Movie[]; level: number }) {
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
export function Quiz() {
  const [level, set] = useState(0);
  const { data, pending } = useCinema("view=week");
  const pool = [
    ...new Map(
      [...library, ...(data?.items || []).filter((v) => v.date)].map((v) => [
        v.ref,
        v,
      ]),
    ).values(),
  ];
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
      {pending ? (
        <p role="status">Preparando preguntas…</p>
      ) : (
        <Round key={level} level={level} pool={pool} />
      )}
      <p>
        <small>
          {online && data
            ? "Catálogo local y tendencias de TMDB"
            : "Selección local"}{" "}
          · En series cuenta el año del primer episodio.
        </small>
      </p>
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
export function Profile() {
  const [picks, choose] = useState<number[]>([]);
  const current = scenes[picks.length];
  const scores = roles.map((_, i) => picks.filter((v) => v === i).length);
  const winner = picks.find((n) => scores[n] === Math.max(...scores)) ?? 0;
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
          />
          <button className="text-gold" onClick={() => choose([])}>
            Repetir el test
          </button>
        </>
      )}
    </>
  );
}
