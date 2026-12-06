// Edison vs Tesla, take K (storyboard v2 card K + the user's note: "a room modern time where a person is playing with the
// candle flame add real physics to the candle flame with dynamic camera movements here"), f1670-1798, built 2026-11-13.
// VO: "Ever@1672 swipe@1676 a finger@1692 through a candle@1711 flame@1718? Go@1727 fast@1738 enough@1750, and it never@1769
// burns@1779 you@1789-1794."
// The take: a low macro lens at the candle that orbits and follows his finger through each swipe, then rises to his face for
// "never burns you". The guy (MINE: a young modern guy in a tee) swipes on "swipe", much faster on "fast", then holds his
// finger up beside his face, unburnt, eyebrows up, grin.
// Flame physics: a buoyant flicker; the flame bends away from the finger (lean follows the finger's velocity through a damped
// spring), tears in its wake (the tip pinches off and floats up, fading), recovers over ~10 f; a smoke curl after each pass.
// REWORK 2026-11-13 (VideoHub notes 11-14): a medium lens (he sits whole behind the desk, the candle in front of his right
// hand at his own depth) instead of the macro; the flame sits ON the wick; more action: a slow swipe, a fast one, then a
// rapid back-and-forth through the flame (it whips side to side, tears, smokes) with speed lines on the fast passes, then
// the unburnt finger held up by his grin on "burns you".
import type { V3 } from "../../engine/math";
import { smooth } from "../../engine/math";
import { put, toCard, Stage, CamInfo, FxPlace } from "../../engine/act";
import { A, mir } from "../../engine/arms";
import { Outfit, SKINS, ArmPose } from "../../engine/toon";
import { mr, CANDLE, FLAME_BASE, GUY_AT } from "./modern";

const ss = (f: number, a: number, b: number) => smooth((f - a) / (b - a));
const K = (f: number, pos: V3, look: V3, fov: number) => ({ f, pos, look, fov });

export const K0 = 1670, SWIPE1 = 1676, SWIPE2 = 1738, NEVER = 1769, K1 = 1798, ZIG0 = 1752, ZIG1 = 1782, SHOW = 1784;
export const MODERN_GUY: Outfit = { pud: true, jacket: "#e8613a", tee: true, pants: "#3a5a8a", boots: "#f4f4f0", hat: "hair", hair: "#2e2119", backHair: "#2e2119", skin: SKINS[1] };
const FLAME: V3 = mr(CANDLE[0], FLAME_BASE + 0.06, CANDLE[1]);
/** the fingertip's offset from the flame (metres along the lens's right, height): swipes left -> right through it */
// verifier r2: his pointing (right) hand is on screen LEFT, so swipes run left -> right (r1 order); the r1 crossing at 1732 came
// from the wide orbit, now kept within -0.06 .. 0.16
const fingerOff = (f: number): [number, number] => {
  const sw = (a: number, n: number) => ss(f, a, a + n);
  // user follow-up: the screen-right hand works from the OUTSIDE (right of the flame) inward, stopping 0.14 m past it, so it
  // never crosses his torso; it goes back over the top of the flame, never slowly through it
  // verifier r2: the r1 path swung the hand 0.2 m past the flame at shoulder height (a long straight tube of an arm); now it
  // stays within ~0.1 m of the flame and the returns hop just over its tip
  if (f < SWIPE1 - 6) return [0.2 - 0.08 * ss(f, K0 - 4, SWIPE1 - 6), -0.06];   // up from his lap, right of the flame
  if (f < SWIPE1 + 10) return [0.11 - 0.21 * sw(SWIPE1 - 2, 9), -0.01];         // swipe 1 (~0.7 m/s through the flame)
  if (f < SWIPE2 - 8) return [-0.1 + 0.21 * ss(f, 1700, 1726), 0.02 + 0.07 * Math.sin(((f - 1700) / 26) * Math.PI)]; // back over the top
  if (f < SWIPE2 + 6) return [0.11 - 0.21 * sw(SWIPE2 - 1, 3), -0.01];          // swipe 2: 3 f, ~2 m/s
  if (f < ZIG0) return [-0.1 + 0.21 * ss(f, SWIPE2 + 6, ZIG0), -0.01 + 0.08 * Math.sin(Math.PI * ss(f, SWIPE2 + 6, ZIG0))]; // back over the top
  if (f < ZIG1) return [0.01 + 0.1 * Math.cos((Math.PI * (f - ZIG0)) / 5), -0.01]; // "and it never": rapid passes, 6 cuts
  return [0.11, -0.01];
};
/** finger speed across the flame (m/f, + = moving screen right) */
const fingerV = (f: number) => fingerOff(f + 0.5)[0] - fingerOff(f - 0.5)[0];
/** the flame's lean (-1..1, + = toward screen right): a damped spring driven by the finger's wake when it is close */
export const flameLean = (f: number) => {
  let x = 0, v = 0;
  for (let g = K0 - 10; g <= f; g++) {
    const [dx, dy] = fingerOff(g), near = Math.exp(-((dx / 0.07) ** 2) - ((dy / 0.06) ** 2)), push = fingerV(g) * near * 26;
    v += -0.32 * x - 0.22 * v + push; x += v;
  }
  return Math.max(-1.2, Math.min(1.2, x));
};
/** the torn-off tips: born each time the finger cuts the flame (a crossing at speed), float up + downwind and fade */
const TEARS = (() => { const out: number[] = []; for (let g = K0; g < K1; g++) { const a = fingerOff(g)[0], b = fingerOff(g + 1)[0]; if (a * b <= 0 && Math.abs(b - a) > 0.015 && Math.abs(fingerOff(g)[1]) < 0.05) out.push(g + 1); } return out; })();

