// "The Women of Weinsberg" (Weinsberg, December 1140): the user's script + shot notes on their VO
// (public/weinsberg/voice.wav, 44.1 s; words.json from faster-whisper large-v3, hand-fixed). Plan: out/weinsberg/PLAN_v2.md.
// One continuous camera move per take; 8 f dissolves only at the two time jumps (into the night, back to day), a whip
// between the gate and the road. World (metres, y up): the castle courtyard is centred on the origin, the great hall's
// facade faces +z at z = -21, the gatehouse is in the south wall at z = +21 and the road runs out along +z past the tree
// and the little wood; the great hall INTERIOR is its own set at x = -200.
export const FPS = 30;
export const TOTAL = 1335; // the last word "castle." ends @1316; ~19 f tail
export const D0 = 0; // ground height (kept for the shared engine files)
export type V3 = [number, number, number];
import type { LightName } from "./lights";

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp01(k);

// ---------------- the castle ----------------
/** courtyard floor top (packed earth slab), the hall interior's floor top: cards stand ON these */
export const FLOOR_C = 0.05, FLOOR_H = 0.06;
export const HALL: V3 = [-200, 0, 0];
/** hall interior: the dais top (two steps) and the king on it, facing +z down the hall at his kneeling townsmen */
export const DAIS_Y = 1.0, KING_DAIS: V3 = [-200, DAIS_Y, -11.4]; // on the marble dais (four steps), the throne behind him
/** the three begging men the flight lands on (row 4 of the kneelers, left of the aisle) */
export const BEGGARS: V3[] = [[-202.6, FLOOR_H, 2.4], [-201.4, FLOOR_H, 2.1], [-202.0, FLOOR_H, 3.6]];
/** courtyard: the curtain wall square (inner faces), the gate passage (inner mouth at GATE_Z), the hall facade */
export const WALL_IN = 22, GATE_Z = 21, GATE_W = 2.4, HALL_Z = -21;
/** the women's path: from the hall door down the courtyard (x ~ +1) out through the gate and down the road */
export const pathX = (z: number) => (z < 26 ? 0.6 : 0.6 + 1.6 * Math.sin((z - 26) / 14));
/** the hill (Weibertreu stands on a vineyard hilltop): flat on the castle plateau, falling away outside it on every side
 *  (the road drops ~2 m by the tree); cards and props outside stand on gY */
export const PLATEAU = 29.6;
export const gY = (x: number, z: number) => { const d = Math.max(0, Math.max(Math.abs(x), Math.abs(z)) - PLATEAU); return -0.13 * (d * d) / (d + 5); };
/** the gate guards (inner mouth) and where the king waits in the arch's shade (v3: inside the arch on the +x side) */
// r5: you are the WEST guard (the lens works the west side of the women's line for B3 + C, so the line never walks
// through the lens; the user saw women filling the frame edge in r4), the other guard is east
export const GUARD_YOU: V3 = [-2.9, FLOOR_C, 19.2], GUARD_2: V3 = [2.9, FLOOR_C, 19.2], KING_GATE: V3 = [-1.9, FLOOR_C, 22.3];
/** C: where you step out to stop WY, and where the king stops to smack your hand */
// r6 (user: "the king can't be seen ... the camera didn't turn toward the gate"): the lens now looks at the trio WITH the
// gate behind them, so the king stands between you and WY on screen, a step behind (he walks out of the arch at us)
export const YOU_STOP: V3 = [-1.15, FLOOR_C, 18.1], KING_T: V3 = [-0.25, FLOOR_C, 18.75];
/** the village of Weinsberg in the valley below the castle (south-west): its street runs straight up at the castle, so
 *  the ending looks down the street with the castle on its hill behind the wives */
export const VILLAGE: V3 = [-118, 0, 172];
export const VDIR: [number, number] = [118 / Math.hypot(118, 172), -172 / Math.hypot(118, 172)], VPERP: [number, number] = [-VDIR[1], VDIR[0]];
/** a point on the village street: t metres up toward the castle, s metres across */
export const vAt = (t: number, s = 0): V3 => { const x = VILLAGE[0] + VDIR[0] * t + VPERP[0] * s, z = VILLAGE[2] + VDIR[1] * t + VPERP[1] * s; return [x, gY(x, z), z]; };
/** I: the king and his brother by the women's path, halfway to the gate (v3: between the camp and the path) */
export const PAIR: V3 = [-2.6, FLOOR_C, 9.0];

// ---------------- v3 the tree scene (E/F), staged in the frame of its lens ----------------
/** E (user: "the woman in front of you should be a different scene"): over your shoulder on the road; S = her seat on
 *  the log, v = the lens' view direction (lens -> seat), R = screen right; tAt(dep, lat) = S + dep v + lat R */
