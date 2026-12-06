# Repeat issues: what the user has had to point out in 3+ shorts (2026-11-11)

Source: every user message in the cartoon sessions, Churchill (11-02) to Pudding (11-11). Each line below came back in
three or more shorts AFTER it was already a written rule. Reading rules did not stop them; these checks do.

THE GATE: nothing is rendered for review or sent to the user until
1. `node scripts/camcheck.mjs <short>` (engine shorts) or `node scripts/camcheck.mjs --src <story.ts>` (own-code shorts,
   e.g. `src/videos/pudding/s12.ts`) prints `RESULT: PASS` for the frames being delivered (`--from/--to`).
   Every JUDGE line has been looked at. Intended close-ups go in `--face`, aerials in `--wide`.
   CALIBRATION (2026-11-12): an approved video must PASS and a rejected one must FAIL. When a check flags something in a
   video the user approved, never wave it through as "deliberate": look at the frames, and if the rule is stricter than
   the user's taste, re-tune it against approved AND rejected renders (camcheck: whips / flights, face beats < 1 s, crops
   < 12 f inside a move, camera-relative teleports, takes 20-44 f moved to JUDGE; SNAP = camera pops added). Pudding r7
   passes; s12 r1 (camera pop f238) and s3b (spawn f840) fail.
2. After rendering (2026-11-12, all in `cartoon-short/scripts/`):
   - `python scripts/render_qa.py <video> <qa_dir>`: no black / white / frozen / pop frames.
   - `python scripts/lookcheck.py <video>`: RESULT PASS (colour cast, black point, brightness, contrast, saturation, yellow / blue,
     texture vs the refs minus the war and Olympic ones). It catches a sepia / warm cast; it does NOT catch "dull" or "flat".
   - `python scripts/camspeed.py <video>`: no STOP-STARTS; look at every JERK it lists.
   - `python scripts/handstrip.py <video> <ranges> <out.jpg>` on every camcheck HANDS / PIN range: look at every cell.
3. The Opus verifier (HIGH effort, never max) has checked the frame grids of the WHOLE video against EVERY item below
   by number, in at most 2 rounds unless the user asks for more. Give it this file and the user's storyboard.
4. The storyboard check (item 17) is done.

| # | The user's words | Shorts | How it is caught |
|---|---|---|---|
| 1 | "the cat literally teleports", "the chief just teleports to the coffin", "too much teleportations", "a guy spawns" | Egypt cat, Weinsberg, Harald x4, Pudding | camcheck TELEPORT / SPAWN / VANISH |
| 2 | "too many hard cuts", "no single continuous animation", "stays static for like 2 seconds", "the camera should always move", "camera stopping weirdly" | Sniper, Egypt cat, Weinsberg, Harald, Pudding | camcheck DEAD, PAN, HARD CUTS list; camspeed.py STOP-STARTS + JERKS. An empty or subject-less frame also reads as stopped (s3b): camcheck EMPTY / TINY + verifier |
| 3 | "always too zoomed in or left or right or down", "can't even be seen", "trucks can't be seen" | Sniper, Egypt cat, Weinsberg, Harald, Pudding | camcheck BIG (+ judge TINY, EDGE); verifier |
| 4 | "facial cutoffs", "characters cut off", "swords cut off because you keep taking a rectangle frame from the sheet" | Sniper, Egypt cat, Weinsberg, Harald | camcheck HEADCUT (+ judge SIDECUT); verifier: any card cropped by its own canvas (sword, bow, spear, cape, hair cut flat) |
| 5 | "legs clipping inside the ground", "sacks coming through the person", "two soldiers on top of each other", "clips in through the door" | Egypt cat, motion test, Weinsberg, Harald, Pudding | camcheck UNDER, OVERLAP, NEAR; verifier: props through bodies, doors, walls |
| 6 | "the motion you did not follow the skill", "walking hand everything is off", "stiff", "no offset foot and body micro movements", "laugh not even our motion" | Egypt cat, Weinsberg, Harald, Pudding | verifier against the motion rules (LESSONS.md §4b, the engine's put/gait/turnTo); walk = the trained walk, never a new one |
| 7 | "just gliding", "sliding to the position", "running in one place" | Weinsberg, Harald, Pudding | camcheck SLIDE, STUCK |
| 8 | "hands are looking goofy", "hands glitching", "hands perspective", "picked the call with the opposite hand" | Egypt cat, motion test, Pudding x4 | poses from `src/engine/arms.ts`, never hands pinned to 3D points for reaches; camcheck HANDS / PIN -> handstrip.py sheet, every cell looked at, then the verifier; the hand that acts is the near / natural one |
| 9 | "fraction of a second", "so fast we can't comprehend" | Egypt cat, Weinsberg, Harald, Pudding | camcheck SHORT (< 1.5 s); verifier: every action readable at 1x |
| 10 | "sits way too long", "too slow", "why is he walking for so long" | Sniper, Egypt cat, Weinsberg, Harald, Pudding | verifier: each action ends with its VO words; no hold past the line the user didn't ask for |
| 11 | "I don't know where to look", "cluttered", "heirarchy issue", "bad composition" | Sniper, Egypt cat, Weinsberg, Harald, Pudding | verifier: one clear subject per frame, lit and in focus, nothing competing |
| 12 | "super plain", "feels empty", "boring 3d world", "doesn't match the references" | Churchill, Sniper, Egypt cat, Weinsberg, Harald, Pudding | lookcheck.py texture detail (only catches very plain frames); verifier side by side with the reference frames (sbs_sheet.py) |
| 13 | "lighting feels off", "colors way too off", "I still did not like the colors" | Egypt cat, Weinsberg, Harald, Pudding | lookcheck.py (colour cast, tones, saturation vs the refs); verifier side by side for "dull" / lighting |
| 14 | "flickering of the ground", "a black frame", "shadow glitches" | Egypt cat, Harald x3, Pudding | render_qa.py on every render; verifier on frame grids |
| 15 | "the soldiers get blurry super quick", "too much motion blur" | Egypt cat, Weinsberg, Harald | verifier: the subject is sharp; DOF / motion blur only off-subject |
| 16 | "the thought bubble is weird", "placed oppositely", "remove the bubble" | Egypt cat, Harald, Pudding | verifier: no bubble unless the storyboard asks; placed beside the head it belongs to |
| 17 | "that's not how my storyboard was", "the camera doesn't match my given directions", "did you act on your own?" | Weinsberg, Harald, Pudding, the 11-11 engine session | storyboard check below |

## Storyboard check (item 17)
Before building, put the user's storyboard next to the shot plan, line by line. For each user line: the frames, the
camera move and the action, in the user's own words. Anything in the plan that is not in the storyboard is listed for
the user and NOT built until they say yes. Anything in the storyboard that is not in the plan is a bug.
