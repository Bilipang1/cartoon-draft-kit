---
name: anti-clip-solver
description: "engine/contact.ts (2026-11-18): opt-in anti-clip solver for cards vs 3D solids: fit() + detour(); shorts must list solids"
metadata:
  type: project
---

2026-11-18 the user: characters clip into things (sitting, standing, walking, hands inside objects) far more than
assumed; wanted code that stretches / squeezes / tilts / steers them clear. Built `cartoon-short/src/engine/contact.ts`
(opt-in): `fit(cam, x, y, z, op, solids, {o, restOn, overhead})` (stand on tops, seat on the front edge with hips on the
top, push off low solids, step + lean from head-height ones, duck or step from overhead ones, squeeze sx between two,
hands onto surfaces / palms on a counter) and `detour()` (walker routes bent round solids, gait stays planted). Plumbing:
Opt/Place sx, sy (card scaled about its feet). Test bench comps ContactOff / ContactOn, sheet
out/contact/CONTACT_TEST_v1.jpg, log out/contact/LOG.md. engine_check: 0 % from this edit.

**Why:** clipping was a repeat issue (#5 in the skill's REPEAT_ISSUES) that rules alone never stopped.
**How to apply:** in every new short's cast.ts, list the set's solids (or name meshes for solidsFrom) and run each put()
through fit(), walkers' paths through detour(). Seated beats still read best in profile (CORE). Since 2026-11-18 it is a CORE §5 rule
(user: "need it as a permanent"). Related: [[v2-ride-short]], [[two-account-setup]].
