---
name: cartoon-short-walk-color-r10
description: "Cat Army r10 user rules - rickclip3000 walk recipe, yellow-cast colour targets, no 3D cat models, real killing OK, whip + slow-mo arrow"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 258228b5-c1b6-4778-92c3-2e9b1b484ff2
  modified: 2026-11-04T11:52:45.570Z
---

On 2026-11-04 the user reviewed Cat Army r9. They said the walks, turns and bodies don't match the "rickclip3000 channel videos and the railroad one", that "everything just looks yellow", and that "nothing on your own is allowed": build exactly their notes plus the skill.

- **Which refs.** Refs 01 and 06 carry a Segment Zero watermark. Every other ref (02-05, 07-17) is rickclip3000, and the railroad video is ref 13.
- **Walk (ref 13 f450-550).**
  - The walker comes front or 3/4 toward a camera that backs away at his speed.
  - Thin stick legs bend at the knee, the swing foot kicks up behind, and the feet cross a little.
  - The pill body rocks ±3.5° per step and bobs about 4 %. The head lags 2 f.
  - Turns are smooth rotations (continuous `facing`), never 1-frame mirror pops.
  - Code: the toon.ts `bodyFront` walk branch (opts `yaw`, `stride`, `CYCLE_M` for phase from metres walked). In cast.ts, put() derives yaw and facing from the walk direction.
- **Laugh (ref 07 court, f170-200).** Held in first, then a burst. Whole bodies rock 13-17°, one doubles over, starts are staggered 2-5 f. See cast.ts `laughAct`.
- **Colour.** r9 measured 41 % yellow pixels; the refs average about 13 % yellow and 30 % blue. Desert ground goes terracotta or rose (like ref 13's orange-red), never lemon. Limestone stays neutral, and the delta gets green fields and blue canals. Golden sky needs blue-violet above the glow, or the whole frame turns peach. Measure the hue shares on stills before sending.
- **Cats.** The user asked for a free 3D cat model painted over. Then, seeing the poly.pizza options, they said "remove the cats they aren't good": keep the drawn 2D cats.
- **Violence.** The user wants the punishment shown for real, cartoon level: the mob beats the man with clubs, X eyes, dust. Arrows and whips are fine; a slow-mo projectile follows the sniper bullet grammar.

**Why:** the user rejected r9 shot by shot for exactly these points.

**How to apply:** for any walker, use the bodyFront gait with a backing lens. Check every frame grid for lens props (merlons, palms, awning poles, bows), empty mid-glide frames and pops. See [[cartoon-short-takes-not-shots]], [[cartoon-short-pacing-3d]], [[cartoon-short-quality-gate]].
