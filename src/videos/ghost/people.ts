// Hitler vs the Ghost Army (script v7, approved 2026-11-14): the cast. Hitler's head from the Bundesarchiv portraits
// (Bild 183-H1216-0500-002 + the 1937 crop): long oval face, fleshy nose, deep-set eyes under straight heavy brows, ears out,
// a toothbrush moustache the width of the nose, hair parted high on his left with the forelock over his right brow.
// 1945 dress: his field-grey tunic (white shirt, black tie, Iron Cross 1st class, four pockets), black trousers.
// Cloth: the user's Poly Haven fabrics (wool herringbone, rough linen) soft-lit into the coats, like the new cart ref.
import { staticFile } from "remotion";
import { Outfit, SKINS, setFabric, setShine } from "../../engine/toon";

const FABRICS: [string, string][] = [["wool", "ghost/tex/poly_wool_herringbone_diff_2k.jpg"], ["linen", "ghost/tex/rough_linen_diff_2k.jpg"]];
// setShine runs here, NOT at module scope: Remotion bundles every composition, a top-level call switched it on for all
export const loadFabrics = () => (setShine(1) /* 2026-11-15 Blender look notes: glints on helmets, caps, buttons, buckles, Iron Cross, boot toes */, Promise.all(FABRICS.map(([k, f]) => new Promise<void>((ok, bad) => {
  const im = new Image(); im.onload = () => { setFabric(k, im); ok(); }; im.onerror = () => bad(new Error("fabric " + f)); im.src = staticFile(f);
}))));

const FG = "#6e7b5e"; // Wehrmacht field grey, leaning green (refs: mostly coloured clothes)
export const HITLER: Outfit = { jacket: "#f4f2ea", vest: "#76806a", tie: "#1e1c22", pants: "#24232b", boots: "#1e1a20", buttons: "#b8bcc2",
  hat: "hair", hair: "#3a2a22", backHair: "#3a2a22", part: "lock", moustache: "#2a1f1a", brush: true, skin: SKINS[1], fabric: "wool", trousers: true,
  face: { long: 1.3, narrow: 0.82, taper: -0.12, jaw: 2.3, brow: 1.3, nose: true, ears: true, bulb: true },
  ww2: { pockets: true, iron: true } };
/** in his peaked cap: field grey top, dark green band, gold cord + eagle */
export const HITLER_CAP: Outfit = { ...HITLER, hat: "visor", cap: "#76806a", ww2: { ...HITLER.ww2, band: "#2f3a30", cord: "#e2b14a", badge: "#e2b14a" } };
/** his general: a stout older man in the general's greatcoat (red lapels, gold buttons + boards), gold-corded cap */
export const GENERAL: Outfit = { jacket: FG, dress: "#717b66", hem: 1.0, pants: "#2a2a30", boots: "#1e1a20", buttons: "#e2b14a",
  hat: "visor", cap: "#717b66", backHair: "#6e655e", skin: SKINS[0], build: "stout", fabric: "wool",
  face: { long: 1.0, narrow: 1.0, taper: 0.04, jaw: 2.6, brow: 1.2, nose: true, ears: true, folds: true },
  ww2: { lapels: "#c8322a", boards: "#e2b14a", band: "#2f3a30", cord: "#e2b14a", badge: "#e2b14a" } };
/** the spy from the cafe: tan trench coat (belted, lapels), brown fedora, thin moustache */
export const SPY45: Outfit = { jacket: "#c9a066", dress: "#c4a068", hem: 0.9, pants: "#3a3440", boots: "#2a2026", buttons: "#5a4636", belt: "#a88550",
  hat: "fedora", cap: "#4a3a30", backHair: "#2e2119", moustache: "#2e2119", neat: true, skin: SKINS[3], fabric: "linen", ww2: { lapels: "#b38f58" } };
/** German soldiers (gun crews, the one who grabs his arm): field-grey tunic, collar Litzen, breast eagle, belt + Y-straps
 *  + ammo pouches, M35 Stahlhelm */
export const soldier = (v = 0): Outfit => {
  const hair = ["#6b4630", "#3a2a26", "#b08a5a"][v % 3];
  return { jacket: "#6b7a5a", pants: "#4a5044", boots: "#1e1a20", buttons: "#9aa0a0", hat: "stahl", cap: "#5f6b56", backHair: hair, skin: SKINS[(v + 2) % 4],
    moustache: v % 3 === 1 ? hair : undefined, fabric: "wool", ww2: { pockets: true, tabs: "#3d4a3a", eagle: "#d9dde0", pouches: true } };
};
/** Ghost Army actors playing "drunk American generals": olive service coat, khaki shirt + tie, service cap, general's stars */
export const usGeneral = (v = 0): Outfit => {
  const hair = ["#5a4636", "#4a3020"][v % 2];
  return { jacket: "#d2bf94", vest: "#5f6236", tie: "#b49a68", pants: "#b8a37a", boots: "#4a2e22", buttons: "#c9a84a",
    hat: "visor", cap: "#5f6236", backHair: hair, moustache: v % 2 ? undefined : hair, skin: SKINS[v % 4], build: v % 2 ? undefined : "stout", fabric: "wool",
    ww2: { pockets: true, stars: v % 2 ? 3 : 2, band: "#3e4226", badge: "#e2b14a" } };
};
/** Ghost Army GIs (the balloon tanks, the sound trucks): M41 field jacket, olive trousers, M1 helmet */
export const gi = (v = 0): Outfit => {
  const hair = ["#3a2a26", "#8a5a3a", "#2e2119"][v % 3];
  return { jacket: "#b49c6c", pants: "#5e5a40", boots: "#4a3426", buttons: "#6a5a3a", hat: "m1", cap: "#5d6b3c", backHair: hair, skin: SKINS[(v + 1) % 4],
    moustache: v % 3 === 1 ? hair : undefined, fabric: "linen", ww2: { collar: true, web: "#a89a6a" } };
};
/** v4: the 1945 Volkssturm ("the other half of Germany"): old men in civilian coats + flat caps with an armband, boys in
 *  Hitler Youth brown under oversize helmets; both carry the crude MP-3008 (3D, props) */
export const oldMan = (v = 0): Outfit => {
  const coat = ["#6a5a4a", "#4e5458", "#7a6a52", "#5a4a44"][v % 4], grey = ["#c8c4bc", "#a8a49c", "#e0dcd4"][v % 3];
  return { jacket: coat, pants: "#3e3a38", boots: "#2a2420", buttons: "#8a7a5a", hat: "visor", cap: ["#4a4642", "#5a5048"][v % 2], backHair: grey,
    moustache: v % 3 === 2 ? undefined : grey, skin: SKINS[v % 4], build: v % 2 ? "stout" : undefined, fabric: "wool",
    face: { long: 1.05, narrow: 1.0, taper: 0.05, jaw: 2.4, brow: 1.3, nose: true, ears: true, folds: true } };
};
export const boy = (v = 0): Outfit => ({ jacket: "#8a6a44", pants: "#2e2a2a", boots: "#2a2020", buttons: "#c0b090", hat: "stahl", cap: "#5f6b56",
  backHair: ["#b08a5a", "#6b4630", "#d8b878"][v % 3], skin: SKINS[(v + 1) % 4], fabric: "linen", ww2: { pockets: true } });
