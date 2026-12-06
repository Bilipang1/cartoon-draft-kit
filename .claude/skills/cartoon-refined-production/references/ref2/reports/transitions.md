# Transitions, hooks and staging: 17 references vs our Churchill v5 (30 fps, 1080 wide)

Study 2026-11-02/03. Scratch and sheets: `ref2/transitions/` (`scan.py`, `strips.py`, `fine.py`, `data/`, `strips/`,
`hooks_*.jpg`, `staging_sample.jpg`, `ours/`). Method: per-frame scan of all 17 (colour-histogram jump, frame diff,
phase-correlation pan, sharpness) gave 338 candidates, classified on 47 strip sheets of ~16 frames. Sheets skipped
(06 2/6, 07/08/14 2/3, 09/10/12/13/15/16 first only) were classed by rule (1-frame jump = hard cut, multi = dissolve), ±2.

**Channels.** 02-05 and 07-17 share one bean-head design and a dissolve-led edit; 12, 16, 17 have flatter 2D backdrops.
01 (detailed 3D pilot) and 06 (low-poly) are outliers and cut-led.

## 1. Scene changes (224)

| Type | n | Length | Camera | Blur | Join point |
|---|---|---|---|---|---|
| Dissolve (linear) | 136 (61 %) | median 8 f (p25 5, p75 12) | usually rides a slow push | none | n/a |
| Hard cut | 54 | 1 f | — | — | 39 in 06 alone (seasons montage every 8-11 f, 06 f1318-1397) |
| Fly-through (lens ring, window, door, hole, past a body) | 19 | 4-15 f | push 20-90 px/f | sharpness 0.25-0.6 for 3-6 f | ring at 50 % W, 40-55 % H |
| Zoom-through into an eye or prop | 5 | 12-15 f | push into pupil, 4-6 f black, iris opens | — | eye at 45-55 % W |
| Object-follow | 5 | 31-42 f | 4 f to peak, 100-154 px/f, ease-out 10-12 f | sharpness 0.5-0.7 | object at 35-60 % W, 45-60 % H |
| Whip pan (incl. "sky whip") | 3 | 15-31 f | 4 f to ~300 px/f core | sharpness < 0.3 for 9 f | — |
| Other (smoke wipe, light flash, shape match, fly-over, pull back into photo) | 7 | 8-50 f | | | |

