import { createPortal } from "react-dom";
import { useState, useRef } from "react";
import { Share2, X } from "lucide-react";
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
export function Share({ compact = false }: { compact?: boolean }) {
  const [message, set] = useState(""),
    [qr, image] = useState("");
  const modal = useRef<HTMLDialogElement>(null);
  const page =
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ||
    location.origin + import.meta.env.BASE_URL;
  const url = c.communityUrl || page;
  async function open() {
    set("");
    modal.current?.showModal();
    if (qr) return;
    try {
      const { default: QR } = await import("qrcode");
      const code = await QR.toCanvas(url, {
        margin: 4,
        width: 720,
        errorCorrectionLevel: "H",
        color: { dark: "#150f0a", light: "#fff6df" },
      });
      const canvas = document.createElement("canvas");
      canvas.width = 800;
      canvas.height = 920;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#140e0e";
      ctx.fillRect(0, 0, 800, 920);
      ctx.drawImage(code, 40, 40);
      ctx.fillStyle = "#ffe3a3";
      ctx.textAlign = "center";
      ctx.font = "600 63px Cinzel";
      ctx.fillText("CINEPHILES", 400, 866);
      image(canvas.toDataURL());
    } catch {
      set("No se pudo dibujar el QR. Usa el enlace de abajo.");
    }
  }
  async function share(link: string, copy = false) {
    try {
      if (!copy && navigator.share)
        await navigator.share({ title: "CINEPHILES", url: link });
      else {
        await navigator.clipboard.writeText(link);
        set("Enlace copiado");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError")
        set("Copia este enlace " + link);
    }
  }
  return (
    <div className={compact ? "sharequick" : "share"}>
      <button className={compact ? "" : "btn"} onClick={open}>
        <Share2 size={compact ? 16 : 22} />{" "}
        {compact ? "Compartir" : "Compartir comunidad"}
      </button>
      {createPortal(
        <dialog className="qr" aria-label="Compartir CINEPHILES" ref={modal}>
          <button
            className="icon close"
            aria-label="Cerrar"
            onClick={() => modal.current?.close()}
          >
            <X />
          </button>
          <h3>Compartir</h3>
          <p>
            Escanea para abrir{" "}
            {c.communityUrl ? "la comunidad en WhatsApp" : "CINEPHILES"}.
          </p>
          {qr && (
            <>
              <img alt="QR de CINEPHILES" src={qr} />
              <a download="Cinephiles-QR.png" href={qr}>
                Descargar QR
              </a>
            </>
          )}
          <a target="_blank" rel="noreferrer" href={url}>
            Abrir enlace
          </a>
          <button onClick={() => share(url, true)}>Copiar enlace</button>
          <button onClick={() => share(url)}>Compartir comunidad</button>
          <button onClick={() => share(page)}>Compartir página</button>
          <div role="status">{message}</div>
        </dialog>,
        document.body,
      )}
    </div>
  );
}
