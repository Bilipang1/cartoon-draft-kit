# FAST PIPELINE: what was built, what it cost, what still failed (2026-11-21)

Built from `HANDOFF_2026-11-21_fast-pipeline.md` by a fresh session, while the other session kept fixing bunker.
Verdict: the pipeline exists and a scene now costs about 163k tokens and 8 minutes. The 3.5M / 3-4 h target for a
whole film is NOT proven: the checker + fix-round half of the loop was not run, and no whole film has gone through it.

## What exists
| thing | where | proof |
|---|---|---|
| One file per scene (template + merge) | `src/videos/_template_scenes/`, `src/videos/_fast/film.ts`, `node scripts/new_short.mjs <name> --scenes` | two shorts run on it (`fastshots` 11 scenes, `fasttoy` 2 scenes); every old gate runs on them unchanged |
| Scene stubs, scene list, solo views | `node scripts/scenes.mjs <name> [--plan]` | a film always loads while scenes are being built |
| Per-scene gate and look | `node scripts/scene.mjs <name> <NN> gate` (~20 s) / `look` (~15 s) | ran on a scene while another scene's file was broken on purpose; two gates ran at once |
| 10 shot recipes for the tall frame | `src/videos/_fast/shots.ts` | one worked scene each in `src/videos/fastshots/scenes/`; sheets `out/fastshots/look/0-599/sheets/` + `out/fastshots/chk/` |
| Framing gate (no render) | `node scripts/framecheck.mjs <name>` (`--selftest`) | lens maths matches a real THREE camera to 1e-11; solver 400/400; it caught 3 of my own recipes |
| Stand-ins, labels in the user's picked style, the API on one page | `src/videos/_fast/standin.ts`, `labels.ts`, `CRIB.md` | compile; labels not yet used in a scene |
| Scene agent | `.claude/agents/cartoon-scene.md` | 2 runs (through a general agent: a new agent type only loads in a new session) |
| Planner limits + check | "FAST plan" in `cartoon-planner.md`, `node scripts/fast_check.mjs <name>` | passes the toy plan; no planner agent has used it yet |
| The command | `/cartoon-fast <name>` (`.claude/commands/cartoon-fast.md`) | NOT run end to end |
| Gate loose ends | camcheck `--face` now comes from the recipe (`pushFace`), via scene.mjs; a row split in two takes passes plan_check when the plug exports `ROWS`; bugcheck LENSSTARE proven on `fastshots` scene 11 | |

Untouched: `src/engine/`, `/cartoon-auto`, `src/videos/bunker/`, `out/bunker/`. `new_short.mjs` also had a bug fixed (it
failed on Root.tsx's CRLF line ends). `plan_check.mjs` gained the opt-in `ROWS` rule; shorts without it behave as before.

## Measured (the 2-scene toy `fasttoy`, 200 frames; log `out/fasttoy/LOG.md`)
| step | tokens | minutes |
|---|---|---|
| scene 01 build (he runs out and hides), 2 look rounds | 158,504 | 6.6 |
| scene 02 build (the bomb lands), 2 look rounds, a hero prop | 168,529 | 8.6 |
| the two side by side | 327,033 | ~9 wall |
| a scene gate / a scene look / a 600-frame look | 0 | 20 s / 15 s / 13 s |
Bunker night for comparison: a section builder = 400-540k tokens and 36-46 min for 5-11 rows, and came back weak.

## What the picture was like after ONE build each (my read of every 3rd frame, `out/fasttoy/look/0-199/sheets/`)
- Scene 01 works: frame 0 has him big and whole with the building behind, the look back reads (f27-33), he climbs
  into the hatch, sinks into the dark and the lid lies shut by f96. Weak: the run reads as a jog; the hand on the lid is small.
- Scene 02 works: one fat yellow bomb, a third of the frame on "bomb" (f102-117), the hit on f174, the dust ring, a held
  last frame. Weak: the bomb is about 13 % of the frame from f129 to f171; the hatch only enters at f141, after
  "lands" (f132); the flash is a plain white disc; the bomb stands whole in the ring at the end.
- Nothing here was seen by a second pair of eyes. No user has looked at it.

## What failed or is not proven
1. The verifier + ONE fix round per scene were NOT run on the toy: the weekly all-models limit was at 98 % and shared
   with the bunker session. So "one fix round lands a scene" is still last night's finding, not this pipeline's.
2. No whole film, no planner run, no shared-world agent run, no `/cartoon-fast` run. The toy's plan and world were
   written by hand (2 rows, blocks).
3. Both scene agents UNDER-reported their own tokens (75k and 110k said, 158k and 169k real). Log only the harness's numbers.
4. Scene 01 failed its gate because of the WORLD (a solid hatch block), not the scene. It was fixed between waves with
   no agent. Two world rules came out of it, now in the crib and the command: a hole someone goes into is a real
   opening; set pieces the cast goes into or behind are named in `keepNear`, or the engine hides them.
5. Recipes: a wide thing can never be big in a tall frame (a 2.4 m map shown whole is 1/3 of the height; a whole ring
   tops out near 45 %). The recipes now say so; the gate fails a subject that ends up small. `followDown` cannot show a
   big bomb AND its target at once: the scene agent had to choose. `craneUp` passes through a stretch of empty ground
   when the far area starts far behind the near thing.
6. This pipeline cuts on every sentence. The older rule (one continuous take per place) is only kept where the plan
   writes a pose join. Nobody has judged how a 13-cut film feels.
7. Labels and arrows (`labels.ts`) are copied from bunker but no scene has used them yet.

## The estimate for a whole film (13 scenes, ~60 s), NOT measured
| part | tokens |
|---|---|
| storyboard + hooks + plan (last night's numbers) | ~215k |
| shared world, one agent | ~300k (a guess) |
| 13 scene builds x 163k | ~2.1M |
| 13 verifier looks x 60k | ~0.8M |
| fix rounds: every scene x ~120k / only half of them | ~1.6M / ~0.8M |
| whole-film verifier + top fixes | ~0.3M |
| TOTAL | ~5.3M with a fix round on every scene; ~4.5M on half; ~3.7M with no fix rounds |
Wall time: 4 waves of 4 scenes at ~9 min build + ~2 min checks + ~8 min fix = ~80 min, plus board, plan and world:
about 2.5-3 hours with the user's hook pick. So the HOURS target looks reachable; the TOKEN target (3.5M) does not,
unless fix rounds are kept to the scenes that need them.

## What decides 2-3 films a day
- Hours: yes, likely (2.5-3 h a film).
- The 5-hour limit (~3M): one film does not fit in one window with every fix round; it needs a reset in the middle or account 2.
- The WEEKLY all-models limit is the real ceiling: it stood at 98 % today. At ~4.5M a film, two films a day is ~63M a
  week on one account. Check what the weekly limit really is before planning on 2 a day per account.

## Cheapest next cuts (not built)
- One look round by default in the scene agent, a second only if the first shows something broken (each scene used two).
- One verifier per WAVE (3-4 scenes' sheets in one agent) instead of one per scene.
- A fix round only for scenes the verifier calls broken or weak on a VO word (already written into `/cartoon-fast`).

## Next
The first real script + VO through `/cartoon-fast <name>` in a NEW session (so the `cartoon-scene` agent type loads) is
the test. It logs tokens and minutes per step in `out/<name>/LOG.md`. `cartoon-short/CLAUDE.md` still routes a new
short to `/cartoon-auto`: that line was left alone (a rules file: the user's yes).
