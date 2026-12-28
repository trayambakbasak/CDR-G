// The lab's own published figures, exactly as printed. Usage: bun tools/figures.ts   (reads assets/plates/paper*.png, writes assets/fig/)
// A whole figure, or one whole panel with its letter. Nothing is recoloured, cut out, relabelled or redrawn. Each figure's licence is named beside it (lic in content/research.json); one under a no-derivatives licence is always shown whole.
import sharp from "sharp"; import { mkdirSync } from "node:fs"; const root = new URL("../assets/", import.meta.url).pathname; mkdirSync(root + "fig", { recursive: true });
const jobs: [from: string, to: string, panel?: [left: number, top: number, width: number, height: number]][] = [
  ["paper60-fig1", "fibril-collagen", [0, 0, 1030, 592]], // the same paper, Fig. 1A
  ["paper60-fig1", "lysine-steps", [0, 1075, 2056, 566]], // Journal of Biological Chemistry 2026 (113259), Fig. 1C
  ["paper60-fig3", "enzyme-complex"], // Journal of Biological Chemistry 2026 (113259), Fig. 3
  ["paper55-fig1", "two-helices", [0, 1812, 2205, 1067]], // Biochemical Journal 2026, Fig. 1C
  ["paper53-fig1", "heart-kidney"], // Physiological Reports 2025, Fig. 1
  ["paper53-fig2", "patients", [640, 770, 754, 621]], // Physiological Reports 2025, Fig. 2D
  ["paper61-fig5d", "two-animals"], // AJP-Cell Physiology 2026, Fig. 5D, CC BY-NC
  ["paper61-fig1def", "day-by-day"], ["paper61-fig1de", "thirty-days"], // AJP-Cell Physiology 2026, Fig. 1D, E and F; phones show D and E. CC BY-NC
  ["paper61-fig1b", "heart-weakens"], ["paper61-fig2d", "how-fast"], ["paper61-fig2c", "same-end"], // the same paper, Fig. 1B, 2D and 2C
  /* the same panel's photographs on their own, for the News card on Home, which writes the day under each */
  ...([[0, 107, 87], [3, 596, 87], [8, 95, 514], [18, 595, 514], [30, 97, 932]] as const).map(([d, x, y]) => ["paper61-fig1de", `day-${d}`, [x + 2, y + 2, 426, 318]] as [string, string, [number, number, number, number]]),
  ["paper51-fig1", "two-scars"], // AJP-Cell Physiology 2025, Fig. 1, whole, CC BY-NC-ND
  ["paper51-fig3", "collagen-made"], // AJP-Cell Physiology 2025, Fig. 3, whole, CC BY-NC-ND
  ["paper54-fig1", "blood-study"] ]; // AJP-Heart and Circulatory Physiology 2025, Fig. 1
await Promise.all(jobs.map(async ([from, to, p]) => { let s = sharp(`${root}plates/${from}.png`).flatten({ background: "#fff" }); if (p) s = s.extract({ left: p[0], top: p[1], width: p[2], height: p[3] }); const i = await s.webp({ quality: 94, effort: 6 }).toFile(`${root}fig/${to}.webp`); console.log(to, `${i.width}x${i.height}`, `${(i.size / 1024).toFixed(0)} KB`); }));
