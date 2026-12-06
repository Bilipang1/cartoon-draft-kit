// Harald coffin short: cast sheet v1 (world build, 2026-11-06): every character, outfit and held prop the scene list
// (out/harald/NEEDS_v1.md) uses, drawn with the same toon.ts code the film uses. One 300 x 650 cell per figure.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, FrontOpts, Outfit, HARALD, viking, byzGuard, BISHOP, priest, monk, SPY, sicilian, sicilianW } from "./toon";
import { fxLaugh } from "./marks";

export const CELL_W = 300, CELL_H = 650, COLS = 8;
type Cell = { label: string; o?: Outfit; f?: FrontOpts; draw?: (p: Pen) => void; mark?: (p: Pen) => void };
const BELLY: FrontOpts["arms"] = { l: { e: [-0.34, 0.4], h: [0.16, 0.78], hold: "palm", front: true }, r: { e: [0.34, 0.4], h: [-0.16, 0.78], hold: "palm", front: true } };
const CLASP: FrontOpts["arms"] = { l: { e: [-0.32, 0.3], h: [-0.03, -0.02], hold: "fist", front: true }, r: { e: [0.32, 0.3], h: [0.03, -0.02], hold: "fist", front: true } };
const POLE_R = (hold: NonNullable<FrontOpts["arms"]>["r"]) => ({ r: hold });
const AXE: FrontOpts["arms"] = { r: { e: [0.3, 0.32], h: [0.36, 0.42], hold: "daneaxe" } };
const SHIELD_L = (coat: number, k: "rshield" | "bshield" = "rshield"): NonNullable<FrontOpts["arms"]>["l"] => ({ e: [-0.25, 0.35], h: [0.02, 0.55], front: true, hold: k, coat });
const SPEAR_R = { e: [0.32, 0.3] as [number, number], h: [0.42, 0.5] as [number, number], hold: "ispear" as const };
const BLOW = (k: "trumpet" | "horn"): FrontOpts["arms"] => ({ r: { e: [0.5, 0.05], h: [0.34, -0.44], hold: k, front: true }, l: { e: [-0.2, 0.35], h: [0.12, -0.3], hold: "fist", front: true } });
const CARRY: FrontOpts["arms"] = { r: { e: [0.38, -0.05], h: [0.2, -0.32], hold: "fist" }, l: { e: [-0.32, 0.46], h: [-0.36, 0.92] } }; // one hand up steadying the bier pole on his shoulder (the pole + coffin are 3D)
export const CAST: Cell[] = [
  { label: "Harald: Dane axe, grin", o: HARALD, f: { expr: "grin", facing: 0.5, arms: AXE } },
  { label: "Harald: charges (yell)", o: HARALD, f: { expr: "yell", talk: 3, mode: "march", phase: 0.3, tilt: 7, arms: { r: { e: [0.42, -0.3], h: [0.4, -0.75], hold: "daneaxe" } } } },
  { label: "Viking: axe + shield", o: viking(0), f: { expr: "stern", arms: { ...AXE, l: SHIELD_L(0) } } },
  { label: "Viking: spear + shield", o: viking(1), f: { expr: "neutral", facing: -0.5, arms: { r: SPEAR_R, l: SHIELD_L(1) } } },
  { label: "Viking: pallbearer (bare)", o: viking(3), f: { expr: "sad", arms: CARRY } },
  { label: "Viking: pallbearer", o: viking(4), f: { expr: "sad", facing: 0.4, arms: CARRY } },
  { label: "Viking: begs 'please'", o: viking(7), f: { expr: "beg", crouch: 0.35, arms: { l: { e: [-0.3, 0.25], h: [-0.04, -0.16], hold: "fist", front: true }, r: { e: [0.3, 0.25], h: [0.04, -0.16], hold: "fist", front: true } } } },
  { label: "Viking: war horn", o: viking(2), f: { expr: "puff", arms: BLOW("horn") } },
  { label: "Viking: trumpet", o: viking(5), f: { expr: "puff", facing: 0.4, arms: BLOW("trumpet") } },
  { label: "Viking: mourner", o: viking(6), f: { expr: "sad", arms: CLASP } },
  { label: "Viking: raven banner", o: viking(8), f: { expr: "stern", arms: POLE_R({ e: [0.32, 0.3], h: [0.42, 0.5], hold: "raven" }) } },
  { label: "Byzantine banner", o: viking(9), f: { expr: "neutral", facing: 0.4, arms: POLE_R({ e: [0.32, 0.3], h: [0.42, 0.5], hold: "byzbanner" }) } },
  { label: "guard: spear + shield", o: byzGuard(0), f: { expr: "stern", arms: { r: SPEAR_R, l: SHIELD_L(0, "bshield") } } },
  { label: "guard (quilted)", o: byzGuard(1), f: { expr: "neutral", facing: -0.6, arms: { r: SPEAR_R } } },
  { label: "guard: laughs", o: byzGuard(2), f: { expr: "laugh", tilt: 10, crouch: 0.2, arms: BELLY } },
  { label: "guard: yells the jab", o: byzGuard(3), f: { expr: "yell", talk: 3, facing: 0.6, tilt: 8, arms: { r: { e: [0.45, 0.02], h: [0.85, 0.2], hold: "point" } } } },
  { label: "guard: shoves the door", o: byzGuard(4), f: { expr: "pained", tilt: 14, crouch: 0.3, arms: { l: { e: [-0.4, 0.1], h: [-0.8, 0.2], hold: "palm" }, r: { e: [0.4, 0.1], h: [0.8, 0.2], hold: "palm" } } } },
  { label: "bishop: staff", o: BISHOP, f: { expr: "neutral", arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "staff" } } } },
  { label: "bishop: gold idea (sly)", o: BISHOP, f: { expr: "sly", facing: 0.6, arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "staff" } } } },
  { label: "priest: processional cross", o: priest(0), f: { expr: "neutral", arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "pcross" } } } },
  { label: "priest: censer", o: priest(1), f: { expr: "smile_closed", facing: 0.5, arms: { r: { e: [0.36, 0.3], h: [0.5, 0.42], hold: "censer" } } } },
  { label: "priest: icon", o: priest(2), f: { expr: "neutral", arms: { l: { e: [-0.3, 0.35], h: [-0.04, 0.12], front: true }, r: { e: [0.3, 0.35], h: [0.02, 0.1], hold: "icon", front: true } } } },
  { label: "priest: 'I'll bury him!'", o: priest(3), f: { expr: "yell", talk: 3, tilt: -6, arms: { r: { e: [0.3, 0.3], h: [-0.02, 0.12], hold: "point", front: true } } } },
  { label: "priest: gospel book", o: priest(4), f: { expr: "neutral", facing: -0.4, arms: { l: { e: [-0.3, 0.35], h: [-0.04, 0.12], front: true }, r: { e: [0.3, 0.35], h: [0.02, 0.1], hold: "book", front: true } } } },
  { label: "priest: sings (candle)", o: priest(5), f: { expr: "laugh", arms: { r: { e: [0.32, 0.3], h: [0.36, 0.3], hold: "candle" } } } },
  { label: "monk: wooden cross", o: monk(0), f: { expr: "neutral", arms: { r: { e: [0.32, 0.3], h: [0.42, 0.5], hold: "pcross" } } } },
  { label: "monk: runs", o: monk(1), f: { expr: "shock", mode: "march", phase: 0.6, tilt: 9 } },
  { label: "spy: reports", o: SPY, f: { expr: "shock", talk: 2, facing: 0.6, arms: { r: { e: [0.4, -0.05], h: [0.55, -0.35], hold: "open" } } } },
  { label: "townsman", o: sicilian(0), f: { expr: "laugh", arms: BELLY } },
  { label: "townsman 2", o: sicilian(1), f: { expr: "grin", facing: -0.5 } },
  { label: "townswoman", o: sicilianW(0), f: { expr: "laugh", arms: CLASP } },
  { label: "townswoman 2", o: sicilianW(1), f: { expr: "smile", facing: 0.5 } },
  { label: "laugh mark", mark: (p) => fxLaugh(p) },
];
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * Math.ceil(CAST.length / COLS);
export const HaraldCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("harald cast"));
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
