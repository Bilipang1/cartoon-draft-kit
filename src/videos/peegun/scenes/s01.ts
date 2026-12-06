// Scene 01 (storyboard s01-s03), f0-244: "The soldier started peeing into his own machine gun while his partner kept
// firing it, and instead of stopping him, his officer was handing out buckets so every man on the hill could do the same."
// s01 hook (framing A, lens high SW): G leaps onto the parapet, pees on the jacket, the splash hits P on "machine" (f50).
// s02: low on P firing. s03: L hands out buckets to a queue; each man puts his down and pees in it.
import type { Scene } from "../../_fast/film";
import { take, framed, framedBy, lerpBox } from "../../_fast/shots";
import { put, gait } from "../../../engine/act";
import { A, mir, PUSH_L, PUSH_R, REST_L, REST_R, ONE_UP } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import type { World } from "../world";
import { MARK, BAYS, seg, lerp, hop, fire, pee, hip, worldOf } from "../world";
import { G, P, L, tommy } from "../people";

const FLY = { l: A([-0.2, 0.45], [-0.05, 0.72], "fist"), r: mir(A([-0.2, 0.45], [-0.05, 0.72], "fist")) }; // both fists at his fly
const FIRE = (f: number) => ({ l: { ...PUSH_L, h: [PUSH_L.h[0], PUSH_L.h[1] + 0.03 * Math.sin(f * 3)] as [number, number] }, r: PUSH_R });
const PFACE: V3 = [0, 1.42, -0.1];
/** G's feet: wind-up crouch, the leap arc onto the parapet, then planted */
const gAt = (f: number): V3 => f < 6 ? MARK.Gplat : f < 18 ? hop(MARK.Gplat, MARK.Gtop, 0.75, (f - 6) / 12) : MARK.Gtop;
// s03 (notes #351, #352): L stands at the EAST end of the bay with a stack of buckets, facing back down the trench at the
// gun; five men queue in front of him facing him (so facing the lens, which sits just behind L). Each takes a bucket, steps
// out to the sandbag side, walks back toward the gun to his spot, sets the bucket down against the sandbags and pees in it.
// Lanes (sandbag rear face z -0.72, parados front z 1.52): spots + walking z -0.35, queue z 0.2, L z 0.9 (frame left, near).
const N = 5, HEAD = 5.2, SPACE = 0.75, QZ = 0.1, WZ = -0.35, V = 0.09, NEST = 0.045;
const LPOS: V3 = [6.0, 0, 0.6];
/** note #353: the take opens on L bent over his stack lifting the first bucket (f104-120), facing the stack and the lens;
 *  he turns to the queue (f118-134) as the lens moves round behind his shoulder to show the line, then hands over */
