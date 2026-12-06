// "The Coffin in the Gateway" (Harald Sigurdsson, Sicily c. 1040; Snorri, Heimskringla, Harald's saga 10).
// r1 (2026-11-06): the user's VO ("VO viking fixed.mp3" -> public/harald/voice.wav, 61.1 s, words.json from faster-whisper
// large-v3, "even an inch" hand-fixed) + their rough storyboard (D:\davinci videos\AUdio Cleanup\S.Board.txt). Plan:
// out/harald/PLAN_v1.md. ~95 % continuous camera: 8 f dissolves only at time / place jumps (memory, night, the church,
// the bishop's picture, back to day); the whole procession -> gateway -> army -> doors -> priests run is ONE take (shots
// 8-12 share one lens path and one world sun, so the shot ids only partition the frames).
// World (metres, y up): the castle stands on a rocky hilltop, its inside ground at y = 0. The walls enclose
// x -30..30, z -36..20; the gatehouse is in the SOUTH wall (centre line z = 20) at x = 0 and the passage runs along z.
// Outside the gate a level apron runs to z ~ 30, then the road winds down the hill (pathX) to the plain at y = -26,
// where the Viking camp lies round z ~ 120. The church interior is its own room at CHURCH_IN, the bishop's picture of
// the burial (a churchyard) its own set at GRAVE.
export const FPS = 30;
export const D0 = 0; // ground height (kept for the shared engine files)
export type V3 = [number, number, number];
import type { LightName } from "./lights";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);
export const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------- the castle ----------------
/** inside paving top: cards stand ON it */
export const FLOOR_C = 0.05;
export const WALL_Z = 20, WALL_T = 3.2, WALL_H = 9.5, WALK_Y = WALL_H - 1.4;
export const CX0 = -30, CX1 = 30, CZ0 = -36;
/** the gatehouse: passage width / height, its z span (outer face z1, inner face z0), the gate towers' half width + height */
export const GATE_W = 4.2, GATE_H = 5.6, GH_Z0 = 16.6, GH_Z1 = 23.6, GT_X = 7.4, GT_H = 15.5;
/** the gate's two oak leaves hang at the inner end of the passage and open inward (into the town) */
export const DOOR_Z = 17.5;
/** r1: where the coffin ends up, set ACROSS the doorway at the inner end of the passage (the leaves jam against it) */
export const GATE_COFFIN: V3 = [0, 0.0, 17.35];
/** the church (Byzantine cross-in-square with a drum dome) faces south onto the forecourt */
export const CHURCH: V3 = [-2, 0, -24], PIAZZA: V3 = [-1, 0, -10];
/** the wall stair: inside the south wall, west of the gate, climbing west */
export const STAIR_X0 = -9.5, STAIR_X1 = -21.5;
/** the postern: a small side door in the east wall */
export const POSTERN: V3 = [CX1, 0, -6];

// ---------------- the hill, the road, the plain ----------------
export const PLAIN_Y = -26;
/** the road from the gate down to the plain: x as a function of z (straight over the apron, then winding) */
export const pathX = (z: number) => (z < 30 ? 0 : 10 * Math.sin((z - 30) / 21));
/** dx/dz of the road (the column turns along it) */
export const pathSlope = (z: number) => (z < 30 ? 0 : (10 / 21) * Math.cos((z - 30) / 21));
/** ground height outside the walls (cards and props stand on this; the terrain mesh adds rocks + noise away from the road) */
export const gY = (x: number, z: number) => {
  const dx = Math.max(0, Math.abs(x) - 34), dz = Math.max(0, z - 30, CZ0 - 4 - z), d = Math.hypot(dx, dz);
  return PLAIN_Y * smooth(d / 72);
};
/** the Viking camp on the plain below the hill; the chief's tent stands apart, facing the castle (door toward -z).
 *  r1 (storyboard): the coffin lies INSIDE the chief's tent on trestles, lit by candles */
export const CAMP: V3 = [-4, PLAIN_Y, 124], CHIEF_TENT: V3 = [8, PLAIN_Y, 114], CAMP_COFFIN: V3 = [8, PLAIN_Y, 114.6];
/** scene D v2 (user: "inside the tent there are some clipping ins so make the tent bigger and make it look like a chief tent"):
 *  the chief's tent was 4.8 x 6.6 x 3.6 (heads went through the sloping canvas); width, length, ridge height */
export const CHIEF_W = 7.4, CHIEF_L = 9.0, CHIEF_H = 5.0;
/** the procession props (kept for sicily.ts imports): the coffin is a moving object now (world.ts poses it) */
export const ROAD_COFFIN: V3 = [0, 0, 33];
/** v5: the church interior, built as its own room far behind the castle (no outdoor lens sees it) */
export const CHURCH_IN: V3 = [0, 0, -470];
/** r1: the bishop's picture of the burial: a churchyard with an open grave, its own set far behind the castle */
export const GRAVE: V3 = [0, 0, -760];
export const PIT = { w: 1.25, l: 2.8, d: 1.7 };

// ---------------- the timeline (VO word frames, words.json) ----------------
// A hook 0-167 | B ladders 167-236 | B2 memory 236-300 | C walls 300-422 | D1 spy 422-540 | D2 bishop 540-618 |
// E bubble 618-647 | F1 grave 647-742 | F2 queue 742-794 | G procession 794-1131 | H joke + coffin down 1131-1316 |
// I trumpets + army 1316-1418 | J0 chief 1418-1459 | J bar + doors 1459-1707 | K priests run 1707-1845
export const TOTAL = 1835; // the last word "first." ends @1823; r4 (user: "way too long"): a 12 f tail
export const W = {
  coffin: 26, said: 56, please: 65, inside: 95, inEnd: 110, burst: 135, laughing: 154, see: 168, ladders: 193, walls: 224, one: 236,
  attack: 254, month: 286, but: 300, thickest: 326, sicily: 351, open: 389, dead: 406, man: 411, night: 425, spy: 441, camp: 480,
  peeked: 497, tent: 524, ran: 536, bishop: 556, iSaw: 580, myself: 601, mEnd: 615, heDead: 623, sure: 635, so: 647,
  remembered: 659, buries: 681, rich: 700, gold: 730, half: 748, going: 788, hundred: 802, robes: 840, marched: 856, crosses: 877,
  high: 894, lifted: 920, shoulders: 957, carried: 975, linen: 998, tent2: 1005, banners: 1030, led: 1059, gate: 1082,
  singing: 1091, walked: 1118, hey: 1131, finally: 1160, inside2: 1180, jokeEnd: 1193, guards: 1198, laughing2: 1219, down: 1265,
  middle: 1291, gateway: 1303, blew: 1322, trumpet: 1339, had: 1354, army: 1376, pouring: 1394, through: 1405, their: 1418,
  chief: 1420, sick: 1447, set: 1476, across: 1494, jammed: 1526, bar: 1554, doors: 1577, threw: 1599, weight: 1621,
  gate2: 1642, close: 1675, inch: 1696, priests: 1711, fought: 1735, fighting: 1774, run: 1809, first: 1815,
};

// ---------------- story motion (shared by the cameras, cast.ts and world.ts) ----------------
/** A: the coffin carried up the road toward the gate (centre z), stopping while the spokesman begs */
export const hookZ = (f: number) => 36.4 - 0.0367 * (f < 70 ? f : 70 + 12.5 * smooth((f - 70) / 25));
/** A: the spokesman walks ahead of the column, then steps out alone toward the gate and stops to beg */
// scene A v2 (user 2026-11-07): the spokesman walks ahead of the column up to the gate man and begs him
// r5 (user: "the two people talking are way too apart ... a little closer, not much"): he stops 0.45 m nearer the gate man
export const spokesZ = (f: number) => (f < 56 ? 30.4 - 0.0474 * f : 27.745 - 1.295 * smooth((f - 56) / 22));
export const spokesX = (f: number) => 0.62 - 0.27 * smooth((f - 36) / 40);
export const GATEMAN: V3 = [-0.55, 0, 25.1];
export const SPOKES_X = 0.35;
/** B2 memory: whole ladders leaning on the south wall west of the gate (foot z, top on the parapet) */
export const MEM_LADDERS = [-11.6, -14.2, -16.8, -19.4, -22.0];
export const LAD_TILT = 0.3, LAD_FOOT_Z = WALL_Z + WALL_T / 2 + 9.4 * Math.tan(0.3);
/** a point on memory ladder k at height h above the ground */
export const ladAt = (k: number, h: number): V3 => [MEM_LADDERS[k], h, LAD_FOOT_Z - h * Math.tan(LAD_TILT)];
/** C: the thickening skin of new stone in front of the west curtain (the timelapse), course by course */
export const SKIN = { x0: -23.4, x1: -9.4, z0: WALL_Z + WALL_T / 2, z1: WALL_Z + WALL_T / 2 + 1.4, course: 0.62, n: 15 };
export const courseAt = (k: number) => 302 + k * 2.4; // course k drops in at this frame
export const skinH = (f: number) => { let n = 0; for (let k = 0; k < SKIN.n; k++) if (f >= courseAt(k)) n++; return n * SKIN.course; };
/** scene C (user 2026-11-07: "behind the castle it should be an ocean cliff"): the shore, sea where z < cliffZ(x). It runs
 *  east-west ~14 m behind the north wall, turns south ~22 m west of the west wall (the castle stands on a headland), then
 *  runs off south-west (v1c: ~13 m off the west wall), clear of the road, the apron and the camp. sea.ts mirrors it in GLSL. */
export const cliffZ = (x: number) => -50 + 2.2 * Math.sin(x * 0.083 + 0.6) + 1.3 * Math.sin(x * 0.21 + 2.0) + 62 * smooth((-36 - x) / 8) + 0.55 * Math.max(0, -44 - x);
/** scene C: the gold wall-thickness trace (from the gate round both ways to the north wall), its pulse on "Sicily", its fade */
export const GOLD = { a: 336, b: 353, pulse: 352, fade: 358, fadeLen: 14 };
export const goldAt = (f: number) => ({ prog: glide((f - GOLD.a) / (GOLD.b - GOLD.a)), pulse: Math.exp(-(((f - GOLD.pulse) / 5) ** 2)), fade: 1 - smooth((f - GOLD.fade) / GOLD.fadeLen) });
/** C: the gate leaves (angle from open, rad): shut in the past (C), half-closed against the coffin from the army on */
// scene I1 (user: "the doors wouldn't close"): the leaves barely swing (25 deg) before the Vikings in the doorway + the bars stop
// them, so the men holding them open stand in a 2 m gap the town lens can see into (0.78 left a 1.1 m slit)
export const LEAF_JAM = 0.45;
export const leafAt = (id: number, f: number, s: number) => {
  if (id === 3) { const u = clamp01((f - 388) / 22); return (Math.PI / 2) * (u < 0.85 ? u * u / 0.85 / 0.85 * 0.97 : 0.97 + 0.03 * Math.sin((u - 0.85) / 0.15 * Math.PI)); }
  if (id < 10) return 0;
  // r3: shut ON SCREEN by the guards (1500-1522, they arrive ~1494) until each leaf hits the coffin set across: a thud + a small bounce;
  // their shove shakes them (no give); BURST slams them open and they fall (leafBreak)
  const o = s > 0 ? 4 : 0, u = (f - 1504 - o) / 20;
  let a = u <= 0 ? 0 : u < 1 ? LEAF_JAM * u * u : LEAF_JAM - 0.04 * Math.exp(-(f - 1524 - o) / 4) * Math.abs(Math.sin((f - 1524 - o) * 1.3));
  if (f > W.threw) a -= 0.035 * Math.abs(Math.sin((f - W.threw) * 0.9 + s)) * (1 - smooth((f - W.inch - 6) / 20));
  if (f >= BURST) a = lerp(a, -0.32, easeOut((f - BURST) / 5));
  return a;
};
/** D1 scene D v1 (user 2026-11-07: "hiding behind a few things then moving till he reaches the tent ... the character actually
 *  slides the cloth"): the tent door is ahead in depth from the first frame. Back pressed to two barrels (facing the lens,
 *  peeks round them) -> a tiptoe scurry to a crate stack (ducks while the dozing guard by the door stirs) -> a dart past
 *  the guard to the door's edge -> his hand slides the door cloth aside and he peeks in */
