# Heist (GTA gold vault): LOG

## 2026-11-18 — script v23 APPROVED ("script approved for the heist video build character sheets")
Script: ../cartoon-voice/gta-heist-script-23.md. Refs: out/heist/realrefs/SOURCES.md.
- Files: src/videos/heist/people.ts (CJ, BIG_SMOKE, HITLER = rocket HITLER_R, HAWKING, COP_A, COP_B), props3d.ts (Hawking's
  chair with the speech screen, shovel, 400 oz gold bars / stack / pile, plans A + B + torn halves, truck keys, handcuffs,
  tunnel prop timber, steering wheel), Sheet.tsx (comps HeistSheets = cast + props + 7 motion pages, HeistMotion = 30 fps
  preview of all 19 actions, HeistTurn).
- No engine edits. Held props are 3D sprites drawn at the posed hand on the sheets (hand ball redrawn over the prop); in the
  film they need engine Hold kinds or a short-level hook (engine change: ask first, two-account rule).
- My calls (for the user's verdict): CJ = red/navy plaid flannel + jeans + white sneakers, thin moustache (original, not the
  game look); Big Smoke = Moose look on the "fat" build (no engine change needed); Hawking's chair generic (no brand), screen on
  a swing arm at his left; Hawking's mouth never moves (the screen types the words); cops = generic navy, gold star badge;
  plan drawings; the dig cycle; the timber falls away from Big Smoke (onto the tunnel side); the gold bars drawn x1.6.
- Gotcha: Root.tsx has mixed line endings (3 CRs). A script that guessed "\r\n" from the file and anchored on it copied an
  82-line block 3 times (rindex of a far CRLF). Repaired exactly (copies verified identical, removed). Anchor on "\n" only.
- Round 1 self-check fixes: CJ's plaid hidden under a vest -> plaid shirt; dark gold (metal 1 in a dim env) -> brighter;
  dark steel; back-of-head discs lighter; Big Smoke's rest arm stuck out past the belly -> rest at the build's own rest point;
  plans cropped -> smaller, at the chest; rip hands at the sheet edges; dig redesigned (D-grip below the chin); timber arm
  from the wrong shoulder.

## Round 2 (2026-11-18): user "Yo cj needs a tank top. And analyse the facial structure of cj and smoke for better accuracy"
- Read the real looks off gta.wiki (Appearance sections + infobox art; viewed only): CJ = slim + short, long narrow face, high
  forehead, tight caesar cut with a straight hairline, strong cheekbones, narrow chin, thin moustache + a bit of chin hair, white
  tank top, blue jeans, black tennis shoes. Big Smoke = large, goatee, black bowler, black square glasses, green short-sleeve
  button-down over a white undershirt, blue jeans, black dress shoes; face wider than tall, heavy jowls.
- ENGINE (user yes, account 2 not on the engine; backup backup/engine_toon_before_heist_2026-11-18.ts.txt), all opt-in Outfit
  fields: tank (scoop neck + armholes, front view; no buttons in profile), goatee (chin patch joined to the moustache, front +
  profile), squareGlasses, band (bowler / top-hat band colour). engine_check: identical to the pre-existing drift logged after
  the V-2 edit (same frames, same %), so 0 change from this edit.
- people.ts: CJ + BIG_SMOKE rebuilt on those looks (our own drawing, no game art).
- Verifier r1 (6 HIGH, 7 MED) fixed: prop page = copy of page 0 (Remotion captured a reused tab: the delayRender is now taken
  during render with useMemo per page), timber on his near side + gripped, rip then throw, Hawking's hands really in his lap
  (seated coords) with the cuffs between them, forearms redrawn over the gold stack, keys at the fingers and bigger, a 3D door
  panel + pull handle for action 14 (near side, the far arm gooning), hands kept inside the cells, dirt rides the blade and is
  thrown, bigger speech screen.
- Not fixed (accepted): hat brims hide faces at lens 60 (engine hat geometry, same as approved shorts: keep lenses < ~45 deg
  on hatted faces); goon smear front-side only; profile views show no tank armhole and no glasses (engine profile).
- Verifier r2 (cap reached) -> fixed after it: "third hands" = turnArm moves posed hands on a turned body while the redrawn hand
  ball sat at the unturned spot -> every prop hand is now an abs pin on the card; timber inside the cell, one near hand; dirt
  stays on the blade through f20 and is thrown back over his shoulder; CJ's head long + narrow (face long 1.4, narrow 0.8);
  Smoke's square glasses in profile (engine, opt-in on squareGlasses); bowler lifted 0.07 HH so the brim clears his glasses;
  CJ's mouth returns inside the blink; the speech screen is its own prop. engine_check v3: identical to the pre-existing drift.
- Deliverables (sent 2026-11-18): out/heist/HEIST_CAST_v1.png, HEIST_PROPS3D_v1.png, HEIST_MOTION_v1_p1..p7.png (every frame),
  HEIST_MOTION_v1.mp4 (30 fps, render_qa clean), HEIST_TURN_v1.jpg. Awaiting the user's verdict. No world, no storyboard.
- Gotcha: a scratch .ts file written by the Write tool is CRLF; anchor replacements must normalise line endings.

## Round 3 (2026-11-18): user "plan a and plan B should be in a board like a proper planning like a heist"
- props3d.ts heistBoard(torn): a cork board on a wooden easel (frame, marker tray), face texture = "THE GOLD JOB" header, the bank
  blueprint (VAULT marked), polaroids (the bank, gold truck 2AM, vault door), sticky notes, red string pin to pin; torn = paper
  strips left under the plans' pins. The plan sheets are separate (BOARD_PLANS positions, PLAN_ON_BOARD 0.72) so they come off.
  markerPen() for Smoke.
- Action 4: Big Smoke marks up plan B then plan A on the board with the marker, turns to the crew grinning and talks.
  Action 5: Hitler grabs both sheets, tears them off the board (strips stay on the pins), throws them away, points at the floor
  ("we dig a tunnel"). Board scenes draw actor + board at 0.75-0.8 (Fig.k) so both fit a card; the board stands behind (smaller).
- My calls: easel board (portable hideout prop), its contents, the marker-up beat, the point-at-the-floor ending.
- Files sent: HEIST_PROPS3D_v2.png, HEIST_MOTION_v2_p2.png, HEIST_MOTION_v2.mp4 (render_qa clean); full set HEIST_*_v2 in out/heist.
  No engine change this round. No verifier round (the 2-round cap was used on v1); I checked the frames myself.

## Round 4 (2026-11-18): CORE line added (user yes) + "walking weirdly like hands and legs are moving in parallel", "the board should
## be a big prop", "characters placement should be able to be changed", "micro reactions or body movements might have been ignored"
- CORE §5: added the "Motion is 30 fps and smooth in production ..." line (user yes).
- Walk diagnosis: the engine walk was physically timed (arm ~ the opposite leg), but the swing foot kicked up BEHIND at toe-off while
  the same-side arm was still forward; front-on that lifted foot reads as the stepping leg = arm + leg in parallel.
- ENGINE (backup backup/engine_toon_before_walk2_2026-11-18.ts.txt): opt-in walk v2 (setWalk2): the foot lifts as it passes/reaches
  forward (h = liftH sin(pi s^1.6)); each arm swings forward while the OPPOSITE foot is up (arm phase +0.175, front + side-on
  pendulum), still opposite at heel strike. Runs unchanged. OFF by default: every other short is unchanged until the user approves it
  as the default (then engine_check before/after + baseline). Heist cards turn it on per draw (drawFig).
- Comparison: comp HeistWalkAB -> out/heist/HEIST_WALK_AB.mp4 (left now, right v2; CJ lens 20, Smoke lens -20, Hitler lens 55).
- Board rebuilt BIG (props3d heistBoard): 2.6 x 1.5 m cork face on a rolling steel stand (uprights, footed bases, casters, cross brace),
  marker tray with markers / eraser / mug, a clipboard; pinned: header, city map with the truck route + train yard, bank floor plan,
  photos (bank, vault door, gold truck), two guards crossed out, newspaper clipping, schedule card, crew cards, sticky notes, string.
- Placement is a parameter: stageOf(actor, ax) puts the board at true scale (2 HH per metre) and every reach comes from the board;
  action 4 (Smoke beside the board) + 4b (Smoke in front of it, back to us, turns round) prove it; action 5 Hitler in front of it.
  Board scenes use 3-column cells.
- Micro motion: live() layers breath, a slow weight shift, head drift and a blink every ~2 s on every action frame (smooth).
- Deliverables: HEIST_WALK_AB.mp4, HEIST_CAST_v3.png, HEIST_PROPS3D_v3.png, HEIST_MOTION_v3_p1..p9.png, HEIST_MOTION_v3.mp4 (render_qa
  clean). Awaiting: approval of walk v2 as the engine default.

