---
name: dress-whole-take
description: "Shots cut from one camera take must be world-dressed from the whole take's frame range, or the sun/sky jump at the cut"
metadata:
  type: feedback
---

2026-12-03 bazooka final, user: "background changes, 1 frame good next something else, especially the sky and shadows".
The world pass (world.py dress) places the sun, sky and near/far paint from the lens over the shot's frame range; s01-s03
(one hook take) and s04-s05 were dressed per piece -> the sun and shadows flipped mid-take. Also: part re-renders without a
seeded random gave other clouds/props than their neighbours; and s20's opening had been staged on a stand-in floor (sand,
checker, fireball stand-in) -> replaced by a dissolve from s19.

**Why:** the user sees every seam; a lighting jump inside one camera move reads as a glitch.

**How to apply:** final_blend.py DRESS_RANGE=<take range> for every piece of one take; random.seed per shot (already in
final_blend); never stitch a shot from separate dress runs. Before a final, look at the last|first frame of every join
(a joins sheet) for the same scene with a different world. Related: [[final-render-transparent-bounces]], [[render-estimate-under-load]].

Also the SUN: outdoor_time aims it from each shot's own mid-frame lens, so consecutive same-place shots got suns up to 150 deg
apart (s03|s04 "hear their engines", the crew run s09|s10|s11). world.py SUN_TO="x,y,z" locks one sun across such joins;
compute every shot's sun first and lock the continuing / same-framing joins before the final.
