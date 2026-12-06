// "The Army of Cats" (Pelusium, 525 BC): the user's 34-shot storyboard on their VO (public/egyptcat/voice.wav, 60.1 s).
// Grammar from all 17 references (out/catarmy/PLAN.md): a new picture ~5 f before its words, 8 f dissolves at place /
// time changes, hard cuts inside one place, lines of one thought share ONE camera take (TAKES), every hold creeps in.
// World (metres, y up, ground y = 0): the Egyptian fortress wall faces +z at WALL_Z, archers on its walkway; the Persian
// army stands on the plain at +z facing -z; the temple court of Bastet sits at x = +300, the town street at x = -300.
import { FPS, V3, clamp01, smooth, easeOut, lerp } from "../../engine/math";
import { timeline, dolly, pushK, hold, move, line, fly, ez, L3, blendS, add, Cam, Shot, Key, Pl, ShotDef, Light, Dof } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
export { FPS, clamp01, smooth, easeOut, lerp };
export type { V3, Cam, ShotDef, Light, Dof, Fg };
// r11 (user: "the last scene is too slow, it's getting extended"): ~19 f after the last word ("in." @1790-1797)
export const TOTAL = 1816;
/** r10: the pharaoh's throne in the kiosk (seat front centre) and the archery targets' centres (faces toward -z, the wall) */
export const THRONE: V3 = [-50, 10.95, -65.6];
export const TARGETS: V3[] = [[-19, 1.45, -42], [-21.6, 1.45, -42.6], [-16.4, 1.45, -41.6], [-24.2, 1.45, -43.2], [-13.8, 1.45, -41.2]];

// ---------------- the battlefield ----------------
export const WALL_Z = -60, WALL_H = 10, WALK_Z = -61.3; // outer wall face, walkway height, where the archers stand
export const WX = -50; // the pharaoh's kiosk on the wall walkway, between two bastions
export const W2 = -23; // the clear wall stretch left of the gate towers: the archer scenes (6, 7, 11, 33)
export const GATE_W = 4.5; // half width of the gate opening
export const EG_ROWS = [-36, -38.4]; // the Egyptian line after it marched out
export const TEMPLE: V3 = [300, 0, 0], STREET: V3 = [-300, 0, 0];
export const KING_CAMP: V3 = [0, 0, 34];
/** the king out in front of his army for the hook (shots 1-3), facing the fortress with his back to them */
export const KING_HOOK: V3 = [0, 0, 2.6];
/** z of the Persian front row: on the plain, the walk "right up to the front line" (shot 14), then dug in */
export const pFront = (f: number) => (f < 758 ? 6 : f < 835 ? lerp(-11.5, -16, (f - 758) / 77) : -16);
/** the cat that gets loose: hands -> sand (f478-490), then wanders out toward the fortress (f496-552) and sits there */
export const LOOSE_AT = 478, CAT_SIT: V3 = [1.1, 0, 2.1];
export const catWalk = (f: number): V3 => [lerp(0.7, 1.1, (f - 496) / 56), 0, lerp(4.6, 2.1, (f - 496) / 56)]; // ~1.3 m/s trot
/** bows fall: first archer, second, then the whole line (rippling from the near end) */
export const DROP1 = 921, DROP2 = 949, DROP_ALL = 993;
/** the pharaoh's run down the line (shot 20) and his shove back to the chariot (shot 23) */
export const runX = (f: number) => lerp(-6, 8.7, (f - 1010) / 92);
export const shoveX = (f: number) => lerp(0.0, -5.2, (f - 1220) / 64);
export const CHARIOT: V3 = [-5.6, 0, -34.6];
/** the gate doors: shut, opening f700-728, open from then on (open again for the walk-in) */
export const doorOpen = (f: number) => smooth((f - 710) / 24); // r13: the doors swing OUT from the dissolve, open by 734
/** r13 the column in the gate: front rank 0.5 m behind the door line, marches from 720 at 4.0 m/s (4 f ease-in) so it
 *  steps out of the passage mouth (-57.6) on "gates" (@757) and nears the lens by 768; metres marched at frame f */
export const GATE_FRONT = -62.0;
export const gateMarch = (f: number) => { const x = Math.max(0, f - 720); return (4.0 / FPS) * (x < 4 ? (x * x) / 8 : x - 2); };
/** the street accident: the man's foot comes down by the cat's tail */
export const TRIP = 1506;

// ---------------- shots ----------------
export type Place = "plain" | "temple" | "street";
const SH = (id: number, a: number, b: number, light: Light, place: Place = "plain", sun?: [number, number]): ShotDef =>
  ({ id, a, b, light, place, ...(sun ? { sunAz: sun[0], sunEl: sun[1] } : {}) });
