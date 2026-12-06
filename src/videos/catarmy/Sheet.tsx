// Model sheet for audit_frames.py: the 14-expression set on hat-less adults, front view, drawn with the same toon.ts
// code the shots use, on flat #00ff00 so the proportions (heads tall, limb width, head roundness) can be measured.
// One 300 x 500 cell per figure (the 600 x 1000 design canvas at 0.5).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, townsfolk, soldier, Expr } from "../../engine/toon";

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

// Cat Army cast sheet (look check): the plain uniforms, props in hand, cats, the storyboard's marks, on sand
import { persian, archer, spearman, PHARAOH, KING, PRIEST, villager, catArt, chariotArt, bodySide, FrontOpts, Outfit } from "../../engine/toon";
void bodySide;
import { fxLaugh, fxQuestion, fxSurprise, fxAngry, fxNoArrow, fxNumber, fxMotion } from "../../engine/marks";
type CastCell = { o?: Outfit; f?: FrontOpts; side?: boolean; cat?: Parameters<typeof catArt>[4]; chariot?: boolean; mark?: (p: Pen) => void };
// r9: the cast as the film uses it (skill builds 3.5 heads; cats held at the chest; no side-run, no speech bubble)
const CHEST = (coat: number): FrontOpts["arms"] => ({ l: { e: [-0.3, 0.35], h: [0, 0], front: true }, r: { e: [0.3, 0.35], h: [-0.17, 0.55], hold: "cat", coat, front: true } });
export const CAST: CastCell[] = [
  { o: KING, f: { expr: "smug", arms: { l: { e: [-0.3, 0.35], h: [0, 0], front: true }, r: { e: [0.3, 0.35], h: [-0.2, 0.6], hold: "cat", coat: 0, front: true, size: 1.15 } } } },
  { o: KING, f: { expr: "laugh", facing: 1, arms: { r: { e: [0.3, 0.35], h: [0.3, 0.55], hold: "cat1", coat: 0 }, l: { e: [-0.45, -0.05], h: [-0.88, -0.22], hold: "open" } } } },
  { o: persian(0), f: { expr: "neutral", arms: { l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "shield" }, r: { e: [0.42, -0.35], h: [0.45, -0.85], hold: "cat1", coat: 1, sharp: true } } } },
  { o: persian(1), f: { expr: "laugh", facing: -1, arms: { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } } } },
  { o: persian(2), f: { expr: "nervous", arms: CHEST(3) } },
  { o: archer(0), f: { expr: "stern", facing: 1, arms: { l: { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bow" } } } },
  { o: archer(1), f: { expr: "laugh", arms: { l: { e: [-0.3, 0.3], h: [-0.34, 0.6], front: true, hold: "bow" }, r: { e: [0.3, 0.1], h: [0.55, 0.32], hold: "point" } } } },
  { o: spearman(2), f: { expr: "stern", arms: { l: { e: [-0.25, 0.35], h: [0.05, 0.55], front: true, hold: "eshield" }, r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "spear" } } } },
  { o: PHARAOH, f: { expr: "yell", talk: 3, arms: { l: { e: [-0.42, -0.35], h: [-0.55, -0.95], hold: "open" }, r: { e: [0.42, -0.35], h: [0.55, -0.95], hold: "open" } } } },
  { o: PHARAOH, f: { expr: "smug", arms: { r: { e: [0.36, -0.1], h: [0.6, -0.4], hold: "open" } } } },
  { o: PRIEST, f: { expr: "smile_closed" } },
  { o: villager(0), f: { expr: "whistle", arms: { r: { e: [0.3, 0.3], h: [0.4, 0.55], hold: "basket" } } } },
  { o: villager(1), f: { expr: "angry", arms: { r: { e: [0.3, -0.3], h: [0.25, -0.85], hold: "point" } } } },
  { o: villager(2), f: { expr: "shock" } },
  { cat: { coat: 0, pose: "sit" } }, { cat: { coat: 1, pose: "lick" } }, { cat: { coat: 0, pose: "sit", mood: "cute" } },
  { cat: { coat: 2, pose: "walk", phase: 0.2 } }, { cat: { coat: 5, pose: "sit", statue: true } }, { chariot: true },
  { mark: (p) => fxLaugh(p) }, { mark: fxQuestion }, { mark: fxSurprise }, { mark: fxAngry }, { mark: fxNoArrow }, { mark: fxMotion },
  { mark: (p) => { p.g.scale(0.55, 0.55); fxNumber(p, "20,000"); } },
];
export const EgyptCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("cat cast"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e8cf9a"; g.fillRect(0, 0, SHEET_W, SHEET_H * 2);
    CAST.forEach((c, i) => {
      g.save();
      g.translate((i % COLS) * CELL_W, Math.floor(i / COLS) * CELL_H);
      g.scale(0.5, 0.5);
      const p = new Pen(g);
      if (c.o && c.side) bodySide(p, c.o, { mode: "run", phase: 0.3, expr: "yell", stride: 0.78 });
      else if (c.o) bodyFront(p, c.o, { mode: "stand", seed: i + 1, ...c.f });
      else if (c.cat) catArt(p, 300, 975, 1.6, c.cat);
      else if (c.chariot) { g.scale(0.5, 0.5); g.translate(0, 975); chariotArt(p, 0.1, 0); }
      else if (c.mark) { g.translate(150, 300); c.mark(p); }
      g.restore();
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#e8cf9a" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H * 2} /></AbsoluteFill>;
};

// r10 walk test (not in the film): the new gait at 30 fps, one cycle = 20 f, at 4 walk directions + a run
import { useCurrentFrame } from "remotion";
export const WalkTest: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null), f = useCurrentFrame();
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e8cf9a"; g.fillRect(0, 0, 1500, 600);
    const cells: [Outfit, FrontOpts][] = [
      [persian(0), { mode: "march", yaw: 0, expr: "stern" }], [KING, { mode: "march", yaw: 35, facing: 0.6, expr: "smug" }],
      [archer(1), { mode: "march", yaw: 75, facing: 1, expr: "stern" }], [persian(2), { mode: "march", yaw: 150, back: true }],
      [PHARAOH, { mode: "run", yaw: 30, facing: 0.6, expr: "yell" }],
    ];
    cells.forEach(([o, op], i) => {
      g.save(); g.translate(i * 300, 0); g.scale(0.5, 0.5);
      bodyFront(new Pen(g), o, { seed: i + 2, phase: (f / (op.mode === "run" ? 14 : 20)) % 1, ...op });
      g.restore();
    });
  }, [f]);
  return <AbsoluteFill style={{ background: "#e8cf9a" }}><canvas ref={ref} width={1500} height={600} /></AbsoluteFill>;
};
