// V-2 ride — the cast + effects on stage, BLOCKOUT of out/rocket/plan/PLAN_v1.md (all mine, for the user's verdict).
// One action per line, talking = the user's VO (speech: voice frames = picture frames). Hitler's g-face (section 3 of the
// plan) is the engine's opt-in Face3D hook: gface = [sag, red, ripple amp, ripple phase, lid, pupil drift, goggles, helmet,
// mask torn] (props3d.ts face3d draws it). Full-frame covers (smoke, dirt, cloud, fireball, binocular glass) sit 0.6 m in
// front of the lens over the 8 f dissolves, so the eye never searches across a join.
import * as THREE from "three";
import { beginStage, put, putSide, gait, turnTo, Stage, CamInfo, FxPlace, Opt, SU, take as startle, spring, backOut, laughMicro } from "../../engine/act";
import { fit, detour, radiusOf, type Solid } from "../../engine/contact";
import type { Pen, FrontOpts, SideOpts, Outfit, ArmPose } from "../../engine/toon";
import { SKINS } from "../../engine/toon";
import { FPS } from "../../engine/math";
import { shotOf, camAt } from "./story";
import { sidePts, handAt, SHOVE, walkAt, walkD, GRAB, CH_FACE0, IGNITE, LIFT, liftAt, CLIMB_D, lighterAt, lighterDist, LIGHTER, flightAt, campChurch, chDist, CH_DIR, CH_GO, CH_FACE, RADIO, flyRoll, rollOf, CH, GA_END, GB_END, DOT_N, genRun, genAt, W, B, ss, churchRun, churchDist, RUN_END, hitlerFly, flareAt, HIT_CITY, fired0, fired1, seatLaunch, pt, SEAT_FWD, farmV2, CRATER, LAND, IMPACT, farmFall, seatSky, tumbleAt, tipAt, blowAt, rideY, PAD_Y, Place, DIVE } from "./moves";
import { DECK_Y, TOWER_X, seatW } from "./launch";
import { rideLaunchM, rideSkyM } from "./moves";
import { HITLER_R, CHURCHILL_R, GENERAL_A_R, GENERAL_B_R } from "./people";
import { HITLER_CAP, GENERAL, soldier } from "../ghost/people";
import { HITLER_AT, CAMP_SOLIDS } from "./camp";
import { BOMBS, leadAt, planeAt, S2, RUNNERS, runnerAt, runDist } from "./s2";
import { S3, H3, H3_DIR, bk, PAD_A, PAD_B, rocketA, rocketB, FARMER, HIT_F, farmRocket, S4, h4At, h4Dist, h4Dir, finAt, H4_SPOT, H4_TOB, LAUNCH_SOLIDS } from "./s3";
import { gagSpots } from "./story";
import { groundY } from "./launch";
import { diveFU, rollFall } from "./moves";
import { RH, STICK_L, STICK_R, BUCKLE_L, BUCKLE_R, PINNED_L, PINNED_R, floatArms, maskHands, GOGGLE_R, POINT_WEST, GRAB_FWD, flung, COWER, fistUp, goonArm, binocArm, THUMB_UP, CUP_B, BROW, ARMS_UP, POINT_DOWN, scopeArm, RESTF_L, RESTF_R, A, mixA, mir } from "./poses";
import { placeOf } from "./story";
import { wr, WR_A, WR_B, WR_DOOR, WR_SOLIDS } from "./london2";
/** r17 (#294): the two runs to the door bent round the war room's furniture (engine detour, CORE §5) */
let WR_RUNS: ReturnType<typeof detour>[] | undefined;
const wrRuns = () => (WR_RUNS ??= [WR_A, WR_B].map((M) => detour([[M[0], M[2]], [WR_DOOR[0] + 0.6, WR_DOOR[2] + 0.05], [WR_DOOR[0], WR_DOOR[2]]], WR_SOLIDS)));
type V3 = [number, number, number];
type P2 = [number, number];

const HCAP = { ...HITLER_CAP, sideFace: true, nape: 6 /* r24: short back-and-sides under the cap (take 4's black disc) */, hand: SKINS[1], ww2: { ...HITLER_CAP.ww2, sam: "#5a3820", samCross: false } };
const HRIDE = HITLER_R;
/** his head height in metres, and where the seated card stands in the seat frame (hips on the pan, soles on the footrest) */
const HHM = RH.HH * SU, SEAT_K = 0.9, CARD_SEAT: V3 = [0, -SEAT_K * HHM + 0.02, 0.07];
/** + roll on a card turns its top to screen-left (world.ts rotation.z); the ride's tip-over shows as this roll */
const ROLL_SIGN = 1;
const say = (f: number, a: number, b: number): [number, number, number] | undefined => (f >= a - 1 && f < b + 1 ? [a, b, 0] : undefined);
const to = (a: P2, b: P2): P2 => { const d: P2 = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
const hsh = (i: number) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 20) => Math.round(v * n) / n;
/** the g-face numbers (see the header) */
const gf = (o: Partial<{ sag: number; red: number; rip: number; rph: number; lid: number; drift: number; gog: number; helm: number; torn: number; purple: number; suck: number; roll: number }>) =>
  [o.sag ?? 0, o.red ?? 0, o.rip ?? 0, o.rph ?? 0, o.lid ?? 0, o.drift ?? 0, o.gog ?? 0, o.helm ?? 1, o.torn ?? 0, o.purple ?? 0, o.suck ?? 0, o.roll ?? 0].map((v) => Math.round(v * 100) / 100);

// ---------------- effect drawings ----------------
const radial = (stops: [number, string][]) => (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (const [k, c] of stops) gr.addColorStop(k, c); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); };
const FIRE = radial([[0, "rgba(255,250,220,1)"], [0.3, "rgba(255,200,90,0.9)"], [0.65, "rgba(255,120,40,0.45)"], [1, "rgba(255,80,20,0)"]]);
const PUFF = (c: string) => (p: Pen) => { const g = p.g; for (let i = 0; i < 9; i++) { const x = 70 + 116 * hsh(i * 3 + 1), y = 70 + 116 * hsh(i * 7 + 2), r = 40 + 40 * hsh(i * 11 + 3), gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); } };
const DIRT2 = PUFF("rgba(120,90,66,0.45)");
/** r13: a fireball that keeps its colour (r12's additive glow washed the whole frame pink) */
const FIREBALL = PUFF("rgba(255,138,36,0.95)"), FIRECORE = PUFF("rgba(255,226,110,0.95)");
const FIN = (p: Pen) => { p.poly([[70, 40], [190, 120], [200, 220], [80, 200]], "#5a5a3a", 7); p.poly([[70, 40], [110, 64], [118, 205], [80, 200]], "#3e3e28", 0); };
const SMOKE = PUFF("rgba(170,166,170,0.75)"), STEAM = PUFF("rgba(250,252,255,0.8)"), DIRT = PUFF("rgba(120,90,66,0.9)"), BLACKSMOKE = PUFF("rgba(60,56,62,0.7)");
/** r16 (#279): a 4-point star glint (white core, warm cross rays) */
const STAR = (p: Pen) => { const g = p.g, gr = g.createRadialGradient(128, 128, 0, 128, 128, 60); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,244,200,0.8)"); gr.addColorStop(1, "rgba(255,230,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (const [w, h] of [[10, 250], [250, 10], [6, 150], [150, 6]]) { const lg = g.createRadialGradient(128, 128, 0, 128, 128, Math.max(w, h) / 2); lg.addColorStop(0, "rgba(255,250,230,0.95)"); lg.addColorStop(1, "rgba(255,230,170,0)"); g.fillStyle = lg; g.save(); g.translate(128, 128); if (w === 6 || h === 6) g.rotate(Math.PI / 4); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); } };
const DOT = radial([[0, "rgba(255,255,255,1)"], [0.4, "rgba(255,255,255,0.7)"], [1, "rgba(255,255,255,0)"]]);
/** additive light (fire, flares, sparks): keys start with "glowHalo" / "spark" so world.ts adds them */
const glowAt = (out: Stage, key: string, p: V3, w: number, draw = FIRE) => out.fx.push({ key: "glowHalo|" + key, cw: 256, ch: 256, draw, x: p[0], y: p[1], z: p[2], w, h: w, soft: true });
const puffAt = (out: Stage, key: string, draw: (p: Pen) => void, p: V3, w: number, rot = 0) => out.fx.push({ key: "puff|" + key, cw: 256, ch: 256, draw, x: p[0], y: p[1], z: p[2], w, h: w, soft: true, rot });

// ---------------- the takes ----------------
/** seated on top of the bundle: the card stands along the seat's up (its roll) and faces the seat's forward (the noses) */
const sitHitler = (out: Stage, cam: CamInfo, t: number, place: Place, M: THREE.Matrix4, _roll: number, op: Opt, off: V3 = [0, 0, 0]) => {
  const p = W(place, pt(M, CARD_SEAT[0] + off[0], CARD_SEAT[1] + off[1], CARD_SEAT[2] + off[2])) /* r21: off = a seat-frame shift (the dive's float + wind) */, fw = new THREE.Vector3(0, 0, 1).transformDirection(M), h = Math.hypot(fw.x, fw.z);
  const roll = rollOf(M, cam.right, new THREE.Vector3(0, 1, 0));
  put(out, cam, t, HRIDE, "Hride", 1, p[0], p[1], p[2], { mode: "sit", seat: SEAT_K, noBlob: true, roll, ...op }, h > 0.2 ? [fw.x / h, fw.z / h] : SEAT_FWD);
};
/** r23 (#347 "strap bugs"): above ~25 deg world.ts leans his card back about its feet, so with the lens high in front his head
 *  went behind the 3D shoulder straps + head plate and they drew across his face. Pull the card toward the lens by how far the
 *  lean moved his head back (same picture, nearer depth); only from his front (from behind the seat back must stay in front) */
const leanPull = (cam: CamInfo, M: THREE.Matrix4) => {
  const p = W("launch", pt(M, CARD_SEAT[0], CARD_SEAT[1], CARD_SEAT[2])), el = Math.atan2(cam.pos.y - (p[1] + 1.1), Math.hypot(cam.pos.x - p[0], cam.pos.z - p[2]));
  const lean = Math.max(0, el - 0.436) * ((Math.PI / 2) / (Math.PI / 2 - 0.436)), fw = new THREE.Vector3(0, 0, 1).transformDirection(M), to = new THREE.Vector3(cam.pos.x - p[0], 0, cam.pos.z - p[2]).normalize();
  const front = ss((fw.x * to.x + fw.z * to.z) / (Math.hypot(fw.x, fw.z) || 1), -0.45, 0.05); /* v2 (verifier: the seat back covered his face at 884-890 as the lens swung to his side) */
  return lean > 0 ? front * (3 * HHM * Math.sin(lean) + 0.25) : 0; };
/** the ride's gearing between frames: helmet always, goggles up until 862 then down, mask at the chest until 871 */
const rideFace = (f: number, extra: Parameters<typeof gf>[0] = {}) => gf({ gog: f < 846 || (f >= 1196 && f < 1380 /* r20: up through the blackout + the wake (his eyes act) */) ? 1 : 2, helm: 1, ...extra }); // S8/S9: goggles up so his eyes act the oxygen loss

/** a place's solids in world metres (contact.ts fit works in world space) */
const wS = (p: Place, S: Solid[]): Solid[] => S.map((q) => ({ ...q, c: W(p, q.c) }));
/** feet height on the set (the anti-clip solver's support pass: never sunk into the parade square / the lane) */
export const feetY = (cam: Pick<CamInfo, "pos" | "right">, p: Place, S: Solid[], v: V3) => fit(cam as CamInfo, ...W(p, v), {}, wS(p, S)).y - W(p, v)[1] + v[1];
/** his card's roll in the climb (+ = top to screen-left): the body rides the rockets tipped forward along the climb */
export const hookRoll = (f: number) => -0.22 * ss(f, LIFT, LIFT + 6);
/** his feet (camp-local) at f: standing on the parade square, then the flight (climb, over Churchill, the swoop) */
export const hookFeet = (cam: Pick<CamInfo, "pos" | "right">, f: number): V3 => { const w = walkAt(f), m: V3 = [HITLER_AT[0] + w[0], 0, HITLER_AT[2] + w[2]], y = feetY(cam, "camp", CAMP_SOLIDS, m), up = flightAt(f); return [m[0] + up[0], y + up[1], m[2] + up[2]]; };
/** his tip on screen in the flight (+ = top to screen-left): leaning the way he flies across the frame */
export const hookFlyRoll = (cam: Pick<CamInfo, "right">, f: number) => { const n = flightAt(f + 1), c0 = flightAt(f), dv: V3 = [n[0] - c0[0], n[1] - c0[1], n[2] - c0[2]], dl = Math.hypot(...dv) || 1;
  const rl = Math.hypot(cam.right.x, cam.right.z) || 1; return -0.7 * ((dv[0] * cam.right.x + dv[2] * cam.right.z) / rl / dl); };
/** #267 his hips on the tipped flying card (the fan was placed at the untipped hip: rockets and him looked unconnected) */
export const hookHip = (cam: Pick<CamInfo, "pos" | "right">, f: number): V3 => hipOf(hookFeet(cam, f), hookFlyRoll(cam, f), cam as CamInfo);
/** his seat on the profile card (camp-local metres), turned with the card's roll about the soles */
export const buttW = (cam: Pick<CamInfo, "pos" | "right">, f = 0): V3 => { const p = sidePts(RH.HH).butt, R = cam.right, l = Math.hypot(R.x, R.z) || 1, r = hookRoll(f), F = hookFeet(cam, f);
  const dx = (p[0] - 300) * SU, dy = (975 - p[1]) * SU, x = dx * Math.cos(r) - dy * Math.sin(r), y = dx * Math.sin(r) + dy * Math.cos(r);
  return [F[0] + (R.x / l) * x, F[1] + y, F[2] + (R.z / l) * x]; };
