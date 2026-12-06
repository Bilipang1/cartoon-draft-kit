---
name: trained-tools-only-lint
description: blender-short limbs move ONLY via moves/ik.reach/ik_legs/soft; lead lints every shot file (films/bazooka/motion_lint.py) before showing
metadata:
  type: feedback
---

People's hands and legs move only through the trained tools: `moves.*`, `ik.reach`, `ik_legs.stance/swing/plant`, `soft.*`. Never hand-key thigh/shin/foot/arm/forearm/upper/dip, never copy a private helper (`M._swing`, `moves._pose_w`).

**Why:** 2026-11-30 bazooka hook r1: the fixer hand-keyed S's legs, giving S-legs and a man who seemed to sit; the user: "the trained skills are also not being followed dude we literally went through this for the hands and legs i cant babysit you". Briefs alone did not stop it.

**How to apply:** every builder/fixer brief carries the rule and `python motion_lint.py <shots>` (copy `films/bazooka/motion_lint.py` into a new film) must print MOTION_LINT_OK before every render; the lead runs it on every returned file and never shows a failing one. Same day: the user wants a moment told in ONE take when it is one moment (no hard cuts inside a line without a reason), the lens on the side where the action reads. Related: [[hands-ik-reach]], [[animation-principles-every-move]], [[hook-picture-follows-the-words]].


Index note (moved from MEMORY.md 2026-12-01): limbs only via moves/ik.reach/ik_legs/soft; motion_lint.py before every render; one moment = one take
