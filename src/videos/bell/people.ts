// The thief-bell cast outfits (approved cast sheet v6, 2026-11-16), shared by the sheets (Sheet.tsx) and the film (cast.ts).
import { Outfit, SKINS } from "../../engine/toon";

const LEATHER = "#7a4a28", DENIM = "#4d5f86", BOOT = "#4a2c1a";
// r2 (user: "the dress lacks textures and proper quality, their heads, hats are all same"; refs = the two newest videos, "How
// Mine Salting Worked" + "How One Cart Stopped an Entire Army": every man has his own hat shape, head shape, build and real
// cloth: plaid flannel + suspenders, ribbed knit, woven tunics, a white suit with buttons). Cloth = the user's Poly Haven
// fabrics (props3d FABRICS) soft-lit into the shirts; holsters + guns are real 3D props (props3d.ts).
/** the sheriff: fat (the chase gag), a cream cattleman hat, round face, grey walrus moustache, velvet oxblood vest, gold star */
export const SHERIFF: Outfit = { build: "fat", hat: "cowboy", brim: "cattle", cap: "#ece2cc", trim: "#5a3a26", jacket: "#e9dcc0", vest: "#7e2f2a", chain: "#e2b14a", fabric: "velvet", fabricK: 2.4,
  star: "#e8c45a", star3d: true, gunbelt: "#6a3a20", holster3d: true, pants: DENIM, trousers: true, boots: "#5a3420", moustache: "#9a948c", walrus: true, tufts: "#a8a29a", backHair: "#a8a29a",
  skin: SKINS[1], hand: SKINS[1], face: { long: 0.92, narrow: 1.12, jaw: 2.2, folds: true, nose: true, ears: true } };
/** the deputy: tall + thin, an olive campaign hat (Montana peak), long narrow face, ginger, linen shirt, red bandana, silver star */
export const DEPUTY: Outfit = { build: "tall", hat: "cowboy", brim: "peak", cap: "#6a7450", trim: "#3a2a20", jacket: "#4f7fbf", fabric: "linen", fabricK: 2.4, points: true, star: "#d6dade", star3d: true,
  gunbelt: "#5a3a22", holster3d: true, bandana: "#c8403a", pants: "#9a8460", trousers: true, boots: BOOT, tufts: "#b8662e", backHair: "#b8662e",
  skin: SKINS[0], hand: SKINS[0], face: { long: 1.25, narrow: 0.82, taper: -0.05, nose: true, ears: true } };
/** Hank: red plaid flannel + mustard suspenders (the ref miner), a battered brown slouch hat */
export const COWBOY_RED: Outfit = { hat: "cowboy", brim: "slouch", cap: "#7a5638", trim: "#3a2a20", jacket: "#b8403a", pattern: { kind: "plaid", c: "#6a2420", c2: "#f0d9a0" }, braces: "#d9a33a", points: true,
  gunbelt: LEATHER, holster3d: true, pants: DENIM, trousers: true, boots: BOOT, tufts: "#3a2a22", backHair: "#3a2a22", skin: SKINS[2], hand: SKINS[2], face: { long: 1.12, narrow: 0.96, jaw: 3.2, ears: true } };
/** Doc: stout, a black bowler, round glasses, handlebar moustache, a green ribbed knit sweater */
export const COWBOY_GREEN: Outfit = { build: "stout", hat: "bowler", cap: "#2e2a28", jacket: "#5f9a5a", pattern: { kind: "knit", c: "#3f7a3c" }, glasses: "#3a3440",
  gunbelt: LEATHER, holster3d: true, pants: "#7a6a58", trousers: true, boots: BOOT, moustache: "#5a3a22", tufts: "#5a3a22", backHair: "#5a3a22", skin: SKINS[3], hand: SKINS[3],
  face: { long: 0.86, narrow: 1.16, nose: true } };
/** the gambler: slim, a flat-brimmed black hat with a red band, satin orange vest, white shirt, bow tie, gold chain, thin moustache */
export const COWBOY_ORANGE: Outfit = { build: "tall", hat: "cowboy", brim: "flat", cap: "#2a2628", trim: "#a83a2a", jacket: "#f2ece0", vest: "#c8642e", fabric: "satin", fabricK: 2.4, bow: "#5a1e2a", chain: "#e2b14a",
  gunbelt: "#3a2a26", holster3d: true, pants: "#4a4e60", trousers: true, boots: "#2a2026", moustache: "#2a2020", neat: true, tufts: "#2a2020", backHair: "#2a2020",
  skin: SKINS[0], hand: SKINS[0], face: { long: 1.15, narrow: 0.9, taper: -0.1, nose: true } };
/** Shorty: a short man, no hat, messy ginger hair, a purple wool shirt, mustard bandana */
export const COWBOY_PURPLE: Outfit = { build: "kid", hat: "hair", hair: "#c8662a", backHair: "#c8662a", jacket: "#7a5aa8", fabric: "wool", fabricK: 2.2, bandana: "#d9a33a",
  gunbelt: LEATHER, holster3d: true, pants: "#5a4a3a", trousers: true, boots: BOOT, skin: SKINS[1], hand: SKINS[1], face: { long: 0.9, narrow: 1.1, ears: true } };
