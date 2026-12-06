// bunker v3 cast (PLAN v3 ## Cast): only approved characters, outfit changes only.
//   Hitler  = rocket HITLER_R (approved sheet), bare-headed
//   GEN_A   = ghost GENERAL's body (stout, greatcoat) in German Wehrmacht dress (no red lapels, silver eagles)
//   GEN_B   = rocket GENERAL_A's body (tall + thin, long face, clipped grey moustache, round glasses) re-dressed German: field-grey
//             tunic, silver eagles, gold boards, field-grey visor cap with the gold cord, no red tabs
//   SCI_A   = heist TELLER_A's body (white shirt, dark vest, brown hair, glasses) + a white knee-length lab coat
//   SCI_B   = heist BIZ's body (tall, side-parted dark hair) + a white lab coat + round glasses
import type { Outfit } from "../../engine/toon";
import { HITLER_R, GENERAL_A } from "../rocket/people";
import { GENERAL } from "../ghost/people";
import { TELLER_A, BIZ } from "../heist/people";
export { HITLER_R };

const FG = "#6e7b5e";
/** German Wehrmacht dress for both generals (user: "the general reads Japanese"): field-grey, NO red collar / lapels, a silver eagle on
 *  the cap and the breast, a black cap band with the gold general's cord, gold shoulder boards, the Iron Cross */
const WEHRMACHT = { boards: "#e2b14a", band: "#26262a", cord: "#e2b14a", badge: "#e8e8ee", eagle: "#e8e8ee", pockets: true, iron: true };
export const GEN_A: Outfit = { ...GENERAL, cap: "#6e7b5e", ww2: { ...WEHRMACHT } };
export const GEN_B: Outfit = { ...GENERAL_A, jacket: FG, pants: "#2a2a30", boots: "#1e1a20", buttons: "#e2b14a", cap: "#6e7b5e", fabric: "wool",
  ww2: { ...WEHRMACHT } };
const COAT = "#f4f4f0";
export const SCI_A: Outfit = { ...TELLER_A, jacket: COAT, dress: COAT, hem: 0.85, buttons: "#c8c8c0" };
export const SCI_B: Outfit = { ...BIZ, jacket: COAT, dress: COAT, hem: 0.85, buttons: "#c8c8c0", glasses: "#2a2228" };
