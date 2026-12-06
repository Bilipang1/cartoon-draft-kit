---
name: cartoon-skill-grows
description: "Lessons live in CORE files edited in place, never appended; a change goes in only on the user's yes. Applies to the cartoon skill CORE.md and cartoon-voice/VOICE-CORE.md"
metadata:
  type: feedback
---

Approved fixes become norms, but the rule files are edited IN PLACE, never appended to:
- Production: `.claude/skills/cartoon-refined-production/references/CORE.md`
- Script voice: `the main project/cartoon-voice/VOICE-CORE.md`
A new lesson replaces or merges into the rule it touches, and a reversed rule is deleted.
`references/LESSONS.md` and `references/memories/` are LIVE rules too (restored 2026-11-11 pm: the user said freezing
them "removed majority of my instructions which were also necessary"). Read all three before planning; CORE only wins
where it says something different. New lessons go into CORE.

**Why:** 2026-11-11 the user said every memory update was polluting the core, best lessons. The old LESSONS.md had
grown to 791 lines of dated round diaries; its "final rules" still held lines they had reversed ("storyboard is a draft
to improve on"), and pudding r3 followed that stale line, then I wrote my own workarounds in as lessons ("updated the
lessons stupidly which were never a fix"). Before that (2026-11-06) the user had asked for fixes to become norms; the
append-every-round habit was how that got done, and it is what caused the pollution.

**How to apply:** at the end of a round, show the user the exact CORE line(s) to add or change, and write them only on
their yes. Only fixes they approved in playback qualify, never my own workarounds or checker rules. Round notes go in
`out/<name>/LOG.md`, code gotchas in SKILL.md "Gotchas". Port engine fixes to `cartoon-short/src/engine/` (on the user's yes).
Never create a new memory for a craft rule: it belongs in CORE (Blender look rules: the blender-cartoon-look skill, user 2026-11-19). Related: [[cartoon-voice-dna]], [[cartoon-short-build-source]].


Index note (moved from MEMORY.md 2026-12-01): craft rules live ONLY in skill references/CORE.md + cartoon-voice/VOICE-CORE.md; edit in place, only on the user's yes; history files frozen
