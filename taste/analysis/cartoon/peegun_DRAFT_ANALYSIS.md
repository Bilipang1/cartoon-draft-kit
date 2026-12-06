# Pee gun: three.js draft (2026-12-01)

**What it is:** the whole 59.5 s film blocked in three.js from the Blender storyboard (`blender-short/films/peegun/STORYBOARD.md`,
22 shots) on the user's VO. Stand-in world (blocks at true size), engine cartoon cards for people, no polish.
It plays in real time in VideoHub (project "cartoon-short", page `live/peegun.html`).

Code: `src/videos/peegun/` (world.ts, people.ts, cutaway.ts, scenes/s01-s08.ts = one file per 2-4 storyboard shots).
Rebuild the preview: `node scripts/live.mjs peegun`. Every frame grabbed: `node scripts/scene.mjs peegun all look`.
VideoHub's project file was pointing at rocket; old copy kept at `out/peegun/project.json.before_peegun`.

## What I took from the Blender skill, and why

| Blender skill / board rule | How the draft uses it | Why it matters |
|---|---|---|
| One camera move per shot, with ONE written WHY (WHY.md sections) | Every take is one `framed()` glide v0 -> v1 with the storyboard's WHY as a comment over it | A move with no reason was the most common rejection ("camera is still bad") |
| The barrel bar (BLOCK_BRIEF §6): subject big, act already happening on f0, camera comes AT the subject on the key word | Hook framing A at k 0.70-0.84 (the triangle P - jacket - G fills the frame); the leap starts on f0; push lands on "machine" (f50) | The so-far reel was rejected as "nothing to stop me from scrolling": small men, nothing strange till 1.2 s |
| The hero prop is lighter / more saturated than what is behind it | Gun jacket light steel, brass filler hole, the pee the brightest yellow in frame | Cannon hook: dark pipe on lit brick vanished |
| Hidden thing stays hidden | No steam, no glow, no water anywhere before s17-s18 | Garros lesson: the twist told as setup |
| Framings that come back with one change (A, K, the dead nest, the cut-away) | Same lens numbers reused: A in s01/s14, K in s03/s21, cut-away s18 -> dead gun s19 | The story pays off visually (buckets empty -> full) |
| Joins are story joins, not plain wipes | Hard cuts only where the board says (s02, s12, s17); the binoculars' round view is a real two-hole mask | The board's joins_checked list |
| Every word's thing on screen on its word | Each action is keyed to the VO frame from BEATS.md (splash f50, whistle f988, "dry" f1418, "bends" f1477...) | hook-picture-follows-the-words |

## Why three.js for the draft

- **It plays live.** VideoHub runs the code in real time; a note is fixed and seen at once. The Blender blocking
  (NOTES.md 2026-11-30) waited 20-40 min per render on the lock, queued 15+ renders, and the 5-hour limit killed every
  agent with half the shots never rendered or never seen.
- **The whole film exists at once.** You can judge rhythm, joins and what each line shows end to end before anyone
  spends render time; in Blender the film was only ever seen as separate shot clips.
- **Every frame can be checked in about a minute** (`scene.mjs ... look` grabs all 1785 frames into contact sheets).
  That is how I found and fixed 9 faults in this draft (lens inside the sandbag wall in s11 and s17, waves too far,
  empty crest wide, binocular mask off-frame, too-close push on P, a stray stick on the German officer, ...).
- **It is the split you already named** (memory, 2026-11-21): three.js owns people, acting, camera and timing on a
  true-size stand-in world; Blender builds the world and the look. This draft is that first half for the pee gun.

## The hill (fixed 2026-12-01 after the user's note "the script area is in a hill, not a plain area")

The first draft had a gentle made-up slope (14 m) and a grass texture stretched over the whole ground, so every lens saw
a flat field. Now the ground is the Blender world's own hills, ported 1:1 from `places.py terrain()` (checked at 98
points: within 5 cm): the crest, a 27 m fall to the valley, the 11 m rise to the German bench, their hill behind it,
the reverse slope behind ours and the side hills. Grass tiles every 4 m and the slope is darker the steeper it is.
The shots that must show it: s04 looks from behind the gun out over the drop to the far rise; s05 starts 16 m down the
slope looking up at the nests on the skyline; s08 glides off the hilltop over the valley; s20 looks up the whole bare
slope from the valley. The behind-the-men shots (s03, s07, s21) now show hills on the horizon.
Still weak: the front slope is one mud colour (no shell holes, craters or tracks to show its fall).

## What the draft cannot tell you

- The look: flat stand-in sandbags and terrain, engine card people (round GI helmet stands in for the Brodie), no
  Blender lighting, no 3D hands / round 3D legs (the Blender kit's ik.reach / legs3d are not in three.js).
- Physics is faked: the leap, throws and drops are parabolas; no rigid bodies.

## Known faults left in (draft, not fixed)

- s04 waves: the men are small (about 6 % of the frame) and each wave pops in at its start and out at its end (gate: SPAWN / VANISH).
- s05 / s20 wides: still a lot of flat olive ground.
- s06 / s14: when P turns 3/4 away, the card draws the back of the helmet as a brown block over his face.
- s08 flight: 40 frames of empty slope before the German trench.
- s22: the gate's subject box is wider than the frame (CUT), the shot itself reads.
- Gates (`out/peegun/GATE.txt`): tsc 0 errors; framecheck / camcheck / bugcheck FAIL on the items above.
