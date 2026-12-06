// Thief bell v3: the cast on PLAN_v3 (approved "build it" 2026-11-17, ALL mine): a physical action on every line. Outfits =
// the approved sheets (people.ts); motion = the engine's (put: blinks, talking on the VO's own words, our laugh, gait).
// User notes folded in: #98 no legs in the floor, #111 the door moves only when a hand is on it, #112 nobody shares timing.
// 0-862 re-staged 2026-11-17 on notes #100 #130-#145 (story.ts header; staging where the notes leave it open is mine): the door
// squeeze (#130 #132), the turn-around onto a full saloon (#136), the street chase cutaway (#137), the real glass (#100 #138), his
// POV with the finger + highlight (#139), the stage (#142, no cast), the bathroom wipe + cowboy after cowboy (#143-#145).
import { beginStage, put, gait, Stage, CamInfo, Opt, FxPlace, toCard, laughMicro, bobArm, backOut, BELLY, puff, } from "../../engine/act";
import { lerp, easeOut, smooth } from "../../engine/math";
import { A, mixA, mir, REST_L, REST_R, SHRUG } from "../../engine/arms";
import { Pen } from "../../engine/toon";
import type { ArmPose, Expr, Hold, Outfit } from "../../engine/toon";
import { FPS, V3, shotOf, ph, lin, B, P, START, SLOT, DEPUTY_AT, DRUNK_AT, SH_L, DOORX, EYE_W, lockHand, knobAt, BARREL_T, CARD_T, POKER_T, POKER_CHAIRS, DRINK_T, DRINK_CHAIRS, chairAt, SEATED,
  OUT1, OUT1_A, OUT1_B, YANK, SLAM, squeeze, WIPE_AT, OUT2, OUT2_A, OUT2_B, SHUT, VISIT, CRANK_AT, crankAt, wipeAt, knobW, sipAt, SIT_PULL, POINT_ORDER, POINT_AT, PLOP, chaseRobber, chaseSheriff, handOnKnob, doorOpen,
  GOON_AT, GOON_M, HOVER_AT, CRANK_M, OUT_AT, ROB_IN, ragAt, RAG_DIP, RAG_UP, BONK, RAIL_HIT, AWAY, PAT_H, PAT_D, DOC_AT, SHOT_F, BURST, CUFF_R, OFF_CUT, CELL_SHUT,
  KEY_TURN, OFFICE, SH_OFF, CELL_BARS, wristsAt, robberOff, cellFree, cuffHand, ROB_SHOVE, ROB_BARS, AIM_AT, ROB_HALL } from "./story";
import { SHERIFF, DEPUTY, COWBOY_RED, COWBOY_GREEN, COWBOY_ORANGE, COWBOY_PURPLE, ROBBER, DRUNK, BARTENDER, PIANIST, POKER_A, POKER_B, PATRON_A, OLDTIMER, BANDIT } from "./people";

type P2 = [number, number];
type Arms = { l: ArmPose; r: ArmPose };
const say = (f: number, a: number, b: number): [number, number, number] | undefined => (f >= a - 1 && f < b + 1 ? [a, b, 0] : undefined);
const toward = (p: V3, q: V3): P2 => [q[0] - p[0], q[2] - p[2]];
/** a facing turned from a to b by k through the shorter way (an unwrapped angle; never an average of near-opposite vectors) */
const turnDir = (a: P2, b: P2, k: number): P2 => { const a0 = Math.atan2(a[0], a[1]); let d = Math.atan2(b[0], b[1]) - a0; d -= Math.round(d / (2 * Math.PI)) * 2 * Math.PI; const r = a0 + d * k; return [Math.sin(r), Math.cos(r)]; };
const lensD = (cam: CamInfo, p: V3): P2 => [cam.pos.x - p[0], cam.pos.z - p[2]];
const cheat = (cam: CamInfo, p: V3, q: V3, k = 0.45): P2 => { const a = toward(p, q), b = lensD(cam, p), na = Math.hypot(...a) || 1, nb = Math.hypot(...b) || 1; return [a[0] / na * (1 - k) + b[0] / nb * k, a[1] / na * (1 - k) + b[1] / nb * k]; };
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const hop = (f: number, a: number, len = 10) => (f >= a && f < a + len ? Math.sin(((f - a) / len) * Math.PI) : 0);

// poses (shoulder-relative, head heights)
const THIGH_L = A([-0.62, 0.36], [-0.52, 0.8], "palm"), THIGH_R = mir(THIGH_L), SEAT_L = BELLY!.l!; // sweep: seated, his free hand rests on his belly (the thigh pose stuck out sideways)
const GLASS_REST = A([0.45, 0.42], [0.2, 0.62], "glass"), GLASS_SIP = A([0.42, 0.18], [-0.38, -0.32], "glass");
const OATH_R = A([0.55, -0.15], [0.62, -0.78], "hup"), OATH_L = mir(OATH_R), THUMB_L = A([-0.5, 0.0], [-0.4, -0.45], "point");
const POINT_L = A([-0.5, 0.05], [-0.88, -0.1], "point"), REACH_R = A([0.5, 0.15], [0.98, 0.05], "palm"), REACH_L = mir(REACH_R);
const KNOCK_R = (k: number) => A([0.5, 0.2], [0.92, 0.18 - 0.1 * k], "fist"), POLISH_R = (k: number) => A([0.5, 0.25], [0.9 + 0.06 * Math.cos(k), 0.32 + 0.05 * Math.sin(k)], "rag");
const HUP_L = A([-0.62, -0.05], [-1.0, -0.86], "hup"), HUP_R = mir(HUP_L), HUPV_L = A([-0.5, -0.32], [-0.4, -1.02], "hup"), HUPV_R = mir(HUPV_L), HUPR_L = A([-0.55, -0.5], [-0.5, -1.34], "hup"), HUPR_R = mir(HUPR_L), // #188 straight up over his own head; the robber's clean pair close together over his hat
  WALL_L = A([-0.55, -0.25], [-0.62, -0.85], "hup"), WALL_R = A([0.55, -0.25], [0.62, -0.85], "hup");
const CROSS_L = A([-0.35, 0.35], [0.15, 0.42], "palm"), CROSS_R = A([0.35, 0.35], [-0.15, 0.46], "palm");
const GUN_UP = A([0.55, 0.25], [0.78, 0.12], "revolver"); // verifier r1: held ready at the chest, not up by the hat // #218 carried up beside his head as he steps out
const AIM_R = A([0.55, 0.12], [1.05, 0.02], "revolver"), SKY_R = A([0.5, -0.2], [0.55, -0.95], "revolver"), DRAW_R = A([0.5, 0.42], [0.66, 0.78], "revolver");
const RAG_R = A([0.4, 0.4], [0.3, 0.6], "rag"), CARDS = { l: A([-0.4, 0.35], [-0.12, 0.45], "palm"), r: A([0.4, 0.35], [0.12, 0.45], "palm") };
// #138 "going through his ass": seated on the stool he is pulled SIT_PULL toward the lens (the same picture), the seat behind him
const SIT: Opt = { mode: "sit", chair: 1, seat: 0.9, pull: SIT_PULL }, CHAIR: Opt = { mode: "sit", chair: 1, seat: 0.5 };

/** a walk along a polyline from frame a to b (eased start + stop), with the engine's distance-driven gait */
const walk = (pts: V3[], a: number, b: number, f: number, vNom = 1.3, mode: "march" | "stroll" | "run" = "march") => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[2] - pts[i][2])), L = seg.reduce((s, x) => s + x, 0);
  const m = (g: number) => L * ph(g, a, b);
  let d = m(f), i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
  const p = pts[i], q = pts[i + 1], k = seg[i] ? Math.min(1, d / seg[i]) : 1;
  return { at: [p[0] + (q[0] - p[0]) * k, p[1], p[2] + (q[2] - p[2]) * k] as V3, dir: [q[0] - p[0], q[2] - p[2]] as P2, g: gait(m, a, f, mode, vNom), moving: f > a && f < b };
};

/** OUR approved laugh (motion study r4 / r9; Harald cast.ts ourLaugh): held in (lips pressed, a 1-frame tremble) ~8 f, then the pop
 *  (backOut 3 f), the head tips back and tilts, laughMicro "ha"s every 5-6 f (the hat lifts on each), hands to the belly in 5 f.
 *  User #117: the old rocking laughAct "always super weird ... they suck". `keep` = an arm that keeps holding its prop */
const ourLaugh = (f: number, at: number, i: number, keep?: Partial<Arms>): Opt => {
  if (f < at - 8) return { expr: "smile_closed" };
  if (f < at) return { expr: "holdin", tilt: f % 2 ? 1.2 : -1.2, crouch: 0.05, swaps: [(at - 8) / FPS] };
  const g = f - at, sR = i % 2 ? 1 : -1, pop = backOut(g / 3, 1.0), m = laughMicro(g - 3, i), hk = smooth(g / 5);
  return { expr: "laugh", swaps: [at / FPS], headUp: lerp(0, 0.08, pop) + m.hu, pitch: -0.5 * pop + m.pt, headTilt: -12 * sR * easeOut(g / 7) + m.hT, tilt: -4 * sR * easeOut(g / 7) + m.tl,
    hat: m.hat > 0.05 ? [0, -0.035 * m.hat, 0] : undefined,
    arms: { l: keep?.l ?? bobArm(mixA(REST_L, BELLY!.l!, hk), m.hand), r: keep?.r ?? bobArm(mixA(REST_R, BELLY!.r!, hk), m.hand) } };
};

// ---- small 2D effect cards (drawn on the engine's pen): match flame, beer spray, sweat, sparkles, soot puffs, muzzle
// flash, jingle marks, a snore "z", his own pointing arm in the POV
const fxCard = (out: Stage, key: string, x: number, y: number, z: number, w: number, h: number, draw: (p: Pen) => void, rot = 0) => out.fx.push({ key, cw: 128, ch: 128, draw, x, y, z, w, h, rot } as FxPlace);
const flame = (p: Pen) => { p.ell(64, 70, 18, 34, "#ffd25a", 0); p.ell(64, 80, 9, 18, "#fff4c8", 0); };
const spray = (k: number) => (p: Pen) => { for (let i = 0; i < 9; i++) { const a = -0.6 + i * 0.15, r = 20 + 80 * k; p.dot(64 + Math.cos(a) * r * 0.6, 64 + Math.sin(a) * r * 0.5 - 20 * k, 5 - 2 * k, "#e8c070"); } };
const sweat = (p: Pen) => { p.ell(64, 70, 10, 16, "#bfe4ff", 4); p.dot(60, 64, 3, "#ffffff"); };
const popStar = (p: Pen) => { p.poly([[64, 6], [74, 50], [122, 64], [74, 78], [64, 122], [54, 78], [6, 64], [54, 50]], "#ffe79a", 0); p.ell(64, 64, 16, 16, "#fff8dc", 0); };
const spark = (p: Pen) => { p.poly([[64, 4], [72, 56], [124, 64], [72, 72], [64, 124], [56, 72], [4, 64], [56, 56]], "#fff8d0", 0); };
const puffD = (p: Pen) => { p.ell(64, 64, 50, 40, "rgba(40,36,40,0.55)", 0); p.ell(44, 54, 26, 22, "rgba(60,56,60,0.5)", 0); };
const muzzle = (p: Pen) => { p.poly([[64, 0], [78, 50], [128, 64], [78, 78], [64, 128], [50, 78], [0, 64], [50, 50]], "#ffe680", 0); p.ell(64, 64, 22, 22, "#fffbe8", 0); };
/** #195 the landing dust: pale opaque puffs that roll outward and shrink to nothing (no fade: alpha-tested cards) */
const landDust = (u: number) => (p: Pen) => { const k = 1 - u; for (let j = 0; j < 7; j++) { const sd = j - 3, x = 64 + sd * (9 + 16 * u), y = 82 - 10 * u - (3 - Math.abs(sd)) * 6 * (0.5 + u);
  p.ell(x, y, (13 + 3 * (3 - Math.abs(sd))) * k, (10 + 2 * (3 - Math.abs(sd))) * k, j % 2 ? "#eadfc6" : "#dccdab", 0); } };
