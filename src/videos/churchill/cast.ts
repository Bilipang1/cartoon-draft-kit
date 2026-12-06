// The WW2 timeline's cast: the bridge short's sprite machinery (pool, lit cards, blinks, contact shadows) with new crowds.
import * as THREE from "three";
import { Pen, bodyFront, bodySide, GERMAN, BRITISH, AMERICAN, CIVILIAN, fxBurst, fxBlast, fxPuff, fxShadow, fxContact, fxNote, fxStars, Outfit, Expr, FrontOpts, SideOpts, type SideRig, type FrontRig } from "./toon";
import { ARROW_CHEST, FRONT_SHEATHE, FRONT_SWORD_HIGH, FRONT_SWORD_REST, HANDS_UP, JACK, JACK_1940, JACK_1941, JACK_WORN, RIG_AIM, RIG_BOW, RIG_PIPES, RIG_SCABBARD, RIG_SLASH, RIG_SWORD_POINT, RIG_SWORD_UP, claymore, longbow } from "./jack";
import { FPS, D0, clamp01, smooth, JZ, hookZ, germanZ, LEAD_Z, chargeX, strollZ, YARD_X, yardZ, RING, rampZ, landPhase, LAND_T, ROAD_Z, escX, escZ, escPhase, ARROW_Y, JACK_END_X, shotById } from "./story";
import { LIGHTS } from "./lights";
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
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
// the 600 x 1000 design area plus margins: a full-size sword or bow reaches far outside the body
const MX = 400, MY = 520, CW = 600 + 2 * MX, CH = 1000 + MY;
const BODY = (() => { const g = new THREE.PlaneGeometry(CW * SU, CH * SU); g.translate(0, (975 - (1000 - MY) / 2) * SU, 0); return g; })();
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
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean; always?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  ([d < 3.0 ? 3.0 : d < 6.5 ? 1.8 : d < 16 ? 0.8 : 0.4].map((k) => [Math.round(CW * k), Math.round(CH * k), k])[0] as [number, number, number]);

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" | "night" = "day";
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
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** blink with follow-through, read frame by frame off the reference: lid shuts in 2 f and opens over 3, the brow arrives a frame
 *  late and dips further, the head nods with it, then eye and brow overshoot wide for 2 f before settling. Gaps 0.5-2.3 s. */
