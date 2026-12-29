// How a section made from a template gets its look. Nothing here touches files, so the site and the edit page use the same code.
// The colours of a run of bands are a walk through a Markov chain: every ground is a state, joins says how well one follows another, and a mood says how much each is liked.
// The chain remembers two bands: two grounds of one family never meet, by day or by night, and no ground comes back within three. The walk is drawn knowing the bands whose colour is already set, so it always ends well.
// It is drawn from the section's own words: the look is one of a kind, and it stays the same until its "look" number changes.
export type Ground = { /** The words an editor can write for it. */ names: string[]; day: string; night: string; /** Colour families, by day and by night. */ fam: [string, string]; /** Is the ink on it light, by day and by night? */ light: [boolean, boolean]; };
export const grounds: Record<string, Ground> = {
  white: { names: ["white"], day: "#fff", night: "#1a2023", fam: ["white", "grey"], light: [false, true] },
  ice: { names: ["light", "pale", "light blue"], day: "#eaf1f7", night: "#0c0f10", fam: ["ice", "black"], light: [false, true] },
  wine: { names: ["dark red", "wine", "maroon"], day: "#430819", night: "#370710", fam: ["red", "red"], light: [true, true] },
  night: { names: ["night blue", "dark blue", "navy"], day: "#101d45", night: "#211b4b", fam: ["blue", "indigo"], light: [true, true] },
  gold: { names: ["yellow", "gold"], day: "#ffc62e", night: "#ffc62e", fam: ["gold", "gold"], light: [false, false] },
  blue: { names: ["blue"], day: "#2663c9", night: "#025959", fam: ["blue", "teal"], light: [true, true] },
  green: { names: ["green", "mint"], day: "#cfe6d8", night: "#154c35", fam: ["green", "green"], light: [false, true] },
  sky: { names: ["sky", "sky blue"], day: "#b9d7f6", night: "#0b6b68", fam: ["blue", "teal"], light: [false, true] },
  pink: { names: ["pink", "rose"], day: "#f7a9b0", night: "#4a1937", fam: ["red", "plum"], light: [false, true] },
  red: { names: ["red"], day: "#cc2c48", night: "#ff8d8a", fam: ["red", "red"], light: [true, false] } };
export const groundOf = (t: string) => { const w = t.trim().toLowerCase(); return Object.keys(grounds).find(g => g === w) ?? Object.keys(grounds).find(g => grounds[g].names.includes(w)) ?? ""; };

/** How much each ground is liked in each mood. White is only for the plain text of an area. */
export const moods: Record<string, Record<string, number>> = {
  atlas: { ice: 5, wine: 4, night: 4, gold: 3, blue: 3, sky: 3, green: 2, pink: 2, red: 1 },
  warm: { wine: 5, gold: 4, ice: 3, pink: 3, red: 2, green: .5 },
  cool: { night: 5, sky: 4, ice: 4, blue: 3, green: 2, gold: 1 },
  fresh: { green: 5, sky: 4, gold: 3, ice: 4, night: 2, pink: 1, wine: .5 } };
/** How well the second follows the first. A pair that is not here counts 1; a dark band beside a bright or pale one is what the atlas does best. */
const joins: Record<string, Record<string, number>> = { wine: { gold: 2.2, ice: 2, sky: 1.6, green: .6, night: .7, blue: .4 }, night: { gold: 2.2, ice: 2, pink: 2, green: 1.2, wine: .7, red: .5 }, gold: { wine: 2, night: 2, blue: 1.4, ice: 1, green: .3, pink: .4, red: .2, sky: .9 }, ice: { wine: 2.2, night: 2.2, gold: 1.6, blue: 1.6, red: 1.2, green: .5, pink: .7, sky: .5 }, blue: { gold: 1.5, ice: 2, pink: 1.2, green: .5, wine: .4, red: .2 }, green: { night: 2, wine: 1.2, ice: .8, gold: .3, pink: .4, red: .2, blue: .6 }, sky: { wine: 2, gold: 1.4, ice: .5, red: .5, pink: .6, green: .3 }, pink: { night: 2, blue: 1.4, ice: .8, sky: .6, gold: .4, green: .4 }, red: { ice: 1.6, night: .8, sky: .6, gold: .2, green: .2, blue: .2 }, white: {} };