## Round 5 study (2026-11-18): micro motion re-measured on the train (13) + cart (21) refs -> out/motion/MOTION_STUDY.md "Round 13". Nothing changed in code yet.
- Rebuilt (user yes): Sheet.tsx live() now works by role, per action (table MM): act = smooth body sway every frame, 20-24 f
  period, head ~+-10 % of its width at amp 1 (tilt 3.2 deg + head 1.4 deg 2 f behind, bob twice per sway); calm (CJ 2, 11) = one
  slow ease-out lean ~12 % over ~40 f; hold (Hawking 3, 9) = still, face/eyes only; walks untouched. Every role: an expression
  swap dips the head ~6 % (2 f down, 4 f back), a line's first open mouth lifts the head ~4 % over 3 f, it sinks through the
  phrase and settles after (read off the action's own frames). Action 13 lean-in = 4 f smoothstep snap (8 deg) settling a quarter
  back over 25 f (ref: 1 f; CORE keeps every frame smooth). Breath kept only on holds (refs show none).
- Measured on our preview (head tracker): CJ 12 sway +-7 px on a ~90 px head (amp 0.8), CJ 13 snap steps 6/9/8/3 px, max step
  elsewhere 2-3 px, Hawking 0 px. render_qa: no black / frozen / pops / snaps (push-in + glide lines are camera checks, n/a).
- Files: HEIST_MOTION_v4.mp4, HEIST_MOTION_v4_p1..p9.png (renders in v8/). No engine change. No verifier round run.

## Round 6 — the WORLD (2026-11-18): user "build the world for the heist script and use real referene from the game and all to build"
Hard gate read (CORE, LESSONS, memories, REPEAT_ISSUES). Game refs viewed (gta.wiki text + Bing image results, nothing downloaded):
realrefs/SOURCES.md "World refs". No engine edits. Textures: the user's Poly Haven zips (asphalt, pavement, herringbone concrete,
floor tiles, plaster, rusty metal, metal plate, carpet) copied at 1k to public/heist/tex (4 MB); rocket + bell sets reused.
- Files (src/videos/heist): hkit.ts (heist textures + materials, granite ashlar, palms, cobra-head lamps, mast-arm signals,
  hydrant, news boxes, bench, bins, chain-link fence, cones, dumpster, lane paint, zebras, generic towers, neon, signs),
  vehicles.ts (Big Smoke's red long-hood semi like the game's Packer with a named driver door, 53 ft box trailer, black-and-white
  cruisers with flashing bars, sedans, Securicar-style van, GP38-style loco, boxcar, tank car, container well car, crossing
  signal), club.ts (the backroom hideout: the Big Score crew meets in the strip club backroom; our club "VELVET LOUNGE"),
  street.ts (Power Street: Union-Depository-style polygonal granite tower + plaza + steps + hedges + monument sign + loading
  dock; the construction lot with the shaft, A-frame hoist, spoil heaps, timber, office, toilet, dumpster, the truck; cops DYN),
  under.ts (shaft, 71 m timber tunnel, breach into the vault; the vault after the game's: gold carts lining a grate aisle,
  cages + racks, hazard pillars, round door, warning + VAULT 3 signs, CCTV; cave-in DYN + the mouth post), yard.ts (East LS
  yard: main line + grade crossing with flashing lamps + gate arms, stub tracks of boxcars / tank / well cars, freeway
  overpass with graffiti, river channel + steel arch bridge, brick warehouses + water tower, gantry crane, floodlight masts,
  yard office, truck on the tracks with the trailer unhooked, the freight train DYN), set.ts / story.ts / plug.ts / cast.ts /
  load.ts / live.ts / Bridge.tsx (copied from rocket's wiring; composition NOT registered in Root.tsx, like rocket).
- Tour = 9 shots / 1290 f, cameras MINE, sets only: club wide + board, street day + lot aerial + night cops, tunnel, vault,
  yard night + golden aerial. Live page live/heist.html (node scripts/live.mjs heist); stills via livegrab.
- My calls: the backroom setting (game's Big Score) as a strip-club office with our own club name; the tunnel starts in a
  construction lot across Power St and runs 71 m under the street; the vault is right under the plaza; the truck is a tractor
  + box trailer so CJ can unhook the gold; the yard road crosses the main line at a gated crossing; own logos everywhere.
- Rounds w0-w5 on my own stills: south-side towers shaded the whole block (now low-rise), magenta interiors/night (neutral-cool
  interior fill, bluer night, fewer pink lights), red wood (raw-plank + brown-plank sets), vault lens inside a cage + no gold in
  view (carts now line the aisle), yard lenses blocked by a boxcar / a roof / relay cabinets.
- Gotcha: InstancedMesh gold bars (castShadow on) under the plaza darkened the whole street above in the sun pass (bisected:
  hide under -> lit, no vault -> lit, no gold -> lit). Gold instances castShadow = false (the vault has a solid ceiling).
- Gotcha: Object.assign(mesh, { position }) throws (three's position is read-only): hkit mpos / mrot helpers.
- Gotcha: Bash heredocs with apostrophes broke again; file writes go through the editor.
- Verifier r1 (Opus HIGH, SBS_w5a/b vs refs 13/20/08/18 frames): 4 HIGH, 2 MED, 1 LOW. Fixed: palm fronds cast no shadow (their
  blotches read as blue spills + a ghost streak), lot dressing (pallets, rebar, pipes, cement bags, a drum mixer, ochre sand set),
  cop cars white with black bonnet/boot, night asphalt (flares, manholes, oil stains), yard night re-lit from behind the lens,
  the tour train kept far down the line (it had crept into the truck on the global frame clock), lighter ties, mixed tank paint,
  calmer girders, a rug in the club, metal buckets in the tunnel.
- Verifier r2 (cap): cop car still dark, saturated blue shade pools by day, placeholder mixer/winch, black ties, black tank car,
  flat vault walls. Fixed: thin black bonnet/boot plates only, softer day shade [.40 .38 .45], a lathe drum mixer on a frame +
  tyre tracks, an open winch frame, brown-violet ties, a trackside signal box + loose ties, no black tank cars, a teal wall band
  + grey floor edge in the vault; then moved the new signal box + a manhole out of the lenses. No 3rd verifier round (cap).
- Final sheet: out/heist/world/WORLD_TOUR_w8.jpg (stills w8/). Known left: the lot aerial's lower half is still plain sand; the
  A-frame shade on the shaft timbers reads blue; the tank cars go dark against the golden backlight; cars are blockout bodies
  (BLENDER_LIST). VideoHub project.json NOT switched (still the V-2 world): live page = live/heist.html.
- 2026-11-18 user "where is the train though": the tour had it parked 150-170 m down the line (unseen). Now per tour shot
  (story.ts TOUR train): night nose at x -52 (under the overpass, headlights on, behind the truck), golden aerial at -34, both
  creeping in 0.04 m/f. Night lens moved beside the main line (it looked straight down the track, so the truck hid the train);
  relay cabinets + signal box + the first 2 east boxcars on track -6.5 moved out of that lens. VideoHub now plays live/heist.html
  (V-2 project.json saved in out/heist/videohub_project_rocket_backup.json). Stills out/heist/world/w9/.

## Round 7 — VO in + take 1 (the hook) in its OWN VideoHub preview (2026-11-18)
User: sent "GTA VO.mov", the Samurai transition note ("remember this"), "use the cartoon skill updated one and build the video
in a separate video hub preview since i will be working on two projects at once".
- CORE §3 got the Samurai joins rule (user said remember it): every join keeps the eye's anchor in the same screen spot; six ways.
- VO -> public/heist/voice.wav (loudnorm -15.3 LUFS, 64.3 s) + words.json (whisper medium.en) + mouthData.ts; voice.ts wired.
  The VO follows script v31 plus a new last clause "while CJ sits on the gold trailer and watches".
- SEPARATE PREVIEW: VideoHub project (Bili PC)\VideoHub\films\gta-heist (index.html + heist.js bundle + audio/mix.wav + words;
  public = junction to cartoon-short/public). Build: `LIVE_OUT=../VideoHub/films/gta-heist/heist.js node scripts/live.mjs heist`
  (live.mjs got the LIVE_OUT env, default unchanged). cartoon-short's own .videohub/project.json stays on the V-2 short.
  live.dur = 15.07 s while only the hook exists (raise it as takes are added).
- Hard gate read this round: CORE, LESSONS (all), REPEAT_ISSUES, every references/memories file.
- story.ts: FILM = true (the tour is still there with FILM = false); take 1 = knotPath through 14 knots (out/heist/plan/PLAN_v1.md).
  cast.ts: the hook staging (backups story_tour / cast_tour / set_tour / club_tour .ts.txt). set.ts: Hawking's 3D wheelchair at his
  mark with one prebuilt speech screen per typed state (typedAt). club.ts: TABLE moved to (3.2, 2.6), BOARD_X -1.0 (my calls).
- Gotcha: the seated card sat BEHIND the chair's 3D seat base, which hid his legs: the card stands 0.3 m in front of the chair centre.
- camcheck 0-451 PASS (JUDGE: EMPTY 139-179 = the board shot on "gold vault", SIDECUTs are faces passing the frame edge mid-move).
  Grids every 3rd frame: out/heist/film/h4_grid_1..4.jpg. Opus HIGH verifier round 1: see below.
- Verifier r1 (Opus HIGH, h4 grids): 3 HIGH, 3 MED, 1 LOW, "not shippable". Fixed: an action on every name (Hitler's fists come up
  to his chest, CJ's lazy two-finger "sup" wave, Big Smoke rubs his belly), the crane goes straight up off Big Smoke, the board
  shot zooms to fov 18-19 so the vault-door photo fills ~40 % of the width on "gold vault", creeps on the Hawking + Big Smoke holds,
  CJ smile_closed on "relax", Hawking whole in frame by "wheelchair" (430). Not fixed: Hitler's uniform reads olive (the approved
  sheet design). camcheck PASS again; grids out/heist/film/h5_grid_1..4.jpg. Sent to the user in VideoHub live (no render).
- 2026-11-18 user: "live preview not playing". Cause: VideoHub's /live/ server refuses any file whose REAL path is outside the
  film folder (util.isInside on fs.realpath), so the public/ junction gave 403 on every texture and the loader stopped
  ("heist tex metal_diff"). Fix: scripts/live_mirror.py hard-links cartoon-short/public into (Bili PC)\VideoHub\films\gta-heist\pub
  (no extra disk); index.html STATIC_BASE = "pub/". Not "public": the hub caches realpaths per path string, so the old junction
  paths stayed refused until a hub restart. Re-run live_mirror.py after adding/replacing a public file. Checked: READY, no error.
- 2026-11-18 user on take 1: "very bad animation video and boring", "come up with better plans … explore options".
  Studied the duel ref (same Hitler + Hawking format) + the burglar ref at 1.5 fps: big-motion hook, an angle change every
  1-2 s (ground lens, top-down, POV, face-filling reactions), full-frame screen insert for Hawking's one-word gag, joins through
  objects, a loop ending. v1 had a lineup + one camera height. Wrote out/heist/plan/PLAN_v2.md: 2-4 options per scene, my picks
  marked; nothing built until the user picks.

## Round 8 — scene 1 rebuilt to PLAN_v2 ★ H1 "the door kick" (2026-11-18, user: "Build starred picks")
- moves.ts (new): every position + beat time shared by camera / cast / set. Hitler: OUT (behind the closed door) -> kick (3)
  -> P0 -> straight to the board, trapezoid speed 1.4 m/s (WALK 2-150), turns to the room 134-148, slams the vault photo at 151.
  Crew placed along his path in naming order: Hawking (chair by the door, faces the door, turns to follow him 26-42), CJ (chip
  flips 36-150), Big Smoke (seated by a side table, drumsticks, bites in turn). Board moved to x 0.9, poker table to (-1.9, 1.5).
- club.ts: door ref (kicked open with a bang + bounce), board jolt + a pin popping off the photo, Big Smoke's own chair (tips back
  on the laugh, pivot = back legs), side table + chicken bucket + napkins, a wall clock placed from the Hawking framing's sight
  line (minute hand steps per typed letter). props3d.ts: chickenBucket + the short's Hold3D hook ("tin" = drumstick, "rag" =
  poker chip with ArmPose.coat = toss height). load.ts: walk v2 on for this bundle (opt-in, as on the sheets).
- story.ts: knots computed from the walk: low on the door -> side truck across the path (lens 3 m to his left, the crew facing it,
  each named man centred with Hitler striding through) -> in front of him at the board -> level push into the photo -> the one
  whip (WHIPS 184) to Hawking -> clock framing -> push into the screen insert (exact screen transform from three.js) -> pull back
  for "Hel" + the clock -> Big Smoke face beat on "cracks up" -> medium for "we're so dead" -> side-by-side CJ + Hawking two-shot.
- Gotchas: a slam shot from BEHIND never reads (posed arms read only front-on): he turns to the room and slams beside him; a fist
  0.45 m in front of a board slides off it in a push (parallax): he pulls the fist back as the lens pushes; Hermite knots far
  apart overshoot inside an insert: add knots every ~12 f there.
- camcheck: only BIG 281-310 (the planned 1 s face beat on "cracks up"); JUDGE: the whip 173-197, EMPTY = the photo push +
  the insert (their subjects are props). Grids out/heist/film/k7_grid_1..4.jpg.
- Verifier r1 on round 8 (4 HIGH, 4 MED) -> fixed: door SHOVE (both palms) + a 3 f fling, the chair starts turned to the wall so
  its turn on "Hawking" reads, bigger chip toss, Hawking chest-up (screen + a 1.5x clock in frame) instead of the deep insert,
  Big Smoke's "we're so dead" from 3/4 board side (Hawking in frame), CJ grabs with the NEAR arm + swivels Hawking a full 360,
  two-palm "relax", brighter INTERIOR key (lit 1.32, hemi .46) + a warm fill light over the crew. Known left: Hitler passes in
  front of Hawking ~f48-63 (depth overlap), camcheck BIG 209-239 (Hawking chest-up beat).
- Anti-clip: cast.ts SOLIDS (board, side table, bucket, both chairs, safe, tee boxes, CCTV shelf, poker table) + placeFit()
  = engine/contact.ts fit() on every put(); a character's own chair is excluded from his list.

## Round 9 — user: re-plan every scene after the hook from ALL non-war refs, build section by section, then 3 Opus verifier
## rounds comparing shots with the refs (readability, timing, movement), use the anti-clip code (2026-11-18)
- Ref sheets studied (1.3 fps): mine salting, railroads, drivers filming, pink prison, pirate cannonballs (+ duel, burglar).
- Plan: out/heist/plan/PLAN_v3.md (scenes 2-6, every join with anchor + screen spot). Build order S2..S6, then verifiers.
- S2 built (shots 1 ext to 508, 2 vignette A 508-548, 3 vignette B 548-580, 4 room 580-811): moves.ts S2 block, s2props.ts (pad
  with marker-driven wipes, MEIN TUNNEL sheet, page halves, gold van with OPEN hold + door leaves, drill rig), s2set.ts (poses,
  props face the live lens), cast.ts hitlerS2 / cjS2 / smokeS2 / vigA / vigB, the Hold3D hook draws snap() sprites for keys
  ("revolver"), shovel ("glass"), marker ("binoc"), torn pages ("bottle"). Staging calls (mine): Smoke draws on a lap pad (a flip
  chart would block Hitler at the board), Hitler stands at Smoke's LEFT (between him and the lens = back views), CJ at his right,
  vignettes graded with ShotDef.css sepia (the engine memAt look read only as grey). camcheck 0-810: only BIG 209-239 (hook).
- Gotchas: a solid "hold" box buries cards inside it (open shells only); the near-lens culler removed new props (KEEP_NEAR names);
  a 1.8 m van hold cuts standing heads (crouch); props held in front of a face hide it (pad/sheet at chest height, smaller).
- S3 built (shots 5 tunnel 811-850, 6 vault 850-920, 7 flashback 920-950 yard golden sepia, 8 drag 950-1030, 9 lot night
  1030-1100): moves.ts S3 block (tunAt along the drive, hitlerVault / cjVault, sledS, cjLot), s3props.ts (gold sled, floor plate,
  hug stack, 1940 gold train, flipping calendar, planted shovel = the J2 match), s3set.ts (poses, the cave-in lumps falling inside
  the shaft, the lot chair + cuffs, a NOINK dust cover 1084-1114 sized from the frame corners), cast tunnel5 / vault6 / flash7 /
  drag8 / lot9 (dust geyser puffs). KICKS 151 / 660 / 1072. Fixes: vault lens down the grate aisle (behind a cage bay first),
  flashback keys + Hitler needed PL.yard (+3000 x: it rendered a white void), Smoke on the shaft's -x side, lens from the winch side.
- street.ts hides the A-frame hoist + rope + bucket when FILM (its legs crossed every lens on the cave-in; the script never uses it).
- camcheck UNDER assumed flat ground y 0: opt-in `floorOf(shotId)` read from the short's plug module (heist plug.ts: shots 5/6/8
  -7, 9 -7.1); backup scripts/camcheck.mjs.bak_20261118_floor. Other shorts unchanged.
