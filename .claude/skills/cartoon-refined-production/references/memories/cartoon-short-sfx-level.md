---
name: cartoon-short-sfx-level
description: Cartoon short sound default since Cat Army: SFX only at -18..-20 dB peaks, user adds music; subtitles only on wides
metadata:
  type: feedback
---

On Cat Army (2026-11-03) the user said they add the music themselves and asked for SFX "at like -18 to -20 dB". It was read as SFX bus peaks at -19 dBFS, voice -15.3 LUFS, no music (`audio/catarmy_sound.py`, SFX_PEAK_DB). They also said subtitles aren't needed in every scene; they were kept only on wide shots (`NO_SUBS` in captions.ts).

**Why:** they choose the music, and earlier SFX levels were too loud for them (see [[cartoon-short-audio-subs]]).

**How to apply:** for the next short, start from catarmy_sound.py levels (no music bed), and confirm once. Lip sync: use `sayAt()` (mouthData.ts) so mouths move only inside the speaker's quoted words. See [[cartoon-short-acting]].
