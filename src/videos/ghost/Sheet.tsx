// Hitler vs the Ghost Army: cast sheet v1 (2026-11-14, user: "script is approved now build the characters, use real face
// structure of the hitler"). Every character script v7 needs, drawn by the shared engine toon.ts, one cell per beat look.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit, ArmPose } from "../../engine/toon";
import { POINT, PALM_UP, ONE_UP, SHRUG, LAUGH_BELLY, MENACE_L, MENACE_R, REST_L, REST_R, mir } from "../../engine/arms";
import { HITLER, HITLER_CAP, GENERAL, SPY45, soldier, usGeneral, gi, loadFabrics } from "./people";

export const CELL_W = 300, CELL_H = 650, COLS = 8;
type Cell = { label: string; o?: Outfit; f?: FrontOpts; s?: SideOpts };
const HIPS: FrontOpts["arms"] = { l: { e: [-0.55, 0.42], h: [-0.36, 0.8], hold: "fist" }, r: { e: [0.55, 0.42], h: [0.36, 0.8], hold: "fist" } };
const BEHIND: FrontOpts["arms"] = { l: { e: [-0.42, 0.42], h: [-0.2, 0.86], hold: "fist", front: false }, r: { e: [0.42, 0.42], h: [0.2, 0.86], hold: "fist", front: false } };
const FLY: ArmPose = { e: [-0.18, 0.98], h: [0.22, 1.04], front: true, hold: "fist" }; // the Edison goon grammar (standing)
/** grabs the arm beside him (hand out at shoulder height toward screen right) */
const GRAB: ArmPose = { e: [0.5, 0.2], h: [0.82, 0.1], front: true, hold: "grab" };
export const CAST: Cell[] = [
  { label: "Hitler: neutral", o: HITLER, f: { expr: "stern" } },
  { label: "Hitler: gooning in the bush", o: HITLER, f: { expr: "goon", facing: 0.4, arms: { r: { ...mir(FLY), smear: 0.7, pump: 0.4 }, l: REST_L } } },
  { label: "Hitler: 'Move every soldier!'", o: HITLER, f: { expr: "yell", talk: 3, facing: 0.5, pantsDown: true, arms: { r: POINT } } },
  { label: "Hitler: runs, pants down", o: HITLER, f: { expr: "angry", mode: "run", phase: 0.3, facing: -0.5, pantsDown: true } },
  { label: "Hitler: 'Then the other half'", o: HITLER, f: { expr: "smug", talk: 1, facing: -0.5, arms: { l: MENACE_L } } },
  { label: "Hitler: raises hand to fire", o: HITLER, f: { expr: "angry", facing: 0.4, arms: { l: ONE_UP } } },
  { label: "Hitler: hears the news", o: HITLER, f: { expr: "shock", facing: -0.3 } },
  { label: "Hitler: in his cap, 3/4", o: HITLER_CAP, f: { expr: "stern", facing: 0.6, arms: BEHIND } },
  { label: "general: neutral", o: GENERAL, f: { expr: "neutral", arms: BEHIND } },
  { label: "general: laughs 'Mein Fuhrer'", o: GENERAL, f: { expr: "laugh", facing: 0.4, tilt: 8, arms: { l: LAUGH_BELLY, r: mir(LAUGH_BELLY) } } },
  { label: "general: talks", o: GENERAL, f: { expr: "smug", talk: 2, facing: -0.5, arms: { r: PALM_UP } } },
  { label: "general: walks (coat swings)", o: GENERAL, f: { expr: "stern", mode: "march", phase: 0.35, facing: 0.5 } },
  { label: "spy: runs in from the cafe", o: SPY45, f: { expr: "shock", mode: "run", phase: 0.6, facing: 0.5 } },
  { label: "spy: 'attack on Sunday!'", o: SPY45, f: { expr: "yell", talk: 2, facing: -0.5, arms: { l: ONE_UP } } },
  { label: "spy: neutral", o: SPY45, f: { expr: "sly", facing: 0.4, arms: HIPS } },
  { label: "soldier: grabs his arm", o: soldier(0), f: { expr: "nervous", talk: 2, facing: 0.5, arms: { r: GRAB } } },
  { label: "soldier: neutral", o: soldier(0), f: { expr: "neutral" } },
  { label: "gun crew 2", o: soldier(1), f: { expr: "stern", facing: -0.4, arms: BEHIND } },
  { label: "gun crew 3", o: soldier(2), f: { expr: "nervous", facing: 0.4, arms: SHRUG } },
  { label: "'drunk US general' 1", o: usGeneral(0), f: { expr: "dazed", facing: 0.5, arms: { r: PALM_UP } } },
  { label: "'drunk US general' 2 brags", o: usGeneral(1), f: { expr: "grin", talk: 3, facing: -0.5, arms: { l: ONE_UP } } },
  { label: "Ghost Army GI 1", o: gi(0), f: { expr: "smile", facing: 0.4, arms: HIPS } },
  { label: "GI 2: laughs", o: gi(1), f: { expr: "laugh", facing: -0.4, tilt: -8, arms: { l: LAUGH_BELLY, r: mir(LAUGH_BELLY) } } },
  { label: "GI 3", o: gi(2), f: { expr: "neutral", facing: 0.3, arms: { l: REST_L, r: REST_R } } },
  { label: "Hitler: back view", o: HITLER, f: { expr: "neutral", back: true, facing: 0 } },
  { label: "general: menace", o: GENERAL, f: { expr: "angry", facing: 0.3, arms: { l: MENACE_L, r: MENACE_R } } },
  // 2026-11-14 real trousers: the drop in steps (pantsDown 0..1) + the profile card
  ...[0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((k): Cell => ({ label: `pants drop ${k}`, o: HITLER, f: { expr: k < 0.4 ? "goon" : "shock", facing: 0.4, pantsDown: k } })),
  { label: "pants drop 0.5, running", o: HITLER, f: { expr: "shock", mode: "run", phase: 0.3, facing: -0.5, pantsDown: 0.5 } },
  { label: "side: stand", o: HITLER, s: { expr: "stern", mode: "stand" } },
  { label: "side: march", o: HITLER, s: { expr: "stern", mode: "march", phase: 0.3 } },
  { label: "side: run", o: HITLER, s: { expr: "angry", mode: "run", phase: 0.6 } },
  { label: "side: general", o: GENERAL, s: { expr: "stern", mode: "stand" } },
  { label: "side: soldier", o: soldier(0), s: { expr: "neutral", mode: "march", phase: 0.3 } },
  { label: "side: US general", o: usGeneral(0), s: { expr: "neutral", mode: "stand" } },
  { label: "side: GI", o: gi(0), s: { expr: "neutral", mode: "stand" } },
];
export const SHEET_W = CELL_W * COLS, SHEET_H = CELL_H * Math.ceil(CAST.length / COLS);
export const GhostCast: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("ghost cast"));
  useEffect(() => {
    loadFabrics().then(() => {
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
    });
  }, [h]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};
/** the turn sheet cast (TurnSheet.tsx): every character once, standing */
export const TURN_CAST: Cell[] = [HITLER, HITLER_CAP, GENERAL, SPY45, soldier(0), usGeneral(0), gi(0)].map((o, i) => ({ label: ["Hitler", "Hitler cap", "general", "spy", "soldier", "US general", "GI"][i], o, f: { expr: "neutral" } }));
