# Character motion study (2026-11-05), rickclip3000 refs at 30 fps

Tools: `out/motion/strip.py NN first count step cols thumbw out.jpg [x y w h [grid]]` (labelled frame strips),
`track.py` / `tm.py` (head trackers; camera moves in most shots make absolute bob numbers unreliable, so the numbers below
are read frame by frame from 1-step strips). Strips live in `out/motion/study/`. Earlier measured numbers (blinks, darts,
accent bob, startle take, walk bob ~4 %, rock +-3.5 deg) stay as in the skill's `ref2/reports/acting.md` and LESSONS.md.
Everything is animated on ones; no squash/stretch of heads.

## Walks
- **Front walk toward a backing lens** (13 f492-517, the boss): 16 f cycle (8 f per step). Body rocks onto the stance leg
  each step, head moves with the body (no wobble of its own), hat rigid. The free arm swings with a BENT elbow: the hand
  travels from the belly (forward) to beside the hip (back) and the elbow sticks out; it trails the legs by ~2 f.
  Expression swaps happen mid-walk with one in-between mouth frame (505).
- **Stroll 3/4** (12 f1080-1138): ~10 f per step, legs cross a little in front, arms swing with a soft elbow, the hand
  passes in front of the body; small bob.
- **Carry walk, 2D side** (16 f130-188): long stride, legs open to a wide V at contact, ~12 f per step, body leans
  forward ~10 deg, the jar rides with the torso (no lag), head bobs with the body.
- **Hurried shuffle** (15 f640-698, cowboy): short fast steps, contact every 4 f (8 f cycle), upper body nearly rigid,
  slight forward lean, hands stay on the belt; only the legs move fast.

## Runs
- **High-knee run** (05 f262-285, pirate): ~12 f cycle; the swing knee comes up to hip height with the foot dangling
  below it, the stance leg straight; arms bent and pumping; body upright, bobs on every step (lowest at contact).
- **Gallop** (04 f840-863, 3D horse): ~9 f cycle; the jockey is crouched and nearly rigid, only bobbing with the back.

## Stops, sits, rises
- **Sit-down slide** (04 f638-653, farmer onto a crate): ~12 f. f642 turns front (2 f), f643-647 the hips DROP with an
  ease-in (accelerating, no anticipation) while the knees bend out, f646-647 the seat lands, f648-650 the feet slide
  forward and the knees splay (relaxed), the head sinks and tilts ~10 deg, settles by 650 and holds (no bounce).
- **Stand up from a crouch** (13 f54-63): ~7 f, the body rises with an ease-out, no overshoot.

## Laughs (secondary motion on the hat)
- **Laugh with hat hops** (04 f122-145): 126-128 slight head tilt, 129 eyes squint, 130 the laugh face; the head bobs on
  a ~4 f beat and throws back; the arm on the far side swings up (touches the neighbour). The HAT LEAVES THE HEAD:
  f133 lifts, rises to ~0.5 HH above the crown by 136-137 while turning ~20-30 deg, comes down 138-141, lands tilted on
  142 and hops again 143-145. Each hop ~8-9 f (up 4, down 4), rotation alternates sides.
- **Court laugh** (07): bodies rock 13-17 deg on a ~10 f beat (already in the engine as laughAct).

## Startles
- **Shock, hat flies** (13 f1617-1633): 1617 calm, 1618 shock face + arms fly up + the hat is already off (1 f). The hat
  rises ~0.6 HH by 1620, then drifts sideways ~1.5 head widths by 1626 while tumbling ~15 deg per frame, out of frame
  by 1629 (no fall back inside the shot).
- **Panic point** (07 f136-158): the arm shoots out in 2 f (144-146), held with a small jitter, sweat drops.
- **Fear tremble** (15 f470-500): body +-2-3 px alternating every frame, knees knock.
- **Plank fall** (15 f504-528): the body tips like a plank, accelerating over ~10 f, hits at 518, slides 4-6 f in dust;
  the hat leaves on the first frame and floats.

## Idles and props
- **Excited knee bounce** (12 f546-598): knees flex and straighten on a ~6 f beat while the hands work a panel.
- **Joy bounce** (03 f796-830): whole body bobs on the knees ~6-8 f while tickets fly.
- Held props ride with the hand/torso rigidly (16 jar, 04 toothpick); the cane (13) plants and swings with the arm.

## What the engine lacked (catarmy r15) -> the motion test (src/videos/motion)
1. Walk arms: the hanging-arm swing was ~3 cm; refs swing the hand ~0.2 HH with a bent elbow, lagging ~2 f.
2. Stops: walkers froze into "stand"; refs plant, dip and settle (spring, ~8 f) and the arms swing out their momentum.
3. Hats only follow blinks; refs pop hats off on laughs (hops) and startles (flies off, tumbling).
4. Runs used hanging arms; refs pump bent arms with high knees.
5. No stand -> sit transition; refs drop with an ease-in onto the seat and slide the feet out.

