# LIVE RULES: read this whole file before planning, after CORE.md. Every line here is a rule you follow.
Only where CORE.md says something different does CORE.md win (the user reversed these: §0 "storyboard is a draft"
— the user's storyboard is the spec; §2 whips; §3 cInf ~20).

# Lessons from every build (Churchill, sniper, Egypt cat, Cat Army r1-r15)

Final rules only: where a later round overrode an earlier one, the later rule is written here. Sources:
`out/catarmy/LOG.md` + its round PLAN/REPORT files, `out/egyptcat/v3/LOG.md`, the cartoon-short memories.
Cat Army r15 is the approved result (2026-11-04); the motion study (§4b) was added to its engine on 2026-11-05. Read this whole file before planning a new short.
Change history and open items for improving this skill: the last entry of
`.\out\catarmy\LOG.md` ("Wrap-up + skill consolidation").

## 0. Process (what wasted the most rounds)
- Watch ALL 20 reference videos at 30 fps for the area you are building, and write measured numbers. Don't rely on report files or on one matched ref.
  Refs 01/06 = Segment Zero; 02-05, 07-17 = rickclip3000; ref 13 = the railroad video (walks + flights). Refs 18-20 (added 2026-11-09) look like rickclip3000; notes in `cartoon-voice/refs-18-20-analysis.md`.
- Shot plan first (format: `out/catarmy/r9/PLAN_r9.md`, a table of frames / words / shot / move / staging), then the
  cast sheet + sequence sheet (one engine still per shot), approved by the user BEFORE animating.
- A user storyboard is a draft to improve on, not a spec. Add nothing the user did not ask for ("nothing on your own").
- Judge playback, not stills. Still-sheet verifiers missed z-fight flicker, sliding walkers, shimmering crowds and
  empty mid-move frames. Before delivery: every-5th-frame grids of the WHOLE video → Opus HIGH audit (never max).
- Free checks before any verifier: tsc, `bench_render --quick` + `audit_frames`, hue shares (yellow ≤18 %,
  blue ≥25 %, luma spread ≥0.20), ground-band flicker metric (2nd difference of the per-frame ground mean, spikes > ~8),
  a per-frame card-overlap/spawn check, `short_qa`/`render_qa`. Sound exists before any preview is shown.
- Render 2K in 300-frame chunks (`out/catarmy/r12/render_chunks.sh`, concurrency 2, fresh browser per chunk, concat
  `-c copy`, check the last chunk reaches the last frame). A full-length render leaks ~35 MB RAM per frame.
- Re-render only changed chunks when a fix touches a frame range.

## 1. Hook
- First 3 s: 1-3 named characters, knee- or waist-up, ONE readable action, the camera already moving. A crowd of
  identical soldiers with no subject failed (r5). Crowds go blurred behind or are seen from high up.
- Give the hook a place (r7: the hand-off inside the king's pavilion), then move the lens to the reaction (the
  laughers), which gets its own move. Reactors' hands are empty.

## 2. Takes and camera
- One continuous camera move per scene. Join its beats with flights, crane swoops or whip pans (~9 f of blur). Use
  8 f dissolves only between places or times. The user reads a dissolve inside one place as a cut.
- Still change the picture every ~1.5-2 s INSIDE the move (reveal, new subject, new depth). Use at least one aerial
  (35-70° down) and one ground-level lens (0.2-0.5 m up) per story beat, so the world reads as 3D. Never only push in.
- **Flights** (ref 13, story.ts `fly()` + `ZoomBlurEffect`): the destination is visible small on the horizon from the
  first frame (aerial behind the subject, not top-down). One dolly with a late speed peak and streaks only inside
  the fly window, then a hard brake. Land level and front-on on the subject, holding ~10 f. Never chain 18-f keys
  (the speed dips).
- A hero aerial (the 20,000) has a low lens (~10 m) and a ~30 f drift so the bodies read. The hero beat holds the
  longest. Hold a character's beat until its sentence ends.
- Mid-move traps: an orbit over empty ground (use a whip), a fly that converges early into a wall (add a high
  key), a lens right above a roof, a far look point that passes the lens (a 180° whip in 3 f; aim far looks ~10 m
  out on the same line, ≤90° turn per glide, a whip for anything more), glides between far-apart keys that fly
  through props (cut within the place).
- Gates and buildings: never a low lens under a lintel, never looking straight down on one. Brake ~8 m outside the
  mouth with the lintel above frame. Tall props (obelisks) are whole or fully out of frame. Check bastions and
  towers on the sight line before picking an end framing.
- Following a runner: the whole body stays in frame, he never passes the lens, and the pull-back stays on the same side.
- Projectiles (ref 15): shooter whole at full draw → lens takes off on the loose, rides beside (~40 f, slow enough
  to follow) → whip above/behind so it points up-frame at the target → brake → hit at the END of the clause that
  names it → move on.
- Two-point perspective: level lens + vertical lens shift; real tilt only past 35°. A pitched lookAt makes walls
  converge while the upright cards don't.

## 3. Framing and staging
- Default wider. Characters fill about half the frame height. Every shot shows the place and the subject of its
  line. A face fills the frame only for a beat.
- Heads sit 35-45 % from the top (world.ts `FRAME_UP`). Centre a lying hero on his head-to-hips span.
- Groups are ONE element: frame a crowd whole, ~8 m out, slightly high. Never push in until faces spill off the edges.
- Spacing: a hand-off pair stands ~1 m apart with the object in the gap. Laughers ~1.2 m apart, ≥0.3 head between
  heads, staggered in depth. Nobody stands in the gap of a two-shot.
- Dialogue = 3/4 two-shot, speaker facing the lens, background cInf ~20.
- Stage 35-65° off the front axis so people turn 3/4 to each other and sets recede. Frontal rows read flat.
- Scene check on every take: no frame without a subject, no foreground block (merlon domes, palms, awning poles, bows,
  crates within ~2 m of the lens: cull, decided once per shot from the whole camera path), no subject behind the camera.
- Explanation section ("You see,"): the line before it is the peak threat shown big. Explain inside the story world
  with existing characters and places, 3-8 s per shot, one everyday object for the analogy (no diagrams or anatomy
  cutaways). Return to the story within ~8 s.

## 4. Characters
- Builds follow `references/reports/characters.md` 2.1: adults 3.5 heads (torso 1.1, legs 1.4, torso width 0.8 W).
  Bodies are slim pills or narrow tunics no wider than the head. Never bell robes, curly sideburns or full beards.
  Faces cream (~.93).
- Limbs are plain ink sticks with dot hands, never cloth-coloured. Raised arms ≥6.4 u wide (thinner read as strings).
  Never ring hand dots in white (googly eyes).
- Hands on objects: arms `front: true`, grips just outside the prop's flanks. No separate hand-dot cards (they
  float). Shorten `ArmPose.len` so elbows don't fold behind. A pointing arm stays on its own side, never across a
  neighbour's head.
- Held props sit at the chest (both hands) or beside the head on a natural arm. Never 2 heads up on stretched arms.
- Props drawn big (spear 1.4× body) and inside the 600-wide card canvas (bows and tails got clipped at the edges).
  Keep a roll pivot on the grip point.
- Cards are parallel to the image plane (no per-card yaw → neighbours slice through each other). Stand them on the
  floor top (`FLOOR_T`/`FLOOR_S`), never sunk into slabs. `put()` gives a world heading (`dir`) and turns the drawing
  with the lens every frame (§4b); a forced `facing` still switches to the back view below cos -0.4. From behind,
  heads show hair or cloth, never a black disc.
- Eyes: white balls with an ink rim and a darting pupil, lids as skin. Mouths open with a teeth band + tongue. Faces
  match the beat (no grins on attackers). Lip sync with `sayAt()`, only on the speaker's own quoted words.
- Acting (user taste beats refs): keep blink + hat follow-through. Accent head pop + tilt follow-through + a body take
  on every expression swap, talking head bob, `spring()` follow-through, `backOut()` overshoot on reaches/lifts,
  anticipation dip before a lift. Startle: 3 f, 22 % overshoot, 7 f settle. Laugh (ref 07): held in, then a burst,
  bodies rock 13-17°, one doubles over, starts staggered 2-5 f.
- Walks (ref 13): front or 3/4 toward a lens backing away at his speed. Knees bend, swing foot kicks up behind, feet
  cross a little, body rocks ±3.5° and bobs ~4 %, head lags 2 f (toon.ts `bodyFront`, phase from `CYCLE_M`).
  Character turns rotate over 5-7 f (continuous `facing`), never a 1-frame mirror pop. No side-view runs (they read as weird):
  urgency = a march stride + camera move.
- Every moving card has a step cycle driven by distance (phase = metres / 1.12). A static pose translated across
  the ground reads as sliding (shoves, drags).
- Nobody spawns or teleports: place everyone before the take starts, walk them in from off-frame or from behind
  something, and interpolate any position change over 10-12 f with steps.
- Background crowds past ~14 m are frozen (no blink or breath); they shimmer otherwise. Foreground groups react
  staggered 2-5 f.
- Seated (ref 04): the card on the seat's front edge, long shins, knees together, no footstool. Kneelers (Egyptian
  adoration): in profile, shins flat, thigh wrap (no floor-length kilt), arms raised to eye level, bow 6-18°.
  Prone: in profile, torso ×0.7, boots up, elbow planted; never head-on (reads as a bust).

## 4b. Motion study (rounds 2-12e, 2026-11-05; in the `catarmy` engine since then)
Built on the `MotionTest` copy (`src/videos/motion`), every round approved by the user; full measurements and the
why of each rule: `out/motion/MOTION_STUDY.md`. Only refs 04 / 07 / 13 for acting and walks (r11 used others and was
rejected as "hallucinated").
- Talking (r2-r4): visemes held 2-4 f (`visemeAt`, `speech: [a, b, offset]`), shut between words; the head dips ~4 %
  on the line start then rises; a 2 f accent before stressed words, brows up on stressed vowels; listeners nod at the
  speaker's phrase ends (`listen`). Talking heads keep a rigid outline: the FACE moves on the head (`pitch`), the jaw
  fills out on wide mouths. Near cards (< 9 m) use fine canvas keys (coarse ones stair-stepped slow drifts).
