// This short in VideoHub's live preview (engine/live.ts); ?animatic=<name> shows the VO line + shot number.
import { mountLive } from "../../engine/live";
import { STORY } from "./plug";
import { preload } from "./base";

mountLive(STORY, { preload });
