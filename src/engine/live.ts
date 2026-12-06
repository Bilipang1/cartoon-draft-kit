// VideoHub live page (2026-11-13): plays a short straight from its code in VideoHub's live preview, frame-accurate,
// with VideoHub's notes on frames. Remotion stays the final renderer; this is a second entry into the same engine.
// Contract (VideoHub docs/PROJECT-CONTRACT.md §2): window.renderOut(t) draws second t SYNCHRONOUSLY on one fixed-size
// 1080x1920 canvas, window.READY = true once loaded. The pose + post chain are frame.ts (shared with Bridge.tsx); the
// renderer, camera and composer below copy what R3F / @remotion/three / @react-three/postprocessing set up for Bridge.tsx
// (sRGB output, PCF soft shadows, no renderer tone mapping, MSAA 4, HalfFloat buffers, the same pass merging).
// Everything the Bridge does with DOM layers (shot crossfade opacity, memory/ShotDef CSS, whip blur, subtitles) is
// drawn onto the one output canvas, so VideoHub's note pictures show the whole frame.
// WebGL size: ?dpr=0.5 (default, = the "studio-half" Studio) or ?dpr=1 (full size); pixel parameters scale with it.
import * as THREE from "three";
import { Effect, EffectComposer, EffectPass, Pass, RenderPass } from "postprocessing";
import { World, loadKit } from "./world";
import { Pool } from "./act";
import { StoryPlug, setPlug } from "./plug";
import { ALL_ON, PostToggles, makeFx, poseFrame, postChain, shotFilter } from "./frame";
import { staticFile } from "remotion";

export type LiveExtras = {
  /** the short's own loads (textures, models) before the set builds */
  preload?: () => Promise<unknown>;
  /** a CSS filter over the whole engine picture (what the short's Bridge.tsx wraps the engine in) */
  filter?: (f: number) => string | undefined;
  /** the short's overlays drawn on top (its Bridge.tsx overlay divs) */
  overlay?: (g: CanvasRenderingContext2D, f: number, W: number, H: number) => void;
};

const W = 1080, H = 1920, FPS = 30;

/** @react-three/postprocessing's buildPasses (mergeMode "auto"): neighbouring effects share one EffectPass unless two
 *  convolutions meet or a convolution meets a mainUv effect; passes stay on their own */
const isConv = (e: Effect) => (e.getAttributes() & 2) === 2;
const mainUv = (e: Effect) => /mainUv/.test(e.getFragmentShader() ?? "");
const buildPasses = (nodes: (Effect | Pass)[], cam: THREE.Camera) => {
  const out: Pass[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    if (!(n instanceof Effect)) { out.push(n); continue; }
    const fx = [n]; let conv = isConv(n), uv = mainUv(n), next;
    while ((next = nodes[i + 1]) instanceof Effect) {
      const nc = isConv(next), nu = mainUv(next);
      if ((conv && nc) || (conv && nu) || (uv && nc)) break;
      fx.push(next); conv ||= nc; uv ||= nu; i++;
    }
    out.push(new EffectPass(cam, ...fx));
  }
  return out;
};

/** one WebGL context for both views: every texture is uploaded once (two contexts held two copies of the set's
 *  textures and pushed the GPU's 8 GB to the edge) */
const makeRenderer = (dpr: number) => {
  const canvas = document.createElement("canvas");
  const gl = new THREE.WebGLRenderer({ canvas, powerPreference: "high-performance", antialias: false, alpha: true, stencil: false });
  gl.setPixelRatio(dpr); gl.setSize(W, H, false);
  gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.NoToneMapping; gl.toneMappingExposure = 1;
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
  return gl;
};

const makeView = (gl: THREE.WebGLRenderer, kit: Awaited<ReturnType<typeof loadKit>>, on: PostToggles, msaa: number, noVol: boolean) => {
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, W / H, 0.2, 1500); cam.position.set(0, 0, 5); cam.lookAt(0, 0, 0);
  const world = new World(kit); scene.add(world.root);
  const fx = makeFx(scene, cam, on);
  const composer = new EffectComposer(gl, { multisampling: msaa, frameBufferType: THREE.HalfFloatType });
  composer.addPass(new RenderPass(scene, cam));
  composer.setSize(W, H, false);
  for (const p of buildPasses(postChain(fx, on).filter((p) => !(noVol && p === fx.vol)), cam)) composer.addPass(p);
  const target = new THREE.Vector3();
  return (id: number, f: number) => { poseFrame(world, fx, on, target, id, f, cam, scene); composer.render(1 / FPS); };
};

