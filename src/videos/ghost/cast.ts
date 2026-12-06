// Hitler vs the Ghost Army: the cast on stage, BLOCKOUT of out/ghost/PLAN_v4.md (2026-11-15, mine, for the user's verdict).
// One gag action per line; talking = the user's VO (speech: voice frames = picture frames, the VO runs at 1x).
// Who stands where is fixed per take (nobody pops in while the lens moves); walks/runs use gait() from the distance moved.
import { beginStage, put, gait, turnTo, laughAct, take, Stage, CamInfo, FxPlace, Opt, backOut, laughMicro, bobArm, BELLY } from "../../engine/act";
import { A, mixA, mix2, REST_L, REST_R, POINT, PALM_UP, WHISPER_R, CUPM, ONE_UP } from "../../engine/arms";
import type { ArmPose, FrontOpts, SideOpts } from "../../engine/toon";
import { armRig } from "../../engine/toon";
import { SU, seedOf } from "../../engine/act";
import { FPS, smooth } from "../../engine/math";
import { shotOf, camAt, B, CABY, H11, TURRET_GI } from "./story";
import { hAt, WATER_Y, BUSH, CROSS_X, heroBarrel } from "./set";
import { CRATE, CRATE_H, GUNS, HERO_GUN, BEAT, HERO_B_FLAT, CAFE, boatAt, heroPose, tankAt, setHandProps, setCordEnd, PA, runA, runF, deskPt, deskBreak, DIVE, diveCOM } from "./props";
import { HITLER, GENERAL, SPY45, soldier, usGeneral, gi, oldMan, boy } from "./people";
import type { Outfit } from "../../engine/toon";
type V3 = [number, number, number];

type P2 = [number, number];
type Arms = FrontOpts["arms"];
const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const nrm = (d: P2): P2 => { const l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
const to = (a: P2, b: P2): P2 => nrm([b[0] - a[0], b[1] - a[1]]);
const gy = (x: number, z: number) => Math.max(hAt(x, z), WATER_Y + 0.25);
/** a move from p to q over frames [a, b] (eased), with the walk / run cycle driven by the distance (gait) */
const leg = (f: number, p: P2, q: P2, a: number, b: number, mode: "march" | "run", v: number) => {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = (g: number) => L * ss(g, a, b), k = d(f) / (L || 1);
  return { at: [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k] as P2, g: gait(d, a - 1, f, mode, v), dir: to(p, q) };
};
const lensDir = (cam: CamInfo, p: P2): P2 => to(p, [cam.pos.x, cam.pos.z]);
/** dialogue cheat (cartoon staging): face halfway between the partner and the lens, so both faces read in a two-shot */
const cheat = (cam: CamInfo, p: P2, partner: P2): P2 => { const a = to(p, partner), b = lensDir(cam, p); return nrm([a[0] + b[0], a[1] + b[1]]); };
/** a VO line spoken by this card (voice frames = picture frames) */
const say = (f: number, a: number, b: number): [number, number, number] | undefined => (f >= a - 1 && f < b + 1 ? [a, b, 0] : undefined);

/** the goon (Edison grammar, standing): the fist at the fly pumping with the smear, the other hand at rest */
const goonArms = (f: number, k = 1): Arms => ({ l: { e: [-0.2, 0.6], h: [0.04, 0.86], front: true, hold: "fist", smear: 0.55 * k, pump: (f * 0.21) % 1 } as ArmPose, r: REST_R });
const BEHIND: Arms = { l: { e: [-0.42, 0.42], h: [-0.2, 0.86], hold: "fist", front: false }, r: { e: [0.42, 0.42], h: [0.2, 0.86], hold: "fist", front: false } };
const RAISED = A([0.42, -0.16], [0.34, -0.88], "fist") /* v8 (user: it read as a wave): a fist punched straight up */, SHADE = A([0.42, -0.12], [0.47, -0.8], "palm"); // v11 (#85): a salute-shade at the brow edge (inside the head it hid behind it)
/** v11 (#81): the gun crews brace for the bang: hands clapped over their ears */
const EARS = { l: A([-0.44, -0.1], [-0.56, -0.8], "palm"), r: A([0.44, -0.1], [0.56, -0.8], "palm") };
// blender pass (user: "hands are missing when lifting up the tank"): hands were at ear height, hidden by the helmet -> up above it
const LIFT_UP = { l: A([-0.62, -0.55], [-0.46, -1.22], "open"), r: A([0.62, -0.55], [0.46, -1.22], "open") };
const LIFT_LOW = { l: A([-0.4, 0.3], [-0.5, 0.55], "open"), r: A([0.4, 0.3], [0.5, 0.55], "open") };
const HANG = { l: A([-0.2, -0.2], [0.05, -0.68], "grab"), r: A([0.2, -0.2], [0.12, -0.7], "grab") };
const THUMB_BACK = A([-0.45, 0.05], [-0.32, -0.45], "point"), SNAP = A([0.5, -0.08], [0.82, -0.44], "point"), SNAP_L = A([-0.5, -0.08], [-0.82, -0.44], "point"); // v11 (#75): out beside the head, never behind it
const PHONE_EAR = A([0.38, 0.08], [0.2, -0.5], "grab") /* v10 #69: holding the 3D receiver at his cheek */, REACH_DOWN = A([0.45, 0.25], [0.7, 0.5], "grab");
/** v14 (user: "hands wide for no reason"): the hop-run's balance arms: alternate pumps at chest-to-hip height, close to the
 *  body, with a small flap up on each hop (v13 windmilled both hands overhead for 40 f) */
const flail = (f: number): Arms => { const s = Math.sin(f * 0.55), hop = Math.max(0, Math.sin(f * 0.55 * 2)) * 0.12;
  return { l: A([-0.44, 0.12 + 0.12 * s], [-0.58, 0.2 + 0.3 * s - hop], "open"), r: A([0.44, 0.12 - 0.12 * s], [0.58, 0.2 - 0.3 * s - hop], "open") }; };

// ---- places (three x, z) ----
const H0: P2 = [BUSH[0], BUSH[2] + 1.6];   // Hitler in the bush (front leaves over his legs, the river behind)
const H1: P2 = [-4.5, 15.8];               // A: where he stops in front of his general
const G0: P2 = [-5.5, 16.5];               // the general on the meadow behind the bush
const H3: P2 = [1.0, 14.3];                // F: beside the crate + phone
const GUARDS = [0, 1, 2, 3].map((k): P2 => [-7.4 - 1.4 * k, 17.6]); // A: the general's guards (MP40s), their heads turn as the lens passes
/** the frame at which the A4 dolly (366 -> 390, x -6.4 -> -10.4) passes guard k */
const passOf = (p: P2) => 366 + ((p[0] + 6.6) / -3.0) * 18;
/** Volkssturm: old men + boys (every third one a boy) */
const vol = (k: number): Outfit => (k % 3 === 2 ? boy(k) : oldMan(k));
/** v5 ARMY (user: "a real literal army like the new reference"): marching blocks of ranks. o = the front rank's centre at
 *  u 0, dir = the way they face + march, travel metres over frames u; i = row * cols + col */
type Block = { o: P2; dir: P2; rows: number; cols: number; sp: number; travel: number; u: [number, number]; key: string; base: number };
const blockAt = (K: Block, i: number, f: number) => {
  const r = Math.floor(i / K.cols), c = i % K.cols, side: P2 = [-K.dir[1], K.dir[0]], k = ss(f, K.u[0], K.u[1]), off = K.travel * k - r * K.sp;
  const j = Math.sin(i * 12.9898) * 43758.5, jit = (j - Math.floor(j) - 0.5) * 0.35; // not a perfect grid
  return { p: [K.o[0] + K.dir[0] * off + side[0] * ((c - (K.cols - 1) / 2) * K.sp + jit), K.o[1] + K.dir[1] * off + side[1] * ((c - (K.cols - 1) / 2) * K.sp + jit)] as P2, moving: K.travel > 0 && f > K.u[0] && f < K.u[1] };
};
/** A5 "the other half": a towpath column + a meadow block marching east onto the bush (they arrive as the crane lands) */
const OTHER_HALF: Block[] = [
  { o: [-82, 9.4], dir: [1, 0], rows: 22, cols: 4, sp: 1.3, travel: 74, u: [B.OTHER[0] - 6, 434], key: "tow", base: 300 },
  { o: [-80, 15.7], dir: [1, 0], rows: 20, cols: 6, sp: 1.35, travel: 64, u: [B.OTHER[0] - 6, 436], key: "mdw", base: 400 },
];
/** C (v7, #33): the rifle line on the bank: x every 1.6 m, two ranks (front kneeling at z 6.6, rear standing at 7.8), the
 *  bush, the MG nests and the RHEIN sign left clear */
const RIFLES: [number, number, number][] = (() => { const o: [number, number, number][] = [];
  for (let x = -44; x <= 44; x += 1.3) { if ((x > -5.5 && x < 8.5) || Math.abs(x - 19.5) < 2.6 || Math.abs(x + 19) < 2.6) continue; o.push([x, 6.6, 1], [x + 0.65, 7.8, 0]); if (Math.abs(x) < 34) o.push([x + 0.3, 9.0, 0]); } return o; })(); // v11 (#77): three ranks, 1.3 m
const RIFLE_DOWN = { l: A([-0.36, 0.3], [-0.05, 0.42], "grab"), r: A([0.36, 0.3], [0.18, 0.5], "grab") }, RIFLE_AIM = { l: A([-0.34, 0.06], [0.04, 0.0], "grab"), r: A([0.34, 0.1], [0.24, 0.02], "grab") }; // v11: shouldered
/** C: half of Germany packing the bank either side of the bush, facing him, and the reserve behind the gun line */
const HALF_GERMANY: Block[] = [
  { o: [-11, 11.2], dir: [0, 1], rows: 3, cols: 11, sp: 1.3, travel: 0, u: [0, 1], key: "bankW", base: 300 },
  { o: [11.5, 11.2], dir: [0, 1], rows: 3, cols: 11, sp: 1.3, travel: 0, u: [0, 1], key: "bankE", base: 400 },
  { o: [-22, 31], dir: [0, -1], rows: 6, cols: 20, sp: 1.5, travel: 0, u: [0, 1], key: "resv", base: 500 },
];
/** E: GI infantry following the real tanks down the far ramp */
const GI_COLUMN: Block[] = [
  { o: [566 - 4.2, -60], dir: [0, 1], rows: 12, cols: 2, sp: 1.4, travel: 6, u: [1352, 1462], key: "giW", base: 700 },
  { o: [566 + 4.4, -62], dir: [0, 1], rows: 12, cols: 2, sp: 1.4, travel: 6, u: [1352, 1462], key: "giE", base: 760 },
];
const armyOutfit = (K: Block, i: number): Outfit => (K.key.startsWith("gi") ? gi(i) : i % 4 === 1 ? vol(i) : soldier(i));
const army = (out: Stage, cam: CamInfo, t: number, f: number, blocks: Block[], face?: P2) => {
  for (const K of blocks) for (let i = 0; i < K.rows * K.cols; i++) {
    const { p, moving } = blockAt(K, i, f), boy = !K.key.startsWith("gi") && i % 4 === 1 && i % 3 === 2;
    put(out, cam, t, armyOutfit(K, i), `${K.key}${i}`, K.base + i, p[0], hAt(...p), p[1], { expr: i % 5 === 2 ? "grin" : i % 7 === 3 ? "smile_closed" : "stern", scale: boy ? 0.86 : 1,
      mode: moving ? "march" : "stand", phase: (f * 0.055 + (i % 7) * 0.13) % 1 }, face ? to(p, face) : K.dir);
  }
};
/** B: where the spy is: in the boat, leaping out (466-474), running to the bush */
const spyAt = (f: number) => {
  const [bx, by, bz] = boatAt(f), shore: P2 = [bx - 0.2, bz + 1.3];
  if (f < BEAT.BOAT[1]) return { at: [bx, bz] as P2, y: by + 0.15, mode: "sit" as FrontOpts["mode"], phase: 0, stride: 1, crouch: 1.2, lift: 0, dir: null as P2 | null };
  const m = leg(f, shore, SPY_S, B.SPY_RUN[0] + 6, B.SPY_RUN[1], "run", 4.2), j = ss(f, BEAT.BOAT[1], B.SPY_RUN[0] + 6), jumping = f < B.SPY_RUN[0] + 6;
  const at: P2 = jumping ? [bx + (shore[0] - bx) * j, bz + (shore[1] - bz) * j] : m.at;
  return { at, y: (by + 0.15) * (1 - j) + gy(...at) * j, mode: (jumping ? "run" : m.g.mode) as FrontOpts["mode"], phase: m.g.phase, stride: m.g.stride, crouch: 1.2 * (1 - j), lift: 0.55 * Math.sin(Math.PI * j), dir: m.dir };
};
const FAR_BANK: P2 = [-0.06, -1]; // C: toward the tank army across the river
const SPY_S: P2 = [2.2, 13.2];
const ART = { paint: [-2.15, -64.6] as P2, sketch: [-0.85, -64.7] as P2, pump: [3.3, -61.6] as P2, board: [-2.75, -63.7] as P2 }; // the board at his left-front: he paints it in 3/4, face to the lens

// ---- effect cards ----
const leafDraw = (seed: number, n = 26, k = 1) => (p: Parameters<FxPlace["draw"]>[0]) => {
  for (let i = 0; i < n; i++) { const a = Math.sin(i * 12.9898 + seed) * 43758.5, r = a - Math.floor(a), b2 = Math.sin(i * 78.233 + seed) * 12543.1, q = b2 - Math.floor(b2);
    p.ell(20 + r * 216, 30 + q * 206, k * (22 + 14 * ((r + q) % 1)), k * (13 + 6 * q), ["#5f7a3a", "#7d9a4a", "#4a6630", "#93ad5c"][i % 4], k > 0.5 ? 2 : 1, 0, 360, r * 180); }
};
/** leaf clusters in front of the lens: frame 0 = the loop's last frame (they ring the frame edges; the lens pushes past) */
const lensLeaves = (): FxPlace[] => [[-0.42, 0.42], [0.46, 0.3], [-0.5, -0.38], [0.44, -0.48], [0.05, 0.62]].map(([sx, sy], i) => {
  const P = [0.55, hAt(0.55, 15.9) + 1.45, 15.9], fw = nrm([-0.55, -3.3]), R = [-fw[1], fw[0]];
  return { key: `leafL|${i}`, cw: 256, ch: 256, draw: leafDraw(i * 3.1), x: P[0] + fw[0] * 0.75 + R[0] * sx * 1.08, y: P[1] + sy * 1.1 - 0.05, z: P[2] + fw[1] * 0.75 + R[1] * sx * 1.08, w: 0.24, h: 0.24 };
});
const capDraw = (p: Parameters<FxPlace["draw"]>[0]) => { p.ell(128, 140, 92, 36, "#717b66", 6); p.ell(128, 112, 70, 44, "#717b66", 6, 180, 360); p.ell(128, 150, 74, 10, "#2f3a30", 0); p.line([[70, 136], [186, 136]], "#e2b14a", 6, false); };
const lantern = (f: number): FxPlace => {
  const br = 1 + 0.05 * Math.sin(f * 0.9) + 0.03 * Math.sin(f * 2.3);
  return { key: "lantern", cw: 256, ch: 256, soft: true, draw: (p) => { for (let k = 10; k >= 1; k--) p.ell(128, 128, 12 * k, 12 * k, `rgba(255,${190 + 5 * k},${110 + 8 * k},0.05)`, 0); },
    x: H0[0] + 1.3, y: gy(...H0) + 1.1, z: H0[1] - 0.5, w: 1.3 * br, h: 1.3 * br };
};
const nest = (f: number): FxPlace => { const [x, y, z] = heroBarrel(f), bob = Math.abs(Math.sin(f * 0.5)) > 0.7 ? 1 : 0, yawn = f >= 984 && f < 998 ? 1 : 0;
  return { key: `nest|${bob}|${yawn}`, cw: 256, ch: 256, draw: (p) => {
    p.ell(68, 160 - 4 * bob, 15, 17, "#f2d27a", 4); p.ell(190, 162 + 4 * bob, 15, 17, "#f2d27a", 4); // eggs peeking out either side
    p.ell(128, 128, 62, 50, "#4a7ac8", 7); p.ell(150, 82, 38, 36, "#4a7ac8", 7); p.ell(104, 140, 30, 20, "#3a62a8", 4, 0, 360, -20); // the bird: body, head, wing
    p.ell(150, 104, 26, 16, "#f4f0e2", 0); // its white chest
    if (yawn) { p.poly([[182, 80], [226, 70], [188, 88]], "#e8a43c", 3); p.poly([[182, 88], [222, 104], [188, 94]], "#e8a43c", 3); p.line([[150, 74], [166, 76]], "#241726", 4, false); } // beak wide, eye shut
    else { p.poly([[184, 80], [214, 88], [184, 94]], "#e8a43c", 3); p.ell(162, 74, 7, 8, "#241726", 0); p.ell(164, 71, 2.5, 2.5, "#ffffff", 0); }
    p.ell(128, 196, 104, 36, "#8a6440", 6); for (let i = 0; i < 10; i++) p.line([[34 + i * 20, 176], [52 + i * 18, 214]], "#6a4a2e", 4, false); // the nest bowl over the bird's belly
  }, x, y: y + 0.66, z, w: 1.25, h: 1.25 }; }; // v11: a bird you can read, nesting ON the barrel
const starBoard = (): FxPlace => ({ key: "starBoard", cw: 256, ch: 256, draw: (p) => { p.poly([[10, 10], [246, 10], [246, 246], [10, 246]], "#6a6e4a", 6);
  const pts: [number, number][] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 40 : 100; pts.push([128 + Math.cos(a) * r, 128 + Math.sin(a) * r]); } p.poly(pts, "#f4f2ea", 0);
}, x: ART.board[0], y: gy(...ART.board) + 1.0, z: ART.board[1], w: 0.85, h: 0.85 });
const footPump = (f: number): FxPlace => { const k = f >= BEAT.PUMP[0] && f < BEAT.PUMP[1] ? Math.abs(Math.sin(((f - BEAT.PUMP[0]) / ((BEAT.PUMP[1] - BEAT.PUMP[0]) / 6)) * Math.PI)) : 0, q = Math.round(k * 4) / 4;
  return { key: `pump|${q}`, cw: 256, ch: 128, draw: (p) => { p.poly([[40, 90], [216, 90], [216, 118], [40, 118]], "#3a3a32", 5); p.line([[60, 90], [200, 90 - 50 * (1 - q)]], "#5a5e44", 14);
    p.line([[216, 104], [256, 70]], "#2a2a2a", 8, false); }, x: ART.pump[0] + 0.55, y: gy(...ART.pump) + 0.15, z: ART.pump[1] - 0.2, w: 0.7, h: 0.35 }; };
