---
name: ghost-army-short
description: "Hitler vs the Ghost Army cartoon short: FINISHED 2026-11-16 (user sign-off), final = out/ghost/blender/final_v2/GHOST_v2.mp4"
metadata:
  type: project
---

Script `cartoon-voice/ghost-army-script-07.md` (approved 2026-11-14). Code `cartoon-short/src/videos/ghost/` (comps Ghost,
GhostCast, GhostTurn; cast in people.ts), log `cartoon-short/out/ghost/LOG.md`, sheets `out/ghost/CAST_SHEET_v1.png` +
`turn_e0/1/2.png`. New ref 2026-11-14: "How One Cart Stopped an Entire Army.mp4" (user: textures + cloth now much better);
its gain = real fabric texture on every garment, belts/buckles/straps.

Engine toon.ts got opt-in WW2 fields (brush moustache, part "lock", face.bulb, fabric via setFabric with the user's Poly
Haven cloth maps, ww2 uniform details, hats visor/stahl/m1/fedora, FrontOpts pantsDown); engine_check 0 %. 2026-11-14 later: Outfit `trousers` (real cloth trouser legs, front view
only, Hitler on) for the pants-opening gag; then pantsDown 0..1 = animated drop + bodySide trousers; sheet out/ghost/cast_v8_drop.png awaiting verdict.

2026-11-14 eve: side card tunic done; terrain v1 (lower Rhine, set.ts) + world tour; v2 same day: flowing water shader, user's Sherman (decimated, CC-BY credit in out/ghost/CREDITS.md), nature-pack bushes/trees, sky_09/15 photo domes (assets.ts + Bridge.tsx preload); WORLD_TOUR_v4.jpg (after 2 verifier rounds: user grass clumps + lawn, ridges, fog out, water gradient, starred tanks) awaiting verdict. Halftrack is CC-BY-NC: not usable.

**Why:** the user asked for the characters once the script was approved; sheets come before animating.
**How to apply:** wait for their notes on the cast sheet; my own calls to flag: general in a red-lapel greatcoat, spy in
trench + fedora, Ghost Army actors in US service dress with stars, GIs in M41 + M1. Next after approval: world + props
(their tank models m4a3e8 Sherman scan + M3 halftrack zips are in `textures and Models`), then the storyboard is theirs.
Related: [[cartoon-short-sheets-first]], [[edison-tesla-short]], [[only-act-when-asked]].

2026-11-15: PLAN_v1 (out/ghost/PLAN_v1.md, all mine for verdict) blocked as the whole video (story/cast/props.ts), live in
VideoHub (live/ghost.html). Timings estimated until the user's VO lands, then re-cut to words.json. Blender world parked in
out/ghost/blender/ghost_world.blend until the video is approved ([[blender-after-video]]).

