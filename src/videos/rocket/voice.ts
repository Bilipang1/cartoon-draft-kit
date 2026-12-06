// The short's voice: the user's VO (public/rocket/voice.wav from "Rocket VO.mp3", 2026-11-18, 55.2 s), faster-whisper word
// timings (public/rocket/words.json) and per-frame loudness (mouthData.ts). No subtitles (CORE §7).
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";
import words from "../../../public/rocket/words.json";
import { MOUTH } from "./mouthData";

export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words as VoiceWord[], MOUTH);
const SUBS: [number, number][] = [];
export const captionAt = captionsIn(buildCaptions(words as VoiceWord[]), SUBS);