// One shot = one continuous take per thought (user 2026-11-04: "too many hard cuts, no continuous animation").
// Beats inside a take are staged by cast.ts BEATS; takes change only through 8 f dissolves (ref2: 61 % of changes).
// r9 (user: "pacing slow", "zoomed in", "not a 3D scene video"; skill ref2: a new picture every ~58 f): 35 setups, each
// one motivated camera move (skill motion.md: ~23-40 f symmetric eases + slow push-ins), joined by 7 f dissolves.
export const SHOTS: ShotDef[] = [
  // r10 (user notes on r9): the hook stays; one continuous reveal of the army and the fortress; a whip into a slow-motion
  // arrow; the pharaoh on his throne; the loose cat as one take; the gate with the army already behind it; the king's
  // walk at the lens; two archers arguing; the street killing; the invasion of the city
  // r11 (user: "too many transitions instead of single continuous camera movements in every scene"): every scene is
  // ONE take now. 6 = the loose cat -> the archers laughing -> the pharaoh (one flight, ref 13 railroad move); 11 = sunrise
  // on the line -> the bows -> the pharaoh's run -> the argument -> the kitten (one move); 22 temple, 24 street, 26 the
  // explanation -> over the wall into the city. Shot ids stay as labels (gaps are fine): look shots up with shotOf().
  SH(1, 0, 144, "day", "plain", [160, 34]),
  // r12 (user: the arrow hits at the end of "...in the world," then the camera moves to the pharaoh; the pharaoh holds
  // longer before the gate opens; the ending from "20,000" reworked): 4 -> 5 and 26 -> 27 are whip pans now
  SH(2, 144, 263, "day"), SH(3, 263, 320, "day"), SH(4, 320, 391, "day", "plain", [160, 56]) /* high sun on the targets' faces */, SH(5, 391, 443, "day"),
  SH(6, 443, 712, "day"), SH(9, 712, 768, "day"), SH(10, 768, 860, "day"),
  SH(11, 860, 1217, "golden", "plain", [140, 24]),
  SH(19, 1217, 1292, "golden", "plain", [120, 30]), SH(20, 1292, 1347, "golden", "plain", [150, 20]), SH(21, 1347, 1404, "golden", "plain", [130, 30]),
  SH(22, 1404, 1487, "day", "temple"), SH(24, 1487, 1599, "day", "street", [180, 58]),
  SH(26, 1599, 1722, "golden", "plain", [140, 24]), SH(27, 1722, TOTAL, "golden", "plain", [140, 24]),
];
/** 8 f linear dissolves into every take (ref2 median 8 f) */
/** r11: whip pans (cut at the blur peak) where the next take is on the same plain: next shot id -> [previous id, frame] */
export const WHIP_CUTS: Record<number, [number, number]> = { 3: [2, 263], 4: [3, 320], 5: [4, 391], 19: [11, 1217], 27: [26, 1722] };
/** r10 whip (ref2 whips: 4 f to the core, ~9 f of heavy blur): horizontal blur radius in px at 1080 wide */
export const WHIP_AT = 320;
export const WHIPS: [number, number][] = [[WHIP_AT, 70], [1177, 55], [263, 60], [1217, 60], [391, 60], [1722, 60]]; // r11: + the argument -> kitten pan, the whip cuts
export const FLASH_AT = -1000; // the reference has no full-screen white flash

