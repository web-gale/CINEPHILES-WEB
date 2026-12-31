import { asset } from "../asset";
import { useEffect, useRef, useState } from "react";
import {
  Menu,
  Search,
  SlidersHorizontal,
  X,
  Ticket,
  Volume2,
  VolumeX,
  LayoutGrid,
  House,
  Bot,
  ChevronDown,
} from "lucide-react";
import { community } from "../config/community";
import { Join, Share } from "./Shared";
import { motionAllowed } from "../motion";

import { Projection } from "./Cinema";
import { panel } from "../cinema";
import { Auditorium } from "./Effects";
const links = [
  ["inicio", "Inicio"],

  ["salas", "Salas"],
  ["cinebot", "CINEBOT"],
  ["explorar", "Explorar"],
  ["especiales", "Especiales"],
  ["club", "Club"],
];
const more = [
  ["nosotros", "Nosotros"],
  ["equipo", "Equipo"],
  ["faq", "Preguntas frecuentes"],
];
import { enabled, effect, setAudio, saveLocal } from "../audio";
import { useQuality } from "../motion";
export function Header() {
  const [sound, setSound] = useState(enabled),
    [open, setOpen] = useState(false),
    [active, setActive] = useState("inicio");
  const [expanded, expand] = useState(false);
  const communityButton = useRef<HTMLButtonElement>(null);
  const [past, showDock] = useState(false);
  useEffect(() => {
    function click(e: MouseEvent) {
      if (
        (e.target as Element).closest("a,button,summary") &&
        !(e.target as Element).closest(".audio,.seats,.explore")
      )
        effect("clap");
    }
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && expanded) {
        expand(false);
        communityButton.current?.focus();
        return;
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [open, expanded]);
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll("main>section"));
    let last = scrollY,
      timer = 0;
    function hide() {
      if (!document.querySelector(".dock:focus-within,.dock:hover"))
        showDock(false);
    }
    function track() {
      const mark = innerHeight * 0.32;
      setActive(
        sections.filter((el) => el.getBoundingClientRect().top <= mark).at(-1)
          ?.id || "inicio",
      );
      if (Math.abs(scrollY - last) > 6 || scrollY === last) {
        showDock(
          sections[0].getBoundingClientRect().bottom <= 100 &&
            (scrollY <= last ||
              sections.some(
                (el) => Math.abs(el.getBoundingClientRect().top - 70) < 15,
              )),
        );
        clearTimeout(timer);
        timer = window.setTimeout(hide, 2400);
        last = scrollY;
      }
    }
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("resize", track);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", track);
      window.removeEventListener("resize", track);
    };
  }, []);
  function close() {
    setOpen(false);
    expand(false);
  }
  return (
    <>
      <header
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) close();
        }}
        onClick={(e) => {
          if ((e.target as Element).closest("a")) close();
        }}
      >
        <a href="#inicio" className="brand" aria-label="Cinephiles">
          <img src={asset(community.communityLogo)} alt="" />
          Cinephiles
        </a>
        <button
          className="hamburger icon"
          aria-controls="nav"
          ref={toggle}
          aria-label="Menú"
          aria-expanded={open}
          onClick={() => (open ? close() : setOpen(true))}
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
          <div className="community-menu">
            <button
              aria-expanded={expanded}
              aria-controls="community-links"
              ref={communityButton}
              onClick={() => expand(!expanded)}
            >
              Comunidad <ChevronDown size={15} />
            </button>
            <div hidden={!expanded} id="community-links">
              {more.map(([id, name]) => (
                <a
                  key={id}
                  href={"#" + id}
                  aria-current={active === id ? "location" : undefined}
                >
                  {name}
                </a>
              ))}
            </div>
          </div>
        </nav>
        <div className="tools">
          <button
            className="icon"
            aria-label="Buscar películas y personas"
            title="Buscar"
            onClick={() => panel("search")}
          >
            <Search />
          </button>
          <button
            className="icon"
            aria-label="Ajustes de proyección"
            title="Proyección y modo inmersivo"
            onClick={() => panel("settings")}
          >
            <SlidersHorizontal />
          </button>
          {typeof AudioContext !== "undefined" && (
            <button
              className="icon audio"
              aria-label="Efectos de sonido"
              title={sound ? "Silenciar" : "Activar sonido"}
              aria-pressed={sound}
              onClick={() => {
                setAudio(!sound);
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
      {past && (
        <nav className="dock" aria-label="Accesos rápidos">
          {(
            [
              ["inicio", "Inicio", House],
              ["salas", "Salas", LayoutGrid],
              ["cinebot", "CINEBOT", Bot],
              ["entrada", "Mi entrada", Ticket],
            ] as const
          ).map(([id, name, Icon]) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={active === id ? "location" : undefined}
            >
              <Icon size={18} />
              {name}
            </a>
          ))}
        </nav>
      )}
    </>
  );
}
export function showIntro() {
  return motionAllowed() && !location.hash;
}
function Dust() {
  const mode = useQuality();
  return (
    <div className="dust" aria-hidden>
      {Array.from(
        { length: mode !== "ultra" ? 8 : innerWidth < 1025 ? 20 : 36 },
        (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 97) + "%",
              top: ((i * 23) % 79) + "%",
              animationDelay: -i * 0.67 + "s",
              animationDuration: 6 + (i % 7) + "s",
            }}
          />
        ),
      )}
    </div>
  );
}

