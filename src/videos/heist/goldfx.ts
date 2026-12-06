// Notes #29 / #30 (2026-11-19): "the gold is actually in neither his mouth nor his pockets, it's just outside ... add real fabric
// physics if possible and mouth physics". The bars Hitler stuffs are drawn ON his card through the engine's opt-in face hook
// (toon.ts setFace3D: called with the mouth point, the head turn and the face geometry, this bundle only; the same hook the V-2 ride
// uses for its mask), so they move with every head pop, tilt and step and can never float off him:
// - mouth: a bar clenched across it, the lips stretched round it, teeth biting top and bottom, cheeks bulging; it slides in from his
//   hand side, the jaw clamps with a squash, and it bobs on a spring with his steps
// - waist: bars standing in his waistband, the belt drawn back over their feet (tucked in)
// - pockets: a bar standing in each lower jacket pocket, the cloth bulging round it (sagging with the weight, jiggling on a spring)
// - armful: three bars across his chest
// gface layout (FrontOpts.gface, forwarded by put()): [TAG, mouth k (-1 none, 0..1 sliding in), mouth jiggle, waist bars (0-2, the last
// one's k as a fraction), pocket L k, pocket R k, body tilt (deg), cloth jiggle (-1..1), armful k]
import { setFace3D, FaceGeo, Pen } from "../../engine/toon";
type P2 = [number, number];

export const GOLD_TAG = 77;
const GOLD_TOP = "#ffd95e", GOLD_FRONT = "#efae26", GOLD_DARK = "#b97c12", TEETH = "#fbf6ea", JACKET = "#647a4f", JACKET_SH = "#4b5d3a", BELT = "#4a2e1e";
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** one bar seen from the front-top: a trapezoid top face over its front face, rotated by `a` about (cx, cy); L = half length */
const bar = (p: Pen, cx: number, cy: number, L: number, T: number, u: number, a = 0) => {
  const c = Math.cos(a), s = Math.sin(a), R = (x: number, y: number): P2 => [cx + x * c - y * s, cy + x * s + y * c];
  p.poly([R(-L, 0), R(L, 0), R(L, T), R(-L, T)], GOLD_FRONT, 2.2 * u);
  p.poly([R(-L + 0.12 * T, -0.55 * T), R(L - 0.12 * T, -0.55 * T), R(L, 0), R(-L, 0)], GOLD_TOP, 2.2 * u);
  p.poly([R(-0.45 * L, -0.42 * T), R(0.45 * L, -0.42 * T), R(0.42 * L, -0.12 * T), R(-0.42 * L, -0.12 * T)], GOLD_DARK, 0);
  p.line([R(-L + 0.2 * T, -0.5 * T), R(L - 0.3 * T, -0.5 * T)], "#fff6cc", 1.6 * u, false);
};

