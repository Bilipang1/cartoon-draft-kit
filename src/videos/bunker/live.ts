// The bunker animatic in VideoHub's live preview (engine/live.ts): live/bunker.html?animatic=bunker shows the VO line + shot number.
import { mountLive } from "../../engine/live";
import { STORY } from "./plug";
import { loadBunker } from "./load";

mountLive(STORY, { preload: loadBunker });
