// Edison vs Tesla, take D (storyboard v2 card D, approved 2026-11-12): f520-682.
// VO (real words, public/edison/words.json): "A banker@544 slaps@551 a contract@570 on the table@589 that says@601
// whoever@608 walks@616 out@625 of that chair@638 powers@645 the whole country@668-679."
// r4 (user on r3: glitches (the stretched pinned arm, the cropped impact close-up), "the camera movement is basic", "powers
// the whole country should start directly from the man walking out ... the current flowing out of the cable to the whole
// city and the city should light up accordingly", "the man is walking through the chair", "the camera is static"):
//  shot 3 (520-605, real): out of the dissolve -> @531 whip + drop to a LOW lens at the table corner as the banker steps up
//    -> a rising orbit following the contract up over his head -> the lens crashes down WITH the slam to a table-level
//    close-up (@553, kick) -> a fast rising pull-out arc to a high wide of the room -> a descending spiral into the text
//  shot 4 (605-654, IMAGINED, memory look): a random man in the chair takes the zap on "whoever", stands, steps forward off
//    the seat and walks out past the chair's left arm cheering (the lens orbits + tracks back with him); on "that chair"
//    the current leaves the chair's head electrode: the lens rides it up to the ceiling, along the new ceiling line to the
//    left wall and out through the window (forward, between the bars)
//  shot 5 (654-682, night): outside, chasing the pulse along the pole line over the prison blocks into the city; the city
//    lights up outward from where the line enters it (city.ts), to the horizon on "whole country".
import { smooth, clamp01 } from "../../engine/math";
import type { V3 } from "../../engine/math";
import * as THREE from "three";
import { put, gait, toCard, Stage, CamInfo } from "../../engine/act";
import { A, mir, mixA } from "../../engine/arms";
import type { ArmPose, FrontOpts, Outfit } from "../../engine/toon";
import { TABLE_TOP, WINDOWS, CHAIR, CEIL } from "./set";
import { DREAM_ZAP } from "./takeB";
import { SEAT_AT, SEAT_PULL } from "./takeA";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });
const WZ = WINDOWS[0], WY = 2.415; // the window by the chair (z -2.6): its upper middle pane, clear of the bars (+-0.078 m) and rails

// ---------------- the contract slam: banker steps up, lifts it over his head, slams it ----------------
export const SLAM = 558; // r5: inside "slaps" (551-562), after the lens has landed on him on "banker"@544
const CC: V3 = [2.92, TABLE_TOP, 0.45]; // where it lies (turned so it reads from the -x side)
/** 0 = flat, 1 = held over his head; picked up 544-548 ("banker"), lifted 548-552, held, slam 555-558, bounce */
export const contractK = (f: number) => {
  if (f < 544) return 0;
  if (f < 555) return 0.5 * ss(f, 544, 548) + 0.5 * ss(f, 548, 552);
  if (f < SLAM) return 1 - ((f - 555) / 3) ** 2;
  const x = f - SLAM; return x < 10 ? 0.16 * Math.abs(Math.sin((Math.PI * x) / 3.5)) * Math.exp(-x / 3.5) : 0;
};
/** while held: beside his head on the screen-left, 0.12 m BEHIND his card (as the lens sees it), so the hand drawn on the
 *  card always grips it in front (r4: a sheet in front of the card plane hid the hand and the contract floated) */