const STAGE: Record<number, (out: Stage, cam: CamInfo, f: number, t: number, id: number) => void> = {
  // 1 hook r2 (notes #235-#238): the camp. He stays SIDE-ON the whole time (#238: he must not face the lens), bent at the
  // hips, and stuffs the rockets into the seat of his trousers by the handful: both fists dip into the crate behind him, swing
  // the fistful up over his hip, wind up and ram it in (each ram jolts him); then a smug look while a soldier walks up from
  // behind him with a torch, crouches and lights the fuses; on "launched" he shoots off up a ~50 deg climb.
  1: (out, cam, f, t) => {
    const P = (v: V3) => W("camp", v), lifted = f >= LIFT, F = hookFeet(cam, f);
    const HHd = RH.HH, hd = handAt(f, HHd), jolt = hd.ram >= 0 && hd.ram < 12 ? startle(hd.ram) : 0;
    if (!lifted) { // strain while stuffing, a smug look when it's done, eyes popping when the fuses catch
      // #261: he walks up to the crate (the push card's stepping legs, phase from metres walked), bends down onto the whole
      // bundle, grabs it, swings it up and round over his hip and rams all 50 in at once
      const expr = f < 36 ? "sly" : f < SHOVE[0] + 4 ? "strain" : f < IGNITE + 1 ? "sly" : "shock", brace = ss(f, IGNITE, LIFT);
      const lean = 10 + 26 * ss(f, 28, 38) - 12 * ss(f, GRAB + 1, 51) - 9 * Math.min(1, jolt) + 8 * brace;
      putSide(out, cam, t, HCAP, "hitler", 1, ...P(F), { mode: "push", pose: 1, phase: walkD(f) / 1.12, leanDeg: lean, hand: hd.h, expr, talk: -1 } as SideOpts & { mirror?: boolean },
        [36 / FPS, (SHOVE[0] + 4) / FPS, (IGNITE + 1) / FPS]);
    } else { // #260/#259: in the air he flies on the approved turning card (his real face from any side), heading where he
      // flies, tipped into the flight on screen; the swap from the profile card hides under the ignition flash
      const g = f - LIFT, n = flightAt(f + 1), c0 = flightAt(f), dv: V3 = [n[0] - c0[0], n[1] - c0[1], n[2] - c0[2]], hl = Math.hypot(dv[0], dv[2]) || 1;
      const roll = hookFlyRoll(cam, f), fl = Math.sin(f * 0.7), fl2 = Math.sin(f * 0.7 + 1.7), grab = ss(f, 104, 114);
      const FLAIL = { l: A([-0.6, -0.2], [-0.62 + 0.08 * fl, -0.95 - 0.08 * fl], "open"), r: A([0.6, -0.2], [0.62 - 0.08 * fl2, -0.95 + 0.08 * fl2], "open") };
      const GRAB = { l: A([-0.46, 0.0], [-0.72 + 0.05 * fl, -0.2], "grab"), r: A([0.46, 0.0], [0.72 - 0.05 * fl2, -0.2], "grab") };
      put(out, cam, t, HCAP, "hitler", 1, ...P(F), { mode: "fall", fallArms: true, expr: g < 8 ? "shock" : "evil", noBlob: true, roll, arms: { l: mixA(FLAIL.l, GRAB.l, grab), r: mixA(FLAIL.r, GRAB.r, grab) } },
        (() => { const tl = [cam.pos.x - W("camp", F)[0], cam.pos.z - W("camp", F)[2]], tn = Math.hypot(tl[0], tl[1]) || 1, x = dv[0] / hl + 0.9 * tl[0] / tn, z = dv[2] / hl + 0.9 * tl[1] / tn, n2 = Math.hypot(x, z) || 1;
          return [x / n2, z / n2] as [number, number]; })()); // cheated toward the lens so his face reads (flying away he showed the back of his head)
      if (g < 4) glowAt(out, "liftFlash", P([F[0], F[1] + 0.75, F[2]]), 2.6 * (1 - g / 4) + 0.6);
    }
    // the fuses: spitting sparks from ignition, a flame + spark stream out of the nozzles (behind him, down the climb) once lifted
    const dirAt = (g: number): V3 => { const a = flightAt(g), b = flightAt(g + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l]; };
    const hipAt = (g: number): V3 => hookHip(cam, g); // #267: the hips on the TIPPED card (the fan, flame + smoke all start there)
    const bt = lifted ? hipAt(f) : buttW(cam, f), rl0 = Math.hypot(cam.right.x, cam.right.z) || 1, D: V3 = lifted ? dirAt(f) : [cam.right.x / rl0, 0, cam.right.z / rl0];
    const noz: V3 = [bt[0] - 0.3 * D[0], bt[1] - 0.3 * D[1], bt[2] - 0.3 * D[2]];
    if (!lifted && f >= IGNITE) for (let i = 0; i < 8; i++) { const r = hsh(f * 7 + i); glowAt(out, `sp${i % 3}`, P([noz[0] + (hsh(i + f) - 0.5) * 0.25, noz[1] + 0.25 * (hsh(i * 3 + f) - 0.5), noz[2] - 0.3 * r]), 0.07 + 0.09 * (1 - r)); }
    if (lifted) {
      const g = f - LIFT;
      for (let i = 0; i < 10; i++) { const r = hsh(f * 13 + i), d = 0.2 + 2.4 * r; glowAt(out, `sp${i % 3}`, P([noz[0] - d * D[0] + (hsh(i + f) - 0.5) * 0.35, noz[1] - d * D[1] + (hsh(i * 5 + f) - 0.5) * 0.35, noz[2] - d * D[2]]), 0.12 + 0.18 * (1 - r)); }
      glowAt(out, "liftFlame", P([noz[0] - 0.35 * D[0], noz[1] - 0.35 * D[1], noz[2] - 0.35 * D[2]]), 0.9 + 0.15 * Math.sin(f * 1.4));
      // the smoke trail hangs in the air along the climb (each puff born at his nozzles, growing as it ages)
      for (let i = 0; i < 7; i++) { const age = (((f - LIFT + i * 4) % 28) + 28) % 28, born = f - age; if (born < LIFT) continue; const q = hipAt(born), d = dirAt(born);
        puffAt(out, `lsm${i}`, SMOKE, P([q[0] - 0.7 * d[0], q[1] - 0.7 * d[1], q[2] - 0.7 * d[2]]), 0.5 + 0.09 * age, i); }
      if (g < 24) for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, d = 0.6 + 3.5 * ss(g, 0, 24); puffAt(out, `dust${i}`, DIRT2, P([Math.cos(a) * d, 0.3, Math.sin(a) * d]), 0.9 + 1.4 * ss(g, 0, 24), i); }
    }
    // the soldier with the torch (#238: someone comes from behind him and lights the rockets): waits behind him holding it up,
    // walks up to his rear, turns to the fan, crouches and reaches the torch to the fuses; the burst makes him jerk back and
    // shield his face, then he ducks at the lift-off. He stays where he stopped (a stop is a freeze, never a moonwalk back)
    { const lp = lighterAt(f), ly = feetY(cam, "camp", CAMP_SOLIDS, lp), L = LIGHTER, walkDir = to([L.a[0], L.a[2]], [L.b[0], L.b[2]]);
      const turn = ss(f, L.walk[1] - 4, L.walk[1] + 5), reach = ss(f, 57, IGNITE) * (1 - 0.6 * ss(f, IGNITE + 1, IGNITE + 6)), jerk = f >= IGNITE + 1 ? startle(f - IGNITE - 1) : 0, duck = ss(f, LIFT, LIFT + 8);
      const UP = A([0.34, 0.28], [0.4, -0.12], "torch"), IN = A([0.52, 0.2], [0.86, 0.62], "torch"), SHIELD = A([-0.42, 0.02], [-0.36, -0.5], "open") /* a flinching hand up beside the head (over the face it read as a black blindfold) */;
      put(out, cam, t, soldier(1), "lighter", 14, ...P([lp[0], ly, lp[2]]), { ...gait(lighterDist, L.walk[0] - 1, f, "march", 1.4), expr: f < IGNITE + 1 ? "nervous" : "shock",
        crouch: 0.9 * reach + 0.25 * jerk + 0.5 * duck, tilt: -6 * reach + 4 * jerk, headUp: -0.03 * jerk,
        arms: { l: mixA(RESTF_L, SHIELD, ss(f, IGNITE + 2, IGNITE + 7)), r: mixA(UP, IN, reach) }, swaps: [(IGNITE + 1) / FPS] }, turnTo(walkDir, [-0.55, 0.84], turn)); // stops 3/4 to the fan: turned further, the helmet slid over his eyes
      if (f >= IGNITE - 2 && f < IGNITE + 2) glowAt(out, "touch", P(noz), 0.35); }
    // #259 Churchill in the camp, off to the right: gooning at the launch through his binoculars, lowers them in shock as
    // Hitler swoops round behind him, and runs for it toward the camp (and the lens), hands up, Hitler on his tail
    // #262: he goons back at the launch (facing it), lowers the binoculars as Hitler climbs at him, turns (through the lens
    // side, the face reads) and runs away the SAME way Hitler flies, Hitler diving onto his back from behind
    { const c = campChurch(f), cy = feetY(cam, "camp", CAMP_SOLIDS, c), binC = 1 - ss(f, 84, 90), panic = ss(f, CH_GO - 6, CH_GO + 4), w = Math.sin(f * 0.9), w2 = Math.sin(f * 0.9 + 1.3);
      const PANIC = { l: A([-0.5, -0.28 + 0.06 * w], [-0.62 - 0.05 * w, -0.86 + 0.1 * w], "open"), r: A([0.5, -0.28 + 0.06 * w2], [0.62 + 0.05 * w2, -0.86 + 0.1 * w2], "open") };
      put(out, cam, t, CHURCHILL_R, "church", 2, ...P([c[0], cy, c[2]]), { ...gait(chDist, CH_GO - 1, f, "run", 4), expr: f < 88 ? "goon" : "shock",
        arms: { l: mixA(goonArm(f, 0.3), PANIC.l, panic), r: mixA(binocArm(binC), PANIC.r, panic) }, swaps: [88 / FPS] }, turnTo(CH_FACE0, CH_DIR, ss(f, 89, 98))); }
    // the watchers behind him: three soldiers + his general, flinching on every ram, ducking at lift-off (feet on the square)
    const W8 = [[3.6, -2.4, 0], [4.7, -1.2, 1], [2.5, -3.7, 2], [-1.3, -3.4, 3]] as const;
    if (f < LIFT + 14) W8.forEach(([x, z, k]) => { const o = k === 3 ? GENERAL : soldier(k), last = SHOVE.filter((e) => e + k * 2 <= f).pop(), d = last !== undefined ? f - last - k * 2 : 99;
      const flinch = d >= 0 && d < 12 ? startle(d) : 0, duck = ss(f, LIFT + k, LIFT + 8 + k), y = feetY(cam, "camp", CAMP_SOLIDS, [x, 0, z]);
      put(out, cam, t, o, `watch${k}`, 10 + k, ...P([x, y, z]), { expr: duck > 0.1 ? "shock" : k === 3 ? "stern" : k === 1 ? "nervous" : "pained", crouch: 0.1 * flinch + 0.4 * duck, headUp: -0.03 * flinch,
        arms: duck > 0.05 ? { l: mixA(RESTF_L, A([-0.42, -0.25], [-0.2, -0.82], "open"), duck), r: mixA(RESTF_R, A([0.42, -0.25], [0.24, -0.8], "palm"), duck) } : k === 0 ? { l: RESTF_L, r: A([0.3, 0.1], [0.12, -0.45], "palm") } : undefined,
        swaps: [(LIFT + k) / FPS] }, to([x, z], [0, 0])); });
  },
  // 2 S2 (PLAN_v2, #239): the lead B-17's pilot in his cockpit (chewing, eyes ahead, a glance down at "flattening"), then the
  // hits: a 3 f flash, a fireball ~12 f, dirt + debris thrown out, black smoke columns that keep rising; houses fold in set.ts
  2: (out, cam, f, t) => { pilot(out, cam, f, t); impacts(out, f, false); },
  // 20 S2 ground level (#263): townspeople running at the lens down the street, the hits walking down it behind them
  20: (out, cam, f, t) => { civilians(out, cam, f, t); impacts(out, f, false, 0.35); },
  // 3 the same town by night (the dissolve on "night"): every hit a burning ruin, smoke over the fires
  3: (out, cam, f) => impacts(out, f, true),
  // 4 S3 (PLAN_v2, #240): Hitler at his firing desk glares, presses the big red button on "fires"; behind him both V-2s light
  // and lift; B climbs and bursts on "blowing up" (2 f pop, 8 f hold, 20 f cool to brown smoke, fins tumbling out); A tips
  // over, its flame sputters out, it falls
  4: (out, cam, f, t) => {
    const P = (v: V3) => W("launch", v), y = groundY(H3[0], H3[2]) + 0.06, press = ss(f, S3.PRESS - 6, S3.PRESS) * (1 - 0.4 * ss(f, S3.PRESS + 4, S3.PRESS + 14));
    // the button is screen-left in front of him at desk height: his near hand hovers over it, then jabs down (above the desk top, so it reads)
    // #271: the reach goes to whichever side of him the button is on screen (the desk is mirrored so it sits behind his card)
    const btn = W("launch", bk(0.24, 0.95, 0.5)), hp = P([H3[0], 0, H3[2]]), sx = Math.sign((btn[0] - hp[0]) * cam.right.x + (btn[2] - hp[2]) * cam.right.z) || 1;
    const hover = A([0.62 * sx, 0.1], [1.18 * sx, 0.28], "point"), down = A([0.66 * sx, 0.22], [1.3 * sx, 0.56], "point") /* r2: lands ON the button (the r1 pose stopped a hand short) */, turn = ss(f, S3.LIFT + 2, S3.LIFT + 12);
    put(out, cam, t, HCAP, "h3", 1, ...P([H3[0], y, H3[2]]), { expr: f < S3.PRESS ? "angry" : f < S3.BURST + 4 ? "evil" : "shock", crouch: 0.08 * press, headUp: -0.04 * (1 - turn) + 0.04 * turn /* eyes down on the button, then up at the window */,
      arms: sx > 0 ? { l: RESTF_L, r: mixA(hover, down, press) } : { l: mixA(hover, down, press), r: RESTF_R }, swaps: [S3.PRESS / FPS, (S3.BURST + 4) / FPS] }, H3_DIR); // #271: he faces his desk + the window (the rockets are out there now, no turn)
    for (const [k, pad, pos] of [[0, PAD_A, rocketA(f).p], [1, PAD_B, rocketB(f)]] as [number, V3, V3][]) {
      const lit = f >= S3.IGN + k * 3, flying = k === 1 ? f < S3.BURST : f < S3.FARM; // #272: A flies on, off course
      if (lit && f < S3.LIFT + 30) for (let i = 0; i < 5; i++) { const a = i * 1.26 + k, g = f - S3.IGN, rr = 2 + 7 * ss(g, 0, 30); puffAt(out, `pad${k}${i}`, SMOKE, P([pad[0] + Math.cos(a) * rr, 1.2 + 0.6 * i, pad[2] + Math.sin(a) * rr]), 4 + 6 * ss(g, 0, 30), i); }
      if (lit && flying) { const dA = k === 0 ? rocketA(f).dir : ([0, 1, 0] as V3); glowAt(out, `ex${k}`, P([pos[0] - dA[0], pos[1] - dA[1], pos[2] - dA[2]]), 3.2 + 0.4 * Math.sin(f * 1.7 + k)); for (let i = 0; i < 6; i++) { const q = k === 1 ? rocketB(f - 3 - i * 3) : rocketA(f - 3 - i * 3).p; puffAt(out, `tr${k}${i}`, STEAM, P([q[0], q[1] - 1.5, q[2]]), 2 + i * 0.9, i); } } }
    if (f >= S3.BURST) { const g = f - S3.BURST, c = rocketB(S3.BURST), C: V3 = [c[0], c[1] + 7, c[2]], grow = ss(g, 0, 4), cool = ss(g, 8, 22);
      if (g < 2) glowAt(out, "bflash", P(C), 4 * (1 - g / 2) + 3); // a 2 f pop, small enough to keep the sky
      if (g < 22) { for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3, r = 2.6 * grow; puffAt(out, `bfo${i}`, FIREBALL, P([C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r * 0.8 + 0.1 * g, C[2]]), (5 + 3 * grow) * (1 - 0.5 * cool), i); }
        puffAt(out, "bfy", FIRECORE, P([C[0], C[1] + 0.1 * g, C[2]]), Math.max(0.01, 6 * grow * (1 - cool)), 1); }
      if (g >= 5) for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 3 + 2.5 * ss(g, 5, 30); puffAt(out, `bsk${i}`, BLACKSMOKE, P([C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r * 0.8 + 0.12 * (g - 5), C[2] + 0.5]), 4 + 5 * ss(g, 5, 34), i); }
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.5, v = 0.45 + 0.2 * (i % 3); out.fx.push({ key: "debris", cw: 256, ch: 256, draw: DEBRIS, x: P(C)[0] + Math.cos(a) * v * g, y: P(C)[1] + Math.sin(a) * v * g - 0.03 * g * g, z: P(C)[2], w: 1.0, h: 1.0, rot: g * 0.3 + i }); }
      // the hero fin: it tumbles out of the fireball on a burning streak and falls onto rocket A (the eye follows it there)
      if (false) { const F = finAt(f); out.fx.push({ key: "fin", cw: 256, ch: 256, draw: FIN, x: P(F.p)[0], y: P(F.p)[1], z: P(F.p)[2], w: 3.4, h: 3.4, rot: F.spin });
        glowAt(out, "finFire", P(F.p), 2.2 + 0.3 * Math.sin(f * 1.3));
        for (let i = 1; i < 6; i++) { if (f - 2 * i <= S3.BURST) break; const q = finAt(f - 2 * i).p; puffAt(out, `fsk${i}`, BLACKSMOKE, P(q), 0.8 + 0.45 * i, i); } } }
  },
  // 5 S3 on the farm: the farmer bent over his cabbages; a whistle, he looks up; rocket A slams nose-first into the soil a metre
  // from him WITHOUT bursting (dirt spray, clods, the field shakes); he jumps, frozen in shock, hat jolted
  5: (out, cam, f, t) => {
    // #273: he works along the row, bent over, cutting cabbages and tossing them back into the basket his wife carries a pace
    // behind him (both true profile cards walking screen-right across the rows); the rocket slams in 8 m behind them on
    // "farms": both jolt, his hat pops off, the cabbage in his hand flies, two jump out of her basket; then they freeze, eyes popping
    const P = (v: V3) => W("farm", v), g = f - S3.HIT, hit = g >= 0, jolt = hit && g < 14 ? startle(g) : 0, hatUp = hit && g < 20 ? Math.sin((g / 20) * Math.PI) : 0, HHd = RH.HH;
    const CYC = 28, u = hit ? ((S3.HIT - 340) % CYC) / CYC : ((f - 340) % CYC) / CYC, cyc = Math.floor(((hit ? S3.HIT : f) - 340) / CYC);
    const KEYS: [number, number, number][] = [[0, 0.6, 1.6], [0.3, 0.95, 0.45], [0.55, 0.5, 2.0], [0.72, -0.35, 2.5], [1, 0.6, 1.6]];
    const kf = (x: number): [number, number] => { let i = 0; while (i < KEYS.length - 2 && x >= KEYS[i + 1][0]) i++; const a = KEYS[i], b = KEYS[i + 1], k = ss(x, a[0], b[0]); return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; };
    const step = (c: number, x: number) => 0.4 * (c + ss(x, 0.75, 1)), walkF = (q: number) => { const c = Math.floor((q - 340) / CYC), x = ((q - 340) % CYC) / CYC; return step(c, x); };
    const dist = hit ? walkF(S3.HIT) : walkF(f), [ha, hh] = hit ? [0.5 - 0.2 * ss(g, 0, 4), 2.3] as [number, number] : kf(u), bend = hit ? 0 : ss(u, 0, 0.28) * (1 - ss(u, 0.42, 0.66));
    const distW = (0.4 / CYC) * (Math.min(f, S3.HIT) - 340) /* she strolls on at a steady pace (stepping in place read as stuck) */, FP: V3 = [FARMER[0] + dist, FARMER[1], FARMER[2]], WP: V3 = [FARMER[0] - 1.7 + distW, FARMER[1], FARMER[2] - 0.5];
    putSide(out, cam, t, FARMER_O, "farmer", 31, ...P(FP), { mode: "push", pose: 1, phase: dist / 1.12, leanDeg: 8 + 30 * bend - 8 * jolt, /* r14b: 56 deg folded him flat */ hand: [300 + ha * HHd, 975 - hh * HHd],
      expr: hit ? "shock" : "neutral", talk: hit ? -1 : (Math.sin(f * 0.5) > 0 ? 1 : 0) } as SideOpts & { mirror?: boolean }, [S3.HIT / FPS]);
    putSide(out, cam, t, FARMER_W, "wife", 32, ...P([WP[0], WP[1] + 0.25 * hatUp * 0.6, WP[2]]), { mode: hit ? "stand" : "march", phase: distW / 1.12, stride: 0.5, hold: "basket", up: 0.05 + 0.25 * jolt, expr: hit ? "shock" : "smile_closed" } as SideOpts & { mirror?: boolean }, [S3.HIT / FPS]);
    // the cabbage: in his fist from the cut (u 0.3) to the toss (u 0.72), then an arc back into her basket; after the hit it flies up
    const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, toW = (B: V3, cx: number, cy: number): V3 => [B[0] + (R.x / rl) * (cx - 300) * SU, B[1] + (975 - cy) * SU, B[2] + (R.z / rl) * (cx - 300) * SU];
    const hand = toW(FP, 300 + ha * HHd, 975 - hh * HHd), bask = toW(WP, 300 + 0.75 * HHd, 975 - 2.0 * HHd), CAB = (p2: Pen) => { p2.ell(32, 32, 26, 22, "#7da850", 3); p2.ell(32, 30, 12, 10, "#b6d47a", 0); };
    let cp: V3 | null = null;
    if (!hit && u >= 0.3 && u < 0.72) cp = hand; else if (!hit && u >= 0.72 && u < 0.95) { const k = (u - 0.72) / 0.23; cp = [hand[0] + (bask[0] - hand[0]) * k, hand[1] + (bask[1] - hand[1]) * k + 0.9 * Math.sin(Math.PI * k), hand[2] + (bask[2] - hand[2]) * k]; }
    else if (hit && g < 26 && u >= 0.3 && u < 0.95) cp = [hand[0] + 0.05 * g, hand[1] + 0.22 * g - 0.012 * g * g, hand[2]];
    if (cp) out.fx.push({ key: "cabH", cw: 64, ch: 64, draw: CAB, x: P(cp)[0], y: P(cp)[1], z: P(cp)[2], w: 0.26, h: 0.26, rot: hit ? 0.3 * g : 0 });
    if (hit && g < 26) for (let i = 0; i < 2; i++) out.fx.push({ key: `cabB${i}`, cw: 64, ch: 64, draw: CAB, x: P(bask)[0] + (i ? 0.04 : -0.05) * g, y: P(bask)[1] + 0.2 * g - 0.011 * g * g, z: P(bask)[2], w: 0.24, h: 0.24, rot: (i ? -0.25 : 0.3) * g });
    // his hat pops off the head on the hit and drops back
    if (hit && g < 22) out.fx.push({ key: "fhat", cw: 128, ch: 64, draw: (p2: Pen) => { p2.ell(64, 44, 58, 14, "#5a4a38", 4); p2.poly([[30, 44], [38, 10], [90, 10], [98, 44]], "#5a4a38", 4); }, ...((): { x: number; y: number; z: number } => { const q = P(toW(FP, 300 + 0.15 * HHd, 975 - 3.4 * HHd)); return { x: q[0], y: q[1] + 0.9 * hatUp, z: q[2] }; })(), w: 0.42, h: 0.21, rot: 0.6 * hatUp });
    if (f < S3.HIT) { const r = farmRocket(f).p; for (let i = 0; i < 5; i++) { const q = farmRocket(f - 3 - i * 3).p; puffAt(out, `fr${i}`, SMOKE, P([q[0], q[1], q[2]]), 1.6 + i * 0.8, i); } void r; }
    else { for (let i = 0; i < 5; i++) { const a = i * 1.26, rr = 1 + 3 * ss(g, 0, 16); puffAt(out, `fdirt${i}`, DIRT, P([HIT_F[0] + Math.cos(a) * rr, 0.6 + 1.5 * ss(g, 0, 10) - 0.8 * ss(g, 14, 30), HIT_F[2] + Math.sin(a) * rr * 0.5]), 1.5 + 3 * ss(g, 0, 16), i); }
      if (g < 24) for (let i = 0; i < 8; i++) { const a = i * 0.8, v = 0.08 + 0.05 * (i % 3); out.fx.push({ key: "clod", cw: 256, ch: 256, draw: CLOD, x: P(HIT_F)[0] + Math.cos(a) * v * g, y: Math.max(0.1, 0.4 + 0.22 * g - 0.012 * g * g), z: P(HIT_F)[2] + Math.sin(a) * v * g, w: 0.28, h: 0.28, rot: g * 0.5 }); } }
  },
  // 6 S4 (PLAN_v2, #246): still furious at the desk: fists slam it three times (desk + Hitler jolt, steam off his cap), on
  // "decides" he turns to the ramp and storms out of the sandbags toward the 50-rocket bundle (walk cycle, feet on the ground)
  6: (out, cam, f, t) => {
    // r13 (PLAN_v3, #246): the rage: three fist slams (the mug + phone jump, set.ts), the face red then purple, steam off the cap;
    // on "decides" his eyes slide aside and a grin creeps in; he turns to the door and storms out on the run cycle (feet on the
    // path through the door), brakes on the doorstep, turns back to the lens and thumbs his chest on "himself"
    // r18 (#299): out in the open yard, 11 m in front of the bundle, facing the lens (the bundle behind him): the rage (fists
    // pumping, a stomp on each beat, red then purple, steam), a sly grin on "decides", a thumb jabbed back over his shoulder at
    // the bundle on "ride 50", the thumb at his own chest on "himself", then rubbing his fists on "steer them"
    const P = (v: V3) => W("launch", v), p = H4_SPOT, y = feetY(cam, "launch", LAUNCH_SOLIDS, [p[0], groundY(p[0], p[2]) + 0.06, p[2]]), slam = S4.SLAMS.reduce((m, e) => Math.max(m, f >= e && f - e < 12 ? startle(f - e) : 0), 0);
    const up = (e: number) => ss(f, e - 4, e - 1) * (1 - ss(f, e, e + 2)), fists = Math.max(...S4.SLAMS.map(up));
    const RAISE = { l: A([-0.42, -0.1], [-0.36, -0.45], "fist"), r: A([0.42, -0.1], [0.36, -0.45], "fist") }, DOWN = { l: A([-0.4, 0.3], [-0.42, 0.66], "fist"), r: A([0.4, 0.3], [0.42, 0.66], "fist") };
    const RUB = { l: A([-0.3, 0.32], [-0.06, 0.44], "fist"), r: A([0.3, 0.32], [0.06, 0.44], "fist") } /* scheming: fists together at the belly */;
    const JAB = A([0.52, -0.08], [0.62, -0.62], "point") /* thumb back over his shoulder at the bundle */, CHEST = A([0.44, 0.2], [0.1, 0.06], "point") /* thumb at his chest */;
    const sly = ss(f, S4.SLY, S4.SLY + 6), jab = backOut(ss(f, 422, 429)) * (1 - ss(f, 441, 447)), me = backOut(ss(f, 446, 452)) * (1 - ss(f, 464, 470));
    const base = f < S4.SLY ? { l: mixA(DOWN.l, RAISE.l, fists), r: mixA(DOWN.r, RAISE.r, fists) } : { l: mixA(DOWN.l, RUB.l, sly), r: mixA(DOWN.r, RUB.r, sly) };
    const rub = 0.04 * Math.sin(f * 0.9) * sly, arms = { l: mixA(base.l, RESTF_L, Math.max(jab, me)), r: mixA(mixA(base.r, JAB, jab), CHEST, me) };
    if (rub && jab + me < 0.05) { arms.l = { ...arms.l, h: [arms.l.h[0] + rub, arms.l.h[1]] }; arms.r = { ...arms.r, h: [arms.r.h[0] - rub, arms.r.h[1]] }; }
    const red = ss(f, 388, 395) * (1 - ss(f, S4.SLY + 4, S4.SLY + 12)), purple = ss(f, 394, 401) * (1 - ss(f, S4.SLY + 4, S4.SLY + 12)), nod = ss(f, 449, 452) * (1 - ss(f, 452, 458));
    put(out, cam, t, HCAP, "h4", 1, ...P([p[0], y, p[2]]), {
      expr: f < S4.SLY ? "angry" : f < S4.SLY + 5 ? "sly" : "evil", look: f >= S4.SLY && f < 420 ? 0.8 * sly * (1 - ss(f, 416, 420)) : 0,
      gface: gf({ helm: 0, gog: 0, red: 0.9 * red, purple }), crouch: 0.15 * slam, headUp: -0.03 * slam + 0.05 * nod, pitch: -4 * jab,
      tilt: 2 * Math.sin((f - 388) * 0.11) - 5 * jab, arms, swaps: [S4.SLY / FPS, (S4.SLY + 5) / FPS] }, [-H4_TOB[0], -H4_TOB[1]]);
    if (f >= 392 && f < S4.SLY + 10) for (let i = 0; i < 4; i++) { const age = ((f + i * 7) % 28) / 28; puffAt(out, `steam${i}`, STEAM, P([p[0] + (i % 2 ? 0.22 : -0.22), y + 1.85 + 0.7 * age, p[2]]), 0.22 + 0.4 * age, i); }
    // the bundle's crew: two soldiers hauling the rope lashings tight, one checking with a clipboard (they sell the "50")
    const RB = rideCrew(f); RB.forEach(([v, k, pull, dir2]) => { const yy = groundY(v[0], v[2]) + 0.06;
      put(out, cam, t, soldier(k), `crew${k}`, 50 + k, ...P([v[0], yy, v[2]]), { expr: k === 2 ? "stern" : "strain", crouch: 0.25 * pull, tilt: -8 * pull,
        arms: k === 2 ? { l: A([-0.3, 0.3], [-0.05, 0.3], "book"), r: RESTF_R } : { l: A([-0.4, -0.1 + 0.25 * pull], [-0.62, -0.3 + 0.5 * pull], "grab"), r: A([0.4, -0.1 + 0.25 * pull], [0.62, -0.3 + 0.5 * pull], "grab") } }, dir2); });
  },
  15: (out, cam, f, t, id) => STAGE[6](out, cam, f, t, id),
  // r21 (PLAN_v5 A2): the rockets from the ground: the same flames, smoke, burst and debris as take 4
  24: (out, cam, f, t, id) => STAGE[4](out, cam, f, t, id),
  // 16 S4 gag (#248): his fantasy: Churchill gooning at the balustrade; Hitler bent over behind him (the hook's profile card)
  // winds up a lit firecracker rocket and rams it into Churchill's backside on 496; the fuse fizzes, Churchill's eyes pop, he jolts
  16: (out, cam, f, t) => {
    // r13 (PLAN_v3): Churchill gooning 3/4 to the lens away from the balustrade; Hitler bent over beside him (profile push card)
    // winds up a lit firecracker and rams it in on "into"; Churchill's eyes pop and he shoots up out of the frame on
    // "Churchill" on a spark trail; Hitler laughs (held in, then the burst, the lean back)
    const P = (v: V3) => W("london", v), { G, fc } = gagSpots(), RAM = 496, g = f - RAM, jolt = g >= 0 && g < 14 ? startle(g) : 0;
    const { HP, hx, hy, ram, upC } = gagPose(f), binC = 1 - ss(f, RAM + 2, RAM + 8), fl = Math.sin(f * 0.9), fl2 = Math.sin(f * 0.9 + 1.3);
    const FLAIL = { l: A([-0.5, -0.28 + 0.06 * fl], [-0.62 - 0.05 * fl, -0.86 + 0.1 * fl], "open"), r: A([0.5, -0.28 + 0.06 * fl2], [0.62 + 0.05 * fl2, -0.86 + 0.1 * fl2], "open") }, fk = ss(f, RAM + 4, RAM + 9);
    put(out, cam, t, CHURCHILL_R, "church", 2, ...P([G[0], G[1] + upC, G[2]]), { expr: f < RAM + 2 ? "goon" : "shock", crouch: 0.2 * jolt * (1 - ss(f, 502, 505)), headUp: 0.05 * jolt,
      arms: { l: mixA(goonArm(f, 0.3 * binC), FLAIL.l, fk), r: mixA(binocArm(binC), FLAIL.r, fk) }, swaps: [(RAM + 2) / FPS] }, fc);
    const laugh = ss(f, 504, 508), held = f >= 500 && f < 504, lm = laughMicro(f - 504, 1) /* r18 (#301 "super stiff"): the approved laugh micro-moves */;
    const sway = laugh * (1.8 * lm.tl - 260 * lm.hu + 9 * Math.sin(((f - 504) / 30) * Math.PI) * ss(f, 506, 514)) /* each "ha" kicks him back, a slow rock, doubling over once */;
    const tremble = held ? 0.8 * Math.sin(f * 2.7) : 0;
    putSide(out, cam, t, HCAP, "hgag", 1, ...P([HP[0], HP[1] + 0.9 * lm.hu * laugh, HP[2]]), { mode: "push", pose: 1, leanDeg: 26 + 6 * ram - 30 * laugh + sway + tremble, hand: [hx + (300 + 0.3 * RH.HH - hx) * ss(f, 504, 512), hy - 0.25 * RH.HH * ss(f, 504, 512) + 600 * lm.hand * laugh], expr: f < RAM ? "sly" : held ? "holdin" : f < 504 ? "evil" : "laugh", talk: laugh > 0.5 ? (Math.sin(f * 1.4) > 0 ? 3 : 1) : -1 } as SideOpts & { mirror?: boolean }, [RAM / FPS, 500 / FPS, 504 / FPS]);
    // the firecracker's fuse fizzing in his fists, then the sparks out of Churchill's backside as he rises
    const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, Rx = R.x / rl, Rz = R.z / rl;
    const hand: V3 = [HP[0] + Rx * (hx - 300) * SU, (975 - hy) * SU + upC, HP[2] + Rz * (hx - 300) * SU], tail: V3 = [hand[0] - Rx * 0.3, hand[1], hand[2] - Rz * 0.3];
    if (f >= 482) for (let i = 0; i < 6; i++) { const r = hsh(f * 9 + i); glowAt(out, `gfz${i % 3}`, P([tail[0] - Rx * 0.1 * r + (hsh(i + f) - 0.5) * 0.12, tail[1] + 0.1 * (hsh(i * 3 + f) - 0.5) - (upC > 0 ? 0.4 * r : 0), tail[2] - Rz * 0.1 * r]), 0.05 + 0.07 * (1 - r)); }
    if (g >= 0 && g < 10) glowAt(out, "gpop", P([hand[0] + Rx * 0.2, hand[1], hand[2] + Rz * 0.2]), 0.6 * (1 - g / 10) + 0.2);
    if (upC > 0.05) { glowAt(out, "gjet", P([hand[0], hand[1] - 0.25, hand[2]]), 0.7 + 0.1 * Math.sin(f * 1.7)); for (let i = 1; i < 6; i++) { const q = gagPose(f - 2 * i); if (q.upC < 0.4) continue; puffAt(out, `gsm${i}`, SMOKE, P([hand[0], (975 - hy) * SU + q.upC - 0.3, hand[2]]), 0.25 + 0.15 * i, i); } } // r13b: only a trail in the air (r13a's puffs sat on Hitler)
  },
  // 7 London: the generals burst out of the hatch and run to Churchill yelling; Churchill gooning with the binoculars,
  // "Relax, they always miss" (lowers them, talks), then up to his eyes again for the push-in
  7: (out, cam, f, t) => roofCast(out, cam, f, t),
  // 22 r16 (#288): the war room: A listening at the wireless with the handset, B leaning in; the message comes ("hear about
  // it"): eyes pop, they look at each other; on "scream" they jump and dash out of the doorway on the left, yelling
  22: (out, cam, f, t) => {
    const P = (v: V3) => W("london", wr(...v)), jolt = f >= 596 && f < 610 ? startle(f - 596) : 0, hear = ss(f, 574, 578), each = ss(f, 584, 590) * (1 - ss(f, 598, 602));
    const HANDSET = A([0.34, 0.05], [0.26, -0.42], "fist"), w1 = Math.sin(f * 0.9), w2 = Math.sin(f * 0.9 + 1.3);
    const FLAIL = { l: A([-0.5, -0.28 + 0.06 * w1], [-0.62 - 0.05 * w1, -0.86 + 0.1 * w1], "open"), r: A([0.5, -0.28 + 0.06 * w2], [0.62 + 0.05 * w2, -0.86 + 0.1 * w2], "open") };
    const lens = (p: V3): P2 => to([P(p)[0], P(p)[2]], [cam.pos.x, cam.pos.z]);
    ([[0, WR_A, 600, 624], [1, WR_B, 603, 630]] as [number, V3, number, number][]).forEach(([k, M, a, b]) => {
      const run = wrRuns()[k], L = run.len, d = (g: number) => L * ss(g, a, b), q = run.at(d(f)), p: V3 = [q[0], 0, q[1]];
      const other = k ? WR_A : WR_B, toOther = to([M[0], M[2]], [other[0], other[2]]), toDoor = to([M[0], M[2]], [WR_DOOR[0], WR_DOOR[2]]), toLens = lens(M);
      const idle: P2 = k ? to([0, 0], [toOther[0] + toLens[0], toOther[1] + toLens[1]]) : to([0, 0], [-0.3 + toLens[0], -1 + toLens[1]]); /* A to his set, B to A, both cheated to the lens */
      const dir = f < 598 ? turnTo(idle, to([0, 0], [toOther[0] + 0.6 * toLens[0], toOther[1] + 0.6 * toLens[1]]), each) : turnTo(idle, run.dir(Math.max(0.2, d(f))), ss(f, 598, a + 2)); void toDoor; /* r17: face along the bent route */
      put(out, cam, t, k ? GENERAL_B_R : GENERAL_A_R, k ? "genB" : "genA", 3 + k, ...P(p), { ...(f > a ? gait(d, a, f, "run", 4.5) : {}),
        expr: f < 576 ? (k ? "nervous" : "stern") : f < 596 ? "shock" : "yell", talk: f >= 598 ? (Math.sin(f * 1.3 + k) > 0 ? 3 : 2) : -1,
        crouch: (k ? 0.18 : 0) * (1 - jolt) + 0.15 * jolt, headUp: -0.03 * jolt + 0.03 * hear,
        arms: f < 596 ? (k ? { l: RESTF_L, r: RESTF_R } : { l: RESTF_L, r: HANDSET }) : FLAIL, swaps: [576 / FPS, 596 / FPS] }, dir); });
  },
  // 8 launch: mask + goggles, ignition, the climb (+Gz face, squash, pinned arms, hose taut); exhaust under the ride
  8: (out, cam, f, t, id) => {
    const P = (v: V3) => W("launch", v), M = seatLaunch(f), ig = ss(f, 894, 901), g = ss(f, B.SHOOTS, 928), shake = f >= 894 && f < 948 ? 0.6 * Math.sin(f * 2.1) * (1 - ss(f, 930, 948)) : 0;
    const mk = ss(f, 866, 876), gg = ss(f, 856, 861) * (1 - ss(f, 861, 866)), mh = maskHands(mk), hk = ss(f, 862, 868) * (1 - ss(f, 878, 884)); /* r17 (#276): goggles + mask go on big in the seat take, the mask lands on "mask" (871) */
    let l = mixA(mixA(STICK_L, { ...GOGGLE_R, h: [-GOGGLE_R.h[0], GOGGLE_R.h[1]], e: [-GOGGLE_R.e[0], GOGGLE_R.e[1]] }, gg), mh.l, hk), r = mixA(STICK_R, mh.r, hk);
    l = mixA(l, PINNED_L, g); r = mixA(r, PINNED_R, g);
    sitHitler(out, cam, f / FPS, "launch", M, 0, { expr: f < 894 ? "stern" : f < 905 ? "shock" : "strain", oxy: mk, gface: rideFace(f, { sag: g, lid: 0.55 * g }), sy: 1 - 0.05 * g, headUp: -0.03 * g, tilt: shake, arms: { l, r }, swaps: [861 / FPS, 894 / FPS, 905 / FPS], pull: leanPull(cam, M) });
    if (f >= 894) { const Mr = rideLaunchM(f); for (let i = 0; i < 3; i++) { const q = P(pt(Mr, 0, -1.5 - i * 5, 0)), d = cam.pos.distanceTo(new THREE.Vector3(...q)); glowAt(out, `plume${i}`, q, Math.min(8 - 2 * i, 0.22 * d)); } /* r21: never a frame-filling blob when the lens is right behind it (928) */ for (let i = 0; i < 8; i++) { const a = i * 0.8, r2 = 6 + 6 * ig, ft = pt(rideLaunchM(0), 0, 0, 0); puffAt(out, `pad${i}`, SMOKE, P([ft[0] + Math.cos(a) * r2, 2 + 2 * hsh(i), ft[2] + 6 + Math.sin(a) * r2]), 6 + 4 * ig, i); } }
    else if (f >= 852 && id !== 8) loxVapour(out, f, cam);
    if (id === 8 && f >= GO8C) { const s = W("launch", pt(seatLaunch(f), 0, 0.6, 0)), d = cam.pos.distanceTo(new THREE.Vector3(...s)), tw = 1 + 0.35 * Math.sin(f * 1.7) + 0.2 * Math.sin(f * 2.9), k = ss(f, GO8C, 932); /* r22: the star (from take 23) as he races off */
      out.fx.push({ key: "glowHalo|star", cw: 256, ch: 256, draw: STAR, x: s[0], y: s[1], z: s[2], w: 0.05 * d * tw * k, h: 0.05 * d * tw * k, soft: true, rot: 0.15 * Math.sin(f * 0.3) }); } // r16b: none in the binocular POV (it washed the circles white); r21: the POV runs to 890 now
  },
  // 23 r16 (#279): the launch seen up close: thumbs-up at the stick, ignition, up the ramp and away; when he is a dot, he
  // shines like a star (a 4-point glint that twinkles) on "dot"
  23: (out, cam, f, t, id) => { STAGE[8](out, cam, f, t, id);
    if (f >= 926) { const s = W("launch", pt(seatLaunch(f), 0, 0.6, 0)), d = cam.pos.distanceTo(new THREE.Vector3(...s)), tw = 1 + 0.35 * Math.sin(f * 1.7) + 0.2 * Math.sin(f * 2.9), k = ss(f, 926, 934);
      out.fx.push({ key: "glowHalo|star", cw: 256, ch: 256, draw: STAR, x: s[0], y: s[1], z: s[2], w: 0.12 * d * tw * k, h: 0.12 * d * tw * k, soft: true, rot: 0.15 * Math.sin(f * 0.3) }); } },
  // 9 sky: the coast (0 g): the cheeks bounce back, the arms float up loose ("floppy"), the eyes start to drift
  9: (out, cam, f, t) => {
    if (f < 958) { const s = W("sky", pt(seatSky(f), 0, 0.6, 0)), d = cam.pos.distanceTo(new THREE.Vector3(...s)), tw = 1 + 0.35 * Math.sin(f * 1.7) + 0.2 * Math.sin(f * 2.9), k = 1 - ss(f, 948, 958); /* v1: the dot shines like a star (from take 23) until the flight up to him */
      out.fx.push({ key: "glowHalo|star", cw: 256, ch: 256, draw: STAR, x: s[0], y: s[1], z: s[2], w: 0.05 * d * tw * k, h: 0.05 * d * tw * k, soft: true, rot: 0.15 * Math.sin(f * 0.3) }); }
    const M = seatSky(f), reb = Math.max(0, spring(f - 942, 16)), wave = Math.sin(f * 0.11);
    sitHitler(out, cam, t, "sky", M, 0, { expr: "dazed", oxy: 1, gface: rideFace(f, { sag: 0.4 * reb, lid: 0.25 + 0.2 * Math.sin(f * 0.3), drift: 0.3 * ss(f, 960, 1000) }), arms: floatArms(wave, ss(f, 962, 992)), headTilt: 3 * Math.sin(f * 0.07) });
  },
  // 10 London: General B squints at the sky ("Why isn't he steering?"), Churchill explains, thumb up on "up there"
  10: (out, cam, f, t) => {
    generalsAndChurchill(out, cam, f, t, 10);
    glowAt(out, "dot", W("london", DOT_N), 2.2 + 7 * ss(f, 1160, 1178), DOT); /* s7: the dot grows readable as the lens flies out along his gaze (eye-trace into take 17) */
  },
  19: (out, cam, f, t, id) => STAGE[10](out, cam, f, t, id),
  // 17 S8 thin air: him floating limp on the ride; air particles thick below, a few round him (the lens rises through them)
  17: (out, cam, f, t) => {
    const M = seatSky(f), P = (v: V3) => W("sky", v), A0 = pt(seatSky(1180), 0, 0, 0);
    sitHitler(out, cam, t, "sky", M, 0, { expr: "dazed", oxy: 1, gface: rideFace(f, { lid: 0.35, drift: 0.4 }), arms: floatArms(Math.sin(f * 0.1), 1), headTilt: 3 * Math.sin(f * 0.07) });
    for (let i = 0; i < 140; i++) { const u = hsh(i * 3 + 1), h = -270 * (1 - Math.sqrt(u)), a = hsh(i * 7 + 2) * 6.283, rr = 3 + 14 * hsh(i * 11 + 3); // density falls with height
      glowAt(out, `air${i % 3}`, P([A0[0] + Math.cos(a) * rr + 0.4 * Math.sin(f * 0.05 + i), A0[1] + h + 0.3 * Math.sin(f * 0.07 + i * 2), A0[2] + Math.sin(a) * rr]), 0.5 + 0.5 * hsh(i * 5), AIRDOT); }
  },
  // 18 S8 the x-ray: the lungs (with a face) on his chest go smug -> worried as only a trickle of air dots stutters down the
  // glowing hose from the mask; they half fill, then sag
  18: (out, cam, f, t) => {
    const M = seatSky(f), P = (v: V3) => W("sky", v), worry = ss(f, 1232, 1240), fill = 0.9 - 0.45 * ss(f, 1222, 1256);
    /* x-ray fix (2026-11-20): he is drawn exactly as 17 draws him through the 17 > 18 dissolve (eased to 18's face by 1238) and
       exactly as 11 draws him through the 18 > 11 dissolve, so the fades only change the x-ray, never his pose (it ghosted at 1268) */
    if (f >= 1264) STAGE[11](out, cam, f, t, 11);
    else { const e = ss(f, 1226, 1238), g = ss(f, 1250, 1264); /* g: into 11's head tilt + eye drift before its dissolve */
      sitHitler(out, cam, t, "sky", M, 0, { expr: "dazed", oxy: 1, gface: rideFace(f, { lid: 0.35 + 0.05 * e + 0.2 * ss(f, 1240, 1266), drift: 0.4 + 0.1 * e + 0.05 * g }), arms: floatArms(Math.sin(f * 0.1), 1), headTilt: 3 * Math.sin(f * 0.07) * (1 - e) + 3 * Math.sin(f * 0.06) * g }); }
    const chest = P(pt(M, 0.0, 0.5, 0.3)), mask = P(pt(M, 0.02, 1.02, 0.3));
    out.fx.push({ key: `lungs|${Math.round(fill * 20)}|${worry > 0.5 ? 1 : 0}`, cw: 512, ch: 400, draw: (p) => lungsArt(p, fill, worry > 0.5), x: chest[0], y: chest[1], z: chest[2], w: 0.62, h: 0.48 });
    for (let i = 0; i < 3; i++) { const ph = ((f * 0.045 + i / 3) % 1), on = Math.sin(f * 0.9 + i * 2) > -0.2; if (!on) continue; // a stuttering trickle
      glowAt(out, `o2dot${i}`, [mask[0] + (chest[0] - mask[0]) * ph, mask[1] + (chest[1] - mask[1]) * ph + 0.05, mask[2] + (chest[2] - mask[2]) * ph + 0.04], 0.07, AIRDOT); }
    glowAt(out, "hoseGlow", [(mask[0] + chest[0]) / 2, (mask[1] + chest[1]) / 2 + 0.05, (mask[2] + chest[2]) / 2 + 0.03], 0.28 + 0.06 * Math.sin(f * 0.8));
  },
  // 11 sky: hypoxia, blackout, the tip-over (-Gz: red face, bulging eyes, rippling cheeks, mask torn, scream), heat,
  // the blow-up, and him tumbling out of the fireball with his backside on fire
  11: (out, cam, f, t) => {
    const P = (v: V3) => W("sky", v);
    if (f < B.BLOW[0] + 8) {
      const M = seatSky(f), tip = tipAt(f), WK = DIVE.WAKE;
      // r20 (PLAN_v4 S9a, mine): he FIGHTS the blackout: both hands clamp the mask, two big sucks (cheeks cave in), the lids
      // drop and snap open twice; on "out" (1293) the lids sink, the eyes roll up, the head drops over 6 f, the hands let go and
      // float up loose; limp through the tip-over; on "screaming" (1352) he wakes: eyes pop, the scream, cheeks rippling in the
      // wind, the goggle strap flapping, the mask torn sideways, arms flung
      const bump = (a: number, b: number) => (f > a && f < b ? Math.sin((Math.PI * (f - a)) / (b - a)) : 0);
      const suck = bump(1267, 1277) + bump(1279, 1289), grip = ss(f, 1263, 1273) * (1 - ss(f, DIVE.OUT, DIVE.OUT + 12));
      const lidF = (): number => { if (f < 1268) return 0.6; if (f < 1274) return 0.6 + 0.32 * ss(f, 1268, 1274); if (f < 1278) return 0.92 - 0.8 * ss(f, 1274, 1277); /* snap open */
        if (f < 1287) return 0.12 + 0.83 * ss(f, 1278, 1287); if (f < DIVE.OUT) return 0.95 - 0.8 * ss(f, 1287, 1290) + 0.2 * ss(f, 1290, DIVE.OUT); return 0.35 + 0.3 * ss(f, DIVE.OUT, DIVE.OUT + 6); };
      const snap = (f >= 1275 && f < 1283 ? startle(f - 1275) : 0) + (f >= 1288 && f < 1296 ? startle(f - 1288) : 0);
      const out1 = ss(f, DIVE.OUT, DIVE.OUT + 6), wake = ss(f, WK, WK + 4), red = 0.62 * ss(f, WK, WK + 5), slump = ss(f, 1266, 1300) * (1 - wake);
      const fl = Math.sin(f * 0.6), fl2 = Math.sin(f * 0.6 + 1.7), wave = Math.sin(f * 0.1);
      const loose = floatArms(wave, 1), held = maskHands(1);
      const arms = f < WK ? { l: mixA(loose.l, held.l, grip), r: mixA(loose.r, held.r, grip) } : { l: mixA(loose.l, flung(fl, fl2).l, ss(f, WK, WK + 6)), r: mixA(loose.r, flung(fl, fl2).r, ss(f, WK, WK + 6)) };
      { const up = 0.35 * ss(f, 1316, 1330) * (1 - ss(f, 1349, 1356)); if (up > 0) { arms.l = { ...arms.l, h: [arms.l.h[0] - 0.1 * up, arms.l.h[1] - up] }; arms.r = { ...arms.r, h: [arms.r.h[0] + 0.1 * up, arms.r.h[1] - up] }; } } /* v2: in the float the arms drift up over his head */
      /* r21 (#336 "no real physics applied to him"): as the nose drops over the top he floats up off the seat against the harness
         (negative g, arms drifting up); on "screaming" the air slams into him: pressed back into the seat, the body buffeted (a
         lean back + a shaking jitter), arms blown back and flailing; at the heat he looks down at the noses and panics */
      const float = ss(f, 1316, 1330) * (1 - ss(f, 1349, 1356)), wind = ss(f, WK, WK + 6), buf = wind * (7 * Math.sin(f * 2.3) + 4 * Math.sin(f * 3.7 + 1)), panic = ss(f, 1428, 1436);
      const off: V3 = [0.03 * wind * Math.sin(f * 3.1), 0.6 * float + 0.04 * wind * Math.sin(f * 2.7), -0.1 * wind]; /* v2: a 60 cm float against the harness, a hard buffet */
      sitHitler(out, cam, t, "sky", M, ROLL_SIGN * tip, { expr: f < WK ? "dazed" : f < 1428 ? "yell" : "shock", oxy: 1, talk: f >= WK + 1 ? 3 : undefined, tilt: -14 * wind + buf + 6 * float * Math.sin(f * 0.5),
        gface: rideFace(f, { lid: f < WK ? lidF() * (1 - wake) : 0, drift: f < WK ? 0.4 * (1 - out1) + 0.15 : 0, red, rip: 0.9 * wake, rph: (f * 0.21) % 1, torn: ss(f, WK + 3, WK + 11), suck: 0.9 * suck, roll: f < WK ? out1 : 0 }),
        sy: 1 - 0.03 * suck - 0.06 * wind + 0.03 * wind * Math.sin(f * 2.9) + 0.05 * float, headUp: f < WK ? 0.03 * snap - 0.05 * out1 + 0.05 * float : 0.04 * startle(f - WK) + 0.03 * wind - 0.08 * panic, headTilt: f < WK ? 3 * Math.sin(f * 0.06) * (1 - out1) + 22 * out1 : 4 * Math.sin(f * 0.9) + 2 * buf, crouch: 0.25 * slump, arms, swaps: [WK / FPS, 1428 / FPS], pull: 1.6 * ss(f, 1322, 1340) /* r20: the card is a world-upright billboard; with the seat tipped the 3D seat back cut in front of him: drawn 1.6 m nearer, same picture */ }, off);
      if (f > 1410) for (let i = 0; i < 5; i++) { const age = ((f + i * 6) % 30) / 30, { F } = diveFU(f), h0 = pt(seatSky(f), 0, 0.3, -0.15); puffAt(out, `trS${i}`, BLACKSMOKE, P([h0[0] - 3.2 * age * F[0], h0[1] - 3.2 * age * F[1] + 0.2 * age, h0[2] - 3.2 * age * F[2]]), 0.25 + 1.1 * age, i); } /* r21: his trouser seat smoking, streaming back off him */
      /* r21: the nose halo cards are gone: the heat is on the metal (set.ts) */
      // r20 (PLAN_v4 S9a): tunnel vision: a soft dark ring on a card 1 m in front of the lens (no depth write, so the world keeps its
      // ink; a covers.ts matte cut a hard alpha-test edge and masked the ink), fading in to "out" and away as the lens pulls back
      { const vg = 0.9 * ss(f, 1268, 1292) * (1 - ss(f, 1296, 1312)); if (vg > 0.01) { const c = camAt(11, f), d = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]], l = Math.hypot(d[0], d[1], d[2]) || 1;
        out.fx.push({ key: `vig|${Math.round(vg * 20)}`, cw: 256, ch: 256, draw: (p) => { const g = p.g, gr = g.createRadialGradient(128, 128, 50, 128, 128, 128); gr.addColorStop(0, "rgba(12,10,24,0)"); gr.addColorStop(1, `rgba(12,10,24,${(0.95 * vg).toFixed(2)})`); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); },
          x: c.pos[0] + d[0] / l, y: c.pos[1] + d[1] / l, z: c.pos[2] + d[2] / l, w: 0.62, h: 1.1, soft: true }); } }
      // the wind: streaks rushing past (the dive)
      if (f > DIVE.WAKE - 6) for (let i = 0; i < 10; i++) { const s = pt(seatSky(f), 0, 0.4, 0), ph2 = ((f * 0.9 + i * 13) % 40) / 40; out.fx.push({ key: `streak${i % 3}`, cw: 32, ch: 256, draw: (p) => { const g = p.g, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(12, 0, 8, 256); },
        x: P(s)[0] + (hsh(i) - 0.5) * 6, y: P(s)[1] - 6 + 14 * ph2, z: P(s)[2] + (hsh(i + 5) - 0.5) * 6, w: 0.08, h: 2.4, soft: true }); }
    }
    // r21 (PLAN_v5 I4, #338 "very bad blowing up scene"): a shaped fireball that keeps its colour (no white / peach wash): a
    // 2 f small flash, orange puffs bursting out round the bundle's middle with a yellow core, black smoke rolling out behind,
    // rocket tubes + fins flung out (set.ts poseRide) and debris; the smoke stays as the backdrop he cartwheels out of
    { const g = f - B.BLOW[0], Rb = rideSkyM(B.BLOW[0]), c = pt(Rb, 0, 6, 0);
      if (g >= 0 && g < 2) glowAt(out, "blowFlash", P(c), 7 - 2 * g);
      if (g >= 0 && g < 34) { const grow = 1 - (1 - ss(g, 0, 7)) ** 2, cool = ss(g, 14, 34);
        for (let i = 0; i < 9; i++) { const a = i * 0.698 + 0.2, rr = (2.2 + 3.2 * grow + 0.06 * g) * (0.85 + 0.3 * hsh(i)), q = pt(Rb, Math.cos(a) * rr, 6 + (hsh(i + 4) - 0.5) * 5 * grow, Math.sin(a) * rr);
          puffAt(out, `bo${i}`, FIREBALL, P(q), (4.5 + 4.5 * grow) * (1 - 0.55 * cool), i); }
        puffAt(out, "bcore", FIRECORE, P(c), Math.max(0.01, 8 * grow * (1 - ss(g, 8, 22))), 2); }
      if (g >= 4) for (let i = 0; i < 7; i++) { const a = i * 0.9, rr = 3 + 4 * ss(g, 4, 40), q = pt(Rb, Math.cos(a) * rr, 7 + 0.1 * (g - 4) + (hsh(i + 9) - 0.5) * 4, Math.sin(a) * rr);
        puffAt(out, `bsk${i}`, BLACKSMOKE, P(q), 5 + 6 * ss(g, 4, 44), i); }
      if (g >= 0 && g < 30) for (let i = 0; i < 10; i++) { const a = i * 0.63, v = 0.45 + 0.3 * hsh(i * 5);
        out.fx.push({ key: "debris", cw: 256, ch: 256, draw: DEBRIS, x: P(c)[0] + Math.cos(a) * v * g, y: P(c)[1] + Math.sin(a) * v * g - 0.02 * g * g, z: P(c)[2] + (hsh(i) - 0.5) * v * g, w: 1.0, h: 1.0, rot: g * 0.35 + i }); } }
    if (f >= B.BLOW[0] + 8) { const s0 = pt(seatSky(B.BLOW[0] + 8), ...CARD_SEAT), tb = tumbleAt(f), k = ss(f, B.BLOW[0] + 8, B.BLOW[0] + 16); // out of the seat onto the tumble path (no jump)
      tumbling(out, cam, f, t, "sky", [s0[0] + (tb[0] - s0[0]) * k, s0[1] + (tb[1] - s0[1]) * k, s0[2] + (tb[2] - s0[2]) * k]); }
  },
  // 12 farm: the fall into the field, face first between the rows at IMPACT, cabbages fly, legs up, butt smoking; the wide
  12: (out, cam, f, t) => {
    // r21 (PLAN_v5 J3): the farmer from S3 stands in the rows (callback), holding a cabbage, chewing, facing the lens; the impact
    // behind him: a startle, his hat pops, then a deadpan; his eyes slide toward Hitler; on "London" he takes a bite of the cabbage
    { const FP = [LAND[0] + 2.1, 0.06, LAND[2] + 4.4] as V3, g = f - IMPACT, jolt = g >= 0 && g < 14 ? startle(g) : 0, hatUp = g >= 0 && g < 18 ? Math.sin((g / 18) * Math.PI) : 0, bite = ss(f, 1636, 1646) * (1 - ss(f, 1656, 1664));
      const HOLD = { l: A([-0.3, 0.32], [-0.08, 0.42], "fist"), r: A([0.3, 0.32], [0.08, 0.42], "fist") }, EAT = { l: A([-0.3, 0.15], [-0.07, -0.42], "fist"), r: A([0.3, 0.15], [0.07, -0.42], "fist") };
      const toLens = to([W("farm", FP)[0], W("farm", FP)[2]], [cam.pos.x, cam.pos.z]);
      put(out, cam, t, FARMER_O, "farmer", 31, ...W("farm", FP), { expr: g >= 0 && g < 10 ? "shock" : "neutral", look: g > 16 ? -0.7 * ss(g, 16, 22) * (1 - ss(f, 1632, 1638)) : 0, crouch: 0.12 * jolt, headUp: -0.03 * jolt + 0.03 * hatUp,
        talk: Math.sin(f * 0.55) > 0.2 && (g < 0 || f > 1646) ? 1 : -1, arms: { l: mixA(HOLD.l, EAT.l, bite), r: mixA(HOLD.r, EAT.r, bite) }, swaps: [IMPACT / FPS, (IMPACT + 10) / FPS] }, toLens);
      const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, cpos = W("farm", [FP[0] + 0.14 * toLens[0], 0.92 + 0.5 * bite + 0.08 * jolt, FP[2] + 0.14 * toLens[1]]); void rl;
      out.fx.push({ key: "farmCab", cw: 64, ch: 64, draw: (p) => { p.ell(32, 32, 26, 22, "#7da850", 3); p.ell(32, 30, 12, 10, "#b6d47a", 0); if (f > 1650) { p.g.fillStyle = "#f4f0e0"; p.g.beginPath(); p.g.arc(50, 18, 11, 0, 7); p.g.fill(); } }, x: cpos[0], y: cpos[1], z: cpos[2], w: 0.3, h: 0.3 }); }
    if (f < IMPACT) tumbling(out, cam, f, t, "farm", farmFall(f));
    else { const k = f - IMPACT, bob = k < 14 ? 0.08 * Math.sin(k * 0.9) * (1 - k / 14) : 0;
      put(out, cam, t, HRIDE, "Hride", 1, ...W("farm", [LAND[0], LAND[1] + 1.46 + bob, LAND[2]]), /* the same man (a new key read as a spawn) */ { mode: "fall", fallArms: true, roll: Math.PI, expr: "dead", noBlob: true,
        gface: gf({ helm: 1, gog: 2 }), arms: { l: A([-0.5, 0.2], [-0.72, 0.5 + 0.05 * Math.sin(k * 0.4) * Math.max(0, 1 - k / 40)], "open"), r: A([0.5, 0.2], [0.72, 0.5], "open") } }, [0, 1]);
      const P = (v: V3) => W("farm", v);
      for (let i = 0; i < 4; i++) { const age = ((f + i * 9) % 36) / 36; puffAt(out, `bsm${i}`, SMOKE, P([LAND[0] + 0.2 * age, 1.3 + 1.6 * age, LAND[2] - 0.3]), 0.3 + 0.8 * age, i); }
      if (k < 30) { const u = k / 30; puffAt(out, "landD", DIRT2, P([LAND[0] - 0.6, 0.3 + 0.6 * u, LAND[2] - 0.8]), 1.0 + 1.6 * u); for (let i = 0; i < 6; i++) { const a = i * 1.05; out.fx.push({ key: `cab${i % 2}`, cw: 64, ch: 64, draw: (p) => { p.ell(32, 32, 26, 22, "#7da850", 3); p.ell(32, 30, 12, 10, "#b6d47a", 0); },
        x: P(LAND)[0] + Math.cos(a) * 2.5 * u, y: 0.3 + 3 * u - 5 * u * u, z: P(LAND)[2] + Math.sin(a) * 2.5 * u, w: 0.32, h: 0.32 }); } }
    }
  },
};
/** S2: the USAAF pilot in the lead bomber's left seat (A-2 leather jacket, leather helmet, goggles up), seated on its seat point */
const PILOT_US: Outfit = { jacket: "#6e4a30", pants: "#5e5a40", boots: "#3a2a22", buttons: "#3a2a22", hat: "hair", hair: "#6a4a32", backHair: "#6a4a32", skin: SKINS[2], fabric: "wool", ww2: { collar: true } };
const pilot = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const L = planeAt(0, f) /* rides the lead's heave (#265) */, seat: V3 = [L[0] - 0.36, L[1] + 0.95 - SEAT_K * HHM + 0.02, L[2] - 5.7] /* r2: head + shoulders up in the glass hump (lower he sat under the fuselage line) */, look = f > 206 && f < 214 ? 1 : 0;
  put(out, cam, t, PILOT_US, "pilotUS", 21, ...W("city", seat), { mode: "sit", seat: SEAT_K, noBlob: true, expr: f < 205 ? "smug" : "grin", talk: -1, oxy: -1, gface: gf({ helm: 1, gog: 1 }),
    headUp: -0.04 * look, swaps: [205 / FPS], arms: { l: STICK_L, r: STICK_R } }, [0, -1]);
};
/** S4 gag: Hitler's spot behind Churchill + his fists on the profile card (shared with set.ts' firecracker): wind up, ram */
export const gagPose = (f: number) => { const HHd = RH.HH, butt = sidePts(HHd).butt, RAM = 496, g = Math.min(f, RAM + 6), wind = ss(g, 488, 493) * (1 - ss(g, RAM - 4, RAM)) /* r15: the gag starts at 488 */, ram = ss(g, RAM - 4, RAM);
  const u = Math.max(0, f - 503), upC = 0.03 * u * u + 0.1 * u; /* Churchill (and the firecracker in him) shoots up from 503 */
  return { HP: gagSpots().HP, hx: 300 + (0.2 - 0.35 * wind + 1.45 * ram) * HHd, hy: butt[1] - 0.2 * HHd - 0.08 * HHd * ram, ram, RAM, upC }; };
