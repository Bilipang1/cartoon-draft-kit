// The sniper short's cast as lit flat sprites in the 3D world (bridge-template machinery: one canvas per distinct
// drawing in a pool, yaw-only billboards shaded by cardShade(), effects as unlit cards, everything on the NOINK layer).
// Standing people use the 600 x 1000 card; men lying in the snow use the WIDE 1200 x 500 card (finn.ts).
// Acting (ref2 study + user decisions): expression swaps 1-2 f before the word, hidden in a 4 f blink; blinks every
// 0.5-2.3 s; background groups react staggered 2-5 f; trembles alternate every frame; hats fly off only on impact
// (5 f rise, ~28 f float down); chewing swaps the cheek bulge every 5 f.
import * as THREE from "three";
import { Pen, bodyFront, Outfit, Expr, FrontOpts, ArmPose, fxContact, rad } from "./toon";
import { SIMO, SARGE, RED, CIVIL, finn, prone, wrapped, ProneOpts, Wrap, fxBreath, fxHit, fxSnowDump, fxMuzzle, fxSnowPuff, fxBullet, fxFlame, proneMuzzle, WIDE_W, WIDE_H, G } from "./finn";
import {
  FPS, SHOTS, V3, clamp01, smooth, SIMO_P, SARGE_P, SARGE_SINK, HUDDLE, PATROL, OFFICER, SN_X, SN_Z0, SN_Z1, snZ, RIFLE_TIP, HIDE, HOOK_RED, HOOK_SINK, HAT_HITS, HOOK_BANG, BUL_M, BUL_D, BUL_T, BUL_RIDE, BUL_WHIP, bulletAt,
  FARM_SIMO, DOOR, HUNT_LAKE, HUNT_BIRCH, HUNT_RIDGE, BRANCH, BRANCH_HIT, OFFICE_SIMO, OFFICE_CLERK, DUG_OFFICER, DUG_MEN, CUTAWAY,
} from "./story";
import { MOUTH } from "./mouthData";
import { fxMitt, fxCutaway } from "./inserts";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${key}|${w}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Set(this.reqs.map((r) => r.key));
    for (const [k, e] of this.live) if (!want.has(k)) { this.live.delete(k); this.free.push(e); }
    for (const r of this.reqs) {
      let e = this.live.get(r.key);
      if (!e) {
        const i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, r.w, r.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(r.key, e);
      }
      r.tex = e.tex;
    }
    while (this.free.length > 24) this.free.shift()!.tex.dispose();
    this.reqs = [];
  }
}

const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
/** lying men: 1200 x 500 design, ground line at y = 470 */
export const WIDE = (() => { const g = new THREE.PlaneGeometry(WIDE_W * SU, WIDE_H * SU); g.translate(0, (G - WIDE_H / 2) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);

export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false;
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false;
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    } else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = this.mesh.material === this.soft ? 2 : 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "wide"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3; quat: THREE.Quaternion };
export type Stage = { places: Place[]; fx: FxPlace[] };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));
const tmp = new THREE.Vector3();
/** drawing resolution by distance: [canvas w, h, scale from the design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 2.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];
const tierW = (d: number): [number, number, number] =>
  d < 2.2 ? [3600, 1500, 3] : d < 4.5 ? [2400, 1000, 2] : d < 10 ? [1200, 500, 1] : d < 25 ? [600, 250, 0.5] : [300, 125, 0.25];
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = cam.sun.dot(cam.right) * (mirror ? -1 : 1), sy = -cam.sun.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};
/** side view when the lens sees him more from the side than the front; mirrored when he faces screen-left */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  return { side: (tx * dx + tz * dz) / tl < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0 };
};

// ---------------- life ----------------
const LID = [0.5, 1, 1, 0.5];
/** eyelid 0 open .. 1 shut: a blink every 0.8-2.3 s, plus a 4 f blink across each listed swap frame (the new face shows on the shut frames) */
const lidAt = (f: number, i: number, swaps: number[] = []) => {
  for (const fs of swaps) { const k = f - fs + 2; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(25 + 45 * hh(i * 31 + n, 13));
  }
  return 0;
};
/** lip flap from the voice inside [a, b): 0-3; undefined outside (the expression's own mouth) */
const lip = (f: number, a: number, b: number) => (f >= a && f < b ? +MOUTH[Math.max(0, Math.min(MOUTH.length - 1, f))] : undefined);
/** a laugh: the mouth pumps open-wide / half every 3 f, offset per person */
const laughAt = (f: number, i = 0) => [3, 2, 3, 1][Math.floor((f + 2 * i) / 3) % 4];
const chewAt = (f: number, i = 0): Expr => (Math.floor((f + i * 3) / 5) % 2 ? "chew2" : "chew");
/** talking: the open face and the closed face swap every 4 f between a and b */
const talk = (f: number, a: number, b: number, open: Expr, shut: Expr, rest: Expr = shut): Expr => (f < a || f >= b ? rest : Math.floor((f - a) / 4) % 2 ? shut : open);
/** 0 -> 1 -> 0 envelope: up over [a, a + up], held to b, down over [b, b + dn] */
const env = (f: number, a: number, b: number, up = 7, dn = 8) => Math.min(smooth((f - a) / up), 1 - smooth((f - b) / dn));
/** accent bob (ref2: up ~7 % of the head in 1 f, back over 4 f) peaking 2-3 f before each stressed word, in metres */
const accent = (f: number, words: number[], amp = 0.035) => {
  let v = 0;
  for (const w of words) { const k = f - (w - 3); if (k >= 0 && k < 5) v = Math.max(v, k === 0 ? amp : amp * (1 - k / 5)); }
  return v;
};
/** startle take (ref2): 3 f up to 122 %, settle to 100 % over 7 f; 0 before f0 */
const take = (f: number, f0: number) => { const n = f - f0; if (n < 0) return 0; if (n < 3) return 1.22 * smooth(n / 3); return 1 + 0.22 * (1 - smooth((n - 3) / 7)); };
const bob = (f: number, on: boolean, per = 10, amp = 0.025) => { if (!on) return 0; const k = ((f % per) + per) % per; return k === 0 ? amp : k < 5 ? amp * (1 - k / 5) : 0; };
const tremble = (f: number, on: boolean, a = 0.006) => (on ? (f % 2 ? a : -a) : 0);
const easeO = (u: number) => 1 - (1 - clamp01(u)) ** 3;
type P2 = [number, number];