/** #182 little hearts over the goon-patted man */
const heart = (p: Pen) => { p.poly([[64, 112], [18, 62], [22, 30], [46, 22], [64, 42], [82, 22], [106, 30], [110, 62]], "#ff6a8a", 5); };
const jingle = (p: Pen) => { for (let i = 0; i < 3; i++) p.line([[30 + i * 30, 30], [40 + i * 30, 10]], "#f2e2a0", 6, false); };
/** plank dust knocked off the wall by a slap (pale, spreading, fading) and soot rising off a black palm (grey, curling, fading) */
const dustL = (k: number) => (p: Pen) => { for (let j = 0; j < 7; j++) { const a = j * 0.9, r = 14 + 40 * k; p.ell(64 + Math.cos(a) * r, 64 + Math.sin(a) * r * 0.7, 12 - 6 * k, 10 - 5 * k, `rgba(226,206,170,${(0.75 * (1 - k)).toFixed(2)})`, 0); } };
const soot = (k: number) => (p: Pen) => { for (let j = 0; j < 5; j++) { const y = 100 - 70 * k - j * 12, x = 64 + 14 * Math.sin(j * 1.7 + k * 4); p.ell(x, y, 12 + 12 * k, 10 + 9 * k, `rgba(48,44,44,${(0.62 * (1 - k)).toFixed(2)})`, 0); } };
/** R10: the cuffs between his wrists (two steel rings + a short chain) */
const cuffs = (p: Pen) => { for (const x of [34, 94]) { p.ell(x, 64, 24, 20, "#b8bec8", 5); p.ell(x, 64, 14, 11, "#3a3036", 0); } p.line([[56, 64], [72, 64]], "#9aa0aa", 6, false); };
/** the robber's "gooning" (R4 through the crack, R9 from the door): the fist jerking in the air at his hip, a strained face */
// #193 "make him goon properly with that gooning facial expression Nikola had": the engine's goon face (rolled eyes, the goofy
// tongue grin, flushed cheeks, sweat on the temples), the forearm across the lap with the fist pumping over the fly (the
// approved Tesla lap arm, standing), the other hand on his hip, the hips bobbing with the stroke, head tipped back
const goonOp = (f: number): Opt => { const c = (f / 4) % 1, s = Math.sin(c * 2 * Math.PI);
  return { expr: "goon", headTilt: -8 + 2 * s, headUp: 0.012 * s, pitch: -0.18, crouch: 0.06 + 0.025 * s, tilt: -3 + 1.5 * s,
    arms: { l: A([-0.55, 0.42], [-0.36, 0.8], "fist"), r: { ...A([0.3, 0.6], [-0.1, 1.0], "fist"), front: true, smear: 1, pump: c } } }; };
/** R1: the robber waits his turn by the bathroom door (far left behind the line) */
const QUEUE_R: V3 = [-2.5, 0, -18.35];
/** #214: the serial number the finger gives each man (cream tag, ink rim, a bold number) */
const numTag = (n: number) => (p: Pen) => { p.ell(64, 64, 50, 50, "#fff1c4", 9); const g = p.g; g.save(); g.fillStyle = "#241726"; g.font = "900 82px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 64, 70); g.restore(); };
const zee = (p: Pen) => { p.line([[30, 30], [98, 30], [30, 98], [98, 98]], "#f2ece0", 12); };
/** #139 #154: his own arm in the POV, from the lower right corner, pointing: his cream sleeve + the white shirt cuff, a real
 *  hand seen from the back (fist, three curled fingers as knuckle bumps, the thumb along its side, the index finger straight
 *  out with two crease lines and a nail), shaded on its far side, in the cast's plum ink (drawn big: the nearest prop) */
const povArm = (p: Pen) => {
  const g = p.g, sk = SHERIFF.hand ?? "#fbf2e6", skD = "#e2c9b0", ink = "#241726";
  g.save(); g.translate(150, 150); g.rotate(-Math.PI / 4); // local: the finger points up (-y), the arm runs down off the card
  const shape = (pts: [number, number][], fill: string, w = 5) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = w; g.strokeStyle = ink; g.lineJoin = "round"; g.stroke(); };
  const rr = (x: number, y: number, w: number, h: number, r: number, fill: string, lw = 5) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = ink; g.stroke(); };
  shape([[-40, 46], [40, 46], [52, 260], [-52, 260]], SHERIFF.jacket ?? "#e9dcc0", 6); // the sleeve
  g.fillStyle = "rgba(120,90,60,0.18)"; g.fillRect(14, 50, 32, 205); // its shaded far side
  rr(-38, 30, 76, 26, 8, "#f6f1e6", 5); // the shirt cuff
  // #154 a POINTING hand read unambiguously: the thumb cocked up beside the index (never a lone finger out of a fist's middle),
  // the three other fingers curled under the palm side as stacked knuckles down the outer edge
  g.beginPath(); g.ellipse(-36, -30, 11, 27, -0.55, 0, Math.PI * 2); g.fillStyle = sk; g.fill(); g.lineWidth = 5; g.strokeStyle = ink; g.stroke(); // the thumb, cocked
  rr(-32, -34, 66, 68, 24, sk, 6); // the back of the hand
  g.fillStyle = skD; g.beginPath(); g.ellipse(16, 6, 14, 24, 0, 0, Math.PI * 2); g.fill();
  for (const y of [-8, 10, 26] as number[]) { g.beginPath(); g.ellipse(30, y, 11, 10, 0, 0, Math.PI * 2); g.fillStyle = sk; g.fill(); g.lineWidth = 4.5; g.strokeStyle = ink; g.stroke(); } // the curled fingers down the edge
  rr(-30, -124, 26, 104, 13, sk, 5.5); // the index finger, from the thumb side of the knuckles
  g.lineWidth = 3; g.strokeStyle = "rgba(36,23,38,0.6)"; for (const y of [-62, -88]) { g.beginPath(); g.moveTo(-26, y); g.lineTo(-10, y + 2); g.stroke(); } // its creases
  g.beginPath(); g.ellipse(-17, -111, 8, 9, 0, 0, Math.PI * 2); g.fillStyle = "#f7e6dc"; g.fill(); g.lineWidth = 2.5; g.stroke(); // the nail
  g.restore();
};
const povHand = (out: Stage, cam: CamInfo, f: number) => {
  if (f < 360 || f >= 440) return;
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, rx = R.x / rl, rz = R.z / rl, fx = rz, fz = -rx; // forward = up x right
  const inK = ph(f, 360, 372), outK = ph(f, 430, 440), flick = ph(f, 426, 432) * (1 - ph(f, 436, 440));
  let swing = 0; for (const a of POINT_AT) swing = Math.max(swing, hop(f, a - 6, 12)); // it dips a little while the lens swings to the next man
  const d = 0.8 + 0.12 * flick, down = 0.2 + 0.3 * (1 - inK) + 0.35 * outK + 0.03 * swing + 0.12 * flick;
  out.fx.push({ key: "povArm", cw: 256, ch: 256, draw: povArm, x: cam.pos.x + fx * d + rx * 0.13, y: cam.pos.y - down, z: cam.pos.z + fz * d + rz * 0.13, w: 0.24, h: 0.24, rot: -0.2 * flick } as FxPlace);
};
/** a point on a SEATED card (pulled SIT_PULL toward the lens), dx along the lens' right, at height y, a hair in front of it */
const faceAt = (cam: CamInfo, at: V3, dx: number, y: number): V3 => { // the same homothety about the lens world.ts applies to the pulled card
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, p: V3 = [at[0] + (R.x / rl) * dx, y, at[2] + (R.z / rl) * dx], c = cam.pos, D = Math.hypot(at[0] - c.x, at[2] - c.z) || 1, k = Math.max(0.2, (D - SIT_PULL - 0.05) / D);
  return [c.x + (p[0] - c.x) * k, c.y + (p[1] - c.y) * k, c.z + (p[2] - c.z) * k];
};
/** #184 the snot bubble: a pale blue ball, a white shine, plum ink */
const bubble = (p: Pen) => { p.ell(64, 64, 52, 52, "#d8eefc", 6); p.ell(46, 44, 12, 9, "#ffffff", 0); p.ell(82, 86, 6, 5, "#ffffff", 0); };
/** #186 a chunk of ceiling plaster */
const chunk = (p: Pen) => { p.poly([[20, 40], [70, 18], [112, 50], [96, 104], [36, 100]], "#d9cdb8", 5); p.line([[44, 60], [80, 74]], "#a89c88", 4, false); };
/** #153 "just an outline": the man the finger picks out gets a warm outline round his whole silhouette (no glow, no pool),
 *  growing in over 4 f, gone as the finger moves on: k = 0..1 of the full width (design units) */
const PICK_W = 9, PICK_COL = "#ffe7a3";
const pickK = (i: number, f: number) => { const k = POINT_ORDER.indexOf(i), a = POINT_AT[k], b = POINT_AT[k + 1] ?? 432; return f < a || f >= b + 4 ? 0 : ph(f, a, a + 4) * (1 - ph(f, b, b + 4)); };
const outlineCards = (out: Stage, n0: number, k: number) => {
  if (k < 0.05) return;
  for (const pl of out.places.slice(n0)) { const d0 = pl.draw; pl.draw = (pen) => {
    const g = pen.g, cv = g.canvas, oc = document.createElement("canvas"); oc.width = cv.width; oc.height = cv.height;
    const og = oc.getContext("2d")!; og.setTransform(g.getTransform()); const p2 = new Pen(og); p2.ol = pen.ol; p2.rot = pen.rot; d0(p2);
    const tc = document.createElement("canvas"); tc.width = cv.width; tc.height = cv.height; const tg = tc.getContext("2d")!; tg.drawImage(oc, 0, 0); tg.globalCompositeOperation = "source-in"; tg.fillStyle = PICK_COL; tg.fillRect(0, 0, tc.width, tc.height);
    const r = PICK_W * k * Math.abs(g.getTransform().a); g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = 0; j < 16; j++) { const a = (j / 16) * Math.PI * 2; g.drawImage(tc, r * Math.cos(a), r * Math.sin(a)); }
    g.drawImage(oc, 0, 0); g.restore(); }; }
};
/** #130: a fat man squeezed through the door gap: the cards this put() added narrow (and stretch a little) about his feet */
const squeezeCards = (out: Stage, n0: number, z: number, win = 0.4) => {
  const q = squeeze(z, -19.8, win); if (q.sx > 0.999) return;
  for (const pl of out.places.slice(n0)) { const d0 = pl.draw; pl.draw = (pen) => { const g = pen.g; g.save(); g.translate(300, 975); g.scale(q.sx, q.sy); g.translate(-300, -975); d0(pen); g.restore(); }; }
};

export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = shotOf(id), t = f / FPS;
  beginStage(s.light, t, id, cam);
  if (id === 21) return out; // the spotlight stage (#142): the box alone (its vignette is set.ts S.vig)
  sheriff(out, cam, t, f, id);
  five(out, cam, t, f, id);
  deputy(out, cam, t, f, id);
  crowd(out, cam, t, f, id);
  return out;
};

/** #137 the cutaway: up the street at sundown a bandit sprints off with a bank sack; the sheriff runs after him, waving, flags
 *  and sits down hard in the dust (PLOP). #151: he sits like a spent fat man (legs out in front, knees up, leaning back on his
 *  hands), panting (mouth open, the belly heaving fast, head bobbing), sweat flying; townsfolk on the boardwalk across the
 *  street watch the chase and burst out laughing at him, one pointing */
