# Cartoon pipeline v2: VO in, film out (plan, agreed with the user 2026-11-20)

Skill for this pipeline: `.claude/skills/cartoon-refined-production/` (a copy of cartoon-3d-short; the original stays
as it was, except the CORE §1 order line the user approved earlier on 2026-11-20).

## Why
401 VideoHub notes (Edison, Ghost, bell, V-2, heist), rough split by eye (±5 %):
- ~25 % mechanical bugs (legs in floors, hands through heads, floating / unattached props, sliding, spawns, twitching hands, line glitches)
- ~30 % re-plans and staging (the user writing the real storyboard in notes after the build)
- ~25 % framing and camera (too zoomed in, extreme sides, boring / robotic camera, unwanted dissolves)
- ~20 % taste (acting, world, look, pacing)
- ~70 notes say "again / still / I told you" (fixes that came back).
Steps 6-9 (world, storyboard, blockout, notes loop) are where the time goes. Goal: 2-3x output at the same quality bar.

## The flow (YOU = the user's two stops)
1. YOU: approved script + recorded VO (unchanged).
2. AUTO, Planner: word timings → the list of places → the shot table (PLAN.md) from script + VO + the plan checklist +
   the camera-move library. Each set / prop is marked "reuse (fits the place and era)" or "build new". A place is
   built only when the story needs it.
3. AUTO, World Builder: builds the world properly for the listed places: real layout and scale (rooms, walls, doors,
   windows, stairs, streets, landmarks), architecture, main furniture, real textures, basic light direction, extras
   placed. Reused sets where they fit. Small dressing waits for step 6.
4. AUTO, Builder: the LIVE ANIMATIC inside that world: final-ish camera moves and timing, characters placed, facing,
   walking their paths, entering / leaving, big actions as key poses; hand props as stand-ins; VO line + shot number on
   screen. Gates: camcheck + plan_check + bug gate (world contact). No render, ever.
5. YOU, stop 1: notes on the animatic in VideoHub live. Scene, camera, action and direction are judged HERE.
   Approved shots are LOCKED (a fix on shot 7 cannot touch shot 6).
   A shot that keeps failing:
   - round 1: re-plan only that shot from the note, rebuild its animatic.
   - round 2: STOP building; write back 2-3 lines of what I understood (camera start → end, who does what on which
     word); the user says yes or corrects a word.
   - round 3: the user shows instead of tells: pen drawing on the VideoHub frame, a ref timestamp, a camera-library
     move by name (optional later: a "director mode" in the live page where the user sets camera keys).
   - still stuck: park the shot with its notes, the rest of the film carries on.
   Every round-3 shot adds a line to the plan rules about what was misread.
6. AUTO, full build, one SECTION (one place / time, ~3-6 shots) at a time. The Section Builder turns the locked
   animatic into the finished three.js film WITHOUT changing camera, timing or staging:
   real props + set dressing, extras doing activities, full acting between the approved key poses (engine gait,
   arms library, props attached to hands, expressions, mouths, blinks, laughs, micro-movement), contact (feet on
   floors, squeeze through doors, hands on surfaces), small effects, lighting good enough to read (look notes →
   BLENDER_LIST.md). If an action does not fit (e.g. the climb needs more frames than the VO gives), it STOPS and
   flags it; it never improvises. Then the bug gate; up to 3 fix loops, then stop with frame + bug + what was tried.
7. AUTO, Verifier: ONE pass over the whole film (max 2 rounds), taste + the 17 repeat issues, only what scripts
   cannot judge.
8. YOU, stop 2: notes on the full film (acting, look, details). The fix agent applies them; each fixed note becomes a lock.
9. Blender + SFX + deliver (unchanged; works fine).

