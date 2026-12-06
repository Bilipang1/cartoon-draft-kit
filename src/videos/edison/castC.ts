// Edison vs Tesla, take C cast (storyboard v2 card C, 2026-11-12): the new people of the town square.
//  - Harold P. Brown (realrefs 14: his portrait; 15: Brown + Edison's 1888 death-current test): dark hair parted at the side,
//    a big walrus moustache, white turned collar; at work in shirtsleeves and a waistcoat (he hammers the chair frame).
//  - the bored crowd (card C: one yawns, one reads a newspaper, one walks past eating an apple, one checks his pocket watch;
//    "5-6 crowd cards"): 1888 townsfolk in bowlers / a bonnet / a cap, coloured clothes (CORE §5), realrefs 15/16.
//  - the test dummy under the sheet: a stuffed burlap man, scorched and smoking, X eyes (cartoon violence, CORE §8).
import type { Outfit, FrontOpts } from "../../engine/toon";
import { SKINS, shade } from "../../engine/toon";

/** Harold P. Brown at work */
export const BROWN: Outfit = { jacket: "#f2ece0", vest: "#3f7a5a", tie: "#2a2430", pants: "#3a3a4e", boots: "#2a2026",
  hat: "hair", hair: "#3a2a22", backHair: "#3a2a22", part: "side", moustache: "#3a2a22", walrus: true, skin: SKINS[1],
  face: { long: 1.08, narrow: 0.96, taper: 0, jaw: 2.4, brow: 1.2, nose: true, ears: true } };
/** the crowd, by role (index = role) */
export const CROWD_ROLES = ["yawner", "reader", "apple", "watch", "lady", "newsboy"] as const;
export type CrowdRole = (typeof CROWD_ROLES)[number];
export const crowdOutfit = (r: CrowdRole): Outfit => {
  switch (r) {
    case "yawner": return { jacket: "#f6f4ee", vest: "#c0603e", bow: "#2a2430", pants: shade("#c0603e", 0.6), boots: "#1e1a20", hat: "bowler", cap: "#3a2e2a", backHair: "#6b4630", moustache: "#6b4630", skin: SKINS[0], build: "stout" };
    case "reader": return { jacket: "#f6f4ee", vest: "#4f74c4", tie: "#b8323a", wing: true, pants: "#2a3050", boots: "#1e1a20", hat: "bowler", cap: "#2e2a36", backHair: "#9a9088", glasses: "#3a3440", skin: SKINS[1] };
    case "apple": return { jacket: "#d9cfae", buttons: "#5a4a3a", pants: "#4a5a7a", boots: "#3a2a26", hat: "cap", cap: "#8c3b4a", backHair: "#8a5a3a", skin: SKINS[2] };
    case "watch": return { jacket: "#f6f4ee", vest: "#8a5ab0", bow: "#e2b14a", chain: "#e2b14a", pants: "#3a2e4a", boots: "#1e1a20", hat: "tophat", backHair: "#2e2119", moustache: "#2e2119", skin: SKINS[3] };
    case "lady": return { jacket: "#3f8a7a", dress: "#3f8a7a", pants: "#2a3a3a", boots: "#3a2a26", hat: "bonnet", cap: "#d9a441", backHair: "#6b4630", skin: SKINS[0], hem: 0.95 };
    case "newsboy": return { jacket: "#b5653f", pants: "#3b3f52", boots: "#4a3426", hat: "cap", cap: "#5d7a3a", backHair: "#8a5a3a", skin: SKINS[2], build: "kid" };
  }
};
/** the scorched burlap test dummy (seated on the test seat; X eyes) */
export const DUMMY: Outfit = { jacket: "#6e5a46", buttons: "#2a2026", pants: "#64523e", boots: "#2e2628", hat: null, skin: "#8e7a62", backHair: "#8e7a62", patch: "TEST" };
/** the dummy's face + pose: X eyes, slumped */
export const DUMMY_POSE: FrontOpts = { expr: "dead", mode: "sit", seat: 0.98, chair: 1, tilt: -9, headTilt: 14 };
