# Ref study B: measured shot grammar (7 refs)

Refs: Pirate = Levels of Pirate Cannonballs (63.6 s), Pink = The Pink Prison Cell Experiment (65.3 s), Button = The Town Built Around a Button (65.6 s), Window = The Window That Breaks Japan's Gambling Law (45.1 s), Coaster = This Shape Saved Roller Coasters (63.2 s), Bell = What the Grave Bell Really Meant (59.6 s), Drivers = Why Drivers Started Filming The Road (62.3 s). All 1080x1920, 30 fps.
Method: 2 fps contact sheets for every ref, 10-30 fps strips of the key seconds, a per-frame difference curve (hard cuts vs soft moves), faster-whisper word times. Files in `refs_B/` (`*_2fps_NN.jpg`, `*_<start>-<end>_<fps>fps.jpg`, `*_words.txt`, `*_diff.npy`). Times are seconds, `f` = frame at 30 fps.
Estimates (not frame-measured) are marked "~".

## Global numbers first

- **Hard cuts are rare.** The scene detector (threshold 0.25) found 0 cuts in Button, Window and Bell, 1 in Coaster, 2 in Pirate and Pink, 7 in Drivers. Most picture changes are dissolves (6-14 f), smoke or iris wipes (6-8 f), whips (whole move 25-30 f) or a continuous camera move that ends in a new place.
- **Shot count:** 20-28 shots per 60 s. Pirate ~28 (2.3 s average), Coaster ~22 (2.9 s), Bell, Pink, Button and Drivers ~20-22 (2.8-3.2 s), Window ~14 in 45 s (3.2 s). That is **0.33-0.45 picture changes per second**, but the camera never stops. The per-second mean frame difference stays above 1.0 in about 95 % of seconds. The only near-static seconds are punchline holds (Pirate 33-37 s, Window 32-36 s).
- **Ending:** the last spoken word ends 0.1-0.6 s before the file ends. Pirate "shot." ends ~63.3, file ends 63.55. Coaster "circle." ends 62.9 / 63.2. Drivers "invented." ends 61.9 / 62.3. Pink "opposite." ends 64.94 / 65.29. Bell "hers." ends 59.2 / 59.56. Button "here." ends 65.24 / 65.57. Window ends 45.02 / 45.09. **Hold after the last word: 2-18 f, typically ~10 f.** The payoff shot itself starts 2.3-7.8 s before the end.
- **Captions:** 1-2 words, white with a dark outline, centred, ~65-70 % down the frame, changing on every word.

---

## (a) "You see," and explanation sections that are not boring

None of the refs ever shows a narrator, a diagram on a blank background or a static board. Every explanation clause gets **a new picture in the same world**, usually one of these four devices.

1. **Analogy object acted out for real, then back to the real object** (Coaster 41.08-57.5).
   - "You see, a car can creep around a hairpin turn at 5" (41.5-44.3): a real cartoon car on a real mountain road, frontal low 3/4. The car fills ~45 % of the width.
   - "but take it at 60" (44.27-44.40): a 4-6 f dissolve to a rear chase cam.
   - "and it flips" (45.0-45.6): dust burst at f1350, the car rolls and leaves the ground at f1356-1364, and the camera keeps it centred at ~25 % width.
   - "A cart is fastest at the bottom of a loop" (46.0-46.33): a 10 f dissolve to a wide of the loop. The loop grows from 15 % to 45 % of the width over 3 s (push-in). A **glowing orange trace runs along the exact track section** being talked about (49.5-52.3).
   - **Return to story** (52.4-57.5): the camera rides beside the cart through the loop, and the glow stays painted on the track ("hairpin up top" 55.0-56.0). The explanation is replayed on the story object, so there is no separate "back to story" cut.
   - Clause rhythm: 2.8 s, 1.2 s, 0.6 s, 4.5 s, 5 s.
