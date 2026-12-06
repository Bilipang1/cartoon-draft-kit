// Cat Army's cast staging (story part of the old cast.ts, split 2026-11-11): outfits, poses, ranks, the wall archers,
// the chariot, BEATS and stage(). The motion itself (put, blinks, talking, laughs, turns) is the shared engine (engine/act.ts).
import * as THREE from "three";
import {
  Pen, armRig, fxCloud, bodyFront, bodySide, fxBurst, fxPuff, fxShadow, fxContact, fxBow, fxStars, catArt, chariotArt, persian, archer, spearman, villager, PHARAOH, KING, PRIEST,
  Outfit, Expr, FrontOpts, SideOpts, ArmPose, CatOpts, CYCLE_M,
} from "../../engine/toon";
import {
  FPS, SHOTS, V3, smooth, clamp01, lerp, WALL_H, WALL_Z, WALK_Z, WX, EG_ROWS, TEMPLE, STREET, KING_CAMP, pFront, LOOSE_AT, CAT_SIT, DROP1, DROP2, DROP_ALL,
  runX, shoveX, CHARIOT, KING_HOOK, catWalk, TRIP, W2, easeOut, HOOK_SOLDIER, HOOK_Z, HOOK_CROWD, kingInZ,
  camAt, THRONE, TARGETS, arrowAt, shotOf, SHOOTER, LOOSE, HIT, FLIGHTS,
  GATE_FRONT, gateMarch,
} from "./story";
import { fxArrowUp, fxLaugh, fxMotion, fxQuestion, fxSurprise, fxAngry, fxBubble, fxNoArrow, fxNumber, fxPaw, fxRays, fxStandard, fxBasketDropped, fxBasket } from "../../engine/marks";
import { sayAt, visemeAt, lineWords } from "./mouthData";
import { BRAZIERS, CARTS, CHESTS } from "./egypt";
import { LIGHTS, LightName } from "../../engine/lights";
import {
  stageId, makeEntry, Pool, blank, SU, HEADROOM, BODY, WIDE_GEO, CARD, ROOTS, Actor, Fx, hh, q, vOf, seedOf, tier, SUN, tmp, PATHS, lensPath, onLens, beginStage, stageT, sunOf, findSun, light2D, viewOf, LEAD, LID, lidAt, breathAt, fkey, person, CONTACT, TAIL, toSrgb, hexOf, blob, BOW, put, take, backOut, laughMicro, bobArm, spring, rock, laughAct, accent, toCard, phaseOf, MOODS, catAct, CAT_S, cat, bowFx, puff, torchGlow, glowDraw,
} from "../../engine/act";
import type { Entry, Req, Place, FxPlace, CamInfo, Who, Stage, Opt } from "../../engine/act";
void THREE; void LIGHTS; type _L = LightName;

const PERS = Array.from({ length: 6 }, (_, v) => persian(v)), ARCH = Array.from({ length: 4 }, (_, v) => archer(v)), VILL = Array.from({ length: 4 }, (_, v) => villager(v));
/** posed arms: a cat held up high in both hands, a shield + a cat up by the scruff, a cat at the chest, empty hands up */
// r8 (user: overhead cats on stretched stick arms "look super weird"): every soldier holds his cat in front of his chest
// with both hands (the r7 hook hold); `k` is kept for old call sites and ignored
const CAT_UP = (coat: number, _k = 1): FrontOpts["arms"] => ({
  l: { e: [-0.3, 0.35], h: [0, 0], front: true },
  r: { e: [0.3, 0.35], h: [-0.17, 0.55], hold: "cat", coat, front: true },
});
const KING_UP = (_k: number): FrontOpts["arms"] => ({ l: { e: [-0.3, 0.35], h: [0, 0], front: true }, r: { e: [0.3, 0.35], h: [-0.2, 0.6], hold: "cat", coat: 0, front: true, size: 1.15 } });
/** "a cat over his shield": shield in front, the cat lifted beside his head on a natural-length arm (not 2 heads up) */
const SHIELD_CAT = (coat: number): FrontOpts["arms"] => ({ l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "shield" }, r: { e: [0.42, -0.35], h: [0.45, -0.85], hold: "cat1", coat, sharp: true } });
const HANDS_UP: FrontOpts["arms"] = { l: { e: [-0.34, -0.5], h: [-0.2, -1.1], hold: "open" }, r: { e: [0.34, -0.5], h: [0.2, -1.1], hold: "open" } };
const coatOf = (i: number) => (i * 3 + (i >> 2)) % 5; // (i * 5 + 1) % 5 was always 1: every cat came out grey

const wideTier = (d: number): [number, number, number] => (d < 8 ? [2400, 2000, 2.0] : d < 20 ? [1200, 1000, 1.0] : [600, 500, 0.5]);
/** r10: the chariot card at real scale (x1.7: ~4.4 m long, horses ~1.6 m at the withers); horses face screen right, or
 *  world -x when `west` (the shove: the box's open back toward the pharaoh); their heads nod on a breath cycle */
const CH_S = 1.7;
const chariot = (out: Stage, cam: CamInfo, x: number, z: number, phase = 0, gallop = 0, west = false) => {
  const d = cam.pos.distanceTo(tmp.set(x, 1, z)) / CH_S, [w, h, k] = wideTier(d), mirror = west ? cam.right.x > 0 : cam.right.x < 0, br = q((stageT() / 2.6) % 1, 8);
  out.places.push({ key: `chariot|${q(phase, 12)}|${q(gallop, 4)}|${br}`, geo: "wide", x, y: 0, z, mirror, scale: CH_S, size: [w, h, k], draw: (p) => chariotArt(p, q(phase, 12), q(gallop, 4), br) });
  blob(out, x - 1.0, 0, z, 2.4); blob(out, x + 1.4, 0, z, 2.4);
};

const CLEAR: [number, number][] = [...CARTS.map(([x, z]) => [x, z] as [number, number]), ...CHESTS];
type RankOpt = { aisle?: number; flags?: boolean; skip?: (x: number, z: number, row: number) => boolean; noCull?: boolean; cull?: number };
/** Persian ranks: rows from `front` back (+z), `files` per row; pose / expression per soldier. One uniform (PERS). */
const ranks = (out: Stage, cam: CamInfo, t: number, f: number, front: number, rows: number, half: number, pick: (i: number, row: number, x: number) => Opt | null, ro: RankOpt = {}, gap = 1.7, step = 1.3) => {
  let i = 0;
  for (let r = 0; r < rows; r++) for (let x = -half + (r % 2) * step * 0.5; x <= half; x += step, i++) {
    const jx = (hh(i, 3) - 0.5) * 0.3, jz = (hh(i, 4) - 0.5) * 0.3, z = front + r * gap + jz;
    if (ro.aisle && Math.abs(x) < ro.aisle) continue; // the aisle down the middle: a leading line to the gate (ref 07)
    if (ro.skip?.(x, z, r)) continue;
    if (CLEAR.some(([cx, cz]) => Math.abs(x - cx - 0.8) < 2.6 && Math.abs(z - cz) < 2.2)) continue; // keep off the carts / chests
    if (Math.hypot(cam.pos.x - x - jx, cam.pos.z - z) < (ro.noCull ? 0.9 : ro.cull ?? 2.6) && cam.pos.y < (ro.cull ? 8 : 4.6)) continue; // nobody on the lens when it sits in the ranks (noCull: the lens glides down the aisle)
    const op = pick(i, r, x);
    if (!op) continue;
    put(out, cam, t, PERS[vOf(i)], `p${vOf(i)}`, i, x + jx, 0, z, op);
    if (ro.flags && r >= 1 && hh(i, 77) < 0.035) mark(out, "standard", 160, 720, fxStandard, x + jx + 0.45, 1.85, z + 0.1, 0.72, 3.25);
  }
};
const catPose = (i: number, k = 1): FrontOpts["arms"] => (i % 3 === 1 ? SHIELD_CAT(coatOf(i)) : CAT_UP(coatOf(i), k));
/** Egyptian archers along the wall walkway around x = cx */
const wallArchers = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number) => Opt | null, half = 40, gapX: number[] = [], cx = WX) => {
  let i = 0;
  for (let x = -half; x <= half; x += 1.45, i++) {
    const wx = cx + x + (hh(i, 7) - 0.5) * 0.2, wz = WALK_Z - (i % 2) * 0.45;
    if (gapX.some((g) => Math.abs(wx - g) < 0.9)) continue;
    if (Math.abs(wx) < 15.5) continue; // the gate towers
    if ((((wx + 155) % 30) + 30) % 30 < 3.8 || (((wx + 155) % 30) + 30) % 30 > 26.2) { if (Math.abs(wx) > 24) continue; } // r11: never inside a bastion (x = +-35, +-65, ...)
    if (onLens(wx, WALL_H, wz, 3.2)) continue; // nothing right on the lens, decided once per shot (no mid-move pops)
    const o = op(i, wx);
    if (o) put(out, cam, t, ARCH[i % 4], `a${i % 4}`, 100 + i + Math.round(cx), wx, WALL_H, wz, o, o.face ?? [0, 1]);
  }
};
/** the Egyptian line in front of the fortress: `rows` deep from EG_ROWS[0], 2.4 m apart */
const egLine = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number, row: number) => Opt | null, half = 30, skip: number[] = [], rows = 2) => {
  let i = 0;
  for (let row = 0; row < rows; row++) for (let x = -half + (row % 2) * 0.75, z = EG_ROWS[0] - row * (EG_ROWS[0] - EG_ROWS[1]); x <= half; x += 1.5, i++) {
    if (skip.some((s) => Math.abs(x - s) < 0.7) && row === 0) continue;
    if (TARGETS.some(([tx, , tz]) => Math.abs(x - tx) < 0.9 && Math.abs(z - tz) < 1.1)) continue; // r11: the deeper line keeps off the archery targets
    const o = op(i, x, row);
    if (o) put(out, cam, t, ARCH[(i + row) % 4], `a${(i + row) % 4}`, 200 + i, x + (hh(i, 8) - 0.5) * 0.2, 0, z + (hh(i, 9) - 0.5) * 0.25, o, [0, 1]);
  }
};
/** bow in hand until the drop frame (arm falls 4 f, bow lies on the sand after, impact stars on landing) */
const dropBow = (out: Stage, f: number, at: number, x: number, z: number, i: number, stars = false): FrontOpts["arms"] => {
  if (f < at) return { l: BOW };
  bowFx(out, x - 0.25, 0, z, (f - at) / 6, (hh(i, 5) - 0.5) * 1.2);
  if (stars && f >= at + 4 && f < at + 17) { const u = q((f - at - 4) / 13, 13); mark(out, `stars${u}`, 420, 220, (p) => fxStars(p, u), x - 0.3, 0.35, z + 0.2, 0.9, 0.47); }
  return { l: { e: [-0.28, 0.42], h: [-0.2, 0.9], hold: "open" } };
};
/** an unlit mark card (storyboard emphasis marks) */
const mark = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
const laughAt = (out: Stage, f: number, x: number, y: number, z: number, k = 0, s = 1) => {
  const j = ((f + k * 3) >> 2) % 2;
  mark(out, `laugh${j}`, 300, 300, (p) => fxLaugh(p, j), x, y, z, 0.62 * s, 0.62 * s);
};
const egyptWallArchers = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number) => Opt | null) => {
  for (const cx of [-25, 25]) wallArchers(out, cam, t, f, op, 9, [], cx);
};

