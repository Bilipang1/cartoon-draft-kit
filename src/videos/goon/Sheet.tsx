// Goon test cast sheet: every pose the take uses, drawn by this short's toon.ts at the film's 3/4 lens (turn 50 deg,
// lens a little above), on the room's wall colour. CAST also feeds the turn sheet (src/TurnSheet.tsx, GoonTurn).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, GUY, MUM, FrontOpts, Outfit, INK } from "./toon";
import { LAP } from "./cast";

export const CELL_W = 300, CELL_H = 500, COLS = 5;
type Cell = { label: string; o?: Outfit; f?: FrontOpts };
const LENS: FrontOpts = { turn: 50, facing: 1.15, look: 0.77, elDeg: 8 };
const SIT: FrontOpts = { mode: "sit", seat: 0.98 };
const REST = { e: [0.22, 0.5] as [number, number], h: [0.3, 0.9] as [number, number], hold: "fist" as const };
export const CAST: Cell[] = [
  { label: "guy: steady (smear .25)", o: GUY, f: { ...SIT, expr: "strain", arms: { l: { ...LAP, smear: 0.25, pump: 0.1 }, r: REST } } },
  { label: "guy: building (.6)", o: GUY, f: { ...SIT, expr: "strain", tilt: 1.5, arms: { l: { ...LAP, smear: 0.6, pump: 0.6 }, r: REST } } },
  { label: "guy: frantic (1.0)", o: GUY, f: { ...SIT, expr: "strain", tilt: -2.5, headTilt: 1.2, arms: { l: { ...LAP, smear: 1, pump: 0.3 }, r: REST } } },
  { label: "guy: startle", o: GUY, f: { ...SIT, expr: "shock", headUp: 0.07, tilt: -2.4, arms: { l: LAP, r: REST } } },
  { label: "guy: innocent", o: GUY, f: { ...SIT, expr: "innocent", headTilt: 3, arms: { l: { e: [0.2, 0.42], h: [0.86, 0.42], front: true, hold: "open" }, r: REST } } },
  { label: "mum: stare", o: MUM, f: { expr: "annoyed", arms: { l: { e: [-0.25, 0.4], h: [0.2, 0.5], front: true }, r: { e: [0.25, 0.4], h: [-0.2, 0.45], front: true } } } },
  { label: "mum: shuts door", o: MUM, f: { expr: "stern", arms: { l: { e: [-0.25, 0.4], h: [0.2, 0.5], front: true }, r: { e: [0.4, 0.15], h: [0.7, 0.35], hold: "grab", front: true } } } },
  { label: "guy: front, frantic", o: GUY, f: { ...SIT, expr: "strain", turn: 0, facing: 0, look: 0, arms: { l: { ...LAP, smear: 1, pump: 0.8 }, r: REST } } },
  { label: "mum: front", o: MUM, f: { expr: "annoyed", turn: 0, facing: 0, look: 0, arms: { l: { e: [-0.25, 0.4], h: [0.2, 0.5], front: true }, r: { e: [0.25, 0.4], h: [-0.2, 0.45], front: true } } } },
  { label: "sweat drop" },
];
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * Math.ceil(CAST.length / COLS);

const drop = (p: Pen) => {
  const g = p.g; g.beginPath(); g.moveTo(48, 10); g.bezierCurveTo(70, 50, 86, 76, 86, 90); g.arc(48, 90, 38, 0, Math.PI); g.bezierCurveTo(10, 76, 26, 50, 48, 10);
  g.fillStyle = "#bfe8ff"; g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(36, 86, 8, 13, -0.4, 0, Math.PI * 2); g.fill();
};

export const GoonCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("goon cast"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#7d97a4"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    CAST.forEach((c, i) => {
      g.save();
      g.translate((i % COLS) * CELL_W, Math.floor(i / COLS) * CELL_H);
      g.fillStyle = "#f4efe4"; g.font = "bold 16px Arial"; g.fillText(c.label, 8, 20);
      g.scale(0.5, 0.5);
      const p = new Pen(g);
      if (c.o) bodyFront(p, c.o, { mode: "stand", seed: i + 1, ...LENS, ...c.f });
      else { g.translate(250, 400); g.scale(1.2, 1.2); drop(p); }
      g.restore();
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#7d97a4" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};
