import { FPS, V3 } from "../../engine/math";
import { timeline, Key, ShotDef, Dof } from "../../engine/camera";
import type { Fg } from "../../engine/plug";
import { N, LEN, CX } from "./scene";
export { FPS };
export type { V3 };
export const TOTAL = N * LEN;
export const SHOTS: ShotDef[] = Array.from({ length: N }, (_, k) => ({ id: k + 1, a: k * LEN, b: (k + 1) * LEN, light: "day", place: "bench" }));
/** a 3/4 view from the lens-right with a slow push (every hold creeps) */
export const CAMS: Record<number, Key[]> = Object.fromEntries(SHOTS.map((s, k) => [s.id, [{ f: s.a, cut: true, s: (f: number) => {
  const u = (f - s.a) / LEN;
  return { pos: [CX(k) + 2.9 - 0.25 * u, 1.75, 0.6 - 0.35 * u] as V3, look: [CX(k) - 0.1, 0.95, -4.2] as V3, fov: 46, roll: 0 };
} }] as Key[]]));
export const WHIP_CUTS: Record<number, [number, number]> = {};
export const WHIPS: [number, number][] = [];
export const KICKS: [number, number][] = [];
export const YAW: Record<number, number> = {};
export const FLY_WIN: Record<number, [number, number, number]> = {};
export const DOF: Dof[] = SHOTS.map((s) => ({ id: s.id, f: s.a, cInf: 0 }));
export const FOREGROUND: Fg[] = [];
export const TL = timeline({ SHOTS, CAMS, WHIP_CUTS, WHIPS, KICKS, YAW, FLY_WIN, DOF });
export const { shotOf, camAt } = TL;