- The user rejected arbitrary full-frame covers on the V-2 short ("random ass frame"): the cave-in white-out is real geyser puffs
  thickening + the cover only over its last frames, clearing into scene 4.
- S4 built (shot 10 lot night 1100-1216, cops on): the cops group slides in from +x with a skid (set.ts), two cops run in (copAt,
  run gait), Hawking's chest-up callback with "B", "Bi" + a flashlight glow, cuffs in his lap at 1196, a cop wheels him off
  (lotChairAt). Opening = from Hawking's side (he faces the street): him + the cruisers + the cops in one frame.
- Session hand-off 2026-11-18 (context full): continued in a side session.
- S5 built (shots 11 climb + two-shot 1216-1312, 12 aerial behind the rig 1312-1392, 13 yard 1392-1497+): s5set.ts (roadblock,
  street + yard rig poses, crossing arm smash), moves S5 (streetTruck, yardTruckZ two-phase, cjClimb), cast cab()/getaway11/yard12.
- S6 built (VO-timed from words.json: "smashes"@1772, "gooning inside"@1836, "CJ sits on the gold trailer and watches"@1858-1910):
  s6set.ts (bowler, fob blinks, red fifth-wheel release handle, trailer drop, roof gold, front + roof fill lights, the train, the cab
  shoved down the line), moves S6 (cjYard, cabFly = shoved by the loco nose with a 3 f ramp, trainX brakes 1.2 -> 0.25 m/f after
  the hit so the follow shot reads and the cab stops short of the gantry leg at x 32), shot 14 = the reveal: high over the passing
  train onto CJ sitting on the trailer roof's front edge beside the gold, the bowler drops beside him. Trailers labelled "GOLD".
- Verifier round 1 (Opus high, whole film every 3rd frame vs the 8 ref sheets, out/heist/film/VERIFIER_BRIEF.md). Fixed: vault hug
  (chest-high glinting gold tower + warm light, lens right of the hole), flashback (gold cars moved into frame, warmer sepia),
  drag (wide lens ahead on the right wall: CJ, the gold sled, Hitler all read), lot dust 10 f, the getaway's over-the-cab crane ->
  an 8 f dissolve to the aerial (the crane skimmed the cab roof), Smoke's keys beat 700-750 (keys up by his face, lean, talk),
  cops: cop 1 enters from the left (was crossing the lens), torch glows off in the chest-up, bigger cuffs at his hands.
  Ref sheets copied to out/heist/realrefs/sheets/ (private study material).
- Verifier round 2 fixed: Smoke's keys in his frame-side hand, Hitler leans across the gold tower (hug), flashback heaps on OPEN
  cars (the well cars' containers hid them) + a calmer sepia, aerials off to the side (the trailer roof filled the frame black),
  cruiser 2 moved off the rig's turn, CJ's unhook mark moved off the release rod (it pierced him), fob halos on the visible side,
  bigger scrape sparks, the shove lens lags the cab, the reveal = a 3/4 over the passing train onto CJ on the roof gold.
- NOT DONE (usage limit): verifier round 3; a fresh whole-film grid after the round 2 fixes. Bundles rebuilt, VideoHub live 64.4 s.

## Round 10 — VideoHub notes #1-#5 on 0-441 (2026-11-18), every shot MINE for the user's verdict; rest of the film untouched
- User mid-round: "make the first hook inside the actual building ... walking inside it looking super professional while there are
  NPCs". New place `lobby` (PL [0,0,3000], lobby.ts): the Union Depository banking hall: checker marble, red runner, 8 columns,
  3 brass chandeliers, teller counter with brass grilles + gate, velvet-rope queue, gold display case, red band sign, the giant
  round vault door ajar with the gold glowing behind it. NPCs (people.ts BIZ, LADY, TELLER_A/B + cops as guards + GRANNY).
- Shot table now: lobby1 0-172 (ground lens backing down the runner, names centred 7/30/49/68; one orbit 94-160 round the
  walking group to behind them onto the counter + open vault on "biggest gold vault") | clubA 172-374 (Hawking medium with the
  laptop on his lap typing H/He/Hel + a "glowBack" aura ring with orbiting formulas 182-252; truck to Big Smoke alone, medium,
  for the laugh + "we're so dead"; truck back to the CJ + Hawking two-shot for "CJ goes, relax"; CJ crosses during the laugh,
  CJ_WALK 300-336) | crime 374-442 (street day, bus bench (-26,11): Hawking snatches a granny's handbag at 386, she topples,
  a cop runs in and raises his palm on "Nobody" ~398, stares, waves him on 418+ on "the guy in the wheelchair") | clubB 442-508.
- Shots are dispatched by name now (story.ts FilmShot.k + keyOf): inserting shots never renumbers cast/plug again.
- Continuity fixes found on the way (vault, scene 3 unchanged): the hug stack, the breach ladder top, the rubble ring + plate are
  hidden before the dig (f < 800) and a floor patch closes the hole.
- Laptop props3d laptop(); hand props: "bottle" coat 10+ = handbag, 25+ = briefcase (props3d hold3d).
- Removed: the door kick, the board slam (KICK 151) and the whip 184. camcheck 0-450 PASS. No render, no verifier round yet.

## Round 11 — user on round 10 + VideoHub notes #6-#10 (2026-11-18)
- User: "you did not use the clipping inside rule man, how many times". Root cause: lobby1 + crime used plain put(). Now every
  card in both goes through fit() (cast.ts fitPut) against lobby.ts LOBBY_SOLIDS (columns, counter, posts + ropes, desks, chairs,
  ATMs, islands, gold case, pots, benches, bins, flags, vault portal) / CRIME_SOL (bench seat as seat, backrest, palm, bin, the
  moving chair for the cop); walkers (businessman, cop) route through detour(). LESSON: a new set = a solids list in the same
  file as its props, wired before the first frame grab.
- Lobby v2: real entrance (3 brass + glass door pairs, push bars, transom "UNION DEPOSITORY · EST. 1931", a vestibule, the street
  painted outside, no glow panel), mullioned high windows, paintings in gilt frames, sconces, world clocks, CCTV, loan desks with
  banker's lamps + monitors + chairs on rugs, water cooler, brochure rack, 3 ATMs, deposit islands, flags, teller monitors +
  window numbers + "TELLERS" boards, a walk-in vault (granite portal, round door swinging open 112-138 onto racks of gold).
  NPCs + ATM customer + loan officer. Camera: orbit 76-118 round the group's open LEFT side (Hitler leads right; the right side
  passed through a column / skimmed Hitler), then on toward the open vault, ~1.8 s on the reveal.
