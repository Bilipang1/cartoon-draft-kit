// Scene 02, frames 100-199: "But the bomb lands right in his backyard." The fat bomb falls nose first onto the lawn
// beside the shut hatch (followDown), then the hit: a white flash and a dust ring round the hatch (keepWhole).
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, followDown, keepWhole } from "../../_fast/shots";
import type { Box } from "../../_fast/shots";
import { lam } from "../../../engine/build";
import type { V3 } from "../../../engine/math";
import { MARK, SUN } from "../world";
import type { World } from "../world";

const A = 100, B = 200, HIT = 174, DROP = 13; // slow cartoon fall: the lens keeps the lawn under it in view from "lands" (f132) on
const SIZE: V3 = [1.5, 3.2, 1.5];
const nose = (f: number) => { const u = Math.min(1, Math.max(0, (f - A) / (HIT - A))); return DROP * (1 - u * u); };
/** the bomb's centre (nose down, so the centre is half its height above the nose) */
const fall = (f: number): V3 => [MARK.bombHit[0], nose(f) + SIZE[1] / 2, MARK.bombHit[2]];
/** the dust ring: centred between the hit and the hatch, so the hatch sits in its middle; it slows to a held picture */
const RC: V3 = [(MARK.bombHit[0] + MARK.hatch[0]) / 2, 0.35, (MARK.bombHit[2] + MARK.hatch[2]) / 2];
const R = (f: number) => { const u = Math.min(1, Math.max(0, (f - HIT) / (B - 1 - HIT))); return 0.6 + 4.2 * (1 - (1 - u) ** 2.5); };
const ring = (f: number): Box => ({ c: RC, s: [2 * R(f) + 1, 1.2, 2 * R(f) + 1] });

type Own = { bomb: THREE.Group; flash: THREE.Mesh; dust: THREE.Mesh; floor: THREE.Mesh; puffs: THREE.Mesh[] };

const paint = (key: string, color: string) => lam("fasttoy_" + key, () => ({ color }));
const part = (g: THREE.Object3D, name: string, geo: THREE.BufferGeometry, m: THREE.Material, y: number) => {
  const p = new THREE.Mesh(geo, m); p.name = name; p.position.y = y; g.add(p); return p;
};
/** HERO: Fat Man, nose at the group's origin, the box tail up. 1.5 wide x 3.2 tall. */
const buildBomb = () => {
  const g = new THREE.Group(); g.name = "fatman";
  const body = paint("fm_body", "#d6b23a"), dark = paint("fm_dark", "#262420"), tail = paint("fm_tail", "#9c8a3c");
  part(g, "fatman_nose", new THREE.SphereGeometry(0.75, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), body, 0.75);
  part(g, "fatman_mid", new THREE.CylinderGeometry(0.75, 0.75, 0.5, 28), body, 1.0);
  part(g, "fatman_top", new THREE.SphereGeometry(0.75, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.75, 1), body, 1.25);
  for (const y of [0.78, 1.22]) part(g, "fatman_band", new THREE.CylinderGeometry(0.765, 0.765, 0.09, 28), dark, y); // seam bands
  part(g, "fatman_neck", new THREE.CylinderGeometry(0.32, 0.55, 0.5, 20), tail, 2.0);
  // the box tail: four outer plates and a cross of fins inside
  const TY = 2.75, TH = 0.9, W = 1.45, T = 0.04;
  for (const [x, z, w, d] of [[0, W / 2, W, T], [0, -W / 2, W, T], [W / 2, 0, T, W], [-W / 2, 0, T, W]] as const) {
    const p = part(g, "fatman_tailbox", new THREE.BoxGeometry(w, TH, d), tail, TY); p.position.x = x; p.position.z = z;
  }
  part(g, "fatman_fin", new THREE.BoxGeometry(W, TH, T), tail, TY).rotation.y = Math.PI / 4;
  part(g, "fatman_fin", new THREE.BoxGeometry(W, TH, T), tail, TY).rotation.y = -Math.PI / 4;
  return g;
};

export const scene: Scene<World, Own> = {
  n: 2,
  shots: [{ id: 2, a: A, b: B, light: "day", place: "garden", sunW: SUN }],
  cams: {
    2: take(
      followDown(fall, SIZE, A, 150, { az: 29, el0: 20, el1: 42, k0: 0.45, k1: 0.24 }),
      keepWhole(ring, HIT, B, { az: 30, el: 55, k: 0.6 }),
    ),
  },
  stage: () => {},
  build: (g) => {
    const bomb = buildBomb(); g.add(bomb);
    const flash = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, depthWrite: false }));
    flash.name = "fx_flash"; flash.position.set(MARK.bombHit[0], 1, MARK.bombHit[2]); g.add(flash);
    const dust = new THREE.Mesh(new THREE.TorusGeometry(1, 0.22, 10, 64).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#cdb68c", transparent: true }));
    dust.name = "fx_dustring"; dust.position.set(...RC); g.add(dust);
    const floor = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#b9a37a", transparent: true, opacity: 0.55, depthWrite: false }));
    floor.name = "fx_dustfloor"; floor.position.set(RC[0], 0.03, RC[2]); g.add(floor);
    const puffM = new THREE.MeshLambertMaterial({ color: "#d8c39a" });
    const puffs = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), puffM); m.name = "fx_dustpuff"; m.userData.a = (i / 16) * Math.PI * 2 + 0.3 * Math.sin(i * 7.1); m.userData.s = 0.8 + 0.4 * ((i * 37) % 10) / 10; g.add(m); return m; });
    return { bomb, flash, dust, floor, puffs };
  },
  pose: (o, _id, f, _t, _cam, world) => {
    world.lid.rotation.x = 0; // scene 01 shut it
    const c = fall(f); o.bomb.position.set(c[0], c[1] - SIZE[1] / 2, c[2]); o.bomb.rotation.y = 0.004 * (Math.min(f, HIT) - A);
    const fl = f - HIT; // white flash, 4 frames
    o.flash.visible = fl >= 0 && fl < 4;
    // hidden fx are shrunk too: the geometry checks see invisible meshes, and an unposed puff sits on the hatch
    o.flash.scale.setScalar(1e-3); for (const p of [o.dust, o.floor, ...o.puffs]) p.scale.setScalar(1e-3);
    if (o.flash.visible) { o.flash.scale.setScalar(3 + 2.5 * fl); (o.flash.material as THREE.MeshBasicMaterial).opacity = [1, 1, 0.7, 0.35][fl]; }
    const on = f >= HIT + 2; // dust shows as the flash fades
    o.dust.visible = o.floor.visible = on; for (const p of o.puffs) p.visible = on;
    if (on) {
      const r = R(f); o.dust.scale.set(r, 1.6 + 0.25 * r, r);
      o.floor.scale.set(r, 1, r);
      for (const p of o.puffs) { const a = p.userData.a, s = p.userData.s * (0.35 + 0.12 * r); p.position.set(RC[0] + Math.sin(a) * r, 0.25 + 0.4 * s, RC[2] + Math.cos(a) * r); p.scale.set(s, 0.8 * s, s); }
    }
  },
  solids: [{ kind: "cyl", c: [MARK.bombHit[0], 0, MARK.bombHit[2]], r: 0.75, y1: 3.2, name: "fatman" }],
  keepNear: ["fatman", "fatman_nose", "fatman_mid", "fatman_top", "fatman_band", "fatman_neck", "fatman_tailbox", "fatman_fin", "fx_flash", "fx_dustring"],
};
