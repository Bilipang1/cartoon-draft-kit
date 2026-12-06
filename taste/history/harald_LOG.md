# Harald coffin short — build log

## 2026-11-06 World build v1 (user: "build the world first: environment, props, characters; no animation yet,
## storyboard + VO not sent. All approved. If you run out of credits, update the log.")
- Decision A taken (user sent priests/monks/bishop/Byzantine-church refs): saga version, Greek-rite Christian town.
- User refs: out/harald/refs/ (29 painted images). Contact sheets: out/harald/study/user_refs_00..07.jpg.
  Read: hill castle of honey limestone, square + round towers, swallowless square merlons, ivy, cypress/olive/stone
  pine/date palm, Etna on the horizon, sea; arched gate, two iron-studded plank doors (no portcullis in 5/22; the
  street refs 8/9 have one -> skipped, saga gate is held by a bar); domed Byzantine church in banded brick+stone
  with red tiles; whitewash/ochre flat-roof houses, stairs, well, pergola vines; A-frame Viking tents with crossed
  carved gable ends, shield racks, fire rings; chest coffin with iron straps on a 2-pole bier; cream+gold fringed
  canopy on 4 poles with gold finials; raven banner (cream, black raven, torn red hem) + red/gold Byzantine
  banners + purple pennant; Byzantine straight trumpet with banner, Norse horn; snapped ladders, dented round
  shields, arrows, burnt ram; processional cross, censer, icon, reliquary on poles, candles, gospel book; gold
  solidus; bishop gold phelonion + white omophorion with crosses, staff; priests gold, monks black; guards: mail +
  nasal helm, quilted gambeson + red cross shield; Harald blond braids, moustache, lamellar, red cloak, Dane axe;
  spy dark hooded cloak; townsfolk cream/blue/rust tunics, head scarves.
  Skipped from refs: prickly pear (ref 6, New World plant), portcullis.
- Engine: src/videos/harald/ = copy of src/videos/weinsberg (latest engine: r8 volumetric, trees3d, props3d) minus
  its _vN backups. castle.ts -> castle_wb.ts.txt (reference only); new set file sicily.ts (buildSicily). Compositions
  HaraldWorld (11-shot world tour, 330 f, one slow push per set) + HaraldCast (cast sheet) in src/Root.tsx.
- story.ts = world layout constants (walls x -30..30 / z -36..20, gate at x 0 in the south wall, road pathX down to the
  plain y -16, camp ~z 120, church at (-2,0,-24), forecourt, street, gateway coffin + bar, procession coffin on the
  apron) + TOUR shot list. Replace SHOTS/CAMS with the real plan when the VO + storyboard arrive.
- toon.ts: new outfits HARALD, viking(v), byzGuard(v), BISHOP, priest(v), monk(v), SPY, sicilian(v), sicilianW(v);
  dress options lamellar / quilt / omophorion / brocade; hat "klobuk"; faces "sad", "puff"; holds daneaxe, rshield,
  bshield, ispear, pcross, staff, censer, icon, candle, book, trumpet, horn, raven, byzbanner.