/** r13 S4: the crew at the 50-rocket bundle (launch-local feet, soldier index, pull 0..1, facing) */
const rideCrew = (f: number): [V3, number, number, [number, number]][] => { const pl = (k: number) => 0.5 + 0.5 * Math.sin(f * 0.32 + k * 2.2);
  return [[[-3.9, 0, 13.2], 0, pl(0), [1, 0]], [[3.9, 0, 12.4], 1, pl(1), [-1, 0]], [[-2.2, 0, 18.6], 2, 0, [0.3, -0.95]]]; };
/** S8: an air particle (soft white-blue dot) */
const AIRDOT = radial([[0, "rgba(255,255,255,1)"], [0.35, "rgba(200,225,255,0.85)"], [1, "rgba(200,225,255,0)"]]);
/** S8: two cartoon lungs with a face (the x-ray): a fill level of breath, smug -> worried with a sweat drop */
const lungsArt = (p: Pen, fill: number, worried: boolean) => { const g = p.g;
  for (const s of [-1, 1]) { const cx = 256 + s * 110, top = 70, bot = 360, path = new Path2D(); path.moveTo(cx - s * 30, top); path.bezierCurveTo(cx + s * 120, top + 10, cx + s * 110, bot, cx + s * 10, bot); path.bezierCurveTo(cx - s * 70, bot, cx - s * 60, top + 60, cx - s * 30, top);
    g.fillStyle = "rgba(255,200,215,0.35)"; g.fill(path); g.save(); g.clip(path); g.fillStyle = "rgba(255,150,180,0.95)"; g.fillRect(0, bot - (bot - top) * fill, 512, 400); g.restore(); g.lineWidth = 9; g.strokeStyle = "#ffffff"; g.stroke(path); }
  g.strokeStyle = "#ffffff"; g.lineWidth = 12; g.beginPath(); g.moveTo(256, 10); g.lineTo(256, 120); g.moveTo(256, 120); g.lineTo(200, 160); g.moveTo(256, 120); g.lineTo(312, 160); g.stroke(); // the windpipe
  for (const s of [-1, 1]) { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(256 + s * 110, 210, 22, 0, 7); g.fill(); g.fillStyle = "#241726"; g.beginPath(); g.arc(256 + s * 110 + (worried ? 0 : 5), 214 + (worried ? 4 : 0), 10, 0, 7); g.fill();
    if (worried) { g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(256 + s * 110 - 22, 178 - s * 6); g.lineTo(256 + s * 110 + 22, 178 + s * 6); g.stroke(); } }
  g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); if (worried) { g.moveTo(206, 300); g.quadraticCurveTo(256, 270, 306, 300); } else { g.moveTo(206, 280); g.quadraticCurveTo(256, 316, 306, 280); } g.stroke();
  if (worried) { g.fillStyle = "#9fd4ff"; g.beginPath(); g.ellipse(390, 120, 14, 22, 0, 0, 7); g.fill(); } };
