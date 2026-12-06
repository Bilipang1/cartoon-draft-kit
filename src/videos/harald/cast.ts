// Weinsberg cast (copied from the Cat Army r15 engine; staging at the end). Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  wife, cradle, SackKind, INK, HARALD, labourer, OVERSEER, fxNote, viking, byzGuard, BISHOP, priest, monk, SPY, sicilian, sicilianW,
  Pen, armRig, fxCloud, bodyFront, bodySide, fxBurst, fxPuff, fxLeaf, fxShadow, fxContact, fxBow, fxStars, catArt, chariotArt, persian, archer, villager,
  Outfit, Expr, FrontOpts, SideOpts, ArmPose, CatOpts, CYCLE_M,
} from "./toon";
import {
  FPS, V3, smooth, clamp01, lerp, easeOut, camAt, shotOf, FLOOR_C, gY, CHURCH_IN, WALK_Y, WALL_Z, GH_Z1, PLAIN_Y, CAMP_COFFIN, CHIEF_TENT,
  W, L3, hookZ, spokesZ, spokesX, GATEMAN, pathX, pathSlope, SPOKES_X, BEAR, POLE_X, BIER_Y, climbH, CAN_BEAR, canBearAt, MEM_LADDERS, ladAt, SKIN, skinH, spyCamp, spyMetres, spyChurch, SPY_S0, SPY_S1, SPY_DOZE, flapAt, flapGrip, BISHOP_IN, BUBBLE, GRAVE, PIT,
  FLY_THRU, coffinAt, coffinZ, canopyAt, GATE_COFFIN, J_BEAR, haraldAt, HERO, BURST, TURN, ARMY_V, FLEE, PILE, DOOR, stepY, barAt, LEAF_JAM, priestZ, priestDir, P_ROWS, P_FILES, ARMY_N, armyAt, PUSHERS, leafAt, GATE_W, DOOR_Z,
  SPY_RUN, BUBBLE_POP, BUBBLE_K0, HEAP, BISH6, HEAP_ON, HEAP_GO, GOLD_TOSS, BISH7, SEAT_W, ROBE_TOSS, ROBE_FLY, ROBE_WALK, robeToss, robeWalkD, ROBE_CROWD, ROBE_ROW, ROBE_AT, ROBE_LEN, MATCH_CUT, glide, C_REST, CAN_REST, TR_Y, marchD, walkD, P_BACK, SKIP, PLANT, priestRun, SET_DOWN, BAN_LEAD, CAN_HZ, CAN_HX, BIER_Y as BIER_H,
} from "./story";
import { fxArrowUp, fxLaugh, fxMotion, fxQuestion, fxSurprise, fxAngry, fxBubble, fxNoArrow, fxNumber, fxPaw, fxRays, fxStandard, fxBasketDropped, fxBasket } from "./marks";
import { sayAt, visemeAt, lineWords } from "./mouthData";
import { BRAZIERS, LANTERNS, CANDLES, GLINTS, FIRES } from "./sicily";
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
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; add: THREE.MeshBasicMaterial; back: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null; isBack = false;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    // r8 (user: "the flares are an overlay"): light (fire halos, pools, motes, sparks) ADDS to what is behind it instead
    // of laying a tinted see-through disc over it
    this.add = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, color: new THREE.Color(0.85, 0.85, 0.85) });
    // scene I1: a light BEHIND a character (Harald's halo): additive but in the opaque list, drawn before the cards (renderOrder 0.9 < 1),
    // because cards write no depth and a transparent additive card behind one was drawn over it (he went orange)
    this.back = new THREE.MeshBasicMaterial({ map: blank, transparent: false, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, color: new THREE.Color(0.85, 0.85, 0.85) });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean, add = false, back = false) { this.isBack = back; this.mesh.material = back ? this.back : add ? this.add : soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.add.map = t; this.back.map = t; this.mesh.renderOrder = this.isBack ? 0.9 : 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "wide"; roll?: number; size?: [number, number, number];
  /** metres to slide the card toward the lens along the camera ray, shrunk to match (a homothety about the lens: the
   *  same picture, nearer depth), so a 3D prop running through a leaned card (bier poles) passes behind its head */
  pull?: number;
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
/** outdoor day/golden shots: capes stir in the wind (scene A v2, user: "physics ... like air") */
let WINDY = false;
let CUR_T = 0; // stage time (s), for the cats' acting
let CUR_ID = 1, CUR_F = 0; // shot + frame being staged
/** each shot's whole lens path (every 3 f), so near-lens culling is decided once per shot: nobody pops out mid-move */
const PATHS = new Map<number, THREE.Vector3[]>();
const lensPath = (id: number) => {
  let p = PATHS.get(id);
  // r5: the fly-through the gate (FLY_THRU) is left out of the whole-shot path: it passes over everyone in the passage + on the apron and
  // hid Harald on his coffin for the whole of shot 11. Near that flight a card hides only while the lens is near it NOW (+-9 f) and at head height
  if (!p) { const s = shotOf(id); p = []; for (let f = s.a; f <= s.b; f += 3) if (f < FLY_THRU[0] || f > FLY_THRU[1]) p.push(new THREE.Vector3(...camAt(id, f).pos)); PATHS.set(id, p); }
  return p;
};
const onLens = (x: number, y: number, z: number, r: number) => {
  if (CUR_F >= FLY_THRU[0] - 9 && CUR_F <= FLY_THRU[1] + 9) for (let g = CUR_F - 9; g <= CUR_F + 9; g += 3) { const c = camAt(CUR_ID, g).pos; if (Math.hypot(c[0] - x, c[2] - z) < r && Math.abs(c[1] - y - 1) < 1.0) return true; } // only a lens inside the body's height (2.8 m over the passage crowd is clear)
  return lensPath(CUR_ID).some((c) => Math.hypot(c.x - x, c.z - z) < r && Math.abs(c.y - y - 1) < 2.5);
};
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
const CONTACT: Record<LightName, [number, number, number]> = { day: [0.26, 0.29, 0.56], golden: [0.27, 0.28, 0.52], night: [0.2, 0.2, 0.42], interior: [0.4, 0.32, 0.36], nightin: [0.3, 0.26, 0.42] }; // audit 5: lighter, less saturated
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
type Opt = { robe?: number; wave?: number; face?: [number, number]; stride?: number; tap?: number; seat?: number; crouch?: number; capeSway?: number; expr?: Expr; arms?: FrontOpts["arms"]; mode?: FrontOpts["mode"]; phase?: number; tilt?: number; headTilt?: number; talk?: number; look?: number; side?: SideOpts; forceSide?: boolean; scale?: number; swaps?: number[]; noBlob?: boolean; facing?: number; stone?: boolean;
  /** motion test: accent head lift, hat off the head, arm follow-through, sit splay, card roll (falls) + lift off the floor */
  headUp?: number; hat?: FrontOpts["hat"]; armSwing?: number; splay?: number; roll?: number; lift?: number; pull?: number;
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
    // scene A v2 (user: walks had no body micro-movement): on the step beat the head rolls once a cycle, the body leans
    // on each step and the head dips at contact; each character's own phase offset (hash of its index)
    if (walking) { const ph = 2 * Math.PI * (op.phase ?? 0), o = hh(i, 7) * 6.28; hT += 2.2 * Math.sin(ph + o); tl += 1.3 * Math.sin(2 * ph + 0.5 * o); hu += 0.012 * Math.cos(2 * ph); }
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
    talk, crouch: op.crouch, wave: op.wave, capeSway: op.capeSway ?? (WINDY ? Math.round(6 * Math.sin(t * 2.6 + i * 1.3)) : undefined) /* air: capes stir in the wind outdoors */, hat: op.hat, armSwing: op.armSwing, splay: op.splay, browUp: q(brow, 2), tears: op.tears, pitch: near9 ? pt : q(pt, 20), look: op.look ?? (op.facing !== undefined ? Math.max(-1, Math.min(1, facing)) * (v.c < 0.6 ? 1 : 0.6) : Math.sin(ya)) /* r12e: lens-driven pupils turn with the view (the old x0.6 -> x1 step at 53 deg was a pop) */, breath: mode === "stand" && !far ? breathAt(t, i) : 0, facing, back: op.facing !== undefined ? v.c < -0.4 : away > 0.97, turn: op.facing !== undefined ? undefined : near9 ? turnDeg : Math.round(turnDeg / 5) * 5, elDeg: near9 ? elDeg : Math.round(elDeg / 2) * 2,
    ...(walking ? { yaw: near9 ? yawDeg : Math.round(yawDeg / 5) * 5, stride: op.stride } : {}), tap: op.tap, seat: op.seat, sack: op.sack, rope: op.rope, robe: op.robe };
  const so: SideOpts = { expr: op.expr ?? "neutral", blink, talk, ...(op.side ?? {}), ...(op.wave !== undefined ? { wave: op.wave } : {}) } as SideOpts;
  const pl = person(cam, { i, o, okey }, x, y + (op.lift ?? 0), z, { side, mirror: v.mirror }, fo, so, op.scale ?? 1);
  if (op.roll) pl.roll = op.roll;
  if (op.pull) pl.pull = op.pull;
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
  out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: (Math.abs(x) < 34 && z < 30 && z > -40 ? 0 : gY(x, z)) + 0.03, z, w: 4.2 * fl, h: 4.2 * fl, flat: true, soft: true });
};
/** r7 mote fields: (x, z, count) round the story places (gate, camp, the pair, the tree, the road, the ending) */
const MOTE_SPOTS: [number, number, number][] = [[0, 28, 56], [0, 8, 50], [-2, -12, 40], [4, 112, 40], [-14, 20, 30], [0, 18, 44], [0, 38, 44], [0, -2, 40]]; // r5: denser round the gate, passage, apron + street
/** a four-point twinkle (the night gold) */
const glintDraw = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.25, "rgba(255,220,120,0.5)"); gr.addColorStop(1, "rgba(255,200,80,0)");
  g.fillStyle = gr; g.beginPath(); g.moveTo(64, 0); g.lineTo(72, 56); g.lineTo(128, 64); g.lineTo(72, 72); g.lineTo(64, 128); g.lineTo(56, 72); g.lineTo(0, 64); g.lineTo(56, 56); g.closePath(); g.fill();
};
/** J0 hero backlight: a soft gold disc + 14 tapering rays (drawn behind Harald, additive) */
const heroGlowDraw = (p: Pen) => {
  const g = p.g, c = 256, gr = g.createRadialGradient(c, c, 0, c, c, c);
  gr.addColorStop(0, "rgba(255,236,170,0.75)"); gr.addColorStop(0.22, "rgba(255,210,120,0.45)"); gr.addColorStop(0.55, "rgba(255,170,80,0.12)"); gr.addColorStop(1, "rgba(255,150,60,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.09, w = i % 2 ? 0.05 : 0.085, L = c * (i % 2 ? 0.8 : 0.98);
    const rg = g.createLinearGradient(c, c, c + Math.cos(a) * L, c + Math.sin(a) * L); rg.addColorStop(0, "rgba(255,230,160,0.4)"); rg.addColorStop(1, "rgba(255,200,110,0)");
    g.fillStyle = rg; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a - w) * L, c + Math.sin(a - w) * L); g.lineTo(c + Math.cos(a + w) * L, c + Math.sin(a + w) * L); g.closePath(); g.fill();
  }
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

