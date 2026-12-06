// The seven cases, each staged twice: on = engine/contact.ts fit() / detour(); off = exactly what the story asked for.
import { beginStage, put, gait, Stage, CamInfo, Opt } from "../../engine/act";
import { fit, detour, radiusOf, FitOpts } from "../../engine/contact";
import type { Outfit } from "../../engine/toon";
import { A, mir } from "../../engine/arms";
import { GENERAL_A_R, CHURCHILL_R, HITLER_R, GENERAL_B_R } from "../rocket/people";
import { FPS, shotOf } from "./story";
import { CASES, CX } from "./scene";

const PALMS = { l: A([-0.35, 0.42], [-0.18, 0.9], "palm"), r: mir(A([-0.35, 0.42], [-0.18, 0.9], "palm")) };
export const makeStage = (on: boolean) => (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, s = shotOf(id), t = f / FPS, k = id - 1, g = f - s.a, x0 = CX(k), sol = CASES[k].solids;
  beginStage(s.light, t, id, cam);
  const P = (o: Outfit, key: string, x: number, z: number, op: Opt, dir: [number, number] = [0.6, 1], fo: FitOpts = {}) => {
    if (!on) { put(out, cam, t, o, key, k + 1, x, 0, z, op, dir); return; }
    const r = fit(cam, x, 0, z, op, sol, { o, ...fo });
    if (g === 30) console.warn(`CONTACT case ${k + 1}: ${r.why.join('; ') || 'nothing'} sx ${r.sx.toFixed(2)} sy ${r.sy.toFixed(2)} at ${r.x.toFixed(2)},${r.z.toFixed(2)}`);
    put(out, cam, t, o, key, k + 1, r.x, r.y, r.z, r.op, dir);
  };
  if (k === 0) { // walks from behind the crate toward the lens: off = straight through it, on = round it
    const pts: [number, number][] = [[x0 + 0.1, -5.9], [x0 + 0.1, -0.9]], rt = on ? detour(pts, sol, 0, radiusOf(GENERAL_A_R) + 0.12) : null, L = rt ? rt.len : 5.0;
    const m = (gg: number) => Math.min(L, (Math.max(0, gg - 2) / FPS) * 1.25);
    const mm = m(g), at: [number, number] = rt ? rt.at(mm) : [x0 + 0.1, -5.9 + mm], dir: [number, number] = rt ? rt.dir(mm) : [0, 1];
    const ga = gait((ff) => m(ff - s.a), s.a, f, "march", 1.25, 0.2);
    put(out, cam, t, GENERAL_A_R, "w", 1, at[0], 0, at[1], { ...ga, expr: "neutral" }, dir);
  }
  if (k === 1) P(CHURCHILL_R, "c", x0, -4.4, { expr: "smug", arms: PALMS }, [0.6, 1], { restOn: sol[0] }); // behind the counter (a barman), palms on it
  if (k === 2) P(HITLER_R, "h", x0, -3.8, { mode: "sit", seat: 0.9, expr: "stern" });
  if (k === 3) P(GENERAL_B_R, "b", x0, -4, { expr: "neutral" });
  if (k === 4) P(GENERAL_A_R, "a", x0, -4, { expr: "nervous" });
  if (k === 5) P(GENERAL_A_R, "a", x0, -4, { expr: "neutral" }, [0.6, 1], { overhead: "duck" }); // he must stay under it: duck
  if (k === 6) P(HITLER_R, "h", x0 + 0.1, -4, { expr: "neutral" });
  return out;
};
