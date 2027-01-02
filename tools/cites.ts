// bun tools/cites.ts   Reads the citation numbers from the public Google Scholar profile into src/data/citations.json.
// GitHub runs it every morning (.github/workflows/citations.yml). It writes only when a number or the month has changed. If the page cannot be read, or its numbers
// cannot be right, the last good ones stay, still dated with their own month. It fails, and the run turns red, once that month is behind the present one.
import { readFileSync, writeFileSync } from "node:fs";
export type Cites = { url: string; read: string; total: number; h: number; i10: number; first: number; years: number[] };
const root = new URL("../", import.meta.url).pathname, file = root + "src/data/citations.json";

/** The numbers on a profile page. A year without citations has a label and no bar, so each bar goes to the year it stands over. */
export const parse = (html: string, name: string): Omit<Cites, "url" | "read"> => {
  const who = html.match(/id="gsc_prf_in"[^>]*>([^<]*)/)?.[1]; if (!who) throw new Error("this is not a profile page"); if (!who.includes(name)) throw new Error(`this is the profile of ${who}`);
  const all = [...html.matchAll(/class="gsc_rsb_std">(\d+)</g)].map(m => +m[1]); if (all.length !== 6) throw new Error("the table of numbers is not where it was");
  const labels = [...html.matchAll(/class="gsc_g_t" style="right:(\d+)px">(\d{4})</g)].map(m => ({ at: +m[1], year: +m[2], n: 0 })), bars = [...html.matchAll(/class="gsc_g_a" style="right:(\d+)px[^>]*><span class="gsc_g_al">(\d+)</g)];
  if (labels.length < 2 || !bars.length) throw new Error("the chart of years is not where it was");
  for (const [, at, n] of bars) labels.reduce((a, b) => Math.abs(b.at - +at) < Math.abs(a.at - +at) ? b : a).n += +n;
  labels.sort((a, b) => a.year - b.year); if (labels.some((l, i) => l.year !== labels[0].year + i)) throw new Error("a year is missing from the chart");
  return { total: all[0], h: all[2], i10: all[4], first: labels[0].year, years: labels.map(l => l.n) };
};

/** Says what is wrong with new numbers, beside the ones on the site. */
export const doubt = (now: Omit<Cites, "url" | "read">, had: Cites): string => {
  const sum = now.years.reduce((a, b) => a + b, 0);
  return now.total < had.total * .95 ? `the total fell from ${had.total} to ${now.total}` : now.total > had.total * 1.15 ? `the total rose from ${had.total} to ${now.total}` : now.h * now.h > now.total ? `an h-index of ${now.h} needs more than ${now.total} citations` : now.h < had.h - 2 ? `the h-index fell from ${had.h} to ${now.h}` : now.h >= 10 && now.i10 < now.h ? `the i10-index, ${now.i10}, is below the h-index, ${now.h}` : sum > now.total || sum < now.total * .85 ? `the years add up to ${sum} of ${now.total}` : now.first > had.first || now.years.length < had.years.length ? "years have gone from the chart" : "";
};

/** Reads the profile page. Google Scholar turns away a share of the calls that come from GitHub's machines, so a refused call is tried twice more, spaced out. */
export const fetchProfile = async (url: string, waits = [0, 45_000, 150_000], pause = (ms: number) => Bun.sleep(ms)): Promise<string> => {
  let last = "it was not tried";
  for (const wait of waits) {
    if (wait) await pause(wait);
    try { const r = await fetch(url, { headers: { "user-agent": "citation-reader/1.0", "accept-language": "en" }, signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`Google Scholar answered ${r.status}`); return await r.text(); }
    catch (e: any) { last = e.message; }
  }
  throw new Error(last);
};

export const month = (d: Date) => d.toLocaleString("en", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
/** Whole months between the month on the site and today. */
export const age = (read: string, d: Date) => { const r = new Date(`1 ${read} UTC`), n = new Date(`1 ${month(d)} UTC`); return (n.getUTCFullYear() - r.getUTCFullYear()) * 12 + n.getUTCMonth() - r.getUTCMonth(); };
export const text = (c: Cites) => JSON.stringify({ ...c, years: 0 }, null, 1).replace('"years": 0', `"years": [${c.years.join(", ")}]`) + "\n";

if (import.meta.main) {
  const old = readFileSync(file, "utf8"), had: Cites = JSON.parse(old), lab = JSON.parse(readFileSync(root + "src/data/lab.json", "utf8")), today = new Date();
  try {
    const now = parse(await fetchProfile(had.url), lab.pi.split(" ").at(-1)), wrong = doubt(now, had); if (wrong) throw new Error(`${wrong}; if that is right, change src/data/citations.json by hand once`);
    const next = text({ url: had.url, read: month(today), ...now }); if (next !== old) writeFileSync(file, next);
    console.log(`${next === old ? "No change" : "Changed"}: ${now.total} citations, h-index ${now.h}, i10-index ${now.i10}, ${now.years.at(-1)} in ${now.first + now.years.length - 1}`);
  } catch (e: any) {
    const late = age(had.read, today) >= 1; console.log(`::${late ? "error" : "warning"}::The numbers of ${had.read} stay: ${e.message}`); if (late) process.exit(1);
  }
}
