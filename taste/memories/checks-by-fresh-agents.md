---
name: checks-by-fresh-agents
description: "blender-short (and any agent pipeline): CHECKS are separate fresh agents, never a fixer reused and never my own look; agents run at once are blind to each other; max 5 at once"
metadata:
  type: feedback
---

2026-11-23 night, barrel: I looked at chunks MYSELF as the check: "Checks need fresh agents as well dude." Then, when the
user said "run the checkers", I reused the same fixer agents, and all fixes ran at once so each agent was blind to the
others' changes. User 2026-11-24: "that was not supposed to happen so keep that in mind."

**Why:** a fixer checking its own work, or my look, is anchored on its own fault list; parallel fixers don't see each
other's changes, so a fix in one shot breaks the next.

**How to apply:** the full rules live in ONE place, blender-short/skill/SKILL.md section "Agents" (fresh fixers per
file, max 5, separate checker, lead relays cross-file facts, measure before believing a report, locks, stall watch).
Read it there; do not keep a second copy here.
- Script batches too (user 2026-11-24, weapons batch): one script per agent so no context fills; an analyser/fixer never
  scores its own fix (only v1); verifier = judge only, writes VERIFY-rN, changes nothing; a fresh fixer takes its
  must-fix list; a NEW verifier re-scores. No blind agents: each gets the files it needs + the list of scripts/jabs
  already used, and the lead relays cross-script facts.
- Before saying "done", re-read the user's agent rules and the memory rules for the task and tick each one.


Index note (moved from MEMORY.md 2026-12-01): checker = separate fresh agent, never a fixer reused or me; full agent rules = blender-short SKILL.md "Agents" (one place)
