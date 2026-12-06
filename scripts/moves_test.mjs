// Self-check of the camera-move library src/engine/moves.ts (pipeline v2 item 4). No render: every move is run on a test
// subject and measured through the lens exactly as world.ts sets it (level lens + vertical shift, FRAME_UP), like camcheck.
//   node scripts/moves_test.mjs        exit 1 = a move breaks its CORE band
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url), root = process.cwd();
fs.mkdirSync("out/plancheck", { recursive: true });
execSync(`npx esbuild src/engine/moves.ts --bundle --platform=node --format=cjs --external:three --log-level=error --outfile=out/plancheck/moves.cjs`, { stdio: "inherit" });
const THREE = require(root + "/node_modules/three"), M = require(root + "/out/plancheck/moves.cjs");
const SHIFT_MAX = (35 * Math.PI) / 180, FRAME_UP = 0.16;
const lens = (c) => { // = camcheck / world.ts
  const cam = new THREE.PerspectiveCamera(c.fov ?? 40, 1080 / 1920, 0.1, 1500);
  const dx = c.look[0] - c.pos[0], dy = c.look[1] - c.pos[1], dz = c.look[2] - c.pos[2], hz = Math.hypot(dx, dz) || 1e-6;
  const pitch = Math.atan2(dy, hz), tilt = Math.sign(pitch) * Math.max(0, Math.abs(pitch) - SHIFT_MAX), shift = pitch - tilt;
  cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.pos[0] + dx, c.pos[1] + hz * Math.tan(tilt), c.pos[2] + dz); cam.rotateZ(c.roll ?? 0);
  cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] = Math.tan(shift) / Math.tan(((c.fov ?? 40) * Math.PI) / 360) - FRAME_UP;
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); return cam;
};
const scr = (cam, p) => { const v = new THREE.Vector3(...p), front = v.clone().applyMatrix4(cam.matrixWorldInverse).z < -0.2, q = v.project(cam);
  return [(q.x + 1) / 2, (1 - q.y) / 2, front && Math.abs(q.x) < 1.2 && Math.abs(q.y) < 1.2 ? 0 : 9]; }; // 0..1 from top-left; [2] = 0 when on screen
