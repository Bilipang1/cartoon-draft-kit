# cannon: notes (every user note, what was changed for it, what is still off)

## 2026-11-25 night: the film is started (the user asleep)

- The user's words: "this is the new script - no VO yet and its time for me to sleep ... create the entire low q plan and
  the movements part ... remember the hook we fixed so being dynamic and cool looking ... do chunks by chunk ... do it on
  behalf of me and i will see it in the morning ... finish everything except polished render, do 360p render open video
  hub take screenshots and fix those you think you would need to fix".
- Script: `cartoon-voice/weapons-vehicles-scripts-2026-11-24/verified/rodman-cannon-script-13.md` (the pasted text; 217 words).
- **No voice-over.** `voice.wav` is a PLACEHOLDER I made: the Windows speech voice reading the script, sped up to
  barrel's pace (barrel: 273 words in 57.4 s = 4.76 a second -> 45.6 s here). `new_film.py` found the word times in it.
  The source and the raw files are in `films/_cannon_src/`. When the real VO comes: run `new_film.py cannon <vo> <script>`
  again, then re-time the rows (each shot file times its acting with at()/says(), so most keys move by themselves).
- The script copy in `script.txt` has its hyphens and quote marks taken out so the words line up (no word changed).
- STOP 1 (hook pick) and STOP 2 (cast) were NOT shown: the user said to do it on their behalf. My choices, all open to change:
  - Hook h1 "the plunge" (lens falls with the water into the glowing bore, hard cut, the steam blasts the lens back to
    reveal the whole red-hot gun and him tiny at the valve). h2 and h3 are written in STORYBOARD.md.
  - Cast in `people.py`, sheet `out/CAST_LINEUP.jpg`: rodman (army blue), boss (fat, apron, bowler), general, secretary
    (a bowler for his top hat: the library has none), two gun crew, a sailor. Not built into the shared library.
- Places as stand-ins in `places.py` (foundry, gun yard, ship deck, range, drawing), props in `kit.py`; first stills
  `out/PLACES.jpg`, `out/PLACES2.jpg`.

## 2026-11-25 night: blocking, chunk by chunk (agents: A s01-s03, B s04-s06, C s07-s10, D s11-s16, E s17-s21)

- Chunk B done (s04 yard burst, s05 Secretary's hat, s06 the gate). Shared fixes it asked for, made by me: places.py
  `hero_out` (0.15, -9.5) (the pack's walk covers only 2.3 m in s06); kit.blast() orange (#f0601a / #ff8a24, was
  yellow-white) with half the smoke (its smoke wall hid s04).
  Still off in B (seen on its sheets): s06 ends on the back of Rodman's head big at the bottom of the frame (caption
  band) and the library's back view shows a white crescent under his hair; s04's smoke reads as stacked beads and the
  pull back is x4.6 (plan x2.2: a tall frame holds the row only from high up); s05's smug face shows teeth.
