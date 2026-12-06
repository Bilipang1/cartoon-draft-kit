---
name: blocking-must-be-final-quality
description: "Blender shorts - collisions, hands, motion quality must be perfect at blocking; the polish pass only does the look"
metadata:
  type: feedback
---

At the blocking stage (shots on the timeline), collisions, hand animation (hands on what they hold, no floating fists,
no arms through bodies), pops and overall motion quality must be FINISHED, not left for later. The later polish pass
only changes the look (surfaces, light, air), never these.

**Why:** user 2026-12-03 on pee-gun chunk 1: "keep in mind of collisions hand animations like overall quality. In the
polish section we only work on the look not on this things. So this things need to be perfect."

**How to apply:** every shot built or re-keyed gets, before it is shown: a collision check (films/bazooka/collide.py
style: people vs props/set/each other, in-frame only), the held-hand gap check (ik.gap_px / hand_world vs the prop,
no gap over 2 cm), a pop scan of joints on screen, and motion_lint on the shot file. Fix what they find in the scene
before sending a strip. Related: [[lead-looks-at-every-frame]], [[trained-tools-only-lint]], [[camera-acting-improve-always]].
