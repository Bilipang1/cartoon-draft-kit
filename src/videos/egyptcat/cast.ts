// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, fxBurst, fxPuff, fxShadow, fxContact, fxBow, catArt, chariotArt, persian, archer, villager, PHARAOH, KING, PRIEST,
  Outfit, Expr, FrontOpts, SideOpts, ArmPose, CatOpts,
} from "./toon";
import {
  FPS, SHOTS, V3, smooth, clamp01, lerp, WALL_H, WALL_Z, WALK_Z, WX, EG_ROWS, TEMPLE, STREET, KING_CAMP, pFront, LOOSE_AT, CAT_SIT, DROP1, DROP2, DROP_ALL,
  runX, shoveX, CHARIOT,
  camAt,
} from "./story";
import { mouthAt } from "./mouthData";
import { BRAZIERS, CARTS, CHESTS } from "./egypt";
import { LIGHTS, LightName } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
/** wide card (chariot + horse): 1200 x 1000 design units, soles at y = 975 */
export const WIDE_GEO = (() => { const g = new THREE.PlaneGeometry(1200 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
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
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "wide"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: LightName = "day";
let CUR_T = 0; // stage time (s), for the cats' acting
let CUR_ID = 1; // shot being staged
/** each shot's whole lens path (every 3 f), so near-lens culling is decided once per shot: nobody pops out mid-move */
const PATHS = new Map<number, THREE.Vector3[]>();
const lensPath = (id: number) => {
  let p = PATHS.get(id);
  if (!p) { const s = SHOTS[id - 1]; p = []; for (let f = s.a; f <= s.b; f += 3) p.push(new THREE.Vector3(...camAt(id, f).pos)); PATHS.set(id, p); }
  return p;
};
const onLens = (x: number, y: number, z: number, r: number) => lensPath(CUR_ID).some((c) => Math.hypot(c.x - x, c.z - z) < r && Math.abs(c.y - y - 1) < 2.5);
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { c, side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
/** idle breathing phase 0..1: one breath per 3.2 s, 3 offsets so a halted crowd shares canvases, 48 steps (~1 design unit) */
const breathAt = (t: number, i: number) => q((((t / 3.2 + (i % 3) / 3) % 1) + 1) % 1, 48);
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
// blue-dominant multiply: on orange wood (linear ~[.78, .43, .12]) a low-blue ratio reads brown, so blue stays ~7x red
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.15, 0.2, 0.52], golden: [0.17, 0.2, 0.5], night: [0.2, 0.2, 0.42] };
const TAIL: [number, number, number] = [0.36, 0.36, 0.9];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.6 * sc, h: 0.44 * sc, flat: true, rot });
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
type Opt = { expr?: Expr; arms?: FrontOpts["arms"]; mode?: FrontOpts["mode"]; phase?: number; tilt?: number; headTilt?: number; talk?: number; look?: number; side?: SideOpts; forceSide?: boolean; scale?: number; swaps?: number[]; noBlob?: boolean; facing?: -1 | 0 | 1; stone?: boolean };
const PERS = Array.from({ length: 6 }, (_, v) => persian(v)), ARCH = Array.from({ length: 4 }, (_, v) => archer(v)), VILL = Array.from({ length: 4 }, (_, v) => villager(v));
/** posed arms: a cat held up high in both hands, a shield + a cat up by the scruff, a cat at the chest, empty hands up */
const CAT_UP = (coat: number, k = 1): FrontOpts["arms"] => ({
  l: { e: [-0.32, lerp(0.25, -0.72, k)], h: [0.06, lerp(0.42, -1.62, k)] },
  r: { e: [0.32, lerp(0.25, -0.72, k)], h: [-0.06, lerp(0.42, -1.62, k)], hold: "cat", coat },
});
const SHIELD_CAT = (coat: number): FrontOpts["arms"] => ({ l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "shield" }, r: { e: [0.32, -0.62], h: [0.05, -1.58], hold: "cat1", coat } });
const HANDS_UP: FrontOpts["arms"] = { l: { e: [-0.34, -0.5], h: [-0.2, -1.1], hold: "open" }, r: { e: [0.34, -0.5], h: [0.2, -1.1], hold: "open" } };
const BOW: ArmPose = { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bow" };
const coatOf = (i: number) => (i * 5 + 1) % 5;

/** one character facing `dir` (world x, z): front view, or side view when walking across the lens. Front views turn
 *  toward where the person faces: dead-on only when that is the lens, a 3/4 turn (face + eyes slid that way) otherwise,
 *  and the back of the head when they face away (user 2026-11-03: everyone staring into the lens looked weird) */
const put = (out: Stage, cam: CamInfo, t: number, o: Outfit, okey: string, i: number, x: number, y: number, z: number, op: Opt = {}, dir: [number, number] = [0, -1]) => {
  const v = viewOf(cam, x, z, dir[0], dir[1]);
  const side = op.forceSide ?? (!!op.side && v.side);
  const blink = op.stone || op.expr === "laugh" || op.expr === "grin" ? 0 : lidAt(t, i, op.swaps);
  const mode = op.mode ?? "stand";
  const facing = op.facing ?? (v.c > 0.93 ? 0 : v.mirror ? -1 : 1);
  // every held cat gets its own personality; near the lens it also acts (blinks, glances, tail, tilt, kicks)
  const near = cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) < 13;
  let arms = op.arms;
  if (arms) for (const sd of ["l", "r"] as const) {
    const a: ArmPose | undefined = arms[sd];
    if (a && (a.hold === "cat" || a.hold === "cat1")) arms = { ...arms, [sd]: { ...a, cat: catAct(i * 2 + (sd === "r" ? 1 : 0), t, near, a.coat ?? 0) } };
  }
  const fo: FrontOpts = { expr: op.expr ?? "neutral", mode, phase: op.phase ?? 0, blink, arms, tilt: op.tilt ?? 0, headTilt: op.headTilt ?? 0,
    talk: op.talk, look: op.look ?? facing * (v.c < 0.6 ? 1 : 0.6), breath: mode === "stand" ? breathAt(t, i) : 0, facing, back: v.c < -0.4 };
  const so: SideOpts = { expr: op.expr ?? "neutral", blink, talk: op.talk, ...(op.side ?? {}) };
  out.places.push(person(cam, { i, o, okey }, x, y, z, { side, mirror: v.mirror }, fo, so, op.scale ?? 1));
  if (!op.noBlob && mode !== "fall") blob(out, x, y, z, op.scale ?? 1);
};
/** laughing bodies rock: head tilt swaps every 3 f */
const rock = (f: number, i: number, a = 6) => (((f + i) >> 1) % 2 ? a : -a) * 0.5;

