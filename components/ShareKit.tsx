"use client";

/**
 * "ערכת שיתוף": everything a business owner needs to tell their customers
 * they're on meko.biz — a QR code to their page, a printable sticker, a story
 * image and a ready WhatsApp message. All drawn in the browser (canvas), so
 * nothing is stored and it always matches the current page.
 */

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, MessageCircle, QrCode, Smartphone, Sticker } from "lucide-react";

type Biz = { name: string; town: string; category: string; coverUrl?: string; logoUrl?: string };

const INK = "#10231A";
const GREEN = "#1F4A37";
const GOLD = "#E9A93B";
const PAPER = "#F7F4EE";

function fontFamily() {
  return getComputedStyle(document.body).fontFamily || "sans-serif";
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function qrCanvas(url: string, size: number) {
  const c = document.createElement("canvas");
  await QRCode.toCanvas(c, url, {
    width: size,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: INK, light: "#ffffff" },
  });
  return c;
}

/** Draws an image to cover the box (like object-fit: cover). */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s;
  const sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, x, y, w, h);
}

function drawContain(ctx: CanvasRenderingContext2D, img: HTMLImageElement, cx: number, cy: number, maxW: number, maxH: number) {
  const s = Math.min(maxW / img.width, maxH / img.height);
  const w = img.width * s;
  const h = img.height * s;
  ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
}

/** Wraps RTL text into lines that fit `maxWidth`. */
function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Printable sticker, 1200×1600: "מצאו אותנו ב-meko.biz" + QR. */
async function drawSticker(biz: Biz, url: string): Promise<HTMLCanvasElement> {
  const W = 1200;
  const H = 1600;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const font = fontFamily();
  ctx.direction = "rtl";
  ctx.textAlign = "center";

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  // Gold awning scallops along the top, like the logo.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? "#c98f2c" : GOLD;
    const x = i * (W / 12);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + W / 12, 0);
    ctx.lineTo(x + W / 12, 70);
    ctx.ellipse(x + W / 24, 70, W / 24, 34, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }

  const logo = await loadImage("/brand/meko/logo-light.png");
  if (logo) drawContain(ctx, logo, W / 2, 240, 640, 190);

  ctx.fillStyle = INK;
  ctx.font = `800 64px ${font}`;
  ctx.fillText("מצאו אותנו ב-meko.biz", W / 2, 430);

  ctx.fillStyle = GREEN;
  ctx.font = `900 78px ${font}`;
  wrap(ctx, biz.name, W - 160)
    .slice(0, 2)
    .forEach((l, i) => ctx.fillText(l, W / 2, 545 + i * 88));

  const qrSize = 620;
  const qy = 700;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, (W - qrSize) / 2 - 30, qy - 30, qrSize + 60, qrSize + 60, 40);
  ctx.fill();
  ctx.drawImage(await qrCanvas(url, qrSize), (W - qrSize) / 2, qy, qrSize, qrSize);

  ctx.fillStyle = INK;
  ctx.font = `700 50px ${font}`;
  ctx.fillText("סרקו ושמרו אותנו בטלפון", W / 2, 1440);
  ctx.fillStyle = "#6b7a71";
  ctx.font = `500 38px ${font}`;
  ctx.fillText("meko.biz · העסקים של הצפון", W / 2, 1515);
  return c;
}

/** Instagram/WhatsApp story, 1080×1920, over the business's main photo. */
async function drawStory(biz: Biz, url: string): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1920;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  const font = fontFamily();
  ctx.direction = "rtl";
  ctx.textAlign = "center";

  ctx.fillStyle = GREEN;
  ctx.fillRect(0, 0, W, H);
  const cover = biz.coverUrl ? await loadImage(biz.coverUrl) : null;
  if (cover) drawCover(ctx, cover, 0, 0, W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "rgba(14,32,24,0.35)");
  g.addColorStop(0.45, "rgba(14,32,24,0.55)");
  g.addColorStop(1, "rgba(14,32,24,0.95)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const brand = await loadImage("/brand/meko/logo-dark.png");
  if (brand) drawContain(ctx, brand, W / 2, 200, 460, 135);

  // Business logo in a white tile
  const logo = biz.logoUrl ? await loadImage(biz.logoUrl) : null;
  let y = 820;
  if (logo) {
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, W / 2 - 130, y - 130, 260, 260, 48);
    ctx.fill();
    drawContain(ctx, logo, W / 2, y, 210, 210);
    y += 230;
  }

  ctx.fillStyle = GOLD;
  ctx.font = `800 46px ${font}`;
  ctx.fillText("עסק מהצפון", W / 2, y);
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 96px ${font}`;
  const nameLines = wrap(ctx, biz.name, W - 140).slice(0, 2);
  nameLines.forEach((l, i) => ctx.fillText(l, W / 2, y + 115 + i * 104));
  y += 115 + nameLines.length * 104;
  ctx.fillStyle = "#e3ddd0";
  ctx.font = `500 44px ${font}`;
  ctx.fillText(`${biz.category} · ${biz.town}`, W / 2, y);

  const qrSize = 300;
  const qy = H - 520;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, (W - qrSize) / 2 - 20, qy - 20, qrSize + 40, qrSize + 40, 28);
  ctx.fill();
  ctx.drawImage(await qrCanvas(url, qrSize), (W - qrSize) / 2, qy, qrSize, qrSize);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 52px ${font}`;
  ctx.fillText("מצאו אותנו ב-meko.biz", W / 2, H - 120);
  return c;
}

