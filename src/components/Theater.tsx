import { asset } from "../asset";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  X,
  Ticket,
  Volume2,
  VolumeX,
  LayoutGrid,
  ChevronDown,
} from "lucide-react";
import { community } from "../config/community";
import { Join } from "./Shared";
import { motionAllowed } from "../motion";

const links = [
  ["inicio", "Inicio"],
  ["nosotros", "Nosotros"],
  ["salas", "Salas"],
  ["cinebot", "CINEBOT"],
  ["especiales", "Especiales"],
  ["equipo", "Equipo"],
  ["faq", "FAQ"],
];
let audio: AudioContext | undefined;
function clickSound() {
  if (!audio) return;
  const a = audio,
    o = a.createOscillator(),
    g = a.createGain(),
    t = a.currentTime;
  o.frequency.value = 960;
  o.frequency.exponentialRampToValueAtTime(180, t + 0.065);
  g.gain.value = 0.055;
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(t + 0.1);
}
export function Header() {
  const [sound, setSound] = useState(false),
    [open, setOpen] = useState(false),
    [active, setActive] = useState("inicio");
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    document.querySelectorAll("main>section").forEach((el) => spy.observe(el));
    document.addEventListener("keydown", key);
    return () => {
      spy.disconnect();
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  useEffect(() => {
    const feedback = (e: MouseEvent) => {
      if ((e.target as Element).closest("a,button,summary")) clickSound();
    };
    if (sound) document.addEventListener("click", feedback, true);
    return () => document.removeEventListener("click", feedback, true);
  }, [sound]);
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onClick={(e) => {
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
    >
      <a href="#inicio" className="brand">
        <img src={asset(community.communityLogo)} alt="" />
        Cinephiles
      </a>
      <button
        className="hamburger icon"
        aria-controls="nav"
        ref={toggle}
        aria-label="Menú"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
      <nav id="nav" className={open ? "open" : ""}>
        {links.map(([id, name]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={id === active ? "location" : undefined}
          >
            {name}
          </a>
        ))}
      </nav>
      <div className="tools">
        {typeof AudioContext !== "undefined" && (
          <button
            className="icon audio"
            aria-label="Efectos de sonido"
            title={sound ? "Silenciar" : "Activar sonido"}
            aria-pressed={sound}
            onClick={() => {
              if (!sound) {
                audio ??= new AudioContext();
                void audio.resume();
                clickSound();
              }
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
        )}
        <a className="pass" href="#entrada" aria-label="Mi entrada">
          <Ticket />
          <span>Mi entrada</span>
        </a>
      </div>
    </header>
  );
}
function showIntro() {
  try {
    return (
      motionAllowed() && !location.hash && !sessionStorage.getItem("premiere")
    );
  } catch {
    return false;
  }
}
function Dust() {
  return (
    <div className="dust" aria-hidden>
      {Array.from({ length: 36 }, (_, i) => (
        <i
          key={i}
          style={{
            left: ((i * 37) % 97) + "%",
            top: ((i * 23) % 79) + "%",
            animationDelay: -i * 0.67 + "s",
            animationDuration: 6 + (i % 7) + "s",
          }}
        />
      ))}
    </div>
  );
}
export function Theater() {
  const [intro, setIntro] = useState(showIntro);
  const [taps, setTaps] = useState(0);
  useEffect(() => {
    if (!intro) return;
    try {
      sessionStorage.setItem("premiere", "1");
    } catch {
      /* Navegación privada */
    }
    const end = () => setIntro(false);
    const t = setTimeout(end, 2100);
    window.addEventListener("scroll", end, { once: true });
    window.addEventListener("keydown", end, { once: true });
    return () => {
      clearTimeout(t);
      window.removeEventListener("scroll", end);
      window.removeEventListener("keydown", end);
    };
  }, [intro]);
  useEffect(() => {
    if (taps >= 5) {
      const t = setTimeout(() => setTaps(0), 4100);
      return () => clearTimeout(t);
    }
  }, [taps]);
  return (
    <section id="inicio" className="theater">
      <div className="hall" />
      <div className="beam" />
      <Dust />
      <div className="hero">
        <div className="crest">
          <i />
          <button
            onClick={() => setTaps((v) => v + 1)}
            aria-label="Cabra de CINEPHILES"
          >
            <img alt="" src={asset("/cabra.svg")} />
          </button>
          <i />
        </div>
        <div role="status">
          {taps >= 5 && (
            <div className="secret">
              ¡Escena poscréditos! La cabra se quedó con la última palomita.
            </div>
          )}
        </div>
        <h1>CINEPHILES</h1>
        <p className="tagline">Tu butaca está lista.</p>
        <p className="lead">
          Una comunidad para quienes viven el cine,
          <br /> las series, el anime y las grandes historias.
        </p>
        <div className="actions">
          <Join gold />
          <a className="btn explore" href="#salas">
            <LayoutGrid />
            Explorar nuestros grupos
          </a>
        </div>
      </div>
      <a className="scroll" href="#nosotros">
        Descubre más
        <ChevronDown />
      </a>
      <a
        className="bot-link"
        aria-label="Ir a la demo de CINEBOT"
        href="#cinebot"
      >
        <img src={asset("/images/bot.webp")} alt="" />
      </a>
      {intro && (
        <div className="intro">
          <div className="curtain" />
          <div className="curtain right" />
          <div className="beam" />
          <Dust />
          <strong aria-hidden="true">CINEPHILES</strong>
          <button onClick={() => setIntro(false)}>Omitir intro</button>
        </div>
      )}
    </section>
  );
}
