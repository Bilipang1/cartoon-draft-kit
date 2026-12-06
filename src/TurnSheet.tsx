// Turn sheet: the permanent check that a video's characters change perspective with the camera (r12e turn model).
// Every cast figure is drawn by THAT video's own toon.ts at the lens angles an orbit passes through (turn -180..180 deg)
// and, one frame per lens height, as a crane rises (elDeg). Inputs mirror cast.ts `put()` exactly, so any body part,
// costume or prop that doesn't follow `turn` / `elDeg` shows up as a part that jumps, holds, or slides off the body.
// Run after every toon.ts edit and before animating: `npx remotion still <Id>Turn out/<name>/turn_e<k>.png --frame=<k>`.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";

type Cell = { label: string; o?: unknown; f?: Record<string, unknown> };
type Toon = { Pen: new (g: CanvasRenderingContext2D) => unknown; bodyFront: (p: never, o: never, f: never) => void };

export const TURNS = [-180, -150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180];
export const ELEVS = [0, 30, 60]; // ground level, a 30 deg high lens, a crane over the head
const CW = 170, CH = 330, LW = 150, ROWS = 8, K = 0.28;

/** the FrontOpts `put()` hands bodyFront for a lens at yaw `yaw` and height `el` (cast.ts r12-r12e) */
export const lensOpts = (yaw: number, el: number, walking: boolean) => {
  const ya = (yaw * Math.PI) / 180, ay = Math.abs(yaw), lim = walking ? 1 : 1.5;
  const facing = Math.max(-lim, Math.min(lim, (ay >= 90 ? Math.sign(yaw) : Math.sin(ya)) * 1.5));
  const turn = Math.sign(yaw) * (walking ? ay - 36 * Math.sin(ya) ** 2 : ay);
  return { facing, turn, elDeg: el, look: Math.sin(ya), back: (ay - 90) / 80 > 0.97, ...(walking ? { yaw } : {}) };
};

export const makeTurnSheet = (toon: Toon, cast: Cell[]) => {
  const figs = cast.filter((c) => c.o);
  const pages = Math.ceil(figs.length / ROWS);
  const W = LW + CW * TURNS.length, H = CH * ROWS + 40;
  const Sheet: React.FC = () => {
    const frame = useCurrentFrame(), el = ELEVS[frame % ELEVS.length], page = Math.floor(frame / ELEVS.length);
    const ref = useRef<HTMLCanvasElement>(null);
    const [h] = useState(() => delayRender("turn sheet"));
    useEffect(() => {
      const g = ref.current!.getContext("2d")!;
      g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#241726"; g.font = "bold 20px Arial";
      g.fillText(`lens height ${el} deg  (page ${page + 1}/${pages})`, 8, 26);
      TURNS.forEach((t, j) => g.fillText(`${t}`, LW + j * CW + CW / 2 - 18, 26));
      figs.slice(page * ROWS, page * ROWS + ROWS).forEach((c, r) => {
        const y0 = 40 + r * CH, mode = (c.f?.mode as string) ?? "stand", walking = mode === "march" || mode === "stroll" || mode === "run";
        g.fillStyle = r % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(0, y0, W, CH);
        g.fillStyle = "#241726"; g.font = "bold 15px Arial";
        c.label.match(/.{1,17}(\s|$)/g)?.forEach((ln, k) => g.fillText(ln.trim(), 6, y0 + 30 + 18 * k));
        TURNS.forEach((t, j) => {
          g.save(); g.translate(LW + j * CW + CW / 2 - 150 * K * 2, y0 + 10); g.scale(K, K);
          // the cast cell's own pose, with every lens-driven key replaced as put() would (a fixed `facing` hides the turn)
          const { facing: _f, look: _l, back: _b, turn: _t, elDeg: _e, yaw: _y, ...pose } = (c.f ?? {}) as Record<string, unknown>;
          toon.bodyFront(new toon.Pen(g) as never, c.o as never, { mode: "stand", seed: r + 1, ...pose, ...lensOpts(t, el, walking) } as never);
          g.restore();
        });
      });
      continueRender(h);
    }, [h, el, page]);
    return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={W} height={H} /></AbsoluteFill>;
  };
  return { Sheet, frames: pages * ELEVS.length, width: W, height: H };
};
