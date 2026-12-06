---
name: no-dolly-zoom
description: "User rejected the dolly zoom (bazooka hook r3): reads as objects moving/morphing, not a camera move"
metadata:
  type: feedback
---

No dolly zoom (fov change while the lens travels) and no size/scale keys on world objects to "help" a shot read.

**Why:** user 2026-11-30 on the bazooka hook: "it felt like instead of the camera you are making the objects move and morph."

**How to apply:** one fixed fov per shot, one plain camera move ([[camera-move-needs-intent]]); far things that must read get one fixed cheat size or dust plumes, never animated scale. Related: [[plan-camera-acting-are-one]].
