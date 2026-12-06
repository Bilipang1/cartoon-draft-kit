// Scene 07 (storyboard s17-s19), f1241-1503: "You see, this gun fires hundreds of bullets a minute, so it has a special water
// tank on its barrel to keep it cool. But once that tank runs dry, the barrel gets so hot it bends like it's melting."
// s17: the story stops: our gun close and side-on, the belt racing in, cases pouring into a heap that grows on "hundreds".
// s18: the jacket opens like a drawing cut in half: water round the thin barrel; a burst glows red, the water cools it.
// s19: the same cut-away on the DEAD gun (sheet gone): it drains on "dry", glows on "so hot", sags on "bends".
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, framed, body, union } from "../../_fast/shots";
import { put } from "../../../engine/act";
import { A, PUSH_L, PUSH_R } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import type { World } from "../world";
import { MARK, seg, lerp, fire, worldOf } from "../world";
import { P, D1, D2 } from "../people";
import { makeCut, poseCut, onGun, Cut } from "../cutaway";

const JACKET = (at: V3) => ({ c: [at[0], at[1] + 0.02, at[2] - 0.9] as V3, s: [0.24, 0.24, 1.0] as V3 });
const HEAP: V3 = [0.16, 0, -0.5];
const FAN_L = (f: number) => A([-0.45, 0.1], [-0.55 + 0.25 * Math.sin(f * 1.1), -0.35], "grab");
type Own = { cut: Cut; dead: Cut; heap: THREE.Mesh };

export const scene: Scene<World, Own> = {
  n: 7,
  shots: [
    { id: 17, a: 1241, b: 1310, light: "day", place: "gun", join: "cut" },
    { id: 18, a: 1310, b: 1388, light: "day", place: "cutaway", join: "dissolve" },
    { id: 19, a: 1388, b: 1504, light: "day", place: "deadcut", join: "dissolve" },
  ],
  cams: {
    // §3 the story stops at its peak for the lesson; §4 the heap of cases is "hundreds": pull back as it grows
    17: take(framed("gunheap", union(JACKET(MARK.gun), { c: HEAP, s: [0.5, 0.3, 0.5] }), { az: -128, el: 10, k: 0.42, sides: true }, { az: -134, el: 12, k: 0.5, sides: true }, 1241, 1310)),
    // §6 the explanation is on the object: one cut-away shows inside and outside; looked at from above, the barrel runs up the frame
    18: take(framed("cut", JACKET(MARK.gun), { az: 200, el: 52, k: 0.5 }, { az: 188, el: 48, k: 0.66 }, 1310, 1388)),
    // §5 colour on the object makes an invisible thing visible; §2 the same framing with one change: water, then none
    19: take(framed("deadcut", union(JACKET(MARK.dead), { c: [MARK.dead[0], 1.75, MARK.D1[2]], s: [2.2, 0.7, 0.4] }), { az: 200, el: 34, k: 0.5 }, { az: 192, el: 30, k: 0.6 }, 1388, 1504)),
  },
  stage: (out, id, f, t, cam) => {
    if (id === 17) { put(out, cam, t, P, "P", 1, ...MARK.P, { crouch: 0.28, arms: { l: PUSH_L, r: PUSH_R }, expr: "stern" }, [0, -1]); return; }
    if (id !== 19) return;
    // D1 / D2 fan the barrel with their helmets, faster and faster from "so hot"; jump back on "bends"
    const back = seg(f, 1478, 1486), fan = f >= 1450 && f < 1480;
    for (const [o, k, p, n, s] of [[D1, "D1", MARK.D1, 1, 1], [D2, "D2", MARK.D2, 2, -1]] as const) {
      put(out, cam, t, o, k, n, p[0] - 0.3 * s * back, 0.25 * Math.sin(Math.PI * back), p[2] + 0.5 * back,
        { expr: f < 1450 ? "nervous" : f < 1478 ? "pained" : "shock", swaps: [1450 / 30, 1478 / 30], crouch: fan ? 0.15 : 0, arms: fan ? { l: FAN_L(f * (1 + (f - 1450) / 30)), r: PUSH_R } : { l: PUSH_L, r: PUSH_R },
          hat: fan ? [0, 0.9, 0] : undefined }, [-0.5 * s, -1]);
    }
  },
  build: (g) => {
    const cut = makeCut("cutgun"), dead = makeCut("cutdead"); g.add(cut.g, dead.g);
    const heap = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.25, 16).translate(0, 0.125, 0), new THREE.MeshLambertMaterial({ color: "#e0b040" })); heap.name = "pg_heap"; g.add(heap);
    return { cut, dead, heap };
  },
  pose: (o, id, f, _t, _cam, W) => {
    o.cut.g.visible = o.dead.g.visible = false; o.heap.visible = false;
    if (id === 17) {
      fire(W, W.gun, f);
      // the belt into the gun: rounds sliding from the box into the receiver; empty cases dropping into the heap
      const r = worldOf(W.gun.g); const rate = f < 1276 ? 2 : 1;
      for (let i = 0; i < 10; i++) { const u = ((f * 0.12 + i * 0.1) % 1); W.cases.at(i, [r[0] + 0.24 - 0.12 * u, r[1] - 0.04, r[2] - 0.25], 1.4, [0, 0, Math.PI / 2]); }
      const grow = seg(f, 1270, 1305);
      for (let i = 0; i < 30; i += rate) { const u = ((f * 0.09 + i * 0.033) % 1); W.cases.at(10 + i, [r[0] + 0.04 + 0.05 * Math.sin(i), r[1] - 0.15 - 1.1 * u * u, r[2] - 0.15 + 0.05 * Math.cos(i * 2)], 1.4, [i, u * 8, 0]); }
      o.heap.visible = true; o.heap.position.set(...HEAP); o.heap.scale.set(0.3 + 1.2 * grow, 0.2 + 1.6 * grow, 0.3 + 1.2 * grow);
      return;
    }
    if (id === 18) {
      onGun(o.cut, W.gun);
      const burst = seg(f, 1372, 1378) * (1 - seg(f, 1381, 1388));
      poseCut(o.cut, { lid: 1 - seg(f, 1312, 1326), level: 0.82, heat: 1.2 * burst, bend: 0, ripple: f >= 1337 ? (f - 1337) * 0.6 : 0, t: f });
      if (burst > 0.2) fire(W, W.gun, f, false);
      return;
    }
    // s19: the dead gun's sheet is gone, it is opened the same way
    W.sheet.visible = false; onGun(o.dead, W.dead);
    poseCut(o.dead, { lid: 0, level: 0.82 * (1 - seg(f, 1418, 1434)), heat: 3 * seg(f, 1447, 1474), bend: seg(f, 1477, 1500), t: f });

  },
  keepNear: ["cutgun", "cutdead", "pg_heap"],
};
