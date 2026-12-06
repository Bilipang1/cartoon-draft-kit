---
name: progressive-test-steps
description: "fix rounds go one step at a time in a fixed order, each with its own test render on the SAME test bed (before | after), never random"
metadata:
  type: feedback
---

User 2026-11-29: "fix things and faults and do test renders for each thing separately but should be progressive and not random".

User also: each step needs a VIDEO, "360p render" (360x640 vertical, before|after side by side), not only stills. "Non polished btw" = step test renders are ROUGH (quick EEVEE preview, no Cycles/world/look).

**Why:** parallel scattered tests on different scenes made progress hard to judge.

**How to apply:** write the step order first (blender-short/films/_iktest/PROGRESS.md), one step at a time; every step renders the
same test bed (matrix.py, 9 lenses) + the same checker numbers, sheet = before | after for that step; the next step starts
from the previous one's result. Current order: 1 feet/walks (moves.py), 2 hands (ik.py), 3 real 3D head + body, 4 hats on it,
5 camera + look on s14, 6 everything together. Related: [[hands-ik-reach]], [[speed-over-rounds]].
Step 1 notes from the user's video 2026-11-29: hands snap into place on turns; the LEFT arm usually rests bent outward;
leg tops bob up and down against the body (looks disconnected); high view broken by the drawn helmet (step 4); collision
check off is OK for now; walk fine but can be better. Test camera must be close enough that legs/hands read at 360p.
Step 1 r5 note 2026-11-29: facing AWAY, the arm/hand still draws in FRONT of the body/head (pilot from behind): arm layer order must follow the facing; near/far arm correct for the facing.
