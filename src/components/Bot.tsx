import { asset } from "../asset";
import { useRef, useState, useEffect } from "react";
import { Send, Bot as BotIcon } from "lucide-react";
import { community } from "../config/community";
import { Join } from "./Shared";
import { specials } from "../data/content";
import { effect } from "../audio";
const guide = [
  [
    "¿Cómo me uno?",
    "Abre la comunidad oficial y acepta la invitación en WhatsApp.",
    "salas",
  ],
  [
    "¿Qué es la cartelera VIP?",
    "Es la sala sin chat. Solo publican administradores. Reacciona como mínimo una vez por semana para conservar tu lugar.",
    "salas",
  ],
  [
    "¿Cómo puedo ser aportador?",
    "Escribe al equipo con el botón para aportadores.",
    "equipo",
  ],
  [
    "¿Cuáles son las reglas?",
    "Respeta a los demás, avisa sobre spoilers y consulta las reglas completas de cada sala.",
    "salas",
  ],
  [
    "¿Cómo genero mi entrada?",
    "Elige un apodo, género y edición. Puedes elegir butaca o dejar que la web la asigne.",
    "entrada",
  ],
  [
    "¿Dónde encuentro los eventos?",
    "Los encuentros y las votaciones están en Especiales.",
    "especiales",
  ],
];
const commands = [".menu", ".pelicula", ".serie", ".trivia", ".ranking"];
type Reply = {
  text: string;
  options?: string[];
  poster?: number;
  link?: string;
  success?: boolean;
};
export type BotClient = {
  send: (input: string, choices?: string[]) => Promise<Reply>;
};
const demo: BotClient = {
  async send(input, choices) {
    await new Promise((resolve) => setTimeout(resolve, 650));
    const cmd = input.trim().toLowerCase();
    const tip = guide.find((row) => row[0].toLowerCase() === cmd);
    if (tip) return { text: tip[1], link: tip[2] };
    if (choices?.some((choice) => choice.toLowerCase() === cmd))
      return {
        success: cmd === "hayao miyazaki",
        text:
          (cmd === "hayao miyazaki" ? "¡Correcto!" : "Casi.") +
          " Hayao Miyazaki dirigió El viaje de Chihiro.",
      };
    switch (cmd) {
      case ".menu":
        return {
          text: "Elige .pelicula o .serie para una recomendación, .trivia para jugar o .ranking para ver el podio del público.",
        };
      case ".pelicula":
        return {
          poster: 0,
          text: "Cinema Paradiso (1988) · Drama · Giuseppe Tornatore. Un proyeccionista y un niño descubren una amistad a través del cine. ¿Qué película recuerdas de tu infancia?",
        };
      case ".serie":
        return {
          poster: 1,
          text: "Dark (2017) · Ciencia ficción · 3 temporadas. Cuatro familias, un pueblo y desapariciones que conectan distintas épocas.",
        };
      case ".trivia":
        return {
          text: "¿Quién dirigió El viaje de Chihiro?",
          options: ["Satoshi Kon", "Hayao Miyazaki", "Isao Takahata"],
        };
      case ".ranking": {
        const poll = specials.find((s) => s.votes);
        return {
          text: poll
            ? poll.title +
              " · " +
              Object.entries(poll.votes!)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map(
                  ([title, count], i) =>
                    i + 1 + ". " + title + " (" + count + ")",
                )
                .join(" · ")
            : "Aún no hay resultados.",
        };
      }
      default:
        return {
          text: "No reconocí ese comando. Prueba .menu para ver las opciones.",
        };
    }
  },
};
export function Bot({ client = demo }: { client?: BotClient }) {
  const [messages, set] = useState<(Reply & { user?: boolean })[]>([
    {
      text: "¡Hola! Soy CINEBOT. Escribe .menu o elige un comando para empezar.",
    },
  ]);
  const [busy, wait] = useState(false),
    [input, type] = useState("");
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = log.current!;
    el.scrollTop = el.scrollHeight;
  }, [messages, busy]);
  const options = messages.at(-1)?.options;
  async function send(cmd: string) {
    if (busy || !cmd.trim()) return;
    wait(true);
    type("");
    set((m) => [...m.slice(-30), { text: cmd, user: true }]);
    try {
      const reply = await client.send(cmd, options);
      if (reply.success) effect("applause");
      set((m) => [...m, reply]);
    } catch {
      set((m) => [...m, { text: "No pude responder. Vuelve a intentarlo." }]);
    } finally {
      wait(false);
    }
  }
  return (
    <section id="cinebot">
      <div className="wrap split">
        <div
          className={messages.at(-1)?.success ? "botart celebrate" : "botart"}
        >
          <img
            loading="lazy"
            src={asset("/images/bot.webp")}
            alt="Cabra robótica con una claqueta de cine"
          />
          <h2 className="reveal">CINEBOT</h2>
          <p>Tu asistente de cine en WhatsApp.</p>
          <Join
            label="Entrar al grupo de CINEBOT"
            url={community.cinebotGroupUrl}
          />
        </div>
        <div className="chat">
          <h3>
            <BotIcon /> Demo interactiva
          </h3>
          <small>Respuestas simuladas · Sin conexión a WhatsApp</small>
          <div
            role="log"
            tabIndex={0}
            aria-label="Conversación de demostración"
            ref={log}
          >
            {messages.map((item, i) => (
              <p key={i} className={item.user ? "user" : ""}>
                {item.poster !== undefined && (
                  <img
                    loading="lazy"
                    alt=""
                    src={asset("/posters/" + item.poster + ".webp")}
                  />
                )}
                {item.text}
                {item.link && <a href={"#" + item.link}>Ir a {item.link} →</a>}
              </p>
            ))}
            {busy && <i>Escribiendo…</i>}
          </div>
          <div className="commands">
            {[...(options ?? []), ...commands].map((cmd) => (
              <button disabled={busy} key={cmd} onClick={() => send(cmd)}>
                {cmd}
              </button>
            ))}
          </div>
          <details className="guide">
            <summary>Pregúntale a CINEBOT</summary>
            <div className="commands">
              {guide.map(([question]) => (
                <button
                  disabled={busy}
                  key={question}
                  onClick={(e) => {
                    e.currentTarget.closest("details")!.open = false;
                    log.current?.focus();
                    void send(question);
                  }}
                >
                  {question}
                </button>
              ))}
            </div>
          </details>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <input
              maxLength={100}
              aria-label="Comando"
              placeholder="Escribe un comando…"
              value={input}
              onChange={(e) => type(e.target.value)}
            />
            <button disabled={busy || !input.trim()} aria-label="Enviar">
              <Send />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
