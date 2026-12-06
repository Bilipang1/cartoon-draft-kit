// Golden Master benchmark (3 shots, 180 f) on the bridge engine: flat characters in a 3D toon world.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain (look-match pass):
//   lens blur pre + main (thin-lens DOF per shot from dofAt) -> InkPass (world ink lines, own pass) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs AFTER the DOF (round 4): lines drawn before it blurred away with the background (24-34 % of world edges
// inked). The ink pass gets the lens parameters every frame and widens/softens its lines on defocused surfaces, so
// the bokeh stays soft under dark lines. Bloom after the DOF so glows defocus with their source; the grade is
// display-referred, so it comes after tone mapping. Every pixel-sized parameter is specified at
// 1080x1920 and scaled with the output size, so stills at --scale 0.5 and the 1440x2560 final match.
// Place changes crossfade (eased 24 f) by stacking a second canvas for the fade frames. PASS ORDER RULE: the ink is its own
// pass, now AFTER the lens blur passes; never merge DOF and ink into one EffectPass (the DOF erases the ink).
// inputProps post.view: "geo" = no ink + no lens (ground-truth edges), "mask"/"occ" = audit renders (World.auditView).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, InkOptions, noInkFallback } from "./ink";
import { LensBlur, GrainEffect, ZoomBlurEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { TOTAL, shotOf, layersAt, dofAt, focusAt, whipBlur, zoomAt, memAt, motionBlur } from "./story";
import { captionAt } from "./captions";
import { VolumetricEffect } from "./volumetric";

export const BRIDGE_FRAMES = TOTAL;

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type View = "full" | "geo" | "mask" | "occ" | "normals" | "fgmask" | "shA" | "shB"; // BLENDER_TEST: + fgmask, shA, shB
type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean; view: View;
  inkOpts?: InkOptions }; // inkOpts: ink tuning overrides for test stills
const toggles = (): PostToggles => {
  const t: PostToggles = { ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, view: "full", ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) };
  return t.view === "geo" ? { ...t, ink: false, lens: false } : t;
};

/** Bloom for emissive sources only (depth.md 6.4). Its MIP chain always starts at 540x960 (half of 1080x1920),
 *  whatever the output size, so the glow keeps the same size relative to the frame (e-fold ~30 px at 1080p,
 *  ~1.5 % of the frame height) at 540, 1080 and 1440 widths. ADD blend: HDR-safe (SCREEN darkens values > 1). */
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

/** r15 soft glow: a second, faint bloom that only lifts the brightest lit highlights into a wide halo (the cinematic
 *  "diffusion" look); its own MIP chain is fixed at 540x960 like makeBloom, so it is the same at every output size */
const makeGlow = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.3, luminanceThreshold: 0.85, luminanceSmoothing: 0.35, mipmapBlur: true, levels: 8, radius: 0.85 });
  const mip = b.mipmapBlurPass;
  const setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();
/** r8 in-scatter per metre of sunlit air (linear HDR, before tone mapping) */
const VOL_DAY = 0.032, VOL_ON = true; // r8: subtle sunlit haze; real shafts where the gate, towers and trees shade the air

const useKit = () => {
  const [kit, setKit] = useState<Kit | null>(null);
  const [handle] = useState(() => delayRender("bridge kit"));
  useEffect(() => { loadKit().then((k) => { setKit(k); continueRender(handle); }); }, [handle]);
  return kit;
};