2. **Cutaway / cross-section of the hidden thing** (Bell 3.16-10.0).
   - "You see, people were so scared..." (3.2-4.3): a slice through the earth with the grave bell post on top and the coffin below.
   - "graves came with a little bell on top" (4.5-8.0): a row of cutaway graves in one wide, then a push in to one.
   - "tied by a string to the body's finger" (8.0-10.0): a closer cutaway that follows the string down to the finger. The corpse smiles.
   - Back to story: an 11 f dissolve plus boom-up (f299-310) to the bell post in snow on "Except".
   - Pirate 27.0-31.9 does the same inside the cannon bore: a top-down look into the barrel at the "soaking wet plug" (27.0-28.0), then the **gunpowder bag gets a face** (28.0-30.4: smug, then worried with a sweat drop, then relieved). Then a cutaway of the glowing ball inside the hull planks (30.5-31.9).
3. **Spatial explanation: two places in one frame** (Window 30.3-40.6).
   - "You see, that window isn't part of the gambling hall" (30.3-32.4): a slow push on the man's back at the lit window, ~0.3 %/f, for 5 s.
   - On "exact tokens" (36.2) he turns to the lens wearing sunglasses: the camera-aware beat that breaks the long hold.
   - "the hall only gives out prizes, and the shop is just buying" (37.0-40.6): a dissolve f1108-1116 to a high 3/4 street wide with the hall entrance at frame left and the shop window at frame right, and a slow lateral truck for 3.6 s.
   - Then a hard cut f1228 to a medium close-up of the hand-off at the window ("he slides the tokens through").
4. **A reaction or demonstration character instead of words** (Pink 52.7-60).
   - "You see, the scientists swore this pink drained the fight out of anyone": two-shot of the guard and the scientist in front of the wrecked cell, both facing the lens 3/4, the scientist scratching his head. Held 2.3 s.
   - Then (57.5) a giant calm knitter in the cell demonstrates the claim, held 4.5 s with a slow push.

Rules this gives:
- A new picture every 0.6-2.8 s inside an explanation, never a 5 s talking head unless something is physically happening (glow trace, turn to lens, push).
- The **key word gets a visual mark** on the real object: the glow trace on "hairpin", the string on "finger", the sweat drop on "wouldn't go off early".
- The explanation ends on the story object, not on an abstract picture.

## (b) Vehicles and flying or moving objects

- **Camera rides with the vehicle** (Coaster 52.4-59.4).
  - The camera stays ~1-3 car lengths off the side of the cart and orbits as the track climbs. The cart grows from ~15 % of the width (52.4) to 45 % at the top (57.0-57.8), where it hangs upside down with the rider's face to the lens.
  - On the word "crawling" the cart is near-stationary for ~0.8 s: the speed change is the joke.
  - The world (loop, trees) streams past while the cart drifts only ~3-6 px/f in frame (~, at 1080 scale).
- **Chase cam, rear 3/4** (Coaster 44.4-46.2). The hot rod is centred at ~25 % width while it skids, dust bursts (f1350), rolls (f1352-1364) and flies. The camera translates with it and does not shake.
- **Projectile going away from the lens** (Pirate 60.0-60.6). The cannonball is seen from behind and shrinks from ~13 % of the width to a dot in 12 f (f1800-1812) as it flies toward the warship.
  - Impact spark plus crack lines on "iron" (f1816-1822).
  - The fireball appears at f1824 and covers ~90 % of the width at f1826.
  - There is no lateral motion: depth sells the distance.
- **Side profile for big vessels** (Pirate 5.0-6.5, 18.3-19.4, 32-36.9, 47-48.6).
  - The ship is in pure side profile at ~40-55 % of the frame width, horizon at ~45 % height, camera ~3-5 m above the water.
  - At 18.5-19.2 the camera trucks along the hull: the ship sweeps through the frame at ~1/3 of the frame width per 10 f, then the move carries on to the next location (island furnace, 19.5).
- **Cars, frontal low 3/4 and alongside** (Drivers 1.4-3.3 and 18.5-27.5).
  - The lens is at bumper height (~0.5 m) and the camera travels with the cars, so the cars hold position in frame while lane dashes streak.
  - The struck car fills ~35 % (wide) or ~60 % (impact close-up after the cut at f100).
- **Tiny distant target** (Coaster 60.0-61.0). The rival's loop tower is a thin element at ~4 % of the width on the horizon, held 1.1 s before it blows up.

## (c) Explosions, destruction and impacts

