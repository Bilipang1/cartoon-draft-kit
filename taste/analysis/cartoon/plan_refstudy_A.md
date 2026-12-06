# Ref study A: measured shot grammar (8 refs)

Refs: Mine Salting (61.1 s), Cart vs Army (66.9 s), Mirror Horse Race (64.1 s), Empty Lawn (50.9 s), Ancient Jar (64.9 s), Burglar Furniture (58.4 s), Spear vs Shield (45.1 s), Winning Tickets (63.3 s). All 1080x1920, 30 fps.
Method: 2 fps contact sheets for every ref, 10-15 fps strips of key seconds, frame-diff and histogram cut detection, phase-correlation pan speeds, faster-whisper word times (±0.1 s).
Images and word lists: `refs_A/` (`*_sheet1/2.jpg`, `*_strip_*.jpg`, `*_words.txt`, `*_metrics.json`).
"f" = frame at 30 fps of that ref. px/f is measured at 1080 px width.

## Headline numbers
| ref | hard cuts | cuts/s | colour-scene changes/s (hist) | new framings/s (by eye) | last word → end |
|---|---|---|---|---|---|
| Mine | 18 | 0.29 | 0.47 | ~0.6 | "up." ~61.0 → 61.1 (≈0.1-0.3 s) |
| Cart | 4 | 0.06 | 0.40 | ~0.6 | "misses." ~66.6 → 66.9 (≈0.3 s) |
| Mirror | 9 | 0.14 | 0.41 | ~0.55 | "anymore." ~63.8 → 64.1 (≈0.3 s) |
| Lawn | 32 | 0.63 | 0.37 | ~0.9 | "there." ~49.8 → 50.9 (≈1.1 s, the exception) |
| Jar | 10 | 0.15 | 0.42 | ~0.55 | "them." ~64.8 → 64.9 (≈0.1 s) |
| Burglar | 13 | 0.22 | 0.41 | ~0.6 | "price." ~58.3 → 58.4 (≈0.1 s) |
| Spear | 6 | 0.13 | 0.38 | ~0.5 | "war." ~44.9 → 45.1 (≈0.2 s) |
| Tickets | 4 | 0.06 | 0.32 | ~0.45 | "store." ~62.9 → 63.3 (≈0.4 s) |

Core finding: these films barely cut. Six of the eight have ≤0.22 hard cuts/s. Picture changes come from camera moves (whip-push, crane, fly-through), 5-10 f dissolves and wipes made by an object or the body. A new framing still lands about every 1.6-2 s, and a new event inside the frame lands every 0.5-1 s. Lawn (a different channel, low-poly look) is the only cut-heavy one.

---

## (a) "You see" / explanation sections that are not boring
1. **Spear 33.0-38.1 (blueprint, one setup, 5.1 s)**
   - 32.7-33.0: the room light dims. f990-999 (6 f): dissolve to a blue blueprint on the forge table, 3/4 top-down, slow push.
   - A glowing pen-dot draws each object as it is named: spear 33.8-34.3 (15 f), shield 35.3-35.9 (18 f).
   - Labels pop on the noun: "PIERCES ANYTHING" on "pierces" (34.1), "PIERCED BY NOTHING" slides in 35.9-36.1.
   - A red IMPOSSIBLE stamp slams in 3 f on "can't" (36.7).
   - On "exist" the sheet tears (37.2-37.4). The two halves part and the lens flies through the gap into forge light (37.5-38.0, 15 f). A 3 f white flash lands back in the story on "So" (38.1).
   - Rule shown: one picture, but a new graphic event every 0.5-0.6 s, timed to the key word. The exit is a push-through, never a plain cut.