- #6 aura -> "visual calculus" trope refs (TV Tropes VisualCalculus: equations popping round a thinker's head in 3D, Amadeus
  Cho, confused-math-lady meme): glowHalo glyphs in front of / beside him, never behind (wall 0.4 m behind the chair).
- #7 laptop push 206-256 (TYPED H 212, He 226, Hel 240). #8 Smoke 3/4 toward Hawking 240+. #9 two-shot TWO2, CJ 3/4 to Smoke,
  crime cut 374 -> 384. #10 crime restaged down the sidewalk (lens -x looking +x), bag swerve-grab 392, cop palm 400, wave 420+.
- Bugs fixed: hand prop "bottle" coat ranges (handbag 10-25 around 15, briefcase 25+ around 30; a negative swing fell into the
  pad-page branch = "PLAN B" page in Hawking's hand); Object.assign on Mesh.position crashed the page.
- camcheck 0-450 PASS with --face 2 (the laptop insert the user asked for is BIG by design).

## Round 12 — notes #11-#13 (2026-11-19), user: "stop messing things up, use the proper skills" -> skill loaded, gate files read
- Rules I had broken: seated cards on the seat's FRONT EDGE with the shins in front (LESSONS §4, ref 04) - Big Smoke sat mid-stool
  with its legs through his; CORE §3 lens 5-7 m out at fov 50-54 (the laugh was 2.9 m at fov 48); dense world (memory
  dense-world) - the wall behind the crew was bare. Fixes: moves.ts smokeFace/smokeTurn (his chair turns half way to Hawking +
  CJ while the camera is off him, 236-250 + 404-428, back to the room for scene 2), the card at 0.3 m = the seat's front edge;
  club.ts WINDOWS_Z (2 windows, venetian blinds, the night street, a cool spill), DUFFELS, FLOOR_LAMP, all in cast SOLIDS; story
  crewLens: ONE lateral take 268-392 (Smoke + CJ, then CJ + Hawking), 4.2-4.6 m out, fov 52; CJ watches 3/4 (a full turn = back).
- Granny: seat 0.7 HH on the bench's front edge (feet on the 0.15 m kerb top), she pitches forward off it (roll 1.42).
- camcheck 0-450 PASS (--face 2 for the laptop insert). Judge left: lobby orbit 1 f at 131 px/f, the intended back views of the
  vault reveal, a 1 f mid-move empty frame. No render, no verifier round yet.

## Round 13 — VideoHub notes #14-#18 (2026-11-19), skill + gate files read first; live preview only, no render
- #14 Hawking medium 166-196: centred, head ~40 % from the top (look y 1.34-1.36, lens 2.75-3.0 m, fov 50). The glow glyphs + atom
  ("aura effects are stupid") replaced by the ref duel video's math beat (Could Prime Hitler... f43-47 s): white chalk line drawings
  flat on the wall round his head, wiped on left->right one by one 175-198 (cast.ts CHALKS: "60 s per word" by the real clock, a
  dashed route to a GOLD vault door, a stick cop + "?", "suspects = 0"). Opaque cut-out fx cards with a thin ink edge (additive
  white vanished on the light mint wall), 0.05 m behind his chair so he and the chair stay in front. Off from 232.
- #15 laptop insert: lens on the lid's facing line (story.ts BOX / boxLens: the word box, not the screen centre), lands 214 with the
  whole screen in frame (fov 46, 1.3 m), dense collinear knots 214-250 (a lone close knot overshot and drifted off the word),
  straight back 257, then the swing to Big Smoke 272 -> 288 (start on "Big Smoke", land ~1 s later; was 143 px/f, now <= 61).
- #16 laugh: framing point SMF = halfway from the pair's middle to Big Smoke, 4.05-4.1 m.
- #17 "CJ goes, relax": CJ stays at CJ_A beside Big Smoke, faces him 3/4, pats 354-384; the take stays on CJ + Smoke (SM_CJ).
  His walk to Hawking moved to 386-412 (inside the street cutaway; scene 2 still starts him at CJ_B).
- #18 granny: GRANNY_LIE 0.2 m lift x fall so the rolled card lies on the pavement (0.3 floated, 0.12 still cut flat by the floor).
- camcheck 172-442 --face 2: PASS (judge: crop 205-207 / 259-260 = Hawking leaving frame mid-push, CJ passes 258-266 in the pull-out).
  No verifier round (live-preview fixes; the gate runs before a render).

## Round 14 — VideoHub notes #19-#21 + #14 redo (2026-11-19); live preview only, no render; staging MINE for the user's verdict
- User: the CGI they meant = the cart video ("How One Cart Stopped an Entire Army") or the newest ref ("Why Samurai Feared The
  Flying Thunder", added 2026-11-18): real VFX, not drawn chalk. #14 redo: cast.ts aura = Samurai-style lightning (BOLT: jagged
  blue-white arcs with branches + glowing core, new shape every 2 f, flickering on/off) radiating round Hawking's head (glowBack,
  behind his card), a pulsing blue wall glow, spark specks; 176-211. The chalk drawings are deleted.
- #19 scene 2 v2: Big Smoke draws plan A + B ON the big heist board (blank sheets: s2set coverGeo paper covers shrink under the
  marker; moves S2 DRAW_A 452-475, STEP_B 476-483, DRAW_B 483-494, BACK_OFF 493-501, SM_A/SM_B/SM_C), the push into sheet A from
  his right (he stepped back left >= 1 m). The pad is gone. Hitler waits at the board's right (HW, fists on hips), steps in
  584-598, yanks both sheets off the board (back view 593-604, deliberate), tears them facing the lens, the board face swaps to
  the torn texture at 600; MEIN TUNNEL / jab / stamp as before; Smoke stands at the board (his chair no longer tips); CJ strolls
  over 640-736 to CJ_C beside Hitler (not over his shoulder). Smoke + Hitler move from their scene-1 spots during the street
  cutaway (384-442).
- #20/#21: ONE sepia street take "vig" 508-580 (FILM_SHOTS: vigA + vigB merged, no dissolve between the plans). street.ts: the dock
  wing now has a real drive-in bay (x -33..-25, 3.4 m high, 12 m deep, dark lining, rolled shutter hood, yellow guard posts); the
  old dark panel sat ON the wall face z -18 = the z-fight flicker. The van's back doors stay shut with two windows; Hitler +
  Big Smoke (seated cards, WIN_SIT 2.9) peek over the sills; the van rolls into the bay (vanZ 504-548). Pan along the wall on
  "or" onto the rebuilt drill (s2props drillRig: crawler tracks + tread texture, road wheels, sprocket, hazard-stripe guards,
  engine house + fins + grille + chrome exhaust, roll-cage seat, beacon, motor housing on hydraulic rams, bolted flange, auger
  flights + carbide tip, hoses, headlights) at x -35.6; it bites at 559: cart-style spark streaks (STREAK, ballistic, additive),
  chips + dust, a hot bite glow, the hole + a crack web growing on the wall, the rig shuddering; Smoke turned 3/4 grinning back.
  The parked armored van (street.ts, world dressing) moved -32.5 -> -20.6: it filled the lens mid-pan.
- camcheck 172-811 --face 2: PASS. Judge: BACK 593-604 (the yank), EMPTY 500-511 (sheet insert) / 549-559 (bay -> drill pan) /
  804-810 (shovel blade), SIDECUTs on Smoke at the frame side. No verifier round (live preview).

## Round 15 — VideoHub notes #22-#26 (2026-11-19); skill + gate files read first; live preview only, no render; lens moves MINE
- #22: SIDE_TABLE along(4.85,1.2) -> along(5.2,1.25): 0.85 m from Smoke's chair pivot (chair reach 0.37 + top 0.38); it turned into the table.
- #23: Smoke's marker hand = an abs pin on the sheet's reveal edge (left edge + 0.51 m x reveal, zig-zag 0.11 m) seen from the lens
  (bell-style onPlane), blended in canvas space with his designed poses (armRig); he faces the sheet he draws on (was a back view on B).
- #24 (user's storyboard, literal): MEIN TUNNEL sheet + jab + stamp (and its KICK) removed. Torn halves drop from his fists (armRig
  canvas -> world) to FIXED spots clear of the hole (they used to follow Hitler into it). CJ brings two shovels 594-646, hand-off 636-652,
  both step onto the dig spot 652-664; the hole (club.ts: floor slab split round DIG (2.1,-2.45) r .78, carpet square with a round hole,
  carpet lid ring opening (digOpen), earth pit + floor dropping (digD to 1.6 m), torn fringe, 2 heaps growing per toss) is UNDER them:
  a card's blade sits at its feet, so a hole in front of them never read as dug. Dig strokes digArms (shovel sprite in one fist, other hand
  up the shaft), clods fly to the heaps. Smoke walks to the left rim on "Big Smoke" (689-718), looks down. Crane over the hole 776, push
  into it 811 (its centre = the join).
- Vault (one shot 811-962; tunnel fly + flashback shots deleted): crack decal + thumps 813-834, shovel blade punches up 826, the floor patch
  stays until the slab bursts on "break" 834 (it flips AWAY from the lens), heads 840/846, Hitler climbs out with a step cycle, dashes round
  the stack's left corner, hugs it from BEHIND (face over the gold; hugStack now 2 blocks, chest-high; from the front the stack hid his
  arms), steps left, stuffs: mouth 904 (expr puff), waistband 918/919, pockets 931/944, armful 958 (3D bars posed on his card from the
  lens; the lower half behind the card plane = tucked in). CJ stays chest-up in the hole's left (he walked through the lens climbing out).
- #25 drag 962-1004: goldPile lay ACROSS the sled (2.1 m in a 1.8 m drive = through the posts): now along it, x0.62; TUN.w 2.2; rope rebuilt
  per frame to CJ's fist; lanterns (props3d lantern(), hold "binoc" coat>=30; gold bar = coat>=10) + PointLights + halos; hose .045 dark.
- #26 lot 1004-1100: one take down the shaft rising with CJ; the ladder is on the -x wall (cjLot used a spot off it); Hitler at the foot.
- camcheck 580-1100 --face 2: PASS (plug floorOf "back" -1.7 for the pit). No verifier round (live preview). Bash heredocs with quotes broke
  twice: write patch scripts with the Write tool. A `//` comment swallowed a line again (s3props) - esbuild caught it.

