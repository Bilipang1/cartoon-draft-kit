// Edison vs Tesla, take I (storyboard v2 card I + the user's note: "show the tesla gooning while the chair is also releasing
// heavy amount of electricity like the evil scene and destroying side things and sparks shoot off show one person getting
// shocked from tesla while the camera follows the electricity then comes back closing in to his hand"), f1282-1409.
// VO: "Tesla@1282 keeps@1288 gooning@1295 while@1304 sparks@1310 shoot@1321 off his fingertips@1339-1349 and the bulb@1361 in
// his hand@1373 blazes@1380 white@1393-1404."
// The take (one continuous lens from H's ground lens under the lever):
//  (1) 1282-1310 rises out of the corner, up over the chair's right side and round to a high front 3/4 of the chair as the
//      evil look comes back at full strength (take A's red veins, glow, crimson grade, bolts on the seat, the coil roaring)
//  (2) 1310-1338 sparks off his fingertips (small bolts, then lashing ones on "shoot"@1321); the lens closes on his hands
//  (3) 1328-1344 the lens rides the arc out to the banker: it hits him @1339 ("fingertips") -> the skeleton flash x4, hair +
//      hat up, smoke; a stray branch snaps the coat rack behind him (it topples with weight, bounces once), the lamp over the
//      chair bursts @1344 (dark for the rest of the short), the contract's corners catch fire (MINE: which props get wrecked)
//  (4) 1362-1409 back over the witness onto Tesla's hand as the bulb blazes white @1380, carrying the white dissolve into J
// REWORK 2026-11-13 (VideoHub notes 5-8): no whip off the lever: a ZOOM OUT (dolly back + up, wider) from the slam to the
// board side of the room, then an eased truck to the evil chair; the arc is the hero: its head TRAVELS from his raised hand
// to the banker over 18 f ("shoot"@1321 -> "fingertips"@1339) and the lens tracks beside it, so it is always in frame; it
// lands on the banker framed whole (with the burning contract behind him), then back to the bulb.
import type { V3 } from "../../engine/math";
import { smooth, FPS } from "../../engine/math";
import { put, Stage, CamInfo, FxPlace } from "../../engine/act";
import { A, mir, mixA } from "../../engine/arms";
import { BANKER } from "../../engine/toon";
import { TABLE, TABLE_TOP, CHAIR } from "./set";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
const hh = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

export const I0 = 1282, SPARKS = 1310, SHOOT = 1321, ARC = 1339, BLAZE = 1380, I1 = 1409;
/** the arc's head: 0 at his hand ("shoot"), 1 on the banker ("fingertips") */
export const ARC_GO = 1315; // the head leaves his hand just before "shoot" so it can be followed (23 f to the banker)
export const arcU = (f: number) => ss(f, ARC_GO, ARC);
/** the evil chair's second window (takeA.evilAt adds it): up on "keeps gooning", out under the white blaze */
export const EVIL_I0 = 1286;
export const evilI = (f: number) => (f < EVIL_I0 ? 0 : ss(f, EVIL_I0, EVIL_I0 + 10) * (1 - ss(f, 1398, 1412)));
/** the bulb blazing white: up from "blazes"@1380, carrying the dissolve into J (0..1+) */
export const bulbBlazeAt = (f: number) => (f < BLAZE - 4 ? 0 : ss(f, BLAZE - 4, BLAZE + 4) * (1 + 0.6 * ss(f, 1395, 1409)));
/** the white blaze over the whole picture (Bridge overlay): fills 1392-1407, clears 1409-1420 over the hall */
export const whiteAt = (f: number) => (f < 1388 ? 0 : f < 1409 ? ss(f, 1388, 1407) : 1 - ss(f, 1409, 1421));
/** the lamp over the chair bursts on the arc (dark for the rest of the short); the other surges */
export const LAMP_POP = 1318; // verifier r1: on the high chair 3/4 (at 1344 it burst off screen)
export const lampI = (f: number, i: number) => {
  if (f < I0) return 1;
  if (i === 0 && f >= LAMP_POP) return f < LAMP_POP + 3 ? 4 : 0;
  return f < I1 ? 1 + 0.45 * Math.sin(f * 1.7 + i) : 1;
};

