# Pudding short — build log

Script: `../../../cartoon-voice/pudding-miles-script-02.md` (v2). Earlier session: split sedan + car physics test
(`src/videos/pudding/CarTest.tsx`, `out/pudding/cartest/`).

## World build v1-v3 (2026-11-10)
User: "create the 3D world required for the video first, then the props step by step; also the characters; use the
cartoon skill + the Harald character lessons."

Files (`src/videos/pudding/`):
- `town.ts` — all sets, one module. Imports the Harald engine (build/paint/shade/trees3d) so TONE uniforms are shared.
  - STORE at origin: stucco + brick front facing +z, arcade canopy, gable tower with the VALLEY FOODS sign (unlit
    material), lot with stall lines (tiled 4 m asphalt + transparent markings overlay), loading dock on the east wall,
    interior: 4 checkout lanes (`LANES`), 11 gondolas (`GONDOLAS`), aisle 7 = pudding (`PUD_SHELF`, gondola x 3.6, -x
    face, z -21..-17), back-wall coolers, manager's office (`MGR_DESK`), across the road a strip mall + gas station.
  - OFFICE at x +300: sales office, desk (`SALES_DESK`), CRT, blinds, city backdrop, glass wall to cubicles.
  - HOUSE at x -300: street z 8..17, hero ranch house + garage (`GARAGE`, door = `DYN.garageDoor`, `posGarage(k)`),
    side fence `FENCE_X` -290.6, neighbours, houses across + back rows, street lamps (night lights).
  - `CARS`: parked sedans (split glb, tinted); hero car in the driveway.
  - Night: `NIGHT_MATS` (windows, lamps, garage tube) + `NIGHT_LIGHTS` (point lights, Harald flame scale ~0.5-2.6).
- `World.tsx` — `PuddingWorld` tour: 12 views x 30 f push; per-view light preset + sun az/el; store interiors use the
  `interior` preset with a neutral fluorescent override (`STORE_LIGHT`).
- `toon.ts` — copy of Harald toon.ts + modern dress: `glasses`, `tie`, `vest` (suit jacket / store vest, shirt in the
  V), `badge`, `tee` (no buttons). Cast: GUY, CASHIER, MANAGER, SALESMAN, NEIGHBOR_W, NEIGHBOR_M, DRIVER, volunteer(v).
- `Sheet.tsx` — `PuddingCast` (22 cells) + `PuddingTurn` (turn sheet gate, Root.tsx).

Stills: `out/pudding/world/WORLD_SHEET_v3.jpg`, `CAST_SHEET_v1.jpg`, turn pages `turn_*.jpg`, refs `REF_SHEET.jpg`.

Fixes along the way: products() negative palette index; product-face winding; tower box blocked the doors; glass in the
no-shadow batch; one 2048 asphalt map over 120 m was mush near the lens -> 4 m detail tile + markings overlay; night
point lights were 10-40x Harald's flame scale (peach frame); bare cream skulls from behind -> `backHair` on every
bare-headed character (turn sheet caught it).

Open (props step, user-led): pudding cups to buy/stack, delivery trucks, the phone(s), labels/boxes for the peeling
night, pallets of pudding in the garage, shopping carts.

## Environment assets (2026-11-10, user-supplied Poly Haven files)
- `public/pudding/env/`: `grass_medium_01_2k.usdc` + diff/alpha textures (normal/rough EXR maps not shipped: the toon
  shading ignores them; the USD loader logs 4 harmless 404s for them), `sky_2k.exr` (kloofendal_48d partly cloudy puresky).
