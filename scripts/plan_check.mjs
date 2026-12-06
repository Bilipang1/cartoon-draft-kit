// Plan check (pipeline v2, build-order item 3, 2026-11-20): checks a short's shot plan against its VO and its code, no render.
//   node scripts/plan_check.mjs <short>          -> out/<short>/plan_check.txt, exit 1 = FAIL
// PLAN.md (out/<short>/PLAN.md, written by the Planner) = a markdown table whose header names these columns (any order,
// any case, more columns allowed): | shot | frames | place | VO | on screen |   e.g.  | 3 | 172-383 | vault | "Their lookout
// is Hawking" | Hawking, laptop |   frames "a-b" inclusive; shot = the take id in the code's SHOTS.
// FAIL (needs a PLAN.md): NOSHOT a VO sentence starts in no row; NONOUN a row with VO but nothing named on screen; PLANCODE a
//   row's frames differ from its take in the code by > 3 f; INPLACE the code dissolves between two takes the plan puts in one place.
// JUDGE: UNNAMED the on-screen cell names no word of its VO line; DISSOLVE a dissolve inside one place found from the code
//   alone (same ShotDef.place, aim < 15 m apart; approved bell has 6 of them); PLACECUT a hard cut between two places (refs
//   dissolve there).
//   TALK two characters in an exchange (both talk within 2 s, < 4 m apart, both in frame) and the one talking is turned
//   > 75 deg from the other (a 3/4 cheat toward the lens passes). STANDIN a character still holds a stand-in prop (hold
//   "stand"): fine in the animatic, must be gone before USER STOP 2.
// Holds without a move are camcheck's DEAD (> 10 f), not repeated here.
// 2026-11-20 (refs 21/22, user yes): FAIL PLACEWHIP a whip between two places; NOSOLIDS / SOLIDSIZE the ## Solids table
//   missing or a size not "w x h x d"; once the code has the plan's takes, SOLIDCODE a solid missing from plug.ts SOLIDS and
//   PHLIST a placeholder solid missing from out/<short>/BLENDER_LIST.md.
// 2026-11-20 (bunker pilot: the planner invented the storyboard, open questions were built anyway): with the user's
//   out/<short>/STORYBOARD.md, FAIL NOBOARD a row whose `board` cell quotes no storyboard line, BOARDNEW a row marked NEW
//   (not in the storyboard) without "shot <id>: yes" under ## Answers, OPENQ a ## Questions line with no "-> answer".
//   A short with no code yet (no plug.ts) is checked plan-only: the table against the VO, no code checks.
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";

const require = createRequire(import.meta.url), root = process.cwd();
const args = process.argv.slice(2), name = args[0];
const planOnly = !!name && !fs.existsSync(`src/videos/${name}/plug.ts`); // the plan stage of a new short: no code yet
if (!name || !/^_?[a-z][a-z0-9_]*$/.test(name) || (planOnly && !fs.existsSync(`out/${name}/PLAN.md`))) { console.error("usage: node scripts/plan_check.mjs <short>"); process.exit(2); }
let THREE, m = { PLUG: {} }, P = { SHOTS: [], TOTAL: 0 };
if (!planOnly) {
fs.mkdirSync("out/plancheck", { recursive: true });
fs.writeFileSync("out/plancheck/entry.ts", `export * as PLUG from "../../src/videos/${name}/plug";\nexport { setPlug } from "../../src/engine/plug";\n`);
execSync(`npx esbuild out/plancheck/entry.ts --bundle --platform=node --format=cjs --external:three --loader:.json=json --log-level=error --outfile=out/plancheck/${name}.cjs`, { stdio: "inherit" });
// DOM stubs (as camcheck): card drawings never run here, but modules make canvases at load
const ctx = new Proxy(function () {}, { get: (t, k) => (k === "canvas" ? { width: 1, height: 1 } : ctx), apply: () => ctx, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 1, height: 1, toDataURL: () => "" }) };
globalThis.window = globalThis; globalThis.Image = function () {};
THREE = require(root + "/node_modules/three"); m = require(root + `/out/plancheck/${name}.cjs`);
P = Object.values(m.PLUG).find((v) => v && typeof v === "object" && v.tl && v.stage); m.setPlug(P);
}
const FPS = 30, fail = [], judge = [], d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