// scene D v2 (user: "the walking feels way too fast ... make it walk suspiciously, sneaking way"): v1 scurried at 4 m/s
// (peaks 6). Now a crouched sneak at ~1 m/s: long slow steps (stride x1.3), each a surge that slows almost to a stop as
// the foot plants; the covers sit closer (barrels -> crates against the tent front -> the door) so it fits the line
export const SPY_S0: V3 = [5.75, PLAIN_Y, 107.65], SPY_S1: V3 = [6.45, PLAIN_Y, 108.45], SPY_S3: V3 = [7.2, PLAIN_Y, 109.05];
/** [frame, x, z, (control x, control z)]: a stop at each key; a control point bends the walk round a cover (quadratic) */
// scene D v4 (user on v3: "just want him to look one direction and walk like a spy man"): ONE direction, left to right along the
// tent front behind the barrel row (3 steps of SPY_STEP), a freeze mid-stride while the guard stirs, 2 steps to the door
const SPY_KEYS: number[][] = [[404, 4.05, 108.8], [448, 5.9, 108.8], [462, 5.9, 108.8], [497, 7.12, 109.05], [499, 7.12, 109.05], [514, 6.95, 109.03]];
export const SPY_STEP = 0.62; // metres per step (= CYCLE_M.stroll x 1.3 / 2: the feet stay planted)
export const SPY_DOZE: V3 = [8.75, PLAIN_Y, 108.95]; // in front of the far door cloth: framed with the spy at the crates
/** distance fraction for time fraction x over a walk of n steps: a surge per step, ~20 % speed at each plant */
const sneakU = (x: number, n: number) => { const e = (t: number) => { const k = Math.floor(t), fr = t - k; return k + fr - (0.8 * Math.sin(2 * Math.PI * fr)) / (2 * Math.PI); }; return e(x * n) / e(n); };
export const spyCamp = (f: number): V3 => {
  let i = 0; while (i + 1 < SPY_KEYS.length && f >= SPY_KEYS[i + 1][0]) i++;
  const a = SPY_KEYS[i], b = SPY_KEYS[Math.min(i + 1, SPY_KEYS.length - 1)], x = b[0] > a[0] ? clamp01((f - a[0]) / (b[0] - a[0])) : 0;
  const n = Math.max(1, Math.round(Math.hypot(b[1] - a[1], b[2] - a[2]) / SPY_STEP)), u = sneakU(x, n);
  if (b.length < 5) return [lerp(a[1], b[1], u), PLAIN_Y + 0.02, lerp(a[2], b[2], u)];
  const w0 = (1 - u) ** 2, w1 = 2 * u * (1 - u), w2 = u * u;
  return [w0 * a[1] + w1 * b[3] + w2 * b[1], PLAIN_Y + 0.02, w0 * a[2] + w1 * b[4] + w2 * b[2]];
};
/** the chief's door: a triangle in the front gable (world z TDOOR_Z, the tent faces -z), half-width TDOOR_HW at the ground,
 *  apex at the ridge, closed by two half cloths hanging from the apex and meeting at the centre line. The spy stands at the
 *  -x half, takes its free (centre) edge and pulls it toward himself: the gap opens at the centre, past his shoulder */
export const TDOOR_Z = CHIEF_TENT[2] - CHIEF_L / 2, TDOOR_HW = 1.35, TDOOR_H = CHIEF_H, FLAP_VG = 1.05 / CHIEF_H;
/** the near cloth's opening 0..1: his hand takes its edge @497 and pulls it aside on "peeked"; it swings a little on */
export const flapAt = (f: number) => smooth((f - 499) / 14) + (f > 513 ? 0.04 * Math.sin((f - 513) * 0.42) * Math.exp(-(f - 513) / 12) : 0);
/** a point on half cloth `side` (-1 = the spy's, +1 = the far one): u 0 = the free edge at the centre .. 1 = the fixed edge
 *  at the frame, v 0 = ground .. 1 = apex; k = opening. The free edge slides up to 0.75 m toward the frame around the
 *  hand's height (less above, none at the apex); the cloth it pushes bunches into folds pulled out toward the spy; a slow
 *  night breeze stirs the hems */
export const flapPoint = (side: number, u: number, v: number, k: number, f: number): V3 => {
  const half = TDOOR_HW * (1 - v), xc = CHIEF_TENT[0], xF = xc + side * (half + 0.1 * (1 - v)); // the fixed edge tucks 10 cm under the gable panel
  const g = v <= FLAP_VG ? 1 - 0.1 * (1 - v / FLAP_VG) : Math.pow(1 - (v - FLAP_VG) / (1 - FLAP_VG), 0.85);
  const lap = side < 0 ? -0.05 * Math.min(1, 4 * (1 - v)) : 0; // the near cloth overlaps the far one at rest: the slit inks steadily (an exact meet flickered)
  const d = Math.min(k * 0.75 * g, Math.max(0, half - 0.22)), x = lerp(xc + side * (d + lap), xF, u);
  const squeeze = d / Math.max(0.3, half), fold = squeeze * (1 - u * 0.6) * (0.5 + 0.5 * Math.sin(u * 23 + v * 2));
  const breeze = 0.018 * (1 - v) * Math.sin(f * 0.19 + u * 3.1 + side);
  const tuck = smooth((u - 0.75) / 0.25); // v2: an edge 3-8 cm proud of the panel inked on and off (a dotted line): it now goes in behind the panel
  return [x, PLAIN_Y + v * TDOOR_H, TDOOR_Z - lerp(side < 0 ? 0.08 : 0.03, -0.03, tuck) - 0.14 * k * g * (1 - u) ** 2 - 0.1 * fold - breeze * (1 - k) * (1 - tuck)];
};
/** where his hand holds the near cloth (shared: cast.ts pins the hand there, world.ts moves the cloth) */
export const flapGrip = (f: number): V3 => flapPoint(-1, 0, FLAP_VG, flapAt(f), f);
/** metres walked by the spy (feet planted: the step phase rides on distance) */
export const spyMetres = (f: number) => { let m = 0; for (let g = 405; g <= f; g++) { const a = spyCamp(g - 1), b = spyCamp(g); m += Math.hypot(b[0] - a[0], b[2] - a[2]); } return m; };
/** D2 scene E1 (user on r2: "when he runs back the camera is weirdly placed and not actually following with him ... static"):
 *  he is already running up the nave (-z) at the dissolve and slows into his stop in front of the bishop (speed falls to 0) */
export const BISHOP_IN: V3 = [CHURCH_IN[0] + 0.35, 0.02, CHURCH_IN[2] - 5.6];
export const SPY_RUN = { a: 524, b: 584 };
export const spyChurch = (f: number): V3 => { const u = clamp01((f - SPY_RUN.a) / (SPY_RUN.b - SPY_RUN.a)), k = 1 - (1 - u) ** 1.7; return [CHURCH_IN[0] + lerp(-0.2, -0.95, k), 0.02, CHURCH_IN[2] + lerp(2.4, -4.55, k)]; };
/** the two-shot from the north side of the nave (spy screen left, bishop screen right); E: the thought bubble over the spy
 *  (user: "the bubble was oppositely placed"): up and to the right of his head, its tail (bottom-left) down to him */
export const TS_POS: V3 = [CHURCH_IN[0] + 4.15, 1.6, CHURCH_IN[2] - 2.25], TS_LOOK: V3 = [CHURCH_IN[0] - 0.3, 1.2, CHURCH_IN[2] - 5.07];
export const BUBBLE: V3 = [CHURCH_IN[0] - 0.69, 2.75, CHURCH_IN[2] - 5.09];
/** the bubble pops after "myself", the lens lands on it before "dead", the head drops on "dead" and bounces on "sure" */
export const BUBBLE_POP = 607, BUBBLE_K0 = 621;
/** F1 scene E1 (user: "use the grave bell reference video properly"; ref 11 f0-60): the gold heap the bishop sits on once the
 *  lens comes back out of the pit (it appears while the lens looks straight down into the grave) and its vanishing */
// s1 stills: he stood in front of the heap; now he sits IN it (the coins in front hide his feet)
export const HEAP: V3 = [GRAVE[0] + 1.15, 0, GRAVE[2] + 2.0], BISH6: V3 = [GRAVE[0] + 1.0, 0.32, GRAVE[2] + 2.0];
// scene E2 (user: "why is the getting gold scene that less fraction of a second"): the heap beat now holds ~1.2 s (720-750)
// scene E3 (user: "increase the gold like he is staying in a room full of gold, and increase the length of the priest waking him up"):
// the crane is quicker, the gold field holds 714-750 (two tosses), the wake-up runs 750-812 (was 36 f)
export const HEAP_ON = 690, HEAP_GO = 742, GOLD_TOSS = 719;
export const heapAt = (f: number) => 1 - smooth((f - HEAP_GO) / 13);
/** F2 scene E1 (user: "that gold suddenly vanishes and becomes the rest of the priests who are nudging him and shaking him"):
 *  the bishop dozing on a bench in the church, framed exactly like on the heap so the dissolve swaps only the gold */
export const BISH7: V3 = [CHURCH_IN[0] + 0.05, 0.02, CHURCH_IN[2] - 5.6], BENCH7: V3 = [CHURCH_IN[0] + 0.3, 0, CHURCH_IN[2] - 5.6]; // he sits on the bench's front edge
export const LENS6: V3 = [-4.2, 1.6, 0.85], LOOK6: V3 = [0.3, 0.72, 0]; // s1: 3.2 m was too tight (the heap + the shaking priests need room)
export const SEAT_W = 0.95;
/** G0 scene E1 (user: "show them wearing their uniforms offset each person wearing time.. but keep them centered"): three
 *  priests in front of the church pull their gold robes on one after another; the match cut on "marched" puts the same three
 *  in the same place on screen as the front row of the column marching out of the gate */
export const ROBE_ROW: V3 = [PIAZZA[0], 0, PIAZZA[2]], ROBE_AT = [806, 822, 814], ROBE_LEN = 24, MATCH_CUT = 856, MATCH_D = 6.2;
/** scene E3 (user: the robing "looks weird and boring ... way too static; after they wore make the camera move backwards slowly and then
 *  transition to the priests walking down the road while the camera continuously moves"): its own shot (13) with a crowd. Each
 *  priest tosses his bunched robe up, it drops over his head, he lands it with a little hop and a "ta-da"; the three in front go
 *  left, right, centre, the rows behind ripple in waves; then they march toward the lens, the lens backing away (a moving
 *  dissolve into the march down the road, shot 8, which also backs away ahead of them) */
export const ROBE_TOSS = [818, 834, 826], ROBE_FLY = 14, ROBE_WALK = 850;
/** robe pull-on parameter for a toss at t0: held (0) -> flung up (-0.8) -> drops on (1) */
export const robeToss = (f: number, t0: number) => { const t = f - t0; return t < 0 ? 0 : t < 6 ? -0.8 * easeOut(t / 6) : t < ROBE_FLY ? -0.8 + 1.8 * ((t - 6) / (ROBE_FLY - 6)) ** 2 : 1; };
/** metres the robed crowd has walked toward the lens since ROBE_WALK */
export const robeWalkD = (f: number) => { const t = f - ROBE_WALK; return t <= 0 ? 0 : t < 12 ? (0.042 * t * t) / 24 : 0.042 * (t - 6); };
/** the crowd behind the three: rows of five, staggered */
export const ROBE_CROWD: V3[] = Array.from({ length: 20 }, (_, i) => { const r = Math.floor(i / 5), c = i % 5; return [PIAZZA[0] + (c - 2) * 1.25 + (r % 2 ? 0.6 : 0) + 0.15 * Math.sin(i * 2.7), 0, PIAZZA[2] - 1.5 - r * 1.35]; });
/** G scene E1 (user: "the characters are placed way too near ... keep the linen tent already ahead but dont show it at first"):
 *  down the road, far apart: the priests halt with their front row at P_HALT, the canopy waits on the road at CAN_REST with its
 *  bearers, the coffin rests on low trestles at C_REST. Lifted @920, it walks up from 936 (WALK_V), under the waiting canopy
 *  (its back poles pass @~986, "linen tent"), the canopy moves off as the coffin comes under it and they walk on together */
export const C_REST = 46, CAN_REST = 43, /* H1 v4: 40 left the coffin trailing 2-3 m behind the canopy the whole way up */ P_FRONT0 = 27, P_HALT = 35, WALK_V = 0.045, TR_Y = 0.0;
/** metres walked since f0 at WALK_V, easing in over `ease` frames */
export const walkD = (f: number, f0: number, ease = 12) => { const t = f - f0; return t <= 0 ? 0 : t < ease ? (WALK_V * t * t) / (2 * ease) : WALK_V * (t - ease / 2); };
/** scene H1 v3 (user on v2: "too much whip pan transition", "behind the banners scene is too short ... why is there a whip pan in
 *  that?", "the next whip pan is good"): ONE time skip, hidden in the whip into the town at SKIP. Before it the procession walks up
 *  the road at its own pace (one continuous take, no whips); after it the bier is in the passage, walking (V2) out of it and easing
 *  to a stop in the doorway at F_STOP; it is set down on "down" */
// v11: the canopy halts + is planted on the apron just outside the gate (in the 4.2 m passage it could never be wide enough to keep
// its poles clear of the bier party); from the town it is seen through the gateway
// r3 (user 2026-11-07: the whip + static joke "stops following the procession"): the skip now hides under the gatehouse roof in ONE
// continuous backward crane over the gate (craneH, 1088-1134); no whip anywhere in H
export const SKIP = 1122, SKIP2 = SKIP, V2 = 0.05, F_STOP = 1240, CAN_STOP = 26.6;
const backD = (t: number, E = 18) => (t <= 0 ? 0 : t < E ? (V2 * t * t) / (2 * E) : V2 * (t - E / 2));
export const coffinZ = (f: number) => (f < SKIP ? C_REST - walkD(f, 936) : GATE_COFFIN[2] + backD(F_STOP - f));
/** v3: lowered in place (no slide), set down on "down"; it stays along the passage here (the turn across the doorway belongs to the
 *  later scenes and still needs its own staged move with steps) */
export const SET_DOWN = { a: 1246, len: 22, rel: 1261, low: 0.5, thud: 1265 };
/** v9 (verifier: "the coffin is lowered but both bearers stand with their arms at their sides"): the bearers lower the bier from their
 *  shoulders to knee height in a deep crouch, hands on the poles (1246-1261), let go, and it drops the last 0.38 m with a thud on
 *  "down" (1265) and a small bounce. Returns the poles' underside height */
