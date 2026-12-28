import { useState } from "react";
import { Share2 } from "lucide-react";
import { community as c } from "../config/community";

function Whatsapp() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <path
        d="M3.35 17.25a10 10 0 1 1 3.52 3.4L2 22z"
        stroke="currentColor"
        fill="none"
        strokeWidth="1.8"
      />
      <path
        d="M7.3 6.6C4.2 9.4 10 17.9 15.6 17.3c1.3-.15 2.35-1.49 2.16-2.7l-3.14-1.54c-.54-.16-1.15 1.65-1.83 1.35-1.1-.49-2.8-1.95-3.3-3.14-.23-.56 1.25-1.26 1.04-1.95l-1.2-2.83c-.27-.5-1.49-.41-2.03.11"
        fill="currentColor"
      />
    </svg>
  );
}
export function Join({
  url = c.communityUrl,
  label = "Unirme a la comunidad",
  gold = false,
}) {
  const content = (
    <>
      <Whatsapp />
      <span>
        {label}
        {!url && <small>Próximamente</small>}
      </span>
    </>
  );
  const style = "btn join " + (gold ? "gold" : "");
  return url ? (
    <a className={style} href={url} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <button disabled className={style}>
      {content}
    </button>
  );
}
export function Share() {
  const [message, set] = useState("");
  async function share() {
    const url = c.communityUrl || location.origin + import.meta.env.BASE_URL;
    try {
      if (navigator.share) await navigator.share({ title: "CINEPHILES", url });
      else {
        await navigator.clipboard.writeText(url);
        set("Enlace copiado");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        set("Copia este enlace: " + url);
    }
  }
  return (
    <div className="share">
      <button className="btn" onClick={share}>
        <Share2 /> Compartir comunidad
      </button>
      <div role="status">{message}</div>
    </div>
  );
}
