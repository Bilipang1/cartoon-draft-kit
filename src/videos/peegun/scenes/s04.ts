// Scene 04 (storyboard s08-s10), f676-862: "At the bottom of the hill, a German officer watches the last machine gun through
// his binoculars, sure the gun will stop any minute now."
// s08: the lens flies from our gun low down the hill to O on his crate. s09: side-on he lifts the binoculars on "watches".
// s09b: their double round view: our nest far up the hill, the gun flashing. s10: back on him: smirk, whistle in his teeth.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, framed, claim, body, headOf, union } from "../../_fast/shots";
import { put } from "../../../engine/act";
import { A, mir, REST_L, REST_R } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import type { World } from "../world";
import { SUN_S, MARK, GY, seg, sm, lerp, h, fire, pee, hip, worldOf } from "../world";
import { G, P, O, F, M } from "../people";

const GLASS = { l: A([-0.3, 0.2], [-0.07, -0.28], "grab"), r: mir(A([-0.3, 0.2], [-0.07, -0.28], "grab")) }; // both hands at his eyes
const OFACE: V3 = [MARK.O[0], MARK.O[1] + 1.62, MARK.O[2] + 0.12];
const flight = (f: number) => {
  // off the hilltop and out over the valley: the lens keeps its height while the ground falls 27 m away under it, then drops to O.
  // note #362: a fast eased dive that is AT the bottom of the hill on "hill" (f702), then a slow push on to O through "a German officer"
  const u = 1 - (1 - seg(f, 676, 702)) ** 3, z = lerp(-4, -112, u) - 1.8 * seg(f, 702, 733), x = lerp(0.6, 4.4, u), y = Math.max(h(x, z) + 2.2, lerp(5, GY + 2.3, u));
  const ahead: V3 = [x, y - 7, z - 24], aim = sm(seg(f, 682, 698)), look = [0, 1, 2].map((i) => lerp(ahead[i], OFACE[i], aim)) as V3;
  return { pos: [x, y, z] as V3, look, fov: 48, roll: 0 };
};
const POVPOS: V3 = [MARK.O[0], MARK.O[1] + 1.65, MARK.O[2] + 0.3], POVLOOK: V3 = [0.35, 1.7, -0.7];
type Own = { bino: THREE.Group; mask: THREE.Mesh; whistle: THREE.Mesh };
const maskTex = () => { // black with two round holes side by side (the binoculars' view)
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; const x = c.getContext("2d")!;
  x.fillStyle = "#0d0a0c"; x.fillRect(0, 0, 1080, 1920); x.globalCompositeOperation = "destination-out";
  for (const cx of [432, 648]) { x.beginPath(); x.arc(cx, 960, 104, 0, Math.PI * 2); x.fill(); } // the card is twice the frame: holes sit in its middle half
  return new THREE.CanvasTexture(c);
};

