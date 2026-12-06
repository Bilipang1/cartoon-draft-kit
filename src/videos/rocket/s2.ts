// V-2 ride, S2 (PLAN_v2, note #239): "You see, he's losing the war because British and American bombers are flattening his
// cities day and night". The bomber stream over the old town (city-local metres, frames @30): the formation, the bomb sticks
// (release from the bays, fall with gravity + forward drift to scheduled impacts that ripple down the street), and which
// street houses / far blocks fold when. Shared by story.ts (camera), set.ts (planes, bombs, collapse), cast.ts (pilot, fx).
import type { V3 } from "../../engine/math";

const cl = (x: number) => Math.max(0, Math.min(1, x));
export const ss2 = (f: number, a: number, b: number) => { const t = cl((f - a) / (b - a)); return t * t * (3 - 2 * t); };
/** beats (VO words): You 131, British 173, American 188, bombers 198, flattening 212, cities 231, day 239, night 252, but 260.
 *  #263: GROUND = the cut to the street-level lens, just before the first hit (225); no night take any more */
/** #266 ("the bomb falling is super unnatural"): sticks leave the bays one by one from 180 (doors 172-180, "British"), each
 *  falling 56 f (gravity scaled ~6x so the drop fits the line; 22 f read as thrown), so the hits walk down the street through
 *  the ground shot, 236-271 */
/** #270 ("super fast ... same image on a loop"): a real drag fall (speed levels off at ~1.8 m/f = 54 m/s near the ground, the
 *  ~4 m/f before streaked through the street in 2 frames), 80 f long, so the doors open at 150 and the sticks leave from 158 */
export const S2 = { A: 131, DOORS: [150, 158] as const, REL0: 158, FALL: 80, GROUND: 222, NIGHT: 250, END: 272 };
/** the fall's drag time constant (frames): v = VT (1 - e^-t/TAU); VT solved so the drop from the bay takes FALL frames */
const TAU = 18;
/** the formation flies along the street toward the church (-z), 112 m up */
export const FV = 0.5, ALT = 112; // 0.5 m/f: faster streamed the world past the ride-along at ~275 px/f (motion blur smeared the pilot)
/** #263 the bombers: a stacked box BEHIND the lead (dz > 0), so a lens in front of the lead's nose can pull straight back and
 *  frame the whole stream in 9:16 without passing a wing. The lead flies over the street (its stick lands in the street
 *  behind the runners), the others over the house rows and the far blocks */
export const SLOTS: { kind: "b17" | "lanc"; o: V3 }[] = [
  { kind: "b17", o: [0, 0, 0] }, { kind: "lanc", o: [-15, -3, 14] }, { kind: "b17", o: [12, 7, 24] }, { kind: "lanc", o: [-20, 9, 40] },
  { kind: "b17", o: [26, -4, 16] }, { kind: "b17", o: [-30, 4, 32] }, { kind: "lanc", o: [11, -6, 50] },
];
/** the lead: over the street (x 2); its first bomb lands at z ~ -40, the stick walks down the street toward the runners */
export const leadAt = (f: number): V3 => [2, ALT, -1.1 + FV * (S2.REL0 + 1 - f)];
/** #265 ("super stiff ... robotic"): every plane rides the air on its own: a slow heave + a quicker chop, a sideways sway, and
 *  the matching bank / pitch (planeRot), so nothing in the formation is locked to anything else */
export const planeAt = (i: number, f: number): V3 => { const L = leadAt(f), o = SLOTS[i].o, a = f * 0.045 + i * 1.9, b = f * 0.11 + i * 0.7;
  return [L[0] + o[0] + 0.5 * Math.sin(f * 0.031 + i * 2.6), L[1] + o[1] + 0.7 * Math.sin(a) + 0.15 * Math.sin(b), L[2] + o[2] + 0.4 * Math.sin(f * 0.027 + i)]; };
/** its attitude: bank with the sway, nose with the heave (radians) */
export const planeRot = (i: number, f: number) => ({ pitch: -0.03 * Math.cos(f * 0.045 + i * 1.9) + 0.008 * Math.sin(f * 0.11 + i * 0.7), roll: -0.05 * Math.cos(f * 0.031 + i * 2.6) + 0.012 * Math.sin(f * 0.13 + i) });
/** the bay (bombs leave here): ~1.5 m under the plane's centre */
export const bayAt = (i: number, f: number): V3 => { const p = planeAt(i, f); return [p[0], p[1] - 1.5, p[2] + 0.6]; };

