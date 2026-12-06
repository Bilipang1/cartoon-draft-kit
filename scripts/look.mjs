// THE LOOK (pipeline v2, 2026-11-20, user: "frame grabs only from the live preview from VideoHub, use all the frames"):
// grabs EVERY frame of a range from the page the user watches in VideoHub, runs the pixel pass on all of them
// (scripts/lookpix.py: flicker, pops, white-outs, frozen runs) and tiles every 3rd frame into labelled sheets for the eyes
// (user 2026-11-20: every 3rd, fewer tokens; what lasts under 3 frames is a flicker or a pop = the pixel pass's job).
// LOOK_STEP=1 puts every frame on the sheets. No Remotion render.
//   node scripts/look.mjs <name> <from> <to>
// Page: the short's own VideoHub project ../VideoHub/films/<name>/index.html (or HUB_DIR=<folder>) when it exists, else
// cartoon-short's live/<name>.html (the page VideoHub serves for shorts without their own project).
// Out: out/<name>/look/<from>-<to>/fNNNN.jpg (270 x 480, all frames), sheets/sheet_fAAAA-fBBBB.jpg (24 tiles each), LOOK.txt.
// Exit 1 = the bundle is older than the code (you would be looking at an old picture): rebuild it first.
// Whoever runs it READS every sheet (and opens the full frame fNNNN.jpg where a tile looks off) before saying a word
// about those frames. No render lock (user 2026-11-21: never wait for Blender to look at frames).
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [name, a, b] = process.argv.slice(2);
if (!name || !(Number(b) >= Number(a))) { console.error("usage: node scripts/look.mjs <name> <from> <to>"); process.exit(2); }
const hub = process.env.HUB_DIR ?? `../VideoHub/films/${name}`, own = fs.existsSync(path.join(hub, "index.html"));
const bundle = own ? path.join(hub, `${name}.js`) : `out/live/${name}.js`;
if (!fs.existsSync(bundle)) { console.error(`look: no bundle ${bundle}`); process.exit(1); }
const newest = (dir) => Math.max(0, ...fs.readdirSync(dir).filter((f) => /\.tsx?$/.test(f)).map((f) => fs.statSync(path.join(dir, f)).mtimeMs));
const code = Math.max(newest(`src/videos/${name}`), newest("src/engine"));
if (code > fs.statSync(bundle).mtimeMs) {
  console.error(`look: STALE bundle (${bundle} is older than the code). Rebuild: ${own ? `LIVE_OUT=${bundle.replaceAll("\\", "/")} ` : ""}node scripts/live.mjs ${name}`);
  process.exit(1);
}
const dir = `out/${name}/look/${a}-${b}`, sheets = `${dir}/sheets`;
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(sheets, { recursive: true });
const run = (cmd, args, env) => { const r = spawnSync(cmd, args, { stdio: "inherit", env: { ...process.env, ...env } }); if (r.status) process.exit(r.status); };
console.log(`look ${name} f${a}-${b}: page ${own ? hub + "/index.html" : `live/${name}.html`}`);
run("node", ["scripts/livegrab.mjs", name, dir, `${a}-${b}:1`, "0.25"], own ? { LIVE_DIR: hub } : {});
const step = process.env.LOOK_STEP ?? "3";
run("python", ["scripts/sheet.py", dir, `${sheets}/sheet.jpg`, "8", "24", step]);
run("python", ["scripts/lookpix.py", dir]);
console.log(`READ every sheet in ${sheets} (${fs.readdirSync(sheets).length}, 1 frame in ${step} on them; the pixel pass read every frame); flags in ${dir}/LOOK.txt\n\n${fs.readFileSync("scripts/look_checklist.txt", "utf8")}`);
