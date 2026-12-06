// "Moose" cast sheet v1 (2026-11-16, user: "black man wearing a green shirt with a hat, big fat guy"). An ORIGINAL character
// for the user's crew-betrayal story (not a game character): heavyset, dark brown skin, green short-sleeve camp shirt over a
// cream tee, khaki trousers, white sneakers, a straw pork-pie hat with a dark band, clean-shaven, no glasses.
// Drawn by the shared engine toon.ts, one cell per look, like ghost/Sheet.tsx.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit } from "../../engine/toon";
import { POINT, PALM_UP, ONE_UP, SHRUG, LAUGH_BELLY, MENACE_L, MENACE_R, REST_L, REST_R, mir } from "../../engine/arms";

export const MOOSE: Outfit = { jacket: "#3f8f55", buttons: "#efe6cf", pants: "#c4ad80", boots: "#f2efe8", trousers: true,
  hat: "fedora", cap: "#dcc184", backHair: "#1c1614", skin: "#7a4a30", build: "stout",
  face: { long: 1.0, narrow: 1.08, taper: 0.02, jaw: 2.6, brow: 1.15, nose: true, ears: true, folds: true } };

export const CELL_W = 300, CELL_H = 650, COLS = 6;
type Cell = { label: string; o?: Outfit; f?: FrontOpts; s?: SideOpts };
const HIPS: FrontOpts["arms"] = { l: { e: [-0.55, 0.42], h: [-0.36, 0.8], hold: "fist" }, r: { e: [0.55, 0.42], h: [0.36, 0.8], hold: "fist" } };
export const CAST: Cell[] = [
  { label: "Moose: neutral", o: MOOSE, f: { expr: "neutral", arms: { l: REST_L, r: REST_R } } },
  { label: "smile, 3/4", o: MOOSE, f: { expr: "smile", facing: 0.4, arms: HIPS } },
  { label: "belly laugh", o: MOOSE, f: { expr: "laugh", facing: -0.3, tilt: 8, arms: { l: LAUGH_BELLY, r: mir(LAUGH_BELLY) } } },
  { label: "talks, palm up", o: MOOSE, f: { expr: "grin", talk: 2, facing: 0.5, arms: { r: PALM_UP } } },
  { label: "smug (the schemer)", o: MOOSE, f: { expr: "smug", facing: -0.4, arms: { l: MENACE_L, r: MENACE_R } } },
  { label: "sly", o: MOOSE, f: { expr: "sly", facing: 0.3 } },
  { label: "angry, points", o: MOOSE, f: { expr: "angry", talk: 3, facing: 0.5, arms: { r: POINT } } },
  { label: "shock", o: MOOSE, f: { expr: "shock", facing: -0.3, arms: SHRUG } },
  { label: "nervous", o: MOOSE, f: { expr: "nervous", facing: 0.4, arms: SHRUG } },
  { label: "one finger up", o: MOOSE, f: { expr: "stern", talk: 1, facing: -0.5, arms: { l: ONE_UP } } },
  { label: "walks", o: MOOSE, f: { expr: "neutral", mode: "march", phase: 0.35, facing: 0.5 } },
  { label: "runs", o: MOOSE, f: { expr: "shock", mode: "run", phase: 0.6, facing: -0.5 } },
  { label: "back view", o: MOOSE, f: { expr: "neutral", back: true, facing: 0 } },
  { label: "side: stand", o: MOOSE, s: { expr: "neutral", mode: "stand" } },
  { label: "side: walk", o: MOOSE, s: { expr: "neutral", mode: "march", phase: 0.3 } },
  { label: "side: run", o: MOOSE, s: { expr: "shock", mode: "run", phase: 0.6 } },
];
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * Math.ceil(CAST.length / COLS);
export const MooseCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("moose cast"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    CAST.forEach((c, i) => {
      const x = (i % COLS) * CELL_W, y = Math.floor(i / COLS) * CELL_H;
      g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, CELL_W, CELL_H);
      g.save(); g.translate(x, y + 150); g.scale(0.5, 0.5);
      if (c.o && c.s) bodySide(new Pen(g), c.o, { seed: i + 1, ...c.s });
      else if (c.o) bodyFront(new Pen(g), c.o, { mode: "stand", seed: i + 1, ...c.f });
      g.restore();
      g.fillStyle = "#241726"; g.font = "bold 16px Arial"; g.fillText(c.label, x + 8, y + 26);
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};
/** the turn sheet cast (TurnSheet.tsx): standing once */
export const TURN_CAST: Cell[] = [{ label: "Moose", o: MOOSE, f: { expr: "neutral" } }];
