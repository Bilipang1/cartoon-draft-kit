# New short template (shared engine)

Create a short: `bash scripts/new_short.sh <name>` (lowercase, e.g. `bassreeves`). It copies this folder to
`src/videos/<name>/`, registers composition `<Name>` in `src/Root.tsx` and type-checks. The engine (`src/engine/`) is
imported, never copied; never edit engine files from a short.

What the engine already gives every short (the user's approved work):
- Motion: motion study r2-r12e + Harald (put: blinks, talking, listening, laughs, accents, 360 turns, walk step-beat,
  cape wind, skirt swing; gait, turnTo, sneakU).
- Camera: move / line / fly / knotPath / onSph / sphOf / bez3 / tw, whips, dissolves, kicks, DOF, motion blur.
  `node scripts/camcheck.mjs <name>` checks speed, dead stops, lens too near, empty frames, short takes.
- Look: Harald final by default (Sicily light + grade, light shafts, day glow); `look: CAT_ARMY_LOOK` for Cat Army r15.
  `look: PUDDING_LOOK` = Pudding r5-r7's finish (brighter cooler grade, corner vignettes, weaker interior shafts, warm halos).
  Per shot: `css` on a ShotDef (e.g. a night take "saturate(1.28) contrast(1.3) brightness(0.8)").
- Hands: designed arm poses from `engine/arms.ts` (push, rest, reach, point, shrug, whisper, cupped yell, talk, laugh-belly);
  never pin hands to 3D points for reaches. `putSide` (act.ts) = a true profile card (a push, a two-hand carry).
- Surfaces: `engine/surface.ts` reflectify (fresnel sky reflections on glass + metal, a room sheen on polished floors),
  carPaintMat (glossy car paint), selfLit (a printed prop that reads in a dim room).

Replace, in the skill's order:
- `voice.ts`: the VO (whisper words + loudness), subtitle windows.
- `set.ts`: `buildSet` (world from real reference photos, densely dressed) and `poseSet` (moving pieces).
- `story.ts`: TOTAL, SHOTS, CAMS (the user's camera words, literally), whips, kicks, DOF.
- `cast.ts`: outfits (engine toon.ts has every outfit + prop so far; add new ones there), BEATS, `stage()`.
- `plug.ts`: look and the optional fields.
