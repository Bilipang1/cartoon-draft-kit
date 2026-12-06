---
name: roles-blender-sound-are-users
description: "Cartoon shorts split: Blender, sound and mix are the user's job; real props are Blender's job; ours = storyboard, camera, scene, acting"
metadata:
  type: feedback
---

2026-11-21 (bunker, when I listed "finishing pass (real props, full acting)" and "Blender, sound and mix: not started" as
work still ahead): the user said "then Blender, sound and mix: not started. this is my job - real props this is blenders job".

Later the same night, after I told an agent "no material or prop polish": "don't over do on polishing the materials and
props, since that's the job of Blender", then the correction: "certain elements if important in a story need to be
polished, like the plane here, as well as the bomb, but not the explosion. so learn that."
RULE: HERO props = the few things a line or the hook is ABOUT (bunker hook: the B-29 and the bomb) are polished in
three.js so they look good in the live film. Everything else (background props, set detail, materials, and effects like
the explosion) stays a readable stand-in for Blender. Ask "is the story about this object?" before spending on its look.

2026-11-22 (blender-short, after I listed the captions' font as "still different" on the blocked self-test): "Don't worry
about captions that's on me." So CAPTIONS are the user's own part too, like sound: do not polish them, do not list them
as a gap or a difference. (The plain captions `blender-short/skill/film/join.py` puts on the check clip may stay as they
are; the user did not ask to remove them.)

**Why:** I was counting, and spending agent tokens on, work that is not ours: detailed props in three.js and the finish.

**How to apply:** in a cartoon short we deliver the storyboard, the live three.js film (camera, scene, staging, acting,
the effects that carry the story) and `out/<name>/BLENDER_LIST.md`. Props and set pieces stay real-size, readable
stand-ins named `ph_<name>`; never detail them in three.js. Do not plan, estimate or start Blender, SFX or mix steps
unless the user asks for one (then [[blender-cartoon-look-skill]] first). My reading: this is the standing split, not
only for bunker; older memories that have us doing Blender finishes ([[blender-after-video]]) describe steps the user
asked for at the time. Related: [[pipeline-v2-plan]], [[storyboard-is-ours-hooks-like-refs]].


Index note (moved from MEMORY.md 2026-12-01): Blender, sound, mix = user; HERO props the story is about (plane, bomb) are polished by us; all other props, materials, effects (explosion) = stand-ins for Blender