const LID = [0.55, 1, 1, 0.6, 0.25, -0.18, -0.08], BROW = [0.8, 2, 2.6, 2.2, 1, -0.9, -0.4], NOD = [0, 0.5, 1, 1.2, 0.7, -0.2, -0.1];
const blinkK = (f: number, i: number, swaps: number[]) => {
  for (const ts of swaps) { const k = f - ts + 1; if (k >= 0 && k < LID.length) return k; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < LID.length) return k;
    s += Math.round(15 + 54 * hh(i * 31 + n, 13));
  }
  return -1;
};
/** step response with overshoot: the reference hat swings past in 3 f and settles by ~12 f (frames 14.32-14.72 of the study clip) */
const stepR = (n: number, k = 0.3, w = 0.62) => (n <= 0 ? 0 : 1 - Math.exp(-k * n) * Math.cos(w * n));
const spring = (keys: [number, number][], f: number, k?: number, w?: number) => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length && f >= keys[i][0]; i++) v += (keys[i][1] - keys[i - 1][1]) * stepR(f - keys[i][0], k, w);
  return v;
};
/** one jump and a small bounce: helmets popping off heads */
const hop = (f: number, f0: number, h: number, d = 10) => { const x = (f - f0) / d; return x < 0 ? 0 : x < 1 ? 4 * h * x * (1 - x) : x < 1.5 ? 4 * 0.2 * h * (2 * x - 2) * (3 - 2 * x) * (x >= 1 ? 1 : 0) : 0; };
/** idle gaze: holds, then a 3 f saccade with a small overshoot */
const GAZE = [0, -1, 0.6, 0, 1, -0.6];
const gazeAt = (f: number, i: number) => {
  let s = Math.round(-80 * hh(i, 21)), prev = 0, cur = GAZE[Math.floor(hh(i, 22) * 6)];
  for (let n = 0; n < 200; n++) {
    const nx = s + Math.round(22 + 60 * hh(i * 17 + n, 23));
    if (nx > f) break;
    prev = cur; cur = GAZE[Math.floor(hh(i * 13 + n, 24) * 6)]; s = nx;
  }
  return prev + (cur - prev) * stepR(f - s, 0.55, 0.75);
};
/** Jack's performance, frame by frame on the words: [frame, expression, gaze, head tilt deg, gaze down] */
type Beat = [number, Expr, number, number?, number?];
const JACK_ACT: Beat[] = [
  [0, "yell", 0, -3], [70, "stern", 0.7, 2], [88, "stern", 1, 0], [103, "whistle", 0.6, -2], [126, "neutral", 0, 0], [129, "neutral", -1, 0], [138, "neutral", 1, 0], [145, "neutral", 0, 0], [148, "neutral", 0, 7],
  [164, "neutral", 0.6, 0], [212, "neutral", 0.3, 0], [229, "skeptic", 0.6, 2], [250, "neutral", 1, 0], [272, "neutral", -0.6, 0],
  [395, "nervous", -1, -3], [405, "nervous", 1, 3], [417, "nervous", -1, -2], [428, "nervous", 0.8, 2], [442, "nervous", 0, 0], [465, "neutral", -0.7, 0], [480, "neutral", 0.7, 0], [491, "stern", 0, 0], [504, "skeptic", 0, 3],
  [530, "neutral", 0.6, 0], [547, "stern", 1, 0], [563, "skeptic", 1, 2], [587, "neutral", 0.4, 0], [608, "neutral", -0.8, 0], [640, "stern", 0, -2], [653, "stern", 0, 3], [673, "stern", 0, 0],
  [692, "stern", 0.6, 0], [734, "stern", 1, 0], [767, "stern", 0.4, 0], [781, "neutral", 1, 0], [828, "stern", 1, 0],
  [908, "whistle", 0.5, -2], [970, "whistle", 0.8, 2], [1054, "yell", 0.7, 0], [1122, "smug", 0, 3], [1147, "skeptic", 0.8, 2],
  [1176, "whistle", 0.4, 0], [1259, "whistle", 1, 0, 1], [1272, "shock", 0, -5], [1297, "dazed", 0, 0],
  [1329, "neutral", -1, -2], [1340, "neutral", 1, 2], [1352, "skeptic", -0.8, 0], [1365, "neutral", 0.5, 0], [1421, "neutral", 0.6, 0],
  [1460, "neutral", 0.4, 0], [1500, "neutral", -1, 0], [1530, "neutral", 0.7, 0], [1549, "stern", 0, 0], [1568, "skeptic", 0.6, 3], [1596, "stern", 0.6, 0], [1616, "stern", 0, 0], [1640, "neutral", 0, 0], [1652, "smile", 0, 3],
];
const JACK_SWAPS = JACK_ACT.filter((b, i) => i && b[1] !== JACK_ACT[i - 1][1]).map((b) => b[0] - 2); // reactions land 2 f before the word, a blink hides the swap
const K_LOOK = JACK_ACT.map((b): [number, number] => [b[0] - 2, b[2]]), K_TILT = JACK_ACT.map((b): [number, number] => [b[0] - 2, b[3] ?? 0]), K_DOWN = JACK_ACT.map((b): [number, number] => [b[0] - 2, b[4] ?? 0]);
const jackAct = (f: number) => {
  let e: Expr = "neutral"; for (const b of JACK_ACT) { if (f >= b[0] - 2) e = b[1]; else break; }
  const tilt = spring(K_TILT, f);
  return {
    expr: e, look: spring(K_LOOK, f, 0.55, 0.75), lookY: spring(K_DOWN, f, 0.55, 0.75), headTilt: tilt,
    // the hat is the follow-through: it starts 3 f after the head, swings further and settles later; the blast throws it
    hatTilt: 1.6 * (spring(K_TILT, f - 3, 0.22, 0.6) - tilt) + 13 * stepR(f - 148, 0.12, 0.55) * (f < 164 ? 1 : 0), hatLift: f < 164 ? hop(f, 148, 42, 9) : 0,
  };
};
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
    draw: (p) => { p.g.translate(MX, MY); view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2); },
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden" | "night", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33], night: [0.14, 0.16, 0.34] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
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
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };

type Pose = { side?: boolean; mirror?: boolean; fo?: FrontOpts; so?: SideOpts; roll?: number; rig?: string; shadow?: boolean };
/** one character on the set. rig names go in the texture key because function fields do not serialise */
const put = (out: Stage, cam: CamInfo, t: number, i: number, o: Outfit, okey: string, x: number, z: number, P: Pose, y = D0, scale = 1) => {
  const f = Math.round(t * FPS), bk = blinkK(f, i, o.jack ? JACK_SWAPS : []), view = { side: !!P.side, mirror: !!P.mirror };
  const life = { blink: bk < 0 ? 0 : LID[bk], brow: bk < 0 ? 0 : BROW[bk], headY: bk < 0 ? 0 : NOD[bk], look: gazeAt(f, i) };
  const act = o.jack ? jackAct(f) : {};
  const pl = person(cam, { i, o, okey: okey + (P.rig ?? "") }, x, y, z, view, { mode: "stand", ...life, ...P.fo, ...act }, { mode: "stand", ...life, ...P.so, ...act }, scale);
  if (P.roll !== undefined) pl.roll = P.roll;
  out.places.push(pl);
  if (P.shadow !== false) blob(out, x, y === D0 ? D0 : y, z, scale);
};
const ph = (t: number, rate = 1) => q(((t * rate) % 1 + 1) % 1, 24);
/** a flat effect card facing the lens */
const note = (out: Stage, t: number, seed: number, x: number, y: number, z: number, s = 0.32) => {
  const k = seed % 2, u = (t * 0.5 + hh(seed)) % 1;
  out.fx.push({ key: `note${k}`, cw: 300, ch: 300, draw: (p) => fxNote(p, k, "#241726"), x: x + 0.15 * Math.sin(t * 2 + seed), y: y + u * 0.9, z, w: s, h: s });
};
const lerpP = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const lerpQ = (a: [number, number], b: [number, number], k: number): [number, number] => { const r = lerpP(a, b, k); return [q(r[0], 40), q(r[1], 40)]; };