const SPECT: [Outfit, string, number, V3][] = [[PATRON_A, "spA", 21, [-2.7, 0.2, 19.9]], [OLDTIMER, "spB", 22, [-1.65, 0.2, 20.15]], [POKER_B, "spC", 23, [-0.55, 0.2, 19.95]], [PIANIST, "spD", 24, [0.5, 0.2, 20.2]]];
const chase = (out: Stage, cam: CamInfo, t: number, f: number) => {
  const r = chaseRobber(f), s = chaseSheriff(f), back = f >= 195 && f < 211, x0 = chaseSheriff(165)[0];
  put(out, cam, t, BANDIT, "bandit", 16, r[0], 0, r[2], { ...gait((g) => 5 * Math.max(0, g - 175) / 30, 175, f, "run", 5), expr: back ? "grin" : "sly", look: back ? -0.8 : 0,
    arms: { l: A([-0.5, 0.05], [-0.72, -0.2 + 0.12 * Math.sin(f * 0.9)], "palm"), r: A([0.42, 0.42], [0.55, 0.78], "fist") } }, [1, 0.12]);
  // user 2026-11-18 ("he snaps from standing to sitting"): the run eases to a stop (SIT0), he stands bent over his thighs
  // panting (the engine's chair-sit at chair 0 / seat = his standing leg length IS the standing pose), then drops onto the crate
  // behind him under gravity (seat 1.0 -> .62, the feet staying planted while the hips go back, chair 0 -> 1, the lens pull
  // 0 -> .45 and the step back onto the crate all on the same curve), lands (LAND: a bounce, the dust, the hat hop). Every frame
  // moves; his facing turns from the run to the lens over the stop
  // #227 ("sliding instead of walking and sitting"): the whole card used to glide 0.83 m back onto the crate during the drop. Now he
  // backs up to it in two short steps (SIT0-DROP0, legs walking), and the drop only moves the hips back over his planted feet
  const SIT0 = 214, DROP0 = 230, LAND = 239, HB = 0.3, sE = chaseSheriff(SIT0), CRF: V3 = [sE[0] - 0.23, 0, sE[2] + 0.8], ux = -0.23 / 0.83, uz = 0.8 / 0.83, PRE: V3 = [CRF[0] - HB * ux, 0, CRF[2] - HB * uz];
  if (f < SIT0) {
    // the run's swing foot always lifts (engine): for the last 8 f he drops into slowing walk steps whose phase runs on to the
    // next both-feet-down point (march phase 0 / .5) exactly on SIT0, the stride dying out, so the chair-sit stand follows on
    const flag = ph(f, 201, SIT0), F1 = 206, g0 = gait((g) => chaseSheriff(g)[0] - x0, 165, Math.min(f, F1), "run", 3.5), c0 = g0.phase, c1 = Math.ceil(c0 * 2 + 0.6) / 2;
    const gt = f < F1 ? { ...g0, stride: g0.stride * (1 - 0.5 * ph(f, 198, F1)) } : { mode: "march" as const, phase: (c0 + (c1 - c0) * ph(f, F1, SIT0)) % 1, stride: 0.5 * g0.stride * (1 - ph(f, F1, SIT0)) };
    put(out, cam, t, SHERIFF, "sheriffRun", 1, s[0], 0, s[2], { ...gt, expr: flag > 0.3 ? "pained" : "strain", tilt: 7 * flag * Math.sin(f * 0.7), crouch: 0.08 * flag,
      arms: { l: mixA(A([-0.55, 0.0], [-0.85 + 0.1 * Math.sin(f * 0.8), -0.32], "palm"), THIGH_L, flag), r: mixA(A([0.55, 0.0], [0.85, -0.32 + 0.1 * Math.cos(f * 0.8)], "palm"), THIGH_R, flag) } }, [1, 0.1]);
    if (f > 195) fxCard(out, "sweatRun", s[0] - 0.15, 1.95, s[2] + 0.1, 0.07, 0.09, sweat);
  } else if (f < DROP0) { // #227 two short shuffle steps backward to the crate (march phase run backward one cycle, ending feet together)
    const F1 = 206, c0 = gait((g) => chaseSheriff(g)[0] - x0, 165, F1, "run", 3.5).phase, c1 = Math.ceil(c0 * 2 + 0.6) / 2, k = ph(f, SIT0, DROP0);
    const p = lerp3(sE, PRE, k), pant = Math.sin((f - SIT0) * 1.25);
    put(out, cam, t, SHERIFF, "sheriffRun", 1, p[0], 0, p[2], { mode: "march", phase: (((c1 - k) % 1) + 1) % 1, stride: 0.55 * Math.sin(Math.PI * lin(f, SIT0, DROP0)), expr: "pained", crouch: 0.08,
      talk: 0.4 + 0.3 * pant, pitch: 0.12, tilt: 2 * pant, look: -0.6 * hop(f, SIT0 + 2, 10), arms: { l: THIGH_L, r: THIGH_R }, noBlob: true }, turnDir([1, 0.1], cheat(cam, CRF, [CRF[0] + 3, 0, CRF[2]], 0.6), ph(f, SIT0 - 4, DROP0 + 4)));
    fxCard(out, "sweatRun", p[0] - 0.15, 1.95, p[2] + 0.1, 0.07, 0.09, sweat);
  } else {
    const g = f - LAND, d = lin(f, DROP0, LAND) ** 2, bend = 1 - ph(f, DROP0, LAND); // d: the fall (accelerating); bend: bent over before it
    const pant = Math.sin((f - SIT0) * 1.25) * (1 - ph(f, LAND + 16, LAND + 34)), sad = ph(f, LAND + 14, LAND + 24), landed = f >= LAND;
    const sigh = Math.sin(Math.max(0, f - LAND - 26) * 0.12) * sad; // one long slow breath once the panting stops
    const cr: V3 = [PRE[0] + HB * ux * d, 0, PRE[2] + HB * uz * d]; // only the hips go back onto the crate (saloon.ts STREET_CRATE)
    const seat = 1.08 - 0.08 * ph(f, DROP0, DROP0 + 3) - 0.38 * d - 0.05 * hop(f, LAND, 5) + 0.012 * sigh + 0.01 * pant * (1 - d);
    put(out, cam, t, SHERIFF, "sheriffRun", 1, cr[0], 0, cr[2], { mode: "sit", chair: d, seat, pull: 0.45 * d, noBlob: true, /* #213 his ground pool drew over the crate round his legs */
      expr: !landed ? "pained" : g < 14 ? "dazed" : "annoyed", talk: g < 14 ? 0.5 + 0.45 * pant : 0, pitch: 0.32 * sad + 0.18 * bend - 0.15 * (1 - sad) * d, tilt: -3 * sad + 4 * bend, headTilt: 6 * sad + 2 * pant,
      headUp: -0.03 * sad + (g < 14 ? 0.02 * pant : 0) + 0.04 * hop(f, LAND, 6), browUp: -2 * sad + 3 * (1 - d) * ph(f, DROP0 - 2, DROP0 + 3), hat: g < 0 ? undefined : g < 14 ? [0, -0.3 * hop(f, LAND, 14), 18 * hop(f, LAND, 14)] : [0.04, -0.02, 10],
      arms: { l: THIGH_L, r: THIGH_R } }, turnDir([1, 0.1], cheat(cam, CRF, [CRF[0] + 3, 0, CRF[2]], 0.6), ph(f, SIT0 - 4, DROP0 + 4))); // #227 legs out in front of the crate // #213 sits 3/4 (CORE: seated poses side-on)
    // #195: the engine's soft puff is see-through and writes no depth, so the crate's ink edges drew over it as loose lines: an
    // opaque cartoon dust cloud instead (alpha-tested, it hides what is behind it, ink included) that spreads and shrinks away
    if (landed && f < LAND + 20) { const u = lin(f, LAND, LAND + 20); fxCard(out, "landDust" + Math.round(u * 20), s[0] - 0.05, 0.3 + 0.12 * u, s[2] + 0.3, 1.6, 0.8, landDust(u)); }
    if (!landed) fxCard(out, "sweatRun", s[0] - 0.15, 1.95 - 0.5 * d, s[2] + 0.1, 0.07, 0.09, sweat);
    for (let k = 0; k < 3; k++) { const a = g - 6 - k * 9; if (a < 0 || a > 40) continue; const u = (a % 26) / 26; // drops fly off his brow and fall
      fxCard(out, "sweatC" + k, s[0] + (k - 1) * 0.16 + (k - 1) * 0.25 * u, 1.3 + 0.35 * u - 1.1 * u * u, s[2] + 0.15, 0.07, 0.09, sweat); }
  }
  // the spectators across the street: heads follow the chase, then laugh (staggered), one points at him
  SPECT.forEach(([o, key, n, p], k) => {
    const watch = cheat(cam, p, f < PLOP ? r : s, 0.5), at0 = PLOP + 9 + [0, 5, 2, 8][k]; // laugh as he lands (231)
    const op: Opt = f < at0 - 8 ? { expr: (["smile", "nervous", "shock", "smile_closed"] as Expr[])[k], arms: { l: REST_L, r: REST_R } }
      : k === 2 ? ourLaugh(f, at0, n, { r: A([0.5, 0.05], [0.95, -0.05], "point") }) : ourLaugh(f, at0, n);
    put(out, cam, t, o, key, n, p[0], p[1], p[2], op, watch);
  });
};

/** the sheriff: the lock (1), out through the door squeezed + the slam + the oath (2), the chase cutaway (20), the sip, Relax and
 *  his POV (5), off to the bathroom (21, unseen), the wipe + out + the door (7); then the old staging from 862 on */