## Round 16 — VideoHub notes #27-#35 (2026-11-19); skill + gate files read first; live preview only, no render
- #27 dig clipping: each digs on his OUTER side (Hitler screen-left, side -1; CJ screen-right, +1); Hitler's shovel passes from his right
  fist to his left at the chest (fists meet 652-656, the hold swaps there); clods go to the outer heaps. Hole DIG_R .78 -> .95 and the
  diggers .31 m from its centre: the high lens saw their heads past the rim (the floor cut a line across Hitler's forehead).
- #28 hug, frame by frame (moves HUG/hugWrap/hugSqueeze/hugCrouch): smaller tower (0.5 x 0.44 m bars, 1.12 m, s3props hugStack), arms
  flung wide 863-869, then his OWN 3D arms (s3set: LIMB-navy unlit tubes from the card's crouch-dropped shoulders round the tower's sides,
  dot hands on its front face, a backOut slap 869-876, 3 squeezes 876-892 tightening + sinking, cheek rubbing side to side), the drawn
  arms tuck behind him meanwhile; let-go springs open 892-897. Lens: front-right of the tower at chest height (from the hole side).
- #29/#30 gold on him: the floating 3D bars are gone; goldfx.ts draws them ON his card through the engine's existing opt-in face hook
  (setFace3D, set per frame in stage(); gface [77, mouth, jiggle, waist, pocketL, pocketR, tilt, cloth jiggle, armful]): a bar clenched
  across the mouth (teeth top + bottom, lips stretched, cheeks puffed, slides in from the hand side, clamps with a spring), bars stuck in
  the waistband with the belt over their feet, a bar standing in each lower pocket with the cloth bulging/sagging and jiggling on a spring,
  the armful across the chest. Rides every head pop, tilt and step (drag included).
- #31: Hitler stands on the grate top (VAULT_Y + .035) once out of the hole.
- #32/#33/#34 ONE take 962-1216 ("dragLot", street, night; drag + lot + cops shots merged, no dissolve, no dust cover): the drag at the
  shaft end of the tunnel (sledS 3.65 -> 1.85), lens backing through the portal up into the shaft's +x/+z corner; CJ drops the rope + sets
  his lantern down (3D lantern + its light stay at the portal), jogs to the ladder; the CLIMB (moves climbU/climbFeet/climbHand): 11 strokes
  of 0.6 m, a hand reaches to the rung 1.8 m over his feet while the other holds, then the pull, feet landing on rungs, legs stepping in turn,
  lens 3 m over his right shoulder rising with him (same screen spot), card pull 1.1 (drawn in front of the rails + wall from the high lens);
  steps off over the collar, strolls toward the rig. Hitler stays in the tunnel by the portal. Lens out of the mouth onto Big Smoke (yank,
  cave-in, a dust cloud over the mouth only), orbits up round the back of the shaft into a long aerial down the lot (Smoke + dust near,
  Hawking at the gate mid, the street far) as the cruisers skid up, then a forward flight down onto Hawking. Cruisers moved to the gate
  ((0.6,5.0), (5.2,4.8)); the cops ride inside from the take's first frame, get out of the lot-side doors when the cars stop (S4.OUT
  1124-1132), then run (copRun); the cruisers only show from 1088.
- camcheck 640-1216 --face 2: only BIG 1155-1191 = the old chest-up callback on Hawking (deliberate, part of the #35 range). Checker
  calibrated (backup scripts/camcheck.mjs.bak_20261119_climb): STUCK counts vertical travel (a ladder climb). floorOf vault stays -7 (CJ
  chest-deep in the breach; the grate feet checked by eye).
- NOT done: #35 "from this section everything else is bad" (1147-1930) -> asked which shot first (CORE: one scene per clip). Known: at
  1216 the getaway shot has CJ + Smoke in the truck while this take leaves them by the shaft (a teleport across the dissolve).
- Backup of the pre-round code: cartoon-short/backup/heist_n27_35_20261119/. Gotcha again: a `//` comment appended mid-line swallowed `} }`.

## Round 17 — VideoHub note #35 "from this section everything else is bad, repeated issues" (1101-1930), 2026-11-19; skill + gate
## files read first; live preview only (grids via window.renderOut in the browser pane), no render; ALL staging + cameras MINE
Backup of the pre-round code: backup/heist_n35_20261119/. Whole range rebuilt (moves.ts "SCENES 4-6 REBUILT", cast.ts same header,
s5set.ts / s6set.ts rewritten, story.ts COPS / YARD keys). Two takes now: street 962-1392 (no dissolve), yard 1392-1930 (one whip at 1752).
- Layout fixed so nothing passes through anything: rig parked beside the shaft (TRUCK0 -2.5, 22; exits straight through the gate,
  LEFT onto Power St); cruiser 1 drives a real path (Power St -> left quarter turn into the gate mouth, nose-first, skid) to stop 1.5 m
  from Hawking, cruiser 2 on the road; the old street lamp at (4, 8.4), cones, rebar and the mixer moved off those paths; roadblock
  moved to x -54 (lights on its near side); the yard gantry moved to GX 70 (the thrown cab slid into its leg); trailer kingpin 3.1 m
  behind the tractor (its front wall sat 0.15 m inside the sleeper).
- No teleports: Smoke runs to the rig after the cave-in (south of the shaft, 1094-1186), climbs in by the passenger door and slides
  to the wheel; CJ strolls round the north of the shaft (1070-1248) and climbs in on "like nothing happened" (engine chair-sit
  ramped 0 -> 1 from a standing step, no pose snap). Cops ride in the cruiser, get out of their doors (fit() skips their own car while
  climbing out), sprint (gait on real metres); A stands over Hawking with the torch, B brings the cuffs in his fist and clicks them
  on his wrists on "cuff" (3D cuffs follow cuffsAt; both hands abs-pinned). Hawking wheeled round the cruiser's nose only after the
  rig has gone by.
- Rig physics (moves.ts Rig + rigXf, three.js order YXZ): nose dip on braking + rebound, lurch on pull-off, swerve at the roadblock,
  the cab lifting when the trailer lets go, the trailer settling on its legs, the cab rocking when Smoke yanks his locked door.
- The hit: the nose crumples into the flank over 4 f, the cab is thrown with one full roll about its centre (integrated: gravity,
  drag, a landing, one bounce, sliding friction), the driver door tears off on the landing on its own ballistic path, the train
  brakes to a stop short of it; sparks, glass, grit, landing dust, wreck smoke, a fire glow lighting Smoke (still gooning) through
  the windshield; Smoke's drawn bowler leaves his head (Opt.hat null) as the 3D one flutters down beside CJ.
- CJ's yard beats: talks + points ("check for cops"), the keys from the ignition, a hop down (seat -> step -> ground), tiptoe to the
  fifth wheel with the shh to the lens, his hand pinned on the red release knob as it slides out, the air lines pop and swing (damped
  pendulums from the cab), the fob, steps up on the cab step face to face with Smoke (who slid over to the passenger window) for "you
  set up my mom, bitch", strolls off the line with a salute on "say hi to her for me", climbs the trailer's new front ladder rung by
  rung (same stroke physics as the shaft) and sits on the roof's front edge (chair-sit ramp).
- Look fixes: trailer skin metalness .4 -> .12 (mirrored the night sky = black slab), fuel tanks satin alu (chrome bloomed into a
  glowing rod), the stop work-light fades out once CJ is out.
- camcheck 962-1929: one FAIL left = TELEPORT 1772-1773 smoke 0.5 m = the cab shoved by the train (intended motion); JUDGE: the flight
  back to CJ 1846-1862 ~136 px/f (a flight), EMPTY 1436-1448 (the rig alone braking) + 1847-1855 (the flight). Looked at every 4th
  frame of 1090-1930 in the live page + full-size checks on the cuffs, knob, sill, cab landing, CJ's seat and the last frame.
- Gotcha: knotPath takes keys in array order: a stale 1140 key left at the end of DRAG (before the new COPS keys) sent the flight
  through the rig. Gotcha again: a `//` note appended mid-line swallowed `});` (esbuild caught it).
- NOT done: no Opus verifier round (live preview only, as in rounds 13-16); no SFX exist for the heist yet (mix = VO), nothing to re-time.

## Round 18 — VideoHub notes #36-#45 (2026-11-19); skill + gate files read first; live preview only (browser pane + window.renderOut,
## static server "heistlive" on 8796), no render. Backup of the pre-round code: backup/heist_n36_45_20261119/
- #36 hole before digging: nothing until the first bite (DIG_BITE 665); the cut grows bite by bite to full by 706 (digOpen), the pit wall +
  floor scale with it (never a flat dark disc), they sink only once it is under their feet (digD from 676).
- #37 heads in the hole: holePull() (the engine's homothety `pull`, 1.5 m, 752-772 on) keeps both cards in front of the pit's far wall on
  the steep crane; crane keys 776/795 re-aimed so the hole sits centred, not in the top half.
- #38 screen inside Hawking: the lot chair's speech screen moved onto its swing arm beside his right shoulder (chair-local -0.47, 0.5, 0.3,
  turned up to him), the arm tube rerouted. #41 weird glow: the torch halo on his chest removed (cop A: jabbing finger, hand at his belt).
- #39 legs in the floor: moves.streetGroundY (road 0, sidewalks 0.15, lot dirt 0.04); cops, Smoke's run, CJ's stroll + step-off stand on it.
- #40 cuffs: new hinged cuff (props3d cuffRing: fixed half + lock box + swinging jaw) x2 + a 4-link chain, silver with emission (dark metal
  vanished on the blue uniforms); moves.cuffPose: cuff A in cop B's fist (his fist pinned to it), cuff B dangling + swinging as he runs,
  carried down 1187-1195, B snaps shut 1195, A on "cuff" 1201, B lets go; the rings face the lens and sit ACROSS it (camera right), so
  Hawking's drawn wrists (pinned to the same points) are inside them; they follow the chair when it is wheeled off.
- #42 roadblock: no brake, no dissolve. The rig runs flat out (CRASH 1385, "main road") through the cruisers: moves.RB integrated physics
  (car 2 thrown ahead cartwheeling onto its roof, cars 1/3 shoved aside spinning, 0 rocks), a fishtail + nose kick on the rig, sparks /
  glass / dust; three cops in front of the cruisers fire revolvers (muzzle flashes, kick, sparks on the grille) then duck. Camera: a high
  chase from behind -> the smash -> down onto the trailer's roof, which fills the frame 1393-1404 (lit by a passing street lamp,
  hsRoofLamp, in both worlds); the street -> yard change (still an 8 f dissolve, now at 1397) hides under that roof, and the yard take
  starts on the same roof, riding with the rig, then rises off it. camcheck SNAP 1393/1405 = the riding-lens artifact (its speed measures
  world points while the lens rides a 0.8 m/f rig); every 2nd frame 1390-1416 looked at: continuous roof, no pop.
