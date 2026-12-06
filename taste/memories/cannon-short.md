---
name: cannon-short
description: "Rodman cannon Blender short: r16 done 2026-11-27 (VideoHub v30, anticipation + follow-through pass); awaiting notes; never hub_render unless asked"
metadata:
  type: project
---

Film: blender-short/films/cannon (21 shots, 45.6 s). Built overnight 2026-11-25 while the user slept ("do it on behalf
of me"): I picked hook h1 (the lens dives with the water into the glowing bore, steam blasts it back) and the cast
(people.py: rodman, boss, general, secretary, crew_a/b, sailor) without the STOP 1/2 shows. State, every fix and what is
still off: films/cannon/NOTES.md (bottom section = where it stands). Review copy: ../VideoHub/films/cannon/render/
cannon_r2_360p.mp4 (VideoHub v3; I made the .videohub marker myself, copied from barrel's).

Hook: my h1 (camera dive) was REJECTED; after 4 tests (A-D) the user gave their own idea; take 11 of hook E APPROVED
2026-11-25 ("its good"): Rodman leaps from the ramp, his weight swings a stiff pipe on a joint onto the cannon's mouth,
the water hits on "red hot" in slow motion, one continuous camera move. Lessons: a hook = the MAN doing the act (not a
camera stunt); the act must fill the whole line (measure with skill/camera/motion_profile.py: take 10 was "dull" with
49/99 frames under 1 px/frame, take 11 passed with 2); when a note is unclear, ask with picture-level options, don't guess
twice. Now s01 = hook E (untouched on the real VO: its hit is ~9 frames before "red hot"). NOTES.md "OPEN" = what's next.

voice.wav is the REAL VO since 2026-11-25 (57.5 s; the script as spoken = films/_cannon_src/script_vo.txt, it differs from
the pasted script). 21 shots: NEW s15 the boss's belt a notch too tight, s16 the belt on the cut gun; crack-in-bore shot dropped.

Never name a film's own hero "hero": cast.get("hero") returns barrel's soldier from the shared library.

**Why:** next session starts from the user's notes on r2. **How to apply:** notes -> fresh fixer agents per shot
(skill "Agents"), then a fresh checker; read NOTES.md first. Related: [[barrel-short]], [[blender-short-chunks-and-agents]].

**r6 REJECTED 2026-11-25 ~17:15** ("too many mistakes and errors and still alot boring"): the inside-the-bore explainer
and the belt-on-the-boss disliked; framing, joins, slow camera, shots held too long, no real actions/walking; the hook's
jump (camera + body) now "off" too; some pictures do not justify the line. Next session: ask how to restart before
building; one owner for the film's pace and joins; people must DO things (walk, act), not stand and point.

**r8 notes round (2026-11-25 night):** after r6 the user kept going with notes (r7 = VideoHub v15, r8 = v16). 32 notes
#13-#44 on r7: "so many issues ... are you not using blender skill properly? break into more chunks". Brief
films/cannon/NOTES_R8_BRIEF.md = 10 chunks with a fixed picture per shot; #36 the user picked "Soldier pulls his belt"
(crewman side-on yanks his belt, no POV). New pictures: s18-19 the gun cut in half lengthwise, s20 a battlefield with
the belt + crack as a prop on the gun, s16 a worker with a hose. Plan: s06->s07->s08 soft (they hate hard cuts).
State lines live at the bottom of films/cannon/NOTES.md.

**r10 (2026-11-26):** r9 notes #45-#53 + "the camera barely moved, angles basic, use the whys + blender skills".
Brief films/cannon/CAMERA_R10_BRIEF.md (camera = each shot's ref row; gate shot_motion.py), 6 fixers A-F, reports
out/R10_FIX_<A-F>.md; lead fixed the boss shoulder + walrus mouth in cast.py/library (state at the bottom of NOTES.md).
r10 DONE 2026-11-26: one check (CHECK_R10.md) + one final fix (FINAL_R10_BRIEF.md G1-G4), joined out/BLOCKED.mp4, 9 notes
marked; NOT rendered for VideoHub (waits for the ask). Hook s01 = pre-r8 version + glide/landing fixed (LOCKED otherwise).
Still slow: s02 s03 s11; open list at the bottom of NOTES.md.

**r11/r12 (2026-11-26, account 1 took over after account-2 credits ran out):** user caps agents at 2, no checker rounds,
wants better planning + blender skills, and every chunk AND the whole film at 360p in VideoHub (they only see the newest
version, so always register the whole film last). r12 notes #58-#60 (s10-s12) fixed: VideoHub v25 = whole film r12.
Lesson: two guns 4.4 m apart never fit big in 9:16; crews must never stand between the lens and the act. Brief
NOTES_R12_BRIEF.md, state at the bottom of NOTES.md.

r8 round DONE 2026-11-26 01:45: out/BLOCKED.mp4 joined, all 32 notes marked fixed (4 "Partly"); open items at the bottom
of films/cannon/NOTES.md. motions.py walk() fixed + locked again (read-only). The hook pipe is now 30 deg (take 11 was 58).

**r13 (2026-11-26 afternoon):** notes #56 #61-#74 done after a usage-limit take-over: mouths fixed at the root (stache in front +
film.py close_shot _one_mouth), s14 rebuilt (boss beside his long gun, real push, burst). VideoHub v26 = whole film r13 360p;
notes marked (5 PARTLY). Open list at the bottom of films/cannon/NOTES.md. Awaiting the user's notes on v26.

**r14 (2026-11-26 evening):** notes #75-#81 + the user's call that the foundry is a CLOSED hall with a super-tall roof
(places.py hall(), no sun shadow from it). VideoHub v27 = whole film r14 360p; notes marked. Quick per-shot renders (run.sh)
are OK'd by the user (2026-11-26) even when the VideoHub note says DO NOT RENDER (that means hub_render). Open list: NOTES.md r14.

**r15 (2026-11-26 night, taken over on the other account after the 18:19 cut-off):** chat notes on v27 done: hook flows
into s02 with no cut, coal heap at the shovel, s18/s19 centred, s20 belt/squeeze redone, s21 real crawl + moving camera.
NEW collide.py (film folder): `blender -b out/sNN.blend --python collide.py -- sNN 3`, ~10 s a shot, ray-count inside
test, in-frame only; look at a still before fixing (many hits are hidden or intended). VideoHub v28 = whole film r15.
Polish list P1 (real valve wheel, s08) + P2 (background buildings with depth) in NOTES.md r15. Awaiting notes on v28.

**r15b (2026-11-26 ~22:00, finished on account 1 after the other login hit its weekly limit):** "fix the offs" on v28:
s20 arrows out of the caption band + orbit camera (passes), s21 flips in frame + damped shake. VideoHub v29 = whole film
r15b. Open list at the bottom of NOTES.md. Awaiting notes on v29.

**r16 (2026-11-27 night):** notes on v29 "boring/slow, they're just there, anticipation + follow-through, hook camera can
do better". A fresh audit agent ranked every shot (out/r16/AUDIT_R16.md), then 4 fixers A-D (2 at a time) put
wind-up -> action -> follow-through -> moving hold on s01-s03 s05-s13 s15-s17 s19-s21. VideoHub v30 = whole film r16.
Lesson: kit.key() under NLA strips keys value minus the strip (use rawkey, places_r16_B.py); shots render with lens
free=1. Awaiting notes on v30; open list at the bottom of films/cannon/NOTES.md.

r17 (2026-11-27): user on v30 "when he jumps down push the camera out a little, feels a lot zoomed in; fix s21 s20".
s02 seat backed off 1 m (PB); s20 gunner left + wider end lens; s21 crane 40->66 with a soft stop, closer arc. VideoHub
v31 (cannon_r17_full_360p.mp4). Details in films/cannon/NOTES.md "r17". The user likes wider framing than our default
close seats: when a shot feels "zoomed in", back the seat off ~1 m rather than widen the lens.

r18 (2026-11-27): s02 camera simplified on the user's note ("push in and out, a lot of movement"): drop with him, then ONE push-out + small turn. VideoHub v32. Lesson: a camera that travels with every action beat reads as "weird"; the user wants ONE calm move per shot.

r19 (2026-11-27): s21 replanned + rebuilt (load close-up, rigid-body ball, vent sparks, boom + 252 flip in a wide, crane to the boss). VideoHub v33. User rule: every shot must read with the sound OFF (who does it, what happens, the result on screen).

r20 (2026-11-27): s02 re-spaced + camera arc left, s21 still-offs; user wants NO SUBTITLES: join with `python skill/film/join.py cannon --nocaps` (out/BLOCKED_nocaps.mp4). VideoHub v34.

r21q (2026-11-28 17:51): FINAL rendered + joined: films/cannon/out/FINAL_nocaps.mp4 (57.6 s, 1080x1920, voice, no subs; phone copy FINAL_nocaps_phone.mp4). Compile = out/farm/bf_scripts/compile.py then skill/film/join.py cannon --final --nocaps. Fire volumes make Cycles 6x slower: render fire shots at 8-16 samples (looks the same). gpu_ink now keeps see-through things out of the line pass (they drew box outlines). User is fed up with the time this film took: be fast, no extra rounds.
r21s (2026-11-28 20:28): FINAL v2 sent (out/FINAL_nocaps.mp4 + _phone). Fixed: DOF flicker/haze frames (camera rig f/128 keys under world._focus keys; world._focus now clears them; scans: out/farm/bf_scripts/flash_scan.py + blur_scan.py, run both on every final before sending), hook pipe lighter #7d8794 + glow, s01 back light x0.75. Awaiting notes.


Index note (moved from MEMORY.md 2026-12-01): Rodman cannon Blender short: FINAL v3 delivered 2026-11-28 (out/FINAL_nocaps.mp4); render lessons now in blender-short SKILL.md step 6
