# bunker LOG (pipeline v2 pilot)

## 0. Inputs (2026-11-20)
VO Downloads/Bunker VO.mp3 -> public/bunker/voice.wav (63.0 s, 48k mono). faster-whisper medium.en -> words_raw.json; words.json adds "air." 55.46-55.60. SCRIPT.md = v16.

## 1. Plan
Planner: PLAN v1, 22 shots, 1900 f, 3 places; ~192k tokens. plan_check deferred until new_short makes plug.ts (world call 2). Planner open questions: cutaway device, what-if grey look, B-29 + chalked bomb, German bomb + hanky, gooning room sign/tissue box. Library gap: ladder/shaft follow (row 5).

## 1b. Cast sheet
Cast sheet v1 (world call 1): src/videos/bunker/Sheet.tsx + props3d.ts; comps BunkerSheets (2 pages) + BunkerTurn (2 pages x lens 0/30/60).
Stills out/bunker/sheets/cast_0-1.png, turn_0-5.png. Props = 3D meshes via engine Hold3D/Face3D hooks (binoc, rag=hanky, tin=bean tin,
glass=tissue box, bottle=shovel; face hook oxy = binoculars on the neck strap); pocket watch + hammer = engine 2D holds.
Turn fixes: binocular yaw unclamped (it parked left at -180 / right at 180), hammer moved out to the side + over. Engine limits left:
(1) turn +180 draws held props on the opposite side from -180/150 (back flag); (2) at lens 60 posed hands at the face rise above the
head (same in rocket's approved sheet); (3) prop sprites don't foreshorten with lens height (shovel blade dips below the soles at 60).
World call 1: cast_0-1 + turn_0-5 in out/bunker/sheets; ~215k tokens. Engine faults reported, not fixed: +180 prop side flip, lens-60 face hands above head, shovel blade below feet at lens 60. My look: sit/sofa poses read as standing.
User: "Approve cast". The 5 plan questions stay open; the animatic shows the planner choices for the verdict.

## 2. World + animatic

## 2. World + animatic (world call 2, 2026-11-20)
Files: src/videos/bunker/{layout,track,story,yard,gear,sky,set,cast,plug,load,live}.ts; live/bunker.html?animatic=bunker; out/bunker/BLENDER_LIST.md.
Cutaway: cut face z 0 (soil strata + slab section), near lawn hidden when the lens is under y 0.05, pit floor at -40. Rocket city.ts reused
beyond the north wall (far blocks south of z -75 removed, its ground plane removed). Gates: camcheck PASS, plan_check PASS, bugcheck --step 2 PASS.
Camera changes vs PLAN numbers: row 1 el -10 + 0.8 knee-up (BIG gate), row 9 starts from the 18 m skyline framing (hatch at el ~26),
row 19 objectFollow without its catch-up (SNAP), flights turn the look over the whole flight (SNAP), row 20 crane from el -9 (-15 = lens
under the lawn), 21->22 shared framing widened (0.12) so the 1944 study is in frame through the dissolve.
World call 2 done (world agent total ~649k tokens, 45 min). My gates: camcheck PASS, plan_check PASS (STANDIN JUDGE only), bugcheck --step 2 PASS (TOUCH 868/874/1180, HIDDEN 384-386, 1808-1810). Not checked: camcheck treats every shot id change as a cut, so camera continuity across the 3-18 one-take id joins is not speed-checked.
VideoHub: own project ../VideoHub/films/bunker (index.html sets ?animatic=bunker; pub/ hard-link mirror; bundle via LIVE_OUT). cartoon-short project.json untouched (V-2).

## 3. User stop 1 (animatic)
User (stop 1): "the storyboard is pretty bad, certain things out of context, do not align or visually make sense, not the reference style" + ref https://youtu.be/Rk6UTWNl9SM. Ref breakdown (vidIQ, 10 credits) -> out/bunker/REF_STORYBOARD.md. Frames of v1: out/bunker/review1/sheet.jpg.
My diagnosis: one 50 s fly-through camera instead of ~2.8 s literal setups; dangers shown as a grey ghost instead of really happening; no readable master cross-section; planner extras not in the lines (binocular POV, German bomb, hanky); empty shots (9 wall, 14 pipe, 2 blob); underground reads as a cluttered shed.
User: "Yes, re-plan". Labels not asked for -> no on-screen text (CORE). PLAN v1 backed up as PLAN_v1.md; planner reopened for PLAN v2.

## 1. Plan v2
Planner v2: 31 shots ~2 s, master side cutaway (fov 24, full/top/close on one axis); ~244k tokens. Its open questions (German bomb sh5, white flag sh6, globe sh2, plank gooning room) are literal to their lines: built, the user judges in the animatic.

## 2. World + animatic v2

## 3. Animatic v2 rebuild (PLAN v2, 2026-11-20)
v1 code backed up to backup/bunker_v1_<time>/. 31 hard-cut setups; M / MT / S on one axis (az 0, level); chamber re-laid along a 3.5 m-deep
back wall (door | tower | pump+filter | generator | barrels | gooning room); each piece on its line; crater in section (row 10), city fire
(new 10-16 m blocks behind the wall + rocket city), air streaks (14-15), green fallout (16-17), specks in the filter (19); globe (2), grey
German bomb (5), flag stand-in (6), mushroom cloud at z -300 for MT (28). Removed: binoculars, trestle, chalk, B-29, hanky, fact tin, all text,
what-if look. No frame grabs (user). Gates: camcheck PASS, plan_check PASS, bugcheck --step 2 PASS. Live: ../VideoHub/films/bunker/bunker.js.
World v2 rebuild done (~786k tokens world agent total so far). My gates: camcheck PASS (TINY hitler in M shots, EMPTY sky/globe/city), plan_check PASS, bugcheck PASS with 0 hits (not investigated). Live-preview look (browser pane, no renders): MT/S framings read; full master M = flat brown strata, tiny Hitler, hairline shaft; effects (air streaks, fallout, smoke, fire, burst) unreadable; sh13 grey blocker. Fix round 1 sent (8 items).
User: "no lemme send you the story board its bad as fuck what you just did". World fix round 1 stopped. Waiting for the user storyboard (shot plans are the user's).
User storyboard notes on v2 -> storyboard_user/NOTES_r1.md (+ war-room table ref image). Only-Hitler rule lifted by the user (subordinates, US bomb builders). Labels/arrows wanted for this short.
Planner v3: 32 setups, What-I-understood section, cast reuse (HITLER_R, ghost GENERAL, rocket GENERAL_A, heist TELLER_A + BIZ in lab coats); ~297k tokens. Shown to the user before building.
User on v3: "no, no, yes" (no Japan cue; no 2 WEEKS / 1944 chips; GOONING ROOM sign yes). World agent reopened for animatic v3.

## 2. World + animatic v3

## 4. Animatic v3 (PLAN v3, 2026-11-20)
v2 backed up to backup/bunker_v2_20261120_1927/. New: places.ts (war room + US lab), people.ts (GEN_A ghost GENERAL; GEN_B = rocket GENERAL_A re-dressed
German; SCI_A/SCI_B = heist TELLER_A/BIZ + lab coats), chips.ts (10 FT, 100 FT, arrows, outlines, ring), closed 3D room extensions (old bunker,
chamber, study) for the acting shots, city fire on every roof + cellar windows (rocket city reused), fallout coat (flakes + dusting), burst at
(20,260,330) + mushroom x6, GOONING ROOM sign. No grabs. Gates: camcheck PASS, plan_check PASS, bugcheck --step 2 PASS. Live rebuilt.
New cast outfits have no approved sheet page yet (PLAN v3 World 7).
World v3 done (world agent ~927k cumulative tokens). Gates: camcheck PASS (TINY 5 cutaway ranges, FAST 467-497 129 px/f), plan_check PASS, bugcheck PASS (HAND 1546 into gdoor, TOUCH 1540-1544). My live look: war room/lab/3D scenes better; problems: (1) opening shows the general holding a stick plane from f0, no close-plane reveal; the general reads Japanese (rising-sun badge, red tabs); (2) f620 Hitler cropped, head cut; (3) tall cutaways (690, 1250, 1450, 1780) details + Hitler tiny; (4) city fire f730 dark/small, cellar air f790 invisible; (5) fallout f930 = neon lawn, no flakes; (6) f1200 wall blocks frame, f1300 Hitler cut at edge; (7) f1575-1640 fence wall fills frame, fireball/cloud weak; (8) crater f550 = dashed box only.
v3 fix round 1: opening macro over a 1:125 copy of rocket's city on the table (camera from above, background blur, rod only after the drop),
both generals Wehrmacht (no red tabs, silver eagles); dig framing, tall cutaways tighter + Hitler 1.5x with a warm halo; city roofs on fire with
halos + 8 fire lights, stronger cellar streaks; fallout piles on normal grass; no partition wall in the 3D chamber; burst bigger, colonnade hidden
in 28-29, cloud re-placed; crater rim + embers + heaps; arms eased by a 5-frame average; reactions 2 f early; bomb ride slowed. Gates PASS.
Fix round (v3 r2) done, gates PASS. My live look: opening now plane over a 1:125 rocket-city copy (reads as a toy: flat red roof pattern, cloud cards); generals German now; crater better; 100 FT reads; BUT fire shots 730/790 blown out red/white (8 fire lights), fallout 940 still neon lawn + few flakes, 1200 wall still blocks, burst 1600 pale. Root cause: the world agent builds blind (no grabs per user rule, no browser tools). Asked the user how to proceed.
User: "Agent with quick grabs" -> world agent may grab <=6 frames at 0.3 of the shot it fixes (render_lock), fix round 2 sent (6 items).

## Fix round 2 (2026-11-20)
- Opening: miniature board painted as a real city (street grid, courtyards, park, river + bridges, ~600 tree crowns, varied roof colours), soft puff clouds (no ink) + aerial haze fading on the pull-back, B-29 rebuilt (lathe fuselage, glazed nose, 4 cowled engines + spinning props, fin, star-and-bar insignia); miniature + plane kept from the near-lens culler (KEEP_NEAR); pull-back in two overlapping phases (up/back 52-82, swing to the officers 66-108).
- City fire 12/13/19: fire point lights 60 -> 0.6, rocket street lights + fire-lit smoke cards off, halo sprites gone, flames normal-blend; shot 13 lens moved west of the rubble heap (-12.5).
- Fallout 16: lawn tint #808a6c, 320 falling flakes, bench + flowerbed moved into the lens frame, bigger piles (bench seat/back, bed, flowers, lid); fallout coat hidden while the lens is underground.
- 21: orbit mirrored to -10 -> -45 (the plan 10 -> 45 put the landing partition in front), pan target between him and the generator.
- 28/29: fireball sprite (boiling orange, white heart), smaller halo, brighter shock ring; mushroom rebuilt from ~170 puffs with fire glow.
- 5>6: lead on a +-12 f averaged path (188 px/f whip at 363 gone).
- Gates: camcheck PASS, plan_check PASS, bugcheck PASS (JUDGE: 1540-1546 hand on the gooning-room door he pushes).
Fix round 2 (agent with quick grabs) done, gates PASS. My look: opening now reads as a real city from the plane, the table mushroom reveal works; city fire f730 + cellar air f790 still show no visible fire/streaks (purple street); fallout f940 still bright green lawn + hex flakes. Handed to the user in VideoHub.

## 3. User stop 1 (animatic v3)

## Section A rebuild to PLAN v4 rows 1-8 (2026-11-20, no grabs)
- 0-196 one take: rideBeside the nose-first toy B-29 (lens-locked sky backdrop, no rod), bomb out of the bay with gravity, pull-back to the officers (plane swooped into GEN_A raised fist), chase Hitler out the garden doors, orbit 200->165 + crane az 165 onto the hatch (plan 40->70 was 9 m from the doors); dust-cloud build, slab 160, hatch 166, dive, peek + thumbs-up.
- 197-298 one take (orbit 20->60, crane down to knee height az 8 el -15); scientists walk, hug; Hitler tiptoes in, rolls the cradle.
- 299-364 seated map race (2 arrows, paper + pen, pen drop + bounce, push-away + head shake), CHAIR_H/GEN_B_5/MAP moved to the free table end; 361-369 dissolve; 365-420 ladder climb in the fov-50 cutaway.
- 466-522 bomb under gravity onto the lawn beside the hatch, lens stops ~10 m up, flash + shake + creep.
- Gates: camcheck PASS, plan_check PASS, bugcheck PASS; tsc clean.
Section A r1 (world agent) done, gates PASS. My live look: plane now nose-first over a readable city but tiny + under the VO band; f65 blue wall + half face crop; f125 a door/wall fills the frame; f175-195 empty yard box, Hitler unseen; lab f215-240 a scientist back fills the frame, f265-290 Hitler not seen stealing; map race f305-355 has NO wall map/arrows/bomb icon (3rd time); bomb ride f470-520 bomb cropped under the band, ends on a white flash of a lawn. World agent context too big -> fresh cartoon-builder for section A with my list.

## Section A r3 (cartoon-builder, 2026-11-20, no grabs; geometry checked by projection only)
- 0-48: rideBeside the toy B-29 from the table's SOUTH side, 0.9 up: plane 34 % wide at (50 %, 35 %), b29 skin metalness 0.75 -> 0.2 (no env map = dark), toy bomb 0.03 scale, flight line 0.85 m east so the bomb lands in front of Hitler.
- 48-106: pull straight up/back over the table onto the officers (no face passes the lens); GEN_A holds the toy in his inner fist.
- 106-146: timed Hermite follow, high (3.6 m), behind him through the doorway (leaves flung against the wall); WHIP judge 120-132 (136-147 px/f): a 10 m/s dash at 3-6 m can't be followed under ~130.
- 140-196: shots 1-2 share a NE sun (SUN12); lid hinges south in shot 2; dust cloud + heap behind him; big slab sinks; peek higher.
- Lab: low cradle (bomb top 1.96), SCI_A_3/SCI_B_3 moved BEHIND the bomb facing it + the lens (marks changed), they run round its ends; orbit 18 -> -14 el 20; shot-4 framing az -30 el 14: Hitler's head above the pair, rolls the bomb out right.
- Map: MAP.z was inside the wall lining (map/arrows/icon hidden) -> in front; new framing: Berlin 27 % down, Hitler mid, GEN_B right.
- 466-522: lens from the east/above (SUN12), bomb whole at 19-42 %, brakes at ~11 m, 4 f partial flash, small fireball + ring + clods on the lawn by the hatch.
- Real props: wrench / rivet gun / pen via the unused "revolver" Hold3D key (coat picks), shovel ("bottle") in shot 2.
- Gates: camcheck PASS, bugcheck PASS, plan_check PASS (no STANDIN in 0-522), tsc clean, live rebuilt.
Section A builder r1 done (~415k tokens, 40 min), gates PASS. My look: map + arrows + icon now show; plane visible; peek ok. Still: white ghost houses + pre-drop roof fires (f0-50), follow f125 wall + sliver Hitler, lab scientists hidden behind bomb, Hitler steal unclear, map is a blank tan board, bomb landing ends white f510-520. Round 2 sent with quick grabs (lock free 21:53).
Section A builder r2 done (grabs from the live page, no lock), gates PASS. My live look: city solid, follow keeps Hitler mid-frame, lab scientists whole at the bomb ends, theft visible, real map with Europe/Germany/Berlin + arrows, bomb hit = fireball + clods. Passes my camera/scene check -> user review of section A (0-522).
User on section A: "the plane should look realistic, camera angle too far to hook the viewers, need a better scene there" -> builder round 3 (opening f0-60 only).
User VideoHub notes #1-6 on section A (f75 plane flies off; f126 camera too fast; f165 dither flicker; f168 deep underground unclear; f173 card lying flat + black-box hatch "how did this even pass?"; f276 scientists stare at the lens). My check sampled ~8 frames per range and missed f165-175 + f276: from now I step every ~5 frames of each range. Notes sent to the builder with round 3.
Section A builder r3 done (~607k tokens). My check every 5 f (0-305): hook + follow-the-bomb into a solid city GOOD; reveal 70-105 good. Still: the atomic bomb reads as a dark box (f50-66 + lab); f130-135 Hitler huge + cropped; f172 hop shows legs only; f174-186 shaft: Hitler barely seen, shaft not deep-looking; lab 200-240 camera far, scientists tiny; steal 270-290 Hitler tiny in the back; follow speed still 140 px/f. Builder at 3 rounds -> fresh builder for these 6 (rule).
User: "stop" -> fresh section-A builder (last 6 fixes) stopped before finishing; code may be mid-edit; backup/bunker_A3_* = the state after round 3.

## New flow (2026-11-20 night)
Pipeline fixes built (HANDOFF). User: "I do not have a storyboard, do the majority; catchy visual hooks like the two new videos and the railroad"; "Run this new video". Planner call 1 spawned for STORYBOARD.md (3 hook options on the user's own opening idea + beats). Existing world, cast and code stay as the base.
Planner call 1: STORYBOARD r1, 3 hooks, ~135k tokens, 4.5 min. USER STOP S: hook A, theft fails (chained), cellar view = orchestrator call (surface, then his own bunker), 1,900 FT yes. Planner call 2 (PLAN.md) started.
Planner call 2: PLAN v5 (40 rows, 6 sections), ~213k tokens total for the planner. plan_check (mine): only old-code fails. Label style B picked -> LABEL_STYLE.md. Section 0-104 (hook A) world agent spawned.
Hook 0-104 r1: world agent ~491k tokens / 33 min (over budget). Gates PASS (mine). My look: plane + dive + reveal work; weak = static far opening f0-21, brown lump cloud, steep reveal f72-87, toy in fist unreadable. Shown to the user.
Hook r2 (user: fix the 4 weak spots): fresh agent, tight brief, no stage files, max 2 look rounds.
Hook r2: ~239k tokens. Mine: gates PASS; blast + toy fixed; left = toy across Hitler face f81-87, fast swing f64-72, plane still top third. Round 3 (last) sent to the same agent.

## Overnight run (2026-11-21)
User asleep; wants no framing / composition mistakes. Sections back to back, verifier per section, nothing locked, summary in out/bunker/MORNING.md.
Hook r3: gates PASS (mine), framing JUDGE lines none. Verifier spawned on the hook. Lock rule: look grabs never wait for Blender (user). Command: USER AWAY rule added.
Verifier on hook r3: not ready (7 findings, reports/verify_0-104_r1.md). Round 4: fresh agent, vertical-frame recomposition (A-E).
User: Blender, sound, mix = their job; real props = Blender. Section briefs from now: stand-ins only + BLENDER_LIST.md.
Hook r4: ~374k tokens. Gates PASS (mine). Verifier round 2 running.
Verifier r2 on hook r4: no (6 items). Round 5 sent (same agent, one look round). After it: my own read, then section 2.
Hook r5: gates PASS; my read: hook reads now; weak = officers squeezed at the top, Hitler square to lens. Moving on to section 105-364.
Section 105-364 r1: ~391k tokens. Mine: bugcheck FAIL x1 (garden doors unseen), camcheck JUDGE lines (fast 136, 146-151; sidecut 112-114; tiny 159-167). Verifier running.
Verifier on section 2 r1: no (9 items). Round 2 sent to the same builder (12 items incl. my gate lines).
Section 2 r2: partly fixed (FIXLIST.md). Order changed: breadth first (sections 3-6 once each + verifier list), then fix phase. Section 365-700 spawned 02:30.
Usage limit 02:49-04:50: section 3 agent cut mid-edit; resumed 04:58 (same agent).
Section 3 r1 done 05:12; gates: bugcheck FAIL x1 (bkTrees), camcheck JUDGE fast 474-498. 05:15: verifier(3) + builder(4) started in parallel.
Section 4 r1 done 05:48, gates all PASS. 05:52: verifier(4) + builder(5) in parallel.
Section 5 r1 done 06:36: bugcheck FAIL (7), root cause of hand-on-hip found (cast.ts H()). 06:40: verifier(5) + builder(6, last) in parallel.
ALL SIX SECTIONS BUILT ONCE 07:21. Fix phase started 07:25: defects agent + verifier(6).
Network drop 07:38-09:28: defects agent died; resumed 09:30.
Defects round done 09:31 (gates whole film: camcheck PASS, bugcheck 6 honest UNSEEN). 09:40 scene FIRE agent spawned.
Scene FIRE fixed 09:41 (147k, 8 min). 09:45 scene AIR spawned.
Scene AIR: 3 rounds, partly fixed (FIXLIST). 10:00 scene FALLOUT spawned.
User awake: needs 2-3 videos/day. Handoff for the fast pipeline written (out/pipeline/HANDOFF_2026-11-21_fast-pipeline.md); new session could not be started from Remote Control. Fallout scene partly fixed 10:12.
12:25 session stopped on the user's word (context full). Resume: out/bunker/HANDOFF_2026-11-21.md.