// ---------------- r11 arrow (shot 4; user: "needs to be similar to the gun shooting scene from the reference") --------
// ref 15 grammar: the shooter whole in frame at full draw, he looses on a beat, the lens takes off after the projectile
// (4-5 f ramp) and rides beside it with a warm streak, a 3-4 f whip lifts it above and behind so the projectile points
// UP the frame at the target, it brakes ~1 m short and the arrow thunks in on "archers" @355; then it eases back
export const THRONE_P = THRONE;
const WX_K = -50;
/** the archer who shoots: on the walkway left of the gate towers, facing the targets on the plain */
export const SHOOTER: V3 = [-23.3, WALL_H, WALK_Z];
// r12 (user: "the shooting of the arrow is still super fast ... at the end of that clause the arrow hits"): he looses on
// "has" (@337) and the arrow flies 41 f in slow motion to thunk in at the end of "world" (375-385); one arrow only
export const LOOSE = 337, HIT = 378;
type Flight = { L: V3; T: V3; f0: number; f1: number; u0: number; arc: number };
export const FLIGHTS: Flight[] = [{ L: [-23.3, 11.5, -60.8], T: [TARGETS[0][0], TARGETS[0][1], TARGETS[0][2] - 0.08], f0: LOOSE, f1: HIT, u0: 0, arc: 2.2 }];
const fpos = (F: Flight, u: number): V3 => [F.L[0] + (F.T[0] - F.L[0]) * u, F.L[1] + (F.T[1] - F.L[1]) * u + F.arc * Math.sin(Math.PI * u), F.L[2] + (F.T[2] - F.L[2]) * u];
/** where an arrow is: pos, unit direction, flying / stuck, the stuck shaft's wobble (rad, decaying 18 f) */
export const arrowAt = (k: number, f: number) => {
  const F = FLIGHTS[k], u = F.u0 + (1 - F.u0) * clamp01((f - F.f0) / (F.f1 - F.f0));
  const a = fpos(F, Math.min(u, 0.998)), b = fpos(F, Math.min(1, Math.min(u, 0.998) + 0.002)), d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(...d) || 1;
  const g = f - F.f1, wob = g < 0 ? 0 : 0.12 * Math.exp(-g / 6) * Math.cos(g * 1.3);
  return { pos: (u >= 1 ? F.T : a) as V3, dir: [d[0] / n, d[1] / n, d[2] / n] as V3, flying: f >= F.f0 && u < 1, stuck: u >= 1, wob, show: f >= F.f0 };
};
const arrowCam = (f: number): Shot => {
  const F = FLIGHTS[0], d0 = arrowAt(0, F.f0 + 2).dir, hl = Math.hypot(d0[0], d0[2]) || 1;
  const hd: V3 = [d0[0] / hl, 0, d0[2] / hl], sv: V3 = [d0[2] / hl, 0, -d0[0] / hl]; // flight heading, its side (+x)
  // 1. the archer at full draw, whole body, side-on from the walkway; the flight side of the frame (screen left) open
  const sc: V3 = [SHOOTER[0], SHOOTER[1] + 1.0, SHOOTER[2]], R0 = 4.6 - 0.012 * Math.max(0, f - 316);
  const S: Shot = { pos: [sc[0] + sv[0] * R0, sc[1] + 0.3, sc[2] + sv[2] * R0], look: [sc[0] + hd[0] * 0.25, sc[1] - 0.1, sc[2] + hd[2] * 0.25], fov: 46, roll: -0.02 };
  if (f < F.f0) return S;
  // 2. riding beside it, a little behind, the arrow centre-right with room ahead (an 8 f take-off, rides 29 f)
  const ride = (g: number): Shot => {
    const A = arrowAt(0, g), d = A.dir, P = A.pos, r = lerp(3.4, 2.6, (g - F.f0) / 24);
    return { pos: [P[0] + sv[0] * r - d[0] * 0.9, P[1] + 0.35 + 0.8 * (1 - clamp01((g - F.f0) / 14)) - d[1] * 0.9, P[2] + sv[2] * r - d[2] * 0.9], look: [P[0] - d[0] * 0.55, P[1] - d[1] * 0.55, P[2] - d[2] * 0.55], fov: 48, roll: 0.03 };
  };
  // 3. above and behind (6 f swing): the arrow points up the frame at the target; the lens brakes ~2 m short 4 f before HIT
  const T = F.T, UP = HIT - 12;
  const behind = (g: number): Shot => {
    const A = arrowAt(0, Math.min(g, HIT - 4)), d = A.dir, P = A.pos;
    return { pos: [P[0] - d[0] * 2.7 + sv[0] * 0.25, P[1] - d[1] * 2.7 + 0.42, P[2] - d[2] * 2.7 + sv[2] * 0.25], look: [T[0], T[1] + 0.25, T[2]], fov: 58, roll: 0 };
  };
  if (f < UP) return blendS(S, ride(f), ez((f - F.f0) / 8));
  if (f <= HIT) return blendS(ride(f), behind(f), smooth((f - UP) / 6));
  // 4. it eases back off the target (toward the wall, up and to the side) until the whip to the pharaoh @391
  const B = behind(HIT), e = ez((f - HIT) / 20), M: V3 = [(TARGETS[0][0] + TARGETS[1][0]) / 2, 1.5, (TARGETS[0][2] + TARGETS[1][2]) / 2];
  return { pos: [B.pos[0] - hd[0] * 2.4 * e + sv[0] * 1.5 * e, B.pos[1] + 0.7 * e, B.pos[2] - hd[2] * 2.4 * e + sv[2] * 1.5 * e], look: L3(B.look, M, e), fov: lerp(60, 50, e), roll: 0 };
};
/** the loose cat: in the soldier's hands, the leap (478-490), sitting by the puff, then the trot out */
export const catAt = (f: number): V3 => { if (f < 496) return [0.7, 0.28, 4.6]; const c = catWalk(f); return [c[0], 0.28, c[2]]; };

const W = WX, A = W2;
/** the soldier in front of the lens whose cat pops in on "cat" (@43) */
export const HOOK_SOLDIER: V3 = [-0.5, 0, 39.1]; // 1 m from the king (user: room so the hands never clip a body)
/** r7 (user 2026-11-04): the handover happens inside the king's pavilion (egypt.ts dressSets, throne at z ~41.7); the
 *  soldiers who laugh stand outside its open right side (screen right while the lens looks +z) */