type Who = { i: number; o: Outfit; okey: string };
const SIMO_FARM: Outfit = { ...SIMO, jacket: "#53708c", pants: "#4a4a52", hat: "cap", cap: "#6b4a30", rifle: false, waist: undefined, buttons: "#d9c49a", sash: "#c9a86a" }; // twine belt
const W_SIMO: Who = { i: 1, o: SIMO, okey: "simo" }, W_SARGE: Who = { i: 2, o: SARGE, okey: "sarge" }, W_FARM: Who = { i: 1, o: SIMO_FARM, okey: "simofarm" }, W_SARGE_NH: Who = { i: 2, o: { ...SARGE, hat: null }, okey: "sargenh" };
const W_RED = [0, 1, 2, 3, 4, 5].map((v) => ({ i: 10 + v, o: RED(v), okey: "red" + v }));
const W_OFF: Who = { i: 16, o: { ...RED(2), rifle: false, moustache: "#3a2a1c", cap: "#5a4a3a" }, okey: "officer" };
const W_FINN = [0, 1, 2].map((v) => ({ i: 20 + v, o: finn(v + 1), okey: "finn" + v }));
const W_CIV: Who = { i: 30, o: CIVIL, okey: "civ" };
const W_CLERK: Who = { i: 40, o: { jacket: "#7d8076", pants: "#62655c", boots: "#2f2a26", hat: "cap", cap: "#6f7368", skin: "#efc6a4", moustache: "#7a5a3a", buttons: "#d8c070", waist: "#4a3a28", build: "stout" }, okey: "clerk" };
const W_FINN_BG = [3, 4].map((v) => ({ i: 23 + v, o: finn(v), okey: "finnbg" + v }));

let FNOW = 0; // the frame being staged
/** pupil darts (ref2: 1 f snaps ~22 % of the eye width, then held): per person, a new glance every 40-75 f */
const dart = (i: number) => { const per = 40 + Math.round(35 * hh(i, 3)), n = Math.floor((FNOW + 13 * i) / per), v = hh(n * 7 + i, 9); return v < 0.3 ? -0.8 : v < 0.6 ? 0 : v < 0.8 ? 0.8 : 0.4; };
type StandOpts = { dx?: number; dy?: number; wrap?: Wrap; noBlob?: boolean; hatless?: boolean };
/** a standing / sitting person on the 600 x 1000 card facing the lens (dy < 0 sinks him into a foxhole) */
const stand = (out: Stage, cam: CamInfo, who: Who, at: V3, fo: FrontOpts, opts: StandOpts = {}) => {
  const x = at[0] + (opts.dx ?? 0), y = at[1] + (opts.dy ?? 0), z = at[2];
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)), [w, h, k] = tier(d), light = light2D(cam, false), seed = (who.i % 7) + 1;
  const f2: FrontOpts = { ...fo, light, seed, look: (fo.look ?? 0) + dart(who.i) };
  const o = opts.hatless ? { ...who.o, hat: null } : who.o;
  out.places.push({ key: `F|${who.okey}|${opts.wrap ?? ""}|${opts.hatless ? "nh" : ""}|${fkey(f2)}`, x, y, z, size: [w, h, k],
    draw: (p) => (opts.wrap ? wrapped(p, o, opts.wrap, f2) : bodyFront(p, o, f2)) });
  if (!opts.noBlob && !(opts.dy && opts.dy < -0.1)) out.fx.push({ key: `|blob|contact|${LNAME}`, cw: 128, ch: 128, draw: (p) => fxContact(p, CONTACT[LNAME]), x: at[0], y: 0.02, z: at[2], w: 0.6, h: 0.42, flat: true });
};
/** a man lying in the snow facing (dx, dz), drawn front or side by the lens angle (or forced) */
const lie = (out: Stage, cam: CamInfo, who: Who, at: V3, dir: [number, number], po: Omit<ProneOpts, "view" | "light" | "seed">, force?: "front" | "side", dy = 0) => {
  const v = viewOf(cam, at[0], at[2], dir[0], dir[1]), side = force ? force === "side" : v.side, mirror = side && v.mirror;
  const d = cam.pos.distanceTo(tmp.set(at[0], 0.45, at[2])), [w, h, k] = tierW(d), seed = (who.i % 7) + 1;
  // front: straight on, his back shows above the head by how far the lens looks down; from a 3/4 angle the head card
  // keeps its shoulders and arms and the body lies along the ground on its own card, fixed to his facing
  const tx = cam.pos.x - at[0], tz = cam.pos.z - at[2], th = Math.hypot(tx, tz) || 1, three = !side && (tx * dir[0] + tz * dir[1]) / th < 0.75;
  const elev = Math.atan2(cam.pos.y - 0.45 - at[1] - dy, th);
  const o: ProneOpts = { ...po, look: (po.look ?? 0) + 0.6 * dart(who.i), view: side ? "side" : "front", light: light2D(cam, mirror), seed, ...(side ? {} : three ? { body: "none" as const } : { elev: q(elev, 20) }) };
  if (three) {
    const ob: ProneOpts = { ...po, view: "side", body: "only", light: light2D(cam, false), seed, expr: undefined, blink: 0, talk: undefined, arm: "rest" };
    out.places.push({ key: `B|${who.okey}|${fkey(ob)}`, geo: "wide", x: at[0], y: at[1] + dy, z: at[2], yaw: Math.atan2(-dir[1], dir[0]), size: [w, h, k], draw: (p) => prone(p, who.o, ob) });
  }
  out.places.push({ key: `P|${who.okey}|${fkey(o)}`, geo: "wide", x: at[0], y: at[1] + dy, z: at[2], mirror, size: [w, h, k], draw: (p) => prone(p, who.o, o) });
  // a long contact shadow under the body (side and 3/4 views), so he lies ON the snow
  if ((side || three) && dy > -0.2) out.fx.push({ key: `|blob|contact|${LNAME}`, cw: 128, ch: 128, draw: (p) => fxContact(p, CONTACT[LNAME]), x: at[0] - dir[0] * 0.45, y: at[1] + 0.02, z: at[2] - dir[1] * 0.45, w: 2.1, h: 0.62, flat: true, rot: Math.atan2(-dir[1], dir[0]) });
};
/** a point on a camera-facing card: dxm metres along the card's screen-right, at height y, nudged toward the lens */
const onCard = (cam: CamInfo, at: V3, dxm: number, y: number, toward = 0.15): V3 => {
  const r = new THREE.Vector3(cam.right.x, 0, cam.right.z).normalize(), tx = cam.pos.x - at[0], tz = cam.pos.z - at[2], tl = Math.hypot(tx, tz) || 1;
  return [at[0] + r.x * dxm + (tx / tl) * toward, y, at[2] + r.z * dxm + (tz / tl) * toward];
};
const CONTACT: Record<"day" | "golden" | "night" | "room", string> = { day: "#c7cbe0", golden: "#c9bcd8", night: "#9aa6d4", room: "#a9877a" };
let LNAME: "day" | "golden" | "night" | "room" = "day";

