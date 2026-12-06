// Edison vs Tesla, take C (storyboard v2 card C, approved 2026-11-12): f375-535 in the open-air town square.
// VO: "You see@375, Edison@386 has spent years@405 on stage@422 shouting@430 that Tesla's current kills@448 and even helped@490
// get this chair@502 built@514 to prove it@520."
// r2 (user notes on r1, 2026-11-12): wider framing; no cloth inside the dummy; the dummy seated the approved take-A way; a
// real 3D speaking trumpet in front of his mouth; the sheet flies toward Edison; the crowd faces the stage and the camera
// turns ~180 deg to see them; TESLA builds the chair (user pick), Edison holds it steady; the workshop moved to the front-
// right corner (user pick) so ONE continuous left turn goes reveal -> the crowd's faces -> the workshop.
// Camera: 8 f dissolve in -> ground lens (0.4 m) among the crowd's feet up at the stage -> @386 crane up through the crowd ->
// Edison waist-up @422 (3.7 m, fov 50) -> @448 the reveal (dummy, Edison, the front steps he hurries down) -> @467 one left
// turn to the crowd's bored faces -> on round to the workshop, landing on "this chair"@502 -> @520 match dissolve to the
// chamber, the chair locked on screen (story.ts shot 3 = this path turned + moved by the chair-to-chair transform).
import * as THREE from "three";
import { lam } from "../../engine/build";
import { smooth, clamp01 } from "../../engine/math";
import type { V3 } from "../../engine/math";
import { put, gait, turnTo, Stage, CamInfo, FxPlace } from "../../engine/act";
import { A, mixA, mir } from "../../engine/arms";
import { EDISON, TESLA } from "../../engine/toon";
import type { FrontOpts } from "../../engine/toon";
import { crowdOutfit, DUMMY, DUMMY_POSE } from "./castC";
import type { CrowdRole } from "./castC";
import { SQ, TEST_SEAT, EDISON_STAGE, SHOP_CHAIR } from "./square";
import { lathe } from "./props";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const W = (p: V3): V3 => [SQ[0] + p[0], p[1], SQ[2] + p[2]];

// ---------------- camera (SQ-local keys; story.ts maps them to world) ----------------
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos: W(pos), look: W(look), fov });
export const C_KEYS = [
  K(364, [-0.3, 0.4, 7.45], [2.4, 2.2, -1.05], 54),
  K(375, [-0.3, 0.4, 7.3], [2.4, 2.2, -1.05], 54),       // ground lens among the crowd's feet, up at the stage + Edison
  K(386, [-0.28, 0.42, 7.15], [2.45, 2.2, -1.05], 54),   // "Edison": the crane starts
  K(400, [0.3, 1.6, 4.6], [2.5, 2.2, -1.05], 52),        //   up through the lane in the crowd (>= 1.4 m from every card)
  K(411, [1.2, 2.1, 3.3], [2.55, 2.2, -1.05], 52),
  K(422, [2.3, 2.3, 2.6], [2.6, 2.1, -1.05], 50),         // "stage": Edison waist-up, 3.7 m out
  K(440, [2.27, 2.28, 2.5], [2.6, 2.1, -1.05], 50),       //   creep through the trumpet shout
  // r4 (user: "show the dead man a little longer and then move back to him walking"): the reveal holds on the smoking dummy
  // with a slow push while Edison runs off frame right, then the lens moves back onto him running to the workshop
  // r5 (user: "time things properly"; real VO words: Tesla's 448, current 463, KILLS 467, and 479, even 484, HELPED 490,
  // this 502, chair 507, BUILT 514, to 520): the dead dummy stays on screen through "...current KILLS" (448-478)
  K(452, [1.0, 2.35, 2.6], [1.85, 1.95, -1.45], 52),      // @448 the reveal: the scorched X-eyed dummy (aimed at his chest)
  // VideoHub note 17 (2026-11-13: "show the kill for a while"): the approved r5 path, every key from the push on held 10 f
  // later (user after the first try: the quick 12 f turn made the run look "superflash"); Edison leaves 10 f later too, so
  // the lens still picks him up on the stairs and follows him into the shop
  K(473, [1.08, 2.29, 2.25], [1.85, 1.91, -1.5], 51),     //   push in on him through "kills"@467 + "and"; the turn starts @473
  K(494, [0.8, 2.2, 2.32], [3.75, 1.1, 1.88], 52),        //   running off the stairs
  K(500, [0.62, 2.16, 2.42], [4.4, 1.15, 1.85], 53),      //   ... in at the shop
  K(508, [0.6, 2.1, 2.4], [4.8, 1.2, 2.4], 54),           // "this chair ... built": square into the shop, chair centred, Edison L, Tesla R (4.2 m)
  // note 18: no dissolve to the chamber: the building runs on to 537 and whips straight to the banker (note 19, WHIP_CUTS)
  // user 2026-11-13 ("camera stays a bit too still"): an arc in + down round the bench while they both hammer
  K(522, [0.72, 1.8, 2.0], [4.8, 1.15, 2.2], 53),
  K(545, [0.95, 1.5, 1.6], [4.8, 1.1, 2.12], 53),
];