const sweat = (x: number, y: number, z: number, f: number): FxPlace => ({ key: "sweat", cw: 64, ch: 96, draw: (p) => p.poly([[32, 6], [52, 60], [32, 90], [12, 60]], "#bfe6ff", 4),
  x, y: y + 2.15 - 0.002 * (f % 40), z, w: 0.12, h: 0.18 });
const splash = (x: number, y: number, z: number, f: number, i: number): FxPlace => { const q = Math.round(((f * 0.15 + i * 0.37) % 1) * 6) / 6;
  return { key: `splash|${q}`, cw: 256, ch: 256, soft: true, draw: (p) => { for (let k = 0; k < 7; k++) p.ell(128 + Math.cos(k) * 70 * q, 150 - 90 * q - k * 4, 26 * (1 - q) + 6, 22 * (1 - q) + 6, `rgba(250,253,255,${(0.9 * (1 - q)).toFixed(2)})`, 0); },
    x, y: y + 0.6 + q, z, w: 2.4, h: 2.4 }; };

/** v12: a sheet of paper off the desk (map / orders) */
const paperDraw = (p: Parameters<FxPlace["draw"]>[0]) => { p.poly([[8, 8], [120, 4], [116, 88], [4, 90]], "#f2ead6", 4); for (let k = 0; k < 4; k++) p.line([[18, 24 + k * 16], [100, 22 + k * 16]], "#9a8a6a", 3, false); };
/** v8: the dust kicked up when the desk snaps (#46) */
const dustPuff = (x: number, y: number, z: number, g: number, i: number): FxPlace => { const q = Math.round(Math.min(1, g / 15) * 6) / 6;
  return { key: `dust|${q}|${i}`, cw: 256, ch: 256, soft: true, draw: (p) => { for (let k = 0; k < 6; k++) p.ell(128 + Math.cos(k * 1.7 + i) * 60 * q, 160 - 50 * q - k * 5, 30 * (1 - q) + 14, 24 * (1 - q) + 10, `rgba(196,170,128,${(0.75 * (1 - q)).toFixed(2)})`, 0); },
    x, y: y + 0.25 + 0.3 * q, z, w: 1.2, h: 1.2 }; };
// =====================================================================================================================
/** v7 (#25 #29 #30 #36: "facing straight to the cam = flat 2D"): cartoon talk staging, ref cart courtyard: a person turns
 *  `deg` off the lens toward the side of the screen his partner is on (never squared to the lens, never his back to it) */
const face = (cam: CamInfo, p: P2, partner: P2, deg = 38): P2 => {
  const l = lensDir(cam, p), sx = (partner[0] - p[0]) * cam.right.x + (partner[1] - p[1]) * cam.right.z, a = ((sx >= 0 ? -1 : 1) * deg * Math.PI) / 180;
  return [l[0] * Math.cos(a) - l[1] * Math.sin(a), l[0] * Math.sin(a) + l[1] * Math.cos(a)];
};
const easeOut = (u: number) => { const x = Math.min(1, Math.max(0, u)); return 1 - (1 - x) * (1 - x); };
/** OUR approved laugh (motion study r4 / r9, as Harald + Weinsberg): the pop (backOut 3 f), the head tips back and tilts,
 *  laughMicro "ha"s every 5-6 f that never freeze, hands to the belly in 5 f; g = frames since the pop (#28) */
const ourLaugh = (g: number, i: number, sR: number): Opt => {
  const pop = backOut(g / 3, 1.0), m = laughMicro(g - 3, i);
  return { expr: "laugh", headUp: 0.08 * pop + m.hu, pitch: -0.5 * pop + m.pt, headTilt: -12 * sR * easeOut(g / 7) + m.hT, tilt: -4 * sR * easeOut(g / 7) + m.tl,
    crouch: 0.12 * easeOut(g / 6) + 0.05 * m.hat, arms: { l: bobArm(mixA(REST_L, BELLY!.l!, smooth(g / 5)), m.hand), r: bobArm(mixA(REST_R, BELLY!.r!, smooth(g / 5)), m.hand) } };
};

// ---- A (PLAN_v7): the hook in the bush (shot 1) -> the burst out, the hop-run to his general at his field table, the yell,
// the general's laugh, his army, "the other half" (shot 2)
const { H0: AH0, H1: AH1, G0: AG0, TABLE: ATAB } = PA;
const shotA1 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  // gooning behind the bush, 3/4 to the lens (#21: the halves part to give a clear view), the bush shaking with each pump
  put(out, cam, t, HITLER, "hitler", 1, AH0[0], hAt(...AH0), AH0[1], { expr: "goon", arms: goonArms(f), pantsDown: 1, tilt: 1.2 * Math.sin(f * 0.21 * 2 * Math.PI) }, face(cam, AH0, [AH0[0] - 3, AH0[1]], 22));
};
const GEN_SIP = A([0.34, 0.08], [0.1, -0.3], "grab"), GEN_MUG = A([0.36, 0.3], [0.3, 0.3], "grab"), GEN_MAP = A([-0.34, 0.3], [-0.2, 0.62], "palm");
const GEN_CAP = A([-0.36, -0.2], [-0.08, -0.92], "palm"), GEN_PUT = A([0.4, 0.35], [0.5, 0.75], "grab");
const BACK_PT = A([0.45, 0.0], [0.86, 0.05], "point"), THUMB_OVER = A([0.4, -0.05], [0.18, -0.55], "point");
const AKIMBO_L = A([-0.5, 0.25], [-0.32, 0.55], "fist"), AKIMBO_R = A([0.5, 0.25], [0.32, 0.55], "fist");
/** the general's mug spot on the table */
const MUG_TABLE: V3 = [ATAB[0] + 0.45, 0, ATAB[1] - 0.05];
/** the general from "His general laughs" (281): held in -> the burst on "laughs" (296) -> keeps giggling through his line,
 *  the thumb over his shoulder at the army on "half of Germany" */
