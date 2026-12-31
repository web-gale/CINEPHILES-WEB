import { useState } from "react";
import {
  ArrowUpRight,
  Compass,
  Drama,
  Ticket,
  Clapperboard,
  MessageSquareText,
  Trophy,
  Fingerprint,
  ScanEye,
  Swords,
} from "lucide-react";
import { Art, useClub, year } from "./ClubCatalog";
import { Credit } from "./Cinema";
import { panel, online } from "../cinema";
import { asset } from "../asset";
import "../club.css";

const sections = [
  {
    name: "Juegos",
    options: [
      [
        "mystery",
        "Película misteriosa",
        "Seguí las pistas del fotograma perdido.",
        ScanEye,
        1,
      ],
      [
        "duel",
        "Duelo de películas",
        "Ocho títulos, una final. Vos elegís.",
        Swords,
        8,
      ],
      [
        "profile",
        "¿Qué personaje sos?",
        "Descubrí tu papel y compartí tu tarjeta.",
        Drama,
        10,
      ],
      [
        "quiz",
        "Trivia infinita",
        "Poné a prueba tu memoria cinéfila.",
        Clapperboard,
        4,
      ],
    ],
  },
  {
    name: "Mi butaca",
    options: [
      [
        "passport",
        "Pasaporte",
        "Recorré el cine y reuní los sellos.",
        Compass,
        6,
      ],
      [
        "vip",
        "Credencial VIP",
        "Diseñá tu tarjeta de la comunidad.",
        Ticket,
        0,
      ],
      [
        "secret",
        "Sala secreta",
        "Encontrá tres fotogramas escondidos.",
        Fingerprint,
        5,
      ],
    ],
  },
  {
    name: "Comunidad",
    options: [
      [
        "awards",
        "Premios CINEPHILES",
        "La gala elegida por la comunidad.",
        Trophy,
        9,
      ],
      [
        "wall",
        "Muro de recomendaciones",
        "Opiniones con spoilers protegidos.",
        MessageSquareText,
        7,
      ],
    ],
  },
] as const;
export function Club() {
  const { films, remote, pending, reload } = useClub();
  const [tab, choose] = useState(0);
  return (
    <section id="club">
      <div className="wrap">
        <span className="eyebrow">Después de la función</span>
        <div className="title-row">
          <h2>
            Club <em>Cinephiles</em>
          </h2>
          <div className="pills">
            {sections.map((s, i) => (
              <button
                key={s.name}
                aria-pressed={i === tab}
                onClick={() => choose(i)}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
        <div className="marquee" key={tab}>
          {sections[tab].options.map(([path, title, line, Icon, poster], i) => {
            const cover = tab === 0 && i < remote ? films[i] : null;
            return (
              <button
                className={"club-card tilt" + (cover ? " movie-cover" : "")}
                key={path}
                onClick={() => panel(path)}
              >
                {cover ? (
                  <Art key={cover.ref} film={cover} landscape />
                ) : (
                  <img
                    alt=""
                    loading="lazy"
                    src={asset("/posters/" + poster + ".webp")}
                  />
                )}
                <span className="club-order">
                  0{tab + 1} / 0{i + 1}
                  <ArrowUpRight size={20} />
                </span>
                <Icon size={30} />
                <strong>{title}</strong>
                <span>{line}</span>
                {cover && (
                  <span className="cover-credit">
                    <span>{cover.title}</span> {year(cover)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {tab === 0 && online && (
          <div className="club-source">
            {pending ? (
              <small role="status">Cargando películas de TMDB…</small>
            ) : (
              <>
                {remote > 0 && <Credit />}
                {remote < 8 && (
                  <small>
                    {remote
                      ? "Completamos la selección con películas locales."
                      : "Usamos la selección local por ahora."}{" "}
                    <button className="text-gold" onClick={reload}>
                      Reintentar con TMDB
                    </button>
                  </small>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