export const setDownY = (f: number) => {
  if (f < SET_DOWN.a) return BIER_Y;
  if (f < SET_DOWN.rel) return lerp(BIER_Y, SET_DOWN.low, smooth((f - SET_DOWN.a) / (SET_DOWN.rel - SET_DOWN.a)));
  if (f < SET_DOWN.thud) { const u = (f - SET_DOWN.rel) / (SET_DOWN.thud - SET_DOWN.rel); return SET_DOWN.low * (1 - u * u); }
  const t = f - SET_DOWN.thud; return 0.03 * Math.abs(Math.sin(t * 0.9)) * Math.exp(-t / 3);
};
/** the banners lead the canopy by this many metres (v3: 3.05 lined them up with the canopy bearers) */
export const BAN_LEAD = 3.6;
export const coffinAt = (f: number): { x: number; y: number; z: number; yaw: number; roll?: number } => {
  // y = the bier poles' underside: TR_Y on the trestles, BIER_Y on the shoulders (the bearers' crouch is the anticipation)
  const lift = f < 920 ? 0 : backOutK((f - 920) / 14);
  const z = coffinZ(f);
  // e3: alive, not a sliding box: it bobs on the bearers' steps while carried and rocks once as it lands on the shoulders
  const carried = f >= 936 && f < 1240 ? 0.018 * Math.sin((2 * Math.PI * (C_REST - coffinZ(f))) / 0.648) * smooth((f - 936) / 12) : 0;
  const tu = clamp01((f - TURN.a) / (TURN.b - TURN.a)), across = smooth(tu); // r3: turned across ON SCREEN on "set ... across" (was unseen at 1388: a teleport) // scene I1: set across just behind the door line (front pole at z 17.6): the leaves swing clear of it
  return { x: pathX(z), y: (f < SET_DOWN.a ? TR_Y + (BIER_Y - TR_Y) * lift : setDownY(f)) + carried + 0.55 * Math.sin(Math.PI * tu), z: z + 0.87 * across, yaw: Math.atan(pathSlope(z)) + (Math.PI / 2) * across, /* scene I1: turned across the doorway while every lens is outside with the army (unseen; it turned on its own in view at 1330) */
    roll: f >= 928 && f < 970 ? 0.05 * Math.exp(-(f - 928) / 9) * Math.sin((f - 928) * 0.75) : 0 };
};
function backOutK(u: number, k = 1.3) { const x = clamp01(u) - 1; return u <= 0 ? 0 : 1 + (k + 1) * x * x * x + k * x * x; }
/** G: the canopy comes over the coffin from the left (@975-1005), then rides with it; dropped at the trumpets */
/** the canopy moves off at 1000 and eases up to the coffin's pace, so the coffin is centred under it as their speeds meet */
export const CAN_L = (2 * (C_REST - walkD(990, 936) - CAN_REST)) / WALK_V;
const canZ = (f: number) => { const t = f - 990; return t <= 0 ? CAN_REST : t < CAN_L ? CAN_REST - (WALK_V * t * t) / (2 * CAN_L) : coffinZ(f); };
/** scene H1: after the skip the canopy rides over the bier and eases to a halt in the passage (CAN_STOP) as the bier walks on out
 *  from under it; then its bearers plant the four poles ("the pillars") on the ground, the front pair first. lift = metres the
 *  model rides above its build height (pole feet 0.1 m off the ground at 0), pitch tips it while one pair is down */
export const PLANT = { a: 1258, b: 1270, len: 10 };
export const canopyAt = (f: number) => {
  if (f >= SKIP) {
    const d = coffinZ(f) - CAN_STOP, z = CAN_STOP + 0.4 * Math.log1p(Math.exp(d / 0.4));
    const kf = smooth((f - PLANT.a) / PLANT.len), kb = smooth((f - PLANT.b) / PLANT.len), carried = 0.14 * smooth((f - SKIP - 20) / 20);
    const drop = (k: number) => lerp(carried, -0.1, k), yf = drop(kf), yb = drop(kb); // front (-z) and back pole feet heights
    const settle = f > PLANT.b + PLANT.len ? 0.012 * Math.sin((f - PLANT.b - PLANT.len) * 0.9) * Math.exp(-(f - PLANT.b - PLANT.len) / 6) : 0;
    return { x: pathX(z), y: 1.0, z, roll: 0, yaw: Math.atan(pathSlope(z)), lift: (yf + yb) / 2 + settle, pitch: Math.atan2(yf - yb, 2 * CAN_HZ), show: true } // r3: it stays planted (vanishing at 1390 was a teleport) // scene I1: gone with its bearers once the lens has passed over the apron;
  }
  const z = canZ(f);
  return { x: pathX(z), y: 1.0, z, roll: 0, yaw: Math.atan(pathSlope(z)), lift: 0, pitch: 0, show: true };
};
/** G: the priest column: 33 rows x 3 files, 1.1 m apart; marching out of the gate, halting short of the bier, turning
 *  round and leading it back up through the gate (rows keep their spacing) */
// scene E1: 12 rows (the front rows fill the frame; 33 rows reached back into the town and left no room to stand in front of them)
export const P_ROWS = 12, P_FILES = [-0.95, 0, 0.95];
/** metres marched out since the match cut (1.5 m/s, easing into the halt at P_HALT) */
export const marchD = (f: number) => { const t = f - MATCH_CUT, T = 172, v = 0.05; return t <= 0 ? 0 : t < T - 24 ? v * t : t < T ? v * (t - (t - (T - 24)) ** 2 / 48) : v * (T - 12); };
export const P_TURN = 1026, P_BACK = 1042;
/** scene H1: after the skip the column walks just ahead of the banners through the gate, then pulls ahead into the street (clear
 *  of the inner mouth before the laugh) and slows to a stroll */
/** metres covered from K[0][0] to f under a piecewise-linear speed (m/f) through knots [frame, v]; constant past the last knot */
const distPL = (K: number[][], f: number) => {
  let d = 0;
  for (let i = 0; i + 1 < K.length; i++) { const [a, va] = K[i], [b, vb] = K[i + 1]; if (f <= a) return d; const e = Math.min(f, b), ve = va + (vb - va) * (e - a) / (b - a); d += (va + ve) / 2 * (e - a); if (f <= b) return d; }
  return d + K[K.length - 1][1] * (f - K[K.length - 1][0]);
};
const P_RUN = [[SKIP, 0.03], [1150, 0.03], [1190, 0]]; // r3: they stop just down the street (front row z ~2.8): in K they flee toward the lens behind them
export const priestRun = (f: number) => distPL(P_RUN, f);
/** after SKIP the whole column is already down the street, behind the town-side lenses (none of them walks past a lens) */
export const priestZ = (row: number, f: number) => (f >= SKIP ? 4.6 - row * 1.1 - priestRun(f) : P_FRONT0 - row * 1.1 + marchD(f) - walkD(f, P_BACK, 10) - 6.6 * smooth((f - 1252) / 110)); // r1c: they lead on into the street
/** the row's facing: +1 = marching out (+z), -1 = turned round to lead (-z); the rows turn 1 f apart as the banners come up */
export const priestDir = (row: number, f: number) => { const t = P_TURN + row; return f < t ? 1 : f < t + 7 ? 1 - 2 * smooth((f - t) / 7) : -1; };
/** G: the bearers round the bier: 4 at the pole ends, 4 at the canopy poles, 2 banner bearers ahead */
/** bier poles at x = +-POLE_X (sicily.ts coffin); bearers stand 0.24 m outside them so the pole rests on the inner shoulder */
/** B2 memory: climber i (ladder k, slot j) height at frame f; climber 5 (ladder 2, the top slot) is the hero, hit on "month" */
export const climbH = (i: number, k: number, j: number, f: number) => 1.4 + j * 3.3 + (k % 2) * 0.6 + (0.42 + 0.05 * ((i * 7) % 4)) * Math.max(0, (f - 228) / FPS);
export const MEM_HERO = { i: 5, k: 2, j: 1, hit: 280 };
export const POLE_X = 0.62, BIER_Y = 1.10, HOVER_LEAD = 0.75;
export const BEAR = [[-0.86, -2.0], [0.86, -2.0], [-0.86, 2.0], [0.86, 2.0]] as const;
/** H1 v5 (user: "objects going through others"): the canopy is shorter (poles at z +-CAN_HZ, was 1.75) so the bier bearers at z +-2 walk
 *  clear of its poles, and its bearers stand 0.25 m outside their poles and a little beyond them (the pole beside the body, not through it) */
export const CAN_HZ = 1.2, CAN_HX = 2.0; // v11: poles at x +-2.0 (were 1.6, 0.7 m from the bier bearers: a pole crossed one from most angles)
// s10: straight outside or beyond the pole, some lens angle always put the pole through the body; diagonally off it (0.25 out, 0.35 in)
// the pole stays >= 0.3 m beside the body from every side
export const CAN_BEAR = [[-1.85, -0.85], [1.85, -0.85], [-1.85, 0.85], [1.85, 0.85]] as const;
/** v8 (user on v7: "repeated the same mistakes"; frames 1014-1068 still showed canopy poles crossing bearers): each canopy bearer
 *  stands on the CAMERA side of his pole, so the pole is behind or beside him, never drawn over his body. Before the skip the lenses
 *  are behind the procession (+z): back bearers beyond their pole, front ones inside it. After it the lenses are in the town (-z):
 *  mirrored, and a little nearer the poles in x (the passage walls are at +-2.1) */
// s15: "on the camera side" put the pole straight BEHIND the bearer (it rose out of his head). The offset from the pole must be at RIGHT
// ANGLES to the lens: the road lenses look from behind-right (az 96-172, view ~ (0.6, 0.8) in the road frame), so the offset is
// +-(0.32, -0.24); the town lenses look along the axis, so a sideways offset (front pair outside, back pair inside the poles)
export const canBearAt = (k: number, f: number): [number, number] => {
  const sx = k % 2 ? 1 : -1, back = k >= 2, pz = (back ? 1 : -1) * CAN_HZ;
  if (f >= SKIP) return [sx * 1.82, pz + (back ? 0.1 : -0.1)]; // v10: all on the outer lines (inside, the back pair hid behind the bier's back bearers); the high lens separates the depths
  return [sx * 1.92, pz - sx * 0.24];
}; // scene E1: canopy widened (poles +-1.6) so the bier bearers pass between them
/** H1: the joking guard by the right drum tower, walking along with the bier, then stopping */
export const jokerAt = (f: number): V3 => { const z = Math.max(25.7, coffinZ(f) - 0.4); return [2.55, FLOOR_C, z]; };
/** r3 (user 2026-11-07: "teleportation from the people of vikings"; "the viking soldiers need to just push through and break the gate
 *  and blow the soldiers out like a comedic scene"): nobody jumps any more. One army, seen the whole way:
 *  - Harald runs at the head, up the road, through the passage, leaps onto his own coffin on "sick" (HERO) and poses, hops off, runs on.
 *  - wave 1 (rows 0-1, 16 men) follows him in two single files (lanes x +-1.55 past the coffin), bowls the joker + laughers over at the
 *    inner mouth and runs on down the street.
 *  - wave 2 (rows 2-7, 48 men) arrives once the coffin is turned across: it queues 4 files wide in the passage behind the coffin + the
 *    bar men, jostling, until BURST ("inch"): it shoves the leaves off their pintles, vaults the coffin and pours into the street. */
export const ARMY_N = 64, ARMY_V = 0.3, HERO = { jump: 1438, land: 1446, off: 1463, down: 1470 }, BURST = 1694, COFFIN_TOP = 1.1;
export const TURN = { a: 1474, b: 1498 };
const soft = (d: number, k = 0.6) => k * Math.log1p(Math.exp(d / k));
/** army man k: position + what he is doing */
export const armyAt = (k: number, f: number): { p: V3; mode: "run" | "wait" | "stand"; wave: number } => {
  const row = Math.floor(k / 8), col = k % 8, jit = 0.35 * Math.sin(k * 1.9);
  if (row < 1) { // wave 1 (row 0): two single files of 4 behind Harald, lane by column half (all through before the turn)
    const lane = col < 4 ? -1 : 1, rank = col % 4, z = 21.6 + ARMY_V * (HERO.jump - f) + rank * 1.05 + 0.2 * jit;
    const xf = pathX(z) + (col - 3.5) * 0.95 + 0.25 * Math.sin(k * 3.7), xl = lane * (1.55 + 0.85 * smooth((15.8 - z) / 3.2));
    const x = lerp(xf, xl, smooth((30 - z) / 5));
    return { p: [x, gY(x, z), z], mode: "run", wave: 1 };
  }
  const i = k - 8, rank = Math.floor(i / 4), file = i % 4, Q = 20.5 + rank * 0.85;
  const cz = 32.5 + ARMY_V * (HERO.jump - f) + rank * 0.85 + 0.25 * jit; // where the charge would have him
  const fx = (file - 1.5) * 0.95 + 0.08 * Math.sin(k * 2.3);
  if (f < BURST) {
    const z = Q + soft(cz - Q), x = lerp(pathX(cz) + (col - 3.5) * 1.0 + 0.25 * Math.sin(k * 3.7), fx, smooth((32 - cz) / 6)) + (cz < Q + 0.3 ? 0.07 * Math.sin((f + k * 7) * 0.31) : 0);
    return { p: [x, gY(x, z), z], mode: cz - Q > 0.4 ? "run" : "wait", wave: 2 };
  }
  // the burst: rank by rank (2 f apart) they surge, vault the coffin (across at z 18.22), fan out in the street, pull up short of the priests
  // r4 K: then they keep coming, slowly, into the forecourt after the fleeing priests (never reaching them)
  const adv = 0.07 * Math.max(0, Math.min(f - 1740, 110)), t = Math.max(0, f - BURST - rank * 2), run = t < 5 ? (0.3 * t * t) / 10 : 0.3 * (t - 2.5), stop = 5.2 + rank * 0.95 + 0.3 * Math.sin(k) - adv;
  const zz = stop + soft(Q - run - stop, 0.8);
  const hop = zz > 17.0 && zz < 19.5 ? 0.85 * Math.sin((Math.PI * (19.5 - zz)) / 2.5) : 0;
  const x = lerp(fx, (file - 1.5) * 1.6 + 0.2 * Math.sin(k * 1.3), smooth((16.4 - zz) / 4));
  return { p: [x, hop, zz], mode: zz - stop > 0.5 || (f > 1740 && f < 1850) ? "run" : "stand", wave: 2 };
};
/** Harald: runs at the head, leaps onto his coffin (lands on "sick"), poses backlit, hops off and runs into the town */
export const haraldAt = (f: number): { p: V3; mode: "run" | "stand" | "jump"; glow: number } => {
  if (f < HERO.jump) { const z = 20.3 + ARMY_V * (HERO.jump - f), x = pathX(z); return { p: [x, gY(x, z), z], mode: "run", glow: 0 }; }
  if (f < HERO.land) { const u = (f - HERO.jump) / (HERO.land - HERO.jump); return { p: [0, COFFIN_TOP * u + 0.7 * Math.sin(Math.PI * u), lerp(20.3, 17.9, u)], mode: "jump", glow: 0 }; }
  if (f < HERO.off) { const u = smooth((f - HERO.land) / 4); return { p: [0, COFFIN_TOP, lerp(17.9, 17.45, u)], mode: "stand", glow: smooth((f - HERO.land + 2) / 6) * (1 - smooth((f - HERO.off + 3) / 5)) }; }
  if (f < HERO.down) { const u = (f - HERO.off) / (HERO.down - HERO.off); return { p: [lerp(0, -0.9, u), COFFIN_TOP * (1 - u) + 0.55 * Math.sin(Math.PI * u), lerp(17.45, 14.6, u)], mode: "jump", glow: 0 }; }
  const t = f - HERO.down, z = 14.6 - (t < 6 ? (ARMY_V * t * t) / 12 : ARMY_V * (t - 3)), x = lerp(-0.9, -2.3, smooth(t / 14));
  return { p: [x, 0, z], mode: "run", glow: 0 };
};
/** J: the iron bars rammed in from behind the coffin into each leaf: left lands on "jammed" (1526), right on "bar" (1554); the burst
 *  knocks them away with the leaves */
