// Doom scene test 2 (bar ruins): blocking + cameras only (no browser code), so check_doom_bar.mjs can measure every shot.
// Beat table: niko-cartoon/doom-tests/bar/PLAN.md. Metres, y up, the ruin's floor x -4..4, z -3.5..3, doorway in the
// front wall (z 3) at x 0.7..2.5. 30 fps.
export type V3 = [number, number, number];
export const C = { s1: 0, s2: 42, s3: 87, s4: 126, s5: 165, s6: 199, s7: 237, end: 306 };
export const TOTAL = C.end;
const cl = (u: number) => Math.max(0, Math.min(1, u));
export const easeOut = (u: number) => 1 - (1 - cl(u)) ** 2;
const L = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---- blocking ----
export const SHELF_BOTTLE: V3 = [0.62, 1.335, -3.28];
export const CRATE: V3 = [-0.55, 0, -0.62], STOOL: V3 = [0.62, 0, -0.55]; // seat centres (tops at 0.36)
export const SEAT_N: V3 = [-0.55, 0, -0.36], SEAT_R: V3 = [0.62, 0, -0.3]; // the seated cards stand at the seat fronts
export const CASE_SPOT: V3 = [1.12, 0, -0.42];
const WALK_N: [V3, V3] = [[1.1, 0, 4.5], [1.12, 0, 2.35]], WALK_R: [V3, V3] = [[1.9, 0, 4.75], [1.92, 0, 2.55]];
/** walk in (shot 1): full speed at frame 0, steps shrink, dead stop on "leaves" (f34) */
export const walkU = (f: number, lag: number) => easeOut((f - lag) / (34 - lag) * 0.92 + 0.08 * Math.min(1, f / 34));
export const nikoAt = (f: number): V3 => f < C.s4 ? L(WALK_N[0], WALK_N[1], walkU(f, 0)) : f < C.s5 ? [-0.3, 0, 0.6] : f < C.s6 ? [-0.35, 0, -1.6] : SEAT_N; // shot 4: both behind the lens
export const romanAt = (f: number): V3 => f < C.s4 ? L(WALK_R[0], WALK_R[1], walkU(f, 3)) : f < C.s5 ? [1.4, 0, 0.5] : f < C.s6 ? [0.98, 0, -2.62] : SEAT_R;
export const HEAD_Y = 1.45; // head centre standing
export const headOf = (p: V3, sit = false): V3 => [p[0], p[1] + (sit ? 1.3 : HEAD_Y), p[2]];

// ---- cameras: linear drifts (STYLE §3: full speed on frame 0, still moving at the cut); shot 7 eases out ----
export type Cam = { pos: V3; look: V3; fov: number };
const lin = (pos: V3, look: V3, fov: number, dPos: V3, dLook: V3, a: number, b: number) => (f: number): Cam => {
  const u = (f - a) / (b - a); return { pos: L(pos, [pos[0] + dPos[0], pos[1] + dPos[1], pos[2] + dPos[2]], u), look: L(look, [look[0] + dLook[0], look[1] + dLook[1], look[2] + dLook[2]], u), fov };
};
export const CAM: Record<number, (f: number) => Cam> = {
  // 1 inside, looking out the doorway; slow truck right as they come in
  1: lin([0.55, 1.5, -1.4], [1.45, 1.2, 3.4], 40, [0.22, 0, 0.05], [0.1, 0, 0], C.s1, C.s2),
  // 2 behind their backs; crane up + push: the ruin opens up
  2: lin([1.75, 1.55, 5.1], [0.7, 1.05, -2.6], 44, [-0.05, 0.22, -0.35], [0, 0.05, 0], C.s2, C.s3),
  // 3 reverse MCU two-shot, slow push
  3: lin([1.48, 1.52, 0.6], [1.5, 1.45, 2.5], 36, [0, 0, 0.09], [0, 0, 0], C.s3, C.s4),
  // 4 insert on the bottle, push in ~6 %
  4: lin([0.66, 1.4, -2.62], [0.62, 1.36, -3.28], 30, [-0.01, 0, -0.045], [0, 0, 0], C.s4, C.s5),
  // 5 MS Roman with the bottle up; small tilt up (the lift)
  5: lin([0.62, 1.3, -0.75], [0.95, 1.3, -2.62], 36, [0.02, 0.02, 0], [0, 0.12, 0], C.s5, C.s6),
  // 6 WS from the door side, slow truck left
  6: lin([0.75, 1.7, 2.55], [0.05, 0.75, -0.7], 42, [-0.3, 0, 0], [-0.12, 0, 0], C.s6, C.s7),
  // 7 closer two-shot, then the ending pull-back (eased, still moving on the last frame)
  7: (f) => { const k = easeOut((f - 252) / 110) ;
    return { pos: L([0.75, 1.05, 1.45], [1.7, 2.05, 3.6], k), look: L([0.03, 0.92, -0.5], [0.0, 0.8, -0.7], k), fov: 40 }; },
};
export const shotAt = (f: number) => (f < C.s2 ? 1 : f < C.s3 ? 2 : f < C.s4 ? 3 : f < C.s5 ? 4 : f < C.s6 ? 5 : f < C.s7 ? 6 : 7);
