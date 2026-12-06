---
name: blender-pipeline-new-videos
description: "blender-short is a pipeline for NEW videos (new script + VO via /blender-short <name>), never a redo of the V-2 rocket short; hands = small dark knobs like the refs"
metadata:
  type: feedback
---

2026-11-22, the user on the three character sheets of `blender-short` (faces beside refs, cast, turn): "Hands do not pass
and I need a pipeline for new videos not v2 rocket. Stick to the tutorial."

**Why:** the session before had made the V-2 rocket short "the first film" and I built its cast from the three.js
engine's outfit numbers, skin-coloured hands included. The user wants the tutorial's pipeline (references -> board ->
character library matched beside reference frames -> ONE skill -> a video from a voice-over), usable for any new video.

**How to apply:**
- Never propose or build the rocket short in Blender unless the user asks for it by name. A film starts from a NEW
  script and voice-over: `/blender-short <name>` (`blender-short/skill/SKILL.md`; state in `blender-short/HANDOFF.md`).
- Hands on our characters are small dark knobs the colour of the arm, as in every reference frame: no skin-coloured
  hands, no fingers at rest (`blender-short/skill/characters/hand_refs.py`). An engine detail that the references do
  not show is not carried into the Blender characters without asking.
- I first read "hands" as the white hand balls and recoloured them on a still sheet. Wrong. User, same day: "Hey the
  hands and limbs need to be animated inside the blender do you understand that?" Hands and limbs must be animated
  in Blender (bones + keys), and SHOWN moving: a still sheet proves nothing about limbs. When the user faults a body
  part, check first whether it can move (has a bone, has keys) and show a clip, before touching how it is drawn.

Related: [[blender-method-is-the-tutorial]], [[blender-film-bar-is-refs]], [[blender-only-hook-test]].


Index note (moved from MEMORY.md 2026-12-01): /blender-short <name> from a NEW script + VO, never the rocket redo; hands + limbs animated in Blender and shown moving