export const barAt = (f: number, s: number) => ({ k: smooth((f - (s < 0 ? 1514 : 1542)) / 12), show: f >= 1500 && f < BURST + 2 });
/** r3: the burst rips the leaves off their pintles: a slam open (leafAt), then each tips over flat into the street about its bottom
 *  edge (world.ts rotation.z) with a shove toward the town */
/** r4 K (user 2026-11-07: the priests' scene "looking weird from that angle", "the camera in the same position", "the priests running
 *  awkwardly", "way too long"): they gape at the burst, whirl round in a ripple on "fought" (the rows nearest the gate first) and
 *  stampede across the forecourt to the church door with real run cycles, the leaders shoving each other to be first; at the door they
 *  pile up shoving to get in first. FLEE = the first whirl; DOOR = the church portal (sicily.ts church(): south front z -17.5) */
export const FLEE = 1733, DOOR: [number, number] = [CHURCH[0], CHURCH[2] + 6.5];
/** pile slot j (0 = nearest the door): 7 layers fanning out from the portal, arrival order = rows nearest the church first */
export const PILE: [number, number][] = (() => { const out: [number, number][] = [], n = [3, 4, 5, 6, 6, 6, 6];
  n.forEach((m, L) => { for (let k = 0; k < m; k++) out.push([DOOR[0] + (k - (m - 1) / 2) * (0.5 + 0.04 * L) + 0.2 * Math.sin(L * 3 + k * 1.7), DOOR[1] + 0.55 + L * 0.62 + 0.22 * Math.cos(k * 2.1 + L)]); }); // s2: packed + ragged (a 0.62 m grid read as people standing about)
  return out; })();
/** the church steps under a priest's feet (two steps in front of the portal) */
export const stepY = (x: number, z: number) => (Math.abs(x - DOOR[0]) < 2.4 ? 0.18 * smooth((DOOR[1] + 1.55 - z) / 0.3) : 0) + (Math.abs(x - DOOR[0]) < 1.9 ? 0.16 * smooth((DOOR[1] + 0.95 - z) / 0.3) : 0);
export const leafBreak = (f: number, s: number) => { const t = f - BURST - (s > 0 ? 1 : 0); if (t < 0) return { tilt: 0, dz: 0 };
  return { tilt: 1.48 * Math.min(1, (t / 15) ** 2), dz: -1.3 * easeOut(t / 9) }; };
/** J: the four bier bearers in the doorway: two between the leaves bracing them open (side push, facing out), two behind the coffin
 *  ramming the bars (x, z, side) */
export const J_BEAR: [number, number, number][] = [[-0.92, 16.35, -1], [0.92, 16.35, 1], [-1.25, 19.15, -1], [1.25, 19.15, 1]];
/** J: the guards shoving each leaf from the town side */
// v1c: on each leaf a chain push: one at the leaf's end, the next behind him pushing his back (side by side they stacked from the lens)
export const PUSHERS: [number, number, number][] = [[-1, -1.55, 15.95], [-1, -2.25, 15.45], [1, 1.55, 15.95], [1, 2.25, 15.45]];

// ---------------- shots ----------------
export type Light = LightName;
export type Place = "hall" | "town" | "road" | "camp" | "gate";
/** sunW: a WORLD direction toward the sun (takes that share one sun across shot ids); groups: named set groups to show /
 *  hide in this shot (world.ts); past: the memory look (Bridge.tsx), ramped by memAt */
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place; sunAz?: number; sunEl?: number; sunW?: V3; show?: string[]; hide?: string[] };
const SH = (id: number, a: number, b: number, light: Light, place: Place, o: Partial<ShotDef> = {}): ShotDef => ({ id, a, b, light, place, ...o });
const SUN_GATE: V3 = [0.62, 0.74, 0.27];
const SUN_TOWN: V3 = [-0.35, 0.8, -0.5]; // v8: high, from the town side: the inner gate face, the street and the passage mouth lit // high, from the east-south-east: faces both ways round the gate get a 3/4 key
export const SHOTS: ShotDef[] = [
  SH(1, 0, 236, "day", "gate", { sunW: SUN_GATE, hide: ["ladderPast", "buildPast"], show: ["bigTown"] }),
  SH(2, 236, 300, "day", "gate", { sunW: SUN_GATE, show: ["ladderPast"], hide: ["nowOnly", "buildPast"] }),
  SH(3, 300, 422, "day", "gate", { sunW: [-0.45, 0.76, 0.47], hide: ["ladderPast", "buildPast"] }), // scene C v1b (user: no timelapse, start right after B): the present wall; sun from the south-west lights the west cliff face in the aerial
  SH(4, 422, 540, "night", "camp"),
  SH(5, 540, 647, "nightin", "hall", { sunAz: 58, sunEl: 55 }),
  SH(6, 647, 750, "golden", "hall", { sunAz: 130, sunEl: 58 }), // scene E1: high enough to light the pit walls (ref 11: orange earth, not violet shade)
  SH(7, 750, 812, "nightin", "hall", { sunAz: 58, sunEl: 55, show: ["bishopBench"] }),
  SH(13, 812, 862, "day", "gate", { sunW: SUN_GATE, hide: ["ladderPast", "buildPast"] }), // scene E3: the robing (its own shot: a moving dissolve into the march)
 // v8: no trestles (verifier: "a sawhorse on the path for no reason")
  // v9 (verifier: every fly-over from the march to the bier showed empty road: the bier is behind the march lens): a 10 f moving
  // dissolve on "Then" (the refs' main scene change) onto a steady behind-right 3/4 of the bier as the bearers lift it
  SH(15, 862, SKIP, "day", "gate", { sunW: SUN_GATE, hide: ["ladderPast", "buildPast"] }),
  // v8: inside the town the sun comes from the town side (the gatehouse shade turned the whole street navy and the red coffin purple:
  // "shadow glitches"); the switch sits in the whip at SKIP (shot 14 = the whip's landing + the joke's first frames)
  SH(14, SKIP, 1131, "day", "gate", { sunW: SUN_TOWN, hide: ["ladderPast", "buildPast"] }),
  // v10 (verifier: at the 9 -> 10 boundary the passage roof vanished: the sight-line culler clears the roof for shot 10's later fly
  // through the passage): shot 9 runs on to the start of that fly, so the switch sits inside a fast move
  // scene I1: the id boundaries sit inside the two flights over the gatehouse (culling + shadow frustum change unseen)
  SH(9, 1131, 1374, "day", "gate", { sunW: SUN_TOWN, hide: ["ladderPast", "buildPast"] }),
  SH(10, 1374, 1414, "day", "gate", { sunW: SUN_TOWN, hide: ["ladderPast", "buildPast"] }),
  SH(11, 1414, 1707, "day", "gate", { sunW: SUN_TOWN, hide: ["ladderPast", "buildPast", "streetLaundry"] }),
  SH(12, 1707, TOTAL, "day", "gate", { sunW: SUN_TOWN, hide: ["ladderPast", "buildPast", "streetLaundry"] }), // r3 grid: blank white cloth cards over the retreat
];
/** r5: the fly-through the gate (frames): left out of the whole-shot lens paths that hide props (world.ts hideNear) and cards (cast.ts onLens),
 *  which otherwise deleted the passage vault and the chief on his coffin for the whole of shot 11 */
export const FLY_THRU: [number, number] = [1362, 1434];
export const WHIP_CUTS: Record<number, [number, number]> = {};
/** 8 f dissolves only at the time / place jumps; shots 8-12 are one continuous take */
export const XFADE: Record<number, number> = { 2: 8, 3: 8, 4: 8, 5: 8, 6: 8, 7: 14, 13: 14, 15: 14 } /* r3: the robing dissolves straight into shot 15 (march -> lift is one crane) */; // 7: the gold heap melts into the priests (scene E1)
const WHIPS: [number, number][] = [[174, 60]]; // scene B v1: the whip past the drum tower; H1: the skip whip
export const whipBlur = (f: number) => WHIPS.reduce((m, [c, a]) => { const n = f - c; return n < -5 || n > 5 ? m : Math.max(m, a * Math.exp(-((n + 0.5) ** 2) / 6)); }, 0);
export const FLASH_AT = -1000;
/** scene A v3 camera motion blur (a 180-degree shutter): the on-screen motion (px at 1080x1920) of the frame-centre
 *  subject from f to f+1; Bridge.tsx blurs the shot layer along x / y once it passes ~22 px/f (fast legs strobed at
 *  30 fps and read as flicker). Slow moves stay crisp. */
export const motionBlur = (f: number): [number, number] => {
  const sa = shotAt(f); if (shotAt(f + 1).id !== sa.id) return [0, 0];
  const a = camAt(sa.id, f), b = camAt(sa.id, f + 1);
  const fw = [b.look[0] - b.pos[0], b.look[1] - b.pos[1], b.look[2] - b.pos[2]], L = Math.hypot(fw[0], fw[1], fw[2]) || 1;
  const F = [fw[0] / L, fw[1] / L, fw[2] / L], rl = Math.hypot(F[0], F[2]) || 1, R = [-F[2] / rl, 0, F[0] / rl];
  const U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const v = [a.look[0] - b.pos[0], a.look[1] - b.pos[1], a.look[2] - b.pos[2]], z = v[0] * F[0] + v[1] * F[1] + v[2] * F[2];
  if (z < 0.3) return [0, 0];
  const fpx = 960 / Math.tan((b.fov * Math.PI) / 360), dx = Math.abs(((v[0] * R[0] + v[2] * R[2]) / z) * fpx), dy = Math.abs(((v[0] * U[0] + v[1] * U[1] + v[2] * U[2]) / z) * fpx);
  const mb = (s: number) => (s > 40 ? Math.min(9, 0.1 * (s - 30)) : 0); // v4: lighter (user: too much blur on the talker)
  return [mb(dx), mb(dy)];
};
export const shotOf = (id: number) => SHOTS.find((s) => s.id === id) ?? SHOTS[0];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (let k = 1; k < SHOTS.length; k++) {
    const s = SHOTS[k], x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: SHOTS[k - 1].id, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 0.5) / x }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};
/** the memory look (storyboard: "colors become a bit less saturated"): 1 = full memory, per shot layer */
// scene C (user): the colour comes back as the lens starts its rise into the aerial (v1b: right at the cut from B, f300)
export const memAt = (id: number, f: number) => (id === 2 ? 1 : id === 3 ? 1 - smooth((f - 298) / 24) : 0);

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const dist = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const tanH = (fov: number) => Math.tan((fov * Math.PI) / 360);
/** perceived-uniform blend: image scale ~ 1/distance, so log(distance to the destination's look point) moves with k */
const mix = (a: Cam, b: Cam, k: number): Cam => {
  const dA = dist(a.pos, b.look), dB = dist(b.pos, b.look);
  const s = Math.abs(dA - dB) < 1e-6 ? k : (dA - dA ** (1 - k) * dB ** k) / (dA - dB);
  return {
    pos: a.pos.map((v, i) => v + (b.pos[i] - v) * s) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * s) as V3,
    fov: (360 / Math.PI) * Math.atan(tanH(a.fov) ** (1 - k) * tanH(b.fov) ** k), roll: a.roll + (b.roll - a.roll) * k,
  };
};
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 23)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** quadratic Bezier through control point c */
const bez3 = (a: V3, c: V3, b: V3, t: number): V3 => [0, 1, 2].map((i) => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * c[i] + t * t * b[i]) as V3;
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** a held framing that creeps in: pos -> look, fov, push rate from f0 (optional punch) */
const hold = (pos: V3, look: V3, fov: number, f0: number, rate = 0.0025, roll = 0, punch = 0) => (f: number): Shot =>
  dolly(pos, look, pushK(f, f0, rate, punch), { fov, roll });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ---------------- r9 framing solver ----------------
