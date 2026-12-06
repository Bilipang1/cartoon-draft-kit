# barrel: notes (every user note, what was changed for it, what is still off)

## 2026-11-23: the film is started

- Asked: script and voice ready, or a topic and script first? The user answered with the voice file only:
  `~\Downloads\Barrel VO.mp3` (57.4 s). No script file was given.
- The script was found, not asked for: `cartoon-voice/bent-rifle-script-04.md` (written 14:51 the same day; the voice
  was saved 15:09). The voice differs from it in a few lines, so `script.txt`, `words.json` and `BEATS.md` are made
  from the words as SPOKEN (273 words, 18 sentences, 1719 frames). The differences are listed in `STORYBOARD.md`.
- Heard by the tool, not checked by ear word for word: the 273 words read as clean sentences, and one line of v4 that
  is missing ("the gunner's finger tightens on the trigger") could be a cut by the user or a miss by the tool.
- `STORYBOARD.md` take 1 written: the map, three hooks (h1 into the muzzle, h2 he hangs from it, h3 it ends pointing
  at us), 24 shots. `plan.py` prints PLAN_OK. s01 holds h2 until the user picks.
- **STOP 1, the user: "Hook 2, hangs".** No notes on the plan. s01 already was h2: no row changed. Next: the cast (STOP 2).

## Open questions for later stops (not decided)

- Which army each side is (uniforms, helmets): the cast step.
- How hard the last shot is (s24: a helmet shot off, a man tipping over his chair).

## 2026-11-23: the cast (STOP 2, waits for the user)

- **The user on the uniforms: "Green squad, grey gunner".** Squad in olive with a plain round helmet, gunner in grey
  with the library's steel helmet, no flags or badges. So the picture is not the true history of the rifle (German).
- Changed for it: `skill/characters/cast.py` got ONE new hat, `"pot"` (a round steel helmet, drawn by eye, not measured
  on a reference; backup `cast.py.bak_20261123_prepot.txt`). Nothing else in the shared tools changed; the shared
  `library.blend` was NOT rebuilt.
- `people.py`: hero, sergeant, squad_a, squad_b, squad_c, gunner, and the two garden outfits hero_home, sergeant_home.
- `cast_sheet.py` -> `out/CAST_LINEUP.jpg`: all eight facing the lens, turned 60 degrees, turned away
  (`blender -b --factory-startup --python cast_sheet.py`, then ffmpeg vstack of `out/_cast_0/60/180.jpg`).
- Two tries. Try 1: the helmet read as a flat cap with pointed tips, and squad_c ("squat" build) had its lower pockets
  hanging out under the body and looked like the hero. Try 2: helmet taller, sides down to the ears, cut corners;
  squad_c is the "kid" build without pockets.
- Still off / not done: the helmet is not measured on a reference; the line-up is not the library's own CAST and
  CAST_TURN sheets (8 angles) and the motion checks (`cast.py -- turn`) have not run on these people; nobody has been
  drawn in the arm poses he will use (the fat gunner, the kid); hero_home's straw hat is the library's small boater.

## 2026-11-23: blocking, and the user's first note on it

- **The user: "Cast is right".** The eight people were then built into the shared library (`cast.py -- build`, `-- turn`:
  CAST_OK 17 people, MOTIONS_OK and SELFCHECK_OK on all eight; `out/CAST.jpg`, `out/CAST_TURN.jpg`; the library before
  it: `skill/characters/library.blend.bak_20261123_prebarrel`).
- Blocking started: `places.py` (the wall and street, the garden, the drawing), `kit.py` (what the shots share),
  `shots/s01.py` to `s24.py`, `run.sh` and `strip.sh` (render a shot, make a strip of ten frames to look at).
- **The user, while shots were still rendering: "Yo the characters legs are off. The scale of the world is also off.
  It's wrong".** Both true. What was wrong, found by putting frames beside the test film's:
  - LEGS: the men at the wall were held in the pack's "crouch" and slid along by keys (no crawl and no slide in the
    locked pack): kinked legs that never stepped. Changed: nobody is posed in a crouch and nobody is slid. A man who goes
    somewhere WALKS with the pack's own walk (`kit.walk_to`); at the wall the men stand. A try in between sat them on
    rubble with the pack's "sit": the legs hang crossed in front (the pose is made for a high stool), dropped too.
  - SCALE: the wall was 2.4 m, barely over the men's heads (a head is 0.56 m wide), on 1 m squares: a toy. Changed: the
    wall is 4.2 m high and 0.5 thick, the house fronts 11 to 15 m, the lamp posts 5.5 m, the garden fence 2.3 m, and
    every shot at the wall carries half-metre squares.
  - Still off after this: the plan says "crawls" and "slides up"; in the blocked film they walk. A real crawl is a new
    motion in the locked pack: not made, the user has not asked for it.