export const HOOK_Z = 39.1, HOOK_CROWD: V3 = [-5.0, 0, 40.2];
/** r13 shot 2: the aerial over the 20,000 and the fortress landing (front-on, centred, whole pylon + obelisks) */
// r13b (verifier: the fortress was off-screen during the aerial, then filled the frame 6 f later): the aerial sits behind
// the army, the ranks filling the lower two thirds and the fortress small on the top-third horizon from the start
// r14 (user: "slow down the aerial view, I can't see the soldiers on 20,000"): the aerial is lower (10 m) and drifts
// slowly forward over the ranks for 30 f before the flight; the fortress stays small on the top-third horizon
const ARMY_AER: Shot = { pos: [12, 10, 38], look: [0.1, 2.8, -59.3], fov: 50 };
const ARMY_DRIFT: Shot = { pos: [10.6, 9.0, 30], look: [0.1, 2.8, -59.3], fov: 50 };
// landing past the army front and the king, 2.6 m up (sand <= 20 %), the whole pylon + both obelisks in frame
const FORT_LAND: Shot = { pos: [0, 6, -3], look: [0, 3, -60], fov: 64 }; // r14b: over the front ranks (they line the bottom), obelisks whole
/** r13 shot 6: the lens orbits the sitting cat round to the wall side (the archers right behind it), then flies there */
const CAT_ORBIT = move({ P: [1.1, 0.25, 2.1], az: 118, el: 18, r: 4.6, fov: 46 }, { az: 42, el: 20, r: 6, sy: -0.35 }, 556, 586, 0); // r13b: cat low in frame, the wall behind it
const ARCH_LAND: Shot = { pos: [-58.1, 14.6, -51.6], look: [-58.0, 10.9, -61.5], fov: 47 }; // r14b: high enough that the walkway, not the wall face, fills the bottom // r14 (user: top-down + merlon domes): front-on, level, the laughers whole in an open stretch of the battlement // r13b: higher, looking down onto the walkway: the merlons stay small bumps
/** r14 shot 9: the fortress wide (rising slowly while the doors swing out) and the end framing 8 m outside the mouth */
const GATE_WIDE = line({ pos: [0, 6, -13], look: [0, 9, -60], fov: 64 }, { pos: [0, 6.5, -13] }, 708, 734, 0);
const GATE_END: Shot = { pos: [1.2, 4.0, -49.0], look: [0, 1.5, -62], fov: 50 };
export const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: (f) => { const u = smooth((f - 8) / 34); return dolly([lerp(2.1, 1.0, u), 1.05, lerp(35.7, 35.4, u)], [lerp(0.14, -0.14, u), 1.36, HOOK_Z], pushK(f, 0, 0.0012), { fov: 50, roll: 0.035 }); } }, // r9: 3/4 on the throne room
    { f: 44, dur: 30, s: (f) => dolly([-0.3, 1.25, 34.55], [-0.3, 1.5, HOOK_Z], pushK(f, 82, 0.0012), { fov: 50, roll: 0.03 }) },
    { f: 95, dur: 36, s: (f) => dolly([0.0, 2.3, 35.55], [HOOK_CROWD[0] - 1.0, 1.3, HOOK_CROWD[2] + 0.6], pushK(f, 118, 0.0012), { fov: 50, roll: -0.03 }) }],
  // ---- r10 2: "You see, 20,000 soldiers are lined up outside a giant Egyptian fortress": ONE move. Side-on and
  // zoomed out on the whole army (ref 02 "marched"), crane up and back into an aerial over the ranks, then fly on over
  // them to the giant fortress (archers on the walls, gates shut) and end low at the gate with the walls towering
  // r13 (user: "the fortress animation sits way too long whereas the 20k soldiers stays little"): the army holds to @216
  // (low side-on to @182, the crane up over the ranks, a drift), then ONE ref-13 flight skims low over the ranks and
  // rushes at the fortress, braking into the same front-on landing @246; 11 f on the gate before the whip @257
  2: [{ f: 140, s: line({ pos: [58, 2.4, 16], look: [0, 2.2, 12], fov: 40 }, { pos: [56.5, 2.7, 9], look: [0, 2.4, 8.5] }, 140, 168, 0) },
    { f: 160, dur: 34, s: (f) => ({ ...ARMY_AER, pos: L3(ARMY_AER.pos, ARMY_DRIFT.pos, smooth((f - 194) / 30)) }) },
    { f: 224, cut: true, s: fly(ARMY_DRIFT, FORT_LAND, [3, 6.5, 6], 224, 250, 0.9) },
    { f: 250, cut: true, s: (f) => dolly(FORT_LAND.pos, FORT_LAND.look, pushK(f, 250, 0.0025), { fov: 64 }) }],
  // "each holding a cat over his shield": three soldiers clear in front, the ranks behind blurred, a slow truck
  3: [{ f: 259, s: move({ P: [-1.4, 1.05, 6], az: 212, el: 6, H: 1.75, k: 0.4, fov: 44, sy: -0.06 }, { P: [0.9, 1.05, 6], az: 198 }, 263, 320, 0.0012) }],
  // "But Egypt has the best archers in the world": whip in beside an arrow in slow motion, ride with it, brake short of the
  // target, it thunks into the gold; ease back to the target row, every bullseye already hit, the archers on the wall
  4: [{ f: 316, s: arrowCam }],
  // "and they aren't about to run from a bunch of cats": the pharaoh on his throne, petting his cat; the lens arcs round
  5: [{ f: 382, s: move({ P: [THRONE_P[0], THRONE_P[1] + 0.35, THRONE_P[2] + 0.5], az: 16, el: 1, H: 1.6, k: 0.42, fov: 40, sy: -0.04 }, { az: -12 }, 386, 443, 0.0012) }],
  // ---- r11 6: ONE take (user: "from the cat licking paw to the archer laughing make it a single camera movement, like
  // the railroad scene where the camera moves to the far place"): the soldier and his cat (medium) -> it drops, the lens
  // follows it at cat height -> it sits and licks, the lens cranes up -> the lens flies off over the plain to the wall
  // (ref 13: a fast fly to a far place) and lands high outside the parapet on the archers bursting out laughing -> trucks
  // left along the wall and drops in front of the kiosk as the pharaoh mocks the cats
  6: [{ f: 439, s: move({ P: [1.0, 1.0, 6], az: 204, el: 5, H: 1.7, k: 0.42, fov: 44, sy: -0.05 }, { az: 196 }, 443, 482, 0.0015) },
    { f: 480, dur: 24, s: move({ P: [0.9, 0.28, 4.6], az: 100, el: 4, r: 2.4, fov: 48 }, { az: 118 }, 496, 552, 0, 496, (f) => catAt(f)) },
    // r13 (user: camera moves should flow like the railroad fly to a far place): orbit the licking cat round until the wall
    // sits right behind it, then ONE flight up and over the plain straight at the laughing archers (no swing, no chain)
    { f: 554, dur: 26, s: CAT_ORBIT },
    { f: 588, cut: true, s: fly(CAT_ORBIT(588), ARCH_LAND, [-44, 17, -24], 588, 618, 0.55) }, // rises over the wall top early: the archers in view from ~600
    { f: 618, cut: true, s: (f) => dolly(ARCH_LAND.pos, ARCH_LAND.look, pushK(f, 618, 0.0015), { fov: 47 }) },
    // r12 (user: "the pharaoh scene needs to hold a little more"): on him until the dissolve @712 (was 693)
    { f: 634, dur: 26, s: move({ P: [WX_K, WALL_H + 1.45, -64.5], az: 15, el: 3, r: 3.9, fov: 54 }, { az: 34, el: 8, r: 4.3, sx: 0.12 }, 650, 712, 0) }],
  // r13 (user: "this scene needs a rework"; r12 sat a 0.5 m lens under the lintel, the soldiers tiny in a brick box): ONE
  // take. Front-on and centred on the pylon (obelisks wholly out of frame) as the doors swing out on the column; on "he
  // has" the lens cranes in, down and a little right to 5 m up before the mouth (the soffit only a thin band, never a
  // brick ceiling), the column marching out straight at it
  // r13b (verifier): opens on the shot-2 fortress wide (cornices, flagpoles and obelisks whole) as the doors swing out,
  // then ONE dolly straight in that brakes 8 m outside the mouth with the lintel above the frame: the column fills it
  9: [{ f: 708, s: GATE_WIDE }, // a slow rise, no push: the obelisks stay whole
    // r13c (verifier 2: the dolly still passed through a lintel / brick-box view at 746-752): tilt down onto the gate
    // mouth first while still far out (the lintel leaves the top of the frame), then dolly in to the final framing
    { f: 720, cut: true, s: fly(GATE_WIDE(720), GATE_END, [0.6, 5.4, -30], 720, 762, 0.45) },
    { f: 762, cut: true, s: line(GATE_END as Pl, { pos: [1.1, 4.05, -48.7] }, 762, 772, 0) }], // a slight drift back: the files never hit the frame edge
  // "So the king walks his cats right up to the front line, and just waits": front 3/4 at ground level, the lens backing
  // away at his speed (ref 13 walk), his army behind him; a crane up to the side shows the Egyptian line ahead
  10: [{ f: 764, s: (f) => { const z = pFront(Math.max(f, 758)) - 1.0; return { pos: [2.5, 1.35, z - 4.8], look: [0.15, 1.05, z], fov: 44 }; } },
    { f: 818, dur: 26, s: move({ P: [0, 1.2, -17], az: 152, el: 4, r: 5.4, fov: 44 }, { az: 24, el: 34, r: 10, sy: -0.25 }, 822, 860, 0) }],
  // ---- r11 11: ONE take on the line at sunrise (was 8 takes): from the Persian side up to the line -> the first archer
  // drops his bow -> a truck to the second -> crane up over the whole line as the bows ripple down -> the pharaoh starts
  // running, the lens swoops down and runs with him -> the two archers arguing -> (user: "the talking scene ... to 'you
  // see ... face' make one continuous camera movement, not a transition") a craning swing over the sand between the two
  // armies round to the kitten in the Persian front rank
  11: [{ f: 856, s: line({ pos: [0.6, 3.0, -20.5], look: [0, 3.8, -62], fov: 44 }, { pos: [0.4, 4.2, -21.5], look: [0, 4.8, -62] }, 856, 905, 0.0015) },
    { f: 899, dur: 24, s: move({ P: [0.5, 1.0, -36], az: -14, el: 3, H: 1.7, k: 0.42, fov: 44, sy: -0.05 }, { az: -5 }, 905, 945, 0.0018) },
    { f: 939, dur: 18, s: move({ P: [-1.0, 1.0, -36], az: 12, el: 3, H: 1.7, k: 0.42, fov: 44, sy: -0.05 }, { az: 6 }, 945, 965, 0.002) },
    { f: 962, dur: 28, s: move({ P: [2, 1.0, -37.5], az: 38, el: 18, r: 18, fov: 48 }, { P: [-4, 1.0, -37.5], az: 16, el: 14 }, 965, 1012, 0) },
    // r12 (user: "the pharaoh running is a bit out of the screen and suddenly teleports to the back"): the lens runs with
    // him the whole way, whole body centred (k .40, never closer), swinging round in front of him as he slows; then it
    // backs off along the same side, so he stays centred between the two archers who step out (no swing, no jump)
    { f: 994, dur: 26, s: move({ P: [-6, 1.1, -33.6], az: 48, el: 4, H: 1.9, k: 0.4, fov: 44, sy: -0.04 }, { az: 30 }, 1020, 1060, 0, 1006, (f) => [runX(Math.max(f, 1010)), 1.1, -33.6]) },
    { f: 1054, dur: 22, s: move({ P: [0, 1.1, -33.6], az: 30, el: 3, H: 1.9, k: 0.4, fov: 44, sy: -0.04 }, { az: 12 }, 1060, 1100, 0, 1060,
      (f) => [runX(Math.min(f, 1102)), 1.1, f < 1095 ? -33.6 : lerp(-33.6, -33.0, (f - 1095) / 12)]) },
    { f: 1100, dur: 18, s: move({ P: [9.3, 1.3, -31.75], az: -26, el: 4, r: 5.7, fov: 40, sy: -0.05 }, { az: -21, r: 5.4 }, 1112, 1166, 0) }, // r15: both archers whole, the anger mark inside the frame // r14: a 3/4 two-shot on the pair
    { f: 1170, dur: 14, s: move({ P: [0, 0.95, -16], az: 200, el: 5, H: 1.6, k: 0.5, fov: 40 }, { az: 190 }, 1184, 1217, 0.002) }],
  // "His own archers shove him all the way back to his chariot.": r11 (user: "framing issue where he can't even be seen"):
  // a side-on truck at 9 m that keeps him and both archers whole on screen right, room ahead (screen left) for the chariot
  19: [{ f: 1213, s: (f) => { const x = Math.max(shoveX(f), CHARIOT[0] + 0.45); return dolly([x + 0.7, 1.25, -28.6], [x + 0.45, 0.75, -34.4], pushK(f, 1217, 0.0012), { fov: 46 }); } }],
  20: [{ f: 1288, s: line({ pos: [1.2, 0.8, -28], look: [0, 2.2, -62], fov: 50 }, { pos: [0.6, 1.0, -41] }, 1292, 1347, 0) }],
  21: [{ f: 1343, s: (f) => { const u = smooth((f - 1343) / 61); return dolly([lerp(3.6, -0.6, u), 1.6, lerp(-24.6, -24.6, u)], [-0.2, 1.3, -19.3], pushK(f, 1343, 0.0035), { fov: 40 }); } }],
  // r11: the temple fly-in and the crane down onto the kneelers are one move
  22: [{ f: 1400, s: line({ pos: [300.6, 8.0, 22], look: [300, 1.5, -12], fov: 48 }, { pos: [300.6, 4.2, 13], look: [300, 3, -21] }, 1404, 1440, 0) },
    { f: 1434, dur: 30, s: line({ pos: [306.4, 1.1, -10.5], look: [300.2, 2.3, -21], fov: 52 }, { pos: [305.6, 1.2, -12.6], look: [300.4, 1.6, -19.5] }, 1440, 1487, 0.0015) }],
  // r11: the street is one move: close on the trip, then the lens cranes up and back over the crowd for the drag
  24: [{ f: 1483, s: hold([-297.65, 1.0, -1.0], [-300.15, 0.84, -4.0], 44, 1483, 0.0025) },
    { f: 1522, dur: 26, s: (f) => { const u = clamp01((f - 1545) / 27), L: V3 = [STREET[0] - 0.3 + 0.8 * u, 1.25, -4.98 - 2.4 * u];
      return dolly(add(L, [1.6, 3.0, 6.2]), L, pushK(f, 1526, 0.0018), { fov: 46, roll: 0 }); } }],
  // ---- r11 26: ONE take to the end. "One cat meant one soldier nobody could shoot" (user: "needs a re-work concept"):
  // an Egyptian archer draws on a Persian soldier, the soldier lifts his cat, the archer freezes and lowers his bow, the
  // archers behind him too; "20,000 meant the biggest army" the lens cranes up to look down the whole front rank, every
  // cat raised; "in Egypt could only watch" it flies to the battlements, the archers dazed; "the enemy walk right in"
  // it rises over the gate tower and looks down into the city as the army pours in
  26: [{ f: 1595, s: move({ P: [-0.3, 1.0, -18.85], az: 172, el: 4, r: 5.6, fov: 44, sy: -0.02 }, { az: 184, r: 4.6 }, 1599, 1672, 0) },
    // r12 (user: "the last scene from 20,000 needs a rework, weirdly framed, the camera movement is weird"): "20,000" =
    // the lens cranes straight up and back over the archer's shoulder (same direction, no swing) until the whole cat army
    // fills the frame, the two-shot small at the bottom; it holds with a push, then whips to the battlements (shot 27)
    { f: 1672, dur: 30, s: (f) => dolly([0.4, 9.5, -34], [0, 2.2, 2], pushK(f, 1702, 0.0018), { fov: 52 }) }],
  // "in Egypt could only watch": the dazed archers and the pharaoh on the walkway, front-on from outside the wall; "the
  // enemy walk right in": the lens cranes up and right (staying outside the wall, clear of the obelisks) to high over the
  // gate, looking down the column marching in between the towers into the packed city; it holds with a push to the end
  27: [{ f: 1718, s: move({ P: [A + 0.6, 11.3, -62.2], az: 8, el: 10, r: 10.5, fov: 36, sy: 0.02 }, { az: 2, r: 9.8 }, 1722, 1762, 0) },
    // (r12b: from above, the gate lintel filled the frame) high out on the plain behind the column, the open gate between
    // the towers, the army's backs streaming in through it
    // (r12c: the straight glide passed 8 m from the left tower, its carving filled the frame) back out first, then right
    { f: 1762, dur: 16, s: () => ({ pos: [-21, 22, -30], look: [-20, 10, -62], fov: 48 }) }, // up and back, still on the walkway
    { f: 1774, dur: 24, s: (f) => dolly([0, 16, -26], [0, 7, -66], pushK(f, 1798, 0.0018), { fov: 58 }) }],
};
/** the king's z as he walks in through the gate (shot 16) */
export const kingInZ = (f: number) => { const t = Math.max(0, f - 1758) / FPS, T = 1.1, u = Math.min(1, Math.max(0, t - T) / 0.5);
  return -57 - 1.4 * (Math.min(t, T) + 0.25 * (1 - (1 - u) ** 2)); }; // walks, then eases to a stop on "in"

