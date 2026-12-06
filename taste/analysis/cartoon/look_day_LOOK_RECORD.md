# LOOK RECORD: why our shorts looked like toys, and what fixed it (two sessions, 2026-11-21)

The full record of the look work, from the first question to the last note. Nothing here is in a skill yet: the user
said "dont write it in the skill yet" (2026-11-21). The draft rules are in section 4, ready for their yes.
Kept copies of the working files and the test pictures: `out/look_day/street/KEEP_2026-11-21/` (do not clean it up).

## 1. The job
The user asked why our videos do not match the look and quality of the four references and wants the toy / plastic /
cartoonish look gone for good; they are tired of fixing every video.
- The four references (`cartoon-short/Reference videos (2 channels)/`): Cart ("How One Cart Stopped an Entire Army"),
  Samurai ("Why Samurai Feared The Flying Thunder"), Sniper ("The Deadliest Sniper Never Used a Scope"), Train Sand
  ("Why Every Train Carries Sand").
- Also used as a reference in session 2, same channel, same look, wood + rock + dirt in daylight: "How Mine Salting
  Worked" (frames `out/look_day/ref/mine_*.png`). "Could Prime Hitler Beat Stephen Hawking in a Western Duel" is a
  different, flat 2D style: not a reference for this look.
- How the user wants to be answered: plain words about what is on screen, verdict first, no brightness or saturation
  numbers, results as side-by-side pictures, no "isn't X, it's Y" sentences. For tests: small check frames only, no
  full-size render ("you do not need to render dude, since i can see when you check the frames anyway").

## 2. Where it stands now
**LATEST (end of 2026-11-21): the user's verdict on the street as it now is: "not exactly but decent enough a little
better out from the toy look". This state is the one frozen in `street/KEEP_2026-11-21/`.** It is every step of
section 3 stacked: weathered materials, crooked build, fronts sized to the people, depth, the guide (one sun, shadows
from across the street, wear with a cause, broken boards, a step, dirty glass, road wear, sand drifts) and real wood
grain on the wood near people. Only small frames and one sharp crop exist; no whole frame was rendered after the wood
grain change, and no full-size render at all.

The Bell street still (frame f210), rebuilt in Blender. After the last change the user said **"feels better"**.
Current state = weathered materials + crooked hand-built parts + fronts sized to the people + depth (note 12) + the
guide step (note 13: one sun, shadows from across the street, wear with a cause, broken boards, a step); newest test
pictures `street/g8/GUIDE2_TEST.jpg` (whole frame) and `street/h2/WOOD_BEFORE_AFTER.jpg` (the wood by the sheriff). Small test frames only:
`street/s1e/SCALE_TEST.jpg` (shot camera and close), state of the files = `street/KEEP_2026-11-21/`.
No full-size render of this state exists. Depth (note 12) was then tested on top of it: `street/d3/DEPTH_TEST.jpg`,
shown, AWAITING the user's verdict.

## 3. Everything that happened, in order, with the user's words

### Session 1 (the long session; details also in memory `tent-look-test`, `daylight-look-test`, `bell-street-rebuild`)
1. First answer to "why don't we match" was brightness averages and black levels. User: "you are still going on the
   technical stuff dude brightness dark areas? jeez". Lesson: talk about the pictures.