// User 2026-11-04: "there is always an issue with the framing: too zoomed in, or left, or right, or down". Every shot is
// now placed by numbers instead of hand-typed lens positions: the focal point P sits at screen (sx, sy) in ndc (+ = right
// / up), a subject H metres tall fills k of the frame height (skill: heroes ~35-55 %), seen from orbit azimuth az (deg,
// 0 = from +z, 90 = from +x) and elevation el (deg, + = from above). world.ts frames by lens shift with the look point
// FRAME_UP (0.16 ndc) above the centre; the look point is offset so P lands where asked.
type Orb = { P: V3; az: number; el: number; fov: number; r?: number; H?: number; k?: number; sx?: number; sy?: number; roll?: number };
const FRAME_NDC = 0.16;
const orbit = (o: Orb): Shot => {
  const tv = Math.tan((o.fov * Math.PI) / 360), th = (tv * 9) / 16;
  const r = o.r ?? (o.H ?? 1.7) / (2 * (o.k ?? 0.45) * tv);
  const a = (o.az * Math.PI) / 180, e = (o.el * Math.PI) / 180;
  const d: V3 = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const hl = Math.hypot(d[0], d[2]) || 1, R: V3 = [d[2] / hl, 0, -d[0] / hl]; // screen right, seen from the lens
  const sx = o.sx ?? 0, sy = o.sy ?? 0;
  return { pos: [o.P[0] + d[0] * r, o.P[1] + d[1] * r, o.P[2] + d[2] * r],
    look: [o.P[0] - R[0] * sx * r * th, o.P[1] - (sy - FRAME_NDC) * r * tv, o.P[2] - R[2] * sx * r * th], fov: o.fov, roll: o.roll ?? 0 };
};
/** skill: eased moves that never stop dead (about 60 % eased, 40 % linear) */
const ez = (u: number) => { const x = clamp01(u); return 0.6 * glide(x) + 0.4 * x; };
/** one shot = framing A easing to framing B over [g0, g1] (its one motivated move) plus a slow push-in from p0; `follow`
 *  makes P track a moving subject, the look trailing it by 3 f */
const move = (A: Orb, B: Partial<Orb>, g0: number, g1: number, push = 0.0015, p0 = g0, follow?: (f: number) => V3) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), L = (x: number, y: number | undefined) => (y === undefined ? x : x + (y - x) * u);
  const P0 = follow ? follow(f - 3) : A.P, P: V3 = B.P && !follow ? [L(A.P[0], B.P[0]), L(A.P[1], B.P[1]), L(A.P[2], B.P[2])] : P0;
  const o: Orb = { P, az: L(A.az, B.az), el: L(A.el, B.el), fov: L(A.fov, B.fov), sx: L(A.sx ?? 0, B.sx), sy: L(A.sy ?? 0, B.sy), roll: L(A.roll ?? 0, B.roll) };
  const grow = Math.exp(push * Math.max(0, f - p0));
  if (A.r !== undefined) o.r = L(A.r, B.r) / grow; else { o.H = A.H; o.k = L(A.k ?? 0.45, B.k) * grow; }
  return orbit(o);
};
type Pl = { pos: V3; look: V3; fov: number; roll?: number };
/** an explicit lens path (ground-level and gate shots): A eases to B over [g0, g1], plus a slow push from p0 */
const line = (A: Pl, B: Partial<Pl>, g0: number, g1: number, push = 0.0012, p0 = g0) => (f: number): Shot => {
  const u = ez((f - g0) / Math.max(1, g1 - g0)), M = (x: V3, y?: V3): V3 => (y ? [x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u, x[2] + (y[2] - x[2]) * u] : x);
  return dolly(M(A.pos, B.pos), M(A.look, B.look), pushK(f, p0, push), { fov: A.fov + ((B.fov ?? A.fov) - A.fov) * u, roll: A.roll ?? 0 });
};

/** r13 the reference's flight to a far place (ref 13 railroad f262-300: up out of the canyon, the far town level on the
 *  horizon, a rush with streaks, a hard brake into the new framing). ONE move A -> B over [f0, f1]: the look settles on
 *  the destination by `lookBy` of the move, the lens path bends through C, the image of B's look point grows at a
 *  log-uniform rate (perceived-uniform approach) on a smootherstep with a late peak; zoomAt adds the streaks. */
const fly = (A: Shot, B: Shot, C: V3, f0: number, f1: number, lookBy = 0.4) => (f: number): Shot => {
  const x = clamp01((f - f0) / (f1 - f0)), u = glide(x ** 1.2);
  const dA = dist(A.pos, B.look), dB = dist(B.pos, B.look);
  const s = Math.abs(dA - dB) < 1e-6 ? u : (dA - dA ** (1 - u) * dB ** u) / (dA - dB);
  const q = (i: number) => (1 - s) ** 2 * A.pos[i] + 2 * (1 - s) * s * C[i] + s * s * B.pos[i];
  return { pos: [q(0), q(1), q(2)], look: L3(A.look, B.look, smooth(x / lookBy)), roll: lerp(A.roll ?? 0, B.roll ?? 0, u),
    fov: (360 / Math.PI) * Math.atan(tanH(A.fov ?? 40) ** (1 - u) * tanH(B.fov ?? 40) ** u) };
};


/** turn a framing's look about its lens (the whip swing) */
const yawLook = (c: Shot, a: number): Shot => {
  if (!a) return c;
  const vx = c.look[0] - c.pos[0], vz = c.look[2] - c.pos[2];
  return { ...c, look: [c.pos[0] + vx * Math.cos(a) - vz * Math.sin(a), c.look[1], c.pos[2] + vx * Math.sin(a) + vz * Math.cos(a)] };
};

const blendS = (a: Shot, b: Shot, k: number): Shot => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });


// ---------------- the cameras ----------------
const G0 = (x: number, z: number) => (z < 30 ? 0 : gY(x, z));
const Pp = (x: number, y: number, z: number): V3 => [x, y + G0(x, z), z];
const CI = CHURCH_IN;
const spyHead = (f: number): V3 => { const s = spyCamp(f); return [s[0], s[1] + 0.95, s[2]]; };
/** scene C v1 (user 2026-11-07: "move the camera to an aerial view ... show the castle area ... golden highlight ... then
 *  move the camera back to the gate and closing it"; v1b: "no timelapse, start it directly after the B scene"): ONE move.
 *  From scene B's last framing (memory look, dissolving to the present wall) -> from f300 it
 *  rises and swings west round the castle centre C_P (rise first: elevation leads the orbit) into an aerial over the sea
 *  west of the headland (the castle, its cliff and the surf in one frame) -> a slow drift while the gold trace runs ->
 *  from f368 it spirals back down the south-west side onto the gate at eye level, landing f398 as the leaves swing shut */
// v1b: the aerial centre sits on the west wall (castle in the top half, the cliff + surf in the bottom half), lens far out over the sea
const C_P: V3 = [-24, 1, -12];
const C_AIR = { az: -105, el: 56, r: 165, fov: 62 };
/** r5 (user: "the castle doesn't feel centred ... the castle still needs to stay almost at the center frame"): the aerial LOOKS at the
 *  castle's middle while the lens keeps its orbit round the west wall (over the sea), so the cliff + surf stay in the bottom of the frame */
const C_LOOK: V3 = [1, 1, -10];
const C_GATE: { pos: V3; look: V3 } = { pos: [0.5, 1.75, 31.8], look: [0, 2.6, 21.0] };
const sphOf = (p: V3, c: V3 = C_P) => { const d: V3 = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], r = Math.hypot(...d); return { az: (Math.atan2(d[0], d[2]) * 180) / Math.PI, el: (Math.asin(d[1] / r) * 180) / Math.PI, r }; };
const onSph = (az: number, el: number, r: number, c: V3 = C_P): V3 => { const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180; return [c[0] + Math.sin(a) * Math.cos(e) * r, c[1] + Math.sin(e) * r, c[2] + Math.cos(a) * Math.cos(e) * r]; };
const endB = (f: number): Shot => dolly([-17.2, 12.0, 34.0], [-17.0, 6.6, 21.4], pushK(f, 284, 0.002), { fov: 54 }); // = CAMS[1] key 238 once landed
const C_S0 = sphOf(endB(300).pos), C_SG = sphOf(C_GATE.pos, C_GATE.look);
const azHold = (f: number) => C_AIR.az - 8 * smooth((f - 322) / 50); // the drift overlaps the rise's landing (no dead stop)
const sceneC = (f: number): Shot => {
  if (f < 300) return endB(f);
  if (f < 358) {
    const uA = glide((f - 304) / 30), uR = glide((f - 300) / 20), uE = glide((f - 300) / 14), lk = glide((f - 302) / 24); // v1d: back off + rise first, swing later (v1b/c flew over the SW tower top)
    const az = C_S0.az + (azHold(f) - C_S0.az) * uA, el = C_S0.el + (C_AIR.el - C_S0.el) * uE, r = C_S0.r * (C_AIR.r / C_S0.r) ** uR * Math.exp(-0.0016 * Math.max(0, f - 340));
    return { pos: onSph(az, el, r), look: L3(endB(300).look, C_LOOK, lk), fov: lerp(54, C_AIR.fov, uA) };
  }
  if (f < 398) {
    // v1b: the orbit centre slides from the aerial centre to the gate (v1 skimmed the drum tower at f384)
    // v1c: the lens swings round to the gate's front while still high (uA leads), only then shrinks + drops (v1b skimmed the drum)
    const rH = C_AIR.r * Math.exp(-0.0016 * 18), uC = glide((f - 362) / 30), uA = glide((f - 358) / 26), uR = glide((f - 366) / 32), uE = glide((f - 376) / 22), c: V3 = [lerp(C_P[0], C_GATE.look[0], glide((f - 358) / 18)), lerp(C_P[1], C_GATE.look[1], uC), lerp(C_P[2], C_GATE.look[2], uC)]; /* v1d: onto the gate axis first (the drum filled f380) */
    const lc: V3 = [lerp(C_LOOK[0], c[0], glide((f - 358) / 20)), lerp(C_LOOK[1], c[1], uC), lerp(C_LOOK[2], c[2], glide((f - 358) / 24))];
    return { pos: onSph(azHold(f) + (C_SG.az - azHold(f)) * uA, C_AIR.el + (C_SG.el - C_AIR.el) * uE, rH * (C_SG.r / rH) ** uR, c), look: lc, fov: lerp(C_AIR.fov, 50, uR) };
  }
  return dolly(C_GATE.pos, C_GATE.look, pushK(f, 398, 0.0014, 0.007, 16), { fov: 50 });
};
/** scene D v1: a Hermite glide through timed knots (velocity from the neighbours, zero at the ends) */
const knotPath = (K: { f: number; pos: V3; look: V3; fov: number }[]) => (f: number): Shot => {
  const ff = Math.max(K[0].f, Math.min(K[K.length - 1].f, f)); let i = 0; while (i < K.length - 2 && ff > K[i + 1].f) i++;
  const a = K[i], b = K[i + 1], T = b.f - a.f, u = (ff - a.f) / T, u2 = u * u, u3 = u2 * u;
  const vel = (j: number, key: "pos" | "look"): V3 => (j === 0 || j === K.length - 1 ? [0, 0, 0] : ([0, 1, 2].map((c) => (K[j + 1][key][c] - K[j - 1][key][c]) / (K[j + 1].f - K[j - 1].f)) as V3));
  const h = (key: "pos" | "look"): V3 => { const va = vel(i, key), vb = vel(i + 1, key); return [0, 1, 2].map((c) => (2 * u3 - 3 * u2 + 1) * a[key][c] + (u3 - 2 * u2 + u) * T * va[c] + (-2 * u3 + 3 * u2) * b[key][c] + (u3 - u2) * T * vb[c]) as V3; };
  return { pos: h("pos"), look: h("look"), fov: lerp(a.fov, b.fov, smooth(u)) };
};
const gp = (x: number, y: number, z: number): V3 => [x, PLAIN_Y + y, z];
const spyTake = knotPath([
  // scene D v4 (user on v3: "the tent staying in place when the camera moves"): v3 turned about a look point near the tent
  // front, so the tent sat still on screen while the ground swung under it. Now a sideways truck WITH the spy (lens and look
  // travel together, the tent front + the barrels slide past at their own speeds), then the push over his shoulder
  { f: 404, pos: gp(4.6, 1.5, 102.4), look: gp(4.8, 1.0, 108.8), fov: 54 },
  { f: 430, pos: gp(5.5, 1.5, 102.4), look: gp(5.7, 1.0, 108.8), fov: 54 }, // the spy behind the barrel row
  { f: 458, pos: gp(7.0, 1.5, 102.5), look: gp(7.2, 1.0, 108.9), fov: 58 }, // he freezes; the guard stirs (x grows to screen LEFT here)
  { f: 500, pos: gp(7.75, 1.45, 106.0), look: gp(7.5, 1.15, 109.5), fov: 52 }, // over his shoulder at the cloth
  { f: 526, pos: gp(7.55, 1.35, 108.75), look: gp(7.95, 1.0, 114.4), fov: 52 }, // into the gap
  { f: 546, pos: gp(7.57, 1.33, 108.95), look: gp(7.95, 1.0, 114.4), fov: 52 },
]);
/** D2 scene E1: the lens trucks with the running spy on his front-right (he runs to screen right with room ahead), lags as he
 *  slows so the bishop comes in on the right, and settles into the two-shot; E: a push up onto the bubble over the spy */
