import { asset } from "../asset";
import { useEffect, useState, useRef } from "react";
import { Ticket as Icon, Download, Share2 } from "lucide-react";
import type { Booking } from "../ticket";
import { effect, readLocal, saveLocal } from "../audio";
import { motionAllowed } from "../motion";
import { community } from "../config/community";
const colors = ["Borgoña", "Medianoche", "Esmeralda"];

const editions = [
  "Original",
  "Golden Edition",
  "Ciencia ficción",
  "Anime",
  "Halloween",
  "Navidad",
  "Cabra secreta",
];
const inks = [
  "",
  "#916324",
  "#104e84",
  "#ae3565",
  "#a2440d",
  "#14563c",
  "#582983",
];
const seats = Array.from(
  { length: 64 },
  (_, i) => String.fromCharCode(65 + Math.floor(i / 8)) + "-0" + (1 + (i % 8)),
);
function readCollection(): Booking[] {
  try {
    const rows = JSON.parse(readLocal("tickets") || "[]");
    return Array.isArray(rows)
      ? rows.filter(
          (r) => r && seats.includes(r.seat) && typeof r.name === "string",
        )
      : [];
  } catch {
    return [];
  }
}
type Face = { url: string; file: File };
type Printed = { data: Booking; front: Face; back: Face };
export function Ticket() {
  const [name, setName] = useState(""),
    [genre, setGenre] = useState("Acción"),
    [tone, setTone] = useState(0);
  const [edition, design] = useState(() =>
    Math.max(0, editions.indexOf(readLocal("design") || "")),
  );
  const [unlocked, unlock] = useState(() => !!readLocal("secret"));
  const [collection, update] = useState(readCollection);
  const [room, setRoom] = useState("01"),
    [chair, select] = useState(""),
    [choice, choose] = useState("");
  const map = useRef<HTMLDialogElement>(null);
  const [ticket, set] = useState<Printed | null>(null),
    [reverse, flip] = useState(false);
  const [status, notify] = useState(""),
    [loading, busy] = useState(false);
  const timer = useRef<number>(0);
  const tint = inks[edition] || ["#721b29", "#1a3153", "#105148"][tone];
  useEffect(() => {
    function secret() {
      unlock(true);
    }
    window.addEventListener("edition", secret);
    return () => {
      window.removeEventListener("edition", secret);
      clearTimeout(timer.current);
    };
  }, []);
  useEffect(
    () => () => {
      if (ticket) {
        URL.revokeObjectURL(ticket.front.url);
        URL.revokeObjectURL(ticket.back.url);
      }
    },
    [ticket],
  );
  function store(rows: Booking[]) {
    if (saveLocal("tickets", JSON.stringify(rows))) {
      update(rows);
      notify("Colección actualizada en este dispositivo.");
    } else notify("El navegador no permitió guardar los cambios.");
  }
  async function generate(saved?: Booking) {
    if (loading || (!saved && !name.trim())) return;
    busy(true);
    notify("");
    flip(false);
    try {
      const { printTicket } = await import("../ticket");
      let seat = chair;
      if (!seat || ticket) {
        const available = seats.filter((v) => v !== ticket?.data.seat);
        seat = available[Math.floor(Math.random() * available.length)];
        select("");
      }
      const data = saved ?? {
        name: name.trim(),
        genre,
        color: tint,
        room,
        seat,
        edition: editions[edition],
        date: new Date().toLocaleDateString("es-PY", {
          timeZone: "America/Asuncion",
        }),
      };
      if (saved) {
        setName(data.name);
        setGenre(data.genre);
        select(data.seat);
        setRoom(data.room);
        design(editions.indexOf(data.edition));
        setTone(
          Math.max(0, ["#721b29", "#1a3153", "#105148"].indexOf(data.color)),
        );
      }
      const front = await printTicket(data, community.communityUrl);
      const back = await printTicket(data, community.communityUrl, true);
      function face(blob: Blob, suffix = "") {
        const file = new File(
          [blob],
          "Cinephiles-" + data.seat + suffix + ".png",
          { type: "image/png" },
        );
        return { file, url: URL.createObjectURL(file) };
      }
      effect("printer");
      set({ front: face(front), back: face(back, "-reverso"), data });
      timer.current = window.setTimeout(
        () => busy(false),
        motionAllowed() ? 1550 : 0,
      );
    } catch {
      busy(false);
      notify("No se pudo imprimir. Vuelve a intentarlo.");
    }
  }
  const side = ticket?.[reverse ? "back" : "front"];
  async function share() {
    if (!side) return;
    try {
      await navigator.share({
        title: "Mi entrada CINEPHILES",
        files: [side.file],
      });
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        notify("Descarga el PNG para compartirlo desde tu galería.");
    }
  }
  return (
    <section id="entrada">
      <div className="wrap split">
        <div>
          <span className="eyebrow">Cinephiles Originals</span>
          <h2 className="reveal">Tu entrada</h2>
          <form
            onChange={() => {
              set(null);
              notify("");
            }}
            onSubmit={(e) => {
              e.preventDefault();
              void generate();
            }}
          >
            <fieldset disabled={loading}>
              <label>
                Nombre o apodo
                <input
                  value={name}
                  required
                  maxLength={28}
                  placeholder="Tu nombre en la entrada"
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <div className="pair">
                <label>
                  Género favorito
                  <select
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                  >
                    {[
                      "Acción",
                      "Animación",
                      "Anime",
                      "Aventura",
                      "Ciencia ficción",
                      "Comedia",
                      "Documental",
                      "Drama",
                      "Fantasía",
                      "Musical",
                      "Romance",
                      "Suspenso",
                      "Terror",
                    ].map((g) => (
                      <option key={g}>{g}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Color
                  <select
                    disabled={edition !== 0}
                    value={tone}
                    onChange={(e) => setTone(+e.target.value)}
                  >
                    {colors.map((c, i) => (
                      <option key={c} value={i}>
                        {c}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="pair">
                <label>
                  Edición
                  <select
                    value={edition}
                    onChange={(e) => {
                      design(+e.target.value);
                      saveLocal("design", editions[+e.target.value]);
                    }}
                  >
                    {editions.map((v, i) =>
                      i < 6 || unlocked ? (
                        <option key={v} value={i}>
                          {v}
                        </option>
                      ) : null,
                    )}
                  </select>
                </label>
                <label>
                  Sala
                  <select
                    value={room}
                    onChange={(e) => setRoom(e.target.value)}
                  >
                    {["01", "02", "03", "04"].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button
                type="button"
                className="btn map"
                onClick={() => {
                  choose(ticket?.data.seat || chair);
                  map.current?.showModal();
                }}
              >
                Elegir butaca · {ticket?.data.seat || chair || "Auto"}
              </button>
              <button
                className="btn gold"
                aria-busy={loading}
                disabled={!name.trim()}
              >
                <Icon />
                {loading
                  ? "Imprimiendo…"
                  : ticket
                    ? "Cambiar butaca"
                    : "Generar entrada"}
              </button>
            </fieldset>
          </form>
          <small>
            Solo guardamos tu apodo en este dispositivo si añades la entrada a
            tu colección.
          </small>
          <dialog ref={map} className="mapview" aria-label="Elegir butaca">
            <h3>Sala {room}</h3>
            <p>Elección simbólica, sin reserva real.</p>
            <div className="screen">Pantalla</div>
            <div className="seats">
              {seats.map((s) => (
                <button
                  key={s}
                  aria-label={"Butaca " + s}
                  aria-pressed={choice === s}
                  onClick={() => {
                    choose(s);
                    effect("seat");
                  }}
                >
                  {s.replace("-0", "")}
                </button>
              ))}
            </div>
            <button
              className="btn"
              onClick={() => {
                choose("");
                effect("seat");
              }}
            >
              Automática
            </button>
            <button
              className="btn gold"
              onClick={() => {
                select(choice);
                set(null);
                map.current?.close();
              }}
            >
              Confirmar {choice || "auto"}
            </button>
            <button
              className="close icon"
              aria-label="Cerrar"
              onClick={() => map.current?.close()}
            >
              ×
            </button>
          </dialog>
        </div>
        <div className="preview">
          <div className="stub">
            {ticket ? (
              <div key={ticket.front.url} className={loading ? "printing" : ""}>
                <div className={"flip" + (reverse ? " reverse" : "")}>
                  <img
                    className="printed"
                    src={ticket.front.url}
                    aria-hidden={reverse}
                    alt={`Entrada para ${ticket.data.name}, ${ticket.data.genre}, butaca ${ticket.data.seat}, sala ${ticket.data.room}, ${ticket.data.edition}`}
                  />
                  <img
                    className="back"
                    src={ticket.back.url}
                    aria-hidden={!reverse}
                    alt={"Reverso con QR de la comunidad · " + ticket.data.date}
                  />
                </div>
                {loading && (
                  <>
                    <img className="stamp" alt="" src={asset("/cabra.svg")} />
                    <i />
                  </>
                )}
              </div>
            ) : (
              <div
                className="proof"
                style={{
                  background: "linear-gradient(115deg," + tint + ",#100f12)",
                }}
              >
                <div>
                  CINEPHILES ORIGINALS
                  <strong>{name.trim() || "Tu butaca está lista."}</strong>
                  {genre} · {editions[edition]} · Sala {room} ·{" "}
                  {chair || "Auto"}
                </div>
                <img src={asset("/cabra.svg")} alt="" />
              </div>
            )}
          </div>
          <p>Recuerdo simbólico. No acredita membresía.</p>
          {ticket && side && !loading && (
            <div className="actions">
              <button className="btn" onClick={() => flip(!reverse)}>
                {reverse ? "Ver frente" : "Ver reverso"}
              </button>
              <a className="btn" download={side.file.name} href={side.url}>
                <Download />
                Descargar PNG
              </a>
              <button
                className="btn"
                disabled={collection.some(
                  (item) =>
                    JSON.stringify(item) === JSON.stringify(ticket.data),
                )}
                onClick={() => store([...collection, ticket.data])}
              >
                Guardar en colección
              </button>
              {navigator.canShare?.({ files: [side.file] }) ? (
                <button className="btn" onClick={share}>
                  <Share2 />
                  Compartir
                </button>
              ) : (
                <small>
                  Para compartir, envía la imagen descargada desde tu galería.
                </small>
              )}
            </div>
          )}
          <div role="status">
            {status || (ticket && "Butaca " + ticket.data.seat)}
          </div>
          {collection.length > 0 && (
            <details className="collection">
              <summary>Mi colección ({collection.length})</summary>
              {collection.map((row, i) => (
                <div key={i}>
                  <button disabled={loading} onClick={() => generate(row)}>
                    {row.name} · {row.edition} · {row.seat}
                  </button>
                  <button
                    disabled={loading}
                    onClick={() => store(collection.filter((_, n) => n !== i))}
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