/** a held cat's personality (fixed per cat) and, near the lens, its acting at time t: a 3 f blink every 0.5-2.3 s, a
 *  new glance + head tilt on a ~1.1 s beat, a slow tail swish; annoyed (hissing) cats kick their hind legs */
const MOODS: NonNullable<CatOpts["mood"]>[] = ["calm", "smug", "cute", "calm", "hiss", "smug", "cute", "calm", "smug"];
const catAct = (i: number, t: number, near: boolean, coat: number): CatOpts => {
  const mood = coat >= 10 ? "cute" : MOODS[Math.floor(hh(i, 41) * MOODS.length)];
  if (!near) return { mood };
  const beat = Math.floor(t / 1.1 + hh(i, 43) * 7);
  return { mood, blink: lidAt(t, 5000 + i), look: [0, -1, 1, 0, 1][(beat + i) % 5], tilt: [0, -9, 9, 0][(beat * 3 + i) % 4],
    tail: q(Math.sin(t * 2.4 + i * 1.7), 4), kick: mood === "hiss" ? q(Math.sin(t * 13 + i), 2) : 0 };
};
/** a cat card: catArt drawn on the 600 x 1000 canvas at s = 2.2 (sitting ~1 m), scaled to ~0.42 m */
const CAT_S = 2.2;
const cat = (out: Stage, cam: CamInfo, x: number, y: number, z: number, o: CatOpts, size = 1, mirror = false, i = 0) => {
  const sc = 0.42 * size, d = cam.pos.distanceTo(tmp.set(x, y + 0.3, z)) / sc;
  const [w, h, k] = tier(d * 0.45);
  // sitting / licking cats near the lens act too: tail swish, a glance and head tilt on a beat, blinks
  const seed = Math.round(x * 7 + z * 13), live = !o.statue && o.pose !== "walk" && d * sc < 14;
  const act: CatOpts = live ? { tail: q(Math.sin(CUR_T * 1.9 + seed), 4), tilt: [0, 8, 0, -8][(Math.floor(CUR_T / 1.3 + hh(seed, 5) * 4)) % 4],
    look: o.look ?? [0, 1, -1, 0][(Math.floor(CUR_T / 0.9 + hh(seed, 6) * 4)) % 4], blink: o.blink ?? lidAt(CUR_T, 6000 + seed) } : {};
  const oo: CatOpts = { ...act, ...o, ...(live && o.blink === undefined ? { blink: act.blink } : {}), phase: o.phase !== undefined ? q(o.phase, 12) : undefined };
  out.places.push({ key: `cat|${fkey(oo)}`, x, y, z, scale: sc, mirror, size: [w, h, k], draw: (p) => catArt(p, 300, 975, CAT_S, oo) });
  if (!o.statue) blob(out, x, y, z, sc * 1.4, 0.8);
  void i;
};
const wideTier = (d: number): [number, number, number] => (d < 8 ? [2400, 2000, 2.0] : d < 20 ? [1200, 1000, 1.0] : [600, 500, 0.5]);
const chariot = (out: Stage, cam: CamInfo, x: number, z: number, phase = 0, gallop = 0) => {
  const d = cam.pos.distanceTo(tmp.set(x, 1, z)), [w, h, k] = wideTier(d), mirror = (cam.right.x < 0);
  out.places.push({ key: `chariot|${q(phase, 12)}|${q(gallop, 4)}`, geo: "wide", x, y: 0, z, mirror, size: [w, h, k], draw: (p) => chariotArt(p, q(phase, 12), q(gallop, 4)) });
  blob(out, x - 0.6, 0, z, 1.6); blob(out, x + 0.9, 0, z, 1.6);
};
const bowFx = (out: Stage, x: number, y: number, z: number, u: number, rot = 0) => {
  // u 0 (in the hand) .. 1 (flat on the sand): falls and tips over
  const k = smooth(u);
  if (k >= 1) out.fx.push({ key: "bowGround", cw: 300, ch: 160, draw: fxBow, x, y: 0.03, z: z + 0.25, w: 1.1, h: 0.58, flat: true, rot });
};
const puff = (out: Stage, x: number, y: number, z: number, u: number, w = 0.9) => {
  if (u < 0 || u >= 1) return;
  const uu = q(u, 15);
  out.fx.push({ key: `puff${uu}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, uu), x, y: y + 0.2 + 0.3 * u, z, w: w * (0.6 + u), h: w * (0.6 + u), soft: true });
};
/** torch light on the night street: a warm soft halo at the flame and a pool on the ground */
const torchGlow = (out: Stage, x: number, y: number, z: number, f: number, i: number) => {
  const fl = 1 + 0.08 * Math.sin(f * 1.7 + i * 2.1);
  out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y, z, w: 1.6 * fl, h: 1.6 * fl, soft: true });
  out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: 0.03, z, w: 4.2 * fl, h: 4.2 * fl, flat: true, soft: true });
};
const glowDraw = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,190,90,0.55)"); gr.addColorStop(0.4, "rgba(255,150,60,0.22)"); gr.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};
/** the bow + nocked arrow seen from behind the archer's shoulder (shot 30 foreground) */
const aimDraw = (p: Pen) => {
  p.band([[120, 40], [60, 400], [120, 760]], "#8a5a34", 30, 8, "round");
  p.stroke([[120, 40], [330, 520], [120, 760]], 5, "#f1e7cf");
  p.band([[330, 520], [470, 180]], "#c9a06a", 14, 5, "round");
  p.poly([[470, 180], [500, 120], [450, 160]], "#9aa0ab", 6);
  for (const [x, y] of [[330, 520], [345, 545]]) p.ell(x, y, 26, 22, "#c98d5e", 8);
};

const CLEAR: [number, number][] = [...CARTS.map(([x, z]) => [x, z] as [number, number]), ...CHESTS];
/** Persian ranks: rows from `front` back (+z), `files` per row; pose / expression per soldier */
const ranks = (out: Stage, cam: CamInfo, t: number, f: number, front: number, rows: number, half: number, pick: (i: number, row: number, x: number) => Opt | null, gap = 1.7, step = 1.3) => {
  let i = 0;
  for (let r = 0; r < rows; r++) for (let x = -half + (r % 2) * step * 0.5; x <= half; x += step, i++) {
    const jx = (hh(i, 3) - 0.5) * 0.3, jz = (hh(i, 4) - 0.5) * 0.3, z = front + r * gap + jz;
    if (CLEAR.some(([cx, cz]) => Math.abs(x - cx - 0.8) < 2.6 && Math.abs(z - cz) < 2.2)) continue; // keep off the carts / chests
    if (Math.hypot(cam.pos.x - x - jx, cam.pos.z - z) < 2.6 && cam.pos.y < 3) continue; // nobody on the lens when it sits in the ranks
    const op = pick(i, r, x);
    if (!op) continue;
    put(out, cam, t, PERS[vOf(i) + (i % 3 === 0 ? 2 : 0)], `p${vOf(i) + (i % 3 === 0 ? 2 : 0)}`, i, x + jx, 0, z, op);
  }
};
const catPose = (i: number, k = 1): FrontOpts["arms"] => (i % 3 === 1 ? SHIELD_CAT(coatOf(i)) : CAT_UP(coatOf(i), k));
/** Egyptian archers along the wall walkway */
const wallArchers = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number) => Opt, half = 40, gapX: number[] = []) => {
  let i = 0;
  for (let x = -half; x <= half; x += 1.45, i++) {
    if (gapX.some((g) => Math.abs(x - g) < 0.9)) continue;
    const wx = WX + x + (hh(i, 7) - 0.5) * 0.2, wz = WALK_Z - (i % 2) * 0.45;
    if (onLens(wx, WALL_H, wz, 3.2)) continue; // nothing right on the lens, decided once per shot (no mid-move pops)
    put(out, cam, t, ARCH[i % 4], `a${i % 4}`, 100 + i, wx, WALL_H, wz, op(i, x), [0, 1]);
  }
};
/** the Egyptian line in front of the fortress: `rows` deep from EG_ROWS[0], 2.4 m apart (the first two are EG_ROWS) */
const egLine = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number, row: number) => Opt | null, half = 30, skip: number[] = [], rows = 2) => {
  let i = 0;
  for (let row = 0; row < rows; row++) for (let x = -half + (row % 2) * 0.75, z = EG_ROWS[0] - row * (EG_ROWS[0] - EG_ROWS[1]); x <= half; x += 1.5, i++) {
    if (skip.some((s) => Math.abs(x - s) < 0.7) && row === 0) continue;
    const o = op(i, x, row);
    if (o) put(out, cam, t, ARCH[(i + row) % 4], `a${(i + row) % 4}`, 200 + i, x + (hh(i, 8) - 0.5) * 0.2, 0, z + (hh(i, 9) - 0.5) * 0.25, o, [0, 1]);
  }
};
/** bow in hand until the drop frame (arm falls 4 f, bow lies on the sand after); returns the arms */
const dropBow = (out: Stage, f: number, at: number, x: number, z: number, i: number): FrontOpts["arms"] => {
  if (f < at) return { l: BOW };
  bowFx(out, x - 0.25, 0, z, (f - at) / 4, (hh(i, 5) - 0.5) * 1.2);
  return { l: { e: [-0.28, 0.42], h: [-0.2, 0.9], hold: "open" } };
};

const K = KING_CAMP;
const COLOSSUS: Outfit = { ...PHARAOH, jacket: "#d9b680", pants: "#d9b680", boots: "#d9b680", skin: "#d9b680", kilt: "#efe0bc" };
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1], t = f / FPS, L = 2; // reactions land ~2 f before the word
  LNAME = s.light; CUR_T = t; CUR_ID = id;
  findSun(cam, SUN);
  const P = (o: Outfit, key: string, i: number, x: number, y: number, z: number, op: Opt = {}, dir: [number, number] = [0, -1]) => put(out, cam, t, o, key, i, x, y, z, op, dir);
  switch (id) {
    case 1: case 2: {
      // the king hands a soldier a cat; then "hold it up high"
      const talk = f >= 55 && f < 92 ? mouthAt(f) : undefined;
      const point = id === 2 && f >= 63 - L;
      P(KING, "king", 1, K[0], 0, K[2], { expr: id === 1 ? "smug" : "stern", talk,
        arms: id === 1 ? { r: { e: [0.36, 0.05], h: [0.64, -0.05], hold: "cat1", coat: 0 } } : point ? { r: { e: [0.32, -0.45], h: [0.24, -1.0], hold: "point" } } : undefined }, [1.35, -0.5]);
      const lift = id === 2 ? smooth((f - 76) / 10) : 0;
      P(PERS[1], "p1", 2, K[0] + 1.35, 0, K[2] - 0.5, id === 1 ? { expr: "nervous", arms: { l: { e: [-0.3, 0.2], h: [-0.56, 0.05], hold: "open" } } }
        : { expr: lift > 0.5 ? "nervous" : "neutral", arms: CAT_UP(0, lift), swaps: [79 / FPS] }, [-1.35, 0.5]);
      // soldiers around the camp already holding theirs, turned toward the king
      for (const [i, dx, dz] of [[3, -2.6, 1.6], [4, 3.2, 1.2], [5, -4.4, 0.4], [6, 4.9, 0.2], [7, -1.6, 2.8], [8, 2.2, 3.1]] as const)
        P(PERS[i % 6], `p${i % 6}`, i, K[0] + dx, 0, K[2] + dz, { expr: i % 2 ? "neutral" : "nervous", arms: i % 2 ? CAT_UP(coatOf(i), 0) : undefined }, [-dx, -dz]);
      break;
    }
    case 3: // the whole army bursts out laughing
      ranks(out, cam, t, f, 6, 12, 30, (i) => ({ expr: i % 4 === 3 ? "grin" : "laugh", arms: catPose(i, 0.0), headTilt: rock(f, i), tilt: rock(f, i, 3) }));
      break;
    case 4: case 5: // twenty thousand soldiers, each holding a cat over his shield
      // shot 4 ends on the whole army from above: 28 rows (z -16 to 30, short of the camp tents) x 70 files
      ranks(out, cam, t, f, id === 4 ? -16 : 6, id === 4 ? 28 : 10, id === 4 ? 46 : 22, (i) => ({ expr: i % 5 === 2 ? "smug" : i % 2 ? "neutral" : "stern", arms: id === 5 ? SHIELD_CAT(coatOf(i)) : catPose(i) }));
      wallArchers(out, cam, t, f, (i) => ({ expr: "stern", arms: { l: BOW } }), 11);
      break;
    case 6: case 7: case 11: case 12: {
      // on the wall: archers, the pharaoh between them
      const laugh = id === 11 || id === 12;
      wallArchers(out, cam, t, f, (i) => laugh
        ? { expr: i % 3 ? "laugh" : "grin", headTilt: rock(f, i), arms: i % 2 ? { l: BOW, r: { e: [0.3, 0.1], h: [0.55, 0.32], hold: "point" } } : { l: BOW } }
        : { expr: i % 4 === 1 ? "smug" : "stern", arms: { l: BOW } }, 11, [0.5]);
      if (id === 7 || id === 12) for (const [k, dx] of [[0, -1.5], [1, 2.4]] as const)
        P(ARCH[k + 2], `fan${k}`, 60 + k, WX + dx, WALL_H, WALK_Z - 1.3, { expr: "smile_closed", arms: { [k ? "r" : "l"]: { e: [k ? 0.25 : -0.25, 0.1], h: [k ? 0.3 : -0.3, 0.3], hold: "fan" } } }, [0.5 - dx, 1.3]);
      if (id === 7 || id === 12) P(PHARAOH, "ph", 50, WX + 0.5, WALL_H, WALK_Z, { expr: "smug", talk: id === 12 && f > 643 && f < 696 ? mouthAt(f) : undefined }, [0, 1]);
      if (id === 6) P(PHARAOH, "ph", 50, WX + 0.5, WALL_H, WALK_Z - 0.4, { expr: "smug" }, [0, 1]);
      break;
    }
    case 8: { // one cat gets loose
      const free = f >= LOOSE_AT;
      P(PERS[0], "p0", 10, 1.0, 0, 6, { expr: free ? "shock" : "neutral", arms: free ? HANDS_UP : CAT_UP(2), swaps: [LOOSE_AT / FPS] });
      ranks(out, cam, t, f, 6, 8, 16, (i, r, x) => (Math.abs(x - 1) < 0.6 && r === 0 ? null : { expr: i % 2 ? "neutral" : "stern", arms: catPose(i) }));
      if (free) {
        const u = clamp01((f - LOOSE_AT) / 14);
        if (u < 1) cat(out, cam, lerp(0.9, 0.3, u), 2.4 * (1 - u) * (1 - u) + 1.6 * u * (1 - u) * 1.6, lerp(6, 4.2, u), { coat: 2, pose: "sit", mood: "calm" });
        else { const w = (f - LOOSE_AT - 14) / FPS; cat(out, cam, 0.3, 0, 4.2 - 0.9 * w, { coat: 2, pose: "walk", phase: (w * 2.2) % 1 }, 1, cam.right.z < 0); }
      }
      break;
    }
    case 9: { // wanders onto the battlefield
      const u = clamp01((f - 505) / 50), x = lerp(0.3, CAT_SIT[0], u), z = lerp(-1.5, CAT_SIT[2], u);
      if (u < 1) cat(out, cam, x, 0, z, { coat: 2, pose: "walk", phase: ((f - 505) / 13) % 1 }, 1, (CAT_SIT[0] - 0.3) * cam.right.x + (CAT_SIT[2] + 1.5) * cam.right.z < 0);
      else cat(out, cam, x, 0, z, { coat: 2, pose: "sit" });
      wallArchers(out, cam, t, f, () => ({ expr: "stern", arms: { l: BOW } }), 11);
      break;
    }
    case 10: { // licking its paw
      const lick = ((f - 562) >> 3) % 3 !== 2;
      cat(out, cam, CAT_SIT[0], 0, CAT_SIT[2], { coat: 2, pose: lick ? "lick" : "sit", mood: "smug", blink: lidAt(t, 77) });
      wallArchers(out, cam, t, f, () => ({ expr: "stern", arms: { l: BOW } }), 11);
      break;
    }
    case 13: { // every man out of the gates
      const fr = lerp(-58, -46, (f - 708) / 60), ph = ((f / FPS) * 2.2) % 1;
      if (f >= 706) for (let r = 0; r < 14; r++) for (const x of [-2.4, -0.8, 0.8, 2.4]) {
        const z = fr - r * 1.5, i = r * 4 + Math.round((x + 2.4) / 1.6);
        if (z > -45) continue;
        P(ARCH[i % 4], `a${i % 4}`, 300 + i, x, 0, z, { expr: i % 3 ? "stern" : "smug", mode: "march", phase: (ph + (i % 2) * 0.5) % 1, arms: { l: BOW }, noBlob: z < -60 }, [0, 1]);
      }
      wallArchers(out, cam, t, f, () => ({ expr: "stern", arms: { l: BOW } }), 11);
      break;
    }
    case 14: case 15: { // the king walks his cats up to the front line, and waits
      const fr = pFront(f), ph = ((f / FPS) * 1.8) % 1, walking = id === 14;
      ranks(out, cam, t, f, fr, 10, 26, (i) => ({ expr: i % 3 ? "neutral" : "smug", mode: walking ? "stroll" : "stand", phase: (ph + (i % 2) * 0.5) % 1, arms: catPose(i) }));
      if (walking) P(KING, "king", 1, -2.4, 0, fr - 1.5, { expr: "smug", mode: "stroll", phase: ph });
      else P(KING, "king", 1, -2.4, 0, -3.5, { expr: f > 846 ? "whistle" : "smug" });
      break;
    }
    case 16: case 17: case 18: case 19: case 20: case 21: case 23: {
      // sunrise: the Egyptian line facing the cats
      const A1 = 1.2, A2 = -1.5, A3 = 9.3;
      const pharaohHere = id === 20 || id === 21 || id === 23;
      egLine(out, cam, t, f, (i, x, row) => {
        const z = EG_ROWS[row];
        if (row === 0 && Math.abs(x - A1) < 0.4) return { expr: f >= DROP1 - L ? "nervous" : "stern", arms: dropBow(out, f, DROP1, x, z, i), swaps: [DROP1 / FPS] };
        if (row === 0 && Math.abs(x - A2) < 0.4) return { expr: f >= DROP2 - L ? "nervous" : "stern", arms: dropBow(out, f, DROP2, x, z, i), swaps: [DROP2 / FPS] };
        if (id === 21 && row === 0 && Math.abs(x - A3) < 0.4) return null; // drawn below, turned to the pharaoh
        if (id === 23 && row === 0 && Math.abs(x - shoveX(f) - 0.9) < 1.2) return null;
        const at = DROP_ALL + Math.round((30 - x) * 0.35) + row * 2;
        const after = f >= at - L;
        return { expr: id >= 20 ? (i % 3 ? "nervous" : "smile_closed") : after ? (i % 2 ? "nervous" : "smile_closed") : "stern", arms: dropBow(out, f, at, x, z, i), look: id === 20 ? 0.5 : 0 };
      }, id === 16 || id === 19 ? 44 : 16, id === 21 ? [A3] : [], id === 16 || id === 19 ? 5 : 3);
      if (id === 16) ranks(out, cam, t, f, pFront(f), 12, 34, (i) => ({ expr: "neutral", arms: catPose(i) }));
      if (id === 20) { // runs down the line, screaming, fist up
        const x = runX(f);
        // 5.5 m/s at 3.2 strides/s with the foot down 36 % of each: 0.62 m steps (stride 0.78)
        P(PHARAOH, "ph", 50, x, 0, -33.6, { expr: "yell", talk: f > 1060 ? mouthAt(f) : undefined, forceSide: true, side: { mode: "run", phase: ((f / FPS) * 3.2) % 1, stride: 0.78, expr: "yell" } }, [1, 0]);
        if (f % 6 < 3) puff(out, x - 0.5, 0, -33.4, ((f % 12) / 12), 0.6);
      }
      if (id === 21) {
        const talkA = f >= 1129 && f < 1181 ? mouthAt(f) : undefined;
        P(ARCH[2], "a2", 260, A3, 0, -36, { expr: f >= 1146 ? "angry" : "stern", talk: talkA, arms: { r: { e: [-0.05, 0.2], h: [-0.45, 0.05], hold: "point" } }, swaps: [1146 / FPS] }, [-1.1, 1.7]);
        P(PHARAOH, "ph", 50, 8.2, 0, -34.3, { expr: f >= 1150 ? "shock" : "yell", talk: f < 1110 ? mouthAt(f) : undefined, arms: f < 1150 ? { r: { e: [0.3, -0.2], h: [0.35, -0.65], hold: "fist" } } : undefined, swaps: [1150 / FPS] }, [1.1, -1.7]);
      }
      if (id === 23) {
        const x = Math.max(shoveX(f), CHARIOT[0] + 0.4), inCar = f >= 1288;
        chariot(out, cam, CHARIOT[0] - 0.4, CHARIOT[2] - 0.3);
        P(PHARAOH, "ph", 50, inCar ? CHARIOT[0] - 0.7 : x, inCar ? 0.45 : 0, inCar ? CHARIOT[2] - 0.15 : -34.3, { expr: inCar ? "dazed" : "angry", tilt: inCar ? 0 : -8, arms: inCar ? undefined : HANDS_UP }, [1, 0.3]);
        if (!inCar) for (const [k, dx] of [[0, 0.75], [1, 1.25]] as const)
          P(ARCH[k + 1], `a${k + 1}`, 270 + k, x + dx, 0, -34.5 - k * 0.5, { expr: "smile_closed", forceSide: true, side: { mode: "push", pose: 0.7 + 0.3 * Math.sin(f * 0.5 + k) } }, [-1, 0]);
        if (f >= 1284 && f < 1300) puff(out, CHARIOT[0] - 0.4, 0.2, CHARIOT[2], (f - 1284) / 16, 1.6);
      }
      break;
    }
    case 22: { // the little one's face
      P(PERS[3], "p3", 20, 0, 0, -18, { expr: "smile_closed", arms: { l: { e: [-0.32, -0.72], h: [0.06, -1.62] }, r: { e: [0.32, -0.72], h: [-0.06, -1.62], hold: "cat", coat: 14 } } });
      ranks(out, cam, t, f, -18, 7, 12, (i, r, x) => (r === 0 && Math.abs(x) < 0.7 ? null : { expr: "neutral", arms: catPose(i) }));
      break;
    }
    case 24: { // by sunset, the Egyptian army is running
      // 6.5 m/s at 3.4 strides/s, foot down 36 %: 0.69 m steps (stride 0.86)
      const ph = ((f / FPS) * 3.4) % 1;
      for (let i = 0; i < 110; i++) { // a stampede 11 lanes wide
        const lane = (i % 11) - 5, z = lerp(-34, -58, (f - 1293 - hh(i, 2) * 30) / 110) - Math.floor(i / 11) * 1.1 + 3, x = lane * 1.5 + (hh(i) - 0.5) * 0.8;
        if (z < -59) continue;
        P(ARCH[i % 4], `a${i % 4}`, 400 + i, x, 0, z, { expr: i % 3 ? "shock" : "nervous", forceSide: true, side: { mode: "run", phase: (ph + hh(i, 3)) % 1, stride: 0.86, expr: i % 3 ? "shock" : "nervous" } }, [0, -1]);
        if (i % 3 === 0) puff(out, x, 0, z + 0.6, ((f + i * 5) % 14) / 14, 0.7);
      }
      for (let k = 0; k < 9; k++) bowFx(out, -6 + k * 1.6, 0, -37 - (k % 3) * 0.8, 1, k);
      break;
    }
    case 25: // the king hasn't lost a single man
      P(KING, "king", 1, 0, 0, -19.6, { expr: "grin", arms: { r: { e: [0.34, -0.4], h: [0.3, -0.95], hold: "fist" } } });
      ranks(out, cam, t, f, -18, 10, 22, (i) => ({ expr: i % 3 ? "laugh" : "grin", arms: catPose(i), headTilt: rock(f, i, 4) }));
      break;
    case 26: case 27: { // the temple court of Bastet
      const [tx, , tz] = TEMPLE;
      out.places.push({ key: "bastet", x: tx, y: 1.45, z: tz - 21, scale: 3.4, size: tier(cam.pos.distanceTo(tmp.set(tx, 4, tz - 21)) / 3.4), draw: (p) => catArt(p, 300, 975, CAT_S, { coat: 5, pose: "sit", statue: true }) });
      for (const [i, dx, dz] of [[0, -2.2, -14], [1, 2.2, -14.5], [2, -3.6, -9], [3, 3.4, -9.5]] as const)
        P(PRIEST, "priest", 600 + i, tx + dx, 0, tz + dz, { expr: "smile_closed", tilt: 12 * (dx < 0 ? 1 : -1), headTilt: 6, arms: { l: { e: [-0.3, -0.2], h: [-0.1, -0.5], hold: "palm" }, r: { e: [0.3, -0.2], h: [0.1, -0.5], hold: "palm" } } }, [-dx, -21 - dz]);
      const cats: [number, number, number, CatOpts][] = [[-1.2, 0, -16, { coat: 0, pose: "sit" }], [1.4, 0, -17, { coat: 1, pose: "lick" }], [-5.2, 0, -12, { coat: 3, pose: "sit" }],
        [5.4, 0, -6, { coat: 4, pose: "sit", mood: "smug" }], [-2.5, 0, -3, { coat: 2, pose: "lick" }], [2.8, 0, 1, { coat: 0, pose: "sit", mood: "smug" }], [-4.6, 1.4, -18.3, { coat: 1, pose: "sit" }], [0.6, 0, 6, { coat: 3, pose: "sit" }]];
      cats.forEach(([dx, dy, dz, o], i) => cat(out, cam, tx + dx, dy, tz + dz, { ...o, blink: lidAt(t, 700 + i) }, 1));
      break;
    }
    case 28: case 29: { // the night street: an accident with a cat, and the angry crowd
      const [sx, , sz] = STREET;
      if (id === 28) {
        const trip = 1508, z = lerp(-9, -4.6, (f - 1492) / (trip - 1492));
        if (f < trip) P(VILL[0], "v0", 800, sx + 0.1, 0, z, { expr: "whistle", mode: "stroll", phase: ((f / FPS) * 1.8) % 1 }, [0, 1]);
        else P(VILL[0], "v0", 800, sx + 0.1, 0, -4.3, { expr: "shock", mode: "fall", tilt: 0 });
        cat(out, cam, sx - 0.2, f >= trip ? 0.35 * Math.sin(clamp01((f - trip) / 8) * Math.PI) : 0, sz - 3.6, { coat: 0, pose: "sit", mood: f >= trip ? "hiss" : "calm" });
        if (f >= trip) puff(out, sx, 0, -4.2, (f - trip) / 12, 1.2);
        for (const [i, dx, dz] of [[0, -2.6, -8], [1, 2.8, -11]] as const) torchGlow(out, sx + dx, 2.2, sz + dz, f, i); // wall torches
      } else {
        const u = (f - 1530) / 74, z = lerp(-6, -13.5, u), bob = (k: number) => 0.04 * Math.abs(Math.sin(f * 0.45 + k));
        P(VILL[0], "v0", 800, sx, bob(0), z, { expr: "shock", tilt: 10, arms: { l: { e: [-0.4, -0.3], h: [-0.7, -0.6], hold: "open" }, r: { e: [0.4, -0.3], h: [0.7, -0.6], hold: "open" } } }, [0.6, 1]);
        const crowd: [number, number, number][] = [[-0.9, 0, 0.3], [0.9, 0, 0.2], [-1.6, 0, -0.6], [1.7, 0, -0.5], [-0.5, 0, -1.3], [0.6, 0, -1.6], [-2.3, 0, -1.8], [2.3, 0, -2.0], [0, 0, -2.6], [-1.4, 0, -3.0], [1.4, 0, -3.2]];
        crowd.forEach(([dx, , dz], i) => {
          const torch = i % 3 !== 1, z2 = z + dz;
          P(VILL[i % 4], `v${i % 4}`, 810 + i, sx + dx, bob(i + 1), z2, { expr: i % 2 ? "angry" : "yell", headTilt: rock(f, i, 4),
            arms: torch ? { r: { e: [0.3, -0.1], h: [0.3, -0.55], hold: "torch" }, l: { e: [-0.32, -0.3], h: [-0.25, -0.85], hold: "fist" } } : { l: { e: [-0.32, -0.3], h: [-0.25, -0.85], hold: "fist" }, r: { e: [0.32, -0.3], h: [0.25, -0.85], hold: "fist" } } }, [-dx, 2 - dz]);
          if (torch) torchGlow(out, sx + dx + 0.1, 2.35, z2, f, i);
        });
        cat(out, cam, sx + 1.9, 0, sz - 2.4, { coat: 0, pose: "lick", mood: "smug" }, 1);
      }
      break;
    }
    case 30: { // one cat meant one soldier nobody could shoot
      P(PERS[4], "p4", 30, 0.2, 0, -18, { expr: "smug", arms: CAT_UP(0) });
      ranks(out, cam, t, f, -18, 8, 16, (i, r, x) => (r === 0 && Math.abs(x - 0.2) < 0.7 ? null : { expr: "neutral", arms: catPose(i) }));
      const low = smooth((f - 1652) / 14);
      out.fx.push({ key: "aim", cw: 600, ch: 800, draw: aimDraw, x: -0.62, y: 1.38 - 0.5 * low, z: -22.75, w: 0.6, h: 0.8, rot: 0.1 + 0.25 * low });
      break;
    }
    case 31: case 32: { // twenty thousand: the whole army, the Egyptians only watching
      const walkIn = id === 32, ph = ((f / FPS) * 2) % 1;
      if (walkIn) {
        for (let r = 0; r < 30; r++) for (const x of [-3.2, -1.6, 0, 1.6, 3.2]) { // five abreast through the gate
          const z = -30 - ((f - 1746) / FPS) * 2.2 - r * 1.4 + 18, i = r * 5 + Math.round((x + 3.2) / 1.6);
          if (z < -66 || z > -26) continue;
          P(PERS[i % 6], `p${i % 6}`, 900 + i, x, 0, z, { expr: i % 3 ? "smug" : "grin", mode: "stroll", phase: (ph + (i % 2) * 0.5) % 1, arms: catPose(i), noBlob: z < -60 });
        }
        for (let i = 0; i < 9; i++) P(ARCH[i % 4], `a${i % 4}`, 950 + i, 8.5 + (i % 3) * 1.5, 0, -43 - (i / 3 | 0) * 1.6, { expr: i % 2 ? "dazed" : "pained", mode: "sit" }, [-1, 0.2]);
        for (let k = 0; k < 6; k++) bowFx(out, 8 + k * 1.2, 0, -41.5 - (k % 2), 1, k);
      } else {
        ranks(out, cam, t, f, -18, 30, 46, (i) => ({ expr: "smug", arms: catPose(i) }));
        egLine(out, cam, t, f, (i) => ({ expr: "dazed", arms: { l: { e: [-0.28, 0.42], h: [-0.2, 0.9], hold: "open" } } }), 44, [], 5);
      }
      break;
    }
  }
  // the two seated colossi of the pharaoh in front of the gate towers (Luxor), on the plinths egypt.ts builds
  if (s.place === "plain") for (const [k, x] of [[0, -7.6], [1, 7.6]] as const)
    if (cam.pos.distanceTo(tmp.set(x, 5, WALL_Z + 5.3)) < 260) put(out, cam, t, COLOSSUS, "colossus", 980 + k, x, 1.4, WALL_Z + 5.3, { mode: "sit", expr: "stern", stone: true, noBlob: true, scale: 5.5 }, [0, 1]);
  // brazier flames near the lens (fire flickers on ones: 6 drawings)
  for (const [x, y, z] of BRAZIERS) if (cam.pos.distanceTo(tmp.set(x, y, z)) < 40) {
    const k = (Math.floor(f / 2) + Math.round(x * 3)) % 6;
    out.fx.push({ key: `flame${k}`, cw: 256, ch: 320, draw: (p) => flameDraw(p, k), x, y: y + 0.35, z, w: 0.75, h: 0.95 });
    out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.4, z, w: 2.2, h: 2.2, soft: true });
  }
  return out;
};
/** a cartoon flame with an ink rim, 6 flicker drawings */
const flameDraw = (p: Pen, k: number) => {
  const w = (i: number) => 18 * Math.sin(k * 1.3 + i * 2.1);
  p.poly([[40, 300], [30 + w(0), 190], [70, 210], [80 + w(1), 90], [120, 170], [130 + w(2), 20], [160, 150], [190 + w(3), 80], [200, 210], [226 + w(4), 180], [216, 300]], "#ff8a2a", 8);
  p.poly([[80, 300], [76 + w(1) * 0.5, 230], [110, 240], [128 + w(2) * 0.6, 140], [150, 230], [176 + w(3) * 0.5, 210], [180, 300]], "#ffd25a", 0);
};
export { FPS };