/** S3: the farmer (flat-crowned hat, tweed waistcoat over a collarless shirt, braces, corduroys, boots, a walrus moustache) */
/** #273 the farmer's wife: headscarf, a blue print dress with an apron, boots */
const FARMER_W: Outfit = { jacket: "#5a7aa8", dress: "#5a7aa8", hem: 0.72, pants: "#3a3440", boots: "#3a2a20", buttons: "#f0e8d8", hat: "hair", hair: "#8a5a3a", backHair: "#8a5a3a", skin: SKINS[1], fabric: "wool" };
const FARMER_O: Outfit = { jacket: "#e8e0cc", vest: "#7a6448", pants: "#6a5a42", trousers: true, boots: "#3a2a20", buttons: "#4a3a2a", hat: "fedora", cap: "#5a4a38", backHair: "#8a7a6a", moustache: "#8a7a6a", skin: SKINS[0], fabric: "wool", build: "stout" };
const CLOD = (p: Pen) => { p.poly([[60, 90], [170, 60], [200, 160], [110, 210], [50, 160]], "#6a4a32", 6); };
/** #263 the townspeople (1944 street clothes: a worker in a cap, a woman in a red dress, an old man in a fedora, a woman in
 *  blue, a boy), running toward the lens, hands up in panic, faces to the lens; a flinch on each near hit */