- Laughs (r4, r9): held in, then the pop; after it they never freeze (`laughMicro`: a "ha" every 5-6 f, sway ~24 f,
  tilt drift ~11 f, the hat lifts on each ha).
- Shading (r5-r6): heads drawn 3/4 (`HX` 1.17), broad two-tone body split, limbs navy tubes (`LIMB`), hands shaded
  balls, rim light inside the ink when backlit. Resting hands sit on the hips, arms bowed (r8).
- Robes and tunics too (Harald 2026-11-06, user: "you forgot the highlights the characters should have"): the `dress`
  branch of `bodyFront` still painted a flat `gradFill`, so robed casts had no two-tone split or lit-edge strip. Draw
  `dp` (and the `under` tunic) with `p.crescent(..., SH_BODY_C, lightH, 0.8 T.a, 0.1 T.a, 0.2 T.a, pale strip)` like
  the torsos, in `bodySide` too (with `light`); check the cast sheet for the strip before building a world.
- Walk arms (r10, r12): arms follow cos of the leg phase with a ~2 f trail (a sine put them a quarter cycle late).
  Side-on: shoulders at the torso middle, a two-bone pendulum (elbow flexes on the back swing), the near arm stays in
  front of the torso and the far one behind for the whole cycle (no layer swap mid-swing).
- Camera round a character (r12b-r12e, refs 05 / 10 / 13 / 14 / 17): the drawing turns with the lens EVERY frame and
  every part is in phase with it. ONE angle `turn` (deg) drives all of it: each part sits at a longitude on a ball /
  cylinder, screen x = R sin(turn + lon). The head outline never changes; face and hairline (`backHair`) sit on one
  ball and never overlap; buttons narrow and leave round the edge at profile; legs, feet (splay 60 deg front-on,
  ~12 deg turned) and akimbo arms stand on the body frame (the far elbow tucks behind, the near arm fades in front by
  its depth); hats turn as rigid volumes (top-hat bow on the band). Walker heads use a - 36 sin^2 a (a 3/4 face
  side-on, never a hold). No per-part clamps, holds or sign flips: they read as "not the same phase as the camera".
- Lens height (`elDeg`, r12c-r12e): world.ts leans the card back above 25 deg; toon.ts `elevK` matches it (body below
  the head x k = cos E / cos(E - lean), circles show minor r x m, face + hairline drop on the ball), so a crane ends on
  the hat's round top. Straight overhead has no reference: it is our own design.
- Benchmark for any turn / orbit change: a standing 360 with a crane over the back and a walking 360 (the r12c shots 47
  and 48 in `src/videos/motion/story.ts`), stills every 6 f + `render_qa`.
- A `//` comment inside a one-line object literal silently drops every key after it (tsc can't see optional keys go).

## 5. World, colour, light
- Build sets from real reference photos (Luxor/Edfu pylons, Buhen walls, Nebamun pools, Gayer-Anderson cat for
  Bastet). No world emptier than the template town. Never bare cubes: textured battlements, plinths, lime drips,
  cracks, set-back fronts with jambs and sills, pebbles.
- Boxes seen from below need bottom faces (otherwise stray ink lines). Merlon tops: check the `thetaStart` sign.
  Never two top faces at the same height (z-fight flicker): offset by ≥6 cm.
- Colour hierarchy 60-30-10: background muted (slate teal + cream, tone-on-tone), characters saturated, one accent
  (the cat, the crown). Never saturated red sets behind red soldiers.
- Hue shares: refs ~13 % yellow / 30 % blue. Desert ground terracotta/rose (never lemon), limestone neutral, green
  fields + blue water to break the yellow. Golden sky needs blue-violet on top, or the frame goes peach/pink.
- Sun: 3/4 key (never flat front light), el ~30 for daytime golden (el 14 behind a 10 m wall turns the field
  mauve; el 6-11 paints the sand magenta with long shadows). In narrow streets, sun high and ~30° off the axis
  (house shadows + sun strips read as asphalt with lane dashes).
- Shade violet-blue, never muddy brown or grey. Contact pools light, not saturated blue. Cards cast no shadows onto
  other cards (`receiveShadow false`).
- Texture / glow / cinematic light: see SKILL.md "Texture / glow / cinematic-light pass" (r15).
- Mixed signals to avoid: a red ring mark reads as a lifebuoy, a speech bubble isn't how the refs talk (text only on
  in-world signs), laugh dashes in the sky read as speed lines, a dust puff over a face hides the beat.

## 6. Sound and subtitles
- The user brings the music. SFX bus peaks -19 dBFS, voice -15.3 LUFS, no music bed (`audio/catarmy_sound.py`).
- Subtitles only when asked, only on wides, never over a body (`NO_SUBS` / frame windows in captions.ts), ~80 px
  at 1080. Lock picture timing before the sound. Any timing change means re-timing the sound.

## 7. Content
- Real violence is OK at cartoon level (mob beating, X eyes, dust; arrows, whips). No gore.
- Drawn 2D animals beat free 3D models (the user rejected the poly.pizza cats).

## 8. Weinsberg r5 (user notes on r4, 2026-11-06)
- A pointing prop (a blade, a finger) stays in frame: open a little wider with room on the pointing side (`sx`), then
  pan WITH the prop down its line onto what it points at, timed to its swing.