- `src/videos/pudding/env.ts`: `loadEnv` (three's USDLoader + EXRLoader as FloatType: half float overflowed),
  `makeHdrSky` (equirect dome, NOINK, used for `sky: "day"` views; golden/night keep the gradient), `buildGrass`
  (per ground-level view: top-down float mask of lawn materials `userData.lawn` under 1 m -> jittered world grid
  in the lens wedge, R 30 m, full cover inside 5 m then thinned + widened, 24k cap, 8 clumps 290-1466 tris,
  normals forced up, linear gain maps the photo mean onto grassHD #679f45, height 0.55 = mowed). Aerials: no blades.
- Stills: `out/pudding/env/compare_v3.jpg` (top = before, bottom = after). Render cost unchanged (~5.5 s/still at 0.5).
- Round 2 (user glTF packs): `PHOTO` overrides in town.ts, filled by `loadEnv` before the town builds. asphalt_01 ->
  lot + street (`asphaltTile`), large_floor_tiles_02 -> every `pConcM` surface (sidewalks, walks, driveways, store
  slab; the garage floor keeps the canvas slab `concreteCanvas`), leafy_grass -> both lawn materials. `photoGround`
  recolours each photo onto the old painter's base colour (photo luminance x base, 20-30 % photo hue kept).
  `04dtwkw5.glb` (user sedan, single baked red texture, x0.3 scale) = every parked non-hero car (all red now: a tint
  only darkens the baked red); the hero car keeps the split sedan (it animates). tree_small_02 (2M tris, 95 MB) ->
  `scripts/tree_lite.mjs` -> `public/pudding/env/tree/` (203k tris, 10.8 MB: bark meshopt 15/35 %, each leaf simplified
  alone to 6 tris; a global leaf pass at 4 % made bare winter trees) instanced at `yardTree` spots (store front,
  street rows, yards, back yards); far rings/belts stay painted refTree. Leaves NOINK + gain to #5d9a3c.
  Stills `out/pudding/env/compare_final.jpg`; still time unchanged (~6 s at 0.5).

## World r2 (2026-11-10, user: "keep the trees and change all the trees; lighting + glitching; no roof on the
## shopping mart; town not built; neighbourhood empty and plain; ground needs to be better" + 5 Sketchfab packs)
- Store: flat roof deck + 5 rooftop units + vents (no-cast batch, so the interior views keep their sun light).
- Trees: every non-bush `refTree` is now `yardTree` (photo tree). `buildTrees` LOD: within 70 m of any tour lens =
  `env/tree` (203k), beyond = `env/tree_far` (39k: `tree_lite.mjs ... 2 0.5 0.35`). The far ring moved out to
  195 x 128 m so it clears the new streets.
- Town (`suburb`): N street z -44.1 and S street z 67.1 (the old back rows now front them), cross streets x -376 /
  -224, the hero street continued both ways; new paving 5 cm above the y-0 far fields (no coplanar asphalt).
  ~50 new ranch houses (seeds >= 40, no porch point lights), driveways, shrubs, mailboxes. `dressLot` puts a bin at
  every curb, a car in most new driveways, a yard tree on every other lot.
- Props (`PROPS` -> `buildProps`, one InstancedMesh per part): truck (semi_truck_baked, 6.6 m, at the south dock door
  + one on the road), car2 (car_scene minus chest/lanterns/shadow, 4.5 m), sedan (04dtwkw5, 4.8 m), trolley (corrals
  + lot + entrance), bin (wheelie bin, 1.05 m). `scripts/prep_props.py` keeps base colour only (<= 1-2k px).
  1978 Blazer NOT used: CC-BY-NC-SA (non-commercial). CC-BY credits needed: Semi Truck Baked (3DE_Study), Car Scene
  (toivo), Shopping Trolley (MehraN). Dirty Dustbin (Allay Design) = Sketchfab Standard. Licences in public/pudding/env/props.
- Light: outdoor day views take the fog colour from the HDRI's own horizon band (pre-tonemap, so far ground melts into
  the dome) and 45 % of the upper sky's hue into the shade colour (`skyStats`). Interiors untouched.
- Ground: `applyMacro` = world-space 23 m + 7 m value noise (+-12 %) on the photo asphalt / tiles / lawns, plus drier
  yellow-green lawn patches (breaks the 2-4 m tile repeat seen from the aerials).
- Shimmer: tour_v6 flicker_map peaked on the store vinyl (sub-pixel speckle + 2 px grout) -> softer, bigger speckle.
- New tour views: "town aerial (day)" (f 360-389), "north street (day)" (f 390-419).
- r3 car refine (user: "refine the car model"): sedan_split.glb and sedan_new.glb share one AI atlas (md5 22a335fe).
  `scripts/car_paint.py` -> `public/pudding/env/sedan_paint.png`: paint texels (hue 2-26, sat .28-.8) flattened to a
  near-white value (baked highlights/streaks squeezed to +-15 %), alpha = paint mask; dull grey window texels -> one
  deep blue-grey glass; chrome, tyres, lenses kept. `carPaintMat` multiplies a real paint colour into the mask
  (uPaint, or the instance colour on the instanced sedans). `PAINTS`: hero = cleaned red #c4482f, others = 9 period
  colours (cream, powder blue, green, maroon, tan, white, navy, silver, mustard). Stills: out/pudding/env/car3_close.jpg.
- r3b: leaf dapple softened on the car paint only (carPaintMat: PCF radius x4 + cast shadow lifted 30 %); ground keeps the full dapple. out/pudding/env/car4_soft.jpg (left before, right after).

## World r4 (2026-11-10, user: "screenshot a real neighbourhood from that time and model it; several stores in the
## script; the label-peeling people's set isn't done; check the script thoroughly")
Script v2 check, set by set (have / built now / still open):
- Grocery store, checkout, aisle 7, pudding shelf, manager's office, sales office: had. NEW: aisle 7 emptied
  (`DYN.pudFull` / `pudEmpty`, view `pud: "empty"`) for "every store in town is out of pudding".
- "Every store in town": NEW Sunrise Market (white stucco, arched gable sign: the 1994 Folsom centre ref) and Maple Foods
  (box front, big coloured letters: the 90s box-store ref) on the store road (`otherStore`, x -146..-100 / 100..148),
  each with a lot, stalls, poles, cars, trolleys; the store road now runs x -160..160. Exteriors only (their aisle shots
  can reuse store 1 + the emptied shelf).
- "Truckload after truckload": NEW 14.6 m "Smooth" van trailers (`trailer`), one backed into the south dock door with the
  tractor ahead of it, one rig on the road.
- "Garage so full he parks on the street": NEW `DYN.garageFill` (cases to the ceiling along 3 walls) + `garageCenter`
  (the middle too), view `fill: 2`; the hero car moves to the north curb lane (x -303.5) in every `fill` view.
- Night peeling: NEW `DYN.peelSet`: 2 folding tables of cups (labelled / peeled), peeled labels, 8 folding chairs,
  6 FOOD BANK boxes half full of cups, an overflowing label bin; the night garage view shows walls of cases + this set.
  The strangers themselves = the cast's volunteer(v) cards (characters step, not world).
- Still open (props step): the phones for the call, the mailed labels / envelopes, plane tickets and a plane for the
  payoff line, store 2/3 interiors.
Neighbourhood depth from the refs (out/pudding/realrefs: davis_street_tree_canopy, ranch_street_lawnbeds,
stores_1990s_grid, davis_streets_grid): street trees 11-14 m every 11 m on both sides of every new street, side + back
redwood fences on the new lots, mulch beds under the front shrubs, chimneys, TV antennas, garage hoops, back-lot
utility poles with sagging wires, stop signs + street blades at the cross-street corners, Davis bike lanes with
stencils. New views 14-18 (frames 420-569). Sheet: out/pudding/env/r4_final_sheet.jpg.

## World r5/r6 (2026-11-10): payoff props + the user's packs
- Script payoff props: label envelopes (`envelopeBundle`, 24 x 10.5 cm, stamp + "10 LABELS ENCLOSED"), the hero's curb
  mailbox stuffed with a bundle + flag up (`DYN.mailOut`, view `mail`), envelope bundles + a fan of "Skyways" paper
  tickets (`makeTicketFan`, exported for a hand) on the near peel table (`DYN.payoff`, view `payoff`).
- User packs (scripts/prep_props.py now also turns spec-gloss into base colour and drops material extensions):
  landline_phone -> both desks (`DYN.phoneMgr` / `phoneSales`; one mesh, the handset does not lift: a hand prop is
  the story step's job); desk_set (mm) -> the manager's desk + chair + lamp/books/photos at MGR_DESK_SET (old box desk,
  chair, papers, lamp removed; CRT moved onto MGR_TOP); mailbox (blue collection box, USPS marks) -> the corner drop box
  at (-283.5, 6.2); plane_a340 (63.7 m) -> the plane over the hero street (`DYN.plane`, view `plane`) and the gate;
  airport_pack_total (metres) + airport_tower -> `buildAirport` at AIRPORT (650, 0, -450): runway x3, apron, two
  terminal modules, jet bridge, A340 at the gate, tower (170, 215 local), hangar, 2 kit jets, bus, baggage trucks,
  containers, stairs, fire truck. `fittedCopy` / `fitParts` = the shared fit helper (buildProps uses it too).
- NOT used (non-commercial licences): bmw_m5_e34 (CC-BY-NC-4.0), 1978 Blazer (CC-BY-NC-SA).
- Credits for the description (CC-BY): Semi Truck Baked (3DE_Study), Car Scene (toivo), Shopping Trolley (MehraN),
  plane a340 (mamont nikita), Airport Tower (hosein hajipour), Desk Set (Ren Viro Store), Mailbox (Raphael Escamilla),
  Landline phone (alixor22). Sketchfab Standard: Dirty Dustbin, Airport Pack Total. Poly Haven (CC0): grass, HDRI,
  asphalt, tiles, leafy grass, tree.
- New views 18-24: manager's phone, salesman's phone, labels in the mail, envelopes + tickets (night), mail drop box,
  airport (day), plane over town. Sheets: out/pudding/env/r5_sheet.jpg, r6_sheet.jpg, r6b_pair.jpg.
- Open: airport is a first pass (no runway markings / taxiway, dark apron, the terminal modules' glass reads as a tower
  from the gate view); store 2/3 interiors; no airport interior (the kit's check-in desks are unplaced).
- r7 airport polish: the kit atlas is BLEND -> `fittedCopy(..., { opaque: true })` (ghost-glass buildings); kit pieces
  are now baked in the loaded scene's world space (baking in node space dropped the Z-up root fix: the terminal stood on
  its end, the kit jets tipped over). Painted surfaces in `buildAirport`: runway 09/27 (1400 x 46 m, edge lines,
  centreline, piano keys, aiming blocks, numbers), two taxiways with centrelines + hold lines, a pale concrete apron
  (tiles photo, 6 m) with stand lead-ins / stop bars / numbers, a taxilane and a service road (NOINK canvas overlays,
  polygon offset). Check-in hall in the east module (TERMINAL_FLOOR 0.3): 4 check-in desks, 2 departure boards,
  security, boarding desk, 18 seats, cafe, bins, adverts. Views: airport (day), airport aerial (fog 500-2600),
  check-in hall, terminal front. Sheet: out/pudding/env/ap4_sheet.jpg. Open: the stand lines are too thin to read
  from the aerial; the terminal-front view is half blocked by the jet-bridge end.

## r8 (2026-11-10, user: "those are trash, enhance everything like you would have built it from scratch")
- Measured vs the 38 reference frames: lum 0.42 vs ours 0.42 (fine), median saturation 0.49 vs 0.24, grit
  (mean |laplacian|) 58 vs 72. Paint pass: scripts/paint_textures.py (median x2, detail x0.5, sat x1.55, warm lift;
  originals kept as *.orig.*) over every prop/tree/ground photo; photoGround detail x0.55 and painted base colours;
  day world sat x1.3, HDRI sat 1.5, sky-hue shade mix 45 % -> 25 %. Result: sat 0.34, grit 61.
  Sheet: out/pudding/env/r8b_before_after.jpg (top before, bottom after).
- Verdict: a texture/colour pass only closes part of the gap. What separates us from the refs is the build method:
  the refs are designed frames (a subject filling the shot, clean painted surfaces, dense set dressing in view,
  designed light), ours is a sprawling world of mixed sources (photo grounds, photo tree, HDRI, scanned and game-kit
  props, procedural houses) shown in wide tour views where half the frame is empty asphalt.

## r9 (2026-11-10, user: "the lighting in the sky and the environment still doesn't match")
- Sun vs HDRI: the sun was set per view (az/el) while the photo's own sun stayed wherever the EXR put it, so the lit
  cloud side and the bright part of the sky pointed one way and the shadows another. `skyStats` now finds the HDRI
  sun (brightest texel above the horizon: sunAz in the dome's frame, sunEl); outdoor day views take the sun height
  from it and turn the dome (`yaw`) so the photo's sun sits on the side the shadows come from.
- Ground edge: the fields stopped ~200 m out (day fog far 760 m), so the aerials showed a flat green slab cut against
  the sky. One 5 x 4.6 km lawn at y -0.3 under the whole map now runs into the fog.
- Horizon colour: the fog took the raw HDRI horizon but the dome draws it at sat 1.5, and the colour under the
  horizon was the gradient sky's c0. Both now = the dome's own saturated horizon, so fogged ground = drawn horizon.
- Sheet: out/pudding/env/r9_before_after.jpg (top r8b, bottom r9).

## r10 (2026-11-10, user: "enhance the sky using different lighting sources")
- harald/shade.ts (shared by harald + pudding only; every other short has its own copy): opt-in `uSkyCube[6]` (world-axis
  ambient cube) + `uSkyMix` (0 = off = old flat uShadeCol). The shade colour = mix(uShadeCol, cube(normal), uSkyMix).
  Cache key twoTone8_.
- env.ts `skyStats` also returns the photo sun's hue (`sunCol`, texels within 5 % of the peak), its irradiance (`sunE`)
  and the upper sky box-averaged to 128 x 32 with the sun core left out (`lo`). `skyCube(S, yaw, expo, sat, groundAlb)`
  = cosine-weighted irradiance of the dome as drawn on +X -X +Y -Y +Z -Z, the lower hemisphere = an even ground lit by
  sky + sun times its albedo (down faces = all bounce, walls = half).
- World.tsx outdoor day: cube scaled so the sky-seeing faces average the preset shade brightness, saturated x CUBE_SAT
  1.6, SKY_MIX 0.6 over the preset violet; the key takes SUN_HUE 0.4 of the photo sun's hue; ground albedo #6f7a4c x 0.6.
  Replaces the r2/r8 flat 25 % upper-sky tint. Interiors / golden / night: uSkyMix 0 (unchanged).
- r10a (bounce at full albedo, raw sky hue): walls read grey-olive (cube +-X ~ (0.2, 0.26, 0.19) vs preset shade
  (0.24, 0.29, 0.6)), so r10b halves the bounce and saturates the cube.
- Result: small. Mean change 1-3/255 per frame; shaded walls a little less lavender, cast shadows a little bluer;
  shade-band median hue unchanged (it is dominated by the mauve asphalt, hue ~350). Sheets: r10_before_after.jpg
  (top r9, bottom r10b), r10b_zoom.jpg (pairs r9 | r10b: store front, garage, side fence).
- Read: with the sun and horizon already matched (r9), what still separates sky and ground is surface colour (the
  pink-mauve asphalt and concrete under a cool blue sky) and the photo sky vs painted world, not the fill light.

## r11 (2026-11-10, user: "yes, repaint them" = the asphalt and concrete under the blue sky)
- env.ts photoGround bases: asphalt #746a70 -> #6b7179 (on screen lit lot (125,101,101) hue 0 rose-brown ->
  (108,111,113) neutral slate; shade (82,74,112) -> (69,82,122) blue). A first #667380 overshot to teal (hue 205,
  sat .16). Concrete tiles #e2d8c4 -> #e8e6dc (driveway lit (196,184,161) hue 40 sat .23 -> (202,201,191) sat .09).
- Every road, lot, sidewalk, driveway and the airport runway/apron share these two maps. The bright apron still reads
  cream in full sun (231,223,196): the warm key + grade shoulder on a near-white surface, left as the warm-highlight rule.
- Sheet: out/pudding/env/r11_before_after.jpg (top r10b, bottom r11).

## r12 (2026-11-10, user: "paint the sky")
- World.tsx `PAINTED_SKY = true`: day views draw the painted LOOK.day gradient (makeSky, the same one golden/night use)
  instead of the HDRI dome, plus 24 cartoon cloud cards (harald paint.ts `cloudHD` x CLOUD_DAY, 7 shapes, NOINK, fog
  off) on a ring 900 m round the lens (follows it like the dome), el 9-39 deg, 230-430 m wide. `false` = back to the
  photo dome (the EXR still loads for that switch).
- Painted day ties: fog = the gradient's own horizon c0 (the preset's bluer #c4d6ea fog would band against the cream
  horizon); sun height back to each view's el; the r10 sky fill now integrates the painted gradient
  (env.ts `skyCube(sample, sunUp, groundAlb)`, `photoSky` = the old HDRI sampler), ground bounce lit by the preset key.
- r12a: 14 clouds at 5-24 deg hid behind the roofs in most views, and the painted blue x CUBE_SAT 1.6 painted the cast
  shadows bright blue -> r12b: 24 clouds higher and bigger, painted fill saturation x1 (the HDRI path keeps 1.6).
- Sheet: out/pudding/env/r12_before_after.jpg (top r11 photo sky, bottom r12 painted). Open: the aerials look down,
  so they show no sky, only the cream horizon haze; clouds are lit up-left whatever the sun side.
- r12 REVERTED (user: "revert the sky it looks bad"): PAINTED_SKY = false -> the HDRI photo dome, r11 look (stills
  r12r_255/465 match r11 within 0.2/255). The painted path stays in the code behind the switch, off.

## r13 audit (2026-11-10, user: "check the reference and look for improvements in the entire world")
All 29 views at f 15 of each (out/pudding/env/audit13/v*.jpg, sheets sheet_0/1.jpg) vs the 38 skill reference frames.
Ref median: lum .35, std .21, p2 .09, p98 .91, sat .49. Ours: lum .49, std .20, p2 .12, p98 .92, sat .23.
Ranked findings (not built yet):
1. Big surfaces near grey: lot/street views sat .11-.17 (store front, lot aerial, dock, north street, Sunrise, Maple, rig).
   Ref grounds are coloured (blue-violet pavement, warm sand, orange wood). r11 fixed the asphalt hue; it needs a
   saturated slate-blue body, not neutral grey.
2. Night is not night: envelopes+tickets lum .65 sat .13, garage night lavender-bright. Refs: deep blue + warm pools.
3. Interiors are white boxes: offices p2 .15-.26 (no darks), beige walls + grey carpet + empty floor; store aisle lum
   .64-.68 white-floor glare. Refs: one strong wall colour, patterned floor, posters/clutter, lamp pool, dark corners.
4. Empty foregrounds: the lower 50-60 % of the exterior frames is bare asphalt (refs: a subject fills the frame).
5. Flat exteriors: std .13-.18 on lot/street/rig views; no deep darks under cars/eaves/canopy.
6. Aerials: lime lawns, grey horizon haze; airport aerial reads as a toy layout on an endless tiled field.
7. BUG: "check-in hall" is the only interior view without `over: STORE_LIGHT` -> muddy brown, p98 .57.
8. The tiles photo reads as bathroom tile outdoors (driveway, apron).
Sky stays the photo (user rejected the painted sky in r12).