- **Pirate finale (60.0-63.5), the strongest one.**
  - Build-up 0.8 s: the ball recedes (12 f), then spark and crack lines (4 f).
  - At f1826 the fireball is 2 f from small to ~90 % of the width. Bright yellow-orange core held 8 f (f1826-1840), with debris planks flung radially and radial speed lines on the frame edges for ~6 f (the shake read).
  - The colour cools: orange to brown 20 f (f1840-1860), then a dark mushroom smoke column by f1862.
  - **Gag tag 1.0 s after the blast** (f1870): two survivors bob up in a barrel at the bottom of the frame and hold to the end (~1.1 s).
- **Coaster finale (60.0-63.2).**
  - The target is held still 1.1 s, then blows up on "hits" (f1833). The fireball grows from 10 % to ~50 % of the width in 10 f.
  - On "the bottom" the camera dollies back and right, so the smug main character's head and cart rise into the lower-left foreground (f1841-1855). This is **over-the-shoulder of the winner watching the distant blast**.
  - Mushroom cloud plus shock ring at f1863. His smirk lands on "perfect circle", then the file ends.
- **Impact plus splinter starburst** (Pirate 6.47-8.0).
  - A whip-pan right (f194-200, 6 f) lands on the deck as the hole opens. A **radial starburst of splinters** is drawn as a 2D burst over the 3D wall (f200-206).
  - A character stands in the debris with a shocked face, splinters flying for 1 s, and the camera drifts left. There is no cut between whip and impact.
- **Big slow destruction** (Pirate 46.9-48.6 "into a torch"). A side-profile ship at ~40 % width, flames rising in 3 stacked columns plus a black smoke cloud over 1.7 s, at sunset. The frame is almost static, so the fire is the only motion.
- **Crash** (Drivers 2.7-4.7).
  - Wide road-level shot: the SUV rear-ends the car at f84-98 with small red debris.
  - **Hard cut at f100 to a close impact angle** (the car fills 60 %) held 44 f, debris still falling (f122-130). The driver's shocked face is visible through the windscreen.
  - 5 f dissolve (f144-148) to the dashboard POV.
- **Rage destruction** (Pink 49.5-52.0): a pink shock flash and ring, the bench ripped, debris chunks, then a wider shot of the cracked cell.

## (d) Machines, buttons and operating something

- **Button press with no effect, then an insert of the consequence** (Button 38.3-44.4).
  - Medium shot, the character at the button pedestal fills ~30 % of the height. Dissolve in f1152-1158.
  - "holds his breath" f1176-1206: eyes squeezed shut, cheeks puffed. "presses it" f1209: the hand press is small in frame, with no insert.
  - "nothing happens" f1230-1257: one eye opens.
  - Then a continuous **push-in past his head onto the button** (f1242-1290, ~48 f; his face grows from ~10 % to ~40 % of the width).
  - The camera **dives past him into a macro insert** (f1290-1305) of the scratches on the base, which fill ~70 % of the frame. A new scratch glows into place, held ~1 s (f1305-1330) on "tiny scratching sound under the glass".
  - Cause and effect are joined by camera travel, not a cut.
- **Hand operating something, top-down insert** (Pink 5.5-8.0). The scientist pours paint into a can on a scale, seen from a top-down 3/4 angle. The can fills ~50 % of the width, and the stirring brush and scale numbers are readable. Three inserts at 0.5-1 s each, then back to a wide.
- **Prop insert with a counter** (Button 23.5-25.5 and 58.0-60.4). An extreme close-up of the button under the glass with a **stopwatch-style counter popping in** at the bottom (0047, then 0048). The number is the punchline.
- **Hand-off insert** (Window 41.0-43.4): an over-the-shoulder medium close-up at a hatch, hand in, cash slides out.

## (e) Establishing a place: aerials and landmark reveals

- **Crane-up from the action to a top-down map, then back down** (Button 3.4-8.3).
  - From a two-shot at the button (3.4), the camera rises and pulls back continuously (f102-165, ~63 f) to a near top-down aerial of the round town. It holds and slowly rotates ~1.5 s (f165-210) on "perfect circles, every house facing the center".
  - It descends again (f222-249, ~30 f) onto the centre on "where the button sits". One move, no cuts, ~5 s.