const canvas2d = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return [c, c.getContext("2d")!] as const; };

/** subtitles as Bridge.tsx draws them: rounded bold white 80 px, 24-offset warm near-black ring, centred at 70 % height, 1000 px wide */
const RING = Array.from({ length: 24 }, (_, i) => [7 * Math.cos((i / 24) * Math.PI * 2), 7 * Math.sin((i / 24) * Math.PI * 2)]);
const subtitle = (g: CanvasRenderingContext2D, text: string) => {
  g.font = "80px SubtitleFont"; g.textAlign = "center"; g.textBaseline = "middle";
  const lines: string[] = [];
  for (const w of text.split(/\s+/)) { const l = lines.length ? lines[lines.length - 1] + " " + w : w; if (lines.length && g.measureText(l).width > W - 80) lines.push(w); else lines[Math.max(0, lines.length - 1)] = l; }
  const lh = 88, top = H * 0.7 - (lines.length * lh) / 2;
  lines.forEach((l, i) => {
    const y = top + lh * (i + 0.5);
    g.fillStyle = "#160e12"; for (const [dx, dy] of RING) g.fillText(l, W / 2 + dx, y + dy);
    g.fillStyle = "#fff"; g.fillText(l, W / 2, y);
  });
};

/** animatic mode (pipeline v2, 2026-11-20; ?animatic=<short> loads public/<short>/words.json): a dark band on top with the
 *  take id + frame and the VO sentence playing (the word being said in yellow), so the user judges each shot against its line */
