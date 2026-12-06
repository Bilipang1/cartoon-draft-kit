// This short's composition: the engine's BridgeShort with the heist plug, after the textures are loaded.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { STORY } from "./plug";
import { TOTAL } from "./story";
import { loadHeist } from "./load";

export const BRIDGE_FRAMES = TOTAL;
export const BridgeShort: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("heist textures"));
  useEffect(() => { loadHeist().then(() => { setReady(true); continueRender(h); }); }, [h]);
  return ready ? <EngineBridge plug={STORY} /> : null;
};