const E_LENS0: V3 = [-0.55, 1.85, 42.6]; // r4's lens: it fixes the tree scene's frame (v, R)
export const SEAT: V3 = [0.7, 0, 47.2];
const EV: [number, number] = (() => { const x = SEAT[0] - E_LENS0[0], z = SEAT[2] - E_LENS0[2], l = Math.hypot(x, z); return [x / l, z / l]; })();
const ER: [number, number] = [-EV[1], EV[0]];
export const tAt = (dep: number, lat: number): V3 => [SEAT[0] + dep * EV[0] + lat * ER[0], 0, SEAT[2] + dep * EV[1] + lat * ER[1]];
/** the story tree (the sack goes behind it), the log she sits on (behind her card, axis along screen right), the sack */
export const TREE: V3 = [-0.2, 0, 48.5];
const TD = ((TREE[0] - SEAT[0]) * EV[0] + (TREE[2] - SEAT[2]) * EV[1]), TL = ((TREE[0] - SEAT[0]) * ER[0] + (TREE[2] - SEAT[2]) * ER[1]);
const treeAt = (dep: number, lat: number) => tAt(TD + dep, TL + lat);
export const LOG = { c: tAt(0.38, 0), yaw: Math.atan2(-ER[1], ER[0]), len: 1.5, r: 0.22 };
export const SACK_T: V3 = treeAt(0.75, -0.5);
export const WIG_DROP: V3 = treeAt(0.0, 0.75), WIG_ROUND: V3 = tAt(0.05, 1.2), WIG_SEAT: V3 = SEAT;
/** the guard: over the shoulder spot, the run round the tree's right side, his hiding spot behind the trunk
 *  (r5, user: "YOU suddenly starts sprinting": he now starts 1.1 m from the tree's side and waits for "follow") */
// r5b: the sneak goes round the LEFT of the log, behind her back (the r4 spot stood between the lens and her)
const G_HIDE0: V3 = tAt(1.75, -0.5), GH_D = Math.hypot(G_HIDE0[0] - SACK_T[0], G_HIDE0[2] - SACK_T[2]);
// r8b: his poke spot sits 0.6 m further from the sack (at 1.75/-0.5 the sack touched his hands, so the sized spear vanished)
export const G_E: V3 = tAt(-1.3, -1.1), G_X1: V3 = tAt(0.2, -1.4), G_HIDE: V3 = [G_HIDE0[0] + ((G_HIDE0[0] - SACK_T[0]) / GH_D) * 0.6, 0, G_HIDE0[2] + ((G_HIDE0[2] - SACK_T[2]) / GH_D) * 0.6];
/** r5 E: over your shoulder from behind-right; the other gate guard stays up on the road (he says "Huh?") */
export const E_LENS: V3 = E_LENS0;
// r7: across the road from the tree, off the east verge (user: "a different soldier on the other side of the road")
export const GUARD2_ROAD: V3 = [6.4, 0, 47.6];
/** the little wood's tree (set dressing only since v3) */
export const PEEK_TREE: V3 = [-7.8, 0, 52.5];

// ---------------- r5 the hall group ----------------
/** user on r4: "just add 10-15 people with guards beside them pointing their swords" (the r4 aisle crowd split the eye):
 *  13 townsmen kneel in ONE block in front of the dais, where the king's blade points from the opening lens; four
 *  guards stand at the block's two sides, swords at them. u = toward the king, p = across the block */
// r8 (user: "they should be at the centre, they are pushed toward the right corner"): on the nave's centre line
export const GROUP_C: V3 = [-200.0, FLOOR_H, -5.4];
const GU: [number, number] = (() => { const x = KING_DAIS[0] - GROUP_C[0], z = KING_DAIS[2] - GROUP_C[2], l = Math.hypot(x, z); return [x / l, z / l]; })(), GP: [number, number] = [-GU[1], GU[0]];
const gAt = (a: number, b: number): V3 => [GROUP_C[0] + GU[0] * a + GP[0] * b, FLOOR_H, GROUP_C[2] + GU[1] * a + GP[1] * b];
export const CROWD: V3[] = (() => { const o: V3[] = [];
  [[0.7, 4], [0, 5], [-0.7, 4]].forEach(([a, n], r) => { for (let k = 0; k < n; k++) o.push(gAt(a + (hh0(r * 7 + k, 4) - 0.5) * 0.18, (k - (n - 1) / 2) * 0.54 + (r % 2 ? 0.0 : 0.05) + (hh0(r * 7 + k, 3) - 0.5) * 0.12)); });
  return o; })();
export const GROUP_GUARDS: V3[] = [gAt(0.45, -1.55), gAt(-0.75, -1.5), gAt(0.45, 1.55), gAt(-0.75, 1.5)]; // r8b: tighter, so the block fits the frame whole
function hh0(i: number, s: number) { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); }

// ---------------- r5 the camp (B): rows of grindstones in the courtyard's west half ----------------
/** user ref (a seated soldier, a big upright wheel in front of him, the blade laid across its top): each wheel turns on an
 *  axle along z, its top at y = GR_Y + GR_R; the soldier sits on a stool 0.85 m east of it facing -x */
export const GR_R = 0.45, GR_Y = 0.55;
export const GRIND: V3[] = [];
for (const x of [-7.0, -10.0, -13.0]) for (const z of [-9, -5, -1, 3, 7, 11]) if (!(z === -1 && x > -11)) GRIND.push([x, GR_Y, z]); // two stones left out: the hero lens stands there
/** the stone the camera lands on (the user's reference composition) */
export const HERO = GRIND.findIndex((g) => g[0] === -7.0 && g[2] === 3);
export const sharpAt = (k: number): V3 => [GRIND[k][0] + 0.85, FLOOR_C, GRIND[k][2]];
/** the 3D blade on wheel k at frame f: it lies across the rim's top and slides along its own length (a 16 f stroke);
 *  c = the contact point on the rim, d = blade direction (hilt -> tip), grip = the hilt, s = stroke offset */
