---
name: world-true-scale
description: "blender-short worlds are built at real-life size against the measured people (doors, trenches, guns, carts); never shrunk to fit the cartoon, or it reads as a toy world"
metadata:
  type: feedback
---

Every place and prop is built at its real-world size, matched to the people as measured (not guessed). One scale for
everything: if a door is true size, the house is true size too.

**Why:** user 2026-11-30 on the peegun placeholder world: "accurate scale of the objects otherwise it will look like toy
world, if the doors are accurate size the house should also be world scaled not down size". My first pass made the
trench 1.1 m deep so the men's heads stuck out over it.

**How to apply:** measure the cast first (`films/peegun/shots/measure_people.py`: our men are 1.88 m to the helmet top,
eyes 1.55, hips 0.80: real bodies with big heads, so the world is at scale 1.0). Then take real dimensions (WW1 trench
~2.1 m to the parapet top, 0.6 m fire step, Vickers 1.16 m, cart wheels 1.4 m) and write the source numbers in the
place file. Only the people's own worn/hand props follow their drawn size (a dropped helmet = the helmet they wear).
Related: [[place-built-before-shots]], [[low-quality-checks]].


Index note (moved from MEMORY.md 2026-12-01): blender-short places + props at real-life size vs the measured people; one scale for all, no toy world
