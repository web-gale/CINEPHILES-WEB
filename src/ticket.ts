import { asset } from "./asset";
import QRCode from "qrcode";
export type Booking = {
  name: string;
  genre: string;
  seat: string;
  color: string;
};
export async function printTicket(data: Booking, url: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 2100;
  canvas.height = 900;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(1.5, 1.5);
  const paper = ctx.createLinearGradient(0, 0, 1400, 600);
  paper.addColorStop(0, data.color);
  paper.addColorStop(0.72, "#100f12");
  paper.addColorStop(1, data.color);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1400, 600);
  ctx.fillStyle = "rgba(245,217,154,.085)";
  for (let i = 0; i < 78000; i++)
    ctx.fillRect(Math.random() * 1400, Math.random() * 600, 1, 1);
  const gold = ctx.createLinearGradient(0, 0, 1400, 300);
  ["#b99049", "#ffedb6", "#d4af67", "#fff0bb", "#bf914b"].forEach((v, i) =>
    gold.addColorStop(i * 0.25, v),
  );
  ctx.strokeStyle = gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(32, 32, 1336, 536);
  ctx.lineWidth = 1;
  ctx.strokeRect(41, 41, 1318, 518);
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.moveTo(990, 0);
  ctx.lineTo(990, 600);
  ctx.stroke();
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "#000";
  for (const x of [0, 1400, 990])
    for (let y = 0; y <= 600; y += x === 990 ? 600 : 30) {
      ctx.beginPath();
      ctx.arc(x, y, x === 990 ? 31 : 8, 0, 2 * Math.PI);
      ctx.fill();
    }
  ctx.globalCompositeOperation = "source-over";
  await Promise.all([
    document.fonts.load("700 60px Cinzel"),
    document.fonts.load("600 28px Manrope"),
    document.fonts.load("500 80px Playfair"),
  ]);
  const text = (
    str: string,
    font: string,
    x: number,
    y: number,
    width: number,
    white = false,
  ) => {
    ctx.fillStyle = white ? "#f5f1e8" : gold;
    ctx.font = font;
    ctx.fillText(str, x, y, width);
  };
  text("CINEPHILES ORIGINALS", "700 38px Cinzel", 90, 122, 820);
  text("ENTRADA DE COLECCIÓN", "600 22px Manrope", 90, 184, 820);
  text(data.name, "500 86px Playfair", 86, 320, 830, true);
  text(data.genre.toUpperCase(), "600 34px Manrope", 90, 416, 820);
  text(
    "Recuerdo simbólico · Sin validez como acreditación",
    "600 23px Manrope",
    90,
    510,
    850,
    true,
  );
  ctx.textAlign = "center";
  text("BUTACA", "600 25px Manrope", 1176, 125, 287);
  text(data.seat, "700 82px Cinzel", 1176, 230, 290, true);
  if (url) {
    const qr = await QRCode.toCanvas(url, {
      margin: 4,
      width: 396,
      errorCorrectionLevel: "M",
    });
    ctx.drawImage(qr, 1044, 268, 264, 264);
  } else {
    const logo = new Image();
    logo.src = asset("/cabra.svg");
    await logo.decode();
    ctx.drawImage(logo, 1076, 286, 200, 200);
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(Error("PNG"))),
      "image/png",
    ),
  );
}
