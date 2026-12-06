// BORN-LORE STYLE ENGINE (copy of src/engine, 2026-11-19): characters with `head3d` get a 3D real-person head (head3d.ts)
// on a short neck instead of the bean head. Edit only for the born-lore style; the shared engine stays as it was.
// Pudding (2026-11-11): the pudding toon additions (glasses, tie, vest, badge, tee, "evil" face + glow eyes, cell / phone /
// sandwich holds, the 1999 outfits GUY..volunteer) and its r18 hair / cap / spiral fixes moved here; Pudding imports this file.
// Our own flat 2D cartoon cast (riflemen, officer, townsfolk, kid, parent) + 2D effects, drawn on a canvas.
// Construction v2 (characters.md, our own cast): superellipse heads (pointed crown 1.75 / full jaw 2.3, chin taper,
// seeded side bulge + tilt), bean torsos, single-stroke limbs with ink-dot hands, a thick-thin plum outline weighted
// away from the light, soft painted crescents, deadpan lidded eyes, no blush, no catchlights.
// Design space 600 x 1000 units (soles at y = 975); the canvas transform scales it.
import { renderHead, faceOf, MODELS, type Face, type V3 } from "./head3d";
export const INK = "#241726";
/** round 6 (refs 04 f360 / f240, 13 f480 / f1680): limbs are dark navy TUBES, not ink: a thin dark edge, a navy core
 *  (#1f193d-#221f43) and a pale stripe on the lit side (#433b5e). Pen.stroke / Pen.dot draw this colour as a tube / ball. */
export const LIMB = "#231d42";
const LIMB_HI = "#4b4472";
export const SKIN = "#ffe2c2";
const WHITE = "#ffffff";
const MOUTH = "#5a1e28";
const TONGUE = "#e86e78";
type C3 = [number, number, number];
const SH_SKIN: C3 = [0.96, 0.86, 0.84]; // measured shadow/lit ratio on skin heads
const SH_BODY_C: C3 = [0.72, 0.8, 0.86]; // round 5: torso far-edge crescent (ref 04: 46,162,161 on 89,206,197)
const SH_SKIN_C: C3 = [0.8, 0.83, 0.96]; // round 5: front-head crescent, lavender (ref 04: 178,177,201 on a cool white)
const SH_CLOTH: C3 = [0.64, 0.66, 0.74]; // torsos: lit side -> far side ~0.65
const SH_FELT: C3 = [0.62, 0.62, 0.7];

export type Build = "adult" | "stout" | "kid" | "tall" | "fat";
export type Outfit = {
  jacket: string; pants: string; boots: string; hat?: string | null; belt?: string | null; buttons?: string; rifle?: boolean;
  /** Pudding r18 hair (2026-11-12: Pudding only, so Harald / Weinsberg keep their approved hair): solid hair, lower cap brim, quieter bun spiral */
  pud?: boolean;
  sash?: string; sword?: boolean; moustache?: string; skin?: string; head?: number; cap?: string; hair?: string; dress?: string;
  /** r12 orbit turn (ref 13 hook f56-94): hair showing under the hat at the back of the head, a crescent on the side away
   *  from the face that grows as the head turns (and covers the head from behind) */
  backHair?: string;
  /** V-2 ride (2026-11-18, note #260, opt-in): profile cards (bodySide) draw the outfit's own head details too: the back hair
   *  under the hat (backHair), an ear, and the side-part lock on the forehead (part "lock"); without it a profile head is a
   *  bare egg that does not read as the character */
  sideFace?: boolean;
  build?: Build;
  /** Egypt short: white kilt over the hips, broad bead collar, beard ("false" = the pharaoh's plaited one, else a
   *  full curled beard of that colour), hood/crown cloth colour, tunic trim colour */
  kilt?: string; collar?: string; beard?: string; cloth?: string; trim?: string;
  /** dress trim as a plain hem band only (no rosette rows) */
  plain?: boolean;
  /** Egypt short: quiver on the back (archers), royal cape (pharaoh) */
  quiver?: boolean; cape?: string;
  /** r10 royal: a striped gold apron hanging from the kilt belt, gold bands on the upper arms */
  apron?: string; armbands?: string;
  /** tunic hem below the torso bottom, in head heights (0.5 = above the knee, 1.1 = mid-calf robe) */
  hem?: number;
  /** Weinsberg (real 12th-c. dress): mail hauberk texture on the dress; the under-tunic hem showing below it; a neckline
   *  band; embroidered orphrey bands (centre front + hem); a knotted girdle with hanging ends; a mantle pinned at the
   *  right shoulder, draped across the chest */
  mail?: boolean; under?: string; neck?: string; orphrey?: string; girdle?: string; mantle?: string;
  /** Weinsberg wives (ref 11 / 03 / 16 women): textured hair styles under hat "lady" */
  style?: "bun" | "braids" | "crown";
  /** Harald (Sicily 1040, user refs 26/27 + Skylitzes): Varangian lamellar plates over the mail; a quilted gambeson
   *  (Byzantine garrison, ref 13); a Greek-rite bishop's omophorion (white band with crosses, ref 01); a brocade
   *  pattern colour on a gold phelonion (priests, ref 17) */
  lamellar?: boolean; quilt?: boolean; omophorion?: string; brocade?: string;
  /** Pudding (1999 California): glasses frame colour; a necktie; a vest / suit jacket over the shirt (`jacket` is then
   *  the shirt showing in the V); a name badge on the left chest */
  glasses?: string; tie?: string; vest?: string; badge?: string; tee?: boolean;
  /** Edison vs Tesla (1890, user photo refs): a centre / side parting on hat "hair" (curved hairline, part line, combed
   *  strands, pomade sheen); horizontal convict stripes of this colour over the jacket (and on a "pillbox" cap); a high
   *  wing collar (the tie drawn as a plain cravat); a gold watch chain across the vest; a bow tie of this colour */
  /** Edison take C (Harold P. Brown, realrefs 14): a big drooping walrus moustache over the upper lip */
  walrus?: boolean;
  part?: "centre" | "side" | "back" | "lock"; stripes?: string; wing?: boolean; chain?: string; bow?: string; neat?: boolean;
  /** a convict's chest number patch (text) */
  patch?: string;
  /** Ghost Army v7 (user 2026-11-15: "the ghost mask needs to be cloth and fit perfectly"): a cloth balaclava of this colour
   *  over the whole head (drawn ON the head ball, so it turns, bobs and fits with it), a bone-white skull printed on it: dark
   *  sockets round the eye holes (the eyes show through), a nose patch and a row of printed teeth over the mouth */
  mask?: string;
  /** a real person's head structure (Tesla, from the user's turnaround card): drawn head taller (long) and narrower than
   *  the layout head (body proportions stay), chin taper (egg) and jaw exponent, heavier brows, a nose line, ears that
   *  turn with the head */
  face?: { long?: number; narrow?: number; taper?: number; jaw?: number; brow?: number; nose?: boolean; ears?: boolean; folds?: boolean; bulb?: boolean };
  /** Ghost Army (1945, Bundesarchiv portraits): `brush` = a toothbrush moustache the width of the nose (part "lock" = parted high
   *  on his left, the forelock falling over his right brow; face.bulb = a fleshy nose tip with a nostril wing); `fabric` = a user
   *  cloth texture key (setFabric) soft-lit into the jacket / coat (the new ref's quilted / ribbed / studded cloth); `ww2` =
   *  uniform details: collar tabs (+ gold embroidery when `cord`), breast eagle, four pocket flaps, Iron Cross, shoulder boards,
   *  greatcoat lapels + double button rows, a cap band / cord / badge colour (hat "visor"), US general's stars, belt + pouches */
  brush?: boolean; fabric?: string;
  /** Ghost Army 2026-11-14 (user: "add real pants for hitler"): cloth trousers in the pants colour over the stick legs (front view) */
  trousers?: boolean;
  ww2?: { tabs?: string; eagle?: string; pockets?: boolean; iron?: boolean; boards?: string; lapels?: string; cord?: string; band?: string; badge?: string; stars?: number; pouches?: boolean; web?: string; collar?: boolean;
    /** V-2 ride (British SD 1944): medal ribbon bars over the left pocket (each entry "c1/c2/c3" = its stripes); a Sam Browne
     *  belt of this leather colour (brass frame buckle, D-rings) with the cross strap over his right shoulder unless samCross false */
    ribbons?: string[]; sam?: string; samCross?: boolean };
  /** Thief bell (Wild West, 2026-11-16): a tin star of this colour on the left chest; a low-slung cartridge gun belt of this
   *  leather colour with a holstered revolver on his right hip; a knotted neck bandana of this colour; hands drawn as
   *  skin-coloured mitts of this colour instead of ink dots (ArmPose.dirty paints them boot-polish black) */
  star?: string; gunbelt?: string; bandana?: string; hand?: string;
  /** thief bell r2 (refs: plaid flannel, ribbed knit, pinstripe vests): a woven pattern over the shirt; suspenders of this
   *  colour; hair of this colour showing at the temples under a hat; shirt collar points; a cowboy hat's shape; the holster
   *  left off the card (a real 3D holster is attached in the world) */
  pattern?: { kind: "plaid" | "knit" | "pinstripe"; c: string; c2?: string }; braces?: string; tufts?: string; points?: boolean;
  brim?: "cattle" | "flat" | "slouch" | "peak"; holster3d?: boolean;
  /** the fabric tile size in head heights (default FAB_K = 0.9): bigger = the weave reads at sheet / wide-shot size */
  fabricK?: number;
  /** a real 3D star (setProps3D's badge hook) in place of the drawn one */
  star3d?: boolean;
  /** V-2 ride (Churchill, 1940s photos): an open suit coat of this colour over the waistcoat (two fronts + satin lapels, the
   *  waistcoat showing in the gap), a pocket square of this colour on its breast, polka dots of this colour on the bow tie */
  suit?: string; square?: string; bowDots?: string;
  /** Heist (GTA gold vault, 2026-11-18, user: "cj needs a tank top"): a sleeveless tank top (a scoop neck + armholes, the skin
   *  showing; front view); a goatee of this colour (a chin patch joined to the moustache); square glasses frames; a hat band
   *  colour for the bowler / top hat (default: the coat colour) */
  tank?: boolean; goatee?: string; squareGlasses?: boolean; band?: string;
  /** born-lore style: a 3D real-person head (head3d.ts) on a neck in place of the bean head; the value names the head model */
  head3d?: string;
  /** born-lore: a turtleneck roll over the lower neck, in the `jacket` (shirt) colour */
  turtle?: boolean;
  /** born-lore cast (Brucie, Elizabeta): a gold neck chain hanging over the shirt front, this colour */
  neckChain?: string;
};
type P2 = [number, number];

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const mul = (c: string, m: C3) => {
  const n = parseInt(c.slice(1), 16);
  const ch = (v: number, k: number) => Math.min(255, Math.round(v * k)).toString(16).padStart(2, "0");
  return `#${ch((n >> 16) & 255, m[0])}${ch((n >> 8) & 255, m[1])}${ch(n & 255, m[2])}`;
};
export const shade = (c: string, k: number) => mul(c, [k, k, k]);
export const mix = (a: string, b: string, t: number) => {
  const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16);
  const ch = (s: number) => Math.round(((A >> s) & 255) * (1 - t) + ((B >> s) & 255) * t).toString(16).padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
};
/** Ghost Army (2026-11-14, new ref "the cart video": real cloth texture on every coat): user cloth textures (Poly Haven diffuse
 *  maps) registered under a key, stored as a neutral grey detail map (mean 128, contrast x gain) so soft-light adds the weave
 *  without shifting the cloth colour. Opt-in per outfit (`fabric`); an unregistered key draws nothing. */
const FABRIC: Record<string, HTMLCanvasElement> = {};
export const setFabric = (key: string, img: CanvasImageSource, px = 512, gain = 2.4) => {
  const c = document.createElement("canvas"); c.width = c.height = px;
  const g = c.getContext("2d", { willReadFrequently: true })!; g.filter = "grayscale(1)"; g.drawImage(img, 0, 0, px, px); g.filter = "none";
  const d = g.getImageData(0, 0, px, px), a = d.data; let m = 0;
  for (let i = 0; i < a.length; i += 4) m += a[i];
  m /= a.length / 4;
  for (let i = 0; i < a.length; i += 4) a[i] = a[i + 1] = a[i + 2] = Math.max(0, Math.min(255, 128 + (a[i] - m) * gain));
  g.putImageData(d, 0, 0); FABRIC[key] = c;
};
/** Ghost Army (2026-11-15, user on the Blender look: "cartoonish reflections ... even in the character", picked "shine on
 *  hard parts"; ref = the Cart video's hwacha part, white specular streaks on helmets): crisp white glints on hard parts
 *  (helmet + cap streaks, cap peaks, buttons, buckles, the Iron Cross, boot toes). OFF by default (0): every other short
 *  draws exactly as before; a short opts in with setShine(k), k = strength 0..1. */
let SHINE = 0;
export const setShine = (k = 1) => { SHINE = Math.max(0, Math.min(1, k)); };
/** a small white glint (upper-left of a round hard part, r = the part's radius) */
const glint = (p: Pen, x: number, y: number, r: number) => {
  if (!SHINE) return;
  const g = p.g; g.save(); g.globalAlpha = 0.92 * SHINE;
  p.ell(x - 0.32 * r, y - 0.34 * r, 0.42 * r, 0.3 * r, "#ffffff", 0, 0, 360, -30); g.restore();
};
/** soft-light the fabric over the current clip; the weave rides the body (anchor ox, oy) and turns with p.rot */
const fabricOn = (p: Pen, key: string | undefined, box: [number, number, number, number], scale: number, ox: number, oy: number, k = 0.9) => {
  const src = key ? FABRIC[key] : undefined; if (!src) return;
  const g = p.g, pat = g.createPattern(src, "repeat"); if (!pat) return;
  let m = new DOMMatrix().translateSelf(ox, oy).scaleSelf(scale);
  if (p.rot) { const [an, rx, ry, dx = 0, dy = 0] = p.rot as number[]; m = new DOMMatrix().translateSelf(rx + dx, ry + dy).rotateSelf((an * 180) / Math.PI).translateSelf(-rx, -ry).multiply(m); }
  pat.setTransform(m);
  g.save(); g.globalCompositeOperation = "soft-light"; g.globalAlpha *= k; g.fillStyle = pat;
  g.fillRect(box[0] - 120, box[1] - 120, box[2] - box[0] + 240, box[3] - box[1] + 240); g.restore();
};
/** a small spread eagle badge (head, wings swept up and out, tail); k = how far it faces the lens */
const eagleAt = (p: Pen, x: number, y: number, u: number, k: number, col: string) => {
  for (const sd of [-1, 1]) p.poly([[x + sd * 1.5 * u * k, y], [x + sd * 6 * u * k, y - 4.5 * u], [x + sd * 11 * u * k, y - 3.5 * u], [x + sd * 9 * u * k, y + 0.5 * u], [x + sd * 4 * u * k, y + 2.5 * u]], col, 0.7 * u);
  p.ell(x, y - 2.5 * u, 1.8 * u * Math.max(0.5, k), 1.8 * u, col, 0.6 * u);
  p.poly([[x - 1.8 * u * k, y], [x + 1.8 * u * k, y], [x + 2.6 * u * k, y + 5 * u], [x - 2.6 * u * k, y + 5 * u]], col, 0.6 * u);
};
/** deterministic per-character random in [0, 1) */
const rnd = (seed: number, k: number) => { const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const rotPts = (pts: P2[], a: number, cx: number, cy: number): P2[] =>
  pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const rotAbout = (q: P2, a: number, c: P2): P2 => rotPts([q], a, c[0], c[1])[0];
/** a narrow tunic outline: rounded shoulders (half width wt at y0), straight A-line sides to a softly curved hem (wb) */
const tunicPts = (cx: number, y0: number, y1: number, wt: number, wb: number, r: number): P2[] => {
  const out: P2[] = [];
  for (let k = 0; k <= 6; k++) { const a = Math.PI + (Math.PI / 2) * (k / 6); out.push([cx - wt + r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]); }
  for (let k = 0; k <= 6; k++) { const a = -Math.PI / 2 + (Math.PI / 2) * (k / 6); out.push([cx + wt - r + Math.cos(a) * r, y0 + r + Math.sin(a) * r]); }
  const rb = Math.min(2.6 * r, 0.75 * wb); // rounded bottom corners: the ref bodies are soft pills / eggs
  for (let k = 0; k <= 6; k++) { const a = (Math.PI / 2) * (k / 6); out.push([cx + wb - rb + Math.cos(a) * rb, y1 - rb + Math.sin(a) * rb]); }
  for (let k = 0; k <= 6; k++) { const a = Math.PI / 2 + (Math.PI / 2) * (k / 6); out.push([cx - wb + rb + Math.cos(a) * rb, y1 - rb + Math.sin(a) * rb]); }
  return out;
};
/** fabric repeat: one 512 px texture tile spans this many head heights */
const FAB_K = 0.9;
const lerp2 = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** smooth curve from a through (near) k to b, as a polyline */
const curve = (a: P2, k: P2, b: P2, n = 10): P2[] => {
  const c: P2 = [2 * k[0] - (a[0] + b[0]) / 2, 2 * k[1] - (a[1] + b[1]) / 2], out: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = 1 - t;
    out.push([s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]]);
  }
  return out;
};

export const RIFLEMAN: Outfit = { jacket: "#357650", pants: "#3d4440", boots: INK, hat: "shako", belt: "#f1efe6", buttons: "#d9dde0", rifle: true };
export const OFFICER: Outfit = { ...RIFLEMAN, hat: "shako_tall", buttons: "#e8c45a", sash: "#c0353a", sword: true, moustache: "#4a3020", rifle: false, belt: null, build: "stout" };
export const KID: Outfit = { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" };
export const PARENT: Outfit = { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a" };
export const SKINS = ["#fbf2e6", "#f9eee0", "#fcf5ec", "#f7ecdc"]; // skill: faces ~.93 bright, every ref head is cream white

// ---- Egypt short cast (Pelusium, 525 BC): Persian soldiers in long tunics + felt hoods, Egyptian archers in kilts and
// black bob wigs, the pharaoh in the striped nemes, the Persian king in a tall gold crown ----
export const DARK_SKINS = ["#f6e3c8", "#f3dec2", "#f8e8d0", "#f1dbbd"]; // Egyptians: a warm cream (faces stay ~.9 bright like the refs)
/** the Persian army wears ONE uniform (refs: one army = one colour, no patterns): crimson tunic, cream felt cap;
 *  only skin, beard and head shape vary */
export const ARMY_RED = "#c8372f";
export const persian = (v = 0): Outfit => ({ jacket: ARMY_RED, dress: ARMY_RED, pants: "#5a2a2a", boots: "#6b4228", hat: "fluted", cloth: "#f1e4c4",
  hair: "#2e2119", skin: SKINS[(v + 1) % 4], moustache: v % 3 === 0 ? "#3a2618" : undefined, trim: "#f3d35a", belt: "#7a2a22", plain: true, hem: 0.12 });
// r9 (user: "didn't like the Egyptians build"): a cobalt tunic over a white kilt and a white headcloth with cobalt stripes
// (no black wig disc), a gold collar; the Persians are red, so the two armies read as two colours at any size
export const EG_BLUE = "#2f62b8";
export const archer = (v = 0): Outfit => ({ jacket: EG_BLUE, pants: DARK_SKINS[v % 4], boots: "#8a5a34", hat: "khat", cloth: "#f4efe2", trim: "#d3ddef",
  skin: DARK_SKINS[v % 4], kilt: "#f6f1e4", collar: "#e2b14a", belt: EG_BLUE, quiver: true, moustache: v % 4 === 2 ? "#3a2618" : undefined });
/** Egyptian spearman: same kilt + collar, no quiver (carries spear + cowhide shield) */
export const spearman = (v = 0): Outfit => ({ ...archer(v), quiver: false });
// r10 (user: "he looks nothing like a king or pharaoh"): the classic royal look of the reliefs and Tutankhamun's gold:
// bare warm-brown chest, a big blue + gold bead collar, gold armbands, white pleated kilt with a gold belt and a striped
// gold royal apron, gold sandals, the striped nemes with the cobra, the plaited false beard, a royal blue cape
export const PHARAOH: Outfit = { jacket: "#c98e5e", pants: "#c98e5e", boots: "#e0a32a", hat: "nemes", skin: "#c98e5e", kilt: "#fbf6ea", collar: "#2f5fc0",
  beard: "false", build: "stout", cape: "#2f5fc0", apron: "#e0a32a", armbands: "#e0a32a" };
export const KING: Outfit = { jacket: "#6a2f8f", dress: "#6a2f8f", pants: "#3b2a55", boots: "#7a4a2a", hat: "crown", skin: "#fbf2e6", beard: "#3a2618",
  trim: "#f3d35a", belt: "#f3c84a", build: "stout", plain: true, hem: 0.42, cape: "#2c3f8a" };
export const PRIEST: Outfit = { jacket: "#f1dbbd", pants: "#f1dbbd", boots: "#f1dbbd", hat: null, skin: "#f1dbbd", kilt: "#fbf6ea", collar: "#f3d35a", belt: null };
export const villager = (v = 0): Outfit => {
  const d = ["#f2ead8", "#e6d2a8", "#d9c4a0", "#efe4cf"][v % 4];
  // r9: townsfolk in plain linen with soft headcloths (earth tones, tone-on-tone stripes): no black wig discs
  const c = ["#e9dcc0", "#d9c4a0", "#cfd9d2", "#e6cdb0"][v % 4], t = ["#b98a52", "#8a6a4a", "#6f8f86", "#b07a5a"][v % 4];
  return v % 2 ? { jacket: d, dress: d, pants: DARK_SKINS[v % 4], boots: "#8a5a34", hat: "khat", cloth: c, trim: t, skin: DARK_SKINS[(v + 1) % 4], collar: v % 4 === 1 ? "#d9a33a" : undefined }
    : { jacket: d, pants: DARK_SKINS[v % 4], boots: "#8a5a34", hat: "khat", cloth: c, trim: t, skin: DARK_SKINS[v % 4], kilt: "#f6f1e4" };
};

export const soldier = (v = 0, extra: Partial<Outfit> = {}): Outfit => {
  const o: Outfit = { ...RIFLEMAN, skin: SKINS[v % 4] };
  if (v % 4 === 1) o.moustache = "#4a3426";
  if (v % 4 === 3) o.moustache = "#2a201a";
  return { ...o, ...extra };
};

export const townsfolk = (v = 0): Outfit => {
  const coats = ["#3f6fb5", "#8c3b4a", "#5d7a3a", "#b5653f", "#2f5f6a", "#7b5ac9"];
  const o: Outfit = { jacket: coats[v % 6], pants: "#3b3f52", boots: "#4a3426", skin: SKINS[v % 4] };
  return v % 2 ? { ...o, hat: "bonnet", dress: ["#d9a441", "#c25a7a", "#5a8fc2"][v % 3] } : { ...o, hat: "tophat", backHair: ["#6b4630", "#3a2a2e", "#8a5a3a"][(v >> 1) % 3] };
};

/** the polyline with `d` cut off both ends (empty if it is shorter than 2 d) */
/** the part of a polyline from arc length d0 to d1 (+ its total length) */
const subLine = (pts: P2[], d0: number, d1: number): { pts: P2[]; L: number } => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  const at = (t: number): P2 => { let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; const k = (t - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  return { pts: d1 - d0 < 1e-3 ? [] : [at(d0), ...pts.filter((_, i) => cum[i] > d0 && cum[i] < d1), at(d1)], L };
};
const trimLine = (pts: P2[], d: number): P2[] => {
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1]; if (L <= 2 * d) return [];
  const at = (t: number): P2 => { let i = 1; while (i < cum.length - 1 && cum[i] < t) i++; const k = (t - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]; };
  return [at(d), ...pts.filter((_, i) => cum[i] > d && cum[i] < L - d), at(L - d)];
};

export class Pen {
  g: CanvasRenderingContext2D;
  ol = 12;
  /** [angle, cx, cy] rotation about (cx, cy), optional post-translation [.., dx, dy] */
  rot: number[] | null = null;
  constructor(g: CanvasRenderingContext2D) { this.g = g; }
  P(x: number, y: number): P2 {
    if (!this.rot) return [x, y];
    const r = this.rot, a = r[0], cx = r[1], cy = r[2], dx = r.length > 3 ? r[3] : 0, dy = r.length > 4 ? r[4] : 0, c = Math.cos(a), s = Math.sin(a);
    return [cx + (x - cx) * c - (y - cy) * s + dx, cy + (x - cx) * s + (y - cy) * c + dy];
  }
  path(pts: P2[], close: boolean) {
    const g = this.g;
    g.beginPath();
    pts.forEach((p, i) => { const [x, y] = this.P(p[0], p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    if (close) g.closePath();
  }
  /** filled shape with an ink outline; fill=null draws the outline only */
  poly(pts: P2[], fill: string | null, ol?: number) {
    const g = this.g, w = ol ?? this.ol;
    this.path(pts, true);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = "round"; g.stroke(); }
  }
  ell(cx: number, cy: number, rx: number, ry: number, fill: string | null, ol?: number, a0 = 0, a1 = 360, rot = 0) {
    this.poly(ellPts(cx, cy, rx, ry, a0, a1, rot), fill, ol);
  }
  /** thick round-capped limb with an ink rim (effects, rope) */
  line(pts: P2[], fill: string, w: number, ink = true) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (ink) { this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * this.ol * 0.9; g.stroke(); }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  /** design-space unit vector toward the light, for limb stripes and hand balls (set per card) */
  lit: P2 = [-0.7, -0.7];
  /** x-ray capture (FrontOpts.xray): every limb stroke in canvas pixels, so the bones follow the drawn pose */
  bones: { pts: P2[]; w: number }[] | null = null;
  /** a design point in canvas pixels (the Pen rotation, then the canvas transform) */
  dev(x: number, y: number): P2 { const [a, b] = this.P(x, y), t = this.g.getTransform(); return [t.a * a + t.c * b + t.e, t.b * a + t.d * b + t.f]; }
  stroke(pts: P2[], w: number, fill = INK) {
    const g = this.g;
    g.lineCap = "round"; g.lineJoin = "round";
    if (fill === LIMB && this.bones) { const t = g.getTransform(); this.bones.push({ pts: pts.map((q) => this.dev(q[0], q[1])), w: w * Math.hypot(t.a, t.b) }); }
    if (fill === LIMB) { // tube: ink edge ~14 % each side, navy core, lit-side stripe (ends trimmed so it stays inside)
      this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w; g.stroke();
      this.path(pts, false); g.strokeStyle = LIMB; g.lineWidth = 0.72 * w; g.stroke();
      const st = trimLine(pts, 0.45 * w).map(([x, y]): P2 => [x + this.lit[0] * 0.19 * w, y + this.lit[1] * 0.19 * w]);
      if (st.length > 1) { this.path(st, false); g.strokeStyle = LIMB_HI; g.lineWidth = 0.17 * w; g.stroke(); }
      return;
    }
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
  }
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, w: number, fill = INK) {
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) pts.push([cx + rx * Math.cos(rad(a0 + ((a1 - a0) * i) / 24)), cy + ry * Math.sin(rad(a0 + ((a1 - a0) * i) / 24))]);
    this.stroke(pts, w, fill);
  }
  dot(cx: number, cy: number, r: number, fill = INK) {
    const [x, y] = this.P(cx, cy), g = this.g;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill === LIMB ? INK : fill; g.fill();
    if (fill !== LIMB) return;
    // hand ball (ref 04 f360): navy sphere, lighter toward the light, inside a thin ink rim
    const [hx, hy] = this.P(cx + this.lit[0] * 0.35 * r, cy + this.lit[1] * 0.35 * r), gr = g.createRadialGradient(hx, hy, 0, hx, hy, 1.3 * r);
    gr.addColorStop(0, LIMB_HI); gr.addColorStop(0.75, LIMB);
    g.beginPath(); g.arc(x, y, 0.8 * r, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
  }
  /** draw with a closed shape as clip */
  clip(pts: P2[], fn: () => void) { const g = this.g; g.save(); this.path(pts, true); g.clip(); fn(); g.restore(); }
  /** flat fill + soft crescent on the side away from the light (light = canvas angle the light comes FROM).
   *  Radial ramp centred `shift` R toward the light: flat out to ~0.6 R on the far side, full shadow by ~0.8 R. */
  shadedFill(pts: P2[], base: string, shadow: string, light: number, R: number, shift = 0.45, r0 = 1.05, r1 = 1.25) {
    const g = this.g, n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const [gx, gy] = this.P(cx + Math.cos(light) * shift * R, cy + Math.sin(light) * shift * R);
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, r1 * R);
    gr.addColorStop(0, base); gr.addColorStop(r0 / r1, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** study round 5 (refs 04 f330, 07 f182): flat lit fill + a form-shadow crescent that hugs the far edge as an inner
   *  offset of the outline (dark plateau, then a soft terminator). The lit shape is the outline moved `off` toward the
   *  light, blurred by `soft` (both design units). `hl` > 0 adds a pale strip of that width on the lit edge (torsos). */
  crescent(pts: P2[], base: string, shadow: string, light: number, off: number, soft: number, hl = 0, hlCol = "#ffffff") {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), t = g.getTransform(), k = Math.hypot(t.a, t.b);
    const mv = (d: number) => pts.map(([x, y]): P2 => [x + dx * d, y + dy * d]);
    this.clip(pts, () => {
      this.path(pts, true); g.fillStyle = shadow; g.fill();
      g.save(); g.filter = `blur(${(soft * k).toFixed(2)}px)`; this.path(mv(off), true); g.fillStyle = base; g.fill(); g.restore();
      if (hl > 0) { // lit-edge strip = the shape minus itself moved away from the light (even-odd), clipped to the shape
        g.save(); g.filter = `blur(${(0.35 * hl * k).toFixed(2)}px)`; g.beginPath();
        for (const ring of [pts, mv(-hl)]) ring.forEach((q, i) => { const [x, y] = this.P(q[0], q[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
        g.fillStyle = hlCol; g.fill("evenodd"); g.restore();
      }
    });
  }
  /** broad gradient across a shape along the light: lit edge = base, far edge = shadow (torsos, coats) */
  gradFill(pts: P2[], base: string, shadow: string, light: number, flat = 0.22) {
    const g = this.g, dx = Math.cos(light), dy = Math.sin(light), n = pts.length;
    let cx = 0, cy = 0, lo = Infinity, hi = -Infinity;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; const d = x * dx + y * dy; lo = Math.min(lo, d); hi = Math.max(hi, d); }
    const dc = cx * dx + cy * dy;
    const [ax, ay] = this.P(cx + dx * (hi - dc), cy + dy * (hi - dc)), [bx, by] = this.P(cx + dx * (lo - dc), cy + dy * (lo - dc));
    const gr = g.createLinearGradient(ax, ay, bx, by);
    gr.addColorStop(0, base); gr.addColorStop(flat, base); gr.addColorStop(1, shadow);
    this.path(pts, true); g.fillStyle = gr; g.fill();
  }
  /** thick-thin ink ring: w(θ) = w0 (1 + k cos(θ − thick)), θ from the contour centroid (canvas angles) */
  inkRing(pts: P2[], w0: number, thick: number, k = 0.45, col = INK) {
    const n = pts.length;
    let cx = 0, cy = 0;
    for (const [x, y] of pts) { cx += x / n; cy += y / n; }
    const out: P2[] = [], inn: P2[] = [];
    pts.forEach((q, i) => {
      const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
      let nx = b[1] - a[1], ny = a[0] - b[0]; // outward normal for clockwise-on-screen contours
      const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const h = 0.5 * w0 * (1 + k * Math.cos(Math.atan2(q[1] - cy, q[0] - cx) - thick));
      out.push([q[0] + nx * h, q[1] + ny * h]); inn.push([q[0] - nx * h, q[1] - ny * h]);
    });
    const g = this.g;
    const trace = (r: P2[]) => { r.forEach(([x0, y0], i) => { const [x, y] = this.P(x0, y0); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
    g.beginPath(); trace(out); trace(inn.reverse());
    g.fillStyle = col; g.fill("evenodd");
  }
  /** flat strap with a thin ink rim (cross belts, sash, rifle, handles) */
  band(pts: P2[], fill: string, w: number, rim: number, cap: CanvasLineCap = "butt") {
    const g = this.g; g.lineCap = cap; g.lineJoin = "round";
    this.path(pts, false); g.strokeStyle = INK; g.lineWidth = w + 2 * rim; g.stroke();
    this.path(pts, false); g.strokeStyle = fill; g.lineWidth = w; g.stroke();
    g.lineCap = "round";
  }
}

const ellPts = (cx: number, cy: number, rx: number, ry: number, a0 = 0, a1 = 360, rot = 0, n = 48): P2[] => {
  const r = rad(rot), pts: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / n), x = rx * Math.cos(a), y = ry * Math.sin(a);
    pts.push([cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r)]);
  }
  return pts;
};

const rrect = (x0: number, y0: number, x1: number, y1: number, r: number, n = 8): P2[] => {
  const pts: P2[] = [];
  for (const [cx, cy, a] of [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]])
    for (let i = 0; i <= n; i++) pts.push([cx + r * Math.cos(rad(a + (90 * i) / n)), cy + r * Math.sin(rad(a + (90 * i) / n))]);
  return pts;
};

/** tapered stroke, thick end at a: brows, moustache halves */
const taper = (p: Pen, a: P2, b: P2, wa: number, wb: number, col = INK) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  p.poly([[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2],
    [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], col, 0);
  p.dot(a[0], a[1], wa / 2, col); p.dot(b[0], b[1], wb / 2, col);
};

// ---------------- contours ----------------
export type Blob = { a: number; b: number; nTop: number; nBot: number; egg: number; asym: number; rot: number; noise: number; seed: number };

/** superellipse "bean": separate crown / jaw exponents, egg taper (neg = narrower chin), one-side bulge, soft noise.
 *  Points run right -> down -> left -> up (clockwise on screen). */
export const blobPts = (cx: number, cy: number, B: Blob, n = 72): P2[] => {
  const ph = [rnd(B.seed, 11), rnd(B.seed, 12), rnd(B.seed, 13)].map((v) => v * Math.PI * 2);
  const pts: P2[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), e = 2 / (s < 0 ? B.nTop : B.nBot);
    let X = Math.sign(c) * Math.abs(c) ** e;
    const Y = Math.sign(s) * Math.abs(s) ** e;
    X *= (1 + B.egg * Y) * (1 + B.asym * Math.sign(X));
    const r = 1 + B.noise * (Math.cos(2 * t + ph[0]) + 0.7 * Math.cos(3 * t + ph[1]) + 0.5 * Math.cos(4 * t + ph[2]));
    const x = B.a * X * r, y = B.b * Y * r;
    pts.push([cx + x * Math.cos(B.rot) - y * Math.sin(B.rot), cy + x * Math.sin(B.rot) + y * Math.cos(B.rot)]);
  }
  return pts;
};

/** measured head: H/W 0.94, slightly pointed crown (1.75), fuller jaw (2.3), chin taper -0.12, 8 % bulge to the facing side */
export const headBlob = (seed: number, a = 118, facing = 0): Blob => ({
  a, b: a * (0.94 + 0.08 * (rnd(seed, 1) - 0.5)),
  nTop: 1.75 + 0.3 * (rnd(seed, 2) - 0.5), nBot: 2.3 + 0.3 * (rnd(seed, 3) - 0.5),
  egg: -0.12 + 0.06 * (rnd(seed, 4) - 0.5),
  asym: (0.06 + 0.04 * rnd(seed, 5)) * (facing || (rnd(seed, 6) < 0.5 ? -1 : 1)),
  rot: rad(8 * (rnd(seed, 7) - 0.5)), noise: 0.008, seed,
});

/** an outfit's own head structure on top of the seeded bean (layout keeps the plain head's W and HH) */
const shapeHead = (o: Outfit, B: Blob): Blob => !o.face ? B : { ...B, a: B.a * (o.face.narrow ?? 1), b: B.b * (o.face.long ?? 1), egg: o.face.taper ?? B.egg, nBot: o.face.jaw ?? B.nBot };

/** thickest outline direction: away from the light, pulled toward the ground (64 deg measured for upper-left light) */
export const thickAngle = (light: number) => Math.atan2(-Math.sin(light) + 0.8, -Math.cos(light));
const DEF_LIGHT = rad(-120);

// ---------------- faces ----------------
export type Expr = "neutral" | "stern" | "grin" | "laugh" | "whistle" | "nervous" | "shock" | "relief" | "relief_open" | "dazed"
  | "pained" | "smile" | "smile_closed" | "lick" | "angry" | "yell" | "smug" | "dead" | "holdin" | "annoyed" | "wink" | "sly" | "beg" | "swoon" | "sad" | "puff" | "evil" | "strain" | "innocent" | "goon" | "yawn";
type EyeK = "dot" | "small" | "lid" | "slit" | "happy" | "dash" | "squeeze" | "shock" | "shockHalf" | "spiral" | "x" | "glow" | "rolled";
type MouthK = "dash" | "frown" | "smirk" | "smile" | "smileWide" | "grin" | "laugh" | "o" | "O" | "wave" | "teeth" | "lick" | "yell" | "goofy";
/** eyes [back, front], brows [inner, outer] offsets in u (+ = down), mouth kind */
const FACE: Record<Expr, { eye: [EyeK, EyeK]; brow: [number, number]; mouth: MouthK }> = {
  neutral: { eye: ["lid", "lid"], brow: [0, -1], mouth: "dash" },
  stern: { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" },
  grin: { eye: ["happy", "happy"], brow: [-3, -3], mouth: "grin" },
  laugh: { eye: ["squeeze", "squeeze"], brow: [-4, -4], mouth: "laugh" },
  whistle: { eye: ["dash", "dash"], brow: [-2, -4], mouth: "o" },
  nervous: { eye: ["small", "small"], brow: [-3, 2], mouth: "wave" },
  shock: { eye: ["shock", "shock"], brow: [-7, -6], mouth: "O" },
  relief: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "smileWide" },
  relief_open: { eye: ["happy", "happy"], brow: [-2, 1], mouth: "grin" },
  dazed: { eye: ["spiral", "spiral"], brow: [-3, 2], mouth: "wave" },
  pained: { eye: ["squeeze", "lid"], brow: [-3, 2], mouth: "teeth" },
  smile: { eye: ["dot", "dot"], brow: [0, -1], mouth: "smirk" },
  smile_closed: { eye: ["happy", "happy"], brow: [0, -1], mouth: "smile" },
  lick: { eye: ["dot", "dot"], brow: [0, -1], mouth: "lick" },
  angry: { eye: ["lid", "lid"], brow: [7, -4], mouth: "teeth" },
  yell: { eye: ["small", "small"], brow: [7, -4], mouth: "yell" },
  smug: { eye: ["lid", "lid"], brow: [-3, -1], mouth: "smirk" },
  // r10: the street victim, killed (X eyes, tongue out); a laugh being held in (ref 07 f179: lips pressed, cheeks up);
  // an arguing soldier, half-lidded and cross
  dead: { eye: ["x", "x"], brow: [0, 0], mouth: "lick" },
  // Edison take C: the bored crowd's yawn (eyes squeezed shut, a big round mouth, brows up)
  yawn: { eye: ["squeeze", "squeeze"], brow: [-4, 2], mouth: "O" },
  holdin: { eye: ["happy", "happy"], brow: [-2, -2], mouth: "wave" },
  annoyed: { eye: ["slit", "slit"], brow: [6, -3], mouth: "frown" },
  // motion study r2 (ref 07 guard f1278): the punchline wink, the near eye shut as a line, the far eye half lid, smirk
  wink: { eye: ["lid", "dash"], brow: [-3, 2], mouth: "smirk" },
  // Weinsberg: the wives' evil idea grin (half lids, brows down at the middle), the begging townsmen, the swooning wives
  sly: { eye: ["slit", "slit"], brow: [7, -5], mouth: "grin" },
  beg: { eye: ["small", "small"], brow: [-7, 5], mouth: "wave" },
  swoon: { eye: ["happy", "happy"], brow: [-5, 3], mouth: "smile" },
  // Harald: the mourners' solemn face (lids down, brows up in the middle, a small frown); blowing a horn (cheeks round, lips pursed)
  sad: { eye: ["lid", "lid"], brow: [-5, 3], mouth: "frown" },
  puff: { eye: ["squeeze", "squeeze"], brow: [-3, -2], mouth: "o" },
  // pudding s12 (ref 18 "300 lbs of tattoos" f780-840): the villain take: shadowed brow, red glowing slit eyes, hard V brows, wide grin
  evil: { eye: ["glow", "glow"], brow: [9, -6], mouth: "grin" },
  // goon test (ported 2026-11-12 for the Edison short): caught, playing it cool: eyes wide open, brows up, lips puckered
  innocent: { eye: ["dot", "dot"], brow: [-6, -5], mouth: "o" },
  // goon test (ref "Gooning Olympic Sport"): eyes squeezed shut > <, brows knotted down, teeth gritted
  strain: { eye: ["squeeze", "squeeze"], brow: [6, -3], mouth: "teeth" },
  // Edison take B (storyboard v2, user-approved 2026-11-12): the weird goon face, crazy not sexual: eyes rolled up and
  // crossed under heavy lids, brows floating up, a wobbly open grin with the tongue tip out (+ sweat and a flush, faceFront)
  goon: { eye: ["rolled", "rolled"], brow: [-6, -2], mouth: "goofy" },
};
const halfLid = (k: EyeK): EyeK => (k === "dot" || k === "small" ? "lid" : k === "lid" ? "slit" : k === "shock" ? "shockHalf" : k);
const eyeKind = (k: EyeK, lid: number): EyeK =>
  lid >= 1 && k !== "happy" && k !== "squeeze" && k !== "spiral" && k !== "x" ? "dash" : lid > 0 ? halfLid(k) : k;
const lidOf = (b: boolean | number | undefined) => (b === true ? 1 : Number(b) || 0);

const eye = (p: Pen, kind: EyeK, x: number, ey: number, u: number, side: number, look: number, skin: string) => {
  const lx = x + look * 3 * u, lw = 3.8 * u;
  switch (kind) {
    case "dot": p.ell(lx, ey, 3.8 * u, 5.5 * u, INK, 0); break;
    case "small": p.ell(lx, ey, 3 * u, 4.4 * u, INK, 0); break;
    case "lid": p.ell(lx, ey - u, 7 * u, 6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey - u], [x + 9 * u, ey - u]], lw); break;
    case "slit": p.ell(lx, ey, 7 * u, 2.6 * u, INK, 0, 0, 180); p.stroke([[x - 9 * u, ey], [x + 9 * u, ey]], lw); break;
    case "happy": p.arc(x, ey + 3 * u, 8 * u, 6 * u, 200, 340, lw); break;
    case "dash": p.stroke([[x - 8.5 * u, ey], [x + 8.5 * u, ey]], lw); break;
    case "squeeze": p.stroke([[x + 6 * u * side, ey - 5 * u], [x - 6 * u * side, ey], [x + 6 * u * side, ey + 5 * u]], lw); break;
    case "shock": case "shockHalf":
      p.ell(x, ey, 11 * u, 11 * u, WHITE, 2.6 * u); p.dot(lx - side * 1.5 * u, ey + 1.5 * u, 3 * u);
      if (kind === "shockHalf") { p.ell(x, ey, 11 * u, 11 * u, skin, 0, 180, 360); p.stroke([[x - 11 * u, ey], [x + 11 * u, ey]], 2.6 * u); }
      break;
    case "glow": // a red ember under a heavy lid (ref 18 prisoner): soft halo, hot core, white pin, the lid line on top
      p.ell(lx, ey + 0.5 * u, 9 * u, 5.5 * u, "rgba(255,40,60,0.35)", 0); p.ell(lx, ey + 0.5 * u, 6 * u, 3.6 * u, "#ff2a3a", 0); p.dot(lx, ey + 0.5 * u, 1.6 * u, "#fff2e0");
      p.stroke([[x - 9 * u, ey - 2 * u], [x + 9 * u, ey - 0.5 * u * side]], lw); break;
    case "x": p.stroke([[x - 7 * u, ey - 7 * u], [x + 7 * u, ey + 7 * u]], lw); p.stroke([[x + 7 * u, ey - 7 * u], [x - 7 * u, ey + 7 * u]], lw); break;
    case "rolled": { // goon: a white ball, the pupil rolled up and crossed toward the nose, half hidden under a heavy lid
      const ball = ellPts(x, ey, 10 * u, 10.5 * u);
      p.poly(ball, WHITE, 0);
      p.clip(ball, () => { p.dot(x - side * 3.4 * u, ey - 5.5 * u, 3.6 * u); p.poly([[x - 12 * u, ey - 14 * u], [x + 12 * u, ey - 14 * u], [x + 12 * u, ey - 6.5 * u], [x - 12 * u, ey - 6.5 * u]], skin, 0); });
      p.poly(ball, null, 2.6 * u); p.stroke([[x - 10.5 * u, ey - 6.5 * u], [x + 10.5 * u, ey - 6.5 * u]], lw); break;
    }
    default: {
      const s: P2[] = [];
      for (let t = 1; t < 15; t++) s.push([x + Math.cos(t * 0.9) * t * 0.55 * u, ey + Math.sin(t * 0.9) * t * 0.55 * u]);
      p.stroke(s, 2.4 * u);
    }
  }
};

/** open "D" mouth with a white teeth band (+ tongue) */
const dmouth = (p: Pen, mx: number, y: number, rx: number, ry: number, u: number, tongue = false) => {
  p.ell(mx, y, rx, ry, MOUTH, 0, 0, 180);
  p.clip([[mx - rx, y], [mx + rx, y], [mx + rx, y + 3 * u], [mx - rx, y + 3 * u]], () => p.ell(mx, y, rx, ry, WHITE, 0, 0, 180));
  if (tongue) p.ell(mx + 2 * u, y + 0.62 * ry, 0.4 * rx, 0.28 * ry, TONGUE, 0);
  p.ell(mx, y, rx, ry, null, 3 * u, 0, 180);
};

const mouth = (p: Pen, kind: MouthK, mx: number, my: number, u: number, k = 1) => {
  const mw = 4 * u;
  switch (kind) {
    case "dash": p.stroke([[mx - 5.5 * u * k, my], [mx + 5.5 * u * k, my - 0.8 * u]], mw); break;
    case "frown": p.arc(mx, my + 3 * u, 6.5 * u * k, 3.5 * u, 200, 340, mw); break;
    case "smirk": p.arc(mx + u, my - 3 * u, 7 * u * k, 4 * u, 10, 150, mw); break;
    case "smile": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); break;
    case "smileWide": p.arc(mx, my - 4 * u, 11 * u * k, 6 * u, 15, 165, mw); break;
    case "grin": dmouth(p, mx, my - u, 12 * u * k, 8 * u, u); break;
    case "laugh": dmouth(p, mx, my, 16 * u * k, 11 * u, u, true); break;
    case "o": p.ell(mx + 4 * u, my, 3.5 * u, 4 * u, MOUTH, 2.8 * u); break;
    case "O": p.ell(mx, my + 2 * u, 9 * u * k, 11 * u, MOUTH, 3.2 * u); break;
    case "wave": { const s: P2[] = []; for (let i = 0; i <= 12; i++) s.push([mx - 9 * u * k + i * 1.5 * u * k, my + 1.5 * u * Math.sin(i * 1.3)]); p.stroke(s, 3 * u); break; }
    case "teeth":
      p.poly([[mx - 12 * u * k, my - 4 * u], [mx + 12 * u * k, my - 4 * u], [mx + 11 * u * k, my + 4 * u], [mx - 11 * u * k, my + 4 * u]], WHITE, 3 * u);
      for (const j of [-1, 0, 1]) p.stroke([[mx + j * 6 * u * k, my - 4 * u], [mx + j * 6 * u * k, my + 4 * u]], 1.5 * u);
      break;
    case "lick": p.arc(mx, my - 3 * u, 8 * u * k, 4.5 * u, 20, 160, mw); p.ell(mx + 6 * u * k, my + 3 * u, 3.6 * u, 4.6 * u, TONGUE, 2.4 * u); break;
    case "yell": dmouth(p, mx, my - 2 * u, 15 * u * k, 13 * u, u, true); break;
    case "goofy": // goon: a lopsided open grin, the tongue tip hanging out over the lower lip on one side
      dmouth(p, mx, my - 2 * u, 13 * u * k, 9 * u, u, true);
      p.ell(mx + 6 * u * k, my + 7.5 * u, 4.2 * u, 5 * u, TONGUE, 2.2 * u); p.stroke([[mx + 6 * u * k, my + 4 * u], [mx + 6 * u * k, my + 9.5 * u]], 1.2 * u);
      break;
  }
};

/** lip flap from the voice: 0 shut, 1 small, 2 mid, 3 wide open (k widens it, e.g. for a yell) */
export const talkMouth = (p: Pen, lv: number, mx: number, my: number, u: number, k = 1) => {
  if (lv <= 0) { p.arc(mx, my - 2 * u, 6 * u * k, 2.5 * u, 15, 165, 4 * u); return; }
  const open = (rx: number, ryT: number, ryB: number, tongue: boolean) => { // a soft lemon shape: flatter top lip, rounder jaw
    const pts: P2[] = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); pts.push([mx + rx * c * (1 - 0.12 * Math.abs(sn)), my + (sn > 0 ? ryB : ryT) * sn]); }
    p.poly(pts, MOUTH, 0);
    p.clip(pts, () => { p.ell(mx, my - ryT, rx * 0.8, 2.6 * u + ryT * 0.35, WHITE, 0); if (tongue) p.ell(mx + 1.5 * u, my + ryB * 0.95, rx * 0.55, ryB * 0.5, TONGUE, 0); });
    p.poly(pts, null, 3 * u);
  };
  if (lv === 1) open(6.5 * u * k, 2.2 * u, 4.5 * u, false);
  else if (lv === 2) open(9 * u * k, 3 * u, 8 * u, true);
  else if (lv === 3) open(11.5 * u * k, 4 * u, 12 * u, true);
  else if (lv === 4) { // motion study r2: the round O of o / u / oo words (ref 04 f1259, ref 07 f121)
    p.ell(mx, my + 2 * u, 5.5 * u * k, 7 * u, MOUTH, 3 * u); p.clip(ellPts(mx, my + 2 * u, 5.5 * u * k, 7 * u), () => p.ell(mx, my + 8 * u, 4 * u, 3 * u, TONGUE, 0));
  } else { // 5: the flat teeth band of s / e / ee (ref 04 f1250-1255): a wide low slot, upper teeth showing
    const pts: P2[] = [[mx - 11 * u * k, my - 2 * u], [mx + 11 * u * k, my - 2 * u], [mx + 9 * u * k, my + 4 * u], [mx - 9 * u * k, my + 4 * u]];
    p.poly(pts, MOUTH, 0); p.clip(pts, () => p.band([[mx - 12 * u, my - 1 * u], [mx + 12 * u, my - 1 * u]], WHITE, 3.4 * u, 0)); p.poly(pts, null, 3 * u);
  }
};

/** face v2 (front / 3-4). u = 1 % of the head path width W. Eyes 26u apart on the centre line, brows 20u up, mouth 20u
 *  down, everything slid toward the facing side. No blush, no catchlights. */
const faceFront = (p: Pen, cx: number, cy: number, W: number, expr: Expr, facing: number, look: number, lid: number, brim: boolean,
  skin: string, moustache?: string, stout = false, talk = -1, browUp = 0, tears = -1, glasses?: string, neat = false, browK = 1, nose = false, folds = false, nk = 1, walrus = false, brush = false, bulb = false) => {
  const u = W / 100, F = FACE[expr], fx = cx + 24 * u * facing; // round 8 (refs 04 f586, 13 f30 / f1395): 3/4 faces sit ~25 % of the head toward the facing side
  // nk: a narrow real-person head (Outfit.face.narrow) packs the eyes closer, so in profile they stay inside the face zone
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u * nk * (1 - 0.18 * Math.abs(facing)), ey = cy - (F.mouth === "laugh" || F.mouth === "grin" || F.mouth === "smileWide" ? 2.5 * u : 0); // r3: cheeks push the eyes up
  if (expr === "goon") for (const side of [-1, 1]) p.ell(fx + side * (ex + 3 * u), ey + 12 * u, 9 * u, 4.6 * u, "rgba(232,86,108,0.42)", 0); // goon: flushed cheeks
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(Math.abs(facing) > 0.3 ? side === Math.sign(facing) : side > 0) ? 1 : 0], lid); // r10: facing is continuous (turns)
    eye(p, kind, x, ey, u, side, look, skin);
    const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u - browUp * u; // r2: brows lift on stressed vowels (ref 04 f1257)
    // raised shock brows sit at ey - 23u, on top of a brim's peak (bottom ~ey - 17.5u): hidden under the brim instead
    if (kind === "shock" || kind === "shockHalf") { if (!brim) p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u); }
    else taper(p, [x - side * 7.5 * u * (browK > 1 ? 1 : 8.5 / 7.5), by + dI * u + (browK - 1) * 5 * u], [x + side * 8.5 * u, by + dO * u + (browK - 1) * 5 * u], 5 * u * browK, 2.5 * u * browK); // Tesla: heavy, low brows (inner ends kept apart)
  }
  if (bulb) { const bx2 = cx + 18 * u * facing, by2 = cy + 6.5 * u; // Ghost Army: a fleshy rounded tip with both nostril wings, between the eyes and the moustache (ink only: never covers the eyes)
    p.arc(bx2, by2, 5 * u, 3.6 * u, 20, 160, 2.5 * u);
    for (const sd of [-1, 1]) { p.arc(bx2 + sd * 5 * u, by2 + 0.5 * u, 2.2 * u, 2.4 * u, sd > 0 ? -80 : 100, sd > 0 ? 100 : 280, 2 * u); p.dot(bx2 + sd * 2 * u, by2 + 3 * u, 1.1 * u); }
  }
  if (nose && !bulb) { // Tesla's long straight nose: a line from between the eyes down the facing side, a small hook at the tip
    const sg = facing >= 0 ? 1 : -1, nx = cx + 20 * u * facing, ny0 = ey - 1 * u, ny1 = cy + 10 * u; // starts under the brows (between them it read as a crease)
    p.stroke([[nx + sg * 1.5 * u, ny0], [nx + sg * 5.5 * u, ny1 - 1.5 * u], [nx + sg * 3.5 * u, ny1 + 0.5 * u], [nx - sg * 3 * u, ny1 + 0.5 * u]], 3 * u);
  }
  if (glasses) { // two rounded lenses on the eye line, a bridge, the far lens narrowing as the face turns, a small glint
    const sq = 1 - 0.3 * Math.abs(facing), gy = ey + 0.5 * u;
    for (const side of [-1, 1]) {
      const x = fx + side * ex, far = Math.abs(facing) > 0.15 && side !== Math.sign(facing), rx = 10.5 * u * sq * (far ? 0.8 : 1);
      if (FACEX.sq) { const h = 8 * u, c = 2.6 * u; /* Heist (Big Smoke): square frames, corners clipped a little */
        p.stroke([[x - rx + c, gy - h], [x + rx - c, gy - h], [x + rx, gy - h + c], [x + rx, gy + h - c], [x + rx - c, gy + h], [x - rx + c, gy + h], [x - rx, gy + h - c], [x - rx, gy - h + c], [x - rx + c, gy - h]], 3.2 * u, glasses); }
      else p.arc(x, gy, rx, 8.5 * u, 0, 360, 2.6 * u, glasses);
      p.arc(x - 2 * u, gy - 2 * u, rx * 0.55, 4.5 * u, 200, 250, 1.6 * u, "#ffffff");
      if (Math.abs(facing) > 0.2 && side === -Math.sign(facing)) p.stroke([[x - side * rx, gy - 2 * u], [x - side * (rx + 9 * u), gy - 4 * u]], 2.2 * u, glasses); // the far temple arm toward the ear
    }
    p.stroke([[fx - ex + 10.5 * u * sq, gy - 1 * u], [fx + ex - 10.5 * u * sq, gy - 1 * u]], 2.4 * u, glasses);
  }
  const mx = cx + 16 * u * facing, my = cy + 20 * u;
  if (folds) for (const sd of [-1, 1]) { // Edison: deep smile lines from beside the nose round the mouth corners, soft (skin shade, not ink)
    const k = 1 - 0.35 * Math.max(0, sd * -facing);
    p.stroke(curve([mx + sd * 10 * u * k, my - 9 * u], [mx + sd * 16 * u * k, my - 1 * u], [mx + sd * 14 * u * k, my + 7 * u], 10), 2 * u, shade(skin, 0.68)); // from the nostril down round the mouth corner
  }
  // r2 (ref 04 mocker): a smirker talks out of the side of his mouth
  if (FACEX.goatee) { // Heist (CJ, Big Smoke): a chin patch under the lower lip, joined to the moustache ends round the mouth corners
    const open = F.mouth === "laugh" || F.mouth === "O" || F.mouth === "yell" || F.mouth === "teeth" || talk >= 2 ? 4 * u : 0, k = 1 - 0.25 * Math.abs(facing), g0 = my + 5 * u + open;
    p.poly([[mx - 7.5 * u * k, g0], [mx + 7.5 * u * k, g0], [mx + 6.5 * u * k, g0 + 8 * u], [mx, g0 + 11.5 * u], [mx - 6.5 * u * k, g0 + 8 * u]], FACEX.goatee, 1.1 * u);
    if (moustache) for (const sd of [-1, 1]) p.stroke([[mx + sd * 13 * u * k, my - 5 * u], [mx + sd * 12 * u * k, my + 2 * u + open], [mx + sd * 6.5 * u * k, g0 + 3 * u]], 2.6 * u, FACEX.goatee);
  }
  if (talk >= 0) talkMouth(p, talk, mx + (F.mouth === "smirk" ? 5 * u : 0), my, u, expr === "yell" || expr === "angry" ? 1.3 : 1); else mouth(p, F.mouth, mx, my, u);
  if (expr === "goon") for (const [dx, dy, r] of [[31, -17, 3.4], [-29, -11, 2.6]] as const) { // goon: sweat drops on the temples
    const sx = fx + dx * u, sy = ey + dy * u; p.poly([[sx, sy - 2.4 * r * u], [sx + r * u, sy], [sx, sy + r * u], [sx - r * u, sy]], "#cdeeff", 1.4 * u); }
  if (moustache) for (const sd of [-1, 1]) { // Harald v5: a handlebar over the mouth (it was passed in but never drawn)
    const k = stout ? 1.15 : 1, y0 = my - 7.5 * u, open = F.mouth === "laugh" || F.mouth === "O" || F.mouth === "teeth" ? -2.5 * u : 0;
    const pts: P2[] = brush ? [[mx - 6.5 * u, y0 - 3 * u + open], [mx + 6.5 * u, y0 - 3 * u + open], [mx + 7.5 * u, y0 + 4.5 * u + open], [mx - 7.5 * u, y0 + 4.5 * u + open]] // Ghost Army: the toothbrush, as wide as the nose
      : walrus ? [[mx + sd * 1 * u, y0 - 3.5 * u + open], [mx + sd * 12 * u * k, y0 - 4.5 * u + open], [mx + sd * 22 * u * k, y0 - 0.5 * u + open], // Brown: a walrus, the ends drooping past the mouth corners
      [mx + sd * 26 * u * k, y0 + 10 * u + open], [mx + sd * 19 * u * k, y0 + 8.5 * u + open], [mx + sd * 10 * u * k, y0 + 6.5 * u + open], [mx + sd * 1 * u, y0 + 5 * u + open]]
      : neat ? [[mx + sd * 1 * u, y0 - 1.5 * u + open], [mx + sd * 8 * u * k, y0 - 2.6 * u + open], [mx + sd * 14 * u * k, y0 + 0.5 * u + open], // Tesla: a neat moustache, ends drooping a little
      [mx + sd * 16.5 * u * k, y0 + 5.5 * u + open], [mx + sd * 11 * u * k, y0 + 4.6 * u + open], [mx + sd * 5 * u, y0 + 3.6 * u + open], [mx + sd * 1 * u, y0 + 2.6 * u + open]]
      : [[mx + sd * 1 * u, y0 - 1.5 * u + open], [mx + sd * 9 * u * k, y0 - 2.2 * u + open], [mx + sd * 17 * u * k, y0 + 0.5 * u + open], [mx + sd * 22 * u * k, y0 - 5 * u + open],
      [mx + sd * 21 * u * k, y0 + 2.5 * u + open], [mx + sd * 14 * u * k, y0 + 5 * u + open], [mx + sd * 5 * u, y0 + 3.4 * u + open], [mx + sd * 1 * u, y0 + 2.4 * u + open]];
    p.poly(pts, moustache, 1.3 * u);
  }
  if (tears >= 0) for (const side of [-1, 1]) { // r3 (ref 07 emperor f195+): one tear per eye squirts out past the head side and arcs down
    const t = (tears + (side > 0 ? 0 : 0.5)) % 1, x0 = fx + side * (ex + 9 * u), x = x0 + side * 48 * u * t, y = ey - 3 * u - 16 * u * Math.sin(Math.PI * Math.min(1, t * 1.6)) + 30 * u * t * t;
    const r = 4.2 * u * (1 - 0.35 * t), dir = Math.atan2(30 * u * 2 * t - 16 * u * 1.6 * Math.PI * Math.cos(Math.PI * Math.min(1, t * 1.6)) * (t < 0.625 ? 1 : 0), side * 48 * u);
    p.ell(x, y, r * 1.35, r, "#8fd0ff", 1.6 * u, 0, 360, (dir * 180) / Math.PI);
  }
};

/** profile face (facing screen-right): one eye, brow, nose tick, mouth near the front edge; no skin bump nose, no ear */
const faceSide = (p: Pen, hx: number, hy: number, W: number, expr: Expr, lid: number, brim: boolean, skin: string, moustache?: string, stout = false, talk = -1, brush = false) => {
  const u = W / 100, F = FACE[expr], ex = hx + 27 * u, ey = hy;
  const kind = eyeKind(F.eye[1], lid);
  eye(p, kind, ex, ey, u, 1, 0.6, skin);
  const by = ey - (brim ? 17 : 20) * u, [dI, dO] = F.brow;
  if (kind === "shock" || kind === "shockHalf") { if (!brim) p.arc(ex, by - 6 * u, 9 * u, 3 * u, 200, 340, 4 * u); }
  else taper(p, [ex + 8 * u, by + dI * u], [ex - 7 * u, by - u + dO * u], 5 * u, 2.5 * u);
  p.stroke([[hx + 44 * u, hy + 4 * u], [hx + 47.5 * u, hy + 9 * u], [hx + 43 * u, hy + 10 * u]], 3 * u);
  if (talk >= 0) talkMouth(p, talk, hx + 33 * u, hy + 21 * u, u, 0.62); else mouth(p, F.mouth, hx + 33 * u, hy + 21 * u, u, 0.62);
  if (FACEX.sq && FACEX.gl) { const h = 7.5 * u, x0 = ex - 6 * u, x1 = ex + 9 * u; // Heist (Big Smoke): the square frame side-on + the temple arm back to the ear
    p.stroke([[x0, ey - h], [x1, ey - h], [x1, ey + h], [x0, ey + h], [x0, ey - h]], 3 * u, FACEX.gl); p.stroke([[x0, ey - 3 * u], [hx - 2 * u, ey - 1 * u]], 2.6 * u, FACEX.gl); }
  if (FACEX.goatee) p.poly([[hx + 28 * u, hy + 25 * u], [hx + 38 * u, hy + 24.5 * u], [hx + 36 * u, hy + 33 * u], [hx + 29 * u, hy + 31.5 * u]], FACEX.goatee, 1.1 * u); // Heist: the chin patch
  if (moustache && brush) p.poly([[hx + 43 * u, hy + 11 * u], [hx + 34 * u, hy + 11 * u], [hx + 33.5 * u, hy + 17.5 * u], [hx + 44 * u, hy + 16.5 * u]], moustache, 1.2 * u);
  else if (moustache) taper(p, [hx + 41 * u, hy + 13.5 * u], [hx + 25 * u, hy + (stout ? 11.5 : 16) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(hx - 30 * u, hy - (brim ? 10 : 24) * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

// ---------------- hats ----------------
const BONNET = "#e9cf8f", BONNET_BRIM = "#d6b46a";
/** parts of a hat that sit behind the head (bonnet) */
const hatBehind = (p: Pen, o: Outfit, H: Blob, cx: number, hc: number, light: number, thick: number, ow: number, side: boolean) => {
  if (o.hat === "wig") { // a straight-cut bob from the crown to just below the jaw, the face drawn over it
    const col = o.hair ?? "#1d1a24", bx = cx - (side ? 0.18 * H.a : 0), rx = 1.16 * H.a, top = hc - 1.1 * H.b, bot = hc + 0.78 * H.b, pts: P2[] = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI + (Math.PI * i) / 16; pts.push([bx + rx * Math.cos(a), hc - 0.1 * H.b + (hc - 0.1 * H.b - top) * Math.sin(a)]); }
    pts.push([bx + rx * 1.02, bot], [bx + rx * 0.2, bot + 0.05 * H.b], [bx - rx * 0.2, bot + 0.05 * H.b], [bx - rx * 1.02, bot]);
    p.shadedFill(pts, col, mul(col, SH_FELT), light, rx);
    p.inkRing(pts, ow * 0.9, thick);
    return;
  }
  if (o.hat === "veil" || o.hat === "nasal" || o.hat === "coif") { // a hood hugging the head: veil linen / mail coif / linen coif
    const col = o.cloth ?? (o.hat === "nasal" ? "#9aa2ae" : "#f6f1e6"), bx = cx - (side ? 0.12 * H.a : 0), sc = 1 / 50 * H.a;
    const drop = o.hat === "veil" ? 1.62 : o.hat === "nasal" ? 1.38 : 1.12, wb = o.hat === "veil" ? 1.42 : 1.36; // heads draw 1.17 x wider (HX): the hood rims past them
    const pts: P2[] = [];
    for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.94 + (Math.PI * 1.12 * i) / 20; pts.push([bx + 1.34 * H.a * Math.cos(a), hc + 1.12 * H.b * Math.sin(a)]); } // over the crown
    for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * Math.PI; pts.push([bx + wb * H.a * Math.cos(a), hc + 0.25 * H.b + (drop - 0.25) * H.b * Math.sin(a) ** 0.6]); } // rounded drape to the shoulders
    const shadow = mix(col, o.hat === "nasal" ? "#4a4f63" : "#b9b6cf", o.hat === "nasal" ? 0.35 : 0.3);
    p.shadedFill(pts, col, shadow, light, wb * H.a, 0.45);
    if (o.hat === "nasal") p.clip(pts, () => { for (let r = 0, y = hc - 1.2 * H.b; y < hc + drop * H.b; r++, y += 5 * sc) for (let x = bx - 1.3 * H.a + (r % 2) * 3.3 * sc; x < bx + 1.3 * H.a; x += 6.6 * sc) p.arc(x, y, 2.9 * sc, 2.3 * sc, 20, 160, 1.1 * sc, shade(col, 0.62)); });
    else p.clip(pts, () => { for (const k of [-0.7, -0.3, 0.3, 0.7]) p.stroke([[bx + k * H.a, hc + 0.6 * H.b], [bx + k * 1.15 * H.a, hc + drop * H.b]], 1.3 * sc, shade(col, 0.85)); }); // soft linen folds
    p.inkRing(pts, ow * 0.9, thick);
    return;
  }
  if (o.hat === "lady" && o.style === "bun") { // ref 11 / 16: a round bun on top-back of the head, spiral strand lines, a hair stick
    const col = o.hair ?? "#3a2a2e", hi = mix(col, "#d9c9e6", 0.28), r = 0.4 * H.a, bx = cx + (side ? -0.25 * H.a : 0), by = hc - 1.08 * H.b, sc = H.a / 50;
    p.band([[bx - 1.1 * r, by - 0.1 * r], [bx + 1.1 * r, by - 0.5 * r]], "#c9a04a", 2.6 * sc, 0.8 * sc, "round");
    p.ell(bx, by, r, r * 0.9, col, ow * 0.85);
    if (o.pud) for (const k of [0.62, 0.3]) p.arc(bx, by, r * k, r * k * 0.9, 200, 420, 1.4 * sc, mix(col, "#d9c9e6", 0.14)); /* pudding r18: a quieter spiral */
    else for (const k of [0.75, 0.5, 0.25]) p.arc(bx, by, r * k, r * k * 0.9, 190, 470, 1.6 * sc, hi);
    return;
  }
  if (o.hat === "bun") { // Weinsberg wives (ref 11): the hair gathered in a round bun on the back of the crown
    const r = 0.36 * H.a, bx = cx + (side ? -0.3 * H.a : 0), by = hc - 1.02 * H.b, col = o.hair ?? "#5a3b2a";
    p.ell(bx, by, r, r * 0.92, col, 0); p.ell(bx, by, r, r * 0.92, null, ow * 0.85);
    p.arc(bx, by, r * 0.55, r * 0.5, 200, 330, 1.4 * (H.a / 50), shade(col, 0.7));
    return;
  }
  if (o.hat !== "bonnet") return;
  const bb = blobPts(cx - (side ? 12 : 0) * (H.a / 50), hc - 0.07 * 2 * H.b, { ...H, a: H.a * 1.17, b: H.b * 1.13, asym: 0, egg: 0.04, seed: H.seed + 3 });
  p.shadedFill(bb, BONNET, mul(BONNET, SH_CLOTH), light, H.a * 1.17);
  p.inkRing(bb, ow * 0.85, thick);
};

const hatOn = (p: Pen, o: Outfit, hp: P2[], H: Blob, cx: number, hc: number, light: number, seed: number, facing: number, side: boolean, E = 0, th = 0) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const a = H.rot + rad(4 * (rnd(seed, 20) - 0.5)); // tilt with the head, +-2 deg extra
  const R = (pts: P2[]) => rotPts(pts, a, cx, hc);
  const sag = (yb: number, wb: number): P2[] => {
    const base: P2[] = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; base.push([cx + wb * (2 * t - 1), yb + 3 * u * (1 - (2 * t - 1) ** 2)]); }
    return base;
  };
  if (o.hat === "kepi") { // 1890 prison guard (ref 18 guards' peaked cap): a low crown flaring a little to a flat top, black peak, brass star
    const ek = elevK(E), col = o.cap ?? "#2c3560", wb = 47 * u, wt = 53 * u; // turn sheet: seen from above it shortens and shows its round top (like the top hat)
    const yb = hc + (crown + 0.25 * HH - hc) * ek.k, ht = 0.34 * HH * ek.k;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => {
      p.band(R(sag(yb - 0.07 * HH, wb + 6 * u)), shade(col, 0.62), 0.09 * HH, 0); // the dark cap band
      p.stroke(R([[cx - wt, yb - ht + 2.5 * u], [cx + wt, yb - ht + 2.5 * u]]), 3 * u, mix(col, "#e8ecff", 0.35)); // lit rim of the top
    });
    p.poly(body, null, ow);
    if (ek.m > 0.03) { const [tx, ty] = R([[cx, yb - ht]])[0]; p.ell(tx, ty, wt, wt * Math.abs(ek.m), mix(col, "#8a8fb0", 0.25), ow, 0, 360, (a * 180) / Math.PI); }
    const deg = (a * 180) / Math.PI;
    if (side) p.poly(R([[cx + 34 * u, yb - 1 * u], [cx + 62 * u, yb + 9 * u], [cx + 32 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
    else {
      const dep = Math.cos(rad(th)), fz = 0; // the body's base stays put from above (sag), so the peak and badge do too
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u + fz]])[0];
      if (dep > -0.15) p.ell(px, py, 36 * u, 0.05 * HH + 9 * u * Math.abs(ek.m), "#16171b", 2.5 * u, 0, 180, deg); // peak (it sticks out ~12 u: shallow from above, behind the head from the back) // the badge sits on the cap's front (longitude 0), on the turn phase like the top hat's bow
      if (dep > 0.05) {
        const [bx, by] = R([[cx + 0.9 * wt * Math.sin(rad(th)), yb - 0.5 * ht + fz]])[0], st: P2[] = [], sq = Math.pow(dep, 0.7);
        for (let k = 0; k < 10; k++) { const r = (k % 2 ? 3.4 : 8) * u, an = -Math.PI / 2 + (k * Math.PI) / 5; st.push([bx + r * Math.cos(an) * sq, by + r * Math.sin(an)]); }
        p.poly(rotPts(st, a, bx, by), "#e8c45a", 1.6 * u); // the brass star badge
      }
    }
  } else if (o.hat === "visor" || o.hat === "stahl" || o.hat === "m1" || o.hat === "fedora" || o.hat === "cowboy") {
    // Ghost Army 1945 (Bundesarchiv / NARA photos): the officer's peaked cap (Schirmmuetze: a high saddle-shaped top over a dark
    // band, cord over the black peak, eagle on the top, cockade on the band; with US colours the service cap), the M35 Stahlhelm
    // (dome, the skirt flaring over the ears), the US M1 (round dome, rim all round, loose chinstrap) and the spy's fedora.
    // Rigid volumes on the turn phase like the kepi: badges sit at longitude 0 and leave round the side; from above they shorten.
    const ek = elevK(E), mm = Math.abs(ek.m), deg = (a * 180) / Math.PI, dep = Math.cos(rad(th)), sn = Math.sin(rad(th)), w2 = o.ww2 ?? {};
    const Y = (y: number) => hc + (y - hc) * ek.k;
    const arcAt = (y: number, w: number, n = 14): P2[] => { const q: P2[] = []; for (let i = 0; i <= n; i++) { const t = (2 * i) / n - 1; q.push([cx + w * t, y + Math.max(3 * u, w * mm) * Math.sqrt(1 - t * t)]); } return q; };
    const gloss = (pts: P2[], col: string, x0: number, y0: number, x1: number, y1: number) => p.clip(pts, () => {
      const g = p.g; g.save(); g.globalAlpha = 0.5; g.filter = `blur(${(1.4 * u * Math.hypot(g.getTransform().a, g.getTransform().b)).toFixed(2)}px)`;
      p.stroke(R([[x0, y0], [x1, y1]]), 5 * u, mix(col, "#f2f4ff", 0.5)); g.restore();
      if (SHINE) { g.save(); g.globalAlpha = 0.85 * SHINE; p.stroke(R([[x0 + (x1 - x0) * 0.1, y0 + (y1 - y0) * 0.1], [x1, y1]]), 2.4 * u, "#ffffff");
        const [hx, hy] = R([[x0 + (x1 - x0) * 0.2, y0 + (y1 - y0) * 0.2]])[0]; p.ell(hx, hy, 3.4 * u, 2.6 * u, "#ffffff", 0); g.restore(); } });
    const gs = Math.abs(Math.cos(light)) > 0.4 ? Math.sign(Math.cos(light)) : -1;
    if (o.hat === "visor") {
      const col = o.cap ?? "#6c7560", band = w2.band ?? "#2f3a30", yb = Y(crown + 0.28 * HH), bh = 0.11 * HH * ek.k, wb = 0.47 * W, wt = 0.6 * W, ht = 0.4 * HH * ek.k;
      const bandP = R([...arcAt(yb, wb).reverse(), ...arcAt(yb - bh, wb + 1 * u)]);
      p.shadedFill(bandP, band, mul(band, SH_FELT), light, wb, 0.4); p.poly(bandP, null, ow);
      // the top: wider than the band, the front stiffened up into the saddle, the sides and back lower
      const lift = 0.55 + 0.45 * Math.max(0, dep), topC: P2[] = [];
      for (let i = 0; i <= 18; i++) { const t = 1 - (2 * i) / 18; topC.push([cx + wt * t, yb - bh - 0.03 * HH * ek.k - (ht - bh) * lift * Math.pow(Math.max(0, 1 - t * t), 0.45) + 0.04 * HH * t * sn]); }
      const topP = R([...arcAt(yb - bh + 2 * u, wt * 0.98), ...topC]);
      p.shadedFill(topP, col, mul(col, SH_FELT), light, wt, 0.4);
      p.clip(topP, () => p.band(R(arcAt(yb - bh + 1 * u, wt)), shade(col, 0.82), 0.035 * HH, 0)); // the welt under the top's rim
      gloss(topP, col, cx + gs * 0.5 * wt, yb - bh - 0.1 * HH, cx + gs * 0.15 * wt, yb - bh - 0.3 * HH * lift);
      p.poly(topP, null, ow);
      if (ek.m > 0.03) { const [tx, ty] = R([[cx, yb - bh - (ht - bh) * lift * 0.7]])[0]; p.ell(tx, ty, wt * 0.95, wt * 0.95 * mm, mix(col, "#8a8fb0", 0.2), ow, 0, 360, deg); }
      if (side) p.poly(R([[cx + 36 * u, yb], [cx + 66 * u, yb + 9 * u], [cx + 34 * u, yb + 7 * u]]), "#16171b", 2.5 * u);
      else if (dep > -0.15) {
        const [px, py] = R([[cx + 4 * u * sn, yb + 3 * u]])[0];
        p.ell(px, py, 38 * u, 0.055 * HH + 9 * u * mm, w2.cord ? "#16171b" : "#4a2e1e", 2.5 * u, 0, 180, deg); // the peak: black (German), brown leather (US)
        p.arc(px, py - 0.5 * u, 30 * u, 0.03 * HH, 25, 155, 2 * u, SHINE ? mix("#5a5e6a", "#ffffff", 0.75 * SHINE) : "#5a5e6a"); // its gloss
      }
      if (dep > 0.05) {
        const q = Math.pow(dep, 0.7), [cxB, cyB] = R([[cx + 0.92 * wb * sn, yb - 0.45 * bh]])[0];
        if (w2.cord) p.stroke(R([[cx - 0.85 * wb * q + 0.92 * wb * sn, yb - 0.1 * bh], [cx + 0.85 * wb * q + 0.92 * wb * sn, yb - 0.1 * bh]]), 3 * u, w2.cord); // the chin cord over the peak
        if (w2.cord) p.ell(cxB, cyB, 4.6 * u * q, 4.6 * u, "#c8322a", 1 * u); if (w2.cord) { p.ell(cxB, cyB, 3 * u * q, 3 * u, "#f4f2ea", 0); p.ell(cxB, cyB, 1.4 * u * q, 1.4 * u, "#1e1c22", 0); } // the German cockade (US caps have none)
        const [ex2, ey2] = R([[cx + 0.92 * wt * sn * 0.85, yb - bh - 0.17 * HH * lift]])[0], ec = w2.badge ?? "#d9dde0";
        if (!w2.cord) p.ell(ex2, ey2 + 1 * u, 10 * u * q, 8.5 * u, shade(ec, 0.85), 1.2 * u); // the US cap's round eagle plate
        eagleAt(p, ex2, ey2, u * (w2.cord ? 1 : 0.8), q, w2.cord ? ec : "#f6e7b0");
      }
    } else if (o.hat === "stahl" || o.hat === "m1") {
      const st = o.hat === "stahl", col = o.cap ?? (st ? "#5f6b56" : "#5d6b3c"), ww = (st ? 0.6 : 0.58) * W, yTop = crown - (st ? 0.13 : 0.15) * HH /* not shortened from above: the round head stays, so the dome must keep covering it */, yFr = Y(crown + (st ? 0.31 : 0.29) * HH), yEar = hc + (st ? 0.24 : 0.06) * HH;
      const yFrT = dep >= 0 ? yFr : yFr + ((st ? yEar + 0.04 * HH : yFr + 0.12 * HH) - yFr) * Math.min(1, -dep * 1.3); /* from behind: the rim is the neck guard */
    let shell: P2[];
      if (side) shell = st ? [[cx + 0.5 * W, yFr], ...curve([cx + 0.52 * W, yFr - 0.04 * HH], [cx - 0.1 * W, yTop - 0.02 * HH], [cx - 0.56 * W, hc - 0.05 * HH], 14), [cx - 0.66 * W, yEar + 0.07 * HH], [cx - 0.5 * W, yEar + 0.02 * HH], [cx - 0.1 * W, hc - 0.02 * HH], [cx + 0.3 * W, yFr + 0.04 * HH]]
        : [[cx + 0.56 * W, yFr], ...curve([cx + 0.52 * W, yFr - 0.06 * HH], [cx, yTop - 0.02 * HH], [cx - 0.55 * W, yFr + 0.02 * HH], 14), [cx - 0.6 * W, yFr + 0.1 * HH], [cx + 0.58 * W, yFr + 0.04 * HH]];
      else {
        const yD = st ? hc + 0.02 * HH : yFr + 0.08 * HH, dome: P2[] = []; for (let i = 0; i <= 16; i++) { const t = Math.PI * (1 - i / 16); dome.push([cx + ww * Math.cos(t), yD - (yD - yTop) * Math.pow(Math.sin(t), 0.8)]); }
        const fl = st ? 0.11 * W : 0.03 * W, rimL = st ? yEar : yFr + 0.1 * HH; // the Stahlhelm's skirt drops over the ears and kicks out
        const under = curve([cx + ww + fl, rimL], [cx + 0.15 * W * sn, yFrT - (st ? 0.02 : 0.03) * HH], [cx - ww - fl, rimL], 16);
        shell = [[cx - ww - fl, rimL], ...(st ? [[cx - ww - 0.015 * W, yD + 0.1 * HH] as P2] : []), ...dome, ...(st ? [[cx + ww + 0.015 * W, yD + 0.1 * HH] as P2] : []), [cx + ww + fl, rimL], ...under.slice(1, -1)];
      }
      const sP = R(shell);
      p.shadedFill(sP, col, mul(col, SH_FELT), light, ww, 0.42);
      p.clip(sP, () => { if (!side) p.stroke(R(curve([cx + ww * 1.2, (st ? yEar : yFr + 0.1 * HH) - 0.02 * HH], [cx + 0.15 * W * sn, yFrT - 0.035 * HH], [cx - ww * 1.2, (st ? yEar : yFr + 0.1 * HH) - 0.02 * HH], 16)), 4.5 * u, shade(col, 0.72)); }); // the rolled rim
      gloss(sP, col, cx + gs * 0.55 * ww, yTop + 0.12 * HH, cx + gs * 0.15 * ww, yTop + 0.03 * HH);
      p.poly(sP, null, ow);
      if (st && !side && Math.abs(sn) > 0.15) { const [vx, vy] = R([[cx - Math.sign(sn) * 0.78 * ww * Math.min(1, 1.5 * Math.abs(sn)), hc - 0.12 * HH]])[0]; p.ell(vx, vy, 2.6 * u, 2.6 * u, shade(col, 0.8), 1 * u); } // the vent lug
      if (st && side) { const [vx, vy] = R([[cx - 0.05 * W, hc - 0.12 * HH]])[0]; p.ell(vx, vy, 2.6 * u, 2.6 * u, shade(col, 0.8), 1 * u); }
      if (!st && !side) for (const sd of [-1, 1]) p.stroke(R([[cx + sd * 0.48 * W, yFr + 0.08 * HH], [cx + sd * 0.5 * W, hc + 0.45 * H.b], [cx + sd * 0.42 * W, hc + 0.75 * H.b]]), 2.4 * u, "#7a6a46"); // the M1's loose chinstraps
    } else if (o.hat === "cowboy") {
      // Thief bell (1880s felt hats, refs "How Mine Salting Worked" / the western duel: every man's hat a different shape).
      // o.brim: "cattle" = cattleman crease, brim curled up at the sides (default); "flat" = gambler: flat flat-topped crown,
      // stiff flat brim; "slouch" = soft round crown, the brim drooping; "peak" = campaign hat, a Montana peak (four dents).
      // A rigid volume on the turn phase like the fedora: dents + pinches sit at longitude 0; from above the brim opens.
      const st = o.brim ?? "cattle", col = o.cap ?? "#b88a5a", dk = mul(col, SH_FELT), yb = Y(crown + 0.25 * HH);
      const bw = (st === "flat" ? 0.74 : st === "slouch" ? 0.84 : 0.8) * W, wb = 0.36 * W, wt = (st === "flat" ? 0.35 : 0.31) * W, ht = (st === "flat" ? 0.34 : st === "peak" ? 0.46 : 0.42) * HH * ek.k;
      const upK = st === "cattle" ? 0.12 : st === "slouch" ? -0.075 : 0.015;
      if (!side) {
        const up = upK * HH * ek.k, th2 = (st === "flat" ? 0.035 : 0.05) * HH, open = Math.max(2 * u, bw * mm), top: P2[] = [], bot: P2[] = [];
        for (let i = 0; i <= 20; i++) { const t = (2 * i) / 20 - 1, c = Math.abs(t) ** (st === "slouch" ? 1.8 : 2.4);
          top.push([cx + bw * t, yb - up * c - (dep < 0 ? 0.3 : 1) * 0.6 * open * Math.sqrt(1 - t * t)]);
          bot.push([cx + bw * t * 0.98, yb + th2 * (1 - c) - up * c * 0.92 + 0.6 * open * Math.sqrt(1 - t * t)]); }
        const brimP = R([...top, ...bot.reverse()]);
        p.shadedFill(brimP, shade(col, 0.92), dk, light, bw, 0.4);
        p.clip(brimP, () => p.stroke(R(curve([cx - bw, yb - up + 2 * u], [cx, yb + th2 * 0.9 + 0.6 * open], [cx + bw, yb - up + 2 * u], 16)), 2.2 * u, shade(col, 0.68))); // the brim's bound edge
        p.poly(brimP, null, ow);
      } else {
        const e = st === "cattle" ? [-0.1, 0.06, -0.02] : st === "slouch" ? [0.07, 0.04, 0.08] : [0, 0.03, 0];
        p.poly(R([...curve([cx - 0.78 * W, yb + e[0] * HH], [cx - 0.1 * W, yb + e[1] * HH], [cx + 0.86 * W, yb + e[2] * HH], 14), [cx + 0.86 * W, yb + (e[2] + 0.05) * HH], ...curve([cx + 0.8 * W, yb + (e[2] + 0.07) * HH], [cx - 0.1 * W, yb + (e[1] + 0.06) * HH], [cx - 0.76 * W, yb + (e[0] + 0.05) * HH], 14)]), shade(col, 0.88), ow);
      }
      const s2 = side ? 0.25 : 0.2 * sn, dent = 0.08 * HH * ek.k, lobe = 0.035 * HH * ek.k;
      const cr: P2[] = st === "flat" ? [[cx - wb, yb], [cx - wt, yb - ht], [cx + wt, yb - ht], [cx + wb, yb]]
        : st === "peak" ? [[cx - wb, yb], [cx - 0.8 * wt, yb - 0.72 * ht], [cx - 0.4 * wt + s2 * wt, yb - 0.86 * ht], [cx + s2 * wt, yb - ht - 0.02 * HH], [cx + 0.4 * wt + s2 * wt, yb - 0.86 * ht], [cx + 0.8 * wt, yb - 0.72 * ht], [cx + wb, yb]]
        : st === "slouch" ? [[cx - wb, yb], ...curve([cx - wb, yb - 0.5 * ht], [cx + s2 * wt, yb - ht], [cx + wb, yb - 0.5 * ht], 12), [cx + wb, yb]]
        : [[cx - wb, yb], [cx - wt, yb - ht + 0.05 * HH * ek.k], [cx - 0.5 * wt + s2 * wt, yb - ht - lobe], [cx + s2 * wt, yb - ht + dent], [cx + 0.5 * wt + s2 * wt, yb - ht - lobe], [cx + wt, yb - ht + 0.05 * HH * ek.k], [cx + wb, yb]];
      const crP = R([...arcAt(yb, wb).reverse(), ...cr.slice(1, -1)]);
      p.shadedFill(crP, col, dk, light, wt, 0.4);
      p.clip(crP, () => {
        p.band(R(arcAt(yb - 0.06 * HH * ek.k, wb + 4 * u)), o.trim ?? "#3a2a22", (st === "flat" ? 0.09 : 0.075) * HH * Math.max(0.4, ek.k), 0); // the band
        if ((dep > 0.1 || side) && (st === "cattle" || st === "peak")) for (const sd of [-1, 1]) { const px = cx + (side ? 0.3 * wt : s2 * wt) + sd * 0.42 * wt * (side ? 0.5 : Math.max(0.3, dep));
          p.stroke(R([[px, yb - (st === "peak" ? 0.85 : 1) * ht + 0.02 * HH], [px - sd * 2 * u, yb - ht + 0.15 * HH * ek.k]]), 1.8 * u, shade(col, 0.66)); } // the pinches
        if (st === "cattle") p.stroke(R([[cx + s2 * wt, yb - ht + dent], [cx + s2 * wt * 1.2, yb - ht + dent + 0.1 * HH * ek.k]]), 1.6 * u, shade(col, 0.7)); // the crease
        if (st === "peak") p.stroke(R([[cx + s2 * wt, yb - ht - 0.01 * HH], [cx + s2 * wt, yb - 0.55 * ht]]), 1.6 * u, shade(col, 0.66)); // the peak's front dent
        if (st === "slouch") p.stroke(R(curve([cx - 0.6 * wb, yb - 0.55 * ht], [cx + s2 * wt, yb - 0.75 * ht], [cx + 0.5 * wb, yb - 0.6 * ht], 8)), 1.4 * u, shade(col, 0.72)); // a soft dent
        if (st === "flat") p.stroke(R([[cx - wt + 2 * u, yb - ht + 3 * u], [cx + wt - 2 * u, yb - ht + 3 * u]]), 2.2 * u, mix(col, "#ffffff", 0.18)); // the lit top edge
      });
      p.poly(crP, null, ow);
      if (dep > 0.15 && !side && st !== "slouch") { const [qx, qy] = R([[cx + 0.9 * wb * sn, yb - 0.06 * HH * ek.k]])[0]; p.ell(qx, qy, 3.4 * u * Math.max(0.4, dep), 3.4 * u, o.trim && st === "peak" ? "#e8c45a" : "#d6dade", 1 * u); glint(p, qx, qy, 3.4 * u); } // the concho
      if (!side && dep > 0) p.stroke(R(curve([cx - 0.5 * W, yb + 1 * u], [cx, yb + 0.05 * HH + 0.6 * Math.max(2 * u, bw * mm) + 1 * u], [cx + 0.5 * W, yb + 1 * u], 12)), 2 * u, INK); // the front brim lip
    } else { // the fedora
      const col = o.cap ?? "#5a4636", yb = Y(crown + 0.24 * HH), wb = 0.36 * W, wt = 0.31 * W, ht = 0.34 * HH * ek.k;
      const [bx2, by2] = R([[cx, yb + 1.5 * u]])[0];
      if (!side) p.ell(bx2, by2, 0.64 * W, Math.max(0.055 * HH, 0.64 * W * mm), shade(col, 0.78), ow, 0, 360, deg);
      else p.poly(R([[cx - 0.62 * W, yb + 4 * u], [cx + 0.68 * W, yb - 2 * u], [cx + 0.7 * W, yb + 4 * u], [cx - 0.6 * W, yb + 9 * u]]), shade(col, 0.78), ow);
      const dent = 0.07 * HH * ek.k, cr: P2[] = [[cx - wb, yb], [cx - wt, yb - ht], [cx - 0.35 * wt + 0.2 * wt * sn, yb - ht - 0.03 * HH * ek.k], [cx + 0.2 * wt * sn, yb - ht + dent], [cx + 0.35 * wt + 0.2 * wt * sn, yb - ht - 0.03 * HH * ek.k], [cx + wt, yb - ht], [cx + wb, yb]];
      const crP = R([...arcAt(yb, wb).reverse(), ...cr.slice(1, -1)]);
      p.shadedFill(crP, col, mul(col, SH_FELT), light, wt, 0.4);
      p.clip(crP, () => p.band(R(arcAt(yb - 0.07 * HH * ek.k, wb + 4 * u)), shade(col, 0.55), 0.09 * HH * Math.max(0.4, ek.k), 0)); // the ribbon band
      p.poly(crP, null, ow);
    }
  } else if (o.hat === "pillbox") { // 1890 convict cap (user refs 3 + 4): a low round cap with a flat top, striped like the suit
    const ek = elevK(E), mm = Math.abs(ek.m), col = o.cap ?? "#efe9dc", w = 0.4 * W;
    const yb = hc + (crown + 0.21 * HH - hc) * ek.k, ht = 0.3 * HH * ek.k;
    const arcAt = (y: number, ww: number, n = 12): P2[] => { const q: P2[] = []; for (let i = 0; i <= n; i++) { const t = (2 * i) / n - 1; q.push([cx + ww * t, y + Math.max(3 * u, ww * mm) * Math.sqrt(1 - t * t)]); } return q; };
    const body = R([...arcAt(yb, w).reverse(), [cx - 1.04 * w, yb - ht], [cx + 1.04 * w, yb - ht]]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, w, 0.4);
    if (o.stripes) p.clip(body, () => {
      const g = p.g; g.save(); g.globalCompositeOperation = "multiply";
      for (let k = 0; k < 2; k++) p.band(R(arcAt(yb - ht * (0.22 + 0.5 * k), w + 4 * u)), o.stripes!, 0.25 * ht, 0);
      g.restore();
    });
    p.poly(body, null, ow);
    if (ek.m > 0.03) { const [tx, ty] = R([[cx, yb - ht]])[0]; p.ell(tx, ty, 1.04 * w, 1.04 * w * ek.m, mix(col, "#ffffff", 0.2), ow, 0, 360, (a * 180) / Math.PI); }
  } else if (o.hat === "shako" || o.hat === "shako_tall") {
    const tall = o.hat === "shako_tall", yb = crown + 0.25 * HH, ht = (tall ? 0.66 : 0.56) * HH, wb = 46 * u, wt = 52 * u;
    const body = R([...sag(yb, wb).reverse(), [cx - wt, yb - ht], [cx + wt, yb - ht]]);
    p.shadedFill(body, "#3a3d47", "#24262d", light, wt, 0.4);
    if (tall) p.clip(body, () => p.band(R([[cx - wt - 5 * u, yb - ht + 0.07 * HH], [cx + wt + 5 * u, yb - ht + 0.07 * HH]]), "#e8c45a", 0.06 * HH, 1.5 * u));
    p.poly(body, null, ow);
    const deg = (a * 180) / Math.PI;
    if (side) {
      p.poly(R([[cx + 36 * u, yb - 1 * u], [cx + 60 * u, yb + 8 * u], [cx + 34 * u, yb + 6 * u]]), "#16171b", 2.5 * u);
      const [tx, ty] = R([[cx + 24 * u, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u);
    } else {
      const [px, py] = R([[cx + 3 * u * facing, yb + 3 * u]])[0];
      p.ell(px, py, 34 * u, 0.045 * HH, "#16171b", 2.5 * u, 0, 180, deg); // peak
      const [bx, by] = R([[cx, yb - 0.45 * ht]])[0];
      p.ell(bx, by, 7 * u, 6 * u, tall ? "#e8c45a" : "#c9ccd2", 2 * u, 0, 360, deg); // badge plate
      p.arc(bx, by, 3.5 * u, 2.8 * u, 200, 500, 1.6 * u);
      const [tx, ty] = R([[cx, yb - ht - 6 * u]])[0];
      p.ell(tx, ty, 7 * u, 7 * u, "#2b7a4b", 2.5 * u); // green tuft
    }
  } else if (o.hat === "cap" || o.hat === "hair" || o.hat === "bun") {
    const cut = crown + (o.hat === "cap" ? (o.pud ? 0.25 : 0.3) : 0.29) * HH; // Weinsberg: 0.42 hid the brows on these heads; pudding r18: cap .3 -> .25 (the brim sat on the brows)
    // Edison / Tesla: a parted head of hair. The part sits on the ball at longitude 0 (centre) or +30 (side) and turns with
    // the face (th); the hairline curves from it: a centre part makes the two-curtain arch, a side part a forelock sweep
    const pt = o.hat === "hair" ? o.part : undefined, lonP = pt === "side" ? 30 : pt === "lock" ? 36 : 0;
    // turn sheet v6: the face rides a smaller ball (its centre at 0.64 R sin(turn), like faceFront), so the hairline is measured
    // from the face centre (and the part) out to each edge of the head: the temple hair stays at the edges at every turn
    const thE = side ? 70 : th, sP = (deg: number) => 0.64 * H.a * Math.sin(rad(clamp(deg, -90, 90)));
    const fcx = cx + sP(thE), partX = cx + sP(thE + lonP);
    const rel = (x: number, x0: number) => (x - x0) / Math.max(0.2 * H.a, x >= x0 ? cx + H.a - x0 : x0 - (cx - H.a));
    const cutAt = (x: number) => {
      if (!pt) return cut;
      const d = rel(x, partX); // v2: the hairline sits well above the brows (both photos show a high forehead)
      const tk = clamp((Math.abs(rel(x, fcx)) - 0.62) / 0.36, 0, 1), temple = (pt === "centre" ? 9 : 30) * u * tk * tk * (3 - 2 * tk); // v4: down over the temples to the ears
      if (pt === "centre") return cut - 24 * u + 24 * u * Math.pow(Math.min(1, Math.abs(d) / 0.8), 0.75) + temple;
      if (pt === "back") return cut - 11 * u - 5 * u * Math.exp(-(((Math.abs(d) - 0.5) / 0.16) ** 2)) + 2 * u * Math.min(1, Math.abs(d) / 0.4) + temple; // Edison: combed straight back, the temple corners receding
      if (pt === "lock") return (d < 0 ? cut - 17 * u + 30 * u * Math.pow(Math.sin((Math.min(1, -d / 0.62) * Math.PI) / 2), 1.6) - 9 * u * clamp((-d - 0.62) / 0.38, 0, 1) : cut - 16 * u + 5 * u * Math.min(1, d / 0.4)) + 0.6 * temple; // Ghost Army: the forelock sweeps down over his right brow
      return (d < 0 ? cut - 18 * u + 8 * u * Math.sin((Math.min(1, -d / 0.95) * Math.PI) / 2) : cut - 17 * u + 9 * u * Math.min(1, d / 0.4)) + temple;
    };
    const keep = (x: number, y: number) => y < cutAt(x) || (side && o.hat === "hair" && x < cx - 6 * u && y < hc + 0.42 * H.b);
    // start the arc at the first kept point after a dropped one, so the kept run is contiguous and the cut closes it
    const n = hp.length, startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const vol = pt === "centre" ? 1.23 : pt === "back" ? 1.2 : pt === "lock" ? 1.09 : pt ? 1.2 : 1.03; // parted hair stands up off the skull (Tesla's pomaded height)
    const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y))
      .map(([x, y]): P2 => {
        if (!pt) return [cx + (x - cx) * 1.03, hc + (y - hc) * 1.03];
        // v3 parted hair: it stands up off the crown and out over the temples, with soft waves (Edison's white mane rolls more),
        // and a centre part dips between two puffs (Tesla); the waves ride the part's longitude so they turn with the head
        const up = y < hc ? (hc - y) / H.b : 0, ang = Math.atan2(y - hc, x - cx), wav = (pt === "side" ? 2.4 : pt === "lock" ? 0.8 : pt === "back" ? 2.2 : 2.6) * u * up, lobes = pt === "side" ? 7 : pt === "back" ? 9 : 12; // Tesla: tight curls (user card); Edison: soft wisps
        const r = 1 + 0.05 * up + (wav / H.a) * Math.abs(Math.sin((lobes / 2) * ang + rad(th) * 2.5)) * (pt === "centre" ? 1.6 : 2) - (pt === "centre" ? 0 : wav / H.a);
        const dip = pt === "centre" ? 7 * u * up * Math.exp(-(((x - partX) / (0.2 * H.a)) ** 2)) : 0;
        return [cx + (x - cx) * (pt === "centre" ? 1.05 : 1.04) * r, hc + (y - hc) * (y < hc ? vol * r : 1.03) + dip];
      });
    if (arc.length < 3) return;
    if (pt) { // the hairline along the parting curve, from the last kept point back to the first
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 16; i++) { const x = x0 + ((x1 - x0) * i) / 16; arc.push([x, cutAt(x)]); }
    } else if (o.hat === "hair") { // scalloped lower edge
      const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0];
      for (let i = 1; i < 6; i++) arc.push([x0 + ((x1 - x0) * i) / 6, y0 + ((y1 - y0) * i) / 6 + (i % 2 ? 4 * u : 0)]);
    }
    const col = o.hat === "cap" ? o.cap! : o.hair ?? "#5a3b2a";
    p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
    p.poly(arc, null, ow);
    if (pt && Math.cos(rad(thE + lonP)) > 0.08) p.clip(arc, () => { // the part line, combed strands, pomade sheen
      const lum = (parseInt(col.slice(1, 3), 16) + parseInt(col.slice(3, 5), 16) + parseInt(col.slice(5, 7), 16)) / 765;
      const yTop = hc + (crown - hc) * vol * 0.97, dk = lum < 0.3 ? mix(col, "#9a9cc0", 0.3) : shade(col, 0.7), sq = 0.35 + 0.65 * Math.cos(rad(thE + lonP));
      if (pt !== "back") p.stroke([[partX, yTop - 4 * u], [partX + (pt === "side" ? -2 : 0) * u, cutAt(partX) + 1 * u]], 2 * u, dk);
      else for (const lon of [-40, -15, 12, 38]) { const L = rad(th + lon); if (Math.cos(L) < 0.2) continue; // comb lines running back from the hairline
        const qx = cx + 0.8 * H.a * Math.sin(L); p.stroke(curve([qx, cutAt(qx) - 3 * u], [qx + 1.5 * u, (cutAt(qx) + yTop) / 2], [qx + 3 * u * Math.sin(L), yTop + 6 * u], 8), 1.4 * u, dk); }
      if (pt === "lock") for (const k of [0.25, 0.45, 0.65]) { const xa = partX - k * 0.55 * H.a, xb = partX - (k + 0.35) * 0.62 * H.a; // combed strands sweeping down into the forelock
        p.stroke(curve([xa, yTop + 8 * u], [(xa + xb) / 2, (yTop + cutAt(xb)) / 2 - 2 * u], [xb, cutAt(xb) - 3 * u], 8), 1.4 * u, dk); }
      if (pt === "centre") for (const [lon, lat] of [[-55, 0.55], [-30, 0.8], [-62, 0.25], [30, 0.8], [55, 0.55], [62, 0.25], [-8, 0.95], [8, 0.95]] as const) { // curls on the ball, turning with the head
        const L = rad(th + lon); if (Math.cos(L) < 0.15) continue;
        const qx = cx + 0.86 * H.a * Math.sin(L), qy = hc - H.b * vol * lat * 0.92;
        p.arc(qx, qy, 5 * u * Math.cos(L), 4 * u, lon < 0 ? 180 : -40, lon < 0 ? 400 : 180, 1.5 * u, mix(col, "#9a9cc0", 0.24));
      }
      const gs = Math.abs(Math.cos(light)) > 0.4 ? Math.sign(Math.cos(light)) : -1, g = p.g;
      g.save(); g.globalAlpha = 0.5;
      p.stroke(curve([partX + gs * 7 * u, yTop + 9 * u], [partX + gs * 20 * u * sq, yTop + 9 * u], [partX + gs * 34 * u * sq, yTop + 17 * u], 8), 3.4 * u, mix(col, "#ffffff", 0.45));
      g.restore();
    });
    else if (o.hat === "hair" && !pt) {
      const s = side ? -1 : facing || 1;
      p.stroke([[cx + s * 10 * u, cut - 30 * u], [cx + s * 2 * u, cut - 12 * u]], 1.2 * u);
    }
    if (o.hat === "cap") {
      const deg = (a * 180) / Math.PI;
      if (side) p.poly(R([[cx + 40 * u, cut - 2 * u], [cx + 74 * u, cut + 4 * u], [cx + 40 * u, cut + 6 * u]]), shade(col, 0.8), ow);
      else {
        const s = facing || (rnd(seed, 21) < 0.5 ? -1 : 1), [px, py] = R([[cx + s * 4 * u, cut + 1.5 * u]])[0];
        p.ell(px, py, 32 * u, 0.06 * HH, shade(col, 0.8), ow, 0, 180, deg);
      }
    }
  } else if (o.hat === "lady") {
    // the reference channel's women (refs 03 / 11 / 16): a dark hair cap from the crown to the upper forehead with a
    // soft centre parting, lighter curved strand bands following the skull, then the style: bun (behind), two long
    // braids over the shoulders (12th-c. fashion), or a braid wound round the head like a crown
    const col = o.hair ?? "#3a2a2e", hi = mix(col, "#d9c9e6", o.pud ? 0.16 : 0.3), cut = crown + 0.36 * HH; /* pudding r18: .3 + 6 strands read as a striped knit cap; refs = solid hair */
    const n = hp.length, keep = (x: number, y: number) => y < cut + (side ? 0 : 0.04 * HH * (1 - Math.min(1, Math.abs(x - cx) / (0.6 * H.a))) * -1);
    const st = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
    const cap = [...hp.slice(st), ...hp.slice(0, st)].filter(([x, y]) => keep(x, y)).map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04] as P2);
    if (cap.length > 2) {
      p.shadedFill(cap, col, mul(col, SH_FELT), light, H.a, 0.35);
      if (o.pud) p.clip(cap, () => { for (const k of [2, 4.5]) { const yy = crown + k * 0.055 * HH; p.arc(cx + (side ? -0.2 * H.a : 0), yy + 0.3 * HH, 1.25 * H.a, 0.36 * HH, 215, 325, 2.0 * u, hi); } });
      else p.clip(cap, () => { for (let k = 1; k <= 6; k++) { const yy = crown + k * 0.055 * HH; p.arc(cx + (side ? -0.2 * H.a : 0), yy + 0.3 * HH, 1.25 * H.a, 0.36 * HH, 205, 335, 2.6 * u, hi); } });
      if (!side) p.stroke(R([[cx + 2 * u * facing, crown + 6 * u], [cx + 2 * u * facing, cut - 2 * u]]), 1.6 * u, shade(col, 0.6)); // the parting
      p.poly(cap, null, ow);
    }
    if (o.style === "crown") { // a braid wound round the head
      for (let k = -5; k <= 5; k++) { const x = cx + k * 0.19 * H.a, y = crown + 0.1 * HH + 0.012 * HH * k * k / 5; p.ell(x, y, 0.12 * H.a, 0.075 * HH, k % 2 ? col : mix(col, "#d9b48a", 0.25), 1.6 * u); }
    }
    if (o.style === "braids") for (const sx of side ? [-1] : [-1, 1]) { // two long braids down over the shoulders
      const x0 = cx + sx * 0.95 * H.a;
      for (let k = 0; k < 7; k++) { const y = hc + 0.3 * H.b + k * 0.11 * HH, x = x0 + sx * 0.02 * HH * k; p.ell(x, y, 0.1 * H.a, 0.075 * HH, k % 2 ? col : mix(col, "#d9b48a", 0.2), 1.6 * u); }
      const ye = hc + 0.3 * H.b + 7 * 0.11 * HH; p.band([[x0 + sx * 0.14 * HH - 6 * u, ye - 2 * u], [x0 + sx * 0.14 * HH + 6 * u, ye - 2 * u]], o.trim ?? "#c9a04a", 0.03 * HH, 1 * u);
    }
  } else if (o.hat === "veil" || o.hat === "nasal" || o.hat === "coif") {
    // Weinsberg (12th-c. reconstructions): a linen veil / a mail coif / a linen coif hugging the head: a cap over the crown to
    // the brow following the head outline, framing bands down past the cheeks to the jaw; the veil has a coloured fillet,
    // the coif ties under the chin; the nasal helmet is a riveted steel cone tipped a little forward with a nose bar
    const isMail = o.hat === "nasal", col = o.cloth ?? (isMail ? "#9aa2ae" : "#f6f1e6"), sh2 = mul(col, SH_FELT);
    const fringe = crown + (isMail ? 0.27 : o.hat === "coif" ? 0.3 : 0.22) * HH, n = hp.length;
    const st = Math.max(0, hp.findIndex(([, y], i) => y < fringe && !(hp[(i + n - 1) % n][1] < fringe)));
    const cap = [...hp.slice(st), ...hp.slice(0, st)].filter(([, y]) => y < fringe).map(([x, y]) => [cx + (x - cx) * 1.05, hc + (y - hc) * 1.05] as P2);
    const jaw = hc + 0.98 * H.b;
    if (cap.length > 2) {
      p.shadedFill(cap, col, sh2, light, H.a, 0.35);
      if (isMail) p.clip(cap, () => { for (let r = 0, y = crown - 10 * u; y < fringe; r++, y += 5 * u) for (let x = cx - 1.2 * H.a + (r % 2) * 3.3 * u; x < cx + 1.2 * H.a; x += 6.6 * u) p.arc(x, y, 2.9 * u, 2.3 * u, 20, 160, 1.1 * u, shade(col, 0.62)); });
      if (o.hat === "veil") p.band(R([[cx - 1.06 * H.a, fringe - 3 * u], [cx + 1.06 * H.a, fringe - 3 * u]]), o.trim ?? "#c9a23a", 0.035 * HH, 1.1 * u); // the fillet
      p.poly(cap, null, ow);
    }
    if (o.hat === "coif" && !side) for (const sx of [-1, 1]) p.stroke(R([[cx + sx * 0.9 * H.a, jaw], [cx + sx * 0.2 * H.a, hc + 1.05 * H.b]]), 1.6 * u, shade(col, 0.6)); // the ties
    if (isMail) { // the steel cone: tipped forward, four riveted segments, a brow band, the nose bar
      const yb = fringe - 1 * u, wb = 1.02 * H.a, tipX = cx + (side ? 14 * u : 5 * u * facing), tip: P2 = [tipX, crown - 0.36 * HH];
      const cone = R([[cx - wb, yb], [cx - 0.9 * wb, yb - 0.22 * HH], [tip[0] - 0.12 * wb, tip[1] + 0.06 * HH], [tip[0], tip[1]], [tip[0] + 0.12 * wb, tip[1] + 0.06 * HH], [cx + 0.9 * wb, yb - 0.22 * HH], [cx + wb, yb]]);
      p.shadedFill(cone, "#b9c1cc", "#727b8b", light, wb, 0.4);
      p.clip(cone, () => { for (const k of [-0.5, 0.5]) p.stroke(R([[cx + k * wb, yb], [tip[0], tip[1]]]), 2.2 * u, "#6f7888"); p.stroke(R([[cx - 0.45 * wb, yb - 2 * u], [tip[0] - 0.2 * wb, tip[1] + 0.12 * HH]]), 3.2 * u, "#eef2f8"); });
      p.poly(cone, null, ow);
      p.band(R([[cx - wb - 1 * u, yb - 3 * u], [cx + wb + 1 * u, yb - 3 * u]]), "#8a93a2", 0.055 * HH, 1.3 * u);
      for (let k = -3; k <= 3; k++) { const [rx, ry] = R([[cx + k * 0.28 * wb, yb - 3 * u]])[0]; p.ell(rx, ry, 1.8 * u, 1.8 * u, "#e6ebf2", 0.6 * u); }
      if (!side) { const nx = cx + 3 * u * facing; p.band(R([[nx, yb - 2 * u], [nx, yb + 0.21 * HH]]), "#a3acba", 5.5 * u, 1.3 * u, "round"); }
      else p.band(R([[cx + 0.95 * H.a, yb - 2 * u], [cx + 0.98 * H.a, yb + 0.2 * HH]]), "#a3acba", 5 * u, 1.3 * u, "round");
    }
  } else if (o.hat === "wig" || o.hat === "nemes" || o.hat === "hood" || o.hat === "khat" || o.hat === "helm" || o.hat === "klobuk") {
    const HD = o.hat === "hood" || o.hat === "helm" || o.hat === "klobuk";
    const NM = o.hat === "nemes" || o.hat === "khat", stripe = o.hat === "khat" ? o.trim ?? "#2f5fc0" : "#2f5fc0";
    // Egypt short: a cloth/hair cap over the crown with a straight fringe, plus side panels down past the jaw
    const fringe = crown + (HD ? 0.25 : 0.27) * HH;
    const n = hp.length, keep = (y: number) => y < fringe;
    const st = Math.max(0, hp.findIndex(([, y], i) => keep(y) && !keep(hp[(i + n - 1) % n][1])));
    const cap = [...hp.slice(st), ...hp.slice(0, st)].filter(([, y]) => keep(y)).map(([x, y]) => [cx + (x - cx) * 1.06, hc + (y - hc) * 1.06 - (NM ? 4 * u : 0)] as P2);
    const col = o.hat === "wig" ? o.hair ?? "#1d1a24" : o.hat === "nemes" ? "#f3c84a" : o.cloth ?? "#efe0b8";
    const sh2 = mul(col, SH_FELT), bot = hc + (o.hat === "nemes" ? 1.25 : o.hat === "khat" ? 1.05 : HD ? (o.hat === "klobuk" ? 1.3 : 0.98) : 0.62) * H.b;
    const sides: P2[][] = (side ? [1] : [-1, 1]).map((sx) => {
      const xo = side ? cx - 0.95 * H.a : cx + sx * 1.08 * H.a, xi = side ? cx - 0.2 * H.a : cx + sx * (o.hat === "hood" || o.hat === "klobuk" ? 0.72 : 0.6) * H.a;
      const flare = o.hat === "nemes" ? sx * 0.22 * H.a : o.hat === "khat" ? sx * 0.12 * H.a : o.hat === "veil" ? sx * 0.2 * H.a : 0;
      return HD
        ? [[xi, fringe - 2 * u], [xo, fringe - 6 * u], [xo + flare - sx * 2 * u, bot - 10 * u], [xo - sx * 10 * u, bot], [xi + sx * 2 * u, bot - 14 * u]]
        : [[xi, fringe - 2 * u], [xo, fringe - 2 * u], [xo + flare, bot], [xi + flare * 0.5, bot]];
    });
    for (const sp of o.hat === "wig" || o.hat === "helm" ? [] : sides) {
      const pts = R(sp);
      p.shadedFill(pts, col, sh2, light, H.a, 0.35);
      if (NM) p.clip(pts, () => { for (let k = 0; k < 9; k++) { const yy = fringe + k * 0.14 * HH; p.band(R([[cx - 2 * H.a, yy], [cx + 2 * H.a, yy]]), stripe, 0.06 * HH, 0); } });
      p.poly(pts, null, ow * 0.9);
    }
    if (cap.length > 2) {
      const cp = cap;
      p.shadedFill(cp, col, sh2, light, H.a, 0.35);
      if (NM) p.clip(cp, () => { for (let k = -6; k <= 6; k++) p.band(R([[cx + k * 0.16 * H.a * 1.7, crown - 20 * u], [cx + k * 0.12 * H.a * 1.7, fringe]]), stripe, 0.055 * HH, 0); });
      if (o.hat === "khat") p.band(R([[cx - 1.02 * H.a, fringe - 3 * u], [cx + 1.02 * H.a, fringe - 3 * u]]), o.belt ?? shade(stripe, 0.6), 0.05 * HH, 1.5 * u); // bold brow band over faint stripes
      p.poly(cp, null, ow);
      if (o.hat === "wig") for (let k = -3; k <= 3; k++) if (!side || k > -1) p.stroke(R([[cx + k * 12 * u, fringe - 18 * u], [cx + k * 12 * u + 2 * u, fringe - 1 * u]]), 1.4 * u, "#3a3442");
      if (o.hat === "nemes") { // gold brow band + the cobra on the forehead
        p.band(R([[cx - 1.02 * H.a, fringe - 3 * u], [cx + 1.02 * H.a, fringe - 3 * u]]), "#f3c84a", 0.05 * HH, 1.5 * u);
        const [ux, uy] = R([[cx + (side ? 34 * u : 2 * u * facing), fringe - 8 * u]])[0];
        p.ell(ux, uy, 5 * u, 7 * u, "#e8b33a", 2 * u);
        p.ell(ux, uy - 8 * u, 3.5 * u, 3.5 * u, "#d8473a", 1.6 * u);
      }
      if (o.hat === "helm") { // Weinsberg guards (ref 07 night guards): mail coif under a conical steel helmet with a nose guard
        p.clip(cp, () => { for (let r2 = 0; r2 < 9; r2++) for (let k = -8; k <= 8; k++) p.ell(cx + k * 7 * u + (r2 % 2) * 3.5 * u, crown + r2 * 6 * u, 1.3 * u, 1.3 * u, shade(col, 0.72), 0); });
        const yb = fringe + 2 * u, wb = 1.0 * H.a, top: P2 = [cx + 2 * u * facing, crown - 0.16 * HH];
        const cone = R([[cx - wb, yb], [cx - 0.86 * wb, yb - 0.2 * HH], [cx - 0.42 * wb, crown - 0.08 * HH], [top[0], top[1]], [cx + 0.42 * wb, crown - 0.08 * HH], [cx + 0.86 * wb, yb - 0.2 * HH], [cx + wb, yb]]);
        p.shadedFill(cone, o.cloth && o.cloth !== "#9aa2ae" ? o.cloth : "#aeb6c2", shade(o.cloth && o.cloth !== "#9aa2ae" ? o.cloth : "#aeb6c2", 0.64), light, wb, 0.4);
        p.clip(cone, () => { p.stroke(R([[cx - 0.35 * wb, yb], [cx - 0.12 * wb, crown - 0.22 * HH]]), 3 * u, "#e6ecf4"); });
        p.poly(cone, null, ow);
        p.band(R([[cx - wb - 2 * u, yb - 2 * u], [cx + wb + 2 * u, yb - 2 * u]]), o.trim && o.trim !== "#6b4228" ? o.trim : "#8a93a2", 0.06 * HH, 1.4 * u);
        for (let k = -4; k <= 4; k++) { const [rx, ry] = R([[cx + k * 0.22 * wb, yb - 2 * u]])[0]; p.ell(rx, ry, 1.6 * u, 1.6 * u, "#e6ebf2", 0.5 * u); }
        if (!side) { const nx = cx + 3 * u * facing; p.band(R([[nx, yb], [nx, yb + 0.13 * HH]]), "#9aa3b2", 4.5 * u, 1.3 * u, "round"); }
      }
      // (veil: own branch above)
      if (o.hat === "klobuk") { // Greek monk (ref 17): a stiff black cylinder (kalimavkion) over the veil, a flat top with a lip
        const yb = fringe + 1 * u, wb = 0.9 * H.a, ht = 0.36 * HH, rr = 0.1 * HH, cyl = R([[cx - wb, yb], [cx - wb * 1.02, yb - ht + rr], [cx - wb * 0.9, yb - ht + rr * 0.25], [cx - wb * 0.7, yb - ht], [cx + wb * 0.7, yb - ht], [cx + wb * 0.9, yb - ht + rr * 0.25], [cx + wb * 1.02, yb - ht + rr], [cx + wb, yb]]); // v6 verifier: rounded shoulders (the box read as a block)
        p.shadedFill(cyl, col, mul(col, SH_FELT), light, wb, 0.35); p.poly(cyl, null, ow);
        p.band(R([[cx - wb * 1.1, yb - ht], [cx + wb * 1.1, yb - ht]]), shade(col, 1.25), 0.05 * HH, 1.4 * u);
      }
      if (o.hat === "hood") { // the soft point of the felt hood flops back
        p.band(R([[cx - 1.04 * H.a, fringe - 1 * u], [cx + 1.04 * H.a, fringe - 1 * u]]), shade(col, 0.82), 0.035 * HH, 1.2 * u);
      }
    }
  } else if (o.hat === "fluted") {
    // Persian soldier: curly dark hair puffed out at the sides, a short fluted felt cap with a ribbon band
    const yb = crown + 0.3 * HH, ht = 0.3 * HH, wb = 0.47 * W, wt = 0.46 * W, col = o.cloth ?? "#e8c46a";
    const dome: P2[] = []; for (let k = 0; k <= 12; k++) { const a = Math.PI + (Math.PI * k) / 12; dome.push([cx + Math.cos(a) * wt, yb - ht * 0.55 + Math.sin(a) * ht * 0.6]); }
    const body = R([...sag(yb, wb).reverse(), ...dome]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    p.clip(body, () => {
      for (let k = -4; k <= 4; k++) p.stroke(R([[cx + k * 0.1 * W, yb + 2 * u], [cx + k * 0.06 * W, yb - ht * 1.1]]), 1.3 * u, shade(col, 0.85));
      p.band(R([[cx - wt - 5 * u, yb - 0.07 * HH], [cx + wt + 5 * u, yb - 0.07 * HH]]), o.trim ?? "#e2453c", 0.06 * HH, 1.2 * u);
    });
    p.poly(body, null, ow);
  } else if (o.hat === "crown") {
    // the Persian king: tall fluted gold crown, flaring a little, crenellated rim
    const yb = crown + 0.2 * HH, ht = 0.62 * HH, wb = 0.36 * W, wt = 0.42 * W, col = "#f0c24a";
    const top: P2[] = [];
    for (let k = 0; k <= 8; k++) { const x = cx + wt * (1 - (2 * k) / 8); top.push([x, yb - ht - (k % 2 ? 0 : 9 * u)]); if (k < 8) top.push([x - wt / 8, yb - ht - (k % 2 ? 0 : 9 * u)]); }
    const body = R([...sag(yb, wb).reverse(), ...top.reverse()]);
    p.shadedFill(body, col, "#b8842a", light, wt, 0.4);
    p.clip(body, () => {
      for (let k = -4; k <= 4; k++) p.stroke(R([[cx + k * 0.1 * W, yb], [cx + k * 0.115 * W, yb - ht]]), 1.6 * u, "#c9962e");
      p.band(R([[cx - wt - 5 * u, yb - 0.12 * HH], [cx + wt + 5 * u, yb - 0.12 * HH]]), "#3f6fb5", 0.07 * HH, 1.2 * u);
      for (let k = -2; k <= 2; k++) { const [jx, jy] = R([[cx + k * 0.16 * W, yb - 0.12 * HH]])[0]; p.ell(jx, jy, 3.2 * u, 3.2 * u, k % 2 ? "#e2453c" : "#f7f1e1", 1.2 * u); }
    });
    p.poly(body, null, ow);
  } else if (o.hat === "kcrown" || o.hat === "coronet") {
    // Weinsberg: King Conrad's open gold crown (a band with five lily points) / his brother's thin ducal coronet, on hair
    if (o.hair) hatOn(p, { ...o, hat: "hair" }, hp, H, cx, hc, light, seed, facing, side, E, th);
    const k = o.hat === "kcrown", yb = crown + (k ? 0.17 : 0.2) * HH, bh = (k ? 0.13 : 0.07) * HH, ph = (k ? 0.2 : 0.09) * HH, wb = (k ? 0.52 : 0.5) * W, col = k ? "#f0c24a" : "#d9dde3";
    const n = 5, pts: P2[] = [[cx - wb, yb], [cx + wb, yb]];
    for (let i = n - 1; i >= 0; i--) { const x = cx - wb + (2 * wb * (i + 0.5)) / n; pts.push([x + wb / n, yb - bh], [x + 0.35 * wb / n, yb - bh], [x, yb - bh - ph], [x - 0.35 * wb / n, yb - bh], [x - wb / n, yb - bh]); }
    const body = R(pts);
    p.shadedFill(body, col, k ? "#b8842a" : "#9aa1ab", light, wb, 0.4);
    p.poly(body, null, ow * (k ? 1 : 0.8));
    for (let i = 0; i < n; i++) { const x = cx - wb + (2 * wb * (i + 0.5)) / n, s3 = (k ? 5 : 3) * u;
      for (const [dx, dy] of [[0, -4], [-5, 1], [5, 1]] as const) { const [jx, jy] = R([[x + dx * s3 / 5, yb - bh - ph - 1 * u + dy * s3 / 5]])[0]; p.ell(jx, jy, s3 * 0.8, s3, col, 1.2 * u); } }
    if (k) for (let i = -1; i <= 1; i++) { const [jx, jy] = R([[cx + i * 0.3 * wb, yb - 0.5 * bh]])[0]; p.ell(jx, jy, 4 * u, 4 * u, i ? "#2f62b8" : "#d8473a", 1.2 * u); }
  } else if (o.hat === "tophat" || o.hat === "bowler") {
    // r12e (user: "the top hat has no turning detail"; ref 14 chef-hat pleats, 05 bowler): a rigid cylinder on the crown.
    // From above (elevK) its height shortens by k and its base, band and top are ellipses of minor r x m, so a crane up
    // ends on the hat's round top over the head. The band carries a bow at 60 deg round to his left: it slides across
    // the band as he turns, narrowing with its depth, and goes round the back (a highlight stays with the light).
    const bw = o.hat === "bowler"; // Edison short: the 1890 bowler (refs' period gentlemen): a low dome on a curled brim, colour o.cap
    const ek = elevK(E), mm = Math.abs(ek.m), col = bw ? o.cap ?? "#4a3a30" : "#2e2a36", wb = (bw ? 0.33 : 0.31) * W, wt = (bw ? 0.34 : 0.33) * W;
    const yb = hc + (crown + 0.22 * HH - hc) * ek.k, ht = (bw ? 0.42 : 0.8) * HH * ek.k;
    const arcAt = (y: number, w: number, n = 12): P2[] => { const q: P2[] = []; for (let i = 0; i <= n; i++) { const t = (2 * i) / n - 1; q.push([cx + w * t, y + Math.max(3 * u, w * mm) * Math.sqrt(1 - t * t)]); } return q; };
    // the brim first: the crown stands on it (its front edge shows below the crown, from above the ring round it)
    const [bx, by] = R([[cx, yb + 1 * u]])[0];
    p.ell(bx, by, (bw ? 0.43 : 0.45) * W, Math.max(0.05 * HH, 0.45 * W * mm), bw ? shade(col, 0.7) : "#1d1b22", ow, 0, 360, (a * 180) / Math.PI);
    const dome: P2[] = []; for (let i = 0; i <= 12; i++) { const t = Math.PI * (1 - i / 12); dome.push([cx + wt * Math.cos(t), yb - 0.42 * ht - 0.58 * ht * Math.sin(t)]); }
    const body = R([...arcAt(yb, wb).reverse(), ...(bw ? dome : [[cx - wt, yb - ht], [cx + wt, yb - ht]] as P2[])]);
    p.shadedFill(body, col, mul(col, SH_FELT), light, wt, 0.4);
    const yBand = yb - 0.13 * HH * ek.k, bandC = o.band ?? shade(o.vest ?? o.jacket, 0.9); // a suit's band matches the coat, not the shirt
    p.clip(body, () => {
      p.band(R(arcAt(yBand, wt + 4 * u)), bandC, 0.14 * HH * Math.max(0.35, ek.k), 0.8 * u);
      const lon = rad(th + 60), dep = Math.cos(lon); // the bow: x = wb sin, depth cos (+ = toward the lens)
      if (dep > 0.02) {
        const w = Math.pow(dep, 0.7), [qx, qy] = R([[cx + wb * Math.sin(lon), yBand + Math.max(3 * u, wb * mm) * dep]])[0], dc = shade(bandC, 0.72);
        for (const sd of [-1, 1]) p.ell(qx + sd * 6 * u * w, qy, 6 * u * w, 4.2 * u * Math.max(0.35, ek.k), dc, 1.2 * u);
        p.ell(qx, qy, 2.6 * u * w, 3.4 * u * Math.max(0.35, ek.k), shade(bandC, 0.6), 1.2 * u);
      }
      // round 5 (ref 04 bowler rim band, ref 07 gloss streaks): light rim along the crown top + one soft gloss streak
      const hi = mix(col, "#e8ecff", 0.4), gs = Math.abs(Math.cos(light)) > 0.4 ? Math.sign(Math.cos(light)) : facing < 0 ? -1 : 1;
      if (!bw) p.stroke(R([[cx - wt, yb - ht + 2.5 * u], [cx + wt, yb - ht + 2.5 * u]]), 3 * u, hi);
      const g = p.g; g.save(); g.globalAlpha = 0.55; g.filter = `blur(${(1.2 * u * Math.hypot(g.getTransform().a, g.getTransform().b)).toFixed(2)}px)`;
      p.stroke(R([[cx + gs * 0.62 * wt, yb - ht + 8 * u * ek.k], [cx + gs * 0.58 * wt, yb - 0.3 * HH * ek.k]]), 4 * u, hi); g.restore();
    });
    p.poly(body, null, ow);
    // the crown's top: a cylinder seen from above (ellipse r x m)
    if (ek.m > 0.03 && !bw) { const [tx, ty] = R([[cx, yb - ht]])[0]; p.ell(tx, ty, wt, wt * ek.m, mix(col, "#8a8fb0", 0.25), ow, 0, 360, (a * 180) / Math.PI); }
  } else if (o.hat === "bonnet") {
    const [bx, by] = R([[cx + (side ? 6 * u : 0), crown + 0.16 * HH]])[0];
    p.arc(bx, by, 0.5 * W, 0.2 * HH, 200, 340, 7 * u, BONNET_BRIM);
    p.arc(bx, by, 0.5 * W + 3.5 * u, 0.2 * HH + 3.5 * u, 200, 340, 1.2 * u);
    const cy = hc + H.b * 0.98;
    p.stroke([[cx - 14 * u, cy - 4 * u], [cx, cy + 2 * u], [cx + 14 * u, cy - 4 * u]], 2 * u, BONNET_BRIM);
  }
};

/** motion study 2026-11-05: a hat on its own (it flew off: ref 13 f1618-1629, ref 15 f505), for a 300 x 300 design-unit
 *  fx card (draw it into a 256 px canvas); the hat's middle sits at the card centre so the card can spin about it */
export const hatAlone = (p: Pen, o: Outfit, seed = 1, light = DEF_LIGHT) => {
  const H0 = headBlob(seed, BUILD[o.build ?? "adult"].a, 0), H = { ...H0, a: H0.a * 1.17, rot: 0 }, HH = 2 * H.b, hc = 150 + 0.18 * HH + H.b; // top hat: brim at crown + 0.22 HH, top 0.8 HH above it
  p.g.scale(256 / 300, 256 / 300);
  hatOn(p, o, blobPts(300, hc, H), H, 150, hc, light, seed, 0, false);
};

/** hats that leave the brows where they are (no peak over the eyes) */
const NOBRIM = new Set(["pillbox", "klobuk", "hair", "bonnet", "cap", "wig", "nemes", "hood", "khat", "bun", "veil", "helm", "kcrown", "coronet", "nasal", "coif", "lady"]);
/** beard under the mouth: the pharaoh's narrow plaited false beard, or a full squared Persian beard with curl rows */
const beardOn = (p: Pen, o: Outfit, bx: number, hc: number, H: Blob, u: number, HH: number, light: number, thick: number, side: boolean) => {
  if (!o.beard) return;
  if (o.beard === "false") {
    const y0 = hc + 0.88 * H.b, x = bx + (side ? 4 * u : 0), pts: P2[] = [[x - 6 * u, y0], [x + 6 * u, y0], [x + 7 * u, y0 + 0.26 * HH], [x - 7 * u, y0 + 0.26 * HH]];
    p.poly(pts, "#2f5fc0", 2.2 * u);
    p.clip(pts, () => { for (let k = 1; k < 6; k++) p.band([[x - 9 * u, y0 + k * 0.045 * HH], [x + 9 * u, y0 + k * 0.045 * HH]], "#f3c84a", 1.6 * u, 0); });
    p.stroke([[x - 7 * u, y0 + 0.26 * HH], [x + 7 * u, y0 + 0.26 * HH]], 2.6 * u);
    return;
  }
  const w = side ? 9 : 12, x = bx + (side ? 8 * u : 0), y0 = hc + 0.8 * H.b, y1 = hc + H.b + 0.2 * HH;
  const pts: P2[] = [[x - w * u, y0], [x - 0.6 * w * u, y0 + 0.55 * (y1 - y0)], [x, y1], [x + 0.6 * w * u, y0 + 0.55 * (y1 - y0)], [x + w * u, y0], [x, y0 + 6 * u]];
  p.shadedFill(pts, o.beard!, shade(o.beard!, 0.7), light, w * u, 0.3);
  p.inkRing(pts, 3.4 * u, thick);
};

// ---------------- bodies ----------------
export type Arms = [P2[], P2[]];
/** held prop; for the hammer the number is the strike 0 (raised) .. 1 (struck) */
export type Prop = null | "icecream" | "shako" | ["hammer", number];

const BUILD: Record<Build, { a: number; torso: number; legs: number; tw: number }> = {
  // r9 (user: "the character sheet doesn't match the cartoon skill"): back to the skill's measured builds (references/
  // reports/characters.md 2.1): adults 3.5 head-heights = head + torso 1.1 + legs 1.4, torso 0.8 of the head width
  adult: { a: 118, torso: 1.1, legs: 1.4, tw: 0.8 },
  stout: { a: 118, torso: 1.15, legs: 1.32, tw: 0.92 },
  kid: { a: 112, torso: 0.85, legs: 1.0, tw: 0.72 },
  tall: { a: 112, torso: 1.18, legs: 1.75, tw: 0.7 }, // Tesla (6 ft 2): a narrower head, longer legs, a slim torso
  fat: { a: 122, torso: 1.32, legs: 1.08, tw: 1.62 }, // thief bell: the fat sheriff (round belly far wider than the head, short legs)
};

/** r10: metres of ground per walk cycle at stride 1 for an adult (feet planted: phase = metres walked / this) */
export const CYCLE_M = { march: 2 * 300 * 0.00216, stroll: 2 * 220 * 0.00216, run: (430 * 0.00216) / 0.38 };
export type FrontOpts = {
  /** Ghost Army: trousers down round the ankles (a crumpled cuff over each foot, white boxers under the jacket). A number
   *  0..1 on an outfit with `trousers` = the drop in progress: the waistband slides down the legs (boxers + bare legs show
   *  above it), the cuffs bunch over the shoes from 0.75; 1 = the same as true */
  pantsDown?: boolean | number;
  /** V-2 ride: the oxygen mask (Face3D hook): 0 = held at the chest .. 1 = on the face; undefined = none */
  oxy?: number;
  /** V-2 ride: g-force face numbers handed to the Face3D hook (the short draws them); undefined = none. Mask k = -1 when oxy is unset */
  gface?: number[];
  /** V-2 ride: posed `arms` are used in mode "fall" too (flailing); old shorts keep the fixed fall arms */
  fallArms?: boolean;
  /** scene E1: robe pull-on 0 (held up over the head) .. 1 (on); undefined = on */
  robe?: number;
  phase?: number; expr?: Expr; mode?: "march" | "stroll" | "run" | "stand" | "sit" | "fall"; look?: number; blink?: boolean | number; lift?: number;
  prop?: Prop; tilt?: number; headTilt?: number; wave?: number;
  /** r11: head lift above the shoulders in head heights (accent bobs on beats) */
  headUp?: number;
  /** r10 walk (refs 13 / 07, rickclip3000): walking direction relative to the lens in degrees, 0 = straight at the lens,
   *  +90 = across toward screen right, |yaw| > 90 = walking away (drawn with `back`). Feet step along that direction. */
  yaw?: number;
  /** step length multiplier (1 = 0.8 m march, 0.6 m stroll, 1.2 m run) */
  stride?: number;
  /** stand: the right foot taps (0 down .. 1 toe up) */
  tap?: number;
  /** sit: hip height above the soles in head heights (0.2 = on the ground, ~0.8 = on a throne) */
  seat?: number;
  /** stand only: breathing cycle position 0..1 (0 = rest pose, so the model sheet is unchanged) */
  breath?: number;
  /** canvas angle the key light comes FROM (painted crescent + thick outline side) */
  light?: number; facing?: number; seed?: number;
  /** seen from behind: no face, the hair / hood / headcloth wraps the whole head */
  back?: boolean;
  /** posed arms (l = screen left, r = screen right) */
  arms?: { l?: ArmPose; r?: ArmPose };
  /** lip flap level 0-3 (from the voice) replacing the expression's mouth; -1 / undefined = the expression's own */
  talk?: number;
  /** anticipation squat 0..1: hips drop 0.22 HH, knees bow out */
  crouch?: number;
  /** cape drag: the hem trails sideways by this many design units (lags the body's motion) */
  capeSway?: number;
  /** motion study 2026-11-05: the hat leaves the head (ref 04 laugh hops, ref 13 startle): [dx, dy] in head heights from
   *  its seat (dy < 0 = up) and its own spin in degrees; null = the hat is gone (it flies on as its own card, hatAlone) */
  hat?: [number, number, number] | null;
  /** standing arms still swinging after a stop (follow-through), -1..1 like the walk swing; the hands settle with it */
  armSwing?: number;
  /** sit: the feet slide out and apart after the seat lands (ref 04 f648-650), 0..1 */
  splay?: number;
  /** sit ON A CHAIR (Edison take A, user 2026-11-12 with two seated-person refs): 0 standing .. 1 seated. Thighs go forward
   *  along the body's facing, knees bend, shins drop to feet planted in front, all in the body frame (turns with the lens).
   *  Opt-in: `seat` still sets the hip height; without `chair` the old sit branches are unchanged. */
  chair?: number;
  /** r2: brow lift in face units (u = 1 % of the head width; ~4 on stressed vowels) and laugh tears (cycle 0..1, -1 none) */
  browUp?: number; tears?: number;
  /** r3 head pitch -1..1: the face slides down the head (+ = nod / look down) by 0.09 HH per unit, the hat a third as
   *  far (ref 13 boss walk f492-513: the face drops ~0.05-0.1 of the head on every step; nods; laughs tip back = -) */
  pitch?: number;
  /** r12d the head's turn from the lens in degrees (0 = face to the lens, +-90 = profile, +-180 = back of the head; sign =
   *  the screen side the face turns to). The head is ONE ball (refs 05 f0-38, 13 f56-94, 14 f926-983, 10 f940-1084):
   *  its outline never changes, the face slides across it and the hairline turns with it, so hair and face never meet. */
  turn?: number;
  /** r12e the lens elevation over the card in degrees (- = looking up). The face and hairline slide down the ball, the hat
   *  shows its top, the body below the head foreshortens toward the feet, all by the same projection (`elevK`). */
  elDeg?: number;
  /** Weinsberg: a huge sack carried on the back (drawn behind the body front-on, over it from behind); w = wiggle phase */
  sack?: { kind: SackKind; w?: number };
  /** Weinsberg: tied up with rope (bands across the chest, arms and knees) */
  rope?: boolean;
  /** Edison take B: the old-cartoon electric shock, 0..1: the whole figure goes a dark x-ray blue with white bones (the
   *  limbs' own strokes, ribs, spine, pelvis, skull) in whatever pose it is in; hairUp 0..1 = the hair stands on end */
  xray?: number; hairUp?: number;
};

/** r12e (user: "the camera and the turning of the elements don't have the same phase"): the lens elevation E (deg) as
 *  card-space factors. world.ts leans the card back by lean = (E - 25) x 90 / 65 above 25 deg, so a vertical length
 *  drawn on the card must be k = cos E / cos(E - lean) of itself to project at its true cos E, and a horizontal circle
 *  of radius r shows a minor axis of r x m (m = sin E / cos(E - lean); tan E while the card stands upright). */
const elevK = (E: number) => {
  const d = Math.cos(rad(E - Math.max(0, E - 25) * (90 / 65)));
  return { k: Math.cos(rad(E)) / d, m: Math.sin(rad(E)) / d };
};

/** what a posed hand holds or does */
export type Hold = "fist" | "bulb" | "zip" | "palm" | "point" | "grab" | "open" | "bow" | "cat" | "cat1" | "shield" | "torch" | "whip" | "fan" | "spear" | "eshield" | "basket" | "bowdrawn" | "crook" | "club" | "stroke" | "sword" | "pike"
  /** Harald (Sicily 1040, user prop sheets 02/04/15) */
  | "daneaxe" | "rshield" | "bshield" | "ispear" | "pcross" | "censer" | "icon" | "candle" | "book" | "trumpet" | "horn" | "staff" | "raven" | "byzbanner"
  /** r1: a dressed stone block hugged at the chest (the wall-building labourers) */
  | "block"
  /** pudding s3 (refs: the pool caller / office desk calls): a 1999 candybar cell, a desk handset with a curly cord, a sandwich */
  | "cell" | "phone" | "sandwich"
  /** Edison take C (1888 square, realrefs 15/16): an open broadsheet, an apple, an open pocket watch on its chain, a tin speaking
   *  trumpet (the bell forward along the forearm), a claw hammer (handle along the forearm, head across its end) */
  | "news" | "apple" | "pwatch" | "speaker" | "hammer"
  /** thief bell (Wild West): a whiskey glass, a whiskey bottle held by the neck, a polishing rag, a revolver along the forearm,
   *  an open tin of boot polish, an open hand raised palm to the lens (hands up) */
  | "glass" | "bottle" | "rag" | "revolver" | "tin" | "hup"
  /** V-2 ride: field binoculars held by one barrel (a 3D prop through the Hold3D hook; coat 0 = at the chest .. 1 = at the eyes) */
  | "binoc";
/** a posed arm: elbow and hand as offsets from its shoulder in head heights (+x screen right, +y down) */
export type ArmPose = { e: P2; h: P2; front?: boolean; hold?: Hold; coat?: number; cat?: CatOpts; sharp?: boolean; size?: number;
  /** h is an ABSOLUTE point on the 600 x 1000 design canvas (cast.ts maps a world point there, so two cards' hands can
   *  meet on one object); e is ignored and the elbow is solved for a 0.95 HH arm, bending down and out */
  abs?: boolean;
  /** abs arms: bone length in head heights (default 1.3); shorter = a straighter arm with the elbow kept near the line */
  len?: number;
  /** abs arms (pudding s4 r3, user: "the elbow bends are weird ... the hand should be able to bend both ways naturally"): pick the
   *  elbow side per pose (out from the body, then down) instead of always below the shoulder -> hand line */
  natural?: boolean;
  /** goon gag (ported from the goon test 2026-11-12): a fast pumping forearm drawn as a stack of white-rimmed ghost copies
   *  + "( (" speed arcs (0 = off .. 1 = frantic), and the pump cycle 0..1 that places the solid copy */
  smear?: number; pump?: number;
  /** V-2 ride: the forearm + hand are drawn again OVER the head (a hand at the brow, binoculars at the eyes); otherwise
   *  arms are drawn before the head and a hand raised to the face goes behind it */
  over?: boolean;
  /** thief bell: this hand is covered in black boot polish (only on an outfit with skin-coloured `hand`s) */
  dirty?: boolean };

/** a held thing at hand h; d = the forearm direction (elbow -> hand) */
/** thief bell: the hand colour of the card being drawn (Outfit.hand; null = the ink-dot hands every other cast keeps) */
let HANDC: string | null = null;
/** Heist (user 2026-11-18: "walking weirdly like hands and legs are moving in parallel"): walk v2. Front-on, the old swing foot
 *  kicked up BEHIND while the same-side arm was still forward, so the lifted foot read as the forward step = arm and leg in
 *  parallel. v2 lifts the foot as it passes and reaches forward (peak ~2/3 into the swing) and swings each arm forward
 *  while the OPPOSITE foot is lifted (arm phase +0.175: still opposite at each heel strike). Opt-in (setWalk2) until the user approves it as the default for every short. */
let WALK2 = false;
export const setWalk2 = (on: boolean) => { WALK2 = on; };
/** Heist: face extras of the card being drawn (set by bodyFront / bodySide) */
let FACEX: { goatee?: string; sq?: boolean; gl?: string } = {};
export const POLISH = "#24202a";
/** a hand ball: an ink dot, or a skin mitt with an ink rim (boot polish gets a wet shine) */
const hDot = (p: Pen, x: number, y: number, r: number, u: number) => {
  if (!HANDC) { p.dot(x, y, r); return; }
  p.ell(x, y, 1.3 * r, 1.25 * r, HANDC, 1.5 * u);
  if (HANDC === POLISH) p.arc(x - 0.35 * r, y - 0.3 * r, 0.6 * r, 0.5 * r, 200, 280, 1.3 * u, "#8e8aa0");
  else p.arc(x + 0.3 * r, y + 0.25 * r, 0.75 * r, 0.7 * r, 20, 120, 1.2 * u, shade(HANDC, 0.72));
};
/** a finger: an ink stroke, or a skin band with an ink rim */
const hFin = (p: Pen, a: P2, b: P2, w: number, u: number) => { if (!HANDC) p.stroke([a, b], w); else p.band([a, b], HANDC, 1.25 * w, 1.1 * u, "round"); };
/** thief bell r2: a short can draw real 3D props (pre-rendered three.js sprites) in place of the 2D hold / holster drawings.
 *  Off (null) by default, so every other short draws exactly as before. */
export type Hold3D = (p: Pen, k: Hold, h: P2, d: P2, u: number, HH: number, coat?: number, turn?: number) => void;
/** V-2 ride: the turn (deg) of the card being drawn, so a 3D hold can turn with the body */
let TURN_NOW = 0;
export type Holster3D = (p: Pen, o: Outfit, x: number, y: number, lon: number, u: number, HH: number, side: boolean) => void;
export type Badge3D = (p: Pen, o: Outfit, x: number, y: number, lon: number, u: number, HH: number) => void;
let HOLD3D: Hold3D | null = null, HOLSTER3D: Holster3D | null = null, BADGE3D: Badge3D | null = null;
export const setProps3D = (h: Hold3D | null, s: Holster3D | null, b: Badge3D | null = null) => { HOLD3D = h; HOLSTER3D = s; BADGE3D = b; };
const PROP_HOLDS = new Set(["glass", "bottle", "rag", "revolver", "tin", "binoc"]);
/** V-2 ride: a short draws a face-worn 3D prop (the oxygen mask) on the head ball: (x, y) = the mouth, turn = the head's turn
 *  in degrees, k = 0 held at the chest .. 1 on the face, W = head width. Off (null) by default. */
/** geo (V-2 ride g-face, opt-in): the eyes' centre + half spacing, the head ball centre + radii, the turn factor, and the
 *  short's own g-face numbers (FrontOpts.gface) so it can draw lids / cheeks / flush / goggles on top of the face */
export type FaceGeo = { ex: number; ey: number; es: number; hc: number; ra: number; rb: number; fFace: number; g?: number[] };
export type Face3D = (p: Pen, kind: "oxy", x: number, y: number, turn: number, u: number, HH: number, k: number, W: number, geo?: FaceGeo) => void;
let FACE3D: Face3D | null = null;
export const setFace3D = (f: Face3D | null) => { FACE3D = f; };
const FLAT_HOLDS = new Set(["shield", "rshield", "bshield", "eshield", "raven", "byzbanner", "icon", "book", "news"]);
export const drawHold = (p: Pen, k: Hold, h: P2, d: P2, u: number, HH: number, coat = 0, act: CatOpts = {}, sz = 1) => {
  const [hx, hy] = h, L = Math.hypot(d[0], d[1]) || 1, dx = d[0] / L, dy = d[1] / L;
  if (HOLD3D && PROP_HOLDS.has(k)) { const under = k === "glass" || k === "tin"; if (under) hDot(p, hx, hy, 7 * u, u); HOLD3D(p, k, h, d, u, HH, coat, TURN_NOW); if (!under) hDot(p, hx, hy, 7 * u, u); return; }
  switch (k) {
    case "fist": hDot(p, hx, hy, 7.5 * u, u); break;
    case "palm": if (HANDC) { hFin(p, [hx - 9 * u, hy - 2 * u], [hx - 14 * u, hy - 7 * u], 3 * u, u); p.ell(hx, hy, 13 * u, 6.5 * u, HANDC, 1.5 * u, 0, 360, rad(Math.atan2(dy, dx) * 57.3 * 0.2)); if (HANDC === POLISH) p.arc(hx - 3 * u, hy - 2 * u, 6 * u, 2.5 * u, 200, 300, 1.3 * u, "#8e8aa0"); break; }
      p.ell(hx, hy, 11 * u, 5 * u, INK, 0, 0, 360, rad(Math.atan2(dy, dx) * 57.3 * 0.2)); p.stroke([[hx - 9 * u, hy - 2 * u], [hx - 14 * u, hy - 7 * u]], 3 * u); break;
    case "open": if (!HANDC) { p.dot(hx, hy, 6 * u); for (const a of [-50, -20, 10, 40]) { const b = Math.atan2(dy, dx) + rad(a); p.stroke([[hx, hy], [hx + Math.cos(b) * 11 * u, hy + Math.sin(b) * 11 * u]], 2.6 * u); } break; }
      for (const a of [-42, -14, 14, 42]) { const b = Math.atan2(dy, dx) + rad(a); hFin(p, [hx, hy], [hx + Math.cos(b) * 12 * u, hy + Math.sin(b) * 12 * u], 3.6 * u, u); } hDot(p, hx, hy, 7 * u, u); break;
    case "point": if (!HANDC) { p.dot(hx, hy, 5.8 * u); p.stroke([[hx, hy], [hx + dx * 15 * u, hy + dy * 15 * u]], 3.4 * u); break; }
      hFin(p, [hx, hy], [hx + dx * 15 * u, hy + dy * 15 * u], 3.4 * u, u); hDot(p, hx, hy, 5.8 * u, u); break;
    case "grab": hDot(p, hx, hy, 7 * u, u); p.arc(hx + dx * 3 * u, hy + 3 * u, 6 * u, 5 * u, 200, 340, 2.2 * u); break;
    case "hup": { // hands up (thief bell "Hands up"): the open palm to the lens, four fingers up and fanned, the thumb out toward the body
      const sd = hx < 300 ? 1 : -1, pc = HANDC ?? INK;
      for (const [a, L] of [[-24, 13], [-8, 15], [8, 14.5], [24, 12]] as const) { const b = rad(-90 + a); hFin(p, [hx + Math.cos(b) * 6 * u, hy - 4 * u + Math.sin(b) * 6 * u], [hx + Math.cos(b) * L * u, hy - 4 * u + Math.sin(b) * L * u], 4 * u, u); }
      hFin(p, [hx + sd * 6 * u, hy + 1 * u], [hx + sd * 14 * u, hy - 5 * u], 4 * u, u);
      p.ell(hx, hy, 9.5 * u, 9 * u, pc, HANDC ? 1.5 * u : 0);
      if (HANDC === POLISH) { p.arc(hx - 3 * u, hy - 3 * u, 5 * u, 4 * u, 200, 290, 1.4 * u, "#8e8aa0"); for (const [x, y] of [[4, 8], [-6, 9], [1, 11]] as const) p.dot(hx + x * u, hy + y * u, 1.6 * u, POLISH); } // drips
      else if (HANDC) p.arc(hx, hy + 1 * u, 5 * u, 4 * u, 20, 160, 1.1 * u, shade(HANDC, 0.7)); // the palm crease
      break; }
    case "glass": { // a whiskey tumbler upright on the fist: amber in the lower half, a glass shine
      const gx = hx, gy = hy - 13 * u, gp: P2[] = [[gx - 8 * u, gy - 10 * u], [gx + 8 * u, gy - 10 * u], [gx + 7 * u, gy + 9 * u], [gx - 7 * u, gy + 9 * u]];
      p.poly(gp, "rgba(214,232,240,0.55)", 0); p.poly([[gx - 7.6 * u, gy - 1 * u], [gx + 7.6 * u, gy - 1 * u], [gx + 7 * u, gy + 9 * u], [gx - 7 * u, gy + 9 * u]], "#c87a2a", 0);
      p.band([[gx - 7.6 * u, gy - 1 * u], [gx + 7.6 * u, gy - 1 * u]], "#e8a84a", 1.4 * u, 0); p.stroke([[gx - 5 * u, gy - 7 * u], [gx - 4.5 * u, gy + 6 * u]], 1.4 * u, "#ffffff");
      p.poly(gp, null, 1.6 * u); hDot(p, hx, hy, 7.5 * u, u); break; }
    case "bottle": { // a whiskey bottle held by the neck, the body hanging on along the forearm
      const a = Math.atan2(dy, dx) - Math.PI / 2, Rb = (pts: P2[]) => rotPts(pts, a, hx, hy);
      const bp = Rb([[hx - 3 * u, hy - 6 * u], [hx + 3 * u, hy - 6 * u], [hx + 3.5 * u, hy + 8 * u], [hx + 9 * u, hy + 14 * u], [hx + 9 * u, hy + 40 * u], [hx - 9 * u, hy + 40 * u], [hx - 9 * u, hy + 14 * u], [hx - 3.5 * u, hy + 8 * u]]);
      p.poly(bp, "#5a3a1e", 1.6 * u); p.poly(Rb([[hx - 9 * u, hy + 20 * u], [hx + 9 * u, hy + 20 * u], [hx + 9 * u, hy + 31 * u], [hx - 9 * u, hy + 31 * u]]), "#efe2c0", 1 * u); // the label
      p.stroke(Rb([[hx - 5.5 * u, hy + 16 * u], [hx - 5.5 * u, hy + 37 * u]]), 1.6 * u, "#c9a070"); p.poly(Rb([[hx - 3 * u, hy - 9 * u], [hx + 3 * u, hy - 9 * u], [hx + 3 * u, hy - 5 * u], [hx - 3 * u, hy - 5 * u]]), "#c9a070", 1 * u); // shine + cork
      hDot(p, hx, hy, 7 * u, u); break; }
    case "rag": { // a bunched polishing rag: a crumpled wad in the fist and a corner hanging down, stained with polish
      p.poly([[hx - 9 * u, hy - 4 * u], [hx + 2 * u, hy - 10 * u], [hx + 11 * u, hy - 3 * u], [hx + 8 * u, hy + 8 * u], [hx + 4 * u, hy + 22 * u], [hx - 3 * u, hy + 24 * u], [hx - 2 * u, hy + 9 * u], [hx - 10 * u, hy + 6 * u]], "#e6d9bc", 1.5 * u);
      for (const [x, y, r] of [[3, 15, 3], [-1, 20, 2.2], [6, 2, 2.4]] as const) p.ell(hx + x * u, hy + y * u, r * u, 0.8 * r * u, "#4a4250", 0);
      p.stroke([[hx - 1 * u, hy + 8 * u], [hx + 1 * u, hy + 20 * u]], 1 * u, "#b8aa8a"); hDot(p, hx, hy, 7 * u, u); break; }
    case "revolver": { // a single-action revolver along the forearm: barrel ahead of the fist, the cylinder above it, the grip in the hand
      const a = Math.atan2(dy, dx), Rg = (pts: P2[]) => rotPts(pts.map(([x, y]): P2 => [hx + (x - hx) * 1.6, hy + (y - hy) * 1.6]), a, hx, hy);
      p.poly(Rg([[hx + 4 * u, hy - 9 * u], [hx + 30 * u, hy - 9 * u], [hx + 30 * u, hy - 4 * u], [hx + 4 * u, hy - 4 * u]]), "#5c6068", 1.4 * u); // barrel
      p.poly(Rg([[hx - 4 * u, hy - 11 * u], [hx + 7 * u, hy - 11 * u], [hx + 7 * u, hy - 1 * u], [hx - 4 * u, hy - 1 * u]]), "#6e737c", 1.4 * u); // cylinder
      p.poly(Rg([[hx - 7 * u, hy - 7 * u], [hx - 2 * u, hy - 6 * u], [hx - 3 * u, hy + 9 * u], [hx - 10 * u, hy + 8 * u]]), "#6a3e22", 1.4 * u); // grip
      p.stroke(Rg([[hx + 6 * u, hy - 8 * u], [hx + 28 * u, hy - 8 * u]]), 1 * u, "#b8bec8"); const fs = Rg([[hx + 29 * u, hy - 11 * u]])[0]; p.dot(fs[0], fs[1], 1.4 * u, "#3a3d44"); // shine + front sight
      hDot(p, hx - 1 * u, hy - 1 * u, 7 * u, u); break; }
    case "tin": { // an open round tin of black boot polish on the palm, the lid tipped behind it
      p.ell(hx + 4 * u, hy - 13 * u, 12 * u, 5 * u, "#b8892a", 1.4 * u, 180, 360); p.ell(hx, hy - 4 * u, 13 * u, 4.5 * u, "#c99a34", 1.4 * u);
      p.poly([[hx - 13 * u, hy - 4 * u], [hx + 13 * u, hy - 4 * u], [hx + 13 * u, hy + 1 * u], [hx - 13 * u, hy + 1 * u]], "#c99a34", 0); p.ell(hx, hy + 1 * u, 13 * u, 4.5 * u, "#a8781e", 1.4 * u, 0, 180);
      p.ell(hx, hy - 4 * u, 10.5 * u, 3.4 * u, POLISH, 0); p.arc(hx - 3 * u, hy - 5 * u, 5 * u, 1.6 * u, 200, 300, 1 * u, "#8e8aa0");
      hDot(p, hx, hy + 5 * u, 6.5 * u, u); break; }
    case "bow": { // tall Egyptian composite bow held upright, string toward the body, an arrow nocked
      const t: P2 = [hx + 10 * u, hy - 0.95 * HH], b: P2 = [hx + 10 * u, hy + 0.95 * HH];
      p.band(curve(t, [hx - 30 * u, hy], b, 16), "#7a4b2a", 9 * u, 2 * u, "round");
      p.band(curve([t[0], t[1] + 0.25 * HH], [hx - 24 * u, hy], [b[0], b[1] - 0.25 * HH], 12), "#c98a4a", 2.4 * u, 0, "round");
      p.stroke([t, b], 1.4 * u, "#f1e7cf");
      p.dot(hx, hy, 6 * u); break;
    }
    case "bowdrawn": { // the bow held out at arm's length, flexed; bodyFront draws the string back to the other hand
      // r12 (user: the bow "gets cut off when drawn"): the grip sits IN the hand (curve apex at hx) and the limbs bend back
      // toward the archer, so nothing reaches past the card's edge (the old apex sat 24u outside the hand)
      const t: P2 = [hx + 26 * u, hy - 0.9 * HH], b: P2 = [hx + 26 * u, hy + 0.9 * HH];
      p.band(curve(t, [hx - 26 * u, hy], b, 16), "#8a5a34", 6 * u, 1.6 * u, "round");
      p.band(curve([t[0] - 6 * u, t[1] + 0.25 * HH], [hx - 22 * u, hy], [b[0] - 6 * u, b[1] - 0.25 * HH], 12), "#c98a4a", 2.4 * u, 0, "round");
      p.dot(hx, hy, 6 * u); break;
    }
    case "shield": { // Persian wicker shield (spara): tall rounded rectangle, woven rows, leather rim
      const w = 0.42 * HH, h2 = 0.62 * HH, pts = rrect(hx - w, hy - h2, hx + w, hy + h2, 0.18 * HH);
      p.poly(pts, "#c9a05a", 3 * u);
      p.clip(pts, () => { for (let r = -6; r <= 6; r++) p.band([[hx - w, hy + r * 0.1 * HH], [hx + w, hy + r * 0.1 * HH]], r % 2 ? "#b88a48" : "#d6b06a", 0.045 * HH, 0);
        for (let c = -3; c <= 3; c++) p.stroke([[hx + c * 0.12 * HH, hy - h2], [hx + c * 0.12 * HH, hy + h2]], 1.2 * u, "#9a6f36"); });
      p.poly(pts, null, 5 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "zip": { // Edison short: pinching the fly zipper shut: the fist, a small tab under it, two short streaks running up
      p.ell(hx, hy + 9 * u, 2.6 * u, 4 * u, "#c9b07a", 1.2 * u);
      for (const sx of [-5, 5]) p.stroke([[hx + sx * u, hy - 9 * u], [hx + sx * u, hy - 21 * u]], 2 * u);
      p.dot(hx, hy, 7.5 * u);
      break;
    }
    case "bulb": { // Edison short: an 1890 lamp held upright in the fist (pear glass, carbon filament, screw base); coat 0..1 = how bright it burns
      const U = u * (sz || 1), by = hy - 20 * U, k2 = clamp(coat, 0, 1), g = p.g;
      if (k2 > 0) { const gr = g.createRadialGradient(hx, by, 2 * U, hx, by, (22 + 60 * k2) * u); gr.addColorStop(0, `rgba(255,252,235,${0.8 * k2})`); gr.addColorStop(0.35, `rgba(255,240,170,${0.45 * k2})`); gr.addColorStop(1, "rgba(255,220,120,0)");
        g.save(); g.fillStyle = gr; g.beginPath(); g.arc(hx, by, (22 + 60 * k2) * u, 0, Math.PI * 2); g.fill(); g.restore(); }
      const glass: P2[] = []; for (let i = 0; i <= 24; i++) { const t = (i / 24) * Math.PI * 2, r = 1 + 0.22 * Math.max(0, Math.sin(t)); glass.push([hx + 11 * U * Math.cos(t) * (Math.sin(t) > 0 ? 0.7 : 1), by + 12 * U * Math.sin(t) * r]); }
      p.poly(glass, k2 > 0.8 ? "#ffffff" : mix("#e6eef2", "#fff6c8", k2), 2.2 * U); // white-hot at full burn
      p.stroke([[hx - 4 * U, by + 6 * U], [hx - 3 * U, by - 4 * U], [hx, by - 1 * U], [hx + 3 * U, by - 4 * U], [hx + 4 * U, by + 6 * U]], 1.6 * U, k2 > 0.5 ? "#ff9a2a" : "#6a4a3a"); // the filament loop
      p.poly([[hx - 6 * U, by + 13 * U], [hx + 6 * U, by + 13 * U], [hx + 5 * U, by + 21 * U], [hx - 5 * U, by + 21 * U]], "#b8a07a", 1.6 * U);
      for (const yy of [16, 19]) p.stroke([[hx - 5.5 * U, by + yy * u], [hx + 5.5 * U, by + yy * u]], 1.2 * U, "#7a6648");
      p.dot(hx, hy, 7.5 * u);
      break;
    }
    case "cell": { // a 1999 candybar phone: dark body, green LCD on top, keypad dots below; long axis tips toward the face (d)
      const sg = d[0] >= 0 ? 1 : -1, top: P2 = [hx - sg * 0.03 * HH, hy - 0.17 * HH], bot: P2 = [hx + sg * 0.05 * HH, hy + 0.13 * HH];
      p.band([top, bot], "#3a4150", 0.125 * HH, 2.2 * u, "round");
      const L = (k: number): P2 => [top[0] + (bot[0] - top[0]) * k, top[1] + (bot[1] - top[1]) * k];
      p.band([L(0.08), L(0.38)], "#a9d68a", 0.075 * HH, 1.2 * u, "butt");
      for (let r = 0; r < 3; r++) for (const c of [-1, 0, 1]) { const q = L(0.52 + 0.13 * r); p.dot(q[0] + c * 0.026 * HH, q[1], 1.6 * u, "#c8ccd6"); }
      p.dot(hx, hy, 6 * u); break;
    }
    case "phone": { // desk handset: ear cup at the top, mouth cup tipped toward the face, a curly cord hanging from the mouth end
      const sg = d[0] >= 0 ? 1 : -1, ear: P2 = [hx - sg * 0.04 * HH, hy - 0.2 * HH], mouth: P2 = [hx + sg * 0.1 * HH, hy + 0.2 * HH], col = "#e6dcc4"; // beige 90s handset (dark read as hair)
      const pts: P2[] = []; for (let k = 0; k <= 18; k++) { const t = k / 18, cx = mouth[0] + sg * 0.03 * HH * Math.sin(t * 3), cy = mouth[1] + 0.05 * HH + t * 0.75 * HH; pts.push([cx + 0.035 * HH * Math.cos(t * Math.PI * 9), cy + 0.012 * HH * Math.sin(t * Math.PI * 9)]); }
      p.stroke(pts, 2.6 * u, col);
      p.band([ear, mouth], col, 0.06 * HH, 2 * u, "round");
      p.ell(ear[0], ear[1], 0.075 * HH, 0.05 * HH, col, 2 * u, 0, 360, Math.atan2(mouth[1] - ear[1], mouth[0] - ear[0]) * 57.3);
      p.ell(mouth[0], mouth[1], 0.075 * HH, 0.05 * HH, col, 2 * u, 0, 360, Math.atan2(mouth[1] - ear[1], mouth[0] - ear[0]) * 57.3);
      p.dot(hx, hy, 6 * u); break;
    }
    case "sandwich": { // a fat triangle: bread, lettuce frill, tomato
      const s2 = 0.2 * HH, c: P2 = [hx, hy - 0.08 * HH];
      p.poly([[c[0] - s2, c[1] + 0.5 * s2], [c[0] + s2, c[1] + 0.5 * s2], [c[0], c[1] - 0.8 * s2]], "#e8c88a", 2 * u);
      p.band([[c[0] - 0.95 * s2, c[1] + 0.32 * s2], [c[0] + 0.95 * s2, c[1] + 0.32 * s2]], "#6abf4a", 0.05 * HH, 1.2 * u);
      p.band([[c[0] - 0.7 * s2, c[1] + 0.2 * s2], [c[0] + 0.7 * s2, c[1] + 0.2 * s2]], "#d8423a", 0.03 * HH, 1 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "news": { // an open broadsheet at the chest, folded down the middle, columns of print
      const w = 0.42 * HH, h2 = 0.34 * HH, c: P2 = [hx, hy - 0.12 * HH];
      p.poly([[c[0] - w, c[1] - h2 + 0.03 * HH], [c[0], c[1] - h2], [c[0] + w, c[1] - h2 + 0.03 * HH], [c[0] + w, c[1] + h2], [c[0], c[1] + h2 - 0.03 * HH], [c[0] - w, c[1] + h2]], "#ece6d6", 2.2 * u);
      p.stroke([[c[0], c[1] - h2], [c[0], c[1] + h2 - 0.03 * HH]], 1.6 * u, "#9a948a");
      for (const s2 of [-1, 1]) { p.band([[c[0] + s2 * 0.08 * HH, c[1] - h2 + 0.08 * HH], [c[0] + s2 * 0.36 * HH, c[1] - h2 + 0.08 * HH]], "#3a3640", 0.05 * HH, 0, "butt");
        for (let r = 0; r < 5; r++) for (const k of [0, 1]) p.band([[c[0] + s2 * (0.08 + k * 0.15) * HH, c[1] - h2 + (0.19 + r * 0.09) * HH], [c[0] + s2 * (0.2 + k * 0.15) * HH, c[1] - h2 + (0.19 + r * 0.09) * HH]], "#8a8490", 0.022 * HH, 0, "butt"); }
      p.dot(hx, hy, 6.5 * u); break;
    }
    case "apple": { // a red apple with a bite out of it, held up near the mouth
      const c: P2 = [hx, hy - 0.11 * HH], r2 = 0.12 * HH;
      p.ell(c[0], c[1], r2, r2 * 0.94, "#c8322a", 2 * u);
      p.ell(c[0] + 0.07 * HH, c[1] - 0.02 * HH, 0.055 * HH, 0.07 * HH, "#f4ecd2", 1.2 * u);
      p.ell(c[0] - 0.04 * HH, c[1] - 0.04 * HH, 0.03 * HH, 0.02 * HH, "rgba(255,235,220,.55)", 0);
      p.stroke([[c[0], c[1] - r2 * 0.9], [c[0] + 0.02 * HH, c[1] - r2 * 1.35]], 2.4 * u, "#5a3a22");
      p.dot(hx, hy, 6 * u); break;
    }
    case "pwatch": { // an open gold pocket watch in the palm, the chain looping back to the vest
      const c: P2 = [hx, hy - 0.1 * HH], r2 = 0.105 * HH;
      p.stroke(curve([hx, hy - 0.02 * HH], [hx - 0.25 * HH * Math.sign(d[0] || 1), hy + 0.25 * HH], [hx - 0.45 * HH * Math.sign(d[0] || 1), hy - 0.05 * HH], 10), 2 * u, "#e2b14a");
      p.ell(c[0], c[1] - 0.15 * HH, r2 * 0.95, r2 * 0.3, "#d4a640", 1.6 * u); // the open lid
      p.ell(c[0], c[1], r2, r2, "#e2b14a", 2 * u); p.ell(c[0], c[1], r2 * 0.78, r2 * 0.78, "#f6f1e2", 1 * u);
      p.stroke([[c[0], c[1]], [c[0], c[1] - r2 * 0.6]], 1.6 * u); p.stroke([[c[0], c[1]], [c[0] + r2 * 0.4, c[1] + r2 * 0.15]], 1.6 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "speaker": { // a tin speaking trumpet held beside the mouth: the narrow end at the lips, the bell straight out on the
      // hand's side, a little down (never across the face)
      const sg = Math.sign(dx) || 1, bx = -sg * 0.99, by = 0.12, L = 0.95 * HH, sx = hx + sg * 0.1 * HH, sy = hy - 0.02 * HH;
      const ex: P2 = [sx + bx * L, sy + by * L], nx = -by, ny = bx, r0 = 0.05 * HH, r1 = 0.26 * HH;
      p.poly([[sx + nx * r0, sy + ny * r0], [ex[0] + nx * r1, ex[1] + ny * r1], [ex[0] - nx * r1, ex[1] - ny * r1], [sx - nx * r0, sy - ny * r0]], "#c9ccd2", 2.4 * u);
      p.poly([[sx + nx * r0 * 0.4 + bx * 0.1 * HH, sy + ny * r0 * 0.4 + by * 0.1 * HH], [ex[0] + nx * r1 * 0.45, ex[1] + ny * r1 * 0.45], [ex[0] + nx * r1 * 0.2, ex[1] + ny * r1 * 0.2], [sx + bx * 0.1 * HH, sy + by * 0.1 * HH]], "rgba(255,255,255,.55)", 0);
      p.ell(ex[0], ex[1], r1 * 0.32, r1, "#7a7e88", 2.4 * u, 0, 360, Math.atan2(by, bx) * 57.2958);
      for (const k of [0.33, 0.66]) { const q: P2 = [sx + bx * L * k, sy + by * L * k], rr = r0 + (r1 - r0) * k; p.stroke([[q[0] + nx * rr, q[1] + ny * rr], [q[0] - nx * rr, q[1] - ny * rr]], 2 * u, "#8a8e98"); }
      p.dot(hx, hy, 7 * u); break;
    }
    case "hammer": { // a claw hammer: the hickory handle along the forearm past the fist, the iron head across its end
      const L = 0.62 * HH, ex: P2 = [hx + dx * L, hy + dy * L], nx = -dy, ny = dx, st: P2 = [hx - dx * 0.1 * HH, hy - dy * 0.1 * HH];
      p.band([st, ex], "#c8925a", 0.065 * HH, 2 * u, "round");
      p.band([[ex[0] - nx * 0.2 * HH, ex[1] - ny * 0.2 * HH], [ex[0] + nx * 0.13 * HH, ex[1] + ny * 0.13 * HH]], "#5a5e6a", 0.1 * HH, 2.2 * u, "butt");
      p.band([[ex[0] + nx * 0.13 * HH, ex[1] + ny * 0.13 * HH], [ex[0] + nx * 0.24 * HH - dx * 0.06 * HH, ex[1] + ny * 0.24 * HH - dy * 0.06 * HH]], "#5a5e6a", 0.055 * HH, 2 * u, "round"); // the claw
      p.dot(hx, hy, 7.5 * u); break;
    }
    case "torch": {
      p.band([[hx, hy + 0.35 * HH], [hx + 3 * u, hy - 0.45 * HH]], "#7a4b2a", 6 * u, 1.6 * u, "round");
      const fx = hx + 3 * u, fy = hy - 0.5 * HH;
      p.poly([[fx - 13 * u, fy], [fx - 9 * u, fy - 22 * u], [fx - 2 * u, fy - 14 * u], [fx + 2 * u, fy - 34 * u], [fx + 8 * u, fy - 16 * u], [fx + 13 * u, fy - 24 * u], [fx + 14 * u, fy]], "#ff9a2e", 2.2 * u);
      p.poly([[fx - 7 * u, fy], [fx - 3 * u, fy - 12 * u], [fx + 2 * u, fy - 20 * u], [fx + 6 * u, fy - 10 * u], [fx + 8 * u, fy]], "#ffe07a", 0);
      p.dot(hx, hy, 6 * u); break;
    }
    case "fan": { // ostrich-feather fan on a tall pole, held upright
      const top: P2 = [hx + 6 * u, hy - 1.35 * HH];
      p.band([[hx, hy + 0.5 * HH], top], "#8a5a34", 5 * u, 1.5 * u, "round");
      const fan: P2[] = [top]; for (let k = 0; k <= 12; k++) { const a = rad(200 + (140 * k) / 12); fan.push([top[0] + Math.cos(a) * 0.5 * HH, top[1] + Math.sin(a) * 0.42 * HH]); }
      p.poly(fan, "#f6f1e4", 3 * u);
      for (let k = 1; k < 12; k++) { const a = rad(200 + (140 * k) / 12); p.stroke([top, [top[0] + Math.cos(a) * 0.46 * HH, top[1] + Math.sin(a) * 0.38 * HH]], 1.4 * u, "#c9b89a"); }
      p.ell(top[0], top[1], 7 * u, 5 * u, "#e2b14a", 2 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "spear": { // Egyptian spear held upright: ~1.4x body height (refs draw props big), bronze leaf blade
      const top: P2 = [hx + 2 * u, hy - 2.45 * HH], bot: P2 = [hx - 1 * u, hy + 1.6 * HH];
      p.band([bot, top], "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly([[top[0], top[1] - 0.34 * HH], [top[0] + 9 * u, top[1] - 0.12 * HH], [top[0] + 4 * u, top[1] + 2 * u], [top[0] - 4 * u, top[1] + 2 * u], [top[0] - 9 * u, top[1] - 0.12 * HH]], "#e0a845", 2.2 * u);
      p.band([[top[0] - 6 * u, top[1] + 4 * u], [top[0] + 6 * u, top[1] + 4 * u]], "#5a3b2a", 4 * u, 1 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "eshield": { // Egyptian cowhide shield: round top, flat bottom, white hide with brown patches, wooden rim
      const w = 0.4 * HH, h2 = 0.62 * HH, pts: P2[] = [];
      for (let k = 0; k <= 16; k++) { const a = Math.PI + (Math.PI * k) / 16; pts.push([hx + Math.cos(a) * w, hy - h2 + w + Math.sin(a) * w]); }
      pts.push([hx + w, hy + h2], [hx - w, hy + h2]);
      p.poly(pts, "#f4ecdc", 3 * u);
      p.clip(pts, () => { for (const [ox, oy, r] of [[-0.15, -0.2, 0.17], [0.2, 0.15, 0.2], [-0.1, 0.42, 0.13]] as const) p.ell(hx + ox * HH, hy + oy * HH, r * HH, r * 0.8 * HH, "#8a5232", 0); });
      p.stroke([...pts, pts[0]], 6 * u, "#7a4b2a"); p.poly(pts, null, 2 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "block": { // r1: a big dressed limestone block, lit top, shaded side, ink joints (sicily.ts wall stone)
      const x0 = hx - 0.42 * HH, x1 = hx + 0.42 * HH, y0 = hy - 0.12 * HH, y1 = hy + 0.38 * HH;
      p.poly(rrect(x0, y0, x1, y1, 0.04 * HH), "#e2cfa4", 3.4 * u);
      p.poly([[x0 + 3 * u, y1 - 0.12 * HH], [x1 - 3 * u, y1 - 0.12 * HH], [x1 - 3 * u, y1 - 3 * u], [x0 + 3 * u, y1 - 3 * u]], "#bfa57e", 0);
      p.stroke([[x0 + 0.1 * HH, y0 + 0.12 * HH], [x0 + 0.3 * HH, y0 + 0.16 * HH]], 2 * u, "#9a8260");
      for (const x of [x0, x1]) p.dot(x, hy + 0.1 * HH, 6.5 * u);
      break;
    }
    case "basket": { // reed basket carried on the forearm / at the hip
      const pts = rrect(hx - 0.32 * HH, hy - 0.05 * HH, hx + 0.32 * HH, hy + 0.36 * HH, 0.08 * HH);
      p.poly(pts, "#d6a85a", 3 * u);
      p.clip(pts, () => { for (let r = 0; r < 5; r++) p.band([[hx - 0.4 * HH, hy + r * 0.08 * HH], [hx + 0.4 * HH, hy + r * 0.08 * HH]], r % 2 ? "#c08e44" : "#e2b66a", 0.04 * HH, 0); });
      p.poly(pts, null, 4 * u);
      for (const [ox, c] of [[-0.14, "#e2453c"], [0.02, "#f3c84a"], [0.16, "#5a9a3a"]] as const) p.ell(hx + ox * HH, hy - 0.06 * HH, 0.09 * HH, 0.08 * HH, c, 2 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "crook": { // the royal crook (heqa): a short staff banded blue and gold, the hook curling out at the top
      const top: P2 = [hx + 4 * u, hy - 0.95 * HH], bot: P2 = [hx - 2 * u, hy + 0.45 * HH];
      p.band([bot, top], "#f3c84a", 6 * u, 1.6 * u, "round");
      for (let k = 0; k < 8; k++) { const q = lerp2(bot, top, (k + 0.5) / 8); p.band([[q[0] - 4 * u, q[1]], [q[0] + 4 * u, q[1]]], "#2f5fc0", 3 * u, 0); }
      p.band(curve(top, [top[0] + 2 * u, top[1] - 0.22 * HH], [top[0] + 0.2 * HH, top[1] - 0.16 * HH], 10), "#f3c84a", 6 * u, 1.6 * u, "round");
      p.dot(hx, hy, 6 * u); break;
    }
    case "sword": { // Weinsberg: the king's long sword, the blade carrying on past the fist along the forearm (~1.1 HH)
      const tip: P2 = [hx + dx * 1.65 * HH, hy + dy * 1.65 * HH], g0: P2 = [hx + dx * 9 * u, hy + dy * 9 * u]; // big (refs draw props big)
      p.band([[hx - dx * 16 * u, hy - dy * 16 * u], [hx + dx * 3 * u, hy + dy * 3 * u]], "#6b4228", 6 * u, 1.4 * u, "round");
      p.ell(hx - dx * 18 * u, hy - dy * 18 * u, 5 * u, 5 * u, "#e0b04a", 1.4 * u);
      p.poly([[g0[0] - dy * 6 * u, g0[1] + dx * 6 * u], [tip[0], tip[1]], [g0[0] + dy * 6 * u, g0[1] - dx * 6 * u]], "#dfe5ee", 2.2 * u);
      p.stroke([[g0[0], g0[1]], [lerp(g0[0], tip[0], 0.85), lerp(g0[1], tip[1], 0.85)]], 1.2 * u, "#9aa3b2");
      p.band([[hx + dx * 7 * u - dy * 22 * u, hy + dy * 7 * u + dx * 22 * u], [hx + dx * 7 * u + dy * 22 * u, hy + dy * 7 * u - dx * 22 * u]], "#e0b04a", 6 * u, 1.4 * u, "round");
      p.dot(hx, hy, 6.5 * u); break;
    }
    case "pike": { // Weinsberg F2: the guard's spear held in both hands and jabbed along the forearm (shaft ~2.3 HH)
      const L = 1.5 * HH * sz, B = 0.8 * HH * Math.min(1, sz), tip: P2 = [hx + dx * L, hy + dy * L], butt: P2 = [hx - dx * B, hy - dy * B];
      p.band([butt, tip], "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly([[tip[0] + dx * 0.3 * HH * Math.min(1, sz + 0.3), tip[1] + dy * 0.3 * HH * Math.min(1, sz + 0.3)], [tip[0] - dy * 9 * u, tip[1] + dx * 9 * u], [tip[0] + dy * 9 * u, tip[1] - dx * 9 * u]], "#c9ccd2", 2.2 * u);
      p.dot(hx, hy, 6.5 * u); break;
    }
    case "club": { // a wooden cudgel, swung (d = forearm direction: the club carries on past the fist)
      const tip: P2 = [hx + dx * 0.55 * HH, hy + dy * 0.55 * HH];
      p.band([[hx - dx * 6 * u, hy - dy * 6 * u], tip], "#8a5a34", 7 * u, 1.8 * u, "round");
      p.ell(tip[0], tip[1], 9 * u, 9 * u, "#7a4b2a", 2 * u);
      p.dot(hx, hy, 6.5 * u); break;
    }
    case "daneaxe": { // two-handed Dane axe (sheet 15): long ash haft along the arm line, a broad bearded iron head at the top
      const top: P2 = [hx + 4 * u, hy - 1.45 * HH], bot: P2 = [hx - 2 * u, hy + 1.05 * HH];
      p.band([bot, top], "#9a6a3e", 6 * u, 1.6 * u, "round");
      for (const t of [0.12, 0.2]) { const q = lerp2(bot, top, t); p.band([[q[0] - 4 * u, q[1]], [q[0] + 4 * u, q[1]]], "#4a3426", 3 * u, 0); } // leather grip wrap
      const hx0 = top[0], hy0 = top[1] + 0.12 * HH;
      const head: P2[] = [[hx0, hy0 - 0.16 * HH], [hx0 + 0.18 * HH, hy0 - 0.3 * HH], [hx0 + 0.3 * HH, hy0 - 0.12 * HH], [hx0 + 0.31 * HH, hy0 + 0.16 * HH], [hx0 + 0.2 * HH, hy0 + 0.36 * HH], [hx0 + 0.04 * HH, hy0 + 0.14 * HH], [hx0, hy0 + 0.12 * HH]];
      p.poly(head, "#c9d0da", 2.4 * u);
      p.stroke(curve([hx0 + 0.26 * HH, hy0 - 0.18 * HH], [hx0 + 0.34 * HH, hy0 + 0.02 * HH], [hx0 + 0.24 * HH, hy0 + 0.3 * HH], 8), 2.2 * u, "#eef2f7"); // the polished edge
      p.stroke(curve([hx0 + 0.06 * HH, hy0 - 0.08 * HH], [hx0 + 0.14 * HH, hy0], [hx0 + 0.08 * HH, hy0 + 0.1 * HH], 6), 1.4 * u, "#8a93a2"); // knotwork on the cheek
      p.dot(hx, hy, 6.5 * u); break;
    }
    case "rshield": case "bshield": { // round shields: Norse painted planks + iron boss (sheet 15), or the Byzantine red shield with a gold cross (ref 13)
      const r = 0.52 * HH * sz, pts: P2[] = [], TW = Math.PI * 2;
      for (let q = 0; q < 28; q++) { const a = (q / 28) * TW; pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r]); }
      const PAT = [["#f2ead8", "#b8323a"], ["#3f7a4a", "#b8323a"], ["#3f8a5a", "#f2ead8"], ["#b8323a", "#2a2030"], ["#e2b14a", "#3a5a9a"]][coat % 5];
      p.poly(pts, k === "bshield" ? "#a8323a" : PAT[0], 2 * u);
      p.clip(pts, () => {
        if (k === "bshield") { // gold cross + a ring of dots
          for (const [ddx, ddy] of [[1, 0], [0, 1]] as const) p.band([[hx - ddx * 0.8 * r, hy - ddy * 0.8 * r], [hx + ddx * 0.8 * r, hy + ddy * 0.8 * r]], "#e2b14a", 0.22 * r, 1.2 * u);
          for (let q = 0; q < 16; q++) { const a = (q / 16) * TW; p.ell(hx + Math.cos(a) * 0.86 * r, hy + Math.sin(a) * 0.86 * r, 2 * u, 2 * u, "#e2b14a", 0); }
        } else if (coat % 5 === 0 || coat % 5 === 3) { // the swirl (sheet 15's red/white and red/black shields)
          for (let q = 0; q < 4; q++) { const a = (q / 4) * TW; p.poly([...curve([hx, hy], [hx + Math.cos(a + 0.7) * r * 0.7, hy + Math.sin(a + 0.7) * r * 0.7], [hx + Math.cos(a + 1.4) * r * 1.1, hy + Math.sin(a + 1.4) * r * 1.1], 8), [hx + Math.cos(a + 1.0) * r * 1.1, hy + Math.sin(a + 1.0) * r * 1.1]], PAT[1], 0); }
        } else for (const a of [0, Math.PI / 2]) p.band([[hx + Math.cos(a) * r, hy + Math.sin(a) * r], [hx - Math.cos(a) * r, hy - Math.sin(a) * r]], PAT[1], 0.34 * r, 0); // quarters
        for (let q = -3; q <= 3; q++) p.stroke([[hx + q * 0.28 * r, hy - r], [hx + q * 0.28 * r, hy + r]], 0.9 * u, "rgba(60,40,30,.35)"); // plank seams
      });
      p.stroke([...pts, pts[0]], 5 * u, "#7a828e"); p.poly(pts, null, 2 * u); // iron rim
      p.ell(hx, hy, 0.2 * r, 0.2 * r, "#b9c0ca", 2 * u); p.ell(hx - 0.06 * r, hy - 0.06 * r, 0.06 * r, 0.05 * r, "#eef2f7", 0);
      break;
    }
    case "ispear": { // an iron-headed spear held upright (sheet 15): long ash shaft, a leaf blade
      const top: P2 = [hx + 2 * u, hy - 2.45 * HH], bot: P2 = [hx - 1 * u, hy + 1.6 * HH];
      p.band([bot, top], "#9a6a3e", 5 * u, 1.5 * u, "round");
      p.poly([[top[0], top[1] - 0.4 * HH], [top[0] + 9 * u, top[1] - 0.16 * HH], [top[0] + 3 * u, top[1] + 2 * u], [top[0] - 3 * u, top[1] + 2 * u], [top[0] - 9 * u, top[1] - 0.16 * HH]], "#c9d0da", 2.2 * u);
      p.stroke([[top[0], top[1] - 0.36 * HH], [top[0], top[1]]], 1.2 * u, "#8a93a2");
      p.dot(hx, hy, 6 * u); break;
    }
    case "pcross": case "staff": { // a tall processional cross (sheet 04: gilded, trefoil arm ends) or the bishop's staff (ref 01: a gold cross on a slim staff)
      const tall = k === "pcross", top: P2 = [hx + 2 * u, hy - (tall ? 2.3 : 1.7) * HH], bot: P2 = [hx - 1 * u, hy + 1.55 * HH];
      p.band([bot, top], tall ? "#9a6a3e" : "#d8a83e", 5 * u, 1.5 * u, "round");
      const c: P2 = [top[0], top[1] - (tall ? 0.28 : 0.2) * HH], a = (tall ? 0.3 : 0.2) * HH, w = (tall ? 0.075 : 0.055) * HH;
      p.band([[c[0], c[1] - a], [c[0], c[1] + a * 1.1]], "#e8b84a", w, 1.6 * u); p.band([[c[0] - a, c[1]], [c[0] + a, c[1]]], "#e8b84a", w, 1.6 * u);
      for (const [ddx, ddy] of [[0, -1], [1, 0], [-1, 0]] as const) for (const s2 of [-1, 0, 1]) p.ell(c[0] + ddx * a + (ddy ? s2 * w * 0.55 : 0), c[1] + ddy * a + (ddx ? s2 * w * 0.55 : 0), w * 0.42, w * 0.42, "#e8b84a", 1 * u); // trefoil ends
      p.ell(c[0], c[1], w * 0.5, w * 0.5, "#b8323a", 1 * u);
      if (tall) p.ell(top[0], top[1] + 0.04 * HH, 7 * u, 5 * u, "#e8b84a", 1.4 * u); // the knop
      p.dot(hx, hy, 6 * u); break;
    }
    case "raven": case "byzbanner": { // carried war banners (sheet 18): Harald's Land-waster (cream, a black raven, a torn red hem) or a Byzantine red-and-gold banner
      const top: P2 = [hx + 2 * u, hy - 2.5 * HH], bot: P2 = [hx - 1 * u, hy + 1.6 * HH], RV = k === "raven";
      p.band([bot, top], "#7a5234", 5 * u, 1.5 * u, "round");
      p.poly([[top[0], top[1] - 0.3 * HH], [top[0] + 7 * u, top[1] - 0.1 * HH], [top[0], top[1] + 2 * u], [top[0] - 7 * u, top[1] - 0.1 * HH]], RV ? "#aeb6c2" : "#e2b14a", 2 * u);
      const y0 = top[1] + 0.06 * HH, x0 = top[0] - 0.42 * HH, x1 = top[0] + 0.42 * HH, y1 = y0 + 1.15 * HH;
      p.band([[x0 - 4 * u, y0], [x1 + 4 * u, y0]], "#7a5234", 4 * u, 1.2 * u, "round");
      const cl: P2[] = RV ? [[x0, y0], [x1, y0], [x1, y1 - 0.1 * HH], [x1 - 0.12 * HH, y1 + 0.05 * HH], [x1 - 0.26 * HH, y1 - 0.12 * HH], [x0 + 0.42 * HH, y1 + 0.08 * HH], [x0 + 0.24 * HH, y1 - 0.1 * HH], [x0 + 0.1 * HH, y1 + 0.02 * HH], [x0, y1 - 0.14 * HH]]
        : [[x0, y0], [x1, y0], [x1, y1 - 0.2 * HH], [(x0 + x1) / 2, y1], [x0, y1 - 0.2 * HH]];
      // scene A v2 (user: "physics ... like air"): the cloth swings + ripples in the wind, more toward the free hem
      for (let i = 0; i < cl.length; i++) { const v = (cl[i][1] - y0) / (y1 - y0); cl[i] = [cl[i][0] + 0.16 * HH * v * Math.sin(2 * Math.PI * WIND + 2.2 * v), cl[i][1] + 0.03 * HH * v * Math.sin(4 * Math.PI * WIND + 1.3)]; }
      p.poly(cl, RV ? "#efe6cf" : "#a8283a", 2.4 * u);
      p.clip(cl, () => {
        if (RV) { // the raven, wings spread, head turned (sheet 18)
          const cx = (x0 + x1) / 2 + 0.08 * HH * Math.sin(2 * Math.PI * WIND + 1.1), cy = y0 + 0.5 * HH, w2 = 0.36 * HH;
          p.poly([[cx, cy - 0.12 * HH], [cx - w2, cy - 0.2 * HH], [cx - w2 * 0.7, cy - 0.02 * HH], [cx - w2 * 0.85, cy + 0.04 * HH], [cx - 0.1 * HH, cy + 0.06 * HH], [cx - 0.07 * HH, cy + 0.3 * HH], [cx, cy + 0.22 * HH], [cx + 0.07 * HH, cy + 0.3 * HH], [cx + 0.1 * HH, cy + 0.06 * HH], [cx + w2 * 0.85, cy + 0.04 * HH], [cx + w2 * 0.7, cy - 0.02 * HH], [cx + w2, cy - 0.2 * HH]], "#2a2030", 0);
          p.ell(cx + 0.03 * HH, cy - 0.16 * HH, 0.06 * HH, 0.055 * HH, "#2a2030", 0); p.poly([[cx + 0.08 * HH, cy - 0.17 * HH], [cx + 0.16 * HH, cy - 0.14 * HH], [cx + 0.08 * HH, cy - 0.13 * HH]], "#2a2030", 0);
          p.band([[x0, y1 - 0.12 * HH], [x1, y1 - 0.12 * HH]], "#a8323a", 0.2 * HH, 0); // the red hem, torn
        } else {
          p.band([[x0, y0 + 0.06 * HH], [x1, y0 + 0.06 * HH]], "#e2b14a", 0.05 * HH, 0);
          const cx = (x0 + x1) / 2, cy = y0 + 0.52 * HH;
          p.band([[cx, cy - 0.3 * HH], [cx, cy + 0.3 * HH]], "#e2b14a", 0.09 * HH, 1 * u); p.band([[cx - 0.22 * HH, cy - 0.08 * HH], [cx + 0.22 * HH, cy - 0.08 * HH]], "#e2b14a", 0.09 * HH, 1 * u);
          for (let q = 0; q < 9; q++) { const fx2 = x0 + (q + 0.5) * (x1 - x0) / 9; p.stroke([[fx2, y1 - 0.24 * HH + Math.abs(fx2 - cx) * -0.4], [fx2, y1 - 0.12 * HH + Math.abs(fx2 - cx) * -0.4]], 2 * u, "#e2b14a"); }
        }
      });
      p.dot(hx, hy, 6 * u); break;
    }
    case "censer": { // a thurible on three chains (sheet 04) hanging from the hand, a smoke curl
      const by = hy + 0.62 * HH;
      for (const ox of [-7, 0, 7]) p.stroke([[hx, hy], [hx + ox * u, by - 0.12 * HH]], 1.2 * u, "#c9a24e");
      p.poly([[hx - 0.13 * HH, by - 0.12 * HH], [hx + 0.13 * HH, by - 0.12 * HH], [hx + 0.15 * HH, by], [hx + 0.08 * HH, by + 0.12 * HH], [hx - 0.08 * HH, by + 0.12 * HH], [hx - 0.15 * HH, by]], "#d8a83e", 2 * u);
      p.ell(hx, by - 0.14 * HH, 0.09 * HH, 0.05 * HH, "#e8c25a", 1.6 * u);
      p.stroke(curve([hx + 3 * u, by - 0.2 * HH], [hx + 14 * u, by - 0.38 * HH], [hx + 2 * u, by - 0.55 * HH], 10), 3 * u, "rgba(235,232,240,.8)");
      p.dot(hx, hy, 6 * u); break;
    }
    case "icon": { // a painted icon panel at the chest (sheet 04): gold ground, the saint in red and blue, a halo
      const w = 0.3 * HH, h2 = 0.4 * HH, pts = rrect(hx - w, hy - h2, hx + w, hy + h2, 0.03 * HH);
      p.poly(pts, "#7a4b2a", 2.6 * u);
      p.poly(rrect(hx - w * 0.82, hy - h2 * 0.86, hx + w * 0.82, hy + h2 * 0.86, 0.02 * HH), "#e2b14a", 0);
      p.ell(hx, hy - 0.16 * HH, 0.13 * HH, 0.13 * HH, "#f3d27a", 1.2 * u); p.ell(hx, hy - 0.15 * HH, 0.075 * HH, 0.09 * HH, "#e9c9a0", 1 * u);
      p.poly([[hx - 0.2 * HH, hy + 0.32 * HH], [hx - 0.12 * HH, hy - 0.04 * HH], [hx + 0.12 * HH, hy - 0.04 * HH], [hx + 0.2 * HH, hy + 0.32 * HH]], "#b8323a", 1.2 * u);
      p.poly([[hx - 0.04 * HH, hy + 0.32 * HH], [hx - 0.1 * HH, hy - 0.02 * HH], [hx + 0.12 * HH, hy - 0.02 * HH], [hx + 0.12 * HH, hy + 0.32 * HH]], "#2f55b0", 1 * u);
      for (const s2 of [-1, 1]) p.dot(hx + s2 * 0.31 * HH, hy + 0.05 * HH, 7 * u);
      break;
    }
    case "candle": { // a tall beeswax candle with a flame
      p.band([[hx, hy + 0.2 * HH], [hx, hy - 0.55 * HH]], "#f2e6c2", 9 * u, 1.6 * u, "butt");
      p.poly([[hx - 6 * u, hy - 0.56 * HH], [hx, hy - 0.8 * HH], [hx + 6 * u, hy - 0.56 * HH], [hx, hy - 0.52 * HH]], "#ffc04a", 1.2 * u);
      p.dot(hx, hy, 6 * u); break;
    }
    case "book": { // the gospel book (sheet 04): red cover, a gold cross with jewels, held at the chest in both hands
      const pts = rrect(hx - 0.24 * HH, hy - 0.32 * HH, hx + 0.24 * HH, hy + 0.32 * HH, 0.03 * HH);
      p.poly(pts, "#a8323a", 2.6 * u);
      p.band([[hx, hy - 0.24 * HH], [hx, hy + 0.24 * HH]], "#e2b14a", 0.06 * HH, 1 * u); p.band([[hx - 0.17 * HH, hy - 0.04 * HH], [hx + 0.17 * HH, hy - 0.04 * HH]], "#e2b14a", 0.06 * HH, 1 * u);
      for (const [ox, oy, cc] of [[0, -0.04, "#3f6ac0"], [-0.17, -0.25, "#3f8a5a"], [0.17, -0.25, "#3f8a5a"], [-0.17, 0.25, "#3f8a5a"], [0.17, 0.25, "#3f8a5a"]] as const) p.ell(hx + ox * HH, hy + oy * HH, 3 * u, 3 * u, cc, 0.8 * u);
      for (const s2 of [-1, 1]) p.dot(hx + s2 * 0.25 * HH, hy + 0.1 * HH, 7 * u);
      break;
    }
    case "trumpet": { // a long straight Byzantine trumpet (sheet 02) along the forearm, a red banner with a gold cross hanging from it
      const bx = 0.94, by = -0.34, L = 1.25 * HH, end: P2 = [hx + bx * L, hy + by * L], mp: P2 = [hx - bx * 0.3 * HH, hy - by * 0.3 * HH]; void dx; void dy;
      p.band([mp, end], "#e0b04a", 7 * u, 1.6 * u, "round");
      const nx = -by, ny = bx, bell: P2[] = [[end[0] - bx * 0.2 * HH + nx * 6 * u, end[1] - by * 0.2 * HH + ny * 6 * u], [end[0] + nx * 0.17 * HH, end[1] + ny * 0.17 * HH], [end[0] - nx * 0.17 * HH, end[1] - ny * 0.17 * HH], [end[0] - bx * 0.2 * HH - nx * 6 * u, end[1] - by * 0.2 * HH - ny * 6 * u]];
      p.poly(bell, "#e8c25a", 2.2 * u); p.stroke([[end[0] + nx * 0.17 * HH, end[1] + ny * 0.17 * HH], [end[0] - nx * 0.17 * HH, end[1] - ny * 0.17 * HH]], 3 * u, "#a8782e");
      const q = lerp2(mp, end, 0.55), ban: P2[] = [[q[0] - 0.16 * HH, q[1]], [q[0] + 0.16 * HH, q[1]], [q[0] + 0.16 * HH, q[1] + 0.42 * HH], [q[0], q[1] + 0.5 * HH], [q[0] - 0.16 * HH, q[1] + 0.42 * HH]];
      p.poly(ban, "#b8323a", 2 * u); p.band([[q[0], q[1] + 0.08 * HH], [q[0], q[1] + 0.34 * HH]], "#e2b14a", 0.05 * HH, 0); p.band([[q[0] - 0.08 * HH, q[1] + 0.17 * HH], [q[0] + 0.08 * HH, q[1] + 0.17 * HH]], "#e2b14a", 0.05 * HH, 0);
      p.dot(hx, hy, 6.5 * u); break;
    }
    case "horn": { // a Norse war horn (sheet 02): curved cow horn, silver bands, the bell flaring up and out
      // scene I1 (user: "the blowing of the trumpet doesn't even show"): a big horn (prop rule: drawn big), mouthpiece at the lips,
      // sweeping out and up past the head so its bell clears the face; the bell mouth drawn as an open dark ellipse
      const mp: P2 = [hx - 0.04 * HH, hy + 0.02 * HH], mid: P2 = [hx + 0.95 * HH, hy + 0.32 * HH], tip: P2 = [hx + 1.12 * HH, hy - 0.78 * HH];
      const c = curve(mp, mid, tip, 18), n = c.length - 1, wAt = (i: number) => (3.5 + 24 * (i / n) ** 1.7) * u, pts: P2[] = [];
      const nrm = (i: number): P2 => { const a = c[Math.max(0, i - 1)], d = c[Math.min(n, i + 1)], tx = d[0] - a[0], ty = d[1] - a[1], l = Math.hypot(tx, ty) || 1; return [-ty / l, tx / l]; }; // widths along the curve normal (a vertical offset made the upright bell a thin line)
      c.forEach((pt, i) => { const q = nrm(i); pts.push([pt[0] + q[0] * wAt(i), pt[1] + q[1] * wAt(i)]); });
      for (let i = n; i >= 0; i--) { const q = nrm(i); pts.push([c[i][0] - q[0] * wAt(i), c[i][1] - q[1] * wAt(i)]); }
      p.poly(pts, "#e4d4b0", 2.6 * u);
      p.band([c[2], c[Math.round(n * 0.7)]], "rgba(255,255,240,0.5)", 3 * u, 0); // the polished highlight along the horn
      for (const t of [0.3, 0.62, 0.9]) { const i = Math.round(t * n), q = nrm(i); p.band([[c[i][0] - q[0] * wAt(i), c[i][1] - q[1] * wAt(i)], [c[i][0] + q[0] * wAt(i), c[i][1] + q[1] * wAt(i)]], "#b8c0cc", 5 * u, 1.2 * u); }
      { const q = nrm(n), ang = Math.atan2(q[1], q[0]); p.ell(c[n][0], c[n][1], wAt(n) * 1.05, wAt(n) * 0.38, "#e8d8b4", 2.4 * u, 0, 360, ang); p.ell(c[n][0], c[n][1], wAt(n) * 0.78, wAt(n) * 0.22, "#4a3828", 0, 0, 360, ang); } // the bell rim + its dark mouth, across the horn
      p.dot(hx, hy, 6.5 * u); break;
    }
    case "stroke": p.ell(hx, hy, 12 * u, 5.5 * u, INK, 0, 0, 360, rad(Math.atan2(dy, dx) * 57.3)); break; // flat stroking hand
    case "whip": p.dot(hx, hy, 6 * u); p.stroke(curve([hx, hy], [hx + 30 * u, hy - 30 * u], [hx + 60 * u, hy - 10 * u]), 2.4 * u, "#5a3b2a"); break;
    case "cat": catArt(p, hx - 0.19 * HH * sz, hy + 0.56 * HH * sz, 0.0057 * HH * sz, { mood: coat >= 10 ? "cute" : "calm", ...act, coat: coat % 10, pose: "held" }); for (const x of [hx, hx - 0.38 * HH * sz]) p.dot(x, hy, 7 * u); break; // ink dot hands on the cat's sides (a light rim read as googly eyes) // shortcut: coat >= 10 = big cute eyes // both hands: this is the right one
    case "cat1": catArt(p, hx, hy + (coat >= 10 ? 0.4 : 0.56) * HH, (coat >= 10 ? 0.004 : 0.0057) * HH, { mood: coat >= 10 ? "cute" : "calm", ...act, coat: coat % 10, pose: "held" }); p.dot(hx, hy - 0.12 * HH, 7.5 * u); break; // held up by the scruff
  }
};

/** leather quiver from a (bottom) to b (top) with three fletched arrows sticking out */
const quiverOn = (p: Pen, a: P2, b: P2, u: number, HH: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
  for (let k = -1; k <= 1; k++) {
    const x0 = b[0] + -uy * k * 7 * u, y0 = b[1] + ux * k * 7 * u, x1 = x0 + ux * 0.16 * HH, y1 = y0 + uy * 0.16 * HH;
    p.stroke([[x0, y0], [x1, y1]], 2.4 * u, "#c9a06a");
    p.poly([[x1, y1], [x1 + ux * 16 * u - uy * 7 * u, y1 + uy * 16 * u + ux * 7 * u], [x1 + ux * 22 * u, y1 + uy * 22 * u], [x1 + ux * 16 * u + uy * 7 * u, y1 + uy * 16 * u - ux * 7 * u]], k ? "#f4efe2" : "#d8473a", 1.4 * u);
  }
  p.band([a, b], "#8a5232", 0.15 * HH, 2.4 * u, "round");
  p.band([[a[0] + ux * 0.1 * L, a[1] + uy * 0.1 * L], [a[0] + ux * 0.16 * L, a[1] + uy * 0.16 * L]], "#f3c84a", 0.155 * HH, 1.2 * u);
  p.band([[b[0] - ux * 0.1 * L, b[1] - uy * 0.1 * L], [b[0] - ux * 0.04 * L, b[1] - uy * 0.04 * L]], "#f3c84a", 0.155 * HH, 1.2 * u);
};

let PANTS_DOWN: string | null = null; // Ghost Army: set by bodyFront for its legs only (opts.pantsDown)
let CUFF = 1; // the ankle cuffs' size during a drop (1 = fully bunched)
// Ghost Army: o.trousers, set by bodyFront / bodySide; k = the drop (0 on .. <1), paths = the legs drawn so far, top = waistband y
let TROUSERS: { c: string; w: number; rim: number; k: number; paths: P2[][]; top: number } | null = null;
/** a leg: the navy stick, or (o.trousers) a cloth trouser tube in the pants colour, ink rim, lit-side sheen. During a drop the
 *  tube starts k of the way down the leg and the bare stick shows above it. */
const legStroke = (p: Pen, pts: P2[], w: number, col: string) => {
  if (!TROUSERS) return p.stroke(pts, w, col);
  const { c, w: tw, rim, k } = TROUSERS, L = subLine(pts, 0, 0).L, s1 = L - 0.45 * tw, s0 = k > 0 ? k * s1 : 0.45 * tw; // the bottom ends just above the shoe, the top under the jacket
  TROUSERS.paths.push(pts);
  if (k > 0) p.stroke(pts, w, col); // the bare leg above the slipping waistband
  if (s1 - s0 < 0.2 * tw) return;
  const t = subLine(pts, s0, s1).pts;
  TROUSERS.top = Math.min(TROUSERS.top, t[0][1] - 0.5 * tw);
  p.band(t, c, tw, rim, "round");
  const st = trimLine(t, 0.5 * tw).map(([x, y]): P2 => [x + p.lit[0] * 0.24 * tw, y + p.lit[1] * 0.24 * tw]);
  if (st.length > 1) p.stroke(st, 0.14 * tw, mix(c, "#ffffff", 0.22));
};
const footStroke = (p: Pen, a: P2, b: P2, w: number, col: string) => {
  if (col !== INK) p.stroke([a, b], w + 3, INK);
  p.stroke([a, b], w, col);
  if (SHINE) { const g = p.g; g.save(); g.globalAlpha = 0.7 * SHINE; p.stroke([[a[0] + (b[0] - a[0]) * 0.5, a[1] + (b[1] - a[1]) * 0.5 - 0.22 * w], [a[0] + (b[0] - a[0]) * 0.78, a[1] + (b[1] - a[1]) * 0.78 - 0.22 * w]], 0.2 * w, "#ffffff"); g.restore(); } // Ghost shine: polished boot toe
  if (PANTS_DOWN && CUFF > 0) { const c0 = lerp2(a, b, 0.3), c: P2 = [c0[0], c0[1] - 1.1 * w], pc = mix(PANTS_DOWN, "#9a9ab4", 0.22), q = CUFF * w; /* above the shoe */ // the trousers crumpled round the ankle: a tall lumpy cuff, lit folds (CUFF < 1: still bunching up during the drop)
    for (let i = 2; i >= 0; i--) { const y = c[1] - (0.6 + 1.25 * i) * q, rx = (2.3 - 0.25 * i) * q + (i === 1 ? 0.25 * q : 0), ox = (i === 1 ? 0.3 : -0.2) * q; // trouser folds bunched over the boot
      p.ell(c[0] + ox, y, rx, 0.95 * q, pc, 0.5 * w); p.arc(c[0] + ox, y - 0.15 * q, rx * 0.7, 0.45 * q, 200, 340, 0.35 * w, mix(pc, "#ffffff", 0.35)); } }
};

/** a standing front card's arm rig on the design canvas (no bob, no tilt): shoulders and relaxed hand positions, so
 *  cast.ts can blend a hand from rest to an absolute target (ArmPose.abs) without a pop */
export const armRig = (o: Outfit, seed = 1) => {
  const Bd = BUILD[o.build ?? "adult"], H = headBlob(seed, Bd.a, 0), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoBot = 975 - Bd.legs * HH, chin = torsoBot - Bd.torso * HH, Ta = ((Bd.tw / 2) * W) / 1.06;
  const S = (side: number): P2 => [300 + side * 0.85 * Ta, chin + 0.12 * HH];
  const rest = (side: number): P2 => [300 + side * (1.12 * Ta + 7 * u), chin + 1.04 * HH];
  return { S, rest, HH, chin, hipY: torsoBot - 0.12 * HH };
};

/** wind phase 0..1 of the card being drawn (opts.wave; part of the card key) */
let WIND = 0;
// ---------------- born-lore: the 3D head + its neck ----------------
/** neck length in head heights (the head sits this much higher than a bean head on the same body) */
export const NECK3D = 0.24;
const HEAD3D_CACHE = new Map<string, CanvasImageSource & { width: number; height: number }>();
const head3dOn = (p: Pen, o: Outfit, cx: number, hc: number, chin: number, neckTop: number, HH: number, th: number, E: number, light: number, skin: string, face: Face) => {
  const g = p.g, t = g.getTransform(), K = Math.hypot(t.a, t.b);
  // faces from a high lens: the engine's own face rule (sin E' = 0.8 sin E) so features stay readable on a crane
  const S = Math.max(24, Math.round(HH * K * 1.0)), elev = (Math.asin(0.8 * Math.sin(rad(clamp(E, -40, 80)))) * 180) / Math.PI;
  // the neck is part of the 3D head (rendered down to below the collar line); a curved collar wraps its base: the back
  // half behind the neck (drawn first), the front half over it (drawn after the head). Turtlenecks (o.turtle) roll higher.
  const u = HH / 100, nk = MODELS[o.head3d ?? ""]?.neck?.rx ?? 0.165, crx = nk * HH * 1.28, cry = 0.05 * HH + crx * 0.55 * Math.sin(rad(clamp(E, 0, 80)));
  const cy = neckTop - (o.turtle ? 0.012 : 0.0) * HH, bw = (o.turtle ? 0.115 : 0.07) * HH, cc = o.turtle ? o.jacket : o.vest ?? o.jacket;
  const arc = (a0: number, a1: number): P2[] => Array.from({ length: 25 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / 24); return [cx + crx * Math.cos(a), cy + cry * Math.sin(a)]; });
  p.band(arc(180, 360), mul(cc, [0.62, 0.62, 0.66]), bw, 1.1 * u, "round");
  const L: V3 = [Math.cos(light), -Math.sin(light), 0.9];
  const key = `${o.head3d}|${th.toFixed(1)}|${elev.toFixed(1)}|${light.toFixed(2)}|${S}|${JSON.stringify(face)}`;
  let c = HEAD3D_CACHE.get(key);
  if (!c) {
    const img = renderHead({ turn: th, elev, S, light: L, ss: 2, model: o.head3d, face, neck: -0.5 - NECK3D - 0.1 });
    const cv = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(img.w, img.h) : Object.assign(document.createElement("canvas"), { width: img.w, height: img.h });
    (cv.getContext("2d") as CanvasRenderingContext2D).putImageData(new ImageData(img.data as Uint8ClampedArray<ArrayBuffer>, img.w, img.h), 0, 0);
    c = cv as unknown as CanvasImageSource & { width: number; height: number };
    if (HEAD3D_CACHE.size > 600) HEAD3D_CACHE.delete(HEAD3D_CACHE.keys().next().value!);
    HEAD3D_CACHE.set(key, c);
  }
  g.save();
  if (p.rot) { const [a, rx, ry, dx = 0, dy = 0] = p.rot; g.translate(rx + dx, ry + dy); g.rotate(a); g.translate(-rx, -ry); }
  // head3d image: head centre at (w/2, 0.6 S), S px per head height
  g.drawImage(c, cx - (c.width / 2 / S) * HH, hc - 0.6 * HH, (c.width / S) * HH, (c.height / S) * HH);
  g.restore();
  p.band(arc(0, 180), cc, bw, 1.1 * u, "round");
  if (o.neckChain && Math.abs(th) < 95) { // the chain's front loop: turns with the body (x as R sin(th + lon)), hidden past the side
    const pts: P2[] = Array.from({ length: 21 }, (_, i) => { const lon = rad(-80 + 8 * i), z = Math.cos(rad(th) + lon);
      return [cx + 1.15 * crx * Math.sin(rad(th) + lon), cy + 0.6 * cry + 0.2 * HH * Math.cos(lon) ** 2 * (z > 0 ? 1 : 0.3)]; });
    p.stroke(pts, 2.6 * u, mul(o.neckChain, [0.6, 0.55, 0.4])); p.stroke(pts, 1.5 * u, o.neckChain);
  }
  if (o.turtle) for (let i = 1; i < 12; i++) { const a = rad((180 * i) / 12), x = cx + crx * Math.cos(a), y = cy + cry * Math.sin(a);
    p.stroke([[x, y - 0.4 * bw], [x, y + 0.4 * bw]], 1.1 * u, mul(cc, [0.7, 0.7, 0.74])); } // knit ribs
  void chin;
};

export const bodyFront = (p: Pen, o: Outfit, opts: FrontOpts) => {
  WIND = opts.wave ?? 0; HANDC = o.hand ?? null; FACEX = { goatee: o.goatee, sq: o.squareGlasses, gl: o.glasses };
  const kDrop = opts.mode === "sit" ? 0 : opts.pantsDown === true ? 1 : clamp(Number(opts.pantsDown ?? 0), 0, 1);
  PANTS_DOWN = kDrop > 0 ? o.pants : null;
  CUFF = o.trousers ? (kDrop <= 0.75 ? 0 : ((x) => x * x * (3 - 2 * x))(Math.min(1, (kDrop - 0.75) / 0.25))) : 1; // without real trousers any drop is the old pants-down look
  const { phase = 0, expr = "neutral", mode = "march", look = 0, blink = false, lift = 60, prop = null, tilt = 0, headTilt = 0, wave,
    light = DEF_LIGHT, facing = 0, seed = 1, back = false } = opts;
  const E = opts.elDeg ?? 0, EK = elevK(E), fSg = Math.sign(facing) || 1;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H0 = headBlob(seed, Bd.a, Math.sign(facing)), H = shapeHead(o, H0), W = 2 * H0.a, HH = 2 * H0.b, u = W / 100; // r12d: constant outline (|bulge| no longer grows with the turn)
  const fDown = 0.55 * (H.b - H0.b); // a long head's face sits lower on it (a high forehead)
  const tall = (1 + Bd.torso + Bd.legs) * HH, sole = 975;
  // body bob 5 % (march) / 3 % (stroll) of the height, lowest at contact (phase 0 and 0.5)
  // stand: idle breathing, 2 % of the height peak to peak, one breath per `breath` cycle (0..1)
  const walk = mode === "march" || mode === "stroll" || mode === "run";
  const yawR = rad(clamp(opts.yaw ?? 0, -180, 180)), sY = Math.sin(yawR), cY = Math.cos(yawR);
  // r12e one turn for the whole figure: th = the head's turn on the ball, bT = the body's (deg). Every part sits at a
  // longitude on a ball / cylinder and moves as R sin(bT + lon), so face, hair, buttons, hips, feet and arms all turn in
  // step with the lens. (r12d drove them by `facing`, which saturated at 13 deg (skull), 42 (eyes), 53 (legs, arms) and
  // 90 (buttons), then flipped sign behind him.) Without `turn`, facing 1 = 42 deg, 1.5 = 90 deg as before.
  const th = opts.turn !== undefined ? clamp(opts.turn, -180, 180) : fSg * (back ? 180 - (Math.asin(Math.min(1, Math.abs(facing) / 1.5)) * 180) / Math.PI : (Math.asin(Math.min(1, Math.abs(facing) / 1.5)) * 180) / Math.PI);
  TURN_NOW = th;
  const bS = Math.sin(rad(th)), bC = Math.cos(rad(th)), F = 1.5 * bS;
  // body frame -> card: X across (+ = screen right when he faces the lens), Z forward; screen x = X cos + Z sin, depth
  // (+ = toward the lens) = Z cos - X sin; a point nearer the lens sits lower (0.14 = the walk's perspective, + the lens height)
  const bx = (X: number, Z: number) => X * bC + Z * bS, bd = (X: number, Z: number) => Z * bC - X * bS;
  // ref 13 f480-550: the body dips ~4 % at every footfall (lowest at contact, phase 0 and 0.5); a run dips at landing
  const bob = mode === "march" ? 0.022 * tall * Math.cos(2 * two * phase) : mode === "stroll" ? 0.014 * tall * Math.cos(2 * two * phase)
    : mode === "run" ? 0.03 * tall * Math.cos(2 * two * phase) : mode === "stand" ? 0.01 * tall * Math.sin(two * (opts.breath ?? 0)) : 0;
  const crouch = clamp(opts.crouch ?? 0, 0, 2); // Harald H1 v11: up to 2 = a full squat (1 only dipped ~a third of a head: "nobody crouches")
  const robeK = clamp(opts.robe ?? 1, -1, 1); // scene E1: robe pull-on (1 = on); e3: < 0 = tossed up above the head (arms free)
  const torsoBot = mode === "sit" ? sole - (opts.seat ?? 0.2) * HH : sole - Bd.legs * HH + bob + crouch * 0.32 * HH;
  // born-lore: a head3d head sits NECK3D higher on its neck; `chin` stays the torso top every body part is drawn from
  const chin = torsoBot - Bd.torso * HH, neckTop = chin, hc = chin - H.b - (o.head3d ? NECK3D * HH : 0), crown = hc - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u;
  // round 5 (refs 04 / 07 / 13): 3/4-turned look. sk = side the character faces (frontal heads: seeded); an overhead sun
  // (light2D snaps it to -90) leans 45 deg toward that side, as in every ref (lit front side, shadow on the back side)
  // r12e: a lens-driven head swings its jaw as the chin's place on the ball, sin(th) (was 3 x facing: all done by 13 deg,
  // then a flip behind him)
  const sk = opts.turn !== undefined ? Math.sin(rad(th)) : clamp(3 * facing + (rnd(seed, 6) < 0.5 ? -1 : 1) * Math.max(0, 1 - 3 * Math.abs(facing)), -1, 1), HX = 1.17;
  const lightH = Math.abs(Math.cos(light)) < 0.4 ? light + rad(45) * sk : light;
  // round 6: navy tubes (LIMB), legs 6 % of the drawn head width (ref 04: 22 px on a 366 px head; was 4.9 %)
  const legCol = LIMB, armCol = LIMB, footCol = o.boots === INK ? LIMB : o.boots;
  const legW = 7 * u, footW = 7.5 * u;
  TROUSERS = o.trousers && kDrop < 1 ? { c: mix(o.pants, "#9a9ab4", 0.22), w: 15 * u, rim: 1.1 * u, k: kDrop, paths: [], top: 1e9 } : null; // fully down: bare sticks + the cuffs
  // the trouser seat: one cloth piece joining the legs from under the jacket to the crotch (rim pass before the legs, a
  // fill-only pass after them so the legs' inner rims don't show above the crotch). During a drop it slides down with the
  // waistband, stretched between the two legs (drawn after them: the cloth between, the waistband line, the crotch line).
  const seat = (xa: number, xb: number, rim: boolean) => {
    if (!TROUSERS) return;
    const T = TROUSERS;
    if (T.k === 0) { p.band([[xa, hipY + 0.07 * HH], [xb, hipY + 0.07 * HH]], T.c, 0.2 * HH, rim ? T.rim : 0); return; }
    if (rim || T.paths.length < 2) return;
    const ends = T.paths.slice(0, 2).map((pts) => { const L = subLine(pts, 0, 0).L, s1 = L - 0.45 * T.w, s0 = T.k * s1, s2 = Math.min(s1, s0 + 0.17 * HH);
      return s1 - s0 < 0.2 * T.w ? null : { a: subLine(pts, s0, s0 + 0.01).pts[0], b: subLine(pts, s2 - 0.01, s2).pts[1] }; });
    if (!ends[0] || !ends[1]) return;
    const [l, r] = ends[0].a[0] < ends[1].a[0] ? [ends[0], ends[1]] : [ends[1], ends[0]];
    // the cloth between the legs hangs in a sagging hammock (a straight bar read as a stool)
    const mid = lerp2(l.b, r.b, 0.5), sag = curve(r.b, [mid[0], mid[1] + 0.09 * HH], l.b, 12);
    p.poly([l.a, r.a, ...sag], T.c, 0);
    const hem = trimLine(sag, 0.5 * T.w); if (hem.length > 1) p.stroke(hem, 2 * T.rim, INK); // the crotch edge, only between the legs
    for (const [x, y] of [[0.42, 0.35], [0.58, 0.35]] as const) { const q = lerp2(l.a, r.a, x); p.stroke([[q[0], q[1] + 0.1 * T.w], [q[0] + (x - 0.5) * 0.4 * T.w, q[1] + y * 0.09 * HH + 0.5 * T.w]], 0.6 * T.rim, shade(T.c, 0.7)); } // two stretch folds
    const wl: P2 = [l.a[0] - 0.5 * T.w, l.a[1] - 0.35 * T.w], wr: P2 = [r.a[0] + 0.5 * T.w, r.a[1] - 0.35 * T.w], wm = lerp2(wl, wr, 0.5);
    p.band(curve(wl, [wm[0], wm[1] + 0.035 * HH], wr, 10), mix(T.c, "#ffffff", 0.1), 0.26 * T.w, T.rim, "round"); // the front of the waistband ring
  };
  p.lit = [Math.cos(lightH), Math.sin(lightH)];
  const XR = clamp(opts.xray ?? 0, 0, 1); p.bones = XR > 0 ? [] : null;
  let xTorso: { spine: P2[]; ribs: P2[][]; clav: P2[]; pelvis: P2[]; w: number } | null = null, xHead: { skull: P2[]; eyes: [P2, P2, number]; nose: P2[]; teeth: P2[]; w: number } | null = null;
  // ---- legs + feet (not rotated) ----
  p.rot = null;
  // r12c / r12e from above: everything below the head shortens toward the soles by elevK's k (the head stays round and moves down)
  const es = Math.max(0.05, EK.k), headDY = (sole - chin) * (1 - es), dY = (d: number) => (d * (0.14 + EK.m)) / es;
  p.g.save(); if (es < 1) { p.g.translate(0, sole); p.g.scale(1, es); p.g.translate(0, -sole); }
  if (mode === "sit" && opts.chair !== undefined) {
    // a real seated pose (user 2026-11-12 refs: thighs forward level with the seat, knees ~90 deg, shins down, feet flat in
    // front): two-bone legs in the body's own forward plane, projected like the standing legs (bx / bd / dY). The feet stay
    // planted while sitting down: as the hips drop and go back onto the seat, the feet end up `fwd` in front of them.
    const ck = clamp(opts.chair, 0, 1), legLen = (Bd.legs + 0.12) * HH - 4 * u, L1 = 0.5 * legLen * 1.02, base = sole - 4 * u;
    const fwd = 0.55 * legLen * ck, drop = base - hipY, kn = ik([0, 0], [fwd, drop], L1, L1); // [forward, down]
    const at = (X: number, Z: number, down: number): P2 => [300 + bx(X, Z), hipY + down + dY(bd(X, Z))];
    const legsC: { d: number; draw: () => void }[] = [];
    for (const side of [-1, 1] as const) {
      const H = at(side * 15 * u, 0, 0), K = at(side * 17 * u, kn[0], kn[1]), A = at(side * 19 * u, fwd, drop);
      const tX = side * 3 * u, tZ = 15 * u, toe: P2 = [A[0] + bx(tX, tZ), A[1] + 0.5 * u + dY(bd(tX, tZ))];
      const heel: P2 = [A[0] - 0.2 * (toe[0] - A[0]), A[1] - 0.2 * (toe[1] - A[1] - 0.5 * u)];
      // Edison 2026-11-13 (verifier: "legs end flat, no shoes"): from a high lens the planted feet project past the bottom
      // of the 1000-unit card and were cut by its edge; lift the feet (and half that at the knee) to stay inside it
      const over = Math.max(0, Math.max(A[1], toe[1], heel[1]) + 0.6 * footW + 2 - 1000);
      if (over > 0) { A[1] -= over; toe[1] -= over; heel[1] -= over; K[1] -= 0.5 * over; }
      legsC.push({ d: bd(side * 17 * u, kn[0]), draw: () => { legStroke(p, [H, K, A], legW, legCol); footStroke(p, heel, toe, footW, footCol); } });
    }
    legsC.sort((a, b) => a.d - b.d).forEach((L) => L.draw());
  } else if (mode === "sit" && opts.splay !== undefined) {
    // motion study (ref 04 f642-650): sitting DOWN, continuous from standing. Two-bone legs from the hips to planted feet:
    // as the seat drops the knees bend OUT (front view frog-sit), the feet slide out with `splay`; no lap drawing, so a
    // seat of 1.4 HH (standing hip height) is the standing pose and every step down is one smooth fold
    const sp = clamp(opts.splay, 0, 1), L1 = ((Bd.legs + 0.12) * HH - 4 * u) / 2;
    for (const side of [-1, 1]) {
      const h: P2 = [300 + side * 15 * u, hipY], a: P2 = [300 + side * (22 + 30 * sp) * u, sole - 4 * u];
      const kl = ik([0, 0], [side * (a[0] - h[0]), a[1] - h[1]], L1, L1), k: P2 = [h[0] + side * kl[0], h[1] + kl[1]];
      legStroke(p, [h, k, a], legW, legCol);
      footStroke(p, [a[0] - side * 3 * u, a[1]], [a[0] + side * 13 * u, a[1] + 0.5 * u], footW, footCol);
    }
  } else if (mode === "sit") {
    for (const side of [-1, 1]) {
      // r11 (ref 04 f270, the man on the bench): the thighs point at the lens (foreshortened), the knees sit together
      // just below the seat edge, the shins hang long and nearly straight to feet a little apart on the floor
      const sp = clamp(opts.splay ?? 0, 0, 1);
      // splayed (sitting on the ground, ref 04 f648): the knees come up past the hips and out, the feet slide out wide
      const k: P2 = [300 + side * (17 + 30 * sp) * u, hipY + (0.2 - 0.36 * sp) * HH], f: P2 = [300 + side * (19 + 40 * sp) * u, sole - 5 * u];
      legStroke(p, curve(k, [300 + side * 21 * u, (k[1] + f[1]) / 2], f, 8), legW, legCol);
      footStroke(p, [f[0] - side * 3 * u, f[1]], [f[0] + side * 13 * u, f[1] + 0.5 * u], footW, footCol);
    }
    // the lap: thighs coming toward the lens under the kilt, two round knees at the front (ref 04 bench, seen front-on)
    const lapC = o.kilt ?? o.pants, ly = hipY + 0.12 * HH;
    const sp = clamp(opts.splay ?? 0, 0, 1);
    p.ell(300, ly, (30 + 10 * sp) * u, 0.12 * HH, lapC, 4.5 * u);
    if (sp < 0.6) for (const side of [-1, 1]) p.ell(300 + side * (16 + 16 * sp) * u, ly + (0.06 - 0.03 * sp) * HH, 12 * u * (1 - sp), 0.09 * HH * (1 - sp), lapC, 4.5 * u);
  } else if (mode === "fall") {
    const legs: [P2, P2, P2][] = [
      [[300 - 15 * u, hipY], [300 - 46 * u, hipY + 0.5 * HH], [300 - 70 * u, hipY + 0.72 * HH]],
      [[300 + 15 * u, hipY], [300 + 50 * u, hipY + 0.45 * HH], [300 + 76 * u, hipY + 0.22 * HH]],
    ];
    seat(300 - 15 * u, 300 + 15 * u, true);
    legs.forEach(([h, k, f], i) => {
      legStroke(p, curve(h, k, f), legW, legCol);
      footStroke(p, f, [f[0] + (i ? 14 : -14) * u, f[1] + (i ? -6 : 4) * u], footW, footCol);
    });
    seat(300 - 15 * u, 300 + 15 * u, false);
  } else if (walk) {
    // r10 (user: "the leg animations don't match the refs"; ref 13 f480-550 at 30 fps): each leg is a two-bone stick in
    // its own walking plane, the knee bending FORWARD along the walk. The stance foot slides back at exactly the walking
    // speed (planted), the swing foot kicks up behind first, then reaches forward. The plane is projected by the walk
    // direction: front-on the shin foreshortens and the knee shows bent, at 3/4 and profile the stride opens sideways.
    const run = mode === "run", aC = Math.abs(cY), base = sole - 4 * u;
    const legLen = (Bd.legs + 0.12) * HH - 4 * u; // hip -> sole line at rest; the bob dips the hip, so the knees bend
    const S = (run ? 430 : mode === "march" ? 300 : 220) * (opts.stride ?? 1) * (HH / 222);
    const liftH = (run ? 0.42 : mode === "march" ? 0.26 : 0.16) * legLen, D = run ? 0.38 : 0.5;
    const P = 0.14 * cY; // forward = toward the lens: a little lower on screen (perspective); walking away: higher
    const L1 = 0.5 * legLen * 1.02; // bones a touch longer than the rest distance: knees never lock straight (ref 13)
    const legsW: { d: number; pts: P2[]; foot: [P2, P2] }[] = [];
    for (const [side, ph] of [[-1, 0], [1, 0.5]] as const) {
      const c = (((phase + ph) % 1) + 1) % 1;
      let fwd: number, h: number;
      if (c < D) { fwd = S / 2 - S * (c / D); h = 0; }
      else { const s = (c - D) / (1 - D); fwd = -S / 2 + S * (s - Math.sin(two * s) / two); h = WALK2 && !run ? liftH * Math.sin(Math.PI * s ** 1.6) : liftH * Math.sin(Math.PI * s ** 0.75) * (1.15 - 0.5 * s); }
      // walking plane, y DOWN from the hip: hip (0,0), ankle (fwd, drop); ik bends the knee toward +x = forward
      const drop = base - hipY - h, kn = ik([0, 0], [fwd, drop], L1, L1);
      const hipX = 300 + side * (15 * u * aC + 3 * u), footX = 300 + side * ((run ? 4 : 11) * u * aC + 3 * u) + crouch * side * 12 * u; // feet land a little inside the hips
      const proj = (q: P2): P2 => { const t = clamp(q[1] / Math.max(1, base - hipY), 0, 1); return [hipX + (footX - hipX) * t + q[0] * sY, hipY + q[1] + q[0] * P]; };
      const K0 = proj(kn), A0 = proj([fwd, drop]);
      // front-on the forward-bent knee reads as a small outward bow (ref 13 knees bow out ~4 u)
      const K1: P2 = [K0[0] + side * aC * (run ? 1 : 3) * u + side * aC * (run ? 0.03 : 0.12) * Math.max(0, kn[0]), K0[1]]; // a run keeps the knees in (verifier: star jumps)
      const toe: P2 = [A0[0] + sY * 14 * u + side * aC * 7 * u, A0[1] + 0.5 * u];
      // thief bell 2026-11-17 (same approved fix as the standing branch below): a forward foot projected past the bottom of the
      // 1000-unit card and was cut flat by its edge; lift it (half that at the knee)
      const overW = Math.max(0, Math.max(A0[1], toe[1]) + 0.6 * footW + 2 - 1000);
      if (overW > 0) { A0[1] -= overW; toe[1] -= overW; K1[1] -= 0.5 * overW; }
      const depth = fwd * cY - side * Math.sign(sY) * Math.abs(sY) * 40 * u;
      legsW.push({ d: depth, pts: [[hipX, hipY], K1, A0], foot: [[A0[0] - sY * 3 * u - side * aC * 3 * u, A0[1]], toe] });
    }
    legsW.sort((a, b) => a.d - b.d);
    const sx = 15 * u * aC + 3 * u; seat(300 - sx, 300 + sx, true);
    for (const L of legsW) { legStroke(p, L.pts, legW, legCol); footStroke(p, L.foot[0], L.foot[1], footW, footCol); }
    seat(300 - sx, 300 + sx, false);
  } else {
    void lift; // standing: the old in-place step lift is gone (walkers use the branch above)
    // r12e (refs 13 f76-94, 10 f940-1084): the legs stand on the body frame and turn with it. Hips +-15 u across, feet
    // +-22 u, the right-hand foot (stag) 14 u forward; the knees bow out across and a little forward. Front-on the feet
    // splay out ~60 deg (the house front view), turned they point the way he faces (~12 deg), from behind they splay
    // out again; the far leg is drawn first and its foot sits higher (it is further from the lens).
    const sig = rad(12 + 48 * bC * bC), legsS: { d: number; draw: () => void }[] = [];
    for (const side of [-1, 1] as const) {
      const up = side === 1 ? (opts.tap ?? 0) * 14 * u : 0;
      const stag = mode === "stand" && side === 1 ? 14 * u : 0; // forward: ~2 u lower front-on, a short step apart in profile (30 u crossed the legs at 3/4)
      const kb = 1.5 * u + up * 0.16 + crouch * 16 * u + (mode === "stand" ? 4 * u : 0);
      const hx = 300 + bx(side * 15 * u, 0), fx = 300 + bx(side * 22 * u, stag);
      let fy = sole - 4 * u - up + dY(bd(side * 22 * u, stag));
      const k: P2 = [(hx + fx) / 2 + bx(side * kb, 3 * u), (hipY + fy) / 2 - up * 0.08 + dY(bd(side * kb, 3 * u))];
      const tX = side * 15 * u * Math.sin(sig), tZ = 15 * u * Math.cos(sig), toe: P2 = [fx + bx(tX, tZ), fy + 0.5 * u + dY(bd(tX, tZ))];
      const heel: P2 = [fx - 0.2 * (toe[0] - fx), fy - 0.2 * (toe[1] - fy - 0.5 * u)];
      // thief bell 2026-11-17 (user: "the legs still go inside the floor", engine fix approved): the Edison seated-feet fix for
      // standing feet: the foot nearer the lens projected past the bottom of the 1000-unit card and was cut flat by its edge;
      // lift it (half that at the knee) to stay inside the card
      const over = Math.max(0, Math.max(fy, toe[1], heel[1]) + 0.6 * footW + 2 - 1000);
      if (over > 0) { fy -= over; toe[1] -= over; heel[1] -= over; k[1] -= 0.5 * over; }
      legsS.push({ d: bd(side * 15 * u, 0), draw: () => { legStroke(p, curve([hx, hipY], k, [fx, fy]), legW, legCol); footStroke(p, heel, toe, footW, footCol); } });
    }
    seat(300 + bx(-15 * u, 0), 300 + bx(15 * u, 0), true);
    legsS.sort((a, b) => a.d - b.d).forEach((L) => L.draw());
    seat(300 + bx(-15 * u, 0), 300 + bx(15 * u, 0), false);
  }
  const dropTop = TROUSERS && TROUSERS.k > 0 ? TROUSERS.top : null; PANTS_DOWN = null; TROUSERS = null; CUFF = 1;
  // ---- upper body: rotates about the hips (tilt + a small weight-shift sway on every step) ----
  // r10 (ref 13 / 07): the pill body rocks onto the stance leg every step (+-3.5 deg front-on, less in profile) and leans
  // into the walk direction; a run leans harder
  const sway = walk ? -(mode === "run" ? 2.5 : 3.5) * Math.sin(two * phase) * (0.35 + 0.65 * Math.abs(cY)) + (mode === "run" ? 11 : mode === "march" ? 4 : 6) * sY : 0; // round 8: refs 13 / 16 strolls lean ~6-10 deg into the walk
  const A = tilt + sway;
  p.rot = A ? [rad(A), 300, hipY] : null;
  const dress = !!o.dress && mode !== "fall"; // Weinsberg: sitting wives keep their dresses
  const fat = o.build === "fat";
  const T: Blob = { a: ((Bd.tw / 2) * W) / 1.06, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: fat ? 2.6 : 2.2, nBot: fat ? 2.05 : 2.6, egg: fat ? 0.3 : o.build === "stout" ? 0.17 : 0.12,
    asym: 0.1 * F, rot: 0, noise: 0.006, seed: seed + 7 }; // round 8 (ref 13 f1395): a turned torso bulges toward the facing side
  const tcx = 300 + 5 * u * F, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const sh = (side: number): P2 => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  // motion study 2026-11-05 (ref 13 f492-517, ref 12 f1080-1138): the free arm swings with a BENT elbow. Forward the hand
  // comes in toward the belly and up ~0.2 HH (the forearm foreshortens toward the lens) with the elbow out; back it
  // trails beside the hip, a little out and up. At 3/4 the swing also opens along the walk. (r15 swung ~3 cm.)
  // side-on share of the walk (1 = pure profile walk across the lens) and the screen side it walks toward
  const SO = walk && o.build !== "fat" ? clamp((Math.abs(sY) - 0.35) / 0.3, 0, 1) : 0, WDIR = Math.sign(sY) || 1;
  // ph = this arm's walk-phase offset (0 = the right arm, 0.5 = the left); undefined = not a swinging arm (held prop)
  const hang = (side: number, fwd: number, ph?: number): [P2, P2, P2] => {
    const S = sh(side), F = Math.max(0, fwd), B = Math.max(0, -fwd), aC = Math.abs(cY);
    // r12 forearm drag: the hand trails the elbow by ~1 f more (the elbow leads each reversal)
    const fh = walk && ph !== undefined && mode !== "run" ? Math.cos(two * (phase + ph - 0.16)) * (1 + 0.2 * Math.abs(sY)) : fwd;
    const FH = Math.max(0, fh), BH = Math.max(0, -fh);
    // round 8 (refs 13 f66 / f1395, 04 f0): standing, the arms rest BOWED with the hands at the hips against the body
    // (elbow out, hand ~0.25 HH higher and on the torso edge); walking keeps the hanging swing
    const R = walk ? 0 : 1 - Math.min(1, Math.abs(fwd) * 2);
    // r12c (ref 13 f76-88): standing turned, the far arm tucks behind the torso and the near elbow sticks out a bit more
    const ex = tcx + side * (1.12 * T.a + 4 * u + 12 * u * F * aC + 10 * u * R) + sY * fwd * side * 14 * u;
    const hx = tcx + side * (1.12 * T.a + 7 * u - 11 * u * R) - side * (o.build === "fat" ? 8 : 44) * u * FH * aC + side * 9 * u * BH + sY * fh * side * 36 * u;
    const ey0 = S[1] + (0.48 - 0.08 * F - 0.12 * R) * HH, hy0 = chin + (1.04 - 0.3 * FH * aC - 0.09 * BH - 0.1 * Math.abs(fh) * Math.abs(sY) - 0.24 * R) * HH;
    // r12e standing (refs 13 f76-94, 10 f940-1084): the arm turns on the body frame. Across offsets as front-on; the
    // bowed elbow sits at 130 deg round the body (behind the body plane), the hand on the hip at 80 deg, so turned the
    // far elbow tucks behind the torso, the near elbow pokes out behind his back and the near arm comes round in front
    // of the torso (`fw`, faded in over ~30 deg of turn: no layer pop)
    if (!walk) {
      const sX = S[0] - tcx, eX = ex - tcx, hX = hx - tcx, eZ = -0.84 * Math.abs(eX) * R * (o.build === "fat" ? 0.35 : 1) + 12 * u * fwd, hZ = 0.18 * Math.abs(hX) * R + 30 * u * fwd; // + a swing carried on after a stop
      const dm = (d: number) => (d * EK.m) / es; // the lens height only (no 0.14 walk cheat: the front view stays as approved)
      return [[tcx + bx(sX, 0), S[1]], [tcx + bx(eX, eZ), ey0 + dm(bd(eX, eZ))], [tcx + bx(hX, hZ), hy0 + dm(bd(hX, hZ))]];
    }
    const fr0: [P2, P2, P2] = [S, [ex, ey0], [hx, hy0]];
    if (SO <= 0 || ph === undefined) return fr0;
    // r10 (user on the night walk: "one hand on one side and the other behind"): side-on both shoulders sit at the torso
    // middle and the arms swing along the walk in opposite phase. r12 (user: r10 "swings too fast, like it bounces off
    // something"): a two-bone pendulum instead of a hand sliding on a line, so the hand rises on an arc and slows at the
    // ends; ~30 % less travel; the forearm drags behind the elbow (the elbow flexes on the back swing, near straight on
    // the forward swing), so the elbow turns first and the hand follows through instead of reversing on the same frame.
    // phase: the opposite leg is furthest ahead at its contact (leg fwd ~ cos), so the arm follows cos with a ~2 f trail
    // (`sw` is a sine: a quarter cycle late, the arm peaked while the legs passed)
    // reach as r10 (the hand clears the torso edge ahead / behind), the arc's rise halved so it sways, not flaps
    const t = two * (phase + ph - (WALK2 ? -0.175 : 0.1)) + Math.PI / 2, L1 = 0.38 * HH, L2 = 0.42 * HH, Ss: P2 = [tcx, S[1] + 0.06 * HH];
    const a1 = rad(42) * Math.sin(t), a2 = a1 + rad(14 - 12 * Math.cos(t) + 6 * Math.sin(t)); // flex 1-27 deg, never hyperextends
    const ey = L1 - 0.5 * L1 * (1 - Math.cos(a1)), E: P2 = [Ss[0] + WDIR * L1 * Math.sin(a1), Ss[1] + ey];
    const sd: [P2, P2, P2] = [Ss, E, [E[0] + WDIR * L2 * Math.sin(a2), E[1] + L2 - 0.5 * L2 * (1 - Math.cos(a2))]];
    return fr0.map((p, i) => lerp2(p, sd[i], SO)) as [P2, P2, P2];
  };
  // the arms trail the legs by ~2 f (follow-through); after a stop `armSwing` carries the last swing out
  // r12: walks follow cos (the opposite leg is furthest ahead at its contact, phase 0) with a ~2 f trail; the old sine
  // put the arm a quarter cycle late (fastest while the legs were at full stride). Runs keep their pump timing.
  const sw = walk ? (mode === "run" ? 1.6 * Math.sin(two * (phase - 0.1)) : Math.cos(two * (phase - (WALK2 ? -0.175 : 0.1)))) * (1 + 0.2 * Math.abs(sY)) : clamp(opts.armSwing ?? 0, -1.2, 1.2);
  // run (ref 05 f262-285): bent arms pump, forward hand up at the chest, back hand low behind the hip
  const pump = (side: number, fwd: number): [P2, P2, P2] => {
    const S = sh(side), F = clamp(fwd, -1, 1);
    const E: P2 = [tcx + side * (0.95 * T.a + 12 * u + 4 * u * Math.abs(F)) + sY * F * side * 26 * u, S[1] + (0.36 + 0.06 * F) * HH];
    const Hd: P2 = [tcx + side * (0.75 * T.a + 4 * u - 16 * u * Math.max(0, F) * Math.abs(cY)) + sY * F * side * 46 * u, S[1] + (0.5 - 0.3 * Math.max(0, F) + 0.12 * Math.max(0, -F)) * HH];
    return [S, E, Hd];
  };
  // rifle at the order: butt by the right hip, held by the hanging right hand, muzzle past the crown
  const R0: P2 = [300 + 47 * u, torsoBot + 0.12 * HH], R1: P2 = [300 + 64 * u, crown - 0.32 * HH];
  const ov = opts.arms ?? {};
  const rifle = !!o.rifle && !ov.r && (mode === "march" || mode === "stand" || mode === "stroll");
  type Arm = { pts: [P2, P2, P2]; front: boolean; hold?: Hold; coat?: number; cat?: CatOpts; sharp?: boolean; size?: number; fw?: number; flat?: boolean; smear?: number; pump?: number; dirty?: boolean; over?: boolean };
  // r12e: how far a standing arm has come round in front of the torso (its shoulder's depth), 0..1 smoothstep
  const fwOf = (side: number) => { if (walk) return 0; const t = clamp((-side * bS - 0.25) / 0.5, 0, 1); return t * t * (3 - 2 * t); };
  const arms: Arm[] = [];
  // turn fix 2026-11-07 (turn sheet out/harald/turn): a posed arm (and its prop) rides the body frame like a hanging arm: elbow and
  // hand get a body depth (front-held deeper), turn with th and drop with the lens height. Its layer swaps (fw 0/1, no alpha ghost)
  // where its depth crosses the torso plane, which happens beside the silhouette, so the swap never shows. abs arms are pinned to
  // world points already and are left alone.
  const turnArm = (a: Arm): Arm => {
    if (Math.abs(th) < 0.5 && Math.abs(EK.m) < 1e-3) return a;
    const zE = a.front ? 0.45 * T.a : -0.15 * T.a, zH = a.front ? 0.95 * T.a : 0.2 * T.a, zs = [0, zE, zH];
    const pts = a.pts.map((q, i) => { const X = q[0] - tcx; return [tcx + bx(X, zs[i]), q[1] + (bd(X, zs[i]) * EK.m) / Math.max(0.05, EK.k)] as P2; }) as [P2, P2, P2];
    return { ...a, pts, front: false, fw: bd(a.pts[2][0] - tcx, zH) > 0.12 * T.a ? 1 : 0, flat: true };
  };
  const posed = (side: -1 | 1, a: ArmPose): Arm => (a.abs ? posed0(side, a) : turnArm(posed0(side, a)));
  const posed0 = (side: -1 | 1, a: ArmPose): Arm => {
    const S = sh(side);
    if (a.abs) {
      const c = Math.cos(-rad(A)), s2 = Math.sin(-rad(A)), dx = a.h[0] - 300, dy = a.h[1] - hipY;
      const Hd: P2 = [300 + dx * c - dy * s2, hipY + dx * s2 + dy * c]; // undo the body tilt the arm is drawn inside
      const vx = Hd[0] - S[0], vy = Hd[1] - S[1], L = Math.hypot(vx, vy) || 1, La = (a.len ?? 1.3) * HH;
      let bend = L < La ? Math.sqrt((La / 2) ** 2 - (L / 2) ** 2) : 0;
      if (a.natural) bend = Math.min(bend, 0.2 * L + 0.04 * HH); // pudding 11-11 (user: "the hands still the same"): a short reach kept the full bone length = loops round the cup; a gentle elbow instead
      let px = -vy / L, py = vx / L; // the perpendicular that points down / away from the body
      if (a.natural) { const sc = (qx: number, qy: number) => qx * side + 0.55 * qy; if (sc(-px, -py) > sc(px, py)) { px = -px; py = -py; } } // out first, then down
      else if (py < 0 || (Math.abs(py) < 0.2 && px * side < 0)) { px = -px; py = -py; }
      // hands above the chin: the elbow swings out past the side of the head (a straight arm hid behind it, so a cat held
      // overhead read as sitting on the head); blend in as the hand rises from the chin to the crown
      const up = clamp((chin - Hd[1]) / (chin - (hc - H.b)), 0, 1);
      const E0: P2 = [S[0] + vx / 2 + px * bend, S[1] + vy / 2 + py * bend], E1: P2 = [300 + (Math.abs(Hd[0] - 300) > 0.3 * H.a ? Math.sign(Hd[0] - 300) : side) * 1.22 * H.a, hc + 0.1 * HH]; // a hand across the body takes the elbow with it (behind the head, not over it)
      return { pts: [S, lerp2(E0, E1, up), Hd], front: !!a.front, hold: a.hold, coat: a.coat, cat: a.cat, sharp: up > 0.5, size: a.size, smear: a.smear, pump: a.pump, dirty: a.dirty, over: a.over };
    }
    return { pts: [S, [S[0] + a.e[0] * HH, S[1] + a.e[1] * HH], [S[0] + a.h[0] * HH, S[1] + a.h[1] * HH]], front: !!a.front, hold: a.hold, coat: a.coat, cat: a.cat, sharp: a.sharp, size: a.size, smear: a.smear, pump: a.pump, dirty: a.dirty, over: a.over };
  };
  if ((ov.l || ov.r) && (mode !== "fall" || opts.fallArms)) { // r10: posed arms while seated too (the pharaoh petting his cat on the throne); V-2 ride: flailing while falling (opt-in)
    arms.push(ov.l ? posed(-1, ov.l) : { pts: hang(-1, -sw, 0.5), front: false, fw: fwOf(-1) });
    arms.push(ov.r ? posed(1, ov.r) : { pts: hang(1, sw, 0), front: false, fw: fwOf(1) });
    // a cat held in both hands: the left hand grips the cat's other side (drawHold "cat" puts it 0.38 HH left)
    if (ov.r?.hold === "cat" && ov.l) { const R = arms[1].pts[2], L0 = arms[0].pts; arms[0].pts = [L0[0], L0[1], [R[0] - 0.38 * HH * (ov.r.size ?? 1), R[1]]]; }
  } else if (mode === "sit") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.1 * T.a + 6 * u), sh(side)[1] + 0.4 * HH], [tcx + side * (1.2 * T.a + 10 * u), torsoBot + 0.04 * HH]], front: false });
  else if (mode === "fall") for (const side of [-1, 1]) arms.push({ pts: [sh(side), [tcx + side * (1.15 * T.a + 12 * u), sh(side)[1] - 0.25 * HH], [tcx + side * (1.3 * T.a + 24 * u), sh(side)[1] - 0.68 * HH]], front: false });
  else if (mode === "run" && !rifle && wave === undefined && !prop) for (const side of [-1, 1] as const) arms.push({ pts: pump(side, (side < 0 ? -sw : sw) / 1.6), front: false, sharp: true });
  else {
    // the forward-swinging hand passes IN FRONT of the belly (ref 13 f500-509): swap the layer past the swing's middle
    // side-on the near arm stays in front of the torso and the far one behind it for the whole cycle (r10 swapped layers
    // mid-swing, a pop on every pass)
    const fr = (v: number, side: number) => walk && (SO > 0.5 ? side === WDIR : v > 0.3 && Math.abs(cY) > 0.5);
    arms.push({ pts: prop === "shako" ? hang(-1, 0) : hang(-1, -sw, 0.5), front: prop !== "shako" && fr(-sw, -1), fw: prop === "shako" ? 0 : fwOf(-1) });
    if (rifle) {
      const G = lerp2(R0, R1, 0.1);
      arms.push({ pts: [sh(1), [tcx + 1.12 * T.a + 5 * u, sh(1)[1] + 0.45 * HH], G], front: false });
    } else if (wave !== undefined) {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.1 * T.a + 10 * u + 3 * u * wave, S[1] - 0.22 * HH], [tcx + 1.18 * T.a + 16 * u + 12 * u * wave, S[1] - 0.6 * HH]], front: false });
    } else if (prop === "icecream") {
      const S = sh(1);
      arms.push({ pts: [S, [tcx + 1.05 * T.a + 4 * u, S[1] + 0.45 * HH], [tcx + 0.5 * T.a, S[1] + 0.4 * HH]], front: true });
    } else if (Array.isArray(prop)) {
      const S = sh(1), k = clamp(prop[1], 0, 1);
      const E = lerp2([tcx + 1.1 * T.a + 10 * u, S[1] - 0.15 * HH], [tcx + 1.2 * T.a + 10 * u, S[1] + 0.3 * HH], k);
      const Hd = lerp2([tcx + 1.15 * T.a + 14 * u, S[1] - 0.55 * HH], [tcx + 1.45 * T.a + 22 * u, S[1] + 0.35 * HH], k);
      arms.push({ pts: [S, E, Hd], front: true });
    } else arms.push({ pts: hang(1, sw, 0), front: fr(sw, 1), fw: fwOf(1) });
  }
  const holdOf0 = (a: Arm) => drawHold(p, a.hold!, a.pts[2], [a.pts[2][0] - a.pts[1][0], a.pts[2][1] - a.pts[1][1]], u, HH, a.coat ?? 0, a.cat, a.size);
  // turn fix: flat props (shields, banners, icons, books) foreshorten with cos(turn) about the hand and mirror in the back half
  const holdOf = (a: Arm) => {
    if (!a.flat || !FLAT_HOLDS.has(a.hold as string) || Math.abs(bC) > 0.995) return holdOf0(a);
    const g = p.g, [hx, hy] = p.P(a.pts[2][0], a.pts[2][1]), sx = (bC < 0 ? -1 : 1) * Math.max(0.22, Math.abs(bC));
    g.save(); g.translate(hx, hy); g.scale(sx, 1); g.translate(-hx, -hy); holdOf0(a); g.restore();
  };
  // raised arms bend at the elbow (two straight bones); hanging / reaching arms stay one soft curve
  const armLine = (a: Arm) => (a.sharp ? [a.pts[0], a.pts[1], a.pts[2]] : curve(a.pts[0], a.pts[1], a.pts[2]));
  if (o.dress && robeK >= 0 && robeK < 1) arms.length = 0; // scene E1: while robing, the arms hold the robe's hem (drawn over it below)
  // goon gag (goon test, ref f15-60): 3-5 ghost forearms + fists stacked ~0.5 head along the stroke, white-rimmed, the solid
  // copy riding the cycle, three "( (" arcs each side of the fist. The upper arm stays put; the whole forearm slides
  // (the elbow follows at 55 %) so the copies stack like the ref and never fan from the elbow
  const smearArm = (a: Arm) => {
    const [S, E, Hh] = a.pts, k = clamp(a.smear!, 0, 1), amp = (0.1 + 0.16 * k) * HH, n = 2 + Math.round(5 * k), nArc = 2 + Math.round(3 * k), g = p.g; // gooning sheet verifier: the escalation must show in the count
    const hidden = !!a.flat && !a.fw; // turn sheet: seen from behind the hand is in front of him: no white ghosts or arcs past the body
    const fore = (dy: number): P2[] => [[E[0], E[1] + 0.55 * dy], [Hh[0], Hh[1] + dy]];
    const dyN = amp * Math.sin(2 * Math.PI * (a.pump ?? 0));
    p.stroke([S, [E[0], E[1] + 0.55 * dyN]], 6.4 * u, armCol);
    g.save(); g.globalAlpha *= 0.42 + 0.18 * (1 - k);
    if (!hidden) for (let i = 0; i < n; i++) { const dy = amp * ((2 * i) / (n - 1) - 1); p.stroke(fore(dy), 10 * u, "#ffffff"); p.dot(Hh[0], Hh[1] + dy, 10.5 * u, "#ffffff"); }
    if (!hidden) for (let i = 0; i < n; i++) { const dy = amp * ((2 * i) / (n - 1) - 1); p.stroke(fore(dy), 6.4 * u, mix(armCol, "#c9cde8", 0.45)); p.dot(Hh[0], Hh[1] + dy, 7.5 * u, mix(INK, "#c9cde8", 0.45)); }
    g.restore();
    p.stroke(fore(dyN), 6.4 * u, armCol); if (HANDC) hDot(p, Hh[0], Hh[1] + dyN, 7.5 * u, u); else p.dot(Hh[0], Hh[1] + dyN, 7.5 * u, INK);
    if (!hidden) for (const side of [-1, 1]) for (let j = 0; j < nArc; j++) {
      const x = Hh[0] + side * (17 + 9 * j) * u, ry = amp * (1.05 - 0.1 * j), a0 = side > 0 ? -55 : 125, a1 = side > 0 ? 55 : 235;
      p.arc(x - side * 0.5 * ry, Hh[1], 0.5 * ry, ry, a0, a1, 5.2 * u, INK); p.arc(x - side * 0.5 * ry, Hh[1], 0.5 * ry, ry, a0, a1, 2.4 * u, "#ffffff");
    }
  };
  const drawArm = (a: Arm) => {
    if (a.smear) { smearArm(a); return; }
    p.stroke(armLine(a), 6.4 * u, armCol); // thin raised ink arms read as strings at 5.2
    if (o.armbands) { const q = lerp2(a.pts[0], a.pts[1], 0.6); p.ell(q[0], q[1], 6 * u, 4 * u, o.armbands, 1.4 * u); }
    const keep = HANDC; if (a.dirty && HANDC) HANDC = POLISH;
    if (a.hold && a.hold !== "cat" && a.hold !== "cat1") holdOf(a); else if (HANDC) hDot(p, a.pts[2][0], a.pts[2][1], 5.5 * u, u); else p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u, LIMB);
    HANDC = keep;
  };
  // thief bell: the holstered revolver hanging from the gun belt on his right hip (body frame, turns with th)
  const holster = (inFront: boolean) => {
    if (!o.gunbelt || mode === "fall") return;
    const L = rad(th) - 1.2, dep = Math.cos(L); if ((dep > -0.12) !== inFront) return;
    const x = tcx + 1.02 * T.a * Math.sin(L), y0 = torsoBot - 0.1 * HH;
    if (o.holster3d) { HOLSTER3D?.(p, o, tcx + 0.9 * T.a * Math.sin(L), torsoBot - 0.13 * HH, L, u, HH, false); return; } // on the belt, at the hip's edge
    const sd = Math.sin(L) < 0 ? -1 : 1, lc = shade(o.gunbelt, 0.92);
    p.poly([[x - sd * 6 * u, y0 - 0.16 * HH], [x + sd * 1 * u, y0 - 0.2 * HH], [x + sd * 5 * u, y0 - 0.12 * HH], [x + sd * 2 * u, y0 + 0.02 * HH], [x - sd * 7 * u, y0 + 0.01 * HH]], "#6a3e22", 1.4 * u); // the walnut grip
    p.ell(x - sd * 1 * u, y0 - 0.2 * HH, 2.4 * u, 2 * u, "#5c6068", 1 * u); // the hammer spur
    const hp2: P2[] = [[x - 9 * u, y0 - 0.03 * HH], [x + 9 * u, y0 - 0.03 * HH], [x + 8 * u + sd * 3 * u, y0 + 0.36 * HH], [x + sd * 3 * u, y0 + 0.44 * HH], [x - 6 * u + sd * 3 * u, y0 + 0.36 * HH]];
    p.shadedFill(hp2, lc, mul(lc, SH_CLOTH), light, 10 * u, 0.4); p.poly(hp2, null, 1.6 * u);
    p.stroke([[x - 7 * u, y0 + 0.05 * HH], [x + 7 * u, y0 + 0.05 * HH]], 1.6 * u, shade(lc, 0.62)); // the loop strap
    { const g = p.g; g.save(); g.setLineDash([1.6 * u, 1.6 * u]); p.stroke([[x - 6 * u + sd * u, y0 + 0.1 * HH], [x - 4 * u + sd * 3 * u, y0 + 0.34 * HH]], 0.8 * u, mix(lc, "#f4e6c8", 0.45)); g.restore(); } // the stitching
  };
  // behind the body: rifle, sword, arms
  if (rifle) {
    p.band([R0, R1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(R0, R1, 0.6), R1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (o.sword && mode !== "sit") {
    const s0: P2 = [tcx - 0.75 * T.a, torsoBot - 0.2 * HH];
    p.band([s0, [s0[0] - Math.sin(rad(25)) * 0.8 * HH, s0[1] + Math.cos(rad(25)) * 0.8 * HH]], "#c9ccd2", 3 * u, 1.2 * u, "round");
  }
  if (opts.sack && !back) sackBack(p, opts.sack, tcx, chin, torsoBot, W, HH, u, light, ow);
  for (const a of arms) if (!a.front) drawArm(a);
  holster(false);
  // Egypt: royal cape hanging behind the shoulders, the archer's quiver slung over the right shoulder
  // turn fix 2026-11-07: ONE cape for every view (it switched on the `back` flag: thin edges until ~167 deg, then the whole cape in one
  // frame). Shoulder + hem corners sit in the body frame behind the back (Z < 0) and turn with th; it is drawn behind the body while
  // the chest faces the lens (bC >= 0) and over it once the back does, swapping edge-on at 90 deg where it is a sliver
  const capeAt = () => {
    const hemY = dress ? torsoBot + (o.hem ?? 0.5) * HH : sole - 0.3 * HH, cs = (opts.capeSway ?? 0) * u, sw = dress ? 0.36 * W : 0.8 * T.a;
    const c = (X: number, Z: number, y: number, s = 0): P2 => [tcx + bx(X, Z) + s, y + (bd(0, Z) * EK.m) / Math.max(0.05, EK.k)]; // one height drop per row (per-corner drops twisted it into a bow-tie in high views)
    const z0 = -0.55 * T.a, z1 = -0.85 * T.a;
    const cp: P2[] = [c(-sw, z0, chin + 0.02 * HH), c(sw, z0, chin + 0.02 * HH), c(0.66 * W, z1, hemY + 0.04 * HH, cs), c(-0.66 * W, z1, hemY + 0.04 * HH, cs)];
    p.gradFill(cp, o.cape!, mul(o.cape!, SH_CLOTH), light);
    if (dress) p.clip(cp, () => { p.band([[0, hemY - 0.03 * HH], [600, hemY - 0.03 * HH]], "#f3c84a", 0.06 * HH, 0); if (o.trim === "#d8a83e") for (const k of [[3, 0], [2, 1]]) p.band([lerp2(cp[k[0]], cp[k[1]], 0.06), lerp2(cp[k[1]], cp[k[0]], 0.02)], "#e2b14a", 0.05 * HH, 0); }); // gold hem (+ Harald's embroidered border)
    p.poly(cp, null, ow * 0.85);
  };
  const capeFront = !!o.cape && mode !== "fall" && bC < 0;
  if (o.cape && mode !== "fall" && !capeFront) capeAt();
  if (o.quiver && !back && mode !== "fall") quiverOn(p, [tcx - 0.45 * T.a, torsoBot - 0.15 * HH], [tcx + 1.05 * T.a, chin - 0.42 * HH], u, HH);
  if (kDrop > 0) p.clip([[-1e4, -1e4], [1e4, -1e4], [1e4, dropTop ?? 1e4], [-1e4, dropTop ?? 1e4]], () => { // Ghost Army: white boxers with a blue stripe showing under the jacket, legs bare to the cuffs (mid-drop: only down to the waistband)
    const bp = tunicPts(tcx, torsoBot - 0.2 * HH, torsoBot + 0.3 * HH, 0.34 * W, 0.37 * W, 0.08 * HH);
    p.crescent(bp, "#f4f1ea", mul("#f4f1ea", SH_BODY_C), lightH, 0.8 * T.a, 0.1 * T.a, 0.15 * T.a, "#ffffff");
    p.clip(bp, () => { for (const k of [-0.18, 0.18]) p.band([[tcx + k * W, torsoBot - 0.3 * HH], [tcx + k * W, torsoBot + 0.4 * HH]], "#7aa6d8", 0.035 * HH, 0);
      p.stroke([[tcx, torsoBot + 0.05 * HH], [tcx, torsoBot + 0.3 * HH]], 1.4 * u, "#b9b6c8"); });
    p.inkRing(bp, ow, thick);
  });
  // torso / dress: shaded fill -> clothing clipped to it -> thick-thin ink ring
  if (dress && o.under) { // the coloured under-tunic hem below the mail
    const hy = mode === "sit" ? torsoBot + 0.3 * HH : torsoBot + ((o.hem ?? 0.5) + 0.16) * HH;
    const up = tunicPts(tcx, torsoBot - 0.2 * HH, hy, 0.36 * W, 0.44 * W, 0.12 * HH);
    p.crescent(up, o.under, mul(o.under, SH_BODY_C), lightH, 0.8 * T.a, 0.1 * T.a, 0.15 * T.a, mix(o.under, "#e4f4ff", 0.42)); p.inkRing(up, ow, thick); // v9b: the round-6 highlights on robes too
  }
  // scene E1 (user 2026-11-07: "show them wearing their uniforms"): the dress layer is a function so the robe pull-on can
  // draw it a second time over the head (opts.robe < 1: a dark cassock underneath, the gold robe sliding down from above)
  const CASSOCK = "#3b2d42";
  const dressLayer = (o: Outfit) => {
    // refs 02/06/07: a narrow straight tunic no wider than the head, slight A-line, arms hanging outside it, the walking
    // stick legs visible below the hem (the old full-length bell robe hid the legs, so robed walkers slid)
    const seatedLong = mode === "sit" && (o.hem ?? 0.5) > 0.8; // ref 11 (the widow in her rocking chair)
    const hemY = seatedLong ? sole - 0.13 * HH : mode === "sit" ? torsoBot + Math.min(o.hem ?? 0.5, 0.28) * HH : torsoBot + (o.hem ?? 0.5) * HH; // sitting short: the skirt ends on the lap, knees + shins show
    const dp0 = tunicPts(tcx, chin - 0.04 * HH, hemY, 0.33 * W, seatedLong ? 0.5 * W : 0.41 * W + (hemY - torsoBot) * 0.03, 0.17 * HH);
    // v6 cloth motion (user: "the clothing doesn't move like the Grave Bell video"): below the waist a long skirt swings
    // against the body rock a beat behind the step and flares at each stride, more toward the hem; the waist stays put
    const longSkirt = (o.hem ?? 0.5) > 0.8 && mode !== "sit", swing = longSkirt && walk ? 0.055 * W * Math.sin(two * (phase - 0.14)) : 0, flare = longSkirt && walk ? 0.03 * W * Math.abs(Math.cos(two * phase)) : 0;
    const dp: P2[] = swing || flare ? dp0.map(([x, y]) => { const k = Math.max(0, (y - torsoBot) / Math.max(1, hemY - torsoBot)) ** 1.6; return [x + swing * k + Math.sign(x - tcx) * flare * k, y] as P2; }) : dp0;
    // v9b (user: "you forgot the highlights the characters should have"): robes + tunics get the round-6 body look
    // (lit side flat, far ~35-40 % in the cool SH_BODY_C shadow, a pale strip on the lit edge); it was a plain gradient
    p.crescent(dp, o.dress!, mul(o.dress!, SH_BODY_C), lightH, 0.8 * T.a, 0.1 * T.a, 0.2 * T.a, mix(o.dress!, "#e4f4ff", 0.42));
    p.clip(dp, () => {
      if (o.mail) { // riveted rings: rows of small arcs, offset every other row (reenactor hauberks read as a grey weave)
        const rc = shade(o.dress!, 0.74);
        for (let r = 0, y = chin - 0.04 * HH; y < hemY + 4 * u; r++, y += 8 * u) for (let x = tcx - 0.6 * W + (r % 2) * 5 * u; x < tcx + 0.6 * W; x += 10 * u) p.arc(x, y, 4.2 * u, 3.2 * u, 25, 155, 1.3 * u, rc);
        p.band([[0, hemY - 0.03 * HH], [600, hemY - 0.03 * HH]], shade(o.dress!, 0.75), 0.03 * HH, 0);
      }
      if (o.lamellar) { // Varangian lamellar: small laced steel plates in staggered rows over the chest, mail below the waist
        const lc = "#aeb6c2", ld = "#6f7888";
        for (let r = 0, y = chin + 0.02 * HH; y < torsoBot - 0.1 * HH; r++, y += 0.085 * HH) for (let x = tcx - 0.6 * W + (r % 2) * 0.045 * HH; x < tcx + 0.6 * W; x += 0.09 * HH) {
          const pl: P2[] = [[x - 0.04 * HH, y], [x + 0.04 * HH, y], [x + 0.04 * HH, y + 0.07 * HH], [x, y + 0.085 * HH], [x - 0.04 * HH, y + 0.07 * HH]];
          p.poly(pl, (r + Math.round(x / 9)) % 3 ? lc : "#c3cad4", 1 * u); p.ell(x, y + 0.02 * HH, 1.1 * u, 1.1 * u, ld, 0);
        }
        p.band([[0, chin + 0.02 * HH], [600, chin + 0.02 * HH]], o.trim === "#d8a83e" ? "#d8a83e" : "#b8323a", 0.05 * HH, 1.2 * u); // the red leather edging (ref 26); gilded on Harald
        if (o.trim === "#d8a83e") { const py = chin + 0.3 * HH, pl: P2[] = [[tcx - 0.09 * HH, py - 0.12 * HH], [tcx + 0.09 * HH, py - 0.12 * HH], [tcx + 0.07 * HH, py + 0.06 * HH], [tcx, py + 0.16 * HH], [tcx - 0.07 * HH, py + 0.06 * HH]]; p.poly(pl, "#e2b14a", 1.4 * u); p.ell(tcx, py, 3 * u, 3 * u, "#b8862e", 0.8 * u); } // the gold chest plaque
      }
      if (o.quilt) { // a quilted gambeson: diamond stitching
        const qc = shade(o.dress!, 0.72);
        for (let k = -12; k <= 12; k++) { p.stroke([[tcx + k * 0.12 * HH - 0.8 * HH, chin - 0.2 * HH], [tcx + k * 0.12 * HH + 0.8 * HH, hemY + 0.6 * HH]], 1.2 * u, qc); p.stroke([[tcx + k * 0.12 * HH + 0.8 * HH, chin - 0.2 * HH], [tcx + k * 0.12 * HH - 0.8 * HH, hemY + 0.6 * HH]], 1.2 * u, qc); }
      }
      if (o.brocade) for (let r = 0, y = chin + 0.08 * HH; y < hemY - 0.05 * HH; r++, y += 0.16 * HH) for (let x = tcx - 0.6 * W + (r % 2) * 0.1 * HH; x < tcx + 0.6 * W; x += 0.2 * HH) { // woven crosses + roundels in the gold cloth
        p.band([[x - 0.035 * HH, y], [x + 0.035 * HH, y]], o.brocade, 0.018 * HH, 0); p.band([[x, y - 0.035 * HH], [x, y + 0.035 * HH]], o.brocade, 0.018 * HH, 0);
        p.ell(x + 0.1 * HH, y + 0.08 * HH, 2.2 * u, 2.2 * u, o.brocade, 0);
      }
      if (o.fabric) fabricOn(p, o.fabric, [tcx - 0.8 * W, chin - 0.2 * HH, tcx + 0.8 * W, hemY + 0.2 * HH], ((o.fabricK ?? FAB_K) * HH) / 512, tcx, chin);
      if (o.ww2?.lapels && bC > 0.02) { // a greatcoat / trench coat: wide lapels from the collar, two button rows down to the belt (on the body front: they turn with it)
        const lX = tcx + 0.9 * T.a * bS, lw = Math.sqrt(bC);
        for (const sd of [-1, 1]) {
          const lp: P2[] = [[lX + sd * 0.03 * W * lw, chin - 0.03 * HH], [lX + sd * 0.33 * W * lw, chin - 0.04 * HH], [lX + sd * 0.25 * W * lw, chin + 0.2 * HH], [lX + sd * 0.2 * W * lw, chin + 0.44 * HH], [lX + sd * 0.04 * W * lw, chin + 0.26 * HH]];
          p.poly(lp, o.ww2.lapels, 1.3 * u); p.stroke([lp[1], lp[2]], 1.2 * u, shade(o.ww2.lapels, 0.7));
          for (let i = 0; i < 4; i++) { const y = chin + (0.5 + i * 0.17) * HH; if (y < torsoBot - 0.24 * HH) { p.ell(lX + sd * 0.15 * W * lw, y, 3 * u * lw, 3 * u, INK, 0); p.ell(lX + sd * 0.15 * W * lw, y, 2.3 * u * lw, 2.3 * u, o.buttons ?? shade(o.dress!, 1.3), 0); glint(p, lX + sd * 0.15 * W * lw, y, 2.3 * u); } }
        }
      }
      if (o.ww2?.lapels) {
        if (o.ww2.boards) for (const sd of [-1, 1]) { p.ell(tcx + sd * 0.27 * W, chin + 0.02 * HH, 0.075 * W, 0.028 * HH, o.ww2.boards, 1.1 * u); p.stroke([[tcx + sd * 0.21 * W, chin + 0.02 * HH], [tcx + sd * 0.33 * W, chin + 0.02 * HH]], 1 * u, shade(o.ww2.boards, 0.65)); }
      }
      if (o.trim) p.band([[0, hemY - 0.05 * HH], [600, hemY - 0.05 * HH]], o.trim, 0.07 * HH, 1.4 * u);
      if (seatedLong) { // the lap: a soft fold over the knees, the skirt falling straight from them (two shade folds)
        const ky = torsoBot + 0.16 * HH, fc = shade(o.dress!, 0.62);
        p.stroke(curve([tcx - 0.46 * W, ky + 0.05 * HH], [tcx, ky - 0.05 * HH], [tcx + 0.46 * W, ky + 0.05 * HH], 12), 2.2 * u, fc);
        for (const s2 of [-1, 1]) p.stroke([[tcx + s2 * 0.12 * W, ky + 0.06 * HH], [tcx + s2 * 0.16 * W, hemY - 0.08 * HH]], 1.6 * u, fc);
        p.band([[0, ky - 0.02 * HH], [600, ky - 0.02 * HH]], "rgba(255,255,255,0.10)", 0.05 * HH, 0);
      }
      if (o.orphrey) { p.band([[0, hemY - 0.06 * HH], [600, hemY - 0.06 * HH]], o.orphrey, 0.09 * HH, 1.4 * u); p.band([[tcx, chin], [tcx, hemY]], o.orphrey, 0.12 * HH, 1.4 * u);
        for (let y = chin + 0.15 * HH; y < hemY - 0.1 * HH; y += 0.16 * HH) p.ell(tcx, y, 2.6 * u, 2.6 * u, "#d8473a", 0.9 * u); }
      if (!o.girdle) p.band([[0, torsoBot - 0.16 * HH], [600, torsoBot - 0.16 * HH]], o.belt ?? shade(o.dress!, 0.55), (o.trim === "#d8a83e" ? 0.12 : 0.08) * HH, 1.4 * u);
      if (!o.girdle && o.belt) { p.band([[tcx - 0.05 * HH, torsoBot - 0.16 * HH], [tcx + 0.05 * HH, torsoBot - 0.16 * HH]], "#e2c46a", 0.07 * HH, 1.1 * u); glint(p, tcx, torsoBot - 0.16 * HH, 0.05 * HH); // the buckle
        if (o.trim === "#d8a83e") for (const dx of [-0.24, -0.13, 0.13, 0.24]) p.ell(tcx + dx * W, torsoBot - 0.16 * HH, 2.6 * u, 2.6 * u, "#e2b14a", 0.8 * u); } // gold belt studs
      if (!o.mail && !o.orphrey) p.stroke([[tcx, chin + 0.02 * HH], [tcx, torsoBot - 0.2 * HH]], 1.6 * u, shade(o.dress!, 0.7)); // the tunic's front seam
      if (o.neck) p.band(curve([tcx - 0.3 * W, chin - 0.02 * HH], [tcx, chin + 0.2 * HH], [tcx + 0.3 * W, chin - 0.02 * HH], 12), o.neck, 0.07 * HH, 1.2 * u);
      if (o.omophorion) { // the bishop's omophorion: a broad white band round the shoulders, meeting on the chest, one end down the front, black crosses
        const om = o.omophorion, bw = 0.15 * HH, yC = chin + 0.42 * HH;
        p.band(curve([tcx - 0.55 * W, chin + 0.02 * HH], [tcx - 0.1 * W, yC - 0.1 * HH], [tcx, yC], 10), om, bw, 1.4 * u);
        p.band(curve([tcx + 0.55 * W, chin + 0.02 * HH], [tcx + 0.1 * W, yC - 0.1 * HH], [tcx, yC], 10), om, bw, 1.4 * u);
        p.band([[tcx, yC - 0.05 * HH], [tcx, hemY - 0.02 * HH]], om, bw, 1.4 * u);
        const cr = (x: number, y: number) => { p.band([[x - 0.045 * HH, y], [x + 0.045 * HH, y]], "#2a2030", 0.025 * HH, 0); p.band([[x, y - 0.045 * HH], [x, y + 0.045 * HH]], "#2a2030", 0.025 * HH, 0); };
        for (const y of [yC + 0.25 * HH, yC + 0.65 * HH, yC + 1.05 * HH]) if (y < hemY - 0.08 * HH) cr(tcx, y);
        cr(tcx - 0.3 * W, chin + 0.2 * HH); cr(tcx + 0.3 * W, chin + 0.2 * HH);
        p.band([[tcx - bw / 2, hemY - 0.05 * HH], [tcx + bw / 2, hemY - 0.05 * HH]], "#e2b14a", 0.04 * HH, 0); // gold fringe
      }
    });
    p.inkRing(dp, ow, thick);
    if (o.girdle) { // a cord girdle knotted at the front of the hips, two long ends hanging (12th-c. bliaut)
      const gy = torsoBot - 0.08 * HH;
      p.band(curve([tcx - 0.36 * W, gy - 0.06 * HH], [tcx, gy + 0.04 * HH], [tcx + 0.36 * W, gy - 0.06 * HH], 10), o.girdle, 0.045 * HH, 1.2 * u);
      p.ell(tcx, gy + 0.02 * HH, 4.2 * u, 3.6 * u, o.girdle, 1.2 * u);
      for (const k of [-1, 1]) p.band([[tcx + k * 2 * u, gy + 0.03 * HH], [tcx + k * 6 * u, gy + 0.75 * HH]], o.girdle, 0.03 * HH, 1 * u, "round");
    }
    if (o.mantle && !back) { // the mantle: pinned at his right shoulder (screen left) with a gold brooch, swept across the chest
      const b0: P2 = [tcx - 0.3 * W, chin + 0.06 * HH], mp: P2[] = [b0, [tcx + 0.4 * W, chin + 0.02 * HH], [tcx + 0.46 * W, chin + 0.5 * HH], [tcx + 0.4 * W, torsoBot - 0.05 * HH], [tcx + 0.16 * W, torsoBot - 0.18 * HH], [tcx - 0.2 * W, chin + 0.36 * HH]];
      p.gradFill(mp, o.mantle, mul(o.mantle, SH_CLOTH), light);
      p.clip(mp, () => p.band([[tcx + 0.42 * W, chin + 0.1 * HH], [tcx - 0.22 * W, chin + 0.5 * HH]], "#f3c84a", 0.05 * HH, 0));
      p.inkRing(mp, ow * 0.85, thick);
      p.ell(b0[0], b0[1], 7 * u, 7 * u, "#f0c24a", 1.6 * u); p.ell(b0[0], b0[1], 3 * u, 3 * u, "#d8473a", 0);
    }
  };
  if (dress) dressLayer(robeK < 1 ? { ...o, dress: CASSOCK, brocade: undefined, orphrey: undefined, omophorion: undefined, trim: undefined } : o);
  else {
    // round 6 (refs 04 f0 / f360, 13 f60): two-tone split: lit side flat, the far ~35-40 % of the width at ~0.8 with a
    // ~10 % soft terminator, pale strip on the lit edge
    p.crescent(tp, o.jacket, mul(o.jacket, SH_BODY_C), lightH, 0.8 * T.a, 0.1 * T.a, 0.2 * T.a, mix(o.jacket, "#e4f4ff", 0.42));
    p.clip(tp, () => {
      const fX = tcx + 0.9 * T.a * bS, fw = Math.sqrt(Math.max(0, bC)), front = bC > 0.02;
      if (o.pattern) { // thief bell r2: plaid flannel (multiplied bands + thin over-check), ribbed knit (vertical ribs), pinstripe
        const g = p.g, P = o.pattern, x0 = tcx - 1.7 * T.a, x1 = tcx + 1.7 * T.a, y0 = chin - 0.3 * HH, y1 = torsoBot + 0.3 * HH;
        if (P.kind === "plaid") { const s = 0.2 * HH, w = 0.075 * HH; g.save(); g.globalCompositeOperation = "multiply";
          for (let x = x0 + ((tcx - x0) % s); x < x1; x += s) p.band([[x, y0], [x, y1]], P.c, w, 0);
          for (let y = y0; y < y1; y += s) p.band([[x0, y], [x1, y]], P.c, w, 0); g.restore();
          for (let x = x0 + ((tcx - x0) % s) + s / 2; x < x1; x += s) p.stroke([[x, y0], [x, y1]], 1.1 * u, P.c2 ?? "#f3e6c8");
          for (let y = y0 + s / 2; y < y1; y += s) p.stroke([[x0, y], [x1, y]], 1.1 * u, P.c2 ?? "#f3e6c8"); }
        else if (P.kind === "knit") { let k = 0; for (let x = x0; x < x1; x += 3.4 * u, k++) p.stroke([[x, y0], [x, y1]], 1.3 * u, k % 2 ? shade(o.jacket, 0.84) : mix(o.jacket, "#ffffff", 0.1));
          p.band([[x0, torsoBot - 0.06 * HH], [x1, torsoBot - 0.06 * HH]], shade(o.jacket, 0.9), 0.1 * HH, 0); for (let x = x0; x < x1; x += 2.4 * u) p.stroke([[x, torsoBot - 0.11 * HH], [x, torsoBot]], 1 * u, shade(o.jacket, 0.72)); } // + the ribbed hem
        else for (let x = x0; x < x1; x += 4.5 * u) p.stroke([[x, y0], [x, y1]], 0.8 * u, P.c);
      }
      if (o.tank) { // Heist (CJ): a sleeveless tank: bare shoulders through deep armholes + a scoop neck (front) / shallow scoop (back)
        const sh = mul(skin, SH_SKIN_C);
        for (const sd of [-1, 1]) p.ell(tcx + sd * 1.1 * T.a, chin + 0.02 * HH, 0.36 * T.a, 0.36 * HH, sd * bS > 0 ? skin : sh, 1.3 * u);
        const bw = Math.sqrt(Math.max(0, -bC)), nx = front ? fX : tcx - 0.9 * T.a * bS, nw = 0.36 * T.a * Math.max(0.3, front ? fw : bw), nd = (front ? 0.12 : 0.06) * HH, y0 = chin - 0.2 * HH;
        if (front || bw > 0.15) p.poly(curve([nx - nw, y0], [nx, 2 * (chin + nd) - y0], [nx + nw, y0], 14), skin, 1.3 * u);
      }
      if (o.stripes) { // convict stripes (user refs 3 + 4): even horizontal bands sagging a little round the body, multiplied so the two-tone shading stays
        const g = p.g, sw = 0.09 * HH; g.save(); g.globalCompositeOperation = "multiply";
        for (let y = chin + 0.02 * HH; y < torsoBot + 0.1 * HH; y += 2 * sw) p.band(curve([tcx - 1.4 * T.a, y - 0.03 * HH], [tcx, y + 0.03 * HH], [tcx + 1.4 * T.a, y - 0.03 * HH], 12), o.stripes, sw, 0);
        g.restore();
      }
      if (o.vest) { // the vest / suit jacket over the shirt: shaded like the body, the shirt showing in a V down the front
        p.crescent(tp, o.vest, mul(o.vest, SH_BODY_C), lightH, 0.8 * T.a, 0.1 * T.a, 0.2 * T.a, mix(o.vest, "#e4f4ff", 0.42));
        if (front) { const vw = 0.42 * T.a * fw; p.poly([[fX - vw, chin - 0.08 * HH], [fX + vw, chin - 0.08 * HH], [fX, chin + (o.tie && !o.wing ? 0.62 : 0.5) * HH]], o.jacket, 1.6 * u);
          for (const sd of [-1, 1]) p.stroke([[fX + sd * vw * 0.9, chin - 0.04 * HH], [fX + sd * 0.1 * T.a * fw, chin + 0.5 * HH]], 1.2 * u, shade(o.vest, 0.7)); } // lapel edges
      }
      if (o.suit) { // V-2 ride (Churchill): the open suit coat: its two fronts over the waistcoat, satin-faced lapels, a pocket square
        const sc = o.suit, X0 = tcx - 2 * T.a, X1 = tcx + 2 * T.a, yT = chin - 0.3 * HH, yB = torsoBot + 0.4 * HH;
        if (!front) p.crescent(tp, sc, mul(sc, SH_BODY_C), lightH, 0.8 * T.a, 0.1 * T.a, 0.2 * T.a, mix(sc, "#e4f4ff", 0.42));
        else {
          const g0 = 0.5 * T.a * fw, g1 = 0.3 * T.a * fw, yM = chin + 0.62 * HH; // the gap: wide at the collar, closing to the button, opening below
          const edge = (sd: number): P2[] => [[fX + sd * g0, chin - 0.1 * HH], [fX + sd * 0.17 * T.a * fw, yM], [fX + sd * g1, torsoBot + 0.05 * HH], [fX + sd * 0.55 * T.a * fw, yB]];
          for (const sd of [-1, 1]) { const e = edge(sd), pts: P2[] = [[sd < 0 ? X0 : X1, yT], ...e, [sd < 0 ? X0 : X1, yB]];
            p.gradFill(pts, sc, mul(sc, SH_BODY_C), light); p.stroke(e.slice(0, 3), 1.6 * u, INK);
            const lap: P2[] = [[fX + sd * g0, chin - 0.1 * HH], [fX + sd * (g0 + 0.28 * T.a * fw), chin + 0.02 * HH], [fX + sd * (g0 + 0.12 * T.a * fw), chin + 0.14 * HH], [fX + sd * 0.17 * T.a * fw, yM]];
            p.poly(lap, mix(sc, "#8890a8", 0.22), 1.2 * u); p.stroke([lap[0], lap[3]], 1.1 * u, mix(sc, "#c8d0e8", 0.35)); } // satin facing + its sheen
          p.ell(fX + 0.2 * T.a * fw, yM + 0.02 * HH, 3.2 * u * Math.max(0.4, fw), 3.2 * u, shade(sc, 1.6), 1 * u); // the one fastened button
          if (o.square) { const lon = rad(th) + 0.62, k = Math.cos(lon); if (k > 0.2) { const x = tcx + 0.9 * T.a * Math.sin(lon), y = chin + 0.3 * HH, w = 0.12 * T.a * k;
            p.stroke([[x - 1.6 * w, y + 0.03 * HH], [x + 1.6 * w, y + 0.03 * HH]], 1.3 * u, shade(sc, 0.6)); // the welt pocket
            p.poly([[x - 1.2 * w, y + 0.03 * HH], [x - 0.7 * w, y - 0.05 * HH], [x - 0.1 * w, y + 0.0 * HH], [x + 0.5 * w, y - 0.06 * HH], [x + 1.2 * w, y + 0.03 * HH]], o.square, 1.1 * u); } }
        }
      }
      if (o.tie && front) { // a knot under the collar wings, then the blade down the front line
        const tw = 0.11 * T.a * fw + 1.5 * u, wg = o.wing ? 1.35 : 1; // Tesla 1890: tall wing-collar points over a plain cravat
        for (const sd of [-1, 1]) p.poly([[fX, chin + 0.02 * HH], [fX + sd * 0.26 * wg * T.a * fw, chin - 0.06 * wg * HH], [fX + sd * 0.2 * wg * T.a * fw, chin + 0.09 * wg * HH]], "#f6f4ee", 1.3 * u);
        p.poly([[fX - tw, chin + 0.03 * HH], [fX + tw, chin + 0.03 * HH], [fX + tw * 0.8, chin + 0.12 * HH], [fX - tw * 0.8, chin + 0.12 * HH]], shade(o.tie, 0.85), 1.4 * u);
        const t1 = o.wing ? 0.4 : 0.68, t2 = o.wing ? 0.48 : 0.78; // a wing collar's cravat tucks into the waistcoat
        p.poly([[fX - tw * 0.8, chin + 0.12 * HH], [fX + tw * 0.8, chin + 0.12 * HH], [fX + tw * 1.25, chin + t1 * HH], [fX, chin + t2 * HH], [fX - tw * 1.25, chin + t1 * HH]], o.tie, 1.4 * u);
        if (!o.wing) p.stroke([[fX - tw * 0.9, chin + 0.35 * HH], [fX + tw * 1.05, chin + 0.28 * HH]], 1.6 * u, shade(o.tie, 0.7)); // a stripe
      }
      if (o.bow && front) { // a bow tie under small collar wings (Edison, user ref 2)
        const bw2 = 0.3 * T.a * fw + 2 * u, by2 = chin + 0.07 * HH;
        for (const sd of [-1, 1]) p.poly([[fX, chin + 0.02 * HH], [fX + sd * 0.24 * T.a * fw, chin - 0.05 * HH], [fX + sd * 0.18 * T.a * fw, chin + 0.08 * HH]], "#f6f4ee", 1.3 * u);
        for (const sd of [-1, 1]) p.poly([[fX, by2], [fX + sd * bw2, by2 - 0.055 * HH], [fX + sd * bw2 * 0.9, by2 + 0.055 * HH]], o.bow, 1.4 * u);
        p.ell(fX, by2, 3.4 * u * Math.max(0.45, fw), 3.6 * u, shade(o.bow, 0.8), 1.2 * u);
        if (o.bowDots) for (const sd of [-1, 1]) for (const [a, b] of [[0.45, -0.02], [0.75, 0.025], [0.62, -0.035], [0.88, -0.01]] as const) p.ell(fX + sd * a * bw2, by2 + b * HH, 1.5 * u * Math.max(0.45, fw), 1.5 * u, o.bowDots, 0);
      }
      if (o.vest && (o.bow || o.wing || o.chain) && front) { // three-piece suit: waistcoat buttons below the V (and the tie)
        for (let i = 0; i < 4; i++) { const y = chin + ((o.tie && !o.wing ? 0.86 : 0.6) + i * 0.15) * HH; if (y < torsoBot - 0.1 * HH) { p.ell(fX, y, 3 * u * fw, 3 * u, INK, 0); p.ell(fX, y, 2.2 * u * fw, 2.2 * u, o.buttons ?? shade(o.vest, 1.4), 0); } }
      }
      if (o.chain && front) { // a gold watch chain from a waistcoat button across to the pocket
        const cy0 = chin + 0.78 * HH, ex = fX + 0.78 * T.a * fw;
        p.stroke(curve([fX, cy0], [fX + 0.42 * T.a * fw, cy0 + 0.13 * HH], [ex, cy0 - 0.02 * HH], 12), 2 * u, o.chain);
        p.ell(ex, cy0 - 0.02 * HH, 3 * u * Math.max(0.4, fw), 3 * u, shade(o.chain, 0.8), 1 * u);
      }
      if (o.patch && bC > 0.25) { // a convict's number patch on his right chest (user ref 4, ref 18's prisoner), on the body frame
        const lon = rad(th) - 0.55, px = tcx + 0.9 * T.a * Math.sin(lon), pw = 0.3 * T.a * Math.max(0.2, Math.cos(lon)), py0 = chin + 0.16 * HH, py1 = chin + 0.33 * HH;
        p.poly([[px - pw, py0], [px + pw, py0], [px + pw, py1], [px - pw, py1]], "#f6f2e8", 1.2 * u);
        const g = p.g; g.save();
        if (p.rot) { const [an, rx, ry, dx = 0, dy = 0] = p.rot as number[]; g.translate(rx + dx, ry + dy); g.rotate(an); g.translate(-rx, -ry); }
        g.translate(px, (py0 + py1) / 2); g.scale(Math.max(0.2, Math.cos(lon)), 1); g.fillStyle = "#2a2430"; g.font = "bold " + (0.12 * HH).toFixed(1) + "px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(o.patch, 0, 0.5 * u); g.restore();
      }
      if (o.badge && bC > 0.25) { // the name badge on his left chest (screen right when front-on), on the body frame
        const bx = tcx + 0.9 * T.a * Math.sin(rad(th) + 0.85), bwid = 0.24 * T.a * Math.max(0.2, Math.cos(rad(th) + 0.85));
        p.poly([[bx - bwid, chin + 0.2 * HH], [bx + bwid, chin + 0.2 * HH], [bx + bwid, chin + 0.31 * HH], [bx - bwid, chin + 0.31 * HH]], o.badge, 1.2 * u);
        p.band([[bx - bwid, chin + 0.225 * HH], [bx + bwid, chin + 0.225 * HH]], "#2a5ab0", 0.03 * HH, 0);
      }
      if (o.fabric) fabricOn(p, o.fabric, [tcx - 1.6 * T.a, chin - 0.3 * HH, tcx + 1.6 * T.a, torsoBot + 0.3 * HH], ((o.fabricK ?? FAB_K) * HH) / 512, tcx, chin);
      if (o.star) { const lon = rad(th) + 0.7, k = Math.cos(lon); if (k > 0.15 && o.star3d && BADGE3D) BADGE3D(p, o, tcx + 0.9 * T.a * Math.sin(lon), chin + 0.3 * HH, lon, u, HH); else if (k > 0.15) { // thief bell: a six-point ball-tipped tin star on his left chest, on the body frame
        const x = tcx + 0.9 * T.a * Math.sin(lon), y = chin + 0.3 * HH, st: P2[] = [];
        for (let j = 0; j < 12; j++) { const r = (j % 2 ? 4.6 : 10) * u, an = -Math.PI / 2 + (j * Math.PI) / 6; st.push([x + r * Math.cos(an) * k, y + r * Math.sin(an)]); }
        p.poly(st, o.star, 1.2 * u);
        for (let j = 0; j < 6; j++) { const an = -Math.PI / 2 + (j * Math.PI) / 3; p.ell(x + 10.6 * u * Math.cos(an) * k, y + 10.6 * u * Math.sin(an), 1.9 * u * Math.max(0.4, k), 1.9 * u, o.star, 0.9 * u); }
        p.ell(x, y, 4 * u * k, 4 * u, shade(o.star, 0.86), 0.8 * u); p.stroke([[x - 2.2 * u * k, y - 2.2 * u], [x - 0.6 * u * k, y - 3.4 * u]], 1.1 * u, "#ffffff"); glint(p, x, y, 4 * u); } }
      if (o.braces) { // thief bell r2: suspenders from the shoulders to the waistband, brass clips (front), crossed behind
        const by = torsoBot - 0.12 * HH;
        if (bC > 0.02) for (const sd of [-1, 1]) { const lt = rad(th) + sd * 0.42, lb = rad(th) + sd * 0.36; if (Math.cos(lt) < 0.05) continue;
          const xt = tcx + 0.9 * T.a * Math.sin(lt), xb = tcx + 0.9 * T.a * Math.sin(lb), w = 0.065 * HH * Math.max(0.35, Math.cos(lt));
          p.band([[xt, chin - 0.1 * HH], [xb, by]], o.braces, w, 1.1 * u);
          p.poly([[xb - w * 0.7, by - 0.08 * HH], [xb + w * 0.7, by - 0.08 * HH], [xb + w * 0.7, by - 0.01 * HH], [xb - w * 0.7, by - 0.01 * HH]], "#d9b24a", 1 * u); }
        else { const xb = tcx - 0.9 * T.a * Math.sin(rad(th)) * 0.6; for (const sd of [-1, 1]) p.band([[xb + sd * 0.5 * T.a, chin - 0.05 * HH], [xb - sd * 0.12 * T.a, by]], o.braces, 0.06 * HH, 1.1 * u); }
      }
      if (o.points && bC > 0.02) { const fX = tcx + 0.9 * T.a * bS, fw = Math.sqrt(bC); // shirt collar points
        for (const sd of [-1, 1]) p.poly([[fX, chin + 0.02 * HH], [fX + sd * 0.34 * W * fw, chin - 0.05 * HH], [fX + sd * 0.22 * W * fw, chin + 0.13 * HH]], mix(o.jacket, "#ffffff", 0.12), 1.3 * u); }
      if (o.ww2 && bC > 0.02) { // Ghost Army uniform details on the body frame (longitude on the torso, narrowing as it turns away)
        const w2 = o.ww2, cl = o.vest ?? o.jacket, L = (lon: number) => rad(th) + lon, X = (lon: number) => tcx + 0.9 * T.a * Math.sin(L(lon)), K = (lon: number) => Math.max(0, Math.cos(L(lon))), dk = shade(cl, 0.6);
        if (w2.pockets) for (const [lon, y0, h] of [[-0.55, 0.24, 0.2], [0.55, 0.24, 0.2], [-0.62, 0.7, 0.26], [0.62, 0.7, 0.26]] as const) {
          const k = K(lon); if (k < 0.2 || chin + (y0 + h) * HH > torsoBot + 0.05 * HH) continue;
          const x = X(lon), pw = 0.27 * T.a * k, y = chin + y0 * HH, yb = y + h * HH;
          p.stroke([[x - pw, y], [x - pw, yb], [x + pw, yb], [x + pw, y]], 1.4 * u, dk); p.stroke([[x, y + 0.06 * HH], [x, yb - 0.02 * HH]], 1 * u, shade(cl, 0.8)); // patch pocket + box pleat
          { const g = p.g; g.save(); g.setLineDash([2.2 * u, 1.8 * u]); p.stroke([[x - pw + 2.2 * u, y + 0.07 * HH], [x - pw + 2.2 * u, yb - 2.2 * u], [x + pw - 2.2 * u, yb - 2.2 * u], [x + pw - 2.2 * u, y + 0.07 * HH]], 0.8 * u, mix(cl, "#f4f0e0", 0.3)); g.restore(); } // the stitching
          const fl: P2[] = [[x - pw - 1.5 * u, y - 0.02 * HH], [x + pw + 1.5 * u, y - 0.02 * HH], [x + pw + 1.5 * u, y + 0.05 * HH], [x, y + 0.085 * HH], [x - pw - 1.5 * u, y + 0.05 * HH]];
          p.poly(fl, shade(cl, 1.07), 1.2 * u); p.ell(x, y + 0.05 * HH, 2.4 * u * Math.max(0.4, k), 2.4 * u, o.buttons ?? "#9aa0a8", 0.8 * u); glint(p, x, y + 0.05 * HH, 2.4 * u);
        }
        if (o.vest && w2.pockets && front) for (let i = 0; i < 4; i++) { const y = chin + (0.6 + i * 0.15) * HH; if (y < torsoBot - 0.08 * HH) { p.ell(fX, y, 3 * u * fw, 3 * u, INK, 0); p.ell(fX, y, 2.3 * u * fw, 2.3 * u, o.buttons ?? "#9aa0a8", 0); glint(p, fX, y, 2.3 * u); } }
        if (w2.tabs && front) for (const sd of [-1, 1]) { const x = fX + sd * (o.vest ? 0.36 : 0.3) * T.a * fw, y = chin + 0.02 * HH, tw = 0.14 * T.a * fw + 1 * u;
          p.poly([[x - tw, y - 0.035 * HH], [x + tw, y - 0.035 * HH], [x + tw, y + 0.045 * HH], [x - tw, y + 0.045 * HH]], w2.tabs, 1 * u);
          p.stroke([[x - 0.6 * tw, y], [x - 0.2 * tw, y - 0.02 * HH], [x + 0.2 * tw, y + 0.02 * HH], [x + 0.6 * tw, y]], 1.4 * u, w2.cord ?? "#c9ced6"); } // Larisch embroidery / Litzen
        if (w2.eagle && K(-0.55) > 0.2) { const k = K(-0.55), x = X(-0.55), y = chin + 0.15 * HH; // the breast eagle over his right pocket
          eagleAt(p, x, y, u, k, w2.eagle); }
        if (w2.iron && K(0.55) > 0.2) { const k = K(0.55), x = X(0.55), y = chin + 0.4 * HH; // the Iron Cross 1st class on his left pocket
          for (const [w, c] of [[5.4, "#d9dde4"], [3.4, "#1e1c22"]] as const) { p.band([[x, y - 6.5 * u], [x, y + 6.5 * u]], c, w * u * Math.max(0.5, k), 0); p.band([[x - 6.5 * u * k, y], [x + 6.5 * u * k, y]], c, w * u, 0); } glint(p, x, y, 6 * u); }
        if (w2.boards) for (const sd of [-1, 1]) { const x = tcx + sd * 0.66 * T.a, y = chin + 0.04 * HH; p.ell(x, y, 0.2 * T.a, 0.032 * HH, w2.boards, 1.1 * u); p.stroke([[x - 0.15 * T.a, y], [x + 0.15 * T.a, y]], 1 * u, shade(w2.boards, 0.65)); }
        if (w2.stars) for (const sd of [-1, 1]) for (let i = 0; i < w2.stars; i++) { const x = tcx + sd * (0.42 + 0.24 * i) * T.a, y = chin + 0.06 * HH, st: P2[] = [];
          for (let j = 0; j < 10; j++) { const r = (j % 2 ? 2.2 : 5.2) * u, an = -Math.PI / 2 + (j * Math.PI) / 5; st.push([x + r * Math.cos(an), y + r * Math.sin(an)]); } p.poly(st, "#eef1f4", 0.9 * u); }
        if (w2.collar && front) for (const sd of [-1, 1]) p.poly([[fX, chin - 0.01 * HH], [fX + sd * 0.42 * T.a * fw, chin - 0.06 * HH], [fX + sd * 0.3 * T.a * fw, chin + 0.12 * HH]], shade(cl, 1.06), 1.2 * u); // collar points
        if (w2.web) { const by = torsoBot - 0.17 * HH; // a woven webbing belt with eyelets and a brass buckle; slash pockets above it
          for (const lon of [-0.7, 0.7]) { const k = K(lon); if (k > 0.2) p.stroke([[X(lon) - 0.1 * T.a * k, chin + 0.5 * HH], [X(lon) + 0.06 * T.a * k, chin + 0.72 * HH]], 1.6 * u, dk); }
          p.band([[tcx - 1.3 * T.a, by], [tcx + 1.3 * T.a, by]], w2.web, 0.075 * HH, 1.1 * u);
          for (let lon = -1.2; lon <= 1.2; lon += 0.3) { const k = K(lon); if (k > 0.2) p.dot(X(lon), by + 0.02 * HH, 1 * u, shade(w2.web, 0.6)); }
          if (front) p.poly([[fX - 4.5 * u, by - 4 * u], [fX + 4.5 * u, by - 4 * u], [fX + 4.5 * u, by + 4 * u], [fX - 4.5 * u, by + 4 * u]], "#c9a84a", 1.1 * u); }
        if (w2.ribbons?.length && K(0.55) > 0.2) { const k = K(0.55), x0 = X(0.55), rw = 0.13 * T.a * k, rh = 0.034 * HH; // medal ribbon bars, three to a row, above the left pocket
          w2.ribbons.forEach((r, i) => { const row = Math.floor(i / 3), col = i % 3, n = Math.min(3, w2.ribbons!.length - row * 3), x = x0 + (col - (n - 1) / 2) * rw * 2.05, y = chin + (0.19 - row * 0.042) * HH, cs = r.split("/");
            cs.forEach((c, j) => p.poly([[x - rw + (2 * rw * j) / cs.length, y - rh / 2], [x - rw + (2 * rw * (j + 1)) / cs.length, y - rh / 2], [x - rw + (2 * rw * (j + 1)) / cs.length, y + rh / 2], [x - rw + (2 * rw * j) / cs.length, y + rh / 2]], c, 0));
            p.poly([[x - rw, y - rh / 2], [x + rw, y - rh / 2], [x + rw, y + rh / 2], [x - rw, y + rh / 2]], null, 0.9 * u); }); }
        if (w2.sam) { const by = torsoBot - 0.16 * HH, lc = w2.sam; // the Sam Browne: a polished belt, brass frame buckle, D-rings, the cross strap
          if (w2.samCross !== false) { const a = K(-0.5) > 0.05 ? X(-0.5) : tcx - 0.45 * T.a * Math.cos(rad(th)), b = K(0.78) > 0.05 ? X(0.78) : tcx + 0.7 * T.a * Math.cos(rad(th));
            p.band([[a, chin - 0.06 * HH], [b, by]], lc, 0.05 * HH, 1.1 * u); p.stroke([[a, chin - 0.06 * HH], [b, by]], 1 * u, mix(lc, "#ffffff", 0.3)); }
          p.band([[tcx - 1.3 * T.a, by], [tcx + 1.3 * T.a, by]], lc, 0.075 * HH, 1.1 * u); p.stroke([[tcx - 1.3 * T.a, by - 0.02 * HH], [tcx + 1.3 * T.a, by - 0.02 * HH]], 0.9 * u, mix(lc, "#ffffff", 0.28));
          for (const lon of [-0.78, 0.78]) { const k = K(lon); if (k > 0.2) p.ell(X(lon), by + 0.035 * HH, 3 * u * k, 2.6 * u, null, 1.3 * u); } // D-rings
          if (front) { p.poly([[fX - 6 * u, by - 5 * u], [fX + 6 * u, by - 5 * u], [fX + 6 * u, by + 5 * u], [fX - 6 * u, by + 5 * u]], "#d9b24a", 1.1 * u); p.poly([[fX - 3 * u, by - 2.4 * u], [fX + 3 * u, by - 2.4 * u], [fX + 3 * u, by + 2.4 * u], [fX - 3 * u, by + 2.4 * u]], lc, 0.8 * u); glint(p, fX, by, 5 * u); } }
        if (w2.pouches) { const by = torsoBot - 0.17 * HH, lc = "#2c2622";
          for (const sd of [-1, 1]) p.band([[tcx + sd * 0.5 * T.a, chin - 0.02 * HH], [tcx + sd * 0.42 * T.a, by]], lc, 3.6 * u, 0.9 * u); // the Y-straps
          p.band([[tcx - 1.3 * T.a, by], [tcx + 1.3 * T.a, by]], lc, 0.075 * HH, 1.1 * u);
          if (front) p.poly([[fX - 5 * u, by - 4.5 * u], [fX + 5 * u, by - 4.5 * u], [fX + 5 * u, by + 4.5 * u], [fX - 5 * u, by + 4.5 * u]], "#9ea3a6", 1.1 * u); if (front) glint(p, fX, by, 5 * u); // the buckle
          for (const lon of [-0.95, -0.7, 0.7, 0.95]) { const k = K(lon); if (k < 0.15) continue; const x = X(lon), pw = 0.12 * T.a * k;
            p.poly([[x - pw, by - 0.06 * HH], [x + pw, by - 0.06 * HH], [x + pw, by + 0.06 * HH], [x - pw, by + 0.06 * HH]], "#3a322c", 1 * u); } // ammo pouches
        }
      }
      if (o.belt) {
        for (const s of [-1, 1]) p.band([[tcx - s * 0.75 * T.a, chin - 0.05 * HH], [tcx + s * 0.8 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
        const xc = tcx + 0.025 * T.a, yc = chin - 0.05 * HH + (torsoBot - 0.1 * HH - (chin - 0.05 * HH)) * (0.75 / 1.55);
        p.poly([[xc - 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc - 3.5 * u], [xc + 3.5 * u, yc + 3.5 * u], [xc - 3.5 * u, yc + 3.5 * u]], "#d9dde0", 1.5 * u);
      }
      if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
      for (let i = 0; i < (o.kilt || o.tie || o.vest || o.tee ? 0 : 4); i++) {
        const y = chin + 0.12 * HH + i * 0.2 * HH;
        if (o.sash && Math.abs(y - (torsoBot - 0.32 * HH)) < 0.08 * HH) continue;
        // r12e: on the torso's front, 0.9 T.a x sin(turn) across, narrowing as cos(turn) until they leave round the edge at profile
        const bX = tcx + 0.9 * T.a * bS, bw = Math.sqrt(Math.max(0, bC)), r0 = 2.2 * u;
        if (bw > 0.05) { p.ell(bX, y, (r0 + 0.8 * u) * bw, r0 + 0.8 * u, INK, 0); p.ell(bX, y, r0 * bw, r0, o.buttons ?? shade(o.jacket, 0.7), 0); glint(p, bX, y, r0); }
      }
    });
    if (o.sash) { const s = facing || 1; p.poly([[tcx + s * 0.55 * T.a, torsoBot - 0.3 * HH], [tcx + s * 0.75 * T.a, torsoBot + 0.05 * HH], [tcx + s * 0.45 * T.a, torsoBot + 0.02 * HH]], o.sash, 1.6 * u); }
    p.inkRing(tp, ow, thick);
    if (o.gunbelt) { // thief bell: a cartridge belt slung low, dipping toward the holster hip, brass loops on the body frame
      const yL = torsoBot - 0.12 * HH, tilt = 0.035 * HH * Math.cos(rad(th)), K2 = (lon: number) => Math.cos(rad(th) + lon), X2 = (lon: number) => tcx + 0.97 * T.a * Math.sin(rad(th) + lon);
      p.clip(tp, () => {
        p.band([[tcx - 1.6 * T.a, yL + tilt], [tcx + 1.6 * T.a, yL - tilt]], o.gunbelt!, 0.085 * HH, 1.1 * u);
        for (let lon = -1.3; lon <= 1.31; lon += 0.2) { const k = K2(lon); if (k < 0.15 || Math.abs(lon) < 0.18) continue; const x = X2(lon), y = yL - tilt * ((x - tcx) / (1.6 * T.a));
          p.poly([[x - 1.7 * u * k, y - 0.03 * HH], [x + 1.7 * u * k, y - 0.03 * HH], [x + 1.7 * u * k, y + 0.022 * HH], [x - 1.7 * u * k, y + 0.022 * HH]], "#d9b24a", 0.7 * u); }
        const kb = K2(0); if (kb > 0.2) { const x = X2(0), y = yL - tilt * ((x - tcx) / (1.6 * T.a)); p.poly([[x - 6 * u * kb, y - 5 * u], [x + 6 * u * kb, y - 5 * u], [x + 6 * u * kb, y + 5 * u], [x - 6 * u * kb, y + 5 * u]], "#cfd3d8", 1.2 * u); p.stroke([[x - 3 * u * kb, y], [x + 3 * u * kb, y]], 1.4 * u, "#7a7f88"); glint(p, x, y, 5 * u); } // the buckle
      });
    }
    holster(true);
    if (o.bandana) { // thief bell: a neck bandana, the knot + triangle on the front of the neck (on the body frame), only the knot band from behind
      const fX = tcx + 0.9 * T.a * Math.sin(rad(th)) * 0.55, fw = Math.max(0, Math.cos(rad(th))), hw = 0.3 * W * Math.max(0.25, fw), bc = o.bandana;
      p.band(curve([tcx - 0.34 * W, chin - 0.02 * HH], [tcx, chin + 0.04 * HH], [tcx + 0.34 * W, chin - 0.02 * HH], 10), shade(bc, 0.9), 0.07 * HH, 1.2 * u);
      if (fw > 0.05) {
        const tri: P2[] = [[fX - hw, chin + 0.01 * HH], [fX + hw, chin + 0.01 * HH], [fX + 0.1 * hw, chin + 0.36 * HH], [fX - 0.1 * hw, chin + 0.37 * HH]];
        p.shadedFill(tri, bc, mul(bc, SH_CLOTH), light, hw, 0.4);
        p.clip(tri, () => { for (let r = 0; r < 4; r++) for (let c = -3; c <= 3; c++) p.ell(fX + (c * 9 + (r % 2) * 4.5) * u * Math.max(0.3, fw), chin + (0.06 + r * 0.075) * HH, 1.6 * u, 1.6 * u, "#f6f0e2", 0); }); // the white dots
        p.poly(tri, null, 1.4 * u); p.ell(fX, chin + 0.03 * HH, 5 * u * Math.max(0.5, fw), 4.4 * u, shade(bc, 0.85), 1.2 * u); // the knot
      } else { const x = tcx - 0.9 * T.a * Math.sin(rad(th)) * 0.55; p.ell(x, chin + 0.02 * HH, 5 * u, 4.4 * u, shade(bc, 0.85), 1.2 * u); for (const sd of [-1, 1]) p.band([[x, chin + 0.04 * HH], [x + sd * 5 * u, chin + 0.16 * HH]], shade(bc, 0.9), 3 * u, 1 * u, "round"); }
    }
    if (XR > 0) { // x-ray: the torso's bones in canvas pixels, narrowing as the body turns
      const nW = 0.35 + 0.65 * Math.abs(bC), t0 = p.g.getTransform(), K = Math.hypot(t0.a, t0.b);
      const rib = (r: number) => { const y = chin + (0.2 + r * 0.14) * HH, w = 0.62 * T.a * (1 - r * 0.1) * nW, pts: P2[] = [];
        for (let i = 0; i <= 10; i++) { const s = i / 5 - 1; pts.push(p.dev(tcx + s * w, y + 0.07 * HH * s * s)); } return pts; };
      xTorso = { spine: [p.dev(tcx, chin + 0.02 * HH), p.dev(tcx, hipY - 0.04 * HH)], ribs: [0, 1, 2, 3].map(rib), clav: [p.dev(tcx - 0.8 * T.a * nW, chin + 0.12 * HH), p.dev(tcx, chin + 0.08 * HH), p.dev(tcx + 0.8 * T.a * nW, chin + 0.12 * HH)],
        pelvis: ([[-0.62, -0.12], [-0.2, 0.06], [0.2, 0.06], [0.62, -0.12], [0.16, -0.02], [-0.16, -0.02]] as const).map(([a, b]) => p.dev(tcx + a * T.a * nW, hipY + b * HH)), w: 5.5 * u * K };
    }
    if (o.kilt) { // white pleated kilt wrapped over the hips, flaring past the torso bottom
      const k0 = torsoBot - 0.34 * HH, k1 = torsoBot + 0.3 * HH, kw = T.a * 1.02;
      const kp: P2[] = [[tcx - kw, k0], [tcx + kw, k0], [tcx + kw * 1.12, k1], [tcx - kw * 1.12, k1]];
      p.gradFill(kp, o.kilt, mul(o.kilt, SH_CLOTH), light);
      p.clip(kp, () => { for (let k = -4; k <= 4; k++) p.stroke([[tcx + k * 0.1 * kw * 1.6, k0 + 0.1 * HH], [tcx + k * 0.12 * kw * 1.6, k1]], 1.3 * u, shade(o.kilt!, 0.8));
        p.band([[tcx - kw * 1.2, k0 + 0.04 * HH], [tcx + kw * 1.2, k0 + 0.04 * HH]], o.collar ?? "#d9a33a", 0.06 * HH, 1.2 * u); });
      p.poly(kp, null, ow * 0.85);
      if (o.apron && !back) { // royal apron: a gold trapezoid with blue stripes and a red hem, from the belt to below the kilt
        const ap: P2[] = [[tcx - 0.32 * kw, k0 + 0.06 * HH], [tcx + 0.32 * kw, k0 + 0.06 * HH], [tcx + 0.5 * kw, k1 + 0.12 * HH], [tcx - 0.5 * kw, k1 + 0.12 * HH]];
        p.poly(ap, o.apron, 2 * u);
        p.clip(ap, () => { for (let k = -3; k <= 3; k++) p.stroke([[tcx + k * 0.1 * kw, k0], [tcx + k * 0.15 * kw, k1 + 0.2 * HH]], 2.2 * u, "#2f5fc0");
          p.band([[tcx - kw, k1 + 0.08 * HH], [tcx + kw, k1 + 0.08 * HH]], "#c8402e", 0.05 * HH, 0); });
        p.poly(ap, null, ow * 0.7);
        p.band([[tcx - kw * 1.05, k0 + 0.02 * HH], [tcx + kw * 1.05, k0 + 0.02 * HH]], "#f3c84a", 0.07 * HH, 1.4 * u); // gold belt
      }
    }
    if (o.collar && !back && o.apron) { // royal broad collar: wider, gold and blue rows with a red bead row
      for (const [r, col] of [[0.42, "#f3c84a"], [0.34, o.collar], [0.26, "#c8402e"], [0.19, "#f3c84a"], [0.12, o.collar]] as const)
        p.ell(tcx, chin + 0.02 * HH, T.a * (0.62 + r * 1.25), r * HH, col, 2 * u, 0, 180);
    } else if (o.collar && !back) { // broad bead collar (usekh): three coloured rows around the neck
      for (const [r, col] of [[0.3, o.collar], [0.22, "#f3c84a"], [0.14, shade(o.collar, 1.25)]] as const)
        p.ell(tcx, chin + 0.02 * HH, T.a * (0.55 + r * 1.2), r * HH, col, 2 * u, 0, 180);
    }
  }
  if (capeFront) capeAt(); // turn fix: the back faces the lens: the cape hangs over the torso
  // r12e a standing arm turned toward the lens comes over the torso, faded in with its depth
  for (const a of arms) if (!a.front && a.fw && a.fw > 0.01) { const g = p.g; g.save(); g.globalAlpha *= a.fw; drawArm(a); g.restore(); }
  // a drawn bow: string from both tips back to the pulling hand, the arrow along it to the grip
  if (arms[0]?.hold === "bowdrawn" && arms[1]) {
    const [gx, gy] = arms[0].pts[2], [qx, qy] = arms[1].pts[2], t: P2 = [gx + 26 * u, gy - 0.9 * HH], b: P2 = [gx + 26 * u, gy + 0.9 * HH];
    p.stroke([t, [qx, qy], b], 1.6 * u, "#f1e7cf");
    p.band([[qx + 6 * u, qy], [gx - 6 * u, gy]], "#c9a06a", 3 * u, 1.2 * u, "round");
    p.poly([[gx - 6 * u, gy - 7 * u], [gx - 24 * u, gy], [gx - 6 * u, gy + 7 * u]], "#9aa0ab", 1.6 * u);
  }
  // in front of the body: hands holding props
  for (const a of arms) if (a.front) {
    drawArm(a);
    const [hx, hy] = a.pts[2];
    if (prop === "icecream") {
      p.poly([[hx - 8 * u, hy - 12 * u], [hx + 8 * u, hy - 12 * u], [hx, hy + 7 * u]], "#e0a35a", 1.8 * u);
      p.ell(hx, hy - 19 * u, 11 * u, 10 * u, "#f7c6d9", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    } else if (Array.isArray(prop)) {
      const ang = rad(-70 + 105 * clamp(prop[1], 0, 1));
      const Rh = (pts: P2[]) => rotPts(pts, ang, hx, hy);
      p.band(Rh([[hx, hy + 12 * u], [hx, hy - 44 * u]]), "#8a5a34", 5 * u, 1.5 * u, "round");
      p.poly(Rh([[hx - 12 * u, hy - 58 * u], [hx + 20 * u, hy - 58 * u], [hx + 20 * u, hy - 42 * u], [hx - 12 * u, hy - 42 * u]]), "#7d848c", 2.2 * u);
      p.dot(hx, hy, 5.5 * u);
    }
  }
  if (prop === "shako") { // carried by the left hand
    const [hx, hy] = arms[0].pts[2];
    p.poly([[hx - 14 * u, hy + 3 * u], [hx + 14 * u, hy + 3 * u], [hx + 16 * u, hy + 30 * u], [hx - 16 * u, hy + 30 * u]], "#3a3d47", 2.2 * u);
    p.ell(hx, hy + 31 * u, 3.5 * u, 3.5 * u, "#2b7a4b", 1.5 * u);
    p.dot(hx, hy, 5.5 * u);
  }
  if (opts.rope) ropeOn(p, tcx, chin, torsoBot, W, HH, u);
  if (opts.sack && back) sackBack(p, opts.sack, tcx, chin, torsoBot, W, HH, u, light, ow, true);
  p.g.restore(); p.g.save(); if (headDY) p.g.translate(0, headDY);
  // ---- head: rotates with the body, plus its own tilt about the chin ----
  const Ah = A + headTilt + (walk ? 1.6 * Math.sin(two * (phase - 0.07)) : 0), [cpx, cpy] = rotAbout([300, chin], rad(A), [300, hipY]);
  const hu = (opts.headUp ?? 0) * HH; // r11 accent: the head pops up on a beat and settles (acting, not stretch)
  p.rot = Ah || hu ? [rad(Ah), 300, chin, cpx - 300, cpy - chin - hu] : null;
  // born-lore neck fix (user 2026-11-19): the neck sits on the torso's top centre. A turned torso shifts (tcx) and bulges toward
  // the facing side (asym 0.1 F), so its middle is tcx + 0.1 F T.a; pinning the head at 300 left it on the back edge at 3/4 turns
  if (o.head3d) head3dOn(p, o, tcx + 0.1 * F * T.a, hc, chin, neckTop, HH, th, E, light, skin, faceOf(expr, opts.talk ?? -1, lid, look, opts.browUp ?? 0));
  else {
  hatBehind(p, o, H, 300, hc, light, thick, ow, false);
  if ((opts.hairUp ?? 0) > 0 && o.hat === "hair") { // Edison take B: the hair stands on end (shock): spikes out of the top of the head, roots under it
    const k = clamp(opts.hairUp!, 0, 1), col = o.backHair ?? o.hair ?? "#221a1e", R = H.a * HX;
    for (let i = 0; i < 9; i++) {
      const a = rad(-164 + i * 18.5 + 5 * Math.sin(i * 2.7)), L = (0.26 + 0.09 * ((i * 5) % 3)) * HH * k, d = 0.13;
      const at = (b: number, s: number): P2 => [300 + R * s * Math.cos(b), hc + H.b * s * Math.sin(b)];
      p.poly([at(a - d, 0.86), [300 + (R + L) * Math.cos(a), hc + (H.b + L) * Math.sin(a)], at(a + d, 0.86)], col, 0.6 * ow);
    }
  }
  // r3 jaw (ref 04 f129-133, 07 emperor f178-182): a wide-open mouth fills the lower head out, ~5 % longer and wider at
  // the jaw; talking heads otherwise stay rigid (outline overlays of 04 / 13 talkers match within ~2 %)
  const F0 = FACE[expr], tk = opts.talk ?? -1;
  const jaw = tk === 3 ? 1 : tk === 2 || tk === 4 ? 0.5 : tk >= 0 ? 0 : F0.mouth === "laugh" || F0.mouth === "yell" ? 1 : F0.mouth === "O" || F0.mouth === "grin" ? 0.6 : 0;
  // round 5 (refs 04 / 07 / 13): heads are drawn 3/4-turned: H/W ~0.8 (HX widens the drawing, layout keeps H), the chin
  // swings ~0.09 W toward the facing side and the back of the skull bulges the other way (frontal heads too: seeded side)
  const hp = blobPts(300, hc, { ...H, asym: -Math.abs(H.asym) * sk }).map(([x, y]): P2 => {
    const k = y > hc ? (y - hc) / H.b : 0;
    return [300 + (x - 300) * HX * (1 + 0.05 * jaw * k) + 0.055 * 2 * H.a * HX * sk * k ** 1.5, y + (y - hc) * 0.05 * jaw * k];
  });
  // r12c: seen from above the face slides down the ball of the head (up to ~0.3 HH; clipped by the head below)
  // r12e from above the ball turns over by the lens elevation: a point at latitude lat / longitude lon (from the lens)
  // drops by Rh cos(lat) cos(lon) sin E'. Face and hairline use the same E' (sin E' = 0.8 sin E: the face stays readable),
  // so they never part; at 78 deg the face sits at the chin edge and the crown's hat is seen from the top.
  const sE = 0.8 * Math.sin(rad(clamp(E, -40, 90))), cE = Math.sqrt(1 - sE * sE);
  const pitch = clamp((opts.pitch ?? 0) + (walk ? 0.4 * Math.cos(2 * two * (phase - 0.05)) : 0), -1.2, 1.2), fyE = H.b * sE * Math.cos(rad(th)), fy = hc + fDown + pitch * 0.09 * HH + fyE;
  const aT = Math.abs(th), tS = Math.sign(th) || fSg, RwU = (H.a * HX) / u; // head half-width in face units
  // the face centre on the ball: 0.64 Rw sin(th) (= the measured 24 u at 42 deg); past profile it slides off the edge by 106
  // (r12e: eased out of the profile hold, same speed as the sine there; r12d jumped to full speed at 90 deg)
  const fxU = aT <= 90 ? 0.64 * RwU * Math.sin(rad(aT)) : (0.64 + 0.5 * ((aT - 90) / 16) ** 2) * RwU;
  const fFace = (tS * fxU) / 24, faceOn = aT < 106, clipFace = aT > 70 || pitch > 1.2 || fyE > 0.2 * H.b;
  // from behind, the wig / hood / headcloth (or the curly hair under a cap) covers the whole head
  // scene D v1 (the spy's hood went white at f472): past ~104 deg (once the face has slid off the ball: 96 hid it early and it popped back on turns) the face is gone but `back` only flips at the
  // full back view, so a hooded / veiled / helmeted head showed bare skin in between: the cloth covers it from there on
  const hoodish = o.hat === "hood" || o.hat === "klobuk" || o.hat === "veil" || o.hat === "helm" || o.hat === "nasal" || o.hat === "coif" || o.hat === "wig" || o.hat === "nemes" || o.hat === "khat";
  const backCol = !(back || (hoodish && aT > 104)) ? null : o.hat === "wig" ? o.hair ?? "#1d1a24" : o.hat === "fluted" || o.hat === "khat" ? o.cloth ?? "#efe0b8" : o.hat === "nemes" ? "#f3c84a" : o.hat === "hood" || o.hat === "klobuk" || o.hat === "veil" || o.hat === "helm" || o.hat === "nasal" || o.hat === "coif" ? o.cloth ?? "#efe0b8" : o.hat === "bun" || o.hat === "kcrown" || o.hat === "coronet" || o.hat === "lady" ? o.hair ?? "#5a3b2a" : null; // r12c: backHair heads keep the crescent (no pop)
  // crescent on the back of the skull + jaw: plateau ~0.07 W, terminator ~0.04 W, lavender
  const WD = 2 * H.a * HX;
  // Tesla's ears (user card): at longitude +-90 from the face, x = Rw sin(turn + lon), depth cos(turn + lon); an ear on the
  // far half peeks out behind the skull, one on the near half sits on the head (drawn after its ink ring)
  const ear = (front: boolean) => { if (!o.face?.ears) return;
    const Rw = H.a * HX;
    for (const L of [-90, 90]) {
      const sn = Math.sin(rad(th + L)), dp = Math.cos(rad(th + L));
      if (dp < -0.7 || (dp > 0.35) !== front) continue;
      // verifier r2: an ear drops by its own longitude from a high lens (H.b sE cos), not by the face's slide
      const ex = 300 + Rw * sn * (front ? 0.9 : 1.02) + (front ? -0.1 * Rw * Math.sin(rad(th)) : 0), ey2 = fy - fyE + 6 * u + H.b * sE * dp, rx = (front ? 3.5 + 3 * dp : 6) * u, ry = (front ? 9.5 : 11) * u, eC = mix(skin, mul(skin, SH_SKIN_C), front ? 0.5 : 0.35);
      p.ell(ex, ey2, rx, ry, eC, 0.75 * ow);
      if (front) { p.arc(ex + 0.3 * rx, ey2 - 1 * u, rx * 0.55, ry * 0.6, 120, 300, 1.8 * u); p.dot(ex + 0.2 * rx, ey2 + 1.5 * u, 1.4 * u); } // the helix curl + the ear hole
      else p.arc(ex + Math.sign(sn) * 1.5 * u, ey2, rx * 0.5, ry * 0.55, sn > 0 ? 250 : -70, sn > 0 ? 430 : 110, 1.6 * u, shade(skin, 0.7));
    } };
  ear(false);
  if (o.mask) { // the cloth balaclava: felt shading, a knit seam down the crown and a few rib lines (cloth, not a skin)
    const mc = o.mask; p.shadedFill(hp, mc, mul(mc, SH_FELT), light, H.a);
    p.clip(hp, () => { const Rw = H.a * HX;
      for (let i = 0; i < 5; i++) { const yy = hc + H.b * (0.55 + 0.09 * i); p.line([[300 - 1.2 * Rw, yy], [300 + 1.2 * Rw, yy]], mul(mc, [0.86, 0.86, 0.88]), 1.4 * u, false); } }); // the ribbed neck band
  } else if (backCol) p.shadedFill(hp, backCol, mul(backCol, SH_FELT), light, H.a);
  else p.crescent(hp, skin, mul(skin, SH_SKIN_C), lightH, 0.125 * WD, 0.016 * WD); // + ~0.03 WD hidden under the ink
  // r12 (ref 13 f56-94, the camera orbits the man): the head reads as a turning ball because the hair at the back of the
  // skull is a crescent on the side AWAY from the face: thin sideburns on both sides front-on (f64-68), ~30 % of the head
  // at 3/4 (f76), ~45 % near profile (f84-88); the face-side strip vanishes as it turns away. Under the hat, down to
  // just below the head's middle, ink only on its inner edge (clipped to the head, the ring covers the outer edge).
  // r12d hair on the ball (refs 13 f56-94, 17 f124-214, 10 f940-1084): the face zone spans +-75 deg of longitude round the
  // face centre; everything else on the visible half is hair (under the hat). Its edge is a meridian, x = Rw cos(lat) sin(lon),
  // so it turns with the face and never covers it: thin sideburns front-on, ~30 % at 3/4, ~45 % near profile, the whole
  // head from behind (down to the nape there, to just below ear level at the sides).
  if (o.backHair) {
    const Rw = H.a * HX, Rh = H.b, fz = o.face ? 86 : 75, lo = Math.max(-90, th - fz), hi = Math.min(90, th + fz); // a narrow real-person head: the face zone reaches further round (its features keep their size)
    // the lower edge curves (refs 13 f56-88, 17 f124-214): a patch behind the ear, from under the hat down to about eye
    // level (lower at the back of the skull), so the jaw and the back of the head below stay skin; only seen nearly
    // from behind (10 f940-1084) does it come down to the nape
    // past profile it fills in toward the full back view (no headband stripe, no skin lune below it)
    const N = 14, dLon = (lon: number) => Math.abs(((lon - th + 540) % 360) - 180), k0 = clamp((aT - 80) / 70, 0, 1), kb = k0 * k0 * (3 - 2 * k0);
    const latOf0 = (lon: number) => { const k = clamp((dLon(lon) - fz) / (180 - fz), 0, 1) ** 0.8; return -2 - (14 + 66 * kb) * k - 60 * kb * kb * (1 - k); };
    // real-person heads (Outfit.face, the user's Tesla card at 90 / 120): in profile the back hair stops at ear-top so the ear,
    // jaw and nape show as skin; it still fills in to the full back view
    const latOf = (lon: number) => o.face ? latOf0(lon) * (0.4 + 0.6 * kb) + 12 * (1 - kb) : latOf0(lon);
    const mer = (lon: number, lat: number): P2 => [300 + (Math.abs(lon) >= 90 ? 1.35 * Math.sign(lon) : Math.sin(rad(lon))) * Rw * Math.cos(rad(lat)), hc - Rh * (Math.sin(rad(lat)) * cE - Math.cos(rad(lat)) * Math.cos(rad(clamp(lon, -90, 90))) * sE)];
    // real-person heads: the edge facing the face slants back as it comes down (the hair sweeps behind the ear, user card 90 deg);
    // a straight meridian there read as a mask beside the brow
    const slant = (lon: number, lat: number, edge: number, dir: number) => (o.face && Math.abs(lon - edge) < 0.01 ? lon + dir * 26 * clamp(1 - lat / 90, 0, 1) * (1 - kb) : lon);
    const band = (a: number, b: number) => { // longitudes a < b: down meridian a, along the curved lower edge, up meridian b
      const pts: P2[] = [], A = (lat: number) => slant(a, lat, hi, 1), B = (lat: number) => slant(b, lat, lo, -1);
      const a1 = A(latOf(a)), b1 = B(latOf(b));
      for (let i = 0; i <= N; i++) { const lat = 90 - ((90 - latOf(a)) * i) / N; pts.push(mer(A(lat), lat)); }
      for (let i = 1; i < N; i++) { const lon = a1 + ((b1 - a1) * i) / N; pts.push(mer(lon, latOf(lon))); }
      for (let i = N; i >= 0; i--) { const lat = 90 - ((90 - latOf(b)) * i) / N; pts.push(mer(B(lat), lat)); }
      return pts;
    };
    const parts: [number, number][] = lo >= hi ? [[-90, 90]] : [...(lo > -89.5 ? [[-90, lo] as [number, number]] : []), ...(hi < 89.5 ? [[hi, 90] as [number, number]] : [])];
    if (parts.length) p.clip(hp, () => { for (const [a, b] of parts) { const pts = band(a, b); p.gradFill(pts, o.backHair!, mul(o.backHair!, SH_FELT), light); p.poly(pts, null, 0.7 * ow); } });
  }
  if (backCol && (o.hat === "nemes" || o.hat === "khat")) p.clip(hp, () => { for (let k = 0; k < 12; k++) p.band([[300 - 2 * H.a, hc - H.b + k * 0.16 * HH], [300 + 2 * H.a, hc - H.b + k * 0.16 * HH]], o.hat === "khat" ? o.trim ?? "#2f5fc0" : "#2f5fc0", 0.06 * HH, 0); });
  p.inkRing(hp, 0.8 * ow, thick); // round 5: ref head ink ~3.3 % of the head width (was ~4 %)
  if (XR > 0) { // x-ray: the skull on the head ball, its sockets / nose / teeth where the face sits
    const t0 = p.g.getTransform(), K = Math.hypot(t0.a, t0.b), cxF = 300 + 2.5 * u * sk, fxF = cxF + 24 * u * fFace, exF = 13 * u * (1 - 0.18 * Math.min(1.5, Math.abs(fFace))), mxF = cxF + 16 * u * fFace;
    xHead = { skull: hp.map(([x, y]) => p.dev(300 + (x - 300) * 0.88, hc + (y - hc) * 0.88)), w: u * K,
      eyes: [p.dev(fxF - exF, fy), p.dev(fxF + exF, fy), aT < 106 && !back ? 1 : 0], nose: [p.dev(fxF, fy + 7 * u), p.dev(fxF - 3.5 * u, fy + 13 * u), p.dev(fxF + 3.5 * u, fy + 13 * u)],
      teeth: [p.dev(mxF - 12 * u, fy + 22 * u), p.dev(mxF + 12 * u, fy + 22 * u)] };
  }
  ear(true);
  const off = opts.hat; // undefined = seated on the head; [dx, dy, spin] = hopping / flying; null = gone
  if (o.tufts && !back) p.clip(hp, () => { const Rw = H.a * HX; // thief bell r2 (refs: dark hair showing under every hat): a tuft at each temple
    for (const L of [-74, 74]) { const lon = rad(th + L), dp = Math.cos(lon); if (dp < -0.25) continue;
      const x = 300 + Rw * Math.sin(lon), y = crown + 0.46 * HH, s = Math.sign(Math.sin(lon)) || 1, k = 0.55 + 0.45 * Math.max(0, dp);
      p.poly([[x - s * 0.3 * Rw * k, y - 0.2 * HH], [x + s * 0.25 * Rw, y - 0.22 * HH], [x + s * 0.25 * Rw, y + 0.16 * HH], [x - s * 0.02 * Rw, y + 0.12 * HH], [x - s * 0.1 * Rw * k, y + 0.02 * HH], [x - s * 0.22 * Rw * k, y + 0.05 * HH]], o.tufts!, 0); } });
  if (off === undefined) hatOn(p, o, hp, { ...H, a: H.a * HX }, 300, hc + Math.min(pitch, 1.2) * 0.03 * HH, light, seed, F, false, E, th);
  const brim = !!o.hat && !NOBRIM.has(o.hat) && off === undefined;
  if (!back && faceOn) {
    const drawFace = () => {
      if (expr === "evil") p.clip(hp, () => { // the top of the face in shadow (ref 18): a dark band down to just under the eyes, softened by a half band
        p.poly([[300 - 160 * u, fy - 220 * u], [300 + 160 * u, fy - 220 * u], [300 + 160 * u, fy - 9 * u], [300 - 160 * u, fy - 9 * u]], "rgba(52,16,52,0.62)", 0);
        p.poly([[300 - 160 * u, fy - 9 * u], [300 + 160 * u, fy - 9 * u], [300 + 160 * u, fy + 4 * u], [300 - 160 * u, fy + 4 * u]], "rgba(52,16,52,0.3)", 0); });
      beardOn(p, o, 300 + 7 * u * fFace, fy, H, u, HH, light, thick, false);
      faceFront(p, 300 + 2.5 * u * sk, fy, W, expr, fFace, look, lid, brim, skin, o.moustache, o.build === "stout" || o.build === "fat", opts.talk ?? -1, opts.browUp ?? 0, opts.tears ?? -1, o.glasses, o.neat, o.face?.brow ?? 1, !!o.face?.nose, !!o.face?.folds, Math.min(1, o.face?.narrow ?? 1), !!o.walrus, !!o.brush, !!o.face?.bulb);
    };
    if (o.mask) { // the print under the eyes: bone skull shape + dark sockets round the eye holes
      const cxF = 300 + 2.5 * u * sk, fxF = cxF + 24 * u * fFace, exF = 13 * u * (1 - 0.18 * Math.min(1.5, Math.abs(fFace))), sq = 1 - 0.35 * Math.min(1, Math.abs(fFace));
      const BONE = "#ece6d4", HOLE = "#2a2230";
      p.clip(hp, () => {
        p.ell(fxF, fy + 4 * u, 34 * u * sq, 38 * u, BONE, 0); p.ell(fxF, fy + 28 * u, 22 * u * sq, 14 * u, BONE, 0); // cranium + jaw print
        for (const sd of [-1, 1]) p.ell(fxF + sd * exF * 1.02, fy - 0.5 * u, 11.5 * u * (sd * fFace > 0 ? 1 : sq), 12.5 * u, HOLE, 0); // the sockets (eye holes)
        p.poly([[fxF, fy + 9 * u], [fxF - 4 * u * sq, fy + 16 * u], [fxF + 4 * u * sq, fy + 16 * u]], HOLE, 0); // the nose
      });
    }
    if (clipFace) p.clip(hp, drawFace); else drawFace();
    if (o.mask) { // the cloth covers the mouth: printed teeth over it (the jaw still drops on the open mouths)
      const cxF = 300 + 2.5 * u * sk, mxF = cxF + 16 * u * fFace, sq = 1 - 0.35 * Math.min(1, Math.abs(fFace)), my = fy + 23 * u + 6 * u * jaw;
      p.clip(hp, () => {
        p.ell(mxF, my, 17 * u * sq, (8 + 5 * jaw) * u, "#ece6d4", 0);
        p.line([[mxF - 15 * u * sq, my], [mxF + 15 * u * sq, my]], "#2a2230", 2 * u, false);
        for (let i = -3; i <= 3; i++) p.line([[mxF + i * 4.2 * u * sq, my - (6 + 4 * jaw) * u], [mxF + i * 4.2 * u * sq, my + (6 + 4 * jaw) * u]], "#2a2230", 1.6 * u, false);
      });
    }
    if ((opts.oxy !== undefined || opts.gface) && FACE3D) FACE3D(p, "oxy", 300 + 2.5 * u * sk + 16 * u * fFace, fy + 21 * u, th, u, HH, opts.oxy === undefined ? -1 : clamp(opts.oxy, 0, 1), W,
      { ex: 300 + 2.5 * u * sk + 24 * u * fFace, ey: fy, es: 13 * u * (1 - 0.18 * Math.min(1.5, Math.abs(fFace))), hc, ra: H.a * HX, rb: H.b, fFace, g: opts.gface }); // V-2 ride: the oxygen mask + g-face, turning with the head
  }
  if (off) { // the hat in the head's frame, lifted by d and spun about its own seat on the crown
    const head = p.rot ?? [0, 300, chin, 0, 0], a0 = head[0], C: P2 = [head[1], head[2]], o0: P2 = [head[3] ?? 0, head[4] ?? 0];
    const Pv: P2 = [300, crown + 0.2 * HH], q = rotAbout([Pv[0] + off[0] * HH, Pv[1] + off[1] * HH], a0, C);
    p.rot = [a0 + rad(off[2]), Pv[0], Pv[1], q[0] + o0[0] - Pv[0], q[1] + o0[1] - Pv[1]];
    hatOn(p, o, hp, { ...H, a: H.a * HX }, 300, hc, light, seed, F, false, E, th);
  }
  }
  p.g.restore();
  p.rot = A ? [rad(A), 300, hipY] : null;
  if (dress && robeK < 1) { // the gold robe held up by its hem over the head, sliding down over it (the head disappears into
    // it, then shows through the neck hole); the hands ride the hem down to the hips, then let it fall the rest of the way
    const hemY = torsoBot + (o.hem ?? 0.5) * HH, hw = 0.41 * W + (hemY - torsoBot) * 0.03, neck0 = chin - 0.04 * HH;
    p.g.save(); if (es < 1) { p.g.translate(0, sole); p.g.scale(1, es); p.g.translate(0, -sole); }
    // s2 (the long robe held overhead read as a yellow lampshade): overhead it is bunched up (short, wide) in the hands, its
    // neck opening on top; it comes down over the head and unrolls to full length as it settles on the shoulders
    const neckY = lerp(crown - 0.14 * HH, neck0, robeK), sy = lerp(0.36, 1, ((u0) => u0 * u0 * (3 - 2 * u0))(clamp((robeK - 0.25) / 0.75, 0, 1))), sx = 1 + 0.3 * (1 - robeK);
    p.g.save(); p.g.translate(tcx, neckY); p.g.scale(sx, sy); p.g.translate(-tcx, -neck0); dressLayer(o); p.g.restore();
    if (neckY + 0.03 * HH < crown) { p.ell(tcx, neckY + 0.05 * HH, 0.2 * W * sx, 0.05 * HH, "#3a2630", 1.6 * u); p.ell(tcx, neckY + 0.065 * HH, 0.14 * W * sx, 0.026 * HH, "#241726", 0); }
    const hemNow = neckY + (hemY - neck0) * sy, hy = Math.min(hemNow - 0.03 * HH, torsoBot - 0.05 * HH), hwS = (0.33 * W + (hw - 0.33 * W) * clamp((hy - neckY) / Math.max(1, hemNow - neckY), 0, 1)) * sx;
    if (robeK >= 0) for (const sd of [-1, 1]) { const S0 = sh(sd), Hd: P2 = [tcx + sd * (hwS + 7 * u), hy], Eb: P2 = [tcx + sd * (hwS + 22 * u), (S0[1] + hy) / 2];
      drawArm({ pts: [S0, Eb, Hd], front: true, hold: "fist" } as Arm); }
    p.g.restore();
  }
  for (const a of arms) if (a.over && !a.smear && (a.front || (a.fw ?? 0) > 0.5)) { // V-2 ride: the forearm + hand over the head (brow, binoculars)
    const ln = armLine(a), half = ln.slice(Math.floor(ln.length * 0.45));
    p.stroke(half, 6.4 * u, armCol);
    if (a.hold && a.hold !== "cat" && a.hold !== "cat1") holdOf(a); else if (HANDC) hDot(p, a.pts[2][0], a.pts[2][1], 5.5 * u, u); else p.dot(a.pts[2][0], a.pts[2][1], 5.5 * u, LIMB); }
  for (const a of arms) if (a.front && (a.hold === "phone" || a.hold === "cell") && a.pts[2][1] < chin + 0.1 * HH) holdOf(a); // pudding s3 (refs: the pool caller): a phone at the ear sits over the cheek, not under the head
  for (const a of arms) if (a.hold === "cat" || a.hold === "cat1") { p.stroke(a.sharp ? [lerp2(a.pts[1], a.pts[2], 0.3), a.pts[2]] : curve(a.pts[0], a.pts[1], a.pts[2]).slice(5), 6.4 * u, armCol); holdOf(a); }
  if (XR > 0) { // x-ray flash: everything drawn goes dark blue, then the bones in white on top (old-cartoon electrocution)
    const g = p.g, BONE = "#eef3ff", XB = "#1a2152"; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = XR;
    g.globalCompositeOperation = "source-atop"; g.fillStyle = XB; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.globalCompositeOperation = "source-over";
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = BONE; g.fillStyle = BONE;
    const pl = (pts: P2[], w: number) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.lineWidth = w; g.stroke(); };
    const knob = (q: P2, r: number) => { g.beginPath(); g.arc(q[0], q[1], r, 0, Math.PI * 2); g.fill(); };
    for (const b of p.bones ?? []) { pl(b.pts, 0.42 * b.w); knob(b.pts[0], 0.36 * b.w); knob(b.pts[b.pts.length - 1], 0.36 * b.w); if (b.pts.length === 3) knob(b.pts[1], 0.34 * b.w); }
    if (xTorso) { pl(xTorso.spine, xTorso.w); for (const r of xTorso.ribs) pl(r, 0.62 * xTorso.w); pl(xTorso.clav, 0.6 * xTorso.w); g.beginPath(); xTorso.pelvis.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); }
    // a partial x-ray (< 1, e.g. Edison take J "it doesn't stop your heart") keeps the face: no skull (the death-flash read)
    if (xHead && XR >= 1) {
      const w = xHead.w; g.beginPath(); xHead.skull.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
      if (xHead.eyes[2]) { g.fillStyle = XB; for (const e of [xHead.eyes[0], xHead.eyes[1]]) { g.beginPath(); g.ellipse(e[0], e[1], 9 * w, 10 * w, 0, 0, Math.PI * 2); g.fill(); }
        g.beginPath(); xHead.nose.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill();
        g.strokeStyle = XB; pl(xHead.teeth, 2.4 * w); const [a, b] = xHead.teeth; for (let i = 1; i < 6; i++) pl([[a[0] + ((b[0] - a[0]) * i) / 6, a[1] - 4 * w], [a[0] + ((b[0] - a[0]) * i) / 6, a[1] + 4 * w]], 1.6 * w); }
    }
    g.restore(); p.bones = null;
  }
  p.rot = null;
};

export type SideOpts = {
  phase?: number; expr?: Expr; mode?: "march" | "run" | "stand" | "swing" | "push" | "kneel"; blink?: boolean | number; stomp?: number; pose?: number;
  /** step length as a multiple of 0.8 m (370 units): matches 1.6 m/s at 2 steps/s; scale by the view's foreshortening */
  stride?: number; light?: number; seed?: number;
  /** push mode: where the hands land at pose 1, in final canvas units (e.g. the swing kid's back) */
  hand?: [number, number];
  /** push mode: the body lean in degrees (default 14 x pose); pudding r4 mail: hands on a target with a small lean */
  leanDeg?: number;
  /** a prop held in both hands in front (cat, basket...): up 0 = chest .. 1 = overhead */
  hold?: Hold; coat?: number; cat?: CatOpts; size?: number; up?: number;
  talk?: number;
};

/** two-bone leg, knee bending forward (+x) */
const ik = (hip: P2, ank: P2, l1: number, l2: number): P2 => {
  const dx = ank[0] - hip[0], dy = ank[1] - hip[1], d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - 0.01);
  const A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.atan2(dy, dx) - A;
  return [hip[0] + l1 * Math.cos(k), hip[1] + l1 * Math.sin(k)];
};

/** hip height of the seated kid in `swing` mode (design units); swingKid seats the torso bottom on the plank */
const SWING_HIP = 733;

/** side view facing screen-right; march footfalls land at phase 0 (near foot) and 0.5 (far foot), like the front view.
 *  The stance foot is planted: it slides back at exactly the walking speed while the hip rises and falls over it. */
export const bodySide = (p: Pen, o: Outfit, opts: SideOpts) => {
  WIND = (opts as { wave?: number }).wave ?? 0; HANDC = o.hand ?? null; FACEX = { goatee: o.goatee, sq: o.squareGlasses, gl: o.glasses };
  const { phase = 0, expr = "neutral", mode = "march", blink = false, stomp = 1, pose = 0, stride = 1, light = DEF_LIGHT, seed = 1 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, two = Math.PI * 2, lid = lidOf(blink);
  const H0s = headBlob(seed, Bd.a, 1), H: Blob = { ...shapeHead(o, H0s), asym: 0.12, rot: rad(3 + 3 * (rnd(seed, 7) - 0.5)) };
  const W = 2 * H0s.a, HH = 2 * H0s.b, u = W / 100, sole = 975, ankY = sole - 4 * u;
  const thick = thickAngle(light), ow = 5 * u;
  const legLen = (Bd.legs + 0.12) * HH - 4 * u, l1 = legLen / 2, l2 = legLen / 2;
  const nearCol = LIMB, farCol = LIMB, footCol = o.boots === INK ? LIMB : o.boots; // round 6: navy tubes as in front view
  p.lit = [Math.cos(light), Math.sin(light)];
  type LegS = { ank: P2; pitch: number; near: boolean; knee?: P2 };
  const legs: LegS[] = [];
  let hipY = ankY - legLen * 0.995, lean = 0, nearFwd = 0;
  if (mode === "march" || mode === "run") {
    // run: each foot is down only 36 % of the cycle (airborne between steps), knees stay bent, the heel kicks up
    const run = mode === "run", D = run ? 0.36 : 0.5, S = 370 * stride, liftH = run ? 0.42 * legLen : Math.max(0.16 * legLen, (0.3 + 0.25 * (stomp - 1)) * legLen);
    const st = (ph: number) => {
      const c = (((phase + ph) % 1) + 1) % 1;
      if (c < D) { const s = c / D; return { x: S / 2 - S * s, h: 0, stance: true, s }; }
      const s = (c - D) / (1 - D); // swing: cycloid in world space, so the foot leaves and lands at zero ground speed
      return { x: -S / 2 + S * s - (S / Math.PI) * Math.sin(2 * Math.PI * s), h: liftH * (run ? Math.sin(Math.PI * s) ** 0.7 : Math.sin(Math.PI * s ** 0.75) * (1.15 - 0.5 * s)), stance: false, s };
    };
    const nL = st(0), fL = st(0.5), stance = nL.stance ? nL : fL.stance ? fL : null;
    const L0 = legLen * (run ? 0.9 : 1);
    if (stance) {
      const Leff = L0 * (1 - (run ? 0.06 : 0.035) * Math.sin(Math.PI * stance.s));
      hipY = ankY - Math.sqrt(Math.max(1, Leff * Leff - stance.x * stance.x));
    } else hipY = ankY - L0 - 0.04 * legLen;
    for (const [L, near] of [[fL, false], [nL, true]] as const)
      legs.push({ ank: [300 + L.x, ankY - L.h], pitch: L.stance ? (run ? 0 : rad(-16) * Math.max(0, 1 - L.s / 0.18)) : rad((run ? 55 : 62) * Math.sin(Math.PI * L.s) * (1 - 1.6 * L.s)), near });
    lean = run ? 13 + 2 * Math.cos(2 * two * phase) : 6 + 2.5 * Math.cos(2 * two * phase); // walk (ref 16): 8.5 deg at contact, 3.5 at passing
    nearFwd = clamp(nL.x / (S / 2), -1, 1);
  } else if (mode === "push") {
    hipY = ankY - 0.87 * legLen;
    // stepping push (phase = distance / 1.12 m): the planted foot travels back under the body, the other swings forward lifted
    const sp = (((phase ?? 0) % 1) + 1) % 1, tri = sp < 0.5 ? 2 * sp : 2 - 2 * sp, sw = Math.sin(Math.PI * ((2 * sp) % 1));
    const fa = -0.5 + 0.82 * tri, fb = 0.32 - 0.82 * tri;
    legs.push({ ank: [300 + fa * legLen, ankY - (sp < 0.5 ? 0.08 * legLen * sw : 0)], pitch: rad(-8), near: false },
      { ank: [300 + fb * legLen, ankY - (sp >= 0.5 ? 0.08 * legLen * sw : 0)], pitch: 0, near: true });
    lean = opts.leanDeg ?? 14 * pose;
  } else if (mode === "swing") {
    hipY = SWING_HIP;
    const a = rad(60 * pose);
    for (const [dx, near] of [[-6, false], [0, true]] as const) {
      const knee: P2 = [300 + l1 * 0.98 + dx * u, hipY + 6 * u];
      legs.push({ ank: [knee[0] + l2 * Math.sin(a), knee[1] + l2 * Math.cos(a)], pitch: -a * 0.5, near });
    }
  } else if (mode === "kneel") {
    // Egyptian adoration: knees on the floor, shins flat behind, sitting back on the heels; pose 0..1 bows forward
    const kneeY = ankY - 2 * u;
    hipY = kneeY - 0.55 * l1;
    for (const [dx, near] of [[-5, false], [0, true]] as const) {
      const knee: P2 = [300 + 0.835 * l1 + dx * u, kneeY];
      legs.push({ knee, ank: [knee[0] - 0.96 * l2, ankY - u], pitch: Math.PI, near });
    }
    lean = 6 + 12 * pose; // a resting bow even at pose 0 (verifier 2: "no bow"); deeper tipped the long torso over
  } else {
    legs.push({ ank: [300 - 10 * u, ankY], pitch: 0, near: false }, { ank: [300 + 12 * u, ankY], pitch: 0, near: true }); // apart: overlapped they read as one stick
  }
  const torsoBot = hipY + 0.12 * HH, chin = torsoBot - Bd.torso * HH, hc = chin - H.b, crown = hc - H.b, hip: P2 = [300, hipY];
  p.rot = null;
  const trC = mix(o.pants, "#9a9ab4", 0.22); // o.trousers: cloth trouser legs as in the front view (the far one in shade)
  TROUSERS = o.trousers ? { c: trC, w: 15 * u, rim: 1.1 * u, k: 0, paths: [], top: 1e9 } : null;
  for (const L of legs) {
    const knee = L.knee ?? (mode === "swing" ? ([300 + l1 * 0.98 + (L.near ? 0 : -6 * u), hipY + 6 * u] as P2) : ik(hip, L.ank, l1, l2));
    const hp0: P2 = [300 + (L.near ? 0 : -5 * u), hipY];
    if (TROUSERS) TROUSERS.c = L.near ? trC : shade(trC, 0.82);
    legStroke(p, [hp0, knee, L.ank], 7 * u, L.near ? nearCol : farCol);
    const c = Math.cos(L.pitch), s = Math.sin(L.pitch);
    footStroke(p, [L.ank[0] - 3 * u * c, L.ank[1] - 3 * u * s], [L.ank[0] + 13 * u * c, L.ank[1] + 13 * u * s + 0.5 * u],
      7.5 * u, L.near ? footCol : footCol === INK ? INK : shade(footCol, 0.82));
  }
  TROUSERS = null;
  if (o.kilt && mode === "kneel") {
    // a wrap over hips + thighs only: the folded shins and the soles behind stay visible (a floor-length block read as
    // "bodies on white boxes", verifier 2)
    const kx = 300 + 0.835 * l1, ky = ankY - 2 * u, wy = hipY - 0.2 * HH;
    const kp: P2[] = [[300 - 0.34 * W, wy], [300 + 0.3 * W, wy], [kx + 4 * u, ky - 0.15 * HH], [kx - 8 * u, ky - 0.07 * HH], [300 - 0.32 * W, hipY + 0.06 * HH]];
    p.gradFill(kp, o.kilt, mul(o.kilt, SH_CLOTH), light);
    p.clip(kp, () => { for (let k = 0; k < 5; k++) p.stroke([[300 - 0.2 * W + k * 0.12 * W, wy + 0.08 * HH], [300 + k * 0.16 * W, ky - 4 * u]], 1.3 * u, shade(o.kilt!, 0.8)); });
    p.poly(kp, null, ow * 0.85);
  }
  // ---- upper body leans about the hip ----
  p.rot = lean ? [rad(lean), 300, hipY] : null;
  const fatS = o.build === "fat"; // thief bell: the belly sticks out forward in profile
  const T: Blob = { a: (fatS ? 0.5 : o.build === "stout" ? 0.36 : 0.31) * W, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: fatS ? 2.05 : 2.5, egg: fatS ? 0.3 : 0.1, asym: 0.06,
    rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = 300 + (fatS ? 12 : 2) * u, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const armCol = LIMB, farArm = LIMB;
  const S: P2 = [tcx + 0.05 * T.a, chin + 0.14 * HH], aLen = 0.95 * HH;
  const swingArm = (ang: number): [P2, P2, P2] => {
    const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.5, S[1] + Math.cos(ang) * aLen * 0.5], a2 = ang + rad(16) * Math.sign(ang || 1);
    return [S, e, [e[0] + Math.sin(a2) * aLen * 0.5, e[1] + Math.cos(a2) * aLen * 0.5]];
  };
  const rifle = !!o.rifle && (mode === "march" || mode === "stand");
  const B0: P2 = [tcx + 0.72 * T.a, chin + 0.58 * HH], B1: P2 = [tcx - 0.95 * T.a - 22 * u, crown - 0.4 * HH];
  let near: [P2, P2, P2], far: [P2, P2, P2] | null;
  if (mode === "swing") { near = [S, [S[0] + 12 * u, S[1] - 0.16 * HH], [300 + 6 * u, chin - 0.3 * HH]]; far = [S, [S[0] + 8 * u, S[1] - 0.18 * HH], [300 + 2 * u, chin - 0.36 * HH]]; }
  else if (mode === "push") {
    const reach = 0.55 * HH + 0.45 * HH * pose;
    let hN: P2 = [S[0] + reach, S[1] + 0.06 * HH];
    if (opts.hand) {
      // target is in final canvas units; the arm is drawn inside the lean rotation, so undo it
      const th = -rad(lean), dx = opts.hand[0] - 300, dy = opts.hand[1] - hipY;
      const tg: P2 = [300 + dx * Math.cos(th) - dy * Math.sin(th), hipY + dx * Math.sin(th) + dy * Math.cos(th)];
      hN = [hN[0] + (tg[0] - hN[0]) * pose, hN[1] + (tg[1] - hN[1]) * pose];
    }
    near = [S, [(S[0] + hN[0]) / 2, (S[1] + hN[1]) / 2 + 0.06 * HH], hN];
    far = [S, [(S[0] + hN[0]) / 2 - 4 * u, (S[1] + hN[1]) / 2 - 0.02 * HH], [hN[0] - 6 * u, hN[1] - 0.08 * HH]];
  } else if (mode === "kneel") { // both arms raised forward and up toward the goddess
    // the bow pivots on the hip, so the head swings forward more than the shoulder: undoing most of it about the shoulder
    // swung the hands back into the face (verifier 2). Undo only a third; elbow under and ahead of the chin, forearm up
    // in front of the face, hands at eye level ~40 units clear of it (traced on a mock canvas, pose 0 and 1).
    const up = rad(-0.35 * lean);
    const arm = (dx: number, dy: number): [P2, P2, P2] => {
      const e: P2 = [S[0] + 0.6 * HH, S[1] - 0.15 * HH], h: P2 = [S[0] + 0.84 * HH, S[1] - 0.82 * HH];
      const rt = ([a, b]: P2): P2 => [S[0] + (a - S[0]) * Math.cos(up) - (b - S[1]) * Math.sin(up) + dx, S[1] + (a - S[0]) * Math.sin(up) + (b - S[1]) * Math.cos(up) + dy];
      return [S, rt(e), rt(h)];
    };
    near = arm(0, 0); far = arm(-7 * u, 4 * u);
  } else if (rifle) { near = [S, [S[0] - 4 * u, S[1] + 0.42 * HH], B0]; far = mode === "march" ? swingArm(rad(30) * nearFwd) : swingArm(0); }
  else if (mode === "run") { // elbows bent ~90 deg, pumping opposite to the legs
    const pump = (ang: number): [P2, P2, P2] => {
      const e: P2 = [S[0] + Math.sin(ang) * aLen * 0.48, S[1] + Math.cos(ang) * aLen * 0.48], a2 = ang + rad(95);
      return [S, e, [e[0] + Math.sin(a2) * aLen * 0.42, e[1] + Math.cos(a2) * aLen * 0.42]];
    };
    near = pump(rad(-45) * nearFwd); far = pump(rad(45) * nearFwd);
  }
  else if (opts.hold) { // a prop carried in both hands: chest (up 0) .. overhead (up 1), the arms reach forward (refs 14/16)
    const k = opts.up ?? 0, hN: P2 = [S[0] + lerp(0.42, 0.22, k) * HH, S[1] + lerp(0.42, -1.55, k) * HH], eN: P2 = [S[0] + lerp(0.3, 0.3, k) * HH, S[1] + lerp(0.36, -0.7, k) * HH];
    near = [S, eN, hN]; far = [S, [eN[0] - 5 * u, eN[1] - 3 * u], [hN[0] - 0.3 * HH, hN[1]]];
  }
  else { near = swingArm(rad(-36) * nearFwd); far = mode === "march" ? swingArm(rad(36) * nearFwd) : null; }
  const sBall = (q: P2) => (HANDC ? hDot(p, q[0], q[1], 5.5 * u, u) : p.dot(q[0], q[1], 5.5 * u, LIMB));
  if (far) { p.stroke(curve(far[0], far[1], far[2]), 5.2 * u, farArm); sBall(far[2]); }
  if (o.cape) { // the cape streams back: further and higher the faster he goes, a 2-fold flutter on the stride
    const fly = mode === "run" ? 1 : mode === "march" ? 0.45 : 0.15, fl = Math.sin(Math.PI * 4 * phase) * 0.06 * HH * fly;
    const cp: P2[] = [[tcx + 0.2 * T.a, chin + 0.02 * HH], [tcx - 0.7 * T.a, chin + 0.0 * HH], [tcx - 1.2 * T.a - 0.9 * HH * fly, torsoBot - 0.25 * HH * fly + fl],
      [tcx - 1.0 * T.a - 0.75 * HH * fly, torsoBot + 0.35 * HH - 0.2 * HH * fly - fl], [tcx - 0.4 * T.a, torsoBot + 0.1 * HH]];
    p.gradFill(cp, o.cape, mul(o.cape, SH_CLOTH), light); p.poly(cp, null, ow * 0.85);
  }
  if (o.quiver) quiverOn(p, [tcx + 0.1 * T.a, torsoBot - 0.1 * HH], [tcx - 0.9 * T.a, chin - 0.4 * HH], u, HH);
  if (o.dress && mode !== "kneel") { // the narrow tunic in profile, hem above the knee (soldiers) or mid-calf (the king)
    const hemY = torsoBot + (o.hem ?? 0.5) * HH, dp = tunicPts(tcx, chin - 0.04 * HH, hemY, 1.05 * T.a, 1.3 * T.a, 0.09 * HH);
    p.crescent(dp, o.dress, mul(o.dress, SH_BODY_C), light, 0.8 * T.a, 0.1 * T.a, 0.2 * T.a, mix(o.dress, "#e4f4ff", 0.42)); // v9b: side-view robes get the highlights too
    p.clip(dp, () => {
      if (o.trim) p.band([[0, hemY - 0.05 * HH], [600, hemY - 0.05 * HH]], o.trim, 0.07 * HH, 1.4 * u);
      p.band([[0, torsoBot - 0.16 * HH], [600, torsoBot - 0.16 * HH]], o.belt ?? shade(o.dress!, 0.55), 0.08 * HH, 1.4 * u);
    });
    p.inkRing(dp, ow, thick);
  } else {
  // Ghost Army (o.ww2 only, other casts unchanged): the uniform shows in profile too: the tunic (vest) over the shirt, the cloth
  // texture, a sliver of shirt + tie at the collar front, the near-side patch pockets, the Iron Cross on his left pocket
  const tun = o.ww2 || o.hat === "cowboy" ? o.vest ?? o.jacket : o.jacket;
  p.gradFill(tp, tun, mul(tun, SH_CLOTH), light);
  p.clip(tp, () => {
    if (!o.ww2 && o.hat === "cowboy" && o.vest) p.poly([[tcx + 0.55 * T.a, chin - 0.08 * HH], [tcx + 1.2 * T.a, chin - 0.08 * HH], [tcx + 1.2 * T.a, chin + 0.5 * HH]], o.jacket, 1.2 * u);
    if (o.ww2) {
      if (o.fabric) fabricOn(p, o.fabric, [tcx - 1.6 * T.a, chin - 0.3 * HH, tcx + 1.6 * T.a, torsoBot + 0.3 * HH], ((o.fabricK ?? FAB_K) * HH) / 512, tcx, chin);
      if (o.vest) {
        p.poly([[tcx + 0.5 * T.a, chin - 0.08 * HH], [tcx + 1.2 * T.a, chin - 0.08 * HH], [tcx + 1.2 * T.a, chin + 0.46 * HH]], o.jacket, 1.2 * u);
        if (o.tie) p.poly([[tcx + 0.84 * T.a, chin + 0.01 * HH], [tcx + 1.1 * T.a, chin + 0.01 * HH], [tcx + 1.1 * T.a, chin + 0.42 * HH]], o.tie, 1 * u);
      }
      if (o.ww2.pockets) for (const [y0, h] of [[0.24, 0.2], [0.7, 0.26]] as const) {
        const x = tcx + 0.3 * T.a, pw = 0.24 * T.a, y = chin + y0 * HH, yb = y + h * HH; if (yb > torsoBot + 0.05 * HH) continue;
        p.stroke([[x - pw, y], [x - pw, yb], [x + pw, yb], [x + pw, y]], 1.4 * u, shade(tun, 0.6));
        p.poly([[x - pw - 1.5 * u, y - 0.02 * HH], [x + pw + 1.5 * u, y - 0.02 * HH], [x + pw + 1.5 * u, y + 0.05 * HH], [x, y + 0.085 * HH], [x - pw - 1.5 * u, y + 0.05 * HH]], shade(tun, 1.07), 1.2 * u);
        p.ell(x, y + 0.05 * HH, 2.4 * u, 2.4 * u, o.buttons ?? "#9aa0a8", 0.8 * u); glint(p, x, y + 0.05 * HH, 2.4 * u);
      }
      if (o.ww2.iron) { const x = tcx + 0.3 * T.a, y = chin + 0.4 * HH;
        for (const [w, c] of [[5.4, "#d9dde4"], [3.4, "#1e1c22"]] as const) { p.band([[x, y - 6.5 * u], [x, y + 6.5 * u]], c, w * u, 0); p.band([[x - 6.5 * u, y], [x + 6.5 * u, y]], c, w * u, 0); } }
    }
    if (o.belt) p.band([[tcx - 0.65 * T.a, chin - 0.05 * HH], [tcx + 0.75 * T.a, torsoBot - 0.1 * HH]], o.belt!, 5.5 * u, 1.8 * u);
    if (o.sash) p.band([[tcx - 1.3 * T.a, torsoBot - 0.32 * HH], [tcx + 1.3 * T.a, torsoBot - 0.32 * HH]], o.sash, 0.13 * HH, 1.8 * u);
    if (!o.dress && !o.kilt && !o.tank) for (let i = 0; i < 3; i++) { const y = chin + 0.16 * HH + i * 0.24 * HH; p.dot(tcx + 0.8 * T.a, y, 3 * u, INK); p.dot(tcx + 0.8 * T.a, y, 2.2 * u, o.buttons ?? shade(o.jacket, 0.7)); }
    if (o.collar) for (const [r, col] of [[0.3, o.collar], [0.22, "#f3c84a"], [0.14, shade(o.collar, 1.25)]] as const)
      p.ell(tcx + 0.2 * T.a, chin + 0.02 * HH, T.a * (0.62 + r * 1.1), r * HH, col, 2 * u, 0, 180);
  });
  p.inkRing(tp, ow, thick);
  }
  if (o.gunbelt && !o.dress) { // thief bell: the cartridge belt across the hip, the holster on the near (right) hip, the grip raking back
    const yL = torsoBot - 0.12 * HH, x = tcx - 0.15 * T.a, y0 = torsoBot - 0.1 * HH, lc = shade(o.gunbelt, 0.92);
    p.clip(tp, () => { p.band([[tcx - 1.6 * T.a, yL - 0.02 * HH], [tcx + 1.6 * T.a, yL + 0.02 * HH]], o.gunbelt!, 0.085 * HH, 1.1 * u);
      for (let k = -2; k <= 3; k++) p.poly([[tcx + k * 0.3 * T.a - 1.7 * u, yL - 0.03 * HH], [tcx + k * 0.3 * T.a + 1.7 * u, yL - 0.03 * HH], [tcx + k * 0.3 * T.a + 1.7 * u, yL + 0.02 * HH], [tcx + k * 0.3 * T.a - 1.7 * u, yL + 0.02 * HH]], "#d9b24a", 0.7 * u); });
    if (!o.holster3d) { p.poly([[x - 8 * u, y0 - 0.15 * HH], [x - 1 * u, y0 - 0.2 * HH], [x + 4 * u, y0 - 0.13 * HH], [x + 2 * u, y0 + 0.02 * HH], [x - 6 * u, y0 + 0.01 * HH]], "#6a3e22", 1.4 * u);
    const hp2: P2[] = [[x - 9 * u, y0 - 0.03 * HH], [x + 9 * u, y0 - 0.03 * HH], [x + 11 * u, y0 + 0.36 * HH], [x + 4 * u, y0 + 0.44 * HH], [x - 4 * u, y0 + 0.36 * HH]];
    p.shadedFill(hp2, lc, mul(lc, SH_CLOTH), light, 10 * u, 0.4); p.poly(hp2, null, 1.6 * u); p.stroke([[x - 7 * u, y0 + 0.05 * HH], [x + 8 * u, y0 + 0.05 * HH]], 1.6 * u, shade(lc, 0.62)); }
    else HOLSTER3D?.(p, o, x, y0, 0, u, HH, true);
  }
  if (o.bandana && !o.dress) { const bc = o.bandana, fr = tcx + 0.95 * T.a; // the bandana's knot band + the triangle hanging down the front of the neck
    p.band([[tcx - 0.6 * T.a, chin + 0.01 * HH], [fr, chin + 0.02 * HH]], shade(bc, 0.9), 0.07 * HH, 1.2 * u);
    const tri: P2[] = [[fr - 0.5 * T.a, chin + 0.02 * HH], [fr + 0.06 * T.a, chin + 0.02 * HH], [fr - 0.05 * T.a, chin + 0.34 * HH]];
    p.shadedFill(tri, bc, mul(bc, SH_CLOTH), light, 0.3 * T.a, 0.4); p.poly(tri, null, 1.4 * u); }
  if (o.kilt && mode !== "kneel") { // the white kilt in profile: wraps the hips, the pleated front flap juts forward and down
    const k0 = torsoBot - 0.34 * HH, k1 = torsoBot + 0.3 * HH, kb = T.a * 1.04;
    const kp: P2[] = [[tcx - kb, k0], [tcx + kb, k0], [tcx + kb * 1.32, k1], [tcx - kb * 1.06, k1 - 0.04 * HH]];
    p.gradFill(kp, o.kilt, mul(o.kilt, SH_CLOTH), light);
    p.clip(kp, () => {
      for (let k = -3; k <= 3; k++) p.stroke([[tcx + k * 0.24 * kb, k0 + 0.1 * HH], [tcx + k * 0.28 * kb + 0.12 * kb, k1]], 1.3 * u, shade(o.kilt!, 0.8));
      p.band([[tcx - kb * 1.4, k0 + 0.04 * HH], [tcx + kb * 1.4, k0 + 0.04 * HH]], o.collar ?? "#d9a33a", 0.06 * HH, 1.2 * u);
    });
    p.poly(kp, null, ow * 0.85);
  }
  if (rifle) {
    p.band([B0, B1], "#7a4b2a", 5 * u, 1.5 * u, "round");
    p.band([lerp2(B0, B1, 0.6), B1], "#8d949c", 2.4 * u, 1.2 * u, "round");
  }
  if (mode !== "kneel") { p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); sBall(near[2]); }
  if (opts.hold) drawHold(p, opts.hold, near[2], [near[2][0] - near[1][0], near[2][1] - near[1][1]], u, HH, opts.coat ?? 0, opts.cat ?? {}, opts.size ?? 1);
  // ---- head ----
  const hx = 300 + 4 * u;
  hatBehind(p, o, H, hx, hc, light, thick, ow, true);
  const hp = blobPts(hx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  const hairC = o.sideFace ? (o.backHair ?? o.hair) : undefined;
  if (hairC) p.clip(hp, () => { // the back of the head (facing screen-right): crown back down to the nape, the hairline curving behind the ear
    const hb: P2[] = [[hx - 1.4 * H.a, hc - 1.3 * H.b], [hx + 0.2 * H.a, hc - 1.3 * H.b], [hx + 0.12 * H.a, hc - 0.55 * H.b], [hx - 0.08 * H.a, hc - 0.2 * H.b],
      [hx - 0.32 * H.a, hc + 0.18 * H.b], [hx - 0.55 * H.a, hc + 0.5 * H.b], [hx - 1.4 * H.a, hc + 0.55 * H.b]];
    p.shadedFill(hb, hairC, mul(hairC, SH_FELT), light, H.a); });
  if (o.sideFace) { const ex = hx - 0.16 * H.a, ey = hc + 0.1 * H.b; // the ear, just behind the head's middle
    p.ell(ex, ey, 0.17 * H.a, 0.25 * H.b, skin, ow * 0.75); p.arc(ex + 0.02 * H.a, ey, 0.08 * H.a, 0.14 * H.b, 110, 290, ow * 0.45, mul(skin, SH_SKIN)); }
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
  if (o.sideFace && o.part === "lock" && hairC) { // the side-part lock falling over the forehead from under the brim
    const lk: P2[] = [[hx + 0.18 * H.a, hc - 0.72 * H.b], [hx + 0.62 * H.a, hc - 0.66 * H.b], [hx + 0.7 * H.a, hc - 0.42 * H.b], [hx + 0.52 * H.a, hc - 0.3 * H.b], [hx + 0.44 * H.a, hc - 0.48 * H.b], [hx + 0.24 * H.a, hc - 0.56 * H.b]];
    p.poly(lk, hairC, ow * 0.6); }
  const brim = !!o.hat && !NOBRIM.has(o.hat);
  beardOn(p, o, hx + 30 * u, hc, H, u, HH, light, thick, true);
  faceSide(p, hx, hc, W, expr, lid, brim, skin, o.moustache, o.build === "stout" || o.build === "fat", opts.talk ?? -1, !!o.brush);
  if (mode === "kneel") { p.stroke(curve(near[0], near[1], near[2]), 5.2 * u, armCol); sBall(near[2]); } // raised in front of the face
  p.rot = null;
};

/** rope + seat + seated kid on a 700 x 2300 canvas; the pivot is design (350, 20); kid drawn at 0.92 scale */
export const swingKid = (p: Pen, o: Outfit, kick: number, expr: Expr, light = DEF_LIGHT, blink: number = 0) => {
  const rope = 1830, k = 1.1, HH = 2 * headBlob(5, BUILD[o.build ?? "adult"].a, 1).b;
  // two ropes from the pivot to the ends of a wide plank, the kid framed between them: a single rope behind the kid
  // ended at the cap and read as a hanging. Far rope behind the kid, near rope drawn over (clear of the face).
  const seat = rope + 18, x0 = 150, x1 = 550;
  p.line([[350, 20], [x0 + 16, seat + 4]], "#a07a4c", 10);
  p.poly(rrect(x0, seat, x1, seat + 36, 10), "#b5653f", 9);
  const g = p.g;
  g.save();
  g.translate(350 - 300 * k, rope + 18 - (SWING_HIP + 0.12 * HH) * k);
  g.scale(k, k);
  bodySide(new Pen(g), o, { expr, mode: "swing", pose: kick, light, seed: 5, blink });
  g.restore();
  p.line([[350, 20], [x1 - 16, seat + 4]], "#a07a4c", 10);
};

// ---------------- effects ----------------
export const fxNote = (p: Pen, kind: number, col = "#1f2a44") => {
  p.ell(70, 200, 46, 34, col, 8, 0, 360, -20);
  p.stroke([[110, 190], [110, 40]], 14);
  if (kind === 0) p.poly([[110, 40], [170, 70], [170, 110], [110, 82]], col, 8);
  else {
    p.ell(150, 170, 40, 30, col, 8, 0, 360, -20);
    p.stroke([[186, 160], [186, 20]], 14);
    p.poly([[110, 40], [186, 20], [186, 50], [110, 70]], col, 8);
  }
};

/** spark / impact star on a 500 x 500 canvas; t in 0..1 */
export const fxBurst = (p: Pen, t: number, col = "#fff3b0", rays = 10, r0 = 40, r1 = 230) => {
  const c = 250, e = 1 - (1 - t) ** 3;
  for (let i = 0; i < rays; i++) {
    const a = rad((i * 360) / rays + 7 * (i % 2)), ra = r0 + (r1 - r0) * e * (0.75 + 0.25 * (i % 2));
    p.poly([[c + r0 * 0.5 * Math.cos(a + 0.18), c + r0 * 0.5 * Math.sin(a + 0.18)], [c + ra * Math.cos(a), c + ra * Math.sin(a)],
      [c + r0 * 0.5 * Math.cos(a - 0.18), c + r0 * 0.5 * Math.sin(a - 0.18)]], col, Math.max(3, 8 * (1 - t)));
  }
  if (t < 0.5) p.ell(c, c, r0 * (1.4 - t), r0 * (1.4 - t), WHITE, 8);
};

/** water splash crown on an 800 x 800 canvas; t in 0..1 */
export const fxSplash = (p: Pen, t: number) => {
  const c = 400, size = 800, rise = Math.sin(Math.min(1, t * 1.3) * Math.PI);
  const blue = "#bfe8ff", deep = "#6cc0f0";
  if (rise > 0.02) {
    const pts: P2[] = [];
    for (let i = 0; i < 19; i++) {
      const h = (i % 2 ? 260 : 130) * rise * (0.7 + 0.3 * Math.sin(i * 1.7));
      pts.push([c - 330 + (660 * i) / 18, size - 120 - h]);
    }
    p.poly([...pts, [c + 330, size - 90], [c - 330, size - 90]], blue, 10);
    p.ell(c, size - 100, 360, 46, deep, 10);
  }
  for (let i = 0; i < 8; i++) {
    const a = rad(200 + i * 18), d = 120 + 380 * t, y = size - 160 + d * Math.sin(a) + 520 * t * t, r = 26 * (1 - t) + 6;
    if (t > 0.08 && y < size - 40) p.ell(c + d * Math.cos(a), y, r, r * 1.25, blue, 7);
  }
};

/** a small olive leaf tumbling in the wind on a 96 x 64 canvas; t 0..1 = flip phase (it squashes as it turns over) */
export const fxLeaf = (p: Pen, t: number) => {
  const s = Math.max(0.18, Math.abs(Math.cos(t * Math.PI * 2))), cx = 48, cy = 32, L = 40, Wd = 13 * s, pts: P2[] = [];
  for (let k = 0; k <= 10; k++) { const a = k / 10; pts.push([cx - L + 2 * L * a, cy - Wd * Math.sin(a * Math.PI)]); }
  for (let k = 10; k >= 0; k--) { const a = k / 10; pts.push([cx - L + 2 * L * a, cy + Wd * Math.sin(a * Math.PI)]); }
  p.poly(pts, t < 0.5 ? "#7f9a4e" : "#a9b876", 3);
};

/** dust puff on a 300 x 300 canvas; t in 0..1 */
export const fxPuff = (p: Pen, t: number) => {
  for (let i = 0; i < 5; i++) {
    const a = rad(160 + i * 55), d = 40 + 70 * t, r = (34 + 20 * (i % 2)) * (1 - 0.6 * t);
    p.ell(150 + d * Math.cos(a), 180 + d * 0.45 * Math.sin(a), r, r * 0.8, `rgba(238,225,205,${((1 - t) * Math.min(1, 0.25 + 5 * t)).toFixed(3)})`, 0); // v2: fades in (popped = flicker)
  }
};

/** circling stars on a 420 x 210 canvas */
export const fxStars = (p: Pen, t: number) => {
  for (let i = 0; i < 4; i++) {
    const a = t * Math.PI * 2 + (i * Math.PI) / 2, x = 210 + 150 * Math.cos(a), y = 110 + 40 * Math.sin(a), pts: P2[] = [];
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 14 : 34, b = rad(k * 36 - 90); pts.push([x + r * Math.cos(b), y + r * Math.sin(b)]); }
    p.poly(pts, "#ffd84a", 6);
  }
};

/** three jittering strain ticks on a 300 x 300 canvas */
export const fxCreak = (p: Pen, t: number) => {
  const j = 6 * Math.sin(t * 40);
  for (const a of [-30, 0, 30]) {
    const b = rad(a - 90);
    p.stroke([[150 + 70 * Math.cos(b) + j, 230 + 70 * Math.sin(b)], [150 + 100 * Math.cos(b) + 10 + j, 230 + 100 * Math.sin(b)],
      [150 + 130 * Math.cos(b) + j, 230 + 130 * Math.sin(b)]], 10);
  }
};

/** flat water ring (drawn top-down) on a 600 x 600 canvas; t in 0..1 */
export const fxRing = (p: Pen, t: number) => {
  // thin light water rings (white crest, pale blue trailing rings), thinning as they spread
  const g = p.g;
  for (let k = 0; k < 3; k++) {
    const u = t - k * 0.22;
    if (u <= 0 || u >= 1) continue;
    g.beginPath(); g.ellipse(300, 300, 60 + 230 * u, 60 + 230 * u, 0, 0, Math.PI * 2);
    g.strokeStyle = k === 0 ? "#f6fcff" : "#cfe8fa"; g.lineWidth = 9 * (1 - u) + 3; g.stroke();
  }
};

/** text-free sign on a 700 x 520 canvas: "no marching in step on the bridge". A bridge (deck + arch + piers), four
 *  identical pairs of marching legs in the same stride (in step), a bold red X over all of it. */
export const fxSign = (p: Pen) => {
  const g = p.g, RED = "#d42f2f";
  p.poly(rrect(14, 14, 686, 506, 40), "#f6ecd2", 0);
  p.poly(rrect(14, 14, 686, 506, 40), null, 14);
  // bridge: deck, stone arch underneath, two piers
  p.poly(rrect(70, 352, 630, 384, 8), "#8a5a3a", 9);
  g.beginPath(); g.moveTo(112, 470); g.quadraticCurveTo(350, 300, 588, 470);
  g.strokeStyle = INK; g.lineWidth = 16; g.lineCap = "round"; g.stroke();
  for (const x of [88, 612]) p.poly(rrect(x - 16, 384, x + 16, 470, 4), "#8a5a3a", 9);
  // four identical soldiers' legs mid-stride: same leg forward on every one = in step
  for (const x of [150, 278, 406, 534]) {
    p.poly(rrect(x - 30, 150, x + 30, 214, 14), "#357650", 9);                  // coat hem
    p.stroke([[x - 8, 210], [x + 34, 262], [x + 46, 338]], 15, INK);           // front leg
    p.stroke([[x + 6, 210], [x - 12, 274], [x - 36, 336]], 15, INK);           // back leg
    p.poly(rrect(x + 30, 330, x + 74, 350, 9), INK, 0);                          // boots point forward
    p.poly(rrect(x - 52, 328, x - 8, 348, 9), INK, 0);
  }
  // big red X
  for (const [a, b] of [[[96, 70], [604, 452]], [[604, 70], [96, 452]]] as [[number, number], [number, number]][]) {
    p.stroke([a, b], 58, "#ffffff");
    p.stroke([a, b], 42, RED);
  }
};

/** soft cartoon cloud on a 600 x 300 canvas */
export const fxCloud = (p: Pen, seed: number) => {
  const blobs: [number, number, number][] = [[150, 190, 80], [250, 150, 105], [360, 160, 95], [450, 195, 70], [300, 210, 90]];
  for (const [x, y, r] of blobs) p.ell(x + ((seed * 37) % 20) - 10, y, r, r * 0.8, "#ffffff", 0);
  p.ell(300, 235, 230, 40, "#ffffff", 0);
};

/** cast shadow on a 128 x 256 canvas: dark soft contact pool at the feet (y 205) and a softer tail that runs up the
 *  canvas = away from the sun, fading with distance; multiply colour (sRGB-encoded linear ratio), white = no change */
export const fxShadow = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 256);
  g.save(); g.filter = "blur(9px)";
  const lg = g.createLinearGradient(0, 205, 0, 22);
  lg.addColorStop(0, mix(col, WHITE, 0.08)); lg.addColorStop(0.55, mix(col, WHITE, 0.3)); lg.addColorStop(1, mix(col, WHITE, 0.85));
  g.fillStyle = lg;
  g.beginPath(); g.moveTo(40, 205); g.bezierCurveTo(36, 120, 46, 50, 64, 30); g.bezierCurveTo(82, 50, 92, 120, 88, 205); g.closePath(); g.fill();
  g.fillStyle = col; g.beginPath(); g.ellipse(64, 205, 30, 17, 0, 0, Math.PI * 2); g.fill();
  g.restore();
};

/** tight contact shadow right under the feet on a 128 x 128 canvas: dark core, short fall-off (multiply colour) */
export const fxContact = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.32, 0.02], [0.5, 0.22], [0.66, 0.58], [0.82, 0.88], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

/** floating wooden plank, side-on, on a 320 x 110 canvas */
export const fxPlank = (p: Pen) => {
  p.poly(rrect(14, 30, 306, 78, 10), "#a8744a", 9);
  p.line([[40, 46], [150, 44], [270, 50]], "#7d5234", 4);
  p.line([[60, 62], [200, 64], [284, 60]], "#7d5234", 4);
  p.dot(36, 54, 5, INK); p.dot(284, 54, 5, INK);
};

/** floating marching drum (no text) on a 260 x 240 canvas: white shell, red hoops, ink zig-zag cord */
export const fxDrum = (p: Pen) => {
  p.poly(rrect(40, 70, 220, 190, 16), "#f1ece0", 9);
  p.poly(rrect(32, 58, 228, 86, 12), "#c9373a", 8);
  p.poly(rrect(32, 176, 228, 204, 12), "#c9373a", 8);
  p.line([[52, 88], [82, 172], [112, 88], [142, 172], [172, 88], [202, 172]], INK, 6);
  p.ell(130, 58, 98, 18, "#f7f3ea", 8);
};

/** soft ground contact blob on a 128 x 128 canvas, multiply colour (sRGB-encoded linear ratio) in the centre */
export const fxBlob = (p: Pen, col: string) => {
  const g = p.g;
  g.fillStyle = WHITE; g.fillRect(0, 0, 128, 128);
  // soft contact shadow: flat core, then a long smooth (roughly gaussian) fall-off to white = no change
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [r, k] of [[0, 0], [0.5, 0.04], [0.64, 0.18], [0.76, 0.42], [0.87, 0.72], [0.95, 0.92], [1, 1]] as const) gr.addColorStop(r, mix(col, WHITE, k));
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
};

// ---------------- Egypt short: cats, the chariot, the Bastet statue ----------------
/** cat coats: base, stripes, belly/muzzle, eye colour */
const COATS: [string, string, string, string][] = [
  ["#f29a3a", "#c8651e", "#fbe3c0", "#3a2a18"], ["#a4a9b6", "#6f7484", "#ecebf1", "#2f3a24"], ["#f3d9a4", "#d4a062", "#fff3dc", "#3a2a18"],
  ["#3e3850", "#2a2536", "#5c5470", "#f3c84a"], ["#f6f2ea", "#f29a3a", "#ffffff", "#2a3a5a"], ["#38344a", "#29263a", "#4a4660", "#f3c84a"],
  ["#5f6e4c", "#4a5638", "#7f8f62", "#f3c84a"], // 6: patinated bronze (temple statues: they must read as statues, not live cats)
];
export type CatOpts = { coat?: number; pose?: "sit" | "lick" | "held" | "walk" | "arch"; phase?: number; blink?: number; look?: number; mood?: "calm" | "cute" | "smug" | "hiss"; statue?: boolean;
  /** acting: tail swish -1..1, head tilt in degrees, dangling hind-leg kick -1..1 (held cats) */
  tail?: number; tilt?: number; kick?: number;
  /** walk pose: the tail lies stretched out behind on the ground (the street accident: a foot lands on it) */
  tailDown?: boolean };
/** a cartoon cat, bottom centre at (x, y), s = scale (sitting height ~210 s). Same ink and shading rules as the people. */
export const catArt = (p: Pen, x: number, y: number, s: number, o: CatOpts = {}) => {
  const [base, stripe, belly, eyeC] = COATS[o.coat ?? 0], pose = o.pose ?? "sit", ow = 4.2 * s, sh2 = mul(base, SH_CLOTH);
  const L = DEF_LIGHT, blink = o.blink ?? 0, mood = o.mood ?? "calm";
  const head = (hx: number, hy: number, k = 1, eyesShut = false) => {
    const rx = 50 * s * k, ry = 42 * s * k, rot0 = p.rot;
    if (o.tilt && !rot0) p.rot = [(o.tilt * Math.PI) / 180, hx, hy + ry]; // head tilt about the neck
    const flat = mood === "hiss"; // a frightened cat lays its ears flat out to the sides
    for (const sx of [-1, 1]) { // ears, inner pink
      const ear: P2[] = flat ? [[hx + sx * 0.3 * rx, hy - 0.62 * ry], [hx + sx * 1.32 * rx, hy - 0.86 * ry], [hx + sx * 0.96 * rx, hy - 0.2 * ry]]
        : [[hx + sx * 0.25 * rx, hy - 0.7 * ry], [hx + sx * 0.78 * rx, hy - 1.42 * ry], [hx + sx * 0.98 * rx, hy - 0.35 * ry]];
      p.poly(ear, base, ow);
      p.poly(flat ? [[hx + sx * 0.46 * rx, hy - 0.6 * ry], [hx + sx * 1.15 * rx, hy - 0.78 * ry], [hx + sx * 0.9 * rx, hy - 0.36 * ry]]
        : [[hx + sx * 0.42 * rx, hy - 0.72 * ry], [hx + sx * 0.76 * rx, hy - 1.18 * ry], [hx + sx * 0.86 * rx, hy - 0.5 * ry]], o.statue ? "#4a4660" : "#f4a7b4", 0);
    }
    const hp = ellPts(hx, hy, rx, ry, 0, 360, 0, 40).map(([px, py]) => [px, py + (py > hy ? 0.08 * (py - hy) : 0)] as P2);
    p.shadedFill(hp, base, sh2, L, rx);
    p.clip(hp, () => {
      p.ell(hx, hy + 0.5 * ry, 0.6 * rx, 0.45 * ry, belly, 0); // muzzle
      if (!o.statue) for (const k2 of [-1, 0, 1]) p.stroke([[hx + k2 * 0.18 * rx, hy - 0.98 * ry], [hx + k2 * 0.14 * rx, hy - 0.62 * ry]], 5 * s, stripe);
    });
    p.inkRing(hp, ow * 1.1, thickAngle(L));
    const ey = hy - 0.05 * ry, ex = 0.4 * rx, lk = (o.look ?? 0) * 4 * s;
    for (const sx of [-1, 1]) {
      if (eyesShut || blink >= 1) p.arc(hx + sx * ex, ey + 3 * s, 9 * s * k, 5 * s * k, 200, 340, 3.2 * s);
      else if (mood === "smug" || blink > 0) {
        p.ell(hx + sx * ex, ey, 11 * s * k, 7 * s * k, eyeC, 2.4 * s, 0, 180);
        p.stroke([[hx + sx * ex - 12 * s * k, ey], [hx + sx * ex + 12 * s * k, ey]], 3.2 * s);
        p.dot(hx + sx * ex + lk, ey + 3 * s * k, 3.5 * s * k);
      } else if (flat) { // wide round eyes, pin pupils, brows pulled down to the nose: scared and angry, never a smile
        p.ell(hx + sx * ex, ey, 13 * s * k, 13 * s * k, "#fff6c8", 2.6 * s);
        p.dot(hx + sx * ex + lk * 0.5, ey, 3.4 * s * k);
        p.stroke([[hx + sx * (ex + 14 * s * k), ey - 20 * s * k], [hx + sx * (ex - 12 * s * k), ey - 12 * s * k]], 4.2 * s);
      } else {
        const big = mood === "cute" ? 1.45 : 1;
        p.ell(hx + sx * ex, ey, 10 * s * k * big, 12 * s * k * big, eyeC, 2.6 * s);
        p.ell(hx + sx * ex + lk, ey + s, 5 * s * k * big, 10 * s * k * big, INK, 0);
        if (mood === "cute") { p.dot(hx + sx * ex + lk - 3 * s * k, ey - 5 * s * k, 3.6 * s * k, WHITE); p.dot(hx + sx * ex + lk + 3 * s * k, ey + 4 * s * k, 1.8 * s * k, WHITE); }
      }
    }
    p.poly([[hx - 6 * s * k, hy + 0.3 * ry], [hx + 6 * s * k, hy + 0.3 * ry], [hx, hy + 0.42 * ry]], o.statue ? "#f3c84a" : "#e8788a", 1.8 * s);
    if (mood === "hiss") { // wide-open hissing mouth: dark inside, tongue, two long fangs from the top corners
      const my = hy + 0.46 * ry, mw = 16 * s * k, mh = 16 * s * k;
      p.ell(hx, my + mh * 0.45, mw, mh, MOUTH, 3 * s);
      p.ell(hx, my + mh * 0.95, mw * 0.55, mh * 0.35, TONGUE, 0);
      for (const sx of [-1, 1]) p.poly([[hx + sx * mw * 0.75, my - 1 * s], [hx + sx * mw * 0.35, my - 1 * s], [hx + sx * mw * 0.56, my + 11 * s * k]], WHITE, 1.6 * s);
    }
    else { p.arc(hx - 5 * s * k, hy + 0.45 * ry, 5 * s * k, 4 * s * k, 10, 170, 2.6 * s); p.arc(hx + 5 * s * k, hy + 0.45 * ry, 5 * s * k, 4 * s * k, 10, 170, 2.6 * s); }
    if (!o.statue) for (const sx of [-1, 1]) for (const dy of [-4, 2, 8]) p.stroke([[hx + sx * 0.38 * rx, hy + 0.4 * ry + dy * s], [hx + sx * 1.15 * rx, hy + 0.3 * ry + dy * 1.8 * s]], 1.4 * s);
    if (o.statue) p.arc(hx + 0.86 * rx, hy - 0.36 * ry, 6 * s, 8 * s, 0, 360, 3 * s, "#f3c84a"); // gold earring of the bronze Bastet cats
    p.rot = rot0;
  };
  const tw = o.tail ?? 0, kk = o.kick ?? 0;
  const tail = (pts: P2[], w = 14) => { p.stroke(pts, w * s + 2 * ow, INK); p.stroke(pts, w * s, base); if (!o.statue) p.stroke(pts.slice(-3), w * s, stripe); };
  const leg = (a: P2, b: P2, w: number, col = base) => { p.stroke([a, b], w * s + 2 * ow, INK); p.stroke([a, b], w * s, col); };
  if (pose === "walk") { // side view facing screen right
    const ph = (o.phase ?? 0) * Math.PI * 2, by = y - 62 * s;
    tail(o.tailDown ? curve([x - 70 * s, by + 4 * s], [x - 130 * s, y - 12 * s], [x - 190 * s, y - 9 * s])
      : curve([x - 70 * s, by - 10 * s], [x - 120 * s, by - 60 * s], [x - 105 * s, by - 120 * s]));
    for (const [lx, ofs, far] of [[-48, 0, 1], [40, Math.PI, 1], [-40, Math.PI, 0], [48, 0, 0]] as const) {
      const sw = Math.sin(ph + ofs) * 14 * s, lift = Math.max(0, Math.cos(ph + ofs)) * 10 * s, col = far ? shade(base, 0.72) : base;
      leg([x + lx * s, by + 10 * s], [x + lx * s + sw, y - lift - 7 * s], 16, col);
      // a paw on every leg: bare stick ends read as legs cut off by the sand (user 2026-11-03: "clipping")
      p.ell(x + lx * s + sw + 4 * s, y - lift - 6 * s, 12 * s, 7 * s, far ? shade(belly, 0.8) : belly, ow * 0.8);
    }
    const bp = ellPts(x, by, 82 * s, 40 * s, 0, 360, 0, 40);
    p.shadedFill(bp, base, sh2, L, 82 * s);
    p.clip(bp, () => { p.ell(x, by + 36 * s, 70 * s, 18 * s, belly, 0); for (const k of [-2, -1, 0, 1]) p.stroke([[x + k * 22 * s, by - 40 * s], [x + k * 22 * s - 6 * s, by - 10 * s]], 6 * s, stripe); });
    p.inkRing(bp, ow * 1.1, thickAngle(L));
    head(x + 82 * s, by - 46 * s, 0.82);
    return;
  }
  if (pose === "arch") { // the startled "Halloween" cat, side view facing screen right: stiff legs, back arched high,
    // fur on end, tail straight up and bushy, head low and forward, hissing (mood forced to hiss)
    const by = y - 96 * s, hump = 46 * s;
    const spikes = (pts: P2[], n: number, len: number) => { // fur standing up along a polyline
      for (let i = 0; i < n; i++) { const a = pts[Math.floor((i / n) * (pts.length - 1))], b = pts[Math.min(pts.length - 1, Math.floor((i / n) * (pts.length - 1)) + 1)];
        const nx = -(b[1] - a[1]), ny = b[0] - a[0], l = Math.hypot(nx, ny) || 1, m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        p.poly([[a[0], a[1]], [m[0] + (nx / l) * len, m[1] + (ny / l) * len], [b[0], b[1]]], base, ow * 0.8); }
    };
    const tl: P2[] = curve([x - 64 * s, by - 18 * s], [x - 92 * s, by - 100 * s], [x - 84 * s, by - 190 * s]);
    p.stroke(tl, 34 * s + 2 * ow, INK); p.stroke(tl, 34 * s, base); p.stroke(tl.slice(-4), 34 * s, stripe);
    spikes(tl.map(([a, b]) => [a - 15 * s, b] as P2), 7, -12 * s);
    for (const [lx, far] of [[-50, 1], [44, 1], [-38, 0], [54, 0]] as const) {
      const col = far ? shade(base, 0.72) : base, foot = x + lx * s + (lx < 0 ? -6 : 6) * s;
      leg([x + lx * s * 0.8, by + 4 * s], [foot, y - 7 * s], 16, col);
      p.ell(foot + 4 * s, y - 6 * s, 12 * s, 7 * s, far ? shade(belly, 0.8) : belly, ow * 0.8);
    }
    const bp = ellPts(x, by, 80 * s, 36 * s, 0, 360, 0, 48).map(([px, py]) => [px, py - (py < by + 10 * s ? hump * Math.cos(((px - x) / (80 * s)) * (Math.PI / 2)) ** 2 : 0)] as P2);
    spikes(bp.filter(([, py]) => py < by - 10 * s).sort((a, b) => a[0] - b[0]), 9, -14 * s);
    p.shadedFill(bp, base, sh2, L, 80 * s);
    p.clip(bp, () => { p.ell(x, by + 30 * s, 66 * s, 16 * s, belly, 0); for (const k of [-2, -1, 0, 1]) p.stroke([[x + k * 22 * s, by - 60 * s], [x + k * 22 * s - 6 * s, by - 16 * s]], 6 * s, stripe); });
    p.inkRing(bp, ow * 1.1, thickAngle(L));
    head(x + 84 * s, by - 6 * s, 0.86);
    return;
  }
  if (pose === "held") { // dangling from the armpits: long hanging body, splayed front legs, hind legs and tail hanging
    const ay = y - 116 * s;
    for (const sx of [-1, 1]) leg([x + sx * 12 * s, y - 40 * s], [x + sx * (22 + 12 * kk * sx) * s, y - (4 + 10 * Math.max(0, kk * sx)) * s], 15);
    tail(curve([x + 10 * s, y - 40 * s], [x + (34 + 14 * tw) * s, y - 10 * s], [x + (26 + 34 * tw) * s, y + (30 - 8 * Math.abs(tw)) * s]), 12);
    const bp: P2[] = [...ellPts(x, ay + 10 * s, 30 * s, 22 * s, 180, 360, 0, 16), ...ellPts(x, y - 46 * s, 34 * s, 26 * s, 0, 180, 0, 16)];
    p.shadedFill(bp, base, sh2, L, 34 * s);
    p.clip(bp, () => { p.ell(x, y - 70 * s, 18 * s, 44 * s, belly, 0); for (const k of [0, 1, 2]) p.stroke([[x - 34 * s, ay + 30 * s + k * 22 * s], [x - 18 * s, ay + 34 * s + k * 22 * s]], 5 * s, stripe); });
    p.inkRing(bp, ow, thickAngle(L));
    for (const sx of [-1, 1]) leg([x + sx * 18 * s, ay + 4 * s], [x + sx * 44 * s, ay - 14 * s], 13);
    head(x, ay - 34 * s, 0.92);
    return;
  }
  // sit / lick (front view)
  const st = !!o.statue, by = y - 72 * s;
  tail(curve([x + 50 * s, y - 14 * s], [x + (92 + 10 * tw) * s, y - 2 * s], [x + (70 + 34 * tw) * s, y - (70 - 12 * Math.abs(tw)) * s]));
  for (const sx of [-1, 1]) p.ell(x + sx * 44 * s, y - 30 * s, 28 * s, 30 * s, base, ow); // haunches
  const bp: P2[] = [...ellPts(x, by - (st ? 18 : 0) * s, 44 * s, (st ? 86 : 64) * s, 180, 360, 0, 20), ...ellPts(x, y - 34 * s, 54 * s, 34 * s, 0, 180, 0, 20)];
  p.shadedFill(bp, base, sh2, L, 54 * s);
  p.clip(bp, () => {
    p.ell(x, by + 4 * s, 22 * s, 52 * s, belly, 0);
    if (!st) for (const k of [0, 1, 2]) for (const sx of [-1, 1]) p.stroke([[x + sx * 44 * s, by - 20 * s + k * 26 * s], [x + sx * 30 * s, by - 16 * s + k * 26 * s]], 5 * s, stripe);
  });
  p.inkRing(bp, ow * 1.1, thickAngle(L));
  const lick = pose === "lick";
  for (const sx of [-1, 1]) {
    if (lick && sx > 0) continue;
    leg([x + sx * 16 * s, by + 10 * s], [x + sx * 16 * s, y - 6 * s], 17);
    p.ell(x + sx * 17 * s, y - 5 * s, 12 * s, 7 * s, belly, ow * 0.8);
  }
  const hy = by - (st ? 128 : 92) * s;
  if (st) { p.ell(x, hy + 52 * s, 34 * s, 12 * s, "#f3c84a", 2.4 * s, 0, 180); p.ell(x, hy + 70 * s, 7 * s, 9 * s, "#f3c84a", 2.2 * s); } // gold collar + pendant
  head(x, hy, 1, lick);
  if (lick) { // the right front paw raised to the mouth, pink tongue on it
    const px = x + 14 * s, py = hy + 40 * s;
    leg([x + 18 * s, by + 10 * s], [px + 4 * s, py + 8 * s], 17);
    p.ell(px + 2 * s, py, 13 * s, 10 * s, belly, ow * 0.8);
    p.ell(x + 4 * s, py - 6 * s, 6 * s, 7 * s, "#e86e78", 2 * s);
  }
};

/** Egyptian war chariot pulled by one horse, side view facing screen right, on a 1200 x 1000 card (soles at y = 975) */
/** closed Catmull-Rom spline through the points (smooth organic contours) */
const spline = (pts: P2[], n = 8): P2[] => {
  const out: P2[] = [], L = pts.length;
  for (let i = 0; i < L; i++) {
    const a = pts[(i - 1 + L) % L], b = pts[i], c = pts[(i + 1) % L], d = pts[(i + 2) % L];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (j: 0 | 1) => 0.5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  return out;
};
/** a tapered limb through joints (widths per joint): one closed outline, so it reads as a leg, not a stick */
const limb = (pts: P2[], ws: number[]): P2[] => {
  const Ls: P2[] = [], Rs: P2[] = [];
  pts.forEach((q, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l, w = ws[i] / 2;
    Ls.push([q[0] + nx * w, q[1] + ny * w]); Rs.push([q[0] - nx * w, q[1] - ny * w]);
  });
  return [...Ls, ...Rs.reverse()];
};
export const chariotArt = (p: Pen, phase = 0, gallop = 0, breath = 0) => {
  // r11 (user: "the chariot looks like a kid drew it"): drawn the way ref 04 draws its race horses: ONE smooth contour for
  // body, neck and head (Catmull-Rom through anatomical landmarks: croup, withers, crest, poll, nasal line, jaw, chest,
  // belly), tapered legs with knees, hocks, fetlocks and dark hooves, a flowing tail and mane, a white blaze, bridle and
  // breast strap, a plume. An Egyptian pair under one yoke; the chariot is the real design: an open-backed D-shaped box
  // with a curved rail and red-and-gold leather siding, a six-spoke wheel under its BACK edge, the pole curving up to the
  // yoke on the withers. Side view facing screen right; 1 design unit = 3.67 mm (withers ~1.6 m, wheel r ~0.55 m).
  const G = 975, ph = phase * Math.PI * 2, L = DEF_LIGHT, nod = 5 * Math.sin(breath * Math.PI * 2), INKC = "#241726";
  const horse = (hx: number, lift: number, coat: string, dark: string, far: boolean): P2 => {
    const by = 10 * gallop * Math.abs(Math.sin(ph + (far ? 0.7 : 0)));
    const Q = (x: number, y: number): P2 => [hx + x, G - y - lift - by];
    const hn = (x: number, y: number): P2 => Q(x, y + (x > 180 ? (nod * (x - 180)) / 160 : 0)); // the head nods on the breath
    const gl = (o: number) => gallop * Math.sin(ph + o + (far ? 0.7 : 0));
    const tw = 18 * gallop * Math.sin(ph);
    p.poly(spline([Q(-196, 418), Q(-238, 392), Q(-262 - tw, 310), Q(-256 - tw, 205), Q(-236 - tw, 176), Q(-226 - tw, 214), Q(-232 - tw * 0.6, 300), Q(-212, 372), Q(-190, 400)], 6), "#2e2422", 8);
    // legs: attach, knee / hock, fetlock, hoof, with a gallop swing; the far-side pair first, darker
    const leg = (x: number, hind: boolean, o: number, near: boolean) => {
      const s = gl(o), up = Math.max(0, s), dn = Math.max(0, -s);
      const top = Q(x, hind ? 330 : 318);
      const knee: P2 = hind ? [hx + x - 26 + 60 * s, G - 175 - lift - 40 * up] : [hx + x + 4 + 55 * s, G - 172 - lift - 55 * up];
      const fet: P2 = hind ? [knee[0] + 18 - 70 * dn + 40 * up, G - 52 - lift - 70 * up] : [knee[0] + 4 + 70 * up - 30 * dn, G - 50 - lift - 60 * up];
      const hoof: P2 = [fet[0] + 8 + 14 * up, G - 14 - lift - 66 * up];
      const pts = limb([top, knee, fet, hoof], hind ? [74, 38, 24, 26] : [58, 34, 24, 26]);
      p.shadedFill(pts, near ? coat : dark, dark, L, 90); p.poly(pts, null, 7);
      p.poly([[hoof[0] - 17, hoof[1] - 6], [hoof[0] + 15, hoof[1] - 6], [hoof[0] + 22, hoof[1] + 13], [hoof[0] - 19, hoof[1] + 13]], "#2e2422", 6);
      if (!far && near) p.band([[fet[0] - 13, fet[1] + 6], [fet[0] + 13, fet[1] + 6]], "#f4efe2", 9, 2); // a white sock
    };
    leg(-150, true, Math.PI, false); leg(150, false, 0, false);
    const body = spline([Q(-200, 418), Q(-148, 442), Q(-60, 420), Q(40, 426), Q(96, 446), Q(150, 500), hn(200, 562), hn(240, 604), hn(270, 606),
      hn(318, 548), hn(346, 502), hn(342, 478), hn(310, 470), hn(270, 494), hn(238, 520), Q(206, 470), Q(192, 400), Q(194, 348), Q(162, 300), Q(60, 274),
      Q(-60, 276), Q(-140, 296), Q(-200, 332), Q(-226, 382)], 7);
    leg(-170, true, 0, true); leg(130, false, Math.PI, true);
    p.shadedFill(body, coat, dark, L, 260); p.inkRing(body, 9, thickAngle(L));
    p.clip(body, () => p.poly([hn(274, 600), hn(290, 598), hn(334, 512), hn(342, 494), hn(328, 494), hn(318, 514)], "#f4efe2", 0)); // blaze
    p.poly([hn(242, 604), hn(250, 648), hn(266, 610)], coat, 6); // ear
    // mane: a dark strip along the crest
    p.poly(spline([Q(92, 448), Q(140, 506), hn(188, 568), hn(236, 612), hn(250, 616), hn(232, 598), hn(196, 552), hn(150, 488), Q(104, 436)], 5), "#2e2422", 5);
    const e = hn(284, 578), n = hn(334, 508);
    p.dot(e[0], e[1], 8, INKC); p.arc(e[0], e[1], 13, 9, 200, 330, 3, INKC); // eye + lid
    p.arc(n[0], n[1], 8, 6, 120, 300, 3.5, INKC); // nostril
    p.stroke([hn(342, 484), hn(322, 480)], 3.5, INKC);
    // bridle, breast strap, saddle pad, plume
    p.band([hn(266, 584), hn(338, 528)], "#7a2f2a", 8, 2.5); p.band([hn(262, 586), hn(270, 498)], "#7a2f2a", 8, 2.5);
    const bs = Q(196, 372);
    p.band([bs, Q(110, 330)], "#c8402e", 15, 3); p.dot(bs[0], bs[1], 10, "#f3c84a");
    if (!far) {
      p.poly([Q(-70, 432), Q(70, 434), Q(60, 330), Q(-62, 326)], "#d8473a", 6); p.band([Q(-64, 334), Q(62, 338)], "#f3c84a", 12, 3);
      for (let k = 0; k < 6; k++) { const a = Q(-54 + k * 22, 330); p.band([a, [a[0], a[1] + 20]], "#2f5fc0", 7, 2); }
    }
    p.poly([hn(244, 612), hn(236, 690), hn(256, 694), hn(262, 614)], far ? "#2f5fc0" : "#e2453c", 6); // plume
    return Q(96, 452); // withers (yoke)
  };
  const wf = horse(800, 14, "#8a4a2c", "#5e3020", true); // far bay, a touch higher (further away)
  p.band(curve([440, G - 190], [690, G - 205], [wf[0] + 10, wf[1] + 6], 18), "#8a5a34", 16, 5, "round"); // the pole
  const wn = horse(760, 0, "#b8693c", "#86452a", false); // near chestnut
  p.band([[wn[0] - 40, wn[1] - 4], [wf[0] + 30, wf[1] - 8]], "#c98a4a", 20, 5, "round"); // yoke
  p.band(curve([462, G - 300], [600, G - 330], [wn[0] - 20, wn[1] + 40], 14), "#7a4b2a", 8, 2.5); // trace
  // the box: D-shaped side, open at the back (left), curved top rail
  const side = spline([[178, G - 182], [300, G - 186], [452, G - 186], [478, G - 240], [470, G - 316], [440, G - 352], [380, G - 360], [300, G - 330], [214, G - 300], [182, G - 250]], 6);
  p.shadedFill(side, "#a8683a", "#6e3f22", L, 160);
  p.clip(side, () => {
    p.poly(spline([[200, G - 200], [440, G - 204], [458, G - 300], [400, G - 336], [300, G - 310], [214, G - 282]], 6), "#c8402e", 0);
    for (let k = 0; k < 9; k++) p.dot(214 + k * 28, G - 214, 5, "#f3c84a");
    p.band([[180, G - 236], [470, G - 236]], "#d9a33a", 7, 0);
  });
  p.inkRing(side, 8, thickAngle(L));
  p.band(curve([180, G - 302], [330, G - 372], [470, G - 340], 16), "#d9a33a", 14, 4, "round"); // top rail (gold)
  p.band([[470, G - 340], [478, G - 186]], "#7a4b2a", 12, 4); // front stanchion
  // the wheel under the box's back edge (Egyptian six-spoke): tyre, felloe, spokes, hub
  const wx = 236, wy = G - 150, R = 150;
  p.ell(wx, wy, R, R, "#4a2c1c", 10); p.ell(wx, wy, R - 18, R - 18, "#8a5a34", 6); p.ell(wx, wy, R - 34, R - 34, null, 5);
  for (let k = 0; k < 6; k++) {
    const a = ph * 0.9 + (k * Math.PI) / 3;
    p.stroke([[wx, wy], [wx + Math.cos(a) * (R - 30), wy + Math.sin(a) * (R - 30)]], 14, INKC);
    p.stroke([[wx, wy], [wx + Math.cos(a) * (R - 32), wy + Math.sin(a) * (R - 32)]], 8, "#a8743e");
  }
  p.ell(wx, wy, 30, 30, "#d9a33a", 7); p.dot(wx, wy, 9, INKC);
};


/** a dropped bow lying on the sand, drawn flat (fx card) */
export const fxBow = (p: Pen) => {
  p.band(curve([30, 100], [150, 40], [270, 100], 16), "#8a5a34", 14, 4, "round");
  p.stroke([[30, 100], [270, 100]], 3, "#f1e7cf");
  p.band([[60, 80], [250, 116]], "#c9a06a", 5, 2, "round");
  p.poly([[250, 116], [268, 112], [256, 124]], "#9aa0ab", 3);
};


// ================= Weinsberg (1140): sacks, rope, cradling, the castle's people =================
export type SackKind = "plain" | "lumpy" | "long" | "wiggle";
const BURLAP = "#c99a5e", BURLAP_SH = "#8f6a44";
/** a sack outline round (cx, cy): radii rx / ry, rotated rot (rad), pinched at the neck (top), with bumps [angle, size] */
const sackPts = (cx: number, cy: number, rx: number, ry: number, rot = 0, bumps: [number, number][] = [], neck = 0.16): P2[] => {
  const out: P2[] = [];
  for (let i = 0; i < 48; i++) {
    const a = -Math.PI / 2 + (i / 48) * Math.PI * 2, dn = Math.atan2(Math.sin(a + Math.PI / 2), Math.cos(a + Math.PI / 2));
    let r = 1 - neck * Math.exp(-(dn * dn) / 0.05) + 0.05 * Math.sin(a * 2);
    for (const [b, s] of bumps) { const d = Math.atan2(Math.sin(a - b), Math.cos(a - b)); r += s * Math.exp(-(d * d) / 0.08); }
    const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r;
    out.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return out;
};
/** burlap fill + weave + seam + ink, and the gathered neck tied with rope at `top` (open = an open mouth instead) */
const sackDraw = (p: Pen, pts: P2[], top: P2, rot: number, u: number, light: number, ow: number, open = false) => {
  const xs = pts.map((q) => q[0]), R = (Math.max(...xs) - Math.min(...xs)) / 2, ys = pts.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
  p.shadedFill(pts, BURLAP, BURLAP_SH, light, R, 0.4);
  p.clip(pts, () => {
    for (let x = top[0] - 2 * R; x < top[0] + 2 * R; x += 9 * u) p.stroke([[x, y0], [x, y1]], 0.9 * u, "rgba(110,76,40,0.22)");
    for (let y = y0; y < y1; y += 9 * u) p.stroke([[top[0] - 2 * R, y], [top[0] + 2 * R, y]], 0.7 * u, "rgba(110,76,40,0.15)");
    p.stroke([[top[0] + 8 * u, y0], [top[0] + 16 * u, y1]], 1.8 * u, "rgba(90,60,30,0.4)"); // the seam
  });
  p.inkRing(pts, ow, 0);
  const c = Math.cos(rot), s = Math.sin(rot), T = (x: number, y: number): P2 => [top[0] + x * c - y * s, top[1] + x * s + y * c];
  if (open) { p.ell(top[0], top[1], 0.62 * R, 9 * u, "#3a2618", 2.4 * u, 0, 360, (rot * 180) / Math.PI); return; }
  p.poly([T(-10 * u, 6 * u), T(-16 * u, -16 * u), T(-6 * u, -24 * u), T(0, -14 * u), T(7 * u, -26 * u), T(17 * u, -15 * u), T(10 * u, 6 * u)], BURLAP, 2.4 * u);
  p.band([T(-13 * u, 2 * u), T(13 * u, 2 * u)], "#8a6232", 6 * u, 1.4 * u, "round"); // the rope tie
  p.band([T(10 * u, 3 * u), T(22 * u, 18 * u)], "#8a6232", 3 * u, 1 * u, "round");
};
/** the sack on a carrier's back: plain, lumpy (an elbow and a knee push out), long (man-length, slung diagonally), wiggle */
const sackBack = (p: Pen, sk: { kind: SackKind; w?: number }, tcx: number, chin: number, torsoBot: number, W: number, HH: number, u: number, light: number, ow: number, behind = false) => {
  const w = sk.w ?? 0, long = sk.kind === "long", rx = (long ? 0.42 : 0.74) * W, ry = (long ? 1.9 : 1.1) * HH; // huge; the long one is a man's length
  const rot = long ? rad(-40) : sk.kind === "wiggle" ? rad(10 * Math.sin(w * 2 * Math.PI)) : rad(-6);
  const bumps: [number, number][] = sk.kind === "lumpy" ? [[-0.4, 0.17], [2.3, 0.15], [0.9, 0.1]]
    : sk.kind === "wiggle" ? [[w * 6.28, 0.15], [w * 6.28 + 2.4, 0.11]] : long ? [[0.2, 0.06], [3.3, 0.05]] : [];
  // over the shoulder (12th-c. carrying, and how the user drew it): the gathered neck sits on her right shoulder (screen
  // right), gripped there in both fists; the bag hangs diagonally down behind her back and bulges out past her left side
  const tilt = rot + rad(long ? 42 : 58), nk: P2 = [tcx + 0.28 * W, chin + 0.02 * HH];
  const cx = nk[0] - Math.sin(tilt) * ry * 0.86, cy = nk[1] + Math.cos(tilt) * ry * 0.86 + (behind ? 0.05 * HH : 0);
  const pts = sackPts(cx, cy, rx, ry, tilt + Math.PI, bumps);
  sackDraw(p, pts, nk, tilt, u, light, ow);
  void torsoBot;
};
/** rope wound round a tied-up man: three bands over the chest + arms, one round the knees, a loose end */
const ropeOn = (p: Pen, tcx: number, chin: number, torsoBot: number, W: number, HH: number, u: number) => {
  const half = 0.6 * W;
  for (const y of [chin + 0.35 * HH, chin + 0.62 * HH, torsoBot - 0.12 * HH]) {
    p.band([[tcx - half, y + 4 * u], [tcx + half, y - 4 * u]], "#c9a35a", 7 * u, 1.6 * u, "round");
    for (let k = -4; k <= 4; k++) p.stroke([[tcx + k * 0.13 * W - 2 * u, y - 3 * u], [tcx + k * 0.13 * W + 3 * u, y + 3 * u]], 1.1 * u, "#8a6232");
  }
  const ky = torsoBot + 0.75 * HH;
  p.band([[tcx - 0.3 * W, ky + 3 * u], [tcx + 0.3 * W, ky - 3 * u]], "#c9a35a", 7 * u, 1.6 * u, "round");
  p.band([[tcx + 0.25 * W, ky], [tcx + 0.42 * W, ky + 0.25 * HH]], "#c9a35a", 4 * u, 1.2 * u, "round");
};
/** a sack standing on the ground (soles at y = 975 of the 600 x 1000 design), optionally with a man in it. `cover` 0..1 =
 *  how far up him the open sack reaches (1 = to the neck); closed = tied shut over him (kind / w shape it) */
export const sackGround = (p: Pen, man: { o: Outfit; f: FrontOpts } | null, s: { cover?: number; closed?: boolean; kind?: SackKind; w?: number; light?: number }) => {
  const light = s.light ?? DEF_LIGHT, Bd = BUILD.adult, H = headBlob(1, Bd.a, 0), W = 2 * H.a, HH = 2 * H.b, u = W / 100, ow = 5 * u;
  if (man && !s.closed) bodyFront(p, man.o, man.f);
  const hTop = 975 - (s.closed ? 2.7 : 0.15 + 2.35 * (s.cover ?? 1)) * HH, ry = (975 - hTop) / 2, rx = (s.closed ? 0.66 : 0.6) * W;
  const rot = s.kind === "wiggle" ? rad(8 * Math.sin((s.w ?? 0) * 6.28)) : 0;
  const bumps: [number, number][] = s.closed ? (s.kind === "lumpy" ? [[-0.5, 0.15], [2.5, 0.12]] : s.kind === "wiggle" ? [[(s.w ?? 0) * 6.28, 0.14]] : [[-0.6, 0.06]]) : [];
  const pts = sackPts(300, hTop + ry, rx, ry, rot, bumps, s.closed ? 0.16 : 0.0);
  const top: P2 = s.closed ? [300 + Math.sin(rot) * ry * 0.9, hTop + ry - Math.cos(rot) * ry * 0.9] : [300, hTop + 4 * u];
  sackDraw(p, pts, top, rot, u, light, ow, !s.closed);
};
/** a wife cradling her grown husband like a baby: he lies across her forearms (head on her left arm), her hands over him */
export const cradle = (p: Pen, wife: Outfit, wf: FrontOpts, man: Outfit, mf: FrontOpts) => {
  const rig = armRig(wife, wf.seed ?? 1), HH = rig.HH, u = HH / 100;
  const chest: P2 = [300, rig.chin + 0.6 * HH];
  bodyFront(p, wife, { ...wf, mode: "stand", arms: { l: { e: [-0.4, 0.4], h: [-0.2, 0.62], hold: "fist" }, r: { e: [0.4, 0.4], h: [0.2, 0.62], hold: "fist" } } });
  const g = p.g; g.save();
  g.translate(chest[0] - 0.05 * HH, chest[1]); g.rotate(rad(-80)); g.scale(0.8, 0.8); g.translate(-300, -(975 - 1.45 * HH));
  bodyFront(p, man, { mode: "stand", ...mf });
  g.restore();
  for (const sd of [-1, 1]) { const S = rig.S(sd), hand: P2 = [300 + sd * 0.62 * HH, chest[1] + 0.06 * HH]; p.stroke(curve(S, [S[0] + sd * 0.2 * HH, S[1] + 0.55 * HH], hand), 6.4 * u, LIMB); p.dot(hand[0], hand[1], 7.5 * u); }
};

// ---- the castle's people, from real 12th-century dress (reenactor reconstructions, the Bayeux / Hortus figures, Conrad
// III's seal): the king's blue robe with gold orphrey bands under a red mantle pinned at the shoulder and a lily crown; the
// soldiers' knee-length mail hauberk over a coloured under-tunic, mail coif + riveted nasal helmet; the townsmen's knee
// tunics with a neckline band, some in linen coifs; the wives' floor-length gowns with a contrasting neckline, a knotted
// girdle and a white veil with a fillet ----
export const CONRAD: Outfit = { jacket: "#2f55b0", dress: "#2f55b0", pants: "#2a2f55", boots: "#6b4228", hat: "kcrown", hair: "#6b4630", skin: "#fbf2e6",
  moustache: "#5a3a26", orphrey: "#e8b84a", build: "stout", plain: true, hem: 0.95, mantle: "#b8323a", cape: "#b8323a" };
export const FREDERICK: Outfit = { jacket: "#3f7a4a", dress: "#3f7a4a", pants: "#4a2a2e", boots: "#5a3b2a", hat: "coronet", hair: "#2e2119", skin: "#f9eee0",
  moustache: "#2e2119", orphrey: "#d9b24a", plain: true, hem: 0.62, mantle: "#8a2f3a" };
export const guard = (v = 0): Outfit => ({ jacket: "#9aa2ae", dress: "#9aa2ae", mail: true, under: ["#b8323a", "#2f55b0", "#c9883a", "#3f7a4a"][v % 4], pants: "#5a5f6a", boots: "#5a3b2a",
  hat: "nasal", cloth: "#9aa2ae", skin: SKINS[v % 4], moustache: v % 3 === 1 ? "#4a3426" : undefined, belt: "#6b4228", plain: true, hem: 0.42 });
export const townsman = (v = 0): Outfit => {
  const t = ["#8a6a4a", "#5d7a6a", "#a0603f", "#6a6a8a", "#7a5a3a", "#4f6f7f"][v % 6], hair = ["#5a3b2a", "#2e2119", "#8a5a3a", "#3a2a2e", "#6b4630"][v % 5];
  return { jacket: t, dress: t, pants: "#4a4038", boots: "#5a3b2a", hat: v % 3 === 1 ? "coif" : "hair", cloth: "#f2ecdf", hair, skin: SKINS[(v + 2) % 4],
    moustache: v % 4 === 1 ? hair : undefined, belt: "#4a3426", neck: shade(t, 0.65), plain: true, hem: 0.5 };
};
export const wife = (v = 0): Outfit => {
  const d = ["#b8384f", "#2f6fb0", "#c98a2e", "#3f8a5a", "#7a4aa0", "#c25a3a"][v % 6], hair = ["#4a2e24", "#2e2129", "#8a4a2a", "#3a2a38", "#6b3a22"][v % 5];
  return { jacket: d, dress: d, pants: d, boots: "#2f2433", hat: "lady", // v6: dark shoes read on both the street and the grass (brown vanished) style: (["bun", "braids", "crown"] as const)[v % 3], hair, cloth: "#f6f1e6", trim: ["#2f6fb0", "#c98a2e", "#b8384f", "#e2c26a", "#3f8a5a", "#2f55b0"][v % 6], skin: SKINS[(v + 1) % 4],
    neck: ["#e2c26a", "#e8d9b0", "#7a2a2a", "#e2c26a", "#e8d9b0", "#2f55b0"][v % 6], girdle: "#e8d9b0", plain: true, hem: 1.05 }; // v6: ankles + shoes show (ref 11; the user: "the women legs ... the foots" were hidden)
};

// ---- Sicily 1040 (the user's reference paintings, out/harald/refs; Madrid Skylitzes for the Varangians; Byzantine
// mosaics for the clergy) ----
/** Harald Sigurdsson, Varangian captain: long blond hair to the jaw + moustache, lamellar over mail, red tunic, a red
 *  cloak with a gold hem (ref 26); no helmet (he is "dead" in the story, then leaps out of his tent) */
export const HARALD: Outfit = { jacket: "#b8323a", dress: "#9aa2ae", mail: true, lamellar: true, under: "#b8323a", pants: "#4a3a52", boots: "#6b4228",
  hat: "lady", style: "braids", trim: "#d8a83e", hair: "#e6b95a", moustache: "#c99a3c", // v4: the user's ref 26 (blond braids over the shoulders, a moustache), was a bob
  skin: "#fbf2e6", belt: "#6b4228", cape: "#b8323a", plain: true, hem: 0.45 };
/** Varangians / Vikings (refs 25-27): conical nasal helmets over mail coifs, mail shirts over coloured tunics, some in
 *  lamellar, trousers + wrapped shins; bare-headed blond / red / brown pallbearers for the solemn beats */
export const viking = (v = 0): Outfit => {
  const t = ["#c0353a", "#2f6fc0", "#3f8a4a", "#d8902e", "#7a4a9a", "#2f8a8a"][v % 6], hair = ["#e6b95a", "#a8542e", "#6b4630", "#d9c08a", "#4a3426"][v % 5];
  const bare = v % 4 === 3;
  // v5 (user: "better body figures, designs"; the refs dress every figure in one clear colour): only every third man
  // wears a grey mail shirt over his tunic, the rest show their coloured tunic with a contrasting hem + neck band
  const mail = v % 3 === 0;
  return { jacket: t, dress: mail ? "#a3abb8" : t, mail, lamellar: v % 5 === 2, under: t, pants: ["#4a3a52", "#5a4a3a", "#3a4a5a"][v % 3], boots: "#5a3b2a",
    neck: mail ? undefined : shade(t, 0.62), trim: mail ? undefined : ["#e2c46a", "#efe4cc", "#e2c46a"][v % 3],
    hat: bare ? "hair" : "helm", cloth: ["#aeb6c2", "#7e8592", "#b8a27a", "#9aa2ae", "#5f6470"][v % 5], hair, moustache: v % 3 !== 1 ? hair : undefined, skin: SKINS[v % 4], belt: "#6b4228", plain: true, hem: 0.42,
    cape: v % 6 === 0 ? "#7a2a30" : undefined };
};
/** the castle's Byzantine-Italian garrison (refs 10/11/13): mail or a quilted gambeson, a red under-tunic, mail coif +
 *  riveted nasal helmet; red round shields with a gold cross */
export const byzGuard = (v = 0): Outfit => { // verifier v2: apart from the Vikings: red padded kavadion coats, mail coif + nasal helm, red cross shields
  const coat = ["#a8323a", "#9a2a3a", "#b04436", "#8a2a40"][v % 4];
  return { jacket: coat, dress: coat, quilt: true, under: "#e2c9a0", pants: "#5a4a52", boots: "#5a3b2a",
    hat: (["helm", "nasal", "helm", "cap", "hair"] as const)[v % 5], hair: ["#3a2a2e", "#5a3b2a", "#2e2119"][v % 3], cap: "#8a2a34", build: v % 3 === 1 ? "stout" : undefined, // v7c verifier: vary the helmets + heights
    trim: "#e2b14a", cloth: "#9aa2ae", skin: SKINS[(v + 1) % 4], moustache: v % 3 === 2 ? "#4a3426" : undefined, belt: "#6b4228", plain: true, hem: 0.5 }; // v5: open helm with a gold band (the mail coif ring read as a beard)
};
/** the Greek-rite bishop (ref 01): white hair, a short pointed white beard, a gold brocade phelonion to the ankles, the
 *  white omophorion with black crosses; no mitre (Eastern bishops took it up centuries later) */
export const BISHOP: Outfit = { jacket: "#e2b14a", dress: "#e2b14a", brocade: "#b8862e", omophorion: "#f6f1e6", pants: "#e2b14a", boots: "#5a3b2a",
  hat: "hair", hair: "#e9e5dc", moustache: "#e9e5dc", beard: "#e9e5dc", skin: "#fbf2e6", belt: null, plain: true, hem: 1.05, build: "stout" };
/** Greek-rite priests (ref 17): gold phelonion over a dark under-robe, a red-and-gold stole down the front, hair tied
 *  back, short pointed beards (no full beards: LESSONS 4) */
export const priest = (v = 0): Outfit => {
  const hair = ["#3a2a2e", "#5a3b2a", "#8a8278", "#2e2119", "#6b4630"][v % 5];
  return { jacket: "#e2b14a", dress: ["#e2b14a", "#e8bf5a", "#d9a640"][v % 3], brocade: "#b8862e", orphrey: v % 2 ? "#b8323a" : "#c9883a", pants: "#2a2030", boots: "#3a2a26",
    hat: "hair", hair, moustache: hair, beard: v % 4 === 3 ? undefined : hair, skin: SKINS[(v + 3) % 4], belt: null, plain: true, hem: 0.8 }; // scene E2: mid-calf (1.02 hid the walking legs: they slid)
};
/** monks (ref 17): black habit to the ankles, the klobuk (black cylinder hat + veil), a short beard, a wooden cross */
export const monk = (v = 0): Outfit => {
  const hair = ["#3a2a2e", "#5a3b2a", "#8a8278", "#2e2119"][v % 4];
  return { jacket: "#4a3048", dress: "#4a3048", pants: "#3a2a3a", boots: "#2a2026", hat: "klobuk", cloth: "#3a2638", // v7c verifier: the black habit read as a hole -> dark plum hair, moustache: hair, beard: hair,
    skin: SKINS[v % 4], belt: "#4a3426", neck: "#46404e", plain: true, hem: 1.05 };
};
/** the spy (ref 24): a townsman in a dark hooded wool cloak */
export const SPY: Outfit = { jacket: "#5a4636", dress: "#5a4636", pants: "#3a3440", boots: "#3a2a26", hat: "hood", cloth: "#4e3c30", skin: "#f7ecdc",
  belt: "#3a2a26", plain: true, hem: 0.72, cape: "#4e3c30" };
/** townsfolk (refs 23/28): cream, blue, rust and olive tunics with sashes, linen coifs; women in long dresses, aprons
 *  and head scarves */
export const sicilian = (v = 0): Outfit => {
  const t = ["#efe4cc", "#3f78b8", "#c0503a", "#5a8a3a", "#d8a030", "#8a4a8a"][v % 6], hair = ["#3a2a2e", "#5a3b2a", "#2e2119", "#6b4630"][v % 4];
  return { jacket: t, dress: t, pants: "#6a5a4a", boots: "#5a3b2a", hat: v % 3 === 0 ? "coif" : "hair", cloth: "#efe8d8", hair, skin: SKINS[(v + 2) % 4],
    moustache: v % 4 === 1 ? hair : undefined, belt: ["#8a5a3a", "#3f5a7a", "#6b4228"][v % 3], neck: shade(t, 0.7), plain: true, hem: 0.55 };
};
/** r1: forced labourers building the wall (storyboard: "people getting beaten (slaved) and building the wall"): ragged
 *  undyed tunics, rope belts, bare heads */
export const labourer = (v = 0): Outfit => {
  const t = ["#b8a888", "#a89a7e", "#c2b394", "#9e8f74"][v % 4], hair = ["#3a2a2e", "#5a3b2a", "#2e2119", "#6b4630"][v % 4];
  return { jacket: t, dress: t, pants: "#7a6a58", boots: "#7a5a44", hat: v % 3 === 0 ? "coif" : "hair", cloth: "#d8ccb4", hair, skin: SKINS[(v + 1) % 4],
    moustache: v % 2 ? hair : undefined, belt: "#8a7458", neck: shade(t, 0.75), plain: true, hem: 0.5 };
};
/** r1: the overseer: a dark red coat, a black cap, a whip */
export const OVERSEER: Outfit = { jacket: "#6a2a30", dress: "#6a2a30", quilt: true, under: "#3a2a2e", pants: "#3a2a2e", boots: "#3a2a26", hat: "cap", cap: "#2e2430",
  hair: "#2e2119", moustache: "#2e2119", skin: SKINS[2], belt: "#2e2119", plain: true, hem: 0.5, build: "stout" };
export const sicilianW = (v = 0): Outfit => {
  const d = ["#e8d8b0", "#3f78b8", "#c0503a", "#8a4a8a", "#d8a030", "#4f8a4a"][v % 6];
  return { jacket: d, dress: d, pants: d, boots: "#2f2433", hat: "veil", cloth: ["#efe8d8", "#c9d6e2", "#e2c9a8"][v % 3], trim: "#efe8d8", skin: SKINS[(v + 1) % 4],
    neck: "#efe8d8", girdle: "#8a5a3a", plain: true, hem: 1.05 };
};

// ---- Pudding (1999, a California college town; out/pudding/realrefs): everyday 90s clothes, slim pill bodies, faces whole ----
/** the guy: a quiet engineer type: short-sleeve light-blue shirt, khakis, brown shoes, glasses, short brown hair */
export const GUY: Outfit = { pud: true, jacket: "#8fb8de", buttons: "#f4f4f0", pants: "#c2a274", boots: "#5a3b2a", hat: "hair", hair: "#5a3b2a", backHair: "#5a3b2a", glasses: "#2a2a34", skin: SKINS[0] };
/** the cashier: white shirt under the store's red vest, a name badge, dark slacks, auburn hair in a bun */
export const CASHIER: Outfit = { pud: true, jacket: "#f4f2ea", vest: "#c8322a", badge: "#f6f3ea", pants: "#2a2c38", boots: "#2a2430", hat: "lady", style: "bun", hair: "#8a3a22", backHair: "#8a3a22", skin: SKINS[2] };
/** the store manager: white short-sleeve shirt, navy tie, badge, grey slacks, greying hair + moustache */
export const MANAGER: Outfit = { pud: true, jacket: "#f4f2ea", tie: "#2a4a8a", badge: "#f6f3ea", pants: "#4a4c58", boots: "#2a2430", hat: "hair", hair: "#8a8278", backHair: "#8a8278", moustache: "#7a7268", skin: SKINS[1] };
/** the pudding company's salesman: navy suit, white shirt, red tie, slick dark hair */
export const SALESMAN: Outfit = { pud: true, jacket: "#f6f4ee", vest: "#2a3a5c", tie: "#c8322a", pants: "#2a3a5c", boots: "#1e1a20", hat: "hair", hair: "#2e2119", backHair: "#2e2119", skin: SKINS[3] };
/** the fence neighbours: an older lady in a pink cardigan dress + grey bun; a man in a polo + red ball cap */
export const NEIGHBOR_W: Outfit = { pud: true, jacket: "#e2a0b0", dress: "#e2a0b0", pants: "#e2a0b0", boots: "#5a3b2a", hat: "lady", style: "bun", hair: "#c9c2b8", backHair: "#c9c2b8", glasses: "#7a4a5a", skin: SKINS[0], neck: "#f6f1e6", plain: true, hem: 0.62 };
export const NEIGHBOR_M: Outfit = { pud: true, jacket: "#3f8a5a", buttons: "#f4f4f0", pants: "#4a4a58", boots: "#3a2a26", hat: "cap", cap: "#c8322a", backHair: "#6b4630", moustache: "#6b4630", skin: SKINS[1], build: "stout" };
/** the delivery driver: work shirt, green cap, dark green trousers */
export const DRIVER: Outfit = { pud: true, jacket: "#d8cfb4", buttons: "#5a4a3a", pants: "#2f4a3a", boots: "#2a2430", hat: "cap", cap: "#2f6a4a", backHair: "#3a2a2e", skin: SKINS[2] };
/** the label-peeling volunteers: T-shirts in mixed colours, jeans, mixed hair */
export const volunteer = (v = 0): Outfit => {
  const t = ["#e8b82a", "#3a8ac8", "#d84a3a", "#5aa05a", "#8a5ab0", "#f4f2ea"][v % 6], hair = ["#3a2a2e", "#8a5a3a", "#d9b06a", "#2e2119", "#6b4630"][v % 5];
  const w = v % 2 === 1;
  return w ? { pud: true, jacket: t, tee: true, pants: "#3a5a8a", boots: "#f4f4f0", hat: "lady", style: "bun", hair, backHair: hair, skin: SKINS[(v + 1) % 4] }
    : { pud: true, jacket: t, tee: true, pants: "#3a5a8a", boots: "#4a3426", hat: v % 3 === 0 ? "cap" : "hair", cap: ["#2a4a8a", "#c8322a", "#2f6a4a"][v % 3], backHair: hair, hair, skin: SKINS[v % 4] };
};

// ---- Edison vs Tesla (Auburn Prison, New York, 1890; user photo refs in out/edison/realrefs) ----
/** Nikola Tesla (user ref 1, Sarony c.1890): tall and slim, dark hair centre-parted and swept back with height, a neat
 *  dark moustache, high wing collar + dark cravat under a buttoned midnight-blue frock coat */
export const TESLA: Outfit = { jacket: "#f6f4ee", vest: "#1f6a74", tie: "#4e1a2c", wing: true, pants: "#262c4a", boots: "#1e1a20",
  hat: "hair", hair: "#221a1e", backHair: "#221a1e", part: "centre", moustache: "#221a1e", neat: true,
  face: { long: 1.22, narrow: 0.82, taper: -0.24, jaw: 2.0, brow: 1.3, nose: true, ears: true }, skin: SKINS[2], build: "tall" };
/** Thomas Edison (user ref 2): heavy-set, white hair combed across with a side part, clean-shaven, a brown three-piece
 *  suit, black bow tie, gold watch chain */
export const EDISON: Outfit = { jacket: "#f6f4ee", vest: "#9a5530", bow: "#2a2430", chain: "#e2b14a", pants: "#5a3a28", boots: "#2a2026",
  hat: "hair", hair: "#dedbd5", backHair: "#dedbd5", part: "back", skin: SKINS[0], build: "stout",
  face: { long: 1.06, narrow: 1.02, taper: 0.06, jaw: 2.8, brow: 1.35, nose: true, ears: true, folds: true } }; // user photo 2: broad square jowly face
/** the banker with the contract (1890 Wall Street): top hat, bottle-green frock coat, gold cravat, watch chain, greying moustache */
export const BANKER: Outfit = { jacket: "#f6f4ee", vest: "#2c5a46", tie: "#c99a2e", wing: true, chain: "#e2b14a", pants: "#2a2a34", boots: "#1e1a20",
  hat: "tophat", backHair: "#8a7c70", moustache: "#8a7c70", skin: SKINS[1] };
/** Auburn prison guards: navy tunic, brass buttons, peaked kepi with a brass star (ref 18 guards' read) */
export const guard1890 = (v = 0): Outfit => ({ jacket: "#2c3560", buttons: "#e8c45a", pants: "#232a48", boots: "#1e1a20", hat: "kepi", cap: "#2c3560",
  backHair: ["#3a2a26", "#6b4630", "#2e2119"][v % 3], moustache: v % 2 ? undefined : ["#3a2a26", "#6b4630", "#2e2119"][v % 3], skin: SKINS[(v + 3) % 4] });
/** convicts (user refs 3 + 4): cream suit with charcoal bands, striped pillbox cap; v 0 = the death-row man (William
 *  Kemmler: dark hair, moustache) */
export const convict = (v = 0): Outfit => {
  const hair = ["#4a3020", "#8a5a3a", "#2e2119", "#b08a5a"][v % 4];
  return { jacket: "#ece4d2", stripes: "#5a5470", buttons: "#d6cbb2", pants: "#ece4d2", boots: "#3a2a26", hat: "pillbox", cap: "#ece4d2",
    backHair: hair, moustache: v % 3 === 0 ? hair : undefined, patch: v === 0 ? "1890" : undefined, skin: SKINS[(v + 2) % 4] };
};
/** execution witnesses (doctors, officials, a reporter): frock coats in muted period colours, wing collars */
export const witness = (v = 0): Outfit => {
  const coat = ["#c0603e", "#4f74c4", "#c9962c", "#8a5ab0"][v % 4], hair = ["#3a2a26", "#9a9088", "#6b4630", "#2e2119"][v % 4];
  return { jacket: "#f6f4ee", vest: coat, bow: ["#2a2430", "#b8323a", "#2a3a6a", "#e2b14a"][v % 4], pants: shade(coat, 0.6), boots: "#1e1a20",
    hat: v % 2 ? "hair" : "bowler", cap: v % 2 ? undefined : ["#3a2e2a", "#2e2a36"][(v >> 1) % 2], hair, backHair: hair, moustache: v % 2 ? hair : undefined, glasses: v === 1 ? "#3a3440" : undefined, skin: SKINS[v % 4], build: v === 2 ? "stout" : undefined };
};
