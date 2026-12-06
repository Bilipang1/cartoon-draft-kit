---
name: final-render-transparent-bounces
description: Never lower transparent_max_bounces for a final render; 8 (even 32) turned layered puffs and near foliage pure black
metadata:
  type: feedback
---

2026-12-03 bazooka final: my speed cut set transparent_max_bounces 8 -> layered exhaust puffs and near nature-pack bushes
rendered as PURE black holes (s04, s03); 32 still left one puff black; 128 clean (bazooka/final_cut.py). Cutting light bounces
(2/1) was safe and was the real speed win. Also: two scripts that both run join.py at the same moment wrote a broken
FINAL (155 of 1692 frames); only one join, after every lane.

**Why:** the user is the last checker otherwise; a black blob in the final is a re-render at night.

**How to apply:** keep transparent bounces >= 128 in any final; black_scan every clip as it packs; one join step only.
Related: [[render-estimate-under-load]], [[blender-farm-render]].
