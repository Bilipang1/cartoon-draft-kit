// Thief bell: the whole film on the user's VO (public/bell/words.json, 66.2 s). 0-862 re-staged on the user's notes #100 #130-#145
// (2026-11-17, staging where the notes leave it open is mine, for their verdict):
//   1  (0-40)    bathroom: he locks the box (hasp + padlock physics), walks out round the washstand (#131)
//   2  (40-167)  hall: he squeezes out through the closing door (#130 #132), slams it, the picture falls, swears to the room; on
//                "the whole bar is cracking up" the lens TURNS AROUND (#136) onto a full saloon laughing at tables, bar and poker
//   20 (167-259) the street (a cutaway, #137): he chases a robber, gives out and sits down in the dust; comic brake + push back
//   5  (252-512) his stool: the sip with a real glass + whisky (#100 #138), "Relax"; into his POV (#139, no dissolve), his finger
//                picks out the five one by one (each lit up), he slides the bank sack (#140): the lens rides it to their boots and
//                cranes up over all five swearing, one continuous take
//   21 (512-662) the spotlight stage (#142): the box alone on a stool in a light beam, strong vignette; it opens itself on "bell",
//                turns its own handle on "handle", rings on "rings"; a match dissolve (the box stays put) into
//   7  (655-862) the bathroom (#143, bigger room, wider lens, no black polish): he wipes the box, squeezes out, the door shuts and
//                locks under the lens; the time skip hides under the door; cowboy after cowboy comes in and cranks (#145)
// Places (set.ts ROOM): saloon z 5..-16, archway x -2..1.2 at z -16, back hall z -16..-19.8, bathroom z -19.8..-25.4 behind
// its door (x -1.75..-0.95), the street +z, the stage far off at STG.
import { FPS, V3 } from "../../engine/math";
import { timeline, knotPath, bez3, Key, ShotDef, Dof } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
export { FPS };
export type { V3 };

const ss = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** eased 0..1 between frames a and b */
export const ph = (f: number, a: number, b: number) => ss((f - a) / (b - a));
export const lin = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));

/** VO beats (frames at 30 fps), from words.json */
export const B = {
  LOCKED: 14, BATHROOM: 47, SWORE: 82, ROBBER: 112, LAUGH: 133, FAT: 182, TEN: 233, SIPS: 259, RELAX: [302, 346], BOX: 316,
  POINTS: 372, ONE: [431, 467], SWEAR: 478, BELL: 556, HANDLE: 621, RINGS: 635, CLEANS: 673, RAG: 718, LOCKS: 730,
  COWBOY: 764, NEVER: 844, PATTED: 907, WALL: 979, DRUNK: 1013, YELL: [1043, 1109], JUNK: 1109, LAST: 1124, CRACK: 1193, GOON: 1242,
  HANDSUP: [1273, 1310], FOUR: 1324, CLEAN: 1383, GOONER: 1471, AIMS: 1495, SEE: 1544, POLISH: 1598, GRABS: 1649, ROBBER2: 1717,
  JERKS: 1799, ONLY: 1864, CATCHES: 1912, SWEAT: 1972,
} as const;
export const TOTAL = 1986; // the last word ends 65.74 s (1972 f) + ~12 f (CORE)

/** who stands where */
export const P = {
  STOOL: [-0.25, 0, -19.15] as V3, STOOL3D: [-0.25, 0, -19.24] as V3, STOOL_K: 1,
  SH_BOX: [-1.6, 0, -21.1] as V3, // where he stands at the box (inside the bathroom)
  DOOR_IN: [-1.35, 0, -20.3] as V3, DOOR_OUT: [-1.35, 0, -19.3] as V3, POSTER_AT: [0.42, 0, -19.3] as V3,
  SIDE: [0.38, 0, -19.4] as V3, SIDE_TOP: 0.86,
  BOX: [-0.88, 0.84, -21.1] as V3, KNOB: [-1.2, 0.95, -21.1] as V3, TIN: [-0.92, 0.84, -21.45] as V3, DOORC: [-1.35, 1.1, -19.8] as V3,
  CRACK: [-1.15, 1.45, -19.8] as V3, CLOCK: [0.02, 1.93, -19.72] as V3, // #230: right over the dozing sheriff's hat (was over the line, #200)
};
/** a chair's spot at a round table (set.ts table(): radius .92 at bearing a) */
export const chairAt = (T: V3, a: number): V3 => [T[0] + 0.92 * Math.cos(a), 0, T[2] + 0.92 * Math.sin(a)];
/** the saloon tables near the archway: Doc's barrel, the Gambler's card table, the poker table, a drinking table */
// #149 (laugh frame "on the extreme areas", "far back", "none sitting correctly"): one block 6-9 m from the archway lens, a
// standing front row across the view and every seated man on the FAR side of his table facing the lens (no chair back between)
export const BARREL_T: V3 = [-0.7, 0, -10.45], CARD_T: V3 = [0.55, 0, -9.9], CARD_CHAIRS = [1.75], POKER_T: V3 = [-1.0, 0, -8.6], POKER_CHAIRS = [1.25, 1.95], DRINK_T: V3 = [2.05, 0, -8.5], DRINK_CHAIRS = [1.3, 1.9];
/** the five, each in his own place (#139 "at different places, not together"): Hank at the bar, Doc at his barrel, the Gambler
 *  seated at the card table, Shorty seated at the poker table, the robber standing by the right wall with a drink */
// #170 #175 ("all lined up"): Hank leaning on the bar (back right), Doc lighting up by his barrel (near right), the Gambler dealing
// at the card table (far side, centre), Shorty eating by the pillar (near left), the robber peeking at the Gambler's cards (back left)
export const START: V3[] = [[-1.72, 0, -9.0], [-0.78, 0, -11.35], chairAt(CARD_T, CARD_CHAIRS[0]), [0.95, 0, -11.05], [0.92, 0, -8.45]];
export const SEATED = [2];
/** the order his finger picks them out (#139) and when: Hank, Doc, Shorty, the Gambler, the robber */
export const POINT_ORDER = [0, 1, 3, 2, 4], POINT_AT = [372, 384, 396, 408, 420];
/** the pat-down wall (C): the hall's back wall right of the stool, robber nearest the door */
// PLAN_v4 R1: the line is shot from the hall's far right end (the hall is only 3.8 m deep), so it starts 2.3 m in: Hank (patted
// first, nearest the lens), Doc, the Gambler, Shorty toward the stool; the robber runs to the far right end after the shot (R5)
// #187 #188 (2026-11-17 night): the robber stands in the MIDDLE of the line (the clean pair centred between the black ones),
// 0.8 m apart (raised hands never reach a neighbour's head), Hank nearest the stool: Hank .8, Doc 1.6, robber 2.4, the Gambler 3.2, Shorty 4.0
// #196 (2026-11-18): Doc (out of the door on "Each cowboy comes out") takes the place nearest the door, Hank (already there) the
// next; the Gambler (out third, seen) goes to the far end and Shorty (out unseen) beside the robber: Doc .8, Hank 1.6, robber 2.4,
// Shorty 3.2, the Gambler 4.0
export const SLOT: V3[] = [[1.6, 0, -19.42], [0.8, 0, -19.42], [4.0, 0, -19.42], [3.2, 0, -19.42], [2.4, 0, -19.42]];
/** #188 #207: where the four shuffle to, off the sheriff's line of fire and out of the aim lens (shot 23) and the lens on the
 *  robber (end of 22) */