- A threatened crowd is ONE block (10-15 people) with the threat beside it (guards' swords on them), framed whole.
  Two rows either side of an aisle split the eye.
- A card prop touching a 3D object (a blade on a grindstone) reads as "going through": make the prop 3D (`props3d.ts`
  Sword3D) and draw the hands onto it from world points (`ArmPose.abs` via `toCard`). Wheels really turn. Sparks are
  short streaks thrown along the rim's motion under gravity, never a flashing star card. Copy the user's reference
  composition for such a beat (seated, the whole wheel, the blade over its top), not an extreme close-up.
- Name the subject on its word: "thousands of soldiers" = the lens over the crowd of soldiers on that word.
- Keep the lens on ONE side of a walking line for a whole take (cross only high above it). Walkers whose path would
  pass the lens are left out of that whole take (decided per walker, never per frame).
- A character's move and the camera's move start on the same frame (r4: the guard sprinted while the lens stayed).
  Paths short enough to walk in the time (~1.5-2 m/s); route sneaks behind the watcher's back.
- A poke slides the spear along its own shaft (both hands on it, one angle); an angle change reads as a hit.
- A shock line ("Huh?"): pan to a second character who says it, never a fast zoom into a face.
- Walkers face where they walk (a facing cheated toward a point BEHIND them = a moonwalk). Groups walk on their own
  lag, gap, side and pace with free swinging arms; everyone is already walking at a dissolve.
- Night treasure needs warm emissive (+ a few twinkles) or the violet grade turns gold brown. "Gear" can mean armour:
  ask or read it as kit/armour, not machine gears.
- Gags: every prop is in the shot from its first frame (a crumpled sack on the floor), every move is one eased path,
  no spins of a flat card (they read as glitches).
- Payoffs show the twist (only women's feet on the ground, husbands riding in sacks), then end on a wide.

## 9. Harald world build (2026-11-06: world tour v1-v9, 5 verifier rounds; engine norms ported to `catarmy`)
- **World first, as a tour.** Before the storyboard, build every set and show it as a world-tour composition (one
  ~30 f slow push per set, `HaraldWorld`) + a cast sheet (`HaraldCast`), sheets via `contact.py`. Sets densely
  dressed (refs 07/14); empty ground is the most repeated verifier note.
- **Castles (ref 07, "the castle video"):** never uniform. Towers of different girth + height (no twins at the gate),
  blue slate CONES on most round towers, a PYRAMID on a square one, the rest crenellated with machicolation corbels;
  the gate recessed between twin drum towers with banners, an emblem plaque + cross slits over the arch; a stepped
  curtain section, wall towers, a timber hoarding; uneven merlons, ~1 in 9 hacked down after a siege; corner
  quoins + a darker base course; buttresses only where nothing leans on the wall. Stone by role: warm beige curtain,
  cool grey-white towers, small grey old stone for the keep / passages; light, clean, crisp joints, little moss.
- **Gloss is standard** (`build.ts` GLOSS table, user: refs look "smooth, almost shiny and glossy"): soft Phong
  sheen per family (stone s26, polished paving s46 = a visible streak, varnished wood/leather s30, iron s40, slate
  s34), gold/brass/coins a hot #fff0b4 s44 band; grass, foliage, cloth, canvas, banners, cards stay matte. Every new
  short adds its own material keys to the table.
- **Character highlights on every body** (also §4b): robes, tunics, under-tunics and side views use `p.crescent`
  with the pale lit-edge strip; a flat `gradFill` body is a bug.
- **Near layers go in the VISIBLE ground band.** Compute where the frame's bottom ray meets the ground (tilted-up
  lenses lose everything nearer, ~5 m on a 1.7 m lens). Big flags/banners ≥ ~8 m out (at 5 m a cut-off blob).
  An establishing castle fills the top half; dress the slope with story litter (thrown ladders, shields, spears).
- **Readability:** a ram needs bark + branch stubs + a pointed iron head (a dark capped log reads as a cannon); an
  iron bar in violet shade reads as a navy pipe (warm iron + metal sheen, thick); a cypress behind a subject in
  shade reads as a hanging blue cylinder; props from the user's sheets are real 3D (`kit3d.ts`), never cards.
- **Light:** golden at el 16 washed lilac; el ~24 from behind the lens reads warm. Night stays colourful.
- **Verifiers judge contact sheets:** note when one contradicts an earlier one (golden vs no golden, a "missing"
  door that is on the other side) and say so instead of flip-flopping. Respect the 2-call rule unless the user asks.
- **Credit cut-offs:** never leave a `// DEBUG` camera in story.ts; log after every step; to resume, read the LOG
  tail + newest files, diff code mtimes against the last stills, re-render before judging.
- **Tooling:** edit big files with a Python script saved to the scratchpad (inline heredocs with quotes broke bash);
  keep the trailing comma when replacing a `CAMS` line; a new hat kind needs its colour field (`cap`) or the cast
  sheet crashes with `slice` of undefined; `ctex` seeds on key length + first letter, so variant keys must differ there.

## 10. Harald animation r1 (2026-11-06: the user's VO + rough storyboard, "mostly continuous camera like the wife video")
- **VO first, then words.** Transcribe the user's FINAL file; if a line they say is there is missing, check their other
  takes in Downloads (whisper them) before splicing, and ask/accept their fixed file. Hand-fix words whisper merges
  ("even." swallowed "an inch").
- **One take across shot ids.** Long continuous takes are split into shot ids only to partition frames; give them ONE
  shared key list and a WORLD sun (`ShotDef.sunW`): a camera-relative sun per id pops at every id boundary. Dissolve
  only at time/place jumps (memory, night, another room, a character's imagined picture).
- **Moving set pieces are their own groups** (`DYN` in the set file, posed in world.ts `poseDyn`): a coffin that is carried,
  set down and turned, a canopy, bars that slide in, gate leaves on a pivot at the pintles. Never leave a static copy
  of a prop that later moves (the old static coffin sat in the gateway in every shot).
- **Past vs present** = named set groups (`show`/`hide` per shot: the litter of the present hidden in a memory) plus a
  CSS memory look on the shot layer (saturate .45 + sepia .3, ramped out over ~30 f).
- **Lying characters:** a card leans back about its feet AWAY from a high lens, so the head points away from the lens;
  offset a top-down lens ALONG the body's axis (else he lies across the coffin) and put the feet at the near end.
  Show a lying card only once the lens is above ~45 deg (lower, he stands up out of his grave).
- **Lens vs crowds:** a town-side lens on a street the procession filled stood inside the column. Move the crowd on
  (they "lead on" into the street) or put the lens high; check every lens against every crowd's END positions.
  Pull-backs over towns rise FIRST, then go back (a diagonal went through a house = a blank blue frame).
- **Sight-line culling eats story props:** a lens near the chief's tent culled the tent the spy peeks into; story
  props get an exemption. Know which way a tent's door faces (render it) before staging a peek.
- **Stills loop before the full render:** 36 stills at 0.5 (one per beat) on a contact sheet caught 15 framing faults
  in 4 rounds; render the video only after a clean sheet.

## 11. Harald r2 (2026-11-06, resumed after a credit cut-off: r1 had rendered from a bundle older than its last fixes)
- **Resume = re-render stills first.** The render bundle is built once at the start of a run; source edits made while it
  renders are NOT in that video. On resume, render a fresh stills sheet of the current code before judging anything.
- **A pan's LOOK path is a path too.** A 40 f swing from the wall-top laughers to the ladders swept its look point
  across a drum tower's face (a frame of pure stone). Check the look's straight-line path against big walls/towers;
  if it crosses one, use a whip pan (10 f key + WHIPS blur) or route the look over the top.
- **fly() over a building:** with a small `lookBy` the lens aims at the landing target (behind the building) while it is
  still in front of the facade = a wall frame. Pull the control point up AND back (rise first), `lookBy` ~0.85, and land
  where the sight line enters the opening (a passage is only visible through its arch: under ~arch height).
- **hideNear eats merged story props.** Batch merges per material, so a pit's floor + walls + mound became one ~2.5 m
  mesh inside the crane's cull radius and vanished (the grave read as a cream slab = fog through the hole). Exempt story
  set groups by name (`graveSet`, `nightStores`). Conversely big merged meshes (all awnings, all wood posts) are NEVER
  hidden by it: a lens under an awning shows a navy post across the frame. Check set dressing near every lens by hand.
- **A peek needs a see-through door.** Tent doors had an opaque "dark inside" panel; the chief's tent (story tent) has
  none, candles inside, and the lens sits off the spy's shoulder with him at the door's edge, the subject in the gap.
- **Foreground blobs: find them, don't guess.** Log candidates near the lens with `console.warn` (the stills runner
  forwards warnings, not `console.log`), then move that one object. Framing trees placed for one shot (hook olives,
  stone pines) sit under another shot's lens.
- **Inline `//` comments inside a one-line loop** comment out the rest of the line: use `/* */` in scripted edits.
- **Bubbles/gags:** the push onto a thought bubble lands by its word (key ends ≤ word frame), not at the take's end.
- **Stills can pass while the video fails: per-tab state.** A dissolve renders TWO Scene components = two `World`s in
  one browser tab. Module-global build outputs (Harald `DYN` moving pieces, `PENNANTS`) are refilled by every build, so
  after a dissolve world A posed world B's gate leaves and A's gates stayed open in every video render (r1 + r2), while
  single-frame stills were right. Each world snapshots its own pieces right after the build (`this.dyn`, `this.pennants`).
  Any new module-level array filled by a set builder and read per frame needs the same. Check: render one frame alone
  and a chunk that starts before a dissolve; they must match.
- **GPU (user rule "use my gpu, not cpu", 2026-11-06):** every render path must launch the NVIDIA-pinned
  `node_modules/.remotion/.../chrome-headless-shell.exe` (HKCU DirectX UserGpuPreferences `GpuPreference=2`) with
  `gl: "angle"`. `scripts/bridge-stills.mjs` used the system chrome.exe (no pin) until r2. Verify with nvidia-smi during
  a render: video chunks ran 56-68 % GPU / 7.4 GB; the rest of a frame's time is CPU work (card painting, world build,
  encode) the GPU cannot take.

## 12. Harald scene-by-scene (2026-11-07: r2 rejected outright; the user fixes one scene per clip)
- **Follow the user's camera words literally.** r1/r2 re-interpreted the hook (no gate man, my own angles) and failed.
  For each scene: their words -> a 4-row shot table (frames / words / camera / action) -> stills -> a clip on the phone.
- **Not too zoomed in:** default fov 50-54 with the subjects 5-7 m from the lens; a hover over a prop sits ~9 m out
  (2.3 m coffin at 5.6 m filled the frame). A two-shot of two people ~1.8 m apart in 9:16 needs ~6 m distance.
- **Light blur:** cInf ≤ 2 on people (the user called cInf 7-9 "blurry soldiers"); 0 on wides and cranes.
- **Walkers on the road:** place every walker with the road function (`pathX(z) + offset`), face them along its tangent
  (`[-pathSlope, -1]`), turn carried props (`Math.atan(pathSlope)`). A fixed x drifts off a curving road.
- **Air physics (outdoor default):** `capeSway` from wind on day/golden shots (cast.ts `WINDY`), carried banners
  `wave` (cloth swing + ripple, part of the card key, toon.ts `WIND`), step dust `puff` under marching feet, drifting
  olive leaves (`fxLeaf`, never within 2.2 m of the lens).
- **A lens beside a wall sees its face edge-on as a slab:** keep ≥ 3 m off a facade you are not looking at.
- **Glides that drop a high lens to eye level** show empty ground mid-move: keep them ≤ 24 f and keep a subject
  (the walker) under the look path.
- **"Flicker" in playback = strobing fast moves** (scene A v1-v2): no z-fight or texture shimmer; the frame centre swept
  at 63-150 px/f with no motion blur. Measure it from the CAMERA, not optical flow (flow reads plain sand as still):
  `scripts/camspeed.ts.txt` prints per-frame on-screen speed in a second, so tune keys before rendering. Keep glide
  peaks ≤ ~60 px/f; `story.ts motionBlur` + Bridge.tsx blur the shot layer along x / y above 22 px/f (180-degree shutter).
- **What makes a leg fast is geometry, not duration:** a lens crossing sideways past a near subject (11 m at 5 m = 125
  px/f) or a crane straight up a wall at 7 m. Keep the whole move travelling one way (hover on the side you exit to),
  pull back before rising (explicit per-axis paths: z early, y late), look ahead of a moving subject to shorten pans.
- **No dead stops between legs** (a 17 f freeze read as a glitch): overlap keys and give every hold a creep (`pushK`).
- **Crowd side vs lens side:** walkers on the side the lens hovers become cut-off faces; stage them on the far side.
- **Walk cycles:** per-character step offsets (metres along the cycle, never `k * 0.13`) + body micro-motion on the
  step beat (cast.ts `walking`: head roll per cycle, lean per step, head dip at contact).
- **Fake scale for one POV:** a set group shown in one shot (`bigTown`, SH `show`) with a plateau + ~600 cheap houses,
  domes and towers beyond the real wall makes a small set read as a city.
- **Shadow shimmer (the "flickering support" on the crane) is engine-level, fixed in catarmy too:** world.ts re-sized
  the sun's shadow frustum from the lens distance and re-centred it on the look point every frame, so shadow texels
  scaled and slid. Now `shadowR(id)` = the shot's widest need (constant), centre snapped to whole texels in light
  space. Wall flicker in the laugh hold fell 41k -> 7k px/frame. A 2x canvas dpr changed nothing (not aliasing).
- **Pacing (scene A v4, user: v3 "too slow", "too much camera movement, let things breathe"):** one quick move per
  beat (24-36 f, peaks ~110-130 px/f) then a real hold with only a slow creep, landing each move on its word. Motion
  blur light (> 40 px/f, ≤ 9 px), never on the frames a talker is framed. Long continuous floaty glides read as slow.