export const BLADE_D: V3 = (() => { const v: V3 = [-1, 0.15, 0.45], l = Math.hypot(...v); return [v[0] / l, v[1] / l, v[2] / l]; })();
export const bladeAt = (k: number, f: number) => {
  const G = GRIND[k], c: V3 = [G[0], G[1] + GR_R + 0.02, G[2]], s = 0.13 * Math.sin(((f + k * 5) / 16) * Math.PI * 2);
  const at = (m: number): V3 => [c[0] + BLADE_D[0] * m, c[1] + BLADE_D[1] * m, c[2] + BLADE_D[2] * m];
  return { c, s, grip: at(-0.5 + s), flat: at(-0.16 + s), base: at(-0.5 + s), up: Math.cos(((f + k * 5) / 16) * Math.PI * 2) };
};
/** r5 "thousands of soldiers": ranks of men whetting blades fill the courtyard round the stones (cards, far ones frozen) */
export const RANKS: V3[] = (() => { const o: V3[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 19; c++) o.push([-15.0 - r * 0.95 + (hh0(r * 31 + c, 8) - 0.5) * 0.25, FLOOR_C, -12 + c * 1.3 + (r % 2) * 0.65 + (hh0(r * 31 + c, 9) - 0.5) * 0.3]);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) o.push([5.0 + r * 1.1 + (hh0(r * 13 + c, 6) - 0.5) * 0.25, FLOOR_C, -10.5 + c * 1.3 + (r % 2) * 0.65 + (hh0(r * 13 + c, 7) - 0.5) * 0.3]);
  return o.filter((p) => Math.hypot(p[0] - 9, p[2] + 8) > 1.7); })();

// ---------------- r5 the night (G/H) ----------------
/** the king strolls down the marble path between the treasure, the wives following; already walking at the dissolve
 *  (user r4: "they are staying still for a moment"), easing to a stop at ~1015 */
export const kingNightZ = (f: number) => { const u = clamp01((f - 860) / 155); return -13.8 + 5.6 * (1 - (1 - u) ** 1.5); };
export const NIGHT_X = 0.45;
/** each wife follows on her own lag, gap, side and pace (r4: "the walking is super uniform") */
export const NW = [{ lag: 4, gap: 1.25, x: -0.38, pace: 1.0 }, { lag: 9, gap: 1.55, x: 0.42, pace: 0.94 }, { lag: 15, gap: 2.45, x: -0.2, pace: 1.06 },
  { lag: 11, gap: 2.8, x: 0.55, pace: 0.97 }, { lag: 20, gap: 3.6, x: -0.45, pace: 1.03 }, { lag: 24, gap: 3.95, x: 0.3, pace: 0.9 }];
export const nwPos = (j: number, f: number): V3 => { const n = NW[j], z = kingNightZ(860 + (f - 860 - n.lag) * n.pace) - n.gap; return [NIGHT_X + n.x + 0.08 * Math.sin(f / 23 + j * 1.7), FLOOR_C, z]; };
/** the three husbands by the end of the treasure (the stuffing gags happen on these spots) */
export const HUSB: V3[] = [[2.2, FLOOR_C, -6.6], [3.8, FLOOR_C, -6.1], [5.3, FLOOR_C, -6.7]];

// ---------------- r5 the ending (J): the wives carry their husbands out of the gate ----------------
/** wife k's z on the road at frame f (walking out of the gate toward the lens) */
export const outZ = (k: number, f: number) => 27.3 + (1.1 * (f - 1250)) / FPS - 2.0 * k + 0.25 * Math.sin(k * 2.3);
export const OUT_N = 8;

// ---------------- shots ----------------
export type Light = LightName;
export type Place = "hall" | "court" | "road" | "village";
export type ShotDef = { id: number; a: number; b: number; light: Light; place: Place; sunAz?: number; sunEl?: number };
const SH = (id: number, a: number, b: number, light: Light, place: Place, sun?: [number, number]): ShotDef =>
  ({ id, a, b, light, place, ...(sun ? { sunAz: sun[0], sunEl: sun[1] } : {}) });