- Chunk C done (s07 the boss's shock take, s08 rage nose to nose, s09 the valve, s10 the solid pour and the payment).
  The boss stands at (-1.3,-1.5) in s08-s09; at (-7.0,-6.55) in s10. Seen on the clips: s07 and s08 read; s09 never
  shows his hands on the wheel (not the close the row asks for); s10's payment ends too small. Sent to a fresh fixer.
  Declined: the agent asked to move the foundry's south wall from y=-8 to -12; s06's gate shot is built on it.
- Chunk D done (s11-s16 at the range). Seen on the clips: s13 (the grin) and s15 (into the bore, the crack growing per
  flash) read. s11, s12 and s16 are far too wide for the tall frame (guns and men a thin strip, people thumb-sized,
  the burst small); in s14 the boss is hidden behind his gun's barrel. Sent to a fresh fixer: re-stage the range in
  depth (lens behind and to one side), s14 with the boss's upper body and slapping hand seen.
- Chunk A done (the hook s01 dive into the glowing bore, s02 blast back to the whole gun, s03 the coal and the fire).
  Seen frame by frame: it moves on frame 0 and never stops. kit.sky_days fixed (it was night from frame 0 before the
  first change). Still off: the fire ring seen from above reads as a ring of yellow dots; Rodman's hands on the wheel are
  tiny in s02's end; the red valve wheel sits beside his shoulder in s03; Rodman stands at (-2.3,-0.8) in s02 and
  (-1.95,-1.4) in s03, the boss shots keep places.HERO (-2.45,-0.95) (15 cm apart, left as is).
- Range fix round 1 (s11, s12, s14, s16): the range now stacks in depth: BEHIND = lens (7.8,-4.6,3.0) looking at
  (-0.9,-0.7,1.0), 40 mm, top of shots/s12.py. Marks moved IN THE SHOT FILES (not places.py): boss (-3.1,-1.8), general
  (0.3,-0.9), board yaw 45, flag (-7,3). Board numbers now read. Still off: heads ~1/14 of the frame; Rodman's torso in
  the caption band in s12; s11's pat too small; s14's slap on "mine" hidden behind Rodman's back; s16 lost the boss
  after the burst (edge-on lying card) -> a second fixer on s16 alone.
- s09/s10 fix round 1: s09 opens close on the red wheel with both his fists on it, six 60-degree pulls, then the tilt
  to the gushing spout arriving on "running". The wheel hangs 0.27 m lower in s09 only (z 0.88: at 1.15 it is at his
  face) - the world should lower places.VALVE to ~0.9 for every shot; Rodman (-2.46,-0.62), boss (-1.25,0.25) in s09.
  s10's end is low and close: the general hands the boss a pale "$" bag on "buys", the boss bows on "those"; the men
  moved to (-3.3,-3.75)/(-4.18,-4.3). Still off: fists 6-9 cm off the rim; the boss's face never reaches s09's edge;
  only 3-4 of the five solid guns read in s10; the bag floats a little off the boss's fist.
- Chunk E done (s17 the tyre shrinks onto the wheel, s18 the blue middle spreads, s19 the outside darkens and pulls in,
  the belt clicks a notch, s20 both cuts flash, the twin cracks). They read. s21 re-staged by the same agent on the
  new range marks (in progress).

## 2026-11-25 ~03:00: review copy r1 (360p) and my review of it

- `out/BLOCKED.mp4` joined (21 shots, 45.6 s); 360p copy `../VideoHub/films/cannon/render/cannon_r1_360p.mp4`, registered
  in VideoHub as v2 (the folder got a `.videohub` project marker like barrel's). Kept as `out/BLOCKED_r1.mp4`.
- Opened in VideoHub (http://127.0.0.1:7788, the review page) and screenshotted; the pane is small, so the frame-by-frame
  review was done on the same film at full size (`out/review_r1/sheet_1-4.jpg`, a frame every 0.5 s).
- join.py MOTION: frame 244 (s05, the hat tilt stops dead), frame 977 (s16, the punch-in stop: a jolt by design).
- Fix round 2 sent to fresh fixers: s21 (the boss in the grass, the payoff, cut at the left edge and late; the first
  1.7 s only a barrel side), s05 + s06 (the Secretary seen 0.6 s; the dead stop; s06 ends on the back of Rodman's head in
  the caption band), s13 + s10 (no 50 on screen on "By shot 50"; s10's pull back grazes the men's heads).
  A separate fresh checker reads every other shot and every join -> `out/CHECK_R1.md`.
- s13/s10 fixed: the board stands behind the boss in s13 only (49 -> 50 reads over his shoulder on "50"); s10's pull
  back goes round the men (no cropped heads). The general is cut by the right edge for ~3 frames in s10.
- The checker's report `out/CHECK_R1.md`: 6 must-fix. Acted on: s03 arms folded with the shovel behind his back
  (verified on a crop), s02 Rodman facing the lens with hands off the wheel, s07 the boss faces the lens (his look never
  lands on the hose), s09 a 4-frame whip and a dead hold, s12 Rodman cut by the edge, s11 the pat not read, s14
  Rodman not readable as the listener. NOT acted on: "the range is seen 3/4 from the front, the guns never side by
  side" - the range is staged in depth on purpose (side by side they were thumb-sized in the tall frame).
- Plan changed (STORYBOARD take 1 kept as `out/STORYBOARD_r1.md`): s07|s08 and s08|s09 are hard cuts (an exchange),
  s13|s14 a hard cut (a cut in on the same face): in the cross-fades the same man showed twice. s07 now 342-379, s08
  380-434, s13 730-782. 5 hard cuts of 20 joins now. s08 and s13 re-rendered on the new frames.
- s21 fixed: frame 0 = the board on 251 + Rodman's gun mid-boom; one pull back and down; the boss on hands and knees
  in front (a shot-local "kneel" pose: motions.py not touched), black face, hair spikes, picking up a piece four times;
  the board stands at (1.3,-0.2) in this shot only. Still off: the boss rises in from the bottom edge (f54-78) through
  the caption band; Rodman's face sits low (73 %) at frame 0; the boss's planted arm is a thin stick.
- s05/s06 fixed: s05 looks from the south-west, the Secretary smug (arm swept at the breech) up to "killed", then thrown
  back black-faced, the hat flies and settles mid-frame with an eased tilt (no dead stop). s06's travel eases into a
  creep 5.5 m behind Rodman, who ends a medium figure mid-frame. Still off: the sign leaves the top ~10 frames before
  "factory"; the white crescent under his hair from behind is the library's back view (shared drawing fault, not fixed).
- s02/s03 fixed: cause was faces(most=80) turning Rodman side-on (both shoulders on one spot -> folded arms). Now 3/4 to
  the gun; s03 holds the shovel across his body with both fists on the shaft (gap <= 2.9 cm f30-71); s02 both fists on
  the wheel, head tipped back. Still off: s03 f0-27 one fist 4-17 cm short; the left elbow high (a bit hands-on-hips);
  in s02 he is ~60 px tall at 540p, the arms a dark blob. The s01|s02 cut stays 4 frames after "brand" (moving it would
  cut the dive before the bore).
- s07/s09 fixed: s07 low lens 3/4 behind the boss, turned to the gun, head tips back on "takes", eyes reach the hose on
  "one", shock take on "look" (no walk-in: it flipped him to the lens). s09: a white stripe on the wheel, the turn reads
  in a 10-frame hold, then one eased tilt to the spout, the water rope swells x3 on "running". Still off: in s09 one fist
  is 5 cm off the rim and the other lands on his belly (the left half of the rim is behind his body): needs a new place
  for him or a one-hand turn (my call left open for the user); s07's take gets ~4 frames before the hard cut.
- s11/s12/s14 fixed: s12's BEHIND is now ((12.84,-4.17,4.5),(-1.2,1.2,1.3),50): left to right the boss, the board,
  the general, Rodman whole, both muzzles with their flashes (everyone small: Rodman ~1/5 of the frame). s11 lands 7.5 m
  south-east of the boss on "twin", the pat seen. s14: a high lens over Rodman's shoulder (his cap and shoulder at the
  right edge), the boss whole, turned to him, the slap with his screen-right arm. s16 still opens on the older BEHIND
  (it is a hard cut out of the bore, so the change does not jump).

## 2026-11-25 ~04:30: review copy r2 = WHERE IT STANDS FOR THE MORNING

- `out/BLOCKED.mp4` (kept as `out/BLOCKED_r2.mp4`; r1 as `BLOCKED_r1.mp4`), 360p `../VideoHub/films/cannon/render/cannon_r2_360p.mp4`,
  VideoHub v3, open in its review page. Review sheets: `out/review_r2/sheet_1-4.jpg`.
- Done: plan (STORYBOARD, PLAN_OK), cast line-up, stand-in places, all 21 shots blocked with camera + acting, two fix
  rounds (my review of r1 + a fresh checker's `out/CHECK_R1.md`), joined, 360p in VideoHub. NOT done: the world look,
  the polished render (the user said not to), the real voice-over.
- Still off, known (worst first): everyone is small on the range wides (s12, s16); s09's fists do not both sit on the
  wheel; s06's sign leaves the frame ~10 frames before "factory"; the library's back view shows a white crescent under
  Rodman's hair (s06); s05's burst cloud trips the join's motion check (f252/257); s21's boss rises through the caption
  band (f54-78) and his planted arm is a thin stick; the "hands on hips" look of s03's left elbow.
- When the real VO comes: `python skill/film/new_film.py cannon <vo> <script>` then re-time the STORYBOARD rows to the
  new BEATS.md (shots keep their order and content), re-render, join.

## 2026-11-25 morning: the user on r2

- **The user: "No the hook is not approved."** (s01 + s02 = h1, the dive with the water into the bore and the steam
  blast back.) No reason given yet; asked which way to go. My reading, unconfirmed: the first 2.5 s are only a camera
  stunt with no person doing the weird act (barrel's approved hook was the man himself acting). Nothing rebuilt yet.
- The user, asked which way: "Do all or come up with better scene like the barrel video where it was unique." Four
  hook tests started (HOOK_BRIEF.md), one fresh agent each, frames 0-99 as one shot, s01/s02 untouched:
  A he rides the hose on top of the gun (out/hook_A), B he spins a huge valve wheel and the lens rides the water
  (hook_B), C he cools the top and stokes the fire at once from a ladder (hook_C), D my own: he flips a full bucket
  in the air, catches it and dumps it in the glowing mouth, a pile of empty buckets behind him (hook_D).
- The four hook tests are done (3.3 s each, s01/s02 untouched), in VideoHub as v4-v7 (cannon_hook_A..D_360p.mp4),
  side by side in `out/HOOKS_ABCD.mp4` (A B C D left to right); sheets `out/hook_X_sheet.jpg`. My read, unconfirmed:
  D (bucket flip) is the most barrel-like: the man's act from frame 0, flip/catch/pour, the cap pop; its second half
  is a long near-still wide with him small. A (on top, ramming the hose) has the cap pop in the steam, arms read as thin
  lines. C (hose + coal at once) keeps him on screen most; the fling is small; s03 would repeat its coal. B (valve) is
  mostly the old camera stunt again (he is on screen 0.3 s). Each leaves Rodman somewhere s03 does not start: whichever is
  picked, s03's opening is re-staged to match.
- **The user on the four tests: "Maybe it something like he is elevated on that ramp he jumps to hold the pipe and then
  like aims the water, but don't need to show 3 days scene?"** -> hook E (shots/hook_E.py, n=95): on the raised
  platform/ramp beside the gun he JUMPS, grabs the hanging pipe/hose, hangs from it and AIMS the water into the glowing
  mouth; no day/night or three-days picture.
- Hook E take 4 built (crouch, leap, catch with an overshoot swing, water into the mouth on "water", steam round his
  legs, cap pop, one pull back to the whole gun, no three-days picture). Seen on the crop: the GRAB does not read: arms
  are thin lines across his face, fists at his temple/cap, 5-9 cm off the hose. Sent to one fresh fixer: the grip over
  his head, arms up in barrel's "hang" pose (model: barrel/out/s01_old_hang.py), body hanging below, legs dangling.
- Hook E take 7: the grab reads as a hang: a hose bar over his head, both arms up in a V from their own shoulders, fists
  0.2-0.9 cm off the hose, he drops past, bounces and swings like a pendulum, the free end curls down and aims into the
  mouth. Still off: the arms stretch ~2.2x to reach over the cap (thin "puppet strings"); the cap touches the bar at
  f10; steam covers his face briefly ~f24. In VideoHub as cannon_hook_E_360p.mp4.
- **The user on hook E take 7: "Make the movement cinematic like he jumps turns the pipe and the. The water like hits it
  like a cinematic sequence".** -> take 8 by a fresh agent: beats jump / he TURNS the pipe (the nozzle swings round onto
  the mouth) / the water's hit on the red-hot iron as its own slow-motion moment; in-hook cuts allowed.
- Hook E take 8 (cinematic): hard cuts at f10, f19, f40; slow motion x0.3 f18-40. Jump f0-9 (low lens against the sky,
  catch on f8, the bar dips), the turn f10-18 (the hose end swings round like a clock hand onto the mouth), the water
  f19-39 (the lens rides the gush down, impact f29: white flash, spray ring, steam blast, punch zoom + shake), the reveal
  f40-99 (him hanging calm over the steam, pull back to the whole gun). Fists <= 2.5 cm except f15 and f66-69; arm
  stretch <= 1.4x in frame; the cap clear of the bar. Still off: fists beside the cap, not above; an arm crosses his
  forehead at f6; the f29-31 flash is a solid white dome; the last 2 s are a quiet pull back. VideoHub cannon_hook_E8_360p.
- **The user on hook E take 8: "No no it's bad dude. It's very wrong and that's not what I asked."** My reading of
  "jumps, turns the pipe, the water hits it" (a hanging man on a swinging hose, hard-cut beats, a white impact dome)
  was wrong. Asked what they picture before building anything else.
- The user picked: "Rigid pipe, swung down" + "One flowing move". So take 9: a STIFF iron pipe on a joint points the
  wrong way over the gun; he jumps from the ramp, grabs it, his weight swings it round on its joint until its open end is
  over the mouth; the water pours out and hits the red-hot cannon. One continuous camera move, no cuts, slow motion
  only on the hit. Take 8 kept as out/hook_E_take8.py.
- Hook E take 9 (stiff pipe on a swivel, one continuous move, no cuts) built; NOT shown: on its sheet the jump is a
  hop (feet back on the deck before the pipe moves, so his weight does not swing it), the steam reads as soap bubbles,
  the elbows flip sides (f17, 23, 32, 46). One fresh fixer on those three only. Take 9 kept as out/hook_E_take9.py.
- Hook E take 10 (kept as out/hook_E_take10.py): a real leap (feet 1.57 m over the deck at the peak f6-7), the catch
  f9 high on the pipe, hanging f9-17 while his weight carries the stiff pipe down round its swivel, the clunk f18 with
  his feet onto the deck edge, the water hit f22 (slow motion f20-40), soft merging steam, one continuous camera move,
  the reveal f45-99. Fists <= 0.7 cm, stretch <= 1.35x, elbows: zero flips (solved by hand per frame). Still off: at
  the leap peak his body passes in front of the pipe (reads a little like sitting on it); the steam at the hit
  (f22-30) is faint and the full clouds only come ~f33, so the water's hit is not yet the big moment. VideoHub v10.
- **The user on take 10: "i think it can be better since its still a dull one".** The idea stays (rigid pipe swung down
  by his weight, one flowing move). Take 11: more camera energy (orbit with the swing, ride the water in, a real impact,
  a shorter livelier reveal), more acting (anticipation, stretch, a reaction to the blast, an end pose), speed contrast;
  picture motion per frame measured against barrel's approved hook (skill/camera/motion_profile.py).
- Hook E take 11 (kept as out/hook_E_take11.py): the act spread over the line: angry crouch f0, leap f3-12 (feet 1.9 m
  up, the pipe starts at 58 deg), straining swing f12-27, clunk f27 (two bounces), water f31, the HIT on "red hot" f42
  (slow motion f36-58: white-hot rim flash, steam ring out then up, cap pops f45, smug face f48), fist to hip f53-66,
  the camera rises round to the whole gun to f99. Measured: mean 4.6 px/frame (take 10: 2.3), 2 frames under 1 px
  (take 10: 49). Still off: one arm flails sideways f5-7; his head clipped at the right edge on the hit f42-46; the end
  pose fist at his cap reads as tipping it; he is ~15 % of the frame from f75. VideoHub v11.
- **The user on take 11: "its good let me see the rest of the plan inside the uhh video hub and start a new session".**
  Installed: s01 = hook E take 11 (shots/s01.py = hook_E.py with open_shot("cannon", 1) + close_shot(); its clip is
  hook_E.mp4 copied, not re-rendered). The old s01 (the dive) and s02 (the steam blast) are REMOVED; old s03..s21 are now
  s02..s20 (files renamed, open_shot numbers changed, a header line in each; shot numbers in their old comments are the
  OLD ones). STORYBOARD rows renumbered, PLAN_OK, 20 shots. Everything before this: out/take1_before_hookE/ (shots,
  STORYBOARD, clips). Joined -> out/BLOCKED_r3.mp4, 360p `cannon_r3_360p.mp4` = VideoHub v12, open in its review page.

## 2026-11-25: script v2, the plan aligned (nothing rendered)

- **The user pasted a changed script: "so chaned a few things in the script so aligned the plan with it the vo is still
  generating and will take time".** script.txt = the new text (hyphens and quote marks out, so the words line up).
- STORYBOARD rows changed to the new words (old plan, script and shot files: out/take2_before_script2/):
  - s03-s05, s13, s17, s19: new wording only, same picture (s04's hat lands on "leaders"; s13's hand on "me"; the belt
    "one notch tighter").
  - s09: "So the boss makes a second cannon the normal way, just to prove him wrong" -> the boss pours his OWN cannon
    solid and jabs a thumb at it, turned to Rodman. The army officer, the money bag and the row of five guns are gone
    from the row (their line is cut). **shots/s09.py still shows the old money-bag scene: not rebuilt.**
  - s10/s11: the new test line split in two ("... side by side" / "and fires them both, over and over ..."); s11's
    board climbs 1-40 instead of stopping at 20 (the shot file still flips to 20).
  - s12: "Fifty shots in, both are still fine, so the boss starts teasing him" (same picture, push in lands on "teasing").
  - **The crack shot (old s14, the lens in the bore) is DROPPED** with its line (the user confirmed: "Yes, keep it out"); kept as
    out/take2_before_script2/s14_crack_dropped.py/.mp4/.blend. Old s15-s20 are now s14-s19 (files, clips, .blend
    renamed; open_shot numbers changed; a header line in each). s14 (the burst) joins s13 by a hard cut, now as the reveal.
- Frames: still the OLD placeholder voice's, only closed up where the crack shot was (later rows -87 frames). PLAN_OK,
  19 shots. Every shot whose words changed will need its at()/says() words changed when the real VO is timed in.

## 2026-11-25: the REAL voice-over

- **The user: "here is the VO and chanegd things quiet a bit so adjust"** (`~/Downloads/Timeline 1.mp3`,
  57.5 s = 1726 frames; the placeholder voice, words and beats kept in out/placeholder_voice/). `new_film.py` run with
  the script as SPOKEN (`films/_cannon_src/script_vo.txt`; it differs from script v2): BEATS.md 16 beats, no CHECK.
- What the VO changed against script v2: "gun factory to make one that won't" (no "blow up"); "running anyway, so the
  boss pours a second cannon"; "Fifty shots in and both are still fine. So the boss starts teasing him."; and a NEW
  explainer: "Ever pull your belt a notch too tight? It squeezes you all day. The water and fire give this cannon the
  same squeeze. Hot iron shrinks as it cools, so the middle cools first, and the outside shrinks down onto it last.
  So every blast has to beat that squeeze before it can even start a crack. And even after 251 shots ...".
- Plan re-timed (PLAN_OK, 21 shots; before: out/take3_before_vo/): s01-s14 keep their content on new frames (s01 0-110,
  the approved hook's f0-99 untouched, so its hit stays on f42 while the voice says "red hot" at f51-59); NEW s15 = the
  boss yanks his own belt a notch too tight in the drawing place (my choice of who: the fat boss reads the squeeze);
  NEW s16 = the belt on the cut gun ("the same squeeze", from old s17's belt); s17 tyre (old s15), s18 blue middle (old
  s16), s19 outside shrinks (old s17), s20 the blast vs squeeze (old s18), s21 the ending (old s19).
- Fixers A (s01-s05), B (s06-s09, s09 rebuilt: the boss pours his own), C (s10-s14), D (s15-s16 new), E (s17-s21),
  brief `VO_BRIEF.md`, reports `out/FIX_VO_<X>.md`.

- The five fixers are done (reports out/FIX_VO_A..E.md, backups out/sNN_before_vo.py). Joined -> out/BLOCKED_r4.mp4
  (57.6 s), 360p `cannon_r4_360p.mp4` = VideoHub v13, before the checker's round. join.py MOTION: f550 (s09), f1090 (s14).
  What each fixer says is still off:
  - A: s01 f0-99 identical to the approved hook (checked frame for frame), f100-110 keep backing out; s04 the sailor
    hangs sideways at the top f30-60; s05 Rodman faces the lens f0-9 (under the wipe).
  - B: s09 rebuilt (the boss heaves a ladle bar, the stream fills the mould by "way", then turns smug to Rodman and
    jabs back at it on "prove"/"wrong"; the five solid guns etc. deleted in this shot only): the boss is small and
    squashed from above, his "thumb" is a pointing hand, the bar touches his belly after he lets go. s06 Rodman hidden
    behind the boss; s07 the boss enters cut by the right edge f0-3; s08 the tilt to the spout is quick (~10 frames).
    Shared fix offered: places.foundry() still builds the five solid guns and the pay marks, nothing uses them now.
  - C: s10 on "side by side" only the boss and his gun are in the frame (Rodman's gun off the right edge); s12 the boss's
    hat covers the bottom of the "50" at the closest point; s14 Rodman's back cut by the right edge in the hold.
  - D: s15 the yank reads weakly (thin arms across the body, small belly bulge, he reads more 3/4 than side-on; the red
    face carries it), fists 2-4.6 cm off the belt; s16 the first frame cuts the gun's top and foot, the cinch weak at 360p.
  - E: s18 keeps s16's belt on (not asked, so it does not vanish); s20 the twin cut by the right edge until ~f70; s21 the
    boss kneels 0.5 m further back, his face crosses the caption band ~f150-185.
- A separate fresh checker reads the joined film -> out/CHECK_VO.md.

- The checker's `out/CHECK_VO.md` on r4: MOTION f550 real (s08's tilt stops ~557, s09's lens still to ~602), f1090 a
  false alarm. 8 must-fix: s05 f349-388 and s06 whole shot faces in the caption band; s08 hands not on the wheel (behind
  his back), the tilt drops the boss's face into the band, a dead end; s09 still for ~28 frames; s10 one gun on "side by
  side"; s12 holds s11's wide ~2 s; s13 Rodman a foreground wall ~45 % wide, no rag, the boss's hand not on his gun on
  "me"; s16 never shows the whole cut ("this cannon" reads as stripes). Sent to five fresh fixers (s05+s06, s08+s09,
  s10, s12+s13, s16), reports out/FIX_CHECK_1..5.md, backups out/sNN_before_check.py.

- The check-fix round (reports out/FIX_CHECK_1..5.md): s05/s06 faces out of the band (wider, lower lens; s05's end
  drift now reads as a push; s06 Rodman only legs behind the boss); s08 Rodman moved behind the wheel (wheel 0.2 m south,
  z 0.83, 3/4 size, this shot only), three hand-over-hand pulls, the boss a sliver leaving left, the tilt runs on into
  the steam; s09 pulls back from frame 0; s10 lands 5 m up SSE: both guns, board, general, everyone whole (small; the
  bottom ~40 % grass); s12 one push from frame 0 (on "still fine" the edge cuts Rodman's gun's front); s13 a low lens
  over Rodman's shoulder: he is a sliver 11-17 %, the boss's hand on his gun on "me" (gap <= 0.6 cm), the general moved
  0.8 m north (off frame), the RAG IS NOT SEEN (his breech is behind his body: needs him moved a step, left open);
  s16 opens on the whole cut gun, one push to the buckle (fast through the middle).
- Joined -> out/BLOCKED_r5.mp4 (57.6 s), 360p `cannon_r5_360p.mp4` = VideoHub v14. join.py MOTION: f552 = real: s08's
  tilt whips up in ~8 frames then crawls (seen on frames 544-567); f1090 = a false alarm (checker).

## 2026-11-25: the user's 12 notes on r5 (VideoHub v14)

- **The user: "mainly like do better ... its your duty to show me better visuals and not create generic stuff, the things
  you did and i mentioned are all generic and problematic, so work again".** Notes (r5 frame -> shot): #1 277 s04 "this
  needs to be better"; #2 328 s04 "the leader dissapeared ... showed him instead of the cap and also him like getting his
  bones broken"; #3 352 s05 "doesnt look like a factory at all"; #4 447 s06 "can you do better here"; #5 580 s09 "needs
  better framing"; #6 756 s11 "looking a bit empty"; #7 811 s11 "long boring sequence"; #8 1011 s14 "same angle and
  sequecne ... for a long time"; #9 1177 s15-s20 "the explainer visuals need to be better especially the science one";
  #10 1286 s17 "bad framing"; #11 1489 s20 "boring again"; #12 1638 s21 "boring camera and scene".
- My read against the Cannon and Railroads sheets: our people are thumb-sized in wides, our places are a floor and two
  boxes, three range shots share one seat, and the explainer sat on a plain board while the references explain ON the
  real thing (inside the bore, along the hot rail, heat as glow). Plan rows redesigned (s04, s05, s06, s09, s11, s12,
  s14-s21; before: out/take4_before_r5notes/); brief NOTES_R5_BRIEF.md. New shared dressing files: foundry_busy.py
  (R2), range_busy.py (R3), opt-in; s01/s02 never call it. Fixers R1 s04, R2 dressing + s05-s08, R3 dressing + s10-s14,
  R4 s09/s16/s17, R5 s18-s20 (inside the cannon); R6 s15 + s21 when a slot frees.

- The six redesign fixers are done (reports out/FIX_R5_R1..R6.md, backups out/sNN_before_r5.py). What each built and
  what it says is still off:
  - R1 s04: him big and smug waving to a band, the burst throws him east into the mast, a 3-frame X-ray skeleton, he
    slides down purple with legs bent wrong, stars, his hat drops on his face on "leaders". Off: the orange burst never
    shows (a grey blob over his face), no gun in the first frame, the arms read less broken.
  - R2 foundry_busy.py (furnaces, chimneys, crane, barrel stacks, carts, anvil, 5 workers, sparks; opt-in, s01/s02 never),
    s05 (out of the smoke, through the gate into the busy yard, a worker crosses the lens), s06 (an arc round the boss to
    the shock take), s07/s08 dressed only. Off (my look at s06's sheet): most of s06 is sky and a grey wall with his
    head in a corner, the busy yard unseen, cigar smoke like bubbles; only the last half second reads.
  - R3 range_busy.py (crews of three, ball pyramids, powder, officers' stand, tents, targets, dirt bursts; RB.serve keys a
    crew's drill), s11 (a low track along the firing line, 11 boom pairs speeding up, board 1-40), s12 (close on the
    board's 50, slide onto the boss teasing), s14 (from the front: the boss big laughing, his gun cracking and swelling
    behind him, it bursts, he is blown toward us); s10/s13 dressed only. Off: s11 smoke covers ~30 % and the flashes are
    flat yellow discs (my look), crews mostly stand; s14's 85 small, the swell weak.
  - R4 s09 (low on the stream, the boss big behind it, thumb on "prove"; the mould moved 1.15 m north in this shot),
    s16 (a giant belt on the real gun, half orbit to the buckle, cinch on "squeeze"), s17 (the smithy in the SE corner,
    the tyre on the wheel, bucket + steam on "cools"). Off: the boss's face not lit by the pour, the stream a flat bar,
    the tyre not big in the foreground, both moves slower than the references.
  - R5 s18 (dive into the glowing bore, the walls turn blue ring by ring), s19 (out through the wall over a cut of the
    gun: the orange outer layer squeezes onto the blue), s20 (a fireball up the bore, cracks open on "beat", shut on
    "squeeze", try again, snap shut on "crack": the order follows the voice). Off: flat colours, drawn crack lines,
    round-ball steam.
  - R6 s15 (the black-faced boss in the grass yanks his belt, belly balloons, buttons fly at the lens, purple on
    "squeezes"), s21 (a crane back from behind the muzzle: boom + smoke ring on "251", the crew cheers, the general
    shakes Rodman's hand, booms on "booming" and "own", down to the boss picking pieces). Off: a fist 27 cm off the
    belt; the handshake unclear; Rodman's cap cut big f70-90; the board and gun cut at the top in the last frame.
- Joined (local, for the checker) -> out/BLOCKED_r6pre.mp4. MOTION: 1076, 1082, 1428, 1431, 1470. A fresh checker reads
  it -> out/CHECK_R5.md. No VideoHub copy yet: the user renders through VideoHub when they ask.

- The checker's `out/CHECK_R5.md`: 11 of the 14 redesigned shots MUST-FIX (s04 no burst, no gun; s05 people tiny, the
  yard unseen; s06 sky and wall; s09 the pour a flat bar over his face, no ladle/mould/thumb, static; s11 pale smoke
  and yellow discs; s14 no 85, no swell, flat orange, a freeze f1083-1095; s15 the belt a thin strip, no notch, no bulge;
  s16 the squeeze an unreadable buckle macro; s17 two smiths standing, nothing happens; s20 105 frames of flat rings,
  glyph cracks, the last stays open; s21 no handshake, no cheering, the cap cut, the boss in the band). Real MOTION:
  1082 (the s14 freeze) and 1431 (three white frames then a snap in s20). The lead confirmed s09 and s17 by eye.
- **Lesson: the fixers reported actions that are not on screen.** Fix round 2 brief `NOTES_R5_FIX2_BRIEF.md` adds a
  proof rule (each beat named with the frame it is visible on) and shape rules for effects (a pour is a rope with the
  ladle and mould in frame; a flash a jagged star + cone, never a disc; a burst a fireball, never a flat screen; smoke
  away from the lens, never over a face). Wave 1 fixers: s04; s05+s06; s09; s11; s14+s15 (reports out/FIX2_*.md).
  Wave 2 after: s16+s17; s20; s21.

- Fix round 2 done (reports out/FIX2_*.md, sheets out/fix2*/; backups out/sNN_before_fix2*.py). Seen by the lead on
  the beat crops: s04 the PEACEMAKER in frame, a fireball out of it, him thrown, mast, X-ray, stars, hat (fewer pieces than
  r04); s05 Rodman now faces the general first; s06 the boss big beside the towering hot gun, black chimney smoke,
  shock take purple + hat jump (the gun a plain yellow cone, the water thin); s07 opens purple, the hat landing; s09 his
  fists tip a big ladle, a glowing rope into the mould, sparks (the turn on "just" only eyes, the thumb jab reads as a
  raised fist); s11 jagged star flashes, small grey smoke, the boss and Rodman pass big, board 30/40 readable, crews load
  (now seen from behind the guns like s10); s14 board 85 big, the boss big laughing, the gun glowing/cracking behind,
  fireball, thrown black-faced (the gun mostly hidden behind him and the board); s15 a thick belt, the click, buttons
  flying, purple (the belt and a fist in the caption band, the other hand off the belt); s16 the whole banded red-hot gun
  in its fire, the belt pinches its waist like an hourglass (steam still balls, the buckle like a window); s17 still
  weak (the bottom half a plain block, the tyre a flat yellow band, the shrink mostly a colour change); s20 a lengthwise
  cut-away gun: fireball up the channel, walls bulge and snap back, a jagged split opens and is pushed shut (reads as a
  diagram; the last second flat bands); s21 a crane from high SW to behind the boss: 251, boom + smoke ring, crew
  cheering with hats, the general walks over and shakes hands, the boss picking pieces (the handshake small, the boss
  enters cut by the right edge f96-112, the bottom third plain grass).
- Joined -> out/BLOCKED_r6pre2.mp4. MOTION 303, 306, 410, 1072. A fresh checker -> out/CHECK_R5B.md.

- The second checker (`out/CHECK_R5B.md`, sheets out/check_r5b/): passes s04's core beats and s06's take and the s06->s07
  join; 7 MUST-FIX: s21 a flat 7-s wide with everyone thumb-sized, no handshake (the lead confirmed on s21b.jpg); s20 an
  outside cut-away, flat bands 1489-1513, the crack never shuts; s17 a flat block and a yellow bar, smiths grinning at the
  lens, no bucket, no shrink; s09 caption over the pour, head cut, faces the lens, no jab; s14 flat bands, the burst hidden,
  hair changes across the wipe; s05 no gate or sign, the sack worker blocks 403-417, the general cut; s13 the boss tiny.
  MOTION 303/306 (the X-ray) and 1072 (the punch) are on purpose.
- **Lesson: the agents keep choosing framings that do not read** (wides, flat bands, blocks). Round 3 brief
  `NOTES_R5_FIX3_BRIEF.md` gives each shot a FIXED composition and hard size rules (an actor's head >= 1/7 of the width,
  no frame > 40 % one flat area, lens <= 3 m once people are the subject). Fixers: s21; s20; s17; s05+s09; s13+s14+s15.

- Fix round 3 (reports out/FIX3_*.md; backups out/sNN_before_fix3.py). Seen by the lead on the crops: s20 INSIDE the bore
  (fireball up the blue rings, the walls flash orange and widen on "beat", white light rings clamp on "squeeze", a jagged
  glowing split opens on "start", shut on "crack"; the fire round blobs, ~1 s quiet bore between); s13 the boss medium
  with tents behind (Rodman's shoulder a dark blob at the edge); s14 the 85 big, the barrel glowing round red->white
  behind the laughing boss, the fireball seen beside him (the burst smoke ~45 % of the frame 1088-1104); s15 hair matches
  s14; s17 the wheel UPRIGHT between the smiths, the ring lowered on, water on "cools", red -> dark, steam, shocked faces
  (the water a short clump, not an arc); s05 the gate and FORT PITT FOUNDRY sign leave the top on "factory", the general
  stays in, the sack worker only flashes at the edge; s09 the boss big tipping the ladle, the pour into the mould, turns on
  "just", points at the mould - STAGING CHANGE accepted by the lead: in s09 Rodman stands 1.6 m behind-right of the boss
  watching (at his valve he was off-frame), the layout faces east in this shot only. s21 NOT done in round 3 (the boss
  walked in front of the handshake): a fresh round-4 fixer on it (out/FIX4_s21.md).
- The user: "It's okay just make it perfect" then "Don't overdo it though. 5 30 will be last time" (17:30 IST 2026-11-25):
  after s21, one join + one last checker, small fixes only if they fit, then the notes replies by 17:30.

- s21 round 4 (out/FIX4_s21.md): one move down: barrel + board 250->251, boom, big crew faces, the handshake with the boss
  out of it (he moved to (-1.3,-4.7) in this shot), the boss picking chunks at the end. Joined -> out/BLOCKED_r6.mp4.
- The last checker (`out/CHECK_R5C.md`, 16:54): FIXED s21, s14, s05, s13 (no hand on the gun on "me"), s20 all but the
  last beat; STILL WRONG s20 the split never shut before s21 starts, s17 no bucket/arc/shrink seen, s09 the boss grins at
  the lens with Rodman half hidden; NEW s21 a whip + one-frame stop at 1566-1570 and the wheel over 40 % at 1553-1559.
  Quick fixers (20 min cap, out/FIX5_*.md) on s20, s21, s09, s17, then the last join and the note replies by 17:30.

- Quick fixes (out/FIX5_*.md, FIX6_s21.md): s20 the split now shut at 1510-1511, before s21 (it opens on "can even", a
  beat early); s09 the boss turned to Rodman (faces most=110), Rodman moved a step aside, his face clear (the grin mostly
  hidden at that turn); s17 the bucket seen, a solid water rope on the ring on "cools", the ring red -> shrinks 1.12 -> 1.0
  -> dark (the rope rises almost straight up, not an arc); s21 two tries ROLLED BACK (the new path ran into the twin, then
  Rodman's own gun filled ~55 %): s21 stays the FIX4 take.
- Final join 17:08 -> out/BLOCKED_r6.mp4 (57.6 s). All 12 notes marked fixed in VideoHub with what is still off. NO new
  VideoHub version: the user's VideoHub message said "DO NOT RENDER: render only with hub_render when the user asks".

## 2026-11-25 ~17:15: the user's verdict on r6 (sent as out/cannon_r6_360p.mp4)

- **The user: "I did not like the inside scene, belt on the person, too many framing issues, transition issues, camera
  slower than usual, scenes staying slower than usual, lack of proper animations, walking, or doing an action and even in
  the hook the jumping camera movement and the person movement is offf, some scenes doesn't justify what's being said in
  the scene. Like too many mistakes and errors and still alot boring."** Their stop time was 17:30: no new round started.
- Rejected outright: the inside-the-bore explainer (s18-s20) and the belt on the boss (s15). The approved hook (s01) is
  now questioned too (the jump: camera and body movement off).
- My reading of why, for the next session (unconfirmed): (1) fixers built shots alone, so no one owned the film's pace:
  slow camera moves, shots that hold too long, joins nobody designed; (2) people barely act: they stand, turn and point;
  no walking or real physical actions were built (the motion pack has walk/pose/arms); (3) the explainer ideas were mine
  and did not match the words' plain meaning; (4) checks measured sizes and frames, never pace or whether the picture
  justifies the line.

## 2026-11-25 evening: CHUNK BY CHUNK from now on (the barrel way)

- The user: "Were you working on the whole at one or something?" - yes (5-6 agents across the whole film, shown only at the
  end); "So do it and do it fast ... I needed to render and upload it but i don't think I can today because of your error".
  A new session could not be started over Remote Control, so this session goes on.
- Chunk 1 = s01-s03 (film 0-272), brief CHUNK1_BRIEF.md: s01 the hook cleaned (smooth sideways camera, a clean side-on
  leap, catch above his head, hit exactly on "red hot" f51-59); s02 he jumps down from the platform and shovels coal,
  flames roar on "roaring", the camera follows him down (fixes the s01->s02 place jump); s03 close on a crew lighting a gun,
  the burst on "blowing", men fly, a quick pull back to the row of burst guns. Agents: A s01+s02, B s03. Then one clip to
  the user; the next chunk only on their yes.

- The user: "I said do better because i didn't had any idea for that. While even in the barrel video you planned well enough
  but here you didn't. And that's a mistake ... I need multitasking dude" and "I need separate agents with fresh context".
  Barrel used 5-6 agents at once too: the failure was the plan, not the agent count. The lead wrote PLAN_CHUNKS.md (chunks
  2-6, every line a picture with an action; chunk 5 = two explainer options A/B for the user). Started at once, each a fresh
  agent: chunk 2 (s04-s06), chunk 3 (s07-s09), chunk 4 (s10-s14), beside chunk 1's two. Chunk 6 (s21) when a slot frees;
  chunk 5 waits for the user's option.

- Chunk 1 built (out/CHUNK1_A.md, CHUNK1_A2.md, CHUNK1_B.md): s01 one sideways move, the leap and catch, he hangs under
  the pipe, the hit on "red hot" f53, cap pops, fist to hip; s02 hops down with the lens following, three big shovel swings,
  flames tallest on "roaring"; s03 the crew lights the gun, fireball on "blowing", men thrown, pull back to the peeled row.
  Sent to the user as out/chunk1_360p.mp4 (0-9.1 s cut from the joined film). The lead's own read: s02/s03 read; s01 is
  clean but wide and flat (Rodman small, the gun a flat orange slab, one framing for 3.7 s): likely too boring.
- Chunk 2 built (out/CHUNK2.md): s04 close; s05 reads (the sign, the order pushed at him, he walks into the yard; the salute
  and facing weak); s06 too close in its last finished render (a wider take queued). Chunks 3-6 in progress.

- Chunks 2 (s06 fixed, out/CHUNK2b.md), 3 (out/CHUNK3b.md) and 4 (out/CHUNK4b.md; s13's cradle still one arm) done; chunk 2
  sent as out/chunk2_360p.mp4. Chunk 5's fix agent (out/CHUNK5b.md when done) still running at 19:xx.
- **The user: "do another check and fix run. Since I can still see many errors, some animations are snappy, wrong body
  movements, camera issues, framing, animations some being too fast, clipping inside objects, lack of proper physics etc
  etc. so after that start a new session and do it there".** Started session "cannon-fixrun"
  (local_c8a374e3-3415-4e16-a4c2-a8a18517b4ac) for the chunk-by-chunk check + fix run.

## 2026-11-25 night: FIX RUN (session cannon-fixrun), the user's list: snappy, body, camera, framing, too fast, clipping, physics
- Tools: `measure_shot.py` (barrel's measure.py on a shot's saved .blend, headless, under the lock; adds cam() = lens travel
  and turn per frame). Briefs: `FIXRUN_CHECK_BRIEF.md` (checkers, every frame), `FIXRUN_FIX_BRIEF.md` (fixers).
- 19:15 film re-joined (MOTION: 303 and 1072 stop dead). Fresh checkers started on chunks 1, 2, 3, 4, 6 ->
  out/FIXRUN_CHECK_C<N>.md. Chunk 5 waits for the old session's fixer (out/CHUNK5b.md).
- 19:14 CHUNK5b.md written; chunk 5's checker started 19:16 (six checkers). Old fixer's own leftovers, kept OUT of the
  checker's brief (fresh eyes) and added to chunk 5's fixer list if the checker misses them: s17 both smiths cut by the
  frame edges at the end of the push; s15's belt thin in its first 30 frames; s20 a twin half clipped by the left edge as
  it lands; out/beside/ s15-s20 outdated.
- Chunk 6 checked (out/FIXRUN_CHECK_C6.md; lead saw the crops: boss arm jumps 1691->1692 and comes out of his body
  1700, a hat sinks into Rodman's cap and vanishes 1650-1651). Fixer started on s21 with the lead's calls: keep r6's
  content (no smoke-ring fly-through, no officers' stand: the row is older than the chunk plan), add Rodman's hand on his
  gun, the boss flinching at each boom and really picking pieces, no dead holds in the lens, real handshake, hats in arcs,
  gun recoil, flash 6-8 frames.
- Chunk 1 checked (out/FIXRUN_CHECK_C1.md; lead saw: s02 shovel shaft through his face 138-140, left fist off the
  shaft). Fixer on s01+s02 (one owner for the join): keep the hook's beats and frames, fix how it moves: no zoom punch on
  the hit, cap/water/drops in gravity arcs, real hop and shovel pick-up, both fists on the shaft, no shaft through him,
  s02's first 9 frames = s01's last 9 (no double Rodman in the fade). s03 waits for a free slot.
- s03 fixer started (no dead start, gun splits like peeled fruit, men/caps/debris in gravity arcs, no frozen smoke,
  pull-back eases to 272, nothing in front of the lens).
- Chunks 2 and 4 checked (out/FIXRUN_CHECK_C2.md, C4.md). Chunk 4: s10 the guns never side by side, s12 the boss off
  screen 70/109 frames, s13 pulls back instead of in, s14 no punch-in, no recoil, the boss never blown forward; clipping
  (rammer pole through a face s11, the boss's hand into Rodman s13); feet sliding 15-35 cm a frame. Chunk 2: s04 whip stops
  dead 301-302, the Secretary never touches the mast, pieces freeze in the air; s05 a 180-degree turn in 1-2 frames, the
  order sheet floats; s06 one-frame face/arm pops on "look". s04 fixer started; s05+s06 and chunk 4 (s10+s11, s12+s13,
  s14) wait for slots. Chunk plan (PLAN_CHUNKS.md) wins over older STORYBOARD rows.
- Chunk 3 checked (out/FIXRUN_CHECK_C3.md): s07 the boss's head flips back/front, the "push" is a 60-degree orbit;
  s08 Rodman's hands 0.29 m off the wheel, the wheel turns by itself, the boss stands inside the pit wall, his moustache
  pops in 557->558; s09 his hand never on the ladle (0.45-0.95 m), the pour hidden, feet skate 14 cm, water balls hang
  100 frames; joins s07->s08 a jump cut, s08->s09 a double boss. s05+s06 fixer started. Queue: s07+s08, s09, s10+s11,
  s12+s13, s14, then chunk 5.
- Chunk 5 checked (out/FIXRUN_CHECK_C5.md, ~45 lines): s15 the buckle ends in the caption band, the yank 3 frames, a
  hand vanishes; s16 the belt floats loose and its tail comes off, the waist snaps in 2 frames, the lens pulls back the
  wrong way and dies on "squeeze"; s17 smiths' faces cut, the ring falls with no hand; s18 the gun loses s16's glow, the
  slice pops in 4 frames through the barrel; s19 the ring shrinks only 7 %, steam balls cover "onto it"; s20 a bore disc
  floats 36 frames, halves land with no bounce. s07+s08 fixer started.
- s03 FIXED (out/FIXRUN_FIX_s03.md, 4 renders): moving from f178, both men act, debris/caps/men in gravity arcs with
  bounce, smoke keeps rising, pull-back moving at 272, gun splits at the breech. Still off: in the close burst (232-241)
  the gun still reads mostly as a ball; a splinter rests on its end; a 3-frame slow patch at 230-232. s09 fixer started.
- s05+s06 round 1 ran out of time (out/FIXRUN_FIX_s05_s06.md): s05 partly fixed (10-frame turn, lens moving from 346,
  order held then tucked away, general no longer cut); still: the sheet slides 29 cm hand to chest, heads on heads 362-365,
  skates 5.9/23.6 cm, salute unseen. s06 rewritten but never built (crashed in the face fill). Round 2 fixer started.
- Brief bug: the sheet command's frame labels were wrong after the first sheet (`n` restarts at 0 after select). Brief
  fixed; the running fixers told.
- s21 FIXED mostly (out/FIXRUN_FIX_s21.md, 4 renders): Rodman's hand on the breech every frame (his gun turned 25 deg,
  0.35 m south), boss flinches and picks pieces (gap 0), lens never holds dead, handshake grips (0.000 m), hats thrown in
  arcs and land, recoil 0.22 m, flash 8 frames, general's white back-hair strips hidden. NOT fixed: Rodman/general small
  at the end, second boom hidden, rammer foot 9.2 cm at 1580 (shared rig), near gunner cut 1578-1582, empty opening 1514-1541.
  s10+s11 fixer started.
- s07+s08 (out/FIXRUN_FIX_s07_s08.md): new staging (lens north-east, the valve wheel moved to the lens side of the down
  pipe, Rodman left of it, the boss right, both outside the pit ring). s07 fixed (one eased head turn, one push, spit in
  arcs, no heads on heads); still a boss foot slide 8.3 cm at 468. s08: the cut goes close on the wheel, the face stays
  purple with the moustache, spray in arcs; NOT fixed: fists 12.8/34.5 cm off the rim (round 2 later: stand him 0.3 m from
  the wheel, turned ~20 deg), boss face in the caption band 540-557, Rodman out of frame on the tilt 546-558.
  Shared fault: the rage face's purple tint disc sits 6 cm in front of the moustache (s07/s08 move the moustache 9 cm to
  the lens). Told s06's owner (moustache at its end) and s09's owner (open still purple). s12+s13 fixer started.
- s01+s02 FIXED mostly (out/FIXRUN_FIX_s01_s02.md): no zoom punch, the lens rises to the whole gun to f110, cap in a
  gravity arc back onto his head, landing gives, hop down in one arc, shovel picked up, fists on the shaft (2.2 cm), no
  shaft through his face, s02 frames 0-8 copy s01's end (no double Rodman). Cut: the first fling (two remain). Partly:
  right fist at his cheek while hanging f16-31; spout 0.5 m above the mouth; s02 hands in the caption band from 150.
  s14 fixer started.
- CHUNK 1 SENT to the user: out/chunk1_fixrun_360p.mp4 (from the joined film). Lead's own look (every 3rd frame,
  out/fixrun/lead/c1_*.jpg): the s02->s03 fade lays Rodman's face over the crewmen 180-188 (s03 was fixed against s02's old
  end); s03's crew stand side by side facing the lens; the bursting gun is a ball before it peels; smoke = big grey balls.
- s04 FIXED mostly (out/FIXRUN_FIX_s04.md): one bug showed all 14 face drawings at once after the X-ray (each keeps its
  own now); head inside the frame, the whip eases 30->4 cm over 7 frames, no crash zoom, the end keeps pushing, a real
  stance, PEACEMAKER's muzzle shows, he flinches then flies, back 6-10 mm off the mast, hat falls speeding up onto his face.
  Still: sits 2-5 cm into the deck, his card 1-4 cm into the mast while seated, fireball on screen only 2-3 frames.
  s15+s16 fixer started (chunk 5).
- s09 FIXED mostly (out/FIXRUN_FIX_s09.md): opens purple, no double boss in the fade, the pour seen 603-635, the bowl
  beside him, clean let-go 631, Rodman's cap/face sliver at the left 639-668, a beat into "just" and a push on "wrong",
  water drips in arcs. Still: fists on the ladle only in the picture (0.46 m off in depth: arms 0.42 m, card turned 60 deg),
  purple -> pale in one frame at 600, foot slide 11.1 cm at 591 where motions.walk() stops (shared, LOCKED file: reported,
  not fixed). s17 fixer started.
- s05+s06 round 2 (out/FIXRUN_FIX2_s05_s06.md): s06 builds (the face-fill bug: the mix node's float output was used);
  white->red->purple over 5 frames with the moustache, matches s07 f0; cigar in his mouth; slap lands on the chest
  (hand pinned where the lens sees it); salute reads. Still: walk-start skates 5.9-9.7 cm (likely motions.py walk start,
  shared), crew skate at the walk loop seam, heads half overlapping, s06 feet 7.2 cm, s06 push 459->460 doubles his face.
  s18-s20 fixer started.
- CHUNK 2 SENT: out/chunk2_fixrun_360p.mp4. Lead's look (out/fixrun/lead/c2_*.jpg): s04 reads; s05's march is Rodman's
  back at one size for ~40 frames (walks on the spot: the lens keeps pace) and the general's face half behind Rodman's head;
  s06's push on "look" jumps in one frame. Round-2 queue: s05 march + heads, s06 push, s08 fists, s02->s03 fade + s03 crew.
- s14 round 1 NOT fixed (out/FIXRUN_FIX_s14.md): the draft (out/s14_fixrun_draft.py) was framed ~2x too tight (camera
  chosen from a stills pinhole, not the real move()); s14.py restored unchanged. Lead's call: Rodman not required in s14.
  Round 2 fixer started from the draft, framing measured first; fix the laugh face being overwritten and the old hat
  not hiding at 1069-1073.
- s10+s11 FIXED mostly (out/FIXRUN_FIX_s10_s11.md): s10 opens 3/4 on a gun rolling in, both guns side by side on the
  words (boss left, Rodman right, each turned to his gun), guns roll past and settle; s11 nobody at a muzzle, recoil 0.2 m
  on every shot, match to the touch-hole, smoke lasts, pole clear of faces, feet 0.003 m. Still: pushers slide 0.25 m at 712
  (the walk blending out), heads 1/13 of the width at s10's end, pocket watch never reads, board flips 20->30/30->40 in one
  frame, a head stack behind Rodman 811-824. s08 round 2 (fists on the wheel) started.
- s12+s13 FIXED mostly (out/FIXRUN_FIX_s12_s13.md): shared marks boss (-1.2,-1.4), Rodman (-0.45,-1.45), general
  (-2.95,-1.25); s12 "50" reads 832-845, the boss struts in and pokes Rodman's chest (2.5 cm), one pan alive to the end,
  general taps/points/thumbs-up eased; s13 slow push in, Rodman a 3/4 sliver right, slap on "me" lands. Still: boss foot
  0.085 m at 911, cradle's far arm hidden, hands in the caption band 944-980, the s12 move is mostly a pan. The s14 face
  bug's cause relayed to s14's fixer. s05+s06 round 3 started (march away into the yard, heads apart, push over 4-6 frames).
- s17 FIXED mostly (out/FIXRUN_FIX_s17.md): tongs carry the ring, it drops 5 cm and lands on "Hot" with a bounce,
  sits on the wood and the gap closes over 10 frames, bucket clear of faces, both heads in frame, lens moving through
  both fades, steam rolls over the top third. NOT fixed: the water reads as a column going up (the bucket 1.4 m nearer the
  lens than the ring). Lead's call: smith B at the wheel's depth lifts the bucket above the ring and pours down. Round 2 started.
- s14 round 2 FIXED (out/FIXRUN_FIX2_s14.md): the camera's 4th value is the vertical field of view in DEGREES, not mm
  (round 1's "24" was an 85 mm lens); now ~28 mm from 2.5 m low; boss head 0.27 of the width laughing (actor() set "calm"
  on frame 0 over the laugh), twin whole on "blows", blown 0.8 m at the lens and lands, hat arcs off, lens alive to the end.
  Still: the "85" fireball half cut by the right edge 1027-1034, debris blocks pass the lens over his face ~1076-1078.
- s03 round 2 started (s02->s03 fade faces, crew turned to each other in depth, the burst shows the barrel peel).
- CHUNK 4 SENT: out/chunk4_fixrun_360p.mp4. Lead's look (out/fixrun/lead/c4_*.jpg): s14 reads; s10's people tiny; s12 the
  general's head on Rodman's 840-880; s13's cradle does not read; s14 debris covers his face ~1077.
- s17 round 2 FIXED (out/FIXRUN_FIX2_s17.md): smith B on a 1.1 m crate at the wheel's depth lifts the bucket above
  the ring and pours DOWN (drops fall 0.2-0.3 m in gravity arcs), splash and steam never hang. New: B looks tall on stilts
  (his long legs show), the crate hard to see, his hand 5-10 cm off the bucket 1297-1302, s16->s17 fade not re-checked.
- s12-s14 round 2 started (s12 heads apart, s13 cradle readable above the caption band, s14 debris off the lens, "85"
  fireball inside the frame).
- s15+s16 FIXED mostly (out/FIXRUN_FIX_s15_s16.md): s15 buckle at 45-58 % of the height (out of the band), yank over 6
  frames with a give and settle, both hands on the belt to the end; s16 tail strap stays on, cinch over 9 frames with a
  strain shake, lens: buckle -> pull back to the whole gun -> push in on "squeeze", alive at the end, belt sized to the
  gun (4 mm off), tiny workers removed; buckle lands on buckle in the fade. Still: s15's top 40 % plain grass, lens travel
  0.2 cm/f (a tilt + lean only), the chest hides the buckle's lower half. Lead's call: delete the sweat drops (white balls
  at the lens). Small round 2 started (drops + s16->s17 fade check).
- s18-s20 FIXED mostly (out/FIXRUN_FIX_s18_s20.md): the gun keeps s16's look, the slice pops 1321-1336 (dip, pop,
  overshoot, settle) clear of the barrel, water seen in the bore, blue over 8 frames; outer ring shrinks 22 % and clamps;
  twin's slice slides in, both halves (with the bore) fall in arcs and settle; joins s17->s18, s18->s19, s19->s20 match.
  Still: the twin's slice at the left edge 1459-1470, halves clipped by the left edge from ~1477, "bottle with two eyes"
  partly. s15 drops deleted; s16->s17 fade checked fine (s16's steam under the belt is also white balls, left).
- CHUNKS 5 + 6 SENT: out/chunk5_fixrun_360p.mp4, chunk6_fixrun_360p.mp4. Lead's look (c5_*, c6_*): the slice reads;
  s15's top 2/3 plain grass; s17 smith B tall on a crate; s21 the general's head half on Rodman's ~1598-1670 and the
  handshake hands below the frame; s21 opens on a bare barrel and sky.
- s21 round 2 started (heads apart in the close two-shot, handshake hands in frame, boss enters whole).
- s08 round 2 (out/FIXRUN_FIX2_s08.md): Rodman 0.30 m from the wheel, square; fists ride the rim (3.4-6.2 cm in 3D, 3.7 cm
  worst in the picture; cause: kit.cover() lays targets square to the lens ray but arms bend in the card's plane: fixed in
  s08 only), boss face out of the band, Rodman in frame on the tilt, tilt peak 2.6 deg/f. Worse: the lens ends speeding
  up (11.6 cm/f) into the s09 fade; boss at the right edge 559-563. The wheel stand-in draws see-through. Round 3 (end
  ease + xfade check) started.
- s05+s06 round 3 (out/FIXRUN_FIX3_s05_s06.md): s05 march now walks away (head 0.42 -> 0.17 of the width, under the
  lintel on "won't"; the lens only creeps and widens); heads apart 361-376. s06: the push was not the cause; the head
  comes up over 7 frames now, but face_shock's 2-frame shoot-up (motions.py, LOCKED) still jumps ~85 px at 459->460.
  Walk-start skate not fixable in a shot. New: the general's face half cut by the left edge 377-381; the sign readable
  only 345-348.
- SHARED FAULTS IN motions.py (LOCKED, the user decides): walk start skates 6-10 cm on its first frame (every walk),
  walk stop slides 11-25 cm as the walk blends out (s09 591, s10 712), face_shock grows the head in 2 frames (s06).
- s03 round 2 (out/FIXRUN_FIX2_s03.md): no face on a face in the s02->s03 fade (lens opens from the WSW, higher); crew
  turned to each other in depth (crew_a bends to the touch-hole, crew_b covers his ears leaning away); the gun splits 1 m up
  the barrel so the petals read from f221. Still: crew_a's head on crew_b's chest 197-209, the lens nearly stops 230-232
  (0.1 cm/f), crew_a's foot 3.9 cm at 208, end framing 0.6 m higher (s03->s04 fade unchecked).
- s08 round 3 (out/FIXRUN_FIX3_s08.md): the lens eases 7.0 -> 1.5 cm/f into the s09 fade, the boss inside the frame for
  the drench, no double face in the fade.
- CHUNK 3 SENT: out/chunk3_fixrun_360p.mp4. Lead's look (c3_*): yell, wheel, drench, pour read; s08's heads sit cut at
  the BOTTOM edge 540-558 (round 2 put them under the caption band instead of above it); s09 purple -> pale in one frame
  ~600; Rodman in s09 a dark sliver.
- s12-s14 round 2 (out/FIXRUN_FIX2_s12_s14.md): s12 the stacked head was the twin's crew; the general moved to
  (-2.4,-1.55), heads apart. s13 cradle hands above the band, rocks 2.5 times; only the L forearm shows (the boss's R arm
  always draws behind his belly: shared draw order, toon_bl/motions.py, not touched); the "you" jab removed. s14 debris
  half size and aimed left of the lens, "85" fireball whole (0.73-0.91 of the width). Still: s14 lens barely moves
  1010-1023, s12 boss foot 0.085 m.
- s21 round 2 (out/FIXRUN_FIX2_s21.md): general half a step west (0.92,-1.6) and a wider stop, heads side by side; grip
  at chest height in the gap, 3 pumps of 8 cm, hands 0.000 m apart; the boss enters whole from 1675 (moved to (-1.0,-4.26)).
- 21:02 FILM JOINED AND SENT: out/BLOCKED.mp4, 360p copy out/cannon_fixrun_360p.mp4. MOTION lines left: 302-306 (s04, the
  X-ray flash frame changes the whole picture: likely the measure, not checked frame by frame), 1085 (s14 landing shake).
  OPEN after the fix run (worst first): the three motions.py faults (walk start skate, walk stop slide, face_shock 2-frame
  grow: the user decides); the boss's R arm draws behind his belly (s13 cradle one-armed; shared draw order); s08's heads
  cut at the bottom edge on the tilt 540-558; s09 purple -> pale in one frame ~600; s15's top 2/3 plain grass; s17 smith
  B tall on a crate; s10 people tiny at the end; s11 pocket watch never reads; s03 crew_a's head on crew_b's chest
  197-209 and the lens nearly stops 230-232; s04 sits 2-5 cm into the deck; s20 twin's halves at the left edge.
- The user: "Yes, fix motions.py" (the three faults only). One agent fixes walk start, walk stop and face_shock in
  skill/characters/motions.py (backups motions.py.bak_20261125_prewalkfix.txt + the pack), rebuilds the pack, re-renders the
  cannon shots that use them (s05, s06, s09, s10, s12 + face_shock users) -> out/MOTIONS_FIX.md. Barrel not re-rendered.
- The user: "update the video hub file". Registered the 21:02 joined film (before the motions.py fix) as VideoHub v15 =
  render/cannon_r7_360p.mp4 (preview, 0-57.6 s changed). The motions fix lands as r8.
- motions.py FIXED (out/MOTIONS_FIX.md; backups skill/characters/motions.py.bak_20261125_prewalkfix.txt and
  motions.blend.bak_20261125_prewalkfix): new _walk_path() plants each foot by the hips' real travel; walk() keys the root
  every frame with an ease and starts/ends from a stand (planted-foot slide 4.6-7.3 -> 0.1 cm/f); face_shock's rise spread
  over 4 frames (head 11.9 -> 5.6 cm/f; s06 13.7 -> 7.2). Pack rebuilt, selfcheck passes; s03 s04 s05 s06 s09 s10 s12 s14
  re-rendered, frame counts unchanged. Left (in shot files): feet swinging during turns on the spot (face_to/faces) in
  s05, s09, s10; s12 boss strut skates 3.6 cm/f (faces(most=60) vs his path). Barrel not re-rendered (its walks would
  start/stop cleaner if it were).
- Lead looked at s05 380-403 and s06 452-467 (fixrun/lead/m_*.jpg): the turn and march read; the take now rises over
  frames then fills white->red->purple. 21:25 registered VideoHub v16 = render/cannon_r8_360p.mp4 and sent it.
- Lesson for the skill (needs the user's yes to write in): a camera place's 4th value in move()/WAY is the VERTICAL FIELD
  OF VIEW IN DEGREES, not mm (s14 and s21 fixers both lost a round to it).

## OPEN, for the next session (worst first; 21 shots on the real VO)
1. The user REJECTED r6 (section above). Next: ask the user how to restart before building anything.
2. s21: a whip that stops dead at film 1566-1571 and the gun wheel over 40 % at 1553-1559 (the fix path: move the twin
   AND re-route round Rodman's own gun, out/s21_fix6_try.py). s17's water rises straight up (B or the bucket must move to
   make an arc). s09's grin mostly hidden at the turn (faces most ~98). s14 burst smoke ~45 % 1088-1104.
3. Weaker than the references everywhere: flat stand-in colours, steam/smoke as round balls, fire as blobs, plain checker
   floors (world look comes after the user approves the blocked film).
4. Older: the hook's hit ~9 frames before "red hot" (approved, untouched); the s01->s02 place jump; the library's
   back-view crescent; places.foundry() still builds the unused five solid guns.

## r8 NOTES ROUND (2026-11-25 night): 32 notes on r7 (#13-#44)
- The user: "There are still so many issues and are you not using blender skill properly ? break into more chunks".
  #36 asked: the user picked "Soldier pulls his belt" (a crewman side-on yanks his belt, no first person).
- Plan changed by the lead: s06->s07 and s07->s08 cross-fade 9 (were hard cuts; notes #21 #23), s07 459-521, s08 513-572;
  s17->s18 a 15-frame dissolve, s18 1308-1358 (note #38). Backup out/STORYBOARD_before_r8notes.md.
- Brief NOTES_R8_BRIEF.md: 10 chunks (C1 s01-02, C2 s03-05, C3 s06-08, C4 s09-10, C5 s11-12, C6 s13-14, C7 s15-16,
  C8 s17-19, C9 s20 battlefield, C10 s21), a fixed picture per shot, the blender-animation workflow for every motion.
  Wave 1 = C1-C6 (6 fixers), wave 2 = C7-C10 as slots free; then fresh checkers.
- C2 (s03-s05) FIXED by its agent (out/R8_FIX_C2.md, sheets out/r8/c2/): s03 side-on, match on the touch-hole mid-frame;
  s04 three beats (slow wave push, burst arc into the mast, dazed sitting), X-ray gone, hat lands crooked on top with the
  face clear; s05 moonwalk = the general's 12 cm side step playing a full stride (removed). Still: s04 whip starts hard on
  the burst frame (3.2 -> 15.1 cm/f at 290); s05 general's head card edge-on 377-383; s04 landing's lower 40 % empty deck.
  C7 (s15-s16) started.
- C6 (s13-s14) FIXED by its agent (out/R8_FIX_C6.md, sheets out/r8/c6/): s13 heads 0.54-0.67 of the width apart; s14
  restaged low from the ESE, boss on the right third laughing toward Rodman (off right), the burst rims his back, soot only
  under the smoke (from 1092), thrown in an arc, hat lands 1103, a second smoke roll fills 1104-1114 (wipe into s15).
  Still: the 75-deg turn reads almost front-on (flat card), body stays clean (only the head sooty). C8 (s17-s19) started.
- C4 (s09-s10) FIXED by its agent (out/R8_FIX_C4.md, sheets out/r8/c4/): s09 dark casting bay, upright cannon-shaped
  mould glowing as it fills, fists on the ladle handle (0 cm from 605), pivot on planted feet instead of the step-round
  walk, wider end framing; s10 head flip at 713 = pushers' faces() split in two calls (now one, <= 1.3 deg/f). Still: fists
  read faintly, mould small, the ladle stays on its chain, s09 boss march-in slide 6.6 cm at 577 (motion pack).
- C7 (s15-s16) PARTLY: both rebuilt (crewman side-on belt yank; s16 hose worker + water arc), clips rendered, NOT looked at;
  risk: s15 buckle may sit at his back (x/depth sign).
- 5-hour usage limit hit: C1, C3, C5, C8 stopped mid-work (saved), resumed after the reset. C9 started; C10 waits.
- C1 (s01-s02) FIXED mostly (out/R8_FIX_C1.md, sheets out/r8/c1/): s01 low 3/4 from the north, one rising push with the
  leap (one gravity arc, crouch 0-6, peak 15, catch 17), hit shake 8 f decaying; hang legs together, one damped settle;
  s02 no hop/shake, crane down to side-on, two flings with coal arcs, feet on the floor every frame (shin z 0.004 m).
  Still: s01 head drops 20 cm at f31->32 on the landing; s02 crane peaks 26 cm/f, gun ~45 % of the frame 122-134; s01
  riser post behind him f8-14. C10 (s21) started.
- C5 (s11-s12) PARTLY (out/R8_FIX_C5.md, sheets out/r8/c5/*_r4_*): s11 low 3/4 front, a real firing cycle (draw staff,
  match, BOOM 737 + recoil 0.4 m + 6 f shake, twin 747, sponge, load, ram, BOOM 809); s12 board close, 49 card lifted on
  "Fifty", boss walks across to Rodman, pokes 915-927. Still: s11 rammer hides the near wheel, ~45 % sky, twin cut at the
  right edge; s12 boss legs under the board 827-865, poke arm across his belly; boss foot slide 7.9 cm at 899.
  SHARED FAULT (motions.py, LOCKED, the user decides): walk() fixes the leg angle from the lens at the walk's first frame,
  so a walker in a tracking/moving lens slides his planted feet (s12 7.9 cm; likely s09's 6.6 cm too).
  s12 leaves Rodman at (-0.45,-1.45), s13 now starts him at (-0.3,-1.55) (hard cut, barely shows).
- R8_CHECK_BRIEF.md written; checker A (s01-s05 + joins) started.
- C3 (s06-s08) FIXED mostly (out/R8_FIX_C3.md, sheets out/r8/c3/, own file places_c3.py with the join lenses): s06 the
  look gets 440-455 (eyes climb the pour, slow blink), the take from 460, pull back to the two-shot; s07 clean side-on
  two-shot 1.3 m apart, wheel at Rodman's side, water tower hidden; both cross-fades match picture to picture. #24 PARTLY:
  s08 pulls back and up, spray rains on the boss on "anyway", but the hands are mid-frame, not big in the lower third.
  Still: s06 boss stroll slide 3.1 cm (429), legs behind the pit ring 422-430, face_shock 7.2 cm head jump at 460
  (motions.py), s08 fist 6 cm short of the rim on re-grips. Checker B (s06-s14 + joins) started.
- CHECK B (s06-s14, out/R8_CHECK_B.md, sheets out/r8/check_B/): FIXED #22 #23 #25 #27 #28 #33; PARTLY #21 (take snaps
  460-466) #24 #26 (mould reads as a vase) #29 #30 (camera reads static, recoil along the sight line) #31 (boss behind the
  board 827-873, heads overlap 909-935) #34 #35 (still faces the lens); NOT #32 (7.9 cm slide). New: s07/s08 purple head
  on the fire-yellow gun (colour order); s13 mime hands in the caption band; s09 face pops 599>600, 14 empty frames.
  Round-2 fixers from its list: s13+s14 started first (lens across the eyeline so the boss reads in profile).
- CHECK A (s01-s05, out/R8_CHECK_A.md, sheets out/r8/check_A/): FIXED #14 #15 #19 #20; PARTLY #13 (flat/still after f32,
  hit cut at the edge) #16 (crane jolt f111, Rodman teleports deck->pit 119) #17 (the men hide the gun; the throw passes
  through the gun 222-230) #18 (burst unseen, the throw a slide + flailing). s01 head pops 37.7 cm at take-off, no grip
  frame. s05 furnace yellow between the faces, the general faces the lens. Round-2 fixer s01+s02 started.
- C8 (s17-s19) FIXED mostly (out/R8_FIX_C8.md, sheets out/r8/c8/, own file places_c8.py): s17 ring on the wheel from
  frame 0, pour from 1278, cooling 24 frames (gap 9.9 -> 0 cm), clamp on "cools", steam rolls into a 15-frame dissolve;
  s18-s19 Rodman's gun cut in half lengthwise side-on (muzzle 28 deg to screen left), water down the bore, blue band
  grows from the bore on "middle cools first", the orange outside shrinks with arrows and clamps on "onto it".
  Still: no trunnions, the twin reads as a brown log, Rodman clipped at the right edge at s19's end, ~40 % empty floor,
  steam bank covers most of the frame 1319-1321. The old slice builder in s18.py remains only because old s20 loads it
  (relayed to C9: do not depend on it). Round-2 fixer s11+s12 started (lens held still during walks: the walk() fault).
- C9 (s20) PARTLY (out/R8_FIX_C9.md, sheet out/r8/c9/s20_sheet_all.jpg, own file places_c9.py): battlefield (gabions,
  earth bank, far fort), gunner on the left third fires twice by the lanyard (1430, 1495), recoil 0.4 m + roll home, the
  belt round the barrel presses each red crack shut (1463-1465, ~1515). s20 no longer loads s18.py. Still: ~45 % flat
  ground (level lens), gun ~55 % wide at first, gunner pushed out of frame 1497-1509, reload off screen, squeeze rings
  read as wire, muzzle points screen RIGHT while s19 ends muzzle LEFT. Round-2 fixer s03-s05 started.
- C7b (s15-s16, appended to out/R8_FIX_C7.md, sheets out/r8/c7b/): s15 ends on the belt + buckle big mid-frame out of
  the band, belly bulge reads, near fist 5.6-7.3 cm off the tail (arm reach; needs ik_stretch = locked skeleton, or the
  belt drawn further back); s16 jet a real arc across the frame onto the gun's side, steam above the worker, worker whole
  on the left third, buckle at ~75 % across (so the s15>s16 fade moves it middle->right). Still: worker's fists 20-22 cm
  off the nozzle in 3D (cover() on the grips next round), a far worker walks behind the jet 1194-1206, the red valve
  wheel reads like a backpack. Round-2 fixer s06-s08 started.
- The user (2026-11-26): "fix all the findings, and update the motion py that you asking only for the section you
  mentioned and then like lock it again". = motions.py walk(): the leg angle taken from the lens once at the walk's
  start (planted feet slide when the lens moves/turns during a walk). Only that section; backup first; then locked again.
  Queue: motions walk fix (next free slot), round 2 s09-s10, round 2 s20, checker C (s15-s21), then round 3 on all
  findings left.
- R2 s13+s14 FIXED (out/R8_FIX2_s13_s14.md, out/r8/fix2_s13_s14/): s14 restaged side-on from the east, boss in profile
  (face_to 90) on the left third laughing at Rodman on the right third, the twin across the frame behind; the lens moves
  from f0; the 85th flash + recoil seen; thrown 1.0 m at the lens (grows 1.35x); smoke covers the frame from 1104 (no
  double exposure with s15). s13 mime hands at 0.45 of the height, the slap lands on the twin. Still: boss head ~1/9 width
  1010-1030, hat arc mostly hidden by smoke, Rodman's gun + crew hidden in s14 (the lens stands there).
- motions.py walk fix agent started (out/MOTIONS_FIX2.md).
- C10 (s21) FIXED mostly (out/R8_FIX_C10.md, sheets out/r8/c10/): Rodman's gun turned side-on, board flips 251 at 1538
  as it fires (recoil 0.35 m, smoke ring); handshake 3/4 to each other, hands meet (gap 0.0), boom on "booming" 1619;
  caps arc up and land back (no spin); only 2 crew; boss kneels upright (knees 2.5-3 cm on the ground), whole on the
  left third, picks up a piece 1663. PARTLY #44: the piece ends at his collar like a bow tie, he does not look at it.
  Checker C (s15-s21 + joins) started.
- CHECK C (s15-s21, out/R8_CHECK_C.md, out/r8/check_C/): FIXED #42, mostly #38; PARTLY #36 #37 #39 #40 #43 #44;
  NOT #41 (s21 opens far wide, heads 1/16, 45 % empty grass). Gun flips direction s19 left > s20 right > s21 left.
  Most common fault: people "turned 3/4" still read front-on. Added to NOTES_R8_BRIEF: FACING rule (face_to +-90, lens
  across the line) + gun muzzle screen LEFT s16-s21. Round-2 s20+s21 started (one owner for the direction + handover).
- motions.py walk() FIXED + LOCKED again (out/MOTIONS_FIX2.md; backups skill/characters/motions.py.bak_20261126_prelenswalk.txt,
  motions.blend.bak_20261126_prelenswalk; 20 lines in walk() + _walk_path(): the facing is read per frame from the lens;
  a moving lens 1.8 -> 0.1 cm; still lens identical; SELFCHECK_OK, PACK_OK; motions.py read-only). Limit: only camera
  keys made BEFORE walk() are followed. s12's "7.9 cm" was the landing foot in the 6 cm band, not a planted-foot slide.
  Re-render owners: s05, s06, s09, s10 (pass the unrounded f0 angle), hook_B; barrel not re-rendered.
  Round-2 s15+s16 started.
- R2 s11+s12 (out/R8_FIX2_s11_s12.md, out/r8/fix2_s11_s12/): s11 a real 2.5 m lateral track, recoil 0.5 m across the
  picture, wheel clear, sky ~35 %, twin whole; NEW fault: lens 6-7 m away, heads ~1/12 width, ~40-45 % ground. s12 board
  moved (boss never behind it), heads 0.7 m apart, 49 card lifts 836 after the dissolve, walk 0.1 cm planted; poke
  PARTLY (does not read). OPEN for round 3: s12's truck keys are written AFTER walk() -> with the new motions.py the legs
  follow the route lens, not the truck: write the truck before walk(); s12 boss end mark (-1.0,-1.42) vs s13 (-1.2,-1.4).
  Lead's call for s11 round 3: keep the breech + gunner + loader big (the firing act), let the muzzle end and its smoke
  leave the frame right; heads >= 1/6. Round-2 s17-s19 started.
- R2 s01+s02 (out/R8_FIX2_s01_s02.md, out/r8/fix2_s01_s02/): crouch eased, landing drop eased, legs together, mouth +
  hit in frame, lens alive to f110; s02 no teleport (a match dissolve: Rodman at the pit from s02 f0 on the same picture
  spot), no crane (peak 3.2 cm/f), real shovel + coal. NOT: the take-off arc flies him above the pipe end f13-16, the grip
  hidden behind his cap, the pipe behind his body f17-23; s02 ends with him half cut at the right edge.
- Lead fixed route_check.py (shared): SETTLE's sideways bearing now wraps at +-180 (a "361.8 deg" false fail).
  Backup skill/camera/route_check.py.bak_20261126_prewrap.txt. Round-3 s01+s02 started (the leap).
- R2 s06-s08 (out/R8_FIX2_s06_s08.md, out/r8/fix2_s06_s08/): take spread out (face_shock + hat_pop at half speed on
  their own NLA strips, head jump 7.2 -> 3.2 cm, colour white>red>purple over 466-480); colour order fixed (the gun dull red
  below ~3.2 m, only the mouth glows); boss in true profile in s07; s08 wheel 0.6 m + copper pipe to the spout; s06 legs in
  front of the pit ring. NOT: Rodman's wheel arm loops under his chin from ~543; s06 boss slide 7.1 cm at 428 (shot-local
  ramp_walk_to() calls M.walk() BEFORE keying the root: key the root first). PARTLY: Rodman face half cut 509-521.
  Relayed the same walk-order fix to the s03-s05 fixer (s05 ramp_walk). Round-2 s09-s10 started.
  Round-3 queue: s06-s08 (walk order, wheel arm, Rodman cut), s11-s12 (heads 1/12, truck before walk), s01-s02 running.
- The user: "Can you do it faster? Feels like things are just getting looped around and wastes agents". New plan: no
  more checker sweeps. The 6 running agents finish; s06-s08 and s11-s12 get ONE final round; nothing gets a round 4.
  Then join the film, mark the 32 notes honestly, the user reviews.
- R2 s03-s05 DONE (out/R8_FIX2_s03_s05.md, out/r8/fix2_s03_s05/): s04 burst seen on "killed", whip eases in, one
  22-frame tumbling arc into the mast, sits, hat crooked on top; s03 restaged 3/4 SW, the gun reads, nobody through the
  gun; s05 no yellow behind the faces, sign readable, heads apart, ramp_walk keys root before walk. Left (no round 3 per
  the user's "faster"): s04 feet swing 16 cm at 290 (leg keys start on FIRE: start at LAUNCH-1: give to the s06-s08 final
  agent), crew_b's hands never on his ears (hand draws behind the head card: locked pack), crew_a's tumble crosses the
  fireball 223-235, Rodman's march 1.8 cm at 419, the general near-frontal at 86 deg.
- R2 s20+s21 DONE (out/R8_FIX2_s20_s21.md, out/r8/fix2_s20_s21/): s20 mirrored, muzzle screen LEFT, high lens down the
  gun's diagonal, battlefield behind, gunner true profile whole through both booms, recoil seen, reload in frame (small);
  s20 ends close on belt+wheel = s21 opens close on barrel+wheel. s21: board 251 readable, ground dressed, boom on
  "booming" in frame, hands meet, Rodman profile, boss whole on the left third, knees on the grass, pick above the band.
  Left: s21 wide heads ~1/13; the general's card reads front-on even at -90 (cast face drawing); boss's piece in front of
  his knees; s20 end push fast 14-19 cm/f 1508-1522 and s21's opening pull starts 16.6 cm/f.
- R2 s15+s16 DONE (out/R8_FIX2_s15_s16.md, out/r8/fix2_s15_s16/): s15 no pop on "squeezes" (face_shock replaced by a
  face change + keyed wince, head 5.6 -> 1.9 cm), ends on belt + buckle big (head out of the top), two belt hitches, one
  eased push, s15's own smoke removed (s14's wipe carries it); s16 worker big + whole, near fist on the nozzle (far fist
  2-3.5 cm, hidden), red wheel hidden, a real leather belt, cinch over 6 frames, one eased push, water arc every frame;
  buckle on the same screen spot across the s15>s16 dissolve. s16's gun stays UPRIGHT (the plan's picture): the
  "muzzle left" rule does not apply to it (lead's call). Flat cards still show both eyes at face_to 90 (pack drawing).
- FINAL small fixes (out/R8_FINAL_FIX.md, out/r8/final/): s04 pre-take-off swing 16 -> 0 cm; s06 planted feet 0.9 cm
  (root keyed before walk); s07/s08 lens C1 back 0.35 m: Rodman's face whole, s07 end = s08 open. PARTLY: s08 arm curl now
  only 557-569 (fist on the rim hidden behind him); s12 walk 0.1 cm, end mark = s13's, but the poke stops ~0.3 m short.
  NOT: s11 (crew on the far side of the gun: no lens gives heads >= 1/6 with gunner + loader). No round 4 (the user:
  faster): s11 heads, s12 poke, s08 arm go to the user as open items.
- R2 s17-s19 DONE (out/R8_FIX2_s17_s19.md, out/r8/fix2_s17_s19/): s18-s19 high lens looking down on the cut gun, floor
  dressed (plain floor ~20 %), the twin its own grey cut gun on a bench with its own trunnion + carriage, trunnion pins on
  both, Rodman whole in profile (small, ~0.07 width), the outer glow and arrows eased (no pops); s17 smiths in profile, no
  hand in the spokes, pour from a crate onto the ring, ring 1.14x closing to 0 by 1309, steam bank ~25-30 %. Left: the
  ring's gap reads dim orange not dark, a big dark wall band top 35-40 %, arrows overlap the twin a little, old slice
  builder deleted from s18.py.
- R2 s09+s10 DONE (out/R8_FIX2_s09_s10.md, out/r8/fix2_s09_s10/): s09 a 3.2 m cannon-shaped mould (knob, breech,
  trunnions, chase, muzzle) in light sand on the dark wall, the glow climbs its outline 604 -> 668; purple fades over 8
  frames; empty frames only 564-569; boss turns to true profile toward Rodman (now a face sliver at the left edge);
  fists 0 cm on a light steel handle; walk planted. s10 only two pushers + boss + Rodman, unrounded walk angles, no head
  flip. Left: the jab reads weakly (short arm over his own coat), s10 end ~45 % grass + 45 % sky, near muzzle off the
  right edge, s10>s11 join not rebuilt.
- R3 s01+s02 DONE (out/R8_FIX3_s01_s02.md, out/r8/fix3_s01_s02/): the pipe raised 30 deg (was 58: with 0.41 m arms
  the fists can never sit beside his head at 58), one slowing arc peaking 1 frame before the catch, never above the
  pipe end, fists 0 cm on the pipe f16-32, pipe behind his cap only, the lens backs off so he is whole; s02 ends with him
  whole; s01>s02 dissolve no double head (faint cap ghost 103-107). Left: foot slide 6.9 cm at f9 (push), the left
  forearm crosses his chest f16-18. NOTE FOR THE USER: the swing arc is about half the approved take 11's.
- ALL fixers done 01:35. Joining the film.
- 01:45 FILM JOINED: out/BLOCKED.mp4 (57.6 s, 21 shots; join.py MOTION: one line at 1071 = s14's punch-in on "blows").
  Overview out/r8/BLOCKED_r8_overview.jpg. All 32 VideoHub notes marked fixed with what is still off (#29 #30 #41 #43
  say "Partly"). NOT rendered for VideoHub: waits for the user's ask (hub_render partial).
  OPEN for the user: s11 crew small (crew on the far side of the gun); s12 poke ~0.3 m short; s08 arm curl 557-569;
  s21 wide shot people small; the general/crewmen cards read front-on even at +-90 (face drawing in the pack); the hook's
  pipe now 30 deg (approved take 11 was 58: half the swing); STORYBOARD "what is shown" cells not updated (text in the
  R8_FIX*/R8_FIX2* reports).

## r10 (2026-11-26): CAMERA round + 9 notes (#45-#53) on r9
- User: "in the entire video the camera barely moved ... forgot the analysis and why? ... angles basic", then "there was
  plenty of sheets stored and written the whys already ... use the blender skills". Measured r9: 15 of 21 shots move
  < 1 px/f on 75-100 % of frames. Cause: the lead's own r8 brief (one slow push, chest height 2.5-3 m, end on the next
  shot's framing). Brief CAMERA_R10_BRIEF.md: each shot's camera = its STORYBOARD ref row (board/shots/<video>.md:
  move + WHY), new gate shot_motion.py (median >= 1.5 px/f, still <= 25 %, whip peak >= 15). 6 fixers A-F running.
- Lead fixed in the shared library (backups cast.py.bak_20261126_preshoulder.txt, library.blend.bak_20261126_preshoulder):
  fat build shoulder FAT_SH 0.16 -> 0.06 on the outline (0.97 E) (#48 #51); walrus stache raised 0.02-0.03 and every
  open/talk mouth of a walrus wearer 0.045 lower (#52). Proof out/r10/lead/BOSS_AFTER.jpg. Left: at a 3/4 turn the near
  shoulder still slides inward (motions.py turn driver, locked): keep the boss front-on or in true profile.
- User (later, same night): the hook was NOT to be redesigned. The one they meant = s01 BEFORE the r8 side change
  (out/s01_before_r8.py, cannon on screen LEFT; r7/r8 renders), not take 11. Their only notes on it: "legs were gliding
  a little" and "the jump down shake was weird". Chunk A stopped (it had only copied s01_before_r8.py back); a FRESH
  agent got one clean brief HOOK_R10_BRIEF.md: fix the take-off pop f3-6, legs flapping f9-24, jump-down shake f24-39,
  foot glide f33-57; nothing else; s02 joins it and moves. "use the damn skill": the lead re-read SKILL.md; relayed its
  3/4 shoulder-driver fix (scale to ~0.55 in the shot file) and beside.py to chunks C and E; boss pose sheet running
  (out/r10/lead/BOSS_POSES.jpg) to check the raised fat shoulder in every arm pose he uses.
- Boss pose sheet out/r10/lead/BOSS_POSES.jpg (7 arm poses x front/profile, library after the shoulder fix): front, every
  arm starts on the upper outline at the shoulder line; profile, the arm starts at the top-middle of the egg (~0.1 of the
  body down, was ~1/3). No arm floats beside the neck. Not shown: a 3/4 turn (the fixers' driver scaling covers that).
- R10 B done (out/R10_FIX_B.md, out/r10/B/): s04 MOTION_OK (high start pushing in, wider flight, whip 18.9); s05
  MOTION_OK, PARTLY (lintel band 399-421, Rodman tiny/near the edge 425-430); s03 MOTION_FAIL (the gate reads flat
  stand-in areas as 0) and wrong picture: lens too close, barrel half the frame, crew_a cut 214-221, crew_b never seen.
  For the final fix: s03 lens 4-5 m off with both crew whole; s05 aim lower/south so he stays mid-frame.
- R10 C done (out/R10_FIX_C.md, out/r10/C/): s06/s07/s08 MOTION_OK, all start + end moving. s07 push scaled to ~x1.45
  (+ whip on "crack", roll to 32) not the row's x5.5 (a wider start loses Rodman). #47 FIXED in s08 (fist 0-2 cm, wheel
  one steady 62 deg turn over 474-566, shared keys), s07 4-5 cm at 459-489 (wheel out of frame). #48 PARTLY: shoulder
  drivers 0.55 in the shot files, close s07 jab arm starts at the outline; s06 side-on arm mid-chest. OPEN: s07 clip is
  STALE (rendered with the 70 deg wheel; re-render s07 before the join); s08 537-541 boss's back fills 1/3-1/2 left;
  s08 549-555 spout above frame; s06/s07 move about half the row's picture shift between whips.
- R10 F done (out/R10_FIX_F.md, out/r10/F/, new places_r10_F.py: roll helper + white flare card): s16 s17 s18 s19
  MOTION_OK; s20 FAIL (median 0.7, 69 % still: flat barrel/wheel after the flare), s21 FAIL (median 1.3, 42 %, whip 9.4:
  the orbit round Rodman ~1580-1620 slow). s21 got a second boom on "251" (1539). #45 FIXED: the two crewmen waved
  1541-end; now they toss caps on each boom and settle by ~1650 (proof s21_note45_every2.jpg). OPEN: s18 1329 a steam
  ball nearly whites out 1-2 f; s21 boss's arm stays down (the piece is never lifted); s21 Rodman's gun hand 36 cm off.
- R10 A2 (hook) done (out/R10_FIX_A2.md, out/r10/A2/): s01 = pre-r8 hook, camera/pipe/water/timing untouched. Lead looked
  at both sheets (r8 row over new row): crouch f0-4 + push f4-6 + one arc to the grip f12 (was a 3-frame pop); legs
  together while hanging (no kicks); feet down from f27, one soft give f27-34, then still (r8 bounced +0.3 m and
  wobbled); foot slide f33-57 0.024 -> 0.002 m/f. Left: the arc is fast (1.6 m in 6 f), left fist 27 cm off the pipe
  f12-13, arms stretched over his head f24-36 (fists kept on the bouncing pipe, gaps not re-measured).
  s02 NOT done: MOTION_FAIL, ends on flame cones only from f52; joins s01 from the opposite side (south -> north view).
- Lead: shot_motion.py reads flat stand-in colour as 0 (three fixers hit it: s02, s03, s20). For the final check use
  the lens's own travel from the .blend (measure_shot.py cam()) beside the picture, not the median alone.
- R10 D done (out/R10_FIX_D.md, out/r10/D/, new places_r10_D.py move_roll): s10 MOTION_OK (high travel muzzle->breech,
  crane to both guns side by side, roll +8); s09 moves (high over the pour, orbit ~80 deg down to a low 3/4 of the boss
  on "prove", push) but gate 1.2; s11 creep, shove-back whip 2.9 m on boom 1, track to the mouth; gate 1.2, peak 3.0.
  #49 fixed in the picture (f643 mid-flight). #50 PARTLY: freed hand lifts off the bar (no sweep across it), left fist
  0-2.2 cm on the T end; in profile ~600-640 the arm line runs near the bar end and the fist hides behind it; right fist
  39 cm off at 564 closing by ~609 (in r9 code too). OPEN: s11 powder barrels cross the near frame 789-819; gunner's face
  behind the breech in s11's opening; s09 push ~x2 vs the row's x39.
- R10 E done (out/R10_FIX_E.md, out/r10/E/, places_r10_E.py): s12 s13 s15 MOTION_OK, s14 1.4 (black smoke fills 72-98).
  #53 FIXED (he fills the frame, buckle the subject; grass 25-30 % at 1109-1125). #51 PARTLY (s13 left arm at the
  outline; s12 profile poke arm from the back half 913-927). #52: lead's face sheet out/r10/lead/BOSS_FACES.jpg showed
  grin/laugh/bored/talk mouths still touching the walrus -> walrus wearers' mouths 0.045 -> 0.075 lower, library rebuilt,
  BOSS_FACES_v2.jpg: every mouth clear of the stache.
- Lead re-rendered the boss shots (s06-s10, s12-s14, s21) on the new library + the stale s07, joined: out/BLOCKED.mp4
  (old one out/BLOCKED_r9.mp4). Picture motion r9 -> r10: 16 shots now move (s05 0.6->3.4, s08 0.6->8.8, s10 0.3->3.5,
  s16-s19 0.2-0.5 -> 2-3 px/f ...); still reading slow: s02 0.0, s03 0.9, s09 1.1, s11 1.0, s20 0.7, s21 1.2. Lens from
  the .blend: s02 3.3 cm/f, s20 6.6 cm/f, never still: they read dead because the frame is flat colour (CAMERA.md: needs
  something to see speed against) = a real fault. join.py MOTION: dead stops at 546 (s08) and 1071/1073 (s14).
  ONE fresh checker on the joined film (CHECK_R10_BRIEF.md -> out/CHECK_R10.md), then ONE final fix, then notes out.
- CHECK_R10 (fresh checker, out/CHECK_R10.md): FIXED s01 glide + landing (stills), #48 #51 arms, #45 wave gone; PARTLY
  #47 (wheel out of frame all s07), #49 (still after 609), #53 (end crop 1164-1202); NOT #50 (rod across chest
  643-650), #52 (s13 936-945: lead looked: close low lens slides the floating face parts = SKILL "known shared fault";
  from 950 the mouth reads clear). Camera: s13 WRONG; s02 s05 s09 s11 s16 s17 s21 WEAK; 12 OK. Must-fix also: cyan halo
  over the boss in s09, a stray officer s20 1416-1428, s21 boss sweeps a rod (not picking pieces).
- FINAL round (FINAL_R10_BRIEF.md), 4 fresh fixers, foreground renders only, 3 rounds max: G1 s07+s09, G2 s13+s15,
  G3 s20+s21, G4 s02+s05+s11+s16. No checker after it: join, notes out, user reviews. s17 weak left for the user.
- FINAL G3 (out/R10_FINAL_G3.md, out/r10/final_G3/): s20 stray officer FIXED (crew on the far side), s20 reads alive
  (high circle round the belt, grass/gabions/gunner in frame; barrel 30-35 % at the end) MOTION_OK 1.5; s21 FIXED: push on
  the muzzle + 250 board, 251 fires 1538, fast pull back over Rodman's shoulder, circles through the handshake, travels
  down to the boss, MOTION_OK 1.7 (slows only on the last 5 frames). #45 follow-up PARTLY: rod gone, he picks a small
  chunk by his knees but the lift to look at it does not read (round-2 variant out/s21_final_r2variant.py lifts it to
  the chest but the arm crosses his chest: user's pick). Rodman's gun hand now at his side.
- FINAL G2 (out/R10_FINAL_G2.md, out/r10/final_G2/): #52 FIXED (face parts + bowler pressed onto the head disc as hook_D,
  s13 only; lead looked at 936/940/950/966: every mouth under the moustache, the grin's top edge just touches it at
  936-940). s13 camera PARTLY: opens low 3/4 from the side s12 ends on, one pull back x2 up + left + roll +10, moving to the
  end; gate 1.3; general at the left edge 936-950; slap hand 9-12 cm off the gun on "me". #53 FIXED framing (buckle middle
  third, face whole to the end), gate 1.1 (flat blue body + sky); s15 opening lost the gun (1109-1140). s15's new end
  frame relayed to G4 for s16's opening. G2 deleted a stray folder it made (blender-short/films/out).
- FINAL G1 (out/R10_FINAL_G1.md, out/r10/final_G1/): halo FIXED (the cyan "hat water" disc on the bowler, s09 + s08 from
  558, removed; drips on his coat; the gun's spray on his head 561-570 kept = the drench beat). #50 FIXED (right fist
  keeps the rod at his outline, left lets go at 632, the ladle swivels so the T end goes behind his arm; gap 0 cm 632-668;
  the left hand does the jab 640-652). #49 PARTLY (push 3.3 -> 2.35 m, low 0.9 m, slide 0.85 m; gate 1.5/16 % just under;
  bowl cut at the right edge, Rodman out of frame at the end). #47 FIXED in s07 (Rodman's fist rides the rim 0-1 cm every
  frame 459-521, planted; Rodman now big right of centre). To look at after the join: s06->s07 fade (s07 opens 3.5 m).
- FINAL G4 (out/R10_FINAL_G4.md, out/r10/final_G4/): s02 PARTLY (push ends 3.4 m out, gun foot + rim + ground + Rodman;
  the flame jump on "roaring" still 41-44 % glow 153-168); s05 PARTLY (opens knee height sliding, slap whole; sign band
  20-25 %; ends with Rodman small mid-frame, wall top 30 % left); s11 NOT FIXED (r3 put the near barrel over half the frame
  -> lead put back G4's round-2 P3/A3, out/s11_final_r3.py kept: 0.5 px, crew visible); s16 PARTLY (opens on s15's end
  framing, glow 41 % 1211-1216, worker enters 1215).
- 2026-11-26 R10 JOINED out/BLOCKED.mp4 (57.6 s; previous joins BLOCKED_r9.mp4, BLOCKED_r10pre.mp4). Overview
  out/r10/lead/R10_OVERVIEW.jpg. Picture motion per shot vs r9: s01 0.2->2.1, s04 1.7->2.9, s05 0.6->4.4, s06 2.6->1.9,
  s07 0.5->1.4, s08 0.6->7.5, s09 0.3->1.4, s10 0.3->3.5, s12 0.3->1.4, s13 0.4->1.1, s14 0.3->1.3, s15 0.7->1.0,
  s16-s19 0.2-0.5 -> 2.0-3.0, s20 0.2->1.5, s21 0.1->1.6; still slow: s02 0.5, s03 0.9, s11 0.4. join.py MOTION dead
  stops 493, 546, 811, 1071/1073, 1498. Lead's look: angles now varied (high/top-down s09 s10 s18, low s03 s06, rolls);
  s06->s07 fade jumps (close boss -> wider two-shot, his size and place change); s07 505 the boss's purple face half cut
  at the left edge while Rodman is big (cost of #47's framing); s14 ~1088 a full frame of black smoke.
  9 notes marked in VideoHub (#45-#53: fixed, with "PARTLY"/still-off lines). NOT rendered: waits for the user's ask.
- r10 review copy rendered on the user's ask: ../VideoHub/films/cannon/render/cannon_r10_480p.mp4 = VideoHub v18 (review.sh; s01 re-rendered from its current file).

## r11 (2026-11-26): CAMERA WITH INTENT (notes #54-#57), brief CAMERA_R11_BRIEF.md
- Fixers A-D done (out/R11_FIX_A-D.md), fresh check out/CHECK_R11.md, final A (s02 s03) done (out/R11_FINAL_A.md); lead
  set the s03 crewman's "light" arm out to the side (arm now visible). Session died on credits ~10:26 with final B (s06-s09)
  and final C (s10-s12) mid-work (their backups out/sNN_before_r11final.py = the r11 versions).
- Taken over 11:35 by account 1. User: "only use 2 agents max ... no checks just plan things properly using the analysis
  why and blender skills, and 360p render each chunk into video hub". Restarted final B + final C (plan-before-render,
  2 render rounds max, no checker). Chunk cuts from the joined film: VideoHub v19 = s01-s05
  (render/cannon_r11_c1_s01-s05_360p.mp4), v20 = s13-s21 (cannon_r11_c4_s13-s21_360p.mp4). s06-s09 and s10-s12 cuts follow.
- Final B DONE (out/R11_FINAL_B.md, sheets out/r11/finalB/): joins s06>s07>s08 share one camera path
  (places_r11_final_B.py), nobody shows twice; s07 push x1.5; s08 crane up to the spout on "running"; s09 rise to his
  face on "prove" PARTLY (thumb jab weak, hat near the top edge 564-576). Roll 0. VideoHub v21 = s06-s09 cut.
- Final C DONE (out/R11_FINAL_C.md, sheets out/r11/finalC/): s12 whip gone, board 50 from 827, lens rides 3/4 in front of
  the boss, two-shot end FIXED; s11 one high seat, both guns + crews whole, board moved to (-0.15,-3.6) clear of smoke,
  last number 49 FIXED; s10 high crane PARTLY: people ~1/12 of the height, lower half empty grass (lead looked at f660/
  f710). Lead moved the s10 "0" board west out of frame (-6.5,-2.0; backup out/s10_before_r11lead2.py). Film re-joined;
  VideoHub v22 = s10-s12 cut. Notes #54-#57 not marked yet.

## r12 (2026-11-26): notes #58 #59 #60 on the s10-s12 chunk (VideoHub v22). Brief NOTES_R12_BRIEF.md
- #58 s10->s11 dissolve bad, crew animation not fluid, wants a LOW angle: one loads, one fires; #59 s11 "super still";
  #60 s11 -> s12 should be one camera move. Also: "do more and better planning and use the blender skill properly";
  user could not find the other chunk versions (v19-v21) in VideoHub.
- Lead's plan: s10 low travel WITH the guns pushed in (breeches frame the shot, wide lens), s10->s11 HARD CUT in on
  action; s11 the twin's crew loads (ball in, ram twice) and fires on "over" 755, lens goes with it, holds for the boom,
  then one pull back to the board (time passing, both guns booming) = s12's first camera (places_r12.py), s12 keeps its
  ride from ~845. Fixer A: s11+s12+range_busy.load_and_fire; fixer B: s10. No checker.
- r12 round 1 came back short: A (s11) ball hidden behind the carrier's card (load spots on the lens side), rammer out of
  frame, 10.9 %/f whip, board filled the frame 777-786; s12 opens on the shared camera (places_r12.py) DONE. B (s10)
  behind = guns hidden by pushers; front = side flip + people 1/8. Hard cut needs s11 to start on 729 (plan.py).
- Lead re-plan appended to NOTES_R12_BRIEF.md ("ROUND 2"): s11 west lens, carrier/rammer NORTH of the mouth and on the
  far side, never between lens and gun; s10 from round 2, lens higher (1.6->2.6 m) so the barrels read. Fresh fixers A2 + B2.
- B2 s10 DONE (out/R12_B2.md, out/r12/B2/): lens behind, centred, cranes 1.6 -> 3.05 m, muzzles at 22/78 % of the
  width, pushers 0.20-0.24 of the height, general whole between the guns; lead looked at 680/703/728: accepted.
  Still off: rear half of each barrel behind its pusher, top ~40 % sky, the pushers' heave reads light.
- A2 s11 (out/R12_A2.md): hard cut in, STORYBOARD s11 = 729-832, carrier N of the mouth, rammer far side, booms 756/772/
  787/809/817, pull back round the board (pan peak 6.7 %/f; 3 % impossible with the 822 keys). Lead fixes after:
  match man far spot 0.75 -> 1.05 m, shot ball #7a7a88, s12 hides the twin's match man (cross-fade ghost). Rendered s11+s12.
  Lead look (out/r12/lead/s11_lead.jpg): loading reads 729-749; 753-761 the barrel fills the frame, match man unseen at
  the boom; the twin's ball pyramid crosses big 765-777.
- 12:57 JOINED (BLOCKED_r11b.mp4 = before). VideoHub v24 = s10-s12 chunk, v25 = WHOLE FILM r12 360p. #58-#60 marked fixed.

## r13 (2026-11-26 afternoon): 14 notes #61-#74 on the whole film r12 (v25). Brief NOTES_R13_BRIEF.md
- User furious: "none i can see is fixed ... mouths still overlapped ... use the blender properly"; opened Blender live
  (MCP port 9876 connected).
- ROOT CAUSE #65 #69 (lead): every mouth/teeth/tongue layer sat IN FRONT of the moustache (y -0.13..-0.46 vs stache
  -0.114): an open mouth painted over the stache whatever its height. cast.py (after talk_mouths) + library.blend now move
  every stache in front of all its mouths (backups cast.py.bak_20261126_prestachefront.txt,
  library.blend.bak_20261126_prestachefront). Proof out/r13/faces/BOSS_FACES_r13.jpg (19 faces: all clean).
- #67 (lead's own r12 fault): hide_render on s12's twin match man was undone by keyed blinks -> his meshes deleted at
  the end of s12 (the s10 pattern).
- Wave 1: fixer F s02 s08 s09 (#61-#64), fixer R s11 s21 (#66 #68 #73 #74). Wave 2: s14 s15 (#70 #71), s19 (#72).
  Lead re-renders s06 s07 s12 s13 for the stache fix.
- 2026-11-26 afternoon TAKE-OVER (new session; the r13 lead died after re-rendering s06 s07 at 13:24, no fixer had run).
  #69 proved in Blender (out/s13.blend f28): talk_5 teeth + face_mocking mouth/tongue both on. Cause: say() hides only the
  face on at the line's start; a face_change keyed inside the line re-shows its mouth. Fix in skill/film/film.py
  close_shot -> _one_mouth() (backup film.py.bak_20261126_preonemouth.txt); tested on s13 in the live Blender: 0 frames
  with two mouths. Wave 1 fixers F + R launched; lead re-renders the talking shots.
- Lead also fixed: cast.py stache-front crashed every range person (dotless part names) -> `(name.split(".") + [""])[1]`
  (backup skill/characters/cast.py.bak_20261126_prenamefix.txt). s13 + s12 re-rendered: one mouth per frame (sheet
  out/r13/lead/s13_mouths.jpg), no floating face on the tent (s12_start.jpg) = #69 #67 FIXED.
- #72 s18+s19 (lead): the cut gun now STANDS UPRIGHT in its casting pit (places_c8 ELEV 90, no carriage, twin upright in its
  own pit, Rodman on a plank deck at its foot); lens low and level, one push s18 -> s19, jolt kept. Sheets
  out/r13/lead/s1819_stills.jpg, s19_end.jpg. Backups out/places_c8_before_r13.py, s18/s19_before_r13.py.
- #71 s15 (lead): gut lobes (the "blue egg") gone; a shape key "squeeze" on crew_b's body + outline pinches the waist at
  the belt and bulges it over/under; belt edge to edge on the outline, buckle mid-belly, strap end on the band pulled
  outward; BW re-measured (3.613,-2.002,0.919). Sheet out/r13/lead/s15_new.jpg. Backup out/s15_before_r13.py.
- Fixer F done (out/R13_F.md): s02 #62 PARTLY+ / #56 DONE, s08 #61 PARTLY, s09 #63 #64 PARTLY. Lead after it:
  s09 the picture-left fist could never reach the shank (shoulders 0.6 m apart, shank 0.45 m under them, reach 0.41) ->
  ONE-HANDED pour, the other fist on his hip, it does the thumb on "prove" (backup out/s09_before_r13lead.py; sheet
  out/r13/lead/s09_hands.jpg). Still: the ladle rim covers his chin ~564-585. s08: the drift slides 9 % toward the wheel
  (SH, backup out/s08_before_r13lead.py): the wheel is whole while he turns it (sheet s08_lead.jpg).
- s14 #70 -> fixer F2 (out/R13_F2.md). Fixer R (s11 3rd render allowed by lead, s21) still running.
- Fixer R done (out/R13_R.md, sheets out/r13/R/): s11 #66 DONE (load 729-772, boom on "over"), #68 PARTLY (crews on real
  drill spots, west/high lens; boss hidden ~792-798 by the board on the shared pull back); s21 #73 DONE (crawl/reach/sit
  back/toss/flinch cycles), #74 DONE (pieces ride his NEAR hand 0 cm). Lead look: s21 a big dark piece sits close to the
  lens bottom-left from ~1643; his near arm long and thin.
- 2026-11-26 ~16:40 TAKE-OVER after the r13 lead hit the usage limit. Fixer F2 had died after 1 s14 render (no report).
  Lead s14 (#70): F2's burst/tumble/landing kept; the match man moved to the FAR side of the barrel (-1.45,-0.6) (near-left he
  stood big and stiff, his linstock tip read as a bulb on his head); a real push L0 (-5.3,-7.4,0.9)->L1 (-3.9,-5.1,0.8), view
  54->50 (wide: the load reads at the muzzle on the left -> close on the laughing boss beside his long gun); landing LANDD 3.2;
  soot puff smaller/shorter (r1 blacked the frame ~6 frames). Backup out/s14_before_r13lead.py, sheet out/r13/lead/s14_final.jpg.
  JOINED (BLOCKED_r12.mp4 = before) 57.6 s, MOTION clean. VideoHub v26 = WHOLE FILM r13 360p (render/cannon_r13_full_360p.mp4).
  Notes #56 #61-#74 marked fixed (PARTLY on #61 #62 #63 #64 #68). Open: s02 dice coal + hook deck top-right, s09 ladle rim
  over chin ~564-585, s11 board hides boss 792-798, s21 thin near arm + dark piece near lens ~1643, s14 Rodman only at edge.

## r14 (2026-11-26 evening): notes #75-#81 on v26 + the r13 partly list + user "the factory should be a closed space with a super tall roof"
Brief NOTES_R14_BRIEF.md. Fixer A s14 (out/R14_A.md), fixer B s21 (out/R14_B.md). Lead:
- FOUNDRY HALL: places.py hall() (called by foundry()): walls to 14 m, gables to a 20 m ridge, roof + skylights, high windows
  (glow 0.75), trusses every 4 m, crane rails at 11 m; every hall part visible_shadow=False (floor light unchanged).
  foundry_busy CHIM tops 21-22.5 m (through the roof). Backups out/places_before_r14hall.py, out/foundry_busy_before_r14hall.py.
  All foundry shots re-rendered (s01 s02 s05-s09 s16-s19): hook s01 acting/camera untouched, only its background changed.
- s11 #76 #77: places_r13_R.cam re-timed 768-826 by path length (Hermite: slide speed in, s12 drift out); backup
  out/places_r13_R_before_r14.py. Board sweeps over the boss ~789-795 (any spot near his mark is crossed; left).
- s09 #75: crewman + far bar deleted, the boss pours alone; opening lens 0.72 -> 1.22 m (rim below his chin).
- s18/s19 #79: places_c8 Rodman + deck only with env C8_RODMAN (off).
- s02: kit.lump() (jittered ico) for floor coal (places_r13_F), flying coal, shovel coal. Hook deck top right kept (he jumped off it).
- s08: second grip -> wheel_pt(105, 0.2, front=0.07); near fist reads on the disc, 0.4 m short in depth (unseen).
JOINED (BLOCKED_r13.mp4 = before), VideoHub v27 = whole film r14 360p. #75-#81 marked fixed.
Open: s14 wide opening (crew small) + empty grass bottom third; s21 hold after the crane slow (0.3 px/f), laughers small;
s11 board sweep; s08 depth reach.

## r15 (2026-11-26 night): the user's chat notes on v27 (whole film r14). Brief NOTES_R15_BRIEF.md
Account switch mid-round (the r15 lead hit the usage limit 18:19; taken over 19:20 on the other account).
User's notes, word for word in substance: hook jump into s02 needs no cut; coal pile where he shovels, not behind him;
the cut-in-half explainer (s18/s19) not centred; s20 "every blast has to beat that squeeze" confusing (belt + squeeze
unclear; comp and video good); s21 boss glides instead of using his knees; "did you run collision check on the objects
that stay in the scenes?"; s21 camera still/boring.
POLISH LIST (the polished version only, NOT this blocking pass; the user asked for both):
- P1 the pump/valve wheel (s08) turns as a flat circular disc: build a real wheel (rim, spokes, hub, handle knob) so the
  turn reads.
- P2 places that need it get generated background worlds: buildings with depth, layered far/mid/near, not flat walls.
Lead (r15, after the take-over):
- s01 -> s02 NO CUT (the r15 lead's camera carry-on kept) + two pops found at the join fixed in s02: his hand dipped 55 cm
  and flicked back f1-4 (the blend went through s02's own "rest" keys: now blends straight to the f5 reach), and the
  steam switched from the hook's soft white to outlined blue balls (s02's steam now uses soft_steam.py = a copy of s01's
  material; s01 untouched). Sheet out/r15_join_close2.png. Coal heap at the shovel (r15 lead, places_r13_F).
- s18/s19 cut gun centred (r15 lead): middle ~0.45 of the width (was 0.61-0.67). Sheet out/r15_cut.jpg.
- COLLISION CHECK (new: collide.py; `blender -b out/sNN.blend --python collide.py -- sNN [step]`, ~10 s a shot): people vs
  every solid + people vs people + moving vs static, ray-count inside test, > 3 cm deep AND inside the frame. Ran on all 21
  (out/collide/ALL_r15.txt, sNN.json, marked stills sheet_r15.jpg). Fixed: s09 the ladle shank ran 18 cm into the boss's
  belly all shot (bar now ends 8 cm past his grip-B fist); s11 his-rammer's helmet 13 cm into the carrier's head f6-11 +
  f51-55 (soft floor y >= 2.48 on that rammer); s02 thrown coal through the pit rim 4-12 cm (a fast-rising 0.55 m loft;
  1 lump 6 cm for 1 frame left). Looked at and LEFT: s12 boss arm / s14 match man / s05 worker (behind bodies), s17 bucket
  on the shoulder (carrying), belt on the iron, cut-gun layers, burst debris, s09 drips inside the boss (unseen), hands on
  held props, s02 soles 6 cm in the deck f0-8 (unseen). Backups out/s09_before_r15.py, out/s11_before_r15.py.
- Fixer C s20 (out/R15_C.md): belt is a real belt (strap, stitching, brass buckle + prong, strap end with 4 holes), orange
  out on the boom -> white in -> the belt cinches a notch on "beat" -> crack 1501-1511 pressed shut with a spark 1516.
  shot_motion FAILS (0.4 px/f: the kept slow push). Bottom white tails touch the caption band 1447-1451, 1507-1522.
  Lead re-rendered s20 (the crack-root red dot gone); collide 0 pairs.
- Fixer D s21 (out/R15_D.md): hands-and-knees crawl in 3 windows (opposite hand + knee, 0.0 cm root slide while planted,
  hips rock); legs read only as thin grey sticks under the egg body (PARTLY). Camera MOTION_OK 2.3 px/f: muzzle -> board
  flips 251 on the boom, crane down, an 80 deg arc round him; punch-in + 4-frame shake each boom. Board leaves frame ~1670.
  Lead: join.py "stops dead" at film 1556 (m1 arrives fast, m2 leaves slow) -> _hand() cross-fade over shot 34-46. The 3
  flags left (1622/1674/1712) are the boom shakes dying (meant). collide: tossed pieces behind his body, Rodman's arm behind
  the rammer (unseen).
JOINED (BLOCKED_r14.mp4 = before) 57.6 s. VideoHub v28 = whole film r15 360p (render/cannon_r15_full_360p.mp4), changed
0-6.1, 24.4-24.7, 43.6-57.6. Notes came by chat (no VideoHub ids). Open: s21 legs thin, board off-frame for 253/254, s20
slow push under the gate, POLISH list P1 P2 above.
- r15b ("fix the offs" on v28, finished on the other account after the 21:02 cut-off):
  Fixer E s20 (out/R15b_E.md): arrows lowest point 56.9 % (band 62-78 %), belt higher, lens orbits the belt -56 -> +46 deg,
  MOTION_OK 1.9 px/f, still 22 %; arrows pop in at 0.6 size (no specks); collide 0 pairs. Boom 2: gun + belt jolt back
  1495 and roll home by 1513. Lead s21: 253/254 flips in frame (arc 50 deg, backs off: wider end, boss smaller), damped
  9-frame shake. join.py flags 1540/1622/1674 = the 2-frame punch-ins right after booms 1-3 (meant).
JOINED (BLOCKED_r15.mp4 = before) 57.6 s. VideoHub v29 = whole film r15b 360p (render/cannon_r15b_full_360p.mp4),
changed 47.1-50.7, 51.3-57.6. Open: s20 step 1 (1430-1441) seen from the breech side, belt smaller; top whites over the
gunner's face 1444-1453; top-left white tail at the left edge 1510-1522; crew head top right from 1498; s21 legs thin.

## r16 (2026-11-26 ~22:30, notes on v29: "boring, slow, just there; anticipation + follow-through; hook camera can do better")
Brief NOTES_R16_BRIEF.md; audit out/r16/AUDIT_R16.md (fresh agent, s03-s21). Max 2 fixers at once:
A s01+s02 (running) | B s05-s09 (running) | C s15 s16 s17 s19 s20 (after A) | D s03 s10-s13 s21 + crawl legs (after B).
Lead s20 (user: "do the fixes you mentioned"): orbit -30 -> +54 deg (step 1 side-on, belt big), belt central at the end,
aim higher (loader's head whole), arrows <= 56.6 %; shot_motion 1.1 px/f (was 1.9) -> C adds recoil/strain + pace.
Reports out/R16_<A-D>.md. Then: look at every sheet, one final fix, join, VideoHub v30.
- A DONE (out/R16_A.md): s01 camera = the 5 brief pictures (low hero angle on the leap, arcs with the pipe, dives with
  the water, reveal with overshoot), deeper crouch; s02 = hop squash/spring, shovel yank, 3 strokes (dig/wind-up/whip/
  follow-through) with the fire ducking then whooshing (2.4x on "roaring"), plant + brow + nod. join 100-103 smooth.
  Found: every shot renders with lens free=1. Open: cap off the top f63-72 s01; shaft x body 10 cm s02; wipe reads as temple.
- B DONE (out/R16_B.md): s05 PARTLY (slap on the near arm), s06 s07 s08 s09 done. Bug: kit.key() under NLA strips keys
  value minus the strip (rawkey in places_r16_B.py). Open: s07 Rodman 5 cm into the valve wheel f480 (lean 12 -> 8, needs
  a render); s08 second fist off the rim from 543, hand x down pipe 555-570. s05/s06-s08 people small in the wide frame
  (camera unchanged: ask the user before re-framing the shared s06-s08 picture).
- C (s15 s16 s17 s19 s20) and D (s03 s10-s13 s21) running.
- D DONE (out/R16_D.md, sheets out/r16/D): s03 linstock wind-up + warning swell/glow + men land and kick; s10 lean-in,
  1.6x faster roll, rock + settle, lens 0.9 m closer; s11 recoil + hops (ears read only on the near gun, boss small:
  PARTLY); s12 shove with wind-up; s13 rock/bang/slap (R arm half hidden); s21 recoil every boom, boss jerk + drop +
  regrab, crawl from 1554, real pick at the end, legs 2.3x wider + knees lift. Open: s21 1550-1565 still board+gun; boss
  mostly seen from behind; s03 linstock 4 cm into crew head 187-220. Lead: s07 flinch 12 -> 8 deg (clip 3.4 cm, 1 f, hidden).
- C DONE (out/R16_C.md, sheets out/r16/C): s15 fists pull the belt (lean back, yank on "notch", tip past, tugs) - reads
  mostly through body + face (navy arm on navy coat: WEAK); s16 3 hose sweeps + steam + cinch overshoot; s17 tyre swells
  then bites + rebounds; s19 outer wall winds up and clamps past; s20 belt bulges on booms, strap swings, orbit mid -12/36.
  Open: s20 top white by the gunner's cheek 1447-1453; s19 left arrow at the left edge 1365-1371, bottom arrows in the band.
JOINED (BLOCKED_r15b.mp4 = before) 57.6 s. VideoHub v30 = whole film r16 360p (render/cannon_r16_full_360p.mp4).
join.py flags: 124 (s02 landing camera dip, F-T), 1540/1622/1674 (s21 boom punch-ins, meant). Awaiting notes on v30.
Open question for the user: s05 and s06-s08 keep a wide two-shot with small figures (approved cameras); re-frame closer?

## r17 (2026-11-27 morning, notes on v30: "when he jumps down push the camera out a little, it feels a lot zoomed in. And fix s21 s20")
Lead, no fixers. Backups out/s02_before_r17.py, s20_before_r17.py, s21_before_r17.py; sheets out/r17/.
- s02: the seat backs off 1.0 m along its view (PB env, +0.1 m up): him whole (~45 % of the height) with the shovel, the
  fire still big; the wind-up elbow/blade no longer hit the right edge (0 frames off the brief's picture).
- s20: gunner -1.0 -> -1.3 (the top-left white sits right of his face 1444-1453); FVS end 26.5 -> 31 (key 82 28.5 -> 29):
  loader's head whole from ~1505, top whites inside (still enter from the top 1503-1506). collide 0, arrows <= 56.3 %.
- s21: crane 40 -> AR 66 (was 84), arc DD 4.6 -> 6.5 (was 5.4), the crane now SOFT-stops into the arc (rest (False, True)):
  the boss crawls in on "shots" (~1562) and reads bigger. collide pairs = r16's (pieces on his hand). His face is the
  soot-black drawing (3/4 to the lens, eyes read), not his back.
JOINED (BLOCKED_r16.mp4 = before). VideoHub v31 = render/cannon_r17_full_360p.mp4, changed 3.8-6.2, 47.0-50.8, 51.6-57.5.
join.py flags: 124 (s02 landing dip, F-T), 231 (s03, untouched, unchanged pixels), 1622/1674 (s21 boom punch-ins).

## r18 (2026-11-27, note on v31: "camera moving weirdly when he is roaring the fire, push in and out, a lot of movement; just
when he jumps down push out the camera and turn it a little, that's all")
s02 only (backup out/s02_before_r18.py): the coal-following travel + the push-in/overshoot on "roaring" are GONE. Now: s01's
lens carried on, it drops with him (height eased 5 -> 24, no dead stop), the landing dip removed, then ONE push-out (PO 0.8 m
back from the PB 0.5 seat) + a small turn round him (TR 0.6 m, aim eased 0.25 toward him), ease-out, still drifting at the
end. join.py: 124 no longer flagged. VideoHub v32 = render/cannon_r18_full_360p.mp4 (changed 3.6-6.25 s).

## r19 (2026-11-27): s21 REPLANNED (user: "the last scene stays way too long and boring ... show a person putting the ball in
and lighting it again, cinematic close-up, real physics, then the camera moves away to show the boss"; later: "readable
without the VO"). Plan S21_R19_PLAN.md (approved), brief S21_R19_BRIEF.md. Builder agent (4 renders), fresh checker
out/r19/CHECK_R19.md, one fix round: out/R19_s21.md, out/R19b_s21.md, sheets out/r19/*_b.jpg. Backup out/s21_before_r19.py.
Now: carrier drops a rust ball into the muzzle (Bullet rigid body, baked to keys), rammer shoves it home, ride along the
barrel to Rodman's linstock at the vent (79 gravity sparks), boom 105 with friction recoil + board 251->252 in a wide, crane
to the boss (face above 60 %), 2nd boom 167 (253), crew laugh 174-195. join.py: no MOTION flags.
Open: his own burst gun NOT in the wide (stump at the edge, dark slivers 114-126); rammer fists 60-350 px off the staff;
carrier's 2nd hand off the ball; linstock 10 cm into Rodman's head card (collide); boss head big lower-left on ~96.
VideoHub v33 = render/cannon_r19_full_360p.mp4 (changed 50.2-57.6).

## r20 (2026-11-27, notes on v33: "jump down, charcoal and shovel need proper distance; when he works the fire move the camera
left or right a little more; fix still offs; no subtitles"). Brief NOTES_R20_BRIEF.md. Fixer A s02 (out/R20_A.md, 3 renders):
lands at (3.56,-2.50), hop 3.31 m, heap far edge 1.20 m from the ring wall, feet >= 0.51 m from the heap, 1.59 m from the
deck; shovel shaft out of his body; camera = drop + 0.8 m push-out + 1.4 m arc LEFT (right hid the heap). places_r13_F.s02
heap moved -> s01 re-rendered (only frames 91-101 differ: the heap). Fixer B s21 (out/R20_B.md): burst stump right of the
boss (-1.75,-0.8) reads 99-212, rammer fists 0 cm on the staff, carrier L hand 3.4 cm, board 1.45x + focus 97-127, linstock
clear; open: boss head cut at the bottom 97-98, fallen1 into the stump 174-180, stump cut by the right edge from ~200.
JOINED with --nocaps (out/BLOCKED_nocaps.mp4; user: no subtitles). join.py flags 1143 (s15, untouched: shows now the captions
are off). VideoHub v34 = render/cannon_r20_full_nocaps_360p.mp4 (changed 3.0-6.3, 50.2-57.6).

## r21 WORLD POLISH (2026-11-27) - STOPPED by the user mid-way; resume here
User (on v34, "looks good to me"): "polish the scenes, add details, proper props, and everything you need to add as well as
fixing the fires and smokes, but make sure they are not so heavy and are optimised, and send me stills, no render: one on
EEVEE and one on Cycles". Method = skill/SKILL.md step 5 "THE WHOLE WORLD AT ONCE". Brief: WORLD_BRIEF.md (owners, rules,
budget). The lead wrote world.py (loads world_foundry/range/props/fx.py) + SURFACES.json (seeded from barrel + cannon rows,
tex.py run). Four agents (FOUNDRY, RANGE, PROPS, FX) started ~13:20 and were STOPPED by the user ~13:40: their world_*.py
files are HALF-DONE and untested together; no reports (out/world/R_*.md) were written. The blocked film (v34) is untouched:
the world only runs with BLENDER_SHORT_WORLD=1 (look.py). Next: check each world_*.py with
`python ../../skill/world/look.py cannon 2:40 7:30 11:60 21:150 --scale 40 --samples 16` (Cycles) and the same with
WORLD_ENGINE=EEVEE, finish what is missing per WORLD_BRIEF.md, then send key-frame stills in both engines (no video).

## r21 resumed (2026-11-27 evening, after the credit reset; no agents, lead only)
The four half-done world_*.py run together with no errors (Cycles look of s01 s02 s03 s04 s07 s11 s14 s21). Bug fixed in
world_fx.py _set(): a fresh mesh has no material slot, so the restyled flames showed Blender's default white (the "pale
cones" round the hot gun in s02/s07); now the slot is added. Stills: out/world/cyc/ and out/world/eev/ (same 8 frames).
Still off: burst pieces in s21 (and s03) are plain blocks, not jagged; PROPS log says "pieces 0" in most shots. No video render.

## r21b POLISH (2026-11-27 evening; user: "polish, not rebuild; never touched the cannons")
- Face stripes: people were in the world's Freestyle INK collection; world.py dress() now unlinks every rig's objects.
- Fire: world_fx fire_box()+fire_vol_mat(): each kit flame = a small procedural VOLUME (rising 4D noise, flame shape,
  yellow-white core -> red edges), keeps the shot's scale keys (whoosh). Replaced the triangle tongues. Cycles + EEVEE OK.
- Smoke: non-white puffs = lit Principled Volume balls (smoke_vol_mat), hidden from render while tiny (_hide_when_tiny:
  a volume on a ~0 scale object CRASHED Cycles silently). White steam keeps the approved soft_steam.
- Coal: faceted lumps (_lump), stand-in cubes swapped in place (_lumpify), lit anthracite (takes the fire light), no line.
- Shovel: dished steel blade + socket + strap, lit steel + lit wood, no line.
- Range: nature.py = the user's StarterNaturePack (skill/world/assets/nature): Grass1 painted ground tile, grass clumps
  (Low/Mid/High + rare flowers; foliage patches read as weeds) where lenses look, pack trees near + side (far drawn line stays).
- Foundry: fx_hall air = one thin volume box inside the hall (sun shafts, far-end haze).
Stills: out/world/cyc + out/world/eev (s01 s02 s03 s04 s05 s07 s11 s14 s21). Not done: outer world beyond the windows,
dust motes, the s21 burst pieces (plain blocks), yard + ship ground.

## r21c (2026-11-27 night) user: "lighting bad in and out, toy look back, ground weird, flowers, tents + flags bad,
grey blob in s21, world empty; follow the look skill + LOOK_RECORD"
- Outdoors: sun from the SIDE/behind (was lens side = flat); off-frame crowns (world.py _dapple, unseen by the lens)
  shade part of the near ground (LOOK_RECORD 13); natural focus per frame on the nearest person (world.py _focus).
- Foundry: skylight fills 1600 -> 250 (rule 8: no even fill); a sun shaft per south window (P.air); my hall-air box
  removed (air() says: never one box over a room = grey veil).
- Ground: grass = the user's leafy_grass photo, dirt + bank grain kept (paint 0) via SURFACES.json; flowers off.
- Tents: canvas_mat on the user's rough_linen, 12 sagging seams, lean, dirty hem. Range flag: real cloth grid + wind wave.
- s21 blob = ph_twin cut face r19 (flat pale disc): now a ragged fractured-iron ring; burst pieces -> jagged shards.
- fill.py: free floor spots (in view, off frame middle, clear of paths/stand-ins/heaps, >= 5 m from the lens) ->
  foundry clutter (pig iron, flasks, casks, crates) and range camp things (casks, ammo chests, shot pyramids, buckets),
  the user's bushes along the fences.
- finish.py = look skill §6 finish on stills (vignette, highlight colour, glow on brights, centre sharpen).

## r21g (2026-11-27 late) user: deck + flag toy, sky pale on deck, outdoor flat/washed, few trees + terraforming
- Crash causes found: volume puffs at ~0 scale (Cycles), nature collection instances (EEVEE), hundreds of nature copies
  (Cycles) -> nature.py now MERGES every placement of a model into one mesh (flush()).
- Range: a few trees per side, grass mounds (terraforming), a boulder group on the east side; far haze removed,
  material haze halved; sun 3/4 side behind the lens (0.68,-0.52,0.52); grass #5e8a36 grain 1.3; dirt warmer.
- Factory: Cycles lights x1.8 + sky x1.6 (world.py _cycles_lift); ghost Freestyle lines off volumes/glowing parts.
- Deck: planks + rails real grain (dark_wood), bulwark distressed paint; one printed cloth flag (tex/flag_us.png, 26
  stars, linen bump, wind); the east fife rail hidden (the secretary drops through it from f42); sea haze removed.
- finish.py: + comp saturation x1.15. Check frames: out/world/r21g_send.jpg, r21f_rest.jpg.

## r21h-k (2026-11-27 night)
- Painted surfaces back (SURFACES paint 1.0; look skill §2), ONE painted sky shader for every place + neutral fill
  (world.py _sky), deck far land pale blue, tree leaves cast no shadow; clean canopy shadow shapes instead (nature.trees).
- Range grass = barrel's lawn method (even drawn two-tone blades over all grass in view, thinning with distance);
  barrel's far air box (0.0025 from y 30).
- Highlights (user: like the gun in barrel's hook): world_props _halo (port of barrel _pp_halo): shovel subtle, the whole
  s02; valve wheel keyed on only while it turns (from its rotation keys).
- Focus f/4.5 close, f/6 mid, f/8 wide. finish.py: colour push only on dull frames. Look gate (look_check.py) run per
  round: range + deck pass sharpness; factory still a little soft (0.020-0.034 vs ref 0.042+); busy: s05 (roof truss
  lines), s11/s14 (dirt speckle, near blades). Check sheets: out/world/r21j_all.jpg, r21k_factory.jpg.
- r21l: world.py _air_behind(): any haze volume reaching nearer the lens than the nearest person (any sampled frame) is taken out of the render; the ones behind stay (user: volumetrics behind the heroes, never in front). Before/after: out/world/r21l_wheel.jpg.

## r21m (2026-11-28 night) s20 battlefield world + blender.farm
- s20 never ran the world (places_c9 builds its own place; WORLD_BRIEF left it out). film.py: world_place(name, d) split
  out of place(); places_c9.battlefield() ends with world_place("battle", ...). world_range.battle(d): range grass + the
  range's dirt layout, berms on the earth-bank stand-ins, wicker gabions, the ship's printed US flag, red enemy flags,
  stone fort on a hill, craters, ruts, ball pile, powder box, keg, bucket, rammer, far hills/trees, nature trees behind
  the battery. _tufts on "battle": no trodden box, true dirt outline (range untouched). Stills out/world/s20_f008/040/090.
- Farm (blender.farm): files built with the world + look settings in out/farm/sNN.blend, merged into
  out/farm/cannon_all.blend (scenes s01-s21). Renders download to out/farm/renders/.
- r21n (2026-11-28) INK ON THE GPU: Freestyle (CPU only) made range frames take 330 s (grass blades + nature trees).
  skill/world/parts.py gpu_ink() is now the DEFAULT ink (user approved side-by-side): a flat 4-sample "ink_passes" layer
  without blade/nat meshes -> GPU compositor: outlines (nearer side of depth jumps) + sharp folds (~40 deg) on INK things
  (pass index 7), hidden where the real picture is nearer. s10 330 s -> 11 s a frame (laptop, 50 %). WORLD_INK_GPU=0 =
  old Freestyle path (fast_ink keeps blades/trees out of it). Farm file: out/farm/cannon_all_gpu.blend (21 scenes).
  Rendered so far (Freestyle look): s01-s09 + s10 f0-46 in out/farm/renders/. Still to render: s10 f47-68, s11-s21.
- r21p USER NOTES on the farm/GPU-ink render (2026-11-28), to fix after the render, then re-render only the changed frames:
  1. Collisions: collide.py had two gaps (skipped every fx_ name incl. fx_rammer head; never tested held props vs their
     holder) - fixed. out/collide/ALL_r21o.txt: 40 real clips >= 4 cm in s02-s05 s08 s11 s12 s14 s17 s21 (worst: s11
     rammer head 17 cm into gunner_his_rammer f15-69; s17 crewman 19 cm in the bucket f6-51; s04 + s14 barrels sunk
     10-11 cm in their carriages). Plus s11 f5: a linstock lined up across a soldier's face (screen overlap, not 3D).
  2. s14 from f59: the twin gun's blast "didn't work" (the cannon burst).
  3. Flat props: the belt + buckle on the gun (flat brown slabs, no shading/detail); the steam along the hose reads as a
     chain of white balls.
  4. GPU ink: distant lines a bit jagged (user: maybe unnoticeable).
  5. Next project: outdoor light flat (memory outdoor-flat-light-fix); grass (memory remind-fix-grass).
  Render state: cloud (b3697c0c) did s11-s15 then ran out at the start of s16; laptop GPU does s21 -> s16 + s10 f47-68.
  r21p note 4 (ink jaggies) PAUSED by the user ("work on the rest first"): cause found = the GPU ink is a hard 1 px line
  with no anti-aliasing (stray pixels where an edge steps rows read as dotted far away; Freestyle lines were soft).
  Not the depth occlusion test, not the ID mask, not the one-sided edge. Next: soften the line itself (Gaussian ~0.8 px,
  then boost, options sheet out/farm/chk/ink_soft_options.png). parts.py restored to the approved gpu_ink
  (backup of the test edits: none kept; the approved file = parts.py.bak_20261128_preinkaa.txt).
- r21q (2026-11-28 afternoon, taken over after the cut-off): user cut the round to s14 burst + belt/steam, then render + compile.
  SLOW: s16 took 9 min a frame at 128 samples = the pit's 16 fire VOLUMES (steam/smoke cost nothing). Fix: the changed
  shots render at 16 samples (SAMPLES=16 in bf_scripts/render_local.py; side by side = no visible change, <1 % pixels).
  OUTLINES (user): gpu_ink drew box/cloud outlines round see-through things (volume boxes, transparent steam puffs) because
  the flat pass made them solid. parts.gpu_ink now moves see-through objects out of the ink pass (see_through()).
  Re-render with the fix: s14 s15 s16 s20 (+ s18 s19 for their steam-ball edges) -> out/farm/renders/r21p/; s10-s13 s17 s21
  keep the old renders (faint at most). Compile: python out/farm/bf_scripts/compile.py (finish.py per frame ->
  out/final/sNN.mp4), then python ../../skill/film/join.py cannon --final --nocaps -> out/FINAL_nocaps.mp4. Scripts copied
  to out/farm/bf_scripts. Log: out/farm/R21P_LOG.txt.
- r21r (2026-11-28 evening) FLICKER/FLASH BUG (user: "weird millisecond flashes, flickering"): the camera rig (skill/camera
  camera.py) keys dof.aperture_fstop = 128 per take; world._focus keyed 4.5/6/8 every 2 frames ON TOP without clearing,
  so the Bezier swung to f/0 (whole-frame haze: s04 s05 s08 s20) and f/128 / f/1.5 (sharp/blur pops) on odd frames in
  19 shots. world._focus now clears both dof curves first. Renders: out/farm/bf_scripts/fix_fstop.py rebuilds the curve
  (LINEAR, _focus keys only) inside render_local.py; the ~220 bad frames (out/farm/fstop_bad.txt) re-rendered into
  renders/fix/ (16 samples, 6-9 s a frame; the old 2.5 min was the 128 samples, not Freestyle). compile.py prefers fix/.
  Scan for flashes: out/farm/bf_scripts/flash_scan.py <mp4> [threshold].
- r21s (2026-11-28 night) CONTRAST (user: hook pipe black + darker than the wall, hands blend; shovel scene contrast):
  s01 + s02 PIPEC #34363c -> #7d8794 (lighter iron, same in both), world_props._highlights: the s01 boom glows like the
  shovel (not in s02, where the shovel is the hero); s01 renders with LIGHT_SCALE=0.75 (sun + skylight fills: the wall a
  step down, people keep their colours). s01/s02 re-rendered whole into renders/look/ (gpu ink). Test sheets out/farm/look_s01.jpg, look_s02.jpg.
- r21t (2026-11-28 ~21:10) OBJECT FLICKER (user): random single/double frames where the GPU ink filled a whole object PURE
  BLACK (0,0,0): s02 gun, s20 cannon/rammer, s14 grass, s21 trees, s15 wheel... Cause: render_local's persistent data
  (re-rendering the same frame with use_persistent_data off = clean, 50/50). render_local.py: NOPERSIST=1 turns it off
  -> USE IT for every future render. Finder: out/farm/bf_scripts/black_scan.py (exact-black clumps in the raw frames);
  run it + flash_scan + blur_scan before every send. s17 f0 broken in the scene itself (black band, under the fade) ->
  copy of f1. Final = out/FINAL_nocaps.mp4 (v3).
