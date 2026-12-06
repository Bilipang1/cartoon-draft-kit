// Cat Army subtitles: the engine's caption builder on this voice, shown only inside SUBS.
import words from "../../../public/egyptcat/words.json";
import { buildCaptions, captionsIn } from "../../engine/captions";
import type { VoiceWord } from "../../engine/mouth";
export type { Caption } from "../../engine/captions";

export const CAPTIONS = buildCaptions(words as VoiceWord[]);
/** subtitles only over wides (user 2026-11-03: "not necessary every scene"; never over a face or a body in the caption
 *  band; r14 user: none over the gate). Takes are continuous now, so the wide stretches are frame ranges, not shot ids. */
const SUBS: [number, number][] = [[144, 263], [498, 552], [860, 900], [957, 1100], [1292, 1347], [1404, 1466], [1678, 1716], [1764, 1800]];
export const captionAt = captionsIn(CAPTIONS, SUBS);