// ---------------- effects ----------------
const hit = (out: Stage, f: number, f0: number, at: V3, size = 0.9) => {
  const n = f - f0;
  if (n >= 0 && n < 13) out.fx.push({ key: `hit${n}`, cw: 500, ch: 500, draw: (p) => fxHit(p, n), x: at[0], y: at[1], z: at[2], w: size, h: size, soft: true });
};
/** a world direction as the lens sees it: its angle on screen and how much of its length shows (1 side-on, 0 end-on) */
const onScreen = (cam: CamInfo, d: V3) => {
  const v = tmp.set(d[0], d[1], d[2]).normalize().applyQuaternion(cam.quat.clone().invert());
  return { rot: Math.atan2(v.y, v.x), fs: Math.hypot(v.x, v.y) };
};
/** the flame tongue out of a muzzle along screen angle rot (its card starts at the muzzle), 7 f */
const flame = (out: Stage, cam: CamInfo, f: number, f0: number, at: V3, rot: number, len = 0.7, fs = 1) => {
  const n = f - f0;
  if (n < 0 || n >= 7) return;
  const r = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quat), u = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quat), w = len * Math.max(0.3, fs);
  const c = tmp.set(at[0], at[1], at[2]).addScaledVector(r, (Math.cos(rot) * (w / 2 - w * 0.05))).addScaledVector(u, Math.sin(rot) * (w / 2 - w * 0.05));
  out.fx.push({ key: `flame${n}`, cw: 600, ch: 240, draw: (p) => fxFlame(p, n), x: c.x, y: c.y, z: c.z, w, h: len * 0.4, rot, soft: true });
};
const muzzle = (out: Stage, f: number, f0: number, at: V3, size = 0.55) => {
  const n = f - f0;
  if (n >= 0 && n < 4) out.fx.push({ key: `muzzle${n}`, cw: 300, ch: 300, draw: (p) => fxMuzzle(p, n), x: at[0], y: at[1], z: at[2], w: size, h: size });
};
const breath = (out: Stage, f: number, f0: number, at: V3, size = 0.55, life = 34, rise = 0.32) => {
  const u = (f - f0) / life;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 34);
  out.fx.push({ key: `breath${uq}`, cw: 400, ch: 300, draw: (p) => fxBreath(p, uq), x: at[0] + 0.08 * u, y: at[1] + rise * u, z: at[2], w: size, h: size * 0.75, soft: true });
};
/** a breath every `per` frames (phase set by i), at the mouth */
const breathing = (out: Stage, f: number, at: V3, i: number, per = 64, size = 0.42, life = 30) => {
  const ph = Math.round(per * hh(i, 5)), n0 = Math.floor((f - ph) / per);
  for (const n of [n0 - 1, n0]) breath(out, f, ph + n * per, at, size, life, 0.1);
};
const puff = (out: Stage, f: number, f0: number, at: V3, size = 0.9, life = 16) => {
  const u = (f - f0) / life;
  if (u < 0 || u >= 1) return;
  const uq = q(u, 16);
  out.fx.push({ key: `spuff${uq}`, cw: 400, ch: 300, draw: (p) => fxSnowPuff(p, uq), x: at[0], y: at[1], z: at[2], w: size, h: size * 0.75, soft: true });
};
const ushankaCard = (p: Pen) => {
  p.ell(150, 120, 70, 52, "#7a6650", 7, 180, 360); p.ell(150, 128, 82, 22, "#8a7f74", 7);
  for (const s of [-1, 1]) p.ell(150 + s * 72, 150, 20, 34, "#7a6650", 6);
  const st: P2[] = []; for (let k = 0; k < 10; k++) { const r = k % 2 ? 6 : 15, b = rad(k * 36 - 90); st.push([150 + r * Math.cos(b), 126 + r * Math.sin(b)]); }
  p.poly(st, "#d23a32", 3);
};
const furcapCard = (p: Pen) => { p.ell(150, 120, 74, 56, "#6a6058", 7, 180, 360); p.ell(150, 128, 86, 24, "#8a7f74", 7); };
/** a hat knocked off at f0 from `at`: 5 f up, ~28 f floating down, drifting and turning */
const flyingHat = (out: Stage, f: number, f0: number, at: V3, card: (p: Pen) => void, key: string, w = 0.4, drift: V3 = [0.03, 0, 0.02]) => {
  const n = f - f0;
  if (n < 0) return;
  const y = n < 5 ? at[1] + 0.55 * easeO(n / 5) : at[1] + 0.55 - (at[1] + 0.5) * smooth((n - 5) / 28);
  if (y > 0.04) out.fx.push({ key, cw: 300, ch: 220, draw: card, x: at[0] + drift[0] * n, y, z: at[2] + drift[2] * n, w, h: w * 0.73, rot: 0.12 * n });
};

