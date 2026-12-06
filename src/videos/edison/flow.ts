// Edison vs Tesla, take D: the current running out of the chair to the city (user: "the current flowing out of the cable
// to the whole city", v1 note: "a circular or cylindrical glow along the wire"). Group "edFlow", shown in take D's
// imagined + night shots only (A-C never see it).
// r6 (user on r5: "doesnt look high quality ... no exaggerations on the environments ... no good physics"):
//  - real 1890 telegraph poles (tapered wood, creosote foot, bevelled crossarm on iron braces, green-glass insulators on
//    pins, step bolts, a cap) carrying three wires; the pulse rides the middle one
//  - the pulse SWELLS the wire as it travels (a glowing bulge, the cartoon "something is going through that hose"), with
//    a hot core + halo + trail
//  - each pole shudders as the pulse hits it and its insulator flashes; the spans it has crossed bounce (damped sag)
import * as THREE from "three";
import { PULSE } from "./takeD";
import { Batch, lam } from "../../engine/build";
import { PM } from "../../engine/kit3d";
import { NOINK } from "../../engine/ink";
import { glowMat, lathe, rod, bev, EM } from "./props";

const NO_PULSE = true;
let stillWires = false; // the wires hang still (no pulse to yank them)
const OUTSIDE = 4; // PULSE spans from this index on hang between poles (they sag)
const POLE_BASE = [0, 0, 0, 0, 0, 0, 9.6, 0, 9.6, 6, 0, 0]; // per PULSE point: the ground/roof/wall a pole stands on
const ARM_DZ = [-0.9, 0, 0.9]; // the three wires on the crossarm (the pulse runs on the middle one)
const isPole = (i: number) => i > OUTSIDE && i < PULSE.length;
const hash = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
const ring = (x: number, a: number, P: number, tau: number) => (x < 0 ? 0 : a * Math.exp(-x / tau) * Math.sin((2 * Math.PI * x) / P));
const bump = (x: number, w: number) => Math.exp(-(x * x) / (w * w));

/** how far a pole's top leans along the line (x) at frame f: it shudders when the pulse hits it */
const lean = (i: number, f: number) => (isPole(i) ? ring(f - PULSE[i][1], 0.022, 9, 7) * (i % 2 ? 1 : -0.8) : 0);
const tipOf = (i: number, f: number, dz = 0): THREE.Vector3 => {
  const [x, y, z] = PULSE[i][0], h = y - POLE_BASE[i];
  return new THREE.Vector3(x - Math.sin(lean(i, f)) * h, y, z + dz);
};
/** the span's sag factor: a crossed span bounces (it was yanked as the pulse ran through) */
const sagK = (i: number, f: number) => 1 + ring(f - PULSE[i + 1][1], 0.55, 11, 9);
/** a point on span i at u (0..1) at frame f (wire offset dz on the crossarm) */
const spanAt = (i: number, u: number, f: number, dz = 0): THREE.Vector3 => {
  const a = tipOf(i, f, dz), b = tipOf(i + 1, f, dz), L = Math.hypot(b.x - a.x, b.z - a.z), sag = i >= OUTSIDE ? 0.05 * L * sagK(i, f) : 0;
  return new THREE.Vector3(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u - sag * 4 * u * (1 - u), a.z + (b.z - a.z) * u);
};
/** where the pulse is at frame f (null outside its run) + the span it is on + how far along */
export const pulseAt = (f: number): { p: THREE.Vector3; i: number; u: number } | null => {
  if (f < PULSE[0][1] || f >= PULSE[PULSE.length - 1][1]) return null;
  let i = 0; while (f >= PULSE[i + 1][1]) i++;
  const u = (f - PULSE[i][1]) / (PULSE[i + 1][1] - PULSE[i][1]);
  return { p: spanAt(i, u, f), i, u };
};

export type Flow = {
  g: THREE.Group; core: THREE.Mesh; halo: THREE.Sprite; trail: THREE.Sprite[];
  wires: { i: number; dz: number; mesh: THREE.Mesh }[]; swell: THREE.Mesh; poles: { i: number; g: THREE.Group; flash: THREE.Sprite }[];
};
const glowTex = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!, gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.55)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); };
const starTex = () => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d")!;
  for (const [w, h] of [[128, 10], [10, 128]]) { const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(64 - w / 2, 64 - h / 2, w, h); }
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 30); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c); };

const WIRE_R = (i: number) => (i >= OUTSIDE ? 0.045 : 0.014);
const wireGeo = (i: number, f: number, dz: number) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 17 }, (_, k) => spanAt(i, k / 16, f, dz))), 32, WIRE_R(i), 7);