- **Rocket-up aerial** (Pink 38.4-41.6), the closest ref to "he shoots up till he's a tiny dot".
  - Top-down over the characters, then the camera rises straight up. The people shrink from ~30 % to ~5 % in 20 f (f1143-1163), then it passes through the glass roof (f1163-1169, a 6 f glass/white flash).
  - Prison roof top-down (f1171), then it keeps climbing to the countryside (f1199-1215, clouds now **below** the lens).
  - Then the camera pitches forward and swoops down to another prison (f1231-1249).
  - ~3.5 s total. Ground features scroll ~1/4 of the frame width per 5 f at peak.
- **Glide into a new location** (Window 2.0-4.5).
  - Low street shot (lens ~1.5 m) with a neon sign; the camera booms up and back over the night city to a high 3/4 aerial of lit streets (4.0).
  - A hard but motion-matched cut at 4.5 to a one-point corridor inside the hall, camera pushing forward.
- **Smoke or iris wipe straight into a new location** (Pirate 17.5-18.2 and 59.8-60.0).
  - A cannon blast throws white smoke toward the lens, and the cloud grows 16 f until it fills the frame (f523-539).
  - It parts into a new shot (f539-547, 8 f) and the camera keeps trucking, passing the ship to reach the island (f555-589).
- **Dissolve plus boom** (Bell 9.97-10.33, 11 f). The new shot (bell post in snow) is already booming up as it fades in, and the bell rises into frame.
- **Push through a window** (Bell 16.5-17.5, ~14 f dissolve). An aggressive push into a face continues past it to the window, then dissolves to the street seen beyond.

## (f) Dialogue and reaction beats

- **Question then answer to the lens** (Coaster 19.0-20.9).
  - "Does he know what he's doing?": a fast push from a wide (the character is ~5 % of the height) to a medium shot (~40 % of the height) in 21 f (f570-591), landing on "doing?".
  - "Not really." is held 1.0 s with the character facing the lens, a shrug, a grin, then an eyebrow.
  - Hard-ish cut f630 to the next speaker.
- **Laugh reaction** (Coaster 21.0-22.2). The rival at medium close-up beside a telescope laughs with growing head-bob for 1.2 s, then a 9 f dissolve (f663-672) to a wide as he sneaks.
- **Two-shot argument** (Bell 19.0-21.9). Both characters face the lens at 3/4 in a medium two-shot (each ~45 % of the height), with a third character small between them. Lines alternate every ~0.6-0.7 s ("You go check!" / "No, you go check!"). Only the speaker's mouth opens, and the camera does a slow push. Then an 8 f dissolve.
- **Phone-call line** (Drivers 32.5-36.4). Medium close-up of the desk, the character facing the lens with the phone. A slow push for 4 s; the counter on the desk changes on the punchline (2 to 0).
- **Final line delivered to the lens** (Button 61.0-65.2). The mom faces the lens at medium-shot size with a kneeling character in frame and the crowd behind. Static except for a micro push. 4 s to the end.
- Average dialogue hold: 1.0-4 s. Speakers look into or near the lens (3/4), never in a profile two-shot, and every dialogue shot has a slow push.

## (g) Emotion shown with the body

- **Panic / alarm** (Bell 14.9-16.8): the push accelerates with the emotion. Medium shot in bed (head ~20 % width) on "the wind", then the camera pushes in over ~45 f to an extreme close-up (head ~70 % width) on "Then it rings faster" as one eye opens wide, and carries on past him to the window.
- **Rage** (Pink 25.0-28.3).
  - Low angle (lens ~0.3 m, looking up) from the cell door.
  - The 300 lb inmate stomps and **floor cracks spread** from his feet (f765).
  - **Red vein/tattoo lines grow out of his body** over 40 f (f798-840) with 2 pulsing shock rings (f819, f837) and a slight shake.
  - Repeated at Pink 64.5 for the ending, with red cracks bursting across the pink walls.
- **Calm** (Pink 57.5-63.5): blush cheeks, eyes closed, a slow side-to-side knit, slow push. Calm is shown by a lack of motion.
- **Shock / fear**: tiny pupils plus a sweat drop (Button 0-3, Pink 64.0 gritted teeth), held while the camera pushes.
- **Smugness at the end**: Coaster 62.2-63.2, a smirk in the foreground while the disaster plays behind him.

