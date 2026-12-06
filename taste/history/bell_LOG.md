# Thief bell (the outhouse that caught a robber) — build log

Script: `../../cartoon-voice/thief-bell-script-06.md` (v6, approved 2026-11-16). User is recording the VO.

## Round 1 — cast + action sheets (2026-11-16)
User: "build a new one for smooth 30fps character movements, hand positions, hand movements ... create the sheets for
the actions they will do as well, fully detailed". The Moose sheet was rejected as a base ("not our character").

Engine additions (`src/engine/toon.ts`, all opt-in; backup `backup/engine_pre_bell_20261116/toon.ts`):
- build `fat` (round belly, short legs; the standing elbow stays near the side); profile belly forward
- hat `cowboy` (cattleman crease + pinches, curled brim, band + concho; turns + opens from a high lens)
- Outfit `star` (six-point tin star), `gunbelt` (cartridge belt + holstered revolver on the right hip, on the turn phase),
  `bandana`, `hand` (skin mitt hands instead of ink dots); ArmPose `dirty` = boot-polish black hand
- holds `glass`, `bottle`, `rag`, `revolver`, `tin` (boot polish), `hup` (hands up, palm to lens)
- profile: a cowboy's vest is the body colour
- engine_check.sh: 0 % changed on every Pudding r7 frame and the 360 turn sheet (old casts untouched)

Short files: `src/videos/bell/Sheet.tsx` (comps `BellSheets` = 3 pages, `BellTurn` = turn sheet).
Renders: `sheet_v1_0.png` (cast), `sheet_v1_1.png` + `sheet_v1_2.png` (16 actions, 8 frames each at 30 fps), `turn_0..5.png`.

Cast: Sheriff (fat, walrus moustache, oxblood vest, gold star), Deputy (tall, blue, red bandana, silver star),
4 innocent cowboys (red / green / orange / purple), Robber (teal, grey hat — nothing gives him away), Drunk (pink, bulb nose, bottle).

Not done yet: real-world Old West clothing refs in `realrefs/` (skipped for speed), world tour, shot table, sound.
Open: the box, stool, wall and outhouse door on the sheets are 2D stand-ins; the box is a 3D prop in the film.

## Round 1b (2026-11-16)
- User on the fat walk cell: "the hands position are wrong" -> engine: a fat walker gets no side-on arm blend and a small
  inward swing (arms at his sides, outside the belly). Verifier (Opus high) fixes: the goon smear's hand keeps the skin
  colour (the clean robber's hand went black), revolver 1.6x, green cowboy loses the near-black vest, sheriff's free hand
  on the thigh, row 8 hands flat on the wall, row 15 robber never touches the knob. engine_check 0 % changed again.
- User: "by action i meant just their poses, no need of the subordinates" + "the gooning ... like a punch hole, i need the
  full character" -> sheets are poses only (no box / stool / wall / door), row 10 = the full robber gooning.
- v3 sheets: BELL_CAST_v3.png, BELL_POSES_v3_p1.png, BELL_POSES_v3_p2.png. Open verifier LOW: the sheriff's brim covers his
  eyes from a 30 deg lens at +-60..90 (turn sheet).

## Round 2 (2026-11-16) -> v5
User rejected v3: cloth lacked texture/quality, heads + hats all the same, holsters + props must be 3D at the refs' quality, use the
textures folder. Refs = the two newest videos only (Mine Salting 11-16, Cart 11-14); the user said the Hitler duel video is NOT a ref.
- Engine (opt-in, engine_check 0 %% changed): hat shapes brim cattle/flat/slouch/peak; Outfit pattern plaid/knit/pinstripe, braces,
  tufts, points, fabricK (weave scale), holster3d; setProps3D hooks (3D sprites for revolver/glass/bottle/rag/tin holds + holster).
- props3d.ts: three.js props with the user's PBR sets (public/bell/tex, 1k copies): Colt-pattern revolver (blued+walnut, nickel+ivory),
  stitched tooled loop holster + thong, crank box (planks, rusty straps, padlock, polish knob), stool, glass, bottle, polish tin, rag.
- Cast v5: Sheriff (fat, cream cattle hat, velvet vest), Deputy (tall, olive campaign hat, linen), Hank (plaid + suspenders, slouch),
  Doc (stout, bowler, glasses, knit), Gambler (tall, flat black hat, satin vest, bow tie), Shorty (short, no hat, ginger, wool),
  Robber (grey cattle hat, teal linen), Drunk (top hat, wool vest, bulb nose).
- Opus verifier round 2 fixes applied (gun/holster detail, holster size + on the belt, line-up spacing, builds, weave, crops).
  Not done: a bell inside the box (script says the box is empty), stool under the seated sheriff (user: poses only).
- Files: BELL_CAST_v5.png, BELL_PROPS3D_v5.png, BELL_POSES_v5_p1/p2.png, BELL_TURN_v5.png

## Round 3 (2026-11-16) -> v6
User: "the box looks bad", sheriff badge 3D + real, build all the props properly with real textures.
- Crank box rebuilt (rounded dark-wood boards in varied tones + gaps, overhanging lid on hinges, riveted iron brackets, sound-hole
  grille + brass BELL plaque, hasp + padlock, brass boss + iron crank + turned cherry knob; polish knob with drips + smudge).
- 3D tin stars (gold SHERIFF / nickel DEPUTY) on the chest via engine Outfit.star3d + setProps3D badge hook (engine_check 0 %%).
- New props: outhouse (weathered planks, crescent-moon door on strap hinges, Z-brace, latch), money sack (hessian, $), gold bars,
  robbed safe (open, empty), lantern, spittoon, whiskey barrel, poker chips + cards; stool rebuilt (turned seat + legs, iron ring).
- No 3rd verifier round (2-round cap per the skill); files BELL_CAST_v6 / BELL_PROPS3D_v6 / BELL_POSES_v6_p1-p2 / BELL_TURN_v6.

## Round 4 (2026-11-16): cash + cash physics -> BELL_CASH_v7.png
User: "you didn't build the cash physics yet, look at the reference from the gold video". Ref = Mine Salting f1270-1410
(briefcase of banded stacks, bills peeling off stacks while the men run, settling flat) + f500-560 (a 100 bill on the counter).
- src/videos/bell/cash.ts: printed 3D bills (front/back, flex), banded bundles, money case, CASH_K 1.6 (refs draw cash big).
- Physics: deterministic fixed-step flutter (flat-dependent drag, pendulum rock / tumble -> sideways glide, yaw drift, bend),
  floor skid + one bounce + flat settle; scenes TOSS / PEEL / SETTLE are the releases the film will use.
- Sheet page order now: cast, props, cash, poses (2 pages).

## Round 5 (2026-11-16): cash physics bug fix -> BELL_CASH_v8.png
User: "no its buggy fix it (cash)". Measured headless: bills sank up to 4.9 cm into the floor (landing tested the centre, the
settle rocked about the centre), 6 overlapping floor pairs z-fought (random 0-1.6 mm lay), spin hit 44-55 deg/frame.
- Landing + settle now rest the low long edge on the floor (pivot topple, critically damped, no snap): sink 0 mm.
- stackFloors(): bills that land on earlier ones lie 1 mm above them (SAT footprint test, landing order): 0 z-fight pairs.
- Air spin capped at 12 rad/s (23 deg/f), tumble rate halved; shadow follows the bill's yaw and only while airborne.

## Round 6 (2026-11-16): cash looks + clipping -> BELL_CASH_v9.png
User: "still wrong, textures and everything is wrong as well as clipping outside of the box". Re-measured against the ref
(cash_a f520 counter bill, cash_c f1280 case):
- Bill: white paper margin, saturated green face, hatched dark-green frame, big "100" rosette + arched ONE HUNDRED DOLLARS,
  two "C" seals, corner 100s (was pale mint with a "$" centre). 1024 px textures. Back: big "100" rosette.
- Bundle: green-striped paper edges, the ref's wide white band with thin red edge lines; loose bills on top removed (they cut
  through the band). Pile spacing = bundle height (bundles sank 1.6 cm into each other).
