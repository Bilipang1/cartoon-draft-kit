# Study: the two new Samurai-channel refs vs our Blender films (2026-11-29)

**Videos studied**
- **M** = "Why Musashi Brought a Wooden Sword to a Katana Fight" (57.3 s, 1718 frames)
- **K** = "Why the Katana Was Only the Samurai's Backup" (62.0 s, 1859 frames)
- **Ours** = `films/cannon/out/FINAL_nocaps.mp4` and `films/barrel/out/FINAL_nocaps.mp4`, given by seconds (or by frame where I pulled a run)

"M f1440" means frame 1440 of the Musashi video (30 frames a second, so f1440 = 48.0 s).

**Where everything is**
- Frames every 0.5 s: `frames/musashi/`, `frames/katana/`. Contact sheets with the frame number on every picture: `sheets/musashi_2fps_01..07.jpg`, `sheets/katana_2fps_01..07.jpg` (each sheet covers 18 frames: sheet 01 = f0-255, 02 = f270-525, 03 = f540-795, 04 = f810-1065, 05 = f1080-1335, 06 = f1350-1605, 07 = f1620 to the end).
- Close runs over movement (every 3-7 frames): `frames/dense/<run>/` and `sheets/dense_<run>.jpg` (m_hook, m_whip, m_smirk, m_hurl, m_swing, m_leap, k_open, k_sweep, k_gallop, k_rear, k_feet, k_end, plus ours_barrel_hook and ours_cannon_fall).
- Full-size stills and close crops: `frames/full/`.
- Ours, 12 frames each: `sheets/ours_cannon.jpg`, `sheets/ours_barrel.jpg`.
- **Side-by-side sheets (ref vs ours), next to this file:** `side_composition.jpg`, `side_grass.jpg`, `side_materials.jpg`, `side_body.jpg`.
- Camera measurements: `../../camera/why_musashi_brought_a_wooden_sword_to_a_.md` and `../../camera/why_the_katana_was_only_the_samurai_s_ba.md` (+ `.json`, strips in `../../camera/strips/`). Our two films measured with `camera_check.py` (prints only): `cc_cannon.txt`, `cc_barrel.txt`.

---

## 1. Scene composition (how a frame is laid out)

The tall frame is built in **layers**: something close and soft in front, the subject sharp in the middle, a simple soft
background behind. The top third to half of the frame is often plain sky. Ten examples:

| Ref frame | What is where | Why it works |
|---|---|---|
| **M f0-44** (hook) | Musashi dead centre, chest up. A huge pale-yellow sun disc sits exactly behind his head like a halo. An enemy katana cuts in from the bottom-left corner, close to the lens, as a diagonal. | The sun frames the head, so the eye lands on the face. The blade in front says "someone is facing him" without showing the other man. |
| **M f45-105** (over the shoulder) | Musashi's back fills the left 40 % of the frame, cut off by the frame edge, slightly soft. Kojiro stands small and sharp in the gap on the right, centred between Musashi's arm and the frame edge. | Classic film "over the shoulder": we stand behind one fighter and look at the other. Two people, one sharp, no confusion. |
| **M f150-240** (60 duels) | Katanas stuck in the sand in the front row, big and soft. Musashi small, mid-frame, sharp. Horizon at about half height. Top 45 % = plain purple gradient sky, where the "60 DUELS" title sits. | Front row of swords = depth and the story (all those beaten men) in one picture. The empty sky carries the text. |
| **M f870-900** (oar to the island) | We look along the oar from its handle. The oar runs from the bottom centre straight up to the horizon; the tiny island and Kojiro sit exactly at its tip, the sun right above. | One-point "leading line": the oar points the eye to where he is going. |
| **M f1065-1125** (arrival) | Musashi's back, waist-deep in the water, big in the front left; rings in the water around him; oar as a diagonal on the left. Kojiro small and sharp on the beach, right of centre. | Same over-the-shoulder rule; the rings tie him to the water. |
| **M f1455-1530** (the leap) | Diagonal from top-left to bottom-right: Musashi in the air top-left against the sun disc, rays fanning out from the sun; Kojiro low on the right. Horizon low (about 60 % down). | The diagonal is the line of the attack. The sun behind the attacker blinds the man below (the story point) and frames the jumper. |
| **M f1620-1650** (after) | Three depths: the beaten Kojiro lying across the bottom, big; his katana standing upright in the sand, mid-right; Musashi small, walking away in the middle distance; sun top-right. Camera close to the sand. | A low camera with something on the ground in front gives a real "movie" depth. The eye travels bottom to middle to top. |
| **K f0-55** (opening) | A red maple canopy pokes in from the top-left; a torii gate sits in the centre behind the two fighters; the sun sits inside the gate; gold grass in the bottom 40 %. Leaves fall across the whole frame. | The gate is a frame inside the frame, with the fight in its opening. The tree closes off the top corner. |
| **K f1005-1080** (waiting for the horseman) | The back of the red samurai's helmet and armour, big on the right, cut by the frame. The horseman is small far away on the left, then closer each shot. | Over the shoulder again; the size difference sells the distance and the coming charge. |
| **K f1155-1260** (the whole battle) | High-ish wide. Tall grass in the front, soft and blurred. The fight (horse, fallen archer, naginata man) is small in the middle. Horizon high, around 38 % down, with purple haze bands and soft round bushes. | A real "establishing" wide with a soft foreground: we look at the battle through the grass. |