2. **Mirror 45.4-51.0 (follow the information, one continuous ride)**
   - "You see, back then betting rooms didn't find out who won until the winner came clicking in over a wire".
   - Stops along the ride:
     - finish post (46.9)
     - 6 f whip-push to the judges' booth on "find out" (47.3-47.5); judge held 18 f
     - 6 f dissolve (48.1-48.3) to a street; the lens flies along the telegraph wire toward town (48.3-48.9)
     - flies through the betting-room door; the door frame wipes the lens in 3 f (48.9-49.0)
     - swings to a telegraph-key insert, clicking 49.5-50.5 (~30 f)
     - pans to the winners board (50.6-51.0)
   - Each clause = one stop of 0.6-1.0 s. The explanation is the path a thing travels.
3. **Jar 49.0-62.5 (cutaway + analogy at real scale)**
   - The camera is inside the jar, top-down and symmetric.
   - The pendulum swings on "pendulum" (50.0). The rod points at a dragon on "dragon" (51.3). Nudge at 53.0.
   - The camera rides the rod outward (53.0-55.5) and comes out inside the dragon's jaw. The jaw opens on "jaw open" (56.5) and the ball drops into the frog (57.5-58.0).
   - Analogy: a 4 f dissolve (58.4) to a far mountain. A landslide puff appears on "a nudge" (59.0-59.4). The lens pulls back over the whole landscape to the jar on "far away" (59.5-60.0), which is the return to the story.
   - On "earthquake" the ground cracks (61.4) and dissolves (~10 f) to a cross-section of the earth's layers (62.0-64.9).
4. **Tickets 31.7-42.5 (progressive annotation, 10 s, zero cuts)**
   - Extreme close-up of the card's number grid. Measured pan is 0 px/f: a pure slow push.
   - Numbers recolour as the VO names them: repeats light multicolour on "two or three times" (35.6-37.0); loners glow gold on "only show up once" (37.5-39.0).
   - A pencil enters and strikes through three loners on "line up in a row" (40.5-41.2). The card flips to a WINNER flash on "winner" (42.0).
   - A new state appears about every 1 s.
5. **Mine 9.1 / Burglar 51.0 ("You see" = jump in place or time)**
   - Mine: on "You see" the camera leaves the two-shot. Sheriff in the tunnel at 9.5, "it's called salting"; mine exterior at 11.0.
   - Burglar: on "You see" it jumps a year back to a house sale (49-50). The key is pushed into the lens on "kept one key" (53.5-54.5): the key object is shoved at camera.
- **Pattern across all five:**
  - Never hold a talking head for an explanation.
  - Show the mechanism as a physical object or a diagram that changes on every noun or verb.
  - The punch word gets a 3-6 f "slam" event (stamp, flash, colour change).
  - Leave by flying through something (tear, door, smoke) or by pulling back to the story.

## (b) Vehicles and moving or flying objects
- **Mirror 27.6-31.4 (racehorse, lens riding beside it)**
  - True side profile. Horse + jockey ≈45 % of frame width, mid-frame (y ≈ 55-65 %).
  - The horse is locked in frame and drifts <3 px/f. The grandstand behind slides 15-20 px/f (measured ~14 px/f, 30.1-31.4).
  - Lens at the horse's shoulder height. Over 30.4-31.4 the camera falls behind, so the horse shrinks to ~25 % and turns 3/4-rear: a "pull-away" exit.
- **Mirror 54.5-57.9 (climax sprint)**
  - Horse 9 starts in 3/4 front at ~60 % width. A dust burst at the hooves on "come" (55.1-55.3).
  - Whip-follow with heavy background motion blur (55.4-56.1). The horse turns away into depth, then a whip into side tracking (56.2).
  - Lens almost on the dirt. Horse fills ~75 % of width; background slides ~44 px/f (measured 56.3-57.9). Ends with a 9 f dissolve to the reaction room (57.9-58.2).
- **Mirror 43.5-46.8 (milk cart)**
  - 3/4 front, coming toward a nearly static lens: measured 0 px/f pan, ~2 px/f tilt.
  - Grows from ~25 % to ~60 % width over 3 s, then passes the lens on its right.
- **Mine 19.4-21.0 (car arrival)**
  - 3/4 front, low lens. Car about 55-60 % of width. It drives at the lens, then the character steps out and fills frame (21.0).
