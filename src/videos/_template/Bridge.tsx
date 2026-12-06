// This short's composition: the engine's BridgeShort with this short's plug.
import React from "react";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { STORY } from "./plug";
import { TOTAL } from "./story";

export const BRIDGE_FRAMES = TOTAL;
export const BridgeShort: React.FC = () => <EngineBridge plug={STORY} />;
