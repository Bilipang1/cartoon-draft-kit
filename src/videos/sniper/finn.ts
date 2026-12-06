// The sniper short's own cast drawings: Simo Häyhä (1.52 m, white snowsuit hood, Mosin M/28 with iron sights: he used
// no scope), his sergeant (tall, fur cap, moustache), Finnish riflemen, Red Army soldiers (khaki greatcoats and ushankas:
// in the Winter War most had no white camouflage), and a civilian for the breath analogy. Prone bodies lie on a wide
// 1200 x 500 design card (ground at y 470, centre x 600) because a lying man does not fit the 600 x 1000 standing card.
import {
  Pen, INK, SKIN, Outfit, Expr, BUILD, headBlob, blobPts, thickAngle, hatBehind, hatOn, faceFront, faceSide, mul, shade, mix, snowClump,
  SH_CLOTH, SH_SKIN, curve, lerp2, rad, DEF_LIGHT, bodyFront, ellPts, FrontOpts,
} from "./toon";
type P2 = [number, number];

export const SIMO: Outfit = { jacket: "#e9edf2", pants: "#dfe4ea", boots: "#3a3230", hat: "hood", cap: "#eef1f5", skin: "#f3cfae", build: "short", rifle: true, waist: "#5a4630", buttons: "#b9c0c9" };
export const SARGE: Outfit = { jacket: "#e4e8ee", pants: "#d9dee5", boots: "#3a3230", hat: "furcap", cap: "#6a6058", hair: "#8a7f74", skin: "#efc6a4", moustache: "#6b4a30", build: "tall", rifle: true, waist: "#5a4630", buttons: "#b9c0c9" };
export const finn = (v: number): Outfit => ({ jacket: ["#e4e8ee", "#7c7d70", "#d9dde2", "#6f7366"][v % 4], pants: "#5f6158", boots: "#3a3230", hat: v % 2 ? "furcap" : "cap",
  cap: v % 2 ? "#5d554e" : "#6f7262", hair: "#857a6e", skin: ["#f3cfae", "#efc6a4", "#f6d6b8"][v % 3], moustache: v % 3 === 1 ? "#5a4228" : undefined, waist: "#5a4630" });
export const RED = (v: number): Outfit => ({ jacket: ["#6e6446", "#655c40", "#736a4c"][v % 3], pants: "#5a5440", boots: "#2a2420", hat: "ushanka", cap: "#7a6650",
  hair: "#5f4c3a", skin: ["#f0c8a2", "#ecc19a", "#f3d0b0"][v % 3], moustache: v % 3 === 2 ? "#3a2a1c" : undefined, belt: "#4a3a28", rifle: true });
export const CIVIL: Outfit = { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "knit", cap: "#d2453c", skin: "#f5c9a0" };

export const G = 470; // ground line on the wide card
export const WIDE_W = 1200, WIDE_H = 500;

export type ProneArm = "rifle" | "mouth" | "point" | "grab" | "mug" | "crawl" | "rest" | "palm" | "snow" | "aim";
export type ProneOpts = {
  view: "front" | "side"; expr?: Expr; blink?: number; look?: number; arm?: ProneArm; k?: number; phase?: number;
  /** grab: where the hand ends, in design units from the card centre (+x = screen right), at collar height */
  reach?: number; dir?: 1 | -1; frost?: number; down?: number; lip?: number; light?: number; seed?: number; lift?: number;
  /** lip flap level 0-3, -1 = the expression's own mouth */
  talk?: number;
  /** side: recoil 0..1 (rifle kicks up, head jolts back) */
  kick?: number;
  /** side "only" = torso + legs alone (the body card lying along the ground); front "none" = no back hump */
  body?: "only" | "none";
  /** front: how far the lens looks down on him (radians); shows more of his back behind the head */
  elev?: number;
};

/** side-view rig shared by the drawing and the muzzle position the effects need */
const sideRig = (o: Outfit, seed: number, lift: number, kick: number) => {
  const Bd = BUILD[o.build ?? "adult"], H = { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3) }, HH = 2 * H.b;
  const hx = 760 - 0.14 * HH * kick, hc = G - 1.0 * HH - lift - 0.1 * HH * kick, S: P2 = [hx - 0.62 * HH, G - 0.5 * HH - 0.5 * lift];
  const rifleB: P2 = [S[0] + 0.08 * HH, S[1] + 0.12 * HH], ang = rad(-5 - 25 * kick), rl = 2.35 * HH;
  const rifleM: P2 = [rifleB[0] + rl * Math.cos(ang), rifleB[1] + rl * Math.sin(ang)];
  return { Bd, H, HH, hx, hc, S, rifleB, rifleM, ang };
};
/** side view: the muzzle in design units right of the card centre and up from the ground, and the barrel's angle up */
export const proneMuzzle = (o: Outfit, seed: number, lift = 0, kick = 0) => {
  const r = sideRig(o, seed, lift, kick);
  return { x: r.rifleM[0] - 600, y: G - r.rifleM[1], up: -r.ang };
};