- **Mine 2.07-3.3 (carry the projectile)**
  - After the muzzle flash the camera follows the gold shot down the tunnel (a gold streak at the bottom centre) past the buddy, until it impacts the wall at 3.13.
- **Cart 55.0-57.5 (single rocket isolated)**
  - One rocket centred, upright, ~10 % of frame width. The camera cranes down along it (55.6-57.4) while the VO names parts: "tube of gunpowder", "strapped to an arrow".
- **Cart 60.4-63.6 (launch → sky)**
  - Whip-push past the firing cart (60.4-60.8). The lens whips up to the sky (61.0-61.5, ~15 f).
  - The volley reads as white smoke trails crossing ~60 % of the sky diagonally, bottom-left to top-right, held ~65 f (61.5-63.6) over the tiny target army.
- **Jar 30.0-31.5 (cart dragged up a hill)**
  - Side-profile silhouette against a sunset, slow push, about 1.5 s.

## (c) Explosions, destruction, impacts
- **Cart 50.9-54.9 (build-up)**
  - Fuse insert 50.9-52.1 (36 f): the spark races down the fuse; deck-level lens, slow push.
  - Split into a glowing fan on "splits" (52.1); the glow builds 52.2-53.7 (45 f).
  - Burst at 53.8: the camera pushes INTO the radiating flame lines (53.8-54.9, 33 f).
- **Cart 63.6-66.9 (big destruction)**
  - 9 f dissolve (63.6-63.9) to a high-angle wide of the army.
  - A line of small orange pops runs along the army (64.0-64.5, 15 f). A huge fireball fills the bottom 60 % of frame (64.6-65.3, 21 f).
  - The camera pulls back and rises (65.4-65.7). The character stands frontal in front of a mushroom cloud, held to the end (65.8-66.9, ~33 f).
  - No camera shake visible. The scale comes from the fireball filling frame, then the pull-back.
- **Jar 46.6-48.9 (far landmark destruction)**
  - The palace stands small in the far background; the cause (jar) and the character are in the foreground.
  - Collapse sequence: spire tilts (f1400-1404), dust puff (f1406), smoke column rises (f1408-1420, ~12 f).
  - The camera then rushes forward past the foreground (f1418-1426, 8 f) to rubble, a 2x-frame-height smoke column, flying debris and scattering birds. Hold ~26 f.
  - Exit: the smoke covers the frame (f1452-1466, 14 f) and dissolves into the next scene.
- **Mine 53.0-56.4 (dynamite)**
  - Lit stick thrown (53.0-53.1), hard cut to the floor insert: it rolls to rest (53.13-53.8, 20 f). Hard cut to the thrower's frontal reaction (53.8-54.6, 24 f): grin → wink → eyes go wide.
  - He runs AT the lens; his body fills frame for 2-3 f, a body wipe (54.67-54.73). Cut to the exterior: he runs out of the mine (54.8-55.0).
  - Fireball out of the entrance BEHIND him (f1652, 55.07). He is thrown forward and lands prone in ~8 f (55.1-55.4).
  - A dust cloud rolls in from the left (55.5-55.7) and fills the frame brown for ~10 f (55.73-56.0), then clears over ~12 f onto the reveal (56.0-56.4).
- **Cart 26.0 (slap impact)**: a red speed-arc trail on the hit word, then a wide.
- **Spear 10.8-11.2 (impact flash)**: a small white starburst ~12 f on the bridge, seen from the aerial.
- **Rules seen:**
  - Every blast has a 0.7-2 s build (fuse, glow, thrown object rolling).
  - The blast frame is a push in, or the object fills ≥60 % of frame.
  - Debris, smoke and dust become the transition.
  - A character reacts in the same frame in front of the blast, not in a separate cut.

## (d) Machines, buttons, operating something
- **Tickets 49.4-51.4 (phone)**
  - He lifts the receiver (49.4). Fast push to a keypad extreme close-up (49.6-50.0, ~12 f).
  - Buttons light green as they are "pressed" on "lottery" (49.9-50.1). No fingers are drawn: the button lights.
  - Match-dissolve from the round dotted earpiece to the operator's round headset cup (50.2-50.5, 9 f). Then pull back from the operator's extreme close-up to medium (50.5-51.4, 27 f).
