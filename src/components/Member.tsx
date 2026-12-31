import { useState, useEffect, useRef } from "react";
import {
  Download,
  Share2,
  Stamp,
  Check,
  Film,
  LockKeyhole,
} from "lucide-react";
import { hasStamp, panel, stamp } from "../cinema";
import { readLocal, saveLocal, effect } from "../audio";
import { frames } from "./Clue";
import { asset } from "../asset";

const themes = ["#431c28", "#153449", "#4f254b", "#305046"];
const art = [8, 5, 10, 0];
export function ShareCard({
  name,
  line,
  index,
  number,
  film,
}: {
  name: string;
  line: string;
  index: number;
  number?: string;
  film?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, set] = useState(false);
  const [message, notify] = useState("");
  const vip = !!number;
  useEffect(() => {
    let live = true;
    set(false);
    const img = new Image();
    img.src = asset("/posters/" + art[index] + ".webp");
    async function draw() {
      await Promise.all([img.decode().catch(() => {}), document.fonts.ready]);
      if (!live) return;
      const el = canvas.current!,
        ctx = el.getContext("2d");
      if (!ctx) return;
      const gradient = ctx.createLinearGradient(0, 0, 1200, 750);
      gradient.addColorStop(0, "#110f16");
      gradient.addColorStop(0.55, themes[index]);
      gradient.addColorStop(1, "#170d17");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1200, 750);
      if (img.naturalWidth) ctx.drawImage(img, 738, 0, 500, 750);
      const shadow = ctx.createLinearGradient(720, 0, 1180, 0);
      shadow.addColorStop(0, themes[index]);
      shadow.addColorStop(1, "#03030a11");
      ctx.fillStyle = shadow;
      ctx.fillRect(720, 0, 480, 750);
      ctx.strokeStyle = "#efd28d";
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 1144, 694);
      ctx.strokeRect(36, 36, 1128, 678);
      ctx.fillStyle = "#f8d48c";
      ctx.font = "600 45px Cinzel";
      ctx.fillText("C I N E P H I L E S", 88, 134);
      ctx.fillRect(90, 176, 500, 2);
      ctx.font = "700 27px Manrope";
      ctx.fillText(
        vip
          ? "CREDENCIAL VIP    /    " + number
          : "MI PERSONAJE    /    TOMA 0" + (index + 1),
        90,
        257,
      );
      ctx.fillStyle = "#fff2db";
      ctx.font = "600 68px Playfair";
      ctx.fillText(name, 86, 370, 675);
      ctx.font = "500 34px Manrope";
      let row = "",
        y = 456;
      for (const word of line.split(" ")) {
        if (ctx.measureText(row + " " + word).width > 590) {
          ctx.fillText(row, 90, y);
          y += 49;
          row = "";
        }
        row = (row + " " + word).trim();
      }
      ctx.fillText(row, 90, y);
      ctx.fillStyle = "#f8d48c";
      ctx.font = "600 25px Manrope";
      ctx.fillText(
        vip
          ? "Coleccionable  •  Sin valor de acceso"
          : film
            ? "Tu película · " + film
            : "CINEPHILES ORIGINALS",
        90,
        658,
        630,
      );
      set(true);
    }
    void draw();
    return () => {
      live = false;
    };
  }, [name, line, index, vip, number, film]);
  async function output(share = false) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.current!.toBlob(resolve),
    );
    if (!blob) {
      notify("No se pudo generar la imagen.");
      return;
    }
    const file = new File(
      [blob],
      "Cinephiles-" + (vip ? "VIP" : "personaje") + ".png",
      { type: "image/png" },
    );
    try {
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: name, files: [file] });
        return;
      }
      const url = URL.createObjectURL(file);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      if (share) notify("Guardamos la imagen para que la compartas.");
    } catch (err) {
      if ((err as Error).name !== "AbortError")
        notify("Probá descargar la tarjeta.");
    }
  }
  return (
    <>
      <div className="holo">
        <canvas
          ref={canvas}
          width={1200}
          height={750}
          aria-label={name + " · " + line}
        />
      </div>
      <h3>{name}</h3>
      <p>{line}</p>
      <div className="card-tools">
        <button className="btn gold" disabled={!ready} onClick={() => output()}>
          <Download />
          Descargar tarjeta
        </button>
        <button className="btn" disabled={!ready} onClick={() => output(true)}>
          <Share2 />
          Compartir tarjeta
        </button>
      </div>
      <small role="status">{message}</small>
    </>
  );
}
const editions = ["Estreno", "Medianoche", "Fantasía", "Matiné"];
export function Member() {
  const [name, edit] = useState("");
  const [index, choose] = useState(0);
  const [number] = useState(
    () =>
      readLocal("serial") ||
      "CP-" +
        Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) =>
          n.toString(16).padStart(2, "0"),
        )
          .join("")
          .toUpperCase(),
  );
  useEffect(() => {
    saveLocal("serial", number);
  }, [number]);
  return (
    <>
      <h2>Credencial VIP</h2>
      <div className="pair">
        <label>
          Nombre o alias
          <input
            maxLength={28}
            placeholder="Tu nombre"
            value={name}
            onChange={(e) => edit(e.target.value)}
          />
        </label>
        <label>
          Edición
          <select
            value={index}
            onChange={(e) => choose(Number(e.target.value))}
          >
            {editions.map((text, i) => (
              <option key={text} value={i}>
                {text}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ShareCard
        name={name.trim() || "Cinéfilo"}
        line={"Edición " + editions[index] + " · Comunidad CINEPHILES"}
        number={number}
        index={index}
      />
      <p>
        <small>
          Tu número se guarda en este dispositivo. Esta credencial es un
          recuerdo de la comunidad y no concede acceso a grupos privados.
        </small>
      </p>
    </>
  );
}

export function Passport() {
  const [, update] = useState(0);
  useEffect(() => {
    function refresh() {
      update((n) => n + 1);
    }
    window.addEventListener("cinema:stamp", refresh);
    return () => window.removeEventListener("cinema:stamp", refresh);
  }, []);
  return (
    <>
      <h2>Pasaporte cinéfilo</h2>
      <p>
        Abrí fichas, jugá y girá la ruleta. Los sellos de géneros corresponden a
        la primera categoría del título elegido. Tu recorrido queda en este
        dispositivo.
      </p>
      {Object.entries({
        Experiencias: [
          "Ficha",
          "Ruleta",
          "Misterio",
          "Duelo",
          "Personaje",
          "Trivia",
        ],
        Géneros: [
          "Drama",
          "Romance",
          "Fantasía",
          "Acción",
          "Comedia",
          "Terror",
          "Ciencia ficción",
          "Animación",
          "Aventura",
          "Crimen",
          "Música",
          "Documental",
        ],
        Fotogramas: frames,
      }).map(([group, values]) => (
        <div key={group}>
          <h3>{group}</h3>
          <div className="stamps">
            {values.map((v) => (
              <span key={v} className={hasStamp(v) ? "stamped" : ""}>
                {hasStamp(v) ? (
                  <Check aria-label="Sellado" />
                ) : (
                  <Stamp aria-label="Pendiente" />
                )}
                {v}
              </span>
            ))}
          </div>
        </div>
      ))}
      <button className="btn" onClick={() => panel("secret")}>
        Visitar la sala secreta
      </button>
    </>
  );
}

export function SecretRoom() {
  const [night, change] = useState(0);
  const count = frames.filter(hasStamp).length;
  if (count < 3)
    return (
      <>
        <LockKeyhole size={40} />
        <h2>Sala secreta</h2>
        <p>
          Encontraste {count} de 3 fotogramas. Buscá el símbolo de película en
          cada parada.
        </p>
        {[
          "Donde elegís tu grupo de WhatsApp",
          "Entre las tendencias del catálogo",
          "Junto a la historia del cineclub",
        ].map((hint, i) => (
          <a
            className="hint"
            href={"#" + ["salas", "explorar", "nosotros"][i]}
            key={hint}
            onClick={() => document.dispatchEvent(new Event("close-screens"))}
          >
            {hasStamp(frames[i]) ? <Check /> : <Film />}
            {hint} ↗
          </a>
        ))}
      </>
    );
  return (
    <>
      <span className="eyebrow">Sala 00 · Acceso secreto</span>
      <h2>El último proyector</h2>
      <p>
        Ya tenés los tres fotogramas. Elegí la luz para proyectar una postal del
        cineclub.
      </p>
      <div
        className={"night scene" + night}
        aria-label="Una ciudad iluminada bajo estrellas fugaces"
      >
        <div />
        <b>CINEPHILES</b>
        {Array.from({ length: 30 }, (_, i) => (
          <i
            key={i}
            style={{ left: i * 3.4 + "%", height: 10 + ((i * 39) % 28) + "%" }}
          />
        ))}
      </div>
      <div className="pills">
        {["Crepúsculo", "Aurora", "Medianoche"].map((v, i) => (
          <button
            aria-pressed={night === i}
            key={v}
            onClick={() => {
              effect("projector");
              change(i);
              stamp("Proyector");
            }}
          >
            {v}
          </button>
        ))}
      </div>
    </>
  );
}
