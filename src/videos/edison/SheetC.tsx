// Edison vs Tesla: cast sheet C (2026-11-12) = the new people + held props of take C (storyboard v2 card C), drawn by the
// shared engine toon.ts: Harold P. Brown (realrefs 14), Edison's stage poses (speaking trumpet, the sheet rip, the steps, holding
// the chair), the bored crowd (yawn / newspaper / apple / pocket watch + a lady and a newsboy), the scorched test dummy.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { Pen, bodyFront, FrontOpts, Outfit, EDISON } from "../../engine/toon";
import { A } from "../../engine/arms";
import { BROWN, crowdOutfit, DUMMY, DUMMY_POSE } from "./castC";

const CELL_W = 300, CELL_H = 650, COLS = 6;
type Cell = { label: string; o: Outfit; f: FrontOpts };
const BEHIND: FrontOpts["arms"] = { l: { e: [-0.42, 0.42], h: [-0.2, 0.86], hold: "fist", front: false }, r: { e: [0.42, 0.42], h: [0.2, 0.86], hold: "fist", front: false } };
const HANDS_FOLDED: FrontOpts["arms"] = { l: A([-0.36, 0.42], [-0.06, 0.74], "fist"), r: A([0.36, 0.42], [0.06, 0.76], "fist") };
export const CAST_C: Cell[] = [
  { label: "Harold P. Brown", o: BROWN, f: { expr: "neutral" } },
  { label: "Brown: hammer up", o: BROWN, f: { expr: "stern", facing: 0.5, arms: { r: A([0.48, -0.2], [0.34, -0.72], "hammer"), l: A([-0.4, 0.35], [-0.2, 0.62], "grab") } } },
  { label: "Brown: the strike", o: BROWN, f: { expr: "strain", facing: 0.5, tilt: 6, arms: { r: A([0.45, 0.28], [0.68, 0.45], "hammer"), l: A([-0.4, 0.35], [-0.2, 0.62], "grab") } } },
  { label: "Brown: 3/4, proud", o: BROWN, f: { expr: "smug", facing: -0.55, arms: BEHIND } },
  { label: "Edison: speaking trumpet", o: EDISON, f: { expr: "yell", talk: 3, facing: 0.5, arms: { r: A([0.4, 0.16], [0.08, -0.3], "speaker"), l: A([-0.5, 0.3], [-0.6, 0.6], "fist") } } },
  { label: "Edison: rips the sheet", o: EDISON, f: { expr: "smug", facing: -0.5, tilt: -6, arms: { l: A([-0.5, 0.0], [-0.9, -0.32], "grab"), r: A([0.4, 0.3], [0.62, 0.55], "open") } } },
  { label: "Edison: down the steps", o: EDISON, f: { expr: "smug", mode: "march", phase: 0.3, facing: 0.6 } },
  { label: "Edison: holds the chair arm", o: EDISON, f: { expr: "smile_closed", facing: 0.55, crouch: 0.4, arms: { l: A([-0.42, 0.35], [-0.5, 0.78], "grab"), r: A([0.42, 0.35], [0.5, 0.78], "grab") } } },
  { label: "crowd: the yawn", o: crowdOutfit("yawner"), f: { expr: "yawn", facing: 0.4, headUp: 0.04, arms: { r: A([0.3, 0.3], [0.1, -0.12], "palm"), l: A([-0.5, 0.42], [-0.36, 0.8], "fist") } } },
  { label: "crowd: the newspaper", o: crowdOutfit("reader"), f: { expr: "neutral", facing: -0.4, arms: { l: A([-0.36, 0.32], [-0.3, 0.52], "fist"), r: A([0.36, 0.32], [0.04, 0.52], "news") } } },
  { label: "crowd: the apple, walking", o: crowdOutfit("apple"), f: { expr: "lick", mode: "march", phase: 0.6, facing: 0.6, arms: { r: A([0.38, 0.3], [0.2, -0.04], "apple") } } },
  { label: "crowd: the pocket watch", o: crowdOutfit("watch"), f: { expr: "annoyed", facing: -0.4, pitch: 0.3, arms: { r: A([0.38, 0.32], [0.22, 0.48], "pwatch") } } },
  { label: "crowd: a lady", o: crowdOutfit("lady"), f: { expr: "sad", facing: 0.4, arms: HANDS_FOLDED } },
  { label: "crowd: a newsboy", o: crowdOutfit("newsboy"), f: { expr: "neutral", facing: -0.4, arms: { r: A([0.42, 0.1], [0.5, -0.3], "news") } } },
  { label: "test dummy: scorched, X eyes", o: DUMMY, f: DUMMY_POSE },
];
export const SC_W = CELL_W * COLS, SC_H = CELL_H * Math.ceil(CAST_C.length / COLS);
export const EdisonCastC: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("edison cast C"));
  useEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, SC_W, SC_H);
    CAST_C.forEach((c, i) => {
      const x = (i % COLS) * CELL_W, y = Math.floor(i / COLS) * CELL_H;
      g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, CELL_W, CELL_H);
      g.save(); g.translate(x, y + 150); g.scale(0.5, 0.5);
      bodyFront(new Pen(g), c.o, { mode: "stand", seed: i + 1, ...c.f });
      g.restore();
      g.fillStyle = "#241726"; g.font = "bold 16px Arial"; g.fillText(c.label, x + 8, y + 26);
    });
    continueRender(h);
  }, [h]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={SC_W} height={SC_H} /></AbsoluteFill>;
};