/** a flame in four hand-drawn poses */
const flameCard = (u: number) => (p: Pen) => {
  const w = [0, 12, -10, 7][u], blob = (cx: number, by: number, r: number, h: number, col: string, ol = 0) => { const pts: [number, number][] = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, top = Math.sin(a) < 0, R = top ? r * (1 - (-Math.sin(a)) ** 1.3) : r; pts.push([cx + R * Math.cos(a) + (top ? w * -Math.sin(a) : 0), by + (top ? h * Math.sin(a) : r * 0.72 * Math.sin(a))]); } p.poly(pts, col, ol); };
  blob(150, 280, 110, 230, "#e4542c", 7); blob(112, 288, 62, 130 + u * 12, "#e4542c", 0); blob(190, 288, 58, 110 + ((u + 2) % 4) * 14, "#e4542c", 0); blob(150, 286, 72, 150 + u * 10, "#f6a23a"); blob(150, 288, 36, 74, "#ffe88a");
};
/** fires per place (x, y, z, height), for the shots that can see them */
const FIRES: Record<string, [number, number, number, number][]> = {
  town: [[-5.4, D0, -106, 2.6], [5.3, D0, -118, 3.4], [-4.1, D0 + 1.1, -101, 1.5], [3.8, D0 + 2.2, -112, 1.9], [-12, D0 + 8, -125, 7]],
  france: [[21, D0 + 5, 48, 8], [16, D0 + 5, 48, 6], [25, D0 + 5, 48, 7], [-1.4, D0, 27, 1.3], [8, D0, 12, 1.4]],
  vagsoy: [[-22, D0 + 7, -36, 7], [-17, D0 + 7, -36, 5], [30, D0 + 5, -26, 6], [-27, D0 + 5, -36, 5]],
  brac: [[-7, D0, 1.4, 1.4], [14, D0 - 2, 30, 3.5]],
  camp: [[-2.6, D0, ROAD_Z - 2.2, 1.1]], // the Americans' watch fire
};
const CONFETTI = ["#d23b3b", "#f7f1e1", "#3f6fb5", "#f3d35a"];
/** what the air is doing in each place: flames, snow, embers, tracers, confetti, far drifting specks */
const ambience = (out: Stage, id: number, set: string, t: number, cam: CamInfo) => {
  const f = t * FPS, near = (dx: number, dz: number) => [cam.pos.x + dx, cam.pos.z + dz];
  const fires = id >= 29 ? [] : FIRES[set] ?? [];
  fires.forEach(([x, y, z, h], i) => { const u = (Math.floor(f / 3) + i) % 4; out.fx.push({ key: `flame${u}`, cw: 300, ch: 400, draw: flameCard(u), x, y: y + h * 0.45, z, w: h * 0.75, h }); });
  const flake = (n: number, key: string, cw: number, draw: (p: Pen) => void, fall: number, size: number, spread = 7, rise = false) => {
    for (let i = 0; i < n; i++) {
      const c = cam.pos, ox = (hh(i, 3) - 0.5) * 2 * spread, oz = (hh(i, 4) - 0.5) * 2 * spread, H = 7, y = (hh(i, 5) * H + (rise ? 1 : -1) * t * fall * (0.7 + hh(i, 6) * 0.6)) % H;
      out.fx.push({ key, cw, ch: cw, draw, x: c.x + ox + 0.25 * Math.sin(t * 1.3 + i), y: D0 + (y < 0 ? y + H : y), z: c.z + oz + 0.25 * Math.cos(t + i), w: size, h: size });
    }
  };
  if (set === "vagsoy") flake(70, "snowflake", 32, (p) => p.dot(16, 16, 13, "#ffffff"), 1.1, 0.055);
  if (set === "town" && id <= 5) flake(36, "ash", 32, (p) => p.dot(16, 16, 12, "#4a4750"), 0.5, 0.05);
  if (set === "france" && id >= 8) flake(34, "ember", 32, (p) => p.dot(16, 16, 13, "#ffb45a"), 0.8, 0.045, 8, true);
  if (set === "camp") flake(26, "ember2", 32, (p) => p.dot(16, 16, 13, "#c7d2ee"), 0.25, 0.03);
  if (set === "brac" || set === "verona") flake(18, "dust", 32, (p) => p.dot(16, 16, 12, "#fff1c9"), 0.12, 0.03, 6, true);
  if (id >= 29) {
    for (let i = 0; i < 60; i++) {
      const c = i % 4, y = D0 + 7 - ((t * 0.9 + hh(i, 2) * 7) % 7), ox = (hh(i) - 0.5) * 12, oz = hh(i, 1) * 14 - 7;
      if (Math.hypot(ox - cam.pos.x, y - cam.pos.y, -90 + oz - cam.pos.z) < 2.4) continue; // a flake this near the lens fills the frame
      out.fx.push({ key: `conf${c}`, cw: 40, ch: 24, draw: (p) => p.poly([[0, 0], [40, 0], [40, 24], [0, 24]], CONFETTI[c], 0), x: ox, y, z: -90 + oz, w: 0.13, h: 0.08, rot: t * 3 + i });
    }
  }
  // tracer fire across the sky in the night and on the hill
  if ((set === "france" && id >= 8) || set === "brac" || (set === "vagsoy" && id >= 21)) {
    for (let i = 0; i < 4; i++) {
      const dur = 0.7, u = ((t + hh(i, 8) * 3) % 1.9) / dur;
      if (u >= 1) continue;
      const a = hh(i, 9) * 2.2 - 1.1, d = 40 + i * 16, x0 = -30 + 12 * i, X = x0 + 60 * u, Y = D0 + 3 + 12 * u + i * 2, z = (set === "vagsoy" ? -1 : 1) * (d + 10 * a);
      out.fx.push({ key: "tracer", cw: 128, ch: 16, draw: (p) => p.poly([[0, 3], [128, 0], [128, 16], [0, 13]], "#ffd76a", 0), x: X, y: Y, z, w: 7, h: 0.28, rot: 0.2 });
    }
  }
};

