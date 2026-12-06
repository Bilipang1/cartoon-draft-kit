// Scene 08 (storyboard s20-s22), f1504-1784: "And the gun beside theirs stopped because there was no water left on the entire
// hill to cool it. So the crew refills their tank with pee. And the gun keeps firing until the Germans give up and run back
// down the hill." s20: the drooped dead gun, D1's canteen gives one drop; the lens rises over the dry hill to the water
// cart on its side. s21: framing K: the hook's buckets come back FULL, passed up and poured through a funnel.
// s22: the lens rides the bullets down the hill: the charge skids to a stop, one after another, and runs back.
import * as THREE from "three";
import type { Scene } from "../../_fast/film";
import { take, framed, claim, body, union } from "../../_fast/shots";
import { put, gait } from "../../../engine/act";
import { A, mir, PUSH_L, PUSH_R, REST_L, REST_R, SHRUG } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import type { World } from "../world";
import { SUN_S, MARK, BAYS, seg, sm, lerp, lerp3, hop, h, GY, fire, pee, hip, worldOf } from "../world";
import { G, P, L, D1, D2, O, F, M, tommy } from "../people";
import { makeCut, poseCut, onGun, Cut } from "../cutaway";

const FLY = { l: A([-0.2, 0.45], [-0.05, 0.72], "fist"), r: mir(A([-0.2, 0.45], [-0.05, 0.72], "fist")) };
const UP2 = { l: A([-0.3, 0.05], [-0.2, -0.35], "grab"), r: mir(A([-0.3, 0.05], [-0.2, -0.35], "grab")) };
const PTOP: V3 = [-0.72, 1.1, -1.08], LTOP = MARK.Gtop;
/** s21: the bucket chain: men along the trench east of the gun pass the full buckets up to L on the parapet, ~5 f apart */
const CHAIN = [2.2, 3.2, 4.2, 5.2, 6.2];
/** s22: the charge comes up below our wire at 5 m/s, each man skids to a stop (f1722 + 3 i), looks round, runs back at 6 m/s */
const STOP = (i: number) => 1722 + 3 * i;
const zMan = (i: number, f: number) => {
  const z0 = -30 - 2.4 * Math.floor(i / 4), s = STOP(i), up = 0.17 * (Math.min(f, s) - 1685) + 0.08 * Math.max(0, Math.min(f, s + 4) - s);
  return z0 + up - 0.2 * Math.max(0, f - (s + 14));
};
const xMan = (i: number) => -5 + (i % 4) * 3.2 + 0.7 * Math.sin(i);
const dMan = (i: number) => (g: number) => { let d = 0; for (let k = 1686; k <= g; k++) d += Math.abs(zMan(i, k) - zMan(i, k - 1)); return d; };
/** s20b crane: in front of one man in his bay (the bay at x 3.6), then up and back until the line of bays runs off into the distance */
const dryCam = (f: number) => {
  // one smooth rise straight up and a little back from behind him, the aim sliding from him to the far end of the line
  // the aim stays on him while the lens rises (he sinks down the frame), then slides along the line (never sweeps over the near walls)
  const u = sm(seg(f, 1572, 1604)), v = sm(seg(f, 1590, 1628)), drift = seg(f, 1550, 1574);
  const pos: V3 = [lerp(3.9 - 0.3 * drift, 4.6, u), lerp(1.55, 7.5, u), lerp(3.2 - 0.3 * drift, 7.2, u)], look: V3 = lerp3([3.7, 1.25, -0.4], [-8, 0.9, -0.5], v);
  return { pos, look, fov: lerp(36, 44, u), roll: 0 };
};
/** s22 (review 2026-12-01: the old end was their backs on dark grass): over our firing gun down at the charge, then the lens
 *  swings round over them to the downhill side so the faces show as they skid, turn and run AT the lens, under fire, helmets flying */
const midZ = (f: number) => { let z = 0; for (let i = 0; i < 8; i++) z += zMan(i, f); return z / 8; };
const flight = (f: number) => {
  // the last beat holds on ONE man (man 5) running at the lens, shocked, his helmet already gone
  const k5 = sm(seg(f, 1744, 1772)), cx = lerp(0, xMan(5), k5), mz = lerp(midZ(f), zMan(5, f), k5), c: V3 = [cx, h(cx, mz) + 1.2, mz];
  // the swing goes UP and over their heads (never through them), lands low in front; then they run AT the lens (it backs off slower than they run)
  const th = Math.PI * sm(seg(f, 1704, 1732)), d = lerp(8, 3.8, sm(seg(f, 1740, 1784)));
  const ox = cx + 0.6 * Math.sin(th), oz = mz + d * Math.cos(th);
  const orbit: V3 = [ox, h(ox, oz) + lerp(2.2, 1.45, seg(f, 1736, 1760)) + 5 * Math.sin(th), oz];
  // start: just behind our muzzle, the gun big in the near frame, looking down the slope at them
  const near: V3 = [0.7, 1.55, -2.6], k = sm(seg(f, 1685, 1704));
  const pos = lerp3(near, orbit, k), look = lerp3([0, 1.0, -14], c, sm(seg(f, 1685, 1700)));
  return { pos, look, fov: lerp(50, 46, seg(f, 1738, 1785)), roll: 0 };
};
type Own = { dead: Cut; funnel: THREE.Mesh; can: THREE.Mesh };

