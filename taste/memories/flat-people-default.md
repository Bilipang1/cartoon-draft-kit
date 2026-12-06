---
name: flat-people-default
description: blender-short people stay the flat drawn cards ("fake 3D") with stage.flat_head() + stage.stand_tall(); no hats3d/body3d unless a shot goes near top-down and the user agrees
metadata:
  type: feedback
---
Use the drawn card people (actor + `stage.flat_head(card)`), not the 3D head/body (`hats3d`, `body3d`), unless a shot
needs a near top-down angle, and then ask first.

**Why:** user 2026-11-30 on peegun: "the characters 3d? i dont think i asked for 3d ... ours is still fine with that fake
3d i guess but i would like the head fixed". The 3D head greyed the faces and read as a bowl helmet; the card head's
helmet slid off at low/high lenses because ~198 layers stood up to 0.29 m in front of the head disc (fixed by flat_head:
layers packed onto the head, faces share one band). Hands and legs from the skill-update rounds are fine as they are.

**How to apply:** person helper = actor() -> flat_head() -> moves calls -> moves.finish; then `stage.stand_tall(people, 0, N)` LAST in the shot (measured on-screen stretch so a high lens does not squash them; user asked 2026-11-30 "why are characters squished when viewed from top"). This overrides the "fixed set-up"
line in blender-short SKILL.md for peegun; the SKILL.md change itself waits for the user's yes. Related: [[world-true-scale]].

Past 60 deg the stand_tall stretch holds (user: "keep it till 60"). The big-head look is a deliberate comedy tool: `stage.balloon_head()` + `stage.dolly_zoom()` (user 2026-11-30: "can be used for like dolly effect ... it will create a comedic effect").

UPDATE 2026-11-30 (user, angry: "didnt i asked for 3d hands so we can get accurate motions as well as the legs?" then
"keep the body and head 2d"): head + body stay 2D (flat_head, stand_tall; no body3d/hats3d), but HANDS are 3D: every
hand that touches or holds something goes through ik.reach (3D default, arm swings in depth), legs through moves IK.
Also: fix and check rounds go to AGENTS (one fixer owns the shot file, a fresh checker after), never the lead alone.

UPDATE 2026-12-01 (bazooka r1 note 1 "thin ass legs where is the 3d legs?", approved after 8 rounds: "yes put them"):
LEGS are now ROUND 3D (skill/characters/legs3d.py, switched on per film by a `LEGS3D` file in the film folder, read by
film.open_shot; moves.finish builds them). Head + body stay 2D. With legs3d on: real knee hinge in crouch/bend, feet
planted by IK, knees aim where he faces, shoes point the knees' way. Test bed: films/_iktest/legs3d/legs3d_lens.py.


Index note (moved from MEMORY.md 2026-12-01): head + body 2D (flat_head + stand_tall); LEGS round 3D since 2026-12-01 (legs3d.py, LEGS3D file in the film); HANDS 3D via ik.reach

UPDATE 2026-12-03 (pee-gun, user: "build the 3d arm tool"): ARMS can be round 3D too: skill/characters/arms3d.py,
switched on per film by an `ARMS3D` file beside `LEGS3D` (film.open_shot; moves.finish builds it after the legs); drawn
hands kept. Whether pee-gun uses it is the user's call (asked 2026-12-03).