// ---------------- the Finnish line ----------------
const line = (out: Stage, cam: CamInfo, id: number, f: number) => {
  // ---- Simo, lying at the front ----
  let arm: ProneOpts["arm"] = "rifle", k = 0, expr: Expr = chewAt(f), lid = lidAt(f, 1), lift = 0, look = 0, force: "front" | "side" | undefined = "side"; // lying men read in profile; front only for the payoff drift
  let lip0 = 0;
  if (id === 5) { arm = "mouth"; k = env(f, 133, 146, 7, 9); expr = f < 144 ? "neutral" : chewAt(f); }
  if (id === 7 || id === 8) lift = 26 * env(f, 258, 400, 4, 8);
  if (id === 9) { lift = 26; lid = f >= 383 && f < 388 ? [0.5, 1, 1, 1, 0.5][f - 383] : lidAt(f, 1); }
  if (id === 10) { arm = "point"; k = env(f, 405, 470, 6, 10); expr = "neutral"; }
  let simoTalk: number | undefined;
  if (id === 11) { arm = "palm"; k = f < 449 ? smooth((f - 446) / 3) : 1 - 0.65 * smooth((f - 454) / 10); expr = "neutral"; simoTalk = lip(f, 449, 469); }
  if (id === 13) { arm = "snow"; k = env(f, 573, 640, 6, 8); expr = f < 578 ? chewAt(f) : f < 603 ? "neutral" : "smile"; simoTalk = lip(f, 578, 603); }
  if (id === 14) expr = "neutral";
  if (id === 15) { look = f >= 694 ? -1 : 0; expr = f >= 694 ? "smile" : chewAt(f); }
  if (id === 18 || id === 23) force = undefined;
  if (id === 21) { arm = "mouth"; k = env(f, 1003, 1014, 6, 8); expr = f >= 1060 && f < 1072 ? "whistle" : chewAt(f); }
  if (id === 30) {
    lid = f < 1678 ? 1 : f < 1682 ? [1, 0.5, 0.5, 0][f - 1678] : lidAt(f, 1, [1731]);
    expr = f < 1733 ? "neutral" : "smug"; lip0 = 0.8; force = "front";
  }
  lie(out, cam, W_SIMO, SIMO_P, [0, 1], { expr, blink: lid, arm, k, dir: id === 10 ? -1 : 1, lift, look, talk: simoTalk, lip: lip0 }, force);
  if (id === 5 && f < 0) { // (macro mitt retired: read as a thought bubble)
    const km = clamp01((f - 100) / 28), kq = q(km, 28);
    out.fx.push({ key: `mitt${kq}`, cw: 600, ch: 600, draw: (p) => fxMitt(p, kq), x: 0.42, y: 0.16, z: 0.62, w: 0.42, h: 0.42 });
    puff(out, f, 113, [0.38, 0.06, 0.66], 0.32, 14);
  }
  if (id === 30) { // the farmer's shot: out of the drift, at the lens
    const tip: V3 = [RIFLE_TIP[0], RIFLE_TIP[1] + 0.01, RIFLE_TIP[2] + 0.06];
    muzzle(out, f, 1771, tip, 0.34);
    flame(out, cam, f, 1771, tip, onScreen(cam, [0, 0.05, 1]).rot, 0.4, onScreen(cam, [0, 0.05, 1]).fs);
    puff(out, f, 1774, [tip[0], tip[1] + 0.06, tip[2]], 0.32, 22); puff(out, f, 1772, [tip[0], 0.06, tip[2] - 0.2], 0.55, 14); // smoke, and the snow the blast kicks up
    return;
  }
  // ---- the sergeant, kneeling in his foxhole ----
  let sExpr: Expr = "stern", sLid = lidAt(f, 2), tilt = 0, sdx = 0, sdy = 0, frost = 0, sweat: number | undefined, look2 = 0.6, sTalk: number | undefined;
  let arms: { l?: ArmPose; r?: ArmPose } | undefined;
  const GRAB: ArmPose = { e: [0.75, 0.15], h: [1.45, 0.75], front: true, hold: "grab" };
  if (id === 5 || id === 6) look2 = 1;
  if (id === 7) {
    const g = smooth((f - 254) / 4);
    arms = { r: { e: [0.32 + 0.43 * g, 0.42 - 0.27 * g], h: [0.3 + 1.5 * g, 0.85 - 0.32 * g], front: true, hold: g > 0.5 ? "grab" : "open" } };
    tilt = 12 * g; sExpr = f < 256 ? "stern" : "angry"; sLid = lidAt(f, 2, [256]); sTalk = lip(f, 293, 338);
    sdy = f >= 254 ? 0.03 * (take(f, 254) - 1) : 0; sdx = 0.4 * g; // he lunges over to grab the collar sdy += accent(f, [259, 324]); sweat = f >= 300 ? smooth((f - 300) / 20) : undefined;
  }
  if (id === 8) { arms = { r: GRAB, l: { e: [-0.35, 0.05], h: [-0.25, -0.35], hold: "fist", front: true } }; tilt = 12; sExpr = "angry"; sTalk = lip(f, 338, 366); sdy = accent(f, [344, 360], 0.045); sweat = 1; }
  if (id === 9) { arms = { r: GRAB }; tilt = 12; sExpr = "angry"; sweat = 1; }
  if (id === 10) { arms = { r: GRAB }; tilt = 12; sExpr = "angry"; look2 = 1; }
  if (id === 11) { sExpr = "nervous"; sLid = lidAt(f, 2, [446, 466]); }
  if (id === 12) {
    sExpr = "angry"; sTalk = lip(f, 471, 541); sdx = tremble(f, f >= 500, 0.005); frost = 0.25 * smooth((f - 500) / 30);
    arms = { l: { e: [-0.42, 0.12], h: [-0.3 + 0.04 * Math.sin(f * 1.7), -0.28], hold: "fist", front: true }, r: { e: [0.42, 0.12], h: [0.3, -0.28 + 0.04 * Math.sin(f * 1.9)], hold: "fist", front: true } };
    sdy = accent(f, [482, 511, 524], 0.045);
  }
  if (id === 13) { sExpr = f < 590 ? "stern" : "wide"; sLid = lidAt(f, 2, [590]); look2 = 1; }
  if (id === 14) { sExpr = f < BRANCH_HIT ? "freeze" : "shock"; sLid = lidAt(f, 2, [BRANCH_HIT]); }
  const flat = (id === 15 && f >= 686) || (id >= 16 && id <= 18);
  if (id === 15 && !flat) {
    sExpr = "shock"; sLid = lidAt(f, 2, [670]); sdy = f >= 670 ? 0.07 * take(f, 670) : 0;
    arms = { l: { e: [-0.45, -0.1], h: [-0.55, -0.5], hold: "open", front: true }, r: { e: [0.45, -0.1], h: [0.55, -0.5], hold: "open", front: true } };
  }
  if (id >= 19 && id <= 22) { sExpr = id === 19 ? (f % 4 < 2 ? "freeze" : "nervous") : "freeze"; frost = id === 19 ? 0.3 + 0.7 * smooth((f - 884) / 22) : 1; sdx = tremble(f, true, 0.004); sLid = id === 19 ? (f >= 900 && f < 905 ? [0.5, 1, 1, 1, 0.5][f - 900] : 0) : lidAt(f, 2); }
  if (id === 23 || id === 24) { sExpr = "freeze"; frost = 1; }
  if (flat) {
    lie(out, cam, W_SARGE_NH, [SARGE_P[0] - 0.45, 0, SARGE_P[2] + 0.3], [0, 1], { expr: "dazed", blink: 0, arm: "rest", dir: 1, down: 1, frost }, "front");
    if (id === 15) { flyingHat(out, f, 686, [SARGE_P[0], 1.25, SARGE_P[2] + 0.1], furcapCard, "furcap", 0.42, [0.02, 0, 0.015]); puff(out, f, 690, [SARGE_P[0], 0.25, SARGE_P[2] + 0.5], 1.1, 18); }
  } else {
    stand(out, cam, W_SARGE, SARGE_P, { mode: "stand", expr: sExpr, blink: sLid, look: look2, tilt, frost, sweat, arms, talk: sTalk }, { dx: sdx, dy: -SARGE_SINK + sdy });
    // the others breathe clouds in the cold; Simo never does (the payoff)
    if (id <= 22) breathing(out, f, [SARGE_P[0] - 0.4, 0.74 + sdy, SARGE_P[2] + 0.45], 2, 58, 0.32);
  }
  if (id === 21) breath(out, f, 1062, [SARGE_P[0] - 0.35, 0.8, SARGE_P[2] + 0.4], 0.95, 40);
  if (id === 12) for (const f0 of [486, 512, 528]) breath(out, f, f0, [SARGE_P[0] - 0.35, 0.8, SARGE_P[2] + 0.35], 0.42, 26);
  // ---- two more riflemen further down the trench, background ----
  W_FINN_BG.forEach((who, i) => stand(out, cam, who, [2.3 + 1.5 * i, 0, -0.9 - 0.3 * i], { mode: "stand", expr: id >= 18 ? "freeze" : i ? "stern" : "nervous", blink: 0, look: -1 }, { dy: -SARGE_SINK - 0.05 }));
  // ---- the men behind, wrapped in whatever they found from "deeper into the night" on ----
  const wraps: Wrap[] = ["blanket", "rug", "cloth"];
  HUDDLE.forEach((at, i) => {
    const cold = id >= 18;
    const ex: Expr = cold ? ((f + 3 * i) % 6 < 3 ? "freeze" : "nervous") : i === 1 ? "nervous" : "stern";
    stand(out, cam, W_FINN[i], at, { mode: "sit", expr: ex, blink: lidAt(f, 20 + i), look: 0.5 }, { dx: tremble(f + i, cold, 0.007), wrap: cold ? wraps[i] : undefined });
    if (id <= 22) breathing(out, f, [at[0] + 0.25, 0.72, at[2] + 0.3], 20 + i, 52, 0.32);
  });
  // ---- the bough: the bullet streaks in, the hit, its snow comes down on the sergeant ----
  if (id === 14) {
    const n = f - (BRANCH_HIT - 6);
    // in from screen right (from the Red side, clear of the wide lens at z 4.6)
    if (n >= 0 && n < 6) { const u = n / 6, sc = onScreen(cam, [-3, -0.5, -0.8]), fs = q(sc.fs, 16); out.fx.push({ key: `bullet|${fs}|0`, cw: 800, ch: 800, draw: (p) => fxBullet(p, fs, 0), x: BRANCH[0] + 3 * (1 - u), y: BRANCH[1] + 0.5 * (1 - u), z: BRANCH[2] + 0.8 * (1 - u), w: 1.2, h: 1.2, rot: sc.rot, soft: true }); }
    hit(out, f, BRANCH_HIT, BRANCH, 0.8);
    const u = (f - BRANCH_HIT - 1) / 30;
    if (u >= 0 && u < 1) { const uq = q(u, 30); out.fx.push({ key: `dump${uq}`, cw: 300, ch: 600, draw: (p) => fxSnowDump(p, uq), x: BRANCH[0] + 0.1, y: BRANCH[1] - 1.2, z: BRANCH[2] + 0.05, w: 1.1, h: 2.4 }); }
  }
};