2026-11-15 later: user's VO in (public/ghost/voice.wav, words.json, 53.4 s, trimmed vs v7). PLAN_v1 rejected ("boring, super
generic", composition + motion issues: it was a landscape tour with small figures). PLAN_v2 ("still basic") -> PLAN_v3.md (a ride-the-object camera device per line; v2 was character-height lenses,
one gag per line) awaiting verdict; code still on v1.
2026-11-15 night: PLAN_v3 built as the live blockout (VO playing) and VideoHub reopened; awaiting the user's notes there.
2026-11-15 late: the music is already mixed into the user's VO (no separate music track). PLAN_v4.md written from measured
v3-vs-Edison/Pudding camera stats (camstats.py) + new models (MP40, MP-3008, beer bottle usable; Kar98k NC, Leopard modern);
awaiting verdict, code still v3.
2026-11-15 late: PLAN_v4 BUILT and live in VideoHub (VO), self-checked with camcheck + scripts/camstats.py vs Edison/Pudding
(out/ghost/camstats/compare_v4.txt). Awaiting the user's notes + a Panzer IV download (Sketchfab CC-BY) for the gun line.
2026-11-15 night: v5 live in VideoHub: real army blocks (~440 cards), Tiger/boat/MG34/Panzerfaust/beer models (CC-BY), café room
built, 2 Opus verifier rounds done and fixed (the max). Awaiting the user's notes. dressing.ts holds the set props.
2026-11-15 late night: user called v5 boring/too fast/clipping/one open field/cast sheet unused. Frame audit
(out/ghost/v5_audit/AUDIT_v5.md, camspeed 8.2/77/245 vs Edison 2.6/14/49) + PLAN_v6.md (7 places, Edison speeds) awaiting verdict; code still v5.
2026-11-15 latest: user left 23 VideoHub notes (#21-#43) on v5 ("just a few, more issues"). PLAN_v7.md (out/ghost) maps each;
built v7 in code (backups backup/ghost_*_v5_20261115.ts): Edison hook + bush halves (set.ts halves), aerial to tanks, dissolve,
run cam, general busy at PA.TABLE, face() depth staging, ourLaugh, crowd.ts instanced army (ARMY_A ~1300), B café spy (no
boat), C1 rifle line, D1 HQ + skull-mask fx (cast skull()), D2-3 carry on hands, D4 bar, E pontoon, F phone at table + 3D cord,
SUNW for day shots. Stills check: out/ghost/v7_check (sheet.py). Notes not yet marked fixed until checked.
2026-11-15 evening: notes #44-#50 on v7 -> verifier r1 (out/ghost/v7_audit/VERIFIER_r1.md) -> v8 (session ran out of credits) +
v9 (taken over): all 7 notes marked fixed in VideoHub, camcheck clean except known false positives. C4 is now shot 12. Live
frame grab = python static+save server (scratchpad grabsrv.py, port 8765) + window.renderOut in 3 browser-pane tabs. Awaiting
the user's notes; verifier r2 not run. Log: out/ghost/LOG.md.
2026-11-15 late: notes #51-#70 -> v10 built + all 20 marked fixed. User's "jumping issue" = the soldier's dive/hand-grab
(C3), rebuilt with real physics (props DIVE/diveCOM) + hard-cut angles (Key cut). New: shot 13 talk shot, shot 14 day aerial,
cabin interior (B2, dressCabin, nightin; small set meshes near the lens get hidden unless in a "ghostKeep" group), 3 bridges
(CROSSES), loop ends = own shots (engine haze uses each shot's mean view). Awaiting the user's notes; no verifier run.
2026-11-15 night: notes #73-#87 -> v11, all 15 marked fixed after 1 Opus verifier round on live stills. User rule this round: camera +
motion go to Blender as-is, so ONE continuous clean spline per take, no hard cuts mid-action (shot 4 = one knotPath 592-964). Bush colour bug
= material.clone() drops onBeforeCompile (set.ts ownMats now copies it). Live frame grab: old server already on port 8765 saves dataURL text
into out/ghost/v7_audit/frames (decode base64); in the hidden pane rAF never fires, so call renderOut then drawImage without rAF.
Verifier r2 done the same night (both rounds used: the 2-round max); its fixes are in. Awaiting the user's notes; no render.
2026-11-15 late: notes #88-#91 -> v12 (slam at 238 as a full act, Hitler at the desk's east end; camera to the soldier and back; fall roll solved vs the ground per lens; dizzy get-up + worried soldier). All 4 marked fixed after 2 verifier rounds. Open: a bend-at-waist get-up needs an engine pose (user's yes).
2026-11-15 late: Blender hand-off export done for the whole video (out/ghost/blender_export: cams/cards/props tracks + README, via src/videos/ghost/export.ts). Waiting on the user's go for the render passes (pass_full + pass_fgmask) and Blender.
2026-11-15 latest: notes #92-#94 + "motions way off / fall direction" -> v13 (all 3 marked fixed, 2 verifier rounds used): shot 13
two-shot 11-12 deg, shot 12 low upward lens, shot 11 = Hitler alone, over-the-shoulder on the bank -> crane to his squint; the dive
carries Hitler over to screen-RIGHT (FALL_S), lying = profile card (forceSide via side opts). Live frame grabs: scratchpad grab.py on
:8777 POSTs to out/ghost/v13_check; out/ghost/v13_check/camdump.cjs prints lens vs subject distances/separation. No render.
2026-11-15 latest: v14 (user: 1 verifier run + fix stiff/wide arms, soldier through the balloon tank, camera glitches; notes #95 #96
marked fixed): turret GI on the track guard (TURRET_GI), carriers outside the hull (2.12 m), shot 11 = squintOrbit, calmer arms
(flail, diver, café). Verifier r1 used (1 of 2). Open LOW items in LOG.md. Awaiting the user's notes; no render.
2026-11-15 night: v15 approved ("its good now") -> BLENDER LOOK PASS started (log out/ghost/blender/LOG.md, scripts gb_*.py,
driver gb_render.py + gb_comp.py). Engine side short-local pages: export.ts (cams now carry `sun`), export_set.ts (set.glb +
set_meta.json), passes.ts (full + mask + shadow-card silhouettes). LOOK_v1.jpg (11 places, ref vs engine vs Blender) sent for
verdict; no full render yet (~25-60 s/frame at 60 %, needs speed work first).
2026-11-15 later: LOOK_v1 notes -> round 2 (out/ghost/blender/LOG.md): cartoon gloss (gb_97), brighter nights, engine
toon.ts setShine (opt-in, Ghost only, engine_check 0 %), prop rework of the user's picks (desk + radio, café + cabin, bridges /
crates / buckets; NOT the Pak 40 guns), the Tigers on their original PBR maps (gb_130, user: "use the real thing").
LOOK_v2.jpg sent; awaiting verdict; still no full render (speed work first).
2026-11-15 latest (round 3, taken over): smoke cut to 1 cheap column/shot; real Shermans = raw scan HD (gb_175, matte); lifter
hands above the helmet (cast.ts LIFT_UP). Camera culling built (gb_180) but OFF: ~5 % faster and it shifted golden light.
V3_CHECK.jpg + TANK_HD_CHECK.jpg sent; awaiting verdict. Shot 8 passes need re-making before the full render. Log: blender/LOG.md.
2026-11-16: grass bends round character feet (gb_190, springs back 8 f). Tank still "melted": raw scan geometry itself; needs a
hand-modelled Sherman (asked the user to pick/download one).
2026-11-16 later: real tanks = user's hand-modelled M4A2 76w (gb_176, crisp); balloons still the scan; foot press 0.24 m; pump-up
shot works in Blender. Asked: should the balloons use the new model too? Model license/source unknown (no file in the rar).
2026-11-16 night: characters now INSIDE Blender as image-sequence planes (gb_200, passes ?chars=1; shot 8 exported only),
smoke off, day light matched to the Cart ref by measurement (gb_210). Golden/night not retuned; whole-video char export pending.
2026-11-16 02:20: FULL RENDER running overnight (user asleep): out/ghost/blender/final_v1 (gb_night.py renders, gb_final.py
re-composites with Blender water + encodes GHOST_v1.mp4; log final_v1/driver.log). Look = depth pass (gb_240), engine DOF x6
(dof.json), character key light (gb_250), no smoke, river from Blender. Check the log / mp4 first thing.
2026-11-16 07:48: GHOST_v1.mp4 done (final_v1). User notes -> fix passes 1-2 then a FULL re-render v2 (gb_full2.py ->
final_v2/GHOST_v2.mp4 + phone copy; log final_v2/driver.log; all fixes listed in blender/LOG.md 08:00-09:05): dissolve camera
(viewport handler), bush fade + bush shrink at the fall, dust, desk slam (hidden striker, strike near his fists), shake +
character saturation in gb_comp, rifles upright (cast/props up), golden Nishita sun disc off, balloon tanks = M4A2, stand-ins
keep_hidden, café decal z-fight, matte materials (gb_340, revertable), chars at approved emission 0.15 + gradient.
Lesson: any bl.py script that changes frames must unhook ghost_viewport's `ghost_frame` handler (it re-applies layer 0).
2026-11-16: user signed off: "all good project finished". FINISHED, final = final_v2/GHOST_v2.mp4. No more work unless asked.
2026-11-16 posted: YouTube gave it no push (first 10 min = 100% subscribers, old rebranded dead channel; no limited-ads icon, no Hitler in title); Instagram 9-10k (user: good for IG). Read: the channel's dead sub base, not the video.
