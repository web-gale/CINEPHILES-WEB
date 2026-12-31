import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import program from "../data/program.json";
import { asset } from "../asset";
type EventItem = {
  id: string;
  title: string;
  start: string;
  end: string;
  kind: string;
};
type PollItem = EventItem & { options: { name: string; poster?: string }[] };
const formatter = new Intl.DateTimeFormat("es-PY", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Asuncion",
});
function calendar(row: EventItem) {
  const utc = (date: string) =>
    new Date(date).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//CINEPHILES//Agenda//ES",
    "BEGIN:VEVENT",
    "UID:" + row.id + "@cinephiles-web.vercel.app",
    "DTSTAMP:" + utc(new Date().toISOString()),
    "DTSTART:" + utc(row.start),
    "DTEND:" + utc(row.end),
    "SUMMARY:" +
      row.title.replace(/([\\;,])/g, "\\$1").replace(/[\r\n]+/g, " "),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  return (
    "data:text/calendar;charset=utf-8," + encodeURIComponent(lines.join("\r\n"))
  );
}
export function Ballot({
  row,
  open,
  finished,
}: {
  row: PollItem;
  open: boolean;
  finished: boolean;
}) {
  const [votes, results] = useState<number[]>(),
    [msg, notify] = useState(""),
    [sent, voted] = useState(false),
    [busy, wait] = useState(false);
  const url = "/api/polls?id=" + encodeURIComponent(row.id);
  useEffect(() => {
    let active = true;
    const c = new AbortController();
    async function load() {
      if (document.hidden) return;
      try {
        const r = await fetch(url, { signal: c.signal });
        if (!r.ok) throw Error();
        const data = await r.json();
        if (
          !Array.isArray(data) ||
          data.length !== row.options.length ||
          data.some((n) => !Number.isSafeInteger(n) || n < 0)
        )
          throw Error();
        if (active) results(data);
      } catch {
        if (active) results(undefined);
      }
    }
    load();
    const t = open ? setInterval(load, 60000) : null;
    document.addEventListener("visibilitychange", load);
    return () => {
      if (t) clearInterval(t);
      active = false;
      c.abort();
      document.removeEventListener("visibilitychange", load);
    };
  }, [url, open, finished, sent]);
  async function submit(index: number) {
    wait(true);
    try {
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ index }),
      });
      if (r.status === 409) {
        voted(true);
        notify("Esta red ya registró un voto.");
      } else if (r.ok) {
        results(await r.json());
        voted(true);
        notify("¡Voto registrado!");
      } else throw Error();
    } catch {
      notify("No se pudo confirmar tu voto. Vuelve a intentarlo.");
    } finally {
      wait(false);
    }
  }
  const total = votes?.reduce((a, b) => a + b, 0) || 0;
  const top =
    votes && total
      ? row.options.filter((_, i) => votes[i] === Math.max(...votes))
      : [];
  return (
    <>
      {finished && top.length > 0 && (
        <h4 className="winner">
          <Trophy />
          {top.length > 1 ? "Empate" : "Ganador"} ·{" "}
          {top.map((v) => v.name).join(" / ")}
        </h4>
      )}
      <div className="candidates">
        {row.options.map((v, i) => (
          <div key={v.name}>
            {v.poster && <img loading="lazy" src={asset(v.poster)} alt="" />}
            <strong>{v.name}</strong>
            {votes && (
              <>
                <div className="vote">
                  <div
                    style={{ width: (100 * votes[i]) / (total || 1) + "%" }}
                  />
                </div>
                {votes[i]} votos ·{" "}
                {((100 * votes[i]) / (total || 1)).toFixed(1)}%
              </>
            )}
            {open && votes && (
              <button
                className="btn"
                disabled={busy || sent}
                onClick={() => submit(i)}
              >
                Votar por {v.name}
              </button>
            )}
          </div>
        ))}
      </div>
      {open && votes && (
        <small>
          Un voto por dirección IP. Las personas que comparten red pueden
          compartir este límite.
        </small>
      )}
      <p role="status">
        {msg ||
          (!votes
            ? row.id.startsWith("gala-")
              ? "Votación no disponible. La organización debe habilitar el recuento compartido."
              : "Resultados no disponibles."
            : "")}
      </p>
    </>
  );
}
function Session({ row }: { row: EventItem | PollItem }) {
  const [now, tick] = useState(Date.now);
  const start = Date.parse(row.start),
    end = Date.parse(row.end);
  const finished = now >= end,
    open = now >= start && !finished;
  useEffect(() => {
    if (finished) return;
    let t: number;
    function sync() {
      clearInterval(t);
      if (!document.hidden) {
        tick(Date.now());
        t = window.setInterval(() => tick(Date.now()), 1000);
      }
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [finished]);
  const left = Math.ceil(((open ? end : start) - now) / 1000);
  const remaining = [
    Math.floor(left / 3600),
    Math.floor(left / 60) % 60,
    left % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
  return (
    <article className="session">
      <span className="eyebrow">
        {row.kind} ·{" "}
        {finished ? "Finalizado" : open ? "En curso" : "Próximamente"}
      </span>
      <h4>{row.title}</h4>
      <p>
        <time dateTime={row.start}>{formatter.format(start)}</time> —{" "}
        <time dateTime={row.end}>{formatter.format(end)}</time> · Asunción
      </p>
      {!finished && (
        <>
          <p>
            {open ? "Termina" : "Comienza"} en {remaining}
          </p>
          <a className="btn" href={calendar(row)} download={row.id + ".ics"}>
            Agregar al calendario
          </a>
        </>
      )}
      {"options" in row && <Ballot row={row} open={open} finished={finished} />}
    </article>
  );
}
export function Agenda() {
  const rows: (EventItem | PollItem)[] = [...program.events, ...program.polls];
  return rows
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
    .map((row) => <Session row={row} key={row.id} />);
}
