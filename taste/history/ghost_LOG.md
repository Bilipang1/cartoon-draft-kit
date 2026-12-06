# Hitler vs the Ghost Army: LOG

Script: `../cartoon-voice/ghost-army-script-07.md` (approved 2026-11-14). Code: `src/videos/ghost/` (comps Ghost, GhostCast, GhostTurn).

## 2026-11-14 characters v1 (user: "build the characters, use real face structure of the hitler", new ref "How One Cart Stopped an Entire Army")
- New ref studied (refcart/: overview, 2 fps grid, close-ups, 30 fps strips). Character gains over the older refs: real cloth
  texture on every garment (quilted diamonds with stitching, ribbed/corduroy, studded armour, fur collar), belts with
  buckles, pouches, cross straps, braid trims. Cloth motion: hems sway and bend with the body (crank strip f0-47), a coat
  draped over a cart reads as real cloth. Our long coats already swing with the walk (engine dress swing).
- Hitler from the Bundesarchiv portraits (Bild 183-H1216-0500-002, Hitler_portrait_crop.jpg on Commons): long oval face,
  fleshy nose, deep-set eyes under straight heavy brows, ears out, toothbrush moustache the width of the nose, hair parted
  high on his left with the forelock over his right brow (viewer's left). Nasolabial folds dropped: they read as a wider moustache.
- Engine `toon.ts` (opt-in only, engine_check 0 % changed on every baseline frame; backup `backup/toon_pre_ghost_20261114/`):
  Outfit `brush`, part "lock", face.bulb, `fabric` + `setFabric` (user Poly Haven diffuse -> neutral grey detail map,
  soft-light, rides the body + p.rot), `ww2` details (tabs, eagle, pockets, Iron Cross, boards, lapels + double buttons
  turning with the body, cap band/cord/badge, US stars, belt + Y-straps + pouches); hats visor / stahl / m1 / fedora
  (turn phase, neck guard from behind, domes keep covering the head from above); FrontOpts `pantsDown` (cuffs above the
  shoes, striped boxers).
- Cast (`people.ts`): HITLER, HITLER_CAP, GENERAL, SPY45, soldier(v), usGeneral(v), gi(v). Fabrics: public/ghost/tex (wool
  herringbone, rough linen). MY readings, for the user's verdict: the general in a greatcoat with red lapels; the spy in a
  tan trench + fedora; the "drunk generals" as Ghost Army actors in US service dress with stars; GIs in M41 jacket + M1.
- Sheets: cast_v4.png, turn_e0/1/2.png (lens 0/30/60). Fixed on the way: forelock read as a bowl cut, helmets too flat,
  cuffs read as shoes, coat lapels painted on the back view, head top poking above helmets from a crane.
- Verifier round 1 (Opus HIGH): fixed head too round (face long 1.3 / narrow .82), nose missing (ink bulb tip + nostrils,
  between eyes and moustache), cuffs read as rocks (stacked trouser folds above the shoe), US generals in German caps
  (brown peak, round US eagle plate, no cockade, bigger stars), plain GIs (collar points, slash pockets, webbing belt +
  buckle), chevron eagles (real spread eagle shape), pocket stitching, grey back-of-head hair -> darker. Kept: the goon
  expression's eyes (the user-approved Edison goon grammar). Not done: LOW item (cap cord at +-90). 1 verifier round left.
- engine_check after both rounds: WORST changed 0 %. Delivered CAST_SHEET_v1.png (= cast_v6) + turn_e0/1/2.png.

## 2026-11-14 real trousers (user: "add real pants for hitler so him opening his pants would work better")
- Engine `toon.ts` (opt-in, backup `backup/toon_pre_trousers_20261114/`): Outfit `trousers` -> every front-view leg branch
  draws through `legStroke`: a 15 u cloth tube in the pants colour (lifted like the cuffs), ink rim, lit-side sheen, ending
  above the shoe; a seat piece joins them under the jacket. pantsDown still = bare sticks + boxers + cuffs. HITLER has it on.
- Not done: the true-profile card (`bodySide`) still draws stick legs. engine_check WORST changed 0 %.
- Sheet: cast_v7_trousers.png (Hitler row crop zoom7_row1.png).

## 2026-11-14 trousers: animated drop + profile card (user: "do what's not done")
- `pantsDown` now also takes 0..1 on a `trousers` outfit: the tubes start k of the way down each leg (bare sticks above),
  the cloth between the legs follows as a sagging hammock with a curved waistband front + two stretch folds, the boxers show
  down to the waistband, the ankle cuffs bunch from 0.75; 1 / true = the old pants-down look. First try (a straight bar
  between the legs) read as a stool.
- `bodySide` draws the trousers too (far leg in shade). Seen on the sheet: the profile card has no tunic (white body, no
  vest / ww2 / fabric) - existing gap, not touched.
- Sheet: cast_v8_drop.png (drop at 0 .. 1, a run at 0.5, side stand / march / run). engine_check WORST changed 0 %.

## 2026-11-14 side tunic + terrain v1 (user: "fix it [side card tunic] ... then build the required terrain")
- Engine `bodySide` (opt-in on `o.ww2`, other casts unchanged; engine_check WORST 0 %): tunic colour (vest) over the shirt,
  fabric texture, shirt + tie sliver at the collar, near-side patch pockets, Iron Cross. Sheet cast_v9_side.png.
- Terrain `src/videos/ghost/set.ts` from realrefs/SOURCES.md (1945 Rhine crossing photos, Commons): the lower Rhine along
  +x, 50 m wide (real ~350-400 m: cartoon licence so far-bank tanks read), grey-green painted water drifting downstream +
  a 0.3 fresnel sky reflection. German bank (z > 0): Hitler's bush (3 clumps) at BUSH, towpath, 8 sandbag gun
  emplacements, barbed wire on X-pickets, shell craters, pollarded willows, brick farm, summer dyke + road + telegraph
  poles. American bank: open meadow + dirt road down from the dyke (where the tanks roll up), willows, poplar rows, a
  village + church behind the dyke. Basalt groynes on both banks, sand strips at both waterlines, ploughed strips beyond
  the dykes. Downriver at CROSS_X = 566: the empty stretch with engineers' ramps cut into both banks, a second church.
- Gotchas: Batch merging drops a geometry's colour attribute (ground rendered black) -> the ground is its own mesh; the
  engine grassHD is pure lime (no red/blue: a tint can't reach olive) -> own `meadowTex`; road ribbons need up-facing
  winding (a, a+1, a+2).
- Tour (story.ts, NOT a plan): bush / aerial / far bank from the waterline / gun line at golden / from the American bank /
  the crossing stretch. WORLD_TOUR_v1.jpg. Open: the gun-line view looks into the low sun; a near crater still close to
  that lens; sky is the engine gradient + cloud cards (CORE wants the photo HDRI: the user's sky_09 / sky_15 zips);
  guns, tanks, sound trucks, café = props/sets still to build. No verifier spent.

## 2026-11-14 terrain v2 (user: "real water physics or maybe just flowing water", "use my given models")
- Water: flowing shader on the river (set.ts riverMat): two painted layers drifting downstream at different speeds, four
  travelling wave trains bending the normal so the fresnel sky reflection ripples downstream, a sun glint, shore foam strips
  scrolling at both waterlines. Not a fluid sim: splashes / wakes come per beat when something enters the water.
  Proof: water_flow_v1.mp4 (view 3).
- User models (assets.ts, loaded by the short's Bridge.tsx before the engine builds; no engine edit): Sherman scan
  decimated offline (scripts/decimate_gltf.mjs, sloppy 2.5M -> 59k tris, public/ghost/sherman), geometry only + olive toon
  material (the photo texture broke at the decimated uv seams), welded + relaxed normals, gun at -x of the PCA axis
  (TANK_FWD -1). 12 parked on the American meadow + a column of 4 on the far ramp downriver. StarterNaturePack bushes =
  Hitler's bush + shore bushes, its 4 trees = shore trees (leaf mask tinted March green, crown normals, leaves on NOINK).
  Skies: sky_09 day / sky_15 golden on a dome following the lens; the engine's gradient, cloud cards and sun sprites are
  hidden in poseSet. Halftrack NOT used: CC-BY-NC. Credits: CREDITS.md.
- WORLD_TOUR_v2.jpg (7 views, + tank close-up). Open: scan holes still give the tank a few ink specks; the engine sun
  direction is not matched to the photo skies' sun; the gun-line crater near the lens; the aerial still shows the
  streaky water texture.

## 2026-11-14 terrain v3 (user: "there are models for trees as well use those")
- My procedural poplars removed. Skyline tree rows on both banks = the user's StarterNaturePack trees (11-15 m); shores
  keep the pack's trees + bushes. Hero trees near the lenses = the user's Poly Haven tree_small_02 (CC0), thinned offline by
  scripts/prep_tree.mjs (leaves: every 12th modelled leaf scaled 2.2 about its centre, 1.94M -> ~160k tris; wood sloppy to
  ~14.5k), public/ghost/tree02, loaded in assets.ts; 7 placed (bush meadow, tank meadow, crossing). Reads as an early-spring
  tree (fits March). WORLD_TOUR_v3.jpg.
- Seen, not fixed: in the golden gun-line view the grass tufts read as dark stumps against the low sun.

## 2026-11-14 terrain v4 (user: "fix everything since it still looks trash")
- Compared against refs (Cart, Railroads, Storm Oil, Pirate Cannonballs; SBS_world_v4 / v5.jpg) + 2 Opus HIGH verifier rounds
  (the max). Fixed: the user's grass_medium_01 clumps (instanced, ground normals, olive) replace the engine card tufts
  (dark stumps); the user's leafy_grass photo as the lawn (recoloured, patchy dry/lush tint); engine fog pushed to
  160-1500 m and tinted to the photo horizon (was milky from 25 m); low wooded ridges on both horizons; ground extended
  under them; water: depression gradient (deep teal near -> pale at the horizon), flatter big waves (steep normals
  reflected the ground as dark streaks), light ripple strokes, wet-sand edges, wavy sand + strips; reed fringe (user grass
  stretched) on both waterlines; sky photo through a saturation shader + deep-blue zenith, its painted sun turned onto
  the engine sun; dawn view key el 16; tanks: no self-shadow, relaxed normals, matte olive + grey-brown tracks, own
  inverted-hull outline on NOINK (screen ink speckled the scan), white Allied stars (sides + deck); field-grey ammo boxes
  (engine crates read pink), lumpier bigger sandbags, haystack ricks + red-roof barns as accent, fences; tour lenses
  lower/closer with a near layer (aerial over the far shore, waterline lens behind the reeds).
- Tried and dropped: steel sheen on the tank (white blotches on the scan dents), track-rut ribbons (inked edges = planks),
  a 2.2 m cylinder haystack (read as a silo). Bug: a // comment swallowed two closing braces (LESSONS rule) -> /* */.
- WORLD_TOUR_v4.jpg. Not done: verifier LOW (distant tree ink/bokeh), wildflower dots; USDLoader logs 404s for the
  grass USD's own texture paths (harmless: we bind our own maps).

## 2026-11-15 scene plan + whole-video blockout v1 in VideoHub live (user: "you create the world and plan the scenes and all
## till then i will generate the VO", "use video hubs live preview so i can check the video first since we need to create a finished video first")
- Order corrected after the user's push ("check the logs ... plannings for future use"): the agreed Blender workflow is the
  WHOLE VIDEO FIRST in three.js (animation + camera, cheap world, right-sized stand-ins), checked live; Blender only after.
  I had started the Blender world first: that step is parked in out/ghost/blender/ (ghost_world.blend: terrain port of
  set.ts hAt, Poly Haven ground blend, gravel roads, placeholder water, sky_09 camera sky + Harald HDRI light, 7 tour
  cameras; gb_lib.py, gb_10_terrain.py, gb_30_nature.py not run yet). The open Harald session was saved as a copy first:
  out/blender_test/harald_benchmark_unsaved_20261115.blend.
- PLAN_v1.md: 13 beats in 5 shots (A bush day, B night spy, C+D dawn gun line -> balloon reveal, E crossing, F loop back
  to A's first frame). All MINE for the user's verdict. Frames = estimates at ~3.9 words/s until the VO lands.
- Code: story.ts (5 shots, knotPath keys), cast.ts (Hitler, general, spy, asker, runner, marchers, gun crews, crowd, 4 lifting
  GIs, soundman, 2 US "generals", engineers; fake talk wobble until words.json), props.ts (stand-ins: 8 guns that swing to
  aim, café with night windows, sound truck + rumble rings, rowboat, pontoon bridge; tankAt: roll-in, the lift, the real
  column crossing), set.ts (tanks re-posed per frame, night = engine sky). live.ts + live/ghost.html; .videohub/project.json
  now points at ghost (Edison's saved as project_edison_20261115.json).
- Engine: put() now forwards `pantsDown` to toon (one field; backup backup/act_pre_pantsdown_20261115.ts). engine_check run.
- camcheck: SNAP at 167 fixed (the look swung 180 deg over the river -> backward fly-over that keeps facing the river);
  two-shots re-staged (~1.2 m apart, ~13 deg from the lens) + a dialogue cheat (face halfway to the lens). Left: UNDER on the
  shore slope / meadow roll = false positive (camcheck assumes flat ground); SIDECUT 423-425, 1419-1426; BACK 1466-1490 =
  the dive into the bush (meant).
- Not done: no render, no verifier (blockout for the user's live check); no VO / lip sync; the café, guns, truck, boat, bridge
  are stand-ins for Blender.

## 2026-11-15 VO + plan v2 (user: VO trimmed, "use whisper", PLAN_v1 "boring and super generic", composition + character-motion issues)
- VO: Downloads/Ghost VO.mp3 -> public/ghost/vo/ghost_vo.mp3, voice.wav (48 k mono), 53.37 s. faster-whisper medium.en (cuda) ->
  words_raw.json; words.json = 4 stacked onsets split (He runs, but sir, Drunk American, You see). Not wired into voice.ts yet.
- VO differs from script v7: "but sir", spy says "tomorrow", "By morning", "zips up", soldier DIVES + "Sir! Stop! ...all night",
  new "Hitler freezes, squinting at the other bank", reveal = Ghost Army artists + balloon tanks + café actors (rumble/speakers cut).
- PLAN_v2.md: character-height lenses, 6 takes, one gag action per line, squint -> flight reveal. Awaiting verdict; story.ts still v1.
- PLAN_v2 rejected ("still basic, need more dynamic scenes"). PLAN_v3.md: every line gets a camera device from the Cart ref
  (lens rides the object, prop macro inside the move, things at the lens, scale jumps) + Pudding (through-window, rise).
  Awaiting verdict.
- 2026-11-15 night: PLAN_v3 blocked out (user: "build it and do the live preview"). story.ts = 7 shots (2 whip cuts:
  A back across the river f148, C back from the nest f1004), lens rides: boat (B), hero gun breech + barrel (C), lead tank (E);
  engine fly() for the hook skim, dolly zoom C5, slow-mo dive orbit C3. props.ts: guns moved in close to the bush
  (x -50..42), hero gun has no sandbag ring, hollow café with a window hole, boat / shell / phone + receiver meshes,
  heroPose A (see-through while the lens flies through, 1098-1114) + B (flat -> pumped -> carried into slot x 7).
  set.ts: tank rows moved to the far waterline (z -57/-68/-79), far-shore trees/bushes cleared from x -40..50, a 3D
  BushLow in front of Hitler (fx leaf card looked crude), outline shader uses `normal` (objectNormal broke on a plain Mesh).
  voice.ts wired to words.json + mouthData.ts (per-frame loudness). Cut by the VO: the sound truck.
- camcheck: everything PASS except UNDER (flat-ground false positives on slopes / the boat). Stills checked:
  out/ghost/v3_check/sheet*.jpg. Not done: no render, no verifier, no SFX/music (VO only), train + trucks in the
  "other half" aerial, beret on the painter, the bush itself doesn't shake (static model).
- VideoHub live reopened with the VO (.videohub/project.json: audio public/ghost/vo/ghost_vo.mp3, 53.67 s).

## 2026-11-15 late: PLAN_v4 (user: "music is already in the voice"; new props/models; "better video plan"; check motion vs previous videos)
- New models unzipped to `textures and Models/_x/`: MP40 + MP-3008 + beer bottle = CC-BY-4.0 (usable, credit when used);
  Kar98k = CC-BY-NC-4.0 (not usable); Leopard 2A6M = CC-BY but a modern tank (not used, asked).
- Camera/framing measured per frame from the code VideoHub plays: camcheck.mjs got an opt-in `STATS_DUMP=<file>` (backup
  scripts/camcheck.mjs.bak_20261115_stats) + scripts/camstats.py. v3 vs Edison / Pudding: lens travel 10.6 vs 3.2 / 6.1 m/s,
  median 30 vs 13 / 22 px/f, nobody in frame 23 % vs 6 / 6 %, hero big 35 % vs 86 / 52 %. Dumps: out/ghost/camstats/.
- PLAN_v4.md: keeps v3's devices that stay on a person, replaces the ones that leave them (hook skim -> OTS swing, 46 m aerial
  -> 7 m crane over Volkssturm with MP-3008s, nest flight shortened onto a bird card, tank ride framed on a GI).
  Awaiting verdict; code is still v3.
- 2026-11-15 late: PLAN_v4 built (user: "build it, check it yourself in the preview"). Backups: backup/ghost_*_v3_20261115.ts.
  New: assets.ts handProp() loads MP40 / MP-3008 / beer bottle (public/ghost/models, CC-BY, CREDITS.md); cast.ts handProps()
  places them per frame (registered into props.ts: set.ts cannot import cast.ts), posed in poseSet from a clone pool.
  Volkssturm outfits (people.ts oldMan / boy). plug KEEP_NEAR ["ghostKeep"]: the engine's near-lens culler had been hiding the
  guns, shell, boat and phone for whole shots. Real column now starts on the far bridge end (z -45), ~0.42 m/f.
  Camera: A one take (OTS over his shoulder, follow-cam on the run, crane over the general onto the guard row, push-in, 7 m
  crane); whips only C->dolly zoom (1004) and D->café (1266); dolly zoom from his front 3/4 (face reads); nest at a fixed
  barrel point (the bbox guess sat inside the turret).
- Checks: camcheck PASS except UNDER (flat-ground false positives). camstats v4 vs Edison / Pudding (compare_v4.txt): nobody in
  frame 5 % (6 / 6), hero tiny 9 % (6 / 19), hero big 59 % (86 / 52), lens 6.3 m/s (3.2 / 6.1), median 27 px/f (13 / 22),
  p90 99 (59 / 75: rides, follows, whips, flights measured on the background). Stills: out/ghost/v4_check/sheet*.jpg.
- Waiting on the user: a WWII German tank model (Sketchfab CC-BY candidates: "Panzer IV Medium Tank - Toshueyi" by
  jonathanto99, 10.9k faces; "Tank PZ_IV" by DonAdam90, 22k faces); downloads need their Sketchfab login.

## 2026-11-15 night: v5 (user: "real literal army like the new reference", motion/camera not perfect, verifier + fix, the boat model,
## the WW2 tanks in the folder, café proper build, more placeholders, too generic)
- New models (CC-BY, CREDITS.md): Tiger I x4 (one right behind the crate), fishing boat (the spy's), MG34 nests, Panzerfausts. MG42 left out
  (CC-BY-SA), Panzer II left out (365k tris / 263 MB). dressing.ts: Tigers, MG34 nests, crates + Panzerfausts, command tent + map table,
  RHEIN sign, the Ghost Army art camp (tent, paint table, deflated tanks, compressor), the café room (bar, bottle shelves with the beer
  model, mirror, panelling, posters, piano, 3 tables + chairs, lamps, terrace parasols, CAFÉ AM RHEIN sign) + bartender + 3 locals.
- Army (cast.ts Block/army()): "other half" = 88 on the towpath + 120 on the meadow marching onto the bush; dawn = 66 on the bank + 120
  reserve behind the gun line; crossing = 48 GIs on the far ramp. Near ranks carry 3D MP40 / MP-3008 (within 30 m of the lens).
- Verifier r1 (8 items) + r2 (10 items), all HIGH/MED fixed: hero gun crew big, zip close-up outside the bush, low hero with the army +
  Tiger behind, diver hangs beside the raised arm (screen right), lets go at the freeze, hook keeps his head in the long-lens OTS then
  swings to his face, crane lands behind him on the march axis, tank-deck GI + lift to the aerial, carry framed wide, lantern smaller,
  leaves part after the line, no grass through the café floor. camcheck PASS (UNDER = flat-ground false positives). Stills: v5c_check/.

## 2026-11-15 late night: v5 frame audit + PLAN_v6 (user: camera boring / too fast, bodies through objects, boat full of water,
## low-angle bushes, one open field, holds too long, animation off, cast sheet unused; "check frame by frame ... redo the plan")
- All 1610 frames grabbed from the live page (python POST server + the browser pane, 2 tabs, ~1 fps each) to
  v5_audit/frames/, joined with the VO: v5_audit/v5_live_30fps.mp4. Sheets v5_audit/s_*.jpg; tile.py makes them.
- camspeed v5 p50/p90/p99 8.2/77/245 px/f vs Edison 2.6/14/49 (refs 1.3/6.3/36). render_qa: pops 249-251, 1068, 1098; snaps
  469, 1066. lookcheck FAIL saturation + yellow. camcheck FAIL: UNDER (GI column 2.1 m under the ramp, crews, reserve).
- Full list with frames: v5_audit/AUDIT_v5.md. PLAN_v6.md (mine, for the verdict): 7 places (garden, terrace, café on the
  American bank, quay battery, Ghost Army barn, crossing, garden), Edison camera-speed targets, cast-sheet poses per beat,
  nest moved onto an American tank. Code still v5.

## 2026-11-15 v7 (user: 23 VideoHub notes #21-#43 on v5, "more issues than these"; "use the skill and refs properly")
- PLAN_v7.md (note -> change, scene by scene). Built in code (backups backup/ghost_{set,story,cast,props,dressing}_v5_20261115.ts,
  backup/engine_toon_pre_mask_20261115.ts).
- A: Edison hook (zoom out + in) + the bush's front halves (set.ts halves / halfAt / story bushOpen) parting; crane up + aerial
  over the river onto the tanks rolling up (ROLL 56-126); 8 f dissolve at 140 (shots 1 | 2); run cam swings in world space;
  general busy at PA.TABLE (map, radio, mug = props mugModel, cast genMugArm); face() = cartoon depth staging (turned `deg`
  off the lens toward the partner's screen side); ourLaugh (motion study) replaces laughAct; army = crowd.ts instanced
  impostors (ARMY_A ~1300, atlas drawn once with bodyFront; near ones hidden inside NEAR); "other half" Hitler alone.
- cast.ts handAt(): 3D hand props at the card's DRAWN hand (armRig shoulder + h * HH) - fixes floating bottles.
- B: café front at night (dressing: frames, shutters, flowers, wall lamp, beams, bench), spy out of the door, dissolve 505
  to the bush (shot 9); boat hidden. C1: RIFLES line (two ranks) + track along it landing on Hitler at 689; crate painted.
- D: shot 5 HQ in front of the far village (US generals, 42 masked GIs marching), shot 8 pump + carry (lift 1.45 = hand
  height, lifters at tank-local corners, gait from distance), shot 10 bar (standing). E: pontoon low lens + crane. F (shot 7):
  phone at the field table, 3D cord (props poseCord / setCordEnd), no roll, ends on OPEN = frame 0. SUNW for all day shots.
- ENGINE (user asked "the ghost mask needs to be cloth and fit perfectly"): toon.ts Outfit.mask (opt-in) = a cloth
  balaclava on the head ball + printed skull (sockets round the eye holes, nose, teeth over the mouth). engine_check run.
- Checks: camcheck PASS except UNDER (absolute y < -0.05 on real terrain dips = known false positive); stills
  out/ghost/v7_check/s*.jpg read. NOT done: verifier, live-page frame grab of the whole video, render_qa / camspeed / lookcheck.

## 2026-11-15 v8/v9 (user: notes #44-#50 on v7 + "run the verifier on the live preview", camera/motion/bugs beyond the notes)
- Verifier r1 on the live frames: v7_audit/VERIFIER_r1.md (17 items). v8 (previous session, out of credits mid-way): A hook
  zoom-in only (#44), peek -> turn -> run (#45), run to the desk + slam + the desk snapping (#46, props deskBreak), café night
  restage, diver hangs on the fist, D1 HQ yard (#50, dressing dressHQ), D2-D3 pump strokes + carry, bar arc.
- v9 (this session, after a full live re-grab v7_audit/frames/h*, sheets hA/hC/hD/hEF): A1 lower + faster over the water;
  A2 army crane up over the tents, haystack (-9, 30) removed (+ its crowd.ts hole); C2-C3 lens on the RIVER side (#47-#49: he
  faces the far bank = 3/4 to us; the diver no longer covers his face); C4 = its own shot 12 (dissolve in; was a 140 deg whip
  snap), WHIP_CUTS 11 <- 12, cast id 12 = shotC; nest lens backed off; D1 lens ahead of the masked column; D2 from the sun side
  and ~10 m east round the carried hull (it filled the frame), over the tank row, landing behind the slot; bar heads in frame;
  E aheadLead (lens ahead of the lead tank) + a drifting crane; F table arc + push on the shock, chaseF beside the dash route
  (was on it), arriving at frame 0 with its drift (loop). The F dash route moved to props runF (story's lens reads it).
- camcheck: only UNDER (terrain-dip false positive) + STUCK diver 881-955 (the intended leg kicks while he hangs). Re-grab
  sheets iA/iC/iEF/iD, jAll, kD2b read. Notes #44-#50 marked fixed. Backups backup/ghost_*_v8_20261115.ts. NOT done: verifier
  r2, render_qa / lookcheck / camspeed (render-only checks), no render.

## 2026-11-15 evening: v10 (user: notes #51-#70 + "plenty of issues, especially the jumping" = the dive / hand-grab, "needs a serious rework")
- Pop scan of every frame of v9 (v9_audit/frames/q*): no single-frame pops; the "jump" was the dive.
- C3 dive (#60): props DIVE + diveCOM = a real ballistic arc (g 9.8, 0.55 s of flight over 858-880 = slow motion), cast diverC:
  watch -> shock + crouch -> sprint (accelerating into the takeoff) -> head-first flight (card roll from bodyUp/rollFor) -> the
  catch (fist = Hitler's SCREEN-LEFT arm, handAt) -> yank (damped spring) -> pendulum swing -> landing -> stumbles in under the
  arm, hangs on. Hitler knocked over by the catch (tilt toward him), dust off the crate. Camera: hard cuts (Key cut) at 829
  (the soldier) and 858 (side track of the flight, diveTrack), then the pair from the river side.
- C2 (#59): Hitler's bush is its own object (set ownMats/fadeTo, story bushFade): it fades while he zips IN PLACE, he walks to
  the crate, steps up, the bush fades back. The low side bush moved west (it blocked the river-side dive lens).
- A (#51-#54): v7's two-shot back (run lens front 3/4, a key round his east side), desk break kept, the cap flies at the lens
  (B.CAP), "but sir" push + arc on the general, shot 13 = a steady talking shot ("Then move the other half too"); army crane
  high over the command tent; the tree line behind the army moved 44 -> 64 (its shadows covered the army).
- B (#55-#57): shot 14 (day) + shot 3 (night) share one aerial = the day->night dissolve, down to the café door; café signs at
  eye level (lit CAFÉ, BIER blade sign, menu A-frame, string lights, kegs, lamp post). B2 in his CABIN (dressing dressCabin at
  57.5-62.5 x 25-29, own batch in a "ghostKeep" group: the engine hid the small room meshes near the lens), light nightin,
  the spy bursts in, thought bubble (cast thoughtDraw: him crying over his smashed bush), tears.
- C1 (#58) front view of the rifle line from the water, round the east side of the bush; ten Tigers; his army (crowd) in C.
- #61 30 balloon tanks (set at[], props rowOf; tankAt picks balloon vs column by crossD). #62 dzAt 2.4 -> 12 m + 20 deg arc.
- D4 (#63-#65): café interior props (taps, glasses, till, barrel, check cloths + candles, Tageskarte, clock, bunting, mirror
  lettering), bottles set on the bar, "actors" = uniforms ripped off (tearBits) -> stage costumes (ACTOR: striped shirt + bow,
  top hat + red waistcoat), comedy mask; the bar lens wider.
- E (#66 #67): set CROSSES (3 pontoon crossings, ramps via crossD), 12 column tanks rolling from 1328 (no static after the
  dissolve), bird's-eye DOWN the river, toTurret fly-down on "miles away"; the turret GI goons.
- F (#68 #69): his hand holds the 3D receiver (PHONE_EAR "grab"), props coil() = a coiled cord to the phone.
- #70 loop: the engine aims the light haze from each shot's MEAN view, so the loop ends are their own shots (1 = 0-46,
  15 = 1596-end, on frame 0's own sight line; 16 / 7 keep the takes): last vs first frame diff 9.8 (< neighbouring frames 12).
- camcheck: SNAP 829/858 = the two deliberate cuts; UNDER = the absolute-height false positive (cabin floor ~0 m, terrain dips);
  SHORT = the 14 f loop-end split (one continuous lens). Notes #51-#70 marked fixed. Backups backup/ghost_*_v9_20261115.ts.
  NOT done: Opus verifier, render_qa / lookcheck (render-only), no render.

## 2026-11-15 night: v11 (user: notes #73-#87 + "fix the motions: weird / unoptimised camera moves can't go into Blender; build the world perfectly")
- Bug #78: set.ts ownMats cloned the bush materials WITHOUT onBeforeCompile -> raw Lambert yellow; clones now keep the shader hook + cache key.
- #79/#80: only the front halves fade (story bushFade, 20 f ease) and stay gone through C (no fade back); the big bush never fades.
- C (shot 4) = ONE knotPath 592-964, no cuts: C1 rifle line in 3/4 from the water (RIFLES: 3 ranks, 1.3 m, gap -5.5..8.5, shouldered aim),
  round the shore to his east side (he goons 3/4 to any lens: goonDir), the zip, round his front to a low hero angle; props GUNS + 3 battery
  guns at z 24-25 (no sandbags, aimed 0.55 rad diagonal), gunElev = barrels lift in a ripple on the fist, crews EARS. C3: DIVE re-staged
  (D0 deep behind-left, TO, a ballistic LEAP up onto the fist), the soldier hangs 7 f, Hitler topples EAST about his feet on the crate
  (psiAt, rotRoll/fistAt follow the roll), lands with his feet up on it; the soldier kneels behind him (K_AT); lens trucks to a new angle.
- Shot 12: dissolve -> a slow truck past hero A (nest bigger, on the barrel; warm emissive fill 940-1012). Shot 11: H11/D11 both standing beside
  the crate, waist-up two-shot dolly zoom 4.3->8.4 m + 24 deg arc, facing the far bank, salute-shade (SHADE at the brow edge).
- #73 CAP [214,232] with the desk snap; #75 SNAP hand out beside the head; #76 bubble from 573, over his head; #87 bar rip: lapel grab ->
  rip with overshoot -> olive tunic halves + caps fly IN FRONT (gravity, land on the floor), no dust, no mask.
- World: dressing dressCabin rebuilt (log walls, eagle plaque, war map, portrait, desk + typewriter/phone/globe/lamp, gramophone, bulb,
  lattice rug; SPY_B1 61.45/26.95); dressHQ + set.ts: HQ trees/bushes/grass, dummy Shermans being painted, drums, jerry cans, tents, laundry,
  signpost, lamp post, bench, pallets.
- Checks: tsc clean; camcheck: no TELEPORT/SNAP/PAN/NEAR/HEADCUT/HARD CUTS; FAIL only UNDER (known false positive) + SHORT loop split.
  Live frames out/ghost/v11_check (r1 = verifier set, r2 = after its fixes). Opus verifier r1 (live stills) -> fixed: bar rip colours/front,
  freeze framing, tank crush, gun read, rifle aim, bubble, dust. Not done: verifier r2, no render. Backups backup/ghost_*_v10_20261115.ts.
- v11 round 2 (user: "run verifier round 2"): Opus verifier on 50 live frames (out/ghost/v11_check/r3). Fixed: Hitler's head sank into the
  grass (PSI_END 1.66, fall over 20 f), the nest redrawn (a big blue bird IN the nest, on the barrel, 1.25 m) + olive fill (brown read as mud)
  + fov 38 on the tank, front-bush fade 728-760, C1 lens up over the reeds, bar tunic halves fly out + down below the faces, bubble 1.3x,
  HQ lens closer on the generals, the HQ column move smoothed (263 -> 131 px/f). Not acted on: "no gun fires" (the gag: he is stopped),
  the half-transparent set at 950 (= the dissolve). Confirm frames out/ghost/v11_check/r4/W.jpg. No render.

## 2026-11-15 late: v12 (user: notes #88-#91 + "do verifier and use the skill and video reference")
- Skill rules re-read (CORE, REPEAT_ISSUES, acting / prone / one-move memories); refs: ref 15 fall (f496-540), the Cart ref overview
  (out/ghost/v12_check/ref). Impact = dust + shake (LESSONS: a flat flash disc reads as a placeholder).
- #91 slam: PA.SLAM 214 -> 238 (the user's frame), CAP [238,256], KICK at PA.SLAM. Act: glare 204-224 -> fists high + wide overhead
  (inside the head width they hid behind it) 224-234 -> 2 f hold -> 3 f strike, squash + rebound, papers (paperDraw) + dust, the general
  jolts. H1 moved to the desk's EAST END (-4.2, 18.45) + the slam lens south (-3.2, 14.6): Hitler, desk, general ~13 deg apart; laugh +
  crane keys re-aimed (K360 in-between: the pan off the general whipped at 198 px/f); shot 13 looks at the new H1.
- #88: K820 -> K846 a truck TOWARD the soldier (small pan) -> K866 back with his sprint; CROUCH [832,838], RUN [838,858].
- #89: hitlerRoll = restRoll(cam): the roll solved per lens so the head (3 HH up the card) rests 0.62 HH above gy() where the card plane
  meets the ground (the ground rises from the crate). #90: getUp() small struggle lifts + prop-up, dizzy stars (starDraw), head wobble,
  arms only on the card's -x (sky) side when lying; the soldier = front card bent over him (tilt 13, crouch), worried ("nervous"),
  look + pitch at him, hand on him (the profile kneel read as cheering).
- Verifier 2 rounds (Opus HIGH, live stills vs refs): r1 -> slam hidden behind his body, near-whip moves, plank, cheering soldier: fixed;
  r2 -> #88 #89 #91 FIXED, #90 PARTLY: the get-up still pivots as a rigid card (no bend-at-waist pose in the engine = an engine change,
  needs the user's yes). Not changed: the golden shadows / sky grade (global look). camcheck: only UNDER + the loop split. No render.

## 2026-11-15 late: Blender hand-off export (user: "do everything that needs to be done before blender")
- Per the agreed pipeline (out/blender_test/LOG.md): the engine side of the hand-off for the WHOLE video, no render, no engine edit.
  src/videos/ghost/export.ts (short-local, reads the engine: World.update = the exact live/Remotion pose) + live/ghost_export.html,
  bundle out/live/ghost_export.js (live.mjs esbuild options). Output out/ghost/blender_export/: cams.json (camera matrix +
  projection with the lens shift, per frame x layer), cards_track.json (every visible card: who / view / feet / YXZ rot / scale),
  props_track.json (guns yaw + elevation, desk fold, hero tanks, 42 Sherman instances, bush halves, army, receiver, boat + static
  spots). README.md = formats, the shot table, the stand-ins Blender replaces, what stays three.js.
- Checked: 1610 frames, no gaps; Hitler / diver feet projected through the exported cameras land where the live frames show them.
- Gotcha: the page server on :8765 (an older session's) saves POST bodies verbatim into out/ghost/v7_audit/frames/.
- Not done (needs the user's go): the render passes (pass_full + pass_fgmask), the Blender lighting, the optional bend pose.

## 2026-11-15 late: v13 (user: notes #92-#94 + "the motions are way off, follow the cartoon skill" + "the direction of fall isn't matching")
- Frame audit first (live grabs out/ghost/v13_check, grab server scratchpad grab.py on :8777; camdump.cjs prints lens vs subjects).
- #92 shot 13: the general stood 4 deg behind Hitler from the lens (CORE 4: 11-14 deg). Lens moved to the slam side (south,
  -3.0/14.3): 11-12 deg apart, Hitler the near speaker. Also K210 (the run -> desk blend) moved out: v12 passed 2.06 m from his face.
- #93 shot 12: hull cut by the left edge at fov 38. Now a low lens over the water looking up at the bank (fov 48): the whole tank +
  the bird on the sunset sky, the river below.
- #94 shot 11: they squinted at a bank behind the lens. Now one crane: opens behind them on the far bank (RHEIN sign, the
  village + tank rows), up + round their east side (lens high where it crosses their line) to the front 3/4 squint. D11 (1.7, 13.0).
- Motion (CORE 5 / LESSONS 4: lying = profile): Hitler turns to a profile card (engine turn, 8 f) once the soldier lets go, so the
  topple lays him on his back face-up; getUp lifts cut to small head-lift struggles (the big ones swung him up like a plank).
- The catch: the soldier hangs off the fist sideways (HL 0.68 rad toward screen-right, a frozen world direction from the catch
  lens), no longer stacked over Hitler's body.
- Fall direction: FALL_S = -1, Hitler topples screen-RIGHT with the dive's momentum (v11/v12 toppled him back against it); the
  C3 lens keys after 900 pan right onto the heap instead of trucking east; K_AT (1.05, 14.55) behind his body.
- camcheck: no TELEPORT/SNAP/PAN/DEAD/BIG/HEADCUT/NEAR/OVERLAP/SLIDE; FAIL lines are the known UNDER + SHORT loop split.
  Backups backup/ghost_{story,cast}_v12_20261115.ts. No render.
- v13 verifier r1 + r2 (Opus HIGH, live grids out/ghost/v13_check/ver, ver2; the 2-round max is used): fixed after them: shot 11 is
  Hitler ALONE (any crane round two men stacks one head on the other), the whip lands OVER HIS SHOULDER on the far bank (fov 30, the
  look kept on the bank line with nearOn() so the spline never swings), holds ~1 s, cranes round his east side to the 3/4 squint;
  the catch holds the fist 11 f (GL) with the soldier kept BESIDE him (LEND 0.45; straight under the fist = camcheck OVERLAP), then
  scrambles round behind the feet (bezier) to K_AT (0.95, 15.25), crouched + shocked; the fall 24 f; Hitler turns to profile at GL;
  shot 12 push in, cInf 0; the café dissolve looks higher (roof off the heads); Hitler's snap on his screen-left hand (SNAP_L).
  Open from r2: shot 13 is a 40 f talking hold with little body acting (LOW); the shot-12 water still shows bright sky reflections.

## 2026-11-15 latest: v14 (user: "one more verifier run, then fix": stiff acting, arms wide for no reason, a soldier through the balloon tank, camera + motion glitches; notes #95 #96)
- Verifier r1 (Opus HIGH, 161 live stills every 10 f, out/ghost/v14_check/ver/S0-S4) -> fixed:
  - #95 + verifier 1: the turret GI sat on the barrel line (gun through him, legs in the hull). Now on the lens-side track guard
    (story TURRET_GI = [2.08, 1.12, 0.7] off the tank centre; scan 7.45 x 3.25 x 3.71 m), legs dangling outside; toTurret re-aimed.
  - Verifier 2 (user's "balloon tank"): the 4 carriers stood 1.12 m off the hull centre = inside it (heads in the lifted hull).
    Now 2.12 m (outside), waiting spot +0.4 m (+0.9 stood on the pumper: camcheck OVERLAP).
  - #96 + verifier 3: shot 11 = ONE smootherstep orbit (squintOrbit 1004-1064) round H11; the look stays on him, yawed <= 4.5 deg
    toward the far bank while it is in view (v13 = 30 f dead creep + a 90 deg orbit in 30 f; a look on the bank line lost him).
  - Arms (user "hands wide"): flail = alternate pumps at chest-hip height + a hop flap (was both hands overhead 40 f); diver
    wind-up = fists low by the hips, sprint arms pump close; café ta-da 8 f then hands on hips + finger-gun on the wink, swaying.
- Not changed: verifier 7 (feet up on the crate = the staged fall), 8-11 LOW. camcheck: only the known UNDER + SHORT loop split.
  Checks: tsc clean, live stills out/ghost/v14_check (b_/c_/d_/e_/f_). Grab server: scratchpad grab.py on :8779. No render.
- v15 (user: "make the gooning GI sit properly, like the Edison code"): Edison's seated goon recipe (castLate teslaLate):
  mode sit + chair 1 + seat 0.98 HH, y = soles 0.5 m under the guard top (hip ON the guard, shins hanging), LAP goon fist,
  pull 0.4 (SEAT_PULL), the other hand braced on the guard. Faces the way the tank drives (nrm 0.15, 1) and the toTurret
  landing moved to ~50 deg off his facing: front-on, the chair thighs foreshorten and he read as standing. TURRET_GI dx 1.95.
  camcheck: same as before plus "UNDER turret -0.22 m" constant 1360-1475 (the checker vs the seated card; his feet hang
  ~0.57 m over the deck in the stills i_1440-1466). No render.
