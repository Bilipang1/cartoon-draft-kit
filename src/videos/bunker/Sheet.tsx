// bunker (US nukes Hitler, PLAN v1): the cast sheet (Hitler only, HITLER_R = the approved Ghost Army design, bare-headed),
// the 3D hand-prop page and the turn cast. Built like rocket/Sheet.tsx + heist/Sheet.tsx. No engine edits: the hand props are
// 3D meshes (props3d.ts) drawn at the hand through the engine hooks, so they turn with him; pocket watch + hammer are the
// engine's approved 2D holds.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { Pen, bodyFront, bodySide, FrontOpts, SideOpts, Outfit, armRig, INK, ArmPose } from "../../engine/toon";
import { A, mir } from "../../engine/arms";
import { lensOpts, makeTurnSheet } from "../../TurnSheet";
import * as toonMod from "../../engine/toon";
import type { Object3D } from "three";
import { loadFabrics } from "../ghost/people";
import { HITLER_R as HITLER } from "../rocket/people";
import { poseTo, RESTF_L, RESTF_R, fistUp } from "../rocket/poses";
import { snapFit, binoculars } from "../rocket/props3d";
import { loadBunkerProps, shovel, hanky, beanTin, tissueBox } from "./props3d";

const loadAll = () => Promise.all([loadFabrics(), loadBunkerProps()]);

// ---------------- helpers ----------------
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const P = (yaw: number, walking = false) => { const { look: _l, ...o } = lensOpts(yaw, 0, walking); return { ...o, look: 0 }; };
type P2 = [number, number];
const RH = armRig(HITLER, 1), W = 236 /* adult head width */, E: P2 = [300, RH.chin - 0.55 * RH.HH], MO: P2 = [300, RH.chin - 0.27 * RH.HH];
const SIT = { mode: "sit" as const, seat: 0.9 };
/** the held-breath face: [_, red, ..., purple at 9] (props3d face hook) */
const breath = (red: number, purple: number) => [0, red, 0, 0, 0, 0, 0, 0, 0, purple];

// ---------------- Hitler's poses (PLAN shots) ----------------
/** binoculars: right hand on the near barrel, c 1 = at the eyes .. 0 = at the chest; the left hand steadies the far barrel */
const binocR = (c: number): ArmPose => poseTo(HITLER, 1, [lerp(300 + 0.3 * W, E[0] + 0.3 * W, c), lerp(RH.chin + 0.55 * RH.HH, E[1] + 0.03 * RH.HH, c)], "binoc", lerp(0.24, 0.14, c), { coat: c, over: true });
const BINOC_L = poseTo(HITLER, -1, [E[0] - 0.3 * W, E[1] + 0.06 * RH.HH], "fist", 0.14, { over: true });
const HANKY = poseTo(HITLER, 1, [300 + 0.2 * W, RH.chin + 0.45 * RH.HH], "rag", 0.3, { coat: 0.6 }); // half out of his breast pocket (shot 4)
const SHOVEL = poseTo(HITLER, 1, [300 + 0.52 * W, RH.hipY - 0.12 * RH.HH], "bottle", 0.12, { coat: 0 }); // carried upright at his side
/** digging (shot 7): the lower hand on the shaft, the upper hand on the D-grip 0.58 m up the shaft (2.05 W per metre) */
const DIG_ROLL = -0.45, DIG_LO: P2 = [300 + 0.42 * W, RH.hipY + 0.05 * RH.HH];
const DIG_HI: P2 = [DIG_LO[0] + 0.58 * 2.05 * W * Math.sin(DIG_ROLL), DIG_LO[1] - 0.58 * 2.05 * W * Math.cos(DIG_ROLL)];
const DIG = { r: poseTo(HITLER, 1, DIG_LO, "bottle", 0.15, { coat: DIG_ROLL }), l: poseTo(HITLER, -1, DIG_HI, "fist", 0.2) };
const WATCH = poseTo(HITLER, -1, [300 - 0.06 * W, RH.chin + 0.72 * RH.HH], "pwatch", 0.3); // shot 12
const TIN = poseTo(HITLER, 1, [300 + 0.24 * W, RH.chin + 0.74 * RH.HH], "tin", 0.3); // shot 16
const HAMMER: ArmPose = { ...A([0.62, 0.22], [0.74, -0.18], "hammer", false), over: true }; // raised out at his side to strike (shot 18); beside the body, so it never crosses the face as he turns
const TISSUE = poseTo(HITLER, -1, [300 - 0.26 * W, RH.chin + 0.76 * RH.HH], "glass", 0.3); // shot 18
const FOLD = { l: poseTo(HITLER, -1, [300 + 0.22 * W, RH.chin + 0.62 * RH.HH], "fist", 0.05), r: poseTo(HITLER, 1, [300 - 0.22 * W, RH.chin + 0.56 * RH.HH], "fist", 0.05) }; // shot 3
const CHEEK_L = poseTo(HITLER, -1, [MO[0] - 0.36 * W, MO[1] - 0.02 * RH.HH], "palm", 0.42, { over: true }); // shot 6
const POINT_DOWN_L = A([-0.42, 0.3], [-0.26, 0.74], "point"); // shot 3: both index fingers at his feet