- **Cart 48.5-53.0 (lighting the fuse)**: rips off the coat (48.6), lights the rope (49.7), two-shot, 8 f dissolve (50.73) to the fuse insert, then the effect chain above. Each verb = one visible change ("splits" → split).
- **Mine 0.0-3.3 (cause → effect hook)**
  - Wide in the spotlight (0-0.5), fast push to extreme close-up (0.5-0.9).
  - The camera slides past the body to the gun breech (0.9-1.1). The gold nugget drops in (1.0-1.5).
  - Rises along the barrel to his face, wink (1.5-1.9). Muzzle flash 1-2 f (2.0), cut to the projectile flight (2.07).
  - Four setups in 3.3 s, all joined by camera moves.
- **Mirror 49.5-50.5**: the telegraph key clicking in its own insert (~30 f), then a pan to the board it changes.
- **Jar 49.0-56.5**: a mechanism shown from inside with symmetric top-down framing. Each part is lit or moves on its noun.
- **Pattern:**
  - Insert ≥ 0.7 s, slow push, and the trigger frame lands on the action word.
  - Cause and effect are joined by a camera move or a shape-match dissolve, not a hard cut.
  - Stick-arm hands are never the subject: the object reacts (lights, clicks, glows).

## (e) Place-establishing and landmark reveals
- **Jar 14.0-17.5**: from the emperor at ~45 % of frame height, the camera cranes up and back in ~15 f (14.0-14.5) to reveal the huge army in the courtyard. Emperor now ~15 %. The landmark/crowd hold lasts ~2 s, then the camera descends back to him (16.5-17.5).
- **Spear 9.3-13.0**:
  - Crane up from bridge level to a top-down aerial over the river (9.3-10.0, 21 f), held 10.0-11.9.
  - 6 f dissolve to a top-down of the two army formations (12.0). Descent from top-down to ground level, landing in a character two-shot (12.5-13.0, ~15 f).
- **Spear 26.0-28.0**: a night wide of the blacksmith's house with the moon, 2 s and a slow push, before the interior.
- **Cart 2.5-3.5 / Burglar 0-1.5 / Jar 27-29.5**: a 1-2.5 s wide exterior (tower, house at night, city gate), then a push or dissolve to the character.
- **Mirror 13.0-15.0**: a lens-shaped transition (round glass) opens onto a high street view of the town; the camera flies forward, then rises.
- **Pattern:** a new place = a 1.5-3 s wide or high view where the landmark fills 40-70 % of the frame, always moving (crane or push). It enters by a 5-8 f dissolve or flies in, then descends or pushes to the character inside it. Never a static postcard.

## (f) Dialogue and reaction beats
- **Cart 9.5-13.5**: the speaker (general) is in front at medium close-up, facing the lens. The listener stands behind and to the side, turned to him. Hold 4 s with a slow push. The gag line lands at 12.0-12.5 on the speaker's face swap.
- **Mine 36.0-43.0**:
  - Single speaker centred, facing the lens, laughing (36.0-40.5); the listener stands small on the left.
  - Then a two-shot, side by side, both facing the lens, nodding "Completely insane" (41.0-43.0, a 2 s hold, the joke is the nod).
- **Mirror 11.0-12.5**: a bench two-shot, both near-frontal. The camera pushes until the speaker's face fills ~40 % of the width.
- **Burglar 18.0-21.5**: the officer at medium close-up talks to the lens with the dad small behind him. Slow push 3.5 s. He laughs at 21.3, then iris to the peephole.
- **Tickets 51.0-60.0**: a desk two-shot. The listener's face changes on the other's line: "impossible" 51.3, eye-roll.
- **Pattern:**
  - The speaker faces the lens (frontal to 3/4).
  - Holds of 1.5-4 s with a slow push of 0.1-0.3 %/f.
  - The reaction joke sits in a face swap on the punch word.
  - Shot/reverse-shot is basically unused. Over-the-shoulder shots are absent.

