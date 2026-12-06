// Edison vs Tesla: the WORLD TOUR (2026-11-12; CORE §1 order: world tour + cast sheet before the shot table). One slow
// push per set view plus an insert on each story prop, so the user can judge the world and props. NOT a shot plan:
// none of these lenses are meant for the short (the user gives the storyboard).
// Moving pieces shown working: the lever (OFF -> HALF -> FULL), the contract slap, the bulb lighting, the door opening.
// A few cast cards stand in the wide for scale only (no acting).
import { FPS, V3 } from "../../engine/math";
import { timeline, line, Key, ShotDef, Dof, glide } from "../../engine/camera";
import type { StoryPlug } from "../../engine/plug";
import { beginStage, put, Stage, CamInfo, Opt } from "../../engine/act";
import { BANKER, guard1890, convict, EDISON } from "../../engine/toon";
import { A } from "../../engine/arms";
import { SQ, TEST_SEAT, EDISON_STAGE, SHOP_CHAIR } from "./square";
import { BROWN, crowdOutfit, DUMMY, DUMMY_POSE, CROWD_ROLES } from "./castC";
import { SQ_SUN } from "./set";
import { STORY } from "./plug";
import { makePose, SetPose, GROUPS } from "./set";
import type { EdisonStory } from "./plug";

const SUN: V3 = [-0.62, 0.62, 0.48]; // through the yard windows (the left wall)
const sh = (id: number, a: number, b: number, hide: string[] = []): ShotDef => ({ id, a, b, light: "interior", place: "plain", sunW: SUN, hide });
export const TOUR_SHOTS: ShotDef[] = [
  sh(1, 0, 75), sh(2, 75, 150), sh(3, 150, 215), sh(4, 215, 320), sh(5, 320, 395), sh(6, 395, 460), sh(7, 460, 540),
  sh(8, 540, 615, ["stageTesla"]), sh(9, 615, 690, ["stageEdison"]), sh(10, 690, 765, ["stageTesla"]),
  // take C (storyboard v2 card C): the open-air town square, 1880s daytime, under the photo sky
  ...[11, 12, 13, 14].map((id, i): ShotDef => ({ id, a: 765 + 75 * i, b: 840 + 75 * i, light: "day", place: "town", sunW: SQ_SUN })),
];
export const TOUR_TOTAL = 1065;
const sx = (x: number) => SQ[0] + x;
const L = (id: number, pos: V3, look: V3, fov: number, pos2: V3, look2: V3 = look, push = 0.0012): Key[] => {
  const s = TOUR_SHOTS[id - 1];
  return [{ f: s.a, cut: true, s: line({ pos, look, fov }, { pos: pos2, look: look2 }, s.a, s.b, push) }];
};
export const TOUR_CAMS: Record<number, Key[]> = {
  1: L(1, [-0.7, 2.55, 2.6], [0.4, 1.05, -3.6], 54, [-0.2, 2.4, 2.0]),                  // the chamber, from the witnesses' corner
  2: L(2, [-1.3, 1.0, -0.5], [0, 1.2, -3.3], 48, [0.9, 1.25, -0.6]),                 // the chair
  3: L(3, [0.2, 1.5, -1.0], [-1.4, 1.1, -3.5], 50, [-2.8, 1.8, -0.9]),            // Tesla's coil + the plug
  4: L(4, [1.8, 1.55, -0.5], [4.3, 1.5, -1.4], 52, [2.0, 1.6, -2.2]),                // the switchboard + the lever
  5: L(5, [1.3, 2.1, 0.2], [1.95, 0.78, -1.6], 46, [2.6, 2.0, 0.1]),          // the contract, the candle, the bulb
  6: L(6, [-1.1, 1.6, -1.5], [-3.5, 0.8, -4.5], 50, [-2.0, 1.4, -1.9]),              // the death-row corner
  7: L(7, [1.4, 1.65, -1.2], [2.9, 1.2, -6.0], 50, [2.3, 1.55, -2.4], [2.9, 1.2, -8]), // the door into the corridor
  8: L(8, [62.5, 2.6, 4.5], [60, 2.4, -6], 54, [58.6, 2.4, 3.8]),                     // the stage, Edison's dressing
  9: L(9, [57.4, 1.8, 0.6], [61.4, 2.7, -6], 54, [59, 2.2, -0.4]),                    // the stage, Tesla's dressing
  10: L(10, [59.6, 2.5, 1.4], [55.6, 3.0, -4.4], 52, [59.0, 2.6, 0.7]),              // the stage-left satin curtain + proscenium
  11: L(11, [sx(1.8), 3.2, 13.0], [sx(0.8), 3.9, -2.0], 52, [sx(0.6), 2.9, 11.5]),          // the square: the stage, the crowd, the workshop beside it; look raised 2026-11-12 so sky_15 shows over the roofline (refs: sky band over the town)
  12: L(12, [sx(-0.15), 0.42, 11.0], [sx(-0.4), 3.8, -1.6], 54, [sx(-0.1), 0.42, 10.0]),       // a ground lens behind the crowd's feet (>= 2.4 m from every card), up at the stage and the sky
  13: L(13, [sx(5.0), 1.8, 6.4], [sx(7.9), 1.9, -2.6], 52, [sx(5.8), 1.7, 5.2]),           // Brown's workshop, the chair being built
  14: L(14, [sx(-7), 17, 15], [sx(2), 0, -1], 54, [sx(-5.5), 16, 13.6]),                     // aerial over the square (~45 deg down)
};
const DOF: Dof[] = TOUR_SHOTS.map((s) => ({ id: s.id, f: s.a, cInf: [1, 8, 9, 11, 14].includes(s.id) ? 0 : 1.5 }));
export const TOUR_TL = timeline({ SHOTS: TOUR_SHOTS, CAMS: TOUR_CAMS, WHIP_CUTS: {}, WHIPS: [], KICKS: [], YAW: {}, FLY_WIN: {}, DOF });

