// Jack Churchill: outfits and his three weapons. Costume from the photos: khaki battledress, dark Balmoral at Vaagso, steel helmet in 1940.
import { INK, mix, Pen, type Outfit, type RigCtx, type SideRig, type FrontRig, shade } from "./toon";
type P2 = [number, number];

const JACK_BASE: Outfit = { jacket: "#8f8154", pants: "#857849", boots: "#2a2320", hat: "jackhair", hair: "#86653f", skin: "#f0c8a2", moustache: "#5a4228", belt: null, build: "jack", jack: true };
export const JACK = JACK_BASE; // bareheaded
export const JACK_1940: Outfit = { ...JACK_BASE, hat: "brodie", cap: "#6f6b44" };
export const JACK_1941: Outfit = { ...JACK_BASE, hat: "tam", cap: "#2c303a" };
export const JACK_WORN: Outfit = { ...JACK_BASE, jacket: "#7d7350", pants: "#6f6645", hair: "#7d6a52" }; // after the walk

const rot = (a: P2, h: P2, deg: number): P2 => {
  const r = (deg * Math.PI) / 180, x = a[0] - h[0], y = a[1] - h[1];
  return [h[0] + x * Math.cos(r) - y * Math.sin(r), h[1] + x * Math.sin(r) + y * Math.cos(r)];
};

/** basket-hilted Scottish broadsword: h = the fist on the grip, deg = blade direction (0 up, 90 right) */
export const claymore = (p: Pen, h: P2, deg: number, u: number, L = 1) => {
  const T = (x: number, y: number) => rot([h[0] + x * u, h[1] + y * u], h, deg);
  const b = 240 * L; // a real broadsword is over half a man's height: keep that on the 3.4-head body or it reads as a toy
  p.poly([T(-8, -22), T(8, -22), T(7, -22 - b + 20), T(0, -22 - b), T(-7, -22 - b + 20)], "#e6ecf1", 2.6 * u);
  p.stroke([T(0, -26), T(0, -22 - b + 26)], 1.6 * u, "#9fa8b2");
  p.stroke([T(0, 2), T(0, 18)], 6.5 * u, INK);
  const c = T(0, 22); p.ell(c[0], c[1], 6.5 * u, 6.5 * u, "#c9ccd2", 2 * u);
  const k = T(0, -8);
  p.ell(k[0], k[1], 18 * u, 16 * u, "#8c2c2a", 2.6 * u);
  for (const dx of [-14, -7, 0, 7, 14]) p.stroke([T(dx, -22), T(dx * 1.1, 3)], 1.8 * u, "#d7dbdf");
  p.stroke([T(-19, -19), T(19, -19)], 4 * u, "#d7dbdf");
};

/** the sword in its scabbard, hung at the left hip (side view, behind the body) */
export const scabbard = (c: RigCtx) => {
  // tan leather and well clear of the legs: a dark straight line here read as a third leg
  const { p, u, HH, tcx, torsoBot, Ta } = c, a: P2 = [tcx - 0.5 * Ta, torsoBot - 0.2 * HH], b: P2 = [a[0] - 150 * u, a[1] + 0.86 * HH];
  p.band([a, b], "#7a5230", 7 * u, 1.6 * u, "round");
  p.stroke([[b[0] + 6 * u, b[1] - 3.4 * u], [b[0], b[1]]], 8.6 * u, "#c9ccd2");
  claymoreHiltAt(p, [a[0] + 18 * u, a[1] - 11 * u], 60, u);
};
const claymoreHiltAt = (p: Pen, h: P2, deg: number, u: number) => {
  const T = (x: number, y: number) => rot([h[0] + x * u, h[1] + y * u], h, deg);
  const k = T(0, 8); p.ell(k[0], k[1], 13 * u, 12 * u, "#8c2c2a", 2 * u);
  for (const dx of [-9, -3, 3, 9]) p.stroke([T(dx, -2), T(dx, 18)], 1.4 * u, "#d7dbdf");
  const g = T(0, -8); p.ell(g[0], g[1], 4 * u, 4 * u, "#c9ccd2", 1.5 * u);
};

