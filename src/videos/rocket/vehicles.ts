// The V-2 battery's vehicles (refs: realrefs/SOURCES.md "Launch site"; V2ROCKET.COM support-vehicle pages, field photos
// 1944-45 in the Dutch woods): Opel Blitz 3 t (cargo + B-Stoff tanker), the Hanomag SS-100 tractor, the Meillerwagen
// transporter-erector, the Vidalwagen road transporter, the A-Stoff (liquid oxygen) trailer and the armoured fire-control
// halftrack (Feuerleitpanzer on the SdKfz 7). Real sizes in metres; origin = ground under the vehicle centre, +z = forward.
// Paint: 1944 dunkelgelb with olive + red-brown camo (wkit MAT.dunkel). Groups of MeshStandard parts (metal reads glossy).
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { MAT, wheel, std, sm, canvas, ctx2tex, tx } from "./wkit";
import { v2rocket } from "./props3d";

type V3 = [number, number, number];
const mk = (g: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...r); o.castShadow = true; o.receiveShadow = true; g.add(o); return o;
};
const RB = (w: number, h: number, d: number, r = 0.06) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const cyl = (r: number, h: number, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const root = (R: THREE.Object3D, x: number, z: number, yaw: number, name: string) => { const g = new THREE.Group(); g.name = name; g.position.set(x, 0, z); g.rotation.y = yaw; R.add(g); return g; };
/** a stencilled word (white military stencil) on a transparent plane */
export const stencil = (txt: string, w: number, h: number, col = "#e8e4d8") => sm("rkSt" + txt + col, () => new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.8, map: ctx2tex(canvas(512, 128, (g, r) => {
  g.clearRect(0, 0, 512, 128); g.fillStyle = col; g.font = "bold 92px Arial Narrow, Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 66);
  g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 26; i++) g.fillRect(40 + r() * 430, 10 + r() * 108, 3, 30); // stencil bridges + wear
  g.globalCompositeOperation = "source-over"; void w; void h;
}, txt.length)) }));
const wheels = (g: THREE.Object3D, list: [number, number, number, number][], r: number, w: number) => { for (const [x, y, z, s] of list) wheel(g, x, y, z, r, w, 0, s ? "#6a6450" : "#5a5a48"); };
const glassM = () => MAT.glass(), dk = () => MAT.black(), paint = () => MAT.dunkel();

/** headlight: a drum with a glass front + a blackout cover slit (Notek) */
const lamp = (g: THREE.Object3D, p: V3) => { mk(g, cyl(0.11, 0.16, 18).rotateX(Math.PI / 2), paint(), p); mk(g, cyl(0.095, 0.01, 18).rotateX(Math.PI / 2), MAT.chrome(), [p[0], p[1], p[2] + 0.085]); mk(g, new THREE.BoxGeometry(0.16, 0.02, 0.02), dk(), [p[0], p[1] + 0.02, p[2] + 0.095]); };
/** a curved mudguard over a wheel (half cylinder shell), axis along x */
const guard = (g: THREE.Object3D, x: number, y: number, z: number, r: number, w: number, a0 = 0, al = Math.PI) => mk(g, new THREE.CylinderGeometry(r, r, w, 20, 1, true, a0, al).rotateZ(Math.PI / 2), sm("rkGuardDS", () => { const m = (paint() as THREE.MeshStandardMaterial).clone(); m.side = THREE.DoubleSide; return m; }), [x, y, z]);

