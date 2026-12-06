// Edison vs Tesla: the gooning sheet v1 (2026-11-12, user: "now the gooning sheets"). One cell per gooning beat of script
// v10, on the approved Tesla / death-row designs. The gag grammar is the goon test's (ref "What If Gooning Was an Olympic
// Sport"): clothed, the near forearm at the lap drawn as stacked white-rimmed ghost copies + "( (" speed arcs; ported into
// the engine as ArmPose.smear / pump, Expr strain / innocent, and the held "bulb" (coat = how bright it burns).
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, FrontOpts, Outfit, ArmPose, TESLA, convict } from "../../engine/toon";
import { REST_R, REST_L, mir } from "../../engine/arms";

export const CELL_W = 300, CELL_H = 650, COLS = 5;
type Cell = { label: string; o?: Outfit; f?: FrontOpts };
const SIT: FrontOpts = { mode: "sit", seat: 0.98 };
/** the left forearm at the lap (seated: the goon test's LAP), standing: a little lower, at the fly */
const LAP: ArmPose = { e: [-0.16, 0.86], h: [0.2, 0.92], front: true, hold: "fist" }; // verifier: forearm flat across the lap, fist over the fly (goon v2)
const FLY: ArmPose = { e: [-0.18, 0.98], h: [0.22, 1.04], front: true, hold: "fist" };
/** the free right hand holding the bulb up beside the head (CORE: held props beside the head, inside the card) */
const BULB = (lit: number): ArmPose => ({ e: [0.42, 0.12], h: [0.5, -0.32], front: true, hold: "bulb", coat: lit, size: 1.6 });
const KEM = convict(0);
export const GOON_CELLS: Cell[] = [
  { label: "1 sits down to goon (calm)", o: TESLA, f: { ...SIT, expr: "smile_closed", facing: 0.4, arms: { l: { ...LAP, smear: 0.3, pump: 0.1 }, r: REST_R } } },
  { label: "2 doesn't even stop", o: TESLA, f: { ...SIT, expr: "neutral", facing: -0.4, arms: { l: { ...LAP, smear: 0.4, pump: 0.6 }, r: REST_R } } },
  { label: "3 'Pull the lever, I'm busy'", o: TESLA, f: { ...SIT, expr: "smug", talk: 1, facing: 0.5, arms: { l: { ...LAP, smear: 0.5, pump: 0.35 }, r: REST_R } } },
  { label: "4 goons faster, bulb glowing", o: TESLA, f: { ...SIT, expr: "smug", facing: 0.3, arms: { l: { ...LAP, smear: 0.8, pump: 0.2 }, r: BULB(0.4) } } },
  { label: "5 keeps gooning, bulb blazes", o: TESLA, f: { ...SIT, expr: "strain", tilt: -2.5, headTilt: 1.2, facing: 0.2, arms: { l: { ...LAP, smear: 1, pump: 0.7 }, r: BULB(1) } } },
  { label: "6 finishes, zips his pants", o: TESLA, f: { ...SIT, expr: "relief", facing: -0.3, arms: { l: { ...LAP, h: [0.24, 0.84], hold: "zip" }, r: REST_R } } },
  { label: "7 hands Edison the bulb", o: TESLA, f: { expr: "smile_closed", facing: 0.6, arms: { r: { e: [0.45, 0.2], h: [0.72, 0.02], front: true, hold: "bulb", coat: 0.5, size: 1.6 } } } },
  { label: "8 death-row man gooning too", o: KEM, f: { expr: "strain", facing: -0.4, arms: { r: { ...mir(FLY), smear: 0.6, pump: 0.4 }, l: REST_L } } },
  { label: "9 'hasn't finished gooning yet'", o: KEM, f: { expr: "sly", talk: 1, facing: 0.5, arms: { r: { ...mir(FLY), smear: 0.35, pump: 0.85 }, l: REST_L } } },
];
export const GS_W = CELL_W * COLS, GS_H = CELL_H * Math.ceil(GOON_CELLS.length / COLS);
export const EdisonGoon: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("edison goon sheet"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, GS_W, GS_H);
    GOON_CELLS.forEach((c, i) => {
      const x = (i % COLS) * CELL_W, y = Math.floor(i / COLS) * CELL_H;
      g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, CELL_W, CELL_H);
      g.save(); g.translate(x, y + 150); g.scale(0.5, 0.5);
      if (c.o) bodyFront(new Pen(g), c.o, { mode: "stand", seed: i + 1, ...c.f });
      g.restore();
      g.fillStyle = "#241726"; g.font = "bold 16px Arial"; g.fillText(c.label, x + 8, y + 26);
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={GS_W} height={GS_H} /></AbsoluteFill>;
};
