# Acting and secondary motion at 30 fps: 17 references vs Churchill v5

Study 2026-11-03. Seek-accurate full-res crops (checked against frame-number selection on 15), eye-ring/pupil centroid
tracking (`acting/tilt.py`, `pupil.py`), timings vs `words/NN.json`. Scratch: `ref2/acting/`.
Channels: no acting-timing difference. 3D model props/heads 01, 02, 04, 09, 11, 15; flatter 2D 12, 16, 17 (and 03).
Lead spot-check 2026-11-03: 04 f737-752 hat rigid through a head turn; 15 f372-379 blink 3 f, no lid overshoot. Confirmed.

## 0. Rate
All on ones: duplicate consecutive frames 0.1-3.2 % in all 17. No squash/stretch (eye width 113-115 px through 03's
head bobs). Agrees with motion.md.

## 1. Gestures
| Gesture | Anticipation | Action | Overshoot / settle | Hold |
|---|---|---|---|---|
| Grab gun 15 f413-419 | arm back 3 f (413-415) | reach 1 f (416), contact 417, gold smear arc 3 f (417-419) | none | camera takes over |
| Arms drop 15 f1042-1047 | none | 6 f ease | none | held at hips |
| Arm pulled back 12 f526-529 | none | 4 f | none | held |
| Laugh/accent bob 03 f723-736 | none | head up 16 px in 1 f, peak 22 px (~7 % head h), 3.4° roll | eases back 4 f; repeats every 9-10 f | none |
| Startle take 12 f526-538 | none | head 50 px in 3 f, ease-out | overshoot 11 px (22 %), settle 7 f | held |
| Head roll 12 f541-549 | none | 6.4° over 7 f, ease in-out | none | held |
| Fall 15 f506-520 | none | body tips ~70° in ~13 f, accelerating | dust slide 5 f | none |
| Bend + place jar 16 f220-227 | none | 7 f | none | none |
Bobs peak 2-4 f before the stressed word (03 "would"@728 peak f725; "do"@735 peak f734).

## 2. Eyes
- **Blink** 3 f (half, shut, half), no lid overshoot: 12 f517-519, 15 f374-376, f399-401. Hiding an expression swap:
  4 f (half, shut, shut, half of the new face): 12 f522-525, 17 f89-92, 15 f1034-1037. Brows still in plain blinks;
  switch on the shut frame of a swap. Shut = a line.
- **Gaps**: 25 f (15 cowboy); holds of 36-61 f with no blink (11 f1436-1474; 04 listener f750-811). One 5 f "sleepy"
  blink: 01 pilot f402-406.
- **Darts**: 1-frame snaps ~22 % of eye width (04 cap man f1838→1839). No 3 f saccade, no overshoot.
- **Gaze in holds**: pupils fixed for the whole shot (01 f412-431, 12 f526-549, 04 listener 61 f). Listeners keep
  looking at the speaker. Gaze changes only on a beat, with a head turn, usually hidden in a blink (09 f1872-1876,
  03 f751-753).

## 3. Face
- Swap vs word onset: median −1 f (−1: 15 grab, 15 stares, 04 "Hey", 04 "it", 01 "laughs"; 0: 01 "look", 15 "face";
  −2: 12; +2: 09).
- Mouth swaps instant; may in-between (15 tongue retracts over 4 f, f1036-1039). Non-talkers: small fixed mouth.
- Sweat drop pops in 1 f, slides 20-30 px over 4-5 f, holds (15 f1049-1052, 09 f1884-1889). Fear adds stress marks and
  flying drops (15 f490).

## 4. Secondary motion
- **Hats rigid on the head** through turns and tilts (04 f739-752, 15 f410-429).
- Hats come loose only on impact: 15 f505-506 hat leaves in 1 f, rises ~5 f, floats down ~28 f while the body falls in 13 f.
- Mouth props follow the jaw every frame (15 straw f362-409).
- Dropped prop: 04 toothpick droops horizontal→vertical in 2 f, no bounce (f1847-1849).

