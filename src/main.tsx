import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Plus, ArrowUp } from "lucide-react";
import { Header, Theater } from "./components/Theater";
import { Reel } from "./components/Reel";
import { Join, Share } from "./components/Shared";
import { Bot } from "./components/Bot";
import { Ticket } from "./components/Ticket";
import { Specials } from "./components/Specials";
import { community as c, contributor, social } from "./config/community";
import { about, rooms, faq, original } from "./data/content";
import { setupMotion } from "./motion";
import "./style.css";
function About() {
  return (
    <section id="nosotros">
      <div className="wrap split">
        <div className="photo">
          <img
            src="/images/proyector.webp"
            loading="lazy"
            alt="Proyector de película de 35 mm"
          />
          <Reel />
        </div>
        <div>
          <span className="eyebrow">Nosotros</span>
          <h2 className="reveal">
            No solo compartimos cine. <em>Compartimos experiencias.</em>
          </h2>
          {about.map((text) => (
            <p key={text}>{text}</p>
          ))}
          <div className="stats">
            {Object.entries(c.statistics).map(
              ([label, value]) =>
                value !== null && (
                  <div key={label}>
                    <strong data-count>{value}</strong>
                    {label}
                  </div>
                ),
            )}
          </div>
          <Share />
        </div>
      </div>
    </section>
  );
}
function Rooms() {
  return (
    <section id="salas">
      <div className="wrap">
        <span className="eyebrow">Comunidad de WhatsApp</span>
        <h2 className="reveal">Nuestras salas</h2>
        <div className="rooms">
          {rooms.map((r, i) => (
            <article className={"room " + r.image} key={r.title}>
              <img src={"/images/" + r.image + ".webp"} alt="" loading="lazy" />
              <span className="eyebrow">Sala 0{i + 1}</span>
              <h3>{r.title}</h3>
              <small>{r.name}</small>
              <p>{r.description}</p>
              {r.rules && (
                <ul>
                  {r.rules.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              )}
              <Join label={r.cta} url={r.url} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
function Team() {
  return (
    <section id="equipo">
      <div className="wrap">
        <span className="eyebrow">Detrás de cámaras</span>
        <h2 className="reveal">Nuestro equipo</h2>
        <div className="cast">
          {[
            { name: c.founderName, role: "Fundador" },
            { name: "CINEBOT", role: "Asistente virtual" },
            ...c.team,
          ].map((member) => (
            <div key={member.name + member.role}>
              <h3>{member.name}</h3>
              {member.role}
            </div>
          ))}
        </div>
        <Join gold url={contributor} label="Quiero ser aportador" />
      </div>
    </section>
  );
}
function Faq() {
  return (
    <section id="faq">
      <div className="wrap">
        <span className="eyebrow">Reglas y ayuda</span>
        <h2 className="reveal">Preguntas frecuentes</h2>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>
              {q}
              <Plus />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
function Footer() {
  return (
    <footer>
      <div className="wrap">
        <img src="/cabra.svg" alt="" width="64" />
        <h2>
          No solo compartimos cine.
          <br />
          <em>Compartimos experiencias.</em>
        </h2>
        <Join gold />
        <div className="credits">
          <h3>CINEPHILES ORIGINALS</h3>
          <p>
            Fundador: {c.founderName}
            <br />
            Asistente virtual: CINEBOT
          </p>
          <p>by {original}</p>
        </div>
        {social.map((item) => (
          <a className="social" key={item.name} href={item.url}>
            {item.name}
          </a>
        ))}
        <a className="icon top" href="#inicio" aria-label="Volver al inicio">
          <ArrowUp />
        </a>
      </div>
    </footer>
  );
}
function App() {
  useEffect(setupMotion, []);
  return (
    <>
      <Header />
      <main>
        <Theater />
        <About />
        <Rooms />
        <Bot />
        <Specials />
        <Ticket />
        <Team />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
