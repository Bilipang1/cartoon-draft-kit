// Weinsberg: real 3D burlap sacks (user 2026-11-05: "the sack must be 3d"). A deformed sphere: flat-ish bottom, a body
// that bulges, the neck pinched and gathered into a tuft tied with rope (closed) or cut open with a rolled rim (open,
// someone inside: the card stands at the sack's centre, so the sack's front hides him from the rim down). Kinds: plain,
// lumpy (an elbow and a knee push out), long (man-length), wiggle (it squirms: world.ts animates it per frame).
// The world ink pass outlines them like every prop.
import * as THREE from "three";
import { ctex } from "./paint";
import { twoTone } from "./shade";

export type SackKind = "plain" | "lumpy" | "long" | "wiggle";
/** one sack in the world: centre of its base (x, y, z); `up` = where its neck points (world), `rx/ry/rz` radii (m);
 *  open = rim height as a share of the sack (0 = closed + tied); w = wiggle phase (0..1) */
export type SackPlace = { key: string; kind: SackKind; x: number; y: number; z: number; up: [number, number, number]; yaw: number; r: [number, number, number]; open?: number; w?: number };

const burlap = () => ctex("burlap3d", 512, 512, (g, r) => {
  g.fillStyle = "#e0b373"; g.fillRect(0, 0, 512, 512); // warm tan: the violet shade turned #c99a5e grey
  for (let y = 0; y < 512; y += 6) { g.fillStyle = y % 12 ? "rgba(120,84,46,0.22)" : "rgba(240,210,160,0.2)"; g.fillRect(0, y, 512, 3); }
  for (let x = 0; x < 512; x += 6) { g.fillStyle = x % 12 ? "rgba(120,84,46,0.18)" : "rgba(240,210,160,0.16)"; g.fillRect(x, 0, 3, 512); }
  for (let i = 0; i < 40; i++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, r() < 0.5 ? "rgba(110,72,38,.22)" : "rgba(245,220,175,.2)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.strokeStyle = "rgba(80,52,28,0.6)"; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 512); g.stroke(); // the seam
});
const MAT = new Map<string, THREE.Material>();
/** r6 Opus check: night sacks read as grey slabs under the violet moon; give the burlap more warm self-light at night */
export const setSackNight = (night: boolean) => { const m = mat("out") as THREE.MeshLambertMaterial; m.emissiveIntensity = night ? 1.25 : 0.55; };
const mat = (k: "out" | "in" | "rope") => {
  let m = MAT.get(k);
  if (!m) {
    if (k === "out") { const t = burlap(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); m = twoTone(new THREE.MeshLambertMaterial({ map: t, emissive: "#7a5430", emissiveIntensity: 0.55 })); }
    else if (k === "in") m = new THREE.MeshLambertMaterial({ color: "#4a3322", side: THREE.BackSide });
    else m = twoTone(new THREE.MeshLambertMaterial({ color: "#8a6232" }));
    MAT.set(k, m);
  }
  return m;
};
/** the body: a unit sphere reshaped (bottom flattened, neck pinched, lumps); theta0 > 0 cuts it open at the top */
const bodyGeo = (kind: SackKind, theta0 = 0, wig = 0) => {
  const g = new THREE.SphereGeometry(1, 30, 22, 0, Math.PI * 2, theta0, Math.PI - theta0);
  const p = g.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let y = v.y, k = 1;
    if (y < -0.7) { k *= 1 + (y + 0.7) * 0.3; y = -0.7 + (y + 0.7) * 0.35; } // a sagging flat-ish bottom
    if (!theta0) k *= 1 - 0.62 * THREE.MathUtils.smoothstep(y, 0.55, 0.97); // pinched neck
    k *= 1 + 0.07 * Math.sin(v.x * 7 + v.z * 5) * (1 - Math.abs(y)); // soft cloth wrinkles
    if (kind === "lumpy") { for (const [bx, by, bz, s] of [[0.8, 0.1, 0.5, 0.22], [-0.7, -0.4, 0.6, 0.2], [0.2, 0.5, -0.9, 0.16]]) { const d = Math.hypot(v.x - bx, v.y - by, v.z - bz); k += s * Math.exp(-(d * d) / 0.12); } }
    if (kind === "wiggle") { const a = wig * Math.PI * 2, bx = Math.cos(a) * 0.8, bz = Math.sin(a) * 0.8, d = Math.hypot(v.x - bx, v.y - 0.1, v.z - bz); k += 0.2 * Math.exp(-(d * d) / 0.15); }
    p.setXYZ(i, v.x * k, y, v.z * k);
  }
  g.translate(0, 0.72, 0); // base at y = 0 (the flattened bottom sits at -0.72 of the unit sphere)
  g.computeVertexNormals();
  return g;
};
const GEO = new Map<string, THREE.BufferGeometry>();
const geoOf = (kind: SackKind, open: number, wig: number) => {
  const key = `${kind}|${open.toFixed(2)}|${wig.toFixed(2)}`;
  let g = GEO.get(key);
  if (!g) { g = bodyGeo(kind, open ? Math.acos(Math.min(0.95, Math.max(-0.6, open * 2 - 1 + 0.3))) : 0, wig); GEO.set(key, g); }
  return g;
};
const TUFT = new THREE.CylinderGeometry(0.2, 0.08, 0.32, 10, 1).translate(0, 1.92, 0);
const TIE = new THREE.TorusGeometry(0.11, 0.035, 6, 16).rotateX(Math.PI / 2).translate(0, 1.78, 0);