- Case: dark brown leather outside, caramel-tan leather lining (base, walls, lid), brass caps on base + lid, latches, handle;
  inside sized FROM the bundles (2 x 3 grid), so no bundle can poke through a wall (old 2 x 4 rotated grid stuck out 4 cm).

## Round 7 (2026-11-16): Poly Haven textures -> BELL_CASH_v10.png
User: "download real textures from polyhaven". Downloaded 1k CC0 maps (diff / nor_gl / rough) to public/bell/tex as
ph_<asset>_<map>.jpg: brown_leather (case outside), leather_white tinted tan (case lining), metal_plate (brass caps + latches
surface). Registered in props3d.ts NAMES. Poly Haven has no paper or banknote texture: the bill print stays drawn (like the ref).

## Round 8 (2026-11-16): bundle look + lit render -> BELL_CASH_v11.png
User: "still off" -> bill/bundle look + lighting/render. Ref close-ups pulled from the video (f1278 case, f1368 head pile).
- Bundle: a stack of 7 thin slabs, each a few mm off + a hair turned (ragged layered sides like the ref piles), pale mint
  sides with irregular green bill lines, band widened to cover the offsets.
- props3d.snapLit: a lit set for the cash page only (the approved prop sheets keep the flat studio): warm upper-left key with
  soft PCF shadows, warm hemisphere + floor bounce, honey plank floor + plank wall, 28 deg perspective lens. cashScene(…, false)
  drops its own floor + fake blob shadows there (real shadows instead).

## Round 9 (2026-11-17): real 1880s notes -> BELL_CASH_v12.png
User on v11: "it looks fake, it doesn't look real, no real designs". Asked which design: user picked 1880s Wild West notes.
- Real scans (Smithsonian NNC via Wikimedia Commons, public domain): 1890 $100 Treasury (watermelon back), 1882 $20 Gold
  Certificate (orange back), 1880 $10 + $5 Legal Tender, 1878 $20 Silver Certificate. Cropped front/back with
  scratchpad crop_notes.py -> public/bell/tex/note_<k>_f/_b.jpg (1536x648); preview out/bell/refstudy/notes_crop.jpg.
- cash.ts: real large-size note proportions (187 x 79 mm x CASH_K); aged() = cream paper, grimy edges, thumb smudges, centre
  fold, worn edge nicks; geometry gets a centre-fold tent + a fixed crinkle (offset so it never dips under the floor).
- Bundles: one denomination each (noteOf(seed)), dirty cream layered sides, kraft bank strap "$1000 / Drovers' Bank" (invented).
- Scenes: toss = $100 bundle, peel = $20 gold, settle = $10 (SCENE_NOTE). Physics unchanged.
- Sheet: the back + fanned notes turn end-for-end (backs read upright); new still "the five notes"; title v12.

User 2026-11-17: "Cash approved" -> v12 is the cash for the film.

## Storyboard blockout v1 (2026-11-17): out/bell/PLAN_v1.md (ALL shots mine) live in VideoHub
User: "build the story board, simulate the real camera and physics and character motion expressions, use the skill, show me
the live preview". VO = Downloads/Sheriff VO.mp3 -> public/bell/voice.wav (66.2 s), faster-whisper words.json (decode via
ffmpeg raw: PyAV broke), mouthData.ts. The VO differs from script v6 (bathroom behind the bar, the sheriff cleans the box,
crack in the door, no "washed after", ends "without breaking a single sweat"): the plan follows the VO.
- Files: src/videos/bell/{story,cast,set,people,voice,mouthData,plug,Bridge,live}.ts, live/bell.html, comp `Bell` in Root.tsx,
  .videohub/project.json -> live/bell.html. Outfits moved to people.ts (Sheet.tsx re-exports them; Sheet pulled remotion into
  the live bundle).
- Saloon set (set.ts), booth = props3d outhouse (door opens to 2.5 rad, flat on the booth front), crank box on a shelf inside,
  sheriff's stool + barrel table beside it. Shots 1 (A) / 2 (booth) / 3+8 (C, whip at 1124) / 4-6 (memory) / 7 (E).