## (g) Emotion shown with the body
- **Shock**: Tickets 25.3-26.6, face at extreme close-up (~55 % of width). Grin → clenched-teeth shock (25.6) → sweat drop (26.2) → wide eyes (26.4).
- **Manic release**: Tickets 26.6-27.8. He flings a paper storm of tickets around himself; the camera pulls back from medium close-up to medium.
- **Panic / realisation**: Mine 54.2-54.7. Wink → eyes go wide in 2 f → he runs straight at the lens.
- **Panic run**: Jar 3.5-5.0. Sweat drop, then "run": the character leans and scurries out of frame.
- **Distress**: Mirror 37.5-42.5, the bookie. Sweat drop (38.5), crying (40.5), forced grin (41.5).
- **Dazed after an impact**: Mine 55.1-55.5. Lands face-down, then a dazed face in the dust.
- **Time passing / stillness**: Spear 41.0-43.0. Kings sweat with a bird nest on a helmet.
- **Season montage**: Lawn 43.9-46.6.
- **Camera support:**
  - Push to extreme close-up for a face swap.
  - A pull-back when the body erupts.
  - The character runs at the lens to cover the cut.
  - No Dutch tilts. No shake seen.

## (h) Payoff and final shot timing
- **Cart**: final picture 65.4-66.9 (1.5 s). Character frontal, centred, arms crossed, smug, in front of the mushroom cloud, slow pull-back. Video ends ≈0.3 s after "misses."
- **Mine**: reveal of the gold vein 56.0-56.4, held to the end with a pull-back. "10 FT" is chalked on the floor (60.5); end ≈0.1-0.3 s after "up."
- **Mirror**: wide of the betting room 58.2-64.1. The board spells NINE (61.9) and money rains on the hero (62.0-64.0); end ≈0.3 s after.
- **Spear**: sign flips "YEARS AT WAR 100" → "DAYS OF PEACE 001" (43.5-44.3), held to 45.1.
- **Burglar**: the burglar sits on "his" couch with the cat and a SOLD sign (57.0-58.4).
- **Jar**: earth cross-section (62.0-64.9).
- **Rule:**
  - The last picture runs 1.5-3 s and starts with or just before the last line.
  - Tail after the last word is 0.1-0.4 s (3-12 f). Only Lawn holds 1.1 s.
  - The final frame is a readable gag image (character + consequence in one frame) with a slow pull-back. No outro.

## (i) Transitions, with frame counts
- **Plain dissolve, 5-10 f (most common)**: Cart 50.73 (8 f), 58.6 (6 f), 63.6 (9 f), 43.4 / 45.2 / 46.9 (5-6 f each); Jar 13.47 (6 f); Spear 33.0 (6 f), 12.0 (6 f); Mirror 48.1 (6 f), 57.9 (9 f); Tickets 27.8 (10 f).
- **Step-dissolve approach** ("closer and closer"), Cart 43.4-48.4: three dissolves, each 5-6 f, each landing closer (aerial → grass level → faces). About 1.3-1.7 s per step, with a push inside each step.
- **Smoke / dust cover, 10-14 f full plus clearing**: Mine 55.5-56.4; Jar 48.4-48.9.
- **Iris POV (binoculars)**, Mirror 18.23-20.4:
  - The circle grows from the viewer's eye position to the full width of the frame in 4-6 f, on a dark plum matte (not black).
  - POV hold 14-19 f; iris-out 4 f back to his face. Done twice: 18.23-19.10 and 19.77-20.37.
  - The horse crosses the circle from left to right.