// plan v3 takes: 1 = A (hall), 2 = B + C (the camp -> the gate -> you + the king, one move), 4 = D (the road: lumpy, long,
// wiggling), 8 = E + F (the tree: over your shoulder, round the tree, the pokes, the burst, HUUHHH), 5 = G + H (night: the
// procession past the stores, the stuffing), 6 = I (the brother, the king laughs), 7 = J (the village)
export const SHOTS: ShotDef[] = [
  SH(1, 0, 87, "interior", "hall", [-60, 50]),
  SH(2, 87, 465, "day", "court", [140, 40]),
  SH(4, 465, 632, "day", "road", [150, 38]),
  SH(8, 632, 900, "day", "road", [150, 38]),
  SH(5, 900, 1108, "night", "court"),
  SH(6, 1108, 1250, "day", "court", [150, 48]),
  SH(7, 1250, TOTAL, "day", "road", [150, 40]),
];
/** whip pans (cut at the blur peak) inside one place: next shot id -> [previous id, frame] */
export const WHIP_CUTS: Record<number, [number, number]> = { 4: [2, 465] };
export const XFADE: Record<number, number> = Object.fromEntries(SHOTS.slice(1).filter((s) => !WHIP_CUTS[s.id]).map((s) => [s.id, 8]));
const WHIPS: [number, number][] = [[465, 60]]; // r7: the Huh? is a continuous pan now, not a whip
export const whipBlur = (f: number) => WHIPS.reduce((m, [c, a]) => { const n = f - c; return n < -5 || n > 5 ? m : Math.max(m, a * Math.exp(-((n + 0.5) ** 2) / 6)); }, 0);
const whipYaw = (id: number, f: number) => {
  for (const [nx, [pv, W]] of Object.entries(WHIP_CUTS)) {
    if (id === pv && f > W - 6 && f < W + 4) return 0.9 * ((Math.min(f, W) - (W - 6)) / 6) ** 3;
    if (id === Number(nx) && f < W + 7) return -0.8 * (1 - Math.max(0, f - W) / 7) ** 3;
  }
  return 0;
};
export const FLASH_AT = -1000; // the reference has no full-screen white flash
export const shotOf = (id: number) => SHOTS.find((s) => s.id === id) ?? SHOTS[0];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a dissolve */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (let k = 1; k < SHOTS.length; k++) {
    const s = SHOTS[k], x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: SHOTS[k - 1].id, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 0.5) / x }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- v3 the line of wives: ONE continuous path each, never culled or moved between takes ----------------
export type SackK = "plain" | "lumpy" | "long" | "wiggle";
export const LINE: { z0: number; kind: SackK; dx: number }[] = ([
  [57, "plain"], [53, "plain"], [48.6, "lumpy"], [42.5, "plain"], [37.8, "long"], [33, "plain"], [29, "plain"], [25.1, "wiggle"],
  [20, "plain"], [16, "lumpy"], [9.267, "plain"], [6.07, "plain"], [1.33, "plain"], [-3, "lumpy"], [-7, "plain"], [-11, "plain"], [-15, "plain"],
] as [number, SackK][]).map(([z0, kind], k) => ({ z0, kind, dx: k === 11 ? -0.25 : k % 2 ? 0.25 : -0.25 }));
export const LUMPY = 2, LONG = 4, WIG = 7, WG = 10, WY = 11;
/** B3: the guards cross spears in front of WG @262 ("gate" @266) and lift them @298 ("stopped" @305) */
export const BLOCK: [number, number] = [262, 298];
/** C: you stop WY @340, untie @373 while she backs off 0.5 m, the king smacks your hand @424, she walks on @432 */
export const STOP = 340, UNTIE = 373, SMACK = 424, GO_ON = 432;
export const lineZ = (k: number, f: number): number => {
  const L = LINE[k];
  if (k === WG) return L.z0 + (Math.min(f, BLOCK[0]) + Math.max(0, f - BLOCK[1] - 4)) / FPS;
  // r6: the wives behind WY queue up while you stop her (one walked through the slap's foreground in r6a)
  if (k > WY) return Math.min(L.z0 + f / FPS, lineZ(k - 1, f) - 3.4);
  if (k === WY) {
    if (f <= STOP) return L.z0 + f / FPS;
    const z1 = L.z0 + STOP / FPS, back = 0.5 * smooth((f - UNTIE) / 46);
    return f < GO_ON ? z1 - back : z1 - 0.5 + (f - GO_ON) / FPS;
  }
  if (k === WIG) return wigZ(f);
  return L.z0 + f / FPS;
};
export const lineX = (k: number, f: number) => (k === WIG && f >= WIG_VEER ? wigPos(f)[0] : pathX(lineZ(k, f)) + LINE[k].dx);

// ---------------- story motion (shared by the cameras and cast.ts) ----------------
/** D: the wiggling-sack woman walks the road; from WIG_VEER she leaves it for the tree, reaches it on "drops" @651 */
export const WIG_Z0 = 25.1, WIG_VEER = 590;
export const wigZ = (f: number) => WIG_Z0 + Math.min(f, WIG_VEER) / FPS;
/** E: road -> beside the tree (@651, the sack goes down behind it @651-660) -> round the log's end -> the seat (@696) */
export const wigPos = (f: number): V3 => {
  const z0 = wigZ(WIG_VEER), x0 = pathX(z0) + LINE[WIG].dx;
  if (f < WIG_VEER) return [pathX(wigZ(f)) + LINE[WIG].dx, 0, wigZ(f)];
  if (f < 651) { const u = smooth((f - WIG_VEER) / (651 - WIG_VEER)) * 0.7 + clamp01((f - WIG_VEER) / (651 - WIG_VEER)) * 0.3; return [lerp(x0, WIG_DROP[0], u), 0, lerp(z0, WIG_DROP[2], u)]; }
  if (f < 662) return WIG_DROP;
  if (f < 680) return L3(WIG_DROP, WIG_ROUND, smooth((f - 662) / 18));
  return L3(WIG_ROUND, WIG_SEAT, smooth((f - 680) / 16));
};
export const SIT = 696;
/** F: the guard sneaks from over your shoulder round the tree's right side (690-740) to behind the trunk; jabs @778/795/812 */
/** r5 (user: "YOU suddenly starts sprinting ... while the camera stays on the lady"): he waits for "follow" and scurries
 *  732-774 on tiptoe, one eased move along the two legs at an even pace (the lens rides the same progress) */
