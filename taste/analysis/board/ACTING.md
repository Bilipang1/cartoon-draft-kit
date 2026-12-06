# Acting, measured between the frames (tutorial step 2: "every reaction between frames")

Made 2026-11-22. The camera has `CAMERA.md`; this is the same job for a face and a body inside one second.
Tool: `acting_measure.py` (its top comment is the manual). `strip` = every frame of a moment side by side, for looking.
`head` = follows one head and prints, per frame, how far it rose, its size, and the size of its eyes and mouth, with the
camera's own move taken out. Numbers are in % of that head's width. Strips and tables: `acting/`.

How sure: the head tracker only works on a head that is big in the frame (it lost the small heads of the Horse Race
crowd and the laughing man). Lines marked MEASURED come from its tables; lines marked READ were read off a strip
frame by frame and are not pixel-measured.

## 1. One face change, frame by frame (MEASURED: Tickets f745-760, `acting/tickets_745.txt`)

Smug to a big grin. 30 frames a second.

| frame | eyes | mouth | the head |
|---|---|---|---|
| 745-746 | old face, open (15 high) | old (13 wide) | still |
| 747-749 | close over 3 frames: 10, then 4. One eye shuts a frame before the other | shrinks to 9 wide | starts to rise: 1, 2, 4 |
| 750-752 | **stay shut 3 frames** | **the NEW mouth is already in**, growing 34, 34, 38 wide | rises 8, 9, 12 |
| 753 | **pop open** as the new eyes (14 high) | 42 wide | top of the rise: **12 % of the head's width** |
| 754-758 | an in-between pair of eyes for 2 frames, then the final ones | holds | comes down in 5 frames: 10, 7, 4, 2.4, 1.5 |
| 759-764 | hold; one brow lifts at 761 | holds | drifts back up 3 % over 6 frames |

- **The mouth changes first, the eyes last.** The new mouth is on screen 3 frames before the new eyes open.
- **The eyes shut to change.** A face change goes through shut eyes; it never cross-fades. (Corrected 2026-11-22
  after three more measurements, sections 7 to 9: this holds for a change INTO a bigger face. A face that tightens
  in fear can swap in one frame with the eyes open, section 9.)
- **The head does not grow.** Its size stays within 2 % the whole time (measured by area). What looks like "bigger" is
  the rise plus the head tipping back as it rises (READ: the hair line turns a few degrees on 750-753).
- Whole change: 9 frames from first movement to the new face open, 5 more to settle. Under half a second.

## 2. Faces come in chains (MEASURED + READ: Tickets f745-802, 1.9 seconds)

smug (745) -> grin (753) -> teeth clenched (767) -> shock (792) -> laugh (798). **Five faces in under two seconds,**
each through shut eyes, the mouth leading each time (765: the clenched mouth is in while the eyes are still a wink
line). Between them:

- **A hold is alive** (775-791, 16 frames on one face): the head sinks slowly, 3 % over 13 frames; one brow changes
  shape at 775 and again at 779; a sweat drop appears at 788 and slides down for 4 frames before the next change.
- **The shock (792-796):** ring eyes arrive on the old mouth (792), next frame the mouth is a dot and the head has
  jumped 6.5 % (793), peak 7.6 % (794). READ: his hair lifts clean off his head for 4 frames (793-796) and is back by
  799, the same trick as a hat popping off.
- **Into the laugh (796-800):** one wavy in-between mouth (796), eyes shut (797), laugh arcs (798); then the whole
  body drops 8 % in 2 frames (801-802) to start bouncing.

## 3. A body dip with a blink, and a grin with a crouch (MEASURED: Random Numbers f500-542, `acting/random_500.txt`)

- 501: the mouth swaps in ONE frame (wide grin to a small smirk) with no eye change: a mouth alone may just swap.
- 502-506: the body sinks **7 %** over 5 frames, soft start and stop; holds 3 frames.
- 509-511: a blink, **3 frames shut** (eye height 12 -> 4, 3.4, 3.9), and on the frame the eyes reopen the body is
  back up (511-512: 2 frames). Then it sinks again, deeper (9 %, 514-518), blinks again (517-518), holds.
- 523-526: eyes shut 2 frames, then ring eyes (surprise) open at 525-526 while the body rises 5 %.
- 538-540: eyes shut 2 frames, the grin's mouth already in at 537 (34 wide -> 44), eyes open at 540.
- READ, 544-556: the knees fold over 12 frames while he holds the grin and his hand drops to the panel; legs bend
  the same way (both knees to screen right), feet do not move.

So a calm character is never frozen: sink, hold, blink, back up, about once a second, a few % each.

## 4. Getting angry (MEASURED to f515 + READ: Railroads f496-550, `acting/rails_496.txt`)

- 496-504: angry hold. 505: the mouth changes first (to bared teeth). 506-511: the eyes squeeze (9 high) for 6
  frames while he leans in toward the lens: the head comes down **27 %** over 9 frames (506-514). 512: eyes open
  tall (22 high), glaring.
- 515-520: **the head fills purple from the chin upward in 5 frames**, like a glass filling.
- 524-530: steam puffs pop out either side of the hat, one frame apart, and pump (bigger, smaller) every 4-6 frames.
- 544: mouth opens to shout, body rocks back.
- Order: face -> lean -> colour -> steam -> voice. One thing after another, each 5-8 frames.

## 5. A fall (READ: Second Draw f500-540, `acting/why_the_second_draw_alwa_470-540.jpg`)

