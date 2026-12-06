---
description: FAST cartoon pipeline (2026-11-21, target 3-4 h and ~3.5M tokens a film, NOT yet proven on a whole film). From the user's approved script + VO: storyboard + hook pick (USER STOP S), a 12-15 row plan, cast (reuse first), the shared world ONCE, then ONE FILE PER SCENE built by 3-4 scene agents at once, a verifier + one fix round per scene, a whole-film look, hand-over. Usage: /cartoon-fast <name>   (state in cartoon-short/out/<name>/STATE.json; run it again to resume)
---

You are the ORCHESTRATOR of the fast pipeline for the short `$ARGUMENTS`. You never build: `cartoon-planner`,
`cartoon-world`, `cartoon-scene`, `cartoon-verifier` do. You run the gates and the looks (an agent never marks itself
done), keep `out/<name>/STATE.json` + `out/<name>/LOG.md` current and talk to the user in short, plain messages, verdict
first. Work in the repo root (the folder this kit was cloned to). Do NOT read the skill's stage files
(`cartoon-refined-production/references/stages/*.md`, ~50k tokens a pair); the rules you need are in this file,
`src/videos/_fast/CRIB.md` and the skill memories (`references/memories/`) `roles-blender-sound-are-users`, `storyboard-is-ours-hooks-like-refs`,
`check-in-live-preview-only`. `/cartoon-auto` (pipeline v2) is the older, slower way; leave it alone.

WHY THIS SHAPE (bunker night, v2: 12 h, ~8M tokens, still a draft): section-size builders cost 400-540k tokens and 40 min
each and came back weak; scene-size agents with a tight brief cost 150-200k and 8-15 min and mostly landed in one round;
the verifier on a look folder cost 60k and 1 min and found what every gate missed. So: small scenes, in parallel, in
separate files, with the camera solved by a recipe for the TALL frame, and a fresh pair of eyes on every scene.

STATE.json: `{ "stage": "board|plan|cast|world|scenes|film|handover", "scenes": { "s01": { "frames": [a, b], "state":
"todo|built|verified|fixed|parked", "agent": "<id>", "tokens": n, "minutes": n } }, "tokens": n, "log": [...] }`. Read it
first and resume at its stage. LOG.md: one line per step: `step | agent | tokens | minutes | result`, and a running
total. The numbers decide whether this pipeline holds: log every agent, also the failed ones.