// ---- VO sentences (public/<short>/words.json: [{w, s, e}]) ----
const words = JSON.parse(fs.readFileSync(`public/${name}/words.json`, "utf8")), sents = [];
for (const w of words) { const l = sents[sents.length - 1]; if (!l || l.done) sents.push({ f: Math.round(w.s * FPS), text: w.w, done: false }); else l.text += " " + w.w; sents[sents.length - 1].done = /[.?!]["”']?$/.test(w.w); }

// ---- PLAN.md ----
const planPath = `out/${name}/PLAN.md`, rows = [];
if (fs.existsSync(planPath)) {
  let cols = null;
  for (const line of fs.readFileSync(planPath, "utf8").split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) { cols = null; continue; }
    const c = line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim());
    if (!cols) { const h = c.map((x) => x.toLowerCase()); if (h.includes("frames") && h.includes("vo")) cols = h; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    const g = (k) => c[cols.findIndex((h) => h === k || h.replace(/[\s-]/g, "") === k.replace(/\s/g, ""))] ?? "";
    const fr = g("frames").match(/(\d+)\s*-\s*(\d+)/);
    rows.push({ shot: g("shot"), a: fr ? +fr[1] : NaN, b: fr ? +fr[2] : NaN, place: g("place").toLowerCase(), vo: g("vo"), on: g("on screen"), board: g("board") });
  }
}
// ---- ## Solids (2026-11-20): every object the cast touches / walks round, as | name | place | size | use | build | ----
// The code exports them as plug.ts SOLIDS (engine/contact.ts Solid, same name) for fit() / detour(); a placeholder row is
// a real-size block Blender rebuilds and must be on out/<short>/BLENDER_LIST.md. Code checks run once the code has takes
// of the plan (before that, at the plan stage, only the table itself is checked).
const solids = [];
if (fs.existsSync(planPath)) {
  let cols = null;
  for (const line of fs.readFileSync(planPath, "utf8").split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) { cols = null; continue; }
    const c = line.trim().replace(/^\||\|$/g, "").split("|").map((x) => x.trim().toLowerCase());
    if (!cols) { if (c.includes("name") && c.includes("size") && c.includes("build")) cols = c; continue; }
    if (c.every((x) => /^:?-+:?$/.test(x))) continue;
    const g = (k) => c[cols.indexOf(k)] ?? "";
    if (g("name")) solids.push({ name: g("name").replace(/[`*]/g, ""), build: g("build"), size: g("size") });
  }
}
if (rows.length && fs.existsSync(`out/${name}/STORYBOARD.md`)) {
  const plan = fs.readFileSync(planPath, "utf8"), sec = (h) => (plan.split(new RegExp(`^## ${h}.*$`, "mi"))[1] ?? "").split(/^## /m)[0];
  for (const r of rows) {
    if (!r.board) fail.push(`NOBOARD  shot ${r.shot}: quotes no line of the user's STORYBOARD.md`);
    else if (/^NEW\b/i.test(r.board) && !sec("Answers").split(/\r?\n/).some((l) => new RegExp(`shot ${r.shot}\\b.*\\byes\\b`, "i").test(l))) fail.push(`BOARDNEW shot ${r.shot}: not in the user's storyboard, and no "shot ${r.shot}: yes" under ## Answers`);
  }
  for (const q of sec("Questions").split(/\r?\n/).filter((l) => /^\s*([-*]|\d+[.)])\s/.test(l) && !l.includes("->"))) fail.push(`OPENQ    ${q.trim().slice(0, 90)}`);
}
const stem = (s) => s.toLowerCase().replace(/[^a-z\s]/g, " ").split(/\s+/).filter((w) => w.length >= 4).map((w) => w.slice(0, 5));
if (rows.length) {
  for (const s of sents) if (!rows.some((r) => s.f >= r.a && s.f <= r.b)) fail.push(`NOSHOT   f${s.f} "${s.text.slice(0, 70)}" starts in no PLAN row`);
  for (const r of rows) {
    if (r.vo && !r.on) fail.push(`NONOUN   shot ${r.shot} (${r.a}-${r.b}): nothing named on screen`);
    else if (r.vo && r.on && !stem(r.on).some((w) => stem(r.vo).includes(w))) judge.push(`UNNAMED  shot ${r.shot}: on screen "${r.on.slice(0, 40)}" names no word of "${r.vo.slice(0, 50)}"`);
    // a row built as two takes (2026-11-21): a plug may export ROWS (take id -> PLAN row id; fast layout _fast/film.ts); the row is then the takes' whole span
    const RW = m.PLUG.ROWS, ts = P.SHOTS.filter((s) => String(RW ? RW[s.id] ?? s.id : s.id) === r.shot), t = ts.length ? { a: Math.min(...ts.map((s) => s.a)), b: Math.max(...ts.map((s) => s.b)) } : null;
    if (t && (Math.abs(t.a - r.a) > 3 || Math.abs(t.b - 1 - r.b) > 3)) fail.push(`PLANCODE shot ${r.shot}: plan ${r.a}-${r.b}, code ${t.a}-${t.b - 1}`);
  }
  if (!solids.length) fail.push("NOSOLIDS PLAN.md has no ## Solids table (| name | place | size | use | build |): every object the cast touches or walks round");
  for (const s of solids) if (!/^\d+(\.\d+)?\s*x\s*\d+(\.\d+)?\s*x\s*\d+(\.\d+)?$/.test(s.size)) fail.push(`SOLIDSIZE solid ${s.name}: size "${s.size}" is not "w x h x d" metres`);
  const built = rows.some((r) => P.SHOTS.some((s) => String(s.id) === r.shot));
  if (built && solids.length) {
    const code = new Set((m.PLUG.SOLIDS ?? []).map((s) => String(s.name ?? "").toLowerCase()));
    const bl = fs.existsSync(`out/${name}/BLENDER_LIST.md`) ? fs.readFileSync(`out/${name}/BLENDER_LIST.md`, "utf8").toLowerCase() : "";
    for (const s of solids) {
      if (!code.has(s.name)) fail.push(`SOLIDCODE solid ${s.name}: not in plug.ts SOLIDS (fit() / detour() can't avoid it)`);
      if (s.build.startsWith("placeholder") && !bl.includes(s.name)) fail.push(`PHLIST   placeholder ${s.name}: not on out/${name}/BLENDER_LIST.md`);
    }
  }
}

// ---- take changes: dissolves inside a place, hard cuts between places ----
const rowOf = (id) => rows.find((r) => r.shot === String(id));
for (let k = 1; k < P.SHOTS.length; k++) {
  const A = P.SHOTS[k - 1], B = P.SHOTS[k], X = !!P.tl.XFADE[B.id], whip = P.tl.whipBlur(B.a) > 0.5, ra = rowOf(A.id), rb = rowOf(B.id);
  const near = d3(P.tl.camAt(A.id, B.a).look, P.tl.camAt(B.id, B.a).look) < 15;
  if (ra?.place && rb?.place) {
    if (X && ra.place === rb.place) fail.push(`INPLACE  ${A.id}>${B.id} at f${B.a}: dissolve inside "${ra.place}" (cut, or keep one take)`);
    if (whip && ra.place !== rb.place) fail.push(`PLACEWHIP ${A.id}>${B.id} at f${B.a}: whip from ${ra.place} to ${rb.place} (CORE §3: reach a new place by a join, never a whip)`);
    if (!X && !whip && ra.place !== rb.place) judge.push(`PLACECUT ${A.id}>${B.id} at f${B.a}: hard cut ${ra.place} > ${rb.place}`);
  } else {
    const same = A.place === B.place && near;
    if (X && same) judge.push(`DISSOLVE ${A.id}>${B.id} at f${B.a}: dissolve inside ${A.place} (aims ${d3(P.tl.camAt(A.id, B.a).look, P.tl.camAt(B.id, B.a).look).toFixed(0)} m apart)`);
    if (!X && !whip && !same) judge.push(`PLACECUT ${A.id}>${B.id} at f${B.a}: hard cut ${A.place} > ${B.place}`);
  }
}

// ---- talks: in an exchange, the one talking is turned toward the other ----
// The drawn facing, inverted from engine/act.ts put(): the key's turn = the angle between where the body faces and the lens
// (sign + = toward screen right, viewOf's mirror), squeezed for walkers (run / stroll / march: a - 36 sin^2 a); an author-set
// facing (-1.5..1.5, no turn) = sin(angle) x 1.5, back = past 90 deg. Checked on rocket f610 genA (turn -156: face slid off
// to screen left in the live page) 2026-11-20.
const poseOf = (k) => { const j = k.indexOf("{"); try { return j < 0 ? {} : JSON.parse(k.slice(j)); } catch { return {}; } };
const whoOf = (k) => { const s = k.split("|"); return s[1] && !s[1].startsWith("{") ? s[1] : s[0]; };
const yawOf = (p) => { // degrees, signed
  if (typeof p.turn !== "number") { const fa = Number(p.facing ?? 0), a = (Math.asin(Math.min(1, Math.abs(fa) / 1.5)) * 180) / Math.PI; return (Math.sign(fa) || 1) * (p.back ? 180 - a : a); }
  const t = Math.abs(p.turn); if (!["run", "stroll", "march"].includes(p.mode)) return p.turn;
  let lo = 0, hi = 180; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2, r = (mid * Math.PI) / 180; if (mid - 36 * Math.sin(r) ** 2 < t) lo = mid; else hi = mid; }
  return Math.sign(p.turn) * lo;
};
const STEP = 2, TALKW = 60, frames = [];
for (let f = 0; f < P.TOTAL; f += STEP) {
  const id = P.tl.layersAt(f)[0].id, c = P.tl.camAt(id, f), cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.1, 1500);
  cam.position.set(...c.pos); cam.lookAt(...c.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
  const ppl = P.stage(id, f, { pos: cam.position.clone(), right, sun: new THREE.Vector3(0.3, 0.8, 0.5).normalize() }).places
    .filter((p) => p.geo !== "wide" && (p.scale ?? 1) >= 0.6 && fr.containsPoint(new THREE.Vector3(p.x, p.y + 1.2 * (p.scale ?? 1), p.z)))
    .map((p) => ({ who: whoOf(p.key), x: p.x, z: p.z, po: poseOf(p.key) }));
  frames.push({ f, c, right, ppl });
}
const talkF = new Map(); // who -> frames they talk on
for (const { f, ppl } of frames) for (const p of ppl) if (Number(p.po.talk) > 0) { if (!talkF.has(p.who)) talkF.set(p.who, []); talkF.get(p.who).push(f); }
const talksNear = (who, f) => (talkF.get(who) ?? []).some((g) => Math.abs(g - f) <= TALKW);
const talkRuns = new Map(), flush = (k, r) => { if (r.n >= 3) judge.push(`TALK     ${r.a}-${r.b} ${k}: talking turned ${r.ang.toFixed(0)} deg away from the one they talk with`); };
for (const { f, c, right, ppl } of frames) for (const p of ppl) {
  if (!(Number(p.po.talk) > 0)) continue;
  let lis = null, dl = 4; for (const q of ppl) { const dq = Math.hypot(q.x - p.x, q.z - p.z); if (q !== p && q.who !== p.who && dq < dl && dq > 0.3 && talksNear(q.who, f)) { dl = dq; lis = q; } }
  if (!lis) continue;
  // the body's world direction: yaw away from "toward the lens", on the screen side the sign says
  const tx = c.pos[0] - p.x, tz = c.pos[2] - p.z, tl = Math.hypot(tx, tz) || 1, Tx = tx / tl, Tz = tz / tl;
  let px = right.x - (right.x * Tx + right.z * Tz) * Tx, pz = right.z - (right.x * Tx + right.z * Tz) * Tz; const pl = Math.hypot(px, pz) || 1; px /= pl; pz /= pl;
  const y = (yawOf(p.po) * Math.PI) / 180, fx = Math.cos(y) * Tx + Math.sin(y) * px, fz = Math.cos(y) * Tz + Math.sin(y) * pz;
  const ang = (Math.acos(Math.max(-1, Math.min(1, (fx * (lis.x - p.x) + fz * (lis.z - p.z)) / dl))) * 180) / Math.PI;
  if (ang <= 75) continue;
  const k = `${p.who}>${lis.who}`, r = talkRuns.get(k);
  if (r && f - r.b <= 2 * STEP) { r.b = f; r.n++; r.ang = Math.max(r.ang, ang); } else { if (r) flush(k, r); talkRuns.set(k, { a: f, b: f, n: 1, ang }); }
}
for (const [k, r] of talkRuns) flush(k, r);
// stand-in hand props (toon.ts hold "stand", the animatic's placeholders) still in the film: the section build must swap them
const stand = new Map();
for (const { f, ppl } of frames) for (const p of ppl) if (["l", "r"].some((sd) => p.po.arms?.[sd]?.hold === "stand")) { const r = stand.get(p.who); if (r && f - r.b <= 2 * STEP) r.b = f; else { if (r) judge.push(`STANDIN  ${r.a}-${r.b} ${p.who}: still holds a stand-in prop`); stand.set(p.who, { a: f, b: f }); } }
for (const [w, r] of stand) judge.push(`STANDIN  ${r.a}-${r.b} ${w}: still holds a stand-in prop`);

const out = [`plan_check ${name}: ${rows.length ? `${rows.length} PLAN rows` : "no PLAN.md (plan checks skipped; code-only checks below)"}, ${sents.length} VO sentences, ${planOnly ? "no code yet (plan-only)" : P.SHOTS.length + " takes"}`,
  "FAIL:", ...(fail.length ? fail.map((x) => "  " + x) : ["  none"]), "JUDGE (look at these):", ...(judge.length ? judge.map((x) => "  " + x) : ["  none"]),
  fail.length ? `RESULT: FAIL (${fail.length})` : "RESULT: PASS"];
console.log(out.join("\n"));
fs.writeFileSync(`out/${name}/plan_check.txt`, out.join("\n") + "\n");
process.exit(fail.length ? 1 : 0);
