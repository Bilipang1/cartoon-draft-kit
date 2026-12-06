---
name: characters-360-turn
description: Blender shorts - people must turn 360 deg to their real facing direction (no camera-facing caps); legs3d on; first requirement on pee-gun
metadata:
  type: feedback
---

Characters are 360-degree: every person turns to the direction he really faces (the target he looks at, the gun, the
way he walks), never capped to face the camera. Head, body, legs, arms all turn; side/3-4/back views when the camera
says so. 3D legs (LEGS3D file per film) must be on so turned legs do not cross.

**Why:** user 2026-12-03 on pee-gun, angry: "characters need 360 degree thats the first thing i stated" and "why is the
body and legs still facing the camera as well as the face". Pass 2 capped turns at 12-30 deg (flat legs crossed) and the
film had no LEGS3D file; a hand-over had flagged it as "ask the user" and the session built anyway.

**How to apply:** check this BEFORE building any shot: LEGS3D present, faces()/face_to with the true heading (most=180),
no turn caps. Look at OUR cast's turn sheet (films/<film>/out/cast/), never the shared library sheet. The rules live in the SKILL: blender-short/skill/SKILL.md "THE VIDEO REQUIREMENTS" (user: "pee gun rules great but
not the entire skill huh"): rules learned on a film go into the skill, never only into the film's folder. Supersedes the turn-cap advice in [[flat-people-default]].
