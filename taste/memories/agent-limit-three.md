---
name: agent-limit-three
description: "User 2026-11-30 \"limit the agents\" — run at most 3 agents at once (overrides the older \"up to 6\")"
metadata:
  type: feedback
---

Run at most 3 agents at the same time on any job (builders, fixers, checkers together). The next one starts only when one ends.

**Why:** 2026-11-30 bazooka resume: I started 5 at once (s01-s19) and the user said "limit the agents". The skill itself says 3-4 at once because every render shares one lock, so more only queue and burn tokens.

**How to apply:** before any Agent call, count the running ones; queue the rest in HANDOFF.md. This replaces the "max 6" in [[show-chunks-on-one-timeline]] and the skill's "at most 5". Related: [[speed-over-rounds]], [[checks-by-fresh-agents]].
