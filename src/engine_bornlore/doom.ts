// DOOM LONG-FORM BODY (2026-12-03): the body + legs of the Doom study (niko-cartoon/skill-doom/references/STYLE.md §5)
// under our head3d heads. A flat 2D card with NO outlines (colour against colour + one darker same-hue tone), ~2.85 heads
// tall, boxy torso no wider than the head, straight knee-less tube legs, flat V-splayed oval shoes, thin rubber-hose arms,
// big 4-finger mittens. 600 x 1000 design units, soles at y = 975 (1000 units = 2.16 m: the figure stands ~1.75 m).
import * as THREE from "three";
import type { Outfit } from "./toon";
import { Pen, mul, mix } from "./toon";
import { renderHead, faceOf } from "./head3d";
import { tier, light2D, blob, tmp, type Stage, type CamInfo } from "./act";

export const DOOM_HH = 284; // head height in design units (2.85 heads = 810 units = 1.75 m)
const NECK = 0.16; // head3d neck shown between chin and collar, in heads
/** hand centre in HEADS from the shoulder (x + = out to that arm's side, y + = down); bend = elbow bow in heads (+ = outward) */
export type DArm = { h: [number, number]; bend?: number; open?: boolean; prop?: "bottle" | "case"; propRot?: number };
export const ARM_REST: DArm = { h: [0.1, 0.98], bend: 0.06 };
export type DoomOpts = {
  expr?: string; talk?: number; blink?: number; look?: number; browUp?: number;
  /** head + body turn in degrees (+ = toward screen right) */
  turn?: number; light?: number; arms?: { l: DArm; r: DArm };
  /** body bob in heads (+ = down), head tilt in degrees */
  bob?: number; headTilt?: number; seed?: number;
  /** back view (STYLE §2: withheld face), seated doll posture (§5: no thighs, shins hang), walk step -1..1 (+ = right foot up) */
  back?: boolean; sit?: boolean; step?: number;
};
/** one darker tone of the same hue (a touch cooler), never black */
const dark = (c: string, k = 0.74) => mul(c, [k, k, k * 1.06]);

type Img = HTMLCanvasElement | OffscreenCanvas;
const HEADS = new Map<string, Img>();
const headImg = (model: string, turn: number, S: number, light: number, face: ReturnType<typeof faceOf>): Img => {
  const key = `${model}|${turn.toFixed(1)}|${light.toFixed(2)}|${S}|${JSON.stringify(face)}`;
  let c = HEADS.get(key);
  if (!c) {
    const img = renderHead({ turn, elev: 0, S, light: [Math.cos(light), -Math.sin(light), 0.9], ss: 2, model, face, neck: -0.5 - NECK - 0.12 });
    c = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(img.w, img.h) : Object.assign(document.createElement("canvas"), { width: img.w, height: img.h });
    (c.getContext("2d") as CanvasRenderingContext2D).putImageData(new ImageData(img.data as Uint8ClampedArray<ArrayBuffer>, img.w, img.h), 0, 0);
    if (HEADS.size > 400) HEADS.delete(HEADS.keys().next().value!);
    HEADS.set(key, c);
  }
  return c;
};

const ell = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot: number, fill: string) => {
  g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill();
};