## r14 (2026-11-10, user: "yes, fix those" = audit items 1, 2, 3, 7)
- 7 check-in hall: `over: STORE_LIGHT` + `inTerminal` (new View flag): the terminal modules (DYN.terminal, env.ts
  buildAirport) stop casting shadow in that view; their roof had put the whole hall in shade.
- 1 colour: asphalt base #6b7179 -> #5a6072 (blue-slate; a #5c6684 pass read as blue paint); Valley Foods stucco
  #dcc7a2 -> #e6b07c peach-tan; Maple Foods #e2d6bc -> #dcb878. Store vinyl = cream #e2d6bc + mint #9fc2a8 checker.
- 3 interiors: STORE_LIGHT lit 1.9 -> 1.6, shade .46 -> .36 (glare, no darks); carpet #5d6878 grey-blue -> #56424a
  plum-brown (a #7a3a44 pass read loud red); manager's office = dark 90s wood panelling (`woodPanelT`) on its 3 inner
  faces in front of the store inner wall (D0 + 0.12 / W1 - 0.12) under the green band; sales office wall #e6e0d2 ->
  #7fb0a0 sage-teal.
- 2 night: `NIGHT_OUT` override on the two night views (moon lit [.5,.55,.95], shade [.12,.13,.32]); garage bulb
  #fff4dc x1.6 r10 -> #ffcf8a x2.0 r7, driveway spill .5 -> .15. BUG found + fixed on the way: an r14 end-of-line
  comment had swallowed `lights.add(GL); NIGHT_LIGHTS.push(GL)` (+ the SP pair): the bulb was never in the scene.
- Measured, all 29 views (median): lum .49 -> .44, std .20 -> .21, p2 .12 -> .11, sat .23 -> .34 (refs .35/.21/.09/.49).
  Sheets: out/pudding/env/r14/sheet_0.jpg, sheet_1.jpg; before/after out/pudding/env/r14/before_after.jpg.
- Still open from the audit: 4 empty foregrounds, 5 flat exterior contrast, 6 aerials (lime lawns, grey haze, toy
  airport), 8 tile photo on outdoor concrete; the night driveway in front of the garage is still pale.

## r15 (2026-11-10, user: three asset zips + "yes do those" = audit 4/5/6/8; run cut off by the usage limit, finished in r16)
- User packs via scripts/prep_props.py: mailbox_lp -> props/mailbox2 (PropKind "mbox": every curb mailbox; BLEND material
  forced opaque, cobweb card dropped, door to the street), cardboard_box -> props/cbox ("cbox": stacks on the dock platform
  + a pile by the dumpster), gaming_desktop_pc -> props/pc (floor tower beside the manager's desk, env.ts fillSlots).
  Note: a modern gaming tower in a 1999 office is out of period; swap for a beige tower if it reads wrong on screen.
- Audit 4 (empty foregrounds): Valley lot half the stalls taken, other store lots 35 -> 60 %; `parkIf` skips a stall within
  3.5 m of any lens or 1.8 m of a lens's centre line (town.ts LENSES, filled by World.tsx). Store-front view keeps its
  sight corridor clear, so its near stalls stay empty.
- Audit 8: every outdoor slab = the painted pour (concreteCanvas #dcd9d0); the airport apron still uses the tiles photo.
- Bug fixed in r16: the carton block used `dockH` before its `const` (TDZ crash); moved below the declaration.

## r16 (2026-11-10, user: "add volumetric environmentals and elements and light and physics and stars")
- New src/videos/pudding/atmos.ts (all frame-pure, all NOINK):
  - stars: 3200 points (35 % in a tilted milky band), magnitude-weighted size, scintillation, faded at the horizon; a
    painted moon + halo placed along the night key direction (so moonlight and moon agree).
  - volumetric lamp beams: open cones under every street lamp (night light k >= 2.5), additive, view-angle soft rim,
    brightest at the bulb, faded before the ground, drifting 3D-noise dust. Halos (sprites) on every night light >= 0.6.
  - ground mist: 3 drifting additive noise sheets (y .12/.42/.85) at night ground-level views (x3 strength washed the
    ground white; now x0.9/0.6/0.35, subtle).
  - specks: interior / night-garage dust (Brownian sines + ~1 cm/s settling, glints), outdoor day pollen on the wind,
    moths on noisy orbits round night lamps.
  - falling leaves (day/golden, ground level): up to 160 from the 10 nearest crowns ahead of the lens; terminal fall
    0.6-1.1 m/s + wind drift + pendulum flutter (glide dips at swing ends, banking with the swing, 25 % tumble), land
    flat and stay; phases picked so no leaf restarts inside a 1 s view; landed leaves within 4 m of the lens hidden.
  - wind: `applyWind` chains a world-space sway onto materials tagged userData.wind (tree leaves 12 cm, bark 6 cm, grass
    5 cm): cantilever bend ~ h^2, travelling gust + per-instance phase, leaf flutter. Shadow maps do not sway (shortcut).
- New view 29 "street (night)" (frame 870-899): hero street from across the road, moon + stars + lamp + warm windows.
- Lawn base #5a9a40 -> #4f8a45 (audit 6, aerial lime): small change, the far field still reads bright green.
- Not done: day sun shafts / god rays (the sun sits behind the lens in every day view, so screen-space rays would not
  show); audit 5 (flat exterior contrast); the pale night ground (lowering NIGHT_OUT lit .5 -> .32 moved the road 2/255,
  so it is driven by something else; reverted).
- Stills: out/pudding/env/r16/ (a_ first pass, b_/c_/d_ tuning; d_sheet.jpg = night before/after).
- r16b (user re-sent the 3 zips; unchanged since the r15 import): close-up check. Mailbox: the model's long axis is x, so
  FIT yaw -PI/2 points the door at the street (kept); the "labels in the mail" envelope bundle was still laid sideways for
  the old hand-built box -> now out of the street end (town.ts mailOut). PC tower + dock cartons read fine.
  Stills: out/pudding/env/r16/g_crop.jpg (mailbox), f_props.jpg (mailbox / PC / dock cartons).

## r16c (2026-11-10, user: "use the verifier ... the pc on the ground instead of replacing the old models ... plenty of issues")
- User models now REPLACE the old ones: the gaming PC stands where the beige box computers were (manager's desk + the
  salesman's desk, town.ts PC_SPOTS, screen turned to the chair); the pack's own desk slab ("Material") and the cables
  hanging under it are dropped (fitParts `drop` now also tests node names). The user's carton replaces the 7 box cartons
  on the garage shelves (prop "cbox").
- Two comment-swallowed-code bugs found (same class as r14): `slot("phoneSales", ...)` was inside a `//` comment (the
  salesman's phone never existed), and the sales office window mullion loop. Both restored.
- Verifier (Opus, high; 1 of 2 allowed calls) on out/pudding/env/r16v/ours_A/B.jpg vs refs.jpg. Fixed:
  1 aerials V12/V24 framed below the horizon (V12 pos -230/80/75, V24 y 330); lawn blades 6.2/15/7.9 -> 6.2/12.6/8.4,
    lawn macro 20 % desaturated + 70 m farm-field patches past 120 m (macro now matches texture clones by image source,
    so the airport field gets it); apron = painted concrete (was the tile photo).
  2 V26 terminal front reframed lower and closer (bare plaza still ~40 % of the frame).
  3 V19 the "second desk" was the PC pack's own desk: dropped; phone now in frame.
  4 V0 / V6 / V10 / V21 / V25 reframed closer (floor/lot share down; V10 driveway still ~45 %).
  5 V3 checkout: labelled groceries on the belt, a divider bar, candy racks on the customer side.
  6 V9 fence run ends on a post; leaves within 3 m of the lens (flying) / 4 m (landed) hidden.
- Not fixed: airport kit props carry little ink at aerial distance; V26 terminal arch stays flat-shaded (kit model).
- Stills: out/pudding/env/r16w/after.jpg, after2.jpg.

## r16d (2026-11-10, user: "run verifier again" = verifier call 2 of 2)
- Verifier 2 on out/pudding/env/r16x (all 30 views). Fixed:
  1 V10/V17 garage cases: real gaps (4-5 cm), +-4 cm offsets, +-7 deg turns, every 7th case turned 90 deg, holes, a
    ragged tipped top row, 3 tints (were 1 cm gaps, read as one textured wall). The peel set's tables stay (script).
  2 V21: printed cups (brown "Smooth" band + barcode, foil lid; peeled = white + foil), printed UPC label slips, folding
    table cream -> cool grey, garage bulb k 2.0 -> 1.6. Still warm overall.
  4 V6/V7/V18/V19 carpet #56424a maroon -> #5a5670 dusty violet-slate (#4a5a8a rendered loud royal blue).
  8 V29 camera nearer the curb. 9 V16 Maple Foods from the west side (was Sunrise's mirror); parked car2 share 25 %.
  3 grass blades 6.2/12.6/8.4 -> 6.8/11.6/6.2: still bright green with teal shade (partial).
- Not fixed: V25 hall floor (a tiled plane never showed; removed) and ceiling; V26 terminal cut-away (kit model);
  V2 trailer front cut by the frame (the cab is in V28); V0/V2/V15 asphalt share.
- Stills: out/pudding/env/r16y/after.jpg, w.jpg.

## r17 (2026-11-10, user: "yes, rebuild them" = the check-in hall + the terminal front, verifier 2 items 5 + 6)
- town.ts `buildTerminal` (TERM, local to AIRPORT: x -70..30, airside z 105, landside z 165, floor 0.3, roof 10): our own
  1990s regional terminal replaces the kit's two cut-away modules (env.ts no longer places 07.Modulo1/2 or the kit
  interior; kit seats + bins stay along the glass). The group is in DYN.terminal (no roof shadow in the hall view).
  - Shell: precast sand panels (joint texture), teal coping, rooftop units, a dark curtain wall (2 m bays) with a daylight
    inner face, 3 pairs of automatic doors, a glass band on the airside, "VALLEY REGIONAL AIRPORT" on the band.
  - Landside: a deep canopy on steel columns with downlights and 4 teal DEPARTURES / TICKETING / CURBSIDE CHECK-IN fascia
    panels, the sidewalk, a yellow curb, NO PARKING / LOADING ONLY signs, benches + bins, a 2-lane drop-off road with lane
    dashes and a median curb, 4 cars at the curb.
  - Ticketing hall (z 124-165): terrazzo floor (speckled, slate + rose inlay bands), lay-in ceiling at 7 m with light
    panels, wood wainscot + blue upper back wall, 32 counter positions (beige CRTs + printers, bag scales, belts into the
    wall with rubber strips), backlit panels for 4 fictional carriers (Pacific Air, Sunwest, Golden State, TransAmerican),
    CHECK-IN position signs, queue stanchions with blue belts, 3 hanging 2x2 flight monitors (DEPARTURES boards),
    overhead wayfinding (TICKETING, GATES A1-A12, BAGGAGE CLAIM), columns, suitcases.
- Views: check-in hall pos (-11, 1.65, 141) -> (-19, 2.7, 127) local; terminal front pos (16, 1.7, 198) -> (-14, 7.5, 166).
  The front's name sign sits at y 10.3 so the canopy edge does not hide it from the curb.
- Stills: out/pudding/env/r17/a.jpg (hall, front, apron, aerial first pass), final.jpg.

## r18 (2026-11-10, user: "the quality still didn't match our references, so do one more run and then move to characters")
- Measured all 30 views vs the 38 skill ref frames (luma mean / std / median sat / grit / corner-centre luma):
  refs .35 / .207 / .484 / 4.19 / .757; ours r16 .41 / .197 / .343 / 4.29 / .928. Grit already matched; the gap was
  exposure, saturation and the refs' framed corners.
- World.tsx `PUD_GRADE` (pudding-only finish over the shared harald GRADES; other shorts untouched): tone knots x
  [1, .8, .83, .86, .93, .98, 1] (press the darks, hold the top), saturation x1.45 / 1.45 / 1.35, vignette [.32, .3].
  r18a (flat x.88, sat x1.35, vig .42) measured .336 / .173 / .431 / 3.89 / .684 over all 30: right exposure but flat and
  over-vignetted -> r18b/c. Sheets: out/pudding/env/r18/ours_A/B.jpg (r18a), out/pudding/env/r18c/before_after.jpg.
## Characters r1 (cast sheet v1 -> r18b)
- toon.ts (pudding copy; backup toon.ts.bak_r18pre): "lady" hair 6 high-contrast strand arcs (read as striped knit caps)
  -> 2 soft strands (mix .16); bun spiral 3 -> 2 quieter arcs; cap cut .3 -> .25 HH (the brim sat on the brows).
- Sheet.tsx (backup Sheet.tsx.bak_r18pre): labels at the top of each cell (were over the feet); volunteers relaxed /
  hands-on-hips / belly (all six had stiff CLASP arms); driver shrug face dazed -> nervous.
- Turn sheet re-rendered (gate after a toon.ts change): out/pudding/turn_r18_0..2.jpg, clean front -> back.
- Cast sheet: out/pudding/cast_r18b_0.jpg. Next: shot list + sequence sheet (one engine key frame per shot).
- Verifier budget: both allowed calls (CLAUDE.md: max 2 per short) were spent on the world stills (r16a, r16d).

## r19 drive test (2026-11-10, user: "some scenes would require drivers sitting inside cars, build some test scene first")
- New src/videos/pudding/drive.ts `makeDriveCar(src, carTex, paint, who)`: the hero split sedan with
  - see-through glass decided in the shader from the atlas: a texel in the window band (body local y > .9 m) that is not
    paint (atlas alpha = carPaintMat's paint mask) and not bright chrome (linear luma < .35) is cut from the body and
    redrawn by a second layer as a 20 % sky-blue tint (DoubleSide, after the cards). Dead ends on the way: a navy colour
    mask (canvas loses alpha-0 colours; offline it still missed glass with reflections -> patchy side windows); a
    `color_fragment` hook (carPaintMat had already replaced that include: the cut hooks after `map_fragment`).
  - an interior sized from the measured body (skin half-width .93, beltline ~1.05, roof 1.42, windshield foot z ~.95):
    floor, two front seats + rear bench (tuck-and-roll vinyl texture), dash, wheel + column, door trims, headliner.
  - the driver: a toon `sit` card (cardShade, NOINK, Y billboard) on the left-hand seat, pose redrawn from the lens yaw /
    height via TurnSheet `lensOpts` (profile from the side, face through the windshield, back from behind), hands on the
    wheel when not seen from behind. DRIVER_K .68, soles .44 m: the face clears the wheel, the crown stays under the roof.
- World.tsx views 29-33 (frames 870-1019, `drive: 0 | 1`): side window, 3/4 front, windshield, rear 3/4 high (the guy, red
  sedan, day) and the manager at night (white sedan, shock face). The night street view moved to index 34 (frame 1035).
- Open: in profile the arms hang instead of reaching the wheel; no rear-view mirror; the semi's cab has no driver yet
  (the truck is the instanced kit model, no interior).
- Stills: out/pudding/drive/i.jpg (5 views), i_zoom.jpg (windshield, side, night at full size).
- r20 (user: "fix both" = hands on the wheel from the side + a truck driver):
  - drive.ts refactor: `glassify` (body cut + tint layer from one GLSL test over the texel and vP = vehicle-local
    position), `seatDriver` (wheel + column + the card), `makeDriveCar`, new `makeDriveTruck`.
  - Hands: `abs` arm targets = the wheel's two grips projected onto the card plane every frame (card right =
    (cos yaw, 0, -sin yaw), design x = 300 + offset / (SU x K), y = 975 - height / (SU x K)), sorted left/right. They
    hold the rim from the side, the windshield and 3/4. Grips at eleven-to-one (ten-to-two sat under the sedan's beltline,
    the door hid both hands from the side).
  - Truck: the Semi Truck Baked has no glass in its textures (windshield painted body teal, door windows cream
    chrome-atlas panels), so its windows are cut by position: door windows |x| > .85, z 1.5-2.7 and the windshield
    z > 2.7, y 2.05-2.78 (fitted metres; cab at +z, left +x). Day-cab interior: floor, back wall, two seats, dash,
    headliner; the driver (DRIVER outfit, neutral) soles at 1.69 m, wheel r .22 tilted -1.0 rad.
  - World.tsx views 34-35 (frames 1020-1079): truck cab side, truck 3/4 front; truck at (-266, 0, 11.2) heading west.
    The night street view moved to index 36 (frame 1095). Rig expressions per vehicle: smile_closed / shock / neutral.
  - Stills: out/pudding/drive/l.jpg (all 7 drive views), l_zoom.jpg (car side, truck side, windshield).

## Storyboard v1 (2026-11-10, user: "write me the storyboard for the entire video, till then I will generate the VO;
## based on my previous video visuals + the reference camera/scene moves; use the cartoon skill")
- out/pudding/STORYBOARD_v1.md: 17 takes / ~48 pictures for script v2, frames estimated at 3.7 words/s (~71 s) until
  the VO's words.json exists. Grammar: ref 08 (twin; sheets s01/s03/s08/s11/s18/s25/s28 studied) + Harald (continuous
  takes, backward fly-over, roof hides the time skip, fly-through an opening, one-move laugh, truck alongside).
- Bold proposals awaiting the user: "SORRY, NO PUDDING" door signs, cubicle peekers, neighbour thumbs-up, cashier cameo
  under the plane at the end. Next: VO -> words.json -> re-time -> sequence sheet -> approval -> animate take by take.

## Test run 1 (2026-11-10, user: "without the vo do me a test video run assuming the timestamps")
- New: `src/videos/pudding/story.ts` (17 takes from STORYBOARD_v1 at 3.7 words/s, 2140 f: Catmull-Rom lens keys + a slow creep
  counted from each continuous chain's start, one sun per chain, set toggles, actors = card states, drive rigs, carts, the
  plane), `TestRun.tsx` (comp `PuddingStory`: base canvas + an "over" canvas mounted only inside dissolves). World.tsx: the
  per-frame code is now `apply()` run in useFrame(-1) per canvas (TONE/CHAR are module-global; set in React render, the 2nd
  canvas's light won in both), takes a `StoryDef` (`TOUR` keeps the world tour identical), poses standing/walking/sitting cards
  (drive.ts `makeCard` exported, TurnSheet `lensOpts` per frame), carts (trolley glb copies), drive rigs and the plane.
- Bugs the dissolves exposed (render_qa pops at chunk joins): town.ts `EXTRA` was one module Group (a 2nd world build re-parented
  it: garage sets/payoff/phones/plane vanished from the 1st world) -> a fresh Group per build; env.ts `applyMacro` + atmos.ts
  `applyWind` wrapped the shared cached materials again on every build (doubled macro = washed asphalt) -> once per material.
- Render: out/pudding/test1/render_chunks.sh, 540x960 preview (`--scale 0.5`, props post.dpr .5), ~10 min.
  out/pudding/test1/Pudding_test1.mp4 (71.3 s, no audio). render_qa: only the D3->E1 dissolve (887-894) and the E2 roof wipe (1015).
- Known gaps (animatic level): no props in hands (cups, phone handset, envelopes, tickets), shelf empties in one swap, no sparks,
  no case falling, no cart cases, salesman start shows the back of his head close, H1 end a seated volunteer looms, plane end has no
  town in frame, airport hall/terminal people placed by guess.

## Test 1 notes -> colour c1-c3 + REWORK_v2 (2026-11-10)
User: "colors way too off, scenes don't make sense, too much teleportations, no pudding prop, no realistic physics, no
peeling of labels, look at the prison video (ref 18) how well the environment is created", "the motion you did not follow
the skill". Measured vs ref 18: ours luma .38 / p10 .13 / sat .48 / dark hue 236 vs .52 / .24 / .40 / 219.
World.tsx c3: PUD_KY lifted [1.85, 1.42, 1.2, 1.1, 1.04, 1, 1], grade sat x1.1/1.32/1.22, azure tintS, vig .18; world sat
day 1.18 / other 1.05; STORE_LIGHT + NIGHT_OUT shade/lift azure -> luma .50 / p10 .22 / sat .35 / 222
(out/pudding/color/before_after.jpg). Open: violet carpets, rainbow shelves, pale night. Plan: out/pudding/REWORK_v2.md.

## Hook 6 s body-motion test (2026-11-10, user: "just a 6 second render with correct body motions from the updated cartoon skills")
- New src/videos/pudding/cast.ts: port of the approved engine's toon-independent cast (harald/cast.ts Pool/Actor/Fx, put(),
  person tiers, lidAt blinks + swap blinks, accent pop + head-tilt spring + body take on swaps, walk micro-motion, idle head
  drift, breathing, gait(), toCard abs arms, turnTo, backOut/take/spring, contact pools + day tails; harald/world.ts stage
  loop as StageRenderer). Drawn with the pudding toon. World.tsx: Shot.stage + StoryDef.setup (story-owned 3D props).
- hook.ts (comp PuddingHook, HookTest.tsx, 180 f): guy pushes the trolley glb down aisle 7 (gait stroll, decel to a stop, hands
  abs-pinned to the handle), turns to the shelf through profile (turnTo 9 f), grin swap under a blink, four sweeps (4 f
  anticipation dip, backOut reach, 3 f grab, 8 f pull + body take); 16 3D "Smooth" 4-packs drag to the shelf edge, fly
  ballistic (g 9.8, 13-14 f, spin) into a heap in the basket, two damped hops. Lens: ground level backing at his pace,
  one 26 f smootherstep glide to a high front 3/4, 0.24 %/f creep.
- out/pudding/hook6/Pudding_hook_6s.mp4 (1080x1920, 20 MB). render_qa: all PASS.
- v2 (user: "the hands are looking goofy"): v1's abs hands pinned to 3D points (shelf, handle) let the elbow solver knot the arms
  (loops on the handle, fists meeting at the belly, T-rex hands, flared elbows, arms behind the cart). v2 restages across the
  picture plane: he stops, lets go, steps beside the cart facing the lens (shelf screen right, cart screen left); every hand is a
  designed shoulder-relative pose (push grip close on the bar, rest bowed at the sides, sweep = tuck -> straight-out reach at the
  shelf level -> rake across his front, the other hand open over the basket); no eye-level shelf row (it crossed his face).
  out/pudding/hook6/Pudding_hook_6s_v2.mp4, render_qa all PASS.

## Scene 1 (hook line), two versions to compare (2026-11-10, user shot notes; plan out/pudding/scene1/PLAN.md)
- New: `packs.ts` (PackSet: the "Smooth" 4-pack as 3 InstancedMeshes, cups/lids/trays; heapSlots pyramid or tower; lids now
  chocolate foil #9a6236: a pile of white lids read as rubble), `sceneA.ts` + `sceneB.ts`, comps `PuddingSceneA` /
  `PuddingSceneB` (Scene1Test.tsx). hook.ts exports its poses + makePack (fixed: the tray never got added, a `//` swallowed
  `g.add(s)`). World.tsx View.pud "none" (no painted pudding face: 3D packs on the real boards). town.ts lane 4 (c = -2): no
  belt groceries, no divider, no bag rack, no light pole (all collided with or split the scene-B two-shot).
- A (275 f): follow 3.4 m behind down aisle 7 -> he stops at the START of the pudding section -> the lens trucks left while he
  steps beside the cart and turns round through the shelf side to the lens (shelf screen right receding behind him, cart
  screen left) -> 2 slow sweeps + a 7-rake flurry: all 60 packs on 3 boards slide along the board edge to his hand and fly
  into a tower in the cart -> a 24 f crane-up reveals the bare boards. Tried and dropped: an orbit over gondola 5 (its top
  filled half the frame), an in-aisle orbit (radius 1.4 m: cart + body filled the frame, card lean at 60 deg looked broken).
  Hanging aisle signs (MeshBasic) no longer cast shadows (they laid dark slabs on the floor).
- B (410 f): walk-in 3/4 front past the lens with the glass front + parking lot behind -> crane up over the open floor beside
  lane 4 (4.2 m, fov 66) looking down the store -> timelapse: aisles 7 / 6 / 5 (5 exits the frame's left edge and comes
  back), 100 packs fly off the shelves into a teetering tower each trip, tipped onto a 300-pack cone at lane 4's belt end ->
  he loads 12 from the pile top onto the belt and zips to the bagging end -> a 26 f drop-and-pull-back onto the two-shot
  (backOut settle) -> belt conveyor, she scans one pack per 12 f (abs hand on the pack, red scanner flash), glance, shock
  take with brows, then "nervous". The pile had to be a steep 1.8 m cone: at 0.5 m the belt counter hid it from the two-shot.

## VO + plan v2 + look2 + scene 1 v3 (2026-11-10, user: VO "VO pudding .mp3" + a rough storyboard for the whole video;
## "didn't like the lighting and the colors used inside the store", "the timelapse ... not following the person", "static")
- VO -> public/pudding/voice.wav, words.json (faster-whisper medium.en on the GPU; "12"+",000" and "$3"+",000" merged),
  mouth.ts (MOUTH loudness string + visemeAt on the pudding words). 266 words, last word ends f1875 (62.5 s).
- out/pudding/PLAN_v2.md: the whole video on VO frames, 10 scenes, the user's camera words literal; my proposals where they
  said "I don't know" (neighbours: rise over the fence into the BBQ yard, orbit the whisperers, dad yells over the shoulder;
  "You see": ref 10's exchange window = labels -> envelope -> mailbox -> airline window -> tickets; payoff: label bundles
  instead of pudding, since the cups went to the food bank).
- look2 (store): STORE_LAMPS (20 warm PointLights under the troffers, k 3, on only with the lens inside the store),
  STORE_POOLS preset (dimmer even key, azure shade) for the store views + scenes, inner walls teal #4f8c9c, floor checker
  cream/#6e978f, interior vignette .34. A 4.3 m ceiling can't make tight pools: k 8 just washed the floor; k 3 = warm glow.
  Lane 4's candy rack + impulse rack removed (blocked every view onto the cashier).
- scene1.ts + Scene1Comp.tsx (comp PuddingScene1, 266 f): two canvases, pre/post, an 8 f match dissolve 172-180 (the
  user's time skip): the lens holds the SAME offset from him in both (OFF_P/OFF_L) so his hands + the 4-pack keep their
  screen spot. Timelapse lens = a ramp + his x smoothed +-9 f (weight .82), look on his smoothed x: it follows him into
  each aisle. Drop lands at TS2 (her 6.5 m + him 8.5 m in one frame). Her line "Sir, I think ..." lip-synced (visemeAt
  205-259). Stills: out/pudding/scene1v3/sheet1-3.jpg. Sound: scene1v3/sound.py (VO + beeps/clatter/whoosh at -19 dBFS).

## Scene 1 v4 (2026-11-10, user on v3: "hands perspective", "camera perspective", "not a proper good looking transition",
## "not dynamic slowmo or timings, not a proper speed ramping")
- scene1.ts rewritten (v3 backup scene1.ts.bak_v3): a world clock W(f) with a speed ramp (1x walk-in -> ramp 38-54 -> 7.9x
  timelapse -> brake 96-104 -> 0.25x slow-mo 104-120 as the 3rd load tips into the pile -> back to 1x by 132); the rate is
  solved so the 3rd tip lands on f105. All action keyed in world frames; legs cycle on picture time while rate > 1.6.
- Dumps rerouted (WAY point): he comes in from +x so the cart tips INTO the pile (v1-v3 tipped away from it).
- Hands: front-on lens at chest height, 3.1 m, fov 30 -> 24 zoom; the 4-pack held at chest height (F + 1.08), label band
  square to the lens; the lifted pack is the pile pack nearest his chest (the pile top put his arm over his head).
- Transition: the zoom framing is identical in pre/post through the 8 f dissolve, then the post lens pulls back to the
  two-shot while he sets the pack down at the counter midpoint and she scans it.
- Two-shot TS2 moved to the open floor on her side (the customer-side spot made two moves cross the lane: her face/arm
  filled f129/f150), fov 58.
- Sound: scene1v4/sound.py replicates the clock (dumps f65/81/105): ramp-up sweep, fast-forward ticks, a falling brake
  sweep, a stretched pitched-down clatter on the slow-mo spill. Clip: scene1v4/Pudding_scene1_v4.mp4, render_qa clean.

## Whole video r1 (2026-11-10, user on scene 1 v4: "only two shelves", "hold the chocolate pudding ... from a side profile
## angle", "piling up on the side of the counter, it should be on the front", "hand transition smooth and slow", "speed ramp
## for the video not for the sound VO", "i need the whole video at once with the verifier once and its fixes")
- scene1.ts v5 (backup .bak_v4): 2 aisle trips; picture-only world clock 1x -> ~10x -> 0.3x slow-mo on the 2nd tip (f72) -> 1x;
  the pile a LOW wide mound on the customer side in front of lane 4 (a 0.6 m-radius cone grew a 1.8 m column that hid her);
  "chocolate pudding" = a true profile card (new cast.ts putSide -> bodySide, hold grab, mirror) on a 32-28 mm long lens;
  one continuous take, a 50 f hand-over move (no dissolve) onto the two-shot from behind the pile; scene 2a "back the next
  day" on the same lens: trucks left, the sky cycles day/golden/night/day, he loads the pile, leaves, comes back for a load.
- full.ts + FullComp.tsx (comp PuddingFull, 1900 f): scenes 2b-10 on VO frames, every card through put()/gait, quoted lines
  lip-synced (visemeAt), story props: rooftop signs flipping to SOLD OUT, an above-ground pudding pool (imagination take,
  CSS desat), deck + kettle grill + cartons for the neighbours, own desk phones (base + handset + catenary cord), cartons, the
  peel insert cup (label strip curls off), the offer cup (MAIL IN 10 LABELS = 1,000 AIRLINE MILES), envelope, ticket fan.
- Stills rounds full1-4 fixed: lenses inside gondolas / the garage wall / a back fence, a Catmull-Rom insert key that
  overshot into the card (split the lens into fly-in / hold / rise), the counter-top box, signs facing away.
- Verifier (1 call, Opus high): colour 6, light 5, dressing 5, characters 6, composition 4, props 4, story 5; report in
  out/pudding/verify/REPORT.md. Applied: offer pull-back, big handsets, lens inside the garage door, sneak framing, CSS
  saturate/contrast on the night garage, full-body counter framing, plane seen from above, signs in the centre third.
  Not done: office lamp pool, lunch boxes, 2x pudding pack in the profile hold (PackSet has one scale), the plane window.
- Sound: out/pudding/full1/sound.py (VO 1x + SFX -19 dBFS). Render: out/pudding/full_r1/render.sh (1080x1920 chunks).

## Whole video r2 (2026-11-10, user on r1: "ugly as shit ... nothing passes", walking, clipping, comps, positions, empty
## spaces, weird camera, fraction-of-a-second scenes, timelapse + neighbours wrong; "find all of it and fix them")
- AUDIT_r1.md (every-5th-frame grids of the r1 render: 10 root causes, per-scene list) -> PLAN_v3.md (framing rules F1-F7,
  per-scene redesign). New scripts/pudding_lenscheck.mjs (no-render lens/stage audit): 615 -> 224 flagged frames, no passes.
- scene1.ts r2: walk-in lens 3.4 m ahead, heaped cart (60/trip), profile at 3 m, 1.8x hero pack (makePack), closer two-shot,
  timelapse wide across lanes 3-4 + doors, store life (lane 2-3 cashiers, 3 shoppers looping, 6x in the timelapse).
- full.ts r2: grid of 12 painted stores with roof signs; car with cartons on the roof, big sparks; manager at 1.5 m/s,
  lens backs into the office, steps aside off his path, follows, 180 to his face; salesman behind the desk off the chair
  line; pool = a dressed backyard set; 2 trucks + worker cart + bearded drivers; car in the far lane; BBQ deck with grill,
  umbrella, string lights, cooler; night lens tracks the white car; sneak from the lawn side; insert across the table with
  v2's hands; food-bank boxes clear of the bin; offer cup 2.6x with his face; counter wide; plane over a cloud layer.

## s12 clip: scenes 1 + 2 to "out of pudding" (2026-11-11, user notes on r3, pasted; "do this first I want to check")
User: audio cut/merged at the cashier; the timelapse too fast to read, camera must always move; revert to the first trial
(sceneA: shelf poured into the cart) with a front -> side move; hold one pack, zoom in, the same hands set it on the counter as
a transitional-object transition; side-profile close-up onto the belt, continuous scanning; dynamic lens on her line; "pudding
problem" = back on him, evil look + ref-18 aura + giant pile; next day = his entrance from the front, then the cashier's
first-person POV; sold-out = a person slowly flipping the door sign. VO unchanged (user: "if the vo is same then it's okay").
- Audio finding: the VO itself has a 60 ms gap between "goes," (ends f199.6) and "Sir" (f201.6); r3's mix (full1 audio) put a
  scan beep at f196 in that gap. s12 keeps f194-214 free of SFX.
- New: src/videos/pudding/s12.ts (5 takes: aisle 0-154, counter 154-259, day2 259-294, pov 294-319, sign 319-386; 8 f dissolves
  at 150/255/290/315), S12Comp.tsx (comp PuddingS12, evil vignette/grade), toon.ts expr "evil" (glow eyes, shadowed brow, V brows,
  grin; backup toon.ts.bak_s12), town.ts front door glass = two sliding leaves DYN.doorL/doorR (backup town.ts.bak_s12),
  scripts/pudding_lenscheck.mjs takes LC_SRC. Stills out/pudding/s12/st, st2; sound out/pudding/s12/sound.py; render render.sh.
- Hero pack (1.3x) rides bodySide's hold formula (hand = fwd 0.24 - 0.11u, y F + 0.94 + 1.08u), 8 cm behind the card plane so the
  drawn hands sit over it; the profile lens is pack-relative (1.58 m on his left, fov 38 -> 27) in both canvases.

## s12 r2 (2026-11-11, user on s12: "some actions are overdone ... timing issues ... not flowing smoothly", "put the pudding all at
## once and then hold the last one at his hand", "the cashier scanning also has super high glitches with hands", "i still did not like the colors")
- Aisle: r1's 7 rakes (slow + fast) replaced by ONE scoop: arms spread on the boards 64-74 ("every"), sweep 74-86 ("single cup"),
  every pack slides to the board edge over the cart and pours in (one wave, 79-96); the last middle-board pack zips into his
  open hand at 96, both hands lift it to his chest by 110. 15 packs a board (20 heaped a tower over him), cart heap 2 x 4 a layer.
  He plays to the lens the whole take (facing the shelf = his back to R34); R34 moved to the aisle side so the cart sits beside him.
  The lens dollies down the aisle to his left for the profile (he faces -z, lens at -x): same screen side as the counter profile.
- Counter: r1 glitches = she stood 1.2 m from the scanner (stretched stick arm), 13 f scans every 8 f (hand jumped between
  overlapping scans), the crane passed through her line to the scanner (scan arm swapped l/r mid-take). Now: lane-4 register
  stand moved past the scanner (town.ts), she stands at the glass (-1.5, -4.7); one closed 18 f loop per pack (down, carry over
  the glass, let go, back), 4 scans, one arm (r), hand targets slid along the camera ray onto her card (onCard) so the hand sits
  on the pack; lens: profile -> rises over him and glides down the belt -> front of her across the counter -> whip to the evil take.
  He plays 3/4 to the lens after setting the pack (r1 watched her = back view).
- Colour (vs ref 18): r1 sepia came from the interior preset's candle card tint (1.05/.96/.84), warm bounce, yellow lamp pools
  (#ffd8a0), GRADE_SICILY warm highlights, a .34 vignette, the peach stucco showing on the front wall's inside face, rainbow shelves,
  black belt, yellow rails. Now neutral cards, cool bounce + tube light, cool highlights, .14 vignette, sage-white stucco, blue/teal/
  cream products, slate belt, pale rails, cooler checker. Measured stills: luma .54 / p10 .17 / sat .32 (ref 18 .53 / .24 / .40),
  then interior sat x1.14.
- Backups *.bak_s12r1 (s12.ts, town.ts, World.tsx). Stills out/pudding/s12r2/{st,sc}; sound s12r2/sound.py; render s12r2/render.sh.

## s3 clip: "out of pudding" -> "by lunch" (2026-11-11, user notes pasted; comp PuddingS12 now runs to f905, clip = f370-905)
User: after the sign the lens moves back, then him driving from a side angle with the angle changing smoothly so the weight
scrapes read; "real sparks" not a white blob; the car scrapes all the way; dissolve to the manager: SHORT walk timed to the VO,
picks his phone, front-facing, dissolve to the digital phone going through contacts, calling the company, back to him talking;
same-hand phone (both men); no low-poly phone; the pool as a Harald-style thought bubble; the laugh from the manager; the
trucks parking seen from a not-so-high aerial, down to him coming out of the store with all of it, pan to the drivers at lunch.
- CAR (sign take extended to 478): own sedan rig in s12.ts (World passes the split sedan to story setup); the body pitches round
  its front-bottom edge so the rear bottom sits 1 cm over the road (wheels stay down); seam jolts lift + slam the tail; sparks =
  900 camera-facing additive streaks (toneMapped off, NOINK) born at the bumper 8/f (+30 on each slam), thrown back + up, one
  bounce; contact glow sprite; a scrape-trail strip on the asphalt. Lens: one move, backs off the door then rides round the car
  front-right 3/4 -> rear-right 3/4, 2.1 m -> 0.58 m, the look sliding onto the bumper. Centre-drive pole (0, 16.5) removed.
- MGR 478-524: from behind the desk end toward a door-side lens (1.3 m, 32 f), desk on his screen-left; the l hand takes the cell
  off the desk corner, both hands bring it to the chest. PHONE 524-570: over-shoulder insert, a 1999 candybar (RoundedBox, live LCD
  canvas: Contacts list, 4 navi presses, call key, "Calling SMOOTH PUDDING CO."), 3D ink-navy dot hands. TALK 570-640: pull back
  from the face, cell at the same-side ear (toon "cell" hold, redrawn over the head), the free hand acts "one guy" / "all of it".
- SALES 640-716: closer lens, toon "phone" hold (beige handset + curly cord, same-side hand), our beige desk base; the pool bubble
  (poolBubble: cloud + ladder + him tipping a pack + rising pudding + ripples) pops at 683 up-right of his head.
- LAUGH 716-788: the manager laughs (held in, then the burst, rock, "ha" bob, tears), sets the cell on the desk at 756-772.
- TRUCKS 788-905: 3 own truck rigs (drivers in the cabs) down the centre drive into the front stalls (town.ts: stalls x -8.6..16.6,
  z < 15 kept free, same rng order); aerial ~13 m, the lens drops to the doors, he pushes a 2x2 carton cart out (lens on his
  left 3/4), pans 55 deg onto 3 drivers eating sandwiches (toon "sandwich") on the sidewalk left of the doors.
- Backups *.bak_s3 (toon.ts, World.tsx, s12.ts, town.ts). Stills out/pudding/s3/st; sound s3/sound.py; render s3/render.sh.

## s3b: user notes on s3 (2026-11-11): audio fade at the end, weird thought bubble, trucks with no trailer, he clips through the door + walks weirdly
- AUDIO: the clip ended at f905 but "lunch," runs to 30.34 s (f910); the 3 f fade chopped the word. FULL_FRAMES 911 (30.37 s, in the
  gap before "until" at 30.40); only a 10 ms declick. SFX retimed (trucks 2/3 roll from 792/810, door hiss 812, walk 808-878).
- BUBBLE: r1 sat at y 2.62 +- 0.65 under the office's 2.8 m ceiling, so its top was sliced flat; and it was a painted sky/fence/lawn
  scene cut into the cloud with his head clipped. Now Harald-style: plain white cloud, a lawn patch, a round pool, him WHOLE beside it
  tipping the pack with both (abs-placed) hands; BUB [300.55, 2.2, -6.3], 1.15 m.
- TRUCKS: each tractor carries a 14.6 m "Smooth" trailer (town.ts makeTrailer(), nose 1.5 m behind the tractor origin like the static
  rig). Rigid rigs, so they roll in STRAIGHT down their own lanes from z 36 (56 f each). town.ts: no parked cars in x -8.6..16.6 in
  any row now (trailers reach z 30; same rng order).
- DOOR + WALK: the left leaf never opened in the trucks take (he walked through the glass), and way() eased to a stop at 858 and moved
  4.9 m in 36 f (5x a stroll). Now the leaf slides open 812-824, one straight walk at 0.065 m/f (8 f ease in/out) 808-878, stopping
  1.5 m out on the sidewalk. The 3 sidewalk trolleys moved x 3.0 -> 1.2 (they filled the lens at 878). Lens: aerial and low keys
  blended 846-874 (the single Catmull path lunged 2 m at the doors and flipped him to a side card at 878).
- Backups *.bak_s3b (s12.ts, town.ts, s3/sound.py). Stills out/pudding/s3b/st; render s3b/render.sh -> s3b/Pudding_s3b.mp4.

## s3c: user on s3b (2026-11-11): "the camera is stopping weirdly", "the trucks cant be seen properly", framing rules not followed
- Grid of s3b f782-910 (every 4th): the aerial sat ~60 f on an empty lot (lens moved 3.5 m at ~40 m: reads as a freeze), the rigs
  entered from under the lens and stayed cut at the left/right edges (lanes x -6 / 6.5 / 12.5 = 21 m, wider than 9:16 at that range),
  seen straight from behind they read as white boxes (LESSONS 3: frontal rows read flat), then the blend from a FROZEN aerial key lunged
  down. The low lens also held still 873-879 between his walk-out and the pan.
- Fix (s12.ts, user's s3 words kept: not-so-high aerial -> down to him coming out -> pan to the drivers at lunch):
  - TRUCKS lanes x 14.4 / 10.4 / 6.4 (4 m apart), timed 758-822 / 770-834 / 782-846 from z 46 (the road behind the lens), so all three
    are whole + parked by 846 (truck after truck = 808-834).
  - camTrucks = camAir (3/4 from the back-left, ~31 deg off the lanes, 11.6-13 m up, gliding right + in: cabs + trailer sides show) and
    camLow, blended PER AXIS while both move: look pans onto the doors 828-860 while high, x/z 838-874, y 846-876 (forward first,
    down late; never over a roof). camLow keys 858/878/918 track him out and pan to the drivers with no hold; the last key sits past
    the clip so f911 still moves. My first blend's early return skipped the look blend before 838 (a 169 px snap at 839): fixed.
  - Measured with out/pudding/trkcheck.mjs (centre px/f + truck corners in frame): aerial 1-5 px/f with all 8 corners of every rig in
    frame 816-840, look pan <= 39, fly-in <= 22, walk-out -> drivers pan peak 60. Lens check: 1 empty frame mid-pan (892).
  - DRV lunch spot 0.9 m nearer the doors (the pan showed 4 f of bare storefront).
- town.ts: makeTrailer() (the along-z branch) yawed both livery panels INWARD, so they were culled and the moving trailers had plain
  white sides; now "Smooth chocolate pudding cups" shows. Lot trolleys (9.6, 20.2) / (14.2, 8.6) moved out of the new lanes.
- Sound: truck engines 788-822 / 790-834 / 796-846, air-brake hiss at each park (s3c/sound.py). Backups *.bak_s3c (s12.ts, town.ts).
  Stills out/pudding/s3c/st; render out/pudding/s3c/Pudding_s3c.mp4.

## s4: garage scene alone (2026-11-11, user: "Yes, garage first" after rejecting the all-at-once s4 stills)
User note: "dont make him drive there, just make a scene where he opens the garage and sees that full of boxes then the camera turns
around to show the car parked outside, dynamic camera movements". Code: src/videos/pudding/s4.ts garage block (backups s4.ts.bak_g1-g4;
the all-at-once build is s4.ts.bak_v1/_v2), comp PuddingS12, clip f896-997.
- Hands: the lift is drawn on the PROFILE body (putSide mode "push", hand = toCard of the door's bottom edge + .06, pose 0->1 reaching to
  the handle). The front-card version from behind read as "the door opens by itself while he waves". The swap to the front card (f944)
  hides in the startle and happens with him facing side-on to the lens (dir .5/-.87) so both drawings are the same profile: no pop.
- Door: bottom edge 0 -> 1.7 m on his heave (921-933, hands lead by 2 f), the springs roll it on overhead (933-948).
- Carton: hidden until the opening clears it (it floated over the closed door), topples off the top front row (944), falls on g (948-968),
  thud + one bounce, lands where he stood; he hops back 950-962.
- Lens: low on his right side (0.62 m) -> cranes up at the side for the case wall (look kept on him: he left the frame at 938-956) ->
  ~50 deg orbit round to his front 3/4, him right third, the red car parked on the street left third; creeps to 1008.
- nbr dissolve x set to 0 for this garage-only round (restore 8 with the neighbours scene).
- Sound: s4/garage/sound.py (s3c timeline + door rattle/creak/clunk, slide, startle, steps, carton thud, orbit whoosh), -19 dBFS peaks.
- Checks: tsc clean; lens check: back view 944-956 only (the reveal); render_qa: no black/frozen/pop frames.
- Verifier (Opus high, 5 rounds, same agent): r1 5/7 hands, carton hanging, hand short of the edge -> r5 "Shippable: yes" (8/7/8/8/8/8).
  Fixes on the way: the side pose eases its lean + arms off the door before the swap (f933-941); the front card enters MID-STRIDE
  (his backing steps start at the swap, crouch .57 = the push pose's knee bend) with a blink; carton behind him (it fell across his
  face), emissive lift vs the brown stack; the user's red curb mailbox instance hidden in this take only (zero-scale instance; it sat
  on the red car's roofline); the end push drifts its look onto him so both he and the whole car stay in frame.
- Clip sent: out/pudding/s4/garage/Pudding_s4_garage.mp4 (f896-997). Next: the user's notes, then the neighbours scene.

## s4: neighbours scene alone (2026-11-11, user: "garage scene is done now fix up the resr")
User notes (s4 paste): "dissolves again to the whispering neighbours ... the area of the neighbours standing ... feels cluttered,
bad composition ... copy one of their [ref] frames ... when the other person says he is stocking up show the camera back to the YOU
... stocking up more pudding in his garage, maybe a dissolve while the camera still moves continuously ... one of them yells: make
it a different person from the other house neighbour and that person yells ... while the camera moves to him". Storyboard v2 row:
"watching him from over the fence ... at their backyard, not at the street ... doing barbeque ... dynamic, not one angle".
Code: s4.ts nbr + drive blocks (backup s4.ts.bak_n0), town.ts (backup town.ts.bak_n0). Clip f994-1198.
| Frames | Words | Camera | Action |
|---|---|---|---|
| 994-1002 | (dissolve from the garage) | | |
| 994-1022 | At this point, the neighbors | crane down from 3.5 m to chest height (1.9 m), 3/4 two-shot, their flat blue siding wall behind (ref 08) | he flips patties on a red kettle grill (spatula, the patty hops over); she leans on the fence |
| 1022-1066 | are whispering over the fence | slow push | she leans into his ear, hand by mouth (lip-synced); he freezes, spatula up; on "over" both look over at the hero's drive, his face drops |
| 1062-1080 | that | truck left; moving dissolve 1066-1074 (the user's "dissolve while the camera still moves") | |
| 1066-1116 | he's stocking up for the end of the world, | across his drive at the garage mouth, slow truck left + push | he carries a carton up the drive (profile walk), heaves it onto the overflow stack in front of the full garage, dusts his hands, turns to us grinning |
| 1116-1160 | and one of them yells, | ref-13 flight: pan onto the far neighbour (small at the end of the lawns), one dolly along the front lawns, late peak, brake | the OTHER side's neighbour (house 3, west) sweeping his sidewalk stops, plants the broom |
| 1148-1198 | save me a pudding when the world ends! | slow creep, front 3/4, his house front behind | one hand cupped at his mouth, yells (lip-synced) |
- World: FENCE_X side fence steps down to 0.85 m from z -4.4 to the front (they lean over it); the street tree at (-318, 4.8) dropped
  (NO_TREE: its trunk grew out of the yeller's head); house 3's red curb mailbox hidden in the drive take only (beside the yeller).
- Camera speeds measured per frame (scratchpad spd.mjs): the first swing to the yeller ran 261 px/f, then 149; now pan-then-dolly
  peaks 89 px/f. camcheck 994-1198: PASS (judge: TINY yeller 1127-1142 = the flight's far destination, intended).
- Verifier (Opus high, 3 rounds, user then capped it at 2): r1 hands/flaps through face, ref-08 framing, whisper hand, yeller speck -> fixed;
  r2 flight + two-shot fixed; r3 still flagged the whisper/yell hands + dissolve face overlap. Last fixes (hands at mouth height,
  engine "yell"/"sly" faces, she turns to him, he enters lower in the dissolve) rendered WITHOUT a further verifier round (user:
  "only 2 verifier max"). Stack + carried carton = the garage fill's "Smooth" pudding cases. Sent out/pudding/s4/nbr/clip/Pudding_s4_nbr.mp4.

## s4 r2: neighbours fixes + the rest of s4 rebuilt (2026-11-11, user: "the mouths doesnt even move when the person yell and remove the
## neighbours house ... an actual backyard with open area and the hands elbows are bent weirdly and after this do the rest directly,
## two verifier, use cartoon skill", + "use the video references as well")
Backups: s4.ts.bak_n1, town.ts.bak_n1. Clip f994-1888 (render.sh in out/pudding/s4/rest/), sound out/pudding/s4/rest/sound.py.
- Yeller mouth: `talk` was `visemeAt(...) === 0 ? 0 : undefined` = only ever shut or the frozen yell face; now the real visemes.
- Backyard: house 2 was 2.6 m from the fence (their "yard" was a side alley against its siding). House 2 now x -281..-269.5, no
  garage: open lawn, back fence + trees behind the pair. (Moves house 2 in every take; the aerial shows a narrower house.)
- Elbows: whisper arm elbow down (was raised to shoulder height), spatula + broom abs arms len 0.8-0.85 (straighter), yeller's cup
  hand elbow down at the mouth corner, his free arm at rest.
- Rest rebuilt on the user's s4 notes (pasted, 11-11): camera = `legsCam` (one eased leg per beat + slow creep; the old Catmull keys
  12-18 f apart changed speed at every key = the "shutters and lags").
  - aerial: day->night pull-up now 1197-1238 (was 9 f, 208 px/f), dissolve on the same lens 1206-1222.
  - face: house side through his open window (glass layer hidden: the milky window), jaw drop on "wide open", then CORE's backward
    fly-over his roof (garage behind the lens) onto the lit garage, one flight in under the door down to the peel.
  - peel: waist-up on the peeler, her own card hands (pure `peelPose`: hold on the cup's screen-left side, pinch rides the strip end);
    the label curls off in one strip (emissive map: it read black under the bulb), drops on the heap.
  - packing: box ON the table (right end; cup grid there cut to 3x3), she packs one cup per 16 f with her near hand, other hand on the
    box (was cups arcing to a floor box at her crotch = the "peeing" read).
  - deal: cup held still (no spin), the lens pushes + arcs 24 deg onto the printed offer; print lit by an emissive MAP (a flat emissive
    washed the text), glow + shine on "deal"/"printed". Offer angle: three cylinder u 0 = +z, angle = u*2pi (was off by 90 deg).
  - mail: new take: he stands right of the box facing the lens; ground lens (0.45 m) rises, arcs across with the time-lapse, lands
    waist-up with the 1,000-miles letter beside his face. Flag moved to the box's front half (in reach).
  - airport: suitcase on his lens side, top leaning in, hand on the handle (pure caseHandle), wider lens.
  - plane: the A340 lies along x (nose +x, radius 2.84). The window bump hit the wing / sat inside the cabin: the ray scan now finds
    the forward fuselage side; the bump is built at setup (the camera read WIN before the lazy props pass); a cut-out plate (alpha) as
    the hull; a `// comment` had swallowed `winBump.add(panel)`.
- camcheck 994-1888 (--face inside,mail): left = TELEPORT guyW 1831 (he rides the plane, 1.6 m/f), PAN 1322-1338 136 px/f (the
  backward fly-over), PAN 1831-1863 (the plane flight, subject held). Judged intended.
- r2c (after a first render): face shot moved to ref 20's framing (his face through the windshield from the front, then one swing past
  the car's nose onto the lit garage; the over-the-roof fly-over skimmed the roof = blank frames); peel hands swapped (the pinch arm
  crossed her body); the plane window pinned (WIN_PINNED: in a real render the model loads after setup, the window never attached);
  the letter drops to his chest before rising beside his head (it crossed his face); chunk join re-encodes (chunk timebases differ).
- Verifier r1 (Opus high): Shippable no, 10 items. Fixed: tickets/packer hands off their props (s4 absH now slides the prop point along
  the lens ray onto the card plane: toCard drops depth, so a raised lens drew hands above props), aerial now a high 3/4 with the
  horizon (the day->night sky was out of frame), slow 44 f descent onto the car + the car still rolling into its stop, deal framing
  (crown), courier whole (lens back), airport walk moved 10 m into the open hall (it crossed the queue belts / a queued bag), plane
  pull-back off the hull faster, house 2 pushed to x -278.5 (its corner showed at the yard's right edge). Not changed: the ref-13
  flight onto the yeller (the user's earlier spec, not in this round's notes).
- Verifier r2 (Opus high, final round per the user's 2-max rule): Shippable no, 6 items. Fixed without a 3rd round: aerial reframed (lens
  7.5 m over house 4's garage, between the parkway trees, look between the car and the hero row: his car rolls in low in frame under
  the rooftops + night sky; was out of frame / behind a tree), day->night dissolve 1214-1234 once the lens is up, garage swing lands
  nearer and runs straight into the fly-in (no static wide), deal crown in frame (look 1.62, fov 46), plane end framing wider (tail
  was cut). Left: the hero's own roof corner at 1002-1006 (his house, not the neighbour's).
- Final camcheck: TELEPORT guyW 1831 (rides the plane), PAN 1322-1337 146 px/f (the swing off the windshield onto the garage) and
  1831-1857 134 px/f (plane flight), HEADCUT guyT 1721-1723 (3 f mid-move). Sent out/pudding/s4/rest/clip/Pudding_s4_rest.mp4.
- Final render check: the plane window vanished after the first frame of a render tab while parented to the plane group (stills were
  fine); it now lives in the world, posed each frame from planeM (the same matrix as him + the lens). render_qa: no black / white /
  frozen frames; pops only at the planned cut 1289 and the 1603 dissolve.

## s4 r3 (2026-11-11, user on s4 rest: elbows, peeler hands, empty airport + box suitcase, prop lighting, dull cars with no
## reflections, label edge highlight like Harald's gold wall trace, garage clipping, packing unreadable, peel unclear, hard cut on
## the manager, deal framing, mail ugly (timelapse), ticket "outline", plane window too big + static; "use the cartoon skill + refs")
Backups: s4.ts.bak_r3, env.ts.bak_r3, drive.ts.bak_r3. Clip f994-1887: out/pudding/s4/r3/ (render.sh, sound.py, clip/).
- Elbows: engine `ArmPose.natural` (opt-in, src/engine/toon.ts abs arms): the elbow takes the side that is out from the body, then
  down, per pose (was always below the shoulder->hand line). Pudding s4 `absH` sets it on every world-pinned hand. Default off =
  other shorts unchanged. (engine_check.sh differs from its stale baseline, CLAUDE.md note; not from this switch.)
- Cars: env.ts `carPaintMat` reflects a sky dome by fresnel (skyline strip, street below), hotter Phong highlight; `carEnv(night)`
  sets day/night colours per take (CAR_ENV uniforms shared by every car).
- Manager: ONE camera 1214-1606 (`camNight`): aerial -> alongside the rolling car -> an arc round its nose that lands on his face
  through the windshield as the car stops (1286-1288) -> on 1298 he turns his head to the garage (drive.ts update `turnBy`) on the
  same frame the lens moves off toward it (look via the garage mouth) -> in under the door. mgrcar/inside ids share the grade + cInf.
- Garage (ref 20): an LED ceiling panel (bloom), the bulb cool-white k 2.6, spill .32, a front fill; prop emissive hacks lowered.
- Peel: cup x2.0 at her chest, the peel line held front-left as the cup turns, the strip comes off screen-left, her screen-right
  hand holds the cup (no crossed arms); a 3D hand ball on the strip end (a card hand behind the 3D strip was hidden); lens at 1.6 m.
- Pack: steep lens (2.25 m) into the box. Deal: he lifts the cup to his chin, close-up 1.25 m; a gold trace runs round the printed
  offer (1556-1576, running head) and the border pulses on "printed" (1580).
- Mail (new, no time-lapse): lawn-side lens over his curb box, he on the street side: labels fanned into the envelope, posted, flag
  up; a mail van whooshes past behind him, the flag snaps down, the door pops open, he pulls the 1,000-miles letter out and holds
  it by his face. Ground lens rising -> truck with the van -> push.
- Tickets: the courier walks up the front walk (1676-1708) with the fan flat to the lens, hands it over in the gap, salutes, walks
  off; courier cheated 3/4 to the lens; side -> above.
- Airport: 5 walking travellers + a chatting pair, each with a detailed spinner case (`makeCase`: rounded ribbed shell, zip seam,
  corner guards, telescopic handle, 4 spinner wheels); his case the same model.
- Plane: window 34 x 46 cm, him seated in it (was behind the back wall), lens 1.3 m, the pull-back starts as the dissolve ends.
- camcheck 1197-1888: left = TELEPORT guyW 1831 (rides the plane), PAN 1831-1853 (plane pull-back), HEADCUT peeler 1389-1433
  (framed insert, crown only) + guyT 1737-1764 (the lens above the ticket fan), HARD CUT 1266 (id switch, the lens is continuous).
- Verifier r1 (Opus high): no, 8 items -> fixed (mixA(abs, pose) stick to the pavement in the mail take, window square, head crops,
  peel curl, trace = thin edge line, car top light, silver mailbox). Verifier r2 (final per the 2-max rule): no, 8 items -> fixed
  without a 3rd round: plane window = a shader hole in the A340 hull (HOLE uniforms, discard an ellipse WIN_A x WIN_B in window
  space) with the cabin box + him INSIDE (he stood outside the hull before); cowl glass cut band y > 1.0 (jagged dash holes on the
  hood); car fresnel floor .2, uEnvK .8 day / 1.0 night; mailbox lam + emissive; deal fov 46, mail start/end reframed, pack fov 62.
  Left: the peel strip still stiff-ish, the flag covers part of the letter, a background packer at the edge ~0.5 s.
- render_qa: no black / white / frozen / pop frames. Sent out/pudding/s4/r3/clip/Pudding_s4_rest.mp4.
- Gotcha: never mixA a world-pinned (abs) hand with a shoulder pose: abs h is a canvas point, the mix draws a stick to the floor.

## s4 r4 (2026-11-11 evening, user on s4 r3: hands still the same, peel-label contrast, cups through the cupboard, "keep the cup on
## the center then make the handing over animation from the first to the second person packing it", camera follows the cup; mail
## "looks stupid from that angle" -> side profile, box shines, he gets the miles, camera follows the posting then back to the profile
## (Harald shine + follow); "deal printed on every cup" scene too long -> something else; fix the lighting; join the full video)
Started in session 0558a5be (hit the 5-hour limit mid-splice), finished in session 8e5c0246. Backups: s4.ts.bak_r4 / .bak_r4b, env.ts.bak_r4,
scratchpad toon.ts.bak_r4.
- Hands: engine abs arms cap the elbow bend on opt-in `natural` arms (no loops); new engine opt-in `leanDeg` for putSide push (mail
  reach lean). Default off = other shorts unchanged. NOT yet run through engine_check.sh (needs the user's yes for engine edits).
- Inside (1362-1521): the bare hero cup is the subject from the peel to the box: peeler (teal top for contrast, cup emissive lifted)
  peels it centred at her chest, hands it across the gap (packer moved to 0.95 m) to the packer, who takes it by the rim and sets it
  into slot 9 of the food-bank box (top layer on a false floor), closed + taped boxes stacked beside; lens follows the cup (look
  blended onto heroCup) front -> back+up two-shot -> round to the packer's side -> over the box -> wide.
- Factory (1521-1606, NEW, replaces the long held deal cup; my design for "come up with something else"): Smooth Pudding Co. hall at
  FO (520, 0, 300): two conveyor lines (instanced cups, plain label upstream, deal label after the printer hood), tanks, pallets,
  pendant lamps, company sign. Ground lens down the belt -> printer exit -> alongside the hero cup (fixed facing, no spin) with the gold
  trace (thicker) on "printed" -> crane up over both lines on "every cup".
- Mail (1606-1683): side profile at his curb box (GM z 8.2), envelope posted (lens in low beside him, then back out), door shut, flag
  up, box glows (Harald heroGlowDraw + sparkles), shakes, bursts: 26 gold miles coins + the 1,000-miles letter fly to him, he glows.
  Mail van gag and label stack removed.
- Lighting: lawn 32 % desaturated + blades less green (env.ts, whole video), s4 day shade less violet, garage fill .95 / bulb 2.2.
- Sound: out/pudding/s4/r4/sound.py (new peel/hand-over/factory/mail events), whole-video rest_audio.wav.
- camcheck 1288-1683: PAN 1308-1327 133 px/f (the r3 garage swing, unchanged), HEADCUT back-table extras at the top edge of the
  over-the-box lens (1474-1510). Render: out/pudding/s4/r4/clip/Pudding_full_r4.mp4 (f0-1887).

## r5 (2026-11-11 late, user on r4: "only a few issues left": timing (whisper timestamps), lighting + colour scheme, framing / zoomed in,
## textures in a few scenes, "I need raytracing"; use the old cartoon-skill checks + the video references; "fix that quick")
Backups *.bak_r5 (s12, s4, env, town, S12Comp). Render: out/pudding/r5/clip/Pudding_full_r5.mp4 (f0-1887).
- Whisper (faster-whisper medium.en, word timestamps): out/pudding/timing/words_whisper.json. The old words.json matched within 3 f
  everywhere, so the timing faults were picture-vs-word: aisle -> cashier join 154 -> 144 (+ counter glide 166 -> 152) so she is on
  screen as "The cashier scans" (134) starts; ticket hand-over +12 f onto "free plane tickets" (1729-1745). SFX shifted to match.
- BUG: comp PuddingS12 never applied the per-take `css` grade (only FullComp did), so r4's night grade never reached the render.
  S12Comp now applies FULL_TAKES[ti].css on both canvases.
- Look audit (old-skill method, measured): out/pudding/look/measure.py + refs.json (168 frames from all 21 ref videos: luma p5/p50/p95,
  sat, hue shares, shadow hue, fine texture). Outliers fixed by take grade: offices (mgr/phone/talk/laugh sat .69-.74 > ref p90 .645,
  crushed p5) saturate .84 contrast .93; nbr neon (green .55) saturate .84; airport washed (p50 .80) and plane flat get contrast +
  saturation; garage bulb 1.35, fill .7.
- Factory: materials were plain Lambert (no toon shade, no painted detail: texture metric 0.000-0.004 vs refs .008) -> twoTone; then
  re-lit (FACT_LIGHT lit .95, key 1.6), steel #8a94a2, floor #73867f, take grade; hall median luma .53 (refs .43, p90 .72).
- "Raytracing" (skill: contact + bounce + glow, no SSAO; car fresnel from r3): env.ts `reflectify(mat, sky|room, k)` = the car paint's
  fresnel reflection as a wrap (marked once per shared material): sky on store glass + metals, room sheen on vinyl / terrazzo /
  garage / laminate / factory floors.
- Framing: cashier line fov 36-42 -> 44-48, office talk/laugh/sales fov 40-46 -> 48-50, garage hand-over / packer / over-box +4-6 fov.
  camcheck BIG 81 -> 17 frames; remaining PAN flags are the old whips (237, 299, 394, 1308, 1831).
- r5b (user: "looking dull ... I asked for proper volumetric lighting and effects as well as ray tracing matching our references"):
  the first r5 render was stopped. Ref study: out/pudding/look/refsheet/refs_0-1.jpg (2 frames from each of the 21 refs) + sbs sheets
  out/pudding/r5/sbs_day.jpg / sbs_night_int.jpg (ours over ref frames). The refs: warm key vs deep blue-violet shade, halos on
  practical lights, sunlit haze / shafts, strong corner vignettes, deep navy nights with warm windows.
  - World.tsx: the engine VolumetricEffect (Harald r8 ray-marched sunlit air through its own sun depth map + flare) wired after
    the glow; VOL_K day .045 golden .012 night .01 interior .35 terminal .06 hall .03 (factory roof casts no shadow).
  - glow 0.3 -> 0.42 (night 0.55); day grade saturation x1.44 mid (refs median sat .47); vignette day .30 / interior .26 / night .42.
  - Night takes (mgrcar + inside): css saturate 1.28 contrast 1.3 brightness .8; garage bulb warm #ffd49a; garage floor #a39d93.
- r5c (user: "in the garage the pudding and the box are still pretty dark ... some props are also unnecessarily dark"): self-lit
  props: garage/stack cases (pCaseM0-2) + town food-bank stacks emissiveMap = own print x .30; s4 food-bank box side .34, plain
  #5a4024, inside #b8875a/#4e3820; cups body emissive #7c7972 (factory instanced cups #62605a); factory belts #4a5463, belt map
  #56606c, hood inside #3a424c.
- r5 verifier (Opus high, round 1): no, 9 items (phone close-up flat, night street lavender wash, factory untextured, garage washed,
  store POV grey haze, plane window whiteout, cars ghosting, office flat purple, officer crop). Fixed: interior volumetric .35 -> .1,
  night car env horizon #4c5c94 k .7 (cars washed grey), factory wall panel + teal dado textures + epoxy floor seams/scuffs, plane take
  glow .18 + brightness .86. Left as designed (also in r4): store POV + phone backgrounds are lens-blurred interiors; the purple worker /
  officer edge crops (LOW). Re-rendered all chunks except 900-1199.

## r6 (2026-11-11 late, user: "run verifier once again", the peel cup too dark, "some of the motions are not smooth", use the refs + skill)
- Motion measured two ways: out/pudding/look/smooth.py (phase correlation on the rendered video) and camcheck CAM_DUMP (exact lens
  speed per frame, scripts/camcheck.mjs r6 option). Refs (all 21) measure camera speed p50 1.2 / p90 6.3 / p99 40 px/f; ours r5
  5.5 / 41 / 183 (the user's "always moving, dynamic" rules make ours busier: asked the user, not changed globally).
- Fixed jerks: cashier whip (look swung in 4 f, 1838 px/f, then dead stop; now the spline carries 236-248, bell peak 390), POV glance
  26 f, sign->car look 20 f, aerial pull-up 1197 eased in from camYell (was a full-speed start + a 0.1 m pop), garage look step at
  1470 (79 px/f snap) smoothed, factory swing 1542-1572 (peak 63).
- Peel cup emissive #c4c0b5, peel strip emissive .5; night street lamps k 4.4, porch lights 1.3 (warm pools).
- Verifier r1 (r5) + r2 (r6) used. Left (reported to the user): phone close-up backdrop/thumb (528-564), store POV grey haze (300),
  manager's feet/thumb snaps (505, 545), head crops (1484-1504, 1744), plane window whiteout (1844), factory swing end 1573.

## r7 (2026-11-11, user on r6: "in the hook scene turn the camera from the - think you.. words since I want to show the evil scene a
## little longer. And the lunch frame is a bit shorter as well so move the camera faster on those. Others all good.")
- Hook (s12.ts camCounter): her front key 236 -> 214 ("Sir, I"), whip 214-226 over "think you" (bell peak 392 px/f), creep on him to
  244 -> 262; EVIL0 240 -> 226 (evil face + aura from the lens landing: 33 f instead of 19); his 3/4 turn frames -12. SFX: whoosh 213,
  evil drone/crackle/thud 226-227, no beep under the swap.
- Lunch (s12.ts camLow): keys 878/918 -> 874/892/914 + a +-4 f average (camLowS: a key kink jumped 26 -> 57 px/f); the pan peaks 91
  px/f at 881 and lands on the drivers by 897 ("lunch" 896), creep to the cut (was still moving at 911).
- Re-rendered chunks 0-299, 600-899, 900-1199 -> out/pudding/r5/clip/Pudding_full_r7.mp4.
- r7 follow-up (user: "fall back on the lunch part. No need to fix that"): camLow restored to r6 (keys 858/878/918, no averaging);
  the r6 chunks 600-899 / 900-1199 reused. Sent out/pudding/r5/clip/Pudding_full_r7.mp4 (+ _phone): hook change only.
