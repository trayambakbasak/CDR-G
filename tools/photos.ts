// Turns event photos into the web copies shown on Lab life: upright, at most 2000 px, with camera and location data removed. The picture itself is not altered.
// Usage: bun tools/photos.ts <folder of photos named as in content/life.json, e.g. defence-1.jpg>   ->  assets/life/<name>.webp
// A photo that says it was made or edited by an AI tool is refused: ask for the original.
import sharp from "sharp"; import { mkdirSync, readdirSync, readFileSync } from "node:fs"; import { join } from "node:path";
const from = process.argv[2]; if (!from) { console.log("Usage: bun tools/photos.ts <folder of photos>"); process.exit(1); }
const out = new URL("../assets/life/", import.meta.url).pathname; mkdirSync(out, { recursive: true });
export const madeByAI = (file: Buffer) => /trainedAlgorithmicMedia|gpt-image|OpenAI|Made with Google AI/i.test(file.toString("latin1"));
let bad = 0; await Promise.all(readdirSync(from).filter(f => /\.(jpe?g|png|webp)$/i.test(f)).map(async f => { const id = f.replace(/\.[^.]+$/, ""), file = readFileSync(join(from, f));
  if (madeByAI(file)) { bad++; console.log(`✗ ${id}: the file says an AI tool made or edited it. Ask for the original.`); return; }
  const { width, height } = await sharp(file).rotate().resize(2000, 2000, { fit: "inside", withoutEnlargement: true }).webp({ quality: 84, effort: 5 }).toFile(`${out}${id}.webp`); console.log(`✓ ${id} ${width}x${height}${width < 1200 && height < 1200 ? "  (small photo: ask for a larger one)" : ""}`); })); process.exit(bad ? 1 : 0);
