// Heist scene 2 set pieces (v2, notes #19-#21, 2026-11-19), posed per frame: the two blank sheets on the big heist board that
// Big Smoke draws on (a paper cover over each plan drawing shrinks under the marker), the rip (the sheets come off the board into
// Hitler's hands, the torn board face shows the paper strips under the pins), Hitler's "MEIN TUNNEL" sheet, the torn halves
// fluttering to the floor (club group); the imagined plans in ONE street take: the gold van rolling into the loading dock, the
// drill rig boring into the dock wing's wall with its hole + crack web (street group). Club-local / street-local metres.
import * as THREE from "three";
import { PL } from "./story";
import { tunnelSheet, pageHalf, goldVan, drillRig, Van, Drill } from "./s2props";
import { heistBoard } from "./props3d";
import { armRig } from "../../engine/toon";
import { SU, seedOf } from "../../engine/act";
import { HITLER } from "./people";
import { S2, revealAt, hitler2At, ss, lerp } from "./moves";

/** the vignette spots (street-local): the van rolls -z into the dock bay (x -33..-25, street.ts), the drill bores into the solid
 *  wing wall west of the bay (wall face z -18) */
export const VAN = { x: -29, z0: -11.5, z1: -23.8 }, DRILL = { x: -35.6, z0: -13.4, z1: -14.5 }; // close to the bay so the pan between them never crosses bare wall
export const vanZ = (f: number) => lerp(VAN.z0, VAN.z1, ss(f, S2.V1 - 4, S2.V1 + 40));
export const drillZ = (f: number) => lerp(DRILL.z0, DRILL.z1, ss(f, 542, 574));
/** the auger's point (rig-local z 3.99 forward; the rig faces -z) and the frame it first bites the wall */
export const drillTip = (f: number) => drillZ(f) - 3.99;
export const BITE = 559;
export const DOORS = [0, 0] as [number, number]; // the van's back doors stay shut (note #20)
export type S2Refs = { sheet: THREE.Group; halves: THREE.Group[]; van: Van; drill: Drill; plans: THREE.Object3D[]; covers: THREE.Mesh[]; cork?: THREE.Mesh; corkTorn?: THREE.Material; corkWhole?: THREE.Material };

/** a paper cover the size of a plan sheet with the same curl, anchored at its right edge (scale.x = 1 - reveal) */
const coverGeo = () => { const W = 0.6, H = 0.45, geo = new THREE.PlaneGeometry(W, H, 12, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.04 * Math.pow(x / W, 2) * 4 + 0.012 * Math.sin(y * 9) + 0.006); }
  geo.translate(-W / 2, 0, 0); geo.computeVertexNormals(); return geo; };

export const buildS2 = (club: THREE.Group, street: THREE.Group): S2Refs => {
  const sheet = tunnelSheet(); club.add(sheet);
  const halves = ([["A", -1], ["A", 1], ["B", -1], ["B", 1]] as const).map(([k, s]) => { const h = new THREE.Group(); h.add(pageHalf(k, s)); club.add(h); return h; });
  const van = goldVan(); van.g.position.set(VAN.x, 0, VAN.z0); van.g.rotation.y = Math.PI; street.add(van.g);
  const drill = drillRig(); drill.g.position.set(DRILL.x, 0, DRILL.z0); drill.g.rotation.y = Math.PI; street.add(drill.g);
  drill.hole.position.set(DRILL.x, 1.05, -17.96); drill.crack.position.set(DRILL.x, 1.05, -17.93); street.add(drill.hole, drill.crack);
  // the board's two plan sheets get blank paper covers; a torn copy of the cork face for after the rip
  const board = club.getObjectByName("hsBoard"), plans = (["hsPlanA", "hsPlanB"] as const).map((n) => board!.getObjectByName(n)!);
  const paper = new THREE.MeshStandardMaterial({ color: "#f4efe2", roughness: 0.9, side: THREE.DoubleSide });
  const covers = plans.map((pl) => { const c = new THREE.Mesh(coverGeo(), paper); c.position.x = 0.3; c.name = "hsPlanCover"; pl.add(c); return c; });
  const cork = board?.children.find((o) => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).geometry as THREE.BoxGeometry).parameters?.width === 2.6) as THREE.Mesh | undefined;
  const corkTorn = (heistBoard(true).children.find((o) => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).geometry as THREE.BoxGeometry).parameters?.width === 2.6) as THREE.Mesh | undefined)?.material as THREE.Material | undefined;
  return { sheet, halves, van, drill, plans, covers, cork, corkTorn, corkWhole: cork?.material as THREE.Material | undefined };
};

