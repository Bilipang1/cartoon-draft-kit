// Everything the world needs loaded before the set builds (the props' textures + the world textures).
import { loadRocketProps } from "./props3d";
import { loadWorldTex } from "./wkit";
import { loadFabrics } from "../ghost/people";
/** + the cloth textures (wool, linen) the ghost / rocket uniforms are painted with */
export const loadRocket = () => Promise.all([loadRocketProps(), loadWorldTex(), loadFabrics()]);
