// Short check (2026-11-11 r2): walks every frame of a short WITHOUT rendering and flags the problems the user has had to
// point out in 3+ shorts (numbers = the list in the skill's references/REPEAT_ISSUES.md). Exit code 1 = FAIL: fix
// before rendering or sending. "judge" lines don't fail: look at those frames and decide.
//   [1] TELEPORT  a character jumps > 0.4 m in one frame inside a take; SPAWN / VANISH = pops in or out mid-frame mid-take
//   [2] HARD      pan > 130 px/f; DEAD lens stopped > 10 f inside a take; CUT = hard cuts (judge: no dissolve, no whip);
//       FAST      pan 60-130 px/f (judge)
//   [3] BIG       subject body taller than the frame (too zoomed in). Judge: TINY subject < 14 % of frame height, EDGE
//                 subject's head in the outer 9 % of the frame (8+ f each), BACK subject seen from behind, EMPTY no one in frame
//   [4] HEADCUT   a near character's (>= 1/4 frame tall, < 8 m) face cut by the TOP edge for 3+ f (a head wholly out of
//                 frame, e.g. a hands close-up, is fine). Judge: SIDECUT the face cut by a side edge (fine for over-the-shoulder); NEAR lens < 1 m from a character (passes through it)
//   [5] UNDER     feet below the ground (y < -0.05 m; flat-ground sets); OVERLAP two bodies < 0.3 m apart (one goes through the other)
//   [7] SLIDE     standing / kneeling pose while the body travels > 0.03 m/f for 4+ f; STUCK walk pose, no travel 15+ f (a ladder climb travels up: counted, 2026-11-19)
//   [8] judge: HANDS = a framed character's arm pose moving (strip-check those frames); PIN = world-pinned (abs) hands,
//                 fine only for a grip in the card plane (a pole, a wheel), never for reaches into depth (LESSONS: pudding hook)
//   [9] SHORT     a take shorter than 20 f (judge: BRIEF 20-44 f)
// 2026-11-12: HARD needs a framed person for 13+ f (else WHIP / FLIGHT judge), BIG 30+ f (else CLOSE), HEADCUT 12+ f (else CROP),
//   NEAR < 0.6 m, TELEPORT is measured against the camera. Calibrated so the approved Pudding r7 passes; see REPEAT_ISSUES.md
// usage: node scripts/camcheck.mjs <short>                          shorts on the shared engine (src/videos/<short>/plug.ts)
//        node scripts/camcheck.mjs --src src/videos/pudding/s12.ts  own-code shorts that export makeFull/layersAt/FULL_TAKES/FULL_FRAMES
// options: --from N --to N (frames)  --face id,id (takes allowed a body filling the frame)  --wide id,id (aerials: tiny ok)
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const args = process.argv.slice(2), opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const ids = (k) => new Set((opt(k) ?? "").split(",").filter(Boolean));
const src = opt("--src"), name = src ? src.split("/").slice(-2, -1)[0] : args[0];
if (src ? !fs.existsSync(src) : !name || !/^_?[a-z][a-z0-9_]*$/.test(name) || !fs.existsSync(`src/videos/${name}/plug.ts`)) {
  console.log("usage: node scripts/camcheck.mjs <short>   |   node scripts/camcheck.mjs --src <story.ts>"); process.exit(2);
}
fs.mkdirSync("out/camcheck", { recursive: true });
const bundle = `out/camcheck/${name}${src ? "_src" : ""}.cjs`;
if (!src) fs.writeFileSync("out/camcheck/entry.ts", `export * as PLUG from "../../src/videos/${name}/plug";\nexport { setPlug } from "../../src/engine/plug";\n`);
execSync(`npx esbuild ${src ?? "out/camcheck/entry.ts"} --bundle --platform=node --format=cjs --external:three --loader:.json=json --log-level=error --outfile=${bundle}`, { stdio: "inherit" });
// DOM stubs: card drawings are never executed here, but modules create canvases at load
const ctx = new Proxy(function () {}, { get: (t, k) => (k === "canvas" ? { width: 1, height: 1 } : ctx), apply: () => ctx, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => ctx, width: 1, height: 1, toDataURL: () => "" }) };
globalThis.window = globalThis; globalThis.Image = function () {};
const THREE = require("three");
const m = require(`../${bundle}`);
const SUN = new THREE.Vector3(0.3, 0.8, 0.5).normalize();

