// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, armRig, fxCloud, bodyFront, bodySide, fxBurst, fxPuff, fxShadow, fxContact, fxBow, fxStars, catArt, chariotArt, persian, archer, spearman, villager, PHARAOH, KING, PRIEST,
  Outfit, Expr, FrontOpts, SideOpts, ArmPose, CatOpts, CYCLE_M, townsfolk, soldier, hatAlone,
} from "./toon";
import {
  FPS, SHOTS, V3, smooth, clamp01, lerp, WALL_H, WALL_Z, WALK_Z, WX, EG_ROWS, TEMPLE, STREET, KING_CAMP, pFront, LOOSE_AT, CAT_SIT, DROP1, DROP2, DROP_ALL,
  runX, shoveX, CHARIOT, KING_HOOK, catWalk, TRIP, W2, easeOut, HOOK_SOLDIER, HOOK_Z, HOOK_CROWD, kingInZ,
  camAt, THRONE, TARGETS, arrowAt, shotOf, SHOOTER, LOOSE, HIT, FLIGHTS,
  GATE_FRONT, gateMarch, MT_X, MT_STOP, MT_V, mtHeroZ, MT_TRIP, MT_HIT, MT_LAUGH, MT_SIT, mtRunner, MT_RDIR, MT_RV, MT_V0, MT_V1, MT_OFF, MT_FRIEND,
  LT, ltStart, ltWalkZ, bmStart, BM_HERO, BM_DIR, bmWalk,
} from "./story";
import { fxArrowUp, fxLaugh, fxMotion, fxQuestion, fxSurprise, fxAngry, fxBubble, fxNoArrow, fxNumber, fxPaw, fxRays, fxStandard, fxBasketDropped, fxBasket } from "./marks";
import { sayAt, visemeAt, lineWords } from "./mouthData";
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
/** design units of headroom above the 600 x 1000 character drawing (world.ts shifts every body canvas down by this) */
export const HEADROOM = 400;
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, (1000 + HEADROOM) * SU); g.translate(0, (975 - (1000 - HEADROOM) / 2) * SU, 0); return g; })();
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
    this.mesh.castShadow = false; this.mesh.receiveShadow = false; this.mesh.visible = false; /* r6c: one card shadow greyed the next man face (refs never do) */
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
  if (!p) { const s = shotOf(id); p = []; for (let f = s.a; f <= s.b; f += 3) p.push(new THREE.Vector3(...camAt(id, f).pos)); PATHS.set(id, p); }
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
const fkey = (o: object, n = 120) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v, n) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  // r4 jitter fix: near cards get their own canvas per tiny change (coarse keys made slow drifts stair-step 2-3 f)
  const kn = d < 9 ? 2000 : 120, key = view.side ? `S|${who.okey}|${fkey(s2, kn)}` : `F|${who.okey}|${fkey(f2, kn)}`;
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
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.26, 0.29, 0.56], golden: [0.27, 0.28, 0.52], night: [0.2, 0.2, 0.42] }; // audit 5: lighter, less saturated
const TAIL: [number, number, number] = [0.48, 0.48, 0.88];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day" && !LIGHTS.day.actorShadow) {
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
type Opt = { face?: [number, number]; stride?: number; tap?: number; seat?: number; crouch?: number; capeSway?: number; expr?: Expr; arms?: FrontOpts["arms"]; mode?: FrontOpts["mode"]; phase?: number; tilt?: number; headTilt?: number; talk?: number; look?: number; side?: SideOpts; forceSide?: boolean; scale?: number; swaps?: number[]; noBlob?: boolean; facing?: number; stone?: boolean;
  /** motion test: accent head lift, hat off the head, arm follow-through, sit splay, card roll (falls) + lift off the floor */
  headUp?: number; hat?: FrontOpts["hat"]; armSwing?: number; splay?: number; roll?: number; lift?: number;
  /** r2 talking / listening to a voice line: [voice frame a, b, voice frame - picture frame] (mouthData visemeAt) */
  speech?: [number, number, number]; listen?: [number, number, number]; browUp?: number; tears?: number; pitch?: number };
const PERS = Array.from({ length: 6 }, (_, v) => persian(v)), ARCH = Array.from({ length: 4 }, (_, v) => archer(v)), VILL = Array.from({ length: 4 }, (_, v) => villager(v));
/** posed arms: a cat held up high in both hands, a shield + a cat up by the scruff, a cat at the chest, empty hands up */
// r8 (user: overhead cats on stretched stick arms "look super weird"): every soldier holds his cat in front of his chest
// with both hands (the r7 hook hold); `k` is kept for old call sites and ignored
const CAT_UP = (coat: number, _k = 1): FrontOpts["arms"] => ({
  l: { e: [-0.3, 0.35], h: [0, 0], front: true },
  r: { e: [0.3, 0.35], h: [-0.17, 0.55], hold: "cat", coat, front: true },
});
const KING_UP = (_k: number): FrontOpts["arms"] => ({ l: { e: [-0.3, 0.35], h: [0, 0], front: true }, r: { e: [0.3, 0.35], h: [-0.2, 0.6], hold: "cat", coat: 0, front: true, size: 1.15 } });
/** "a cat over his shield": shield in front, the cat lifted beside his head on a natural-length arm (not 2 heads up) */
const SHIELD_CAT = (coat: number): FrontOpts["arms"] => ({ l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "shield" }, r: { e: [0.42, -0.35], h: [0.45, -0.85], hold: "cat1", coat, sharp: true } });
const HANDS_UP: FrontOpts["arms"] = { l: { e: [-0.34, -0.5], h: [-0.2, -1.1], hold: "open" }, r: { e: [0.34, -0.5], h: [0.2, -1.1], hold: "open" } };
const BOW: ArmPose = { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bow" };
const coatOf = (i: number) => (i * 3 + (i >> 2)) % 5; // (i * 5 + 1) % 5 was always 1: every cat came out grey

/** one character facing `dir` (world x, z): front view, or side view when walking across the lens. Front views turn
 *  toward where the person faces: dead-on only when that is the lens, a 3/4 turn (face + eyes slid that way) otherwise,
 *  and the back of the head when they face away (user 2026-11-03: everyone staring into the lens looked weird) */
const put = (out: Stage, cam: CamInfo, t: number, o: Outfit, okey: string, i: number, x: number, y: number, z: number, op: Opt = {}, dir: [number, number] = [0, -1]) => {
  const v = viewOf(cam, x, z, dir[0], dir[1]);
  const side = op.forceSide ?? (!!op.side && v.side);
  // skill (ref2 acting 6): background crowds are frozen, no blinks or breathing; past ~14 m every card holds still
  const far = cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) > 14 && !op.talk && !op.swaps && !op.speech;
  const blink = far || op.stone || op.expr === "laugh" || op.expr === "grin" ? 0 : lidAt(t, i, op.swaps);
  const mode = op.mode ?? "stand";
  // r10 turns (user: "turning animations don't match the refs"): facing is continuous, so a change of direction slides
  // the face round the head over the frames it takes (ref 04 / 13: 2-6 f), never a 1-frame mirror pop
  const yawDeg = Math.acos(Math.max(-1, Math.min(1, v.c))) * (180 / Math.PI) * (v.mirror ? -1 : 1);
  // every held cat gets its own personality; near the lens it also acts (blinks, glances, tail, tilt, kicks)
  const near = cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) < 13, near9 = cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) < 9;
  // r12 orbit turn (user: "in the railroad hook the camera moves from one side of the character to the other, making him
  // look 3D"; ref 13 f0-94): the drawn turn follows the lens every frame. Near cards are not stepped (the 1/8 steps
  // stair-stepped an orbit) and a standing card keeps turning past the old 3/4 limit (reached at 42 deg) toward near
  // profile at 90 deg (facing 1.5); walkers keep the approved 3/4 limit. Beyond 90 deg it holds until the back view.
  const ya = (yawDeg * Math.PI) / 180, lim = mode === "march" || mode === "stroll" || mode === "run" ? 1 : 1.5;
  const fRaw = Math.max(-lim, Math.min(lim, (Math.abs(yawDeg) >= 90 ? Math.sign(yawDeg) : Math.sin(ya)) * 1.5));
  const facing = op.facing ?? (near9 ? fRaw : q(fRaw, 8));
  // r12c (user: "360 rotation, top down and down top to back, also while walking"): past profile the turn goes on into
  // the back view (ref 13 f655-695: the face slides off the head, the hair / cap cover it) instead of a 1-frame swap;
  // and the lens' height over him (the card tilts to it in world.ts)
  const away = op.facing !== undefined ? 0 : Math.max(0, Math.min(1, (Math.abs(yawDeg) - 90) / 80));
  // r12d the head's turn on the ball: a standing card turns with the view. r12e (user: "the camera and the turning of the
  // elements don't have the same phase"): a walker's head no longer HOLDS 42 deg from a 42 to a 90 deg view (the face
  // stood still while the lens swung on); it turns on a smooth curve a - 36 sin^2 a, a 3/4 face (54 deg) side-on, never
  // slower than 0.37 x the lens, and the body details ride the same angle (toon.ts)
  const ay = Math.abs(yawDeg), turnDeg = Math.sign(yawDeg) * (lim < 1.5 ? ay - 36 * Math.sin(ya) ** 2 : ay);
  // the lens height over the card's middle, measured as world.ts leans the card (y + 1.1)
  const elDeg = (Math.atan2(cam.pos.y - (y + 1.1), Math.hypot(cam.pos.x - x, cam.pos.z - z)) * 180) / Math.PI;
  let arms = op.arms;
  if (arms) for (const sd of ["l", "r"] as const) {
    const a: ArmPose | undefined = arms[sd];
    if (a && (a.hold === "cat" || a.hold === "cat1")) arms = { ...arms, [sd]: { ...a, cat: { ...catAct(i * 2 + (sd === "r" ? 1 : 0), t, near, a.coat ?? 0), ...(a.cat ?? {}) } } };
  }
  const walking = mode === "march" || mode === "stroll" || mode === "run";
  // r11 (user: "the head / body still doesn't move as intended and feels stiff with every expression"): every near card
  // acts on its own beats. Each expression change gets the ref2 accent (the head pops up ~7 % of a head in 1 f, peaking
  // 1 f before the swap, eased back over 5 f) plus a head-tilt follow-through and a small body take that settle over
  // ~10 f; talking heads bob and nod on the syllables; standing heads drift +-2 deg on a slow 4-6 s cycle. Background
  // crowds (far) stay frozen (skill ref2).
  let hT = op.headTilt ?? 0, tl = op.tilt ?? 0, hu = op.headUp ?? 0, talk = op.talk, brow = op.browUp ?? 0, pt = op.pitch ?? 0;
  if (op.speech) { const [a, b, off] = op.speech, v = visemeAt(Math.round(t * FPS) + off, a, b); if (v !== undefined) talk = v; }
  if (!far && !op.stone && mode !== "fall") {
    const fr = t * FPS, sg = hh(i, 13) < 0.5 ? -1 : 1;
    for (const sw of op.swaps ?? []) {
      const g = fr - sw * FPS;
      if (g < -2 || g > 14) continue;
      // r4: while talking / listening the swap pop is eased in over 2 f and half as big (1-frame 7 % kicks read as jitter)
      hu += op.speech || op.listen ? 0.03 * smooth((g + 3) / 2) * (1 - smooth((g + 1) / 6)) : 0.07 * Math.max(0, 1 - Math.abs(g + 1) / 5);
      hT += sg * 3 * spring(g, 11); tl += -sg * 1.2 * spring(g - 1, 12); // r4: 7 / 2.5 deg on every swap read as jitter (ref swaps only pop the head)
    }
    if (op.talk && !op.speech) { const w = t * 8.5 + i; hT += 2.6 * Math.sin(w); hu += 0.018 * Math.abs(Math.sin(w * 0.5)); }
    // r2 talking head (ref 04 f326-332, ref 13 f1390-1410): dip ~4 % in 6 f on the line start, then a slow chin-up rise
    // over ~20 f, home 10 f after the line; an accent pop 2 f before each stressed word with the brows up through its
    // first 60 %; the tilt drifts 1.5 deg. No constant wobble.
    if (op.speech) {
      const [a, b, off] = op.speech, vf = fr + off, g = vf - a;
      if (g >= 0) hu += g < 6 ? -0.04 * easeOut(g / 6) : vf < b ? -0.04 + 0.07 * smooth((g - 6) / 20) : 0.03 * (1 - smooth((vf - b) / 10));
      if (g >= 0) pt += g < 6 ? 0.25 * easeOut(g / 6) : vf < b ? 0.25 - 0.45 * smooth((g - 6) / 20) : -0.2 * (1 - smooth((vf - b) / 10)); // r3: the line-start nod, then the chin comes up
      for (const w of lineWords(a, b)) if (w.stress) {
        const d = vf - (w.a - 2);
        if (d >= -2 && d < 6) { const k = smooth((d + 2) / 2) * (1 - smooth(d / 6)); hu += 0.02 * k; pt -= 0.2 * k; } // r4: eased accent (2 f up, 6 f down)
        if (vf >= w.a && vf < w.a + 0.6 * (w.b - w.a)) brow += 4;
      }
      if (g >= 0 && vf < b + 10) hT += 1.5 * Math.sin(g / 14);
    }
    // r2 listener (ref 13 f1396-1432): a small nod (~3 % over 7 f) after each phrase end of the speaker's line
    if (op.listen) {
      const [a, b, off] = op.listen, vf = fr + off;
      for (const w of lineWords(a, b)) if (w.end) { const g = vf - w.b; if (g >= 0 && g < 7) { const k = Math.sin((Math.PI * g) / 7); hu -= 0.02 * k; pt += 0.6 * k; } } // r3: a real nod = the face dips
    }
    if (!walking && !op.speech && !op.listen && cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) < 9) hT += 1.2 * Math.sin(t * 1.25 + i * 1.7); // r4: smooth, not 0.5 deg steps
  }
  const fo: FrontOpts = { expr: op.expr ?? "neutral", mode, phase: op.phase ?? 0, blink, arms, tilt: near9 ? tl : q(tl, 4), headTilt: near9 ? hT : q(hT, 4), headUp: near9 ? hu : q(hu, 100),
    talk, crouch: op.crouch, capeSway: op.capeSway, hat: op.hat, armSwing: op.armSwing, splay: op.splay, browUp: q(brow, 2), tears: op.tears, pitch: near9 ? pt : q(pt, 20), look: op.look ?? (op.facing !== undefined ? Math.max(-1, Math.min(1, facing)) * (v.c < 0.6 ? 1 : 0.6) : Math.sin(ya)) /* r12e: lens-driven pupils turn with the view (the old x0.6 -> x1 step at 53 deg was a pop) */, breath: mode === "stand" && !far ? breathAt(t, i) : 0, facing, back: op.facing !== undefined ? v.c < -0.4 : away > 0.97, turn: op.facing !== undefined ? undefined : near9 ? turnDeg : Math.round(turnDeg / 5) * 5, elDeg: near9 ? elDeg : Math.round(elDeg / 2) * 2,
    ...(walking ? { yaw: near9 ? yawDeg : Math.round(yawDeg / 5) * 5, stride: op.stride } : {}), tap: op.tap, seat: op.seat };
  const so: SideOpts = { expr: op.expr ?? "neutral", blink, talk, ...(op.side ?? {}) };
  const pl = person(cam, { i, o, okey }, x, y + (op.lift ?? 0), z, { side, mirror: v.mirror }, fo, so, op.scale ?? 1);
  if (op.roll) pl.roll = op.roll;
  out.places.push(pl);
  if (!op.noBlob && mode !== "fall") blob(out, x, y, z, op.scale ?? 1);
};
/** startle take (ref2 acting): 0 before, eases out to 1.22 over 3 f, settles to 1 over the next 7 f */
const take = (n: number) => (n < 0 ? 0 : n < 3 ? 1.22 * easeOut((n + 1) / 3) : 1 + 0.22 * (1 - smooth((n - 3) / 7)));
/** ease out with overshoot (back): passes 1 by ~k*10 % and settles; 0 before the move */
const backOut = (u: number, k = 1.2) => { const x = clamp01(u) - 1; return u <= 0 ? 0 : 1 + (k + 1) * x * x * x + k * x * x; };
/** follow-through after a stop: a damped swing that starts at 1, crosses zero and dies out over ~n frames */
/** round 9 (user: "the laugh is there but the micro movements aren't"; refs 04 f130-152 laugher, 07 f176-222 court):
 *  a laugh never freezes after its pop. Each "ha" (5-6 f) kicks the head up and back (1 f up, eased down), the body sways
 *  back and forth on a slow ~24 f cycle, the head tilt drifts on ~11 f, hands on the belly bob with the ha's and a hat
 *  lifts on them. g = frames since the laugh popped, i = per-character offset. */