/** drag: the forward speed falls to (1 - DRAG) of the plane's by impact; DRIFT = the forward travel over the fall */
const DRAG = 0.3, DRIFT = FV * S2.FALL * (1 - 0.5 * DRAG);
export type Bomb = { plane: number; rel: number; hit: number; from: V3; to: V3; s: number; ph: number };
/** every bomb: the lead drops 12, the others 10, one every 3 f in a neat line along the track (a real stick; the random scatter
 *  read as debris); each falls FALL frames, keeping the plane's speed at first and slowing a little with drag */
export const BOMBS: Bomb[] = (() => { const out: Bomb[] = []; let s = 7; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  // #270 variety: two racks (left / right of the bay, alternating), uneven gaps (2-4 f), a 1000-lb bomb in every few (x1.35),
  // each its own wobble phase
  SLOTS.forEach((_, i) => { const n = i === 0 ? 12 : 9; let rel = S2.REL0 + Math.round(i * 1.3);
    for (let j = 0; j < n; j++) { const fb = bayAt(i, rel), from: V3 = [fb[0] + (j % 2 ? 0.32 : -0.32), fb[1], fb[2]];
      const to: V3 = [from[0] + (r() - 0.5) * 0.9, 0, from[2] - DRIFT + (r() - 0.5) * 1.2];
      out.push({ plane: i, rel, hit: rel + S2.FALL, from, to, s: r() < 0.25 ? 1.35 : 0.9 + 0.2 * r(), ph: r() * 6.28 }); rel += 2 + Math.round(2 * r()); } });
  return out; })();
/** a bomb's position + nose pitch at f: constant (scaled) gravity down, the forward speed starting at the plane's and bleeding
 *  off with drag; the nose follows the velocity (level off the rack, tipping over as it gathers speed) with a small fin wobble.
 *  Hidden in the bay until its release (they hung under the planes before) */
export const bombAt = (b: Bomb, f: number): { p: V3; pitch: number; live: boolean; v: number } => {
  const t = Math.min(Math.max(0, f - b.rel), S2.FALL), u = t / S2.FALL, w = (u - 0.5 * DRAG * u * u) / (1 - 0.5 * DRAG), drop = b.from[1] - b.to[1];
  const vt = drop / (S2.FALL - TAU * (1 - Math.exp(-S2.FALL / TAU))), e = Math.exp(-t / TAU), y = vt * (t - TAU * (1 - e)), vy = vt * (1 - e), vh = FV * (1 - DRAG * u);
  return { p: [b.from[0] + (b.to[0] - b.from[0]) * w, b.from[1] - y, b.from[2] + (b.to[2] - b.from[2]) * w],
    pitch: Math.atan2(vy, vh) + 0.05 * Math.sin(t * 0.8 + b.ph) * (1 - 0.6 * u), live: f >= b.rel && f < b.hit, v: Math.hypot(vy, vh) };
};
/** when a point gets folded by the nearest hit (frames after the hit), or Infinity */
export const foldAt = (x: number, z: number, reach: number) => { let t = Infinity; for (const b of BOMBS) if (Math.hypot(b.to[0] - x, b.to[2] - z) < reach) t = Math.min(t, b.hit + 2); return t; };
/** #263 the ground-level shot: townspeople already running down the street toward the lens (-z), the bomb stick walking down
 *  the street behind them. Each: lane x, start depth behind the front runner, speed (m/f); all on the street's cobbles */
export const RUN0 = -58;
export const RUNNERS: { x: number; dz: number; v: number }[] = [
  { x: -0.9, dz: 0, v: 0.14 }, { x: 0.9, dz: 1.1, v: 0.13 }, { x: 2.1, dz: 2.6, v: 0.145 }, { x: -2.3, dz: 3.4, v: 0.125 }, { x: 0.1, dz: 4.6, v: 0.135 },
];
/** metres run by f (they started at 200, off screen) and where they are */
export const runDist = (i: number, f: number) => RUNNERS[i].v * (f - 200);
export const runnerAt = (i: number, f: number): V3 => [RUNNERS[i].x, 0, RUN0 + RUNNERS[i].dz - RUNNERS[i].v * (f - S2.GROUND)];
/** the front of the group (the lens keeps ~7.5 m ahead of it, backing away at their pace) */
export const runFront = (f: number) => RUN0 - 0.135 * (f - S2.GROUND);