/** Opel Blitz 3 t: kind "cargo" (planked bed + canvas tilt) | "tanker" (B-Stoff alcohol tank) | "tractor" (the Hanomag SS-100: long bonnet, ballast body) */
export const blitz = (R: THREE.Object3D, x: number, z: number, yaw: number, kind: "cargo" | "tanker" | "tractor" = "cargo") => {
  const g = root(R, x, z, yaw, "rkVeh"), P = paint(), tr = kind === "tractor", L = tr ? 1.25 : 1;
  const rw = tr ? 0.6 : 0.48, fz = tr ? 2.1 : 1.75, rz = tr ? -1.7 : -1.85;
  for (const s of [-1, 1]) mk(g, new THREE.BoxGeometry(0.1, 0.2, 5.8 * L), dk(), [s * 0.45, 0.78, 0]); // chassis rails
  for (const zz of [-2.6, -1, 0.6, 2.4]) mk(g, new THREE.BoxGeometry(1.0, 0.12, 0.1), dk(), [0, 0.78, zz * L]);
  wheels(g, [[-0.88, rw, fz, 0], [0.88, rw, fz, 0], [-0.74, rw, rz, 1], [-0.98, rw, rz, 1], [0.74, rw, rz, 1], [0.98, rw, rz, 1]], rw, 0.22);
  for (const s of [-1, 1]) { guard(g, s * 0.88, rw, fz, rw + 0.1, 0.34); mk(g, new THREE.BoxGeometry(0.42, 0.04, 1.1), P, [s * 0.95, 0.66, fz - 1.0]); } // front wings + running boards
  // bonnet + grille + lamps
  const bz0 = fz - 0.35, bz1 = fz + (tr ? 1.4 : 1.05);
  mk(g, RB(0.98, 0.6, bz1 - bz0, 0.12), P, [0, 1.25, (bz0 + bz1) / 2]);
  for (let k = 0; k < 8; k++) for (const s of [-1, 1]) mk(g, new THREE.BoxGeometry(0.01, 0.04, 0.28), dk(), [s * 0.495, 1.3 + (k % 2) * 0, bz0 + 0.2 + k * 0.1]); // louvres
  mk(g, new THREE.BoxGeometry(0.86, 0.62, 0.05), dk(), [0, 1.18, bz1 + 0.01]);
  for (let k = -5; k <= 5; k++) mk(g, new THREE.BoxGeometry(0.03, 0.56, 0.04), P, [k * 0.075, 1.18, bz1 + 0.04]);
  mk(g, new THREE.BoxGeometry(1.9, 0.12, 0.12), dk(), [0, 0.62, bz1 + 0.12]); // bumper
  for (const s of [-1, 1]) lamp(g, [s * 0.62, 1.12, bz1 - 0.15]);
  // cab: pressed-steel box, split flat windscreen, door seams, side windows, mirror arms, roof rounded
  const cz0 = bz0 - 1.45, cz1 = bz0;
  mk(g, RB(2.0, 1.32, cz1 - cz0, 0.1), P, [0, 1.6, (cz0 + cz1) / 2]);
  for (const s of [-1, 1]) { mk(g, new THREE.PlaneGeometry(0.8, 0.46), glassM(), [s * 0.43, 1.98, cz1 + 0.003]); mk(g, new THREE.PlaneGeometry(0.62, 0.42).rotateY(s * Math.PI / 2), glassM(), [s * 1.003, 1.98, cz0 + 0.5]);
    mk(g, new THREE.BoxGeometry(0.01, 1.0, 0.012), dk(), [s * 1.004, 1.48, cz0 + 0.12]); mk(g, new THREE.BoxGeometry(0.01, 1.0, 0.012), dk(), [s * 1.004, 1.48, cz1 - 0.1]); // door seams
    mk(g, new THREE.BoxGeometry(0.02, 0.02, 0.3), dk(), [s * 1.12, 2.0, cz1 - 0.1]); mk(g, new THREE.BoxGeometry(0.03, 0.18, 0.12), MAT.chrome(), [s * 1.24, 2.0, cz1 - 0.02]); }
  mk(g, new THREE.BoxGeometry(0.06, 0.5, 0.02), P, [0, 1.98, cz1 + 0.006]); // windscreen pillar
  const bed0 = -3.0 * L, bed1 = cz0 - 0.08;
  if (kind === "cargo") {
    const W = MAT.wood();
    mk(g, new THREE.BoxGeometry(2.24, 0.1, bed1 - bed0), W, [0, 1.12, (bed0 + bed1) / 2]);
    for (const s of [-1, 1]) mk(g, new THREE.BoxGeometry(0.06, 0.5, bed1 - bed0), W, [s * 1.12, 1.42, (bed0 + bed1) / 2]);
    mk(g, new THREE.BoxGeometry(2.24, 0.5, 0.06), W, [0, 1.42, bed0]);
    mk(g, RB(2.26, 1.2, bed1 - bed0 - 0.05, 0.28), MAT.canvas(), [0, 2.2, (bed0 + bed1) / 2]); // the canvas tilt over its bows
    for (let k = 0; k < 4; k++) mk(g, new THREE.TorusGeometry(0.02, 0.012, 4, 8), dk(), [1.14, 1.72, bed0 + 0.4 + k * 1.0]); // tie rings
    mk(g, new THREE.PlaneGeometry(2.0, 1.0).rotateY(Math.PI), sm("rkTiltBack", () => new THREE.MeshStandardMaterial({ color: "#2c2a24", roughness: 1 })), [0, 2.1, bed0 - 0.02]); // dark open back
  } else if (kind === "tanker") {
    const tank = mk(g, cyl(0.86, bed1 - bed0 - 0.2, 32).rotateX(Math.PI / 2), P, [0, 2.0, (bed0 + bed1) / 2]); tank.scale.set(1.15, 0.9, 1);
    for (const e of [bed0 + 0.1, bed1 - 0.1]) { const cap = mk(g, new THREE.SphereGeometry(0.86, 24, 10, 0, Math.PI * 2, 0, 0.5).rotateX(e > 0 ? Math.PI / 2 : -Math.PI / 2), P, [0, 2.0, e]); cap.scale.set(1.15, 0.9, 0.35); }
    for (const zz of [-0.9, 0.9]) { mk(g, cyl(0.24, 0.12, 18), dk(), [0, 2.82, (bed0 + bed1) / 2 + zz]); mk(g, cyl(0.18, 0.06, 18), MAT.steel(), [0, 2.9, (bed0 + bed1) / 2 + zz]); } // hatches
    for (const s of [-1, 1]) mk(g, new THREE.BoxGeometry(0.05, 0.05, bed1 - bed0 - 0.4), MAT.steel(), [s * 0.46, 2.94, (bed0 + bed1) / 2]); // walkway rails
    for (let k = 0; k < 5; k++) mk(g, new THREE.BoxGeometry(0.4, 0.03, 0.04), MAT.steel(), [0.9, 1.25 + k * 0.32, bed0 - 0.05]); // ladder
    for (const s of [-1, 1]) mk(g, new THREE.BoxGeometry(0.03, 1.6, 0.04), MAT.steel(), [0.9 + s * 0.2, 1.9, bed0 - 0.05]);
    for (const s of [-1, 1]) mk(g, new THREE.PlaneGeometry(1.4, 0.35).rotateY(s * Math.PI / 2), stencil("B-STOFF", 1.4, 0.35), [s * 1.0, 2.1, (bed0 + bed1) / 2]);
    mk(g, cyl(0.08, 0.5, 12).rotateZ(Math.PI / 2), dk(), [0.7, 1.15, bed0 + 0.2]); // outlet valve
  } else { // Hanomag SS-100: ballast body + coupling
    mk(g, RB(2.1, 0.9, bed1 - bed0, 0.08), P, [0, 1.45, (bed0 + bed1) / 2]);
    for (let k = 0; k < 5; k++) mk(g, new THREE.BoxGeometry(2.12, 0.02, 0.02), dk(), [0, 1.2 + k * 0.12, bed0 + 0.3]);
    mk(g, cyl(0.1, 0.4, 12).rotateX(Math.PI / 2), dk(), [0, 0.9, bed0 - 0.15]); // the tow hook
    for (const s of [-1, 1]) guard(g, s * 0.86, rw, rz, rw + 0.1, 0.5);
  }
  mk(g, new THREE.BoxGeometry(0.3, 0.3, 0.02), sm("rkPlate", () => new THREE.MeshStandardMaterial({ color: "#e8e4d8", roughness: 0.6, map: ctx2tex(canvas(256, 256, (c) => { c.fillStyle = "#e8e4d8"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#1c1c1c"; c.font = "bold 70px Arial"; c.textAlign = "center"; c.fillText("WH", 128, 100); c.fillText("-1944", 128, 190); })) })), [0, 0.95, bed0 - 0.06]);
  return g;
};

/** the Meillerwagen (transporter-erector): a long girder trailer, front + rear bogies, the lattice erector arm hinged at the
 *  rear with 3 clamp rings + 2 hydraulic rams; `raise` = arm angle (rad), the V-2 (camo) rides in the clamps, tail to the hinge */
export const meiller = (R: THREE.Object3D, x: number, z: number, yaw: number, raise = 0.4) => {
  const g = root(R, x, z, yaw, "rkVeh"), P = paint(), S = MAT.steel();
  for (const s of [-1, 1]) { mk(g, new THREE.BoxGeometry(0.16, 0.42, 12.4), P, [s * 0.62, 1.05, 0]); mk(g, new THREE.BoxGeometry(0.36, 0.04, 12.4), P, [s * 0.62, 1.28, 0]); mk(g, new THREE.BoxGeometry(0.36, 0.04, 12.4), P, [s * 0.62, 0.84, 0]); }
  for (let k = -5; k <= 5; k++) mk(g, new THREE.BoxGeometry(1.24, 0.14, 0.12), P, [0, 1.05, k * 1.1]);
  wheels(g, [[-1.0, 0.5, 4.6, 0], [1.0, 0.5, 4.6, 0], [-1.0, 0.5, 3.6, 0], [1.0, 0.5, 3.6, 0], [-1.0, 0.5, -4.0, 1], [1.0, 0.5, -4.0, 1], [-1.0, 0.5, -5.0, 1], [1.0, 0.5, -5.0, 1]], 0.5, 0.3);
  for (const zz of [4.1, -4.5]) for (const s of [-1, 1]) guard(g, s * 1.0, 0.5, zz, 0.62, 0.36, 0, Math.PI);
  mk(g, new THREE.BoxGeometry(0.14, 0.14, 3.0), P, [0, 0.82, 7.4], [0.12, 0, 0]); // drawbar
  mk(g, new THREE.TorusGeometry(0.12, 0.035, 8, 16), dk(), [0, 0.68, 8.9], [Math.PI / 2, 0, 0]);
  // stabiliser jacks at the rear corners (screw legs + feet), lowered
  for (const s of [-1, 1]) { mk(g, cyl(0.06, 1.0, 10), S, [s * 1.3, 0.55, -5.9]); mk(g, new THREE.BoxGeometry(0.4, 0.05, 0.4), dk(), [s * 1.3, 0.03, -5.9]); mk(g, new THREE.BoxGeometry(0.7, 0.12, 0.12), P, [s * 0.98, 1.0, -5.9]); }
  // the erector arm, hinged at the rear (z -6.0, y 1.35)
  const arm = new THREE.Group(); arm.position.set(0, 1.35, -6.0); arm.rotation.x = -raise; g.add(arm);
  for (const s of [-1, 1]) { mk(arm, new THREE.BoxGeometry(0.12, 0.22, 12.2), P, [s * 0.92, 0.22, 6.1]); mk(arm, new THREE.BoxGeometry(0.12, 0.22, 12.2), P, [s * 0.92, -0.25, 6.1]); }
  for (let k = 0; k < 12; k++) { for (const s of [-1, 1]) mk(arm, new THREE.BoxGeometry(0.06, 0.62, 0.06), P, [s * 0.92, 0, 0.5 + k], [k % 2 ? 0.7 : -0.7, 0, 0]); mk(arm, new THREE.BoxGeometry(1.9, 0.08, 0.08), P, [0, -0.25, 0.5 + k]); }
  for (const zz of [2.2, 6.5, 10.4]) { mk(arm, new THREE.TorusGeometry(0.9, 0.06, 8, 28, Math.PI), P, [0, 0.95, zz], [0, 0, Math.PI]); for (const s of [-1, 1]) mk(arm, new THREE.BoxGeometry(0.2, 0.3, 0.3), dk(), [s * 0.9, 0.95, zz]); }
  const v2 = v2rocket("camo", 0.03); v2.rotation.x = Math.PI / 2; v2.position.set(0, 0.95, -0.2); arm.add(v2);
  // two hydraulic rams from the trailer frame up to the arm
  const pivot = new THREE.Vector3(0, 1.0, -1.2), tip = new THREE.Vector3(0, 1.35 + Math.sin(raise) * 5.0, -6.0 + Math.cos(raise) * 5.0);
  for (const s of [-1, 1]) { const A = pivot.clone().setX(s * 0.55), B = tip.clone().setX(s * 0.55), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
    const c = mk(g, cyl(0.11, L * 0.6, 14).translate(0, L * 0.3, 0), P); c.position.copy(A); c.quaternion.copy(q);
    const rd = mk(g, cyl(0.055, L * 0.5, 12).translate(0, L * 0.75, 0), MAT.chrome()); rd.position.copy(A); rd.quaternion.copy(q); }
  return g;
};

/** the Vidalwagen: a V-2 lying on a front + rear two-wheel bogie under a canvas tarp (field transport) */
export const vidal = (R: THREE.Object3D, x: number, z: number, yaw: number, tarp = true) => {
  const g = root(R, x, z, yaw, "rkVeh"), P = paint();
  const v2 = v2rocket("camo", 0.03); v2.rotation.x = Math.PI / 2; v2.position.set(0, 1.25, -6.4); g.add(v2);
  for (const zz of [-3.6, 3.4]) { wheels(g, [[-0.95, 0.5, zz, 0], [0.95, 0.5, zz, 0]], 0.5, 0.26); mk(g, new THREE.BoxGeometry(1.7, 0.16, 0.24), P, [0, 0.55, zz]);
    mk(g, new THREE.TorusGeometry(0.92, 0.07, 8, 24, Math.PI), P, [0, 1.25, zz], [0, 0, Math.PI]); for (const s of [-1, 1]) { guard(g, s * 0.95, 0.5, zz, 0.6, 0.32); mk(g, new THREE.BoxGeometry(0.12, 0.7, 0.12), P, [s * 0.86, 0.9, zz]); } }
  mk(g, new THREE.BoxGeometry(0.12, 0.12, 2.6), P, [0, 0.6, 5.0], [0.1, 0, 0]);
  if (tarp) { const t = mk(g, new THREE.CylinderGeometry(1.0, 1.0, 9.4, 28, 6, true, -Math.PI * 0.62, Math.PI * 1.24).rotateX(Math.PI / 2), sm("rkTarp", () => new THREE.MeshStandardMaterial({ color: "#6a6a48", roughness: 0.95, map: tx("linen_diff", 0.6), side: THREE.DoubleSide })), [0, 1.25, -0.2]);
    const p = t.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.06 * Math.sin(p.getZ(i) * 2.1) * Math.sin(p.getX(i) * 5)); t.geometry.computeVertexNormals();
    for (const zz of [-3.0, -0.2, 2.8]) mk(g, new THREE.TorusGeometry(1.02, 0.02, 4, 28, Math.PI * 1.2), sm("rkRope", () => new THREE.MeshStandardMaterial({ color: "#c8b088", roughness: 0.9 })), [0, 1.25, zz], [0, 0, -Math.PI * 0.1]); }
  return g;
};

/** the A-Stoff trailer: liquid oxygen in a white insulated tank on a two-axle chassis, valve box, frost at the valves */
export const loxTrailer = (R: THREE.Object3D, x: number, z: number, yaw: number) => {
  const g = root(R, x, z, yaw, "rkVeh"), P = paint(), W = MAT.lox();
  for (const s of [-1, 1]) mk(g, new THREE.BoxGeometry(0.14, 0.24, 5.4), P, [s * 0.6, 0.95, 0]);
  wheels(g, [[-0.95, 0.48, 1.6, 0], [0.95, 0.48, 1.6, 0], [-0.95, 0.48, -1.8, 1], [0.95, 0.48, -1.8, 1]], 0.48, 0.24);
  for (const zz of [1.6, -1.8]) for (const s of [-1, 1]) guard(g, s * 0.95, 0.48, zz, 0.58, 0.3);
  mk(g, cyl(0.96, 4.3, 32).rotateX(Math.PI / 2), W, [0, 2.05, -0.1]);
  for (const e of [-2.25, 2.05]) mk(g, new THREE.SphereGeometry(0.96, 24, 10, 0, Math.PI * 2, 0, 0.42).rotateX(e > 0 ? Math.PI / 2 : -Math.PI / 2), W, [0, 2.05, e]).scale.set(1, 1, 0.5);
  for (const zz of [-1.4, 1.2]) mk(g, new THREE.TorusGeometry(0.98, 0.05, 6, 32), P, [0, 2.05, zz]); // straps
  mk(g, RB(1.2, 0.9, 0.6, 0.05), P, [0, 1.5, -2.75]); // valve box
  for (const s of [-1, 1]) { mk(g, cyl(0.06, 0.4, 10).rotateX(Math.PI / 2), MAT.chrome(), [s * 0.3, 1.5, -3.15]); mk(g, new THREE.TorusGeometry(0.1, 0.02, 6, 14), dk(), [s * 0.3, 1.5, -3.36]); }
  mk(g, new THREE.TorusGeometry(0.42, 0.06, 8, 30), sm("rkHose", () => new THREE.MeshStandardMaterial({ color: "#3a3a34", roughness: 0.7 })), [0.7, 0.9, -2.9], [Math.PI / 2, 0, 0]); // hose coil
  for (const s of [-1, 1]) mk(g, new THREE.PlaneGeometry(1.5, 0.38).rotateY(s * Math.PI / 2), stencil("A-STOFF", 1.5, 0.38, "#2c2c30"), [s * 0.975, 2.25, 0]);
  mk(g, new THREE.BoxGeometry(0.12, 0.12, 2.0), P, [0, 0.75, 3.4], [0.15, 0, 0]);
  return g;
};

/** the Feuerleitpanzer: an armoured SdKfz 7 halftrack (front wheels, rear track units), closed sloped armour box, vision
 *  slits, a frame antenna; the launch officer fires from inside it */
export const halftrack = (R: THREE.Object3D, x: number, z: number, yaw: number) => {
  const g = root(R, x, z, yaw, "rkVeh"), P = paint();
  wheels(g, [[-0.95, 0.5, 2.6, 0], [0.95, 0.5, 2.6, 0]], 0.5, 0.24);
  for (const s of [-1, 1]) { guard(g, s * 0.95, 0.5, 2.6, 0.62, 0.36);
    const tr = new THREE.Group(); tr.position.set(s * 0.95, 0, -0.9); g.add(tr);
    mk(tr, RB(0.42, 0.95, 3.6, 0.42), MAT.rubber(), [0, 0.5, 0]); // the track belt
    for (let k = 0; k < 6; k++) mk(tr, cyl(0.38, 0.06, 22).rotateZ(Math.PI / 2), P, [s * (k % 2 ? 0.12 : 0.24), 0.48, -1.35 + k * 0.54]); // interleaved road wheels
    mk(tr, cyl(0.3, 0.1, 18).rotateZ(Math.PI / 2), dk(), [s * 0.22, 0.62, 1.55]); // drive sprocket
    for (let k = 0; k < 24; k++) mk(tr, new THREE.BoxGeometry(0.44, 0.025, 0.05), dk(), [0, 0.03, -1.6 + k * 0.14]); } // track pads on the ground
  // the armoured body: sloped bonnet, a closed box with slits, a rear door
  const hood = new THREE.Shape(); hood.moveTo(-0.95, 0); hood.lineTo(0.95, 0); hood.lineTo(0.75, 0.7); hood.lineTo(-0.75, 0.7); hood.closePath();
  mk(g, new THREE.ExtrudeGeometry(hood, { depth: 1.9, bevelEnabled: false }), P, [0, 0.95, 1.6]);
  const body = new THREE.Shape(); body.moveTo(-1.15, 0); body.lineTo(1.15, 0); body.lineTo(1.0, 1.35); body.lineTo(-1.0, 1.35); body.closePath();
  mk(g, new THREE.ExtrudeGeometry(body, { depth: 4.2, bevelEnabled: false }), P, [0, 0.95, -2.7]);
  for (const s of [-1, 1]) for (const zz of [-1.6, 0, 1.2]) mk(g, new THREE.BoxGeometry(0.02, 0.05, 0.3), dk(), [s * 1.1, 1.85, zz]);
  mk(g, new THREE.BoxGeometry(0.9, 0.05, 0.02), dk(), [0, 2.1, 1.51]); // driver slit
  mk(g, new THREE.BoxGeometry(0.8, 0.9, 0.03), P, [0, 1.55, -2.72]); // rear door
  for (const s of [-1, 1]) mk(g, cyl(0.02, 1.4, 6), MAT.steel(), [s * 0.8, 2.95, -1.5]); // frame antenna posts + rail
  mk(g, new THREE.TorusGeometry(0.8, 0.02, 6, 24, Math.PI), MAT.steel(), [0, 3.65, -1.5]);
  mk(g, new THREE.BoxGeometry(2.0, 0.12, 0.14), dk(), [0, 0.7, 3.65]); for (const s of [-1, 1]) lamp(g, [s * 0.6, 1.4, 3.5]);
  for (const s of [-1, 1]) mk(g, new THREE.PlaneGeometry(0.42, 0.42).rotateY(s * Math.PI / 2), sm("rkBalkenkreuz", () => new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.8, map: ctx2tex(canvas(128, 128, (c) => {
    c.clearRect(0, 0, 128, 128); c.fillStyle = "#f2f0e8"; c.fillRect(44, 4, 40, 120); c.fillRect(4, 44, 120, 40); c.fillStyle = "#1c1c1e"; c.fillRect(54, 4, 20, 120); c.fillRect(4, 54, 120, 20); })) })), [s * 1.12, 1.6, -0.6]);
  return g;
};
