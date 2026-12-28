import { asset } from "../asset";
import { useEffect, useState } from "react";
import { Ticket as Icon, Download, Share2 } from "lucide-react";
import { community } from "../config/community";
const colors = ["Borgoña", "Medianoche", "Esmeralda"];
export function Ticket() {
  const [name, setName] = useState(""),
    [genre, setGenre] = useState("Acción"),
    [tone, setTone] = useState(0);
  const [ticket, set] = useState<{
      file: File;
      url: string;
      seat: string;
    } | null>(null),
    [status, notify] = useState(""),
    [loading, busy] = useState(false);
  useEffect(
    () => () => {
      if (ticket) URL.revokeObjectURL(ticket.url);
    },
    [ticket],
  );
  async function generate() {
    if (!name.trim() || loading) return;
    busy(true);
    notify("");
    try {
      const { printTicket } = await import("../ticket");
      let seat: string;
      do {
        seat =
          String.fromCharCode(65 + Math.floor(Math.random() * 16)) +
          "-" +
          String(1 + Math.floor(Math.random() * 32)).padStart(2, "0");
      } while (ticket?.seat === seat);
      const blob = await printTicket(
        {
          name: name.trim(),
          genre,
          seat,
          color: ["#721b29", "#1a3153", "#105148"][tone],
        },
        community.communityUrl,
      );
      const file = new File([blob], "Cinephiles-" + seat + ".png", {
        type: "image/png",
      });
      set({ file, url: URL.createObjectURL(file), seat });
    } catch {
      notify("No se pudo generar la entrada. Vuelve a intentarlo.");
    } finally {
      busy(false);
    }
  }
  async function share() {
    if (!ticket) return;
    try {
      await navigator.share({
        title: "Mi entrada CINEPHILES",
        files: [ticket.file],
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
              <button className="btn gold" disabled={!name.trim()}>
                <Icon />
                {loading
                  ? "Imprimiendo…"
                  : ticket
                    ? "Cambiar butaca"
                    : "Generar entrada"}
              </button>
            </fieldset>
          </form>
          <small>Se genera en tu dispositivo. No guardamos tus datos.</small>
        </div>
        <div className="preview">
          <div className="stub">
            {ticket ? (
              <img
                className="printed"
                key={ticket.url}
                src={ticket.url}
                alt={`Entrada para ${name}, ${genre}, butaca ${ticket.seat}`}
              />
            ) : (
              <div className={"proof tone" + tone}>
                <div>
                  CINEPHILES ORIGINALS
                  <strong>{name.trim() || "Tu butaca está lista."}</strong>
                  {genre}
                </div>
                <img src={asset("/cabra.svg")} alt="" />
              </div>
            )}
          </div>
          <p>Recuerdo simbólico. No acredita membresía.</p>
          {ticket && (
            <div className="actions">
              <a className="btn" download={ticket.file.name} href={ticket.url}>
                <Download />
                Descargar PNG
              </a>
              {navigator.canShare?.({ files: [ticket.file] }) && (
                <button className="btn" onClick={share}>
                  <Share2 />
                  Compartir
                </button>
              )}
            </div>
          )}
          <div role="status">
            {status || (ticket && "Butaca " + ticket.seat)}
          </div>
        </div>
      </div>
    </section>
  );
}
