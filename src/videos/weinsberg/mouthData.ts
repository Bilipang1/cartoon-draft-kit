// per-frame mouth openness 0-3 from the voice loudness (public/egyptcat/voice.wav, 30 fps), for lip flaps on spoken lines
export const MOUTH = "00231011333333333331001232223332213333233332012322110002331113332210000112333233233311023221100003311133333212333333332103333321113333321233222101210001332223321001113323310232233123321133332233313333333333323313322011233323210123333331232112233011133210023332111110121101332011103322233332001002222200233213333211111333311100022001333222331013321221103333211101233201233223333323333211110233321133333321333101332233333331133332133331221011110000111123333100333221023222222202333333311333211023311212233311111123333333233322202333223232232222210022110002331332222320110333333333330123332010013333211112112333322013310222222210222222222222210121103333333113333323310333333333221000123331033332133333332111333333201332110012332123333333333333333332222122222212101221000110122322300113333333333332011233201133220112223333333101323200233212333332211133321112333110123210001112233333333310121111123333333222211210333333311333111321133221112221123211000133333333332333331012333320112333223221233111333333333322110123321001111220023333333332333333331133333333333333322211112121003333333333202311332333333313111113210001333323333223321133333333210133222100013321110133333111331000233311111002211211112333233323333333333101333322110332100233333333331112321221332233320023333233233321332310133332101133322101333222233332122111333212331111332133333333332233333321111333201123333332223223112333321013211111333333333221100233113333223310011132211033321033333322123103310133333331333323311233111333011111110001321023333003323333333332210112111000233320022333233310113222332223322123322221333333221001232001113223332211001123322221123210023321012332333222233322333333333333223221012111112110000112223320032233223333333312322102321232101023323333333333312221000133100033333322333211112102333333322322001122223322210010000";
export const mouthAt = (f: number) => Number(MOUTH[Math.max(0, Math.min(MOUTH.length - 1, f))] ?? 0);

import words from "../../../public/weinsberg/words.json";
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
