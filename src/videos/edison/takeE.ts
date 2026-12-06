// Edison vs Tesla, take E r2 (storyboard v2 card E + the user's r1 notes, 2026-11-13: "it's a boring section so it needs
// variations, come up with something more", "backward doesn't look good, go forward", "the prison is now at a separate
// place to keep the momentum", "he is sitting at a weird clipped angle ... in both the sitting positions"). f682-822.
// VO (public/edison/words.json): "In@682 the corner@688, the death-row guy@703-720 who was meant to get the chair@743
// today@747-755 is gooning@762 too@770. Since@782 it's his last day@794-802 anyway@809-819,"
// The take (variations marked MINE are for the user's verdict):
//  (1) 682-705 the night aerial dives on FORWARD; 7 f dissolve @685 into day over the death house (deathrow.ts, MINE: a
//      separate cell block in its own walled yard), the dive keeps going (streaks, late speed peak), over the yard wall and
//      through the barred back window of the corner cell @705 (the chamber light dissolves in at the pane), hard brake.
//  (2) 708-714 landed INSIDE his cell, looking out through the open cell door: he sits on a stool in the corridor, nervous
//      (knee bounce, drumming fingers, sweat, eyes flicking to the door that leads to the chair), framed by the bars.
//  (3) 708-746 he gets up and walks INTO the cell toward the lens (front-on, no back view); the lens steps back into the
//      cell's far corner to let him in. MINE: the calendar over his bunk (August 1890, the days crossed off, today circled)
//      comes into frame behind him on "chair today"; his last-meal tray lies by the door.
//  (4) 746-762 he turns and sits on the bunk's front edge (card pulled in front of the bunk, no clipping); on "gooning"@762
//      the goon starts and the lens drops to a ground lens (MINE: the low beat).
//  (5) 784-822 the coffin thought bubble pops on "Since"@784 and the lens rises + pushes in toward it and his head,
//      landing on both by "last day"@794 (r3, user), then creeps through "anyway".
// r3 timing: night -> day dissolve @680, window @700, landed on "death-row"@703, up 704-710, walk 711-742, sits by 758.
import { smooth, clamp01 } from "../../engine/math";
import type { V3 } from "../../engine/math";
import { put, gait, turnTo, Stage, CamInfo, FxPlace, Opt } from "../../engine/act";
import { A, mir, mixA, REST_L, REST_R } from "../../engine/arms";
import { Pen, convict, guard1890, ArmPose, FrontOpts } from "../../engine/toon";
import { dh, DWIN, DSEAT, DSTOOL } from "./deathrow";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
const WIN: V3 = dh(DWIN.x, 1.97, -3.55); // the window's middle, between the cross bars (1.68 / 2.26)
const HIM0: V3 = dh(DSTOOL[0], 1.02, DSTOOL[1]); // his chest on the stool
const SEAT_LOOK = (y: number): V3 => dh(DSEAT[0], y, DSEAT[1]);
/** the bubble shot: lens ~2.4 m off his head, a little above it, wide enough for the whole bubble + his head and chest;
 *  the look between his head and the bubble */
// r4 (user: "why is the camera pushing on the right if the bubble is on the left"): from his front the bubble sits screen-left
// (-z) of his head, so the push goes forward AND to that side, up toward it
const BUB_LENS: V3 = dh(1.02, 1.5, -2.33), BUB_LENS2: V3 = dh(1.12, 1.5, -2.27), BUB_LOOK: V3 = dh(2.84, 1.56, -1.2);

