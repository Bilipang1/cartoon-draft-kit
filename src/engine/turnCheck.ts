// The engine's permanent 360 / lens-height check (rebuilt 2026-11-12: the user's best videos, not Cat Army).
// Draws the approved Harald, Weinsberg and Pudding casts standing AND walking, through -180..180 deg at lens heights
// 0 / 30 / 60, on the shared engine's toon.ts. engine_check.sh compares it pixel by pixel with out/engine/baseline.
// The old Cat Army version is backup/turnCheck_catarmy_20261112.ts.txt.
import { CAST as HARALD } from "../videos/harald/Sheet";
import { CAST as WEINSBERG } from "../videos/weinsberg/Sheet";
import { CAST as PUDDING } from "../videos/pudding/Sheet";

type Cell = { label: string; o?: unknown; f?: Record<string, unknown> };
const figs = ([...HARALD, ...WEINSBERG, ...PUDDING] as Cell[]).filter((c) => c.o);
/** every figure standing, then each walking (phase 0.25, the swing foot up): the walking 360 */
export const TURN_CAST = [
  ...figs.map((c) => ({ label: c.label, o: c.o, f: c.f })),
  ...figs.map((c) => ({ label: `${c.label} walking`, o: c.o, f: { ...c.f, mode: "march", phase: 0.25 } })),
];
