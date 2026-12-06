// Lip sync from a short's own voice (moved from catarmy/mouthData.ts 2026-11-11): makeMouth(words, MOUTH) where words =
// whisper word timings [{ w, s, e }] and MOUTH = per-frame loudness 0-3 at 30 fps (one character per frame).
export type VoiceWord = { w: string; s: number; e: number };
type W2 = { a: number; b: number; lip: boolean; v: string[]; stress: boolean; end: boolean; hiss: boolean };
export const makeMouth = (words: VoiceWord[], MOUTH: string) => {
  const mouthAt = (f: number) => Number(MOUTH[Math.max(0, Math.min(MOUTH.length - 1, f))] ?? 0);
  const SPANS = words.map((x) => ({ a: Math.round(x.s * 30) - 1, b: Math.round(x.e * 30), lip: /^[mbp]/i.test(x.w) }));
  /** a character speaking the quoted words between frames a and b: flaps only inside each word (ref2: swaps lead the
   *  sound by ~1 f, mouth shut between words), lips pressed on the first frame of an m / b / p word; outside a..b undefined */
  const sayAt = (f: number, a: number, b: number) => {
    if (f < a || f >= b) return undefined;
    const w = SPANS.find((s) => f >= s.a && f < s.b);
    return !w || (w.lip && f === w.a) ? 0 : Math.max(1, mouthAt(f + 1));
  };
  // ---- motion study r2 (2026-11-05, out/motion/MOTION_STUDY.md "Talking"): visemes held 2-4 f, shut between words ----
  const WORDS2: W2[] = words.map((x) => {
    const a = Math.round(x.s * 30) - 1, b = Math.round(x.e * 30);
    return { a, b, lip: /^[mbp]/i.test(x.w), v: x.w.toLowerCase().match(/[aeiouy]+/g) ?? ["a"], stress: b - a >= 7, end: /[,.?!]$/.test(x.w), hiss: /[szct]/i.test(x.w) };
  });
  /** the shape for one vowel group: 4 round (o, u, oo, ou, w-ish), 5 teeth band (e / ee / i in a hissy word), else open by loudness */
  const shapeOf = (g: string, w: W2, loud: number) =>
    /^(o|u|oo|ou|ow|ue)/.test(g) && !/^(ou?gh)/.test(g) ? 4 : /^(ee|e|i|ea|ie|y)$/.test(g) && w.hiss ? 5 : g.includes("a") ? Math.max(2, Math.min(3, loud)) : Math.max(1, Math.min(2, loud));
  /** a character speaking the words between voice frames a and b: each word's vowel groups get equal slots (>= 2 f), each
   *  slot holds one shape, a 1-frame small in-between joins two shapes in a slot of 4+ f, lips pressed on m / b / p, shut
   *  (0) between words. Returns undefined outside a..b. */
  const visemeAt = (f: number, a: number, b: number) => {
    if (f < a || f >= b) return undefined;
    const w = WORDS2.find((x) => f >= x.a && f < x.b);
    if (!w) return 0;
    if (w.lip && f < w.a + 1) return 0;
    const n = w.v.length, len = Math.max(1, w.b - w.a - (w.lip ? 1 : 0)), slot = Math.max(2, Math.floor(len / n));
    const g = f - w.a - (w.lip ? 1 : 0), i = Math.min(n - 1, Math.floor(g / slot)), inSlot = g - i * slot;
    if (slot >= 4 && i < n - 1 && inSlot === slot - 1) return 1;
    return shapeOf(w.v[i], w, mouthAt(w.a + i * slot + 1));
  };
  /** the words of a spoken line (voice frames): onsets, ends, stressed (>= 7 f), phrase ends (punctuation) */
  const lineWords = (a: number, b: number) => WORDS2.filter((x) => x.a >= a - 1 && x.a < b);
  return { mouthAt, sayAt, visemeAt, lineWords };
};
export type Mouth = ReturnType<typeof makeMouth>;
