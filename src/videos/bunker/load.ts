// Everything the bunker world needs loaded before the set builds: the V-2 world kit's textures (rocket/wkit: Poly Haven sets +
// the bell short's), the uniform fabrics (ghost/people) and this short's hand-prop hooks (props3d: binoculars, neck strap).
import { loadWorldTex } from "../rocket/wkit";
import { loadFabrics } from "../ghost/people";
import { loadBunkerProps } from "./props3d";
export const loadBunker = () => Promise.all([loadWorldTex(), loadFabrics(), loadBunkerProps()]);