const laughA = (f: number, sR: number): Opt => {
  if (f < B.LAUGH) return { expr: "holdin", tilt: f % 2 ? 1.4 : -1.4, crouch: 0.06 + 0.02 * (f % 2), headUp: 0.01 * (f % 3), arms: { l: mixA(REST_L, BELLY!.l!, ss(f, 284, 292)), r: REST_R } };
  const o = ourLaugh(f - B.LAUGH, 2, sR);
  if (f < B.JAB[0] - 2) return o;
  const k = ss(f, B.HALF - 8, B.HALF), m = laughMicro(f - B.LAUGH, 2);
  return { ...o, expr: f < B.HALF ? "laugh" : "grin", crouch: 0.05, headUp: 0.4 * m.hu, pitch: 0.3 * m.pt, tilt: 0.6 * m.tl,
    arms: { l: bobArm(BELLY!.l!, m.hand), r: mixA(BELLY!.r!, THUMB_OVER, k) } };
};
const shotA2 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  // Hitler: the shock in the bush (the tanks) -> bursts out at the lens -> hop-runs to the table, trousers at the ankles ->
  // stops, catches breath -> the yell (points back at the bush) -> listens, fists on hips -> "Then move the other half too" (the snap)
  const R = runA(f), PK = PA.PEEK, SL = PA.SLAM;
  // v8 (#45): peeking over the low bush at the tanks across the river (his back to the lens) -> turns round (148-156) -> the
  // hop-run at the lens and on to the desk (#46) -> wind-up (205-211) -> SLAMS both fists on it (214, it snaps) -> the yell
  let at: P2 = PK, dir: P2 = turnTo([-0.12, -1], to(PK, [cam.pos.x, cam.pos.z]), (f - 148) / 8), mode: FrontOpts["mode"] = "stand", phase = 0, stride = 1, lift = 0, tilt = 0, crouch = 0;
  let expr: FrontOpts["expr"] = "shock", arms: Arms = { l: A([-0.42, 0.05], [-0.62, 0.3], "open"), r: A([0.42, 0.05], [0.62, 0.3], "open") };
  if (f < 148) { crouch = 0.12; tilt = 4 * Math.sin(f * 0.35); } // the peek: hands on the leaves, leaning to see
  if (f >= PA.RUN_F[0]) {
    const g = gait((q) => runA(q).d, PA.RUN_F[0] - 1, f, "run", 2.8), running = f < PA.RUN_F[1];
    at = R.p; mode = running ? g.mode : "stand"; phase = g.phase; stride = 0.45 * (g.stride ?? 1); dir = R.dir;
    if (running) { lift = 0.2 * Math.abs(Math.sin(((f - PA.RUN_F[0]) / (PA.RUN_F[1] - PA.RUN_F[0])) * 4 * Math.PI)); arms = flail(f); tilt = -6; if (f > 200) dir = turnTo(R.dir, face(cam, AH1, AG0, 30), (f - 200) / 9); }
    else dir = face(cam, AH1, AG0, f >= B.OTHER[0] - 6 ? 42 : 34);
    // the slam: fists up (anticipation) -> down on the desk (3 f) -> held there as it snaps, glaring -> the yell
    // v12 (#91 "do the breaking act properly, you can't even tell when it broke"): he arrives and glares (204-224) -> on "MOVE"
    // the fists go up high overhead, leaning back (wind-up 224-234) -> a 2 f hold -> the strike (3 f) -> fists on the snapped desk,
    // a body squash + rebound, the camera kick, dust + papers flying -> still yelling, he points back at the bush
    const CLENCH = { l: A([-0.42, 0.2], [-0.5, 0.56], "fist"), r: A([0.42, 0.2], [0.5, 0.56], "fist") };
    const SLAM_UP = { l: A([-0.46, -0.36], [-0.66, -0.98], "fist"), r: A([0.46, -0.36], [0.66, -0.98], "fist") } /* high + wide: inside the head width they hid behind it */, SLAM_DN = { l: A([-0.2, 0.24], [0.18, 0.6], "fist"), r: A([0.46, 0.2], [0.62, 0.58], "fist") }; // both fists on the desk top at his side (screen-right in this lens)
    if (f >= 204 && f < SL + 14) { const settle = ss(f, 204, 212), up = ss(f, SL - 14, SL - 5), dn = ss(f, SL - 3, SL), g = f - SL;
      arms = mix2(mix2(mix2(flail(f) as typeof CLENCH, CLENCH, settle), SLAM_UP, up), SLAM_DN, dn);
      expr = f < B.YELL[0] ? "angry" : "yell";
      tilt = f < SL - 3 ? -5 * up : g < 0 ? 6 * dn : 6 * Math.exp(-g / 4) * Math.cos(g * 0.9);       // leans back, then the strike throws him forward
      crouch = f < SL - 14 ? 0.05 + 0.03 * Math.sin(f * 0.6) /* panting */ : g < 0 ? 0.06 * up : 0.22 * Math.exp(-g / 5);  // squash on impact, rebound
    }
    else if (f >= SL + 14) expr = f < B.YELL[1] ? "yell" : f < B.OTHER[0] - 4 ? "annoyed" : "stern";
    if (f >= SL + 14 && f < B.YELL[1] + 4) arms = { l: mixA(SLAM_DN.l, REST_L, ss(f, SL + 14, SL + 20)), r: mixA(SLAM_DN.r, BACK_PT, ss(f, SL + 14, SL + 20)) };
    if (f >= B.YELL[1] + 4 && f < B.OTHER[0]) arms = { l: AKIMBO_L, r: AKIMBO_R };
    // v13 (verifier r1: the snap hand landed on the general's head, screen-right of him): the snap on his OTHER (screen-left) hand
    if (f >= B.OTHER[0]) arms = { l: mixA(AKIMBO_L, SNAP_L, ss(f, B.SNAP - 6, B.SNAP)), r: AKIMBO_R };
  }
  put(out, cam, t, HITLER, "hitler", 1, at[0], hAt(at[0], at[1]), at[1], {
    expr, arms, mode, phase, stride, lift, tilt, crouch, pantsDown: 1, swaps: [148 / FPS, 205 / FPS, B.YELL[0] / FPS, (B.YELL[1]) / FPS, (B.OTHER[0] - 4) / FPS],
    speech: say(f, B.YELL[0], B.YELL[1]) ?? say(f, B.OTHER[0], B.OTHER[1]),
    headUp: f < 148 ? 0.03 * Math.abs(Math.sin(f * 0.5)) : f >= 150 && f < 160 ? 0.08 * take(f - 150) : f >= SL - 14 && f < SL - 3 ? 0.06 * ss(f, SL - 14, SL - 6) : f >= SL && f < SL + 8 ? 0.06 * take(f - SL) : f >= B.SNAP && f < B.SNAP + 8 ? 0.05 * take(f - B.SNAP) : 0,
  }, dir);
  if (f >= SL && f < SL + 16) for (let i = 0; i < 3; i++) out.fx.push(dustPuff(ATAB[0] + (i - 1) * 0.5, hAt(...ATAB), ATAB[1] - 0.3, f - SL, i));
  if (f >= SL && f < SL + 40) for (let i = 0; i < 3; i++) { const tt = (f - SL) / 30, sd = i - 1, R = cam.right; // v12: the map + papers jump off the desk and flutter down
    const y = Math.max(0.05, 0.85 + 2.4 * tt - 2.2 * tt * tt * (1 + 0.3 * i)), x = sd * 0.9 * tt + 0.08 * Math.sin(f * 0.5 + i);
    out.fx.push({ key: `paper${i}`, cw: 128, ch: 96, draw: paperDraw, x: ATAB[0] + R.x * x, y: hAt(...ATAB) + y, z: ATAB[1] + R.z * x - 0.2, w: 0.34, h: 0.25, rot: 0.9 * Math.sin(f * 0.35 + i * 2) }); }
  // the general (#26): busy over his map with a coffee (mouth shut) -> the screaming: looks up, sets the mug down, turns ->
  // blown back by the yell, one hand keeps his cap on -> holds in a snicker -> bursts out laughing (our laugh, #28) ->
  // "but sir, half of Germany..." thumb over his shoulder at the army, still giggling
  let gdir: P2 = [0, -1], go: Opt = { expr: "neutral", crouch: 0.14, arms: { l: GEN_MAP, r: GEN_MUG }, headTilt: 4 };
  if (f >= 160 && f < 182) go = { ...go, arms: { l: GEN_MAP, r: genMugArm(f) }, expr: f >= 165 && f < 177 ? "smile_closed" : "neutral" };
  if (f >= 198) { gdir = turnTo([0, -1], face(cam, AG0, AH1, 30), (f - 204) / 8);
    go = { expr: "shock", crouch: 0.14 * (1 - ss(f, 198, 204)), arms: { l: REST_L, r: f < 210 ? genMugArm(f) : mixA(GEN_PUT, REST_R, ss(f, 210, 216)) }, headUp: f < 208 ? 0.07 * take(f - 198) : 0 }; }
  if (f >= PA.SLAM && f < B.YELL[0]) go = { expr: "shock", headUp: 0.1 * take(f - PA.SLAM), tilt: -5 * Math.exp(-(f - PA.SLAM) / 6), arms: { l: A([-0.5, -0.05], [-0.66, -0.4], "open"), r: A([0.5, -0.05], [0.66, -0.4], "open") } };
  if (f >= B.YELL[0]) { const k = f < B.YELL[1] ? 1 : 1 - ss(f, B.YELL[1], B.YELL[1] + 8);
    go = { expr: f < B.YELL[1] ? "pained" : "shock", tilt: -8 * k - 2 * k * Math.sin(f * 1.9), headTilt: 5 * k, arms: { l: A([-0.5, -0.05], [-0.66, -0.4 * k + 0.3 * (1 - k)], "open"), r: A([0.5, -0.05], [0.66, -0.4 * k + 0.3 * (1 - k)], "open") } }; }
  if (f >= PA.SLAM && f < PA.SLAM + 8) go = { ...go, headUp: 0.12 * take(f - PA.SLAM), crouch: 0.12 * Math.exp(-(f - PA.SLAM) / 4) }; // v12: jolted by the strike
  if (f >= 281) { gdir = face(cam, AG0, AH1, 34); go = laughA(f, 1); }
  // v10 (#52): the yell blows his cap off: it tumbles straight at the lens (fills the frame, then gone past it); bare head after
  if (f >= B.CAP[0] && f < B.CAP[1]) { const k = ss(f, B.CAP[0], B.CAP[1]), y0 = hAt(...AG0) + 1.95, ex = cam.pos.x - cam.right.x * 0.05, ey = cam.pos.y - 0.12, ez = cam.pos.z - cam.right.z * 0.05;
    out.fx.push({ key: "cap", cw: 256, ch: 192, draw: capDraw, x: AG0[0] + (ex - AG0[0]) * k, y: y0 + (ey - y0) * k + 0.6 * Math.sin(Math.PI * k), z: AG0[1] + (ez - AG0[1]) * k, w: 0.42, h: 0.32, rot: 0.6 * Math.sin(f * 0.8) }); }
  put(out, cam, t, f >= B.CAP[0] ? { ...GENERAL, hat: "hair", hair: "#6e655e" } : GENERAL, "general", 2, AG0[0], hAt(...AG0), AG0[1], { ...go, swaps: [198 / FPS, PA.SLAM / FPS, B.YELL[0] / FPS, 281 / FPS, B.LAUGH / FPS], speech: say(f, B.JAB[0], B.JAB[1]) }, gdir);
};