const CIVS: Outfit[] = [
  { jacket: "#4a5a7a", pants: "#3a3640", trousers: true, boots: "#2a2022", buttons: "#2a2a30", hat: "cap", cap: "#5a5048", backHair: "#5a4030", skin: SKINS[0], fabric: "wool" },
  { jacket: "#b8463a", dress: "#b8463a", hem: 0.72, pants: "#3a3440", boots: "#3a2a20", buttons: "#f0e8d8", hat: "hair", hair: "#7a4a2a", backHair: "#7a4a2a", skin: SKINS[1] },
  { build: "stout", jacket: "#7a6a4a", vest: "#4a4034", pants: "#5a5040", trousers: true, boots: "#2a2020", buttons: "#3a3028", hat: "fedora", cap: "#3a3430", moustache: "#c8c0b0", backHair: "#c8c0b0", skin: SKINS[0], fabric: "wool" },
  { jacket: "#3a6a8a", dress: "#3a6a8a", hem: 0.72, pants: "#3a3440", boots: "#3a2a20", buttons: "#f0e8d8", hat: "hair", hair: "#2a2026", backHair: "#2a2026", skin: SKINS[2] },
  { build: "kid", jacket: "#c89a3a", pants: "#4a4a5a", trousers: true, boots: "#3a2a22", buttons: "#4a3a2a", hat: "cap", cap: "#4a4a5a", backHair: "#6a4a2a", skin: SKINS[1] },
];
const civilians = (out: Stage, cam: CamInfo, f: number, t: number) => {
  RUNNERS.forEach((_, i) => { const p = runnerAt(i, f), w = Math.sin(f * 0.8 + i * 1.7), w2 = Math.sin(f * 0.8 + i * 1.7 + 1.3);
    const near = BOMBS.filter((b) => b.hit <= f && f - b.hit < 10 && Math.abs(b.to[2] - p[2]) < 22).map((b) => f - b.hit).pop(), jolt = near !== undefined ? startle(near) : 0;
    const arms = i === 2 ? { l: A([-0.46, -0.1], [-0.58 - 0.04 * w, -0.5 + 0.06 * w], "open"), r: A([0.46, -0.1], [0.6 + 0.04 * w2, -0.48 + 0.06 * w2], "open") }
      : { l: A([-0.5, -0.28 + 0.06 * w], [-0.62 - 0.05 * w, -0.86 + 0.1 * w], "open"), r: A([0.5, -0.28 + 0.06 * w2], [0.62 + 0.05 * w2, -0.86 + 0.1 * w2], "open") };
    put(out, cam, t, CIVS[i], `civ${i}`, 40 + i, ...W("city", p), { ...gait((g) => runDist(i, g), 200, f, "run", 4), expr: "shock", crouch: 0.15 * jolt, headUp: -0.03 * jolt, arms }, [0, -1]); });
};
/** S2 hits: flash, fireball, dirt ring, debris, smoke columns (persist); by night the ruins burn */
const DEBRIS = (p: Pen) => { p.poly([[40, 70], [150, 40], [210, 120], [160, 220], [60, 190]], "#3a2e2a", 6); };
/** k scales the flash + fireball cards (sized for the aerial; at street level, 15-25 m off, k ~0.35 or they fill the frame) */
const impacts = (out: Stage, f: number, night: boolean, k0 = 1) => {
  const P = (v: V3) => W("city", v);
  // #270: no two hits alike: each its own size (the bomb's), flash height, fireball rise + lean, dust spread, debris count + throw
  BOMBS.forEach((b, k) => { const g = f - b.hit, I = b.to, street = b.plane < 4; if (g < 0) return;
    const h1 = hsh(k * 13 + 1), h2 = hsh(k * 17 + 2), sz = b.s * (0.8 + 0.4 * h1), lean = (h2 - 0.5) * 0.5;
    if (!night && g < 3) glowAt(out, `flash${k % 3}`, P([I[0], 3 + 2 * h2, I[2]]), k0 * sz * (16 * (1 - g / 3) + 5));
    if (!night && g < 12 + 6 * h1) glowAt(out, `fb${k % 4}`, P([I[0] + lean * g, 3 + g * (0.25 + 0.2 * h2), I[2]]), k0 * sz * (6 + 8 * ss(g, 0, 3 + 3 * h2)) * (1 - 0.6 * ss(g, 8, 14 + 6 * h1)));
    if (!night && g < 20 && street) for (let i = 0; i < 2 + Math.round(h1); i++) { const a = i * 2.1 + k * 1.7, rr = (2 + (5 + 4 * h2) * ss(g, 0, 20)) * sz; puffAt(out, `dust${k % 4}${i}`, DIRT2, P([I[0] + Math.cos(a) * rr, 1.0 + 0.6 * h1, I[2] + Math.sin(a) * rr]), (3.5 + 6 * ss(g, 0, 20)) * sz, i + k); }
    if (!night && g < 24 && street) for (let i = 0; i < 3 + Math.round(3 * h2); i++) { const a = hsh(k * 7 + i) * 6.283, v = (0.3 + 0.45 * hsh(k + i * 3)) * sz, up = 0.6 + 0.8 * hsh(k * 3 + i);
      out.fx.push({ key: "debris", cw: 256, ch: 256, draw: DEBRIS, x: P(I)[0] + Math.cos(a) * v * g, y: Math.max(0.2, 2 + up * g - 0.05 * g * g), z: P(I)[2] + Math.sin(a) * v * g, w: 0.6 + 0.6 * hsh(k + i), h: 0.6 + 0.6 * hsh(k + i), rot: g * (0.2 + 0.4 * hsh(i + k)) + i }); }
    const age = Math.min(g, 60); for (let i = 0; i < (street ? 2 : 1); i++) puffAt(out, `bsm${k % 5}${i}`, BLACKSMOKE, P([I[0] + i * 1.5 + lean * age * 0.3, 3 + (0.18 + 0.12 * h2) * age + i * 2.5, I[2]]), (3 + 0.22 * age + i * 1.5) * sz, k + i); // kept well under the lens (r1's grew over it)
    if (night) glowAt(out, `nf${k % 3}`, P([I[0], 3, I[2]]), (street ? 7 : 5) + 0.9 * Math.sin(f * 0.7 + k)); });
};
/** liquid-oxygen vapour boiling off the bundle (launch, before ignition): puffs drifting off its top + sides */
const loxVapour = (out: Stage, f: number, cam?: CamInfo) => { const M = rideLaunchM(0); for (let i = 0; i < 7; i++) { const age = ((f + i * 11) % 60) / 60, a = (i / 7) * 6.283;
  const q = W("launch", pt(M, Math.cos(a) * 5, 3 + 1.6 * i, Math.sin(a) * 5)); if (cam && cam.pos.distanceTo(new THREE.Vector3(...q)) < 9) continue;
  puffAt(out, `lox${i}`, STEAM, W("launch", pt(M, Math.cos(a) * 5, 3 + 1.6 * i, Math.sin(a) * 5).map((v, k) => v + (k === 1 ? 2.5 * age : 0)) as V3), 2 + 4 * age, i); } };