- camcheck PASS. JUDGE left: fast legs 1006-1015 (140 px/f) + 1307-1311 (143), inserts without a person (593-680 handle,
  1598-1628 memory handle). Volumetric shafts off for the interior (milky haze). No verifier round, no SFX, no render.
- User mid-build: "we need to do things in blender as well so don't waste credits here" -> stopped polishing; Blender look later.

## Verifier r1 (2026-11-17): user "run the verifier first", "use the video hub to check, no need to render"
Frames grabbed from the live page (scratchpad grabsrv.py on :8765 + window.renderOut in the browser pane), every 20th, grids out/bell/verify_r1/grid_1-5.jpg. Report: out/bell/verify_r1/REPORT.md (4 HIGH, 4 MED, 1 LOW; not shippable). Awaiting the user: fix now or move on to Blender.

## Verifier r2 + fixes (2026-11-17)
r2: 2 fixed / 5 partly / 2 not (out/bell/verify_r1/REPORT.md). Fixed every HIGH/MED left without a 3rd round (2-round cap); self-checked frames out/bell/verify_r3/check*.jpg. Open: door-hole goon only partly visible, f20 arm through the door, closing wide half floor. camcheck PASS; live bundle rebuilt.

## v2 take A (2026-11-17): PLAN_v2 approved ("Approved"), built scene by scene, live in VideoHub
v1 code backed up to backup/bell_v1_blockout_20261117/. Real refs noted in out/bell/realrefs/SOURCES.md (viewed, nothing downloaded).
- New world (set.ts + room3d.ts): saloon x -4..4 z 5..-16, 7 m, long bar + carved back bar (4 arched mirror bays, columns,
  cornice, antlers, register, bottles), towel rings, brass rail, spittoons, balcony + stairs, 2 oil chandeliers, poker/faro
  tables, piano, pot-belly stove, swing doors + a dusk street backdrop; a 3.2 m ARCHWAY (x -2..1.2) into the back hall
  (z -16..-19.8); the bathroom (x -4.6..-0.6, z -19.8..-23.2) behind a plank door with a split plank (washstand + crank box +
  polish tin, basin + pitcher, mirror, wall lamp, tin tub, privy bench, small window). Stool beside the door; he LEANS into
  the doorway for the lock / crank mime / wipe (never leaves it).
- Light: the engine "interior" preset overridden in plug.ts (SALOON: low warm key, violet shade) + point-light lamp pools;
  sunI 2.3 / hemiI .55 so the MeshStandard props read. nightin read purple, dropped.
- Gotchas: engine hideNear hides every mesh < 4.5 m radius within 1.2 m of the shot's lens path for the WHOLE shot -> walls +
  the door vanished (blue sky): all shells are named "bellKeep", the door "bellDoor" (KEEP_NEAR). A door opening into the
  lens path: open angle 2.6 rad (flat on the inside wall). A high lens on a seated card puts the 3D stool seat across his body.
- Take A = one shot 0-760 (TOTAL 760 for now), cast: sheriff, the five (walk to the archway 515-605), deputy, drunk,
  bartender, 2 patrons, 2 poker players, pianist (new outfits in people.ts).
- Camera reversals sheriff <-> five are swings; the three fastest are registered WHIPS (372, 484, 522). camcheck PASS.
  Frames: out/bell/v2A/ (grid_A4.jpg, A_keyframes.jpg, A_fix.jpg). No verifier round, no SFX, no render.

## v2 saloon pass 2 (2026-11-17, user: "download more textures, more props, a 2nd layer so the bar gains height, windows, open doors")
- 18 Poly Haven 1k CC0 sets (diff+nor) -> public/bell/tex/ph_<id>_*.jpg, registered in props3d NAMES ("v2 saloon"); leather_red_02
  had no 1k diffuse (skipped). New src/videos/bell/saloon.ts: MATS (a surface per room + canvas damask wallpaper + oriental rug),
  the upper gallery at GY 4.2 (3 sides, turned balusters, newels, fascia + dentils, columns on the right), a 17-step grand
  staircase up the right front, numbered doors upstairs (No. 2 ajar into a lit bedroom), upper windows, six-pane front windows +
  transom, outer doors swung open + batwings, curtains, a real street (boardwalk, porch roof, hitching rails, 5 false fronts
  with signs + lit windows, "THE LUCKY SPUR" sign - invented), pendant lamps, sconces, coat rack + hats, wall clock, rugs,
  kegs, beer tap tower, pictures, crates, piano moved front-left. A2a aerial rerouted under/in front of the back gallery.
- User mid-pass: same VO re-sent (identical md5 to public/bell/vo/bell_vo.mp3), "the video is not even complete", "99% of the
  scenes ... boring". Only take A exists (scene-by-scene). Waiting on direction.

## World pass w1 (2026-11-17, user: "video + characters feel unsaturated", "needs more natural lighting and the light within the bar", "fix the world first")
Carried over from the session that ran out of credits (v3 0-66 s was built; its lighting fix had cut the grade sat to .62 = grey cast).
- Colour: grade sat .62-.72 -> .90-.98 (cast reads again); world albedo sat 1.12 -> .78 (plug SALOON_WORLD) so the wood keeps its look.
- Natural light: room shells now CAST (set.ts shell), so the sun only enters through real openings. One world sun per room
  (story.ts SUN_AT -> ShotDef.sunW): saloon low through the front windows/doors (golden floor + faint shafts, volumetric .035),
  hall through a NEW right-wall window (z -19.45..-18.25) raking across the pat-down wall, bathroom through its back window.
  Glass / MeshBasic / chimneys never cast. lit [1.75,1.4,1.0] (hot amber), shade [.34,.29,.245] warm bounce, lift .075.
- Bar lights: lamp chimneys = glowing lampGlassM (props3d), brighter flames, glowBy [.5,.72]; all practicals x2.4, distance x.9
  (tight pools, warm dark between). Upstairs/bathroom windows: night blue -> sunset sky.