// ---------------- the guy ----------------
const grip = (cam: CamInfo, at: V3, w: V3, hold: ArmPose["hold"]): ArmPose => ({ e: [0, 0], h: toCard(cam, at, w), abs: true, len: 1.25, natural: true, hold, front: true });
export const stageK = (out: Stage, cam: CamInfo, f: number, t: number) => {
  const P: V3 = mr(GUY_AT[0], 0, GUY_AT[1]), R = cam.right, rl = Math.hypot(R.x, R.z) || 1, rx = R.x / rl, rz = R.z / rl;
  // his card is drawn at the candle's depth (pulled toward the lens, the same picture) so his finger passes through the flame;
  // the fingertip is the point on his card plane that the lens sees over the flame (or beside his face at the end)
  const L = cam.pos, dP = Math.hypot(P[0] - L.x, P[2] - L.z), dF = Math.hypot(FLAME[0] - L.x, FLAME[2] - L.z);
  const pull = Math.max(0, dP - dF - 0.06);
  const [ox, oy] = fingerOff(f), tip: V3 = [FLAME[0] + rx * ox, FLAME[1] + oy, FLAME[2] + rz * ox];
  const s = dP / Math.max(0.3, dF), onCard: V3 = [L.x + (tip[0] - L.x) * s, L.y + (tip[1] - L.y) * s, L.z + (tip[2] - L.z) * s];
  const up = ss(f, SHOW, SHOW + 7), face: V3 = [P[0] + rx * 0.46, 1.38, P[2] + rz * 0.46] // beside his head, clear of it (r1 0.27 hid the finger behind the head);
  const w: V3 = [onCard[0] + (face[0] - onCard[0]) * up, onCard[1] + (face[1] - onCard[1]) * up, onCard[2] + (face[2] - onCard[2]) * up];
  const expr = f < SWIPE1 + 10 ? "smug" : f < SWIPE2 - 4 ? "grin" : f < ZIG0 ? "smug" : "grin";
  put(out, cam, t, MODERN_GUY, "modernGuy", 40, P[0], 0, P[2], {
    expr, swaps: [(SWIPE1 + 10) / 30, (SWIPE2 - 4) / 30, ZIG0 / 30], mode: "sit", seat: 0.98, chair: 1, pull,
    arms: { l: grip(cam, P, w, "point"), r: mir(A([-0.36, 0.5], [-0.15, 0.95], "palm")) }, // the screen-right hand swipes (the candle is on that side)
    browUp: f >= NEVER - 4 ? 5 : undefined, headTilt: f >= SHOW ? 4 * Math.sin((f - SHOW) * 0.12) : f >= ZIG0 ? 2 * Math.sin(f * 0.9) : 0,
    tilt: f >= ZIG0 && f < ZIG1 ? 2.5 * Math.sin((Math.PI * (f - ZIG0)) / 5) : undefined, // his shoulders go with the passes
    look: f < SHOW ? 0 : undefined, // eyes on the flame, then on us
  }, [0, 1]);
};

