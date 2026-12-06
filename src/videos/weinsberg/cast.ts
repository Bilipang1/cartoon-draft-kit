// Weinsberg cast (copied from the Cat Army r15 engine; staging at the end). Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  CONRAD, FREDERICK, guard, townsman, wife, sackGround, cradle, SackKind, INK,
  Pen, armRig, fxCloud, bodyFront, bodySide, fxBurst, fxPuff, fxShadow, fxContact, fxBow, fxStars, catArt, chariotArt, persian, archer, spearman, villager, PHARAOH, KING, PRIEST,
  Outfit, Expr, FrontOpts, SideOpts, ArmPose, CatOpts, CYCLE_M,
} from "./toon";
import {
  FPS, SHOTS, V3, smooth, clamp01, lerp, easeOut, camAt, shotOf, HALL, FLOOR_C, FLOOR_H, KING_DAIS, GRIND, pathX, GUARD_YOU, GUARD_2,
  KING_GATE, SACK_T, PAIR, gY, vAt, VDIR, CROWD, sharpAt, HERO, LINE, lineZ, lineX, WG, WY, WIG, BLOCK, STOP, UNTIE, GO_ON, SMACK,
  wigPos, WIG_VEER, WIG_DROP, WIG_ROUND, WIG_SEAT, SIT, guardTree, G_E, G_X1, G_HIDE, POKES, POKE, POP, HUH, SEAT, kingNightZ, NIGHT_X, HUSB,
  GROUP_C, GROUP_GUARDS, bladeAt, BLADE_D, RANKS, YOU_STOP, KING_T, GUARD2_ROAD, SNEAK, sneakM, nwPos, outZ, OUT_N,
} from "./story";
import { fxArrowUp, fxLaugh, fxMotion, fxQuestion, fxSurprise, fxAngry, fxBubble, fxNoArrow, fxNumber, fxPaw, fxRays, fxStandard, fxBasketDropped, fxBasket } from "./marks";
import { sayAt, visemeAt, lineWords } from "./mouthData";
import { BRAZIERS, LANTERNS, CANDLES, GLINTS, FIRES } from "./castle";
import { LIGHTS, LightName } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import type { SackPlace } from "./sack3d";
import type { SwordPlace } from "./props3d";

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
/** design units of margin left AND right of the 600-wide drawing (v4, user: "the swords are cut off ... the husband in
 *  the end"): swords, spears held across and husbands cradled sideways reach past the 600 canvas */
export const HSIDE = 260;
const BODY = (() => { const g = new THREE.PlaneGeometry((600 + 2 * HSIDE) * SU, (1000 + HEADROOM) * SU); g.translate(0, (975 - (1000 - HEADROOM) / 2) * SU, 0); return g; })();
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
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; add: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    // r8 (user: "the flares are an overlay"): light (fire halos, pools, motes, sparks) ADDS to what is behind it instead
    // of laying a tinted see-through disc over it
    this.add = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, color: new THREE.Color(0.85, 0.85, 0.85) });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean, add = false) { this.mesh.material = add ? this.add : soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.add.map = t; this.mesh.renderOrder = 0; }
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
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.26, 0.29, 0.56], golden: [0.27, 0.28, 0.52], night: [0.2, 0.2, 0.42], interior: [0.4, 0.32, 0.36] }; // audit 5: lighter, less saturated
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
export type Stage = { places: Place[]; fx: FxPlace[]; sacks?: SackPlace[]; swords?: SwordPlace[] };
type Opt = { face?: [number, number]; stride?: number; tap?: number; seat?: number; crouch?: number; capeSway?: number; expr?: Expr; arms?: FrontOpts["arms"]; mode?: FrontOpts["mode"]; phase?: number; tilt?: number; headTilt?: number; talk?: number; look?: number; side?: SideOpts; forceSide?: boolean; scale?: number; swaps?: number[]; noBlob?: boolean; facing?: number; stone?: boolean;
  /** motion test: accent head lift, hat off the head, arm follow-through, sit splay, card roll (falls) + lift off the floor */
  headUp?: number; hat?: FrontOpts["hat"]; armSwing?: number; splay?: number; roll?: number; lift?: number;
  /** r2 talking / listening to a voice line: [voice frame a, b, voice frame - picture frame] (mouthData visemeAt) */
  speech?: [number, number, number]; listen?: [number, number, number]; browUp?: number; tears?: number; pitch?: number;
  /** Weinsberg: a sack on the back, tied up with rope */
  sack?: FrontOpts["sack"]; rope?: boolean };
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
    ...(walking ? { yaw: near9 ? yawDeg : Math.round(yawDeg / 5) * 5, stride: op.stride } : {}), tap: op.tap, seat: op.seat, sack: op.sack, rope: op.rope };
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
/** r7 mote fields: (x, z, count) round the story places (gate, camp, the pair, the tree, the road, the ending) */
const MOTE_SPOTS: [number, number, number][] = [[0, 18, 40], [-8, 1, 40], [-2.6, 9, 34], [1.5, 48.5, 44], [2, 62, 30], [2, 76, 30], [0.8, 30, 34]];
/** a four-point twinkle (the night gold) */
const glintDraw = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.25, "rgba(255,220,120,0.5)"); gr.addColorStop(1, "rgba(255,200,80,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(64, 0); g.lineTo(72, 56); g.lineTo(128, 64); g.lineTo(72, 72); g.lineTo(64, 128); g.lineTo(56, 72); g.lineTo(0, 64); g.lineTo(56, 56); g.closePath(); g.fill();
};
const glowDraw = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,190,90,0.55)"); gr.addColorStop(0.4, "rgba(255,150,60,0.22)"); gr.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};


/** an unlit mark card (storyboard emphasis marks) */
const mark = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
const laughAt = (out: Stage, f: number, x: number, y: number, z: number, k = 0, s = 1) => {
  const j = ((f + k * 3) >> 2) % 2;
  mark(out, `laugh${j}`, 300, 300, (p) => fxLaugh(p, j), x, y, z, 0.62 * s, 0.62 * s);
};
const BELLY: FrontOpts["arms"] = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
const POINT_R = (dx = 0.85, dy = -0.1): ArmPose => ({ e: [0.45, 0.02], h: [dx, dy], hold: "point" });
const POINT_L = (dx = -0.85, dy = -0.1): ArmPose => ({ e: [-0.45, 0.02], h: [dx, dy], hold: "point" });
/** a far bird: two inked wing arcs (flap 0 up, 1 down) */
const birdDraw = (p: Pen, flap: number) => {
  const y = flap ? 40 : 28;
  p.stroke([[14, y - (flap ? 10 : -10)], [40, y - (flap ? 0 : 6)], [64, y + 4]], 6, INK);
  p.stroke([[64, y + 4], [88, y - (flap ? 0 : 6)], [114, y - (flap ? 10 : -10)]], 6, INK);
};
/** a cartoon flame with an ink rim, 6 flicker drawings */
const flameDraw = (p: Pen, k: number) => {
  const w = (i: number) => 18 * Math.sin(k * 1.3 + i * 2.1);
  p.poly([[40, 300], [30 + w(0), 190], [70, 210], [80 + w(1), 90], [120, 170], [130 + w(2), 20], [160, 150], [190 + w(3), 80], [200, 210], [226 + w(4), 180], [216, 300]], "#ff8a2a", 8);
  p.poly([[80, 300], [76 + w(1) * 0.5, 230], [110, 240], [128 + w(2) * 0.6, 140], [150, 230], [176 + w(3) * 0.5, 210], [180, 300]], "#ffd25a", 0);
};

/// ================= Weinsberg staging (plan v4 / r5: everyone on one continuous path, every line acted) =================
/** a free-drawn card (a wife cradling her husband) sized by distance like a body */
const card = (out: Stage, cam: CamInfo, key: string, x: number, y: number, z: number, draw: (p: Pen) => void, mirror = false, blobK = 1) => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.0, z)), [w, h, k] = tier(d);
  out.places.push({ key, x, y, z, mirror, size: [w, h, k], draw });
  if (blobK) blob(out, x, y, z, blobK);
};
void card; void cradle;
/** a 3D sack carried on a walker's back (sack3d.ts), placed from the lens wholly behind her card (or in front of it when
 *  the lens sees her back), on her right shoulder in screen space; open > 0 = a husband rides in it (J) */
