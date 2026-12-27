// Turns a folder of mixed snapshots into one set of portraits: same head size, same position, background removed. The person is never altered.
// Usage: bun tools/portraits.ts <folder of photos named by person id, e.g. ada-lovelace.jpg>   ->  assets/people/<id>.webp, and a round-crop version centred on the face in assets/round/   (macOS)
import sharp from "sharp"; import { execFileSync } from "node:child_process"; import { mkdirSync, mkdtempSync, readdirSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
const from = process.argv[2]; if (!from) { console.log("Usage: bun tools/portraits.ts <folder of photos named by person id>"); process.exit(1); }
const root = new URL("../", import.meta.url).pathname, out = root + "assets/people/", ring = root + "assets/round/", tmp = mkdtempSync(join(tmpdir(), "portraits-")); mkdirSync(out, { recursive: true }); mkdirSync(ring, { recursive: true });
const bin = join(tmp, "person"); execFileSync("swiftc", ["-O", root + "tools/person.swift", "-o", bin]);
const W = 640, H = 800, head = .335, cy = .43; // the face takes a third of the frame, centred a little above the middle

/** Keeps the largest connected shape in the mask, so bystanders and specks go. */
const largest = (m: Buffer, w: number, h: number) => { const id = new Int32Array(w * h), q = new Int32Array(w * h); let best = 0, bestN = 0, k = 0;
  for (let i = 0; i < w * h; i++) if (m[i] > 60 && !id[i]) { k++; let a = 0, b = 0; q[b++] = i; id[i] = k;
    while (a < b) { const c = q[a++], x = c % w; for (const n of [c - w, c + w, x ? c - 1 : -1, x < w - 1 ? c + 1 : -1]) if (n >= 0 && n < w * h && m[n] > 60 && !id[n]) { id[n] = k; q[b++] = n; } }
    if (b > bestN) { bestN = b; best = k; } }
  for (let i = 0; i < w * h; i++) if (id[i] !== best) m[i] = 0; return m; };

await Promise.all(readdirSync(from).filter(f => /\.(jpe?g|png|webp|heic)$/i.test(f)).map(async f => { const id = f.replace(/\.[^.]+$/, ""), p = join(tmp, id);
  try { const { data: full, info } = await sharp(join(from, f)).rotate().removeAlpha().png().toBuffer({ resolveWithObject: true }), w = info.width, h = info.height; await sharp(full).toFile(p + ".png");
    const [fx, fy, fh] = execFileSync(bin, ["face", p + ".png"], { encoding: "utf8" }).trim().split(" ").map(Number);
    let ch = fh * h / head, cw = ch * W / H; if (cw > w) { cw = w; ch = cw * H / W; } if (ch > h) { ch = h; cw = ch * W / H; } // never past the edge of the photo, so no sleeve is cut straight
    const l = Math.round(Math.max(0, Math.min(w - cw, fx * w - cw / 2))), t = Math.round(Math.max(0, Math.min(h - ch, fy * h - ch * cy)));
    const crop = await sharp(full).extract({ left: l, top: t, width: Math.min(w - l, Math.round(cw)), height: Math.min(h - t, Math.round(ch)) }).resize(W, H, { fit: "fill", kernel: "lanczos3" }).png().toBuffer(); await sharp(crop).toFile(p + "-c.png");
    execFileSync(bin, ["mask", p + "-c.png", p + "-m.png"]);
    const mask = largest(await sharp(p + "-m.png").resize(W, H, { fit: "fill" }).extractChannel(0).blur(.7).linear(1.35, -46).toColourspace("b-w").raw().toBuffer(), W, H);
    await sharp(crop).joinChannel(mask, { raw: { width: W, height: H, channels: 1 } }).webp({ quality: 88, alphaQuality: 90 }).toFile(out + id + ".webp");
    // for circles: the face is centred and takes 43% of the height, and the shoulders always reach the edge
    const X = (fx * w - l) / cw * W, Y = (fy * h - t) / ch * H, F = fh * h / ch * H; let side = Math.min(W, F / .43); const cx = Math.max(side / 2, Math.min(W - side / 2, X)), top = Math.max(0, Math.min(H - side, Y - side * .47)); await sharp(out + id + ".webp").extract({ left: Math.round(cx - side / 2), top: Math.round(top), width: Math.floor(side), height: Math.floor(side) }).resize(560, 560, { kernel: "lanczos3" }).webp({ quality: 88, alphaQuality: 90 }).toFile(ring + id + ".webp");
    console.log(`✓ ${id}${H / ch > 2 ? "  (small photo, will look soft: ask for a larger one)" : ""}`);
  } catch (e: any) { console.log(`✗ ${id}: ${String(e.message).split("\n")[0]}`); } }));