/** the robber: an ordinary cowboy (nothing gives him away before "Hands up"): a grey cattleman hat, teal linen shirt, shifty brows */
export const ROBBER: Outfit = { hat: "cowboy", brim: "cattle", cap: "#8f969e", trim: "#3a3d44", jacket: "#3f8f9a", fabric: "linen", fabricK: 2.4, bandana: "#d9b24a",
  gunbelt: LEATHER, holster3d: true, pants: DENIM, trousers: true, boots: BOOT, moustache: "#3a2a20", tufts: "#3a2a20", backHair: "#3a2a20",
  skin: SKINS[2], hand: SKINS[2], face: { long: 1.22, narrow: 0.86, taper: -0.08, brow: 1.25, nose: true } };
/** the drunk: a battered stovepipe top hat, wool olive vest over a faded pink shirt, red bulb nose, grey moustache, no gun */
export const DRUNK: Outfit = { hat: "tophat", jacket: "#c98aa0", vest: "#5f6a3c", fabric: "wool", fabricK: 2.2, pants: "#6a5a48", trousers: true, boots: "#5a3a26", moustache: "#8a7a6a",
  tufts: "#8a7a6a", backHair: "#8a7a6a", skin: "#f6dccb", hand: "#f6dccb", face: { long: 1.1, bulb: true, folds: true, nose: true } };

// ---- v2 saloon crowd (PLAN_v2: bartender, piano player, poker table, bar patrons), period clothes, varied hats + builds
/** the bartender: white shirt + black vest, red arm garters, slick hair, handlebar moustache */
export const BARTENDER: Outfit = { build: "stout", hat: "hair", hair: "#2a2020", backHair: "#2a2020", jacket: "#f4efe4", vest: "#2a2628", fabric: "satin", fabricK: 2.0, bow: "#7a1e24",
  pants: "#3a3a44", trousers: true, boots: "#2a2026", moustache: "#2a2020", skin: SKINS[0], hand: SKINS[0], face: { long: 0.95, narrow: 1.05, nose: true } };
/** the piano player: a derby hat, striped shirt, sleeve garters */
export const PIANIST: Outfit = { hat: "bowler", cap: "#4a3a30", jacket: "#e6d8c0", pattern: { kind: "plaid", c: "#9a6a4a", c2: "#e6d8c0" }, braces: "#7a2a2a",
  pants: "#5a4a3a", trousers: true, boots: BOOT, tufts: "#6a4a30", backHair: "#6a4a30", skin: SKINS[1], hand: SKINS[1], face: { long: 1.05, nose: true } };
/** poker player A: a black cattleman hat, a dusty blue shirt, a leather vest */
export const POKER_A: Outfit = { hat: "cowboy", brim: "cattle", cap: "#2e2a2a", trim: "#7a5a3a", jacket: "#5a7aa8", vest: "#6a4a30", fabric: "leather", fabricK: 2.0,
  pants: DENIM, trousers: true, boots: BOOT, moustache: "#4a3020", tufts: "#4a3020", backHair: "#4a3020", skin: SKINS[3], hand: SKINS[3], face: { long: 1.1, narrow: 0.95 } };
/** poker player B: stout, a straw hat, a mustard shirt */
export const POKER_B: Outfit = { build: "stout", hat: "cowboy", brim: "slouch", cap: "#d9b878", trim: "#7a4a2a", jacket: "#d9a33a", fabric: "linen", fabricK: 2.0,
  pants: "#6a5a48", trousers: true, boots: BOOT, tufts: "#8a5a30", backHair: "#8a5a30", skin: SKINS[2], hand: SKINS[2], face: { long: 0.9, narrow: 1.1, ears: true } };
/** bar patron: tall, a tan peak hat, a brick-red wool shirt */
export const PATRON_A: Outfit = { build: "tall", hat: "cowboy", brim: "peak", cap: "#b89a6a", trim: "#4a3020", jacket: "#a84a3a", fabric: "wool", fabricK: 2.0, bandana: "#e8d6a8",
  pants: "#5a4a3a", trousers: true, boots: BOOT, tufts: "#3a2a20", backHair: "#3a2a20", skin: SKINS[0], hand: SKINS[0], face: { long: 1.2, narrow: 0.88 } };
/** bar patron: an old timer, a battered grey slouch hat, a faded green coat, grey moustache */
export const OLDTIMER: Outfit = { hat: "cowboy", brim: "slouch", cap: "#8a8478", trim: "#4a4038", jacket: "#6a7a5a", fabric: "wool", fabricK: 2.0,
  pants: "#7a6a58", trousers: true, boots: "#5a3a26", moustache: "#c8c2b8", walrus: true, tufts: "#c8c2b8", backHair: "#c8c2b8", skin: SKINS[1], hand: SKINS[1], face: { long: 1.0, folds: true, nose: true, ears: true } };
/** the street-chase bandit (#137, a cutaway of the sheriff's past): NOT one of the five (the twist stays hidden): a black
 *  flat-brim hat, charcoal wool coat, a red neck bandana, dark beard stubble colour */
export const BANDIT: Outfit = { hat: "cowboy", brim: "flat", cap: "#26222a", trim: "#6a2a24", jacket: "#4a4450", vest: "#2a2428", fabric: "wool", fabricK: 2.2, bandana: "#b8302a",
  pants: "#5a4a3a", trousers: true, boots: BOOT, moustache: "#1e1a1a", tufts: "#1e1a1a", backHair: "#1e1a1a", skin: SKINS[1], hand: SKINS[1], face: { long: 1.15, narrow: 0.9 } };