- **Peephole (fisheye vignette)**, Burglar 21.8-23.5: dissolve-in 9 f, hold ~35 f, dissolve-out 10 f.
- **Shape-match dissolve**: Tickets 50.2-50.5 (earpiece → headset, 9 f); Jar 58.4 (jar edge → mountain, 4 f).
- **Body / foreground wipe**: Mine 54.67-54.8 (the character runs into the lens, 2-3 f); Mine 0.9-1.1 (the camera slides past the torso); Mirror 48.9-49.0 (door frame, 3 f).
- **Push-through**: Spear 37.5-38.1 (through the tear, 15 f + 3 f white); Cart 53.8-54.9 (into the flames).
- **Whip-push on a word**: Mirror 47.3-47.5 (6 f); Cart 60.4-60.8; Mirror 55.4-56.1 (whip-follow with blur).
- **Crane reveal / descent**: Jar 14.0-14.5 (15 f up), 16.5-17.5 (down); Spear 9.3-10.0 (21 f up), 12.5-13.0 (15 f down); Cart 61.0-61.5 (whip up to the sky); Cart 65.4-65.7 (pull-back reveal).
- **Object carried across the change**: Mine 2.0-3.3 (the gold shot from gun to wall); Cart 60.5-61.5 (the rockets from cart to sky); Mirror 48.3-49.5 (the wire into the room).
- **Hard cuts, used for action stabs and montage**:
  - Lawn's season montage: 8-10 f per cut (43.93, 44.2, 44.6, 44.93, 45.2, 45.47 …), about 3.5 cuts/s for 2.7 s.
  - Mine 53.13 and 53.8: inserts of 20 f and 24 f.
- **Flash frames**: Mine 2.0 (muzzle flash, 1-2 f, white-yellow); Spear 38.0-38.1 (white, 3 f).
- **Pace**:
  - About 0.6 new framings/s overall (one every ~1.7 s).
  - A big colour/scene change every ~2.4 s (hist method, 0.32-0.47/s).
  - The longest continuous take is 7-10 s, and only when the camera keeps travelling (Cart 0-43 s is one camera path with dissolves; Tickets 31.7-42.5).

## (j) Camera height, angle, subject size, motion
- **Height mix (eyeballed from all 2 fps sheets)**:
  - Lens at eye or chest height and nearly level: ~70 % of runtime.
  - Low or ground lens (deck, floor or grass level; horse race; fuse; dynamite on the floor): ~12 %.
  - High or aerial (≥30° down; spear river, cart army, jar balcony/army, tickets apartment, burglar bed, top-down): ~12 %.
  - Macro inserts (card grid, keypad, fuse, blueprint): 6-15 % depending on the ref.
- **Subject size**:
  - Single speaker: face width 35-45 % of the frame (medium close-up), head top at 15-25 % from the top.
  - Full-body character: 55-75 % of frame height.
  - Two-shots: both full or 3/4 body at ~50-60 % height.
  - Face extreme close-up for emotion: 55 % of the width.
  - Crowds and armies: characters at 5-10 % height.
- **Motion during holds**: nothing is static.
  - Slow push about 0.1-0.3 %/f (Tickets grid: 0 px/f pan, pure push).
  - Slow orbit or drift 5-7 px/f lateral (measured: Jar 8.0-12.3 ≈ 6.5 px/f; Burglar room 44.4-48.0 ≈ 5 px/f).
  - Tracking backgrounds 14-44 px/f (horse).
  - No visible hand-held shake, no screen shake on blasts.

---

## Our film, scene by scene: ref moments to borrow the GRAMMAR of (not their characters or shots)
1. **131-262, bombers flattening cities day and night**
   - Cart 43.4-48.4 step-dissolve approach: 3 steps of 5-6 f dissolve, each ~1.4 s with a push inside. Use it for the bombers coming in.
   - Cart 61.5-63.6: the sky owned by streaks for ~2 s over a tiny target.
   - Jar 46.6-48.9: a landmark small in the background collapses in ~12 f, then an 8 f rush to rubble + smoke column, then a smoke-cover exit into the next scene.
   - Lawn 43.9-46.6: 8-10 f hard-cut montage. "Day and night" = alternate the light on the same framing.
