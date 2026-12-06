---
name: load-cartoon-skill-first
description: "A NEW cartoon short from a script + VO = /cartoon-auto <name> (pipeline v2); notes on older shorts start by loading the cartoon-3d-short skill"
metadata:
  type: feedback
---

Routing (user 2026-11-20: "make the routing change so script and vo starts cartoon-auto"):
- The user hands over a script + VO for a new cartoon short ("here is the script and vo, do the work"), in any words:
  run `/cartoon-auto <name>` (skill `cartoon-auto`, which loads `cartoon-refined-production`). Put the inputs where it
  wants them first (out/<name>/SCRIPT.md, public/<name>/voice.wav, public/<name>/words.json from whisper, checked) and
  ask for the short's name only if it isn't obvious. Never build it the old single-agent way.
- Notes or fixes on an older short (bell, heist, rocket, edison ...): first call = Skill `cartoon-3d-short`, then read
  the rules the note touches before editing.
- Born-lore / Niko style stays on `born-lore-short`.

**Why:** 2026-11-19 (V-2 ride, note #289) I patched a note straight from the code without the skill's rules and repeated
a corrected mistake ("can you always load cartoon skill instead of trying to fix things randomly on your own?").
2026-11-20 the v2 pipeline (cast-sheet stop, solids checks, motion check, ref 21/22 moves) only runs through
/cartoon-auto, so a plain "do the work" must start it.

**How to apply:** match the request to one of the three routes above before the first tool call. Related:
[[pipeline-v2-plan]], [[cartoon-skill-grows]], [[v2-ride-short]], [[only-act-when-asked]].


Index note (moved from MEMORY.md 2026-12-01): new short from script + VO = /cartoon-auto <name>; notes on older shorts = load cartoon-3d-short first
