---
name: videohub-live-preview
description: "Cartoon shorts play in VideoHub's live preview (real-time, frame notes) via engine/live.ts; Remotion stays the final renderer"
metadata:
  type: project
---

2026-11-13: VideoHub installed ((Bili PC)\Script automation workflow folder\Videohub, workspace (Bili PC)\VideoHub, no global rule —
user's choice). User wants real-time playback + notes on frames; Remotion stays for final renders.
cartoon-short is registered as one VideoHub "project" root (so public/ is servable); `.videohub/project.json` points live.page
at `live/edison.html`. Shared per-frame code `src/engine/frame.ts` (used by Bridge.tsx AND `src/engine/live.ts`, engine_check 0 %).
Build: `node scripts/live.mjs <short>` (bundle in out/live/, `--watch` for auto rebuild). New short = `src/videos/<name>/live.ts` +
`live/<name>.html` + project.json live.page.

**Why:** Studio lagged; the lag was character card canvases (up to 3360x4200) re-uploaded per pose change, not post effects.
**How to apply:** `Pool.res` (engine/act.ts, default 1) — live page uses 0.15 while playing, sharp (~0.41) 150 ms after pause.
User confirmed smooth playback 2026-11-13 (first pass through each scene still warms up shaders). Open with hub_live; notes via hub_notes.
Related: [[cartoon-short-build-source]], [[edison-tesla-short]].