const MOSIN = "#6e4426", STEEL = "#4d525a";
/** Mosin M/28: wooden stock from butt b to muzzle m, steel barrel over the front third, no scope */
const rifleBand = (p: Pen, b: P2, m: P2, u: number) => {
  p.band([b, lerp2(b, m, 0.78)], MOSIN, 22 * u, 2.4 * u, "round");
  p.band([lerp2(b, m, 0.55), m], STEEL, 10 * u, 2 * u, "round");
  p.band([lerp2(b, m, 0.97), m], STEEL, 14 * u, 2 * u, "butt"); // muzzle crown
  const s = lerp2(b, m, 0.42); p.band([s, [s[0] + 3 * u, s[1] + 10 * u]], STEEL, 4 * u, 1.4 * u, "round"); // bolt handle
};
const mug = (p: Pen, h: P2, u: number, t = 0) => {
  p.poly([[h[0] - 9 * u, h[1] - 16 * u], [h[0] + 9 * u, h[1] - 16 * u], [h[0] + 8 * u, h[1] + 6 * u], [h[0] - 8 * u, h[1] + 6 * u]], "#5f7f9a", 2 * u);
  p.arc(h[0] + 12 * u, h[1] - 5 * u, 6 * u, 7 * u, -80, 80, 2.4 * u);
  for (const k of [0, 1]) { const y0 = h[1] - 22 * u, ph = t * 6 + k * 2; p.stroke([[h[0] - 3 * u + k * 6 * u, y0], [h[0] + 4 * u * Math.sin(ph) + k * 6 * u, y0 - 12 * u], [h[0] - 2 * u + k * 6 * u, y0 - 24 * u]], 2 * u, "rgba(255,255,255,.8)"); }
};
const snowLip = (p: Pen, h: number) => { // the drift in front of a prone man, drawn into his card so he can sink behind it
  const pts: P2[] = [[-20, G + 40]];
  for (let i = 0; i <= 40; i++) { const x = (WIDE_W * i) / 40; pts.push([x, G - h + 18 * Math.abs(Math.sin(i * 0.9)) + 8 * Math.sin(i * 0.37)]); } // lumpy: scalloped clumps
  pts.push([WIDE_W + 20, G + 40]);
  const g = p.g, gr = g.createLinearGradient(0, G - h - 20, 0, G + 40);
  gr.addColorStop(0, "#f7fafd"); gr.addColorStop(0.45, "#e2eaf4"); gr.addColorStop(1, "#b9c8de");
  p.poly(pts, null, 0); g.fillStyle = gr; g.fill();
  p.stroke(pts.slice(1, -1), 7, INK);
};