// ---- adapters: frame(f) -> { tid, c: {pos, look, fov}, cam, places, extra (other subjects in frame), layers, whip } ----
let TOTAL, TAKES, frame;
if (!src) {
  const P = Object.values(m.PLUG).find((v) => v && typeof v === "object" && v.tl && v.stage);
  m.setPlug(P);
  const tl = P.tl, SHIFT_MAX = (35 * Math.PI) / 180, FRAME_UP = 0.16;
  /** the lens exactly as engine/world.ts sets it: level + vertical lens shift, real tilt only past 35 deg, FRAME_UP */
  const lens = (c) => {
    const cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.1, 1500);
    const dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], hz = Math.hypot(dx, dz) || 1e-6;
    const pitch = Math.atan2(dy, hz), tilt = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - SHIFT_MAX), shift = pitch - tilt;
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.pos[0] + dx, c.pos[1] + hz * Math.tan(tilt), c.pos[2] + dz); cam.rotateZ(c.roll ?? 0);
    cam.updateProjectionMatrix();
    cam.projectionMatrix.elements[9] = Math.tan(shift) / Math.tan((c.fov * Math.PI) / 360) - FRAME_UP;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
    return cam;
  };
  TOTAL = P.TOTAL;
  // takes that share one camera with another shot are one continuous take
  TAKES = P.SHOTS.filter((s) => !(P.CAMS[s.id] && P.SHOTS.some((q) => q.id !== s.id && P.CAMS[q.id] === P.CAMS[s.id]))).map((s) => ({ id: String(s.id), a: s.a, b: s.b }));
  frame = (f) => {
    const L = tl.layersAt(f), id = L[0].id, c = tl.camAt(id, f), cam = lens(c);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const st = P.stage(id, f, { pos: cam.position.clone(), right, sun: SUN });
    return { tid: String(id), c, cam, places: st.places, extra: 0, layers: L.length, whip: tl.whipBlur(f) > 0.5 || tl.zoomAt(id, f) > 0 };
  };
} else {
  const story = m.makeFull((f) => m.layersAt(f)[0].ti);
  TOTAL = m.FULL_FRAMES;
  TAKES = m.FULL_TAKES.map((t) => ({ id: String(t.id), a: t.a, b: t.b }));
  frame = (f) => {
    const S = story.at(f), v = S.v, L = m.layersAt(f);
    const cam = new THREE.PerspectiveCamera(v.fov, 1080 / 1920, 0.05, 2000); cam.position.set(...v.pos); cam.lookAt(...v.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const st = S.stage ? S.stage({ pos: cam.position.clone(), right, sun: new THREE.Vector3(0, 1, 0), light: v.light }) : { places: [] };
    const inF = (p) => p.z < 1 && Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1;
    let extra = 0;
    for (const d of S.drives ?? []) if (inF(new THREE.Vector3(d.at[0], d.at[1] + 0.8, d.at[2]).project(cam))) extra++; // cars are subjects
    if (S.plane && inF(new THREE.Vector3(...S.plane.at).project(cam))) extra++;
    return { tid: String(m.FULL_TAKES[L[0].ti].id), c: { pos: v.pos, look: v.look, fov: v.fov }, cam, places: st.places, extra, layers: L.length, whip: false };
  };
}
const F0 = Math.max(0, +(opt("--from") ?? 0)), F1 = Math.min(TOTAL, +(opt("--to") ?? TOTAL));
const face = ids("--face"), wide = ids("--wide");

/** on-screen speed (px/f at 1080x1920) of the frame-centre subject between two lens states */
const speed = (a, b) => {
  const fw = [b.look[0] - b.pos[0], b.look[1] - b.pos[1], b.look[2] - b.pos[2]], L = Math.hypot(...fw), F = fw.map((v) => v / L), rl = Math.hypot(F[0], F[2]) || 1, R = [-F[2] / rl, 0, F[0] / rl];
  const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const v = [a.look[0] - b.pos[0], a.look[1] - b.pos[1], a.look[2] - b.pos[2]], z = v[0] * F[0] + v[1] * F[1] + v[2] * F[2];
  const still = Math.hypot(b.pos[0] - a.pos[0], b.pos[1] - a.pos[1], b.pos[2] - a.pos[2]) < 1e-4 && Math.hypot(b.look[0] - a.look[0], b.look[1] - a.look[1], b.look[2] - a.look[2]) < 1e-4 && Math.abs(b.fov - a.fov) < 1e-4;
  if (z < 0.3) return { px: 999, still };
  const fpx = 960 / Math.tan((b.fov * Math.PI) / 360);
  return { px: Math.hypot(((v[0] * R[0] + v[2] * R[2]) / z) * fpx, ((v[0] * U[0] + v[1] * U[1] + v[2] * U[2]) / z) * fpx), still };
};
const whoOf = (key) => { const s = key.split("|"); return s[1] && !s[1].startsWith("{") ? s[1] : s[0]; };
const poseOf = (key) => { const j = key.indexOf("{"); try { return j < 0 ? {} : JSON.parse(key.slice(j)); } catch { return {}; } };
const STILL_POSE = new Set(["stand", "kneel"]) /* sit: drivers / passengers ride */, WALK_POSE = new Set(["march", "stroll", "run"]);

const KINDS = ["TELEPORT", "SPAWN", "VANISH", "SNAP", "HARD", "DEAD", "BIG", "TINY", "EDGE", "HEADCUT", "SIDECUT", "NEAR", "UNDER", "OVERLAP", "SLIDE", "STUCK", "FAST", "BACK", "EMPTY", "HANDS", "PIN", "FLIGHT", "CLOSE", "CROP"];
// 2026-11-12 calibrated on the approved Pudding r7 (16 false FAILs looked at frame by frame): a fast move with a framed person
// for <= 12 f is a whip, a body filling the frame for < 1 s is a face beat, a face cropped for < 12 f inside a move reads as passing.
// Shorter runs are not dropped: they move to the JUDGE list (DEMOTE).
const MIN_RUN = { SLIDE: 4, STUCK: 15, EDGE: 8, TINY: 8, HEADCUT: 12, SIDECUT: 3, HARD: 13, BIG: 30 };
const DEMOTE = { HARD: "FLIGHT", BIG: "CLOSE", HEADCUT: "CROP" };
const runs = Object.fromEntries(KINDS.map((k) => [k, []])), open = {};
const mark = (k, f, on, note = "") => {
  if (f < F0) return; // the 2 warm-up frames before --from only fill prev / speeds
  if (on) { if (!open[k]) open[k] = { a: f, b: f, note }; else { open[k].b = f; if (note) open[k].note = note; } }
  else if (open[k]) { if (open[k].b - open[k].a + 1 >= (MIN_RUN[k] ?? 1)) runs[k].push(open[k]); else if (DEMOTE[k]) runs[DEMOTE[k]].push(open[k]); open[k] = null; }
};
const cuts = [];
let prev = null, deadRun = 0; const SPD = [];
// warm up 2 frames before --from (2026-11-20): TELEPORT compares a jump with last frame's speed, unknown at a range's
// first frame, so a rider on a 0.5 m/f bomber read as a teleport at f201 of a --from 200 run
for (let f = Math.max(0, F0 - 2); f < F1; f++) {
  const cur = frame(f), cam = cur.cam, same = prev && prev.tid === cur.tid;
  // one take over two shot ids (2026-11-20, bunker rows 3-18): when the lens carries on across the id change (under the
  // 130 px/f of a pan) it is one camera: its speed is measured there (it used to read 0 = an unchecked join) and it is not a cut
  const join = prev && !same && prev.layers === 1 && cur.layers === 1 && !prev.whip && !cur.whip ? speed(prev.c, cur.c) : null, cont = !!join && join.px <= 130;
  if (f >= F0 && join && !cont) cuts.push(f);
  // [2] camera
  const sp = same ? speed(prev.c, cur.c) : cont ? join : { px: 0, still: false };
  if (process.env.CAM_DUMP) (globalThis.__dump ??= []).push(`${f} ${same ? 1 : 0} ${sp.px.toFixed(1)}`); // r6: per-frame lens speed for the jerk check
  mark("FAST", f, (same || cont) && !cur.whip && !prev.whip && sp.px > 60 && sp.px <= 130, `${Math.round(sp.px)} px/f`);
  const fastPan = same && !cur.whip && !prev.whip && sp.px > 130;
  deadRun = same && sp.still ? deadRun + 1 : 0;
  mark("DEAD", f, deadRun > 10);
  // per character
  const ndc = (x, y, z) => new THREE.Vector3(x, y, z).project(cam), inF = (p) => p.z < 1 && Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1;
  const ppl = [];
  let seen = cur.extra, big = null; const bad = [];
  for (const p of cur.places) {
    if (p.geo === "wide") continue;
    const sc = p.scale ?? 1, who = whoOf(p.key), torsoW = new THREE.Vector3(p.x, p.y + 1.0 * sc, p.z), d = cam.position.distanceTo(torsoW);
    const crown = ndc(p.x, p.y + 1.78 * sc, p.z), hc = ndc(p.x, p.y + 1.55 * sc, p.z), torso = torsoW.clone().project(cam), feet = ndc(p.x, p.y, p.z);
    const tIn = inF(torso), span = (crown.y - feet.y) / 2;
    const pose = poseOf(p.key);
    ppl.push({ who, id: who + "#" + (pose.seed ?? ""), x: p.x, y: p.y, z: p.z, sc, tIn, central: tIn && Math.abs(torso.x) < 0.85, pose, span, arms: JSON.stringify(pose.arms ?? null) });
    if (tIn) seen++;
    if (sc < 0.6 || /cat|held/i.test(who)) continue; // cats, held props: not framed like a person
    if (tIn && (!big || span > big.span)) big = { who, span, hc, back: Math.abs(poseOf(p.key).turn ?? 0) > 115 };
    if (d < 0.6 && torso.z < 1) bad.push(["NEAR", `${who} ${d.toFixed(1)} m`]);
    // the FACE is cut by the frame edge (a head wholly out of frame, e.g. a hands close-up, is fine)
    else if (tIn && d < 8 && hc.z < 1 && span >= 0.25 && crown.y > 1 && hc.y < 1) bad.push(["HEADCUT", `${who} ${d.toFixed(1)} m`]);
    else if (tIn && d < 8 && hc.z < 1 && span >= 0.25 && Math.abs(Math.abs(hc.x) - 1) < 0.5 * ((crown.y - hc.y) * 960) / 540) bad.push(["SIDECUT", `${who} ${d.toFixed(1)} m`]);
    else if (tIn && span > 1.05 && !face.has(cur.tid)) bad.push(["BIG", who]);
  }
  for (const k of ["NEAR", "HEADCUT", "SIDECUT", "BIG"]) { const b = bad.filter((x) => x[0] === k); mark(k, f, b.length > 0, b.map((x) => x[1]).join(", ")); }
  // [2] a pan over 130 px/f fails only while a person fills >= 1/5 of the frame (a flight between places with no one framed = judge)
  const framed = !!big && big.span >= 0.2;
  if (process.env.STATS_DUMP) { // 2026-11-15 opt-in: per-frame camera + framing numbers for comparing shorts (scripts/camstats.py)
    const c = cur.c, dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], pitch = (Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI;
    const mv = same ? Math.hypot(c.pos[0] - prev.c.pos[0], c.pos[1] - prev.c.pos[1], c.pos[2] - prev.c.pos[2]) : -1;
    (globalThis.__stats ??= []).push([f, cur.tid, cur.layers, cur.whip ? 1 : 0, same ? +sp.px.toFixed(1) : -1, +mv.toFixed(3), +pitch.toFixed(1), +c.fov.toFixed(1), big ? +big.span.toFixed(3) : 0, seen, big?.back ? 1 : 0].join(" "));
  }
  if (f >= F0) SPD.push([f, (same || cont) && !cur.whip && !prev?.whip ? sp.px : -1]);
  mark("HARD", f, fastPan && framed, `${Math.round(sp.px)} px/f`);
  mark("FLIGHT", f, fastPan && !framed, `${Math.round(sp.px)} px/f`);
  const sub = big && !bad.length ? big : null;
  mark("BACK", f, !!sub && sub.back && sub.span > 0.25, sub?.who);
  mark("TINY", f, !!sub && !sub.back && sub.span < 0.14 && !wide.has(cur.tid) && !cur.extra, sub?.who);
  mark("EDGE", f, !!sub && !sub.back && sub.span >= 0.14 && Math.abs(sub.hc.x) > 0.82, sub?.who);
  mark("EMPTY", f, seen === 0);
  // [5] clipping
  // a short may export floorOf(shotId) from its plug module (underground sets: tunnels, vaults); default flat ground y 0
  const floorY = !src && m.PLUG.floorOf ? m.PLUG.floorOf(Number(cur.tid)) : 0;
  const under = ppl.filter((p) => p.tIn && p.y < floorY - 0.05);
  mark("UNDER", f, under.length > 0, under.map((p) => `${p.who} ${p.y.toFixed(2)} m`).join(", "));
  const ov = [];
  const near = ppl.filter((p) => p.tIn && p.sc >= 0.6);
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++)
    if (near[i].id !== near[j].id && !/held/i.test(near[i].who + near[j].who) && Math.hypot(near[i].x - near[j].x, near[i].z - near[j].z) < 0.3 * Math.min(near[i].sc, near[j].sc)) ov.push(`${near[i].who}+${near[j].who}`);
  mark("OVERLAP", f, ov.length > 0, ov.slice(0, 3).join(", "));
  // [1] teleport / spawn / vanish and [7] slide / stuck: match each character to the nearest of the same name last frame
  const tp = [], sl = [], stk = [], spn = [], van = [], hands = [];
  // [8] hands: a framed character (>= 1/5 of the frame tall) whose arm pose moves this frame = a hand action to check frame by frame
  const pins = ppl.filter((p) => p.tIn && p.span >= 0.2 && /"abs":true/.test(p.arms)).map((p) => p.who);
  if (same) {
    const left = [...prev.ppl];
    for (const p of ppl) {
      let bi = -1, bd = Infinity;
      left.forEach((q, i) => { if (q.id === p.id) { const d = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z); if (d < bd) { bd = d; bi = i; } } });
      if (bi < 0) { if (p.central) spn.push(p.who); continue; }
      const q = left.splice(bi, 1)[0], h = Math.hypot(p.x - q.x, p.z - q.z), mode = p.pose.mode;
      const dc = cam.position.clone().sub(prev.cam.position), rel = Math.hypot(p.x - q.x - dc.x, p.y - q.y - dc.y, p.z - q.z - dc.z);
      p.v = bd;
      if (p.tIn && p.span >= 0.2 && p.arms !== q.arms) hands.push(p.who);
      if (bd > 0.4 && rel > 0.4 && bd > 3 * (q.v ?? 0) + 0.1 && (p.tIn || q.tIn)) tp.push(`${p.who} ${bd.toFixed(1)} m`);
      else if (p.tIn && STILL_POSE.has(mode) && h > 0.03) sl.push(`${p.who} ${mode}`);
      else if (p.tIn && WALK_POSE.has(mode) && Math.hypot(h, p.y - q.y) < 0.004) stk.push(`${p.who} ${mode}`);
    }
    for (const q of left) if (q.central) van.push(q.who);
  }
  mark("TELEPORT", f, tp.length > 0, tp.join(", "));
  mark("SPAWN", f, spn.length > 0, spn.join(", "));
  mark("VANISH", f, van.length > 0, van.join(", "));
  mark("SLIDE", f, sl.length > 0, sl.join(", "));
  mark("STUCK", f, stk.length > 0, stk.join(", "));
  mark("HANDS", f, hands.length > 0, [...new Set(hands)].join(", "));
  mark("PIN", f, pins.length > 0, [...new Set(pins)].join(", "));
  prev = { ...cur, ppl };
}
for (const k of Object.keys(open)) mark(k, F1, false);
// [2] SNAP: the lens speed spikes > 150 px/f above the mean of its two neighbours (a pop, not a whip: a whip ramps up and down).
// Calibrated 2026-11-12: the approved r7's sharpest spike is 46 px/f; s12 r1's camera pop at f238 is 442 (269 -> 850 -> 548).
for (let i = 1; i < SPD.length - 1; i++) {
  const [f, s] = SPD[i], a = SPD[i - 1][1], b = SPD[i + 1][1];
  if (s >= 0 && a >= 0 && b >= 0 && s - (a + b) / 2 > 150) runs.SNAP.push({ a: f, b: f, note: `${Math.round(a)} -> ${Math.round(s)} -> ${Math.round(b)} px/f` });
}
const inRange = (t) => t.b > F0 && t.a < F1, shortTakes = TAKES.filter((t) => t.b - t.a < 20 && inRange(t)), briefTakes = TAKES.filter((t) => t.b - t.a >= 20 && t.b - t.a < 45 && inRange(t));

