// Longyearbyen cast: Svalbard winter dress, drawn by the engine (toon.ts), moved by its motion (put / gait).
import { beginStage, put, gait, torchGlow, Stage, CamInfo } from "../../engine/act";
import { KID, Outfit } from "../../engine/toon";
import { A, REST_L, REST_R, SHRUG, POINT, mir } from "../../engine/arms";
import { FPS, shotOf, SHOTS, KID_X, KID_Z } from "./story";
import { CART } from "./places";

/** the schoolkid: orange parka, red beanie, blue snow trousers, white boots (kid build) */
export const KIDO: Outfit = { ...KID, jacket: "#f08a2c", pants: "#2f4f8f", boots: "#eef1f6", hat: "cap", cap: "#d8433b" };
/** a townsman in a navy parka and hood */
export const LOCAL: Outfit = { jacket: "#35548f", pants: "#2c3242", boots: "#3a2a22", hat: "hood", cloth: "#cfd6e2" };
/** the hunter: you must carry a rifle outside town (brown jacket, blue cap) */
export const HUNTER: Outfit = { jacket: "#7a5236", pants: "#353b48", boots: "#2a2228", hat: "cap", cap: "#2f5e9e", rifle: true };
/** the newcomer from outside: mustard coat, a suitcase */
export const NEWCOMER: Outfit = { jacket: "#d9a441", dress: "#d9a441", hem: 0.55, pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#3a2a20" };
/** the mother-to-be (flies to the mainland to give birth) */
export const MOTHER: Outfit = { jacket: "#c9473b", dress: "#c9473b", hem: 0.9, pants: "#3b3f52", boots: "#5a3b2a", hat: "lady", hair: "#4a2e22", style: "bun" };

/** variants for the townsfolk crowd: parkas in muted colours (the crowd is the 30 %, the lead the 10 %) */
const TOWN: Outfit[] = ["#35548f", "#6f4e37", "#4f6f5a", "#7a3f4a", "#5a5f78", "#8a6a3a"].map((c, i) => ({ jacket: c, pants: "#2c3242", boots: "#3a2a22", hat: i % 3 === 0 ? "hood" : i % 3 === 1 ? "cap" : "hair", cap: ["#d8433b", "#2f5e9e", "#e2ae45"][i % 3], cloth: "#cfd6e2", hair: "#3a2a20" }));
export const DOCTOR: Outfit = { jacket: "#f3f3f0", pants: "#3b3f52", boots: "#2a2228", hat: "hair", hair: "#5a3b2a", glasses: "#2a2d35" };
export const VENDOR: Outfit = { jacket: "#f2efe4", pants: "#6a5a4a", boots: "#5a3b2a", hat: "hair", hair: "#1e1a1a", moustache: "#1e1a1a" };
/** Bodo villagers: women in the dokhona (yellow / red / green wrap, contrasting blouse), men in shirts; warm brown skin */
const SKIN = "#c68a5c";
const VILLAGE: Outfit[] = [
  { jacket: "#2e7d4f", dress: "#e8b923", hem: 1.1, pants: "#e8b923", boots: "#5a3b2a", hat: "lady", hair: "#1e1a1a", style: "bun", skin: SKIN },
  { jacket: "#f2efe4", pants: "#e9e3d0", boots: "#5a3b2a", hat: "hair", hair: "#1e1a1a", skin: SKIN },
  { jacket: "#f2e2b8", dress: "#c9473b", hem: 1.1, pants: "#c9473b", boots: "#5a3b2a", hat: "lady", hair: "#1e1a1a", style: "bun", skin: SKIN },
  { jacket: "#5f87c4", pants: "#3b3f52", boots: "#2a2228", hat: "hair", hair: "#1e1a1a", skin: SKIN },
  { jacket: "#e8b923", dress: "#3f8f5a", hem: 1.1, pants: "#3f8f5a", boots: "#5a3b2a", hat: "lady", hair: "#1e1a1a", style: "bun", skin: SKIN },
  { jacket: "#d97b5b", pants: "#e9e3d0", boots: "#5a3b2a", hat: "hair", hair: "#1e1a1a", skin: SKIN },
];
const TORCH_R = A([0.32, 0.3], [0.5, 0.05], "torch");
/** classmates on the walk to school: kid builds in bright parkas + beanies (reflective colours read in the polar night) */
const SCHOOLKIDS: Outfit[] = [["#2f9fd8", "#e2ae45"], ["#d8433b", "#2f5e9e"], ["#6fbf4a", "#d8433b"], ["#e2ae45", "#3f8f5a"]].map(([j, c]) => ({ ...KIDO, jacket: j, cap: c }));
const S = (id: number) => SHOTS[id - 1];
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const t = f / FPS;
  beginStage(shotOf(id).light, t, id, cam);
  if (id === 4 || id === 5) {
    const g = gait(KID_Z, S(4).a, f, "march", 1.1, 0.1);
    put(out, cam, t, KIDO, "kid", 1, KID_X, 0, KID_Z(f), { ...g, expr: "smile", arms: { l: REST_L, r: TORCH_R } }, [0, 1]);
    torchGlow(out, KID_X + 0.36, 0.95, KID_Z(f) + 0.05, f, 1);
    // the rest of the school walk behind him: classmates in bright parkas (two with torches) and a parent, all heading his way
    const WALK: [Outfit, string, number, number, boolean][] = [[SCHOOLKIDS[0], "sk0", -1.25, 2.4, true], [SCHOOLKIDS[1], "sk1", -2.1, 4.6, false], [SCHOOLKIDS[2], "sk2", -0.5, 6.4, true], [LOCAL, "local", -1.6, 8.6, false], [SCHOOLKIDS[3], "sk3", -2.6, 11.5, false]];
    WALK.forEach(([o, k, x, back, torch], j) => {
      const zf = (ff: number) => KID_Z(ff) - back, gg = gait(zf, S(4).a, f, "march", 1.1, 0.1);
      put(out, cam, t, o, k, 3 + j, KID_X + x, 0, zf(f), { ...gg, expr: j % 2 ? "neutral" : "smile", arms: { l: REST_L, r: torch ? TORCH_R : REST_R } }, [0, 1]);
      if (torch) torchGlow(out, KID_X + x + 0.36, 0.95, zf(f) + 0.05, f, 3 + j);
    });
  }
  if (id === 13) {
    const up = Math.min(1, Math.max(0, (f - S(13).a - 30) / 30));
    put(out, cam, t, LOCAL, "local", 2, -0.6, 0, 4.2, { expr: up > 0.5 ? "shock" : "neutral", look: -up, arms: { l: REST_L, r: up > 0.5 ? A([0.4, 0.05], [0.55, -0.5], "point") : REST_R } }, [0.3, 1]);
  }
  const P = (o: Outfit, k: string, i: number, x: number, z: number, op: object = {}, dir: [number, number] = [0, 1]) => put(out, cam, t, o, k, i, x, 0, z, { expr: "neutral", ...op }, dir);
  if (id === 7) { // the whole town gathered by the board: one block, framed whole
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) P(TOWN[(r * 6 + c) % 6], "town" + ((r * 6 + c) % 6), 10 + r * 6 + c, -3.2 + c * 1.25 + (r % 2) * 0.5, 41.5 - r * 1.4, { expr: (r + c) % 4 === 0 ? "smile" : "neutral" });
  }
  if (id === 8) { // the village lane: 35 people (more than the whole square in shot 7), the vendor cranking, a customer at the cart
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { const k = (r * 7 + c) % 6; P(VILLAGE[k], "bodo" + k, 10 + r * 7 + c, 2397.9 + c * 0.66 + (r % 2) * 0.33, 3.2 - r * 1.15, { expr: (r + c) % 3 === 0 ? "smile" : "neutral" }); }
    P({ ...VENDOR, skin: SKIN }, "vendor", 2, CART.x + 1.5, CART.z - 0.35, { expr: "grin", arms: { l: REST_L, r: A([0.3, 0.2], [0.55, -0.05], "grab") } });
    P(VILLAGE[0], "bodo0", 3, CART.x - 1.7, CART.z + 0.8, { expr: "smile" }, [0.7, -1]);
  }
  if (id === 9) P(MOTHER, "mother", 2, -6.2, 50.4, { expr: "smile", arms: { l: A([-0.3, 0.35], [-0.2, 0.7], "basket"), r: REST_R } }, [0.4, 1]);
  if (id === 10 || id === 11) {
    const walk = (k: number) => (f: number) => Math.max(0, (f - S(10).a - k * 14) / FPS) * 1.0;
    const n = id === 10 ? 1 : 9;
    for (let i = 0; i < n; i++) {
      const w = walk(i), g = gait(w, S(10).a + i * 14, f, "march", 1.0, 0.1), newc = i % 3 === 0;
      P(newc ? NEWCOMER : TOWN[i % 6], newc ? "newcomer" : "town" + (i % 6), 20 + i, 152.2 + (i % 3 - 1) * 1.1, 80 + w(f) - Math.floor(i / 3) * 2.2, { ...g, expr: newc ? "smile" : "neutral" });
    }
  }
  if (id === 15) P(KIDO, "kid", 2, -2400 + 1.5, -1.1, { expr: "smile", arms: { l: REST_L, r: mir(POINT) } }, [-0.4, 1]);
  if (id === 17) P(HUNTER, "hunter", 2, 4.0, 76.6, { expr: "stern" }, [0, -1]);
  if (id === 18) { P(LOCAL, "local", 2, -2.4, 61.5, { expr: "shock" }, [-0.6, -1]); P(TOWN[2], "town2", 3, -1.0, 62.8, { expr: "shock" }, [-0.6, -1]); }
  if (id === 19) { P(DOCTOR, "doctor", 2, 5.4, 50.0, { expr: "nervous", arms: SHRUG }, [-0.5, 1]); P(MOTHER, "mother", 3, 4.9, 53.6, { expr: "neutral" }, [-0.5, 1]); }
  return out;
};
