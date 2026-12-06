---
name: blender-short-chunks-and-agents
description: "blender-short blocking: build and show the film in chunks of a few shots, with agents checking each chunk; never all shots in one go"
metadata:
  type: feedback
---

2026-11-23, first real film on the Blender-only pipeline (`blender-short/films/barrel`). I wrote all 24 shot files and
rendered them in big batches before the user had seen one. They opened the clips while they rendered and hit fault
after fault: "the characters legs are off. The scale of the world is also off. It's wrong", then "The legs are facing
the wrong direction tf you doing dude? Use agents. And chunks. Not in one shot".

**Why:** a whole film built at once hides the same fault in every shot (a 2.4 m wall beside big-headed people; men held
in the pack's crouch or sit and slid along by keys) and the user finds it before I do.

**How to apply:**
- Block a film in chunks of 3 to 6 shots. A chunk is rendered, checked, fixed and SHOWN before the next chunk is touched.
- Use agents: a separate agent with fresh eyes checks each chunk's frames (and fixes its own shot files) before the
  user sees it. My own look at strips of small tiles missed what the user saw at once.
- Check at full size, not on 200-pixel tiles: feet and legs against the way a man faces and the way he goes, the size
  of the world against the people.
- World scale: a head is 0.56 m wide, so true-size walls read as a toy. A wall people hide behind is about 4 m.
- Nobody is held in a body pose and slid by keys. Going somewhere = the pack's own walk; the pack's sit is for a high stool.

- NO RENDERS to check blocking (the user, same day: "no fucking renders , i can see the screenshots you take to analyse it";
  they chose "Screenshots in your open Blender"). Build the shot in their open Blender through the Blender connection
  (`blender-short/films/barrel/live.py` is the pattern) and screenshot the viewport; they play it themselves (Space).
- Read `blender-short/skill/board/ACTING.md` BEFORE writing any acting ("didnt you learn how characters move from the
  reference videos and the skill?"). A stair-step move ("down stop down stop") and a man who only hangs were rejected.
- On a vague "not the best", measure the live scene frame by frame (feet x / z, head z) instead of guessing: that found
  a sideways skim of the boots and a squat that popped. Shot 1 of barrel was approved on the take built from those numbers.

- 2026-11-23, barrel chunk 1: shot 2 took me 13 live rebuilds (four stagings) and the user got angry at the wait
  ("whats taking so long", "tf you doing?", "13 times issnt that very less huh???"). My reading of why it happened: I
  wrote the full acting first and found out by rebuilding that the staging could not show it. Do it the other way:
  put the people on their marks, try 4 or 5 lens places as stills in ONE Blender run (the skill already says so),
  pick the staging, THEN write the acting once. Tell the user up front when a shot needs a staging change.

- 2026-11-23 night, barrel: 3-4 fix rounds per chunk and the same faults came back each fresh check (user: "why is
  things not getting fixed?"). Cause: fixers worked blind in a background Blender, tuned numbers, reported "fixed by the
  numbers" without one look at the picture; they tweaked acting on wrong staging; shared kit bugs got per-shot patches;
  all 6 chunks ran at once. Fresh context was never the problem. Rule: a fixer screenshots its own result in the open
  Blender before it reports; staging faults go back to marks + lens stills; a fault seen in 2+ shots is fixed once in
  kit.py; one chunk in flight at a time.

Related: [[plan-camera-acting-are-one]], [[stage-in-the-3d-world]], [[blender-motions-locked-characters-free]], [[camcheck-is-not-a-check]].

2026-11-30 bazooka: I broke this again (4 parallel agents over all 25 shots, rules changed mid-run); 2 h with no shot
passing, the user: "We did not had such issues with the barrel video?" ... "Do it and dont mess it up. I am tired wasted
like the whole day". NEVER fan a whole film out to parallel agents; one chunk, checked by the lead, shown, then the next.


Index note (moved from MEMORY.md 2026-12-01): block a film in chunks of 3-6 shots, an agent checks each, show a chunk before the next; world scale and legs lessons from films/barrel