const FAIL = ["TELEPORT", "SPAWN", "VANISH", "SNAP", "HARD", "DEAD", "BIG", "HEADCUT", "NEAR", "UNDER", "OVERLAP", "SLIDE", "STUCK"];
const LABEL = { TELEPORT: "[1] TELEPORT > 0.4 m/f", SPAWN: "[1] SPAWN mid-take", VANISH: "[1] VANISH mid-take", SNAP: "[2] SNAP (camera pops)", HARD: "[2] PAN > 130 px/f (person)", DEAD: "[2] DEAD stop > 10 f",
  BIG: "[3] BIG (too zoomed in)", TINY: "[3] TINY subject", EDGE: "[3] EDGE subject", HEADCUT: "[4] HEADCUT (top of face)", SIDECUT: "[4] SIDECUT (face at side)", NEAR: "[4] NEAR lens (through)",
  UNDER: "[5] UNDER the ground", OVERLAP: "[5] OVERLAP bodies", SLIDE: "[7] SLIDE (no walk)", STUCK: "[7] STUCK (walks in place)",
  FAST: "[2] FAST 60-130 px/f", BACK: "[3] BACK view", EMPTY: "[3] EMPTY frame",
  HANDS: "[8] HANDS acting (strip)", PIN: "[8] PINNED hands (abs)", FLIGHT: "[2] WHIP / FLIGHT > 130 px/f", CLOSE: "[3] CLOSE < 1 s (face beat?)",
  CROP: "[4] CROP face < 12 f (in a move?)" };
