// Scene 02 (storyboard s04-s05), f245-465: "You see, the Germans have charged this hill again and again, and theirs is
// the last gun still firing, because the gun next to theirs stopped for good this morning."
// s04 (notes #357, #358): a proper battle seen over our gun: three overlapping lines charge up the slope into its fire;
// men are hit, dive flat, stall at the wire and run; a new line rises on each "again".
// s05: from the valley, the crest, our gun the only flash; travel west to the dead gun under its sheet, D1 + D2 bowed.
import type { Scene } from "../../_fast/film";
import { take, framed, claim, body, union } from "../../_fast/shots";
import { put, gait } from "../../../engine/act";
import { A, mir, PUSH_L, PUSH_R, REST_L, REST_R, ONE_UP, POINT } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import type { World } from "../world";
import { SUN_S, MARK, seg, lerp, h, fire, worldOf, lerp3 } from "../world";
import { P, D1, D2, M, F } from "../people";

/** note #358 (round 2, one shot): a battle, not a jog. Three lines of Germans with rifles and fixed bayonets come up the slope
 *  into our gun's fire; shells burst among them (dirt thrown up, smoke left hanging); every man gets a fate he acts out:
 *  DOWN (hit: helmet off, rifle dropped, he crumples and stays down), KNEEL (drops into a shell hole, kneels and fires back:
 *  flashes at the bayonet end) or WIRE (gets to our wire, stalls, throws the rifle down and runs). Line 0 is in the fire on
 *  the first frame; lines 1-2 lie waiting in the grass and get up on "again" (297) and "and again" (320). */
const LINES = [212, 286, 310], ZS = [-24, -26, -29], NL = 9, V = 0.15, VB = 0.1, ZWIRE = -8.5;
type Fate = "down" | "kneel" | "wire";
const fr = (x: number) => x - Math.floor(x);
const man = (w: number, i: number) => {
  const k = (i * 7 + w * 3) % 10, fate: Fate = k < 4 ? "down" : k < 7 ? "kneel" : "wire", Z0 = ZS[w];
  const x = -3.0 + i * 0.66 + (w % 2) * 0.33 + 0.1 * Math.sin(i * 3 + w), t0 = LINES[w] + ((i * 5 + w * 2) % 9);
  const zStop = fate === "wire" ? ZWIRE : fate === "down" ? Z0 + 6 + 7 * fr(i * 0.37 + w * 0.21) : Z0 + 7 + 6 * fr(i * 0.53 + w * 0.17);
  const tStop = t0 + (zStop - Z0) / V, tBack = fate === "wire" ? tStop + 14 : Infinity;
  return { fate, x, t0, Z0, zStop, tStop, tBack };
};
/** how far he has run (up, then back down): a monotonic distance for the gait */
const ranOf = (w: number, i: number) => (g: number) => { const m = man(w, i); return Math.max(0, Math.min(g, m.tStop) - m.t0) * V + Math.max(0, g - m.tBack) * VB; };
const zAt = (w: number, i: number, f: number) => { const m = man(w, i); return m.Z0 + Math.max(0, Math.min(f, m.tStop) - m.t0) * V - Math.max(0, f - m.tBack) * VB; };
/** shell bursts: [frame, x, z]; one lands on each of "Germans" (264), "again" (297), "and again" (320) */
const BURSTS: [number, number, number][] = [[247, -1.8, -15], [258, 2.2, -12], [264, -0.4, -18], [277, 1.4, -16], [289, -2.6, -13], [297, 0.6, -14], [308, 2.6, -19], [320, -1.2, -16]];
const waiting = (m: { t0: number }, f: number) => f < m.t0;
/** the hill's tilt at a point (up toward +z) */
const SLOPE = (x: number, z: number) => Math.atan2(h(x, z + 0.5) - h(x, z - 0.5), 1);
const HELD = A([-0.35, 0.5], [-0.12, 0.62], "grab"), HAT_OFF = { l: HELD, r: mir(HELD) };