const carrySack = (out: Stage, cam: CamInfo, x: number, y: number, z: number, dir: [number, number], kind: SackKind, w = 0, i = 0, open = 0, sideK = 1) => {
  const dl = Math.hypot(dir[0], dir[1]) || 1, fx = dir[0] / dl, fz = dir[1] / dl, long = kind === "long";
  const r: [number, number, number] = open ? [0.44, 0.52, 0.4] : long ? [0.27, 0.62, 0.27] : kind === "lumpy" ? [0.42, 0.5, 0.38] : [0.4, 0.48, 0.36];
  const ax0 = x - cam.pos.x, az0 = z - cam.pos.z, al = Math.hypot(ax0, az0) || 1, ax = ax0 / al, az = az0 / al;
  const rx = cam.right.x, rz = cam.right.z, rl = Math.hypot(rx, rz) || 1, sx = rx / rl, sz = rz / rl;
  // r7 (user: "the sacks are kind of teleporting in the gate scene"): as the lens comes round behind her the sack swings
  // round her side (behind -> beside -> in front of the card) over the turn instead of jumping across in one frame
  const kf = smooth((ax * fx + az * fz - 0.15) / 0.4), back = Math.cos(Math.PI * kf), swing = Math.sin(Math.PI * kf);
  const depth = Math.max(r[0], r[2]) * (long ? 1.0 : 1.05) + 0.12, side = (long ? 0 : -0.16) * sideK, sw = swing * (depth + 0.1);
  const a = open ? 0.25 : long ? 0.85 : 0.45, b = open ? 0.97 : long ? 0.5 : 0.89;
  const S: SackPlace = { key: `c${i}`, kind, x: x + ax * depth * back + sx * (side * back + sw), y: y + (long ? 0.98 : 0.84), z: z + az * depth * back + sz * (side * back + sw),
    up: [sx * a * back + ax * 0.12 * back, b, sz * a * back + az * 0.12 * back], yaw: i * 1.3, r, w, open };
  out.sacks!.push(S);
  return S;
};
/** a 3D sack standing on the ground; open > 0 = cut open at that share of its height (someone inside) */
const groundSack = (out: Stage, x: number, y: number, z: number, kind: SackKind, r: [number, number, number], open = 0, w = 0, key = `g${x}`, up: [number, number, number] = [0, 1, 0]) =>
  out.sacks!.push({ key, kind, x, y, z, up, yaw: x * 2.1, r, open, w });
const SACK_ARMS: FrontOpts["arms"] = { l: { e: [-0.12, 0.42], h: [0.22, 0.06], hold: "fist", front: true }, r: { e: [0.46, 0.22], h: [0.34, -0.02], hold: "fist", front: true } };
const CLASP: FrontOpts["arms"] = { l: { e: [-0.32, 0.3], h: [-0.03, -0.02], hold: "fist", front: true }, r: { e: [0.32, 0.3], h: [0.03, -0.02], hold: "fist", front: true } };
const CROSSED: FrontOpts["arms"] = { l: { e: [-0.32, 0.42], h: [0.18, 0.52], hold: "fist", front: true }, r: { e: [0.32, 0.42], h: [-0.18, 0.46], hold: "fist", front: true } };
const PINNED: FrontOpts["arms"] = { l: { e: [-0.12, 0.35], h: [-0.2, 0.75], hold: "fist", front: true }, r: { e: [0.12, 0.35], h: [0.2, 0.75], hold: "fist", front: true } };
const ARMS_UP: FrontOpts["arms"] = { l: { e: [-0.4, -0.3], h: [-0.25, -0.8], hold: "open" }, r: { e: [0.4, -0.3], h: [0.25, -0.8], hold: "open" } };
const SPEAR_R: FrontOpts["arms"] = { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "spear" } };
const SPEAR_L: FrontOpts["arms"] = { l: { e: [-0.32, 0.3], h: [-0.42, 0.5], hold: "spear" } };
const REST_L: ArmPose = { e: [-0.32, 0.46], h: [-0.36, 0.92] }, REST_R: ArmPose = { e: [0.32, 0.46], h: [0.36, 0.92] };
const mixA = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({ ...(k < 0.5 ? a : b), e: [lerp(a.e[0], b.e[0], k), lerp(a.e[1], b.e[1], k)], h: [lerp(a.h[0], b.h[0], k), lerp(a.h[1], b.h[1], k)] });
const mirA = (a: ArmPose): ArmPose => ({ ...a, e: [-a.e[0], a.e[1]], h: [-a.h[0], a.h[1]] });
const L3v = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** a pike held across toward screen side sR (+1 right, -1 left) with the hand on that side; k 0 rest .. 1 levelled */
/** r7 (user: "the spear becomes too long ... cutting off at the edges"): the pike length (drawHold size) that puts its
 *  blade point on the world point T seen from the lens (+extra metres past it), for a hand h0 head heights out from the
 *  card centre; capped so the blade stays inside the card (HSIDE margin) */
const HH_C = 225, pikeSz = (cam: CamInfo, P: V3, T: V3, sR: number, h0: number, extra = 0, ux = 0.95) => {
  const need = (toCard(cam, P, T)[0] - 300) * sR + extra / SU - h0 * HH_C, hi = (300 + HSIDE - 30 - h0 * HH_C) / (1.8 * HH_C * ux);
  return Math.max(0.25, Math.min(hi, need / (1.8 * HH_C * ux)));
};
const pikeArm = (sR: number, k: number, up = -0.05, size = 1): FrontOpts["arms"] => {
  const a: ArmPose = { e: [0.34, 0.16], h: [lerp(0.5, 0.86, k), lerp(0.36, up, k)], hold: "pike", size };
  return sR > 0 ? { r: a, l: { e: [0.05, 0.36], h: [0.3, 0.42], hold: "fist", front: true } } : { l: mirA(a), r: { e: [-0.05, 0.36], h: [-0.3, 0.42], hold: "fist", front: true } };
};
/** r5 a POKE (user on r4: "the poking looks like hitting"): the spear keeps one angle and slides along its own shaft,
 *  both hands on it; k 0 drawn back .. 1 thrust home */
const JAB_U: [number, number] = (() => { const x = 0.93, y = 0.22, l = Math.hypot(x, y); return [x / l, y / l]; })();
const jabArm = (sR: number, k: number, size = 1): FrontOpts["arms"] => {
  const h: [number, number] = [0.42 + JAB_U[0] * 0.34 * k, 0.3 + JAB_U[1] * 0.34 * k];
  const a: ArmPose = { e: [h[0] - JAB_U[0] * 0.36, h[1] - JAB_U[1] * 0.36 + 0.04], h, hold: "pike", size };
  const b: ArmPose = { e: [h[0] - JAB_U[0] * 0.62, h[1] + 0.12], h: [h[0] - JAB_U[0] * 0.46, h[1] - JAB_U[1] * 0.46], hold: "fist", front: true };
  return sR > 0 ? { r: a, l: b } : { l: mirA(a), r: mirA(b) };
};
/** OUR approved laugh (motion study r4 / r9, src/videos/motion: ref 04 laugher + 07 emperor): the pop (backOut 3 f), the
 *  head tips back and tilts, then laughMicro "ha"s every 5-6 f, hands to the belly in 5 f; g = frames since the pop */
const ourLaugh = (g: number, i: number, sR: number): Opt => {
  const pop = backOut(g / 3, 1.0), m = laughMicro(g - 3, i);
  return { expr: "laugh", headUp: lerp(0, 0.08, pop) + m.hu, pitch: -0.5 * pop + m.pt, headTilt: -12 * sR * easeOut(g / 7) + m.hT, tilt: -4 * sR * easeOut(g / 7) + m.tl,
    arms: { l: bobArm(mixA(REST_L, BELLY!.l!, smooth(g / 5)), m.hand), r: bobArm(mixA(REST_R, BELLY!.r!, smooth(g / 5)), m.hand) } };
};
/** a held-in snicker (motion study hold-in: lips pressed, a 1-frame tremble) */
const snicker = (f: number): Opt => ({ expr: "holdin", tilt: f % 2 ? 1.2 : -1.2, crouch: 0.05 });
/** the screen side (+1 right / -1 left) of world point b seen from a */
const sideOf = (cam: CamInfo, a: V3, b: V3) => Math.sign((b[0] - a[0]) * cam.right.x + (b[2] - a[2]) * cam.right.z) || 1;
/** a facing direction toward `to`, cheated toward the lens (cartoon staging: 3/4 to each other AND to us) */
const cheat = (cam: CamInfo, at: V3, to: V3, k = 1.0): [number, number] => {
  const ax = to[0] - at[0], az = to[2] - at[2], al = Math.hypot(ax, az) || 1, lx = cam.pos.x - at[0], lz = cam.pos.z - at[2], ll = Math.hypot(lx, lz) || 1;
  return [ax / al + (k * lx) / ll, az / al + (k * lz) / ll];
};
const strollPhase = (m: number) => phaseOf(m, "stroll");
/** metres walked by line wife k at frame f (r5: the wiggle-sack woman slid sideways when she left the road, r4 f590+) */
const walkedM = (k: number, f: number) => {
  if (k !== WIG || f < WIG_VEER) return lineZ(k, f) - LINE[k].z0;
  const v = wigPos(WIG_VEER), p = wigPos(Math.min(f, 651));
  return lineZ(k, WIG_VEER) - LINE[k].z0 + Math.hypot(p[0] - v[0], p[2] - v[2]);
};
/** the wives walking out with their sacks: everyone on her own lineZ path; `skip` = the ones a beat stages itself */
const sackLine = (out: Stage, cam: CamInfo, f: number, P: PFn, zMin: number, zMax: number, skip: number[] = []) => {
  LINE.forEach((L, k) => {
    if (skip.includes(k)) return;
    const z = lineZ(k, f);
    if (z < zMin || z > zMax || z < -18.6) return;
    const x = lineX(k, f), y = z < 27 ? FLOOR_C : gY(x, z), moving = Math.abs(walkedM(k, f + 1) - walkedM(k, f)) > 1e-4;
    let w = (f / 9 + k * 0.37) % 1, op: Opt = { mode: moving ? "stroll" : "stand", phase: strollPhase(walkedM(k, f)), tilt: L.kind === "long" ? 10 : 7,
      expr: L.kind === "plain" ? (k % 2 ? "whistle" : "sly") : L.kind === "wiggle" ? "nervous" : "pained", arms: SACK_ARMS };
    if (k === WIG && f >= 596 && f < 640) { // r5 "one sack that keeps wiggling": it squirms hard, she slaps it (@612) and whistles on
      const g = f - 596, slap = g >= 12 && g < 20 ? Math.sin((Math.PI * (g - 12)) / 8) : 0;
      w = (w + (g < 16 ? 0.12 * Math.sin(g * 1.6) : 0) + 1) % 1;
      op = { ...op, expr: g < 10 ? "nervous" : g < 26 ? "angry" : "whistle", swaps: [606 / FPS, 622 / FPS], tilt: 7 - 6 * slap,
        arms: { l: SACK_ARMS!.l, r: { e: [0.44, lerp(0.22, -0.2, smooth(g / 8))], h: [lerp(0.34, 0.66, smooth(g / 8)), lerp(-0.02, -0.25, smooth(g / 8)) + 0.12 * slap], hold: "palm" } } };
      if (g >= 26) op.arms = SACK_ARMS;
    }
    P(wife(k), `w${k}`, 400 + k, x, y, z, op, k === WIG && f >= WIG_VEER ? [wigPos(f + 1)[0] - x || 0.01, wigPos(f + 1)[2] - z || 1] : [0, 1]);
    carrySack(out, cam, x, y, z, [0, 1], L.kind, L.kind === "wiggle" ? q(w, 12) : 0, k);
  });
};
type PFn = (o: Outfit, key: string, i: number, x: number, y: number, z: number, op?: Opt, dir?: [number, number]) => void;
/** a world point on a card's design canvas, as an absolute hand target (ArmPose.abs) */
const absHand = (cam: CamInfo, P: V3, w: V3, hold: ArmPose["hold"] = "fist", len = 1.1): ArmPose => { const [cx, cy] = toCard(cam, P, w); return { e: [0, 0], h: [cx, cy], abs: true, len, hold, front: true }; };
/** r5 grindstone sparks: short glowing streaks thrown off the contact point along the rim's motion (away from the
 *  sharpener, -x), falling under gravity; ~9 alive per wheel, each lives 5-9 f (no star-burst flicker) */