const S = { at: [0, 0, 0], h: 1.8 }, HEAD = [0, 0.86 * 1.8, 0], FEET = [0, 0, 0], BG = [[6, 1, -10], [-6, 1, -10], [0, 4, -14]];
const bad = [], rep = [];
/** run a move over [a, b]: band checks on `hold` frames, peak screen speed (px/f at 1080 wide) of subject + background */
const FAR = [[60, 4, -80], [-60, 4, -80], [0, 25, -150]];
const check = (name, fn, a, b, { hold = [b], size, limit = 60, minR = 2.4, subj = () => S, extra, bg = BG } = {}) => {
  let peak = 0, prev = null;
  for (let f = a; f <= b; f++) {
    const c = fn(f), cam = lens(c), s = subj(f), hd = [s.at[0], s.at[1] + 0.86 * 1.8, s.at[2]];
    const pts = [hd, ...bg].map((p) => scr(cam, p));
    if (prev) for (let i = 0; i < pts.length; i++) if (pts[i][2] < 1 && prev[i][2] < 1) peak = Math.max(peak, Math.hypot(pts[i][0] - prev[i][0], (pts[i][1] - prev[i][1]) * 16 / 9) * 1080);
    prev = pts;
    if (hold.includes(f)) {
      const h = scr(cam, hd), ft = scr(cam, s.at), r = Math.hypot(c.pos[0] - s.at[0], c.pos[2] - s.at[2]);
      if (h[1] < 0.33 || h[1] > 0.47) bad.push(`${name} f${f}: head at ${(h[1] * 100).toFixed(0)} % from the top (band 35-45)`);
      if (size && Math.abs((ft[1] - h[1]) / 0.86 - size) > 0.06) bad.push(`${name} f${f}: body fills ${((ft[1] - h[1]) / 0.86 * 100).toFixed(0)} % (want ${(size * 100).toFixed(0)})`);
      if (r < minR) bad.push(`${name} f${f}: lens ${r.toFixed(2)} m from the subject (min ${minR})`);
      if (Math.abs(h[0] - 0.5) > 0.12 && !extra) bad.push(`${name} f${f}: subject at ${(h[0] * 100).toFixed(0)} % W, not centred`);
      extra?.(f, c, cam);
    }
  }
  if (peak > limit) bad.push(`${name}: peak ${peak.toFixed(0)} px/f > ${limit}`);
  rep.push(`${name.padEnd(13)} peak ${peak.toFixed(0).padStart(3)} px/f (limit ${limit})`);
};
const fr = (s) => M.frameOn(S, 30, 8, s);
check("creep", M.creep(fr("full"), 0), 0, 60, { hold: [0], size: 0.45 });
check("punch", M.punch(fr("full"), 0, 20), 0, 60, { hold: [0] });
check("pushIn", M.pushIn(S, 30, 8, 0, 30), 0, 40, { hold: [0, 30], limit: 60 });
check("pullBack", M.pullBack(S, 30, 8, 0, 36), 0, 40, { hold: [0, 36], limit: 60 });
check("orbit", M.orbitMove(S, 20, 80, 8, 0, 48), 0, 52, { hold: [0, 48], limit: 60 }); // 60 deg / 48 f = the 1.25 deg/f rate
check("crane", M.crane(S, 30, 5, 40, 0, 30), 0, 34, { hold: [0, 30], limit: 90 });
check("aerialDrop", M.aerialDrop(S, 30, 0, 36), 0, 40, { hold: [36], limit: 130 });
check("ground", M.ground(S, 30, 0), 0, 30, { hold: [0], extra: (f, c) => { if (Math.abs(c.pos[1] - 0.3) > 0.06) bad.push(`ground: lens at ${c.pos[1].toFixed(2)} m (want 0.3)`); } });
const walk = (f) => [f < 60 ? 0 : (f - 60) * 0.03, 0, f < 60 ? -f * 0.047 : -60 * 0.047 - (f - 60) * 0.035]; // 1.4 m/s, then a turn
check("follow", M.follow(walk, 1, 0), 10, 110, { hold: [20, 50, 80, 110], subj: (f) => ({ at: walk(f) }) });
check("lead", M.lead(walk, 0), 10, 50, { hold: [20, 50], subj: (f) => ({ at: walk(f) }) });
const A = { at: [-0.6, 0, 0] }, B = { at: [0.6, 0, 0] };
check("twoShot", M.twoShot(A, B, 0), 0, 30, { hold: [0, 30], subj: () => ({ at: [0, 0, 0] }), minR: 4.2, extra: (f, c, cam) => {
  const ha = scr(cam, [-0.6, 1.55, 0]), hb = scr(cam, [0.6, 1.55, 0]);
  const va = new THREE.Vector3(-0.6, 1.55, 0).sub(cam.position).normalize(), vb = new THREE.Vector3(0.6, 1.55, 0).sub(cam.position).normalize();
  const sep = (va.angleTo(vb) * 180) / Math.PI, da = cam.position.distanceTo(new THREE.Vector3(-0.6, 1.55, 0)), db = cam.position.distanceTo(new THREE.Vector3(0.6, 1.55, 0));
  if (sep < 11 || sep > 14) bad.push(`twoShot f${f}: pair ${sep.toFixed(1)} deg apart (want 11-14)`);
  if (da > db) bad.push(`twoShot f${f}: the speaker A is farther from the lens than B`);
  for (const h of [ha, hb]) if (h[0] < 0.08 || h[0] > 0.92) bad.push(`twoShot f${f}: a head at ${(h[0] * 100).toFixed(0)} % W, off the edge`);
} });
check("overShoulder", M.overShoulder(A, B, 0), 0, 30, { hold: [0], subj: () => B, minR: 1.8, extra: (f, c, cam) => {
  const dA = Math.hypot(c.pos[0] + 0.6, c.pos[2]); if (dA < 1) bad.push(`overShoulder: lens ${dA.toFixed(2)} m from A (min 1)`);
  const hb = scr(cam, [0.6, 1.55, 0]); if (hb[0] < 0.2 || hb[0] > 0.8) bad.push(`overShoulder: B at ${(hb[0] * 100).toFixed(0)} % W`);
} });
const far = { at: [0, 0, -120] };
check("flyTo", M.flyTo(M.frameOn(S, 30, 10, "wide"), M.frameOn(far, 30, 8, "full"), 0, 75), 0, 90, { hold: [90], subj: (f) => (f >= 75 ? far : S), limit: 300, bg: FAR }); // 120 m in 75 f; 300 = the ref whip core
const toss = (f) => [f * 0.25, 3 + f * 0.12 - 0.006 * f * f, -f * 0.1];
check("objectFollow", M.objectFollow(toss, 90, 5, 0, 40), 0, 40, { hold: [], limit: 160 });
check("rideBeside", M.rideBeside((f) => [0, 2, -f * 0.5], 1), 0, 40, { hold: [], limit: 160, bg: FAR, subj: (f) => ({ at: [0, 2 - 1.548, -f * 0.5] }) }); // 0.5 m/f at 3.5 m
{ const o = fr("full"), c0 = M.creep(o, 0)(0); // pan 25 deg off the subject and back onto it, zoom, bank
  const off = [c0.look[0] + 3, c0.look[1], c0.look[2] - 1];
  check("pan", M.pan(c0.pos, off, c0.look, 0, 46), 0, 50, { hold: [50], limit: 60 }); // ~37 deg in 46 f = the 0.8 deg/f rate
  check("zoom", M.zoom(o, 40, 0, 30), 0, 34, { hold: [], limit: 60 });
  check("bank", M.bank(M.creep(o, 0), 0, 4.5, 0, 24), 0, 30, { hold: [30], limit: 60 }); }
