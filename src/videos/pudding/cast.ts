// Pudding cast (2026-11-11, user: "switch Pudding to the shared engine's motion"): the motion is the shared engine's
// (src/engine/act.ts: put = Cat Army r15 + motion study r2-r12e + Harald; gait, turnTo, take, backOut, spring), so every
// approved motion fix lands here too. What stays local: the stage renderer (harald/world.ts cast loop), the contact
// blob in Pudding's palette, toCard with a scale, and the story math helpers (lerp here is unclamped).
import * as THREE from "three";
import { Pen, bodySide, fxShadow, fxContact, Outfit, SideOpts, ArmPose } from "./toon";
import { LIGHTS, LightName } from "../../engine/lights";
import { NOINK } from "../../engine/ink";
import { cardShade, blobMaterial, CARD_K } from "../../engine/cardshade";
import { put as enginePut, putSide as enginePutSide, beginStage, lidAt, light2D, seedOf, tier, fkey, Opt as EngineOpt, Place, FxPlace, Stage, CamInfo as EngineCam } from "../../engine/act";
export { gait, turnTo, spring, backOut, take } from "../../engine/act";
export type { Place, FxPlace, Stage };

export const FPS = 30;
type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------------- canvas pool (harald/cast.ts) ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return { cv, tex, w, h }; };
export class Pool {
  private live = new Map<string, Entry>(); private free: Entry[] = []; private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) { const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw }; this.reqs.push(r); return r; }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g)); e.tex.needsUpdate = true; this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216, HEADROOM = 400, HSIDE = 260;
const BODY = (() => { const g = new THREE.PlaneGeometry((600 + 2 * HSIDE) * SU, (1000 + HEADROOM) * SU); g.translate(0, (975 - (1000 - HEADROOM) / 2) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide })); this.mat.alphaToCoverage = false;
    this.mesh = new THREE.Mesh(BODY, this.mat);
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.visible = false; this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK); this.mesh.frustumCulled = false;
    parent.add(this.mesh);
  }
  bind() { const t = this.r?.tex; if (t) this.mat.map = t; }
}
class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat); this.mesh.visible = false; this.mesh.layers.set(NOINK); this.mesh.frustumCulled = false; parent.add(this.mesh);
  }
  bind(soft: boolean) {
    const t = this.r?.tex; if (!t) return;
    if (this.r!.key.includes("|blob|")) { if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; } this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5; }
    else { this.mat.map = t; this.soft.map = t; this.mesh.material = soft ? this.soft : this.mat; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type CamInfo = EngineCam & { sun: THREE.Vector3; light: LightName };

const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.26, 0.29, 0.56], golden: [0.27, 0.28, 0.52], night: [0.2, 0.2, 0.42], interior: [0.36, 0.38, 0.5], nightin: [0.3, 0.26, 0.42] }; // interior: azure (c1 palette), was a violet .4/.32/.36
const TAIL: [number, number, number] = [0.48, 0.48, 0.88];
/** contact pool under the feet + by day a soft tail away from the sun (harald/cast.ts blob) */
const blob = (out: Stage, cam: CamInfo, x: number, y: number, z: number, sc = 1) => {
  const S = cam.sun, hl = Math.hypot(S.x, S.z) || 1, ox = -S.x / hl, oz = -S.z / hl, rot = Math.atan2(-ox, -oz);
  if (cam.light === "day" && !LIGHTS.day.actorShadow) {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, S.y))), len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h, tc = hexOf(TAIL, 1);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c, w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[cam.light], 1);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc, w: 0.6 * sc, h: 0.44 * sc, flat: true, rot });
};

export type Opt = EngineOpt;
/** one character: the engine's put() (turns with the lens, blinks, accent pops, walk micro-motion, talking / listening
 *  heads, laughs). The contact blob is Pudding's own palette, so the engine's blob is switched off here. */
export const put = (out: Stage, cam: CamInfo, t: number, o: Outfit, okey: string, i: number, x: number, y: number, z: number, op: Opt = {}, dir: [number, number] = [0, -1]) => {
  beginStage(cam.light, t, 0, cam);
  enginePut(out, cam, t, o, okey, i, x, y, z, { ...op, noBlob: true }, dir);
  if (!op.noBlob && op.mode !== "fall") blob(out, cam, x, y, z, op.scale ?? 1);
};
/** a TRUE profile card (bodySide, faces screen-right; mirror = faces screen-left), e.g. a prop held in both hands seen side-on */
export const putSide = (out: Stage, cam: CamInfo, t: number, o: Outfit, okey: string, i: number, x: number, y: number, z: number, op: SideOpts & { mirror?: boolean }, swaps: number[] = []) => {
  beginStage(cam.light, t, 0, cam);
  enginePutSide(out, cam, t, o, okey, i, x, y, z, { ...op, noBlob: true }, swaps); // the engine's (2026-11-12), Pudding's own blob
  blob(out, cam, x, y, z);
};
/** a world point on a front card's 600 x 1000 design canvas (cards stand parallel to the image plane) */
export { toCard } from "../../engine/act"; // with the card scale, since 2026-11-12
export { mixA as mixArm } from "../../engine/arms";

// ---------------- the stage renderer (harald/world.ts cast loop) ----------------
export class StageRenderer {
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3();
  constructor(private root: THREE.Object3D) {}
  render(st: Stage, cam: THREE.PerspectiveCamera, look: THREE.Vector3, actorShadow: boolean) {
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    const camYaw = Math.atan2(cam.position.x - look.x, cam.position.z - look.z);
    let ai = 0; const used: Actor[] = [];
    for (const p of st.places) {
      const sc = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc, p.z), 3.5 * Math.max(1, sc)))) continue;
      while (this.actors.length <= ai) this.actors.push(new Actor(this.root));
      const a = this.actors[ai++], [w, h, k] = p.size ?? tier(cam.position.distanceTo(this.v.set(p.x, p.y + 1.2, p.z)) / sc);
      a.r = this.pool.req(p.key, Math.round((w * (600 + 2 * HSIDE)) / 600), Math.round((h * (1000 + HEADROOM)) / 1000), k, (pen) => { pen.g.translate(HSIDE, HEADROOM); p.draw(pen); });
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y + 0.02, p.z);
      // above ~25 deg the card leans back about its feet toward the lens; the drawing matches it (elDeg)
      const elc = Math.atan2(cam.position.y - (p.y + 1.1 * sc), Math.hypot(cam.position.x - p.x, cam.position.z - p.z));
      a.mesh.rotation.set(-Math.max(0, elc - 0.436) * ((Math.PI / 2) / (Math.PI / 2 - 0.436)), camYaw, p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc : sc, sc, sc); a.mesh.castShadow = actorShadow; used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0; const fused: [Fx, boolean][] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      while (this.fxs.length <= fi) this.fxs.push(new Fx(this.root));
      const e = this.fxs[fi++]; e.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); e.mesh.visible = true; e.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e.mesh.quaternion.copy(cam.quaternion); e.mesh.rotateZ(p.rot ?? 0); }
      e.mesh.scale.set(p.w, p.h, 1); fused.push([e, !!p.soft]);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const [e, s] of fused) e.bind(s);
  }
}
