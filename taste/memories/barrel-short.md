---
name: barrel-short
description: "Blender short \"barrel\" (bent rifle round the corner): FINAL delivered 2026-11-25; hit 12M views on the hook (2026-11-28)"
metadata:
  type: project
---

Film: blender-short/films/barrel (24 shots, 57.3 s; 1857 frames rendered because fades overlap). FINAL delivered
2026-11-25: `blender-short/films/barrel/out/FINAL_nocaps.mp4` (1080x1920, VO only, no captions, 76 MB; phone copy
FINAL_nocaps_phone.mp4). The user said no VideoHub for the final (a copy still landed in (Bili PC)\VideoHub\films\barrel\render).

State: s01 = hook D take 13 (flip, both-hand catch, side-on knee-bend, smug L ending; old hang hook kept as
out/s01_old_hang.py; test takes out/hook_D_take*.py). World in world.py + world_wall/air/props/mirror/garden/fx.py;
WORLD_BRIEF.md holds the user's LOCKED choice: the hook rifle keeps its glowing edge. The user asked: no NEW tag,
subtle bend shine only, plank held as a lowered shield (arms stretch a little), no captions.

Known open (said to the user): s15 held-helmet shape vs drawn helmet at the swap; s21 upper wall bites slab-like;
plank ~7 cm jump at the s10->s11 wipe; the library's face/helmet parts float in front of the head (shared fault).
The final has not been watched through in motion by me.

EEVEE test of the hook (2026-11-25, out/eevee_test/): ~8.4 s a frame at 1080 vs Cycles ~15-20; user: "some saturation
difference but apart from that it looked fine". Switch: WORLD_ENGINE=EEVEE (skill/world/parts.py stills()).

**Why:** next session starts from the user's notes on the final.
**How to apply:** a note = fix the owner file with a fresh agent (skill section "Agents"); to re-render only the
changed shots, delete their out/final/sNN/ and sNN.mp4 (final.py keeps every other shot), run world/final.py at
--scale 100 --samples 16, then join.py barrel --final --nocaps.
Related: [[checks-by-fresh-agents]].


Index note (moved from MEMORY.md 2026-12-01): bent-rifle Blender short: FINAL 1080p no-caps delivered 2026-11-25 (out/FINAL_nocaps.mp4); new flip/knee-bend hook = s01; open faults inside