export const AWAY: V3[] = [[-1.9, 0, -17.5], [-1.3, 0, -17.05], [4.35, 0, -18.0], [3.6, 0, -19.35]]; // verifier r1: the Gambler + Shorty clear of the arrest lens (they filled its right edge) // #218: Hank + Doc clear to the left (the sheriff steps out to AIM_AT); the Gambler off the deputy
/** #218 (mine): where the sheriff steps out to from his stool to aim (shot 23) and stays */
export const AIM_AT: V3 = [0.2, 0, -18.2]; // sweep: clear of the spittoon (0.55, -18.55)
export const DEPUTY_AT: V3 = [4.3, 0, -18.9], DRUNK_AT: V3 = [2.55, 4.2, -9.2]; // #185: the deputy waits at the far right end of the hall (never on the sheriff); #168 the drunk behind the gallery rail
/** #199: the drunk smashes his own bottle on his head on "That" (BONK) and goes straight into a goon */
export const BONK = 1089;
/** #229: where the bottle hits the gallery handrail (saloon.ts railing at x 2.25, handrail +1.0 over GY 4.2), at his bottle hand */
export const RAIL_HIT: V3 = [2.25, 5.2, -8.85];
/** R4 / R9: the robber at the back of the bathroom (3.1 m behind the door crack), away from the box he is scared of */
export const GOON_AT: V3 = [-1.4, 0, -22.9], HOVER_AT: V3 = [-1.72, 0, -21.6], CRANK_M: V3 = [-1.58, 0, -21.38]; // R9: left of the knob, so the hand on it reads from the doorway
/** #193: in the memory he backs off to the room's open left side, clear of the box, to goon (whole, nothing in front) */
export const GOON_M: V3 = [-2.35, 0, -22.35];
/** #196-#198: who comes out of the bathroom when (Hank is already at the wall): Doc walks out as the door opens on "Each cowboy
 *  comes out" (848 inside, in the doorway ~864); the Gambler on "By the third one" (968 inside, out by 1000, held ~1 s); Shorty
 *  unseen (1034); the robber, the last one, goes in unseen (1060-1080) */
export const OUT_AT = [0, 848, 968, 1034], ROB_IN: [number, number] = [1060, 1080];
/** the bathroom door's openings for them (open, then pulled shut behind) */
const DOOR_WIN: [number, number][] = [[854, 884], [976, 1004], [1036, 1086]];
/** #196 #197: the deputy goon-pats Hank (856-914, from Hank's right), then steps over to Doc (from Doc's right, 926-968) */
export const PAT_H: V3 = [2.12, 0, -18.78], PAT_D: V3 = [1.25, 0, -18.45], DOC_AT: V3 = [0.68, 0, -18.75];
/** R5 (#186): the shot into the ceiling, the robber bursting out of the door behind */
export const SHOT_F = 1268, BURST = 1271;
/** R10 (#194): the arrest. 1840-1880 hall: the deputy (on the robber's left) cuffs his clean hands (real 3D cuffs, story.ts
 *  cuffs*); 1880-1986 the sheriff's office (OFFICE, far off): shoved into the cell, the barred door slams, the key turns; his
 *  clean hands on the bars; on "without breaking a single sweat" the lens goes to the sheriff at his desk, bone dry */
// #211 slower, eased: the hands come down 1846-1862, the cuffs snap on "clean one" (1868 / 1874), the office from 1900
export const CUFF_L = 1868, CUFF_R = 1874, OFF_CUT = 1888, CELL_SHUT = 1924, KEY_TURN = [1928, 1936] as const;
/** #224: the deputy walks him out of the line toward the lens (1876-1906); the dissolve to the office rides the walk */
export const ROB_HALL: V3[] = [[2.4, 0, -19.42], [2.62, 0, -18.45]];
export const robberHall = (f: number): V3 => along(ROB_HALL, 1876, 1906, f);
/** the office (x 27..33, z -43.5..-37), the cell (back left, bars at z -41.6, door x 28.1..29.0 hinged at 28.1) */
export const OFFICE = { x0: 27, x1: 33, z0: -43.5, z1: -37, h: 3.3, barZ: -41.6, cellX1: 30.2, doorX: [28.1, 29.0] as [number, number] };
export const SH_OFF: V3 = [31.0, 0, -40.35], CELL_IN: V3 = [28.55, 0, -42.35], CELL_BARS: V3 = [28.55, 0, -41.88];
/** the cell door's angle (0 shut; - = swung out into the office): open until the deputy slams it (1898-1906), a clang bounce */
export const cellDoorAt = (f: number) => { if (f < 1916) return -1.45; if (f < CELL_SHUT) return -1.45 * (1 - ((f - 1916) / (CELL_SHUT - 1916)) ** 2);
  const t = (f - CELL_SHUT) / 30; return -0.09 * Math.exp(-t / 0.12) * Math.abs(Math.sin(t * 38)); };
/** where the robber's wrists are (world) in the arrest: hands up, brought down in front, cuffed; in the cell: on the bars */
export const wristsAt = (f: number): [V3, V3] => {
  const s = robberHall(f), up: [V3, V3] = [[s[0] - 0.34, 2.12, s[2] + 0.16], [s[0] + 0.34, 2.12, s[2] + 0.16]], fr: [V3, V3] = [[s[0] - 0.075, 1.02, s[2] + 0.26], [s[0] + 0.075, 1.02, s[2] + 0.26]];
  if (f < OFF_CUT) { const k = ph(f, 1846, 1862); return [lerp3v(up[0], fr[0], k), lerp3v(up[1], fr[1], k)]; }
  const r = robberOff(f), front: [V3, V3] = [[r[0] - 0.075, 1.0, r[2] + 0.25], [r[0] + 0.075, 1.0, r[2] + 0.25]], bars: [V3, V3] = [[CELL_BARS[0] - 0.13, 1.34, OFFICE.barZ + 0.03], [CELL_BARS[0] + 0.13, 1.34, OFFICE.barZ + 0.03]];
  const k = ph(f, 1926, 1936); return [lerp3v(front[0], bars[0], k), lerp3v(front[1], bars[1], k)];
};
/** the cell door's free edge (world, hand height) at its angle (hinge at doorX[0], the leaf 0.9 m along +x when shut) */
export const cellFree = (f: number): V3 => { const th = cellDoorAt(f), L = OFFICE.doorX[1] - OFFICE.doorX[0] - 0.05; return [OFFICE.doorX[0] + L * Math.cos(th), 1.1, OFFICE.barZ - L * Math.sin(th)]; };
/** the deputy's hand with the open cuffs: up to the robber's left wrist (CUFF_L), then holding that arm */
export const cuffHand = (f: number): V3 => { const w = wristsAt(f)[0]; return [w[0] - 0.02, w[1] + 0.05, w[2] + 0.02]; };
/** the robber in the office (#211 eased, slower): pushed from the doorway into the cell (1900-1922), turns (1926-1932), back to
 *  the bars (1932-1942) */