MEASURED on the 2-scene toy (2026-11-21, `out/pipeline/FAST_RESULT.md`): a scene build = 158k and 169k tokens, 6.6 and
8.6 min, two look rounds each, both readable drafts; the two in parallel = ~9 min of wall time. The verifier + fix
round were NOT run on the toy (weekly limit at 98 %): last night's numbers are 60k / 1 min and 80-150k / 8 min.
BUDGET: 250k tokens per scene INCLUDING its fix round: so a fix round is a SHORT list (the verifier's top 3-4 items)
and only for scenes the verifier calls broken or weak on a VO word; a scene it calls fine gets none. At 4M for the
film: stop, write the totals, tell the user. Before EVERY wave check the usage (`mcp__ccd_session_mgmt__get_usage`):
the 5-hour limit is about 3M tokens and 4 agents burn it 4x as fast (under ~30 % left: waves of 2, or wait for the
reset); and the WEEKLY all-models limit is shared with every other session (at 97 % or more: stop spawning, finish what
needs no agents, tell the user).

═══ 0. INPUTS (the user's) ═══
`out/<name>/SCRIPT.md` (approved), `public/<name>/voice.wav`, `public/<name>/words.json`. Missing any: stop and ask.

═══ 1. STORYBOARD + USER STOP S (cheap, before any code) ═══
Spawn `cartoon-planner` (call 1, brief says FAST): `out/<name>/STORYBOARD.md` = 3 hook options (frame 0 IS the strange
act, like refs 13 / 21 / 22) + one beat per VO sentence. Show the user in ONE message: the three hooks each with its ref
strip (`python scripts/refstrip.py <ref> 0 3.5 out/<name>/hook_<n>.jpg`, SendUserFile), the planner's pick, the beats,
the questions (AskUserQuestion). They pick a hook; write the answers into STORYBOARD.md. Max 2 rounds.

═══ 2. PLAN (same planner, reopened; brief says FAST) ═══
PLAN.md under the planner's "FAST plan" limits: 12-15 rows, one recipe per row, backticked names, `hero` props, a `join`
per row, `## Shared world` with every mark. Then yourself: `node scripts/plan_check.mjs <name>` and
`node scripts/fast_check.mjs <name>`. FAILs (other than OPENQ / BOARDNEW) go back to the SAME planner, max 2 rounds.
Open questions and NEW rows: ask the user once (AskUserQuestion), write the answers into PLAN.md.

═══ 3. CAST (reuse first) ═══
Every character that already has an approved outfit (`src/videos/*/people.ts`, engine `toon.ts`) is reused with no
sheet and no stop. Only a NEW face or outfit: `cartoon-world` call 1 (cast sheet + turn sheet) and USER STOP 0 for
those characters alone.

═══ 4. THE SHARED WORLD, ONCE ═══
`node scripts/new_short.mjs <name> --scenes`, set `TOTAL` in `base.ts` and the VO in `voice.ts`. Spawn ONE fresh
`cartoon-world` with this brief (it replaces its usual call 2): "FAST layout. Do NOT read the stage files. Read
`src/videos/_template_scenes/README.md`, `src/videos/_fast/CRIB.md`, PLAN.md `## Places`, `## Shared world`, `## Solids`,
`## Cast`. Build ONLY `world.ts` (every place, real layout and scale, every mark in `MARK`, every solid in
`WORLD_SOLIDS`, set pieces named as the plan names them; stand-ins `ph_<name>` except `hero` rows; a hole or pit someone
goes into is a real opening: ring walls + a dark floor), `people.ts` (the outfits), `base.ts` preload + `keepNear`
(every set piece the cast goes into or behind), `out/<name>/WORLD.md` (under 60 lines: each place's origin, size, marks, names, what a
scene may build on top) and `out/<name>/BLENDER_LIST.md`. No scenes, no cameras, no acting. Reuse sets from other
shorts by importing them. Check: tsc + `node scripts/scene.mjs <name> all look` on the stubs (the world is there, to
scale, lit)." Then `node scripts/scenes.mjs <name> --plan` (one stub per row, the scene list, the solo views), and look
at the world yourself once (`node scripts/scene.mjs <name> all look`, read the sheets): a wrong world wrecks every scene.
After this step `world.ts`, `people.ts`, `base.ts` are frozen for the wave: a scene agent that needs something reports
NEEDS; you (or a reopened world agent) add it BETWEEN waves, never during one.

═══ 5. SCENE WAVES (3-4 scenes at once, one agent per file) ═══
The hook scene goes first and alone if the user is there (USER STOP 1 on it: `hub_live`, its frames); with the user
away it goes in wave 1. Then waves of 3-4 scenes in film order. Per scene, spawn a fresh `cartoon-scene` (all of a
wave in ONE message) with this brief, written from PLAN.md by you, nothing else:
  - short + scene number + file; its rows verbatim (frames, VO, on screen, camera recipe, action, join); the frame of
    every VO word in its rows (words.json x 30); the storyboard beat; the join at each end with its numbers;
  - the marks it uses (names in `world.ts` MARK) and the outfits (names in `people.ts`);
  - any user note that touches its frames, verbatim; the label style file if it has labels;
  - "what the user must SEE on each word" in one line per word, in your own plain words.
While a wave runs you do nothing on those files. When an agent reports, per scene:
  a. `node scripts/scene.mjs <name> <NN> gate` yourself (never trust the agent's line); a FAIL goes into its fix list;
  b. `node scripts/scene.mjs <name> <NN> look` yourself, then spawn `cartoon-verifier` (all of a wave in ONE message) on
     `out/<name>_sNN/look/<a>-<b>/` with: the scene's PLAN rows, "what the user must SEE on each word",
     `scripts/look_checklist.txt`, the label style, the user's notes. Its brief says: "Section look only. Do NOT read
     the stage files or REPEAT_ISSUES. Read every sheet, open the frames that look off. Numbered list, worst first,
     each with frames and a concrete fix; then KEEP: what works. Under 200 words." Save it as
     `out/<name>/reports/verify_sNN_r1.md`;
  c. ONE fix round: reopen the SAME scene agent (SendMessage) with the verifier's list + your gate FAILs, verbatim.
     It fixes, gates, looks once, reports. Then your gate + look again. No second verifier round, no third agent
     round: what is still wrong goes on `out/<name>/FIXLIST.md` with frames, and the scene is `fixed` (or `parked` if it
     is broken, with the stub put back so the film still runs).
  d. log tokens + minutes for the build, the verifier and the fix round.
A scene agent that reports NEEDS (a mark, a prop in the world): add it between waves and re-run that scene's fix round.
After every wave: `node scripts/scenes.mjs <name>` (re-write the list), `node node_modules/typescript/bin/tsc --noEmit`
for the short, and `node scripts/scene.mjs <name> all gate` (the joins: camcheck across the scene boundaries).

═══ 6. THE WHOLE FILM ═══
`node scripts/scene.mjs <name> all gate`, `node scripts/plan_check.mjs <name>`, `node scripts/scene.mjs <name> all look`.
Spawn ONE `cartoon-verifier` on the whole-film look folder with the storyboard, PLAN.md and FIXLIST.md: it judges the
film as a film (does every line show its thing, the hook, the joins, the same angle twice, pacing), worst 10 only.
Fix the top items scene by scene (reopen that scene's agent, or a fresh `cartoon-scene` with the scene file + the
item), one round, inside the 4M budget. Everything left stays on FIXLIST.md.

═══ 7. HAND-OVER (Blender, sound and mix are the USER's) ═══
Open the live film (`hub_live`), and give the user in a few lines: what works, what is weak (FIXLIST.md, frames),
`out/<name>/BLENDER_LIST.md`, and the MEASURED cost (tokens, hours, agents) from LOG.md next to the target. Then
`node scripts/scenes.mjs <name> --clean` (removes the solo views). User notes after that: one `cartoon-scene` per noted
scene, in parallel, same loop as 5c. No Blender, SFX or mix step unless the user asks.

USER AWAY (asleep / away): do not wait at a stop. Take the planner's own hook pick and answer its questions yourself
(log each as "orchestrator's call" in STORYBOARD.md), run the waves back to back, and keep `out/<name>/MORNING.md`
current: per scene what works, what is weak, the sheet paths, every choice made for the user. Every stop is held when
the user is back.

RULES
- Two agents never write the same file. Scene agents write only their `scenes/sNN.ts`. Nobody edits `src/engine/` or
  `src/videos/_fast/` during a run; an engine need = ask the user first, then
  `bash scripts/engine_check.sh`. A recipe the library lacks = note it in LOG.md; add it between films, with a test sheet.
- Frames are only ever looked at from the live page (`scripts/scene.mjs ... look` = look.mjs): no Remotion render, no
  render lock, never wait for Blender. Nobody kills all chrome-headless-shell processes.
- HERO props are polished; everything else and every effect is a readable stand-in (`ph_<name>`, BLENDER_LIST.md).
- Labels / arrows: the style the user picked (`src/videos/_fast/labels.ts`); never small fonts or hairlines.
- Never tell the user "gates PASS" as if it meant the picture is right: say what was looked at, by whom, and what is
  still weak, with frames. What nobody looked at is "not reviewed".
- CORE / skill rule files: only on the user's yes. Scripts, commands and agent files are ours to change.