const Inner: React.FC<{ id: number; kit: Kit }> = ({ id, kit }) => {
  const f = useCurrentFrame();
  const { camera, scene, advance } = useThree();
  // Remotion 4.0.535 paints a new canvas before the composer has mounted, which leaves its first frame blank: paint once more
  useEffect(() => {
    const h = delayRender("first composer paint");
    requestAnimationFrame(() => { advance(performance.now()); continueRender(h); });
  }, [advance]);
  const world = useMemo(() => new World(kit), [kit]);
  const target = useMemo(() => new THREE.Vector3(), []);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera, on.inkOpts),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    glow: makeGlow(), // r15: soft highlight glow (sunlit stone, gold, flames), wide and faint
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    zoom: new ZoomBlurEffect(), // r13: forward-flight streaks (ref 13 fly)
    vol: new VolumetricEffect(), // r8: sunlit air carved by the real shadow map + a sun-tracking lens flare
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
  }), [camera, scene, on]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {on.lens && on.pre ? <primitive object={fx.lens.pre} dispose={null} /> : null}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : null}
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : null}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : null}
      {on.bloom ? <primitive object={fx.glow} dispose={null} /> : null}
      {VOL_ON ? <primitive object={fx.vol} dispose={null} /> : null}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : null}
      {on.lens ? <primitive object={fx.zoom} dispose={null} /> : null}
      {on.grain ? <primitive object={fx.grain} dispose={null} /> : null}
    </EffectComposer>
  ), [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  world.bvRestore(); // BLENDER_TEST
  target.copy(world.update(id, f, cam, scene));
  (window as unknown as { __H: unknown }).__H = { world, scene, cam, id, f }; // BLENDER_TEST temp hook (remove after the Blender benchmark)
  // test stills only: inputProps `{ debugCam: { pos, look } }` views the set from any point (world previews)
  const dbg = (getInputProps() as { debugCam?: { pos: [number, number, number]; look: [number, number, number] } }).debugCam;
  if (dbg) { cam.position.set(...dbg.pos); cam.lookAt(...dbg.look); cam.updateMatrixWorld(); target.set(...dbg.look); }
  noInkFallback(world.root);
  if (on.view === "fgmask" || on.view === "shA" || on.view === "shB") { world.blenderView(on.view, scene); return <primitive object={world.root} dispose={null} />; } // BLENDER_TEST
  if (on.view === "mask" || on.view === "occ" || on.view === "normals") {
    world.auditView(on.view, f, cam, scene);
    return <primitive object={world.root} dispose={null} />;
  }
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = dofAt(f, id);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...focusAt(id, f)); else fpt.copy(target); // focusAt lifts road-take focus points onto the hill
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  fx.ink.setLens({ focus: fx.lens.focus, cInf: on.lens ? d.cInf : 0, nearScale: fx.lens.nearScale, maxCoC: fx.lens.maxCoC });
  gradeFor(fx.grade, shotOf(id).light);
  { const day = shotOf(id).light === "day"; fx.glow.intensity = day ? 0.34 : 0.3; fx.glow.luminanceMaterial.threshold = day ? 0.78 : 0.85; } // Harald v4: less Weinsberg soft glow (the world read milky) // v6: a softer, dreamier glow outdoors (the hall keeps its approved glow)
  fx.zoom.strength = zoomAt(id, f);
  { const lt = shotOf(id).light; cam.updateMatrixWorld();
    fx.vol.setFrame(scene, cam, world.hazeCenter(id), world.hazeDir(id), lt === "golden" ? "#ffc890" : lt === "nightin" ? "#9fb6ff" : "#ffe2b0", lt === "day" ? VOL_DAY * 1.25 /* r5: the wife video's shafts (it ran 1.0; Harald had 0.7) */ : lt === "golden" ? VOL_DAY * 0.2 : lt === "interior" ? VOL_DAY * 22 : lt === "nightin" ? VOL_DAY * 9 : 0, lt === "day" || lt === "golden"); } // v6: interior shafts through the clerestory
  fx.grain.seed = f; // deterministic per frame
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
// r8: the v4 SVG god rays (a fixed drawing from the top-right corner) are gone: volumetric.ts lights the air for real
// r1 the memory look (storyboard: "colors become a bit less saturated"): desaturated with a warm sepia lift
const memFilter = (m: number) => (m > 0.01 ? `saturate(${(1 - 0.55 * m).toFixed(3)}) sepia(${(0.3 * m).toFixed(3)}) brightness(${(1 + 0.03 * m).toFixed(3)})` : undefined);
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number; f: number }> = ({ id, kit, alpha, f }) => (
  <AbsoluteFill style={{ opacity: alpha, filter: memFilter(memAt(id, f)) }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** subtitles as on the Churchill / sniper shorts (user default): rounded bold white, black ring, centred at 70 % height */
const RING = Array.from({ length: 24 }, (_, i) => `${(7 * Math.cos((i / 24) * Math.PI * 2)).toFixed(2)}px ${(7 * Math.sin((i / 24) * Math.PI * 2)).toFixed(2)}px 0 #160e12`).join(","); // warm near-black: no pure #000 anywhere (CLAUDE.md 4)
/** loaded from a file: the headless browser silently falls back to plain Arial when asked for the system font */
const useSubtitleFont = () => {
  const [handle] = useState(() => delayRender("subtitle font"));
  useEffect(() => { new FontFace("SubtitleFont", `url(${staticFile("egyptcat/ARLRDBD.TTF")})`).load().then((ff) => { document.fonts.add(ff); continueRender(handle); }); }, [handle]);
};
const Subtitle: React.FC<{ f: number }> = ({ f }) => {
  const c = captionAt(f);
  if (!c) return null;
  return <div style={{ position: "absolute", left: 40, right: 40, top: "70%", transform: "translateY(-50%)", textAlign: "center", fontFamily: "SubtitleFont", fontSize: 80, lineHeight: 1.1, color: "#fff", textShadow: RING }}>{c.text}</div>;
};

export const BridgeShort: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  useSubtitleFont();
  if (!kit) return null;
  const subs = (getInputProps() as { subs?: boolean }).subs !== false;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {/* r10 whip pan (ref2: 4 f to a ~300 px/f core, ~9 f of heavy blur): a horizontal-only blur over the frame while
          story.ts swings the lens; the shot cut sits at the blur peak */}
      {/* scene A v3: + camera motion blur along x / y on fast legs (story.ts motionBlur) */}
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="whip" x="-10%" y="-6%" width="120%" height="112%"><feGaussianBlur stdDeviation={`${Math.max(whipBlur(f), motionBlur(f)[0])} ${motionBlur(f)[1]}`} /></filter></svg>
      <AbsoluteFill style={Math.max(whipBlur(f), motionBlur(f)[0], motionBlur(f)[1]) > 0.5 ? { filter: "url(#whip)" } : undefined}>
        {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} f={f} />)}
      </AbsoluteFill>
      {subs && <Subtitle f={f} />}
    </AbsoluteFill>
  );
};
