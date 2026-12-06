// PLACEHOLDER ONLY: the shot, camera and walker below just prove the template renders. They are NOT a plan.
// Replace them with the USER's storyboard and camera words; never keep or invent shots (SKILL.md step 4).
// The short's timeline: shots, cameras, whips, kicks, depth of field. Positions in metres, y up, ground y = 0.
// Camera tools (engine/camera.ts): move (framing solver orbit), line, fly (ref-13 flight), knotPath, onSph / sphOf, bez3, tw.
// Check every camera with `node scripts/camcheck.mjs <short>` (speed, dead stops, lens too near, empty frames).
import { FPS, V3 } from "../../engine/math";
import { timeline, move, Key, ShotDef, Dof } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
export { FPS };
export type { V3 };

export const TOTAL = 150;
export const SHOTS: ShotDef[] = [{ id: 1, a: 0, b: TOTAL, light: "day", place: "plain" }];
export const CAMS: Record<number, Key[]> = {
  // one continuous move per place (CORE §3): an orbit across the pair with a slow push
  1: [{ f: 0, s: move({ P: [0.5, 1.1, 0], az: 24, el: 6, H: 1.7, k: 0.4, fov: 50 }, { az: -18 }, 0, TOTAL, 0.0015) }],
};
export const WHIP_CUTS: Record<number, [number, number]> = {};
export const WHIPS: [number, number][] = [];
export const KICKS: [number, number][] = [];
export const YAW: Record<number, number> = {};
export const FLY_WIN: Record<number, [number, number, number]> = {};
export const DOF: Dof[] = [{ id: 1, f: 0, cInf: 2 }];
export const FOREGROUND: Fg[] = [];

/** the walker: metres walked by frame f (starts at f 10, 1.3 m/s, eases to a stop) */
export const WALK = (f: number) => { const t = Math.max(0, f - 10) / FPS; return Math.min(3.4, 1.3 * t - (t > 2.4 ? 0.65 * (t - 2.4) ** 2 : 0)); };
export const WALK_FROM: V3 = [-0.2, 0, -3.2];

export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF });
export const { shotOf, camAt } = TL;
