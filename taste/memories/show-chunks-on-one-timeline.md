---
name: show-chunks-on-one-timeline
description: "blender-short films: show built shots lined up in ONE scene's timeline in the open Blender, never separate scenes; never queue Blender calls"
metadata:
  type: feedback
---

When the user asks to see chunks/shots "connected", they mean all of them lined up in order on ONE Blender timeline in
their open Blender (one scene, play it with Space), not one shot at a time and not separate scenes (2026-11-23: "not
separate scenes dumbass ... line them up in the blender timeline"). Tool: `films/barrel/timeline.py` (build(shots), finish()).

**Why:** they could only ever see one shot and did not know which one; joins can only be judged in sequence.

**How to apply:** use timeline.py; send ONE Blender call at a time and wait for it (calls queued after a timeout froze
their Blender: "why is blender not responding"); a full 24-shot film is ~25k objects, so ask before lining up everything.
Agents: at most 5 at once, one per chunk, each fix round one fresh agent, at most 4 fix rounds. Related: [[blender-short-chunks-and-agents]].

2026-11-23 night: building FOUR barrel shots in one live call timed out the connection (Blender finished it ~30 s later).
Build ONE shot per live call (~3 s each); batch builds go to a background `blender.exe -b out/live/empty.blend`.
What worked for finishing barrel fast: look at every chunk myself (first/middle/last frames + joins), write a fault file per
chunk, one fresh agent per chunk per round with that file, then look again; shared fixes (places.py, kit.py) done by me.


Index note (moved from MEMORY.md 2026-12-01): show shots lined up in ONE scene timeline (timeline.py), one Blender call at a time; max 3 agents at once since 2026-11-30 (see agent-limit-three), 1 per chunk, ≤4 fix rounds
