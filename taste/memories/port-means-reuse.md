---
name: port-means-reuse
description: "'do it in Blender / another engine' = PORT our existing characters, acting, camera, look onto it; never redraw them from scratch"
metadata:
  type: feedback
---

2026-11-21, Caesar hook "made inside Blender": I rebuilt the characters, acting and props from scratch in Blender and
the user said "how is it so shit?" then "if I say port things on a different engine do you build everything from
scratch or just use the different engine?"

**Why:** weeks of approved work (engine drawings, expressions, arm solver, blinks, camera recipes, look record) live in
our code; a fresh rebuild throws all of it away and lands back at a crude first draft.

**How to apply:** when the user moves work to another engine or tool, carry the existing pieces over and run them there
(the engine's `toon.ts` is pure canvas 2D: it runs headless outside three.js, see [[blender-only-hook-test]]). Rebuild only
what cannot move, and say which. Also: our people have no neck, so `headUp` is only an accent (a few %); a chin lift or
look-up is `pitch` (user: "why is the neck not connected?").


Index note (moved from MEMORY.md 2026-12-01): moving to Blender/another engine = port our drawings/acting/camera, never redraw; chin lift = pitch, not headUp