// ---------------- r1 staging: the user's storyboard on the VO (story.ts plan; every character on one continuous path) ----------------
type PFn = (o: Outfit, key: string, i: number, x: number, y: number, z: number, op?: Opt, dir?: [number, number]) => void;
const CROSS_R: FrontOpts["arms"] = { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "pcross" } };
const STAFF_R: FrontOpts["arms"] = { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "staff" } };
const SP_R: ArmPose = { e: [0.32, 0.3], h: [0.42, 0.5], hold: "ispear" };
const SHL = (coat: number, k: "rshield" | "bshield" = "rshield"): ArmPose => ({ e: [-0.25, 0.35], h: [0.02, 0.55], front: true, hold: k, coat });
const AXE_R: ArmPose = { e: [0.3, 0.32], h: [0.36, 0.42], hold: "daneaxe" };
const AXE_UP: ArmPose = { e: [0.36, -0.2], h: [0.22, -0.72], hold: "daneaxe" };
const CARRY_R: FrontOpts["arms"] = { r: { e: [0.38, -0.05], h: [0.2, -0.32], hold: "fist" }, l: REST_L };
const CARRY_L: FrontOpts["arms"] = { l: { e: [-0.38, -0.05], h: [-0.2, -0.32], hold: "fist" }, r: REST_R };
const LOW_R: FrontOpts["arms"] = { r: { e: [0.34, 0.3], h: [0.36, 0.62], hold: "fist" }, l: REST_L };
const LOW_L: FrontOpts["arms"] = { l: { e: [-0.34, 0.3], h: [-0.36, 0.62], hold: "fist" }, r: REST_R };
const POLE_UP_R: FrontOpts["arms"] = { r: { e: [0.4, -0.12], h: [0.32, -0.5], hold: "fist" }, l: { e: [-0.05, 0.1], h: [0.24, -0.3], hold: "fist", front: true } };
const POLE_UP_L: FrontOpts["arms"] = { l: { e: [-0.4, -0.12], h: [-0.32, -0.5], hold: "fist" }, r: { e: [0.05, 0.1], h: [-0.24, -0.3], hold: "fist", front: true } };
// scene I1: the horn hand in FRONT of the body (it was drawn behind the head: the horns never showed)
const BLOW = (k: "trumpet" | "horn"): FrontOpts["arms"] => ({ r: { e: [0.3, 0.05], h: [-0.02, -0.36], hold: k, front: true }, l: { e: [-0.32, 0.2], h: [-0.12, -0.2], hold: "fist", front: true } });
const BLOCK_ARMS: FrontOpts["arms"] = { l: { e: [-0.36, 0.3], h: [-0.2, 0.5], hold: "fist", front: true }, r: { e: [0.36, 0.3], h: [0.2, 0.5], hold: "block", front: true } };
const CLIMB = (u: number): FrontOpts["arms"] => ({ l: { e: [-0.36, -0.42], h: [-0.24, -0.95 + 0.18 * u], hold: "fist" }, r: { e: [0.36, -0.42], h: [0.24, -0.77 - 0.18 * u], hold: "fist" } });
const BOWDRAWN: FrontOpts["arms"] = { l: { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bowdrawn" } };
const WHIP = (u: number): FrontOpts["arms"] => ({ r: { e: [0.36, lerp(-0.4, 0.2, u)], h: [lerp(0.2, 0.62, u), lerp(-0.95, 0.4, u)], hold: "whip" }, l: REST_L });
const CROSS_HI = (k: number): FrontOpts["arms"] => ({ r: { e: [0.32, lerp(0.3, -0.35, k)], h: [lerp(0.42, 0.3, k), lerp(0.5, -0.78, k)], hold: "pcross" } });
const CENSER_R = (sw: number): FrontOpts["arms"] => ({ r: { e: [0.36, 0.3], h: [0.5 + 0.12 * sw, 0.42], hold: "censer" } });
const SHOVE = (s: number): FrontOpts["arms"] => (s > 0 ? { r: { e: [0.44, 0.08], h: [0.86, 0.02], hold: "palm" }, l: { e: [-0.1, 0.2], h: [0.4, 0.06], hold: "palm", front: true } } : { l: { e: [-0.44, 0.08], h: [-0.86, 0.02], hold: "palm" }, r: { e: [0.1, 0.2], h: [-0.4, 0.06], hold: "palm", front: true } });
const toLens = (cam: CamInfo, x: number, z: number, k = 1): [number, number] => [(cam.pos.x - x) * k, (cam.pos.z - z) * k];
const mStep = (f: number, g: (f: number) => V3, f0: number) => { let m = 0; for (let k = f0 + 1; k <= f; k += 2) { const a = g(k - 2), b = g(k); m += Math.hypot(b[0] - a[0], b[2] - a[2]); } return m; };
/** an arrow card (shaft along +x of the canvas), rotated on screen along its flight */
const arrowDraw = (p: Pen) => {
  p.stroke([[10, 32], [112, 32]], 5, "#7a5a3a"); p.poly([[104, 24], [126, 32], [104, 40]], "#5a5f6a", 2.5);
  p.poly([[8, 32], [22, 20], [28, 20], [16, 32], [28, 44], [22, 44]], "#e8e2d4", 2);
};
const screenRot = (cam: CamInfo, look: V3, v: V3) => {
  const fx = look[0] - cam.pos.x, fy = look[1] - cam.pos.y, fz = look[2] - cam.pos.z, fl = Math.hypot(fx, fy, fz) || 1;
  const R = cam.right, ux = R.y * (fz / fl) - R.z * (fy / fl), uy = R.z * (fx / fl) - R.x * (fz / fl), uz = R.x * (fy / fl) - R.y * (fx / fl);
  return Math.atan2(-(v[0] * ux + v[1] * uy + v[2] * uz), v[0] * R.x + v[1] * R.y + v[2] * R.z);
};
/** scene E2 (user: "why are you not using the walking animations properly"): ONE distance-driven gait for every walker. The phase
 *  integrates metres / (cycle x stride) frame by frame so the feet stay planted at any speed; the stride shortens as the walker
 *  slows (short steps into a stop, short first steps out of one); at the halt the legs are nearly closed, so the switch to the
 *  stand pose is a tiny settle, not a pop. off = the walker's own step offset (a column never steps in perfect unison). */
const gait = (dist: (g: number) => number, f0: number, f: number, mode: "march" | "stroll" | "run", vNom: number, off = 0): { mode: Opt["mode"]; phase: number; stride: number } => {
  const sOf = (v: number) => Math.max(0.3, Math.min(1, v / vNom));
  let ph = off, v = 0;
  for (let g = f0 + 1; g <= f; g++) { v = Math.abs(dist(g) - dist(g - 1)); if (v > 1e-5) ph += v / (CYCLE_M[mode] * sOf(v)); }
  const vn = Math.abs(dist(f + 1) - dist(f)), vv = Math.max(v, vn);
  return { mode: vv > 0.002 ? mode : "stand", phase: ((ph % 1) + 1) % 1, stride: sOf(vv) };
};
/** scene E2: a gold coin card (tossed by the bishop) */
const coinDraw = (p: Pen) => { p.ell(32, 32, 26, 22, "#f2c14a", 4); p.ell(32, 32, 15, 12, "#ffe08a", 0); };
/** scene E2 (user: "the chief just teleports to the coffin, make him lay down there"): the chief drawn flat on his back in the coffin,
 *  a card lying in the coffin (not a standing billboard), there from the first frame of the shot */
const chiefFlat = (p: Pen) => {
  const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
  bodyFront(new Pen(off.getContext("2d")!), HARALD, { expr: "dead", mode: "stand", facing: 0, arms: CROSSED, light: -Math.PI / 2, seed: 7 });
  p.g.drawImage(off, 0, 0, 600, 1000, 0, 0, p.g.canvas.width, p.g.canvas.height);
};
/** scene E1: the priests before they robe (the wake-up in the church): the dark under-cassock only */
const CASSOCKED = (v: number): Outfit => ({ ...priest(v), dress: "#3b2d42", brocade: undefined, orphrey: undefined });
/** scene E1: a clod of earth tumbling into the grave */
const clodDraw = (p: Pen) => { p.poly([[10, 30], [20, 13], [42, 9], [56, 26], [49, 50], [23, 55]], "#8a4a2a", 3); p.ell(29, 25, 9, 6, "#b0683c", 0); p.ell(40, 38, 4, 3, "#6a3620", 0); };
/** unwrapped heading blend (LESSONS 14: turns ease through profile, never a 1-frame flip) */
const turnTo = (a: [number, number], b: [number, number], k: number): [number, number] => {
  const A = Math.atan2(a[0], a[1]); let B = Math.atan2(b[0], b[1]); while (B - A > Math.PI) B -= 2 * Math.PI; while (B - A < -Math.PI) B += 2 * Math.PI;
  const t = A + (B - A) * smooth(k); return [Math.sin(t), Math.cos(t)];
};
/** E the thought bubble (user's storyboard): a cloud with a little Viking whose head drops off and bounces; k 0..1 */
const bubbleDraw = (p: Pen, k: number) => {
  const g = p.g, C: [number, number, number][] = [[256, 230, 150], [150, 250, 105], [362, 250, 105], [200, 150, 100], [320, 150, 100], [256, 330, 110], [160, 330, 85], [352, 330, 85]];
  for (const [x, y, r] of C) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 9, 0, Math.PI * 2); g.fill(); }
  for (const [x, y, r] of [[96, 440, 30], [58, 488, 18]] as const) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, r + 7, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  for (const [x, y, r] of C) { g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
  const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
  bodyFront(new Pen(off.getContext("2d")!), viking(0), { expr: k > 0.05 ? "dead" : "neutral", mode: "stand", facing: 0, arms: { l: REST_L, r: REST_R } });
  const NECK = 418, S = 0.3, ox = 256 - 300 * S, oy = 395 - 975 * S;
  g.save(); g.beginPath(); for (const [x, y, r] of C) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.clip();
  g.drawImage(off, 0, NECK, 600, 1000 - NECK, ox, oy + NECK * S, 600 * S, (1000 - NECK) * S);
  // the head: tips, drops past the shoulder, bounces once on the ground and lies tilted
  const fall = k < 0.55 ? (k / 0.55) ** 2 : k < 0.75 ? 1 - 0.18 * Math.sin(((k - 0.55) / 0.2) * Math.PI) : 1, dy = fall * 175, dx = 60 * Math.min(1, k * 1.6), rot = -1.2 * Math.min(1, k * 1.4);
  g.translate(ox + 300 * S + dx, oy + NECK * S + dy); g.rotate(rot); g.drawImage(off, 0, 0, 600, NECK, -300 * S, -NECK * S, 600 * S, NECK * S);
  g.restore();
};
const NOTE_KEYS = [0, 1, 2];
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [], sacks: [], swords: [] };
  const s = shotOf(id), t = f / FPS;
  LNAME = s.light; CUR_T = t; CUR_ID = id; CUR_F = f; WINDY = s.light === "day" || s.light === "golden";
  findSun(cam, SUN);
  const P: PFn = (o, key, i, x, y, z, op = {}, dir = [0, -1]) => put(out, cam, t, o, key, i, x, y, z, op, dir);
  const G = (x: number, z: number) => (z < 30 && Math.abs(x) < 34 ? 0 : gY(x, z)) + 0.02;
  const look = camAt(id, f).look;
  // ---- air (user 2026-11-07 "add physics to elements like air"): dust kicked up by marching feet, leaves on the wind ----
  const stepDust = (x: number, z: number, k: number) => { const u = ((f + k * 5) % 15) / 15; puff(out, x + 0.12 * Math.sin(k * 2.1), G(x, z) - 0.17, z + 0.15, u, 0.42); };
  const windLeaves = (box: [number, number, number, number], n = 18) => {
    const [x0, x1, z0, z1] = box, span = x1 - x0;
    for (let i = 0; i < n; i++) {
      const r1 = (i * 0.618034) % 1, r2 = (i * 0.41421 + 0.3) % 1, r3 = (i * 0.7548 + 0.1) % 1;
      const x = x0 + ((r1 * span + t * (2.2 + 1.2 * r2)) % span), z = z0 + r2 * (z1 - z0) - 0.25 * ((t + r1 * 7) % 7), y = G(x, z) + 0.5 + 4.2 * r3 + 0.35 * Math.sin(t * 2.3 + i * 1.7);
      if (Math.hypot(x - cam.pos.x, y - cam.pos.y, z - cam.pos.z) < 2.2) continue; // never a big blob on the lens
      const ph = q((t * (1.4 + r3) + r1) % 1, 8);
      out.fx.push({ key: `leaf${ph}`, cw: 96, ch: 64, draw: (p) => fxLeaf(p, ph), x, y, z, w: 0.17, h: 0.11, rot: 0.8 * Math.sin(t * 3 + i) + i });
    }
  };
  // ---- the laughing gate guards (hook, B, H2): over the arch + on the curtain walks either side ----
  const gateLaughers = (at: number) => {
    const top = WALK_Y + 1.6;
    ([[-1.3, top, GH_Z1 - 1.05], [0.1, top, GH_Z1 - 1.05], [1.4, top, GH_Z1 - 1.05], [-10.4, WALK_Y + 0.06, WALL_Z + 0.55], [-12.1, WALK_Y + 0.06, WALL_Z + 0.55], [10.6, WALK_Y + 0.06, WALL_Z + 0.55]] as V3[]).forEach(([x, y, z], k) => {
      const g = f - (at + [0, 3, 1, 5, 2, 4][k]), sR = x < 0 ? 1 : -1;
      const op: Opt = g < -9 ? { expr: "smug", arms: k === 2 ? { r: SP_R } : undefined } : g < 0 ? snicker(f) : k === 1 ? { ...ourLaugh(g, k, sR), arms: { l: BELLY!.l, r: POINT_R(0.6, 0.55) } } : ourLaugh(g, k, sR);
      P(byzGuard(k), `gl${k}`, 10 + k, x, y, z, op, toLens(cam, x, z));
    });
  };
  switch (id) {
    case 1: { // A + B: the column carries the coffin up to the gate; the spokesman begs; the walls laugh
      // scene A v2 (user): the column walks ON the road (pathX) and turns along it; dust at their feet; wind
      const cz = hookZ(f), m = 36.4 - cz, mv = f < 95, along = (z: number): [number, number] => [-pathSlope(z), -1];
      // sceneA v5 (user: clipping on the coffin): bearers stand in the coffin's own frame (it turns with the road) 0.24 m
      // outside its poles; the pole-side hand is pinned to the pole where it meets the card (abs), the other arm rests
      const cx0 = pathX(cz), yaw = Math.atan(pathSlope(cz)), cs = Math.cos(yaw), sn = Math.sin(yaw), poleY = G(cx0, cz) + BIER_Y + 0.06;
      BEAR.forEach(([dx, dz], k) => { const x = cx0 + dx * cs + dz * sn, z = cz - dx * sn + dz * cs, px = Math.sign(dx) * POLE_X;
        const [hx, hy] = toCard(cam, [x, G(x, z), z], [cx0 + px * cs + dz * sn, poleY + 0.03, cz - px * sn + dz * cs]);
        const hand: ArmPose = { e: [0, 0], h: [hx, hy], abs: true, front: true, hold: "fist", len: 1.0 };
        P(viking(k * 2 + 3 === 3 ? 7 : k * 2 + 1), `hb${k}`, 20 + k, x, G(x, z), z, { expr: "sad", arms: hx < 300 ? { l: hand, r: REST_R } : { r: hand, l: REST_L }, mode: mv ? "march" : "stand", phase: phaseOf(m + [0, 0.71, 0.38, 1.02][k], "march"), pitch: 0.2,
          pull: cam.pos.distanceTo(tmp.set(x, 1.2, z)) < cam.pos.distanceTo(tmp.set(cx0, 1.2, cz)) ? 1.3 : 0 }, along(z)); // lens-side bearers: the pole behind them stays behind the leaned head
        if (mv) stepDust(x, z, k); });
      ([[1.7, -0.7, 2], [1.85, 0.9, 4], [1.6, 2.5, 5]] as const).forEach(([dx, dz, v], k) => { const z = cz + dz, x = pathX(z) + dx; // v3: escorts on the right, the left kept clear for the hover
        P(viking(v), `he${k}`, 25 + k, x, G(x, z), z, { expr: "sad", arms: { l: SHL(k), r: SP_R }, mode: mv ? "march" : "stand", phase: phaseOf(m + [0.2, 0.9, 0.55][k], "march") }, along(z));
        if (mv) stepDust(x, z, k + 4); });
      { const z = cz - 3.3, x = pathX(z) + 1.1; P(viking(8), "hraven", 28, x, G(x, z), z, { expr: "stern", arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "raven" } }, mode: mv ? "march" : "stand", phase: phaseOf(m + 0.45, "march"), wave: q((f / 16 + 0.3) % 1, 10) }, along(z));
        if (mv) stepDust(x, z, 8); }
      // the spokesman walks ahead up to the gate man and begs him; the gate man listens, then laughs with the walls
      const sx = spokesX(f), sz = spokesZ(f), walk = f < 78;
      { const ms = 29.8 - sz;
        P(viking(3), "spokes", 30, sx, G(sx, sz), sz, { expr: f < W.said - 4 ? "sad" : "beg", arms: walk ? undefined : CLASP, mode: walk ? "march" : "stand", phase: phaseOf(ms, "march"), speech: [W.please - 1, W.inEnd, 0], pitch: f > 80 ? -0.35 : 0, swaps: [(W.said - 4) / FPS] }, walk ? [GATEMAN[0] - sx, GATEMAN[2] - sz] : [GATEMAN[0] - sx, GATEMAN[2] - sz]);
        if (walk) stepDust(sx, sz, 9); }
      { const [gx, , gz] = GATEMAN, g = f - (W.burst + 2);
        P(byzGuard(7), "gateman", 34, gx, G(gx, gz), gz, g < -9 ? { expr: f > W.please ? "annoyed" : "stern", arms: { r: SP_R } } : g < 0 ? snicker(f) : ourLaugh(g, 6, 1), [sx - gx, sz - gz]); }
      windLeaves([-12, 12, 23.8, 40]);
      gateLaughers(W.burst);
      break;
    }
    case 2: { // B2 memory: Vikings climbing whole ladders, archers on the walls, men knocked off
      // scene B v1 (user: "the climbers look super stupid ... nor the archers can be seen and the animation is also
      // dull"): climbers seen from behind (facing the wall), each at his own pace with a rung cycle (arms alternate,
      // legs step, body rocks); the top men hack at the parapet; archers draw, loose and recoil; aimed arrows knock
      // the fallers off (startle 4 f on the ladder, then the drop)
      const FALLS = [250, 0, 266, 0, 0, 284, 258, 0, 0, 0], TOP = 7.6, T2 = Math.PI * 2;
      const ARCH = [[-13.3, 0], [-15.1, 1], [-16.9, 2], [-18.7, 3], [-20.5, 4]] as const, AZ = WALL_Z + 0.85; // in the crenels (sicily.ts merlon pitch 1.8 m from -28.6)
      const shots: { k: number; at: number; B: V3 }[] = [];
      MEM_LADDERS.forEach((_x, k) => {
        for (let j = 0; j < 2; j++) {
          const i = k * 2 + j, fallAt = FALLS[i] || 9999, hit = f >= fallAt - 4;
          const hNow = Math.min(climbH(i, k, j, Math.min(f, fallAt - 4)), TOP), [x, y, z] = ladAt(k, hNow);
          if (FALLS[i]) { const near = ARCH.reduce((m, a) => (Math.abs(a[0] - x) < Math.abs(m[0] - x) ? a : m)); shots.push({ k: near[1], at: fallAt - 4, B: [x, y + 1.3, z + 0.35] }); }
          if (!hit) {
            const raw = climbH(i, k, j, f), ph = (((hNow / 0.84) % 1) + 1) % 1, tri = ph < 0.5 ? ph * 2 : 2 - ph * 2, atTop = raw >= TOP;
            P(viking(i + 1), `cl${i}`, 40 + i, x, y, z + 0.32, { expr: "yell", arms: atTop ? { ...CLIMB(0.5), r: AXE_UP } : CLIMB(tri), mode: atTop ? "stand" : "march", phase: ph,
              crouch: 0.12 + 0.06 * Math.sin(ph * T2), tilt: atTop ? 4 * Math.sin(f * 0.5 + i) : 3 * Math.sin(ph * T2), facing: 0 }, [0, -1]);
          } else if (f < fallAt) { // the arrow lands: a 4 f startle on the ladder
            P(viking(i + 1), `cl${i}`, 40 + i, x, y + 0.05 * (f - fallAt + 4), z + 0.32, { expr: "shock", arms: HANDS_UP, tilt: (i % 2 ? 1 : -1) * 6 * (f - fallAt + 5), swaps: [(fallAt - 4) / FPS] }, [0, 1]);
          } else { const g = (f - fallAt) / FPS, yy = Math.max(0.02, y - 4.9 * g * g), down = yy <= 0.03;
            P(viking(i + 1), `cl${i}`, 40 + i, x + 0.5 * g, yy, z + 0.6 + 1.2 * g, { expr: down ? "dead" : "shock", arms: HANDS_UP, roll: down ? 1.45 : Math.min(1.45, g * 3.2) * (i % 2 ? 1 : -1), noBlob: !down, swaps: [fallAt / FPS] }, [0, 1]); }
        }
      });
      // archers lean over the parapet: draw (10 f), loose, recoil (6 f), nock again; ambient volleys + the aimed shots
      const BOWREST: FrontOpts["arms"] = { l: { e: [-0.32, 0.28], h: [-0.36, 0.46], front: true, hold: "bow" } };
      ARCH.forEach(([x, k]) => {
        const looses = [0, 1, 2].map((n) => 232 + k * 5 + n * 22).concat(shots.filter((q2) => q2.k === k).map((q2) => q2.at - 9));
        const g = looses.map((L) => f - L).filter((d) => d >= -10).sort((p2, q2) => Math.abs(p2) - Math.abs(q2))[0] ?? 99;
        const recoil = g >= 0 && g < 6, rec = recoil ? 1 - g / 6 : 0;
        P(byzGuard(k + 1), `ar${k}`, 60 + k, x, WALK_Y + 0.06, AZ, { expr: recoil ? "yell" : "stern", arms: recoil ? BOWREST : BOWDRAWN, pitch: 0.35, tilt: 6 - 5 * rec, headUp: 0.04 * rec, swaps: looses.map((L) => L / FPS) }, toLens(cam, x, AZ));
        const fly = (A: V3, B: V3, a0: number, n: number) => { const u = (f - a0) / n; if (u < 0 || u > 1) return; const pp = L3(A, B, u), v: V3 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
          out.fx.push({ key: "arrow", cw: 128, ch: 64, draw: arrowDraw, x: pp[0], y: pp[1], z: pp[2], w: 0.8, h: 0.4, rot: screenRot(cam, look, v) }); };
        const A: V3 = [x + 0.2, WALK_Y + 1.6, AZ + 0.4];
        for (let n = 0; n < 3; n++) fly(A, ladAt((k + n) % 5, 3.0 + n * 1.4), 232 + k * 5 + n * 22, 10);
        for (const q2 of shots) if (q2.k === k) fly(A, q2.B, q2.at - 9, 9);
      });
      // the men at the ladder feet (out of the lens path): shields up, axes pumping, seen from behind
      [[-12.6, 25.4], [-14.9, 24.9], [-21.0, 25.2], [-23.2, 25.7], [-10.8, 26.0]].forEach(([x, z], k) => P(viking(k + 4), `mw${k}`, 70 + k, x, G(x, z), z,
        { expr: "yell", arms: { l: SHL(k), r: k % 2 ? AXE_UP : SP_R }, tilt: 3 * Math.sin(f / 5 + k * 1.7), headUp: 0.03 * Math.max(0, Math.sin(f / 4 + k)), facing: 0 }, [0, -1]));
      gateLaughers(-999);
      break;
    }
    case 3: break; // scene C v1b (user): no timelapse; the aerial + the gate shutting carry no cast
    case 4: { // D1 scene D v1 (user: "hiding behind a few things then moving till he reaches the tent"): back pressed to the
      // barrels facing the lens (peeks round them on "spy") -> a tiptoe scurry to the crates (ducks as the guard stirs) ->
      // a dart past the dozing guard to the door's edge -> his hand takes the cloth's edge and slides it aside on "peeked"
      // scene D v4 (user on v3: "the heading moving but not the body ... the constant back and forth head looks like its
      // glitching ... i just want him to look one direction and walk like a spy man"): v3 turned him to the lens at every cover
      // and back (front <-> back of a hooded robe = only the face sliding across the head) and swayed the head. Now ONE fixed
      // heading for the whole take (3/4 toward his walk, the door ahead), no turns, no sway, no darts: a crouched paws-up sneak
      // behind the barrel row, frozen mid-stride (shock, a small duck) while the guard stirs, then on to the door
      const sp = spyCamp(f), m = spyMetres(f), door = f >= 494, head: [number, number] = [0.944, -0.33];
      const PAWS: FrontOpts["arms"] = { l: { e: [-0.36, 0.3], h: [-0.5, 0.08], hold: "fist", front: true }, r: { e: [0.36, 0.3], h: [0.5, 0.08], hold: "fist", front: true } }; // paws up OUTSIDE the robe (ink on the brown robe vanished; v3's by the face read as hands on the cheeks)
      const step = { mode: "stroll" as const, phase: phaseOf(m, "stroll", 1.3), stride: 1.3 }; // stroll even when stopped: a planted stride, no pose pop
      if (!door) {
        const frozen = f >= 450 && f < 462, duck = 0.1 * smooth((f - 449) / 3) * (1 - smooth((f - 458) / 5));
        P(SPY, "spy", 120, sp[0], sp[1], sp[2], { expr: frozen ? "shock" : "nervous", ...step, crouch: 0.42 + duck, tilt: 2, arms: PAWS, swaps: [450 / FPS, 462 / FPS] }, head);
      } else { // at the door: the near hand reaches the cloth's free edge, then slides it aside (pinned to story.ts flapGrip)
        const g = flapGrip(f), reach = smooth((f - 494) / 6), start: V3 = [sp[0] + 0.3, sp[1] + 0.95, sp[2] + 0.1];
        const w: V3 = [lerp(start[0], g[0], reach), lerp(start[1], g[1], reach), lerp(start[2], g[2] - 0.03, reach)];
        const [hx, hy] = toCard(cam, sp, w), hand: ArmPose = { e: [0, 0], h: [hx, hy], abs: true, front: true, hold: "fist", len: 1.15 };
        const lean = smooth((f - 502) / 12);
        P(SPY, "spy", 120, sp[0], sp[1], sp[2], { expr: f > W.tent - 6 ? "shock" : "nervous", ...step, crouch: lerp(0.42, 0.32, smooth((f - 494) / 6)), tilt: 2 + 8 * lean,
          arms: hx < 300 ? { l: hand, r: PAWS!.r } : { r: hand, l: PAWS!.l }, swaps: [(W.tent - 6) / FPS] }, head);
        // the warm candle light spilling out of the gap onto the ground in front of the door
        const k = Math.max(0, Math.min(1, flapAt(f))), fl = 1 + 0.06 * Math.sin(f * 1.3);
        if (k > 0.02) { // (no halo card in the gap: with the lens 1 m off it the additive card washed the whole room out)
          out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x: 7.6, y: PLAIN_Y + 0.03, z: 110.1, w: 2.2 * k * fl, h: 1.6 * k * fl, flat: true, soft: true }); }
      }
      void SPY_S0; void SPY_S1;
      // inside the tent: two mourners by the coffin, heads bowed
      ([[-1.4, 0.4], [1.4, 0.4]] as const).forEach(([dx, dz], k) => P(viking(k + 4), `mo${k}`, 125 + k, CAMP_COFFIN[0] + dx, PLAIN_Y + 0.02, CAMP_COFFIN[2] + dz, { expr: "sad", arms: CLASP, pitch: 0.4 }, [-dx, -0.6]));
      // the guard dozing on his crate beside the door: his head comes up as the spy scurries (the spy ducks), then nods off
      const stir = smooth((f - 446) / 4) * (1 - smooth((f - 459) / 6)); // v4: wakes as the spy plants @448, nods off as he moves on @462
      P(viking(9), "doze", 127, SPY_DOZE[0], SPY_DOZE[1] + 0.02, SPY_DOZE[2], { expr: stir > 0.5 ? "neutral" : "dazed", mode: "sit", seat: 0.5, headTilt: 14 * (1 - stir), pitch: 0.35 * (1 - stir), look: stir > 0.5 ? -0.6 : 0, arms: { r: SP_R }, swaps: [448 / FPS, 462 / FPS] }, [-0.5, -1]);
      break;
    }
    case 5: { // D2 + E scene E1 (user on r2: the lens "not actually following with him", the bubble "oppositely placed", "the dead
      // chief timing was off"): he is running at the dissolve, slows into his stop by the bishop (steps down to a halt, then turns
      // to him over 8 f); the bubble pops over HIM after "myself", the head drops on "dead" and bounces on "sure"
      const sp = spyChurch(f), sp1 = spyChurch(f + 1), v = Math.hypot(sp1[0] - sp[0], sp1[2] - sp[2]), run = v > 0.06, s0 = spyChurch(SPY_RUN.a);
      const dS = (g: number) => { const q2 = spyChurch(g); return Math.hypot(q2[0] - s0[0], q2[2] - s0[2]); }, stopF = SPY_RUN.b - 4;
      const gs = gait(dS, SPY_RUN.a - 6, f, run ? "run" : "march", run ? 0.19 : 0.05); // e2: running steps shorten into walking steps, then the stop
      P(SPY, "spyIn", 130, sp[0], sp[1], sp[2], { expr: f < stopF ? "shock" : f > W.heDead - 4 ? "smug" : "nervous", mode: gs.mode, phase: gs.phase, stride: gs.stride,
        speech: [W.iSaw - 1, 646, 0], crouch: run ? 0 : 0.1 * (1 - smooth((f - stopF) / 18)), arms: run ? undefined : { l: REST_L, r: f > W.myself - 6 && f < 620 ? POINT_R(0.7, -0.25) : REST_R }, swaps: [stopF / FPS, (W.heDead - 4) / FPS] },
        turnTo([-0.1, -1], cheat(cam, sp, BISHOP_IN, 1.1), (f - stopF) / 8));
      P(BISHOP, "bishopIn", 131, BISHOP_IN[0], BISHOP_IN[1], BISHOP_IN[2], { expr: f < 566 ? "neutral" : f < W.heDead ? "shock" : "sly", arms: STAFF_R, listen: [W.iSaw - 1, 646, 0], swaps: [566 / FPS, W.heDead / FPS] }, cheat(cam, BISHOP_IN, sp, 1.0));
      ([[2.6, -7.6, 1]] as const).forEach(([dx, dz, v], k) => P(monk(v), `mk5${k}`, 132 + k, CHURCH_IN[0] + dx, 0.02, CHURCH_IN[2] + dz, { expr: "neutral", arms: CLASP, stone: true }, toLens(cam, CHURCH_IN[0] + dx, CHURCH_IN[2] + dz)));
      if (f >= BUBBLE_POP) { const k = clamp01((f - BUBBLE_K0) / 16), kq = Math.round(k * 32) / 32, pop = backOut((f - BUBBLE_POP) / 6, 1.0);
        out.fx.push({ key: `bubble${kq}`, cw: 512, ch: 512, draw: (p) => bubbleDraw(p, kq), x: BUBBLE[0], y: BUBBLE[1], z: BUBBLE[2], w: 1.35 * pop, h: 1.35 * pop }); }
      break;
    }
    case 6: { // F1 scene E1 (user: "just use the grave bell reference video properly"; ref 11 f0-60): the bishop + a priest at the
      // grave's far right corner, the dug earth on the left; down in the open coffin the chief on his gold; earth tumbles in off
      // the mound on "buries"; back out of the pit, the bishop now sits on a heap of gold ("gold"), which melts away (shot 7)
      const [gx, , gz] = GRAVE, hw = PIT.w / 2;
      if (f < HEAP_ON) { const at: V3 = [gx + 1.0, 0.02, gz + hw + 0.45];
        P(BISHOP, "bishopG", 140, at[0], at[1], at[2], { expr: f < W.remembered - 3 ? "sly" : "grin", arms: CLASP, swaps: [(W.remembered - 3) / FPS] }, cheat(cam, at, [gx, 0, gz], 0.9)); }
      else { // e2: he scoops up gold and flings it in the air ("gold"), it rains back down round him; a second toss, then he hugs the heap
        const tossU = (t0: number) => { const g = f - t0; return g < 0 ? 0 : g < 4 ? smooth(g / 4) : g < 12 ? 1 : 1 - smooth((g - 12) / 6); };
        const up = Math.max(tossU(GOLD_TOSS), tossU(GOLD_TOSS + 14)), g = f - GOLD_TOSS;
        P(BISHOP, "bishopG", 140, BISH6[0], BISH6[1], BISH6[2], { expr: f < GOLD_TOSS - 2 ? "smug" : "grin", mode: "sit", seat: SEAT_W, arms: up > 0.5 ? HANDS_UP : CLASP, headUp: g >= 0 && g < 10 ? 0.05 * Math.sin((Math.PI * g) / 10) : 0,
          tilt: 4 * Math.sin(f / 5), swaps: [(GOLD_TOSS - 2) / FPS] }, toLens(cam, BISH6[0], BISH6[2]));
        for (const t0 of [GOLD_TOSS + 3, GOLD_TOSS + 17]) for (let k = 0; k < 14; k++) { const t = (f - t0 - (k % 4)) / FPS; if (t < 0) continue;
          const vx = 0.9 * Math.sin(k * 2.3 + t0), vz = 0.7 * Math.cos(k * 1.7 + t0), vy = 2.3 + 0.6 * hh(k, t0), y = BISH6[1] + 1.25 + vy * t - 4.9 * t * t; if (y < 0.35 || t > 1.2) continue;
          out.fx.push({ key: "coin", cw: 64, ch: 64, draw: coinDraw, x: BISH6[0] + vx * t, y, z: BISH6[2] + vz * t, w: 0.075, h: 0.075, rot: t * 9 + k }); } }
      if (f < HEAP_ON) { const at: V3 = [gx + 0.15, 0.02, gz + hw + 0.85]; // he leaves while the lens looks into the pit (s2: he blocked the move to the heap)
        P(priest(1), "prG", 141, at[0], at[1], at[2], { expr: "grin", arms: { l: REST_L, r: { e: [0.36, 0.3], h: [0.5, 0.42], hold: "censer" } } }, cheat(cam, at, [gx, 0, gz], 0.8)); }
      // the chief lies in the open coffin, feet toward the lens end; shown only while the lens looks steeply down into the pit
      // (from lower, a lying card stands up out of the grave: LESSONS 10)
      // e2: lying flat in the coffin for the whole shot (head toward the far end, +x), on his gold
      out.fx.push({ key: "chiefFlat", cw: 360, ch: 600, draw: chiefFlat, x: gx + 0.05, y: -PIT.d + 0.24, z: gz, w: 0.98, h: 1.63, flat: true, rot: -Math.PI / 2 });
      // "buries": clods of earth tumble off the mound's edge into the pit and onto the coffin
      for (let k = 0; k < 8; k++) { const t0 = W.buries - 6 + k * 3, a = (f - t0) / 13; if (a < 0) continue;
        const x = gx - 0.95 + k * 0.27, z = gz - hw - 0.2 + Math.min(1, a) * 0.5 + 0.05 * Math.sin(k * 3.1);
        if (a <= 1) out.fx.push({ key: "clod", cw: 64, ch: 64, draw: clodDraw, x, y: 0.12 - (PIT.d - 0.62) * a * a, z, w: 0.14, h: 0.12, rot: k + a * 4 });
        else if (a < 2.2) puff(out, x, -PIT.d + 0.55, z, (a - 1) / 1.2, 0.35); }
      // "rich": the coins round him twinkle; the heap glitters, then melts into sparks that rise and fade
      if (f >= 684 && f < 712) for (let k = 0; k < 7; k++) { const a = (f - 684 - k * 2) / 14; if (a < 0 || a > 1) continue;
        const w = 0.2 * Math.sin(Math.PI * a); out.fx.push({ key: "glint", cw: 128, ch: 128, draw: glintDraw, x: gx - 0.7 + k * 0.24, y: -PIT.d + 0.42, z: gz + Math.sin(k * 2.3) * 0.25, w, h: w, soft: true }); }
      if (f >= HEAP_ON) for (let k = 0; k < 9; k++) { const a = ((f - HEAP_ON + k * 5) % 20) / 20, th = k * 2.4, fade = 1 - smooth((f - HEAP_GO) / 10);
        const w = 0.17 * Math.sin(Math.PI * a) * fade; if (w > 0.01) out.fx.push({ key: "glint", cw: 128, ch: 128, draw: glintDraw, x: HEAP[0] + 0.62 * Math.cos(th), y: 0.25 + 0.3 * ((k * 0.37) % 1), z: HEAP[2] + 0.62 * Math.sin(th), w, h: w, soft: true }); }
      if (f >= HEAP_GO) for (let k = 0; k < 16; k++) { const a = (f - HEAP_GO - (k % 8)) / 16; if (a < 0 || a > 1) continue; const th = k * 1.7;
        const w = 0.2 * (1 - a) * Math.min(1, a * 5); out.fx.push({ key: "glint", cw: 128, ch: 128, draw: glintDraw, x: HEAP[0] + 0.55 * Math.cos(th) * (1 - 0.4 * a), y: 0.2 + 1.7 * a, z: HEAP[2] + 0.55 * Math.sin(th) * (1 - 0.4 * a), w, h: w, soft: true }); }
      break;
    }
    case 7: { // F2 scene E1 (user: "that gold suddenly vanishes and becomes the rest of the priests who are actually nudging him and
      // shaking him in shoulder to wake him up"): same framing as the heap; the bishop dozes on a bench with his dream grin, two
      // priests shake him by the shoulders, three more crowd behind, all talking at once; he jolts awake (770), then grins
      const [bx, by, bz] = BISH7, rt = cam.right, lx = cam.pos.x - bx, lz = cam.pos.z - bz, ll = Math.hypot(lx, lz) || 1, fwx = lx / ll, fwz = lz / ll;
      // e3 (user: "increase the length of the priest waking him up"): 750-812. Nudges first (754-768, gentle), then real shaking
      // (768-790), he jolts awake @790, blinks round in shock, then grins at what they are telling him (@800)
      const nudge = f >= 754 && f < 768 ? 0.45 * Math.sin((f - 754) * 0.45) : 0;
      const sh = nudge || (f >= 768 && f < 792 ? ((f >> 1) % 2 ? 1 : -1) * (1 - smooth((f - 784) / 8)) : 0), jx = bx + rt.x * 0.03 * sh, jz = bz + rt.z * 0.03 * sh, woke = f >= 790;
      const g = f - 790;
      P(BISHOP, "bishopW", 149, jx, by, jz, { expr: !woke ? "smile_closed" : f < 800 ? "shock" : "grin", mode: "sit", seat: SEAT_W, arms: CLASP, tilt: 3 * sh, headTilt: woke ? 0 : 9,
        headUp: g >= 0 && g < 10 ? 0.07 * (1 - g / 10) : 0, look: woke && f < 800 ? (((f - 790) >> 2) % 2 ? 0.7 : -0.7) : 0, swaps: [790 / FPS, 800 / FPS] }, toLens(cam, bx, bz));
      const shoulder = (sd: number): V3 => [jx + rt.x * 0.19 * sd, by + 1.08, jz + rt.z * 0.19 * sd];
      ([[1, 0.8], [-1, 0.84]] as const).forEach(([sd, d], k) => { // the shakers stand at his sides, a little nearer the lens (their hands over his shoulders)
        const x = bx + rt.x * d * sd + fwx * 0.14, z = bz + rt.z * d * sd + fwz * 0.14, [hx, hy] = toCard(cam, [x, by, z], shoulder(sd));
        const hand: ArmPose = { e: [0, 0], h: [hx, hy], abs: true, front: true, hold: "palm", len: 1.0 };
        P(CASSOCKED(20 + k), `pw${k}`, 150 + k, x + rt.x * 0.015 * sh, by, z + rt.z * 0.015 * sh, { expr: k ? "yell" : "beg", arms: hx < 300 ? { l: hand, r: REST_R } : { r: hand, l: REST_L }, talk: 1 + (((f + k * 3) >> 2) % 3), tilt: 2 * sh }, cheat(cam, [x, by, z], [bx, by, bz], 0.9)); });
      ([[1.5, -0.9, "yell"], [-1.55, -0.8, "grin"], [0.35, -1.45, "beg"]] as const).forEach(([d, back, ex], k) => {
        const x = bx + rt.x * d + fwx * back, z = bz + rt.z * d + fwz * back, hop = Math.max(0, Math.sin((f + k * 7) / 4)) * 0.05;
        P(CASSOCKED(23 + k), `pw${k + 2}`, 152 + k, x, by + hop, z, { expr: ex as Expr, arms: k === 0 ? { l: REST_L, r: POINT_R(0.8, -0.35) } : k === 1 ? HANDS_UP : CLASP, talk: 1 + (((f + k * 5) >> 2) % 3), tilt: 4 * Math.sin((f + k * 5) / 6) }, cheat(cam, [x, by, z], [bx, by, bz], 0.8)); });
      break;
    }
    case 13: { // G0 scene E3 (user: the robing "looks weird and boring ... add some dynamism ... way too static"): the three in
      // front fling their bunched robes up and the robes drop over their heads (left, right, centre); twenty more behind them in
      // waves; each lands it with a little hop and arms out, then they all march at the lens (gait), the lens backing away
      const walkGait = gait(robeWalkD, ROBE_WALK - 2, f, "march", 0.042, 0), w = robeWalkD(f);
      const one = (o: Outfit, key: string, i: number, x: number, z: number, t0: number) => {
        const k = robeToss(f, t0), g = f - (t0 + ROBE_FLY), hop = g >= 0 && g < 9 ? 0.09 * Math.sin((Math.PI * g) / 9) : 0, flinging = k < 0 || (f >= t0 && f < t0 + ROBE_FLY);
        const gw = gait(robeWalkD, ROBE_WALK - 2, f, "march", 0.042, hh(i, 21)), walking = w > 0.01;
        P(o, key, i, x, FLOOR_C + hop, z + w, { expr: f < t0 ? "smile_closed" : g < 0 ? "shock" : "grin", robe: k,
          arms: flinging ? HANDS_UP : g >= 0 && g < 10 ? HANDS_UP : k >= 1 ? CLASP : undefined, crouch: g >= 0 && g < 6 ? 0.3 * Math.sin((Math.PI * g) / 6) : f >= t0 - 4 && f < t0 ? 0.2 : 0,
          mode: walking ? gw.mode : "stand", phase: gw.phase, stride: gw.stride, swaps: [t0 / FPS, (t0 + ROBE_FLY) / FPS] }, [0, 1]); };
      for (let fi = 0; fi < 3; fi++) one(priest(fi), `p${fi}`, 300 + fi, ROBE_ROW[0] + P_FILES[fi], ROBE_ROW[2], ROBE_TOSS[fi]);
      ROBE_CROWD.forEach(([x, , z], j) => { const r2 = Math.floor(j / 5), c = j % 5; one(priest(3 + j), `pc${j}`, 330 + j, x, z, 822 + r2 * 5 + Math.abs(c - 2) * 3 + Math.round(hh(j, 9) * 3)); });
      void walkGait;
      windLeaves([ROBE_ROW[0] - 8, ROBE_ROW[0] + 8, ROBE_ROW[2] - 8, ROBE_ROW[2] + 10], 14);
      break;
    }
    case 8: { // G0 scene E1 (user: "show them wearing their uniforms offset each person wearing time.. but keep them centered"):
      // three priests in front of the church pull their gold robes over their heads one after another (left, right, centre);
      // more behind them; the match cut on "marched" hands the same three to the gate take as its front row
      if (f >= 850) { if (f < 1131) windLeaves([-4, 16, 26, 54], 22); gateTake(out, cam, f, P, G); break; } // e3: wind + leaves over the road (the lift looked still)
      for (let row = 0; row < 1; row++) for (let fi = 0; fi < 3; fi++) { // s1: only the three (more robing rows behind split the eye)
        const i = row * 3 + fi, x = ROBE_ROW[0] + P_FILES[fi] + (row ? 0.25 * Math.sin(i * 2.1) : 0), z = ROBE_ROW[2] - row * 1.25, t0 = row ? 826 + fi * 6 + row * 4 : ROBE_AT[fi];
        const r = glide((f - t0) / ROBE_LEN), g = f - (t0 + ROBE_LEN);
        P(priest(i), `p${i}`, 300 + i, x, FLOOR_C, z, { expr: r < 1 ? "smile_closed" : "smile", robe: r, arms: r >= 1 ? CLASP : undefined, headUp: g >= 0 && g < 8 ? 0.05 * (1 - g / 8) : 0, swaps: [(t0 + ROBE_LEN) / FPS] }, [0, 1]);
      }
      void ROBE_LEN;
      break;
    }
    default: { // 8-12: the one gate take
      if (id === 15) windLeaves([-4, 16, 26, 54], 22); // v9: the road part is its own shot id now (wind + leaves as in shot 8)
      gateTake(out, cam, f, P, G);
      break;
    }
  }
  // ---- atmosphere ----
  if (s.light === "day" || s.light === "golden") for (let k = 0; k < 6; k++) { // birds wheeling high over the scene, wings on a 6 f beat
    const a = t * 0.18 + k * 1.05, R = 14 + (k % 3) * 5, flap = (Math.floor(f / 3) + k) % 2;
    mark(out, `bird${flap}`, 128, 64, (pp) => birdDraw(pp, flap), look[0] + Math.cos(a) * R, look[1] + 11 + (k % 3) * 3 + Math.sin(t + k) * 0.6, look[2] + Math.sin(a) * R * 0.6 - 6, 0.55, 0.28);
  }
  if (s.light === "day") for (const [ax, az, n] of MOTE_SPOTS) {
    if (cam.pos.distanceTo(tmp.set(ax, 1.5 + gY(ax, az), az)) > 22) continue;
    for (let k = 0; k < n; k++) {
      const x = ax + (hh(k + ax, 11) - 0.5) * 12 + 0.35 * Math.sin(t * 0.4 + k * 1.7), z = az + (hh(k + az, 12) - 0.5) * 12 + 0.3 * Math.cos(t * 0.33 + k);
      const y = gY(x, z) + 0.3 + hh(k, 13) * 3.2 + 0.18 * Math.sin(t * 0.6 + k * 2.3), sz = 0.03 + 0.035 * hh(k, 14);
      out.fx.push({ key: "mote", cw: 32, ch: 32, draw: glowDraw, x, y, z, w: sz, h: sz, soft: true });
    }
  }
  // r5 (user: "more dramatic elementals and environmental scene effects, also keylights and dynamic atmospheric elements with ray tracing
  // like the wife video"): flickering lanterns at the gate by day (warm keys + floor pools in the shaded passage), a rolling dust cloud
  // behind the charging army, grit shaken off the vault by the horns, leaves on the town wind, the burst's dust ring + cloud
  if (s.light === "day" && s.place === "gate" && f >= 850) {
    const gy0 = (x: number, z: number) => (Math.abs(x) < 34 && z < 30 && z > -40 ? 0 : gY(x, z));
    for (const [x, y, z] of LANTERNS) if (Math.abs(x) < 9 && z > 14 && z < 25 && cam.pos.distanceTo(tmp.set(x, y, z)) > 1.8) {
      const fl = 1 + 0.1 * Math.sin(f * 1.9 + x * 3.1) + 0.05 * Math.sin(f * 4.3 + z);
      out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y, z, w: 1.15 * fl, h: 1.15 * fl, soft: true });
      out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: gy0(x, z) + 0.03, z, w: 3.2 * fl, h: 3.2 * fl, flat: true, soft: true });
    }
    if ((f >= 1340 && f < 1450) || (f >= BURST && f < 1770)) for (let k = 0; k < ARMY_N; k += 3) {
      const a = armyAt(k, f); if (a.mode !== "run" || a.p[2] > 70 || a.p[2] < -12) continue;
      const [x, y, z] = a.p; // the cloud trails behind them (+z: they run toward -z)
      for (let j = 0; j < 2; j++) {
        const u = ((f + k * 7 + j * 12) % 24) / 24, px = x + 0.5 * Math.sin(k * 1.3 + j * 2), pz = z + 0.6 + u * 1.6;
        if (cam.pos.distanceTo(tmp.set(px, y + 0.5, pz)) < 2.6) continue;
        puff(out, px, Math.max(y, gy0(px, pz)) - 0.12, pz, u, 1.0 + 0.45 * j);
      }
    }
    if (f >= W.blew && f < 1404) for (let i = 0; i < 28; i++) { // grit sifting down from the passage vault while the horns sound
      const life = 42, age = ((f - W.blew + i * 9) % life) / life; if (f - W.blew < age * life) continue;
      const x = (hh(i, 31) - 0.5) * 3.6 + 0.12 * Math.sin(age * 9 + i), z = 16.8 + hh(i, 32) * 6.6, y = 5.3 - age * 5.0;
      if (cam.pos.distanceTo(tmp.set(x, y, z)) < 1.2) continue;
      out.fx.push({ key: "mote", cw: 32, ch: 32, draw: glowDraw, x, y, z, w: 0.04, h: 0.04, soft: true });
    }
    if (f >= 1131) windLeaves([-4, 4, -10, 20], 14);
    if (f >= BURST && f < BURST + 30) { const tt = (f - BURST) / 30;
      for (let i = 0; i < 9; i++) { const u = clamp01(tt * 1.2 - (i % 3) * 0.06); puff(out, (i - 4) * 0.6, 0.05 + 0.3 * (i % 2), 16.9 - u * 2.4 - (i % 3) * 0.35, u, 1.5 + 0.35 * (i % 3)); }
    }
  }
  if (s.light === "night") for (const [x, y, z] of LANTERNS) torchGlow(out, x, y, z, f, Math.round(x * 3));
  void BRAZIERS; void CANDLES; void GLINTS; void FIRES; void NOTE_KEYS;
  return out;
};