// ---------------- the electricity ----------------
/** his two hands as the front lenses see them (world, approx: the lap fist; the bulb hand up beside his face) */
const HAND_LAP: V3 = [CHAIR[0] + 0.08, 0.74, CHAIR[2] + 0.5], HAND_UP: V3 = [CHAIR[0] + 0.32, 1.16, CHAIR[2] + 0.42];
export const BANKER_CHEST: V3 = [3.0, 1.25, 0.95];
const RACK: V3 = [3.95, 1.4, 2.45];
type BoltReq = { a: V3; b: V3; seed: number; amp: number; col: [number, number, number]; w: number };
export const iBolts = (f: number, out: BoltReq[]) => {
  if (f < SPARKS || f > 1352) return;
  const k = f < SHOOT ? 0.5 + 0.5 * ss(f, SPARKS, SHOOT) : 1;
  // fingertip sparks: short forks off both hands, longer + more after "shoot"
  if (f < SHOOT + 4) for (let i = 0; i < (f < SHOOT ? 3 : 5); i++) {
    if (hh(f, i) < 0.3) continue;
    const H = i % 2 ? HAND_UP : HAND_LAP, L = (f < SHOOT ? 0.18 : 0.35) + 0.4 * hh(f, i + 5) * k;
    const th = hh(f, i + 9) * Math.PI * 2, el = (hh(f, i + 13) - 0.3) * 1.4;
    out.push({ a: H, b: [H[0] + Math.cos(th) * Math.cos(el) * L, H[1] + Math.sin(el) * L, H[2] + Math.abs(Math.sin(th)) * Math.cos(el) * L], seed: f * 19 + i, amp: 0.1, col: [2.6 * k, 2.4 * k, 4.0 * k], w: 0.006 });
  }
  // the arc: its head travels from the raised hand out to the banker (SHOOT -> ARC), strikes, holds, frays out
  if (f >= ARC_GO && f <= ARC + 12) {
    const grow = arcU(f), fade = f <= ARC + 6 ? 1 : 1 - (f - ARC - 6) / 7;
    const b: V3 = [HAND_UP[0] + (BANKER_CHEST[0] - HAND_UP[0]) * grow, HAND_UP[1] + (BANKER_CHEST[1] - HAND_UP[1]) * grow, HAND_UP[2] + (BANKER_CHEST[2] - HAND_UP[2]) * grow];
    for (let s = 0; s < 3; s++) out.push({ a: HAND_UP, b, seed: f * 31 + s, amp: s === 2 ? 0.25 : 0.45, col: [3.4 * fade, 3.6 * fade, 5.0 * fade], w: s === 0 ? 0.03 : s === 1 ? 0.012 : 0.008 }); // notes 7-8: thick enough to be the hero
    // a stray branch off the arc snaps the coat rack behind him
    if (f >= ARC + 4 && f <= ARC + 9) { const m: V3 = [2.4, 1.3, 0.3]; out.push({ a: m, b: RACK, seed: f * 37, amp: 0.3, col: [3, 3.2, 4.6], w: 0.008 }); }
  }
};
export const I_BURSTS = (() => {
  const out: { f: number; p: V3; n: number; v: number; up: number; seed: number }[] = [];
  for (let f = SPARKS, k = 0; f < SHOOT + 3; f += 3, k++) out.push({ f, p: k % 2 ? HAND_UP : HAND_LAP, n: f < SHOOT ? 8 : 16, v: f < SHOOT ? 1.4 : 2.4, up: 0.5, seed: 401 + k });
  for (let f = SHOOT + 2, k = 0; f < ARC; f += 3, k++) { const u = arcU(f); out.push({ f, p: [HAND_UP[0] + (BANKER_CHEST[0] - HAND_UP[0]) * u, HAND_UP[1] + (BANKER_CHEST[1] - HAND_UP[1]) * u, HAND_UP[2] + (BANKER_CHEST[2] - HAND_UP[2]) * u], n: 12, v: 1.6, up: 0.3, seed: 470 + k }); } // sparks spitting off the travelling head
  out.push({ f: ARC, p: BANKER_CHEST, n: 40, v: 2.6, up: 0.5, seed: 450 }, { f: ARC + 2, p: [3.0, 1.85, 0.95], n: 20, v: 1.8, up: 0.6, seed: 451 });
  out.push({ f: LAMP_POP, p: [0, 3.15, -2.3], n: 46, v: 2.2, up: 0.2, seed: 452 }, { f: ARC + 6, p: RACK, n: 24, v: 2.0, up: 0.5, seed: 453 });
  return out;
})();

// ---------------- the coat rack topples (pivot on its foot, falling toward -x along the front wall) ----------------
export const RACK_HIT = ARC + 7;
/** the rack's tilt (rad, 0 upright .. pi/2 lying), a real topple (theta'' = 3g/2L sin theta) that bounces once on the floor */
export const rackTilt = (f: number) => {
  if (f < RACK_HIT) return 0;
  let th = 0.06, w = 1.2, bounced = false; const dt = 1 / FPS / 4, w2 = (3 * 9.81) / (2 * 1.85);
  for (let i = 0; i < (f - RACK_HIT) * 4; i++) {
    w += w2 * Math.sin(th) * dt; th += w * dt;
    if (th >= Math.PI / 2) { th = Math.PI / 2; if (!bounced && w > 0.5) { w = -w * 0.22; bounced = true; } else { w = 0; } }
  }
  return th;
};

