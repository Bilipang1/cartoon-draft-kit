// This short's composition: the engine's BridgeShort with this short's plug, held until the reused asset library
// (assets.ts: A340, airport kit, tower, trolley, desk set, HDRI, photo grounds) has loaded, so buildSet can use it.
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { STORY } from "./plug";
import { TOTAL } from "./story";
import { loadAssets } from "./assets";

export const BRIDGE_FRAMES = TOTAL;
export const BridgeShort: React.FC = () => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("longyearbyen assets"));
  useEffect(() => { loadAssets().then(() => { setReady(true); continueRender(h); }); }, [h]);
  return ready ? <EngineBridge plug={STORY} /> : null;
};