const ramp = (f: number, a: number, b: number) => glide((f - a) / (b - a));
const TOUR_POSE = (id: number, f: number): SetPose => ({
  lever: id === 4 ? 0.5 * ramp(f, 236, 248) + 0.5 * ramp(f, 276, 284) : 0,
  contract: id === 5 ? (f < 330 ? 1 : f < 338 ? 1 - ramp(f, 330, 338) : 0.06 * Math.max(0, Math.sin(((f - 338) / 6) * Math.PI)) * (f < 344 ? 1 : 0)) : 0,
  bulb: id === 5 ? ramp(f, 352, 372) : 0,
  door: id === 7 ? ramp(f, 476, 506) : 0,
});

const stage = (id: number, f: number, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, t = f / FPS;
  beginStage("interior", t, id, cam);
  if (id === 1) { // scale figures only
    put(out, cam, t, BANKER, "banker", 1, 2.45, 0, -0.95, { expr: "neutral" }, [-0.6, -1]);
    put(out, cam, t, guard1890(0), "guard", 2, 3.4, 0, -4.2, { expr: "stern" }, [-0.3, 1]);
    put(out, cam, t, convict(0), "convict", 3, -3.0, 0, -4.1, { expr: "nervous" }, [0.4, 1]);
  }
  if (id >= 11) { // take C's people where the take will need them (scale + look only; no acting yet)
    const st = (p: number[]) => [SQ[0] + p[0], p[1], SQ[2] + p[2]] as const;
    const e = st(EDISON_STAGE), d = st(TEST_SEAT);
    put(out, cam, t, EDISON, "edison", 1, e[0], e[1], e[2], { expr: "yell", talk: 3, arms: { r: A([0.4, 0.16], [0.08, -0.3], "speaker"), l: A([-0.5, 0.3], [-0.6, 0.6], "fist") } }, [0, 1]);
    put(out, cam, t, DUMMY, "dummy", 2, d[0], d[1], d[2] + 0.05, DUMMY_POSE, [0, 1]);
    put(out, cam, t, BROWN, "brown", 3, SQ[0] + SHOP_CHAIR[0] + 0.75, 0, SHOP_CHAIR[2] + 0.2, { expr: "stern", arms: { r: A([0.48, -0.2], [0.34, -0.72], "hammer"), l: A([-0.4, 0.35], [-0.2, 0.62], "grab") } }, [-0.6, 0.8]);
    // the crowd: a loose block in front of the stage, side by side across the view (CORE §4), nobody in the stage's middle
    const SPOTS: [number, number, number, number][] = [[-2.3, 3.0, 0.3, 1], [-0.9, 3.5, -0.2, 1], [0.7, 3.1, 0.1, 1], [2.2, 3.7, -0.3, 1], [-1.6, 4.7, 0.2, 1], [1.5, 5.0, -0.2, 1]];
    const ARMS: Record<string, { expr: "yawn" | "neutral" | "lick" | "annoyed" | "sad"; arms?: Opt["arms"] }> = {
      yawner: { expr: "yawn", arms: { r: A([0.3, 0.3], [0.1, -0.12], "palm") } }, reader: { expr: "neutral", arms: { l: A([-0.36, 0.32], [-0.3, 0.52], "fist"), r: A([0.36, 0.32], [0.04, 0.52], "news") } },
      apple: { expr: "lick", arms: { r: A([0.38, 0.3], [0.2, -0.04], "apple") } }, watch: { expr: "annoyed", arms: { r: A([0.38, 0.32], [0.22, 0.48], "pwatch") } },
      lady: { expr: "sad" }, newsboy: { expr: "neutral", arms: { r: A([0.42, 0.1], [0.5, -0.3], "news") } },
    };
    CROWD_ROLES.forEach((r, i) => { const [x, z, dx] = SPOTS[i]; put(out, cam, t, crowdOutfit(r), "crowd" + r, 10 + i, SQ[0] + x, 0, SQ[2] + z, ARMS[r], [dx, -1]); });
  }
  return out;
};

export const TOUR: StoryPlug<EdisonStory> = {
  ...STORY, TOTAL: TOUR_TOTAL, SHOTS: TOUR_SHOTS, CAMS: TOUR_CAMS, tl: TOUR_TL, stage, poseSet: makePose(TOUR_POSE), GROUPS, FOREGROUND: [],
};
