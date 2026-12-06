---
name: speed-over-rounds
description: User is fed up with slow delivery (cannon took ~4 days); estimate times up front, re-render only changed frames, no extra rounds
metadata:
  type: feedback
---

2026-11-28 the user: "It's taking like 4 fucking days to create it. It's not optimal" and "Can't spend 10 hours on 84
frames"; they set hard deadlines ("before 10 or 11", "only the fixes done by 10:30").

**Why:** long renders and repeated fix rounds blocked a finished video for days.

**How to apply:** say per-frame time and total before any render and check the first frame's speed; render only
the frames a note touches; batch independent work in the background; run the film/checks scans once before sending
instead of another review round; when a fix would not fit the user's deadline, say so and leave it. Related:
[[blender-farm-render]], [[cannon-short]], [[notes-round-no-loops]].
