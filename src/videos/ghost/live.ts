// Hitler vs the Ghost Army in VideoHub's live preview (engine/live.ts): the same plug + assets as Bridge.tsx.
import { mountLive } from "../../engine/live";
import { STORY } from "./plug";
import { loadAssets } from "./assets";

mountLive(STORY, { preload: loadAssets });
