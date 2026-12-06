// Edison vs Tesla: cast sheet v1 (2026-11-12). Every character script v10 needs, drawn by the shared engine toon.ts
// from the user's photo refs (out/edison/realrefs: Tesla c.1890, Edison, 1889 convicts in stripes, a striped costume),
// coloured, in 1890 dress. One 300 x 650 cell per figure. Story props (the chair, the coil, the bulb, the contract) come next.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, FrontOpts, Outfit, TESLA, EDISON, BANKER, guard1890, convict, witness } from "../../engine/toon";
import { POINT, PALM_UP, ONE_UP, SHRUG, LAUGH_BELLY, MENACE_L, MENACE_R, mir } from "../../engine/arms";

export const CELL_W = 300, CELL_H = 650, COLS = 8;
type Cell = { label: string; o?: Outfit; f?: FrontOpts };
const HIPS: FrontOpts["arms"] = { l: { e: [-0.55, 0.42], h: [-0.36, 0.8], hold: "fist" }, r: { e: [0.55, 0.42], h: [0.36, 0.8], hold: "fist" } };
const BEHIND: FrontOpts["arms"] = { l: { e: [-0.42, 0.42], h: [-0.2, 0.86], hold: "fist", front: false }, r: { e: [0.42, 0.42], h: [0.2, 0.86], hold: "fist", front: false } };
export const CAST: Cell[] = [
  { label: "Tesla: neutral", o: TESLA, f: { expr: "neutral" } },
  { label: "Tesla: 'Pull the lever, I'm busy'", o: TESLA, f: { expr: "smug", talk: 1, facing: 0.5, arms: { r: PALM_UP } } },
  { label: "Tesla: calm, 3/4", o: TESLA, f: { expr: "smile_closed", facing: -0.6, arms: BEHIND } },
  { label: "Tesla: walks", o: TESLA, f: { expr: "neutral", mode: "march", phase: 0.3, facing: 0.6 } },
  { label: "Edison: neutral", o: EDISON, f: { expr: "stern" } },
  { label: "Edison: 'Get off my chair!'", o: EDISON, f: { expr: "yell", talk: 3, facing: 0.5, arms: { r: POINT } } },
  { label: "Edison: angry", o: EDISON, f: { expr: "angry", facing: -0.5, arms: { l: MENACE_L, r: MENACE_R } } },
  { label: "Edison: shock, runs", o: EDISON, f: { expr: "shock", mode: "march", phase: 0.6, facing: -0.6 } },
  { label: "banker: the contract", o: BANKER, f: { expr: "smug", facing: 0.5, arms: { r: PALM_UP } } },
  { label: "banker: neutral", o: BANKER, f: { expr: "neutral", facing: -0.4, arms: HIPS } },
  { label: "guard: 'Why isn't he dead?'", o: guard1890(0), f: { expr: "shock", talk: 2, facing: 0.5, arms: { l: ONE_UP } } },
  { label: "guard: stern", o: guard1890(0), f: { expr: "stern", facing: -0.4, arms: BEHIND } },
  { label: "guard 2", o: guard1890(1), f: { expr: "neutral", facing: 0.4, arms: HIPS } },
  { label: "death-row man: neutral", o: convict(0), f: { expr: "neutral" } },
  { label: "death-row: 'hasn't finished yet'", o: convict(0), f: { expr: "sly", talk: 1, facing: 0.5, arms: SHRUG } },
  { label: "death-row: 'can I have his chair?'", o: convict(0), f: { expr: "grin", facing: -0.5, arms: { r: POINT } } },
  { label: "convict 2", o: convict(1), f: { expr: "nervous", facing: 0.5 } },
  { label: "convict 3", o: convict(2), f: { expr: "laugh", facing: -0.4, tilt: 10, arms: { l: LAUGH_BELLY, r: mir(LAUGH_BELLY) } } },
  ...[0, 1, 2, 3].map((v): Cell => ({ label: `witness ${v + 1}`, o: witness(v), f: { expr: (["stern", "nervous", "shock", "neutral"] as const)[v], facing: [0.5, -0.5, 0.4, -0.4][v], arms: [BEHIND, undefined, HIPS, BEHIND][v] } })),
];
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * Math.ceil(CAST.length / COLS);
export const EdisonCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("edison cast"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    CAST.forEach((c, i) => {
      const x = (i % COLS) * CELL_W, y = Math.floor(i / COLS) * CELL_H;
      g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, CELL_W, CELL_H);
      g.save(); g.translate(x, y + 150); g.scale(0.5, 0.5);
      if (c.o) bodyFront(new Pen(g), c.o, { mode: "stand", seed: i + 1, ...c.f });
      g.restore();
      g.fillStyle = "#241726"; g.font = "bold 16px Arial"; g.fillText(c.label, x + 8, y + 26);
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};
