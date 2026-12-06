---
name: check-in-live-preview-only
description: "Cartoon shorts: check changes in the VideoHub live preview, never with headless frame grabs or renders"
metadata:
  type: feedback
---

2026-11-19 (V-2 ride): I checked fixes with `scripts/livegrab.mjs` grabs through render_lock.sh; the user asked "why are you
rendering instead of just using video hub to live preview and check?"

**Why:** grabs read as renders to the user (slow, the render lock, the PC busy); the live preview already plays the code.

**How to apply:** after a fix, run camcheck (no render) and look at the live page itself (hub_live / the live/<name>.html page
seeked with window.renderOut in the browser pane); no livegrab, bench stills or Remotion renders unless the user asks. This
overrides the "verify with livegrab" line in [[v2-ride-short]]. Related: [[load-cartoon-skill-first]].

2026-11-19 (heist): a whole-film verifier round 1 needed 21 contact sheets built frame by frame in the live page (~15 min); when
I started a full second set for round 2 the user said "just use the damn live preview man". Round 2 and later checks = look at
the fixed spots in the live page (a handful of renderOut frames), never a whole-film sheet set again unless asked.

2026-11-20: the user skipped CORE's rendered "sequence sheet" step on purpose: rendering it is slow, and the live preview shows
the same thing at once. Plan approval (the animatic idea, 2026-11-20 pipeline talk) must also happen in the live page, never
as rendered sheets.

2026-11-20 (bunker, /cartoon-auto): I still livegrabbed a per-shot sheet and told the world agent to grab frames; the user asked
again to use the live preview. Under /cartoon-auto too: agents (no browser tools) only run the no-render gates; the orchestrator
looks in the live page. The cartoon-auto VERIFY step's livegrab lines conflict with this: ask the user before that step.

2026-11-20 later (bunker): after 3 blind rounds the user chose "agent with quick grabs": a world/builder agent (no browser tools) may grab <=6 frames at 0.3 of only the shot it fixes, via render_lock, to see its own work. Whole-film grabs and renders stay off.

2026-11-20 22:25 (bunker): the user ("it can't wait for blender", "grab it from the live preview"): small self-check grabs of the live page (livegrab.mjs, <=6 frames at 0.3) run WITHOUT render_lock.sh, beside a Blender render. Full/chunk/Blender renders still go through the lock.