**Ours, same jobs** (see `side_composition.jpg`):
- Barrel 2.4 s: hero centred with a brick wall behind. No halo, no frame-in-frame; the wall is as sharp and busy as the hero.
- Cannon 12.0 s: two men side by side facing the camera, the workshop behind them sharp to the back wall. Ours does use a near character in front once (cannon 7.2 s, man on the left edge), but no shot in the 24 I pulled looks over a back.
- Cannon f1020 (≈34 s): the bottom 40 % is a sharp, flat green lawn with nothing on it; the cannon crew is a strip across the middle; the top is busy with trees, a sign and a cloud. In K f1170 the same bottom 40 % is soft grass that leads in.
- Cannon 55.2 s: the fallen man is big in front, which is the right idea (like M f1620), but the camera is at standing height and everything is sharp, so there are no layers.
- Barrel 26.3 s: a one-point street view (a leading line like M f870), but the soldier is tiny and the whole street is equally sharp and busy, so the eye has nowhere to land.

---

## 2. Camera (from the measurer and the strips)

**Numbers** (shot = the time between two cuts):

| | M | K | Ours: barrel | Ours: cannon |
|---|---|---|---|---|
| shots in about 57-62 s | 32 | 25 | 21 | 21 |
| typical shot length | 1.7 s | 1.9 s | about 2.7 s | about 2.1 s |
| picture moving on | 82 % of frames | 70 % | 95 % | 94 % |
| joins | 30 hard cuts, 1 soft | 24 hard cuts, 0 soft | 7 hard, 13 soft | 10 hard, 10 soft |
| typical push in over a shot | x1.07-x1.5 | x1.07-x1.5 | x1.1-x9.5, one x37.7 (shot 18) | x1.1-x2.4 |

(A "soft" join is a dissolve or fade between shots. "x1.5" means the picture grows 1.5 times over the shot.)
`camera_check.py` failed the barrel film for 4 "RUSH" shots (fast pushes that never peak), see `cc_barrel.txt`.

**What the ref camera does:**
1. **Most shots are a slow, gentle push-in.** M shots 1, 2, 5, 9, 10, 18, 30 and K shots 3, 8, 18, 21, 23 all push in x1.07-x1.5. You hardly see it, you feel it.
2. **Real holds.** K shots 4, 5, 7 (f143-365: the naginata on its plain backdrop, the man next to the 2 m pole) do not move at all (speed 0.02-0.04). M shot 20 (f1220-1295, Musashi smiles "You've already lost") is a hold. Stillness is used for the joke or the fact.
3. **Fast moves only when they follow something.** M shot 3 (f119-154): a push from the smile up into the oar until the frame is all wood grain (peaks at the very end, 13 % a frame, `sheets/dense_m_whip.jpg`). M shot 19 (f1141-1219): Kojiro hurls the scabbard and the camera flies after it, spinning, until it splashes in the sea (`sheets/dense_m_hurl.jpg`). K shot 13 (f595-761): the camera runs alongside the galloping horse, so the rider stays still in frame while the grass and banners stream past (`sheets/dense_k_gallop.jpg`).
4. **Hard cuts between angles, almost never dissolves** (54 of 55 joins across the two videos).