## 5. Idle
Nothing moves in a hold except motivated motion: fear tremble head ±2-3 px alternating every frame (15 f483-500);
nervous hand ±8 px, period ~16 f (15 f1080-1100).

## 6. Crowds
Background crowds frozen, no blinks: 09 (~15 people) f1870-1899, 04 grandstand + ~25 at the rail, 02 army cards (shield
glints only). Foreground groups react staggered 2-5 f: 04 f1836-1868 (5 people) swaps at f1838, 1840, 1843-44, 1847;
mouths close f1865-1868.

## 7. Props (drawn large)
Spear 1.4 × body height (02 f400) · shield 0.35 × body h · gun 0.22 × body h (15 f490) · check ~0.55 × body width
(03 f720) · **our sword ~0.5 × body h** (f45). Recoil and swing arcs not covered (15 draw cuts to an insert).

## 8. Turns
3D heads: face slides round the head 2-3 f each way (04 f739-748). 2D: turn hidden in a 3 f blink (09 f1873-1876).

## 9. 2D vs 3D
2D (16) has more full-body poses (bending, carrying). 3D (15, 04) adds model props, smear trails, effect rings
(15 f417-419, f435-441). Blink, swap and hold rules identical.

## 10. Ours (cast.ts, render stepped)
Blinks 6 f (f135-141), shut drawn as arcs, brow and nod move with the blink. `gazeAt` gives every figure incl. extras an
idle saccade every 22-82 f, eased ~4 f with overshoot. `spring(K_TILT)` overshoots; hat over-swings 1.6×. Shock at f1270
is an eye swap only, no body take.

## Recipe (cast.ts / toon.ts)
1. Blinks: `LID=[0.5,1,0.5]`, `BROW=NOD=[0,0,0]` for plain blinks; blinks in `JACK_SWAPS` `[0.5,1,1,0.5]` with the new
   expression on frame 3; gap `s += Math.round(25 + 50*hh(...))`; `toon.ts eye()` draws lid ≥ 0.9 as a straight line.
2. Gaze: hard step `(f>=s?1:0)` instead of `stepR(f-s,0.55,0.75)`; `gazeAt` principals only, interval `45 + 75*hh` f;
   `K_LOOK`/`K_DOWN` `spring(...,5,0)`; keep amplitude `look*5u` (~25 % eye width).
3. Head: `K_TILT` 7 f smoothstep, no overshoot. Accent channel `headY = -0.07*headH`, snap up 1 f, ease back 4 f, peak
   2 f before stressed words (JACK_ACT 6th field). Shock take: 3 f ease-out jolt ~5 % frame width, 22 % overshoot,
   7 f settle.
4. Hat: delete the `1.6*(spring(K_TILT,f-3,...)-tilt)` term; on the blast `hop(f,148,42,9)` → 5 f rise, ~28 f float down.
5. Timing: `b[0]-2` → `b[0]-1`; group reactions staggered `2 + 3*hh(i)` f; extras get no blinks or gaze.

## Top 5
1. 3 f blinks, no lid overshoot or brow dip. 2. 1-frame darts only on beats; extras frozen. 3. Accent head bobs + body
take on shock beats. 4. Rigid hats; hat flies only on impact with a slow float down. 5. Group reactions staggered 2-5 f.

**User decision 2026-11-03: keep blink and hat follow-through.** Recipe items 1 (lid/brow shape only; gaps and the
straight shut line still apply) and 4 (hat term) are overridden.

**Conflicts with the user's saved preference** (from an earlier single-reference study on Churchill, 2026-11-02):
"blinks with follow-through" and "hat flops 3 f after the eyes shut". These 17 show neither. Ask the user before
removing the follow-through code.

Not covered: recoil and swing arcs; blink gaps on 10 of 17 videos.