type VoWord = { w: string; s: number; e: number };
const sentencesOf = (words: VoWord[]) => {
  const out: { a: number; ws: { w: string; a: number }[] }[] = [];
  let cur: (typeof out)[number] | null = null;
  for (const x of words) {
    if (!cur) { cur = { a: Math.round(x.s * FPS), ws: [] }; out.push(cur); }
    cur.ws.push({ w: x.w, a: Math.round(x.s * FPS) });
    if (/[.?!]["”']?$/.test(x.w)) cur = null;
  }
  return out;
};
const animaticBand = (g: CanvasRenderingContext2D, f: number, shot: number, sents: ReturnType<typeof sentencesOf>) => {
  // the picture leads its line by ~5 f (ref2 timing), so the band switches sentence 5 f early too
  const s = [...sents].reverse().find((x) => x.a <= f + 5);
  g.save(); g.fillStyle = "rgba(0,0,0,0.62)"; g.fillRect(0, 0, W, 300);
  g.font = "bold 44px sans-serif"; g.textAlign = "left"; g.textBaseline = "top"; g.fillStyle = "#9fd3ff";
  g.fillText(`shot ${shot}   f${f}`, 40, 24);
  if (s) {
    // a long sentence (rocket: 40+ words) shows the 16 words around the one being said, so the band stays 3 lines
    const cur = Math.max(0, s.ws.reduce((k, v, j) => (f >= v.a - 1 ? j : k), 0)), i0 = s.ws.length <= 16 ? 0 : Math.max(0, Math.min(cur - 5, s.ws.length - 16));
    g.font = "46px sans-serif"; let x = 40, y = 92;
    if (i0 > 0) { g.fillStyle = "#ffffff"; g.fillText("… ", x, y); x += g.measureText("… ").width; }
    for (const w of s.ws.slice(i0, i0 + 16)) {
      const t = w.w + " ", wd = g.measureText(t).width;
      if (x + wd > W - 40) { x = 40; y += 58; }
      g.fillStyle = f >= w.a - 1 && !s.ws.some((v) => v.a > w.a && f >= v.a - 1) ? "#ffd84a" : "#ffffff";
      g.fillText(t, x, y); x += wd;
    }
  }
  g.restore();
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const mountLive = async (P: StoryPlug<any>, x: LiveExtras = {}) => {
  const win = window as unknown as { renderOut?: (t: number) => void; READY?: boolean; __config?: object; __vhError?: string };
  try {
    setPlug(P);
    // test switches (like Remotion's inputProps): ?dpr=0.5 WebGL size, ?msaa=4, ?post={"ink":false,...} (frame.ts PostToggles), ?vol=0, ?shadow=0, ?cards=0.41 / ?fastCards=0.15 (card resolution paused / playing)
    const q = new URLSearchParams(location.search);
    const dpr = +(q.get("dpr") ?? 0.5) || 0.5, msaa = +(q.get("msaa") ?? 4), noVol = q.get("vol") === "0";
    // character cards: designed for the 1440-wide final; paused frames draw them at the preview's size (sharp, ?cards=),
    // playback at ?fastCards= (0.15: every take ~30 ms a frame on the RTX 5050, vs 45-120 ms sharp)
    const sharp = +(q.get("cards") ?? 0) || Math.min(1, (1080 * dpr) / 1440 * 1.1), fast = Math.min(sharp, +(q.get("fastCards") ?? 0.15));
    Pool.res = sharp;
    const on: PostToggles = { ...ALL_ON, ...JSON.parse(q.get("post") ?? "{}") };
    const font = new FontFace("SubtitleFont", `url(${staticFile(P.font)})`).load().then((ff) => document.fonts.add(ff));
    const anim = q.get("animatic");
    const [kit, , , sents] = await Promise.all([loadKit(), x.preload?.(), font,
      anim ? fetch(staticFile(`${anim}/words.json`)).then((r) => r.json()).then(sentencesOf).catch(() => []) : Promise.resolve(null)]);
    // two views like the Bridge's two stacked ShotViews ("base" + "over" during a place crossfade), both built up front
    // so the first crossfade does not stall on building a second world
    const gl = makeRenderer(dpr);
    if (q.get("shadow") === "0") gl.shadowMap.enabled = false;
    (window as unknown as { __gl: THREE.WebGLRenderer }).__gl = gl; // for timing scripts
    const views = [makeView(gl, kit, on, msaa, noVol), makeView(gl, kit, on, msaa, noVol)];
    const [L, lg] = canvas2d(), [B, bg] = canvas2d();
    const out = document.createElement("canvas"); out.width = W; out.height = H; document.body.append(out);
    const og = out.getContext("2d")!;
    const blur = document.querySelector("#whip feGaussianBlur") as SVGFEGaussianBlurElement;

    const draw = (f: number) => {
      lg.clearRect(0, 0, W, H);
      P.tl.layersAt(f).forEach((l: { id: number; alpha: number }, i: number) => {
        views[i](l.id, f);
        lg.globalAlpha = l.alpha; lg.filter = shotFilter(l.id, f) ?? "none";
        lg.drawImage(gl.domElement, 0, 0, W, H);
      });
      lg.globalAlpha = 1; lg.filter = "none";
      bg.filter = "none"; bg.fillStyle = "#cfe3f2"; bg.fillRect(0, 0, W, H);
      const wb = P.tl.whipBlur(f), mb = P.tl.motionBlur(f);
      if (Math.max(wb, mb[0], mb[1]) > 0.5) { blur.setAttribute("stdDeviation", `${Math.max(wb, mb[0])} ${mb[1]}`); bg.filter = "url(#whip)"; }
      bg.drawImage(L, 0, 0); bg.filter = "none";
      const c = P.captionAt(f); if (c) subtitle(bg, c.text);
      og.filter = x.filter?.(f) ?? "none"; og.drawImage(B, 0, 0); og.filter = "none";
      x.overlay?.(og, f, W, H);
      if (sents) animaticBand(og, f, P.tl.layersAt(f)[0].id, sents);
    };
    // compile every shader once before playback (the crossfade view too)
    views[1](P.tl.layersAt(0)[0].id, 0); draw(0);
    win.__config = { width: W, height: H, fps: FPS, duration: P.TOTAL / FPS };
    // calls < 120 ms apart = playing or scrubbing: fast cards; 150 ms after the last call the same frame is redrawn
    // sharp, so a paused frame (and VideoHub's note picture of it) always has full-quality faces
    let last = 0, idle = 0, shown = 0;
    win.renderOut = (t: number) => {
      const now = performance.now();
      Pool.res = now - last < 120 ? fast : sharp; last = now;
      shown = Math.max(0, Math.min(P.TOTAL - 1, Math.floor(t * FPS + 1e-6)));
      draw(shown);
      clearTimeout(idle);
      if (Pool.res !== sharp) idle = window.setTimeout(() => { Pool.res = sharp; draw(shown); }, 150);
    };
    win.READY = true;
  } catch (e) {
    win.__vhError = e instanceof Error ? e.message : String(e);
    throw e;
  }
};
