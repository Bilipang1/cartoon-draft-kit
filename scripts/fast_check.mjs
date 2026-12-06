// FAST PLAN CHECK (fast pipeline, 2026-11-21): the limits a PLAN.md must keep so its scenes can be built in parallel.
//   node scripts/fast_check.mjs <short>      -> out/<short>/fast_check.txt, exit 1 = FAIL. Plan-level only, needs no code.
// Run it next to plan_check.mjs (which checks the same table against the VO, the storyboard and the solids).
// The shot table needs these columns: | shot | frames | place | VO | on screen | camera | action | join | board |
//   (optional: scene = rows of one VO sentence that share one file; light = day | golden | night | interior | nightin).
// FAIL: ROWS     more than 16 rows, or a VO sentence spread over more than 2 rows (bunker had 40 rows: 12 h of building)
//       NORECIPE a camera cell that does not START with ONE recipe name of src/videos/_fast/shots.ts (a second / third
//                recipe after " > " is allowed; "claim: <why no recipe fits>" is the last resort)
//       NONAME   an `on screen` cell with no backticked code name (what bugcheck SHOWN must find in the picture)
//       NOJOIN   a row whose join cell is not cut | dissolve | pose: <pos x,y,z look x,y,z fov n> (how it meets the row before)
//       SIDESECTION the flat side view more than once, twice in a row, or on the last row
//       LENGTH   a scene under 30 or over 240 frames
// JUDGE: NOHERO  no `hero` row in ## Solids (nothing the story is about gets a real model)
//        SAMEREC the same recipe on two rows in a row (the same angle twice)
//        CLAIMS  more than 2 rows with claim (the library lacks something: say what)
import fs from "node:fs";
const name = process.argv[2], planPath = `out/${name}/PLAN.md`;
if (!name || !/^[a-z][a-z0-9]*$/.test(name) || !fs.existsSync(planPath)) { console.error("usage: node scripts/fast_check.mjs <short>   (needs out/<short>/PLAN.md)"); process.exit(2); }
const RECIPES = [...fs.readFileSync("src/videos/_fast/shots.ts", "utf8").match(/export const RECIPES = \[([^\]]+)\]/)[1].matchAll(/"(\w+)"/g)].map((m) => m[1]).concat(["framed"]);
const plan = fs.readFileSync(planPath, "utf8"), rows = []; let cols = null;
for (const line of plan.split(/\r?\n/)) {
  if (!line.trim().startsWith("|")) { cols = null; continue; }
  const c = line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
  if (!cols) { const h = c.map((x) => x.toLowerCase()); if (h.includes("frames") && h.includes("vo")) cols = h; continue; }
  if (c.every((x) => /^:?-+:?$/.test(x))) continue;
  const g = (k) => c[cols.indexOf(k)] ?? "", fr = g("frames").match(/(\d+)\s*-\s*(\d+)/);
  rows.push({ shot: g("shot"), a: fr ? +fr[1] : NaN, b: fr ? +fr[2] : NaN, on: g("on screen"), cam: g("camera"), join: g("join"), scene: g("scene") || g("shot") });
}
const fail = [], judge = [];
if (!rows.length) fail.push("ROWS     no shot table found (| shot | frames | place | VO | on screen | camera | action | join | board |)");
if (rows.length > 16) fail.push(`ROWS     ${rows.length} rows: at most 16 (one per VO sentence, two at most)`);
if (fs.existsSync(`public/${name}/words.json`)) {
  const words = JSON.parse(fs.readFileSync(`public/${name}/words.json`, "utf8")), sents = [];
  for (const w of words) { const l = sents[sents.length - 1]; if (!l || l.done) sents.push({ a: Math.round(w.s * 30), b: Math.round(w.e * 30), text: w.w, done: false }); else { l.text += " " + w.w; l.b = Math.round(w.e * 30); } sents[sents.length - 1].done = /[.?!]["”']?$/.test(w.w); }
  for (const s of sents) { const n = rows.filter((r) => r.a < s.b - 6 && r.b > s.a + 6).length; if (n > 2) fail.push(`ROWS     "${s.text.slice(0, 50)}" (f${s.a}-${s.b}) is spread over ${n} rows: 2 at most`); }
}
const recOf = (r) => (r.cam.replace(/[`*]/g, "").trim().match(/^(claim|[A-Za-z]+)/) ?? [])[1];
rows.forEach((r, i) => {
  const rec = recOf(r);
  if (!rec || !(rec === "claim" || RECIPES.includes(rec))) fail.push(`NORECIPE shot ${r.shot}: camera "${r.cam.slice(0, 40)}" starts with no recipe (${RECIPES.join(", ")})`);
  if (!/`[^`]+`/.test(r.on)) fail.push(`NONAME   shot ${r.shot}: \`on screen\` names nothing in backticks`);
  if (i && !/^(cut|dissolve|pose\s*:)/i.test(r.join)) fail.push(`NOJOIN   shot ${r.shot}: join "${r.join.slice(0, 30)}" is not cut | dissolve | pose: <numbers>`);
  if (!(r.b - r.a + 1 >= 30 && r.b - r.a + 1 <= 240)) fail.push(`LENGTH   shot ${r.shot}: ${r.b - r.a + 1} frames (30-240)`);
  if (i && rec && rec === recOf(rows[i - 1])) (rec === "sideSection" ? fail : judge).push(`${rec === "sideSection" ? "SIDESECTION" : "SAMEREC "} shots ${rows[i - 1].shot} > ${r.shot}: ${rec} twice in a row`);
});
const side = rows.filter((r) => recOf(r) === "sideSection");
if (side.length > 1) fail.push(`SIDESECTION ${side.length} rows use the flat side view (${side.map((r) => r.shot).join(", ")}): once a film`);
if (rows.length && recOf(rows[rows.length - 1]) === "sideSection") fail.push("SIDESECTION the film ends on the flat side view");
if (rows.filter((r) => recOf(r) === "claim").length > 2) judge.push(`CLAIMS   ${rows.filter((r) => recOf(r) === "claim").length} rows have no recipe: say in ## Notes what the library lacks`);
if (!/\|\s*hero\b/i.test((plan.split(/^## Solids.*$/mi)[1] ?? "").split(/^## /m)[0])) judge.push("NOHERO   no `hero` row in ## Solids: which prop is the story about?");
const out = [`fast_check ${name}: ${rows.length} rows`, "FAIL:", ...(fail.length ? fail.map((x) => "  " + x) : ["  none"]), "JUDGE:", ...(judge.length ? judge.map((x) => "  " + x) : ["  none"]), fail.length ? `RESULT: FAIL (${fail.length})` : "RESULT: PASS"];
console.log(out.join("\n")); fs.writeFileSync(`out/${name}/fast_check.txt`, out.join("\n") + "\n"); process.exit(fail.length ? 1 : 0);
