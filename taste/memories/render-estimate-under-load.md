---
name: render-estimate-under-load
description: "Final-render time estimates must come from heavy frames timed under the real lane load, never solo single-frame tests"
metadata:
  type: feedback
---

2026-12-02 bazooka final: I promised "before 2 am" from solo one-frame tests (s17 50 s, s22 25 s); with 2-3 lanes sharing
the RTX 5050 the heavy frames ran 60-100 s and the finish slid to ~4:15 am. User missed their upload: "it's all your fault".
Also a probe that hid volumes in render_pre came too late to count and gave a false "smoke is not the cost" (s24: 324
volume puffs = 196 s a frame; hide things in the world pass BEFORE the render, e.g. a WORLD_PY wrapper).

**Why:** the user plans their night/upload around the number I give.

**How to apply:** before quoting a final-render time, render 2-3 frames of the heaviest shots WITH the planned lanes
running, sum heavy frames x that time / lanes, add light frames at ~15 s (scene reload, persistent data off). Say the
range, and say it early. Related: [[speed-over-rounds]], [[blender-farm-render]], [[vfx-rich-low-samples]].