// impact kicks: [time s, gain] flipping sign every frame, decaying over 7 f
export const KICKS: [number, number][] = [[42 / FPS, 0.5], [LOOSE / FPS, 0.25], [HIT / FPS, 0.8], [(DROP1 + 4) / FPS, 0.5], [(DROP_ALL + 6) / FPS, 1.0], [1284 / FPS, 1.3], [(TRIP + 2) / FPS, 1.0],
  [1580 / FPS, 0.5], [1586 / FPS, 0.6], [1592 / FPS, 0.8]]; // r10: the arrow hits, the beating
/** extra yaw (deg) about the look point, pushing the lens further off the army's z axis: the billboards always face the
 *  lens, so ranks only read 3/4 when the lens sits well off their axis (verifier 2). Takes share one value. */
export const YAW: Record<number, number> = {}; // r9: the framing solver sets every angle
/** r13 forward-flight streak strength for lensblur ZoomBlurEffect: the image of the look point grows by `rate` per frame;
 *  only inside the fly() windows (cranes and pushes stay clean) (ref 13: ~10 f of heavy blur at the peak) */
export const FLY_WIN: Record<number, [number, number, number]> = { 2: [224, 250, 2.2], 6: [588, 618, 1.5] }; // [from, to, streak gain] (r13c: 6 was mush)

