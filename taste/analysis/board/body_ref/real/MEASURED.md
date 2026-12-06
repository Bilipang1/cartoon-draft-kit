# What the real-life clips measured (2026-12-04, user "Measure now"; kit.py numbers cite this file)
Method: `measure/frames.py` = frames with a labelled pixel grid; hip joint, knee, shoulder read by eye on the grid (no pose
model installed): about +-10 px = +-3 deg. Body fold = the torso line (hip -> shoulder) from upright toward the way he faces.
Speeds: px -> m by his height (stepup_stepdown: 375 px = ~1.78 m, 0.0047 m/px; box ~0.55 m = 115 px).

## Step UP onto a 0.55 m box (stepup_stepdown.mp4, side, 29.97 fps)
| f | phase | thigh swing (lead) | body fold | hips (x fwd px, y up px) |
|---|---|---|---|---|
| 124 | standing | ~0 | 5 (his stance) | - |
| 132 | knee up, foot in the AIR | 110 | 5 | - |
| 140 | foot lands on the box | 108 | 9 | 970, 390 |
| 144 | weight going on | 105 | 12 | 955, 370 |
| 148 | loaded, hips forward | 105 | 16 | 950, 375 |
| 152 | loaded, hips forward | 102 | 18 | 925, 370 |
| 156 | drive up, trail foot leaves | 77 | 23 | 920, 350 |
| 160 | drive up | 47 | 20 | 910, 325 |
| 164 | drive up, ~1.25 m/s | 29 | 18 | 885, 290 |
| 168 | trail leg comes up | ~15 | 10 | 860, 270 |
| 172 | standing on top | ~0 | 6 | 855, 255 |
Order: knee lifts with the body UPRIGHT (12 f) -> foot plants -> hips go FORWARD 0.14 m with no rise (8 f) -> hips rise
0.55 m and forward 0.33 m (20 f), the fold peaks mid-drive -> upright on top. Whole step ~46 f = 1.5 s.

## Step DOWN backward off it (same clip)
| f | body fold | note |
|---|---|---|
| 206 | -4 | standing on the box |
| 214 | 5.5 | trail foot reaching back |
| 218 | 14.5 | lowering ~0.6 m/s |
| 222 | 18 | |
| 226 | 22.5 | just before the back foot lands (~f228) |
| 230 | 17 | on the floor |
Lowering ~18 f = 0.6 s; the body leans FORWARD over the box foot as a counterweight.

## Sit down / stand up (stand_to_sit.mp4, Endless Reference, side half of the split screen, 60 fps)
Sit: fold 48 (f66), 58 (f76), 63 (f86: thigh ~85, hips going back and down), 42 (f96), 23 (f106), 8 seated (f116) =
about 1 s from the first bend to seated. Stand: 34 (f146), 53 (f156), 63 at seat-off (f166), 55 (f176), 45 (f186).

## Sideways tilt over the standing leg (stepup_over.mp4, back / 3/4-back view, 30 fps)
f102-132: the body stays within ~5 deg of upright sideways while a thigh is lifted ~105; the pelvis slides over the
standing foot instead (rough: the view is oblique).

## Not measured (no clip): walk start/stop (ACC_K stays provisional), a climb onto a waist-high ledge with the hands,
a jump + landing. Squash/stretch is the LOOK (the style ref), not real-life mechanics.
