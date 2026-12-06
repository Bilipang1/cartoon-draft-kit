// PEE-GUN three.js draft cast: reused engine outfits, recoloured (no new drawings). Tommies = the GI card in British
// khaki with the round helmet (stand-in for the Brodie); Germans = the ghost short's field-grey soldier + general.
import type { Outfit } from "../../engine/toon";
import { SKINS } from "../../engine/toon";
import { soldier as germ, GENERAL } from "../ghost/people";

const noCloth = (o: Outfit): Outfit => ({ ...o, fabric: undefined, rifle: false, sword: false } as Outfit);
export const tommy = (v = 0): Outfit => {
  const hair = ["#3a2a26", "#8a5a3a", "#2e2119", "#6b4630"][v % 4];
  return { jacket: "#a08c5c", pants: "#8c7a50", boots: "#4a3426", buttons: "#c8a858", hat: "m1", cap: "#7a7346", backHair: hair,
    skin: SKINS[(v + 1) % 4], moustache: v % 4 === 1 ? hair : undefined, ww2: { collar: true, web: "#c4b480" } } as Outfit;
};
/** G = the soldier who pees first; P = his partner at the grips; D1 / D2 = the dead gun's crew */
export const G = tommy(0), P = tommy(1), D1 = tommy(2), D2 = tommy(3);
/** L = our officer: stout lieutenant, peaked cap, moustache */
export const L: Outfit = { jacket: "#b09a68", vest: "#d8c89a", tie: "#6a5a3a", pants: "#8a7a52", boots: "#5a3a22", buttons: "#e2b14a",
  hat: "visor", cap: "#8a7a4e", backHair: "#5a4030", moustache: "#5a4030", skin: SKINS[0], build: "stout",
  ww2: { pockets: true, band: "#5a4a2e", badge: "#e2b14a" } } as Outfit;
/** O = the German officer, F = his sergeant, M(v) = his men */
export const O: Outfit = noCloth({ ...GENERAL, cap: "#6e7b5e", ww2: { boards: "#e2b14a", band: "#26262a", cord: "#e2b14a", badge: "#e8e8ee", pockets: true } } as Outfit);
export const F: Outfit = noCloth(germ(1));
export const M = (v: number): Outfit => noCloth(germ(v));