/** the tumbling fall after the blow-up (sky, then the farm): cartwheel spin easing to head-down at IMPACT, backside on fire */
/* r21: rollFall lives in moves.ts (the lens frames his body centre with it) */
const tumbling = (out: Stage, cam: CamInfo, f: number, t: number, place: Place, p: V3) => {
  const r = rollFall(f), fl = Math.sin(f * 0.6), fl2 = Math.sin(f * 0.6 + 1.7), P = (v: V3) => W(place, v);
  const wp = P(p), tl: [number, number] = [cam.pos.x - wp[0], cam.pos.z - wp[2]], tn = Math.hypot(tl[0], tl[1]) || 1;
  put(out, cam, t, HRIDE, "Hride", 1, ...wp, /* the same man out of the seat (a new key read as a spawn) */ { mode: "fall", fallArms: true, roll: r, expr: "shock", noBlob: true, gface: gf({ helm: 1, gog: 2, red: 0.5 }), arms: flung(fl, fl2) }, [tl[0] / tn, tl[1] / tn]);
  const hip = hipOf(p, r, cam);
  glowAt(out, "assfire", P(hip), 0.9 + 0.15 * Math.sin(f * 1.3)); glowAt(out, "assfire2", P([hip[0], hip[1] + 0.25, hip[2]]), 0.5 + 0.1 * Math.sin(f * 1.9 + 1));
  for (let i = 0; i < 5; i++) { const age = ((f + i * 6) % 30) / 30; puffAt(out, `assS${i}`, BLACKSMOKE, P([hip[0], hip[1] + 4 * age, hip[2]]), 0.5 + 1.6 * age, i); }
};
/** where his hips are on a card at p rolled by r (the card turns about its soles in the image plane) */
const hipOf = (p: V3, r: number, cam: CamInfo): V3 => { const h = 0.72, R = cam.right; return [p[0] - R.x * Math.sin(r) * h, p[1] + Math.cos(r) * h, p[2] - R.z * Math.sin(r) * h]; };