/** floor slab tops: the temple court flags (0.08 m) and the street (0.05 m); cards stand on them, not in them */
const FLOOR_T = 0.08, FLOOR_S = 0.05;
const KH = KING_HOOK;
const COLOSSUS: Outfit = { ...PHARAOH, cape: undefined, jacket: "#d9b680", pants: "#d9b680", boots: "#d9b680", skin: "#d9b680", kilt: "#efe0bc" };
const SPEAR = Array.from({ length: 4 }, (_, v) => spearman(v));
const SPEAR_SHIELD: FrontOpts["arms"] = { l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "eshield" }, r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "spear" } };
const BELLY: FrontOpts["arms"] = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
const POINT_R = (dx = 0.85, dy = -0.1): ArmPose => ({ e: [0.45, 0.02], h: [dx, dy], hold: "point" });
const POINT_L = (dx = -0.85, dy = -0.1): ArmPose => ({ e: [-0.45, 0.02], h: [dx, dy], hold: "point" });
const PALM_STOP: ArmPose = { e: [0.38, -0.2], h: [0.48, -0.72], hold: "palm", sharp: true };
const BOW_DOWN: ArmPose = { e: [-0.3, 0.42], h: [-0.32, 0.95], hold: "bow" };
const BOWDRAWN: FrontOpts["arms"] = { l: { e: [-0.34, -0.05], h: [-0.58, -0.06], hold: "bowdrawn" }, r: { e: [-0.12, 0.04], h: [-0.32, -0.04], hold: "fist" } };
const EYES_COVER: FrontOpts["arms"] = { l: { e: [-0.32, -0.25], h: [0.12, -0.72], hold: "palm", sharp: true }, r: { e: [0.32, -0.25], h: [-0.12, -0.72], hold: "palm", sharp: true } };
const GRAB_R: ArmPose = { e: [0.42, 0.05], h: [0.8, 0.12], hold: "grab" };
const GRAB_L: ArmPose = { e: [-0.42, 0.05], h: [-0.8, 0.12], hold: "grab" };
const WAVE_OFF = (f: number): ArmPose => ({ e: [0.36, -0.1], h: [((f >> 2) % 2 ? 0.66 : 0.52), ((f >> 2) % 2 ? -0.42 : -0.32)], hold: "open" });

/** which staging beats (cast cases) play in each take (story.ts SHOTS): merged beats keep every character of a take on
 *  stage for its whole length, so the continuous camera never sees anyone pop in or out */
