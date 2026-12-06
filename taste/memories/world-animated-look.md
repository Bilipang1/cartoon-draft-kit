---
name: world-animated-look
description: blender-short worlds need the animated look - painted flat surfaces + thin dark line on things; photo-grain realism was rejected
metadata:
  type: feedback
---

A Blender-built place for the cartoon shorts must look DRAWN, not real: flat clean strong colour with a few drawn
strokes on every surface, and a thin dark line round every object and board edge (never on the people).

**Why:** user, 2026-11-23, on the first built bar of the Bell test (real boards, photo wood with its grain kept, soft
real light): "looksgood but they dont have that animated look style". The reference's drawn interior (Mirror) has
exactly those two things. Earlier the opposite failure was "toy / plastic" (see [[look-record]]), so the build stays
made of real separate crooked parts; only the surface and the line change. My reading, not the user's words: the fix
is `"paint": 1` in the film's SURFACES.json plus `parts.ink()`; its verdict was still pending when this was written.

**How to apply:** in `blender-short/skill/SKILL.md` step 5 (items 2 and 5). Put a frame of ours beside a reference
frame before showing. Stills only at this step: small check frames, no clip, no full-size render
("no need to render ... i can see the screenshot you use"). Related: [[blender-film-bar-is-refs]], [[plain-talk-on-style]].


Index note (moved from MEMORY.md 2026-12-01): blender-short places: painted flat surfaces + thin dark line on things; photo-grain realism got "dont have that animated look"
