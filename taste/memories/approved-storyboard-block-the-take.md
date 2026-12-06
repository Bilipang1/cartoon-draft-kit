---
name: approved-storyboard-block-the-take
description: "Once a cartoon storyboard is approved, \"do the next take\" means block that take (its storyboard camera, VO, acting) as a Studio playback chunk, never a world tour"
metadata:
  type: feedback
---

On 2026-11-12 (Edison take C) I sent the world tour of the new square (my own set-check lenses, no audio, cards standing
still) as the take C deliverable. The user asked: "why is the camera like that, didn't you have the approved storyboard?
why is the audio not placed and why is the character not being used?"

**Why:** with storyboard v2 approved, the user judges takes, not sets. A tour reads as ignoring their storyboard, the VO and
the cast.

**How to apply:** after approval, each new take = the storyboard card's camera + action, the VO playing, the characters acting.
Deliver it as a chunk comp in Studio (the `EdisonC` pattern in edison/Bridge.tsx: a `<Sequence from={-start}>` around the
short, port 3002 with the half-size buffer). New sets and casts get built inside that take, with no separate tour round.
Related: [[edison-tesla-short]], [[only-act-when-asked]].
