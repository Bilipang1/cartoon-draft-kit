// Weinsberg cast sheet (look check before animating): every character, pose, prop and mark the shot plan uses, drawn
// with the same toon.ts code the film uses. One 300 x 650 cell per figure (the 600 x 1000 design at 0.5, + headroom).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, bodySide, FrontOpts, Outfit, CONRAD, FREDERICK, guard, townsman, wife, sackGround, cradle, fxBurst } from "./toon";
import { fxLaugh, fxSurprise, fxAngry } from "./marks";

export const CELL_W = 300, CELL_H = 650, COLS = 8;
type Cell = { label: string; o?: Outfit; f?: FrontOpts; draw?: (p: Pen) => void; mark?: (p: Pen) => void };
const fist = (x: number, y: number, front = false) => ({ e: [x * 0.6, 0.35] as [number, number], h: [x, y] as [number, number], hold: "fist" as const, front });
const SACK_ARMS: FrontOpts["arms"] = { l: { e: [-0.12, 0.42], h: [0.22, 0.06], hold: "fist", front: true }, r: { e: [0.46, 0.22], h: [0.34, -0.02], hold: "fist", front: true } }; // both fists grip the neck on her right shoulder
const BELLY: FrontOpts["arms"] = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
const CLASP: FrontOpts["arms"] = { l: { e: [-0.32, 0.3], h: [-0.03, -0.02], hold: "fist", front: true }, r: { e: [0.32, 0.3], h: [0.03, -0.02], hold: "fist", front: true } };
const UP: FrontOpts["arms"] = { l: { e: [-0.4, -0.3], h: [-0.25, -0.8], hold: "open" }, r: { e: [0.4, -0.3], h: [0.25, -0.8], hold: "open" } };
const PINNED: FrontOpts["arms"] = { l: fist(-0.2, 0.75, true), r: fist(0.2, 0.75, true) };
export const CAST: Cell[] = [
  { label: "king: blade at the crowd", o: CONRAD, f: { expr: "stern", facing: 0.6, arms: { r: { e: [0.4, 0.15], h: [0.55, 0.3], hold: "sword" } } } },
  { label: "king: arms crossed", o: CONRAD, f: { expr: "smug", arms: { l: { e: [-0.32, 0.42], h: [0.18, 0.52], hold: "fist", front: true }, r: { e: [0.32, 0.42], h: [-0.18, 0.46], hold: "fist", front: true } } } },
  { label: "king: the smack", o: CONRAD, f: { expr: "annoyed", facing: 0.8, tilt: 6, arms: { r: { e: [0.45, -0.25], h: [0.85, -0.45], hold: "palm" } } } },
  { label: "king: laughs", o: CONRAD, f: { expr: "laugh", tilt: -5, arms: BELLY } },
  { label: "king: romantic, wink", o: CONRAD, f: { expr: "wink", facing: 0.6, arms: { r: { e: [0.3, 0.35], h: [-0.12, 0.42], hold: "palm", front: true }, l: { e: [-0.42, 0.1], h: [-0.75, 0.05], hold: "open" } } } },
  { label: "brother: 'cheating!'", o: FREDERICK, f: { expr: "yell", talk: 3, facing: 0.7, arms: { r: { e: [0.45, 0.02], h: [0.85, -0.1], hold: "point" }, l: { e: [-0.4, -0.3], h: [-0.3, -0.75], hold: "fist" } } } },
  { label: "guard (you): spear", o: guard(0), f: { expr: "neutral", arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "spear" } } } },
  { label: "guard: reaches", o: guard(0), f: { expr: "nervous", facing: 0.8, tilt: 7, arms: { r: { e: [0.45, 0.1], h: [0.85, 0.2], hold: "grab" }, l: { e: [-0.32, 0.3], h: [-0.42, 0.5], hold: "spear" } } } },
  { label: "guard: HUUHHH", o: guard(0), f: { expr: "shock", hat: [0, -0.25, -8], arms: UP } },
  { label: "guard 2", o: guard(1), f: { expr: "stern", facing: -0.6, arms: { l: { e: [-0.32, 0.3], h: [-0.42, 0.5], hold: "spear" } } } },
  { label: "soldier laughing", o: guard(2), f: { expr: "laugh", tilt: 12, crouch: 0.3, arms: BELLY } },
  { label: "soldier glares", o: guard(3), f: { expr: "annoyed", facing: 0.7, arms: { r: { e: [0.3, 0.35], h: [0.3, 0.3], hold: "sword", front: true } } } },
  { label: "townsman begs (kneel)", draw: (p) => bodySide(p, townsman(0), { mode: "kneel", pose: 0.2, expr: "beg" }) },
  { label: "townsman begs 2", draw: (p) => bodySide(p, townsman(1), { mode: "kneel", pose: 0.6, expr: "nervous" }) },
  { label: "husband tied", o: townsman(2), f: { expr: "shock", rope: true, arms: PINNED } },
  { label: "husband jealous", o: townsman(3), f: { expr: "annoyed", arms: { l: { e: [-0.32, 0.42], h: [0.18, 0.52], hold: "fist", front: true }, r: { e: [0.32, 0.42], h: [-0.18, 0.46], hold: "fist", front: true } } } },
  { label: "wife: plain sack", o: wife(0), f: { expr: "neutral", mode: "march", phase: 0.25, yaw: 20, facing: 0.4, tilt: 8, arms: SACK_ARMS } },
  { label: "wife: lumpy sack", o: wife(1), f: { expr: "pained", mode: "march", phase: 0.6, tilt: 9, arms: SACK_ARMS } },
  { label: "wife: long sack", o: wife(2), f: { expr: "nervous", mode: "march", phase: 0.1, tilt: 12, arms: SACK_ARMS } },
  { label: "wife: wiggling sack", o: wife(3), f: { expr: "whistle", mode: "march", phase: 0.4, tilt: 7, arms: SACK_ARMS } },
  { label: "wife: swoons", o: wife(4), f: { expr: "swoon", tilt: -4, arms: CLASP } },
  { label: "wife: sly idea", o: wife(5), f: { expr: "sly", facing: 0.8 } },
  { label: "wife: rests", o: wife(3), f: { expr: "relief", mode: "sit", seat: 0.3, arms: { r: { e: [0.4, -0.1], h: [0.3, -0.45], hold: "palm" } } } },
  { label: "wife: stuffs him in", o: wife(1), f: { expr: "stern", tilt: 14, crouch: 0.3, arms: { l: { e: [-0.4, 0.1], h: [-0.8, 0.2], hold: "palm" }, r: { e: [0.4, 0.1], h: [0.8, 0.2], hold: "palm" } } } },
  { label: "husband pops out", draw: (p) => sackGround(p, { o: townsman(4), f: { expr: "yell", talk: 3, arms: UP } }, { cover: 0.62 }) },
  { label: "husband shoved in", draw: (p) => sackGround(p, { o: townsman(5), f: { expr: "shock", rope: true, arms: PINNED } }, { cover: 0.38 }) },
  { label: "carried like a baby", draw: (p) => cradle(p, wife(0), { expr: "smile_closed" }, townsman(1), { expr: "nervous", arms: PINNED }) },
  { label: "smack star", mark: (p) => fxBurst(p, 0.4) },
  { label: "laugh mark", mark: (p) => fxLaugh(p) },
  { label: "shock / angry", mark: (p) => { fxSurprise(p); p.g.translate(0, 260); fxAngry(p); } },
];
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * Math.ceil(CAST.length / COLS);
export const WbCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("wb cast"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    CAST.forEach((c, i) => {
      const x = (i % COLS) * CELL_W, y = Math.floor(i / COLS) * CELL_H;
      g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, CELL_W, CELL_H);
      g.save(); g.translate(x, y + 150); g.scale(0.5, 0.5);
      const p = new Pen(g);
      if (c.o) bodyFront(p, c.o, { mode: "stand", seed: i + 1, ...c.f });
      else if (c.draw) c.draw(p);
      else if (c.mark) { g.translate(150, 300); c.mark(p); }
      g.restore();
      g.fillStyle = "#241726"; g.font = "bold 17px Arial"; g.fillText(c.label, x + 8, y + CELL_H - 12);
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};
