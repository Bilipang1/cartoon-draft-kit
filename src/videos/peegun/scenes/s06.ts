// Scene 06 (storyboard s15-s16), f1124-1240: "The officer lowers his binoculars and yells, 'The hell? Why are they peeing in
// their gun?'" s15: side-on, he lowers the glasses, the jaw drops, the whistle falls on its cord, he leans in on "hell".
// s16: he grabs F by the collar and yells the viewer's question in his face, jabbing at the hill; F shrugs.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, framed, body, headOf, union } from "../../_fast/shots";
import { put, gait } from "../../../engine/act";
import { A, mir, REST_L, REST_R, SHRUG, POINT } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import type { World } from "../world";
import { MARK, seg, lerp, h, fire } from "../world";
import { O, F, M } from "../people";

const GLASS = { l: A([-0.3, 0.2], [-0.07, -0.28], "grab"), r: mir(A([-0.3, 0.2], [-0.07, -0.28], "grab")) };
const OFACE: V3 = [MARK.O[0], MARK.O[1] + 1.62, MARK.O[2] + 0.12];
type Own = { bino: THREE.Group; whistle: THREE.Mesh };

export const scene: Scene<World, Own> = {
  n: 6,
  shots: [
    { id: 15, a: 1124, b: 1195, light: "day", place: "germans", join: "dissolve" },
    { id: 16, a: 1195, b: 1241, light: "day", place: "germans", join: "dissolve" },
  ],
  cams: {
    // §7 a reaction is acted on the face: the eyes go first, then the jaw; slow push, closest on "hell"
    15: take(framed("Oside", headOf(MARK.O), { az: 78, el: 2, k: 0.3 }, { az: 72, el: 2, k: 0.42 }, 1124, 1195, 0.2, { face: true })),
    // §6 the viewer's question said by a character; §2 the pull back makes room for the jabbing arm
    16: take(framed("OF", union(body(MARK.O), body(MARK.F)), { az: 20, el: 4, k: 0.74 }, { az: 26, el: 8, k: 0.56 }, 1195, 1241)),
  },
  stage: (out, id, f, t, cam) => {
    const low = seg(f, 1137, 1150);
    const arms = id === 16 ? { l: A([0.35, 0.15], [0.7, 0.2], "grab"), r: POINT } : low < 0.5 ? GLASS : { l: REST_L, r: REST_R };
    put(out, cam, t, O, "O", 3, ...MARK.O, { arms, expr: f < 1146 ? "stern" : "shock", swaps: [1146 / 30], tilt: id === 15 ? 6 * seg(f, 1185, 1192) : 0,
      ...(f >= 1187 ? { speech: [1187, 1241, 0] as [number, number, number] } : {}) }, id === 16 ? [1, 0.3] : [0, 1]);
    put(out, cam, t, F, "F", 4, ...MARK.F, { expr: id === 16 ? "nervous" : "neutral", arms: id === 16 && f > 1218 ? SHRUG : { l: REST_L, r: REST_R } }, id === 16 ? [-1, 0.3] : [0, 1]);
    // his men far up the slope, still running
    for (let i = 0; i < 8; i++) { const d = (g: number) => 0.17 * (g - 1124), x = -5 + (i % 4) * 3.2, z = -60 + d(f) - 2.4 * Math.floor(i / 4); put(out, cam, t, M(i), "M" + i, 10 + i, x, h(x, z), z, { ...gait(d, 1124, f, "run", 5, i * 0.13) }, [0, 1]); }
  },
  build: (g) => {
    const blk = new THREE.MeshLambertMaterial({ color: "#2a2628" }), bino = new THREE.Group(); bino.name = "pg_bino";
    for (const x of [-0.045, 0.045]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.14, 12).rotateX(Math.PI / 2), blk); c.position.x = x; bino.add(c); }
    g.add(bino);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.07, 8).rotateX(Math.PI / 2), new THREE.MeshLambertMaterial({ color: "#d9d4c4" })); w.name = "pg_whistle"; g.add(w);
    return { bino, whistle: w };
  },
  pose: (o, id, f, _t, _cam, W) => {
    fire(W, W.gun, f, false);
    const low = seg(f, 1137, 1150); o.bino.visible = id === 15;
    o.bino.position.set(OFACE[0] + (id === 16 ? 0.4 : 0), lerp(OFACE[1], MARK.O[1] + 1.2, id === 16 ? 0 : low) + (id === 16 ? 0.2 : 0), OFACE[2] + 0.12);
    // the whistle drops out of his mouth when the jaw drops (f1146) and swings on its cord
    const drop = seg(f, 1146, 1152), sw = f > 1152 ? 0.05 * Math.sin((f - 1152) * 0.45) * Math.exp(-(f - 1152) / 30) : 0;
    o.whistle.position.set(OFACE[0] + sw, OFACE[1] - 0.12 - 0.4 * drop, OFACE[2] + 0.1);
  },
  keepNear: ["pg_bino", "pg_whistle"],
};
