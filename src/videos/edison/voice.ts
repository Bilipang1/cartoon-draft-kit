// The short's voice: whisper word timings of the user's VO (out/edison/vo_words.json -> public/edison/words.json) and the
// per-frame mouth loudness (mouthData.ts).
// Subtitles (user 2026-11-13: comment-bait subtitles like their Pudding edit; then "i need more like actually sentences like
// instead of pull the lever suck my cock ... this isnt some children show"): the whole video is captioned and whole lines are
// rewritten so the subtitles tell their own filthy story. The VO and the lip sync keep the real words; only the caption text
// changes. Lines 1, 2, 8, 12, 14 are the user's own wording (2026-11-13); the rest are MINE.
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";
import words from "../../../public/edison/words.json";
import { MOUTH } from "./mouthData";
import { FPS } from "../../engine/math";

export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words as VoiceWord[], MOUTH);

/** [first word's start frame, last word's start frame, the caption text shown over that stretch of VO instead] */
export const LINE_SWAPS: [number, number, string][] = [
  [0, 100, "Nikola Tesla just plugs his own humming cock into Edison's electric ass"],
  [190, 251, "Get off my ass, you freak! I've cum on that thing twice!"],
  [342, 365, "Suck my cock, I'm busy."],
  [448, 467, "Tesla's cock is tiny"],
  [479, 531, "and even built this chair just to sniff it."],
  [551, 668, "slaps his dick on the table and says whoever walks out of that chair gets to suck it."],
  [782, 809, "Since nobody has touched him in twenty years,"],
  [831, 854, "yanks his long dick halfway."],
  [943, 985, "with a bulb glowing up his ass."],
  [1036, 1051, "Can I go next?"],
  [1098, 1125, "Get in line, he's mine first."],
  [1193, 1220, "Nobody touches his cock but me,"],
  [1620, 1665, "your skin like Edison's tongue."],
  [1727, 1789, "Cum fast enough, and so it produces back."],
  [1889, 1964, "the baby, but he runs out before anyone can make him pay child support."],
];
const W = words as VoiceWord[], fr = (w: VoiceWord) => Math.round(w.s * FPS);
/** the caption word list: each swapped stretch's real words replaced by the new line, its words spread evenly over the
 *  same time (first word's start -> last word's end), so every caption still swaps in time with the voice */
const capWords: VoiceWord[] = (() => {
  const out: VoiceWord[] = [];
  for (let i = 0; i < W.length;) {
    const sw = LINE_SWAPS.find(([a]) => fr(W[i]) === a);
    if (!sw) { out.push(W[i++]); continue; }
    let j = i; while (j < W.length && fr(W[j]) <= sw[1]) j++;
    const s0 = W[i].s, s1 = W[j - 1].e, parts = sw[2].split(" "), d = (s1 - s0) / parts.length;
    parts.forEach((p, k) => out.push({ ...W[i], w: p, s: s0 + k * d, e: s0 + (k + 1) * d }));
    i = j;
  }
  return out;
})();
/** captioned everywhere (user 2026-11-13) */
const SUBS: [number, number][] = [[0, 99999]];
export const captionAt = captionsIn(buildCaptions(capWords), SUBS);
