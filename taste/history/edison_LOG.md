# Edison vs Tesla (electric chair, Auburn Prison 1890) — build log

Script: `../cartoon-voice/edison-tesla-script-10.md` (v10, finalised by the user 2026-11-12).
Short: `src/videos/edison/` (made with new_short.mjs), comps `Edison`, `EdisonCast`, `EdisonTurn`.

## 2026-11-12 — cast sheet v1 (user: "create the characters, highly detailed, actual reference of the main characters, side
characters up to you, look from that time, coloured")
- Refs: user photos saved in `realrefs/` (1 Tesla c.1890, 2 Edison, 3 1889 convicts, 4 striped costume); style frames from
  ref 18 (prison: guards' peaked caps with star) and the horse-race ref (period suits) in `refframes/`.
- Engine additions (opt-in Outfit fields, src/engine/toon.ts): `part` centre/side parted hair (hairline from the face
  centre to each head edge, so it turns with the face), `stripes` (convict bands, multiplied over the two-tone shading),
  hats `kepi` (guard cap, brass star on the turn phase, elevation top) and `pillbox` (striped convict cap), `wing`
  collar + plain cravat, `bow` tie, `chain` watch chain + waistcoat buttons, `neat` moustache, build `tall`; top-hat band
  takes the coat colour when a vest is worn. Outfits: TESLA, EDISON, BANKER, guard1890(v), convict(v) (v0 = the death-row
  man), witness(v).
- Fix rounds on stills: v1 hairlines on the brows (no forehead) → v2 raised + neat moustache → v3 volume (Edison read as a
  beret) → v4 hair down over the temples to the ears.
- Turn sheet (hard gate): v4 hair slid over the turned face at 60-120 deg (screen-distance hairline) → measured from the
  face centre (0.64 R sin turn) → clean. Kepi flat from above → elevation top; peak/badge offsets fixed (peak became a
  mask once). `out/edison/turn/turn_0..8.jpg`.
- engine_check.sh: 0 % changed on Pudding r7 frames + the Harald/Weinsberg/Pudding turn sheets.
- Edison drawn white-haired from the user's photo (ref 2 is Edison in the 1920s; in 1890 he was 43 with dark hair).
- Opus HIGH verifier round 1 (of 2) on cast_v5: Tesla hair read as a helmet; navy clashed with the guards; long tie
  (photo = wing collar + cravat); crushed black stripes; Edison fringe like a wig + muddy waistcoat; muted witnesses; the
  death-row man not distinct; scribbled strands. Fixed: Tesla teal coat, short cravat, flatter hair with ears showing,
  build tall legs 1.75; stripes lifted; Edison rust waistcoat, fringe swept back; witnesses saturated + bow ties + new
  `bowler` hat (tophat branch, domed); convict `patch` "1890"; strands removed. Not taken: the top hat colour (engine
  colour shared with an approved cast); Edison's hair colour (left to the user, see above).
- Cast sheet v6 `out/edison/cast_v6.png`; turn pages re-rendered clean; engine_check 0 % changed again. One verifier round left.
- Next: props (the chair, Tesla's coil, the bulb, the contract, the lever) + the world, when the user asks.
- 2026-11-12 user: Edison keeps the white hair (their photo).
- 2026-11-12 TEST (user: "use Tesla's actual face ... a test, not to be used unless approved"): the user's 23-view Tesla
  head card cut by `scripts/cut_face_card.py` into `public/edison_test/tesla/vNNN.png` (plum ink ring); comp
  `TeslaFaceTest` (src/videos/edison/TeslaFaceTest.tsx) draws the engine body with its head popped off canvas (headUp 6)
  and the photo view nearest the head turn in the drawn head's box. Out: `out/edison/facetest/hero_v2.png`, `turn_v3.jpg`.
  Not in the real cast; engine untouched. Limits: no blinks / mouths / expressions, eye-level views only, photo lighting.
- 2026-11-12 Tesla head redesign (user: "it looked unique so redesign the cartoon head to match his face structure", after the
  photo-head test). Measured the card: face 1.36 tall/wide, chin row ~56 % of cheek width, high forehead, ears out, curly
  centre-parted hair. Engine opt-in `Outfit.face` {long, narrow, taper, jaw, brow, nose, ears} (shapeHead: the drawn head
  only, layout W/HH stay, face sits lower = high forehead; nose line + hook; ears at longitude +-90 behind / on the head;
  heavier brows), Tesla curls (12-lobe outline + curl marks on the ball). TESLA face: long 1.22, narrow 0.82, taper -0.24,
  jaw 2.0, brow 1.3. Rounds: v1 egg + unibrow → v2 toned down → v3 nose/hair → curls.
- Verifier round 2 (last): fixed ears dropping to the jaw from a high lens (own longitude drop), nose start, narrower head,
  curl tone. Not taken: back views' hair down to the jaw (the engine's shared back-hair, every approved cast has it);
  ears at 120-150 (the user's card shows them). Sheet `cast_v8.png`, compare `tesla_vs_card_v8.png`. engine_check 0 %.
- 2026-11-12 user: Tesla head APPROVED; asked for the same redesign on Edison (photo 2).
- 2026-11-12 user on the Tesla profile (turn -90 / +90): "this one is bad, its opposite as well". Cause: the narrow head kept
  normal eye spacing, so in profile the far brow ran under the engine's back-hair band, whose straight front edge read
  as a mask, and the ear sat on the hair. Fixed for Outfit.face heads only: eyes packed by the narrow factor (nk), face zone
  86 deg (was 75), back hair stops at ear-top in profile (latOf blended, full back view kept), its face-side edge slants
  back 26 deg as it comes down (behind the ear).
- Edison head redesign (photo 2): face {long 1.06, narrow 1.02, taper +0.06, jaw 2.8 (square jowls), brow 1.35, nose,
  ears, folds}; new hair `part: "back"` (combed straight back, temple corners receding, comb lines, soft wisps).
  v1 hairline too high (bald + tuft) and folds under the eyes (tears) → lowered hair, folds from the nostril. Sheet
  `cast_v9.png`, compare `edison_vs_photo_v9.png`, turns `turn/both_3elev.jpg`. engine_check 0 %. No third verifier
  round (2-round cap for the sheet).
- 2026-11-12 user: Edison head APPROVED. Next: the gooning sheets.
- 2026-11-12 gooning sheet (user: "approved now the gooning sheets"). Ported from the goon test into the engine (opt-in):
  ArmPose.smear / pump (ghost forearms + "( (" arcs), Expr strain / innocent; new holds `bulb` (coat = burn 0..1, size) and
  `zip`. Sheet comp `EdisonGoon` (src/videos/edison/GoonSheet.tsx, 9 beats of script v10) + `EdisonGoonTurn`.
  Dropped my extra "caught: innocent" cell (not in the script). Turn fix: from behind no ghosts / arcs past the body.
- Verifier round 1 (goon sheet): fixed rod-like arm (forearm flat across the lap, lighter ghosts), escalation (2->7 ghosts,
  2->5 arcs), white-hot bulb + wider halo, zip tab + streaks, convict goons left-handed so the 1890 patch shows. Not taken:
  bulb dropping at a 60 deg lens (correct perspective for a hand toward the lens, engine-wide projection); pillbox top at 60
  deg (same as the approved top hat). Sheet `goon_v3.png`, turns `goonturn/t_0..5.jpg`. engine_check 0 %. One round left.
- Open: seated beats have no chair yet (the electric chair is a 3D prop, props step); sparks are FX.

## 2026-11-12 — 3D props + world v1 (user: "build all the 3d props now as well as the world. use cartoon skill")
- Real refs added to `realrefs/`: 6 Kemmler chair engraving (1890), 7 "switch of death" + room thumbs, 8 room thumbs,
  9 "The Chamber of Death" (Auburn 1890), 10 witnesses, 11 search grid, 12 Tesla's AIEE lecture stage, 13 Tesla coils.
- New short files (engine untouched; material keys reuse the GLOSS families by prefix): `props.ts` (the chair + leg rest +
  head rig + junction box + Tesla's plug, Tesla's coil, the switchboard with meters / knife switches / fuses / quadrant,
  the lever, baize table, contract (text: WHOEVER WALKS OUT OF THE CHAIR POWERS THE COUNTRY), inkwell + quill, candle with
  an always-lit flame, 3D bulb with glow 0..1, bentwood chairs, radiator, pendant lamps, sconces, clock at 6:40, coat rack,
  pail + sponge, spittoons, doctor's bag, tin cup, paneled door, barred sash windows, dynamo, Leyden jars, tube lamps).
- `set.ts`: the chamber (9 x 8 m, ceiling 4.4, wainscot + plaster cut round real window holes so the sun enters only
  through them, beams, wires along the cornice to a ceiling insulator over the chair, door to a stone corridor, yard +
  cell block outside) and the lecture hall at x 60 (stage, proscenium, blackboard, lecture table, footlights, audience
  chairs, gasoliers) with named dressings `stageEdison` (WARNING! ALTERNATING CURRENT KILLS banner + lectern) and
  `stageTesla` (big coil + tube lamps). Moving groups posed by `makePose`: head rig lift, lever 0..1 (OFF/HALF/FULL),
  door 0..1, contract slap, bulb glow. Both sets build into named groups (KEEP_NEAR): the near-lens culler had hidden
  the slate panel and knife switches (small merged meshes) in v1.
- World tour comp `EdisonWorld` (tour.ts + World.tsx; NOT a shot plan): 9 views, interior light, sunW through the yard windows.
- Rounds on stills: v1 warm cast + 0 % blue (lookcheck FAIL) -> blue-grey plaster, slate-teal wainscot, cooler floor
  tint; corridor stone tile 1.6 -> 4 m (big blocks); bulb off the contract; quadrant widened (FULL/OFF were clipped).
  v3 lookcheck PASS. Stills `world_v3/sheet.jpg`, side-by-side `world_v3/sbs.jpg`.
- v4, v5: renders from the previous session, never logged (set.ts/plug.ts touched 16:38; no notes left).
- 2026-11-12 (session takeover) Opus HIGH verifier round 1 on world v5: colour 5, light 5, ink 7, tex 6, density 4,
  period 6, readability 7. Fixed: blue share (lookcheck counts sat > .25 only, so the pale plaster scored 0): chamber +
  hall plaster painted soft blue #94b0cf (the ref-18 prison walls), hall wainscot slate blue, cooler floor tints ->
  blue 0.205 -> 0.340; wires now run along the right + back walls at 3.1-3.3 m on porcelain knobs (realrefs 9) +
  a picture rail at 2.95 m on every wall; banner on an unlit material, darker red; FULL label moved clear of the lever;
  contract paper a shade darker; two steam pipes + brackets in the death-row corner. BUG: set.ts had `R.add(bulb.g)`
  inside a line comment, so the bulb was never in the scene; fixed. Not taken: "no straps / no head rod" (the chair
  already has arm/chest/ankle straps + the backrest rod from realrefs 6); "replace the plug with a binding post" (the
  plug is in the script); lever "short of FULL" (it is at FULL, the tick is under the lever by design); candle flame
  (above the frame in tour view 5, it renders); corridor stone LOW. lookcheck PASS. Stills `world_v7/sheet.jpg`.
  One verifier round left. Awaiting the user's notes on the world.

## 2026-11-12 — props v2 (user: "i did not like the designs of things like the 3d elements they look super basic. do better.")
- Measured the refs' props (propstudy/refprops.jpg: ref 18 paint shop + guard desk, ref 14 galley + deck): chunky shapes,
  bevelled edges catching a light rim, clean varnished grain with a soft centre band, brass with painted round shading,
  lots of small hardware (corner straps, bolts, labels, cages). Ours were sharp thin boxes, wavy-squiggle grain, flat brass.
- props.ts (short only, engine untouched): `box` now bevels every prop box ≤ 2.2 m (RoundedBoxGeometry, r ≤ 1.4 cm,
  planar uvs, grain along the long side); `boxSharp` for wall pieces + stage steps (bevelled planks turned sideways);
  `beam` bevelled; new `turnedPost`, `boltHead`, `buckle`; grain = fine long streaks + a soft centre band.
- Rebuilt: chair (thicker posts, finials, turned arm spindles, bolts at every joint, strap loops + buckles + tails, seat
  lips, strapped padded spine electrode, junction box with lid/label/knurled terminals), leg rest (narrow board, buckled
  cuffs), coil (moulded plinth, brass corner straps + nameplate, spiral copper primary + leads, ribbed ebonite posts,
  rounded caps + bands, turned columns, collared painted-brass sphere, adjustable spark gap), switchboard (pilasters,
  dentil cornice, screwed slate, brass meter cases + bezels, double-blade knife switches, fuse rail with cartridges,
  leads into the floor, riveted quadrant ending at FULL, hub boss, quieter slate veins), lever (tapered ribbed arm,
  ferrule, turned grip, hex nut), table (moulded edge, drawers + bail pulls, gilt-tooled baize), inkwell (tray, lid,
  dip pen, feather quill), bulb (smooth glass, soft un-inked sprite glow), Leyden jars (lipped glass, dull foil,
  stopper, chain), hooded footlights, a plank bench in the death-row corner (was the engine's plain slab bench).
- Verifier round 2 (last for the world): scores before -> after chair 4->6, coil 5->7, board 4->6.5, table 5->6; fixed
  frying-pan electrode, log arm ends, leg rest, bulb blow-out, plate past FULL, slate squiggles, footlights, bench.
  Not taken: rake the chair back 12 deg + move the head cup (would move the seat/cup contract CUP_Y the sitter uses; ask
  the user). lookcheck PASS. Sheets `world_v9/sheet.jpg`, `world_v9/props_close.jpg`.

## 2026-11-12 — user assets (7 zips from Downloads, sent with no notes; placement mine, for the user's verdict)
- Poly Haven CC0: blue_plaster_wall -> chamber + hall plaster; wood_floor -> chamber floor; plank_flooring_04 -> hall
  audience floor; stair_planks -> stage deck (+ steps, texture turned 90 deg so planks run across the treads); crepe_satin
  -> stage curtains, valance and hall window drapes (toned red); pocket_watch -> lying face up on the banker's table by
  the inkwell (not in script v10: set dressing only).
- Sketchfab "light bulb" by White_sniper, **CC-BY-4.0: credit required in the video description** (license text in
  public/edison/bulb/license.txt) -> replaces the story bulb's glass + base; our filament, glow glass and halo stay.
- Files: public/edison/{tex,watch,bulb}; new `src/videos/edison/assets.tsx` (photo maps toned onto the painted palette
  like Pudding's photo grounds: floors base #6a6176, stage #7a5e60, plaster #94b0cf; models normalised + two-tone
  Lambert, glass = faint clear shell; `WithAssets` holds both comps until loaded). Every set material falls back to the
  painted v9 look if the preload is absent. Engine untouched.
- Bugs I made and fixed: a trailing comment swallowed `R.add(w)` (watch missing, same class as the old bulb bug); the
  watch crystal rendered opaque. lookcheck PASS (blue .367). Sheet `world_v10/sheet.jpg`. No verifier rounds left.
- 2026-11-12 user: "you didnt use the cloth texture". It was on the curtains but invisible: crepe_satin's maps are near
  flat (diff std 6/255, flat normal map, ARM semi-metal), and I had toned it red like the old velvet. Now: its own
  champagne colour, weave x3, two-tone Phong sheen; the stage curtains + valance are their own meshes with a painted
  sheen band per fold in vertex colours (Batch drops vertex colours; KEEP_NEAR "edCurtain"); the hall drapes use the
  plain satin. Tour view 10 added (690-765, the stage-left curtain + proscenium; TOUR_TOTAL 765). lookcheck PASS.
  Sheet `world_v11/sheet.jpg`.

## 2026-11-12 — texture round 2 (user sent 17 Poly Haven CC0 zips from my list; placements mine)
- assets.tsx TEX2 table (file, painted base, keep, detail): blue_painted_planks -> chamber wainscot; distressed_painted_planks
  -> hall wainscot; plastered_wall -> ceilings; dark_wood -> the oak family (chair, coil plinth, switchboard, tables) and,
  lighter, the light-oak parts; lacquered_cherry_wood -> walnut family (bentwood chairs, coat rack, door panels);
  wooden_gate -> door slab; brown_leather -> straps; fabric_leather_02 -> doctor's bag + book; velour_velvet -> stage
  apron panels (red) + banker's table top (green); poly_wool_herringbone -> death-row blanket; rough_linen -> towels;
  dirty_carpet -> mat under the chair; rusty_metal_04 -> radiator + steam pipes; metal_plate_02 -> prison ironwork
  (own key "propIronPlate"; "propIron" is the engine kit's); pavement_02 -> corridor floor; patterned_brick_floor ->
  prison yard; herringbone_concrete_tile -> street outside the hall.
- `phLam(key, tex, tileM, rot, fallback)`: photo materials carry userData.tileM so props.ts box/beam map them in METRES
  (0..1 per face squashed a wood photo ~20x across a post); rot PI/2 turns cross-grain photos to run along the part.
- lookcheck texture detail FAILED at 0.020 (refs <= .016: photo grit on the wainscot, floors, wood): fixed with a 2.2 px
  canvas blur on TEX2 maps (1-1.5 on the round-1 floors/plaster) + lower detail; now 0.014 PASS.
- Wood read bright orange: the toning matches the photo's MEAN to the base, while the painted oak's dark strokes pulled its
  mean far below its base -> darker bases (#5a3624 / #8e5c36 / #3e281e), leather #7a4a2a. lookcheck PASS (blue .343).
  Sheet `world_v12/sheet.jpg`, close-ups `world_v12/props_close.jpg`.

## 2026-11-12 — lecture-hall pass (user sent the 580/655/730 views; picked "fix all": flat orange deck, hot-pink panels,
## cardboard curtain, bare walls)
- Stage deck planks at board scale (rep 14x4, steps 2x0.6) + darker toning; stage lamp 2.4 -> 1.7, less orange.
- Apron panels: velour velvet toned deep plum (#5e1a26) in full gilt frames.
- Curtains: `curtain(..., gather)` drawn open to a tieback 1.5 m up (pinch 55 %, flare below), folds 0.15 deep growing at the
  pinch, sheen bands stronger; satin toned antique gold (#c8904a); a gilt rope ring lying round the pinch + a tassel.
- Walls: `framedPicture` (props.ts: gilt moulding, dark lip, hanging wire; painted landscape / ship / plain silhouette
  portrait / "FIG. 1" apparatus plate) x8 on the hall walls (inside the drawn curtains, the side walls, the stage wings).
- lookcheck PASS. Sheet `world_v13/sheet.jpg`, hall views `world_v13/hall3.jpg`.
- 2026-11-12 user: "bulb is not fixed". Cause: assets.tsx swapped the model's glass to a nameless 12 % CLEAR material, and
  bulb3D matched glass by MATERIAL name, so our glow glass never applied (a screw base with bare wires, lit = unlit). Fix:
  match by mesh name too (+ CLEAR named "glass"); glass = readable tinted shell (opacity .58, writes depth -> ink outline),
  lit = HDR warm white over the whole glass (opacity .92) -> bloom; filament hotter. Close-ups `bulbfix/before_after.jpg`.
- 2026-11-12 user: "just the outer layers should shine and the filament should be visible burning red inside". bulb3D v3:
  glass stays clear when lit (opacity .5 -> .26, a touch warm); a fresnel rim shell (ShaderMaterial, additive, NOINK)
  glows warm on the outer layer only; the carbon horseshoe filament (tube r .003) burns red: R 2.5 / G .4 / B .04 (hotter
  values tone-mapped to pink-white); a small red-hot sprite glow round the filament. Close-up `bulbfix/b6.jpg`.

## 2026-11-12 — VO in + storyboard v1 (user asked me to write the plan; every shot is mine, for their verdict)
- VO with music: Downloads "VO gooning .mp3" -> public/edison/vo/vo_music.mp3 (65.59 s = 1968 f). Whisper medium.en (GPU)
  words -> out/edison/vo_words.json. The recorded VO differs from script v12 (adds "That thing kills people!", "The
  prison lights flicker", "Edison shoves the guard aside", ends on "strap him in"): the VO wins.
- Plan: out/edison/plan/storyboard.html (12 takes A-L, words@frame, camera, action, set, SFX, to-build), published as
  artifact https://claude.ai/artifact/Ttvks1tBjD9Ux5rtL8vpRW with a db: user notes per take in `takes/<A..L>`
  {comment, status ok|change, edits{field}}, timed notes in `tnotes/*` {f, text}. Read them with ArtifactData.
- Tesseract timeline editor = the tesseract-editor skill's example; it only opens .tsrct files (needs the web runtime
  zip) and cannot play our three.js scenes. The live 3D preview is Remotion Studio (`npm run studio`), after blocking.

## 2026-11-12 — storyboard v2 (user notes on all takes but G, read from the artifact db `takes/*`)
- v1 kept as out/edison/plan/storyboard_v1.html. v2 = same artifact (version 2): every take rewritten from the user's note, a
  "How it moves" field (anticipation / contact / physics per beat) and "My additions" (orange; not built until the user's yes).
  v2 notes save to db `v2takes/*` and `v2tnotes/*` (v1 rows untouched).
- Refs studied for the notes: Western Duel ref (~10-12 s: saloon cowboys turn their backs mid-goon = B's "turn away"),
  ref 17 Brain Idea Zone (translucent blue x-ray body with the organ inside, same place = J's 2.5D science), Olympic goon ref.
- Big changes: coil moves ~1 m behind the chair (A, so plug-walk-sit fits the VO); evil-chair look = port of Pudding s12
  evilFx + vignette/grade; realistic spark particles; skeleton shock gag (B, I); open-air square + stage + workshop with
  Harold P. Brown building the chair (C; user wrote "nikola building" — flagged); match dissolve workshop -> chamber with the
  chair locked; witness cheering + window fly-out to a night city lighting in a wave (D); corner holding cell + coffin bubble (E);
  anime lever beat (F); kick through the back wall (H); arc to the banker + wrecked props (I); x-ray Tesla + real beating heart
  (J); modern room + physical candle flame (K); 3D zipper close-up, TESLA runs out (L; v1 had Edison — flagged).
- User asset: Downloads human_heart.zip -> public/edison/heart/ (Sketchfab "Human Heart" by Rudy, CC-BY-4.0: CREDIT in the
  description; 75 MB scene.bin, likely needs decimating).
- CORE §4 says no anatomy cutaways in "You see"; the user asked for one in J. Propose the CORE line change after they approve the clip.

## 2026-11-12 — storyboard v2 APPROVED by the user ("yes v2 is approved")
- Live preview = Remotion Studio, no renders: the main project `.claude/launch.json` config "studio" (npm --prefix cartoon-short run studio) (npx remotion studio --port 3000).
  Play/scrub comps in the timeline; renders only when the user asks.

## 2026-11-12 — take A blocked (f0-148), for scrubbing in Remotion Studio (no render)
- Files: src/videos/edison/takeA.ts (staging: Tesla's route, plug-ins @31/@86, sit 114-122, goon @136, evilAt, spark events),
  fxA.ts (rope cable: verlet, gravity, floor friction, colliders; plugs; spark streaks; seat bolts; coil streamers; red chair
  light), cast.ts (everyone placed from f0 + the evil floor veins / glow cards), story.ts (TOTAL 148, the four moves as one
  knotPath), Bridge.tsx (VO with music + the evil grade / vignette overlay), plug.ts (fxA wired into buildSet / poseSet).
- Set change (storyboard v2): COIL -> [0.45, 0, -4.52] (~1 m behind the chair, right of centre) with a plug socket on an ebonite
  post at its front-right; the old static cable + plug removed (the tour shows the rope at its final plugged pose).
- Staging choices made to fit the VO (judge them): Tesla starts at the chair's back-left corner; right hand = chair plug, left
  hand = coil plug (so at the coil he stands past the chair's right edge and the left lens sees him); walk 2 runs ~1.6 m/s.
- Cable shortened to 2.6 m (3.6 m hung as two straight strands that read as extra legs).
- camcheck PASS (JUDGE: wide f10-23 Tesla on the frame edge, back views 48-80 = the follow beside the cable, hand pins 0-86).
- Not done yet: the weird goon face (take B builds it; A uses "strain" for f136-148), SFX, frames 90-148 not looked at in Studio.

## 2026-11-12 — take A round 2 (user notes on the blocking)
- User: zoom-out had framing issues, "should still show Nikola in center, not go sideways" -> f0-14 pulls straight back + up
  along his line with the look locked on him (Edison at the board drops out of that wide: the user's note wins over card A).
- User: the zoom back in missed the plug-in -> the low lens lands at f26, before the pull-back (25-29) + contact @31.
- User: sitting glitched / clipped, legs not matched to the set -> his card sat 7 cm behind the chair's front rail (the rail +
  front legs cut his hips and shins) and the leg rest stood in front of his shins. Now SEAT_AT (0, -3.14) over the seat with
  `pull` 0.4 m (engine homothety: same picture, drawn in front of the rail and arms); leg rest moved out to chair-local z .95.
- "too zoomed in": low lenses aimed higher (heads no longer cut), the truck lens backed off and moved so he is never behind the
  chair's back post (f60) and the wash table is not a foreground blob (f70); the high 3/4 aims toward his walk (f100).
- camcheck PASS. Checked in Studio: f0, 14, 28, 44, 60, 70, 86, 100, 110, 116, 122, 127, 147.

## 2026-11-12 — take A round 3: a real seated pose (user: "that's not how somebody sits down", 2 seated-person refs)
- ENGINE (user asked for it): toon.ts FrontOpts `chair` 0..1 (+ act.ts Opt pass-through). Opt-in sit branch: two-bone legs in
  the body's forward plane (thighs forward, knees bend, shins down, feet planted 0.55 legLen in front), projected with the
  standing legs' bx / bd / dY, so it turns with the lens. Without `chair` the old sit branches are untouched. engine_check run.
- Tesla: seated with chair = (1.4 - seat) / 0.42 while lowering; walk 2 ends at (0.12, -2.73) where his feet stay planted.
  The goon starts as he lands, f117 (user: "immediately after he sits down"; was 'goon' @136). Convict on his bench: chair 1.
- "head misaligned": not pinned down; in the new seated frames the head sits on the neck (3/4 skull bulge = turn sheet design).
- engine_check after the chair pose: WORST changed 0 % (18 Pudding frames + the 360 turn sheet).

## 2026-11-12 — take B blocked (f148-375), for scrubbing in Remotion Studio (no render)
- Files: src/videos/edison/takeB.ts (staging: Edison red/yell/point/stomp, Tesla goon/zap/freeze/turn, zap sparks), cast.ts
  (teslaB, edison(), fxB steam/dust/smoke puffs), story.ts (TOTAL 375, keys 144-380, whip blur @226, kicks @220/@240, DOF),
  takeA.ts (+ zap sparks in BURSTS), fxA.ts (blue-white zap bolts), voice.ts + mouthData.ts + public/edison/words.json (lip sync
  from the VO: loudness in the 300-3400 Hz band, music floor removed; Edison speaks 189-264, Tesla 341-373).
- ENGINE (opt-in, engine_check 0 % changed on every baseline frame): toon.ts Expr "goon" (eyes rolled up + crossed under heavy
  lids, lopsided open grin with the tongue tip out, flushed cheeks, sweat drops), FrontOpts `xray` 0..1 (the drawn figure goes
  dark x-ray blue, white bones from the limbs' own strokes + ribs/spine/pelvis/skull, any pose) and `hairUp` 0..1 (hair spikes);
  act.ts Opt passes xray / hairUp. Edison's red face = his outfit skin mixed toward red per frame (no engine change).
- Lens choices (measured with a lens-clearance search, scratch lens_search.py): Edison's only clear 3/4 is from his back-left
  (banker, table and witness block the others); Tesla's only clear side 3/4 is from his right (witness/guard on the other side).
- Deviations from card B to judge: (1) leg 2 stays on Edison (rising, backing off) through the stomp on "freak"@220 so it is
  seen, then the take's one whip (WHIPS @226) lands on Tesla ~238 (card: ~226); (2) Tesla turns away to HIS RIGHT (away from the
  board); card B "mine" said "his left" but the board is on his left; (3) end framing: Edison soft at the board right of the
  guard, the witness between them (from Tesla's side Edison always lines up with the witness or guard); (4) the head-leads-
  shoulders 2 f offset is not separate (one body turn + chin up); (5) take A's knots up to 148 kept on the approved line.
- camcheck PASS 100-375. Checked in Studio: f150, 158, 168, 182, 205, 217, 221, 226, 238, 244, 256, 300, 344, 346, 360, 362, 374.
- Not done yet: SFX (steam hiss, stomp, zap + rattle, goon squeak), handstrip / verifier (no render made).

## 2026-11-12 — take B r2 (user on r1: "cluttered, zoomed in, weirdly placed elements and characters, less breathing room",
## "scenes show a little too long, not dynamic", "Pull the lever, I'm busy" angles + composition bad; Studio lags -> per-section playback)
- Cause: the witness stood almost exactly on the chair -> board sight line, the guard / banker / table crowded Edison, a pail sat
  by Tesla's feet; lenses were long (fov 37-44, 2.2-2.6 m) and each picture held 25-35 f.
- Restage (checked against take A's lenses with scratch layout_eval.py: no new overlaps in A): witness (1.3,-2.45) -> (0.75,-1.25)
  front-right of the chair; guard (2.5,-2.45) -> (4.0,-3.25) by the right wall behind the board (fits his kick through the back
  wall in H); banker (2.45,-0.95) -> (3.0,0.95) behind TABLE (1.9,-1.55) -> (3.0,0.35) at the front-right by the gallery (the two
  gallery chairs there and the table chair removed); pail -> (1.45,-4.3) behind the chair.
- Camera r2 (fov 48-52, Tesla ~3 m out, a new picture every ~1-1.5 s): quick turn right @148 passing high over the witness ->
  Edison 3/4 from his front-right (~172, whole board + lever) -> creep on the steam -> low lens (0.55 m) as he leans into the yell
  (199) -> @204 follows his point to the chair (the take's one whip, blur @208) -> side 3/4 of Tesla ~223 -> 30 deg arc + kick
  on the zap -> @269 a low orbit across his front (0.7 m) -> crane up to a high 3/4 on "He just says" (326) -> @342 round his
  right shoulder, Edison at the board soft behind him with no one between them.
- Stomp on "freak"@220 now happens while the lens follows the point (heard + kick; card B keeps the lens moving @204).
- camcheck PASS 0-375; every-5th-frame grids read (out/edison/takeB_r2/grid_01-02.jpg).
- Playback: out/edison/takeB_r2/ (half size, VO): B1_edison_yells (140-205), B2_point_zap (196-268), B3_pull_the_lever (262-374).
- r2b (user: "pull the lever make him point his hands"; B r2 "looking good"): Tesla's free (screen-right) hand points back over his
  shoulder at the board/Edison without looking: up 336-342 with a small overshoot, a jab on "lever"@352, down 369-375 (cast.ts
  teslaB). Section 3 re-rendered.

## 2026-11-12 — take C: world + cast sheets first (user: "now do C"; CORE §1 order: a new place + new people get a world
## tour + cast sheet approved before the take is animated)
- New place C = `src/videos/edison/square.ts` at SQ (x -80): an 1888 American town square from realrefs 16 (Phoenix main
  street c.1888: brick + clapboard fronts, verandas, awnings, telegraph poles, pennant strings + red-white-blue swags, a dirt
  street) + 15 (Brown + Edison's 1888 death-current test) + 14 (Brown's portrait). A wooden speaker's stage (6.4 x 3.6 m,
  deck 1.1 m) with bunting, the "A.C. KILLS!" banner, the wired test seat + a dynamo, a lectern, side steps + a rail off its
  +x end; Brown's open workshop beside the steps, opening toward the crowd (sign "H. P. BROWN / ELECTRICAL ENGINEER", bench,
  tool rack, vice, planks, sawhorses, barrel, a lantern with a warm light, the Kemmler chair body facing out = +z, the same
  way as the chamber chair, for the match dissolve); a ring of storefronts (DRY GOODS, HOTEL, HARDWARE, BANK, ...), gas
  lamps, a trough + hitching rail, barrels, crates, carts, benches, ref-07 trees.
- Sky: the square uses the Pudding photo HDRI (CORE §6) as a story-level dome (`sky.ts`), turned so the photo's sun sits at
  SQ_SUN; the engine sky + cloud cards hide only on day shots (the chamber windows keep theirs). Loaded in assets.tsx.
- Cast C (`castC.ts`, sheet comp `EdisonCastC`, turn sheet `EdisonTurnC`): Harold P. Brown (shirtsleeves, green waistcoat,
  side part, walrus moustache), the bored crowd (yawner, newspaper, apple walker, pocket watch, a lady, a newsboy), the burlap
  test dummy (X eyes, "TEST" patch).
- ENGINE (opt-in, engine_check WORST 0 %): toon.ts holds "news" / "apple" / "pwatch" / "speaker" / "hammer", Expr "yawn",
  Outfit `walrus`. Flag to the user.
- World tour shots 11-14 added to `tour.ts` (EdisonWorld, frames 765-1065): stage from the crowd, ground lens at the feet,
  the workshop, a 45 deg aerial. Stills out/edison/takeC_world/.
- Not built yet (waits for the sheets' approval): the sheet cloth + rip, the take's camera, acting, the match dissolve, SFX.

## 2026-11-12 (late) — take C: the user's skies + real-time playback chunk (user: no renders, one chunk at a time in Studio)
- Skies (user zips, unpacked to public/edison/sky/): sky_15 = DAY (warm golden afternoon, peach cumulus) on the square;
  sky_09 = NIGHT (navy + stars), kept for the night city take (not wired until that take is built). sky.ts now loads the
  painted PNGs (sun = brightest pixel above the horizon, dome yawed to SQ_SUN), sat 1.5 kept (at 1.0 the band over the
  roofs washed grey-violet under the grade). The Pudding EXR is no longer used here.
- Tour lenses 11 + 12 (mine, not the shot plan): look raised (y 2.2 -> 4.4, 2.0 -> 3.8) so the sky band shows over the
  roofline like the refs' towns (Western Duel / Town Built Around a Button contact sheets).
- Playback: comp `EdisonWorldC` = tour f769-1065 (296 f, shots 11-14 only, past the 7 f dissolve) via <Sequence from>.
  Studio "studio-half" (.claude/launch.json, port 3002) starts with --props=./studio-props.json
  ({post:{dpr:0.5}}): 540x960 WebGL buffer, a quarter of the pixels, no engine change. No render, no bundle copy.
- Checked from Studio frame grabs (no stills rendered): chunk f20, 105/110, 180, 255.
- Opus HIGH verifier round 1 (Studio grabs + castC3 vs the Western Duel / Town Button ref sheets): fixed the banner subtitle
  running past its border (fillText maxWidth 920), the ground lens (tour 12) standing ~1-1.6 m from crowd cards (now z 11,
  behind them, whole banner + sky in frame), the wide (tour 11) cutting the front row (lens back to z 13, look 3.9), the
  workshop view half empty floor with the sign cut (look 1.0 -> 1.9, lens back 1 m), dirt a touch cooler (#ab9a8e).
  Not changed: "bunting at crowd height" in the aerial = perspective (strings hang 5.4-6.6 m up); "add workbench clutter",
  "storefront row in the aerial" (LOW / waits for the user's notes). Ground lens still has the lady's edge at the left frame.

## 2026-11-12 (late) — take C BLOCKED (f375-540) from storyboard v2 card C (user: "why is the camera like that, didn't you
## have the approved storyboard ... why is the audio not placed ... why is the character not being used?")
- I had sent the world tour (my own set-check lenses, no VO, standing scale figures) instead of the take. Now the take itself:
  src/videos/edison/takeC.ts (camera keys, Edison / Brown / crowd / dummy acting, the 3D sheet, smoke + wood dust), story.ts
  shots 2 (town square, day, 375-520) + 3 (chamber 520-540: the match dissolve = take C's lens moved by the chair-to-chair
  offset, so the chamber chair lands where the workshop chair was), cast.ts stage() branches on the shot's place; Tesla faces
  front gooning again from 500 (unseen until the dissolve). TOTAL 375 -> 540.
- Playback: comp `EdisonC` = Edison f364-540 WITH the VO + music (Sequence offset), Studio port 3002 (half-size buffer).
- Camera (card C): ground lens 0.4 m among the crowd's feet -> @386 crane up through a lane in the crowd -> Edison waist-up
  @422 -> @448 the reveal -> @467 one continuous arc to the bored crowd's faces and on into the workshop, landing on "this
  chair"@502 -> creep -> @520 match dissolve. The arc's two ~100 deg turns run ~150-360 px/f (camcheck JUDGE, over CORE's
  60): the card's "turns back ~150 deg" + the workshop beside the stage make it a turn there and a turn back. Flag to user.
- Set changes for the blocking (mine): test seat -> stage x 1.85 and Edison's spot -> 2.75 (the steps end), the workshop
  chair -> just inside the door on the stage side, the stage-side shop door folded flat against the outer wall (at 150 deg it
  walled the steps off from the doorway), lectern -> x -0.4. Edison RUNS stage -> steps -> doorway -> chair (452-506,
  ~4.7 m: the VO gives no time for a walk); the trumpet changes hands at 478 while he is off frame.
- Crowd faces AWAY from the stage (card: "the crowd ignores him"): yawn 466-488, pocket watch 469-500, newspaper, the lady,
  a newsboy; the apple eater strolls past in front of them the whole take. Brown strikes 476/486/495/505/514 (last on "built").
- camcheck PASS 364-540. Checked in Studio: f372, 378, 404, 432, 451, 452, 457, 461, 479, 484, 496, 497, 514, 534.
- Not done: SFX (crowd murmur, trumpet, sheet whoosh, hammer hits; A/B have none either), verifier round, handstrip.

## 2026-11-13 — take C r2 (user on r1: framing issues + too zoomed in; the sheet cloth inside the dummy; the dummy's sitting
## (use the approved seated pose); the trumpet must be 3D and in front of his mouth; the cloth went the wrong way; the camera
## turned left onto people facing away — the crowd faces the stage and the camera turns ~180 deg to them; the helping scene
## unclear; "who is the green shirt guy, why is he not Tesla")
- User picks (asked): TESLA builds the chair (Brown dropped from the take); the workshop MOVED to the front-right corner beside
  the crowd, opening toward -x, so one continuous LEFT turn goes reveal -> the crowd's faces -> the workshop.
- Set: front steps off the apron at the stage's right end (x 2.3-3.2, z 0..1.5; the side steps removed), the apron swag stops
  at the steps, the shop at SQ-local (3.7, 4.0) unrotated, its chair at (4.3, 2.7) facing out (-x), the plank stack moved to
  the far side; the stage-side door folded flat against the outer wall.
- takeC.ts r2: wider lenses (fov 50-54, Edison waist-up 3.7 m, workshop 4.4 m); a 3D brass speaking trumpet (lathe, posed per
  frame: at his hip, up to his mouth 425-430 aimed at the crowd + 25 deg screen-right so the face stays clear, dropped @443
  with a bounce on the deck); the sheet: a wider/taller drape enclosing the dummy, flung toward Edison (+x) and up, landing
  behind him; the dummy seated the take-A way (seat 0.98 x 0.86 for the smaller test chair, card 0.14 m forward, `pull` 0.4
  only after the rip so the card never pokes through the cloth); the crowd faces the stage; Edison down the front steps toward
  the lens (seen in the reveal) and into the workshop, both hands on the chair, 3/4 to the lens; Tesla on the chair's far side
  hammering its arm (hammer in his screen-left hand, toward the chair), strikes 476/486/495/505/514.
- Match dissolve now carries the lens through the chair-to-chair transform (the workshop chair faces -x, the chamber one +z:
  turned +90 deg, then moved), so the chamber chair lands on the same spot.
- camcheck PASS 364-540 (after steering keys fixed a look-through-the-lens SNAP @475). The turn is a fast continuous sweep
  (~140-220 px/f, ~270 deg in 36 f). Checked in Studio: f434, 450, 456, 484, 511, 524.
- Not done: SFX, verifier, handstrip. The world tour comp (EdisonWorld/C) still shows the old shop spot (not updated).

## 2026-11-13 — take C r3 (user: "useless to rotate towards the crowd ... just follow the camera till the chair and make the
## chair building scene a bit early so he can help more of it")
- Camera: the crowd turn is gone. After the reveal the lens follows Edison down the front steps (toward the lens, whole body,
  kept in front of the crowd) and pans right with him into the workshop, landing on the chair at ~492 (4.1 m). Max ~64 px/f.
- The workshop moved nearer the steps (SHOP_AT 3.4, 3.5; chair SQ-local 4.0, 2.2); Edison leaves @450 and grabs the chair on
  "helped"@490 (was 506), bracing against each blow (strikes 481/493/503/513, the last on "built").
- Shot 3 (chamber after the time-skip dissolve) leaves the witness out: the matched lens stood 2 m from his spot (take D re-stages).
- camcheck PASS 364-540 (judge: Edison's back for ~5 f as he turns into the workshop). Studio: f472, 482, 499, 530.

## 2026-11-13 — take C r4 (user: "show the dead man a little longer and then move back to him walking", "the garage is a bit
## too close to the stage", "the stairs feel disconnected with weird unreal textures")
- Camera: the reveal holds on the dummy 452-470 (centred on his chest, slow push 3.9 -> 3.6 m) while Edison runs off frame
  right; 470-490 the lens moves back over the stairs onto him running into the workshop (66 px/f), lands on the chair ~500.
- Workshop moved ~0.8 m further out (SHOP_AT 4.2, 3.7; chair SQ-local 4.8, 2.4). To keep his help: Edison's stage spot nearer
  the top step (2.65, -0.75); he grabs the chair ~498 and braces through strikes 500 / 507 / 514 ("built").
- Front stairs rebuilt as a real stage stair: two side stringers on the slope, thin plank treads in the deck's planks at the
  deck's 1.4 tile with a nosing, closed risers, the top riser closing to the apron board, the rail on the outer side.
- The dropped trumpet lands on the deck left of his path.
- camcheck PASS 364-540 (judge: empty frames 477-484 = the pan over the stairs, no cards; Edison's back 485-493 as he runs in).
  Studio: f464, 482, 490, 506.

## 2026-11-13 — take C r5 (user: "the composition of the garage is a bit weird ... check the frames and compositions and also
## time things properly")
- Timing now on the REAL VO words (public/edison/words.json), not the card's: Tesla's 448, current 463, kills 467, and 479,
  even 484, helped 490, this 502, chair 507, built 514, to 520, prove 526, it 531. Rip on "Tesla's"@448, the dead dummy on
  screen through "kills"@467 (push 452-463, the turn starts 463 with him still in frame), Edison grabs the chair on
  "helped"@496, blows 497 / 506 ("chair") / 513 ("built", contact 1 f early), match dissolve on "to"@520.
- Workshop composition: the chair moved to the middle of the opening (SHOP_AT 4.2, 2.4, chair SQ-local 4.8, 2.4) and the lens
  looks square into it (0.6, 2.1, 2.4 -> chair): chair centred, Edison left, Tesla right, bench / tool rack / lantern behind.
  Sign now "TESLA ELECTRIC CO. / LIGHT & MANUFACTURING" (his 1886 firm; Brown's sign was left over).
- Contact sheet (Studio grabs, no render) at chunk f14..162: hook / crane / shout / rip / dead man / workshop / dissolve read;
  the turn from the dummy to Edison (~70 deg, 463-484) passes ~8 f of stairs with nobody in frame (471-479), peak 144 px/f.
  Tried a look key on Edison at the stair foot: it whips at ~220-260 px/f instead; kept the calmer version.
- camcheck PASS 364-540.

## 2026-11-13 — take D BLOCKED (f520-682) from storyboard v2 card D (user: "good do take D" = C r5 accepted)
- Files: takeD.ts (camera keys, the contract pose, the banker's slap + trace, the witness cheer), city.ts (prison exterior +
  night city + the light wave), story.ts (TOTAL 682; shot 3 = 520-647 interior, shot 4 = 647-682 NIGHT, hides edSquare +
  edHall; shots 3+4 share one knotPath = take C's matched keys <= 520 + D_KEYS), cast.ts (banker/witness from 520),
  plug.ts (city build/pose, FLY_THRU 634-650, night fog 120-700), set.ts GROUPS + edSquare/edHall, props.ts contract text
  now the VO's words ("OF THAT CHAIR / POWERS THE WHOLE COUNTRY", texture key edContract3: also shows in A/B, unreadable there).
- Playback: comp `EdisonD` = Edison f512-682 with the VO (Studio "studio-half", this session on port 3003).
- Beats on the real words: whip right onto the banker @531-544 (the scene's one whip, blur @537); he picks the contract up
  538-545, winds up 545-550, slams 550-553 on "slaps"@551 (sheet bounce, candle flame jump); high insert @572-600 (the
  sheet re-placed + turned so it reads from the lens side from f520 on), finger along "WHOEVER WALKS OUT" @596-610;
  backward fly-over past Edison + the guard (603-614), the witness (back in shot 3 from the dissolve, same spot) crouches
  @604, three hops 608-632 with arms thrown up + overshoot, laugh face, turning ~35 deg to the room as he jumps (mine: from
  behind his back read); @636 pull back along the window's axis, through its upper middle pane between the bars 640-644;
  night dissolve @647 (outside, looking back in through the bars); rise over the yard + cell block to the aerial (~60 m).
- City (mine, the card left the look open): stone shell + slate gable roof over the chamber (window holes kept), second
  cell block, admin block, perimeter wall + 4 towers, ~290 blocks of 2-5 storey row houses on a 48 m grid to r 460 m,
  church spires, street lamps with light pools. Windows + lamps switch on by distance from the prison: towers @645,
  blocks 650 -> ~678 (3 f rise + small flash); ~28 % of windows stay dark.
- camcheck PASS 0-681. Judge: 603-607 163 px/f (leaving the insert onto Edison), EMPTY 572-607 = the insert (no face).
  Studio checked: f550, 554, 555, 590, 603, 616, 622, 634, 636, 641, 643, 648, 658, 663, 670, 681.
- Not done: SFX (paper slap, cheer, window whoosh, hum), ink pot rattle (static batch), verifier, handstrip.
  The night city is monochrome lavender apart from the lit windows (night preset); colour pass only if the user asks.

## 2026-11-13 — take D r2 + r3 (user on r1: "move the camera to the chair but there should be a different person getting
## away after getting shock", "shot from low to high angle", "looks like it's done in a small room"; then mid-round:
## "make the contract slam cinematic using proper camera follow movements and closeups and zoom outs")
- User picks (asked): an IMAGINED cutaway for the shock; low-to-high on the banker's slap; wider + deeper lenses, chamber unchanged.
- Shots now: 3 (520-605 real) banker; 4 (605-634) IMAGINED, memory look (plug.memAt); 5 (634-654 real) Tesla + window
  pull-back; 6 (654-682 night) aerial. Dissolves 7 f.
- Slam (r3, one continuous take): whip + drop to a LOW lens (0.45 m, 3.2 m) up at the banker -> push up into a low
  close-up as he raises the contract (now tilted 66 deg face-on to the lens) -> the lens drops with the sheet to a
  table-level impact close-up @553 (kick 0.45, DOF up) -> hold on the bounce -> ZOOM OUT: crane up + back to high over the
  table (576) -> push into a close-up on the text (592-615). The banker steps up to the table 563-573 (seen in the wide).
- Imagined man (witness(3), purple coat): seated in the chair, zapped @610 on "whoever" (take B's x-ray flashes, sparks
  re-used from ZAP_SPARKS via takeB DREAM_ZAP, hair up, shock face, kick 0.6), up on "walks" 615-621, walks 0.85 m out
  toward the front-left lens 621-636 laughing, arms thrown up from 627. Tesla is not in shot 4.
- Witness cheer (r1) removed: he stands as in A-C. Contract finger trace OFF (shortcut in takeD.ts: in the text close-up
  his card is out of frame so the pinned arm never draws; the palm stays on the sheet's corner).
- camcheck PASS. Judge: 552-554 ~181 px/f = the follow-down on the slam (intended). Studio: f549, 553, 555, 576, 586,
  600, 605, 612, 628, 639.
- Not done: SFX, ink pot rattle, the finger trace, verifier.

## 2026-11-13 — take D r4 (user on r3: "glitches, camera movement is basic … powers the whole country should start directly from the man walking out … current flowing out of the cable to the whole city and the city should light up accordingly … man is walking through the chair … camera static")
- takeD.ts rewritten; new flow.ts (ceiling wire, wall bushing, poles over the prison, glowing pulse + trail); city.ts wave now starts where the line enters the city as the pulse arrives.
- Banker holds the contract up beside his head by a posed arm (no stretched pinned arm), face to camera; impact CU re-centred on the contract; high wide re-aimed between Edison and the banker.
- Imagined man clears the chair (no walk-through), camera moves with him; no cut back to Tesla: the current leaves the head electrode straight onto the wire -> ceiling -> window -> poles -> city lights up (f670 first building, spreading to f681).
- Session hit the usage limit mid-check; resumed: tsc 0, camcheck PASS (empty 637-681 = cast-free aerial, intended), f639-681 scrubbed in Studio port 3003. No SFX, no renders.

## 2026-11-13 — take D r5 (user on r4: "the banker is still inside the table … why is it zoom out and zoom in again on the contract … dont do senseless cameramovements … animations are not timed properly")
- Banker: the step to z 0.71 removed (table far edge z 0.68, his flat card cut through it from diagonal lenses); he stays at BANKER_AT z 0.95 as in takes A-C. Hand stays on the table to the cut (its swing to the hip crossed the text CU at f576).
- Timing on the real words (words.json): "banker"@544 lens lands on him + he picks the sheet up; "slaps"@551-562 lift 548-552, slam lands f558 (kick 558); "contract"@570 / "table"@589 the sheet lies readable; "that says"@595-608 the full text in frame.
- Camera: the r4 zoom-out to a high wide (580) + spiral back in deleted. Now: low on the banker -> tilts up with the lifted sheet -> comes down with it to a 1.3 m table close-up at the impact -> ONE slow arc up over the sheet at the same distance (lens 48->46) to the readable text. Backup of r4: takeD_r4.ts.txt, story_r4.ts.txt.
- tsc 0, camcheck PASS (whip 555-557 216 px/f = the follow-down on the slam). Scrubbed 544/552/556/559/576/600/612/626 in Studio 3003. No SFX, no renders.

## 2026-11-13 — take D r6 (user on r5: "do more refinements it doesnt look high quality especially the new builds and no exaggerations on the environments as well no good physics")
Read as: (1) the take D builds (city, poles, line) were bare boxes/cylinders in flat colour; (2) the world never reacts; (3) nothing moves physically.
- physD.ts (new): slam f558 -> table squash/stretch + rock, inkwell / bulb / pocket watch hop + bounce (gravity, restitution 0.38), bulb rocks, watch spins, dust puff (soft points); pendants swing as pendulums (kicks: slam, imagined zap 610, surge 637); their light stutters on the zap, surges as the pulse passes overhead, browns out after it leaves the room; spark bursts at the electrode, ceiling insulator, each porcelain knob and the wall bushing (pushed into takeA BURSTS).
- set.ts / props.ts: table + candle, inkwell, pendants, watch are their own groups (identical at rest: takes A-C unchanged). pendant() now returns {g, light, glow, I0}.
- flow.ts rebuilt: telegraph poles (tapered grey wood, creosote foot, bevelled crossarm, iron braces, green-glass pony insulators on pins, step bolts, cap), three wires; the pulse SWELLS the wire (x4.5 glowing bulge); poles shudder on the hit, insulators flash (star sprite), crossed spans bounce (damped sag).
- city.ts rebuilt: engine facadeHD row houses (brick x2, brownstone, cream plaster; 7/10 m wide, 3/4 storeys) with facadeGlow window masks lit per house by the wave (aF0 attribute + shared frame uniform, chained after twoTone), unlit glass darkened until lit, lights sputter on (pop/dip/pop/overshoot); cornices, chimneys, flat tar or slate gables, cobbleHD streets, stoneHD kerbs, cast-iron lamp posts; prison in stoneHD with barred cell-block faces (own painted face + mask).
- takeD.ts: K(642) moved 1.2 m clear of the swinging pendant (it filled a third of the frame).
- tsc 0, camcheck PASS. Scrubbed in Studio 3003: 544, 558, 561, 562, 612, 634, 642, 646, 655, 659, 662, 667, 672, 681. No SFX, no renders. Backups: *_r4.ts.txt / set_preD6 / props_preD6.

## 2026-11-13 — take D r7 (user: "56 f the contracts glitches and the hand is also going through the table alot")
- Contract (EdisonD f56 = f568): it lay 1 mm over the baize; r6's table stretch rose through it and cut the sheet. It now rides the table top (physD) + 4 mm clear.
- Hand: pinned to the sheet lying on the table, it sat on the banker's card 0.5 m behind, so the table top hid it (arm sinking into the table). Now it follows the sheet only while the sheet is up near his card (contractK > ~0.15..0.6 blend); low, it goes to the table's far edge (z 0.66, just over the top), so the slam lands his palm on the back of the table as the sheet hits the front.
- tsc 0, camcheck PASS; scrubbed 546, 556, 557, 558, 559, 568.

## 2026-11-13 — take E BLOCKED (f682-822) from storyboard v2 card E (user: "D is done now move to the next" = D r7 accepted)
- Files: takeE.ts (camera E_KEYS, convictE staging, the coffin thought bubble), set.ts (CELL / BUNK / STOOL: a barred holding
  cell in the back-left corner x -4.5..-3.15, z -5..-3.85, door opening x -3.8..-3.15 up to the corner post, leaf folded open
  flat on the bars to its left, iron hasp + open padlock; the bench is now a 1.1 m bunk inside; a 3-legged stool outside),
  story.ts (TOTAL 822; shot 5 night = 654-698, shot 6 interior = 698-822; one FLOW path = D's keys <= 682 + E_KEYS),
  cast.ts (convictE from f0; the dreamer only in shots 4-5, Tesla back in the chair gooning in shot 6), plug.ts (FLY_THRU
  646-701, the imagined current line only in shots 4-5), Bridge.tsx + Root.tsx (comp EdisonE = f672-822 with the VO).
- Changed in A-D (storyboard "who stands where": the convict sits on a stool by his open cell from f0): he moved from the
  bench (-3.3, -4.42) to the stool (-3.92, -3.25), the cell is in every chamber background. camcheck 0-681 still PASS.
- My readings: (1) the dive comes back in BACKWARDS (D ends looking away from the prison; CORE §3 subject behind = backward
  fly-over, not a 180 swing): rises to a stop @682, falls back over the cell block and the yard, back through the same upper
  middle pane @698-699 (night -> interior dissolve there), brakes inside with a ~22 deg pan onto him beside the window, lands
  @708 knee-up 3/4 (2.4 m). No streaks: the engine only streaks an approaching lens. (2) knee bounce = a ~4 Hz whole-body
  bounce of 1 cm (no knee-only bounce in the engine). (3) walking into a corner cell shows his back ~730-749.
- Beats: nervous idle to 707 (bounce, drumming left fingers, sweat drop = the nervous face, pupils flick to the chair 688-694 /
  700-705); stands 707-714 (dip, push off the knees); walks 714-746 (~1.3 m/s stroll) to the door and in, glance at the
  chair on "chair"@740; turns round 746-754, sits back on the bunk 751-761; goon (take B's LAP + smear, "goon" face, the
  wobble) on "gooning"@762; bubble pops @790 up-right of his head (tail to him), a coffin inside, bobbing; ends @822.
- camcheck PASS 672-821. Judge: 698-701 ~320 px/f = through the window; 703-704 ~216 px/f = the brake pan; back view
  730-749. Studio (port 3004 this time): f692, 699, 703, 708, 725, 738, 750, 764, 798, 820.
- Not done: SFX (window whoosh, stool scrape, door creak, bubble pop), handstrip, verifier.

## 2026-11-13 — take E r2 (user on r1: "boring section, needs variations, come up with something more", "backward doesn't
## look good, go forward", "the prison is now at a separate place to keep the momentum", "sitting at a weird clipped angle
## ... in both the sitting positions")
- New place deathrow.ts (MINE, for the user's verdict): the death house at world z +160, a stone cell block in its own walled
  yard (coped walls, a watchtower, the main cell block behind, cart / firewood / crates / bench / pump). Inside: three cells on
  the south side, barred fronts on a 2.4 m corridor, plaster over the chamber's blue wainscot, stone flags, wall lamps, the
  guard's chair + table, the door to the chair at the corridor's east end. His corner cell: door open (leaf flat on the bars),
  bunk on the east wall, calendar over it (AUGUST 1890, 1-5 crossed off, the 6th circled red), last-meal tray by the door,
  pail, shelf with cup + Bible. Stool in the corridor.
- Chamber restored exactly to A-D's approved corner (bench, no cell); the convict no longer stands in the chamber (he lives
  in the death house now). camcheck 0-681 PASS.
- Shots: 5 night 654-685, 6 day 685-705 (death-house exterior, photo sky), 7 interior 705-822; sun DH_SUN from the south
  through his window. Night path runs on forward through the dissolve; the death house has its own path (E_KEYS).
- Camera: FORWARD dive from high over the yard (window visible small ahead), streaks (FLY_WIN 6: 682-705, 7: 701-705), over the
  wall coping @701, level with the window @703, through its middle @705, hard brake inside; lands @711 looking out through the
  open door at him on his stool (profile, the corridor behind); steps back into the cell's far corner as he walks in toward
  the lens (731-746); calendar behind him on "chair today"; sits 752-760; ground lens 0.55 m on "gooning"@762 (771); crane up
  to a high 3/4 under the 3.4 m ceiling 784-800 with the coffin bubble @790 (up-left of his head, puffs down to him).
- Sitting fix: seated cards are side-on now (CORE §5): on the stool he faces the end door (~70 deg off the lens), on the bunk
  the cell door (~75 deg); pull 0.2 m. Front-on, the thighs vanished and he read as standing on the seat.
- camcheck PASS 672-821 (judge: TINY 689-701 = him through the window from afar, EMPTY 672-688 = night aerial + dissolve).
  Studio 3004: f686, 692, 699, 703, 705, 712, 732, 748, 772, 812.
- Not done: SFX, handstrip, verifier. Later takes that show the convict in the chamber corner (G: answers through the bars
  from the corner) need re-staging for the separate death house.

## 2026-11-13 — take E r3 (user on r2: two grabs = legs through the stool, the bunk sit; "the prison looks a lot boring, why
## can't you just use my given textures"; "the camera should show the thought bubble appearing while moving towards the
## bubble, in a good framing"; "check the timings properly")
- Textures: the death house now wears only the user's Poly Haven maps: plastered_wall render outside, pavement_02 plinth +
  corner quoins + copings, metal_plate_02 roofs, rusty_metal_04 gutter / downpipe / door straps / pipes, blue_plaster_wall
  inside over blue_painted_planks (cells) and distressed_painted_planks (corridor), pavement_02 cell floors,
  herringbone_concrete_tile corridor + dirty_carpet runner, plastered_wall ceiling + dark_wood beams, wooden_gate door to the
  chair, patterned_brick_floor yard. No painted stoneHD / roofHD / cobbleHD left in deathrow.ts.
- Less boring: chimneys with pots + a ridge cap, wall lanterns, bench / crates / handcart / water barrel in the dive's frame,
  two inmates strolling the yard + a guard by the wall (yardE, MINE), corridor clock, radiator, coat rack, spittoon, steam
  pipes, his wash stand + family picture. Yard south wall moved to z -25.2 (it filled the dive's bottom half at -17.2);
  sun raised to el ~53 (the low sun threw a big flat blue wall shadow over the yard).
- Stool: he rises up AND forward onto a spot in front of the stool (STAND_AT) before walking (r2 walked out through it);
  seated card back over the stool centre, pull 0.2. Bunk: seat 1.04 (hips level with the blanket), pull 0.1, palms on the
  bunk edge (EDGE poses), a seat-height lens (1.08) before the ground lens.
- Bubble: pops on "Since"@784; the lens rises + pushes in from the ground lens toward it and his head, landing on both by
  "last day"@794 (2.4 m, bubble whole, up-left of his head, puffs down to him), creep through "anyway".
- Timing: night -> day dissolve @680 (after "country" ends @679), window @700, landed on "death-row"@703, up 704-710, walk
  711-742, calendar behind him on "chair"@743 "today"@747, sits by 758, goon @762, bubble 784 / "last day"@794.
- A ceiling beam right over the corner lens drew a stray line across the bunk shot; beams now sit over the partitions.
- camcheck PASS 660-821. Studio 3004: f690, 695, 706, 712, 724, 744, 760, 766, 772, 788, 798, 821. Not done: SFX, handstrip,
  verifier.

## 2026-11-13 — take E r4 (user: "why is camera pushing on the right if the bubble is on the left? so when he sits just turn
## the camera towards him so it becomes front facing view")
- He now sits facing across the cell (-x). As he sits (742-758) the lens swings round onto his front: front 3/4, 30 deg off
  dead-on, 2.45 m, seat height (Tesla's approved seated framing + the `chair` sit, pull 0.4). Tried dead-on first: with the
  `chair` legs and with the old ref-04 bench sit he read as STANDING in front of the bunk both times, so 30 deg.
- Low front lens on "gooning"@762 (0.62 m), then the bubble push goes forward AND toward the bubble's side (screen left),
  rising to it: lands by "last day"@794 with the bubble whole upper-left and his head whole right of centre.
- Backup takeE_r3.ts.txt. camcheck PASS 660-821. Studio: f760, 774, 788, 798, 821.

## 2026-11-13 (overnight) — takes F-L BLOCKED (user: "just finish the rest of the video i will go to sleep. use all the things i provided as well as the cartoon skill and video references")
No notes from the user between takes: everything below is my reading of storyboard v2 cards F-L + their v1/v2 notes; anything
not on a card is marked MINE in the take files' headers. TOTAL 1980 (VO ends 1967). Studio chunk comps EdisonF..EdisonL.
- Files: takeF/G/H/I/J/K/L.ts (camera keys + staging + fx timing per take), castLate.ts (Tesla / Edison / guard from F0 on),
  fxLate.ts (lever, board flash, lamps, Tesla's 3D bulb, the hole + chunks, the heart + Geissler tube, the zipper, the strap,
  the modern room), boltsLate.ts (the late bolts for fxA's streaks), modern.ts (take K's room, MINE).
- Shots: 8 chamber 822-1062 (F + G two-shot), 9 death house 1062-1133 (G cutaway, MINE), 10 chamber 1133-1409 (H + I),
  11 lecture hall 1409-1670 (J), 12 modern room 1670-1798 (K), 13 chamber 1798-1980 (L).
- F: Edison turns to the lever from his board spot (LEVER_SPOT 3.85,-1.62), both hands on the grip (abs grips on the 3D
  lever), 6 f wind-up, 3 f yank, lever overshoots HALF and springs back; lightning bolts off the slate + a blue flash light +
  sparks; kick 1.1 + a 3.2 deg flip roll; lamps surge then stutter 3x on "flicker"; MINE: the lens rides the cornice wires
  (current pulses + arcs + knob sparks) down to Tesla; he goons faster from 923 and pulls a 3D bulb from his coat pocket
  (abs grip, drawn pulled like his card), it glows on "glowing".
- G: the guard walks over from his post during F (930-1000), leans in (hands on knees, nod), turns to the lens, asks (lip
  sync 1036-1056). MINE: since E r2 the convict lives in the separate death house, so a 7 f place dissolve @1062 to his cell
  (lens in the corridor, through the bars); he answers deadpan, one brow up (lip sync 1098-1132). Edison walks from the lever
  to the guard during the cutaway (MINE, flagged: a move off screen).
- H: dissolve back @1133 (replaces the card's whip from the corner). Edison's KICK on a true profile card (run-cycle legs),
  the guard flies a spinning ballistic arc through the back wall @1158: a guard-shaped hole decal + 22 physics chunks + dust.
  Edison turns to the room, yells his line pointing back at the chair, runs to the board, slams HALF -> FULL on "up"@1270.
- I: the evil chair returns (takeA.evilAt window 2), the lens whips off the lever up to the chair (the take's one whip),
  fingertip sparks, an arc to the banker @1339 (skeleton flash x4, hair + top hat jump, smoke), a stray branch topples the
  coat rack (real topple + one bounce), the lamp over the chair bursts (dark for the rest), the contract's corners burn
  (MINE: which props); back onto the bulb blazing white, a white overlay carries the dissolve into J.
- J: flight down the hall aisle over 7 seated audience cards (MINE) to Tesla on stage; arcs from the big coil's crown into his
  raised hand, through him, into a glowing Geissler tube in his other hand; "because": x-ray look + the user's heart model
  (CC-BY Rudy: CREDIT IT) beating lub-dub ~70 bpm; pulses along his outline that reverse faster and faster, a sheath on
  "slides over your skin", the heart lights on "heart"; slow ~36 deg orbit closing to chest-up.
- K: MINE: a modern bedroom at night (desk facing the room, jar candle, laptop, lamp, posters, LED strip, night-city window);
  a young guy in a tee (pudding tee outfit). His card is drawn at the candle's depth so his finger passes through the flame.
  Flame: a spring-driven lean from the finger's wake, a torn tip floating off, smoke curls, the candle light dipping. Low macro
  lens orbiting with the finger, rising to his face for "never burns you".
- L: last shudder, relief, he stands; the lens drops to a close-up on a 3D zipper (slider climbs, catches halfway, teeth mesh
  below it); zoom out to the two-shot, bulb handed to Edison (both hands); Tesla runs for the back door; MINE: the dusty,
  hatless guard pulls the door open from the corridor with the strap (bang @1918), steps aside, Tesla runs past him, he lifts
  the strap @1945, too late; the lens backs through the door and down the corridor ahead of Tesla.
- Checks (overnight): tsc 0; camcheck PASS 0-821 (A-E unchanged) and 800-1979 (`--face 12`: K's macro on the candle is a
  body-filling beat). Judge-level left: fast pans in I (the whip off the lever @1292, the arc ride 1327-1339, the way back
  1371-1385), the wire ride in F is a mostly empty frame (873-910, MINE), the witness crosses frame mid-pan @1330.
- Half-size engine stills only (no video renders): out/edison/takeF, takeFL, takeJL, takeFix (grid.jpg in each).
- Not done: SFX for F-L, handstrip sheets, the Opus verifier, any render. The 3D zipper sits on the trouser line under the vest.
- Credits for the description: CC-BY "Human Heart" by Rudy (take J), CC-BY "light bulb" by White_sniper.

## 2026-11-13 — F-L: Opus verifier rounds 1 + 2 and fixes (user: "run verifier and fixes")
Grids: out/edison/verify1 (r1), verify2 (r2), fix2 (after r2). Backup of the overnight take files: backup/edison_v1r1/.
camcheck PASS 822-1979 (`--face 12`) after every change. No video renders.
- Fixed (r2 confirmed): G guard leans in for real (crouch 0.85, tilt 14) and stands whole; H lever shaft clear of his face
  (ground lens more room-side); J heart bigger + red self-glow; I papers burn (4 corners, ~0.4 m flames), the bulb is on screen
  by 1380; L two-shot keeps the witness out, the zipper hides after the close-up.
- Fixed after r2 (checked on stills only, no 3rd verifier round): F the wire ride is now ONE whip (871-886, the shot's only
  whip, MINE) up to an aerial with the wires, Edison at the board and Tesla in the chair, landing on Tesla @905; G guard 0.4 m
  back (the stool hid his feet); I the arc ride goes high over the witness, the lamp over the chair bursts @1318 (on screen),
  the way back lands in a wide on Tesla by 1375; K swipes left -> right again (his pointing hand is on screen left) with the
  orbit kept within -0.06..0.16 (r1's wide orbit cut his face); L Tesla runs 3.75 m/s with a forward lean and passes the
  guard as he lifts the strap; the guard steps further aside; the last lenses widen.
- Still open: J's x-ray face is a skull (engine xray draws the skull at any strength; keeping the face needs an engine change
  -> asked the user); H 1238-1244 back of Edison's head while he runs to the board (~8 f); H 1142 the kick's profile card has
  no vest/bow tie (engine putSide); I 1332 the witness's back in frame as the arc passes; L 1912 a blurred crane frame; L the
  zip hand sits beside the slider, not on the tab; L the run may still read as a walk (judge in playback).

### 2026-11-13 — J skull face: engine change (user: "Yes, keep the face")
- `src/engine/toon.ts` x-ray block: the skull + sockets/nose/teeth are drawn only at a full x-ray (`XR >= 1`). A partial
  x-ray (take J's 0.62) keeps the face under the translucent blue body; bones, ribs, spine and pelvis still drawn.
  Full flashes (B, D, I use 1) are unchanged.
- `bash scripts/engine_check.sh`: tsc clean, WORST changed 0 %. Stills: out/edison/fix3/grid_J.jpg (1535/1570/1610/1660).

## 2026-11-13 — the 4 open items fixed, checked on the Studio timeline (user: "Yes, fix all four")
Backup of the files before this pass: backup/edison_fix4_20261113/ (takeH, takeI, takeL, cast). No renders: frames checked by
seeking the running Studio (port 3004, comp Edison, window.remotion_setFrame) + camcheck. camcheck PASS 1000-1979 (`--face 12`).
- H 1238-1244 (back of Edison's head filling the frame): the crane over the witness now runs higher and further left
  (1238 [0.7,3.5,0.7], 1246 [0.4,3.2,-2.6]); he reads as a smaller figure running to the board (still seen from behind: judge).
- H opening lens (camcheck NEAR 1137-1139, pre-existing: 0.45 m from the banker): 1124 [3.8,1.42,0.2], 1141 [3.7,1.4,0.0];
  the table's candle (3.4,0.18) sits beside the lens, out of frame (tried 3.9,0.55: the candle filled the foreground).
- The witness (MINE, flagged): two unseen moves in cast.ts witnessAt. 1072-1100 (during G's death-house cutaway) 0.6 m
  back-left to 0.25,-0.95: off Edison's kicking spot (camcheck OVERLAP 1137-1143, pre-existing: E_KICK was 0.24 m from him).
  1292-1318 (behind I's crane) to 2.4,-1.6, the arc's far side: I 1332 / 1367 no longer have his back in the foreground.
  Back at 0.75,-1.25 from L (1420+, after the hall). A-G unchanged before 1072.
- L 1912 (blurred, tilted floor frame from the crane straight over them): the crane now rounds the ROOM side, high over the
  witness and the board side (1906 [0,3.3,0.4], 1914 [3.7,3.4,-1.6]), then drops in through the door ahead of him (1922
  [3.0,1.5,-5.2], 1930 [3.05,1.42,-6.05]). Judge: 1909-1914 Edison's back passes in front of Tesla as he runs behind him.
- L run (read as standing stiff): front-on cards open the stride only at 3/4. Tesla's RUN_PATH now comes at the door on a
  35 deg diagonal (2.3,-3.7 -> 2.95,-4.6), through its centre, and drifts to the corridor's left side (-> 2.45,-9.6); the
  corridor lenses ride its right side (1950 [3.5,1.38,-8.5], 1966 [3.35,1.5,-10.4], 1982 [3.3,1.6,-11.4]), so his legs
  scissor. This also took the open door leaf (hinge x 2.4) off him at 1926-1943. Guard + strap in frame 1946-1954.
- Studio frames looked at: 1136, 1143, 1200, 1240, 1242, 1245, 1308, 1332, 1367, 1906-1979 (every 4-8 f).

## 2026-11-13 — VideoHub notes 1-20 (live preview, no renders)
Backup before this pass: backup/edison_notes16_20261113/ (*.ts.txt). Checked in Studio 3004 (G-L frames) until the user said
"use video hub and not remotion studio"; from then on VideoHub only. camcheck 0-1979: PASS except three flags read as
false/accepted: PAN 1320-1335 (~150 px/f: the lens tracks the arc's head, note 7), HEADCUT modernGuy 1676-1751 (pulled card;
the Studio frame showed his whole head), STUCK 1132-1146 (the kick uses the run-leg rig on the spot).
- G (1, 2): guard + death-row man seated on two bentwood chairs by the right wall behind the switchboard (SEAT_G 3.95,-2.85,
  SEAT_C 3.95,-3.65, group edViewers in KEEP_NEAR); the convict sits there from F0 (815) to the end; the guard sits down
  940-966; one lens from F through I (shots 8/9/10 merged into shot 8, 822-1409); the death-house cutaway is gone.
- H (3, 4): Edison walks over 1104-1131 and kicks the seated guard back through the RIGHT wall behind his chair (HOLE
  4.5,1.2,-2.85, WALL_N; hole decal + chunks + dust follow the normal); profile card wears the brown vest colour; planted
  front kick (run rig phase 0.648 -> 0.757, stride 3); slam spot LEVER_H 3.82,-2.05 (lever's back side) with a low lens from
  the room front (3.62,0.45,-0.05): he is left of the lever facing right.
- I (5-8): whip off the lever removed; zoom out up + back (1272-1290), truck high over the witness to the chair (1302), the
  arc's head travels hand -> banker 1315-1339 (arcU) with a plasma head + thick bolt, lens keyed beside it every 4 f; lands
  on the banker whole. Witness keeps W0 the whole short (both unseen moves dropped).
- J (9, 10): current runs hand -> chest -> tube (ARCS+3 -> TUBE_ON 1458), tube switches on with a flash; lens from his
  front-left with the coil behind his raised hand.
- K (11-14): candle moved to (-0.18,-0.2) in front of his right hand (small pull), medium lens, flame root on the wick,
  rapid passes 1752-1782 + computed tears + speed lines, finger up at 1784.
- L (15, 16): far view under the dissolve, stand 1823-1835, blurred zoom (WHIPS 1840) to the fly, zipper visible from 1840,
  2 cm off his card, ZIP 1845-1858; EDISON runs out with the bulb (RUN_PATH from E_TAKE), Tesla stays and watches.
- C/D (17-20): dummy hold 448-482; shot 2 runs to 537 (+2 blows 521, 529); WHIP_CUTS {3: [2, 537]} replaces the match
  dissolve; the light chase 633-666 replaced by a crane to an aerial over the room + the night dissolve onto the city aerial
  (FLOW_CITY).

### 2026-11-13 — user follow-up on the notes pass (checked in VideoHub's live page, 127.0.0.1:7788/live/<id>/live/edison.html)
- D: the r6 camera flight out of the window to the aerial is back (takeD.ts restored from the backup, story FLOW for shots
  4 + 5); only the travelling light is gone: flow.ts NO_PULSE hides the pulse, swell, trail, pole flashes + shudder, wires still.
- C: back to the approved r5 path with every key from the push on 10 f later (hold on the dummy to 473); Edison leaves 10 f
  later (LEAVE 460, ARRIVE 506) so the lens still follows him down the stairs (the 12 f turn read as "superflash").
- H: YELL_AT 2.35,-1.95 (1.1 m from the kick spot; 2 m in 26 f was too fast); the witness walks off to -3.3,-2.2 during G's
  two-shot (1030-1090, unseen) and stays there until J (no "unwanted character near Tesla").
- I: zoom out 1274-1294 lands on Tesla; 1294-1315 a slow creep on him gooning before the arc.
- J: the science part orbits ~100 deg with a move on every beat (flips / back and forth / so fast / slides / heart).
- K: candle at (0.32,-0.14), his screen-right hand swipes from outside the flame inward and back over the top, never across
  his torso; finger up beside his head (0.46 m out); lens 2-2.3 m out (no cut-off).
- Seated legs: the chair sit draws the feet below the sole line; guard, convict and J's audience now use Tesla's pull 0.4.
- camcheck flags left: PAN 1320-1335 (arc tracking), STUCK 1132-1146 (kick rig).

## 2026-11-13 (night) — user round: D after the cheer, feet in the floor, candle room, Edison helping, camera stillness
Backup: backup/edison_r20_20261113/ (all edison files + engine cardshade/act as .txt). Checked in Remotion Studio port 3000
(full quality, frames grabbed from the canvas with preserveDrawingBuffer); no renders.
- D (user: "the camera same till the man standing and cheering up then the camera does not follow the lighting and goes
  aerial to show the town lighting up"): FLOW keys 598-629 unchanged (r6); from 636 one move: crane up over the cheering man
  (644), glide to the window behind him (652), out through the upper pane (657), straight up over the yard (664) into the
  aerial on the town lighting up (672-692). No electrode/ceiling/pole chase. Night dissolve moved 654 -> 658 (shot 4/5).
  The travelling light stays off (flow.ts NO_PULSE, note 20). camcheck PASS; flight peak ~185 px/f at 645 (was 352).
- Feet (user: "Tesla's leg clips inside the floor when shown sideways"): ENGINE opt-in `FLOOR_SAFE` in cardshade.ts: card
  pixels below y 0.03 take the depth where their view ray meets that plane (draw over the floor, still behind nearer things).
  Default 0 = old depth exactly; Edison's plug sets it on per frame. f230 side view: both shoes whole (were cut flat).
  engine_check: WORST changed 0 % (other shorts unchanged).
- K candle room (user: hands + camera weird, table glow, unrealistic textures, "always use my given textures skies"): desk
  top + new front panel = user's lacquered cherry (TEX2 deskWood), walls = plastered_wall (modernWall), bed = cherry +
  herringbone wool, chair = fabric_leather, laptop = metal_plate, the window shows the user's sky_09 (ASSETS.skyNight) behind
  a painted skyline card (painted moon dropped); desk lamp 1.6 -> 0.7. Camera: ONE arc front-left -> front-right, ~2.7-3 m
  out, dipping for the fast pass, rising to the grin (was in/out/in/out). The front panel hides his legs under the desk.
- C (user: "edison doesnt look like he is helping to build the chair"): Edison hammers too (ED_STRIKES 511/518/525/533,
  between Tesla's), the other hand bracing; wood dust on his side; the hammer shows from 500 while he is seen from behind.
  Camera: arc in + down round the bench 508-545 (was a near-static creep), aimed between the two builders.
- Opus verifier r1 (Studio sweep, skipping D/C/K) -> fixed: Bridge.tsx conditional useCurrentFrame (crashed seeking 1388/1421);
  the leg rest's 0.44 m board hid Tesla's planted feet from 3/4 lenses -> a low footboard (set.ts LEGREST_K 0.45, rope collider
  follows); B 286-304 a wider low sweep; F 905-996 an arc round Tesla's front ~2.7 m (was a creep at 2.5 m), kept left of the
  witness; G 1010-1100 Tesla out of frame + a crane up/truck on the seated pair; H 1122 backed off Edison; H/I 1254/1274 look
  0.13 m left; I 1280 aimed at Edison + the lever (was a bare door wall); J 1500 a 25 deg arc + rise, 1588-1676 radii +0.35,
  fov 50-52; L 1878/1898 wider two-shot; C sheet cloth #efe8da -> #c4bba9 (blown white in the sun). Left alone: E 790-830
  (the user's own r4 framing), the x-ray face at 1600-1660. camcheck PASS 880-1130; full run: only the long-accepted PAN
  1320-1335 + STUCK 1132-1146.
- Opus verifier r2 (last round) -> fixed and checked by me in Studio after a FULL page reload (Studio's hot reload keeps the
  first-built world: set/city changes only show after a reload): seated feet were cut by the bottom of their own card canvas
  -> ENGINE toon.ts `chair` legs lift the feet back inside the card (only Edison uses `chair`; engine_check 0 %), f1816 shoes
  whole; D town lighting now LIT0 666 + houses 668-681 inside the night aerial (it finished after the 685 dissolve before),
  exterior climb clears the wall by 664 (f672: near houses lit, far dark); J 1588-1676 radius ~2.5-3.0 m, fov 52-54, look y
  2.4, x-ray 0.62 -> 0.45 (face readable); I 1384/1412 wider, face off the edge; K hand path within ~0.1 m of the flame,
  candle (0.24,-0.18), lens 0.2 m higher; C Edison 0.25 m nearer the chair (hammer + bracing hand read as building); L
  Edison's run ends at z -9.0, the lens stays ahead at eye level (f1975 whole, centred); corridor walls = user plaster photo.
  Not fixed: the corridor still reads bright/warm near the bulb; 642 only his head top at the bottom edge (LOW).

## 2026-11-13 (late) — corridor light, real SFX, comment-bait subtitles (user: "its good now just fix ...")
- Corridor (L end, "too bright"): bulb dims past the door (glow x0.55, its light x0.25, fxLate.ts); walls + floor = the user's
  blue plaster / pavement photos toned down (TEX2 corridorWall, corridorFloor) and the wall tinted #8a8e9c.
- SFX (user: "real sound effects ... proper sounds"): audio/edison_sfx.py, recordings only: the user's library (Bili PC)\SFX main\SFX
  (wood thump, bubble, stairs, buckle, riser, chair creak, flash) + downloads the user approved into public/edison/sfx/dl:
  28 Mixkit WAVs (free licence, no credit) + a Pixabay zipper (no credit). ~70 events timed to the take constants, beds (coil
  hum in the chamber, crowd on the square, footsteps in the corridor). SFX bus peaks -19 dBFS (CORE §7), gains squeezed x0.6;
  mix public/edison/vo/vo_music_sfx.mp3 (I -13.9 LUFS, peak -1.8, same as the VO), wired in Bridge.tsx + .videohub/project.json.
  The original vo_music.mp3 is untouched. Re-run the script after any re-time.
- Subtitles: whole video captioned (engine captions), with CAPTION_SWAPS in voice.ts (MINE, shown to the user, awaiting their
  edit): coil->cock, off/chair->on/lap, kills->kisses, the->my lever, dead->pregnant, gooning->Edison, chair->bedroom,
  bulb->baby, strap him in->pay child support. VO + lip sync keep the real words.
- Subtitles r2 (user: "i need more like actually sentences like instead of pull the lever suck my cock ... this isnt some
  children show"): voice.ts LINE_SWAPS replaces whole VO stretches (15 lines) with crude lines, the new words spread evenly
  over the same time. Single-word CAPTION_SWAPS removed. Awaiting the user's verdict on the lines.
- Subtitles r3: the user's own wording on lines 1 (electric ass), 2 (Get off my ass), 8 (yanks his long dick halfway), 12 (Nobody touches his cock but me), 14 (Cum fast enough, and so it produces back).

## 2026-11-13 — final r1 render (user: "render full video")
- out/edison/final_r1/Edison_vs_Tesla_2K.mp4: 1440x2560, 1980 f, h264 crf 16, audio vo_music_sfx.mp3 padded to 66 s
  (render_chunks.sh: 300 f chunks, 2 tabs, NVIDIA, RAM watchdog < 1 GB twice; a 3 GB limit hung run 1 at f12).
  Registered in VideoHub as v2.
- Then the user: cheer-to-city "a bit too fast" -> FLOW_KEYS end with a slow crane over him (636-662), shot 5 = AIR_KEYS:
  a high aerial drifting ~14 m over 650-700 while the town lights (no window flight). Chunk 600-899 re-rendered + rejoined.
- Checks (no verifier, user): render_qa white 1407-1412 = the planned white-out into J, pops 702/855/1271 = the window
  dive + the two lightning flashes (planned); lookcheck PASS; camspeed one stop-start 1830-1831 (L creep before the zoom),
  jerks below 60 px/f.