/** a man lying in the snow, side view facing right or front view facing the camera */
export const prone = (p: Pen, o: Outfit, opts: ProneOpts) => {
  const { expr = "neutral", blink = 0, look = 0, arm = "rifle", k = 0, phase = 0, dir = 1, frost = 0, down = 0, lip = 0, light = DEF_LIGHT, seed = 1, lift = 0 } = opts;
  const Bd = BUILD[o.build ?? "adult"], skin = o.skin ?? SKIN, thick = thickAngle(light);
  const side = opts.view === "side";
  const H = side ? { ...headBlob(seed, Bd.a, 1), asym: 0.12, rot: rad(3) } : headBlob(seed, Bd.a, 0);
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, ow = 5 * u;
  const brim = !!o.hat && o.hat !== "knit";
  const jacketSh = mul(o.jacket, SH_CLOTH), armCol = mix(o.jacket, INK, 0.6), farArm = mix(o.jacket, INK, 0.72); // darker than a standing arm: a white sleeve on snow reads as a hose
  // padded snowsuit sleeves: a thin grey stick on white snow reads as a hose
  const limb = (pts: P2[], col: string) => { p.band(pts, col === farArm ? jacketSh : o.jacket, 10 * u, 1.8 * u, "round"); };
  if (side) {
    // head out front, propped on the elbows; the body runs back to the left
    const { hx, hc, S, rifleB, rifleM } = sideRig(o, seed, lift, opts.kick ?? 0), only = opts.body === "only";
    if (only) p.g.translate(600 - hx, 0); // the head's spot is the card centre, so this card lines up under a front head card
    const tl = Bd.torso * HH * (arm === "crawl" ? 0.98 : 0.72), Hp: P2 = [S[0] - tl, G - 0.2 * HH], legLen = (Bd.legs + 0.1) * HH; // squashed so the whole man fits a 9:16 frame
    const cr = arm === "crawl" ? Math.sin(phase * Math.PI * 2) : 0;
    // legs: far first, darker; feet heel-up, toes in the snow
    for (const [dy, near, ph] of [[-7, false, -cr], [0, true, cr]] as const) {
      // knees on the snow, shins up, boots in the air (in a 9:16 frame flat legs fall off the edge; this reads at once)
      const up = arm !== "crawl", sw = near ? 0 : 0.12 * HH;
      const kn: P2 = up ? [Hp[0] - legLen * 0.42, G - 0.1 * HH + dy * u] : [Hp[0] - legLen * 0.5 + 0.1 * HH * ph, G - 0.12 * HH - Math.max(0, ph) * 0.18 * HH + dy * u];
      const an: P2 = up ? [kn[0] + 0.06 * HH + sw, kn[1] - legLen * 0.5 + 0.05 * HH * (near ? 0 : 1)] : [Hp[0] - legLen + 0.12 * HH * ph, G - 0.13 * HH + dy * u];
      // padded leg tubes and big dark boots, heel up (thin white strokes vanished: the body read as a sleeping bag)
      p.band([[Hp[0], Hp[1] + dy * u], kn, an], near ? o.pants : mul(o.pants, SH_CLOTH), 15 * u, 2 * u, "round");
      const toe: P2 = up ? [an[0] - 16 * u, an[1] - 4 * u] : [an[0] - 5 * u, an[1] + 8 * u], heel: P2 = up ? [an[0] + 6 * u, an[1] - 6 * u] : [an[0] - 9 * u, an[1] - 16 * u];
      p.band([toe, heel], near ? o.boots : shade(o.boots, 0.8), 15 * u, 2 * u, "round");
    }
    const E: P2 = [S[0] + 0.42 * HH + 0.14 * HH * cr, G - 0.06 * HH], Ef: P2 = [S[0] + 0.24 * HH - 0.14 * HH * cr, G - 0.1 * HH];
    const grip = lerp2(rifleB, rifleM, 0.4), gripF = lerp2(rifleB, rifleM, 0.18);
    let hand: P2 = arm === "crawl" ? [E[0] + 0.32 * HH, G - 0.04 * HH] : grip, handF: P2 = arm === "crawl" ? [Ef[0] + 0.3 * HH, G - 0.04 * HH] : gripF;
    if (arm === "mouth") hand = lerp2(grip, [hx + 0.36 * W, hc + 0.24 * HH], k);
    if (arm === "point") hand = lerp2(grip, [S[0] + 1.55 * HH, S[1] - 0.5 * HH], k);
    if (arm === "mug") { hand = [hx + 0.42 * W, hc + 0.36 * HH]; handF = [E[0] + 0.25 * HH, G - 0.05 * HH]; }
    if (arm === "palm") hand = lerp2(grip, [S[0] + 1.05 * HH, S[1] - 0.55 * HH], k); // raised, then pressed down
    if (arm === "snow") hand = lerp2(grip, [hx + 0.62 * W, hc - 0.05 * HH], k); // a fist of snow held up by the face
    if (arm === "rest") { hand = [E[0] + 0.36 * HH, G - 0.04 * HH]; handF = [Ef[0] + 0.3 * HH, G - 0.05 * HH]; }
    if (!only) { limb([S, Ef, handF], farArm); p.dot(handF[0], handF[1], 5.5 * u); }
    // torso: a bean from the hips up to the shoulders
    const mid = lerp2(Hp, S, 0.5), a = Math.atan2(S[1] - Hp[1], S[0] - Hp[0]);
    const T = blobPts(mid[0], mid[1], { a: 0.56 * Math.hypot(S[0] - Hp[0], S[1] - Hp[1]) + 0.12 * HH, b: Bd.tw * 0.36 * W, nTop: 2.3, nBot: 2.3, egg: 0.08, asym: 0, rot: a, noise: 0.006, seed: seed + 7 });
    p.gradFill(T, o.jacket, jacketSh, light);
    if (o.belt || o.waist) p.clip(T, () => p.band([[Hp[0] + 0.22 * HH, G - 0.8 * HH], [Hp[0] + 0.3 * HH, G + 0.1 * HH]], (o.belt ?? o.waist)!, 8 * u, 1.8 * u)); // the waist
    p.inkRing(T, ow, thick);
    if (only) return;
    if (arm !== "crawl" && arm !== "mug" && arm !== "rest") rifleBand(p, rifleB, rifleM, u);
    hatBehind(p, o, H, hx, hc, light, thick, ow, true);
    const hp = blobPts(hx, hc, H);
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    p.inkRing(hp, ow, thick);
    hatOn(p, o, hp, H, hx, hc, light, seed, 1, true);
    faceSide(p, hx, hc, W, expr, blink, brim, skin, o.moustache, false, frost, opts.talk ?? -1, look);
    limb(hand === grip ? [S, E, hand] : curve(S, E, hand), armCol); p.dot(hand[0], hand[1], 5.5 * u);
    if (arm === "mouth") p.ell(hand[0] + 4 * u, hand[1] - 6 * u, 10 * u, 8 * u, "#f4f8fc", 2 * u);
    if (arm === "snow" && k > 0.2) snowClump(p, hand[0], hand[1] - 10 * u, u, 1.1);
    if (arm === "palm") { p.ell(hand[0] + 6 * u, hand[1], 12 * u, 5 * u, INK, 0); p.stroke([[hand[0] + 12 * u, hand[1] - 2 * u], [hand[0] + 18 * u, hand[1] - 8 * u]], 3 * u); }
    if (arm === "point") p.stroke([hand, [hand[0] + 12 * u, hand[1] - 10 * u]], 3.2 * u);
    if (arm === "mug") mug(p, hand, u, phase);
    if (lip) snowLip(p, lip * HH);
    return;
  }
  // ---- front: head low between planted elbows, shoulders at the jaw, the back and legs running away behind him ----
  const cx = 600, hc = G - 0.98 * HH + down * 0.62 * HH - lift, shY = hc + 0.36 * HH;
  const near = dir, far = -dir as 1 | -1, clamp01 = (x: number) => Math.max(0, Math.min(1, x));
  const SHd = (s: number): P2 => [cx + s * 0.66 * W, shY + 0.02 * HH - 0.3 * lift];
  const ELB = (s: number): P2 => [cx + s * 0.78 * W, G - 0.03 * HH]; // tucked: wide elbows read as spider legs
  const rest = (s: number): P2 => [cx + s * 0.3 * W, G + 0.05 * HH]; // forearms come toward the lens, so the hands sit lower
  // the back seen from above: it climbs the card the more the lens looks down
  const backH = opts.body === "none" ? 0 : Math.min(1.7 * HH * Math.sin(Math.max(0, opts.elev ?? 0.3)), shY - 0.3 * HH - 10);
  if (backH > 0.12 * HH) {
    const hipY = shY - 0.6 * backH;
    const B = blobPts(cx, (shY + hipY) / 2, { a: 0.64 * W, b: (shY - hipY) / 2 + 0.16 * HH, nTop: 2.4, nBot: 2.2, egg: 0, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 });
    p.gradFill(B, o.jacket, jacketSh, light);
    if (o.belt || o.waist) p.clip(B, () => p.band([[cx - W, hipY + 0.12 * HH], [cx + W, hipY + 0.12 * HH]], (o.belt ?? o.waist)!, 7 * u, 1.4 * u));
    p.inkRing(B, ow, thick);
  }
  // shoulders: a yoke behind the head, wider than it
  const Y = blobPts(cx, shY + 0.04 * HH, { a: 0.8 * W, b: 0.25 * HH, nTop: 2.4, nBot: 2.0, egg: 0, asym: 0, rot: 0, noise: 0.006, seed: seed + 7 });
  p.gradFill(Y, o.jacket, jacketSh, light);
  p.inkRing(Y, ow, thick);
  // hands: the near one does the acting, the far one stays on the rifle
  const rB: P2 = [cx + near * 0.42 * W, shY + 0.2 * HH], rM: P2 = [cx + near * 0.15 * W, G + 0.08 * HH];
  const onRifle = arm !== "rest" && arm !== "crawl" && arm !== "mug" && arm !== "aim";
  const farHand: P2 = onRifle ? lerp2(rB, rM, 0.62) : rest(far);
  let hand: P2 = onRifle ? lerp2(rB, rM, 0.22) : rest(near);
  const lift0 = hand;
  if (arm === "grab") hand = lerp2(lift0, [cx + near * (opts.reach ?? 330), G - 0.52 * HH], k);
  if (arm === "point") hand = lerp2(lift0, [cx + near * (0.9 * W + 0.55 * HH), G - 1.55 * HH], k);
  if (arm === "mouth") hand = lerp2(lift0, [cx + near * 0.3 * W, hc + 0.36 * HH], k);
  if (arm === "mug") hand = [cx + near * 0.34 * W, hc + 0.42 * HH];
  if (arm === "palm") hand = lerp2(lift0, [cx + near * (0.9 * W + 0.28 * HH), G - 0.55 * HH], k); // raised, then pressed down
  if (arm === "snow") hand = lerp2(lift0, [cx + near * 0.62 * W, hc - 0.02 * HH], k); // a fist of snow held up by the face
  if (arm === "aim") hand = [cx + near * 0.4 * W, hc + 0.62 * HH];
  // the elbow stays planted in the snow until the hand travels, then rises off it
  const elbow = (s: number, h: P2, h0: P2): P2 => {
    const t = clamp01(Math.hypot(h[0] - h0[0], h[1] - h0[1]) / (0.6 * HH)), m = lerp2(SHd(s), h, 0.5);
    return lerp2(ELB(s), [m[0] + s * 0.3 * W, Math.min(G - 0.05 * HH, m[1] + 0.22 * HH)], t);
  };
  const dent = (s: number) => p.ell(ELB(s)[0], G - 0.02 * HH, 0.2 * W, 0.045 * HH, "rgba(150,170,205,.55)", 0);
  dent(far); dent(near);
  limb([SHd(far), ELB(far), farHand], farArm);
  // chest between the arms, under the chin
  const C = blobPts(cx, G - 0.2 * HH, { a: 0.5 * W, b: 0.24 * HH, nTop: 2.2, nBot: 3, egg: 0, asym: 0, rot: 0, noise: 0.006, seed: seed + 8 });
  p.gradFill(C, o.jacket, jacketSh, light);
  p.inkRing(C, ow, thick);
  hatBehind(p, o, H, cx, hc, light, thick, ow, false);
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  hatOn(p, o, hp, H, cx, hc, light, seed, 0, false);
  faceFront(p, cx, hc, W, expr, 0, look, blink, brim, skin, o.moustache, false, frost, opts.talk ?? -1);
  if (onRifle) { // pointing past the lens: wood under the chin, steel toward us, the bore a dark ring
    p.band([rB, rM], MOSIN, 10 * u, 1.6 * u, "round"); p.band([lerp2(rB, rM, 0.55), rM], STEEL, 5 * u, 1.3 * u, "round");
    p.ell(rM[0], rM[1], 5 * u, 4 * u, "#2a2c30", 1.6 * u); p.ell(rM[0], rM[1], 2.2 * u, 1.8 * u, INK, 0);
  }
  p.dot(farHand[0], farHand[1], 6 * u);
  if (arm === "aim") { // shouldered: the stock at the cheek, the barrel coming at the lens, its bore a dark ring
    const ch: P2 = [cx + near * 0.24 * W, hc + 0.3 * HH], m: P2 = [cx + near * 0.32 * W, hc + 0.66 * HH];
    p.band([[cx + near * 0.55 * W, G - 0.3 * HH], ch], MOSIN, 11 * u, 1.8 * u, "round");
    p.band([ch, m], STEEL, 7 * u, 1.6 * u, "round");
    p.ell(m[0], m[1], 7 * u, 6 * u, "#2a2c30", 2 * u); p.ell(m[0], m[1], 3 * u, 2.6 * u, INK, 0);
  }
  limb([SHd(near), elbow(near, hand, lift0), hand], armCol); p.dot(hand[0], hand[1], 6 * u);
  if ((arm === "mouth" || arm === "snow") && k > 0.2) snowClump(p, hand[0], hand[1] - 10 * u, u, 1.1);
  if (arm === "palm") { p.ell(hand[0], hand[1], 12 * u, 5 * u, INK, 0); p.stroke([[hand[0] - near * 9 * u, hand[1] - 2 * u], [hand[0] - near * 14 * u, hand[1] - 8 * u]], 3 * u); }
  if (arm === "point") p.stroke([hand, [hand[0] + near * 12 * u, hand[1] - 10 * u]], 3.2 * u);
  if (arm === "mug") mug(p, hand, u, phase);
  if (lip) snowLip(p, lip * HH);
};

