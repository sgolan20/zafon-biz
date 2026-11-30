/**
 * Builds the meko.biz logo set from the chosen Kolbo / GPT Image 2.6 artwork
 * (brand/meko-logo-options/1-pin-storefront.png, transparent background).
 *
 *   node scripts/brand/build-logo.mjs
 *
 * Outputs to public/brand/meko/:
 *   logo-light.png   full logo, tight crop, for light backgrounds (green + gold)
 *   logo-dark.png    full logo for dark backgrounds (green parts → white, gold kept)
 *   mark-light.png   pin-with-shop icon only, for light backgrounds
 *   mark-dark.png    pin-with-shop icon only, for dark backgrounds
 *   app-icon-512.png / app-icon-192.png / apple-touch-icon.png
 *                    white pin on a forest-green rounded tile
 *   favicon-32.png   green pin, transparent
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "brand/meko-logo-options/1-pin-storefront.png";
const OUT = "public/brand/meko";
const GREEN = { r: 0x1f, g: 0x4a, b: 0x37 };
const PAD = 8; // transparent breathing room around crops (px)

await mkdir(OUT, { recursive: true });

const { data, info } = await sharp(SRC).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

/** Bounding box of visible pixels inside [x0, x1). */
function bbox(x0 = 0, x1 = W) {
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (let y = 0; y < H; y++)
    for (let x = x0; x < x1; x++)
      if (data[(y * W + x) * 4 + 3] > 12) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
  return { left: minX, top: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/** Widest fully transparent column run = gap between the pin and the wordmark. */
function iconSplit() {
  const all = bbox();
  let best = [0, 0], start = -1;
  for (let x = all.left; x < all.left + all.width; x++) {
    let empty = true;
    for (let y = 0; y < H && empty; y++) if (data[(y * W + x) * 4 + 3] > 12) empty = false;
    if (empty && start < 0) start = x;
    if (!empty && start >= 0) {
      if (x - start > best[1] - best[0]) best = [start, x];
      start = -1;
    }
  }
  return best[0] + Math.floor((best[1] - best[0]) / 2);
}

/** Green-ish pixels (the pin and "meko") become white; gold stays. */
function darkVariant() {
  const out = Buffer.from(data);
  for (let i = 0; i < out.length; i += 4) {
    const [r, g, b] = [out[i], out[i + 1], out[i + 2]];
    const isGold = r > 150 && g > 100 && b < 120;
    if (!isGold) {
      out[i] = 255;
      out[i + 1] = 255;
      out[i + 2] = 255;
    }
  }
  return sharp(out, { raw: { width: W, height: H, channels: 4 } });
}

const light = () => sharp(data, { raw: { width: W, height: H, channels: 4 } });
const padded = (img, box) =>
  img
    .extract(box)
    .extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 });

const full = bbox();
const split = iconSplit();
const mark = bbox(0, split);

await padded(light(), full).toFile(`${OUT}/logo-light.png`);
await padded(await toSharp(darkVariant()), full).toFile(`${OUT}/logo-dark.png`);
await padded(light(), mark).toFile(`${OUT}/mark-light.png`);
await padded(await toSharp(darkVariant()), mark).toFile(`${OUT}/mark-dark.png`);

// Square icons: center the mark on a square canvas.
async function squareMark(variant, size, inset, background) {
  const inner = Math.round(size * (1 - inset * 2));
  const markPng = await variant.extract(mark).png().toBuffer();
  const resized = await sharp(markPng)
    .resize({ width: inner, height: inner, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();
  const base = background
    ? sharp({ create: { width: size, height: size, channels: 4, background } })
    : sharp({ create: { width: size, height: size, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } });
  return base.composite([{ input: resized, gravity: "center" }]).png({ compressionLevel: 9 });
}

/** Rounded-corner mask for app tiles. */
async function rounded(img, size) {
  const r = Math.round(size * 0.22);
  const mask = Buffer.from(
    `<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" ry="${r}"/></svg>`,
  );
  return sharp(await img.toBuffer()).composite([{ input: mask, blend: "dest-in" }]).png({ compressionLevel: 9 });
}

const tile = { ...GREEN, alpha: 1 };
for (const [name, size] of [["app-icon-512", 512], ["app-icon-192", 192]]) {
  await (await rounded(await squareMark(await toSharp(darkVariant()), size, 0.18, tile), size)).toFile(`${OUT}/${name}.png`);
}
// iOS rounds the corners itself: a full square tile.
await (await squareMark(await toSharp(darkVariant()), 180, 0.18, tile)).toFile(`${OUT}/apple-touch-icon.png`);
await (await squareMark(light(), 32, 0.02)).toFile(`${OUT}/favicon-32.png`);

async function toSharp(s) {
  // Re-wrap so each call gets a fresh pipeline (sharp instances are single-use).
  const { data: d, info: i } = await s.raw().toBuffer({ resolveWithObject: true });
  return sharp(d, { raw: { width: i.width, height: i.height, channels: 4 } });
}

console.log("full", full, "mark", mark, "→", OUT);
