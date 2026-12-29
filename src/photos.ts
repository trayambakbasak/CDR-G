// The photos/ folder: anything a phone or a camera makes can be dropped there. A photo is found by its name, however it is written, and comes out upright, at web size,
// with camera and location data removed. Nothing in the picture is altered.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"; import sharp from "sharp"; import { face } from "./face.ts"; import { apart, nearest } from "./plain.ts"; import { press } from "./press.ts"; import { slug } from "./words.ts";
const root = new URL("../", import.meta.url).pathname, dir = (process.env.SITE_EDITS ?? root).replace(/\/?$/, "/") + "photos/", cache = root + ".cache/"; mkdirSync(cache, { recursive: true });
export { slug };
const kind = /\.(jpe?g|png|webp|heic|heif|gif|avif|tiff?)$/i, stem = (f: string) => slug(f.replace(kind, ""));
export const photos = existsSync(dir) ? readdirSync(dir).filter(f => kind.test(f)).sort() : [];
/** The file a name means: "IMG 2041.JPG", "img-2041" and "img_2041.jpg" are the same photo. */
export const findPhoto = (name: string) => { const n = name.replace(/^.*\//, "").trim(); return photos.find(f => f === n) ?? photos.find(f => f.toLowerCase() === n.toLowerCase()) ?? photos.find(f => stem(f) === stem(n)); };
export const likePhoto = (name: string) => { const n = stem(name.replace(/^.*\//, "")), s = nearest(n, photos.map(stem)); return s && apart(n, s) <= n.length / 4 ? photos.find(f => stem(f) === s)! : ""; };
export const photoKey = (file: string) => stem(file);
/** Some tools that make or change pictures with AI say so inside the file. The site shows only real photographs. */
export const madeByAI = (b: Buffer) => /trainedAlgorithmicMedia|gpt-image|OpenAI|Made with Google AI/i.test(b.toString("latin1"));
/** The place where a phone took the photo is written inside many files. */
export const hasPlace = (b: Buffer) => { try { const at = b.indexOf("Exif\0\0"); if (at < 0) return false; const t = b.subarray(at + 6), le = t.toString("latin1", 0, 2) === "II", u16 = (o: number) => le ? t.readUInt16LE(o) : t.readUInt16BE(o), u32 = (o: number) => le ? t.readUInt32LE(o) : t.readUInt32BE(o), d = u32(4); for (let i = 0; i < u16(d); i++) if (u16(d + 2 + i * 12) === 0x8825) return true; } catch {} return false; };
const isHeic = (b: Buffer) => /^ftyp(hei[cxms]|hev[cx]|mif1|msf1)/.test(b.toString("latin1", 4, 12));
/** Any photo as an upright picture. */
export const open = async (b: Buffer) => { if (!isHeic(b)) return sharp(b).rotate(); const decode = (await import("heic-decode")).default, { width, height, data } = await decode({ buffer: b }); return sharp(Buffer.from(data), { raw: { width, height, channels: 4 } }).removeAlpha(); };

const made = async (name: string, from: string, make: (b: Buffer) => Promise<Buffer>) => { const b = readFileSync(from), to = `${cache}p-${name.replace("/", "_")}-${Bun.hash(b).toString(36)}.webp`; if (!existsSync(to)) writeFileSync(to, await make(b)); used.add(to.slice(cache.length)); return to; };
/** What this build took from the store, so the store can be kept small. */
export const used = new Set<string>();
/** The web copy of a photo, at most 2000 px. A WebP that is small enough is used as it is. */
export const web = async (file: string) => { const from = dir + file; if (/\.webp$/i.test(file)) { const m = await sharp(from).metadata(); if (Math.max(m.width!, m.height!) <= 2000 && !m.exif) return from; } return made("life/" + photoKey(file), from, async b => (await open(b)).resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toBuffer()); };
/** A figure from a paper or a chart: on white, large enough for its small print. */
export const figure = (file: string) => made("fig/" + photoKey(file), dir + file, async b => (await open(b)).resize(2200, 2200, { fit: "inside", withoutEnlargement: true }).flatten({ background: "#fff" }).webp({ quality: 92, effort: 5 }).toBuffer());
/** A drawing with its paper taken away (src/press.ts), and what kind it turned out to be. */
export const drawing = async (file: string) => { const to = await made("drawn/" + photoKey(file), dir + file, async b => { const { data, info } = await (await open(b)).resize(1500, 1500, { fit: "inside", withoutEnlargement: true }).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), p = press(data, info.width, info.height); return sharp(p.px, { raw: { width: p.w, height: p.h, channels: 4 } }).withExif({ IFD0: { ImageDescription: `${p.kind} ${p.tone}` } }).webp({ quality: 88, alphaQuality: 92, effort: 5 }).toBuffer(); });
  const m = await sharp(to).metadata(), [kind, tone] = m.exif!.toString("latin1").match(/(print|cut|whole) (ink|dark|pale|)/)!.slice(1); return { to, kind: kind as "print" | "cut" | "whole", tone: tone as "ink" | "dark" | "pale" | "" }; };
/** A logo: at most 600 px, nothing lost, and white or empty edges cut away. */
export const logo = (file: string) => made("fund/" + photoKey(file), dir + file, async b => (await open(b)).trim().resize(600, 300, { fit: "inside", withoutEnlargement: true }).webp({ lossless: true, effort: 6 }).toBuffer());
/** A portrait from an ordinary photo: upright for the People page and square for the circles, both cropped round the face, with the photo's own background. */
export const portrait = async (id: string, file: string) => { const none = `${cache}p-noface-${Bun.hash(readFileSync(dir + file)).toString(36)}`; const cut = (tall: boolean) => async (b: Buffer) => { const img = await (await open(b)).removeAlpha().png({ compressionLevel: 1 }).toBuffer(), { width: w, height: h } = await sharp(img).metadata() as { width: number; height: number }, f = await face(img), W = tall ? 640 : 560, H = tall ? 800 : 560; if (!f && tall) writeFileSync(none, "");
    // the same places as in tools/portraits.ts: the face takes a third of a portrait, and a little more of a circle
    const part = (f?.h ?? .3) * h / (tall ? .335 : .43); let ch = Math.min(part, h, w * H / W), cw = ch * W / H; const left = Math.max(0, Math.min(w - cw, (f?.x ?? .5) * w - cw / 2)), top = Math.max(0, Math.min(h - ch, (f?.y ?? .3) * h - ch * (tall ? .43 : .47)));
    return sharp(img).extract({ left: Math.round(left), top: Math.round(top), width: Math.min(w - Math.round(left), Math.round(cw)), height: Math.min(h - Math.round(top), Math.round(ch)) }).resize(W, H, { fit: "fill", kernel: "lanczos3" }).webp({ quality: 88 }).toBuffer(); };
  const [people, round] = await Promise.all([made("people/" + id, dir + file, cut(true)), made("round/" + id, dir + file, cut(false))]); const seen = !existsSync(none); if (!seen) used.add(none.slice(cache.length)); return { people, round, seen }; };
