---
name: daylight-look-test
description: "Daylight relight of OUR Harald road take (cartoon-short/out/look_day), shown 2026-11-21, awaiting verdict; what the Cart ref does in daylight"
metadata:
  type: project
---

After the tent test (see [[tent-look-test]]) the user said the characters were right and asked to "test on one of our
own now and outside day time". Picked the Harald road take (`cartoon-short/out/blender_test/harald_benchmark.blend`,
frames 876-1121), whose 2026-11-14 verdict was "everything fine EXCEPT THE LIGHTING". The original file is untouched;
the relit copy is `out/look_day/final/harald_day.blend`; scripts `out/look_day/ld_light.py` + `ld_comp.py`; results
`out/look_day/final/OLD_NEW_canopy.jpg`, `OLD_NEW_sky.jpg`, `REF_vs_OURS.jpg`. **AWAITING the user's verdict.**

What was wrong in the old file (read from it): sun angle 1.1 deg (knife-edge shadows), sun strength 6.5 and orange, the
sky x violet at 0.75 (a dull navy sky, bleached orange road).
What the Cart ref does in daylight (measured): shade is about 0.6 of sun, shadow edges are wide and soft, the sky is a
bright saturated blue with painted clouds, far hills go lighter, grass stays clearly green in shade.
What I set (my choice, not yet approved): sun 3.4 warm-white `#ffe7c4` with a 9 deg soft edge; the HDRI sky as the
fill at 0.7; a separate brighter, more saturated sky for the camera only (x3.7, sat 1.35, Light Path Is Camera Ray);
Standard view, exposure -1.1; Cycles on the processor (~45 s at 40 %, ~6 min at full size) beside the V-2 render;
characters still come from the three.js pass through its matte (they already show their own colours).
look_check: the canopy frame passes every measure; the sky frame is flagged too saturated and brighter at the top than
the centre (a plain hard-blue sky with no clouds, where the ref has painted clouds).

**Verdict on the Harald choice (user, same day):** "that was already approved, you should have used Bell and Heist."
A look test goes on the shorts that looked WRONG (Bell, Heist), never on an approved one.
**Bell + Heist day stills (shown 2026-11-21, AWAITING verdict):** Bell street f210 and Heist sidewalk f410, old film
frame vs new: `cartoon-short/out/look_day/final_bh/BELL_old_new.jpg`, `HEIST_old_new.jpg`. How: patched COPIES of the
still scripts (`out/look_day/bb_still_day.py`, `hb_still_day.py`, run with `run_bell.sh` / `run_heist.sh <frame> <pct>
<spp>`; the originals in out/bell and out/heist are untouched). Bell's exports had been cleaned up, so f210 was
re-exported into `out/look_day/bell_x` (`node out/bell/blender/blexport.mjs out/look_day/bell_x 210`, ~20 s).
Same recipe on both: sun warm-white with a 9 deg soft edge, HDRI sky as the fill, a brighter saturated sky for the
lens only, Standard view, self-coloured cards (Principled with black base + emission of the drawing at 2^-exposure),
no bloom, no saturation push, Cycles on the processor (~25 s at 40 %, ~2.5 min at full size).
Per-scene numbers still differ (Bell: sun 4.2 `#ffdcae`, sky 1.1, exposure -0.15; Heist: sun 3.5, sky 1.0, exposure
-0.7): a backlit street needs more sky fill, so the recipe is a starting point, never fixed numbers.
My reading of what is left: the light and the characters are right, the SETS are still plain (a wide empty dirt
street, flat building fronts, boxy city) and that is set building, not light. look_check: both pass brightness, darks
and crispness; both flagged brighter at the frame edges than the centre (bright sky, no vignette), Heist also low
saturation.

**Verdict on the Bell + Heist day stills (user):** rejected hard: "cartoonish as fuck, toy story". A relight + crisp
characters on the engine's exported set does NOT fix the look.
**Why (close-ups, `cartoon-short/out/look_day/ref/z_cmp.jpg`):** in the Cart ref every surface is built: each wall stone
is its own block with depth, the cart is made of real beams, the floor is separate slabs with gaps, the grass is real
blades, and the sun is strong with clear shade. Our Bell street is flat boxes with a plank PICTURE on them
(`v2FacA-D` = 6 x 24 x 7.5 m boxes), flat orange rectangles for windows, a flat dirt plane with a straw picture and a
straight strip for a rut; soft even light on that reads as a clean toy set. The tent only passed after its set was
rebuilt in Blender with real parts and real textures.
**How to apply:** never show a lighting-only pass on an exported three.js set as a look fix. The set itself has to be
built for real in Blender (parts with depth, real stylized textures, real-size edges), then lit. Asked the user
2026-11-21 whether to rebuild the Bell street still that way; awaiting the answer.


Index note (moved from MEMORY.md 2026-12-01): test looks on the shorts that looked WRONG (Bell, Heist), never an approved one; Bell f210 + Heist f410 day stills in cartoon-short/out/look_day/final_bh, awaiting verdict
