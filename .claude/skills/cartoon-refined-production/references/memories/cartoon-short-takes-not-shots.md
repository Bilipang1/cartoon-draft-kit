---
name: cartoon-short-takes-not-shots
description: Cartoon shorts are built as continuous takes joined only by 8 f dissolves (no hard cuts); ink-stick limbs; merged staging per take
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0ad43fd3-5ef8-49c5-8e80-a2f0389db5a9
  modified: 2026-11-04T05:10:56.218Z
---

On 2026-11-04 the user rejected the Cat Army render. They said the character motion was "trash". They also said walks and hands didn't match the refs, there were too many hard cuts and no continuous animation, and the hook was bad. They added: "use the skill installed… it's a hard gate".

What fixed it (round 5, out/catarmy/r5/):
- **Shots are takes.** Each SHOTS entry is one thought with one continuous camera. Every change between takes is an 8 f dissolve; there are zero hard cuts.
- **Staging per take.** cast.ts `BEATS` maps each take to merged staging beats, so every character stays on stage for the whole take. Nobody pops in while the lens moves.
- **Limbs.** Refs 02/14/16 draw arms and legs as plain ink sticks with dot hands, never cloth-coloured. Raised arms need about 6.4u width or they read as strings. Never ring hand dots in white: they look like googly eyes.
- **Walks are side-on.** The swing foot kicks up behind first, then reaches forward toe-up. Knees bend, the body leans 6-8°, arms swing 36°. Front-view walks read as sliding. Turn a walker to the lens only when he stops, hidden in a blink.
- **Camera paths.** Glides under about 18 f, or ones that move more than about 10 m, read as whips. A 9:16 frame is narrow, so a side track cannot hold a trailing crowd. A glide between far-apart places sweeps empty ground: dissolve there instead.

**Why:** the user watches playback; cut-heavy edits and stiff limbs failed against the references every round.

**How to apply:** plan takes per thought before staging. Check every-5th-frame grids for empty or blocked frames. Run the Opus HIGH verifier before sending. See [[cartoon-short-continuity]], [[cartoon-short-acting]], [[cartoon-short-quality-gate]].
