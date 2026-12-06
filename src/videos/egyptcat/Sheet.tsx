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

// Egypt cast sheet (look check only): the new outfits, posed arms and cats on a sand background
import { persian, archer, PHARAOH, KING, PRIEST, villager, catArt, chariotArt, FrontOpts, Outfit } from "./toon";
type CastCell = { o?: Outfit; f?: FrontOpts; cat?: Parameters<typeof catArt>[4]; chariot?: boolean };
export const CAST: CastCell[] = [
  { o: persian(0), f: { expr: "grin", arms: { l: { e: [-0.3, -0.6], h: [0.06, -1.3] }, r: { e: [0.3, -0.6], h: [-0.06, -1.3], hold: "cat", coat: 0 } } } },
  { o: persian(1), f: { expr: "neutral", arms: { l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "shield" }, r: { e: [0.3, -0.5], h: [0.05, -1.25], hold: "cat1", coat: 1 } } } },
  { o: persian(2), f: { expr: "laugh" } },
  { o: KING, f: { expr: "smug", talk: 2, arms: { r: { e: [0.3, 0.1], h: [0.45, -0.2], hold: "open" } } } },
  { o: archer(0), f: { expr: "stern", arms: { l: { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bow" } } } },
  { o: archer(1), f: { expr: "laugh", arms: { l: { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bow" } } } },
  { o: PHARAOH, f: { expr: "yell", talk: 3, arms: { r: { e: [0.3, -0.2], h: [0.35, -0.65], hold: "fist" } } } },
  { o: PHARAOH, f: { expr: "smug" } },
  { o: PRIEST, f: { expr: "smile_closed" } },
  { o: villager(0), f: { expr: "angry", arms: { r: { e: [0.3, -0.1], h: [0.3, -0.55], hold: "torch" } } } },
  { o: villager(1), f: { expr: "shock" } },
  { cat: { coat: 0, pose: "sit" } }, { cat: { coat: 1, pose: "lick" } }, { cat: { coat: 4, pose: "sit", mood: "cute" } },
  { cat: { coat: 2, pose: "walk", phase: 0.2 } }, { cat: { coat: 3, pose: "held" } }, { cat: { coat: 5, pose: "sit", statue: true } }, { chariot: true },
];
export const EgyptCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("egypt cast"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e8cf9a"; g.fillRect(0, 0, SHEET_W, SHEET_H * 1.5);
    CAST.forEach((c, i) => {
      g.save();
      g.translate((i % COLS) * CELL_W, Math.floor(i / COLS) * CELL_H);
      g.scale(0.5, 0.5);
      const p = new Pen(g);
      if (c.o) bodyFront(p, c.o, { mode: "stand", seed: i + 1, ...c.f });
      else if (c.cat) catArt(p, 300, 975, 1.6, c.cat);
      else if (c.chariot) { g.scale(0.5, 0.5); g.translate(0, 975); chariotArt(p, 0.1, 0); }
      g.restore();
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#e8cf9a" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H * 1.5} /></AbsoluteFill>;
};
