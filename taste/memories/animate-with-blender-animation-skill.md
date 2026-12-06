---
name: animate-with-blender-animation-skill
description: blender-short motion work must follow the installed blender-animation skill (block, breakdown, Bezier spline, arcs, no jitter)
metadata:
  type: feedback
---
2026-11-25, cannon r7 notes: "the jump and shake its weird and unnatural, are you even using blender to animate?" and
"are you not using blender skill properly?". The jump had per-frame shake and legs swinging loose; walks moonwalked.

**Why:** fixers keyed numbers in shot files without the animation workflow, so motion read robotic and jittery.

**How to apply:** every fixer brief for a Blender short loads `blender-animation` and says: block key poses, breakdowns for
arcs, Bezier auto-clamped spline, anticipation + give, planted feet, one damped swing, no noise shake (a camera shake only
on a blast, <= 8 f, decaying). motions.py stays locked ([[blender-motions-locked-characters-free]]). Related: [[cannon-short]].