const laughMicro = (g: number, i: number) => {
  if (g < 0) return { hu: 0, pt: 0, hT: 0, tl: 0, hand: 0, hat: 0 };
  const P = 5 + (i % 2), ph = ((g + i * 2) % P) / P, ha = ph < 0.2 ? easeOut(ph / 0.2) : 1 - smooth((ph - 0.2) / 0.8), k = smooth(g / 6);
  return { hu: 0.022 * ha * k, pt: -0.18 * ha * k, hT: 2.5 * Math.sin((2 * Math.PI * (g + 3 * i)) / 11) * k, tl: 4 * Math.sin((2 * Math.PI * (g + 5 * i)) / 24) * k, hand: 0.035 * ha * k, hat: ha * k };
};
const bobArm = (a: ArmPose | undefined, d: number): ArmPose | undefined => (a ? { ...a, h: [a.h[0], a.h[1] + d] } : a);
const spring = (g: number, n = 9) => (g < 0 ? 0 : Math.exp(-g / (0.45 * n)) * Math.cos((Math.PI * g) / (0.55 * n)));
/** laughing bodies rock: head tilt swaps every 3 f */
const rock = (f: number, i: number, a = 6) => (((f + i) >> 1) % 2 ? a : -a) * 0.5;

/** r10 laugh (ref 07 f170-200, the court): held in first (lips pressed, a 1-frame tremble), then the burst. Whole bodies
 *  rock +-9-14 deg on a ~10 f beat, the head lags 2 f, the laughers start 2-5 f apart; kinds: 0 doubled over with hands
 *  on the belly, 1 points while the other hand holds the belly, 2 slaps his knee on a 6 f beat, 3 throws both hands up */
const laughAct = (f: number, at: number, i: number, kind = i % 4, point: [number, number] = [0.85, 0.1]): Opt => {
  if (f < at - 9) return { expr: "smile_closed" };
  if (f < at) return { expr: "holdin", tilt: (f % 2 ? 1.2 : -1.2), crouch: 0.05, swaps: [(at - 9) / FPS] };
  const g = f - at, amp = kind === 0 ? 17 : 13, rk = amp * Math.sin((2 * Math.PI * g) / 10 + i), lag = amp * Math.sin((2 * Math.PI * (g - 2)) / 10 + i);
  const slap = ((g + i) >> 1) % 3 === 0;
  const arms: FrontOpts["arms"] = kind === 0 ? BELLY : kind === 1 ? { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: POINT_R(point[0], point[1]) }
    : kind === 2 ? { l: BOW, r: { e: [0.34, 0.25], h: [0.32, slap ? 1.25 : 0.95], hold: "palm" } } : { l: { e: [-0.4, -0.3], h: [-0.2, -0.78], hold: "open" }, r: { e: [0.4, -0.3], h: [0.2, -0.78], hold: "open" } };
  return { expr: "laugh", tilt: (kind === 0 ? 6 : 0) + rk, headTilt: -0.45 * lag + (kind === 3 ? -4 : 0), crouch: kind === 0 ? 0.45 : kind === 2 ? 0.2 : 0.08, arms, swaps: [at / FPS] };
};
/** accent head bob on stressed words (ref2 acting: up ~7 % in 1 f, eased back over 4 f, peaking 2-4 f before the word) */
const accent = (f: number, words: number[], k = 6) => { let a = 0; for (const w of words) { const g = f - (w - 3); if (g >= 0 && g < 5) a += k * (g === 0 ? 1 : 1 - g / 5); } return a; };
/** a world point on a front card's 600 x 1000 design canvas (cards stand parallel to the image plane) */
const toCard = (cam: CamInfo, P: V3, w: V3): [number, number] => {
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1;
  return [300 + ((w[0] - P[0]) * R.x / rl + (w[2] - P[2]) * R.z / rl) / SU, 975 - (w[1] - P[1]) / SU];
};
/** phase from metres walked (feet planted) */
const phaseOf = (m: number, mode: "march" | "stroll" | "run", stride = 1) => ((((m / (CYCLE_M[mode] * stride)) % 1) + 1) % 1);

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
const cat = (out: Stage, cam: CamInfo, x: number, y: number, z: number, o: CatOpts, size = 1, mirror = false, i = 0, noBlob = false) => {
  const sc = 0.42 * size, d = cam.pos.distanceTo(tmp.set(x, y + 0.3, z)) / sc;
  const [w, h, k] = tier(d * 0.45);
  // sitting / licking cats near the lens act too: tail swish, a glance and head tilt on a beat, blinks
  const seed = Math.round(x * 7 + z * 13), live = !o.statue && o.pose !== "walk" && d * sc < 14;
  const act: CatOpts = live ? { tail: q(Math.sin(CUR_T * 1.9 + seed), 4), tilt: [0, 8, 0, -8][(Math.floor(CUR_T / 1.3 + hh(seed, 5) * 4)) % 4],
    look: o.look ?? [0, 1, -1, 0][(Math.floor(CUR_T / 0.9 + hh(seed, 6) * 4)) % 4], blink: o.blink ?? lidAt(CUR_T, 6000 + seed) } : {};
  const oo: CatOpts = { ...act, ...o, ...(live && o.blink === undefined ? { blink: act.blink } : {}), phase: o.phase !== undefined ? q(o.phase, 12) : undefined };
  out.places.push({ key: `cat|${fkey(oo)}`, x, y, z, scale: sc, mirror, size: [w, h, k], draw: (p) => catArt(p, 300, 975, CAT_S, oo) });
  if (!o.statue && !noBlob) blob(out, x, y, z, sc * 1.4, 0.8);
  void i;
};
const wideTier = (d: number): [number, number, number] => (d < 8 ? [2400, 2000, 2.0] : d < 20 ? [1200, 1000, 1.0] : [600, 500, 0.5]);
/** r10: the chariot card at real scale (x1.7: ~4.4 m long, horses ~1.6 m at the withers); horses face screen right, or
 *  world -x when `west` (the shove: the box's open back toward the pharaoh); their heads nod on a breath cycle */
const CH_S = 1.7;
const chariot = (out: Stage, cam: CamInfo, x: number, z: number, phase = 0, gallop = 0, west = false) => {
  const d = cam.pos.distanceTo(tmp.set(x, 1, z)) / CH_S, [w, h, k] = wideTier(d), mirror = west ? cam.right.x > 0 : cam.right.x < 0, br = q((CUR_T / 2.6) % 1, 8);
  out.places.push({ key: `chariot|${q(phase, 12)}|${q(gallop, 4)}|${br}`, geo: "wide", x, y: 0, z, mirror, scale: CH_S, size: [w, h, k], draw: (p) => chariotArt(p, q(phase, 12), q(gallop, 4), br) });
  blob(out, x - 1.0, 0, z, 2.4); blob(out, x + 1.4, 0, z, 2.4);
};
const bowFx = (out: Stage, x: number, y: number, z: number, u: number, rot = 0) => {
  // u 0 (in the hand) .. 1 (flat on the sand): falls and tips over
  const k = smooth(u);
  if (k < 1 && u > 0) { const kk = q(k, 8); out.fx.push({ key: "bowFall", cw: 300, ch: 160, draw: fxBow, x: x - 0.1, y: 1.0 * (1 - kk * kk) + 0.15, z: z + 0.2, w: 1.4, h: 0.74, rot: 1.4 * (1 - kk) + 0.2 }); }
  if (k >= 1) out.fx.push({ key: "bowGround", cw: 300, ch: 160, draw: fxBow, x, y: 0.03, z: z + 0.25, w: 1.4, h: 0.74, flat: true, rot });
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

const CLEAR: [number, number][] = [...CARTS.map(([x, z]) => [x, z] as [number, number]), ...CHESTS];
type RankOpt = { aisle?: number; flags?: boolean; skip?: (x: number, z: number, row: number) => boolean; noCull?: boolean; cull?: number };
/** Persian ranks: rows from `front` back (+z), `files` per row; pose / expression per soldier. One uniform (PERS). */
const ranks = (out: Stage, cam: CamInfo, t: number, f: number, front: number, rows: number, half: number, pick: (i: number, row: number, x: number) => Opt | null, ro: RankOpt = {}, gap = 1.7, step = 1.3) => {
  let i = 0;
  for (let r = 0; r < rows; r++) for (let x = -half + (r % 2) * step * 0.5; x <= half; x += step, i++) {
    const jx = (hh(i, 3) - 0.5) * 0.3, jz = (hh(i, 4) - 0.5) * 0.3, z = front + r * gap + jz;
    if (ro.aisle && Math.abs(x) < ro.aisle) continue; // the aisle down the middle: a leading line to the gate (ref 07)
    if (ro.skip?.(x, z, r)) continue;
    if (CLEAR.some(([cx, cz]) => Math.abs(x - cx - 0.8) < 2.6 && Math.abs(z - cz) < 2.2)) continue; // keep off the carts / chests
    if (Math.hypot(cam.pos.x - x - jx, cam.pos.z - z) < (ro.noCull ? 0.9 : ro.cull ?? 2.6) && cam.pos.y < (ro.cull ? 8 : 4.6)) continue; // nobody on the lens when it sits in the ranks (noCull: the lens glides down the aisle)
    const op = pick(i, r, x);
    if (!op) continue;
    put(out, cam, t, PERS[vOf(i)], `p${vOf(i)}`, i, x + jx, 0, z, op);
    if (ro.flags && r >= 1 && hh(i, 77) < 0.035) mark(out, "standard", 160, 720, fxStandard, x + jx + 0.45, 1.85, z + 0.1, 0.72, 3.25);
  }
};
const catPose = (i: number, k = 1): FrontOpts["arms"] => (i % 3 === 1 ? SHIELD_CAT(coatOf(i)) : CAT_UP(coatOf(i), k));
/** Egyptian archers along the wall walkway around x = cx */
const wallArchers = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number) => Opt | null, half = 40, gapX: number[] = [], cx = WX) => {
  let i = 0;
  for (let x = -half; x <= half; x += 1.45, i++) {
    const wx = cx + x + (hh(i, 7) - 0.5) * 0.2, wz = WALK_Z - (i % 2) * 0.45;
    if (gapX.some((g) => Math.abs(wx - g) < 0.9)) continue;
    if (Math.abs(wx) < 15.5) continue; // the gate towers
    if ((((wx + 155) % 30) + 30) % 30 < 3.8 || (((wx + 155) % 30) + 30) % 30 > 26.2) { if (Math.abs(wx) > 24) continue; } // r11: never inside a bastion (x = +-35, +-65, ...)
    if (onLens(wx, WALL_H, wz, 3.2)) continue; // nothing right on the lens, decided once per shot (no mid-move pops)
    const o = op(i, wx);
    if (o) put(out, cam, t, ARCH[i % 4], `a${i % 4}`, 100 + i + Math.round(cx), wx, WALL_H, wz, o, o.face ?? [0, 1]);
  }
};
/** the Egyptian line in front of the fortress: `rows` deep from EG_ROWS[0], 2.4 m apart */
const egLine = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number, row: number) => Opt | null, half = 30, skip: number[] = [], rows = 2) => {
  let i = 0;
  for (let row = 0; row < rows; row++) for (let x = -half + (row % 2) * 0.75, z = EG_ROWS[0] - row * (EG_ROWS[0] - EG_ROWS[1]); x <= half; x += 1.5, i++) {
    if (skip.some((s) => Math.abs(x - s) < 0.7) && row === 0) continue;
    if (TARGETS.some(([tx, , tz]) => Math.abs(x - tx) < 0.9 && Math.abs(z - tz) < 1.1)) continue; // r11: the deeper line keeps off the archery targets
    const o = op(i, x, row);
    if (o) put(out, cam, t, ARCH[(i + row) % 4], `a${(i + row) % 4}`, 200 + i, x + (hh(i, 8) - 0.5) * 0.2, 0, z + (hh(i, 9) - 0.5) * 0.25, o, [0, 1]);
  }
};
/** bow in hand until the drop frame (arm falls 4 f, bow lies on the sand after, impact stars on landing) */
const dropBow = (out: Stage, f: number, at: number, x: number, z: number, i: number, stars = false): FrontOpts["arms"] => {
  if (f < at) return { l: BOW };
  bowFx(out, x - 0.25, 0, z, (f - at) / 6, (hh(i, 5) - 0.5) * 1.2);
  if (stars && f >= at + 4 && f < at + 17) { const u = q((f - at - 4) / 13, 13); mark(out, `stars${u}`, 420, 220, (p) => fxStars(p, u), x - 0.3, 0.35, z + 0.2, 0.9, 0.47); }
  return { l: { e: [-0.28, 0.42], h: [-0.2, 0.9], hold: "open" } };
};
/** an unlit mark card (storyboard emphasis marks) */
const mark = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
const laughAt = (out: Stage, f: number, x: number, y: number, z: number, k = 0, s = 1) => {
  const j = ((f + k * 3) >> 2) % 2;
  mark(out, `laugh${j}`, 300, 300, (p) => fxLaugh(p, j), x, y, z, 0.62 * s, 0.62 * s);
};
const egyptWallArchers = (out: Stage, cam: CamInfo, t: number, f: number, op: (i: number, x: number) => Opt | null) => {
  for (const cx of [-25, 25]) wallArchers(out, cam, t, f, op, 9, [], cx);
};

/** floor slab tops: the temple court flags (0.08 m) and the street (0.05 m); cards stand on them, not in them */
const FLOOR_T = 0.08, FLOOR_S = 0.05;
const KH = KING_HOOK;
const COLOSSUS: Outfit = { ...PHARAOH, cape: undefined, jacket: "#d9b680", pants: "#d9b680", boots: "#d9b680", skin: "#d9b680", kilt: "#efe0bc" };
const SPEAR = Array.from({ length: 4 }, (_, v) => spearman(v));
const SPEAR_SHIELD: FrontOpts["arms"] = { l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "eshield" }, r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "spear" } };
const BELLY: FrontOpts["arms"] = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
const POINT_R = (dx = 0.85, dy = -0.1): ArmPose => ({ e: [0.45, 0.02], h: [dx, dy], hold: "point" });
const POINT_L = (dx = -0.85, dy = -0.1): ArmPose => ({ e: [-0.45, 0.02], h: [dx, dy], hold: "point" });
const PALM_STOP: ArmPose = { e: [0.38, -0.2], h: [0.48, -0.72], hold: "palm", sharp: true };
const BOW_DOWN: ArmPose = { e: [-0.3, 0.42], h: [-0.32, 0.95], hold: "bow" };
const BOWDRAWN: FrontOpts["arms"] = { l: { e: [-0.34, -0.05], h: [-0.58, -0.06], hold: "bowdrawn" }, r: { e: [-0.12, 0.04], h: [-0.32, -0.04], hold: "fist" } };
const EYES_COVER: FrontOpts["arms"] = { l: { e: [-0.32, -0.25], h: [0.12, -0.72], hold: "palm", sharp: true }, r: { e: [0.32, -0.25], h: [-0.12, -0.72], hold: "palm", sharp: true } };
const GRAB_R: ArmPose = { e: [0.42, 0.05], h: [0.8, 0.12], hold: "grab" };
const GRAB_L: ArmPose = { e: [-0.42, 0.05], h: [-0.8, 0.12], hold: "grab" };
const WAVE_OFF = (f: number): ArmPose => ({ e: [0.36, -0.1], h: [((f >> 2) % 2 ? 0.66 : 0.52), ((f >> 2) % 2 ? -0.42 : -0.32)], hold: "open" });

/** which staging beats (cast cases) play in each take (story.ts SHOTS): merged beats keep every character of a take on
 *  stage for its whole length, so the continuous camera never sees anyone pop in or out */