const LIFT = (f: number) => seg(f, 104, 120);
/** note #354: L never turns; he faces the queue all through and the LENS goes round him */
const lDir = (_f: number): [number, number] => [-1, -0.3];
/** man k takes his bucket on frame S(k) ("officer was handing out buckets", f150-190) */
const S = (k: number) => 168 + 8 * k; // note #355: the first hand-over lands on "handing" (f168), the rest come quick
/** the first served walks farthest (toward the gun), so the later ones stop short of the ones already standing */
const spotX = (k: number) => HEAD - 0.5 - 0.6 * (N - 1 - k);
const PATH = (k: number): V3[] => [[HEAD, 0, QZ], [HEAD - 0.05, 0, WZ], [spotX(k), 0, WZ]];
const seglen = (p: V3, q: V3) => Math.hypot(q[0] - p[0], q[2] - p[2]);
const pathLen = (k: number) => PATH(k).slice(1).reduce((s, q, i) => s + seglen(PATH(k)[i], q), 0);
const along = (k: number, d: number): { p: V3; dir: [number, number] } => {
  const P = PATH(k);
  for (let i = 1; i < P.length; i++) { const l = seglen(P[i - 1], P[i]), dir: [number, number] = [(P[i][0] - P[i - 1][0]) / l, (P[i][2] - P[i - 1][2]) / l]; if (d <= l || i === P.length - 1) return { p: lerp3v(P[i - 1], P[i], Math.min(1, d / l)), dir }; d -= l; }
  return { p: P[0], dir: [1, 0] };
};
const lerp3v = (p: V3, q: V3, u: number): V3 => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)];
const W0 = (k: number) => S(k) + 6, ARR = (k: number) => W0(k) + Math.ceil(pathLen(k) / V);
/** how far man k has moved: shuffling up the queue once each man ahead has stepped out sideways, then his walk back */
const qAdv = (k: number, f: number) => { let a = 0; for (let j = 0; j < k; j++) a += SPACE * seg(f, S(j) + 8, S(j) + 15); return a; };
const walked = (k: number, f: number) => Math.max(0, Math.min(pathLen(k), V * (f - W0(k))));
const manAt = (k: number, f: number) => {
  if (f < W0(k)) return { p: [HEAD - SPACE * k + qAdv(k, f), 0, QZ] as V3, dir: [1, 0] as [number, number] };
  const w = along(k, walked(k, f)), u0 = seg(f, W0(k), W0(k) + 6), u1 = seg(f, ARR(k), ARR(k) + 6);
  const d0: [number, number] = [lerp(1, w.dir[0], u0), lerp(0, w.dir[1], u0)];
  return { p: w.p, dir: [lerp(d0[0], 0, u1), lerp(d0[1], -1, u1)] as [number, number] };
};
/** where hands and buckets are (the lens looks west down the trench from behind L, so +z is screen left) */
const STACK: V3 = [5.75, 0.13, 0.95], LHAND: V3 = [5.55, 0.95, 0.35], TAKE: V3 = [HEAD + 0.15, 0.85, QZ + 0.15];
const carry = (p: V3): V3 => [p[0], 0.55, p[2] + 0.25];
/** set down against the sandbags in front of him; he faces the wall, side-on to the lens */
const floorOf = (k: number): V3 => [spotX(k), 0.13, -0.57];
const REACH_R = A([0.4, 0.15], [0.8, 0.1], "grab"), REACH_L = A([-0.4, 0.15], [-0.8, 0.1], "grab"), CARRY_L = A([-0.42, 0.42], [-0.4, 0.84], "grab", false);
/** the men further west along the trench already have their buckets down; they start on "every man" (f198) */
const WEST = BAYS.filter((x) => x < -2);
const westPee = (i: number) => 196 + 3 * i;

