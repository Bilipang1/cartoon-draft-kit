---
name: smooth-every-frame
description: "User wants every motion to change every frame (24-25 fps feel), never a pose snap between two frames"
metadata:
  type: feedback
---

Every move must animate frame by frame. No pose that jumps between two frames: a hand that lands on a handle, a run that becomes a sit, a stand that becomes a seat.

**Why:** On 2026-11-18 the user flagged Hank's hand jumping onto the crank and the sheriff snapping from his run into a sit ("animation should all be 25 fps not 1 or 2", "24-25fps motion frame by frame. Smoothly").

**How to apply:**
- Animate a hand reaching for a world point as a lerp of the world target (hip → point) over about 10 frames.
- When a mode changes (run → sit, walk → stand), hand over at a pose both modes share. The engine's chair-sit at chair 0 with seat = the build's leg length is standing. A march at phase 0 or .5 has both feet down; a run never does.
- Ramp `pull` along with the move.
- Check the change with a frame-by-frame strip from the live page before calling it done.

Related: [[thief-bell-short]].


Index note (moved from MEMORY.md 2026-12-01): every motion changes every frame (25 fps feel); hand over between run/stand/sit at a shared pose, never a snap
