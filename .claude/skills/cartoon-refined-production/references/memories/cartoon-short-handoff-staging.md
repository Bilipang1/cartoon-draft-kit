---
name: cartoon-short-handoff-staging
description: "Cartoon short staging rules from the Cat Army hook r7 — hands, spacing, back views, colour hierarchy, framing"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 0c357ccd-e6ff-451b-8129-e38d8088b19e
  modified: 2026-11-04T07:18:33.000Z
---

2026-11-04 the user listed these problems on the Cat Army hook: glitching hands, a cat cut off (including its tail), a camera that only zoomed in, a black face, legs in the ground, framing too tight, competing background colours, and characters so close that hands clipped. The r7 fixes (out/catarmy/LOG.md round 7) passed the Opus verifier:
- **Hands on objects.** Draw reaching arms `front: true` and put the grips just outside the prop's flanks. Never use separate hand-dot cards, which float. Shorten `ArmPose.len` so elbows don't fold behind the prop. A pointing arm must stay on the character's own side, never across a neighbour's head.
- **Spacing.** Two characters passing an object stand about 1 m apart, and the hand-off happens in the gap between them. Crowds of laughers need about 1.2 m between neighbours.
- **Black face = back view.** `put()` switches to the back of the head when the view cosine is below -0.4. When the camera orbits, set `dir` so every character keeps facing the lens.
- **Card edges.** A held prop's drawing must sit inside its card: the tail hung past y 1000 and was cut off. Keep the roll pivot on the grip point.
- **Colour hierarchy.** The background is the muted 60 % (slate teal and cream, tone-on-tone patterns). The characters are the saturated 30 %. One accent (the cat, the crown) is the 10 %. Never put saturated red sets behind red soldiers.
- **Groups = one element** (user, same day: "the soldiers are considered 1 element in the human brain"): frame a crowd whole, as one shape, ~8 m out with a slightly high lens. Never push into a crowd so faces spill off the edges. After a hand-off, pull back: don't hold the push.
- **Held props sit at the chest** (r8, user: overhead cats "look super weird"): both hands in front of the body, or one hand beside the head on a natural-length arm. Never 2 head-heights up on stretched stick arms.
- **Scene check (r8):** look at every take for a frame with no subject (empty sand, a lone figure, characters lined up with no story beat), foreground blocks, and the army behind the camera on a line about the army. Then reframe so the line's subject fills the frame.
- **Camera.** Each take follows its subject, backs off for a lift, then pans to the reaction. Hooks can be full-body. A different reaction (the army laughing) gets its own camera move. Laughers' hands are empty.

**Why:** the user rejected the r6 hook for all of these and asked for colour theory specifically.

**How to apply:** check hand-offs, spacing and back views on every take before rendering. See [[cartoon-short-quality-gate]] and [[cartoon-short-takes-not-shots]].
