// The heist world tour in VideoHub's live preview (engine/live.ts): the same plug + textures as Bridge.tsx.
import { mountLive } from "../../engine/live";
import { STORY } from "./plug";
import { loadHeist } from "./load";

mountLive(STORY, { preload: loadHeist });
