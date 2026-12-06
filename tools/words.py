# Word timings for a short's voice-over: public/<name>/voice.wav -> public/<name>/words.json
# (the format the engine reads: [{"w", "s", "e"}]). First run downloads the Whisper model (~1.5 GB).
# usage: python tools/words.py <name>
import json, subprocess, sys
import numpy as np
from faster_whisper import WhisperModel

name = sys.argv[1] if len(sys.argv) > 1 else sys.exit("usage: python tools/words.py <name>")
wav = f"public/{name}/voice.wav"
# decoded by ffmpeg and handed over as numbers (faster-whisper's own file reader fails on some PCs)
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
                     check=True, capture_output=True).stdout
segs, _ = WhisperModel("medium.en", device="cpu", compute_type="int8").transcribe(
    np.frombuffer(raw, np.float32), word_timestamps=True)
words = [{"w": w.word.strip(), "s": round(float(w.start), 2), "e": round(float(w.end), 2)} for s in segs for w in s.words]
assert words, "no words heard: is voice.wav silent?"
json.dump(words, open(f"public/{name}/words.json", "w"))
print(f"{len(words)} words, {words[-1]['e']} s -> public/{name}/words.json")
print(" ".join(w["w"] for w in words))
