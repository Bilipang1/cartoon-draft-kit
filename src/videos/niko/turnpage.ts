// Born-lore turn sheet page (no Remotion, no render): Niko's full body drawn by engine_bornlore at the lens angles of the
// skill's turn sheet (turn -180..180, lens 0 / 30 / 60), standing and walking. Open live/niko_turn.html in a browser.
import { Pen, bodyFront } from "../../engine_bornlore/toon";
import { NIKO, CAST } from "./cast";
const Q = new URLSearchParams(location.search);
const WHO = CAST[Q.get("who") ?? ""] ?? NIKO; // ?who=roman (any CAST name)
// ?turns=0,30,60,90&k=0.8&rows=1 = a big close check of a few angles
const TURNS = Q.get("turns")?.split(",").map(Number) ?? [-180, -150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180], ELEVS = [0, 30, 60];
/** the FrontOpts put() hands bodyFront for a lens at yaw / height (same as src/TurnSheet.tsx lensOpts) */
const lensOpts = (yaw: number, el: number, walking: boolean) => {
  const ya = (yaw * Math.PI) / 180, ay = Math.abs(yaw), lim = walking ? 1 : 1.5;
  const facing = Math.max(-lim, Math.min(lim, (ay >= 90 ? Math.sign(yaw) : Math.sin(ya)) * 1.5));
  const turn = Math.sign(yaw) * (walking ? ay - 36 * Math.sin(ya) ** 2 : ay);
  return { facing, turn, elDeg: el, look: Math.sin(ya), back: (ay - 90) / 80 > 0.97, ...(walking ? { yaw } : {}) };
};
// ?lineup=1 = the whole cast standing side by side at one turn (?turn=20), 9 per row, names under the feet
if (Q.get("lineup")) {
  const names = Q.get("names")?.split(",") ?? Object.keys(CAST), K2 = Number(Q.get("k") ?? 0.32), cw = 190 * K2 / 0.32, chh = 360 * K2 / 0.32, per = Number(Q.get("per") ?? 9);
  const cv = document.getElementById("c") as HTMLCanvasElement, rowsN = Math.ceil(names.length / per);
  cv.width = cw * per + 20; cv.height = rowsN * (chh + 30) + 10;
  const g = cv.getContext("2d")!; g.fillStyle = "#d9d4cc"; g.fillRect(0, 0, cv.width, cv.height);
  const t0 = performance.now(), turn = Number(Q.get("turn") ?? 20);
  names.forEach((n, i) => {
    const x0 = 10 + (i % per) * cw, y0 = 5 + Math.floor(i / per) * (chh + 30);
    g.save(); g.translate(x0 + cw / 2 - 300 * K2, y0); g.scale(K2, K2);
    bodyFront(new Pen(g), CAST[n], { mode: "stand", seed: 1, phase: 0.15, ...lensOpts(turn, Number(Q.get("el") ?? 0), false) } as never);
    g.restore(); g.fillStyle = "#241726"; g.font = "bold 16px Arial"; g.fillText(n, x0 + cw / 2 - g.measureText(n).width / 2, y0 + chh + 20);
  });
  document.title = `done ${Math.round(performance.now() - t0)} ms`;
  throw new Error("lineup drawn"); // stop here (the turn sheet below is the single-character view)
}
const K = Number(Q.get("k") ?? 0.3), CW = 170 * K / 0.3, CH = 330 * K / 0.3, LW = 120;
const rows = [...ELEVS.map((el) => ({ el, mode: "stand" })), { el: 0, mode: "stroll" }].slice(0, Number(Q.get("rows") ?? 4));
const cv = document.getElementById("c") as HTMLCanvasElement;
cv.width = LW + CW * TURNS.length; cv.height = 40 + CH * rows.length;
const g = cv.getContext("2d")!;
g.fillStyle = "#d9d4cc"; g.fillRect(0, 0, cv.width, cv.height);
g.fillStyle = "#241726"; g.font = "bold 18px Arial";
TURNS.forEach((t, j) => g.fillText(`${t}`, LW + j * CW + CW / 2 - 16, 26));
const t0 = performance.now();
rows.forEach((r, i) => {
  const y0 = 40 + i * CH;
  g.fillStyle = i % 2 ? "#d2cdc5" : "#dcd7cf"; g.fillRect(0, y0, cv.width, CH);
  g.fillStyle = "#241726"; g.fillText(`${r.mode} ${r.el}°`, 6, y0 + 30);
  TURNS.forEach((t, j) => {
    g.save(); g.translate(LW + j * CW + CW / 2 - 300 * K, y0 + 10); g.scale(K, K);
    bodyFront(new Pen(g), WHO, { mode: r.mode as "stand", seed: 1, phase: 0.15, ...lensOpts(t, r.el, r.mode !== "stand") } as never);
    g.restore();
  });
});
document.title = `done ${Math.round(performance.now() - t0)} ms`;
