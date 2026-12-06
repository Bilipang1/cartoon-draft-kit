// Character model sheet (review only, never in the film): real photo next to the cartoon, turnarounds, costumes, poses, cast.
import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { bodyFront, bodySide, BRITISH, AMERICAN, GERMAN, Pen, type Expr, type FrontOpts, type Outfit, type SideOpts } from "./toon";
import { claymore, FRONT_SHEATHE, FRONT_SWORD_REST, HANDS_UP, JACK, JACK_1940, JACK_1941, JACK_WORN, longbow, pipesOver, pipesTop, pipesUnder, RIG_BOW, RIG_PIPES, RIG_SCABBARD, RIG_SWORD_POINT, RIG_SWORD_UP } from "./jack";

export const SHEET_W = 2400, SHEET_H = 2300;
const FONT = "600 26px Georgia, serif", SMALL = "24px Georgia, serif";
type Draw = (p: Pen) => void;
/** one figure: design box 600x1000 at height h, optional head crop (zoom on the head box) */
const fig = (g: CanvasRenderingContext2D, x: number, y: number, h: number, draw: Draw) => {
  g.save(); g.translate(x, y); g.scale(h / 1000, h / 1000); draw(new Pen(g)); g.restore();
};
const head = (g: CanvasRenderingContext2D, x: number, y: number, s: number, draw: Draw) => {
  g.save(); g.beginPath(); g.rect(x, y, s, s); g.clip(); g.translate(x - s * 0.13, y - s * 0.02); g.scale(s / 460, s / 460); g.translate(-60, 0); draw(new Pen(g)); g.restore();
};
const label = (g: CanvasRenderingContext2D, t: string, x: number, y: number, font = FONT) => { g.font = font; g.fillStyle = "#2a2230"; g.textAlign = "center"; g.fillText(t, x, y); };
const title = (g: CanvasRenderingContext2D, t: string, x: number, y: number) => { g.font = "700 34px Georgia, serif"; g.fillStyle = "#241726"; g.textAlign = "left"; g.fillText(t, x, y); };
const F = (o: Outfit, opts: FrontOpts = {}): Draw => (p) => bodyFront(p, o, { mode: "stand", ...opts });
const S = (o: Outfit, opts: SideOpts = {}): Draw => (p) => bodySide(p, o, { mode: "stand", ...opts });

