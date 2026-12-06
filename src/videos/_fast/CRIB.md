# Scene crib (fast pipeline): everything a scene file needs, on one page

A scene = `src/videos/<name>/scenes/sNN.ts` exporting `scene: Scene<World>` (type in `film.ts`). Worked examples, one per
recipe: `src/videos/fastshots/scenes/s01..s11.ts` (read the ONE that uses your recipe; a pattern, never a file to copy).
Positions in metres, y up, ground y = 0. Frames at 30 fps; a shot is `a` (first frame) to `b` (one past the last).

## Camera = a recipe (`shots.ts`), never a hand-typed lens
`cams: { <id>: take(recipe(...), recipe(...)) }`. The recipe SOLVES the lens for the tall 1080 x 1920 frame: you give the
SUBJECT as a box `{ c: [x, y, z], s: [w, h, d] }` (centre + size; helpers `body(feet)`, `headOf(feet)`, `union(a, b)`) and
the view. k = the part of the frame HEIGHT the subject fills. Its top stays under the top 8 % (the VO band), it is centred
left-right, nothing is cut. A box wider than tall can never be big in a tall frame: turn the lens so its LONG side runs
up the frame, or go high and look down (depth runs up the frame), or let it leave the sides (`sides: true`).

| recipe | what you see | give it |
|---|---|---|
| `underLook(box, axis, a, b)` | lens under a long thing, it runs up the frame, nose at the top | axis = yaw of its long side |
| `followDown(path, size, a, b)` | a falling thing held big, lens swings from under to over it | path(f) = its centre |
| `backOut(path, a, b)` | lens backs out ahead of a runner coming at it, whole body | path(f) = the feet |
| `overShoulder(who, wallBox, a, b)` | past a head and shoulder onto a wall thing, big | who = feet |
| `pushFace(who, a, b)` | push in on one face (the only framing nearer than 2.4 m) | who = feet |
| `floorLens(path, size, a, b, pass)` | a floor lens, things come AT it and rush past at frame `pass` | path(f) = centre |
| `craneUp(nearBox, farAreaBox, a, b)` | off a near thing, up over it onto a far ground area that fills the frame | far = wide x low x deep |
| `macroPull(objBox, behindPoint, a, b)` | small hero object big and low, the person behind it, focus pull | |
| `sideSection(box, a, b)` | flat side view of a cutaway. RARE: once a film, never last | |
| `keepWhole(boxAt, a, b)` | a growing / moving thing kept whole (a ring, an outline + label) | boxAt(f) |
| `framed(name, box, v0, v1, a, b, min)` | any box from view v0 gliding to v1 (v1 `null` = a slow creep) | views `{ az, el, k }` |
| `claim(name, a, b, s, box, min)` | a hand-written camera: LAST resort, it must still name its subject | |

az 0 = lens on the +z side, 90 = +x side; el + = from above, - = from below. One take = 1-3 recipes in a row
(`take(r1, r2)`: r2 blends in over 12 f at its `a`). A fast subject on screen (> 130 px/f) is a JUDGE line: give it frames.

## Cast (`engine/act.ts`): `stage: (out, id, f, t, cam) => { ... }`
`put(out, cam, t, OUTFIT, "key", n, x, y, z, opts, [dx, dz])`: OUTFIT from `../people`, key = a stable name (bugcheck and
the PLAN's backticked names use it), n = 1, 2, ... per character, `[dx, dz]` = the way the body faces in the world.
opts: `expr` (neutral stern grin laugh whistle nervous shock relief relief_open dazed pained smile smile_closed lick),
`swaps: [t seconds]` on every expression change, `talk: 0..1`, `arms: { l, r }`, `mode` ("sit" + `chair: 1`, or a gait),
`crouch`, `tilt`, `headTilt`, `scale`. Walking: `{ ...gait(dist, f0, f, "march" | "stroll" | "run", metresPerSecond) }`
with `dist(f)` = metres walked; the position you pass must move by the same `dist` (feet never slide).
Arms (`engine/arms.ts`, shoulder-relative; never pin a hand to a 3D point): `REST_L/R`, `PUSH_L/R`, `POINT`,
`reachTo(y)`, `MENACE_L/R`, `SHRUG`, `WHISPER_L/R`, `CUPM`, `LAUGH_BELLY`, `ONE_UP`, `across`, `tuck`; your own:
`A([elbowX, elbowY], [handX, handY], "fist" | "grab" | "open" | "point" | "palm")`, `mir(a)`, `mixA(a, b, k)` to move
between two poses. A beat's action happens ON ITS WORD and the arms show it: he DOES the thing the line says.
Nobody faces the lens square-on with someone else in shot (bugcheck LENSSTARE): they look at who or what the beat is about.

## Props and effects: `build(g, kit, world)` once, `pose(own, id, f, t, cam, world)` per frame
Your group `g` is only visible on your frames. Stand-ins (`standin.ts`): `block("ph_<name>", [w, h, d], "#colour")` =
a real-size readable block (Blender builds the real one: add a line to `out/<name>/BLENDER_LIST.md`). Only a HERO prop
(PLAN `## Solids` build = hero: what the line is ABOUT) gets a real model; never polish an effect (fire, smoke, a blast):
make it big, simple and readable. Name every mesh the PLAN row names in backticks with exactly that name (bugcheck SHOWN),
and list names the lens gets close to in `keepNear`.
Labels / arrows / outlines (`labels.ts`, the user's picked style): `punchLabel("10 FT", hMetres, name)`,
`punchArrow(shaft, outline, name)`, `punchRect(w, h, t, name, dash)`; show with `at(obj, pop6(f, wordFrame), x, y, z)`;
turn a label to the lens in `pose` (`obj.quaternion.copy(cam.quaternion)`). Caps >= 5 % of the frame height, never at
the frame edge, never under the top band.
A thing someone goes INTO or stands behind (a hatch, a pit, a doorway, a car) must be in `keepNear` (yours) or the
world's `base.ts` keepNear: the engine hides whatever stands between the lens and a face, so it vanishes (toy: the
hatch floor). A hole someone goes down must be a real opening (ring walls + a dark floor), never a solid block.
Things a character touches or walks round: `solids: [...]` (`engine/contact.ts` Solid) + route the walk round them.

## Your two commands (from cartoon-short/)
`node scripts/scene.mjs <name> <NN> gate`  tsc for your file, framecheck (the subject box), camcheck (cast, speed,
stops), bugcheck (clips, floats, the row's backticked names). ~20 s. Fix every FAIL; read every JUDGE line.
`node scripts/scene.mjs <name> <NN> look`  rebuilds your solo page and grabs EVERY frame; then READ every sheet in
`out/<name>_sNN/look/<a>-<b>/sheets/` and every frame `LOOK.txt` lists. ~15 s. The gates only measure numbers.
