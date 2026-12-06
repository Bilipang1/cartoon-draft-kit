// Pudding short: the test run composition (storyboard v1 at estimated word times, no VO). Two canvases: "base" shows the
// current take, "over" mounts only inside a dissolve and fades the next take in (8-10 f linear, ref2 grammar).
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { TownCanvas, useEnv, useSedan } from "./World";
import { layersAt, makeStory } from "./story";
export { STORY_FRAMES } from "./story";

const BASE = makeStory((f) => layersAt(f)[0].ti);
const OVER = makeStory((f) => { const L = layersAt(f); return (L[1] ?? L[0]).ti; });

export const PuddingStory: React.FC = () => {
  const f = useCurrentFrame();
  const car = useSedan(), env = useEnv();
  if (!car || !env) return null;
  const L = layersAt(f);
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <AbsoluteFill><TownCanvas key="base" car={car} env={env} story={BASE} /></AbsoluteFill>
      {L[1] && <AbsoluteFill style={{ opacity: L[1].alpha }}><TownCanvas key="over" car={car} env={env} story={OVER} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