const runCam = (f: number): Shot => {
  const s = spyChurch(f), u = glide((f - 552) / 32);
  const fp: V3 = [s[0] + 3.8, 1.55, s[2] - 2.6], fl: V3 = [s[0] - 0.05, 1.0, s[2] - 0.25]; // 3/4 front (no side-view run, LESSONS 4); s1: a 0.9 m lead pushed him off the left edge
  return dolly(L3(fp, TS_POS, u), L3(fl, TS_LOOK, u), pushK(f, 584, 0.0012), { fov: 50 });
};
const BUB_POS: V3 = [BUBBLE[0] + 0.845 * 2.9, BUBBLE[1] - 0.1, BUBBLE[2] + 0.535 * 2.9];
/** F1 scene E1 (ref 11 f0-60): eye level at the foot of the grave (dug earth on the left, the bishop + a priest at the far
 *  right corner), the lens rides forward and up along the grave's axis into a top-down view of the open coffin, then back out
 *  and round onto the bishop, who now sits on a heap of gold (on "gold") */
const g6 = (x: number, y: number, z: number): V3 => [GRAVE[0] + x, y, GRAVE[2] + z];
const graveTake = knotPath([
  { f: 640, pos: g6(-4.35, 1.75, 0.9), look: g6(0.55, 0.6, 0.72), fov: 50 },
  { f: 660, pos: g6(-4.0, 1.8, 0.85), look: g6(0.55, 0.55, 0.7), fov: 50 },
  // s2: centred on his head-to-hips span (LESSONS 3), the lens behind his feet (his body ran off the bottom of the frame)
  { f: 682, pos: g6(-1.75, 3.5, 0.06), look: g6(-0.05, -PIT.d, 0.0), fov: 50 },
  { f: 696, pos: g6(-1.7, 3.15, 0.05), look: g6(-0.05, -PIT.d, 0.0), fov: 50 },
  { f: 704, pos: g6(-2.9, 2.75, 1.5), look: g6(0.4, 0.2, 1.3), fov: 50 }, // s3: back out first (the lens skimmed the heap on the way)
  { f: 714, pos: [BISH6[0] + LENS6[0], BISH6[1] + LENS6[1], BISH6[2] + LENS6[2]], look: [BISH6[0] + LOOK6[0], BISH6[1] + LOOK6[1], BISH6[2] + LOOK6[2]], fov: 50 },
  { f: 758, pos: [BISH6[0] + LENS6[0] * 0.95, BISH6[1] + LENS6[1], BISH6[2] + LENS6[2] * 0.95], look: [BISH6[0] + LOOK6[0], BISH6[1] + LOOK6[1], BISH6[2] + LOOK6[2]], fov: 50 },
]);
/** F2: the same framing on the bishop in the church (the dissolve swaps only the gold for the priests), then a slow pull back */
const L7: V3 = [BISH7[0] + LENS6[0] * 0.97, BISH7[1] + LENS6[1], BISH7[2] + LENS6[2] * 0.97], K7: V3 = [BISH7[0] + LOOK6[0], BISH7[1] + LOOK6[1], BISH7[2] + LOOK6[2]];
/** G0 the robing (front-on, centred on the three) and, after the match cut, the same framing on the front row marching out */
const robeOrbit = (f: number): Shot => {
  const u1 = glide((f - 806) / 40), u2 = glide((f - 842) / 30), w = robeWalkD(f), P: V3 = [ROBE_ROW[0], 1.25, ROBE_ROW[2] + w];
  const az = (lerp(lerp(26, -14, u1), 0, u2) * Math.PI) / 180, r = lerp(lerp(5.4, 4.7, u1), 7.4, u2) + 0.35 * w, h = lerp(1.5, 2.3, u2);
  return { pos: [P[0] + Math.sin(az) * r, h, P[2] + Math.cos(az) * r], look: P, fov: 50 };
};
const marchCam = (f: number): Shot => {
  const z0 = priestZ(0, f), d = MATCH_D * pushK(f, 794, 0.0011), x0 = pathX(z0), zl = z0 + d;
  return { pos: [pathX(zl), 2.5 + G0(pathX(zl), zl), zl], look: [x0, 1.0 + G0(x0, z0), z0], fov: 52 }; // v8: 1.6 m stacked the rows' heads into one lump (verifier)
};
/** G1-G3: from the lift (front-right 3/4 of the bier, the canopy outside the frame) the lens trucks with the walking bier,
 *  swings to its side as it comes under the canopy and the banners, then runs ahead onto the singing priests, front-on 3/4 */
const orbitWalk = (P: V3, z: number, az: number, r: number, h: number): Shot => {
  const sl = pathSlope(z), n = Math.hypot(sl, 1), fx = -sl / n, fz = -1 / n, rx = -fz, rz = fx, a = (az * Math.PI) / 180;
  const dx = fx * Math.cos(a) + rx * Math.sin(a), dz = fz * Math.cos(a) + rz * Math.sin(a), lx = P[0] + dx * r, lz = P[2] + dz * r;
  return { pos: [lx, Math.max(P[1] - 1.0 + h, G0(lx, lz) + 0.4), lz], look: P, fov: 50 }; // e3: may go low (the lift's hero angle)
};
const liftCam = (f: number): Shot => {
  const c = coffinAt(f), cg = G0(c.x, c.z), uA = glide((f - 936) / 64), uB = glide((f - 996) / 64), uC = glide((f - 1052) / 52);
  const lead = lerp(0, 2.2, uB), lx = c.x - pathSlope(c.z) * lead / Math.hypot(pathSlope(c.z), 1), lz = c.z - lead / Math.hypot(pathSlope(c.z), 1);
  const Pc: V3 = [lx, G0(lx, lz) + lerp(1.9, 1.6, uB), lz]; // s3/s10: aim higher so the bier sits mid-frame (less grass)
  const z0 = priestZ(0, f), x0 = pathX(z0), Pp: V3 = [x0, G0(x0, z0) + 1.35, z0];
  const P = L3(Pc, Pp, uC), z = lerp(c.z, z0, uC);
  // scene E3 (user: "the lifting looks weird because of the camera and stillness ... way too cluttered ... use dynamic camera movements"):
  // a LOW lens beside the bier (ground level is level across the road, so the bier rises against open sky, the camp below the
  // frame), craning up WITH the lift, then trucking along as they walk, rising and swinging to their side under the canopy
  const uL = glide((f - 914) / 24);
  // s8: from the side the 4 m bier is wider than a 9:16 frame at 6 m (the bearers fell off both edges): 7-8 m and a wider lens
  // s9: a low lens sat below the road's edge (slope + a tree shadow filled the frame): side-on at the bier's height, the whole bier
  // in frame, craning up and swinging forward round it as it lifts and walks off (the move IS the beat)
  const az = lerp(lerp(lerp(lerp(96, 78, uL), 64, uA), 100, uB), 36, uC), r = lerp(lerp(lerp(8.8, 8.3, uL), 8.6, uA), 10.0, uB) * (1 - uC) + 9.0 * uC, h = lerp(lerp(lerp(lerp(1.75, 2.4, uL), 2.9, uA), 3.3, uB), 2.0, uC);
  void cg;
  // v1 playback: the hymn lens drifted into the column's path (a cross staff swept the lens at 1118): it stays beside the road
  // (>= 3.6 m off the column's centre line) and short of the gate towers (z >= 29.2); the priests walk past it into the gate
  // s5: clamped beside them it stood too close (faces filled the frame): the hymn lens is ~6 m off on the apron's side, short of
  // the gate towers, a longer lens, the group front 3/4 with the banners + canopy behind them
  const o = orbitWalk(P, z, az, r, h).pos, Hm: V3 = [x0 + 6.0, G0(x0 + 6.0, 28.4) + 1.9, 28.4];
  return dolly(L3(o, Hm, uC), P, pushK(f, 1100, 0.0012), { fov: lerp(lerp(52, 50, uB), 40, uC) });
};
void liftCam;
/** a value easing through timed legs [from, to, value] (each leg blends from wherever the previous ones left it) */
const tw = (v0: number, K: number[][], f: number) => K.reduce((v, [a, b, x]) => v + (x - v) * ez((f - a) / (b - a)), v0);
/** scene E4 / H1 v3 (user on E3: "boring and slow"; on v2: "behind the banners scene is too short"): one continuous take from the
 *  lift to the hymn, the lens on the procession's right (+x) side the whole way, one quick leg per beat: craning up WITH the lift at
 *  3/4 -> up behind them (the canopy waiting ahead) -> wide over the canopy as the bier goes under it -> down at the banners' front
 *  3/4 and riding with them ("behind their banners", ~40 f) -> rising and flying up the road beside the column onto the singing
 *  priests front 3/4 (E3's hymn framing, which the user liked). az 0 = ahead along the road, 90 = right, 180 = behind */
const liftCam3 = (f: number): Shot => {
  const c = coffinAt(f), can = canopyAt(f), bz = can.z - BAN_LEAD;
  const Pb: V3 = [c.x, G0(c.x, c.z) + 1.3, c.z], Pc: V3 = [can.x, G0(can.x, can.z) + 1.6, can.z], Pn: V3 = [pathX(bz), G0(pathX(bz), bz) + 1.8, bz];
  const wC = tw(0, [[950, 990, 0.5], [996, 1040, 1]], f), wN = tw(0, [[996, 1040, 0.3]], f);
  const P = L3(L3(Pb, Pc, wC), Pn, wN), z = P[2];
  // v3: it starts BEHIND the bier, low, looking up the road (the priests + the gate beyond), so the march -> lift move is a fly-over
  // with no turn; then it cranes up and round to the bier's side with the lift
  // s6: three beats. Behind the bier as it is lifted -> one crane up and round to its right side, high, as it walks under the canopy
  // -> back round behind and above the procession: "behind their banners" = the coffin under the canopy in front, the banners leading,
  // the priests and the gate up the road (a frontal lens stood inside the priest column, a side one cannot hold banners + canopy in 9:16)
  // s7: the lift from behind-right 3/4 (straight behind, a back bearer hid the coffin); behind the banners high enough to see over
  // the canopy roof (at 5 m the roof hid the banners)
  const az = tw(132, [[944, 990, 96], [996, 1040, 148]], f);
  const h = tw(1.9, [[944, 990, 6.5], [996, 1040, 4.6]], f); // v4: 7.6 put the roof over the coffin; v12: the lift at shoulder height (from 3.2 m the poles sat behind the heads)
  const r = tw(10.6, [[944, 990, 10.5], [996, 1040, 10.5]], f) * Math.exp(-0.0015 * Math.max(0, f - 1040) - 0.0012 * clamp01((f - 900) / 44) * 44); // v9: a creep on the lift hold
  const sl = pathSlope(z), n = Math.hypot(sl, 1), fx = -sl / n, fz = -1 / n, a = (az * Math.PI) / 180;
  const dx = fx * Math.cos(a) - fz * Math.sin(a), dz = fz * Math.cos(a) + fx * Math.sin(a), lx = P[0] + dx * r, lz = P[2] + dz * r;
  const o: V3 = [lx, G0(lx, lz) + h, lz];
  // the hymn leg: up and forward beside the column (rise arc) onto the front rows singing
  // ... then a flight up the road on the column's right (arcing out round the canopy bearers) onto the singing front rows
  const uC = ez((f - 1040) / 34), z0 = priestZ(0, f), x0 = pathX(z0), Pp: V3 = [x0, G0(x0, z0) + 1.35, z0], Hm: V3 = [x0 + 6.0, G0(x0 + 6.0, 28.4) + 2.6, 28.4]; // v9: 1.9 merged the rows' heads
  const pos = L3(o, Hm, uC), arc = Math.sin(Math.PI * uC); pos[0] += 3.5 * arc; pos[1] += 2.0 * arc;
  return dolly(pos, L3(P, Pp, uC), pushK(f, 1074, 0.0016), { fov: tw(52, [[1040, 1074, 44]], f) }); // r5 (user: "when it says the priest the camera is lagging behind ... show the priest hymning first"): the move starts on "The priest" and lands on the singing rows by 1074
};
/** v3 (user: "too much whip pan transition"): the march -> the lift is a backward fly-over, not a whip: the lens keeps looking up
 *  the road and rises back over the waiting canopy and the bier, dropping in behind it as the bearers lift (no turn at all; a 180-deg
 *  crane swing measured 365 px/f = whip speed) */
