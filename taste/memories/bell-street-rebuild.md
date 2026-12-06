---
name: bell-street-rebuild
description: "Bell street still rebuilt for real in Blender (cartoon-short/out/look_day/street), shown 2026-11-21, awaiting verdict; the recipe that took it off 'toy story'"
metadata:
  type: project
---

After the relit Bell + Heist day stills were rejected as "cartoonish, toy story" (see [[daylight-look-test]]), the user
said yes to rebuilding the Bell street still for real in Blender. Result shown 2026-11-21, **AWAITING verdict**:
`cartoon-short/out/look_day/street/final/OLD_NEW.jpg`, `CLOSE.jpg`, `REF_NEW.jpg`, `street.blend` (frame f210, the
shot's own camera and character cards from `out/look_day/bell_x/bl_0210.json`; nothing in out/bell touched).

How it is built (`street/bs_build.py`, helpers `bs_lib.py`, textures `bs_tex.py` + `bs_surfaces.json`, run
`run_street.sh`; ~30 s at 40 %, ~5 min at full size on the processor):
- 2,147 real parts. Building fronts = separate lapped boards (each its own shade and its own strip of the photo), corner
  boards, cornice + dentils; windows = casing, sill, apron, mullions, dark glass, a blind; doors = casing + raised
  panels + knob; porch = separate deck planks with gaps, piers, posts with braces, a beam, a roof of boards on rafters.
- Road = a displaced mesh (noise, wagon ruts with lips, hoof scuffs) with a pebbly sand photo stylized onto our colour,
  1,500 stones, dry grass tufts along the boardwalk.
- Props from parts: wagon (bed boards, stakes, spoked wheels with iron tyres), barrels (18 flat staves + hoops),
  slatted crates, trough with water, hitching rail, telegraph pole with crossarm and insulators, burlap sacks.
- Surfaces = the photo sets in `textures and Models` (+ polyhaven_ghost) through stylize_tex.py onto our colours, their
  grain as bump; signs painted with the Playbill font, faded and chipped.
- Light: Standard view, a strong warm sun (6.2, `#ffdfae`, 2.5 deg edge), sky fill 0.6, exposure -0.35; self-coloured
  character cards + a character mask so the finish skips them.
My own choices to flag: the sun moved to the street side (the shot's sun sits behind the lens = flat), and I added a
hitching rail, sacks, one barrel, one crate, a barber pole, a HOTEL sign, weeds and stones.
look_check: passes brightness, darks, colour and crispness; flagged only for frame edges brighter than the centre.
Lesson: the three.js engine's sets are painted boxes; the look the user wants needs the set BUILT in Blender from parts.

**Verdict (user, 2026-11-21):** "nope the colors aren't vibrant" (no complaint about the build). The user then asked
for a handoff. Open task + how to resume: `cartoon-short/out/look_day/HANDOFF.md`. Measure the references' colour
before pushing ours; do not guess.

**Colour round (side session, 2026-11-21).** First try: every front repainted a bright colour (turquoise, orange-red, blue,
yellow, green), green doors, green wagon with red wheels, lifted shade (`street/candy_rejected/`, colours in
`bs_surfaces_v2_candy_rejected.json`). **User verdict: "its looking cartoonish again, either the world is too small making
it look like a miniature or something is more wrong."**
**Why (measured after, on the refs' own wood-and-dirt video "How Mine Salting Worked", frames `out/look_day/ref/mine_*.png`):**
the refs keep the built world in natural material colours, only DEEP and RICH (plank wall a deep red-orange brown, pale
peach rock and dirt, cream sign wood), with dark crisp shade; the strong colour sits on the characters' clothes, the sky
and one or two painted props (the red mine cart). A frame of theirs can be almost one warm colour family and still read
vivid. Painting each building its own bright colour = a toy town.
**How to apply:** "more vibrant" on a set = deeper, richer natural materials + strong sun and dark shade + a deep blue sky,
never a rainbow of painted fronts; for a wood / dirt / rock set compare with the Mine Salting frames, not only Cart.
Result of that reading: `street/rich/` (`BEFORE_AFTER.jpg`, `REF_NEW.jpg`), colours in `bs_surfaces.json`, awaiting verdict.
My reading of the "miniature" note that colour cannot fix (not confirmed by the user): the shot's camera is high and wide,
the sheriff is small and half the frame is empty sand, while the refs frame people big at eye level.

**Eye-level framing test (user: "test it", and "you do not need to render, I can see when you check the frames": small
check frames only, no full-size render for a test).** `street/eye2/EYE_TEST.jpg`, dial `BS_CAM` in `bs_build.py`. The
shot's camera is 2 m up, 6.6 m back, lens shifted far down (half the frame is sand, the sheriff small). At 1.5 m and
4.2 m he fills the frame, a third is sky, and the same street stops reading as a miniature (my reading; user verdict
pending). Left over: character cards throw almost no ground shadow, plain sand, the crate over his leg.

**User on the eye-level test: "no its the world, those materials look like toys."** The camera reading above was wrong.
**Why (my reading from close-ups, ours vs mine + Cart frames):** my "rich" colours made every wood part the same clean,
saturated orange with boards all alike = plastic. The first muted, weathered set never drew a toy note.
**How to apply:** never make a surface vivid by cleaning and saturating its colour. Keep weathered materials (boards that
differ, dark joins, worn paint showing the photo's own colours, no shine) and put the colour in the LIGHT: deep blue sky,
warm sun, cool violet shade. Test = `street/m2e/MATERIALS_TEST.jpg`, awaiting verdict. For tests show small check frames
only; no full-size render unless asked (user 2026-11-21).

**User, next note: "i think the issue is symetry, everything is almost perfect."** Their own diagnosis of the toy look.
The refs agree: sign hung off-level, uneven boards with ragged gaps, a leaning shack. **How to apply:** anything built in
Blender for these shorts is hand-built, never ruler-straight: boards off in angle / size / spacing, windows, doors and
signs off-level, fronts and posts leaning, roofs sagging, props tilted and parked at an angle. Test:
`street/w2e/CROOKED_TEST.jpg` (dial `BS_WONK` in `bs_build.py`), awaiting verdict.

**User, next note: "its scaling issue ... compared to the people the world seems pretty small and some elements are bigger
than they should be."** Measured: our people are real height (1.83 m) but head ~0.55 m and body ~0.9 m wide, about twice
a real person. **How to apply:** never build doors, windows and fronts at real-world size for these characters; size them
to the heads (test: fronts 1.5x wider, openings and storeys 1.3x taller), and keep hand props at real size so they do not
dwarf the buildings. Test: `street/s1e/SCALE_TEST.jpg` (dials `BS_BSX`, `BS_BSZ`), awaiting verdict.

**User: "the wood near him feels too smooth" ... "i meant the texture of the wood".** I first fixed relief, nails and dust;
they meant the surface picture. The skill's `stylize_tex.py` blurs a wood photo's grain away (only plank lines survive).
**How to apply:** wood keeps the photo's grain, bold long streaks along each board, only recoloured to our colour
(`--grain` in `street/bs_tex.py`); when the user names a surface as "smooth", look at the texture FILE next to its source
photo first. Test: `street/h3/WOOD_TEXTURE_BEFORE_AFTER.jpg`, verdict pending.

**Verdict on the street after the wood grain fix (user, 2026-11-21): "not exactly but decent enough a little better out from
the toy look so write this in the frozen one."** The frozen state = `cartoon-short/out/look_day/street/KEEP_2026-11-21/`
(scripts, colours, pictures, `LOOK_RECORD.md`). A step forward, not the final look; what "exactly" means was not said.


Index note (moved from MEMORY.md 2026-12-01): Bell f210 rebuilt in Blender; latest verdict "decent enough, a little better out from the toy look"; frozen state street/KEEP_2026-11-21; every rejected try and why inside
