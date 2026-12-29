// Reads the text files in content/. They are YAML, read more kindly than usual, because the people who edit them do not write code:
// colons, quotes and # may stand anywhere in a text, a field may be written "Date", "date" or "date:2026", a forgotten dash or a wrong indent is understood,
// and a text may run on over several lines. What cannot be understood is said in plain words with its line, never guessed.
export type Note = { /** The site cannot be published with this. */ stop: boolean; file: string; line: number; say: string };
export const notes: Note[] = [];
export const note = (stop: boolean, file: string, line: number, say: string) => { if (!notes.some(n => n.file === file && n.line === line && n.say === say)) notes.push({ stop, file, line, say }); };

/** text: one text. paras: a text with paragraphs, or a list of them. list: one entry a line, or commas on one line (split). pairs: entries such as "2019: Best poster". items: entries that have fields of their own. */
export type Field = { is: "text" | "paras" | "list" | "pairs"; split?: boolean; aka?: string[]; need?: boolean } | { is: "items"; of: Schema; aka?: string[]; need?: boolean };
export type Schema = Record<string, Field>;
type Val = { at: number; text: string };
/** One item of a file: its fields, each with the line it stands on. */
export class Item { vals = new Map<string, Val[] | Item[]>(); lines = new Map<string, number>(); /** Fields that seem to be there under a misspelt name, already spoken of. */ meant = new Set<string>(); /** Its last line, and the last line of each field. */ last = 0; ends = new Map<string, number>(); constructor(public file: string, public at: number) {}
  line(f: string) { return this.lines.get(f) ?? this.at; }
  text(f: string) { return ((this.vals.get(f) ?? []) as Val[]).map(v => v.text).join(" ").trim(); }
  list(f: string) { return ((this.vals.get(f) ?? []) as Val[]).filter(v => v.text); }
  pairs(f: string) { return this.list(f).map(v => ({ at: v.at, ...pair(v.text) })); }
  items(f: string) { return (this.vals.get(f) ?? []) as Item[]; }
  yes(f: string) { return /^(yes|y|true|x|on|1)$/i.test(this.text(f)); } }