/** longbow in the far hand, string to the near hand (draw 0..1), arrow while nocked */
export const longbow = (p: Pen, hF: P2, hN: P2, u: number, HH: number, arrow = true) => {
  const top: P2 = [hF[0] - 22 * u, hF[1] - 1.28 * HH], bot: P2 = [hF[0] - 22 * u, hF[1] + 1.28 * HH];
  const pts: P2[] = []; const k: P2 = [2 * hF[0] - 0.5 * (top[0] + bot[0]), hF[1]];
  for (let i = 0; i <= 20; i++) { const t = i / 20, s = 1 - t; pts.push([s * s * top[0] + 2 * s * t * k[0] + t * t * bot[0], s * s * top[1] + 2 * s * t * k[1] + t * t * bot[1]]); }
  p.stroke([top, hN, bot], 1.6 * u, "#efe6c9");
  p.band(pts, "#8d5a2e", 4.6 * u, 1.3 * u, "round");
  if (arrow) {
    const tip: P2 = [hF[0] + 26 * u, hF[1] + (hF[1] - hN[1]) * 0.1];
    p.stroke([hN, tip], 2.2 * u, "#c9a772");
    p.poly([[tip[0], tip[1] - 3.4 * u], [tip[0] + 9 * u, tip[1]], [tip[0], tip[1] + 3.4 * u]], "#8d949c", 1.3 * u);
    for (const s of [-1, 1]) p.poly([hN, [hN[0] + 12 * u, hN[1]], [hN[0] + 5 * u, hN[1] + s * 6 * u]], "#d84a3a", 1.1 * u);
  }
};

/** Great Highland pipes, side view: tartan bag under the arm, three drones over the shoulder, blowpipe to the mouth, chanter under the hands */
export const pipesUnder = (c: RigCtx) => {
  const { p, u, HH, S } = c;
  ([[-108, -112], [-92, -136], [-72, -128]] as P2[]).forEach(([dx, dy], i) => {
    const a: P2 = [S[0] + 2 * u, S[1] + 0.1 * HH], b: P2 = [S[0] + dx * u, S[1] + dy * u];
    p.band([a, b], "#3a2a22", i === 1 ? 4.6 * u : 3.8 * u, 1.2 * u, "round");
    p.stroke([b, [b[0] + (dx / 50) * 7 * u, b[1] - 8 * u]], 6 * u, "#e9dfc4");
    p.dot(b[0] + (dx / 50) * 8 * u, b[1] - 9 * u, 3.4 * u, "#3a2a22");
    if (i === 1) p.stroke([[a[0] - 8 * u, a[1] - 22 * u], [a[0] + dx * 0.5 * u, a[1] + dy * 0.5 * u]], 1.8 * u, "#b8362f");
  });
};
export const pipesOver = (c: RigCtx) => {
  const { p, u, HH, S, hc, hx } = c;
  const bx = S[0] + 16 * u, by = S[1] + 0.33 * HH;
  p.clip(ellPts(bx, by, 32 * u, 25 * u), () => {
    p.ell(bx, by, 32 * u, 25 * u, "#25543c", 0);
    for (const k of [-2, -1, 0, 1, 2]) p.stroke([[bx + k * 13 * u, by - 26 * u], [bx + k * 13 * u, by + 26 * u]], k % 2 ? 3 * u : 1.4 * u, k % 2 ? "#b8362f" : "#e6c24a");
    for (const k of [-1, 0, 1]) p.stroke([[bx - 34 * u, by + k * 13 * u], [bx + 34 * u, by + k * 13 * u]], k ? 3 * u : 1.4 * u, k ? "#1a2c44" : "#e6c24a");
  });
  p.ell(bx, by, 32 * u, 25 * u, null, 2.6 * u);
  const c0: P2 = [bx + 24 * u, by + 8 * u], c1: P2 = [bx + 50 * u, by + 74 * u];
  p.band([c0, c1], "#3a2a22", 4.4 * u, 1.2 * u, "round");
  p.poly([[c1[0] - 5 * u, c1[1] - 2 * u], [c1[0] + 7 * u, c1[1] - 6 * u], [c1[0] + 12 * u, c1[1] + 7 * u], [c1[0] - 2 * u, c1[1] + 10 * u]], "#e9dfc4", 1.5 * u);
  for (let i = 0; i < 3; i++) { const t = 0.42 + i * 0.16; p.dot(c0[0] + (c1[0] - c0[0]) * t + 2 * u, c0[1] + (c1[1] - c0[1]) * t, 1.4 * u, "#e9dfc4"); }
  void hc; void hx;
};
export const pipesTop = (c: RigCtx) => {
  const { p, u, HH, S, hc, hx } = c;
  p.band([[S[0] + 22 * u, S[1] + 0.16 * HH], [hx + 40 * u, hc + 30 * u]], "#3a2a22", 3.4 * u, 1 * u, "round");
};
const ellPts = (cx: number, cy: number, rx: number, ry: number): P2[] => {
  const o: P2[] = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; o.push([cx + rx * Math.cos(a), cy + ry * Math.sin(a)]); } return o;
};