export const scene: Scene<World> = {
  n: 1,
  shots: [
    { id: 1, a: 0, b: 69, light: "day", place: "nest", join: "cut" },
    { id: 2, a: 69, b: 104, light: "day", place: "nest", join: "cut" },
    { id: 3, a: 104, b: 205, light: "day", place: "nest", join: "dissolve" },
    // the row of men peeing, seen from the gun end: a plain cut (blending into it from behind L was a 160-degree whip)
    { id: 24, a: 205, b: 245, light: "day", place: "nest", join: "cut", row: 3 },
  ],
  cams: {
    // §1 the act already happening on frame 0; §2 the lens rises with the leap and pushes on to the splash
    1: take(framed("hookA", { c: [0.3, 1.9, -0.6], s: [1.5, 2.1, 1.2] }, { az: -138, el: 6, k: 0.7 }, { az: -150, el: 20, k: 0.84 }, 0, 69)),
    // §2 the man who fires
    2: take(framed("P", { c: [0.1, 1.2, -0.55], s: [0.7, 1.0, 1.3] }, { az: -118, el: 2, k: 0.62 }, { az: -128, el: 6, k: 0.7 }, 69, 104)),
    // §2 one take from just behind L, low: L near and big at frame left, the queue facing him (and us), the gun with G
    // peeing in the background = the story in three layers; then back to the whole row peeing as the line ends
    3: take(
      // §2 open on L's face as he lifts the bucket; round behind his shoulder as he turns, which brings the waiting line in
      // one smooth 165-degree arc round L: in front of him (his face, the lift), up over the parados behind him (el rises
      // to ~30 so the lens clears the bags), down behind his shoulder where the line waits (= the next take's first view)
      // (note #355: the officer's own beat runs the whole of "instead of stopping him, his officer", f104-166)
      framedBy("Lorbit", (f) => lerpBox({ c: [5.95, 1.05, 0.65], s: [1.2, 1.9, 0.9] }, { c: [5.3, 1.15, 0.35], s: [1.9, 2.3, 1.0] }, seg(f, 136, 166)),
        (f) => { const u = seg(f, 104, 166); return { az: -65 + 165 * u, el: lerp(12, 5, u) + 22 * Math.sin(Math.PI * u), k: lerp(0.84, 0.82, u), cy: 0 }; }, 104, 166, 0.3),
      // §2 the hand-overs behind his shoulder, easing back as the line empties
      framed("queue", (f) => lerpBox({ c: [5.3, 1.15, 0.35], s: [1.9, 2.3, 1.0] }, { c: [3.8, 1.1, -0.2], s: [3.4, 2.2, 0.8] }, seg(f, 180, 205)), { az: 100, el: 5, k: 0.82 }, { az: 90, el: 12, k: 0.78 }, 166, 205),
    ),
    // note #356: §2 a track along the row from the gun end as they start to pee ("every man on the hill could do the
    // same"): the men side-on, L small at the far end
    24: take(
      framed("row", (f) => ({ c: [lerp(2.8, 4.2, seg(f, 205, 245)), 1.0, -0.4], s: [1.8, 1.9, 0.7] }), { az: -72, el: 10, k: 0.74 }, { az: -60, el: 14, k: 0.78 }, 205, 245),
    ),
  },
  stage: (out, id, f, t, cam) => {
    // P at the grips, firing all through; splashed on "machine" (f50): shock, then angry
    put(out, cam, t, P, "P", 1, ...MARK.P, { crouch: 0.28, arms: FIRE(f), expr: id === 1 ? (f < 50 ? "stern" : f < 62 ? "shock" : "pained") : "pained", swaps: [50 / 30, 62 / 30] }, [0, -1]);
    // G: the leap, the pee, the smug turn to the lens on "gun" (f61)
    const g = gAt(f), turn = seg(f, 49, 61), gdir: [number, number] = [lerp(-1, -0.55, turn), lerp(-0.1, -0.85, turn)];
    const gCrouch = f < 6 ? 0.45 * seg(f, 0, 4) : f < 18 ? 0.1 : 0.35 * (1 - seg(f, 18, 26));
    const gArms = f < 6 ? { l: REST_L, r: REST_R } : f < 18 ? { l: ONE_UP, r: mir(ONE_UP) } : FLY;
    put(out, cam, t, G, "G", 2, ...g, { crouch: gCrouch, arms: gArms, expr: f < 18 ? "grin" : f < 49 ? "relief" : "smile_closed", swaps: [18 / 30, 49 / 30], ...(f > 180 && f < 196 ? { headTilt: 6 * Math.sin((f - 180) * 0.8) } : {}) }, gdir);
    if (id !== 3 && id !== 24) return;
    // L by the gun, facing the queue, holding each bucket out
    const handing = f < S(N - 1) + 6;
    const LIFT_ARMS = { l: A([-0.3, 0.3], [-0.15, 0.62], "grab"), r: A([0.3, 0.3], [0.15, 0.62], "grab") };
    put(out, cam, t, L, "L", 3, ...LPOS, { crouch: 0.42 * (1 - LIFT(f)), arms: f < 152 ? LIFT_ARMS : handing ? { l: REST_L, r: REACH_R } : { l: REST_L, r: REST_R }, expr: f < 140 ? "smile" : "grin", swaps: [140 / 30] }, lDir(f));
    // the queue: shuffle up, take a bucket, walk back to a spot, put it down, pee
    for (let k = 0; k < N; k++) {
      const m = manAt(k, f), arr = ARR(k), down = seg(f, arr, arr + 6), peeing = f >= arr + 8;
      const taking = f >= S(k) - 4 && f < S(k) + 6;
      const arms = peeing ? FLY : taking ? { l: REACH_L, r: REST_R } : f >= S(k) ? { l: CARRY_L, r: REST_R } : { l: REST_L, r: REST_R };
      put(out, cam, t, tommy(4 + k), "Q" + k, 20 + k, ...m.p, { ...gait((g) => qAdv(k, g) + walked(k, g), 104, f, "march", 0.07),
        crouch: f >= arr && f < arr + 6 ? 0.35 * Math.sin(Math.PI * down) : 0, arms, expr: peeing ? "relief" : "grin" }, m.dir);
    }
    WEST.forEach((x, i) => put(out, cam, t, tommy(i), "B" + i, 10 + i, x, 0, WZ, { arms: f >= westPee(i) ? FLY : { l: REST_L, r: REST_R }, expr: f >= westPee(i) ? "relief" : "smile" }, [-1, 0]));
  },
  pose: (_o, id, f, _t, _cam, W) => {
    fire(W, W.gun, f);
    const fill = worldOf(W.gun.filler);
    const g = gAt(f), turn = seg(f, 49, 61), gdir: [number, number] = [lerp(-1, -0.55, turn), lerp(-0.1, -0.85, turn)];
    if (f >= 24) pee(W, 0, hip(g, gdir), [fill[0], fill[1] + 0.03, fill[2]], f, 5);
    // the spray off the jacket into P's face, f38-58 (one hit on "machine", f50)
    if (id === 1 && f >= 38 && f < 60) for (let k = 0; k < 12; k++) { const u = (((f - 38) * 0.09 + k * 0.083) % 1); W.drops.at(10 + k, hop(fill, [PFACE[0] + 0.05 * Math.sin(k), PFACE[1], PFACE[2]], 0.12, u), 1.4); }
    if (id !== 3 && id !== 24) return;
    // the stack by L (4 that stay + the 5 handed out, top first), then: stack -> L's hand -> the man -> carried -> the floor
    for (let j = 0; j < 4; j++) W.buckets.at(5 + j, [STACK[0], STACK[1] + NEST * j, STACK[2]]);
    for (let k = 0; k < N; k++) {
      const s0 = S(k), m = manAt(k, f).p, arr = ARR(k), lvl: V3 = [STACK[0], STACK[1] + NEST * (4 + N - 1 - k), STACK[2]];
      // bucket 0 is the one L lifts at the open: in both hands at his belly, then out to his reaching hand as the lens comes
      // round behind him (a bucket behind his back would draw through his card)
      const belly = (g: number): V3 => lerp3v(lvl, [LPOS[0] - 0.3, 0.82, LPOS[2] - 0.05], LIFT(g));
      const b = k === 0 && f < s0 ? (f < 150 ? belly(f) : hop(belly(f), LHAND, 0.05, seg(f, 150, 160))) : f < s0 - 7 ? lvl : f < s0 ? hop(lvl, LHAND, 0.15, seg(f, s0 - 7, s0 - 4)) /* a quick grab: a slow one crosses his back */ : f < s0 + 5 ? hop(LHAND, TAKE, 0.08, seg(f, s0, s0 + 5)) : f < arr ? carry(m) : lerp3v(carry(m), floorOf(k), seg(f, arr, arr + 6));
      W.buckets.at(k, b);
      if (f >= arr + 8) { const fl = floorOf(k); pee(W, 1 + k, hip(m, [0, -1]), [fl[0], fl[1] + 0.1, fl[2]], f + 4 * k); }
    }
    WEST.forEach((x, i) => { const bk: V3 = [x - 0.5, 0.13, WZ]; W.buckets.at(9 + i, bk); if (f >= westPee(i)) pee(W, 6 + i, hip([x, 0, WZ], [-1, 0]), [bk[0], bk[1] + 0.1, bk[2]], f + 3 * i); });
  },
};