// #225 walked, not shoved (~1.1 m/s): already walking at the dissolve, into the cell (1880-1914), turns, to the bars once shut (1924-1934)
// #234 ("walking weirdly": straight away from the lens, faces to it, the legs scissored): marched in SIDEWAYS from the right of the
// frame (a profile walk), then the short step through the door into the cell
const IN_CELL: V3 = [28.55, 0, -42.05];
export const ROB_SHOVE: V3[] = [[29.45, 0, -40.8], [28.55, 0, -40.85], [28.55, 0, -41.6], IN_CELL], ROB_BARS: V3[] = [IN_CELL, CELL_BARS];
export const robberOff = (f: number): V3 => (f < 1922 ? along(ROB_SHOVE, 1880, 1916, f) : along(ROB_BARS, 1924, 1934, f));
/** R8 (#166, now in three.js): the rag in his fist: over the tin, dipped into the polish, up black, held up at his chest */
export const RAG_DIP = 1578, RAG_UP = 1590; // #220: plunged on "soaked", up black on "black shoe polish"
export const ragAt = (f: number): V3 => {
  const over: V3 = [-1.0, 1.06, -21.42], dip: V3 = [P.TIN[0], P.TIN[1] + 0.07, P.TIN[2]], show: V3 = [-1.18, 1.12, -21.36];
  if (f < RAG_DIP - 8) return lerp3v([-1.2, 1.0, -21.36], over, ph(f, 1548, RAG_DIP - 8));
  if (f < RAG_UP) { const d = ph(f, RAG_DIP - 8, RAG_DIP) * (1 - ph(f, RAG_UP - 4, RAG_UP)), s = f >= RAG_DIP && f < RAG_UP - 4 ? 0.006 * Math.sin((f - RAG_DIP) * 1.6) : 0;
    return [over[0] + (dip[0] - over[0]) * d + s, over[1] + (dip[1] - over[1]) * d, over[2] + (dip[2] - over[2]) * d]; } // pressed in, a little scrub
  return lerp3v(over, show, ph(f, RAG_UP, RAG_UP + 12));
};
const lerp3v = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** the stage (#142): its own dark place far off; the box on a stool at the bathroom washstand's height (the match dissolve) */
export const STG: V3 = [0, 0, -60], STG_BOX: V3 = [0, 0.84, -60];

/** a point along a polyline at the eased distance between frames a and b (cast.ts walk() uses the same easing) */
export const along = (pts: V3[], a: number, b: number, f: number): V3 => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[2] - pts[i][2])), L = seg.reduce((s, x) => s + x, 0);
  let d = L * ph(f, a, b), i = 0; while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
  const p = pts[i], q = pts[i + 1], k = seg[i] ? Math.min(1, d / seg[i]) : 1;
  return [p[0] + (q[0] - p[0]) * k, 0, p[2] + (q[2] - p[2]) * k];
};
/** #130: a fat man squeezed through a door gap: his card narrows (and stretches a little) as he crosses the wall plane z0 */
export const squeeze = (z: number, z0 = -19.8, win = 0.4) => { const k = ss(1 - Math.abs(z - z0) / win); return { sx: 1 - 0.42 * k, sy: 1 + 0.07 * k }; };

// ---- the opening: the lock (real hasp + padlock), out round the washstand, through the door, the slam, the picture
export const SH_L: V3 = [-1.62, 0, -21.25], DOORX: V3 = [-1.1, 0, -19.3], PIC: V3 = [-2.4, 1.62, -19.72];
/** his way out (#131: wide of the washstand so his hands stay clear of it; #130/#132: squeezed through the gap of the door,
 *  never into the wall) */
export const OUT1: V3[] = [SH_L, [-1.45, 0, -20.85], [-1.36, 0, -20.3], [-1.33, 0, -19.8], DOORX]; // #146: straight at the doorway, clear of the open leaf (x < -1.6)
export const OUT1_A = 26, OUT1_B = 63, YANK = 55, SLAM = 61; // he lets go with the door still ~27 deg open and yanks it: a real slam
/** the staple's eye in the world (box at P.BOX turned pi: local [0.17, 0.34, 0.207]) */
export const EYE_W: V3 = [-0.88 - 0.17, 0.84 + 0.34, -21.1 - 0.207];
const HASP0 = -1.5 * Math.PI + 0.05, HASP1 = -Math.PI + 0.3;
/** the hasp angle (rad about the box's x; 0 = down over the staple): lying back on the lid, his hand tips it over (3-8), then it
 *  falls under gravity and slaps the front, bouncing (restitution .3) until it rests: integrated once, 8 substeps a frame */
export const HASP: number[] = (() => {
  const out: number[] = [], k = 9.8 / 0.06, sub = 8, dt = 1 / 30 / sub;
  let th = HASP1, w = 2;
  for (let f = 0; f < 90; f++) {
    if (f < 3) out.push(HASP0); else if (f < 8) out.push(HASP0 + (HASP1 - HASP0) * ss((f - 3) / 5));
    else { out.push(th); for (let s = 0; s < sub; s++) { w += (-k * Math.sin(th) - 2.5 * w) * dt; th += w * dt; if (th > 0) { th = 0; w = -0.3 * w; } } }
  }
  return out;
})();
export const haspAt = (f: number) => (f < 0 ? HASP0 : f >= 90 ? 0 : HASP[Math.floor(f)]);
const haspTip = (th: number): V3 => [-1.05, 0.84 + 0.434 - 0.12 * Math.cos(th) - 0.006 * Math.sin(th), -21.1 - 0.196 - (-0.12 * Math.sin(th) + 0.006 * Math.cos(th))];
const mix3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const HOLD_W: V3 = [-1.4, 1.04, -21.55], READY_W: V3 = [EYE_W[0], EYE_W[1] - 0.02, EYE_W[2] - 0.12];
/** his lock hand (world): holds the open padlock, tips the hasp over with it (3-8), brings the lock to the staple (9-20), hooks
 *  it (20), squeezes it shut (20-22, click), lets go (24) */
export const lockHand = (f: number): V3 => {
  if (f < 3) return mix3(HOLD_W, haspTip(HASP0), ss(f / 3));
  if (f < 8) return haspTip(haspAt(f));
  if (f < 14) return mix3(haspTip(HASP1), [READY_W[0], READY_W[1] - 0.07, READY_W[2]], ss((f - 8) / 6));
  if (f < 20) return mix3([READY_W[0], READY_W[1] - 0.07, READY_W[2]], [EYE_W[0], EYE_W[1] - 0.07, EYE_W[2]], ss((f - 14) / 6));
  return [EYE_W[0], EYE_W[1] - 0.07 + 0.012 * ss((f - 20) / 2), EYE_W[2]];
};
/** the padlock: its shackle-top point (world), how open it is (0 shut), and its swing (side / out / twist, rad) */
export const lockAt = (f: number) => {
  const open = f < 20 ? 1 : 1 - ss((f - 20) / 2);
  if (f < 3) return { p: [HOLD_W[0], HOLD_W[1] + 0.07, HOLD_W[2]] as V3, open, side: 0.25, out: 0, tw: 0.3 };
  if (f < 20) { const h = lockHand(f); return { p: [h[0], h[1] + 0.07, h[2]] as V3, open, side: 0.25 * (1 - ss((f - 12) / 8)), out: 0, tw: 0.3 * (1 - ss((f - 12) / 8)) }; }
  const t = Math.max(0, f - 22) / 30, w = 10.4;
  return { p: EYE_W, open, side: 0.42 * Math.exp(-t / 0.9) * Math.sin(w * t), out: -0.22 * Math.exp(-t / 0.45) * Math.abs(Math.sin(w * t + 0.4)), tw: 0.3 * Math.exp(-t / 0.7) * Math.sin(1.3 * w * t) };
};
/** the picture by the door: on the slam it rattles on its nail, hops off (SLAM+4), falls (g), lands on its edge and slaps over */
export const picAt = (f: number): { p: V3; rx: number; rz: number } => {
  if (f < SLAM) return { p: PIC, rx: 0, rz: 0 };
  if (f < SLAM + 4) return { p: [PIC[0], PIC[1] + 0.01 * Math.sin((f - SLAM) * 2.5), PIC[2]], rx: 0.04, rz: 0.12 * Math.sin((f - SLAM) * 1.6) };
  const t = (f - SLAM - 4) / 30, H2 = 0.2, yLand = H2, tl = Math.sqrt((2 * (PIC[1] - yLand)) / 9.8);
  if (t < tl) return { p: [PIC[0] + 0.05 * t, PIC[1] + 0.25 * t - 0.5 * 9.8 * t * t, PIC[2] + 0.35 * t], rx: 0.5 * t / tl, rz: 0.2 - 0.25 * t / tl };
  const u = Math.min(1, (t - tl) / 0.22), rx = 0.5 + (Math.PI / 2 - 0.5) * u * u, bounce = u >= 1 ? 0.06 * Math.exp(-(t - tl - 0.22) / 0.08) * Math.abs(Math.sin((t - tl - 0.22) * 40)) : 0;
  const zf = PIC[2] + 0.35 * tl + 0.12 * u;
  return { p: [PIC[0] + 0.05 * tl, H2 * Math.cos(rx) + 0.015 * Math.sin(rx) + bounce * 0.2, zf + H2 * Math.sin(rx) * 0.5], rx: rx - bounce, rz: -0.05 };
};
/** the door's knob (plankDoor local [0.7, 1.15, 0.06], hinge at x -1.75, z -19.82) in the world at door angle th */
export const knobAt = (th: number): V3 => [-1.75 + 0.7 * Math.cos(th) + 0.06 * Math.sin(th), 1.16, -19.82 - 0.7 * Math.sin(th) + 0.06 * Math.cos(th)];
/** the door follows his trailing hand on its knob as he backs out of the gap (hand ~0.5 m behind his body) */
const followDoor = (bz: number) => Math.min(1.4, Math.asin(Math.max(0, Math.min(1, (-19.82 - (bz - 0.65)) / 0.7)))); // hand 0.65 m behind him: the leaf stays clear of his body (#132)
export const handOnKnob = (f: number) => f >= 44 && f < YANK + 2; // once the gap starts closing until he lets go