- **The user, a few minutes later: "The legs are facing the wrong direction tf you doing dude? Use agents. And chunks.
  Not in one shot".** The clips they could open then were the ones with the men SITTING at the wall (legs hanging
  crossed in an X) and the first walking tries. Checked: standing men's feet point the way they face (read from
  `s02.blend`: turn -55, the right foot flipped). The sit is gone from the files (the men stand). NOT yet proved on a
  render: that every walker's legs go the way he walks.
- **The way of working is changed on that word:** the mass render is stopped. The film is blocked in SIX CHUNKS
  (s01-03, s04-09, s10-13, s14-16, s17-20, s21-24). A chunk is rendered, checked by a separate agent at full size,
  fixed and shown to the user before the next chunk is touched.
- **The user, right after: "no fucking renders , i can see the screenshots you take to analyse it".** The agent that was
  rendering chunk 1 was stopped at once. NOTHING is rendered from here on unless the user asks: no clips, and no single
  frames either (a try to switch the shots to six single check frames was not run). The clips in `out/` are OLD: most are
  from before the scale and legs changes and do not show the files as they are now. How frames are looked at without a
  render is the user's call and was asked.
- **The user chose how to look: "Screenshots in your open Blender".** `live.py` builds a shot in the Blender they have
  open (through the Blender connection) and the shot is looked at as viewport screenshots through its own camera.
  Nothing is rendered and no file is written: `kit.close_shot()` does nothing when `live.py` has set BARREL_LIVE.
- Seen that way so far (chunk 1, the files as they are now): the 4.2 m wall towers over the men; standing feet point the
  way a man faces. Faults found: s01 frame 0 his helmet touches the frame edge, and he stands by frame 45 instead of
  hanging; s02 the bent rifle is cut by the left edge; s03 one squad man is hidden behind the hero's head, the shovel,
  pan and brick cannot be read, the bottom third is empty ground. An agent is fixing those three shots live, no renders.
- **The user asked about the crawl and how long.** Answered: the pack has no crawl, it is locked, no reference shows a
  person crawling; a first crawl is a guess of 30 to 45 minutes and needs their word "add the crawl". No answer yet.
- **The user on shot 1: "the animation of bending the rifle the character is stiff , and also like bending then rifle
  also sucks because its like down stop down stop, a camera work also needs to be better, man didnt you learn how
  characters move from the reference videos and the skill?"** True: `board/ACTING.md` had not been read before the acting
  was written. Read now. s01 rewritten (take 3, its top comment says what changed): the bend is one yielding with a dying
  bounce and an overshoot, he acts in a chain (eyes, a scratch, a tightening face, a squat on landing, the helmet hops,
  he claps his hands, smug last), the lens goes down with the muzzle to boot height. The rifle's steel is pale now.
  The agent on chunk 1 was stopped so that only one hand is on shot 1. Still not possible with the locked pack: a body
  that swings from the hand, legs that dangle loose.
- **The user after playing take 3 of shot 1: "the legs just still glides like its not realistic atall dude".** True: he hung
  all the way down with two rigid legs, and for the last third his boots skimmed sideways just above the ground.
  Take 4 (in `shots/s01.py`, its comment says the same): he lands EARLY (barrel at 55 degrees, on "new") and his feet
  never move again; while he hangs his legs swing from the hips and trail, knees loose, one leg a beat behind; he lands
  in his knees (they fold, the body sinks by what the legs lose, the feet stay down); then he PULLS the barrel the rest
  of the way with his arm (the barrel is set from where his fist really is on each frame), lets go, and it swings past
  straight down and settles. The legs are keyed on their own bones in the shot file (as the pack's move_arm keys an
  arm); `motions.py` is not changed. Looked at on frames 22, 46, 68 in the open Blender; NOT watched in motion by me.
  While the lens is tight (about the first 35 frames) his legs are below the frame, so their swing shows only after.
- **The user on take 4 of shot 1: "not the best".** They did not say what. Measured in the open Blender instead of
  guessing (feet and head, frame by frame): the boots still went half a metre sideways in the last 12 frames before
  landing; the squat came in two frames and wobbled; the last 16 degrees of the bend were faked.
  Take 5: he hangs 0.7 m off the ground and bounces twice, the barrel keeping a little of each bounce; on "rifle" the
  steel gives way, he lets go and falls STRAIGHT down (0.48 m in 9 frames, a real fall), lands in his knees and comes
  back up smoothly, helmet hopping, arms swinging out; the freed barrel slaps past straight down and rocks to rest.
  Measured after: feet x steady within 5 cm while he hangs, no sideways travel in the fall, feet fixed from frame 60,
  head height falls and recovers on one smooth curve. Seen on frames 40 and 63. NOT watched in motion by me.