void 0; // v9: craneToLift kept for reference, unused
export const craneToLift = (f: number): Shot => {
  if (f >= 944) return liftCam3(f);
  const u = ez((f - 884) / 60), A = marchCam(f), B = liftCam3(f); // v9: 60 f (46 f swung the look at 203 px/f = whip speed)
  const C: V3 = [(A.pos[0] + B.pos[0]) / 2 + 8.0, 0, (A.pos[2] + B.pos[2]) / 2], q = bez3(A.pos, C, B.pos, u); // s7: out to the side (straight over the canopy its roof filled the frame)
  // s5: rise FIRST (the lens went through the waiting canopy at 915), over the bier, then down behind it
  // v9 (verifier: 902-906 "only bare blurred road"): rise FIRST with the look still on the priests, swing the look only once high
  const top = Math.max(A.pos[1], B.pos[1]) + 12.0, y = u < 0.55 ? lerp(A.pos[1], top, smooth(u / 0.3)) : lerp(top, B.pos[1], smooth((u - 0.55) / 0.45));
  const cn = canopyAt(f), Cl: V3 = [cn.x, G0(cn.x, cn.z) + 1.5, cn.z]; // v8: mid-move the look rests on the waiting canopy + its bearers (v7: 10 frames of empty road)
  const look = u < 0.2 ? A.look : u < 0.66 ? L3(A.look, Cl, smooth((u - 0.2) / 0.46)) : L3(Cl, B.look, smooth((u - 0.66) / 0.34));
  return { pos: [q[0], y, q[2]], look, fov: lerp(52, B.fov ?? 52, u) };
};
/** the one gate take (shots 8-12): every key below is shared */
/** r3 (user 2026-11-07: "why is the camera not moving continuously from the priests to the guys picking up the coffin?"): the march ->
 *  lift is ONE backward crane (no dissolve). Both lenses look up the road, so the lens only flies back: it rises from in front of the
 *  marching priests, passes high beside the waiting canopy and drops in behind-right of the bier as the bearers lift it. The look
 *  stays on the priests until the lens is past the canopy, then settles on the bier: priests, canopy and bier always share the frame. */
const marchLift = (f: number): Shot => {
  if (f < 866) return marchCam(f);
  if (f >= 928) return liftCam3(f);
  const u = glide((f - 866) / 62), A = marchCam(f), B = liftCam3(f), cn = canopyAt(f);
  // r3 grid: the road between the priests and the canopy is empty: a LOW pull-back on the priests first (they stay big in frame), then up
  // past the canopy's right side (2.8 m clear of its centre, over its bearers' heads) and down behind-right of the bier for the lift
  const C: V3 = [cn.x + 7.0, 5.5, cn.z];
  const pos = bez3(A.pos, C, B.pos, u), look = u < 0.5 ? A.look : L3(A.look, B.look, smooth((u - 0.5) / 0.4));
  return { pos, look, fov: lerp(A.fov ?? 52, B.fov ?? 52, u) + 4 * Math.sin(Math.PI * u) };
};
/** r3 (user: the joke "stops following the procession and just ends up whip pan on him and stays still"): one backward crane from the
 *  hymn framing over the gatehouse (the procession walking at the lens below), the roof fills the frame at SKIP (the time skip), down
 *  the inner face onto the joker as the coffin comes out of the passage, still drifting. Knot looks sit ON surfaces (the roof top
 *  9.7 m, inside the arch) so the sight-line culler never cuts the roof away. */
const H0 = liftCam3(1092); // r5: the crane leaves the hymn at 1094 (20 f of singing first)
const craneH = knotPath([
  { f: 1092, pos: H0.pos, look: H0.look, fov: H0.fov ?? 44 },
  { f: 1108, pos: [1.2, 8.0, 26.8], look: [0.6, 1.2, 32.0], fov: 48 }, // verifier: 12 f legs smeared like whips
  { f: SKIP, pos: [0.4, 17.5, 20.0], look: [0.2, 9.7, 20.4], fov: 60 }, // the roof fills the frame; x stays inside the 4.2 m gap between the square towers (x 2.4 flew through one)
  { f: 1134, pos: [0.0, 9.2, 9.6], look: [0.9, 2.6, 16.6], fov: 54 }, // well back from the inner face
  { f: 1146, pos: [-0.8, 2.3, 8.6], look: [2.1, 1.5, 15.0], fov: 50 }, // r5 (user: "the soldier mocking is framed a lot left"): the lens steps right + back, the joker sits a third in
]);
/** the joke keeps moving: a slow truck right + in, the look riding the bier as it comes out toward the joker */
const jokeDrift = (f: number): Shot => { const u = ez((f - 1146) / 50); return dolly(L3([-0.8, 2.3, 8.6], [-0.95, 2.15, 9.1], u), L3([2.1, 1.5, 15.0], [2.2, 1.45, 15.3], u), pushK(f, 1146, 0.0012), { fov: 50 }); };
/** r3 scene I + J + K: ONE Hermite path from the high gateway view to the end (user: "the camera movement is a lot stiff"; no key ever
 *  holds: every pair of knots moves). horns -> crane over the gatehouse onto the charging army (Harald at the head) -> rising back over
 *  the gatehouse ahead of them -> down inside to a low hero lens as Harald leaps onto his coffin, backlit by the arch -> up and right as
 *  his men turn the coffin across -> the doorway (the guards shut the leaves on it, the bars) -> across to the left leaf (the shove) ->
 *  back to a centred wide for the burst -> retreating down the street over the fleeing priests as the army pours in */
const takeIJ = knotPath([
  // r5 (user: "the trumpet scene is a lot fast, humans can't understand it"): one slow descent onto the blowers and a near hold
  // with a creep while every horn sounds ("blew every trumpet they had", 1322-1360)
  { f: 1316, pos: [-0.3, 8.4, 8.2], look: [-0.3, 1.3, 15.4], fov: 70 },
  { f: 1338, pos: [0, 4.4, 9.8], look: [0, 1.6, 15.8], fov: 60 },
  { f: 1358, pos: [0.05, 3.7, 10.6], look: [0, 1.7, 16.0], fov: 58 },
  // r5 (user: "go through the gate and show them racing with a dynamic cinematic camera, then come right back through the inside gate,
  // not the up side"): a flight out over the blowers' heads through the passage, under the planted canopy, braking low on the apron
  // with the army charging at the lens (Harald at the head), then backing away ahead of him under the canopy and back through the
  // passage to the low hero lens inside. Every look points out of the gate (+z): no turn anywhere
  // the lintel beam over the leaves sits at y 3.38-3.5 (z 17.5): the lens crosses it at ~2.8 so it passes over the frame
  { f: 1369, pos: [0, 3.0, 14.6], look: [0.3, 2.2, 32.0], fov: 60 },
  { f: 1378, pos: [0, 2.8, 20.6], look: [3.6, 1.6, 38.3], fov: 48 }, // verifier 2: the road read empty with the army tiny: aim at Harald + a longer lens
  { f: 1385, pos: [-0.2, 2.0, 25.6], look: [2.8, 1.5, 36.0], fov: 46 }, // under the canopy roof (valance ~2.4 m)
  { f: 1393, pos: [-0.6, 1.4, 29.0], look: [1.9, 1.5, 34.5], fov: 54 }, // the brake: Harald ~5 m out
  { f: 1403, pos: [-0.2, 1.6, 26.0], look: [1.0, 1.5, 32.0], fov: 56 },
  { f: 1413, pos: [0, 2.4, 22.4], look: [0.3, 1.5, 29.0], fov: 56 },
  { f: 1423, pos: [0, 2.8, 18.8], look: [0, 1.5, 25.5], fov: 56 }, // over the coffin in the passage
  { f: 1432, pos: [-0.3, 2.9, 13.0], look: [0, 1.7, 21.5], fov: 52 }, // high enough that the coffin passes low in the frame
  { f: 1440, pos: [-0.55, 1.9, 9.9], look: [0, 2.0, 17.4], fov: 48 }, // r5 verifier 2: from 1.35 m the coffin's end hid his feet (he read as behind it) // low hero lens: Harald runs out of the dark passage + leaps
  { f: 1462, pos: [-0.3, 1.8, 10.6], look: [0, 2.15, 17.4], fov: 46 }, // a push on the pose ("never been sick")
  { f: 1490, pos: [1.9, 3.2, 11.0], look: [0, 1.0, 17.8], fov: 56 }, // up + right: the bearers turn the coffin across
  { f: 1522, pos: [0.6, 3.6, 9.4], look: [0.25, 1.3, 17.2], fov: 64 }, // r5 verifier 2: the left guard was half cut // verifier: wider (a guard cut at the left edge)
  { f: 1562, pos: [0.15, 3.5, 9.7], look: [0.2, 1.3, 17.2], fov: 64 }, // the right bar
  { f: 1596, pos: [-0.5, 2.35, 10.9], look: [-1.7, 1.25, 16.0], fov: 56 }, // verifier: down the leaf line the guard was backed by the stone wall; from the left the wood is behind him
  { f: 1640, pos: [-1.0, 2.25, 11.5], look: [-1.75, 1.25, 16.0], fov: 56 },
  { f: 1674, pos: [0.3, 3.2, 8.6], look: [0, 1.6, 16.2], fov: 66 }, // back to a centred wide: both leaves, all four guards whole
  { f: 1694, pos: [0.2, 3.25, 8.3], look: [0, 1.6, 16.2], fov: 66 }, // BURST
  { f: 1716, pos: [0.4, 4.4, 4.0], look: [0, 1.9, 14.0], fov: 58 }, // flying back with the guards as the army pours in
  // r4 K: no hold anywhere, and no turn: every K lens looks up the street toward the gate. High over the priests gaping at the burst
  // (their backs, the army beyond) as they whirl on "fought" -> a backward dolly down to the church ahead of the stampede (faces at
  // the lens, the army behind them) -> low beside the church door -> a crane up over the door looking down on the pile shoving to get in
  // first (s1: a side lens on the forecourt never showed the door, so the pile read as a crowd standing about)
  { f: 1734, pos: [1.8, 9.2, -4.6], look: [0, 0.8, 5.0], fov: 58 },
  { f: 1754, pos: [0.5, 3.6, -12.6], look: [-0.5, 1.3, -3.0], fov: 56 }, // s2: centred on the street (at x 2 a blank house corner filled a third)
  { f: 1782, pos: [0.9, 2.3, -15.7], look: [-0.9, 1.35, -7.5], fov: 54 },
  // s3: over the door it never showed the door (the pile read as a crowd): an orbit round the pile to its front-right, ending on the portal
  // with the priests jammed against it and one scrambling up over their shoulders
  { f: 1808, pos: [3.3, 3.3, -14.8], look: [-1.5, 1.25, -13.4], fov: 56 },
  { f: 1835, pos: [3.9, 4.2, -12.3], look: [-2.0, 1.35, -16.6], fov: 58 },
]);
const GATE_KEYS: Key[] = [
  // G0 scene E1: the robing, the match cut on "marched" (a hard cut: the same three priests in the same place on screen,
  // now the front row marching out of the gate), a whip pan down the road onto the bier as the Vikings lift it, then the
  // walk under the canopy and on to the singing priests (liftCam)
  { f: 850, s: marchLift }, // r3: the march -> the lift is one crane (no dissolve)
  // H1 the whip into the town (user: "the next whip pan is good"): the one time skip sits inside its blur
  // r3: ONE crane over the gatehouse into the town, the skip under the roof, landing still moving on the joke
  { f: 1092, dur: 14, s: (f) => (f < 1146 ? craneH(f) : jokeDrift(f)) },
  // H2 "the guards were still laughing" (ref 07 f170-216: one slow move onto ONE group laughing together; user: "not just to the
  // one side of soldiers"): one move onto the joker's group (him + two more) right of the mouth, then a creep
  // v9: the joker's buddy was always half hidden behind him; the laugh is one move onto the three guards left of the mouth
  { f: 1193, dur: 24, s: (f) => dolly([-1.0, 2.3, 10.4], [-2.95, 1.4, 15.0], pushK(f, 1217, 0.002), { fov: 50 }) }, // v10: a little higher (the middle guard's head sat behind his neighbour's)
  // H3 "put the coffin down": down to a low front-left 3/4 of the bier as it is lowered in place (the left laughers beside it)
  // s5: from the left the two left laughers hid the coffin: on the axis, low, the laughers on both sides just outside the frame
  // v6: at 1 m the back bearers stood right behind the front ones (stacked): 2.7 m, looking down, the back pair shows above them
  { f: 1236, dur: 28, s: (f) => line({ pos: [0.35, 2.7, 9.8], look: [0, 0.6, 17.3], fov: 60 }, { pos: [0.33, 2.68, 9.95] }, 1264, 1282, 0.0004)(f) }, // v12: wider + no forward creep (the stepping-out bearers were cut at the edges)
  // H4 "right in the middle of the gateway": up and back to a high centred view of the coffin in the doorway
  { f: 1278, dur: 22, s: (f) => line({ pos: [-0.3, 8.5, 8.0], look: [-0.4, 1.3, 15.4], fov: 72 }, { pos: [-0.3, 8.45, 8.1] }, 1300, 1316, 0.0004, 1292)(f) }, // v12: over the group, everyone whole (checked by projection + render) // v11: a wide high view: the coffin in the middle of the gateway with everyone around it WHOLE (tighter framings always cut someone at an edge) // v10: the guards beside the mouth fully outside, the bearers fully inside // v5: the front bearers were cut by the frame edges
  // scene I1 + J (user 2026-11-07: horns not visible; army "super zoomed in", flicker, teleports; chief on a defeated soldier inside with a
  // heroic glow; his men block the gate; then the side where the guards fail to close it; "continuous camera", "cinematic"): ONE path
  { f: 1316, dur: 18, s: (f) => takeIJ(f) },
];
export const CAMS: Record<number, Key[]> = {
  // A + B: front-on in front of the column, up to the coffin on their shoulders, onto the spokesman, a crane up the gate
  // to the laughing guards, then round and down the wall onto the broken ladders (the memory shot keeps this lens)
  // scene A v2 (user): front-on as they walk up; hover over the coffin; glide left to eye level on the spokesman + the
  // gate man (both sharp); up the gate front to the laughers. Wider lenses (user: "too zoomed in").
  // v4 (user: too slow, off timings, too much movement, "let things breathe"): four beats, each a quick move then a
  // hold with only a slow creep. Coffin in the clear from frame 0 (lens higher, the spokesman to one side).
  // v5 (user: v3's continuous start + smoothness, v4's pace + talker beat, the coffin centred in the top view): one
  // glide from frame 0 (rise first, the slide left after), landing high over the coffin by ~f38, then a tracking creep
  // with the coffin in the frame centre (look pushed ahead by HOVER_LEAD: world.ts FRAME_UP puts the look at 42 %)
  1: [{ f: 0, s: (f) => { const z = hookZ(f), x = pathX(z), u = smooth(f / 40), uy = smooth(f / 26), A: V3 = [-2.6, 3.4, 28.0], B = Pp(x - 4.0, 9.8, z - 3.6), cy = BIER_Y + 0.6;
      const k = pushK(f, 40, 0.0015), look = L3(Pp(x, 1.6, z), Pp(x, cy, z + HOVER_LEAD), u), pos: V3 = [lerp(A[0], B[0], u), lerp(A[1], B[1], uy), lerp(A[2], B[2], u)];
      return dolly(pos, look, k, { fov: lerp(50, 52, u) }); } },
    { f: 46, dur: 40, s: (f) => dolly([-6.2, 1.75, 27.2], [-0.2, 1.45, 25.9], pushK(f, 86, 0.0015), { fov: 54 }) },
    // the crane as one explicit path: back off the tower first (z early), rise later (y), land on "burst"
    { f: 104, dur: 6, s: (f) => { const u = smooth((f - 104) / 36), uz = smooth((f - 104) / 20), uy = smooth((f - 108) / 32), k = pushK(f, 140, 0.0015, 0.004, 20);
      return dolly([lerp(-6.2, 0.1, u), lerp(1.75, 15.4, uy), lerp(27.2, 33.0, uz)], [lerp(-0.2, 0.1, u), lerp(1.45, 11.2, uy), lerp(25.9, 22.6, uy)], k, { fov: lerp(54, 40, uy) }); } },
    // scene B v1 (user: "after that laugh the camera should move towards the broken ladders ... keep the movement smooth
    // ... the pov should be from low to high", ref Castle_walls_in_Sicily): one crane off the laughers, past the west
    // gate tower (the look pans left first so the sight line clears the tower), down to a lens at the wall foot looking
    // up at the hung ladders swinging in the wind, then a slow low track along the foot ("piled around the walls")
    // the twin drum towers frame the laughers, so any pan west crosses one (a 9:16 frame is all drum from < 20 m):
    // a 10 f whip (WHIPS 173) lands west of the drum, high, on the curtain with the hung ladders; then one crane down
    { f: 167, dur: 13, s: () => ({ pos: [-9.0, 14.0, 40.0], look: [-16.0, 7.0, 21.6], fov: 50 }) },
    { f: 179, dur: 6, s: (f) => { const u = smooth((f - 179) / 32), uy = smooth((f - 181) / 34), y1 = 0.45 + G0(-13.6, 27.2);
      // low to high (ref Castle_walls_in_Sicily): the lens drops to 0.45 m, 5.4 m off the wall, while the look climbs to the
      // hooks: past 35 deg the tilt is real, so the wall towers and converges and the ladders hang overhead
      return { pos: [lerp(-9.0, -13.6, u), lerp(14.0, y1, uy), lerp(40.0, 27.2, u)], look: [lerp(-16.0, -16.1, u), lerp(7.0, 7.9, uy), 21.6], fov: lerp(50, 58, u) }; } },
    { f: 210, dur: 14, s: (f) => { const u = smooth((f - 208) / 32), x = lerp(-13.6, -15.4, u); // a slow parallel drift: 5 m at 5.4 m off the wall strobed the joints at ~50 px/f
      return { pos: [x, 0.45 + G0(x, 27.1) + 0.12 * u, lerp(27.2, 27.0, u)], look: [lerp(-16.1, -16.4, u), lerp(7.9, 7.7, u), 21.6], fov: 58 }; } }, // the hero hung ladder centred
    // B2 memory (user: "the climbers look super stupid since the camera is still static ... nor the archers can be
    // seen"): the same lens keeps going and rises up ladder 2 behind its climbers to the parapet, where the archers lean
    // over and loose down; the top climber is hit and falls on "month"
    // B2 memory (v1 restored, user: "i liked the previous versions of many people attacking scene"): the lens rises and
    // backs off over the whole attack, from the low lens of the coloured scene up to the archers in the crenels
    { f: 238, dur: 8, s: (f) => { const u = smooth((f - 238) / 46), uy = smooth((f - 240) / 42), lk = smooth((f - 244) / 38);
      return dolly([lerp(-15.4, -17.2, u), lerp(0.57 + G0(-15.4, 27.0), 12.0, uy), lerp(27.0, 34.0, u)], [lerp(-16.4, -17.0, lk), lerp(7.7, 6.6, lk), lerp(21.6, 21.4, lk)], pushK(f, 284, 0.002), { fov: lerp(58, 54, u) }); } }],
  // C: close on the rising stone (lens rising with the courses), over the wall's top (its thickness), up to an aerial over
  // the whole castle, a flight down to the gate at eye level as the leaves swing shut
  3: [{ f: 296, s: sceneC }],
  // D1 scene D v1 (user: the old lens sat locked on his back and jittered with his stops): ONE glide on its own smooth
  // path, independent of his stop-and-go. Behind him in depth with the tent door ahead from frame 0 -> drifting after him
  // past the barrels -> over his right shoulder as he slides the cloth -> pushing into the gap onto the coffin
  4: [{ f: 414, s: (f) => spyTake(f) }],
  // D2 + E scene E1: the lens runs with the spy into the two-shot, then up onto the bubble (landed before "dead")
  5: [{ f: 528, s: runCam }, { f: BUBBLE_POP - 1, dur: 15, s: (f) => dolly(BUB_POS, BUBBLE, pushK(f, BUBBLE_K0, 0.0035), { fov: 40 }) }],
  // F1 scene E1: ref 11 grammar (graveside at the foot, forward + up along the grave into top-down, back out onto the heap)
  6: [{ f: 640, s: graveTake }],
  // F2 scene E1: the heap framing, matched; a slow pull back as the priests shake him awake
  7: [{ f: 742, s: (f) => line({ pos: L7, look: K7, fov: 50 }, { pos: [L7[0] - 1.0, L7[1] + 0.15, L7[2] + 0.35], look: [K7[0], K7[1] + 0.05, K7[2] + 0.15] }, 760, 812, 0.0008)(f) }],
  // scene E3: the robing: a slow orbit round the three as the robes fly, then backing away as they march at the lens
  13: [{ f: 800, s: (f) => robeOrbit(f) }],
  15: GATE_KEYS, 14: GATE_KEYS, 9: GATE_KEYS, 10: GATE_KEYS, 11: GATE_KEYS, 12: GATE_KEYS,
};
CAMS[2] = CAMS[1];
const KICKS: [number, number][] = [[411 / FPS, 0.9], [1526 / FPS, 0.5], [1554 / FPS, 0.4], [1599 / FPS, 0.35], [1621 / FPS, 0.35], [1642 / FPS, 0.35], [1694 / FPS, 1.0], [1700 / FPS, 0.45]];
const FLY_WIN: Record<number, [number, number, number]> = { 9: [1362, 1374, 0.6], 10: [1374, 1388, 0.8] };

