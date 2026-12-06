// Scene 03 (storyboard s06-s07), f466-675: "Meanwhile, the pee splashes off the gun right into his partner's face, and the
// partner yells, 'It's in my mouth!' But the soldier keeps going and says, 'Then close it.'"
// s06: from P's side, a steady spray off the jacket over P's face; on "yells" he turns up to G and shouts, a drop in his
// mouth on "mouth". s07: close on G in profile, flat: "Then close it", one finger pushes P's jaw shut.
import type { Scene } from "../../_fast/film";
import { take, framed, body, headOf, union } from "../../_fast/shots";
import { put } from "../../../engine/act";
import { A, mir, PUSH_L, PUSH_R } from "../../../engine/arms";
import type { V3 } from "../../../engine/math";
import type { World } from "../world";
import { MARK, seg, hop, fire, pee, hip, worldOf } from "../world";
import { G, P } from "../people";

const FLY = { l: A([-0.2, 0.45], [-0.05, 0.72], "fist"), r: mir(A([-0.2, 0.45], [-0.05, 0.72], "fist")) };
const PFACE: V3 = [0, 1.42, -0.1], PHEAD = headOf([0, -0.4, -0.05]);
const GDIR: [number, number] = [-0.45, -1];
/** note #360: slow motion for the pee, never for the camera. The world clock (pee, drops, gun) drops to 20 % from "splashes"
 *  (f490-500 ramp down) to "face" (f556-566 ramp up); the camera keeps real time. pt(f) = world time in frames. */
const SLOW = 0.2, speed = (f: number) => f < 490 || f > 566 ? 1 : f < 500 ? 1 - (1 - SLOW) * seg(f, 490, 500) : f < 556 ? SLOW : SLOW + (1 - SLOW) * seg(f, 556, 566);
const PT = new Map<number, number>();
const pt = (f: number): number => { const k = Math.floor(f); if (k <= 466) return f; let v = PT.get(k); if (v === undefined) { v = 466; for (let i = 466; i < k; i++) v += speed(i + 0.5); PT.set(k, v); } return v + (f - k) * speed(f); };
/** the hero drop: off the jacket at f496, lands on P's face on "face" (f552) */
const DROP_A = 496, DROP_B = 552;