2. **Samurai tent test** (`out/look_tent/`, target frame `ref/tent_10.5.png`), about 25 rounds:
   - r7 (plain colour, rounded boxes, an even fill light): rejected. "doesn't match a single bit ... the props look
     plasticky, the tent build is stiff, the room [in the ref] is lit naturally by the light sources ... ours looks flat".
   - v2 (lamps as the light, cloth that sags, lathed props): "closer but not yet, the lighting is still harsh and
     everything still looks like a toy world which I want to avoid fully."
   - v3 (real photo texture sets through `stylize_tex.py`, real-size edges, Standard view): "better this time" but
     "the lights are too much powerful ... look at their light range" and "some elements still have that toy look".
   - v4 (lamps cut to about a quarter, armour built from a suit's real parts): "looks right but what about the
     characters' light, they need light too and only on them."
   - v5 (a far key light only on the characters): "no that's bad, learn properly."
   - Measured on six reference scenes (dim tent, dark night field, sun, gate shade, train): the characters' faces are
     the same flat white everywhere, no shading, no glow. They are not lit by the scene at all.
   - v6 (`v6_r2/`): characters show their own drawn colours, no lamp on them, the finish skips them. Accepted
     ("looks right"; later "the characters were right").
3. **Harald road relight** (`out/look_day/final/`): "that was already approved, you should have used Bell and Heist."
   Lesson: test on the shorts that looked wrong, never on an approved one.
4. **Bell f210 + Heist f410, relight only** of the exported three.js sets (`out/look_day/final_bh/`): rejected hard,
   "cartoonish as fuck, toy story". Lesson: a relight of an exported three.js set fixes nothing; the engine's sets
   are flat boxes with pictures of planks on them.
5. **Bell street rebuilt from 2,147 real parts** in Blender (`street/final/`): "nope the colors aren't vibrant". No
   complaint about the build. Then the user asked for a handoff.

### Session 2 (this one: colour, then everything it uncovered)
6. **Bright paint** (`street/candy_rejected/`, colours `bs_surfaces_v2_candy_rejected.json`): every front its own bright
   colour, green doors, green wagon with red wheels, softer shade. User: **"its looking cartoonish again, either the
   world is too small making it look like a miniature or somethings is more wrong"**.
7. **Rich natural wood** (`street/rich/`, colours `bs_surfaces_v3_rich_rejected.json`): after checking the Mine video I
   made all wood a deep clean orange-brown. I also blamed the camera (high, wide, small sheriff) and tested a close
   eye-level framing (`street/eye2/EYE_TEST.jpg`). User: **"no its the world, those materials look like toys"**.
   The camera reading was wrong. The deep orange target had been sampled from a lamp-lit interior; in daylight the
   references' wood, rock and dirt are pale and natural.
8. **Weathered materials back + colour from the light** (`street/m2e/MATERIALS_TEST.jpg`): the first weathered colours,
   boards that differ, dark joins, worn paint, no shine; deep blue sky, warm sun, cool shade. User: **"i think the issue
   is symetry everything is almost perfect"**.
9. **Crooked, hand-built** (`street/w2e/CROOKED_TEST.jpg`, `w2e/CLOSE.jpg`): every board off, signs and windows
   off-level, fronts and posts leaning, porch roofs sagging, props tilted. User: **"also i still think its scaling issue
   because compared to the people the world seems pretty small and also some elements are bigger than they should be"**.
10. **Fronts sized to the people** (`street/s1e/SCALE_TEST.jpg`): fronts wider, storeys / doors / windows taller, props
    keep their size, sacks smaller. User: **"feels better"**, and then their own two findings:
    - "now what i feel is that the animations are done in 3.js and the entire world is built properly in blender";
    - "there are a lot of volumetric effects, fog and dust or something, particles that creates depth, ohh yes our
      videos lack depth, natural depth. now i see, watch any video, if it dont have natural focals then it will look
      like toy and small".
    Checked on Cart, Mine, Samurai and Sniper frames: true. Something sits near the lens (grass blades, rocks, a lamp),
    the subject is crisp, the far end is softer and paler, and there is air you can see (dust clouds, smoke, glow,
    haze). Our street is equally sharp and clear from the lens to the last building. NOT yet tested on our own frame.
11. User: "dont write it in the skill yet but from the previous session till this write everything and keep it so we
    don lose anything" = this file.

12. User: "Yes, test depth". **Depth test** (`street/d3/DEPTH_TEST.jpg` = without | with | Cart ref; small frame only):
    natural focus on the sheriff (the far end and anything near the lens go soft), dry grass close to the lens in the two
    bottom corners, the far end of the street paler step by step (starting behind the sheriff), sunlit dust hanging
    around the wagon, along the shaded porches and across the street. First tries and why they failed: one dust veil
    over the whole road washed the entire picture grey (the refs keep the front clean and put dust in separate clouds
    further back); dust the colour of the sand does not show on the sand, only in front of something darker (the kick
    of dust at the sheriff's boots is still invisible). AWAITING VERDICT.

13. User sent a guide, "How to Make Blender Environments Feel Less Like Toy Worlds" (kept as
    `out/look_day/GUIDE_less_toy_like_environment.md`): "try this and implement on that scene". Done one category at a
    time, as the guide says (`street/g6/GUIDE_TEST.jpg` = before the guide | after, shot camera | after, close | mine
    ref; `g6/GUIDE_CLOSE.jpg`; steps g0, g2, g3, g4, g5). AWAITING VERDICT.
    - Scale / proportions (guide §1): already done in note 10. One difference kept on purpose: the guide says real-world
      sizes (door 2 m); our doors and fronts are bigger than real because our people are twice as wide as real people.
    - Camera (guide §3): the shot's own camera is untouched (high, wide); depth of field made subtle as the guide says.
    - Lighting (guide §4): the fronts across the street (never seen) now throw their shadows over the road, so the front
      of the frame lies in cool shade and the sheriff and the fronts stand in the sun. FOUND WHILE DOING IT: the sky
      photo used for fill light has its own sun in it, from another direction, so every render since the first build
      was lit by TWO suns (grass shadows pointing the wrong way, shade that was not shade). The second sun is now cut
      out of the fill (`BS_SKYCLAMP`) and the fill rebalanced.
    - Wear with a cause (guide §2, §5): street dust thrown up onto the bottom metre of walls, doors, posts, crates,
      barrels, wagon and wheels; rain streaks running down the walls.
    - Big detail and connection (guide §5, §6): a board broken off here and there, some windows boarded up with two
      planks, a worn step from the street up to the hotel's boardwalk.
    - Not done from the guide at this point: see note 14 for the rest; still not done after it: a lower camera, sand
      drifted against the walls themselves.

14. User: "Yes, do them" (the rest of the guide). Added (`street/g8/GUIDE2_TEST.jpg`, `g8/GUIDE2_CLOSE.jpg`): a film of dust
    on the window glass, thicker low on each pane, a few panes cracked; the road in big lighter and darker patches with
    a damp dark spot where the trough spills and dried-mud cracks in a small ring around it; sand drifted against the
    crates, the trough legs, the hitch posts and the pole; the boardwalk paler along the middle where boots go; shine
    that varies across every surface. WRONG FIRST TRY: mud cracks as big even tiles over the whole foreground read as
    paving (`street/g7/`); cracks belong small, uneven and only where water dries.
15. User, mid-work: **"the wood near him feels too smooth"** (the crate and trough by the sheriff). Three causes, all mine:
    the texture step smooths the photo's grain away, I had halved the surface relief in the materials round, and a dust
    cloud placed at his boots sat right on that wood and washed it soft. Fix (`street/h2/WOOD_BEFORE_AFTER.jpg`, that
    part of the frame at full sharpness): grain kept in the textures of crate, trough, post, wagon, wheel, barrel, deck
    and pole (`--smooth 0.3 --light 0.85`), finer denser grain and more than twice the relief on them, nail heads on
    the crates, less dust on crate and trough, the boot dust moved behind him. AWAITING VERDICT.

16. User on that fix: **"i meant the texture of the wood"**. I had answered with relief, nails and dust; they meant the
    surface picture itself. Cause, seen by laying the files side by side: `stylize_tex.py` turns the wood photo into a
    smooth beige blur with only the plank lines left (its edge-keeping blur wipes the grain, whatever `--smooth` is set
    to), so our wood had no grain to see; the references' planks have bold long streaks. Fix
    (`street/h3/WOOD_TEXTURE_BEFORE_AFTER.jpg`): the wood near people (crate, trough, posts, wagon, wheels, boardwalk,
    barrels, pole) and the two bare-wood fronts now use the streaky `dark_wood` photo with its grain KEPT and made a
    little bolder, only recoloured onto our weathered colours (`"--grain", "1.5"` in `bs_surfaces.json`, handled in
    `bs_tex.py`, not in the skill's script); grain runs along each board.
    **USER VERDICT: "not exactly but decent enough a little better out from the toy look so write this in the frozen
    one".** So: accepted as a step forward, not as the final wood. What "exactly" would be was not said; do not assume.

## 4. What we learned = the DRAFT RULES (not in any skill; change the skills only on the user's yes)
Each line says how it was proven.
1. **Who builds what.** three.js makes the people, the acting, the camera and the timing, on a plain stand-in world at
   the true sizes. Blender builds the world itself, place by place, from real parts. The three.js set is never exported
   as the Blender world; only the camera, the people and the moving props are replayed onto it. (Proven: notes 4, 5, 10.)
2. **Built from parts.** A wall is separate lapped boards, a window is casing + sill + glass + blind, a porch is
   planks + posts + beam + roof boards, a wagon is boards + stakes + spoked wheels. Never a box with a picture on it,
   never a rounded one-piece shape. Real-size edges of a few mm, thin poles. (Proven: tent v3-v4, note 5.)
3. **Materials stay weathered.** Real photo texture sets (`textures and Models/`, Poly Haven) through `stylize_tex.py`
   onto our colours, their grain as bump. Never make a surface vivid by cleaning and strengthening its colour: that is
   plastic. Boards differ from each other (some pale and sun-bleached, some dark), joins are dark, paint is worn and
   chipped, wood has no shine. (Proven: notes 6, 7, 8.)
4. **Colour comes from the light and the sky.** Deep blue sky, warm strong sun, cool shade, clothes and one or two
   painted props carry the strong colour. A whole frame of the references can be one warm colour family and still read
   vivid. In daylight their wood, rock and dirt are pale and natural. (Proven: notes 6-8, Mine frames.)
5. **Hand-built, never ruler-straight.** Boards sit off in angle, size and spacing; windows, doors and signs hang
   off-level; fronts and posts lean; roofs sag with ragged edges; props are tilted, sunk into the ground and parked at
   an angle. (User's own finding, note 8-9; the Mine sign, cart and shack show the same.)
6. **Sized to the people.** Our characters are a normal person's height but about twice as wide in head and body. Doors,
   windows, storeys and fronts are built bigger than real so a hat is not as wide as a doorway; props people handle
   (crate, barrel, wagon, trough) stay real size, so they do not dwarf the buildings. The three.js stand-in world must
   already be at these sizes, because the people walk through those doors there. (User's own finding, note 9-10.)
7. **Characters show their own drawn colours.** No lamp lights them, no glow, crisp outline; the finish (softening,
   glow, darker edges) skips them through a character mask. (Proven: tent v5-v6, six reference scenes.)
8. **A place is lit by what is in it.** Interiors: only the lamps, the doorway, night through cloth; lamps are weak and
   local; never an even fill from everywhere. Outdoors: a strong sun with clear shade and the sky filling it.
   (Proven: tent r7-v4, note 5.)
9. **Standard colour view.** The AgX view turned every red salmon pink and erased the lamps' warm glow. (Proven: tent v3.)
10. **Depth in every shot.** Something near the lens, the subject crisp, the far end softer and paler, and air you can
    see: dust under feet and wheels, smoke, haze, motes. Without it the world looks toy and small. (User's own finding,
    note 10; seen in the references; first test on ours = note 12, verdict pending.) The front of the frame stays
    clean and contrasty: haze starts behind the subject, dust sits in separate sunlit clouds in front of something darker.
12. **One sun.** A sky photo used for fill light must not carry its own sun when a Sun lamp is the key; cut it out or
    the world has two suns. (Found in note 13; the skill already says this for a Nishita sky, not for a sky photo.)
13. **Light is uneven.** Things outside the frame throw their shadows into it (the buildings across the street, a
    tree, a roof), so part of the frame is in shade and the subject stands in the light. (Guide §4, note 13.)
14. **Wear has a cause.** Dust low down where the street throws it, rain streaks down walls, worn paths where feet go,
    a broken board or a boarded window here and there; never random noise everywhere. (Guide §2, note 13.)
15. **One continuous place.** Things connect: a step from street to boardwalk, grass along edges, dust around a wagon,
    shadows falling onto neighbours. (Guide §6, note 13.)
16. **Wood near people is rough.** Props and boards close to the lens keep the photo's grain, knots and gaps, with real
    relief and nail heads; smoothing the grain away or lowering the relief makes sanded toy blocks. Nothing hazy (dust,
    glow) sits in front of the subject or the things beside it. (User's notes 15-16.) The skill's `stylize_tex.py`
    blurs wood grain away: for wood, keep the photo's grain and only recolour it (contradicts `blender-cartoon-look` §2
    "photo grain out"; propose, change the skill only on the user's yes).
11. **How to work.** Change one category at a time (guide §7). Look at the reference frame first, up close and side by side, before building; a guess gets
    "learn properly". Test on a short that looked wrong. One change at a time, small frames, the user's verdict after each.

### Where each draft rule would go, and what it replaces
- `~/.claude/skills/blender-cartoon-look/SKILL.md`:
  - new top section for rules 1, 5, 6;
  - §2 Surfaces: "Surface colour = the engine's painted textures ... Never swap an engine texture for a downloaded
    photo set" and the surface table rows "painted (engine)" are replaced by rules 2-4;
  - §3 Characters: "diffuse-lit + an emission floor of 0.12-0.15", the character key light and "saturation x1.3 in the
    comp" are replaced by rule 7;
  - §4: "AgX Medium High Contrast" is replaced by rule 9; rule 8 added;
  - §5 Depth: "Depth blur only on the far background ... Wides fully sharp" is replaced by rule 10;
  - §8: "the union set once as `full/set_full.glb`" (the exported set) is replaced by rule 1.
- `.claude/skills/cartoon-refined-production/references/CORE.md`: §6 the bullet "depth blur only on the far background, haze only
  at real distance" is replaced by rule 10; rule 6 added to §6; §1 "three.js is the blockout" gains "at people-size;
  the world is rebuilt in Blender, never exported".
- Pipeline stage files (`/cartoon-auto`, `/cartoon-fast`, skill `cartoon-refined-production`): need a "build the place
  in Blender" step. Not read yet, no wording drafted.

## 5. The street: files, how to run, the dials
From `cartoon-short/`:
`BS_OUT=out/look_day/street/<name> BS_SCALE=40 BS_SAMPLES=64 bash out/look_day/street/run_street.sh` (about 30 s);
full size `BS_SCALE=100 BS_SAMPLES=128` (about 5 min). Renders are processor-only (`cy.device = "CPU"`): the V-2 film in
another session holds the GPU and `out/.render.lock`; never start a GPU render beside it, never delete that lock.
- `street/bs_build.py` = the scene (camera and people come from the shot: `out/look_day/bell_x/bl_0210.json`).
  Older states: `bs_build_straight.py` (before the crooked change), `bs_build_smallworld.py` (crooked, before the resize).
- `street/bs_lib.py` = helpers and the `painted()` material (first version: `bs_lib_v1.py`).
- `street/bs_surfaces.json` = colour per surface. `bs_surfaces_v1_muted.json` = the first set; `_v2_candy_rejected`,
  `_v3_rich_rejected` = the two rejected sets. After changing a colour delete `street/tex/st/<name>.png` and run
  `python out/look_day/street/bs_tex.py`.
- `out/look_tent/lt3_post.py` = the finish (soft copy, glow, darker edges; skips the people through `mask.png`).
- Dials (env vars, current defaults): `BS_WONK` 1.0 how crooked (0 = straight); `BS_BSX` 1.5 fronts wider,
  `BS_BSZ` 1.3 storeys / doors / windows taller (1, 1 = the first small world); `BS_SUN` 6.2, `BS_SUNC` #ffdfae,
  `BS_ANGLE` 2.5, `BS_SUNDIR` -0.35,0.72,0.6 the sun; `BS_SKY` 1.0 sky fill, `BS_FILLSAT` 2.2 + `BS_FILLHUE` 0.53 cooler
  shade; `BS_SKYCAM` 2.2, `BS_SKYSAT` 2.0, `BS_SKYVAL` 1.0 the sky the lens sees; `BS_EXPO` -0.5; `LT_DIFF` 0.08 haze of
  the finish (the tent keeps 0.16); `BS_CAM="dist,height,lens,shift_y[,side]"` a test camera only, never the shot.
- What `painted()` does now: each board its own strength of colour and its own light / dark, a wide and a tight shadow
  where parts meet, half the bump, almost no shine on anything that is not metal, glass or water.
- Depth (added after the record was first written): `street/bs_haze.py` + a third quick render `depth.png` (how far
  everything is) make the far end paler in the finish. Dials: `BS_FSTOP` 0.6 natural focus on the nearest person (0 = off),
  `BS_NEAR` 1 grass near the lens (0 = off), `BS_DUST` 1 dust clouds (0 = off, higher = thicker), `BS_HAZE` 0.7 how pale
  the far end gets (0 = off), `BS_HAZED` 24 how fast, `BS_HAZE0` 8 metres with no haze, `BS_HAZEC` its colour. The frame
  without depth = `street/s1/`. A small frame now takes about a minute.
- Guide step (note 13) dials: `BS_SHADE` 1 the fronts across the street (0 = off), `BS_GRIME` 1 dust low down + rain
  streaks (0 = off), `BS_BROKEN` 1 broken boards, boarded windows, the step (0 = off), `BS_SKYCLAMP` 4 cuts the sky
  photo's own sun out of the fill. Defaults moved with it: `BS_SKY` 1.4, `BS_FILLSAT` 1.6, `BS_FSTOP` 1.0, `BS_HAZE` 0.5.
  Files before the guide step: `bs_build_before_guide.py`, `bs_lib_before_guide.py`.
- Later dials: `BS_FINE` 1 dirty glass, road wear, sand drifts, boardwalk path, varied shine (0 = off);
  `BS_BORDER="x0,y0,x1,y1"` renders only that part of the frame (shares of the frame, y from the bottom), use it with
  `BS_SCALE=100` to judge a surface at full sharpness in about 90 s. Files before these steps: `bs_build_before_fine.py`,
  `bs_lib_before_fine.py`.
- Depth traps: a dust cloud is a box; the surfaces' crevice shading drew every box as dark lines on the ground until the
  boxes were hidden from shadow rays (`visible_shadow = False`); the dust objects are hidden for the mask and depth renders.
- Traps met: thin parts lying on each other (glass, blind, sign back, door panels) must not be tilted one by one or one
  cuts through the other as a dark wedge; crooked roof boards must overlap or the sun leaks through as bright streaks;
  a colour sampled from a lamp-lit interior is not a daylight colour; taller fronts leave almost no sky in the shot's
  own camera; the character cards throw almost no ground shadow (flat cards, the shadow falls behind them).

## 6. All tests and verdicts
| Test | Folder | Verdict |
|---|---|---|
| Samurai tent, built from scratch | `out/look_tent/` (final `v6_r2/`) | "looks right" after about 25 rounds |
| Harald road relight | `out/look_day/final/` | wrong target, it was already approved |
| Bell f210 + Heist f410, relight only | `out/look_day/final_bh/` | "cartoonish as fuck, toy story" |
| Bell street rebuilt from parts | `street/final/` | "nope the colors aren't vibrant" |
| Bright painted fronts | `street/candy_rejected/` | "cartoonish again ... miniature" |
| Rich orange wood + eye-level camera idea | `street/rich/`, `street/eye2/` | "no its the world, those materials look like toys" |
| Weathered materials, colour from light | `street/m2e/` | "the issue is symetry, everything is almost perfect" |
| Crooked, hand-built | `street/w2e/` | "its scaling issue ... the world seems pretty small" |
| Fronts sized to the people | `street/s1e/` | "feels better" |
| Depth: focus, near grass, haze, dust | `street/d3/` | no verdict given |
| The guide, both passes | `street/g6/`, `street/g8/` | no verdict given; mid-work: "the wood near him feels too smooth" |
| Rougher wood: relief, nails, dust moved | `street/h2/` | "i meant the texture of the wood" |
| Real wood grain on nearby wood | `street/h3/` | "not exactly but decent enough a little better out from the toy look" |

## 7. Not done, do not assume
- No skill file was changed in either session. The draft rules of section 4 wait for the user's yes.
- Depth (rule 10) has had one test (note 12), verdict pending; the dust reads as haze, not as distinct clouds; no motes,
  no smoke, no light shafts yet; the people are not hazed (the finish skips them).
- No full-size render of the current street; only 40 % check frames.
- "Some elements are bigger than they should be": I only guessed which (props against the fronts, the sacks). The user
  has not named them. Candidates not touched: the signs, the crate in front, the clumps in the sand.
- The sand is untouched since the first build: smooth even mounds, the wagon ruts do not read as two tracks.
- The character cards throw almost no shadow on the ground; the front crate hides the sheriff's lower legs.
- Only one Bell frame has been rebuilt. Heist has not. No whole film has been made this way.
- The pipeline does not yet have a "build the place in Blender" step; the film half still replays an exported set.
- The "picture playbook" (studying the four references shot by shot for what each shot SHOWS) was proposed in session 1
  and never started. The user's very first complaint was shots of people standing in a room while the voice tells the
  story; only the look has been worked on.
- Choices in the street the user has not ruled on: the sun moved to the street side; added a hitching rail, sacks, one
  barrel, one crate, a barber pole, a HOTEL sign, weeds and stones.

## 8. Memory notes with the same facts
`the-four-refs`, `plain-talk-on-style`, `tent-look-test`, `daylight-look-test`, `bell-street-rebuild`,
`natural-depth-and-air`, `threejs-animates-blender-builds-world`, `look-record`
(in `~/.claude/projects/E--Script-automation-workflow-folder-the main project/memory/`).
The older `out/look_day/HANDOFF.md` is the first session's handoff plus my running notes; this file replaces it as the
place to start.
