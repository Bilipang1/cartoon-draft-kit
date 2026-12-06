---
name: place-built-before-shots
description: "blender-short: the film's whole place is built as placeholder stand-ins in places.py BEFORE any shot/hook is staged; shots never build their own bits of world"
metadata:
  type: feedback
---

Before staging any shot (hook takes included), build the film's place whole as true-size placeholder stand-ins in
`films/<name>/places.py` (`def <place>()`: every wall, step, bank, traverse, prop spot from the map), and every shot file
calls `place(...)`. Unpolished is fine; missing is not.

**Why:** peegun hook takes 1-12 (2026-11-30) each built a few sandbags inside the hook file while `places.py front()` still
raised NotImplementedError. User: "the world even though un polished should be built already with placeholders and you
are missing that part". Compositions made in a half-built world fail (nothing to frame within, no real hiding places).

**How to apply:** skill step 4.1 comes first, for the whole map, before any lens test. Related: [[plan-camera-acting-are-one]], [[low-quality-checks]].
