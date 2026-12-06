// One Niko set for the set browser (niko-cartoon/SETS.md): its place, its planned light and a default orbit view.
import type * as THREE from "three";
import type { Kit } from "../../../engine_bornlore/build";
import type { LightName, LightPreset, WorldLook } from "../../../engine_bornlore/lights";

export type V3 = [number, number, number];
export type SetDef = {
  key: string;
  title: string;
  /** the lighting / colour plan from SETS.md, shown in the browser panel */
  plan: string;
  /** base engine light preset, then this set's own tweaks */
  light: LightName;
  tweak?: Partial<LightPreset>;
  world?: Partial<WorldLook>;
  /** world-space direction TOWARD the sun / moon / window key (normalised by the engine) */
  sun: V3;
  /** volumetric in-scatter for this light (0 = off) */
  vol?: number;
  /** default view: orbit round `look` at radius r, height el (deg), start azimuth az (deg, 0 = lens on +z looking -z);
   *  sweep = degrees each side for a ping-pong sweep (interiors), 0 / undefined = a slow full turn */
  cam: { look: V3; r: number; el: number; az: number; fov?: number; sweep?: number };
  /** where Niko stands for scale + which way he faces (world x, z) */
  niko: V3; nikoDir?: [number, number];
  build: (R: THREE.Group, kit: Kit) => void;
  /** moving pieces (flames, water, a swinging lamp) per frame */
  pose?: (f: number) => void;
};