const BEATS: Record<number, (f: number) => number[]> = {
  // r11: 15 takes, each one continuous move; one staging per take (merged beats: nobody pops in mid-move)
  1: () => [101], 2: () => [4], 3: () => [5], 4: () => [40], 5: () => [41], 6: () => [61], 9: () => [13], 10: () => [108],
  11: () => [109, 22], 19: () => [23], 20: () => [24], 21: () => [25], 22: () => [26], 24: () => [29], 26: () => [115], 27: () => [115, 116],
};
BEATS[1] = () => [500]; // motion test: the one take
for (let id = 41; id <= 45; id++) BEATS[id] = () => [501]; // look test r7: the pair in five situations
BEATS[46] = () => [502]; // r12 orbit turn
BEATS[47] = () => [503]; BEATS[48] = () => [504]; // r12c camera benchmark
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = shotOf(id), t = f / FPS, L = 2; // reactions land ~2 f before the word
  LNAME = s.light; CUR_T = t; CUR_ID = id;
  findSun(cam, SUN);
  const P = (o: Outfit, key: string, i: number, x: number, y: number, z: number, op: Opt = {}, dir: [number, number] = [0, -1]) => put(out, cam, t, o, key, i, x, y, z, op, dir);
  const beat = (id: number) => { switch (id) {
    case 101: {
      // HOOK r7 (user 2026-11-04): inside the king's pavilion, the throne behind. A: the king holds a cat out by the scruff,
      // the soldier reaches in front of his own body, grips it at the flanks (both hold it before the king lets go) and
      // pulls it in on "cat" @43. B: the king points up, the soldier heaves it up beside his head on "high" @83. C: the lens
      // pans out of the tent's open side onto the soldiers standing outside, who burst out laughing (empty hands) @113.
      // Hands are drawn by the arms themselves, in front of the bodies, at the cat's sides: no separate hand cards.
      const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, rx = R.x / rl, rz = R.z / rl;
      const HZ = HOOK_Z, Y0 = 0.025; // everyone stands on the carpet (y 0.02): soles just above it, never through it
      const K: V3 = [0.5, Y0, HZ], S1: V3 = [HOOK_SOLDIER[0], Y0, HZ - 0.035]; // the soldier's card sits in front of the king's: his reaching hand crosses the king's robe
      const Z = HZ - 0.07; // the cat rides just in front of both card planes
      const D = (P: V3, w: V3): [number, number] => [300 + ((w[0] - P[0]) * rx + (w[2] - P[2]) * rz) / SU, 975 - (w[1] - P[1]) / SU];
      const side = (w: V3, d: number): V3 => [w[0] + rx * d, w[1], w[2] + rz * d]; // d metres toward screen right
      // the cat's grip centre (its armpits) over time: held out by the king -> pulled to the soldier's chest -> heaved up
      const KC: V3 = [0.06, 0.92, Z], M: V3 = [-0.04, 1.0, Z], SC: V3 = [S1[0] + 0.02, 0.92, Z], UP: V3 = [S1[0] - 0.36, 1.92, Z]; // r9: 3.5-head bodies (chest ~1.0 m, crown ~1.68 m)
      const crouchAt = (g: number) => (g < 66 ? 0 : g < 74 ? 0.6 * smooth((g - 66) / 8) : 0.6 * Math.max(0, 1 - backOut((g - 74) / 6, 1)));
      const catC = (g: number): V3 => {
        if (g < 12) return [KC[0], KC[1] + 0.012 * Math.sin(g * 0.5), Z];
        if (g < 30) { const u = backOut((g - 12) / 18, 1.2); return [lerp(KC[0], M[0], u), lerp(KC[1], M[1], u) + 0.04 * Math.sin(Math.PI * clamp01((g - 12) / 18)), Z]; }
        if (g < 37) return [M[0], M[1] + 0.01 * Math.sin((g - 30) * 0.9), Z];
        if (g < 72) { const u = backOut((g - 37) / 8, 1.3); return [lerp(M[0], SC[0], u), lerp(M[1], SC[1], u), Z]; }
        const dip = (-0.08 * crouchAt(g)) / 0.6, u = backOut((g - 74) / 10, 1.25), ux = backOut((g - 73) / 8, 1.0);
        return [lerp(SC[0], UP[0], ux), lerp(SC[1], UP[1], u) + dip + (g > 92 ? 0.015 * Math.sin((g - 92) * 0.45) : 0), Z];
      };
      const C = catC(f), C2 = catC(f - 2), C4 = catC(f - 4);
      const vx = ((C2[0] - C4[0]) * rx + (C2[2] - C4[2]) * rz) / 2, vy = (C2[1] - C4[1]) / 2;
      const grabbed = f >= 32;
      const catOpt: CatOpts = { coat: 0, pose: "held", mood: grabbed ? "hiss" : "smug", tail: q(Math.max(-1, Math.min(1, -vx * 14 + 0.5 * Math.sin((f - 2) * 0.21))), 8),
        kick: q(grabbed ? Math.sin(f * 1.3) : Math.max(-1, Math.min(1, -vy * 12)), 3), blink: grabbed ? 0 : lidAt(t, 7001), look: grabbed ? 0 : -1 };
      const dc = cam.pos.distanceTo(tmp.set(C[0], C[1], C[2]));
      const swing = f >= 84 ? 0.1 * spring(f - 84, 8) : 0, sway = f >= 92 ? 0.06 * Math.sin((f - 92) * 0.21) : 0;
      const roll = Math.max(-0.3, Math.min(0.3, vx * 7 + swing + sway));
      const GRIP = 0.27; // grip point -> the card's bottom (the cat's armpits)
      const LIFT = 90; // design units: the hanging tail and hind legs reach ~60 below the drawing's bottom; the card ends at 1000
      const rr = q(roll, 60), hg = GRIP + LIFT * SU, sr = hg * Math.sin(rr); // the card rolls about its bottom: keep the grip point on C
      out.places.push({ key: `heldcat|${fkey(catOpt)}`, x: C[0] + rx * sr, y: C[1] - hg * Math.cos(rr), z: C[2] + rz * sr, scale: 1, roll: rr,
        size: tier(dc), draw: (p) => catArt(p, 300, 975 - LIFT, 1.27, catOpt) });
      // ---- the king: his fist just above the cat's head (the scruff) until the soldier has it (@38), then it drops
      // back to rest with follow-through; he points up for "hold it up high" and drops the arm after his line
      const rk = armRig(KING, seedOf(1)), scruff = D(K, [C[0], C[1] + 0.33, C[2]]);
      const rel = f - 38, rest = rk.rest(1);
      const kR: ArmPose = f < 38 ? { e: [0, 0], h: scruff, hold: "fist", abs: true, front: true, len: 0.55 } // held out nearly straight, over the cat's head
        : { e: [0, 0], h: [lerp(scruff[0], rest[0], backOut(rel / 8, 0.6)), lerp(scruff[1], rest[1], backOut(rel / 8, 0.6))], hold: "fist", abs: true };
      // "hold it up high": he points up with his OTHER hand, on his own side (the near hand crossed behind the soldier's head)
      const kL: ArmPose = f >= 60 && f < 92 ? { e: [-0.36, -0.24], h: [-0.4, -0.9 - 0.12 * spring(f - 60, 7)], hold: "point", sharp: true }
        : f >= 92 ? { e: [-0.44, 0.3 - 0.2 * spring(f - 92, 8)], h: [-0.1, 0.66 - 0.3 * spring(f - 92, 8)], hold: "fist" } : { e: [-0.44, 0.3], h: [-0.1, 0.66], hold: "fist" };
      const leanAt = (g: number) => 7 * smooth((g - 16) / 16) * (1 - smooth((g - 38) / 6)) - 3 * spring(g - 40, 12);
      const kLean = leanAt(f), capeSway = -(leanAt(f - 3) - leanAt(f - 7)) * 9;
      P(KING, "king", 1, K[0], K[1], K[2], { expr: f < 38 ? "smug" : f < 60 ? "smile_closed" : f < 94 ? "stern" : "smile_closed", talk: sayAt(f, 64, 92), swaps: [38 / FPS, 60 / FPS, 94 / FPS],
        arms: { r: kR, l: kL }, tilt: kLean, capeSway: q(capeSway, 2), facing: 1,
        headTilt: -0.5 * kLean + (f >= 62 && f < 72 ? -5 * Math.sin((Math.PI * (f - 62)) / 10) : 0) }, [-0.25, -1]);
      // ---- the soldier: nervous, reaches with both hands in front of his body (near hand leads 3 f), grips from f32,
      // pulls the cat in on "cat", startle take; then squats and heaves it up on "high"
      const rs = armRig(PERS[0], seedOf(10));
      const reach = (lag: number) => backOut((f - 23 - lag) / 9, 1.1);
      const gripL = D(S1, side(C, -0.135)), gripR = D(S1, side(C, 0.135)); // just outside its flanks: the fists show
      const hand = (sd: -1 | 1, grip: [number, number], lag: number): ArmPose => {
        const r0 = rs.rest(sd), k = f >= 32 ? 1 : Math.max(0, reach(lag));
        return { e: [0, 0], h: [lerp(r0[0], grip[0], k), lerp(r0[1], grip[1], k)], hold: "fist", abs: true, front: k > 0.05, len: lerp(1.3, 0.65, k) }; // elbows stay close to the body
      };
      const sLean = (f >= 19 && f < 25 ? -3 * Math.sin((Math.PI * (f - 19)) / 6) : 0) + (f >= 25 && f < 37 ? 3 * smooth((f - 25) / 7) : 0)
        + (f >= 37 && f < 43 ? 3 * (1 - smooth((f - 37) / 6)) : 0) - 6 * smooth((f - 40) / 4) * (1 - smooth((f - 50) / 12));
      P(PERS[0], "p0", 10, S1[0], S1[1], S1[2], { expr: f < 18 ? "neutral" : f < 43 ? "nervous" : f < 56 ? "shock" : f < 116 ? "nervous" : "pained",
        swaps: [18 / FPS, 43 / FPS, 56 / FPS, 116 / FPS], arms: { l: hand(-1, gripL, 0), r: hand(1, gripR, 3) }, facing: -1,
        tilt: sLean, headTilt: -0.4 * sLean, crouch: crouchAt(f) }, [0.25, -1]);
      // ---- outside the tent's open side: the soldiers who saw it, empty-handed, facing the tent (+x). They watch, then
      // burst out laughing in a ripple from the front (@111-121): doubled over, hands on bellies, pointing at our man.
      const Q = HOOK_CROWD;
      const crowd: [number, number][] = [[0.6, -0.55], [0.6, 0.45], [0.75, 1.4], [-0.35, -1.0], [-0.3, 0.0], [-0.25, 0.95], [-0.2, 1.9],
        [-1.3, -0.55], [-1.25, 0.5], [-1.3, 1.5], [-2.3, -1.1], [-2.2, 0.0], [-2.3, 1.0], [-2.25, 2.0], [2.3, 0.6], [1.5, 1.4]]; // the last two stand inside the tent, on the pan between the pair and the crowd
      crowd.forEach(([dx, dz], k) => {
        const i = 200 + k, at = 110 + Math.round(3 * hh(k, 61)) + Math.round(Math.max(0, -dx)), lol = f >= at, g = f - at, kind = k % 4; // skill: a group reacts staggered 2-5 f
        const bend = lol ? (kind === 0 ? 18 : kind === 2 ? 9 : 4) * smooth(g / 5) + rock(f, k, kind === 0 ? 5 : 3) : 0;
        const arms: FrontOpts["arms"] = !lol ? undefined : kind === 1 ? { l: POINT_L(-0.85, -0.25), r: { e: [0.34, 0.4], h: [-0.1, 0.78], hold: "palm", front: true } }
          : kind === 3 ? { l: { e: [-0.4, -0.3], h: [-0.2, -0.75], hold: "open" }, r: { e: [0.4, -0.3], h: [0.2, -0.75], hold: "open" } } : BELLY;
        const sp = k < 14 ? 1.25 : 1; // user: more room between the laughers so arms never cross a neighbour
        P(PERS[k % PERS.length], `cr${k}`, i, Q[0] + dx * (k < 14 ? 1.15 : 1), Y0, Q[2] + dz * sp, { expr: lol ? (kind === 3 ? "grin" : "laugh") : k % 3 ? "smile_closed" : "neutral", swaps: [at / FPS],
          arms, tilt: bend, headTilt: lol ? rock(f, k + 1, 6) : 0, facing: -1 }, [1, -0.15]);
        if (lol && dx > -1 && g > 2) laughAt(out, f, Q[0] + dx * (k < 14 ? 1.15 : 1) - 0.25, 1.95, Q[2] + dz * sp, k, 0.45);
      });
      break;
    }
    case 4: case 5: { // twenty thousand soldiers before a giant fortress, each holding a cat over his shield
      const wide = id === 4;
      // the wide stands the army 18 m closer to the fortress and 26 rows deep (the camp sits behind it)
      ranks(out, cam, t, f, wide ? -12 : 6, wide ? 26 : 6, wide ? 40 : 10, (i) => ({ expr: i % 5 === 2 ? "smug" : i % 2 ? "neutral" : "stern", arms: wide ? catPose(i) : SHIELD_CAT(coatOf(i)) }),
        { aisle: wide ? 1.4 : 0, flags: wide });
      if (wide && CUR_ID === 2) P(KING, "king", 1, -2.5, 0, -13.8, { expr: "smug", arms: KING_UP(1) });
      if (wide) wallArchers(out, cam, t, f, (i) => ({ expr: i % 5 === 1 ? "smug" : "stern", arms: { l: BOW } }), 90, [], 0); // r10: archers along the whole wall
      if (wide) for (let k = 0; k < 6; k++) P(ARCH[k % 4], `a${k % 4}`, 180 + k, -3.9 + k * 1.55, 14, -58.4, { expr: k % 3 ? "stern" : "smug", arms: { l: BOW } }, [0, 1]); // r10: archers on the gate itself
      break;
    }
    case 104: { // the best archers in the world along the walkway (one draws his bow); the front one turns back, smug
      const A: V3 = [W2 + 0.3, WALL_H, -61.6], B: V3 = [W2 + 1.4, WALL_H, -62.8], turn = f >= 384; // "and they aren't" @386
      wallArchers(out, cam, t, f, (i, x) => (Math.abs(x - (W2 - 0.75)) < 0.7 ? { expr: "stern", arms: BOWDRAWN, facing: 1 } : { expr: i % 4 === 1 ? "smug" : "stern", arms: { l: BOW } }), 8, [A[0], B[0]], W2);
      P(ARCH[1], "a1", 61, A[0], A[1], A[2], { expr: turn ? "smug" : "stern", swaps: [384 / FPS], arms: { l: BOW, r: turn ? { e: [0.3, 0.05], h: [0.5, 0.3], hold: "open" } : undefined } }, turn ? [0.4, 1] : [0, 1]); // r8: the lens is out in front now: everyone faces it
      P(ARCH[2], "a2", 62, B[0], B[1], B[2], { expr: f >= 398 ? "laugh" : "smug", swaps: [398 / FPS], headTilt: f >= 398 ? rock(f, 2) : 0, arms: { l: BOW, r: f >= 398 ? POINT_R(0.7, 0.25) : undefined } }, [-0.4, 1]);
      if (f >= 400) laughAt(out, f, B[0] + 0.55, WALL_H + 2.05, B[2] - 0.1, 0, 0.8);
      ranks(out, cam, t, f, 6, 9, 30, (i) => ({ expr: "neutral", arms: catPose(i) }));
      break;
    }
    case 40: { // r10 the best archers: the arrow (world.ts) rides in slow motion and thunks into the gold @355; a second one
      // into the next target @373. The archers on the wall behind, the shooters lowering their bows; the army far off
      // r11 (user: the arrow "needs to be similar to the gun shooting scene from the reference", ref 15): the shooter is
      // seen whole at full draw; he looses on LOOSE (bow snaps forward, the drawing hand flies back past his ear, a flash at
      // the bow), holds the follow-through, lowers the bow and turns smug after the hit
      const [sx, sy, sz] = SHOOTER, g = f - LOOSE;
      const shArms: FrontOpts["arms"] = g < 0 ? BOWDRAWN : g < 14 ? { l: { e: [-0.34, -0.05], h: [-0.58, -0.06], hold: "bow" }, r: { e: [0.08, -0.12 - 0.06 * spring(g, 8)], h: [0.3 + 0.05 * spring(g, 8), -0.28], hold: "open", sharp: true } }
        : { l: BOW_DOWN };
      P(ARCH[1], "a1", 90, sx, sy, sz, { expr: f >= HIT + 3 ? "smug" : "stern", swaps: [(HIT + 3) / FPS], arms: shArms, tilt: g >= 0 && g < 10 ? -4 * spring(g, 10) : 0, headTilt: g >= 0 && g < 8 ? 3 * spring(g, 8) : 0 }, [0.22, 0.97]);
      if (g >= 0 && g < 6) { const u = q(g / 6, 6), A0 = FLIGHTS[0].L; mark(out, `burst${u}`, 400, 400, (p) => fxBurst(p, u), A0[0], A0[1], A0[2] + 0.05, 0.55 * (1 - 0.4 * u), 0.55 * (1 - 0.4 * u)); }
      wallArchers(out, cam, t, f, (i, x) => {
        if (Math.abs(x - sx) < 0.8) return null;
        return { expr: i % 4 === 1 ? "smug" : "stern", arms: { l: BOW } };
      }, 14, [], W2);
      for (const [k, at] of [[0, HIT]] as const) if (f >= at && f < at + 13) {
        const u = q((f - at) / 13, 13), T = TARGETS[k];
        mark(out, `burst${u}`, 400, 400, (p) => fxBurst(p, u), T[0], T[1], T[2] + 0.12, 1.1 * (1 - 0.5 * u), 1.1 * (1 - 0.5 * u));
        if (f < at + 12) for (let d = 0; d < 3; d++) puff(out, T[0] + (d - 1) * 0.3, T[1] - 0.8, T[2] + 0.2, (f - at) / 12, 0.5);
      }
      void arrowAt;
      ranks(out, cam, t, f, 6, 8, 30, (i) => ({ expr: "neutral", arms: catPose(i) }));
      break;
    }
    case 41: { // r10 "they aren't about to run": the pharaoh on his throne, crook in one hand, stroking the cat on his lap;
      // fan-bearers behind, guards at the columns. The cat purrs with its eyes shut, he smiles down at it, then up at us
      // r11 (user: "the sitting of the pharaoh looks weird, use the horse betting scene"; ref 04 f270): he sits ON the seat's
      // front edge (card 5 cm in front of it), feet flat on the dais carpet, shins hanging long, knees together; the
      // footstool is gone (it hid his feet and cut his legs short); the cat curls on his lap, not at his chest
      const [tx, , tz] = THRONE, foot = WALL_H + 0.42, PZ = tz + 0.5, PH: V3 = [tx, foot, PZ];
      const CAT: V3 = [tx + 0.04, THRONE[1] + 0.05, PZ + 0.08], sweep = 0.09 * Math.sin((f - 386) * 0.2), back: V3 = [CAT[0] - 0.02 + sweep, CAT[1] + 0.3, CAT[2]];
      const look = f >= 425 ? 0 : -0.6;
      P(PHARAOH, "ph", 50, PH[0], PH[1], PH[2], { mode: "sit", seat: 1.12, expr: f >= 425 ? "smug" : "smile_closed", swaps: [425 / FPS], look, headTilt: f < 425 ? 4 : 0,
        arms: { r: { e: [0, 0], h: toCard(cam, PH, back), abs: true, front: true, hold: "stroke", len: 1.1 }, l: { e: [-0.3, 0.3], h: [-0.25, 0.55], hold: "crook", front: true } }, noBlob: true }, [0, 1]);
      cat(out, cam, CAT[0], CAT[1], CAT[2], { coat: 0, pose: "sit", mood: "calm", blink: 1, tilt: 6 * Math.sin((f - 386) * 0.2 - 0.6) }, 0.8, false, 0, true);
      for (const [k, dx] of [[0, -1.35], [1, 1.35]] as const) { // fan-bearers beside the throne (not behind its back), fans swaying out of step
        const sw = 0.06 * Math.sin(f * 0.12 + k * 2);
        P(VILL[k * 2], `v${k * 2}`, 60 + k, tx + dx, WALL_H + 0.22, tz - 0.1, { expr: "neutral", arms: dx < 0 ? { r: { e: [0.3, -0.2], h: [0.35 + sw, -0.55], hold: "fan" } } : { l: { e: [-0.3, -0.2], h: [-0.35 - sw, -0.55], hold: "fan" } } }, [0, 1]);
      }
      for (const dx of [-3.2, 3.2]) P(SPEAR[dx < 0 ? 0 : 1], `sp${dx < 0 ? 0 : 1}`, 70 + (dx < 0 ? 0 : 1), tx + dx, WALL_H, tz + 1.6, { expr: "stern", arms: SPEAR_SHIELD }, [0, 1]);
      break;
    }
    case 42: { // r10 "the world's fluffiest army": he stands at the front of his kiosk, leans out over the parapet and sweeps
      // his arm at the cats below on "world's", laughing at them on "fluffiest"; his lips move on his words; archers grin
      // r10: he rises off the throne onto the front of his dais (the throne, fans and guards behind him: a king, not a man
      // at a wall), leans toward the plain and sweeps his arm at the cat army, which opens up on screen left as the lens arcs
      const PH: V3 = [WX, WALL_H + 0.22, -64.5], lean = -7 * smooth((f - 646) / 10);
      const sweepK = smooth((f - 664) / 22), arm: ArmPose = f < 662 ? { e: [-0.3, 0.3], h: [-0.2, 0.6], hold: "open" } : { e: [-0.45, -0.1 + 0.2 * sweepK], h: [lerp(-0.55, -0.95, sweepK), lerp(-0.45, 0.2, sweepK)], hold: "open", sharp: true };
      P(PHARAOH, "ph", 50, PH[0], PH[1], PH[2], { expr: f >= 674 ? "laugh" : "smug", talk: sayAt(f, 663, 693), swaps: [674 / FPS], tilt: lean - accent(f, [666, 675, 689], 2), headTilt: accent(f, [666, 675, 689], 5),
        arms: { l: arm, r: { e: [0.3, 0.3], h: [0.25, 0.55], hold: "crook", front: true } } }, [-0.5, 1]);
      for (const dx of [-3.2, 3.2]) P(SPEAR[dx < 0 ? 0 : 1], `sp${dx < 0 ? 0 : 1}`, 70 + (dx < 0 ? 0 : 1), THRONE[0] + dx, WALL_H, THRONE[2] + 1.6, { expr: f >= 680 ? "grin" : "stern", arms: SPEAR_SHIELD }, [0, 1]);
      for (const [k, dx] of [[0, -1.35], [1, 1.35]] as const) P(VILL[k * 2], `v${k * 2}`, 60 + k, THRONE[0] + dx, WALL_H + 0.22, THRONE[2] - 0.1, { expr: "neutral", arms: dx < 0 ? { r: { e: [0.3, -0.2], h: [0.35, -0.55], hold: "fan" } } : { l: { e: [-0.3, -0.2], h: [-0.35, -0.55], hold: "fan" } } }, [0, 1]);
      wallArchers(out, cam, t, f, (i, x) => (Math.abs(x - WX) < 5 ? null : { ...laughAct(f, 678 + (i % 4) * 2, i, i % 4), arms: undefined }), 14, [], WX);
      ranks(out, cam, t, f, 6, 8, 30, (i) => ({ expr: "neutral", arms: catPose(i) }));
      break;
    }
    case 105: { // one take: the cat wriggles loose, lands, trots out onto the battlefield and sits there licking its paw
      const free = f >= LOOSE_AT, wr = f >= 464 && f < LOOSE_AT;
      P(PERS[0], "p0", 10, 1.0, 0, 6, { expr: free ? "shock" : wr ? "nervous" : "neutral", arms: free ? { l: { e: [-0.32, 0.25], h: [-0.2, 0.85], hold: "open" }, r: { e: [0.32, 0.25], h: [0.25, 0.9], hold: "open" } }
        : { ...CAT_UP(0, 1), r: { ...CAT_UP(0, 1)!.r!, cat: wr ? { mood: "hiss", kick: q(Math.sin(f * 1.3), 2), tilt: (f >> 1) % 2 ? 10 : -10 } : undefined } }, swaps: [LOOSE_AT / FPS], tilt: wr ? 3 * Math.sin(f * 0.9) : 0 });
      if (wr || (free && f < LOOSE_AT + 6)) mark(out, `motion${(f >> 2) % 2}`, 300, 200, fxMotion, 1.45 + ((f >> 2) % 2) * 0.1, 1.05, 5.9, 0.6, 0.4);
      ranks(out, cam, t, f, 6, 6, 12, (i, r, x) => (Math.abs(x - 1) < 0.6 && r === 0 ? null : { expr: i % 2 ? "neutral" : "stern", arms: catPose(i) }));
      egyptWallArchers(out, cam, t, f, () => ({ expr: "stern", arms: { l: BOW } }));
      if (!free) break;
      const u = clamp01((f - LOOSE_AT) / 12), [wx, , wz] = catWalk(f), [wx1, , wz1] = catWalk(f + 1);
      if (u < 1) cat(out, cam, lerp(1.0, 0.7, u), 0.55 * (1 - u) * (1 - u) + 1.1 * u * (1 - u), lerp(5.6, 4.6, u), { coat: 0, pose: "walk", phase: 0.3, mood: "hiss" });
      else if (f < 496) { cat(out, cam, 0.7, 0, 4.6, { coat: 0, pose: "sit", mood: "calm" }); puff(out, 0.7, -0.12, 4.85, (f - LOOSE_AT - 12) / 10, 0.6); }
      else if (f < 552) {
        // the walk drawing faces screen right: mirror it when the cat's heading points screen left
        cat(out, cam, wx, 0, wz, { coat: 0, pose: "walk", phase: ((f - 496) / 13) % 1 }, 1, (wx1 - wx) * cam.right.x + (wz1 - wz) * cam.right.z < 0);
        if (f % 6 < 3) puff(out, wx, 0, wz + 0.2, (f % 12) / 12, 0.35);
      } else {
        const glance = f >= 578 && f < 590, lick = !glance && ((f - 554) >> 3) % 3 !== 2;
        cat(out, cam, CAT_SIT[0], 0, CAT_SIT[2], { coat: 0, pose: lick ? "lick" : "sit", mood: "smug", look: glance ? -1 : undefined, tilt: glance ? -8 : undefined, blink: lidAt(t, 77) });
      }
      for (let k = 1; k < 14; k++) { const fk = Math.min(f, 552) - k * 4; if (fk < 496) break; const [px, , pz] = catWalk(fk); out.fx.push({ key: "paw", cw: 128, ch: 128, draw: fxPaw, x: px + (k % 2 ? 0.08 : -0.08), y: 0.02, z: pz, w: 0.18, h: 0.18, flat: true, rot: 0 }); }
      break;
    }
    case 61: { // r11 one take: the cat wriggles loose, trots out and licks its paw -> the lens flies to the wall: the
      // archers hold it in, then burst out laughing (ref 07) -> it trucks to the kiosk, the pharaoh mocks the cats and
      // the whole wall laughs with him. One staging for all of it: nobody pops in or out while the lens travels.
      const free = f >= LOOSE_AT, wr = f >= 464 && f < LOOSE_AT;
      P(PERS[0], "p0", 10, 1.0, 0, 6, { expr: free ? "shock" : wr ? "nervous" : "neutral", arms: free ? { l: { e: [-0.32, 0.25], h: [-0.2, 0.85], hold: "open" }, r: { e: [0.32, 0.25], h: [0.25, 0.9], hold: "open" } }
        : { ...CAT_UP(0, 1), r: { ...CAT_UP(0, 1)!.r!, cat: wr ? { mood: "hiss", kick: q(Math.sin(f * 1.3), 2), tilt: (f >> 1) % 2 ? 10 : -10 } : undefined } }, swaps: [LOOSE_AT / FPS], tilt: wr ? 3 * Math.sin(f * 0.9) : 0 });
      if (wr || (free && f < LOOSE_AT + 6)) mark(out, `motion${(f >> 2) % 2}`, 300, 200, fxMotion, 1.45 + ((f >> 2) % 2) * 0.1, 1.05, 5.9, 0.6, 0.4);
      ranks(out, cam, t, f, 6, 8, 30, (i, r, x) => (Math.abs(x - 1) < 0.6 && r === 0 ? null : { expr: i % 2 ? "neutral" : "stern", arms: catPose(i) }));
      if (free) {
        const u = clamp01((f - LOOSE_AT) / 12), [wx, , wz] = catWalk(f), [wx1, , wz1] = catWalk(f + 1);
        if (u < 1) cat(out, cam, lerp(1.0, 0.7, u), 0.55 * (1 - u) * (1 - u) + 1.1 * u * (1 - u), lerp(5.6, 4.6, u), { coat: 0, pose: "walk", phase: 0.3, mood: "hiss" });
        else if (f < 496) { cat(out, cam, 0.7, 0, 4.6, { coat: 0, pose: "sit", mood: "calm" }); puff(out, 0.7, -0.12, 4.85, (f - LOOSE_AT - 12) / 10, 0.6); }
        else if (f < 552) {
          cat(out, cam, wx, 0, wz, { coat: 0, pose: "walk", phase: ((f - 496) / 13) % 1 }, 1, (wx1 - wx) * cam.right.x + (wz1 - wz) * cam.right.z < 0);
          if (f % 6 < 3) puff(out, wx, 0, wz + 0.2, (f % 12) / 12, 0.35);
        } else {
          const glance = f >= 578 && f < 590, lick = !glance && ((f - 554) >> 3) % 3 !== 2;
          cat(out, cam, CAT_SIT[0], 0, CAT_SIT[2], { coat: 0, pose: lick ? "lick" : "sit", mood: "smug", look: glance ? -1 : undefined, tilt: glance ? -8 : undefined, blink: lidAt(t, 77) });
        }
        for (let k = 1; k < 14; k++) { const fk = Math.min(f, 552) - k * 4; if (fk < 496) break; const [px, , pz] = catWalk(fk); out.fx.push({ key: "paw", cw: 128, ch: 128, draw: fxPaw, x: px + (k % 2 ? 0.08 : -0.08), y: 0.02, z: pz, w: 0.18, h: 0.18, flat: true, rot: 0 }); }
      }
      // the wall: one row of archers along the whole stretch; the ones in front of the lens (Lc +- 7 m) hold it in as the
      // lens lands, then burst (staggered 2-5 f); from the pharaoh's joke everyone laughs; nobody stands in his kiosk
      const Lc = -58; // r11: between the bastion at x -65 and the kiosk (x -50): the bastion at -35 hides the other side from the plain
      for (const cx of [-40, 25]) wallArchers(out, cam, t, f, (i, x) => {
        if (Math.abs(x - WX) < 5) return null;
        if (Math.abs(x - Lc) < 4) return { ...laughAct(f, 621 + Math.round(3 * hh(i, 51)) + (i % 3) * 2, i, (i * 3 + 1) % 4, [0.6, 0.85]), face: [0.4, 1] };
        if (f >= 676) return { ...laughAct(f, 678 + (i % 4) * 2, i, i % 4), arms: undefined };
        return { expr: i % 4 === 1 ? "smug" : "stern", arms: { l: BOW } };
      }, cx < 0 ? 26 : 9, [], cx);
      for (const [k, dx] of [[0, -1.0], [1, 0.6], [2, 2.2]] as const) if (f >= 627) laughAt(out, f, Lc + dx + 0.5, WALL_H + 2.15, WALK_Z + 0.3, k, 0.75);
      // the pharaoh at the front of his kiosk (he got up off the throne): smug while the archers laugh, then he leans out,
      // sweeps his arm at the cats on "world's", laughs on "fluffiest"; fans and guards behind him
      const PH: V3 = [WX, WALL_H + 0.22, -64.5], lean = -7 * smooth((f - 650) / 10);
      const sweepK = smooth((f - 664) / 22), arm: ArmPose = f < 662 ? { e: [-0.3, 0.3], h: [-0.2, 0.6], hold: "open" } : { e: [-0.45, -0.1 + 0.2 * sweepK], h: [lerp(-0.55, -0.95, sweepK), lerp(-0.45, 0.2, sweepK)], hold: "open", sharp: true };
      P(PHARAOH, "ph", 50, PH[0], PH[1], PH[2], { expr: f >= 674 ? "laugh" : "smug", talk: sayAt(f, 663, 693), swaps: [646 / FPS, 674 / FPS], tilt: lean - accent(f, [666, 675, 689], 2), headTilt: accent(f, [666, 675, 689], 5),
        arms: { l: arm, r: { e: [0.3, 0.3], h: [0.25, 0.55], hold: "crook", front: true } } }, [-0.5, 1]);
      for (const dx of [-3.2, 3.2]) P(SPEAR[dx < 0 ? 0 : 1], `sp${dx < 0 ? 0 : 1}`, 70 + (dx < 0 ? 0 : 1), THRONE[0] + dx, WALL_H, THRONE[2] + 1.6, { expr: f >= 680 ? "grin" : "stern", arms: SPEAR_SHIELD }, [0, 1]);
      for (const [k, dx] of [[0, -1.35], [1, 1.35]] as const) P(VILL[k * 2], `v${k * 2}`, 60 + k, THRONE[0] + dx, WALL_H + 0.22, THRONE[2] - 0.1, { expr: "neutral", arms: dx < 0 ? { r: { e: [0.3, -0.2], h: [0.35, -0.55], hold: "fan" } } : { l: { e: [-0.3, -0.2], h: [-0.35, -0.55], hold: "fan" } } }, [0, 1]);
      break;
    }
    case 106: { // r10 "Now the archers laugh even harder": held in, then bursting, staggered, whole bodies rocking (ref 07)
      const Lc = WX + 7.5;
      wallArchers(out, cam, t, f, (i, x) => {
        const d = x - Lc;
        if (Math.abs(d) < 7) return { ...laughAct(f, 606 + Math.round(3 * hh(i, 51)) + (i % 3) * 2, i, (i * 3 + 1) % 4, [0.6, 0.85]), face: [1, 0.35] }; // turned 3/4 to the walkway lens
        return { expr: "grin", arms: { l: BOW } };
      }, 14, [], WX + 7);
      for (const [k, dx] of [[0, -0.9], [1, 0.55], [2, 2.0]] as const) if (f >= 612) laughAt(out, f, Lc + dx + 0.5, WALL_H + 2.15, WALK_Z + 0.3, k, 0.75);
      break;
    }
    case 13: { // r10 (user: "soldiers clipping first and spawning weirdly and people going inside the walls"): the column
      // stands ready in the gate passage from the first frame, clear of the swinging leaves (front rank 5 m in), marches
      // from 706 at 2.6 m/s with feet planted, files inside the 9 m opening; nobody is ever placed inside a wall
      const went = gateMarch(f), ph = phaseOf(went, "march"); // r13: doors swing out, the column marches out on "gates"
      for (let r = 0; r < 26; r++) for (const x of [-2.6, -0.9, 0.9, 2.6]) { // r11: a longer column ("increase the army")
        const z = GATE_FRONT - r * 1.5 + went, i = r * 4 + Math.round((x + 2.6) / 1.7);
        const sp = r < 4, marching = f >= 720;
        P(sp ? SPEAR[i % 4] : ARCH[i % 4], sp ? `sp${i % 4}` : `a${i % 4}`, 300 + i, x + (hh(i, 3) - 0.5) * 0.12, 0, z, { expr: i % 3 ? "stern" : "smug", mode: marching ? "march" : "stand",
          phase: (ph + (i % 2) * 0.5) % 1, arms: sp ? SPEAR_SHIELD : { l: BOW }, noBlob: z < -66 }, [0, 1]);
      }
      for (let k = 0; k < 4; k++) if (f >= 728) puff(out, -2.6 + k * 1.75, 0, GATE_FRONT + 0.8 + went, ((f + k * 4) % 14) / 14, 0.6);
      wallArchers(out, cam, t, f, () => ({ expr: "stern", arms: { l: BOW } }), 40, [], 0);
      break;
    }
    case 108: { // r10 the king walks his cats right up to the front line, toward a lens backing away at his speed (ref 13
      // f480-550): front 3/4, knees bending, body rocking, feet planted (phase from metres walked); his army marches behind
      const fr = pFront(Math.max(f, 758)), went = -11.5 - fr + 6, walking = f < 835, ph = phaseOf(went, "march");
      ranks(out, cam, t, f, fr, 9, 24, (i) => ({ expr: i % 3 ? "neutral" : "smug", arms: catPose(i), mode: walking ? "march" : "stand", phase: (ph + (i % 2) * 0.5) % 1 }), { cull: 4.5 }); // the crane rises out of the ranks
      const tap = f >= 845 ? Math.max(0, Math.sin(((f - 845) * Math.PI) / 5)) : 0;
      P(KING, "king", 1, 0, 0, fr - 1.0, { expr: f >= 842 ? "smug" : "smile_closed", swaps: [842 / FPS], arms: CAT_UP(0, 0), mode: walking ? "march" : "stand", phase: ph, tap }, [0, -1]);
      egLine(out, cam, t, f, (i) => ({ expr: i % 4 === 1 ? "nervous" : "stern", arms: { l: BOW } }), 34, [], 3);
      break;
    }
    case 109: { // one take: sunrise; one archer drops his bow, then another, then the whole line; the pharaoh runs down it
      // screaming for everyone to shoot (bows on the sand, nobody picks one up); one archer yells back "hey, you shoot first"
      const A1 = 0.5, A2 = -1.0, A3: V3 = [9.9, 0, -34.4]; // r9: he steps out in front of the line // on the line's 1.5 m grid (egLine x = -34 + 1.5 k)
      if (f < 905) mark(out, "rays", 512, 512, fxRays, 0, 16, -78, 90, 90, true);
      const px = f < 1010 ? -6 : f < 1102 ? runX(f) : 8.7, pz = f < 1095 ? -33.6 : lerp(-33.6, -33.0, (f - 1095) / 12); // r12: he stops BETWEEN the two who argue (was 2 m behind them)
      const open: FrontOpts["arms"] = { l: { e: [-0.28, 0.42], h: [-0.2, 0.9], hold: "open" } };
      egLine(out, cam, t, f, (i, x, row) => {
        const z = EG_ROWS[row];
        if (row === 0 && (Math.abs(x - A3[0]) < 0.5 || Math.abs(x - 8.0) < 0.5)) return null; // r11: the two who argue are placed below (they walk out)
        if (f >= 1010) { bowFx(out, x - 0.25, 0, z, 1, (hh(i, 5) - 0.5) * 1.2); return { expr: i % 3 ? "nervous" : "smile_closed", arms: open, look: x < px ? 1 : -1 }; }
        if (row === 0 && Math.abs(x - A1) < 0.4) return { expr: f >= DROP1 - L ? "nervous" : "stern", arms: dropBow(out, f, DROP1, x, z, i, true), swaps: [DROP1 / FPS] };
        if (row === 0 && Math.abs(x - A2) < 0.4) {
          const peek = f >= 940 && f < 946; // glances at the first bow on the sand, then back at the cats
          return { expr: f >= DROP2 - L ? "nervous" : "stern", look: peek ? 1 : 0, headTilt: peek ? 6 : 0, arms: dropBow(out, f, DROP2, x, z, i, true), swaps: [DROP2 / FPS] };
        }
        const at = DROP_ALL + Math.round((30 - x) * 0.35) + row * 2, after = f >= at - L;
        if (row === 0 && Math.abs(x - 5.0) < 0.4 && f >= DROP_ALL + 4) return { expr: "pained", arms: EYES_COVER };
        return { expr: after ? (i % 2 ? "nervous" : "smile_closed") : "stern", arms: dropBow(out, f, at, x, z, i, row === 0 && i % 2 === 0), look: after && i % 3 === 0 ? (i % 2 ? 1 : -1) : 0 };
      }, 46, [], 6); // r11 (user: "increase the army of the egypt"): 6 rows, 92 m wide
      // r10 (user: "it should actually be a scene between two soldiers arguing since the pharaoh is angry and telling them to
      // shoot"): from shot 17 two archers stand face to face in front of the line, the pharaoh behind them still yelling.
      // B snaps "hey, you shoot first" at A (lips on the quote, head bobs on "hey" / "shoot", a finger jab on "you" and
      // "first"); A recoils (startle take), points at himself ("me?"), shakes his head and points back
      // r11: one take, so the two who argue WALK out of the line in front of the lens (no pop): B from 1068, A from 1080
      const bw = clamp01((f - 1068) / 52), aw = clamp01((f - 1080) / 44), argue = f >= 1104;
      const B: V3 = [lerp(A3[0], 9.95, bw), 0, lerp(-36, -31.8, bw)], AA: V3 = [8.0 + 0.55 * smooth((f - 1112) / 10), 0, lerp(-36, -31.7, aw)];
      const OPEN_L: ArmPose = { e: [-0.3, 0.3], h: [-0.3, 0.62], hold: "open" };
      const lineAt = DROP_ALL + Math.round((30 - A3[0]) * 0.35), lineA = DROP_ALL + Math.round((30 - 8.0) * 0.35);
      if (!argue) {
        const wB = bw > 0 && bw < 1, wA = aw > 0 && aw < 1;
        P(ARCH[2], "a2", 260, B[0], 0, B[2], { expr: wB ? "annoyed" : f >= lineAt - L ? "nervous" : "stern", swaps: [(lineAt - L) / FPS, 1068 / FPS], mode: wB ? "march" : "stand", phase: phaseOf(4.2 * bw, "march"),
          arms: f < 1010 ? dropBow(out, f, lineAt, A3[0], -36, 260) : open }, wB ? [0, 1] : [0, 1]);
        P(ARCH[0], "a0", 261, AA[0], 0, AA[2], { expr: wA ? "nervous" : f >= lineA - L ? "nervous" : "stern", swaps: [(lineA - L) / FPS], mode: wA ? "march" : "stand", phase: phaseOf(4.3 * aw, "march"),
          arms: f < 1010 ? dropBow(out, f, lineA, 8.0, -36, 261) : open }, [0, 1]);
      } else {
        // B snaps "hey, you shoot first" at A (lips on the quote, head bobs on "hey" / "shoot", a finger jab on "you" and
        // "first"); A recoils (startle take), points at himself ("me?"), shakes his head and points back
        const jab = f >= 1152 && f < 1172 ? ((f - 1152) % 14 < 8 ? 1 : 0.8) : 0, bAcc = accent(f, [1148, 1159], 6);
        P(ARCH[2], "a2", 260, B[0], 0, B[2], { expr: f >= 1127 ? "angry" : f >= 1112 ? "annoyed" : "stern", talk: sayAt(f, 1147, 1176), swaps: [1112 / FPS, 1127 / FPS],
          headTilt: -bAcc, tilt: jab ? -5 : accent(f, [1148], 3), look: f >= 1121 ? -1 : 0,
          arms: { l: jab ? POINT_L(-0.9 * jab, -0.02) : OPEN_L, r: f >= 1146 ? { e: [0.35, 0.1], h: [0.45, 0.35], hold: "palm" } : undefined } }, [-1, 0.35]);
        const tk = take(f - 1150), shake = f >= 1166 ? (((f - 1166) >> 2) % 2 ? 6 : -6) : 0;
        P(ARCH[0], "a0", 261, AA[0], 0, AA[2], { expr: f >= 1166 ? "annoyed" : f >= 1150 ? "shock" : f >= 1118 ? "nervous" : "stern", swaps: [1118 / FPS, 1150 / FPS, 1166 / FPS],
          tilt: 7 * tk - 3, headTilt: shake, look: f >= 1118 ? 1 : 0,
          arms: f >= 1166 ? { r: POINT_R(0.9, -0.02), l: OPEN_L } : f >= 1157 ? { r: { e: [0.3, 0.2], h: [-0.05, 0.45], hold: "point", front: true }, l: OPEN_L } : { l: OPEN_L } }, [1, 0.35]);
        if (f >= 1150) mark(out, "angry", 200, 200, fxAngry, B[0] + 0.15, 2.15, B[2] + 0.05, 0.3, 0.3);
        if (f >= 1152 && f < 1166) mark(out, "surprise", 300, 300, fxSurprise, AA[0] - 0.15, 2.2 + 0.03 * tk, AA[2] + 0.05, 0.36, 0.36);
      }
      if (f >= 1010 && f < 1102) {
        // r10: a real run toward the backing lens (front 3/4, airborne strides, pumping arms + flailing on the shout), feet
        // planted by distance; no side-on run
        const fl = Math.sin(f * 0.55), ph = phaseOf(px + 6, "run");
        P(PHARAOH, "ph", 50, px, 0, pz, { expr: "yell", talk: sayAt(f, 1060, 1106), mode: "run", phase: ph,
          arms: f >= 1060 ? { l: { e: [-0.42, -0.35 - 0.1 * fl], h: [-0.55, -0.95 - 0.2 * fl], hold: "open" }, r: { e: [0.42, -0.35 + 0.1 * fl], h: [0.55, -0.95 + 0.2 * fl], hold: "open" } } : undefined }, [1, 0]);
        if (f % 6 < 3) puff(out, px - 0.5, 0, pz + 0.2, (f % 12) / 12, 0.6);
      } else if (f >= 1102) { // behind the two archers: still yelling at them to shoot, both arms up, stamping
        // r14 (user: "hierarchy issue"): he stamps two steps back toward the line, out of the gap between the two who argue
        const fl = Math.sin(f * 0.5), k2 = smooth((f - 1102) / 14), back = f < 1116;
        P(PHARAOH, "ph", 50, lerp(8.7, 7.9, k2), 0, lerp(-33.0, -35.0, k2), { expr: f >= 1164 ? "shock" : "yell", swaps: [1164 / FPS], tilt: 3 * fl,
          mode: back ? "march" : "stand", phase: phaseOf(2.2 * k2, "march"),
          arms: { l: { e: [-0.42, -0.35 - 0.1 * fl], h: [-0.55, -0.95 - 0.2 * fl], hold: "fist" }, r: { e: [0.42, -0.35 + 0.1 * fl], h: [0.55, -0.95 + 0.2 * fl], hold: "fist" } } }, [0, 1]);
      } else P(PHARAOH, "ph", 50, px, 0, pz, f < 1010
        ? { expr: f >= DROP_ALL ? "shock" : "smug", swaps: [DROP_ALL / FPS], arms: f >= DROP_ALL ? HANDS_UP : undefined }
        : { expr: "yell", arms: { r: { e: [0.3, -0.2], h: [0.35, -0.65], hold: "fist", sharp: true } } }, f < 1010 ? [0.3, 1] : [0.9, 0.35]);
      break;
    }
    case 22: { // the little one's face: a tiny orange kitten up over a shield, head tilt, blink, a small open mouth, "?"
      { // r8: a small kitten held at his chest (big cute eyes, coat 10+), it tilts its head and blinks on "face"
        const tilt = f >= 1192 && f < 1206 ? 12 : 0, beat = f >= 1198 && f < 1201 ? 1 : 0;
        P(PERS[3], "p3", 20, 0, 0, -16, { expr: "smile_closed", arms: { l: { e: [-0.3, 0.35], h: [0, 0], front: true },
          r: { e: [0.3, 0.35], h: [-0.15, 0.62], hold: "cat", coat: 10, front: true, size: 0.85, cat: { tilt, blink: beat ? 1 : f >= 1197 && f < 1202 ? 0.5 : 0, look: 0, mood: "cute" } } } }); }
      ranks(out, cam, t, f, -16, 8, 30, (i, r, x) => (r === 0 && Math.abs(x) < 0.7 ? null : { expr: i % 4 === 1 ? "smug" : "neutral", arms: catPose(i) }));
      if (f >= 1188) mark(out, "question", 200, 300, fxQuestion, -0.22, 0.9 + 0.02 * Math.sin(f * 0.3), -16.3, 0.13, 0.2);
      break;
    }
    case 23: { // r10 (user: "weird pushing, weird chariot, jump cuts"): two archers lean into his back and walk him to the
      // chariot, feet stepping by distance (no sliding); he digs in, leaning back, arms flailing; the chariot (a pair of
      // horses, box open toward him) stands in frame the whole take; he is bundled in behind the box's front on "chariot"
      const x = Math.max(shoveX(f), CHARIOT[0] + 0.45), inCar = f >= 1288, went = -x, ph = phaseOf(went, "stroll"), fl = Math.sin(f * 0.6);
      egLine(out, cam, t, f, (i, xx, row) => (row === 0 && xx < 4 && xx > -9 ? null : { expr: i % 3 === 0 ? "shock" : "nervous", look: xx > x ? -1 : 1, arms: i % 5 === 2 ? EYES_COVER : undefined }), 22, [], 5);
      chariot(out, cam, CHARIOT[0] - 0.4, CHARIOT[2] - 0.3, 0, 0, true);
      P(ARCH[3], "a3", 276, CHARIOT[0] - 1.6, 0.45, CHARIOT[2] - 0.55, { expr: "nervous" }, [1, 0.3]); // the driver in the box
      if (inCar) P(PHARAOH, "ph", 50, CHARIOT[0] + 0.5, 0.45, CHARIOT[2] - 0.55, { expr: "dazed", headTilt: 6 * Math.sin((f - 1288) * 0.4) * Math.exp(-(f - 1288) / 10) }, [1, 0.3]);
      // he faces his archers, yelling, and stumbles BACKWARD as they push him by the chest (reverse step cycle)
      else P(PHARAOH, "ph", 50, x, 0, -34.3, { expr: "angry", talk: f % 8 < 4 ? 2 : 1, tilt: -8 - 3 * fl, mode: f >= 1220 ? "stroll" : "stand", phase: phaseOf(-went, "stroll"),
        arms: { l: { e: [-0.42, -0.35], h: [-0.55, -0.95 - 0.15 * fl], hold: "open" }, r: { e: [0.42, -0.3], h: [0.6, -0.8 + 0.15 * fl], hold: "open" } } }, [1, 0.25]);
      if (!inCar) for (const [k, dx] of [[0, 0.85], [1, 1.6]] as const)
        P(ARCH[k + 1], `a${k + 1}`, 270 + k, x + dx, 0, -34.45 - k * 0.5, { expr: "stern", mode: f >= 1220 ? "march" : "stand", phase: (phaseOf(went, "march", 0.75) + k * 0.5) % 1, stride: 0.75, tilt: -11,
          arms: { l: { e: [-0.42, 0.05], h: [-0.82, 0.08], hold: "palm" }, r: { e: [-0.1, 0.25], h: [-0.62, 0.2], hold: "palm", front: true } } }, [-1, 0.25]);
      if (f >= 1284 && f < 1300) puff(out, CHARIOT[0] + 0.3, 0.2, CHARIOT[2], (f - 1284) / 16, 1.6);
      break;
    }
    case 24: { // r10: by sunset the Egyptian army runs for the gate, seen from behind (back-view run, feet by distance);
      // bows on the sand near the lens; the pharaoh's chariot first through the gate
      for (let i = 0; i < 176; i++) {
        const lane = (i % 16) - 7.5, d = ((f - 1293 - hh(i, 2) * 30) / FPS) * 6.2, z = -38 - d - Math.floor(i / 16) * 1.1, x = lane * 1.5 + (hh(i) - 0.5) * 0.8; // start 5 m+ off the lens
        if (z < -59) continue;
        P(i % 3 ? ARCH[i % 4] : SPEAR[i % 4], i % 3 ? `a${i % 4}` : `sp${i % 4}`, 400 + i, x, 0, z, { expr: i % 3 ? "shock" : "nervous", mode: "run", phase: phaseOf(d + hh(i, 3) * 2, "run"), arms: undefined }, [0, -1]);
        if (i % 3 === 0) puff(out, x, 0, z + 0.6, ((f + i * 5) % 14) / 14, 0.7);
      }
      for (let k = 0; k < 12; k++) bowFx(out, -8 + k * 1.5, 0, -35 - (k % 3) * 0.9, 1, k); // r10b: off the gliding lens
      chariot(out, cam, CHARIOT[0], lerp(-40, -56, (f - 1292) / 55), ((f / FPS) * 2) % 1, 1);
      break;
    }
    case 25: { // the king hasn't lost a single man: he turns to us, cat held high; his men laugh, the runners far behind
      for (let i = 0; i < 12; i++) { const ph2 = ((f / FPS) * 3.4 + hh(i, 3)) % 1, z = -46 - i * 0.9 - ((f - 1347) / FPS) * 3, x = -9 + i * 1.6;
        P(ARCH[i % 4], `a${i % 4}`, 420 + i, x, 0, z, { expr: "shock", mode: "run", phase: ph2 }, [0, -1]); }
      for (let k = 0; k < 8; k++) bowFx(out, -6 + k * 1.6, 0, -36.5 - (k % 3) * 0.8, 1, k);
      P(KING, "king", 1, 0, 0, -19.5, { expr: f >= 1374 ? "laugh" : "grin", swaps: [1374 / FPS], tilt: f >= 1376 ? 3 * Math.sin((f - 1376) * 0.45) : 0, headTilt: f >= 1376 ? rock(f, 1, 5) : 0, arms: { r: { e: [0.3, 0.35], h: [0.3, 0.55], hold: "cat1", coat: 0 }, l: { e: [-0.45, -0.05], h: [-0.88, -0.22], hold: "open" } } }, [0, -1]); // r8: cat at his side, the other hand presents his men
      P(PERS[1], "p1", 2, -1.3, 0, -18.4, { expr: "laugh", arms: CAT_UP(3, 1), headTilt: rock(f, 2, 4) }, [0.3, -1]);
      P(PERS[2], "p2", 3, 1.5, 0, -18.1, { expr: "grin", arms: CAT_UP(1, 1) }, [-0.3, -1]);
      ranks(out, cam, t, f, -14, 6, 16, (i) => ({ expr: i % 3 ? "laugh" : "grin", arms: catPose(i), headTilt: rock(f, i, 4) }));
      break;
    }
    case 26: case 27: case 28: { // the temple court of Bastet: people walking in, a woman carrying her cat, the goddess, kneelers
      const [tx, , tz] = TEMPLE, ph = ((f / FPS) * 1.6) % 1;
      const walk = (i: number, x: number, z0: number, o: Outfit, key: string, arms?: FrontOpts["arms"]) => P(o, key, 600 + i, tx + x, FLOOR_T, tz + z0 - ((f - 1400) / FPS) * 1.1, { expr: "smile_closed", mode: "stroll", phase: (ph + i * 0.37) % 1, arms }, [0, -1]);
      // the walkers keep to the aisle between the two pools (|x| < 2.3): the papyrus clumps on the corners hid their faces
      walk(0, -0.9, 12, VILL[1], "v1", CAT_UP(0, 0));
      walk(1, 1.0, 9, VILL[0], "v0"); walk(2, -1.4, 5, VILL[2], "v2"); walk(3, 1.5, 15, VILL[3], "v3");
      // kneelers in the adoration pose (knees down, arms raised to the goddess), in profile toward her; they bow on a slow
      // staggered beat. Back views of sitting bodies read as eggs (user 2026-11-03: "kneeling looks weird")
      // (the standing white-robed offering bearer read as an egg from behind: verifier 2; she is a fourth kneeler now)
      for (const [i, dx, dz] of [[0, 0.12, -16.6], [1, -0.83, -15.78], [2, 1.08, -17.41], [3, 2.03, -18.2]] as const) { // a diagonal across the lens (in a row their heads touched)
        const bow = q(0.5 - 0.5 * Math.cos(clamp01((f - 1452 - i * 4) / 18) * Math.PI), 6);
        const o = i === 1 ? PRIEST : VILL[i === 3 ? 0 : i]; // kilted outfits: the kneel pose draws kilts, not dresses
        P(o, i === 1 ? "priest" : `v${i === 3 ? 0 : i}`, 620 + i, tx + dx, FLOOR_T, tz + dz,
          { expr: "smile_closed", forceSide: true, side: { mode: "kneel", pose: bow, expr: "smile_closed" } }, [-dx * 0.25, -1]);
      }
      P(PRIEST, "priest", 630, tx - 2.0, FLOOR_T, tz - 18.0, { expr: "smile_closed", arms: { l: { e: [-0.3, -0.2], h: [-0.1, -0.5], hold: "palm" }, r: { e: [0.3, -0.2], h: [0.1, -0.5], hold: "palm" } } }, [0.8, -1]);
      const cats: [number, number, number, CatOpts][] = [[-2.6, 0, -16.4, { coat: 0, pose: "sit" }], [4.6, 0, -15.4, { coat: 1, pose: "lick" }], [-5.2, 0, -12, { coat: 3, pose: "sit" }],
        [5.4, 0, -6, { coat: 4, pose: "sit", mood: "smug" }], [-2.5, 0, -3, { coat: 2, pose: "lick" }], [2.8, 0, 1, { coat: 0, pose: "sit", mood: "smug" }], [0.6, 0, 6, { coat: 3, pose: "sit" }]];
      cats.forEach(([dx, dy, dz, o], i) => cat(out, cam, tx + dx, dy + FLOOR_T, tz + dz, { ...o, blink: lidAt(t, 700 + i) }, 1));
      break;
    }
    case 29: { // r10 (user: "glitches and spawning issues"; "real killing"): one staging for both takes, everyone placed
      // from the first frame. A man walks up the street at the lens with a basket on his head, whistling; his foot comes
      // down on the cat's tail at TRIP; the cat arches and hisses; the basket falls; the street turns on him. The crowd
      // drags him out (1545-1572) and beats him with clubs (1576-1590): he drops dead, X eyes, under the dust (ancient
      // account: Diodorus, the mob killed a man who had killed a cat, c. 60 BC)
      const [sx, , sz] = STREET, tripped = f >= TRIP, catZ = sz - 3.6, tailZ = catZ - 0.38, hipZ = tailZ - 0.4;
      const u0 = clamp01((f - TRIP) / 8), hop = tripped ? 0.2 * Math.sin(u0 * Math.PI) : 0;
      const cz = catZ + (tripped ? 0.3 * smooth(u0) : 0), fwd = (dz: number) => dz * cam.right.z < 0; // cat drawings face screen right
      if (f < 1560) cat(out, cam, sx - 0.1, hop + FLOOR_S, cz, tripped ? { coat: 0, pose: "arch", mood: "hiss" } : { coat: 0, pose: "walk", phase: 0.15, tailDown: true, mood: "calm" }, 1.2, tripped ? fwd(-1) : fwd(1));
      if (tripped && f < TRIP + 24) mark(out, "surprise", 300, 300, fxSurprise, sx - 0.05, 0.85 + hop, cz + 0.05, 0.5, 0.5);
      const drag = clamp01((f - 1545) / 27), mz = lerp(hipZ, hipZ - 2.4, drag), mx = sx + lerp(-0.3, 0.5, drag);
      const beat0 = 1576, dead = 1588, beating = f >= beat0, fallK = smooth((f - dead) / 6);
      // the victim
      if (!tripped) {
        const z = hipZ - (1.6 * (TRIP - f)) / FPS, went = (1.6 * (f - 1470)) / FPS, wph = phaseOf(went, "stroll");
        P(VILL[0], "v0", 800, sx - 0.3, FLOOR_S, z, { expr: "whistle", mode: "stroll", phase: wph, look: -0.5 }, [0, 1]);
        mark(out, "basket", 300, 220, fxBasket, sx - 0.3, 1.9 + 0.02 * Math.cos(4 * Math.PI * wph), z + 0.04, 0.5, 0.37);
      } else if (f < dead) {
        const tk = take(f - TRIP), trem = f >= TRIP + 10 ? (f % 2 ? 1.5 : -1.5) : 0, hit = beating && ((f - beat0) % 6) < 2;
        // r11 (user: "the angry crowd dragging looks still weird"): while dragged he leans back against the pull, knees
        // bent, both arms stretched out to the two men who hold his wrists, heels ploughing dust; he struggles (head shakes)
        const dragging = drag > 0 && drag < 1, held = f >= 1540 && !beating;
        P(VILL[0], "v0", 800, mx - 0.3 * (1 - drag), FLOOR_S, mz, { expr: beating ? "pained" : held ? "yell" : "shock", tilt: (beating ? (hit ? 10 : 4) : held ? 6 * Math.sin(f * 0.5) : -8 * tk) + trem,
          headTilt: -trem + (hit ? -6 : 0) + (held ? 7 * Math.sin(f * 0.9) : 0), crouch: beating ? 0.25 : held ? 0.35 : 0,
          arms: beating ? { l: { e: [-0.32, -0.4], h: [0.05, -0.9], hold: "open" }, r: { e: [0.32, -0.4], h: [-0.05, -0.92], hold: "open" } }
            : held ? { l: { e: [-0.5, -0.08], h: [-0.98, -0.18], hold: "fist", sharp: true }, r: { e: [0.5, -0.08], h: [0.98, -0.18], hold: "fist", sharp: true } }
            : { l: { e: [-0.4, -0.3], h: [-0.7, -0.6], hold: "open" }, r: { e: [0.4, -0.3], h: [0.7, -0.6], hold: "open" } } }, [0.4, 1]);
        if (dragging && f % 8 < 2) for (const sd of [-1, 1]) puff(out, mx - 0.3 * (1 - drag) + sd * 0.12, 0, mz + 0.15, ((f + (sd > 0 ? 4 : 0)) % 12) / 12, 0.45);
      } else { // he drops: the card falls flat over 6 f (pivot at the feet), X eyes, never gets up
        P(VILL[0], "v0", 800, mx, FLOOR_S + 0.02, mz, { expr: "dead", mode: "fall" }, [0.4, 1]);
        out.places[out.places.length - 1].roll = (Math.PI / 2) * 0.96 * fallK;
      }
      if (tripped) {
        const fall = clamp01((f - TRIP) / 9);
        if (fall < 1) mark(out, `basketFall${q(fall, 9)}`, 300, 220, fxBasket, sx - 0.2, lerp(1.9, 0.25, fall * fall), hipZ + 0.35 * fall, 0.5, 0.37);
        else mark(out, "basketDrop", 300, 200, fxBasketDropped, sx - 0.15, 0.22, hipZ + 0.5, 0.66, 0.44);
      }
      // the street: bystanders from the first frame (they turn and close in after TRIP), the two grabbers, the club men
      const gk = easeOut((f - 1526) / 30);
      const crowd: [number, number][] = [[-2.0, -0.6], [2.0, -0.8], [-0.8, -2.0], [1.0, -2.2], [-1.7, -3.3], [1.7, -3.5], [0, -4.2]];
      crowd.forEach(([dx0, dz0], i) => {
        const k = easeOut((f - 1525 - 2 - 3 * hh(i, 61)) / 30), dx = dx0 * 1.15, dz = dz0 * 1.6 - 9.5 * (1 - k), moving = k > 0 && k < 1;
        const club = beating && i < 4, ck = i < 4 ? smooth((f - (beat0 - 12)) / 12) : 0, stepping = ck > 0 && ck < 1;
        const up = club ? ((f - beat0 + i * 3) % 6) < 3 : false, sh = ((f + i * 3) >> 2) % 2 ? 0.12 : 0;
        const arms: FrontOpts["arms"] = club ? (dx < 0 ? { r: up ? { e: [0.3, -0.45], h: [0.15, -1.0], hold: "club", sharp: true } : { e: [0.42, -0.1], h: [0.75, 0.15], hold: "club", sharp: true } }
          : { l: up ? { e: [-0.3, -0.45], h: [-0.15, -1.0], hold: "club", sharp: true } : { e: [-0.42, -0.1], h: [-0.75, 0.15], hold: "club", sharp: true } })
          : !tripped ? undefined : i % 2 === 0 ? (dx < 0 ? { r: POINT_R(0.75 + sh, -0.2) } : { l: POINT_L(-0.75 - sh, -0.2) }) : { l: { e: [-0.32, -0.3], h: [-0.25, -0.85 - sh], hold: "fist", sharp: true }, r: { e: [0.32, -0.3], h: [0.25, -0.73 + sh], hold: "fist", sharp: true } };
        const cx = lerp(mx + dx, mx + (dx < 0 ? -0.95 : 0.95) * (i < 2 ? 1 : 1.3), ck), czz = lerp(mz + dz, mz - (i < 2 ? 0.3 : 0.8), ck); // r11: they step in, behind him
        P(VILL[(i + 1) % 4], `v${(i + 1) % 4}`, 813 + i, cx, FLOOR_S, czz, { expr: tripped ? "angry" : "neutral", swaps: [(TRIP + 2 + i * 2) / FPS], tilt: club ? (up ? 4 : -8) * Math.sign(dx) : 0,
          mode: moving || stepping ? "march" : "stand", phase: phaseOf(9.5 * k + drag * 2.4 + 1.2 * ck, "march"), arms: stepping ? (dx < 0 ? { r: { e: [0.42, -0.1], h: [0.75, 0.15], hold: "club", sharp: true } } : { l: { e: [-0.42, -0.1], h: [-0.75, 0.15], hold: "club", sharp: true } }) : arms },
          tripped ? [mx - cx, mz - czz] : [i % 2 ? -0.4 : 0.4, 1]);
      });
      for (const [k, dx] of [[0, -0.82], [1, 0.78]] as const) { // the grabbers walk up behind the crowd and take his arms
        const gc = 4.5 * (1 - gk), gx = mx + dx * 1.15, gz = mz - 0.35 - k * 0.4 - gc, mv = gk > 0 && gk < 1;
        const pull = drag > 0 && f < beat0 - 4, hold = tripped && gk > 0.9 && f < beat0 - 4, ox = f >= beat0 - 4 ? dx * 0.6 * smooth((f - beat0 + 4) / 10) : 0;
        P(VILL[k + 2], `v${k + 2}`, 811 + k, gx + ox, FLOOR_S, gz, { expr: tripped ? "angry" : "neutral", arms: hold ? { [k ? "l" : "r"]: k ? GRAB_L : GRAB_R } as FrontOpts["arms"] : undefined,
          mode: mv || (drag > 0 && drag < 1) ? "march" : "stand", phase: phaseOf(4.5 * gk + drag * 2.4, "march"), tilt: pull ? (k ? -14 : 14) : 0 }, [-dx, 1]);
      }
      if (beating && f < dead + 4) for (let n = 0; n < 3; n++) { const at = beat0 + n * 6 + 2; if (f >= at && f < at + 6) { const uu = q((f - at) / 6, 6); mark(out, `stars${uu}`, 420, 220, (p) => fxStars(p, uu), mx + (n - 1) * 0.25, 1.75, mz + 0.3, 0.8, 0.42); } }
      for (let k = 0; k < 3; k++) if (f >= dead - 2) puff(out, mx + (k - 1) * 0.5, 0.05, mz - 0.3, (f - dead + 2 + k) / 12, 0.9); // the dust behind him
      for (const [i, dx, dz] of [[0, 2.2, -10.5], [1, 2.4, -8.2], [2, -1.0, -10.4], [3, -2.2, -9.2]] as const)
        P(VILL[(i + 1) % 4], `v${(i + 1) % 4}`, 820 + i, sx + dx, FLOOR_S, sz + dz, { expr: f >= 1530 ? "angry" : tripped ? "shock" : "neutral", swaps: [(TRIP + 2 + i * 2) / FPS] }, tripped ? [-0.3 - dx, hipZ - sz - dz] : [i % 2 ? -0.4 : 0.4, 1]);
      break;
    }
    case 115: { // r11 (user: "1 cat = no body can shoot needs a re-work concept"): ONE soldier, ONE archer. The archer draws
      // on him; on "cat" the soldier lifts his cat up in front of him, grinning; the archer freezes, his aim trembles; on
      // "nobody" he lowers the bow, and so do the archers behind him. Then (same take) the whole front rank of cats, then
      // the battlements: the Egyptians can only watch
      const EA: V3 = [-1.15, 0, -19.0], PS: V3 = [0.55, 0, -18.7]; // r11b: side-on across the lens, the cat army behind them
      const lift = smooth((f - 1606) / 7) * (1 - smooth((f - 1652) / 10)), low = f >= 1645 - L;
      const tk = take(f - 1613), trem = f >= 1616 && !low ? ((f >> 1) % 2 ? 1.6 : -1.6) : 0;
      P(ARCH[1], "a1", 30, EA[0], 0, EA[2], { expr: low ? (f >= 1664 ? "annoyed" : "pained") : f >= 1613 ? "shock" : "stern", swaps: [1613 / FPS, (1645 - L) / FPS, 1664 / FPS],
        tilt: low ? -4 * smooth((f - 1645) / 8) : 3 * (tk ? tk - 1 : 0) + trem, headTilt: low ? 4 : 0,
        arms: low ? { l: BOW_DOWN } : BOWDRAWN }, [1, 0]);
      for (const [k, dx, dz] of ([] as [number, number, number][])) { // r11b: one archer only (verifier: a flat line-up)
        const lk = f >= 1648 + k * 3;
        P(ARCH[(k + 2) % 4], `a${(k + 2) % 4}`, 31 + k, dx, 0, dz, { expr: lk ? "nervous" : "stern", swaps: [(1648 + k * 3) / FPS], arms: lk ? { l: BOW_DOWN } : BOWDRAWN }, [1, 0]);
      }
      P(PERS[4], "p4", 40, PS[0], 0, PS[2], { expr: f >= 1606 ? "grin" : "smug", swaps: [1606 / FPS], tilt: -3 * lift, headTilt: 5 * lift + accent(f, [1610], 5),
        arms: { l: { e: [-0.3, 0.35], h: [0, 0], front: true }, r: { e: [0.3, 0.35 - 0.3 * lift], h: [-0.2, lerp(0.62, 0.12, lift)], hold: "cat", coat: 0, front: true, size: 1.1 } } }, [-1, 0]);
      // the cat army: the front rank at z -16, cats up, heads bob on "20,000" and "biggest"
      ranks(out, cam, t, f, -16, 22, 40, (i) => ({ expr: i % 3 ? "smug" : "grin", arms: i % 2 ? SHIELD_CAT(coatOf(i)) : CAT_UP(coatOf(i)), headTilt: accent(f, [1678, 1706], 4) }),
        { aisle: 1.4, flags: true });
      // the battlements: the archers dazed, bows down, the pharaoh with his head in his hands
      wallArchers(out, cam, t, f, (i) => ({ expr: f >= 1726 ? "dazed" : "stern", swaps: [1726 / FPS], arms: f < 1726 ? { l: BOW } : i % 2 ? { l: BOW_DOWN } : { l: { e: [-0.3, -0.1], h: [-0.15, -0.25], hold: "palm" }, r: { e: [0.3, -0.1], h: [0.15, -0.25], hold: "palm" } } }), 12, [W2 + 0.5], W2);
      P(PHARAOH, "ph", 50, W2 + 0.5, WALL_H, -61.8, { expr: "pained" }, [0.4, 1]); // r12: in the front row, a gap kept for him
      break;
    }
    case 116: { // r10 (user: "need a scene where they are just invading everything since its an invasion video"): the army
      // pours in through the gate past a street-level lens and fans out into the city (files diverge inside), the streets
      // already full of Persians with their cats up, Egyptians against the houses with their hands up, Persian standards
      // going up along the walls; the king stands in the square, smug
      if (f < 1752) break; // r11: same take as the explanation; they come in only as the lens rises over the gate
      const went = ((f - 1758) / FPS) * 2.2, ph = phaseOf(went, "march");
      for (let r = 0; r < 26; r++) for (const x0 of [-2.6, -0.9, 0.9, 2.6]) { // the column, still coming in (r12: from out on the plain, seen from behind)
        const z = -38 - r * 1.5 - went, fan = Math.min(1 + clamp01((-66 - z) / 20) * 2.2, 3.3 / Math.abs(x0)), i = r * 4 + Math.round((x0 + 2.6) / 1.7); // the outer files stay off the street lens
        if (z < -96) continue;
        if (Math.hypot(x0 * fan - cam.pos.x, z - cam.pos.z) < 3.2 && cam.pos.y < 6) continue; // nothing on the street lens as it rises
        P(PERS[vOf(i)], `p${vOf(i)}`, 900 + i, x0 * fan, 0, z, { expr: i % 3 ? "smug" : "grin", arms: catPose(i), mode: "march", phase: (ph + (i % 2) * 0.5) % 1 }, [x0 * 0.12 * (fan - 1), -1]);
      }
      for (let i = 0; i < 220; i++) { // already in: the square and the avenue packed, cheering
        const x = (hh(i, 31) - 0.5) * 17.5, z = -80 - hh(i, 32) * 34;
        if (Math.abs(x) < 3.4 && z > -96) continue; // the column's lane
        if (Math.hypot(x - 5.2, z + 79) < 3.6 || (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 3.2 && cam.pos.y < 6)) continue; // off the lens as it rises
        P(PERS[vOf(i)], `p${vOf(i)}`, 1000 + i, x, 0, z, { expr: i % 3 ? "grin" : "laugh", arms: i % 2 ? SHIELD_CAT(coatOf(i)) : CAT_UP(coatOf(i)), headTilt: rock(f, i, 3) }, [-x * 0.1, 1]);
      }
      for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z = -71 - Math.floor(i / 2) * 4.2; // the townsfolk, hands up
        P(VILL[i % 4], `v${i % 4}`, 1100 + i, side * 8.6, 0, z, { expr: i % 3 ? "shock" : "nervous", arms: HANDS_UP }, [-side, 0.2]); }
      for (let k = 0; k < 10; k++) { const x = (k < 5 ? -1 : 1) * (36 + (k % 5) * 10), up = smooth((f - 1772 - k * 4) / 10); // standards on the walls (clear of the dazed archers at W2)
        if (up > 0) { P(PERS[k % 6], `p${k % 6}`, 1200 + k, x, WALL_H, WALK_Z, { expr: "grin", arms: { r: { e: [0.3, -0.3], h: [0.25, -0.95], hold: "fist" } } }, [0, 1]);
          mark(out, "standard", 160, 720, fxStandard, x + 0.3, WALL_H + 1.2 + 0.6 * up, WALK_Z - 0.05, 0.72, 3.25); } }
      P(KING, "king", 1, 0.3, 0, -74, { expr: "smug", arms: KING_UP(1) }, [0, 1]);
      break;
    }

    case 500: {
      // ==== MOTION TEST r2 (2026-11-05, out/motion/MOTION_STUDY.md rounds 1 + 2): one 8 s take ====
      // the hero strolls up to his friend (ref 13 walk), plants and settles, turns to her on a blink and says his line
      // (visemes, talking head, gestures on phrase beats, expression swaps hidden in blinks, a wink on the punch word);
      // she listens (gaze on him, nods at his phrase ends, a bigger dip + blink on the punch). Far behind, a soldier runs
      // at the lens and trips (plank fall, shako tumbles); both startle staggered, hold it in, burst out laughing
      // (ref 07 emperor: tips back, belly hand, tears), his hat hops off; she collapses onto the ground still laughing.
      const HERO = townsfolk(0), FRIEND = townsfolk(2), RUN = soldier(2), R = cam.right, rl = Math.hypot(R.x, R.z) || 1, rx = R.x / rl, rz = R.z / rl;
      const S0 = MT_STOP, g = f - S0, z = mtHeroZ(f), SP: [number, number, number] = [MT_V0, MT_V1, MT_OFF];
      const at = (vf: number) => vf - MT_OFF; // voice frame -> picture frame
      const ease = (k: number) => backOut(k, 1.1);
      const blend = (A: ArmPose, B: ArmPose, k: number): ArmPose => ({ ...(k < 0.5 ? A : B), e: [lerp(A.e[0], B.e[0], k), lerp(A.e[1], B.e[1], k)], h: [lerp(A.h[0], B.h[0], k), lerp(A.h[1], B.h[1], k)] });
      const REST_L: ArmPose = { e: [-0.32, 0.46], h: [-0.36, 0.92] }, REST_R: ArmPose = { e: [0.32, 0.46], h: [0.36, 0.92] };
      // ---- hero ----
      const ph = phaseOf((MT_V * Math.min(f, S0)) / FPS, "stroll", 0.9);
      const ho: Opt = { mode: f < S0 ? "stroll" : "stand", phase: ph, stride: 0.9, expr: "smile" };
      if (f >= S0) {
        ho.crouch = g < 8 ? 0.2 * Math.sin((Math.PI * g) / 8) : 0;
        ho.headUp = g < 10 ? -0.035 * Math.sin((Math.PI * Math.max(0, g - 1)) / 9) : 0;
        ho.armSwing = Math.exp(-g / 8) * Math.cos(2 * Math.PI * (phaseOf((MT_V * f) / FPS, "stroll", 0.9) - 0.1)); // r12: carries on the walk's cos swing, damped
        ho.facing = lerp(0, -0.6, smooth((f - 44) / 6)); ho.look = -1; // turns to her on the f44 blink
      }
      const STARTLE = MT_TRIP + 2, HOLD = MT_TRIP + 12;
      ho.swaps = [44 / FPS, at(1147) / FPS, at(1180) / FPS, at(1208) / FPS, (at(1220) + 2) / FPS, STARTLE / FPS, HOLD / FPS, MT_LAUGH / FPS];
      if (f >= at(1147)) { ho.expr = "smug"; ho.speech = SP; } // "hey, you shoot first."
      if (f >= at(1180)) ho.expr = "smile"; // "Did you see the little one's" (eyes wide, keen)
      if (f >= at(1208)) ho.expr = "wink"; // "face?" the punch
      if (f >= at(1220) + 2) ho.expr = "smile_closed";
      if (f >= at(1147) && f < STARTLE) { // r4 (07 guard f1252-1290): he leans in toward her through the line, the wink tilts the head
        const back2 = 1 - smooth((f - (at(1220) + 4)) / 10);
        ho.tilt = -3 * smooth((f - at(1147)) / 10) * back2;
        ho.headTilt = -6 * smooth((f - at(1208)) / 4) * back2;
      }
      // gestures on phrase beats (07 inventor, 04 mirror lift: ~6 f ease-out arc, a small settle), held through the phrase
      const OFFER: ArmPose = { e: [-0.42, 0.3], h: [-0.8, 0.12], hold: "palm" }, FINGER: ArmPose = { e: [-0.4, 0.05], h: [-0.5, -0.5], hold: "point" };
      if (f >= at(1152) && f < STARTLE) {
        let A = blend(REST_L, OFFER, ease((f - at(1152)) / 6));
        if (f >= at(1180)) A = blend(OFFER, FINGER, ease((f - at(1180)) / 6));
        if (f >= at(1218)) A = blend(FINGER, REST_L, smooth((f - at(1218)) / 6));
        ho.arms = { l: A };
      }
      if (f >= STARTLE) { // the startle take (3 f, 22 % overshoot, 7 f settle), head snaps to the runner (screen right)
        const tk = take(f - STARTLE);
        ho.expr = "shock"; ho.speech = undefined; ho.facing = lerp(-0.6, 0.55, smooth((f - STARTLE) / 3)); ho.look = 1;
        ho.headUp = 0.06 * (tk - (f - STARTLE >= 3 ? 1 : 0)) + (f - STARTLE < 10 ? 0.02 : 0); ho.pitch = -0.5 * Math.min(1, tk);
        ho.arms = { l: blend(REST_L, { e: [-0.38, -0.05], h: [-0.55, -0.32], hold: "open" }, Math.min(1, tk)), r: blend(REST_R, { e: [0.38, -0.05], h: [0.55, -0.32], hold: "open" }, Math.min(1, tk)) };
      }
      // r4 laugh (user: "jittery"; refs measured frame by frame): NO continuous bobbing. 04 laugher f122-146: the head dips
      // ~11 % in 5 f, pops up ~35 % of its width in 3 f with the hat leaving, then HOLDS (+-3 px) while the hat hops.
      // 07 emperor f176-192: scrunch + the head rises ~20 % in 4 f, the grin pops, then the head throws to the side
      // rolling ~20 deg over 7 f (ease-out) as a hand comes to the belly, and holds. Laughs come in waves ~26 f apart.
      const wave = (k: number, n: number) => { const w = Math.floor(k / 26), g2 = k - 26 * w; return w < 1 ? 0 : g2 < 3 ? n * easeOut(g2 / 3) : n * (1 - smooth((g2 - 3) / 10)); };
      const chuckle = (k: number, P2 = 8) => 0.6 * Math.sin((2 * Math.PI * k) / P2); // r4: slow + small (refs hold +-3 px)
      if (f >= HOLD) { // held in: the head sinks into the shoulders, chin down, fist to the mouth; still (no tremble)
        const k = f - HOLD, u = smooth(k / 5);
        ho.expr = "holdin"; ho.headUp = -0.06 * u; ho.pitch = 0.4 * u; ho.tilt = 0; ho.headTilt = 0;
        ho.arms = { l: BELLY!.l, r: blend(REST_R, { e: [0.34, 0.1], h: [0.12, 0.42], hold: "fist", front: true }, ease(k / 5)) };
      }
      if (f >= MT_LAUGH) {
        const k = f - MT_LAUGH, pop = backOut(k / 3, 1.0), roll = easeOut(k / 7), w = Math.floor(k / 26), tgt = (n: number) => (n % 2 ? 0.55 : 1);
        const side = w < 1 ? 1 : lerp(tgt(w - 1), tgt(w), smooth((k - 26 * w) / 8)); // each wave swings the roll, eased
        ho.expr = "laugh";
        ho.headUp = lerp(-0.06, 0.1, pop) + 0.012 * chuckle(k) + wave(k, 0.04);
        ho.pitch = lerp(0.4, -0.6, pop) - 0.08 * chuckle(k) - 3 * wave(k, 0.04);
        ho.headTilt = 13 * roll * side + 0.8 * chuckle(k + 1);
        ho.tilt = 5 * roll + 0.5 * chuckle(k + 2); // leans back, away from her
        ho.arms = { l: BELLY!.l, r: blend({ e: [0.34, 0.1], h: [0.12, 0.42], hold: "point" }, POINT_R(0.9, -0.05), ease(k / 6)) };
        const m = laughMicro(k - 4, 1); ho.headUp += m.hu; ho.pitch += m.pt; ho.headTilt += m.hT; ho.tilt += m.tl;
        ho.arms = { l: bobArm(ho.arms!.l, m.hand), r: bobArm(ho.arms!.r, 0.6 * m.hand) };
        if (k >= 14) ho.tears = q((k / 14) % 1, 14);
        const hop = Math.floor(k / 9), hg = k - 9 * hop; // the hat leaves on the pop (04 f133) and hops 9 f each
        if (hop < 7) { const u = hg / 9, sd = hop % 2 ? -1 : 1, hh2 = hop === 0 ? 0.7 : 0.45; ho.hat = [0.05 * sd * u, -hh2 * 4 * u * (1 - u), sd * 22 * Math.sin(Math.PI * u)]; }
      }
      P(HERO, "hero", 1, MT_X, 0, z, ho, [0, 1]);
      // ---- friend ----
      const FS = STARTLE + 3, FH = HOLD + 3, FL = MT_LAUGH + 4; // she reacts 3-4 f after him (ref2: staggered 2-5 f)
      const fo: Opt = { expr: "smile", facing: f < 22 ? 0.15 : lerp(0.15, 0.6, smooth((f - 22) / 6)), look: f < 20 ? 0.3 : 1,
        swaps: [22 / FPS, at(1209) / FPS, FS / FPS, FH / FPS, FL / FPS] };
      if (f >= at(1147) && f < FS) fo.listen = SP;
      if (f >= at(1209) && f < FS) { // the punch: a bigger dip with the blink, an amused smile
        fo.expr = "smile_closed"; const k2 = f - at(1209); if (k2 < 8) { fo.headUp = -0.05 * Math.sin((Math.PI * k2) / 8); fo.pitch = 0.9 * Math.sin((Math.PI * k2) / 8); }
      }
      if (f >= FS) { const tk = take(f - FS); fo.expr = "shock"; fo.facing = lerp(0.6, 0.85, smooth((f - FS) / 3)); fo.headUp = 0.06 * (tk - (f - FS >= 3 ? 1 : 0)); fo.pitch = -0.5 * Math.min(1, tk);
        fo.arms = { l: { e: [-0.3, 0.2], h: [-0.08, 0.32], hold: "open", front: true }, r: { e: [0.3, 0.2], h: [0.1, 0.34], hold: "open", front: true } }; }
      if (f >= FH) { // the emperor's scrunch (07 f178-181): eyes shut, lips pressed, the head RISES ~0.1 HH over 4 f and holds
        const k = f - FH, u = easeOut(k / 4);
        fo.expr = "holdin"; fo.headUp = 0.08 * u; fo.pitch = -0.2 * u; fo.tilt = 0; fo.headTilt = 0;
        fo.arms = { l: blend({ e: [-0.3, 0.2], h: [-0.08, 0.32], hold: "open", front: true }, { e: [-0.3, 0.2], h: [-0.06, 0.4], hold: "fist", front: true }, ease(k / 4)), r: BELLY!.r };
      }
      if (f >= FL) { // the grin pops, then the head throws to the side rolling ~18 deg over 7 f (ease-out), a hand to the belly, held
        const k = f - FL, roll = easeOut(k / 7);
        fo.expr = "laugh";
        fo.headUp = lerp(0.08, 0.05, roll) + 0.01 * chuckle(k, 9) + wave(k + 9, 0.035);
        fo.pitch = lerp(-0.2, -0.65, roll) - 0.07 * chuckle(k, 9) - 3 * wave(k + 9, 0.035);
        fo.headTilt = -18 * roll + 0.8 * chuckle(k + 1, 9); fo.tilt = -6 * roll + 0.5 * chuckle(k + 2, 9);
        fo.arms = { l: blend({ e: [-0.3, 0.2], h: [-0.06, 0.4], hold: "fist", front: true }, BELLY!.l!, ease(k / 6)), r: BELLY!.r };
        const m = laughMicro(k - 6, 2); fo.headUp += m.hu; fo.pitch += m.pt; fo.headTilt += m.hT; fo.tilt += m.tl;
        fo.arms = { l: bobArm(fo.arms!.l, m.hand), r: bobArm(fo.arms!.r, m.hand) };
        if (k >= 13) fo.tears = q(((k + 5) / 14) % 1, 14); // 07: tears 13 f after the grin
      }
      if (f >= MT_SIT) {
        // the collapse (ref 04 f642-650): one fold, hips fall with an ease-in over 9 f, the knees bend out, the feet slide;
        // the head lags 2 f on the drop and settles with one small dip on the landing (smooth, no cusps)
        const k = f - MT_SIT, sk = clamp01(k / 9);
        fo.mode = "sit"; fo.seat = lerp(1.4, 0.6, sk ** 2); fo.splay = 0.35 * sk + 0.65 * smooth((k - 8) / 5); fo.arms = BELLY;
        fo.headUp = 0.05 + 0.04 * clamp01((k - 0) / 2) * (1 - clamp01((k - 2) / 7)) - (k >= 9 && k < 17 ? 0.05 * Math.sin((Math.PI * (k - 9)) / 8) : 0) + 0.01 * chuckle(k, 9);
        fo.headTilt = lerp(-18, -10, smooth((k - 8) / 10)) + 0.8 * chuckle(k + 1, 9); fo.tilt = lerp(-6, 0, smooth(k / 10));
      }
      P(FRIEND, "friend", 3, MT_FRIEND[0], 0, MT_FRIEND[2], fo, [0, 1]);
      // ---- runner (as r1, further out) ----
      const rp = mtRunner(f), rg = f - MT_TRIP, HIT = MT_HIT - MT_TRIP;
      if (f < MT_TRIP) {
        P(RUN, "runner", 2, rp[0], 0, rp[2], { mode: "run", phase: phaseOf((MT_RV * f) / FPS, "run", 0.6), stride: 0.6, expr: "smile", swaps: [] }, MT_RDIR);
      } else {
        const tipK = clamp01(rg / HIT) ** 2, th = -(Math.PI / 2) * 0.96 * tipK;
        const sl = rg <= HIT ? 0 : 0.35 * easeOut((rg - HIT) / 6);
        const x = rp[0] + MT_RDIR[0] * sl, zz = rp[2] + MT_RDIR[1] * sl;
        P(RUN, "runner", 2, x, 0, zz, { mode: "stand", expr: rg < HIT + 3 ? "shock" : "dazed", swaps: [MT_TRIP / FPS, (MT_HIT + 3) / FPS], arms: HANDS_UP,
          roll: th, lift: 0.26 * Math.abs(Math.sin(th)), hat: null, noBlob: tipK > 0.3 }, MT_RDIR);
        if (tipK > 0.3) for (const t2 of [0.25, 0.55, 0.85]) blob(out, x + rx * 1.9 * t2 * Math.sin(-th), 0, zz + rz * 1.9 * t2 * Math.sin(-th), 0.9);
        for (let k = 0; k < 3; k++) puff(out, x + rx * (0.5 + 0.55 * k), 0, zz + rz * (0.5 + 0.55 * k) + 0.1, (rg - HIT - k) / 14, 0.8);
        const top = 1.95, hx = rp[0] + rx * 1.15 * smooth(rg / 26), hz = rp[2] + rz * 1.15 * smooth(rg / 26);
        const hy = rg < 5 ? top + 0.35 * easeOut(rg / 5) : lerp(top + 0.35, 0.16, smooth((rg - 5) / 22));
        const spin = (-450 / 27) * Math.min(rg, 27); // lands at -450 deg: resting on its side
        out.fx.push({ key: `hatAlone|shako`, cw: 256, ch: 256, draw: (p) => hatAlone(p, RUN, seedOf(2)), x: hx, y: hy, z: hz, w: 0.648, h: 0.648, rot: q((spin * Math.PI) / 180, 30) });
      }
      break;
    }

    case 501: {
      // ==== LOOK TEST r7 (2026-11-05): the same pair in five places / lights / angles (story.ts LT, shots 41-45) ====
      // he says something with an offer gesture (swap hidden in a blink), she listens and nods; both crack up at ~f50.
      // Shot 43 (night): he strolls up the street past her, side-on to the lens, and stops beside her.
      const sid = s.id, L5 = LT[sid], k = f - ltStart(sid), HERO = townsfolk(0), FRIEND = townsfolk(2);
      const REST_L: ArmPose = { e: [-0.32, 0.46], h: [-0.36, 0.92] }, OFFER: ArmPose = { e: [-0.42, 0.3], h: [-0.8, 0.12], hold: "palm" };
      const mixA = (A: ArmPose, B: ArmPose, u: number): ArmPose => ({ ...(u < 0.5 ? A : B), e: [lerp(A.e[0], B.e[0], u), lerp(A.e[1], B.e[1], u)], h: [lerp(A.h[0], B.h[0], u), lerp(A.h[1], B.h[1], u)] });
      const LAUGH = s.id === 43 ? 99 : 50, walkEnd = 52; // night: he walks up and starts talking (no laugh)
      // round 8 (user: "the body / head movements have not been seen"): he SAYS a line (ref 04 / 13 talking heads: visemes,
      // line-start dip, chin-up rise, accent pops) - "hey, you shoot first." (voice 1146-1178) from k 8 (k 54 at night)
      const T0 = ltStart(sid) + (sid === 43 ? 54 : 8), SPL: [number, number, number] = [1146, 1178, 1146 - T0];
      // which screen side she is on (+1 = right of him): facings, looks and the offering hand follow it
      const sR = Math.sign((L5.friend[0] - L5.hero[0]) * cam.right.x + (L5.friend[2] - L5.hero[2]) * cam.right.z) || 1;
      const OFF2: ArmPose = sR < 0 ? OFFER : { ...OFFER, e: [0.42, 0.3], h: [0.8, 0.12] }, REST2: ArmPose = sR < 0 ? REST_L : { e: [0.32, 0.46], h: [0.36, 0.92] };
      const walking = sid === 43 && k < walkEnd, hz = sid === 43 ? Math.min(ltWalkZ(f), L5.hero[2] + (1.4 * walkEnd) / FPS) : L5.hero[2];
      const ho: Opt = walking ? { mode: "stroll", phase: phaseOf((1.4 * k) / FPS, "stroll", 0.9), stride: 0.9, expr: "smile" }
        : { mode: "stand", expr: "smug", facing: 0.5 * sR, look: sR, swaps: [8 / FPS, 26 / FPS, LAUGH / FPS], speech: f >= T0 && f < T0 + 34 ? SPL : undefined };
      if (!walking) {
        if (k >= 26) ho.expr = "grin";
        const A = mixA(REST2, OFF2, backOut((k - 10) / 6, 1.1) * (1 - smooth((k - LAUGH + 4) / 6)));
        ho.arms = sR < 0 ? { l: A } : { r: A };
        ho.tilt = 2.5 * sR * smooth((k - 10) / 10);
      }
      if (k >= LAUGH && !walking) {
        const g = k - LAUGH, pop = backOut(g / 3, 1.0);
        ho.expr = "laugh"; ho.headUp = lerp(0, 0.08, pop); ho.pitch = -0.5 * pop; ho.headTilt = -12 * sR * easeOut(g / 7); ho.tilt = -4 * sR * easeOut(g / 7);
        const m = laughMicro(g - 3, 1); ho.headUp += m.hu; ho.pitch += m.pt; ho.headTilt += m.hT; ho.tilt += m.tl;
        ho.arms = { l: bobArm(mixA(REST_L, BELLY!.l!, smooth(g / 5)), m.hand), r: bobArm(mixA({ e: [0.32, 0.46], h: [0.36, 0.92] }, BELLY!.r!, smooth(g / 5)), m.hand) }; // hands reach the belly in 5 f (no 1 f snap)
        // 04 f133-149: the hat leaves on the pop (one big hop, ~0.5 HH, 9 f) and then lifts on every ha
        const u = g / 9; ho.hat = g < 9 ? [0.04 * sR * u, -0.5 * 4 * u * (1 - u), -18 * sR * Math.sin(Math.PI * u)] : [0, -0.05 * m.hat, 4 * sR * m.hat];
      }
      P(HERO, "hero", 1, L5.hero[0], 0, hz, ho, walking ? [0, 1] : L5.dir);
      const fo: Opt = { expr: "smile", facing: -0.5 * sR, look: -sR, swaps: [12 / FPS, 34 / FPS, (LAUGH + 3) / FPS] };
      if (f >= T0 && f < T0 + 40) fo.listen = SPL;
      if (k >= 12 && k < 34 && !fo.listen) { const n = k - 12; fo.headUp = -0.03 * Math.sin((Math.PI * Math.min(n, 8)) / 8); fo.pitch = 0.5 * Math.sin((Math.PI * Math.min(n, 8)) / 8); } // a nod
      if (k >= 34) fo.expr = "smile_closed";
      if (k >= LAUGH + 3) { const g = k - LAUGH - 3; fo.expr = "laugh"; fo.headUp = 0.06 * easeOut(g / 4); fo.pitch = -0.55 * easeOut(g / 7); fo.headTilt = 16 * sR * easeOut(g / 7); fo.tilt = 5 * sR * easeOut(g / 7);
        const m = laughMicro(g - 3, 2); fo.headUp += m.hu; fo.pitch += m.pt; fo.headTilt += m.hT; fo.tilt += m.tl;
        fo.arms = { l: bobArm(mixA(REST_L, BELLY!.l!, smooth(g / 5)), m.hand), r: bobArm(mixA({ e: [0.32, 0.46], h: [0.36, 0.92] }, BELLY!.r!, smooth(g / 5)), m.hand) };
        fo.hat = [0, -0.04 * m.hat, -3 * sR * m.hat]; }
      P(FRIEND, "friend", 3, L5.friend[0], 0, L5.friend[2], fo, L5.dir);
      break;
    }
    case 502: {
      // ==== r12 ORBIT TURN (ref 13 hook f56-94): he stands, hands on the hips, smug, while the lens swings round him; no
      // forced facing, so the face, hair crescent, torso details and hat turn with the lens every frame ====
      const L6 = LT[46], k = f - ltStart(46);
      P(townsfolk(0), "hero", 1, L6.hero[0], 0, L6.hero[2], { mode: "stand", expr: k < 40 ? "smug" : "smile", swaps: [40 / FPS] }, L6.dir);
      break;
    }
    case 503: { // r12c benchmark: he stands facing +z (hands on the hips) while the lens circles, cranes and dips round him
      const k = f - bmStart(47);
      P(townsfolk(0), "hero", 1, BM_HERO[0], 0, BM_HERO[2], { mode: "stand", expr: k < 90 ? "smug" : "smile", swaps: [90 / FPS] }, [0, 1]);
      break;
    }
    case 504: { // r12c benchmark: he strolls past the cart while the lens circles him
      const k = f - bmStart(48), w = bmWalk(f);
      P(townsfolk(0), "hero", 1, w[0], 0, w[2], { mode: "stroll", phase: phaseOf((1.4 * k) / FPS, "stroll", 0.9), stride: 0.9, expr: "smile" }, BM_DIR);
      break;
    }
  } };
  for (const b of BEATS[id](f)) beat(b);
  // brazier flames near the lens (fire flickers on ones: 6 drawings)
  for (const [x, y, z] of BRAZIERS) if (cam.pos.distanceTo(tmp.set(x, y, z)) < 40) {
    const k = (Math.floor(f / 2) + Math.round(x * 3)) % 6;
    out.fx.push({ key: `flame${k}`, cw: 256, ch: 320, draw: (p) => flameDraw(p, k), x, y: y + 0.35, z, w: 0.75, h: 0.95 });
    const fl = 1 + 0.07 * Math.sin(f * 1.9 + x * 3.1); // r15: the glow breathes with the flame
    out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.45, z, w: 2.8 * fl, h: 2.8 * fl, soft: true });
    out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.03, z, w: 3.6 * fl, h: 3.6 * fl, flat: true, soft: true });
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
