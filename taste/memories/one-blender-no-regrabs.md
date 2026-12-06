---
name: one-blender-no-regrabs
description: Blender films use ONE Blender and no VideoHub frame re-grabs; check a fix on the frames it touches only
metadata:
  type: feedback
---

User 2026-12-05 (pee-gun notes #21-#37 round): "just use one fucking blender your frame grabs are fucking waste of time nothing more".
One Blender holds the film timeline (pee-gun: Blender C, port 9878); no second/third Blender, no merges, no re-grab of frame ranges into
VideoHub after each fix.

**Why:** the 16:53 session spent most of 3 hours on parallel Blenders, a merge (~40k objects) and a 420-frame re-grab at ~2 s a frame.

**How to apply:** fix in place in the one Blender, check with a few scratch stills + gates on the touched frames; ask the user how they
want to see a finished chunk. Related: [[peegun-film]], [[build-once-fix-in-place]], [[videohub-live-preview]].
