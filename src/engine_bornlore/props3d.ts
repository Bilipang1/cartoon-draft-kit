// Weinsberg r5: a real 3D sword for the grindstones (user on r4: "the sword goes through" the wheel; a blade drawn on the
// flat card cannot rest on a 3D rim). The hilt sits at (x, y, z), the blade runs along d; its flat stands on edge (the
// edge rides the rim). The card's hands are drawn onto the grip from the same world points (cast.ts toCard).
import * as THREE from "three";
import { lam } from "./build";

export type SwordPlace = { x: number; y: number; z: number; d: [number, number, number] };

const BLADE = (() => {
  const s = new THREE.Shape(); // in the x (length) / y (width) plane, extruded in z (thickness)
  s.moveTo(0, -0.026); s.lineTo(0.82, -0.024); s.lineTo(0.95, 0); s.lineTo(0.82, 0.024); s.lineTo(0, 0.026); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }).translate(0, 0, -0.005).rotateY(-Math.PI / 2); // length along +z
})();
const GUARD = new THREE.BoxGeometry(0.03, 0.2, 0.03);
const GRIP = new THREE.CylinderGeometry(0.017, 0.017, 0.17, 10).rotateX(Math.PI / 2).translate(0, 0, -0.1);
const POMMEL = new THREE.SphereGeometry(0.03, 10, 8).translate(0, 0, -0.2);

export class Sword3D {
  g = new THREE.Group();
  constructor(parent: THREE.Object3D) {
    const steel = lam("bladeSteel", () => ({ color: "#d8dee8" })), gold = lam("hiltGold", () => ({ color: "#c99a3c" })), leather = lam("gripLeather", () => ({ color: "#6b4228" }));
    for (const [geo, m] of [[BLADE, steel], [GUARD, gold], [GRIP, leather], [POMMEL, gold]] as const) { const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; this.g.add(mesh); }
    this.g.visible = false; parent.add(this.g);
  }
  set(s: SwordPlace) {
    this.g.visible = true;
    this.g.position.set(s.x, s.y, s.z);
    this.g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...s.d).normalize());
  }
}