const fmt = (r) => `${r.a}-${r.b}${r.note ? " " + r.note : ""}`;
const line = (k) => `${LABEL[k].padEnd(28)} ${runs[k].length ? runs[k].map(fmt).join(" | ") : "none"}`;
console.log(`camcheck ${name}: frames ${F0}-${F1 - 1}`);
console.log("FAIL (fix before render):"); for (const k of FAIL) console.log("  " + line(k));
console.log(`  ${"[9] SHORT take < 20 f".padEnd(28)} ${shortTakes.length ? shortTakes.map((t) => `${t.id} (${t.b - t.a} f)`).join(", ") : "none"}`);
console.log("JUDGE (look at these frames):"); for (const k of ["FLIGHT", "CLOSE", "CROP", "SIDECUT", "TINY", "EDGE", "FAST", "BACK", "EMPTY", "HANDS", "PIN"]) console.log("  " + line(k));
console.log(`  ${"[9] BRIEF take 20-44 f".padEnd(28)} ${briefTakes.length ? briefTakes.map((t) => `${t.id} (${t.b - t.a} f)`).join(", ") : "none"}`);
console.log("  [8] check every HANDS / PIN range frame by frame: python scripts/handstrip.py <video> <a-b,c-d> <out.jpg>");
console.log(`  ${"[2] HARD CUTS".padEnd(28)} ${cuts.length ? cuts.join(", ") : "none"}`);
const nFail = FAIL.reduce((s, k) => s + runs[k].length, 0) + shortTakes.length;
if (process.env.STATS_DUMP) (await import("node:fs")).writeFileSync(process.env.STATS_DUMP, (globalThis.__stats ?? []).join(String.fromCharCode(10)));
if (process.env.CAM_DUMP) (await import("node:fs")).writeFileSync(process.env.CAM_DUMP, (globalThis.__dump ?? []).join("\n"));
console.log(nFail ? `RESULT: FAIL (${nFail} problems)` : "RESULT: PASS");
process.exit(nFail ? 1 : 0);
