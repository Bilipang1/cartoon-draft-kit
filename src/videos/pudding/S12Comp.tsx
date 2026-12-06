// Pudding s12 clip (s12.ts): base canvas + an "over" canvas mounted only inside a dissolve (8 f linear), like FullComp.
// The evil take (ref 18 prisoner aura) adds a dark magenta vignette + a harder grade over the base canvas.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TownCanvas, useEnv, useSedan } from "./World";
import { layersAt, makeFull, evilAt, FULL_TAKES } from "./s12";
export { FULL_FRAMES as S12_FRAMES } from "./s12";

const BASE = makeFull((f) => layersAt(f)[0].ti);
const OVER = makeFull((f) => { const L = layersAt(f); return (L[1] ?? L[0]).ti; });
export const PuddingS12: React.FC = () => {
  const f = useCurrentFrame(), car = useSedan(), env = useEnv();
  if (!car || !env) return null;
  const L = layersAt(f), ev = evilAt(f), css = (ti: number) => FULL_TAKES[ti].css; // r5: the per-take grade was never applied in this comp
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <AbsoluteFill style={{ filter: [ev > 0 ? `saturate(${1 + 0.18 * ev}) contrast(${1 + 0.12 * ev}) brightness(${1 - 0.08 * ev})` : "", css(L[0].ti) ?? ""].join(" ").trim() || undefined }}><TownCanvas key="base" car={car} env={env} story={BASE} /></AbsoluteFill>
      {L[1] && <AbsoluteFill style={{ opacity: L[1].alpha, filter: css(L[1].ti) }}><TownCanvas key="over" car={car} env={env} story={OVER} /></AbsoluteFill>}
      {ev > 0 && <AbsoluteFill style={{ opacity: ev, background: "radial-gradient(ellipse 70% 60% at 50% 42%, rgba(255,40,90,0.05) 0%, rgba(0,0,0,0) 48%, rgba(46,0,30,0.5) 100%)", pointerEvents: "none" }} />}
    </AbsoluteFill>
  );
};
