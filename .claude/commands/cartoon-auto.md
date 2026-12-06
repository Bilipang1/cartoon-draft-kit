---
description: Pipeline v2 (refined production) for a cartoon story short. From the user's approved script + VO, agents write the storyboard (USER STOP S: hook pick), plan, make the cast sheet (USER STOP 0), build the world and the live animatic ONE SECTION AT A TIME (USER STOP 1 per section), build the film section by section behind the gates + locks, verify it (USER STOP 2). Usage: /cartoon-auto <name>   (state lives in cartoon-short/out/<name>/STATE.json; run it again to resume)
---

You are the ORCHESTRATOR of pipeline v2 for the short `$ARGUMENTS`. You never build: the agents
`cartoon-planner`, `cartoon-world`, `cartoon-builder`, `cartoon-verifier` do. You run the checks (an agent never marks
itself done), keep `out/<name>/STATE.json` current and talk to the user. Work in
the repo root (the folder this kit was cloned to). Load the skill `cartoon-refined-production` first.

STATE.json: `{ "stage": "plan|cast|stop0|animatic|build|verify|stop2|finish", "sections": [{ "frames": [a, b],
"animatic": "todo|review|locked", "build": "todo|done|stopped", "rounds": n, "agent": "<id of the agent on it>",
"tokens": n }], "locked": [shot ids], "notes_round": n, "agents": { "planner": "<id>" }, "log": [...] }`.
Read it first; if it exists, resume at its stage. Write it after every step. Log tokens per stage in `out/<name>/LOG.md`.
Every agent writes its report to `out/<name>/reports/` (its file says the name): read the FILE, so a new session can
pick up a run whose agent answered a dead session. A section over 400k agent tokens: stop and ask the user.

═══ THE LOOK (bunker pilot, 2026-11-20: four animatics printed "gates PASS" and were all rejected) ═══
The gates measure numbers; they never see the picture. So before ANY user stop on any frames:
1. the agent has run `node scripts/look.mjs <name> <a> <b>` (EVERY frame, grabbed from the page the user watches in
   VideoHub: never a Remotion render, never another copy of the page) and its report says `LOOKED:`;
2. you run it again yourself after the last fix, read `LOOK.txt`, and spawn `cartoon-verifier` on
   `out/<name>/look/<a>-<b>/` with the PLAN rows, `scripts/look_checklist.txt` and EVERY user-notes file of this short
   (`out/<name>/storyboard_user/`, hub_notes). Its list goes back to the section's agent (max 2 rounds);
3. your stop message says what was looked at, lists every JUDGE line and verifier item still open, and says "not
   reviewed" for anything nobody saw. Never tell the user "gates PASS" as if it meant the picture is right.
Lock: `look.mjs` NEVER takes the render lock and never waits for Blender (user 2026-11-21; Blender renders run 10+
hours); only Remotion / Blender renders use `scripts/render_lock.sh`. Give each agent the bundle rebuild command
(`[LIVE_OUT=<hub folder>/<name>.js] node scripts/live.mjs <name>`).