const sheriff = (out: Stage, cam: CamInfo, t: number, f: number, id: number) => {
  if (id === 16 || id === 17 || id === 13) return; // R9 is the cowboys alone; the crack cannot see him (11 starts + ends in the hall)
  if (id === 20) { chase(out, cam, t, f); return; }
  let at: V3 = P.STOOL, dir: P2 = [-0.3, 1], o: Opt = { ...SIT, expr: "smug", arms: { l: SEAT_L, r: GLASS_REST } }, squash = false;
  /** the near hand on a world point (a lock, a knob, the rag on the crank handle) */
  const onPlane = (h: V3): V3 => { const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, nx = R.z / rl, nz = -R.x / rl, c = cam.pos;
    const k = ((at[0] - c.x) * nx + (at[2] - c.z) * nz) / (((h[0] - c.x) * nx + (h[2] - c.z) * nz) || 1e-6); return [c.x + (h[0] - c.x) * k, c.y + (h[1] - c.y) * k, c.z + (h[2] - c.z) * k]; };
  const pin = (h: V3, hold: Hold, front = true): Arms => { const hc = toCard(cam, at, onPlane(h)), a = { e: [0, 0], h: hc, hold, abs: true, front, len: 1.0, natural: true } as ArmPose; return hc[0] < 300 ? { l: a, r: REST_R } : { l: REST_L, r: a }; };
  const room = (p: V3) => cheat(cam, p, [-0.3, 0, -15.5], 0.6);
  if (f < 862) {
    if (f < OUT1_A) { // 1: his hand tips the hasp over (3-8), hooks the padlock on the staple (20), squeezes it shut (click 22), lets go (24)
      at = SH_L;
      // #226: his card pulled in front of the box's face (it hid the lock hand) + a natural elbow (the arm looped over itself)
      const lk = pin(lockHand(Math.min(f, 24)), f < 24 ? "fist" : "palm");
      o = { expr: f < 22 ? "stern" : "smug", headUp: f >= 21 && f < 25 ? 0.04 : 0, look: f < 24 ? -0.6 : 0, pull: 0.32, arms: { l: { ...lk.l, natural: true }, r: { ...lk.r, natural: true } } }; dir = cheat(cam, SH_L, EYE_W, 0.4); // #147 eyes on the lock
    } else if (f < 90) { // out round the washstand (#131), through the gap squeezed (#130 #132), his trailing hand on the knob pulling the
      // door after him (#119), lets go + yanks it (55-61): the slam; a glance at the falling picture
      const w = walk(OUT1, OUT1_A, OUT1_B, f, 1.3), yank = f >= YANK && f < SLAM + 2;
      at = w.at; squash = f < OUT1_B;
      o = { ...(w.moving ? w.g : {}), expr: f >= 46 && f < YANK ? "strain" : yank ? "stern" : "smug", headUp: f >= SLAM && f < SLAM + 3 ? 0.04 : 0, headTilt: yank ? -6 : 0, pull: 0.32 * (1 - ph(f, OUT1_A, 40)),
        look: yank ? -0.5 : f > SLAM + 4 && f < SLAM + 22 ? -0.7 : 0,
        arms: f < 30 ? (({ l, r }) => ({ l: { ...l, natural: true }, r: { ...r, natural: true } }))(pin(lerp3(lockHand(24), [at[0] + 0.15, 1.0, at[2]], ph(f, 24, 30)), "palm")) : handOnKnob(f) ? pin(knobAt(doorOpen(f)), "fist", false) : { l: REST_L, r: REST_R } };
      dir = f < OUT1_B - 2 ? w.dir : turnDir(w.dir, room(at), ph(f, OUT1_B - 2, OUT1_B + 8));
    } else if (f < 188) { // the oath to the room (92-126), a thumb back at the door on "bank robber"; the room laughs at him (133+)
      at = DOORX; dir = room(at);
      const oath = ph(f, 90, 96) * (1 - ph(f, 110, 114)), thumb = ph(f, 110, 116) * (1 - ph(f, 124, 130));
      o = { expr: f > 142 ? "annoyed" : oath > 0.4 ? "stern" : "smug", speech: say(f, 92, 126), headUp: hop(f, 98, 6) * 0.04 + hop(f, 116, 6) * 0.04,
        arms: { l: mixA(REST_L, THUMB_L, thumb), r: mixA(REST_R, OATH_R, oath) } };
    } else if (f < 256) { // unseen (the street cutaway): over to his stool and down onto it
      const w = walk([DOORX, P.STOOL], 190, 210, f, 1.2); at = w.at;
      if (f < 210) { o = { ...(w.moving ? w.g : {}), expr: "smug", arms: { l: REST_L, r: REST_R } }; dir = w.dir; }
    } else if (f < 512) { // 5: the sip with the real glass + whisky (set.ts handGlass on sipAt: his hand IS its point), "Relax ...", the
      // thumb at the door on "box", the hat tipped; the lens goes into his head (his POV, #139): from there only his own arm
      if (f >= 350 && (f >= 372 || Math.hypot(cam.pos.x - at[0], cam.pos.y - 1.55, cam.pos.z - at[2]) < 1.0)) { povHand(out, cam, f); return; }
      const s = sipAt(f), gulp = ph(f, 272, 277) * (1 - ph(f, 285, 292)), thumb = ph(f, B.BOX - 6, B.BOX + 2) * (1 - ph(f, 340, 350)), BELLY_L = BELLY!.l!; // his free hand on his belly (the thigh pose stuck out sideways on his build)
      o = { ...SIT, expr: s.up > 0.5 ? "smile_closed" : f >= 292 && f < 302 ? "relief_open" : "smug", pitch: -0.6 * gulp, headUp: 0.03 * hop(f, 292, 8), speech: say(f, B.RELAX[0], B.RELAX[1]),
        hat: f > 330 ? [0, 0.1 * ph(f, 330, 338) * (1 - ph(f, 344, 350)), 0] : undefined,
        arms: { l: mixA(BELLY_L, THUMB_L, thumb), r: { e: [0, 0], h: s.c, hold: "fist", abs: true, front: true, len: 1.0 } as ArmPose } };
    } else if (f < 690) { // unseen (the stage): to the bathroom door (600-640), waits behind it; once the wide is up he walks in (664-688)
      const w = f < 660 ? walk([P.STOOL, [-1.25, 0, -19.3]], 600, 640, f, 1.2) : walk([[-1.25, 0, -19.3], [-1.33, 0, -20.3], [-1.45, 0, -20.9], WIPE_AT], 664, 688, f, 1.3); at = w.at;
      o = { ...(w.moving ? w.g : {}), expr: "smug", pull: 0.55 * ph(f, 678, 690), arms: { l: REST_L, r: REST_R } }; dir = w.moving ? w.dir : toward(WIPE_AT, P.BOX); // the rag is in his fist (3D, from 688)
    } else if (f < OUT2_A) { // 7 (#160): he wipes the whole box, lid then front, with his near hand in circles, whistling; the other
      // hand steadies the box's back corner
      at = WIPE_AT; dir = cheat(cam, WIPE_AT, P.BOX, 0.4);
      const k = (f - 690) * 0.7, wipe = f < 714;
      o = { expr: wipe ? "whistle" : "smug", tilt: wipe ? 2 * Math.sin(k) : 0, headTilt: wipe ? 4 * Math.sin(k * 0.5) : 0, look: wipe ? -0.5 : 0, pull: 0.55, // #179 in front of the washstand
        arms: wipe ? pin(wipeAt(f), "fist") : { l: REST_L, r: REST_R } }; // the rag itself is the 3D cloth (set.ts handRag)
    } else if (f < 762) { // #161 #162: out through the wide-open door, squeezed past its leaf; from the doorway he turns, tips his hat
      // to the box (744-750) and pulls the door shut after him (748-756)
      const w = walk(OUT2, OUT2_A, OUT2_B, f, 1.3); at = w.at; squash = true;
      const tip = ph(f, 743, 747) * (1 - ph(f, 750, 754)), pull = f >= 748 && f < SHUT;
      o = { ...(w.moving ? w.g : {}), expr: f >= 742 ? "smug" : "neutral", headUp: 0.03 * hop(f, 744, 6),
        hat: tip > 0.05 ? [0.02 * tip, 0.07 * tip, -14 * tip] : undefined,
        arms: pull ? pin(knobAt(doorOpen(f)), "fist") : { l: REST_L, r: mixA(REST_R, A([0.5, -0.2], [0.42, -0.95], "palm"), tip) } };
      dir = w.moving ? w.dir : [0, -1]; // he faces back into the room to the box
    } else { // unseen (behind the shut door): back to his stool for the wait
      const w = walk([OUT2[4], P.STOOL], 762, 786, f, 1.2); at = w.at;
      if (f < 786) { o = { ...(w.moving ? w.g : {}), expr: "smug", arms: { l: REST_L, r: REST_R } }; dir = w.moving ? w.dir : [-0.3, 1]; }
    }
  } else if (id === 15) { // R8 (#166, memory): at the washstand he dips the clean rag into the boot-polish tin (his fist IS the rag
    // point, story.ts ragAt); it comes up black; a sly grin
    at = WIPE_AT; dir = cheat(cam, WIPE_AT, P.TIN, 0.45);
    o = { expr: f < RAG_DIP ? "sly" : f < RAG_UP + 6 ? "smile_closed" : "grin", look: f < RAG_UP + 4 ? -0.5 : 0, headUp: 0.03 * hop(f, RAG_UP + 6, 6), pull: 0.3,
      arms: pin(ragAt(f), "fist") };
  } else if (f < 1258) { // R1-R4: the wait on his stool: sips through the pat-down; #184 on "The last cowboy" he yawns and stretches
    // (1136-1158), nods off, a snot bubble swelling and shrinking at his nose with each breath (1160-1258)
    const yawn = ph(f, 1136, 1142) * (1 - ph(f, 1152, 1160)), doze = ph(f, 1156, 1166), sip = f > 940 && f < 980 ? ph(f, 944, 950) * (1 - ph(f, 962, 968)) : 0, br = Math.sin((f - 1160) * 0.11);
    o = { ...SIT, expr: f >= 1136 && f < 1158 ? "yawn" : doze > 0.5 ? "dazed" : sip > 0.5 ? "smile_closed" : "smug", hat: doze > 0 ? [0, 0.1 * doze, 0] : undefined,
      headUp: 0.05 * yawn - 0.03 * doze + 0.008 * doze * br, pitch: 0.28 * doze - 0.6 * sip - 0.25 * yawn, tilt: -4 * yawn,
      arms: yawn > 0.01 ? { l: mixA(SEAT_L, A([-0.6, -0.35], [-0.7, -1.0], "fist"), yawn), r: mixA(GLASS_REST, A([0.6, -0.35], [0.7, -1.0], "glass"), yawn) } : { l: SEAT_L, r: mixA(GLASS_REST, GLASS_SIP, sip) } };
    if (f >= 1160 && (id === 12 || id === 11)) { const k = 0.55 + 0.45 * br, nose = faceAt(cam, at, -0.06, 1.29 - 0.03 * doze); fxCard(out, "snot", nose[0], nose[1] - 0.02 * k, nose[2], 0.09 * k, 0.09 * k, bubble); }
    if (doze > 0.5 && id === 12 && ((f / 18) | 0) % 2 === 0) { const z = faceAt(cam, at, 0.24, 1.86 + 0.002 * (f % 18)); fxCard(out, "zee", z[0], z[1], z[2], 0.09, 0.09, zee); }
  } else if (f < 1318) { // R5 (#186): jolts awake (the bubble pops, 1258), draws, fires into the ceiling (SHOT_F), "Hands up all of you" (1290-1310)
    const draw = ph(f, 1259, 1265), up = ph(f, 1265, SHOT_F), down = ph(f, 1310, 1318);
    o = { ...SIT, expr: f < 1259 ? "dazed" : f < 1288 ? "stern" : "yell", speech: say(f, 1290, 1310), headUp: hop(f, 1258, 6) * 0.07 + hop(f, SHOT_F, 5) * 0.06, browUp: f >= 1288 ? -3 : 0,
      hat: f < 1262 ? [0, 0.1 * (1 - ph(f, 1258, 1262)) + 0.12 * hop(f, 1258, 8), 0] : undefined, tilt: -3 * hop(f, SHOT_F, 6), arms: { l: SEAT_L, r: mixA(mixA(GLASS_REST, DRAW_R, draw), SKY_R, up * (1 - down)) } };
    if (f === 1258 || f === 1259) { const nose = faceAt(cam, at, -0.06, 1.29); fxCard(out, "snotPop", nose[0], nose[1], nose[2], 0.16, 0.16, spark); }
    if (f >= SHOT_F && f < SHOT_F + 4) { const m = faceAt(cam, at, 0.36, 2.42); fxCard(out, "muzzle", m[0], m[1], m[2], 0.42, 0.42, muzzle); }
    for (let k = 0; k < 7; k++) { const g = f - SHOT_F - 1 - (k % 3); if (g < 0 || g > 34) continue; const tt = g / 30, c = faceAt(cam, at, 0.36 + 0.12 * (k - 3), 3.5 - 4.9 * tt * tt + 0.3 * tt * (k % 2)); // plaster chips raining off the ceiling
      if (c[1] > 0.05) fxCard(out, "chip" + k, c[0], c[1], c[2], 0.05 + 0.012 * (k % 3), 0.04, chunk, f * 0.4 + k); }
  } else if (f < 1484) { // R6: gun up, waiting on his stool
    o = { ...SIT, expr: "stern", arms: { l: SEAT_L, r: DRAW_R } };
  } else if (id !== 19) { // #218 #219 (mine): he heaves himself up off the stool (1486-1500), steps out toward the line with the gun up
    // beside his head (1500-1520), plants and levels it straight at the robber (1514-1524); he stays there, smug, gun lowered
    const rise = ph(f, 1486, 1500), wk = walk([P.STOOL, AIM_AT], 1500, 1520, f, 1.0), aim = ph(f, 1514, 1524), seated = f < 1500, late = f >= 1546;
    at = seated ? P.STOOL : wk.at;
    dir = seated ? turnDir([0.25, 1], toward(P.STOOL, AIM_AT), rise) : wk.moving ? wk.dir : turnDir(toward(P.STOOL, AIM_AT), toward(AIM_AT, SLOT[4]), ph(f, 1517, 1524));
    const gun = mixA(mixA(DRAW_R, GUN_UP, ph(f, 1490, 1502)), AIM_R, aim);
    o = seated ? { mode: "sit", chair: 1 - rise, seat: 0.9 + 0.18 * rise, pull: SIT_PULL * (1 - rise), expr: "stern", headUp: 0.03 * hop(f, 1488, 8), arms: { l: mixA(SEAT_L, REST_L, rise), r: gun } }
      : { ...(wk.moving ? wk.g : {}), expr: late ? "smug" : "stern", browUp: late ? 0 : -2.5 * aim, headUp: 0.03 * hop(f, 1526, 6), headTilt: late ? 0 : -4 * aim, arms: { l: REST_L, r: late ? mixA(AIM_R, DRAW_R, ph(f, 1546, 1560)) : gun } };
  } else { // R10 (19, #194): the office, at his desk on a stool: watches the cell; on "without breaking a single sweat" a sip
    // (1944-1958) and a finger along his bone-dry brow (1960-1976), a sparkle off it (1968)
    at = SH_OFF; dir = cheat(cam, SH_OFF, CELL_BARS, 0.55);
    const sip = ph(f, 1944, 1950) * (1 - ph(f, 1954, 1960)), brow = ph(f, 1960, 1965) * (1 - ph(f, 1974, 1979));
    o = { ...SIT, expr: sip > 0.6 ? "smile_closed" : f > 1962 ? "smug" : "stern", pitch: -0.6 * sip, headUp: 0.03 * hop(f, 1966, 6), browUp: f > 1962 ? 2 : 0,
      arms: { l: mixA(SEAT_L, A([-0.45, -0.15], [-0.16, -0.78], "point"), brow), r: mixA(GLASS_REST, GLASS_SIP, sip) } };
    if (f >= 1966 && f < 1980) { const b = faceAt(cam, at, -0.24, 1.52); fxCard(out, "dry", b[0], b[1], b[2], 0.16 * hop(f, 1966, 14), 0.16 * hop(f, 1966, 14), spark); } // a dry glint off his temple
  }
  const n0 = out.places.length;
  put(out, cam, t, SHERIFF, "sheriff", 1, at[0], 0, at[2], o, dir);
  if (squash) squeezeCards(out, n0, at[2], f >= OUT2_A && f < 762 ? 0.75 : 0.4);
};

