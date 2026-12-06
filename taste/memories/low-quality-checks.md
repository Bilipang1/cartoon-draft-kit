---
name: low-quality-checks
description: "every check render (stills, lens tests, test clips) runs at low quality; full size only when the user asks"
metadata:
  type: feedback
---

Stills, lens tests and check clips render at low quality only (about a third of the size, 8 passes, EEVEE, the
blocked stand-ins). Higher quality only on the user's ask.

**Why:** user 2026-11-30 on peegun: "render stills or checks to be done only on low q as well".

**How to apply:** set the low settings in the test mode of every shot file. Related: [[speed-over-rounds]], [[place-built-before-shots]].
