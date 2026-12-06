# V-2 ride (Hitler rides 50 V-2s at Churchill) — build log
Script: ../cartoon-voice/hitler-v2-script-24.md (FINAL 2026-11-18). Short folder: src/videos/rocket/ (template copied by
new_short.mjs; its Root edit failed on CRLF, the Rocket film comp is NOT registered yet, only the sheets).

## Round 1 — character + prop + pose sheets (2026-11-18)
User: "do the character sheets, and also remember the lessons from the last session of the bell project".
Bell lessons applied: every man his own head/build/hat; real cloth (ghost fabrics: wool/linen); props real 3D from real
refs (realrefs/SOURCES.md) with the user's PBR textures (public/bell/tex, read only); pose cells = poses only (no sets,
no rig/roof/stairs drawn); a prop a hand works sits AT the posed hand; no engine edits.
- Files: src/videos/rocket/people.ts (HITLER = Ghost Army design imported read-only, CHURCHILL, GENERAL_A, GENERAL_B),
  props3d.ts (V-2 test + camo paint, the 50-rocket ride + deck + blown-apart state, oxygen mask, binoculars, cabbage,
  cabbage field, crater), Sheet.tsx (comps RocketSheets = 4 pages, RocketTurn).
- Gotchas found: three caches shader programs by material type, so onBeforeCompile ink hulls of different widths all
  got the first width (fat black blobs on small props): customProgramCacheKey per width. Lathe profiles top-down are
  inside out (mask rendered as a black hole). PBR diffuse maps multiplied white paint to tan: paint = colour + normal only.
- My own calls (for the user's verdict): Churchill in a bowler (engine has no homburg), General B bare-headed, the ride
  design (hex bundle of 50, rope lashings, plank deck, tractor saddle, handlebar), black/white test paint as default.
- Known limits: Churchill's profile view shows the white shirt colour (bodySide ignores `vest`; engine change), General
  B's "hand over the brows" lands at his temple (front arms don't cross the face), the oxygen mask and binoculars are
  sprites laid on the card for the sheets; in the film they need a face-anchored prop (or an engine face part: ask first).
- Verifier (Opus HIGH) round 1: 7 items (cropped tumble cells, General B's brow hand, Churchill's white profile, toy deck
  seat/bar + cropped deck cell, generals alike, no tumble/kick + rubber limp arms, flat lenses / prong straps / fan leaves).
  Fixed: CHURCHILL_SIDE (profile card in the black coat colour), General B fat + bare-headed, A's back hair darker, tumble
  spins about the body middle, limp arms shorter, coated lens texture with glints, cupped wavy cabbage blades, pressed-steel
  tractor seat on a leaf spring + thick tube bar with leather grips. General B's hand can't reach over the brows (front arms
  stop at the temple), so beat 9 is re-read as squinting up + scratching his head (my call, for the verdict).
- Round 2: 4 MED (a cropped foot in beat 12, X eyes hidden by the mask, the seat still toy-like, mask strap prongs) -> fixed:
  re-centred, the landing knocks the mask down so the X eyes show, the deck raised above the centre nose (it pierced the
  seat) + bigger seat/bar, strap stubs removed (straps run behind the head). 2-round cap reached.
- Deliverables: ROCKET_CAST_v1.png, ROCKET_PROPS3D_v1.png, ROCKET_POSES_v1_p1.png, ROCKET_POSES_v1_p2.png, ROCKET_TURN_v1.jpg
  (lens heights 0/30/60). Awaiting the user's verdict. Nothing animated, no engine edit, no world, no storyboard.
- 2026-11-18 user: "no need fixes" -> sheets v1 APPROVED as they are (my calls included). Next step only when the user asks.

