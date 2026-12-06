// PLACEHOLDER ONLY: the walker and waiter below just prove the template renders. Replace them with the USER's cast and actions.
// The short's cast: outfits, poses, BEATS and stage(). The motion is the engine's (put, gait, turnTo, laughs, talking).
import { villager, townsman } from "../../engine/toon";
import { beginStage, put, gait, Stage, CamInfo } from "../../engine/act";
import { FPS, shotOf, WALK, WALK_FROM } from "./story";

const WALKER = villager(0), WAITER = townsman(1);
export const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = shotOf(id), t = f / FPS;
  beginStage(s.light, t, id, cam);
  // a walker coming toward the lens on the engine's distance-driven gait (real start and stop)
  const g = gait(WALK, 0, f, "march", 1.3, 0.1);
  put(out, cam, t, WALKER, "walker", 1, WALK_FROM[0], 0, WALK_FROM[2] + WALK(f), { ...g, expr: "smile" }, [0, 1]);
  // someone waiting, facing him; his expression swaps on frame 90 (blink + head pop come from the engine)
  put(out, cam, t, WAITER, "waiter", 2, 1.3, 0, 0.6, { expr: f > 90 ? "grin" : "neutral", swaps: [90 / FPS] }, [-0.6, -1]);
  return out;
};
