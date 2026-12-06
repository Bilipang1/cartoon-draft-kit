---
name: blender-film-bar-is-refs
description: "The Blender-only Caesar film is judged against the reference videos and Blender's full toolset, never against the three.js build"
metadata:
  type: feedback
---

2026-11-21, Caesar hook made in Blender (blender-short/films/caesar): the user rejected it ("That's not what even the three.js
build would create"); when I compared it with an approved three.js short they said "why would you even compare those with it?
Are you competing with three js or trying to be better? Don't be stupid."

**Why:** the Blender test exists to make the best film Blender can make; three.js is not the target and not the yardstick.

**How to apply:** check every Blender shot side by side with the matching reference frames (the four refs + the ref the shot is
modelled on, e.g. ref 14 for the Caesar hook) and use Blender's own strengths (Line Art ink, real sun + shadows, ocean, DOF,
haze, rich acting). Never show or argue from a three.js frame. Verify my own sheets/frames close up before showing anything
(user: "verify your own sheets will you?"). Related: [[blender-only-hook-test]], [[the-four-refs]], [[port-means-reuse]].

2026-11-22, same mistake again on the camera port (`blender-short/skill/camera/`): I read the three.js camera code,
proved the port equal to the engine, then showed a demo of my own shots (a man standing on an empty floor, the lens
circling him at eye height). User: "nope its shitty, it looks like the ones i rejected when i started to use the skill
first time so i dont know how and what you read". I had not opened the reference board or one reference frame.

**How to apply (added, my reading of that verdict):** before ANY Blender build step, open `blender-short/skill/board/`
(BREAKDOWN.md, the section for the thing being built, plus its strips and notes) and say which reference moment the
test copies. A test or demo is always one reference moment rebuilt and shown beside its strip, never a reel of my own
shots. "Equal to the engine" proves the plumbing only; it is not a result to show.

2026-11-23, third time, on the Bell test's props: I looked at one reference frame a video, measured nothing, wrote
nothing down, and put a flat look and a bold line on every prop and the room at once. User: "that sucks revert it, and
what did you even study in the refernece dude? start a new session and try to fix on that".

**How to apply (added, my reading):** looking at a frame is not a study. Before a look is built: several sharp frames of
the same thing, zoomed, MEASURED (size against the head, the line against the head's line, the flat colours), written
into the board with the frames named (`blender-short/skill/board/BREAKDOWN.md` sections 6 and 7, tool
`board/props/study.py`). Then ONE prop is brought to its list beside its reference crops and shown; a look is never
spread over all props or a room before the user has answered (`SKILL.md` step 5 item 8).



Index note (moved from MEMORY.md 2026-12-01): judge Blender shots against the refs, never three.js; open the ref board BEFORE building; a test = one ref moment rebuilt beside its strip, never my own shots