## Test render v1 (2026-11-05): out/motion/final/MotionTest_2K.mp4 (1440x2560, 180 f, SFX -19 dBFS)
Composition `MotionTest` = `src/videos/motion/` (a copy of catarmy r15; catarmy itself untouched). One take on the street:
f0-40 stroll at a backing lens (16 f cycle, bent-elbow arm swing passing in front of the belly, arms trail 2 f) -> plant,
dip 8 f, arms swing out their momentum (damped, ~16 f) -> f70 dart + head turn on a blink -> f86 the runner (high-knee
run, pumping bent arms) trips: plank tip with ease-in over 11 f, 6 f dust slide, shako pops off and tumbles down over
22 f -> f89 startle -> f99 hold-in tremble -> f108 laugh: head bobs every 4.5 f, body rocks, point + belly hand, hat
hops off the head 4 times (9 f hops, alternating spin) -> f150 collapse: hips fall with an ease-in over 9 f, knees fold
out (IK), feet slide out, a last hat hop on the landing, laughing on the ground.
New engine options (toon.ts FrontOpts): `hat` [dx, dy, spin] | null, `armSwing`, `splay`; sit with `splay` = continuous
IK legs; `hatAlone()` fx card; run arms = `pump()`. cast.ts Opt: headUp, hat, armSwing, splay, roll, lift.
QA: black/white/frozen/pop PASS. Push-in 45 % (< 65 %): the walk section tracks the walker, no push. "shot-2 glide" is
a bench-only check (n/a). Not done: Opus verifier, skill/LESSONS update (waits for the user's verdict).

# Round 2 study (2026-11-05, user: "a lot of micro movements in the refs, especially 04 and 13; facial expressions and
# talking; use the Dragon Ball video" = ref 07 The Ancient Jar, the eight dragons holding balls)
Strips in `out/motion/study2/` (t* = talking faces per frame, b13 = bend-to-peer, m04 = mirror lift, e07 = emperor laugh).
`mouth.py` measures mouth-shape holds, `tm.py` tracks parts (relative to the body = the character's own motion).

## Talking (04 clerk f1240-1275, 04 mocker f326-372, 07 inventor f96-149, 07 guard f1252-1305, 13 boss f1396-1432)
- **Mouth shapes are visemes held 2-4 f** (median ~3 f), never a new shape every frame: closed/flat (between words, 4-6 f),
  small open, mid open with tongue, wide D with tongue (stressed "a"), round O ("o/u/oo" words: 04 f1259-1262, 07 f121),
  a flat teeth band (s/e/ee: 04 f1250-1255). The mouth keeps the expression's character: a smirker talks out of the
  side of his mouth (mouth shifted toward his smirk side, 04 mocker; toothpick rides the jaw every frame).
- **Brows lift ~3-5 % HH on the stressed open vowels** and drop back (04 clerk f1257-1262).
- **Head while talking**: on the phrase start the head dips ~4 % HH in ~6 f (ease-out) and then rises slowly ~3 % over
  ~20 f (chin up through the line; 04 mocker f326-332, 13 boss f1390-1410). Small accent pops on stressed words. Tilt
  drifts only 1-2 deg. No constant wobble.
- **Expression changes every ~10-12 f on phrase beats while talking, each hidden in a 3-4 f blink** (07 inventor: stern
  -> wide on "this ever", blink, -> stern on "falls", blink, -> wide on "out", blink, -> sweat on "run").
- **Wink** on a punchline (07 guard f1278-1280: one eye shut, the other half lid, mouth smirk), then a laugh face
  (crescent eyes + grin) when he finishes the joke (f1297).
- Gestures are held during a line; they change only on phrase beats (07 inventor's pointing hand).

## Listening (13 engineer f1396-1432, 04 listener f750-811)
- The listener is not frozen when near the lens: small head dips/nods ~2-4 % HH, 6-8 f, at the speaker's phrase ends,
  and one bigger dip with a blink on the punch word (13 f1419-1423). Gaze stays on the speaker. Far listeners are frozen.

## Body acting
- **Gesture lift** (04 mirror f297-312): the hand rises from the chest in a ~6 f arc (ease-out) beside the head, the
  prop turns to show its face on arrival (1 f), then 3-5 f of settle wobble (+-4 deg). A blink hides the start.
- **Bend to peer** (13 f421-470): startle eyes in 1 f, a 2-3 f lean, then the body bends ~55-60 deg forward in ~5 f
  (hat rigid on the head), holds ~30 f while the head drifts 2-3 deg and the eyes squint, then straightens in ~5 f.
- **Laugh burst** (07 emperor f176-199): 4 f scrunch (squint lines, lips pressed down), then crescent eyes + teeth grin,
  the head tips BACK and to the side progressively (~15-20 deg over 10 f), a hand comes to the belly, the whole body
  leans ~15 deg, tears fly from the eye corners once the laugh is established (f195+). Crown/hat rigid on the head.

## Test render r2 (2026-11-05): out/motion/final_r2/MotionTest_r2_2K.mp4 (1440x2560, 240 f, voice + SFX)
New in the engine copy (src/videos/motion): mouthData `visemeAt` (vowel-group slots >= 2 f, O / teeth / open shapes,
shut between words, lips on m/b/p) + `lineWords`; toon.ts talk shapes 4 (O) and 5 (teeth), `browUp`, `tears`, the
"wink" face, smirkers talk out of the side of the mouth; cast.ts Opt `speech` (talking head: line-start dip, chin-up
rise, accent pops + brows on stressed words, 1.5 deg drift; replaces the constant talk wobble) and `listen` (nods at
the speaker's phrase ends). Scene: walk up to a friend, the Cat Army line "hey, you shoot first. Did you see the little
one's face?" (voice frames 1146-1222 at picture f52) with an offer gesture, a raised finger, blink-hidden swaps and a
wink; she listens and dips on the punch; the runner trips 20 m back; staggered startles / hold-ins / laughs (tips back,
tears, hat hops); she collapses to the ground.
QA: black / white / frozen / pop PASS. Not done: Opus verifier; the leg clipping the user saw (separate issue).

# Round 3 (2026-11-05, user: "fix these things, analyse again carefully, even the head changes shape")
Measured with `head.py` (head blob w/h/aspect/tilt + where the face ink sits on the head, per frame) and edge overlays
(`study2/outline_overlay.png`, `big_expr.jpg`):
- **Talking heads are rigid**: aspect constant within a shot (04 mocker 0.78-0.81, 13 boss 0.753-0.760); outlines of
  two talk frames overlap within ~2 %. No squash/stretch.
- **The face moves ON the head (pitch)**: the 13 boss's face sits 0.23 -> 0.12 of the head height above centre and back
  on every walk step; nods slide the features down ~5-10 % of the head; laughs tip back (features up + roll ~20-25 deg,
  07 emperor f184-191).
- **Jaw**: big open mouths / laughs fill the lower head out (04 f129-133, 07 f178-182): ~5 % longer and wider at the jaw.
- **Cheeks**: on a grin the cheeks push the eyes up (07 emperor f182, blush rising).
- Tears squirt out past the head side and arc down (07 f195+).
Engine (src/videos/motion): toon.ts `pitch` (face 0.09 HH per unit, hat 1/3; walks add a 0.4 step bob), automatic jaw
from the mouth / talk shape, eyes up 2.5 u on grins, tears rebuilt; cast.ts drives pitch from talk (line-start nod
0.25, chin up through the line, accents), listen (nods 0.6), startles (-0.5), hold-ins (+0.5 tremble), laughs (tip back).
Render: out/motion/final_r3/MotionTest_r3_2K.mp4 (240 f, QA pass; sound = r2 mix, timing unchanged).

# Round 4 (2026-11-05, user: "still a bit jittery; check the emperor's laugh again, do more")
Jitter, measured with `head.py` (now takes our mp4 too; prints frame-to-frame jerk + direction reversals):
- Cause 1: canvas-cache rounding (tilt 0.25 deg, idle drift 0.5 deg, headUp 0.01 HH, pitch 0.05) made slow drifts
  stair-step. Fix: cards nearer than 9 m key at 1/2000 and skip the rounding (crowds keep it, so they still share canvases).
- Cause 2: 1-frame pops on every swap (7 % head + 7 deg spring) and on stressed words while talking. Fix: while
  talking / listening the pop eases in over 2 f at 3 %, accents 2 f up / 6 f down at 2 %; swap spring 3 deg.
- Talking head p90 jerk 6.1 -> 2.0 % of head width (ref 04 talker 1.1 %).
Laughs, re-measured against the background (tm.py):
- 04 laugher f122-146: head dips ~11 % in 5 f, pops up ~35 % of its width in 3 f (hat leaves), then HOLDS (+-3 px).
- 07 emperor f176-192: scrunch, the head rises ~20 % in 4 f; grin at f182; f183-190 the head throws to the side rolling
  ~20 deg (ease-out) while a hand comes to the belly; holds. Tears ~13 f after the grin.
- Neither rocks continuously in close-up (the ~10 f rock is the wide court crowd). Laughs come in waves.
Engine/test: hero = 04 laugh (sink + chin down held in, pop with backOut, hold, waves every 26 f swing the roll),
friend = emperor laugh (scrunch rise, grin, 18 deg throw, hold, tears); chuckle 8-9 f, small; collapse smooth (no
abs-sine cusps). Talk adds the 07 guard lean-in (3 deg) and a 6 deg head tilt on the wink.
Render: out/motion/final_r4/MotionTest_r4_2K.mp4 (240 f, QA pass, sound = r2 mix).

# Round 5 study (2026-11-05, user: "the head shapes and the shading don't match; how do they fake 3D with a 2D character")
Frames at 1080x1920: 04 f330 (two bench sitters), 07 f182 (emperor), 13 f540/f1400; ours = final_r4 f60.
Tools in `out/motion/study3/`: `shape.py` (silhouette width per height above the chin + chin offset), `prof.py`
(head brightness vs distance from the outline, per 45 deg sector), `shade.py` (luminance map + light-direction fit).
Sheet: `study3/fake3d_heads.png` (crops on top, luminance maps below).

The trick is a 3/4 view painted onto a flat shape: the head is drawn turned toward its facing side, and ONE soft-edged
form-shadow crescent sits on the back of the skull and under the jaw. Nothing else is shaded on the head.
1. **Turned silhouette.** Chin offset ~0.09 W toward the facing side in every ref (04 L -0.09, 04 R -0.08, 07 -0.09);
   ours 0.02 (frontal). The back of the skull bulges on the other side. Widest row 0.44-0.51 W above the chin (ours
   0.55); width profile from the chin up matches ours (0.31 / 0.47 / 0.63 / 0.81 / 0.91 at 0.02-0.3 W). H/W 0.75-0.81
   (round 3); ours headBlob 0.94.
2. **Crescent, not a gradient.** On the shadow side (04: 0-135 deg canvas, i.e. right + lower right + jaw; light from
   front-left) the skin sits at a dark PLATEAU from the ink out to ~0.07 W, then rises to lit by ~0.10-0.15 W: an
   inner offset of the outline, so the terminator follows the head shape. Shadow / lit 0.91-0.93 (04: 214 / 234);
   07 in its bright warm room 0.94 and only ~0.05 W wide. The lit side has no shading at all (flat to the ink).
   Ours: one horizontal band along the bottom only (45-135 deg), symmetric left/right, a linear ramp with no plateau.
3. **Shadow hue.** Refs: crescent lavender-blue (04: 178,177,201, B-R +40), lit skin a cool white (B-R +12..16) under
   daylight, neutral in the warm throne room (07). Ours: warm mauve shadow (190,171,179, B-R -37) on cream skin
   (B-R -13). The skin takes the scene light; our cream + SH_SKIN [.96,.86,.84] pushes red into the shadow.
4. **Bodies use the same crescent.** 04 teal body row: pale cool highlight strip at the lit edge (164,221,232), flat
   mid (89,206,197), dark band at the far edge (46,162,161 = 0.78 of mid), then a thin bounce lighter strip just inside
   the ink. Ours r4 f60: the blue body is flat across (26,105,191 edge to edge): the card shader's side gradient is not
   showing in this test scene.
5. **Hats are mid-value, shaded volumes.** 04 bowler: mid brown (85,56,45), a light rim band along the crown edge
   (147,124,125), a dark hat band (25,16,30). 07 black hat: white gloss streaks on the brim and crown. Hats tilt with
   the head and are wider than the crown. Ours: flat (22,9,38) top hats, no highlight, upright rectangles.
6. **Outline.** Thick-thin: heaviest on the shadow side under the jaw, ~3.3 % of head width in 04; ours ~4 %, nearly even.
Engine levers (src/videos/motion, not changed yet): headBlob H/W + `asym`/chin skew driven by `facing`; replace
shadedFill's radial ramp on heads with an inset-outline crescent (plateau 0.07 W, soft 0.04 W edge) on the side away
from the light + jaw; cool shadow tint from the light preset (lavender in day); body crescent + lit-edge strip + bounce;
hat crown rim highlight / gloss streaks and mid-value hat colours; thinner thick-thin ink ring.
Engine r5 (src/videos/motion/toon.ts, bodyFront only): `Pen.crescent` (shadow fill, lit shape moved toward the light and
blurred, optional lit-edge strip via even-odd); front heads drawn x1.17 wide (layout H unchanged), chin skew 0.055 W x
k^1.5 + back-of-skull bulge (asym flipped) toward `sk` (facing side, seeded when frontal), crescent off 0.125 W (0.03
hides under the ink) soft 0.016 W, SH_SKIN_C [.8,.83,.96]; an overhead light2D (-90) leans 45 deg toward the facing
side; head ink 0.8 ow; hats get the wider H; torsos crescent 0.34 T.a + pale strip 0.3 T.a (SH_BODY_C [.62,.78,.84]);
top hats a light crown rim + one blurred gloss streak. Measured on f60: shadow 221 / lit 240 (0.92) to ~0.07 W on the
back side + jaw, lit side flat, B-R +14 vs -14, widest 0.45 W, chin offset -0.08 W (refs 0.91-0.93, 0.44-0.51, -0.09).
Not touched: side views (bodySide), hatBehind, the card shader's own side gradient. Test: out/motion/r5/render6s.sh.

# Round 6 (2026-11-05, user: "legs and hands, check the reference again; the shading isn't the same; thorough check of
# the 3 vids" = 04 Mirror, 07 Ancient Jar, 13 Railroads)
Frames: 04 f0 (auctioneer, backlit), f240 / f360 (bench), 13 f60 (walker), f480 (boss with cane), f1680 / f1380,
07 f120. Tools in scratchpad copied to study3: limb cross-sections (`xsec.py`), body value maps (`bodymap.py`).
- **Limbs are navy tubes, not ink.** Cross-sections (04 f360 y1650, f240 y1450, 13 f1680): thin dark edge (#170b21,
  ~2 px of 22), navy core #1f193d-#221f43 (13 golden: mauve #382634), and a pale stripe #433b5e (~3-4 px) set just
  inside the lit edge. Ours r5: flat #1a011f edge to edge. Leg width 6.0 % of the head width (04: 22 / 366 px); ours 4.9 %.
- **Hands are shaded balls**: 04 f360 ball 32 px (8.4 % of the head), navy, lighter toward the upper (lit) side, thin
  ink rim; the arm ~13-15 px (3.7 %). 13 f480: arm 11 px, ball 28 px on a 190 px head (far character, ink-heavy).
- **Feet** (04 f240 seated): the leg bends into a short forward foot of the same width; standing fronts hide them.
- **Bodies: a broad two-tone split, not a thin crescent.** 04 f0 teal body, value per tenth of the width L->R:
  1.03 1.02 1.02 1.03 1.02 1.00 0.90 0.80 0.79 0.79: lit side flat, the far ~35-40 % at ~0.8, ~10 % soft terminator.
  13 f60: 1.17-1.24 lit -> 0.93 -> 0.70 at the far edge. 04 f360: flat with a dark band at the far edge + bounce.
- **Rim light when backlit** (04 f0, sun behind-left): a thin warm-yellow line just inside the ink on the sun side of
  the head, body and arm, separated from the ink by a sliver of base colour. Not in front-lit shots (04 f330, 13 f60).
Engine r6 (toon.ts, front view): `LIMB` colour drawn by `Pen.stroke` as a tube (ink edge, 0.72 w navy core, lit stripe
0.17 w offset 0.19 w toward `Pen.lit`, ends trimmed) and by `Pen.dot` as a ball (radial highlight toward the light);
legs 7 u (6 % of the drawn head), arms and hands LIMB; torso crescent 0.8 T.a off, 0.1 T.a soft, SH_BODY_C
[.72,.8,.86], lit strip 0.2 T.a. Measured t_60: back side 0.78-0.80, lit side 1.03, strip 1.18.
Not done: side views (bodySide keeps ink limbs), backlit day rim (the card shader has it for golden only), feet shape.
Test: out/motion/r6/render6s.sh.

# Round 7 look test (2026-11-05, user: "looks good but it's just one situation: different angles, time, indoors")
story.ts: TOTAL = MT_END (240, the take) + 5 x LT_LEN (75); shots 41-45 + LT spots + ltCam slow moves; cast.ts beat
501 (he talks with an offer hand on the side she stands on screen, she nods, both laugh at k 50; at night he strolls
up the street side-on and stops by her). 41 day street worm's-eye (lens 0.3 m up), 42 golden plain backlit (sun 8 deg
off the lens axis), 43 night street (side-on tracking walk), 44 inside the king's pavilion, 45 temple court high angle
(> 35 deg real tilt). Side views now use the navy tube limbs + hand balls too (bodySide). Render: out/motion/r7/render.sh.

# Round 8 (2026-11-05, user: "not matching the hand positions, especially the side profile; the body / head movements
# have not been seen; use the reference every time")
Dense sheets every 15 f: `study4/dense_04|07|13.jpg`; strips 04 f520-658, 13 f0-69, 13 f676-736; `study4/side_cmp.jpg`,
`rest_cmp.jpg`, `r8/cmp.jpg` (ours over refs).
- **No flat profiles.** Side-on bodies (04 farmer f574-640, 13 worker f0-50, 13 conductor f692-716) keep a round head
  with a 3/4 face (both eyes, features ~25 % of the head toward the facing side, far eye closer); the torso turns:
  its front details (buttons, chain, straps) ride to the facing edge, the belly bulges that way; bodies lean into the
  action (worker crouched ~30 deg, walkers 6-10 deg).
- **Rest hands sit at the hips**, arms bowed with the elbow out (13 f66 workers, 13 f1395 boss's free hand, 04 f0);
  never straight hanging sticks. Busy hands hold the prop (cane, saw, mirror) in front.
- The talking test shots had no speech: heads were still. Now the hero says a line (visemes + talking head) and she
  listens (nods at phrase ends).
Engine r8 (toon.ts bodyFront): eyes 24 u x facing (was 15), eye spacing x (1 - 0.18 |facing|), mouth 16 u; torso asym
0.1 x facing, tcx 5 u, buttons at 0.45 T.a x facing; stroll lean 6 deg x sin(yaw); `hang` at rest (not walking, no
swing): elbow +10 u out and 0.12 HH up, hand 11 u in and 0.24 HH up (on the hip). cast.ts beat 501: "hey, you shoot
first." (voice 1146-1178) + listen; no laugh at night. Render: out/motion/r8/render.sh.

# Round 9 (2026-11-05, user: "the laugh is there but the micro movements aren't")
1-frame strips: `study4/l04_126c.jpg` (04 laugher f126-152), `l07_196c.jpg` (07 court f196-222), `l07_690.jpg`
(banquet), ours `study4/ours_laugh.jpg`. Ours r8: after the pop the situation laughs FROZE (shot 41 f296-305 identical);
the round-4 "holds +-3 px" reading undersold the refs. In 04 the laugher keeps going through the hold: head tilt
changes every few frames, the head bobs on each "ha", the torso sways back, the free arm keeps gesturing, the hat hops,
the neighbour shakes behind his hand; 07: the emperor bends sideways and the guards rock and tilt through the shot.
Engine r9 (cast.ts `laughMicro`, used by the take and the situations): "ha" every 5-6 f (1 f up, eased down) = head up
2.2 % HH + pitch -0.18, body sway 4 deg on ~24 f, head tilt drift 2.5 deg on ~11 f, belly hands bob 0.035 HH with the
ha's, grows in over 6 f after the pop; situations: the hat leaves on the pop (0.5 HH hop, 9 f) and lifts on every ha.
Render: out/motion/r9/render.sh.

# Round 10 (2026-11-05, user on the night walk still: "the hands should be one on one side and the other behind")
Side-on walks (refs 13 f692-716 conductor, 16 f130-188 carry walk) swing the arms ALONG the walk in opposite phase:
the near arm forward past the belly, the far arm trailing past the back. Ours kept the front-view shoulders on both
torso edges, so one arm hid behind the body and the other hung. Engine r10 (toon.ts `hang`): side-on share
SO = clamp((|sin yaw| - 0.35) / 0.3); both shoulders at the torso middle; hand = shoulder + walkDir x q x (1.25 T.a +
0.2 HH) (q = this arm's swing, + = ahead; the torso half-width is ~0.39 HH, so at |q| ~0.85 the hand clears it by
~0.2 HH), elbow soft, forward hand a little higher; the arm swinging ahead is drawn in front of the torso.
Checked with a logged frame (SO 1, q +-0.84, hand 132 units past the shoulder). Render: out/motion/r10/render.sh.

# Round 11 (2026-11-05, user: "the side arm swing is not good"; then "that's the wrong ref": use ONLY 04 / 07 / 13)
I first pulled refs 12 / 15 / 16 (wrong: the user's study set is 04, 07, 13). Strips from the right three:
`study4/w13_052.jpg`, `w13_zoom.jpg` (13 worker f62-77: strolls with his hands ON THE HIPS, no swing),
`w13c_zoom.jpg` (13 conductor f692-722: the one free-arm walk), `w07_1215.jpg`, `w04_1590.jpg` (no free-arm walks).
The conductor's arms never cross the torso: each leaves the body at the shoulder edge and hangs outside the
silhouette, swinging in opposite phase, one hand out on one side while the other is behind the body.
r10 ran both arms from the torso middle across the belly. Engine r11 (toon.ts `hang`, side-on share SO): shoulder x =
tcx + walkDir x 0.88 T.a x tanh(2.5 q) (the edge it swings toward, sliding across behind the body at passing), elbow
+0.12 HH x q, hand +0.3 HH x q at chin + 0.92 HH; both arms drawn behind the torso. Render: out/motion/r11/render.sh.

# Round 12 (2026-11-05, user: "r11 is hallucinated work, r10 is the one, but the side arm swings too fast and looks
# like it's bouncing off something, it doesn't sway naturally")
r11 is rejected (the shoulder-edge noodle arms); back to r10's design (shoulders at the torso middle, one hand ahead,
the other behind). What made r10 bounce, read from `r10/walk4.jpg`:
- The arm was a sine (`sw`) peaking a quarter cycle after the opposite leg's contact (leg fwd follows cos), so the arm
  was fastest while the legs were at full stride: out of step with the legs.
- The hand slid on a straight line, so at each end it reversed on one frame with no rise and no follow-through.
- The ahead arm swapped layers (behind -> in front of the torso) mid-swing: a pop on every pass.
Engine r12 (toon.ts `hang`, side-on share SO): a two-bone pendulum. t = 2 pi (phase + arm offset - 0.1) + pi/2 (cos
phase, ~2 f trail); upper arm 0.38 HH at 42 deg x sin t, forearm 0.42 HH at the upper arm + flex
(14 - 12 cos t + 6 sin t deg: the elbow flexes on the back swing as the forearm drags, near straight on the forward
swing, never hyperextends); the arc's rise halved (sway, not flap). The near arm (side = walk dir) stays in front of the
torso, the far arm behind, the whole cycle. Strip `r12/walk_r12.jpg` (f392-412): the hands clear the torso ahead /
behind and hold ~2 f at each end. Clip `r12/nightwalk_r10_vs_r12.mp4` (left r10, right r12, f390-464). QA: pops at clip
f3/73/74 = the shot cuts (r10 has the same three).
Not changed: the front / 3/4 walk arms (`fr0`) still use the sine phase.
User: r12 side arm approved (no full render). Next: the front / 3/4 arms, and the ref 13 hook orbit.
- Front / 3/4 walk arms (toon.ts `sw`): the same quarter-cycle bug; walks now swing on cos(2 pi (phase - 0.1)), the hand
  trails the elbow ~1 f more (`fh` in `hang`); runs keep their pump timing. cast.ts beat 500 `armSwing` after the stop
  carries the walk's cos swing on, damped (no jump at the plant, `r12/front_r12.jpg` f24-56).

# Round 12b orbit turn (2026-11-05, user: "in the railroad scene, the hook especially, the camera moves from one side of
# the character to the other, making the character look 3D")
Strips `study5/h13_0_58.jpg` (shot A, the crouched sawer, the lens arcs ~40 deg), `h13_56_94.jpg` + `h13_heads.jpg`
(shot B, the lens swings ~110 deg round the standing man in ~38 f). The 2D card sells the turn because the drawing turns
with the lens EVERY frame: the face slides across the round head (3/4 right f56 -> front f64-68 -> 3/4 left f76 -> near
profile f84-88); the brown hair at the back of the skull is a crescent on the side away from the face (thin sideburns
both sides front-on, ~30 % of the head at 3/4, ~45 % near profile); the bandana and straps ride to the facing edge; the
cap stays on the head.
Ours before: facing came from the lens (cast.ts put) but was stepped in 1/8s (stair-steps in an orbit) and saturated at
1 by a 42 deg view, so 42-114 deg drew the same picture; no hair at the back.
Engine r12: cast.ts put: near cards (< 9 m) unstepped; standing cards turn on to facing 1.5 at 90 deg (walkers keep 1);
`look` clamped to +-1. toon.ts: Outfit `backHair` (townsfolk top hats get brown / dark hair): the crescent, clipped to
the head, ink on its inner edge; it also fills the head from behind. Test shot 46 (story.ts LT 46, open plain, day): the
lens orbits the standing hero from az -70 to +85 over 68 f (eased), beat 502. Stills `r12/orbit_r12.jpg`, clip
`r12/orbit_r12.mp4` (QA pass), `r12/orbit_ref13_vs_r12.mp4` (left ref 13 f48-129, right ours).
Not done: feet / legs don't turn with the view, top hats have no turning detail, the crouched shot-A orbit.

# Round 12c camera benchmark (2026-11-05, user: "looks good but still not quite similar; what about 360 rotation, top
# down and down top to back, and while walking? that would be a better benchmark")
Not similar yet (r12/cmp_sheet.jpg, ours vs ref 13 f48-129): (1) the ref lens is close (~2-3 m, wide) beside strong
ground lines (rails, sleepers), so the world swings hard while it orbits; ours was 5 m out on bare sand; (2) turned, the
ref's far arm tucks behind the body and the near elbow sticks out; ours kept both hands on the hips, symmetric; (3) the
ref's stance turns (far leg behind, feet point the way he faces); ours stood square.
Refs for the new moves (study5/): b13_640 (13 f655-695: the lens rises behind the bending conductor: back 3/4, cap and
hair cover the head, the face slides back into view as it comes round), h07_418 (07 f418-484: the lens cranes up over the
emperor to a high angle; his card stays upright), h07_1212 (07 guard on the wall, a small orbit). None of 04 / 07 / 13
goes overhead on a near character, so top-down is ours to invent.
Engine r12c (src/videos/motion):
- cast.ts put: `away` = (|view yaw| - 90) / 80 (0 at profile, 1 at 170 deg); `back` only at away > 0.97 (was a 1-frame
  swap at 114 deg); `elev` = (lens elevation over the head - 25) / 55; near walkers' yaw no longer in 5 deg steps.
- toon.ts bodyFront: past profile the face slides on round the head (facing + 1.25 away) and is clipped by it; the back
  hair crescent spreads over the head down past the nape; buttons ride off the edge; from above (elev) the face slides
  down the head (pitch + 2.2 elev, clipped), everything below the head shortens toward the soles (to 0.32 at elev 1), the
  top hat's sides shorten and its top shows as an ellipse. Standing turned: far arm tucks 30 % behind the torso, near
  elbow +6 %, stance narrows, far foot a little behind, feet point the facing way.
- world.ts: above 25 deg the card leans back about its feet toward the lens (90 deg from straight above), never edge-on.
Benchmark (story.ts BM_*, cast.ts beats 503 / 504, on the plain ~5.7 m past the cart at x 32 z 14):
- 47 (f690-869): he stands; the lens circles him once from his front, rising to 78 deg over his back, dropping to -6 deg
  (looking up) at az ~290, back to eye level; r 3.4 m, fov 46.
- 48 (f870-1049): he strolls 1.4 m/s along (0.6, 0.8); the lens circles him once from his front, rising to 50 deg on
  the far side. Sheets r12/bm47.jpg, bm48.jpg; video r12/benchmark_r12c.mp4.

# Round 12d head turn rework (2026-11-05, user: "decent, but the hair, face and head-size movement is weird and not
# natural; the hair even overlaps the face; look for videos with the same camera angles and check how the person changes")
Scanned all 15 rickclip refs (overview sheets `study6/dense_NN.jpg`, every 15 f) for lens moves round a character;
strips `study6/s*.jpg`, zooms `z05_0.jpg` (05 f0-38: a ~120 deg orbit round the bowler-hat sailor and the pirate),
`z14_926.jpg` (14 f926-983: the lens swings round and behind the chef), `s17_100.jpg` / `s17_630.jpg` (17: cranes and arcs
round the sitter and Edison, hair caps with a parting), `s10_940.jpg` (10 f940-1084: a man seen from straight behind).
What the person does in every one of them:
- The head OUTLINE never changes (same round head from every angle); only the face moves across it.
- Face and hair live on one ball: the face slides across, the hair sits behind a hairline that turns with it; they never
  overlap. At 3/4 the hair is a patch behind the ear, from under the hat / cap down to about eye level (13 f56-60), the
  jaw and the lower back of the head stay skin; front-on thin sideburns (13 f64-68).
- From straight behind the head is one round hair shape (10); back 3/4 shows the cheek edge as skin (13 f660-685).
- Hats and caps turn as rigid volumes (14 chef hat pleats, 05 bowler).
Ours r12c broke these: the head's bulge was scaled by |facing| (the outline grew while turning), and the hair was an
ellipse sized by its own rule (it covered the eyes, then a flat brown band from behind, a skin lune that read as a grin).
Engine r12d (toon.ts bodyFront, cast.ts put): FrontOpts `turn` (deg, the head's turn from the lens; cast passes the view
yaw for standing cards, for walkers 42 deg up to side-on then on round to 180). The head is one ball: outline constant
(headBlob gets sign(facing) only); face centre x = 0.64 Rw sin(turn) (= the measured 24 u at 42 deg), past 90 it slides off
the edge by 105 deg, hidden after 106; hair = the visible half minus a face zone of +-75 deg longitude round the face
centre, edges are meridians x = Rw cos(lat) sin(lon); lower edge at ear level by the face, ~-16 deg at the back of the
skull, blending (turn 80 -> 150 deg) to the nape (-82) so from behind the head is all hair; shaded like the hats, inked.
Sheets `r12/d47.jpg`, `d48.jpg`, `heads2.jpg`; video `r12/benchmark_r12d.mp4`, `orbit_ref13_vs_r12d.mp4`.

# Round 12e one phase for the whole turn (2026-11-05, user: "those things need to be fixed; the camera and the turning
# of the elements don't have the same phase, it feels weird; and the not-done things need doing too")
What was out of phase in r12d (all driven by `facing` = 1.5 sin(yaw), clamped at 1.5 and flipping sign behind him):
skull bulge / jaw swing done by 13 deg (3 x facing), pupils by 42 deg then a x0.6 -> x1 step at 53 deg, legs and arm tuck
by 53 deg (|facing| / 1.2), buttons by 90 deg then held, everything flipped on the frame he passed straight behind; only
the face and hair followed the true angle. The face then jumped from a still profile to full slide-off speed at 90 deg.
A walker's head held 42 deg from a 42 to a 90 deg view while the lens swung on.
Engine r12e (src/videos/motion, backups `*.bak_r12d`):
- toon.ts bodyFront: one angle th (= `turn`); every part sits at a longitude on a ball / cylinder, screen x = R sin(th + lon),
  depth cos: jaw swing sin(th), torso shift / bulge 1.5 sin(th), buttons 0.9 T.a sin(th) narrowing as sqrt(cos) (gone at
  profile, no pop), standing legs on the body frame (hips +-15 u, feet +-22 u, right foot 14 u forward, knees bow out;
  feet splay 60 deg front-on -> 12 deg turned -> 60 deg from behind; far leg first, higher), standing arms on the body
  frame (bowed elbow at 130 deg round, hand on the hip at 80 deg; the near arm fades in over the torso by its shoulder
  depth). Face slide past profile eased (quadratic, same speed as the sine at 90).
- Elevation by one projection (`elevK`, matched to world.ts' card lean): body below the head shortens by
  k = cos E / cos(E - lean); ball features drop by Rh cos(lat) cos(lon) sin E' (sin E' = 0.8 sin E) for face AND hairline;
  depth offsets (feet, knees, elbows) move on screen by m = sin E / cos(E - lean).
- Top hat: rigid cylinder; height x k, base / band / top as ellipses r x m (brim drawn under the crown), so a crane up ends
  on the round top over the head; a bow on the band at 60 deg round to his left slides across, narrows with depth and goes
  round the back (not-done item from r12).
- cast.ts put: walker head turn a - 36 sin^2 a (54 deg side-on, never slower than 0.37 x the lens), lens-driven pupils
  sin(yaw), `elDeg` (deg, measured at y + 1.1 like world.ts) replaces `elev`; `away` no longer reaches the drawing.
Bug met on the way: a `//` comment inside the one-line FrontOpts literal silently dropped turn / elDeg (tsc can't see it).
Sheets `r12e/e47.jpg`, `e48.jpg`, `zoom47.jpg`; video `r12e/benchmark_r12e.mp4`, `r12d_vs_r12e.mp4` (left old, right new).
Still ours to invent: the straight-overhead look (no ref has it).

# Round 13 micro-motion study (2026-11-18, heist short; user: "for the micro motions analyse the videos more like the
# train video and the cart video") = ref 13 Railroads + ref 21 "How One Cart Stopped an Entire Army"
Strips in `study7/` (ov_* = 1 fps overviews, c_* = cart, t_* = train). Ref 21 added to `out/catarmy/refs/index.txt`, so
strip.py / tm.py / head.py take `21`. Numbers are relative to a background or a same-depth part (camera moves in most
shots); % HW = % of that character's head width.
- **Engaged characters sway big and smooth.** Cart group yell (f1230-1277): the general rocks sideways and bobs on a
  ~15 f beat (dy +-3 % HW); a minor watcher on the edge sways a clean sine, period 24 f, +-12 % HW (peaks 1239 / 1263,
  trough 1251), dy only +-1.5 %. Every frame is a new position; no holds while they are engaged.
- **Lean-in = 1-frame snap, slow settle.** The officer shouting at the middle man jumps ~40 % HW toward him in ONE frame
  (1236 -> 1237), then drifts back ~10 % over ~25 f; a second snap at 1274.
- **The target holds.** The man being yelled at stays almost rigid with a blank face while the three around him move
  (contrast = the gag). Far crowds frozen (as before).
- **Talking head (cart commander f296-345, head.py):** never exactly still (1-4 px/f, 0.3-1.3 % HW). Expression swap at
  f300 = a 1-frame dip ~7 % HW (cy 900 -> 927), eased back over 4 f. Mouth opening on the line (f312-316): the head rises
  ~5 % over 3 f, then sinks ~8 % through the phrase (to f320). Jaw: head h/w 0.65 closed -> 0.75 open (mouth fills the
  lower head). Second swap to angry at f320-325 hidden in a squint-blink (321-324). Visemes held 2-3 f.
- **Listener in a two-shot (train f1380-1420):** the worker's head slides ~12 % HH sideways over 40 f against his body,
  ease-out (fast first ~1 %/f, then ~0.2 %/f): a slow lean/turn, not a sine. Face held; one blink (1397-1399) swaps him
  to a frown. The talking boss behind him bobs +-2-3 % on his syllables.
- **Task loop (cart driller f240-279):** the cranking hand goes round in ~6-7 f per turn, the elbow bends, every frame
  new; on top, the head/torso sways +-7-9 % HW on a slower ~16-20 f cycle (not locked to the crank). Bored half-lid face
  held, no blink in 36 f. He keeps cranking while the commander talks and only his eyes/face react.
- **Angry boss (train f545-592):** steam puffs pulse on a loop either side of the head, mouth swaps every 2-3 f; camera
  moves too fast there for numbers.
- **Not seen:** breathing that reads on screen (no chest/shoulder rise found on any standing card); slow sine "idle"
  drift on characters who have nothing to do (they either act, hold, or are frozen far away).
Ours (heist Sheet.tsx `live()`): body roll 0.9 deg on a 96 f sine, head tilt 0.2 on 72 f, breath 84 f, blink ~2 s:
4-8x slower and ~10x smaller than the refs' engaged sway, the same on everyone (no engaged / target / listener split),
and no snaps (lean-ins), no swap dips, no talk rise/sink, no secondary loops (crank, steam).