2. **260-388, command centre, button, two rockets, one bursts, one hits a farm**
   - Tickets 49.4-50.5: push to an extreme close-up of the control; the button lights on the word. Then a shape-match dissolve (round button → round rocket nozzle or exhaust).
   - Cart 49.7-53.7: the effect fires exactly on its verb; a 0.7-2 s build before the burst.
   - Mine 2.0-3.3: a 1-2 f flash, then carry the projectile across the cut.
   - Jar 46.6-47.3: the "miss" happens small and far behind a foreground character (the farmer); the camera rushes to it after.
3. **388-520, angry walk to the rockets + firecracker-in-backside gag on "steer them into Churchill"**
   - Tickets 25.3-27.8: face extreme close-up with a 3-step face swap in 1.1 s, then the body erupts and the camera pulls back.
   - Mine 53.0-54.8: object insert 20 f → reaction face 24 f → he runs at the lens (2-3 f body wipe) → blast behind him.
4. **520-676, Big Ben aerial, generals run to Churchill on the roof**
   - Jar 14.0-17.5: crane up and back from a character to the landmark in ~15 f, hold ~2 s, descend.
   - Spear 9.3-13.0: rise to top-down, 6 f dissolve, descend into the characters (15 f).
   - Mine 54.67: running at the lens = the cut.
5. **676-821, Churchill on the roof with binoculars, "relax, they always miss"**
   - Cart 9.5-13.5: speaker frontal at medium close-up, listener behind turned to him, 4 s hold with slow push, gag on the face swap.
   - Mine 41.0-43.0: a 2 s side-by-side nod hold as the joke.
   - Mirror 11.0-12.5: push the speaker to 40 % width on the punch.
6. **821-1009, binocular POV: mask on, climb to a dot, arms go floppy**
   - Mirror 18.23-20.4 exact grammar: iris grows from the eye position in 4-6 f, POV hold 14-19 f, iris-out 4 f to the face reaction (~20 f), repeat. Dark plum matte, circle = full width.
   - Burglar 21.8-23.5: alternative fisheye vignette (9 f in, 35 f hold, 10 f out).
   - Cart 55.6-57.5: a single rocket isolated, centred, camera travelling along it.
   - Cart 61.0-61.5: whip up to the sky.
7. **1009-1276, explanation: thin air, mask can't push oxygen into his lungs**
   - Spear 33.0-38.1 diagram grammar: dim + 6 f dissolve into a diagram object, a draw-on event per noun every 0.5-0.6 s, a 3 f slam on the key negative word ("can't"), exit by flying through the diagram.
   - Mirror 45.4-51.0 journey grammar: follow the substance (air → mask → lungs) as one continuous ride, a stop per clause of 0.6-1.0 s.
   - Jar 58.4-60.0 analogy grammar: dissolve to a scale image, the event on the verb, pull back to the story.
   - Tickets 35.6-41.2: recolour or annotate the thing as each word names it.
   - Keep Churchill's line over moving pictures; return to the story by a push-through, not a cut.
8. **1276-1473, blackout, screaming dive, air heat, rockets blow up**
   - Cart 50.9-54.9: 36 f build, 45 f glow build, push INTO the burst for 33 f.
   - Mine 55.07-55.4: fireball behind the character, who is thrown in ~8 f.
   - Jar 48.4-48.9 / Mine 55.5-56.4: smoke or dust covers the frame for 10-14 f as the transition out.
9. **1473-1668, cartwheels out of the fireball, ass on fire, face first into a cabbage farm (ending)**
   - Mine 55.1-55.5: thrown and lands prone in ~8 f, then a dazed face.
   - Cart 63.6-66.9 ending: 9 f dissolve to a high wide, a line of small pops, the big event fills the bottom 60 %, a pull-back to one readable gag frame.
   - Final picture 1.5-3 s; end 3-12 f after the last word "London" (frame ~1668 + 3-12).
   - Mine 56.0-61.1: slow pull-back on the final reveal.

Limits: pan speeds come from phase correlation and are approximate where backgrounds repeat (grandstand). The height mix is eyeballed from contact sheets, not measured per frame. Word times are from whisper-small (±0.1 s).
