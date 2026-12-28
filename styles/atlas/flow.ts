// Lab life: a bundle of fine engraved lines sweeps behind the top of the page, where its colour turns to white.
// Drawn once, when the site is built, as plain vectors: nothing to load and nothing to run.
type P = [number, number]; const f = (n: number) => String(Math.round(n * 10) / 10);
/** A smooth curve through points, as a path. */
const curve = (p: P[]) => p.slice(0, -1).reduce((d, b, i) => { const a = p[i - 1] ?? b, c = p[i + 1], e = p[i + 2] ?? c; return d + `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; }, `M${f(p[0][0])} ${f(p[0][1])}`);
/** The same curve moved sideways; apart says how far at each point, so the lines draw together and open up again. */
const beside = (p: P[], k: number, apart: (u: number) => number): P[] => p.map(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = k * apart(i / (p.length - 1)) * (b[0] > a[0] ? 1 : -1); return [x - (b[1] - a[1]) / l * d, y + (b[0] - a[0]) / l * d]; });
/** One bundle on a sheet w by h. The colour fills everything below its middle line. */
const sheet = (cls: string, w: number, h: number, p: P[], lines: number, apart: (u: number) => number) => { const mid = curve(p), n = (lines - 1) / 2; return `<svg class="flow ${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path class="ground" d="${mid}V${h + 30}H${f(p[0][0])}Z"/><g>${Array.from({ length: lines }, (_, i) => `<path d="${curve(beside(p, i - n, apart))}" stroke-width="${(.8 + 1.1 * Math.abs(Math.sin(i * 1.9 + 1))).toFixed(1)}"/>`).join("")}</g></svg>`; };
const open = (near: number, far: number) => (u: number) => near + (far - near) * Math.abs(2 * u - 1) ** 2.2;
/** The one bundle at the top of the page: one drawing for wide screens, one for phones. */
export const flow = sheet("wide", 1470, 537, [[1720, 22], [1500, 34], [1300, 58], [1060, 108], [820, 190], [560, 300], [280, 396], [-30, 446], [-240, 470]], 15, open(6.5, 9)) + sheet("slim", 390, 360, [[480, 14], [410, 30], [345, 52], [275, 104], [200, 172], [110, 240], [-20, 296], [-90, 322]], 10, open(5.5, 6.5));
/** People: the frame round every alumnus, a band of woven lines like the seal on an old plate. The same for everyone. */
const ring = (turn: number) => Array.from({ length: 217 }, (_, i) => { const a = i / 216 * 2 * Math.PI, r = 54.2 + 4.6 * Math.cos(12 * a + turn); return `${f(60 + r * Math.cos(a))} ${f(60 + r * Math.sin(a))}`; }).join("L");
export const seal = `<svg viewBox="0 0 120 120" aria-hidden="true">${Array.from({ length: 6 }, (_, k) => `<path d="M${ring(k * Math.PI / 3)}Z"/>`).join("")}</svg>`;
