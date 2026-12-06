// Pudding scene 1 v5 on the VO (scene1.ts): one canvas, one continuous take (v4's dissolve is gone). v4: Scene1Comp.tsx.bak_v4.
import React from "react";
import { AbsoluteFill } from "remotion";
import { TownCanvas, useEnv, useSedan } from "./World";
import { SCENE1 } from "./scene1";
export { SCENE1_FRAMES } from "./scene1";
export const PuddingScene1: React.FC = () => {
  const car = useSedan(), env = useEnv();
  if (!car || !env) return null;
  return <AbsoluteFill style={{ background: "#cfe3f2" }}><TownCanvas key="s1" car={car} env={env} story={SCENE1} /></AbsoluteFill>;
};