// ---------------- the camera (shots 6 + 7, one path) ----------------
export const E_KEYS = [
  // r3 timing (user: "check the timings properly"): land on him by "death-row"@703, the night -> day dissolve @680 (after
  // "country" ends @679), through the window @700
  K(674, dh(1.8, 42, -71), dh(1.8, 1.9, -3.7), 56),     // high over the yard, the death house's back wall + its windows small ahead
  K(682, dh(1.8, 37, -61), dh(1.8, 1.9, -3.7), 56),     //   the dive, slow at first; "corner"@688 = the corner cell's window ahead
  K(687, dh(1.8, 30.5, -51), dh(1.8, 1.9, -3.7), 55),
  K(692, dh(1.8, 18.5, -35), dh(1.8, 1.9, -3.7), 52),   //   speeding up (streaks)
  K(696, dh(1.8, 7.0, -17.5), dh(1.8, 1.9, -3.7), 48),  //   over the yard (its south wall, 6.3 m at z -25.2, passed high and small @~693)
  K(698, dh(1.8, 2.6, -9), dh(1.82, 1.6, 0.45), 45),    //   level with the window, on its axis, the look through it to him
  K(700, WIN, dh(1.86, 1.2, 0.45), 43),                  //   through the window @700, the chamber light dissolving in
  K(703, dh(1.78, 1.38, -2.85), HIM0, 46),               // hard brake inside the cell, landing on him on "death-row"@703
  K(706, dh(1.77, 1.28, -2.95), HIM0, 46),               // him on the stool through the open door, side-on, the corridor behind
  K(711, dh(1.74, 1.26, -2.92), dh(2.1, 1.2, 0.4), 46),  //   he gets up (704-710), stepping off the stool's front
  K(726, dh(0.95, 1.36, -2.85), dh(2.15, 1.1, -0.35), 46), // stepping back into the cell's far corner as he walks in toward the lens
  K(742, dh(0.55, 1.22, -3.0), dh(2.4, 1.05, -0.92), 48), //   on him at the bunk, the calendar behind him on "chair"@743 "today"@747
  // r4 (user: "when he sits just turn the camera towards him so it becomes front facing view"): as he sits the lens swings
  // round onto his front (he faces across the cell, -x), 2.45 m out, 30 deg off dead-on (Tesla's approved seated 3/4: dead-on,
  // the thighs vanish and he reads as standing in front of the bunk), at seat height
  K(758, dh(0.68, 1.12, -2.37), SEAT_LOOK(0.98), 48),
  K(770, dh(0.7, 0.62, -2.35), SEAT_LOOK(1.02), 50),    // "gooning"@762: down to a low front lens, looking up at him
  K(781, dh(0.72, 0.64, -2.34), SEAT_LOOK(1.04), 50),
  // r3 (user: "the camera should show the thought bubble appearing while moving towards the bubble, in a good framing"):
  // the bubble pops on "Since"@784 and the lens rises + pushes in toward it and his head, landing on both by "last day"@794
  K(795, BUB_LENS, BUB_LOOK, 52),
  K(822, BUB_LENS2, BUB_LOOK, 51),                      //   slow creep in through "anyway"
];

// ---------------- the convict ----------------
const STAND_UP = 704, W0 = 711, W1 = 742, SAT = 758, GOON = 762, BUB = 784;
/** stool -> through his cell door -> in front of the bunk (he turns there and sits back onto it); local */
/** r3 (user: legs through the stool): he rises onto a spot in front of the stool (STAND_AT), then walks from there */
const STAND_AT: [number, number] = [DSTOOL[0] + 0.36, DSTOOL[1] - 0.06];
const PATH: [number, number][] = [STAND_AT, [1.98, -0.18], [2.45, -0.88]];
const P0 = PATH.map(([x, z]) => { const w = dh(x, 0, z); return [w[0], w[2]] as [number, number]; });
const segs = P0.slice(1).map((p, i) => Math.hypot(p[0] - P0[i][0], p[1] - P0[i][1]));
const LEN = segs.reduce((a, b) => a + b, 0); // ~1.4 m in 34 f: ~1.25 m/s
const walked = (g: number) => LEN * ss(g, W0, W1);
const along = (d: number): [number, number] => {
  let i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
  const a = P0[i], b = P0[i + 1], u = clamp01(d / segs[i]);
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
};
/** heading along the walk: the chord over +-0.25 m, so the turn at the door is spread over a few frames */
const walkDir = (d: number): [number, number] => {
  const a = along(Math.max(0, d - 0.25)), b = along(Math.min(LEN, d + 0.25)), n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / n, (b[1] - a[1]) / n];
};
const SEAT_W = (() => { const w = dh(DSEAT[0], 0, DSEAT[1]); return [w[0], w[2]] as [number, number]; })();
/** on the stool: the card over its centre (r2 read right; an offset toward his facing floated him off it) */
const STOOL_W = (() => { const w = dh(DSTOOL[0], 0, DSTOOL[1]); return [w[0], w[2]] as [number, number]; })();
/** seated poses read only from the side (CORE §5: seated = profile; front-on the thighs vanish and he reads as standing ON
 *  the seat, r1's "weird clipped angle"): on the stool he faces the corridor's end door (the way to the chair), profile to
 *  the lens in his cell; on the bunk he faces the cell door, ~75 deg off the corner lens */