- **The user on take 5 of shot 1: "okay it works, create a new session and do the rest".** Shot 1 is approved in motion.
  `HANDOVER.md` is written for the new session: where the film stands, how the user wants it done, what is open.

## 2026-11-23, new session: chunk 1, shots 2 and 3 (shot 1 is approved and was not touched)

How it is made now: each shot is built in the user's open Blender with `live.py`, looked at as viewport screenshots
(`L["zoom"](x, y)` shows the frame twice as big), and READ with `measure.py` (new: every person's feet and head per
frame, the worst foot slide, how far a hand is from the thing it holds, where things sit in the frame). Nothing rendered.

New in `kit.py`, for every later shot (the motion pack is not touched; these key a person's own bones, as s01 keys legs):
`key()` one number of one bone, `over()` a move that goes past and settles, `lean()` the body tipping over the hips with
the feet where they stand, `look()` where the eyes point, `spot()` a point that rides a bone, `grip()` a hand that STAYS
on a thing (the arm bends to keep it there), `cover()` the same for a person who stands nearer or further than the
holder (the hand lies on him as the lens sees it), `lie_across()` the rifle laid across the picture from wherever the
lens is. `quarrel()`: the hero now holds the rifle in BOTH hands, low at his belt.

- **s02, take 2.** Take 1 was two men standing with one arm out. Tries, and what each showed:
  1. Sergeant a step behind the hero (as planned), side-on: the hero covered the grabbing arm and the sergeant's face.
     The rifle, held in one hand at the stock, sat at his neck and stuck 1.1 m out of the frame.
  2. Sergeant 0.6 m in front, side-on, near lens: the arm was seen, but he was a giant beside the hero and cut by the edge.
  3. Long lens from 5 m, sergeant turned only 20 degrees: reads. But side-on, shot 3 cannot hold five people and the crates.
  4. **Kept: the quarrel is seen three-quarter from the south-east** (`places.py` START says why). The sergeant's mark is
     (-3.75, -1.3). In the picture he is to the hero's right and nearer the lens; the arm on the collar is in front.
  What happens: sergeant shock, angry, the arm shoots out, he leans in, the hero is yanked and his helmet hops, rage,
  two shakes on "and goes", the line, the other arm thrown back at the corner; the lens leaves when that arm is out
  (in a first try both started on one frame and the arm was never seen) and travels fast to the TOP of the wall's end,
  chips flying off it. The hero's face never changes: he turns the rifle over, it bobs when he is yanked.
  Measured (frames 0 to 78, while they are in the frame): worst foot travel 7 mm in one frame, the sergeant's hand and
  the hero's back hand within 1.6 % of the frame's width of collar and stock.
- **s03, take 2.** Starts low on the bent rifle with RIFLES behind it; one pull back and up to all five. The sergeant
  keeps the collar and stabs the finger of his other hand at the rifle three times; the squad lifts shovel, pan, brick
  7 frames apart, each with a face of its own; on "left" the hero is shaken once more. Measured: no foot travels (1 mm).
- **One change in the shared tools:** `skill/camera/route_check.py`, the turn check: a turn under 0.02 degrees a frame
  (one pixel at full size) no longer counts as a hump. A straight back-off on a slanted line turned by rounding only
  (0.000001 degrees) and was refused as "the aim hunts, 8 humps". `motions.py` is untouched.
- **The user, mid-way: "whats taking so long".** Answered: shot 2 took four rebuilds because the grab could not be seen.
- Still off or a stand-in in these two (said to the user when shown): the helmet hop is the pack's and is big; the
  helmets of the two touch while he is held; in s02 the squad is not in the frame; s02's end is mostly sky; s03's first
  frame is crowded (the kid's head sits right over the bend) and its last frame has a third of empty ground; the people
  are a quarter to a third of the frame's height there; s03's squad is moved for the shot (in s02 that spot is empty);
  chips, flash, shovel, pan, brick and the RIFLES board are boxes; no straw. NOT watched in motion by me: the user plays it.

## 2026-11-23, later: the joins of chunk 1 (take 3 of s02 and s03; s01 not touched). NOT shown to the user yet

Both joins were READ as pictures in the open Blender (the end frames of one shot beside the first frames of the next, the
lens per frame), then s02/s03 were changed. Takes 2 are kept in the session scratchpad only.
- **s01 into s02 (cross-fade 9).** Read: s01 ends with the hero alone, head at 0.70 across / 0.49 up, crates and the hanging
  barrel on the left, the lens backing. Take 2 opened on the two with the hero at 0.36 and the sergeant at 0.65: across the
  fade the sergeant took the hero's place. Take 3: frame 0 is the same picture (hero's head 0.65 / 0.49, same size, crates
  and his bent rifle on the left), the lens keeps backing and slides right, and the sergeant comes in from the right edge,
  whole by frame 12 ("His sergeant"), before his arm goes out. His face is cut by the right edge on frames 0-8 ON PURPOSE.
- **s02 into s03 (cross-fade 6).** Read: take 2 crept IN on the wall top while s03 pulled back; s03's frame 0 had the hero
  outside the frame and the kid's head over the bend. Take 3: s02's flight lands nearly at rest on the wall's top corner at
  0.32 / 0.67 and eases BACK (lens 1.8 m up, narrow: at 1.2 m the chalk tally, s08's reveal, showed); s03 opens with the
  crate stack's top corner in that same place (0.32 / 0.66), the bent rifle in the middle, RIFLES beside it (board moved to
  the crate's EAST face, which faces the lens), the hero's face on the right, and pulls back. A soft landing that ends
  still failed route_check (SETTLE in 16 frames; a tail on it is a stair), so the flight lands as in take 2 and the ease back
  starts from that near-stop.
- **s03 squad moved:** tall one by the wall (-6.3, -0.45), slim one (-6.85, -1.95) and the kid (-5.6, -2.35) south of the
  crates: they enter from the left during the pull back. End lens wider/higher ((-1.9,-5.5,2.0) -> 66). The props were on the
  FAR hands (the shovel ended inside the wall, the pan inside the crate: never seen in take 2 either); now on the near (L) hands:
  shovel and pan are seen raised.
- STILL OFF: the kid's brick covers his own face ("cup" pose); not yet checked frame by frame with measure.py (feet slide,
  hands on collar/stock after the new lens); no independent agent check; the end frame still has a lot of empty ground;
  the tall one's head is close to the hero's helmet on frame 0. Next: fix the brick, run measure.py on s02/s03, then show.

## 2026-11-23 night: every chunk LOOKED AT in the open Blender, fix rounds by agents (one per chunk)

How: each shot built with `live.py` in the user's open Blender, viewport screenshots of first / middle / last frames
(the last of one shot beside the first of the next = the joins), `measure.py slide` per shot. One Blender call at a time.
Fault lists per chunk (what was SEEN): side-session notes folder of this session, `faults_chunk1_2.md` .. `faults_chunk6.md`;
agents' reports `round1_chunkN.md` there. Nothing rendered.

Shared files changed by the main session (motions.py untouched):
- `places.py`: the WEST row of lamp posts (x 0.6, y 4-34) is gone: at s13's end a post stood in the middle of the frame on
  the wall's edge, and it stood on the muzzle -> gunner line in s21/s22/s24. The east row (x 9.4) still shows speed.
  The sandbags and the flower bed no longer print their names ("sandb", "wers" showed cut at the frame edge).
  The garden deck chair is s19's seat size (0.45 x 0.5 x 0.4 at (1.02, 2.1)), so s18 and s19 match.
  The wall-end helmets are domes in a ROW (they were green cubes piled up: they read as crates).
- `kit.py`: new `helmet()`: a loose helmet in the people's helmet shape (half dome on a brim), optional hole. For every
  loose helmet (s08, s14, s15, s24).

Chunk 1 (s02/s03 take 4, camera keys only): s02's two helmets overlapped in the grab -> the back-off swings further south,
gap +0.03..+0.06 of the frame (f24 only +0.012). s03: the pull back is done by f22, nobody cut after f17 (the sergeant was
half cut to f60); the end aim 0.9 m higher, the group sits in the lower middle, sky above. Seen after the fix: s02 f50,
s03 f40, f77. Still off: the lens's sideways way flips at s02 f74; s03's first 22 frames are fast after s02's slow end.

Chunk 5 (s17-s20, take 3, one fix round, LOOKED AT after it: s17 f68, s18 f38, s19 f54, s20 f30): the muzzle is a round
tube with a bright ring and darker rings inside, the hole 0.8 of the frame's width on "pipe" (was a square box, 0.37);
s18's hose end takes the hole's place and size, then sits in his fist pointing down at the flowers (the 1.8 m rod is gone);
s19's neighbour gets up over 6 frames and ends on the LAWN beside the chair (he stood on its seat; his head popped 21 cm in
a frame, now 6.8 cm); s20's barrel is one bent tube with a round bend, a bright brass bullet goes round it at one speed,
the end points up-right like the hose. Still off: s20's lower half is empty backdrop (both joins fix the bend's height);
s18 f6-8 his hand shows 15 px off the hose; s19 his feet travel up to 1.7 cm a frame (the pack has no step); the water,
the paper and the hose's lawn part are boxes.