- 470-502: the panic pose holds for a full second; only his sweat drops and the flames move.
- 504-506: the hat leaves his head and stays in the air; it is still floating down 30 frames later.
- 508-520: the body tips over as ONE stiff piece, slow then fast: about 15, 35, 50, 60, 75, 85 degrees on every 2nd
  frame, flat on 520. **12 frames from upright to flat.** The feet stay where they stood until about 516.
- 518: the face switches to dazed in the air. 520-532: flat, eyes squeezed, dust puffs out; 534: ring eyes pointing
  different ways. The camera drops with him and ends low at ground height.

## 6. A crowd reacts one after another (READ: Horse Race f1828-1860, `acting/how_a_mirror_rigged_a_ho_1810-1880.jpg`)

Five people laughing. Their faces change to shock at 1830, 1832, 1836, 1838 and (the big man) 1846: **2 to 8 frames
apart, never together.** The big man goes laugh -> flat calm (1838) -> worried (1844) -> shock (1846) -> mouth wide
open (1852): four faces in 14 frames. Then the money falls.

## 7. Two changes in two seconds, one up and one down (MEASURED: Tickets f420-474, `acting/tickets_420.txt`; row r08)

A small smile, a mad grin for half a second, then a flat face. The lens is almost still.

| frame | eyes | mouth | the head |
|---|---|---|---|
| 420-426 | small ovals (14 high) | small smile (18 wide) | drifts up 1.7 % in 6 frames |
| 427 | still the old eyes | **the grin is in (40 wide), one frame, first** | |
| 428-429 | **shut 2 frames** | grin grows to 43 | 2.5 % |
| 430-431 | ring eyes open over 2 frames (9, then 22 high) | 46, 48 | jumps to **8.6 %** |
| 432-446 | hold, 15 frames | hold | settles to 3.7 % in 5 frames, then floats between 4 and 6 % |
| 447-449 | close over 3 frames (18, 7, 7 high) | the grin shrinks: 43, 40, 38 | rises again |
| 450 | **the new half-lid eyes open** (10, then 13 high) | still shrinking (36) | top: **9.8 %** |
| 451 | hold | **the small flat mouth is in (15 wide), one frame after the eyes** | |
| 451-456 | hold | hold | down in 5 frames: 9.8, 8.5, 6.6, 4.1, 2.3, 1.2 |
| 457-474 | hold | hold | sinks slowly, 4 % over 18 frames |

- **Going UP to a bigger face the mouth leads** (the grin is on screen 3 frames before the ring eyes). **Going DOWN
  to a flat face the eyes lead** and the mouth snaps small one frame after they open.
- **Both ways the head pops up 9 to 10 % on the frame the new eyes open,** and is back down 5 frames later. The
  same as the 12 % of section 1.
- Not sure: the head's size reads 10 % bigger by the end. He may lean toward the lens, or the tool did not take
  all of the slow push out.

## 8. A grin dies (MEASURED for the face, READ for the rest: Roller f160-207, `acting/roller_160.txt`; row r03)

The lens pushes in the whole time, so the tool's rise and size are the push, not the acting: only the face is used.

- 160-185: **the big grin does not change at all for 26 frames** (0.85 s). The push does the work.
- 186: lids and brows arrive on the old grin, in one frame. 188-189: the eyes are flat lines, 2 frames; the grin is
  still there, shrinking (60, 57, 55 wide).
- 190: half-lid eyes open. 191: the mouth is a short flat line (23 wide). **Eyes first, mouth last**, as in section 7.
- 192-207: the flat face holds. READ: a fly walks across his face from 195 on. A hold is kept alive by a small
  thing that moves, not by the face.

## 9. Caught (MEASURED: Drivers f1658-1688, `acting/drivers_1658.txt`; row r23, right after a hard cut)

- The hard cut is at 1657. READ off `strips/drivers_54.9`: the first frame after it still has his smug face; ring
  eyes are in on the next frame.
- 1659: the head jumps up 3.7 % **in one frame and stays there**. No settle.
- 1664: **eyes and mouth change on the same frame, with the eyes open**: the round eyes are squashed to low ovals
  (21 high to 12, then 10) and the mouth becomes a frown (14 wide to 25). No shut eyes in between.
- 1665-1688: **nothing moves for 24 frames.** The frame is the dashcam's own picture and it is locked. A frozen
  face is the caught man; it is the one place a dead-still hold is right.

## What section 7 to 9 add

- The order inside a change depends on the direction: mouth first into a bigger face, eyes first into a flat one.
- A long hold on one unchanged face is normal (26 frames in section 8) when the LENS is moving.
- A one-frame swap with open eyes exists, for fear tightening (section 9) and for a mouth alone (section 3).
- Measured now: 6 moments (sections 1, 3, 4, 7, 8, 9). Still not measured: a body reaction with small heads (the
  Samurai rant and fall asleep, the four soldiers dropping in Sniper): the tracker needs a head that is big in the frame.

## What this changes in our motions (`../characters/motions.py`)

| | the references | our pack today |
|---|---|---|
| order inside a face change | old eyes shut (3 f) -> new MOUTH in, eyes still shut (3 f) -> new eyes open | everything swaps on one frame after a 4-frame squeeze |
| the head in a change | rises 12 %, does not grow; down in 5 frames | dips 6 % first, then lands 14 % too BIG (`take_at`) |
| a hold | sinks a few %, a brow changes, a blink every second or so | breathing + head drift (close) |
| a blink | 2-3 frames shut | half, shut, shut, half (close) |

The first two rows are real differences. They are NOT fixed yet: the motion pack was approved by the user as it is
(2026-11-21), so changing `face_change` waits for their yes.