export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** r13 forward-flight streak strength for lensblur ZoomBlurEffect (only inside the fly() windows) */
export const zoomAt = (id: number, f: number) => {
  const w = FLY_WIN[id];
  if (!w || f < w[0] || f > w[1]) return 0;
  const a = camAt(id, f), b = camAt(id, f + 1);
  const d: V3 = [a.look[0] - a.pos[0], a.look[1] - a.pos[1], a.look[2] - a.pos[2]], L = Math.hypot(...d) || 1;
  const v = ((b.pos[0] - a.pos[0]) * d[0] + (b.pos[1] - a.pos[1]) * d[1] + (b.pos[2] - a.pos[2]) * d[2]) / L;
  return Math.min(0.1, Math.max(0, v / L - 0.008) * w[2]);
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 23);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { id: number; f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  // scene A v2: light lens blur only (user: "the soldiers are blurry")
  { id: 1, f: 0, cInf: 1.2, focus: () => [1.2, 1.5, 31.5] }, { id: 1, f: 4, dur: 34, cInf: 1.0, focus: (f) => [pathX(hookZ(f)), 1.6, hookZ(f)] },
  { id: 1, f: 46, dur: 40, cInf: 1.6, focus: (f) => [(spokesX(f) + GATEMAN[0]) / 2, 1.55, (spokesZ(f) + GATEMAN[2]) / 2] }, { id: 1, f: 104, dur: 36, cInf: 0, focus: () => [0, 10.3, 22.6] },
  { id: 1, f: 168, dur: 40, cInf: 0 }, { id: 1, f: 204, dur: 20, cInf: 0.9, focus: () => [-16.3, 6.0, 21.7] },
  { id: 2, f: 236, cInf: 0 },
  { id: 3, f: 300, cInf: 0 }, { id: 3, f: 398, dur: 12, cInf: 2, focus: () => [0, 1.8, 18.5] },
  { id: 4, f: 422, cInf: 1.6, focus: (f) => spyHead(f) }, { id: 4, f: 500, dur: 20, cInf: 1.4, focus: () => [CAMP_COFFIN[0], PLAIN_Y + 1.0, CAMP_COFFIN[2]] }, // scene D v1: light blur (LESSONS 12)
  // scene E1: light blur only (cInf <= 2 on people, LESSONS 12)
  { id: 5, f: 528, cInf: 1.4, focus: (f) => { const s = spyChurch(f); return [s[0], 1.4, s[2]]; } }, { id: 5, f: 566, dur: 20, cInf: 1.2, focus: () => TS_LOOK },
  { id: 5, f: BUBBLE_POP, dur: 14, cInf: 1.0, focus: () => BUBBLE },
  { id: 6, f: 640, cInf: 1.2, focus: () => [GRAVE[0] + 0.6, 1.3, GRAVE[2] + 1.3] }, { id: 6, f: 668, dur: 22, cInf: 0.8, focus: () => [GRAVE[0] + 0.3, -PIT.d + 0.3, GRAVE[2]] },
  { id: 6, f: 706, dur: 14, cInf: 1.2, focus: () => [BISH6[0], 1.0, BISH6[2]] },
  { id: 7, f: 750, cInf: 1.2, focus: () => [BISH7[0], 1.0, BISH7[2]] },
  { id: 13, f: 800, cInf: 1.3, focus: (f) => [ROBE_ROW[0], 1.3, ROBE_ROW[2] + robeWalkD(f)] },
  { id: 15, f: 850, cInf: 1.0, focus: (f) => { const z = priestZ(0, f), x = pathX(z); return [x, G0(x, z) + 1.3, z]; } },
  { id: 15, f: 874, cInf: 0 }, { id: 15, f: 912, dur: 10, cInf: 0.8, focus: (f) => { const c = coffinAt(f); return [c.x, G0(c.x, c.z) + 1.2, c.z]; } },
  // scene E4 / H1: light blur only (cInf <= 2 on people); the highs are sharp
  { id: 15, f: 964, dur: 20, cInf: 0.6, focus: (f) => { const c = canopyAt(f); return [c.x, G0(c.x, c.z) + 1.4, c.z]; } },
  { id: 15, f: 1010, dur: 20, cInf: 0.8, focus: (f) => { const z = canopyAt(f).z - BAN_LEAD, x = pathX(z); return [x, G0(x, z) + 1.6, z]; } },
  { id: 15, f: 1062, dur: 40, cInf: 1.0, focus: (f) => { const z = priestZ(0, f), x = pathX(z); return [x, G0(x, z) + 1.4, z]; } },
  { id: 14, f: SKIP, cInf: 0 }, // r3: sharp over the roof
  { id: 9, f: 1131, cInf: 0 }, { id: 9, f: 1140, dur: 10, cInf: 1.2, focus: () => [2.1, 1.6, 13.9] }, { id: 9, f: 1193, dur: 24, cInf: 1.0, focus: () => [-2.95, 1.5, 15.0] }, { id: 9, f: 1240, dur: 22, cInf: 1.0, focus: () => [0, 1.0, 16.6] },
  { id: 9, f: 1278, dur: 22, cInf: 0 },
  // scene I1 + J: light blur on people (cInf <= 1.2), sharp through the flights and over the army
  { id: 9, f: 1316, dur: 24, cInf: 1.0, focus: () => [0, 1.6, 15.2] }, { id: 9, f: 1360, dur: 8, cInf: 0 },
  { id: 10, f: 1374, cInf: 0 },
  { id: 11, f: 1414, cInf: 0 }, { id: 11, f: 1424, dur: 10, cInf: 1.2, focus: () => [0, 2.0, 17.45] },
  { id: 11, f: 1470, dur: 26, cInf: 1.0, focus: () => [0, 1.3, 16.6] }, { id: 11, f: 1562, dur: 30, cInf: 1.0, focus: () => [-1.75, 1.3, 15.7] },
  { id: 12, f: 1707, cInf: 0 },
];
export const dofAt = (f: number, id = shotAt(f).id) => {
  const L = DOF.filter((d) => d.id === id);
  let i = 0; while (i + 1 < L.length && f >= L[i + 1].f) i++;
  const d = L[i], p = L[Math.max(0, i - 1)];
  const k = d.dur ? glide((f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f, id);
  if (!d.focus) return camAt(id, f).look;
  return d.focus(f);
};

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts kitClone() */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