// ---- the bathroom (7): he wipes the box (no black, #143), walks out squeezed through the door, it shuts + locks under the lens;
// the time skip; then cowboy after cowboy (#145): each comes in, cranks, nothing rings, goes (the picture runs fast, VO 1x)
// #160: he stands at the box's front-left corner, a hair in front of its face, and wipes the WHOLE box (lid, front) with his
// near hand in circles; #161 #162: out through the wide-open door (squeezed past the leaf), seen from INSIDE behind the box: he
// tips his hat to it from the doorway and pulls the door shut; the bolt shoots on the inside (not another slam from the hall)
export const WIPE_AT: V3 = [-1.62, 0, -21.38];
export const OUT2: V3[] = [WIPE_AT, [-1.45, 0, -20.9], [-1.36, 0, -20.3], [-1.33, 0, -19.8], [-1.15, 0, -19.2]];
export const OUT2_A = 716, OUT2_B = 742, SHUT = 756;
/** the rag on the box: circles along the lid top (690-702), then along the front face (702-714) */
export const wipeAt = (f: number): V3 => {
  const w = (f - 690) * 0.7, r = 0.045;
  if (f < 702) { const x = -1.1 + 0.42 * Math.sin(Math.PI * Math.min(1, Math.max(0, f - 690) / 12)); return [x + r * Math.cos(w), 1.252, -21.12 + 0.07 * Math.sin(w)]; }
  const x = -1.08 + 0.4 * ph(f, 702, 714); return [x + r * Math.cos(w), 1.04 + 0.1 * Math.sin(w), -21.32];
};
/** #163: one cowboy at a time at the crank (Hank, Doc, the Gambler, Shorty), each his own shot on ONE orbit so he dissolves
 *  into the next while the handle keeps turning: 24 f each (readable), 7 f dissolves */
export const VISIT = [764, 788, 812, 836], CRANK_AT: V3 = [-1.5, 0, -21.62]; // beside the crank (front-left of the box), never in front of it
export const visitOf = (f: number) => { for (let j = VISIT.length - 1; j >= 0; j--) if (f >= VISIT[j]) return { j, g: f - VISIT[j] }; return null; };
/** the crank knob in the world at handle angle th (props3d crankBox: axle at local [W/2 + .006, H * .52, 0], knob .15 down the
 *  arm; the box turned pi at P.BOX) */
export const knobW = (th: number): V3 => [P.BOX[0] - 0.356, P.BOX[1] + 0.208 - 0.15 * Math.cos(th), P.BOX[2] + 0.15 * Math.sin(th)];

/** set states (set.ts poseSet) */
export const doorOpen = (f: number) => {
  if (f < YANK) return f < OUT1_A ? 1.4 : followDoor(along(OUT1, OUT1_A, OUT1_B, f)[2]);
  if (f < SLAM) { const th0 = followDoor(along(OUT1, OUT1_A, OUT1_B, YANK)[2]); return th0 * (1 - ((f - YANK) / (SLAM - YANK)) ** 2); } // the yank: accelerates shut
  if (f < SLAM + 6) return 0.07 * Math.exp(-(f - SLAM) / 2) * Math.abs(Math.sin((f - SLAM) * 1.3)); // rattles in the frame
  if (f < 600) return 0; // he opens it off screen (shot 21) on his way in to clean the box
  if (f < 764) return 1.62 * ph(f, 600, 606) * (1 - ph(f, 748, SHUT) ** 1.5) + (f >= SHUT && f < SHUT + 5 ? 0.03 * Math.exp(-(f - SHUT)) : 0); // wide open (#161: the leaf flat by the wall), pulled shut from the hall
  if (f < 862) return 0; // the visits: a dissolve montage at the crank
  if (f < BURST) return Math.max(0, ...DOOR_WIN.map(([a, b]) => 1.4 * ph(f, a, a + 7) * (1 - ph(f, b - 8, b)))); // R1: Doc, the Gambler, Shorty come out; the robber goes in and pulls it shut
  if (f < 1546) return 1.7 * ph(f, BURST, BURST + 3); // R5: the robber bursts out at the shot
  if (f < 1840) return f < 1627 ? 0 : 1.62; // R9 memory: seen from the hall through the wide-open doorway
  return 1.2;
};
/** the bolt on the door's inside face: shot home as the key turns (SHUT+2..+8); drawn back for the first visitor */
export const boltAt = (f: number) => (f < SHUT + 1 ? 0 : f < 862 ? ph(f, SHUT + 1, SHUT + 6) : 0);
/** #143: no black polish while he cleans; the knob is dirty only from the pat-down on (and in the memory after the tin) */
export const polishAt = (f: number) => (f < 862 ? 0 : f < 1546 ? 1 : f < 1627 ? 0 : 1);
/** the crank's turn (rad) on the bathroom box */
export const crankAt = (f: number) => {
  if (f >= 760 && f < 862) return -0.24 * (f - 760); // #163 the handle turns on through the dissolves (each cowboy's hand rides it)
  if (f >= 1652 && f < 1690) return -(f - 1652) * 0.18; // R9 Hank cranks without a thought (memory)
  if (f >= 1690 && f < 1710) return -38 * 0.18;
  return 0;
};
/** the stage box (#142): the lid swings open on "bell" (overshoot + settle), the bell rises into the light; the handle turns by
 *  itself on "handle"; the bell swings + rings on "rings" */
/** #159 "stiff": the lid rattles twice as if something inside pushes (534-547), then bursts open (548-553), overshoots past
 *  its rest, bounces back off the hinge stop and settles */
export const lidAt = (f: number) => {
  if (f < 534) return 0;
  if (f < 548) { const g = f - 534; return -0.09 * Math.max(0, Math.sin(g * 0.62)) * (g < 7 ? 0.7 : 1.1); }
  const g = f - 548; if (g < 5) return -2.05 * (1 - (1 - g / 5) ** 3);
  return -1.85 - 0.2 * Math.exp(-(g - 5) / 6) * Math.cos((g - 5) * 0.75);
};
/** the stage box hops on the lid's two rattles and its burst (m) */
export const boxHop = (f: number) => { const h = (a: number, n: number, A: number) => (f >= a && f < a + n ? A * Math.sin(((f - a) / n) * Math.PI) : 0); return h(536, 5, 0.012) + h(541, 5, 0.018) + h(548, 6, 0.03); };
/** #157: the stage is dark through the dissolve; the spotlight bangs on (516) and settles */
export const spotOn = (f: number) => (f < 516 ? 0.45 : f < 518 ? 1.35 : 1 + 0.35 * Math.exp(-(f - 518) / 3)); // #177 dim under the dissolve, then the bang
export const bellAt = (f: number) => ({ rise: 0.34 * ph(f, 553, 568) + 0.025 * Math.exp(-Math.max(0, f - 568) / 4) * Math.sin(Math.max(0, f - 568) * 0.9), swing: f >= B.RINGS - 1 ? 0.5 * Math.exp(-(f - B.RINGS) / 16) * Math.sin((f - B.RINGS + 1) * 0.95) : 0 });
export const stageCrank = (f: number) => -2.5 * Math.PI * ph(f, 614, 633);
export const MEMORY = [15, 16, 17];