/** the Red snipers at the camp edge facing the Finns: grinning at night, crawling in, clouds over their heads at sunrise */
const snipers = (out: Stage, cam: CamInfo, id: number, f: number) => {
  SN_X.forEach((x, i) => {
    const ph = ((f / 18 + 0.37 * i) % 1 + 1) % 1, surge = id === 22 ? -0.05 * Math.sin(ph * Math.PI * 2) : 0;
    const who = W_RED[i], z = id <= 21 ? SN_Z0 : id === 22 ? snZ(f) + surge + 0.35 * (i - 1) : SN_Z1, at: V3 = [x * (id === 22 ? 1.6 : 1), 0, z]; // the crawl: an echelon, each man a body length off the next
    let expr: Expr = "smug", arm: ProneOpts["arm"] = "rifle", dy = 0, lid = lidAt(f, who.i), hatGone = false;
    let rTalk: number | undefined;
    if (id === 16) { const sw = 744 + 3 * i; expr = f < sw ? "grin" : "laugh"; rTalk = f >= sw ? laughAt(f, i) : undefined; dy = bob(f + i * 3, f >= sw, 10, 0.02); lid = lidAt(f, who.i, [sw]); if (i === 1) arm = "mug"; }
    if (id === 22) { expr = i === 1 ? "aim" : "stern"; arm = "crawl"; }
    const puffF = 1586 + 5 * i; // "white cloud" (f1592): each one blows a big cloud in turn
    if (id === 29) { expr = f >= puffF - 3 && f < puffF + 6 ? "whistle" : i === 1 || f >= puffF + 6 ? "smug" : (f + 40 * i) % 120 < 60 ? "neutral" : "stern"; lid = lidAt(f, who.i, [puffF - 3, puffF + 6]); dy = accent(f, [1570 + 2 * i], 0.03); }
    if (id === 31 && i === 1) { hatGone = f >= 1781; expr = hatGone ? "shock" : "smug"; lid = lidAt(f, who.i, [1781]); }
    if (id === 31 && i !== 1) { expr = f >= 1784 + 2 * i ? "shock" : "neutral"; lid = lidAt(f, who.i, [1784 + 2 * i]); }
    const o = hatGone ? { ...who.o, hat: null } : who.o;
    lie(out, cam, { ...who, o, okey: who.okey + (hatGone ? "nh" : "") }, at, [0, -1], { expr, blink: lid, arm, phase: q(id === 22 ? ph : ((f / 16) % 1 + 1) % 1, 12), talk: rTalk, lip: id === 31 ? 0.3 : 0 }, id === 22 ? "side" : "front", dy); // 31: the drift hides the elbows (they read as spider legs)
    // their breath: thin puffs at night, a big white cloud lit from behind once the sun is up
    if (id >= 29) {
      if (!(id === 31 && i === 1 && f >= 1781)) for (let n = -2; n < 6; n++) { const f0 = 1490 + n * 44 + i * 15; if (f0 < 1560 || f0 > 1650) breath(out, f, f0, [x, 0.78, z - 0.2], 0.8, 54, 0.16); }
      breath(out, f, puffF, [x, 1.15, z - 0.2], 0.95, 72, 0.45); // the big one floats up over his head
    }
    else if (id !== 22) breathing(out, f, [x + 0.22, 0.5, z - 0.3], who.i, 60, 0.32);
    if (id === 31 && i === 1) { flyingHat(out, f, 1781, [x, 0.75, z - 0.1], ushankaCard, "ushankaFly", 0.38, [0.02, 0, -0.01]); hit(out, f, 1781, [x, 0.78, z - 0.15], 0.7); }
  });
};

