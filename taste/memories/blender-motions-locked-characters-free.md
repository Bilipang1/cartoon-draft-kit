---
name: blender-motions-locked-characters-free
description: blender-short - the motions and the math behind them are locked; how a character looks may be changed freely
metadata:
  type: feedback
---

In `blender-short/`, the motions and the math behind them must not be changed; the characters themselves (outfits, hats, hair, colours, body shapes) may be changed.

User, 2026-11-22, after seeing three reference characters rebuilt beside their frames plus a turn sheet and a moving clip: "Characters can be changed but not the motions and the math behind it and that's what matters. And the animation is decent so it's okay."

**Why:** the motion pack (`skill/characters/motions.py`, the skeleton, the timing numbers) is what the user judges the work by and it took many rejected rounds to reach "decent". A character's look is cheap to redo.

**How to apply:** add or change a character through outfit tables and drawing options in `cast.py` / `toon_bl.py` with defaults that leave existing people as they are. Do not edit `motions.py`, the skeleton, or motion timing unless the user asks by name; a fault seen in a motion (for example the sit has no seat) is reported, not fixed. My reading, not the user's words: this also covers the turn code inside `cast.get()`. Related: [[blender-only-hook-test]], [[blender-method-is-the-tutorial]], [[only-act-when-asked]].

2026-11-26 the user allowed ONE more motions.py change: "update the motion py ... only for the section you mentioned and
then like lock it again" = walk()'s leg angle read from the lens once at the walk's start (feet slide when the lens moves).
After it: locked again (file set read-only). Any other motion fault is still reported, not fixed.
