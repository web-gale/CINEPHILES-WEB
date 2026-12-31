import { Billboard } from "./Billboard";
import { Agenda } from "./Agenda";
import { asset } from "../asset";
import { specials, type Special } from "../data/content";
import { Trophy } from "lucide-react";
function Poll({ votes }: { votes: Record<string, number> }) {
  const rows = Object.entries(votes).sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((sum, [, n]) => sum + n, 0);
  return (
    <>
      <p>
        Encuesta finalizada · {total} votos · {rows.length} sagas
      </p>
      <div className="results">
        <ol className="podium">
          {rows.slice(0, 3).map(([name, n], i) => (
            <li key={name}>
              {!i && <Trophy />}
              <strong>{name}</strong>
              {n} votos<b>{i + 1}</b>
            </li>
          ))}
        </ol>
        <details className="ranking">
          <summary>Ver clasificación completa</summary>
          <ol className="chart">
            {rows.map(([name, n]) => (
              <li key={name}>
                {name}
                <div className="vote">
                  <div style={{ width: (n * 100) / (total || 1) + "%" }} />
                </div>
                <strong>{n}</strong>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </>
  );
}
function Feature({ item }: { item: Special }) {
  return (
    <article>
      <div className="banner">
        <img loading="lazy" src={asset(item.image)} alt="" />
        <h3>{item.title}</h3>
      </div>
      {item.votes && <Poll votes={item.votes} />}
    </article>
  );
}
export function Specials() {
  return (
    <section id="especiales">
      <div className="wrap">
        <span className="eyebrow">Especiales</span>
        <h2 className="reveal">En cartelera</h2>
        <Billboard />
        <h3 className="archive">Eventos y especiales</h3>
        <Agenda />
        <p>Funciones anteriores</p>
        {specials.map((s) => (
          <Feature key={s.title} item={s} />
        ))}
      </div>
    </section>
  );
}
