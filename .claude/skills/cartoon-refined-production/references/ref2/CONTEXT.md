# Ref2 study (2026-11-02): shared brief for every analysis agent

## Goal
The user wants our cartoon shorts to MOVE like these references: catch every small movement at 30 fps (camera,
transitions, acting, follow-through, effects, timing to the words). Earlier study (`../reports/motion.md`,
`../STYLE_BIBLE.md`) already measured camera speeds, walk cycles and basic blinks on a different 720p set. Read
`../reports/motion.md` sections 0, 2.1 and 3 first and do NOT re-measure what it already settled; go deeper on your
topic and say where these 17 agree or disagree with it.

## Material (private study only: never upload, publish or send any of it)
- Videos, 1080x1920, 30 fps: `.\Reference videos (2 channels)\`
  Numbering is `index.txt` here (01-17, alphabetical). Two channels: a 3D-world one (01, 02, 04, 05, 06, 07, 08, 09,
  11, 13, 14, 15 look 3D; check) and a flatter 2D one (12, 16, 17 and maybe others). Say which is which.
- 30 fps contact sheets: `sheets/NN/sMM.jpg`. Each sheet = 2 s = 60 frames, 10 columns x 6 rows, 108x192 per tile.
  Frame number = (MM-1)*60 + row*10 + col (row, col from 0).
- Word timings (faster-whisper medium.en): `words/NN.json` = {"words":[{"w","s","e"}]} in seconds. May still be
  generating; skip a file that is missing.
- Full-size frames: `ffmpeg -v error -ss <sec> -i <video> -frames:v 1 out.png`, or a run of frames:
  `ffmpeg -v error -ss <sec> -t <dur> -i <video> -vf "fps=30,scale=270:480,tile=8x4" -frames:v 1 out.jpg`.
  drawtext crashes on this machine (no fontconfig): never use it.
- Tools: python (numpy, scipy, PIL, librosa), ffmpeg/ffprobe. No pip installs, no downloads.
- Put scratch files only in `ref2/<your-topic>/` here.
- Captions are burned in at ~70 % height: ignore that band.

## Ours (for the gap)
- Latest short: `.\out\churchill\jack_churchill_final_2k.mp4`
  (1440x2560, 56 s). Code: `...\cartoon-short\src\videos\churchill\` (story.ts cameras/shots, cast.ts acting:
  JACK_ACT, spring, blinkK, gazeAt; toon.ts drawing). Do NOT edit or render anything there.
- Our stack: three.js inside Remotion; characters are 2D Canvas2D-drawn billboard cards in a 3D world.

## Deliverable
Your final message IS the report (the lead saves it). Numbers, not adjectives: frame counts, px/f, degrees, %
of height, with video+frame citations (e.g. 05 f62-81). Then a recipe our stack can implement (which file,
what values), and the top 5 changes ranked by impact. At most ~900 words.