// ---------------- beats ----------------
// beats on the real VO words: trumpet up on "stage"@422-430, shout "shouting"@430, rip on "Tesla's"@448 (dead man held through
// "kills"@467), he grabs the chair on "helped"@490-496, blows on "helped" / "chair"@507 / "built"@514 (contact 1 f early)
export const TRUMPET = 430, DROP = 443, RIP = 448, LEAVE = 460, ARRIVE = 506, STRIKES = [484, 497, 507, 514, 521, 529]; // + 2 blows: the building now runs on to the whip @537 (note 18)
/** Edison's route: stage spot -> the top of the front steps -> their foot -> past the rail post -> beside the chair */
const EP: V3[] = [[EDISON_STAGE[0], 1.1, EDISON_STAGE[2]], [2.75, 1.1, 0.0], [2.75, 0, 1.6], [2.75, 0, 1.75], [3.5, 0, 1.95], [SHOP_CHAIR[0] - 0.05, 0, SHOP_CHAIR[2] - 0.5]]; // verifier r2: 0.25 m nearer the chair (he tapped at arm's length)
const SEG = EP.slice(1).map((p, i) => Math.hypot(p[0] - EP[i][0], p[2] - EP[i][2]));
const ROUTE = SEG.reduce((a, b) => a + b, 0);
// metres walked (~4.6 m, a hurried run, off frame while the lens holds on the dummy): deck 450-457, steps 457-474, ground
// 474-495; he grabs the chair at ~498 and braces through the last three blows (r3: "so he can help more"); a 7 f box filter
const DK: [number, number][] = [[LEAVE, 0], [LEAVE + 7, SEG[0]], [LEAVE + 23, SEG[0] + SEG[1]], [ARRIVE - 3, ROUTE]]; // note 17: 10 f later
const dLin = (f: number) => { if (f <= DK[0][0]) return 0; for (let i = 1; i < DK.length; i++) if (f <= DK[i][0]) return DK[i - 1][1] + (DK[i][1] - DK[i - 1][1]) * (f - DK[i - 1][0]) / (DK[i][0] - DK[i - 1][0]); return ROUTE; };
const dist = (f: number) => { let s = 0; for (let k = -3; k <= 3; k++) s += dLin(f + k); return s / 7; };
const along = (d: number): { p: V3; h: [number, number] } => {
  let i = 0; while (i < SEG.length - 1 && d > SEG[i]) { d -= SEG[i]; i++; }
  const a = EP[i], b = EP[i + 1], u = clamp01(d / SEG[i]), h = [b[0] - a[0], b[2] - a[2]], n = Math.hypot(h[0], h[1]);
  let y = a[1] + (b[1] - a[1]) * u;
  if (i === 1) { const tr = u * 5, k = Math.floor(Math.min(4.999, tr)); y = 1.1 - 0.22 * (k + smooth(clamp01((tr - k) * 2))); } // one riser per tread, the drop in the first half of each
  return { p: [a[0] + (b[0] - a[0]) * u, y, a[2] + (b[2] - a[2]) * u], h: [h[0] / n, h[1] / n] };
};

