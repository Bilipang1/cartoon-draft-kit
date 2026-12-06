// Niko SET BROWSER (2026-11-19): one set of niko-cartoon/SETS.md in the born-lore engine's live renderer, under its planned
// light, Niko standing in it for scale. Not a shot plan: an orbit to look round the place.
// Page: live/niko_sets.html?set=<key>  (&az= &el= &r= hold an angle, &auto=0 stops the turn). Drag = orbit, wheel = distance,
// A = auto turn on/off. Bundle: npx esbuild src/videos/niko/setlive.ts --bundle --format=esm --alias:remotion=./src/engine_bornlore/remotionShim.ts --outfile=out/live/niko_sets.js
import * as THREE from "three";
import { mountLive } from "../../engine_bornlore/live";
import type { StoryPlug } from "../../engine_bornlore/plug";
import { timeline, ShotDef, Key } from "../../engine_bornlore/camera";
import { makeMouth } from "../../engine_bornlore/mouth";
import { LIGHTS, LOOK } from "../../engine_bornlore/lights";
import { beginStage, put, Stage, CamInfo } from "../../engine_bornlore/act";
import { FPS } from "../../engine_bornlore/math";
import { NIKO } from "./cast";
import { SETS, setOf } from "./sets";
import { loadNikoTex } from "./sets/nkit";

const Q = new URLSearchParams(location.search);
const S = setOf(Q.get("set") ?? "village");
const TOTAL = 3000; // the page loops this clock: one full auto turn
const V = { az: +(Q.get("az") ?? S.cam.az), el: +(Q.get("el") ?? S.cam.el), r: +(Q.get("r") ?? S.cam.r), auto: Q.get("auto") !== "0", t0: 0 };
const D2R = Math.PI / 180;
const azAt = (f: number) => { const sw = S.cam.sweep ?? 0, u = (f - V.t0) / TOTAL; return V.az + (V.auto ? (sw ? sw * Math.sin(u * 2 * Math.PI) : u * 360) : 0); };
const view = (f: number) => {
  const az = azAt(f);
  const [lx, ly, lz] = S.cam.look, el = V.el * D2R, a = az * D2R;
  return { pos: [lx + V.r * Math.cos(el) * Math.sin(a), ly + V.r * Math.sin(el), lz + V.r * Math.cos(el) * Math.cos(a)] as [number, number, number], look: S.cam.look, fov: S.cam.fov ?? 52, roll: 0 };
};
const SHOTS: ShotDef[] = [{ id: 1, a: 0, b: TOTAL, light: S.light, place: "plain", sunW: S.sun }];
const CAMS: Record<number, Key[]> = { 1: [{ f: 0, s: view }] };
const TL = timeline({ SHOTS, CAMS, WHIP_CUTS: {}, WHIPS: [], KICKS: [], YAW: {}, FLY_WIN: {}, DOF: [{ id: 1, f: 0, cInf: 0 }] });
const { visemeAt, lineWords } = makeMouth([], "0");
const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS;
  beginStage(S.light, t, id, cam);
  const [x, y, z] = S.niko;
  put(out, cam, t, NIKO, "niko", 0, x, y, z, { expr: "neutral" }, S.nikoDir ?? [0, 1]);
  return out;
};
const P: StoryPlug<null> = {
  TOTAL, SHOTS, CAMS, tl: TL, mouth: { visemeAt, lineWords }, captionAt: () => undefined, font: "egyptcat/ARLRDBD.TTF",
  stage, buildSet: (R, kit) => { const g = new THREE.Group(); g.name = "nikoSet"; R.add(g); S.build(g, kit); return null; },
  poseSet: (_s, _id, f) => S.pose?.(f),
  KEEP_NEAR: ["nikoSet"],
  look: {
    lights: { [S.light]: { ...LIGHTS[S.light], ...S.tweak } },
    world: S.world ? { [S.light]: { ...LOOK[S.light], ...S.world } } : undefined,
    volumetricBy: { [S.light]: S.vol ?? 0 },
  },
};

// ---- side panel: this set's plan + every set ----
const panel = document.getElementById("panel")!;
panel.innerHTML = `<h2>${S.title}</h2><p class="k">${S.key} · ${S.light}</p><p>${S.plan}</p>
<p class="h">drag = orbit · wheel = distance · A = auto turn</p><ol>${SETS.map((s) => `<li${s.key === S.key ? ' class="on"' : ""}><a href="?set=${s.key}">${s.title}</a></li>`).join("")}</ol>`;

mountLive(P, { preload: loadNikoTex }).then(() => {
  const win = window as unknown as { renderOut: (t: number) => void };
  let f = 0, drag: [number, number] | null = null;
  const cv = document.querySelector("body > canvas:last-of-type") as HTMLCanvasElement;
  cv.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY]; V.az = azAt(f); V.auto = false; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => { if (!drag) return; V.az -= (e.clientX - drag[0]) * 0.3; V.el = Math.max(-5, Math.min(85, V.el + (e.clientY - drag[1]) * 0.2)); drag = [e.clientX, e.clientY]; });
  cv.addEventListener("pointerup", () => { drag = null; });
  cv.addEventListener("wheel", (e) => { e.preventDefault(); V.r = Math.max(0.6, V.r * (e.deltaY > 0 ? 1.08 : 1 / 1.08)); }, { passive: false });
  addEventListener("keydown", (e) => { if (e.key === "a" || e.key === "A") { V.az = azAt(f); V.auto = !V.auto; V.t0 = f; } });
  // still=1: draw one sharp frame and stop (checks); otherwise redraw only while something moves (auto turn, a drag, a set's fire / water)
  let dirty = true; cv.addEventListener("pointermove", () => { dirty = true; }); cv.addEventListener("wheel", () => { dirty = true; }); addEventListener("keydown", () => { dirty = true; });
  if (Q.get("still") === "1") { win.renderOut(0); (document as unknown as { title: string }).title = "ready"; return; }
  const loop = () => { if (V.auto || drag || dirty || S.pose) { win.renderOut(f / FPS); dirty = false; } f = (f + 1) % TOTAL; requestAnimationFrame(loop); };
  loop();
});
