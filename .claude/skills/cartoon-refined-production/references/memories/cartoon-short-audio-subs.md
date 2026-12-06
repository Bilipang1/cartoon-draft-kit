---
name: cartoon-short-audio-subs
description: "Cartoon short audio and subtitle preferences: user supplies music, SFX low, subtitles like the reference (overrides the skill's no-captions rule)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 269af939-037e-4d6c-a94a-0d1cb189390b
  modified: 2026-11-02T20:25:13.057Z
---

On the Churchill short (2026-11-02) the user supplied their own music and asked for subtitles like the reference. This overrides the cartoon-3d-short skill's "no captions" rule for this short; ask before assuming it for a new one.

They asked for SFX "around -15" and music "around -21 to -25" without naming a unit. Read as SFX peaks at -15 dBFS and music at -23 LUFS, voice -15.3 LUFS, but -23 LUFS was still too loud: they asked for 10 dB less, so music is now -33 LUFS, about 18 LU under the voice. Start music there next time. Constants are at the top of `audio/churchill_sound.py`.

**Why:** they found SFX too loud and want their own music choice.

2026-11-03, sniper short: user said reuse the Churchill music track, Churchill loudness and Churchill subtitles. Treat these as the defaults for later shorts too, but confirm once.

2026-11-03 sniper: subtitles must never sit over a character; "we don't need subtitles everywhere". Switch them off per shot where a body fills the caption band (`NO_SUBS` in captions.ts) and size them smaller (80 px at 1080).

**How to apply:** don't compose music unless asked. Subtitle style lives in `src/videos/churchill/Bridge.tsx` and `captions.ts`: Arial Rounded loaded from a file, white with black outline, at 70 % of the height, 1-3 words. See [[cartoon-short-acting]].