// ---------------- the sheet over the test seat (3D cloth, posed per frame) ----------------
const NU = 16, NV = 20, SW = 1.8, SH = 2.2;
const seatC = W(TEST_SEAT);
/** draped over the seated dummy: a wide bell that encloses his whole card (no cloth through him), folds, the hem pooling */
const drape = (u: number, v: number): V3 => {
  const th = (u - 0.5) * 2 * Math.PI * 0.96, yr = 2.72 - 1.62 * v;
  let r = v < 0.14 ? 0.16 + 0.36 * (v / 0.14) : 0.52 + 0.12 * smooth((v - 0.14) / 0.3);
  if (v > 0.42 && v < 0.8) r += 0.2 * Math.max(0, Math.cos(th)) ** 2 * Math.sin(((v - 0.42) / 0.38) * Math.PI); // his knees under it
  r *= 1 + 0.05 * Math.sin(9 * th + 3 * v);
  const y = Math.max(1.115, yr); r += Math.max(0, 1.115 - yr) * 0.8;
  return [seatC[0] + r * Math.sin(th), y, seatC[2] + 0.1 + r * Math.cos(th)];
};
const bez = (a: V3, c: V3, b: V3, k: number): V3 => [0, 1, 2].map((i) => (1 - k) ** 2 * a[i] + 2 * k * (1 - k) * c[i] + k * k * b[i]) as V3;
// pulled toward Edison (+x, user r2) and up off the dummy's head, landing crumpled on the deck behind him
const S0: V3 = [seatC[0] + 0.15, 3.0, seatC[2]], SC: V3 = [seatC[0] + 0.7, 3.7, seatC[2] - 0.5], SL: V3 = [seatC[0] + 0.75, 1.13, seatC[2] - 1.35];
const flight = (u: number, v: number, k: number, f: number): V3 => {
  const c = bez(S0, SC, SL, k), land = smooth((k - 0.6) / 0.4);
  const vel = [0, 1, 2].map((i) => 2 * (1 - k) * (SC[i] - S0[i]) + 2 * k * (SL[i] - SC[i]));
  const vn = Math.hypot(vel[0], vel[1], vel[2]) || 1, trail: V3 = [-vel[0] / vn, -vel[1] / vn - 0.4, -vel[2] / vn];
  const B: V3 = [trail[0] * (1 - land), trail[1] * (1 - land), trail[2] * (1 - land) - land], bn = Math.hypot(...B) || 1;
  const Bu: V3 = [B[0] / bn, B[1] / bn, B[2] / bn], Ax: V3 = [Math.cos(0.5 * (1 - land)), 0, Math.sin(0.5 * (1 - land))];
  const N: V3 = [Ax[1] * Bu[2] - Ax[2] * Bu[1], Ax[2] * Bu[0] - Ax[0] * Bu[2], Ax[0] * Bu[1] - Ax[1] * Bu[0]];
  const bil = (0.45 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v + 0.3) * Math.sin(f * 0.9 + v * 4 + u * 2) + 0.12 * Math.sin(u * 11 + f * 0.6) * v) * (1 - land); // a billow + running ripples
  const sw = SW * (0.7 - 0.05 * land) * (1 - 0.3 * Math.sin(Math.PI * v) * (1 - land)), sh = SH * 0.45; // bunched in his fist while it flies
  const p: V3 = [0, 1, 2].map((i) => c[i] + (u - 0.5) * sw * Ax[i] + (v - 0.5) * sh * Bu[i] + bil * N[i]) as V3;
  p[1] = Math.max(1.115 + 0.05 * land * Math.abs(Math.sin(u * 7 + v * 5)), p[1]);
  return p;
};
export const poseSheet = (m: THREE.Mesh, f: number) => {
  const pos = (m.geometry as THREE.BufferGeometry).attributes.position as THREE.BufferAttribute;
  const k = clamp01((f - RIP) / 22), w = ss(f, RIP - 1, RIP + 2), tug = f >= RIP - 3 && f < RIP ? ss(f, RIP - 3, RIP) : 0;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
    const u = i / NU, v = j / NV, d = drape(u, v);
    d[0] += 0.06 * tug * (1 - v); // the 3 f wind-up: the grab tugs the top toward him
    const p = w > 0 ? flight(u, v, k, f) : d;
    pos.setXYZ(j * (NU + 1) + i, d[0] + (p[0] - d[0]) * w, d[1] + (p[1] - d[1]) * w, d[2] + (p[2] - d[2]) * w);
  }
  pos.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere();
};