Citations: dissolve 03 f157-163, 07 f224-228, 12 f106-111. Fly-through 04 f383-398 (spyglass), 04 f548-551 (binocular
iris 4 f), 11 f1173-1188 (window), 14 f795-810 (past the captain's face). Zoom-through 01 f1402-1417, 17 f851-863.
Whip 07 f154-172 (6→336 px/f in 4 f, ~9 f blurred, 8 f settle); 01 f418-452 whips up to sky in 4 f (312 px/f), holds
empty sky 26 f, whips down in 3 f. Smoke wipe 05 f541-549, f1791-1801 (cloud fills 6 f, clears through puff-shaped
holes in 3-5 f). Light flash 05 f905-915 (glow 4 f then 4 f dissolve, no pure-white frames). Shape match 07 f610-617.

Per video (H hard, D dissolve, F fly/zoom-through, O object-follow, W whip, X other):
01 20 H9 D6 F3 W2 · 02 8 H2 D6 · 03 12 D11 X1 · 04 17 D10 F7 · 05 10 D3 F2 O2 X3 · 06 39 H39 · 07 17 H1 D13 F1 W1 X1 ·
08 12 D10 F2 · 09 7 D7 · 10 9 D9 · 11 11 D10 F1 · 12 9 H1 D8 · 13 13 D11 F1 X1 · 14 14 H2 D9 O2 F1 · 15 8 D7 O1 ·
16 10 D9 X1 · 17 8 D7 F1.
Set average 13.6 changes/min. Ours: 16 boundaries in 56 s (17/min): 10 hard cuts, 1 white flash, 2 foreground wipes,
1 whip, 1 sky tilt, 1 iris, **0 dissolves, 0 object-follows**.

## 2. Object-follows frame by frame
- **05 f47-78 cannonball:** f51-54 muzzle flash + smoke; f55 cut to behind the ball (50 % W, 52 % H); f55-66 tracks at
  47-89 px/f, ball shrinks, ship grows; f67 hard cut to ball in the hull; f70-74 hull bursts, push through the hole
  (sharpness 0.25); f78 settled.
- **05 f118-160 tossed mug:** f120→124 tilt up 0→154 px/f; f124-135 ease to 0 at the apex, mug ~50 % W; f135-145 tilt
  down accelerating to ~84 px/f; f145-152 ~75 px/f; f152-160 ease out onto the ship at sea. 42 f total.
- **15 f17-45 bullet:** f21 muzzle flash on "gun"; f24-26 2 f mix to behind the bullet; f26-33 ride 27-43 px/f, bullet
  35-55 % W, 50-60 % H; f34 one 334 px/f swing; f37-44 ride ~40 px/f; f45 bullet exits, reveals the cowboy.
- **14 f556-589 oil pour:** f558-566 tilt down the stream 73-110 px/f; f563-571 dissolve, stream held ~45 % W; f567-577
  re-accelerate 4→53 px/f; f577-589 ease out to the sea.

## 3. Hooks (f0-90)
- Voice starts f1-4 in all 17. Camera already moving in f0-10 in 8/17 (6-80 px/f).
- Setups before 3 s: median 2 (eight have 1, two have 4).
- Impact/flash in 6/17, landing 0 to −3 f from its word (01 muzzle flash f5 on "deadliest"@5, cuts at f16/43/81 on word
  onsets; 05 burst f70 on "actually"@70; 07 push f22 on "bronze"@25).
- Top 5: **05** (4 setups, moving from f0, flash f51, object-follow, impact on the word); **01** (4 setups, flash f5,
  explosion f60 on "rule"@63); **15** (flash f21, bullet ride from f25, 334 px/f whip f34); **14** (object-follow inside
  3 s, tilt down the pour at 97 px/f, ship reveal f69); **07** (20 f still, push past the man into the dragon at
  88 px/f, 241 px/f whip f65). Weakest (02, 06, 09, 16): one setup, dead-still camera, no impact.

## 4. Staging (85 frames sampled at 10/30/50/70/90 %)
Wide 38 % (head ≈4 % of frame height, 2-6) · Medium 40 % (≈10 %, 7-14) · Close 12 % (≈22 %, 15-45) · Prop insert 13 %.
Following a subject is rare (5 object-follows + ~4 tracking runs, 04 horse f1664, 13 train); otherwise hold + push-in,
consistent with motion.md §2.1. Foreground passing the lens ~13 times in 17 videos (~once per 75 s) for 4-6 f
(07 f22, 13 f112, 14 f798). Disagreement with motion.md: whip cores peak ~300 px/f for 1-2 f (motion.md's 45-93 px/f
is smoothed).

## 5. Our 16 Churchill boundaries
| f | Now | Replace with |
|---|---|---|
| 70, 126, 1004, 1054 | hard cut within one place | keep (01 grammar); land 0 to −1 f before the word |
| 164 | 2 f pure white | glow flare 4 f then dissolve 4 f (05 f905) |
| 291, 1460 | coat / flag wipe | keep |
| 395 | hard cut | crane rise from boots into the orbit (13 f108), or 8 f dissolve |
| 530 | hard cut (face → rifle) | whip along his eyeline (07 f154) |
| 587 | hard cut | running soldier crosses the lens and hides the cut |
| 692 | hard cut (time jump) | object-follow: sword raise carries tilt up and over onto the sandbags (05 f118 curve) |
| 839 | hard cut onto an arrow already flying | end shot 14 on the bow release, ride the arrow (15 f21) |
| 908 | whip | keep; ramp 4 f, ~9 f blur |
| 1176 | sky tilt | something drops in from the sky (01 f875-890) |
| 1297 | flat dark frames then hard cut | smoke wipe (05 f541) |
| 1329 | iris | keep |

## Recipe (story.ts)
1. `XFADE` 8 f on shots whose change has no carrier (`layersAt` already blends linearly).
2. Object-follow: shot 14 key at f676 tilting up with the sword — 4 f glide to ~150 px/f, 11 f ease to apex, 10 f fall,
   12 f ease-out into shot 14 (deletes cut 692). Shot 16: start the arrow at the bow, keep its tip at x 0.35-0.55,
   y 0.50-0.55, camera 27-43 px/f.
3. Whip at 530: copy `whipAt` (90 px blur at 1080) to f522-538.
4. Smoke wipe at 1297: replace f1291-1296 with puff holes opening from the centre over 4 f.
5. `FLASH_AT` 164 → 4 f glow peak (never full white) + 8 f XFADE.

## Top 5 by impact
1. Dissolves back (61 % of the reference; ours 0). 2. Object-follows at 692 and 839. 3. Smoke wipe at 1297.
4. Whip at 530. 5. Flash at 164 → glow + dissolve.

## Limits
Word-timing claims only for 01-11 (12-17 not yet transcribed when this ran). Ours measured from the render only.
Skipped-sheet counts ±2. Head heights are eyeball estimates from 108x192 tiles.
