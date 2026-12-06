// Fast pipeline (2026-11-21): the scene files of a short on the one-file-per-scene layout (src/videos/_template_scenes).
//   node scripts/scenes.mjs <name>                      re-write scenes/index.ts, the solo views and out/<name>/scenes.json
//   node scripts/scenes.mjs <name> --plan               + a STUB scenes/sNN.ts for every PLAN.md row that has no file yet
//   node scripts/scenes.mjs <name> 3:120-210:lab ...    + a stub for scene 3, frames 120-210 inclusive, place "lab"
//   node scripts/scenes.mjs <name> --clean              remove the solo views (src/videos/<name>_sNN, live/<name>_sNN.html)
// PLAN.md shot table (plan_check's): | shot | frames | place | ... ; optional columns `scene` (rows of one VO sentence
// share a scene number = one file; default: scene = shot id), `join` (cut | dissolve), `light` (day | golden | night).
// A stub is a placeholder camera on an empty stage, so the film always compiles and runs while scenes are being built.
// An existing scene file is NEVER overwritten. Solo view = src/videos/<name>_sNN/{plug,live}.ts + live/<name>_sNN.html:
// the same code with only that scene mounted, so its look and gates run while another scene's file is mid-edit.
import fs from "node:fs";
const [name, ...rest] = process.argv.slice(2), dir = `src/videos/${name}`, sd = `${dir}/scenes`;
if (!name || !fs.existsSync(`${dir}/base.ts`)) { console.error("usage: node scripts/scenes.mjs <name> [--plan | --clean | NN:a-b[:place[:light]] ...]   (a short made with new_short.mjs --scenes)"); process.exit(2); }
const pad = (n) => String(n).padStart(2, "0"), solos = () => fs.readdirSync("src/videos").filter((d) => new RegExp(`^${name}_s\\d+$`).test(d));
if (rest.includes("--clean")) {
  for (const d of solos()) { fs.rmSync(`src/videos/${d}`, { recursive: true }); fs.rmSync(`live/${d}.html`, { force: true }); }
  console.log("solo views removed"); process.exit(0);
}
// ---- which scenes (number -> its takes) ----
const want = new Map();
for (const a of rest.filter((x) => /^\d+:\d+-\d+/.test(x))) { const [n, fr, place = "plain", light = "day"] = a.split(":"), [x, y] = fr.split("-").map(Number); want.set(+n, [{ id: +n, a: x, b: y + 1, place, light, join: "cut" }]); }
if (rest.includes("--plan")) {
  let cols = null;
  for (const line of fs.readFileSync(`out/${name}/PLAN.md`, "utf8").split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) { cols = null; continue; }
    const c = line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    if (!cols) { const h = c.map((x) => x.toLowerCase()); if (h.includes("frames") && h.includes("vo")) cols = h; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    const g = (k) => c[cols.indexOf(k)] ?? "", fr = g("frames").match(/(\d+)\s*-\s*(\d+)/), id = parseInt(g("shot"), 10);
    if (!fr || !Number.isFinite(id)) continue;
    const n = parseInt(g("scene"), 10) || id, light = (g("light").match(/nightin|interior|golden|night|day/) ?? ["day"])[0];
    if (!want.has(n)) want.set(n, []);
    want.get(n).push({ id, a: +fr[1], b: +fr[2] + 1, place: g("place").toLowerCase().replace(/[^a-z0-9]+/g, "_") || "plain", light, join: /dissolve/i.test(g("join")) ? "dissolve" : "cut" });
  }
}
fs.mkdirSync(sd, { recursive: true });
for (const [n, shots] of want) {
  const f = `${sd}/s${pad(n)}.ts`; if (fs.existsSync(f)) continue;
  const A = shots[0].a, B = shots[shots.length - 1].b;
  fs.writeFileSync(f, `// Scene ${pad(n)}, frames ${A}-${B - 1}. STUB: a placeholder camera on an empty stage. Only this file is this scene's.
// Camera = recipes from ../../_fast/shots.ts (take(...)); staging from ../world MARK + ../people; own props in build().
import type { Scene } from "../../_fast/film";
import { take, framed, body } from "../../_fast/shots";
import type { World } from "../world";

export const scene: Scene<World> = {
  n: ${n},
  shots: [${shots.map((s) => `{ id: ${s.id}, a: ${s.a}, b: ${s.b}, light: "${s.light}", place: "${s.place}"${s.join === "dissolve" ? ', join: "dissolve"' : ""} }`).join(", ")}],
  cams: { ${shots.map((s) => `${s.id}: take(framed("stub", body([0, 0, 0]), { az: 20, el: 5, k: 0.5 }, null, ${s.a}, ${s.b}))`).join(", ")} },
  stage: () => {},
};
`);
  console.log(`stub ${f} (${A}-${B - 1})`);
}
// ---- the list, the solo views, scenes.json ----
const files = fs.readdirSync(sd).filter((f) => /^s\d+\.ts$/.test(f)).sort((p, q) => parseInt(p.slice(1)) - parseInt(q.slice(1)));
if (!files.length) { console.error(`no scene files in ${sd}`); process.exit(1); }
const ids = files.map((f) => f.replace(".ts", ""));
fs.writeFileSync(`${sd}/index.ts`, `// WRITTEN BY scripts/scenes.mjs (never by hand, never by a scene agent): the scene files of this short.\n${ids.map((s) => `import { scene as ${s} } from "./${s}";`).join("\n")}\n\nexport const SCENES = [${ids.join(", ")}];\n`);
const json = {};
for (const s of ids) {
  const src = fs.readFileSync(`${sd}/${s}.ts`, "utf8"), fr = [...src.matchAll(/\ba:\s*(\d+),\s*b:\s*(\d+)/g)];
  json[s] = fr.length ? [Math.min(...fr.map((m) => +m[1])), Math.max(...fr.map((m) => +m[2])) - 1] : null;
  const solo = `src/videos/${name}_${s}`; fs.mkdirSync(solo, { recursive: true });
  fs.writeFileSync(`${solo}/plug.ts`, `// SOLO VIEW of ${name} scene ${s} (written by scripts/scenes.mjs): the same code with only this scene mounted.\nimport { makeFilm } from "../_fast/film";\nimport { scene } from "../${name}/scenes/${s}";\nimport { base } from "../${name}/base";\n\nexport const { STORY, SOLIDS, airOf, floorOf, FRAMED, FACE, ROWS } = makeFilm([scene], base, true);\n`);
  fs.writeFileSync(`${solo}/live.ts`, `import { mountLive } from "../../engine/live";\nimport { STORY } from "./plug";\nimport { preload } from "../${name}/base";\n\nmountLive(STORY, { preload });\n`);
}
const page = (n) => `<!doctype html>\n<!-- ${n} in VideoHub's live preview (window.renderOut(t) + window.READY, src/engine/live.ts); bundle out/live/${n}.js = node scripts/live.mjs ${n}; ?animatic=${name} shows the VO line + shot number -->\n<html><head><meta charset="utf-8"><title>${n} live</title>\n<style>html,body{margin:0;background:#000;overflow:hidden}canvas{display:block;width:1080px;height:1920px}</style>\n<script>window.STATIC_BASE = "../public/";</script>\n</head><body>\n<svg width="0" height="0" style="position:absolute"><filter id="whip" x="-10%" y="-6%" width="120%" height="112%"><feGaussianBlur stdDeviation="0 0" /></filter></svg>\n<script type="module" src="../out/live/${n}.js"></script>\n</body></html>\n`;
for (const n of [name, ...ids.map((s) => `${name}_${s}`)]) if (!fs.existsSync(`live/${n}.html`)) fs.writeFileSync(`live/${n}.html`, page(n));
fs.mkdirSync(`out/${name}`, { recursive: true }); fs.writeFileSync(`out/${name}/scenes.json`, JSON.stringify(json, null, 1));
console.log(`${name}: ${ids.length} scene files -> ${sd}/index.ts, ${ids.length} solo views, out/${name}/scenes.json`);