// ---------------- the 3D speaking trumpet (CORE §5: story props are 3D) ----------------
const ED = W(EDISON_STAGE), MOUTH_Y = 1.36; // his mouth above his soles (head centre ~1.45, engine phone rule)
const MOUTH: V3 = [ED[0] + 0.02, ED[1] + MOUTH_Y, ED[2] + 0.12];
const nrm = (v: V3): V3 => { const n = Math.hypot(...v); return [v[0] / n, v[1] / n, v[2] / n]; };
const T_AIM = nrm([0.5, 0.12, 1]), T_LOW = nrm([0.15, -1, 0.25]), T_LAND = nrm([1, 0, 0.35]); // aimed at the crowd + a little to screen-right so his face stays clear
const HIP: V3 = [ED[0] + 0.3, ED[1] + 0.82, ED[2] + 0.1], LAND: V3 = [ED[0] - 0.4, ED[1] + 0.17, ED[2] + 0.25]; // on the deck, clear of his path to the steps
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** where the mouthpiece is + where the bell points, per frame: at his hip, raised to his mouth 425-430, dropped @443 */
const trumpetAt = (f: number): { p: V3; d: V3 } => {
  if (f < DROP) { const up = ss(f, 425, 430); return { p: lerp3(HIP, MOUTH, up), d: nrm(lerp3(T_LOW, T_AIM, up)) }; }
  const k = clamp01((f - DROP) / 8), p = lerp3(MOUTH, LAND, k); p[1] = MOUTH[1] + (LAND[1] - MOUTH[1]) * k * k; // falls (accelerating) to the deck
  if (f >= DROP + 8 && f < DROP + 12) p[1] += 0.05 * Math.sin(((f - DROP - 8) / 4) * Math.PI); // one small bounce
  return { p, d: nrm(lerp3(T_AIM, T_LAND, smooth(k))) };
};
const Y_UP = new THREE.Vector3(0, 1, 0);
export type SquareFx = { sheet: THREE.Mesh; trumpet: THREE.Mesh };
export const buildSquareFx = (R: THREE.Object3D): SquareFx => {
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH, NU, NV), lam("sqSheetCloth", () => ({ color: "#c4bba9", side: THREE.DoubleSide })) /* verifier r1: #efe8da blew out flat white in the sun */);
  sheet.name = "sqSheet"; sheet.frustumCulled = false; R.add(sheet);
  const tg = new THREE.Group(); const tb = lathe([[0.022, 0], [0.028, 0.04], [0.045, 0.2], [0.08, 0.4], [0.15, 0.52], [0.165, 0.535]], 20);
  const trumpet = new THREE.Mesh(tb, lam("propBrassSqTrumpet", () => ({ color: "#c9a24a", side: THREE.DoubleSide })));
  trumpet.name = "sqTrumpet"; tg.add(trumpet); R.add(tg);
  const S = { sheet, trumpet }; poseSquareFx(S, 0); return S;
};
export const poseSquareFx = (S: SquareFx, f: number) => {
  poseSheet(S.sheet, f);
  const t = trumpetAt(f); S.trumpet.position.set(...t.p); S.trumpet.quaternion.setFromUnitVectors(Y_UP, new THREE.Vector3(...t.d));
};