const FIVE = [COWBOY_RED, COWBOY_GREEN, COWBOY_ORANGE, COWBOY_PURPLE, ROBBER], KEYS = ["hank", "doc", "gambler", "shorty", "robber"];
const OFF = [0, 4, 2, 7, 3]; // per-man timing offsets (#112: nobody moves on the same frame)
/** what each faces in the saloon: Hank the bar, Doc his barrel, the Gambler his card table, Shorty the poker table, the robber the card table */
const FACE_T: V3[] = [[-2.6, 0, -8.7], BARREL_T, CARD_T, [0.4, 0, -14.5], [0.4, 0, -9.3]]; // #170: Hank the bar, Doc his barrel, the Gambler his cards, Shorty eating, the robber over the Gambler's shoulder
const queueAt = (i: number): V3 => [-3.1, 0, -17.6 + i * 0.45]; // #162 out of the door's view
/** #140: they step up to the sack and swear side by side behind it (left to right: Hank, Doc, Shorty, the robber, the Gambler) */
const RING: V3[] = [[-1.2, 0, -11.75], [-0.5, 0, -11.6], [1.6, 0, -11.75], [0.9, 0, -11.65], [0.2, 0, -11.55]]; // #170 Shorty + the robber swapped (each takes the spot on his own side) // by index: hank, doc, gambler, shorty, robber (behind the sack at [0.3, -12.4])
const GATHER = (i: number) => 432 + OFF[i] * 2; // #170: they start from spread-out places (each walks at his own pace, b by distance)
/** #145 a visitor's way in: the hall side of the door, through the gap clear of the open leaf, to the crank */
const DOOR_O: V3 = [-1.22, 0, -19.3], WAIT: V3 = [-1.75, 0, -19.15], EXIT: V3 = [-0.85, 0, -18.55]; // the next one waits left of the door, the last one leaves to the right
const IN_PATH: V3[] = [WAIT, [-1.25, 0, -20.2], [-1.3, 0, -20.8], CRANK_AT], OUT_PATH: V3[] = [CRANK_AT, [-1.3, 0, -20.8], [-1.25, 0, -20.2], DOOR_O, EXIT];

/** both hands on world points (the near / natural hand takes the first point): each projected along the lens ray onto his card
 *  plane, so it lands ON the point in the picture (crank knob, lid) */
const pinBoth = (cam: CamInfo, at: V3, h1: V3, h2: V3, h1Right = false): Arms => {
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, nx = R.z / rl, nz = -R.x / rl, c = cam.pos;
  const onPlane = (h: V3): V3 => { const k = ((at[0] - c.x) * nx + (at[2] - c.z) * nz) / (((h[0] - c.x) * nx + (h[2] - c.z) * nz) || 1e-6); return [c.x + (h[0] - c.x) * k, c.y + (h[1] - c.y) * k, c.z + (h[2] - c.z) * k]; };
  const a1 = toCard(cam, at, onPlane(h1)), a2 = toCard(cam, at, onPlane(h2));
  const P1 = { e: [0, 0], h: a1, hold: "grab", abs: true, front: true, len: 1.0 } as ArmPose, P2 = { e: [0, 0], h: a2, hold: "palm", abs: true, front: true, len: 1.0 } as ArmPose;
  // #209 h1Right keeps h1 on the right arm: sorting by screen x swapped arms every time a cranking hand passed the other one
  return h1Right || a1[0] >= a2[0] ? { l: P2, r: P1 } : { l: P1, r: P2 };
};

/** one hand on (or hovering at) a world point, projected along the lens ray onto his card plane */
const pinOne = (cam: CamInfo, at: V3, h: V3, hold: Hold): ArmPose => {
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, nx = R.z / rl, nz = -R.x / rl, c = cam.pos;
  const k = ((at[0] - c.x) * nx + (at[2] - c.z) * nz) / (((h[0] - c.x) * nx + (h[2] - c.z) * nz) || 1e-6);
  return { e: [0, 0], h: toCard(cam, at, [c.x + (h[0] - c.x) * k, c.y + (h[1] - c.y) * k, c.z + (h[2] - c.z) * k]), hold, abs: true, front: true, len: 1.0 } as ArmPose;
};

/** sweep: one hand on a world point, taken by the arm on its side of the body (never the far arm across the chest), natural elbow */
const pinNear = (cam: CamInfo, at: V3, h: V3, hold: Hold): Arms => { const a = { ...pinOne(cam, at, h, hold), natural: true } as ArmPose; return (a.h as number[])[0] < 300 ? { l: a, r: REST_R } : { l: REST_L, r: a }; };

/** the five: busy in the saloon, laughing (each his own laugh), each frozen when the finger picks him out (#139), the sack at
 *  their boots, the oath ripple, the bathroom queue, cowboy after cowboy at the crank (#145), the wall, the palms, the end */