/** #100 #138: the whisky glass in his hand on the stool, in his card's design units (600 x 1000, seated), its tilt in the picture
 *  (rad, + = rim toward his mouth), the whisky level (0..1) and its slosh (rad): up to the mouth (262-272), a long gulp with the
 *  head back (272-288), down (288-298) with the whisky sloshing and settling */
export const SIP_REST: [number, number] = [392, 640], SIP_MOUTH: [number, number] = [396, 472]; // #152 the hand at the jaw's side, the glass leaning in: its rim at his mouth, never over his face
export const sipAt = (f: number) => {
  const up = ph(f, 262, 272) * (1 - ph(f, 288, 298)), tilt = 0.62 * up + 0.42 * ph(f, 270, 278) * (1 - ph(f, 282, 290)); // leans in as it rises, tips up for the gulp
  const level = 0.85 - 0.62 * ph(f, 272, 288);
  const slosh = f >= 262 && f < 272 ? -0.18 * Math.sin((f - 262) * 0.6) : f >= 292 ? 0.3 * Math.exp(-(f - 292) / 9) * Math.sin((f - 292) * 1.15) : 0;
  const c: [number, number] = [SIP_REST[0] + (SIP_MOUTH[0] - SIP_REST[0]) * up, SIP_REST[1] + (SIP_MOUTH[1] - SIP_REST[1]) * up - 14 * Math.sin(Math.PI * Math.min(1, up))];
  return { c, tilt, level, slosh, up };
};
export const SIT_PULL = 0.4; // seated cards slide this far toward the lens: the stool seat sits behind him, never through him

/** shots */
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 40, light: "interior", place: "bathroom" },
  { id: 2, a: 40, b: 170, light: "interior", place: "hall" },
  { id: 20, a: 170, b: 256, light: "day", place: "street" }, // #149 the laugh holds to "so fat"; #150 its own light
  { id: 5, a: 256, b: 512, light: "interior", place: "hall" },
  { id: 21, a: 512, b: 659, light: "interior", place: "stage" }, // #108 no violet: warm, the dark comes from the velvet + the one beam
  { id: 7, a: 659, b: 764, light: "interior", place: "bathroom" },
  { id: 71, a: 764, b: 788, light: "interior", place: "bathroom" }, { id: 72, a: 788, b: 812, light: "interior", place: "bathroom" }, // #163
  { id: 73, a: 812, b: 836, light: "interior", place: "bathroom" }, { id: 74, a: 836, b: 862, light: "interior", place: "bathroom" },
  // 10-13 ride ONE camera path (#183 #184: the lens flies hall -> drunk -> back to the sheriff -> into the crack; the 7 f
  // dissolves between them sit on identical poses, so they read as one move)
  { id: 10, a: 862, b: 1026, light: "interior", place: "hall" },     // #196-#198: the door opens, follow Doc to the wall (Hank still goon-patted), Doc patted, the Gambler out (held ~1 s)
  { id: 11, a: 1026, b: 1120, light: "interior", place: "saloon" },  // #198 #199: the fast turn up to the drunk; he smashes the bottle on his own head on "That" and goons; back
  { id: 12, a: 1120, b: 1214, light: "interior", place: "hall" },    // #200 #201: the wide (stool, line, the clock racing); one smooth move to the crack
  { id: 13, a: 1214, b: 1258, light: "interior", place: "crack" },   // #202 #203: through the one crack: the robber far back gooning, a slow push
  { id: 14, a: 1258, b: 1318, light: "interior", place: "hall" },    // #204: low front-on wide: he wakes, fires into the ceiling, the robber dashes across, "Hands up"
  { id: 22, a: 1318, b: 1484, light: "interior", place: "hall" },    // #205 #206: the wide on all five, the black pairs pop up, then in onto the clean pair, down to his face
  { id: 23, a: 1484, b: 1546, light: "interior", place: "hall" },    // #207 #208: ref 15's aim: low 3/4 front, gun arm across the frame, a fast pan down the gun line to him
  { id: 15, a: 1546, b: 1627, light: "interior", place: "memory" },  // R8 (#166): he dips the rag in the boot polish (memory)
  { id: 16, a: 1627, b: 1710, light: "interior", place: "memory" },  // R9: Hank cranks without a thought, his palm black (memory)
  { id: 17, a: 1710, b: 1840, light: "interior", place: "memory" },  // R9: the robber's hand hovers, never touches; he goons
  { id: 18, a: 1840, b: OFF_CUT, light: "interior", place: "hall" }, // R10 (#194): the deputy cuffs his clean hands (real 3D cuffs)
  { id: 19, a: OFF_CUT, b: TOTAL, light: "interior", place: "office" }, // R10 (#194): the sheriff's office: into the cell, locked; the sheriff bone dry
];
// a low evening sun in the WORLD, per room so it lands where the lens looks
const SUN_AT: Record<string, V3> = { saloon: [0.35, 0.33, 0.88], hall: [1, 0.3, 0.15], bathroom: [0.35, 0.4, -1], crack: [0.35, 0.4, -1], memory: [0.35, 0.4, -1], office: [1, 0.42, 0.3] /* the office window (x 33) */, street: [0.6, 1.0, -0.5] /* #172 day: high 3/4 key from behind the lens */, stage: [0, 1, 0] };
for (const s of SHOTS) s.sunW = SUN_AT[s.place] ?? SUN_AT.hall;
for (const s of SHOTS) if (s.place === "bathroom") s.css = "contrast(1.07) brightness(0.97)"; // #180 "the room has unnatural glow"

type Kn = { f: number; pos: V3; look: V3; fov: number };
const K = (f: number, pos: V3, look: V3, fov = 50): Kn => ({ f, pos, look, fov });
const path = (...k: Kn[]): Key[] => [{ f: k[0].f, s: knotPath(k) }];
const add3 = (a: V3, d: V3): V3 => [a[0] + d[0], a[1] + d[1], a[2] + d[2]];
/** the match dissolve stage -> bathroom: both lenses sit at the same offsets from their box over the overlap */
const MATCH: [number, V3, V3][] = [[628, [-0.32, 0.62, -1.78], [-0.05, 0.2, 0]], [652, [-0.3, 0.56, -1.62], [-0.05, 0.2, 0]], [668, [-0.3, 0.56, -1.7], [-0.05, 0.2, 0]]]; // front-on: in the bathroom he stands clear to the left
const onBox = (box: V3) => MATCH.map(([f, d, l]) => K(f, add3(box, d), add3(box, l), 50));

/** 10-13, ONE move (the 7 f dissolves between them sit on identical poses):
 *  #196 it starts on the bathroom door as it opens and follows Doc out to the wall (front 3/4, trucking right with him), where
 *  the deputy is still goon-patting Hank; #197 Doc gets the pat facing us while Hank turns his back; #198 on "By the third one" a
 *  pan back to the door: the Gambler steps out and is held ~1 s, then the fast turn (the short way, through -x) out under the
 *  archway and up in front of the gallery to the drunk; #199 a push on him as he bonks himself and goons, then the turn back
 *  (through +x) down into the hall; #200 a wide (the stool, the line, the clock racing); #201 from "through the little crack" ONE
 *  smooth eased move to the crack (crackCam), #203 then a slow push through it */
