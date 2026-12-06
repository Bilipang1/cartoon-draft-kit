---
name: v2-ride-short
description: "Hitler rides 50 V-2s at Churchill: src/videos/rocket; world v1 accepted; VO in (public/rocket); v1 blockout REJECTED ("preanimated slop"); reworking section by section, hook r2 (camp + torch + 50 deg climb + lane chase take 13) awaiting notes 2026-11-18"
metadata:
  type: project
---

2026-11-18 the user sent the final script (cartoon-voice/hitler-v2-script-24.md; they "didn't like it much" but will
pump it out) and asked for the character sheets with the bell lessons. Short = `cartoon-short/src/videos/rocket/`
(people.ts, props3d.ts, Sheet.tsx; comps RocketSheets + RocketTurn; the Rocket film comp is NOT registered: new_short.mjs
failed on Root.tsx's CRLF anchor after copying the template). Log `out/rocket/LOG.md`, refs `out/rocket/realrefs/SOURCES.md`.
Sheets v1 (2 Opus verifier rounds): out/rocket/ROCKET_CAST_v1.png, ROCKET_PROPS3D_v1.png, ROCKET_POSES_v1_p1/p2.png,
ROCKET_TURN_v1.jpg. Hitler = Ghost Army design imported from ghost/people.ts.

**Why:** the next session must know what is waiting on the user and which calls were mine.
**How to apply:** sheets v1 APPROVED as is ("no need fixes", 2026-11-18), my calls included: Churchill in a bowler (no homburg in the engine), General B bare-headed
and fat, the ride design (hex bundle of 50 V-2s, rope lashings, plank deck, red tractor seat, handlebar), black/white test
paint, beat 9 as a head-scratch. Mask + binoculars are 3D sprites laid on the card for the sheets; in the film they need
a face-anchored prop or an engine face part (ask first, two-account rule). Next steps (world, storyboard) only when asked.
Related: [[tesla-spinoff-lineup]], [[thief-bell-short]], [[ghost-army-short]], [[only-act-when-asked]].

2026-11-18 later: user reversed "no need fixes": "characters need more detailing, gooning and binocular not good, motion
must be 30fps, no twitching hands". Engine got opt-in parts (user yes): ArmPose.over, Hold "binoc" (+ Hold3D coat/turn),
Face3D + FrontOpts.oxy (mask on the head), fallArms, Outfit.suit/square/bowDots, ww2.ribbons/sam. Sheets v2 sent:
out/rocket/ROCKET_CAST_v2.png, ROCKET_PROPS3D_v2.png, ROCKET_MOTION_v2_p1-p6.png (every frame) + ROCKET_MOTION_v2.mp4,
ROCKET_TURN_v2.jpg. Lessons: field glasses at the eyes read as goggles front-on (play them at 3/4, near arm gooning);
reaches from rest swap arm layers mid-move unless the rest pose is on the front layer; check motion with a per-cell
frame-difference spike test (scratchpad twitch.py idea) + every-frame strips. engine_check shows pre-existing drift
(not from this edit; baseline not re-made).

2026-11-18 WORLD v1 (user: "build the world properly ... world detail, scene, 3D props top notch from the start", Blender polishes
later like the sheriff film): five places 3 km apart in one scene (story.ts PL, groups hidden per shot): launch.ts, city.ts,
london.ts, sky.ts (shader dome: planet under a 60 km lens), farm.ts + wkit.ts (textures, painted brick/stucco/lead/slate, pines,
sandbags, props) + vehicles.ts (Meillerwagen, Vidalwagen, Blitz tanker/cargo, Hanomag, LOX trailer, Feuerleitpanzer). Textures
copied from "textures and Models/polyhaven_ghost" -> public/rocket/tex. Tour = 9 shots / 1270 f, cameras MINE, sets only; live page
live/rocket.html. I pointed .videohub/project.json at it (bell's old project.json saved in out/rocket/videohub_project_bell_backup.json).
Look notes for Blender: out/rocket/BLENDER_LIST.md. Log: out/rocket/LOG.md "Round 3". Sheets out/rocket/world/WORLD_TOUR_w7.jpg.
Gotchas: Bash heredocs with long python patches broke on quoting -> write the patch to the scratchpad and run it; the day fog
(engine 90-760 m) hid every far landmark -> plug day fog 260-2400; city night uses its own darker NIGHT preset.
2026-11-18 user hook decision: line 1 = firecracker-style rockets put in Hitler's backside as a gag (not sexual, no harm), he flies
and chases a running Churchill; hook only, the real V-2 ride from line 3-5. My objections (Churchill's later calm, strapped vs
inside) were heard and overruled: build it as asked, don't re-argue. Details: out/rocket/LOG.md.

2026-11-18 VO in (public/rocket/voice.wav + words.json, 55.2 s; hook + ending differ from v24, plan follows the VO). New ref
Samurai Flying Thunder = eye-trace joins (every join names an anchor + screen spot). out/rocket/plan/PLAN_v1.md: flank bucket
seat (not on the noses), harness, stick, O2 + live hose, helmet + goggles, real-physics g-faces (needs an engine yes). All shots mine,
awaiting verdict; nothing built.

2026-11-18 later: user said 'Build plan v1'. Mid-build sketch: the bundle flies LEVEL nose-first, he sits upright ON TOP facing the
nose; launch = INCLINED RAMP (user's pick). Built + live in VideoHub with the VO (out/rocket/LOG.md Round 5). Engine got opt-in
gface/FaceGeo (0 % change). All shots mine; awaiting the user's notes. No verifier/camcheck yet.

2026-11-18 user REJECTED the whole v1 blockout ("preanimated slop", "missed everything from the updated skills" = I read CORE but
skipped LESSONS/memories/REPEAT_ISSUES). Rework section by section, user-directed. Hook r1 built (out/rocket/LOG.md Round 6):
military camp, fly-in, profile bent-over stuffing 5 handfuls of rockets into his seat, lift-off. Awaiting notes on 0-131 only.

2026-11-18 hook r2 on notes #235-238 (out/rocket/LOG.md Round 7): stays side-on, soldier lights fuses, 50 deg climb, new take 13 =
Churchill chased on the farm lane (0-86 camp, 86-131 lane). Live preview needs `node scripts/live.mjs rocket --watch` running or
VideoHub shows a stale bundle. Verify frames with scripts/livegrab.mjs (through render_lock.sh), not renders.
2026-11-18 hook r3 (LOG Round 8): one camp take, Churchill chased in the camp; #260 profile face needs an engine bodySide head
(asked). User (angry) wants the rest fixed SECTION BY SECTION; 20 open notes #239-258 on sections 2-6; section 2 = bombers (#239),
plan in LOG Round 8, ref "80 Victories in a Plane Nobody Could See".
2026-11-18 PLAN_v2 run (user: re-plan all from non-war refs, fix section by section, then 3 Opus verifiers vs refs, use the
anti-clip code): out/rocket/plan/PLAN_v2.md + refstudy_A/B/C.md. DONE: #260 (engine Outfit.sideFace, 0 % engine_check), covers
removed, S2 bombers, S3 desk/launch/burst/farm, S4 rage + reveal (gag pending). NEXT + progress: out/rocket/LOG.md Round 9.
Gotcha hit again: a `//` added mid one-line statement commented out R.add (use /* */).
2026-11-18 Round 10 (notes #261-263, user scope "till the day and night section" = frames 0-272): one ram of the whole
50-bundle after a walk-up; Churchill runs the same way Hitler flies, lens rides then swings in front; S2 = front-on bomber ->
pull back -> bombs -> street-level runners (id 20), night take removed. Notes marked fixed, awaiting the user's verdict; 272+
untouched. Gotcha: following a fast flyer, aim the look x4 along the same ray + a DOF focus fn (else camspeed HARD fail + blur).
2026-11-19 Rounds 11-12 (#264-271): tight strapped bundle, drag-fall bombs, S3 now inside a concrete firing bunker (H3_DIR faces
the pads, bk()/BUNKER frame in s3.ts). S4 lenses only nudged inside the room by me: S4 needs its own pass. Gotcha: a 3D prop
NEARER the lens than a card hides the card's drawn hand (desk mirrored so the button sits behind his card plane).
2026-11-19 Round 13: user called everything after the button press "ass" (never reviewed: Round 9 rush). PLAN_v3
(out/rocket/plan/PLAN_v3.md) re-plans 296-1668 from the rail + cart refs and the sheriff film; awaiting the user's verdict,
nothing built. Order after a yes: S3b+S4 → S5+S6 → S7 → S8 → S9+S10, stills first per section. See [[camcheck-is-not-a-check]].
2026-11-19 Round 13 built S3b + S4 (296-520) from PLAN_v3 (LOG Round 13; stills out/rocket/r13/S3b_S4_sequence_r13.jpg), live only,
camcheck PASS; awaiting the user's notes. Follow-behind at the door (411-453) is my call. Next after notes: S5+S6. Gotcha: bash heredoc
python patches break -> write the patch .py to the scratchpad and run it (did again this round).
2026-11-19 Round 14 (notes #272-#274, LOG Round 14): A flies off course (no fall at the launch), farm = farmer + wife working the
row side-on, bunker moved to 22/-17.9 (truck moved 34/6), S4 ends 476 with an aerial; all marked fixed, awaiting the user's look.
2026-11-19 Round 16 (notes #275-#288): S5/S6 done + marked (War Office, war room, roof); S7 in progress (camcheck SNAP at 914);
S8-S10 todo. Full state: out/rocket/LOG.md "Round 16". Handed to a new session on the user's ask (context).
2026-11-19 Round 17 (#289, new session): General B's roof hop removed -> planted micro-moves (dip/backOut/nod/sway); marked fixed. Other open notes in the list were not touched this round.
2026-11-19 Round 17b: notes #290-#296 + S7 #276/#279 fixed + marked (LOG Round 17b). Check fixes in the live page at http://127.0.0.1:8791/live/rocket.html (renderOut), never livegrab. Open: #239-#258 old blockout notes unmarked, S8-S10 notes #280-#287/#256-#258 todo.
2026-11-19 Round 18 (#297-#308, LOG Round 18): S4 now in the open yard (no bunker), gag reverted wide, roof aerial removed, take 19 merged into 10 (no whip), gaze flight into 17; all marked fixed, awaiting notes. User said the r17b notes (#290-#296) were not really fixed; not re-touched except where the new notes overlap.
2026-11-19 Round 19 (#309-#320, LOG Round 19): take 4 one slow swing + s3Look (yaw held on the window facing, B passes over
the lens), S4 crane 14 m back / 9 m up round the bunker + bundle glow, War Office flagstaff (take 21), war room door + corridor
+ interior light, roof generals (A's mark, wave, only A talks on his line), Churchill arc + zoom on "But Churchill", take 10 B
near-front with the glass at his screen-right eye. #311 "line flicker" was the bunker roof edge-on. #320: PLAN_v4.md
(1268-1668) written, NOT built, awaiting the user's yes. Gotcha: the 3D spyglass draws up-right on an unmirrored card whatever
the arm. Browser pane hidden = check with an in-page frame grid via renderOut (sync, no timers).
2026-11-19 Round 20 (user yes to PLAN_v4 "build S9a+S9b"): 1264-1378 built live-only (LOG Round 20): blackout fight, pull-back,
tip-over, the dive lens frontal at chest height, cloud deck treadmill (sky.ts + moves.ts diveD). camcheck PASS; open: drop blur
1336-1346, small him in the dive. Next on the user's notes: S9c + S9d (1378-1478). Gotchas: his card is a world-upright billboard,
so in the tipped seat use `pull` or the seat back cuts in front of him; a covers.ts matte for a vignette masks the ink (use an fx card);
`cat > file` without a heredoc in a Bash call hangs on stdin; the hidden live page needs ~40 s after a reload before READY.
2026-11-19 Round 21 (#321-#338, user: "London section till the end super bad, replan comp/shots/camera, run verifier"): PLAN_v5
(out/rocket/plan/PLAN_v5.md) re-planned 296-1668 and built it all live-only (LOG Round 21): new take 24 (ground lens on the
rockets), roof re-keyed, POV 64 f lit, dive physics + heat on the metal + shaped fireball, farmer ending. Check tool: live-page
renderOut sheets POSTed to out/rocket/r21/ via a scratchpad receiver (127.0.0.1:8799) — no renders, no livegrab.
2026-11-19 Round 22 (#339-#346, LOG Round 22): wires out of the street, farm cut back to r17b (FARM 347, no rocket-A shot: the user
had approved that in #291 and r21 broke it), take 23 merged into 8 (short iris, crane over to behind, ride + coast-off to the star),
spyglass tube toward the gripping hand, heat shot 20 m out, farmland shader + no DOF on 11. All marked fixed; camcheck 0-1667 PASS.
No verifier, no render; sound needs a re-run. Gotchas: a lens IN FRONT of a launching rocket gets passed at let-go (180 deg snap):
chase from behind; the engine motion blur + camcheck read a tracked fast subject's own travel as a pan: farLook + a TL.motionBlur
wrapper in story.ts. Before re-staging any take, read that take's old note replies (notes.json) so an approved fix isn't undone.
2026-11-19 Round 23 (#347-#349, LOG Round 23): take 8 now 826-946 (one move: crane to his rear right, dolly back x7 from 893, he shrinks
to the star by 937; join to sky take = star-on-star dissolve 942-950), cast.ts leanPull (card forward when a high lens leans it behind
the 3D straps/seat back), sky trail grows from 950. 1 verifier round, HIGH/MED fixed; marked fixed. Sound needs a re-run.
2026-11-20 pipeline v2 Session 7 (out/rocket/LOG.md "Session 7"): verified the whole film from live-page sheets + 1 verifier;
fixed take 10's end / 17's start (#256 #281) and a straight cut at 222 (CUT_AT); before/after clips sent. Waiting: the user's
yes per shot to relock (2/20, 10, 17, and old shot 7 n277) and their call on the x-ray fades, take 4's black back-of-head disc.
2026-11-20 later: user said "Lock them": shots 2, 20, 7, 10, 17 relocked, bugcheck PASS. Still open: x-ray fades, take 4 black back-of-head (engine), user's call.
2026-11-20 Round 24 (user "fix first"): x-ray fades FIXED live (one lens + one Hitler through 17>18 and 18>11, story.ts xrayCam,
cast.ts 18 delegates to STAGE[11] from 1264). Shot 11 lock broken 1269-1289 (camera <= 5 cm): awaiting the user's yes to relock.
Take 4 back of head: engine opt-in nape line proposed, asked about the other account first; not built. LOG Round 24.
2026-11-20 Round 24b (user "Engine is free, go"): engine toon.ts opt-in `Outfit.nape` (hair stops at that latitude) + back-of-ear
"C" (only with nape); HCAP nape 6. engine_check numbers identical to the 11-18 run (old baseline drift, not this edit). Left:
a pre-existing pop at 284>285 (visor cap + hair flip shaded->lit at the back-view switch), reported, not touched.
2026-11-20 Round 24c: that pop = the "evil" face's dark band vanishing at faceOn (106 deg); engine now fades it 80->106 (engine_check
identical to 11-18). VideoHub: cartoon-short project (cfddc7c7d52b) IS the V-2 ride's preview; heist has its own in
../VideoHub/films/gta-heist: never repoint either. Opened live; awaiting the user's notes + yes to relock shot 11.
2026-11-20 Round 24d: user caught General B clipping the roof hut door (f636); the morning bugcheck had it as a JUDGE TOUCH line
nobody read. B now routed like A (cast.ts genOut). Shot 7 lock broken 630-643 (B <= 0.30 m): awaiting relock yes with shot 11.
Lesson: read every bugcheck JUDGE line (TOUCH 0 cm = a real clip), never only FAIL lines.
2026-11-20 Round 24e: user said relock both: shots 7 + 11 relocked, full bugcheck PASS (86 locks hold), every judge line looked at.
User then said "its done great work": the V-2 fixes round is DONE. Still open for later: sound not re-run since rounds 22-23
timing, no render. Remotion temp (47 bundles + 1,341 profiles on E:, 74 on C:) staged in _delete_me_2026-11-20 for the user.
2026-11-20 BLENDER PASS started (user: "V2 video is approved ... blender pipeline ... stills from each scene first"). Scripts in
out/rocket/blender/: export_bl.ts (+ sky equirect of the engine sky/strato dome, painted HD set, ~ADD plume meshes) via rexport.mjs ->
x/; rk_still.py + rk_props.py (r4 prop rebuild vs refstudy/FEATURES.md) run HEADLESS via rk_run.py; rk_finish.py (display-space sat +
finish); rk_sheet.py. User notes mid-pass: props "claytype" (fixed: no bump, bevel-edge line + plum crevices), fire/smoke "realistic"
(volumes, blackbody), heat bad (blackbody on charred paint), "everything looks cold" (warm sun, sky fill 1.0), trees/foliage keep the
engine props. SURFACES.md r4 rows (procedural soil/gravel) need the user's OK. Details: out/rocket/LOG.md "Blender pass".
2026-11-20 r10 (user notes on r9: textures, toy-box console, river on the grey, x-ray light/glow, real fire + sparks, shiny London
roof; then "do the entire film on the gpu"): new rk_console.py / rk_r10.py / rk_fire.py, all stills re-rendered (r10c_fin, sheets
blender/ROCKET_BL_r10_*.jpg). Mid-round the user removed the x-ray face glare (hose glow gone). Full film NOT started: needs a
streaming runner (export chunk -> render -> delete; 200 MB GLB per frame) and ~30-35 h GPU; asked the user. LOG "r10".
2026-11-21 r10d-m: fires simplified; user OK'd Unity Labs CC0 downloads (textures and Models/_dl_unity_explosions: Explosion02HD,
Explosion01, FireBall01, Flame02, WispySmoke01): blow-up = 2 pinned explosion cards, every bomb hit = an explosion card (bombs.json),
smoke/fire/window flames = looping sequence cards, roof blazes in the burning street, r9's grey cloud balls removed. Stills 3.5-17 s.
Full film as stills (out/rocket/blender/film.sh) STARTED 2026-11-21 00:41, STOPPED 01:03 by the user ("stop it its risky": GPU 0<->100 % every frame). 82 of 1668 frames in blender/film_r1/fin. Do NOT restart it as stills without the user's yes. Missing piece: the Bell/heist film replay (export_full.ts + rk_core.py) was never ported for this short (rule now in blender-cartoon-look §8). LOG "FILM r1".

2026-11-21 ~01:20 user went to sleep with these orders (do NOT re-ask): (1) port the Bell/heist film replay to the V-2 short (builder agent: src/videos/rocket/export_full.ts + out/rocket/blender/rk_core.py, rk_corerun.py, rk_film.sh; proof = 20 frames vs r10L stills), (2) relight from the REFERENCES not three.js: "no crushed shadows, no overly glow, not too bright, good ambient cinematic lighting" (prototype in out/rocket/blender/_lt/: rk_light.py + patched rk_still copy, test stills ltA/ltB; port the diff into the real rk_still.py once the agent is done), (3) hook camp "too generic": dressing kit out/rocket/blender/rk_camp.py (kit sheet camp_kit/kit_view.jpg), place it from the film export's camera/card paths, (4) check the stills myself, then "render the whole video on gpu after the relight", complete by morning, ONE Blender at a time via render_lock, resume automatically if tokens run out. Plan + measurements: out/rocket/LOG.md "r11 PLAN".

2026-11-21 morning: nothing ran overnight (session did not resume 02:41-09:59; user furious). Film replay works (rk_core.py, rk_film.sh). ROOT CAUSE of the flat/clay light since r3: fill lamps light-linked to the Set collection killed the Sun on every set (never link a lamp to the Set). User on the hook: relight "bad", then hard sun "too bright and not soft" -> soft dim sun (disc 14 deg). FILM r2 started 10:59 for records 150+ (out/rocket/blender/film_r2, START=150 N=50); hook chunk 0-150 last. State: out/rocket/LOG.md "r11 DONE SO FAR".

RESUME (2026-11-21 ~18:00, user switching Claude accounts mid-render): the Blender film r2 was rendering as a chain of background jobs of the old session (main run -> hook records 0-150 -> whole-film resume pass -> mp4 join). In the new session: (1) check first whether it is still running (a busy blender.exe besides the user's open Blender, cartoon-short/out/.render.lock, out/rocket/blender/film_r2/fin still growing, tail film_r2/progress.log). (2) If it is NOT running: from cartoon-short/ run `bash out/rocket/blender/rk_all.sh` in the background (resumes where it stopped, skips finished frames, fills the 71 war-room frames 557-627 and the hook, then joins out/rocket/blender/ROCKET_blender_r2.mp4, voice only). Never start it while another copy runs. (3) When 1668 frames are in fin and the mp4 exists: look through the film (popping, hook camp, war room) and report. Do not re-ask anything; user said "just render the whole film". Full state: out/rocket/LOG.md from "r11 DONE SO FAR".


Index note (moved from MEMORY.md 2026-12-01): Hitler rides 50 V-2s: src/videos/rocket; Round 22 (#339-#346) fixed live 2026-11-19, awaiting notes; read old note replies before re-staging