// ---- r16 the roof (id 7, #277/#278 "the background characters are super still"): Churchill fidgets while he goons (sway,
// head bob, foot tap, binoculars down on "relax", a wink on "miss"); the generals burst out of the hut door and run to him,
// then never stop: A yells the line flapping, then hops round a small panic circle; B tugs Churchill's sleeve, jabs at the
// hatch, points at the sky, hops
/** bugcheck 2026-11-20 (f630 HAND "card cut by the door slab"): A's straight run from the hatch crossed the hut's east jamb
 *  (x 8.2) and the open plank door (london.ts: hinge 8.2 / 1.46, rotateY -1.8, 1 m). His route now leaves through the doorway's
 *  middle, stays west of the door until past its end, then bends to his mark; detour() keeps it clear. The camera still frames
 *  genAt() (the old straight line), so no lens moves. */
/* r24d (user frame 636: "i thought such clippings were fixed?"): B kept the straight line, which runs along the open door leaf
   (z 1.46 -> 0.49): now B leaves the same way as A (through the doorway's west half, behind the door till past its free end),
   with his wide (fat) body radius in detour() */
const G_OUT: (ReturnType<typeof detour> | undefined)[] = [undefined, undefined];
const genOut = (w: 0 | 1) => { const had = G_OUT[w]; if (had) return had;
  const R = genRun(w), u: P2 = [-Math.cos(-1.8), Math.sin(-1.8)], hinge: P2 = [8.2, 1.46];
  const solids: Solid[] = [{ kind: "box", c: [6.6, 1.3, 3.0], h: [0.6, 1.3, 1.5], name: "hut west of the door" }, { kind: "box", c: [8.8, 1.3, 3.0], h: [0.6, 1.3, 1.5], name: "hut east of the door" },
    { kind: "box", c: [hinge[0] + 0.5 * u[0], 1.05, hinge[1] + 0.5 * u[1]], h: [0.03, 1.05, 0.5], yaw: Math.atan2(u[0], u[1]), name: "hut door" }];
  const K: P2[] = w ? [[R.from[0], R.from[2]], [7.62, 1.4], [7.75, -0.05], [8.7, -1.35], [R.to[0], R.to[2]]] : [[R.from[0], R.from[2]], [7.72, 1.4], [7.95, 0.15], [8.9, -0.9], [R.to[0], R.to[2]]];
  const c = new THREE.CatmullRomCurve3(K.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  return (G_OUT[w] = detour(c.getSpacedPoints(48).map((v): P2 => [v.x, v.z]), solids, 0, w ? radiusOf(GENERAL_B_R) + 0.12 : undefined /* A: the approved route, default radius */)); };
const roofCast = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const P = (v: V3) => W("london", v), binC = 1 - ss(f, 768, 782) * (1 - ss(f, 812, 826));
  put(out, cam, t, CHURCHILL_R, "church", 2, ...P(CH), { expr: f < 779 ? "goon" : f < 808 ? "smug" : f < 818 ? "wink" : "smug", arms: { l: goonArm(f, 0.3), r: binocArm(binC) },
    tilt: 2 * Math.sin(f * 0.07), headTilt: 3 * Math.sin(f * 0.11), tap: f > 690 && f < 776 ? 0.5 + 0.5 * Math.sin(f * 0.5) : 0, speech: say(f, B.RELAX[0], B.RELAX[1]), swaps: [779 / FPS, 808 / FPS, 818 / FPS] }, CH_FACE);
  const faceCh = (p: V3): P2 => { const a = to([p[0], p[2]], [CH[0], CH[2]]), q = W("london", p), b = to([q[0], q[2]], [cam.pos.x, cam.pos.z]); return to([0, 0], [a[0] + b[0], a[1] + b[1]]); };
  // r19 (#314 "stiff hand movements"): A's panic wave = the two arms out of phase, elbow AND hand travelling (a rigid up/down of
  // one pose read stiff), the hands swinging out wide at the top of each wave
  const wave = (ph: number) => { const s1 = Math.sin(f * 0.42 + ph), c1 = Math.cos(f * 0.42 + ph); return A([-0.62 - 0.05 * c1, -0.12 + 0.1 * s1], [-0.74 - 0.16 * c1, -0.6 + 0.26 * s1], "open"); };
  const FLAP = { l: wave(0), r: mir(wave(Math.PI * 0.85)) };
  ([0, 1] as (0 | 1)[]).forEach((w) => {
    const R = genRun(w), AR = genOut(w), L = AR ? AR.len : R.len, d = (g: number) => L * ss(g, R.a, R.b), arr = f >= R.b, fl = Math.sin(f * 0.8 + w), fl2 = Math.sin(f * 0.8 + w + 1.3);
    const RUNARMS = { l: A([-0.5, -0.28 + 0.06 * fl], [-0.62 - 0.05 * fl, -0.86 + 0.1 * fl], "open"), r: A([0.5, -0.28 + 0.06 * fl2], [0.62 + 0.05 * fl2, -0.86 + 0.1 * fl2], "open") };
    let p: V3 = AR ? [AR.at(d(f))[0], 0, AR.at(d(f))[1]] : genAt(w, f), g: ReturnType<typeof gait> | {} = f > R.a && !arr ? gait(d, R.a - 1, f, "run", 4.5) : {}, arms: { l: ArmPose; r: ArmPose } = RUNARMS, mic: Partial<FrontOpts> = {}, dir: P2 = AR ? AR.dir(Math.max(0.2, d(f))) : to([R.from[0], R.from[2]], [R.to[0], R.to[2]]);
    if (arr) { const u = f - R.b;
      if (w === 0) { const ang = 0.1 * Math.max(0, u - 6) * ss(u, 6, 14), c: V3 = [R.to[0] - 0.3, 0, R.to[2] + 0.1]; p = [c[0] + 0.3 * Math.cos(ang), 0, c[2] + 0.3 * Math.sin(ang)]; /* r19: a tighter circle, on his own side (it carried him behind Churchill's head) */
        g = u > 6 ? gait((q) => 0.3 * 0.1 * Math.max(0, q - R.b - 6), R.b + 6, f, "march", 1.4) : {}; { const k = ss(u, 0, 9); arms = { l: mixA(RUNARMS.l, FLAP.l, k), r: mixA(RUNARMS.r, FLAP.r, k) }; } /* r19: eased in from the run (it popped at the arrival) */ dir = u > 6 ? [-Math.sin(ang), Math.cos(ang)] : faceCh(p); }
      else { const v = u % 22, ph = Math.floor(u / 22) % 3, k = backOut(ss(v, 0, 7));
        /* #289 (no random jumping; LESSONS §4 acting): feet planted; an anticipation knee dip 5 f before each gesture change,
           the reach overshoots and settles (backOut), the head pops + nods on the accent, a slow weight sway and breathing.
           Everything eases in from the run's arrival (env), so nothing pops at R.b. */
        const env = ss(u, 0, 8), w5 = (u + 5) % 22, dip = Math.sin(Math.PI * ss(w5, 0, 11)), pop = Math.sin(Math.PI * ss(v, 2, 10));
        mic = { crouch: 0.16 * dip * env, headUp: 0.035 * pop * env, pitch: -0.3 * pop * env, tilt: env * 2.5 * Math.sin(f * 0.09 + 1), headTilt: env * 3 * Math.sin(f * 0.13 + 2), breath: (f / 40) % 1 };
        const TUG = { l: RESTF_L, r: A([0.5, 0.05], [0.95, 0.15], "grab") }, HATCH = { l: RESTF_L, r: POINT_DOWN }, SKY = { l: RESTF_L, r: A([0.4, -0.3], [0.62, -0.9], "point") };
        const S = [TUG, HATCH, SKY], prev = u < 22 ? RUNARMS : S[(ph + 2) % 3], cur = S[ph]; arms = { l: mixA(prev.l, cur.l, k), r: mixA(prev.r, cur.r, k) }; dir = faceCh(p); } }
    // r19 (#315 "why is he talking?"): only A talks, and only on his own line ("sir, Hitler's coming, get in the bunker"); after it
    // both panic with shut mouths (the narrator speaks), the swap hidden in a blink
    const line = w === 0 && f >= B.SIR[0] && f < B.SIR[1] + 2;
    put(out, cam, t, w ? GENERAL_B_R : GENERAL_A_R, w ? "genB" : "genA", 3 + w, ...P(p), { ...g, ...mic, expr: f >= 796 && f < 812 ? "shock" : line ? "yell" : "nervous",
      talk: line ? (Math.sin(f * 1.1) > 0 ? 3 : 2) : -1, speech: w === 0 ? say(f, B.SIR[0], B.SIR[1]) : undefined, arms, swaps: [(w === 0 ? B.SIR[1] + 2 : 622) / FPS, 796 / FPS, 812 / FPS] }, dir); });
};
// ---- the roof cast shared by takes 7 + 10
/** r19 (#317-#319): take 10's General B stands nearly front-on to the take's opening lens (south-east), a little toward the dot:
 *  a 3/4 front, so his face, the glass at his eye and the uniform's pockets, strap + belt all read (side-on the body drew plain) */