- #43 clipping + doors: the cab has a real passenger door (hsTruckDoorP, hinged at its front edge) and a hollow opening behind it; it
  swings open for Smoke + CJ climbing in (street) and for CJ hopping out (yard 1526-1561); exit point moved behind the open leaf; the
  hop-out lens moved behind the leaf (the air cleaner out of frame).
- #44 lock flash: the 1 m glow balls gone; four small amber blinker lenses on the cab (fender tips + under the mirrors) flash twice.
- #45: CJ no longer climbs the cab step: he walks to CJ_DOOR on the ground and says the line up at the window; Big Smoke scrambles across
  (real steps) and wedges himself in the passenger window (smokeWindow 1668-1748: head + belly jammed, arms thrashing, strain -> beg),
  slumps back in before the train. New side two-shot (1662-1712), the walk-off key 1730 keeps CJ in frame.
- camcheck 640-1929 --face 2: FAIL only TELEPORT 1772 (the cab shove, as before) + the two riding-lens SNAPs above. No verifier round.

## Round 19 — VideoHub notes #46-#48 (2026-11-19); skill + gate files read first; live preview only (browser pane + window.renderOut),
## no render. Backup of the pre-round code: backup/heist_n46_48_20261119/
- #48 the roof transition: the trailer roof filled the frame 1393-1408 (a dead brown slab) over an 8 f dissolve. Now NO dissolve: story.ts
  sets TL.XFADE[yard] = 0 (layersAt reads that object), so street -> yard is a HARD cut at SMOKE_CUT 1397 hidden inside the wreck's smoke.
  cast.ts smokeWipe: 30 cartoon smoke puffs (WIPE_PUFF: solid lumpy shape, lit top, fire-warm underside), camera-relative from
  camAt(id, f), rolling in 1392-1396 and tearing open from the middle 1397-1403; hard cut-outs (write depth) so the world ink stays
  under them. The wrecked cruiser burns (fire glow) and its smoke boils up the road. Lens 1395 beside/behind the cab looking up the road
  (street) = the yard's first framing 1388-1397 (same truck-local offsets), the rig in the same screen spot, the crossing ahead.
  hsRoofLamp removed (s5set).
- #46 Smoke clipping in the window: his camera-facing card at x 1.12 crossed the closed door (belly over the door). Now x 0.75 (0.4 m
  inside the 1.16 skin), z 0.68: the door hides the belly, the window posts crop him = jammed. moves.smokeHeave: 18 f push cycle (dip,
  shove up into the frame top, jammed hold, slip back), palms on the sill (front arms), squash sx/sy, sweat drops off his head at each
  shove, the cab rolls with each heave (yardRig).
- #47 CJ's legs in the trailer: his seat point is 0.1 m behind the front wall, so the hanging shins were inside it. The seated card keeps
  the climb's pull 1.1 (engine homothety: same picture, nearer depth) from CLIMB end on: legs hang in front of the wall/ladder.
- camcheck 1370-1929 --face 2: FAIL only TELEPORT 1772 (the cab shove, as before); HARD CUTS 1397 = the intended smoke cut.
- Verifier grids made from the live page (renderOut -> canvas grid -> POST to a scratchpad receiver; no render, no livegrab).
- Opus HIGH verifier round 1: #47 FIXED; #48 NOT FIXED (the cloud blanked the truck 1394-1401 = the same cover trick as the roof);
  #46 PARTLY (inside the window he only bobbed). Fixes:
  - #48 smokeWipe rebuilt: puffs ride AROUND the rig in truck-local coordinates (low on the lens side, tall on the far side, a row
    along the flank) + a camera-relative far wall at ~50 m + lens-near puffs down the left side and in the right-hand corners only; the
    thrown cruiser is wrapped in its own smoke before the cut; the fire glow fades as the cloud closes. The truck stays in the right
    third the whole time; 1396 (street) and 1397 (yard) match.
  - #46 head + shoulders OUT: card at x 1.36 (outside the door skin) + s6set hsWinOcc, a depth-only plane (colorWrite off, NOINK,
    renderOrder 0.95: after the door, before the cards at 1) 0.4 m outside the door's lower panel, which hides the belly below the sill.
    Palms toward the sill, he faces mostly out of the window (turnTo 0.3 toward CJ).
  - walk-off 1730-1746: keys re-aimed on CJ (he drifted off the left edge).
- Verifier round 2: #48 FIXED, #46 FIXED, walk-off fixed, Shippable: yes. Its two LOWs: corner pops at the cut (closed with four
  corner puffs, checked 1394-1406 in the live page) and the cab cropped at the right edge during the smoke (left as is).
- Not changed (older shots, not flagged by the user): the 1752 whip, the 1847-1862 flight blur.
- Round 19b (2026-11-19, a request forwarded by another session as the user's: "fix everything and run verifier again"; live page
  only, no render; code before this part: backup/heist_r19b_20261119/):
  - smoke shot: lens moved forward beside the cab (truck-local [5.0, 6.2, -4.5] -> look [0, 2.0, 2.2]) in both worlds: the red cab centred.
  - the 1752 whip: a ~120 deg turn from CJ to the oncoming train in ~10 f is whip speed by definition, so it STAYS the scene's one whip
    (WHIPS [[1751, 40]]), now rising over the parked boxcars and landing high over the crossing on the train bearing down; the look rides
    trainX() (1754-1767), then down to the far side by the hit. A crane variant without the whip swept through a boxcar / showed empty
    track / snapped (camcheck SNAP 1748) and was dropped.
  - the hit: the lens stood on the tank-car siding (z -11.5) -> a car end filled the corner; now z -9, x 8, 8.5 m up (the crossing-signal
    mast's top drops below the impact); follow() starts at 8.5 m and eases to 5 m (the rolling cab reads against the ground).
  - camcheck TELEPORT 1772 (CJ 0.6 m): cast.ts truckSolids was one full-height 2.5 m box down to z -4.6 under the trailer, which pushed CJ
    off the ladder spot until the cab was thrown; now cab + rails + fifth-wheel plate. Also SHOVE onset 0.45 -> 0.3 m.
  - the cab landing snapped the last ~40 deg of its roll in one frame (moves.ts CAB: roll = -2 pi on landing); it now tips onto its
    wheels over ~8 f.
  - the flight back to CJ: the turn off the wreck lost the subject; now an orbit round the wreck to its far end (CJ lines up behind it
    down the line), then a dolly over the wreck straight at CJ with the look locked on him, reaching him by 1864.
  - verifier rounds 3 + 4 (HIGH): all round-3 HIGH/MED fixed except the mast still passes the impact for ~3 f during the move
    (1774-1776) and CJ is small over the dark loco 1850-1858; round 4's HIGH (cab snap) fixed after it, not re-verified.
  - camcheck 1370-1929: PASS (whip excluded; JUDGE: riding-lens 148 px/f under the smoke 1392-1396, the hit 1773-1776 ~150 px/f).

## Round 20 — VideoHub notes #49-#52 (2026-11-19); live page only, no render; one Opus HIGH verifier round (all four FIXED,
## "Shippable: yes after item 1"), its MED items fixed after it and checked in the live page
- #52 hook roll call: on each name (7 / 25 / 50 / 69) a GTA-style title (bold white, black outline, a colour bar: olive / blue / Grove
  green / Ballas purple) pops into the empty lower third (screen-fixed, 2.2 m in front of the lens, text fitted to the card) and a
  "selected" ring in the same colour glows on the floor under that man (cast.ts NAMES / nameCard / selRing); titles never shrink to a
  sliver between names (skip below k .35).
- #49 the vault -> tunnel dissolve laid CJ's big legs over the vault floor beside Hitler: the vault take now pushes into the gold tower
  on "war" (957-962) and the dissolve moved to 962-970 (vault b / dragLot a = 966), so it runs gold -> the tunnel.
- #50 CJ climbing in: the door leaf swings out at the doorway's front edge, so the front view hid him; front-left 3/4 (1240) -> rear-left
  3/4 into the open doorway (1252-1268) -> back on the cab's centre line for "drives off" (1288; closer, a fender cylinder covered it).
- #51 the crossing: the rails' heads were flush with the concrete with a dark strip 5 mm over them (buried + z-fight). New steel heads
  3 cm proud + dark flangeways (yard.ts, named hsXRail). Gotcha: they were invisible until named in plug KEEP_NEAR: engine hideNear hides
  any mesh under 4.5 m radius near ANY lens of the take, and batch merges per material don't help when the material is new.
- verifier MEDs fixed: tunnel opening lens (CJ cut at the left edge), the hook's CJ beat pulled back (Hitler cut), the drive-off framing.
  LOW left: the gold tower slices Hitler's face for ~2 f at the push start (952-954), motion blur on the Hawking title during the move.
- camcheck 0-1929: PASS.

## Round 21 — chat ask (hook titles on top + reframe, "STEPHEN COCK") + VideoHub notes #53-#55 (2026-11-19); live page only, no render, no verifier
- Hook roll call: titles moved from the empty lower third to the top band (cast.ts title `sy` -0.74 -> 0.4: on the plain wall under the
  clocks, above the heads); Hawking's title reads "STEPHEN COCK" (user ask). LOBBY1 keys 0-72 (story.ts): look raised to head height
  (1.5-1.8) and the lens ~0.2-0.4 m further back, so heads sit ~40 % down under the titles with the floor rings still in frame.
- #53 Hawking's screen at the lot gate (1132): on its swing arm at shoulder height the overhead lens saw it as a blue slab on his face
  (his card leans back into it). Now at lap height, further out and tilted up (s3set: pos -0.55/0.3/0.38, rot -0.62/0.55), arm re-bent.
- #54 CJ's climb-in (1248-1270): the lower cab was one solid box + a black wall at the passenger doorway (his legs vanished into it) with
  the seats buried inside. vehicles.ts: a hollow tub (front/back/driver walls, floor mat at 1.25, door trim, gear hump + stick, seat
  bases, a grey dash with lit gauges).
- #55 Smoke wedged in the window (1676-1740): the depth-only matte hsWinOcc had a fixed top (2.04) 0.4 m outside the door, so from the
  lens the belly was cut above the sill and his outline poked past its side. Its top edge is now set per frame where the lens -> sill
  ray crosses its plane (poseS6 gets the camera from poseSet), and it spans z -1.2..1.2. Matte only hides cards (drawn after the cab).