const heldAt = (P: V3, R: { x: number; z: number }): V3 => { const n = [R.z, -R.x]; return [P[0] - 0.46 * R.x + 0.12 * n[0], 1.5, P[2] - 0.46 * R.z + 0.12 * n[1]]; };
/** the sheet's centre: lying on the table (k 0) -> held (k 1) */
const sheetAt = (f: number, R: { x: number; z: number }): V3 => { const k = contractK(f), h = heldAt(bankerAt(f), R); return [CC[0] + (h[0] - CC[0]) * k, CC[1] + (h[1] - CC[1]) * k, CC[2] + (h[2] - CC[2]) * k]; };
export const poseContract = (g: THREE.Object3D, flames: THREE.Object3D[], f: number, cam: THREE.Camera) => {
  const k = contractK(f), R = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
  const p = sheetAt(f, R); g.position.set(...p);
  // flat on the table -> held upright facing the lens (text up): the sheet's normal (local +y) to the lens, its top (local -z) up
  const y = new THREE.Vector3().subVectors(cam.position, g.position).normalize(), up = new THREE.Vector3(0, 1, 0);
  const z = up.clone().addScaledVector(y, -up.dot(y)).normalize().negate(), x = new THREE.Vector3().crossVectors(y, z);
  const face = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  g.quaternion.setFromEuler(new THREE.Euler(0, -Math.PI / 2 + 0.08, 0)).slerp(face, Math.min(1, 1.15 * k));
  const j = f >= SLAM && f < SLAM + 10 ? 0.6 * Math.exp(-(f - SLAM) / 3) : 0; // the candle flame jumps on the slam
  for (const fl of flames) { fl.scale.y *= 1 + j; fl.rotation.z += 0.25 * j * Math.sin(f * 2.1); }
};
/** his hand on the sheet's lower near corner while he lifts + slams */
const handAt = (f: number, R: { x: number; z: number }): V3 => { const k = contractK(f), p = sheetAt(f, R); return [p[0] + 0.12 * R.x * k, p[1] - 0.12 * k + 0.012, p[2] + 0.12 * R.z * k + 0.15 * (1 - k)]; };
/** the point on the card's plane the lens sees on top of world point Q (a flat hand on a 3D prop); null when the prop sits
 *  far off the card's depth from this lens (r3 glitch: the arm stretched to a dangling hand) */
const onCard = (cam: CamInfo, P: V3, Q: V3): V3 | null => {
  const n = [cam.right.z, 0, -cam.right.x], C = [cam.pos.x, cam.pos.y, cam.pos.z];
  const d = (v: number[]) => v[0] * n[0] + v[2] * n[2], q = d([Q[0] - C[0], 0, Q[2] - C[2]]);
  if (q < 0.3) return null;
  const s = d([P[0] - C[0], 0, P[2] - C[2]]) / q;
  return s < 0.6 || s > 1.4 ? null : [C[0] + s * (Q[0] - C[0]), C[1] + s * (Q[1] - C[1]), C[2] + s * (Q[2] - C[2])];
};
export const BANKER_AT: V3 = [3.0, 0, 0.95];
const HIPS_L = A([-0.55, 0.42], [-0.36, 0.8], "fist"), HIPS_R = mir(HIPS_L), PRESS_L = A([-0.45, 0.4], [-0.62, 0.78], "palm");
/** r5: he stays where he stood in takes A-C, 0.27 m behind the table's far edge (z 0.68). The r2-r4 step to z 0.71 put his
 *  flat card through the table from every diagonal lens (user: "the banker is still inside the table") */
const bankerAt = (_f: number): V3 => BANKER_AT;
export const bankerD = (out: Stage, cam: CamInfo, f: number, t: number, o: Outfit) => {
  const P = bankerAt(f);
  let l: ArmPose = f >= 544 && f < 606 ? PRESS_L : HIPS_L; // the designed pose wherever a pin would not read; r5: hand stays on the table to the cut (the swing to the hip crossed the text CU)
  if (f >= 544 && f < 606) {
    // r7 (user: "the hand is also going through the table alot"): a hand pinned to the sheet LYING on the table sits on his
    // card 0.5 m behind it, so the table top hides it and the arm reads as sinking into the table. The hand follows the
    // sheet only while it is up near his card; low, it goes to the table's far edge (visible over the top from any lens
    // above the table), so the slam lands his palm on the back of the table as the sheet hits the front.
    const k = contractK(f), u = smooth(clamp01((k - 0.15) / 0.45));
    const rest: V3 = [P[0] - 0.32 * cam.right.x, TABLE_TOP + 0.035, 0.66], s = handAt(f, cam.right);
    const w = onCard(cam, P, [rest[0] + (s[0] - rest[0]) * u, rest[1] + (s[1] - rest[1]) * u, rest[2] + (s[2] - rest[2]) * u]);
    if (w) l = { e: [0, 0], h: toCard(cam, P, w), abs: true, len: 1.3, natural: true, hold: f < SLAM - 1 ? "grab" : "palm", front: true };
  }
  const slam = f >= 554 && f < 565 ? Math.sin(clamp01((f - 554) / 11) * Math.PI) : 0; // leans into the slam
  put(out, cam, t, o, "banker", 4, P[0], 0, P[2], {
    expr: f < 544 ? "neutral" : f < SLAM ? "stern" : "smug", swaps: [544 / 30, SLAM / 30], arms: { l, r: HIPS_R } as FrontOpts["arms"],
    tilt: -6 * slam, crouch: 0.14 * slam || undefined, headUp: f >= 549 && f < 556 ? 0.05 : undefined,
  }, [-0.5, -1]);
};

