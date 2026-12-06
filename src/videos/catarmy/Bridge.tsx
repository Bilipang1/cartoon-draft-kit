// Cat Army on the shared engine (2026-11-11): the composition is the engine's BridgeShort with this short's story plug.
import React from "react";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { CAT_ARMY } from "./plug";
import { TOTAL } from "./story";

export const BRIDGE_FRAMES = TOTAL;
export const BridgeShort: React.FC = () => <EngineBridge plug={CAT_ARMY} />;