// ---------------- the flame + its smoke ----------------
export const flameK = (f: number): FxPlace[] => {
  const out: FxPlace[] = [];
  const lean = flameLean(f), q = Math.round(lean * 10) / 10, fl = Math.floor(f / 2) % 4;
  // the tip is pinched shorter just after a cut, regrowing over ~10 f
  const cut = TEARS.reduce((m, a) => (f >= a && f < a + 12 ? Math.max(m, 1 - (f - a) / 12) : m), 0), cq = Math.round(cut * 6) / 6;
  out.push({ key: `kflame|${q}|${fl}|${cq}`, cw: 160, ch: 256, soft: true, draw: (p) => {
    const g = p.g, w = [1, 0.9, 1.08, 0.95][fl], hgt = 1 - 0.45 * cq;
    for (const [c, sc] of [["rgba(255,110,30,0.85)", 1], ["rgba(255,196,70,0.95)", 0.68], ["rgba(255,250,215,1)", 0.34]] as const) {
      const top = 250 - 230 * sc * hgt * (0.92 + 0.08 * w), tx = 80 + q * 60 * sc;
      g.fillStyle = c; g.beginPath(); g.moveTo(80, 252);
      g.bezierCurveTo(80 - 58 * sc * w, 225, 80 - 36 * sc + q * 25, 120, tx, top);
      g.bezierCurveTo(80 + 36 * sc + q * 25, 120, 80 + 58 * sc * w, 225, 80, 252); g.fill();
    }
    g.fillStyle = "rgba(70,110,255,0.55)"; g.beginPath(); g.ellipse(80, 244, 16, 9, 0, 0, Math.PI * 2); g.fill(); // the blue root
  }, x: FLAME[0], y: FLAME[1] - 0.004, z: FLAME[2], w: 0.075, h: 0.12 }); // note 11: the blue root sits on the wick (r1 floated ~3 cm above it)
  // speed lines behind the finger on the fast passes (no lines on the slow first swipe)
  const v = fingerV(f), sp = Math.min(1, Math.max(0, (Math.abs(v) - 0.035) / 0.06));
  if (sp > 0) { const qs = Math.round(sp * 4), dir = v > 0 ? 1 : -1;
    out.push({ key: `kspeed|${qs}|${dir}`, cw: 256, ch: 64, soft: true, draw: (p) => {
      for (const [y, l] of [[18, 0.9], [32, 1], [46, 0.75]] as const) { const gr = p.g.createLinearGradient(dir > 0 ? 0 : 256, 0, dir > 0 ? 256 : 0, 0); gr.addColorStop(0, "rgba(255,250,235,0)"); gr.addColorStop(1, `rgba(255,250,235,${(0.75 * qs / 4).toFixed(2)})`); p.g.strokeStyle = gr; p.g.lineWidth = 5; p.g.beginPath(); p.g.moveTo(128 - 120 * l, y); p.g.lineTo(128 + 120 * l, y); p.g.stroke(); }
    }, x: FLAME[0], y: FLAME[1] + 0.02, z: FLAME[2], w: 0.42, h: 0.1 }); }
  // the torn tips + smoke curls after each pass
  TEARS.forEach((a, i) => {
    const g = f - a; if (g < 0) return;
    if (g < 9) { const k = g / 9; out.push({ key: `ktear|${i}|${Math.round(k * 6)}`, cw: 64, ch: 64, soft: true, draw: (p) => { p.g.fillStyle = `rgba(255,190,70,${(0.9 * (1 - k)).toFixed(2)})`; p.g.beginPath(); p.g.ellipse(32, 32, 14, 20, 0, 0, Math.PI * 2); p.g.fill(); }, x: FLAME[0] + 0.04 * (1 + g * 0.3), y: FLAME[1] + 0.07 + 0.015 * g, z: FLAME[2], w: 0.03 * (1 - 0.5 * k), h: 0.03 * (1 - 0.5 * k) }); }
    for (let s = 0; s < 3; s++) { const h = g - 2 - 3 * s; if (h < 0 || h >= 30) continue; const k = h / 30;
      out.push({ key: `ksmoke|${i}|${s}|${Math.round(k * 10)}`, cw: 128, ch: 128, draw: (p) => { p.g.strokeStyle = `rgba(150,146,160,${(0.55 * (1 - k)).toFixed(2)})`; p.g.lineWidth = 7; p.g.beginPath(); for (let y = 0; y <= 1.0; y += 0.1) { const x = 64 + 22 * Math.sin(y * 6 + s + k * 4); y ? p.g.lineTo(x, 120 - y * 110) : p.g.moveTo(x, 120); } p.g.stroke(); },
        x: FLAME[0] + 0.02 * s, y: FLAME[1] + 0.12 + 0.12 * k, z: FLAME[2], w: 0.1 + 0.08 * k, h: 0.1 + 0.08 * k }); }
  });
  return out;
};
/** the candle's light: a flicker, dipping on each cut */
export const candleK = (f: number) => {
  const cut = TEARS.reduce((m, a) => (f >= a && f < a + 8 ? Math.max(m, 1 - (f - a) / 8) : m), 0);
  return (1 + 0.12 * Math.sin(f * 1.9) + 0.07 * Math.sin(f * 3.7)) * (1 - 0.45 * cut);
};

// ---------------- the camera (shot 12) ----------------
const C = FLAME;
export const K_KEYS = [
  // user 2026-11-13 ("weird camera motions"): ONE continuous move instead of the in/out/in/out swings: a slow arc from his
  // front-left across to his front-right, dipping toward the candle for the fast passes, then rising to his grin. Never
  // nearer than ~2.4 m (user: "too much zoomed in")
  K(1662, mr(-1.15, 1.68, 2.45), mr(0.1, 1.22, -0.3), 50),   // verifier r2: higher + level (the desk filled the bottom 45 %)
  K(1700, mr(-0.75, 1.55, 2.3), mr(0.12, 1.2, -0.28), 49),   // swipe 1: the flame bends, tears, smokes
  K(1740, mr(-0.1, 1.42, 2.15), mr(0.16, 1.17, -0.25), 48),   // low + square on for the fast swipe @1738
  K(1772, mr(0.5, 1.45, 2.15), mr(0.14, 1.2, -0.28), 48),   // on round through the rapid passes
  K(1802, mr(0.8, 1.58, 2.1), mr(0.1, 1.3, -0.4), 47),      // rising to his grin + the finger held up
];
