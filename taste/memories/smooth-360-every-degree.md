---
name: smooth-360-every-degree
description: "360" means every degree at 30/60 fps; check people over the whole turn, never sample angles
metadata:
  type: feedback
---

When the user says a character "turns 360" they mean a smooth turn at 30 or 60 fps: every degree must flow, no one-frame flips. People in layouts turn with their 360 drawings (real headings), never all facing the lens.

**Why:** 2026-12-04 the user rejected a 4-angle check ("if you have skipped like frames that won't work for the 360").
**How to apply:** any change touching the drawn people gets the full sweep (blender-short/skill/assets/chars/turn_sweep.py + turn_sweep_measure.py, turn_all.py for the cast). Related: [[resource-pack]].
