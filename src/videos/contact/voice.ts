// The short's voice + subtitles. Replace `words` with this short's whisper word timings (public/<name>/words.json) and
// MOUTH with its per-frame loudness string (see catarmy/mouthData.ts); SUBS = key lines over wides only.
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";

const words: VoiceWord[] = []; // import words from "../../../public/<name>/words.json";
const MOUTH = "0";
export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words, MOUTH);
const SUBS: [number, number][] = [];
export const captionAt = captionsIn(buildCaptions(words), SUBS);