export const SNEAK: [number, number] = [714, 774];
const SN1 = Math.hypot(G_X1[0] - G_E[0], G_X1[2] - G_E[2]), SN2 = Math.hypot(G_HIDE[0] - G_X1[0], G_HIDE[2] - G_X1[2]);
export const sneakU = (f: number) => { const x = clamp01((f - SNEAK[0]) / (SNEAK[1] - SNEAK[0])); return 0.75 * smooth(x) + 0.25 * x; };
export const sneakM = (f: number) => sneakU(f) * (SN1 + SN2);
export const guardTree = (f: number): V3 => { const m = sneakM(f); return m < SN1 ? L3(G_E, G_X1, m / SN1) : L3(G_X1, G_HIDE, (m - SN1) / SN2); };
export const POKES = [778, 795, 812], POKE = 778, POP = 840, HUH = 882; // "poke" @778, the burst on "Watch" @840, HUUHHH @882

// ---------------- camera ----------------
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

const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const blendS = (a: Shot, b: Shot, k: number): Shot => ({ pos: L3(a.pos, b.pos, k), look: L3(a.look, b.look, k), fov: lerp(a.fov ?? 40, b.fov ?? 40, k), roll: lerp(a.roll ?? 0, b.roll ?? 0, k) });

// ---------------- the cameras (plan v4 / r5: one continuous move per take) ----------------
const K = KING_DAIS;
/** the women's z / x at frame f (cameras follow them) */
const wz = (k: number, f: number) => lineZ(k, f), wx = (k: number, f: number) => lineX(k, f);
const F_LENS: V3 = tAt(4.5, -3.0); // F: you + the sack side by side, seen from the left of the road
const pokeCam = (f: number): Shot => { const m: V3 = [(G_HIDE[0] + SACK_T[0]) / 2, 1.05, (G_HIDE[2] + SACK_T[2]) / 2], k = 1.45; // r9: 45 % further back (user: "too far zoomed in")
  return dolly([m[0] + (F_LENS[0] - m[0]) * k, 1.65, m[2] + (F_LENS[2] - m[2]) * k], m, pushK(f, 778, 0.0015), { fov: 46 }); };
const GC: V3 = [GROUP_C[0], 0.85, GROUP_C[2]];
/** B3 + C: one moving orbit (user r4: "static for a second or two", "bad framing, make them centre"). P follows the
 *  subject of each line (WG walking up -> the block -> you + WY -> + the king), the lens arcs on the WEST side of the
 *  women's line the whole time and never stops */