// ---- B (PLAN_v7, user #32: "the sentence says spy runs in from cafe but he is shown boating"): the café on the far bank at
// night, the spy bursts out of its door (the drunk generals toasting in the lit window behind him) -> 8 f dissolve -> he runs
// in to the bush and tells Hitler; his bottle is always IN his hand (#32 floating bottle)
const [CX, CZ] = CAFE;
const SPY_DOOR: P2 = [CX, CZ + 2.4], SPY_OUT: P2 = [CX + 0.9, CZ + 9.2];
/** B2 (v10 #56): his cabin (dressing.ts dressCabin): him by the cot, the spy in through the door, stopping beside him */
const CAB_H: P2 = [60.7, 26.5], CAB_DOOR: P2 = [61.45, 24.4], SPY_B1: P2 = [61.45, 26.95]; // v11: clear of the new desk along the window wall
const GEN_WIN: P2[] = [[CX - 2.55, CZ + 1.75], [CX - 1.75, CZ + 2.05]];
const BOT_RUN = A([0.42, 0.28], [0.5, 0.5], "grab"), BOT_SWIG = A([0.3, 0.12], [0.1, -0.34], "grab"), BOT_LOW = A([0.4, 0.3], [0.42, 0.62], "grab");
const spyArmB = (f: number): ArmPose => f < B.SWIG[0] - 4 ? BOT_RUN : f < B.SWIG[1] ? mixA(BOT_LOW, BOT_SWIG, ss(f, B.SWIG[0] - 4, B.SWIG[0] + 2) * (1 - ss(f, B.SWIG[1] - 4, B.SWIG[1]))) : BOT_LOW;
/** the spy at frame f: inside the door -> bursting out (470) -> running at the lens (café shot 3); running in to the bush (shot 9) */
const spyB = (id: number, f: number) => {
  if (id === 3) { const m = leg(f, SPY_DOOR, SPY_OUT, B.SPY_RUN[0], 506, "run", 4.6); return { at: m.at, dir: m.dir, g: m.g, moving: f > B.SPY_RUN[0] && f < 506 }; }
  const m = leg(f, CAB_DOOR, SPY_B1, 505, 524, "run", 4.6); return { at: m.at, dir: m.dir, g: m.g, moving: f > 505 && f < 524 };
};
const genWinArm = (f: number, k: number): ArmPose => { const up = f >= 486 && f < 498 ? 1 : 0; return A([0.38, 0.1], [0.3 - 0.18 * up * (k ? -1 : 1), -0.32 - 0.1 * up], "grab"); };
const shotB = (out: Stage, cam: CamInfo, f: number, t: number, id: number) => {
  const s = spyB(id, f), panting = id === 9 && f >= 524 && f < B.SPY_SAY[0], fy = (p: P2) => (id === 9 ? CABY : hAt(...p));
  let dir = s.moving ? s.dir : id === 3 ? lensDir(cam, s.at) : face(cam, SPY_B1, CAB_H, 34);
  if (id === 9 && f >= 524) dir = turnTo(s.dir, face(cam, SPY_B1, CAB_H, 34), (f - 524) / 7);
  const arms: Arms = { l: s.moving ? A([-0.45, 0.2], [-0.55 + 0.25 * Math.sin(f * 0.6), 0.4], "fist") : f >= 556 && f < 600 ? ONE_UP : REST_L, r: spyArmB(f) };
  put(out, cam, t, SPY45, "spy", 3, s.at[0], fy(s.at), s.at[1], {
    expr: id === 3 ? "nervous" : f < B.SPY_SAY[0] ? "nervous" : f < 556 ? "sly" : "yell", mode: s.moving ? s.g.mode : "stand", phase: s.g.phase, stride: s.g.stride,
    crouch: panting ? 0.12 + 0.04 * Math.sin(f * 0.9) : 0, headUp: f >= B.SWIG[1] && f < B.SWIG[1] + 8 ? 0.07 * take(f - B.SWIG[1]) : 0,
    tilt: s.moving ? -5 : 0, swaps: [B.SPY_RUN[0] / FPS, B.SPY_SAY[0] / FPS, 556 / FPS], speech: say(f, B.SPY_SAY[0], B.SPY_SAY[1]),
  }, dir);
  if (id === 3) { // the two "drunk generals" toasting in the café window (clink on 492)
    GEN_WIN.forEach((p, k) => put(out, cam, t, usGeneral(k), "usgen" + k, 80 + k, p[0], hAt(CX, CZ) + 0.16, p[1], { expr: "laugh", ...ourLaughLite(f, k), arms: { l: REST_L, r: genWinArm(f, k) } }, face(cam, p, GEN_WIN[1 - k], 40)));
    return;
  }
  // Hitler (v10 #56): gooning in his cabin by the cot -> the door bangs open, he spins round to listen -> "your bush": the shock,
  // then the thought bubble (his bush flattened, him crying over it) and real tears
  const listen = f >= 512, cry = f >= B.SHOCK_B + 8;
  put(out, cam, t, HITLER, "hitler", 1, CAB_H[0], CABY, CAB_H[1], {
    expr: !listen ? "goon" : f < B.SHOCK_B ? "nervous" : !cry ? "shock" : "pained", arms: !listen ? goonArms(f) : cry ? { l: A([-0.36, 0.05], [-0.12, -0.42], "fist"), r: A([0.36, 0.05], [0.12, -0.42], "fist") } : { l: REST_L, r: REST_R }, pantsDown: 1,
    tears: cry ? 1 : undefined, tilt: cry ? 2 * Math.sin(f * 0.9) : 0,
    swaps: [512 / FPS, B.SHOCK_B / FPS, (B.SHOCK_B + 8) / FPS], headUp: f >= 512 && f < 520 ? 0.06 * take(f - 512) : f >= B.SHOCK_B && f < B.SHOCK_B + 8 ? 0.08 * take(f - B.SHOCK_B) : 0,
  }, listen ? face(cam, CAB_H, SPY_B1, 30) : face(cam, CAB_H, [CAB_H[0] - 3, CAB_H[1]], 22));
  if (f >= 573) { const k = Math.min(1, (f - 573) / 6), // v11 (#76): fully up at 579
    q = Math.round((0.4 + 0.6 * backOut(k, 1.2)) * 10) / 10;
    out.fx.push({ key: "thought|" + q, cw: 512, ch: 420, draw: thoughtDraw, x: CAB_H[0] + cam.right.x * 0.3, y: CABY + 2.1, z: CAB_H[1] + cam.right.z * 0.3, w: 1.3 * q, h: 1.07 * q }); }
};
/** v10 (#56): the thought bubble: his bush smashed flat by tank tracks, leaves flying, and him on his knees crying over it */
const thoughtDraw = (p: Parameters<FxPlace["draw"]>[0]) => {
  const lobes: [number, number, number, number][] = [[256, 180, 210, 140], [120, 150, 92, 82], [390, 150, 96, 84], [190, 80, 96, 66], [320, 76, 96, 64], [140, 250, 96, 70], [370, 250, 100, 70]];
  for (const [x, y, rx, ry] of lobes) p.ell(x, y, rx + 9, ry + 9, "#241726", 0);
  p.ell(70, 372, 26, 20, "#241726", 0); p.ell(36, 404, 15, 12, "#241726", 0);
  for (const [x, y, rx, ry] of lobes) p.ell(x, y, rx, ry, "#fbf8ef", 0);
  p.ell(70, 372, 19, 13, "#fbf8ef", 0); p.ell(36, 404, 9, 6, "#fbf8ef", 0);
  // the ground + tank track marks right across it
  p.poly([[70, 270], [450, 270], [450, 290], [70, 290]], "#b89a6a", 0);
  for (let i = 0; i < 9; i++) p.poly([[120 + i * 34, 262], [140 + i * 34, 262], [136 + i * 34, 276], [116 + i * 34, 276]], "#5a4a3a", 0);
  // the smashed bush: two flattened halves splayed apart, snapped twigs, leaves in the air
  p.ell(300, 258, 70, 18, "#5f8a3a", 4); p.ell(390, 250, 50, 22, "#4f7a30", 4, 0, 360, 18);
  p.line([[330, 250], [348, 222]], "#6a4a2e", 5); p.line([[348, 222], [362, 236]], "#6a4a2e", 4); p.line([[286, 252], [272, 226]], "#6a4a2e", 5);
  for (const [x, y, r] of [[250, 150, 12], [300, 120, 10], [420, 170, 11], [360, 110, 9], [220, 200, 10]]) p.ell(x, y, r, r * 0.6, "#6f9a42", 3, 0, 360, x);
  // him, kneeling, wailing, tears streaming
  p.ell(160, 250, 38, 30, "#5a5e48", 4);                 // body
  p.ell(160, 192, 34, 38, "#f4dcc0", 4);                 // head
  p.poly([[128, 178], [196, 168], [192, 156], [134, 160]], "#2a2220", 0); // the side part
  p.line([[140, 190], [154, 194]], "#241726", 4); p.line([[168, 194], [182, 190]], "#241726", 4); // shut eyes
  p.poly([[152, 204], [170, 204], [170, 210], [152, 210]], "#241726", 0); // the moustache
  p.ell(161, 222, 11, 8, "#7a2030", 3);                  // the wail
  for (const s2 of [-1, 1]) { p.line([[161 + s2 * 15, 196], [161 + s2 * 22, 222], [161 + s2 * 18, 248]], "#6ab4f0", 6, false); p.ell(161 + s2 * 18, 252, 6, 8, "#6ab4f0", 0); }
};
/** a softer laugh for the far window pair (their faces are small): the ha's + sway only */
const ourLaughLite = (f: number, k: number): Opt => { const m = laughMicro(f - 440 + 3 * k, k); return { headUp: m.hu, headTilt: m.hT, tilt: m.tl }; };

// ---- C2-C3 (v10, #59 #60 + "the hand grabbing moment needs a serious rework"): he zips up IN the bush (it fades away so we
// see it), walks to the crate, climbs, punches his fist up; the soldier sprints in and DIVES on a real ballistic arc (props
// diveCOM: 0.55 s of flight played over 22 f = slow motion), catches the fist, his weight yanks the arm down (a damped
// spring), he swings under it like a pendulum, lands, and hangs on screaming. Card arms are SCREEN arms: the fist is the
// screen-left (l) arm, the east side, where the soldier comes from in every dive angle (the lens is south of them).
const ZIP_F: P2 = [745, 753], WALK_F: P2 = [755, 771], CLIMB_F: P2 = [771, 779], RAISE_F: P2 = [780, 790];
const CR_AT: P2 = [CRATE[0] - 0.05, CRATE[1] + 0.05], CR_STEP: P2 = [CRATE[0] - 0.48, CRATE[1] - 0.18];
const RAISED_L = A([-0.42, -0.16], [-0.34, -0.88], "fist"), PULLED_L = A([-0.46, -0.02], [-0.84, 0.06], "fist");
const FLOP_R = A([0.46, 0.0], [0.82, 0.12], "open");
/** v11 (#83 "Hitler should fall after the dive"): the catch frame; the soldier's weight drags the fist down and Hitler topples
 *  EAST (screen-left in every C lens) off the crate: his feet stay up on its edge, his head lands in the grass */
const CATCH = DIVE.FLY[1], FALL_D: P2 = nrm([0.97, -0.24]), FEET_E: P2 = [CRATE[0] - 0.05, CRATE[1] + 0.05], PSI_END = 1.66, CR_TOP = () => hAt(...CRATE) + CRATE_H;
/** his lean from upright (rad): a gravity fall (accelerating), landing at 15 f with a small bounce */
const psiAt = (f: number) => { const g = f - CATCH; if (g <= 0) return 0; const k = Math.min(1, g / 20); return PSI_END * k * k - (g > 20 ? 0.08 * Math.sin((g - 20) * 0.7) * Math.exp(-(g - 20) / 5) : 0); };
const feetAt = (f: number): P2 => { const k = ss(f, CATCH, CATCH + 6); return [CR_AT[0] + (FEET_E[0] - CR_AT[0]) * k, CR_AT[1] + (FEET_E[1] - CR_AT[1]) * k]; };
const fistArm = (f: number): ArmPose => mixA(mixA(REST_L, RAISED_L, ss(f, RAISE_F[0], RAISE_F[1])), PULLED_L, f >= 1004 ? 0 : 0.6 * ss(f, CATCH, CATCH + 5));
/** Hitler's spot through C2-C3: in the bush -> walking to the crate -> stepping up onto it */
const hitlerC = (f: number) => {
  if (f < WALK_F[0]) return { at: H0, lift: 0, mode: "stand" as FrontOpts["mode"], phase: 0, stride: 1, dir: null as P2 | null };
  if (f < WALK_F[1]) { const m = leg(f, H0, CR_STEP, WALK_F[0], WALK_F[1], "march", 1.3); return { at: m.at, lift: 0, mode: m.g.mode, phase: m.g.phase, stride: m.g.stride, dir: m.dir as P2 | null }; }
  const c = ss(f, CLIMB_F[0], CLIMB_F[1]), at: P2 = [CR_STEP[0] + (CR_AT[0] - CR_STEP[0]) * c, CR_STEP[1] + (CR_AT[1] - CR_STEP[1]) * c];
  return { at, lift: CRATE_H * c + (f < CLIMB_F[1] ? 0.14 * Math.sin(Math.PI * c) : 0), mode: (f < CLIMB_F[1] ? "march" : "stand") as FrontOpts["mode"], phase: (f - CLIMB_F[0]) / 10, stride: 0.6, dir: null as P2 | null };
};
/** a world point of a card drawn upright at P, turned by the card's roll about P (roll > 0 = head to screen-left) */
const rotRoll = (P: V3, h: V3, R3: V3, r: number): V3 => { const o: V3 = [h[0] - P[0], h[1] - P[1], h[2] - P[2]], a = o[0] * R3[0] + o[2] * R3[2], b = o[1], c = Math.cos(r), sn = Math.sin(r);
  const t: V3 = [o[0] - a * R3[0], 0, o[2] - a * R3[2]], x = a * c - b * sn; return [P[0] + t[0] + R3[0] * x, P[1] + a * sn + b * c, P[2] + t[2] + R3[2] * x]; };
/** v12 (#89 "Hitler is underground"): the roll at which his head (3 HH up the card) rests ON the grass where the card's plane
 *  meets it in THIS lens (the ground there is higher than at the crate), solved per lens so no view buries him */
const HSU = () => armRig(HITLER, seedOf(1)).HH * SU;
/** v13 (user: "the direction of fall isn't matching"): the soldier flies in from screen-left moving right, so his momentum
 *  carries Hitler over to screen-RIGHT (roll < 0); FALL_S = -1 (the old +1 toppled him back against the dive) */
const FALL_S = -1;
const restRoll = (cam: CamInfo) => { const P: V3 = [CR_AT[0], CR_TOP(), CR_AT[1]], rl = Math.hypot(cam.right.x, cam.right.z) || 1, rx = (FALL_S * cam.right.x) / rl, rz = (FALL_S * cam.right.z) / rl, b = 3.0 * HSU(), want = 0.62 * HSU();
  let lo = 0.5, hi = 2.6; for (let i = 0; i < 22; i++) { const r = (lo + hi) / 2, x = P[0] - rx * b * Math.sin(r), z = P[2] - rz * b * Math.sin(r), y = P[1] + b * Math.cos(r); if (y - gy(x, z) > want) lo = r; else hi = r; } return FALL_S * lo; };
