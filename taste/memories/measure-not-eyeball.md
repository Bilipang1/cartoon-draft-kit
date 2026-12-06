---
name: measure-not-eyeball
description: Never flip a sign or claim a fix from a shrunk picture; print the projected positions / angles first, and test with the camera placed before people are built
metadata:
  type: feedback
---

Before changing a direction (a sign, a turn) or saying something is fixed, MEASURE it: print the screen x/y of head,
hip, knee, ankle (world_to_camera_view) or the angle between two directions, on the exact frame. Judge pictures only at
full size or 3x zoom, never from a shrunk sheet. Test beds place the camera BEFORE building people (cards face the
active camera; finish() makes IK aims as world points; moving the lens after the build makes them stale).

**Why:** bazooka legs, 2026-12-01: from shrunk crops I called legs fine that had no highlight and a heavy outline; I
flipped the boot direction and then the crouch lean on a misread picture, both wrong; a boot check compared the boot
with its own driver and passed mirrored boots. The user had to catch each one ("why is he bent backwards?") and was
furious: "nothing is fixed yet in the video".

**How to apply:** every check compares against an independent truth (the bones, the camera), never against the code's
own setting. Related: [[lead-looks-at-every-frame]], [[camcheck-is-not-a-check]], [[task-tickets-for-agents]].


Index note (moved from MEMORY.md 2026-12-01): print projected positions/angles before flipping a sign or claiming a fix; camera placed before people in tests