const WG_STOP = 18.0;
const gateTrack = (f: number): Shot => {
  const wg: V3 = [wx(WG, f), 1.25, Math.min(wz(WG, f), WG_STOP)], blk: V3 = [0.4, 1.25, 18.5];
  const yc: V3 = [(YOU_STOP[0] + 0.35) / 2 - 0.15, 1.3, (YOU_STOP[2] + 17.4) / 2], kc: V3 = [-0.3, 1.4, 17.8];
  let P = L3(wg, blk, smooth((f - 244) / 22)); P = L3(P, yc, smooth((f - 316) / 30)); P = L3(P, kc, smooth((f - 398) / 26));
  // r6: from the block the lens keeps arcing round to the courtyard side (az 252 -> 194 by the king's entrance @372),
  // looking at the trio with the gate arch behind them, then drifts on to 186 through the smack
  const a300 = lerp(262, 252, ez(72 / 108));
  const az = f < 300 ? lerp(262, 252, ez((f - 228) / 108)) : f < 372 ? lerp(a300, 194, ez((f - 300) / 72)) : lerp(194, 186, ez((f - 372) / 93));
  const r = f < 330 ? 6.2 : f < 396 ? lerp(6.2, 6.0, smooth((f - 330) / 40)) : lerp(6.0, 6.6, smooth((f - 396) / 40));
  return orbit({ P, az, el: lerp(16, 9, smooth((f - 300) / 60)), r, fov: 44 });
};
/** the night: the king's head */
const KN = (f: number): V3 => [NIGHT_X, 1.3, kingNightZ(f)];
const CAMS: Record<number, Key[]> = {
  // A (user r4: "the sword gets out of frame ... zoom out a little and move along with the sword"): a little wider on the
  // king with room on the blade side; as the blade swings out (@12-21) the lens pans WITH it down its line and lands on
  // the group with the guards' swords on them (~f48), then pushes in through "nobody"
  1: [{ f: 0, s: move({ P: [K[0], K[1] + 1.25, K[2]], az: 62, el: 4, r: 3.9, fov: 42, sx: 0.24 }, { az: 70, sx: 0.3 }, 0, 16, 0.002) },
    // r8b (user: "the people are pushed toward the right corner"; Opus: cut by the left edge, f30 empty steps): lands
    // 10 f sooner, a little wider, P eased right so the whole block sits centred
    { f: 14, dur: 24, s: move({ P: GC, az: 146, el: 25, r: 10.2, fov: 44, sy: 0.06, sx: 0.1 }, { az: 152, r: 9.4, sx: 0.08 }, 38, 87, 0.0016) }],
  // B1 (user r4: "the camera doesn't focus on soldiers when saying thousands of soldiers", "the sharpening scene is too
  // zoomed in"): a high crane over the camp full of soldiers, then down onto one sharpener in the user's reference
  // composition (seated, the whole wheel, the blade over its top); B2 the focus racks to the women passing behind him and
  // the lens rises to follow them from the camp side; B3 + C the gate orbit (gateTrack)
  2: [{ f: 83, s: line({ pos: [-2.6, 13.6, 13.8], look: [-9.2, 0.6, 1.2], fov: 46 }, { pos: [-3.6, 12.8, 11.6], look: [-8.4, 0.6, 2.0] }, 87, 112, 0) },
    { f: 106, dur: 38, s: line({ pos: [-8.65, 1.35, -0.6], look: [-6.6, 0.95, 3.0], fov: 42 }, { pos: [-8.5, 1.33, -0.35] }, 144, 168, 0.0012) },
    { f: 164, dur: 6, s: (f) => { const z = wz(WG, f), uy = smooth((f - 164) / 22), ux = smooth((f - 172) / 40), ul = smooth((f - 164) / 32);
      return { pos: [lerp(-8.5, -5.0, ux), lerp(1.33, 4.8, uy), lerp(-0.35, z - 4.4, ux)], look: L3([-6.6, 0.95, 3.0], [0.3, 1.2, z + 1.4], ul), fov: lerp(42, 46, ul) }; } },
    { f: 226, dur: 26, s: gateTrack }],
  // D from far down the road (the line comes toward us), the lens turns sideways onto the lumpy sack, then dollies back up
  // the line to the long sack and back again to the wiggling one (each followed side-on from the east verge)
  4: [{ f: 461, s: line({ pos: [4.7, 2.8, 86], look: [1.4, 1.3, 70], fov: 46 }, { pos: [4.9, 2.4, 80] }, 466, 480, 0) },
    { f: 478, dur: 34, s: (f) => { const z = wz(LUMPY, f), x = wx(LUMPY, f); return { pos: [x + 4.8, 1.6, z + 0.7], look: [x, 1.15, z - 0.1], fov: 44 }; } },
    { f: 530, dur: 18, s: (f) => { const z = wz(LONG, f), x = wx(LONG, f); return { pos: [x + 4.8, 1.6, z + 0.7], look: [x, 1.15, z - 0.1], fov: 44 }; } },
    { f: 566, dur: 20, s: (f) => { const z = wz(WIG, f), x = wx(WIG, f); return { pos: [pathX(z) + 4.8, 1.6, z + 0.9], look: [x, 1.15, z], fov: 44 }; } }],
  // E over your shoulder (you in the right foreground): she leaves the road for the tree, drops the sack behind it, goes
  // round the log and sits; nobody else moves. F (user r4: "delay on the cam movement"): from your first step (732) the
  // lens rides round the tree WITH you on the same progress, ending on you + the sack; pushes through the pokes; holds on
  // the burst; then (user: "move the camera to the other guard and make him say the huh") it swings to the other guard up
  // the road for "Huh?"
  8: [{ f: 628, s: (f) => { const w = wigPos(Math.min(f, SIT)), k = 0.5 * (1 - smooth((f - 690) / 20)), tx = lerp(w[0], SEAT[0], smooth((f - 660) / 40)), tz = lerp(w[2], SEAT[2], smooth((f - 660) / 40));
      return dolly(E_LENS, [lerp(tx, G_E[0], 0.25 * k), 1.1, lerp(tz, G_E[2], 0.25 * k)], pushK(f, 640, 0.001), { fov: 50 }); } }, // r4's lens; you at the left edge
    { f: 710, dur: 12, s: (f) => { const u = sneakU(f + 3), g = guardTree(f - 2), th = ((162.4 + 149 * u) * Math.PI) / 180, rr = lerp(5.7, 5.5, u); // r9 (user: "too far zoomed in"): wider orbit on the sneak
      const c = L3([G_E[0], 0, G_E[2]], [(G_HIDE[0] + SACK_T[0]) / 2, 0, (G_HIDE[2] + SACK_T[2]) / 2], u), dd = rr * Math.cos(th), ll = rr * Math.sin(th);
      const p: V3 = [c[0] + dd * EV[0] + ll * ER[0], lerp(1.85, 1.55, u), c[2] + dd * EV[1] + ll * ER[1]], m: V3 = [(G_HIDE[0] + SACK_T[0]) / 2, 1.05, (G_HIDE[2] + SACK_T[2]) / 2];
      return { pos: p, look: L3([g[0], 1.1, g[2]], m, smooth((f - 752) / 26)), fov: 46 }; } },
    { f: 778, dur: 8, s: pokeCam },
    // r7 (user: "the huh scene should be a continuous camera movement after the man yells"): from the poke framing the
    // lens turns on the spot (one 22 f smootherstep, a step toward him) across the road onto the other guard, then
    // punches in on "Huh?"
    { f: 862, dur: 1, s: (f) => { const c = pokeCam(862), g: V3 = [GUARD2_ROAD[0], 1.3, GUARD2_ROAD[2]], u = glide((f - 862) / 22);
      const a0 = Math.atan2(c.look[2] - c.pos[2], c.look[0] - c.pos[0]), a1 = Math.atan2(g[2] - c.pos[2], g[0] - c.pos[0]);
      let da = a1 - a0; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
      const d0 = Math.hypot(c.look[0] - c.pos[0], c.look[2] - c.pos[2]), d1 = Math.hypot(g[0] - c.pos[0], g[2] - c.pos[2]), a = a0 + da * u;
      const pos: V3 = [c.pos[0] + (g[0] - c.pos[0]) * 0.18 * u, c.pos[1], c.pos[2] + (g[2] - c.pos[2]) * 0.18 * u], d = lerp(d0, d1 * 0.82, u);
      return dolly(pos, [pos[0] + Math.cos(a) * d, lerp(c.look[1], g[1], u), pos[2] + Math.sin(a) * d], pushK(f, 882, 0.002, 0.006, 10), { fov: lerp(c.fov ?? 46, 42, u) }); } }],
  // G night (user r4: "only one camera at first ... boring"): a crane down from high over the treasure in front of the
  // king onto him walking; then a low track from behind the west row, gold heaps sliding through the foreground; then
  // the lens lets him pass onto the wives and their sly turn; H trucks along the three stuffing gags
  5: [{ f: 896, s: (f) => { const u = ez((f - 896) / 50), k = KN(f); return { pos: [lerp(-0.6, -1.6, u), lerp(7.6, 1.9, u), lerp(-1.4, k[2] + 4.3, u)], look: [0.4, lerp(0.5, 1.25, u), k[2] - lerp(2.4, 0.3, u)], fov: lerp(48, 42, u) }; } },
    { f: 942, dur: 26, s: (f) => { const k = KN(f); return { pos: [-3.7, 1.95, k[2] + 1.35], look: [0.45, 1.2, k[2] - 0.5], fov: 40 }; } },
    { f: 988, dur: 30, s: line({ pos: [-2.1, 1.5, -5.7], look: [0.45, 1.15, -10.6], fov: 44 }, { pos: [-1.8, 1.5, -5.4] }, 1018, 1040, 0.0015) },
    { f: 1022, dur: 24, s: (f) => { const x = lerp(lerp(lerp(1.5, 2.1, smooth((f - 1040) / 20)), 3.6, smooth((f - 1062) / 14)), 5.4, smooth((f - 1080) / 12)); return { pos: [x + 0.25, 1.85, -2.1], look: [x + 0.15, lerp(1.05, 1.5, smooth((f - 1040) / 10) * (1 - smooth((f - 1064) / 10))), -6.4], fov: 46 }; } }],
  // I the brother storms in, the lens moving round the pair; the king laughs, then says his line (r5: the pair ~1.25 m apart)
  6: [{ f: 1104, s: move({ P: [PAIR[0] - 0.5, 1.4, PAIR[2] + 0.15], az: -20, el: 5, r: 5.9, fov: 42 }, { az: -2, r: 5.3 }, 1108, 1160, 0.0016) },
    { f: 1156, dur: 26, s: move({ P: [PAIR[0] - 0.5, 1.45, PAIR[2] + 0.15], az: 2, el: 4, r: 5.6, fov: 44 }, { az: 13, r: 5.4 }, 1166, 1250, 0.0022) }],
  // J (user r4: "the end is a boring payoff, change it"): low on the bridge outside the gate, only the wives' feet step
  // out; from "man" the lens rises and pulls back over the column of wives, every husband riding in a sack on his
  // wife's back, and on "castle" it lands high on the gate with the whole line streaming out
  7: [{ f: 1246, s: (f) => { const u = ez((f - 1276) / 40), k = pushK(f, 1250, 0.0015);
      const pos: V3 = L3([2.2, 0.4, 32.6], [6.6, 8.8, 46.5], u), look: V3 = L3([0.5, 1.15, 27.6], [0.6, 3.4, 25.0], u); // r6 Opus: the old end was too high, the payoff tiny
      return dolly(pos, look, lerp(k, 1, u), { fov: lerp(44, 50, u) }); } }],
};
const KICKS: [number, number][] = [[(SMACK + 1) / FPS, 0.6], ...POKES.map((p) => [(p + 2) / FPS, 0.18] as [number, number]), [(POP + 1) / FPS, 1.1]];
const FLY_WIN: Record<number, [number, number, number]> = {};

