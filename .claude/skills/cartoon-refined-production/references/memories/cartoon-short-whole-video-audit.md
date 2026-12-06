---
name: cartoon-short-whole-video-audit
description: "Before sending any cartoon video, audit every 5th frame of the RENDER and run the lens checker; pudding r1 was \"ugly as shit\" with dozens of issues"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 4e9a08ef-fe6b-4ee0-917c-a34b95280362
  modified: 2026-11-10T18:08:51.192Z
---

On 2026-11-10 the user called pudding whole-video r1 "ugly as shit, nothing passes". They cited walking, clipping, wrong
compositions and positions, empty spaces, weird camera moves, and fraction-of-a-second scenes. I had only checked about 50
half-size stills and one verifier sheet.

**Why:** chosen stills hid lens pass-throughs, headless bodies filling the frame, seconds of floor/wall/box mid-move,
a 1 s solid-blue dive, a cart moving by itself and a car driving through a parked car.

**How to apply:** before any delivery, build tiles of every 5th frame from the rendered mp4 and read all of them. Run
`scripts/pudding_lenscheck.mjs` (copy it for new shorts) before every render. Follow the PLAN_v3 rules:
- a card is at least 2.4 m from the lens unless the shot is a framed face
- the look target is always a subject
- no take is under 1.5 s
- the lens never comes within 1 m of a card

Related: [[cartoon-short-quality-gate]], [[pudding-short]].