export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <Auditorium />
      <div className="curtain" />
      <div className="curtain right" />
      <div className="beam" />
      <Dust />
      <strong>
        <img alt="" src={asset("/cabra.svg")} />
        CINEPHILES
      </strong>
    </div>
  );
}
export function Theater() {
  const [sleep, rest] = useState(false);
  useEffect(() => {
    let t: number;
    const wake = () => {
      clearTimeout(t);
      rest(false);
      t = window.setTimeout(() => rest(true), 35000);
    };
    wake();
    const signals = ["pointermove", "pointerdown", "keydown", "scroll"];
    signals.forEach((name) =>
      window.addEventListener(name, wake, { passive: true }),
    );
    return () => {
      clearTimeout(t);
      signals.forEach((name) => window.removeEventListener(name, wake));
    };
  }, []);
  const [taps, setTaps] = useState(0);
  const modal = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLElement>(null);
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (taps === 5) {
      saveLocal("secret", "1");
      window.dispatchEvent(new Event("edition"));
      modal.current?.showModal();
      setTaps(0);
    }
  }, [taps]);
  function travel(event: React.MouseEvent<HTMLAnchorElement>) {
    effect("curtain");
    if (
      !motionAllowed() ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    const el = stage.current!;
    if (el.classList.contains("travel")) return;
    const origin = location.href;
    el.classList.add("travel");
    timer.current = window.setTimeout(() => {
      if (location.href === origin && scrollY < el.offsetHeight) {
        location.hash = "salas";
        document.getElementById("salas")?.focus({ preventScroll: true });
      }
      timer.current = window.setTimeout(
        () => el.classList.remove("travel"),
        680,
      );
    }, 810);
  }
  return (
    <section id="inicio" ref={stage} className="theater">
      <div className="track" aria-hidden>
        <div className="hall">
          <div className="wings" />
          <div className="aisle" />
          <div className="chairs" />
        </div>
        <div className="beam" />
        <div className="lens" />
        <Dust />
        {Array.from({ length: 7 }, (_, i) => (
          <i
            className="step"
            key={i}
            style={{
              bottom: 2 + i * 3 + "%",
              width: 18 - i * 1.7 + "%",
              animationDelay: i * 65 + "ms",
            }}
          />
        ))}
        {Array.from({ length: 4 }, (_, i) => (
          <i
            className="bulbs"
            key={i}
            style={{
              top: 74 - i * 15 + "%",
              animationDelay: 2.15 + i * 0.14 + "s",
            }}
          />
        ))}
      </div>
      <Projection />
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
        <dialog ref={modal} aria-label="Escena poscréditos" className="secret">
          {taps === 0 && (
            <img
              loading="lazy"
              src={asset("/images/goat.webp")}
              alt="La cabra en primera fila con lentes 3D y palomitas"
            />
          )}
          <h3>¡Escena poscréditos!</h3>
          <p>
            La última palomita era suya. Desbloqueaste la edición secreta de tu
            entrada.
          </p>
          <a
            href="#entrada"
            className="btn gold"
            onClick={() => modal.current?.close()}
          >
            Crear mi entrada
          </a>
          <button
            className="icon close"
            aria-label="Cerrar"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
        </dialog>
        <h1>CINEPHILES</h1>
        <p className="tagline">Tu butaca está lista.</p>
        <p className="lead">
          Una comunidad para quienes viven el cine,
          <br /> las series, el anime y las grandes historias.
        </p>
        <div className="actions">
          <Join gold label="Unirme por WhatsApp" />
          <a onClick={travel} className="btn explore" href="#salas">
            <LayoutGrid />
            Ver las 4 salas
          </a>
        </div>
        <div className="quick">
          {community.instagramUrl && (
            <a target="_blank" rel="noreferrer" href={community.instagramUrl}>
              Instagram
            </a>
          )}
          {community.tiktokUrl && (
            <a target="_blank" rel="noreferrer" href={community.tiktokUrl}>
              TikTok
            </a>
          )}
          <Share compact />
        </div>
      </div>
      <a className="scroll" href="#salas">
        Descubre más
        <ChevronDown />
      </a>
      <a
        className={sleep ? "bot-link sleeping" : "bot-link"}
        aria-label="Ir a la demo de CINEBOT"
        href="#cinebot"
      >
        <img src={asset("/images/bot.webp")} alt="" />
      </a>
    </section>
  );
}
