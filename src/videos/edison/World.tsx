// Edison vs Tesla: the world tour composition (EdisonWorld): the engine's BridgeShort on the tour plug (tour.ts).
// EdisonWorldC = take C's tour shots only (11-14, tour f765-1065) as its own 300 f chunk, for real-time playback in Studio
// (user 2026-11-12: no renders, one chunk at a time because the whole timeline lags).
import React from "react";
import { Sequence } from "remotion";
import { WithAssets } from "./assets";
import { BridgeShort as EngineBridge } from "../../engine/Bridge";
import { TOUR, TOUR_TOTAL, TOUR_SHOTS } from "./tour";

export const WORLD_FRAMES = TOUR_TOTAL;
export const EdisonWorld: React.FC = () => <WithAssets><EngineBridge plug={TOUR} /></WithAssets>;

const C_FROM = TOUR_SHOTS[10].a + 4; // past the engine's 7 f place dissolve out of tour shot 10 (the stage hall)
export const WORLD_C_FRAMES = TOUR_TOTAL - C_FROM;
export const EdisonWorldC: React.FC = () => <Sequence from={-C_FROM}><WithAssets><EngineBridge plug={TOUR} /></WithAssets></Sequence>;