const five = (out: Stage, cam: CamInfo, t: number, f: number, id: number) => {
  if (id === 15) return;
  FIVE.forEach((o, i) => {
    const key = KEYS[i], n = 2 + i, rob = i === 4, d = OFF[i], pt = POINT_AT[POINT_ORDER.indexOf(i)];
    let seat = false, at: V3 = START[i], dir: P2 = cheat(cam, START[i], FACE_T[i], 0.6), op: Opt = { expr: "neutral", arms: { l: REST_L, r: REST_R } }, show = true;
    // the busy hands before he is picked out: Hank's glass, Doc's match, the Gambler's deck, Shorty's sandwich, the robber chatting
    const busy = (): Arms => [
      { l: REST_L, r: A([0.45, 0.42], [0.2, 0.62], "glass") }, { l: A([-0.4, 0.3], [-0.15, 0.4], "fist"), r: A([0.4, 0.3], [0.1, 0.42], "fist") },
      CARDS, { l: REST_L, r: A([0.42, 0.2], [0.1, 0.05], "sandwich") },
      { l: REST_L, r: A([0.45, 0.25], [0.7, 0.2], "palm") }][i];
    if (f < 512) { // in the saloon, each in his own place (#139)
      const gp: V3[] = i === 2 ? [START[i], [1.4, 0, -9.2], [1.5, 0, -10.6], RING[i]] : i === 4 ? [START[i], [-0.1, 0, -9.25], [-0.15, 0, -10.75], RING[i]] : [START[i], RING[i]]; // the Gambler + the robber round the card table
      const gL = gp.slice(1).reduce((a, q, k) => a + Math.hypot(q[0] - gp[k][0], q[2] - gp[k][2]), 0), gb = Math.min(474, GATHER(i) + Math.max(24, Math.round(gL / 1.5 * FPS)));
      const gw = walk(gp, GATHER(i), gb, f, gL / ((gb - GATHER(i)) / FPS) > 1.7 ? 2.2 : 1.3, gL / ((gb - GATHER(i)) / FPS) > 1.7 ? "run" : "march");
      seat = SEATED.includes(i) && f < GATHER(i);
      if (f < B.LAUGH + d - 8) op = { expr: rob ? "grin" : (["smile", "neutral", "sly", "smile_closed", "grin"] as Expr[])[i], arms: busy() };
      else if (f < 250) op = ourLaugh(f, B.LAUGH + d, i, i === 0 || i === 3 ? { r: busy().r } : undefined);
      else if (f < pt) op = { expr: (["smile", "smile_closed", "sly", "lick", "grin"] as Expr[])[i], arms: busy() };
      else if (f < 430) { // FROZEN mid-action the moment the finger finds him, eyes on the sheriff
        op = { expr: (["shock", "pained", "shock", "shock", "nervous"] as Expr[])[i], headUp: f < pt + 3 ? 0.06 : 0, browUp: 3, arms: i === 1 && f > pt + 20 ? { l: A([-0.4, 0.2], [-0.5, -0.2 + 0.05 * Math.sin(f * 1.5)], "palm"), r: REST_R } : busy() };
        dir = cheat(cam, at, P.STOOL, 0.35); }
      else if (f < 473) { at = gw.at; dir = gw.moving ? gw.dir : cheat(cam, at, P.STOOL, 0.5); // up to the sack at their boots
        op = { ...(gw.moving ? gw.g : {}), expr: rob ? "nervous" : "neutral", pitch: gw.moving ? 0 : 0.35, arms: { l: REST_L, r: REST_R } }; }
      else { at = gw.at; dir = gw.moving ? gw.dir : cheat(cam, at, P.STOOL, 0.5); const k = ph(f, 474 + i * 6, 480 + i * 6) * (1 - ph(f, 504, 512)), big = rob ? 1.15 : 1; // the oath ripple, one after another
        op = { ...(gw.moving ? gw.g : {}), expr: rob ? "nervous" : (["stern", "smile_closed", "sly", "nervous"] as Expr[])[i], browUp: rob ? 4 : 1, arms: i === 3 ? { l: mixA(REST_L, CROSS_L, k), r: mixA(REST_R, OATH_R, k) } : i === 1 ? { l: mixA(REST_L, A([-0.35, 0.4], [-0.12, 0.62], "palm"), k), r: mixA(REST_R, A([0.35, 0.4], [0.12, 0.62], "palm"), k) } : { l: REST_L, r: mixA(REST_R, { ...OATH_R, size: big }, k) } };
        if (rob && f > 486) fxCard(out, "sweatR", at[0] + 0.12, 1.85 - 0.004 * ((f - 486) % 20), at[2] + 0.1, 0.07, 0.09, sweat); }
      if (i === 1 && f >= pt - 8 && f < pt + 26) fxCard(out, "match", at[0] - 0.12, 1.22, at[2] + 0.1, 0.05, 0.08, flame);
      if (id === 5 && f >= pt && f < 440) { const k = POINT_ORDER.indexOf(i), z = 0.42 * ph(f, pt, pt + 4) * (1 + 0.25 * hop(f, pt + 2, 6)) * (1 - ph(f, 432, 440)); // #214 his number pops over his head as the finger picks him
        if (z > 0.01) fxCard(out, "num" + (k + 1), at[0], seat ? 1.85 : 2.3, at[2] + 0.05, z, z, numTag(k + 1)); }
      if (i === 0 && f >= pt && f < pt + 28) fxCard(out, "dribble", at[0] + 0.05, 1.55 - 0.01 * (f - pt), at[2] + 0.1, 0.05, 0.07, sweat);
    } else if (f < 754) { // unseen (the stage, the wipe): across to the bathroom queue in the back hall
      const w = walk([RING[i], [RING[i][0] * 0.6, 0, -15.6], queueAt(i)], 520 + d * 2, 590 + d * 2, f, 1.3);
      at = w.at; dir = w.moving ? w.dir : toward(at, WAIT);
      op = w.moving ? { ...w.g, expr: "nervous", arms: { l: REST_L, r: REST_R } } : { expr: (["neutral", "nervous", "sly", "smile", "nervous"] as Expr[])[i], arms: { l: REST_L, r: REST_R } };
    } else if (f < 862 || (id >= 71 && id <= 74)) { // #163 one at a time at the crank (shots 71-74, one orbit, dissolving into the next): his near hand ON the
      // knob riding its circle, the other flat on the lid; eager -> ear to the box, listening -> nothing; disappointed
      if (id === 7) { at = queueAt(i); dir = toward(at, WAIT); op = { expr: "nervous", arms: { l: REST_L, r: REST_R } }; } // still waiting in the hall
      else { const k = id - 71; if (rob || k !== i) return;
      const g = f - VISIT[k]; at = CRANK_AT; dir = cheat(cam, CRANK_AT, P.BOX, 0.68); // #180 3/4 to the lens, never a profile
      const listen = ph(g, 4, 9) * (1 - ph(g, 17, 21)), sour = ph(g, 17, 21);
      op = { expr: g < 5 ? (["grin", "smile", "sly", "grin"] as Expr[])[i] : sour > 0.5 ? (["annoyed", "pained", "sly", "nervous"] as Expr[])[i] : "neutral",
        headTilt: 10 * listen, look: 0.6 * listen - 0.3 * sour, browUp: 3 * sour, crouch: 0.03 * listen,
        arms: pinNear(cam, at, knobW(crankAt(f)), "grab") }; } // sweep: the far arm looped across his chest to the lid
    } else if (id === 15 || (id === 19 && !rob)) { return; // R8 is the sheriff's alone; the office has the robber only
    } else if (id === 13) { // R4 through the crack: the robber far back, facing the door, gooning (#193 Nikola's goon face)
      if (!rob) return;
      at = GOON_AT; dir = lensD(cam, GOON_AT); op = goonOp(f);
    } else if (id === 16) { // R9 (memory, from the doorway): Hank reaches (#191: the hand travels to the handle over 10 f), grabs it
      // without a thought, cranks, his palm comes away black
      if (i !== 0) return;
      at = CRANK_M; dir = cheat(cam, CRANK_M, P.KNOB, 0.45);
      const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, hip = (dx: number): V3 => [at[0] + (R.x / rl) * dx, 0.95, at[2] + (R.z / rl) * dx];
      // #209 hands ease back off the knob/lid over 8 f (was a 1-frame snap at 1690)
      const reach = ph(f, 1627, 1646) * (1 - ph(f, 1686, 1694)), held = f >= 1627 && f < 1694, /* verifier r2: already reaching at the cut (no rest -> hip -> knob detour) */ look = ph(f, 1694, 1702), kn = knobW(crankAt(f));
      let arms: Arms = { l: REST_L, r: REST_R };
      if (held) arms = { l: REST_L, r: { ...pinOne(cam, at, lerp3(hip(0.22), kn, reach), "grab"), natural: true, dirty: f > 1660 } }; /* #222 natural: the elbow flipped over his shoulder as the knob went round */ // #222 only the near hand: the far one crossing his body to the lid read as a twitch
      else if (f >= 1690) arms = { l: REST_L, r: { ...mixA(REST_R, A([0.4, 0.05], [0.3, -0.35], "palm"), look), dirty: true } };
      op = { expr: f < 1690 ? (f >= 1650 ? "smile" : "whistle") : f < 1702 ? "shock" : "annoyed", headTilt: f >= 1650 && f < 1690 ? 3 * Math.sin(f * 0.3) : 0, look: held ? -0.4 : 0,
        browUp: f >= 1692 ? 3 : 0, headUp: 0.04 * hop(f, 1693, 6), arms };
    } else if (id === 17) { // R9: the robber edges up to the box, his hand hovers trembling and never touches; he backs off to the
      // room's open left side (#193, clear of the box) and goons there, whole, Nikola's goon face
      if (!rob) return;
      const inW = walk([GOON_M, HOVER_AT], 1714, 1742, f, 1.0, "stroll"), back = walk([HOVER_AT, GOON_M], 1784, 1798, f, 1.0, "stroll");
      at = f < 1784 ? inW.at : back.at;
      dir = f < 1784 && inW.moving ? inW.dir : f >= 1798 ? lensD(cam, at) : cheat(cam, at, P.KNOB, 0.55);
      const hover = ph(f, 1744, 1756) * (1 - ph(f, 1780, 1786)), shake = 0.012 * Math.sin(f * 2.4), kn = knobW(crankAt(f));
      const near: V3 = [kn[0] - 0.05 - 0.07 * (1 - hover) + shake, kn[1] + 0.05 + 0.6 * shake, kn[2] - 0.03]; // 5-12 cm off the knob, never on it
      if (f >= 1798) op = goonOp(f);
      else op = { ...(inW.moving ? inW.g : back.moving ? back.g : {}), expr: f >= 1780 ? "shock" : "nervous", browUp: 4, look: hover > 0.3 ? 0.5 : 0, crouch: back.moving ? 0.15 : 0.04 * hover,
        arms: { r: REST_R, l: f >= 1748 && f < 1782 ? pinOne(cam, at, near, "open") : mixA(REST_L, A([-0.5, 0.2], [-0.75, 0.15], "open"), ph(f, 1740, 1748) * (1 - ph(f, 1782, 1788))) } }; // the near hand
      if (f > 1748 && f < 1798) fxCard(out, "sweatM", at[0] + 0.1, 1.85 - 0.004 * ((f - 1748) % 22), at[2] + 0.12, 0.07, 0.09, sweat);
    } else if (id === 19) { // #225 (the office): walked in by the deputy (~1.1 m/s, not shoved), cuffed hands in front; turns at the
      // back of the cell, steps up to the bars once the door is shut, his clean hands on them
      at = robberOff(f); const W = wristsAt(f), sw = walk(ROB_SHOVE, 1880, 1916, f, 1.4), bw = walk(ROB_BARS, 1924, 1934, f, 0.9), turn = ph(f, 1916, 1922);
      dir = sw.moving ? (Math.abs(sw.dir[0]) > Math.abs(sw.dir[1]) ? sw.dir : [-1, -0.25] as P2) : f < 1924 ? turnDir([0, -1], lensD(cam, at), turn) : lensD(cam, at); // verifier r1: a nervous look back over his shoulder (no back-of-head disc)
      op = { ...(sw.moving ? sw.g : bw.moving ? bw.g : {}), expr: f < 1922 ? "nervous" : f < 1934 ? "pained" : "beg", browUp: 4, headUp: 0.05 * hop(f, CELL_SHUT, 6),
        arms: { l: pinOne(cam, at, W[0], f >= 1934 ? "grab" : "open"), r: pinOne(cam, at, W[1], f >= 1934 ? "grab" : "open") } };
      if (f > 1936) fxCard(out, "sweatC", at[0] + 0.14, 1.86 - 0.004 * ((f - 1936) % 20), at[2] + 0.14, 0.07, 0.09, sweat);
    } else { // the hall: R1 (10) the wall, R4 (12) the bored line, R5 (14), R6 (22), R7 (23), R10 (18)
      const slot = SLOT[i], out2 = (p: V3) => cheat(cam, p, [p[0], 0, -15], 0.5);
      if (f < 1258) { // R1 (#182 #183): Hank at the wall (back to it, palms flat on it by his head); Doc out on "Each cowboy comes out",
        // the Gambler on "By the third one", Shorty unseen; the robber, last, goes in. #182 the deputy's goon pat on Hank, then Doc
        if (rob) { if (f >= ROB_IN[1] + 2) return; // inside, behind the shut door
          const w = walk([QUEUE_R, [-1.3, 0, -19.3], [-1.33, 0, -20.4]], ROB_IN[0], ROB_IN[1], f, 1.2);
          at = w.at; dir = w.moving ? w.dir : toward(at, [-1.3, 0, -19.3]);
          op = { ...(w.moving ? w.g : {}), expr: "nervous", arms: { l: REST_L, r: REST_R } }; }
        else {
          // #196 #197: Hank at his place, goon-patted facing us (856-914), then turns his back to the wall, palms flat on it (914-926);
          // he turns out again unseen (1040-1060) for the bored line. Doc walks out of the door as it opens (848 inside, in the
          // doorway ~864) to just in front of his place, faces us, gets the goon pat (926-968), backs onto the wall and slaps it
          // flat on "wall" (978). #198 the Gambler (third) pushes out into the doorway (990) and is held there ~1 s, edging out;
          // then (unseen) off to the far end. Shorty comes out unseen (1034) and hurries to his place
          const IN_G: V3 = [-3.2, 0, -21.6], IN_S: V3 = [-3.6, 0, -21.2];
          const route: V3[][] = [[slot, slot], [[-1.4, 0, -20.95], [-1.33, 0, -20.35], [-1.28, 0, -19.3], [-0.75, 0, -18.15], DOC_AT],
            [IN_G, [-1.6, 0, -20.5], [-1.33, 0, -20.0], [-1.3, 0, -19.5]], [IN_S, [-1.6, 0, -20.5], [-1.33, 0, -20.0], [-1.28, 0, -19.3], [-0.5, 0, -18.3], [2.0, 0, -18.2], [slot[0], 0, -19.3]]];
          const W1 = i === 1 ? walk(route[1], OUT_AT[1], 922, f, 1.6) : i === 2 ? walk(route[2], 950, 990, f, 1.6) : i === 3 ? walk(route[3], OUT_AT[3], 1112, f, 3.0, "run") : null;
          const W2 = i === 1 ? walk([DOC_AT, [0.8, 0, -19.3]], 964, 974, f, 0.8) : i === 2 ? (f < 1030 ? walk([[-1.3, 0, -19.5], [-0.9, 0, -18.8]], 992, 1030, f, 0.6, "stroll") : walk([[-0.9, 0, -18.8], [-0.5, 0, -18.3], [2.0, 0, -18.2], [slot[0], 0, -19.3]], 1032, 1112, f, 2.2, "run")) : null;
          const second = i === 1 ? f >= 964 : i === 2 ? f >= 992 : false, w = second ? W2 : W1;
          at = i === 0 ? slot : w!.at;
          const pat = i === 0 ? [856, 914] : i === 1 ? [926, 968] : [0, 0], patted = f >= pat[0] && f < pat[1], g = f - pat[0];
          const bored = f >= 1120 && !(w && w.moving), slap = 978, walking = !!(w && w.moving);
          const out0 = out2(i === 0 ? slot : at);
          if (i === 0) dir = turnDir(out0, [0, -1], ph(f, 914, 926) * (1 - ph(f, 1040, 1060))); // to the wall and (unseen) back out
          else if (i === 1) dir = !second && walking ? turnDir(w!.dir, lensD(cam, at), ph(f, 908, 922)) : out0; // backs onto the wall facing us
          else dir = walking && !(i === 2 && f < 1030 && f >= 992) ? w!.dir : out0;
          const wallUp = i === 0 ? 1 : i === 1 ? ph(f, 970, 977) : f >= 1112 ? 1 : 0, handsUp = i === 1 ? ph(f, 924, 930) : 0;
          if (bored) op = { expr: (["dazed", "dazed", "sly", "nervous"] as Expr[])[i], tilt: [-4, 3, -2, 5][i], headTilt: [-6, 8, -4, 6][i], talk: i === 1 && f > 1176 && f < 1194 ? 0.9 : 0, headUp: hop(f, 1150 + d * 6, 14) * 0.03, arms: { l: CROSS_L, r: CROSS_R } };
          else if (i === 2 && f >= 990 && f < 1032) { // in the doorway, held: hitches his belt, a sly look round, edges out
            const hitch = hop(f, 1002, 12);
            op = { ...(walking ? w!.g : {}), expr: "sly", look: 0.5 * Math.sin((f - 990) * 0.12), headUp: 0.04 * hitch, crouch: -0.03 * hitch,
              arms: { l: A([-0.5, 0.38], [-0.32, 0.66 - 0.1 * hitch], "fist"), r: A([0.5, 0.38], [0.32, 0.66 - 0.1 * hitch], "fist") } };
          } else op = { ...(walking ? w!.g : {}), expr: patted ? (g < 8 ? "shock" : "goon") : f >= pat[1] && f < pat[1] + 30 ? "dazed" : i === 1 && f >= slap && f < slap + 10 ? "pained" : walking ? "neutral" : "annoyed",
            browUp: patted && g < 8 ? 5 : 0, tilt: patted ? 4 * Math.sin(f * 1.25) : 0, headUp: (i === 1 ? 0.05 * hop(f, slap, 6) : 0) + (patted ? 0.05 * hop(f, pat[0], 6) + 0.015 * Math.sin(f * 2.5) : 0),
            crouch: patted ? 0.02 * Math.sin(f * 2.5) : i === 1 ? -0.04 * hop(f, slap, 5) : 0,
            arms: { l: mixA(mixA(REST_L, HUPV_L, handsUp), WALL_L, wallUp), r: mixA(mixA(REST_R, HUPV_R, handsUp), WALL_R, wallUp) } };
          if (i === 1 && f >= slap && f < slap + 10) { const u = lin(f, slap, slap + 10); fxCard(out, "slapD" + Math.round(u * 10), 0.8, 2.05, -19.62, 0.32 * (0.6 + 0.4 * u), 0.26, dustL(u)); } }
      } else if (f < 1318) { // R5 (#186): the bored four jump at the shot; the robber bursts out of the door (BURST) and dashes to the middle
        const rw = rob ? walk([[-1.33, 0, -20.1], [-1.25, 0, -19.3], [-0.7, 0, -18.62], [2.0, 0, -18.62], slot], BURST, 1312, f, 4.2, "run") : null;
        at = rob ? (f < BURST ? [-1.33, 0, -20.3] : rw!.at) : slot; const startle = hop(f, SHOT_F + (d >> 1), 8);
        if (rw && rw.moving) { op = { ...rw.g, expr: "shock", tilt: -8, arms: { l: REST_L, r: REST_R } }; dir = rw.dir; }
        else { dir = out2(at); op = { expr: f > SHOT_F ? (rob ? "nervous" : "shock") : "dazed", crouch: -0.3 * startle, headUp: startle * 0.05, arms: f < SHOT_F + 2 && !rob ? { l: CROSS_L, r: CROSS_R } : { l: REST_L, r: REST_R } }; }
      } else if (f < OFF_CUT || id === 18) { // (#224: still drawn in the hall layer through the dissolve) R6-R7 (22, 23): hands up staggered (four black, the clean pair last and centred), the four back off from
        // him; R10 (18): the cuffs on his clean hands (the deputy), his hat pops; the four whoop with their black palms
        const upAt = rob ? 1383 : 1324 + i * 5, up = ph(f, upAt, upAt + 7), ov = up * 1.08 - 0.08 * ph(f, upAt + 6, upAt + 12), dirty = !rob;
        if (rob) { const hw = walk(ROB_HALL, 1876, 1906, f, 1.0); at = f >= 1876 ? hw.at : slot; dir = hw.moving ? hw.dir : out2(at); // #224 the deputy walks him out
          const W = f >= 1840 ? wristsAt(f) : null;
          op = { ...(hw.moving ? hw.g : {}), expr: f > CUFF_R ? "pained" : f > 1420 ? "nervous" : f > 1383 ? "shock" : "nervous", browUp: 4, headUp: 0.04 * hop(f, 1383, 6), tilt: f >= 1484 && f < 1546 ? 1.5 * Math.sin(f * 1.7) : 0,
            look: f >= 1446 && f < 1470 ? 0.6 * Math.sin((f - 1446) * 0.26) : 0, 
            arms: W ? { l: pinOne(cam, at, W[0], "open"), r: pinOne(cam, at, W[1], "open") } : { l: mixA(REST_L, HUPR_L, ov), r: mixA(REST_R, HUPR_R, ov) } };
          if (f >= 1386 && f < 1440 && ((f + 3) % 6) < 3) for (const sd of [-1, 1]) fxCard(out, "spark" + sd, at[0] + 0.3 * sd, 2.02 + 0.04 * Math.sin(f), at[2] + 0.2, 0.11, 0.11, spark);
          if (f > 1420 && f < 1840) fxCard(out, "sweatR2", at[0] + 0.12, 1.85 - 0.004 * ((f - 1420) % 20), at[2] + 0.1, 0.07, 0.09, sweat); }
        else { const sL = Math.hypot(AWAY[i][0] - slot[0], AWAY[i][2] - slot[2]), s0 = 1438 + d * 2, sh = walk([slot, AWAY[i]], s0, Math.min(1476, s0 + Math.max(18, Math.round((sL / 1.5) * FPS))), f, 1.5, "march"); at = sh.at; // #207 clear of the aim lens by 1484
          dir = sh.moving ? turnDir(lensD(cam, at), sh.dir, 0.4) : out2(at); const whoop = hop(f, 1880 + d * 3, 14);
          op = { ...(sh.moving ? sh.g : {}), expr: f >= 1876 ? (["laugh", "grin", "smile", "laugh"] as Expr[])[i] : f > 1440 ? "pained" : f > 1324 ? "shock" : "dazed", crouch: -0.3 * whoop,
            arms: { l: { ...mixA(REST_L, HUPV_L, ov), dirty }, r: { ...mixA(REST_R, HUPV_R, ov), dirty } } };
          // #205 "highlight their hands": a pale-gold burst behind each black palm as it pops up (a star that shrinks 1 -> .3 over
          // 10 f, the ref impact burst), then the soot rising off it
          if (f >= upAt + 3 && f < upAt + 13) { const u = lin(f, upAt + 3, upAt + 13), z = 0.42 * (1 - 0.7 * u); for (const sd of [-1, 1]) fxCard(out, "pop" + i + sd, at[0] + 0.21 * sd, 2.24, at[2] + 0.1, z, z, popStar, f * 0.05); }
          if (f >= upAt + 4 && f < upAt + 52) for (const sd of [-1, 1]) { const u = lin(f, upAt + 4, upAt + 52); fxCard(out, "soot" + i + sd + "_" + Math.round(u * 12), at[0] + 0.22 * sd, 2.15 + 0.006 * (f - upAt), at[2] + 0.12, 0.34, 0.32, soot(Math.round(u * 12) / 12)); } }
      } else return;
    }
    if (!show) return;
    if (seat) op = { ...CHAIR, ...op }; // the Gambler sits at the card table
    const n0 = out.places.length;
    put(out, cam, t, o, key, n, at[0], 0, at[2], op, dir);
    if (id === 5) outlineCards(out, n0, pickK(i, f));
  });
};