export const scene: Scene<World, Own> = {
  n: 8,
  shots: [
    { id: 20, a: 1504, b: 1550, light: "day", place: "deadnest", sunW: SUN_S, join: "dissolve" },
    { id: 25, a: 1550, b: 1626, light: "day", place: "crest", join: "cut" },
    { id: 21, a: 1626, b: 1685, light: "day", place: "nest", join: "dissolve" },
    { id: 22, a: 1685, b: 1785, light: "day", place: "flight", sunW: SUN_S, join: "dissolve" },
  ],
  cams: {
    // §2 up leaves the room, and a pull back is a number: from one gun to the whole dry hill, widest on "entire hill"
    20: take(
      framed("drooped", union(body(MARK.D1), body(MARK.D2)), { az: 186, el: 14, k: 0.66 }, { az: 182, el: 20, k: 0.6 }, 1504, 1550),
    ),
    // review 2026-12-01 (the empty valley wide said nothing): hard cut on "there was no water" to one man in his bay, his bucket upside down, shrugging;
    // "left on the entire hill" (f1577-1609): the lens cranes up and back along the line: every bay the same
    25: take(claim("dryhill", 1550, 1626, dryCam, { c: [3.6, 1.1, -0.4], s: [1.4, 1.9, 1] }, 0.05)),
    // §2 the same framing as the hook's buckets with one change: now they are full and their use is known
    21: take(framed("chain", { c: [1.5, 1.6, -0.7], s: [4.2, 1.9, 1.2] }, { az: 24, el: 10, k: 0.62, sides: true }, { az: 14, el: 14, k: 0.78, sides: true }, 1626, 1685, 0.2)),
    // §2 the lens goes with the thing that is fired; §8 the end is on the action
    22: take(claim("bullets", 1685, 1785, flight, (f) => ({ c: [1, h(1, zMan(0, f)) + 0.9, zMan(0, f) - 1], s: [12, 1.8, 4] }), 0.08)),
  },
  stage: (out, id, f, t, cam) => {
    if (id === 25) {
      // every bay: he looks at his empty bucket, then shrugs (the near one on "water", the rest down the line as the lens rises)
      BAYS.forEach((x, i) => { const d = x === 3.6 ? 1568 : 1584 + Math.abs(x - 3.6) * 0.6; put(out, cam, t, tommy(i), "B" + i, 10 + i, x, 0, -0.3, { arms: f > d ? SHRUG : { l: REST_L, r: REST_R }, expr: f > d ? "nervous" : "stern", swaps: [d / 30] }, [0.25 * Math.sin(i), 1]); });
      return;
    }
    if (id === 20) {
      const pour = f >= 1512 && f < 1540;
      put(out, cam, t, D1, "D1", 1, ...MARK.D1, { expr: "pained", arms: pour ? { l: REST_L, r: A([0.35, 0.0], [0.5, -0.35], "grab") } : { l: REST_L, r: REST_R } }, [0.5, -1]);
      put(out, cam, t, D2, "D2", 2, ...MARK.D2, { expr: "dazed", arms: { l: PUSH_L, r: PUSH_R } }, [-0.5, -1]);
      put(out, cam, t, P, "P", 3, ...PTOP, { arms: FLY, expr: "smile_closed" }, [0.45, -1]);
      put(out, cam, t, G, "G", 4, ...MARK.P, { crouch: 0.28, arms: { l: PUSH_L, r: PUSH_R } }, [0, -1]);
      return;
    }
    if (id === 21) {
      put(out, cam, t, G, "G", 4, ...MARK.P, { crouch: 0.28, arms: { l: PUSH_L, r: PUSH_R }, expr: "smile_closed" }, [0, -1]);
      put(out, cam, t, L, "L", 5, ...LTOP, { arms: UP2, expr: "grin", headTilt: f > 1640 && f < 1652 ? 8 * Math.sin((f - 1640) * 0.6) : 0 }, [-1, -0.2]);
      CHAIN.forEach((x, i) => put(out, cam, t, tommy(i), "B" + i, 10 + i, x, 0, -0.3, { expr: i % 2 ? "grin" : "smile", arms: UP2, crouch: 0.1 * Math.sin(f * 0.4 + i) }, [-1, -0.3]));
      return;
    }
    // s22: the charge stops one man after another, looks round, turns and runs back down; O far below with the whistle hanging
    for (let i = 0; i < 8; i++) {
      const x = xMan(i), z = zMan(i, f), back = f > STOP(i) + 12, look = f > STOP(i) && !back;
      put(out, cam, t, M(i), "M" + i, 10 + i, x, h(x, z), z, { ...(look ? {} : gait(dMan(i), 1685, f, "run", 5, i * 0.13)), expr: back ? "shock" : look ? "nervous" : "stern", arms: back ? { l: REST_L, r: REST_R } : { l: PUSH_L, r: PUSH_R } }, back ? [0, -1] : look ? [i % 2 ? 1 : -1, 0.3] : [0, 1]);
    }

  },
  build: (g) => {
    const dead = makeCut("cutdead2"); g.add(dead.g);
    const funnel = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 14, 1, true).rotateX(Math.PI), new THREE.MeshLambertMaterial({ color: "#c8cdd2", side: THREE.DoubleSide }));
    funnel.name = "pg_funnel"; g.add(funnel);
    const can = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), new THREE.MeshLambertMaterial({ color: "#6a7a4a" })); can.name = "pg_canteen"; g.add(can);
    return { dead, funnel, can };
  },
  pose: (o, id, f, _t, _cam, W) => {
    W.sheet.visible = false; o.dead.g.visible = false; o.funnel.visible = false; o.can.visible = false;
    onGun(o.dead, W.dead); poseCut(o.dead, { lid: 1, level: 0, heat: id === 20 ? lerp(2, 0.6, seg(f, 1504, 1580)) : 0.4, bend: 1 }); W.dead.g.visible = true;
    fire(W, W.gun, f, id !== 21);
    if (id === 22) {
      // "keeps firing": bullet kicks of dirt round their feet the whole time (behind them once they run)
      for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
        const ph = ((f + i * 3.7 + j * 4) % 9) / 9, x = xMan(i) + 0.5 * Math.sin(i * 3 + j * 2 + Math.floor((f + i * 3.7 + j * 4) / 9)), z = zMan(i, f) + (f > STOP(i) + 12 ? 0.9 : -0.6) + 0.3 * j;
        W.puffs.at(i * 2 + j, [x, h(x, z) + 0.1 + 0.5 * ph, z], 0.3 + 0.8 * Math.sin(Math.PI * ph));
      }
      // two helmets pop off as their men turn and bolt (pool slots 58, 59: two of the old helmets on the slope)
      [2, 5].forEach((i, n) => { const a = f - (STOP(i) + 12); if (a < 0) return; const x = xMan(i), z0 = zMan(i, STOP(i) + 12), b = Math.min(a, 22);
        W.helmets.at(58 + n, [x + 0.03 * b * (n ? 1 : -1), h(x, z0) + 1.75 + 0.14 * b - 0.0075 * b * b, z0 + 0.04 * b], 1, [b * 0.45, 0, b * 0.3 * (n ? 1 : -1)]); });
    }
    const fill = worldOf(W.gun.filler);
    if (id === 20) { // D1's canteen held upside down over the barrel: one drop
      const hand: V3 = [MARK.D1[0] + 0.45, 1.75, MARK.D1[2] - 0.45];
      o.can.visible = f < 1550; o.can.position.set(...hand); o.can.rotation.z = Math.PI * seg(f, 1508, 1514);
      if (f >= 1520 && f < 1534) W.drops.at(0, [hand[0], hand[1] - 0.1 - 0.4 * seg(f, 1520, 1532), hand[2]], 2);
      if (f < 1550) pee(W, 0, hip(PTOP, [0.45, -1]), [fill[0], fill[1] + 0.03, fill[2]], f, 3);
      return;
    }
    if (id === 25) { // an empty bucket upside down on the parapet by every man
      BAYS.forEach((x, i) => W.buckets.at(i, [x + 0.45, 1.1 + 0.13, -0.75], 1, [Math.PI, 0, 0.1 * Math.sin(i)]));
      return;
    }
    if (id === 21) { // the buckets come back full: passed up the chain to L, tipped into the funnel in the filler hole
      o.funnel.visible = true; o.funnel.position.set(fill[0], fill[1] + 0.11, fill[2]);
      const lh: V3 = [LTOP[0] - 0.25, LTOP[1] + 1.15, LTOP[2]];
      for (let k = 0; k < 8; k++) {
        const t0 = 1626 + 6 * k, u = (f - t0) / 22; if (u < 0 || u > 1.35) continue;
        const path = u < 1 ? hop([CHAIN[CHAIN.length - 1] + 0.3, 1.35, -0.4], lh, 0.2, u) : lh, tip = seg(u, 0.95, 1.15);
        const b = W.buckets.at(k, path, 1, [0, 0, tip * 1.9]);
        b.visible = u < 1.3;
        if (tip > 0.4 && u < 1.3) pee(W, 1 + k, [lh[0] - 0.1, lh[1] + 0.1, lh[2]], [fill[0], fill[1] + 0.18, fill[2]], f, 0);
      }
      return;
    }
  },
  keepNear: ["cutdead2", "pg_funnel", "pg_canteen"],
};
