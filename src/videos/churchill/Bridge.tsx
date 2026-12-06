// "The Bridge That Fell for a Song": our original 67 s short in the flat-characters-in-a-3D-toon-world style.
// One three.js world (world.ts) posed per frame from the story timeline (story.ts). Post chain (look-match pass):
//   InkPass (world ink lines, own pass) -> lens blur pre + main (thin-lens DOF per shot from dofAt) ->
//   [bloom (emissive only) + NEUTRAL tone mapping + colour grade] (one merged EffectPass), MSAA 4.
// Ink runs before the DOF so lines blur with what they belong to; bloom after the DOF so glows defocus with their
// source; the grade is display-referred, so it comes after tone mapping. Every pixel-sized parameter is specified at
// 1080x1920 and scaled with the output size, so stills at --scale 0.5 and the 1440x2560 final match.
// Place changes crossfade by stacking a second canvas for the fade frames; the hook ends on a 4-frame white flash.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World, loadKit } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur, GrainEffect } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { Kit } from "./build";
import { captionAt } from "./captions";
import { TOTAL, FLASH_AT, IRIS, WIPES, shotById, layersAt, dofAt, whipAt, whipVAt } from "./story";

export const BRIDGE_FRAMES = TOTAL;

/** A/B switches for test stills only (Remotion inputProps `{ post: { ink: false, ... } }`); everything is on by default. */
type PostToggles = { ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean; grain: boolean };
const toggles = (): PostToggles => ({ ink: true, lens: true, pre: true, bloom: true, grade: true, grain: false, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });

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

const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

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
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    grain: new GrainEffect({ amount: 0.025, cellPx: 1.5 }), // film grain, OFF by default (inputProps post.grain): the reference measures no grain and it quadruples the file size
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : null}
      {on.lens && on.pre ? <primitive object={fx.lens.pre} dispose={null} /> : null}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : null}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : null}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : null}
      {on.grain ? <primitive object={fx.grain} dispose={null} /> : null}
    </EffectComposer>
  ), [fx, on]);
  const cam = camera as THREE.PerspectiveCamera;
  target.copy(world.update(id, f, cam, scene));
  noInkFallback(world.root);
  // thin-lens focus: distance along the view axis to the shot's focus point (default: the camera's look target)
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus(f)); else fpt.copy(target);
  fx.lens.focus = Math.max(0.3, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, shotById(id).light);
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
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number }> = ({ id, kit, alpha }) => (
  <AbsoluteFill style={{ opacity: alpha }}>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.2, far: 1500 }}>
      <Inner id={id} kit={kit} />
    </ThreeCanvas>
  </AbsoluteFill>
);

const UNION = (
  <svg viewBox="0 0 60 30" preserveAspectRatio="none" width="100%" height="100%">
    <rect width="60" height="30" fill="#1f3f8f" /><path d="M0 0L60 30M60 0L0 30" stroke="#f4f1e6" strokeWidth="6" /><path d="M0 0L60 30M60 0L0 30" stroke="#c8282e" strokeWidth="2.2" />
    <path d="M30 0V30M0 15H60" stroke="#f4f1e6" strokeWidth="10" /><path d="M30 0V30M0 15H60" stroke="#c8282e" strokeWidth="6" />
  </svg>
);
/** the shape crossing the lens: 1.5 frames wide, so it covers the frame fully for the 20 % of its travel around the cut */
const Wipe: React.FC<{ f: number }> = ({ f }) => {
  const w = WIPES.find((v) => f >= v.f - v.d && f < v.f + v.d);
  if (!w) return null;
  const u = (f - (w.f - w.d) + 0.5) / (2 * w.d), x = w.dir > 0 ? -150 + 250 * u : 100 - 250 * u;
  const body = w.kind === "flag" ? UNION : w.kind === "coat"
    ? <div style={{ width: "100%", height: "100%", background: "linear-gradient(90deg,#141a26,#232c3d 45%,#10141e)" }} />
    : <div style={{ width: "100%", height: "100%", background: "repeating-linear-gradient(90deg,#1c1a22 0 7%,#2a262c 7% 15%,#191720 15% 24%)" }} />;
  return <div style={{ position: "absolute", top: "-4%", bottom: "-4%", left: `${x}%`, width: "150%", borderLeft: "10px solid #030303", borderRight: "10px solid #030303", filter: "blur(10px)" }}>{body}</div>;
};
const Iris: React.FC<{ f: number }> = ({ f }) => {
  const n = f - IRIS.f;
  if (n < -IRIS.d || n >= IRIS.d) return null;
  const r = 130 * Math.abs(n + 0.5) / IRIS.d; // % of the frame width: 0 at the cut
  return <AbsoluteFill style={{ background: `radial-gradient(circle at ${IRIS.x * 100}% ${IRIS.y * 100}%, transparent ${r}vw, #05060c ${r}vw)`, backgroundSize: "100% 100%" }} />;
};

/** reference: rounded bold white, thin black outline, centred at 70 % of the height. Over everything, so a flash or wipe never hides a word */
const RING = Array.from({ length: 24 }, (_, i) => `${(7 * Math.cos((i / 24) * Math.PI * 2)).toFixed(2)}px ${(7 * Math.sin((i / 24) * Math.PI * 2)).toFixed(2)}px 0 #000`).join(",");
/** loaded from a file: the headless browser silently fell back to plain Arial when asked for the system font */
const useSubtitleFont = () => {
  const [handle] = useState(() => delayRender("subtitle font"));
  useEffect(() => { new FontFace("SubtitleFont", `url(${staticFile("churchill/ARLRDBD.TTF")})`).load().then((ff) => { document.fonts.add(ff); continueRender(handle); }); }, [handle]);
};
const Subtitle: React.FC<{ f: number }> = ({ f }) => {
  const c = captionAt(f);
  if (!c) return null;
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: "70%", transform: "translateY(-50%)", textAlign: "center", fontFamily: "SubtitleFont", fontSize: 92, lineHeight: 1.1, color: "#fff", textShadow: RING }}>{c.text}</div>
  );
};

export const BridgeShort: React.FC = () => {
  const f = useCurrentFrame();
  const kit = useKit();
  useSubtitleFont();
  if (!kit) return null;
  const flash = (f >= FLASH_AT && f < FLASH_AT + 7 ? [0.7, 1, 1, 0.8, 0.5, 0.25, 0.1][f - FLASH_AT] : 0) || (f >= 1283 && f < 1289 ? [1, 1, 0.85, 0.6, 0.35, 0.15][f - 1283] : 0);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {whipAt(f) + whipVAt(f) > 0 && <svg width="0" height="0" style={{ position: "absolute" }}><filter id="whip" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${whipAt(f)} ${whipVAt(f)}`} /></filter></svg>}
      <AbsoluteFill style={whipAt(f) + whipVAt(f) > 0 ? { filter: "url(#whip)" } : undefined}>
        {layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} />)}
      </AbsoluteFill>
      <Wipe f={f} />
      <Iris f={f} />
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <Subtitle f={f} />
    </AbsoluteFill>
  );
};
