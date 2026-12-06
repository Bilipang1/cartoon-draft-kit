// The user's VO (public/peegun/voice.wav = blender-short/films/peegun/voice.wav, 59.5 s) + its word timings. No subtitles.
import { makeMouth, VoiceWord } from "../../engine/mouth";
import { buildCaptions, captionsIn } from "../../engine/captions";
import words from "../../../public/peegun/words.json";

export const { mouthAt, sayAt, visemeAt, lineWords } = makeMouth(words as VoiceWord[], "0");
export const captionAt = captionsIn(buildCaptions(words as VoiceWord[]), []);