/** The old engravings, by the name an editor writes: the picture for dark ink and the one for light ink where they differ, its shape (width by height), and the grounds it cannot be seen on. */
export type Art = { key: string; pale?: string; ar: number; not: string[]; alt: string };
export const arts: Record<string, Art> = {
  "heart": { key: "a-heart", ar: .74, not: ["red", "pink", "wine"], alt: "18th-century engraving of a heart, its muscle fibres drawn as spiralling lines" },
  "heart from the side": { key: "a-kirtland-l", ar: .6, not: ["gold", "red", "pink"], alt: "Coloured engraving of a human heart seen from the side, 1806" },
  "heart from the front": { key: "a-kirtland-r", ar: .54, not: ["gold", "red", "pink"], alt: "Coloured engraving of a human heart, 1806" },
  "vessels": { key: "a-vessels", ar: .8, not: [], alt: "18th-century engraving of the heart and the blood vessels on its surface" },
  "heart fibres": { key: "a-fibres", ar: .87, not: ["blue", "night"], alt: "18th-century engraving of the muscle fibres of a heart" },
  "muscle fibres": { key: "a-leeuwenhoek", ar: 1.21, not: ["wine", "night", "gold", "blue", "green", "sky", "pink", "red"], alt: "Engraving of heart muscle fibres from Leeuwenhoek's book of 1722" },
  "collagen fibres": { key: "a-collagen", ar: 1.66, not: ["white", "ice", "gold", "green", "sky", "pink", "red"], alt: "Wavy fibres of connective tissue, engraved in 1841 and printed in white, with yellow marks on some of them" },
  "kidneys": { key: "a-kidneys", ar: 1.59, not: ["sky", "blue"], alt: "18th-century engraving of a pair of kidneys" },
  "mice": { key: "a-mice", pale: "a-mice-night", ar: 2.4, not: ["red"], alt: "Etching of two field mice" },
  "zebrafish": { key: "a-rerio", pale: "a-rerio-night", ar: 2.79, not: ["red"], alt: "19th-century drawing of a zebrafish" },
  "chest": { key: "a-chest", ar: .92, not: ["gold", "red", "pink", "white", "ice", "sky", "green"], alt: "19th-century lithograph of a young man, the heart visible in his chest" } };
export const artOf = (t: string) => { const w = t.trim().toLowerCase(); return Object.keys(arts).find(a => a === w || arts[a].key === w || arts[a].key === "a-" + w) ?? ""; };

/** Numbers that look random and come out the same every time for the same words. */
export const chance = (words: string) => { let h = 2166136261; for (const c of words) h = Math.imul(h ^ c.codePointAt(0)!, 16777619); return () => { h = Math.imul(h ^ h >>> 15, h | 1); h ^= h + Math.imul(h ^ h >>> 7, h | 61); return ((h ^ h >>> 14) >>> 0) / 4294967296; }; };