const FACE_DOOR: [number, number] = [0.94, -0.34], FACE_OUT: [number, number] = [-1, 0]; // r4: on the bunk he faces across the cell, at the lens
/** cards drawn this far toward the lens: in front of the stool top / the bunk's front edge (user: "weird clipped angle") */
const PULL = 0.2, PULL_BUNK = 0.4; // r4: Tesla's SEAT_PULL: the card in front of the bunk edge from the front 3/4
/** hands on the knees (seated), the left fingers drumming on a 4 f beat while he waits */
const KNEE_L = A([-0.3, 0.55], [-0.2, 0.93], "palm"), KNEE_R = mir(KNEE_L);
/** on the bunk: palms down on its edge beside the hips (r2's knee hands hung down into the bunk) */
const EDGE_L = A([-0.38, 0.55], [-0.36, 0.86], "palm"), EDGE_R = mir(EDGE_L);
/** the gooning arm: the approved seated LAP (Tesla's), the free hand on his knee */
const LAP: ArmPose = { e: [-0.16, 0.86], h: [0.2, 0.92], front: true, hold: "fist" };

export const convictE = (out: Stage, cam: CamInfo, f: number, t: number, extra: Opt = {}) => {
  const o = convict(0), d = walked(f);
  let [x, z] = f < W0 ? STOOL_W : along(d), dir: [number, number] = FACE_DOOR;
  let mode: FrontOpts["mode"] = "sit", seat = 0.98, chair = 1, phase = 0, stride = 1, crouch: number | undefined, lift = 0, look: number | undefined, pull = PULL;
  let arms: FrontOpts["arms"] = { l: KNEE_L, r: KNEE_R };
  if (f < STAND_UP) {
    // nervous idle: the knee bounce (~4 Hz, on ones), drumming fingers, the eyes flicking from the end door to the lens
    lift = 0.011 * Math.abs(Math.sin((Math.PI * f) / 7.5));
    const drum = Math.floor(f / 2) % 4 === 0 ? -0.025 : 0;
    arms = { l: { ...KNEE_L, h: [KNEE_L.h[0], KNEE_L.h[1] + drum] }, r: KNEE_R };
    look = (f >= 694 && f < 700) || f >= 704 ? 0 : undefined; // a glance away from the door, at us
  } else if (f < W0) {
    // the stand-up: a dip, a push off the knees, up to standing (the pull eases out as he leaves the stool)
    const up = ss(f, STAND_UP + 1, W0), st = along(0);
    seat = 0.98 + 0.42 * up; chair = 1 - up; pull = PULL * (1 - up);
    x = STOOL_W[0] + (st[0] - STOOL_W[0]) * up; z = STOOL_W[1] + (st[1] - STOOL_W[1]) * up; // up AND forward off the seat
    crouch = f < STAND_UP + 3 ? 0.12 * ss(f, STAND_UP, STAND_UP + 3) : 0.12 * (1 - ss(f, STAND_UP + 3, W0));
    dir = turnTo(FACE_DOOR, walkDir(0.01), ss(f, STAND_UP + 2, W0 + 2));
  } else if (f < W1 + 1) {
    const g = gait(walked, W0 - 1, f, "stroll", 1.25);
    mode = g.mode; phase = g.phase; stride = g.stride; pull = 0;
    dir = f < W0 + 2 ? turnTo(FACE_DOOR, walkDir(0.01), ss(f, STAND_UP + 2, W0 + 2)) : walkDir(d);
    const k = ss(f, W0, W0 + 5); // knees -> hanging, then the walk swing takes the arms
    arms = k < 1 ? { l: mixA(KNEE_L, REST_L, k), r: mixA(KNEE_R, REST_R, k) } : undefined;
  } else {
    // in front of the bunk: turns to the room (toward the lens) and sits back onto its front edge, like take A
    mode = "stand";
    dir = turnTo(walkDir(LEN), FACE_OUT, ss(f, W1, W1 + 8));
    const down = ss(f, W1 + 6, SAT);
    // r4: the approved `chair` sit (Tesla's), seen front 3/4 so the thighs read
    if (down > 0) { mode = "sit"; seat = 1.4 - 0.42 * down; chair = down; }
    x += (SEAT_W[0] - x) * down; z += (SEAT_W[1] - z) * down; pull = PULL_BUNK * down;
    crouch = down > 0 && down < 1 ? 0.1 * Math.sin(down * Math.PI) : undefined;
    const kn = ss(f, W1 + 5, SAT - 1);
    arms = { l: mixA(REST_L, EDGE_L, kn), r: mixA(REST_R, EDGE_R, kn) };
    if (f >= SAT) { // the goon (take B's clock + smear), starting on "gooning"@762
      const g = Math.max(0, f - GOON), go = ss(f, SAT, GOON);
      arms = { l: mixA(EDGE_L, { ...LAP, smear: f >= GOON ? 0.3 + 0.3 * ss(f, GOON, GOON + 12) : 0, pump: (g * 0.21) % 1 }, go), r: EDGE_R };
    }
  }
  const goon = f >= GOON, wob = goon ? ss(f, GOON, GOON + 8) : 0;
  put(out, cam, t, o, "convict", 6, x, 0, z, {
    expr: goon ? "goon" : "nervous", swaps: [GOON / 30], mode, phase, stride, seat, chair: chair || undefined, crouch, lift: lift || undefined, look, arms, pull: pull || undefined,
    tilt: wob * 1.2 * Math.sin(f * 0.9), headTilt: wob * 2.5 * Math.sin(f * 0.37), // take B's goofy wobble
    headUp: f >= BUB && f < BUB + 6 ? 0.04 * Math.sin(((f - BUB) / 6) * Math.PI) : undefined, // a little lift as the thought pops
    ...extra,
  }, dir);
  if (f >= BUB && f < 830) out.fx.push(bubbleE(f)); // gone by take G's cutaway (the dissolve to F is 818-826)
};