export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
/** extra yaw (deg) about the look point, pushing the lens further off the army's z axis: the billboards always face the
 *  lens, so ranks only read 3/4 when the lens sits well off their axis (verifier 2). Takes share one value. */
const YAW: Record<number, number> = {}; // r9: the framing solver sets every angle
const offAxis = (c: Cam, deg = 0): Cam => {
  if (!deg) return c;
  const vx = c.pos[0] - c.look[0], vz = c.pos[2] - c.look[2], th = (-Math.sign(vx * vz) * deg * Math.PI) / 180;
  return { ...c, pos: [c.look[0] + vx * Math.cos(th) - vz * Math.sin(th), c.pos[1], c.look[2] + vx * Math.sin(th) + vz * Math.cos(th)] };
};
/** the road take is laid out on flat numbers: lift its lens and look point onto the hill (gY) */
const onHill = (id: number, c: Cam): Cam => (shotOf(id).place !== "road" ? c : { ...c, pos: [c.pos[0], c.pos[1] + gY(c.pos[0], c.pos[2]), c.pos[2]], look: [c.look[0], c.look[1] + gY(c.look[0], c.look[2]), c.look[2]] });
export const camAt = (id: number, f: number): Cam => {
  const w = whipYaw(id, f), c0 = onHill(id, offAxis(run(CAMS[id], f), YAW[id])), c = w ? (yawLook(c0, w) as Cam) : c0, a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** r13 forward-flight streak strength for lensblur ZoomBlurEffect: the image of the look point grows by `rate` per frame;
 *  only inside the fly() windows (cranes and pushes stay clean) (ref 13: ~10 f of heavy blur at the peak) */
export const zoomAt = (id: number, f: number) => {
  const w = FLY_WIN[id];
  if (!w || f < w[0] || f > w[1]) return 0;
  const a = camAt(id, f), b = camAt(id, f + 1);
  const d: V3 = [a.look[0] - a.pos[0], a.look[1] - a.pos[1], a.look[2] - a.pos[2]], L = Math.hypot(...d) || 1;
  const v = ((b.pos[0] - a.pos[0]) * d[0] + (b.pos[1] - a.pos[1]) * d[1] + (b.pos[2] - a.pos[2]) * d[2]) / L;
  return Math.min(0.1, Math.max(0, v / L - 0.008) * w[2]); // approaching only: pull-backs never streak
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 23);
  return Math.max(f, e);
};


