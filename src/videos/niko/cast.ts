// Niko's cast (born-lore style): GTA IV looks from niko-cartoon/ref/CAST_REFS.md. Body = the skill's body; head = head3d <name>.
// Niko's family, Mila and the unit never appear in a game: their looks are our own (1990s Yugoslav village / war).
import type { Outfit } from "../../engine_bornlore/toon";
// brown leather jacket (open coat) over the tan track top, grey turtleneck, grey-khaki trousers, dark boots
export const NIKO: Outfit = { build: "adult", head3d: "niko", turtle: true, skin: "#d3a27a", jacket: "#6c6a66", vest: "#b8946a", suit: "#5a3c28",
  pants: "#6e6a5c", trousers: true, boots: "#2a221c", hat: null };
// Roman: black-and-white tracksuit top, olive trousers, bowling shoes (GTA IV wiki)
export const ROMAN: Outfit = { build: "stout", head3d: "roman", turtle: true, skin: "#ddb197", jacket: "#2a2a2e", pants: "#6a6a3e", trousers: true,
  boots: "#c8c2b4", hat: null };

const o = (head3d: string, skin: string, f: Partial<Outfit>): Outfit => ({ build: "adult", head3d, skin, jacket: "#808080", pants: "#3a3a40", trousers: true,
  boots: "#2a221c", hat: null, ...f });
export const CAST: Record<string, Outfit> = {
  niko: NIKO, roman: ROMAN,
  // ---- our own designs ----
  dad: o("dad", "#cf957a", { build: "stout", suit: "#5a4632", jacket: "#8a8270", pants: "#4a4640" }),            // worn brown work jacket, grey shirt
  uncle: o("uncle", "#d29e86", { build: "fat", suit: "#3a3e44", jacket: "#a89a80", pants: "#3e3a36" }),          // dark jacket over a beige shirt
  aunt: o("aunt", "#d9a88a", { dress: "#3c3a4a", jacket: "#3c3a4a", hem: 1.1, trousers: false, pants: "#3c3a4a", boots: "#2a2220", suit: "#6a5240" }), // dark dress, brown cardigan
  mila: o("mila", "#e6b898", { dress: "#5a7aa8", jacket: "#5a7aa8", hem: 0.9, trousers: false, pants: "#e6b898", boots: "#4a3020" }), // blue village dress
  brother: o("brother", "#d8a983", { jacket: "#5a6040", pants: "#55583e", belt: "#3a3020", boots: "#2a2420" }),  // olive fatigues (the war)
  unit: o("unit", "#dcae88", { jacket: "#5a6040", pants: "#55583e", belt: "#3a3020", boots: "#2a2420" }),
  unit2: o("unit2", "#dcae88", { jacket: "#4e5638", pants: "#55583e", belt: "#3a3020", boots: "#2a2420" }),
  // ---- GTA IV cast ----
  mallorie: o("mallorie", "#e0b090", { jacket: "#b8332e", pants: "#3e5a82", boots: "#2a2220" }),                 // red open-collar top, jeans
  jacob: o("jacob", "#6a442e", { suit: "#6a4a2e", jacket: "#1e1e1e", pants: "#cdb892", boots: "#c8b28a" }), // big old brown jacket, black shirt, beige trousers
  brucie: o("brucie", "#cf9670", { build: "stout", suit: "#2a2a30", jacket: "#f2f0ea", pants: "#3a4a6a", neckChain: "#e2b84a" }), // dark jacket, white T, gold chain
  vlad: o("vlad", "#d0a882", { build: "stout", suit: "#2f6b6e", jacket: "#1c1c20", turtle: true, pants: "#2a2a2e" }), // teal sport jacket, black turtleneck
  faustin: o("faustin", "#cfa585", { jacket: "#5a1e24", pants: "#2a2626", boots: "#1c1a1a" }),                   // dark maroon open-collar shirt
  dimitri: o("dimitri", "#dcb497", { suit: "#2a2c32", jacket: "#e6dcc4", tie: "#c8a85a", pants: "#2a2c32", boots: "#1c1a1a" }), // dark suit, cream shirt, gold tie
  bulgarin: o("bulgarin", "#d9ab88", { build: "tall", suit: "#5a5e3a", jacket: "#c8c4b4", pants: "#2a2a2a", boots: "#1c1a1a" }), // olive overcoat, collarless shirt
  michelle: o("michelle", "#e6bc9e", { suit: "#1e1e24", jacket: "#8a8a90", pants: "#8aa8c8", boots: "#e88aa8" }),   // black peacoat, light jeans, pink Chucks
  kenny: o("kenny", "#c99168", { build: "stout", suit: "#22222a", jacket: "#6a7a6a", pants: "#26262a", boots: "#1c1a1a" }), // long dark overcoat, green-grey shirt
  elizabeta: o("elizabeta", "#b07a52", { suit: "#e07a2a", jacket: "#efe0c8", pants: "#2a2a30", neckChain: "#e2b84a" }), // orange satin jacket, gold chain
  packie: o("packie", "#e8c0a2", { jacket: "#4a7a4a", pattern: { kind: "pinstripe", c: "#6a9a6a" }, pants: "#3e5a82", boots: "#e8e4dc" }), // green striped polo, jeans, sneakers
  kate: o("kate", "#f0cdb4", { jacket: "#efeae0", pattern: { kind: "knit", c: "#dcd6ca" }, pants: "#3e5a82", boots: "#3a2a22" }), // white sweater, jeans
  francis: o("francis", "#d6a888", { suit: "#2a2e38", jacket: "#f0eee8", tie: "#6a7a68", pants: "#2a2e38", boots: "#1c1a1a" }), // dark suit, grey-green tie
  derrick: o("derrick", "#dba08a", { suit: "#4a3426", jacket: "#b8b8b4", pants: "#3a3a40" }),                    // dark-brown jacket, grey T
  playboy: o("playboy", "#5e3c2a", { jacket: "#e8742a", pants: "#2e3a52", boots: "#ecebe6" }),                   // orange zip hoodie
  dwayne: o("dwayne", "#4e3326", { build: "stout", suit: "#1e1c1c", jacket: "#efeee8", pants: "#26324a", boots: "#b89a6a" }), // leather jacket, white shirt
  boccino: o("boccino", "#d1a07a", { build: "tall", suit: "#2a3a6a", jacket: "#f0eee8", pants: "#2a3a6a", boots: "#1c1a1a" }), // blue suit, white shirt
  bernie: o("bernie", "#e3b99a", { suit: "#1c1c22", jacket: "#d0506a", pattern: { kind: "pinstripe", c: "#f0a0b0" }, pants: "#22232a", boots: "#ecebe6" }), // peacoat, red-pink stripes
  darko: o("darko", "#c9b09a", { suit: "#6a4a30", jacket: "#4a6a3a", pattern: { kind: "plaid", c: "#2a3a22" }, pants: "#3a4a6a", boots: "#1c1a1a" }), // brown puffer, green check shirt
  pegorino: o("pegorino", "#d6a684", { suit: "#6a4e34", jacket: "#1c1c20", turtle: true, pants: "#2e2a28", boots: "#1c1a1a" }), // brown sport coat, black turtleneck
  gracie: o("gracie", "#f0c8ac", { suit: "#2a2420", jacket: "#c8b8a8", pants: "#2a2a30", boots: "#2a2220" }),      // long dark coat
};