const sparkDraw = (p: Pen) => { const g = p.g, gr = g.createLinearGradient(0, 8, 64, 8); gr.addColorStop(0, "rgba(255,150,40,0)"); gr.addColorStop(0.55, "rgba(255,196,80,0.9)"); gr.addColorStop(1, "rgba(255,250,220,1)"); g.fillStyle = gr; g.beginPath(); g.ellipse(32, 8, 31, 5, 0, 0, Math.PI * 2); g.fill(); };
const sparks = (out: Stage, cam: CamInfo, c: V3, f: number, seed: number, rate = 1) => {
  for (let a = 0; a < 12; a++) {
    const born = Math.floor(f) - a, id = born * 13 + seed, life = 5 + Math.floor(hh(id, 3) * 5);
    if (a >= life || hh(id, 9) > 0.85 * rate) continue;
    const sp = 1.6 + 2.2 * hh(id, 4), th = -0.5 + hh(id, 5) * 1.1, ph = (hh(id, 6) - 0.5) * 0.9, tt = (a + 0.5) / FPS;
    const v: V3 = [-Math.cos(th) * Math.cos(ph) * sp, Math.sin(th) * sp, Math.sin(ph) * sp];
    const p: V3 = [c[0] + v[0] * tt, c[1] + v[1] * tt - 4.9 * tt * tt, c[2] + v[2] * tt];
    const vy = v[1] - 9.8 * tt, vs = v[0] * cam.right.x + v[2] * cam.right.z;
    out.fx.push({ key: "spark", cw: 64, ch: 16, draw: sparkDraw, x: p[0], y: p[1], z: p[2], w: 0.13, h: 0.026, rot: Math.atan2(vy, vs), soft: true });
  }
};
/** the night husbands (H): 0 admires a goblet (a sack comes down over him), 1 grumbles (shoved into a sack, she bounces
 *  on it), 2 is in on it (hops into the sack himself) */
const WIFE_RUN = (j: number) => 1014 + j * 4, WIFE_ARRIVE = (j: number) => 1044 + j * 8;
const wifeSpot = (j: number): V3 => { const H = HUSB[j]; return j === 0 ? [H[0] - 0.8, FLOOR_C, H[2] - 0.1] : j === 1 ? [H[0] - 0.55, FLOOR_C, H[2] + 0.1] : [H[0] + 0.75, FLOOR_C, H[2] + 0.05]; };
const gags = (out: Stage, cam: CamInfo, f: number, P: PFn) => {
  // r5 (user on r4: "the stuffing is teleportation and kind of weird rotation"): every sack lies crumpled on the floor
  // from the first frame of the night; nothing appears, nothing spins, every move is one eased path
  HUSB.forEach((H, j) => {
    const n = f - WIFE_ARRIVE(j);
    if (j === 0) { // she picks the sack up, flips it open over her head (1044-1054), brings it down over him (1057-1064,
      // "stuffed" @1063): only his shuffling feet show under it
      const C0: V3 = [wifeSpot(0)[0] + 0.3, FLOOR_C, wifeSpot(0)[2] + 0.15], lift = smooth(n / 10), down = smooth((n - 13) / 7), a = Math.PI * lift;
      const bx = lerp(C0[0], H[0] - 0.04, lift), bz = lerp(C0[2], H[2] - 0.02, lift), by = lerp(lerp(0.02, 2.85, lift), 1.76, down); // r6: the flip peaks just over his head (3.6 m filled the frame)
      groundSack(out, bx, by, bz, "plain", [0.48, lerp(0.2, 0.9, lift), 0.45], 0.55, 0, "gs0", [0.9 * Math.sin(a), Math.cos(a), 0]);
      const covered = n >= 20, lookUp = n >= 6 && n < 14;
      P(townsman(0), "nh0", 320, H[0], H[1], H[2], covered ? { expr: "shock", mode: "run", phase: (f / 8) % 1, arms: PINNED }
        : { expr: n < 6 ? "smile" : lookUp ? "nervous" : "shock", swaps: [(WIFE_ARRIVE(0) + 6) / FPS, (WIFE_ARRIVE(0) + 14) / FPS], headUp: lookUp ? 0.03 : 0,
          arms: { r: { e: [0.36, 0.0], h: [0.3, -0.42], hold: "fist" }, l: REST_L } }, cheat(cam, H, [0.45, 0, -9], 0.9));
      return;
    }
    const S: V3 = j === 1 ? [H[0], FLOOR_C, H[2]] : [H[0] + 0.62, FLOOR_C, H[2] + 0.12], C: V3 = j === 1 ? [H[0] - 0.45, FLOOR_C, H[2] + 0.2] : S;
    const rise = smooth(n / 6), shut = n >= (j === 1 ? 40 : 32), sp = L3v(C, S, rise);
    groundSack(out, sp[0], sp[1], sp[2], shut ? "wiggle" : "plain", shut ? [0.54, 0.56, 0.5] : [0.52, lerp(0.16, 0.85, rise), 0.48], shut ? 0 : 0.36, shut ? q((f / 7) % 1, 8) : 0, `gs${j}`);
    if (shut) return;
    if (j === 1) { // grumbling; she pulls the sack up round him (1052-1058) and shoves him down into it by the head; she
      // slaps his head back down each time it pops up (r6: no more standing on top of him), then yanks it shut (@1092)
      const shove = smooth((n - 6) / 6), pop = n >= 18 && n < 34 ? 0.16 * Math.max(0, Math.sin((Math.PI * (n - 18)) / 8)) : 0;
      P(townsman(1), "nh1", 321, S[0], S[1], S[2], n < 0 ? { expr: "annoyed", arms: CROSSED } : { expr: n < 6 ? "shock" : "yell", swaps: [WIFE_ARRIVE(1) / FPS], talk: n >= 8 ? ((f >> 2) % 2 ? 3 : 1) : undefined, arms: n < 6 ? CROSSED : PINNED, lift: -0.62 * shove + pop, noBlob: n >= 6 }, cheat(cam, S, [0.45, 0, -9], 1.0));
      return;
    }
    // 2: he is in on it: she stands the sack up beside him (1060-1066), he jumps in on one smooth arc (1066-1078) and grins
    // up out of it with a thumbs-up; she ties it shut (1092)
    const hop = smooth((n - 6) / 12), p = L3v(H, S, hop), arc = 0.75 * Math.sin(Math.PI * hop), sink = -0.62 + 0.04 * Math.sin((n - 18) / 3);
    P(townsman(2), "nh2", 322, p[0], FLOOR_C, p[2], n < 6 ? { expr: n < 0 ? "grin" : "laugh", crouch: n >= 2 ? 0.3 * smooth((n - 2) / 4) : 0, arms: n >= 0 ? ARMS_UP : undefined }
      : { expr: "grin", lift: hop < 1 ? arc - 0.62 * smooth((hop - 0.55) / 0.45) : sink, noBlob: hop > 0.05, crouch: hop < 1 ? 0.2 : 0, arms: hop < 1 ? ARMS_UP : { r: { e: [0.36, -0.2], h: [0.3, -0.62], hold: "fist" }, l: REST_L } }, cheat(cam, p, [0.45, 0, -9], 1.0));
  });
};