/** the deputy: at the bar's back end (A), patting Hank down (C), cuffing the robber (E) */
const deputy = (out: Stage, cam: CamInfo, t: number, f: number, id: number) => {
  if ((id >= 15 && id <= 17) || id === 20) return;
  let at: V3 = [-1.75, 0, -9.7], dir: P2 = cheat(cam, at, BARREL_T, 0.5), op: Opt = f >= B.LAUGH - 2 && f < 250 ? ourLaugh(f, B.LAUGH + 6, 7) : { expr: "stern", arms: { l: REST_L, r: REST_R } };
  const PAT: V3 = [SLOT[0][0] + 0.2, 0, SLOT[0][2] + 0.75], DWAIT: V3 = [3.2, 0, -17.4];
  if (f >= 600 && f < 862) { const w1 = walk([at, [0.2, 0, -15.6], DWAIT], 600, 680, f, 1.3), w2 = walk([DWAIT, PAT], 842, 860, f, 1.2), w = f < 842 ? w1 : w2;
    at = w.at; dir = w.moving ? w.dir : f < 842 ? [-0.6, -0.6] : [0.8, -0.55]; op = { ...(w.moving ? w.g : {}), expr: "neutral", arms: { l: REST_L, r: REST_R } }; }
  else if (f >= 862 && f < 1840) { // #182: the deputy's goon pat: beside the man (Hank: on his left; Doc: on his right), his near
    // hand goes to the man's fly and pumps there (the goon smear) while the man goes goon-faced; then (#185) off to the hall's far
    // right end, never on the sheriff; R5 he jumps at the shot
    if (id === 13 || (id >= 15 && id <= 17)) return;
    if (f < 1010) {
      // #196 #197: Hank's pat runs on as the lens arrives (856-914), then he steps over in front of Hank (914-926) to Doc and pats him
      const w = walk([PAT_H, [1.7, 0, -18.4], PAT_D], 914, 926, f, 1.2, "stroll"), m = f < 920 ? 0 : 1, g0 = m ? 926 : 848, g1 = m ? 968 : 914, man: V3 = m ? DOC_AT : SLOT[0];
      at = w.at; dir = w.moving ? w.dir : cheat(cam, at, man, 0.4);
      const reach = ph(f, g0, g0 + 8) * (1 - ph(f, g1 - 6, g1));
      if (!w.moving && reach > 0.01) { const fly: V3 = [man[0], 0.86 + 0.025 * Math.sin(f * 2.5), man[2] + 0.24], own: V3 = [at[0] - 0.2, 1.0, at[2] + 0.04];
        op = { expr: reach > 0.6 ? "sly" : "stern", headTilt: 5 * Math.sin(f * 1.25) * reach, look: -0.4 * reach, crouch: 0.05 * reach,
          arms: { l: { ...pinOne(cam, at, lerp3(own, fly, reach), "fist"), smear: 0.9 * reach, pump: (f / 4) % 1 }, r: REST_R } }; }
      else op = { ...(w.moving ? w.g : {}), expr: "stern", arms: { l: REST_L, r: REST_R } };
    } else if (f < 1546) { // unseen in the saloon: over to the far right end; bored there; jumps at the shot
      const w = walk([PAT_D, DEPUTY_AT], 1010, 1050, f, 1.2); at = w.at;
      dir = w.moving ? w.dir : cheat(cam, at, [2.4, 0, -19.4], 0.5);
      op = { ...(w.moving ? w.g : {}), expr: f > SHOT_F ? "stern" : "dazed", crouch: -0.25 * hop(f, SHOT_F + 1, 8), headUp: 0.06 * hop(f, SHOT_F + 1, 6),
        arms: w.moving ? { l: REST_L, r: REST_R } : f > SHOT_F ? { l: A([-0.5, 0.35], [-0.32, 0.72], "fist"), r: A([0.5, 0.35], [0.32, 0.72], "fist") } : { l: CROSS_L, r: CROSS_R } };
    } else { at = [1.85, 0, -18.6]; op = { expr: "stern", arms: { l: REST_L, r: REST_R } }; } }
  if (f >= 1840 && id === 18) { // R10 (#194): from the robber's left he snaps the 3D cuffs on (CUFF_L, CUFF_R), then holds his arm
    const w0 = walk([[1.85, 0, -18.6], [1.85, 0, -19.0]], 1844, 1856, f, 1.0), w1 = walk(ROB_HALL.map((q) => [q[0] - 0.55, 0, q[2] + 0.42] as V3), 1876, 1906, f, 1.0), w = f < 1876 ? w0 : w1; // #224 walks him out, beside him
    at = w.at; dir = w.moving ? w.dir : cheat(cam, at, SLOT[4], 0.4);
    const own: V3 = [at[0] + 0.2, 1.0, at[2] + 0.05], hand = cuffHand(f), k = ph(f, 1856, 1866);
    op = { ...(w.moving ? w.g : {}), expr: f > CUFF_R ? "smile" : "stern", headUp: 0.03 * hop(f, CUFF_R, 6), arms: { l: REST_L, r: pinOne(cam, at, lerp3(own, hand, k), "fist") } }; }
  if (id === 19) { // R10 (#194, the office): right behind him, the shove (1880-1890); to the door's free edge, slams it (1898-1906),
    // turns the key (KEY_TURN); steps aside (1918-1930)
    
    // #211 eased + slower: the push (1900-1914), to the door's free edge (1902-1916), the slam (1916-1926), the key, aside
    // #225: walks in beside him holding his arm (1880-1906), to the door's free edge (1906-1914), the slam (1914-1924), the key, aside
    // he steps along with the leaf as he swings it shut (his hand stays within reach of its free edge), then aside to the left
    const walkIn = walk([[30.05, 0, -41.05], [28.95, 0, -41.05]], 1880, 1906, f, 1.4), toDoor = walk([[28.95, 0, -41.05], [28.3, 0, -40.45]], 1906, 1914, f, 1.0), toKey = walk([[28.3, 0, -40.45], [28.75, 0, -40.5], [29.2, 0, -40.85]], 1914, 1924, f, 0.8), aside = walk([[29.2, 0, -40.85], [29.75, 0, -40.35]], 1938, 1952, f, 0.8); // outside the leaf's arc, right of the door (clear of the robber at the bars)
    // #234: the deputy comes in sideways behind him (from the right), then to the door's free edge
    const cur = f < 1906 ? walkIn : f < 1914 ? toDoor : f < 1938 ? toKey : aside; at = cur.at;
    dir = cur.moving ? cur.dir : f < 1938 ? cheat(cam, at, [28.6, 0, -41.6], 0.4) : cheat(cam, at, CELL_BARS, 0.5);
    const hold = f < 1903, slam = f >= 1914 && f < 1926, key = f >= KEY_TURN[0] && f < KEY_TURN[1] + 2;
    const free = cellFree(f), lock: V3 = [OFFICE.doorX[1] - 0.06, 1.05, OFFICE.barZ + 0.05];
    op = { ...(cur.moving ? cur.g : {}), expr: f > 1934 ? "smile" : "stern", headUp: 0.04 * hop(f, CELL_SHUT, 6),
      arms: hold ? { l: mixA(REST_L, REACH_L, 0.6), r: REST_R } : slam ? pinNear(cam, at, free, "fist") : key ? pinNear(cam, at, [lock[0], lock[1] + 0.01 * Math.sin(f), lock[2]], "fist")
        : { l: REST_L, r: REST_R } }; }
  void DEPUTY_AT;
  put(out, cam, t, DEPUTY, "deputy", 7, at[0], 0, at[2], op, dir);
};

