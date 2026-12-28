// bun build.ts [--launch] [--url https://…/] [--initials] [--out <folder>]   Builds the site into dist/.
// Plain static files with relative links: they open from disk and on GitHub Pages. --launch drops the preview marks and lets search engines in.
import { unlinkSync, copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs"; import sharp from "sharp";
import { esc, flat, lab, makePages, root, size, steps, type Style } from "./src/engine.ts";
const arg = process.argv.slice(2), launch = arg.includes("--launch"), url = arg.includes("--url") ? arg[arg.indexOf("--url") + 1].replace(/\/?$/, "/") : "", dist = arg.includes("--out") ? arg[arg.indexOf("--out") + 1].replace(/\/?$/, "/") : root + "dist/", cache = root + ".cache/"; mkdirSync(cache, { recursive: true });
const styles: Style[] = []; for (const d of readdirSync(root + "styles").sort()) if (existsSync(`${root}styles/${d}/home.ts`)) styles.push((await import(`./styles/${d}/home.ts`)).default); const alone = styles.length === 1, home = (s: Style) => alone ? "" : s.id + "/";
const rd = (f: string) => readFileSync(root + f, "utf8"), made = new Set<string>();
/** Made pictures are kept in .cache, named by the content of the original, so a copy made on another computer or in an earlier run is found again. */
const sums = new Map<string, string>(), kept = new Set<string>(), keep = (key: string, rest: string) => { const s = sums.get(key) ?? sums.set(key, Bun.hash(readFileSync(`${root}assets/${key}.webp`)).toString(36)).get(key)!, f = `c-${key.replace("/", "_")}-${rest.replace(".", `-${s}.`)}`; kept.add(f); return cache + f; };
/** One served picture at one width. */
const serve = async (key: string, w: number, to: string) => { const src = `${root}assets/${key}.webp`, c = keep(key, flat(key) ? `${w}-l.webp` : `${w}.webp`); const fresh = !existsSync(c); if (fresh) flat(key) ? await sharp(src).resize(w).webp({ lossless: true, effort: 6 }).toFile(c) : w === size(key).w && statSync(src).size < 26e4 ? copyFileSync(src, c) : w === size(key).w ? await sharp(src).webp({ quality: 74, alphaQuality: 88, effort: 5 }).toFile(c) /* the largest copies are for big screens, where a lighter one looks the same */ : await sharp(src).resize(w).webp({ quality: 80, alphaQuality: 88, effort: 5 }).toFile(c); if (fresh && !flat(key) && statSync(c).size > 5e5) writeFileSync(c, await sharp(src).resize(w).webp({ quality: 60, alphaQuality: 50, effort: 5 }).toBuffer()); /* dense line engravings: same look, a third of the size */ const o = `${to}assets/${key}-${w}.webp`; mkdirSync(o.slice(0, o.lastIndexOf("/")), { recursive: true }); copyFileSync(c, o); made.add(o); };
/** The same picture as AVIF: lighter, and as true to the original (tools/quality.ts measures each one). Browsers that cannot read AVIF take the WebP. */
const quality: Record<string, [number, string]> = existsSync(root + "assets/quality.json") ? JSON.parse(readFileSync(root + "assets/quality.json", "utf8")) : {};
const serveAvif = async (key: string, w: number, to: string) => { const src = `${root}assets/${key}.webp`, q = quality[key]?.[0] ?? 80, c = keep(key, `${w}-q${q}.avif`); if (!existsSync(c)) await sharp(src).resize(w, null, { withoutEnlargement: true }).avif({ quality: q, effort: 3 }).toFile(c); const o = `${to}assets/${key}-${w}.avif`; mkdirSync(o.slice(0, o.lastIndexOf("/")), { recursive: true }); copyFileSync(c, o); made.add(o); };
const pack = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
export const page = (o: { title: string; description: string; theme: string; favicon: string; head?: string; body: string; js?: string; base?: string; css: string; card?: string; canonical?: string }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">${o.base ? `\n<base href="${o.base}">` : ""}
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">${launch ? "" : '\n<meta name="robots" content="noindex">'}${o.canonical ? `\n<link rel="canonical" href="${o.canonical}">` : ""}
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(lab.full)}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}">${o.card ? `<meta property="og:image" content="${o.card}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : ""}
<meta name="theme-color" content="${o.theme}">
<link rel="icon" href="assets/${o.favicon}" type="image/svg+xml"><link rel="apple-touch-icon" href="assets/touch.png">
${o.head ?? ""}<link rel="stylesheet" href="${o.css}">
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${o.body}${o.js ? `\n<script>\n${o.js}\n</script>` : ""}
</body>
</html>
`;
const build = async (s: Style) => { const to = dist + home(s); mkdirSync(to + "assets/fonts", { recursive: true });
  const faces = s.fonts.map(([fam, file, w]) => { const n = file.split("/").pop()!; cpSync(root + "node_modules/" + file, to + "assets/fonts/" + n); return `@font-face{font-family:"${fam}";src:url("assets/fonts/${n}") format("woff2");font-weight:${w};font-display:swap}`; }).join("");
  let css = pack(rd("src/base.css") + rd(`styles/${s.id}/style.css`)); const bg = [...new Set([...css.matchAll(/img\(([\w/-]+)\)/g)].map(m => m[1]))], real = (k: string) => s.pics[k] ?? k, pick = (k: string, w: number) => steps(k).find(x => x >= w) ?? size(k).w;
  const vars = (w: number, avif = false) => `:root{${bg.map(k => { const f = `assets/${real(k)}-${pick(real(k), w)}`; return `--${k.replace("/", "-")}:${avif ? `image-set(url(${f}.avif) type("image/avif"),url(${f}.webp) type("image/webp"))` : `url(${f}.webp)`}`; }).join(";")}}`, tiers = (avif = false) => vars(1200, avif) + `@media(max-width:900px){${vars(900, avif)}}`; css = faces + (bg.length ? tiers() + `@supports (mask-image:image-set(url("a.avif") type("image/avif"))){${tiers(true)}}` : "") + css.replace(/img\(([\w/-]+)\)/g, (_, k) => `var(--${k.replace("/", "-")})`); writeFileSync(to + "site.css", css);
  const all = makePages(s, launch || alone ? null : styles[(styles.indexOf(s) + 1) % styles.length]), used = new Map<string, Set<number>>(); const need = (k: string, w: number) => (used.get(k) ?? used.set(k, new Set()).get(k)!).add(w);
  const light = new Set<string>(); for (const k of bg) for (const w of [1200, 900]) { need(real(k), pick(real(k), w)); light.add(`${real(k)} ${pick(real(k), w)}`); } for (const p of all) for (const m of p.body.matchAll(/assets\/([\w/-]+)-(\d+)\.webp/g)) need(m[1], +m[2]); for (const p of all) for (const m of p.body.matchAll(/assets\/([\w/-]+)-(\d+)\.avif/g)) light.add(`${m[1]} ${m[2]}`); const todo = [...light]; await Promise.all([0, 1, 2].map(async () => { for (let x = todo.pop(); x; x = todo.pop()) { const [k, w] = x.split(" "); await serveAvif(k, +w, to); } })); await Promise.all([...used].flatMap(([k, ws]) => [...ws].map(w => serve(k, w, to))));
  for (const f of new Set([s.logo, s.favicon])) copyFileSync(`${root}styles/${s.id}/${f}`, to + "assets/" + f); await sharp(`${root}styles/${s.id}/${s.favicon}`, { density: 300 }).resize(132, 132, { fit: "contain", background: s.theme }).extend({ top: 24, bottom: 24, left: 24, right: 24, background: s.theme }).flatten({ background: s.theme }).png().toFile(to + "assets/touch.png"); const card = `${root}styles/${s.id}/card.jpg`; if (existsSync(card)) copyFileSync(card, to + "assets/card.jpg");
  if (existsSync(root + "assets/beat")) cpSync(root + "assets/beat", to + "assets/beat", { recursive: true });
  const pre = s.fonts.slice(0, 2).map(f => `<link rel="preload" href="assets/fonts/${f[1].split("/").pop()}" as="font" type="font/woff2" crossorigin>`).join("");
  /* a link that leaves the site, or opens a figure on its own, gets a new tab, and the site stays where it was */ for (const p of all) p.body = p.body.replace(/<a (?=[^>]*href="(?:https?:|assets\/))(?![^>]*target=)/g, '<a target="_blank" ');
  for (const p of all) writeFileSync(to + p.file, page({ title: p.title, description: p.description, theme: s.theme, favicon: s.favicon, css: "site.css", card: existsSync(card) ? (url ? url + home(s) : "") + "assets/card.jpg" : "", canonical: url && p.file !== "404.html" ? url + home(s) + (p.file === "index.html" ? "" : p.file) : "", head: pre + "\n" + (p.ld ? `<script type="application/ld+json">${p.ld}</script>\n` : ""), body: p.body + (p.authors ? `<script type="application/json" id="who">${JSON.stringify(p.authors)}</script>` : ""), js: p.scripts.map(rd).join("\n") }));
  if (url) writeFileSync(to + "sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${all.filter(p => p.file !== "404.html").map(p => `<url><loc>${url}${home(s)}${p.file === "index.html" ? "" : p.file}</loc></url>`).join("")}</urlset>`); writeFileSync(to + ".nojekyll", ""); return all.length; };
const n = await Promise.all(styles.map(build));
writeFileSync(dist + ".nojekyll", ""); if (process.env.CI) for (const f of readdirSync(cache)) if (f.startsWith("c-") && !kept.has(f)) unlinkSync(cache + f); /* the store GitHub keeps between runs holds only what is in use */ console.log(`built ${n.join(" + ")} pages and ${made.size} pictures -> ${dist}`);