export const goldFace = (p: Pen, _kind: "oxy", x: number, y: number, turn: number, u: number, HH: number, _k: number, W: number, geo?: FaceGeo) => {
  const g = geo?.g; if (!g || g[0] !== GOLD_TAG || !geo) return;
  const [, mouthK, mouthJ, waist, pocL, pocR, tilt, jig, armK] = g;
  const chin = geo.hc + geo.rb, cosT = Math.abs(Math.cos(rad(turn))), bx = (lon: number) => 300 + 0.38 * W * Math.sin(rad(turn + lon));
  // ---- the body items: in the body's frame (its tilt about the hips), not the head's
  const headRot = p.rot; p.rot = tilt ? [rad(tilt), 300, chin + 0.92 * HH] : null;
  const belt = chin + 0.87 * HH;
  for (let i = 0; i < Math.ceil(waist); i++) { const k = clamp(waist - i), side = i ? -1 : 1, X = bx(side * 15), drop = (1 - k) * 0.35 * W; // pushed down into the waistband
    bar(p, X, belt - 0.1 * W + drop, 0.17 * W, 0.08 * W, u, rad(-90 + side * 14 + 6 * jig)); // L = half its length, standing up
    p.poly([[X - 0.12 * W, belt - 0.04 * W], [X + 0.12 * W, belt - 0.04 * W], [X + 0.12 * W, belt + 0.035 * W], [X - 0.12 * W, belt + 0.035 * W]], BELT, 1.8 * u); } // the belt back over its foot
  for (const [side, k] of [[-1, pocL], [1, pocR]] as [number, number][]) { if (!(k > 0)) continue;
    const X = bx(side * 27), Y = chin + 0.72 * HH, sag = 0.02 * W * k + 0.012 * W * jig, sw = 0.13 * W * (1 + 0.12 * k - 0.05 * jig), sh = 0.12 * W * (1 + 0.25 * k + 0.08 * jig);
    bar(p, X + 0.01 * W * side, Y - 0.1 * W - 0.06 * W * k + (1 - k) * 0.2 * W, 0.16 * W, 0.075 * W, u, rad(-90 + side * 10 + 9 * jig)); // standing up out of the pocket
    // the cloth stretched round it: a bulge (lit top, shaded belly), the flap pushed up, its button straining
    p.ell(X, Y + sag, sw, sh, JACKET_SH, 2 * u); p.ell(X - 0.02 * W * side, Y - 0.03 * W + sag, sw * 0.82, sh * 0.7, JACKET, 0);
    p.line([[X - sw * 0.6, Y + sh * 0.35 + sag], [X + sw * 0.5, Y + sh * 0.55 + sag]], JACKET_SH, 1.2 * u, false); // a crease under the weight
    p.poly([[X - sw * 0.95, Y - sh * 0.95], [X + sw * 0.95, Y - sh * 0.95 - 0.015 * W * side], [X + sw * 0.85, Y - sh * 0.45], [X - sw * 0.85, Y - sh * 0.45]], JACKET, 2 * u);
    p.ell(X, Y - sh * 0.62, 0.018 * W, 0.018 * W, "#d8d0bc", 1.2 * u); }
  if (armK > 0) for (let i = 0; i < 3; i++) bar(p, 300 + 0.04 * W * Math.sin(i * 2.1), chin + (0.62 - 0.13 * i) * HH + (1 - armK) * 0.3 * W, 0.34 * W, 0.11 * W, u, rad(4 - 3 * i));
  p.rot = headRot;
  // ---- the mouth: a bar clenched across it (in the head's frame, so it rides the head pops + tilts)
  if (mouthK >= 0) { const k = clamp(mouthK), j = mouthJ ?? 0, L = 40 * u * (0.5 + 0.5 * cosT), cx = x + (1 - k) * 70 * u, cy = y + 6 * u + 3 * u * j, open = 1 - clamp((k - 0.7) / 0.3);
    p.ell(cx, cy + 15 * u, L * 0.85, 4 * u, "rgba(90,60,50,0.22)", 0); // its shadow on the chin
    bar(p, cx, cy, L, 12 * u, u, rad(2 * j));
    const lip = (1 + 0.25 * open) * u, cheek = 1 + 0.15 * Math.abs(j) + 0.2 * k;
    // teeth biting it: an upper row on its top face, a lower row under its front face (the jaw drops while it slides in, then clamps)
    p.poly([[x - 11 * u, cy - 9 * u - 4 * u * open], [x + 11 * u, cy - 9 * u - 4 * u * open], [x + 10 * u, cy - 3 * u], [x - 10 * u, cy - 3 * u]], TEETH, 1.4 * u);
    p.poly([[x - 10 * u, cy + 12 * u], [x + 10 * u, cy + 12 * u], [x + 9 * u, cy + 17 * u + 5 * u * open], [x - 9 * u, cy + 17 * u + 5 * u * open]], TEETH, 1.4 * u);
    for (const d of [-5, 0, 5]) { p.line([[x + d * u, cy - 9 * u - 4 * u * open], [x + d * u, cy - 3 * u]], "#5a4a50", 0.9 * u, false); p.line([[x + d * u, cy + 12 * u], [x + d * u, cy + 17 * u + 5 * u * open]], "#5a4a50", 0.9 * u, false); }
    // the lips stretched round it + the cheeks puffed out either side
    p.stroke([[x - 17 * u, cy - 3 * u], [x - 8 * u, cy - 12 * u - 5 * u * open], [x + 8 * u, cy - 12 * u - 5 * u * open], [x + 17 * u, cy - 3 * u]], 2.4 * lip);
    p.stroke([[x - 16 * u, cy + 12 * u], [x, cy + 20 * u + 6 * u * open], [x + 16 * u, cy + 12 * u]], 2.4 * lip);
    for (const s of [-1, 1]) p.arc(x + s * 27 * u, cy + 1 * u, 5 * u * cheek, 9 * u * cheek, s > 0 ? -70 : 110, s > 0 ? 70 : 250, 1.8 * u); }
};
/** the hook on (call before the heist's cards are drawn; it does nothing for a card without the GOLD_TAG gface) */
export const useGoldFace = () => setFace3D(goldFace);
