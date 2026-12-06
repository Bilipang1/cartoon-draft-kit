// Hitler rides 50 V-2s at Churchill (script v24 FINAL, 2026-11-18): the cast, shared by the sheets and (later) the film.
// Hitler = the approved Ghost Army design (Bundesarchiv-based head, field-grey tunic, Iron Cross, real trousers), bare-headed
// so the oxygen mask straps round his head. Churchill + the generals from real 1940-45 photos (out/rocket/realrefs/SOURCES.md).
import { Outfit, SKINS } from "../../engine/toon";
import { HITLER } from "../ghost/people";
export { HITLER };

/** Churchill (1940-45 photos): round face, heavy jowls, bald under the hat with light ginger-grey hair at the temples, no
 *  moustache; black bowler (the engine has no homburg crown), black waistcoat with a gold watch chain over a white shirt,
 *  navy bow tie, dark trousers. Fat build (the "bulldog"). */
export const CHURCHILL: Outfit = { build: "fat", hat: "bowler", cap: "#1e1c24", jacket: "#f4f2ea", vest: "#26242e", chain: "#e2b14a", bow: "#1e2c5e",
  pants: "#3a3842", trousers: true, boots: "#1a161c", buttons: "#3a3842", fabric: "wool", fabricK: 2.2,
  tufts: "#d9b98e", backHair: "#d9b98e", skin: SKINS[1],
  face: { long: 0.86, narrow: 1.18, taper: 0.1, jaw: 1.9, brow: 0.9, nose: true, ears: true, folds: true } };
/** profile cards: bodySide paints `jacket` and ignores `vest`, so his side view wears the black coat colour */
export const CHURCHILL_SIDE: Outfit = { ...CHURCHILL, jacket: "#26242e" };

/** British generals 1944 (photos of WW2 generals' service dress): khaki SD jacket with four pockets, red gorget patches,
 *  a red-banded peaked cap with the gold badge. Two different men (bell lesson: every man
 *  his own head, build and hat). */
const KHAKI = "#9a8656";
/** General A, "Sir, Hitler's coming, get in the bunker!": tall + thin, long face, clipped grey moustache, round glasses */
export const GENERAL_A: Outfit = { build: "tall", hat: "visor", cap: "#8a7a50", jacket: KHAKI, pants: "#8c7a52", trousers: true, boots: "#4a2c1a", buttons: "#c9a84a",
  moustache: "#a8a29a", neat: true, glasses: "#3a3440", backHair: "#5e5650", skin: SKINS[0], fabric: "wool", fabricK: 2.2,
  face: { long: 1.25, narrow: 0.84, taper: -0.06, nose: true, ears: true },
  ww2: { pockets: true, tabs: "#c8322a", band: "#c8322a", badge: "#e2b14a" } };
/** General B, the one who squints at the sky: short + stout, older, ruddy, bare-headed (white hair), white walrus moustache, jowls */
export const GENERAL_B: Outfit = { build: "fat", hat: "hair", hair: "#e8e4dc", jacket: KHAKI, pants: "#8c7a52", trousers: true, boots: "#4a2c1a", buttons: "#c9a84a",
  moustache: "#ece8e0", walrus: true, backHair: "#ece8e0", skin: "#f8e2d6", fabric: "wool", fabricK: 2.2,
  face: { long: 0.95, narrow: 1.08, jaw: 2.4, brow: 1.3, nose: true, ears: true, folds: true, bulb: true },
  ww2: { pockets: true, tabs: "#c8322a", band: "#c8322a", badge: "#e2b14a" } };

// ---- r2 detail pass (user 2026-11-18: "the characters need more detailing"), on the new opt-in engine fields
/** Hitler for this short: the Ghost Army design + skin hands (they grip the bar, pull the mask on) + his brown leather belt
 *  with the brass buckle (no cross strap, as in the 1944 photos) */
export const HITLER_R: Outfit = { ...HITLER, hand: SKINS[1], ww2: { ...HITLER.ww2, sam: "#5a3820", samCross: false } };
/** Churchill: open black suit coat over the waistcoat, satin lapels, white pocket square, navy bow tie with white polka dots */
export const CHURCHILL_R: Outfit = { ...CHURCHILL, tufts: "#d6cfc4" /* v2: grey temple tufts (ginger ones read as tan cheek blobs) */, backHair: SKINS[1] /* r21 (#325): bald under the bowler (the ginger hairline drew as a tan slab on his face at 3/4) */, suit: "#22202a", vest: "#34323e", square: "#f4f2ea", bowDots: "#f4f2ea", hand: SKINS[1] };
export const CHURCHILL_R_SIDE: Outfit = { ...CHURCHILL_R, jacket: "#22202a" };
/** the generals: gold-embroidered gorget tabs, ribbon bars (A: a few, B: an older man's three rows), Sam Browne, skin hands */
export const GENERAL_A_R: Outfit = { ...GENERAL_A, hand: SKINS[0],
  ww2: { ...GENERAL_A.ww2, cord: "#e2b14a", sam: "#6a3a1e", ribbons: ["#c8322a/#f4f2ea/#1e3a8a", "#e8c84a/#2a6a3a/#e8c84a", "#7a1e2a/#1e2a5a"] } };
export const GENERAL_B_R: Outfit = { ...GENERAL_B, hand: "#f8e2d6",
  ww2: { ...GENERAL_B.ww2, cord: "#e2b14a", sam: "#6a3a1e", ribbons: ["#c8322a/#f4f2ea/#1e3a8a", "#7a1e2a/#1e2a5a", "#e8c84a/#2a6a3a/#e8c84a", "#2a5a9a/#f4f2ea/#2a5a9a", "#c87a2a/#1e1e24/#c87a2a", "#6a2a7a/#e8c84a/#6a2a7a", "#1e6a3a/#c8322a/#1e6a3a"] } };
