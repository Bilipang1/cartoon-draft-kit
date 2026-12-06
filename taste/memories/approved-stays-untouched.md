---
name: approved-stays-untouched
description: "an approved shot/take (e.g. cannon hook take 11) is never changed in a notes round unless the user's note names it; restore it if a round broke it"
metadata:
  type: feedback
---

Cannon r8 cut the APPROVED hook (take 11, 58 deg swing) to a 30 deg pipe as a side fix; the user on r9: "I didn't even say
anything about the hook and it changed it completely while it was already fine". My r10 brief then told a fixer to
redesign it again (side, direction, camera) from one note.

CORRECTION: the hook the user meant is NOT take 11 but the s01 before the r8 side change (out/s01_before_r8.py, cannon on screen left, r7/r8 renders). Their actual notes on it were only: the legs glide a little, the jump-down shake is weird. "Fixing" = fix
exactly those faults on the approved take, never rebuild the take.

**Why:** an approved piece is the user's decision; every unasked change to it costs a round and their trust.

**How to apply:** in every brief, list approved shots as LOCKED (no act, timing or camera change). A note on an approved
shot = first compare with the approved clip and restore it; change only what the note names. Fixers and checkers get
fresh contexts with one clear brief, no mixed instructions. Related: [[cannon-short]], [[only-act-when-asked]].

2026-12-02 bazooka polish dressed a STALE hook: out/s01-s03.blend were an old take while the approved hook lived only in
out/s91.blend (a one-take script saves under its own number). Before any polish/final render, check each out/sNN.blend's date
and frame range against the approved mp4 cut; rebuild stale ones from the approved take, never dress them.