const BEATS: Record<number, (f: number) => number[]> = { 1: () => [1], 2: () => [2], 4: () => [4], 8: () => [8], 5: () => [5], 6: () => [6], 7: () => [7] };
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], sacks: [], swords: [] };
  const s = shotOf(id), t = f / FPS;
  LNAME = s.light; CUR_T = t; CUR_ID = id;
  findSun(cam, SUN);
  const P: PFn = (o, key, i, x, y, z, op = {}, dir = [0, -1]) => put(out, cam, t, o, key, i, x, y, z, op, dir);
  const beat = (b: number) => { switch (b) {
    case 1: { // ---- A the great hall: the king draws and points the blade at the group on "kill", holding the oath pose
      // and shouting through the line; 13 men kneel and beg in one block, four guards' swords on them ----
      const K = KING_DAIS, sw = backOut((f - 12) / 9, 1.2), shake = f >= 24 && f < 70 ? 0.025 * Math.sin(f * 1.9) : 0;
      const rest: ArmPose = { e: [-0.32, 0.38], h: [-0.38, 0.78], hold: "sword" }, aim: ArmPose = { e: [-0.44, 0.04], h: [-0.72, 0.16 + shake], hold: "sword" };
      P(CONRAD, "king", 1, K[0], K[1], K[2], { expr: f < 10 ? "stern" : "yell", swaps: [10 / FPS], arms: { l: f < 12 ? rest : mixA(rest, aim, sw), r: { e: [0.36, 0.3], h: [0.46, f >= 20 ? 0.12 + shake : 0.72], hold: "fist" } },
        crouch: f >= 5 && f < 13 ? 0.2 * Math.sin((Math.PI * (f - 5)) / 8) : 0, tilt: f >= 13 ? -6 * smooth((f - 13) / 6) + 1.5 * spring(f - 21, 10) : 0, headUp: accent(f, [21], 0.05) }, [0.35, 1]);
      CROWD.forEach((C, i) => {
        const ph = (f - (i % 5) * 3) / 6, react = f >= 22 + (i % 4) * 2;
        const ex: Expr = react ? (["beg", "nervous", "shock", "beg", "pained"] as Expr[])[i % 5] : "nervous", shk = 0.025 * Math.sin(f * 1.6 + i);
        const arms: FrontOpts["arms"] = i % 3 === 2 ? HANDS_UP : { l: { e: [-0.3, 0.25], h: [-0.04, -0.16 + shk], hold: "fist", front: true }, r: { e: [0.3, 0.25], h: [0.04, -0.16 + shk], hold: "fist", front: true } };
        P(townsman(i), `t${i}`, 100 + i, C[0], C[1], C[2], { expr: ex, swaps: [(22 + (i % 4) * 2) / FPS], lift: -0.4, crouch: 0.35, noBlob: true, arms, pitch: 0.12 + 0.12 * Math.sin(ph), headUp: -0.02 * Math.sin(ph), tilt: 2 * Math.sin(ph * 0.5 + i) }, [K[0] - C[0], K[2] - C[2]]);
      });
      GROUP_GUARDS.forEach((G, k) => { // swords levelled at the men, a small menacing jab now and then
        const sR = sideOf(cam, G, GROUP_C), jab = 0.04 * Math.max(0, Math.sin((f + k * 11) / 7)), a: ArmPose = { e: [0.42, 0.06], h: [0.7 + jab, 0.16 - 0.02 * k], hold: "sword" };
        P(guard(k + 1), `hg${k}`, 10 + k, G[0], G[1], G[2], { expr: k % 2 ? "angry" : "stern", tilt: 3 * sR, arms: sR > 0 ? { r: a, l: REST_L } : { l: mirA(a), r: REST_R } }, cheat(cam, G, GROUP_C, 0.5));
      });
      break;
    }
    case 2: { // ---- B the camp -> the women -> the gate -> C you + the king (one take) ----
      GRIND.forEach((G, k) => { // a seated soldier at every wheel, the 3D blade across its top, his hands on its grip and flat
        const S = sharpAt(k), d = cam.pos.distanceTo(tmp.set(S[0], 1, S[2]));
        if (d > 60) return;
        const B = bladeAt(k, f), glare = G[0] > -8 && f >= 168 + (k % 6) * 3 && f < 330;
        out.swords!.push({ x: B.grip[0], y: B.grip[1], z: B.grip[2], d: BLADE_D });
        const hA = absHand(cam, S, B.grip), hB = absHand(cam, S, B.flat, "palm"), [l, r] = hA.h[0] < hB.h[0] ? [hA, hB] : [hB, hA];
        P(guard(k + 1), `sharp${k}`, 20 + k, S[0], FLOOR_C, S[2], { expr: glare ? "annoyed" : "stern", swaps: [(168 + (k % 6) * 3) / FPS], mode: "sit", seat: 0.88, tilt: 6 + 1.5 * B.up, look: glare ? 1 : -0.6, arms: { l, r } }, cheat(cam, S, [G[0], 0, G[2]], 0.6));
        if (d < 22) sparks(out, cam, B.c, f, k * 7, d < 9 ? 1 : 0.6);
      });
      for (let k = 0; k < 15; k++) { // soldiers between the wheel rows: whetting blades on stones, leaning on spears, talking
        const x = [-8.05, -11.05, -14.0][k % 3] + (hh(k, 2) - 0.5) * 0.3, z = -7 + Math.floor(k / 3) * 4.0 + (hh(k, 5) - 0.5) * 0.6;
        if (onLens(x, FLOOR_C, z, 2.4)) continue; // r5: decided once per shot from its whole lens path
        const glare = x > -9 && f >= 170 + k && f < 330, st = Math.sin((f + k * 9) / 5);
        P(guard(k + 3), `camp${k}`, 60 + k, x, FLOOR_C, z, k % 3 === 1 ? { expr: "smile_closed", talk: (f >> 3) % 2 ? 2 : 0, arms: SPEAR_R }
          : { expr: glare ? "annoyed" : "stern", swaps: [(170 + k) / FPS], look: glare ? 1 : 0, arms: { l: { e: [-0.2, 0.55], h: [-0.14, 0.24], hold: "sword" }, r: { e: [0.3, 0.3], h: [-0.08 + 0.05 * st, 0.1 - 0.12 * st], hold: "fist", front: true } } }, glare ? [1, 0.2] : [hh(k, 7) - 0.5, -1]);
      }
      RANKS.forEach((R, k) => { // "thousands of soldiers": the ranks round the camp, every man whetting his blade (far ones frozen)
        if (onLens(R[0], R[1], R[2], 2.4)) return;
        const st = Math.sin((f + k * 7) / 5);
        P(guard(k), `rank${k}`, 200 + k, R[0], R[1], R[2], { expr: k % 5 ? "stern" : "smile_closed", arms: k % 4 === 3 ? SPEAR_R : { l: { e: [-0.2, 0.55], h: [-0.14, 0.24], hold: "sword" }, r: { e: [0.3, 0.3], h: [-0.08 + 0.05 * st, 0.1 - 0.12 * st], hold: "fist", front: true } } }, [hh(k, 3) - 0.5 + (R[0] > 0 ? -1 : 1), hh(k, 4) - 0.5]);
      });
      for (let k = 0; k < 9; k++) P(guard(k), `wall${k}`, 40 + k, -18 + k * 4.4, 9.0, -23.6, { expr: "stern", arms: SPEAR_R }, [0, 1]); // the north wall-walk
      sackLine(out, cam, f, P, -20, 30, [WG, WY]);
      // B3 the block: both guards step in and cross their pikes in front of WG (@262), lean in and sniff at her sack, she
      // smiles sweetly; they lift the pikes (@298) and she walks on. C: you walk to the path and stop WY (@340)
      const blockIn = smooth((f - 248) / 14), cross = backOut((f - BLOCK[0] + 6) / 6, 1.1) * (1 - smooth((f - BLOCK[1]) / 6)), sniff = smooth((f - 268) / 6) * (1 - smooth((f - 292) / 6));
      const g2back = smooth((f - 304) / 24), g2x = lerp(lerp(GUARD_2[0], 1.3, blockIn), GUARD_2[0], g2back), G2p: V3 = [g2x, FLOOR_C, GUARD_2[2]];
      const wgz = lineZ(WG, f), wgx = lineX(WG, f), WGp: V3 = [wgx, FLOOR_C, wgz];
      const g2s = sideOf(cam, G2p, WGp), g2m = blockIn > 0.01 && blockIn < 0.99 || g2back > 0.01 && g2back < 0.99;
      P(guard(1), "g2", 31, g2x, FLOOR_C, GUARD_2[2], f >= SMACK + 4 && f < 470 ? { ...snicker(f), arms: SPEAR_R }
        : { expr: sniff > 0.3 ? "annoyed" : "stern", swaps: [268 / FPS, 294 / FPS], mode: g2m ? "stroll" : "stand", phase: strollPhase(Math.abs(g2x - GUARD_2[0])), crouch: 0.14 * sniff, tilt: 9 * g2s * sniff, headUp: -0.03 * sniff,
          arms: cross > 0.02 ? pikeArm(g2s, cross, 0.12, pikeSz(cam, G2p, WGp, g2s, 0.86, 0.15)) : SPEAR_R }, f < 320 ? cheat(cam, G2p, WGp, 0.8) : [0, -1]);
      // you: the block (248-302) at x -0.55, then to YOU_STOP (318-342), stop WY, untie, the smack
      const BLK: V3 = [-0.55, FLOOR_C, GUARD_YOU[2]], toStop = smooth((f - 318) / 24);
      const you: V3 = L3v(L3v(GUARD_YOU, BLK, blockIn), YOU_STOP, toStop), yMove = (blockIn > 0.01 && blockIn < 0.99) || (toStop > 0.01 && toStop < 0.99);
      const yWalk = Math.hypot(BLK[0] - GUARD_YOU[0], 0) * blockIn + Math.hypot(YOU_STOP[0] - BLK[0], YOU_STOP[2] - BLK[2]) * toStop;
      const wyz = lineZ(WY, f), wyx = lineX(WY, f), WYp: V3 = [wyx, FLOOR_C, wyz];
      const sR = sideOf(cam, you, f < 318 ? WGp : WYp), hit = f - SMACK;
      let yop: Opt;
      if (f < 318) yop = { expr: sniff > 0.3 ? "annoyed" : "stern", swaps: [268 / FPS, 294 / FPS], mode: yMove ? "stroll" : "stand", phase: strollPhase(yWalk), crouch: 0.14 * sniff, tilt: 9 * sR * sniff, headUp: -0.03 * sniff, arms: cross > 0.02 ? pikeArm(sR, cross, 0.12, pikeSz(cam, you, WGp, sR, 0.86, 0.15)) : SPEAR_L };
      else if (f < 362) yop = { expr: "stern", swaps: [STOP / FPS], mode: yMove ? "stroll" : "stand", phase: strollPhase(yWalk), arms: f < 334 ? SPEAR_L : pikeArm(sR, backOut((f - 334) / 6, 1.1), 0.1, pikeSz(cam, you, WYp, sR, 0.86, -0.25)), look: sR };
      else if (hit < 0) { const tug = f >= UNTIE ? 0.03 * Math.sin((f - UNTIE) / 2.2) : 0, rk = backOut((f - 364) / 8, 1.1), rch: ArmPose = { e: [0.42, 0.06], h: [lerp(0.36, 0.95, rk), lerp(0.7, 0.08, rk) + tug], hold: "grab" };
        yop = { expr: f < UNTIE ? "sly" : "smug", swaps: [UNTIE / FPS], crouch: 0.15 * rk, tilt: 7 * sR * rk, look: sR, arms: sR > 0 ? { r: rch, ...SPEAR_L } : { l: mirA(rch), ...SPEAR_R } }; }
      else { const rec: ArmPose = { e: [0.4, -0.2], h: [0.3 + 0.08 * spring(hit, 8), -0.55], hold: "palm" };
        yop = { expr: hit < 22 ? "pained" : "dazed", swaps: [SMACK / FPS, (SMACK + 22) / FPS], tilt: -6 * sR * spring(hit, 12), look: -sR, arms: sR > 0 ? { r: rec, ...SPEAR_L } : { l: mirA(rec), ...SPEAR_R }, headUp: -0.04 * take(hit) + 0.04 }; }
      P(guard(0), "you", 30, you[0], you[1], you[2], yop, f < 318 ? cheat(cam, you, WGp, 0.8) : toStop < 0.99 ? [YOU_STOP[0] - BLK[0], YOU_STOP[2] - BLK[2]] : cheat(cam, you, WYp, 1.2));
      // WG: walks up, stopped by the pikes (262), smiles sweetly while they sniff, walks on (302)
      { const mv = Math.abs(lineZ(WG, f + 1) - wgz) > 1e-4;
        P(wife(WG), `w${WG}`, 400 + WG, wgx, FLOOR_C, wgz, { mode: mv ? "stroll" : "stand", phase: strollPhase(wgz - LINE[WG].z0), tilt: mv ? 7 : 3, expr: f < 262 ? "sly" : f < 298 ? "smile_closed" : "whistle", swaps: [262 / FPS, 298 / FPS], headTilt: f >= 266 && f < 298 ? 6 * Math.sin((f - 266) / 9) : 0, arms: SACK_ARMS }, [0, 1]);
        carrySack(out, cam, wgx, FLOOR_C, wgz, [0, 1], LINE[WG].kind, 0, WG); }
      // WY: walks up, is stopped (@340), turns to him, backs away slowly while he unties (373-419), walks on (@432)
      const wyMoving = Math.abs(lineZ(WY, f + 1) - wyz) > 1e-4, wyBack = f >= UNTIE && f < GO_ON, wyDir: [number, number] = (() => { const k = smooth((f - STOP) / 10) * (1 - smooth((f - GO_ON) / 10)); if (k <= 0) return [0, 1] as [number, number]; const c = cheat(cam, WYp, you, 1.2), l = Math.hypot(c[0], c[1]) || 1; return [lerp(0, c[0] / l, k), lerp(1, c[1] / l, k)] as [number, number]; })(); // r8b: she turns to you over 10 f (the sack swung across in 1 frame)
      P(wife(WY), `w${WY}`, 400 + WY, wyx, FLOOR_C, wyz, { mode: wyMoving ? "stroll" : "stand", phase: strollPhase(wyz - LINE[WY].z0), tilt: f >= STOP && f < GO_ON ? -3 : 7,
        expr: f < STOP ? "whistle" : f < GO_ON ? (wyBack ? "nervous" : "shock") : "sly", swaps: [STOP / FPS, (STOP + 12) / FPS, GO_ON / FPS], arms: SACK_ARMS }, wyDir);
      carrySack(out, cam, wyx, FLOOR_C, wyz, wyDir, LINE[WY].kind, f >= UNTIE && f < SMACK ? q(0.15 * Math.sin(f / 2.2), 12) : 0, WY);
      // the king: waits in the arch, strides in (370-414), slaps your hand away on "touch" (@424), wags a finger
      const kw = smooth((f - 370) / 44), kp: V3 = L3v(KING_GATE, KING_T, kw);
      const kS = sideOf(cam, kp, you), wag = f >= SMACK + 6 ? 0.07 * Math.sin((f - SMACK - 6) / 2.2) : 0;
      const kArm: ArmPose = f < 410 ? { e: [0.32, 0.42], h: [-0.18, 0.46], hold: "fist", front: true } : f < SMACK - 3 ? { e: [0.45, -0.4], h: [0.55, -0.85], hold: "palm" }
        : f < SMACK + 6 ? { e: [0.45, 0.0], h: [0.9, 0.12 + 0.06 * spring(hit, 8)], hold: "palm" } : { e: [0.36, -0.25], h: [0.42 + wag, -0.85], hold: "point" };
      P(CONRAD, "king", 1, kp[0], kp[1], kp[2], { expr: f < 400 ? "smug" : f < SMACK + 6 ? "angry" : "stern", swaps: [400 / FPS, (SMACK + 6) / FPS], mode: kw > 0.01 && kw < 0.99 ? "march" : "stand",
        phase: phaseOf(Math.hypot(kp[0] - KING_GATE[0], kp[2] - KING_GATE[2]), "march"), tilt: f >= 410 && f < SMACK + 6 ? 6 * kS : 0, look: f >= 400 ? kS : 0,
        arms: kS > 0 ? { r: kArm, l: f < 410 ? CROSSED!.l : REST_L } : { l: mirA(kArm), r: f < 410 ? CROSSED!.r : REST_R } }, f < 370 ? [0, -1] : kw < 0.99 ? [KING_T[0] - KING_GATE[0], KING_T[2] - KING_GATE[2]] : cheat(cam, kp, you, 0.8));
      if (hit >= 0 && hit < 13) { const u = q(hit / 13, 13), hx = (you[0] + WYp[0]) / 2, hz = (you[2] + WYp[2]) / 2; mark(out, `smack${u}`, 300, 300, (p) => fxBurst(p, u), hx, 1.45, hz, 0.6, 0.6); }
      break;
    }
    case 4: { // ---- D the road: the line walks down from the gate; lumpy, long and wiggling, each on her own path ----
      sackLine(out, cam, f, P, 22, 130);
      break;
    }
    case 8: { // ---- E/F the tree: over your shoulder; she leaves the road, drops the sack behind the tree, goes round the
      // log and sits; on "follow" you scurry on tiptoe round the tree's right side and poke the sack three times; the
      // husband bursts out; the other guard up the road: "Huh?" ----
      sackLine(out, cam, f, P, 30, 130, [WIG, 8, 9, 10, 11, 12, 13, 14, 15, 16]); // r5: the wives behind her stay out of this scene (they walked through the F lens)
      const wp = wigPos(f), wy = gY(wp[0], wp[2]), sit = f >= SIT;
      const seg1 = Math.hypot(WIG_ROUND[0] - WIG_DROP[0], WIG_ROUND[2] - WIG_DROP[2]);
      const walked = f < 651 ? walkedM(WIG, f) : f < 662 ? 0 : f < 680 ? seg1 * smooth((f - 662) / 18) : seg1 + Math.hypot(WIG_SEAT[0] - WIG_ROUND[0], WIG_SEAT[2] - WIG_ROUND[2]) * smooth((f - 680) / 16);
      const wdir: [number, number] = f < 651 ? [WIG_DROP[0] - wp[0] || 0.01, WIG_DROP[2] - wp[2] || 1] : f < 662 ? cheat(cam, wp, SACK_T, 0.6) : f < 680 ? [WIG_ROUND[0] - WIG_DROP[0], WIG_ROUND[2] - WIG_DROP[2]] : [WIG_SEAT[0] - WIG_ROUND[0], WIG_SEAT[2] - WIG_ROUND[2]];
      const swing = f >= 651 && f < 662 ? backOut((f - 651) / 9, 1.1) : 0, walking = f < 651 || (f >= 662 && f < SIT - 1);
      P(wife(WIG), `w${WIG}`, 400 + WIG, wp[0], wy, wp[2], sit
        ? { expr: f < POP ? (f < 712 ? "relief_open" : "smile_closed") : "shock", mode: "sit", seat: 0.88, facing: 0.0, tilt: -3, swaps: [SIT / FPS, 712 / FPS, (POP + 2) / FPS], arms: { l: { e: [-0.34, 0.42], h: [0.0, 0.74], hold: "palm", front: true }, r: { e: [0.4, -0.05], h: [0.34, -0.42 + 0.06 * Math.sin(f / 2.5)], hold: "palm" } } }
        : f >= 651 && f < 662 ? { expr: "nervous", tilt: 14 * Math.sin(Math.PI * Math.min(1, swing)), crouch: 0.25 * Math.sin(Math.PI * Math.min(1, swing)), arms: { l: { e: [-0.3, 0.2], h: [lerp(0.2, -0.7, swing), lerp(0.05, 0.5, swing)], hold: "fist" }, r: { e: [0.3, 0.2], h: [lerp(0.34, -0.5, swing), lerp(0, 0.45, swing)], hold: "fist" } } }
        : { expr: f < 662 ? "nervous" : "relief_open", swaps: [662 / FPS], mode: walking ? "stroll" : "stand", phase: strollPhase(walked), tilt: f < 651 ? 7 : 0, arms: f < 651 ? SACK_ARMS : undefined },
        wdir);
      const jolt = POKES.reduce((a, p) => a + (f >= p ? 0.25 * Math.exp(-(f - p) / 5) * Math.sin((f - p) * 2) : 0), 0) + (f >= 828 && f < POP ? 0.14 * Math.sin(f * 1.3) : 0);
      const sy = gY(SACK_T[0], SACK_T[2]);
      if (f < 651) carrySack(out, cam, wp[0], wy, wp[2], wdir, "wiggle", q((f / 9) % 1, 12), WIG);
      else if (f < 660) { // the swing: from her back round to the foot of the trunk in an arc
        const tmpS: Stage = { places: [], fx: [], sacks: [] }; carrySack(tmpS, cam, wp[0], wy, wp[2], wdir, "wiggle", 0, WIG); const c = tmpS.sacks![0], u = smooth((f - 651) / 9);
        out.sacks!.push({ ...c, key: "swing", x: lerp(c.x, SACK_T[0], u), y: lerp(c.y, sy, u) + 0.35 * Math.sin(Math.PI * u), z: lerp(c.z, SACK_T[2], u), up: [lerp(c.up[0], 0, u), lerp(c.up[1], 1, u), lerp(c.up[2], 0, u)], r: [0.46, 0.56, 0.42] });
      } else if (f < POP) groundSack(out, SACK_T[0], sy, SACK_T[2], "wiggle", [0.46, 0.56, 0.42], 0, q(((f / 9) % 1) + jolt, 12), "gT");
      else { const g = f - POP, pop = backOut(g / 6, 1.3), sR2 = sideOf(cam, SACK_T, G_HIDE);
        groundSack(out, SACK_T[0], sy, SACK_T[2], "plain", [0.5, 0.62, 0.46], 0.62, 0, "gT");
        P(townsman(4), "popman", 50, SACK_T[0], sy, SACK_T[2], { expr: "yell", talk: visemeAt(f, 840, 881) ?? 2, lift: -0.55 * (1 - pop), noBlob: true, swaps: [POP / FPS], tilt: 5 * sR2 * smooth(g / 8),
          arms: g < 8 ? ARMS_UP : sR2 > 0 ? { r: { e: [0.45, 0.0], h: [0.85 + 0.06 * Math.sin(g / 2), -0.15], hold: "point" }, l: { e: [-0.4, -0.3], h: [-0.3, -0.75], hold: "fist" } } : { l: { e: [-0.45, 0.0], h: [-0.85 - 0.06 * Math.sin(g / 2), -0.15], hold: "point" }, r: { e: [0.4, -0.3], h: [0.3, -0.75], hold: "fist" } } }, cheat(cam, SACK_T, G_HIDE, 1.0));
        if (g < 14) puff(out, SACK_T[0], 0.75 + sy, SACK_T[2], g / 14, 1.0); // r5: below his face (a puff over the face hid the beat)
      }
      // you: watching over the shoulder (628-731), the tiptoe scurry (732-774), the peek, three pokes, the burst
      const gp = guardTree(f), gyy = gY(gp[0], gp[2]), sneaking = f >= SNEAK[0] && f < SNEAK[1], sR = sideOf(cam, gp, SACK_T);
      const jab = POKES.reduce((a, p) => Math.max(a, f >= p - 3 && f < p + 7 ? (f < p ? backOut((f - p + 3) / 3, 1.15) : 1 - smooth((f - p) / 7)) : 0), 0);
      let gop: Opt = {};
      if (f < SNEAK[0]) gop = { expr: f < 702 ? "neutral" : "sly", swaps: [702 / FPS], arms: SPEAR_R };
      else if (sneaking) gop = { expr: "sly", mode: "stroll", stride: 0.55, phase: phaseOf(sneakM(f), "stroll", 0.55), crouch: 0.32, tilt: 7, arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "spear" }, l: { e: [-0.3, 0.2], h: [-0.04, -0.62], hold: "point" } } };
      // r7 (user: "the spear becomes too long to properly hit the sack"): the shaft is sized from the lens every frame so
      // the blade point, thrust home, just touches the near side of the sack (0.42 m short of its centre)
      const pz = pikeSz(cam, gp, [SACK_T[0], 0, SACK_T[2]], sR, 0.42 + JAB_U[0] * 0.34, -0.42, 0.97);
      if (f < SNEAK[1]) { /* r8: the watch + the tiptoe sneak above keep their own poses (r7 overrode the walk) */ }
      else if (f < POP) gop = { expr: f < POKE ? "smug" : f < 828 ? "grin" : "nervous", swaps: [POKE / FPS, 828 / FPS], crouch: 0.22, tilt: 3 * sR * jab + 3, look: sR, arms: jabArm(sR, f < 776 ? 0 : jab, pz) };
      else gop = { expr: "shock", swaps: [POP / FPS], tilt: -8 * sR * Math.min(1, take(f - POP)), look: sR, crouch: 0.1, arms: f < POP + 10 ? jabArm(sR, 0, pz) : ARMS_UP, headUp: 0.06 * take(f - POP) - 0.06, hat: f - POP < 16 ? [0, -0.25 * Math.sin((Math.PI * (f - POP)) / 16), 0] : undefined };
      P(guard(0), "you", 30, gp[0], gyy, gp[2], gop, f < SNEAK[0] ? [SEAT[0] - G_E[0], SEAT[2] - G_E[2]] : sneaking ? (sneakM(f + 1) - sneakM(f) > 0 ? [guardTree(f + 1)[0] - gp[0] || 0.01, guardTree(f + 1)[2] - gp[2] || 0.01] : cheat(cam, gp, SACK_T, 0.9)) : cheat(cam, gp, SACK_T, 0.9));
      // the other gate guard, up the road: idle, turns at the yelling (862), "Huh?" (@882) scratching his helmet
      { const G = GUARD2_ROAD, gy = gY(G[0], G[2]), hu = f - 866, toSack: [number, number] = [SACK_T[0] - G[0], SACK_T[2] - G[2]];
        // r7 (user: "go to a different soldier on the other side of the road ... shocked as well"): across the road from the
        // tree; the yelling makes him jump (@866), he gapes at the sack and says "Huh?" (@882)
        P(guard(1), "g2", 31, G[0], gy, G[2], f < 866 ? { expr: "neutral", arms: SPEAR_R } : { expr: "shock", swaps: [866 / FPS], speech: [882, 896, 0], browUp: 7, headUp: 0.06 * take(hu) - 0.01, headTilt: 6 * smooth((f - 884) / 8), look: -1, crouch: 0.08 * take(hu),
          arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "spear" }, l: { e: [-0.4, -0.25], h: [-0.34, -0.7 + 0.03 * Math.sin(f / 2)], hold: "open" } } }, f < 866 ? [0, 1] : cheat(cam, G, [G[0] + toSack[0], 0, G[2] + toSack[1]], 1.2));
        if (f >= 884) { const R = cam.right, rl = Math.hypot(R.x, R.z) || 1, k = backOut((f - 884) / 5, 1.3); mark(out, "question", 300, 300, fxQuestion, G[0] - (0.42 * R.x) / rl, gy + 1.95, G[2] - (0.42 * R.z) / rl, 0.36 * k, 0.36 * k); } }
      break;
    }
    case 5: { // ---- G night: the king strolls between the treasure, the wives following on their own paces; he sweeps
      // his hand over the gold ("promised" @940), talks, winks; on "carry" the wives turn sly to their husbands and the
      // three nearest run at them; H the three stuffing gags ----
      const kz = kingNightZ(f), kp: V3 = [NIGHT_X, FLOOR_C, kz], kMove = kingNightZ(f + 1) - kz > 0.002, sweep = f >= 932 && f < 978 ? Math.sin((Math.PI * (f - 932)) / 46) : 0;
      const kS = sideOf(cam, kp, [-2.6, 0, kz]); // the sweep goes toward the west row
      const kArm: ArmPose = { e: [0.4, lerp(0.42, -0.12, sweep)], h: [lerp(0.36, 0.98, sweep), lerp(0.9, -0.2, sweep)], hold: "palm" };
      const kex: Expr = f < 930 ? "smile" : f < 978 ? "grin" : f < 996 ? "smile" : f < 1008 ? "wink" : "smug";
      P(CONRAD, "king", 1, kp[0], kp[1], kp[2], { expr: kex, swaps: [930 / FPS, 978 / FPS, 996 / FPS, 1008 / FPS], mode: kMove ? "stroll" : "stand", phase: strollPhase(kz + 13.8),
        talk: (f >= 900 && f < 928) || (f >= 940 && f < 972) ? [0, 2, 3, 1][(f >> 2) % 4] : undefined, look: f >= 984 && f < 1008 ? -0.8 : 0.4 * Math.sin(f / 30),
        arms: kS > 0 ? { r: kArm, l: REST_L } : { l: mirA(kArm), r: REST_R } }, f < 1012 ? cheat(cam, kp, [NIGHT_X, 0, kz + 3], 0.55) : cheat(cam, kp, nwPos(1, f), 0.9));
      const WEX: Expr[] = ["swoon", "smile", "shock", "smile_closed", "grin", "swoon"];
      for (let j = 0; j < 6; j++) {
        const base = nwPos(j, Math.min(f, WIFE_RUN(j))), turned = f >= 1006 + j * 3, moving = nwPos(j, f + 1)[2] - nwPos(j, f)[2] > 0.002;
        let p = j < 3 ? base : nwPos(j, f), op: Opt, dir: [number, number] = [0.08 * Math.sin(f / 23 + j), 1];
        if (j < 3 && f >= WIFE_RUN(j)) { // the three nearest wives run at their husbands
          const tgt = wifeSpot(j), dur = WIFE_ARRIVE(j) - WIFE_RUN(j), u = smooth((f - WIFE_RUN(j)) / dur), run = u > 0 && u < 1;
          p = L3v(base, tgt, u);
          const n = f - WIFE_ARRIVE(j);
          op = run ? { expr: "sly", mode: "run", phase: phaseOf(u * Math.hypot(tgt[0] - base[0], tgt[2] - base[2]), "run") }
            : j === 0 ? { expr: n < 22 ? "sly" : "grin", swaps: [(WIFE_ARRIVE(0) + 22) / FPS], arms: n >= 0 && n < 22 ? ARMS_UP : CLASP, tilt: n >= 13 && n < 22 ? -6 : 0 }
            : j === 1 ? (() => { // r6: she stays on the floor beside him and slaps his head back down each time it pops up
                const sR = sideOf(cam, tgt, HUSB[1]), popH = n >= 18 && n < 34 ? Math.max(0, Math.sin((Math.PI * (n - 18)) / 8)) : 0, press = n >= 6 && n < 36;
                const a: ArmPose = { e: [0.45, -0.05], h: [1.0, lerp(0.05, -0.4, popH)], hold: "palm" };
                return { expr: n < 6 ? "sly" : n < 18 ? "angry" : n < 36 ? "grin" : "grin", swaps: [(WIFE_ARRIVE(1) + 6) / FPS, (WIFE_ARRIVE(1) + 18) / FPS], tilt: press ? 8 * sR : 0, crouch: press ? 0.1 : 0,
                  arms: press ? (sR > 0 ? { r: a, l: REST_L } : { l: mirA(a), r: REST_R }) : n >= 38 ? { l: { e: [-0.36, 0.0], h: [-0.7, lerp(-0.1, 0.3, smooth((n - 38) / 4))], hold: "fist" }, r: { e: [0.3, 0.1], h: [-0.4, lerp(0.0, 0.35, smooth((n - 38) / 4))], hold: "fist" } } : n < 8 ? { l: { e: [-0.3, -0.1], h: [0.1, -0.5], hold: "palm" }, r: { e: [0.3, -0.1], h: [0.3, -0.5], hold: "palm" } } : CLASP } as Opt; })()
            : { expr: n < 32 ? "smile" : "grin", arms: n < 6 ? { l: { e: [-0.32, 0.3], h: [-0.1, 0.55], hold: "fist", front: true }, r: { e: [0.32, 0.3], h: [0.1, 0.55], hold: "fist", front: true } } : CLASP, crouch: n < 6 ? 0.25 : 0 };
          dir = run ? [tgt[0] - base[0], tgt[2] - base[2]] : cheat(cam, p, HUSB[j], 1.0);
        } else {
          const ph = strollPhase(nwPos(j, f)[2] + 13.8 + j * 0.37), gaze = Math.sin(f / (26 + j * 3) + j * 2);
          op = turned ? { expr: "sly", swaps: [(1006 + j * 3) / FPS], look: 1, headTilt: 5 } : { expr: f < 960 + j * 6 ? WEX[j] : WEX[(j + 2) % 6], swaps: [(960 + j * 6) / FPS], mode: moving ? "stroll" : "stand", phase: ph, look: gaze, tilt: -2 + j % 2 * 3 };
          dir = turned ? cheat(cam, p, HUSB[Math.min(j, 2)], 0.6) : [0.08 * Math.sin(f / 23 + j), 1];
        }
        P(wife(j), `nw${j}`, 300 + j, p[0], p[1], p[2], op, dir);
      }
      gags(out, cam, f, P);
      for (const [x, y, z] of LANTERNS) torchGlow(out, x, y, z, f, Math.round(x * 3));
      FIRES.forEach(([x, y, z, s], i) => { // r6 the candelabras + braziers by the gold: flame, halo, warm floor pool
        const k = (Math.floor(f / 2) + i) % 6, fl = 1 + 0.07 * Math.sin(f * 1.9 + i * 2.3);
        out.fx.push({ key: `flame${k}`, cw: 256, ch: 320, draw: (p) => flameDraw(p, k), x, y: y + (s > 0.5 ? 0.26 : 0.008), z, w: (s > 0.5 ? 0.75 : 0.9) * s, h: (s > 0.5 ? 0.95 : 1.15) * s });
        out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.4 * s, z, w: (s > 0.5 ? 3.2 : 0.8) * fl, h: (s > 0.5 ? 3.2 : 0.8) * fl, soft: true });
        if (s > 0.5) out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: 0.06, z, w: 4.4 * fl, h: 4.4 * fl, flat: true, soft: true });
      });
      GLINTS.forEach(([x, y, z, r], k) => { for (let j = 0; j < 5; j++) { // twinkles on the gold: each lives 10 f, a new spot each time
        const n = Math.floor((f + k * 5 + j * 7) / 10), g = (f + k * 5 + j * 7) % 10, s2 = Math.sin((Math.PI * g) / 10) * 0.26, a = hh(n * 3 + k * 17 + j, 2) * 6.28, d = r * 0.6 * hh(n + k * 3 + j, 4);
        if (s2 > 0.02) out.fx.push({ key: "glint", cw: 128, ch: 128, draw: glintDraw, x: x + Math.cos(a) * d, y: y + hh(n + j, 5) * 0.15, z: z + Math.sin(a) * d, w: s2, h: s2, soft: true }); } });
      break;
    }
    case 7: { // ---- J the wives carry their husbands out of the gate: only women's feet touch the ground; every husband
      // rides in an open sack on her back, legs dangling, one waves, one dozes, one eats an apple-sized grin ----
      const WEX: Expr[] = ["smug", "smile", "sly", "smile_closed", "grin", "smug", "smile", "sly"], HEX: Expr[] = ["grin", "smile_closed", "smug", "grin", "smile", "relief", "grin", "smug"];
      for (let k = 0; k < OUT_N; k++) {
        const z = outZ(k, f);
        if (z < 17 || z > 40) continue;
        const x = pathX(z) + (k % 2 ? 0.32 : -0.32), y = z < 27 ? FLOOR_C : gY(x, z);
        P(wife(k + 1), `ow${k}`, 500 + k, x, y, z, { mode: "stroll", phase: strollPhase(z + k * 0.41), expr: WEX[k], tilt: 6, arms: SACK_ARMS }, [0.06 * Math.sin(k), 1]);
        const S = carrySack(out, cam, x, y, z, [0, 1], "plain", 0, k, 0.58, 1.9), dang = Math.sin(f / 7 + k * 1.3);
        P(townsman(k + 3), `oh${k}`, 520 + k, S.x, S.y - 0.48, S.z, { expr: HEX[k], noBlob: true, mode: "stand", tilt: 4 * dang, splay: 0.4 + 0.3 * dang,
          arms: k % 3 === 0 ? { r: { e: [0.4, -0.3], h: [0.32 + 0.12 * Math.sin(f / 3.2 + k), -0.85], hold: "open" }, l: REST_L } : k % 3 === 1 ? CROSSED : { l: { e: [-0.4, -0.2], h: [-0.2, -0.62], hold: "fist" }, r: { e: [0.4, -0.2], h: [0.2, -0.62], hold: "fist" } } }, [0.1, 1]);
      }
      break;
    }
    case 6: { // ---- I day: the brother storms in shouting "cheating"; the king laughs (our laugh), then says his line ----
      sackLine(out, cam, f, P, -20, 30);
      const Kp = PAIR, bw = smooth((f - 1104) / 20), br: V3 = [lerp(-5.0, -3.85, bw), FLOOR_C, lerp(6.4, 9.3, bw)];
      const bS = sideOf(cam, br, Kp), jab = f >= 1124 ? 0.08 * Math.sin((f - 1124) / 2.5) : 0;
      P(FREDERICK, "bro", 2, br[0], br[1], br[2], { expr: f < 1120 ? "angry" : "yell", swaps: [1120 / FPS], mode: bw > 0.01 && bw < 0.99 ? "march" : "stand", phase: phaseOf(bw * 3.1, "march"),
        headUp: accent(f, [1112, 1142], 0.05), tilt: f >= 1120 ? 6 * bS : 2,
        arms: bS > 0 ? { r: { e: [0.45, 0.0], h: [0.85 + jab, -0.18], hold: "point" }, l: { e: [-0.4, -0.3], h: [-0.3, -0.75 + jab], hold: "fist" } } : { l: { e: [-0.45, 0.0], h: [-0.85 - jab, -0.18], hold: "point" }, r: { e: [0.4, -0.3], h: [0.3, -0.75 + jab], hold: "fist" } } }, cheat(cam, br, Kp, 1.0));
      if (f >= 1124 && f < 1160) { const R = cam.right, rl = Math.hypot(R.x, R.z) || 1; mark(out, `angry${(f >> 2) % 2}`, 300, 300, fxAngry, br[0] - (bS * 0.42 * R.x) / rl, 1.95, br[2] - (bS * 0.42 * R.z) / rl, 0.38, 0.38); }
      const kS = sideOf(cam, Kp, br), LAUGH = 1174;
      const kop: Opt = f < LAUGH ? { expr: "smug", arms: CROSSED, look: kS * 0.6 } : f < 1206 ? ourLaugh(f - LAUGH, 1, kS)
        : { expr: "smile", speech: [1210, 1244, 0], swaps: [1206 / FPS], look: kS, arms: kS > 0 ? { r: { e: [0.36, -0.25], h: [0.42, -0.85], hold: "point" }, l: REST_L } : { l: { e: [-0.36, -0.25], h: [-0.42, -0.85], hold: "point" }, r: REST_R } };
      P(CONRAD, "king", 1, Kp[0], Kp[1], Kp[2], kop, cheat(cam, Kp, br, f < LAUGH ? 1.6 : 1.1));
      if (f >= LAUGH + 2 && f < 1206) { const R = cam.right, rl = Math.hypot(R.x, R.z) || 1; laughAt(out, f, Kp[0] - (kS * 0.5 * R.x) / rl, 1.85, Kp[2] - (kS * 0.5 * R.z) / rl, 0, 0.42); }
      break;
    }
  } };
  for (const b of BEATS[id](f)) beat(b);
  // ---- atmosphere (user: "the atmosphere is also bland") ----
  if (s.place !== "hall") for (let k = 0; k < 6; k++) { // birds wheeling high over the scene, wings on a 6 f beat
    const c = camAt(id, f), a = t * 0.18 + k * 1.05, R = 14 + (k % 3) * 5, flap = (Math.floor(f / 3) + k) % 2;
    mark(out, `bird${flap}`, 128, 64, (pp) => birdDraw(pp, flap), c.look[0] + Math.cos(a) * R, c.look[1] + 11 + (k % 3) * 3 + Math.sin(t + k) * 0.6, c.look[2] + Math.sin(a) * R * 0.6 - 6, 0.55, 0.28);
  }
  if (s.place === "court" && s.light === "day") for (let k = 0; k < 7; k++) { // forge smoke rising through the smithy roof
    const u = ((t * 0.22 + k / 7) % 1 + 1) % 1;
    puff(out, -20.2 + u * 1.6, 4.3 + u * 6.5, -4.5 + u * 0.8, u * 0.94, 1.0 + u * 1.6);
  }
  if (s.place === "hall") for (const [x, y, z] of CANDLES) { // chandelier candle flames + their warm halos
    const k = (Math.floor(f / 2) + Math.round(x * 7 + z * 3)) % 6;
    out.fx.push({ key: `flame${k}`, cw: 256, ch: 320, draw: (pp) => flameDraw(pp, k), x, y: y + 0.06, z, w: 0.14, h: 0.18 });
    out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.08, z, w: 0.7, h: 0.7, soft: true });
  }
  if (s.place === "hall") for (let k = 0; k < 40; k++) { // sparkling dust drifting in the sun shafts
    const z = HALL[2] - 13 + (k % 6) * 4.2 + hh(k, 3) * 2, x = HALL[0] - 1 + hh(k, 4) * 7, y = 1.0 + ((t * 0.1 + hh(k, 5)) % 1) * 8;
    out.fx.push({ key: "mote", cw: 32, ch: 32, draw: glowDraw, x: x + 0.2 * Math.sin(t * 0.7 + k), y, z, w: 0.09, h: 0.09, soft: true });
  }
  // r7 atmosphere (user: "some more atmosphere"): warm dust / pollen motes drifting in the sunlit air round each story
  // place (world-anchored, bobbing slowly), and embers rising off the night braziers
  if (s.light === "day") for (const [ax, az, n] of MOTE_SPOTS) {
    if (cam.pos.distanceTo(tmp.set(ax, 1.5 + (s.place === "road" ? gY(ax, az) : 0), az)) > 18) continue;
    for (let k = 0; k < n; k++) {
      const x = ax + (hh(k + ax, 11) - 0.5) * 12 + 0.35 * Math.sin(t * 0.4 + k * 1.7), z = az + (hh(k + az, 12) - 0.5) * 12 + 0.3 * Math.cos(t * 0.33 + k);
      const y = (s.place === "road" ? gY(x, z) : 0) + 0.3 + hh(k, 13) * 3.2 + 0.18 * Math.sin(t * 0.6 + k * 2.3), sz = 0.03 + 0.035 * hh(k, 14);
      out.fx.push({ key: "mote", cw: 32, ch: 32, draw: glowDraw, x, y, z, w: sz, h: sz, soft: true });
    }
  }
  if (s.light === "night") FIRES.forEach(([x, y, z, s0], i) => { if (s0 < 0.5) return;
    for (let k = 0; k < 7; k++) { const life = 34 + Math.floor(hh(i * 7 + k, 21) * 22), age = ((f + k * 9 + i * 5) % life) / life;
      out.fx.push({ key: "mote", cw: 32, ch: 32, draw: glowDraw, x: x + 0.25 * Math.sin(age * 5 + k) * age, y: y + 0.2 + age * 1.6, z: z + 0.2 * Math.cos(age * 4 + k * 2) * age, w: 0.05 * (1 - age), h: 0.05 * (1 - age), soft: true }); } });
  // brazier flames near the lens (fire flickers on ones: 6 drawings)
  for (const [x, y, z] of BRAZIERS) if (cam.pos.distanceTo(tmp.set(x, y, z)) < 40) {
    const k = (Math.floor(f / 2) + Math.round(x * 3)) % 6;
    out.fx.push({ key: `flame${k}`, cw: 256, ch: 320, draw: (p) => flameDraw(p, k), x, y: y + 0.35, z, w: 0.75, h: 0.95 });
    const fl = 1 + 0.07 * Math.sin(f * 1.9 + x * 3.1);
    out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.45, z, w: 2.8 * fl, h: 2.8 * fl, soft: true });
    out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: y + 0.03, z, w: 3.6 * fl, h: 3.6 * fl, flat: true, soft: true });
  }
  return out;
};

export { FPS };
