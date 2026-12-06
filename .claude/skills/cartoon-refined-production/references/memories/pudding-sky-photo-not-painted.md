---
name: pudding-sky-photo-not-painted
description: Pudding short keeps the HDRI photo sky; the painted gradient + cartoon cloud-card sky was rejected
metadata:
  node_type: memory
  type: feedback
  originSessionId: f75b92a1-7a4a-44b3-af64-d8eb7706338f
  modified: 2026-11-10T09:13:29.493Z
---

Pudding world (src/videos/pudding): keep the user's HDRI photo sky. On 2026-11-10 I swapped it for the engine's painted
LOOK.day gradient + harald `cloudHD` cloud cards (r12) and the user said "revert the sky it looks bad". Reverted via
`PAINTED_SKY = false` in World.tsx.

**Why:** the user judged the painted gradient + flat cloud cards worse than the photo sky, even though I had argued the
photo sky was the main style mismatch.

**How to apply:** don't propose the painted-gradient/cloud-card sky again for this world. Sky/scene matching work that
was kept: r9 (sun turned to the photo's sun, big ground field, fog = saturated horizon), r10 (sky-driven shadow fill +
ground bounce), r11 (slate asphalt, neutral concrete). Related: [[cartoon-short-real-world-refs]].
