// Subtitles as in the reference: one word at a time, two or three when they fly past, hard swaps on the word onset.
// (moved from catarmy/captions.ts 2026-11-11; each story keeps its own SUBS windows)
import { FPS } from "./math";
import type { VoiceWord } from "./mouth";

export type Caption = { a: number; b: number; text: string };

/** words closer together than this share a caption: a single word on screen for under 0.27 s cannot be read */
const MIN_S = 0.27, MAX_CHARS = 16, MAX_WORDS = 3, HOLD_GAP = 0.6; // ref2: the last caption holds across short pauses

export const buildCaptions = (list: VoiceWord[]): Caption[] => {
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
/** captions shown only inside the story's frame windows (subtitles only over wides, never over a body) */
export const captionsIn = (caps: Caption[], windows: [number, number][]) => (f: number) =>
  windows.some(([a, b]) => f >= a && f < b) ? caps.find((c) => f >= c.a && f < c.b) : undefined;
