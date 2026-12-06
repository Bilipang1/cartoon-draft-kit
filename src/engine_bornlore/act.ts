// The motion engine (moved verbatim from catarmy/cast.ts 2026-11-11): the canvas pool, lit card actors and effect
// cards, blinks, breathing, person() drawings, put() (view, turn, talking, listening, accents, held cats), and the
// approved acting helpers (take, backOut, laughMicro, spring, laughAct, accent, toCard, phaseOf), cat cards and the
// generic effect cards. A story's stage() calls beginStage() first, then put() / cat() / mark() its people.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import { Pen, fxPuff, fxShadow, fxContact, fxBow, fxStars, catArt, bodyFront, bodySide, Outfit, Expr, FrontOpts, SideOpts, ArmPose, CatOpts, CYCLE_M } from "./toon";
import { fxLaugh } from "./marks";
import { FPS, V3, smooth, clamp01, easeOut } from "./math";
import { LIGHTS, LightName } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";
import { plug } from "./plug";
import { lightOf } from "./look";
import type { SackPlace } from "./sack3d";
import type { SwordPlace } from "./props3d";

/** light presets that are outdoors in daylight (capes stir) */
const WINDY = new Set<LightName>(["day", "golden"]);

// ---------------- canvas pool ----------------
export type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
export const makeEntry = (w: number, h: number): Entry => {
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
  /** card canvas resolution multiplier, 1 = as designed (renders). The VideoHub live page (live.ts) lowers it to its
   *  preview size: full cards are up to 3360x4200 and re-uploading them on every pose change was most of a frame. */
  static res = 1;
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const s = Pool.res;
    if (s !== 1) { w = Math.max(2, Math.round(w * s)); h = Math.max(2, Math.round(h * s)); k *= s; }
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
export const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
/** design units of headroom above the 600 x 1000 character drawing (world.ts shifts every body canvas down by this) */
export const HEADROOM = 400;
/** design units of margin left AND right of the 600-wide drawing (Weinsberg v4, user: "the swords are cut off ... the husband in
 *  the end"): swords, spears held across and husbands cradled sideways reach past the 600 canvas */
export const HSIDE = 260;
export const BODY = (() => { const g = new THREE.PlaneGeometry((600 + 2 * HSIDE) * SU, (1000 + HEADROOM) * SU); g.translate(0, (975 - (1000 - HEADROOM) / 2) * SU, 0); return g; })();
/** wide card (chariot + horse): 1200 x 1000 design units, soles at y = 975 */
export const WIDE_GEO = (() => { const g = new THREE.PlaneGeometry(1200 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
export const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
export const ROOTS = new Set<THREE.Object3D>();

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
  /** contact.ts (V-2 ride): squeeze (sx) / squash (sy) of the card about its feet, 1 = none */
  sx?: number; sy?: number;
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
export const q = (v: number, n = 120) => Math.round(v * n) / n;
export const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
export const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
export const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
export const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
export const tmp = new THREE.Vector3();
let LNAME: LightName = "day";
let CUR_T = 0; // stage time (s), for the cats' acting
let CUR_ID = 1, CUR_F = 0; // shot + frame being staged
/** each shot's whole lens path (every 3 f), so near-lens culling is decided once per shot: nobody pops out mid-move */
export const PATHS = new Map<number, THREE.Vector3[]>();
export const lensPath = (id: number) => {
  let p = PATHS.get(id);
  if (!p) { const s = plug().tl.shotOf(id), FT = plug().FLY_THRU; p = []; for (let f = s.a; f <= s.b; f += 3) if (!FT || f < FT[0] || f > FT[1]) p.push(new THREE.Vector3(...plug().tl.camAt(id, f).pos)); PATHS.set(id, p); }
  return p;
};
/** near-lens culling, decided once per shot from its whole lens path; a fly-through (plug.FLY_THRU) is left out of that path
 *  and near it a card hides only while the lens is near it NOW (+-9 f, head height) (Harald r5: the fly-through hid the hero) */
export const onLens = (x: number, y: number, z: number, r: number) => {
  const FT = plug().FLY_THRU;
  if (FT && CUR_F >= FT[0] - 9 && CUR_F <= FT[1] + 9) for (let g = CUR_F - 9; g <= CUR_F + 9; g += 3) { const c = plug().tl.camAt(CUR_ID, g).pos; if (Math.hypot(c[0] - x, c[2] - z) < r && Math.abs(c[1] - y - 1) < 1.0) return true; }
  return lensPath(CUR_ID).some((c) => Math.hypot(c.x - x, c.z - z) < r && Math.abs(c.y - y - 1) < 2.5);
};
/** every story's stage() starts here: the light preset, stage time and shot the helpers below read, and the scene sun */
export const beginStage = (light: LightName, t: number, id: number, cam: CamInfo) => { LNAME = light; CUR_T = t; CUR_ID = id; CUR_F = Math.round(t * FPS); findSun(cam, SUN); };
export const stageT = () => CUR_T, stageId = () => CUR_ID;
export const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
export const findSun = (cam: CamInfo, out: THREE.Vector3) => {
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
export const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
export const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { c, side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
export const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
export const LID = [0.5, 1, 1, 0.5];
export const lidAt = (t: number, i: number, swaps: number[] = []) => {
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
export const breathAt = (t: number, i: number) => q((((t / 3.2 + (i % 3) / 3) % 1) + 1) % 1, 48);
export const fkey = (o: object, n = 120) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v, n) : v));

export type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
export const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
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
export const CONTACT: Record<LightName, [number, number, number]> = { day: [0.26, 0.29, 0.56], golden: [0.27, 0.28, 0.52], night: [0.2, 0.2, 0.42], interior: [0.4, 0.32, 0.36], nightin: [0.3, 0.26, 0.42] }; // audit 5: lighter, less saturated
export const TAIL: [number, number, number] = [0.48, 0.48, 0.88];
export const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
export const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
export const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day" && !lightOf("day").actorShadow) {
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
export type Opt = { robe?: number; wave?: number; sack?: FrontOpts["sack"]; rope?: boolean; face?: [number, number]; stride?: number; tap?: number; seat?: number; crouch?: number; capeSway?: number; expr?: Expr; arms?: FrontOpts["arms"]; mode?: FrontOpts["mode"]; phase?: number; tilt?: number; headTilt?: number; talk?: number; look?: number; side?: SideOpts; forceSide?: boolean; scale?: number; swaps?: number[]; noBlob?: boolean; facing?: number; stone?: boolean;
  /** motion test: accent head lift, hat off the head, arm follow-through, sit splay, card roll (falls) + lift off the floor */
  headUp?: number; hat?: FrontOpts["hat"]; armSwing?: number; splay?: number; chair?: number; roll?: number; lift?: number; pull?: number;
  /** r2 talking / listening to a voice line: [voice frame a, b, voice frame - picture frame] (mouthData visemeAt) */
  speech?: [number, number, number]; listen?: [number, number, number]; browUp?: number; tears?: number; pitch?: number;
  /** Edison take B: the x-ray shock flash 0..1 and the hair standing on end 0..1 (toon.ts FrontOpts) */
  xray?: number; hairUp?: number;
  /** Ghost Army: trousers dropping 0..1 (toon.ts FrontOpts.pantsDown), forwarded as-is */
  pantsDown?: boolean | number;
  /** contact.ts fit(): the card squeezed thinner (sx) / squashed down (sy) about its feet; 1 / undefined = none */
  sx?: number; sy?: number;
  /** V-2 ride (opt-in, forwarded as-is): the oxygen mask 0..1, posed arms while falling, the g-face numbers (toon.ts FrontOpts) */
  oxy?: number; fallArms?: boolean; gface?: number[] };
export const BOW: ArmPose = { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bow" };
export const BELLY: FrontOpts["arms"] = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
export const POINT_R = (dx = 0.85, dy = -0.1): ArmPose => ({ e: [0.45, 0.02], h: [dx, dy], hold: "point" });

/** one character facing `dir` (world x, z): front view, or side view when walking across the lens. Front views turn
 *  toward where the person faces: dead-on only when that is the lens, a 3/4 turn (face + eyes slid that way) otherwise,
 *  and the back of the head when they face away (user 2026-11-03: everyone staring into the lens looked weird) */
export const put = (out: Stage, cam: CamInfo, t: number, o: Outfit, okey: string, i: number, x: number, y: number, z: number, op: Opt = {}, dir: [number, number] = [0, -1]) => {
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
  if (op.speech) { const [a, b, off] = op.speech, v = plug().mouth.visemeAt(Math.round(t * FPS) + off, a, b); if (v !== undefined) talk = v; }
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
    // Harald scene A v2 (user: walks had no body micro-movement): on the step beat the head rolls once a cycle, the body leans
    // on each step and the head dips at contact; each character's own phase offset (hash of its index)
    if (walking) { const ph = 2 * Math.PI * (op.phase ?? 0), o = hh(i, 7) * 6.28; hT += 2.2 * Math.sin(ph + o); tl += 1.3 * Math.sin(2 * ph + 0.5 * o); hu += 0.012 * Math.cos(2 * ph); }
    // r2 talking head (ref 04 f326-332, ref 13 f1390-1410): dip ~4 % in 6 f on the line start, then a slow chin-up rise
    // over ~20 f, home 10 f after the line; an accent pop 2 f before each stressed word with the brows up through its
    // first 60 %; the tilt drifts 1.5 deg. No constant wobble.
    if (op.speech) {
      const [a, b, off] = op.speech, vf = fr + off, g = vf - a;
      if (g >= 0) hu += g < 6 ? -0.04 * easeOut(g / 6) : vf < b ? -0.04 + 0.07 * smooth((g - 6) / 20) : 0.03 * (1 - smooth((vf - b) / 10));
      if (g >= 0) pt += g < 6 ? 0.25 * easeOut(g / 6) : vf < b ? 0.25 - 0.45 * smooth((g - 6) / 20) : -0.2 * (1 - smooth((vf - b) / 10)); // r3: the line-start nod, then the chin comes up
      for (const w of plug().mouth.lineWords(a, b)) if (w.stress) {
        const d = vf - (w.a - 2);
        if (d >= -2 && d < 6) { const k = smooth((d + 2) / 2) * (1 - smooth(d / 6)); hu += 0.02 * k; pt -= 0.2 * k; } // r4: eased accent (2 f up, 6 f down)
        if (vf >= w.a && vf < w.a + 0.6 * (w.b - w.a)) brow += 4;
      }
      if (g >= 0 && vf < b + 10) hT += 1.5 * Math.sin(g / 14);
    }
    // r2 listener (ref 13 f1396-1432): a small nod (~3 % over 7 f) after each phrase end of the speaker's line
    if (op.listen) {
      const [a, b, off] = op.listen, vf = fr + off;
      for (const w of plug().mouth.lineWords(a, b)) if (w.end) { const g = vf - w.b; if (g >= 0 && g < 7) { const k = Math.sin((Math.PI * g) / 7); hu -= 0.02 * k; pt += 0.6 * k; } } // r3: a real nod = the face dips
    }
    if (!walking && !op.speech && !op.listen && cam.pos.distanceTo(tmp.set(x, y + 1.6, z)) < 9) hT += 1.2 * Math.sin(t * 1.25 + i * 1.7); // r4: smooth, not 0.5 deg steps
  }
  const fo: FrontOpts = { expr: op.expr ?? "neutral", mode, phase: op.phase ?? 0, blink, arms, tilt: near9 ? tl : q(tl, 4), headTilt: near9 ? hT : q(hT, 4), headUp: near9 ? hu : q(hu, 100),
    talk, crouch: op.crouch, wave: op.wave, capeSway: op.capeSway ?? (WINDY.has(LNAME) ? Math.round(6 * Math.sin(t * 2.6 + i * 1.3)) : undefined) /* air: capes stir in the wind outdoors */, hat: op.hat, armSwing: op.armSwing, splay: op.splay, browUp: q(brow, 2), tears: op.tears, pitch: near9 ? pt : q(pt, 20), look: op.look ?? (op.facing !== undefined ? Math.max(-1, Math.min(1, facing)) * (v.c < 0.6 ? 1 : 0.6) : Math.sin(ya)) /* r12e: lens-driven pupils turn with the view (the old x0.6 -> x1 step at 53 deg was a pop) */, breath: mode === "stand" && !far ? breathAt(t, i) : 0, facing, back: op.facing !== undefined ? v.c < -0.4 : away > 0.97, turn: op.facing !== undefined ? undefined : near9 ? turnDeg : Math.round(turnDeg / 5) * 5, elDeg: near9 ? elDeg : Math.round(elDeg / 2) * 2,
    ...(walking ? { yaw: near9 ? yawDeg : Math.round(yawDeg / 5) * 5, stride: op.stride } : {}), tap: op.tap, seat: op.seat, chair: op.chair, sack: op.sack, rope: op.rope, robe: op.robe, xray: op.xray, hairUp: op.hairUp, pantsDown: op.pantsDown,
    ...(op.oxy !== undefined ? { oxy: op.oxy } : {}), ...(op.fallArms ? { fallArms: true } : {}), ...(op.gface ? { gface: op.gface } : {}) };
  const so: SideOpts = { expr: op.expr ?? "neutral", blink, talk, ...(op.side ?? {}), ...(op.wave !== undefined ? { wave: op.wave } : {}) } as SideOpts;
  const pl = person(cam, { i, o, okey }, x, y + (op.lift ?? 0), z, { side, mirror: v.mirror }, fo, so, op.scale ?? 1);
  if (op.roll) pl.roll = op.roll;
  if (op.pull) pl.pull = op.pull;
  if (op.sx !== undefined && op.sx !== 1) pl.sx = op.sx;
  if (op.sy !== undefined && op.sy !== 1) pl.sy = op.sy;
  out.places.push(pl);
  if (!op.noBlob && mode !== "fall") blob(out, x, y, z, op.scale ?? 1);
};
/** startle take (ref2 acting): 0 before, eases out to 1.22 over 3 f, settles to 1 over the next 7 f */
export const take = (n: number) => (n < 0 ? 0 : n < 3 ? 1.22 * easeOut((n + 1) / 3) : 1 + 0.22 * (1 - smooth((n - 3) / 7)));
/** ease out with overshoot (back): passes 1 by ~k*10 % and settles; 0 before the move */
export const backOut = (u: number, k = 1.2) => { const x = clamp01(u) - 1; return u <= 0 ? 0 : 1 + (k + 1) * x * x * x + k * x * x; };
/** follow-through after a stop: a damped swing that starts at 1, crosses zero and dies out over ~n frames */
/** round 9 (user: "the laugh is there but the micro movements aren't"; refs 04 f130-152 laugher, 07 f176-222 court):
 *  a laugh never freezes after its pop. Each "ha" (5-6 f) kicks the head up and back (1 f up, eased down), the body sways
 *  back and forth on a slow ~24 f cycle, the head tilt drifts on ~11 f, hands on the belly bob with the ha's and a hat
 *  lifts on them. g = frames since the laugh popped, i = per-character offset. */
export const laughMicro = (g: number, i: number) => {
  if (g < 0) return { hu: 0, pt: 0, hT: 0, tl: 0, hand: 0, hat: 0 };
  const P = 5 + (i % 2), ph = ((g + i * 2) % P) / P, ha = ph < 0.2 ? easeOut(ph / 0.2) : 1 - smooth((ph - 0.2) / 0.8), k = smooth(g / 6);
  return { hu: 0.022 * ha * k, pt: -0.18 * ha * k, hT: 2.5 * Math.sin((2 * Math.PI * (g + 3 * i)) / 11) * k, tl: 4 * Math.sin((2 * Math.PI * (g + 5 * i)) / 24) * k, hand: 0.035 * ha * k, hat: ha * k };
};
export const bobArm = (a: ArmPose | undefined, d: number): ArmPose | undefined => (a ? { ...a, h: [a.h[0], a.h[1] + d] } : a);
export const spring = (g: number, n = 9) => (g < 0 ? 0 : Math.exp(-g / (0.45 * n)) * Math.cos((Math.PI * g) / (0.55 * n)));
/** laughing bodies rock: head tilt swaps every 3 f */
export const rock = (f: number, i: number, a = 6) => (((f + i) >> 1) % 2 ? a : -a) * 0.5;

/** r10 laugh (ref 07 f170-200, the court): held in first (lips pressed, a 1-frame tremble), then the burst. Whole bodies
 *  rock +-9-14 deg on a ~10 f beat, the head lags 2 f, the laughers start 2-5 f apart; kinds: 0 doubled over with hands
 *  on the belly, 1 points while the other hand holds the belly, 2 slaps his knee on a 6 f beat, 3 throws both hands up */
export const laughAct = (f: number, at: number, i: number, kind = i % 4, point: [number, number] = [0.85, 0.1]): Opt => {
  if (f < at - 9) return { expr: "smile_closed" };
  if (f < at) return { expr: "holdin", tilt: (f % 2 ? 1.2 : -1.2), crouch: 0.05, swaps: [(at - 9) / FPS] };
  const g = f - at, amp = kind === 0 ? 17 : 13, rk = amp * Math.sin((2 * Math.PI * g) / 10 + i), lag = amp * Math.sin((2 * Math.PI * (g - 2)) / 10 + i);
  const slap = ((g + i) >> 1) % 3 === 0;
  const arms: FrontOpts["arms"] = kind === 0 ? BELLY : kind === 1 ? { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: POINT_R(point[0], point[1]) }
    : kind === 2 ? { l: BOW, r: { e: [0.34, 0.25], h: [0.32, slap ? 1.25 : 0.95], hold: "palm" } } : { l: { e: [-0.4, -0.3], h: [-0.2, -0.78], hold: "open" }, r: { e: [0.4, -0.3], h: [0.2, -0.78], hold: "open" } };
  return { expr: "laugh", tilt: (kind === 0 ? 6 : 0) + rk, headTilt: -0.45 * lag + (kind === 3 ? -4 : 0), crouch: kind === 0 ? 0.45 : kind === 2 ? 0.2 : 0.08, arms, swaps: [at / FPS] };
};
/** accent head bob on stressed words (ref2 acting: up ~7 % in 1 f, eased back over 4 f, peaking 2-4 f before the word) */
export const accent = (f: number, words: number[], k = 6) => { let a = 0; for (const w of words) { const g = f - (w - 3); if (g >= 0 && g < 5) a += k * (g === 0 ? 1 : 1 - g / 5); } return a; };
/** a world point on a front card's 600 x 1000 design canvas (cards stand parallel to the image plane) */
export const toCard = (cam: CamInfo, P: V3, w: V3, sc = 1): [number, number] => { // sc = the card's scale (Pudding)
  const R = cam.right, rl = Math.hypot(R.x, R.z) || 1;
  return [300 + ((w[0] - P[0]) * R.x / rl + (w[2] - P[2]) * R.z / rl) / (SU * sc), 975 - (w[1] - P[1]) / (SU * sc)];
};
/** a TRUE profile card (bodySide, faces screen-right; mirror = faces screen-left), e.g. a push or a prop held in both hands
 *  seen side-on (moved from Pudding 2026-11-12: the approved garage-door lift) */
export const putSide = (out: Stage, cam: CamInfo, t: number, o: Outfit, okey: string, i: number, x: number, y: number, z: number, op: SideOpts & { mirror?: boolean; noBlob?: boolean }, swaps: number[] = []) => { // like put(), the caller runs beginStage first
  const d = cam.pos.distanceTo(new THREE.Vector3(x, y + 1.2, z)), [w, h, k] = tier(d), mirror = !!op.mirror;
  const s2: SideOpts = { ...op, light: light2D(cam, mirror), seed: seedOf(i), blink: lidAt(t, i, swaps) };
  delete (s2 as { mirror?: boolean }).mirror; delete (s2 as { noBlob?: boolean }).noBlob;
  out.places.push({ key: `S|${okey}|${fkey(s2, 2000)}`, x, y, z, mirror, size: [w, h, k], draw: (p) => bodySide(p, o, s2) });
  if (!op.noBlob) blob(out, x, y, z);
};
/** phase from metres walked (feet planted) */
export const phaseOf = (m: number, mode: "march" | "stroll" | "run", stride = 1) => ((((m / (CYCLE_M[mode] * stride)) % 1) + 1) % 1);

/** a held cat's personality (fixed per cat) and, near the lens, its acting at time t: a 3 f blink every 0.5-2.3 s, a
 *  new glance + head tilt on a ~1.1 s beat, a slow tail swish; annoyed (hissing) cats kick their hind legs */
export const MOODS: NonNullable<CatOpts["mood"]>[] = ["calm", "smug", "cute", "calm", "hiss", "smug", "cute", "calm", "smug"];
export const catAct = (i: number, t: number, near: boolean, coat: number): CatOpts => {
  const mood = coat >= 10 ? "cute" : MOODS[Math.floor(hh(i, 41) * MOODS.length)];
  if (!near) return { mood };
  const beat = Math.floor(t / 1.1 + hh(i, 43) * 7);
  return { mood, blink: lidAt(t, 5000 + i), look: [0, -1, 1, 0, 1][(beat + i) % 5], tilt: [0, -9, 9, 0][(beat * 3 + i) % 4],
    tail: q(Math.sin(t * 2.4 + i * 1.7), 4), kick: mood === "hiss" ? q(Math.sin(t * 13 + i), 2) : 0 };
};
/** a cat card: catArt drawn on the 600 x 1000 canvas at s = 2.2 (sitting ~1 m), scaled to ~0.42 m */
export const CAT_S = 2.2;
export const cat = (out: Stage, cam: CamInfo, x: number, y: number, z: number, o: CatOpts, size = 1, mirror = false, i = 0, noBlob = false) => {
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
export const bowFx = (out: Stage, x: number, y: number, z: number, u: number, rot = 0) => {
  // u 0 (in the hand) .. 1 (flat on the sand): falls and tips over
  const k = smooth(u);
  if (k < 1 && u > 0) { const kk = q(k, 8); out.fx.push({ key: "bowFall", cw: 300, ch: 160, draw: fxBow, x: x - 0.1, y: 1.0 * (1 - kk * kk) + 0.15, z: z + 0.2, w: 1.4, h: 0.74, rot: 1.4 * (1 - kk) + 0.2 }); }
  if (k >= 1) out.fx.push({ key: "bowGround", cw: 300, ch: 160, draw: fxBow, x, y: 0.03, z: z + 0.25, w: 1.4, h: 0.74, flat: true, rot });
};
export const puff = (out: Stage, x: number, y: number, z: number, u: number, w = 0.9) => {
  if (u < 0 || u >= 1) return;
  const uu = q(u, 15);
  out.fx.push({ key: `puff${uu}`, cw: 300, ch: 300, draw: (p) => fxPuff(p, uu), x, y: y + 0.2 + 0.3 * u, z, w: w * (0.6 + u), h: w * (0.6 + u), soft: true });
};
/** torch light on the night street: a warm soft halo at the flame and a pool on the ground */
export const torchGlow = (out: Stage, x: number, y: number, z: number, f: number, i: number) => {
  const fl = 1 + 0.08 * Math.sin(f * 1.7 + i * 2.1);
  out.fx.push({ key: "glowHalo", cw: 128, ch: 128, draw: glowDraw, x, y, z, w: 1.6 * fl, h: 1.6 * fl, soft: true });
  out.fx.push({ key: "glowPool", cw: 128, ch: 128, draw: glowDraw, x, y: 0.03, z, w: 4.2 * fl, h: 4.2 * fl, flat: true, soft: true });
};
export const glowDraw = (p: Pen) => {
  const g = p.g, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,190,90,0.55)"); gr.addColorStop(0.4, "rgba(255,150,60,0.22)"); gr.addColorStop(1, "rgba(255,120,40,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};


// ---------------- walking + turning helpers (ported from Harald 2026-11-11, approved there) ----------------
/** scene E2 (user: "why are you not using the walking animations properly"): ONE distance-driven gait for every walker. The phase
 *  integrates metres / (cycle x stride) frame by frame so the feet stay planted at any speed; the stride shortens as the walker
 *  slows (short steps into a stop, short first steps out of one); at the halt the legs are nearly closed, so the switch to the
 *  stand pose is a tiny settle, not a pop. dist(g) = metres walked by frame g; off = the walker's own step offset (a column
 *  never steps in perfect unison). Use: put(..., { ...gait(dist, f0, f, "march", 1.4, off) }). */
export const gait = (dist: (g: number) => number, f0: number, f: number, mode: "march" | "stroll" | "run", vNom: number, off = 0): { mode: Opt["mode"]; phase: number; stride: number } => {
  const sOf = (v: number) => Math.max(0.3, Math.min(1, v / vNom));
  let ph = off, v = 0;
  for (let g = f0 + 1; g <= f; g++) { v = Math.abs(dist(g) - dist(g - 1)); if (v > 1e-5) ph += v / (CYCLE_M[mode] * sOf(v)); }
  const vn = Math.abs(dist(f + 1) - dist(f)), vv = Math.max(v, vn);
  return { mode: vv > 0.002 ? mode : "stand", phase: ((ph % 1) + 1) % 1, stride: sOf(vv) };
};
/** unwrapped heading blend (LESSONS 14: turns ease through profile, never a 1-frame flip); a, b = [x, z] headings, k 0..1
 *  over ~9 f. Use as put()'s dir while someone turns into or out of a walk. */
export const turnTo = (a: [number, number], b: [number, number], k: number): [number, number] => {
  const A = Math.atan2(a[0], a[1]); let B = Math.atan2(b[0], b[1]); while (B - A > Math.PI) B -= 2 * Math.PI; while (B - A < -Math.PI) B += 2 * Math.PI;
  const t = A + (B - A) * smooth(k); return [Math.sin(t), Math.cos(t)];
};
/** Harald scene D v2 (user: the sneak was "way too fast"): distance fraction for time fraction x over a sneak of n steps:
 *  a surge per step, ~20 % speed at each plant (~1 m/s overall, stride x1.3) */
export const sneakU = (x: number, n: number) => { const e = (t: number) => { const k = Math.floor(t), fr = t - k; return k + fr - (0.8 * Math.sin(2 * Math.PI * fr)) / (2 * Math.PI); }; return e(x * n) / e(n); };

/** an unlit mark card (storyboard emphasis marks: laugh, question, surprise ...) */
export const mark = (out: Stage, key: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) =>
  out.fx.push({ key, cw, ch, draw, x, y, z, w, h, soft });
/** the laugh mark flickering on a 4 f beat above a laugher */
export const laughAt = (out: Stage, f: number, x: number, y: number, z: number, k = 0, s = 1) => {
  const j = ((f + k * 3) >> 2) % 2;
  mark(out, `laugh${j}`, 300, 300, (p) => fxLaugh(p, j), x, y, z, 0.62 * s, 0.62 * s);
};
