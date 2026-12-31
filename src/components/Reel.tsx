import { useEffect, useRef } from "react";
import { Film } from "lucide-react";
import { useQuality } from "../motion";

export function Reel() {
  const mode = useQuality();
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    if (mode !== "ultra" || innerWidth < 760) return;
    let stop: (() => void) | undefined;
    let disposed = false;
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      obs.disconnect();
      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        failIfMajorPerformanceCaveat: true,
      });
      if (!gl) return;
      import("./reelScene")
        .then(({ reel }) => {
          if (!disposed) stop = reel(el, canvas, gl);
        })
        .catch(() => canvas.remove());
    });
    obs.observe(el);
    return () => {
      disposed = true;
      obs.disconnect();
      stop?.();
    };
  }, [mode]);
  return (
    <div className="reel" aria-hidden ref={host}>
      <Film />
    </div>
  );
}