/** the German line the arrow is aimed at, with a second rank behind it; the lead man (index 3) is posed by the shot itself unless `lead` */
const germanLine = (out: Stage, cam: CamInfo, t: number, expr: Expr, lead: boolean) => {
  for (let i = 0; i < 13; i++) {
    if (!lead && (i === 3 || i === 2)) continue; // 2 stands where the lead man falls
    const rear = i >= 7, x = rear ? -4.2 + (i - 7) * 1.7 : -3.6 + i * 1.2, z = rear ? LEAD_Z + 3.2 + (i % 2) * 0.9 : LEAD_Z + (i % 2 && i !== 3 ? 1.2 : 0);
    put(out, cam, t, 10 + i, GERMAN(i), `de${i % 4}`, x, z, { fo: { expr, facing: 0 } });
  }
};

/** the street party lining both pavements in the ending */
const partyCrowd = (out: Stage, cam: CamInfo, t: number) => {
  for (let i = 0; i < 26; i++) {
    const x = (i % 2 ? 1 : -1) * (2.7 + 0.9 * hh(i, 11)), z = i < 16 ? -108 + i * 1.05 : -86 + (i - 16) * 1.2;
    if (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 3.5) continue;
    const k = i % 5, cheer = i % 3 !== 1, o = k === 3 ? { ...BRITISH(i), rifle: false } : k === 4 ? { ...AMERICAN(i), rifle: false } : CIVILIAN(i);
    const y = D0 + 0.08 * Math.abs(Math.sin(t * 6 + i));
    put(out, cam, t, 20 + i, o, `party${k}${i % 6}`, x, z, { fo: { expr: i % 2 ? "laugh" : "grin", rig: cheer ? HANDS_UP : undefined }, rig: cheer ? "up" : "", shadow: false }, y);
    blob(out, x, D0, z);
  }
};

/** an explosion at (x, y, z): fireball and smoke cards plus rocks thrown out of it */
const explode = (out: Stage, cam: CamInfo, f: number, f0: number, x: number, y: number, z: number, w: number) => {
  const u = (f - f0) / 16;
  if (u < 0) return;
  if (u < 1) { const b = q(u, 16), W = w * (1 - smooth((u - 0.55) / 0.45)); out.fx.push({ key: `blast${b}`, cw: 700, ch: 700, draw: (p) => fxBlast(p, b), x, y: y + w * 0.13, z, w: W, h: W }); out.fx.push({ key: `puff${b}`, cw: 500, ch: 500, draw: (p) => fxPuff(p, b), x: x - w * 0.05, y: y + w * 0.09, z: z - 0.1, w: W * 0.82, h: W * 0.82 }); } // shrinks away: cards cannot fade, and vanishing whole popped
  const n = (f - f0) / FPS;
  if (n > 1.1) return;
  for (let j = 0; j < 9; j++) {
    const a = hh(j + f0, 31) * 2.6 + 0.27, v = (0.35 + 0.65 * hh(j + f0, 32)) * w * 1.1, X = x + Math.cos(a) * v * n, Y = y + 0.3 + Math.sin(a) * v * n - 7 * n * n, Z = z + (hh(j + f0, 33) - 0.25) * 6 * n;
    if (Y < y || Math.hypot(X - cam.pos.x, Y - cam.pos.y, Z - cam.pos.z) < 2.2) continue;
    const size = 0.16 + 0.2 * hh(j + f0, 34);
    out.fx.push({ key: `rock${j % 3}`, cw: 64, ch: 64, draw: (p) => p.poly([[8, 22 + (j % 3) * 4], [28, 6], [54, 14], [58, 44], [30, 58], [12, 46]], "#4b4346", 5), x: X, y: Y, z: Z, w: size, h: size, rot: n * 9 + j });
  }
};