const bump = (f: number, a: number, b: number) => (f < a || f > b ? 0 : Math.sin((Math.PI * (f - a)) / (b - a)) ** 2);
/** v12 (#90): confused get-up attempts: the torso lifts and flops back twice, then he props himself up on "Stop!" */
const getUp = (f: number) => 0.1 * bump(f, 902, 916) + 0.14 * bump(f, 920, 936) + 0.16 * ss(f, 938, 948); // v13: small head-lift struggles (the big lifts swung him up from the feet like a plank)
const hitlerRoll = (f: number, cam: CamInfo) => { if (f < CATCH) return 0; const g = f - CATCH, k = Math.min(1, g / 24); // v13: a readable 24 f topple (18 f read as a snap)
  return restRoll(cam) * k * k - FALL_S * ((g > 24 ? 0.08 * Math.sin((g - 24) * 0.7) * Math.exp(-(g - 24) / 5) : 0) + getUp(f)); };
/** his head's world point (the card rolled about his feet on the crate) */
const hitlerHead = (f: number, cam: CamInfo): V3 => { const P: V3 = [CR_AT[0], CR_TOP(), CR_AT[1]]; return rotRoll(P, [P[0], P[1] + 3.0 * HSU(), P[2]], [cam.right.x, 0, cam.right.z], hitlerRoll(f, cam)); };
const starDraw = (p: Parameters<FxPlace["draw"]>[0]) => { const pts: [number, number][] = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 22 : 54; pts.push([64 + Math.cos(a) * r, 64 + Math.sin(a) * r]); } p.poly(pts, "#ffd84a", 6); };
/** the fist in the world (the card's drawn screen-left hand), for this lens; after the catch it falls with him */
const fistAt = (f: number, cam: CamInfo): V3 => {
  const fe = f < CATCH ? CR_AT : feetAt(f), cp: V3 = [fe[0], CR_TOP(), fe[1]], R3: V3 = [cam.right.x, 0, cam.right.z], Th = unit([cam.pos.x - cp[0], 0, cam.pos.z - cp[2]]);
  return rotRoll(cp, handAt(HITLER, 1, cp, fistArm(f), -1, R3, Th), R3, hitlerRoll(f, cam));
};
const DIVE_ARMS: Arms = { l: A([-0.24, -0.22], [-0.1, -0.8], "open"), r: A([0.24, -0.22], [0.1, -0.8], "open") };
const HOLD_ARMS: Arms = { l: A([-0.3, 0.1], [-0.55, 0.35], "grab"), r: A([0.3, 0.1], [-0.05, 0.4], "grab") };
const HF = 2.0, COM_H = 0.95, LEAN = 0.32; // hands-to-feet with the arms up; feet-to-centre of mass (m); the leap's lean (rad)
/** the body's up (feet -> head) for a lean phi (rad) from upright toward the direction d */
const bodyUp = (phi: number, d: P2): V3 => [Math.sin(phi) * d[0], Math.cos(phi), Math.sin(phi) * d[1]];
/** the card roll that stands the drawn body along `up` as this lens sees it (roll > 0 = head to screen-left) */
const rollFor = (cam: CamInfo, up: V3) => Math.atan2(-(up[0] * cam.right.x + up[2] * cam.right.z), up[1]);
/** v11: where the soldier ends up, on his knees just behind Hitler's body (from every C3 lens), still holding the arm */
const K_AT: P2 = [0.95, 15.25]; // v13 r2: 1.6 m behind his chest: his feet show above the lying body (closer read as standing on him) // v13: behind Hitler's body on the new (west) fall side, never between him and the lens
/** v13 (user: "two on top of each other" at the catch, 878-890): he hangs off the fist SIDEWAYS, his body leaning in toward
 *  Hitler from the screen-left (feet ~1 m out to the left), never stacked over Hitler's body. SR = screen-right in the catch
 *  lens, frozen (a world direction: the camera's later truck never slides his feet) */
const HL = 0.68;
let SR_: P2 | null = null;
const SR = (): P2 => { if (!SR_) { const c = camAt(4, DIVE.FLY[1]); SR_ = nrm([-(c.look[2] - c.pos[2]), c.look[0] - c.pos[0]]); } return SR_; };
/** v13 r2 (verifier: "nothing touches Hitler when he falls"): he keeps hold of the fist for GL frames as the yank tips Hitler
 *  over (dragged right with the fist, his body kept BESIDE Hitler's: hanging straight under the fist stacked the two), then lets
 *  go and scrambles round behind Hitler's feet to crouch over him */