export const doomFront = (p: Pen, o: Outfit, op: DoomOpts) => {
  const g = p.g, HH = DOOM_HH, cx = 300, sole = 975, light = op.light ?? -2.36, turn = op.turn ?? 0, seed = op.seed ?? 1;
  const litR = Math.cos(light) > 0, sh = litR ? -1 : 1; // sh = the shadow side (screen x sign)
  const off = Math.sin((turn * Math.PI) / 180) * 0.09 * HH; // the front slides toward the turn
  const step = op.step ?? 0, bob = ((op.bob ?? 0) - 0.05 * Math.abs(step)) * HH, crotch = sole - (op.sit ? 0.55 : 0.8) * HH + bob, top = crotch - 0.93 * HH, hem = crotch + 0.08 * HH;
  const hc = top - NECK * HH - 0.5 * HH;
  const back = !!op.back, outer = o.suit ?? o.jacket, inner = o.suit && !back ? o.vest ?? o.jacket : null, pants = o.pants, shoe = o.boots, skin = o.hand ?? o.skin ?? "#e0b090";
  const tilt = (((seed * 37) % 5) - 2) * 0.004; // shoulders a hair off level (study §8: one shoulder up)

  // ---- legs: straight knee-less tubes, a clear gap, one darker strip on the shadow side ----
  const lw = 0.21 * HH, lx = 0.155 * HH;
  for (const s of [-1, 1]) {
    const x = cx + s * lx, y0 = crotch - 0.12 * HH, y1 = sole - 0.04 * HH - Math.max(0, s * step) * 0.07 * HH;
    g.fillStyle = pants; g.beginPath(); g.roundRect(x - lw / 2, y0, lw, y1 - y0, lw * 0.3); g.fill();
    g.fillStyle = dark(pants); g.beginPath(); g.roundRect(sh > 0 ? x + lw * 0.18 : x - lw / 2, y0, lw * 0.32, y1 - y0, lw * 0.15); g.fill();
  }
  // ---- shoes: dark flat ovals, toes splayed out in a V, one a little lower ----
  for (const s of [-1, 1]) {
    const low = (s === (seed % 2 ? 1 : -1) ? 0.025 * HH : 0) - Math.max(0, s * step) * 0.07 * HH;
    ell(g, cx + s * (lx + 0.08 * HH), sole - 0.055 * HH + low, 0.2 * HH, 0.07 * HH, s * 0.2, shoe);
    ell(g, cx + s * (lx + 0.06 * HH), sole - 0.08 * HH + low, 0.12 * HH, 0.025 * HH, s * 0.2, mix(shoe, "#ffffff", 0.14)); // the toe's light edge
  }

  // ---- torso: boxy tapered block, rounded shoulders, flat colour + a soft darker side ----
  g.save(); g.translate(cx, top); g.rotate(tilt); g.translate(-cx, -top);
  const sw = 0.35 * HH, hw = o.suit ? 0.41 * HH : 0.37 * HH;
  const torso = new Path2D();
  torso.moveTo(cx - sw * 0.62, top); torso.lineTo(cx + sw * 0.62, top);
  torso.quadraticCurveTo(cx + sw, top, cx + sw, top + 0.2 * HH); torso.lineTo(cx + hw, hem);
  torso.quadraticCurveTo(cx, hem + 0.03 * HH, cx - hw, hem); torso.lineTo(cx - sw, top + 0.2 * HH);
  torso.quadraticCurveTo(cx - sw, top, cx - sw * 0.62, top); torso.closePath();
  const gr = g.createLinearGradient(cx - sh * hw, 0, cx + sh * hw, 0);
  gr.addColorStop(0, outer); gr.addColorStop(0.55, outer); gr.addColorStop(0.78, dark(outer)); gr.addColorStop(1, dark(outer));
  g.fillStyle = gr; g.fill(torso);
  g.save(); g.clip(torso);
  if (inner) { // open coat: the shirt down the middle, lapel edges as painted lines
    const a = 0.1 * HH, b = 0.14 * HH;
    g.fillStyle = inner; g.beginPath(); g.moveTo(cx + off - a, top - 2); g.lineTo(cx + off + a, top - 2); g.lineTo(cx + off + b, hem + 8); g.lineTo(cx + off - b, hem + 8); g.closePath(); g.fill();
    g.strokeStyle = dark(outer, 0.6); g.lineWidth = 0.018 * HH;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + off + s * a, top); g.lineTo(cx + off + s * b, hem); g.stroke(); }
  } else if (!back) { // closed top: a zip line + a lighter stripe down each side (tracksuit)
    g.strokeStyle = dark(outer, 0.55); g.lineWidth = 0.014 * HH; g.beginPath(); g.moveTo(cx + off, top + 0.08 * HH); g.lineTo(cx + off * 1.2, hem); g.stroke();
    g.strokeStyle = mix(outer, "#f2efe6", 0.85); g.lineWidth = 0.035 * HH;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * sw * 0.9, top + 0.12 * HH); g.lineTo(cx + s * hw * 0.93, hem); g.stroke(); }
  }
  // 1-2 thin interior folds, hand-placed (different lengths)
  g.strokeStyle = dark(outer, 0.66); g.lineWidth = 0.012 * HH; g.lineCap = "round";
  g.beginPath(); g.moveTo(cx - 0.24 * HH, hem - 0.3 * HH); g.quadraticCurveTo(cx - 0.2 * HH, hem - 0.18 * HH, cx - 0.23 * HH, hem - 0.06 * HH); g.stroke();
  g.beginPath(); g.moveTo(cx + 0.2 * HH, hem - 0.2 * HH); g.quadraticCurveTo(cx + 0.24 * HH, hem - 0.12 * HH, cx + 0.22 * HH, hem - 0.04 * HH); g.stroke();
  g.restore(); g.restore();

  // ---- head (our head3d, its own neck) + collar ----
  const K = Math.hypot(g.getTransform().a, g.getTransform().b), S = Math.max(24, Math.round(HH * K));
  const face = faceOf(op.expr ?? "neutral", op.talk ?? -1, op.blink ?? 0, op.look ?? 0, op.browUp ?? 0);
  const hi = headImg(o.head3d ?? "niko", back ? 180 + turn : turn, S, light, face);
  g.save(); g.translate(cx + off * 0.6, hc); g.rotate(((op.headTilt ?? 0) * Math.PI) / 180);
  g.drawImage(hi as CanvasImageSource, -(hi.width / 2 / S) * HH, -0.6 * HH, (hi.width / S) * HH, (hi.height / S) * HH);
  g.restore();
  const cc = o.turtle ? o.jacket : inner ?? outer;
  // the collar: a soft rolled band over the neck's foot (one lighter tone, no dark hole)
  g.fillStyle = mix(cc, "#ffffff", 0.1); g.beginPath(); g.roundRect(cx + off * 0.7 - 0.17 * HH, top - 0.06 * HH, 0.34 * HH, 0.12 * HH, 0.06 * HH); g.fill();
  if (o.suit && !back) for (const s of [-1, 1]) { // coat collar points
    g.fillStyle = s === sh ? dark(outer) : outer; g.beginPath();
    g.moveTo(cx + off + s * 0.08 * HH, top - 0.04 * HH); g.lineTo(cx + off + s * 0.24 * HH, top + 0.02 * HH); g.lineTo(cx + off + s * 0.11 * HH, top + 0.17 * HH); g.closePath(); g.fill();
  }

  // ---- arms: thin rubber-hose tubes in the sleeve colour, big mittens ----
  const arms = op.arms ?? { l: ARM_REST, r: ARM_REST };
  for (const [s, a] of [[-1, arms.l], [1, arms.r]] as const) {
    const sx = cx + s * 0.3 * HH, sy = top + 0.1 * HH + s * tilt * HH;
    const hx = sx + s * a.h[0] * HH, hy = sy + a.h[1] * HH;
    const mx = (sx + hx) / 2, my = (sy + hy) / 2, dx = hx - sx, dy = hy - sy, L = Math.hypot(dx, dy) || 1;
    const bend = (a.bend ?? 0.06) * HH; // perpendicular, toward that arm's outside
    const nx = (-dy / L) * s, ny = (dx / L) * s, px = nx * Math.sign(nx * s || 1), py = ny * Math.sign(nx * s || 1);
    const ex = mx + px * bend, ey = my + py * bend;
    g.lineCap = "round"; g.lineJoin = "round";
    g.strokeStyle = s === sh ? dark(outer) : outer; g.lineWidth = 0.16 * HH;
    g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(ex, ey, hx, hy); g.stroke();
    // the mitten: palm along the forearm, thumb on the inside, fingers split only when open
    const fa = Math.atan2(hy - ey, hx - ex);
    if (a.prop === "bottle") { // clear glass: pale body + darker same-hue side + two white slashes (STYLE §4), the mitten grips over it
      g.save(); g.translate(hx, hy); g.rotate(((a.propRot ?? 0) * Math.PI) / 180);
      const bw = 0.13 * HH, bh = 0.36 * HH, glass = "#d6e8e6";
      g.fillStyle = glass; g.beginPath(); g.roundRect(-bw / 2, -bh * 0.55, bw, bh, bw * 0.3); g.fill();
      g.beginPath(); g.roundRect(-bw * 0.2, -bh * 0.55 - 0.15 * HH, bw * 0.4, 0.18 * HH, 3); g.fill();
      g.fillStyle = dark(glass, 0.82); g.fillRect(bw * 0.12, -bh * 0.45, bw * 0.3, bh * 0.85);
      g.fillStyle = "#c8443a"; g.fillRect(-bw / 2, -bh * 0.12, bw, bh * 0.22); // the label
      g.strokeStyle = "#ffffff"; g.lineWidth = 0.014 * HH; g.lineCap = "round";
      g.beginPath(); g.moveTo(-bw * 0.28, -bh * 0.42); g.lineTo(-bw * 0.28, -bh * 0.2); g.moveTo(-bw * 0.12, -bh * 0.44); g.lineTo(-bw * 0.12, -bh * 0.34); g.stroke();
      g.restore();
    }
    if (a.prop === "case") { // a battered suitcase hanging from the hand: flat brown block, darker side, two straps, a handle
      const w = 0.62 * HH, h = 0.44 * HH, y0 = hy + 0.06 * HH, c = "#8a5a36";
      g.fillStyle = c; g.beginPath(); g.roundRect(hx - w / 2, y0, w, h, 0.05 * HH); g.fill();
      g.fillStyle = dark(c); g.fillRect(hx + sh * w * 0.2 - (sh > 0 ? 0 : w * 0.3), y0 + 4, w * 0.3, h - 8);
      g.fillStyle = "#5a3a22"; for (const k of [-0.28, 0.28]) g.fillRect(hx + k * w - 0.02 * HH, y0, 0.04 * HH, h);
      g.strokeStyle = "#4a2e1a"; g.lineWidth = 0.03 * HH; g.beginPath(); g.moveTo(hx - 0.1 * HH, y0); g.quadraticCurveTo(hx, y0 - 0.1 * HH, hx + 0.1 * HH, y0); g.stroke();
    }
    g.save(); g.translate(hx, hy); g.rotate(fa - Math.PI / 2);
    if (a.open) {
      for (let i = 0; i < 4; i++) { const ang = (i - 1.5) * 0.22; g.save(); g.rotate(ang); ell(g, 0, 0.17 * HH, 0.034 * HH, 0.085 * HH, 0, skin); g.restore(); }
      ell(g, 0, 0.06 * HH, 0.11 * HH, 0.1 * HH, 0, skin);
    } else ell(g, 0, 0.08 * HH, 0.11 * HH, 0.14 * HH, 0, skin);
    ell(g, -s * 0.1 * HH, 0.05 * HH, 0.04 * HH, 0.075 * HH, -s * 0.6, mix(skin, "#000000", 0.08)); // thumb
    ell(g, sh * 0.04 * HH, 0.1 * HH, 0.05 * HH, 0.09 * HH, 0, dark(skin, 0.9)); // one soft darker side
    g.restore();
  }
};

/** a Doom-style person on the stage: the card + its soft contact pool (the world's lighting decides the side tone) */
export const doomPut = (out: Stage, cam: CamInfo, o: Outfit, okey: string, x: number, y: number, z: number, op: DoomOpts) => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z));
  const [w, h, k] = tier(d), light = light2D(cam, false), o2: DoomOpts = { ...op, light };
  out.places.push({ key: `D|${okey}|${JSON.stringify(o2)}`, x, y, z, draw: (p) => doomFront(p, o, o2), size: [w, h, k] });
  blob(out, x, y, z);
};

/** Doom blink (STYLE §6): 2 half / 2 shut / 2 half from each start frame; 0 open .. 1 shut */
export const doomBlink = (f: number, starts: number[]) => {
  for (const s of starts) { const u = f - s; if (u >= 0 && u < 6) return u < 2 || u >= 4 ? 0.55 : 1; }
  return 0;
};
/** people on twos (STYLE §7): the frame a character is drawn at */
export const twos = (f: number) => f - (f % 2);
export type { THREE };