const B10_FACE = (p: V3): P2 => { const d = to([p[0], p[2]], [DOT_N[0], DOT_N[2]]), l: P2 = [d[1], -d[0]]; return to([0, 0], [d[0] + 3 * l[0], d[1] + 3 * l[1]]); }; // ~18 deg off the lens toward the dot: near front, the card unmirrored
const generalsAndChurchill = (out: Stage, cam: CamInfo, f: number, t: number, id: number) => {
  const P = (v: V3) => W("london", v);
  // Churchill: gooning at the balustrade facing south; binoculars up, down for his lines
  const binC = id === 7 ? 1 - ss(f, 768, 782) * (1 - ss(f, 812, 826)) : 1; // S8: he doesn't even stop gooning
  const thumb = id === 10 ? ss(f, 1146, 1154) : 0;
  const rArm = thumb > 0 ? mixA(binocArm(binC), THUMB_UP, thumb) : binocArm(binC);
  put(out, cam, t, CHURCHILL_R, "church", 2, ...P(CH), { expr: id === 7 ? (f < 776 ? "goon" : "smug") : "smug", arms: { l: goonArm(f, 0.3), r: rArm },
    speech: id === 7 ? say(f, B.RELAX[0], B.RELAX[1]) : say(f, B.CUZ[0], B.CUZ[1]), swaps: id === 7 ? [776 / FPS] : [] }, CH_FACE);
  // the generals: out of the hatch at "generals", run to him; A yells the line, B points down the hatch; then B squints
  const run = (w: 0 | 1) => { const R = genRun(w), L = R.len, d = (g: number) => L * ss(g, R.a, R.b);
    return { p: genAt(w, f), g: gait(d, R.a - 1, f, "run", 4.5), dir: to([R.from[0], R.from[2]], [R.to[0], R.to[2]]) }; };
  // S5 (#252): no spawn: from the take's start they stand at the wireless set, A with the handset at his ear, B leaning in;
  // on "scream" they jolt (startle) and run to him (a real run speed, #253)
  const atRadio = (w: 0 | 1) => id === 7 && f < genRun(w).a;
  const toRadio = (p: V3): P2 => { const r = to([p[0], p[2]], [RADIO[0], RADIO[2]]), l = to([p[0], p[2]], [cam.pos.x - W("london", [0, 0, 0])[0], cam.pos.z - W("london", [0, 0, 0])[2]]); return to([0, 0], [r[0] + l[0], r[1] + l[1]]); } /* halfway to the lens: their faces read */, jolt = id === 7 && f >= 588 ? startle(f - 588) : 0;
  const a = id === 7 ? run(0) : { p: GA_END, g: { mode: "stand" as FrontOpts["mode"], phase: 0, stride: 1 }, dir: [0, -1] as P2 };
  const b = id === 7 ? run(1) : { p: GB_END, g: { mode: "stand" as FrontOpts["mode"], phase: 0, stride: 1 }, dir: [0, -1] as P2 };
  const arrivedA = id === 10 || f > 640, arrivedB = id === 10 || f > 648;
  /** dialogue cheat: face halfway between Churchill and the lens, so the yell reads in the two-shot */
  const faceCh = (p: V3): P2 => { const a = to([p[0], p[2]], [CH[0], CH[2]]), b = to([p[0], p[2]], [cam.pos.x - W("london", [0, 0, 0])[0], cam.pos.z - W("london", [0, 0, 0])[2]]); return to([0, 0], [a[0] + b[0], a[1] + b[1]]); };
  const upA = ss(f, 612, 622);
  const flap = id === 7 && f > 664 ? 0.12 * Math.sin(f * 0.55) : 0, HANDSET = A([0.34, 0.05], [0.26, -0.42], "fist");
  put(out, cam, t, GENERAL_A_R, "genA", 3, ...P(a.p), { ...a.g, expr: id === 10 ? "nervous" : atRadio(0) ? (f < 588 ? "stern" : "shock") : "yell", speech: id === 7 ? say(f, B.SIR[0], B.SIR[1]) : undefined,
    crouch: 0.15 * jolt, headUp: -0.03 * jolt, swaps: id === 7 ? [588 / FPS] : [],
    arms: id === 7 ? (atRadio(0) ? { l: RESTF_L, r: HANDSET } : { l: mixA(RESTF_L, { ...ARMS_UP, h: [ARMS_UP.h[0], ARMS_UP.h[1] + flap] }, upA), r: mixA(RESTF_R, mir({ ...ARMS_UP, h: [ARMS_UP.h[0], ARMS_UP.h[1] - flap] }), upA) }) : undefined },
    atRadio(0) ? toRadio(a.p) : arrivedA ? faceCh(a.p) : a.dir);
  const sq = id === 10 ? ss(f, B.SQUINT, B.SQUINT + 10) : 0, pk = id === 7 ? ss(f, 650, 662) : 0;
  put(out, cam, t, GENERAL_B_R, "genB", 4, ...P(b.p), { ...b.g, expr: id === 10 ? (f < B.SQUINT + 5 ? "neutral" : "annoyed") : atRadio(1) ? (f < 588 ? "nervous" : "shock") : "yell", pitch: -0.6 * sq, headUp: 0.03 * sq + (atRadio(1) ? -0.03 * jolt : 0), crouch: atRadio(1) ? 0.2 * (1 - jolt) + 0.15 * jolt : undefined,
    speech: id === 10 ? say(f, B.WHY[0], B.WHY[1]) : undefined, swaps: id === 10 ? [(B.SQUINT + 5) / FPS] : [],
    arms: id === 10 ? { l: RESTF_L, r: scopeArm(ss(f, B.SQUINT + 1, B.SQUINT + 13) * (1 - ss(f, 1086, 1098)), 1) } /* r19 (#317) (the glass in his own-side hand at his screen-right eye, the tube up-right into the open sky, never across his face; the 3D glass always draws up-right on this unmirrored card): the glass at his screen-right eye, pointing up-right into the sky, the way his 3/4 face looks (on the left eye the tube crossed his face) */ /* r17 (#296): he squints at the sky through a brass spyglass, lowers it to turn to Churchill */ : arrivedB ? { l: mixA(RESTF_L, CUP_B, ss(f, 650, 656)), r: mixA(RESTF_R, POINT_DOWN, pk) } : undefined }, atRadio(1) ? toRadio(b.p) : arrivedB ? (id === 10 ? turnTo(B10_FACE(b.p), faceCh(b.p), ss(f, 1090, 1098)) /* r18: side-on facing screen right (his card draws the spyglass on that side; it pointed back over his ear facing the dot), then he turns to Churchill */ : faceCh(b.p)) : b.dir);
};

const GO8C = 924; // r23: the star ramps in as he shrinks ("tiny" 930), sized like take 9's so the dot-on-dot join matches
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  beginStage(shotOf(id).light, f / FPS, id, cam);
  const out: Stage = { places: [], fx: [] };
  STAGE[id]?.(out, cam, f, f / FPS, id);
  void placeOf; void fired1; void PINNED_L; void PINNED_R;
  return out;
};