- camcheck 0-1929 --face 2: PASS. No verifier round this time.
- (later, user: "remove the text its bad") the name titles are cut (cast.ts nameCard + the title fx deleted); the floor rings on each
  name stay. The roll-call reframe (heads ~40 % down) is kept: it is the CORE §4 default. tsc clean.

## Round 22 — VideoHub notes #56-#59 (2026-11-19); live page only, no render, no verifier; code before: backup/heist_n56_20261119/
- #56 Hawking's speech screen (moves TYPED): H / He / Hel / Hell -> C / Co / Coc / Cock (same frames 212/226/240/340).
- #57 the plan-A van drove through a palm: street.ts placed a Washingtonia at (-28, -10.4), inside the dock bay's driveway
  (van x -29 +-1.05, z -11.5 -> -23.8). Palms on the dock side skip x -35..-23.
- #58 CJ's climb-in (1248-1270): climbIn() moved x in and y up together, so mid-climb the feet were inside the cab below its 1.25
  floor (legs through the tub). New path: ground -> step plate (7 f) -> straight up to floor height OUTSIDE the skin at
  x = 1.16 + body radius + 0.02 (4 f hop) -> in over the floor + down onto the seat (chair-sit ramps from f0+10), ending at the
  seated height crew() uses (no hand-over pop). Both climbers (Smoke 1186-1204 is off screen) now go through fitPut() against
  cast.ts cabSolids(R): the belly under the floor (x +-1.16, y 0.6-1.25) + the fuel tank. Checked every 1-2 f 1250-1280.
- #59 Smoke wedged in the window (1676-1744): his card is turned (turnTo 0.3 toward CJ), so its front/lower belly edge stood
  in FRONT of the depth-only matte at x 1.62 and showed past the door's front edge (checked by drawing the matte magenta).
  s6set hsWinOcc: x 1.62 -> 1.95, z -1.2..1.2 -> -0.6..2.6 (past the door front + air cleaner; rear stops short of CJ's walk-off),
  bottom 1.2 -> 0.4, visible only while smokeWindow > 0.6 (below that the card is back inside and the door hides him; at 1746
  the old range cut CJ walking behind it). Checked every 4 f 1672-1746: belly cut at the sill, CJ never hidden.
- camcheck 0-1929 --face 2: PASS.

## Round 23 — VideoHub note #60 (2026-11-19); live page only, no render, no verifier; code before: backup/heist_n60_20261119/
- #60 CJ's climb-in "sliding and not animated properly" (1264): climbIn() moved him ~0.9 m over the floor (1258-1270) in one frozen
  half-sit pose (chair ramping, no steps). moves.ts climbIn now returns the legs too, every leg stepped (fractions of the window):
  onto the step plate (march phase 0 -> .5, crouch .35 to push from) -> the next foot up over the sill while the hoist straightens
  him (phase .5 -> 1) -> two steps in over the floor (phase 1 -> 2 = both feet down, stride closing to ~0 for the chair-0 hand-over)
  -> sits in place (chair 0 -> 1, turning to face forward). cast.ts climbOp reads it (Smoke uses the same, off screen).
  CJ_IN 1248-1270 -> 1248-1282 (22 f was too short to step in); door shuts 1283-1291; cjLook moved to 1283-1300.
- camcheck 1240-1310 --face 2: PASS (SLIDE / TELEPORT none). Live page strip every 2 f 1254-1282: steps read, no pops.
- Round 23b — the user asked for the verifier on the live preview (grids from the live page renderOut -> scratchpad receiver,
  out/heist/film/n60/). 2 Opus HIGH rounds.
  r1 (Shippable: no): HIGH the 0.69 m step-plate -> floor rise read as floating; HIGH the sit hidden by a ~10 f swing; MED a hand
  floating at Smoke + back leg under the sill; MED the swinging door leaf covered CJ at 1246. Fixed: vehicles.ts second step (0.89,
  hsStep2 next to the plate) + 2 hangers per side; climbIn = stair climb (ground -> 0.56 -> STEP2 -> 1.25, swing foot up before the
  body rises, phase +.5 per step) -> 2 steps in -> sit; CJ_IN 1248-1284; CLIMB_ARMS(f, r0, r1): CJ lets go once on the floor; story.ts
  doorway key 1268 -> 1280 (swing starts on "Big"), landing 1288 -> 1298; door opens 1222-1230 (Smoke, before CJ arrives), shuts 1292-1300.
  r2 (Shippable: no, MEDs only): CJ behind the open leaf 1234-1242; mirror/air cleaner/door frame over the faces on "Big Smoke"
  1284-1290; CJ tiny on "climbs" 1222-1232 (pre-existing framing of the 1226 key, NOT changed: outside note #60); LOW sit half hidden.
  Fixed after r2 (no 3rd round, 2-round cap): CJ_PATH5 ends straight out from the doorway ([-6.6, 22], [-5.4, 21.55]) so the leaf hides
  him only ~1238-1244; new key sk(1292, [-4.6, 3.6, 16.6]) round the front, low: both faces through the windshield from 1290 (a high
  key at 1289 put the cab roof over the faces: rejected). Lens passes the door frame ~1286-1288 only.
  camcheck 1216-1310: PASS (FAST 66 px/f 1287-1289; the WHIP/EMPTY at 1320-1328 are in the old version too, pull-off chase).
- Round 23c — user: "Yes, reframe it" (verifier r2 MED: CJ tiny on "climbs" 1222-1232). The old 1226 key (lens 17 m back on the road)
  is replaced by: sk(1213) straight back off Hawking (a sideways first leg slid past the cops = 250+ px/f + empty frames), sk(1223) on the
  rig's passenger side ~9 m from CJ looking at him, sk(1233) in on CJ ~6.4 m out with the cab behind him, then the existing 1240 key.
  CJ readable from "climbs" (1222), ~6 m by "into the truck". camcheck 1200-1260 PASS; the turn off Hawking peaks 135-138 px/f over
  1208-1217 (a quick pan just over the 130 whip line; the original leg was 61 px/f but never showed CJ). Live frames checked.

## Round 24 — VideoHub notes #61-#62 + whole-film verifier (user: "run the verifier on the whole video and fix, use the skill and
## collision rules"); live page only, no render; backups backup/heist_n60_20261119/story_pre61.ts, backup/heist_whole_r1_20261119/
- #61 (288-392 "camera stays a lot long ... boring"): the 100 f hold on Smoke + CJ is now a leg per beat (MINE for the verdict): creep in
  through the laugh (306) -> down + in on Smoke for "we're so dead" (324, lens 1.12 m, waist-up) -> rise first (352, the near head drops
  under CJ's) -> across onto CJ's side for "relax" (364), both faces clear. SMK61 / CJ61 lens targets in story.ts.
- #62 (824 vault floor cracks "drawn, not real physics ... do vfx in blender"): BLENDER_LIST entry (real fracture, chunks per shovel
  hit, burst + dust on "break" 834); the three.js cracks stay as the timing blockout.
- Whole-film verifier r1 (Opus HIGH, every 3rd frame 0-1929 from the live page, out/heist/film/whole_r23/all_01-21.jpg): Shippable no.
  FIXED: #2 HIGH CJ vs the open door leaf 1233-1245 (the 1233 front key dropped, 1240 key side-on to the doorway = leaf edge-on);
  #3 cop B crossed the lens over Hawking's face + stood in the chair (path round BEHIND the chair [3.6,12.6] [2.9,14.7], COP_TO[1]
  0.82 m off, run 1140-1184; cuff-beat looks eased toward him); #4 Hitler/CJ overlapped in the dig (D_H/D_C 0.62 -> 0.86 m apart,
  rim keys 722/748 back 0.4 m); #10 heads cut 903-945 (vault keys back + aim higher) and 978-987 (drag key); #8 the stopped train's
  red roof filled 1878-1917 (dolly lands high 10.7 m with fov 38-44, the 1912 pull-out on CJ's side of the train).
  BLENDER: vault door + boulder black blobs. NOT CHANGED (asked the user): #1 HIGH no visible victim in the cave-in (note #33 put
  Hitler in the tunnel by the portal), #5 no lock action on "locks him in" (a new insert shot), #6 hook 120-171 "push to the open
  vault" (the user asked for the lobby, not the vault), #7 aerial cops tiny (the user's one-take aerial), #9 the yard whip (the one
  planned whip, ~2 f blur like the refs), #11 LOW CJ near the loco wheel.
  camcheck 0-1929 PASS (no TELEPORT / SPAWN / SLIDE / STUCK / NEAR / UNDER / OVERLAP / HEADCUT / DEAD).