- **Backdrop:** a painted mountain ring (sicily.ts `mountains`: 3 ranges at 640-960 m, 4-10 deg above the horizon,
  hazy feet, saturated blue-violet ridges, snow on the far two, MeshBasic + untone, no fog, hidden at night). The
  first try at 470 m / 60-170 m high filled the sky as a flat wall.
- **The hero prop in the opening frame:** frame 0 shows the subject clear of the crowd (lens above head height, the
  escorts on the far side); the user caught a coffin hidden behind marchers in the very first frame.
- **Scene A v5 (user on v4: "still has the flicker", v3's continuous start + smoothness, v4's pace + talker beat, the coffin
  centred from the top, soldiers clipping the coffin):**
  - **Find flicker with `scripts/flicker_map.py clip.mp4 out_prefix 18 f0 f1`** (pixels that jump and come back; prints
    the worst frames, writes a heat map). Run it on the HOLDS first: moves always score high (texture strobing). The
    v4 laugh hold lit up the crenel floors: the gatehouse front/back blocks and the fill between had the same top
    (WALK_Y + 1.6), the §5 coplanar-tops rule again. The fronts now stand 7 cm proud. Grep every builder for two
    boxes ending at the same y before a crane shows a wall top.
  - **Continuous + not slow:** one explicit-path glide from frame 0 (rise in ~26 f, the slide in ~40 f), the look
    locked on the hero prop (frame-centre speed stays < 10 px/f while the world turns), then the next quick leg.
    A hold before the first move reads as a stop; a 46-62 f glide reads slow.
  - **Centring a prop from above:** world.ts FRAME_UP puts the look at 42 % from the top, so push the look point
    ~0.75 m PAST the prop (away from the lens) and aim at the prop's centre height, ~9-10 m out so its carriers fit.
  - **3D poles through card bearers:** bearers stand 0.24 m outside the poles (pole on the inner shoulder, beside
    the jaw, never at the card centre = through the neck), the coffin rides at the shoulder line (BIER_Y 1.10), and
    the pole-side hand is an `abs` arm pinned to the pole where it meets the card (`toCard`), picking l/r by its
    canvas side. Above ~25 deg the card leans back (~1 m at the head by 55 deg), so the far pole passes IN FRONT of
    the head: lens-side bearers get `pull` (Place/Opt, world.ts), a homothety about the lens that slides the card
    1.3 m nearer and shrinks it to match (identical picture, nearer depth). Engine-level, in catarmy too.