Chunk 2 (s04-s09, takes 3-4, two fix rounds, LOOKED AT after round 1: s04 f20, s05 f61, s06 f52, s07 f50, s08 f48,
s09 f48; after round 2: s06 f46): the hero's eyes go DOWN on the rifle/mirror (lids drop, face slides down the head:
`gaze()` in each shot file) and UP at the sergeant only in s09 on "I'm not gonna lean"; the rifle is held in FRONT of him
(it was behind his belly); the sergeant keeps shouting to the end of s04; the 12 cm head pops of s06/s09 are gone; in s06 the
hero points UP-RIGHT past the sergeant's helmet (round 1's level arm ended on the sergeant's chest and read "you"); s07's
squad man is out of the shot (no room for a third head without heads on heads) and the sergeant turns to the hero; s08 = four
dome helmets in a row and three chalk strokes plus a little stick man; the rage puffs that sat on the hero's helmet are hidden.
Still off: s05's macro is now a medium shot (x1.25, the plan says x2) so the mirror is small; the sergeant's rage has no
steam in the frame in s04/s05; s06's pointing hand is in a narrow gap between the two helmets; s07's push is only a creep.

Chunk 3 (s10-s13, take 3, one fix round, LOOKED AT after it: s10 f70, s11 f40, s12 f100, s13 f30): s10's rifle matches
s09 (the 0.28 m jump is gone), the men stand 0.95 m apart (heads no longer stacked), each duck takes 5 frames down / 4 back;
s11 is seen from the SIDE (from behind, every lens looked over the crates or straight down), the sergeant reaches the wall's
end on the last frame: STILL A WALK, the voice says "crawls" (the crawl is the user's call); s12: the gunner sits inside the
frame with a cup and sips, bored; s13 keeps the gun's front sight on the wall's edge all shot. Still off: s11's lower half is
empty ground and the men are small; in s10 the slim one is cut by the left edge f92-122; s12's hand misses the grip by 2-4 %
from f85; the s12 -> s13 join matches no shape.

Chunk 4 (s14-s16, take 3, one fix round, LOOKED AT after it: s14 f0, s15 f56, s16 f50): s14's spare helmet is a dome and all
five stay in the frame (high, tilted up the street); s15: the helmet is held to his face and his EYE shows in the hole (a drawn
eye disc lined up on his eye), the pupil goes to the hero; smoke puffs out of the hole; the 12 cm head pop is gone; s16's
planted foot no longer slides at the turn, the rifle is held across him. Still off: s14's people are tiny (11 % of the
height) and the s13 -> s14 join got worse (s13 ends close on the wall's edge in the middle, s14 opens wide and high with the
edge at 0.70); s16 is now seen from high, not low as planned; s16's feet still slide ~5 cm a frame at the stop (the pack has
no stopping step); STILL A WALK ("slides up").

