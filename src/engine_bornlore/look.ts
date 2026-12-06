// Per-short look settings (2026-11-11): the engine reads lights, world looks and grades through these, so a short can
// carry its own look (plug.look) without changing the engine default (Cat Army r15, user-approved).
import { LIGHTS, LOOK, LightName } from "./lights";
import { GRADES, GRADE_STRENGTH } from "./grade";
import { plugIfSet } from "./plug";

export const lightOf = (n: LightName) => plugIfSet()?.look?.lights?.[n] ?? LIGHTS[n];
export const worldLookOf = (n: LightName) => plugIfSet()?.look?.world?.[n] ?? LOOK[n];
export const gradeOf = (n: LightName) => plugIfSet()?.look?.grades?.[n] ?? GRADES[n];
export const gradeStrengthOf = (n: LightName) => plugIfSet()?.look?.gradeStrength?.[n] ?? GRADE_STRENGTH[n];