/** one telegraph pole in its own group (origin on its base, so it shudders about its foot) */
const pole = (i: number): THREE.Group => {
  const [x, y, z] = PULSE[i][0], y0 = POLE_BASE[i], H = y - y0 + 0.45, g = new THREE.Group(); g.name = "edPole"; g.position.set(x, y0, z);
  const b = new Batch(), wood = lam("edPoleWoodGrey", () => ({ color: "#6a5d55" })) /* weathered grey: the photo oak went pink under the night grade */, tar = lam("edPoleTar", () => ({ color: "#2e2622" }));
  const iron = PM.iron(), glass = lam("edInsGlass", () => ({ color: "#5fb4a0", emissive: new THREE.Color("#1d5a4c"), emissiveIntensity: 0.6 }));
  b.add(new THREE.CylinderGeometry(0.12, 0.17, H, 12).translate(0, H / 2, 0), wood);                 // tapered shaft
  b.add(new THREE.CylinderGeometry(0.175, 0.18, 1.1, 12).translate(0, 0.55, 0), tar);               // creosote foot
  b.add(new THREE.ConeGeometry(0.14, 0.12, 12).translate(0, H + 0.06, 0), iron);                   // cap
  const ay = y - y0 - 0.14;
  b.add(bev(0.13, 0.11, 2.3, 0, 0.02).translate(0, ay, 0), wood);                                   // crossarm (along z)
  for (const s of [-1, 1]) rod(b, new THREE.Matrix4(), new THREE.Vector3(0.07, ay - 0.75, 0), new THREE.Vector3(0.07, ay - 0.05, s * 0.62), 0.016, iron, 6); // braces
  for (const dz of ARM_DZ) {                                                                       // pins + pony insulators
    rod(b, new THREE.Matrix4(), new THREE.Vector3(0, ay + 0.05, dz), new THREE.Vector3(0, ay + 0.16, dz), 0.022, wood, 8);
    b.add(lathe([[0.0, 0.0], [0.07, 0.0], [0.075, 0.025], [0.05, 0.04], [0.058, 0.07], [0.045, 0.1], [0.02, 0.12], [0.0, 0.122]], 14).translate(0, ay + 0.11, dz), glass);
  }
  for (let k = 0; k < Math.floor((H - 2.4) / 0.45); k++) {                                         // step bolts, alternating sides
    const yy = 2.2 + k * 0.45, s = k % 2 ? 1 : -1;
    rod(b, new THREE.Matrix4(), new THREE.Vector3(0, yy, 0), new THREE.Vector3(s * 0.32, yy + 0.02, 0.05 * s), 0.014, iron, 6);
  }
  b.build(g);
  return g;
};

export const buildFlow = (R: THREE.Object3D): Flow => {
  const g = new THREE.Group(); g.name = "edFlow"; R.add(g);
  const porc = EM.porcelain();
  // wires: the ceiling run + down the wall + through it (spans 1-3), then pole to pole; three wires between the poles
  const wireMat = lam("edLineWire", () => ({ color: "#2a2630" }));
  const wires: Flow["wires"] = [];
  for (let i = 1; i < PULSE.length - 1; i++) for (const dz of i > OUTSIDE ? ARM_DZ : [0]) {
    const mesh = new THREE.Mesh(wireGeo(i, 0, dz), wireMat); mesh.castShadow = false; g.add(mesh); wires.push({ i, dz, mesh });
  }
  // porcelain knobs on the ceiling run + the wall bushing (with a drip loop flange)
  { const kb = new Batch();
    for (let k = 1; k < 6; k++) { const p = spanAt(1, k / 6, 0); kb.add(lathe([[0.022, 0], [0.028, 0.02], [0.02, 0.04], [0.026, 0.06], [0, 0.06]], 12).translate(p.x, p.y + 0.012, p.z), porc); }
    kb.add(new THREE.CylinderGeometry(0.05, 0.05, 0.6, 14).rotateZ(Math.PI / 2).translate(-4.68, 3.45, PULSE[3][0][2]), porc);
    kb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 14).rotateZ(Math.PI / 2).translate(-4.4, 3.45, PULSE[3][0][2]), porc);
    kb.build(g, false); }
  // the poles, each with an insulator flash
  const star = starTex();
  const poles: Flow["poles"] = [];
  for (let i = OUTSIDE + 1; i < PULSE.length; i++) {
    const pg = pole(i); g.add(pg);
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: star, color: new THREE.Color(1.6, 2.4, 3.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    flash.layers.set(NOINK); flash.renderOrder = 7; g.add(flash); poles.push({ i, g: pg, flash });
  }
  // the swell: the wire bulging round the pulse (rebuilt each frame), glowing from cable-dark to electric blue-white at its middle
  const swell = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })); swell.frustumCulled = false; g.add(swell);
  // the pulse: an electric-white core, a cyan halo, a fading trail
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), glowMat([3.2, 4.2, 5.5])); core.layers.set(NOINK); g.add(core);
  const tex = glowTex(), sp = (o: number) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(0.7, 1.3, 2.6), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.layers.set(NOINK); return s; };
  const halo = sp(1); g.add(halo);
  const trail = Array.from({ length: 12 }, () => { const s = sp(0.5); g.add(s); return s; });
  return { g, core, halo, trail, wires, swell, poles };
};