/** everything with a face in shot `id` at frame f */
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  FNOW = f;
  LNAME = SHOTS[id - 1].light;
  // 1 the hook: BANG at the lens
  if (id === 1) { // seen from his left front, the rifle aimed screen-right: flash, flame tongue, recoil kick, smoke, a snow blast
    const B = HOOK_BANG, kick = f < B ? 0 : f < B + 2 ? 1 : Math.max(0, 1 - (f - B - 1) / 6) ** 1.5, mir = viewOf(cam, HIDE[0], HIDE[2], 0, 1).mirror, sx = mir ? -1 : 1;
    lie(out, cam, W_SIMO, HIDE, [0, 1], { expr: "aim", blink: f >= B && f < B + 2 ? 1 : 0, arm: "rifle", lift: 0, kick: q(kick, 12) }, "side");
    const m = proneMuzzle(W_SIMO.o, (W_SIMO.i % 7) + 1, 0, q(kick, 12)), mz = onCard(cam, HIDE, sx * m.x * SU, m.y * SU, 0.05), rot = mir ? Math.PI - m.up : m.up;
    muzzle(out, f, B, mz, 0.42);
    flame(out, cam, f, B, mz, rot, 0.6);
    puff(out, f, B + 1, mz, 0.55, 30); puff(out, f, B + 3, [mz[0], mz[1] + 0.12, mz[2]], 0.75, 30); // smoke that lingers
    puff(out, f, B + 1, [mz[0], 0.08, mz[2] + 0.2], 0.9, 16);
  }
  // 2 the slow-motion bullet: out of the muzzle in a lick of flame, a white streak behind it, into the middle ushanka
  if (id === 2 && f < HAT_HITS[1]) {
    const b = bulletAt(f), sc = onScreen(cam, BUL_D), n = f - BUL_RIDE, fs = q(sc.fs, 16), spin = q(((n * 0.09) % 1 + 1) % 1, 12);
    const bw = f < BUL_WHIP - 1 ? 0.2 : 0.42; // seen from behind it grows to read big in front of the soldiers (ref 15 f56)
    out.fx.push({ key: `bullet|${fs}|${spin}`, cw: 800, ch: 800, draw: (p) => fxBullet(p, fs, spin), x: b[0], y: b[1], z: b[2], w: bw, h: bw, rot: sc.rot, soft: true });
    out.fx.push({ key: `bullet|${fs}|${spin}`, cw: 800, ch: 800, draw: (p) => fxBullet(p, fs, spin), x: b[0], y: b[1], z: b[2], w: bw, h: bw, rot: sc.rot });
    flame(out, cam, f, BUL_RIDE - 3, BUL_M, sc.rot, 0.16, sc.fs);
    puff(out, f, BUL_RIDE + 1, BUL_M, 0.3, 14);
  }
  // 2 three ushankas pop off over the bank
  if (id === 2) HOOK_RED.forEach((at, i) => {
    const t = HAT_HITS[i], gone = f >= t, hitHead = i === 1 && gone, ex: Expr = hitHead ? (f < t + 3 ? "shock" : "dazed") : gone ? "shock" : i === 1 ? "whistle" : "neutral";
    const tip = hitHead ? smooth((f - t - 2) / 8) : 0;
    stand(out, cam, W_RED[i + 3], at, { mode: "stand", expr: ex, blink: lidAt(f, 13 + i, [t]), look: 0, tilt: -28 * tip, headTilt: hitHead ? -10 * smooth((f - t) / 3) : 0 },
      { dy: -HOOK_SINK + (gone ? 0.05 * (take(f, t) - 1) : 0) - 0.3 * tip, hatless: gone, noBlob: true });
    const top: V3 = [at[0], 1.7 - HOOK_SINK + 0.18, at[2]];
    flyingHat(out, f, t, top, ushankaCard, "ushankaFly", 0.4, [0.02 * (i - 1), 0, 0.03]);
    hit(out, f, t, [at[0], top[1], at[2] - 0.1], 0.75);
  });
  // 3 the farmer with his pitchfork, chewing a straw
  if (id === 3) stand(out, cam, W_FARM, FARM_SIMO, { mode: "stand", expr: chewAt(f), blink: lidAt(f, 1), straw: true, headTilt: -3,
    arms: { r: { e: [0.32, 0.4], h: [0.36, 0.72], hold: "pitchfork", front: true } } });
  // 4 the recruiting office: against the height rod he barely reaches the 150 mark (no clerk: a second face here confused the hook)
  if (id === 4) {
    // pitchfork planted at his side (taller than him); a nod on "barely", up on his toes for the bar on "five feet", back down on "tall"
    const reach = f < 73 ? 0 : f < 90 ? Math.min(take(f, 72), 1.1) : 1 - smooth((f - 89) / 3);
    stand(out, cam, W_FARM, OFFICE_SIMO, { mode: "stand", expr: f >= 73 && f < 90 ? "pained" : chewAt(f), blink: lidAt(f, 1, [73, 90]), look: f >= 73 && f < 90 ? 1 : -1, straw: true,
      headTilt: 5 * reach, arms: { l: { e: [-0.3, 0.42], h: [-0.42, 0.72], hold: "pitchfork", front: true } } }, { noBlob: false, dy: 0.03 * reach + accent(f, [60]) - (f >= 90 && f < 96 ? 0.012 * (1 - (f - 90) / 6) : 0) });
  }
  if ((id >= 5 && id <= 23 && id !== 17) || id === 30) line(out, cam, id, f);
  if (id >= 24 && id <= 26) { // every single hunt: the same lie and chew, three places, three times of day
    const at = id === 24 ? HUNT_LAKE : id === 25 ? HUNT_BIRCH : HUNT_RIDGE;
    lie(out, cam, W_SIMO, at, [0, 1], { expr: chewAt(f), blink: lidAt(f, 1), arm: id === 26 ? "mouth" : "rifle", k: id === 26 ? env(f, 1279, 1286, 4, 6) : 0, dir: 1 }, "side");
  }
  // 6 the patrol at their fire, laughing (and two more men by the tents); 17 the officer in the dugout with the bullet and his tea
  if (id === 6) {
    stand(out, cam, W_RED[3], [-9.6, 0, 58.6], { mode: "stand", expr: "grin", blink: 0, look: 1 });
    stand(out, cam, W_RED[4], [3.6, 0, 58.4], { mode: "stand", expr: "smug", blink: 0, look: -1, arms: { r: { e: [0.35, 0.3], h: [0.25, 0.55], hold: "mug", front: true } } });
  }
  if (id === 17) DUG_MEN.forEach((at, i) => stand(out, cam, W_RED[i], at, { mode: "sit", expr: f >= 790 + 3 * i ? "laugh" : "grin", blink: lidAt(f, 10 + i), look: 1, talk: f >= 790 + 3 * i ? laughAt(f, i) : undefined },
    { dy: bob(f + 3 * i, f >= 790 + 3 * i, 9, 0.025) }));
  if (id === 6) {
    PATROL.forEach((at, i) => {
      const sw = 222 + 3 * i, big = id === 6 ? f >= sw : true;
      const ex: Expr = big ? "laugh" : "grin";
      const arms: { l?: ArmPose; r?: ArmPose } | undefined = i === 0 ? { l: { e: [-0.3, 0.42], h: [-0.05, 0.62], hold: "mug", front: true } }
        : i === 2 ? { r: { e: [0.4, 0.35], h: [0.34, 0.72 + (big ? 0.08 * Math.sin(f * 0.9) : 0)], hold: "open", front: true } } : undefined;
      stand(out, cam, W_RED[i], at, { mode: "stand", expr: ex, blink: lidAt(f, 10 + i, id === 6 ? [sw] : []), look: 0, headTilt: big ? (i - 1) * 5 : 0, arms, talk: big && id === 6 ? laughAt(f, i) : undefined },
        { dy: id === 6 ? bob(f + 3 * i, big, 9, 0.03) : 0 });
    });
  }
  if (id === 6 || id === 17) {
    const raise = id === 17 ? env(f, 774, 800, 6, 6) : 0, pocket = id === 17 ? env(f, 802, 812, 4, 6) : 0, sip = id === 17 ? env(f, 813, 900, 8, 8) : 0;
    const r: ArmPose = raise > 0.02 ? { e: [0.38, 0.3 - 0.45 * raise], h: [0.3, 0.75 - 1.05 * raise], hold: "bullet", front: true }
      : pocket > 0.02 ? { e: [0.36, 0.42], h: [0.08, 0.55], hold: "fist", front: true } : { e: [0.32, 0.42], h: [0.22, 0.8], front: false };
    const l: ArmPose = { e: [-0.32, 0.42 - 0.3 * sip], h: [-0.12 - 0.04 * sip, 0.7 - 0.62 * sip], hold: "mug", front: true };
    const ex: Expr = id === 6 ? "laugh" : sip > 0.6 ? "smile_closed" : raise > 0.5 ? "smug" : talk(f, 765, 800, "grin", "smug");
    stand(out, cam, W_OFF, id === 17 ? DUG_OFFICER : OFFICER, { mode: "stand", expr: ex, blink: lidAt(f, 16, id === 17 ? [779, 812] : []), look: 0, headTilt: id === 17 ? -4 + 8 * raise : 0, arms: { l, r },
      talk: id === 17 ? (sip > 0.6 ? undefined : lip(f, 763, 828)) : laughAt(f, 5) },
      { dy: id === 17 ? accent(f, [781, 798, 825], 0.03) : bob(f, f >= 228, 9, 0.03) });

  }
  if (id === 16 || id === 22 || id === 23 || id >= 29) snipers(out, cam, id, f);
  // 28 the cutaway: snow on the tongue cools the breath, and no cloud comes out
  if (id === 28) out.fx.push({ key: `cut${f}`, cw: 720, ch: 1290, draw: (p) => fxCutaway(p, f), x: CUTAWAY[0], y: CUTAWAY[1], z: CUTAWAY[2], w: 1.46, h: 2.62 });
  // 27 the villager: out of the door, a stretch, breath clouds
  if (id === 27) {
    const z = DOOR[2] - 0.8 + 1.0 * smooth((f - 1296) / 18), walking = id === 27 && f < 1314;
    let expr: Expr = "smile_closed", k = 0, arms: { l?: ArmPose; r?: ArmPose } | undefined, dx = 0;
    if (id === 27) {
      const st = env(f, 1318, 1340, 7, 9);
      if (st > 0.02) arms = { l: { e: [-0.5, -0.2 * st], h: [-0.45, -0.85 * st + 0.6 * (1 - st)], hold: "fist" }, r: { e: [0.5, -0.2 * st], h: [0.45, -0.85 * st + 0.6 * (1 - st)], hold: "fist" } };
      expr = st > 0.5 ? "relief_open" : f > 1350 && (f - 1356) % 20 < 9 ? "whistle" : "smile_closed";
    } else {
      k = env(f, 1412, 1422, 7, 7);
      expr = f < 1424 ? "neutral" : f < 1440 ? chewAt(f) : f < 1456 ? "pained" : f < 1468 ? chewAt(f) : f < 1480 ? "whistle" : f < 1494 ? "wide" : "smile";
      dx = tremble(f, f >= 1440 && f < 1456, 0.006);
    }
    stand(out, cam, W_CIV, [DOOR[0], 0, z], { mode: walking ? "stroll" : "stand", phase: (f / 30) * 0.9, expr, blink: lidAt(f, 30, [1318]), prop: arms ? null : ["mouth", k], arms },
      { dx, dy: 0 });
    if (id === 27) for (const f0 of [1356, 1376, 1396]) breath(out, f, f0, [DOOR[0] + 0.25, 1.32, z + 0.3], 0.6, 32);
  }
  return out;
};
export { FPS };
