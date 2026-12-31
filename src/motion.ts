import { useSyncExternalStore } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { readLocal } from "./audio";
gsap.registerPlugin(ScrollTrigger);
export const motionAllowed = () => quality() !== "light";
export function lightMode() {
  return quality() !== "ultra";
}
export function quality() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "light";
  const override = readLocal("quality");
  if (override === "light" || override === "balanced" || override === "ultra")
    return override;
  const n = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData: boolean };
  };
  if (n.connection?.saveData) return "light";
  return (n.hardwareConcurrency || 8) <= 4 || (n.deviceMemory || 8) <= 4
    ? "balanced"
    : "ultra";
}
function onQualityChange(update: () => void) {
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", update);
  window.addEventListener("quality", update);
  return () => {
    media.removeEventListener("change", update);
    window.removeEventListener("quality", update);
  };
}
export function useQuality() {
  return useSyncExternalStore(onQualityChange, quality);
}
export function setupMotion() {
  document.documentElement.classList.toggle("lite", lightMode());
  const pause = () =>
    document.documentElement.classList.toggle("paused", document.hidden);
  document.addEventListener("visibilitychange", pause);
  const resize = new ResizeObserver(() => ScrollTrigger.refresh(true));
  resize.observe(document.querySelector("main")!);

  const observer = new IntersectionObserver((entries) =>
    entries.forEach((e) =>
      e.target.classList.toggle("visible", e.isIntersecting),
    ),
  );
  document
    .querySelectorAll("section,footer")
    .forEach((e) => observer.observe(e));
  // Las reglas desplegables cambian la posición de las secciones siguientes.
  const refresh = () => ScrollTrigger.refresh(true);
  document.addEventListener("toggle", refresh, true);
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    if (!motionAllowed()) return;
    const hero = {
      trigger: ".theater",
      start: "top top",
      end: "bottom top",
      scrub: true,
    };
    if (!lightMode()) {
      gsap.fromTo(
        ".chairs",
        { yPercent: 0 },
        { yPercent: 5, scrollTrigger: hero, ease: "none" },
      );
      gsap.fromTo(
        ".aisle",
        { scale: 1 },
        { scale: 1.1, scrollTrigger: hero, ease: "none" },
      );
    }
    gsap.fromTo(
      ".hall",
      { scale: 1, yPercent: 0 },
      {
        scale: 1.12,
        yPercent: 6,
        ease: "none",
        scrollTrigger: hero,
      },
    );
    gsap.fromTo(
      ".hero",
      { opacity: 1, yPercent: 0, scale: 1 },
      {
        yPercent: -12,
        opacity: 0,
        scrollTrigger: { ...hero, end: "bottom 35%" },
      },
    );
    document.querySelectorAll(".reveal").forEach((el) =>
      gsap.from(el, {
        clipPath: "inset(0 0 100% 0)",
        y: 20,
        duration: 0.85,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 96%", once: true },
      }),
    );
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) =>
      gsap.from(el, {
        innerText: 0,
        snap: { innerText: 1 },
        duration: 1.4,
        scrollTrigger: { trigger: el, once: true },
      }),
    );
    document.querySelectorAll(".podium").forEach((el) =>
      gsap.from(el.children, {
        scaleX: el.matches(".vote") ? 0 : 1,
        y: el.matches(".podium") ? 36 : 0,
        opacity: 0,
        transformOrigin: "left",
        stagger: 0.1,
        duration: 0.85,
        scrollTrigger: { trigger: el, start: "top 95%", once: true },
      }),
    );
  });
  mm.add(
    "(hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)",
    () => {
      if (!motionAllowed()) return;
      const ctrl = new AbortController();
      const stage = document.querySelector<HTMLElement>(".theater")!;
      if (!lightMode())
        stage.addEventListener(
          "pointermove",
          (e) => {
            const rect = stage.getBoundingClientRect();
            stage.style.setProperty(
              "--px",
              String(e.clientX / rect.width - 0.5),
            );
            stage.style.setProperty(
              "--py",
              String((e.clientY - rect.top) / rect.height - 0.5),
            );
          },
          { signal: ctrl.signal },
        );

      document
        .querySelectorAll<HTMLElement>(".btn:not(:disabled),.room,.stub")
        .forEach((el) => {
          const reset = () =>
            gsap.to(el, {
              x: 0,
              y: 0,
              rotateX: 0,
              rotateY: 0,
              duration: 0.35,
              overwrite: true,
            });
          el.addEventListener(
            "pointermove",
            (e) => {
              const r = el.getBoundingClientRect(),
                x = e.clientX - r.left,
                y = e.clientY - r.top;
              el.style.setProperty("--x", x + "px");
              el.style.setProperty("--y", y + "px");
              const dx = x / r.width - 0.5,
                dy = y / r.height - 0.5;
              if (!el.matches(".room:has(details[open])"))
                gsap.to(el, {
                  ...(el.matches(".room")
                    ? {
                        rotateX: -dy * 4,
                        rotateY: dx * 6,
                        transformPerspective: 1200,
                      }
                    : el.matches(".stub")
                      ? {
                          rotateX: -dy * 16,
                          rotateY: dx * 16,
                          transformPerspective: 800,
                        }
                      : { x: dx * 9, y: dy * 9 }),
                  overwrite: true,
                  duration: 0.25,
                });
            },
            { signal: ctrl.signal },
          );
          el.addEventListener("pointerleave", reset, { signal: ctrl.signal });
        });
      return () => ctrl.abort();
    },
  );
  return () => {
    resize.disconnect();
    document.removeEventListener("visibilitychange", pause);
    mm.revert();
    observer.disconnect();
    document.removeEventListener("toggle", refresh, true);
  };
}
