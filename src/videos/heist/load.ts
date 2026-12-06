// Everything the heist world needs loaded before the set builds: the story props' textures, the V-2 kit's Poly Haven sets
// (rocket/wkit: wood, rust, metal, gravel, mud, roof tiles) and the heist's own sets (public/heist/tex).
import { loadHeistProps } from "./props3d";
import { loadWorldTex } from "../rocket/wkit";
import { loadHeistTex } from "./hkit";
import { setWalk2 } from "../../engine/toon";
// walk v2 (arms opposite the legs, the foot lifts as it passes): the heist cards use it (sheets round 4); opt-in, this bundle only
setWalk2(true);
export const loadHeist = () => Promise.all([loadHeistProps(), loadWorldTex(), loadHeistTex()]);