export type Wrap = "blanket" | "rug" | "sack" | "cloth" | "tent";
const WRAP: Record<Wrap, [string, string]> = { blanket: ["#7d8a6a", "#5a6650"], rug: ["#b5493c", "#e7c76a"], sack: ["#b89a68", "#7a5f3c"], cloth: ["#f3eee2", "#d0423f"], tent: ["#8a8a6e", "#5e5f4a"] };
/** a seated man wrapped in whatever he found, head poking out; standing-card space (600 x 1000, soles at 975) */
export const wrapped = (p: Pen, o: Outfit, w: Wrap, fo: FrontOpts) => {
  bodyFront(p, o, { ...fo, mode: "sit" });
  const Bd = BUILD[o.build ?? "adult"], H = headBlob(fo.seed ?? 1, Bd.a, 0), HH = 2 * H.b, W = 2 * H.a, u = W / 100;
  const torsoBot = 975 - 0.2 * HH, chin = torsoBot - Bd.torso * HH, light = fo.light ?? DEF_LIGHT;
  const [c0, c1] = WRAP[w];
  const pts = blobPts(300, (chin + 975) / 2 - 0.05 * HH, { a: 0.62 * W, b: 0.5 * (975 - chin) + 0.1 * HH, nTop: 1.7, nBot: 3, egg: 0.32, asym: 0, rot: 0, noise: 0.012, seed: (fo.seed ?? 1) + 11 });
  p.gradFill(pts, c0, mul(c0, SH_CLOTH), light);
  p.clip(pts, () => {
    if (w === "blanket") for (const y of [0.35, 0.6]) p.band([[0, chin + y * (975 - chin)], [600, chin + y * (975 - chin) + 20]], c1, 9 * u, 0);
    if (w === "rug") { for (let i = -3; i <= 3; i++) p.ell(300 + i * 26 * u, chin + 0.55 * (975 - chin), 8 * u, 12 * u, c1, 1.6 * u); p.band([[0, chin + 0.3 * (975 - chin)], [600, chin + 0.3 * (975 - chin)]], c1, 4 * u, 0); }
    if (w === "sack") { p.stroke([[300 - 22 * u, chin + 0.45 * (975 - chin)], [300 + 22 * u, chin + 0.45 * (975 - chin)]], 3 * u, c1); p.stroke([[300 - 14 * u, chin + 0.55 * (975 - chin)], [300 + 18 * u, chin + 0.55 * (975 - chin)]], 3 * u, c1); }
    if (w === "cloth") {
      p.g.fillStyle = c1;
      for (let i = 0, y = chin; y < 975; y += 16 * u, i++) for (let x = 300 - 80 * u + (i % 2 ? 16 * u : 0); x < 300 + 80 * u; x += 32 * u) p.g.fillRect(x, y, 16 * u, 16 * u);
    }
    if (w === "tent") for (let x = -3; x <= 3; x++) p.stroke([[300 + x * 22 * u, chin], [300 + x * 30 * u, 975]], 2 * u, c1);
  });
  p.inkRing(pts, 5 * u, thickAngle(light));
  // the hands clutching it shut under the chin
  for (const s of [-1, 1]) p.dot(300 + s * 22 * u, chin + 0.42 * HH, 5.5 * u);
};

