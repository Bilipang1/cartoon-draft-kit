---
name: cartoon-short-continuity
description: "How the user wants cartoon shorts cut and framed: continuous takes per thought, no map animations, every shot shows context"
metadata:
  node_type: memory
  type: feedback
  originSessionId: e8ebfefe-c759-4718-89f4-03d9167f9979
  modified: 2026-11-03T08:55:36.482Z
---

For cartoon story shorts: one continuous take per thought rather than a cut on every line. No map animations; show the place as a real scene. Every shot must show what the line is about (real soldiers, not just props).

**Why:** on the Churchill short (2026-11-02) the user called the many cuts unnecessary, the map animations "weird", and flagged poor framing, weak context and weak shots.

2026-11-03 sniper round 4: the user again flagged needless hard cuts inside one thought (chewing -> the patrol; "doesn't look up, points at the trees"; clouds -> "50 yards away"), the hero sitting far left in side shots, and "many shots too zoomed in". Fixed by giving the shots of one thought ONE shared camera key list (`TAKES` in story.ts: sun/moon frozen per take, no auto foreground props inside it), centring the prone hero on his head-to-hips span (his card centre is not his middle), and pulling close-ups back to waist-up / head-and-shoulders.

2026-11-03 sniper round 5: the user said "But then" was ambiguous because it cut straight to a lone branch, with too many hard cuts before it. Fixed by one take (TAKES [7..15]): the lens backs up so the bough hangs over both men and the bullet hits it in the same frame, then follows the snow down. Glide traps found: an arc up flew the lens through the snowy bough (all-white frame); a far look point (66 m) lerped to a near one behind the lens whips 180° in 3 f. Aim far looks ~10 m out on the same line, and turn ≤90° per glide.

Same day, hook: the 11 f firing shot at 5 m was "too fast and zoomed out, confusing". Now 22 f, lens at his level ~3.5 m, framed head to muzzle, push-in from f0, bang at f14. A pull-back that reveals an unexplained second person (the clerk) also confused: in a setup shot, show only who the line is about.


2026-11-03 Egypt cat: "the perspective still ain't right" = tilted lenses made buildings converge while the card characters stay upright. The engine now frames by vertical lens shift (two-point perspective; rule in cartoon-short/CLAUDE.md). Don't reintroduce a pitched lookAt for shots under 35 degrees.

**How to apply:** when planning shots in story.ts, merge lines of one thought into one camera move. Before showing a render, check start/middle/end frames of every shot for cropped heads, props in the lens, empty frames (a long glide whose look point passes near the lens stares at snow: keep the look on the destination) and the hero off centre. Default to wider framing: face fills only for a beat. See [[cartoon-short-project]].