// ---------------- lens: depth of field + foreground framing ----------------
/** cInf = blur-disc radius in px at 1080x1920 for things at infinity; 0 = all sharp. focus defaults to the look point. */
export const DOF: Dof[] = [
  // r10/r11: wides and aerials sharp, mediums focused on their subject; flights sharp
  { id: 1, f: 0, cInf: 8, focus: () => [0, 1.1, HOOK_Z] }, { id: 1, f: 95, dur: 36, cInf: 4, focus: () => [HOOK_CROWD[0] - 0.6, 1.1, HOOK_CROWD[2] + 0.4] },
  { id: 2, f: 140, cInf: 0 }, { id: 2, f: 230, dur: 30, cInf: 1.5 },
  { id: 3, f: 259, cInf: 10, focus: (f) => [lerp(-1.4, 0.9, (f - 263) / 57), 1.05, 6] },
  { id: 4, f: 316, cInf: 8, focus: () => [SHOOTER[0], SHOOTER[1] + 1.0, SHOOTER[2]] }, { id: 4, f: LOOSE + 1, dur: 7, cInf: 10, focus: (f) => arrowAt(0, Math.min(f, HIT)).pos },
  { id: 4, f: HIT + 2, dur: 12, cInf: 4, focus: () => TARGETS[0] },
  { id: 5, f: 382, cInf: 8, focus: () => [THRONE[0], THRONE[1] + 0.5, THRONE[2] + 0.55] },
  { id: 6, f: 439, cInf: 7, focus: () => [1.0, 1.0, 6] }, { id: 6, f: 484, dur: 16, cInf: 6, focus: (f) => catAt(f) }, { id: 6, f: 556, dur: 22, cInf: 0 },
  { id: 6, f: 614, dur: 8, cInf: 6, focus: () => [-58.0, 11.4, -61.5] }, { id: 6, f: 646, dur: 16, cInf: 8, focus: () => [WX_K, WALL_H + 1.45, -64.5] },
  { id: 9, f: 708, cInf: 0 }, { id: 9, f: 740, dur: 22, cInf: 5, focus: (f) => [0, 1.4, GATE_FRONT + gateMarch(f)] },
  { id: 10, f: 764, cInf: 7, focus: (f) => [0, 1.05, pFront(Math.max(f, 758)) - 1.0] }, { id: 10, f: 824, dur: 30, cInf: 0 },
  { id: 11, f: 856, cInf: 0 }, { id: 11, f: 899, dur: 20, cInf: 7, focus: () => [0.5, 1.0, -36] }, { id: 11, f: 939, dur: 14, cInf: 7, focus: () => [-1.0, 1.0, -36] },
  { id: 11, f: 962, dur: 20, cInf: 2 }, { id: 11, f: 1006, dur: 20, cInf: 6, focus: (f) => [runX(Math.max(f, 1010)), 1.1, -33.6] },
  { id: 11, f: 1054, dur: 10, cInf: 7, focus: (f) => [runX(Math.min(f, 1102)), 1.25, -34] }, { id: 11, f: 1100, dur: 14, cInf: 20, focus: () => [9.95, 1.5, -31.8] },
  { id: 11, f: 1172, dur: 6, cInf: 1 }, { id: 11, f: 1180, dur: 8, cInf: 8, focus: () => [0, 0.95, -16] },
  { id: 19, f: 1213, cInf: 5, focus: (f) => [Math.max(shoveX(f), CHARIOT[0] + 0.45) + 0.4, 1.0, -34.4] },
  { id: 20, f: 1288, cInf: 4, focus: () => [0, 1.2, -42] }, { id: 21, f: 1343, cInf: 6 },
  { id: 22, f: 1400, cInf: 0 }, { id: 22, f: 1436, dur: 24, cInf: 3, focus: () => [TEMPLE[0], 1.2, -17.3] },
  { id: 24, f: 1483, cInf: 4, focus: () => [STREET[0] - 0.2, 0.7, -4.3] }, { id: 24, f: 1524, dur: 20, cInf: 7, focus: (f) => [STREET[0] - 0.3 + 0.8 * clamp01((f - 1545) / 27), 1.0, -4.98 - 2.4 * clamp01((f - 1545) / 27)] },
  { id: 26, f: 1595, cInf: 8, focus: () => [-0.4, 1.2, -18.9] }, { id: 26, f: 1672, dur: 24, cInf: 0 },
  { id: 27, f: 1718, cInf: 3, focus: () => [A + 0.6, 11.3, -62.2] }, { id: 27, f: 1764, dur: 22, cInf: 0 },
];

/** near framing objects: visible while a <= f < b; kit = a GLB name accepted by build.ts kitClone() */
export const FOREGROUND: Fg[] = [];

// ---------------- the engine timeline (camAt, layersAt, dofAt, whips, kicks, flights) ----------------
export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF });
export const { XFADE, whipBlur, shotOf, shotAt, layersAt, kickAt, camAt, zoomAt, keyEnd, dofAt, focusAt } = TL;