// ---------------- effects (unlit cards) ----------------
/** breath cloud on a 400 x 300 canvas, t 0..1 over its life: puffs out, swells, thins */
export const fxBreath = (p: Pen, t: number) => {
  const a = Math.min(1, t * 6) * (1 - t) ** 1.3, s = 0.45 + 0.75 * Math.min(1, t * 2.2);
  for (const [x, y, r] of [[140, 170, 60], [210, 140, 74], [280, 160, 58], [200, 190, 66]] as const)
    p.ell(200 + (x - 200) * s, 160 + (y - 160) * s + 0, r * s, r * s * 0.82, `rgba(250,252,255,${(0.92 * a).toFixed(3)})`, 0);
};
/** impact burst (reference: a ring growing x2.3 over 4 f, a star shrinking 1 -> 0.3 over 13 f, sparks for 12 f); n = frames since contact */
export const fxHit = (p: Pen, n: number) => {
  const c = 250;
  if (n < 4) p.ell(c, c, 70 * (1 + 0.5 * n), 70 * (1 + 0.5 * n), `rgba(255,255,255,${(0.5 - 0.12 * n).toFixed(2)})`, 0); // a soft flash disc (a thin ring read as a scope reticle)
  if (n < 13) {
    const s = 1 - 0.7 * (n / 13), pts: P2[] = [];
    for (let k = 0; k < 16; k++) { const r = (k % 2 ? 0.48 : k % 4 ? 0.78 : 1) * 150 * s, b = rad(k * 22.5 - 90 + 11); pts.push([c + r * Math.cos(b), c + r * Math.sin(b)]); }
    p.poly(pts, n > 9 ? `rgba(255,200,60,${((13 - n) / 3).toFixed(2)})` : "#ffc93a", n > 9 ? 0 : 5);
    p.ell(c, c, 52 * s, 52 * s, "#fff6c8", 0); p.ell(c, c, 26 * s, 26 * s, "#ffffff", 0);
  }
  // flecks thrown out and falling (radial dashes around the ring read as a scope reticle)
  if (n < 14) for (let k = 0; k < 9; k++) { const b = rad(k * 41 + 17), d = 50 + (16 + 5 * (k % 3)) * n; p.ell(c + d * Math.cos(b), c + d * Math.sin(b) + 1.4 * n * n, 9 - (k % 3) * 2, 7 - (k % 3) * 2, "#f4f8fc", 2); }
};
/** clumps of snow falling off a branch on a 300 x 600 canvas (top = the branch), t 0..1 */
export const fxSnowDump = (p: Pen, t: number) => {
  for (let k = 0; k < 26; k++) {
    const x = 150 + 110 * Math.sin(k * 2.3) * (0.4 + 0.6 * t), y = 30 + 560 * Math.min(1, (t * (1 + 0.12 * (k % 4))) ** 2) - 24 * (k % 5), r = 5 + 4 * (k % 3) + (k % 7 === 0 ? 7 : 0);
    if (y > 595) continue;
    const pts: P2[] = [];
    for (let i = 0; i < 7; i++) { const a = rad(i * 51 + k * 37), rr = r * (0.75 + 0.35 * Math.sin(i * 2.1 + k)); pts.push([x + rr * Math.cos(a), y + rr * 0.85 * Math.sin(a)]); }
    p.poly(pts, k % 3 ? "#f4f8fc" : "#dfe8f4", 1.6);
  }
  for (let k = 0; k < 40; k++) { const x = 150 + 140 * Math.sin(k * 1.7), y = 30 + 500 * Math.min(1, t * (0.6 + (k % 5) * 0.12)) + 10 * Math.cos(k); p.ell(x, y, 2.2, 2.2, `rgba(255,255,255,${(0.9 * (1 - t)).toFixed(2)})`, 0); }
};
/** muzzle flash on a 300 x 300 canvas: an orange star with a white core, gone in 4 f */
export const fxMuzzle = (p: Pen, n: number) => {
  const s = 1 - n / 4, pts: P2[] = [];
  for (let k = 0; k < 16; k++) { const r = (k % 2 ? 38 : k % 4 ? 105 : 140) * s, b = rad(k * 22.5 + 8); pts.push([150 + r * Math.cos(b), 150 + r * Math.sin(b)]); }
  p.poly(pts, "#ff9a2e", 0); p.ell(150, 150, 62 * s, 62 * s, "#ffd25a", 0); p.ell(150, 150, 36 * s, 36 * s, "#fff8dc", 0);
};
/** the flame tongue out of a muzzle (reference 15: a wavy orange cone with a yellow core, breaking up over 7 f), on a
 *  600 x 240 canvas, the muzzle at the left middle, flying +x */