/** What a band says about itself to its neighbours. A finished band (made by hand) only tells its ground. */
export type Wish = { seed: string; ground?: string; /** made by hand: its ground cannot change */ fixed?: boolean; side?: "left" | "right"; /** It has a picture on one side of its words. */ sided?: boolean; /** The drawing it carries: a name from arts, an uploaded one ("own"), or "any" to draw one. */ art?: string; /** An uploaded drawing in one ink can stand anywhere; one with its own colours is given its paler or darker look. */ artTone?: "ink" | "dark" | "pale" };
export type Look = { ground: string; side: "left" | "right"; art: string; tilt: number; /** The drawing rises over the upper edge, hangs over the lower one, or stays inside. */ hang: "up" | "down" | "in"; /** Room for a neighbour's drawing. */ above: boolean; below: boolean; sheet: string };
const clash = (a: string, b: string) => !a || !b ? false : a === b || grounds[a].fam[0] === grounds[b].fam[0] || grounds[a].fam[1] === grounds[b].fam[1];
const seen = (art: string, g: string, tone?: string) => tone === "ink" ? true : tone === "dark" ? !grounds[g].light[0] : tone === "pale" ? grounds[g].light[0] : !arts[art]?.not.includes(g);
/** Looks for a run of bands between two grounds. Every band is tried against the one before it and, where that is settled, the one after it. */
/** How well c follows a and b. The tiny numbers stand for never, and only matter when bands set by hand leave no other way. */
const step = (a: string, b: string, c: string) => (!b || !c ? 1 : clash(b, c) ? 1e-9 : joins[b]?.[c] ?? 1) * (a && a === c && c !== "white" ? 1e-5 : 1);
/** Draws one of several by weight. */
export const draw = <T,>(all: [T, number][], r: number): T => { let left = r * all.reduce((n, [, w]) => n + w, 0); for (const [x, w] of all) if ((left -= w) < 0) return x; return all[all.length - 1][0]; };
/** Looks for a run of bands between two grounds. */
export const compose = (bands: Wish[], before = "white", after = "white", mood: string | Record<string, number> = "atlas"): Look[] => { const like = typeof mood === "object" ? mood : moods[mood] ?? moods.atlas, states = Object.keys(grounds), n = bands.length, roll = bands.map(b => chance(b.seed));
  /* what a band allows: its set colour, or every colour its drawing can be seen on */ const may = bands.map(b => Object.fromEntries(states.map(g => [g, b.ground ? +(g === b.ground) : (g === "white" ? 0 : like[g] ?? .03) * (b.art && b.art !== "any" && !seen(b.art, g, b.artTone) ? 1e-7 : 1)])));
  /* read backwards: from the last two colours, how many rules the rest would have to break at least. Only that counts, not how well it could go: so a section added below never changes the colours above it. */
  const breaks = (a: string, b: string, c: string) => +(step("", b, c) < 1e-6) * 3 + +(!!a && a === c && c !== "white"), no = (i: number, c: string) => may[i][c] === 0 ? 99 : may[i][c] < 1e-4 ? 2 : 0, rest: Record<string, Record<string, number>>[] = Array(n); for (let i = n - 1; i >= 0; i--) { rest[i] = {}; for (const a of states) { rest[i][a] = {}; for (const b of states) rest[i][a][b] = i === n - 1 ? breaks("", b, after) : Math.min(...states.map(c => breaks(a, b, c) + no(i + 1, c) + rest[i + 1][b][c])); } }
  const out: Look[] = [], had: string[] = [], shown = bands.map(b => b.art ?? "").filter(a => arts[a]); let side: "left" | "right" | "" = "";
  bands.forEach((b, i) => { const r = roll[i], prev = i ? out[i - 1].ground : before, older = i > 1 ? out[i - 2].ground : i ? before : "white", g = b.ground || draw(states.map(g => [g, step(older, prev, g) * may[i][g] * 1e-4 ** rest[i][prev][g] * .55 ** had.filter(x => x === g).length] as [string, number]), r());
    const fits = Object.keys(arts).filter(a => seen(a, g)), left = fits.filter(a => !shown.includes(a)), art = b.art === "any" ? draw((left.length ? left : fits).map(a => [a, 1] as [string, number]), r()) : b.art ?? ""; if (b.art === "any") shown.push(art);
    const s = b.side ?? (side ? side === "right" ? "left" : "right" : r() < .7 ? "right" : "left"); if (b.sided || art) side = s; const pale = g === "ice" || g === "white", sheets: [string, number][] = g === "gold" ? [["blue", 2], ["red", 1]] : grounds[g].light[0] ? [["gold", 1]] : pale ? [["red", 3], ["sky", 2], ["gold", 2], ["blue", 1]] : g === "sky" ? [["gold", 2], ["red", 2]] : g === "green" ? [["gold", 1], ["blue", 1]] : [["blue", 2], ["gold", 1]];
    had.push(g); out.push({ ground: g, side: s, art, tilt: Math.round((r() * 9 - 4.5) * 10) / 10, hang: "in", above: false, below: false, sheet: draw(sheets, r()) }); });
  /* a drawing hangs over an edge only where it can be seen on both sides of it; one printed in the ink of its band needs a neighbour with the same ink */ const over = (i: number, j: number) => { const a = out[i].art, b = bands[i], h = out[j]?.ground; if (!h || bands[j].fixed) return false; return arts[a]?.pale || b.artTone === "ink" ? grounds[h].light.every((x, k) => x === grounds[out[i].ground].light[k]) : seen(a, h, b.artTone); };
  out.forEach((l, i) => { if (!l.art) return; const ways = [...(i && over(i, i - 1) && out[i - 1].hang !== "down" ? ["up"] : []), ...(i < n - 1 && over(i, i + 1) ? ["down"] : [])] as ("up" | "down")[]; if (ways.length) l.hang = ways[Math.floor(chance(bands[i].seed + "hang")() * ways.length)]; });
  out.forEach((l, i) => { if (l.hang === "up" && i) out[i - 1].below = true; if (l.hang === "down" && i < n - 1) out[i + 1].above = true; }); return out; };
/** The title band of an area added later. Its colour does not depend on the other areas, so hiding one never changes another; without a mood it is one that the first four areas do not have. */
export const plateOf = (o: { seed: string; ground: string; art: string; own?: { ink: boolean; tone?: string }; mood: string }): Look => { const l = compose([{ seed: o.seed, sided: true, side: "right", ground: o.ground || undefined, art: o.own ? "own" : o.art || "any", artTone: (o.own?.tone || undefined) as Wish["artTone"] }], "white", "white", moods[o.mood] ?? { gold: 3, green: 3, sky: 3, pink: 2 })[0], e = arts[l.art]; l.hang = (o.own ? !o.own.ink : e && !e.pale && !e.not.includes("white")) ? "down" : "in"; return l; };
/** Neighbours that share a colour family although an editor asked for both. */
export const clashes = (looks: Look[], before = "white", after = "white") => looks.flatMap((l, i) => clash(l.ground, i ? looks[i - 1].ground : before) ? [i] : i === looks.length - 1 && clash(l.ground, after) ? [i] : []);
