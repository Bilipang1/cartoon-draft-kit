// per-frame mouth openness 0-3 from the voice loudness (public/pudding/voice.wav, 30 fps), for lip flaps on spoken lines
export const MOUTH = "01233322333333332022333233332133333211333211133233331233332222233222233322223333331011333222221122332211232111332333333322223322111211222221222333332221033323222122133203332113311123320133332333332221112222233322111330332133333333333313311113323333212333212221223222213332221112233221222223323333123333333333332100111122322233331112322233222102333333322132333333211012232310111332222332223333221112333323322221122222233333323333222221222113331233223211233221121121113331123322111133233333333333323333223333311233312223333311233321032101132333311333223333323222233323333333333222322233322332223333223333222233322223323332333210023333331111221222223333333333233333222222322232223333333333121233333332222233333311323323212321111110222222123233332333332233332211321123212211112333333222211123112323232333221333322112223331233211332121133211132221120333332221123333223222332211233223333333333223332133333333333221222233322333333113333333323222222233332212333332112332333333322112312233321333332221233321231133220133322223333333322332233333233221123333332332321113333222221333332222221222211333333211132333333323322333333321233333333322333333332333333233333333333332123333333333333333233333333331111111111133223323332221123333333223321113223333233333333333232222322321123331322222233333322222222222333223332333333333322221212232222222220111123332222322223221211112222232222211233333233321132111111123333333332333323332332211111123333221133332233322232333212212122111331212321223333211232111332211133221111111222232322223332122222233322222221223222323332233323333333322322233323212233223322123211232133311132111123333333233331223333333332233222223323232111132233332333212333333333211232111122332133232333333222123333333321123332222232222123333211133333323321111122223220012333311322322333333333322321113323333233223333333311123312312213201233333333333333233333333233223333333213333221";
export const mouthAt = (f: number) => Number(MOUTH[Math.max(0, Math.min(MOUTH.length - 1, f))] ?? 0);

import words from "../../../public/pudding/words.json";
const SPANS = (words as { w: string; s: number; e: number }[]).map((x) => ({ a: Math.round(x.s * 30) - 1, b: Math.round(x.e * 30), lip: /^[mbp]/i.test(x.w) }));
/** a character speaking the quoted words between frames a and b: flaps only inside each word (ref2: swaps lead the
 *  sound by ~1 f, mouth shut between words), lips pressed on the first frame of an m / b / p word; outside a..b undefined */
export const sayAt = (f: number, a: number, b: number) => {
  if (f < a || f >= b) return undefined;
  const w = SPANS.find((s) => f >= s.a && f < s.b);
  return !w || (w.lip && f === w.a) ? 0 : Math.max(1, mouthAt(f + 1));
};

// ---- motion study r2 (2026-11-05, out/motion/MOTION_STUDY.md "Talking"): visemes held 2-4 f, shut between words ----
type W2 = { a: number; b: number; lip: boolean; v: string[]; stress: boolean; end: boolean; hiss: boolean };
const WORDS2: W2[] = (words as { w: string; s: number; e: number }[]).map((x) => {
  const a = Math.round(x.s * 30) - 1, b = Math.round(x.e * 30);
  return { a, b, lip: /^[mbp]/i.test(x.w), v: x.w.toLowerCase().match(/[aeiouy]+/g) ?? ["a"], stress: b - a >= 7, end: /[,.?!]$/.test(x.w), hiss: /[szct]/i.test(x.w) };
});
/** the shape for one vowel group: 4 round (o, u, oo, ou, w-ish), 5 teeth band (e / ee / i in a hissy word), else open by loudness */
const shapeOf = (g: string, w: W2, loud: number) =>
  /^(o|u|oo|ou|ow|ue)/.test(g) && !/^(ou?gh)/.test(g) ? 4 : /^(ee|e|i|ea|ie|y)$/.test(g) && w.hiss ? 5 : g.includes("a") ? Math.max(2, Math.min(3, loud)) : Math.max(1, Math.min(2, loud));
/** a character speaking the words between voice frames a and b: each word's vowel groups get equal slots (>= 2 f), each
 *  slot holds one shape, a 1-frame small in-between joins two shapes in a slot of 4+ f, lips pressed on m / b / p, shut
 *  (0) between words. Returns undefined outside a..b. */
export const visemeAt = (f: number, a: number, b: number) => {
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
export const lineWords = (a: number, b: number) => WORDS2.filter((x) => x.a >= a - 1 && x.a < b);