export const fxFlame = (p: Pen, n: number) => {
  const L = [0.8, 1, 0.96, 0.82, 0.62, 0.42, 0.22][Math.min(6, n)] * 540, x0 = 30, y0 = 120;
  const tongue = (len: number, wid: number, col: string, ph: number) => {
    const top: P2[] = [], bot: P2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, w = wid * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.8 * (1 - 0.55 * t) * (1 + 0.16 * Math.sin(t * 13 + ph + n * 2.1));
      top.push([x0 + len * t, y0 - w]); bot.push([x0 + len * t, y0 + w * (0.85 + 0.1 * Math.sin(t * 9 + ph))]);
    }
    p.poly([...top, ...bot.reverse()], col, 0);
  };
  tongue(L * 1.08, 112, "rgba(255,150,60,.35)", 0.5); // glow
  tongue(L, 96, "#c8361a", 0); tongue(L * 0.98, 88, "#ff5a1c", 0); tongue(L * 0.82, 64, "#ffa12a", 1.3); tongue(L * 0.6, 38, "#ffe27a", 2.2); tongue(L * 0.32, 18, "#fffbe8", 3);
  for (let k = 0; k < 5; k++) { const t = 0.35 + 0.13 * k + 0.05 * n, y = y0 + 60 * Math.sin(k * 2.7 + n); if (t < 1.1) p.ell(x0 + L * t, y, 7, 5, "#ffd76a", 0); }
};
/** the bullet (reference 15: a big copper slug with an ink outline, a white streak behind it), on an 800 x 800 canvas,
 *  centred, flying +x. fs = how much of its length the lens sees (1 side-on .. 0 straight from behind); spin turns the
 *  rifling grooves slowly (the slow-motion tell) */
