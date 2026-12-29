// bun tools/try-content.ts   Tries the reader of content/ on the slips people make when they do not write code, and on real mistakes, which must be named with their line.
import { readFileSync } from "node:fs"; import { bare, notes, readItems, readSheet, type Schema } from "../src/plain.ts"; import { files, sheets } from "../src/content.ts"; import { complete } from "./papers.ts";
let bad = 0, n = 0; const ok = (what: string, yes: boolean, more: any = "") => { n++; if (!yes) { bad++; console.log("✗", what, typeof more === "string" ? more : JSON.stringify(more)); } };
const N = files["news.yml"] as Schema, good = [{ date: "2027", text: "We win a prize: the best one.", link: "https://a.org/x" }, { date: "2026", text: "Second item" }];
const reads = (what: string, text: string, want: any = good, s = N) => { notes.length = 0; const got = readItems("t.yml", text, s).map(x => bare(x, s)); ok(what, JSON.stringify(got) === JSON.stringify(want) && !notes.some(x => x.stop), { got, notes }); };
const tells = (what: string, text: string, line: number, say: RegExp, s = N) => { notes.length = 0; readItems("t.yml", text, s); ok(what, notes.some(x => x.stop && x.line === line && say.test(x.say)), notes); };

// the files as they are: a strict YAML reader must see the same, so any other tool can read them too
const flat = (x: any): any => Array.isArray(x) ? x.map(flat) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, flat(v)])) : String(x), commas = (s: Schema, o: any): any => Object.fromEntries(Object.entries(o).map(([k, v]) => { const f = s[k] as any; return [k, f?.is === "items" ? (v as any[]).map(y => commas(f.of, y)) : f?.split && typeof v === "string" ? v.split(/\s*,\s*/) : v]; }));
for (const [f, s] of Object.entries({ ...files, ...sheets }) as [string, Schema][]) { notes.length = 0; const t = readFileSync(new URL("../content/" + f, import.meta.url), "utf8"), one = f in sheets, mine = one ? bare(readSheet(f, t, s), s) : readItems(f, t, s).map(x => bare(x, s)), strict = flat(Bun.YAML.parse(t)), want = one ? commas(s, strict) : strict.map((o: any) => commas(s, o)); ok(`${f} reads the same in a strict reader`, JSON.stringify(mine) === JSON.stringify(want), ""); if (!one) ok(`${f} has a real number of items`, mine.length > 5, String(mine.length)); }

reads("written as shown", `- date: 2027\n  text: We win a prize: the best one.\n  link: https://a.org/x\n\n- date: 2026\n  text: Second item\n`);
reads("quotes round a text", `- date: "2027"\n  text: "We win a prize: the best one."\n  link: 'https://a.org/x'\n- date: 2026\n  text: Second item`);
reads("no space after the colon", `- date:2027\n  text:We win a prize: the best one.\n  link:https://a.org/x\n- date:2026\n  text:Second item`);
reads("no space after the dash", `-date: 2027\n  text: We win a prize: the best one.\n  link: https://a.org/x\n-date: 2026\n  text: Second item`);
reads("capitals and other names", `- Date: 2027\n  TEXT: We win a prize: the best one.\n  Url: https://a.org/x\n- Year: 2026\n  News: Second item`);
reads("wrong indents", `  - date: 2027\n text: We win a prize: the best one.\n      link: https://a.org/x\n- date: 2026\ntext: Second item`);
reads("tabs, Windows line ends, hard spaces", `- date: 2027\r\n\ttext: We win a prize: the best one.\r\n\tlink:\u00a0https://a.org/x\r\n\r\n- date: 2026\r\n\ttext: Second item\r\n`);
reads("a forgotten dash", `- date: 2027\n  text: We win a prize: the best one.\n  link: https://a.org/x\n\ndate: 2026\ntext: Second item`);
reads("a long dash from a word processor", `– date: 2027\n  text: We win a prize: the best one.\n  link: https://a.org/x\n– date: 2026\n  text: Second item`);
reads("a text over several lines", `- date: 2027\n  text: We win a prize:\n    the best\n  one.\n  link: https://a.org/x\n- date: 2026\n  text: >\n    Second\n    item`);
reads("empty fields and an empty item", `- date:\n  text:\n  link:\n\n- date: 2027\n  text: We win a prize: the best one.\n  photo:\n  link: https://a.org/x\n- date: 2026\n  text: Second item\n  link text:`, good);
reads("odd signs in a text", `- date: 2027\n  text: "Best" poster, #1 of 20 @ISHR [really] & more: 100% {yes} * p < 0.05`, [{ date: "2027", text: `"Best" poster, #1 of 20 @ISHR [really] & more: 100% {yes} * p < 0.05` }]);
reads("a wrapped line with a colon", `- date: 2027\n  text: Our new review\n    Note: it is free to read`, [{ date: "2027", text: "Our new review Note: it is free to read" }]);
const E = files["events.yml"] as Schema, ev = [{ title: "Lab trip", photos: [{ "IMG 1.JPG": "On the hill: all of us" }, "b.png"] }];
reads("photos with and without words", `- title: Lab trip\n  photos:\n    - IMG 1.JPG: "On the hill: all of us"\n    - b.png`, ev, E); reads("photos in the same column", `- title: Lab trip\n  photos:\n  - IMG 1.JPG: On the hill: all of us\n  - b.png`, ev, E); reads("photos at the very left", `- title: Lab trip\n  photos:\n- IMG 1.JPG: On the hill: all of us\n- b.png`, ev, E); reads("photos on one line", `- title: Lab trip\n  photos: a.jpg, b.png`, [{ title: "Lab trip", photos: ["a.jpg", "b.png"] }], E);

tells("a misspelt field", `- date: 2027\n  txet: Hello`, 2, /Did you mean "text"/); tells("an unknown field", `- date: 2027\n  text: Hello\n  colour: red`, 3, /don't know "colour"/); tells("a missing text", `- date: 2027\n  link: https://a.org`, 1, /has no "text"/);
tells("the same field twice", `- date: 2027\n  text: One\n  text: Two`, 3, /twice/); tells("words that belong nowhere", `Hello there\n- date: 2027\n  text: One`, 1, /can't tell/); tells("an item without a field", `- We won a prize`, 1, /cannot start with/);

// a new paper, with only its DOI
const papers = `# head\n\n- doi: https://doi.org/10.1000/NEW.2\n  area: fibrosis\n\n-doi: 10.1000/new.1\n  title:\n\n- doi: 10.1000/old\n  title: Old\n  authors: A B\n  journal: J\n  year: 2020\n  number: 63\n`, got = await complete(papers, async d => ({ title: `New: ${d.at(-1)}`, authors: "Basak T, Roy A", journal: "Heart & Matrix", year: "2027" }));
ok("new papers are completed in place", got.done === 2 && got.text === `# head\n\n- doi: https://doi.org/10.1000/NEW.2\n  title: "New: 2"\n  authors: Basak T, Roy A\n  journal: Heart & Matrix\n  year: 2027\n  number: 65\n  area: fibrosis\n\n-doi: 10.1000/new.1\n title: "New: 1"\n authors: Basak T, Roy A\n journal: Heart & Matrix\n year: 2027\n number: 64\n\n- doi: 10.1000/old\n  title: Old\n  authors: A B\n  journal: J\n  year: 2020\n  number: 63\n`, got.text); ok("and a second time nothing changes", (await complete(got.text, async () => "no")).text === got.text);
console.log(bad ? `${bad} of ${n} FAILED` : `CONTENT OK: ${n} tries`); process.exit(bad ? 1 : 0);
