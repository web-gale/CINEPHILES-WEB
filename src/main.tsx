import { asset } from "./asset";
import { useState, useEffect, useLayoutEffect } from "react";
import { createRoot } from "react-dom/client";
import { Plus, ArrowUp } from "lucide-react";
import { Header, Theater, Intro, showIntro } from "./components/Theater";
import { Reel } from "./components/Reel";
import { Join, Share } from "./components/Shared";
import { Bot } from "./components/Bot";
import { Ticket } from "./components/Ticket";
import { Specials } from "./components/Specials";
import {
  community as c,
  contributor,
  social,
  daysSinceFoundation,
} from "./config/community";
import { about, rooms, faq } from "./data/content";
import { setupMotion } from "./motion";
import "./style.css";
import "./layout.css";
import "./stage.css";
import "./experiences.css";
import "./billboard.css";
import { Screens, Discover } from "./components/Cinema";
import { Effects } from "./components/Effects";
import { Clue } from "./components/Clue";
import { ClubCatalog } from "./components/ClubCatalog";
import { Club } from "./components/Club";
import "./cinema.css";
import "./effects.css";
function About() {
  const statistics = {
    ...c.statistics,
    "Días de comunidad": daysSinceFoundation(),
  };
  const foundation = new Intl.DateTimeFormat("es", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(c.foundedOn));
  return (
    <section id="nosotros">
      <div className="wrap split">
        <div className="photo">
          <img
            src={asset("/images/proyector.webp")}
            loading="lazy"
            alt="Proyector de película de 35 mm"
          />
          <Reel />
        </div>
        <div>
          <span className="eyebrow">Nuestra historia</span>
          <h2 className="reveal">
            No solo compartimos cine. <em>Compartimos experiencias.</em>
          </h2>
          <p>{about[0]}</p>
          <details>
            <summary>
              Más sobre nuestra historia <Plus />
            </summary>
            {about.slice(1).map((text) => (
              <p key={text}>{text}</p>
            ))}
          </details>
          <p>
            Desde el <time dateTime={c.foundedOn}>{foundation}</time>
          </p>
          <div className="stats">
            {Object.entries(statistics).map(
              ([label, value]) =>
                value !== null && (
                  <div key={label}>
                    <strong data-count>{value}</strong>
                    {label}
                    {label === "Integrantes" && <small>Último recuento</small>}
                  </div>
                ),
            )}
          </div>
          <Share />
          <Clue index={2} />
        </div>
      </div>
    </section>
  );
}
function Rooms() {
  return (
    <section id="salas" tabIndex={-1}>
      <div className="wrap">
        <span className="eyebrow">Comunidad de WhatsApp</span>
        <h2 className="reveal">Nuestras salas</h2>
        <div className="rooms">
          {rooms.map((r, i) => (
            <article className={"room " + r.image} key={r.title}>
              <img
                src={asset(
                  "/images/" +
                    (r.image === "bot" ? "studio" : r.image) +
                    ".webp",
                )}
                alt=""
                loading="lazy"
              />
              <span className="eyebrow">Sala 0{i + 1}</span>
              <h3>{r.title}</h3>

              <p>{r.pitch}</p>
              {r.highlights && (
                <ul>
                  {r.highlights.map((rule) => (
                    <li key={rule}>{rule}</li>
                  ))}
                </ul>
              )}
              {r.rules && (
                <details>
                  <summary>
                    {r.rulesTitle}
                    <Plus />
                  </summary>
                  <p>{r.description}</p>
                  <ol>
                    {r.rules.map((rule) => (
                      <li key={rule}>{rule}</li>
                    ))}
                  </ol>
                </details>
              )}
              <div className="doors">
                {r.image === "bot" && (
                  <a href="#cinebot" className="try">
                    Probar CINEBOT aquí
                  </a>
                )}
                <Join label={r.cta} url={r.url} />
              </div>
            </article>
          ))}
        </div>
        <Clue index={0} />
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
            { name: c.founderName, role: "Fundador y dueño" },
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
        <img src={asset("/cabra.svg")} alt="" width="64" />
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
        </div>
        {social.map((item) => (
          <a
            className="social"
            key={item.name}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
          >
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
  const [intro, setIntro] = useState(showIntro);
  // Cuando el navegador procesa el enlace antes de montar React, todavía
  // no existe el destino de la sección.
  useLayoutEffect(() => {
    if (!location.hash || scrollY !== 0) return;
    const destination = document.getElementById(location.hash.slice(1));
    if (destination?.matches("main>section"))
      destination.scrollIntoView({ behavior: "instant" });
  }, []);
  useEffect(() => {
    if (!intro) return;
    const t = setTimeout(() => setIntro(false), 3500);
    return () => clearTimeout(t);
  }, [intro]);
  useEffect(() => {
    let dispose = setupMotion();
    const reset = () => {
      dispose();
      dispose = setupMotion();
    };
    window.addEventListener("quality", reset);
    return () => {
      dispose();
      window.removeEventListener("quality", reset);
    };
  }, []);
  return (
    <>
      {intro && <Intro />}
      <div inert={intro}>
        <Header />
        <Effects />
        <Screens />
        <main>
          <Theater />
          <Rooms />
          <Bot />
          <Discover />
          <Specials />
          <Club />
          <Ticket />
          <About />
          <Team />
          <Faq />
        </main>
        <Footer />
      </div>
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <ClubCatalog>
    <App />
  </ClubCatalog>,
);