// ---------------- the cast ----------------
const REACH_L = A([-0.52, 0.12], [-0.92, 0.2], "grab"), RIP_L = A([-0.3, -0.3], [0.1, -0.85], "grab"), FIST_L = A([-0.5, 0.3], [-0.6, 0.6], "fist");
const HOLD_T = A([0.42, 0.18], [0.24, -0.16], "fist"), HIP_R = A([0.42, 0.36], [0.4, 0.66], "fist"), DROP_R = A([0.45, 0.3], [0.6, 0.55], "open");
// at the chair the lens looks +x, so +z is screen-RIGHT: Edison (z 1.95) is screen-left of the chair, both hands reach right to it
// user 2026-11-13 ("edison doesnt look like he is helping to build the chair"): he hammers too, his blows between Tesla's,
// the other hand bracing the chair (the hammer comes out of his coat while he is seen from behind, 500-506)
export const ED_STRIKES = [511, 518, 525, 533];
const edHamK = (f: number) => { // 0 rest, 1 up, -1 struck (as hammerK)
  for (const s of ED_STRIKES) { if (f >= s - 6 && f < s - 2) return ss(f, s - 6, s - 2); if (f >= s - 2 && f < s) return 1 - 2 * ss(f, s - 2, s); if (f >= s && f < s + 4) return -1 + 0.8 * ss(f, s, s + 4); }
  return 0;
};
const HOLD_R = A([0.42, 0.35], [0.66, 0.72], "grab"), HOLD_R2 = A([0.3, 0.42], [0.5, 0.82], "grab");
const edisonC = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const s = EDISON_STAGE;
  if (f < LEAVE) { // on stage facing the crowd: the 3D trumpet up to his mouth 425-430, the shout, it drops @443, the grab + rip @448
    const up = ss(f, 425, 430), reach = ss(f, RIP - 6, RIP - 3), rip = ss(f, RIP, RIP + 4);
    const r = f < DROP ? mixA(HIP_R, HOLD_T, up) : mixA(HOLD_T, DROP_R, ss(f, DROP, DROP + 3));
    const l = mixA(mixA(FIST_L, REACH_L, reach), RIP_L, rip);
    const expr = f < 424 ? "stern" : f < RIP - 4 ? "yell" : "smug";
    put(out, cam, t, EDISON, "edison", 1, SQ[0] + s[0], s[1], SQ[2] + s[2], {
      expr, swaps: [424 / 30, (RIP - 4) / 30], arms: { l, r }, talk: f >= TRUMPET && f < DROP ? 3 : undefined,
      tilt: f >= RIP - 3 && f < RIP ? 4 * ss(f, RIP - 3, RIP) : f >= RIP ? -7 * (1 - ss(f, RIP + 4, RIP + 10)) : 0,
    }, f < RIP - 6 ? [0, 1] : turnTo([0, 1], [-0.7, 0.7], ss(f, RIP - 6, RIP - 2)));
    return;
  }
  // down the front steps toward the lens, into the workshop, both hands steadying the chair while Tesla nails it
  const d = dist(f), a = along(d), arrived = f >= ARRIVE - 2;
  const g = gait(dist, LEAVE, f, "run", 2.4);
  const FACE: [number, number] = [-0.55, 0.85]; // at the chair: turned 3/4 toward the lens, the chair on his screen-right
  const dir = f < LEAVE + 6 ? turnTo([-0.7, 0.7], a.h, ss(f, LEAVE, LEAVE + 6)) : f >= ARRIVE - 6 ? turnTo(a.h, FACE, ss(f, ARRIVE - 6, ARRIVE + 2)) : a.h;
  const hold = ss(f, ARRIVE - 2, ARRIVE + 3);
  // he helps: both hands steadying the chair, braced against each blow (a 2 f jolt + settle on every strike after he arrives)
  const jolt = [...STRIKES, ...ED_STRIKES].reduce((m, s) => (f >= s && f < s + 6 && s > ARRIVE ? Math.max(m, 1 - (f - s) / 6) : m), 0);
  const hk = edHamK(f), ham = hk >= 0 ? mixA(mir(HAM_REST), mir(HAM_UP), hk) : mixA(mir(HAM_REST), mir(HAM_DOWN), -hk);
  const arms: FrontOpts["arms"] = arrived ? { r: mixA({ ...DROP_R, hold: "hammer" }, ham, hold), l: mixA(FIST_L, HOLD_R2, hold) } : f >= ARRIVE - 6 ? { r: { ...DROP_R, hold: "hammer" } } : undefined;
  put(out, cam, t, EDISON, "edison", 1, SQ[0] + a.p[0], a.p[1], SQ[2] + a.p[2], {
    expr: arrived ? "smile_closed" : "smug", swaps: [(ARRIVE - 1) / 30], arms, crouch: (0.25 + 0.08 * jolt) * hold || undefined, tilt: -5 * hold + 3 * jolt,
    ...(arrived && hold > 0.5 ? {} : { mode: g.mode, phase: g.phase, stride: g.stride }),
  }, dir);
};