export const fxBullet = (p: Pen, fs = 1, spin = 0) => {
  const c = 400, f = Math.max(0.1, fs), bl = 230 * f, bw = 60, x0 = c - 0.55 * bl, xc = x0 + 0.5 * bl, x1 = c + 0.45 * bl, g = p.g;
  // the streak: a white cone fading back from the base, plus three speed lines
  const tl = 380 * f, gr = g.createLinearGradient(x0 - tl, 0, x0, 0);
  gr.addColorStop(0, "rgba(255,214,120,0)"); gr.addColorStop(0.55, "rgba(255,196,96,.6)"); gr.addColorStop(1, "rgba(255,240,190,.95)"); // warm: white vanishes on snow
  g.fillStyle = gr; g.beginPath(); g.moveTo(x0, c - bw * 0.5); g.lineTo(x0 - tl, c - 6); g.lineTo(x0 - tl, c + 6); g.lineTo(x0, c + bw * 0.5); g.closePath(); g.fill();
  for (const [dy, l] of [[-58, 0.7], [62, 0.55], [-92, 0.4]] as const) p.stroke([[x0 - tl * l - 40, c + dy], [x0 - 30, c + dy * 0.8]], 4, "rgba(255,190,90,.75)");
  p.ell(c, c, bl * 0.5 + 40, bw * 0.5 + 34, "rgba(255,214,140,.3)", 0); // air glow
  if (fs < 0.45) { p.ell(c, c, 120, 120, null, 0); g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,.45)"; g.stroke(); }
  // body: a cylinder into an ogive nose
  const prof: P2[] = [[x0, c - bw / 2], [xc, c - bw / 2]];
  for (let i = 1; i <= 10; i++) { const t = i / 10; prof.push([xc + (x1 - xc) * t, c - (bw / 2) * Math.cos((t * Math.PI) / 2) ** 0.6]); }
  for (let i = 9; i >= 0; i--) { const t = i / 10; prof.push([xc + (x1 - xc) * t, c + (bw / 2) * Math.cos((t * Math.PI) / 2) ** 0.6]); }
  prof.push([x0, c + bw / 2]);
  p.poly(prof, "#c8733c", 5);
  p.clip(prof, () => {
    p.band([[x0 - 20, c - bw * 0.22], [x1 + 20, c - bw * 0.22]], "#f2b27a", bw * 0.16, 0); // the shine
    p.band([[x0 - 20, c + bw * 0.38], [x1 + 20, c + bw * 0.38]], "#8e4a24", bw * 0.22, 0);
    for (let k = 0; k < 3; k++) { const x = x0 + (((spin * 0.8 + k / 3) % 1) + 1) % 1 * (xc - x0); p.stroke([[x - 10, c - bw / 2], [x + 10, c + bw / 2]], 3, "rgba(90,40,18,.6)"); }
  });
  p.poly(prof, null, 5);
  const rx = (bw / 2) * Math.sqrt(Math.max(0, 1 - f * f)); // the base, seen as the lens comes round behind it
  if (rx > 4) { p.ell(x0, c, rx, bw / 2, "#a95c2c", 5); p.ell(x0, c, rx * 0.55, bw * 0.27, "#7c3f1c", 0); }
};
/** a cloud of snow kicked up (face plant, ricochet), 400 x 300, t 0..1 */
export const fxSnowPuff = (p: Pen, t: number) => {
  const a = (1 - t) ** 1.2;
  for (let k = 0; k < 7; k++) { const b = rad(180 + k * 30), d = 40 + 140 * t, r = (44 + 14 * (k % 2)) * (1 - 0.35 * t); p.ell(200 + d * Math.cos(b), 240 + 0.6 * d * Math.sin(b), r, r * 0.85, `rgba(244,248,252,${a.toFixed(3)})`, 0); }
};
export const ellOf = ellPts;