// ---------------- poses ----------------
export const RIG_PIPES: SideRig = { near: [0.3, 0.36], far: [0.36, 0.62], lean: 3, under: pipesUnder, over: pipesOver, top: pipesTop };
export const RIG_BOW = (draw: number): SideRig => ({
  far: [0.96, -0.24], near: [0.42 - 0.08 * draw, -0.24], lean: -3,
  over: (c) => longbow(c.p, c.hF, c.hN, c.u, c.HH),
});
export const RIG_SWORD_UP: SideRig = { near: [0.5, -0.62], far: [-0.3, 0.42], lean: 9, over: (c) => claymore(c.p, c.hN, 22, c.u) };
/** held out on a rising diagonal: level, the blade would run through whoever he faces in a 9:16 frame */
export const RIG_SWORD_POINT: SideRig = { near: [0.6, 0.02], far: [-0.3, 0.42], lean: 2, over: (c) => claymore(c.p, c.hN, 48, c.u) };
/** the raise on "sword": hand offset and blade angle come from a spring in cast.ts */
export const RIG_SLASH = (near: P2, deg: number): SideRig => ({ near, far: [-0.32, 0.4], lean: 7, over: (c) => claymore(c.p, c.hN, deg, c.u) });
export const FRONT_SWORD_HIGH: FrontRig = { R: [0.42, -0.72], L: [-0.5, 0.25], over: (c) => claymore(c.p, c.hN, 12, c.u) };
export const RIG_SCABBARD: SideRig = { under: scabbard };
export const RIG_AIM: SideRig = { near: [0.46, 0.14], far: [0.88, 0.08], lean: 4, over: (c) => {
  const { p, u, HH, S } = c, b: P2 = [S[0] - 10 * u, S[1] + 0.12 * HH], m: P2 = [S[0] + 1.35 * HH, S[1] + 0.05 * HH], k: P2 = [S[0] + 0.72 * HH, S[1] + 0.09 * HH];
  // bright wood and steel: at night a dark rifle vanished into the dark coat
  p.band([b, k], "#c88a4c", 9.5 * u, 1.8 * u, "round"); p.band([k, m], "#c9d1d9", 5 * u, 1.5 * u, "round"); p.stroke([[k[0], k[1] - 1.2 * u], [m[0] - 5 * u, m[1] - 1.2 * u]], 1.4 * u, "#f4f7fa");
} };
export const ARROW_CHEST: FrontRig = { over: (c) => {
  const { p, u, HH, tcx, chin } = c, a: P2 = [tcx - 2 * u, chin + 0.5 * HH], b: P2 = [tcx - 20 * u, chin + 0.34 * HH];
  p.band([a, b], "#f0d59a", 4.5 * u, 1.4 * u, "round");
  for (const s of [-1, 1]) p.poly([b, [b[0] - 13 * u, b[1] + s * 9 * u], [b[0] - 7 * u, b[1]]], "#ff5a44", 1.4 * u);
} };
export const HANDS_UP: FrontRig = { L: [-0.62, -0.62], R: [0.62, -0.62] };
export const FRONT_SWORD_REST: FrontRig = { R: [0.16, 0.42], over: (c) => claymore(c.p, c.hN, 10, c.u) };
export const FRONT_SHEATHE: FrontRig = { R: [-0.28, 0.62], under: (c) => { const { p, u, HH, tcx, torsoBot, Ta } = c, a: P2 = [tcx - 0.85 * Ta, torsoBot - 0.2 * HH]; p.band([a, [a[0] - 62 * u, a[1] + 0.7 * HH]], "#7a5230", 7 * u, 1.6 * u, "round"); }, over: (c) => claymore(c.p, c.hN, 215, c.u, 0.22) };
export { shade, mix };
