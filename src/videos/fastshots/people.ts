// THE SHARED CAST of this short: one outfit per character, made ONCE (the cast sheet) and approved by the user.
// Scene files import from here and never edit it. Outfits come from engine/toon.ts (reuse first).
import { villager, townsman } from "../../engine/toon";

export const HERO = villager(0);

export const OTHER = townsman(1);
