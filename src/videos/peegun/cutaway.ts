// The cut-away jacket for s18-s20: the water jacket in 6 pieces along the barrel (bottom half open at the top, a top half
// that lifts off), the thin barrel inside, the water round it. Each piece hangs on the one before, so the barrel can
// sag like a candle (bend), heat up (heat 0 grey -> purple -> orange -> yellow) and the water can drain (level 1 -> 0).
// Lives at the gun's jacket; the real gun's jacket parts are hidden while it shows (hideJacket).
import * as THREE from "three";
import type { Gun } from "./world";
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

const N = 6, LEN = 0.85 / N, R = 0.1;
export type Cut = { g: THREE.Group; segs: THREE.Group[]; lids: THREE.Mesh[]; water: THREE.Mesh[]; tops: THREE.Mesh[]; bubbles: THREE.Mesh[]; barrel: THREE.MeshLambertMaterial };
/** the water's top seen from above: pale cyan with white wave lines and a light glint, so it reads as water at a glance */
let waveTex: THREE.CanvasTexture | null = null;
const waves = () => {
  if (waveTex) return waveTex;
  const c = document.createElement("canvas"); c.width = 128; c.height = 256; const x = c.getContext("2d")!;
  x.fillStyle = "#8fdcff"; x.fillRect(0, 0, 128, 256);
  x.strokeStyle = "#f4fdff"; x.lineWidth = 6; x.lineCap = "round";
  for (let r = 0; r < 6; r++) { const y0 = 20 + r * 42, dx = (r % 2) * 24; x.beginPath(); x.moveTo(14 + dx, y0); x.quadraticCurveTo(34 + dx, y0 - 12, 54 + dx, y0); x.quadraticCurveTo(74 + dx, y0 + 12, 94 + dx, y0); x.stroke(); }
  waveTex = new THREE.CanvasTexture(c); waveTex.colorSpace = THREE.SRGBColorSpace; waveTex.wrapT = THREE.RepeatWrapping; return waveTex;
};
export const makeCut = (name: string): Cut => {
  const g = new THREE.Group(); g.name = name;
  const steel = new THREE.MeshLambertMaterial({ color: "#8f9b8c", side: THREE.DoubleSide }), inner = new THREE.MeshLambertMaterial({ color: "#596055", side: THREE.BackSide });
  const water = new THREE.MeshLambertMaterial({ color: "#36b4ff", emissive: "#0c3a66", transparent: true, opacity: 0.62, depthWrite: false }), barrel = new THREE.MeshLambertMaterial({ color: "#5c625e", emissive: "#000000" });
  const segs: THREE.Group[] = [], lids: THREE.Mesh[] = [], waters: THREE.Mesh[] = [], tops: THREE.Mesh[] = [], bubbles: THREE.Mesh[] = [];
  const topMat = new THREE.MeshBasicMaterial({ map: waves(), transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
  const bubMat = new THREE.MeshBasicMaterial({ color: "#f2fbff", transparent: true, opacity: 0.9 });
  let parent: THREE.Object3D = g;
  for (let i = 0; i < N; i++) {
    const s = new THREE.Group(); s.name = name + "_seg"; s.position.z = i ? -LEN : 0; parent.add(s); segs.push(s); parent = s;
    const half = (top: boolean) => new THREE.CylinderGeometry(R, R, LEN, 20, 1, true, top ? Math.PI / 2 : -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(0, 0, -LEN / 2);
    const bot = new THREE.Mesh(half(false), steel); bot.name = name + "_jacket"; s.add(bot);
    const bin = new THREE.Mesh(half(false), inner); bin.scale.setScalar(0.97); s.add(bin);
    const lid = new THREE.Mesh(half(true), steel); lid.name = name + "_lid"; s.add(lid); lids.push(lid);
    // the water: a round body that fills the jacket from the bottom (scaled to the level), its top a wavy pale surface
    const w = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.95, R * 0.95, LEN * 1.01, 20, 1, false).rotateX(Math.PI / 2).translate(0, 0, -LEN / 2), water); w.name = name + "_water"; w.renderOrder = 3; s.add(w); waters.push(w);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(1, LEN * 1.01).rotateX(-Math.PI / 2).translate(0, 0, -LEN / 2), topMat); top.name = name + "_watertop"; top.renderOrder = 4; s.add(top); tops.push(top);
    for (let k = 0; k < 3; k++) { const bb = new THREE.Mesh(new THREE.SphereGeometry(0.009 + 0.004 * k, 8, 6), bubMat); bb.name = name + "_bubble"; bb.renderOrder = 5; s.add(bb); bubbles.push(bb); }
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, LEN * 1.02, 10).rotateX(Math.PI / 2).translate(0, 0, -LEN / 2), barrel); b.name = name + "_barrel"; s.add(b);
    if (i === N - 1) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.075, 0.16, 12).rotateX(Math.PI / 2).translate(0, 0, -LEN - 0.08), new THREE.MeshLambertMaterial({ color: "#3d4440" })); m.name = name + "_muzzle"; s.add(m); }
  }
  return { g, segs, lids, water: waters, tops, bubbles, barrel };
};
const HEAT = ["#5c625e", "#7a4a9a", "#e0702a", "#ffd84a"].map((c) => new THREE.Color(c));
/** lid 0 = open (lifted off and gone), 1 = shut; level 0..1 water; heat 0..3; bend 0..1 (muzzle down onto the bags); t = frame (bubbles, waves) */
export const poseCut = (c: Cut, o: { lid: number; level: number; heat: number; bend: number; ripple?: number; t?: number }) => {
  c.lids.forEach((l) => { l.visible = o.lid > 0.02; l.position.y = 0.35 * (1 - o.lid); });
  const lv = Math.max(0, Math.min(1, o.level)), t = o.t ?? 0, rip = o.ripple ?? 0;
  // a round body squashed down to the level: its top sits at y = R (2 lv - 1), it never pokes out of the jacket
  c.water.forEach((w, i) => { w.visible = lv > 0.01; const hy = Math.max(0.001, lv * (1 + 0.04 * Math.sin(rip + i * 1.3))); w.scale.set(1, hy, 1); w.position.y = -R * 0.95 * (1 - hy); });
  c.tops.forEach((tp, i) => {
    const y = R * 0.95 * (2 * lv - 1); tp.visible = lv > 0.03; tp.position.y = y + 0.004 + 0.003 * Math.sin(rip + t * 0.25 + i);
    tp.scale.x = 2 * R * 0.95 * Math.sqrt(Math.max(0, 1 - (2 * lv - 1) ** 2)) + 0.001; // the surface is as wide as the jacket at that height
    ((tp.material as THREE.MeshBasicMaterial).map as THREE.Texture).offset.y = -t * 0.01;
  });
  // bubbles rise off the barrel and pop at the top; faster and more of them when the barrel is hot (it boils)
  const boil = 1 + 2.5 * Math.min(1, o.heat);
  c.bubbles.forEach((b, j) => {
    const ph = ((t * 0.035 * boil + j * 0.37) % 1), seg = Math.floor(j / 3), top = R * 0.95 * (2 * lv - 1);
    b.visible = lv > 0.15 && o.t !== undefined; b.position.set(0.035 * Math.sin(j * 2.3), lerp(0.02, top - 0.005, ph), -LEN * (0.2 + 0.6 * ((j * 0.31 + seg) % 1)));
  });
  c.segs.forEach((s, i) => { s.rotation.x = i ? -0.3 * o.bend * (i / (N - 1)) : 0; });
  const k = Math.min(2.999, Math.max(0, o.heat)), a = Math.floor(k);
  c.barrel.color.copy(HEAT[a]).lerp(HEAT[a + 1], k - a); c.barrel.emissive.copy(c.barrel.color).multiplyScalar(Math.min(1, o.heat / 2) * 0.6);
};
/** put the cut-away where a gun's jacket is and hide that gun's own jacket, bands, filler and muzzle */
export const onGun = (c: Cut, G: Gun) => {
  c.g.visible = true; c.g.position.copy(G.g.position).add(new THREE.Vector3(0, 0.02, -0.455));
  for (const ch of G.g.children) if (/_(jacket|band|filler|muzzle)$/.test(ch.name)) ch.visible = false;
};