const BEATS: Record<number, (f: number) => number[]> = {
  // r11: 15 takes, each one continuous move; one staging per take (merged beats: nobody pops in mid-move)
  1: () => [101], 2: () => [4], 3: () => [5], 4: () => [40], 5: () => [41], 6: () => [61], 9: () => [13], 10: () => [108],
  11: () => [109, 22], 19: () => [23], 20: () => [24], 21: () => [25], 22: () => [26], 24: () => [29], 26: () => [115], 27: () => [115, 116],
};
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = shotOf(id), t = f / FPS, L = 2; // reactions land ~2 f before the word
  beginStage(s.light, t, id, cam);
  const P = (o: Outfit, key: string, i: number, x: number, y: number, z: number, op: Opt = {}, dir: [number, number] = [0, -1]) => put(out, cam, t, o, key, i, x, y, z, op, dir);
  const beat = (id: number) => { switch (id) {
    case 101: {
      // HOOK r7 (user 2026-11-04): inside the king's pavilion, the throne behind. A: the king holds a cat out by the scruff,
      // the soldier reaches in front of his own body, grips it at the flanks (both hold it before the king lets go) and
      // pulls it in on "cat" @43. B: the king points up, the soldier heaves it up beside his head on "high" @83. C: the lens
      // pans out of the tent's open side onto the soldiers standing outside, who burst out laughing (empty hands) @113.
      // Hands are drawn by the arms themselves, in front of the bodies, at the cat's sides: no separate hand cards.
      const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, rx = R.x / rl, rz = R.z / rl;
      const HZ = HOOK_Z, Y0 = 0.025; // everyone stands on the carpet (y 0.02): soles just above it, never through it
      const K: V3 = [0.5, Y0, HZ], S1: V3 = [HOOK_SOLDIER[0], Y0, HZ - 0.035]; // the soldier's card sits in front of the king's: his reaching hand crosses the king's robe
      const Z = HZ - 0.07; // the cat rides just in front of both card planes
      const D = (P: V3, w: V3): [number, number] => [300 + ((w[0] - P[0]) * rx + (w[2] - P[2]) * rz) / SU, 975 - (w[1] - P[1]) / SU];
      const side = (w: V3, d: number): V3 => [w[0] + rx * d, w[1], w[2] + rz * d]; // d metres toward screen right
      // the cat's grip centre (its armpits) over time: held out by the king -> pulled to the soldier's chest -> heaved up
      const KC: V3 = [0.06, 0.92, Z], M: V3 = [-0.04, 1.0, Z], SC: V3 = [S1[0] + 0.02, 0.92, Z], UP: V3 = [S1[0] - 0.36, 1.92, Z]; // r9: 3.5-head bodies (chest ~1.0 m, crown ~1.68 m)
      const crouchAt = (g: number) => (g < 66 ? 0 : g < 74 ? 0.6 * smooth((g - 66) / 8) : 0.6 * Math.max(0, 1 - backOut((g - 74) / 6, 1)));
      const catC = (g: number): V3 => {
        if (g < 12) return [KC[0], KC[1] + 0.012 * Math.sin(g * 0.5), Z];
        if (g < 30) { const u = backOut((g - 12) / 18, 1.2); return [lerp(KC[0], M[0], u), lerp(KC[1], M[1], u) + 0.04 * Math.sin(Math.PI * clamp01((g - 12) / 18)), Z]; }
        if (g < 37) return [M[0], M[1] + 0.01 * Math.sin((g - 30) * 0.9), Z];
        if (g < 72) { const u = backOut((g - 37) / 8, 1.3); return [lerp(M[0], SC[0], u), lerp(M[1], SC[1], u), Z]; }
        const dip = (-0.08 * crouchAt(g)) / 0.6, u = backOut((g - 74) / 10, 1.25), ux = backOut((g - 73) / 8, 1.0);
        return [lerp(SC[0], UP[0], ux), lerp(SC[1], UP[1], u) + dip + (g > 92 ? 0.015 * Math.sin((g - 92) * 0.45) : 0), Z];
      };
      const C = catC(f), C2 = catC(f - 2), C4 = catC(f - 4);
      const vx = ((C2[0] - C4[0]) * rx + (C2[2] - C4[2]) * rz) / 2, vy = (C2[1] - C4[1]) / 2;
      const grabbed = f >= 32;
      const catOpt: CatOpts = { coat: 0, pose: "held", mood: grabbed ? "hiss" : "smug", tail: q(Math.max(-1, Math.min(1, -vx * 14 + 0.5 * Math.sin((f - 2) * 0.21))), 8),
        kick: q(grabbed ? Math.sin(f * 1.3) : Math.max(-1, Math.min(1, -vy * 12)), 3), blink: grabbed ? 0 : lidAt(t, 7001), look: grabbed ? 0 : -1 };
      const dc = cam.pos.distanceTo(tmp.set(C[0], C[1], C[2]));
      const swing = f >= 84 ? 0.1 * spring(f - 84, 8) : 0, sway = f >= 92 ? 0.06 * Math.sin((f - 92) * 0.21) : 0;
      const roll = Math.max(-0.3, Math.min(0.3, vx * 7 + swing + sway));
      const GRIP = 0.27; // grip point -> the card's bottom (the cat's armpits)
      const LIFT = 90; // design units: the hanging tail and hind legs reach ~60 below the drawing's bottom; the card ends at 1000
      const rr = q(roll, 60), hg = GRIP + LIFT * SU, sr = hg * Math.sin(rr); // the card rolls about its bottom: keep the grip point on C
      out.places.push({ key: `heldcat|${fkey(catOpt)}`, x: C[0] + rx * sr, y: C[1] - hg * Math.cos(rr), z: C[2] + rz * sr, scale: 1, roll: rr,
        size: tier(dc), draw: (p) => catArt(p, 300, 975 - LIFT, 1.27, catOpt) });
      // ---- the king: his fist just above the cat's head (the scruff) until the soldier has it (@38), then it drops
      // back to rest with follow-through; he points up for "hold it up high" and drops the arm after his line
      const rk = armRig(KING, seedOf(1)), scruff = D(K, [C[0], C[1] + 0.33, C[2]]);
      const rel = f - 38, rest = rk.rest(1);
      const kR: ArmPose = f < 38 ? { e: [0, 0], h: scruff, hold: "fist", abs: true, front: true, len: 0.55 } // held out nearly straight, over the cat's head
        : { e: [0, 0], h: [lerp(scruff[0], rest[0], backOut(rel / 8, 0.6)), lerp(scruff[1], rest[1], backOut(rel / 8, 0.6))], hold: "fist", abs: true };
      // "hold it up high": he points up with his OTHER hand, on his own side (the near hand crossed behind the soldier's head)
      const kL: ArmPose = f >= 60 && f < 92 ? { e: [-0.36, -0.24], h: [-0.4, -0.9 - 0.12 * spring(f - 60, 7)], hold: "point", sharp: true }
        : f >= 92 ? { e: [-0.44, 0.3 - 0.2 * spring(f - 92, 8)], h: [-0.1, 0.66 - 0.3 * spring(f - 92, 8)], hold: "fist" } : { e: [-0.44, 0.3], h: [-0.1, 0.66], hold: "fist" };
      const leanAt = (g: number) => 7 * smooth((g - 16) / 16) * (1 - smooth((g - 38) / 6)) - 3 * spring(g - 40, 12);
      const kLean = leanAt(f), capeSway = -(leanAt(f - 3) - leanAt(f - 7)) * 9;
      P(KING, "king", 1, K[0], K[1], K[2], { expr: f < 38 ? "smug" : f < 60 ? "smile_closed" : f < 94 ? "stern" : "smile_closed", talk: sayAt(f, 64, 92), swaps: [38 / FPS, 60 / FPS, 94 / FPS],
        arms: { r: kR, l: kL }, tilt: kLean, capeSway: q(capeSway, 2), facing: 1,
        headTilt: -0.5 * kLean + (f >= 62 && f < 72 ? -5 * Math.sin((Math.PI * (f - 62)) / 10) : 0) }, [-0.25, -1]);
      // ---- the soldier: nervous, reaches with both hands in front of his body (near hand leads 3 f), grips from f32,
      // pulls the cat in on "cat", startle take; then squats and heaves it up on "high"
      const rs = armRig(PERS[0], seedOf(10));
      const reach = (lag: number) => backOut((f - 23 - lag) / 9, 1.1);
      const gripL = D(S1, side(C, -0.135)), gripR = D(S1, side(C, 0.135)); // just outside its flanks: the fists show
      const hand = (sd: -1 | 1, grip: [number, number], lag: number): ArmPose => {
        const r0 = rs.rest(sd), k = f >= 32 ? 1 : Math.max(0, reach(lag));
        return { e: [0, 0], h: [lerp(r0[0], grip[0], k), lerp(r0[1], grip[1], k)], hold: "fist", abs: true, front: k > 0.05, len: lerp(1.3, 0.65, k) }; // elbows stay close to the body
      };
      const sLean = (f >= 19 && f < 25 ? -3 * Math.sin((Math.PI * (f - 19)) / 6) : 0) + (f >= 25 && f < 37 ? 3 * smooth((f - 25) / 7) : 0)
        + (f >= 37 && f < 43 ? 3 * (1 - smooth((f - 37) / 6)) : 0) - 6 * smooth((f - 40) / 4) * (1 - smooth((f - 50) / 12));
      P(PERS[0], "p0", 10, S1[0], S1[1], S1[2], { expr: f < 18 ? "neutral" : f < 43 ? "nervous" : f < 56 ? "shock" : f < 116 ? "nervous" : "pained",
        swaps: [18 / FPS, 43 / FPS, 56 / FPS, 116 / FPS], arms: { l: hand(-1, gripL, 0), r: hand(1, gripR, 3) }, facing: -1,
        tilt: sLean, headTilt: -0.4 * sLean, crouch: crouchAt(f) }, [0.25, -1]);
      // ---- outside the tent's open side: the soldiers who saw it, empty-handed, facing the tent (+x). They watch, then
      // burst out laughing in a ripple from the front (@111-121): doubled over, hands on bellies, pointing at our man.
      const Q = HOOK_CROWD;
      const crowd: [number, number][] = [[0.6, -0.55], [0.6, 0.45], [0.75, 1.4], [-0.35, -1.0], [-0.3, 0.0], [-0.25, 0.95], [-0.2, 1.9],
        [-1.3, -0.55], [-1.25, 0.5], [-1.3, 1.5], [-2.3, -1.1], [-2.2, 0.0], [-2.3, 1.0], [-2.25, 2.0], [2.3, 0.6], [1.5, 1.4]]; // the last two stand inside the tent, on the pan between the pair and the crowd
      crowd.forEach(([dx, dz], k) => {
        const i = 200 + k, at = 110 + Math.round(3 * hh(k, 61)) + Math.round(Math.max(0, -dx)), lol = f >= at, g = f - at, kind = k % 4; // skill: a group reacts staggered 2-5 f
        const bend = lol ? (kind === 0 ? 18 : kind === 2 ? 9 : 4) * smooth(g / 5) + rock(f, k, kind === 0 ? 5 : 3) : 0;
        const arms: FrontOpts["arms"] = !lol ? undefined : kind === 1 ? { l: POINT_L(-0.85, -0.25), r: { e: [0.34, 0.4], h: [-0.1, 0.78], hold: "palm", front: true } }
          : kind === 3 ? { l: { e: [-0.4, -0.3], h: [-0.2, -0.75], hold: "open" }, r: { e: [0.4, -0.3], h: [0.2, -0.75], hold: "open" } } : BELLY;
        const sp = k < 14 ? 1.25 : 1; // user: more room between the laughers so arms never cross a neighbour
        P(PERS[k % PERS.length], `cr${k}`, i, Q[0] + dx * (k < 14 ? 1.15 : 1), Y0, Q[2] + dz * sp, { expr: lol ? (kind === 3 ? "grin" : "laugh") : k % 3 ? "smile_closed" : "neutral", swaps: [at / FPS],
          arms, tilt: bend, headTilt: lol ? rock(f, k + 1, 6) : 0, facing: -1 }, [1, -0.15]);
        if (lol && dx > -1 && g > 2) laughAt(out, f, Q[0] + dx * (k < 14 ? 1.15 : 1) - 0.25, 1.95, Q[2] + dz * sp, k, 0.45);
      });
      break;
    }
    case 4: case 5: { // twenty thousand soldiers before a giant fortress, each holding a cat over his shield
      const wide = id === 4;
      // the wide stands the army 18 m closer to the fortress and 26 rows deep (the camp sits behind it)
      ranks(out, cam, t, f, wide ? -12 : 6, wide ? 26 : 6, wide ? 40 : 10, (i) => ({ expr: i % 5 === 2 ? "smug" : i % 2 ? "neutral" : "stern", arms: wide ? catPose(i) : SHIELD_CAT(coatOf(i)) }),
        { aisle: wide ? 1.4 : 0, flags: wide });
      if (wide && stageId() === 2) P(KING, "king", 1, -2.5, 0, -13.8, { expr: "smug", arms: KING_UP(1) });
      if (wide) wallArchers(out, cam, t, f, (i) => ({ expr: i % 5 === 1 ? "smug" : "stern", arms: { l: BOW } }), 90, [], 0); // r10: archers along the whole wall
      if (wide) for (let k = 0; k < 6; k++) P(ARCH[k % 4], `a${k % 4}`, 180 + k, -3.9 + k * 1.55, 14, -58.4, { expr: k % 3 ? "stern" : "smug", arms: { l: BOW } }, [0, 1]); // r10: archers on the gate itself
      break;
    }
    case 104: { // the best archers in the world along the walkway (one draws his bow); the front one turns back, smug
      const A: V3 = [W2 + 0.3, WALL_H, -61.6], B: V3 = [W2 + 1.4, WALL_H, -62.8], turn = f >= 384; // "and they aren't" @386
      wallArchers(out, cam, t, f, (i, x) => (Math.abs(x - (W2 - 0.75)) < 0.7 ? { expr: "stern", arms: BOWDRAWN, facing: 1 } : { expr: i % 4 === 1 ? "smug" : "stern", arms: { l: BOW } }), 8, [A[0], B[0]], W2);
      P(ARCH[1], "a1", 61, A[0], A[1], A[2], { expr: turn ? "smug" : "stern", swaps: [384 / FPS], arms: { l: BOW, r: turn ? { e: [0.3, 0.05], h: [0.5, 0.3], hold: "open" } : undefined } }, turn ? [0.4, 1] : [0, 1]); // r8: the lens is out in front now: everyone faces it
      P(ARCH[2], "a2", 62, B[0], B[1], B[2], { expr: f >= 398 ? "laugh" : "smug", swaps: [398 / FPS], headTilt: f >= 398 ? rock(f, 2) : 0, arms: { l: BOW, r: f >= 398 ? POINT_R(0.7, 0.25) : undefined } }, [-0.4, 1]);
      if (f >= 400) laughAt(out, f, B[0] + 0.55, WALL_H + 2.05, B[2] - 0.1, 0, 0.8);
      ranks(out, cam, t, f, 6, 9, 30, (i) => ({ expr: "neutral", arms: catPose(i) }));
      break;
    }
    case 40: { // r10 the best archers: the arrow (world.ts) rides in slow motion and thunks into the gold @355; a second one
      // into the next target @373. The archers on the wall behind, the shooters lowering their bows; the army far off
      // r11 (user: the arrow "needs to be similar to the gun shooting scene from the reference", ref 15): the shooter is
      // seen whole at full draw; he looses on LOOSE (bow snaps forward, the drawing hand flies back past his ear, a flash at
      // the bow), holds the follow-through, lowers the bow and turns smug after the hit
      const [sx, sy, sz] = SHOOTER, g = f - LOOSE;
      const shArms: FrontOpts["arms"] = g < 0 ? BOWDRAWN : g < 14 ? { l: { e: [-0.34, -0.05], h: [-0.58, -0.06], hold: "bow" }, r: { e: [0.08, -0.12 - 0.06 * spring(g, 8)], h: [0.3 + 0.05 * spring(g, 8), -0.28], hold: "open", sharp: true } }
        : { l: BOW_DOWN };
      P(ARCH[1], "a1", 90, sx, sy, sz, { expr: f >= HIT + 3 ? "smug" : "stern", swaps: [(HIT + 3) / FPS], arms: shArms, tilt: g >= 0 && g < 10 ? -4 * spring(g, 10) : 0, headTilt: g >= 0 && g < 8 ? 3 * spring(g, 8) : 0 }, [0.22, 0.97]);
      if (g >= 0 && g < 6) { const u = q(g / 6, 6), A0 = FLIGHTS[0].L; mark(out, `burst${u}`, 400, 400, (p) => fxBurst(p, u), A0[0], A0[1], A0[2] + 0.05, 0.55 * (1 - 0.4 * u), 0.55 * (1 - 0.4 * u)); }
      wallArchers(out, cam, t, f, (i, x) => {
        if (Math.abs(x - sx) < 0.8) return null;
        return { expr: i % 4 === 1 ? "smug" : "stern", arms: { l: BOW } };
      }, 14, [], W2);
      for (const [k, at] of [[0, HIT]] as const) if (f >= at && f < at + 13) {
        const u = q((f - at) / 13, 13), T = TARGETS[k];
        mark(out, `burst${u}`, 400, 400, (p) => fxBurst(p, u), T[0], T[1], T[2] + 0.12, 1.1 * (1 - 0.5 * u), 1.1 * (1 - 0.5 * u));
        if (f < at + 12) for (let d = 0; d < 3; d++) puff(out, T[0] + (d - 1) * 0.3, T[1] - 0.8, T[2] + 0.2, (f - at) / 12, 0.5);
      }
      void arrowAt;
      ranks(out, cam, t, f, 6, 8, 30, (i) => ({ expr: "neutral", arms: catPose(i) }));
      break;
    }
    case 41: { // r10 "they aren't about to run": the pharaoh on his throne, crook in one hand, stroking the cat on his lap;
      // fan-bearers behind, guards at the columns. The cat purrs with its eyes shut, he smiles down at it, then up at us
      // r11 (user: "the sitting of the pharaoh looks weird, use the horse betting scene"; ref 04 f270): he sits ON the seat's
      // front edge (card 5 cm in front of it), feet flat on the dais carpet, shins hanging long, knees together; the
      // footstool is gone (it hid his feet and cut his legs short); the cat curls on his lap, not at his chest
      const [tx, , tz] = THRONE, foot = WALL_H + 0.42, PZ = tz + 0.5, PH: V3 = [tx, foot, PZ];
      const CAT: V3 = [tx + 0.04, THRONE[1] + 0.05, PZ + 0.08], sweep = 0.09 * Math.sin((f - 386) * 0.2), back: V3 = [CAT[0] - 0.02 + sweep, CAT[1] + 0.3, CAT[2]];
      const look = f >= 425 ? 0 : -0.6;
      P(PHARAOH, "ph", 50, PH[0], PH[1], PH[2], { mode: "sit", seat: 1.12, expr: f >= 425 ? "smug" : "smile_closed", swaps: [425 / FPS], look, headTilt: f < 425 ? 4 : 0,
        arms: { r: { e: [0, 0], h: toCard(cam, PH, back), abs: true, front: true, hold: "stroke", len: 1.1 }, l: { e: [-0.3, 0.3], h: [-0.25, 0.55], hold: "crook", front: true } }, noBlob: true }, [0, 1]);
      cat(out, cam, CAT[0], CAT[1], CAT[2], { coat: 0, pose: "sit", mood: "calm", blink: 1, tilt: 6 * Math.sin((f - 386) * 0.2 - 0.6) }, 0.8, false, 0, true);
      for (const [k, dx] of [[0, -1.35], [1, 1.35]] as const) { // fan-bearers beside the throne (not behind its back), fans swaying out of step
        const sw = 0.06 * Math.sin(f * 0.12 + k * 2);
        P(VILL[k * 2], `v${k * 2}`, 60 + k, tx + dx, WALL_H + 0.22, tz - 0.1, { expr: "neutral", arms: dx < 0 ? { r: { e: [0.3, -0.2], h: [0.35 + sw, -0.55], hold: "fan" } } : { l: { e: [-0.3, -0.2], h: [-0.35 - sw, -0.55], hold: "fan" } } }, [0, 1]);
      }
      for (const dx of [-3.2, 3.2]) P(SPEAR[dx < 0 ? 0 : 1], `sp${dx < 0 ? 0 : 1}`, 70 + (dx < 0 ? 0 : 1), tx + dx, WALL_H, tz + 1.6, { expr: "stern", arms: SPEAR_SHIELD }, [0, 1]);
      break;
    }
    case 42: { // r10 "the world's fluffiest army": he stands at the front of his kiosk, leans out over the parapet and sweeps
      // his arm at the cats below on "world's", laughing at them on "fluffiest"; his lips move on his words; archers grin
      // r10: he rises off the throne onto the front of his dais (the throne, fans and guards behind him: a king, not a man
      // at a wall), leans toward the plain and sweeps his arm at the cat army, which opens up on screen left as the lens arcs
      const PH: V3 = [WX, WALL_H + 0.22, -64.5], lean = -7 * smooth((f - 646) / 10);
      const sweepK = smooth((f - 664) / 22), arm: ArmPose = f < 662 ? { e: [-0.3, 0.3], h: [-0.2, 0.6], hold: "open" } : { e: [-0.45, -0.1 + 0.2 * sweepK], h: [lerp(-0.55, -0.95, sweepK), lerp(-0.45, 0.2, sweepK)], hold: "open", sharp: true };
      P(PHARAOH, "ph", 50, PH[0], PH[1], PH[2], { expr: f >= 674 ? "laugh" : "smug", talk: sayAt(f, 663, 693), swaps: [674 / FPS], tilt: lean - accent(f, [666, 675, 689], 2), headTilt: accent(f, [666, 675, 689], 5),
        arms: { l: arm, r: { e: [0.3, 0.3], h: [0.25, 0.55], hold: "crook", front: true } } }, [-0.5, 1]);
      for (const dx of [-3.2, 3.2]) P(SPEAR[dx < 0 ? 0 : 1], `sp${dx < 0 ? 0 : 1}`, 70 + (dx < 0 ? 0 : 1), THRONE[0] + dx, WALL_H, THRONE[2] + 1.6, { expr: f >= 680 ? "grin" : "stern", arms: SPEAR_SHIELD }, [0, 1]);
      for (const [k, dx] of [[0, -1.35], [1, 1.35]] as const) P(VILL[k * 2], `v${k * 2}`, 60 + k, THRONE[0] + dx, WALL_H + 0.22, THRONE[2] - 0.1, { expr: "neutral", arms: dx < 0 ? { r: { e: [0.3, -0.2], h: [0.35, -0.55], hold: "fan" } } : { l: { e: [-0.3, -0.2], h: [-0.35, -0.55], hold: "fan" } } }, [0, 1]);
      wallArchers(out, cam, t, f, (i, x) => (Math.abs(x - WX) < 5 ? null : { ...laughAct(f, 678 + (i % 4) * 2, i, i % 4), arms: undefined }), 14, [], WX);
      ranks(out, cam, t, f, 6, 8, 30, (i) => ({ expr: "neutral", arms: catPose(i) }));
      break;
    }
    case 105: { // one take: the cat wriggles loose, lands, trots out onto the battlefield and sits there licking its paw
      const free = f >= LOOSE_AT, wr = f >= 464 && f < LOOSE_AT;
      P(PERS[0], "p0", 10, 1.0, 0, 6, { expr: free ? "shock" : wr ? "nervous" : "neutral", arms: free ? { l: { e: [-0.32, 0.25], h: [-0.2, 0.85], hold: "open" }, r: { e: [0.32, 0.25], h: [0.25, 0.9], hold: "open" } }
        : { ...CAT_UP(0, 1), r: { ...CAT_UP(0, 1)!.r!, cat: wr ? { mood: "hiss", kick: q(Math.sin(f * 1.3), 2), tilt: (f >> 1) % 2 ? 10 : -10 } : undefined } }, swaps: [LOOSE_AT / FPS], tilt: wr ? 3 * Math.sin(f * 0.9) : 0 });
      if (wr || (free && f < LOOSE_AT + 6)) mark(out, `motion${(f >> 2) % 2}`, 300, 200, fxMotion, 1.45 + ((f >> 2) % 2) * 0.1, 1.05, 5.9, 0.6, 0.4);
      ranks(out, cam, t, f, 6, 6, 12, (i, r, x) => (Math.abs(x - 1) < 0.6 && r === 0 ? null : { expr: i % 2 ? "neutral" : "stern", arms: catPose(i) }));
      egyptWallArchers(out, cam, t, f, () => ({ expr: "stern", arms: { l: BOW } }));
      if (!free) break;
      const u = clamp01((f - LOOSE_AT) / 12), [wx, , wz] = catWalk(f), [wx1, , wz1] = catWalk(f + 1);
      if (u < 1) cat(out, cam, lerp(1.0, 0.7, u), 0.55 * (1 - u) * (1 - u) + 1.1 * u * (1 - u), lerp(5.6, 4.6, u), { coat: 0, pose: "walk", phase: 0.3, mood: "hiss" });
      else if (f < 496) { cat(out, cam, 0.7, 0, 4.6, { coat: 0, pose: "sit", mood: "calm" }); puff(out, 0.7, -0.12, 4.85, (f - LOOSE_AT - 12) / 10, 0.6); }
      else if (f < 552) {
        // the walk drawing faces screen right: mirror it when the cat's heading points screen left
        cat(out, cam, wx, 0, wz, { coat: 0, pose: "walk", phase: ((f - 496) / 13) % 1 }, 1, (wx1 - wx) * cam.right.x + (wz1 - wz) * cam.right.z < 0);
        if (f % 6 < 3) puff(out, wx, 0, wz + 0.2, (f % 12) / 12, 0.35);
      } else {
        const glance = f >= 578 && f < 590, lick = !glance && ((f - 554) >> 3) % 3 !== 2;
        cat(out, cam, CAT_SIT[0], 0, CAT_SIT[2], { coat: 0, pose: lick ? "lick" : "sit", mood: "smug", look: glance ? -1 : undefined, tilt: glance ? -8 : undefined, blink: lidAt(t, 77) });
      }
      for (let k = 1; k < 14; k++) { const fk = Math.min(f, 552) - k * 4; if (fk < 496) break; const [px, , pz] = catWalk(fk); out.fx.push({ key: "paw", cw: 128, ch: 128, draw: fxPaw, x: px + (k % 2 ? 0.08 : -0.08), y: 0.02, z: pz, w: 0.18, h: 0.18, flat: true, rot: 0 }); }
      break;
    }
    case 61: { // r11 one take: the cat wriggles loose, trots out and licks its paw -> the lens flies to the wall: the
      // archers hold it in, then burst out laughing (ref 07) -> it trucks to the kiosk, the pharaoh mocks the cats and
      // the whole wall laughs with him. One staging for all of it: nobody pops in or out while the lens travels.
      const free = f >= LOOSE_AT, wr = f >= 464 && f < LOOSE_AT;
      P(PERS[0], "p0", 10, 1.0, 0, 6, { expr: free ? "shock" : wr ? "nervous" : "neutral", arms: free ? { l: { e: [-0.32, 0.25], h: [-0.2, 0.85], hold: "open" }, r: { e: [0.32, 0.25], h: [0.25, 0.9], hold: "open" } }
        : { ...CAT_UP(0, 1), r: { ...CAT_UP(0, 1)!.r!, cat: wr ? { mood: "hiss", kick: q(Math.sin(f * 1.3), 2), tilt: (f >> 1) % 2 ? 10 : -10 } : undefined } }, swaps: [LOOSE_AT / FPS], tilt: wr ? 3 * Math.sin(f * 0.9) : 0 });
      if (wr || (free && f < LOOSE_AT + 6)) mark(out, `motion${(f >> 2) % 2}`, 300, 200, fxMotion, 1.45 + ((f >> 2) % 2) * 0.1, 1.05, 5.9, 0.6, 0.4);
      ranks(out, cam, t, f, 6, 8, 30, (i, r, x) => (Math.abs(x - 1) < 0.6 && r === 0 ? null : { expr: i % 2 ? "neutral" : "stern", arms: catPose(i) }));
      if (free) {
        const u = clamp01((f - LOOSE_AT) / 12), [wx, , wz] = catWalk(f), [wx1, , wz1] = catWalk(f + 1);
        if (u < 1) cat(out, cam, lerp(1.0, 0.7, u), 0.55 * (1 - u) * (1 - u) + 1.1 * u * (1 - u), lerp(5.6, 4.6, u), { coat: 0, pose: "walk", phase: 0.3, mood: "hiss" });
        else if (f < 496) { cat(out, cam, 0.7, 0, 4.6, { coat: 0, pose: "sit", mood: "calm" }); puff(out, 0.7, -0.12, 4.85, (f - LOOSE_AT - 12) / 10, 0.6); }
        else if (f < 552) {
          cat(out, cam, wx, 0, wz, { coat: 0, pose: "walk", phase: ((f - 496) / 13) % 1 }, 1, (wx1 - wx) * cam.right.x + (wz1 - wz) * cam.right.z < 0);
          if (f % 6 < 3) puff(out, wx, 0, wz + 0.2, (f % 12) / 12, 0.35);
        } else {
          const glance = f >= 578 && f < 590, lick = !glance && ((f - 554) >> 3) % 3 !== 2;
          cat(out, cam, CAT_SIT[0], 0, CAT_SIT[2], { coat: 0, pose: lick ? "lick" : "sit", mood: "smug", look: glance ? -1 : undefined, tilt: glance ? -8 : undefined, blink: lidAt(t, 77) });
        }
        for (let k = 1; k < 14; k++) { const fk = Math.min(f, 552) - k * 4; if (fk < 496) break; const [px, , pz] = catWalk(fk); out.fx.push({ key: "paw", cw: 128, ch: 128, draw: fxPaw, x: px + (k % 2 ? 0.08 : -0.08), y: 0.02, z: pz, w: 0.18, h: 0.18, flat: true, rot: 0 }); }
      }
      // the wall: one row of archers along the whole stretch; the ones in front of the lens (Lc +- 7 m) hold it in as the
      // lens lands, then burst (staggered 2-5 f); from the pharaoh's joke everyone laughs; nobody stands in his kiosk
      const Lc = -58; // r11: between the bastion at x -65 and the kiosk (x -50): the bastion at -35 hides the other side from the plain
      for (const cx of [-40, 25]) wallArchers(out, cam, t, f, (i, x) => {
        if (Math.abs(x - WX) < 5) return null;
        if (Math.abs(x - Lc) < 4) return { ...laughAct(f, 621 + Math.round(3 * hh(i, 51)) + (i % 3) * 2, i, (i * 3 + 1) % 4, [0.6, 0.85]), face: [0.4, 1] };
        if (f >= 676) return { ...laughAct(f, 678 + (i % 4) * 2, i, i % 4), arms: undefined };
        return { expr: i % 4 === 1 ? "smug" : "stern", arms: { l: BOW } };
      }, cx < 0 ? 26 : 9, [], cx);
      for (const [k, dx] of [[0, -1.0], [1, 0.6], [2, 2.2]] as const) if (f >= 627) laughAt(out, f, Lc + dx + 0.5, WALL_H + 2.15, WALK_Z + 0.3, k, 0.75);
      // the pharaoh at the front of his kiosk (he got up off the throne): smug while the archers laugh, then he leans out,
      // sweeps his arm at the cats on "world's", laughs on "fluffiest"; fans and guards behind him
      const PH: V3 = [WX, WALL_H + 0.22, -64.5], lean = -7 * smooth((f - 650) / 10);
      const sweepK = smooth((f - 664) / 22), arm: ArmPose = f < 662 ? { e: [-0.3, 0.3], h: [-0.2, 0.6], hold: "open" } : { e: [-0.45, -0.1 + 0.2 * sweepK], h: [lerp(-0.55, -0.95, sweepK), lerp(-0.45, 0.2, sweepK)], hold: "open", sharp: true };
      P(PHARAOH, "ph", 50, PH[0], PH[1], PH[2], { expr: f >= 674 ? "laugh" : "smug", talk: sayAt(f, 663, 693), swaps: [646 / FPS, 674 / FPS], tilt: lean - accent(f, [666, 675, 689], 2), headTilt: accent(f, [666, 675, 689], 5),
        arms: { l: arm, r: { e: [0.3, 0.3], h: [0.25, 0.55], hold: "crook", front: true } } }, [-0.5, 1]);
      for (const dx of [-3.2, 3.2]) P(SPEAR[dx < 0 ? 0 : 1], `sp${dx < 0 ? 0 : 1}`, 70 + (dx < 0 ? 0 : 1), THRONE[0] + dx, WALL_H, THRONE[2] + 1.6, { expr: f >= 680 ? "grin" : "stern", arms: SPEAR_SHIELD }, [0, 1]);
      for (const [k, dx] of [[0, -1.35], [1, 1.35]] as const) P(VILL[k * 2], `v${k * 2}`, 60 + k, THRONE[0] + dx, WALL_H + 0.22, THRONE[2] - 0.1, { expr: "neutral", arms: dx < 0 ? { r: { e: [0.3, -0.2], h: [0.35, -0.55], hold: "fan" } } : { l: { e: [-0.3, -0.2], h: [-0.35, -0.55], hold: "fan" } } }, [0, 1]);
      break;
    }
    case 106: { // r10 "Now the archers laugh even harder": held in, then bursting, staggered, whole bodies rocking (ref 07)
      const Lc = WX + 7.5;
      wallArchers(out, cam, t, f, (i, x) => {
        const d = x - Lc;
        if (Math.abs(d) < 7) return { ...laughAct(f, 606 + Math.round(3 * hh(i, 51)) + (i % 3) * 2, i, (i * 3 + 1) % 4, [0.6, 0.85]), face: [1, 0.35] }; // turned 3/4 to the walkway lens
        return { expr: "grin", arms: { l: BOW } };
      }, 14, [], WX + 7);
      for (const [k, dx] of [[0, -0.9], [1, 0.55], [2, 2.0]] as const) if (f >= 612) laughAt(out, f, Lc + dx + 0.5, WALL_H + 2.15, WALK_Z + 0.3, k, 0.75);
      break;
    }
    case 13: { // r10 (user: "soldiers clipping first and spawning weirdly and people going inside the walls"): the column
      // stands ready in the gate passage from the first frame, clear of the swinging leaves (front rank 5 m in), marches
      // from 706 at 2.6 m/s with feet planted, files inside the 9 m opening; nobody is ever placed inside a wall
      const went = gateMarch(f), ph = phaseOf(went, "march"); // r13: doors swing out, the column marches out on "gates"
      for (let r = 0; r < 26; r++) for (const x of [-2.6, -0.9, 0.9, 2.6]) { // r11: a longer column ("increase the army")
        const z = GATE_FRONT - r * 1.5 + went, i = r * 4 + Math.round((x + 2.6) / 1.7);
        const sp = r < 4, marching = f >= 720;
        P(sp ? SPEAR[i % 4] : ARCH[i % 4], sp ? `sp${i % 4}` : `a${i % 4}`, 300 + i, x + (hh(i, 3) - 0.5) * 0.12, 0, z, { expr: i % 3 ? "stern" : "smug", mode: marching ? "march" : "stand",
          phase: (ph + (i % 2) * 0.5) % 1, arms: sp ? SPEAR_SHIELD : { l: BOW }, noBlob: z < -66 }, [0, 1]);
      }
      for (let k = 0; k < 4; k++) if (f >= 728) puff(out, -2.6 + k * 1.75, 0, GATE_FRONT + 0.8 + went, ((f + k * 4) % 14) / 14, 0.6);
      wallArchers(out, cam, t, f, () => ({ expr: "stern", arms: { l: BOW } }), 40, [], 0);
      break;
    }
    case 108: { // r10 the king walks his cats right up to the front line, toward a lens backing away at his speed (ref 13
      // f480-550): front 3/4, knees bending, body rocking, feet planted (phase from metres walked); his army marches behind
      const fr = pFront(Math.max(f, 758)), went = -11.5 - fr + 6, walking = f < 835, ph = phaseOf(went, "march");
      ranks(out, cam, t, f, fr, 9, 24, (i) => ({ expr: i % 3 ? "neutral" : "smug", arms: catPose(i), mode: walking ? "march" : "stand", phase: (ph + (i % 2) * 0.5) % 1 }), { cull: 4.5 }); // the crane rises out of the ranks
      const tap = f >= 845 ? Math.max(0, Math.sin(((f - 845) * Math.PI) / 5)) : 0;
      P(KING, "king", 1, 0, 0, fr - 1.0, { expr: f >= 842 ? "smug" : "smile_closed", swaps: [842 / FPS], arms: CAT_UP(0, 0), mode: walking ? "march" : "stand", phase: ph, tap }, [0, -1]);
      egLine(out, cam, t, f, (i) => ({ expr: i % 4 === 1 ? "nervous" : "stern", arms: { l: BOW } }), 34, [], 3);
      break;
    }
    case 109: { // one take: sunrise; one archer drops his bow, then another, then the whole line; the pharaoh runs down it
      // screaming for everyone to shoot (bows on the sand, nobody picks one up); one archer yells back "hey, you shoot first"
      const A1 = 0.5, A2 = -1.0, A3: V3 = [9.9, 0, -34.4]; // r9: he steps out in front of the line // on the line's 1.5 m grid (egLine x = -34 + 1.5 k)
      if (f < 905) mark(out, "rays", 512, 512, fxRays, 0, 16, -78, 90, 90, true);
      const px = f < 1010 ? -6 : f < 1102 ? runX(f) : 8.7, pz = f < 1095 ? -33.6 : lerp(-33.6, -33.0, (f - 1095) / 12); // r12: he stops BETWEEN the two who argue (was 2 m behind them)
      const open: FrontOpts["arms"] = { l: { e: [-0.28, 0.42], h: [-0.2, 0.9], hold: "open" } };
      egLine(out, cam, t, f, (i, x, row) => {
        const z = EG_ROWS[row];
        if (row === 0 && (Math.abs(x - A3[0]) < 0.5 || Math.abs(x - 8.0) < 0.5)) return null; // r11: the two who argue are placed below (they walk out)
        if (f >= 1010) { bowFx(out, x - 0.25, 0, z, 1, (hh(i, 5) - 0.5) * 1.2); return { expr: i % 3 ? "nervous" : "smile_closed", arms: open, look: x < px ? 1 : -1 }; }
        if (row === 0 && Math.abs(x - A1) < 0.4) return { expr: f >= DROP1 - L ? "nervous" : "stern", arms: dropBow(out, f, DROP1, x, z, i, true), swaps: [DROP1 / FPS] };
        if (row === 0 && Math.abs(x - A2) < 0.4) {
          const peek = f >= 940 && f < 946; // glances at the first bow on the sand, then back at the cats
          return { expr: f >= DROP2 - L ? "nervous" : "stern", look: peek ? 1 : 0, headTilt: peek ? 6 : 0, arms: dropBow(out, f, DROP2, x, z, i, true), swaps: [DROP2 / FPS] };
        }
        const at = DROP_ALL + Math.round((30 - x) * 0.35) + row * 2, after = f >= at - L;
        if (row === 0 && Math.abs(x - 5.0) < 0.4 && f >= DROP_ALL + 4) return { expr: "pained", arms: EYES_COVER };
        return { expr: after ? (i % 2 ? "nervous" : "smile_closed") : "stern", arms: dropBow(out, f, at, x, z, i, row === 0 && i % 2 === 0), look: after && i % 3 === 0 ? (i % 2 ? 1 : -1) : 0 };
      }, 46, [], 6); // r11 (user: "increase the army of the egypt"): 6 rows, 92 m wide
      // r10 (user: "it should actually be a scene between two soldiers arguing since the pharaoh is angry and telling them to
      // shoot"): from shot 17 two archers stand face to face in front of the line, the pharaoh behind them still yelling.
      // B snaps "hey, you shoot first" at A (lips on the quote, head bobs on "hey" / "shoot", a finger jab on "you" and
      // "first"); A recoils (startle take), points at himself ("me?"), shakes his head and points back
      // r11: one take, so the two who argue WALK out of the line in front of the lens (no pop): B from 1068, A from 1080
      const bw = clamp01((f - 1068) / 52), aw = clamp01((f - 1080) / 44), argue = f >= 1104;
      const B: V3 = [lerp(A3[0], 9.95, bw), 0, lerp(-36, -31.8, bw)], AA: V3 = [8.0 + 0.55 * smooth((f - 1112) / 10), 0, lerp(-36, -31.7, aw)];
      const OPEN_L: ArmPose = { e: [-0.3, 0.3], h: [-0.3, 0.62], hold: "open" };
      const lineAt = DROP_ALL + Math.round((30 - A3[0]) * 0.35), lineA = DROP_ALL + Math.round((30 - 8.0) * 0.35);
      if (!argue) {
        const wB = bw > 0 && bw < 1, wA = aw > 0 && aw < 1;
        P(ARCH[2], "a2", 260, B[0], 0, B[2], { expr: wB ? "annoyed" : f >= lineAt - L ? "nervous" : "stern", swaps: [(lineAt - L) / FPS, 1068 / FPS], mode: wB ? "march" : "stand", phase: phaseOf(4.2 * bw, "march"),
          arms: f < 1010 ? dropBow(out, f, lineAt, A3[0], -36, 260) : open }, wB ? [0, 1] : [0, 1]);
        P(ARCH[0], "a0", 261, AA[0], 0, AA[2], { expr: wA ? "nervous" : f >= lineA - L ? "nervous" : "stern", swaps: [(lineA - L) / FPS], mode: wA ? "march" : "stand", phase: phaseOf(4.3 * aw, "march"),
          arms: f < 1010 ? dropBow(out, f, lineA, 8.0, -36, 261) : open }, [0, 1]);
      } else {
        // B snaps "hey, you shoot first" at A (lips on the quote, head bobs on "hey" / "shoot", a finger jab on "you" and
        // "first"); A recoils (startle take), points at himself ("me?"), shakes his head and points back
        const jab = f >= 1152 && f < 1172 ? ((f - 1152) % 14 < 8 ? 1 : 0.8) : 0, bAcc = accent(f, [1148, 1159], 6);
        P(ARCH[2], "a2", 260, B[0], 0, B[2], { expr: f >= 1127 ? "angry" : f >= 1112 ? "annoyed" : "stern", talk: sayAt(f, 1147, 1176), swaps: [1112 / FPS, 1127 / FPS],
          headTilt: -bAcc, tilt: jab ? -5 : accent(f, [1148], 3), look: f >= 1121 ? -1 : 0,
          arms: { l: jab ? POINT_L(-0.9 * jab, -0.02) : OPEN_L, r: f >= 1146 ? { e: [0.35, 0.1], h: [0.45, 0.35], hold: "palm" } : undefined } }, [-1, 0.35]);
        const tk = take(f - 1150), shake = f >= 1166 ? (((f - 1166) >> 2) % 2 ? 6 : -6) : 0;
        P(ARCH[0], "a0", 261, AA[0], 0, AA[2], { expr: f >= 1166 ? "annoyed" : f >= 1150 ? "shock" : f >= 1118 ? "nervous" : "stern", swaps: [1118 / FPS, 1150 / FPS, 1166 / FPS],
          tilt: 7 * tk - 3, headTilt: shake, look: f >= 1118 ? 1 : 0,
          arms: f >= 1166 ? { r: POINT_R(0.9, -0.02), l: OPEN_L } : f >= 1157 ? { r: { e: [0.3, 0.2], h: [-0.05, 0.45], hold: "point", front: true }, l: OPEN_L } : { l: OPEN_L } }, [1, 0.35]);
        if (f >= 1150) mark(out, "angry", 200, 200, fxAngry, B[0] + 0.15, 2.15, B[2] + 0.05, 0.3, 0.3);
        if (f >= 1152 && f < 1166) mark(out, "surprise", 300, 300, fxSurprise, AA[0] - 0.15, 2.2 + 0.03 * tk, AA[2] + 0.05, 0.36, 0.36);
      }
      if (f >= 1010 && f < 1102) {
        // r10: a real run toward the backing lens (front 3/4, airborne strides, pumping arms + flailing on the shout), feet
        // planted by distance; no side-on run
        const fl = Math.sin(f * 0.55), ph = phaseOf(px + 6, "run");
        P(PHARAOH, "ph", 50, px, 0, pz, { expr: "yell", talk: sayAt(f, 1060, 1106), mode: "run", phase: ph,
          arms: f >= 1060 ? { l: { e: [-0.42, -0.35 - 0.1 * fl], h: [-0.55, -0.95 - 0.2 * fl], hold: "open" }, r: { e: [0.42, -0.35 + 0.1 * fl], h: [0.55, -0.95 + 0.2 * fl], hold: "open" } } : undefined }, [1, 0]);
        if (f % 6 < 3) puff(out, px - 0.5, 0, pz + 0.2, (f % 12) / 12, 0.6);
      } else if (f >= 1102) { // behind the two archers: still yelling at them to shoot, both arms up, stamping
        // r14 (user: "hierarchy issue"): he stamps two steps back toward the line, out of the gap between the two who argue
        const fl = Math.sin(f * 0.5), k2 = smooth((f - 1102) / 14), back = f < 1116;
        P(PHARAOH, "ph", 50, lerp(8.7, 7.9, k2), 0, lerp(-33.0, -35.0, k2), { expr: f >= 1164 ? "shock" : "yell", swaps: [1164 / FPS], tilt: 3 * fl,
          mode: back ? "march" : "stand", phase: phaseOf(2.2 * k2, "march"),
          arms: { l: { e: [-0.42, -0.35 - 0.1 * fl], h: [-0.55, -0.95 - 0.2 * fl], hold: "fist" }, r: { e: [0.42, -0.35 + 0.1 * fl], h: [0.55, -0.95 + 0.2 * fl], hold: "fist" } } }, [0, 1]);
      } else P(PHARAOH, "ph", 50, px, 0, pz, f < 1010
        ? { expr: f >= DROP_ALL ? "shock" : "smug", swaps: [DROP_ALL / FPS], arms: f >= DROP_ALL ? HANDS_UP : undefined }
        : { expr: "yell", arms: { r: { e: [0.3, -0.2], h: [0.35, -0.65], hold: "fist", sharp: true } } }, f < 1010 ? [0.3, 1] : [0.9, 0.35]);
      break;
    }
    case 22: { // the little one's face: a tiny orange kitten up over a shield, head tilt, blink, a small open mouth, "?"
      { // r8: a small kitten held at his chest (big cute eyes, coat 10+), it tilts its head and blinks on "face"
        const tilt = f >= 1192 && f < 1206 ? 12 : 0, beat = f >= 1198 && f < 1201 ? 1 : 0;
        P(PERS[3], "p3", 20, 0, 0, -16, { expr: "smile_closed", arms: { l: { e: [-0.3, 0.35], h: [0, 0], front: true },
          r: { e: [0.3, 0.35], h: [-0.15, 0.62], hold: "cat", coat: 10, front: true, size: 0.85, cat: { tilt, blink: beat ? 1 : f >= 1197 && f < 1202 ? 0.5 : 0, look: 0, mood: "cute" } } } }); }
      ranks(out, cam, t, f, -16, 8, 30, (i, r, x) => (r === 0 && Math.abs(x) < 0.7 ? null : { expr: i % 4 === 1 ? "smug" : "neutral", arms: catPose(i) }));
      if (f >= 1188) mark(out, "question", 200, 300, fxQuestion, -0.22, 0.9 + 0.02 * Math.sin(f * 0.3), -16.3, 0.13, 0.2);
      break;
    }
    case 23: { // r10 (user: "weird pushing, weird chariot, jump cuts"): two archers lean into his back and walk him to the
      // chariot, feet stepping by distance (no sliding); he digs in, leaning back, arms flailing; the chariot (a pair of
      // horses, box open toward him) stands in frame the whole take; he is bundled in behind the box's front on "chariot"
      const x = Math.max(shoveX(f), CHARIOT[0] + 0.45), inCar = f >= 1288, went = -x, ph = phaseOf(went, "stroll"), fl = Math.sin(f * 0.6);
      egLine(out, cam, t, f, (i, xx, row) => (row === 0 && xx < 4 && xx > -9 ? null : { expr: i % 3 === 0 ? "shock" : "nervous", look: xx > x ? -1 : 1, arms: i % 5 === 2 ? EYES_COVER : undefined }), 22, [], 5);
      chariot(out, cam, CHARIOT[0] - 0.4, CHARIOT[2] - 0.3, 0, 0, true);
      P(ARCH[3], "a3", 276, CHARIOT[0] - 1.6, 0.45, CHARIOT[2] - 0.55, { expr: "nervous" }, [1, 0.3]); // the driver in the box
      if (inCar) P(PHARAOH, "ph", 50, CHARIOT[0] + 0.5, 0.45, CHARIOT[2] - 0.55, { expr: "dazed", headTilt: 6 * Math.sin((f - 1288) * 0.4) * Math.exp(-(f - 1288) / 10) }, [1, 0.3]);
      // he faces his archers, yelling, and stumbles BACKWARD as they push him by the chest (reverse step cycle)
      else P(PHARAOH, "ph", 50, x, 0, -34.3, { expr: "angry", talk: f % 8 < 4 ? 2 : 1, tilt: -8 - 3 * fl, mode: f >= 1220 ? "stroll" : "stand", phase: phaseOf(-went, "stroll"),
        arms: { l: { e: [-0.42, -0.35], h: [-0.55, -0.95 - 0.15 * fl], hold: "open" }, r: { e: [0.42, -0.3], h: [0.6, -0.8 + 0.15 * fl], hold: "open" } } }, [1, 0.25]);
      if (!inCar) for (const [k, dx] of [[0, 0.85], [1, 1.6]] as const)
        P(ARCH[k + 1], `a${k + 1}`, 270 + k, x + dx, 0, -34.45 - k * 0.5, { expr: "stern", mode: f >= 1220 ? "march" : "stand", phase: (phaseOf(went, "march", 0.75) + k * 0.5) % 1, stride: 0.75, tilt: -11,
          arms: { l: { e: [-0.42, 0.05], h: [-0.82, 0.08], hold: "palm" }, r: { e: [-0.1, 0.25], h: [-0.62, 0.2], hold: "palm", front: true } } }, [-1, 0.25]);
      if (f >= 1284 && f < 1300) puff(out, CHARIOT[0] + 0.3, 0.2, CHARIOT[2], (f - 1284) / 16, 1.6);
      break;
    }
    case 24: { // r10: by sunset the Egyptian army runs for the gate, seen from behind (back-view run, feet by distance);
      // bows on the sand near the lens; the pharaoh's chariot first through the gate
      for (let i = 0; i < 176; i++) {
        const lane = (i % 16) - 7.5, d = ((f - 1293 - hh(i, 2) * 30) / FPS) * 6.2, z = -38 - d - Math.floor(i / 16) * 1.1, x = lane * 1.5 + (hh(i) - 0.5) * 0.8; // start 5 m+ off the lens
        if (z < -59) continue;
        P(i % 3 ? ARCH[i % 4] : SPEAR[i % 4], i % 3 ? `a${i % 4}` : `sp${i % 4}`, 400 + i, x, 0, z, { expr: i % 3 ? "shock" : "nervous", mode: "run", phase: phaseOf(d + hh(i, 3) * 2, "run"), arms: undefined }, [0, -1]);
        if (i % 3 === 0) puff(out, x, 0, z + 0.6, ((f + i * 5) % 14) / 14, 0.7);
      }
      for (let k = 0; k < 12; k++) bowFx(out, -8 + k * 1.5, 0, -35 - (k % 3) * 0.9, 1, k); // r10b: off the gliding lens
      chariot(out, cam, CHARIOT[0], lerp(-40, -56, (f - 1292) / 55), ((f / FPS) * 2) % 1, 1);
      break;
    }
    case 25: { // the king hasn't lost a single man: he turns to us, cat held high; his men laugh, the runners far behind
      for (let i = 0; i < 12; i++) { const ph2 = ((f / FPS) * 3.4 + hh(i, 3)) % 1, z = -46 - i * 0.9 - ((f - 1347) / FPS) * 3, x = -9 + i * 1.6;
        P(ARCH[i % 4], `a${i % 4}`, 420 + i, x, 0, z, { expr: "shock", mode: "run", phase: ph2 }, [0, -1]); }
      for (let k = 0; k < 8; k++) bowFx(out, -6 + k * 1.6, 0, -36.5 - (k % 3) * 0.8, 1, k);
      P(KING, "king", 1, 0, 0, -19.5, { expr: f >= 1374 ? "laugh" : "grin", swaps: [1374 / FPS], tilt: f >= 1376 ? 3 * Math.sin((f - 1376) * 0.45) : 0, headTilt: f >= 1376 ? rock(f, 1, 5) : 0, arms: { r: { e: [0.3, 0.35], h: [0.3, 0.55], hold: "cat1", coat: 0 }, l: { e: [-0.45, -0.05], h: [-0.88, -0.22], hold: "open" } } }, [0, -1]); // r8: cat at his side, the other hand presents his men
      P(PERS[1], "p1", 2, -1.3, 0, -18.4, { expr: "laugh", arms: CAT_UP(3, 1), headTilt: rock(f, 2, 4) }, [0.3, -1]);
      P(PERS[2], "p2", 3, 1.5, 0, -18.1, { expr: "grin", arms: CAT_UP(1, 1) }, [-0.3, -1]);
      ranks(out, cam, t, f, -14, 6, 16, (i) => ({ expr: i % 3 ? "laugh" : "grin", arms: catPose(i), headTilt: rock(f, i, 4) }));
      break;
    }
    case 26: case 27: case 28: { // the temple court of Bastet: people walking in, a woman carrying her cat, the goddess, kneelers
      const [tx, , tz] = TEMPLE, ph = ((f / FPS) * 1.6) % 1;
      const walk = (i: number, x: number, z0: number, o: Outfit, key: string, arms?: FrontOpts["arms"]) => P(o, key, 600 + i, tx + x, FLOOR_T, tz + z0 - ((f - 1400) / FPS) * 1.1, { expr: "smile_closed", mode: "stroll", phase: (ph + i * 0.37) % 1, arms }, [0, -1]);
      // the walkers keep to the aisle between the two pools (|x| < 2.3): the papyrus clumps on the corners hid their faces
      walk(0, -0.9, 12, VILL[1], "v1", CAT_UP(0, 0));
      walk(1, 1.0, 9, VILL[0], "v0"); walk(2, -1.4, 5, VILL[2], "v2"); walk(3, 1.5, 15, VILL[3], "v3");
      // kneelers in the adoration pose (knees down, arms raised to the goddess), in profile toward her; they bow on a slow
      // staggered beat. Back views of sitting bodies read as eggs (user 2026-11-03: "kneeling looks weird")
      // (the standing white-robed offering bearer read as an egg from behind: verifier 2; she is a fourth kneeler now)
      for (const [i, dx, dz] of [[0, 0.12, -16.6], [1, -0.83, -15.78], [2, 1.08, -17.41], [3, 2.03, -18.2]] as const) { // a diagonal across the lens (in a row their heads touched)
        const bow = q(0.5 - 0.5 * Math.cos(clamp01((f - 1452 - i * 4) / 18) * Math.PI), 6);
        const o = i === 1 ? PRIEST : VILL[i === 3 ? 0 : i]; // kilted outfits: the kneel pose draws kilts, not dresses
        P(o, i === 1 ? "priest" : `v${i === 3 ? 0 : i}`, 620 + i, tx + dx, FLOOR_T, tz + dz,
          { expr: "smile_closed", forceSide: true, side: { mode: "kneel", pose: bow, expr: "smile_closed" } }, [-dx * 0.25, -1]);
      }
      P(PRIEST, "priest", 630, tx - 2.0, FLOOR_T, tz - 18.0, { expr: "smile_closed", arms: { l: { e: [-0.3, -0.2], h: [-0.1, -0.5], hold: "palm" }, r: { e: [0.3, -0.2], h: [0.1, -0.5], hold: "palm" } } }, [0.8, -1]);
      const cats: [number, number, number, CatOpts][] = [[-2.6, 0, -16.4, { coat: 0, pose: "sit" }], [4.6, 0, -15.4, { coat: 1, pose: "lick" }], [-5.2, 0, -12, { coat: 3, pose: "sit" }],
        [5.4, 0, -6, { coat: 4, pose: "sit", mood: "smug" }], [-2.5, 0, -3, { coat: 2, pose: "lick" }], [2.8, 0, 1, { coat: 0, pose: "sit", mood: "smug" }], [0.6, 0, 6, { coat: 3, pose: "sit" }]];
      cats.forEach(([dx, dy, dz, o], i) => cat(out, cam, tx + dx, dy + FLOOR_T, tz + dz, { ...o, blink: lidAt(t, 700 + i) }, 1));
      break;
    }
    case 29: { // r10 (user: "glitches and spawning issues"; "real killing"): one staging for both takes, everyone placed
      // from the first frame. A man walks up the street at the lens with a basket on his head, whistling; his foot comes
      // down on the cat's tail at TRIP; the cat arches and hisses; the basket falls; the street turns on him. The crowd
      // drags him out (1545-1572) and beats him with clubs (1576-1590): he drops dead, X eyes, under the dust (ancient
      // account: Diodorus, the mob killed a man who had killed a cat, c. 60 BC)
      const [sx, , sz] = STREET, tripped = f >= TRIP, catZ = sz - 3.6, tailZ = catZ - 0.38, hipZ = tailZ - 0.4;
      const u0 = clamp01((f - TRIP) / 8), hop = tripped ? 0.2 * Math.sin(u0 * Math.PI) : 0;
      const cz = catZ + (tripped ? 0.3 * smooth(u0) : 0), fwd = (dz: number) => dz * cam.right.z < 0; // cat drawings face screen right
      if (f < 1560) cat(out, cam, sx - 0.1, hop + FLOOR_S, cz, tripped ? { coat: 0, pose: "arch", mood: "hiss" } : { coat: 0, pose: "walk", phase: 0.15, tailDown: true, mood: "calm" }, 1.2, tripped ? fwd(-1) : fwd(1));
      if (tripped && f < TRIP + 24) mark(out, "surprise", 300, 300, fxSurprise, sx - 0.05, 0.85 + hop, cz + 0.05, 0.5, 0.5);
      const drag = clamp01((f - 1545) / 27), mz = lerp(hipZ, hipZ - 2.4, drag), mx = sx + lerp(-0.3, 0.5, drag);
      const beat0 = 1576, dead = 1588, beating = f >= beat0, fallK = smooth((f - dead) / 6);
      // the victim
      if (!tripped) {
        const z = hipZ - (1.6 * (TRIP - f)) / FPS, went = (1.6 * (f - 1470)) / FPS, wph = phaseOf(went, "stroll");
        P(VILL[0], "v0", 800, sx - 0.3, FLOOR_S, z, { expr: "whistle", mode: "stroll", phase: wph, look: -0.5 }, [0, 1]);
        mark(out, "basket", 300, 220, fxBasket, sx - 0.3, 1.9 + 0.02 * Math.cos(4 * Math.PI * wph), z + 0.04, 0.5, 0.37);
      } else if (f < dead) {
        const tk = take(f - TRIP), trem = f >= TRIP + 10 ? (f % 2 ? 1.5 : -1.5) : 0, hit = beating && ((f - beat0) % 6) < 2;
        // r11 (user: "the angry crowd dragging looks still weird"): while dragged he leans back against the pull, knees
        // bent, both arms stretched out to the two men who hold his wrists, heels ploughing dust; he struggles (head shakes)
        const dragging = drag > 0 && drag < 1, held = f >= 1540 && !beating;
        P(VILL[0], "v0", 800, mx - 0.3 * (1 - drag), FLOOR_S, mz, { expr: beating ? "pained" : held ? "yell" : "shock", tilt: (beating ? (hit ? 10 : 4) : held ? 6 * Math.sin(f * 0.5) : -8 * tk) + trem,
          headTilt: -trem + (hit ? -6 : 0) + (held ? 7 * Math.sin(f * 0.9) : 0), crouch: beating ? 0.25 : held ? 0.35 : 0,
          arms: beating ? { l: { e: [-0.32, -0.4], h: [0.05, -0.9], hold: "open" }, r: { e: [0.32, -0.4], h: [-0.05, -0.92], hold: "open" } }
            : held ? { l: { e: [-0.5, -0.08], h: [-0.98, -0.18], hold: "fist", sharp: true }, r: { e: [0.5, -0.08], h: [0.98, -0.18], hold: "fist", sharp: true } }
            : { l: { e: [-0.4, -0.3], h: [-0.7, -0.6], hold: "open" }, r: { e: [0.4, -0.3], h: [0.7, -0.6], hold: "open" } } }, [0.4, 1]);
        if (dragging && f % 8 < 2) for (const sd of [-1, 1]) puff(out, mx - 0.3 * (1 - drag) + sd * 0.12, 0, mz + 0.15, ((f + (sd > 0 ? 4 : 0)) % 12) / 12, 0.45);
      } else { // he drops: the card falls flat over 6 f (pivot at the feet), X eyes, never gets up
        P(VILL[0], "v0", 800, mx, FLOOR_S + 0.02, mz, { expr: "dead", mode: "fall" }, [0.4, 1]);
        out.places[out.places.length - 1].roll = (Math.PI / 2) * 0.96 * fallK;
      }
      if (tripped) {
        const fall = clamp01((f - TRIP) / 9);
        if (fall < 1) mark(out, `basketFall${q(fall, 9)}`, 300, 220, fxBasket, sx - 0.2, lerp(1.9, 0.25, fall * fall), hipZ + 0.35 * fall, 0.5, 0.37);
        else mark(out, "basketDrop", 300, 200, fxBasketDropped, sx - 0.15, 0.22, hipZ + 0.5, 0.66, 0.44);
      }
      // the street: bystanders from the first frame (they turn and close in after TRIP), the two grabbers, the club men
      const gk = easeOut((f - 1526) / 30);
      const crowd: [number, number][] = [[-2.0, -0.6], [2.0, -0.8], [-0.8, -2.0], [1.0, -2.2], [-1.7, -3.3], [1.7, -3.5], [0, -4.2]];
      crowd.forEach(([dx0, dz0], i) => {
        const k = easeOut((f - 1525 - 2 - 3 * hh(i, 61)) / 30), dx = dx0 * 1.15, dz = dz0 * 1.6 - 9.5 * (1 - k), moving = k > 0 && k < 1;
        const club = beating && i < 4, ck = i < 4 ? smooth((f - (beat0 - 12)) / 12) : 0, stepping = ck > 0 && ck < 1;
        const up = club ? ((f - beat0 + i * 3) % 6) < 3 : false, sh = ((f + i * 3) >> 2) % 2 ? 0.12 : 0;
        const arms: FrontOpts["arms"] = club ? (dx < 0 ? { r: up ? { e: [0.3, -0.45], h: [0.15, -1.0], hold: "club", sharp: true } : { e: [0.42, -0.1], h: [0.75, 0.15], hold: "club", sharp: true } }
          : { l: up ? { e: [-0.3, -0.45], h: [-0.15, -1.0], hold: "club", sharp: true } : { e: [-0.42, -0.1], h: [-0.75, 0.15], hold: "club", sharp: true } })
          : !tripped ? undefined : i % 2 === 0 ? (dx < 0 ? { r: POINT_R(0.75 + sh, -0.2) } : { l: POINT_L(-0.75 - sh, -0.2) }) : { l: { e: [-0.32, -0.3], h: [-0.25, -0.85 - sh], hold: "fist", sharp: true }, r: { e: [0.32, -0.3], h: [0.25, -0.73 + sh], hold: "fist", sharp: true } };
        const cx = lerp(mx + dx, mx + (dx < 0 ? -0.95 : 0.95) * (i < 2 ? 1 : 1.3), ck), czz = lerp(mz + dz, mz - (i < 2 ? 0.3 : 0.8), ck); // r11: they step in, behind him
        P(VILL[(i + 1) % 4], `v${(i + 1) % 4}`, 813 + i, cx, FLOOR_S, czz, { expr: tripped ? "angry" : "neutral", swaps: [(TRIP + 2 + i * 2) / FPS], tilt: club ? (up ? 4 : -8) * Math.sign(dx) : 0,
          mode: moving || stepping ? "march" : "stand", phase: phaseOf(9.5 * k + drag * 2.4 + 1.2 * ck, "march"), arms: stepping ? (dx < 0 ? { r: { e: [0.42, -0.1], h: [0.75, 0.15], hold: "club", sharp: true } } : { l: { e: [-0.42, -0.1], h: [-0.75, 0.15], hold: "club", sharp: true } }) : arms },
          tripped ? [mx - cx, mz - czz] : [i % 2 ? -0.4 : 0.4, 1]);
      });
      for (const [k, dx] of [[0, -0.82], [1, 0.78]] as const) { // the grabbers walk up behind the crowd and take his arms
        const gc = 4.5 * (1 - gk), gx = mx + dx * 1.15, gz = mz - 0.35 - k * 0.4 - gc, mv = gk > 0 && gk < 1;
        const pull = drag > 0 && f < beat0 - 4, hold = tripped && gk > 0.9 && f < beat0 - 4, ox = f >= beat0 - 4 ? dx * 0.6 * smooth((f - beat0 + 4) / 10) : 0;
        P(VILL[k + 2], `v${k + 2}`, 811 + k, gx + ox, FLOOR_S, gz, { expr: tripped ? "angry" : "neutral", arms: hold ? { [k ? "l" : "r"]: k ? GRAB_L : GRAB_R } as FrontOpts["arms"] : undefined,
          mode: mv || (drag > 0 && drag < 1) ? "march" : "stand", phase: phaseOf(4.5 * gk + drag * 2.4, "march"), tilt: pull ? (k ? -14 : 14) : 0 }, [-dx, 1]);
      }
      if (beating && f < dead + 4) for (let n = 0; n < 3; n++) { const at = beat0 + n * 6 + 2; if (f >= at && f < at + 6) { const uu = q((f - at) / 6, 6); mark(out, `stars${uu}`, 420, 220, (p) => fxStars(p, uu), mx + (n - 1) * 0.25, 1.75, mz + 0.3, 0.8, 0.42); } }
      for (let k = 0; k < 3; k++) if (f >= dead - 2) puff(out, mx + (k - 1) * 0.5, 0.05, mz - 0.3, (f - dead + 2 + k) / 12, 0.9); // the dust behind him
      for (const [i, dx, dz] of [[0, 2.2, -10.5], [1, 2.4, -8.2], [2, -1.0, -10.4], [3, -2.2, -9.2]] as const)
        P(VILL[(i + 1) % 4], `v${(i + 1) % 4}`, 820 + i, sx + dx, FLOOR_S, sz + dz, { expr: f >= 1530 ? "angry" : tripped ? "shock" : "neutral", swaps: [(TRIP + 2 + i * 2) / FPS] }, tripped ? [-0.3 - dx, hipZ - sz - dz] : [i % 2 ? -0.4 : 0.4, 1]);
      break;
    }
    case 115: { // r11 (user: "1 cat = no body can shoot needs a re-work concept"): ONE soldier, ONE archer. The archer draws
      // on him; on "cat" the soldier lifts his cat up in front of him, grinning; the archer freezes, his aim trembles; on
      // "nobody" he lowers the bow, and so do the archers behind him. Then (same take) the whole front rank of cats, then
      // the battlements: the Egyptians can only watch
      const EA: V3 = [-1.15, 0, -19.0], PS: V3 = [0.55, 0, -18.7]; // r11b: side-on across the lens, the cat army behind them
      const lift = smooth((f - 1606) / 7) * (1 - smooth((f - 1652) / 10)), low = f >= 1645 - L;
      const tk = take(f - 1613), trem = f >= 1616 && !low ? ((f >> 1) % 2 ? 1.6 : -1.6) : 0;
      P(ARCH[1], "a1", 30, EA[0], 0, EA[2], { expr: low ? (f >= 1664 ? "annoyed" : "pained") : f >= 1613 ? "shock" : "stern", swaps: [1613 / FPS, (1645 - L) / FPS, 1664 / FPS],
        tilt: low ? -4 * smooth((f - 1645) / 8) : 3 * (tk ? tk - 1 : 0) + trem, headTilt: low ? 4 : 0,
        arms: low ? { l: BOW_DOWN } : BOWDRAWN }, [1, 0]);
      for (const [k, dx, dz] of ([] as [number, number, number][])) { // r11b: one archer only (verifier: a flat line-up)
        const lk = f >= 1648 + k * 3;
        P(ARCH[(k + 2) % 4], `a${(k + 2) % 4}`, 31 + k, dx, 0, dz, { expr: lk ? "nervous" : "stern", swaps: [(1648 + k * 3) / FPS], arms: lk ? { l: BOW_DOWN } : BOWDRAWN }, [1, 0]);
      }
      P(PERS[4], "p4", 40, PS[0], 0, PS[2], { expr: f >= 1606 ? "grin" : "smug", swaps: [1606 / FPS], tilt: -3 * lift, headTilt: 5 * lift + accent(f, [1610], 5),
        arms: { l: { e: [-0.3, 0.35], h: [0, 0], front: true }, r: { e: [0.3, 0.35 - 0.3 * lift], h: [-0.2, lerp(0.62, 0.12, lift)], hold: "cat", coat: 0, front: true, size: 1.1 } } }, [-1, 0]);
      // the cat army: the front rank at z -16, cats up, heads bob on "20,000" and "biggest"
      ranks(out, cam, t, f, -16, 22, 40, (i) => ({ expr: i % 3 ? "smug" : "grin", arms: i % 2 ? SHIELD_CAT(coatOf(i)) : CAT_UP(coatOf(i)), headTilt: accent(f, [1678, 1706], 4) }),
        { aisle: 1.4, flags: true });
      // the battlements: the archers dazed, bows down, the pharaoh with his head in his hands
      wallArchers(out, cam, t, f, (i) => ({ expr: f >= 1726 ? "dazed" : "stern", swaps: [1726 / FPS], arms: f < 1726 ? { l: BOW } : i % 2 ? { l: BOW_DOWN } : { l: { e: [-0.3, -0.1], h: [-0.15, -0.25], hold: "palm" }, r: { e: [0.3, -0.1], h: [0.15, -0.25], hold: "palm" } } }), 12, [W2 + 0.5], W2);
      P(PHARAOH, "ph", 50, W2 + 0.5, WALL_H, -61.8, { expr: "pained" }, [0.4, 1]); // r12: in the front row, a gap kept for him
      break;
    }
    case 116: { // r10 (user: "need a scene where they are just invading everything since its an invasion video"): the army
      // pours in through the gate past a street-level lens and fans out into the city (files diverge inside), the streets
      // already full of Persians with their cats up, Egyptians against the houses with their hands up, Persian standards
      // going up along the walls; the king stands in the square, smug
      if (f < 1752) break; // r11: same take as the explanation; they come in only as the lens rises over the gate
      const went = ((f - 1758) / FPS) * 2.2, ph = phaseOf(went, "march");
      for (let r = 0; r < 26; r++) for (const x0 of [-2.6, -0.9, 0.9, 2.6]) { // the column, still coming in (r12: from out on the plain, seen from behind)
        const z = -38 - r * 1.5 - went, fan = Math.min(1 + clamp01((-66 - z) / 20) * 2.2, 3.3 / Math.abs(x0)), i = r * 4 + Math.round((x0 + 2.6) / 1.7); // the outer files stay off the street lens
        if (z < -96) continue;
        if (Math.hypot(x0 * fan - cam.pos.x, z - cam.pos.z) < 3.2 && cam.pos.y < 6) continue; // nothing on the street lens as it rises
        P(PERS[vOf(i)], `p${vOf(i)}`, 900 + i, x0 * fan, 0, z, { expr: i % 3 ? "smug" : "grin", arms: catPose(i), mode: "march", phase: (ph + (i % 2) * 0.5) % 1 }, [x0 * 0.12 * (fan - 1), -1]);
      }
      for (let i = 0; i < 220; i++) { // already in: the square and the avenue packed, cheering
        const x = (hh(i, 31) - 0.5) * 17.5, z = -80 - hh(i, 32) * 34;
        if (Math.abs(x) < 3.4 && z > -96) continue; // the column's lane
        if (Math.hypot(x - 5.2, z + 79) < 3.6 || (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 3.2 && cam.pos.y < 6)) continue; // off the lens as it rises
        P(PERS[vOf(i)], `p${vOf(i)}`, 1000 + i, x, 0, z, { expr: i % 3 ? "grin" : "laugh", arms: i % 2 ? SHIELD_CAT(coatOf(i)) : CAT_UP(coatOf(i)), headTilt: rock(f, i, 3) }, [-x * 0.1, 1]);
      }
      for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z = -71 - Math.floor(i / 2) * 4.2; // the townsfolk, hands up
        P(VILL[i % 4], `v${i % 4}`, 1100 + i, side * 8.6, 0, z, { expr: i % 3 ? "shock" : "nervous", arms: HANDS_UP }, [-side, 0.2]); }
      for (let k = 0; k < 10; k++) { const x = (k < 5 ? -1 : 1) * (36 + (k % 5) * 10), up = smooth((f - 1772 - k * 4) / 10); // standards on the walls (clear of the dazed archers at W2)
        if (up > 0) { P(PERS[k % 6], `p${k % 6}`, 1200 + k, x, WALL_H, WALK_Z, { expr: "grin", arms: { r: { e: [0.3, -0.3], h: [0.25, -0.95], hold: "fist" } } }, [0, 1]);
          mark(out, "standard", 160, 720, fxStandard, x + 0.3, WALL_H + 1.2 + 0.6 * up, WALK_Z - 0.05, 0.72, 3.25); } }
      P(KING, "king", 1, 0.3, 0, -74, { expr: "smug", arms: KING_UP(1) }, [0, 1]);
      break;
    }

  } };
  for (const b of BEATS[id](f)) beat(b);
  // brazier flames near the lens (fire flickers on ones: 6 drawings)
  for (const [x, y, z] of BRAZIERS) if (cam.pos.distanceTo(tmp.set(x, y, z)) < 40) {
    const k = (Math.floor(f / 2) + Math.round(x * 3)) % 6;
    out.fx.push({ key: `flame${k}`, cw: 256, ch: 320, draw: (p) => flameDraw(p, k), x, y: y + 0.35, z, w: 0.75, h: 0.95 });
    const fl = 1 + 0.07 * Math.sin(f * 1.9 + x * 3.1); // r15: the glow breathes with the flame
    out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.45, z, w: 2.8 * fl, h: 2.8 * fl, soft: true });
    out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.03, z, w: 3.6 * fl, h: 3.6 * fl, flat: true, soft: true });
  }
  return out;
};
/** a cartoon flame with an ink rim, 6 flicker drawings */
const flameDraw = (p: Pen, k: number) => {
  const w = (i: number) => 18 * Math.sin(k * 1.3 + i * 2.1);
  p.poly([[40, 300], [30 + w(0), 190], [70, 210], [80 + w(1), 90], [120, 170], [130 + w(2), 20], [160, 150], [190 + w(3), 80], [200, 210], [226 + w(4), 180], [216, 300]], "#ff8a2a", 8);
  p.poly([[80, 300], [76 + w(1) * 0.5, 230], [110, 240], [128 + w(2) * 0.6, 140], [150, 230], [176 + w(3) * 0.5, 210], [180, 300]], "#ffd25a", 0);
};
export { FPS };