/** H1: the joker stands on the right of the inner mouth, the laughers either side of it (inside the town) */
// s1: the street is 6.8 m wide and its houses start ~1.2 m in front of the gatehouse; s2: the open leaves stand 1.1 m out of the
// mouth and hid anyone beside them, so the guards stand just in front of the leaves' ends, the banner bearers step into the strip
// v3 (user on v2: the laughers' "positions are also pretty weird and broken", two Vikings "on top of each other"): the joker's
// group of three stands right of the inner mouth in a loose arc ~0.9 m apart (ref 07 f194: guards side by side, leaning in), two
// more guards left of the mouth; the street there is 6.8 m wide, houses from x +-3.4, the open leaves end at z 15.4
const JOKER: [number, number] = [2.1, 13.9]; /* v10: fully outside the high gateway shot */ // v9: alone right of the mouth (the buddy was always half behind him) // v5: at 1.6 his head poked into the corner of the high gateway shot
const LAUGHERS: [number, number][] = [[-2.45, 15.1], [-3.28, 14.98]]; /* v11: two left of the mouth, past the house corner (no ivy, clear of the front bearers) */ /* v11: side by side ACROSS the laugh lens view (in depth they hid each other) */ /* v10: the third man out of the ivy on the wall */ /* v9: the laugh group, left of the mouth, an arc facing the laugh lens */ /* v8: A whole in the joke shot, B outside it (was cut at the edge) */ /* s13b: 3.05/14.1 stood in a door pot */ // s13: 2.65/14.95 sat behind the joker in the joke shot
/** shots 8-12: the procession, the joke, the coffin down, the trumpets + the army, the bar + the doors, the priests run */
const gateTake = (out: Stage, cam: CamInfo, f: number, P: PFn, G: (x: number, z: number) => number) => {
  const c = coffinAt(f), cz = c.z, yaw = c.yaw, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const stepDust = (x: number, z: number, k: number) => { const u = ((f + k * 5) % 15) / 15; puff(out, x + 0.12 * Math.sin(k * 2.1), G(x, z) - 0.17, z + 0.15, u, 0.42); };
  void TR_Y;
  const rot = (dx: number, dz: number): [number, number] => [dx * cy + dz * sy, -dx * sy + dz * cy];
  // scene I1: the horn line walk (hops over the coffin) and the charge into the street are gone (user: "teleporting, going through each
  // other"): every Viking blows where he stands; the bier bearers take their door posts while the lens is outside with the army
  /** the horn timing of Viking k (bier 0-3, canopy 4-7, banners 8-9): staggered 4 f, the first one 3 f before "blew" */
  const hornF = (k: number) => W.blew - 3 + k * 4 + (k >= 4 ? 4 : 0), HORN_END = 1402;
  const blowing = (k: number) => f >= hornF(k) && f < HORN_END;
  const blowOp = (k: number): Opt => ({ expr: "puff", arms: BLOW("horn"), swaps: [hornF(k) / FPS], headUp: 0.03 * Math.sin((f + k * 2) / 3), tilt: -3 + 2 * Math.sin((f + k * 5) / 9) });
  const lifted = f >= 920 && f < 1240, carrying = f >= 936 && f < 1252, mWalk = Math.max(0, C_REST - coffinZ(f));
  const priestDist = (g: number) => (g >= SKIP ? 100 + priestRun(g) : marchD(g) + walkD(g, P_BACK, 10) + 6.6 * smooth((g - 1252) / 110)); /* H1: the jump at SKIP sits inside the whip blur */
  const bierDist = (g: number) => Math.abs(C_REST - coffinZ(g)), canDist = (g: number) => Math.abs(CAN_REST - canopyAt(g).z);
  // ---- the priests (33 rows x 3 files) ----
  for (let row = 0; row < P_ROWS; row++) for (let fi = 0; fi < 3; fi++) {
    const i = row * 3 + fi, base = priestZ(row, f);
    let z = base + 0.15 * Math.sin(i * 1.3), x = pathX(z) + P_FILES[fi] + 0.12 * Math.sin(i * 2.7); // scene E1: on the road (it bends past z 30)
    if (z > 50 || z < -22) continue;
    const dir = priestDir(row, f), marching = (f >= 856 && f < 1024) || (f >= P_BACK && f < 1352), kpanic = smooth((f - W.priests + 4 - (i % 7)) / 10);
    const gp = gait(priestDist, MATCH_CUT - 2, f, "march", 0.045, hh(i, 21)); void marching; // e2: own step offsets, short steps into the halt + out of it
    let op: Opt = { expr: "smile_closed", mode: gp.mode, phase: gp.phase, stride: gp.stride };
    const cross = fi === 0 || (fi === 2 && row % 3 === 0), cens = fi === 2 && row % 3 === 1;
    op.arms = cross ? CROSS_HI(smooth((f - W.crosses - row * 1.0) / 10)) : cens ? CENSER_R(Math.sin((f + i * 5) / 7)) : CLASP;
    if (f >= W.singing - 3 && f < W.hey) { op.expr = "smile"; op.talk = 1 + ((f + i * 3) >> 2) % 3; if (i % 5 === 0 && f % 24 < 18) { const k = (Math.floor((f + i) / 24) + i) % 3; out.fx.push({ key: `note${k}`, cw: 96, ch: 96, draw: (p) => fxNote(p, k), x, y: 2.35 + ((f % 24) / 24) * 0.7, z, w: 0.3, h: 0.3 }); } }
    if (f >= W.army && f < W.priests - 4) { op.expr = i % 2 ? "shock" : "nervous"; op.swaps = [(W.army + (i % 5)) / FPS]; }
    void kpanic;
    if (f >= BURST) { // r4 K: gape at the burst -> whirl in a ripple on "fought" -> stampede to the church door -> the pile at the door
      const wh = FLEE + row * 1.1 + (fi === 1 ? 1 : 0) + Math.round(hh(i, 5) * 2), slot = PILE[(P_ROWS - 1 - row) * 3 + fi];
      const x0 = x, z0 = z, L = Math.hypot(slot[0] - x0, slot[1] - z0) || 1, ux = (slot[0] - x0) / L, uz = (slot[1] - z0) / L;
      const v = 0.13 + 0.025 * hh(i, 9), t = f - wh - 3, dRun = t <= 0 ? 0 : t < 6 ? (v * t * t) / 12 : v * (t - 3);
      const d = L * (1 - Math.exp(-dRun / L * 1.6)) / (1 - Math.exp(-1.6)), arrived = dRun > L * 1.15; // eases into the slot (no dead stop)
      const lead = row >= P_ROWS - 3, run = t > 0 && !arrived;
      // the leaders fight to be first: they weave into each other, elbow + yank, and keep trading the lead
      const fight = lead && run ? Math.sin((f + i * 9) / 6) : 0;
      x = x0 + ux * Math.min(d, L) - uz * 0.32 * fight; z = z0 + uz * Math.min(d, L) + ux * 0.32 * fight + (lead && run ? 0.45 * Math.sin((f + i * 13) / 11) : 0);
      const turn = f < wh ? 0 : smooth((f - wh) / 5); // 0 = facing the gate (+z), 1 = facing the run
      const th = Math.PI * turn, gate: [number, number] = [0, 1], hdK: [number, number] = turn < 1 ? [Math.sin(th) * 1.0 + gate[0] * Math.cos(th), Math.cos(th)] : run ? [ux, uz] : [DOOR[0] - x, DOOR[1] - z];
      const gape = f < wh, jj = Math.floor((f + i * 5) / 5); let y0K = 0;
      if (gape) op = { expr: i % 3 ? "shock" : "nervous", arms: i % 2 ? HANDS_UP : op.arms, headUp: 0.05 * spring(f - BURST - (i % 5), 9), swaps: [(BURST + 2 + (i % 4)) / FPS] };
      else if (run) op = { expr: (["yell", "shock", "angry"] as Expr[])[(i + (lead ? jj : 0)) % 3], mode: "run", phase: phaseOf(d * 1.25 + hh(i, 3), "run"), stride: 0.8,
        arms: lead ? SHOVE(fight > 0 ? 1 : -1) : i % 2 ? HANDS_UP : ARMS_UP, tilt: lead ? 7 * fight : 3 * Math.sin((f + i) / 4), swaps: [wh / FPS] };
      else { // the pile at the door: it heaves (everyone shoving sideways, short steps in place) and presses toward the door
        const sw = smooth((dRun - L * 1.15) / 0.8); x += sw * 0.2 * Math.sin((f + i * 7) / 3.5); z += sw * (0.13 * Math.sin((f + i * 5) / 4.3) - 0.3 * smooth((f - 1795) / 30));
        op = { expr: (["yell", "angry", "pained"] as Expr[])[(jj + i) % 3], mode: "march", phase: phaseOf((f + i * 4) * 0.02, "march"), stride: 0.35, arms: SHOVE((jj + i) % 2 ? 1 : -1), tilt: 13 * Math.sin(jj * 1.7 + i), crouch: 0.15 + 0.12 * Math.sin(jj + i),
          headUp: 0.04 * Math.sin((f + i * 3) / 2.2), swaps: [(wh + 3 + L / v) / FPS] };
      }
      // on "first": the priest behind the front three scrambles up onto their shoulders, reaching for the door
      if (slot === PILE[4] && f >= W.first - 10) { const u = smooth((f - W.first + 10) / 9); y0K = 0.8 * u + 0.3 * Math.sin(Math.PI * u); z -= 0.5 * u; // s4: on their shoulders (1.05 floated him above the pile)
        op = { expr: "yell", mode: u < 1 ? "run" : "stand", phase: phaseOf((f - W.first) * 0.06, "run"), arms: ARMS_UP, crouch: 0.6 * u, tilt: 6 * Math.sin(f / 2), swaps: [(W.first - 10) / FPS], noBlob: u > 0.2 }; }
      if (run && (f + i * 3) % 6 === 0) puff(out, x, 0, z + 0.2, 0.25, 0.4); // dust off their heels
      P(priest(i), `p${i}`, 300 + i, x, G(x, z) + stepY(x, z) + y0K, z, op, hdK);
      continue;
    }
    // the about-turn swings through the side facing the hymn lens (+x), along the road's bend (no 1-frame flip)
    const sl = pathSlope(z), th = (Math.PI * (1 - dir)) / 2, hd: [number, number] = [Math.sin(th) + sl * Math.cos(th), Math.cos(th)];
    P(priest(i), `p${i}`, 300 + i, x, G(x, z), z, op, hd);
  }
  // ---- the bier: 4 pole bearers (dip + lift, carry, set it down across the doorway), 4 canopy bearers, 2 banners ----
  const coffinShow = true;
  // scene E1 (user: "the vikings lifting the coffin has serious clipping and natural looking issues"): the hook's grip (LESSONS 12):
  // 0.24 m outside the poles in the bier's own frame (it turns with the road), the pole-side hand pinned to the pole (abs), the
  // lens-side bearers pulled toward the lens; crouched with their hands on the poles while it rests on the trestles, a deeper
  // dip before the lift (anticipation), then up with the bier, 1-2 f apart
  /** J (user: "some of his men block the gate ... camera focus on them only"): the bier bearers at their door posts. 0/1 stand between the
   *  half-shut leaves bracing them open (side push, facing out at the leaf); 2/3 behind the coffin ram the iron bars in (1514 / 1542),
   *  hands pinned to the bar, a lunge with steps as it slides, then they hold it */
  const doorMan = (k: number, j = k) => {
    const [jx, jz, sd] = J_BEAR[j];
    if (j < 2) {
      const a = leafAt(11, f, sd), nx = sd > 0 ? -Math.cos(a) : Math.cos(a), nz = Math.sin(a), strain = f >= W.threw - 4;
      const shove = strain ? 0.75 + 0.25 * Math.abs(Math.sin((f + k * 3) * 0.45)) : 0.62 + 0.04 * Math.sin((f + k * 7) * 0.2);
      P(viking(k * 2 + 1), `vb${k}`, 200 + k, jx, G(jx, jz), jz, { expr: strain ? "pained" : "grin", forceSide: true, side: { mode: "push", pose: shove, phase: strain ? 0.1 * Math.sin(f * 0.3 + k) : 0, expr: strain ? "pained" : "grin" }, swaps: [(W.threw - 4) / FPS] }, [-nx, -nz]); // v1b: [n] turned them in to face each other (the guards' convention: they push toward +n with [-n])
      return;
    }
    const bk = barAt(f, sd).k, sl = 1.6 * (1 - bk), hx0 = sd * (GATE_W / 2 - 0.17);
    const A: V3 = [sd * 0.25, 0.05, GATE_COFFIN[2] + 1.55 + sl], C: V3 = [hx0 - sd * Math.sin(LEAF_JAM) * 1.5, 2.2, DOOR_Z - Math.cos(LEAF_JAM) * 1.5 + sl];
    const on = (t: number): V3 => [A[0] + (C[0] - A[0]) * t, A[1] + (C[1] - A[1]) * t, A[2] + (C[2] - A[2]) * t];
    const z = jz + 0.9 * sl, ramming = bk > 0.01 && bk < 0.99, pos: V3 = [jx, G(jx, z), z];
    const g1 = toCard(cam, pos, on(0.12)), g2 = toCard(cam, pos, on(0.24));
    const gp = (h: [number, number]): ArmPose => ({ e: [0, 0], h, abs: true, front: true, hold: "fist", len: 1.0 });
    const arms: FrontOpts["arms"] = g1[0] < g2[0] ? { l: gp(g1), r: gp(g2) } : { l: gp(g2), r: gp(g1) };
    P(viking(k * 2 + 1), `vb${k}`, 200 + k, jx, G(jx, z), z, { expr: ramming ? "yell" : f >= (sd < 0 ? 1526 : 1554) ? "grin" : "stern", arms, crouch: 0.7, mode: ramming ? "march" : "stand", phase: phaseOf(1.45 - 0.9 * sl, "march"), swaps: [(sd < 0 ? 1514 : 1542) / FPS, (sd < 0 ? 1526 : 1554) / FPS] }, toLens(cam, jx, z));
  };
  /** r3 (user: "teleportation from the people of vikings"): the bier bearers after the horns, every move on screen: a step to the
   *  coffin's ends (clear of the army's two files), cheering when Harald lands, gripping the poles and turning the coffin across on
   *  "set ... across" (TURN, they ride the turning bier frame), a walk to their door posts (each pair to its own side), the leaves /
   *  bars (doorMan), then they pour into the street with the burst */
  const POST = [2, 0, 3, 1];
  const bearerJ = (k: number, dx: number, dz: number) => {
    const j = POST[k], sx = Math.sign(dx), sz = Math.sign(dz), who = viking(k * 2 + 1), key = `vb${k}`, id = 200 + k;
    // s1: the front pair waits beside the back half (at the front end it stood between the hero lens and Harald); all four grip the poles
    // near the box (+-0.75 along it): the turn's sweep stays inside the 4.2 m passage
    const setF: [number, number] = dz < 0 ? [dx + sx * 0.25, -2.4] : [dx, dz], endF: [number, number] = dz < 0 ? [sx * 0.95, 1.25] : [sx * 0.45, 2.45], gripF: [number, number] = [sx * 0.95, sz * 0.75];
    const wAt = (l: [number, number]): V3 => { const [ox, oz] = rot(l[0], l[1]); return [c.x + ox, 0, cz + oz]; };
    const grip = (pos: V3, lz: number): FrontOpts["arms"] => {
      const [pox, poz] = rot(sx * POLE_X, lz), poleW: V3 = [c.x + pox, c.y + 0.12, cz + poz], [hx, hy] = toCard(cam, pos, poleW);
      const g: ArmPose = { e: [0, 0], h: [hx, hy], abs: true, front: true, hold: "fist", len: 1.0 };
      return hx < 300 ? { l: g, r: REST_R } : { r: g, l: REST_L };
    };
    const [jx, jz] = J_BEAR[j];
    if (f >= BURST) { // the burst: with the army into the street (the back pair vaults the coffin)
      const t = Math.max(0, f - BURST - 3 - k), run = t < 5 ? (0.3 * t * t) / 10 : 0.3 * (t - 2.5), stop = 7.0 + 0.5 * k, z = stop + Math.max(0, jz - run - stop) * smooth((jz - run - stop) / 0.8 + 0.5);
      const hop = z > 17.0 && z < 19.5 ? 0.85 * Math.sin((Math.PI * (19.5 - z)) / 2.5) : 0, x = jx * 1.5, moving = jz - run > stop + 0.3;
      P(who, key, id, x, hop, z, { expr: "yell", arms: ARMS_UP, mode: moving ? "run" : "stand", phase: phaseOf(run + k * 0.3, "run"), swaps: [BURST / FPS] }, moving ? [0, -1] : toLens(cam, x, z));
      return;
    }
    if (f >= TURN.b + 14) { doorMan(k, j); return; }
    let pos: V3, op: Opt;
    if (f < HORN_END + 14) { // a step to the coffin's end
      const u = smooth((f - HORN_END) / 14), a = wAt(setF), b = wAt(endF); pos = L3v(a, b, u);
      op = { expr: "grin", arms: sx > 0 ? LOW_L : LOW_R, mode: u > 0.02 && u < 0.98 ? "stroll" : "stand", phase: phaseOf(u * 1.4 + k * 0.3, "stroll") };
    } else if (f < TURN.a - 10) { // waiting behind / beside Harald; cheering as he lands on the coffin
      pos = wAt(endF); const cheer = f >= HERO.land - 1 + k && f < HERO.off + 6;
      op = cheer ? { expr: "laugh", arms: ARMS_UP, mode: "stand", headUp: 0.03 * Math.sin((f + k * 3) / 2.5), swaps: [(HERO.land - 1 + k) / FPS] } : { expr: "grin", arms: sx > 0 ? LOW_L : LOW_R, mode: "stand" };
    } else if (f < TURN.b) { // grip (step in along the pole + crouch), then ride the turning bier frame
      const u = smooth((f - (TURN.a - 10)) / 10), lz = lerp(endF[1], gripF[1], u), lx = lerp(endF[0], gripF[0], u); pos = wAt([lx, lz]);
      op = { expr: f >= TURN.a ? "pained" : "stern", arms: grip(pos, lz), crouch: f < TURN.a ? 0.5 * u : 0.35, mode: f >= TURN.a || (u > 0.02 && u < 0.98) ? "stroll" : "stand", phase: phaseOf(((f - TURN.a) / (TURN.b - TURN.a)) * 2.4 + k * 0.4, "stroll"), swaps: [TURN.a / FPS] };
    } else { // a short walk to the door post
      const u = smooth((f - TURN.b) / 14), a = wAt(gripF), b: V3 = [jx, 0, jz]; pos = L3v(a, b, u);
      op = { expr: "grin", mode: u < 0.98 ? "stroll" : "stand", phase: phaseOf(u * Math.hypot(b[0] - a[0], b[2] - a[2]) + k * 0.3, "stroll"), arms: sx > 0 ? LOW_L : LOW_R };
    }
    P(who, key, id, pos[0], G(pos[0], pos[2]), pos[2], op, toLens(cam, pos[0], pos[2], 0.5));
  };
  if (coffinShow) BEAR.forEach(([dx, dz], k) => {
    const off = (dz < 0 ? 1 : 0) * smooth((f - SET_DOWN.rel - 4) / 14), dzT = dz < 0 && f >= SKIP ? -2.2 : dz, [ox, oz] = rot(dx + Math.sign(dx) * 0.25 * off, dzT - 0.2 * off), /* v10: in the town the front pair stands just beyond the pole ends (the pole end crossed his hip) */ /* v9: the front pair steps out + forward off the pole ends; the back pair stays (it stacked behind them) */ sR = dx < 0 ? 1 : -1, /* v5: a step out, off the poles on the ground */ /* v3: no squeeze (user: "sliding to the position and the clipping") */ x = c.x + ox, z = cz + oz, hy = 0;
    const lk = f - 920 - (k % 2) - (k >> 1), dip = f < 920 ? 0.55 + 0.3 * smooth((f - 908) / 10) : f < SET_DOWN.a ? 0.85 * (1 - smooth(lk / 9)) : f < SET_DOWN.rel ? 2 * clamp01((BIER_H - c.y) / (BIER_H - SET_DOWN.low)) : 2 * (1 - smooth((f - SET_DOWN.rel - 2) / 12)); /* v11: a real squat (crouch 2) */ /* v9: a deep crouch with the poles to knee height, then up */
    const [pox, poz] = rot(Math.sign(dx) * POLE_X, dz), poleW: V3 = [c.x + pox, G(c.x, cz) - 0.02 + c.y + 0.09, cz + poz];
    const [hx, hh] = toCard(cam, [x, G(x, z), z], poleW), grip: ArmPose = { e: [0, 0], h: [hx, hh], abs: true, front: true, hold: "fist", len: 1.0 };
    const gripArms: FrontOpts["arms"] = hx < 300 ? { l: grip, r: REST_R } : { r: grip, l: REST_L };
    const lensSide = cam.pos.distanceTo(tmp.set(x, 1.2, z)) < cam.pos.distanceTo(tmp.set(c.x, 1.2, cz));
    const gb = f < 1252 ? gait(bierDist, 930, f, "march", 0.045, [0, 0.55, 0.3, 0.8][k]) : { mode: (carrying ? "march" : "stand") as Opt["mode"], phase: phaseOf(mWalk + [0, 0.71, 0.38, 1.02][k], "march"), stride: 1 };
    let op: Opt = { expr: f >= 914 && f < 936 ? "pained" : f < 1000 ? "sad" : "stern", arms: f < SET_DOWN.rel ? gripArms : sR > 0 ? LOW_R : LOW_L, crouch: dip, mode: gb.mode, phase: gb.phase, stride: gb.stride,
      pull: f < SET_DOWN.rel && lensSide ? 1.3 : 0, swaps: [914 / FPS, 936 / FPS], tilt: f < 912 ? 2.5 * Math.sin(f / 9 + k * 1.7) : 0, headTilt: f < 912 ? 6 * Math.sin(f / 13 + k * 2.3) : 0 };
    if (carrying && f < 1131) stepDust(x, z, k);
    if (off > 0.004 && off < 0.996) { op.mode = "stroll"; op.phase = phaseOf(off * 0.5, "stroll"); } // v5: the step out has feet
    if (blowing(k)) op = blowOp(k);
    if (f >= HORN_END) { bearerJ(k, dx, dz); return; } // r3: every move after the horns on screen (no jump to the door posts)
    P(viking(k * 2 + 1), `vb${k}`, 200 + k, x, G(x, z) + hy, z, op, f < 1330 ? [-pathSlope(z), -1] : toLens(cam, x, z, 0.5)); /* v3: no facing pop at the set-down */
  });
  const can = canopyAt(f);
  // scene E1: the canopy waits up the road with its four bearers (outside its poles, the bier passes between them), moves off
  // as the coffin comes under it (story.ts canopyAt) and turns with the road; the pole hand is pinned to its pole
  const cyw = can.yaw ?? 0, ccs = Math.cos(cyw), csn = Math.sin(cyw), canWalk = Math.max(0, CAN_REST - can.z);
  const HOLD = PLANT.b + PLANT.len + 2; // H1: the canopy bearers keep their hands on the poles until both pairs are planted
  CAN_BEAR.forEach((_, k) => { const [dx, dz] = canBearAt(k, f);
    let ox = dx * ccs + dz * csn, oz = -dx * csn + dz * ccs;
    { // v9 (verifier: canopy poles still "through the torso and head" at 920 / 1066-1072): the bearer stands beside his pole at right
      // angles to this frame's lens (0.34 m, the outward side) and 0.2 m toward it, so the pole is never drawn over or straight behind him
      const pl = [Math.sign(dx) * CAN_HX, Math.sign(dz) * CAN_HZ], wx = pl[0] * ccs + pl[1] * csn, wz = -pl[0] * csn + pl[1] * ccs;
      // r5 (user: "the viking soldier on the right side that holds the linen tent is teleporting forward and backward as the camera moves"):
      // before the skip the side was keyed to the flying lens every frame; now one fixed reference per take: behind-right of the canopy in
      // the road frame (the road lenses' side) up the road, the town reference lens after the skip
      const rp = f >= SKIP ? [-0.3, 8.45, 8.1] : [can.x + 8 * ccs + 10 * csn, 0, can.z - 8 * csn + 10 * ccs];
      let cx = rp[0] - (can.x + wx), cz2 = rp[2] - (can.z + wz); const cl = Math.hypot(cx, cz2) || 1; cx /= cl; cz2 /= cl;
      let px2 = cz2, pz2 = -cx; if (px2 * wx + pz2 * wz < 0) { px2 = -px2; pz2 = -pz2; }
      ox = wx + 0.45 * px2 + 0.22 * cx; oz = wz + 0.45 * pz2 + 0.22 * cz2; } // v11: 0.45 m beside the pole (0.34 still touched his shoulder)
    // r3: they stay with the planted canopy (they used to vanish at 1390); the army runs under it
    const x = can.x + ox, z = can.z + oz, hy = 0, moving = f >= 1000 && f < HOLD;
    const angry = k === 1 && f >= W.inside2 - 3 && f < 1240; // H1: the right-front bearer, nearest the joker
    // the pole (local x px, height 1.3, z dz) under the canopy's lift + pitch (the front pair is planted first)
    const px = Math.sign(dx) * CAN_HX, pz = Math.sign(dz) * CAN_HZ, th = can.pitch ?? 0, ly = 1.3 * Math.cos(th) - pz * Math.sin(th) + (can.lift ?? 0), lz = 1.3 * Math.sin(th) + pz * Math.cos(th);
    const poleW: V3 = [can.x + px * ccs + lz * csn, G(can.x, can.z) - 0.02 + ly, can.z - px * csn + lz * ccs], [hx, hh] = toCard(cam, [x, G(x, z), z], poleW);
    const grip: ArmPose = { e: [0, 0], h: [hx, hh], abs: true, front: true, hold: "fist", len: 1.0 };
    const p0 = dz < 0 ? PLANT.a : PLANT.b, plant = f >= p0 - 4 && f < p0 + PLANT.len + 8 ? 0.42 * Math.sin((Math.PI * (f - p0 + 4)) / (PLANT.len + 12)) : 0;
    const gc = f < HOLD ? gait(canDist, 994, f, "march", 0.045, 0.2 + 0.27 * k) : { mode: (moving ? "march" : "stand") as Opt["mode"], phase: phaseOf(mWalk, "march") + 0.2 * k, stride: 1 };
    let op: Opt = { expr: angry ? "angry" : f >= p0 && f < p0 + PLANT.len + 6 ? "pained" : "stern", arms: f < HOLD ? (hx < 300 ? { l: grip, r: REST_R } : { r: grip, l: REST_L }) : dx < 0 ? LOW_R : LOW_L, crouch: plant, mode: gc.mode, phase: gc.phase, stride: gc.stride, swaps: angry ? [(W.inside2 - 3) / FPS] : undefined };
    if (blowing(4 + k)) op = blowOp(4 + k);
    if (f >= HORN_END) op = { expr: f >= HERO.jump - 10 && f < 1470 ? "laugh" : "grin", arms: f >= HERO.jump - 10 && f < 1470 ? ARMS_UP : dx < 0 ? LOW_R : LOW_L, mode: "stand", headUp: f < 1470 ? 0.025 * Math.sin((f + k * 4) / 3) : 0 };
    { const fx0 = can.x + px * ccs + pz * csn, fz0 = can.z - px * csn + pz * ccs, u = (f - (p0 + PLANT.len - 1)) / 14; if (f >= SKIP) puff(out, fx0, G(fx0, fz0) - 0.15, fz0, u, 0.55); } // the pole foot thumps down
    P(viking(k * 2 + 2), `vc${k}`, 210 + k, x, G(x, z) + hy, z, op, angry ? cheat(cam, [x, 0, z], [JOKER[0], 0, JOKER[1]], 0.6) : f < 1330 ? [-pathSlope(z), -1] : toLens(cam, x, z, 0.5));
  });
  ([[-0.85, "raven"], [0.85, "byzbanner"]] as const).forEach(([dx, hold], k) => {
    // scene E1: the two banners lead the canopy ("behind their banners")
    // H1: after the skip they lead the bier through the passage, then step aside and flank the inner mouth
    // v3: after the skip they have led on down the street ahead of the canopy, behind every town-side lens (v2 walked them out of the
    // passage 1 m in front of a bier bearer at the same x: "two Viking soldiers on top of each other")
    const bp = (g: number): [number, number] => { if (g < SKIP) { const zz = canopyAt(g).z - BAN_LEAD + 0.1 * k; return [pathX(zz) + dx, zz]; }
      return [Math.sign(dx) * 1.3, 6.2 + 0.1 * k - 0.045 * (g - SKIP)]; };
    const [xw, z0] = bp(Math.min(f, 1272)), z = z0, x = xw; // scene I1: they stop when the bier is set down (they walked on while standing)
    const bDist = (g: number) => { const [a, b] = bp(g); return (g >= SKIP ? 100 : 0) - b + Math.abs(a); };
    const gn = f < 1272 ? gait(f < SKIP ? canDist : bDist, f < SKIP ? 994 : SKIP, f, "march", 0.045, 0.6 + 0.35 * k) : { mode: "stand" as Opt["mode"], phase: 0, stride: 1 };
    let op: Opt = { expr: "stern", arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold } }, mode: gn.mode, phase: gn.phase, stride: gn.stride, wave: q((f / 16 + 0.3 * k) % 1, 10) };
    if (blowing(8 + k)) op = blowOp(8 + k);
    const bn = bp(f + 1), bdx = bn[0] - xw, bdz = bn[1] - z0;
    P(viking(8 + k), `vbn${k}`, 220 + k, x, G(x, z), z, op, f < 1272 && Math.hypot(bdx, bdz) > 0.004 ? [bdx, bdz] : f < SKIP ? [-pathSlope(z), -1] : toLens(cam, x, z, 0.5));
  });
  // ---- H1: the joker right of the inner mouth, two laughers left of it ----
  // r3 (user: the guards "glitching and pushing the gate wrongly"; "blow the soldiers out like a comedic scene"): the same three guards
  // are bowled over by the army's first wave, get up dazed, run to the leaves and shove them shut with both hands flat on the wood (a
  // 4th runs in from the street); at BURST they fly backward into the street, spinning, and land flat.
  /** leaf s at angle a: hinge, direction along the leaf, inner normal (toward the gap) */
  const leafG = (s: number) => { const a = leafAt(11, f, s), hx = s * (GATE_W / 2 - 0.12), dx = -s * Math.sin(a), dz = -Math.cos(a); return { hx, dx, dz, nx: s < 0 ? -dz : dz, nz: s < 0 ? dx : -dx }; };
  const onLeaf = (s: number, L: number, off: number): V3 => { const g = leafG(s); return [g.hx + g.dx * L + g.nx * off, 0, DOOR_Z + g.dz * L + g.nz * off]; };
  const onLeafAt = (s: number, L: number, off: number, g0: number): V3 => { const a = leafAt(11, g0, s), hx = s * (GATE_W / 2 - 0.12), dx = -s * Math.sin(a), dz = -Math.cos(a), nx = s < 0 ? -dz : dz, nz = s < 0 ? dx : -dx; return [hx + dx * L + nx * off, 0, DOOR_Z + dz * L + nz * off]; };
  /** both hands flat on the leaf face at shoulder height (off < 0: the outer face, the guards; > 0: the inner face) */
  const pushArms = (pos: V3, s: number, L: number, side: number): FrontOpts["arms"] => {
    const g = leafG(s), h = (l: number, y: number): V3 => [g.hx + g.dx * l + g.nx * side * 0.1, y, DOOR_Z + g.dz * l + g.nz * side * 0.1];
    const a1 = toCard(cam, pos, h(L - 0.24, 1.32)), a2 = toCard(cam, pos, h(L + 0.24, 1.42));
    const pa = (q: [number, number]): ArmPose => ({ e: [0, 0], h: q, abs: true, front: true, hold: "palm", len: 1.35 });
    return a1[0] < a2[0] ? { l: pa(a1), r: pa(a2) } : { l: pa(a2), r: pa(a1) };
  };
  type Gd = { who: Outfit; key: string; id: number; at: [number, number]; s: number; L: number; knock: number; i: number };
  const GUARDS: Gd[] = [
    { who: byzGuard(0), key: "gl0", id: 10, at: LAUGHERS[0], s: -1, L: 1.1, knock: 1452, i: 0 },
    { who: byzGuard(1), key: "gl1", id: 11, at: LAUGHERS[1], s: -1, L: 1.9, knock: 1457, i: 1 },
    { who: byzGuard(1), key: "joker", id: 230, at: JOKER, s: 1, L: 1.1, knock: 1454, i: 2 },
    { who: byzGuard(8), key: "pu3", id: 263, at: [3.3, 9.6], s: 1, L: 1.9, knock: 0, i: 3 },
  ];
  const UP = 1484, AT_LEAF = 1505, OFF = -0.78; // r3 grid: at 0.5 m the leaf cut through the billboard (half his body behind the wood)
  GUARDS.forEach((gd) => {
    const { who, key, id, s: sd, L, knock, i } = gd, [x0, z0] = gd.at;
    // before the knock: the H1 acting (joke, laugh, the shock at the horns)
    if (knock && f < knock) {
      if (key === "joker") { const talking = f >= W.hey && f < W.jokeEnd + 4, laughG = f - W.jokeEnd - 2;
        const op: Opt = f > W.army ? { expr: "shock", arms: HANDS_UP, swaps: [W.army / FPS] } : laughG >= 0 ? ourLaugh(laughG, 1, 1) : talking ? { expr: "grin", speech: [W.hey - 1, W.jokeEnd, 0], arms: { l: REST_L, r: POINT_R(0.35, -0.55) } } : { expr: "smug", arms: { r: SP_R } };
        P(who, key, id, x0, FLOOR_C, z0, op, talking || laughG >= 0 ? cheat(cam, [x0, 0, z0], [0.3, 0, Math.max(coffinZ(f) - 1.8, 15.6)], 0.8) : [-0.6, 1]);
      } else { const g = f - (W.jokeEnd + [3, 5][i]);
        P(who, key, id, x0, FLOOR_C, z0, g < 0 ? { expr: "smug" } : f > W.army ? { expr: "shock", arms: HANDS_UP, swaps: [W.army / FPS] } : ourLaugh(g, i, x0 < 0 ? 1 : -1), g < 0 ? cheat(cam, [x0, 0, z0], [0, 0, 18], 0.8) : toLens(cam, x0, z0)); }
      return;
    }
    const out0 = Math.sign(x0), lie: V3 = [x0 + out0 * 0.35, 0, z0 - 0.85];
    const up0 = UP + i * 3, run0 = up0 + 9, spotAt = (g: number): V3 => { void g; return onLeaf(sd, L, OFF); };
    if (f >= BURST) { // blown out: a spinning arc backward into the street, landing flat (verifier: all on BURST from their push spots;
      // a staggered launch let the leaf slamming open drag their spot into the wall)
      const sp = onLeafAt(sd, L, OFF, BURST - 1), t = (f - BURST) * (1 - 0.06 * i), T = 24.4, tt = Math.min(t, T), roll = sd * (2 * Math.PI + 1.45) * (tt / T);
      const x = sp[0] * (1 - 0.55 * (tt / T)), z = sp[2] - 0.34 * tt - 0.7 * easeOut(tt / 4), y = Math.max(0, 0.3 * tt - 0.0123 * tt * tt) + (t > T ? 0.12 * Math.abs(Math.sin((t - T) * 0.8)) * Math.exp(-(t - T) / 4) : 0);
      P(who, key, id, x, y, z, { expr: t < T ? "shock" : "dead", roll, noBlob: y > 0.15, swaps: [BURST / FPS, (BURST + T / (1 - 0.06 * i)) / FPS] }, [0, -1]);
      if (t > T - 1 && t < T + 12) puff(out, x, 0, z, (t - T + 1) / 12, 0.8);
      return;
    }
    if (knock && f < up0) { // bowled over by the first wave: knocked back, flat out
      const t = f - knock, u = easeOut(t / 6), x = lerp(x0, lie[0], u), z = lerp(z0, lie[2], u);
      P(who, key, id, x, FLOOR_C, z, { expr: t < 3 ? "shock" : "dead", roll: out0 * 1.45 * smooth(t / 6), noBlob: t < 6, swaps: [knock / FPS, (knock + 3) / FPS] }, [0, -1]);
      if (t >= 4 && t < 16) puff(out, x, 0, z, (t - 4) / 12, 0.6);
      return;
    }
    const from: V3 = knock ? lie : [x0, 0, z0];
    if (knock && f < run0) { // up again, dazed
      const u = smooth((f - up0) / 8);
      P(who, key, id, lie[0], FLOOR_C, lie[2], { expr: "dazed", roll: out0 * 1.45 * (1 - u), crouch: 0.8 * (1 - u), tilt: 6 * Math.sin((f - up0) * 0.7) * u, swaps: [up0 / FPS] }, toLens(cam, lie[0], lie[2]));
      return;
    }
    if (f < AT_LEAF + i) { // the run to the leaf
      const r0 = knock ? run0 : 1488, u = smooth((f - r0) / (AT_LEAF + i - r0)), sp = spotAt(f), x = lerp(from[0], sp[0], u), z = lerp(from[2], sp[2], u);
      if (!knock && f < r0) return;
      P(who, key, id, x, FLOOR_C, z, { expr: "yell", mode: "run", phase: phaseOf(u * Math.hypot(sp[0] - from[0], sp[2] - from[2]) + i * 0.3, "run"), swaps: [r0 / FPS] }, [sp[0] - from[0], sp[2] - from[2]]);
      return;
    }
    // shoving the leaf shut, both palms on the wood, leaning in, feet treading; harder from "threw"
    const sp = spotAt(f), g = leafG(sd), hard = f >= W.threw - 4, tread = hard ? 0.012 : 0.006;
    const lean = sideOf(cam, sp, [sp[0] + g.nx, 0, sp[2] + g.nz]);
    P(who, key, id, sp[0], FLOOR_C, sp[2], { expr: hard ? "pained" : "angry", arms: pushArms(sp, sd, L, -1), crouch: hard ? 0.55 : 0.35, tilt: lean * (hard ? 9 : 6), mode: "march",
      phase: phaseOf((f - AT_LEAF) * tread + i * 0.37, "march"), stride: 0.45, swaps: [(W.threw - 4) / FPS] }, [g.nx, g.nz]);
    if (hard && (f + i * 4) % 9 === 0) puff(out, sp[0] - g.nx * 0.3, 0, sp[2] - g.nz * 0.3, 0.3, 0.35); // feet slipping on the cobbles
  });
  // ---- the army: wave 1 behind Harald through the passage and down the street, wave 2 queued behind the coffin until the burst ----
  if (f >= 1340) for (let k = 0; k < ARMY_N; k++) {
    const a = armyAt(k, f), [x, y, z] = a.p;
    if (z > 75 || z < -14 || onLens(x, y, z, 1.5)) continue;
    if (k % 4 === 0 && a.mode === "run" && y < 0.05) stepDust(x, z, k);
    const arms: FrontOpts["arms"] = k % 3 === 0 ? { r: AXE_UP, l: SHL(k) } : k % 3 === 1 ? { r: { e: [0.36, -0.2], h: [0.3, -0.7], hold: "ispear" }, l: SHL(k + 1) } : { r: AXE_UP };
    const op: Opt = a.mode === "run" ? { expr: k % 3 ? "yell" : "angry", mode: "run", phase: phaseOf(a.wave === 2 && f >= BURST ? -z + hh(k, 7) * 1.7 : ARMY_V * f + hh(k, 7) * 1.7, "run"), capeSway: 1, arms } /* r4: after the burst the step cycle follows the distance (the slow advance) */
      : { expr: k % 3 ? "yell" : "angry", mode: "stand", arms, headUp: 0.03 * Math.sin((f + k * 5) / 3), tilt: 3 * Math.sin((f + k * 7) / 6) };
    P(viking(k + 3), `ar${k}`, 400 + k, x, y > 0.05 ? y : G(x, z), z, op, a.mode === "run" ? [-pathSlope(z), -1] : [0, -1]);
  }
  // ---- Harald: at the head of the charge, onto his own coffin on "sick" (backlit by the bright arch + a breathing gold halo), off and on ----
  { const h = haraldAt(f), [x, y, z] = h.p;
    if (z > -14 && z < 75 && !onLens(x, y, z, 1.5)) {
      if (h.glow > 0.01) { const br = (1 + 0.05 * Math.sin(f / 7)) * h.glow; out.fx.push({ key: "glowBackHero", cw: 512, ch: 512, draw: heroGlowDraw, x, y: y + 1.2, z: z + 0.6, w: 4.6 * br, h: 4.6 * br, soft: true, rot: f * 0.004 }); }
      const op: Opt = h.mode === "run" ? { expr: "yell", mode: "run", phase: phaseOf(ARMY_V * f, "run"), capeSway: 1, arms: { r: AXE_UP, l: { e: [-0.34, 0.3], h: [-0.3, 0.5], hold: "fist" } } }
        : h.mode === "jump" ? { expr: "yell", mode: "run", phase: 0.25, capeSway: 1, arms: { r: AXE_UP, l: { e: [-0.4, -0.2], h: [-0.35, -0.55], hold: "fist" } } }
        : { expr: f < W.sick - 6 ? "grin" : "smug", arms: { r: AXE_UP, l: { e: [-0.34, 0.3], h: [-0.3, 0.5], hold: "fist" } }, mode: "stand", capeSway: 1, headUp: 0.02 * Math.sin(f / 11), swaps: [(W.sick - 6) / FPS] };
      P(HARALD, "harald", 250, x, y > 0.05 ? y : G(x, z), z, { ...op, noBlob: y > 0.3 && h.mode === "jump" }, h.mode === "stand" ? toLens(cam, x, z) : [-pathSlope(z), -1]);
    } }
};

export { FPS };