// refs 21/22 moves (2026-11-20): band checks where a person is framed, peak screen speed for all
check("calm", M.calm(fr("full"), 0), 0, 60, { hold: [0, 60], size: 0.45, extra: (f, c) => {
  if (f === 60) { const r0 = M.calm(fr("full"), 0)(0), d0 = Math.hypot(...r0.pos.map((v, i) => v - r0.look[i])), d1 = Math.hypot(...c.pos.map((v, i) => v - c.look[i]));
    const rate = (1 - d1 / d0) / 60 * 100; if (rate > 0.12) bad.push(`calm: creeps ${rate.toFixed(2)} %/f (want <= 0.1)`); } } });
const pipe = (u) => [0, 3 - 2.5 * u, 0.2 * u]; // a pipe from a dome down to a wheel
const away = () => ({ at: [8, 0, -12] }); // camera-speed checks on the background only (the tracked object is the move's own job)
check("mechFollow", M.mechanismFollow(pipe, 30, 10, 0, 40), 0, 46, { hold: [], limit: 60, subj: away });
const track = (f) => [0, 0, -40 + 0.4 * f]; // a train at 0.4 m/f coming at the lens; it rushes past by itself
check("passBy", M.passBy(track, 100, 1), 0, 110, { hold: [], limit: 60, subj: away });
check("topDown", M.topDown({ at: [0, 0, 0], h: 12 }, 0, 0), 0, 60, { hold: [], limit: 60, extra: () => {} });
check("toolPov", M.toolPov([0, 1.2, 4], [0, 1.2, -40], 0, 30), 0, 34, { hold: [], limit: 60, bg: FAR });
check("macro", M.macro([0, 0.5, 0], 30, 10, 0), 0, 40, { hold: [], limit: 60, extra: () => {} });
{ const prop = [0.8, 1.1, 2.5], fp = M.factProp(prop, S, 1, 0);
  check("factProp", fp, 0, 40, { hold: [0], limit: 60, minR: 2.4, extra: (f, c) => { const dp = Math.hypot(...c.pos.map((v, i) => v - prop[i])); if (dp < 0.9) bad.push(`factProp: lens ${dp.toFixed(2)} m from the prop (min 0.9)`); } });
  const d = M.rackFocus(1, 0, 20, prop, HEAD); if (Math.hypot(...d.focus(20).map((v, i) => v - HEAD[i])) > 1e-6) bad.push("rackFocus: focus does not land on the subject"); }
check("timeDrift", M.timeDrift([-6, 0, -4], [6, 0, -4], 0, 90), 0, 90, { hold: [], limit: 60 });
check("rideAlong", M.rideBeside((f) => [0, 0, -f * 0.3], 1, 3.5, 0.4), 0, 40, { hold: [], limit: 160, bg: FAR, subj: (f) => ({ at: [0, -1.548, -f * 0.3] }) });
console.log(rep.join("\n"));
console.log(bad.length ? `FAIL\n  ${bad.join("\n  ")}` : "PASS: every move holds its band");
process.exit(bad.length ? 1 : 0);
