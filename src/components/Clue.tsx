import { useState } from "react";
import { Film } from "lucide-react";
import { hasStamp, stamp, panel } from "../cinema";
export const frames = ["Vestíbulo", "Cartelera", "Proyector"];
export function Clue({ index }: { index: number }) {
  const [found, take] = useState(() => hasStamp(frames[index]));
  return (
    <button
      type="button"
      className="frame"
      aria-pressed={found}
      onClick={() => {
        if (found) {
          panel("passport");
          return;
        }
        stamp(frames[index]);
        take(true);
      }}
    >
      <Film size={18} />
      {found
        ? "Fotograma " + (index + 1) + " guardado · Pasaporte"
        : "Fotograma 0" + (index + 1)}
    </button>
  );
}
