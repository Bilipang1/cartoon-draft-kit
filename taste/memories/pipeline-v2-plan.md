---
name: pipeline-v2-plan
description: "Cartoon pipelines: v2 = /cartoon-auto (slow, 12 h a film); FAST = /cartoon-fast <name>, BUILT 2026-11-21, one file per scene, not yet run on a whole film"
metadata:
  type: project
---

2026-11-20 the user said steps 6-9 (world, storyboard, blockout, notes loop) eat the time and tokens. They want all four fixes
(live animatic gate, bug gate, camera library + framing solver, locked notes) plus automation: "just give the VO and you do
all the things". They worry that more agents means more tokens and unneeded work.

Plan: cartoon-short/out/pipeline/PIPELINE_v2.md. Sequential sub-agents (planner / one builder per section / verifier) with
scripted gates and hard caps; never parallel builders. CORE §1's order line was changed to the live animatic on the user's
"okay" (2026-11-20). The CLAUDE.md "Built by ONE agent" rule now excepts /cartoon-auto (user "build everything", 2026-11-20).

**Why:** the next session needs to know what was agreed and what is still waiting on the user.
**How to apply:** build in the file's order, one item per go-ahead. Engine items (animatic mode, camera solver) need the
user's yes plus the two-account check. Related: [[check-in-live-preview-only]], [[camcheck-is-not-a-check]], [[anti-clip-solver]].

2026-11-20 later: skill copy `cartoon-refined-production` made (edit the copy, not cartoon-3d-short). Bug gate built
(scripts/bugcheck.mjs, no render, no engine edit; three-mesh-bvh installed on the user's yes). bell PASS; real catches: rocket
civ2 feet in the road f222-236, heist cop head through the car roof f1126. Open: planned air time (airOf export), unchecked
heist SUNK/FLOAT frames. Start any new session from cartoon-short/out/pipeline/HANDOFF_2026-11-20.md.
Session 2 (same day): handoff step 1 done + checker calibrated (feet visibility, small solids = ground); bell PASS; what's
left on rocket/heist is planned air (needs airOf, handoff step 2) plus real bugs (civ2, heist cops, grannyQ on a plinth).
Step 2 airOf DONE on the user's yes (plug export, runner entry file); step 3 (HAND/TWITCH -> FAIL?) handed to a fresh
session. User rule: hand off big next steps to a FRESH session (handoff file, not a fork) and keep a session under ~500k context.
Sessions 3-5 (same day): HAND/TWITCH stay JUDGE; locks (locks.mjs + bugcheck), plan_check (PLAN.md format, talk check),
animatic mode (?animatic=<short>, hold "stand"), camera library src/engine/moves.ts (+ moves_test.mjs), rules split
(rules_split.mjs -> references/stages/*.md), agents cartoon-* + /cartoon-auto all built; engine_check 0 % change. Next =
the pilot on the user's next short. Details: HANDOFF_2026-11-20.md Sessions 3-5.
2026-11-20 pm (refs 21/22 session, user yes): /cartoon-auto now has 3 stops (cast sheet = world agent call 1, animatic,
film); PLAN.md `## Solids` + plug SOLIDS + placeholders (`ph_<name>`, BLENDER_LIST.md) checked by plan_check
(NOSOLIDS/SOLIDCODE/PHLIST/PLACEWHIP); verify step runs scripts/motioncheck.py (picture motion vs refs 21/22);
moves.ts gained calm, mechanismFollow, passBy, topDown, toolPov, macro, factProp+rackFocus, timeDrift. Lighting stays
blockout (Blender finishes it). Still untested end to end.

2026-11-20 night, pilot fixes BUILT (user "Yes, build it"): `scripts/look.mjs <name> a b` = EVERY frame from the VideoHub
page (user rule: grabs only from the VideoHub live preview; every frame through the lookpix.py pixel pass, every 3rd frame on
the sheets the agents read, to save tokens: user asked for that the same night); bugcheck CARDROLL / LENSSTARE / SHOWN (backticked `on screen` names); camcheck one-take joins; plan_check storyboard
+ open-question FAILs; /cartoon-auto now storyboard-in, one section per animatic stop, fresh agent per section. Proven on
backup A2 via `LIVE_SRC=`. List + what is NOT done: cartoon-short/out/bunker/HANDOFF_2026-11-20.md "Pipeline fixes BUILT".

2026-11-21 morning: v2 ran bunker overnight: ~12 h, ~8M agent tokens, still a draft (all six sections rebuilt once, fix
list open). User: "I need 2-3 videos a day not 1 in 2-3 days" -> asked for a handoff so a FRESH session rebuilds the
pipeline for speed: cartoon-short/out/pipeline/HANDOFF_2026-11-21_fast-pipeline.md (one file per scene, a cartoon-scene
agent, 3-4 scenes in parallel, tall-frame shot recipes, 12-15 plan rows, new /cartoon-fast; target 3-4 h and ~3.5M tokens
per film, unproven). Measured: section-size builders = 400-540k tokens / 40 min and weak; scene-size = 150-200k / 8-15 min;
verifier = 60k / 1 min and finds what gates miss. Start any pipeline-speed session from that handoff.

2026-11-20 bunker pilot: the user accepts the animatic as a draft for acting, but its CAMERA and SCENE (staging, composition, positioning) must be right before approval, else the errors carry into the build. Pilot ran 4 rejected versions: storyboard must come from the user before planning; the world agent built blind; go section by section.

2026-11-21 midday, FAST pipeline BUILT by a fresh session (result + costs: cartoon-short/out/pipeline/FAST_RESULT.md):
`/cartoon-fast <name>`; one file per scene (`new_short.mjs <name> --scenes`, `src/videos/_fast/`: film.ts merge, shots.ts
10 tall-frame recipes, CRIB.md, labels.ts); `scripts/scenes.mjs` (stubs + solo views), `scripts/scene.mjs <name> <NN>
gate|look`, `scripts/framecheck.mjs` (the subject box per shot), `scripts/fast_check.mjs` (plan limits); agent
`cartoon-scene`. Measured on a 2-scene toy (`fasttoy`): 158k + 169k tokens, 6.6 + 8.6 min, ~9 min side by side, both
readable drafts after one build. NOT run: the verifier + fix round on the toy, a planner / world agent, a whole film.
My estimate for a film: 2.5-3 h, ~4.5M tokens (over the 3.5M target). The WEEKLY all-models limit (98 % that day) is the
real ceiling for 2-3 films a day, not the hours. Run the first real script through /cartoon-fast in a NEW session and
read its LOG.md. `cartoon-short/CLAUDE.md` still routes new shorts to /cartoon-auto (ask the user before changing it).


Index note (moved from MEMORY.md 2026-12-01): /cartoon-fast <name> built 2026-11-21 (one file per scene, ~163k tokens + 8 min a scene on a toy; no whole film yet; out/pipeline/FAST_RESULT.md); /cartoon-auto = the slow v2
