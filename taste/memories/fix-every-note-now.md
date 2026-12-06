---
name: fix-every-note-now
description: "every fault the user names gets fixed in the current round; never park it in a later step"
metadata:
  type: feedback
---

User 2026-11-29: "the head turning does not turn the helmet, meaning you failed to address my issues". They had flagged
the helmet breaking the high view; I parked it for "step 4" even though hats3d.py already existed.

**Why:** a named note that comes back unfixed reads as ignored, whatever the plan order says.

**How to apply:** each note from the user is fixed (or shown failing with numbers) in the very next render; a plan order
never defers one. If something truly can't go in this round, ask first, don't decide alone. Related:
[[progressive-test-steps]], [[notes-round-no-loops]].
