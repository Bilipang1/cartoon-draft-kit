// per-frame mouth openness 0-3 from the voice loudness (public/harald/voice.wav, 30 fps), for lip flaps on spoken lines
export const MOUTH = "0123221233233333333133333322023333203333233333333333333333222333332001002233333332210133333333333333332222333221111023331333332021323322333220033333222333321333221011033333333210023332333222333133333333322212111333322333333332333321002222333330133320023322233332122333200333222133332213321023333321101332233320232222223323332232000023123321123333332233322223322321100333301233322333333332231033320333320033332333322321000132233331233332320003333310133333321123320023333323333223332133331133333010333202332001333333330222332221123310011013333333333333311233333333223220233332233333200133333233323213333013333332223321000333333213333320133222233332211333333333323313333333333323222333333333213333333323322333022200232333300003330233321233333221023333333322333200330113333222333330233332233333233332222333332233213320013333322103333333333322333333333333333323333333333222233323303321233332223332113333333333210023333223332133333223333202322321123330133333323333322223332333222013331213333333310333333333333333333322333330002333333333322333332101222102310011333333222012333332333330023333323332002222233333333333333323332333333321111120003333233321132111222331222333100033233333333333333333222333332113323333332233332222203333333332220033333333322333213332103322201333320333233333333322333333333333333333332332333312222100333333323333330013322333312233323103333333321102333333211333332233333321010233330210333333332012332123320223333100333333333323333333322233310003333332333333333212223320321233330233321133332123333322012222222133322333333332223333333212333333233333333321333321032233322102213333333333232033332000333333333333333333332233332202323332101132033223333333211233233210333322200233323333300233100222233331011333332222202223333320033333333333333102333332033333233333332111013333333333332332200333333212332333333201233210121000";
export const mouthAt = (f: number) => Number(MOUTH[Math.max(0, Math.min(MOUTH.length - 1, f))] ?? 0);

import words from "../../../public/harald/words.json";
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
