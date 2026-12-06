// Model sheet for audit_frames.py: the 14-expression set on hat-less adults, front view, drawn with the same toon.ts
// code the shots use, on flat #00ff00 so the proportions (heads tall, limb width, head roundness) can be measured.
// One 300 x 500 cell per figure (the 600 x 1000 design canvas at 0.5).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, townsfolk, soldier, Expr } from "./toon";

export const EXPRS: Expr[] = ["neutral", "stern", "grin", "laugh", "whistle", "nervous", "shock", "relief", "relief_open", "dazed",
  "pained", "smile", "smile_closed", "lick"];
export const CELL_W = 300, CELL_H = 500, COLS = 7;
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * 2;

export const BenchSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("bench sheet"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#00ff00"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    EXPRS.forEach((expr, i) => {
      const o = i % 2 ? { ...townsfolk(i % 6), hat: null } : soldier(i % 4, { hat: null, rifle: false });
      g.save();
      g.translate((i % COLS) * CELL_W, Math.floor(i / COLS) * CELL_H);
      g.scale(0.5, 0.5);
      bodyFront(new Pen(g), o, { mode: "stand", expr, seed: i + 1 });
      g.restore();
    });
    continueRender(h);
  }, [h]);
  return (
    <AbsoluteFill style={{ background: "#00ff00" }}>
      <canvas ref={ref} width={SHEET_W} height={SHEET_H} />
    </AbsoluteFill>
  );
};
