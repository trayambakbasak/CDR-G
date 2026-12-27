// Use: `bun tools/danio.ts` cuts assets/plates/zebrafish-soulkeeper.jpg (Soulkeeper, public domain) into assets/art/a-danio.webp
import sharp from "sharp";
const root = `${import.meta.dir}/..`, src = `${root}/assets/plates/zebrafish-soulkeeper.jpg`;
const pts = (s: string) => s.trim().split(/\s+/).map((p) => p.split(",").map(Number));

// Outline traced by eye in source pixels, clockwise from the lower lip.
const outline = pts(`127,297 133,293.5 141,295.5 147,296 144,286 146,277 154,267.5 166,259 181,250 200,240.5 220,231.5 240,225 260,219.5 280,214.5 300,208 320,201 340,196.5 360,192.5 380,188.5 400,184.5 440,175.5 480,167.5 520,162.5 560,158.5 600,155.5 640,153.5 668,153
 681,148.5 700,142.5 718,136.5 732,132.5 752,128.5 772,125 792,123 810,123.5 821,124.5 833,129.5 845,136.5 860,143.5 868,150.5 862,153.5 851,156 845,163 841,171 842,180
 860,183 880,184.5 900,186 920,187.5 940,189 960,190 980,189.5 995,188 1005,184.5 1020,181 1040,177 1060,173 1080,168.5 1100,163.5 1120,161 1140,160.5 1160,162.5 1177,167.5 1190,176 1200,187 1202,193.5 1195,198 1189,207 1185,217 1179,228 1173,238 1167,247 1172,256 1180,264 1186,272 1189,285 1195,296 1194,303 1189,311 1184,318 1174,327 1160,334 1140,337 1124,336.5 1104,332.5 1085,325.5 1070,318 1056,312.5 1040,307.5 1020,302 1000,298.5 980,296 960,294 940,293
 932,298 933,307 920,313 916,319 927,322.5 924,329 915,336.5 900,343 898,354 886,359.5 873,369 859,375.5 845,377 830,379 815,384 800,386.5 785,384 765,383.5 745,384 725,386 711,383.5 702,375 690,367
 681,372 668,377.5 650,381 633,382 607,379.5 588,375.5 572,373.5 560,375.5 530,379 500,382 470,384.5 440,386 400,387 360,386.5 320,384.5 292,381 278,379.5 262,384 242,388 226,386 209,381 212,376 224,372.5 232,370 220,367 200,359.5 180,350 161,340 146,328 135,317.5 128,307`);

// Thin fins: their membranes are let through a little, so the olive water behind them does not ride along.
const fins: [number, string][] = [
  [0.55, `668,153 700,142 732,132 772,124 810,123 833,129 860,143 870,151 846,160 842,182 800,176 760,172 720,162`],           // dorsal
  [0.62, `1012,180 1060,171 1100,161 1140,158 1178,166 1205,192 1188,214 1166,247 1186,272 1198,300 1175,329 1140,340 1100,334 1056,314 1010,302 1036,272 1040,215`], // tail
  [0.80, `702,372 740,362 790,338 850,322 905,312 936,305 930,328 902,346 875,372 830,382 800,390 725,390`],                   // anal
  [0.75, `580,372 620,366 680,364 690,368 668,380 633,385 600,382`],                                                            // pelvic
  [0.55, `204,381 220,372 250,371 285,374 280,381 255,388 230,391`],                                                            // pectoral
];

const { width: W, height: H } = await sharp(src).metadata() as { width: number; height: number };
// Closed Catmull-Rom curve through the points, rasterised to one grey channel.
async function mask(p: number[][], blur: number) {
  const n = p.length, at = (i: number) => p[(i + n) % n];
  const d = `M${at(0)}` + p.map((_, i) => {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `C${b[0] + (c[0] - a[0]) / 8},${b[1] + (c[1] - a[1]) / 8} ${c[0] - (e[0] - b[0]) / 8},${c[1] - (e[1] - b[1]) / 8} ${c}`;
  }).join("") + "Z";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><path d="${d}" fill="#fff"/></svg>`;
  return sharp(Buffer.from(svg)).blur(blur).extractChannel(0).raw().toBuffer();
}

const body = await mask(outline, 1.6);
const thin = await Promise.all(fins.map(async ([floor, s]) => ({ floor, m: await mask(pts(s), 6) })));
const rgb = await sharp(src).removeAlpha().modulate({ brightness: 1.12 }).raw().toBuffer();
const out = Buffer.alloc(W * H * 4);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
// Printed in the two inks of the mice it stands beside, navy and cream; the stripes carry the drawing.
const inks: [number, number[]][] = [[0, [30, 26, 74]], [0.4, [86, 96, 160]], [0.72, [226, 214, 190]], [1, [255, 250, 238]]];
const ink = (v: number) => { const l = v + (v * v * (3 - 2 * v) - v) * 0.7, k = Math.max(1, inks.findIndex(([at]) => at >= l)), [a, p] = inks[k - 1], [b, q] = inks[k], t = (l - a) / (b - a); return p.map((c, i) => Math.round(c + (q[i] - c) * t)); };
const lights: number[] = []; for (let i = 0; i < W * H; i++) if (body[i] > 200) lights.push(0.3 * rgb[i * 3] + 0.59 * rgb[i * 3 + 1] + 0.11 * rgb[i * 3 + 2]);
lights.sort((a, b) => a - b); const low = lights[Math.floor(lights.length * 0.03)], high = lights[Math.floor(lights.length * 0.97)];
for (let i = 0; i < W * H; i++) {
  const [r, g, b] = [rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]];
  let a = clamp((body[i] / 255 - 0.56) * 1.35 + 0.5); // pulls the edge just inside the trace: no halo
  const light = clamp((0.3 * r + 0.6 * g + 0.1 * b - 40) / 110);
  for (const { floor, m } of thin) a *= 1 - (m[i] / 255) * (1 - floor) * (1 - light);
  out.set([...ink(clamp((0.3 * r + 0.59 * g + 0.11 * b - low) / (high - low))), Math.round(a * 255)], i * 4);
}
const png = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
const info = await sharp(png).trim({ threshold: 1 }).webp({ quality: 88, alphaQuality: 95 }).toFile(`${root}/assets/art/a-danio.webp`);
console.log(`a-danio.webp ${info.width}x${info.height} ${info.size} bytes`);
