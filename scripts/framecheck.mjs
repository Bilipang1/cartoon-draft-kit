// FRAMING GATE for the tall frame (fast pipeline, 2026-11-21), no render:
//   node scripts/framecheck.mjs <short> [--from N] [--to N]     -> out/<short>/framecheck.txt, exit 1 = FAIL
//   node scripts/framecheck.mjs <short> --span                  prints "SPAN a b": the first and last frame its takes cover (scripts/scene.mjs)
//   node scripts/framecheck.mjs --selftest                      the lens maths here against a real THREE camera set up as engine/world.ts does
// Every take built with src/videos/_fast/shots.ts take(...) carries the SUBJECT it promises (a box) and how big it must
// be. This re-measures the promise on every frame of the real timeline (after key blends and kicks):
//   SMALL    the subject fills less of the frame height than its recipe's minimum (the bunker hook: a plane as a thin band)
//   TOPBAND  the subject reaches into the top 8 % (the VO / caption band)
//   CUT      the subject is cut by a frame edge (sides allowed where the recipe says so)
//   BEHIND   part of the subject is at or behind the lens
//   NOSUBJECT a take where under 70 % of the frames name a subject (a hand camera without claim())
// A run under 3 frames is ignored; the first 12 f of a recipe that blends in from the one before are not measured.
// camcheck knows the CAST; this knows the OBJECT a line is about. Neither sees the picture: the look does.
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url), root = process.cwd(), args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i < 0 ? undefined : args[i + 1]; };
const self = args.includes("--selftest"), name = self ? "_selftest" : args[0];
if (!self && (!name || !/^_?[a-z][a-z0-9_]*$/.test(name) || !fs.existsSync(`src/videos/${name}/plug.ts`))) { console.error("usage: node scripts/framecheck.mjs <short> [--from N] [--to N] | --selftest"); process.exit(2); }
fs.mkdirSync("out/framecheck", { recursive: true });
fs.writeFileSync(`out/framecheck/${name}.entry.ts`, `export * as SH from "../../src/videos/_fast/shots";\n${self ? "" : `export * as PLUG from "../../src/videos/${name}/plug";\nexport { setPlug } from "../../src/engine/plug";\n`}`);
execSync(`npx esbuild out/framecheck/${name}.entry.ts --bundle --platform=node --format=cjs --external:three --loader:.json=json --log-level=error --outfile=out/framecheck/${name}.cjs`, { stdio: "inherit" });
const ctx = new Proxy(function () {}, { get: (t, k) => (k === "canvas" ? { width: 1, height: 1 } : ctx), apply: () => ctx, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 1, height: 1, toDataURL: () => "" }) };
globalThis.window = globalThis; globalThis.Image = function () {};
const m = require(root + `/out/framecheck/${name}.cjs`), SH = m.SH;

if (self) { // project() vs engine/world.ts update(): the same camera built with three
  const THREE = require(root + "/node_modules/three"); let worst = 0, n = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  for (let i = 0; i < 4000; i++) {
    const c = { pos: [rnd(-30, 30), rnd(0.2, 60), rnd(-30, 30)], look: [rnd(-30, 30), rnd(-5, 40), rnd(-30, 30)], fov: rnd(30, 70) }, p = [rnd(-40, 40), rnd(-5, 50), rnd(-40, 40)];
    const cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.1, 1500), dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], hz = Math.hypot(dx, dz) || 1e-6;
    const pitch = Math.atan2(dy, hz), SM = (35 * Math.PI) / 180, tilt = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - SM), shift = pitch - tilt;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.pos[0] + dx, c.pos[1] + hz * Math.tan(tilt), c.pos[2] + dz); cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[9] = Math.tan(shift) / Math.tan((c.fov * Math.PI) / 360) - 0.16; cam.updateMatrixWorld();
    const [x, y, z] = SH.project(c, p); if (z < 0.5) continue;
    const q = new THREE.Vector3(...p).project(cam); worst = Math.max(worst, Math.abs(q.x - x), Math.abs(q.y - y)); n++;
  }
  // the solver: a box asked for at k lands at k, under the band, whole
  let bad = 0;
  for (let i = 0; i < 400; i++) {
    const b = { c: [rnd(-5, 5), rnd(0, 20), rnd(-5, 5)], s: [rnd(0.2, 3), rnd(0.3, 8), rnd(0.2, 3)] }, v = { az: rnd(-180, 180), el: rnd(-40, 60), k: rnd(0.15, 0.8) };
    const B = SH.bounds(SH.fit(b, v), b); if (B.behind || B.y1 > SH.TOP + 0.005 || B.y0 < -1.005 || B.x0 < -1.005 || B.x1 > 1.005 || B.h > v.k + 0.005 || (B.h < v.k - 0.01 && B.w < 0.91)) bad++;
  }
  console.log(`selftest: project() vs THREE on ${n} points, worst ndc error ${worst.toExponential(2)}; fit() ${400 - bad}/400 boxes land as asked`);
  console.log(worst < 1e-6 && !bad ? "RESULT: PASS" : "RESULT: FAIL"); process.exit(worst < 1e-6 && !bad ? 0 : 1);
}

