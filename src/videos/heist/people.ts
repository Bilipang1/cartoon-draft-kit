// Heist (GTA gold vault, script v23 APPROVED 2026-11-18): the cast, shared by the sheets and (later) the film.
// CJ + Big Smoke are NAMES ONLY: original designs (Big Smoke = the Moose look), no game art. Refs: out/heist/realrefs/SOURCES.md.
import { Outfit, SKINS } from "../../engine/toon";
import { HITLER_R } from "../rocket/people";
/** Hitler: the approved Ghost Army / V-2 design, as is */
export const HITLER = HITLER_R;

/** Big Smoke (the game's look, read off the character art, gta.wiki "Big Smoke" Appearance): a very wide round face (wider
 *  than tall), heavy jowls + a double chin, broad nose, black square glasses, a goatee, a black bowler hat; green short-sleeve
 *  button-down with collar points over a white undershirt, blue jeans, black dress shoes. Fat build. Drawn in our own style. */
export const BIG_SMOKE: Outfit = { build: "fat", jacket: "#3f8a4e", buttons: "#efe6cf", points: true, pants: "#3e5a86", trousers: true, boots: "#1a181e",
  hat: "bowler", cap: "#1e1c22", band: "#121014", glasses: "#141216", squareGlasses: true, moustache: "#1a1412", neat: true, goatee: "#1a1412", backHair: "#2a201a", skin: "#6a4028", hand: "#6a4028", fabric: "linen", fabricK: 1.6,
  face: { long: 0.86, narrow: 1.24, taper: -0.06, jaw: 2.9, brow: 1.2, nose: true, ears: true, folds: true, bulb: true } };

/** CJ (the game's default look, gta.wiki "Carl Johnson" Appearance + art): slim and short, long narrow face (taller than
 *  wide), high forehead, a tight caesar cut with a straight hairline, strong cheekbones, a narrow chin, heavy brow, broad nose,
 *  a thin moustache + a light goatee; white ribbed tank top, blue jeans, black tennis shoes. Drawn in our own style. */
export const CJ: Outfit = { build: "adult", jacket: "#f2f0ea", pattern: { kind: "knit", c: "#d8d4ca" }, tee: true, tank: true, buttons: "#f2f0ea",
  pants: "#3e5a86", trousers: true, boots: "#1a181e", hat: "hair", hair: "#1e1714", backHair: "#1e1714", moustache: "#1e1714", neat: true, goatee: "#2a201a",
  skin: "#6e432c", hand: "#6e432c",
  face: { long: 1.4, narrow: 0.8, taper: 0.18, jaw: 1.8, brow: 1.3, nose: true, ears: true } };

/** Stephen Hawking (2010s photos): thin, dark suit jacket over an open light-blue shirt, brown side-parted hair, thick dark
 *  glasses (the cheek sensor sits on the 3D chair sheet), head tilted to his right. Always seated in the chair. */
export const HAWKING: Outfit = { build: "adult", jacket: "#bcd2ea", vest: "#2a2c38", buttons: "#2a2c38", pants: "#2a2c38", trousers: true, boots: "#1a181e",
  hat: "hair", hair: "#5a4232", backHair: "#5a4232", part: "side", glasses: "#141216", skin: SKINS[0], hand: SKINS[0], fabric: "wool", fabricK: 1.8,
  face: { long: 1.12, narrow: 0.94, taper: 0.06, jaw: 1.6, brow: 0.9, nose: true, ears: true } };

/** two city cops (generic, no real insignia): dark navy uniform, peaked cap, silver badge, black duty belt + holster.
 *  Bell lesson: each his own head, build and face. */
const NAVY = "#23304e";
export const COP_A: Outfit = { build: "tall", jacket: NAVY, pants: "#1e2840", trousers: true, boots: "#141218", buttons: "#c8ccd2", hat: "visor", cap: "#1c2238",
  star: "#d8b24a", gunbelt: "#18161a", skin: SKINS[0], hand: SKINS[0], backHair: "#8a5a32", moustache: "#8a5a32", neat: true, fabric: "wool", fabricK: 2,
  face: { long: 1.2, narrow: 0.88, nose: true, ears: true }, ww2: { band: "#141820", badge: "#cfd4da" } };
