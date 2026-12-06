// Pudding scene 1 (hook line), two versions for the user to compare: A (sceneA.ts) and B (sceneB.ts). Plan: out/pudding/scene1/PLAN.md
import React from "react";
import { AbsoluteFill } from "remotion";
import { TownCanvas, useEnv, useSedan, StoryDef } from "./World";
import { SCENE_A } from "./sceneA";
import { SCENE_B } from "./sceneB";
export { SCENE_A_FRAMES } from "./sceneA";
export { SCENE_B_FRAMES } from "./sceneB";
const Scene: React.FC<{ story: StoryDef }> = ({ story }) => {
  const car = useSedan(), env = useEnv();
  if (!car || !env) return null;
  return <AbsoluteFill style={{ background: "#cfe3f2" }}><TownCanvas car={car} env={env} story={story} /></AbsoluteFill>;
};
export const PuddingSceneA: React.FC = () => <Scene story={SCENE_A} />;
export const PuddingSceneB: React.FC = () => <Scene story={SCENE_B} />;