const GL = 11, LEND = 0.45, hangL = (q: number) => HL + (LEND - HL) * smooth(q / GL);
const leanTo = (u: number, d: P2): P2 => nrm([d[0] + (SR()[0] - d[0]) * smooth(u), d[1] + (SR()[1] - d[1]) * smooth(u)]);
const diverC = (f: number, cam: CamInfo) => {
  const dH = DIVE.DIR, ground = (p: P2) => gy(...p);
  if (f < DIVE.RUN[0]) { // watching from behind the guns -> "Suddenly" he sees the fist go up: the shock, the crouch (wind-up)
    const cr = 0.5 * ss(f, DIVE.CROUCH[0], DIVE.CROUCH[1]);
    return { p: DIVE.D0, y: ground(DIVE.D0), roll: 0, crouch: cr, mode: "stand" as FrontOpts["mode"], phase: 0, stride: 1, arms: { l: mixA(REST_L, A([-0.4, 0.3], [-0.36, 0.66], "fist"), ss(f, DIVE.CROUCH[0], DIVE.CROUCH[1])), r: mixA(REST_R, A([0.4, 0.3], [0.36, 0.66], "fist"), ss(f, DIVE.CROUCH[0], DIVE.CROUCH[1])) } as Arms, // v14: a sprinter's wind-up, fists low by the hips (v13: hands spread wide)
      expr: (f < DIVE.LOOK ? "nervous" : "shock") as FrontOpts["expr"], dir: face(cam, DIVE.D0, CR_AT, 30), tilt: 0 };
  }
  if (f < DIVE.FLY[0]) { // the sprint at the crate (accelerating; gait from the distance run)
    const L = Math.hypot(DIVE.TO[0] - DIVE.D0[0], DIVE.TO[1] - DIVE.D0[1]), dd = (q: number) => { const u = Math.min(1, Math.max(0, (q - DIVE.RUN[0]) / (DIVE.FLY[0] - DIVE.RUN[0]))); return L * 0.5 * (u + u * u); };
    const k = dd(f) / L, at: P2 = [DIVE.D0[0] + (DIVE.TO[0] - DIVE.D0[0]) * k, DIVE.D0[1] + (DIVE.TO[1] - DIVE.D0[1]) * k], gt = gait(dd, DIVE.RUN[0] - 1, f, "run", 4.0);
    return { p: at, y: ground(at), roll: 0, crouch: 0.12, mode: gt.mode, phase: gt.phase, stride: gt.stride, arms: { l: A([-0.42, 0.18 + 0.1 * Math.sin(f * 0.7)], [-0.4, 0.3 + 0.28 * Math.sin(f * 0.7)], "fist"), r: A([0.42, 0.18 - 0.1 * Math.sin(f * 0.7)], [0.4, 0.3 - 0.28 * Math.sin(f * 0.7)], "fist") } as Arms, // v14: arms pump up/down close to the body (v13 swung out wide)
      expr: "yell" as FrontOpts["expr"], dir: to(DIVE.D0, DIVE.TO), tilt: 0 };
  }
  if (f < CATCH) { // the leap: his centre of mass on a real ballistic arc, up past the fist and down onto it, arms reaching up
    const u = (f - DIVE.FLY[0]) / (CATCH - DIVE.FLY[0]), fc = fistAt(CATCH, cam), upC = bodyUp(HL, SR()), com = diveCOM(f, [fc[0] - upC[0] * 1.05, fc[1] - upC[1] * 1.05, fc[2] - upC[2] * 1.05]);
    const up = bodyUp(0.1 + (HL - 0.1) * smooth(u), leanTo(u, dH)), feet: V3 = [com[0] - up[0] * COM_H, com[1] - up[1] * COM_H, com[2] - up[2] * COM_H];
    return { p: [feet[0], feet[2]] as P2, y: feet[1], roll: rollFor(cam, up), crouch: 0, mode: "run" as FrontOpts["mode"], phase: 0.3, stride: 0.9, arms: DIVE_ARMS, expr: "yell" as FrontOpts["expr"], dir: dH, tilt: 0 };
  }
  // the catch: hanging from the fist as it comes down with him, until his feet find the ground
  const g = f - CATCH, fist = fistAt(f, cam);
  const gl = GL;
  if (g < gl) { const up = bodyUp(hangL(g), SR()), feet: V3 = [fist[0] - up[0] * HF, Math.max(fist[1] - up[1] * HF, gy(fist[0] - up[0] * HF, fist[2] - up[2] * HF) + 0.02), fist[2] - up[2] * HF];
    return { p: [feet[0], feet[2]] as P2, y: feet[1], roll: rollFor(cam, up), crouch: 0, mode: "run" as FrontOpts["mode"], phase: (f * 0.09) % 1, stride: 0.5, arms: HANG as Arms, expr: "yell" as FrontOpts["expr"], dir: dH, tilt: 0 }; }
  // landed: the knees give and he drops onto them behind Hitler, holding the arm -> "Sir! Stop!" -> points at the far bank on "Those"
  const fl = fistAt(CATCH + gl, cam), ul = bodyUp(hangL(gl), SR()), land: P2 = [fl[0] - ul[0] * HF, fl[2] - ul[2] * HF], gg = g - gl, k = ss(gg, 0, 14);
  const W: P2 = [(land[0] + K_AT[0]) / 2, K_AT[1] + 0.5], j = 1 - k; // v13 r2: round BEHIND Hitler's feet on the crate (the straight line ran through them)
  const at: P2 = [j * j * land[0] + 2 * k * j * W[0] + k * k * K_AT[0], j * j * land[1] + 2 * k * j * W[1] + k * k * K_AT[1]], up = bodyUp(LEND * (1 - ss(gg, 0, 8)), SR());
  // v12 (#90 "the soldier should look where Hitler is"): from the landing he drops to his knees at Hitler's head, in PROFILE
  // facing him (CORE: kneeling = profile), bowing in over him as he yells "Sir! Stop!"
  const hd = hitlerHead(f, cam), sd = Math.sign((hd[0] - at[0]) * cam.right.x + (hd[2] - at[1]) * cam.right.z) || 1, shake = f >= B.SIR[0] ? 0.06 * Math.sin(f * 1.3) : 0;
  const reach = A([0.42 * sd, 0.18], [(0.78 + shake) * sd, 0.7], "open"), brace = A([-0.42 * sd, 0.2], [-0.45 * sd, 0.55], "open"); // v12: the hand down ON Hitler
  return { p: at, y: ground(at), roll: rollFor(cam, up) * (1 - ss(gg, 0, 8)), crouch: 0.3 + 0.45 * ss(gg, 4, 14), mode: (gg < 14 ? "run" : "stand") as FrontOpts["mode"], phase: (gg * 0.12) % 1, stride: 0.45,
    arms: (sd > 0 ? { l: brace, r: reach } : { l: reach, r: brace }) as Arms, expr: "shock" as FrontOpts["expr"], look: sd, pitch: 0.35, side: undefined as SideOpts | undefined,
    dir: cheat(cam, at, [hd[0], hd[2]]), tilt: 20 * sd * ss(gg, 6, 14) }; // v13: alarmed, crouched low and leaning in over him
};
const shotC = (out: Stage, cam: CamInfo, f: number, t: number) => {
  // Hitler: gooning (the guns swing) -> zips up in the bush (#59: the front halves fade) -> walks to the crate, steps up -> fist
  // up (the battery lifts its barrels) -> the soldier's catch drags him off the crate onto his back, feet still up on it
  const h = hitlerC(f);
  const goonDir = face(cam, H0, [H0[0] - 3, H0[1]], 22); // v11: gooning 3/4 to whichever lens (as the hook), never his back
  let at = h.at, dir: P2 = h.dir ?? goonDir, arms: Arms = goonArms(f), expr: FrontOpts["expr"] = "goon", y = hAt(at[0], at[1]), lift = h.lift, roll = 0, mode = h.mode;
  if (f >= ZIP_F[0]) { expr = "smug"; arms = f < ZIP_F[1] + 2 ? { l: A([-0.2, 0.55], [0.0, 0.8], "zip"), r: REST_R } : { l: fistArm(f), r: REST_R };
    if (f < WALK_F[0]) dir = turnTo(goonDir, face(cam, H0, CR_AT, 26), (f - ZIP_F[0]) / 8); }
  // v11 (#80 "his hands are bugged"): on the crate he turns 28 deg off the lens toward the fist side (never a profile)
  if (f >= CLIMB_F[0]) dir = turnTo(to(H0, CR_STEP), face(cam, CR_AT, [CR_AT[0] + 3, CR_AT[1]], 28), (f - CLIMB_F[0]) / 8);
  if (f >= RAISE_F[0]) expr = f < CATCH ? "angry" : f < CATCH + 4 ? "shock" : "dazed";
  if (f >= CATCH && f < 1004) { // the fall: feet on the crate's edge, the card rolls about them (a real topple), head into the grass
    const fe = feetAt(f); at = fe; y = CR_TOP(); lift = 0; roll = hitlerRoll(f, cam); mode = "stand";
    // lying, the card's -x side is the SKY side: both arms stay there (flailing / reaching to get up), never into the grass
    const push = Math.max(bump(f, 900, 918), bump(f, 918, 938), ss(f, 936, 946)), w = Math.sin(f * 0.5);
    arms = f < 898 ? { l: fistArm(f), r: mixA(REST_R, FLOP_R, ss(f, CATCH, CATCH + 8)) }
      : { l: mixA(A([-0.46, 0.0], [-0.84, 0.1 + 0.15 * w], "open"), A([-0.4, -0.1], [-0.6, -0.45], "open"), push), r: mixA(A([-0.05, 0.2], [-0.45, 0.42 - 0.12 * w], "open"), A([-0.1, 0.1], [-0.55, 0.05], "open"), push) };
    if (f >= 898) expr = f < 940 ? "dazed" : "nervous";
    // v13 (user: "the motions are way off"; CORE 5 / LESSONS 4: lying = PROFILE, never a front card rotated flat): as the yank
    // takes him he turns to profile facing screen-right (engine turn, 8 f), so the topple lays him on his back, face to the sky
    dir = turnTo(face(cam, CR_AT, [CR_AT[0] + 3, CR_AT[1]], 28), nrm([-FALL_S * cam.right.x, -FALL_S * cam.right.z]), (f - CATCH - GL) / 8); } // profile facing away from the fall side: on his back, face to the sky // once the soldier lets go of the fist (7 f hang)
  if (f >= 1004) { at = H11; y = hAt(...H11); lift = 0; mode = "stand"; expr = "strain"; arms = { l: REST_L, r: SHADE }; dir = to(H11, [-1.5, -57]); } // C5: up again beside the crate, squinting at the far bank
  put(out, cam, t, HITLER, "hitler", 1, at[0], y, at[1], { expr, arms, mode, phase: h.phase, stride: h.stride, lift, roll: roll || undefined, ...(f >= CATCH + GL && f < 1004 ? { side: { mode: "stand" } as SideOpts } : {}), pantsDown: 1 - ss(f, ZIP_F[0], ZIP_F[0] + 5),
    swaps: [ZIP_F[0] / FPS, RAISE_F[0] / FPS, CATCH / FPS, (CATCH + 4) / FPS, 940 / FPS, 1004 / FPS], headTilt: f >= 898 && f < 1004 ? 9 * Math.sin(f * 0.45) * (f < 940 ? 1 : 0.4) : undefined /* the dizzy head wobble */,
    headUp: f >= B.FREEZE && f < B.FREEZE + 4 ? 0.05 * take(f - B.FREEZE) : f >= CATCH && f < CATCH + 8 ? 0.07 * take(f - CATCH) : f >= 940 && f < 948 ? 0.06 * take(f - 940) : 0 }, dir);
  if (f >= 897 && f < 1004) { const hd = hitlerHead(f, cam), R = cam.right; for (let i = 0; i < 3; i++) { const a = f * 0.22 + (i * 2 * Math.PI) / 3; // the dizzy stars circling his head
    out.fx.push({ key: "dstar", cw: 128, ch: 128, draw: starDraw, x: hd[0] + R.x * 0.32 * Math.cos(a), y: hd[1] + 0.32 + 0.07 * Math.sin(a), z: hd[2] + R.z * 0.32 * Math.cos(a) - 0.05 * Math.sin(a), w: 0.15, h: 0.15 }); } }
  if (f >= 1030) out.fx.push(sweat(H11[0] + cam.right.x * 0.14, hAt(...H11) - 0.6, H11[1] + cam.right.z * 0.14, f)); // v11 (#85): on his brow (it sat on his hair)
  // the soldier: watching -> the shock + crouch -> the sprint -> the leap onto the fist -> the drag down -> on his knees: "Sir! Stop!"
  // v13 (#94 + verifier r1): C5 is Hitler alone (the line is his; any crane round two men puts one head behind the other)
  if (f < 1004) { const d = diverC(f, cam);
    put(out, cam, t, soldier(1), "diver", 4, d.p[0], d.y, d.p[1], { expr: d.expr, arms: d.arms, crouch: d.crouch, roll: d.roll || undefined, ...("look" in d ? { look: d.look, pitch: d.pitch } : {}), ...("side" in d && d.side ? { forceSide: true, side: d.side } : {}), mode: d.mode, phase: d.phase, stride: d.stride, tilt: d.tilt,
      swaps: [DIVE.LOOK / FPS, DIVE.RUN[0] / FPS], speech: say(f, B.SIR[0], B.SIR[1]), noBlob: f >= DIVE.FLY[0] && f < CATCH + 8 }, d.dir);
  }
  // half of Germany: the bank packed either side of the bush (facing him) + the reserve behind the gun line (far = frozen)
  // v7 (#33): the rifle line along the bank, two ranks (front kneeling), every man aiming across the river; far ones frozen
  RIFLES.forEach(([x, z, kneel], k) => { const sw = ss(f, BEAT.AIM - 30 + Math.abs(x) * 0.4, BEAT.AIM - 18 + Math.abs(x) * 0.4); // shoulder the rifle in a ripple
    put(out, cam, t, soldier(k + 30), "rifle" + k, 120 + k, x, hAt(x, z), z, { expr: k % 3 ? "stern" : "angry", crouch: kneel ? 0.85 : 0, arms: mix2(RIFLE_DOWN, RIFLE_AIM, sw) }, [0, -1]); });
  // gun crews cranking; the hero gun's crew big in C1: the loader rams the shell home, the gunner at the sight, the commander points
  GUNS.forEach(([x, z], k) => {
    if (k === HERO_GUN) return;
    const p: P2 = [x + 0.8, z + 1.9], crank = f >= BEAT.AIM && f < BEAT.AIM + 50 ? Math.sin(f * 0.8) : 0;
    const brace = f >= RAISE_F[0] + 4 + (k % 3) * 2 && f < 1004; // v11 (#81): on the fist every crew claps its hands over its ears
    put(out, cam, t, soldier(k + 20), "crew" + k, 60 + k, p[0], hAt(...p) + 0.18, p[1], { expr: brace ? "nervous" : "stern", swaps: [(RAISE_F[0] + 4 + (k % 3) * 2) / FPS], arms: brace ? EARS : { l: A([-0.4, 0.3], [-0.55, 0.45 + 0.12 * crank], "grab"), r: A([0.4, 0.3], [0.55, 0.45 - 0.12 * crank], "grab") } }, [0, -1]);
  });
  {
    const [gx, gz] = GUNS[HERO_GUN], th = 1.1, W = (lx: number, lz: number): P2 => [gx + lx * Math.cos(th) + lz * Math.sin(th), gz - lx * Math.sin(th) + lz * Math.cos(th)]; // the parked gun's frame
    const ram = ss(f, BEAT.SHELL[0], BEAT.SHELL[1] - 4), crank = f >= BEAT.AIM && f < BEAT.AIM + 26 ? Math.sin(f * 0.9) : 0;
    const L0 = W(-0.55, 0.9), G0 = W(0.7, 0.2), C0 = W(1.25, 1.5);
    put(out, cam, t, soldier(22), "loader", 64, L0[0], hAt(...L0), L0[1], { expr: f < BEAT.SHELL[1] ? "strain" : "grin", swaps: [BEAT.SHELL[1] / FPS],
      arms: f < BEAT.SHELL[1] + 4 ? { l: A([-0.3, 0.3], [-0.1 + 0.35 * ram, 0.45], "grab"), r: A([0.3, 0.3], [0.2 + 0.35 * ram, 0.45], "grab") } : { l: REST_L, r: A([0.4, 0.05], [0.3, -0.45], "point") } }, lensDir(cam, L0));
    put(out, cam, t, soldier(23), "gunner", 65, G0[0], hAt(...G0), G0[1], { expr: "stern", crouch: 0.9, arms: { l: A([-0.4, 0.3], [-0.5, 0.45 + 0.12 * crank], "grab"), r: A([0.4, 0.3], [0.5, 0.45 - 0.12 * crank], "grab") } }, lensDir(cam, G0));
    put(out, cam, t, soldier(24), "commander", 66, C0[0], hAt(...C0), C0[1], { expr: "yell", arms: { l: REST_L, r: POINT }, speech: undefined }, to(C0, [gx, gz - 20]));
  }
  if (f >= 600) out.fx.push(nest(f));
};

// ---- D (PLAN_v7). D1 (#35, the user's idea): a different place, the American HQ in front of the far village: two generals
// at a map table send the Ghost Army off toward the river; the Ghost Army wear SKULL MASKS (they are the "ghosts")
const T_HQ: P2 = [2.5, -136], GA: P2 = [1.9, -136.95], GB: P2 = [3.3, -136.8];
/** the marching column: 3 files x 14 ranks, 1.3 m/s north toward the dyke (front rank at z -128 on 1068) */
const COL = (k: number, f: number): P2 => [11.6 + 1.2 * (k % 3), -128 - 1.4 * Math.floor(k / 3) + 0.043 * (f - 1068)];
/** a skull mask over a Ghost Army GI's face (an fx card at the head of his card; blockout: wants an outfit option in the
 *  engine once the user OKs it) */
const skullDraw = (p: Parameters<FxPlace["draw"]>[0]) => {
  p.ell(64, 70, 52, 58, "#f1ede2", 6); p.ell(64, 118, 30, 18, "#f1ede2", 5);
  p.ell(42, 66, 15, 17, "#1c1820", 0); p.ell(86, 66, 15, 17, "#1c1820", 0); p.poly([[64, 86], [56, 102], [72, 102]], "#1c1820", 0);
  for (let i = 0; i < 5; i++) p.line([[46 + i * 9, 112], [46 + i * 9, 128]], "#3a3236", 3, false); p.line([[42, 120], [86, 120]], "#3a3236", 3, false);
};
/** v7 (user: "the ghost mask needs to be cloth and fit perfectly"): the Ghost Army GI in a charcoal cloth balaclava with a
 *  printed skull, drawn on his head ball by the engine (Outfit.mask), so it turns and bobs with the head */