export const COP_B: Outfit = { build: "stout", jacket: NAVY, pants: "#1e2840", trousers: true, boots: "#141218", buttons: "#c8ccd2", hat: "visor", cap: "#1c2238",
  star: "#d8b24a", gunbelt: "#18161a", skin: "#a8724e", hand: "#a8724e", backHair: "#3a2a20", fabric: "wool", fabricK: 2,
  face: { long: 0.95, narrow: 1.08, jaw: 2.2, nose: true, ears: true, folds: true }, ww2: { band: "#141820", badge: "#cfd4da" } };

/** the granny at the bus stop (crime cutaway, notes #5): a stout old lady, grey bun, lavender dress, a cardigan colour, a big
 *  red handbag in her lap (the hand prop, props3d "bottle" coat >= 10) */
export const GRANNY: Outfit = { build: "stout", jacket: "#9a86c4", dress: "#9a86c4", hem: 0.9, pants: "#6a5a7a", boots: "#4a3a3a", hat: "lady", style: "bun",
  hair: "#d4d0cc", backHair: "#d4d0cc", glasses: "#3a2a2a", skin: SKINS[0], hand: SKINS[0], fabric: "knit", fabricK: 1.4,
  face: { long: 1.0, narrow: 1.0, taper: 0.1, jaw: 1.8, nose: true, ears: true, folds: true } };

/** the banking hall NPCs (hook, user 2026-11-18): a businessman in a grey suit with a briefcase, a lady customer in a red coat
 *  dress, two tellers (white shirt, dark vest, tie). The door + vault guards reuse the cop outfits (navy uniform, peaked cap). */
export const BIZ: Outfit = { build: "tall", jacket: "#6a6e78", pants: "#5a5e68", trousers: true, boots: "#1a181e", buttons: "#2a2c34", hat: "hair", hair: "#2a2220", backHair: "#2a2220", part: "side",
  skin: SKINS[1], hand: SKINS[1], fabric: "wool", fabricK: 1.6, face: { long: 1.15, narrow: 0.92, jaw: 1.8, nose: true, ears: true } };
export const LADY: Outfit = { build: "adult", jacket: "#c8343e", dress: "#c8343e", hem: 0.9, pants: "#5a2a30", boots: "#2a1a1e", hat: "lady", style: "bun", hair: "#3a2418", backHair: "#3a2418",
  skin: SKINS[2], hand: SKINS[2], fabric: "wool", fabricK: 1.4, face: { long: 1.05, narrow: 0.95, nose: true, ears: true } };
export const TELLER_A: Outfit = { build: "adult", jacket: "#f2f0ea", vest: "#2e3a4e", buttons: "#2e3a4e", pants: "#2e3a4e", trousers: true, boots: "#1a181e", hat: "hair", hair: "#6a4a2a", backHair: "#6a4a2a",
  glasses: "#2a2228", skin: SKINS[0], hand: SKINS[0], face: { long: 1.0, narrow: 1.0, nose: true, ears: true } };
export const TELLER_B: Outfit = { build: "adult", jacket: "#f2f0ea", vest: "#4a2e3a", buttons: "#4a2e3a", pants: "#2e3a4e", trousers: true, boots: "#1a181e", hat: "lady", style: "bun", hair: "#1e1614", backHair: "#1e1614",
  skin: SKINS[3], hand: SKINS[3], face: { long: 1.05, narrow: 0.95, nose: true, ears: true } };

/** a customer at the ATMs: teal zip jacket, cap, jeans */
export const CUSTOMER: Outfit = { build: "adult", jacket: "#2a8a8a", pants: "#3e5a86", trousers: true, boots: "#e8e8e4", hat: "cap", cap: "#c4262a", backHair: "#3a2a20",
  skin: SKINS[2], hand: SKINS[2], face: { long: 1.0, narrow: 1.0, nose: true, ears: true } };