// ---------------- lens: depth of field + foreground framing ----------------
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp. focus defaults to the look point. */
export type Dof = { id: number; f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
export const DOF: Dof[] = [
  { id: 1, f: 0, cInf: 8, focus: () => [K[0], K[1] + 1.5, K[2]] }, { id: 1, f: 22, dur: 24, cInf: 7, focus: () => [GC[0], 1.0, GC[2]] },
  { id: 2, f: 83, cInf: 0 }, { id: 2, f: 116, dur: 44, cInf: 5, focus: () => [GRIND[HERO][0] + 0.6, 1.0, GRIND[HERO][2]] },
  { id: 2, f: 172, dur: 36, cInf: 2, focus: (f) => [wx(WG, f), 1.3, wz(WG, f)] }, { id: 2, f: 196, dur: 20, cInf: 4, focus: (f) => [wx(WG, f), 1.3, Math.min(wz(WG, f), 18)] },
  { id: 2, f: 316, dur: 30, cInf: 7, focus: () => [-0.4, 1.45, 17.75] },
  { id: 4, f: 461, cInf: 3, focus: () => [1.2, 1.3, 70] }, { id: 4, f: 480, dur: 20, cInf: 7, focus: (f) => [wx(LUMPY, f), 1.3, wz(LUMPY, f)] },
  { id: 4, f: 530, dur: 16, cInf: 7, focus: (f) => [wx(LONG, f), 1.3, wz(LONG, f)] }, { id: 4, f: 566, dur: 18, cInf: 7, focus: (f) => [wx(WIG, f), 1.3, wz(WIG, f)] },
  { id: 8, f: 628, cInf: 7, focus: (f) => { const w = wigPos(Math.min(f, SIT)); return [w[0], 1.2, w[2]]; } }, { id: 8, f: 730, dur: 24, cInf: 8, focus: (f) => { const g = guardTree(f); return [g[0], 1.3, g[2]]; } },
  { id: 8, f: 866, dur: 18, cInf: 8, focus: () => [GUARD2_ROAD[0], 1.5, GUARD2_ROAD[2]] },
  { id: 5, f: 896, cInf: 4, focus: (f) => [NIGHT_X, 1.4, kingNightZ(f)] }, { id: 5, f: 942, dur: 20, cInf: 9, focus: (f) => [NIGHT_X, 1.4, kingNightZ(f)] },
  { id: 5, f: 990, dur: 24, cInf: 7, focus: (f) => nwPos(1, f) }, { id: 5, f: 1022, dur: 20, cInf: 5, focus: (f) => [lerp(1.6, 4.6, (f - 1044) / 60), 1.1, -5.4] },
  { id: 6, f: 1104, cInf: 7, focus: () => [PAIR[0] - 0.6, 1.5, PAIR[2] + 0.15] }, { id: 6, f: 1156, dur: 20, cInf: 9, focus: () => [PAIR[0] - 0.6, 1.6, PAIR[2] + 0.15] },
  { id: 7, f: 1246, cInf: 6, focus: () => [0.6, 0.5, 26.5] }, { id: 7, f: 1280, dur: 30, cInf: 0 },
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
  const p = d.focus(f);
  return shotOf(id).place === "road" ? [p[0], p[1] + gY(p[0], p[2]), p[2]] : p;
};


/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts kitClone() */
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