const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3();
/** the lens in club-local coords + the unit vector from a club-local point toward it (horizontal) */
const toLens = (cam: THREE.Camera, x: number, z: number): [number, number] => { cam.getWorldPosition(tmp); const dx = tmp.x - PL.club[0] - x, dz = tmp.z - PL.club[2] - z, l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
const faceLens = (o: THREE.Object3D, cam: THREE.Camera) => { cam.getWorldPosition(tmp); o.lookAt(tmp); };

/** Hitler's fist at the end of the tear in club-local metres (the card's hand: armRig shoulder + the pose offset, mapped off the card
 *  plane with the lens's right / up), nudged 6 cm toward the lens */
const TEAR_H: [number, number] = [0.62, -0.02];
const handW = (hx: number, hz: number, side: 1 | -1, cam: THREE.Camera): [number, number, number] => {
  const rig = armRig(HITLER, seedOf(1)), S = rig.S(side), cx = S[0] + side * TEAR_H[0] * rig.HH, cy = S[1] + TEAR_H[1] * rig.HH;
  const e = cam.matrixWorld.elements, rl = Math.hypot(e[0], e[2]) || 1, rx = e[0] / rl, rz = e[2] / rl, [lx, lz] = toLens(cam, hx, hz);
  return [hx + rx * (cx - 300) * SU + lx * 0.06, (975 - cy) * SU, hz + rz * (cx - 300) * SU + lz * 0.06]; };
export const poseS2 = (R: S2Refs, inClub: boolean, f: number, cam: THREE.Camera) => {
  // ---- the board sheets: blank until he draws (the cover shrinks to the right under the marker); 590-604 Hitler pulls them off
  // the board toward his chest; gone at 604 (his card's hands hold the paper while he tears it, the 3D halves drop at TEAR[1])
  R.covers.forEach((c, k) => { const r = revealAt(f, k as 0 | 1); c.visible = r < 0.999; c.scale.x = Math.max(0.001, 1 - r); });
  const [hx, hz] = hitler2At(f), pull = ss(f, 596, 603);
  R.plans.forEach((pl, k) => { pl.visible = f < 604; pl.position.z = 0.035 + 0.35 * pull; pl.position.y = -0.36 - 0.1 * pull; pl.rotation.z = (k ? -1 : 1) * 0.25 * pull; pl.rotation.x = -0.4 * pull; });
  if (R.cork && R.corkTorn && R.corkWhole) R.cork.material = f >= 600 ? R.corkTorn : R.corkWhole;
  // note #24: no "MEIN TUNNEL" sheet any more (the user's beats: tear -> CJ's shovel -> dig)
  R.sheet.visible = false;
  // ---- the torn halves: they leave his two fists (where the card draws them at the end of the tear) and drop to the carpet
  // beside his feet in ~16 f, a little flutter, then lie flat (note #24: "objects aren't interacting with him properly")
  R.halves.forEach((h, i) => { const on = inClub && f >= S2.TEAR[1]; h.visible = on; if (!on) return;
    const side = i < 2 ? -1 : 1, g = f - S2.TEAR[1], u = Math.min(1, g / 16), ph = i * 1.7, [lx, lz] = toLens(cam, hx, hz), rx = -lz, rz = lx; // rx,rz = the lens's right on the floor
    const h0 = hitler2At(S2.TEAR[1]), fist = handW(h0[0], h0[1], side, cam), land: [number, number] = side < 0 ? [h0[0] - 0.5 - 0.16 * (i % 2), h0[1] - 0.12 + 0.1 * (i % 2)] : [h0[0] + 1.32 + 0.16 * (i % 2), h0[1] - 0.15 + 0.08 * (i % 2)]; // fixed spots clear of the hole (it opens later)
    const k = u * u * (3 - 2 * u), x = lerp(fist[0], land[0], k) + (u < 1 ? 0.04 * Math.sin(g * 0.6 + ph) : 0), zz = lerp(fist[2], land[1], k);
    h.position.set(x + (i % 2 ? 1 : -1) * 0.06 * rx, lerp(fist[1], 0.012 + 0.002 * i, u * u), zz + (i % 2 ? 1 : -1) * 0.06 * rz);
    h.rotation.set(lerp(0, -Math.PI / 2, ss(u, 0.3, 1)) + (u < 1 ? 0.3 * Math.sin(g * 0.5 + ph) : 0), Math.atan2(lx, lz) + ph * 0.2, u < 1 ? 0.25 * Math.sin(g * 0.45 + ph) : 0); });
  // ---- the van rolls into the dock bay, a little bounce on the springs
  R.van.g.position.z = vanZ(f); R.van.g.position.y = 0.012 * Math.sin(f * 0.9) * (1 - ss(f, S2.V1 + 36, S2.V1 + 44));
  // ---- the drill: crawls into the wall, the auger spinning, the rig shuddering once it bites; the hole + cracks grow from the bite
  const bite = ss(f, BITE, BITE + 10), crack = ss(f, BITE, BITE + 16);
  R.drill.g.position.z = drillZ(f); R.drill.g.position.y = bite * 0.015 * (f % 2 ? 1 : -1); R.drill.g.rotation.z = bite * 0.006 * (f % 3 - 1);
  R.drill.bit.rotation.z = f * 0.9; R.drill.beacon.rotation.y = f * 0.4;
  R.drill.hole.visible = R.drill.crack.visible = f >= BITE; R.drill.hole.scale.setScalar(0.4 + 0.6 * bite); R.drill.crack.scale.setScalar(0.25 + 0.75 * crack);
  void tmp2;
};