export const scene: Scene<World> = {
  n: 2,
  shots: [
    { id: 4, a: 245, b: 333, light: "day", place: "hill", sunW: SUN_S, join: "dissolve" },
    { id: 5, a: 333, b: 466, light: "day", place: "crest", sunW: SUN_S, join: "dissolve" },
  ],
  cams: {
    // §4 one, then many: a new wave on each "again"; §2 the slow rising pull back is a number
    // the lens high behind P's shoulder looks over the parapet and DOWN the hill: the gun and bags in the near frame, the slope falling to the valley, the waves climbing it
    // note #358: out on the slope just in front of our wire and off to the side of the attack (the flat crest hides the slope
    // from the parapet; off to the side so nobody runs through the lens), low, looking down the hill at the charge coming up; our tracers go over from behind; one slow push down at them
    4: take(claim("battle", 245, 333, (f) => { const u = seg(f, 245, 333), z = lerp(-6.5, -7.5, u), x = lerp(4.6, 4.2, u); return { pos: [x, h(x, z) + 1.5, z], look: [0.3, h(0, -15) + 1.0, -15], fov: lerp(40, 34, u), roll: 0 }; }, { c: [0.8, h(0.8, -13) + 1, -13], s: [2.4, 1.8, 4] }, 0.1)),
    // §4 small in a wide frame is how alone; §2 the travel west joins the last gun to the dead one
    5: take(
      // note #359: "the last gun still firing" (f350-389) must SHOW the gun firing: low on the slope 6-7 m in front of our nest,
      // looking up at the barrel over the parapet, its flash and tracers the brightest thing on the skyline; one slow push in
      claim("lastgun", 333, 398, (f) => {
        // 333-374 "the last gun still firing": from the east, above the parapet, looking west along the crest: our gun firing in the
        // near frame (flash, tracers down the slope), the dead nest under its sheet 14 m beyond it, both on one line; slow push.
        // 374-398 "because the gun next to theirs": slide west (24 f, never a rush) past our muzzle toward the dead nest (the hand-over looks along the crest, never into a wall)
        const u = seg(f, 333, 374), s2 = seg(f, 374, 398), w = s2 * s2 * (3 - 2 * s2);
        const x = lerp(lerp(8.4, 7.6, u), -5, w), z = lerp(lerp(-3.1, -2.9, u), -4.6, w);
        return { pos: [x, lerp(3.0, 2.6, w), z], look: [lerp(lerp(-2.4, -1.4, u), -14, w), 1.3, lerp(-0.7, -0.9, w)], fov: lerp(lerp(40, 36, u), 40, w), roll: 0 }; },
        (f) => f < 380 ? union(body(MARK.P), { c: [0, 1.35, -1.1], s: [0.3, 0.4, 1.6] }) : union(body(MARK.D1), body(MARK.D2)), 0.1),
      // "the gun next to theirs" (f398): the dead gun
      framed("deadnest", union(body(MARK.D1), body(MARK.D2)), { az: 196, el: 12, k: 0.7 }, { az: 188, el: 7, k: 0.82 }, 398, 466),
    ),
  },
  stage: (out, id, f, t, cam) => {
    if (id === 4) {
      put(out, cam, t, P, "P", 1, ...MARK.P, { crouch: 0.28, arms: { l: PUSH_L, r: PUSH_R } }, [0, -1]);
      LINES.forEach((_l, w) => {
        for (let i = 0; i < NL; i++) {
          const m = man(w, i), wait = waiting(m, f), rise = seg(f, m.t0 - 6, m.t0);
          const z = zAt(w, i, f), stopped = f >= m.tStop, back = f >= m.tBack, hitU = seg(f, m.tStop, m.tStop + 5);
          const crouch = wait ? 0.62 * (1 - rise) : !stopped ? 0 : m.fate === "down" ? 0.7 * hitU : m.fate === "kneel" ? 0.5 * hitU : back ? 0 : 0.15;
          const expr = wait || !stopped ? "stern" : m.fate === "down" ? "dazed" : m.fate === "kneel" ? "stern" : back ? "shock" : "nervous";
          // rifle at port arms (both hands across the chest) while he runs or kneels; a fallen man's hands go limp
          const PORT = { l: A([-0.3, 0.38], [0.02, 0.55], "grab"), r: A([0.3, 0.38], [0.12, 0.3], "grab") };
          const arms = m.fate === "down" && stopped ? { l: REST_L, r: REST_R } : back ? undefined : PORT;
          const sink = m.fate === "kneel" && stopped ? -0.25 * hitU : 0; // down into the shell hole
          put(out, cam, t, M(i + w), "M" + w + i, 10 + w * NL + i, m.x, h(m.x, z) + sink, z, { ...(wait || (stopped && !back) ? {} : gait(ranOf(w, i), m.t0, f, "run", 3.6)), crouch, expr, ...(arms ? { arms } : {}) }, back ? [0, -1] : [0, 1]);
        }
      });
      // their officer at the back, whistle in, waving the next line on
      const ox = 2.6, oz = -38;
      put(out, cam, t, F, "F", 40, ox, h(ox, oz), oz, { expr: "whistle", arms: { l: REST_L, r: (f >> 3) % 2 ? ONE_UP : POINT } }, [-0.2, 1]);
      return;
    }
    // the dead nest: D1 / D2 tuck the sheet, take their helmets off on "stopped for good" (f422), heads bowed
    const off = f >= 422, bow = seg(f, 422, 434);
    for (const [o, k, p, n] of [[D1, "D1", MARK.D1, 1], [D2, "D2", MARK.D2, 2]] as const) {
      const lay = k === "D1" && f > 446;
      put(out, cam, t, o, k, n, ...p, { expr: "pained", headTilt: 8 * bow, crouch: 0.15 * bow, arms: lay ? { l: HELD, r: A([0.3, 0.3], [0.55, 0.55], "grab") } : off ? HAT_OFF : { l: REST_L, r: REST_R },
        ...(off ? { hat: [0, 0.9, 0] as [number, number, number] } : {}) }, k === "D1" ? [0.5, -1] : [-0.5, -1]);
    }
    put(out, cam, t, P, "P", 3, ...MARK.P, { crouch: 0.28, arms: { l: PUSH_L, r: PUSH_R } }, [0, -1]);
  },
  pose: (_o, id, f, _t, cam, W) => {
    fire(W, W.gun, f);
    if (id === 4) {
      // helmets of the charges before this one litter the slope (pool 0-29); 30+ come off the men who go down now
      W.helmets.items.forEach((m, i) => { m.visible = i < 30; });
      let hk = 30, pk = 0, rk = 0, ck = 0;
      LINES.forEach((_l, w) => { for (let i = 0; i < NL; i++) {
        const m = man(w, i), z = zAt(w, i, f), gy = h(m.x, z), stopped = f >= m.tStop, back = f >= m.tBack, a = f - m.tStop;
        // the shell hole a kneeling man drops into (there before he gets there), tilted to the slope
        if (m.fate === "kneel" && ck < 14) { const cz = m.zStop; W.craters.at(ck++, [m.x, h(m.x, cz) + 0.03, cz - 0.1], 1, [-Math.PI / 2 - SLOPE(m.x, cz), 0, 0]); }
        // rifle + bayonet: across the chest (port arms); falls when he goes down; thrown away when he runs
        if (rk < 30) {
          const lean = waiting(m, f) ? 1.35 : 0.75;
          let c: V3 = [m.x - 0.02, gy + (stopped && m.fate === "kneel" ? 0.62 : waiting(m, f) ? 0.35 : 0.98), z + 0.16], rz = lean;
          if (m.fate === "down" && stopped) { const u = seg(f, m.tStop, m.tStop + 8); c = [m.x + 0.35 * u, lerp(c[1], gy + 0.06, u), z + 0.3]; rz = lerp(lean, 1.5, u); }
          if (back) { const u = seg(f, m.tBack - 6, m.tBack), g2 = h(m.x + 0.5, ZWIRE - 0.3); c = [m.x + 0.5 * u, lerp(c[1], g2 + 0.06, u), lerp(c[2], ZWIRE - 0.3, u)]; rz = lerp(lean, 1.5, u); }
          if (stopped && m.fate === "kneel") rz = 1.15; // levelled, firing
          W.rifles.at(rk, c, 1, [0, 0, rz]);
          W.bayonets.at(rk, [c[0] - 0.71 * Math.sin(rz), c[1] + 0.71 * Math.cos(rz), c[2]], 1, [0, 0, rz]);
          rk++;
          // the kneelers fire back: a flash at the bayonet end every ~10 frames
          if (stopped && m.fate === "kneel" && (f + i * 3) % 10 < 2) W.drops.at(40 + (i % 20), [c[0] - 0.72 * Math.sin(rz), c[1] + 0.72 * Math.cos(rz), c[2]], 5);
        }
        if (m.fate === "down" && stopped && hk < 60) { const b = Math.min(a, 14);
          W.helmets.at(hk++, a < 14 ? [m.x + 0.05 * b, gy + 1.75 + 0.12 * b - 0.012 * b * b, z + 0.04 * b] : [m.x + 0.7, h(m.x + 0.7, z + 0.56) + 0.02, z + 0.56], 1, [a < 14 ? a * 0.5 : 2.6, 0, a < 14 ? a * 0.3 : 0.4]); }
        // bullet kicks round the men still coming
        if (!stopped && f >= m.t0 && pk < 20) { const ph = fr((f + 4.3 * i + 3 * w) / 8), kz = z + 0.9 * Math.sin(i * 5 + w) - 0.4, kx = m.x + 0.6 * Math.sin(i * 2 + w * 2);
          W.puffs.at(pk++, [kx, h(kx, kz) + 0.1 + 0.45 * ph, kz], 0.2 + 0.7 * Math.sin(Math.PI * ph)); }
      } });
      // shell bursts: a fountain of dirt thrown up and falling back, then smoke that hangs and grows
      let dk = 0, sk = 0;
      BURSTS.forEach(([b0, bx, bz], n) => {
        const a = f - b0, gy = h(bx, bz); if (a < 0) return;
        if (a < 26) for (let j = 0; j < 8 && dk < 70; j++) {
          const ang = j * 0.785 + n, vy = 0.16 + 0.05 * fr(j * 0.61 + n * 0.3), vh = 0.035 + 0.02 * fr(j * 0.37 + n);
          const px = bx + Math.cos(ang) * vh * a, pz = bz + Math.sin(ang) * vh * a, y = gy + vy * a - 0.0105 * a * a;
          if (y < h(px, pz) - 0.05) continue;
          W.dirt.at(dk++, [px, y, pz], 0.8 + 0.5 * fr(j * 0.77), [a * 0.3, j, a * 0.2]);
        }
        // (kept small and short: heavy smoke whited the shot out and the ink pass draws what is behind it through it)
        if (a < 40) for (let j = 0; j < 2 && sk < 36; j++) { const u = a / 40; W.smoke.at(sk++, [bx + 0.5 * Math.sin(j * 2.3 + n) + 0.02 * a, gy + 0.5 + 3.2 * u + 0.4 * j, bz + 0.4 * Math.cos(j * 1.7 + n)], (0.7 + 1.3 * u) * (1 - 0.6 * u * u)).quaternion.copy(cam.quaternion); }
      });
      return;
    }
    // "this morning": D1 lays one cartridge on the sheet like a flower
    if (f > 446) { const top = worldOf(W.sheet), u = seg(f, 448, 462); W.cases.at(0, lerp3([MARK.D1[0] + 0.35, 1.3, MARK.D1[2] - 0.3], [top[0] + 0.05, top[1] + 0.24, top[2] + 0.2], u) as V3, 2.2, [Math.PI / 2 * u, 0, 0]); }
  },
};
