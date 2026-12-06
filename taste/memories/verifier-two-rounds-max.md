---
name: verifier-two-rounds-max
description: At most 2 Opus verifier rounds per clip unless the user says otherwise; short clips must be fast
metadata:
  type: feedback
---

Run the Opus verifier at most 2 rounds per clip, then fix and send. More only when the user asks.

**Why:** 2026-11-11, Pudding neighbours clip (~7 s): I ran 3 verifier rounds plus many still passes, and the user stopped me: "finish it fast its just a few seconds clip and that much long is a waste of time and tokens and only 2 verifier max".

**How to apply:** for short scene clips, aim for 1 stills pass, 1 render, ≤2 verifier rounds, then send. This overrides the skill's "loop until Shippable: yes". Related: [[verifier-not-max-effort]], [[cartoon-short-quality-gate]].