// ---------------- figures ----------------
type Fig = { o: Outfit; f?: FrontOpts; s?: SideOpts };
const drawFig = (g: CanvasRenderingContext2D, F: Fig) => {
  if (F.s) bodySide(new Pen(g), F.o, { seed: 1, ...F.s });
  else bodyFront(new Pen(g), F.o, { mode: "stand", seed: 1, ...F.f });
};
const cell = (g: CanvasRenderingContext2D, F: Fig, x: number, y: number, w: number, h: number, label: string, shade: boolean, top = 22) => {
  g.fillStyle = shade ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, w, h);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const s = Math.min(w / 600, (h - top) / 1000) * 0.98; g.translate(x + (w - 600 * s) / 2, y + top + (h - top - 1000 * s) / 2); g.scale(s, s);
  drawFig(g, F); g.restore();
  g.fillStyle = INK; g.font = `bold ${Math.round(top * 0.62)}px Arial`; g.fillText(label, x + 6, y + top * 0.75);
};
const o = HITLER;
const ROWS: [string, Fig][][] = [
  [["front", { o, f: { expr: "neutral", ...P(0) } }], ["3/4 (lens 40)", { o, f: { expr: "neutral", ...P(40) } }], ["3/4 (lens -60)", { o, f: { expr: "neutral", ...P(-60) } }],
    ["profile", { o, s: { expr: "neutral", mode: "stand" } }], ["back", { o, f: { expr: "neutral", ...P(180) } }],
    ["walks 3/4 (shuffle, sh. 17)", { o, f: { mode: "march", phase: 0.3, expr: "neutral", ...P(30, true) } }], ["walks front", { o, f: { mode: "march", phase: 0.05, expr: "stern", ...P(0, true) } }],
    ["sits on a barrel (sh. 17)", { o, f: { ...SIT, chair: 1, seat: 1.4, expr: "annoyed", ...P(20) } }], ["slumps on the sofa (sh. 22)", { o, f: { ...SIT, chair: 1, seat: 0.875, expr: "sad", headTilt: 0.8, tilt: -4, ...P(-15) } }]],
  [["shock (sh. 1, 3)", { o, f: { expr: "shock", ...P(15) } }], ["sly grin (sh. 3)", { o, f: { expr: "sly", ...P(-20) } }], ["arms folded, smug (sh. 3)", { o, f: { expr: "smug", arms: FOLD, ...P(20) } }],
    ["fingers point down (sh. 3)", { o, f: { expr: "grin", arms: { l: POINT_DOWN_L, r: mir(POINT_DOWN_L) }, ...P(0) } }], ["fist at the sky (sh. 4)", { o, f: { expr: "angry", arms: { l: RESTF_L, r: fistUp(0) }, headUp: 0.04, ...P(-25) } }],
    ["gulp (sh. 4)", { o, f: { expr: "nervous", ...P(25) } }], ["hands to cheeks (sh. 6)", { o, f: { expr: "shock", arms: { l: CHEEK_L, r: mir(CHEEK_L) }, ...P(0) } }],
    ["holds breath, red > purple (sh. 11)", { o, f: { expr: "puff", gface: breath(0.7, 0.6), ...P(10) } }], ["crazy: twitch + hair up (sh. 17)", { o, f: { expr: "dazed", hairUp: 1, ...P(-10) } }]],
  [["binoculars at the eyes (sh. 1)", { o, f: { expr: "neutral", arms: { l: BINOC_L, r: binocR(1) }, headUp: 0.03, ...P(25) } }], ["binoculars on the strap (sh. 3)", { o, f: { expr: "shock", oxy: 0, ...P(20) } }],
    ["hanky half out (sh. 4)", { o, f: { expr: "nervous", arms: { l: RESTF_L, r: HANKY }, ...P(15) } }], ["shovel carried (sh. 7)", { o, f: { expr: "stern", arms: { l: RESTF_L, r: SHOVEL }, ...P(20) } }],
    ["digging (sh. 7)", { o, f: { expr: "strain", crouch: 0.3, arms: DIG, ...P(25) } }], ["pocket watch (sh. 12)", { o, f: { expr: "stern", arms: { l: WATCH, r: RESTF_R }, ...P(-15) } }],
    ["open bean tin, face drops (sh. 16)", { o, f: { expr: "sad", arms: { l: RESTF_L, r: TIN }, ...P(20) } }], ["hammer (sh. 18)", { o, f: { expr: "grin", arms: { l: RESTF_L, r: HAMMER }, ...P(-20) } }],
    ["tissue box (sh. 18)", { o, f: { expr: "sly", arms: { l: TISSUE, r: RESTF_R }, ...P(25) } }]],
];
const PROPS: [string, () => Object3D, number, number][] = [
  ["binoculars (7x50 field glasses, rocket's approved mesh)", binoculars, 0.7, 0.35], ["shovel, 1.2 m (ash shaft, D-grip, round-point steel blade)", () => shovel(), 0.5, 0.15],
  ["shovel with dirt (digging)", () => shovel(true), -0.6, 0.3], ["white hanky (pinched, corners hanging)", () => hanky(1), 0.4, 0.3],
  ["open bean tin, 'BOHNEN' label", beanTin, 0.4, 0.45], ["bean tin, top (beans in sauce, lid bent up)", beanTin, 0.2, 1.1],
  ["tissue box (flower print, one tissue up)", tissueBox, 0.5, 0.35], ["tissue box, side", tissueBox, 1.3, 0.2],
];