**The angles, with frames:**
- Wide establishing, high-ish: K f1155-1260; overhead straight down: M f420-495 (the island, pushes in x2.98 with a slight turn, strip `camera/strips/..._s08.jpg`), M f720-750 (Musashi asleep, seen from above).
- Low, near the ground: M f1620-1650 (camera at sand height behind the fallen man), K f1748-1766 (ankle-height shot of a foot stepping over the bow).
- Over the shoulder: M f45-105, M f1065-1125, M f1350-1371 (reverse: Kojiro's back big on the right), K f1005-1080.
- Leading-line point of view: M f870-900 (along the oar).
- Extreme close face: M f1335-1351 (Kojiro's face fills the frame, anger mark).
- Extreme close prop with soft background: M f915-1005 (the katana edge as a diagonal, a glint running along it), M f285-360 (the long katana laid across the frame, camera slides along it).
- Tracking side-on: K f600-761 (the horse archer).
- Silhouette against the sun: M f765-810 (the boat tiny in front of a huge sun).

**Which ones are "movie-like" and why:** the over-the-shoulder shots, the low ground shot with something big in front (M f1620), the look along the oar (M f870), the shot that runs beside the horse (K f600), and the camera chasing the thrown scabbard (M f1141-1219). They are movie-like for three reasons you can see in the frames: there is always a near object in front of the lens (a back, a blade, an oar, grass), the camera sits where a person could stand (behind a shoulder, in the grass, at the oar), and when it moves it is following something that moves.

**Ours:** mostly eye-level, chest-height mediums (cannon 12.0 s, 31.2 s, f1020; barrel 7.2 s, 35.8 s) and inserts. In the 24 frames I pulled of ours there is no overhead, no ground-level, no over-the-shoulder and no extreme close face.

---

## 3. Materials and surfaces

See `side_materials.jpg` and `sheets/full_ref_materials.jpg`.

- **Wood.** The oar (M f840, M f119-152 close): pale cream-yellow, thin dark wavy grain lines drawn along it, a dark outline, a soft light-to-dark shading along its length. Wood chips fly off as it is carved (M f825-855). The boat (M f1035): each plank separated by a dark line, light along the top rim and darker below, grain lines on the planks.
- **Blade metal.** (K f300, K f1485, M f915-1005): a smooth shading from white at the cutting edge to lavender-blue at the back; a dark-blue **wavy line** along the blade (the temper line on a real katana); a thin straight line along the back edge; a bright band of light that slides up the blade (K f270-300); a four-point star glint that runs along the edge (M f4-12, M f1410-1425).
- **Gold trim.** (K f675 helmet crest, K f1485 sword guard): flat yellow with one lighter, soft highlight band and the dark outline.
- **Cloth.** Musashi's trousers (M f540-590): grey with long vertical pleat lines and a soft darkening towards the bottom. The armour (K f675): white plates with navy lace stripes across them, gold studs, navy cloth sleeves with a soft sheen.
- **Sand.** (M f630): warm tan with fine ripple lines painted on it and the character's long, soft shadow stretching toward the camera.
- **Dry field ground.** (K f1749, crop in `side_grass.jpg`): ochre with lighter painted strokes scattered over it like loose straw, a few standing blades.
- **Water.** (M f840, M f1035, M f1290): flat teal with lighter painted streaks where the sun hits, darker teal shapes, white foam bands at the shore (M f1140). Cloud shadows drift over the sea in the overhead shot (M f418-495, strip s08).
- **Sky.** Smooth gradients: purple to coral to orange (M), blue to pink to gold (K). A few thin cloud streaks (M f1215). The sun is a big flat disc with a soft glow.
- **Far distance.** Rounded bush and hill shapes, soft, with purple haze bands across them (K f675, K f1170).
- **Trees.** Maple canopy built from rounded clumps, red-orange with painted leaf texture (K f30).
- **Colour.** Each ref sticks to a small set: M = purple/coral sky, teal sea, tan sand, navy and red on the hero. K = blue/purple sky, gold grass, red armour against navy-and-white armour.

**Ours** (cannon 50.4 s, barrel 26.3 s, cannon f1020): our hero props hold up well (the cannon has stitched leather, a bronze band, wheels with grain, cannon 50.4 s). The differences are around them: noon-blue sky with photo-looking white clouds (cannon 7.2, 26.4; barrel 26.3), bright flat green lawns, every surface (bricks, windows, cobbles) equally detailed and sharp, and more colours at once (red brick + orange fire + navy + green + blue in cannon 2.4-21.6 s).

---

## 4. Grass and ground (see `side_grass.jpg`)

**Theirs** (K f900-990, K f1155-1260, K f1290, K f1749):
- **Real blades, many of them.** Long, thin, single blades, packed tight; no visible floor under them in the field shots (K f960 crop).
- **Tall.** Waist-high on the samurai (K f900-1002, strip s17); in the front of the frame the blades rise past the bottom third.
- **Colour runs along each blade:** darker brown-ochre at the root, pale gold at the tip (K f960, K f1290 crops). Across the field the colour spreads from pale gold to deep ochre in patches.
- **Mixed heights and angles,** blades bent in different directions, some crossing.
- **Soft in front.** The blades nearest the lens are blurred (K f1170, K f1290), the ones around the subject sharp.
- **Meets the feet by hiding them.** Feet and shins disappear into the grass (K f960, K f1170). Where the ground is bare (K f1749) it is painted with straw strokes and only a few blades stand, so the bare patch still looks like the same field.
- **Moves.** The field sways between frames in the slow shots (K f901-1002 strip s17).
- M is a beach: only a few dry tufts at the edges (M f0, M f1665-1695), each a small clump of thin brown blades.

**Ours** (cannon 26.4 s, cannon 36.0 s, cannon f1020-1086, barrel 45.4 s):
- Short, sparse spiky clumps scattered over a flat, bright green floor; the floor shows between every clump.
- One flat green; the clumps a slightly lighter green, no root-to-tip colour.
- A hard cut-out edge where dirt meets grass (cannon 26.4 s, cannon 36.0 s), like a shape laid on the ground.
- Everything sharp, including the grass right in front of the lens (cannon f1020).
- Feet stand on top of the floor in full view.

---

## 5. Body movement (see `side_body.jpg` and the dense sheets)

**Hands.** Their hands are simple round balls (M f1440, K f1748) like ours (barrel f0). The difference is where the hands go:
- Two hands high over the head on the oar, elbows out (M f0-44).
- Hands spread far apart on a pole, one at the end, one half-way up (K f196-240), so the pole can swing in a big arc.
- One hand drawing the sword out of the scabbard held in the other (M f1141-1171).

**Legs.**
- Wide stance, feet about one and a half body widths apart, knees bent, both feet planted, kept for the whole action (M f1141-1171 Kojiro; K f196-240 the naginata man; K f1060-1078 the samurai striding forward, one foot clearly ahead of the other).
- In the jump the knees tuck up and the feet trail behind (M f1456-1484).
- Feet in close-up: K f1748-1766 at ankle height, one foot lifts and steps over the bow.
- Ours cannon f1044-1062: the man stands with his legs straight and close together while only his arm moves. Ours barrel f30-66 does lift a knee and bend over it (a real pose change).

**Body (lean, wind-up, follow-through).**
- **Wind-up before the hit:** the naginata is drawn back up behind the shoulder first (K f196-204), then swept down and forward (K f208-240).
- **Smear:** a pale see-through arc follows the blade along its path (K f30, K f208-240). It reads as speed in a still frame.
- **Follow-through:** after the sweep the arms end fully stretched forward (K f228-240). In the jump the oar comes from straight up (M f1456-1460) to level and forward (M f1476-1484) over about 24 frames, with the body leaning into it.
- **Big result poses:** the hit man folds to sitting with X eyes (K f40-55); the horse rears straight up and the rider falls off and lands on his back (K f1096-1108).
- **Loose parts keep moving:** Musashi's red headband tails flutter on every frame even when he stands still (M f0-44, M f1440-1452); Kojiro's ponytail swings when he turns (M f1375-1383); tassels on the horse swing (K f600-633).
- **Air around the action:** falling leaves in almost every K outdoor shot (K f0-55, f1772-1849); dust puffs under the hooves (K f603-633); sand kicked up at the feet (M f1379-1383, M f1500); rings in the water (M f1065-1125); a breath puff (M f16-32).

**Faces.**
- **Long deadpan holds, then one swap on the punch word.** M f560-578: dot eyes, flat mouth through "You bring the blade, I'll bring"; on "wood" (f581) the eyes go half-closed and sideways and a smirk appears in one step, and right after (f584-590) the focus pulls off his face to the oar behind him.
- **Strong shape changes, done in 1-3 frames:** squint eyes like `> <` with clenched teeth (Kojiro blinded by the sun, M f1375-1383); an anger mark on the forehead (M f1339-1351, M f705); X eyes (K f45-55); a slow smug smile (M f1215-1245).
- **Faces shot very big** when the feeling is the point (M f1335-1351, M f1440-1452 face fills the frame).
- **Ours** swaps faces too (barrel f30 grin to f42 gritted teeth; cannon f1062 to f1068 shock), so the drawing is close to theirs. What I did not find in our 24 frames: a face filling the frame, or a hold followed by a single swap on a word.

---

## 6. Prop design

- **Each hero prop gets its own insert on a plain backdrop.** The naginata, the spear, the bow, the gun and the katana each turn slowly, alone, on a smooth warm-brown background that darkens at the edges, with a soft shadow under it and a label line to its name (K f270-465, K f1350-1650). Scale is shown with a plain man next to the 2 m naginata (K f315-345).
- **Shapes are simple, the trim is rich.** The katana grip (K f1485-1530): navy wrap with white diamonds, a gold collar, a rounded guard. The naginata (K f270-300): a long curved blade on a black pole with gold rings. The bow (K f1350-1395): black with gold and red bands, a thin white string. A mechanism is shown step by step on the same backdrop: the blade pinned to the shaft with a wooden peg (K f420-465); the naginata blade cut down and turned into a sword (K f1590-1650).
- **Outline on everything,** thin and dark, the same on props and people.
- **Props carry the action:** the oar being carved into a sword (M f825-855), the scabbard thrown into the sea (M f1177-1207) and then shown floating (M f1290-1320), katanas stuck in the sand as tally marks (M f150-240).
- **Ours:** the hero props are detailed (cannon 50.4 s, barrel rifle at f0-66), but our inserts are cut-away diagrams with arrows inside the world (cannon 45.6 s), not the prop alone on a plain backdrop.

---

## 7. What they do that ours do not (most important first)

Each line: what to build, the ref frames that show it, the frame of ours to compare with.

1. **Layers with soft focus.** Put something near the lens and soft in front (a back, a blade, swords in the sand, grass), keep the subject sharp, blur the far background. Ref: M f0, M f45-105, M f150-240, M f540-590, K f675, K f1170. Ours: cannon 12.0 s, cannon f1020, barrel 26.3 s (sharp front to back).
2. **Grass fields of real blades.** Dense, tall, thin blades, dark at the root and pale at the tip, mixed heights, no floor showing, feet hidden in it, the nearest blades blurred, the field swaying; bare patches painted with straw strokes. Ref: K f960, K f1170, K f1290, K f1749. Ours: cannon 26.4 s, cannon 36.0 s, barrel 45.4 s (sparse clumps on a flat green floor, hard edge at the dirt).
3. **Over-the-shoulder and other "a person could stand here" angles.** Behind a back, at the sand, along the oar, beside the horse, top-down, at ankle height. Ref: M f45-105, M f1065-1125, K f1005-1080, M f1620, M f870, K f600-761, M f420, K f1748. Ours: chest-height mediums in cannon 12.0 s, 31.2 s, f1020 and barrel 7.2 s, 35.8 s.
4. **Calm camera grammar.** Hard cuts (54 of 55 joins), gentle push-ins of x1.07-x1.5, real holds for jokes and facts, and fast moves only to follow something flying or running. Ref: M shots 3 and 19, K shots 4, 5, 7, 13 (measurer tables). Ours: 13 and 10 soft joins, pushes up to x9.5 and x37.7, picture moving on 94-95 % of frames (`cc_barrel.txt`, `cc_cannon.txt`).
5. **The sun and the sky as design shapes.** A big sun disc used as a halo, a backlight or a blinding flash; smooth sunset gradients; purple haze bands far away; long soft shadows. Ref: M f0, M f765-810, M f1363-1371, M f1455-1530, M f630, K f1170. Ours: noon-blue sky with photo clouds in cannon 7.2 s, 26.4 s, f1020 and barrel 26.3 s.
6. **Action poses with wind-up, smear and follow-through, on a wide bent stance.** Ref: K f196-240 (draw back, see-through smear arc, arms end fully stretched), M f1141-1171 (wide stance), M f1456-1484 (airborne, knees tucked, oar from up to forward). Ours: cannon f1044-1062 (legs straight and together, only the arm moves); no smear in the frames I pulled.
7. **Things that keep moving and air that is full.** Fluttering headband tails, swinging ponytails and tassels, falling leaves, hoof dust, sand kicks, water rings, a breath puff, glints running along blades. Ref: M f0-44, M f1375-1383, K f0-55, K f603-633, M f1500, M f1065-1125, M f4-12. Ours: smoke and explosions exist (barrel 2.4 s, cannon f1068-1086), but no loose cloth parts and no drifting particles in the 24 frames I pulled.
8. **Empty sky at the top of the frame.** The top 35-50 % is plain gradient sky, where titles sit and the eye rests. Ref: M f165-210, K f195-240, K f855-885. Ours: roofs, walls, trees and signs fill the top in cannon 12.0 s, 16.8 s, f1020 and barrel 2.4 s, 7.2 s.
9. **Hero-prop inserts on a plain warm backdrop.** The prop alone, slowly turning, soft shadow, label line, a person next to it for scale; blades shaded white to lavender with a wavy temper line and a sliding highlight. Ref: K f270-465, K f1350-1650, K f300 crop. Ours: cannon 45.6 s and 50.4 s (diagrams and arrows inside the busy world).
10. **Costume detail on the people.** Lace-striped armour plates, gold trim with a soft highlight, diamond-wrap grips, tassels, pleat lines on the trousers. Ref: K f675, K f1485, K f1748-1766, M f540. Ours: plain one-colour uniforms with a few pockets and buttons (barrel 2.4 s, cannon 12.0 s).
11. **Face timing.** Hold one flat face for the setup and swap once on the punch word (then pull focus to the thing the joke is about); shoot the face very big when the feeling is the point. Ref: M f560-590, M f1335-1351, M f1375-1383. Ours: faces do swap (barrel f30-42, cannon f1062-1068) but there is no face filling the frame in our 24 frames.
12. **A small palette per film.** Two or three main colours and one accent. Ref: M (purple/coral, teal, tan + red headband), K (blue/purple, gold, red vs navy-white). Ours: red brick, orange fire, navy, bright green and sky blue all at once (cannon 2.4-21.6 s).

**What I did not check:** our films were looked at through 24 frames, two close runs (barrel f0-66, cannon f1020-1086) and `camera_check.py`, not watched end to end, so "not found in ours" means not in those frames. The measurer's turn ("roll") numbers are rough where the picture is mostly a moving object: M shot 19 (flying scabbard, low point agreement 0.57) and K shot 22 (props turning on a plain backdrop, so the "camera" it measured is partly the prop turning).
