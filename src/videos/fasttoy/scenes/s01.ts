// Scene 01, frames 0-99: "He runs out and hides in his bunker." He sprints from the garden door at the lens (backOut),
// then the hatch is held whole while he climbs in, sinks and pulls the lid shut (keepWhole). Only this file is this scene's.
import type { Scene } from "../../_fast/film";
import { take, backOut, keepWhole } from "../../_fast/shots";
import type { World } from "../world";
import { MARK, SUN } from "../world";
import { HERO } from "../people";
import { put, gait } from "../../../engine/act";
import { A, mixA, mir, PUSH_L, PUSH_R, REST_L, REST_R } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";

const cl = (x: number) => Math.max(0, Math.min(1, x)), sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
const seg = (f: number, a: number, b: number) => sm((f - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// he stops at the hatch's WEST side (not MARK.hatchEdge): at hatchEdge the open lid stands between him and a +z lens
const STOP: V3 = [MARK.hatch[0] - 1.25, 0, MARK.hatch[2] - 0.4];
const RUN_TO = 58, D = 10.8; // 6 m/s, easing to a stop over the last 8 f
const dist = (f: number) => { const g = Math.max(0, Math.min(RUN_TO, f)); return g <= 50 ? 0.2 * g : 10 + 0.2 * (g - 50) - 0.0125 * (g - 50) ** 2; };
const DIR = (() => { const dx = STOP[0] - MARK.door[0], dz = STOP[2] - MARK.door[2], l = Math.hypot(dx, dz); return [dx / l, dz / l] as [number, number]; })();
const runAt = (d: number): V3 => [STOP[0] - DIR[0] * (D - d), 0, STOP[2] - DIR[1] * (D - d)];
// the lens path keeps creeping on after he stops, so backOut's heading never collapses
const lensPath = (f: number) => runAt(dist(f) + 0.004 * f);

/** his feet (x, y, z) after the run: onto the collar rim, down to his chest, head under, hand up, gone */
const climb = (f: number): V3 => {
  const rim = seg(f, 59, 63), drop = seg(f, 63, 70), under = seg(f, 70, 77), reach = seg(f, 79, 85), gone = seg(f, 91, 98);
  // he drops in at the hole's FRONT (lens) side: the solid collar top hides everything behind its front edge
  const x = lerp(lerp(STOP[0], MARK.hatch[0] - 0.62, rim), MARK.hatch[0], drop), z = lerp(lerp(STOP[2], MARK.hatch[2] - 0.15, rim), MARK.hatch[2] + 0.35, drop);
  const y = 0.4 * rim - 1.3 * drop - 0.45 * under + 0.2 * reach - 0.75 * gone;
  return [x, y, z];
};
const UP_R = A([0.12, -1.0], [0.08, -2.3], "grab"); // one arm straight up out of the hole (long, so the hand clears the rim)
// running arms: fists pump front-up / back-down on the stride
const PUMP_F = A([-0.32, 0.32], [-0.12, 0.08], "fist"), PUMP_B = A([-0.45, 0.42], [-0.62, 0.72], "fist");
const pump = (ph: number) => { const k = 0.5 + 0.5 * Math.sin(2 * Math.PI * ph); return { l: mixA(PUMP_F, PUMP_B, k), r: mir(mixA(PUMP_F, PUMP_B, 1 - k)) }; };

const HATCH_BOX = { c: [-0.35, 0.95, -0.35] as V3, s: [2.4, 1.9, 2.2] as V3 };

export const scene: Scene<World> = {
  n: 1,
  shots: [{ id: 1, a: 0, b: 100, light: "day", place: "garden", sunW: SUN }],
  cams: { 1: take(backOut(lensPath, 0, 62), keepWhole(() => HATCH_BOX, 62, 100, { az: 15, el: 25 })) },
  stage: (out, _id, f, t, cam) => {
    if (f < RUN_TO + 1) {
      const p = runAt(dist(f));
      const back = seg(f, 22, 27) * (1 - seg(f, 31, 36)); // one look back over his shoulder, f24-34
      const g = gait(dist, 0, f, "run", 6);
      put(out, cam, t, HERO, "man", 1, p[0], p[1], p[2], { ...g, arms: pump(g.phase), expr: f < 50 ? "nervous" : "shock", swaps: [50 / 30], ...(back > 0.01 ? { facing: 1.4 * back, look: back } : {}) }, DIR);
      return;
    }
    const p = climb(f), inHole = f >= 63;
    const reach = seg(f, 79, 85) * (1 - seg(f, 93, 98));
    const arms = !inHole ? { l: PUSH_L, r: PUSH_R } : reach > 0 ? { l: REST_L, r: mixA(REST_R, UP_R, reach) } : { l: REST_L, r: REST_R };
    const dir: [number, number] = inHole ? [0, 1] : [1, 0.3];
    const step = (g: number) => { const q = climb(g); return Math.hypot(q[0] - STOP[0], q[2] - STOP[2]); };
    put(out, cam, t, HERO, "man", 1, p[0], p[1], p[2], { ...gait(step, RUN_TO, f, "stroll", 1.5), expr: "shock", crouch: f < 63 ? 0.3 : 0, arms }, dir);
  },
  build: () => ({}),
  pose: (_own, _id, f, _t, _cam, world) => { world.lid.rotation.x = -1.9 * (1 - seg(f, 84, 96)); },
  airOf: (_id, f) => f >= 59,
  floorOf: () => -2.3, // he sinks into the hatch shaft; the lawn frames are covered by airOf
  keepNear: ["hatch", "lid"],
};
