// Subtitles as in the reference: one word at a time, two or three when they fly past, hard swaps on the word onset.
import words from "../../../public/weinsberg/words.json";
import { FPS } from "./story";

export type Caption = { a: number; b: number; text: string };
type Word = { w: string; s: number; e: number };

/** words closer together than this share a caption: a single word on screen for under 0.27 s cannot be read */
const MIN_S = 0.27, MAX_CHARS = 16, MAX_WORDS = 3, HOLD_GAP = 0.6; // ref2: the last caption holds across short pauses

export const buildCaptions = (list: Word[]): Caption[] => {
  const out: Caption[] = [];
  for (let i = 0; i < list.length;) {
    let j = i + 1, text = list[i].w;
    while (j < list.length && j - i < MAX_WORDS && !/[,.?!]$/.test(list[j - 1].w) && list[j].s - list[i].s < MIN_S && text.length + 1 + list[j].w.length <= MAX_CHARS) text += " " + list[j++].w;
    const last = list[j - 1], next = list[j];
    // holds until the next caption, except across a real pause in the voice
    const end = !next ? last.e + 0.3 : next.s - last.e > HOLD_GAP ? last.e + 0.15 : next.s;
    out.push({ a: Math.round(list[i].s * FPS), b: Math.round(end * FPS), text });
    i = j;
  }
  return out;
};

export const CAPTIONS = buildCaptions(words as Word[]);
/** subtitles only over wides (user 2026-11-03: "not necessary every scene"; never over a face or a body in the caption
 *  band; r14 user: none over the gate). Takes are continuous now, so the wide stretches are frame ranges, not shot ids. */
// r8 (user asked): the hall group, the camp crane, the road wide, the night crane, the ending pull-back
const SUBS: [number, number][] = [[28, 118], [468, 492], [904, 938], [1308, 1336]];
export const captionAt = (f: number) => (SUBS.some(([a, b]) => f >= a && f < b) ? CAPTIONS.find((c) => f >= c.a && f < c.b) : undefined);