- Measured (6 frames): sat .46-.60 -> .51-.71, p10 .07-.09 -> .09-.12 (no crushed blacks).
- Sheet out/bell/BELL_WORLD_w1.jpg (top before, bottom after); stills out/bell/w1/. Live bundle rebuilt (VideoHub). No engine edit,
  no camera change (no camcheck needed), no verifier round, no render. Animations untouched (next, on the user's word).

## Prop detail pass w2 (2026-11-17, user: "the wanted list and all don't even have any detail ... fix those little details")
New src/videos/bell/paper.ts (canvas art, all text/names invented; "PECOS BANK" matches the sack):
- Wanted bills (512x720): aged rag paper (linen fibre, foxing, bottle ring, folds, burnt edges), torn alpha edges + a torn
  corner, nail holes with rust runs, wood-type WANTED, engraved cartoon portrait in a hatched oval (bandit / eye-patch /
  mustache / beard), name, $ + REWARD, readable small print, printer's line. Mesh = wavy sheet with a lifted corner.
  Posters: posterRob (bandit, $500), posterS1 ($200 McCoy), posterS2 (horse thief), posterH2 (rustler), posterH3 NOTICE
  (struck-through revolver, $5 FINE, full rule text).
- Pictures: painted mesa sunset + rider, mountain lake, buffalo prairie, a Victorian lady portrait; varnish + craquelure;
  frame() gains a gilt moulding (gilt=true), canvas 768 wide. Bathroom mirror: silvering, streaks, worn edges.
- Bottle label (Red Eye rye, maker line, back panel print), polish tin lid (ring text, boot), Roman-numeral clock dials
  (saloon + hall; the hall clock keeps its real hands), weathered street signs (text fitted to the board), a 1880s playing
  card for the pat-down, soft wiped polish smears on the rag (were hard star blots).
- Checks: tsc clean; flat sheet out/bell/BELL_PRINTS_w2_flat.png; in-scene stills out/bell/BELL_PROPS_w2.jpg; live rebuilt.
  Not built: the plan's "WASH ROOM 25c" sign. No verifier, no render.

## Prints w3 (2026-11-17, user: "why aren't you using the cartoon skill" -> "Real refs, keep warm")
Skill loaded (CORE, REPEAT_ISSUES, memories, LESSONS 0-9 read). CORE §6 "sets from real photos" -> prints rebuilt from real
1870s-80s refs (realrefs/SOURCES.md "Prints"): reward bills as letterpress broadsides (data-driven line stack, justified
description, pasted sepia photos only for known men: McCoy patch, Vance mustache; bank robber = no photo), the NOTICE as a
fire-arms ordinance (no icon), the 3 upstairs pictures as lithographs (trotter + sulky, steamboat race by moonlight,
buffalo hunt) with plate mark + title + publisher line; lady oil kept. User kept the warm shade (CORE says violet: their call).
Sheets: out/bell/BELL_PRINTS_w3_flat.png, out/bell/BELL_PROPS_w3.jpg. tsc clean, live rebuilt. No verifier, no render.

## Notes #116/#117 + old #98-#105 (2026-11-17): the opening 0-252 re-staged (ALL staging mine, for the user's verdict); live only, no render
Skill gate read in full (CORE, LESSONS, REPEAT_ISSUES, memories). Backups: backup/bell_*_pre116.ts.txt.
- Shot 1 (0-40, bathroom): a wider lens (fov 56, ~2.8 m) from the back wall, him beside the box (SH_L), box front + padlock clear
  (basin + pitcher moved to the towel cabinet). Real hardware in props3d crankBox: staple loop, hinged hasp (group "hasp"), padlock
  (group "padlock": shackle + "lockBody"). story.ts: HASP integrated (gravity, damping, restitution .3), lockHand / lockAt (his hand
  abs-pinned to the lock, hook 20, click 22 + kick, damped pendulum swing L 9 cm).
- Shot 2 (40-90, hall from the saloon through the archway): he walks out toward the lens and yanks the door shut behind him (door
  accelerates, slams 65, rattles); the picture left of the door (PIC, picAt) rattles, hops off its nail, falls, slaps face-down (86 kick);
  the lens pulls back (#117 "zooms out").
- Shot 20 (90-133): dissolve onto him centred at the shut door, talking to the room (oath hand, thumb at the door).
- Shot 3 (133-182): from the hall through the archway: the five laughing, the bar + gallery behind.
- Shot 4 (182-252): walk to the stool (168-186), plop on "so fat" (creak 190-218, button 192), the glass picked up off the barrel
  (234-252; the 3D barrel glass hides from 244). Lens kept at his eye line.
- Laughs: laughAct (the r10 rocking laugh the skill bans) replaced by ourLaugh (motion-study r4/r9, Harald ourLaugh) for the five + crowd.
- Engine bug found (NOT changed, needs the user's yes): toon.ts cowboy brim uses |elevK.m|, so a lens BELOW the eyes drops the front
  brim lip over the face (#105). Workaround here: lenses at/above eye level, near E 0.
- Checks: tsc clean; camcheck --to 260 PASS (judge: abs hands 0-29, brief takes 1/20); frames grabbed from the live page
  (out/bell/fix116/, sheets sheet_c.jpg, lock_crops.jpg). No verifier round, no render. #100 (whisky physics) left open.

## Notes #118-#121 + "the laugh scene" (2026-11-17, live only, no render; staging mine for the user's verdict)
- #120 shot 1 opens wide (fov 76) and zooms + pushes to the lock framing by 20. #118 he stands 0.2 m nearer the lens (SH_L z -21.5)
  so the box lid no longer cuts his hand.
- #119 at the door he turns to it, his hand pinned on the knob (story.ts knobAt/doorPull) drawn in front of his body, backs out
  pulling it (54-61), lets go, it slams (64), picture falls (68-92).
- #121 + the user's laugh note: 40-252 is ONE take (no dissolves): pull back after the slam, push onto him at his eye line, on
  "the whole bar" back through the archway over the heads onto the saloon: Hank + Doc at a barrel table, the Gambler + Shorty seated
  at the card table moved to CARD_T, the robber standing behind them (START changed: later shots still frame the old line); on
  "so fat" fly back in as he plops (the card pulled 0.35 m in front of the stool seat). Holster sprite no longer clipped (props3d).
- Legs in the floor = ENGINE bug: toon.ts standing branch lets the near foot project past the 1000-unit card bottom (cut flat).
  The Edison sit-branch lift ported to the standing branch was BLOCKED (engine edits need the user's yes). Asked the user.
- camcheck --to 260 PASS; frames out/bell/fix116/{sheet_e.jpg, feet3.jpg}.
- ENGINE (user: "Yes, fix the engine", 2026-11-17): src/engine/toon.ts bodyFront: the Edison seated foot-lift ported to the standing
  branch AND the walk/march branch (stand-in-place cards with no mode use the march branch at phase 0): a foot past the 1000-unit
  card bottom is lifted (half at the knee) instead of cut flat. engine_check: only feet changed (pud_120/960/1760 + turn sheet,
  worst 0.434 %, sheet out/engine/footlift_before_after.jpg); baseline NOT remade. Backup: backup/engine_toon_pre_footlift_20261117.ts.txt.

## Notes #100 #106-#115 #130-#145 (2026-11-17 evening, takeover after the credit cut-off): 0-862 re-staged, live only, NO render
The earlier session had written story.ts (new shot table 1/2/20/5/21/7) + the stage box (props3d crankBox show) and died on the set.ts
patch; this session applied that patch and wrote cast.ts 0-862 (backup: backup/bell_pre131/ + cast_pre_takeover.ts.txt). Staging mine.
- 1-2: lock as before; out round the washstand, his card squeezed through the gap (cast squeezeCards: canvas scale about the feet, no
  engine change), trailing hand on the knob (pin projected along the lens ray onto his card plane: lands ON the knob/lock/handle),
  lets go at 55 with the door ~27 deg open, slam 61, picture falls; oath; on "the whole bar" the lens turns round (133-158) onto a
  full saloon: Shorty + 2 at the poker table (POKER_CHAIRS), 2 drinking at DRINK_T, bartender, deputy, the five, drunk; lamp flicker.
- 20 (#137): new BANDIT outfit (not one of the five); lens ahead of them looking back, bandit runs at it and out past it, the sheriff
  flags and sits in the dust (207, puff, hat hop, sweat), push in.
- 5: wider (through the archway); SIT now pulls the card SIT_PULL to the lens (#138 "through his ass"); real 3D glass x2.2 at the
  mouth (SIP_MOUTH 314,388), free hand on the belly; orbit round his right side into his POV: his own arm card from the lower right,
  the picked man lit (two glowHalo + pool); sack slides 432-464 (fx3d), the five walk up to it and swear side by side (RING), aerial.
- 21 (#142): light interior (no violet), unlit velvet drum, spot 420 + beam .3, bell rises .26, soft vignette plane (set.ts S.vig).
- 7: shot opens pulling back from the match; clean hand rag (props3d ragClean; the stained one stays for memory 15); out squeezed,
  door follows his hand then shuts + bolts; visits from the back corner (~5.5 m), CRANK_AT at the handle, each cranks + shrugs.
- Checks: tsc clean; camcheck --to 862 PASS (judge: turn-around whip 135-146, stage EMPTY 516-674 = the box alone, back views on
  exits); frames read from the live page (browser pane, renderOut). No handstrip (needs a render), no verifier, no render.

## Notes #146-#163 (2026-11-17 late, live only, NO render; staging where the notes leave it open is mine, for the user's verdict)
Backup: backup/bell_pre146/*.ts.txt. New tools: scripts/livegrab.mjs (headless frame grabs of live/<name>.html through
chrome-headless-shell over CDP, no Remotion; `PRE=<js>` runs page setup first) + scripts/sheet.py (contact sheet).
- #147 shot 1: lens front-on to the box along the right wall, him beside it (SH_L [-1.62,-21.25]), box + hasp + padlock + his hand
  in one frame, eyes on the lock; the bathroom lantern moved off that line (z -20.45). #146: OUT1 goes straight at the doorway.
- #148 the turn-around whip 133-145 (was 133-158), WHIPS blur at 139. #149 the laugh holds to "so fat" (shot 2 -> 182); one
  block 6-9 m out: a standing front row across the view (Hank, Doc, Shorty, robber; barrel behind), the Gambler + poker + drink
  tables' sitters all on the FAR side facing the lens. Bug fixed: the Gambler's `seat` assignment had been swallowed by a comment.
- #150 the street: light "golden" with its own STREET preset (no sun disc, glow .12, no haze, warmer shade), a whole town
  (saloon.ts: false-front rows both sides to x +-62, boardwalks, porches, livery + depot closing the ends, painted mesas, ruts,
  telegraph poles, troughs, rails, barrels, crates, a wagon); one truck backward ahead of the chase, front 3/4. #151: the dust sit
  = splayed legs out front (splay .65, seat .32), hands planted, pained + panting, sweat drops flying; 4 spectators on the far
  boardwalk follow the chase then laugh (one points).
- #152 the sip: the hand at the jaw's side, the glass leaning in (rim at the mouth); whisky = the glass's inside section cut by a
  world-level surface at the volume-preserving height (set.ts whisky(): can never leave the glass); drawn ink outline + streak.
- #153 the picked man gets a warm OUTLINE round his silhouette (cast outlineCards), no halo/pool. #154 POV hand redrawn: thumb
  cocked beside the index, curled fingers down the edge (the first redraw read as a middle finger). #155 sack: lighter burlap,
  stencilled PECOS BANK + $, brass seal tag. #156 Shorty stands in the front row (no hidden walk).
- #157 the stage is black through the dissolve in (set.ts stgCover), the spotlight bangs on at 516. #158 red velvet curtains in
  folds + gold fringe, dust motes in the beam. #159 the lid rattles twice then bursts open with overshoot + bounce (box hops);
  the bell: a real hand-bell profile, bigger, gold (its lathe was inside out: profile now bottom-up, the ink hull no longer shows).
- #160 he walks in after the match, wipes the WHOLE box (lid, then front) with his near hand + a real 3D cloth (set.ts handRag).
  #161/#162: out through the wide-open door (leaf flat by the wall, squeeze window .75), seen from INSIDE behind the box: he tips
  his hat to it from the doorway, pulls the door shut, the bolt shoots (SHUT 756). #163: shots 71-74 share ONE orbit (CRANK_ORBIT)
  round the crank: one cowboy each (24 f), his near hand on the knob riding its circle (story knobW), the other on the lid, eager
  -> listening -> sour; the engine's 7 f dissolves blend each into the next (user-asked dissolve inside one place).
- Checks: tsc clean; camcheck --to 862 PASS (judge: the whip 135-136, stage EMPTY = the box alone); frames read from the live page
  (out/bell/n147/*.jpg). No handstrip (needs a render), no verifier, no render.
- 862+ NOT touched: re-plan drafted in out/bell/PLAN_v4.md (#164 #165 #167 #168 #169), all mine, awaiting the user's yes. #166 on
  hold (Blender).

## Notes #170-#180 (2026-11-17 night, 0-862, live only, NO render). Backup: backup/bell_pre170/*.ts.txt
- #170/#175 START spread in depth (Hank at the bar, Doc by the barrel, Gambler dealing, Shorty eating by the pillar, robber over the
  Gambler's shoulder); laugh look at [-0.2,1,-10.2] fov 54; gather timed by distance (run when > 1.7 m/s), robber round the card
  table's other side, RING spots of Shorty + robber swapped (camcheck OVERLAP).
- #171 shot 2 -> 20 dissolve at 170. #172 street = light "day" (plug STREET_DAY, sunW [0.6,1,-0.5]); new 20 path: ground lens back up the
  street, crane as the robber passes, drop front 3/4 on the plop. #173 sheriff run 3.4 m/s (was 5.3); drops onto STREET_CRATE
  (saloon.ts, behind him) in chair-sit (the splay frog-sit hid the legs under the fat belly). #174 dazed pants -> annoyed slump + sigh.
- #176 the line = the archway wall top edge: aerial lens kept 0.6 m off z -16. #177 no black cover: spot .45 under the dissolve, bang 516,
  aerial keeps rising. #178 shot 21 orbits to the handle side 588-632. #179 sheriff pull .55 while wiping (in front of the washstand).
  #180 visitors cheat .68 to the lens; bathroom lamp 1.6 off the wall; bathroom css contrast 1.07.
- camcheck --to 862 PASS; frames out/bell/n170, n170b. All 11 notes marked fixed.

## PLAN_v4 built (2026-11-17 late): 862-end re-scened, live only, NO render (notes #164 #165 #167 #168 #169; #166 now in three.js)
User: "carry on from where it's left out and finish the video, then run verifier using the preview without render"; for THIS short
keep three.js polish (textures, buildings, props) at good quality, because Blender makes things too realistic (BLENDER_LIST.md
is parked for this short). Backup: backup/bell_pre_v4/*.ts.txt. Staging is mine (PLAN_v4 + the fixes below), for the user's verdict.
- R1 (10): lens at the hall's far right end (the hall is 3.8 m deep): Doc, the Gambler, Shorty come out of the bathroom, walk up
  the hall toward us, square up to the wall and SLAP it (dust puff); the deputy frisks Hank from behind (pockets fly at the lens),
  steps over to Doc; the robber goes in last; crane up to the sheriff sipping. SLOT respaced 0.8 m (x 2.7/1.9/1.1/0.3, robber 3.45).
- R2-R3 (11, #168): floor lens on the archway side looking UP, crane to his level: the rail stays at his belt; he points at the
  hall, waves the bottle over the rail; it slips (1083) and falls under solved gravity (~9.4 m/s2) onto the drinking table on
  "junk" (1112); the lens rides it down at fov 38-42; shards + whisky splash; the two drinkers jump, then laugh.
- R4 (12-13, #165): the bored line leaning on the wall from inside the hall (the archway jamb blocked the old lens), the clock jumps
  an hour; Hank sneaks past the snoring sheriff to the door. The crack is REAL geometry now (room3d.ts plankDoor: a ragged tapered
  3.4 cm split, raw pale torn faces; the Z-brace flipped so it crosses below the crack); lens 14 cm from the door at x -1.185, fov
  62; the robber whole, 3.1 m back (GOON_AT), jerking his fist. The old black oval mask is gone.
- R5-R7 (14, one take; 19 merged in): the shot into the ceiling, the robber bursts out and runs to the far end; the truck along the
  raised palms at 2.6 m (head + arm + black palm in frame); the four shuffle away; the one whip (1491) onto the sheriff aiming
  (gun in frame, robber behind): the peak threat before "You see".
- R8 (15, #166): the sheriff at the washstand dips the clean cloth rag (set.ts handRag) into the open tin; it comes up black-soaked
  (fx3d ragBlack); in close on the JET BLACK BOOT POLISH lid.
- R9 (16-17): from the hall through the wide-open doorway (faces to us, was all back views): Hank grabs + cranks, palm black; the
  robber edges up, hand hovers trembling, recoils, jerks his fist (the crack picture from inside).
- R10 (18): cuffs (card) on his clean hands, his hat pops + the notes burst; the deputy shoves him to the seated sheriff, who
  collars him, sips, a finger to his dry brow; the fly-out through the batwings.
- Checks: tsc clean; camcheck --from 858 PASS (JUDGE: the bottle ride 1102-1111, the whip 1488-1495, EMPTY = the bottle fall +
  the tin insert, BACK = the wall frisk + the peek). Frames: out/bell/v4grid_1-4.jpg (every 6th frame). Verifier round 1 running.
- Verifier (Opus HIGH) round 1: not shippable, 5 HIGH + 5 MED. Fixed: R1 lens back + moving (it started inside the hall's crate
  stack at x 3.9-4.6), men squared to the wall, deputy frisks from behind; R2 arc during the yell (the drunk stays behind the rail:
  #168 was the clipping balusters); R7 pans down the gun line onto the robber (CORE pointing-prop rule); R9 from the right half of
  the doorway at CRANK_M / HOVER_AT so the hand on the knob reads (pinOne: the robber's hand 5-12 cm off it); slots respaced
  (Shorty stood inside the sheriff's barrel at x .38): 3.05/2.35/1.65/0.95, robber 4.05; Shorty is the peeker (nearest the door,
  a 1 m/s sneak); heavier plaster dust; R8 framing.
- Round 2: not shippable, 1 HIGH (fly-out never left the saloon) + 4 MED. Fixed: fly-out from 1944, at the batwings ~1972 (their
  kick moved there), the street by 1978; the deputy cuffs from the robber's right; light plank dust on the slaps + grey rising
  soot (the dark puffs read as black discs); palms further out; Hank steps 0.6 m away; real moves in the R2 and R9 holds; R7
  recentred on the robber. LOW left: the drinkers sit half behind their table at the smash (1110-1122).
- 2-round verifier limit reached (CORE). After it: tsc clean, camcheck 0-1985 PASS, my own frame checks (out/bell/v4f, v4g).
  Not done: handstrip / render_qa / camspeed (they need a render; none was asked for).

## User's cut-off-session words applied (2026-11-17 night; found in transcript 1e4941e0, 16:07 UTC, missed by the PLAN_v4 build)
User: "R1 make the deputy goon them like reach his hand towards them and then the goon effect on the cowboys but with the hand of
the deputy - it will be funny. R2 no, camera moves to him quickly to his floor level. R3 yes but should be from the previous camera
continuum. R4 the camera shows the deputy walking up to the door and trying to look inside but the deputy dissolves for the camera
to look from the crack and shows him gooning." + now: "I want the gooning guy to goon through the crack".
- R1: the deputy at the man's side (3/4 to us) reaches for his hip and pumps there (pinOne + goon smear); Hank (866-916) then Doc
  (952-990, after he has slapped the wall; the deputy walks round in front of him) turn their faces half to us, eyes wide, jolting
  in time. Old frisk gone.
- R2: no low look-up: the lens rises fast (984-999) to the gallery floor level and looks level at him; the arc + bottle ride on.
- R4: Shorty no longer peeks. The deputy stands by the stool, sneaks to the door (1150-1196) and leans in to the crack; ONE move
  (DOOR_PATH shared by shots 12 + 13) goes over his shoulder and on into the crack: he fades out in the 7 f dissolve (13 draws no
  deputy), the lens eases to a stop 14 cm off the door (a Catmull overshoot had taken it through the door at ~1240).
- The goon (crack + R9 memory): fist pumping in front of his crotch with a stronger smear, head back, body bobbing (goonOp).
- R5: the deputy jumps back off the door at the shot (1278-1284), before the robber bursts out of it.
- camcheck 0-1985 PASS. Frames out/bell/v5a, v5b. No render. No verifier round (2-round limit was used).
- Verifier round 3 (user asked for one more): "Shippable as a live preview: yes"; 3 MED + 3 LOW. Fixed: hands-up palms higher + out
  (A h [-1.0, -0.86]), staggered 3 f apart (Shorty up by 1350), darker soot rising off each black palm; R10 lens left + a push onto
  the hat as the notes burst, the deputy beside the robber (face clear), bigger cuffs; the fly-out goes up over the saloon's
  heads (y 3.2-3.3) after the archway, through the middle of the front doorway (x 0, y 2.1) and back out to the street, ending on
  THE LUCKY SPUR's facade + batwings. Left: a seated poker player's hat passes under the lens for ~3 f of the fly-over (1962-1965),
  the R2 hold (1002-1080) is a slow arc, not a big move. camcheck 0-1985 PASS. Frames out/bell/v5c, v5d. No render.

## Notes #181-#194 (2026-11-18 night, 16.6 s bug + 29 s-end re-staged, live only, NO render). Backup: backup/bell_pre181/*.ts.txt
User: "plenty of errors from 35 to the end, majority of which you planned". Staging where the notes leave it open is mine.
- #181 the sweeping line = the gallery floor over the archway (z -16..-14.4, y 3.95-4.2): the aerial lens rose up through it. Now
  forward to z -13.9 under 3.7 m, then up.
- Line re-laid (#187 #188): SLOT Hank .8, Doc 1.6, ROBBER 2.4 (middle), Gambler 3.2, Shorty 4.0 (0.8 m: raised hands never reach a
  neighbour's head); AWAY = where the four back off to.
- 10-13 share ONE_PATH (dissolves on identical poses = one move): the deputy's goon pat from the man's RIGHT (Hank 866-930, Doc
  978-1004; Hank goon face + hearts), Doc out on 862, the Gambler (third) on 962, Shorty 1030 unseen, robber in 1046; the turn out
  goes the SHORT way (through -x; the long way was a 220 deg snap), fly out under the archway, up in front of the gallery to the
  drunk; whip back on "The last cowboy" to the sheriff: yawn + stretch, doze, snot bubble (cast.ts faceAt = the pulled-card
  homothety); across to the crack; deputy waits at DEPUTY_AT (4.3, -18.9).
- 14 low hero angle: wake (bubble pops 1258), shot SHOT_F 1268 (muzzle, plaster chunks, dust), robber BURST 1271 dashes to the
  middle, push on "Hands up". 22 (whip) worm's-eye on the line: black pairs 1324+5i (HUPV straight up), the clean pair 1383 (HUPR
  above the hat brim) + sparkles, medium push on them, tilt to his face, the four back off. 23 (whip) the sheriff's POV: povGun
  (nickel Colt card, hammer cocks 1500), dolly in.
- 15->16 whip cut (#190). 16 Hank's reach = world-target lerp hip->knob 1638-1649 (#191). 17 lens inside the doorway then in past the
  leaf (#192); the goon at GOON_M (#193 goonOp = engine "goon" face + standing Tesla lap arm, smear 1).
- 18 hall: the deputy (robber's left) cuffs: real 3D cuffs (office.ts buildCuffs/poseCuffs: C-bracelets whose arm snaps shut on
  CUFF_L/CUFF_R, 7-link verlet chain re-integrated from the take start every frame); robber hands pinned to wristsAt(). 19 (whip)
  the sheriff's OFFICE (office.ts, x 27..33 z -43.5..-37: plank room, window + painted street, cell with bars + hinged barred door
  cellDoorAt + key, cot, desk, gun rack, posters, lamps; SUN_AT office): shove, slam 1906 (bounce), key 1908-1916, clean hands on
  the bars, swing to the sheriff only on "without", sip + dry glint. The old fly-out ending is gone.
- Checks: tsc clean; camcheck 0-1985 PASS; frames out/bell/n182*, n182b-e. Not done: verifier, handstrip/render_qa (need a render).
- Engine untouched. Note: ArmPose.size does not scale the "hup" palm (engine toon.ts drawHold) - bigger palms would be an engine change.

## The chase sit-down (2026-11-18, user: "he snaps from standing to sitting"; "24-25 fps motion frame by frame, smoothly")
- The run eases to a stop at 214 (chaseSheriff); 206-214 the run hands over to slowing march steps whose phase reaches the next
  both-feet-down point exactly on 214 (the engine's run swing foot always lifts, and gait keeps >= 30 % stride); 214-222 he
  stands bent over his thighs panting (engine chair-sit at chair 0 / seat 1.08 = the fat build's standing legs); 222-231 he drops
  onto the crate under gravity (seat, chair, the lens pull .45 and the step back all on d = lin^2); LAND 231: bounce, dust, hat
  hop, the kick, the street laughs. Facing turns from the run to the lens over 210-226. Every frame checked (out/bell/sit*, 202-240).

## Notes #195-#211 (2026-11-18, live only, NO render). Built by the cut-off session a9acb40f; #209 finished after the cut-off
- #209: pinBoth sorted the two hands by screen x, so the crank hand swapped arms each time it passed the lid hand (the twitch). New `h1Right` arg pins the crank to the right arm; both hands ease off over 1686-1694 (was a 1-frame snap at 1690). Grab sheet out/bell/r209b.jpg.
- camcheck: 2 flags left, both on cut frames: TELEPORT deputy 1546 (cut 23->15 memory), OVERLAP gambler+deputy 1483 (1 f before the 1484 whip). Not fixed.
- All 17 notes marked fixed in VideoHub; replies for notes other than #209 were written from the cut-off session's plan messages, not re-checked frame by frame.

## Notes #212-#225 (2026-11-18 night, live only, NO render; 3 Opus HIGH verifier rounds on the user's request). Backup: backup/bell_pre212/*.ts.txt
- Staging marked "mine" in the VideoHub replies: #217 wait (low 3/4 yawn -> crane to the clock -> crack), #218 the sheriff gets up and steps out to AIM_AT [0.5,-18.3] and stays there, #220 rag-dip camera, #223 robber-at-box camera, #224/#225 walk-out + office.
- Causes found: #213 = the sheriff's REAL card shadow on the crate (his card is pulled toward the lens) -> plug.ts STREET_DAY actorShadow false; #222 = the far hand crossing to the lid + the abs-arm elbow flipping (use `natural: true` on a cranking pin); #212 = fx3d bills bursting from the hat (off).
- Memory look (plug memAt) off for all memory shots (#221). Hank + Doc AWAY moved left, the Gambler + Shorty off the arrest lens.
- Verifier r1 not shippable, r2 not shippable, r3 shippable (MED crane framing + door frames then fixed). camcheck PASS.
- Open LOW: tag "1" touches the right edge in the POV; the robber's brim grazes the edge f1764-1782. Grab tool: one livegrab call across far-apart ranges throws a hat NaN (grab ranges separately).
- Scratch helper: out/bell/proj.mts (screen x / distance of world points for a shot's lens; `npx tsx out/bell/proj.mts <frames> '<json pts>' <shotId>`).

## Notes #226-#234 (2026-11-18 late, live only, NO render; 1 Opus HIGH verifier round). Backup: backup/bell_pre226/*.ts.txt
- GOTCHA: no esbuild watcher was running, so out/live/bell.js stayed stale and grabs showed old code. After every edit: `node scripts/live.mjs bell` (or run it with --watch).
- #226 lock hand: his card pull .32 (in front of the box face, which hid the hand) + natural elbows; pull eases out 26-40.
- #227 street sit: he shuffles two steps back (march phase run backward, 214-230), then the drop moves only the hips HB .3 m onto the crate; LAND 239, PLOP 230, kick 239.
- #228 shot 10 knots 928/976 re-aimed (look x .98, fov 58/56). #231 shot 22 fov 62/61. #232 shot 23 lens z -16.4..-16.8 (was -16.0: the hall/saloon wall's edge swept the frame).
- #229 the drunk smashes the bottle on the gallery handrail (story RAIL_HIT [2.25, 5.2, -8.85]); star, spray and 3D shards at the rail; no dazed head hit.
- #230 P.CLOCK -> [0.02, 1.93, -19.72] (over the dozing sheriff). It now sits by the sheriff's hat in shot 23 (1496-1520).
- #233 shot 15 (mine): high front-right of the tin, sinks with the rag on the dip, rises with it, pulls back to his grin.
- #234 office walk re-staged: robber marched in sideways from the right ([29.45,-40.8] -> door -> [28.55,-42.05]), deputy behind him at z -41.05, reaching with his left; then the door/key as before.
- camcheck PASS (EDGE doc 1327-1367 in the wider shot 22).
- Verifier r1 follow-ups: #227 sits facing the lens' side (legs in front of the crate), noBlob in the street; #233 tin lid moved to his side (it stood in front of the tin), tin x1.4 in the insert, dip point +0.07, lens higher looking down; #230 shot 23 lens +0.3 x (hat clear of the clock); #229 open hand clears the rail; #234 robber in true profile while marched, shot 19 lens x 29.2-29.3.
- User: "legs inside the floor, body parts inside things, wrong hand grabbing" -> Opus sweep (out/bell/sweep/, 14 finds). Fixed: sheriff pin() always natural elbows; pinNear() (cast.ts) = the arm on the point's side, natural, other at rest: crank visits (one hand on the knob), deputy slam/key; seated sheriff's free hand SEAT_L = BELLY.l (THIGH_L stuck out into the Gambler); Doc's way out via [-0.75,-18.15] (in front of the stool); PAT_D [1.25,-18.45], DOC_AT [0.68,-18.75]; AIM_AT [0.2,-18.2] (off the spittoon); CRANK_M [-1.58,-21.38]. CRANK_AT kept (moving it hid the box behind the man).
- Not changed (deliberate or LOW): robber's goon hand at 1216-1256 and hover 1748-1786 (scripted never-touches), line-up overlaps 1330-1385, drunk's hand vs balusters.
