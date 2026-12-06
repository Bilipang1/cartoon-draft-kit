---
name: camcheck-is-not-a-check
description: "camcheck PASS only means the camera isn't too fast; never report a section as checked/fixed on it, never build many sections in one run"
metadata:
  type: feedback
---

camcheck only measures camera speed and blur. It says nothing about acting, clipping, props, staging or readability.

**Why:** 2026-11-19 the user found "100s of errors" in the V-2 short after the button press. That whole stretch (S3-S10, ~1350
frames) was built in ONE session in about 45 minutes while racing a usage limit (Round 9). The only check was camcheck. The Opus
verifier was stopped before it reported, and later rounds only touched frames 0-470. The log still said "camcheck PASS" for every
section, so the work looked checked when nobody had looked at it.

**How to apply:** build one section at a time and show it before starting the next. Before calling a section done, look at a live
grab every 2-4 frames myself (clipping, hands, props, facing, what the viewer reads). In reports, say what was actually looked at,
and write "not reviewed" for anything that wasn't. Related: [[v2-ride-short]], [[verifier-two-rounds-max]], [[smooth-every-frame]].


Index note (moved from MEMORY.md 2026-12-01): camcheck PASS = camera speed only; one section at a time, look at every 2-4 frames, say "not reviewed"
