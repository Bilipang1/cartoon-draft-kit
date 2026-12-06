---
name: notes-round-no-loops
description: "Note rounds on a Blender short - at most 2 fix rounds per shot, then send the low-quality preview; the USER is the checker (no checker agents, no lead verdicts); collide.py step 2"
metadata:
  type: feedback
---

2026-12-01 (bazooka r1 notes, ~3 days on the round): user: "2 rounds max then send it and I will point out the changes
that's way better than you checking it ... I am the checker not you". Also OK'd collide.py at step 2 (`-- sNN 2`, every
2nd frame) and checks (collide/gates) run WITHOUT render_lock; renders with RENDER_LOCK_SLOTS=2.

**Why:** agents chased gate numbers through 4-7 rounds per shot (s10 hands, s12 strap); several rounds ended with no
render; a small fix should be 10-15 min, a new picture ~30 min incl. the user's pick.

2026-12-02 afternoon, user on s24/s25 sent with a "still off" list: "if you saw the offs already why no fix?" -> a
VISIBLE fault the agent/lead already named (overlap, big head in captions, empty frames, smoke over the subject, legs)
is fixed BEFORE sending, even past round 2; only taste calls go to the user as a list. Also look at the walk/legs
on every 2nd frame (bowed-knee shuffle walk got sent).

**How to apply:** per shot: fix round 1, round 2 only if round 1 broke something visible, then SEND the preview with any
leftover named in one line and wait for the user's notes. No checker agents, no "is it good" verdicts from me. Measure
staging (reach, marks, what the lens sees) in a dry run BEFORE building. Options -> stills sheet, never words only.
Older form (2026-11-26): one fix + one fresh check + one final fix. Fits [[verifier-two-rounds-max]], [[daily-output-target]].
