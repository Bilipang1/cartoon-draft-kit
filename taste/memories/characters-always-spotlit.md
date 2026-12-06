---
name: characters-always-spotlit
description: "every lighting setup (day, evening, night, morning) keeps the characters in a spotlight: lit, readable, standing out"
metadata:
  type: feedback
---

User 2026-11-29 on the s11 day light (r8, which they called "looks good"): "you missed a serious thing the characters
should always have the spot light".

**Why:** whatever the hour or the shade plan, the people are the story; the light must point the eye at them.

**How to apply:** blender-short people cards are self-lit (FLOOR 1.0: their own colours, any scene light is ignored),
so a lamp cannot brighten them. The spotlight = `parts._hero_spots` (a tight soft pool on the ground round each person,
following the head, colour per hour, SPOT table) + the hour's tint on them kept light (`_time_tint`), + cloud/side shade
never over them (`_day_shade` clear rings). Test r9: SPOTS_r9.jpg. r10 2026-11-29 (CHARS_r10.jpg) after the user's notes "character needs a bit more", "the shadow
textures of the characters are painted so the shadows are the opposite direction", "spotlight just for evening,
morning or low light": LIFT table (people x1.12-1.2), no day pool, and a MIRRORED cast skill/characters/library_R.blend
(drawn light from the right; built with CHAR_LIGHT=R cast.py build <film people.py>; CHAR_LIGHT=R on a shot loads it).
The original library.blend is untouched. AUTOMATED 2026-11-29: cast.match_light() in film.py close_shot swaps L/R per shot by sun side (library people from
the other library, fresh-drawn people redrawn mirrored, dice kept); s11 auto = hand-set R, 0.00 % pixels differ.
Day/spotlight/lift written into blender-short SKILL.md step 5 item 4 + blender-cartoon-look §4 on 2026-11-29 (user: "update on the skill").
Related: [[outdoor-flat-light-fix]], [[light-follows-composition]].


Index note (moved from MEMORY.md 2026-12-01): every hour/shade plan keeps the people in a spotlight (pool round the feet, light tint); cards ignore lamps