- cast.ts: Weinsberg BEATS dropped; stage() = world-tour staging per set (static poses).
- Cast sheet v1: out/harald/world/CAST_v1_0.jpg. World stills v1: out/harald/world/v1/w_*.jpg.
- v1 -> v2 fixes (own review of contact sheets): gate/loggia arches were filled (a hole touching its outline broke
  the triangulation: arch faces are now one U outline); the passage vault was the lower half-pipe (rotateX sign); every
  gabled roof was a V (Rz(+a) lifts +x: planes offset to +x turn by -a; the church's cross arm tilts XYZ after the
  turn); tile roofs double-sided (seen from below); the coffin lid + straps are extruded arcs; tent gable boards
  slimmer; terraces only on the slope ring, sunk into it; south mid-wall towers removed (blocked the walk); wall block
  scale tile 2; hill PLAIN_Y -16 -> -26; day sky bluer + fog 70 -> 620 (Weinsberg's peach haze hid the hills);
  ivy = many flattened leaf clumps on stems; Etna smaller + farther with a snow cap; the procession moved to z 37.
- World stills v2: out/harald/world/v2_*.jpg (sheet out/harald/world/SHEET_v2.jpg). Cast v2: out/harald/world/CAST_v2_0.jpg.
- Audit (bench_render --quick + audit_frames on 45/195/285): ink 62-72 % PASS, black point PASS, no camera clips;
  FAILs = DOF (tour stills, not animation), "brown shadow hue" (the darkest pixels are oak doors/coffins), tour staging.
- Opus HIGH verifier, call 1 of 2 (on SBS_v2.jpg + SHEET_v2 + CAST_v2): colour 5, lighting 5, ink 6, textures 4,
  characters 6, depth 4, composition 5. Done from its list: weathered grey-ochre ashlar with stains + moss (was flat
  yellow brick); a red pall with a gold cross over the coffin (the bare chest read as a treasure trunk; ref 14 has
  one); guards in red padded coats (they matched the Vikings); no blue-yellow quartered shield (Swedish flag);
  thicker steel-grey iron bar; ivy stems clamped (they floated in the arch mouth); plain chief's tent with a red hem
  (stripes read as a tourney tent); firewood; crag outcrops + scrub on the slopes, fewer palms; street sun higher (violet
  wash); golden fog 170 -> 950. Overruled: "rebuild the church as cross-in-square" (it already is: the close camera
  hid the dome; the lens now pulls back). Kept the user's chest-on-bier coffin form (their ref 16).
- DELIVERED for approval: out/harald/world/WORLD_SHEET_v3.jpg (11 sets) + out/harald/world/CAST_SHEET_v3.jpg.
- Open / next: Etna smoke plume (ETNA_PLUME exported, no fx card yet); night camp tents read purple; establishing
  foreground still bare grass; tour cameras are set studies only. Waiting on: the user's storyboard + VO -> PLAN table
  -> real SHOTS/CAMS/stage beats -> sound. One verifier call left (final video).

## 2026-11-06 World build v4 (user on v3: "doesn't match the standard quality", "the tents are glitched, they aren't
## tents at all", "the world looks empty"; world + elements only, no animation)
- Gap sheet first: world/GAP_v3_vs_STANDARD.jpg (v3 vs ref 07, ref 14, Cat Army r15).
- Tents: the old tent() turned both slopes by +s*ang (the v2 roof sign bug, missed on tents) so they opened as a V.
  New dress.ts tent(): sagging canvas slopes on a grid meeting at a ridge pole, closed back gable, front gable split by
  the door with tied-back flaps + dark inside, crossed gable timbers ~0.6-0.85 m past the ridge (carved beast heads on
  the chief's, ref 25), guy ropes + pegs, 3 canvas colours, fine weave mottling (big blotches read as polka dots).
- Camp rebuilt: ~80 tents in a jittered grid with two lanes, per-tent clutter (leaning shields, firewood, crates,
  barrels, sacks), 12 cook fires with tripod cauldrons + benches, shield racks, spear racks, carts, wattle pens,
  trampled-earth decals, grass. The vigil: 4 torches round the coffin + 2 braziers at the chief's door.
- Night fires: dress.ts flame() = ragged cones + embers + a PointLight in group "nightFires" (world.ts shows it at
  night only; shade.ts already sums point lights). Flames also feed LANTERNS -> cast.ts glow halos (pool now on gY).
  Light (0.95, 0.6, 0.26) x 0.8, R 4-5 m: (1, .5, .18) at full turned canvas pink.
- Stone: limestone() is now 2048 px per 4.5 m (was 1024 per 2 m = tiny-brick wallpaper): chunky 0.6-1.3 m blocks,
  ink joints, lit top/left + shaded bottom/right, pits, cracks, cross-block weathering, rain streaks, moss. Every
  M.lime() tile 2 -> 4.5; gatehouse/talus/round-tower UVs rescaled.
- Church: banded() = big honey stones in thin red brick + a double brick band every 2nd course (1024 per 4 m,
  seamless); drum + apse UVs fixed (were stretched 4x); relief blind arcades (blindArch) on the front flanks + both
  sides with windows, a dentil cornice, a plinth.
- Coffin: darker oak, moulded base + lid rim, ring handles; pall = crimson with ONE gold cross, thin gold border,
  fringe on the hanging edges only (the v3 stripes read as a suitcase).
- Rocks: dress.ts ROCK_GEO (smooth lumpy, detail 3) for the rock skirt, crags, rubble, fire rings (were faceted crystals).
- Set dressing (dress.ts): street stalls with striped awnings + baskets of fruit, amphorae/jars, crates, sacks
  (staticSack x 0.32: the sack mesh is unit radius), linen laundry across the street, a vine pergola, door awning,
  bracket lamps (lit at night), benches; forecourt candle stands (lit), pots, a stepped stone cross, loggia benches
  + jars, an icon shrine, a garden wall with pots; wall-walk braziers, throwing-stone piles, pitch barrels, spears on
  the parapet, banners on poles; long Byzantine banners down the curtain + gate towers; passage lamps, spear rack,
  bench; apron cart + goods, road cypress + olives, light grass (groundCover counts kept low: "little foliage").
- Groves on the hills doubled (260 -> 520 tries).
- Light/grade: day key + violet shade from Cat Army r15 (lit 1.52/1.42/1.26, shade .30/.30/.58), bluer Sicilian
  sky + fog, LOOK.day sat 1.12, new GRADE_SICILY (crisp curve, black knot .015); glow .45 -> .34, volumetric x0.7 day,
  x0.2 golden; night sat .6 -> .82 + a brighter moon key. Shot 11 golden sun at az 62 / el 12 (backlit was all violet).
- Bug: paint.ts rng() returned negative draws for negative seeds (NaN in basket/stonePile sqrt). Fixed at the source
  (positive seeds unchanged).
- Cast: HARALD hat wig -> lady + braids (ref 26 blond braids over the shoulders).
- Tour cam 5 moved down among the tents from the east (the road runs at x ~ -9 there).
- Stills: out/harald/world/v4/w_*.jpg; sheets: world/WORLD_SHEET_v4.jpg, world/CAST_SHEET_v4.jpg,
  world/WORLD_v3_vs_v4_vs_REFS.jpg. Old set file kept as src/videos/harald/sicily_v3.ts.txt.
- Not done: verifier (1 call left, kept for the final video per CLAUDE.md), audit_frames on v4; Etna plume card;
  the camp tour still has one tent framing the lens (foreground).

## 2026-11-06 World v5 (user on v4: "do the fixes, audit, edit cast sheet, better quality and body figures, designs; the
## church should also have an interior; the colors still feel off, not like the reference videos")
- Colour, measured against all 17 reference videos (10 frames each, scratch colstats.py): refs L10/50/90 22/49/76,
  shadow hue 261, hue shares orange 27 / yellow 4 / green 6 / blue 27 / reds 19 %. v4 was 36/63/81, shadow hue 306
  (lilac), orange 47 / yellow 13 / red 5. v5: GRADE_SICILY darker (ky .008 .062 .19 .455 .74 .905 1), shadow tint
  pushed blue, day shade (.24, .29, .60), limestone + paving + church stone greyed toward warm grey, grass a fresh
  green (#62944a; the olive measured as yellow). v5 measures 27/53/75, shadow hue 226-263, orange 41 / yellow 3 /
  green 16 / blue 25. Still short of the refs' reds (4 vs 19 %).
- Audit (bench_render --quick + audit_frames on f45/165/225): ink PASS, black point PASS, saturation PASS x3, shadow
  hue PASS x3 (v4 failed day hue + street saturation). FAIL by design: DOF (tour stills have cInf 0), faces behind
  merlons/tents in tour staging, and the proportion rows (they read the HaraldCast grid as the 14-cell model sheet).
- Cast v5 (toon.ts; backup toon_v4.ts.txt): moustaches now drawn (faceFront took o.moustache but never drew it: a
  handlebar polygon); the "helm" lost its mail-coif cheek panels (read as a grey beard ring) and is a lower cone
  with a riveted band (gold on the guards) - the whole face shows, like the refs' hats (top 25-40 % of the head);
  calmer mail rings; Vikings: 2 of 3 in coloured tunics (red/blue/green/saffron/purple/teal) with hem + neck bands,
  only every third in grey mail; guards in the open helm (gold band) + red quilted coat; townsfolk in saturated
  blues/reds/greens/saffron. Harald (ref 26): braids, handlebar, gilded lamellar edging + a gold chest plaque, wide
  belt with gold studs, the cloak's embroidered gold border.
- Church interior (church_in.ts, at CHURCH_IN [0, 0, -470], light "interior", tour shot 12, from ref 01 + Cefalu /
  Martorana): opus-sectile floor, painted-marble dados, a fresco band of saints, a gold mosaic frieze, a gold barrel
  vault with a starred blue crown band, 4 verde columns a side with gilt capitals under round arches, an apse with a
  gold-ground Christ in the half-dome, an altar, a carved walnut iconostasis (2 tiers of icons, gilded royal doors,
  a cross on top), 5 polykandela on chains (lit), 2 brass candle stands of 11 candles, a lectern + gospel book,
  benches, a red carpet, high windows with sun shafts. Its candle lights are always on.
- Fixes: tents culled at a lens take their clutter with them (tent() returns false); camp tent cull radius +1.6 m;
  ground tufts no longer pass under a high lens (nearLens without yTop); Etna smoke plume (7 soft puffs, NOINK).
- Sheets: world/WORLD_SHEET_v5.jpg (12 sets), world/CAST_SHEET_v5.jpg, stills world/v5/w_*.jpg, audit world/audit_v5.
- Not done: verifier (1 call kept for the final video); interior has no sun-shaft check by eye at full res.

## 2026-11-06 World v6 (user on v5: "the church isn't looking any good" + a new reference painting (Romanesque basilica:
## timber truss roof, columns, sun shafts, banners, apse fresco, drapes, flowers, chandelier, benches); "many elements
## need to be 3d instead of 2d"; use the cartoon skill + the ref videos; Opus verifier on the sheets)
- Skill + LESSONS.md re-read (LESSONS §8: a card prop touching 3D reads as "going through": make it 3D).
- church_in.ts rebuilt (old one kept as church_in_v5.ts.txt): nave of 6 carved columns a side (plinth, torus base,
  tapered shaft, cushion capital + leaf ring + volutes + abacus), spandrel walls whose outline IS the arch, voussoir
  rings on both faces, a clerestory cut through the walls, lean-to aisles with windows + frescoes + banners, an open
  timber roof (tie beams, king posts, struts, principal + common rafters, purlins, ridge, plank deck), gabled end
  walls, a stepped round-arched west door, the triumphal arch (voussoirs, two framed frescoes, a round window,
  engaged columns), the apse (blind arcade of small columns round 6 glass lights, a half-dome with Christ in a
  mandorla), 3 sanctuary steps, the altar (frontal, cloth, 4 candlesticks, cross), red/gold drapes on a rod, 4 vases
  of flowers, 2 iron candle stands, an iron chandelier ring of 10 candles on chains, 12 benches, candle stands, a
  lectern, a font. Camera 12 = the ref's view down the nave from the west door.
- Real sun shafts: sun az 58 / el 55 through the clerestory; world.ts hazeDir follows the real sun inside; Bridge.tsx
  volumetric x15 for interior. Debug chain (why no light): the 1 m reveals shut out the steep sun -> upper walls
  0.6 m, windows 1.4 x 3.1 m set at 9.1 m. Also: shape holes must stay inside the outline (y -0.25 vs -0.3) or the
  triangulator drops them; roof timbers + decks seen from below need bottom faces; slabs built from end points
  (slab()) instead of Euler pitches.
- Interior light: lit (2.15, 1.78, 1.25), shade (.44, .39, .45) violet (audit hue was 20 = brown), LOOK sat 1.12,
  grade GRADE_SICILY at strength 1.
- 3D instead of painted cards (dress.ts door3D / window3D / slit3D): every town-house door + window (dark opening,
  stone jambs + arch or lintel, sill, slatted shutters swung open), the stair doors, the church door, its two-light
  window, the drum + side windows, the postern, every arrow slit on walls and towers.
- Stills: out/harald/world/v6/w_*.jpg, WORLD_SHEET_v6.jpg; sbs sheets SBS_v6_interior / _world / _cast.jpg.
- Opus HIGH verifier (user-requested, on SBS_v6_interior / _world / _cast): colour 7, lighting 6, ink 7, textures 6,
  characters 7, depth 6, composition 6. Fixed from its list: church-exterior lens sat INSIDE the town house at
  (6.4, -0.4) (the full-height line + teal strip) -> new lens 32 deg off the front; interior DOF cInf 7 on the near
  group, warmer amber stone, bigger banners, shafts x22; procession bier lowered onto the shoulders (+1.18), the
  cypress behind the canopy removed; guy ropes built without shadows (dress.ts NOCAST: their stripe shadows read as
  floating streaks), stronger tent canvas (seams, muddy hem); a ref-camp clutter cluster (fire, bench, shield +
  spear racks, barrels, firewood, crates, shields) in the day lens; helmets varied (steel / iron / bronze / black);
  the monk's kalimavkion rounded.
- Audit after the fix round (f195/135/345): saturation PASS x2, interior .37 FAIL; shadow hue on these three frames
  344 / 70 / 340 FAIL (single frames; all 12 sets together measure shadow hue 264 vs refs 261, L10/50/90 26/52/75
  vs 22/49/76); camp-day ink 38 % (a big plain lawn). Not re-verified (no second verifier call yet).

## 2026-11-06 World v7 (user on v6: "not approved, do an Opus verifier again and reach 8 on all; some elements are not
## built, especially the props"; user napping, working through)
- Props built as real 3D from the user's prop sheets (study/PROPS_REFS.jpg): new src/videos/harald/kit3d.ts = domed
  round shields with steel bosses + rims (6 designs incl. hacked debris shields), curved kite shields (3), Dane axes,
  arming swords, leaf-blade spears, broken spears, a Byzantine trumpet with hanging banner + tassels, Norse war horns
  (swept tube, iron bands, strap), processional crosses (bottony buds, red boss, knop), censers on 3 chains with pierced
  lids, icons in raised frames (+ easels), a gilded church-shaped reliquary on poles, brass candlesticks, jewelled gospel
  books, struck coins + an open pay chest of coins, the forged iron bar (chisel foot, eye, collars), a rebuilt burnt ram
  (bark log, iron cap + straps, rope slings, spoked wheels), weapon rack, trestle table. propGold/propBrass/propCoin
  are METALS (sun highlight). Backups: *_v6.ts.txt.
- sicily.ts: every shield (racks, camp, debris) is the new 3D shield; ram + iron bar replaced; banners got gold ball
  ends + cords + tassels; the canopy valance swags + corner tassels.
- New sets + tour shots 13-15 (TOTAL 15 x 30 f): 13 the chief's arms by his tent (rack, table of horns/trumpets/swords,
  kite + round shields, pay chest; Harald + a horn Viking), 14 the vestry kit in the forecourt (red-clothed table with
  gospels + candlesticks, icons on easels, censers on a stand, crosses in a rack, reliquary on trestles; priest + monk),
  15 the siege debris round the ram. Sun is camera-relative: ~150 = 3/4 key from behind the lens (58 backlit it).
- Stills out/harald/world/v7/w_*.jpg, WORLD_SHEET_v7.jpg, SBS_v7_props.jpg. Audit (375/405/435): ink PASS, sat PASS,
  shadow hue FAIL on 13/15 (dark wood = darkest pixels), the usual by-design FAILs.
- Verifier 1 (world/v7/reports/VERIFIER_1.md): colour 8, lighting 7, ink 7, textures 7, characters 7, depth 6,
  composition 6, props 5. Fix round 2 done (see the report), verifier 2 running.

## 2026-11-06 Resume after the credit cutoff
- Verifier 2 never finished. story.ts camera 13 had been left on a // DEBUG close-up inside the horn stand: restored to
  [17.2, PLAIN_Y + 2.0, 117.6] -> [15.0, PLAIN_Y + 0.55, 112.8], 48. tsc clean.
- Fresh stills from the current code: out/harald/world/v7b/w_*.jpg, WORLD_SHEET_v7b.jpg, SBS_v7b_world.jpg (vs refcontact),
  SBS_v7b_props.jpg (vs study/PROPS_REFS.jpg). Verifier 2 (Opus high) running on these.
- Verifier 2 (world/v7b/reports/VERIFIER_2.md): colour 8, lighting 7, ink 8, textures 8, characters 7, depth 7,
  composition 6, props 6.
- Fix round 3 (backups *_v7.ts.txt / kit3d_v7b.ts.txt): ram = warm bark texture (grain, rings, knots), lopped branch
  stubs, a pointed iron head (was a blunt cap = "cannon"); gate bar lighter iron #78727c, k 2.2; gate guards moved
  behind the coffin, 3/4 to the lens, a guard + a townsman; camp Viking v2b 3/4; shot 11 golden -> day sun [150, 38],
  palm at (33, 46) cut (grey smudge on the aerial); cameras: 1 look y 11, 2 pushed back to (6.8, 1.6, 39.5) fov 54,
  3 fov 60, 8 look y 4.8, 9 look y 2.1, 10 look y 3.4, 14 lower + tighter (the cypress behind read as a hanging blue
  cylinder). Stills world/v7c/, WORLD_SHEET_v7c.jpg, SBS_v7c_world/_props.jpg. Verifier 3 running.
- Verifier 3 (world/v7c/reports/VERIFIER_3.md): colour 8, lighting 7, ink 8, textures 8, characters 7, depth 7,
  composition 6, props 7. Stopped here for the user's call (3 verifier calls spent vs the 2-call rule).
  Note: V3 says the left leaf is "missing", but it is the studded leaf on screen-right (the camera faces +z);
  V2 had the golden aerial removed for its lilac wash, and V3 now asks for a golden exterior.

## 2026-11-06 Fix round 4 (user: "do one more run of fixes then we can move towards the storyboard") -- no verifier call
- From VERIFIER_3 (backups *_v7c.ts.txt): gate bar warm iron #7d7068 + in build.ts METALS (sun highlight); guards vary
  hat helm / nasal / helm / cap / bare by v % 5 and build stout on v % 3 === 1 (toon.ts byzGuard: applies everywhere);
  monk habit dark plum #4a3048; wall-walk crowd (shot 3) + church forecourt ring (shot 7) turned 3/4 to the lens; shot 10
  procession = golden, sun [150, 24] ([120, 16] read as a lilac wash); near layers (sicily.ts "v7c verifier"): a dropped
  round shield + broken spear before the gate (shot 9), sacks / basket / crate in the street (shot 8), cart + firewood +
  sacks in the camp (shot 5). Props closer than ~5 m fall below these tilted-up frames.
- Not done: shot 1 near layer (terrain height at the lens unknown), shot 2/3 near merlon + far landscape layers,
  darker gate tunnel. Stills world/v7d/, WORLD_SHEET_v7d.jpg. tsc clean. Next: the user's storyboard + VO.

## 2026-11-06 v8: castle variety pass (user: "the castle looks too uniform ... in the castle video theirs looked unique, even
## the textures" = ref 07 "The Ancient Jar That Warned an Empire", castle at ~15 s, 27-29 s, 45-49 s) + the open items
- Skill + LESSONS.md re-read. Ref 07 castle: light clean cream-grey ashlar of mixed block sizes with a few blue-grey
  blocks, crisp joints, little moss; blue slate CONES on round towers, pyramids on square ones; towers all different
  heights; machicolation slots under the crenels; big red banners. Frames: world/v8/ref07/.
- sicily.ts (backups *_v7d.ts.txt; script scratchpad castle_pass.py): limestone(v) = 3 stones (STONE_V: walls / towers
  big warm-cream blocks / old keep + passage small grey), tuned light + clean toward ref 07; slateHD shingles;
  roundTower/squareTower options { v, corbel, roof }: cones on 3 corner towers + the keep turret, a pyramid on the
  west mid tower and the right gate tower (gate towers no longer twins: +1.4 m), corbels on the rest; corner towers
  r 3.9-5.0, h 13.2-15.5; merlons vary in height/width with ~1 in 9 hacked down; battered buttress piers on the N/E/W
  curtains (south face kept clear for the ladders); the keep in the old grey stone with a coned corner turret.
- Open items: darker gate passage (old-stone lining + vault tinted #8c8292); shot 1 stone pines framing the bottom;
  shot 2 raven standard on the apron ~8 m out (5 m read as a cut-off blob); shot 3 pan reverted (it pulled a guard
  into the edge). byzGuard got cap colour #8a2a34 (the "cap" hat crashed HaraldCast without it).
- Audit (15/45/315): ink 25 / 72 / 42 % (wides lose far ink), sat PASS x2, shadow hue FAILs = shaded grass, bench
  light labels + sheet proportion checks by design. Stills world/v8/, WORLD_SHEET_v8.jpg, SBS_v8_castle / _rest.jpg.
  One Opus verifier (high) running.
- Verifier 4 (world/v8/reports/VERIFIER_4.md): colour 8, lighting 7, ink 8, textures 8, characters 7, depth 7,
  composition 7 (+1), props 8 (+1), CASTLE 7. Its castle list (twin drum gate towers, stepped curtain, cool/warm stone
  split, quoins + base course, closer shot 1) is not done yet: waiting on the user.

## 2026-11-06 v9 (last world round for now; user: castle round 2 from VERIFIER_4 + "smooth texturing, almost shiny and
## glossy in the reference videos ... real but 3D-like good textures"; skill + 1 verifier)
- Gloss: build.ts GLOSS table -> Phong sheen per family (slate/dome tiles #56607a s34, iron/steel #7a7e88 s40, paving
  #3c3832 s24, dressed stone #2c2822 s20, plaster/terracotta #24211c s14, varnished wood/leather/painted props #3a3228
  s22); grass, foliage, cloth, canvas, banners, cards stay matte. Ref frames: world/v9/ref07/g_*.jpg (the jar + throne room).
- Castle (sicily.ts, backups *_v8.ts.txt, script scratchpad castle_pass2.py): gate recessed between twin drum towers
  (r 2.8, GT_H + 3.2, cones, corbels, red hanging banners), emblem plaque (red shield, gold cross + crescents) + 2 cross
  slits over the arch; stone split = warm beige curtain / cool grey-white towers; corner quoins on every square tower
  + a darker plinth (not on the gate towers: it would jut into the passage); darker old-stone talus; raised north
  curtain section x -14..2 (+2.4 m) with its own crenels; 2 new north wall towers (16.5 m with corbels, 12.6 m with a
  timber hoarding gallery under a tile lean-to); nave crowd (shot 12) 3/4 to the lens.
- Shot 1 = [-44, 20, 70] -> [0, 6, 6] fov 50 (castle fills the top half); stone pines moved to its frame; siege litter
  on the slope (2 thrown-down ladders, 8 shields, 6 broken spears, 12 arrows, stones) in the visible band 30-44 m out.
- Audit (45/225/405): ink 65 / 88 / 87 % PASS, black point PASS, sat 0.404 / 0.483 / 0.525 (f45 just under 0.408:
  the lighter gate stone), no lens inside geometry; face-blocked = the gate guard behind merlons (by design).
  Stills world/v9/, WORLD_SHEET_v9.jpg, SBS_v9_castle / _gloss.jpg. Verifier 5 (Opus high) running.
- Verifier 5 (world/v9/reports/VERIFIER_5.md): colour 8, lighting 7, ink 8, textures 7, characters 7, depth 7,
  composition 7, props 8, CASTLE 7, GLOSS 6 ("sheen hard to see"; castle shapes now near the ref in 315 + 75).
- Fix pass (material values only, no 2nd verifier): gold / brass / coins = hot highlight #fff0b4 s44 (build.ts
  GOLDISH, also ciGold + sicGold); paving + the nave floor #7a7064 s46 (a visible streak); dressed stone #3a3530 s26
  (+ church interior stone); varnished wood #5a4c3a s30 (+ church benches/doors/timbers); tower stone warmed + ~10 %
  darker. Stills world/v9b/, WORLD_SHEET_v9b.jpg. Not done from V5: per-stone bevel/jitter in the ashlar texture,
  f15 closer + litter nearer, f45 shadow block + bigger gate figures, f75 helmet at the edge.
- Next: the storyboard (user: this was the last world run "for now").
- Character highlights (user: "you forgot the highlights that characters should have"): toon.ts bodyFront `dress`
  branch (every robe / tunic: Vikings, guards, priests, bishop, monks) used a flat gradFill; now p.crescent with
  SH_BODY_C + the pale lit-edge strip (round-6 look), also the under-tunic (backup toon_v9.ts.txt). Cast sheet
  world/v9b/cast_0.jpg; all 15 stills re-rendered (world/v9b/, WORLD_SHEET_v9b.jpg). Lesson added to the skill's
  LESSONS.md §4b. Side-view robes (bodySide) too. The catarmy + weinsberg engines still have the old dress gradFill.
- Norms (user: fixes must become the skill's norms): LESSONS.md §9 (Harald world build) + SKILL.md "THE SKILL GROWS"
  + gloss/highlight standard; ported to the source engine src/videos/catarmy: robe crescent (front + side) in toon.ts,
  GLOSS table + GOLDISH hot gold in build.ts (patterns cover Cat Army + Harald keys; Harald's table synced). Backups
  backup/catarmy_*_pre_norms_20261106.ts.txt, SKILL.md.bak_20261106, LESSONS.md.bak_20261106. CatArmy f300 renders OK.

## 2026-11-06 Storyboard + VO arrived (user: "VO vikings.mp3" + D:\davinci videos\AUdio Cleanup\S.Board.txt; "majority
## continuous camera movements like the wife video", some sections left open, night relighting, character/prop/place add-ons,
## "use proper characters, no random rectangle cutting off parts of a character")
- VO -> public/harald/voice.wav (48 kHz mono, 59.7 s); word times faster-whisper large-v3 CPU int8 -> words_raw.json,
  copied to words.json (258 words, last word ends @1781). VO omits "Their chief had never been sick" and the
  "I'll bury him!" argument; it says "Then they blew" (not "the Vikings").
- Plan: out/harald/PLAN_v1.md (13 takes A-K, frames per word, gap proposals in bold). Waiting on the user's OK before
  building (skill: plan approved before animating).

## 2026-11-06 r1 animation (user: "use the cartoon updated skill to animate properly, majority continuous camera movements
## like the wife video ... relighting work because of night scene ... proper characters, no random rectangle cutting parts")
- VO: the user then sent "VO viking fixed.mp3" (61.1 s, with "Their chief had never been sick"); words.json re-timed from it
  (faster-whisper large-v3; "even an inch" hand-fixed). MOUTH flaps regenerated from public/harald/voice.wav.
- Plan: PLAN_v1.md (takes A-K). story.ts rewritten (tour kept as story_tour.ts.txt; other r0 backups *_v9b.*.txt):
  12 shot ids, dissolves only at memory / night / church / grave / queue / back to day; shots 8-12 = ONE take (shared
  GATE_KEYS + one world sun `sunW`). Composition id now "Harald" (Root.tsx).
- New engine bits: ShotDef.sunW (world sun across shot ids), ShotDef.show/hide (named set groups: ladderPast,
  buildPast, nowOnly), memAt + Bridge.tsx CSS memory look (saturate .45, sepia .3), light "nightin" (moonlit church,
  candles, blue shafts), world.ts poseDyn (moving coffin, canopy, 2 iron bars, gate leaves on pivots, timelapse courses).
- sicily.ts: coffin/canopy/bars/leaves are DYN groups (statics removed); the wall-foot litter in group nowOnly;
  memory ladders; the timelapse skin (15 courses) + scaffold + block piles; the coffin INSIDE the chief's tent on
  trestles + 2 candles; the chief's tent turned to face the castle (yaw PI had the closed gable there) and never culled;
  the apron raven banner + the left door brazier + south-west rock skirt removed (lens paths); graveSet at GRAVE.
- toon.ts: hold "block", outfits labourer(v), OVERSEER. cast.ts: stage() rewritten (tour staging -> cast_tour.ts.txt):
  laughers, climbers/fallers/archers + arrow cards, labourers + whip, spy sneak/peek/run, bishop, bubble gag (offscreen
  bodyFront split at the neck), grave chief (leaned card), queue, 99 priests (march out, crosses up, turn, lead,
  sing + notes, lead on into the street, panic), bearers (dip/lift/carry/set across/horn line/charge), canopy bearers,
  banners, the joker, the army (120, 20 hop the coffin), Harald's charge, the leaf pushers (side push pose).
- Sound: audio/harald_sound.py (SFX only, -19 dBFS peaks; trumpets/horns, roar, hymn, slam, bar clank, laughs).
- Stills rounds a-d fixed: grave earth white (rockHD map), chief lying across the coffin (lens must be offset along the
  coffin's axis: the card leans away from the lens), scaffold + boulders in the timelapse lens, crane height over the
  merlons, lenses inside the priest column (priests now lead on 6.6 m), trumpeters hidden (horn line on the town side),
  a blank frame at 1770 (pull-back through a house: rise first, then back).
- Render: out/harald/r1/render_chunks.sh (1080p).

## 2026-11-06 r2 (resumed after the credit cut-off; user: "check and work again using the skills and references")
- r1 video (r1/Harald_r1_1080p.mp4) was rendered from the bundle built at the start, so the last two fix passes of r1
  (tent yaw, no scaffold, whip at 916, bearer/canopy lens fixes, gatehouse arc) were never in it. Fresh stills sheet
  (r2/sheetA/B.jpg, 41 beats) of the current code found: drum-tower frame @185, spy peeking at blank canvas @500-528,
  bubble half off-frame @630, grave = cream slab @660-735, wall frame @1460, navy post across the lens @1670/1710,
  green blob bottom-left @185-215, blank blue cloth @1740.
- Fixes: dress.ts chief tent has no opaque door panel; SPY_KEYS end at the door edge [6.95, 110.4] + lens
  [7.3, PLAIN_Y+1.6, 105.3] -> [7.85, .., 114.4]; bubble push 604/22; laughers->ladders = whip pan (key 172/10 +
  WHIPS 177); 1446 fly C [1, 34, 31] lookBy .85 landing on the town side [-1.6, 9, 8] look [-0.3, 2, 16.8] (1484 key
  same); world.ts hideNear exempts graveSet (it hid the merged pit earth); awning moved 12.7 -> 7.6 (its posts stood in
  the J lens); K retreat x 0.9..1.6 (clear of the stall); laundry lines at z 2.6 / -0.9 removed; wall-foot bushes
  skip x -26..-6 + sight lines; hill trees in a sight line go to a dummy batch (same rng order); apron olive
  (-11, 36) -> (-17, 39) (the blob); stone pines (-14, 42.1) / (-11.2, 39) removed.
- Backups: backup/harald_{dress,story,world,sicily}_pre_r2_20261106.ts.txt. Stills: r2/s, s2, s3, s4 + sheetA-H.
- No engine port: hideNear / dress kit / fly landing live only in the Weinsberg-Harald engines (catarmy has none).
  Rules -> skill LESSONS.md §11.
- Render: out/harald/r2/render_chunks.sh (R=r2, 1080p), mix.wav copied from r1 (timing unchanged).
- r2 verifier (Opus high, SBS_r2.jpg + whole-video grids): colour 7, lighting 6, ink 7, textures 6, characters 7,
  depth 6, composition 4, story 4. Checked at full size: gates OPEN at 400-420 in the video (stills shut) = the DYN
  global bug (two Worlds after a dissolve) -> world.ts this.dyn/this.pennants; chunks 0/300/600 re-rendered. Reveal
  1475-1560 does not show the bar against the doors (bars read navy in the passage shade). Fly 1228: C [-1, 38, 27]
  lookBy .85 (it grazed the right tower's slate roof). render_qa: pops 95/304/1526-29 = a dissolve start + the "jammed"
  kick (looked fine at full size); its push/glide metrics are bench-only.
- GPU: bridge-stills.mjs now launches the NVIDIA-pinned chrome-headless-shell (user: "use my gpu to render not cpu").

## 2026-11-07 scene A rebuilt (user: r2 "piece of shit"; scene-by-scene fixes)
- v1: user's camera (front-on -> hover over the coffin -> left to eye level on the spokesman + a new gate man (byzGuard 7
  at GATEMAN) -> crane to the laughers); column on pathX + turned along the road (world.ts coffin yaw); cInf ≤ 2;
  fov 50-54; air: WINDY capeSway, banner `wave` (toon.ts WIND), step dust, fxLeaf leaves.
- v2/v3 (user: flicker, timing, cluttered laugh shot + cut-offs, walk offsets/micro-motion, the town looks small):
  camera speed measured from the camera (scripts/camspeed.ts.txt): 142/150 px/f peaks -> 59/64; hover on the LEFT
  (escorts + raven moved to the right), rise-first hover, one explicit crane path (back off, then rise), creeping holds;
  motionBlur (story.ts) + Bridge.tsx blur; step offsets + walking micro-motion in put(); fxPuff fades in; bigTown group
  (sicily.ts, shown in shot 1 only); laugh shot centred fov 40 at ~10 m.
- Clips: out/harald/sceneA/v1-v3/Harald_sceneA_v*.mp4. Backups backup/harald_*_pre_sceneA*_20261107.*.txt.
- Not yet ported to catarmy (waiting for the user's OK on scene A): motionBlur, walking micro-motion, WIND/capeSway, fxLeaf.
- v4 (user on v3: too slow / off timings / coffin framing / too much blur on the talker / super slow crane / mountain
  backdrop / the wall support flickers on the crane / too much movement): 4 beats = quick move + hold (camspeed peaks
  127 / 114); front-left 3/4 opening on the coffin; lighter motionBlur; shadow frustum fixed per shot + texel snap
  (world.ts shadowR, also ported to catarmy/world.ts, CatArmy f300 OK); sicily.ts mountains ring. Clip
  out/harald/sceneA/v4/Harald_sceneA_v4.mp4.
- v5 (user on v4: "the hook scene still has the flicker", v3's continuous start + smoothness, v4's pace and talker
  beat are good, the coffin centred from the top, soldiers clip the coffin):
  - flicker: scripts/flicker_map.py on v4 -> the laugh hold's crenel floors and far walk edge = gatehouse front blocks
    coplanar with the fill (both WALK_Y + 1.6); fronts now WALK_Y + 1.67 (sicily.ts gatehouse front()).
  - camera: one glide from f0 (A [-2.6,3.4,28] -> hover Pp(x-4, 9.8, z-3.6), rise 26 f, slide 40 f, look on the coffin
    centre pushed HOVER_LEAD 0.75 m past it), talker leg f46 dur 40 (peak 122 px/f, lands f86), crane unchanged.
  - bier: BEAR dx +-0.86 (poles +-POLE_X 0.62), BIER_Y 1.10 (coffinAt + world.ts), hook bearers in the coffin's frame
    with an abs hand on the pole, lens-side bearers `pull` 1.3 (new Place/Opt field, world.ts homothety; ported to
    catarmy cast.ts/world.ts). Open: shots 8-12 bearers still use CARRY_R/L (hand on the outer side): give them the
    same abs grip when we reach that scene.
  - clip out/harald/sceneA/v5/Harald_sceneA_v5.mp4; backups backup/harald_*_pre_sceneA6_20261107.ts.txt.
## 2026-11-07 scene B v1 (user on v5: "good enough", then: move to the broken ladders after the laugh (v5 sat static ~2 s),
## smooth, the hung ladders moving in the air, a low-to-high POV; the memory climbers look stupid, archers unseen, dull)
- Shot table: 167-179 whip past the west drum (WHIPS 174) -> 179-214 crane down from a high curtain view (hung ladders +
  the foot pile) to a lens 0.45 m up, 5.4 m off the wall, looking up past 35 deg (real tilt, ref Castle_walls_in_Sicily)
  -> 210-240 low track west -> 238-284 memory: the lens rises + backs to 12 m / 13 m out over the climbers to the archers.
- Set: sicily.ts HANG (4 hung ladders on hooks, DYN.hang pivots inside nowOnly), a debris lane (x -23..-10.5: no litter
  past z 25, no leaning ladders) + a 7-ladder heap at the wall foot; world.ts swings them (gust + flutter + sway + twist).
- Cast (case 2): climbers facing the wall (facing 0) at their own pace with a rung cycle, top men hack at the parapet,
  aimed arrows -> 4 f startle -> fall; 5 archers in the crenels (merlons sat on two of the old 4), draw/loose/recoil;
  men at the ladder feet moved off the lens path, shields up, axes pumping.
- Camspeed: peaks whip 366, crane ~16, track ~37, memory ~145; no stops. Clip out/harald/sceneB/v1/Harald_sceneB_v1.mp4.
  Backups backup/harald_*_pre_sceneB1_20261107.ts.txt.
- scene B v2 (user: "its good but my eyes is having a little hard time to focus ... motion and animation wise its
  great"): hero per beat. HANG gets `hero` (x -16.3 whole ladder: only it casts a shadow, swings x1.25; others moved to
  -11.4/-21.4/-24.6, x0.55, no shadow); ladderPast split so only ladder 2 casts; banners -20/-12.5 -> -27.2/-9.2; low view
  looks at the hero ladder; the memory lens follows climber 5 (story.ts climbH + MEM_HERO, shared with cast) up ladder 2
  to the archer above him (look rises to their midpoint), creep from 276, hit 280, fall on "month"; climber 4 removed;
  DOF cInf 0.9 (low view) / 1.5 (memory, on the hero). Clip out/harald/sceneB/v2/Harald_sceneB_v2.mp4.
- scene B v3 (user on v2: the hard-to-focus part was the coloured shot, ladder slightly left; liked v1's memory attack,
  liked v2's coloured shot): kept v2's present (hero hung ladder centred, spread ladders, banners moved), restored the v1
  memory (wide rising lens over the attack from v2's centred look, every memory ladder casts, climber 4 back, cInf 0).
  Clip out/harald/sceneB/v3/Harald_sceneB_v3.mp4.
- 2026-11-07 APPROVED: scene A v5 ("good enough") + scene B v3 (frames 0-305: the hook, the laugh, the ladders, the
  memory). Approved code snapshot: backup/harald_{story,world,sicily,cast,toon}_approved_sceneB3_20261107.ts.txt. Next: scene C
  (the timelapse wall + the gate closing, shot 3 f300-422), scene by scene as before. Open item for later scenes: the
  shot 8-12 bier bearers still use CARRY_R/L (give them the abs pole grip + pull from the hook).

## 2026-11-07 scene C v1 (user: "in the 3rd scene move the camera to an aerial view and transition it to coloured when the
## camera starts moving to aerial, show the castle area, a golden highlight animation to show the wall thickness, then back
## to the gate and closing it; behind the castle an ocean cliff with ocean physics; physics on other elements"; then mid-build:
## "no i dont need that timelapse instead start it directly after the b scene")
- Shot table (shot 3, f300-422, ONE move, story.ts `sceneC`): 300 the lens leaves scene B's last framing (endB = CAMS[1] key 238
  landed; 8 f dissolve memory -> present at the same framing) and backs off + rises first (r over 20 f, el over 14 f), then swings
  west round C_P [-24, 1, -12] (az over 30 f) to an aerial over the sea west of the headland (az -105, el 44, r 150, fov 58);
  memAt ramps the colour back 298-322 as it lifts; 322-372 slow drift; gold trace 336-353 ("thickest"@326 .. "Sicily"@352,
  pulse 352, fade 358-372); 358-398 the descent: swings round to the gate's front while still high (az leads), the orbit
  centre goes onto the gate axis first (x over 18 f), then shrinks + drops to eye level (lands 398); leaves shut 388-410, slam 411.
  Camspeed peaks 45 (rise) / 45 (descent), no dead stops.
- No timelapse: shot 3 hides buildPast + ladderPast, shows the present (nowOnly); cast case 3 is empty.
- New file sea.ts: buildSea (one 3200 m warped grid, 1.7 m cells at the headland; Gerstner swell in the vertex shader, 4 waves
  per pixel for normals / crests / whitecaps, surge foam band at the cliff foot + incoming foam lines, turquoise shelf, sun
  glints in HDR, fog; uTint per light), buildCliff (rocky lip 5 m inland -> 3 m out over the terrain's step, 8 ledged strata
  down past the seabed, winding checked so normals face the sea, foot boulders), buildSpray (ballistic droplet bursts at the
  cliff foot), buildGold (gold coat on the curtain tops + both faces from the gate towers round to the north wall: edge lines,
  measuring bars, running head), buildDust (drag + settle particles: the slam dust under the leaves and off the arch).
- story.ts cliffZ(x) (mirrored in GLSL): shore ~14 m behind the north wall, turns south ~13 m off the west wall, runs off SW.
  sicily.ts: terrainY = seabed seaward of it (landY = the old ground), the old east sea plane removed (the new sea covers it),
  trees / crag rocks / terraces in the sea go to dummy batches (rng order kept: scenes A + B unchanged, checked f150 + f280).
- Shot 3 sun [-0.45, 0.76, 0.47] (lights the west cliff face); world.ts fog pushed out with lens height in shot 3 (a 130 m
  lens read milky).
- Stills rounds: v1 (aerial saw only land; descent skimmed the drum; puff cards at the gate = cream beans), v1b (no timelapse;
  cliff face inland-facing = dark slab + terrain slivers through it; rise over the SW tower top), v1c (face 3.4 m out, flipped;
  shore closer), v1d (rise backs off first; descent centre on the gate axis first).
- Sound: harald_sound.py C section rewritten (rise whoosh, surf crashes + wash, breeze, gold shimmer ticks, dive whoosh,
  creak, slam + dust); mix out/harald/sceneC_v1/mix.wav. Backups backup/harald_*_pre_sceneC1_20261107.*.txt.
- Clip out/harald/sceneC/v1/Harald_sceneC_v1.mp4 (f270-429, 160 f, mix sceneC_v1). Last fix: shot 1's framing stone pines
  (-28.8, 31.9) / (-31.6, 35.2) are now group `hookPines`, hidden in shot 3 (green balls under the rise). render_qa: no
  black / white / frozen / pop frames (push + glide metrics are bench-only). Awaiting the user's notes on scene C.

## 2026-11-07 scene C APPROVED; scene D v1 (user: "did not like the spy walking like that ... hiding behind a few things then
## moving till he reaches the tent ... make the tent entrance clothing interactive so the character actually slides the cloth
## ... lack of lighting in the scene as well as inside the tent ... the camera angle and the character is also a bit glitchy")
- Approved scene C code: backup/harald_story_approved_sceneC_20261107.ts.txt (+ the pre_sceneD1 backups of story/cast/world/
  sicily/dress/lights/toon).
- Staging (story.ts SPY_KEYS, quadratic dashes round the covers): the door ahead in depth from frame 0; back pressed to two
  barrels facing the lens (screen right), peeks out toward the guard's side on "spy" -> tiptoe scurry 438-460 to a crate stack
  (screen left) right in front of the dozing guard (SPY_DOZE, his head comes up 455-467, the spy ducks with a shock face) -> a
  dart past the guard 472-492 to the door -> he takes the near cloth's centre edge @497 and pulls it toward himself while
  stepping back (hand stays in reach); the gap opens at the centre, past his right shoulder.
- Door cloth: dress.ts chief door 0.3 w, no tied-back flaps; two half cloths (sicily.ts `dynFlap` posed per frame by world.ts,
  `storyFlapR` static) from story.ts flapPoint/flapGrip (free edge slides <= 0.75 m around hand height, folds + pull-out, a
  breeze on the hems, 5 cm overlap at rest so the slit never flickers); cast.ts pins the spy's abs hand on flapGrip.
  hideNear exempts both cloths by mesh name (traverseAncestors skips the mesh itself).
- Camera (story.ts spyTake): ONE Hermite glide through timed knots, independent of his stop-and-go (the old lens was keyed to
  spyCamp(f-3) behind his back); fov 52, cInf 1.6 / 1.4; lens path kept >= 0.9 m off every cover.
- Light: ROOT CAUSE dress.ts flame(): a `//` comment had swallowed `l.position.set(...); lights.add(l);` so NO fire, torch,
  brazier or candle lit anything since v4a. Fixed (flame/torch take R, I). Night preset brighter (lit .92/.98/1.55, shade
  .27/.26/.56, hemi .55); torches flank the door (R 6, I 1.1); four candles (I .75) + a ridge lamp (I .7) inside; a spill light
  just inside the door rising with the opening + a ground glow pool (no halo card: it washed the room out); a muted red rug
  inside, no grass tufts in the chief tent.
- Glitch: the spy's hood showed bare skin (white disc) between ~96 deg and the full back view (toon.ts backCol); hooded/veiled
  heads now covered from 96 deg. Ported to catarmy/toon.ts.
- Sound: audio/harald_sound.py D1 rewritten (snore + snort @456, tiptoe scurries, back-to-cover knocks, cloth sweep @497,
  room hush); mix out/harald/sceneD_v1/mix.wav.
- Stills rounds out/harald/sceneD/s1-s5 (door hidden by hideNear, lens over the barrels, spy through the barrels, arm bar,
  washed interior, peek off-frame). Clip out/harald/sceneD/v1/Harald_sceneD_v1.mp4 (f404-560). render_qa: no black / white /
  frozen / pop frames (push/glide metrics bench-only). Awaiting the user's notes on scene D.
- NOTE: enabling the flame lights also lights every night fire in the camp + wall braziers; scenes A-C are day (night group
  hidden), the church (nightin) is far from them. Not re-checked: the night church shot (id 5) with the extra point lights.

## 2026-11-07 scene D v2 (user on v1: "the walking feels way too fast ... make it walk suspiciously, sneaking way", "inside the
## tent there are some clipping ins so make the tent bigger and make it look like a chief tent")
- Sneak (story.ts sneakU + SPY_KEYS): ~1 m/s instead of v1's 4 m/s mean / 6 peak. Long slow steps (stride x1.3, SPY_STEP 0.62 m,
  phase on metres so feet stay planted), each a surge that drops to ~20 % speed as the foot plants; crouch .42, paws up, eyes
  sliding side to side on a 9 f sine with a small head turn. Covers moved closer so it fits the line: barrels [5.15/5.72, 108.2]
  -> crates against the tent front [6.1, 109.12] (second crate to -x, clear of the path) -> door; walks 432-462 + 470-497,
  he freezes at the crates (shock) while the guard (now [8.75, 108.95], in front of the far cloth) wakes 457-468.
- Chief tent: CHIEF_W/L/H 7.4 x 9 x 5 (was 4.8 x 6.6 x 3.6: mourners' heads went through the slope), door half-width 1.35 (TDOOR_*
  derive from it); muted red bands + a gold-diamond red hem (chiefTex; the first 48 px bands at .88 swamped the frame); raven
  banner on a pole over the front gable; 5 shields along each side; inside: carved high seat with gold knobs + fur, two shields
  on the back gable, the pay chest, a weapon rack, a 4.6 x 7.2 rug, mourners at +-1.4 (clear of the candles), ridge lamp
  I .85 R 8.5. Interior props are their own group `chiefTentSet` (hideNear dropped the rug as a small prop near the lens).
  Racks, crates, banners, torches re-placed round the bigger footprint; groundCover excludes the whole tent.
- Ink flicker fixes: the cloth's fixed edge tucks 10 cm behind the gable panel (3-8 cm proud = a dotted door-frame line); the
  door torches + ridge banner pole in NOCAST (thin moon shadows); chief guy ropes 3 cm.
- Sound: D1 steps retimed to the plants (447, 462, 484, 497, 514), snort @458; mix out/harald/sceneD_v2/mix.wav.
- Clip out/harald/sceneD/v2/Harald_sceneD_v2.mp4 (f404-560); render_qa clean. Backups backup/harald_*_pre_sceneD2_20261107.ts.txt.

## 2026-11-07 scene D v3 (user on v2: "for a few frames at first he is facing the other direction ... it feels like a sudden jump")
- Causes: (1) his heading snapped in 1 f from the lens (back to a cover) to the walk direction at 432 / 470, and back at 462;
  (2) v2's eye darts (`look` +-1) slid the whole face to the far side for ~10 f, so he looked back the way he came.
- cast.ts case 4: ONE heading for the take = the target heading (lens at a cover, walk tangent, the door) blended as an
  unwrapped ANGLE over 9 f with symmetric weights (an eased S-curve, ~16 deg/f, turning through profile on the walking side).
  Vector averaging of near-opposite headings swung 90 deg in 1 f; newest-heaviest weights front-loaded a third of the turn.
  Arms (palms flat <-> paws) + crouch ease over 5-6 f; no face-sliding darts while walking (a slow head sway instead).
- toon.ts (+ catarmy): the hood covers the head from 104 deg (after the face has slid off), not 96 (the face vanished early and
  popped back on turns).
- Clip out/harald/sceneD/v3/Harald_sceneD_v3.mp4 (sound = v2 mix); render_qa clean.

## 2026-11-07 scene D v4 (user on v3: "the heading moving but not the body, the tent staying in place when the camera moves and
## the constant back and forth head looks like its glitching ... i just want him to look one direction and walk like a spy man")
- Causes: (1) v3 turned him lens <-> walk heading at every cover; a hooded brown robe looks the same front and back, so only the
  face slid across the head = "head moving, body not"; (2) the 9 f head sway; (3) the lens turned about a look point near the
  tent front, so the tent stayed put on screen while the ground swung.
- story.ts SPY_KEYS: one direction along the tent front behind the barrel row: (4.05, 108.8) @404 -> 3 steps -> (5.9, 108.8) @448,
  frozen mid-stride 448-462 -> 2 steps -> door (7.12, 109.05) @497, step back to 6.95 @514 (distances = whole SPY_STEPs: plants
  land on the step phase). spyMetres from 405. Camera: a sideways truck with him (lens + look move together, x 4.6 -> 7.0, fov 54
  -> 58 so the guard fits at the freeze), then the old over-shoulder push. NOTE: looking +z, world +x is screen LEFT.
- cast.ts case 4: ONE fixed heading [0.944, -0.33] for the whole take (no tgt blend, no sway, no darts); mode stroll always (a
  planted stride when stopped, no stand-pose pop); paws up OUTSIDE the robe (ink hands on the brown robe vanished; v3's by the
  face read as hands on the cheeks); shock + 0.1 duck in the freeze; guard stir 446-459 (wakes as the spy plants).
- sicily.ts: crates moved off his line to (3.35, 108.95), sacks to (3.7, 108.45) (pink blobs in front of him).
- Sound: steps 419/433/448/479/497/514, snort 447, snore back 464, no back-to-cover knocks; mix out/harald/sceneD_v4/mix.wav.
- Stills s7-s9; clip out/harald/sceneD/v4/Harald_sceneD_v4.mp4 (f404-560); render_qa: no black/white/frozen/pop frames.
  Backups backup/harald_*_pre_sceneD4_20261107.ts.txt.

## 2026-11-07 scene D APPROVED ("scene D is okay"); scene E v1 = frames 520-1131 (user on r2: run-back lens "weirdly placed and not
## following ... static", bubble timing/placement "oppositely placed", dead-chief timing; the bishop's grave "doesn't match the grave
## bell reference ... glitchy, clipping, cut-off edges"; "camera shows the burying then moves back to the bishop who now sits in the
## pile of gold, the gold vanishes and becomes the priests nudging and shaking him awake"; robing "offset each person ... centered",
## a match cut into the march (r2 "too zoomed in", camera "a little weird"); the lift "serious clipping and natural looking issues",
## parties "placed way too near"; "keep the linen tent already ahead but dont show it at first ... they walk under it (no clipping)
## ... then all walk together singing, camera focusing on the priests front facing"; "fix till that first")
- Backups: backup/harald_{toon,cast,story,sicily,world}_pre_sceneE1_20261107.ts.txt, backup/harald_sound_pre_sceneE1_20261107.py.txt.
- D2 (story.ts spyChurch/runCam): he is already running at the dissolve (524-584, k = 1 - (1-u)^1.7, speed -> 0 at the stop),
  the lens trucks on his front-right 3/4 (no side-view run) centred on him, lags as he slows so the bishop comes in on the right,
  settles into the two-shot TS_POS/TS_LOOK (spy screen left, bishop right). Spy turns to the bishop over 8 f (cast.ts turnTo).
- E: BUBBLE above + right of the spy's head (tail bottom-left onto him), pops 607 (after "myself"), lens lands on it by 621,
  head drops 621-637 (bounce ~633 = "sure"). One monk removed (stood between the two).
- F1 grave (ref 11 f0-60, knotPath graveTake): eye level at the grave's foot (dug-earth ridge on the left, bishop + censer
  priest at the far right corner) -> forward + up along the grave's axis -> top-down with the lens BEHIND the chief's feet
  (feet at the near end, centred on head-to-hips) -> back out (knot 722 first) onto the bishop sitting IN a gold heap
  (DYN.heap, shown from 704 while the lens looks into the pit, melts 731-744 with rising sparkle). Clods tumble in on "buries".
  Grave set: ref-11 orange earth (#a0582e), one lumpy mound ridge instead of rock blobs; shot 6 sun el 58 (pit walls lit).
- F2: XFADE 7 = 14 f at the same framing (LENS6/LOOK6 relative to the seated bishop in both worlds): the heap melts into five
  CASSOCKED priests (dark under-robes: they robe up next), two shaking him by the shoulders (abs hands pinned to his shoulders,
  both cards jitter 2 f), he dozes with a dream grin, jolts awake @770, grins @784. Bench group `bishopBench` (shot 7 only).
- G0 robing: three priests at PIAZZA, front-on, centred, robes on at 806 / 822 / 814 (+24 f); toon.ts `robe` opt (FrontOpts):
  body drawn in the cassock, the gold dress layer (now `dressLayer()`) drawn again over the head, bunched (sy .36, sx 1.3) with
  its neck opening on top, sliding down and unrolling, arms holding its hem (redrawn over it), released at the hips.
- Match cut @856 (MATCH_CUT, hard cut): the same three (same keys/indices p0-p2) in the same place on screen as the front row
  marching out of the gate (marchCam: same distance MATCH_D x the same push).
- Procession re-laid down the road (story.ts): priests march out 1.5 m/s to P_HALT 35, turn 1026+ (heading blends through +x),
  lead back from 1042; canopy waits at CAN_REST 40 (widened, poles +-1.6, bearers +-1.73, hands pinned to the poles), coffin rests
  on low trestles (`trestleE`, shot 8 only) at C_REST 46; lift 920 (bearers crouched gripping, deeper dip 908-918, up 1-2 f
  apart, the hook's abs pole grip + pull), walk from 936 at WALK_V; the canopy moves off at 1000 and eases to the coffin's pace so
  it is centred as their speeds meet; banners lead the canopy. Everything follows pathX + its slope (yaw).
- Lens (liftCam): whip 904-916 from the march onto the lift (front-right 3/4 of the bier, canopy outside the frame), trucks with
  the walking bier, swings to its side as it comes under the canopy + banners, then runs ahead onto the singing priests, front 3/4.
- Set: cypress() now also skips a sight line (a trunk stood across the lift); road tufts skip 2.6 m round any lens.
- NOT YET RE-TIMED (next round with scene H): after 1131 the coffin still follows the old gateway schedule (set down @1240) from
  z ~37 -> it travels ~19 m in 121 f; priests 12 rows now (was 33); the H1 key moved 1124 -> 1131.
- Sound: harald_sound.py D2-G re-timed; mix out/harald/sceneE_v1/mix.wav. Stills out/harald/sceneE/s1-s4.

## 2026-11-07 scene E v2 (user on v1: "why are you not using the walking animations properly ... too many issues", "the chief just
## teleports to the coffin, make him lay down there", "why is the getting gold scene that less fraction of a second, time it properly")
- Walks (cast.ts `gait`): one distance-driven gait for the spy, the priests, the bier bearers, the canopy bearers and the banners:
  phase integrates metres / (cycle x stride) per frame (feet planted at any speed), stride shortens with speed (min .3: short
  steps into a halt / out of one), stand only below 2 mm/f (legs nearly closed: no stand <-> mid-stride pop), every walker its
  own step offset (the 36 priests stepped in perfect unison). Priests' hem 1.02 -> 0.8 (toon.ts priest): the legs show.
- Chief: a flat card lying in the coffin (fx `chiefFlat`, flat, rot -PI/2 = head to +x) for the whole shot; the standing billboard
  only appeared above 62 deg elevation = a pop-in.
- Gold beat: SH 6 647-758, SH 7 758-794 (dissolve 751-765). The lens leaves the pit at 702, lands on the heap at 720, holds to
  ~758; he flings gold up twice (GOLD_TOSS 726 / 740, coin cards on ballistic arcs), heap melts 748-761. Wake re-timed: shaking
  760-782, wakes 780, grins 788. Sound re-timed (mix out/harald/sceneE_v2/mix.wav).
- Clip out/harald/sceneE/v2/Harald_sceneE_v2.mp4 (f520-1135). Stills out/harald/sceneE/s7.

## 2026-11-07 scene E v3 (user on v2: "increase the gold like he is staying in a room full of gold", "increase the length of the priest
## waking him up", the robing "looks weird and boring ... way too static; after they wore make the camera move backwards slowly and then
## transition to the priests walking down the road while the camera continuously moves", the lift "looks weird because of the camera and
## stillness of the elements ... way too cluttered ... use dynamic camera movements")
- Gold: DYN.heap grew into a field: 8 more heaps, 4 chests, 3 gold candlesticks, a reliquary, a gold sword, ~700 coins on the grass
  (none on the grave side). Quicker crane (top-down 682-696), lands on him at 714, tosses 719 / 733, melts 742-755.
- Wake: SH 7 = 750-812 (62 f): nudges 754-768, shaking 768-792, jolts awake 790 with eye darts, grins 800; pull-back to 812.
- Robing = its own shot 13 (812-862) at PIAZZA: the three in front + 20 in staggered rows of five; robeToss(): bunched robe flung
  up (robe < 0: toon.ts lets it fly above the head with the arms free), drops on, a hop + arms up on landing; heroes 818/834/826,
  rows ripple 822-850; from 850 they all march at the lens (gait), the lens orbits (26 -> -14 deg) then backs away (robeOrbit).
  XFADE 13/8 = 14 f: a moving dissolve into shot 8, which opens (850) on marchCam backing away ahead of the column. The old
  hard match cut is gone.
- Lift: side-on at the bier's height (whole 4 m bier + all bearers, fov 52, ~8.8 m), craning up (h 1.75 -> 2.4) and swinging forward
  (az 96 -> 78 -> 64) through the lift and the walk-off; a low lens (s9) sat below the road's edge. The bier rocks once as it lands
  (coffinAt roll, world.ts YXZ) and bobs on the bearers' steps; bearers shift their weight before the lift; wind + leaves over the
  road (windLeaves) from 850.
- Sound re-timed (mix out/harald/sceneE_v3/mix.wav). Stills sceneE/s8-s10. Clip out/harald/sceneE/v3/Harald_sceneE_v3.mp4.

## 2026-11-07 scene E4 + H1 (user on E v3: "singing hymns and walking is decent till that scene but the camera movement from the
## picking up the coffin till the rest is a bit boring and slow"; "hey vikings till the laugh make it from after the gate scene and
## the soldiers laughing make it the soldiers on either side of the gate (inside) and then make the soldiers put the coffin down and
## the pillars as well, use dynamic camera movements as much as possible ... fix till this part")
- Backups: backup/harald_{story,cast,world}_pre_sceneH1_20261107.ts.txt.
- Shot table (frames / words / camera / action):
  | 904-1036 | lifted .. banners | whip in LOW front-right of the bier -> crane up WITH the lift + orbit to its side -> rise behind-high
    (canopy revealed ahead) -> sweep forward over the canopy as the bier goes under -> swoop down low front-right of the banners;
    every leg 18-26 f, lens stays on the +x side of the walk | lift, walk, under the canopy, banners lead |
  | 1036-1048 | (The) | whip pan right; TIME SKIP hidden in the whip (SKIP 1044): the procession jumps ~15 m up to the gate |
  | 1044-1128 | priests led it up to the gate, singing | INSIDE the town: lens front-right of the singing priests coming out of the
    passage toward it, then rises + slides back toward the gate onto the joker at the inner mouth | priests through the gate, canopy +
    coffin in the passage behind |
  | 1131-1193 | Hey, Vikings ... made it inside | 3/4 moving two-shot: joker on the right of the inner mouth, the coffin coming out of the
    passage; the right-front canopy bearer turns angry on "inside" | canopy halts in the passage, the bier walks on out from under it |
  | 1193-1240 | guards were still laughing | quick crane up + back to a high front of the inner mouth: guards laughing on BOTH sides |
  | 1238-1276 | put the coffin down | swoop down to a low front-left 3/4: bier lowered + turned across on "down"; canopy bearers plant
    the canopy poles ("pillars") with dust |
  | 1276-1316 | right in the middle of the gateway | crane up + back to a high centred view of the coffin across the gateway |
- Built (stills out/harald/sceneH/s1-s4):
  - story.ts: SKIP 1044 / SKIP2 1124 = two time skips hidden in whip pans (WHIPS 70 + `cut` keys with yawLook in/out). coffinZ: road
    walk -> apron (Z_SKIP 42.25, V2 0.05) -> passage (eases to a stop at GATE_COFFIN by F_STOP 1240). priestZ: after SKIP the front row
    reaches the outer gate face on "gate"; after SKIP2 the column is already down the street (priestRun = distPL piecewise speed).
    canopyAt: follows the bier, halts at CAN_STOP (softplus) as the bier walks out from under it; PLANT 1258/1270: front then back pole
    pair planted (lift + pitch, world.ts uses both). liftCam2 (tw legs: low front-right -> crane up with the lift at 3/4 -> behind-high
    with the canopy ahead -> wide over the canopy -> down in front of the banners), apronCam (low beside the singing priests -> rising
    behind-right high looking up the road into the gate), H1 on-axis two-shot, H2 swing left onto the left laughers + slide right,
    H3 swoop to low front-left of the set-down, H4 high centred "middle of the gateway". DOF cInf <= 1.2 on people, 0 on highs.
  - cast.ts: JOKER by the right of the inner mouth (steps aside 1238-1264), LAUGHERS either side in front of the open leaves' ends;
    banner bearers walk out then round the leaf end into the strip beside the gate (BANNER_PATH, own pace); canopy bearers grip the
    poles (lift + pitch) through the planting, dip, dust at each pole foot; the right-front canopy bearer turns angry on "inside";
    bier bearers close in to the coffin's ends as it turns across (clear of the leaves); horn line toLine starts 1288 (was 1272).
  - sicily.ts: the street jars moved 13.2 -> 12.4 (a laugher stands there).
  - Sound: harald_sound.py H1 block (whips 1036/1116, laughs 1195-1201, set-down thud 1264, pole thuds 1268/1280); mix out/harald/sceneH_v1.
- Not re-timed (later scenes): after 1316 the priests stroll on down the street at 0.035 m/f; the banners stand in the strip beside
  the gate (their horn beat at 1362 + is now there).
- Clip: out/harald/sceneH/v1/Harald_sceneH_v1.mp4 (f850-1320).
- v1 playback: the whips' slow ends (8 f out / 9 f settle) showed sharp grass / a tower / a house. v2: 5 f out, 6 f in, swings 0.9 / -0.8
  rad, WHIPS three entries per whip (1041/1044/1047, 1121/1124/1127); the whoosh moved to c - 1. Clip out/harald/sceneH/v2/Harald_sceneH_v2.mp4.
  Known in v2: the joker's head is cut by the left edge 1236-1248 as he steps aside during the H3 swoop; from ~1290 the horn line walks
  in front of the coffin (toLine, scene I's staging).

## 2026-11-07 scene H1 v3 (user on v2: "too much whip pan transition and behind the banners scene is too short ... why is there a whip
## pan in that", "the next whip pan is good", "the soldiers moving forward has weird walking animations", "two viking soldiers are
## on top of each other", "why is the laughing camera moving here and there and not just to the one side of soldiers", "positions
## pretty weird and broken", "the soldiers putting the coffin down are just sliding to the position and clipping through", "use the
## skill and video references")
- Studied: ref2 transitions.md (whips 3 in 17 videos, dissolves 61 %), acting.md, ref 07 f158-216 (court laugh: one slow move, guards
  side by side leaning in) + f1200-1380 ("Hey, it's the toy guy": one guard knee-up 3/4, slow push, then the laugh). Backups
  backup/harald_{story,cast}_pre_sceneH3_20261107.ts.txt.
- Whips: only the approved one into the town (SKIP = 1124, the one time skip). 910 whip -> craneToLift: a backward fly-over (rise first,
  6 m out to the side, look forward, land behind-right 3/4 of the bier as it is lifted). 1044 whip + apronCam removed.
- liftCam3: lift from behind-right (az 132) -> crane up round to the right side high (96, 6.5 m) as it goes under the canopy -> behind
  + above the procession 996-1058 ("behind their banners": coffin under the canopy, banners leading, priests + gate up the road) ->
  flight up the right side (arc out round the canopy bearers) onto the singing front rows (E3's hymn framing) -> the whip.
- Inside: banners + priests have led on down the street behind every town lens (no walkers coming at the joke lens except the bier
  party); joke lens raised to 2.5 m (far heads above near ones). Joker (1.6, 14.35) + group (2.4, 14.85), (3.0, 14.1) right of the
  mouth; two guards left (-1.6, 14.35), (-2.4, 14.85). Laugh = one move onto the right group (1193-1217), bursts at jokeEnd + 2-5 f.
- Set-down: the coffin stays along the passage and is lowered in place (SET_DOWN 1246-1268), bearers planted with hands on the poles,
  crouch following the poles, standing up after; no squeeze, no facing pop (facing kept until 1330). The 90-deg turn across the
  doorway moved to 1330 (OPEN: scene I/J must stage it with steps). toLine walks start 1330 with a distance step phase (lineM).
- world.ts AUDIT_OVERLAP: per-frame near-head overlap warnings (stills runner prints them).
- Sound: fly-over whoosh 894, only the 1120 whip whoosh, set-down thud 1267; mix out/harald/sceneH_v3. Stills sceneH/s5-s8.

## 2026-11-07 scene H1 v4 -> v5 (user on v4: "a few glitches especially shadows and characters clipping ins and objects going through
## others, and why is the spear and the shield at the floor? so fix those")
- v4 also had: CAN_REST 40 -> 43 + canopy moves off at 990 (the coffin is under it on "linen tent"), behind-banners lens h 4.6 az 148,
  joke lens pulled back (-0.3, 2.6, 8.4) so the joker is whole.
- v5: canopy casts no shadow (its roof turned half the coffin purple); the street shield + spear removed; the barrel at (2.9, 14.6)
  moved to (3.0, 12.7) (inside a laugher); canopy shortened (CAN_HZ 1.2, poles were 0.8 m from the bier's end bearers) with its bearers
  diagonally off their poles (CAN_BEAR +-1.85, +-0.85); bier bearers step 0.34 m out off the poles after the set-down (stroll steps);
  H4 lens pulled back (0.1, 6.0, 10.0) so the front bearers are whole. Backups backup/harald_{sicily,story,cast}_pre_sceneH5_20261107.ts.txt.
  Stills sceneH/s10-s11 (AUDIT_OVERLAP clean apart from the priest crowd + the canopy bearers in the high shot, visually separate).
- v5 glitch pass (every 4th frame tiled) found: the laundry line across the street at z 10.4-10.9 cut through the crane into the high
  shot (a gold bar across the frame, washing at the edges) -> moved to z 8.6-9.1; the guards' heads poking into the high shot's corners
  -> joker (1.95, 14.35), laughers (3.1, 15.25), (2.75, 13.5), (-1.95, 14.35), (-2.65, 14.95) (also clear of a door pot); joke lens aims
  at (1.25, 1.3, 15.0). Clip v6 out/harald/sceneH/v6 (sound = sceneH_v5 mix, no timing change).

## 2026-11-07 scene H1 v8 (user on v7: "you just repeated the same mistakes. Check frame by frame and do an opus verifier")
- Every-2nd-frame sheets out/harald/sceneH/v7/ff + Opus HIGH verifier #1 (15 faults: empty fly-over frames, trestle + stake on the
  path, bier poles through heads, canopy poles through bodies, stacked Vikings, a guard cut at the edge for the whole joke, violet
  unlit street with a purple coffin, detached foot shadows).
- Fixes: bier poles 4.6 -> 4.1 m; canBearAt (canopy bearers offset at right angles to the take's lenses, mirrored after SKIP); shot 14
  (SKIP-1131) + shots 9-12 sunW SUN_TOWN [-0.35, 0.8, -0.5]; no trestles (TR_Y 0, the bier lifted from the ground); fly-over looks at
  the waiting canopy mid-move, 8 m out, +9 m; march lens 2.5 m; joke lens lower + fov 56 (joker + buddy side by side, buddy 3/4);
  laugh = joker + buddy only (third man moved left of the gate); joker's point shorter/raised. AUDIT_OVERLAP threshold 1.0 x radii.
- Clip out/harald/sceneH/v8/Harald_sceneH_v8.mp4; sheets v8/ff; verifier #2 on them.

## 2026-11-07 scene H1 v9 -> v13 (verifier loop, user: "check frame by frame and do an opus verifier")
- v9: march -> lift is a 10 f dissolve (shot 15 906-SKIP, XFADE 15:10; the fly-over always had empty road frames); set-down setDownY
  (lower to 0.5 m in a squat, release 1261, drop + thud 1265); laugh = one move onto a left group; shadowR shared per take (CAMS ref).
- v10: gate leaves exempt from hideNear; shot 9 runs to 1360 (shot 10's culling removed the passage roof at 1316).
- v11: canopy CAN_HX 2.0 + halts/planted outside the gate (CAN_STOP 26.6); canopy bearers 0.45 m beside their pole at right angles to
  each frame's lens; stale min(z, 18.6) teleport removed; toon crouch clamp 2 (bearers squat 2); spear rack moved (-5.2, 15.95);
  street jars (-3.0, 10.9); joker (2.1, 13.9) alone; laughers (-2.45, 15.1), (-3.28, 14.98).
- v12-v13: lift lens h 1.9 (poles on shoulders); H3 fov 60 no forward creep; joke look x 1.65; H4 (-0.3, 8.5, 8.0) -> (-0.4, 1.3, 15.4)
  fov 72 (everyone whole). Verifier rounds: v7 15 faults, v8 14, v9 10, v10 8, v11 7 (no HIGH), v13 pending.

## 2026-11-07 scene I1 + J v1 (user: "the blowing of the trumpet doesn't even show"; "make the vikings blow the horns - continuous camera
## movement then ... moves to the vikings rushing to attack ... last time super zoomed in as well as flickering a lot like teleporting going
## through each other"; "show the chief on top of a defeated soldier ... inside the castle with a heroic glow on him from behind"; "some of his
## men block the gate ... camera focus on them only"; "then camera moves to the side where some soldiers are trying to close but failing";
## "cinematic camera movements, use the skill")
- Why the horns never showed: BLOW's horn hand had no `front: true` (drawn behind the head) and the horn was 0.85 HH; the blowers were also
  walking (toLine, hops over the coffin) while blowing. Now: front hand, horn ~1.6 HH with widths along the curve normal + rim/mouth
  ellipse (toon.ts "horn"), all 10 Vikings blow where they stand (cast.ts hornF 1319 + 4k, held to HORN_END 1402).
- Why the army failed: armyAt funnel + hop + halt + clamp to 18.4 (teleports, men through each other), lens 2.6 m off them. Now 64 men in
  8 ragged rows straight up the road on pathX at 0.22 m/f, drawn only 1340-1416 (lens outside), never reaching the gate on screen.
- Camera: ONE knotPath `takeIJ` (story.ts) 1316-1706: down onto the horn blowers -> pull back + up (z early) -> 7 m over the walk -> land
  ~9 m in front of the charging army, horizon in frame -> backward fly-over (looking forward) -> low hero lens on Harald -> up past him onto
  the doorway -> across the street onto the left leaf. camspeed peaks 89 (crane) / 129 (drop to the hero); id boundaries 1362 / 1414 sit
  inside the flights.
- Off-screen changes while the lens is outside (1386-1404): coffin turned across + moved to z 18.22 (front pole behind the door line), leaves
  swing to LEAF_JAM 0.45, bier bearers to J_BEAR posts, joker under Harald, laughers knocked down (moved clear of the chain), canopy + its
  bearers gone (1390).
- J0: Harald on the knocked-out joker at HARALD_AT, `glowBackHero` halo + rays. Fx `back` material (additive, opaque list, renderOrder 0.9):
  cards write no depth, so a transparent additive card BEHIND a character was drawn over him (he went orange).
- J: front pair brace the leaves (side push, dir [-n]), back pair ram the bars (abs hands pinned to the bar, lunge as it slides: 1526 left,
  1554 right + kick). Guards run in on "threw" (RUN0 = 1584) from the street sides and push in a chain (one at the leaf end, one beside-behind);
  standing at the leaves all along they were cut by J1's frame edges.
- sicily.ts: the old "near layer" basket + crate moved 1.3 m left (they sat in front of Harald); laundry is its own group "streetLaundry",
  hidden in shot 11 (its cloths read as blank white cards in the drop onto Harald).
- Sound: harald_sound.py I block rewritten (horn chord held, roar 1368-1420, whooshes 1346 / 1410, hero swell + shimmer, both bars, guard
  boots); mix out/harald/sceneI_v1. Clip out/harald/sceneI/v1 (1300-1707). Backups backup/harald_*_pre_sceneI1_20261107.*.txt.
- NOT re-staged: K (1707+) still expects Vikings in the street and knocks the pushers down at 1738.

## 2026-11-07 r3 (user on H v13 + I v1 stills: "why is the camera not moving continuously from the priests to the guys picking up the
## coffin? why is there teleportation from the people of vikings? the camera movement is a lot stiff ... join all the approved scenes";
## "the soldier mocking ... whip pan on him and stays still"; "harald should be at a different location inside the castle"; "the soldiers
## are glitching and pushing the gate wrongly"; "the viking soldiers need to push through and break the gate and blow the soldiers out like
## a comedic scene"; "the perspective issue ... not implemented properly")
- Turn fix (out/harald/turn/TURN_FIX.md, never applied before): toon.ts turnArm (posed arms in the body frame, 0/1 layer swap), FLAT_HOLDS
  foreshortening, one body-frame cape. Turn sheets out/harald/turn/fix3_f*.png. Ported to src/videos/catarmy/toon.ts (backup
  backup/catarmy_toon_pre_turnfix_20261107.ts.txt). Skill: LESSONS §19 + SKILL.md turn-sheet hard gate.
- story.ts: shot 8 merged into 15 (862-SKIP, XFADE 15:14 = the robing dissolve only); marchLift = one backward crane 866-928 (look rides
  the road 7.5 m ahead). SKIP 1124 -> 1110, hidden under the gatehouse roof in craneH (1088-1134), jokeDrift keeps moving; all H whips gone.
  Priests stop just down the street (P_RUN ends 1190). Army rebuilt: armyAt (wave 1 = row 0 behind Harald in two files, wave 2 queues 4
  wide behind the coffin, BURST 1694), haraldAt (runs in at the head, leaps onto his coffin on "sick", backlit halo, hops off 1463),
  TURN 1474-1498 (coffin turned across on screen), leaves shut by the guards 1504-1524, leafBreak (slam open + tip flat), canopy stays.
  takeIJ rebuilt 1316-1845 (no holds; K retreats over the fleeing priests with the army behind). KICKS 1694/1700.
- cast.ts: bearerJ (ends -> cheer -> grip near the box -> turn -> posts -> doorMan(k, j) -> the burst run), canopy bearers stay + cheer,
  GUARDS (joker + 2 laughers bowled over 1452-1457, up 1484+, run to the leaves, palms-on push, blown out at BURST + i, spinning arc, land
  flat), army + Harald drawing. world.ts: leaves get leafBreak (rotation.z + shove).
- Sound: harald_sound.py H crane whooshes, I/J/K re-timed (Harald thud 1446, cheers, bowled guards, turn, leaves 1524/1528, burst 1694,
  guards land 1718-1721); mix out/harald/r3_mix. Backups backup/harald_*_pre_r3_20261107.*.txt.
- Stills: out/harald/r3/s1-s3. Full render out/harald/r3/full/Harald_r3_1080p.mp4 (0-1844).
- r3 grid audit (every 4th frame) fixes: march->lift crane = low pull-back on the priests, then up past the canopy's right side (the road
  between them is empty); climbs back off the inner face (1346/1362, 1419); guard push OFF 0.78 m + arm len 1.35 (the leaf cut through the
  billboard); streetLaundry hidden in shot 12.
- Opus HIGH verifier (the one call, every-6th sheets out/harald/r3/full/ff): fixed = guards vanished at the burst (staggered launch let the
  slamming leaf drag their spot into the wall: all launch on BURST from the pre-burst spot), the shove backed by stone (lens moved to the
  street's left, drifting), crane legs smeared (craneH 1082-1137, SKIP 1112, x kept inside the 4.2 m gap: x 2.4 flew through a square tower),
  the leap 8 f (HERO.jump 1438), doorway fov 64. Not acted on: "hard jumps" at 1194-1254 (24-28 f glides read as jumps at 6 f sampling),
  "coffin jumps end-on to broadside" (the 4 f grid shows the turn).

## 2026-11-07 r4 K (user on r3: the priests' ending "looking a lot weird from that angle as well as the camera being in the same position and
## the priest running awkwardly ... way too long ... right after the door breaks ... the soldiers went flying (keep) ... use the Cartoon skill,
## no verifier")
- story.ts: TOTAL 1845 -> 1835; FLEE 1733, DOOR (the church portal), PILE slots (7 ragged layers on the steps), stepY; takeIJ K knots: high over
  the gaping priests (1734) -> backward dolly down to the church ahead of the stampede (1754, 1782) -> orbit onto the portal (1808, 1835).
  Wave 2 keeps advancing slowly into the forecourt (adv 0.07 m/f from 1740).
- cast.ts priest loop f >= BURST: gape (shock, startle bob) -> whirl ripple by row -> run to their PILE slot (run cycle by distance, the 3
  lead rows weave + shove), pile heaving at the door, one priest (PILE[4]) climbs onto the front three's shoulders on "first".
- Sound: TOTAL 1835, K block rewritten (gasps, whirl whooshes, stampede, shoving oofs, the climber); mix out/harald/r4_mix.
- Stills out/harald/r4K/s1 (sheet..sheet4). Render out/harald/r4K/full (chunks 0-1200 reused from r3). No verifier (user).
- Backups backup/harald_{story,cast}_pre_r4K_20261107.ts.txt, harald_sound_pre_r4K_20261107.py.txt.

## 2026-11-07 r5 (user on r4: hook pair "way too apart"; the thick-walls castle "doesn't feel centred" (keep the ocean); the canopy bearer on
## the right "teleporting forward and backward as the camera moves"; the coffin 10 % underground on the hill; on "The priest" the camera
## lags then rushes: show the priests singing first, then the soldier; the mocking soldier framed far left; the trumpets too fast to read;
## no crane over the gatehouse for the army: through the gate, dynamic, and back through the inner gate; the gate holders move their feet
## before the action; more elemental / environmental effects, key lights, atmosphere + "ray tracing like the wife video"; two verifiers)
- Hook: spokesZ stops 0.45 m nearer the gate man (walk window 78).
- Scene C: the aerial LOOKS at the castle middle (C_LOOK [1, 1, -10]) while the lens orbits the west wall: C_AIR el 56, r 165, fov 62
  (sea top + bottom, castle 15-72 % of the height).
- Canopy bearers: their side offset used the flying lens every frame (they slid with the camera); now one fixed reference per take
  (behind-right of the canopy in the road frame before SKIP, the town lens after).
- Coffin at rest: pitched to the road slope (world.ts, atan of gyAt over 1 m), levelling over the lift's first 12 f.
- E/H cameras: hymn leg starts on "The priest" (1040, lands 1074), singing hold 1074-1092, crane 1092-1146 (SKIP 1122), joke lens
  [-0.8, 2.3, 8.6] -> joker ~a third in.
- I: slow descent onto the horn blowers (1316-1358, <= 20 px/f), then ONE flight out through the passage over their heads (y 3.6),
  under the planted canopy (y 2.0), a hard brake low on the apron with Harald ~5 m out (1393), backing away ahead of him under the
  canopy and back through the passage (y 3.4 over the coffin) to the low hero lens (1440). Every look points out of the gate. Shot
  ids 9|10 at 1374 and 10|11 at 1414 (inside the flight).
- Door men: side-push phase frozen until the strain ("threw" - 4).
- Atmosphere (cast.ts r5 block): flickering lantern halos + floor pools at the gate by day, denser sun motes (gate, passage, apron,
  street, radius 22), rolling dust behind the charging army (and after the burst), grit sifting from the vault while the horns
  sound, town wind leaves, burst dust ring + cloud. Volumetric shafts day x1.25 (was 0.7; the wife video ran 1.0).
- Sound: crane whooshes 1100 / 1116, steps split at 1122, flight whooshes 1360 / 1396; mix out/harald/r5_mix.
- Backups backup/harald_r5pre_20261107/. Stills out/harald/r5/s1, s2. Render out/harald/r5/full.
- r5 grid pass 1: Harald vanished from his coffin (1438-1470) and on the apron (1404-1410): onLens culled him against the flight's lens
  points for the whole shot. cast.ts FLY_THRU [1362, 1434] frames left out of lensPath; near it a time-local cull (+-9 f, y window 1.6).
  The leaf lintel beam (y 3.38-3.5, z 17.5) filled the frame at 1372 / 1426: the lens crosses at ~2.8. Chunks 900-1799 re-rendered.
- r5 verifiers (Opus HIGH x2 on every-2nd-frame sheets out/harald/r5/ff2): V1 passed all six note checks (only the approved roof skip,
  scene C's slam dust, a guard at the right edge). V2 "Shippable: no": road empty / army tiny on the exit (now aimed at Harald, fov 46-48),
  the chief read BEHIND the coffin from 1.35 m (hero lens 1.9 m), the left guard half cut 1522-1570 (lens back 0.6 m, look x 0.25),
  my white burst disc read as a placeholder (removed), the arch sky popped to the vault at 1707: world.ts hideNear deleted the passage
  vault for all of shot 11 because the flight's lens points ran through it (story.ts FLY_THRU now skipped there too), blowers popping at
  the bottom edge (fly cull y window 1.0). Not changed (approved in r3/r4): the guards' flying heads overlap, the bracers' pose change at
  1510. Joke look x 2.1 (right-edge guard). Chunks 900-1799 re-rendered.

## 2026-11-08 r6 (user on r5: "Great now add subtitles on where it's needed and where it's necessary")
- captions.ts SUBS = [70,112] plea, [300,366] + [366,420] the walls / "a dead man", [424,488] the spy, [580,606] + [618,647] his report,
  [1146,1196] the joke, [1476,1588] the coffin + bar, [1590,1706] the doors. Chosen on every-6th-frame sheets with the caption band
  (65.5-74.5 % height) drawn (out/harald/r6/band): only windows where no body crosses the band. Dropped: the laugh and the twist
  ("never been sick") because their sentences start over bodies; the procession, horns, army and ending (band full of people).
- Render out/harald/r6/full (r5 picture + sound, chunk 1800 reused).
