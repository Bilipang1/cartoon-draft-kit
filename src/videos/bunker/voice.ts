// The short's voice: the user's VO (public/bunker/voice.wav, 63.0 s) and its whisper word timings (public/bunker/words.json).
// Hitler never speaks (narrator only): no mouth data. No subtitles (CORE §7).
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";
import words from "../../../public/bunker/words.json";

export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words as VoiceWord[], "0");
const SUBS: [number, number][] = [];
export const captionAt = captionsIn(buildCaptions(words as VoiceWord[]), SUBS);