// ---------------- the coffin thought bubble ----------------
/** up and toward frame centre from his head as the crane's end lens sees it (tail down to him), slid 60 % of the way to the
 *  lens (the same picture, smaller + nearer) so nothing in the cell cuts it */
const HEAD: V3 = dh(DSEAT[0], 1.36, DSEAT[1]);
const LENS_END: V3 = BUB_LENS;
const BUB_S = 0.8;
const BUB_AT: V3 = (() => {
  const fx = HEAD[0] - LENS_END[0], fz = HEAD[2] - LENS_END[2], n = Math.hypot(fx, fz), R = [-fz / n, fx / n]; // screen right
  const P: V3 = [HEAD[0] - 0.36 * R[0], HEAD[1] + 0.46, HEAD[2] - 0.36 * R[1]]; // up + screen left (toward frame centre: he sits right of it)
  return [LENS_END[0] + BUB_S * (P[0] - LENS_END[0]), LENS_END[1] + BUB_S * (P[1] - LENS_END[1]), LENS_END[2] + BUB_S * (P[2] - LENS_END[2])];
})();
/** ease out with a small overshoot */
const backOut = (u: number, k = 1.0) => { const x = clamp01(u) - 1; return u <= 0 ? 0 : 1 + (k + 1) * x * x * x + k * x * x; };
const bubbleE = (f: number): FxPlace => {
  const pop = backOut((f - BUB) / 6), rise = 0.05 * (1 - ss(f, BUB, BUB + 10)), bob = Math.round((((f - BUB) % 24) / 24) * 8) / 8, w = 0.6 * BUB_S * pop;
  return { key: `kemBubble|${bob}`, cw: 512, ch: 512, draw: (p) => coffinBubble(p, bob), x: BUB_AT[0], y: BUB_AT[1] - rise, z: BUB_AT[2], w, h: w };
};
const INK = "#241726";
/** a cloud of circles (ink rim, cream fill), two trailing puffs toward the bottom-RIGHT (to his head), a pine coffin inside:
 *  six-sided, a lighter lid, a pale cross, brass handles; it bobs on a 24 f loop */
