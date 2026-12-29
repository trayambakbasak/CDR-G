// Finds the face in a photo, so a new person's picture is cropped round it. Runs anywhere, with no service and no download.
// The method and the trained data (src/face.bin) are "pico" by Nenad Markus, MIT licence: https://github.com/nenadmarkus/pico
import { readFileSync } from "node:fs"; import sharp from "sharp";
type Look = (r: number, c: number, s: number, px: Uint8Array, w: number) => number;
const learn = (b: Buffer): Look => {
  const depth = b.readInt32LE(8), trees = b.readInt32LE(12), leaves = 2 ** depth, codes = new Int8Array(trees * 4 * leaves), says = new Float32Array(trees * leaves), stop = new Float32Array(trees); let p = 16;
  for (let t = 0; t < trees; t++) { for (let i = 4; i < 4 * leaves; i++) codes[t * 4 * leaves + i] = b.readInt8(p++); for (let i = 0; i < leaves; i++, p += 4) says[t * leaves + i] = b.readFloatLE(p); stop[t] = b.readFloatLE(p); p += 4; }
  return (r, c, s, px, w) => { r *= 256; c *= 256; let sum = 0; for (let t = 0; t < trees; t++) { const at = t * 4 * leaves; let i = 1; for (let d = 0; d < depth; d++) { const k = at + 4 * i; i = 2 * i + (px[((r + codes[k] * s) >> 8) * w + ((c + codes[k + 1] * s) >> 8)] <= px[((r + codes[k + 2] * s) >> 8) * w + ((c + codes[k + 3] * s) >> 8)] ? 1 : 0); } sum += says[t * leaves + i - leaves]; if (sum <= stop[t]) return -1; } return sum - stop[trees - 1]; }; };
let look: Look | undefined;
/** The clearest face: its middle and its height, as parts of the photo's width and height. Null when there is none. */
export const face = async (photo: Buffer): Promise<{ x: number; y: number; h: number } | null> => {
  look ??= learn(readFileSync(new URL("face.bin", import.meta.url).pathname));
  const { data, info } = await sharp(photo).resize(480, 480, { fit: "inside" }).flatten({ background: "#fff" }).grayscale().toColourspace("b-w").raw().toBuffer({ resolveWithObject: true }), { width: w, height: h } = info, px = new Uint8Array(data), hits: number[][] = [];
  for (let s = Math.min(w, h) * .1; s <= Math.min(w, h); s *= 1.1) { const step = Math.max(1, Math.floor(s * .08)), edge = Math.floor(s / 2 + 1); for (let r = edge; r <= h - edge; r += step) for (let c = edge; c <= w - edge; c += step) { const q = look(r, c, s, px, w); if (q > 0) hits.push([r, c, s, q]); } }
  // hits on the same face are added up, and the face with the most behind it wins
  let best = [0, 0, 0, 0]; const over = (a: number[], b: number[]) => { const y = Math.max(0, Math.min(a[0] + a[2] / 2, b[0] + b[2] / 2) - Math.max(a[0] - a[2] / 2, b[0] - b[2] / 2)), x = Math.max(0, Math.min(a[1] + a[2] / 2, b[1] + b[2] / 2) - Math.max(a[1] - a[2] / 2, b[1] - b[2] / 2)); return x * y / (a[2] ** 2 + b[2] ** 2 - x * y); };
  for (const a of hits) { const same = hits.filter(b => over(a, b) > .3), q = same.reduce((n, b) => n + b[3], 0); if (q > best[3]) best = [0, 1, 2].map(i => same.reduce((n, b) => n + b[i], 0) / same.length).concat(q); }
  return best[3] > 40 ? { x: best[1] / w, y: best[0] / h, h: best[2] / h } : null; };
