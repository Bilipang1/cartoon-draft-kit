// The short's voice: the user's VO (public/heist/voice.wav from "GTA VO.mov", 2026-11-18, 64.3 s, -15.3 LUFS), faster-whisper
// medium.en word timings (public/heist/words.json) and per-frame loudness (mouthData.ts). No subtitles (CORE §7).
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";
import words from "../../../public/heist/words.json";
import { MOUTH } from "./mouthData";

export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words as VoiceWord[], MOUTH);
const SUBS: [number, number][] = [];
export const captionAt = captionsIn(buildCaptions(words as VoiceWord[]), SUBS);