const ghostGI = (v: number): Outfit => ({ ...gi(v), mask: "#3b3a3e", moustache: undefined });
const skull = (..._a: unknown[]) => {}; // (the old fx-card mask; the mask is now part of the outfit)
const shotD1 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const point = A([0.45, -0.02], [0.9, -0.2], "point");
  put(out, cam, t, usGeneral(2), "hqgenA", 95, GA[0], hAt(...GA), GA[1], { expr: f < 1110 ? "stern" : "smug", arms: { l: REST_L, r: mixA(REST_R, point, ss(f, 1088, 1096)) }, swaps: [1110 / FPS] }, face(cam, GA, GB, 30));
  put(out, cam, t, usGeneral(3), "hqgenB", 96, GB[0], hAt(...GB), GB[1], { expr: "grin", arms: { l: A([-0.3, 0.3], [-0.05, 0.6], "palm"), r: mixA(REST_R, A([0.4, 0.0], [0.5, -0.5], "open"), ss(f, 1120, 1128)) } }, face(cam, GB, GA, 30));
  for (let k = 0; k < 42; k++) { const p = COL(k, f), d = 0.043 * (f - 1068), o = ghostGI(k + 10), g = gait((q) => 0.043 * Math.max(0, q - 1068), 1067, f, "march", 1.3, (k % 3) * 0.17);
    put(out, cam, t, o, "ghostgi" + k, 200 + k, p[0], hAt(...p), p[1], { expr: "neutral", mode: "march", phase: g.phase, stride: g.stride, stone: true }, [0, 1]);
    if (Math.hypot(p[0] - cam.pos.x, p[1] - cam.pos.z) < 22) skull(out, cam, o, 200 + k, p[0], hAt(...p), p[1], 0.03 * Math.abs(Math.sin(Math.PI * 2 * (g.phase ?? 0)))); }
};
// D2 + D3 (#36 #37 #38): skull GIs pump the hero tank up (the pumper 3/4, really pumping), then four of them lift it with
// their hands UNDER the hull and jog it (gait from the distance moved) into its slot, right across from Hitler's bush
const PUMP_AT: P2 = [3.3, -61.6];
const shotD2 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const stroke = f >= BEAT.PUMP[0] && f < BEAT.PUMP[1] ? Math.abs(Math.sin(((f - BEAT.PUMP[0]) / ((BEAT.PUMP[1] - BEAT.PUMP[0]) / 6)) * Math.PI)) : 0;
  const po = ghostGI(2); put(out, cam, t, po, "pumper", 72, PUMP_AT[0], hAt(...PUMP_AT) + 0.1 * stroke, PUMP_AT[1], { expr: stroke > 0.3 ? "strain" : "grin", crouch: 0.5 * stroke, // v8 (verifier 11): big, readable pump strokes
    arms: { l: A([-0.4, 0.3], [-0.3, 0.35 + 0.35 * stroke], "fist"), r: A([0.4, 0.3], [0.3, 0.35 + 0.35 * stroke], "fist") } }, face(cam, PUMP_AT, HERO_B_FLAT, 35));
  skull(out, cam, po, 72, PUMP_AT[0], hAt(...PUMP_AT) + 0.1 * stroke, PUMP_AT[1], -0.05 * stroke);
  out.fx.push(footPump(f));
  const [hx, , hz, yaw] = heroPose("B", f), fw: P2 = [-Math.sin(yaw + Math.PI / 2), Math.cos(yaw + Math.PI / 2)], sd: P2 = [fw[1], -fw[0]];
  const up = ss(f, BEAT.LIFT[0], BEAT.LIFT[1]) * (1 - ss(f, BEAT.DOWN - 6, BEAT.DOWN)), carrying = f >= BEAT.CARRY[0] && f < BEAT.DOWN;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b], k) => {
    // v14 (user: "a soldier goes through the balloon tank"): OUTSIDE the hull (Sherman scan half-width 1.86 m; v13 stood them at
    // 1.12 = inside it, the lifted hull swallowed their heads), hands up at its side edge
    const at: P2 = [hx + sd[0] * a * 2.12 + fw[0] * b * 1.7, hz + sd[1] * a * 2.12 + fw[1] * b * 1.7], pre: P2 = [at[0] + sd[0] * a * 0.4, at[1] + sd[1] * a * 0.4]; // 0.4: further out stood on the pumper
    const j = ss(f, BEAT.LIFT[0] - 12, BEAT.LIFT[0]), p: P2 = [pre[0] + (at[0] - pre[0]) * j, pre[1] + (at[1] - pre[1]) * j];
    const d = (q: number) => { const [x2, , z2] = heroPose("B", q), [x0, , z0] = heroPose("B", BEAT.CARRY[0]); return Math.hypot(x2 - x0, z2 - z0); };
    const g = gait(d, BEAT.CARRY[0] - 1, f, "run", 3.4, k * 0.25), o = gi(k + 3), gs = gait((q) => 0.9 * ss(q, BEAT.LIFT[0] - 12, BEAT.LIFT[0]), BEAT.LIFT[0] - 13, f, "march", 1.2, k * 0.25);
    const og = ghostGI(k + 3);
    put(out, cam, t, og, "lifter" + k, 73 + k, p[0], hAt(...p), p[1], { expr: up > 0.2 ? "strain" : "grin", crouch: f < BEAT.LIFT[0] ? 0.25 * j : 0.1 * (1 - up),
      arms: f < BEAT.LIFT[0] - 6 ? { l: REST_L, r: REST_R } : { l: mixA(LIFT_LOW.l, LIFT_UP.l, up), r: mixA(LIFT_LOW.r, LIFT_UP.r, up) },
      mode: carrying ? g.mode : j > 0 && j < 1 ? gs.mode : "stand", phase: carrying ? g.phase : gs.phase, stride: carrying ? g.stride : gs.stride }, carrying ? fw : face(cam, p, [hx, hz], 30));
    skull(out, cam, o, 73 + k, p[0], hAt(...p), p[1]);
  });
};
// D4 (#39): the café by day, the two "drunk generals" STANDING at the bar (no stools to clip through), bottles in their
// hands -> on "actors" they drop the act, one winks at the lens
const BAR: P2[] = [[CX + 0.55, CZ - 1.85], [CX + 1.5, CZ - 1.95]];
const barArm = (f: number, k: number): ArmPose => { const clink = f >= B.CLINK - 6 && f < B.CLINK + 4 ? 1 : 0; return A([0.38, 0.1], [0.3 - (k ? -0.2 : 0.2) * clink, -0.3 - 0.12 * clink], "grab"); };
const TEAR = 1301; // "actors"
/** the stage costumes under the uniforms: a striped shirt + bow tie, a top hat + tailcoat */
const ACTOR = (k: number): Outfit => { const o = usGeneral(k); return k === 0
  ? { ...o, jacket: "#f2efe6", stripes: "#24324a", vest: undefined, tie: undefined, bow: "#c8322a", pants: "#26242a", boots: "#1e1a20", buttons: undefined, hat: "hair", hair: o.backHair, ww2: undefined }
  : { ...o, jacket: "#26242a", vest: "#c8322a", tie: undefined, bow: "#f2efe6", pants: "#26242a", boots: "#1e1a20", buttons: "#e8c45a", hat: "tophat", cap: "#1e1c22", ww2: undefined }; };
const MASK_ARM = A([-0.38, -0.1], [-0.42, -0.58], "grab"), TADA = { l: A([-0.45, -0.05], [-0.72, -0.36], "open"), r: A([0.45, -0.05], [0.72, -0.36], "open") };
/** v11 (#87 "the animation isn't perfect"): the rip. Anticipation (both grab their lapels, hunch in) -> the RIP (arms fling out
 *  with an overshoot, the uniform jacket's two halves + the cap fly off and fall to the floor with gravity + spin, then lie
 *  there) -> the stage costumes underneath. No dust blobs. */
const GRAB = { l: A([-0.3, 0.18], [-0.08, 0.32], "grab"), r: A([0.3, 0.18], [0.08, 0.32], "grab") };
const ripK = (f: number) => (f < TEAR ? 0 : backOut(Math.min(1, (f - TEAR) / 5), 1.4));
/** a jacket half (khaki, lapel, pocket, buttons) or the cap, drawn on a 128 card */
const bitDraw = (j: number) => (p: Parameters<FxPlace["draw"]>[0]) => {
  if (j === 2) { p.ell(64, 76, 52, 20, "#5f6236", 5); p.ell(64, 60, 40, 28, "#5f6236", 5, 180, 360); p.line([[26, 70], [102, 70]], "#c8a84a", 5, false); return; } // the cap
  const m = j ? -1 : 1, X = (x: number) => 64 + m * (x - 64);
  p.poly([[X(30), 10], [X(84), 18], [X(96), 120], [X(24), 120], [X(14), 40]].map(([x, y]) => [x, y] as [number, number]), "#5f6236", 5); // the olive tunic they wore
  p.poly([[X(84), 18], [X(66), 30], [X(80), 64]].map(([x, y]) => [x, y] as [number, number]), "#d2bf94", 4);
  p.line([[X(30), 70], [X(60), 70]], "#8a7650", 4, false); for (const y of [44, 72, 100]) p.ell(X(86), y, 5, 5, "#c8a84a", 2);
};
const tearBits = (out: Stage, cam: CamInfo, p: P2, y0: number, f: number, k: number) => {
  const g = f - TEAR; if (g < 0) return;
  const R = cam.right, T = { x: cam.pos.x - p[0], z: cam.pos.z - p[1] }, tl0 = Math.hypot(T.x, T.z) || 1; T.x /= tl0; T.z /= tl0; // in FRONT of him (toward the lens)
  const bits: [number, number, number, number][] = [[-1, 0.95, 1.1, 0.4], [1, 0.95, 1.2, 0.4], [-0.3, 1.9, 3.0, 0.28]]; // side, height, up speed, size (the halves out + down, below the faces)
  bits.forEach(([sd, h, vy, w], j) => { const tt = g / 30, tl = (vy + Math.sqrt(vy * vy + 2 * 9.8 * (h - w * 0.4))) / 9.8, t2 = Math.min(tt, tl), landed = tt >= tl; // seconds to the floor
    const x = (j < 2 ? 0.45 * sd : 0) + (j < 2 ? 2.6 : 1.6) * sd * t2, y = Math.max(w * 0.4, h + vy * t2 - 4.9 * t2 * t2);
    out.fx.push({ key: `tear|${k}|${j}`, cw: 128, ch: 128, draw: bitDraw(j === 2 ? 2 : sd > 0 ? 1 : 0), x: p[0] + R.x * x + T.x * 0.25, y: y0 + y, z: p[1] + R.z * x + T.z * 0.25, w, h: w, rot: landed ? sd * 1.4 : sd * t2 * 5.2 }); });
};
const maskDraw = (p: Parameters<FxPlace["draw"]>[0]) => { p.ell(64, 60, 46, 54, "#f4efe2", 5); p.ell(44, 50, 11, 7, "#241726", 0, 180, 360); p.ell(84, 50, 11, 7, "#241726", 0, 180, 360);
  p.ell(64, 84, 24, 16, "#241726", 0, 0, 180); p.ell(40, 74, 8, 5, "#f0a0a0", 0); p.ell(88, 74, 8, 5, "#f0a0a0", 0); p.line([[18, 44], [4, 30]], "#c8322a", 4, false); };
