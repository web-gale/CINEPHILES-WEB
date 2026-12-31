import { useEffect, useState, type FormEvent } from "react";
import { Trophy } from "lucide-react";
import { Game, games } from "./Games";
import { Member, Passport, SecretRoom } from "./Member";
import { Ballot } from "./Agenda";
import { useDay } from "../cinema";
import awards from "../data/awards.json";

function Awards() {
  const [i, set] = useState(0);
  const [previous, change] = useState(false);
  const day = useDay();
  const [year, month] = day.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1 - Number(previous), 1));
  const edition = date.toISOString().slice(0, 7);
  const group = awards[i];
  const row = {
    ...group,
    id: "gala-" + edition + "-" + group.id,
    start: date.toISOString(),
    end: new Date(Date.UTC(year, month - Number(previous), 1)).toISOString(),
    kind: "Premios",
    options: group.options.map((name) => ({ name })),
  };
  return (
    <div className="gala">
      <Trophy size={52} />
      <h2>Premios CINEPHILES</h2>
      <p>
        Gala mensual ·{" "}
        {date.toLocaleDateString("es", {
          month: "long",
          year: "numeric",
          timeZone: "UTC",
        })}
      </p>
      <div className="pills">
        <button aria-pressed={!previous} onClick={() => change(false)}>
          Este mes
        </button>
        <button aria-pressed={previous} onClick={() => change(true)}>
          Última gala
        </button>
      </div>
      <label>
        Categoría
        <select value={i} onChange={(e) => set(Number(e.target.value))}>
          {awards.map((v, j) => (
            <option key={v.id} value={j}>
              {v.title}
            </option>
          ))}
        </select>
      </label>
      <Ballot key={row.id} row={row} open={!previous} finished={previous} />
      <small>
        Selección editorial. Cada categoría cierra al finalizar el mes en
        Asunción.
      </small>
    </div>
  );
}
type Post = {
  id: string;
  alias: string;
  opinion: string;
  title: string;
  spoiler: boolean;
};
function Wall() {
  const [posts, set] = useState<Post[]>();
  const [loading, load] = useState(true);
  const [busy, wait] = useState(false);
  const [msg, show] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    load(true);
    async function read() {
      try {
        const r = await fetch("/api/wall", {
          signal: AbortSignal.any([
            controller.signal,
            AbortSignal.timeout(9000),
          ]),
        });
        if (!r.ok) throw Error();
        const data = await r.json();
        if (!Array.isArray(data)) throw Error();
        set(data);
      } catch {
        if (!controller.signal.aborted) set(undefined);
      } finally {
        if (!controller.signal.aborted) load(false);
      }
    }
    void read();
    return () => controller.abort();
  }, [attempt]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    wait(true);
    show("");
    try {
      const r = await fetch("/api/wall", {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...Object.fromEntries(values),
          spoiler: values.has("spoiler"),
        }),
      });
      if (r.status === 202) {
        show(
          "Recibimos tu recomendación. Quedará en revisión antes de publicarse.",
        );
        form.reset();
      } else if (r.status === 429)
        show("Esperá cinco minutos entre recomendaciones.");
      else if (r.status === 400) show("Revisá el texto y quitá los enlaces.");
      else throw Error();
    } catch {
      show("No pudimos confirmar el envío. Probá más tarde.");
    } finally {
      wait(false);
    }
  }
  return (
    <>
      <h2>Muro de recomendaciones</h2>
      {loading ? (
        <p role="status">Abriendo el muro…</p>
      ) : !posts ? (
        <p role="status">
          El muro está cerrado por el momento.{" "}
          <button onClick={() => retry(attempt + 1)} className="text-gold">
            Reintentar
          </button>
        </p>
      ) : (
        <>
          <form className="wall" onSubmit={submit}>
            <div className="pair">
              <label>
                Tu alias
                <input name="alias" maxLength={32} required />
              </label>
              <label>
                Título recomendado
                <input name="title" maxLength={90} required />
              </label>
            </div>
            <label>
              Tu opinión
              <textarea
                name="opinion"
                minLength={10}
                maxLength={500}
                required
                rows={4}
                placeholder="Contanos por qué vale la pena verla."
              />
            </label>
            <label className="spoiler">
              <input type="checkbox" name="spoiler" />
              Contiene spoilers
            </label>
            <small>
              Solo se publica con aprobación. Usá un alias y evitá enlaces y
              datos personales. Un envío por red cada cinco minutos.
            </small>
            <button className="btn gold" disabled={busy}>
              {busy ? "Enviando…" : "Enviar a revisión"}
            </button>
          </form>
          <p role="status">{msg}</p>
          {posts.length === 0 && (
            <p>Todavía no hay recomendaciones publicadas.</p>
          )}
          {posts.map((post) => (
            <article className="review" key={post.id}>
              <small>Por {post.alias}</small>
              <h3>{post.title}</h3>
              {post.spoiler ? (
                <details>
                  <summary>Revelar spoiler</summary>
                  <p>{post.opinion}</p>
                </details>
              ) : (
                <p>{post.opinion}</p>
              )}
            </article>
          ))}
        </>
      )}
    </>
  );
}
const screens: Record<string, () => React.JSX.Element> = {
  passport: Passport,
  vip: Member,
  secret: SecretRoom,
  wall: Wall,
  awards: Awards,
};
export default function ClubPanel({ route }: { route: string }) {
  if (Object.hasOwn(games, route))
    return <Game route={route as keyof typeof games} />;
  const Component = screens[route];
  return Component ? <Component /> : null;
}