function download(canvas: HTMLCanvasElement, filename: string, mime = "image/png") {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }, mime, 0.9);
}

export function ShareKit({ business, pageUrl }: { business: Biz; pageUrl: string }) {
  const [qr, setQr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const qrUrl = `${pageUrl}?ref=qr`;
  const message = `${business.name} נמצאים עכשיו ב-meko.biz, הבית של העסקים בצפון 🌿\nכל הפרטים, התמונות והמבצעים שלנו כאן:\n${pageUrl}`;
  const fileBase = `meko-${business.name.replace(/[^\p{L}\p{N}]+/gu, "-")}`;

  useEffect(() => {
    QRCode.toDataURL(qrUrl, { width: 360, margin: 1, color: { dark: INK, light: "#ffffff" } })
      .then(setQr)
      .catch(() => setQr(null));
  }, [qrUrl]);

  async function make(kind: "qr" | "sticker" | "story") {
    setBusy(kind);
    try {
      if (kind === "qr") download(await qrCanvas(qrUrl, 1000), `${fileBase}-qr.png`);
      if (kind === "sticker") download(await drawSticker(business, qrUrl), `${fileBase}-sticker.png`);
      if (kind === "story") download(await drawStory(business, pageUrl), `${fileBase}-story.jpg`, "image/jpeg");
    } finally {
      setBusy(null);
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked — the WhatsApp button still works */
    }
  }

  const btn =
    "inline-flex items-center justify-center gap-2 min-h-11 rounded-xl px-4 text-sm font-bold transition disabled:opacity-60";

  return (
    <div className="grid gap-4 rounded-2xl border border-[#eae3d5] bg-white p-4 sm:p-5 sm:grid-cols-[auto_1fr]">
      <div className="flex flex-col items-center gap-2">
        <div className="flex h-40 w-40 items-center justify-center rounded-2xl border bg-white p-2">
          {qr ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt="קוד QR לדף העסק" className="h-full w-full" />
          ) : (
            <QrCode className="h-10 w-10 text-muted-foreground" />
          )}
        </div>
        <span className="text-xs text-muted-foreground">סורקים ומגיעים לדף שלכם</span>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm leading-relaxed text-muted-foreground">
          ספרו ללקוחות שאתם ב-meko: הדביקו את המדבקה בחלון או ליד הקופה, העלו את התמונה לסטורי,
          ושלחו את ההודעה בקבוצות. כל לקוח שמגיע מכם רואה את כל העסקים של הצפון, וגם אתכם.
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <button type="button" onClick={() => make("sticker")} disabled={!!busy} className={`${btn} bg-primary text-primary-foreground`}>
            <Sticker className="h-4 w-4" />
            {busy === "sticker" ? "מכין..." : "מדבקה להדפסה"}
          </button>
          <button type="button" onClick={() => make("story")} disabled={!!busy} className={`${btn} bg-primary text-primary-foreground`}>
            <Smartphone className="h-4 w-4" />
            {busy === "story" ? "מכין..." : "תמונה לסטורי"}
          </button>
          <button type="button" onClick={() => make("qr")} disabled={!!busy} className={`${btn} border border-input`}>
            <Download className="h-4 w-4" />
            {busy === "qr" ? "מכין..." : "קוד QR בלבד"}
          </button>
        </div>
        <div className="rounded-xl bg-[#faf8f3] p-3 text-sm leading-relaxed whitespace-pre-line text-[#3e4a43]">{message}</div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(message)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${btn} bg-[#eef7f1] text-[#17603a] border border-[#cfe6d6]`}
          >
            <MessageCircle className="h-4 w-4" />
            שליחה בוואטסאפ
          </a>
          <button type="button" onClick={copy} className={`${btn} border border-input`}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? "הועתק" : "העתקת ההודעה"}
          </button>
        </div>
      </div>
    </div>
  );
}
