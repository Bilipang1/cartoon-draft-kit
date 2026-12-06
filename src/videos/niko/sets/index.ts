// Every Niko set in SETS.md order (the browser's list). States of one place are their own entries.
import type { SetDef } from "./types";
import { VILLAGE, VILLAGE_NIGHT } from "./a_village";
import { BELLIC, AUNT, AUNT_AFTER, BAR } from "./a_rooms";
import { FRONT, HELI, AMBUSH, PIT } from "./b_war";
import { PRISON, BOAT, SHORE, DECK, CABIN, DREAM } from "./c_sea";
import { DOCKS, DOCKS_NIGHT, ROMAN_APT, DEPOT, DEPOT_FIRE, HOVE, COMRADES } from "./d_liberty";
import { BASEMENT, CABARET, MEETING, BOHAN, GARAGE, BOWLING, MICHELLE, ULP } from "./e_mob";
import { PLAYBOY, MCREARY, BANK, SUBWAY, KIDNAP, ROMAN_PENT } from "./g_city";
import { MUSEUM, BERNIE, SWAP, RUNWAY, PEGORINO, WEDDING, HAPPINESS, LAPTOP } from "./h_end";

export const SETS: SetDef[] = [VILLAGE, VILLAGE_NIGHT, BELLIC, AUNT, AUNT_AFTER, BAR, FRONT, HELI, AMBUSH, PIT, PRISON, BOAT, SHORE, DECK, CABIN, DREAM, DOCKS, DOCKS_NIGHT, ROMAN_APT, DEPOT, DEPOT_FIRE, HOVE, COMRADES, BASEMENT, CABARET, MEETING, BOHAN, GARAGE, BOWLING, MICHELLE, ULP, PLAYBOY, MCREARY, BANK, SUBWAY, KIDNAP, ROMAN_PENT, MUSEUM, BERNIE, SWAP, RUNWAY, PEGORINO, WEDDING, HAPPINESS, LAPTOP];
export const setOf = (key: string) => SETS.find((s) => s.key === key) ?? SETS[0];
