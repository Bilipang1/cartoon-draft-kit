---
name: outdoor-flat-light-fix
description: "outdoor light work: ref study done 2026-11-28 (board/light_study/STUDY.md); evening + night presets tested on cannon s11, awaiting verdict"
metadata:
  type: project
---

User 2026-11-28 (cannon range shots): "the colors on the outdoor scenes still look flat ... a real world would have
different lighting all over the place". Then (same day): "study the reference ricks clips ... colors are never flat
even in broad daylight, evenings are colourful like energetic ... even the night scenes (depending on the script)".

**Study:** blender-short/skill/board/light_study/STUDY.md (26 outdoor ref frames, measure.py). Key lessons: evening and
night keep DAY brightness and change COLOUR; the evening sun stands BEHIND the subject (glow, rims, long shadows toward
the lens); shade is a clean blue-violet; night = moon behind subject + small warm lamps with pools + mist.

**Code (draft, not approved):** skill/world/parts.py TIMES + outdoor_time(name, lamps) (sun/moon placed from a spot of
the frame, _clear_sun drops tree shadows over the heroes, _time_tint tints people). Off unless WORLD_TIME=evening|night
(+ WORLD_LAMPS="x,y,z;...") is set (film.py close_shot hook). Test: films/cannon/out/look_time/run2.sh -> r2/,
EVENING_NIGHT_r2.jpg, VS_REFS_r2.jpg. First try (darker = dull, sun behind the lens) is TIME_SHEET.jpg: rejected.
r3 2026-11-29 (MORNING_EVENING_NIGHT_r3.jpg): morning added; sky in the refs' 4 colour steps; sun/moon turned out of
frame unless in_frame=True ([[light-follows-composition]]); awaiting verdict. Open: a gun's ink line draws over the
smoke on the left (gpu_ink: volumes write no depth, so lines behind smoke show) = an INK fault, not light; plain day
not redone.
r4 2026-11-29: user: dim the visible sun glow, keep the source light -> TIMES seen_glow (lens-only sky glow) + air_fwd;
morning top-right glare gone, ground light unchanged (MORNING_glow_r3_vs_r4.jpg). Found + fixed: the shade-light strength
line was commented out since r2c, so fill was 1.0 in every sheet shown; TIMES fill now 1.0 to keep that approved look.

**2026-11-29 the user said "update the skill":** morning/evening/night rules written into blender-short SKILL.md step 5
item 4 and blender-cartoon-look §4. Plain DAY tested 2026-11-29 (STUDY.md "Plain DAY"): flatness = the PLACE (painted grass plane, big flat dirt), not the
light; a new day light made it greyer; material tweaks did nothing; code removed. Proposed: real grass geometry +
broken-up dirt (environment build), awaiting the user's go.
**How to apply:** edit those two skill places in place; this file only tracks the work.
Related: [[blender-short-look-is-barrel]], [[natural-depth-and-air]], [[plain-talk-on-style]].

Day r5 2026-11-29 (DAY_r5.jpg, STUDY.md "Plain DAY round 2"): TIMES["day"] keep_light + _day_shade (composed side/near
cloud shade, sheet at 30 m, fill x0.38, sun x1.55); awaiting verdict. Grass geometry idea still open.
Day r7 2026-11-29: user "kind of right direction" on r5 but judge DAY against day refs (cart 3, roller 47.7, rails 52.1), never
cart 27.7 (evening). r7 = fill x0.9 sun x3.3 (DAY_r7.jpg), awaiting verdict.
Day r8 2026-11-29: user on r7 "shade too much overpowering, weird unnatural glow, tone weirdly flat and same, grass, shadows".
r8 = light shade (0.5 let through, sides only past 55 % of half-width), sun x2.1 warm #ffe0b4 + 4 deg soft, fill x1.05
sky-blue #9cbcff, grass blades 60 % lit by the scene (DAY_r8.jpg); burn 7 % -> 2 %. Grass design: sent the remind image,
asked what to change (remind-fix-grass done).
Day r8 + LIFT/SPOT written into both skills 2026-11-29. Still open: grass design (s10 f35 question), the ink-over-smoke fault, a sun-on-left shot test of match_light.
2026-11-29 (later): GPU ink rebuilt (flat pass glows 1/distance + ink flag so edges are smoothed; dilated vis; Volume Direct hides lines behind smoke; td 0.04; proof films/cannon/out/ink_smooth/). Grass r1 = parts.meadow() (blades root-dark tip-pale, patches, sway GN), cannon _tufts uses it, exact dirt outline + rim blades + short trodden grass (films/cannon/out/grass_r1/), awaiting verdict. Ref studies: board/study_2026-11-29/{samurai_new,wobbly}/STUDY.md.


Index note (moved from MEMORY.md 2026-12-01): morning/evening/night APPROVED + in skills 2026-11-29; day flatness = environment (grass geometry), awaiting go
