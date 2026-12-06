---
name: verifier-not-max-effort
description: "Cartoon-short verifier agents run on Opus at HIGH effort, never max (overrides the skill's \"Opus max\")"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 8212e131-d696-40be-b758-4e6ea952f188
  modified: 2026-11-03T17:07:42.016Z
---

Spawn the Opus verifier with `effort: "high"`, never `"max"`.

**Why:** on 2026-11-03 (Cat Army verifier #2) the user stopped a max-effort verifier with "ayoo not max effort". After a default-effort run they said "run it on high, set that to high". They watch token use closely (see [[cartoon-short-quality-gate]]).

**How to apply:** for every verifier, set `model: opus` and `effort: "high"`. This overrides the skill's and CLAUDE.md's "Opus max verifier" line.