## Round 2 — detail + held props + 30 fps motion (2026-11-18)
User: "the characters need more detailing, gooning and binocular that's not good and the motion sheets will also be wonky
... any movement like walking ... must be 30fps so no twitching hands". User said yes to opt-in engine parts (other account
not on the engine).
- ENGINE (src/engine/toon.ts, backup backup/engine_toon_before_rocket_2026-11-18.ts.txt), all opt-in:
  ArmPose.over (forearm + hand redrawn after the head: hands at the brow / binoculars at the eyes; arms are otherwise drawn
  before the head), Hold "binoc" (a PROP_HOLDS 3D hold; Hold3D now also gets coat + the card's turn), Face3D hook +
  FrontOpts.oxy (the oxygen mask on the head ball, 0 chest .. 1 face), FrontOpts.fallArms (posed arms in mode "fall"),
  Outfit.suit / square / bowDots (open suit coat, pocket square, polka-dot bow), ww2.ribbons / sam / samCross.
  engine_check: my edit changes 0 % (frames re-rendered on the backup engine match the new engine pixel for pixel); the
  check shows 0.03-0.43 % drift on pud_120/960/1760 + 22 turn frames that was ALREADY there before this edit (a Harald
  banner pole in the turn sheet): the baseline is stale from earlier engine work, not re-made (needs the user's yes).
- Short: people.ts *_R outfits (Hitler belt + skin hands; Churchill suit coat, pocket square, polka bow; generals gold tabs,
  ribbons, Sam Browne, skin hands), props3d.ts hold3d (binoculars follow the hand, turn with the body, slide onto the eyes)
  + face3d (mask), Sheet.tsx rebuilt: MOTION strips = every frame at 30 fps (12 actions + 4 walk/run cycles), comp
  RocketMotion = all 16 looping in a 4x4 grid (ROCKET_MOTION_v2.mp4, 150 f).
- Motion rules applied: every value a smooth function of the frame; no alternating shakes; rest poses on the front layer
  so a reach never swaps layers mid-move; one hand shape per move; expression swaps inside a 4 f blink; walk stride =
  speed / nominal (crossed shins otherwise); binocular beats at 3/4 (front-on, field glasses at the eyes read as goggles).
- Twitch check (scratchpad twitch.py: per-cell frame-difference spikes vs both neighbours): only blinks + lip flaps remain;
  render_qa: no black / white / frozen / pop frames.
- Gotchas: a Remotion still component that keeps one delayRender in useState gets captured stale when a tab reuses it for
  the next frame (pages duplicated): take a fresh delayRender per frame inside the effect. three shader programs are cached
  by material type: give onBeforeCompile ink hulls a customProgramCacheKey per width.
- Verifier r1 (5 items) fixed; r2 pending at time of writing.
- Verifier r2 (cap reached) -> fixed after it: run stride 0.75 (crossed shins), binocular beats at 3/4 facing the other way
  (P(-50): the goon arm is the near arm = a short forearm at the fly, the field glasses point off to the side), the neck strap
  left off the held binoculars (read as a visor loop), fewer goon copies, slower mask lift with elbows in. Final twitch check:
  only blinks + lip flaps (every 3 f); render_qa clean. No 3rd verifier round (2-round cap).
- Deliverables v2: ROCKET_CAST_v2.png, ROCKET_PROPS3D_v2.png, ROCKET_MOTION_v2_p1..p6.png (every frame), ROCKET_MOTION_v2.mp4
  (30 fps, all 16 actions looping), ROCKET_TURN_v2.jpg. Awaiting the user's verdict.
- Not fixed (engine-approved walk grammar): walkers' feet cross a little mid-stride (ref 13 walk, "feet cross a little").

## Round 3 — the WORLD (2026-11-18)
User: "build the world properly by using the trained skill, with proper lighting ... world detail, scene, and 3D props all
need to be top notch from the start" (Blender does the final polish, like the sheriff video).
Hard gate read (CORE, LESSONS, memories, REPEAT_ISSUES). Real refs: realrefs/SOURCES.md "World refs". Textures: the Poly Haven
sets copied from "textures and Models/polyhaven_ghost" to public/rocket/tex + public/bell/tex (read only). No engine edits.
- Five places in one scene, 3 km apart (story.ts PL), each a named group hidden outside its shots (plug GROUPS + ShotDef.hide):
  launch.ts (pine wood, gravel clearing, sand road + ruts, the ride on a timber mat + steel ring firing table, scaffold tower,
  ladders, gangplank to the saddle deck, hoist, cable mast + ground cables, vehicles.ts: Meillerwagen with a camo V-2 half up +
  Hanomag, 2 Vidalwagen under tarps, B-Stoff tanker, A-Stoff LOX trailer, 2 Blitz cargo, Feuerleitpanzer halftrack, camo nets,
  drums, jerrycans, crates, sandbagged phone post, RAUCHEN VERBOTEN board, tent, log stack);
  city.ts (cobbled street + tram rails + wires, ~30 houses: stucco / half-timber / brick, real window holes, shop signs, intact /
  burning / shell states, rubble, burnt tram, Litfass pillar with real wartime posters, LSR arrows, red-brick church with the
  spire stump on fire, far city instanced, smoke, searchlights + Lancasters by night, B-17 box + contrails by day);
  london.ts (Whitehall roof: lead flat, Portland balustrade + finials, slate mansard + dormers, stock-brick chimneys + pots,
  hatch hut, glazed lantern, water tank, Union Flag (waving), fire-watch post: sandbags, FIRE buckets, stirrup pump, sand bin;
  view: Elizabeth Tower with real dials, Palace, Thames + Westminster Bridge, Abbey towers, St Paul's, St James's Park, ~1000
  roof blocks, barrage balloons);
  sky.ts (shader dome: planet R 6371 km under a 60 km lens, coasts, cloud floor, limb haze, navy top, sun; the ride + plume + trail);
  farm.ts (furrowed field matched to the farm_furrows texture rows, ~10k instanced cabbages, the props3d crater + thrown soil,
  hedgerows + oaks, five-bar gate, lane + puddles, telegraph poles, oast house with cowls, weatherboard barn, farmhouse,
  hay rick, cart, Fordson, scarecrow, the Downs, a ragstone church, balloons).
- Light: plug.ts day fog 260-2400 m (the engine's 760 m hid Big Ben), city night = deep blue moon + fire pools, volumetric low.
- Tour (story.ts, cameras MINE, sets only): 9 shots, 1270 f; live page live/rocket.html (node scripts/live.mjs rocket).
- Rounds w0-w5 on my own stills: lenses moved out of trees / cab / cabbages, golden -> day, pine needles, nets lighter, London
  sight line to the tower kept clear, Downs flattened, sky darkened above the limb. Sheets: out/rocket/world/w*.jpg, SBS_w5.jpg.
- Verifier r1 (Opus HIGH, SBS_w5.jpg): 4 HIGH (stratosphere sky too light, Big Ben on a bare slab, floating tram + empty
  street, launch wide without vehicles), 3 MED, 2 LOW. Fixed: navy sky over the limb, Palace UVs per face + far South Bank,
  tram lowered onto the rails, craters + rubble heaps + a burnt car, conifer crown tiers, fire-watch tin hats + phone + a real
  bench, balloons closer, oil stains + duckboards.
- Verifier r2 (cap): Victoria Tower slab, black tram/car blobs, cropped launch vehicles, crater fin read as a stray beam,
  rim wall in the low farm lens, bench edge, picket far forest, empty London horizon, bare strip by the erector. Fixed all:
  Victoria Tower with the Gothic window face + courses + corner buttresses, 3200-block far roofscape ring, lighter tram/car
  paint, the launch wide from the erector side (tractor + Meillerwagen in front), the crater in field camo (its fin), farm low
  lens raised to 2.3-2.6 m, bench moved off the lens, an instanced understorey, a cable coil + crates + jerrycans + hose.
  No 3rd verifier round (2-round cap). Final sheet: out/rocket/world/WORLD_TOUR_w8.jpg. Known left: the burnt tram still
  reads dark in the day street (house shade); cabbages/soil go blue in shade, balustrade blotches (BLENDER_LIST).
- VideoHub: .videohub/project.json now points at live/rocket.html (bell's saved in out/rocket/videohub_project_bell_backup.json).
- 2026-11-18 user on world v1: "its alright, just the cities need more population of houses, we can work that out in blender"
  (on BLENDER_LIST). World ACCEPTED. Next: the user records the VO, then the storyboard.
- 2026-11-18 USER HOOK DECISION (for the storyboard): the hook (line 1) uses FIRECRACKER-style rockets, not V-2s: an animation of
  the rockets being put in Hitler's backside as a gag (user: "not sexual nor bodily harm"), then he flies and chases Churchill
  while Churchill runs. Hook only; the real V-2 ride takes over from line 3-5. I raised the line-5 calm-Churchill clash and
  strapped-vs-inside; user kept the plan ("its okay just in the hook"). Build it as asked.

## Round 4 — VO + plan v1 (2026-11-18)
User sent the VO ("Rocket VO.mp3") + a new ref ("Why Samurai Feared The Flying Thunder.mp4": joins that never make the eye
search). Asked: the seat parallel to the rocket (not on the noses), a proper seat, flying goggles, the mask hose connected,
g-force faces with real physics, "plan it properly like the previous video".
- VO -> public/rocket/voice.wav (55.2 s) + words.json (whisper medium.en). VO differs from v24: hook "...just to fuck
  Churchill", ending "...cartwheels out of the fireball with his ass on fire and falls face first into a cabbage farm just
  outside London" (no crater line).
- Samurai joins studied at 30 fps: out/rocket/plan/REF_samurai_joins_1/2.jpg. Six devices (carried object, constant anchor,
  position-matched dissolve, push into object, full-frame cover, falling thing leads the eye).
- out/rocket/plan/PLAN_v1.md: ride redesign (flank bucket seat, harness, stick, O2 bottles + regulator, live hose, helmet +
  goggles), g-phase table, 1668 f shot table with every join's anchor + screen spot. ALL MINE, awaiting verdict. No code.

## Round 5 — PLAN v1 built as the live blockout (2026-11-18)
User: "Build plan v1"; engine edit OK'd ("other account not in src/engine"). Mid-build the user sent a sketch: the bundle
flies LEVEL nose-first and he sits upright ON TOP of it facing the nose ("this is what i meant when i want him parallel");
asked launch -> user picked an INCLINED RAMP. All shots are mine, for the user's notes in VideoHub.
- ENGINE (opt-in, backups backup/engine_toon|act_before_rocket_gface_2026-11-18.ts.txt): toon.ts FrontOpts.gface + FaceGeo
  passed to the Face3D hook (eye centre/spacing, head ball); act.ts Opt forwards oxy / fallArms / gface. engine_check: worst
  0.434 %, identical line-for-line to the pre-edit log (engine_check_r2b) = my edit changes 0 %.
- Short files: moves.ts (all paths + VO beats), poses.ts (sheet poses as arm poses), covers.ts (full-frame covers as NOINK
  meshes fitted to the real frame by unprojecting its corners), story.ts (12 takes, 1668 f), cast.ts, set.ts, voice.ts +
  mouthData.ts (VO), props3d.ts (seat rig: bucket seat, head plate, 4-point harness, stick + fin cables, 2 blue O2 bottles,
  regulator with flow flaps, footrest, saddle plate; fireworks(); live hose mesh; face3d g-face: +Gx cheeks dragged back,
  -Gx bulge + flush + ripple, lids, pupil drift, helmet, goggles up/down, mask torn), launch.ts (inclined ramp: rails,
  trestles, blast wall, sled ribs; tower + gangplank to the seat's right side), sky.ts (alt uniform, trail behind).
- Gotchas: covers as see-through fx cards let the world ink draw over them -> NOINK meshes; the engine frames by lens
  shift, so a cover centred on the lens axis covered half the frame -> unproject the frame corners; the near-lens prop
  culler hid covers/fireworks/fired V-2s -> KEEP_NEAR names; sky seat card was placed without the place offset (W()).
- Live: .videohub/project.json -> live/rocket.html + public/rocket/voice.wav + words.json. Frame grids out/rocket/v3_*.jpg.
- Known left: London flight 540-560 dives through roof tops (blurry); shot 4 ground reads as sand from 300 m; the impact
  plant reads small; no verifier round, no camcheck run on this blockout yet.

## Round 6 — hook rework r1 (2026-11-18)
User on the v1 blockout: "so bad ... preanimated slop", "completely missed everything from the updated skills", the whole thing
needs a rework; first the hook: Hitler attaching the fifty rockets manually, shoving them into his ass, a different place (a
military camp), "the camera flies in from a little far and then show him". Fix only that section first.
- Missed last round (my fault): I had read CORE only; LESSONS.md, references/memories and REPEAT_ISSUES (the gate) were skipped.
  Read them this round.
- camp.ts (new place "camp", PL [3000,0,3000]): gravel parade ground, 4 RAD barrack huts, 6 tents, 2 Blitz + a halftrack
  under nets, field kitchen, watchtower, MG post, drums/jerrycans/crates, firewood, washing line, unit signpost, poles, pines.
  No insignia flags. Built from memory of 1940-44 camp photos (no new photos saved: realrefs not updated).
- Hook 0-131: ease-out bezier fly-in from ~32 m (him small at centre from frame 0, brakes at f26) landing side-on; he is a
  true PROFILE card (putSide, push mode, lean 30) bent over, seat out, both hands carrying 5 handfuls of 10 from the crate
  stack behind him and ramming them in (SHOVE 13/25/37/48/57; the handful is a 3D bunch at the card's hand point, the fan in
  his seat grows by 10 per ram); startle + "shock" on each ram, soldiers + general flinch staggered; f60 straighten + turn to
  the lens + wink (front card, swap in the blink); fuses spark at 66; lift-off on "launched" (71): sparks column, dust ring,
  the lens chases him up from below-side (sky behind).
- camcheck 0-131: one FAIL left, PAN 74-130 (the chase: he stays still in frame, the check measures the look point's travel).
- Not done: Opus verifier, sbs vs refs, ref study at 30 fps for this hook, 88-131 still a placeholder (he hangs in the sky).

## Round 7 — hook r2 on VideoHub notes #235-#238 (2026-11-18)
- #235 floating objects = the 4 hut stove pipes drawn in absolute coords at the camp origin (camp.ts hut rod not through M).
- #236 legs in the ground = gravel square top at 0.045, everyone at y 0: camp.ts CAMP_SOLIDS + cast.ts feetY() via contact.ts fit()
  (lane: LANE_SOLIDS). Shove: moves.ts HAND_KEYS one continuous key path (r1's 16 f cycles overlapped 11 f spacing = pose jumps);
  fan 5 cm behind the card so tips sink in; belt torus hidden; handful sinks behind the card on the ram.
- #237/#238: no turn to the lens; soldier(1) "lighter" walks 32-58 from behind (front/3-4, march 1.4 m/s), stops 3/4 (turned to
  profile the helmet covered his eyes), crouches, torch to the nozzles, IGNITE 64, flinch hand by the head. LIFT 71: 50 deg climb
  (CLIMB_D, s = 0.026 t^2), profile card roll -0.22. Camera: eases back to a wide (r 7.2) that creeps up/right; he streaks out top right.
  Chasing him first streamed the world at ~300 px/f (camcheck PAN FAIL) and the engine motion blur smeared him -> wide instead.
- New take 13 (farm lane, 86-131, 8 f dissolve at 86): Churchill runs east toward the lens at 4 m/s, hands up; Hitler (front card,
  fall mode, grab arms, second fireworks fan) swoops from 12 m back / 7 m up to 2.4 m behind him by ~126. Lens backs away at his speed.
- camcheck 0-131 PASS (judge: FAST at lift, EMPTY 87-89 in the dissolve, HANDS ranges). Frames: out/rocket/hook_r2*_grid.jpg.
- Live bundle was stale (no watcher): `node scripts/live.mjs rocket --watch` started. Not done: handstrip, verifier, sbs.

## Round 8 — hook r3 on notes #259/#260 + 20 notes on the old blockout (2026-11-18)
- #259: take 13 (lane) removed; hook = ONE take 0-131 in the camp. Churchill at CH0 (14,0,16) gooning with binoculars, lowers
  them 90-97 (shock at 96), runs from 104 along CH_DIR toward the camp/lens (~4 m/s, chDist). Hitler flightAt(): the climb to 86,
  then one cubic (velocity-matched at 86) over Churchill's head, U-turn, onto his back by 126 (2.4 m behind, 1 m up), then tailing.
  Camera piece 80: trucks from the wide to chFront() (6.2 m ahead of Churchill, 22 deg to his front 3/4), look Hitler -> mid.
- #260 (half): after lift-off Hitler is the approved FRONT card (turn system) in fall mode, heading cheated 0.9 toward the lens,
  roll into the flight; the putSide -> put swap hides under a lift flash (g < 4). The stuffing is still bodySide: its generic
  profile head (faceSide) is the "stupid face". Proper fix = engine bodySide head with the outfit's features: asked the user.
- camcheck 0-131 PASS (judge FLIGHT 85-97 168 px/f). Grids out/rocket/hook_r3*_grid.jpg.
- Open (not touched): #239-#258 on sections 2-6 of the old blockout. Section 2 plan (bombers, #239) drafted: side-profile bomber
  with pilot, formation reveal from below, bomb doors, follow the bombs, city ripple + collapse. Needs a real bomber model, cumulus
  clouds, 3D bombs, per-house collapse groups (city.ts batches every house into one Batch today; the far city = 1400 boxes).
  Ref studied: "80 Victories in a Plane Nobody Could See" (out/rocket/refplane/ov_0-1.jpg): chunky toy planes, pilot visible,
  close low lenses, stacked diagonal formations, puffy cumulus.

## Round 9 — PLAN_v2 + S2 built (2026-11-18)
- User: re-plan every scene from all non-war refs, fix section by section, then 3 Opus verifiers vs refs; use the anti-clip code.
- Ref study (3 agents): out/rocket/plan/refstudy_A/B/C.md (22 refs; left out: 80 Victories + Samurai = war, Gooning Olympic).
- out/rocket/plan/PLAN_v2.md: the whole film S1-S10 (user notes quoted per section, frames/words/camera/action/ref grammar).
- #260: engine toon.ts opt-in Outfit.sideFace (bodySide draws backHair, ear, part "lock"); engine_check identical to the
  pre-edit log; GTA session told. HCAP has sideFace: true.
- covers.ts: coversAt() returns [] (no full-frame covers; they were the "random ass frames" #241/#256 and S2 r3's grey frame).
- S2 (131-272): bombers.ts (B-17 + Lancaster props: glazed nose, cockpit hump + pilot seat, turrets, 4 nacelles + 3-blade
  props + blur discs, bay doors, star/roundel decals; bomb(); cumulus()); s2.ts (formation 0.5 m/f at 112 m, 7 slots, 44 bombs
  with release/hit, foldAt); city.ts: every street house its own group + a rubble heap, the far city = instanced perimeter blocks
  with gable roofs (per-instance colours) that collapse; city smoke columns capped (30 m rise); set.ts poseS2; cast.ts
  pilot (PILOT_US, gface helmet + goggles) + impacts (flash, fireball, dust, debris, smoke; night fires); story.ts camS2 one
  path for ids 2 (day) + 3 (night 250-272); id 4 now starts 272. Camera trick: in the ride-along the look point rides the same
  ray out to the cloud depth (x4) so camspeed + motion blur measure the far background, not a point beside the plane.
- camcheck 127-270 PASS (judge: EMPTY no people in the bombing, BRIEF night 22 f = the same move continuing). Grid s2_r4_grid.jpg.
- S3 (272-388): s3.ts (H3 firing desk at the sandbag post, PAD_A/PAD_B firing tables, rocketA tips + falls, rocketB bursts
  at 316, farm: FARMER + HIT_F, farmRocket nose-first along its axis); launch.ts controlDesk() (big red "rkButton" lights on the
  press) + firingTable(); the ride hidden in id 4; cast 4 (press with the near arm, ignition, trails, burst flash/fire/smoke/
  debris) + 5 (FARMER_O, look up, the hit: dirt, clods, startle); story cam4 (lens 1.7 m over the desk -> crane after B, the
  look stops at the burst -> 9 f pan onto A's body middle on a 30 deg lens) + cam5. Farm reads (blue sky, trees): #242/#243 gone.
- S4 part 1 (388-470): s3.ts S4 data (slams 395/405/415, turn 420-430, a 2.6 m storming march 428-470 toward the ramp);
  cast 6 (fists up/down on the desk, yell then angry, steam off the cap, gait march); story cam6 (low lens 0.55 m from the open
  north side of the sandbag post, the desk beside him; then a rear 3/4 over his shoulder rising on "50": the bundle fills the top).
  BUG found: a `//` comment I added mid-line in launch.ts commented out R.add(rd) (the ride bundle vanished) — moved to /* */.
  #245: both rides (pad + sky) now ride("camo"). The gag ("steer them into Churchill", #248) waits for the London roof (S5).
- S4 split: id 6 (388-430 rage) + id 15 (430-520 storm-off + reveal) joined by the engine whip (WHIP_CUTS {15:[6,430]}, WHIPS
  [[430,0.8]]): the lens must turn ~150 deg (a blended swing SNAPped). camcheck 384-470 PASS.
- NEXT (PLAN_v2 order): S5 London rebuild (#249 Big Ben aerial, #250 ugly buildings/colours, #251 glitched roof hut, #252
  generals spawn -> radio room + door, #253 run speed) + S6 (#254 balustrade blocks Churchill, #255 static) -> the S4 gag on the
  roof (#248, id 15 must end ~472 then a dream dissolve) -> S7 binocular iris -> S8 explanation (#256/#257) -> S9 (#258) -> S10;
  then 3 Opus HIGH verifier rounds vs the refs' contact sheets (out/rocket/plan/refs_A/B/C).
- S5/S6 (520-826): moves.ts roof marks re-staged: CH (12.6,-4.2) at the EAST balustrade facing NE (#254: lens inside the roof,
  the balustrade beside him), generals start at a wireless set by the hut (RADIO 5,-0.6; #252 no spawn), run ~6 m at ~4.4 m/s
  (#253). london.ts: warm varied block palette + clay tiles + cornice bands (#250), the hut's pitched roof (#251), the tank moved,
  the wireless table, Big Ben: Gothic-panel shaft (winTex pal), honey stone, self-lit dial (key clash fixed: "rkDial" was the
  desk's), lens on the sunlit WEST dial. cam7: dial arc + 6 f punch on "London" -> fly over Whitehall landing clear of the hut
  -> back off as they run -> creep -> push onto Churchill (21 f) -> drift -> push on "relax". camcheck 516-830 PASS.
- S4 gag (#248): id 15 ends 470; id 16 (london, 470-520, css "saturate(1.35) sepia(0.12) brightness(1.06)" = his fantasy):
  side two-shot on the roof, Hitler (profile push card, hook-style) 1.3 m behind gooning Churchill, winds up a lit firecracker
  (set.ts gagRocket = rocketBunch(1)) and rams it into his backside at 496 (pop, fuse sparks), Churchill's eyes pop. cast
  gagPose() shared by cast + set. camcheck PASS.
- S7 (821-1006): covers.ts the only matte: "twin" binocular iris (dark plum, from a pinpoint 824-832, POV 832-918, opens out
  918-928). id 7 ends 826 with a push into his lenses; id 8 (826-922) = a FIXED far POV that zooms (in for the mask, out on
  ignition), he blasts out of the circle; id 9 (922-1006) opens on him as the dot + contrail, a ref-13 flight up to him, floppy
  arms. The ride's launch travel = 0.14 t^2 + 0.012 t^3 (slow off the ramp, then away). Pans between a 44 m and a 700 m point
  must interpolate DIRECTIONS (a point lerp popped 4500 px/f). camcheck 806-1010 PASS.
- S8 (1006-1268): id 10 (B's squint + 21 f question push, low 3/4 inside the roof; the brow arm dropped: it drew across his face)
  -> whip -> id 19 (Churchill keeps gooning, binoculars up, answers; tilts up into the NE sky by direction) -> id 17 sky (1154-1198:
  the lens rises out wide of the bundle through air particles that thin with height, lands beside him) -> id 18 x-ray (css blue
  x-ray; lungsArt with a face on his chest, smug -> worried + sweat drop, fill sags; a stuttering trickle of air dots down the
  glowing hose) -> id 11 at 1268. DOT_N now NE. camcheck 1000-1300 PASS.
- S9 (1268-1530): #258: no breathing bob; lids sag + pupils roll (drift) + a slow loll + slump, a 3 f head drop on "out"; goggles
  up for 1196-1330 so the eyes act; cam11 push to head + chest (not the helmet), creeps (no dead holds); the blow-up: a 3 f flash
  fill + debris; the sky ride lifted 120 m (tumble stayed under the place floor); tumble slower (3.2 t^2), out of the seat onto
  its path over 8 f with the same card key (no spawn/teleport), the follow lens starts where the dive lens was. camcheck PASS.
  NOTE: tsc shows an error in heist/s3set.ts = the GTA session's file mid-edit, not touched.
- S10 (1530-1668): farm.ts London skyline on the northern horizon (hazy roofs, the Palace + Elizabeth Tower, St Paul's dome,
  spires); cam12: ride beside the flaming tumble (ray look) -> brake into a still high 3/4 over the rows -> the faceplant (the fall
  ends exactly on the planted pose, same card key) -> held beat -> pull-back/rise north holding him (lower third) + London.

## Round 10 — notes #261-#263, hook + S2 up to "day and night" (2026-11-18)
- User scope: "just fix till the day and night section" (frames 0-272). Live preview only, no render.
- #261 (moves.ts WALK/GRAB/SHOVE=[55], HAND_KEYS; cast.ts; set.ts; camp.ts): he walks 1.2 m up to the crate (push card's
  stepping legs, phase = metres/1.12, ~1.4 m/s easing to a stop at 36), bends onto the whole 50-rocket bundle (S.fw, standing
  noses-down in the crate), grabs it at 41, swings it up and round over his hip, ONE ram at 55 (before "ass" 59). The loose
  10-bunches are gone. Crate moved in front of his mark, square to his path (0.5, 0.45): rotated 0.5 its corner sat over his feet.
- #262 (moves.ts CH0/CH_FACE0/CH_D/CH_GO 96, flightAt FL1 112 velocity-matched bezier, no U-turn): Churchill stands ahead on the
  climb line gooning back at the launch, lowers the binoculars, turns through the lens side and runs +z, the same way Hitler flies;
  Hitler arcs over and dives onto his back. Camera (story.ts chasePos/chaseFocus/chaseK): rides beside + behind him through the
  climb + arc, then swings round their left side (az -150 -> -28) and backs away in front of them. The ride uses S2's trick
  (look x4 along the same ray, DOF focus fn on the subject): a lens left standing lunged after him at ~320 px/f and the engine
  motion-blurred him. Camp signpost moved (-3,9) -> (4.5,10): it filled f96 from the chase lens.
- #263 (s2.ts SLOTS behind the lead, lead over the street x 2, 12/10 bombs per plane, RUNNERS; story.ts camS2 + id 20 cam20;
  cast.ts civilians + impacts k0): id 2 131-222 = front-on lead (pilot behind the glass) -> straight pull back + up to the stacked
  stream -> down in front to bay level as the sticks drop -> dive after the stick; 8 f dissolve to id 20 (222-272, its own sun
  behind the lens) = 0.6 m street lens backing away ~7.5 m ahead of 5 townspeople running at it, the stick walking down the street
  behind them, crane up + back from 248. Night take (id 3) removed. Street hit flashes x0.35 (aerial size washed the frame).
- camcheck 0-272 PASS. Judge left: 81-84 136 px/f (lift-off follow), 220-225 (the dive into the dissolve; bombs are 3D, so EMPTY).
  Checked on live grabs out/rocket/r10/final_a.jpg + final_b.jpg (every 4th frame). Not done: handstrip (needs a render),
  Opus verifier. Rest of the film (272+) untouched.

## Round 11 — notes #264-#266 (2026-11-18)
- #264 "rockets floating": the bundle stood noses-down with its tubes above the 0.86 m rim. Now noses UP (sticks down, hidden in
  the crates), tubes 0.73-1.04 m: the lower third inside the rim (set.ts qCrate/crateP).
- #265 S2 camera "stiff, robotic": planes now heave/sway/bank on their own (s2.ts planeAt + planeRot, pilot rides planeAt);
  camS2 legs ease each axis on its own clock (curved paths), a slight bank (rollAt), the lead closes on the lens before the pull-back.
- #266 bombs "unnatural" (air + ground): release from 180 (doors 172-180), FALL 22 -> 56 f (gravity ~6x real so it fits the line),
  forward speed from the plane's bleeding 30 % with drag, nose follows the velocity + a small fin wobble, neat sticks (3 f
  spacing, +-0.25 m scatter), hidden in the bay until release, a speed stretch along the flight (~2x at impact), the street lens
  shakes on the lead's hits (KICKS). Lead track base -31 -> -11 so hits (236-271) walk toward the runners and stop ~14 m short.
- camcheck 0-272 PASS (judge: 81-84 lift-off follow, 216-225 dive into the dissolve). tsc: only heist/story.ts errors (other
  account, mid-edit). Live grabs out/rocket/r11/sheet.jpg + zoom.jpg. Not done: handstrip, verifier.

## Round 12 — notes #267-#271 (2026-11-19)
- #268 rockets clipping his body + the crate: hand key "lift" (moves.ts HAND_KEYS: crate 38 -> grab 41 -> lift 46 straight up
  until the 0.77 m sticks clear the rim -> pre 52 -> ram 55); set.ts carries the bundle wholly on the lens side (depth -0.32,
  its radius 0.27) from 45-49, takes it behind him only on the swing past his back (49-53); it turns only after the lift (45-53).
- #269 weird rockets: props3d fireworks() = one tight parallel hex pack (no pincushion splay) + two rope lashings.
- #267 rockets not connected in flight: cast.ts hookFlyRoll/hookHip (hips on the TIPPED card, hipOf); fan, flame, sparks,
  smoke all start there; the fan's front sits on his seat.
- #270 bombs fast + "same image on a loop": drag fall (TAU 18 f, ~1.8 m/f near the ground, FALL 80), doors 150-158, release
  from 158 (lead track base -1.1 so hits land 238-271, closing on the runners); two racks alternating, gaps 2-4 f, every ~4th
  a 1000-lb (x1.35); per-bomb wobble/yaw phase; every hit its own size, flash height, fireball rise + lean, dust + debris count.
- #271 S3 room: s3.ts H3_DIR now faces the pads; bk()/BUNKER frame; launch.ts bunker() (concrete walls, window 3.6 x 1.35 m
  toward the pads with a propped steel shutter, side door toward S4's walk, roof + earth, painted dado, caged lamp + warm
  PointLight, clock, fuse cabinet, notice board, stool, sandbags); sandbag horseshoe removed; desk mirrored (button behind his
  card plane); cam4: near-profile 1.95 m lens inside -> orbit round his left side to over his shoulder (window + rockets) ->
  out through the window (look level until clear of the lintel) -> up after B -> A. cast 4: faces his desk, eyes down, the
  reach arm picked by the button's screen side. KEEP_NEAR += rkBunker, rkDesk.
  S4 knock-on (mine, not reviewed): cam6 lenses moved inside the room (2.4 m, under the ceiling; the bundle through the door).
- camcheck 0-470 PASS. Live grabs out/rocket/r12/*.jpg. Not done: handstrip, verifier; S4 needs its own pass in the room.
- Round 12 correction (user: "why is the control opposite?"): the desk's rotation (+PI) faced its sloped panel away from him
  (it was built facing the camera in the outdoor version); my mirror hack made it worse, and I had called #271 fixed without
  checking which way the panel faced. Now rotation = his facing (panel toward him, button on the far side from the lens),
  no mirror; desk 0.55 m in front of him (was 0.75); button moved to x 0.24, dials shifted clear; the press now lands ON the
  button (out/rocket/r12/press4.jpg). camcheck 260-470 PASS.

## Round 13 — PLAN_v3 for 296-1668 (2026-11-19)
- User: everything after the button press is "ass", needs re-plan / re-design / re-control of shots; learn from the railway + cart refs
  and the sheriff film. Found: S3b-S10 were never reviewed (Round 9 rushed run, verifier stopped, camcheck only). Studied rail
  (refs_C/rail_2fps_*), cart (refs_A/cart_sheet*), the sheriff final (BELL_blender_r4.mp4 sheet) and our verify/sheet_* grids myself.
- out/rocket/plan/PLAN_v3.md: the problems table (frozen poses, tiny or over-big subjects, dead frames, x-ray explanation,
  no foreground depth, faceless ending, flat gag) + a new shot table per section, all mine for the user's verdict. Nothing built.
- Round 13 build (user: "Yes, build S3b+S4"; then "fix the camera, motions, composition and framing, focus on those"). Live only,
  no render. Backup of the pre-edit source: backup/rocket_r13_pre/. Grabs: out/rocket/r13/a..f (every 4th, then every 2nd frame),
  stills out/rocket/r13/S3b_S4_sequence_r13.jpg.
  - S3b: press -> the lens orbits to straight behind him (his back + the lit desk + rocket B through the window), out the window's
    middle (shutter struts at x +-1.6), up beside B (60-80 % of the frame), burst on "up" (BURST 320) as an opaque orange/yellow
    fireball + black shell (no full-frame pink glow), a burning fin (s3.ts finAt) leads the eye to rocket A, which now drifts to the
    frame's middle (rocketA side 0.184/0.495). Farm (FARM 346, HIT 371): ground lens 0.85 m, the farmer knee-up on the left third,
    thumbs in braces chewing; A slams in 9 m behind him (6.5 m deep, tilt pi-0.22); startle, hat pops up and back, then only his eyes
    slide (look) + "annoyed".
  - S4 one take (id 6, 388-470; id 15 + its whip removed): rage from his RIGHT front (desk in the foreground), three slams (mug +
    phone jump: launch.ts rkMug/rkPhone, set.ts), face red -> purple (props3d face hook g[9], gf purple), steam; "decides" = sly
    eyes + scheming fists; turn to the door, run (trapezoid profile, s3.ts h4Dist) out to the doorstep; the lens follows 2.5 m
    behind on the bundle-through-the-door line, so the 50-rocket bundle sits in the doorway ahead of him (BUNDLE_BK); he turns
    back and thumbs his chest (elbow out, other fist on the hip). Crew of 3 at the bundle (two hauling ropes, one with a book).
  - Gag (id 16): story.ts gagSpots(): Churchill 2.6 m in from the balustrade, 3/4 to the lens; Hitler beside him on the left
    (profile push card); ram on 496, Churchill shoots up out of the top on "Churchill" (gagPose upC; the firecracker rides in him,
    set.ts), Hitler's hand comes back and he laughs; the look drifts onto him.
  - Desk repainted (metalness 0.12, faint emissive): metalness 0.5 rendered a black slab in the bunker.
  - camcheck 270-520 PASS. JUDGE left: 284-295 press orbit 179 px/f, 331-348 pan onto A 176 px/f, BACK view 411-453 (the
    follow-behind, MY call: CORE says faces read unless the user asks for a follow-behind).
  - Not done: handstrip, Opus verifier. Seen and left: 300-306 the pads' gantries pass the lens on the way out, 332-336 mostly sky
    with the fin, 340-344 A falls into the pines, the farm rocket's tail cropped at the top right.

## Round 14 — notes #272-#274 (2026-11-19), frames 296-476, live only
- #272 "why is a rocket coming down here?": rocketA (s3.ts) now a stepped flight: up beside B, wobble + veer 304-330 along
  A_HEAD (bunker frame 0.45 side / 0.89 forward) and away off course with its flame + trail (cast 4, flying till S3.FARM); set.ts
  orients it by quaternion along `dir`; story AMID = p + 7*dir; the hero fin removed (finAt kept, unused).
- #273 farmer "not doing anything, facing me, only him, sloppy": cast 5 = the farmer as a profile push card working the row
  (28 f cycle: bend 0-0.3, cut, rise, toss back at 0.72, 0.4 m shuffle step), his wife FARMER_W (profile, march, basket) strolling
  beside at a steady pace (stepping in place flagged STUCK), the cabbage fx in his fist then arcing into her basket; hit: jolt,
  his hat card pops off, cabbages fly out of hand + basket. Lens across the rows (-z), 4.4 m out, 1.0 m up. HIT_F [-1, 0.06, 4].
- #274 "can't see anything clearly, rockets more far, walk more outside, aerial highlighting the rockets": H3 moved
  12.2/-15.8 -> 22/-17.9 (the 44 m ramp ran 12 m past the old door); the Blitz cargo + its camo net moved 25/-19 -> 34/6 (they sat
  on the new spot); BUNDLE_BK computed (toBK of launch 0/4.9/7.9), DOOR_SLOPE, path W4 via the door line; S4 run 404-443 (4.8 m/s),
  stop, march 445-476; S4 = 388-476 (gag 476-520); DOF off for id 6. Camera: rage (right front) -> slide to his right rear
  (lerp onto followP) -> follow 2.5 m behind on the door line (bundle in the doorway) -> out of the door 459 -> up the outside
  wall 464 -> AER(f, d, h) behind him on his line to the bundle (470: 7/7.4, 476: 8/8.2). While the crane looks up at the bundle
  (he is under the frame, 463-469) he is carried 3.5 m on (H4_SKIP) so the aerial finds him in the open yard (from behind, the
  roof hid him 2 m from the wall). Window exit is clean again (the truck had blocked it).
- camcheck 270-520 PASS. Left: the aerial is short (~469-472 before the gag dissolve) and he is small in it; his back in the
  follow (my call); handstrip + verifier not run.

## Round 15 — longer aerial + burst on "air" (2026-11-19), live only
- User: "lengthen it" (the S4 aerial): S4 = 388-488, gag 488-520 (wind-up 488-493, ram 496 unchanged, fuse fizz from 486, cam16
  push from 488). The aerial: AER 10 m behind him on his line to the bundle, 8 m up (a python check: from there the line to the
  bundle clears the ramp's raised top end; higher/further put him under the frame or the ramp over the bundle), look halfway by
  direction, a slow drift back + up to 490. He marches on 445-488.
- User: "when it says air that's the moment of the rocket to blow up, and the other one dissolving looks weird": BURST 320 -> 337
  ("air"); rocketB slower (0.03 t^2, ~68 m at the burst) and the lens rides 14 m under B's middle (rideP) to it; A veers off, then
  pitches into a dive 338-364 (still in the sky, centred, at the join); FARM 346 -> 352; the farm lens (cam5) opens on the incoming
  rocket's middle centred in the sky and follows it down onto the working pair (dirLook, 354-367), so the dissolve carries the
  same rocket on the same screen spot.
- camcheck 270-520 PASS. Not run: handstrip, verifier.

## Round 16 — notes #275-#288 (2026-11-19), IN PROGRESS (handed to a new session)
- DONE + marked fixed: #275 #288 #277 #278 (S5/S6). New: london2.ts (warOffice(): columns, rusticated base, cornice, 2 domed
  south turrets, Royal Arms/WAR OFFICE portico; warRoom() at WR=[-1500,0,1500] London-local: wall map, map table, wireless with
  flickering dial "rkWRDial", phones, lamps, door in the LEFT wall; WR_A/WR_B/WR_DOOR). Takes: 21 street (520-552, from above the
  opposite roofs), 22 war room (552-620: hear 574, scream 598, dash out 600-630), 7 roof (620-826: lens over the street east of the
  balustrade -> in over it to his front; roofCast(): A panic circle, B tug/hatch/sky cycle, Churchill fidgets). Roof hut door is an
  open doorway now; genRun from inside the hut (622/627 -> 650/657). camcheck 516-830 PASS.
- IN PROGRESS S7 (#276 #279, NOT marked): id 8 POV 826-870 (mask 852-866, goggles 840-852, lox off in POV, twin iris open 0.62),
  id 23 launch 870-946 (cam23: orbit at the seat 866-900, camRide 900-914 riding the ramp, LET_GO 914 coast + look up; cast 23 =
  STAGE 8 + STAR glint from 926), id 9 sky 946-1006 (fly 950-978, floppy 962-992). camcheck 820-1010 FAILS: SNAP 914 + PAN
  903-915 (~1000 px/f): the ride lens is rigid on a 10 m/f rocket; rideLaunchM made continuous between frames (didn't fix it).
  Next idea: ride only 901-908 then let go, or look x4 along the ray like S2, or a smoothed seat for the lens.
- TODO: S8 #280 #281 (squint composition with the dot/star in his sightline, one smooth rise, no x-ray: mask bag + gauge), S9 #282
  #287 #283 #284 (side-on tip-over wide, chase with the ground rushing, heat colours on the noses, coloured fireball), S10 #285 #286
  (ass fire only from 1534, soot-black face via a face-hook soot value, fill the empty cabbage patch in farm.ts: the cabbage loop
  skips near CRATER_AT though the crater is hidden).

## Round 17 — note #289 (2026-11-19), roof take 7, live only (new session; cartoon skill loaded + CORE/LESSONS/memories/REPEAT_ISSUES read)
- #289 "why is he just randomly jumping ... micromovements?": General B (cast.ts roofCast, w === 1) bounced on a constant
  `hop = 0.07 |sin|` the whole time he was on the roof. Removed the hop (and the `hop` variable). He now acts in place (LESSONS §4 acting):
  an anticipation knee dip (`crouch`) peaking at each gesture change (TUG -> HATCH -> SKY, every 22 f), the reach eased with
  engine `backOut` (overshoot + settle), a head pop + nod (`headUp` / `pitch`) 2-10 f after the change, a slow weight sway (`tilt`),
  `headTilt` drift and `breath`. Everything is scaled by an 8 f envelope from his arrival, and the first gesture now mixes
  from RUNARMS (the old code popped from the run arms to the SKY pose at R.b).
- Checks: tsc clean; camcheck 620-826 PASS (JUDGE items are the existing camera ones); live grabs every 2nd frame
  out/rocket/r17/n289 + sheets n289_sheet0/1.jpg + n289_genB_crop.jpg: feet planted, no pops. Note marked fixed. No render.
- Round 17b (2026-11-19, user: "why didn't you fix my notes", then notes #290-#296; "check in the VideoHub live preview, don't render";
  "use the skills + anti-collision, animate, real physics"). Checks now = camcheck + the live page itself (http://127.0.0.1:8791/live/rocket.html
  in the browser pane, window.renderOut(t) + screenshots; force a fresh bundle with fetch(..., {cache:'reload'}) before reload). No livegrab.
  Backup of the pre-edit source: backup/rocket_r17_pre/.
  - S7 #276 #279: id 8 POV 826-852 (twin circles open 846-856), id 23 852-946: ONE seat-attached orbit (story.ts rideOff: th 8 -> 58 -> 175 deg,
    R 3 -> 4.4, h 1 -> 3) front -> his right -> behind + above during ignition, look always on him; LET_GO 924, brake tau 10, held heading
    blended onto him -> star. Goggles 856-866, mask 866-876 (on "mask"), in the close take. camcheck 820-1010: 1 FAIL left = PAN (person)
    ~142 px/f 899-918 = the world streaming while the lens rides the rocket (asked-for "going up fast"); 2 f at the let-go the bundle's tail
    passes under the lens (the ride does ~25 m/f there).
  - #290 rideP climbs at ~0.45 of B's speed + the look lags 25 % toward the burst point: B climbs up the frame. #291 no look onto A; S3.FARM 352 -> 347.
  - #292 gag 482-532 (S4 482): cam16 close on the firecracker (follows gagPose's wind/ram curve, 2.4 m) -> pull back on the ram to the two-shot.
  - #293 london2.ts forecourt(): podium + 3 steps, paving, 2 lawns in box hedges + topiary balls, railings on a kerb, 4 ball-capped piers, gates
    swung 68 deg, 4 lamps, sandbags. id 21 532-560 front-on from the street 7.5 m up, own sun [0.4, 0.6, -0.7]. id 22 from 560.
  - #294 london2.ts WR_SOLIDS (desk, table, 5 chairs, side desks, cabinets, posts); cast.ts wrRuns() = engine detour() per general; WR_B z -0.78.
  - #295 roofK: 700 aerial [17.4,7.2,-4.0] -> 745 [17.6,2.7,-4.5] east of him (A + B either side, never behind his head); look onto him from 652-668;
    the 778 push now starts from the new end. camcheck 600-830 PASS.
  - #296 props3d spyglass() on the engine "bottle" key in hold3d (no engine change); poses scopeArm = an `abs` arm (a turned posed arm
    collapsed to the far side of his head: turnArm), front + over; raise 1010-1022, lower 1086-1098. Gotcha: General B's card draws mirrored
    in take 10 (design -x = screen right).
  - Not marked: the old blockout notes #239-#258 (sections rebuilt in rounds 9-16, never checked against those notes), S8-S10 #280-#287 #256-#258.

## Round 18 — notes #297-#308 (2026-11-19), live only (skill loaded; CORE, REPEAT_ISSUES, LESSONS §4/4b, acting/camera memories read)
Backup: backup/rocket_r18_pre/. Checked in the live page (renderOut) + camcheck 340-1268 (only FAIL left: the old S7 ride PAN 899-918).
- #297/#298 farm cam5: lens 6.3 m back, 1.75 m up.
- #299 S4: no bunker/walk-out. s3.ts H4_SPOT = h4At(482) (the open yard, the only spot with a clear line to the bundle; under the
  ramp, behind the tower, the tanker and the blast wall all failed), H4_TOB, LAUNCH_SOLIDS (feetY). cast 6: rage -> sly -> thumb
  jab at the bundle (422-447) -> thumb at chest (446-470) -> rub. cam6 = knotPath s4k(): push -> crane 9 m/6.4 m on "ride 50" -> back in.
- #300 gag cam16 reverted to pre-r17 framing (3.5 m, fov 50) with one push; set.ts gagRocket 9 cm TOWARD the lens (Fw points away).
- #301 hgag laugh: laughMicro lean/bob/hand + held tremble.
- #302 cam22 on the generals' middle from x 0.3, z 3.9 (clear of the side desk).
- #303/#304 roof: 700 aerial knot -> (18.6, 2.9, -3.1); DOF off for 7 + 10.
- #305/#306 take 10 = 1006-1180 (take 19 + whip removed): L10 3.9 m SE of B (sun [0.55,0.6,-0.58]), B faces away from the dot
  (screen right: his spyglass draws on that side), scopeArm(c, side); glide outside the balustrade to Churchill.
- #307/#308 gazeK: round his right side to profile, out along his line of sight (GZ); take 17 1180-1222 approaches on the same
  ~30 deg line and ends on the x-ray framing; 18 from 1222.

## Round 19 — notes #309-#320 (2026-11-19), live only (skill loaded; CORE, LESSONS, all memories/, REPEAT_ISSUES read)
Backup of the pre-edit source: backup/rocket_r19_pre/. Checked frame by frame in the live page (renderOut + an in-page frame
grid, the browser pane hidden) + camcheck. No render. Scratch scripts: out/rocket/r19/p4/p6/p7.mts (lens + cast numbers).
- #309 (293) take 4: r18 swung 102 deg in 16 f to head height 2 m behind him (head filled the frame, 218 px/f), then lost him
  and the window showed only ground. Now ONE swing 272-301 (story.ts piece at S3.A): 79 deg round his right, rising to 2.6 m
  under the 2.8 m ceiling behind his right shoulder; one look s3Look() for the whole take: on him (pressLook) -> out through the
  window toward the pads (aim point 14 m out; one AT the window flipped as the lens flew through it) -> tilts up to B in yaw/pitch
  with the yaw held on the window's facing (B passes right over the lens at 306: tracking its direction spun the yaw). Exit knot
  305 levelled. camcheck 266-345 PASS, peak 199 px/f 283-287 (the turn from him to the pads), no snaps.
- #310 (433) S4 crane: pulls back 14 m and up 9 m (was 9 / 6.4), look 90 % of the way to the bundle: him at the bottom, the
  whole bundle in frame; a rise-first knot at 428. set.ts: the pad bundle's v2* materials are cloned once and glow warm
  (emissive 0.32 x ramp 424-436 -> 452-466) in take 6 only.
- #311 (457) the "line flicker" = the bunker roof seen edge-on: the old crane topped out over the bunker and came down through
  its roof height. The crane now rises on his other side (L -3) and comes down round the bunker's back corner (>= 1 m off its
  footprint), under the roof height 2 m clear of its side wall.
- #312 (546) london.ts: a War Office flagstaff (plinth, white pole, gilt finial, 4.8 x 2.4 m rippling Union Flag) over the
  portico, visible in take 21 only (set.ts staff.visible); cam21 look 1.4 m higher so it stays whole.
- #313 (616) war room: the door leaf was rotated INTO the wall (only a dark panel showed). Now a steel architrave, an open
  panelled steel door swung into the room, a lamp-lit corridor beyond (warm emissive walls); plank floor (weathered_planks);
  take 22 light = engine "interior" (warm shade instead of the outdoor violet).
- #314 (654) General A: mark GA_END 10.5/-2.6 -> 10.9/-2.75 (the lens's move onto Churchill left him off the edge), a tighter
  panic circle on his own side; panic wave = both arms out of phase, elbow + hand travelling, eased in from the run (popped).
- #315 (716) only A talks and only on his line B.SIR (617-665); after it both "nervous", mouths shut (swap in a blink).
- #316 (716) roof: on "But Churchill" (676) a descending arc over the street onto his front 3/4 (3.1 -> 2.0 m, 7 -> 4.2 m out,
  >= 1.3 m outside the x 15 balustrade) with a real zoom roofFov 52 -> 32, landing on a two-shot (Churchill left of centre,
  General B behind his right) by "roof"; the "relax" push starts from there (E7) with a 16 f blend.
- #317-#319 take 10 General B: side-on his body drew the plain profile (no pockets/strap/belt: "no detail" / "detail back")
  and the glass sat on the eye opposite his face. Now B10_FACE ~18 deg off the lens toward the dot (near front, full uniform
  detail), the glass in his own-side (design-right) hand at his screen-right eye, tube up-right into the sky. Gotcha: the 3D
  glass always draws up-right on an unmirrored card and up-left on a mirrored one; the arm only moves the hand.
- #320 (1383) "replan after the explainer": out/rocket/plan/PLAN_v4.md (1268-1668, all mine), nothing built; awaiting a yes.
- camcheck 266-1110: the only FAIL is the old S7 ride PAN 899-918 (137 px/f), untouched. Not run: handstrip, verifier.

## Round 20 — PLAN_v4 S9a + S9b built (1264-1378), user yes 2026-11-19; live only, every camera + staging MINE
Skill loaded (CORE, LESSONS, all memories/, REPEAT_ISSUES read). Backup: backup/rocket_r20_pre/. Scratch: out/rocket/r20/*.mts.
Checked in the live page (renderOut grids every 3 f, the browser pane hidden) + camcheck 1260-1400 PASS. No render, no verifier.
- moves.ts: DIVE {OUT 1293, TIP0 1316, TIP1 1354, WAKE 1352 ("screaming"), DROP 1322}; tip 62 deg over 1316-1354; the dome
  drops 60 -> 10 km by 1378 (then 10 -> 2 km to 1530, the old blockout's range); diveFU (F/U in sky axes); diveD = the distance
  flown (cruise 4 m/f -> 14 m/f in the dive; 36 strobed the clouds) for the treadmill cloud deck.
- cast.ts take 11: he fights it (hands clamp the mask, two sucks with caved cheeks, lids drop + snap open twice), on "out" the
  lids sink, eyes roll up, head drops over 6 f, hands float up; limp through the tip; on "screaming" he wakes (eyes pop, yell,
  cheek ripple, flapping goggle strap, mask torn, arms flung). gface gained [10] suck + [11] roll (props3d face3d). Goggles stay
  up to 1380. Vignette = a soft dark-ring fx card 1 m in front of the lens (1268-1312). His card gets `pull` 1.6 m from 1322-1340:
  the card is a world-upright billboard, so with the seat tipped the 3D seat back cut in front of him.
- set.ts: a rubber breathing bag on the sky ride's hose, flopping flat with the two sucks; the hose whips from 1344.
- sky.ts: the sky above the limb turns day-blue as he drops (smoothstep 55 -> 15 km); a 95-cloud deck (own white material)
  posed at C - diveD(f), none on his path, the lens path or the line between; he punches through ~1360, they stream past behind.
- story.ts cam11: A push onto his face (from the x-ray framing); B on "out" an eased pull back + up to his front-right (9 m,
  14 deg up), him against the Earth's limb, then a slow swing to his right side as the noses tip; C from 1326 the drop to a nearly
  frontal lens at his chest height past the nose tips (8.5 -> 6.5 m), him diving at the lens. 1400+ blends into the old S9c.
- Tried + rejected on my own frames: a 26 f ease-out pull (face -> 15 m in 4 f), a lens in front of the noses (bundle filled the
  frame, him a speck), a dive lens 13-19 m out (face ~3 %), lenses 2-4.5 m off his side (the seat back drew over him), a
  covers.ts grey matte (hard alpha-test edge + it masks the world ink).
- Open (not fixed): 1336-1346 the drop still smears (camcheck 128 px/f, motion blur + the sun's halo); in the dive he is ~12 % of
  the frame with his seat's black back behind him; "fields rushing past" is not in it (from below, only sky is behind him).
  Not run: handstrip, sound, verifier. 1378+ is still the Round 9 blockout (S9c next).

## Round 21 — notes #321-#338 (2026-11-19): 296-1668 re-planned (PLAN_v5) + rebuilt, live only
User: "from the London section till the end super bad ... replan the shots properly, comp, shots, camera everything ... run
verifier". Skill loaded; CORE, REPEAT_ISSUES, LESSONS (all), memories/ read. Backup: backup/rocket_r21_pre/. Plan:
out/rocket/plan/PLAN_v5.md (every camera mine). Checked in the live page (renderOut sheets every 2-4 f posted to
out/rocket/r21/ by a scratchpad receiver on 127.0.0.1:8799, no renders) + camcheck 260-1668.
- A (272-354): take 4 = one slow swing DOWN to a low lens behind his right shoulder, both rockets whole in the window (no
  fly-through); take 24 NEW: a ground lens 24 m from pad B craning up at 0.8 of B's climb, burst centred on "air", holds to
  "or", swing + distance-driven zoom onto A; S3.FARM 347 -> 354; cam5 rides the incoming rocket down (it lagged).
- C (426-486): crane straight up in front of him (6.3 m out, 3.7 m up), him lower middle; bundle glow removed (#322).
- E roof (618-826): burst-out across the roof -> three-shot -> on "But Churchill" a low push to his front-left -> on "roof" a
  crane up over the balustrade -> on "binoculars" a swoop down to waist-up front-right -> relax push (E7 15.75/1.85/-2.7).
  Churchill backHair = skin (#325 tan slab). Roof aerial mast + wire removed from london.ts (#332 streak).
- F: POV id 8 826-890 (twin cover to 896), lit from behind the lens (own sun), zoom to fov ~5.5, no LOX vapour in the POV;
  take 23 from 890; the exhaust plume glow scales with lens distance (a frame-filling blob at 928).
- G: General B centred (#333). H: x-ray 3.6 m out (#334), cam17/cam11 matched.
- I: dive lens rides at his right-front 3/4 with a creep; physics: float off the seat on the tip, wind blast (lean back,
  buffet jitter, squash), panic look-down; heat on the METAL (set.ts clones sec1/sec2 materials: purple->red->orange->
  yellow-white), nose halo cards gone; heat shot 12 m side view easing in; B.BLOW [1454,1466]; shaped fireball (9 orange
  puffs + core + black smoke + debris, 7 m flash 2 f, no wash); back-off to ~25 m.
- J: tumble lens 7.5 m ahead on his roll pivot (rollFall moved to moves.ts); farm ride 6.9 m beside him, brakes 1582-1602
  to 3.6 m over the field, look 10x on his 5 f mean (no pop at the face-plant); ground lens with the FARMER (cast 12: holds a
  cabbage, startle on impact, eyes slide, bites it) in the right foreground, Hitler legs-up behind; pull back + zoom onto
  London's skyline.
- camcheck 260-1668: only FAIL = PAN 895-921 (take 23's ride up the ramp, unchanged since r17).
- Gotchas: a python patch that searches "]);" for a take's end hits a nested "]);" inside a piece first (search "\n]);");
  a lens 6 m off a 50-V-2 bundle's side sits ~2 m from the outer rockets (they fill the frame): keep >= 10 m off its axis.
- Verifier round 1 (Opus high, 11 every-4th sheets): fixed after it: over-shoulder look 38 % on him, push-in on B, S4 crane
  5 m / 2.8 m one side, roof landing [15.5, 1.85, -4.3] (A + B either side of him), POV iris + zoom earlier, x-ray push,
  take-10 cupola (#332 was a cupola column 13 cm off the lens, not the mast; found by ray-picking with a temporary hook,
  removed), take 23 ends 922 -> take 9 opens on the dot with a star glint (the tail exhaust filled the let-go lens),
  bigger dive physics (60 cm float, arms up, lean back 14 deg + buffet), heat shot at his front 3/4, blast ~11 m,
  tumble/fall lenses 4.7-5.2 m aimed 10x along the ray at his BODY CENTRE (the feet pivot let his head swing out),
  Churchill's temple tufts grey, balloon tethers hazy + NOINK.
- Verifier round 2 (last): remaining claims taken as real + fixed: S4 drift, roof hold 700-720 + overlap, heat head crop,
  him tiny in tumble/blast. Left: 320-336 B climbs against plain sky (a push only), the farmer enters by the camera's
  descent at ~1616 (not a spawn), take 10's old glide to Churchill (1088-1100) + the gaze flight into the sky (1160-1176,
  user-asked in r18), General B's glass now at his screen-left eye (the card mirrors from the new lens).
- camcheck 260-1668: only FAIL = PAN 895-921 (take 23's ride, unchanged since r17). All 18 notes marked fixed. Not done:
  render, handstrip, sound (B.BLOW moved 1445 -> 1454 and takes re-timed: re-run the SFX before any render).

## Round 22 — notes #339-#346 (2026-11-19), live only (skill loaded; CORE, LESSONS, all memories/, REPEAT_ISSUES read)
Backup: backup/rocket_r22_pre/. Checked in the live page (renderOut sheets posted to out/rocket/r22/ by the scratchpad receiver
on 127.0.0.1:8799, no renders). camcheck 0-1667 PASS.
- #339 (231 "weird grids"): city.ts span wires + both trolley wires removed (the low street lens drew them as a grid); poles stay.
- #340 (359 the dissolve onto the other rocket, = #291 again): r21 had brought back the swing + zoom onto A and a farm open that
  rode A down. Back to r17b: S3.FARM 347, take 24 holds on the burst (no swing/zoom), take 5 opens on the farmers, the rocket
  slams in from the top on "farms".
- #341 #342 #343: take 23 merged into take 8 (ONE take 826-922; the 8->23 dissolve inside one place ghosted at 886, and the far
  fov-5.5 POV through the pines read as blurry green slabs). Binocular iris only 824-847 (covers.ts), opening out to full
  frame; front-right close for goggles + mask; 860-914 a crane up and over him to above-behind (a front lens gets passed when it
  lets go = the 916 snap), riding up the ramp with him, then it coasts on at the let-go speed while he pulls away to the star
  (star fx moved into stage 8). Looks carried 400 m out (farLook) in every piece; TL wrapper in story.ts zeroes the engine
  motion blur 880-931 (it read his own 10 m/f travel as a pan and smeared 903-920). DOF off on take 8.
- #344 (1031 spyglass): props3d "bottle": the tube now runs from his eye on the hand's side TOWARD the gripping hand, pitched up
  and turned away (yaw 0.62, pitch -0.72); eyepiece on that eye; poses.ts scopeArm grip on the barrel ~40 % along.
- #345 (1435): heat shot ~20 m off the bundle's side (whole bundle + heating noses + him on top), the look stays on him during the
  pull-out, the blow-up lens carries on out from there (no push back in).
- #346 (1489): DOF off on take 11; sky.ts ground shader: farmland patchwork (warped ~320 m fields, split cells, crop stripes,
  hedgerows, woods), faded out with distance.
- Not done: no verifier round this time, no render, handstrip not run; sound must be re-run before any render (take 23 gone,
  FARM 354 -> 347). Judge left in camcheck: the crane-over 889-895 148 px/f, the let-go 916-922 130 px/f. 920-922 still shows the
  bundle tail-on as a spiky drum before the dissolve to the star.

## Round 23 — notes #347-#349 (2026-11-19), take 8 only, live only (skill loaded; CORE, LESSONS, memories/, REPEAT_ISSUES read)
Backup: backup/rocket_r23_pre/ (story.ts, cast.ts). Checked in the live page (renderOut sheets posted to out/rocket/r22/r23_*.jpg by
the receiver on 127.0.0.1:8799). camcheck 826-1006 PASS.
- #347 (881 "strap bugs"): above ~25 deg world.ts leans his card back about its feet, so a high front lens put his head behind the
  seat's 3D shoulder straps + head plate. cast.ts `leanPull`: the card is pulled toward the lens by the lean's head shift
  (3 HH sin(lean) + .25 m), only while the lens is in front of him (from behind the seat back must stay in front).
- #348 (904 "zoom out ... show he went up"): the crane now ends at his rear right (CR8 901 [5.2, 3.2, -1.0], 914 [7.6, 4.2, -1.6]),
  then a straight dolly back along that line of sight (x6 by 920, slow creep after), the look on him: the whole bundle + him on
  top in frame as it fires (904-912), then it climbs away over the forest. A first try swung round him while backing off (281 px/f).
- #349 (924 "a single sequence where he becomes a star dot"): take 8 runs 826-946 (one camera), the star ramps in 924-932 at take
  9's size (0.05 d), so "tiny dot" (930-937) is the star in take 8. The join to the sky take is dot on dot at 942-950 (same
  screen spot); take 9 starts 946 (its key was already written for 946). Motion-blur-off window extended to 950.
- Opus HIGH verifier round 1 (sheets r23_c/d): #347-#349 FIXED; fixed after it: HIGH seat back over his face 884-890 (leanPull front
  window widened to -0.45..0.05), MED no flame on "shoots" + bundle cut at 910 (dolly x7 from 893), MED the sky trail's far end read as a
  white streak beside the star in the join (sky.ts: trail hidden till 950, then grows uniformly out of the plume; a y-only squash left a
  ring). Left: LOW star dims mid-dissolve, LOW olive/dark colours 878-900 (look note -> Blender). Checked after: r23_e/f sheets.
- Not done: no render, no 2nd verifier round; sound must be re-run (8/9 join moved 922 -> 946). camcheck 826-1006 PASS, judge:
  the dolly 907-916 132 px/f. All three notes marked fixed.

## Session 7 (pipeline v2 verify, 2026-11-20): verify the whole film, fix what doesn't align (user allowed fixes)
Backup: out/rocket/v2verify/before/ (story.ts, cast.ts, moves.ts). Frames: out/rocket/v2verify/ (sheets A/B/C, PROBLEMS.jpg,
LIST.md sent to the user). One cartoon-verifier pass on handed frames (it cannot open the live page) + my own look.
- FIX 1 (#256 #281, open since r16; verifier 2-3): take 10 end. The swing round Churchill now starts on "and says" (1130), 40 f to
  his right 3/4 profile (az 110, 3 m, lens rising to 2.9 m: the fly-out clears the chimney stacks on his line of sight); the look
  tilts up off him first, then yaws onto his line of sight (pitch 1160-1182, yaw 1163-1184; a straight blend swept the roof hut);
  the lens eases out along the gaze from rest (gazeP, 1168-1200). The dot glow grows 2.2 -> 9.2 m (cast.ts, 1160-1178) so the
  star reads at the centre; take 17 opens with the bundle a dot at the centre (D 220 m, was 70: dot on dot), flies in to him.
  camcheck: talker swing 597 -> <= 102 px/f; left JUDGE 264 px/f 1165-1169 on the rooftops passing under the tilt.
- FIX 2 (verifier (a)): 2 > 20 is a straight cut at S2.GROUND (story.ts CUT_AT wraps TL.layersAt + TL.XFADE). Camera unchanged.
- Tried and reverted: take 4 ending at -129 instead of -151 (verifier 4, LESSONS black disc): it lost him off the frame and
  the window showed no rockets. Back to the approved r21 swing; the black back of his head needs an engine back-of-head drawing.
- Left for the user: 17>18 / 18>11 x-ray fades (18>11 ghosts his head + arms at 1268), Hitler a speck 1400-1469 (#345 asked for it),
  takes < 1.5 s (VO pace), face-plant small 1600, rocket A as a trunk 367-384, bowler brim over the eyes.
- User "Lock them": relocked shots 2, 20, 7, 10, 17 (snapshot backup v2verify/locks.snap.before_relock.json); bugcheck PASS, all locks hold.

## Round 24 — x-ray fades (2026-11-20, user: "fix first" = the x-ray fades + take 4's black back of the head), live only
Backup: out/rocket/xray_fix/before/ (story.ts, cast.ts, locks.json, locks.snap.json). Skill loaded; CORE, LESSONS, memories/, REPEAT_ISSUES read.
- Cause (18 > 11 ghost at 1268): two lenses in one dissolve. cam18's "real push" had moved it 0.58 m nearer than cam11's start
  (cam11 still began on r21's old 0.0048 m/f creep), and the two layers drew different arms (11 grips the mask from 1263).
  17 > 18 had a smaller mismatch (cam17 still landing until 1224, a different face/tilt on 17).
- Fix: story.ts `xrayCam` = cam18's push + cam11's push to his face (k from 1266), used by 18 and as cam11's first piece;
  cam18 = cam17 until 1224 (17 untouched, it is locked). cast.ts 18: Hitler drawn exactly as 17 draws him through 1218-1226
  (eased to 18's lids/drift/tilt by 1238), eased into 11's head tilt + eye drift 1250-1264, and from 1264 drawn by STAGE[11]
  itself. Both dissolves now fade only the x-ray tint + the lungs/air dots. Lens diff 18 vs 11: 0 every frame 1262-1274;
  17 vs 18: 0 to 1224, 0.8-1.8 cm at 1225-1226 (17 at alpha < .1).
- Checks: tsc clean; camcheck 1170-1340 PASS (JUDGE lines are take 10/17, untouched); bugcheck: no CLIP/SUNK/FLOAT, lock
  n335-n346 (shot 11) BROKEN 1269-1289 = camera moved <= 5 cm (back on the old path by "out" 1293). NOT relocked: needs the
  user's yes (`node scripts/bugcheck.mjs rocket --relock ...`). Live page grids 1216-1230 + 1264-1272: one head, one pair of arms.
- Take 4 black back of the head (288-303, HCAP under the visor cap): o.face back view fills the whole back of the skull with
  backHair #3a2a22 down to the nape (toon.ts latOf0 at kb=1), in shade = a black disc, and the near ear (helix + hole) on it
  reads as an eye. Needs an engine change (opt-in nape line): asked the user first (two-account rule). Not done.
- Sound: unchanged timing (no re-time this round).
- Round 24b (user: "Engine is free, go"): take 4 back of the head. Engine toon.ts (opt-in + one general detail):
  `Outfit.nape` (deg latitude, opt-in): the back hair stops there (Math.max on latOf), so a short back-and-sides under a cap
  leaves a skin nape. rocket HCAP `nape: 6`. Ears: the near ear's helix curl + hole thin away over 94-106 deg and, past it,
  the ear is drawn as a filled shape with a "C" rim toward the skull (a closed ink ring read as a "0" / an eye from behind).
  The ear change is opt-in too (only heads with `nape`): ungated it changed the baseline turn sheet up to 0.43 % (engine_check r24). Live page 280-302: a dark hair band
  under the cap, skin nape, a "C" ear. Every-frame strip 283-290: smooth except a PRE-EXISTING pop at 284 > 285: the visor cap
  top + hair flip from shaded (purple) to lit (green) where the card switches to its back view (light side flips); not touched
  (not asked), reported to the user.
- Round 24c (user: "yes fix the pop", show it live in VideoHub, keep the projects separated): the 284 > 285 pop was NOT the
  back-view light. Card key dump (scratchpad key4b.mts, stubbed document): only `turn` moves (104.4 -> 108.8 deg), crossing toon.ts
  faceOn (aT < 106): the "evil" face paints a dark band (rgba .62/.3) over the head clip from the crown to under the eyes, i.e. over
  his hair + cap, and it vanished in one frame with the face. Engine toon.ts: the band fades with kEv = clamp((106 - aT) / 26)
  (full below 80 deg = identical colour, so front-on evil faces are unchanged). Live strip 278-288: smooth.
- VideoHub: cartoon-short's own project (id cfddc7c7d52b, live/rocket.html) = the V-2 ride; title updated (it still said "HOOK
  rework r1"). gta-heist keeps its own project in ../VideoHub/films/gta-heist (untouched). Opened with hub_live, no render.
- Remotion temp (user asked why it is full): out/remotion-tmp holds 39 webpack bundles x ~1.5 GB (~58 GB: every Remotion bundle
  copies public/, nothing deletes them; engine_check makes 3 per run, today's 3 runs = 9 bundles) + 1,234 chrome profiles (2-7 MB).
  E: 85 GB free. Nothing deleted (needs the user's yes; housekeeping rule = move to (Bili PC)/_delete_me_<date>).
- Round 24d (user screenshot of General B half inside the roof hut's open door, frame 636: "i thought such clippings were fixed?"):
  Session 7's bugcheck rerouted only A (aOut + detour) after A's door hit; B kept genAt's straight line HATCH_B -> GB_END, which runs
  ALONG the open plank leaf (hinge 8.2/1.46, rotateY -1.8, to 8.43/0.49): his card crossed the leaf 630-643. The morning bugcheck
  listed it as a JUDGE line ("634-636 genB TOUCH rkLondon 0 cm deep") and nobody looked at it: a judge line is a real finding.
  Fix (cast.ts): aOut -> genOut(w): B leaves through the doorway's west half, behind the leaf to past its free end, then bends to
  his mark (knots 7.62/1.4, 7.75/-0.05, 8.7/-1.35), detour() with his fat radius (radiusOf + 0.12); A's route + radius unchanged.
  Camera unchanged. bugcheck 600-719: CLIP/SUNK/FLOAT/TOUCH none; lock n277...n331 (shot 7) BROKEN 630-643 = genB moved <= 0.30 m
  (the fix; needs the user's relock yes). camcheck 600-720 PASS. Live 634-637: he is hidden behind the leaf, steps out past its
  edge at 636 (one frame half-occluded at run speed = real occlusion, no intersection).
- Round 24e (user: "Yes, relock both"): relocked shot 7 (n277...n331) + shot 11 (n335-n338, n345, n346) with
  `bugcheck --relock` (snapshot backup out/rocket/xray_fix/locks.snap.before_relock_r24.json). Full-film bugcheck after: CLIP/SUNK/
  FLOAT none, 86 locks all hold, PASS. Every JUDGE line read: TOUCH fireworks 47-134 (the hook gag, intended), seat 1322-1333 (he
  sits in it), RIDE pilot in bomber 131-152 (intended), TWITCH 1376-1400 (the dive flailing, intended), HAND 284-285 (resting hand
  behind the desk front as the lens swings: occlusion) and 971-975 (hand on the handlebar): looked at in the live page, no clip.

## Blender pass — look stills (2026-11-20, user: "V2 video is approved, now the blender pipeline ... show me stills from each scene first")
- Pipeline = heist still pipeline ported: src/videos/rocket/export_bl.ts (+ live/rocket_export.html, out/rocket/blender/rexport.mjs)
  -> out/rocket/blender/x/ (set GLB, bl json, cards, ref png, + NEW: sky_<f>.png = the engine sky / stratosphere dome shader as a
  Blender equirect, paint_*.png = the engine painted HD set, additive plume meshes exported as ~ADD). Blender: rk_still.py (+ rk_props.py,
  rk_run.py headless, never the user's open Blender), rk_finish.py (display-space sat world 1.15 / cards 1.3 through Blender's
  character mask + Ghost finish), rk_sheet.py, rk_prep.py (stylize_tex). Frames: one per take + 1445 heat + 1470 blow-up.
- Lessons: a HueSat in Blender's compositor runs on scene-linear light (1.15 took a brown helmet from S .62 to .89 = red-orange): do
  saturation in display space. Painted steel as metallic 1 under a roof mirrors black (desk). Shaded areas crushed until a shadowless
  ambient fill (set only, light-linked) stood in for the engine hemisphere. glTF imports keep the engine emissive: never zero it blindly
  (the dive heat vanished). Emission above ~1 bleaches saturated orange to pink-white under AgX. 5.3 File Output node defaults to
  multilayer EXR (set format.media_type IMAGE first). Bash heredoc patches broke on quoting again: patch files in the scratchpad.
- r4 (user: "claytype", "realistic fire/smoke", "heat still bad", "everything looks cold", keep trees/foliage): see blender/SURFACES.md r4.
- r6 (user on r5: background empty, use the foliage from the "textures and Models" folder, lighting must come from TODAY's refs
  21 Sniper + 22 Train Sand (not three.js), beams must not shine, chairs/tables look lego, textures too big, fire/smoke realistic,
  "you missed core blender rules we learnt today"; then "fix me 1 still and send"). Rules I broke: CORE §6 "Day sky stays the photo
  HDRI" (I used the engine sky shader), "the user's PBR texture sets are the surface colour" (I swapped to paint / procedural),
  light not from the refs. ONE still fixed: take 22 war room f590 -> blender/ROCKET_BL_r6_warroom_f590.png. rk_warroom.py: map
  table / wireless desk / side desks / five chairs rebuilt (board tops with gaps, aprons, lathe-turned legs with ring grooves,
  stretchers, spindle backs) at london2.ts room spots, engine box batches hidden; ref 21 cabin light (warm ~3200 K practical
  pools, cool window rim, dark warm room, no sun/sky/three.js preset); beams/jambs matte; floor boards 11 cm (TEX_SCALE) +
  desaturated. Open: bright wedge on the top-right beam corner, p10 0.047 (refs >= .105). NOT done yet: other scenes, photo HDRI
  day sky, foliage from the textures folder, realistic fire/smoke pass beyond the volumes, procedural ground (now against CORE).
- r7 war room (user on r6: "still looking clayish ... the room still doesnt match the bar"): side by side with ref 21's cabin the clay
  read = smooth wall/floor planes, a floor that was a texture grid, box phones, no air. rk_warroom2.py: floor = 506 real boards
  (14 cm, 5 mm gaps, staggered, per-board tone) in the user's wood_floor_2k; walls = plastered_wall_2k, dado =
  distressed_painted_planks_2k (box-projected, real scale, CORE §6 "the user's PBR sets are the surface colour"); red girders =
  matte red over metal_plate_02 relief + 4000 rivets; the three box phones -> the user's landline_phone model; desk_set books; a
  thin warm room haze (density 0.0035: 0.035 washed the frame white). Sent blender/ROCKET_BL_r7_warroom_f590.png. Open: walls +
  ceiling still plain planes (period-correct plaster, but less form than the ref's logs), room still sparser than the ref.
- r8/r9 other scenes (user: "Move to other scenes"). Applied: the user's sky_09 skybox as the day world (CORE §6 day sky = HDRI;
  sun-azimuth matched; rk_scene.day_sky), exposure / fill re-tuned for it (luma .20 -> .29-.41, gate PASS on the 4 test frames);
  ground + cabbages back to their own (stylized Poly Haven / painted) textures with pebble / clod scatter kept (my procedural soil +
  flat-green cabbages broke CORE §6); farm + London refTree batches -> the user's StarterNaturePack F1_Tree1-4 (172 on the farm,
  trunk islands clustered per tree, kit bark + tinted leaf maps); camp/launch pines kept (Peenemünde), bark re-skinned with kit Bark1;
  far city (rkFarCity ~600 instanced boxes) -> real houses (rk_city.py: plinth, framed windows per floor, cornice, gable roof with
  eaves, chimney; user plastered_wall tinted to city.ts palette, painted roof tiles); countryside to the horizon (far_land) and the
  city ground plane turned into patchwork fields beyond the house ring (rk_scene.city_ground). Debug lesson: the aerial's "purple
  band" was rkCityGround (a 1600 m flat plane), NOT clouds or smoke: found by painting candidate keys magenta (RK_PLAIN env) after
  three blind fixes. Gotcha: removing ~20k objects between frames takes ~8 min (rk_still's clean): the film pass needs a fresh
  process per chunk anyway.
- r10 (2026-11-20, user on r9: "some textures are not good, that machine needs rebuilt because that looks like a toy box, add a river
  on that grey area, that blue explainer scene has wrong lighting and wrong glow at wrong place, i need real fireballs and kind of
  decent looking fire animations and sparkles, london roof grey ... looking reflective ... plasticity", then the whole film on the GPU).
  Crops mapped by pick.py (scratchpad ray-pick of screen points): toy box = take 4 console (rkDesk), "brick" f545 = rkRusticated
  (rock photo read as red striped brick), planks f880 = rkLanding (painted tile read as a square grid), grey band f175 = rkCityGround
  inside the 405 m ring (440-760 m out), roof = rkLead (normal map 1.5 x spec .35 = glossy mottle).
  New files: rk_console.py (console rebuilt mid-poly per blender-hardsurface-modeling: cabinet + kick plinth, framed doors with
  handles / louvres / screws, side cheeks, riveted slanted panel, 3 gauges with printed dials (rk_dialtex.py -> tex/), toggles + labels,
  lamp bezels, FEUERLEITSTAND plaques, field telephone; the engine's button, lamps, mug, cable kept, collar = hazard stripes),
  rk_r10.py (rusticated Portland stone, landing boards across the walkway, river ribbon + embankments + grass banks, lead patina),
  rk_fire.py (4D-noise fireball volumes that evolve with the frame + soot shell + one point light per cluster, ballistic spark streaks,
  spark cards as streaks, flame meshes = blackbody flicker shader). x-ray (take 18): hose glow x0.18 / air dots x0.35, lungs card
  self-lit 0.9, exposure +0.5 + fill 0.9. Every per-card seed is zlib.crc32 of the key (hash() changed per process = film flicker).
  r10b: user mid-round: "those bright glares on his face i dont want it on that xray scene" -> take 18 hoseGlow card dropped, air
  dots capped at 0.9 (under the bloom threshold, no halo); exposure +0.75 / fill 1.2 (fin luma .21 vs three.js-with-CSS .15,
  bundle .17 vs .19). The helmet's white shine is card art (three.js has it): left as is.
  Sheets: blender/ROCKET_BL_r10_fixes.jpg (9 notes r9|r10), ROCKET_BL_r10_scenes.jpg, ROCKET_BL_r10_vs3js.jpg (r10c_fin).
  look_check: 44 flags on 20 = the same count as r9 (no new fails; f288 a bit darker with the darker console steel).
  Film sizing (100 %, 40 spp, GPU): f245 city+fire 68 s render / 157 s wall, f1470 blow-up volumes 620 s, f590 room 20 s / 54 s,
  f975 sky 8 s / 14 s. Per-frame set GLBs are ~200 MB (1668 f = ~330 GB, E: has 138 GB free) -> the film must stream: export a
  chunk, render, delete. Rough whole-film estimate ~30-35 h, ~10 h of it the ~60 blow-up frames. Not started: waiting on the user.
  r10c x-ray (user: "background is super shiny and the character main hero is dark and the visual color hierarchy is bad ... forget
  the 3js lighting just fix it and do better"): take 18 graded for the story. Render: key 3.2 / rim 1.6 on the cards, sky to camera
  x0.45 + world fill down, every set material matte (rough .92, spec .1, no metal/coat), lungs card on pass index 2 (l<f>mask.png).
  rk_finish x-ray grade: the CSS tint everywhere, then world = 0.8 sat x0.95 + navy floor, hero = gamma 0.62 (helmet reads), lungs keep
  their own pink. No glow card on his face (hose glow off, air dots only below the lungs' top). Measured f1245: hero luma .42 vs world
  .13 (was the hero darker than the shiny horizon). Still: blender/r10f_fin/f1245.png.
  r10d (user: "no need to go that heavy on fires as well simple is enough"): fireball = 1 volume, no soot shell, volume step 3, no volume
  bounce: f1470 at 100 % 40 spp 620 s -> 111 s.
  r10e (user picked the Unity Labs CC0 explosions; downloaded with their yes: Explosion02HD + Explosion01 sequence-tga zips, 38 MB, into
  textures and Models/_dl_unity_explosions/, extracted ex02hd/ (800 px x 100) + ex01/ (400 px x 100)): the blow-up (F 1454-1519) skips the
  bo*/bcore puffs and plays ex02hd on one lens-facing 26 m card at their centre, 1.5 sequence frames per film frame, + the fire light and
  sparks. f1470: 18 s. Checked on f1470 only (other blow-up frames have no export yet). Bomb hits keep the simple volume fire.
  r10f (user: "can you do like 2 explosions since there are many rockets"): two blasts pinned in world space (sky place = fixed
  translation): the bundle's middle (bcore, ex02hd, 26 m) + 6 m out along bo5's ring direction (ex01, 20 m, 4 f later), each with its
  fire light + sparks for 40 f; card emission 0.85. f1470: 16 s. Still blender/ROCKET_BL_r10f_2explosions_f1470.png (one frame only).
  r10g (user: ready-made smoke + fire to cut render time; yes to Unity Labs CC0 FireBall01 9.9 MB / Flame02 22.2 MB / WispySmoke01
  17.6 MB -> textures and Models/_dl_unity_explosions/fb01, fl02, ws01): every smoke puff (< 60 m) = a lens-facing WispySmoke loop card
  tinted x2.6 from the engine puff colour (steam stays white, black smoke black), lit; fire puffs + fire glows = FireBall01 loop cards
  (alpha from brightness) + the cluster light + sparks; rkFlame (additive engine window flames) hidden -> upright Flame02 cards.
  Loops start per key (crc32) so neighbours never flicker in step. f245 at 50 %: 42 s -> 17 s; farm 4-5 s.
  r10h (user, phone screenshot of f245: "you generated some 3d clouds remove those and maybe just add fire on roofs"): the grey low-poly
  balls = r9's cloud spheres whose material line had been commented out by mistake; the engine's unkeyed cloud cards are now dropped
  (the painted sky has the clouds). roof_fires(): burning-street frames (engine window flames present) set FireBall01 blazes (5-7 m,
  emission 0.6) on ridge spots the lens sees (in frame + clear line of sight 2.5 m up), dark WispySmoke over each, one warm light.
  r10m (user: "on the bombing sections as well we can use that explosion ... the characters running explosion behind ... replaced
  too"): blender/bombs.json = s2.ts BOMBS (66 hits, f238-272, ground point + size) dumped once; bomb_blasts() plays a Unity explosion
  per hit from its own hit frame (sequence frame 13 on: the first frames are a small grey puff), ex02hd / ex01 alternating, mirrored
  every other pair, 15 m x bomb size (x0.8 in the street take 20), a warm light for 26 f; the engine's flash*/fb* glows are skipped.
  Smoke cards: tint floor 0.1 + alpha <= 0.8 (black smoke read as hard blots); round edge fade on smoke / fire / explosion cards
  (frames that touch their image edge showed straight cut-offs). rk_still/rk_finish read per-frame files from RK_X (default x/), the
  painted set from x/ (PX) = ready for film chunks. Test exports xt/ (f250, 258, 266). Sheet blender/ROCKET_BL_r10m_bombing.jpg.
  All 20 stills (r10L) after the card swap: 3.5-17 s each at 50 %.
- FILM r1 (2026-11-21 00:41, user: "start the full film now of blender and tell me the estimate time"): blender/film.sh = chunks of
  24 frames: rexport -> fx/, one fresh Blender per frame (100 %, 40 spp), 2 at once, rk_finish -> film_r1/fin, raw + masks kept in
  film_r1/raw, the chunk's exports deleted; the next chunk exports while this one renders. A second pass (1 Blender) redoes missing
  frames. Resume = run it again; clean stop = touch blender/film_r1/STOP. Gate: color_lint PASS (14 scripts); look_check FAIL (43
  flags on the 20 r10L stills, same level as r9/r10; user started the film anyway). First chunk: camp 13 s / frame, 0 errors, f12
  looked at. Estimate 10-12 h (city f~110-270 = the test of two Blenders on the 8 GB GPU). No mp4 join / audio yet.
  FILM r1 STOPPED 2026-11-21 01:03 by the user ("stop it its risky": the GPU went 0 % <-> 100 %, 65 <-> 78 C, every ~27 s, because
  each frame is a fresh Blender). 82 of 1668 frames in film_r1/fin (f0-81), 0 errors. Not to be restarted as stills without the
  user's yes. Cause: the film half (export_full.ts + rk_core.py, the Bell / heist replay) was never ported for this short; rule
  added to blender-cartoon-look §8.
- r11 PLAN (2026-11-21, user after stopping the stills film: "port the world at once and check and do the lighting according to
  the references not the 3js ... in the hook scene the world is too generic and that was your job to fix it so do it").
  1. FILM core: a builder agent ports heist export_full.ts + hb_core.py -> src/videos/rocket/export_full.ts, blender/rk_core.py,
     rk_corerun.py, rk_film.sh; proof = the 20 r10L frames core vs still + 3 six-frame runs + a dissolve frame. Found while briefing:
     the still pipeline's pebble scatter is lens-relative (210 on f4, 241 on f5 = it would have popped in the stills film).
  2. LIGHT from the refs (sheets blender/refstudy/_all_refs.jpg vs _ours_r10L.jpg). Measured on the 20 stills: the engine sun
     (sunW) sits 25-40 deg up and 40-127 deg off the lens (f175 -127, f505 -104, sky takes 100-114 = side / back light), so the
     subject side and the ground go dark (luma .16-.18 on f288 / f420 / f975 / f1200, p10 .03-.06). Refs (Cart, Railroads, Train
     Sand, Grave Bell day): sun ~50 deg up from the lens side (front three-quarter), ground the brightest big surface, violet-blue
     shade never black, whole-frame luma .40-.55. Plan: one world-fixed sun per take, 50 deg up, 35-45 deg off the lens-back
     direction of the take's main camera (same side as the engine sun), sky fill ~35-40 % of the key; roofed sets (console, pad
     under the net, seat) + the stratosphere get a real fill so p10 >= .12; war room (ref 21) + x-ray (r10c) stay.
  3. HOOK camp (sheet blender/refstudy/_hook_now.jpg, f0-81 of the stopped film): the lens sees an empty dark mud plane, one row
     of identical tents, pines, a tower; camp.ts's trucks / kitchen / MG post are out of frame. Plan (Blender, camp place only,
     placed from the film export's camera + card paths so nothing blocks the action): pale sand-gravel square with ruts,
     duckboards, kerb stones, needle litter; a V-2 on its launch table between the pines; the user's Tiger I (Ghost gb_130 look),
     Panzer II, Kar98k rifle stacks, MG42 on sandbags, panzerfaust crates, fuel drums + jerrycans, varied tents with ropes.
- FILM core (2026-11-21, r11 plan item 1; the world loads once per chunk, no fresh Blender per frame).
  Built: src/videos/rocket/export_full.ts + live/rocket_export_full.html (port of heist/export_full.ts with export_bl.ts's rules:
  ~ADD meshes, rk tags in the object names, card kinds + fx key, placeOf as take, sunW, css, skyKind), blender/rk_core.py
  (build(a, b) + render(a, b, outdir, pct, spp, only)), rk_corerun.py (headless chunk runner), rk_film.sh (whole film, chunks of 150
  records, one Blender at a time through render_lock, resumable, <outdir>/STOP), rk_finish.py --film (two layers of a dissolve
  graded apart, blended by the engine alpha, finished once), rk_cmp.py (still | core sheet + diff), core_t1.sh (the proof run).
  ONE look: rk_core.py has no look value. rk_still.py got section markers ('# @@ ctx / matapply / decals / camera / lights / console /
  warroom / cards / charkey / feet / dof / trees / scatter / rset / comp'); the core exec()s those sections per record over the union
  set, so a light / material / card change in rk_still.py is the film's too (a new place builder = one more run("<section>") in
  rk_core.prepare). Still check after the edit: f50 through rk_run.py = the approved raw, max 1 level off.
  Export: bash scripts/render_lock.sh node out/rocket/blender/rexport.mjs out/rocket/blender/full full -> blender/full/ 2.3 GB
  (6 set_<place>.glb 1.19 GB, recs.ndjson 157 MB for 1796 records = 1668 frames + 128 second dissolve layers, 3819 card webp
  128 MB, 201 sky png 867 MB), ~7 min (pass 1 2 m 50 s, GLBs 30 s, pass 2 3 m 25 s).
  Stable in the film (what rk_still decides per frame): pebbles / clods = rk_props.scatter_world (fixed 16 cm world grid, a cell
  counts when some lens of the place has it in the still's fan, density of the closest such lens; camp 2504, launch 3723, farm
  464); place builds (console, war room, kit trees + pine bark, 3576 far houses, far land, river) once per place per chunk over
  every object the place ever shows, from the place's approved-still lens (camp 50, city 175, launch 288, farm 375, london 700);
  roof fires = the spots the f245 still picks (the core poses f245 first and keeps them: 2 roofs, 3 blazes); flame cards keyed by
  the flame's origin (the engine flutters its scale); fx cards carry a tracked id (keys repeat: dust10 x3), so loops + spark seeds
  stay on their card; sparks fly by the fire's real age (rk_fire.FIRE_AGE); x-ray matte + dive heat are safe because every set
  material is re-made from the imported original each record (+ the engine's colour / emissive deltas) before upgrade().
  Stratosphere sky: the dome depends on the lens altitude only, so a 4096x2048 PNG is written only when the altitude moved the
  picture > 0.35 px: 201 files for 442 sky records (1 file for takes 9 / 17 / 18 + the top of 11, one per frame through the dive).
  Proof (50 %, 64 spp, blender/core_t1 -> core_t1_fin, sheet ROCKET_BL_core_vs_still.jpg, runs ROCKET_BL_core_runs.jpg), mean
  8-bit difference core vs r10L_fin: f50 2.0, f175 0.1, f245 17.3, f288 0.5, f330 0.2, f375 1.4, f420 1.1, f505 1.6, f545 0.0,
  f590 0.2, f700 0.2, f880 0.5, f975 0.3, f1090 0.2, f1200 0.2, f1245 0.2, f1400 0.6, f1445 0.3, f1470 2.3, f1600 1.7.
  Why they differ: (1) r10L f245 + f1470 are OLDER than the look code (rendered 00:02 / 00:09, r10m bomb explosions + edge fades
  came at 00:30): against a still made today (core_chk_fin) f245 = 0.4, f1470 = 1.7; (2) pebbles / clods sit elsewhere (f50, f375,
  f420, f1600); (3) the character DRAWINGS: export_bl.ts poses a frame cold, and on a World's first update the engine has no sun
  yet for the card art (act.ts findSun: ROOTS is filled when the first card is made), so every approved still drew its cards with
  the default sun; the film export poses twice and gets the shot's sun = what the three.js film shows (cap gloss streak + shade
  side differ, f50 the clearest); (4) sparks by real age (f505, f1470); (5) flame / smoke / fire loop phases where an id changed.
  Temporal: camp 40-45 (the same pebbles every frame), street 245-250 (blasts advance 1.5 seq frames a frame, roof blazes stay,
  feet 26 26 26 24 26 26), blow-up 1468-1473 (explosion cards advance, sparks move); dissolves f131 (camp > city) + f1224
  (take 17 > x-ray 18: the matte stays on its own layer).
  Seconds per frame, replay (apply + render) vs still pipeline (r10L.log, build + render, + ~3 s process start): camp 5.8 vs 10.8,
  city 23 vs 93-105, launch 8-11 vs 36-52, farm 5-7 vs 15.5, london 5-7 vs 19-22, war room 8.3 vs 40.5, sky 3.5-4.3 vs 8.9.
  Once per chunk: set import 7-60 s (launch 36, launch + farm 59), place builds camp 1, launch 3, farm 3-5, london 3-5, room 18,
  city 72-87 (the 21k far-house objects).
  Lessons: one GLB for the whole film came back EMPTY from the browser (no error) -> one file per place, and a chunk imports only
  its places. In a 20k-object file every bpy.data.*.remove() walks the whole file (30 s a record: use bpy.data.batch_remove), every
  hide_render / hide_viewport write resyncs the view layer (0.6 ms each, 25 s a place: foreach_set + one real write), and
  scene.ray_cast walks every object (8 ms a ray: ray-cast the ground meshes themselves). grep piped to a file needs
  --line-buffered or the log stays empty until the chunk ends.
  Found, not changed (look code, one frame to the next): the dive heat pops on where a section's heat passes 0.02 (heat_keep
  starts at strength 0.22), a non-person card jumps from emission 0.05 to 0.55 at 150 m from the lens, glow / puff cards ignore
  the engine's opacity (they cut off instead of fading). Not ported: whip / motion blur + kick jolt (in recs, not in the still
  look), mp4 join. Not run: the whole film, any 100 % frame. Film: bash out/rocket/blender/rk_film.sh out/rocket/blender/film_r2 40 100
- r11 DONE SO FAR (2026-11-21 morning; the session did not resume 02:41-09:59, so nothing ran overnight).
  r11a relight (ref-side sun, per-take table blender/light_takes.json from rk_lighttakes.py, rk_light.py) -> user: "Hook relight is
  bad" (washed pale floor, flat, no shadows).
  r11c ROOT CAUSE, every scene since r3: the ambient fill lamps were light-linked to the Set collection (receiver_collection = cs).
  In Cycles a set object that is the receiver of ANY linked lamp is lit by linked lamps only, so the SUN never lit a set surface.
  Proof on f50 (blender/hk_E2..E5): sun alone = floor .57 + hard shadows; sun + sky = floor .60, shade .18; sun + linked fills =
  floor .14, no shadows; sun + UNLINKED fills = floor .61, shade .21. All earlier rounds were flat fill light (the "clay" read; fill
  and exposure were raised round after round to make up for it). Fix: no lamp is linked to the Set (x-ray take 18 keeps the link:
  its approved r10c grade was made on that light). LOOK reset: GROUND_GAIN off, day sun the key again.
  r11d (user on the hard sun: "still feels too bright and not soft"): day = sun 3.5, disc 14 deg (soft shadow edges), sky 1.5,
  fill 0.4, exp 0.4; stratosphere sun 4, disc 10. Take 1 hook: el 30 / az 62 (long floor shadows). Take 4 console: area key 1100
  + exp .45. Take 6 pad: low sun + area key 800. Space takes 9 / 17: blue fill + Earth bounce, exp +.35.
  Sheets: blender/ROCKET_BL_r11d_relight.jpg (18 scenes old | new), ROCKET_BL_r11d_hook_soft.jpg. look_check still FAILS on whole-
  frame stats (console / pad / space dark by design, street haze, saturated red earth).
  Hook camp: rk_camp.py kit + camp_map.py (where the take-1 lens looks, characters, camera path, set geometry) + camp_place.py ->
  camp_layout.json (V-2 on its table behind the tents, Tiger, Panzer II, MG nest, munitions / arms / fuel clusters, duckboards);
  hooked into rk_still's scatter section (stills + film). Seen in f50 only so far.
  FILM r2 started 10:59: START=150 N=50 bash out/rocket/blender/rk_film.sh out/rocket/blender/film_r2 40 100 (everything after the
  hook; the hook chunk 0-150 renders last, after the camp is checked over the take). Open: whip / motion blur + kick jolt not in
  the replay, mp4 join, no sound mix (voice only), the user has not yet answered on the softer hook.
  r11e (user on the hook take: "are those roofs added by you? since they are not connected" -> they are camp.ts's hut roofs: each
  slope tilts the wrong way (rotateX(-s * 0.42)), a V of two slabs floating over the walls, in the approved three.js film too;
  rk_camp.fix_huts() would cut them out and lay real gables, NOT enabled: user "let it be just render the whole film").
  Kept: rkTarRoof lifted from pure black to dark grey, V-2 moved clear of the watchtower (camp_layout.json hand-edited), take 1
  exp +0.12; none of these three were re-checked in a frame. Chained, no further stops: (1) film records 150-1796 (running since
  10:58, city 22-25 s a frame), (2) hook records 0-150 into the same film_r2, (3) blender/rk_join.sh -> blender/ROCKET_blender_r2.mp4
  (voice only). After that: look through the film (popping, the hook, every take's light), report.
  FILM r2 bug (found 14:08, fixed + proven 14:23): rk_warroom.py's helper `def R(o, x, y, z)` shared a name with rk_still.py's
  `R = sc.render` (rset section). In the film core (one process, many records) every war-room record after the first died with
  "'RenderSettings' object is not callable", and the crash dropped the rest of its chunk (frames 557-628 missing: take 22 + the
  London frames beside it). The agent's proof never showed it (one war-room frame per chunk). Fix: the helper is RW in
  rk_warroom.py + rk_warroom2.py. Proof: blender/core_roomfix f590-593, four consecutive war-room frames in one process.
  Lesson for rk_core: a section crash should skip the record, not the chunk; the proof run needs 2+ consecutive frames per place.
  Chain now: main run (150-1796) -> hook (0-150) -> one whole-film resume pass (fills every gap) -> rk_join.sh.
  HANDOFF 2026-11-21 ~18:00: the user is switching Claude accounts mid-render. If the chain died with the old session, from
  cartoon-short/: bash out/rocket/blender/rk_all.sh (one whole-film resume pass + rk_join.sh). Check first that no other copy runs.