- Verifier r2 (on live-page frames of the fixed spots only; user: "just use the damn live preview" -> no 2nd sheet set): FIXED cops,
  heads, train roof; PARTLY door (leaf still over CJ's face 1234-1238) + dig (Smoke cut at the left edge 755-765). Fixed after r2:
  side-on door key 1240 -> 1235 (peak 64 px/f), CJ_PATH5 [-6.6, 22.2] [-5.25, 21.9]; dig key 748 look x 1.8 -> 1.65; cuff-beat lens
  keys 1176/1196/1206 back 0.4 m (the look shift had put cop A on the left edge). Checked in the live page: 758, 1194, 1232-1240 clean.
  camcheck PASS. LOW left: cop B's hat edge at 1200. No 3rd verifier round (2-round cap).
- User "Yes, show Hitler" (verifier r1 #1, no visible victim of the cave-in; reverses note #33's "he stays in the tunnel"): Hitler trots out
  of the tunnel mouth onto the shaft floor (moves.ts H_SHAFT [-8.55, -7, 21.55], hitlerLot 994-1022 run gait; hitler3At follows it so his
  lantern light does too), watches CJ climb, shock on the yank (1068), arms up from FALL-6, drawn to 1112 so the lumps bury him (no
  vanish). New S3.FALL = 1088: the lumps (s3set caveIn), the dust burst and the impact kick now land on "in on him", a beat after the yank.
  Camera: yank aerial 1072 -> straight down the shaft 1083 (fov 30, Hitler centred at the bottom) -> easing out 1095 -> the lot 1113
  (was 1100) -> 1122 (was 1116). Checked in the live page 1080-1095. camcheck 1060-1160 PASS (EMPTY 1102-1106 mid-swing only).
  Backup: backup/heist_hitler_shaft_20261119/.
- REVERTED (user: "revert it back it looks weird so no need to show hitler"): moves/cast/story restored from backup/heist_hitler_shaft_20261119/
  (taken right before the Hitler change; all verifier r1/r2 fixes kept), s3set caveIn back on S3.CAVE / 16 f. Hitler stays in the tunnel
  (note #33), the cave-in camera is the old aerial orbit. Do not re-propose showing Hitler in the shaft. camcheck 960-1160 PASS.

## Round 25 — Blender look pass, stills (2026-11-19; user: "base animations are done and now in the blender for the gta scene ...
## polish the whole world, scenes ... better and optimised smokes, glow, blur ... cgi and visual effects ... show me a sheet from each scene")
- Pipeline = the Bell still pipeline ported: src/videos/heist/export_bl.ts (+ live/heist_export.html, driver out/heist/blender/hexport.mjs)
  writes per frame x/set_<f>.glb (posed set, meshes tagged `~<engine group>`), bl_<f>.json (camera, lights, cards with kind card/glow/soft +
  fx key), card PNGs and ref_<f>.png (the three.js frame). out/heist/blender/hb_still.py builds + renders one still in the open Blender
  (Cycles GPU, 50 %, 64 spp, ~15-20 s); hb_batch.sh runs a list; hb_sheets.py makes one sheet per scene (sheets/HEIST_BL_<tag>_s<n>.jpg).
- Look per place (hb_still LOOK): lobby (photo HDRI through the glass, warm lamps), club (neon + lamps), street day (photo HDRI + sun),
  vault/tunnel (bulbs + fluorescents + a light scatter haze = dust motes), night street + yard (moon key #9fb6ff, LA-blue gradient sky,
  sodium/flood lamps x2.2, cop lights x3, wet asphalt roughness breakup). AgX Medium High Contrast + compositor bloom (threshold 1).
- Materials by the heist's own keys (EMIT / METAL / RUST / GOLD / GLASS / CARPAINT / STONE / WET / CLOTH / EARTH tables), bevelled car bodies.
- VFX: every `puff*` fx (dust, exhaust, the cave-in geyser, the street->yard smoke wipe) = a small noise-broken volume sphere in its card
  colour (nearest 40 only, Ghost rule "simple, not many"); every additive fx (sparks, muzzle, glints, lantern halos, Hawking's aura) = an
  emitter card (alpha^2) that lights the set + bloom; neon script signs = emitters. Lens DOF on the nearest character (< 14 m), wides sharp.
- Note #62 vault floor: hsCrack / hsBreachPatch / hsPlate hidden; a Voronoi-cut slab (48 seeds, cells inside r 1.25 m, the floor's mean
  colour + a noise bump, dark core faces) heaves per thump (815/821/827/830) with the gaps opening, bursts on 834 (chunks up + out,
  tumbling), a dark pit under it, dust volumes over the breach.
- Gotchas: iterating a collection's all_objects after bpy.ops adds crashed Blender 5.3 (EXCEPTION_ACCESS_VIOLATION in
  Collection_all_objects_next): snapshot SETOBJS once after import, build spheres/pits through bmesh + bpy.data. "hsPaint" is the
  generic wall paint (a keyword match on "paint" gave every wall a car clear coat = mirror floors): match exact keys only.
  Engine cloud cards (> 150 m) and contact blobs are dropped (Blender has its own sky + real shadows).
- Round 25b (user mid-pass: "characters getting their legs inside", "lighting feels plasticy, use the cart + gold video study",
  "key light and real shadows just for the characters", "light where it should not be", "sky, trees, buildings, city rework",
  "cop cars ... build it properly", "real physics in crash", "train needs rebuilding", "download any resource you need"):
  - Ref study (refstudy/Mine _grid.jpg + One C_grid.jpg, 1 frame / 3 s): characters always bright + evenly lit, each in a warm light pool
    with a crisp floor shadow; interiors = practical lamp pools; night blue-violet + readable; surfaces rough + painterly.
  - Characters: feet ray-cast onto real ground (only surfaces >= 3 m, never seats / cab floors: the first version lifted Smoke + CJ into
    the cab roof, user crop); CharSpot per scene (warm by day/interior, cool-white at night, shadows on, aimed at the visible cast);
    card emission floor .2-.32; AgX Medium High Contrast + comp saturation 1.15 (Punchy dropped), spec .3, painted maps rougher.
  - Night: moon key 2.4 (#9fb6ff), sky 1.6 with violet cloud banks, cop lights x0.9 (were x3 = an all-red frame); world haze off
    (Cycles volume grain); glare type is an input SOCKET in 5.3 (setattr failed silently -> Streaks) -> Bloom; DOF from a target
    background blur (f-stop = f^2 / (focus x 0.09 mm), cap f/32).
  - Vehicles (hb_vehicles.py, model sheet vehsheet/sheet.jpg): own-design cruiser (black body, white doors + roof, LED bar, push bar,
    A-pillar spot, POLICE + gold star, interior), sedan (engine paint), GP-style locomotive (hood doors, louvres, radiator slats, fans,
    dynamic-brake blister, cab glass + visors, chevron nose, trucks + springs, fuel tank, handrails, grime). Export names every
    vehicle root (vehs[]), its meshes are tagged ~V<i> and hidden; the model is placed with C @ M @ C^-1.
  - Crash (hb_crash.py): export ?track=1360-1400 (matrices only); the truck collider = the engine truck's own bounds, keyed kinematic;
    the four roadblock cruisers dynamic (1700 kg), each on its own collision layer because the ENGINE PARKS THEM OVERLAPPING (5.5 m
    cars on a 3.6 m pitch, visible in three.js too: flag for the user); 104 debris (glass, plastic, red lens) kicked at 1385; Bullet
    1376 -> F (free the point cache first: a stale cache replays a run without collisions). Gotcha: a body's matrix_world reads 0
    once it joins the sim at an unsimulated frame: keep the initial matrices.
  - Train hit 1772+: 60 ballistic cab debris pieces along the train's push (analytic, landed on the ballast).
  - City (hb_city.py): Washingtonia crowns rebuilt (16 pleated fan fronds + split tips, one per palm by clustering the frond batch),
    rooftop AC units / water tanks / masts with red lamps on big roofs, night windows lit per bay (snapped-position white noise,
    warm/cool) on the window pixels, night cloud banks.
  - Smoke: the street->yard wipe is all volume (160 puffs) on 1390-1405; elsewhere nearest 40.

## Round 26 — the whole film in Blender (2026-11-19 evening; user: "render the entire video ... check the dissolve bugs ... without any
## bugs on GPU ... add vfx in the train hitting scene")
- Night retune from the Samurai + Cart night (refstudy/night/sam_*.png measured: luma mean .22-.31, p10 ~.14, sky ~#202a43-#2e364f):
  camera sees a navy gradient + slate clouds + a moon disc (toward the night key), the set gets a separate blue ambient (light-path mix),
  exposure .75. Card self-glow .12 + bloom threshold 1.25 (user: "too much glow" on characters). Bokeh like the refs: f-stop from a
  background blur of ~12 px at 1080 (< 6 m) / ~6 px (6-14 m), wides sharp. Road = Poly Haven asphalt_02 PBR, the lot = concrete_floor_worn_001
  (public/heist/bltex, CC0, world-XY mapped). Night windows: glass only, one random bay per floor band (spandrel pitch 3.6 m from 4.5 m).
  Per-character warm fill at night / underground (the dark pull section at 1600).
- GPU: after a Blender restart Cycles' compute device was NONE = silent CPU renders. Every render path now sets OPTIX itself.
- Full film = the Bell pipeline ported: src/videos/heist/export_full.ts (+ live/heist_export_full.html, hexport.mjs `full`) -> full/
  (set_full.glb union set, tags.json, recs.ndjson 1986 records = 1930 frames + 56 dissolve layers, 5681 card webps, meta.json).
  out/heist/blender/hb_core.py (build + replay; look code exec'd from hb_still.py so stills and film share one source) run HEADLESS per
  150-record chunk (hb_run.py, hb_film.sh, render lock): the user's open Blender is never touched. ~8-10 s / record at 1080x1920, 40 spp.
  hb_comp.py = bb_comp + sepia. Dissolves: two whole renders per frame blended in the comp (checked 167-177: characters fade with their
  world), no frame handlers.
- Train hit (1772-1810): 60 ballistic debris, 40 spark streaks (15 f), a decaying impact flash light, 8 growing dust volumes.
- Crash physics bugs found on the film test (all in hb_crash.py, the stills had them too): BOX collision shapes are centred on the origin
  (ours sit at the base -> pushed under the road) -> CONVEX_HULL; the debris started inside the cars and shoved them -> debris on layer 0
  only; the road collider sat on layer 0 only while each cruiser has its own layer -> road on all 20 layers; deselect before
  rigidbody.object_add (the set import leaves ~18k objects selected). Checked: cars stay on the road, the middle two shoved 3-6 m.
- Gotchas: never raise SystemExit in a script run inside the user's Blender (it closed Blender); TaskStop leaves a batch's child bash
  looping (it held the render lock).

## Blender film r1 fixes (2026-11-20)
- User notes on film_r1: hook background too bright (eye leaves the heroes), Depository soft while the foreground was sharp (fix only AFTER the turn), loading dock too dark.
- hb_core take_fixes(): hsOutside emission x0.3 + hsGranite matte (rough .6, spec .3; the chandelier mirrored in it = the floating dots) + hsDoorGlass rough .3;
  rack focus f116-132 from the heroes to the vault (f-stop 1.4, engine focus table); vig exposure +0.45 + a warm DockFill point in the dock opening.
- Bug: card with a NaN matrix at f1814 killed chunk 1800-1950 (frames 1814-1893 missing) -> apply_cards skips None matrices.
- Bug: only the "Coc" laptop screen was in hb_still EMIT, so the screen lit up at f240 and went dark at f340 (QA pop at 240) -> all laptop screens emissive, f172-239 + f340-442 re-rendered (hb_fix_r2.sh).
- QA pop at 960 = the planned fast push into the gold stack (camera 0.45 m/f), not a bug.
- Open: blender-cartoon-look look_check says film_r1 fails (claymation/plastic flags); roadblock cruisers overlap (three.js fix).
- Round 2 notes (user): drill shot white with no cracks; Big Smoke clips through the cab door in the window scene.
  - Drill: the +0.45 dock lift also hit the drill half of the vig take -> eased to -0.3 over the pan (540-556); biteGlow ran at HOT gain 2.2 (white
    ball) -> 0.35; the crack web decal (s2props crackTex, transparent) never reached the export -> tex/drill_crack.png (hb_cracktex.py, same
    seed) on a plane riding the exported hole (hb_core drill_crack()).
  - Smoke: three.js hides his belly with a depth-only matte (s6set hsWinOcc), which Cycles can't do and the export dropped -> his card is clipped
    in its material by the plane through the lens + the door's outer sill edge (hb_core smoke_sill(), smokeWindow > 0.6).
  - Gotcha: export_full drops depth-only / colorWrite-false mattes and transparent decals: list them per short and rebuild in Blender.
  - Re-render f540-583 + f1668-1748 (hb_fix_r3.sh).
