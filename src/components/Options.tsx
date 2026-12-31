import { useState } from "react";
import { Maximize, Minimize } from "lucide-react";
import { readLocal, saveLocal } from "../audio";
import { quality } from "../motion";

export default function Options() {
  const [mode, choose] = useState(readLocal("quality") || "auto");
  const [full, change] = useState(
    document.documentElement.classList.contains("immersive"),
  );
  return (
    <>
      <h2>Proyección</h2>
      <fieldset className="quality">
        <legend>Calidad de animación</legend>
        {Object.entries({
          auto: "Automática",
          ultra: "Ultra",
          balanced: "Equilibrada",
          light: "Ligera",
        }).map(([id, text]) => (
          <button
            key={id}
            aria-pressed={mode === id}
            onClick={() => {
              saveLocal("quality", id);
              choose(id);
              window.dispatchEvent(new Event("quality"));
            }}
          >
            {text}
          </button>
        ))}
      </fieldset>
      <p>
        {matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "Tu dispositivo pide reducir el movimiento. Esa preferencia tiene prioridad."
          : quality() === "ultra"
            ? "Luces, profundidad, reflejos y partículas al máximo."
            : quality() === "balanced"
              ? "Transiciones suaves y menos partículas."
              : "Sin efectos continuos ni movimiento de cámara."}
      </p>
      <button
        className="btn gold"
        onClick={() => {
          document.documentElement.classList.toggle("immersive", !full);
          change(!full);
          document.dispatchEvent(new Event("close-screens"));
        }}
      >
        {full ? <Minimize /> : <Maximize />}
        {full ? "Salir del modo inmersivo" : "Activar modo inmersivo"}
      </button>
      <p>
        Ocultá los controles y bajá la luz de la sala. Para volver, usá Esc o el
        botón de la esquina.
      </p>
    </>
  );
}
