---
name: cartoon-short-zfight-motion
description: Cartoon short checks the user caught on Cat Army: coplanar tops z-fight (ground flicker), sliding static poses, fly-through glides
metadata:
  type: feedback
---

2026-11-04 the user flagged "flickering of ground, lighting issues, framing, inaccurate character animation, elements on top of each other" on the Cat Army final.
- **Ground flicker** was z-fighting: the wall body top and the walkway slab top were both at WALL_H. Never let two top faces share a height. The free check is the second difference of the ground-band mean per frame (spikes above ~8 = flicker).
- **Movement errors** came from static poses translated across the ground (push pose 11 m in 2 s, a dragged crowd). Every moving card needs a step cycle driven by distance (phase = metres / 1.12).
- **Background crowds** must be frozen (skill ref2 rule). Far blinks and breathing read as shimmer.
- **Glides** between two far-apart keys fly through props: use a cut within one place.
- **Low sun** (el 14) behind a 10 m wall shades the whole field mauve. Use el ~30 for daytime golden.

**Why:** the Opus verifier on still sheets had missed all of these. The user saw them in playback.

**How to apply:** before delivery, run the flicker metric, look for sliding (moving cards without a phase), and run an Opus HIGH audit on every-5th-frame grids of the whole video, not just sbs stills. See [[cartoon-short-quality-gate]], [[verifier-not-max-effort]].
