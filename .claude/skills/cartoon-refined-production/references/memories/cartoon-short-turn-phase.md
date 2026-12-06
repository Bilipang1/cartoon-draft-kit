---
name: cartoon-short-turn-phase
description: "Card turns must be phase-locked to the camera: every body part driven by one turn angle, approved r12e 2026-11-05"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 723b603e-ab25-42ef-a110-ead6dbce451f
  modified: 2026-11-05T08:10:24.646Z
---

When the lens orbits a 2D card character, every drawn part (face, hair, jaw, pupils, buttons, legs, feet, arms, hat
detail) must move from ONE turn angle as R sin(turn + longitude), and camera elevation from one projection matched to
world.ts' card lean. Parts that saturate or hold at different angles read as "the camera and the elements don't have the
same phase". Approved by the user on the r12e benchmark (src/videos/motion, notes in out/motion/MOTION_STUDY.md round 12e).

**Why:** r12d drove the body by a clamped `facing` (done at 13/42/53/90 deg, flipped behind him) while the face used the
true angle; the user found it weird.
**How to apply:** any new turn, orbit or crane work in a cartoon short: no clamped ramps per part, no holds (walker heads
use a smooth a - 36 sin^2 a), layer swaps faded by depth. Never put a `//` comment inside a one-line options literal: it
silently drops the keys after it. Related: [[cartoon-short-takes-not-shots]], [[cartoon-short-one-move-per-scene]].