// ---------------- the imagined man: zapped, up, steps forward off the seat, out past the chair's left arm ----------------
// "whoever@608 walks@616 out@625 of that chair@638"; Tesla is not in shots 4-5 (cast.ts)
const DREAM_PATH: [number, number][] = [[SEAT_AT[0], SEAT_AT[1]], [0, -2.82], [0.5, -2.55], [0.95, -2.3]]; // seat -> straight forward (clear of the arms) -> right of the leg rest -> out toward the front-right lens
const segs = DREAM_PATH.slice(1).map((p, i) => Math.hypot(p[0] - DREAM_PATH[i][0], p[1] - DREAM_PATH[i][1]));
const LEN = segs.reduce((a, b) => a + b, 0), RISE = segs[0];
/** metres along the path: the rise forward off the seat 615-621, then the walk 621-634 */
const walked = (g: number) => RISE * ss(g, 615, 621) + (LEN - RISE) * ss(g, 621, 634);
const along = (d: number): { x: number; z: number; dir: [number, number] } => {
  let i = 0; while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
  const a = DREAM_PATH[i], b = DREAM_PATH[i + 1], u = clamp01(d / segs[i]), dx = b[0] - a[0], dz = b[1] - a[1], n = Math.hypot(dx, dz);
  return { x: a[0] + dx * u, z: a[1] + dz * u, dir: [dx / n, dz / n] };
};
const ARMREST_L = A([-0.46, 0.46], [-0.56, 0.84], "open"), JOLT_L = A([-0.55, 0.05], [-0.95, -0.28], "open"), UP_L = A([-0.34, -0.4], [-0.4, -0.98], "fist");
export const dreamerD = (out: Stage, cam: CamInfo, f: number, t: number, o: Outfit) => {
  const n = f - DREAM_ZAP;
  const sh = n < 0 ? 0 : n < 3 ? 1.22 * (n + 1) / 3 : (1 + 0.22 * (1 - ss(f, DREAM_ZAP + 3, DREAM_ZAP + 7))) * (1 - ss(f, 616, 621));
  const up = ss(f, 615, 621), seat = 0.98 + 0.42 * up, at = along(walked(f));
  const cheer = Math.min(1.1, 1.1 * ss(f, 627, 632)) - 0.1 * ss(f, 632, 636), pump = f >= 632 ? 0.06 * Math.sin((f - 632) * 0.9) : 0;
  const lift = (a: ArmPose): ArmPose => ({ ...a, e: [a.e[0], a.e[1] + pump], h: [a.h[0], a.h[1] + pump] });
  const l = lift(mixA(mixA(ARMREST_L, JOLT_L, Math.min(1, sh)), UP_L, cheer));
  const g = f >= 621 ? gait(walked, 620, f, "march", 1.3) : undefined;
  // faces front in the seat; turns to his walking line (6 f) as he steps off
  const k = ss(f, 619, 625), a1 = Math.atan2(along(walked(634)).dir[0], along(walked(634)).dir[1]), a = a1 * k;
  put(out, cam, t, o, "dreamer", 7, at.x, 0, at.z, {
    expr: n < 0 ? "nervous" : f < 617 ? "shock" : f < 624 ? "dazed" : "laugh", swaps: [DREAM_ZAP / 30, 617 / 30, 624 / 30], arms: { l, r: mir(l) } as FrontOpts["arms"],
    ...(f < 621 ? { mode: "sit" as const, seat, chair: Math.max(0, Math.min(1, (1.4 - seat) / 0.42)), pull: SEAT_PULL * (1 - up) } : { mode: g!.mode, phase: g!.phase, stride: g!.stride }),
    crouch: f >= 615 && f < 621 ? 0.2 * Math.sin(((f - 615) / 6) * Math.PI) : undefined, // the push up off the seat
    tilt: -3 * Math.min(1, sh) + (cheer > 0.5 ? 3 * Math.sin((f - 630) * 0.45) : 0), headUp: 0.05 * Math.min(1.22, sh) + (cheer > 0.5 ? 0.04 : 0) || undefined,
    xray: n >= 0 && n < 12 && n % 4 < 2 ? 1 : undefined, hairUp: n >= 0 ? 1 - 0.6 * ss(f, 630, 645) : undefined,
  }, [Math.sin(a), Math.cos(a)]);
};