## (h) Payoff and final shot

| Ref | Payoff shot starts | Content | Hold after last word |
|---|---|---|---|
| Pirate | 60.0 (iris wipe) | ball, then iron warship blows up, survivors in barrel tag | ~0.3-0.6 s |
| Coaster | 59.5 | distant tower explodes, OTS of smug hero | ~0.3 s |
| Drivers | 60.0 | medium close-up of driver with dashcam over his head, side-eye | ~0.4 s |
| Pink | 63.5 | calm face flips to rage, red cracks | ~0.35 s |
| Button | 60.5 | mom's line to camera, kneeling son | ~0.33 s |
| Bell | 52.5 | widow stands on fresh grave with shovel, deadpan | ~0.36 s |
| Window | 43.5 | guard with "gambling: NONE" clipboard | ~0.1 s |

Pattern: the last shot is a **wide or medium wide with the gag object still moving** (smoke, barrel bobbing, cart). It ends ~10 f after the last word, with no fade to black.

## (i) Transitions, with frame counts

- Dissolve: 4-6 f (Coaster 44.27, Drivers 4.73), 8-10 f (Bell 21.9, Coaster 22.2 and 46.0), 11-14 f (Bell 10.0 and 17.0). **Typical dissolve is 8-11 f, and the incoming shot is already moving.**
- Smoke wipe: the cloud grows 16 f, then the reveal takes 8 f (Pirate f523-547). Iris-out from smoke: 6 f (Pirate f1794-1800).
- Whip: the tilt up through the sails takes 30 f (Pirate f120-149), then a cut on the blur. A whip-pan onto the impact takes 6 f (Pirate f194-200).
- Push-through into an insert: 15-18 f (Button f1290-1305). Push-through a window plus dissolve: ~14 f (Bell f509-523).
- Match / continuity move: wood planks to iron plates (Pirate 49-51), where the camera pans along the hull and the material changes under it in ~1.5 s. The top-down crane continues through the roof (Pink f1163-1169).
- Hard cut (Drivers f100, f210, f388, f885, f1102, f1162, f1658; Pirate f67, f805; Window f1228). Hard cuts are kept for impacts, POV switches and the punch line.
- Picture changes per second: 0.33-0.45. Inside a fast "storm" section (Pirate 0-8 s), ~1 per second.

## (j) Camera height and angle mix, subject size, motion during holds

Approximate shares from the 2 fps sheets:

| Ref | Aerial / high wide | Ground / low lens (< 1 m, looking up) | Eye level medium | Inserts / cutaways |
|---|---|---|---|---|
| Pirate | ~20 % | ~45 % | ~20 % | ~15 % |
| Coaster | ~30 % (loop and park wides, ride) | ~25 % | ~35 % | ~10 % |
| Button | ~20 % | ~25 % | ~40 % | ~15 % |
| Pink | ~12 % | ~25 % | ~50 % | ~13 % |
| Drivers | ~10 % | ~45 % (road level) | ~30 % | ~15 % (POV, dash) |
| Bell | ~15 % | ~15 % | ~55 % | ~15 % (cutaways) |
| Window | ~15 % | ~35 % | ~45 % | ~5 % |

Overall: ~17 % aerial, ~30 % low lens, ~40 % eye level, ~13 % inserts.

- Character size: wides put characters at 5-15 % of the frame height; medium shots at 35-50 %; close-ups have the head at 30-70 % of the width.
- Main subject placement: centred horizontally, eyes at ~30-40 % height. The caption sits below at 65-70 %.
- Motion during holds: always a slow push (~0.2-0.4 %/f) or a lateral drift. Pushes speed up on emotional words (Bell 15.4-16.8, Coaster 19.0-19.7, Button 41.4-43.0).

---

## Our film: which ref moments to copy the grammar of (grammar only, never their characters or shots)

- **131-262, bombers flatten his cities.**
  - High side-profile wide of the bomber stream at ~40-55 % frame width, camera trucking along it (Pirate 18.3-19.4 ship truck).
  - Bombs going away from the lens shrink to dots in ~12 f, then impact spark and cracks (Pirate f1800-1822).
  - The city burns as a near-static wide with stacked flame columns plus smoke for ~1.5 s (Pirate 46.9-48.6).
  - Enter with a smoke wipe from a bomb burst (16 f grow plus 8 f reveal, Pirate f523-547).
