import React from "react";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { PLUG_OFF, PLUG_ON } from "./plug";
import { TOTAL } from "./story";
export const CONTACT_FRAMES = TOTAL;
export const ContactOff: React.FC = () => <EngineBridge plug={PLUG_OFF} />;
export const ContactOn: React.FC = () => <EngineBridge plug={PLUG_ON} />;
