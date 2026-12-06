// The engine's render component (moved from catarmy/Bridge.tsx 2026-11-11): flat characters in a 3D toon world.
// One three.js world (world.ts) posed per frame from the story plug a short passes in (<BridgeShort plug={...} />). Post chain (look-match pass):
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
import { loadKit, World } from "./world";
import { Kit } from "./build";
import { StoryPlug, plug, setPlug } from "./plug";
import { FRAME } from "./math";
import { ALL_ON, DebugCam, PostToggles, makeFx, poseFrame, postChain, shotFilter } from "./frame";

// the per-frame pose + post effects live in frame.ts (shared with the VideoHub live page, live.ts)
const toggles = (): PostToggles => {
  const t: PostToggles = { ...ALL_ON, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) };
  return t.view === "geo" ? { ...t, ink: false, lens: false } : t;
};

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
  const fx = useMemo(() => makeFx(scene, camera as THREE.PerspectiveCamera, on), [camera, scene, on]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4}>
      {postChain(fx, on).map((o, i) => <primitive key={i} object={o} dispose={null} />)}
    </EffectComposer>
  ), [fx, on]);
  const dbg = (getInputProps() as { debugCam?: DebugCam }).debugCam;
  if (poseFrame(world, fx, on, target, id, f, camera as THREE.PerspectiveCamera, scene, dbg)) return <primitive object={world.root} dispose={null} />;
  return (
    <>
      <primitive object={world.root} dispose={null} />
      {post}
    </>
  );
};

/** test stills only: inputProps `{ post: { dpr: 0.5 } }` forces the WebGL buffer size (R3F clamps dpr to >= 1 by default) */
const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number; kit: Kit; alpha: number; f: number }> = ({ id, kit, alpha, f }) => (
  <AbsoluteFill
    style={{ opacity: alpha, filter: shotFilter(id, f) }}
  >
    <ThreeCanvas width={FRAME.W} height={FRAME.H} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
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
  useEffect(() => { new FontFace("SubtitleFont", `url(${staticFile(plug().font)})`).load().then((ff) => { document.fonts.add(ff); continueRender(handle); }); }, [handle]);
};
const Subtitle: React.FC<{ f: number }> = ({ f }) => {
  const c = plug().captionAt(f);
  if (!c) return null;
  return <div style={{ position: "absolute", left: 40, right: 40, top: "70%", transform: "translateY(-50%)", textAlign: "center", fontFamily: "SubtitleFont", fontSize: 80, lineHeight: 1.1, color: "#fff", textShadow: RING }}>{c.text}</div>;
};

/** a short's composition: <BridgeShort plug={STORY} />. One plug is active per render. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const BridgeShort: React.FC<{ plug: StoryPlug<any> }> = ({ plug: P }) => {
  setPlug(P);
  const f = useCurrentFrame();
  const kit = useKit();
  useSubtitleFont();
  if (!kit) return null;
  const subs = (getInputProps() as { subs?: boolean }).subs !== false;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {/* r10 whip pan (ref2: 4 f to a ~300 px/f core, ~9 f of heavy blur): a horizontal-only blur over the frame while
          story.ts swings the lens; the shot cut sits at the blur peak */}
      <svg width={0} height={0} style={{ position: "absolute" }}><filter id="whip" x="-10%" y="-6%" width="120%" height="112%"><feGaussianBlur stdDeviation={`${Math.max(P.tl.whipBlur(f), P.tl.motionBlur(f)[0])} ${P.tl.motionBlur(f)[1]}`} /></filter></svg>
      <AbsoluteFill
        style={Math.max(P.tl.whipBlur(f), P.tl.motionBlur(f)[0], P.tl.motionBlur(f)[1]) > 0.5 ? { filter: "url(#whip)" } : undefined}
      >
        {P.tl.layersAt(f).map((l, i) => <ShotView key={i ? "over" : "base"} id={l.id} kit={kit} alpha={l.alpha} f={f} />)}
      </AbsoluteFill>
      {subs && <Subtitle f={f} />}
    </AbsoluteFill>
  );
};