const P = m.PLUG.STORY, FR = m.PLUG.FRAMED ?? []; m.setPlug(P);
if (args.includes("--span")) { console.log(`SPAN ${Math.min(...P.SHOTS.map((s) => s.a))} ${Math.max(...P.SHOTS.map((s) => s.b)) - 1}`); process.exit(0); }
const F0 = Math.max(0, +(opt("--from") ?? 0)), F1 = Math.min(P.TOTAL, +(opt("--to") ?? P.TOTAL));
const fail = [], info = [], runs = new Map();
const flush = (k, r) => { const [kind, id, rn] = k.split("|"); if (r.b - r.a + 1 >= 3) fail.push(`${kind.padEnd(8)} shot ${id} f${r.a}-${r.b} (${rn}): ${r.fmt(r.worst)}`); };
const hit = (kind, id, f, why) => { const k = `${kind}|${id}|${why.name}`, r = runs.get(k); if (r && f - r.b <= 1) { r.b = f; r.worst = why.worse(r.worst, why.v); } else { if (r) flush(k, r); runs.set(k, { a: f, b: f, worst: why.v, fmt: why.fmt }); } };
const pc = (x) => (100 * x).toFixed(0) + " %";
for (const sh of P.SHOTS) {
  const a = Math.max(sh.a, F0), b = Math.min(sh.b, F1); if (b <= a) continue;
  const recs = FR.filter((x) => x.id === sh.id).map((x) => x.rec).sort((p, q) => p.a - q.a); let named = 0, minH = 1;
  for (let f = a; f < b; f++) {
    let k = -1; for (let i = 0; i < recs.length; i++) if (f >= recs[i].a && f < recs[i].b) k = i;
    if (k < 0) continue;
    const rec = recs[k]; named++;
    if (f >= (rec.until ?? rec.b) || (k > 0 && f < rec.a + 12)) continue;
    const B = SH.bounds(P.tl.camAt(sh.id, f), rec.box(f));
    if (B.behind) { hit("BEHIND", sh.id, f, { name: rec.name, v: 0, worse: () => 0, fmt: () => "part of the subject is behind the lens" }); continue; }
    if (f >= (rec.from ?? rec.a)) minH = Math.min(minH, B.h);
    if (f >= (rec.from ?? rec.a) && B.h < rec.min - 0.005) hit("SMALL", sh.id, f, { name: rec.name, v: B.h, worse: Math.min, fmt: (v) => `the subject fills ${pc(v)} of the frame height, its recipe promises ${pc(rec.min)}` });
    if (B.y1 > SH.TOP + 0.01) hit("TOPBAND", sh.id, f, { name: rec.name, v: B.y1, worse: Math.max, fmt: (v) => `the subject's top is ${pc((1 - v) / 2)} from the frame top (the top 8 % is the VO band)` });
    const over = Math.max(-1 - B.y0, rec.sides ? 0 : Math.max(-1 - B.x0, B.x1 - 1));
    if (over > 0.01) hit("CUT", sh.id, f, { name: rec.name, v: over, worse: Math.max, fmt: (v) => `the subject runs ${pc(v / 2)} of the frame past an edge` });
  }
  if (named / (b - a) < 0.7) fail.push(`NOSUBJECT shot ${sh.id} f${a}-${b - 1}: ${pc(named / (b - a))} of its frames name a subject (build the camera with take(<recipe>) or claim())`);
  else info.push(`shot ${String(sh.id).padStart(3)} f${a}-${b - 1}: ${recs.map((r) => r.name).join(" > ")}; subject >= ${pc(minH)} of the frame height`);
}
for (const [k, r] of runs) flush(k, r);
const out = [`framecheck ${name} f${F0}-${F1 - 1}: ${P.SHOTS.length} takes, ${FR.length} recipes`, "FAIL:", ...(fail.length ? fail.map((x) => "  " + x) : ["  none"]), "TAKES:", ...info.map((x) => "  " + x), ...((m.PLUG.FACE ?? []).length ? [`FACE: ${m.PLUG.FACE.join(",")}`] : []),
  fail.length ? `RESULT: FAIL (${fail.length})` : "RESULT: PASS (the subject boxes are framed as promised; this says nothing about how the picture looks)"];
console.log(out.join("\n")); fs.mkdirSync(`out/${name}`, { recursive: true }); fs.writeFileSync(`out/${name}/framecheck.txt`, out.join("\n") + "\n");
process.exit(fail.length ? 1 : 0);