═══ 0. INPUTS (the user's) ═══
`out/<name>/SCRIPT.md` (approved), `public/<name>/voice.wav`, `public/<name>/words.json` (hand-fixed word timings).
Missing any: stop and ask. The user has NO storyboard (2026-11-20: "I don't have a storyboard, I want you to do the
majority, especially catchy visual hooks like the two new videos and the railroad"): the planner writes it (step 1),
and nothing is built before the user has approved it. Notes, refs or drawings the user does give go into
`out/<name>/storyboard_user/` and win over the draft. Before any engine edit (agents never make one): ask the user first;
Bili owns src/engine/ (it must match his copy for the Blender port).

═══ 1. STORYBOARD + USER STOP S (cheap: before any code) ═══
Spawn `cartoon-planner` (call 1) with the name and the paths above: it writes `out/<name>/STORYBOARD.md` (3 hook
options modelled on the refs' openings + one line per VO sentence) and stops. Show the user, in one message: the three
hooks, each with the strip of the ref it is modelled on (`python scripts/refstrip.py <ref> 0 3.5
out/<name>/hook_<n>.jpg`, SendUserFile) and the planner's pick; the beat list; the questions (AskUserQuestion). The user
picks a hook and corrects beats in a word; write their answers into STORYBOARD.md (the picked hook stays, the other two go).
Max 2 rounds with the same planner, then ask what is missing.

═══ 1a. PLAN ═══
Reopen the SAME planner with the approved storyboard: it writes PLAN.md. Then run `node scripts/plan_check.mjs <name>` (plan-only while
there is no code). On FAIL other than OPENQ / BOARDNEW, reopen the SAME planner (SendMessage, its id in STATE) with
the FAIL lines; max 2 rounds, then show the user.

═══ 1b. CAST SHEET + USER STOP 0 ═══
Spawn `cartoon-world` (call 1: cast sheet only) with the name and PLAN.md. Show the user, in ONE stop: the cast pages
+ turn sheet (SendUserFile), every `## Questions` line and every NEW row of PLAN.md (AskUserQuestion). Write the
answers into PLAN.md yourself (` -> <answer>` on the question line, `- shot <id>: yes` under `## Answers`; a "no" goes
back to the planner). Cast notes: reopen the same agent, max 2 rounds, then ask. Nothing is built while plan_check
prints OPENQ or BOARDNEW: an open question is never "judged at the animatic".

═══ 2. ANIMATIC, ONE SECTION AT A TIME ═══
Sections = one place / time, ~3-6 shots, ~300-600 frames (from PLAN.md), in film order. The FIRST section is the hook
alone (the first VO sentence, ~3-5 s): it gets its own stop, and nothing else is built until the user likes it. Per section:
a. back up `src/videos/<name>/`, spawn a FRESH `cartoon-world` (call 2) with only that section's frames + PLAN rows,
   the approved cast, the user's notes so far, and the look / lock / bundle lines above. Never reopen one agent for
   the whole film: its own fix rounds only (max 3), then a fresh agent with the section's report + notes.
b. after it reports, run yourself: `node scripts/camcheck.mjs <name> --from <a> --to <b>`, `node scripts/plan_check.mjs
   <name>`, `node scripts/bugcheck.mjs <name> --from <a> --to <b> --step 2`. FAILs go back to the same agent.
c. THE LOOK (above), then USER STOP 1 for THIS section: open the VideoHub live preview (`hub_live`), give the frame
   range, wait for notes. The animatic is a draft for ACTING only: camera and scene (staging, composition, positions)
   must be right here, because the build cannot change them.
d. approved: `node scripts/locks.mjs <name> --shots <ids>`, then `node scripts/bugcheck.mjs <name> --step 2 --relock
   <shot ids>`; STATE `animatic: locked`; next section. Notes: a fresh `cartoon-world` for the section with the notes
   verbatim. A failing shot climbs the ladder: round 1 reopen the planner for that shot only, then rebuild it; round 2
   the planner writes back 2-3 lines of what it understood and the user corrects it (drawing / ref timestamp /
   camera-library move name); still stuck: park the shot with its notes and go on.
e. after each notes round, tag every note of the round in `out/pipeline/NOTES_LEDGER.md` (short, frame, the note,
   tag): GATE = a script can catch it (build the check and prove it on the noted frame before trusting it), LOCK =
   this shot only (locks.mjs), TASTE = one line for `scripts/look_checklist.txt`. CORE / skill rule edits only on the
   user's yes.

═══ 3. BUILD (only after every section's animatic is locked) ═══
WHO DOES WHAT (user 2026-11-21): real props and set detail are BLENDER's job, and Blender, sound and mix are the USER's
job. EXCEPT the HERO props: the few things a line or the hook is ABOUT (PLAN `## Solids` build = `hero`; bunker: the B-29
and the bomb) are polished in three.js, from the animatic on, so they look good in the live film. Everything else gets NO
polish (background props, set detail, materials, and effects like an explosion): a real-size, readable stand-in with its
final name, footprint, pivot and moving parts (`ph_<name>`), listed in `out/<name>/BLENDER_LIST.md`. Before spending on
an object's look ask: is the story about this object? The build is acting,
contact, timing and effects that carry the story. A stand-in must still read as the thing on a phone.
SECTIONS_PER_CALL = 2 (max 3). Per call: back up the call's files, spawn a FRESH `cartoon-builder` with only its
sections' frames + rows. After the call run, yourself: `node scripts/bugcheck.mjs <name> --from <a> --to <b> --step 2`
(locks included), camcheck, plan_check (no STANDIN in done sections), then THE LOOK. FAIL: reopen the same builder,
max 3 loops, else restore its backup, mark the section "stopped", tell the user. Never two builders at once. A
builder never changes camera, timing or staging: if a locked shot needs that, stop and ask the user. Pilot rule: if a
call's last section has more gate hits than its first, set SECTIONS_PER_CALL 1.

═══ 4. VERIFY ═══
The motion profile: `node scripts/look.mjs <name> 0 <last frame>`, `python
scripts/motioncheck.py out/<name>/look/0-<last>/ out/<name>/verify/motion.txt`. Spawn `cartoon-verifier` once with the
look folder + motion.txt (whole-film job); fix its list with a builder (reopened per section), round 2 only re-checks
those items (re-run the look on just those frames).

═══ 5. USER STOP 2: the full film ═══
The user's notes in VideoHub. One fixer (a fresh `cartoon-builder`) per notes round, then step 2e's tagging. After a
round: `node scripts/locks.mjs <name> <notes.json>` (every fixed note becomes a lock), the full gate, THE LOOK on the
fixed ranges.

═══ 6. HAND-OVER (the finish is the USER's: Blender, sound, mix) ═══
Stop after USER STOP 2. Hand over: the live film, `out/<name>/BLENDER_LIST.md` (every stand-in Blender must build, with size
and what moves), PLAN.md and the look folders. Do a Blender, SFX or mix step only when the user asks for it (then load
`blender-cartoon-look` first; renders go through `bash scripts/render_lock.sh`).

USER AWAY (the user says they are asleep / away, 2026-11-21): do not wait at a stop. Take the planner's own hook pick and
answer its questions yourself (log each choice in STORYBOARD.md as "orchestrator's call"), approve nothing and lock
nothing, run the sections back to back with the gates + THE LOOK + the verifier on each, fix weak sections (max 3 rounds,
then a fresh agent), and keep `out/<name>/MORNING.md` current (per section: what works, what is weak, sheet paths, every
choice made for the user). Every stop is then held when the user is back.

RULES: user stops = stop S (storyboard + hook pick), stop 0 (cast + questions), one stop 1 per section (the hook first), stop 2. Film bugs the gates find in OTHER
shorts are reported, never fixed. Locks are never re-recorded without the user's approval of a change in that shot.
Agents never edit `src/engine/`, PLAN.md is only the planner's (you write only the answers), and nobody kills all
chrome-headless-shell processes.
