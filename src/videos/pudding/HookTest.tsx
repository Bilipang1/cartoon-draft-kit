// Pudding hook: the 6 s body-motion test (hook.ts) on the engine cast (cast.ts).
import React from "react";
import { AbsoluteFill } from "remotion";
import { TownCanvas, useEnv, useSedan } from "./World";
import { HOOK } from "./hook";
export { HOOK_FRAMES } from "./hook";
export const PuddingHook: React.FC = () => {
  const car = useSedan(), env = useEnv();
  if (!car || !env) return null;
  return <AbsoluteFill style={{ background: "#cfe3f2" }}><TownCanvas car={car} env={env} story={HOOK} /></AbsoluteFill>;
};
