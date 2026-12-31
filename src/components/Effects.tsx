import { useEffect } from "react";
import { Minimize } from "lucide-react";
import { motionAllowed, useQuality } from "../motion";
export function Effects() {
  const mode = useQuality();
  useEffect(() => {
    function exit(e: KeyboardEvent) {
      if (e.key === "Escape" && !document.querySelector("dialog[open]"))
        document.documentElement.classList.remove("immersive");
    }
    document.addEventListener("keydown", exit);
    return () => {
      document.removeEventListener("keydown", exit);
    };
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.quality = mode;
    let frame = 0;
    const track = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          root.style.setProperty(
            "--read",
            String(
              Math.min(
                1,
                Math.max(
                  0,
                  scrollY / Math.max(1, root.scrollHeight - innerHeight),
                ),
              ),
            ),
          );
          frame = 0;
        });
    };
    const resize = new ResizeObserver(track);
    resize.observe(document.body);
    track();
    window.addEventListener("scroll", track, { passive: true });
    let tilted: HTMLElement | null = null;
    function reset() {
      if (!tilted) return;
      tilted.style.removeProperty("--ax");
      tilted.style.removeProperty("--ay");
      tilted.style.removeProperty("--shine");
      tilted = null;
    }
    function pointer(e: PointerEvent) {
      if (mode === "ultra" && e.pointerType === "mouse") {
        root.style.setProperty("--lx", e.clientX + "px");
        root.style.setProperty("--ly", e.clientY + "px");
      }
      const el = (e.target as Element).closest<HTMLElement>(
        ".tilt,.rail img,.holo",
      );
      if (el !== tilted) reset();
      if (!el) return;
      tilted = el;
      const r = el.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width,
        y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ax", (0.5 - y) * 16 + "deg");
      el.style.setProperty("--ay", (x - 0.5) * 20 + "deg");
      el.style.setProperty("--shine", x * 100 + "%");
    }
    const visit = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          visit.unobserve(entry.target);
          if (window.scrollY > 20) entry.target.classList.add("exposed");
        }),
      { threshold: 0.02 },
    );
    if (motionAllowed()) {
      document
        .querySelectorAll("main>section:not(.theater)")
        .forEach((v) => visit.observe(v));
      document.addEventListener("pointermove", pointer, { passive: true });
      document.addEventListener("pointerdown", pointer, { passive: true });
      document.addEventListener("pointerup", reset);
      document.addEventListener("pointerleave", reset);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visit.disconnect();
      reset();
      window.removeEventListener("scroll", track);
      document.removeEventListener("pointermove", pointer);
      document.removeEventListener("pointerdown", pointer);
      document.removeEventListener("pointerup", reset);
      document.removeEventListener("pointerleave", reset);
    };
  }, [mode]);
  return (
    <>
      <div aria-hidden className="strip-progress" />
      <div className="spotlight" aria-hidden />
      <button
        className="exit-full icon"
        aria-label="Salir del modo inmersivo"
        onClick={() => document.documentElement.classList.remove("immersive")}
      >
        <Minimize />
      </button>
    </>
  );
}
export function Auditorium() {
  return (
    <div className="pov">
      <div className="auditorium">
        <div className="movie-screen">
          <span>CINEPHILES</span>
        </div>
        {Array.from({ length: 7 }, (_, i) => (
          <div
            className="seat-row"
            key={i}
            style={{ transform: "translateZ(" + -i * 26 + "vmin)" }}
          >
            {Array.from({ length: 10 }, (_, j) => (
              <i key={j} />
            ))}
          </div>
        ))}
        <div className="doorway">
          <div />
          <div />
        </div>
      </div>
    </div>
  );
}