const DARK = new THREE.Color("#2a2630"), HOT = new THREE.Color(2.2, 3.4, 5.0);
/** the bulge: a tube along the span round the pulse whose radius swells (x4.5 at the pulse) and glows */
const swellGeo = (now: { i: number; u: number }, f: number) => {
  const i = now.i, a = PULSE[i][0], b = PULSE[i + 1][0], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const half = Math.min(0.48, (i >= OUTSIDE ? 2.6 : 0.3) / L), N = 24, R0 = i === 0 ? 0.016 : WIRE_R(i), RAD = 8;
  const pts = Array.from({ length: N + 1 }, (_, k) => spanAt(i, Math.min(1, Math.max(0, now.u - half + (2 * half * k) / N)), f));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), N, R0 * 1.05, RAD);
  const pos = geo.getAttribute("position") as THREE.BufferAttribute, col = new Float32Array(pos.count * 3), c = new THREE.Color(), path = geo.parameters.path;
  for (let k = 0; k <= N; k++) {
    const s = (k / N - 0.5) * 2, w = bump(s, 0.42), grow = 1 + 3.5 * w, ctr = path.getPointAt(k / N);
    c.copy(DARK).lerp(HOT, Math.min(1, 1.25 * w));
    for (let j = 0; j <= RAD; j++) {
      const v = k * (RAD + 1) + j;
      pos.setXYZ(v, ctr.x + (pos.getX(v) - ctr.x) * grow, ctr.y + (pos.getY(v) - ctr.y) * grow, ctr.z + (pos.getZ(v) - ctr.z) * grow);
      col.set([c.r, c.g, c.b], v * 3);
    }
  }
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return geo;
};

export const poseFlow = (F: Flow, f: number, show: boolean) => {
  F.g.visible = show; if (!show) return;
  // the wires follow the poles' lean + bounce (rebuilt only where they move)
  if (NO_PULSE) { if (!stillWires) { for (const w of F.wires) if (w.i >= OUTSIDE) { w.mesh.geometry.dispose(); w.mesh.geometry = wireGeo(w.i, 0, w.dz); } stillWires = true; } }
  else for (const w of F.wires) if (w.i >= OUTSIDE) { w.mesh.geometry.dispose(); w.mesh.geometry = wireGeo(w.i, f, w.dz); }
  // user 2026-11-13 (note 20 + follow-up): no travelling light along the line: poles, wires and the city wave stay, the pulse,
  // its swell + trail, the pole flashes and shudders are off (NO_PULSE = false brings them back)
  if (NO_PULSE) { for (const p of F.poles) { p.g.rotation.z = 0; p.flash.visible = false; } F.core.visible = F.halo.visible = F.swell.visible = false; for (const s of F.trail) s.visible = false; return; }
  for (const p of F.poles) {
    p.g.rotation.z = lean(p.i, f);
    const x = f - PULSE[p.i][1], k = x < -1 ? 0 : x < 1 ? 1 : Math.exp(-(x - 1) / 2.2); // a hard flash on the hit, quick decay
    p.flash.visible = k > 0.01; p.flash.position.copy(tipOf(p.i, f)).add(new THREE.Vector3(0, 0.1, 0));
    p.flash.scale.setScalar(3.2 * k * (0.85 + 0.3 * hash(f, p.i))); (p.flash.material as THREE.SpriteMaterial).opacity = k;
  }
  const now = pulseAt(f);
  F.core.visible = F.halo.visible = F.swell.visible = !!now; for (const s of F.trail) s.visible = false;
  if (!now) return;
  F.swell.geometry.dispose(); F.swell.geometry = swellGeo(now, f);
  const big = now.i >= OUTSIDE ? 4.5 : 1, flick = 1 + 0.12 * Math.sin(f * 5.3);
  F.core.position.copy(now.p); F.core.scale.setScalar(0.05 * big * flick);
  F.halo.position.copy(now.p); F.halo.scale.setScalar(1.3 * big * flick);
  F.trail.forEach((s, k) => { // the last ~2.5 f of its run, fading and shrinking
    const q = pulseAt(f - (k + 1) * 0.2); if (!q) return;
    s.visible = true; s.position.copy(q.p); const w = 1 - (k + 1) / 13, b2 = q.i >= OUTSIDE ? 4.5 : 1;
    s.scale.setScalar(0.8 * b2 * w); (s.material as THREE.SpriteMaterial).opacity = 0.8 * w;
  });
};
