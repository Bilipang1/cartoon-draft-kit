// This short's composition: the engine's BridgeShort with this short's plug, the VO (with the user's music) and the
// evil-chair overlay (Pudding s12: a harder crimson grade + a dark magenta vignette while takeA.evilAt > 0).
import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { WithAssets } from "./assets";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { STORY } from "./plug";
import { TOTAL } from "./story";
import { evilAt } from "./takeA";
import { whiteAt } from "./takeI";

export const BRIDGE_FRAMES = TOTAL;
export const BridgeShort: React.FC = () => {
  const f = useCurrentFrame(), ev = evilAt(f), wa = whiteAt(f); // one hook call (verifier: the conditional one crashed at 1388/1421)
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{ filter: ev > 0 ? `saturate(${1 + 0.22 * ev}) contrast(${1 + 0.14 * ev}) brightness(${1 - 0.1 * ev})` : undefined }}
      >
        <WithAssets><EngineBridge plug={STORY} /></WithAssets>
      </AbsoluteFill>
      {ev > 0 && <AbsoluteFill style={{ opacity: ev, mixBlendMode: "multiply", background: "radial-gradient(ellipse 75% 62% at 50% 45%, rgb(255,200,205) 0%, rgb(235,120,135) 55%, rgb(120,10,45) 100%)", pointerEvents: "none" }} />}
      {ev > 0 && <AbsoluteFill style={{ opacity: ev, background: "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(255,40,90,0.05) 0%, rgba(0,0,0,0) 48%, rgba(46,0,30,0.5) 100%)", pointerEvents: "none" }} />}
      {wa > 0 && <AbsoluteFill style={{ opacity: wa, background: "radial-gradient(ellipse 80% 70% at 52% 46%, #fffef6 0%, #fff6e0 60%, #ffe9c4 100%)", pointerEvents: "none" }} />}
      <Audio src={staticFile("edison/vo/vo_music_sfx.mp3")} /> {/* user 2026-11-13: VO + music + real SFX (audio/edison_sfx.py) */}
    </AbsoluteFill>
  );
};

/** real-time playback chunks for Studio (user 2026-11-12: no renders, one chunk at a time); the VO stays in sync */
export const CHUNKS = { C: [364, 540], D: [512, 682], E: [672, 822], F: [808, 1000], G: [990, 1140], H: [1125, 1290], I: [1275, 1415], J: [1400, 1676], K: [1662, 1804], L: [1790, TOTAL] } as const;
export const EdisonC: React.FC = () => <Sequence from={-CHUNKS.C[0]}><BridgeShort /></Sequence>;
export const EdisonD: React.FC = () => <Sequence from={-CHUNKS.D[0]}><BridgeShort /></Sequence>;
export const EdisonE: React.FC = () => <Sequence from={-CHUNKS.E[0]}><BridgeShort /></Sequence>;
export const EdisonF: React.FC = () => <Sequence from={-CHUNKS.F[0]}><BridgeShort /></Sequence>;
export const EdisonG: React.FC = () => <Sequence from={-CHUNKS.G[0]}><BridgeShort /></Sequence>;
export const EdisonH: React.FC = () => <Sequence from={-CHUNKS.H[0]}><BridgeShort /></Sequence>;
export const EdisonI: React.FC = () => <Sequence from={-CHUNKS.I[0]}><BridgeShort /></Sequence>;
export const EdisonJ: React.FC = () => <Sequence from={-CHUNKS.J[0]}><BridgeShort /></Sequence>;
export const EdisonK: React.FC = () => <Sequence from={-CHUNKS.K[0]}><BridgeShort /></Sequence>;
export const EdisonL: React.FC = () => <Sequence from={-CHUNKS.L[0]}><BridgeShort /></Sequence>;
