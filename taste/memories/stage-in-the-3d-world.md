---
name: stage-in-the-3d-world
description: "blender-short: refs are borrowed in parts, never one row per shot; people face who they talk to; find the visual nonsense myself before showing"
metadata:
  type: feedback
---

2026-11-22, the user on the first blocked Bell test (`blender-short/films/belltest/`, nine shots, each tied to one reference
row): "its good but some stuffs didnt make much sense visually, the reference taking part is allowed but i dont think the
entire video should be built by it ... you nailing 90% of the things is much better than me explaining 50% of the time, and
yes framing and good composition issues and probably lack of like using the 3d world like making the characters see or
face in certain ways or direction".

What was wrong in that clip (my own reading, after the note): every person faced the lens. The sheriff swore to the bar
with the drinkers behind his back, pointed at a poster behind him, and "told" five cowboys who stood behind him; the
drinkers laughed at the lens, not at him.

**Why:** a shot built to match a reference row copies that row's framing instead of serving this story, and flat
characters that always face the lens hide the room's geography, so nobody is talking to anybody.

**How to apply:**
- Design each shot for the story first. A reference row is borrowed for a part (a move, a beat, a gag), and a shot may
  have none. Never one row per shot as a rule. Fits [[blend-ref-dont-overwrite]], [[ref-beats-not-words]],
  [[mystery-repeat-fail-engine]].
- Build ONE place with true geography and keep people where they are across shots. A speaker faces his listeners; the
  listeners face him; a pointing arm points at the thing. Put the lens on the eyeline (over a listener's shoulder, from
  the speaker's seat) or across it (profile), and turn the flat characters to their target (`film.faces()` in
  `blender-short/skill/film/film.py`).
- Before showing a blocked clip, go through every shot asking "who is he looking at, and does the picture show it?" and
  "is the frame composed in depth or is it a row?". The user will still give pointers; the aim is that most are already
  fixed. Related: [[plan-camera-acting-are-one]], [[no-sycophancy-verdict-first]].


Index note (moved from MEMORY.md 2026-12-01): blender-short: refs borrowed in parts, never one row per shot; people face who they talk to (film.faces); find the visual nonsense myself before showing
