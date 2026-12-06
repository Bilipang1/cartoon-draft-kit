// This short in VideoHub's live preview (engine/live.ts): the same plug + assets as Bridge.tsx, and its evil-chair
// grade + overlays and the white flash drawn on the canvas. shortcut: the three gradients copy Bridge.tsx's CSS by hand;
// change both together (move them into one shared spec if they start changing).
import { mountLive } from "../../engine/live";
import { STORY } from "./plug";
import { loadAssets } from "./assets";
import { evilAt } from "./takeA";
import { whiteAt } from "./takeI";

/** a CSS radial-gradient(ellipse rx% ry% at cx% cy%, stops) on the canvas: radii and centre as fractions of W / H */
const ellipse = (g: CanvasRenderingContext2D, W: number, H: number, [rx, ry, cx, cy]: number[], stops: [number, string][]) => {
  g.save(); g.translate(cx * W, cy * H); g.scale(rx * W, ry * H);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [o, c] of stops) gr.addColorStop(o, c);
  g.fillStyle = gr; g.fillRect(-cx * W / (rx * W), -cy * H / (ry * H), W / (rx * W), H / (ry * H)); g.restore();
};

mountLive(STORY, {
  preload: loadAssets,
  filter: (f) => { const ev = evilAt(f); return ev > 0 ? `saturate(${1 + 0.22 * ev}) contrast(${1 + 0.14 * ev}) brightness(${1 - 0.1 * ev})` : undefined; },
  overlay: (g, f, W, H) => {
    const ev = evilAt(f), wh = whiteAt(f);
    if (ev > 0) {
      g.globalAlpha = ev; g.globalCompositeOperation = "multiply";
      ellipse(g, W, H, [0.75, 0.62, 0.5, 0.45], [[0, "rgb(255,200,205)"], [0.55, "rgb(235,120,135)"], [1, "rgb(120,10,45)"]]);
      g.globalCompositeOperation = "source-over";
      ellipse(g, W, H, [0.7, 0.6, 0.5, 0.42], [[0, "rgba(255,40,90,0.05)"], [0.48, "rgba(0,0,0,0)"], [1, "rgba(46,0,30,0.5)"]]);
    }
    if (wh > 0) { g.globalAlpha = wh; ellipse(g, W, H, [0.8, 0.7, 0.52, 0.46], [[0, "#fffef6"], [0.6, "#fff6e0"], [1, "#ffe9c4"]]); }
    g.globalAlpha = 1;
  },
});