const PATH0 = knotPath([
  K(850, [-0.2, 1.55, -15.45], [-1.25, 1.25, -19.75], 52), K(864, [-0.2, 1.55, -15.5], [-1.2, 1.25, -19.55], 52), K(884, [0.0, 1.55, -15.5], [-0.55, 1.25, -18.7], 52), // #196 from the archway (4 m out): the door, the stool small beside it
  K(906, [0.4, 1.55, -15.5], [0.35, 1.25, -18.9], 52), K(928, [0.7, 1.52, -15.55], [0.98, 1.3, -19.1], 58), K(976, [0.7, 1.52, -15.65], [0.98, 1.3, -19.2], 56), // #228 Doc whole in frame (was cut at the left edge)
  K(996, [0.3, 1.55, -15.6], [-0.95, 1.3, -19.0], 50), K(1020, [0.2, 1.55, -15.7], [-0.95, 1.3, -18.95], 48),
  K(1026, [0.3, 1.65, -15.55], [-2.9, 1.95, -15.3], 54), K(1033, [0.3, 2.1, -14.9], [-1.2, 3.2, -11.6], 56), K(1041, [0.3, 3.7, -13.1], [2.3, 5.0, -9.4], 54),
  // #215: a steady waist-up on him ~3 m out (bottle overhead in frame) with a slow creep, so the smash reads; #216: no whip back,
  // the hall comes in on a dissolve (shot 12)
  K(1050, [0.3, 4.9, -11.8], [2.5, 5.3, -9.25], 50), K(1068, [0.0, 5.25, -11.55], [2.45, 5.45, -9.2], 50), K(1084, [0.15, 5.25, -11.45], [2.45, 5.45, -9.2], 50),
  K(1100, [0.3, 5.25, -11.35], [2.45, 5.45, -9.2], 50), K(1126, [0.42, 5.25, -11.25], [2.45, 5.45, -9.2], 49)]);
const ss5 = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * t * (t * (6 * t - 15) + 10); };
const CRACK_LENS: V3 = [-1.135, 1.47, -19.665], CRACK_LOOK: V3 = [-1.4, 1.3, -22.9]; // 13.5 cm off the door, the robber far back
/** #217 (mine): the wait, moving: low 3/4 on him as he yawns, round to his front as he nods off, a crane up that brings the racing
 *  clock in over him on "takes so long"; #201 from "through" one eased move down to the crack, #203 a slow push through it */
const HALL_WAIT = knotPath([K(1112, [1.1, 0.6, -16.45], [-0.2, 1.2, -19.15], 50), K(1142, [0.95, 0.75, -16.3], [-0.22, 1.22, -19.15], 50),
  K(1168, [0.85, 1.95, -16.05], [0.3, 1.85, -19.4], 60), K(1182, [0.8, 1.97, -16.1], [0.28, 1.85, -19.4], 60)]); // verifier r3: him whole under the clock // verifier r1: a real low 3/4 on the yawn; the crane brings the clock in big