Chunk 6 (s21-s24, takes 3-4, two fix rounds, LOOKED AT: s21 f100, s22 f80, s23 f25, s24 f14 + f53): s21's push ends close on
the barrel's end past the wall's edge (0.10 of the height, was 0.03) with the gunner at the top; the mirror is a round ring in
s21-s23; s22: the gunner in the ring sips, then yawns (Zz), his gun in front of him; s23 is close on the hero, the flash and
a light at the muzzle on "trigger"; s24: his helmet is a grey dome with a hole, it pops, lands and spins, the gun swings up.
s21-s23: the hero stands 0.12 m east of EDGE (the bend clears the wall's end by 0.27 m). Still off: s21's push is big (8.8 m);
in s21 the sergeant leaves by the left edge; s22's move is a crane down plus a zoom; s22 -> s23 does not match place/size;
s23: no finger on the trigger, the flash is a white box; s24 now ends WIDER (helmet ~0.28 of the width, was 0.48): the
main session put in the round-2 agent's tested lens because with the gun at its place the old lens lost the gun's swing; the
gunner's head jumps 15 cm at f11. How hard the hit is: still a cartoon hit.

The machine gun: ONE place for the film now (places.py): at (2.17, 37.45) on a 0.33 m tripod, turned to point at the wall's
end. s12/s13 use it; s22/s24 build their own front-reading gun on the same spot; s14/s21 see the place's box (tiny).
s17's opening hole re-matched to s16's new end (0.78 / 0.48).