## Agents: how they don't mess up, lose context or waste tokens
Two kinds of context:
- chat history (tool dumps, attempts, long reads): DROPPED. Each agent starts fresh and ends after one job.
- project knowledge (decisions, approved plan, locks, rules): KEPT IN FILES every agent reads at start.
  Today decisions live in chat (CORE: the user's shot notes are "often only in the session transcript"), so a
  credit cut-off or compaction loses them (note #340: the dissolve came back).

Files per short, `out/<name>/`:
- `PLAN.md`: the approved shot table = the contract.
- `STATE.json`: stage, sections done, locked shots, open notes. A new session resumes from it.
- `locks.json`: fixed notes as tests (time range + rule).
- `LOG.md`: what happened, tokens per stage.

| Agent | Reads | Writes | Never touches |
|---|---|---|---|
| Orchestrator (main session) | STATE | STATE | code; it never builds |
| Planner | script, words.json, PLAN rules, camera library, set/prop catalog | PLAN.md | code |
| World / Section Builder | BUILD rules, its section's rows, locks, engine cheat sheet, worked examples | `src/videos/<name>/` | `src/engine/` (hook-blocked), other sections, camera/timing |
| Verifier (Opus HIGH) | TASTE rules, section plan, live-page frames | its report | everything (read-only) |

Rules: SPLIT BY JOB, NOT SHORTENED. Every rule in CORE / LESSONS / memories / REPEAT_ISSUES is tagged by stage
(plan / world / build / look / sound / blender); an agent reads every rule of its stage word for word and skips the
rest (voice, captions, Blender gotchas, look-match history). Today every session reads ~34k words (~45k tokens).
A script flags a stage file when its source rule changes.

What actually stops mistakes (REPEAT_ISSUES: all 17 came back AFTER they were written rules; reading alone fails):
1. the exact job: approved shot rows (frames, word, camera, action), no vague instructions;
2. rules turned into code: engine gait / arms / turnTo / contact fit(); the brief says use them, never re-invent;
3. worked examples: pointers to approved takes (a door action = bell sheriff locking the door);
4. checks on the result: bug gate, camcheck, plan_check, locks; the orchestrator runs them, an agent cannot mark
   itself done;
5. the verifier for taste.
Each rule moved into code or a check drops out of the reading.

Calls per short: 6-8 (user agreed 2026-11-20; every agent start costs ~100k tokens of setup, measured on a test agent):
- 1 Planner, REOPENED (SendMessage, keeps its memory) for every re-plan, never a new one.
- 1 Builder call for world + animatic.
- 3-4 Builder calls for the sections, 2-3 sections each (one setting: SECTIONS_PER_CALL, default 2, max 3).
- the bug-gate fix loops reopen the SAME builder (no new setup).
- 1 Verifier (2 rounds inside it). Notes rounds: 1 fixer per round, as today.
Safeguards for the bigger calls (built into the builder brief, not optional):
- a fresh builder for every call; never more than 3 sections in one.
- the builder runs `node scripts/bugcheck.mjs <name> --from a --to b --step 2` + camcheck itself after EACH section inside its
  call and fixes before starting the next, so a mistake cannot spread across sections; the main session re-runs both at
  the end of the call (an agent never marks itself done).
- if a call fails, only its own sections are rebuilt (backup of its files first, LOG says which).
- the pilot compares the last section of each call with the first (bug-gate hits + the user's notes); if later sections
  are worse, SECTIONS_PER_CALL drops to 1.

Token controls: one builder at a time (never two on the same files); same brief prefix per builder call (cached);
scripts check, eyes only on flagged frames; caps (3 fix loops / section, 2 verifier rounds / film, then ask);
strict scope per brief ("only these shots; report anything else"); fixed-format agent reports; tokens logged per stage;
Opus for plan / build / verify, cheaper models only for mechanical jobs (notes → locks).

To confirm before relying on it:
- the skill's gotcha "sub-agents can't write report files in this harness": test that a sub-agent can write code files.
- whether an agent definition can preload a skill; else each agent file names its exact rule files.

## Build order (each item tested before the next)
1. bug_gate: per frame, bodies / hands / held props vs the set's real meshes (not a hand-made solid list), held prop
   distance to its hand, floating props, hand jitter, feet on any floor (not only y = 0). Calibration: must flag the
   frames of old notes (bell #118 #130-132 #152 #179, heist #13 #18 #22 #31 #43 #58, rocket #264 #267 #268 #294 #344).
2. locks: VideoHub notes.json fixed notes → out/<name>/locks.json → lock_check in the gate.
3. plan_check + animatic mode: each VO line has a shot and a named on-screen noun; characters in a talk face each
   other; one take per place; dissolve only between places; no hold > ~2 s without a move; VO line overlay in the live
   page; stand-in hand props (engine edit: user's yes + engine_check + the two-account check).
4. camera-move library + framing solver: 10-15 named moves from refs + approved takes; solver holds subject size /
   position bands (engine camera.ts: user's yes).
5. rules split by stage inside the refined skill + the sync script.
6. agent files `.claude/agents/cartoon-{planner,world,builder,verifier}.md` + `/cartoon-auto` (pattern of
   run-shorts.ps1 / make-shorts) with STATE.json; stops at steps 5 and 8. Changes cartoon-short/CLAUDE.md "Built by
   ONE agent" (user's yes).
7. Pilot on the next short. Success = < 50 notes on the full film and fewer rounds than bell / heist.
