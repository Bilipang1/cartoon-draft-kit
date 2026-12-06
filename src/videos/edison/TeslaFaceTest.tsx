// TEST ONLY (user 2026-11-12: "use Tesla's actual face ... a test, not to be used in actual unless approved").
// Tesla's cartoon body from the engine with his drawn head swapped for the photo head of the user's turnaround card
// (public/edison_test/tesla/vNNN.png, cut by scripts/cut_face_card.py), the view picked by the body's turn angle.
// How the head is found: the same pose is drawn once more with key colours (skin green, hair magenta); their bounding
// box gives the head; the real body is drawn with its head popped off the canvas and the photo goes there, chin on the chin.
// Frame 0: turn sheet (24 turns x 3 poses). Frame 1: six big views.
import React, { useEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { Pen, bodyFront, FrontOpts, TESLA } from "../../engine/toon";
import { PALM_UP } from "../../engine/arms";
import { lensOpts } from "../../TurnSheet";

const VIEWS = [0, 15, 30, 45, 60, 75, 90, 120, 135, 150, 165, 180, 195, 210, 225, 240, 255, 270, 285, 300, 315, 330, 345];
const POSES: { label: string; f: FrontOpts; walk?: boolean }[] = [
  { label: "standing", f: { expr: "neutral" } },
  { label: "'Pull the lever, I'm busy'", f: { expr: "smug", talk: 1, arms: { r: PALM_UP } } },
  { label: "walking", f: { expr: "neutral", mode: "march", phase: 0.3 }, walk: true },
];
const TURNS = Array.from({ length: 24 }, (_, i) => -165 + 15 * i);
const HERO = [0, 30, 60, 90, 150, 180];
export const COLS = 12, CW = 300, CH = 560, HW = 600, HH = 1000;
export const FT_W = COLS * CW, FT_H = 40 + 6 * CH;
const KEY = { ...TESLA, skin: "#00ff00", hair: "#ff00ff", backHair: "#ff00ff", moustache: "#00ff00" };

/** draw one 600 x 1000 Tesla card with the photo head into g (at its current transform) */
const drawCard = (g: CanvasRenderingContext2D, f: FrontOpts, heads: Map<number, HTMLImageElement>, yaw: number) => {
  const key = document.createElement("canvas"); key.width = HW; key.height = HH;
  const kg = key.getContext("2d")!; bodyFront(new Pen(kg), KEY, { mode: "stand", seed: 7, ...f });
  const real = document.createElement("canvas"); real.width = HW; real.height = HH;
  // the real body with its drawn head popped far up off the canvas (engine headUp), so the coat top stays whole
  const rg = real.getContext("2d")!; bodyFront(new Pen(rg), TESLA, { mode: "stand", seed: 7, ...f, headUp: 6 });
  rg.clearRect(0, 0, HW, 120); // anything of the popped head still on the canvas
  // head bbox from the key render (skin green / hair magenta)
  const px = kg.getImageData(0, 0, HW, HH).data;
  let y0 = HH, y1 = -1, x0 = HW, x1 = -1;
  for (let y = 0; y < HH; y++) for (let x = 0; x < HW; x++) { const i = 4 * (y * HW + x), r = px[i], gg = px[i + 1], bb = px[i + 2];
    if ((gg > 120 && r < 110 && bb < 110) || (r > 120 && bb > 120 && gg < 100)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); } }
  if (y1 < 0) { g.drawImage(real, 0, 0); return; }
  g.drawImage(real, 0, 0);
  const v = ((yaw % 360) + 360) % 360, near = VIEWS.reduce((p, c) => (Math.min(Math.abs(c - v), 360 - Math.abs(c - v)) < Math.min(Math.abs(p - v), 360 - Math.abs(p - v)) ? c : p));
  const im = heads.get(near)!, h = (y1 - y0) * 1.12, w = (im.width / im.height) * h;
  g.drawImage(im, (x0 + x1) / 2 - w / 2, y1 + 6 - h, w, h);
};

export const TeslaFaceTest: React.FC = () => {
  const frame = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const [h] = useState(() => delayRender("tesla face test"));
  useEffect(() => {
    const heads = new Map<number, HTMLImageElement>();
    Promise.all(VIEWS.map((v) => new Promise<void>((ok, bad) => { const im = new Image(); im.onload = () => { heads.set(v, im); ok(); }; im.onerror = bad; im.src = staticFile(`edison_test/tesla/v${String(v).padStart(3, "0")}.png`); }))).then(() => {
      const g = ref.current!.getContext("2d")!;
      g.fillStyle = "#cfd6d2"; g.fillRect(0, 0, FT_W, FT_H);
      g.fillStyle = "#241726"; g.font = "bold 22px Arial";
      if (frame === 0) {
        g.fillText("TEST ONLY - Tesla photo head on the cartoon body, lens at eye level, turn -165..180 deg", 10, 28);
        POSES.forEach((p, pi) => TURNS.forEach((t, ti) => {
          const col = ti % COLS, row = pi * 2 + Math.floor(ti / COLS), x = col * CW, y = 40 + row * CH;
          g.fillStyle = (col + row) % 2 ? "#c8d0cc" : "#d6dcd8"; g.fillRect(x, y, CW, CH);
          g.save(); g.translate(x, y + 50); g.scale(0.5, 0.5);
          const lo = lensOpts(t, 0, !!p.walk); drawCard(g, { ...p.f, ...lo } as FrontOpts, heads, lo.turn); // the view follows the drawn head turn (walkers: a - 36 sin^2 a)
          g.restore();
          g.fillStyle = "#241726"; g.font = "bold 16px Arial"; g.fillText(`${p.label}  ${t}`, x + 8, y + 22);
        }));
      } else {
        g.fillText("TEST ONLY - Tesla photo head, big views", 10, 28);
        HERO.forEach((t, i) => { g.save(); g.translate(i * HW, 80); drawCard(g, { ...POSES[i % 2].f, ...lensOpts(t, 0, false) } as FrontOpts, heads, t); g.restore();
          g.fillStyle = "#241726"; g.fillText(`${t} deg`, i * HW + 20, 70); });
      }
      continueRender(h);
    }).catch((e) => { console.error(e); continueRender(h); });
  }, [h, frame]);
  return <AbsoluteFill style={{ background: "#cfd6d2" }}><canvas ref={ref} width={FT_W} height={FT_H} /></AbsoluteFill>;
};
