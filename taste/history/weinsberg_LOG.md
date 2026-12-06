# The Women of Weinsberg: build log

## 2026-11-05 sheets v1 (pre-animation, for approval)
- VO: user's "Vo 2 .mp3" -> `public/weinsberg/voice.wav` (48 kHz mono, 44.1 s). Word times: faster-whisper large-v3 on
  CPU int8 (CUDA cublas DLL missing; PyAV too new for faster-whisper's decoder, so audio is fed as an ffmpeg f32 array),
  hand-fixed HUUHHH 29.40-29.96 s and "A king" 40.39 s -> `public/weinsberg/words.json` (183 words).
- User decision: the night scene is the king flirting with the wives (on purpose). "His brother" stays.
- Plan: `PLAN_v2.md` (timed to the VO, 1335 f). 6 engine takes: 1 hall, 2 courtyard -> gate, 3 the guard + smack (whip
  from 2), 4 road + tree + wood (whip from 3), 5 night, 6 day ending; dissolves only at the time jumps.
- Engine: copy of `src/videos/catarmy` (r15 + motion study) in `src/videos/weinsberg/`, composition `Weinsberg`, cast
  sheet `WbCast`. New: `castle.ts` (set), story.ts (takes, cameras, DOF), cast.ts staging, toon.ts additions (kcrown,
  coronet, helm, bun, veil hats; sword + pike holds; sly / beg / swoon faces; sacks on the back plain / lumpy / long /
  wiggle; rope; sackGround; cradle; CONRAD, FREDERICK, guard, townsman, wife outfits). Captions off.
- Refs studied: grids of all 15 rickclip3000 refs (refs/grid_a/b.jpg) + 20-frame strips of ref 07 (castle court, gate,
  night guards) and ref 11 (women in long dresses, bun hair).
- Layout fixes during the sheet passes: hall roof removed (its shadow turned the room lilac); the tree moved to the west
  verge near the gate so the wiggling-sack woman reaches it on "drops" @651 at walking pace; the road take now looks back
  at the castle from ahead of the line; night lens on the +x side so the king and the wives' sly faces both read; the
  gate arch is a cut-out spandrel (the half-cylinder soffit showed as a ribbon); doors flat on the passage walls.
- Sheets: `CAST_SHEET_v1.jpg`, `SEQUENCE_SHEET_v1.jpg` (19 beats), `SBS_v1.jpg` (ours vs refs 07/11).
- Not done yet: animation, sound, full-video audit. Stills are key frames of the real camera moves, not final acting.

### Verifier 1 (Opus, high effort, sheets) and the fix round
- Scores: colour 6, lighting 6, set 5, characters 7, beat readability 5, composition 4.
- Fixed: grindstones moved next to the women's path (blade on the stone, women behind); sack women and the glaring
  soldier in the B2 midground; near-lens women culled at 2.4 m; the spear pokes into the sack; the sack shows beside the
  tree; less lime grass; night lit / charTint warmer so robes keep their colour, braziers behind the night group, the
  husbands in the foreground with the wives turning to them; the brother two-shot widened; a lower ending aerial;
  sword 1.65 HH.
- Kept on purpose: A1 shows the king alone (the user's note starts on the king, the crowd comes with the move); a 9:16
  frame on his face cannot also hold the crowd in front of him.
- One verifier call left for this short (the final video).

## 2026-11-05 sheets v2 (user on v1: "looks shit, nothing like the references; textures, lighting, setup wrong;
## characters cut off, weird elements, boring 3D world; use real life world reference to build outfits, elements, world")
- Real references gathered (out/weinsberg/realrefs/): Burg Weibertreu (hilltop rubble ring + round tower + vineyard
  terraces), Kaiserpfalz Bad Wimpfen (Staufer sandstone, arcade windows on paired colonnettes), Wartburg palas (eagle
  cushion capitals, lime-washed walls), "Die Weiber von Weinsberg" paintings, 12th-c. dress + soldier reconstructions.
- Cast rebuilt: women in floor-length bliaut gowns with neckline bands, knotted girdles and white veils/wimples; men in
  knee tunics with neck bands, some in linen coifs; soldiers in mail coif + riveted nasal helmet + mail hauberk over a
  coloured under-tunic; Conrad in a blue robe with gold orphrey bands, a red mantle pinned at the shoulder, a lily crown.
  Sacks carried over the right shoulder.
- World rebuilt (castle.ts v2; v1 kept as castle_v1.ts.txt): a hill (gY) with the castle on the plateau, rubble masonry
  walls + round towers with slate cones, sandstone quoins and a dressed arch on the gatehouse, Staufer lion banners, a
  sandstone palas with a 13-bay arcade gallery, a smith's lean-to with forge + spear rack + kite shields, rubble
  storehouses with tile roofs, timber stairs, a well with a pulley roof, firewood, barrels; outside vineyard terraces
  right to the road verges, a walnut tree, an oak wood, the town of Weinsberg in the valley; the hall interior with a
  painted curtain dado + meander band, tile floor, sandstone columns with cushion capitals, a timber ceiling (no
  shadow), the throne under a canopy. The road take's cameras ride the hill (onHill / focusAt).
- Not done: no verifier call this round (1 left, for the final video); acting, sound, animation untouched.

## 2026-11-05 sheets v3 (user on v2: hall lighting makes no sense; overlapping + edge-cut characters; women don't match
## the reference videos (they have textured hair); world empty of props; bland atmosphere; the ending = women in their
## village, front-facing, holding their husbands; "the sack must be 3D")
- Women: hat "lady" = the reference channel's women (refs 03/11/16): a dark hair cap with a centre parting and lighter
  curved strand bands, styled bun (spiral + hair stick) / two long braids / braided crown; no veils.
- Sacks are real 3D (sack3d.ts): burlap texture, pinched + tied neck, lumpy / long / wiggle shapes, open sacks with a
  rolled rim and a dark lining; carried ones ride on the back with the neck over the left shoulder (SACK_ARMS fists);
  the husband cards stand inside open sacks (the sack front hides them below the rim). Static sacks in the set dressing.
- Hall lighting: new "interior" preset (warm amber shade, warm haze, no sun disc), the ceiling casts shadows again,
  daylight comes in as additive window shafts + floor pools, wall torches, dust motes in the shafts.
- Props (dressWorld): crates, grain sacks, hay bales, three striped tents with pennants, ladders, shrubs, wall torches,
  tower pennants that ripple, feast tables with bread / jugs / goblets / plates + benches + sconces in the hall, a
  wayside cross, a barrel cart, grape baskets, a haystack on the road. Atmosphere: birds, forge smoke, dust motes.
- Ending (new shot 7, "village", 8 f dissolve @1250): the village of Weinsberg below the hill, a street of thatched
  half-timbered cottages with wattle fences and a well, pointing straight up at the castle on its hill; wives in a V
  facing the lens cradling their husbands.
- Framing: the road camera moved off the vine rows, near-lens culls per place (road 1.8 m, court 3.4 m), the brother
  two-shot widened. Remaining: the road shots' foregrounds are still mostly road; no verifier this round.

## 2026-11-05 world v4 (new session; user: "this is the building and lighting structure I wanted ... the hook scene was
## working ... use these images and rebuild the world") -> refs saved in refs/user_world/1-4.jpg
- Kept: the hall/hook (A1/A2) exactly as approved, every camera, staging, cast and timing. Only the set + day light changed.
- castle.ts v4: cream-gold honey ashlar everywhere in the castle (palaceAshlarHD), old-gold trim (goldTrimO / goldOut; the
  hall keeps its own throneGold), dark slate roofs (#454d68); round towers with gold bands, lancets and needle spires
  (SPIRE_K 3.6); the gatehouse = image 2: spired towers with corner pinnacles + octagonal drums, a pointed arch (opening
  raised to 6.8 m) with a gold voussoir band and gold tracery in its head, a gold-edged gable with a rose medallion, gold
  scrollwork door leaves, crest banners; the palace = image 3: lancet rows with gold sills, a frontispiece (gold door,
  rose window, gable + pinnacles), domed corner turrets, a great domed tower behind the back wall (z -30); the forecourt:
  cobbles, a marble path (cream + brick-red lozenges) from the steps to the gate, lamp posts with crest banners (LANTERNS
  for night), two fountains, topiary cones; outside = image 4: a wooded ravine under the road (terrain only: RAV/terrainY,
  cards + props keep gY) crossed by an arcaded balustraded bridge (BRIDGE_Z 26.4-41.8) with end lamp posts, a stream,
  trees; hazier, taller far mountains. Hall entrance wall (image 1): gold doors, glowing rose window, lancets, sconces.
- lights.ts "day" = golden afternoon (honey key, mauve shade, cream-gold to lilac sky, warm clouds, fog 45-470);
  Bridge.tsx: GodRays screen-blended SVG shafts from the top-right on day shots; `debugCam` inputProp for preview views.
- Sheets: WORLD_v4_vs_YOUR_REFS.jpg, SEQUENCE_SHEET_v5.jpg (v4/ stills). No verifier call (1 left for the final video).
- Known gaps: far less carved detail than the paintings; path goes lilac in the gate shadow; no story shot shows the
  bridge from above (the road take rides at 2-3 m), so the ravine only reads in preview cams.

## 2026-11-05 world v5 (user on v4: "still doesn't match my references; change the trees (check the reference videos);
## colours + elements don't match; the village looks shit; swords + the cradled husband cut off by the card rectangle;
## textures + lighting still shit; use the skill properly; as much 3D detail as possible")
- Process: read the skill's LESSONS.md (skipped in v4); studied ref 07 (f960-1830: hill croft, night meadow, morning
  valley) + ref 02 (field road) for trees and ground: refs/study/trees_sheet.jpg.
- Cards: body cards get HSIDE = 260 design units of margin left + right (cast.ts BODY, world.ts pool req): the king's
  sword and the cradled husbands no longer clip at the 600-wide canvas edge.
- trees3d.ts (new): reference trees = crooked tapered trunks forking into 3-4 limbs, lumpy smooth foliage clumps on the
  limb tips (mergeVertices icospheres + painted 3-green leaves), round field trees, bushes; bark on a plain Lambert (the
  violet two-tone shade turned brown trunks mauve). All Kenney trees / addVeg replaced. Ground cover: fan-shaped
  grass tufts + foxglove / daisy / poppy cards (NOINK, ~20k) on the verges, the wood, the gorge and the village.
- Textures: meadow repainted deeper (#4f7f3c) with blade strokes + tufts + flowers; the road = ref 02 earth road (ruts,
  700 pebbles, cracks, grass creeping in, 8 m per tile); courtyard cobbles 3x smaller; village street red earth.
- Light: day lit [1.48,1.3,1.02], shade [.3,.28,.56], sat 1.16, sky warmer with a blue-violet top, GRADE_ROYAL (S curve,
  violet shadow tint, warm highlights), smaller sun glow.
- 3D detail: win3D (projecting pointed hood + jambs + gold sill on corbels + finial) on the palace + gate towers;
  buttresses with weatherings + pinnacles; a pierced quatrefoil roof parapet + gold coping + ridge cresting; corbel
  tables under every curtain-wall parapet (both faces); two stone knight statues; a hedged parterre with flower beds.
- Village v5: jettied half-timbered houses with 3D oak posts/rails/braces (Lambert oak), framed windows, open shutters,
  flower boxes, plank doors with steps, chimneys, thatch or tile roofs; cabbage beds, laundry lines, woodpiles, barrels,
  apples + hay, wattle fences, a cauldron fire, round trees behind; the street mesh now renders (it was back-face culled).
- Audit (bench --quick, audit_frames; fixed the script to skip a sheet without 14 faces): 11/18 pass. Fails: road-shot
  ink 42 % (the grass is NOINK on purpose), DOF (unchanged lens table), shadow hue brown/green (the user's paintings
  have warm shadows; LESSONS wants violet: open question).
- Sheets: WORLD_v5_vs_REFS.jpg, SEQUENCE_SHEET_v6.jpg (v5/ stills). No verifier call (1 left for the final video).

## 2026-11-05 v6 (user on v5: too much foliage; super harsh contrast, no soft dreamy look; a foliage glitch at the
## bridge; the sitting woman glitches; the women's legs + feet hidden; clothing doesn't move like the Grave Bell video;
## expressions don't match the mood)
- Studied ref 11 (Grave Bell) women: refs/study/r11_women.jpg, r11_walk.png. Characters.md: dress ends 0.35 HH above the
  soles with ink ankles below.
- Wives: hem 1.28 -> 1.05 HH (ankles + dark #2f2433 shoes show); a long skirt now swings ~5 % W a beat behind the step
  and flares at each stride below the waist (toon.ts dress, longSkirt). Expressions: plain-sack walkers whistle / sly
  (the smuggle), heavy sacks pained, the wiggler nervous; the resting woman relief_open; the stuffing wives sly / grin;
  the cradling wives smug / smile.
- The sitting woman now sits on a fallen log (bark Lambert) whose top is her seat (seat 0.9 HH = 0.45 m) behind her
  card; the v4 rubble dome sat behind her below her seat, so she seemed to stand.
- Foliage: ground cover cut ~60 % (road 3600, wood 1500, gorge 350, village 2400), kept off the road edge (3.1 m) and
  off the staged spots; vine rows every 3.6 m with painted leaves (the purple grape stripes read as pipes); gorge trees
  26 + bushes 8, crowns kept below the deck and clear of the balustrade (the v5 glitch).
- Soft look: GRADE_ROYAL lifted (ky .03 .. .985, sat ~1.0), day shade [.44,.4,.62] (softer lit/shade split), lit
  [1.4,1.26,1.04], sat 1.04, warm haze fog 22-330 m, outdoor glow 0.45 / threshold 0.72 (hall keeps 0.3 / 0.85).
- Sheets: SEQUENCE_SHEET_v7.jpg, WOMEN_v7.jpg (v6/ stills). Skirt sway checked on 5 frames only (no video yet).

## 2026-11-05 v7 (user on v6: most feet still inside the ground; the log sit still wrong (match how the women sit on
## the chair); the sacks look like they come through the person)
- Body cards stand 5 cm up (world.ts): road (+3.5 cm), paths (+1.2 cm) and the village street (+3 cm) had swallowed the feet.
- Sit (ref 11 rocking-chair widow, refs/study/sit_refs.jpg): a seated long skirt now drapes from the waist over the knees
  to the ankles with a lap fold (toon.ts seatedLong); she sits upright, one hand in her lap, the other fanning; the log
  (top 0.40 m, her seat 0.88 HH = 0.42 m) lies 0.34 m behind her card along the f700 lens so her legs + skirt are in front.
- Carried sacks (cast.ts carrySack): placed from the lens, wholly behind the card plane (or in front when the lens sees
  her back), on her right shoulder in screen space: the 3D sack no longer cuts through the flat body.
- Sheet: FIXES_v7.jpg (v7/ stills).
- v7b (user: the log cut through the seated woman's skirt): the log had been placed from a GUESSED lens direction; the
  real one (camAt(4, 690-736), printed with tsx: view dir ~(-0.74, -0.67)) was ~50 deg off, so one end of the log came
  in front of her card. Now 0.4 m behind her card, axis parallel to it, 1.5 m long: clear on f692/700/718/736. The oak's
  root flare (a coarse 8-sided stub with squeezed bark, read as a zig-zag box) is now a smooth 16-sided flare following
  the trunk's first bend, bark at the trunk's scale. Check: v7/sit_check.jpg, sit_check2.jpg.

## 2026-11-05 r1-r2 animation, 1080p (user: "do the animation, only 1080p, no 2K for the time being")
- The acting was already frame-driven in story.ts / cast.ts; r1 = first full render (out/weinsberg/r1/render_chunks.sh,
  scale 1, 300-f chunks) + every-5th-frame grids (r1/grid, r2/grid_g_*.jpg) to judge playback.
- Sound: audio/weinsberg_sound.py (SFX only, user adds music): grindstones, steps, sack rustles, the smack + helmet ring,
  laughs, the poke / burst, crickets + lantern crackle, the hand-kiss, whips. Voice -15.3 LUFS, SFX peak -19 dBFS.
- r2 fixes from the r1 playback:
  - hall: the 180 deg glide back over the dais steps (empty stairs @50) -> a whip @44 to a lens in front of the king
    looking down the blade line, then the flight to the beggars; landing fov matched (pop @74 gone).
  - courtyard: the crane glide over empty carpet (@250) -> a whip @246 to the crane start.
  - gate (C1/C2): lens moved to the guard's +x side (az 150-164) so the women and the sack he eyes pass behind him;
    spear in his left hand, he reaches screen right; the king waits inside the arch and steps in over 16 f.
  - road: the wiggling-sack woman now leaves the road for the tree (585-651), drops the sack, steps to the log
    (662-694) and sits @696 (she used to vanish and reappear seated: pop @690). Camera follows her (wigPos in story.ts).
  - night: a whip @1036 into the couples truck (the long glide swept the tied man past the lens).
  - day (I2): the king faces 3/4 to the lens (the lens works his -x side; he showed only the back of his head).
  - near-lens set pieces: build.ts nearLens(); trees3d refTree (story trees exempt), lamp posts, knight statues,
    crates and the forecourt cart near any lens position are left out (canopy blob @470, banner @1115, cart @1170).
    world.ts also hides small un-merged props near a shot's lens path (hideNear).
- render_qa r2: pops only on the planned impacts (426 smack, 840-845 burst, 880 HUUHHH, 900 dissolve); black/white/
  frozen PASS; push-in 63 % (target 65). Video: out/weinsberg/r2/Weinsberg_r2_1080p.mp4.
- Not done: no verifier call (the one left is kept for the 2K final); a few frames still thin: 740-748 (lens curving
  into the wood before the guard shows), the haystack cone / grape basket at the road-shot frame edge; the C2
  laughers are off-frame; the brother is mostly off-frame in I2.

## 2026-11-05 v3 / r3-r4 (user rejected r2: "not my storyboard", no continuous camera, teleports, weird laughs, static
## scenes; full notes in PLAN_v3.md, built from the user's ORIGINAL shot notes (session e6637a24) + the r2 notes)
- Backups of the r2 code: src/videos/weinsberg/{story,cast,castle,world}_v2.ts.txt; sound: audio/weinsberg_sound_v2.py.bak.
- Takes: 1 hall (close king, the turn down the blade line, head-on down the aisle onto ~200 kneeling men facing him),
  2 camp -> women -> gate block -> you stop WY + untie -> the king slaps your hand (one move), 4 road (side-on dolly
  lumpy -> long -> wiggling), 8 tree (over your shoulder; drop, round the log, sit; orbit to you behind the trunk; 3 jabs;
  burst; rush in on HUUHHH), 5 night (procession past the stores, sweep, wink, the wives run, three gags), 6 brother +
  OUR laugh (motion-study laughMicro) + the line, 7 village (unchanged).
- No teleports: every wife on lineZ/lineX (story.ts LINE, with WG's block pause and WY's stop/back-off), nobody culled;
  the tree scene staged in the E lens' frame (tAt / treeAt: SEAT, LOG, SACK_T, WIG_DROP/ROUND, G_E/X1/HIDE).
- Set: 18 grindstones + 24 camp soldiers, 4 more tents, spear racks, campfires with cauldrons, crates; night-only stores
  (castle.ts buildStores, group "nightStores", each World toggles its own); trees / lamps / statues / crates / road
  props skip any lens path (build.ts nearLens).
- Bugs found on the way: sit pose at seat 0.42 drew the face above the head (crowd now stands sunk 0.4 m + crouch);
  a `//` comment ate a closing brace; the shared NIGHT_SETS list only toggled the last World's stores.
- r4 render_qa: pops only at the burst (840-843) and the HUUHHH rush (883-886); black/white/frozen PASS.
  Video: out/weinsberg/r4/Weinsberg_r4_1080p.mp4. No verifier call yet (kept for the 2K final).
- Known left: f35 the turn off the king still passes the dais steps for a few frames; f130-135 the crane passes
  close to a grindstone; f175-190 the descent shows mostly paving before the women; a gold candlestick crosses the
  night frame's centre in the foreground; the snickering guard and the brother sit near the frame edges.

## 2026-11-06 r6 (user on r5: the king can't be seen in the slap, the camera should turn TOWARD the gate with the trio
## centred; the night has too few light sources (ref 11 Grave Bell); gold reads as dust, make detailed coins; + act on
## the r5 Opus check: stuffing unreadable, sharpening blade/sparks, pale box behind the king, static brother two-shot,
## frame-edge cut-offs)
- Slap (story.ts gateTrack): after the block the orbit keeps arcing to the courtyard side, az 252 -> 194 by @372 -> 186,
  r 6.0-6.6, el 9: the lens looks at WY | king | you with the gate arch behind; KING_T (-0.25, 18.75) puts the king
  between you and WY on screen, a step behind; he walks out of the arch at the lens. The wives behind WY now QUEUE
  (lineZ: k > WY stays 3.4 m behind the one in front) instead of walking through the foreground.
- Night light (shade.ts twoTone): point lights now add a soft warm pool ((1-(d/R)^2)^2, half-wrapped N.L) on every
  world material (they were overwritten by the two-tone term). castle.ts buildStores: five iron braziers (embers, flame,
  halo, floor pool, point light 1.0/.46/.15 R 3.9) and the four candles became three-branched gold candelabras (three
  flames, light .62/.34/.14 R 3.0); FIRES list drawn in cast.ts at night. The first try (1.7 / R 5.8) turned the
  marble pink: keep the pools local.
- Coins: a struck coin face texture (beaded rim, rays, crown with rubies), 3D coins (r 5.5 cm) laid over every heap
  (560 x w^2 per heap, oriented to the surface), coin stacks round each heap, 34 floor coins per heap, 150 coins on
  each chest's gold + 16 spilling; heap core darker; coinFace + hoardGold are Phong METALS (fire highlights).
- Stuffing: sack 0 flips just over the husband's head (peak 2.85 m, was 3.6 next to the lens), 0.85x size; wife 1 no
  longer hops on top of her husband (read as standing on his head) - she slaps his popped-up head back down (one
  slap SFX @1077). Earlier r5 partial fixes kept (sack self-light, the fountain veil day-only, sparks bigger, the
  stuffing truck closer, the brother two-shot arcing, F/J lenses further back).
- Sound: python audio/weinsberg_sound.py r6. Render: out/weinsberg/r6/render_chunks.sh.
- r6 Opus check (user asked for a last one, 2026-11-06): PASS slap (king visible facing the gate), night light sources,
  no pale box; FAIL gold in wides (brown leaf mounds, floor flecks), night sacks grey slabs. Fixes: coin emissive .85,
  heap core lighter gold, floor coins 34 -> 9 per heap; sack3d setSackNight (burlap self-light 1.25 at night, called
  from world.ts); stuffing lens 0.65 m further back; B rack focus cInf 7 -> 4 @160; brother two-shot P 0.35 m toward
  the king, r +0.4 (he was cut at the right edge); the ending's pull-back ends lower/closer ([6.6, 8.8, 46.5]).
  Not done from its list: wives' faces at the left edge 960-1000, the sack over WY's face 440-450 / 640-650, near-empty
  frames 30/540/570, heads cut at 120-130/180/690-710, ghosted arms at 850.

## 2026-11-06 r7 (user on r6: soldiers get blurry super quick; hook lighting on the people; sacks teleport + spears go
## through / get cut off at the gate; the poke spear too long, cut off at the edge; Huh? = one continuous move to a
## shocked soldier across the road; more atmosphere)
- Camp focus: the land on the sharpener racks cInf 5 over 44 f (was 9 over 28); the rack to the women starts @172,
  36 f, cInf 2. Descent look y 0.95 (his head was cut at 120-130).
- Hook: interior shade [.3,.25,.215], lift [.03,.024,.02] (the group sat half in a near-black pillar shadow).
- carrySack: the sack swings round her side (behind -> beside -> in front) over the lens' turn, kf = smooth((cos - .15)/.4),
  instead of a 1-frame jump at cos .35.
- Pikes: toon "pike" length scales with ArmPose.size; cast.ts pikeSz() solves the length from the lens every frame so
  the blade point lands on a world point (block: 0.15 m past the woman; the stop: 0.25 m short of WY; the poke: 0.42 m
  short of the sack centre = its skin), capped inside the card margin. 1 HH ~ 225 design units ~ 0.49 m.
- Huh?: GUARD2_ROAD = [6.4, 0, 47.6] (east verge, across the road); the whip @876 is gone; from 862 the poke lens turns
  on the spot (22 f smootherstep, 18 % step toward him) onto him; he jumps on the yell (@866, shock face, hand up) and
  says "Huh?" @882 (punch-in). SFX whip(866, 0.12).
- Atmosphere: warm dust/pollen motes (world-anchored fields round the gate, camp, pair, tree, road, ending; bobbing),
  embers rising off the night braziers.

## 2026-11-06 r8 (user on r7: the poking soldier just glides; hook group pushed to the right corner, centre it + move
## the camera to it; subtitles where necessary only, never over a character; flares + "ray tracing" are overlays, make
## them dynamic; use the cartoon skill; Opus check this time)
- Bug: r7's poke branch (`if (f >= SNEAK[1] ...) else gop = shock`) overrode the watch + sneak poses, so the guard slid
  across in the burst pose. The chain now skips f < SNEAK[1].
- Hook: GROUP_C x -202 -> -200 (on the nave's centre line, on the carpet in front of the dais); the camera key follows GC.
- Subtitles (LESSONS §6: wides only, never over a body, 80 px): SUBS = [28,118] hall group + camp crane, [468,492] road
  wide, [904,938] night crane, [1298,1336] the ending (band at 70 % checked on a 15-frame grid).
- Light: the v4 SVG god rays (a fixed drawing from the top-right corner) are gone. volumetric.ts: a post pass marches
  each view ray (40 steps, 4x4 Bayer offset, up to 45 m / the hit surface) against its OWN 1024^2 RGBA depth map of
  layer 0 (buildings, trees, props; cards on NOINK left out) from an ortho camera along a fixed per-shot shaft
  direction (World.hazeDir: az 52 / el 30 relative to the shot's mean view = ahead-right, like the user's reference
  paintings) round a fixed per-shot centre (World.hazeCenter: the mid-shot look point, so texels never crawl).
  Strength 0.022 (day), x1.3 golden, 0 hall/night. Sun-tracking lens flare (ghosts on the sun-centre axis) only while
  the sun is on screen and its pixels are sky (depth test in the shader).
  - three r186 binds the PCF shadow map with compare on: a post pass sampling it (sampler2DShadow or not) fails with
    "Mismatch between texture format and sampler type" and a blank frame. Hence the own depth map.
  - Moving the real key sun ahead-right (az 55) turned the courtyard + road violet (shade colour): reverted.
- Fire glows, pools, motes, glints, sparks: additive material (they add light instead of a tinted disc) and the glow
  card sits toward the lens by half its size, so the wall behind a torch never slices it.
- r8 Opus check (HIGH): PASS sneak walk, subtitles only on wides; FAIL hook (group left + cut, f30 empty), no visible
  shafts, poke spear invisible (the sized spear vanished: the sack touched his hands), WY's sack swung across in 1 f
  at STOP (her facing snapped), the stuffing sack covered the wife standing behind her husband, "?" cut at the top.
- r8b fixes: G_HIDE 0.6 m further from the sack; WY turns to you over 10 f; wife 0 stands beside her husband
  (H - 0.8 x); "?" at head height beside him; the hook block tightened (0.54 m spacing, guards at +-1.5) and framed
  r 10.2 -> 9.4, sx .1, landing 10 f sooner (a wider lens went behind the nave pillars; sx +0.4 cut the right side);
  shafts: forward-scatter phase 0.1 + 1.3 mu^4 (less flat wash), strength 0.032; ending subtitles from 1308.