/** Tesla builds the chair (user r2 pick): hammers the arm; lift 6 f, strike 2 f, a recoil bounce; the last nail on "built" */
// Tesla is screen-right of the chair: the hammer is in his screen-LEFT hand, striking toward the chair arm between them
const HAM_UP = A([-0.48, -0.2], [-0.34, -0.72], "hammer"), HAM_DOWN = A([-0.5, 0.22], [-0.66, 0.5], "hammer"), HAM_REST = A([-0.48, 0.1], [-0.6, 0.3], "hammer");
const hammerK = (f: number) => { // 0 rest, 1 up, -1 struck
  for (const s of STRIKES) { if (f >= s - 8 && f < s - 2) return ss(f, s - 8, s - 2); if (f >= s - 2 && f < s) return 1 - 2 * ss(f, s - 2, s); if (f >= s && f < s + 5) return -1 + 0.8 * ss(f, s, s + 5); }
  return 0;
};
const teslaBuilds = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const k = hammerK(f), r = k >= 0 ? mixA(HAM_REST, HAM_UP, k) : mixA(HAM_REST, HAM_DOWN, -k);
  // beside the chair on its far side, turned 3/4 to the lens, the hammer arm (screen-left) over the chair arm
  put(out, cam, t, TESLA, "teslaC", 3, SQ[0] + SHOP_CHAIR[0] + 0.05, 0, SQ[2] + SHOP_CHAIR[2] + 0.72, {
    expr: "smile_closed", arms: { r: A([0.42, 0.36], [0.4, 0.74], "open"), l: r }, tilt: k < 0 ? -3 * -k : 2 * k,
  }, [-0.55, -0.83]);
};

/** the bored crowd: facing the stage (user r2), side by side across the view, a lane open at x ~0.3 for the crane */
const SPOTS: Record<string, [number, number, [number, number]]> = {
  yawner: [-2.4, 3.1, [0.25, -1]], reader: [-1.0, 3.6, [0.15, -1]], watch: [1.7, 3.5, [-0.1, -1]], lady: [-1.7, 4.9, [0.2, -1]], newsboy: [-3.0, 4.6, [0.3, -1]],
};
const APPLE0: [number, number] = [2.0, 2.2], APPLE_V = 0.05; // the apple eater strolls past between the crowd and the stage, toward -x
const crowd = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const P = (r: CrowdRole, i: number, o: Parameters<typeof put>[9]) => { const [x, z, d] = SPOTS[r]; put(out, cam, t, crowdOutfit(r), "crowd" + r, 10 + i, SQ[0] + x, 0, SQ[2] + z, o, d); };
  const yawn = f >= 470 && f < 492; // staggered 2-5 f off the watch check, both while the lens is on them
  P("yawner", 0, { expr: yawn ? "yawn" : "neutral", swaps: [470 / 30, 492 / 30], arms: { r: mixA(A([0.4, 0.4], [0.36, 0.76], "open"), A([0.3, 0.3], [0.1, -0.12], "palm"), ss(f, 468, 473) * (1 - ss(f, 490, 496))) } });
  P("reader", 1, { expr: "neutral", arms: { l: A([-0.36, 0.32], [-0.3, 0.52], "fist"), r: A([0.36, 0.32], [0.04, 0.52], "news") }, headTilt: 4 });
  const wk = ss(f, 473, 478) * (1 - ss(f, 496, 502));
  P("watch", 2, { expr: wk > 0.5 ? "annoyed" : "neutral", swaps: [476 / 30], arms: { r: mixA(A([0.4, 0.4], [0.36, 0.78], "open"), A([0.38, 0.32], [0.22, 0.48], "pwatch"), wk) } });
  P("lady", 3, { expr: "sad" });
  P("newsboy", 4, { expr: "neutral", arms: { r: A([0.42, 0.1], [0.5, -0.3], "news") } });
  const ad = (g: number) => Math.max(0, g - 360) * APPLE_V, g = gait(ad, 360, f, "stroll", 1.5);
  put(out, cam, t, crowdOutfit("apple"), "crowdapple", 16, SQ[0] + APPLE0[0] - ad(f), 0, SQ[2] + APPLE0[1], { expr: "lick", arms: { r: A([0.38, 0.3], [0.2, -0.04], "apple") }, mode: g.mode, phase: g.phase, stride: g.stride }, [-1, 0]);
};

