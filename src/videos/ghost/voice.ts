// The short's voice + subtitles: the user's VO (public/ghost/voice.wav, 2026-11-15), faster-whisper word timings
// (public/ghost/words.json, 4 stacked onsets hand-split) and per-frame loudness (mouthData.ts). No subtitles (CORE §7).
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";
import words from "../../../public/ghost/words.json";
import { MOUTH } from "./mouthData";

export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words as VoiceWord[], MOUTH);
const SUBS: [number, number][] = [];
export const captionAt = captionsIn(buildCaptions(words as VoiceWord[]), SUBS);
