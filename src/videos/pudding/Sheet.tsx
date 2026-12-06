// Pudding short: cast sheet v1 (world build, 2026-11-10): every character the script v2 needs, drawn by the short's own
// toon.ts (Harald character engine + modern dress: glasses, ties, store vests, badges). One 300 x 650 cell per figure.
// Hand-held story props (pudding cups, the phone, labels) come in the props step.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, FrontOpts, Outfit, GUY, CASHIER, MANAGER, SALESMAN, NEIGHBOR_W, NEIGHBOR_M, DRIVER, volunteer } from "./toon";

export const CELL_W = 300, CELL_H = 650, COLS = 8;
type Cell = { label: string; o?: Outfit; f?: FrontOpts };
const BELLY: FrontOpts["arms"] = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
const CLASP: FrontOpts["arms"] = { l: { e: [-0.32, 0.3], h: [-0.03, -0.02], hold: "fist", front: true }, r: { e: [0.32, 0.3], h: [0.03, -0.02], hold: "fist", front: true } };
const EAR_R: NonNullable<FrontOpts["arms"]>["r"] = { e: [0.48, 0.12], h: [0.3, -0.5], hold: "fist", front: true }; // a hand up at the ear (the phone comes with the props)
const WHISPER: FrontOpts["arms"] = { r: { e: [0.3, 0.15], h: [0.06, -0.4], hold: "palm", front: true } };
const POINT_UP: FrontOpts["arms"] = { r: { e: [0.45, -0.2], h: [0.55, -0.75], hold: "point" } };
const HIPS: FrontOpts["arms"] = { l: { e: [-0.55, 0.42], h: [-0.36, 0.8], hold: "fist" }, r: { e: [0.55, 0.42], h: [0.36, 0.8], hold: "fist" } };
export const CAST: Cell[] = [
  { label: "the guy: neutral", o: GUY, f: { expr: "neutral" } },
  { label: "the guy: sly (the secret)", o: GUY, f: { expr: "sly", facing: 0.5, arms: HIPS } },
  { label: "the guy: walks (shopping)", o: GUY, f: { expr: "smile_closed", mode: "march", phase: 0.3, facing: 0.6 } },
  { label: "the guy: smile, 3/4", o: GUY, f: { expr: "smile", facing: -0.6, arms: CLASP } },
  { label: "cashier: 'Sir, I think...'", o: CASHIER, f: { expr: "annoyed", talk: 2, facing: 0.5, arms: { r: { e: [0.4, 0.05], h: [0.55, -0.3], hold: "open" } } } },
  { label: "cashier: shock", o: CASHIER, f: { expr: "shock", facing: -0.4 } },
  { label: "manager: on the phone", o: MANAGER, f: { expr: "nervous", talk: 1, facing: 0.5, arms: { r: EAR_R } } },
  { label: "manager: drive-by shock", o: MANAGER, f: { expr: "shock", facing: -0.5 } },
  { label: "salesman: 'one guy?'", o: SALESMAN, f: { expr: "shock", talk: 2, facing: 0.5, arms: { r: EAR_R } } },
  { label: "salesman: laughs", o: SALESMAN, f: { expr: "laugh", tilt: 12, crouch: 0.25, arms: BELLY } },
  { label: "neighbour: whispers", o: NEIGHBOR_W, f: { expr: "sly", facing: 0.6, tilt: 6, arms: WHISPER } },
  { label: "neighbour: listens", o: NEIGHBOR_W, f: { expr: "shock", facing: -0.5 } },
  { label: "neighbour: 'Save me one!'", o: NEIGHBOR_M, f: { expr: "yell", talk: 3, facing: 0.5, arms: POINT_UP } },
  { label: "neighbour: grin", o: NEIGHBOR_M, f: { expr: "grin", facing: -0.5, arms: BELLY } },
  { label: "delivery driver", o: DRIVER, f: { expr: "neutral", facing: 0.4, arms: HIPS } },
  { label: "driver: shrugs", o: DRIVER, f: { expr: "nervous", facing: -0.4, arms: { l: { e: [-0.5, 0.1], h: [-0.7, -0.15], hold: "open" }, r: { e: [0.5, 0.1], h: [0.7, -0.15], hold: "open" } } } },
  ...[0, 1, 2, 3, 4, 5].map((v): Cell => ({ label: `volunteer ${v + 1}`, o: volunteer(v), f: { expr: (["smile", "neutral", "smile_closed", "grin", "neutral", "smile"] as const)[v], facing: [0.5, -0.5, 0.3, -0.3, 0.6, -0.6][v], arms: [undefined, HIPS, undefined, BELLY, undefined, HIPS][v] } })), /* r18: CLASP on all six read as stiff T-rex arms */
];
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * Math.ceil(CAST.length / COLS);
export const PuddingCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("pudding cast"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    CAST.forEach((c, i) => {
      const x = (i % COLS) * CELL_W, y = Math.floor(i / COLS) * CELL_H;
      g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, CELL_W, CELL_H);
      g.save(); g.translate(x, y + 150); g.scale(0.5, 0.5);
      if (c.o) bodyFront(new Pen(g), c.o, { mode: "stand", seed: i + 1, ...c.f });
      g.restore();
      g.fillStyle = "#241726"; g.font = "bold 17px Arial"; g.fillText(c.label, x + 8, y + 26); /* r18: was over the feet */
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};
