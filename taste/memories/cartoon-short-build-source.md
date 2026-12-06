---
name: cartoon-short-build-source
description: "New cartoon shorts import the ONE shared engine src/engine (approved Harald, motion study, Weinsberg fixes), story files only, one agent"
metadata:
  type: project
---
Since 2026-11-11 there is ONE shared engine, `cartoon-short/src/engine/` (split out of catarmy, carrying the approved Harald,
motion study and Weinsberg fixes; quality bar in [[cartoon-quality-bar]]). A new short is `src/videos/<name>/` with story files only
(story, cast, set, mouthData, captions, plug, Bridge) from `node scripts/new_short.mjs <name>`, and imports the engine.
Never copy or edit engine files inside a short. The user starts a new short with `/cartoon-3d-short <topic>`.

**Why:** every short used to copy the whole engine and rewrite it (pudding's cast.ts became a 216-line port with no
listen / laughAct), so approved motion and refinements were lost each time. The user approved the shared engine on
2026-11-11. One agent builds each short (the 2026-11-03 multi-agent run burned credits).

**How to apply:** read the skill's `references/CORE.md` (hard gate) and the project `CLAUDE.md` (file list + the engine
check before/after any engine edit). Since 2026-11-11 evening: every approved Harald/Weinsberg fix is ON in the engine (no switches), the default look is
Harald final (CAT_ARMY_LOOK for Cat Army), new shorts start with `node scripts/new_short.mjs <name>`, cameras are checked
with `node scripts/camcheck.mjs <name>`. The user does NOT want renders unless they ask ("do not render anything").
engine_check baseline is stale until the next allowed render.
See [[cartoon-short-project]], [[cartoon-skill-grows]].


Index note (moved from MEMORY.md 2026-12-01): ONE shared engine src/engine; new shorts = story files only (new_short.mjs); never copy/edit engine in a short
