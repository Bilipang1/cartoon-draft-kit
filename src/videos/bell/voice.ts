// The short's voice: the user's VO (Downloads/Sheriff VO.mp3 -> public/bell/voice.wav, 2026-11-16), faster-whisper word
// timings (public/bell/words.json) and per-frame loudness (mouthData.ts). No subtitles (CORE §7).
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";
import words from "../../../public/bell/words.json";
import { MOUTH } from "./mouthData";

export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words as VoiceWord[], MOUTH);
const SUBS: [number, number][] = [];
export const captionAt = captionsIn(buildCaptions(words as VoiceWord[]), SUBS);