const unquote = (t: string) => { t = t.trim(); return /^"(?:[^"\\]|\\.)*"$/s.test(t) ? t.slice(1, -1).replace(/\\(["\\])/g, "$1") : /^'(?:[^']|'')*'$/s.test(t) ? t.slice(1, -1).replace(/''/g, "'") : /^(~|null)$/.test(t) ? "" : t; };
const pair = (t: string) => { const m = t.match(/^(.+?\.(?:jpe?g|png|webp|heic|heif|gif|avif|tiff?))\s*:\s*(.*)$/is) ?? t.match(/^((?:"[^"]*")|(?:(?!https?:)[^:]|:(?!\s))+?)\s*:\s+(.*)$/s); return m ? { key: unquote(m[1]), text: unquote(m[2]) } : { key: unquote(t.replace(/:\s*$/, "")), text: "" }; };
const plain = (k: string) => k.toLowerCase().replace(/[\s_-]+/g, " ").trim(), known = (s: Schema, k: string) => Object.keys(s).find(f => f === plain(k) || s[f].aka?.includes(plain(k)));
/** How many letters apart two words are, for "did you mean". */
export const apart = (a: string, b: string) => { let row = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; } return row[b.length]; };
export const nearest = (word: string, all: string[]) => { const best = all.map(w => [apart(word.toLowerCase(), w.toLowerCase()), w] as const).sort((a, b) => a[0] - b[0])[0]; return best && best[0] <= Math.max(1, Math.ceil(word.length / 3)) ? best[1] : ""; };
const names = (s: Schema) => Object.keys(s).map(k => `"${k}"`).join(", "), short = (t: string) => t.length > 42 ? t.slice(0, 40).trimEnd() + "…" : t;

type Frame = { schema: Schema; item: Item | null; /** The items this frame adds to; none for a file that is one sheet of fields. */ into: Item[] | null; dash: number; col: number; open: string; first: string };
const read = (file: string, text: string, schema: Schema, sheet: boolean): Item[] => {
  const root: Item[] = [], bad = (line: number, say: string) => note(true, file, line, say); let gap = false, lost = false;
  const frames: Frame[] = [{ schema, item: sheet ? new Item(file, 1) : null, into: sheet ? null : root, dash: sheet ? -1 : 0, col: 0, open: "", first: "" }]; if (sheet) root.push(frames[0].item!);
  const top = () => frames[frames.length - 1], split = (body: string) => { const m = body.match(/^["']?([\p{L}][\p{L}\p{N} ._'-]{0,39}?)["']?\s*:(.*)$/u); return m ? { key: m[1], rest: m[2] } : null; };
  const start = (f: Frame, line: number) => { f.item = new Item(file, line); f.into!.push(f.item); f.open = f.first = ""; };
  const add = (f: Frame, line: number, t: string) => (f.item!.vals.get(f.open) as Val[]).push({ at: line, text: t });
  const set = (f: Frame, name: string, rest: string, line: number, col: number) => { const field = f.schema[name], t = rest.trim(); f.item!.vals.set(name, []); f.item!.lines.set(name, line); f.open = name; f.col = col; f.first ||= name; if (!t || /^[|>][+-]?$/.test(t)) return;
    if (field.is === "items") return bad(line, `"${name}" is a list. Put each entry on its own line under it, with a dash in front.`); if (field.is === "text" || field.is === "paras" || !field.split) return add(f, line, t); for (const x of t.replace(/^\[(.*)\]$/, "$1").split(/\s*,\s*/)) add(f, line, x); };
  const take = (raw: string, i: number) => { const line = i + 1, whole = raw.replace(/\t/g, "  ").replace(/\u00a0/g, " ").trimEnd(), body = whole.trim(), indent = whole.length - whole.trimStart().length;
    if (!body) { gap = true; return; } if (body.startsWith("#") || /^(---|\.\.\.)$/.test(body)) return; const was = gap; gap = false;
    const dash = body.match(/^(?:[-–—•]\s+|-(?=[\p{L}"'])|-$)/u)?.[0];
    if (dash !== undefined) { const rest = body.slice(dash.length), col = indent + dash.length, k = split(rest); while (frames.length > 1 && top().dash > indent) frames.pop(); let f = top(); const open = f.open ? f.schema[f.open] : null;
      if (open?.is === "items" && k && known(open.of, k.key) && indent > f.dash) { const into = f.item!.vals.get(f.open) as Item[]; frames.push(f = { schema: open.of, item: null, into, dash: indent, col, open: "", first: "" }); start(f, line); lost = false; return set(f, known(open.of, k.key)!, k.rest, line, col); }
      if (open && f.item && (open.is === "list" || open.is === "pairs" || open.is === "paras") && (indent > f.dash || !k || !known(f.schema, k.key))) return add(f, line, rest);
      if (f.into && k && known(f.schema, k.key)) { start(f, line); f.dash = indent; lost = false; return set(f, known(f.schema, k.key)!, k.rest, line, col); }
      if (f.into && !rest) { start(f, line); f.dash = indent; lost = false; return; }
      const near = k && nearest(plain(k.key), Object.keys(f.into || open?.is !== "items" ? f.schema : (open as any).of)); lost = true;
      return bad(line, k && near ? `I don't know "${k.key}". Did you mean "${near}"?` : f.into ? `An item cannot start with "${short(rest)}". After the dash comes one of these, then a colon: ${names(f.schema)}.` : `I can't tell what "${short(rest)}" belongs to. The line above it should name a list, such as ${names(f.schema)}.`); }
    const k = split(body); let f = top(); const at = k ? [...frames].reverse().find(x => x.dash < indent && known(x.schema, k.key)) ?? [...frames].reverse().find(x => known(x.schema, k.key)) : undefined;
    if (k && at && !k.rest.startsWith("//")) { while (top() !== at) frames.pop(); const name = known(at.schema, k.key)!; if (!at.item) start(at, line); else if (at.item.vals.has(name)) { if (at.into && at.first === name) start(at, line); else return bad(line, `"${name}" is there twice in this item (also on line ${at.item.line(name)}). Keep one. If a new item starts here, put a dash in front of its first line.`); } lost = false; return set(at, name, k.rest, line, indent); }
    if (k && /^(\s|$)/.test(k.rest) && k.key.split(/\s+/).length <= 3 && (indent <= f.col || !f.open)) { const near = nearest(plain(k.key), Object.keys(f.schema)); f.item?.meant.add(near); return bad(line, near ? `I don't know "${k.key}". Did you mean "${near}"?` : `I don't know "${k.key}". Here you can write: ${names(f.schema)}. If this line belongs to the text above it, join the two lines.`); }
    const open = f.open ? f.schema[f.open] : null; if (!open || !f.item || open.is === "items") { if (!lost) bad(line, `I can't tell what "${short(body)}" belongs to. Each line starts with one of these and a colon: ${names(f.schema)}.`); return; }
    const vals = f.item.vals.get(f.open) as Val[]; if (!vals.length || (open.is === "paras" && was)) add(f, line, body); else vals[vals.length - 1].text += " " + body; };
  text.replace(/^\uFEFF/, "").split(/\r?\n/).forEach((raw, i) => { take(raw, i); if (raw.trim() && !raw.trim().startsWith("#")) for (const f of frames) if (f.item) { f.item.last = i + 1; if (f.open) f.item.ends.set(f.open, i + 1); } });
  // tidy the texts, then ask for what is missing
  const finish = (x: Item, s: Schema) => { for (const [name, field] of Object.entries(s)) { const v = x.vals.get(name); if (field.is === "items") (v as Item[] | undefined)?.forEach(y => finish(y, field.of)); else if (v) for (const y of v as Val[]) if (field.is !== "pairs" || /^(["']).*\1$/s.test(y.text) && !/^"[^"]*"\s*:/.test(y.text)) y.text = unquote(y.text); if (field.need && !x.meant.has(name) && !(v as any[] | undefined)?.some(y => y instanceof Item || y.text)) note(true, file, x.line(name), x.vals.size ? `This item has no "${name}". Add a line that starts with "${name}:".` : `This item is empty. Fill it in or delete it.`); } };
  const full = root.filter(x => sheet || x.vals.size > 0 && [...x.vals.values()].some(v => v.some((y: any) => y instanceof Item || y.text))); full.forEach(x => finish(x, schema)); return full; };
/** A file with a list of items, newest first. */
export const readItems = (file: string, text: string, schema: Schema) => read(file, text, schema, false);
/** A file that is one sheet of fields. */
export const readSheet = (file: string, text: string, schema: Schema) => read(file, text, schema, true)[0];
/** The same file as plain data, to compare with what a strict YAML reader makes of it. */
export const bare = (x: Item, s: Schema): any => Object.fromEntries([...x.vals].filter(([, v]) => v.length).map(([k, v]) => { const f = s[k]; return [k, f.is === "items" ? (v as Item[]).map(y => bare(y, f.of)) : f.is === "text" ? x.text(k) : f.is === "pairs" ? x.pairs(k).map(p => p.text ? { [p.key]: p.text } : p.key) : (v as Val[]).length === 1 && f.is === "paras" ? (v as Val[])[0].text : (v as Val[]).map(y => y.text)]; }));