const shotD4 = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const fl = hAt(CX, CZ) + 0.16, R3: V3 = [cam.right.x, cam.right.y, cam.right.z];
  BAR.forEach((p, k) => { const actor = f >= TEAR, wink = k === 0 && f >= B.WINK, pre = ss(f, TEAR - 9, TEAR - 3), rk = ripK(f);
    const sober = 1 - pre, drunk: Opt = actor ? {} : { headUp: ourLaughLite(f, k).headUp! * sober, headTilt: ourLaughLite(f, k).headTilt! * sober, tilt: 7 * Math.sin(f * 0.17 + k * 2) * sober };
    const end = TADA; // v11 (verifier): no floating mask; both throw their arms out, ta-da
    // v14 (verifier: arms held flung wide 40 f, the striped man's hand on the top hat): the ta-da lasts 8 f, then they settle
    // into show-off poses (hands on hips; the winker's finger-gun beside his head on the wink), swaying, never frozen
    const settle = ss(f, TEAR + 13, TEAR + 23), POSE = k === 0 ? { l: AKIMBO_L, r: mixA(AKIMBO_R, A([0.46, -0.05], [0.62, -0.42], "point"), ss(f, B.WINK - 4, B.WINK + 2)) } : { l: AKIMBO_L, r: AKIMBO_R };
    const arms: Arms = !actor ? (pre > 0 ? { l: mixA(REST_L, GRAB.l, pre), r: mixA(barArm(f, k), GRAB.r, pre) } : { l: REST_L, r: barArm(f, k) })
      : { l: mixA(mixA(GRAB.l, end.l!, rk), POSE.l, settle), r: mixA(mixA(GRAB.r, end.r!, rk), POSE.r, settle) };
    if (actor) drunk.tilt = 2.2 * Math.sin(f * 0.16 + k * 1.7) * settle;
    put(out, cam, t, actor ? ACTOR(k) : usGeneral(k), "usgen" + k, 80 + k, p[0], fl, p[1], { expr: wink ? "wink" : actor ? "grin" : pre > 0.5 ? "smug" : "laugh", ...drunk, arms,
      crouch: 0.08 * pre * (actor ? 0 : 1), swaps: [(TEAR - 6) / FPS, TEAR / FPS, B.WINK / FPS], headUp: actor && f < TEAR + 8 ? 0.08 * take(f - TEAR) : drunk.headUp }, wink ? lensDir(cam, p) : face(cam, p, BAR[1 - k], 36));
    tearBits(out, cam, p, fl, f, k);
    void R3; void maskDraw; void MASK_ARM; });
  put(out, cam, t, oldMan(9), "local0", 85, CX - 2.9, fl, CZ + 1.4, { expr: f >= TEAR ? "shock" : "smug", arms: { l: REST_L, r: A([0.4, 0.05], [0.3, -0.38], "grab") }, swaps: [(TEAR + 2) / FPS] }, face(cam, [CX - 2.9, CZ + 1.4], BAR[0], 30));
};
// E (#40): the real crossing; the lens low at the pontoon's edge as the lead tank thunders past, then a crane up to the
// whole column crossing the empty stretch (the turret GI is a detail now, not a hold)
const shotE = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const [lx, ly, lz] = tankAt(12, [CROSS_X, -45, -Math.PI / 2], f);
  // v10 (#66 "why is he waving, it's a war, make him goon"): the GI riding the lead tank goons too
  // v14 (#95 "might glitch in Blender"): v13 sat him ON the barrel line (gun through his chest, legs inside the hull). Now he sits
  // on the lens-side track guard, outside the hull (half-width 1.86 m), legs dangling clear in the air
  // v15 (user: "sit properly, like the Edison code"): Edison's seated goon (castLate teslaLate): mode sit + chair 1 + seat 0.98 HH
  // (hip 0.5 m over the soles: thighs forward off the guard, knees bent, shins down), the LAP goon fist, SEAT_PULL 0.4 (the card
  // slides 0.4 m toward the lens so the hull behind never cuts it); the other hand braced on the guard beside his hip
  const TX = lx + TURRET_GI[0], TZ = lz + TURRET_GI[2], lap: ArmPose = { e: [-0.16, 0.86], h: [0.2, 0.92], front: true, hold: "fist", smear: 0.6, pump: (f * 0.21) % 1 };
  put(out, cam, t, gi(6), "turret", 90, TX, ly + TURRET_GI[1] - 0.5, TZ, { expr: "goon", mode: "sit", seat: 0.98, chair: 1, pull: 0.4, noBlob: true,
    arms: { l: lap, r: A([0.42, 0.32], [0.58, 0.7], "grab") }, tilt: 1.2 * Math.sin(f * 0.9), headTilt: 2.5 * Math.sin(f * 0.37) }, nrm([0.15, 1])); // riding facing the way it drives (+z): ~3/4 profile to the lens, so the bent thighs read (front-on they foreshortened into a stand)
  if (lz > -45 && lz < -40) for (let i = 0; i < 3; i++) out.fx.push(splash(lx + (i - 1) * 1.6, Math.max(ly, WATER_Y), lz + 3.2, f, i));
};
// F (#41 #42 #43): the news at his field table (not the bush): the phone rings, he snatches the receiver (its cord to the
// phone), the shock (hair up), drops it (it dangles on the cord), dashes back round the bush (no roll), in behind the
// halves as they close = frame 0
const H_F = PA.H_F, fRun = runF; // v9: the dash route lives in props.ts (story's chase lens reads it too)
const shotF = (out: Stage, cam: CamInfo, f: number, t: number) => {
  let at = H_F, dir = face(cam, H_F, PA.TABLE, 40), mode: FrontOpts["mode"] = "stand", phase = 0, stride = 1;
  let expr: FrontOpts["expr"] = f < B.RING + 6 ? "smug" : f < B.HEARS ? "annoyed" : f < B.SHOCK ? "neutral" : f < B.SHOCK + 14 ? "shock" : f < B.DIVE_F[0] ? "dazed" : "goon";
  let arms: Arms = f < B.HEARS - 4 ? { l: REST_L, r: REST_R } : f < B.HEARS + 2 ? { l: REST_L, r: REACH_DOWN } : f < BEAT.DROP ? { l: REST_L, r: PHONE_EAR } : { l: REST_L, r: REST_R };
  if (f >= B.DIVE_F[0]) { const r = fRun(f), g = gait((q) => fRun(q).d, B.DIVE_F[0] - 1, f, "run", 3.6); at = r.at;
    const moving = f < B.DIVE_F[1] + 6; mode = moving ? g.mode : "stand"; phase = g.phase; stride = g.stride; dir = moving ? r.dir : face(cam, AH0, [AH0[0] - 3, AH0[1]], 22);
    arms = moving ? { l: A([-0.45, 0.2], [-0.55 + 0.25 * Math.sin(f * 0.6), 0.4], "fist"), r: A([0.45, 0.2], [0.55 - 0.25 * Math.sin(f * 0.6), 0.4], "fist") } : goonArms(f); expr = moving ? "dazed" : "goon"; }
  put(out, cam, t, HITLER, "hitler", 1, at[0], hAt(at[0], at[1]), at[1], {
    expr, arms, mode, phase, stride, pantsDown: f >= B.DIVE_F[1] + 6 ? 1 : 0, hairUp: f >= B.SHOCK && f < B.DIVE_F[0] ? 1 - 0.6 * ss(f, B.SHOCK + 6, B.DIVE_F[0]) : 0,
    swaps: [(B.RING + 6) / FPS, B.HEARS / FPS, B.SHOCK / FPS, (B.SHOCK + 14) / FPS, B.DIVE_F[0] / FPS], headUp: f >= B.SHOCK && f < B.SHOCK + 10 ? 0.08 * take(f - B.SHOCK) : 0,
  }, dir);
};
/** F: the world point of the receiver while it is in his hand (the card draws the handset; the 3D cord runs to it) */
export const fHand = (f: number, right: V3, camPos: V3): V3 | null => {
  if (f < B.HEARS + 2 || f >= BEAT.DROP) return null;
  const T = unit([camPos[0] - H_F[0], 0, camPos[2] - H_F[1]]);
  return handAt(HITLER, 1, [H_F[0], hAt(...H_F), H_F[1]], PHONE_EAR, 1, right, T);
};

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = shotOf(id), t = f / FPS;
  beginStage(s.light, t, id, cam);
  if (id === 1 || id === 16) shotA1(out, cam, f, t);
  else if (id === 2 || id === 13) shotA2(out, cam, f, t);
  else if (id === 3 || id === 9) shotB(out, cam, f, t, id);
  else if (id === 4 || id === 11 || id === 12) shotC(out, cam, f, t);
  else if (id === 5) shotD1(out, cam, f, t);
  else if (id === 8) shotD2(out, cam, f, t);
  else if (id === 10) shotD4(out, cam, f, t);
  else if (id === 6) shotE(out, cam, f, t);
  else shotF(out, cam, f, t);
  if (id === 11 || id === 12 || (id === 4 && f >= 600)) out.fx.push(nest(f));
  return out;
};

// ---- v4: the 3D hand props (MP40, MP-3008, beer bottle). set.ts poseSet runs BEFORE stage(), so these placements are
// recomputed here from the same positions (pure functions of the frame) and posed as 3D meshes in props.ts.
export type HandProp = { kind: "mp40" | "mp3008" | "beer" | "mug"; at: V3; dir: V3; spin?: number; up?: V3 }; // up: keep this side up (else the shortest turn from +z, which flips a gun aimed back along -z)
const UPV: V3 = [0, 1, 0];
/** v7 (#32 #39 floating bottles): the world point of a card's drawn hand, from the same designed arm pose the card draws
 *  (engine armRig: shoulder + h * head height; side +1 = the screen-right arm), nudged 4 cm toward the lens */
const handAt = (o: Outfit, i: number, P: V3, a: ArmPose, side: 1 | -1, right: V3, T: V3, sc = 1, dy = 0): V3 => {
  const r = armRig(o, seedOf(i)), S = r.S(side), cx = S[0] + a.h[0] * r.HH, cy = S[1] + a.h[1] * r.HH;
  return comb(P, [right, (cx - 300) * SU * sc], [UPV, (975 - cy) * SU * sc + dy], [T, 0.04]);
};
/** the general's right arm in A2 (the mug hand), shared by the card and the 3D mug */
const genMugArm = (f: number): ArmPose => f < 204 ? mixA(GEN_MUG, GEN_SIP, ss(f, 160, 166) * (1 - ss(f, 176, 182))) : mixA(GEN_MUG, GEN_PUT, ss(f, 204, 210));
const comb = (p: V3, ...t: [V3, number][]): V3 => t.reduce((a, [v, k]) => [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k] as V3, p);
const unit = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** the army's guns, only on the ranks within 30 m of the lens (far ones are frozen cards anyway) */
const armyGuns = (blocks: Block[], f: number, camPos: V3, shoulder: (kind: HandProp["kind"], p: P2, y?: number, sc?: number) => void) => {
  for (const K of blocks) for (let i = 0; i < K.rows * K.cols; i++) {
    const { p } = blockAt(K, i, f); if (Math.hypot(p[0] - camPos[0], p[1] - camPos[2]) > 30) continue;
    shoulder(i % 4 === 1 ? "mp3008" : "mp40", p);
  }
};
export const handProps = (id: number, f: number, camPos: V3, right: V3): HandProp[] => {
  const out: HandProp[] = [];
  const base = (p: P2, y = hAt(...p)): { P: V3; T: V3 } => { const P: V3 = [p[0], y, p[1]]; return { P, T: unit([camPos[0] - p[0], 0, camPos[2] - p[1]]) }; };
  /** across the chest, muzzle up to the card's right */
  const chest = (kind: HandProp["kind"], p: P2, y?: number, sc = 1) => { const { P, T } = base(p, y); out.push({ kind, at: comb(P, [UPV, 1.02 * sc], [T, 0.16], [right, 0.03]), dir: unit(comb([0, 0, 0], [right, 0.85], [UPV, 0.5])) }); };
  /** on the right shoulder, muzzle up and back */
  const shoulder = (kind: HandProp["kind"], p: P2, y?: number, sc = 1) => { const { P, T } = base(p, y); out.push({ kind, at: comb(P, [UPV, 1.45 * sc], [right, 0.2 * sc], [T, 0.05]), dir: unit(comb([0, 0, 0], [UPV, 0.8], [right, -0.15], [T, -0.55])) }); };
  if (id === 2 || id === 13) { // the general's coffee: in his right hand (sips 160-178), set down on the table as he looks up (204-214)
    const { P, T } = base(AG0), sip = ss(f, 160, 166) * (1 - ss(f, 176, 182));
    const hand = handAt(GENERAL, 2, P, genMugArm(Math.min(f, 210)), 1, right, T, 1, -0.14 * 0.5 * (1 - ss(f, 198, 204))), tab = deskPt([MUG_TABLE[0], hAt(ATAB[0], ATAB[1]) + 0.84, MUG_TABLE[2]], f), a = deskBreak(f);
    out.push({ kind: "mug", at: f < 210 ? hand : tab, dir: f < 210 ? unit(comb(UPV, [T, -0.9 * sip])) : [-Math.sin(a), Math.cos(a), 0] }); // v8: on the desk half as it folds
  }
  if (id === 3 || id === 9) { // the spy's bottle, in his right hand (the swig 526-542); the window generals' bottles (shot 3)
    const sp = spyB(id, f), { P, T } = base(sp.at), arm = spyArmB(f), swig = ss(f, B.SWIG[0] - 4, B.SWIG[0] + 2) * (1 - ss(f, B.SWIG[1] - 4, B.SWIG[1]));
    out.push({ kind: "beer", at: handAt(SPY45, 3, P, arm, 1, right, T), dir: unit(comb(UPV, [T, -1.6 * swig], [right, -0.2 * swig])) });
    if (id === 3) GEN_WIN.forEach((p, k) => { const G = base(p, hAt(CX, CZ) + 0.16); out.push({ kind: "beer", at: handAt(usGeneral(k), 80 + k, G.P, genWinArm(f, k), 1, right, G.T), dir: UPV }); });
  }
  if (id === 4 || id === 11 || id === 12) {
    RIFLES.forEach(([x, z, kneel], k) => { if (Math.hypot(x - camPos[0], z - camPos[2]) > 34) return; // the rifles, aimed over the water
      const { P, T } = base([x, z]), sw = ss(f, BEAT.AIM - 30 + Math.abs(x) * 0.4, BEAT.AIM - 18 + Math.abs(x) * 0.4), arm = mixA(RIFLE_DOWN.r, RIFLE_AIM.r, sw);
      out.push({ kind: "mp40", at: comb(handAt(soldier(k + 30), 120 + k, P, arm, 1, right, T), [UPV, kneel ? -0.36 : 0]), dir: unit([0, 0.5 * (1 - sw) + 0.04, -1]), up: [0, 1, 0] }); }); // user 2026-11-16: "the guns are upside down in every German aim scene"
    { const [gx, gz] = GUNS[HERO_GUN], th = 1.1; chest("mp40", [gx - 0.55 * Math.cos(th) + 0.9 * Math.sin(th), gz + 0.55 * Math.sin(th) + 0.9 * Math.cos(th)]); }
    { const r0 = DIVE.RUN[0], D = DIVE.D0; // v10: slung on his chest while he watches, dropped onto the grass as he starts the sprint
      if (f < r0) chest("mp40", D);
      else if (f < 1004) { const k = ss(f, r0, r0 + 8), s0 = comb([D[0], gy(...D), D[1]], [UPV, 1.02]), e: V3 = [D[0] - 0.3, gy(D[0] - 0.3, D[1] + 0.4) + 0.04, D[1] + 0.4];
        out.push({ kind: "mp40", at: [s0[0] + (e[0] - s0[0]) * k, s0[1] + (e[1] - s0[1]) * k * k, s0[2] + (e[2] - s0[2]) * k], dir: unit([Math.cos(1.2 * k), 0.9 * (1 - k), Math.sin(1.2 * k)]) }); } }
  }
  if (id === 4 || id === 11 || id === 12) { // the spy's empty bottle, left lying under the bush; kicked over as Hitler dives back in (F)
    const kick = 0, at: V3 = [0.75 + 0.5 * kick, hAt(0.75, 13.75) + 0.05 + 0.15 * Math.sin(Math.PI * kick), 13.75 + 0.3 * kick];
    out.push({ kind: "beer", at, dir: unit([Math.cos(1 + 4 * kick), 0.05, Math.sin(1 + 4 * kick)]) });
  }
  if (id === 10) BAR.forEach((p, k) => { const G = base(p, hAt(CX, CZ) + 0.16); // in hand while they play drunk, then stood on the bar as they rip the act off
    out.push({ kind: "beer", at: f < TEAR - 9 ? handAt(usGeneral(k), 80 + k, G.P, barArm(f, k), 1, right, G.T) : [p[0] + 0.1, hAt(CX, CZ) + 1.31, CZ - 2.35], dir: UPV }); });
  setCordEnd(id === 7 || id === 15 ? fHand(f, right, camPos) : null);
  return out;
};
setHandProps(handProps);