/** the saloon crowd (#134-#136 "too empty", "why only five guys"): the bartender, two more at Shorty's poker table, two drinking at
 *  their table, the drunk on the gallery, the pianist; everyone erupts on "cracking up", each his own way and his own frame */
const crowd = (out: Stage, cam: CamInfo, t: number, f: number, id: number) => {
  if ((id >= 15 && id <= 17) || id === 20 || id === 19 || id === 23) return;
  const look = (p: V3, q: V3, k = 0.35) => cheat(cam, p, q, k), roar = (a: number) => f > a - 10 && f < a + 110, arch: V3 = [-0.2, 0, -16];
  const bart: V3 = [-3.05, 0, -8.2];
  put(out, cam, t, BARTENDER, "bartender", 10, bart[0], 0, bart[2], roar(B.LAUGH + 5) ? ourLaugh(f, B.LAUGH + 5, 10, { r: A([0.4, 0.3], [0.12, 0.4], "rag") }) : { expr: "neutral", arms: { l: A([-0.4, 0.3], [-0.2, 0.42], "glass"), r: A([0.4, 0.3], [0.12 + 0.05 * Math.sin(f / 6), 0.4], "rag") } }, look(bart, arch));
  // the drunk on the gallery rail, bottle in hand; "Sheriff! You got ripped off! That box is junk!" (1043-1109), behind the rail
  // (from the lens it crosses at his belt), facing the archway + us; he yells, points at the hall with his left, waves the bottle
  // with his right. #199: on "That" (BONK) he brings the bottle down on his own crown (up 1077-1085, down 1085-1089): it bursts
  // (3D shards, fx3d), his eyes spin a beat, then he goons on the spot, the fist pumping just above the rail, still yelling
  const yell = f >= B.YELL[0] - 4 && f < B.YELL[1] + 8, goon = false as boolean, held = f < BONK, lift = ph(f, 1074, 1083), down = ph(f, 1086, BONK); // #215 no goon; the bottle held up 3 f before the smash
  const sway = 5 * Math.sin(f / 6) + (yell ? 5 * Math.sin(f / 3) : 0) + (f >= BONK ? 6 * Math.sin((f - BONK) / 4) * ph(f, BONK, BONK + 5) : 0), point = ph(f, 1046, 1052) * (1 - ph(f, 1072, 1078)), c = (f / 4) % 1;
  // #229: he smashes the bottle on the gallery's handrail in front of him (RAIL_HIT), not on his own head; keeps yelling, the open
  // hand flung up after
  const WAVE = A([0.5, -0.1], [0.85, -0.5 + 0.08 * Math.sin(f / 4)], "bottle"), RAISE = A([0.5, -0.4], [0.4, -1.25], "bottle"), SMASH = A([0.55, 0.05], [0.9, 0.42], "bottle");
  const after = mixA(A([0.55, 0.0], [0.9, 0.22], "open"), A([0.45, -0.3], [0.3, -0.8], "open"), ph(f, BONK + 2, BONK + 10));
  put(out, cam, t, DRUNK, "drunk", 8, DRUNK_AT[0], DRUNK_AT[1], DRUNK_AT[2], { expr: roar(B.LAUGH + 2) ? "laugh" : goon && f < 1150 ? "goon" : yell ? "yell" : "dazed",
    tilt: sway, pitch: goon ? -0.2 : -0.15, headUp: 0.05 * (hop(f, 1044, 6) + hop(f, 1067, 6)) + 0.04 * hop(f, BONK, 7) + (goon ? 0.012 * Math.sin(c * 2 * Math.PI) : 0), headTilt: goon ? -8 : 0, crouch: (goon ? 0.04 + 0.02 * Math.sin(c * 2 * Math.PI) : 0) + 0.05 * hop(f, BONK - 2, 6),
    speech: say(f, B.YELL[0], B.YELL[1]),
    arms: goon ? { l: A([-0.55, 0.42], [-0.36, 0.8], "fist"), r: { ...A([0.3, 0.3], [-0.05, 0.5], "fist"), front: true, smear: 1, pump: c } }
      : { l: mixA(A([-0.45, 0.3], [-0.3, 0.55], "palm"), A([-0.5, -0.05], [-0.95, -0.15], "point"), point), r: held ? mixA(mixA(WAVE, RAISE, lift), SMASH, down) : after } },
    cheat(cam, DRUNK_AT, [-0.2, 0, -16], 0.45));
  if (f >= BONK && f < BONK + 7) { const u = lin(f, BONK, BONK + 7), z = 0.55 * (1 - 0.6 * u); fxCard(out, "bonk", RAIL_HIT[0] - 0.05, RAIL_HIT[1], RAIL_HIT[2], z, z, popStar, 0.3); }
  if (f >= BONK && f < BONK + 12) { const u = lin(f, BONK, BONK + 12); fxCard(out, "bonkSpray" + Math.round(u * 12), RAIL_HIT[0] - 0.08, RAIL_HIT[1] + 0.05, RAIL_HIT[2], 0.6, 0.5, spray(Math.round(u * 12) / 12)); } // whisky off the rail
  // the poker table: two players with Shorty (his chair is POKER_CHAIRS[1]); one pounds the felt laughing
  const pA = chairAt(POKER_T, POKER_CHAIRS[0]), pB = chairAt(POKER_T, POKER_CHAIRS[1]), pound = hop(f, B.LAUGH + 7, 6) + hop(f, B.LAUGH + 15, 6);
  put(out, cam, t, POKER_A, "pokerA", 13, pA[0], 0, pA[2], { ...CHAIR, ...(roar(B.LAUGH + 3) ? ourLaugh(f, B.LAUGH + 3, 13, { r: A([0.45, 0.1 + 0.25 * pound], [0.55, 0.35 + 0.25 * pound], "fist") }) : { expr: "sly", arms: CARDS }) }, look(pA, POKER_T));
  put(out, cam, t, POKER_B, "pokerB", 14, pB[0], 0, pB[2], { ...CHAIR, ...(roar(B.LAUGH + 9) ? ourLaugh(f, B.LAUGH + 9, 14) : { expr: "annoyed", arms: { l: REST_L, r: A([0.4, 0.3], [0.2, 0.42], "palm") } }) }, look(pB, POKER_T));
  // the drinking table: two with their glasses, sipping on their own beats; one sprays his beer on the laugh
  const dA = chairAt(DRINK_T, DRINK_CHAIRS[0]), dB = chairAt(DRINK_T, DRINK_CHAIRS[1]);
  const sipA = ph(f % 150, 60, 68) * (1 - ph(f % 150, 80, 88)), sipB = ph((f + 70) % 170, 60, 68) * (1 - ph((f + 70) % 170, 82, 90));
  put(out, cam, t, PATRON_A, "patronA", 11, dA[0], 0, dA[2], { ...CHAIR, ...((roar(B.LAUGH) ? ourLaugh(f, B.LAUGH, 11, { r: GLASS_REST }) : { expr: "smile", pitch: -0.4 * sipA, arms: { l: REST_L, r: mixA(GLASS_REST, GLASS_SIP, sipA) } })) }, look(dA, DRINK_T));
  if (f >= B.LAUGH && f < B.LAUGH + 14) fxCard(out, "beer", dA[0] + 0.2, 1.3, dA[2] + 0.2, 0.5, 0.4, spray(lin(f, B.LAUGH, B.LAUGH + 14)));
  put(out, cam, t, OLDTIMER, "oldtimer", 12, dB[0], 0, dB[2], { ...CHAIR, ...((roar(B.LAUGH + 11) ? ourLaugh(f, B.LAUGH + 11, 12, { l: A([-0.45, 0.42], [-0.2, 0.6], "glass") }) : { expr: "smile_closed", pitch: -0.4 * sipB, arms: { l: mixA(A([-0.45, 0.42], [-0.2, 0.6], "glass"), mir(GLASS_SIP), sipB), r: REST_R } })) }, look(dB, DRINK_T));
  const pn: V3 = [-3.05, 0, 3.7], stop = roar(B.LAUGH + 1);
  put(out, cam, t, PIANIST, "pianist", 15, pn[0], 0, pn[2], { ...CHAIR, expr: stop ? "laugh" : "smile_closed", tilt: 3 * Math.sin(f / 8) + (stop ? 8 : 0),
    arms: stop ? { l: A([-0.5, 0.0], [-0.7, -0.35], "palm"), r: A([0.5, 0.0], [0.7, -0.35], "palm") } : { l: A([-0.4, 0.3], [-0.3 + 0.04 * Math.sin(f / 3), 0.38], "palm"), r: A([0.4, 0.3], [0.3 + 0.04 * Math.cos(f / 3), 0.38], "palm") } }, [1, 0]);
  void REACH_L; void REACH_R; void pinBoth; void OATH_L; void AIM_R; void POINT_L; void KNOCK_R; void POLISH_R; void jingle; void HUP_L; void HUP_R; void EYE_W;
};