/** a pooled 3D sack (body + inner lining + tuft + rope tie / rolled rim) */
export class Sack3D {
  g = new THREE.Group(); body: THREE.Mesh; lining: THREE.Mesh; tuft: THREE.Mesh; tie: THREE.Mesh; rim: THREE.Mesh;
  constructor(parent: THREE.Object3D) {
    this.body = new THREE.Mesh(geoOf("plain", 0, 0), mat("out"));
    this.lining = new THREE.Mesh(geoOf("plain", 0, 0), mat("in"));
    this.tuft = new THREE.Mesh(TUFT, mat("out")); this.tie = new THREE.Mesh(TIE, mat("rope"));
    this.rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, 28).rotateX(Math.PI / 2), mat("out"));
    for (const m of [this.body, this.lining, this.tuft, this.tie, this.rim]) { m.castShadow = true; m.receiveShadow = true; this.g.add(m); }
    this.g.visible = false; parent.add(this.g);
  }
  set(s: SackPlace) {
    const open = s.open ?? 0, wig = s.kind === "wiggle" ? Math.round((s.w ?? 0) * 12) / 12 : 0;
    const geo = geoOf(s.kind, open, wig);
    this.body.geometry = geo; this.lining.geometry = geo; this.lining.visible = open > 0;
    this.tuft.visible = this.tie.visible = !open; this.rim.visible = open > 0;
    if (open) { // the rolled rim sits on the cut edge
      const th = Math.acos(Math.min(0.95, Math.max(-0.6, open * 2 - 1 + 0.3))), y = Math.cos(th), rr = Math.sin(th);
      this.rim.position.set(0, y + 0.72, 0); this.rim.scale.set(rr, 1, rr);
    }
    this.g.visible = true;
    this.g.position.set(s.x, s.y, s.z);
    const up = new THREE.Vector3(...s.up).normalize();
    this.g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw));
    const wobble = s.kind === "wiggle" ? 0.06 * Math.sin((s.w ?? 0) * Math.PI * 4) : 0;
    this.g.scale.set(s.r[0] * (1 + wobble), s.r[1] * (1 - wobble), s.r[2] * (1 + wobble));
  }
}

/** a static sack for set dressing (grain sacks in the courtyard, the road cart): its body + tuft + tie, for a Batch */
export const staticSack = (kind: SackKind = "plain"): [THREE.BufferGeometry, THREE.Material][] => [[geoOf(kind, 0, 0), mat("out")], [TUFT, mat("out")], [TIE, mat("rope")]];