export const scene: Scene<World> = {
  n: 3,
  shots: [
    { id: 6, a: 466, b: 676, light: "day", place: "nest", join: "dissolve" },
  ],
  cams: {
    // §7 the hero is calm, the world is loud; §2 a push in is pressure on a person, closest on "mouth" (f601)
    6: take(
      framed("both", union(PHEAD, body(MARK.Gtop)), { az: -112, el: 4, k: 0.78 }, { az: -118, el: 4, k: 0.81 }, 466, 518),
      // note #360: on "right into his partner's face" the camera rushes in (12 f blend) to P's face, in real time, while the drop crawls in slow motion
      framed("drop", PHEAD, { az: -128, el: 8, k: 0.5, cy: -0.12 }, { az: -134, el: 8, k: 0.55, cy: -0.12 }, 518, 560, 0.25, { face: true }),
      framed("Pface", PHEAD, { az: -125, el: 6, k: 0.3 }, { az: -132, el: 6, k: 0.36 }, 560, 608, 0.25, { face: true }),
      // note #361: no dissolve: on "but the soldier keeps going" the camera moves back up to G (the calm one says a few words on a plain, steady shot)
      // note #365: back on G, whole, stream and all ("the soldier keeps going"), P under him; one slow push through "Then close it"
      framed("keepsgoing", union(body(MARK.Gtop), PHEAD), { az: -110, el: 5, k: 0.84 }, { az: -116, el: 5, k: 0.92 }, 608, 676),
    ),
  },
  stage: (out, id, f, t, cam) => {
    const yell = f >= 573 && f < 612, shut = f >= 664;
    put(out, cam, t, P, "P", 1, ...MARK.P, { crouch: 0.28, arms: { l: PUSH_L, r: PUSH_R },
      expr: shut ? "pained" : yell || f >= 608 ? "shock" : "pained", swaps: [573 / 30, 664 / 30],
      ...(f >= 590 && f < 610 ? { speech: [590, 610, 0] as [number, number, number] } : {}), headTilt: yell ? -6 : 0 }, yell || f >= 608 ? [0.35, -1] : [0, -1]);
    // G: never turns, eyes on the field; on "close it" (f661) one finger down onto P's jaw
    const reach = seg(f, 655, 663) * (1 - seg(f, 670, 676));
    const arms = reach > 0 ? { l: FLY.l, r: mir(A([-0.35, 0.45], [-0.55, 0.95], "point")) } : FLY; // points down at P (screen-right), the other hand stays put
    put(out, cam, t, G, "G", 2, ...MARK.Gtop, { arms, expr: "smile_closed", ...(f >= 657 ? { speech: [657, 676, 0] as [number, number, number] } : {}) }, GDIR);
  },
  pose: (_o, _id, f, _t, cam, W) => {
    const w = pt(f);
    fire(W, W.gun, Math.floor(w));
    const fill = worldOf(W.gun.filler);
    pee(W, 0, hip(MARK.Gtop, GDIR), [fill[0], fill[1] + 0.03, fill[2]], w, 5);
    // note #364 (timing): "splashes off the gun" = drops bounce UP off the jacket (slow motion); nothing reaches P's face before "face"
    if (f >= 488 && f < 560) for (let j = 0; j < 8; j++) { const ph = ((w - 488) * 0.06 + j / 8) % 1, an = j * 0.785 + 0.3; W.drops.at(26 + j, hop(fill, [fill[0] + 0.2 * Math.cos(an), fill[1] - 0.02, fill[2] + 0.2 * Math.sin(an)], 0.13, ph), 1.3); }
    // the shower to his face: launched one after another BEHIND the hero drop, so the first lands just after it on "face" (f552); one into his open mouth on "mouth" (f601)
    const T = pt(DROP_B) - pt(DROP_A);
    if (f >= DROP_A && f < 608) for (let k = 0; k < 16; k++) { if (f >= 518 && f < 566 && k % 3) continue; const ph = (w - pt(DROP_A)) / T - (k + 1) / 16; if (ph < 0) continue; W.drops.at(10 + k, hop(fill, [PFACE[0] + 0.12 * Math.sin(k * 2.3), PFACE[1] + 0.06 * Math.cos(k), PFACE[2]], 0.18, ph % 1), 1.5); }
    // the hero drop (slow motion): big, a short trail behind it, aimed a little in front of the face card so it lands ON it; a splat on the hit
    const a = pt(DROP_A), b = pt(DROP_B), d = Math.hypot(cam.position.x - PFACE[0], cam.position.y - PFACE[1], cam.position.z - PFACE[2]) || 1;
    const hit: V3 = [PFACE[0] + 0.1 * (cam.position.x - PFACE[0]) / d, PFACE[1] + 0.02, PFACE[2] + 0.1 * (cam.position.z - PFACE[2]) / d];
    const du = (w - a) / (b - a);
    if (du >= 0 && du < 1) for (let j = 0; j < 4; j++) { const uj = du - j * 0.025; if (uj >= 0) W.drops.at(41 + j, hop(fill, hit, 0.16, uj), 3.2 * (1 - 0.22 * j)); }
    if (du >= 1 && w - b < 14) { const g = (w - b) / 14; for (let j = 0; j < 10; j++) { const an = j * 0.628; W.drops.at(46 + j, [hit[0] + Math.cos(an) * 0.16 * g, hit[1] + Math.sin(an) * 0.13 * g - 0.05 * g * g, hit[2]], 1.6 * (1 - 0.6 * g)); } }
    if (f >= 594 && f < 604) W.drops.at(40, hop(fill, [PFACE[0], PFACE[1] - 0.12, PFACE[2] - 0.05], 0.3, seg(f, 594, 602)), 2.2);
  },
};