// ---------------- the banker ----------------
const HIPS_L = A([-0.55, 0.42], [-0.36, 0.8], "fist"), HIPS_R = mir(HIPS_L), JOLT = A([-0.55, 0.05], [-0.95, -0.3], "open");
export const bankerI = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const n = f - ARC, sh = n < 0 ? 0 : n < 3 ? 1.2 * (n + 1) / 3 : 1 + 0.2 * (1 - ss(f, ARC + 3, ARC + 8)) - 0.6 * ss(f, ARC + 16, ARC + 26);
  const l = mixA(HIPS_L, JOLT, Math.min(1, sh)), r = mixA(HIPS_R, mir(JOLT), Math.min(1, sh));
  put(out, cam, t, BANKER, "banker", 4, 3.0, 0, 0.95, {
    expr: n < -18 ? "smug" : n < 0 ? "nervous" : n < 16 ? "shock" : "dazed", swaps: [(ARC - 18) / 30, ARC / 30, (ARC + 16) / 30], arms: { l, r },
    tilt: -4 * Math.min(1, sh), headUp: n >= 0 && n < 16 ? 0.05 : undefined,
    xray: n >= 0 && n < 14 && n % 4 < 2 ? 1 : undefined, hairUp: n >= 0 ? 1 - 0.5 * ss(f, ARC + 30, ARC + 60) : undefined,
    hat: n >= 0 ? [0.04 * Math.sin(n * 0.5), -Math.min(0.32, 0.06 * n) + 0.3 * ss(f, ARC + 10, ARC + 18), 8 * Math.sin(n * 0.7) * (1 - ss(f, ARC + 10, ARC + 18))] : undefined, // the topper jumps off his head and drops back on
  }, [-0.5, -1]);
};

// ---------------- 2D fx: smoke off the banker, flames on the contract's corners ----------------
const puff = (key: string, x: number, y: number, z: number, g: number, n: number, col: string, a0: number, w0: number, w1: number, rise: number): FxPlace | null => {
  if (g < 0 || g >= n) return null;
  const k = g / n, a = a0 * (1 - k) ** 1.4, w = w0 + (w1 - w0) * Math.sqrt(k), q = Math.round(k * 12);
  return { key: `${key}|${q}`, cw: 256, ch: 256, draw: (p) => {
    for (const [dx, dy, r] of [[-38, 14, 62], [30, 22, 54], [0, -18, 70], [-12, 40, 46], [42, -10, 40]] as const) p.ell(128 + dx, 128 + dy, r, r * 0.86, col.replace("A)", `${(a * 0.55).toFixed(3)})`), 0);
  }, x, y: y + rise * k, z, w, h: w };
};
const CORNERS: V3[] = [[TABLE[0] - 0.2, TABLE_TOP + 0.02, TABLE[2] - 0.18], [TABLE[0] + 0.12, TABLE_TOP + 0.02, TABLE[2] - 0.15], [TABLE[0] - 0.16, TABLE_TOP + 0.02, TABLE[2] + 0.12], [TABLE[0] + 0.15, TABLE_TOP + 0.02, TABLE[2] + 0.14]];
const flame = (key: string, x: number, y: number, z: number, f: number, s: number): FxPlace => {
  const q = Math.floor(f / 2) % 4;
  return { key: `${key}|${q}`, cw: 128, ch: 192, soft: true, draw: (p) => {
    const g = p.g, w = [1, 0.85, 1.1, 0.92][q];
    for (const [c, sc] of [["rgba(255,120,30,0.9)", 1], ["rgba(255,200,60,0.95)", 0.66], ["rgba(255,250,210,1)", 0.32]] as const) {
      g.fillStyle = c; g.beginPath(); g.moveTo(64, 188); g.bezierCurveTo(64 - 52 * sc * w, 170, 64 - 34 * sc, 80, 64 + (q - 1.5) * 6, 188 - 170 * sc * (0.9 + 0.1 * w)); g.bezierCurveTo(64 + 34 * sc, 80, 64 + 52 * sc * w, 170, 64, 188); g.fill();
    }
  }, x, y: y + 0.09 * s, z, w: 0.12 * s, h: 0.18 * s };
};
export const fxI = (f: number): FxPlace[] => {
  const out: (FxPlace | null)[] = [];
  // the arc's travelling head: a white-hot plasma ball with a blue halo, flickering (the hero of the ride, notes 7-8)
  if (f >= ARC_GO && f <= ARC + 2) {
    const u = arcU(f), q = f % 3, sz = 0.42 + 0.1 * q;
    out.push({ key: `arcHead|${q}`, cw: 128, ch: 128, soft: true, draw: (p) => { for (let k = 8; k >= 1; k--) p.ell(64, 64, 7.5 * k, 7.5 * k, k > 3 ? `rgba(120,160,255,${(0.07 + 0.01 * q).toFixed(2)})` : "rgba(240,248,255,0.55)", 0); },
      x: HAND_UP[0] + (BANKER_CHEST[0] - HAND_UP[0]) * u, y: HAND_UP[1] + (BANKER_CHEST[1] - HAND_UP[1]) * u, z: HAND_UP[2] + (BANKER_CHEST[2] - HAND_UP[2]) * u, w: sz, h: sz });
  }
  if (f < ARC) return out.filter((x): x is FxPlace => !!x);
  for (let i = 0; i < 4; i++) out.push(puff(`bsmoke|${i}`, 3.0 + 0.1 * (i - 1.5), 1.9, 0.95, f - ARC - 6 - 6 * i, 40, "rgba(120,118,130,A)", 0.8, 0.14, 0.7, 0.8));
  if (f >= ARC + 4 && f < I1) CORNERS.forEach((c, i) => out.push(flame(`cflame${i}`, c[0], c[1], c[2], f + 3 * i, Math.min(2.2, (f - ARC - 4 - 3 * i) / 5) * (1 + 0.12 * Math.sin(f * 0.9 + i)) /* verifier r1: grows to ~0.4 m, readable */)));
  return out.filter((x): x is FxPlace => !!x && x.w > 0.001);
};