// ---------------- the current: out of the chair, up to the ceiling, along the line, out of the window, over the prison ----------------
/** [point, frame the pulse passes it]; between points the wire sags (outside spans) */
export const PULSE: [V3, number][] = [
  [[CHAIR[0], 1.85, CHAIR[2] - 0.08], 632],       // the head electrode: it leaves as he steps out of the chair
  [[CHAIR[0], CEIL - 0.08, CHAIR[2] - 0.1], 637],  // the ceiling insulator
  [[-4.3, CEIL - 0.12, -2.9], 645],               // along the new ceiling line to the left wall
  [[-4.42, 3.45, WZ], 648],                       // down the wall to the bushing over the window
  [[-4.95, 3.45, WZ], 649],                       // through the wall
  [[-12, 7.6, WZ], 653],                          // pole 1 in the yard
  [[-27, 15.2, WZ], 656],                         // a pole on the cell block's roof
  [[-40, 9.5, WZ], 658],
  [[-51, 15.2, WZ], 660],                         // the second block's roof
  [[-62, 11.5, WZ], 662],                         // on the perimeter wall
  [[-72, 8, WZ], 664],
  [[-80, 7.5, WZ], 666],                          // into the city: the light wave starts here (city.ts)
];
/** the camera: shot 3 (banker) joins take C's matched keys; FLOW_KEYS = shots 4 + 5 */
export const D_KEYS = [
  K(530, [0.05, 2.07, 0.62], [0, 1.2, -3.3], 54),          // creep on the chair out of the dissolve
  K(543, [1.15, 0.4, -0.75], [2.95, 1.25, 0.8], 54),       // @537 whip + drop: LOW at the table's corner, up past the edge at him ("banker"@544)
  K(552, [1.45, 0.55, -0.75], [2.95, 1.55, 0.8], 52),      //   tilting up WITH the sheet as he lifts it over his head (low -> high)
  K(559, [1.72, 1.32, 0.15], [2.92, 0.8, 0.43], 48),       // the slam: the lens comes down with it to a table-level close-up (1.3 m), impact @558 (kick)
  K(563, [1.74, 1.33, 0.16], [2.92, 0.8, 0.43], 48),       //   the bounce, the candle flame
  // r5 (user: "why is it zoom out and zoom in again on the contract"): no wide; ONE slow arc up over the sheet at the same
  // ~1.3 m (never pulling back), lens tightening 48 -> 46, so its text turns readable by "that says"@595-608
  K(583, [2.0, 1.75, 0.3], [2.92, 0.79, 0.44], 48),
  K(603, [2.3, 1.95, 0.41], [2.92, 0.78, 0.45], 47),
  K(615, [2.33, 1.97, 0.42], [2.92, 0.78, 0.45], 46),
];
/** shot 5: the night aerial, already high as the dissolve lands, drifting slowly out over the town while it lights up
 *  (668-681): ~14 m in 35 f (r1 climbed ~50 m in 30 f) */
export const AIR_KEYS = [
  K(650, [-13, 19, 4], [-88, 0, -4], 56),
  K(686, [-27, 29, 8], [-140, 0, -6], 56),
  K(700, [-31, 32, 9], [-152, 0, -7], 56),
];
export const FLOW_KEYS = [
  K(598, [1.9, 0.75, -1.15], [0, 1.15, -3.05], 54),        // imagined: low front-right on the man in the chair
  K(610, [1.45, 0.85, -1.6], [0, 1.25, -3.05], 52),        //   pushing in for the zap (kick)
  K(619, [2.0, 1.45, -1.0], [0.15, 1.35, -2.85], 54),      //   rises + arcs right with him as he stands
  K(629, [2.5, 1.6, -0.9], [0.75, 1.3, -2.4], 54),         //   tracks back as he walks out toward it, cheering
  // user 2026-11-13 (3rd D note): "the camera same till the man standing and cheering up, then the camera does not follow
  // the lighting and goes aerial to show the town lighting up": no chase up the electrode / along the ceiling any more. One
  // steady move from the cheer: rising over him toward the window behind him, out between the bars, up into the night aerial
  // user 2026-11-13 (after the final r1 render: "a bit too fast ... time it properly"): no flight through the window any more
  // (7 m in ~16 f). A slow crane up over him cheering (1.7 m in 24 f), then the night dissolve @658 onto AIR_KEYS
  K(636, [2.45, 1.95, -1.0], [0.9, 1.5, -2.35], 54),      //   still on him cheering (creep up)
  K(662, [1.5, 3.3, -1.3], [0.6, 1.2, -2.6], 55),         //   craning slowly up over him + the chair
];
