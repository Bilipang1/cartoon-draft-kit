// Pudding lens check (PLAN_v3 F1/F2/F4): walks every frame of the PuddingFull timeline WITHOUT rendering and flags
//  NEAR  a card closer than 2.2 m whose head is cut by the frame edge (body without head) or that is < 1.0 m (pass-through)
//  EMPTY no card's torso inside the frame (ok for marked scenery takes: pass their ids as argv[2], comma list)
// r3 (2026-11-11, AUDIT_r2): also headcut at any distance < 8 m, body taller than the frame, back views, tiny + edge subjects.
// Usage: node scripts/pudding_lenscheck.mjs [scenery_ids] [face_ids] [wide_ids]   (bundles full.ts with esbuild, stubs the DOM)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const out = "out/pudding/lenscheck.cjs";
execSync(`npx esbuild ${process.env.LC_SRC ?? "src/videos/pudding/full.ts"} --bundle --platform=node --format=cjs --external:three --log-level=error --outfile=${out}`, { stdio: "inherit" });
const ctx = new Proxy(function () {}, { get: (t, k) => (k === "canvas" ? { width: 1, height: 1 } : ctx), apply: () => ctx, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 1, height: 1, toDataURL: () => "" }) };
globalThis.window = globalThis; globalThis.Image = function () {};
const THREE = require("three");
const m = require("../" + out);
const scenery = new Set((process.argv[2] ?? "").split(",").filter(Boolean));
const face = new Set((process.argv[3] ?? "").split(",").filter(Boolean)); // takes allowed to fill the frame with a face
const wide = new Set((process.argv[4] ?? "").split(",").filter(Boolean)); // aerials / establishing takes (tiny people ok)
const story = m.makeFull((f) => m.layersAt(f)[0].ti);
const asp = 1080 / 1920, issues = [];
let run = null;
const flush = () => { if (run) { issues.push(run); run = null; } };
for (let f = 0; f < m.FULL_FRAMES; f++) {
  const S = story.at(f), v = S.v, id = m.FULL_TAKES[m.layersAt(f)[0].ti].id;
  const cam = new THREE.PerspectiveCamera(v.fov, asp, 0.05, 2000); cam.position.set(...v.pos); cam.lookAt(...v.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
  const st = S.stage ? S.stage({ pos: cam.position.clone(), right, sun: new THREE.Vector3(0, 1, 0), light: v.light }) : { places: [] };
  const ndc = (x, y, z) => new THREE.Vector3(x, y, z).project(cam);
  const inF = (p) => p.z < 1 && Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1;
  let seen = 0; const bad = []; let big = null; // big = the largest card in frame
  for (const p of st.places) {
    const sc = p.scale ?? 1, d = cam.position.distanceTo(new THREE.Vector3(p.x, p.y + 1.0 * sc, p.z));
    const head = ndc(p.x, p.y + 1.78 * sc, p.z) /* top of the head */, hc = ndc(p.x, p.y + 1.55 * sc, p.z), torso = ndc(p.x, p.y + 1.0 * sc, p.z), feet = ndc(p.x, p.y, p.z);
    const who = p.key.split("|")[1], span = (head.y - feet.y) / 2; // frame heights, feet to crown
    if (inF(torso)) { seen++; if (!big || span > big.span) big = { who, span, hc, back: (() => { try { return Math.abs(JSON.parse(p.key.slice(p.key.indexOf("{"))).turn ?? 0) > 115; } catch { return false; } })() }; }
    if (d < 1.0 && torso.z < 1) bad.push(`${who} ${d.toFixed(1)}m pass`);
    else if (inF(torso) && d < 8 && (head.y > 1 || Math.abs(hc.x) > 1)) bad.push(`${who} ${d.toFixed(1)}m headcut`);
    else if (inF(torso) && span > 1.05 && !face.has(id)) bad.push(`${who} body>frame`);
  }
  for (const d of S.drives ?? []) if (inF(ndc(d.at[0], d.at[1] + 0.8, d.at[2]))) seen++; // cars are subjects
  if (S.plane && inF(ndc(...S.plane.at))) seen++;
  if (big && !bad.length) {
    if (big.back && big.span > 0.25) bad.push(`${big.who} back`);
    else if (big.span < 0.14 && !wide.has(id) && !(S.drives ?? []).length) bad.push(`${big.who} tiny`);
    else if (Math.abs(big.hc.x) > 0.82) bad.push(`${big.who} edge`);
  }
  const tag = bad.length ? "NEAR " + bad.join(", ") : !seen && !scenery.has(id) ? "EMPTY" : null;
  if (tag && run && run.tag === tag && run.b === f - 1) run.b = f;
  else { flush(); if (tag) run = { id, a: f, b: f, tag }; }
}
flush();
for (const r of issues) console.log(`${r.id.padEnd(5)} ${String(r.a).padStart(4)}-${String(r.b).padEnd(4)} ${r.tag}`);
console.log(`${issues.length} runs, ${issues.reduce((s, r) => s + r.b - r.a + 1, 0)} frames flagged`);