/** a soft puff card (smoke / wood dust) growing and fading over n frames */
const puff = (key: string, p: V3, g: number, n: number, col: string, a0: number, w0: number, w1: number, rise: number): FxPlace | null => {
  if (g < 0 || g >= n) return null;
  const k = g / n, a = a0 * (1 - k) ** 1.4, w = w0 + (w1 - w0) * Math.sqrt(k), q = Math.round(k * 12);
  return { key: `${key}|${q}`, cw: 256, ch: 256, draw: (pn) => { for (const [dx, dy, r] of [[-38, 14, 62], [30, 22, 54], [0, -18, 70], [-12, 40, 46], [42, -10, 40]] as const) pn.ell(128 + dx, 128 + dy, r, r * 0.86, col.replace("A)", `${(a * 0.55).toFixed(3)})`), 0); }, x: p[0], y: p[1] + rise * k, z: p[2], w, h: w };
};
const fxC = (f: number): FxPlace[] => {
  const o: (FxPlace | null)[] = [];
  for (let i = 0; i < 9; i++) o.push(puff(`dsmoke|${i}`, [seatC[0] + 0.05 * Math.sin(i * 2.1), 2.35, seatC[2] + 0.2], f - (RIP + 2) - 9 * i, 32, "rgba(110,106,118,A)", 0.85, 0.14, 0.55, 0.8)); // the scorched dummy smokes
  const ch = W(SHOP_CHAIR);
  STRIKES.forEach((s, i) => o.push(puff(`chips|${i}`, [ch[0] - 0.05, 0.92, ch[2] + 0.38], f - s, 10, "rgba(214,182,140,A)", 0.9, 0.08, 0.3, 0.12))); // wood dust on each strike
  ED_STRIKES.forEach((s, i) => o.push(puff(`edchips|${i}`, [ch[0] - 0.05, 0.92, ch[2] - 0.38], f - s, 10, "rgba(214,182,140,A)", 0.9, 0.08, 0.3, 0.12))); // + Edison's
  return o.filter((x): x is FxPlace => !!x);
};

/** the dummy seated the approved take-A way (engine `chair` pose, card over the seat a little forward, `pull` in front of
 *  the arms + rail); the test chair is the chamber chair at 0.86 scale, so the seat is 0.86 x as high. No pull while the
 *  sheet covers him (the homothety would bring the card out through the cloth); the picture is the same either way */
const DUMMY_SIT = { ...DUMMY_POSE, seat: 0.98 * 0.86, chair: 1 };
export const stageC = (out: Stage, cam: CamInfo, f: number, t: number) => {
  edisonC(out, cam, f, t);
  put(out, cam, t, DUMMY, "dummy", 2, seatC[0], seatC[1], seatC[2] + 0.14, { ...DUMMY_SIT, pull: f >= RIP + 2 ? 0.4 : undefined }, [0, 1]);
  teslaBuilds(out, cam, f, t);
  crowd(out, cam, f, t);
  out.fx.push(...fxC(f));
};