export const scene: Scene<World, Own> = {
  n: 4,
  shots: [
    { id: 8, a: 676, b: 733, light: "day", place: "flight", sunW: SUN_S, join: "dissolve" },
    { id: 9, a: 733, b: 756, light: "day", place: "germans", join: "dissolve" },
    { id: 23, a: 756, b: 800, light: "day", place: "pov", join: "dissolve" },
    { id: 10, a: 800, b: 863, light: "day", place: "germans", join: "dissolve" },
  ],
  cams: {
    // §2 travel joins a cause to its effect: from the gun to the man waiting for it to stop
    8: take(claim("flight", 676, 733, flight, body(MARK.O), 0.02)),
    // §2 going into a thing changes the world without a cut: the push carries on into the glasses
    9: take(framed("Oside", headOf(MARK.O), { az: 84, el: 2, k: 0.32 }, { az: 80, el: 2, k: 0.44 }, 733, 756, 0.2, { face: true })),
    23: take(claim("pov", 756, 800, (f) => ({ pos: POVPOS, look: POVLOOK, fov: lerp(3.4, 2.8, seg(f, 756, 800)), roll: 0 }), { c: POVLOOK, s: [1.6, 2.2, 1] }, 0.3)),
    // §7 the enemy is having fun; his calm is the pressure
    10: take(framed("OF", union(body(MARK.O), body(MARK.F)), { az: 28, el: 14, k: 0.6 }, { az: 34, el: 12, k: 0.68 }, 800, 863)),
  },
  stage: (out, id, f, t, cam) => {
    if (id === 23) { // what he sees: our nest, G on the parapet, P firing
      put(out, cam, t, P, "P", 1, ...MARK.P, { crouch: 0.28 }, [0, -1]);
      put(out, cam, t, G, "G", 2, ...MARK.Gtop, { expr: "smile_closed" }, [-0.45, -1]);
      return;
    }
    const lift = id === 9 ? seg(f, 734, 746) : id === 23 || (id === 10 && f < 820) ? 1 : 0;
    const arms = lift > 0.5 ? GLASS : id === 8 && f > 712 ? { l: REST_L, r: A([0.3, 0.2], [0.06, -0.22], "grab") } : { l: REST_L, r: REST_R };
    put(out, cam, t, O, "O", 3, ...MARK.O, { arms, expr: id === 8 ? (f > 714 ? "lick" : "stern") : id === 10 && f > 812 ? "grin" : "stern", swaps: [714 / 30, 812 / 30], tap: id === 10 ? f : undefined }, [0, 1]);
    put(out, cam, t, F, "F", 4, ...MARK.F, { expr: "neutral", ...(id === 10 && f > 838 ? { headTilt: 6 * Math.sin((f - 838) * 0.5) } : {}) }, id === 10 ? [-1, 0.3] : [0, 1]);
    for (let i = 0; i < 8; i++) { const x = -6 + i * 2.1; put(out, cam, t, M(i), "M" + i, 10 + i, x, GY, MARK.O[2] - 0.9 - 0.4 * (i % 2), { crouch: 0.55, expr: "nervous" }, [0, 1]); }
  },
  build: (g) => {
    const blk = new THREE.MeshLambertMaterial({ color: "#2a2628" });
    const bino = new THREE.Group(); bino.name = "pg_bino";
    for (const x of [-0.045, 0.045]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.14, 12).rotateX(Math.PI / 2), blk); c.position.x = x; bino.add(c); }
    g.add(bino);
    const mask = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maskTex(), transparent: true, depthTest: false, depthWrite: false, fog: false }));
    mask.name = "pg_binomask"; mask.renderOrder = 999; mask.frustumCulled = false; g.add(mask);
    const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 8).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#d9d4c4" }));
    whistle.name = "pg_whistle"; g.add(whistle);
    return { bino, mask, whistle };
  },
  pose: (o, id, f, _t, cam, W) => {
    fire(W, W.gun, f, id === 23);
    if (id === 23) { const fill = worldOf(W.gun.filler); pee(W, 0, hip(MARK.Gtop, [-0.45, -1]), [fill[0], fill[1] + 0.03, fill[2]], f, 4); }
    // binoculars: on his chest, lifted to his eyes on "watches"
    const lift = id === 9 ? seg(f, 734, 746) : id === 23 || (id === 10 && f < 820) ? 1 : id === 10 ? 1 - seg(f, 820, 828) : 0;
    o.bino.position.set(OFACE[0], lerp(MARK.O[1] + 1.25, OFACE[1], lift), OFACE[2] + 0.12);
    // the round view: a black card with two holes held in front of the lens; it opens and closes with a scale
    o.mask.visible = id === 23; // only the POV: the engine aims with a vertical lens shift, so the frame centre is the look ray, not the camera axis
    if (o.mask.visible) {
      const open = seg(f, 756, 763) * (1 - seg(f, 793, 800)), d = 1.2, hgt = 2 * d * Math.tan((cam.fov * Math.PI) / 360) * 2;
      const dir = new THREE.Vector3(POVLOOK[0] - POVPOS[0], POVLOOK[1] - POVPOS[1], POVLOOK[2] - POVPOS[2]).normalize();
      o.mask.position.set(...POVPOS).addScaledVector(dir, d); o.mask.lookAt(...POVPOS);
      const s = hgt / Math.max(0.05, open); o.mask.scale.set(s * 0.5625, s, 1);
    }
    // the whistle goes between his teeth on "stop" (f831)
    o.whistle.visible = id === 10 && f >= 829;
    o.whistle.position.set(OFACE[0], OFACE[1] - 0.12, OFACE[2] + 0.1);
  },
  keepNear: ["pg_bino", "pg_binomask", "pg_whistle"],
};