// ---------------- pages ----------------
const COLS = 9, CELL_W = 300, CELL_H = 600;
export const SHEET_W = CELL_W * COLS, SHEET_H = 60 + 3 * (CELL_H + 4), PAGES = 2;
export const BunkerSheets: React.FC = () => {
  const page = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const h = delayRender("bunker sheets " + page); loadAll().then(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#e6e9e4"; g.fillRect(0, 0, SHEET_W, SHEET_H); g.fillStyle = INK; g.font = "bold 26px Arial";
    if (page === 0) {
      g.fillText("BUNKER: CAST SHEET v1. Hitler (HITLER_R = the approved Ghost Army / V-2 design, bare-headed): views, faces + key poses, hand props", 12, 38);
      ROWS.forEach((row, r) => row.forEach(([lab, F], i) => cell(g, F, i * CELL_W, 60 + r * (CELL_H + 4), CELL_W, CELL_H, lab, (i + r) % 2 === 1)));
    } else {
      g.fillText("BUNKER: HAND PROPS v1 (real 3D meshes; on his hand they turn with him; pocket watch + hammer = the engine's approved 2D holds)", 12, 38);
      const cw = SHEET_W / 4, ch = (SHEET_H - 60) / 2;
      PROPS.forEach(([lab, mk, yaw, pitch], i) => { const x = (i % 4) * cw, y = 60 + Math.floor(i / 4) * ch, s = Math.min(cw, ch) - 70;
        g.fillStyle = i % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, cw, ch); g.drawImage(snapFit("bk" + i, mk, yaw, pitch, 1024), x + (cw - s) / 2, y + 50, s, s);
        g.fillStyle = INK; g.font = "bold 18px Arial"; g.fillText(lab, x + 10, y + 28); });
    }
    continueRender(h);
  }).catch((e) => { console.error(e); continueRender(h); }); }, [page]);
  return <AbsoluteFill style={{ background: "#e6e9e4" }}><canvas ref={ref} width={SHEET_W} height={SHEET_H} /></AbsoluteFill>;
};

/** the turn sheet cast (TurnSheet.tsx): standing + walking, then every hand prop of PLAN ## Holds */
export const TURN_CAST: { label: string; o: Outfit; f: Record<string, unknown> }[] = [
  { label: "Hitler standing", o, f: { expr: "neutral" } },
  { label: "Hitler walking", o, f: { mode: "march", phase: 0.3, expr: "neutral" } },
  { label: "binoculars at the eyes", o, f: { expr: "neutral", arms: { l: BINOC_L, r: binocR(1) } } },
  { label: "binoculars on the neck strap", o, f: { expr: "shock", oxy: 0 } },
  { label: "hanky half out", o, f: { expr: "nervous", arms: { l: RESTF_L, r: HANKY } } },
  { label: "shovel carried", o, f: { expr: "stern", arms: { l: RESTF_L, r: SHOVEL } } },
  { label: "walking, pocket watch", o, f: { mode: "march", phase: 0.3, expr: "stern", arms: { l: WATCH } } },
  { label: "open bean tin", o, f: { expr: "sad", arms: { l: RESTF_L, r: TIN } } },
  { label: "hammer", o, f: { expr: "grin", arms: { l: RESTF_L, r: HAMMER } } },
  { label: "tissue box", o, f: { expr: "sly", arms: { l: TISSUE, r: RESTF_R } } },
];
const TURN = makeTurnSheet(toonMod, TURN_CAST);
export const BUNKER_TURN = { frames: TURN.frames, width: TURN.width, height: TURN.height };
export const BunkerTurnSheet: React.FC = () => {
  const [ok, setOk] = useState(false), [h] = useState(() => delayRender("bunker turn"));
  useEffect(() => { loadAll().then(() => { setOk(true); continueRender(h); }); }, [h]);
  return ok ? <TURN.Sheet /> : null;
};
