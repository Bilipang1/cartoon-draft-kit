// The thief-bell short in VideoHub's live preview (engine/live.ts): the same plug + textures as Bridge.tsx.
import { mountLive } from "../../engine/live";
import { STORY } from "./plug";
import { loadBell } from "./props3d";

mountLive(STORY, { preload: loadBell });
