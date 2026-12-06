// This short's composition: the engine's BridgeShort with the bell plug, after the bell textures + note scans are loaded.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { STORY } from "./plug";
import { TOTAL } from "./story";
import { loadBell } from "./props3d";

export const BRIDGE_FRAMES = TOTAL;
export const BridgeShort: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("bell textures"));
  useEffect(() => { loadBell().then(() => { setReady(true); continueRender(h); }); }, [h]);
  return ready ? <EngineBridge plug={STORY} /> : null;
};