// ---------------- the camera (shot 10 continues from H) ----------------
// the arc's line and a lens track beside it (2.0 m to its front-left, a little above), looking at its head
const head = (u: number): V3 => [HAND_UP[0] + (BANKER_CHEST[0] - HAND_UP[0]) * u, HAND_UP[1] + (BANKER_CHEST[1] - HAND_UP[1]) * u, HAND_UP[2] + (BANKER_CHEST[2] - HAND_UP[2]) * u];
const AD = (() => { const dx = BANKER_CHEST[0] - HAND_UP[0], dz = BANKER_CHEST[2] - HAND_UP[2], n = Math.hypot(dx, dz); return [dx / n, dz / n] as [number, number]; })();
const beside = (u: number, off = 2.0, y = 1.45): V3 => { const h = head(u); return [h[0] - AD[1] * off, y, h[2] + AD[0] * off]; };
const ahead = (u: number, k = 0.5): V3 => { const h = head(u); return [h[0] + AD[0] * k, h[1] - 0.04, h[2] + AD[1] * k]; };
export const I_KEYS = [
  K(1274, [3.62, 0.46, -0.05], [3.92, 1.46, -1.95], 58),   // (1) the slam's low lens, held through the kick...
  K(1280, [3.2, 1.6, 0.2], [3.55, 1.35, -2.0], 60), // verifier r1: on Edison + the lever, not the bare door wall           //     ...ZOOMS OUT: up first (clear of the banker's table + candle)...
  K(1287, [1.4, 2.4, 0.6], [0.8, 1.05, -2.9], 62),          //     ...back + wide over the room front...
  K(1294, [-0.6, 1.9, -0.5], [0.1, 1.05, -3.0], 54),        //     ...landing on Tesla in the evil chair
  // user 2026-11-13: "tesla keeps gooning scene is not shown or held enough": 1294-1315 a slow creep on him gooning (front-left),
  // sparks starting off his fingers @1310, before the arc leaves his hand
  K(1312, [-1.2, 1.55, -1.4], [0.3, 1.1, -2.9], 50),
  // (3) the arc leaves his hand: the lens tracks beside its head, keyed every 4 f on the head itself so it stays centred
  ...[1315, 1319, 1323, 1327, 1331, 1335].map((f) => K(f, beside(arcU(f), 2.0 + 0.5 * Math.sin(Math.PI * arcU(f)), 1.45 + 0.15 * Math.sin(Math.PI * arcU(f))), ahead(arcU(f), 0.12), 52 + 4 * Math.sin(Math.PI * arcU(f)))),
  K(1339, beside(1, 2.2, 1.45), [BANKER_CHEST[0], 1.2, BANKER_CHEST[2]], 57), //  ...and lands on the banker, whole, as it hits @1339
  K(1358, beside(1, 2.05, 1.42), [BANKER_CHEST[0] + 0.05, 1.18, BANKER_CHEST[2] - 0.1], 56), // creep: skeleton, smoke, the papers burn
  K(1370, [-0.3, 1.8, 0.5], [0.2, 1.15, -3.0], 50),           // (4) back to Tesla, the bulb in frame...
  K(1384, [-0.9, 1.45, -1.3], [0.2, 1.3, -3.0], 48),      // verifier r2: his face was half out at the left edge      //     ...closing on his hand as the bulb blazes @1380
  K(1412, [-0.8, 1.43, -1.5], [0.2, 1.32, -3.0], 46),
];