/** where the men charging behind him run in the hook: [x, metres behind him] */
const RANKS: [number, number][] = [[-2.1, -2.3], [1.9, -1.7], [-0.9, -4], [3.1, -4.5], [-3.4, -5.1], [0.9, -6.6], [-2.2, -8], [2.3, -8.6], [-4.1, -9.2], [4.2, -10], [0, -11.2]];

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, f = t * FPS, s = shotById(id), k = (f - s.a) / (s.b - s.a);
  LNAME = s.light;
  findSun(cam, SUN);
  const P = (i: number, o: Outfit, key: string, x: number, z: number, po: Pose, y = D0, sc = 1) => put(out, cam, t, i, o, key, x, z, po, y, sc);
  const G = GERMAN(0), G1 = { ...GERMAN(1), rifle: false };
  /** a British soldier running at the lens / standing / crossing in profile */
  const gbRun = (i: number, x: number, z: number, expr: Expr) => P(i, BRITISH(i), `gb${i}`, x, z, { fo: { mode: "march", phase: ph(t + hh(i, 41), 1.9), expr, lift: 95 } }, D0 + 0.07 * Math.abs(Math.sin(t * 6 + i)));
  const gbCross = (i: number, x: number, z: number, expr: Expr, mirror = false, rate = 1.9) => P(i, BRITISH(i), `gb${i}`, x, z, { side: true, mirror, so: { mode: "march", phase: ph(t + hh(i, 41), rate), stride: 1.2, expr } });
  const deMarch = (i: number, x: number, z: number, expr: Expr = "stern") => P(i, GERMAN(i), `de${i}`, x, z, { fo: { mode: "march", phase: ph(t + hh(i, 42), 0.9), expr, lift: 40 } });
  switch (id) {
    case 1: { // HOOK: the charge comes straight at the lens with the army behind him and shells landing
      const z = hookZ(t);
      P(1, JACK_1941, "j41", 0, z, { fo: { mode: "march", phase: ph(t, 1.9), lift: 110, rig: FRONT_SWORD_HIGH }, rig: "high" }, D0 + 0.08 * Math.abs(Math.sin(t * 6)));
      RANKS.forEach(([x, d], n) => { if (n !== 4 || f < 46) gbRun(2 + n, x, z + d, n % 3 === 1 ? "scream" : "yell"); });
      if (f >= 46) { const n = (f - 46) / FPS, x = RANKS[4][0] - 3 * n, y = D0 + 7.5 * n - 7 * n * n; if (y > D0) P(6, BRITISH(6), "gbF", x, hookZ(46 / FPS) + RANKS[4][1], { fo: { mode: "fall", expr: "shock" }, roll: n * 8, shadow: false }, y); }
      explode(out, cam, f, -7, -5.5, D0, z - 11 + 1.5, 13); explode(out, cam, f, 26, 5.5, D0, -103, 11); explode(out, cam, f, 44, -3.5, D0, -100, 13);
      break;
    }
    case 2: { // the list, one beat each: the sword goes up, the bow looses, the pipes play, and the war keeps running behind him
      for (let n = 0; n < 5; n++) gbCross(2 + n, -6 + (f - 70) * 0.145 + n * 1.8, JZ - 5.5 - (n % 2) * 1.6, n % 2 ? "yell" : "nervous");
      if (f < 88) { const w = spring([[0, 0], [70, -0.14], [74, 1]], f), rig = RIG_SLASH(lerpQ([-0.3, 0.3], [0.42, -0.74], w), q(-50 + 62 * w, 8)); P(1, JACK_1941, "j41", 0, JZ, { side: true, so: { mode: "lunge", rig }, rig: "sl" + q(w, 40) });
        const b = (f - 75) / 9; if (b >= 0 && b < 1) { const r = q(Math.sin(Math.PI * b), 9), R = 120 * r; out.fx.push({ key: `glint${r}`, cw: 256, ch: 256, draw: (p) => p.poly([[128, 128 - R], [128 + R * 0.12, 128 - R * 0.12], [128 + R, 128], [128 + R * 0.12, 128 + R * 0.12], [128, 128 + R], [128 - R * 0.12, 128 + R * 0.12], [128 - R, 128], [128 - R * 0.12, 128 - R * 0.12]], "#ffffff", 0), x: 0.72, y: D0 + 2.95, z: JZ + 0.05, w: 0.9, h: 0.9 }); } }
      else if (f < 103) {
        const loosed = f >= 98, u = smooth((f - 88) / 8), rig = loosed ? { ...RIG_BOW(0), over: (c: Parameters<NonNullable<SideRig["over"]>>[0]) => longbow(c.p, c.hF, c.hN, c.u, c.HH, false) } : RIG_BOW(u);
        P(1, JACK_1941, "j41", 0, JZ, { side: true, so: { mode: "lunge", rig }, rig: loosed ? "bowL" : "bow" + q(u, 8) });
        if (loosed) out.fx.push({ key: "arrowfly", cw: 256, ch: 32, draw: (p) => { p.stroke([[20, 16], [216, 16]], 5, "#c9a772"); p.poly([[216, 7], [250, 16], [216, 25]], "#8d949c", 3); p.poly([[8, 6], [40, 16], [8, 26]], "#d84a3a", 3); }, x: 0.95 + 0.6 * (f - 98), y: D0 + 1.42, z: JZ + 0.05, w: 0.9, h: 0.11 });
      } else { P(1, JACK_1941, "j41", 0, JZ, { side: true, so: { rig: RIG_PIPES }, rig: "pipes" }); note(out, t, 1, -0.55, D0 + 1.6, JZ, 0.3); note(out, t, 2, -0.3, D0 + 1.9, JZ, 0.24); }
      explode(out, cam, f, 82, 6, D0, JZ - 9, 10); explode(out, cam, f, 110, -4, D0, JZ - 8, 10);
      break;
    }
    case 5: { // "and lived": shells land closer and closer, only his eyes move, the last one throws his hat
      P(1, JACK_1941, "j41", 0, JZ, { fo: { facing: 1 } });
      gbCross(2, -3.2 + (f - 126) * 0.14, JZ - 6, "scream"); gbCross(3, 3.4 - (f - 126) * 0.16, JZ - 7.5, "scream", true);
      explode(out, cam, f, 124, -4.2, D0, JZ - 8, 10); explode(out, cam, f, 134, 4.5, D0, JZ - 8, 11); explode(out, cam, f, 148, 0.3, D0, JZ - 8, 22);
      break;
    }
    case 7: {
      const z = yardZ(t);
      P(1, JACK_1940, "j40", YARD_X, z, { side: true, mirror: true, so: { mode: "march", phase: ph(t, 1.1), stride: 0.82, rig: RIG_SCABBARD }, rig: "scab" });
      for (let n = 0; n < 7; n++) P(2 + n, BRITISH(2 + n), `gb${2 + n}`, YARD_X + [-0.2, 0.2, -0.35, 0.3, -0.1, 0.35, -0.3][n], z - 0.95 * (n + 1), { side: true, mirror: true, so: { mode: "march", phase: ph(t + 0.3 * (n + 1), 1.1), stride: 0.82, expr: n % 2 ? "neutral" : "nervous" } });
      break;
    }
    case 8: {
      const z = germanZ(t);
      deMarch(1, 0, z);
      ([[1, 2.6], [-1, 2.2], [1.9, 5.5], [-1.9, 5], [0.3, 6.6], [-2.8, 7.8], [2.9, 8.2], [-0.9, 9.8], [1.4, 10.4], [-3.6, 11], [3.6, 11.6], [0, 13], [-2.2, 13.6], [2.3, 14.2]] as const).forEach(([x, d], n) => deMarch(2 + n, x, z + d));
      break;
    }
    case 9: { // two rings of rifles closing on one man
      P(1, JACK_1940, "j40", RING[0], RING[1], { fo: { facing: 0 } });
      const aim = { ...G, rifle: false };
      for (let i = 0; i < 24; i++) {
        const inner = i < 12, m = inner ? 12 : 12, a = ((inner ? i : i - 12 + 0.5) / m) * Math.PI * 2 + 0.2, d = (inner ? 0 : 1.7) + 5.6 - 3.1 * smooth((f - 395 - (i % 12) * 2) / 50), x = RING[0] + d * Math.cos(a), z = RING[1] + d * Math.sin(a), v = viewOf(cam, x, z, -Math.cos(a), -Math.sin(a));
        if (Math.hypot(x - cam.pos.x, z - cam.pos.z) < 1.4) continue; // the descent passes through the ring
        P(2 + i, v.side ? aim : G, v.side ? "deA" : `de${i % 4}`, x, z, { side: v.side, mirror: v.mirror, fo: { expr: "stern" }, so: { mode: "lunge", expr: "stern", rig: RIG_AIM }, rig: v.side ? "aim" : "" });
      }
      break;
    }
    case 11: // guns against medieval steel, each man with his side behind him
      P(1, JACK_1940, "j40", 1.0, 0, { side: true, so: { mode: "lunge", rig: RIG_SWORD_POINT }, rig: "point" });
      P(2, { ...G, rifle: false }, "deA", -1.0, 0, { side: true, mirror: true, so: { mode: "lunge", expr: "stern", rig: RIG_AIM }, rig: "aim" });
      ([[2.3, 2.6], [3.0, 4.4], [1.8, 5]] as const).forEach(([x, z], n) => P(3 + n, BRITISH(3 + n), `gb${3 + n}`, x, z, { fo: { expr: "nervous", facing: -1 } }));
      ([[-2.2, 2.3], [-3.2, 3.6], [-1.6, 4.6], [-2.6, 5.6]] as const).forEach(([x, z], n) => P(6 + n, GERMAN(6 + n), `de${6 + n}`, x, z, { fo: { expr: "stern", facing: 1 } }));
      break;
    case 12: {
      const u = spring([[0, 0], [640, 1]], f);
      P(1, JACK_1940, "j40", -0.55, 2.5, { fo: { facing: f < 640 ? 0 : 1, rig: { ...FRONT_SWORD_REST, R: lerpQ([0.1, 0.1], [0.16, 0.42], u) } }, rig: "stab" + q(u, 12) });
      const z = 14 - 21.5 * clamp01(((f - 587) / 53) * 1.05);
      ([[0.95, 0], [1.6, 4], [-1.7, 7], [2.5, 8.5], [-2.6, 2.6], [0.2, 11], [-0.9, 12.6]] as const).forEach(([x, d], n) => { if (z + d > -3.4) P(2 + n, BRITISH(2 + n), `gb${2 + n}`, x + 0.1 * Math.sin(t * 9 + n), z + d, { fo: { mode: "march", phase: ph(t + 0.3 * n, 1.9), expr: n % 2 ? "shock" : "nervous", lift: 90 } }); });
      break;
    }
    case 14: {
      const rise = smooth((f - 692) / 26), draw = smooth((f - 736) / 24);
      P(1, JACK_1940, "j40", 1.0, -0.5, { side: true, so: { mode: "lunge", rig: RIG_BOW(draw) }, rig: "bow" + q(draw, 8), shadow: false }, D0 - 1.05 + 1.05 * rise);
      germanLine(out, cam, t, f > 790 ? "shock" : "stern", true);
      break;
    }
    case 16: {
      const u = smooth((f - 876) / 22), hit = f >= 876;
      germanLine(out, cam, t, "shock", false);
      P(1, { ...G, rifle: false }, "deF", 0, LEAD_Z, { fo: { mode: hit ? "fall" : "stand", expr: hit ? "dazed" : "shock", rig: hit ? ARROW_CHEST : undefined, hatLift: hop(f, 876, 40, 12), hatTilt: 20 * stepR(f - 876) }, roll: -1.35 * u, rig: hit ? "hit" : "" });
      if (hit && f < 884) { const b = q((f - 876) / 8, 8); out.fx.push({ key: `hit${b}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, b, "#fff3b0"), x: 0, y: D0 + ARROW_Y, z: LEAD_Z - 0.05, w: 0.9, h: 0.9 }); }
      break;
    }
    case 19: { // he leads the whole commando up the deck and, once the ramp lands, at a run off the craft, still playing
      const z = rampZ(t), run = t >= LAND_T, stride = run ? 1.2 : 0.8, ph0 = landPhase(t);
      P(1, JACK_1941, "j41", 0, z, { side: true, so: { mode: "march", phase: ph(ph0), stride, rig: RIG_PIPES }, rig: "pipes" }); for (const n of [1, 2, 3]) note(out, t, n, -0.5 - 0.3 * n, D0 + 1.7, z, 0.28);
      ([[0.55, 1.5], [-0.5, 2.6], [0.45, 3.8], [-0.45, 4.9], [0.5, 6.1], [-0.4, 7.2]] as const).forEach(([x, d], n) => P(2 + n, BRITISH(2 + n), `gb${2 + n}`, x, z + d, { side: true, so: { mode: "march", phase: ph(ph0 + 0.3 * n), stride, expr: n % 2 ? "nervous" : "neutral" } }));
      break;
    }
    case 20: { // jaws drop in a wave along the post, helmets jump on "stunned"
      const pop = (n: number) => ({ hatLift: hop(f, 1031 + n * 2, 34, 10), expr: (f < 1020 + n * 2 ? "stern" : "shock") as Expr });
      P(1, G1, "deP", 0, -3, { fo: { facing: 1, look: 0, ...pop(0) } }); P(2, GERMAN(2), "de2", 0.85, -3.8, { fo: { facing: -1, look: 0, ...pop(1) } }); P(3, GERMAN(3), "de3", -0.85, -3.6, { fo: { facing: 1, look: 0, ...pop(2) } });
      ([[1.75, -5], [-1.8, -4.9], [0.3, -5.6], [-0.9, -6.4], [1.2, -6.8]] as const).forEach(([x, z], n) => P(4 + n, GERMAN(4 + n), `de${4 + n}`, x, z, { fo: { look: 0, ...pop(3 + n) } }));
      for (const [n, x] of [[1, -1.3], [2, 1.25], [3, -1.05], [4, 1.05]] as const) note(out, t, n, x, D0 + 1.15, -1.6, 0.22);
      break;
    }
    case 21: {
      if (f < 1122) P(1, JACK_1941, "j41", chargeX(t), 0, { side: true, so: { mode: "march", phase: ph(t, 1.9), stride: 1.25, rig: RIG_SWORD_UP }, rig: "up" });
      else P(1, JACK_1941, "j41", chargeX(t), 0, { side: true, so: { mode: "lunge", rig: RIG_SWORD_POINT }, rig: "point" });
      ([[-1.9, -0.9], [-3.1, -1.8], [-4.4, -0.7], [-5.6, -1.5], [-6.8, -1]] as const).forEach(([d, z], n) => { const x = Math.min(chargeX(t) + d, 0.9 + d * 0.55); gbCross(10 + n, x, z, n % 2 ? "yell" : "scream"); });
      P(2, G1, "deP", 3.6, -1.2, { fo: { expr: "shock", facing: -1, rig: f >= 1112 ? HANDS_UP : undefined, hatLift: hop(f, 1112, 28, 9) }, rig: f >= 1112 ? "up" : "" });
      const up = (n: number) => f >= 1118 + n * 3;
      ([[2.7, -2.6], [4.1, -3], [3.3, -3.7], [5, -2.4], [2, -4], [4.5, -4.3], [5.7, -3.6]] as const).forEach(([x, z], n) => P(3 + n, { ...GERMAN(n + 2), rifle: false }, `deB${n}`, x, z, { fo: { expr: up(n) ? "shock" : "nervous", rig: up(n) ? HANDS_UP : undefined, hatLift: hop(f, 1118 + n * 3, 24, 8) }, rig: up(n) ? "up" : "" }));
      break;
    }
    case 24: {
      P(1, JACK_1941, "j41", 0, 0, { side: true, so: { rig: RIG_PIPES }, rig: "pipes" }); note(out, t, 1, -0.7, D0 + 1.7, 0, 0.26);
      ([[1.5, 2.2], [-1.2, 3.1], [2.3, 4.3], [-2.2, 5]] as const).forEach(([x, z], n) => P(2 + n, BRITISH(2 + n), `gb${2 + n}`, x, z, { side: true, so: { mode: "lunge", expr: "nervous", rig: RIG_AIM }, rig: "aim" }));
      ([[-3, 15], [2, 17], [-0.5, 19], [4, 15.5], [-5, 18]] as const).forEach(([x, z], n) => P(7 + n, GERMAN(7 + n), `de${7 + n}`, x, z, { fo: { mode: "march", phase: ph(t + 0.2 * n, 1.2), expr: "stern", lift: 60 } }));
      if (f < 1283) for (const [f0, x0, gz] of [[1259, -1.55, -1.1], [1268, -1.7, -0.7]] as const) { if (f < f0) continue; const u = clamp01((f - f0) / (1283 - f0)), x = x0 + 0.95 * u, gy = D0 + 0.09 + 0.5 * Math.abs(Math.sin(u * 7)) * (1 - u);
        out.fx.push({ key: "grenade", cw: 200, ch: 200, draw: (p) => { p.ell(100, 110, 42, 56, "#4a5442", 7); p.poly([[84, 50], [116, 50], [112, 26], [88, 26]], "#6d747c", 6); p.stroke([[116, 40], [150, 70]], 7, "#b8bcc2"); for (const y of [80, 110, 140]) p.stroke([[66, y], [134, y]], 4, "#2a3026"); }, x, y: gy + 0.1, z: gz, w: 0.42, h: 0.42, rot: u * 9 }); }
      else { const b = q((f - 1283) / 14, 14); if (b < 1) out.fx.push({ key: `blast${b}`, cw: 700, ch: 700, draw: (p) => fxBlast(p, b), x: -0.6, y: D0 + 0.9, z: -0.9, w: 4, h: 4 }); }
      break;
    }
    case 25: {
      P(1, JACK_1941, "j41", -1.05, 0, { fo: { mode: "fall", headTilt: 0 }, roll: 1.45 }, D0 + 0.42);
      const u = q(t % 1, 12);
      out.fx.push({ key: `stars${u}`, cw: 500, ch: 500, draw: (p) => fxStars(p, u), x: 0.45, y: D0 + 0.8, z: -0.1, w: 0.8, h: 0.8 });
      P(2, G, "de", -0.55, -2.3, { side: true, mirror: true, so: { expr: "stern" } });
      P(3, GERMAN(3), "de3", 0.9, 1.5, { fo: { expr: "skeptic", facing: -1 } }); P(4, GERMAN(4), "de4", -2.2, 1.9, { fo: { expr: "smug", facing: 1 } });
      break;
    }
    case 26: { // one take: tunnel, walk, the Americans
      const out0 = f < 1355, x = escX(f), z = escZ(f), u = smooth((f - 1329) / 26), road = f >= 1416;
      if (out0) P(1, JACK_WORN, "jw", 0, 0, { fo: {}, shadow: false }, D0 - 1.15 + 1.15 * u);
      else P(1, JACK_WORN, "jw", x, z, { side: true, mirror: road, so: { mode: "march", phase: ph(escPhase(f)), stride: road ? 0.7 : 0.9, rig: RIG_SCABBARD }, rig: "scab" });
      if (f < 1400) ([[-4.5, 1.5], [-6.5, 2.4], [3.6, 3.2]] as const).forEach(([gx, gz], n) => P(2 + n, GERMAN(2 + n), `de${2 + n}`, gx + 0.5 * (f - 1329) * 0.03, gz, { side: true, so: { mode: "march", phase: ph(t + n * 0.3, 0.6), stride: 0.5, expr: "smug" } }));
      if (f >= 1395) {
        const shock = (n: number) => f > 1430 + n * 2;
        P(5, AMERICAN(0), "us", -0.62, ROAD_Z + 0.2, { fo: { expr: shock(0) ? "shock" : "neutral", facing: 1, look: 1, hatLift: hop(f, 1430, 30, 9) } });
        ([[-1.5, -1.2], [-0.4, -1.9], [-2.2, -2.3], [-2.9, -1.4], [-1.2, -3]] as const).forEach(([ax, az], n) => P(6 + n, AMERICAN(1 + n), `us${1 + n}`, ax, ROAD_Z + az, { fo: { expr: shock(n + 1) ? "shock" : "neutral", facing: 1, look: 0.6, hatLift: hop(f, 1430 + (n + 1) * 2, 26, 9) } }));
      }
      break;
    }
    case 29: {
      if (f < 1547) P(1, JACK, "j", JACK_END_X, strollZ(t), { side: true, mirror: true, so: { mode: "march", phase: ph(t, 0.8), stride: 0.62, rig: RIG_SCABBARD }, rig: "scab" });
      else if (f < 1617) P(1, JACK, "j", JACK_END_X, -89.5, { fo: { facing: 1, rig: FRONT_SWORD_REST }, rig: "rest" });
      else { const u = smooth((f - 1640) / 15), R0: FrontRig = { ...FRONT_SHEATHE, R: lerpQ([0.22, 0.2], [-0.28, 0.62], u), over: (c) => claymore(c.p, c.hN, 215, c.u, 1 - 0.8 * u) }; P(1, JACK, "j", JACK_END_X, -89.5, { fo: { facing: 1, rig: R0 }, rig: "sh" + q(u, 8) }); }
      P(2, { ...BRITISH(1), rifle: false, hat: "cap", cap: "#7a6f45", buttons: "#e8c45a", belt: null }, "off", 0.62, -89.5, { fo: { expr: f > 1590 ? "nervous" : "neutral", facing: -1, look: f > 1590 ? -0.4 : -1 } });
      partyCrowd(out, cam, t);
      break;
    }
  }
  ambience(out, id, s.set, t, cam);
  return out;
};
export { FPS };
