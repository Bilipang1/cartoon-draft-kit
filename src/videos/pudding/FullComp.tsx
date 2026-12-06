// Pudding short: the whole video (full.ts). Two canvases: "base" shows the current take, "over" mounts only inside a
// dissolve and fades the next take in (8 f linear, ref2 grammar). The imagination take (mem) is desaturated, Harald style.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TownCanvas, useEnv, useSedan } from "./World";
import { layersAt, makeFull, FULL_TAKES } from "./full";
export { FULL_FRAMES } from "./full";

const BASE = makeFull((f) => layersAt(f)[0].ti);
const OVER = makeFull((f) => { const L = layersAt(f); return (L[1] ?? L[0]).ti; });
const MEM = "saturate(0.55) sepia(0.18) brightness(1.04)"; // r3: still a daydream, no longer a grey wash (AUDIT_r2 #27)
export const PuddingFull: React.FC = () => {
  const f = useCurrentFrame(), car = useSedan(), env = useEnv();
  if (!car || !env) return null;
  const L = layersAt(f), fl = (ti: number) => (FULL_TAKES[ti].mem ? MEM : FULL_TAKES[ti].css);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <AbsoluteFill style={{ filter: fl(L[0].ti) }}><TownCanvas key="base" car={car} env={env} story={BASE} /></AbsoluteFill>
      {L[1] && <AbsoluteFill style={{ opacity: L[1].alpha, filter: fl(L[1].ti) }}><TownCanvas key="over" car={car} env={env} story={OVER} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