export const JackSheet: React.FC = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current!.getContext("2d")!;
    g.fillStyle = "#efe7d6"; g.fillRect(0, 0, SHEET_W, SHEET_H);
    // ---- row 1: likeness ----
    title(g, "1. LIKENESS: real photos vs cartoon", 40, 54);
    const faces: [string, Draw][] = [
      ["Front, deadpan", F(JACK, { expr: "neutral" })],
      ["3/4", F(JACK, { expr: "neutral", facing: 1 })],
      ["Profile", S(JACK, { expr: "neutral" })],
      ["1941 Balmoral", F(JACK_1941, { expr: "neutral", facing: 1 })],
      ["1940 helmet", F(JACK_1940, { expr: "stern", facing: 1 })],
    ];
    faces.forEach(([t, d], i) => { const x = 690 + i * 340; head(g, x, 80, 330, d); label(g, t, x + 165, 448); });
    // ---- row 2: full body ----
    title(g, "2. COSTUME + TURNAROUND", 40, 512);
    const bodies: [string, Draw][] = [
      ["1940 France, front", F(JACK_1940, { expr: "neutral", facing: 1, rig: FRONT_SWORD_REST })],
      ["1940 side", S(JACK_1940, { rig: RIG_SCABBARD })],
      ["1941 Norway, front", F(JACK_1941, { expr: "neutral" })],
      ["1941 side", S(JACK_1941, { rig: RIG_SCABBARD })],
      ["Bareheaded", F(JACK, { expr: "neutral", facing: -1 })],
      ["After the walk", S(JACK_WORN, { expr: "dazed" })],
    ];
    bodies.forEach(([t, d], i) => { const x = 20 + i * 390; fig(g, x, 530, 620, d); label(g, t, x + 186, 1178); });
    // ---- row 3: story poses ----
    title(g, "3. STORY POSES", 40, 1236);
    const poses: [string, Draw][] = [
      ["Draws the longbow", S(JACK_1940, { mode: "lunge", expr: "stern", rig: RIG_BOW(1) })],
      ["Pipes ashore", S(JACK_1941, { mode: "march", phase: 0.12, stride: 0.7, expr: "whistle", rig: RIG_PIPES })],
      ["Sword charge", S(JACK_1941, { mode: "march", phase: 0.1, stride: 1.2, expr: "grin", rig: RIG_SWORD_UP })],
      ["At sword-point", S(JACK_1941, { mode: "lunge", expr: "neutral", rig: RIG_SWORD_POINT })],
      ["Grenade: knocked out", F(JACK_1941, { mode: "fall", expr: "dazed", tilt: 16 })],
      ["Sheathes: the last line", F(JACK, { expr: "smile", facing: 1, rig: FRONT_SHEATHE })],
    ];
    poses.forEach(([t, d], i) => { const x = 20 + i * 390; fig(g, x, 1250, 540, d); label(g, t, x + 162, 1818); });
    // ---- row 4: cast + props ----
    title(g, "4. OTHER CAST + WEAPONS", 40, 1868);
    const cast: [string, Draw][] = [
      ["German", F(GERMAN(0), { expr: "stern", facing: -1 })],
      ["German, hands up", F({ ...GERMAN(1), rifle: false }, { expr: "shock", facing: -1, rig: HANDS_UP })],
      ["British patrol", F(BRITISH(2), { expr: "nervous", facing: 1 })],
      ["American", F(AMERICAN(0), { expr: "shock", facing: -1 })],
    ];
    cast.forEach(([t, d], i) => { const x = 0 + i * 215; fig(g, x, 1885, 370, d); label(g, t, x + 111, 2285, SMALL); });
    const u = 2.2;
    claymore(new Pen(g), [950, 2120], 90, u * 1.15);
    label(g, "Basket-hilted broadsword", 1140, 2285, SMALL);
    const lb = new Pen(g); longbow(lb, [1560, 2080], [1440, 2080], 1.5, 130); label(g, "Longbow + arrow", 1520, 2285, SMALL);
    g.save(); g.translate(1720, 2080); g.scale(0.55, 0.55);
    const c = { p: new Pen(g), u: 2.2, HH: 170, S: [130, 40] as [number, number], hN: [0, 0] as [number, number], hF: [0, 0] as [number, number], hc: -20, hx: 110, chin: 0, torsoBot: 0, tcx: 0, Ta: 0 };
    pipesUnder(c); pipesOver(c); pipesTop(c);
    g.restore();
    label(g, "Highland pipes", 1830, 2285, SMALL);
    label(g, "Palette", 2200, 2285, SMALL);
    ["#86653f", "#f0c8a2", "#8f8154", "#2c303a", "#8c2c2a", "#25543c"].forEach((c2, i) => { g.fillStyle = c2; g.fillRect(2070 + i * 44, 2190, 40, 56); });
  }, []);
  return (
    <AbsoluteFill style={{ backgroundColor: "#efe7d6" }}>
      <canvas ref={ref} width={SHEET_W} height={SHEET_H} style={{ position: "absolute", width: SHEET_W, height: SHEET_H }} />
      <Img src={staticFile("churchill/ref_portrait.jpg")} style={{ position: "absolute", left: 40, top: 80, width: 330, height: 330, objectFit: "cover" }} />
      <Img src={staticFile("churchill/ref_vaagso.jpg")} style={{ position: "absolute", left: 385, top: 80, width: 220, height: 330, objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 40, top: 420, width: 570, font: SMALL, textAlign: "center", color: "#2a2230" }}>Reference: Lt Col portrait; Vaagso, Dec 1941</div>
    </AbsoluteFill>
  );
};