- **260-388, command centre, button, one rocket bursts and one hits a farm.**
  - Medium shot of Hitler at the button with a breath-hold face, the press small in frame (Button f1176-1209). One-eye-open reaction (f1230-1257).
  - Cause and effect without a cut: whip-tilt up through the roof or launch rails to the sky (Pirate 4.0-5.0, 30 f) to two rockets climbing.
  - Air burst: 2 f pop to ~50 % width, 8 f bright hold, 20 f cool to brown (Pirate f1824-1860).
  - Farm hit: hard cut on the impact word to a close angle held ~44 f, debris still falling (Drivers f100-144). The farmer's shocked face sits in the debris like the splinter-burst framing (Pirate f200-230).
- **388-520, angry walk, then firecracker up Churchill's backside on "steer them into Churchill".**
  - Rage on a low lens (~0.3 m looking up), floor cracks from his stomps, red rage lines growing over ~40 f, 2 shock rings (Pink f765-840).
  - The gag is an inserted "imagination" beat. Enter and leave it with 8-10 f dissolves (Bell f654-664) or a push-through (Bell f509-523), and hold it ~1.5 s.
- **520-676, London, Big Ben aerial, generals run to the roof.**
  - One continuous crane: high top-down over London rotating ~1.5 s, then descending ~30 f onto the roof (Button f102-249). Or a low street glide booming up over the city (Window 2.0-4.5).
  - Generals' "get in the bunker!": two-shot facing the lens 3/4, lines alternating every ~0.6-0.7 s, slow push (Bell 19.0-21.9).
- **676-821, "relax, they always miss".** A fast push from wide to medium shot in ~21 f landing on the setup line, then hold ~1 s on the answer with Churchill facing the lens (Coaster f570-630). A cutaway reaction (a general) at 1.2 s, then a 9 f dissolve.
- **821-1009, binoculars POV, launch, climb to a tiny dot, arms floppy.**
  - POV with a frame overlay, the way Drivers 55.5-60 shows its dashcam HUD.
  - The climb is the vertical crane in reverse (Pink f1143-1215): the body shrinks from ~30 % to ~5 % in 20 f, clouds pass below, ~3 s.
  - For the floppy arms, a ride-along beside him with him at 25-45 % width and the world streaming, then a slow "hang" on the key word (Coaster 57.0-57.8, the cart crawling).
- **1009-1276, explanation: thin air, the mask can't push oxygen into his lungs.**
  - "why isn't he steering?": a question push to the general (Coaster f570-591), then Churchill answers without lowering his binoculars.
  - The mechanism goes in a **cross-section cutaway in the same world** (Bell 3.2-10.0): a slice through Hitler's mask and chest high in the sky, air dots getting sparse, lungs only half filling. Give the mask or the lungs a face that goes from smug to worried with a sweat drop (Pirate gunpowder bag 28.0-30.4).
  - Put a **glow trace on the exact thing named** (Coaster 49.5-52.3), for example on the mask hose on "can't push".
  - New picture every 0.6-2.8 s. Return through the story object: the cutaway pulls out to Hitler going limp (Coaster 52.4, the ride resumes on the explained object).
- **1276-1473, blackout, dive, heat, explosion.**
  - Blackout: an accelerating push into his face over ~45 f, eyes rolling (Bell f461-505).
  - Dive: a chase cam behind and above, him centred at ~25 % width (Coaster 44.4-46.2), heat glow building on the rockets.
  - Blow-up: pop to 90 % width in 2 f with radial speed lines ~6 f, 8 f bright hold, debris flung radially, 20 f cool to brown smoke (Pirate f1824-1862).
- **1473-1668, cartwheel out of the fireball, ass on fire, face-first into cabbages.**
  - Payoff as a wide with the gag object still moving after the impact, the way Pirate's barrel survivors bob up 1.0 s after the blast.
  - Alternative framing: Churchill's over-the-shoulder in the foreground watching the distant fireball and fall (Coaster f1841-1893); add a smirk on the last word.
  - End ~10 f after the last word, with no fade.
