# The camera, measured between the frames (tutorial step 2)

Made 2026-11-22 after two rejected camera tests. Everything here was MEASURED by `camera_measure.py`: for every pair
of frames it tracks a few hundred points and fits the one move of the whole picture that explains them. Nothing was
read off stills. 29 reference videos, 587 shots; the numbers below are for **style A = every video we hold from the
channel Ricks Clips (@ricksclips3000): 23 videos, 419 shots**, our chosen style (Astronauts + Prisoner added 2026-11-25, weighed the same as the rest). (The channel list, and which of its
videos we do not hold yet, is in `camera/RICKS_CLIPS_CHANNEL.md`.)

- One page per video, every shot, with its speed curve: `camera/<video>.md`.
- Five frames of every shot (start, 1/4, 1/2, 3/4, end): `camera/strips/<video>_sNN.jpg` (587 strips).
- The same numbers again after adding references: `python camera_measure.py --all --strips`, `python camera_summary.py`.

Speed below = how far the picture shifts in one frame, as a share of the frame's height (1 % = 19 px at 1080 x 1920).

## What the references do

1. **The camera almost never stands still.** The picture is moving on 86 % of all frames (the stillest video: 68 %).
   Only 6 shots in 100 are dead still, and those are a deadpan.
2. **A shot is short.** The middle shot lasts 2.5 s; a quarter are under 1.4 s, a quarter over 4.4 s. About 19 shots
   in a one-minute video.
3. **Most shots push in.** 56 % push in, 29 % pull back. A push that is not a flight grows the picture **0.39 % a
   frame** (a quarter are slower than 0.21 %, a quarter faster than 0.94 %) and ends about **1.4 times** bigger.
   Under 0.10 % nobody sees it.
4. **It travels as well as pushes.** In 70 % of shots the lens also goes sideways, up or down by a visible amount.
   A pure push on one axis is the exception.
5. **About six whips or flights a video (5.8).** A third of the shots have one inside them. At its peak the picture shifts about
   **8.5 % of its height in one frame**, and the peak sits in the MIDDLE of the shot (47 % through), not the start.
6. **A shot starts already moving and often ends moving.** 74 % of moving shots are at speed on their first frames;
   57 % are still at speed on their last. The join hides the start and the stop.
7. **Joins are soft, and a hard cut is rare.** CORRECTED 2026-11-22: the tool's count ("70 % soft, 30 % hard") was
   wrong. All 141 joins it called hard cuts were then looked at by eye, 8 frames round each: about 60 are real hard
   cuts and 81 are not. In style A only **47 of 396 joins (about 1 in 8) are real hard cuts** (4 of the 39 are marked
   "likely": the frames were small), and 32 of them sit in three videos (Mine Salting 15, Samurai 9, Drivers 8); Astronauts adds 7 (its alarm exchange and the run of steps at the end), Prisoner 1 (the raid). Every other join is soft: a dissolve of about **10 frames**
   (0.33 s), a wipe made of dust, smoke, snow, fire or steam, a round view closing or opening, or the lens passing
   through something with no break. 35 "cuts" (33 in style A) were no join at all (a flash, a sky change, a small
   reframe), so the shot counts above are a little high and the shot lengths a little short. The Sniper video really
   is cut hard (19 real cuts); Train Sand joins by white steam wipes.
   Where to read it: the row-by-row list is `joins_checked.json`, and the "joins by" column of every
   `shots/<video>.md` prints the checked kind. The tool's own files were left as measured, so `camera/<video>.json`,
   `camera/<video>.md` and the small labels on the sheets and strips can still say "cut" where there is none.
   Not checked: the 257 joins the tool called soft (one that was looked at, Pink r19, is no join at all).
8. **The first shot is a big move.** 16 of the 21 open with a push of x1.8 or more, or a flight; none opens on a
   held frame.

How sure: the tracker throws out points that disagree (a character acting, a caption), and each shot's page gives the
share that agreed ("trust"). Roll totals are the least sure. A dissolve between two fast shots can be missed. The
tool cannot tell a hard cut from a wipe, an iris or a flash (point 7): the KIND of a join is only sure after a look.

## The one move measured frame by frame: Cart, frames 52-122

`python ../camera/motion_profile.py <video> 52 122` prints it. The picture's shift per frame, in pixels at 270 x 480:

- frames 52-58: under 0.5 (a slow push on the board)
- frame 59-60: 2, then 11 at once: **the whip starts hard, in one frame**
- 60-65: climbs to a peak of 35
- 66-75: stays between 14 and 27 (up the wall, over the gate)
- 76-100: **one steady stream of 4 to 5 for 25 frames** (the dive down the hill)
- 100-112: 4.4, 3.4, 2.7, 1.9, 1.7, 1.6, 1.3, 0.9, 0.8, 0.6, 0.4: **a soft settle over 12 frames**
- 112-122: 0.2 to 0.4: it never fully stops

## How a camera move is built from this (in `../camera/`)

- **A move is a FEW places and one speed.** `route([(frame, where the lens is, the point it faces), ...])` rides one
  smooth line through the places at one smooth speed and turns the facing smoothly. Use the fewest places that
  describe the move: a start, an end, one for each change of direction. The rejected Cart test pinned 16 frames by eye
  and lurched at every pin (turn rate 2, 5, 4.5, 2, 3.6, 6, 2.7, 16 degrees a frame).
- **A flight really tilts** (`take(..., free=True)`): the references' walls lean when the lens goes over a roof.
- **Judge it in motion, beside the reference, before showing it:** `motion_profile.py` on both clips. Stills cannot
  show a lurch, a late start or a dead stop.
- **The world must have something to see speed against.** On flat colour the same move looks dead: the first Cart
  rebuild's dive measured almost zero picture motion while the lens did 4 m a frame.
- **A hold is a slow push** (0.2 to 0.9 % a frame), never a frozen frame, unless the line is a deadpan.

## What these numbers cannot do

`camera_check.py <our clip>` holds a clip of ours against the ranges above. It is not a quality gate: the reel the
user rejected on 2026-11-22 passes it. Its speeds were in range; its shots were empty and aimless. The numbers say how
fast and how often. WHAT a shot shows, and why the lens moves, comes from the shot notes in `notes/<video>.md` and the
strips, and is judged beside a reference.