- **Scene B v1 (user on v5: "after that laugh the camera ... kind of stays static for like 2 seconds which is boring",
  the hung ladders should move in the air, "the pov should be from low to high", the memory climbers "look super
  stupid", the archers can't be seen, the animation is dull):**
  - **No stops after a beat:** measure the whole take with camspeed; a run of 0 px/f longer than ~10 f between
    legs is a stop the user sees (v5 had 195-234 dead). Each leg starts as the previous one lands (a key blending in
    while the last path is still moving spikes the speed: start it on the landing frame).
  - **Twin towers framing a subject:** any pan off it crosses a tower, and in 9:16 a 5.6 m drum fills the frame from
    < 20 m (an arc over the cone still showed half-frame drum for 16 f). Use the sanctioned whip (12-13 f key, WHIPS
    blur, core ~360 px/f) landing beyond the tower, then the smooth move.
  - **"Low to high" = real tilt:** a lens 9 m off a wall looking up 27 deg stays under SHIFT_MAX (two-point) and reads
    as a flat elevation. Land ~5 m off the wall at ~0.45 m looking up past 35 deg: the wall towers and converges, as
    in the user's ref (Castle_walls_in_Sicily). Show the foot pile on the way down instead.
  - **Hanging props swing:** a hung ladder is a pivot group on its hook (sicily.ts HANG, world.ts poseDyn): a slow
    gust + flutter outward from the wall, a sideways sway, a twist; a one-rail ladder rests tilted with its COM under
    the hook. Keep the lens corridor free of litter (lane rule in the debris loops), pile the story litter against
    the wall foot instead.
  - **Climbers from behind:** a card on a ladder facing the wall needs `facing: 0` (the auto back view only fires
    straight behind), its own pace, a rung cycle (phase = metres / 0.84: arms alternate, legs step, body rocks), the
    top man hacking at the parapet, a 4 f startle when an aimed arrow lands, then the fall.
  - **Archers stand IN the crenels:** compute the merlon x positions from the `merlons()` call (pitch w + gap from
    x0 + 0.4); two of four archers stood behind merlons and were never seen. Draw 10 f, loose, 6 f recoil, nock.
- **Scene B v2 (user: motion and animation "great", but "my eyes is having a little hard time to focus" in the ladder
  scene): ONE subject per beat, centred, and calm the rest.**
  - Every beat names its hero before framing (a hung ladder, a climber). The lens LOOKS AT the hero (follow it), never
    at the wall between props; secondary copies sit apart, smaller or out of frame, and move less (hero swing x1.25,
    others x0.55).
  - **Shadow stripes count as objects:** 5 ladders under a low side sun painted 5 long diagonal stripe pairs as strong
    as the ladders. Only the hero casts a shadow (`Batch.build(parent, cast)`: split hero / rest batches); merlon
    shadows stay.
  - Saturated set dressing (banners) moves out of the subject's stretch of wall.
  - Match dissolve: the hero of the present (hung ladder) and of the memory (the climber's ladder) sit on the same
    spot, so the eye stays put through the dissolve. Light blur (cInf 0.9-1.5) focused on the hero.
  - **Correction (user on v2, sceneB v3):** the focus problem was ONLY the coloured shot, whose hero ladder sat left of
    centre. The busy v1 memory (10 climbers, all ladder shadows, the wide rising lens) was liked: "i liked the previous
    versions of many people attacking scene". So: centre the hero of a quiet hold; a crowd ACTION beat (an attack) may
    stay busy and wide. Ask which shot is hard to read before reworking several, and change only that one.


## 13. Harald scene C (2026-11-07: aerial + gold wall trace + sea cliff; the user cut the timelapse mid-build)
- **Ask what a scene is FOR before building its parts:** the user dropped the planned timelapse ("start it directly after the
  B scene"); a scene can open on the previous scene's last framing (copy that key's landed lens, keep its push) and dissolve
  memory -> present in place, the move starting on the cut.
- **Aerial that shows a coast:** a lens over LAND looking at the castle sees only grass; the sea + cliff need the lens out over
  the water looking back, with the orbit centre on the wall nearest the sea (castle in the top half, cliff + surf in the bottom).
  Push fog out with lens height (`fog.near/far += k`), else a 150 m lens reads milky.
- **Orbit moves past towers:** grow the radius and the elevation first, swing the azimuth after (rise-first, per-axis glides);
  on the way down swing round to the target's front while still high, and put the orbit centre on the target's axis before
  shrinking (a centre path through the castle put the gate drum in the frame).
- **Sea (Harald `sea.ts`, reference implementation):** one warped grid (sinh spacing: dense at the set, sparse far); Gerstner
  swell in the vertex shader (only waves the grid can hold), all waves per pixel for normals/crests/whitecaps; shore distance
  from the analytic shore line in GLSL for the surge foam + shelf colour; HDR glints; `fog: true` + fog chunks; untone colours;
  a per-light tint (night). The ink pass's override material renders it flat: no wave lines, the waterline still inks.
- **Cliffs over a heightfield:** set the terrain to seabed seaward of the shore and cover the grid's step with a lip mesh that
  starts under the grass ~5 m inland and a face that stays ≥ 3.3 m seaward of the shore (the step's triangles reach 3 m);
  check the face winding (an inland-facing face sits in shade = a dark slab). Props in the sea go to dummy batches (rng order).
- **Particles, not puff cards, for physics dust/spray:** `fxPuff` cards in shade read as cream beans; THREE.Points with the
  motion in the vertex shader (ballistic spray, drag-slowed dust) driven by the frame clock, size from projection x target height.
- **Highlight trace on architecture:** a coat over the real top + both faces (follow the walk/breastwork/skin profile), bright
  edges at the two top corners, a running head, a pulse on the word, a fade before the next move; towers stand through it.

## 14. Harald scene D (2026-11-07: the spy's sneak + the interactive tent door)
- **A sneak = covers + a watcher, staged in DEPTH for 9:16.** The frame is only ~30 deg wide: a lateral route never fits the
  spy, his cover and the goal in one frame. Put the goal (tent door) ahead in depth from frame 0, the covers zig-zag (one
  screen-right, the next screen-left) so no cover sits between the lens and the next hiding place, and the watcher right
  behind a cover (visible over it). At each cover: back pressed to it FACING the lens (the face reads), a peek toward the
  watcher's side, eyes darting; between covers a short low tiptoe scurry (paws up, stride x0.62); a shock face + duck when
  the watcher stirs. Route dashes round covers (quadratic control point): straight keys walked him through the barrels.
- **Camera on its own path, not on the actor.** A lens keyed to the actor's position (with a few frames of lag) copies every
  stop and start = "glitchy". Use one Hermite glide through timed knots (story.ts knotPath), looking ahead of the subject.
  Keep the path >= 0.9 m off every prop (a lens 0.3 m over barrels fills the frame with their tops).
- **Interactive cloth:** the prop is a per-frame posed BufferGeometry built from ONE shared function (story.ts flapPoint) that
  cast.ts also uses for the hand (`flapGrip` -> abs arm). A door = two half cloths meeting at the centre; he pulls the near
  half TOWARD himself while stepping back (a push away needs an arm 1+ m long = a black stick across the frame), the gap opens
  past his shoulder for the over-the-shoulder push. Overlap the halves ~5 cm and 4 cm proud: an exact meet inks on and off.
  hideNear must exempt the cloth by mesh name (`traverseAncestors` does not visit the mesh itself).
- **Night light check:** if a night set looks flat and purple, verify the point lights exist (count `PointLight`s, look for a
  `//` comment swallowing `lights.add`). Then: torches flanking the goal, warm interior lamp + candles, a spill light rising
  with the door opening + a flat ground glow pool. Never an additive halo card in a gap the lens pushes through (washed out).
- **Hooded heads past profile** showed bare skin until the full back view: the hood colour covers the head from ~96 deg
  (toon.ts `hoodish`, in catarmy too).
- **Sneak speed (scene D v2, user: v1 "way too fast"):** a cartoon sneak is ~1 m/s, never a scurry. Long slow steps (stride
  x1.3, phase on metres), each a surge that drops to ~20 % speed at the plant (story.ts sneakU), crouch ~.4, paws up, eyes
  sliding side to side. A slow walk covers ~1 m per 30 f: place the covers ~1 m apart so it fits the line, and let a watcher's
  stir be a FREEZE (shock face) instead of extra running.
- **Story interiors are a named group** (hideNear exempts `chiefTentSet`-style names): a rug or seat merged into the world batch
  is a "small prop near the lens path" and vanishes. Size a tent so people stand ≥ 0.4 m inside its slope at head height.
- **Coplanar-ish layers ink as dotted lines:** a cloth edge 3-8 cm proud of a panel, thin poles' shadows (put poles in NOCAST),
  1.4 cm ropes near a lens. Either tuck the edge behind (no line) or make the gap/thickness clearly larger (solid line).
- **Turning into / out of a walk (scene D v3):** a character who stands facing the lens and then walks away must TURN, never
  pop. Give the take one heading function and blend its target as an unwrapped angle over ~9 f with symmetric weights (an
  S-curve through profile on the walking side). Never average near-opposite direction vectors (they swing 90 deg in a frame)
  and never weight the newest frame most (it front-loads the turn). Ease arms/crouch between poses over the same frames, and
  never use `look` darts that slide the face to the far side while walking (reads as facing backwards).
- **A sneak is ONE heading (scene D v4, user on v3: "the head moving but not the body ... the constant back and forth head looks
  like its glitching ... look one direction and walk like a spy man").** Turning a sneaker to the lens at each cover and back
  reads as a glitch, worst on a front/back-identical costume (a hooded robe: only the face slides across the head). Keep one
  3/4 heading toward the goal for the whole take, no head sway, no darts; a stop is a FREEZE mid-stride (stroll pose kept, shock
  face, small duck), never a turn. Paws up OUTSIDE the body silhouette (ink hands on a dark robe vanish; by the face = cheeks).
- **A lens orbiting a look point near a big flat backdrop pins the backdrop on screen** ("the tent staying in place when the
  camera moves"). For a walker along a wall, truck sideways WITH him (lens and look move together) so the wall and the covers
  slide past at their own depths. Looking down +z, world +x is screen LEFT.

## 15. Harald scene E (2026-11-07: run-back, thought bubble, ref-11 grave, gold -> priests, robing, match cut, procession)
- **Following a runner = trucking on his front 3/4 side, centred on him**, never a lead larger than ~0.3 m at 4 m (a 0.9 m lead
  pushed him off the frame edge). Start him already running at the dissolve; slow him to 0 speed (k = 1 - (1-u)^1.7), let the lens
  lag so the person he runs to enters on his running side, and land in the two-shot. Turn him to the listener over ~8 f.
- **A thought bubble belongs to its thinker:** above + toward frame centre from his head, tail pointing down to him; pop it after
  his previous line, land the push before the line it illustrates, the gag action ON the word.
- **Top-down on a lying card:** the card is a billboard, so its head is screen-up and its feet sit at the anchor. Put the lens
  BEHIND the feet along the body axis and aim at the head-to-hips middle; aimed at the coffin centre, the body ran off the
  bottom. Show it only above ~62 deg elevation.
- **A pit in golden light goes violet** (shade tint): raise the sun (el ~58) so the earth walls read orange like ref 11.
- **Imagined -> real swaps:** frame the character identically in both worlds (lens + look as one offset from his seat) and
  dissolve 12-14 f at that framing; what changes (gold heap -> priests) stands where the other stood. Pop story props in while
  the lens looks elsewhere (the heap appears during the top-down).
- **Putting on a robe** (toon.ts `robe`): body in the under-garment, the robe layer drawn again over the head, BUNCHED (short,
  wide, neck opening on top) while held overhead, unrolling as it slides down; the hands ride the hem to the hips. A full-length
  robe held overhead reads as a lampshade / tall hat. Stagger 3 people ~8 f apart, nobody else robing in the frame.
- **Match cut:** same characters (same keys + indices so the cards are identical), same lens distance + push, a hard cut on the
  word; only the place changes.
- **Processions need room:** parties 2-3 m apart along the road; the canopy waits ahead and eases from rest to the bier's pace
  so the bier is centred under it as the speeds meet (v t^2 / 2L, L = 2 x gap / v). Bearers outside the poles, pole hands pinned
  (abs) for the bier AND the canopy. A front-right 3/4 lens on the lift keeps the canopy (ahead, beside the lens) out of frame.
- **Hillside lenses:** a lens on the uphill side sees the slope rising at it (half the frame grass): use a longer lens from
  further off (fov ~44, 10 m) and aim higher. Sight-line culling must cover every tree builder (cypress skipped it).
- **Walks are distance-driven with real starts and stops (scene E v2, user: "not using the walking animations properly"):** one
  `gait(dist, f0, f)` per walker: phase += v / (cycle x stride) each frame, stride = clamp(v / v_nominal, .3, 1), stand only
  when v < 2 mm/f. A mode flip march <-> stand at full stride, a whole column on one phase, and ankle-length robes that hide
  the legs (hem <= .8 for walkers) all read as sliding / "not walking".
- **Never pop a character in when the lens reaches him:** a lying figure in a grave is a FLAT card on its bed (fx flat, rot
  sets the head direction) from the shot's first frame, not a standing billboard switched on above some elevation.
- **Give a payoff image its time:** a beat the narration names ("gets his gold") holds >= ~1 s on the subject with action
  (flinging coins), landing BEFORE its word; transitions eat into the next beat, not this one.
- **A dressing / crowd beat needs action + a moving lens (scene E v3):** robes flung up and dropping on with a hop, rows rippling in
  waves, the lens orbiting, then backing away as they set off; carry the move across the place change with a MOVING dissolve
  (both shots back away at the walkers' pace) instead of a static hold + hard cut.
- **"Full of gold" = a field, not a heap:** many heaps, chests, plate, and coins carpeting the ground round the character.
- **Portrait framing of long props:** a 4 m bier side-on needs ~8-9 m at fov ~52 in 9:16. A lens on the uphill side of a slope
  looks down at the subject over grass; a lens below a road's edge sees the bank. Side-on at the subject's height, then crane.
- **Background still = dead:** bob carried props on the steps, rock them on a landing, idle weight shifts before a lift, wind leaves.

## 16. Harald scene E4 + H1 (2026-11-07: the lift to the gate "boring and slow"; the taunt + laugh moved inside the gate)
- **Whips are rare (refs: 3 whips in 17 videos; 61 % of scene changes are ~8 f dissolves).** Harald H1 v2 used three whips in
  15 s and the user called it "too much whip pan transition" and asked why a beat had one at all. Use at most ONE whip per scene,
  only where the camera really must turn fast; a time skip goes inside that one whip, or into a dissolve. Never whip out of a beat
  the narration is still on ("behind their banners" was cut short by a whip). When the next subject is behind the lens, use a
  backward fly-over (rise first, out to the side of tall props, keep looking forward, drop in behind the subject: no turn) instead
  of a 180-degree swing (it measured 365 px/f, i.e. whip speed).
- **"Boring and slow" = long glides round one subject.** One leg per beat of 18-26 f with real changes of height and side (low
  3/4 -> crane up with the lift -> up behind with the next prop revealed ahead -> wide over it -> down in front of the next subject).
  A `tw(v0, [[from, to, value], ...], f)` per parameter (az, height, radius, target blend) keeps the legs readable and overlapping.
- **Measure the set before staging in it.** The town street behind the gate was 6.8 m wide with houses ~1.2 m in front of the
  gatehouse: the first lens and guards stood inside buildings. Read the set builder's coordinates (houses, stalls, laundry lines,
  benches) and keep every lens and actor in the open lane before rendering.
- **Open gate leaves are walls.** Leaves folded back along the passage stick out of the inner mouth; any off-axis lens sees their
  inner faces as big dark panels and anyone beside them is hidden. Shoot the mouth on its axis and stand people in front of the
  leaves' ends, not beside them.
- **A long prop side-on needs ~9.6 m at 3/4 (az ~60), not 8.8 m side-on:** at 8.8 m the 4 m bier's end bearers fell off both edges.
  A high orbit over a canopy keeps r >= 11 m or the roof fills the frame.
- **Planting a carried canopy:** carry it a little higher than its rest height, then lower the front pair of poles, then the back
  pair (lift + pitch on the group), bearers' hands pinned to the poles through it, a dip, dust at each foot, a small settle.
- **A procession seen head-on stacks people (Harald H1 v2: "two viking soldiers are on top of each other").** Anyone walking ahead
  of a group at the same x (banner bearers 1 m in front of bier bearers) hides behind/over them from an axial lens. Lift the lens
  (~2.5 m looking down, far heads rise above near ones), give leaders their own x lane, or take them out of the shot. Run the
  card-overlap audit (world.ts `AUDIT_OVERLAP`, printed by the stills runner) on every stills batch: two near heads within 0.75 x
  their summed radii on screen is a fault unless it is a deliberate crowd.
- **Laugh beat = ONE move onto ONE group (ref 07 f170-216 / f1218-1302; user: "why is the laughing camera moving here and there and
  not just to the one side of soldiers").** The taunt is one guard knee-up in 3/4 with a slow push; the laugh is one move (~24 f) onto
  his group of three, ~0.9 m apart in a loose arc, bursting 2-5 f apart as his line ends, then a creep. Guards on the other side of
  the gate exist but get no camera swing of their own.
- **Set-downs: lower in place, never slide (user: "sliding to the position and clipping through ... total slop").** Bearers keep their
  feet planted and their hands on the poles while the crouch follows the poles down, then stand up; a 90-degree turn of a carried
  object needs its own staged walk with steps (each bearer's world path through `gait`), never a rotation of the bearers' offsets.
  Any position change of a character after the set-down has a distance-driven step phase (cast.ts `lineM`).
- **Frame what the line is about from the side the subject is clear:** a lens on one side of a gate saw the two laughers there
  standing in front of the coffin as it was set down; the set-down was shot on the axis, low, with the laughers just outside frame.
- **Print the lens and the actors before rendering (scratchpad `pos.ts`: camAt + the story position functions):** the banners beat
  failed three stills rounds because the canopy had not moved off yet and the banners stood 1.3 m in front of the priests; the
  numbers showed it in one run.
- **Glitch pass before sending (Harald H1 v4, user: "few glitches especially shadows and characters clipping ins and objects going
  through others ... why is the spear and the shield at the floor?").** Tile the whole clip every 4th frame (ffmpeg `select` + `tile`)
  and look for: (1) a hard prop shadow that changes a hero prop's colour (a canopy roof turned half the red coffin purple: the canopy
  casts no shadow now); (2) any vertical pole within ~0.3 m of a card's centre line from the lens (stand pole bearers diagonally off
  their pole, 0.25 m out + 0.35 m in, so it stays beside the body from every side; carriers at the ends of a bier stand clear of a
  canopy's pole line); (3) feet standing on props lying on the ground (bearers step off the poles after a set-down); (4) set dressing
  inside a character's spot (a barrel at a laugher's feet); (5) old verifier "near layer" litter that no longer means anything in the
  new staging (a dropped shield + spear in the street read as random junk). Litter must belong to the story beat or go.
- **Crane paths cross set dressing at height:** a laundry line at 5 m across a street was invisible in every still and cut the frame
  as a gold bar during the rise into a high shot. Check overhead dressing (lines, awnings, banners, lamp brackets) against the whole
  lens path, not only the landed framing, and keep extras' heads fully in or fully out of the frame corners of a high shot.

## 17. Harald H1 v7 -> v8 (2026-11-07, user: "you just repeated the same mistakes. Check this frame by frame and do an opus verifier")
- **The every-4th-frame tile pass is NOT a frame-by-frame check.** Tile every 2nd frame with the frame number burnt in (ffmpeg `select`
  + `drawtext` + `tile=8x3`), read every sheet, AND send the same sheets to the Opus HIGH verifier before sending a clip. The v7
  verifier found 15 faults the 4th-frame pass had missed.
- **A pole beside a carrier: offset at RIGHT ANGLES to the lens, never along it.** "On the camera side" put the canopy pole straight
  behind a bearer's head (it rose out of his head). Work out the lenses' viewing direction for the take (road frame) and offset each
  pole bearer perpendicular to it; switch the offsets at a cut/whip when the lenses change side.
- **Carry poles end at the end carriers' shoulders** (bier poles 4.6 m with bearers at +-2.0 m stuck out and crossed their faces).
- **Leave nothing story-less on the ground:** trestles left on the road after a lift read as "a sawhorse for no reason"; the bier
  now rests on the ground and is lifted from there.
- **Light the side of the set the scene plays on:** a gate scene shot from the town side under a sun from outside put the whole
  street in gatehouse shade (navy, the red coffin purple, detached foot-shadow smudges = "shadow glitches"). A new shot id with its
  own `sunW` starting inside a whip/cut gives that side its key light.
- **Two-person beats, not three, when the frame is 9:16 and the group stands by a wall:** the third laugher was always cut by an edge.
- **Pre-laugh extras face 3/4 toward the action + lens (`cheat`), never their back to the lens.**
- **Crowds marching at the lens: lens ~2.5 m looking down**, so each row's heads sit above the row in front (1.6 m stacked them).
- **Loop until a verifier says shippable (Harald H1 v8-v13):** render -> every-2nd-frame sheets -> Opus HIGH verifier (told to open doubtful
  frames at full size) -> fix every HIGH/MED -> repeat. Each round found faults the previous fix created (a new framing cut someone,
  a moved guard landed in ivy). Never send a clip while the last verifier answer is "Shippable: no".
- **Hidden teleports hide in old clamps:** a stale `Math.min(z, 18.6)` from an older staging moved the canopy bearers into the passage at
  a frame boundary ("nobody holding the canopy"). When restaging, grep the cast block for hard-coded coordinates from the old layout.
- **A carried canopy needs room:** poles >= 1.1 m outside the bier bearers (canopy 4 m wide); never take it into a passage narrower than
  its bearers' span: stop and plant it outside. Carrier poles sit on the shoulders only from a lens near shoulder height (~1.9 m);
  from 3 m+ they read as floating behind the heads.
- **Toon crouch up to 2 = a real squat** (1 only dips a third of a head; a set-down needs 2). Engine: `toon.ts` clamp(0, 2).
- **One take = one shadow frustum and one culling set:** the shadow map size and the build sight-line culler both change at shot-id
  boundaries (roof beam vanished, wall texels jumped). Share `shadowR` across ids with the same CAMS keys, and put id boundaries inside
  fast moves; story props (gate leaves) are exempt from `hideNear`.
- **Frame checks by projection, then by render:** a three.js projection of the key heads (scratchpad `proj.ts`) gets close, but the
  engine's level-lens + shift widens steep shots ~25 %: confirm edge cases on a still before rendering video.
- **9:16 groups:** people side by side ACROSS the lens view (perpendicular offsets), never in depth along it; 2 laughers beat 3 when a
  wall or another shot's frame edge is near.

## 18. Harald scene I1 + J (2026-11-07: horns, the army charge, the chief's reveal, the blocked doors)
- **A held prop must be drawn in FRONT and big:** an arm without `front: true` draws its prop behind the head (the war horns never showed). A
  blown horn is ~1.6 head-heights, mouthpiece at the lips, the bell clear of the face; give a curved prop its width along the curve NORMAL
  (a vertical offset turns the upright bell into a thin line) and a rim + dark mouth ellipse across the tip.
- **A beat's action happens standing still.** People who walk somewhere while doing the beat's action (blowing horns while hopping over a
  coffin to a line) read as glitches; let them act where they stand and move people between beats while every lens is elsewhere.
- **Crowd charges: straight runs only.** Funnels, hops and halts clamped to a gate line made men teleport and pass through each other. Run the
  crowd on the road function in ragged rows at one speed, draw it only while the lens can see it, and never show it arriving somewhere you
  would have to stage (the user: "they're already inside, the camera just doesn't show them").
- **Crowds from ~9 m, 5-6 m up, horizon in frame** (a 2.6 m-off lens was "super zoomed in"; looking only down at the road framed the gate's
  shade instead of the charge).
- **Over a gatehouse = pull back first, then rise, then cross ~7 m above the walk** (rising 2-4 m off the face filled the frame with stone;
  2 m over the walk filled it with paving). Backward fly-over: keep looking forward until the lens is past the next subject, then drop.
  Measure with camspeed: crane ≤ ~90 px/f, a drop onto a hero ≤ ~130 px/f.
- **Hero reveal backlight:** a big soft additive disc + tapering rays BEHIND the character. Cards write no depth, so a transparent additive
  card behind a card is drawn over it (he went orange): put back-lights in the opaque list, additive, renderOrder just under the cards
  (Harald `cast.ts` Fx `back` material, key prefix `glowBack`). "Standing on a defeated soldier": the lying card rolled 1.45 in front, the
  hero raised ~0.36 m right behind it so his feet sit on the body.
- **Two sides of a door in one frame:** his men inside the gap pushing the leaves OUT (side push), the guards outside pushing IN; leaves
  only ~25 deg shut so the lens sees into the gap. Pushers along a leaf stack from any street lens (it looks along the leaf): chain them
  (one at the leaf end, the next beside-behind pushing his back) and shoot from across the street.
- **People who would sit at a frame edge for a whole beat enter on their word instead** (the guards run in on "threw" from off-frame).
- **Old "near layer" litter and overhead dressing get checked against every NEW lens path** (a crate in front of the hero spot, laundry
  cloths reading as blank white cards in a drop): move it, or give it its own group and hide it in that shot.

## 19. Harald r3 (2026-11-07, user: "why is the camera not moving continuously", "why is there teleportation", "stiff", "the
## soldier mocking ... whip pan on him and stays still", "push through and break the gate and blow the soldiers out", "the perspective
## issue ... the update was not implemented")
- **Turn sheet is a HARD GATE** (`src/TurnSheet.tsx`, comp `<Name>Turn`): render pages 0/1/2 (lens 0/30/60 deg) after every toon.ts edit and
  before animating. Held props (axes, spears, shields, horns, banners) and capes must swing round with the body, go behind it in the
  back view and never pop. Fixed in toon.ts (ported to `catarmy`): `turnArm` puts every non-abs posed arm in the body frame (elbow/hand
  depth, turn + lens height), its layer swaps 0/1 where its depth crosses the torso plane (beside the silhouette, so unseen; an alpha
  fade ghosted big props); flat props foreshorten + mirror by cos(turn) about the hand (`FLAT_HOLDS`); the cape is ONE body-frame quad
  behind the back, drawn over the torso once cos(turn) < 0, one height drop per row (per-corner drops twisted it in high views).
- **No dissolve inside one place.** Two lenses that both look along the road join as ONE backward crane: rise, pass high beside the
  middle group, drop in on the far group. The look rides a point ~7 m AHEAD of the flying lens (aiming at a group BEHIND the lens swung
  the view onto bare road).
- **A time skip hides under a solid surface in a continuous move, never in a whip.** The crane over the gatehouse: the roof fills the
  frame at the skip frame. Put the knot's look point ON the roof (the sight-line culler cuts away anything a ray passes through before its
  look point). Land still moving (a slow truck), never a dead hold on the joke.
- **Nobody changes place unseen.** Every state change (coffin turned, men at new posts, leaves shut, a chief arriving) happens on screen on
  its line, staged with steps. Characters who leave a set must exit, never vanish. The army is ONE continuous population: wave 1 (with the
  chief) runs through, wave 2 queues behind the blocker and bursts through later. Plan who stands where between beats BEFORE camera keys.
- **Pushing a door** = both palms abs-pinned on the face at shoulder height, crouch + lean toward it, feet treading (march at low
  tread), dust puffs on the hard shove; the lens looks DOWN the leaf's line so both faces show (guards outside, defenders inside). A
  side-push pose standing beside the leaf read as "pushing wrongly".
- **Comedic burst:** shove-shake -> 1 big kick -> leaves slam open + tip flat about their bottom edge (rotation.z) with a shove to the
  town -> guards fly a spinning arc (roll = 2 pi + lie angle over the flight, so they land flat with no pop), "shock" in the air, X-eyes
  on landing + a dust puff; the camera retreats WITH them so they fly at the lens.
- **Hero spot:** a raised, meaningful place (the chief on his own coffin), backlit by a bright arch + the halo card, his men cheering
  behind him; the lens low in front. Keep foreground men out of the lens-to-hero line (they stood at the coffin's front end).
- Sound follows the staging: re-run the sound script after any re-time (whip whooshes out, crane whooshes in, impacts on the new frames).

## 20. Harald r4 K (2026-11-07, user on the ending: "looking a lot weird from that angle", "the camera being in the same position",
## "the priests running awkwardly", "that scene is becoming way too long")
- **A crowd that flees needs a destination in frame.** Give the stampede a place to run to (the church door) and end the scene ON that
  place: the pile pressed against the door, one man scrambling over their shoulders on the punch word. A crowd shoving in open space
  read as "people standing about".
- **Fleeing crowd = whirl ripple + real run cycles.** They gape (backs to the lens, the threat beyond), whirl staggered by rank from the
  threat side (~1 f per rank, 5 f turn through the side), then run with `mode: "run"` and phase = metres x 1.25. Ease into the end
  slots with an exponential (no dead stop). The old version slid them in a stand pose ("running awkwardly").
- **"Fighting over who goes first" while running:** the leading 2-3 ranks weave into each other (+-0.3 m sideways, +-0.45 m in depth),
  alternate SHOVE arms toward the neighbour and lean (tilt ~7 deg); at the goal the pile heaves (sideways sway, march-in-place feet at
  low stride, alternating shoves, pressing toward the door).
- **Keep every lens of a chase looking the same way** (here: up the street) so the moves are pure dollies/cranes with no 180-deg turns;
  the final reveal can orbit ~120 deg round the pile onto the goal. Keep the lens centred on the street: off to one side, a plain
  house corner filled a third of the frame.
- **Trim the tail:** end ~12 f after the last word (a 22 f hold on a crowd read as "too long").

## 21. Harald r5 (2026-11-07, user on r4: pair too far apart, castle off-centre, a bearer "teleporting as the camera moves", the camera
## lagging on a line then rushing, trumpets too fast, a crane where a fly-through was wanted, feet moving before the action)
- **Never key a character's position to the flying lens.** Offsets chosen "at right angles to the lens" must use ONE fixed reference
  point per take (relative to the subject's frame), or the character slides as the camera moves. Grep cast code for `cam.pos` used in a
  position (not a facing) and replace it.
- **A camera move starts ON the word that names the new subject** ("The priest ..."), lands ~1 s later, and holds that subject doing
  its action (singing) for ~20 f before the next move. A move that starts late has to rush and the subject is never seen.
- **An action beat needs time to read:** the horns got one slow descent + a creeping near-hold (<= 20 px/f) for the whole clause.
- **"Through the gate" = a fly-through, not a crane over it:** fly the lens through the opening over the heads (passage ~3.5 m up),
  under low overhead props (a canopy valance ~2.4 m: go under at 2 m), brake low facing the charge, then BACK away ahead of the
  runners through the same opening. Keep every look pointing one way (out of the gate): pure dollies, no turns.
- **Aerial of a place by the sea:** centre the PLACE (look at its middle) and get the sea from a higher elevation (~56 deg) and a wider
  lens, keeping the lens orbit over the water; aiming at the coast wall pushed the castle into the top third.
- **Props at rest on slopes are pitched to the ground**, levelling as they are lifted (a level box on a hill sinks a tenth into it).
- **Bracing / pushing extras stand still until their beat:** treading feet, shove cycles and strain start on the push, never before.
- **Atmosphere pass ("like the wife video"):** volumetric shafts ~1.0-1.25 x VOL_DAY by day, sun motes round every story place, lit
  lantern halos + floor pools in shaded passages, dust trailing crowds that run, grit/dust shaken by loud beats, wind leaves, a dust
  ring + cloud on impacts.
- **Whole-shot lens culling vs a fly-through:** `onLens` hides any card within 1.5 m of ANY lens point of the shot, so a flight through a
  crowded passage hid the hero on his coffin for the whole next shot. Leave the flight's frames out of the whole-shot path and cull
  near the flight only while the lens is near the card NOW (+-9 f, head-height window). After any new lens path, check the hero beat.
- **Low beams in passages:** find every lintel/beam the path crosses (Harald's leaf lintel at y 3.4) and cross ~0.6 m under it.
- **The prop culler (world.ts hideNear) has the same whole-shot trap:** a lens path through a passage deleted its vault for the entire shot.
  Any new fly-through must be excluded from BOTH culling paths (one shared `FLY_THRU` window in story.ts).
- **A hero standing on a box needs the lens above the box top** (~1.9 m for a 1.1 m coffin), or the box's near end hides his feet and
  he reads as standing behind it.
- **Impact FX:** a flat additive ray disc reads as a placeholder; dust puffs + the shake carry the impact.
- **Picking subtitle windows ("where needed"):** make every-6th-frame sheets of the finished cut with the caption band drawn (drawbox at
  65.5-74.5 % height), then caption only key lines (quotes, the hook, the setting fact, the payoff explanation) whose band is clear of
  bodies. Start a window on a caption's first word; if a sentence's first words sit over a body, drop the sentence (a half caption reads
  worse than none). Print the caption timeline (captionAt per frame) to catch 2 f flashes at window edges.

## User assets in USD / EXR (pudding, 2026-11-10)
- three 0.186 ships `USDLoader` (usda/usdc/usdz) and `EXRLoader`: no conversion needed. Load EXR with
  `setDataType(THREE.FloatType)` (bright HDRIs overflow half float). Take only geometry from photo-scanned USD props;
  rebuild the material with `twoTone` so it takes the toon light.
- Scatter grass clumps only where a lawn is the top surface: tag lawn materials `userData.lawn`, render a top-down float
  mask (ortho, near/far covering y -1..1) per view, place on a world-anchored jittered grid in the lens wedge. Force blade
  normals up, map the photo diffuse mean onto the painted lawn colour with a linear gain, keep height constant (mowed),
  put blades on NOINK, no blades on aerials. HDRI = day sky only; golden/night keep the gradient presets.
- Photo ground textures (glTF texture packs): use only the diffuse jpg; recolour onto the painted base (photo luminance x
  base colour, ~25 % photo hue) so floors stay in palette. Heavy photo trees: never one global meshopt pass on leaves
  (whole leaves vanish -> bare trees); split leaves into connected parts and simplify each alone (copy its vertices out
  first, or meshopt walks the full array per call). Leaves on NOINK, gain the leaf mean onto the crown green.
- User glb/gltf packs (Sketchfab): read license.txt first; CC-BY-NC* cannot go in the monetised channel (pudding r2
  dropped the 1978 Blazer), CC-BY needs a description credit. Prep with scripts/prep_props.py (base colour only), fit
  each kind to a real dimension (native units vary: cm, 1/100 m), drop non-object materials (car_scene chest/lantern/
  shadow), instance one InstancedMesh per part. Floors: sub-pixel speckle shimmers under the slow push (flicker_map
  peaks on the nearest floor) -> paint speckle >= 2 px at low contrast.
- Script-driven world check (pudding r4): walk the script line by line and list every set state it implies (e.g. "every
  store in town" = several store fronts; "out of pudding" = an emptied shelf; "so full he parks on the street" = a
  packed garage + the car moved). Build changing states as DYN groups the tour views toggle, not as separate copies.
- Python-patched TS: never put a `//` comment in the middle of a one-line statement you are replacing; it swallowed
  the rest of the line twice (unbalanced braces). Find it fast with a per-line brace / paren depth awk.
- Kit packs (one glTF of many pieces): bake a piece in the LOADED SCENE's world space, then bbox-fit it; baking in the
  node's own space drops the Sketchfab Z-up root rotation (buildings on their ends, planes on their noses). A shared
  atlas flagged BLEND turns every building into ghost glass: build those materials opaque.

- (Pudding r14-r16, 2026-11-10) NEVER append code after a `//` comment on one line, and never append a `// note` in the
  middle of a one-liner with more statements after it: three times the builder code after it silently vanished (a garage
  bulb light, the salesman's phone slot, a window mullion loop) and tsc stays green. Put notes in `/* */` or at line end
  after the last statement; grep `//[^"\`]*\b(B|BR|prop|slot|panel)\(` after edits.
- (Pudding r16) User-supplied glb packs often ship their own furniture/ground/cables (the gaming PC came with a desk
  slab + hanging cables). Print each part's world bbox + material/node name before fitting; drop the extras; and when the
  user gives a model for an object the set already has, REPLACE the old procedural one in place, don't add a second.

## Pudding test run (2026-11-10: a full storyboard animatic before the VO)
- A test run at estimated word times (3.7 words/s) catches framing and flow problems early; render it at 540x960
  (`--scale 0.5` + inputProps `post.dpr` .5, ~10 min for 71 s) and re-time to the VO later.
- Two canvases in one tab (dissolves) break any MODULE-level state a world build touches: a shared scene Group re-parents to
  the 2nd world (set pieces vanish from the 1st); a shader wrap applied to cached shared materials per build doubles (washed
  ground); TONE/CHAR uniforms set during React render let the 2nd canvas's light win. Fix: fresh groups per build, mark wrapped
  materials (`userData.xDone`), apply per-frame state in `useFrame(fn, -1)` per canvas. Symptom: render_qa pops at chunk joins
  (a fresh tab renders it right, a tab that already dissolved renders it wrong).
- Continuous takes split into ids: share ONE sun forward and count the slow push-in from the chain start, or the shadows and
  the lens jump at every id boundary.
- Hands on props (pudding hook v1 -> v2, user: "the hands are looking goofy"): `abs` world-pinned hands only for a grip that
  stays in the card plane (a pole beside the body, a wheel through a windshield). For reaches to things beside or behind the
  body (shelves, carts in depth), the elbow solver knots the arm (loops, T-rex hands, fists meeting at the belly). Stage the
  action across the picture plane (subject facing the lens, the source on one side, the target on the other) and drive the
  arms with designed shoulder-relative poses (tuck -> straight-out reach -> rake across the front), mixed with backOut.
  Keep props at head height off the side of the head: a shelf row in front of a card crosses its face.

## Pudding scene 1 (2026-11-10: the user's two shot notes for the hook built as two clips)
- **Narrow sets (a 2.4 m supermarket aisle) can't hold an orbit round a character.** Over the shelf, its top fills half the
  frame; inside the aisle the radius drops to ~1.4 m and the cart + body fill the frame, with the card leaning back at 60 deg.
  "Camera moves to the side" there = a sideways truck while the CHARACTER turns round to the lens through the prop's side.
- **Stage where the story object recedes BEHIND the subject** (he stops at the start of the shelf section, the stocked boards
  run away behind him on one side of the frame, the cart on the other). Stopped mid-section, his body + cart hid the boards.
- **Many props = InstancedMesh** (pudding packs.ts: 300 packs = 3 instanced parts, matrices per frame). Each prop has one
  lifecycle function `packAt(i, f)` (shelf -> flight -> cart -> flight -> pile -> belt -> hand -> bag); hide = zero scale.
- **"Every single" reads as quantity + an empty source:** all packs on the boards slide along the board edge to the hand
  (fast ease-in) and fly into a tower that rises over the cart rim; end on a short crane-up showing the bare boards.
- **A pile behind a counter must out-top the counter from the lens height.** Check it from the two-shot lens, not the
  overview: a 0.5 m heap looked fine from 4 m up and vanished behind a 1.05 m belt at eye level. Debug a "missing" prop
  with a one-frame high lens before touching code.
- **Portrait timelapse overview:** put the action along the frame's DEPTH (heap near the bottom, aisle mouths mid-frame,
  aisles going away up the frame), lens over open floor so no character or counter sits in the frame's bottom band; a trip
  may leave the frame edge and come back (that's not a teleport). A wide fov 66 is fine for the overview only.
- **White props in a heap read as rubble/snow from above;** give lids/tops the story colour (chocolate foil).
- Hanging signs (MeshBasic) cast big dark slabs on the floor under a high interior sun: turn their castShadow off.

## Pudding scene 1 v3 (2026-11-10: on the user's VO; "the timelapse is not following the person", "static", store light off)
- **A timelapse lens follows:** ride a rail = a monotonic ramp mixed with the subject's x smoothed over +-9 f (weight ~.8),
  look on the smoothed x, steep enough (look ~6 m ahead, 4.25 m up) to see into aisles. A fixed high view where he leaves
  the frame read as "static" and "not following".
- **The user's match dissolve (a time skip inside one place):** two canvases (pre/post states of the world), the lens at the
  SAME offset from the subject in both (lens + look), so the subject and the held prop keep their screen spot; the post
  canvas has him already where the skip puts him. 8 f linear.
- **backOut moves snap:** backOut's speed peaks at u = 0, so a drop keyed with it starts at full speed (render_qa "snap").
  Use an eased curve with a small overshoot (1.04 ss(u/.85), settle over the last 15 %), and leave from the still-moving
  previous lens, not a frozen copy of it.
- **A turn target that tracks a moving lens can swing the character AWAY mid-turn:** fix both ends of a turn (the lens at the
  turn's start and at the move's landing).
- **Crane starts:** check the subject's whole route against the lens path; a walk-in lens on his later route filled a frame
  with his body. Stand the lens off the route (~2.3 m clear).
- **Interior light:** ceiling point lights 4.3 m up give a warm overall glow, not pools (k 8 washed the floor); interiors
  get one teal/blue base + a stronger vignette (.34) instead. Remove set dressing (impulse racks) that blocks a staged view.

## Pudding scene 1 v4 (2026-11-10, user: "hands perspective", "camera perspective", transition, "not dynamic slowmo ... not
## a proper speed ramping")
- **Speed ramps = a world clock.** Key every action in world frames and map picture frame -> world frame with a rate curve
  (1x -> ramp -> 6-8x timelapse -> a hard brake into ~0.25x slow-mo on the hero beat -> ramp back). Solve the timelapse rate so
  the hero beat lands on its frame. Legs cycle on PICTURE time while the rate is high (7x world strides strobe). Sound
  follows: a rising sweep on the ramp-up, a falling sweep on the brake, stretched + pitched-down impacts in the slow-mo.
- **Hands holding a 3D prop:** shoot front-on at hand height with a long lens (fov 24-30 at ~3 m) and a real zoom; hold the
  prop at chest height, square to the lens. A close, high, wide lens looks DOWN on the prop while the card stays upright
  ("hands perspective").
- **A zoom through a match dissolve:** same offset + same fov curve in both canvases, then pull back to reveal the new place.
- **Two-shot spread:** at 9:16 two people ~3.5 m apart in depth and ~20 deg apart in bearing need fov ~58; check a still,
  the level-lens + shift framing differs from the bearing maths.


## Pudding whole-video r1 (2026-11-10)
- A "speed ramp" is the PICTURE clock only: run the world on W(f) (1x -> timelapse -> slow-mo -> 1x, solved so the slow-mo
  lands on its event) and keep the VO at 1x. The user rejected a ramped voice.
- "Side profile" on a held prop = a true bodySide card (cast.ts putSide, mirror for screen-left), not a front card turned
  90 deg; swap to it only while the prop is held still at the chest, swap back before the next reach.
- Piles of 3D props: a low wide mound (radius ~0.9 m, 3-4 layers). A narrow heap grows into a column that hides the faces
  behind it. Put it on the customer side of a counter when the user says "in front of" it.
- One Catmull-Rom spline through a close insert key overshoots past the subject (the lens ended inside a card). Build an
  insert as three pieces: fly in, hold (linear creep), rise out.
- Check every lens against the set's real extents before rendering: aisles run to the back wall (no cross aisle), garages
  and fences leave 1.4 m gaps, and a backyard fence placed between the orbit and the subject blocks the whole shot.
- Story props that must read get drawn big (insert cups at 1.7x) and given a repeated label panel so any side reads.

## Pudding whole-video r1 -> r2 (2026-11-10, user on r1: "ugly as shit", "nothing passes", dozens of issues)
- NEVER deliver without the every-5th-frame grid audit of the RENDERED video (ffmpeg select not(mod(n,5)), tile 12x4).
  Half-size stills at chosen frames hid: lenses through characters, bodies filling the frame with the head cut, 1-2 s of
  floor/wall/box flaps mid-move, a 1 s solid-blue fly-through, a cart rolling with nobody pushing it, a car through a car.
- Run scripts/pudding_lenscheck.mjs (copy it per short) before any render: it walks every frame's lens + stage without
  rendering and flags NEAR (card < 2.2 m with its head cut / < 1 m pass-through) and EMPTY (no card or car in frame).
  r1 had 615 flagged frames; r2 224, all deliberate (inserts, slot close-ups, pans between subjects).
- Framing rules that fixed r1: a card >= 2.4 m from the lens unless a framed face (head + shoulders); the look target is
  always a subject; no take under 1.5 s; the lens path stays >= 1 m from every card (step ASIDE away from the walker's
  next path, then follow); story props unlit-bright (MeshBasic cups, labels) so they read under a night grade.
- Speed: a walk cycle above ~1.8 m/s crosses the legs; slow the path or use the run cycle.
- Placeholder props get spotted at once: build each story set with a backdrop (fence, house wall, lawn), dressing
  (umbrella, string lights, cooler, chairs) and texture (plank/rib canvases), never a bare cylinder in an empty field.

## Pudding whole-video r3 (2026-11-11): REJECTED, no new rules
- r3 broke §12 (Harald scene-by-scene) again: I re-staged every scene with my own angles instead of the user's camera words in
  out/pudding/PLAN_v2.md (no shot of him getting out of the car -> I showed it; "dynamic, not one angle" neighbours -> one static angle;
  "follows behind" manager / sneak -> I banned back views; counter-POV truck left for the timelapse -> a fixed lens). The fix is the
  existing rules: the user's storyboard literally, one scene per clip, wait for notes. Never write a workaround as a lesson.