const coffinBubble = (p: Pen, ph: number) => {
  const g = p.g, C: [number, number, number][] = [[256, 220, 150], [150, 245, 105], [362, 245, 105], [200, 140, 100], [320, 140, 100], [256, 320, 110], [160, 320, 85], [352, 320, 85]];
  for (const [x, y, r] of C) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 9, 0, Math.PI * 2); g.fill(); }
  for (const [x, y, r] of [[420, 432, 30], [460, 482, 18]] as const) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 7, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  for (const [x, y, r] of C) { g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  g.save(); g.translate(256, 238 - 6 * Math.sin(ph * Math.PI * 2)); g.rotate(-0.42 + 0.04 * Math.sin(ph * Math.PI * 2));
  const hex: [number, number][] = [[-150, -10], [-108, -52], [140, -36], [150, 0], [140, 36], [-108, 52]];
  const shape = (s: number) => { g.beginPath(); hex.forEach(([x, y], i) => (i ? g.lineTo(x * s, y * s) : g.moveTo(x * s, y * s))); g.closePath(); };
  shape(1.0); g.fillStyle = INK; g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); g.fill();
  shape(0.93); g.fillStyle = "#9a6238"; g.fill();
  shape(0.8); g.fillStyle = "#b0743f"; g.fill();
  g.strokeStyle = "rgba(70,36,22,0.55)"; g.lineWidth = 3; for (const y of [-14, 12]) { g.beginPath(); g.moveTo(-110, y); g.lineTo(120, y * 0.8); g.stroke(); }
  g.fillStyle = "#efe2c4"; g.fillRect(-60, -6, 70, 12); g.fillRect(-36, -30, 12, 60);
  g.fillStyle = "#d4a640"; for (const x of [-70, 30, 100]) { g.fillRect(x, 46, 22, 9); g.fillRect(x, -55, 22, 9); }
  g.restore();
};

// ---------------- r3: the yard is alive during the dive (user: "the prison looks a lot boring") ----------------
/** two inmates strolling the yard side by side and a guard watching them by the wall (MINE); out of the lens line */
const yardWalk = (g: number) => 0.9 * (g - 660) / 30; // ~0.9 m/s, a slow exercise walk
export const yardE = (out: Stage, cam: CamInfo, f: number, t: number) => {
  if (f > 712) return; // out of sight once the lens is inside
  for (const [i, dz, off] of [[0, 0, 0], [1, 0.9, 0.31]] as const) {
    const d = yardWalk(f), p = dh(-5.5 + d, 0, -10.5 + dz), gt = gait(yardWalk, 660, f, "stroll", 0.9, off);
    put(out, cam, t, convict(i + 1), `yardInmate${i}`, 20 + i, p[0], 0, p[2], { expr: "neutral", mode: gt.mode, phase: gt.phase, stride: gt.stride }, [1, 0]);
  }
  const q = dh(7.5, 0, -14.5);
  put(out, cam, t, guard1890(1), "yardGuard", 22, q[0], 0, q[2], { expr: "stern", arms: { l: A([-0.42, 0.42], [-0.2, 0.86], "fist", false), r: A([0.42, 0.42], [0.2, 0.86], "fist", false) } }, [-0.7, 0.7]);
};
