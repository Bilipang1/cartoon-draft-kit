---
name: fixed-compositions-for-fixers
description: "When fixer agents redesign shots, the lead writes each shot's exact composition + size rules first; never let agents pick framings; demand proof frames"
metadata:
  type: feedback
---

On a "make it better / not generic" note round, the lead writes a FIXED composition per shot (what fills which part of
the frame, who is how big, the lens height) plus hard rules (actor's head >= 1/7 of the width, no frame > 40 % one flat
area, lens <= 3 m once people are the subject), and every fixer must name the frame where each beat is VISIBLE.

**Why:** cannon r5 notes (2026-11-25, the user: "show me better visuals and not create generic stuff"): with only row
text, fixers picked wides with thumb-sized people, flat colour bands, blocks filling half the frame, and reported
actions that were not on screen (ladle, thumb jab, bucket, handshake). Two fresh-checker rounds failed 11 then 7 shots;
only round 3 with fixed compositions passed. The user asked "why so long this time".

**How to apply:** before launching fixers, write the composition per shot in the brief; look at their beat crops
yourself before relaying; keep the fresh checker ([[checks-by-fresh-agents]]). Related: [[blender-short-chunks-and-agents]].

Also every fixer brief must (the user, 2026-11-25: "you are not using the reference sheets and the analysing report"; "the
camera, characters, etc aren't placed well"): name each shot's reference row and make the agent LOOK at its frames
(`board/shots/<video>.md` + `_1/_2.jpg`), match `board/CAMERA.md` numbers and `board/ACTING.md` timing, put a still
beside the row (beside.py); and place people/lens as stills first: foreground/middle/background, screen sides fixed
across a cut, people close and facing each other, the actor on a third, never at the edge. Template:
`films/cannon/CHUNK1_BRIEF.md` (PLACEMENT + THE REFERENCES sections).
