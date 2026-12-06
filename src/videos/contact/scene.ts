// Anti-clip test bench (engine/contact.ts): seven clip cases, each its own shot, every case built twice (solver off / on).
// Not a short: a check scene for the solver. Solids are listed once here and used both to build the boxes and to solve.
import type { Solid } from "../../engine/contact";
export const N = 7, LEN = 60; // frames per case
export const CX = (k: number) => k * 12; // each case sits 12 m along x, so the shots never see each other's props
type Case = { name: string; solids: Solid[] };
const box = (name: string, x: number, y0: number, y1: number, z: number, w: number, d: number, seat = false): Solid =>
  ({ kind: "box", name, c: [x, (y0 + y1) / 2, z], h: [w / 2, (y1 - y0) / 2, d / 2], seat });
export const CASES: Case[] = [
  { name: "1 walking: the path runs straight through a crate", solids: [box("crate", CX(0) + 0.1, 0, 0.85, -4, 0.9, 0.9)] },
  { name: "2 standing at a counter, hands resting on it", solids: [box("counter", CX(1), 0, 1.0, -4.15, 1.6, 0.7)] },
  { name: "3 sitting on a bar stool", solids: [box("stool", CX(2), 0, 0.74, -4, 0.42, 0.42, true)] },
  { name: "4 a shelf at head height beside him", solids: [box("shelf", CX(3) - 0.42, 1.38, 1.46, -4, 0.6, 0.38), box("wall", CX(3) - 0.75, 0, 2.6, -4, 0.1, 2.4)] },
  { name: "5 a gap narrower than his body", solids: [box("crateL", CX(4) - 0.62, 0, 1.3, -4, 0.9, 0.9), box("crateR", CX(4) + 0.62, 0, 1.3, -4, 0.9, 0.9)] },
  { name: "6 a low beam overhead", solids: [box("beam", CX(5), 1.48, 1.7, -4, 3.2, 0.24)] },
  { name: "7 standing where a crate is", solids: [box("crate7", CX(6), 0, 0.42, -4, 0.8, 0.8)] },
];