const crackCam = (f: number) => {
  if (f < 1182) return HALL_WAIT(f);
  const a = HALL_WAIT(1182), u = ss5(lin(f, 1182, 1218)), v = ss5(lin(f, 1184, 1212)); // verifier r3: less plain door before the crack
  return { pos: bez3(a.pos, [-1.6, 2.0, -16.3], CRACK_LENS, u) /* verifier r2: in front of him (was over his hat) */, look: lerp3v(a.look, CRACK_LOOK, v), fov: 60 - 12 * ss5(lin(f, 1214, 1258)) };
};
const ONE_PATH: Key[] = [{ f: 850, s: PATH0 }], CRACK_PATH: Key[] = [{ f: 1112, s: crackCam }];
export const CAMS: Record<number, Key[]> = {
  // 1: from the back corner, him knee-up beside the box, its hasp + padlock to the lens; opens wide and zooms in to the lock
  // #147: front-on to the box along the right wall, him beside it (right), the hasp + padlock between them, pushing in to the click
  1: path(K(-8, [-1.05, 1.36, -24.55], [-1.26, 1.08, -21.3], 52), K(22, [-1.1, 1.3, -24.05], [-1.27, 1.12, -21.3], 50),
    K(30, [-1.12, 1.32, -24.0], [-1.3, 1.14, -21.2], 50), K(46, [-1.15, 1.5, -24.1], [-1.38, 1.2, -20.2], 52)),
  // 2: from the saloon through the archway, the whole doorway wall: he squeezes out through the closing gap, yanks it shut, the
  // picture falls, the lens pulls back, then in onto him at his eye line for the oath; on "the whole bar is cracking up" (133) it
  // TURNS AROUND (#136) over the hall's right side and out through the archway onto the laughing saloon
  2: path(K(36, [-0.45, 1.74, -14.7], [-1.25, 1.18, -19.5], 50), K(64, [-0.45, 1.74, -14.6], [-1.25, 1.18, -19.5], 50),
    K(90, [-0.35, 1.86, -13.95], [-1.3, 1.2, -19.55], 54),
    K(112, [-0.55, 1.6, -16.35], [-1.1, 1.3, -19.3], 50), K(129, [-0.58, 1.58, -16.55], [-1.1, 1.3, -19.3], 50), K(133, [-0.6, 1.62, -16.5], [-1.0, 1.32, -19.2], 50),
    K(145, [0.0, 2.15, -17.6], [-0.2, 1.0, -10.2], 54), // #148 the whip: 12 f (was 25)
    K(176, [0.03, 2.08, -17.3], [-0.2, 1.0, -10.2], 54)), // #149 the laughing room held through "cracking up" (a slow creep) // eye-ish height: heads ~40 % down (CORE §4)
  // 20 (#137, the cutaway): the street at sundown, mid-chase: the lens backs away up the street ahead of the two (front 3/4); the
  // sheriff flags and sits down in the dust (205-212); the lens overshoots with the robber, brakes, and comes back to him (comic)
  // #150: one smooth truck backward up the street ahead of them, front 3/4 from the saloon side, both whole in frame; the
  // robber runs out past the lens' side, the lens eases to a stop on the sheriff, who sits down in the dust; the spectators
  // on the boardwalk across the street laugh behind him
  // #172 "boring" + day: a ground lens (0.4 m) backing up the street as both run at it; the robber shoots past its left, the lens
  // cranes up and swings onto the sheriff flagging; drops in front 3/4 for the plop; a slow arc round him in the dust
  20: path(K(164, [4.3, 0.42, 14.05], [0.2, 1.05, 15.4], 52), K(188, [5.6, 0.5, 13.95], [1.6, 1.15, 15.4], 52), K(204, [6.6, 2.3, 13.0], [1.4, 1.0, 15.4], 54),
    K(220, [3.6, 1.15, 12.6], [-0.15, 0.85, 15.55], 52), K(240, [2.4, 1.05, 12.5], [-0.3, 0.8, 15.6], 50), K(262, [1.6, 1.0, 12.55], [-0.35, 0.8, 15.6], 50)),
  // 5: his stool. The sip on a low lens arcing round him (#138 wider, moving), front for "Relax", round his right side to over his
  // shoulder and INTO his POV (#139, no dissolve): the finger picks out the five; he slides the sack, the lens drops to the floor and
  // rides it through the archway to their boots, then cranes up over all five as they swear (#140, one take)
  5: path(K(250, [0.95, 1.25, -15.7], [-0.25, 1.1, -19.1], 50), K(276, [0.7, 1.3, -15.5], [-0.25, 1.15, -19.1], 50), K(300, [0.2, 1.36, -15.45], [-0.25, 1.18, -19.1], 50),
    K(326, [-0.6, 1.42, -15.95], [-0.28, 1.22, -19.1], 50), K(342, [-1.75, 1.48, -18.05], [-0.27, 1.28, -19.1], 50), K(352, [-1.7, 1.5, -19.75], [-0.2, 1.3, -17.0], 50), K(362, [-1.1, 1.5, -19.35], [-0.2, 1.35, -12.5], 50),
    ...POINT_ORDER.map((i, k) => K(POINT_AT[k] - 2, [-0.3 + 0.01 * k, 1.45, -19.0], [START[i][0], SEATED.includes(i) ? 1.05 : 1.3, START[i][2]], 46)), K(430, [-0.26, 1.44, -19.02], [START[4][0] - 0.1, 1.25, START[4][2]], 46),
    K(438, [-0.15, 0.78, -18.55], [0.1, 0.15, -16.0], 50), K(450, [0.0, 0.4, -17.2], [0.3, 0.12, -12.5], 52), K(462, [0.2, 0.45, -16.0], [0.3, 0.25, -12.2], 52),
    // #181: the rise stays in FRONT of the gallery over the archway (its floor z -16..-14.4 at y 3.95-4.2; the lens used to rise
    // up through it and its edge swept down the frame as a line): forward to z -13.9 under 3.7 m, only then up past 4 m
    K(480, [0.3, 2.6, -14.45], [0.35, 0.55, -11.2], 58), K(500, [0.3, 3.95, -13.85], [0.35, 0.2, -10.9], 62), K(524, [0.3, 4.4, -13.75], [0.35, 0.1, -10.9], 64)), // #140 a steep aerial: all five in
  // 21 (#142): the spotlight stage: a slow crane down + orbit round the box from high front-right to its handle side, landing on
  // the match framing
  21: path(K(505, add3(STG_BOX, [1.15, 1.75, -3.2]), add3(STG_BOX, [0, 0.12, 0]), 50), K(552, add3(STG_BOX, [0.45, 1.05, -2.3]), add3(STG_BOX, [0, 0.22, 0]), 50),
    K(588, add3(STG_BOX, [-1.05, 0.85, -1.85]), add3(STG_BOX, [-0.1, 0.2, 0]), 50), K(612, add3(STG_BOX, [-1.85, 0.62, -0.95]), add3(STG_BOX, [-0.18, 0.16, 0]), 50),
    K(632, add3(STG_BOX, [-1.8, 0.6, -0.88]), add3(STG_BOX, [-0.2, 0.16, 0]), 50), ...onBox(STG_BOX).slice(1)), // #178 the handle side for the turn
  // 7 (#143 #144 #145): the match (box in place), pull back + round to a wide of the bigger bathroom as he wipes; push with him to
  // the door, which fills the frame as it shuts and bolts (the time skip hides here); back off as the first visitor opens it and
  // a slow low orbit round the box through the visits
  // #160: the match, then round to front-on (him beside the box, the whole box in view) for the wipe; #162: down low behind the
  // box (foreground) looking at the door: he leaves, tips his hat to it, the door shuts, the bolt shoots; a slow push on the box
  7: path(...onBox(P.BOX).slice(0, 1), K(650, add3(P.BOX, MATCH[1][1]), add3(P.BOX, MATCH[1][2]), 50), K(670, [-1.28, 1.45, -24.25], [-1.32, 1.06, -21.25], 50), K(712, [-1.24, 1.4, -24.0], [-1.3, 1.06, -21.25], 50),
    K(730, [-0.92, 1.62, -23.6], [-1.3, 1.15, -19.9], 50), K(752, [-0.94, 1.58, -23.45], [-1.28, 1.12, -19.9], 50), K(770, [-0.95, 1.45, -23.1], [-1.05, 1.0, -21.1], 50)),
  10: ONE_PATH, 11: ONE_PATH, 12: CRACK_PATH, 13: CRACK_PATH,
  // #204 (new angle, mine): low front-on wide (knee height, 2.9 m), the stool centred, the door at the left edge: he jolts awake,
  // fires into the ceiling (plaster rains), the robber bursts out of the door and dashes across in front of him; on "Hands up all
  // of you" an eased push up to waist-up
  14: path(K(1250, [-0.52, 0.72, -16.3], [-0.3, 1.42, -19.15], 52), K(1288, [-0.5, 0.74, -16.4], [-0.3, 1.45, -19.15], 52), K(1306, [-0.42, 0.95, -16.95], [-0.28, 1.5, -19.15], 50),
    K(1324, [-0.4, 1.0, -17.05], [-0.28, 1.5, -19.15], 50)),
  // #205 #206: a slightly high wide from the hall's left end on all five as the black pairs pop up (each with a burst + soot); on
  // "and one comes up totally clean" the lens moves in onto the clean pair, then down to his sweating face as the four back off
  22: path(K(1312, [-1.2, 2.0, -16.3], [2.5, 1.55, -19.4], 62), K(1376, [-1.05, 1.98, -16.35], [2.45, 1.6, -19.4], 61), K(1398, [1.85, 2.05, -16.95], [2.4, 2.0, -19.42], 50), // #231 zoomed out a little
    K(1424, [1.95, 2.0, -17.05], [2.4, 1.98, -19.42], 50), K(1450, [2.05, 1.7, -16.95], [2.4, 1.58, -19.42], 50), K(1490, [2.1, 1.68, -17.05], [2.4, 1.56, -19.42], 49)),
  // #207 #208 (ref 15's aim): low 3/4 front on the sheriff, knee-up, his gun arm straight across the frame toward the robber; on
  // "right at him" a fast pan down the gun line onto the robber, hands up and shaking
  // the sheriff in the left third, his gun arm across; on "right at him" a whip-fast pan down the gun line
  // #218 #219 (mine): a ground lens (0.6 m) front 3/4 as he heaves himself up off the stool and steps out at us with the gun up; he
  // plants knee-up, levels it (his arm straight across the frame); on "right at him" the lens swings down the gun line onto the robber
  // #232: the lens kept 0.4 m off the hall/saloon wall (z -16): at z -16.05 its edge swept across the frame as a black line
  23: path(K(1478, [1.9, 0.62, -16.4], [-0.1, 1.15, -19.1], 56), K(1500, [2.15, 0.62, -16.45], [0.25, 1.22, -18.95], 56), K(1518, [2.6, 0.62, -16.5], [0.8, 1.28, -18.7], 54),
    K(1530, [2.65, 0.63, -16.52], [0.85, 1.3, -18.7], 54), K(1539, [2.75, 0.95, -16.7], [2.4, 1.5, -19.42], 46), K(1556, [2.78, 1.0, -16.8], [2.4, 1.52, -19.42], 46)),
  // R8 (15, #166 now built here): memory: front 3/4 on him at the washstand as he dips the clean rag into the boot polish and it
  // comes up black; then in close on the tin, its JET BLACK BOOT POLISH lid to the lens
  // #220 (mine): 3/4 on him at the washstand, rag in his fist; the lens drops and swings round to a low macro on the open tin as the
  // rag plunges in on "soaked", rises with it as it comes up black, and pulls back onto his grin + the tin on "black shoe polish"
  // #233 (mine): the lens rides the rag: a wide on him whole at the washstand, a crane up and over to high front-right of the tin
  // (looking down into it), it sinks WITH the rag as it plunges, rises with it as it comes up black, and pulls back onto his grin
  15: path(K(1540, [-0.85, 1.65, -23.7], [-1.3, 1.22, -21.4], 50), K(1560, [-0.68, 1.75, -22.95], [-1.05, 1.05, -21.42], 42), K(1578, [-0.72, 1.55, -22.35], [-0.95, 0.92, -21.45], 40),
    K(1586, [-0.73, 1.52, -22.33], [-0.95, 0.92, -21.45], 40), K(1598, [-0.72, 1.6, -22.98], [-1.1, 1.15, -21.4], 42), K(1614, [-0.85, 1.6, -23.5], [-1.35, 1.4, -21.4], 48), K(1634, [-0.88, 1.6, -23.65], [-1.35, 1.4, -21.4], 48)),
  // R9 (16 + 17, one framing, a time dissolve between): memory from the hall through the wide-open doorway (faces to us): Hank
  // grabs the handle without a thought and his palm comes away black; then the robber edges up, his hand hovers, never touches,
  // he recoils to the back of the room and jerks his fist in the air (the crack picture, now seen from the door)
  16: path(K(1621, [-1.0, 1.5, -19.3], [-1.5, 1.2, -21.4], 52), K(1648, [-1.02, 1.47, -19.45], [-1.5, 1.2, -21.4], 50), K(1688, [-1.05, 1.45, -19.55], [-1.5, 1.22, -21.4], 50),
    K(1700, [-1.06, 1.48, -19.5], [-1.5, 1.3, -21.4], 50), K(1716, [-1.04, 1.5, -19.42], [-1.5, 1.3, -21.4], 52)),
  // #210 (new angle, mine): low from the back of the room (knee height), the box + its handle at the right, the doorway behind him:
  // he edges up, his hand hovers trembling over the handle, never touches; a slow push in on the hover; he backs off to the
  // room's open left side (GOON_M) and the lens swings with him to frame him whole as he goons
  // #223 (mine): a high corner aerial as he edges up to the box, a crane down to a low macro beside the handle (his trembling hand
  // over it, never on it), then out and round to frame him whole at the open side as he jerks his fist
  17: path(K(1704, [-1.0, 2.7, -25.0], [-1.9, 0.9, -22.2], 52), K(1744, [-1.1, 1.55, -24.35], [-1.55, 1.1, -21.4], 50), K(1782, [-1.15, 1.35, -24.15], [-1.5, 1.05, -21.4], 48),
    K(1800, [-1.55, 1.3, -25.0], [-2.3, 1.15, -22.35], 52), K(1846, [-2.6, 1.2, -25.1], [-2.35, 1.1, -22.35], 50)), // verifier r2: a slow arc round him while he goons
  // #211 (18): a medium-wide 3/4 on the robber + the deputy at his left (no extreme close-up): his hands come down slowly, the cuffs
  // snap on "clean one", a slow push
  // #224 (mine): a wider 3/4 that backs off as the deputy walks him out of the line toward us; the dissolve to the office rides the walk
  18: path(K(1834, [3.9, 1.55, -16.2], [2.2, 1.3, -19.3], 52), K(1872, [3.65, 1.48, -16.45], [2.3, 1.25, -19.3], 52), K(1898, [3.2, 1.42, -16.35], [2.45, 1.2, -18.75], 52)),
  // #225 (mine): from the office's back corner, front 3/4 on the two walking in; it follows them to the cell door (the slam, the key);
  // on "without breaking a single sweat" one eased pan over to the sheriff at his desk, dry
  19: path(K(1880, [28.3, 1.75, -37.4], [28.4, 1.15, -41.2], 52), K(1912, [29.2, 1.7, -37.5], [28.5, 1.15, -41.5], 52), K(1934, [29.3, 1.7, -37.55], [28.6, 1.2, -41.6], 52),
    K(1958, [29.4, 1.6, -37.5], [31.0, 1.45, -40.35], 50), K(1992, [29.35, 1.6, -37.4], [31.0, 1.45, -40.35], 50)),
};
// #163 one orbit for the four crank shots: from the box's crank side, craning and swinging round toward its back corner
const CRANK_ORBIT = path(K(758, [-4.25, 1.72, -22.05], [-1.42, 1.2, -21.45], 50), K(800, [-4.3, 1.35, -21.3], [-1.42, 1.18, -21.45], 50), K(840, [-4.05, 1.5, -20.6], [-1.4, 1.2, -21.45], 50), K(868, [-3.85, 1.7, -20.25], [-1.4, 1.22, -21.45], 50));
for (const id of [71, 72, 73, 74]) CAMS[id] = CRANK_ORBIT;
// #186-#190: hard whip cuts (no 7 f dissolve) into the gun shots + out of the rag insert + into the office
export const WHIP_CUTS: Record<number, [number, number]> = { 14: [13, 1258], 22: [14, 1318], 23: [22, 1484], 16: [15, 1627] }; // #224: the walk-out dissolves into the office
export const WHIPS: [number, number][] = [[139, 0.8], [1023, 0.8], [1258, 0.6], [1318, 0.6], [1484, 0.6], [1532, 0.7], [1627, 0.8], [OFF_CUT, 0.8]]; // #148 the turn-around; #198 the fast turn to the drunk + back; the whip cuts
export const KICKS: [number, number][] = [[22 / FPS, 0.5], [SLAM / FPS, 1.4], [91 / FPS, 0.5], [239 / FPS, 1.3], [B.RINGS / FPS, 0.6], [SHUT / FPS, 0.7], [BONK / FPS, 0.9], [SHOT_F / FPS, 2.2], [978 / FPS, 0.4], [CUFF_R / FPS, 0.5], [CELL_SHUT / FPS, 1.0]]; // lock, slam, picture, the plop, the ring, the door, the bonk, gunshot, Doc's slap, the cuffs, the cell door
export const YAW: Record<number, number> = {};
export const FLY_WIN: Record<number, [number, number, number]> = { 10: [1020, 1026, 1.2], 11: [1026, 1041, 1.2] }; // #198 the fast turn out to the drunk
export const DOF: Dof[] = [
  { id: 1, f: 0, cInf: 0.8 }, { id: 2, f: 40, cInf: 0.3 }, { id: 2, f: 96, dur: 14, cInf: 0.9 }, { id: 2, f: 132, dur: 12, cInf: 0.15 },
  { id: 20, f: 170, cInf: 0.2 }, { id: 20, f: 226, dur: 12, cInf: 0.5 },
  { id: 5, f: 256, cInf: 1.0 }, { id: 5, f: 362, dur: 8, cInf: 0.25 }, { id: 5, f: 434, dur: 8, cInf: 0.7 }, { id: 5, f: 466, dur: 12, cInf: 0 },
  { id: 21, f: 512, cInf: 1.4 }, { id: 7, f: 659, cInf: 1.2 }, { id: 7, f: 676, dur: 14, cInf: 0.5 }, { id: 7, f: 742, dur: 10, cInf: 0.9 }, { id: 71, f: 764, cInf: 0.5 }, { id: 72, f: 788, cInf: 0.5 }, { id: 73, f: 812, cInf: 0.5 }, { id: 74, f: 836, cInf: 0.5 },
  { id: 10, f: 862, cInf: 0.6 }, { id: 10, f: 990, dur: 10, cInf: 0.4 }, { id: 11, f: 1026, cInf: 0.2 }, { id: 11, f: 1050, dur: 12, cInf: 0.6 }, { id: 11, f: 1112, dur: 10, cInf: 0.2 }, { id: 12, f: 1120, cInf: 0.3 }, { id: 12, f: 1182, dur: 30, cInf: 0.6 },
  { id: 13, f: 1214, cInf: 0.6 }, { id: 14, f: 1258, cInf: 0.3 }, { id: 14, f: 1290, dur: 14, cInf: 0.6 }, { id: 22, f: 1318, cInf: 0 }, { id: 22, f: 1380, dur: 14, cInf: 0.8 }, { id: 23, f: 1484, cInf: 0.5 }, { id: 23, f: 1516, dur: 14, cInf: 0.7 },
  { id: 15, f: 1546, cInf: 0.9 }, { id: 15, f: 1596, dur: 10, cInf: 1.6 }, { id: 16, f: 1627, cInf: 0.6 }, { id: 17, f: 1710, cInf: 0.5 },
  { id: 18, f: 1840, cInf: 0.4 }, { id: 18, f: 1864, dur: 16, cInf: 0.6 }, { id: 19, f: OFF_CUT, cInf: 0.2 }, { id: 19, f: 1940, dur: 16, cInf: 0.6 },
];
export const FOREGROUND: Fg[] = [];

export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF });
export const { shotOf, camAt } = TL;

/** the street chase (20, #137): the robber sprints up the street (5 m/s) with the bank's sack; the sheriff, already behind,
 *  runs after him, flags, and sits down hard in the dust (PLOP) */
export const PLOP = 230; // #227: he walks back to the crate first (214-230), lands 239
export const chaseRobber = (f: number): V3 => [0.9 + Math.min(16, 5.0 * Math.max(0, f - 165) / 30), 0, 15.5]; // starts past the crate (#173)
export const chaseSheriff = (f: number): V3 => { const u = lin(f, 165, 214); return [-3.6 + 3.45 * (1 - (1 - u) ** 1.8), 0, 15.2]; }; // the run eases to a stop at 214 (cast.ts SIT0), then he sits down over 222-231
