---
name: tent-look-test
description: "Blender look test vs the Samurai tent ref frame (cartoon-short/out/look_tent): r7 REJECTED 2026-11-21, with the user's reasons = what the ref look really needs"
metadata:
  type: feedback
---

2026-11-21: the user said yes to ONE Blender test scene matched to `cartoon-short/out/look_tent/ref/tent_10.5.png`
(Why Samurai Feared The Flying Thunder, 10.5 s). I built it my way (plain colour, rounded boxes, shine off, a soft
even fill "from everywhere" + lamps; `lt_build.py`, `lt_tex.py`, `lt_post.py`, `run.sh`, result `r7/SBS.jpg`).

**Verdict: rejected.** User: "doesn't match a single bit ... the props look plasticky, the tent build is stiff, the
room [in the ref] is lit naturally by the light sources, by the surroundings, ... ours looks flat, the design and
material working doesn't look any same."

**Why it failed (my reading of their words):**
- Light: an even fill kills depth. The ref interior is lit BY ITS OWN SOURCES (brazier, lamp, the moonlit opening):
  warm pools that fade with distance, real shadows, darker foreground, cool far end. Never an even "fill from everywhere".
- Tent: flat planes read stiff. The ref canvas is cloth: it sags between the poles, has seams, bindings, ropes.
- Props: rounded boxes and cylinders read plastic even when matte. Ref props are designed objects (fittings, trim,
  plates, legs) with painted, varied surfaces.
- My claim "the soft look is mostly light + plain colour, almost no texture" was wrong; don't repeat it.

**How to apply:** for any Blender look work, light a place from the lamps / sun / openings that exist in it, build
cloth as cloth, and treat prop design + surface painting as real work (or real models), never primitives.
No change to `blender-cartoon-look` without the user's yes. Rendered processor-only beside the V-2 film with the
user's OK (`LT_CPU=1`). Related: [[the-four-refs]], [[blender-cartoon-look-skill]], [[plain-talk-on-style]].

**Redo (user yes, same day):** `lt2_build.py` + `lt2_tex.py` + `run2.sh`, result `v2_r7/SBS.jpg`, `v2_r7/PROPS.jpg`,
`v2_r7/tent.blend`. Light = brazier + candle point lights, moonlight panel at the door, night through TRANSLUCENT
canvas (no fill light); tent = sagging cloth sheets, bamboo rafters hung under it and tied to a ridge pole; props =
lathed / trimmed objects with a painted material (soft noise variation + AO darkening + grain). Shown 2026-11-21,
AWAITING the user's verdict. My own reading: roof, poles and mood much closer; props better but still toy-like and
pastel; lamps pushed stronger (v2_r6) flood the room pink, so balance beats power. look_check still fails the darkest
areas under AgX Medium High Contrast (the Standard save of the same render passes).

**v2 verdict (user):** "closer but not yet, the lighting is still harsh and everything still looks like a toy world which I
want to avoid fully."
**v3 (`lt3_build.py`, `lt3_stylize.py`, `surfaces.json`, `lt3_post.py`, `run3.sh`; result `v3_r4/SBS_final.jpg`,
`PROPS_final.jpg`, `SETTING_agx_vs_standard.jpg`), shown 2026-11-21, AWAITING verdict.** What moved it off "toy" and
"harsh" (my reading, not yet theirs):
- real surface detail: the photo sets in `textures and Models` (dark_wood, lacquered_cherry_wood, rough_linen,
  metal_plate_02, dirty_carpet) through `stylize_tex.py --base <our colour>`, mapped in metres with the grain along the
  object's long axis, their grain also driving bump + roughness; smooth clean surfaces are what read as toys;
- real-size edges (bevels a few mm, not 1.5 cm), thinner poles, fine plate rows instead of fat rings;
- big soft light sources (0.2-0.4 m), less orange-vs-blue, a soft diffusion in the finish; a light that sits above
  an object must skip that object (light linking EXCLUDE) or it bleaches it;
- gloss + coat on a red lacquer reflects the pale tent and turns it pastel: keep it matte-ish (rough ~0.6, no coat);
- BIGGEST: the AgX view turned every red salmon pink and erased the lamps' warm glow; the SAME render saved with the
  Standard view has deep lacquer reds and the orange glow on the chests, like the ref. `blender-cartoon-look` §4
  requires AgX Medium High Contrast: propose the change to the user, never edit the skill without their yes.

**v3 verdict (user):** "better this time" but "the lights are too much powerful ... look at their light range, it's not
that powerful" and "some elements still have that toy look".
**v4 (same `lt3_build.py`, result `v4_r2/SBS.jpg`, `v4_r2/PROPS.jpg`, `v4_r2/tent.blend`), shown 2026-11-21, AWAITING
verdict.** Lamps cut to about a quarter (brazier 55 W, candle 34 W, small glows 10-22 W) so each lights only its own
corner; the room is carried by the dim cool night through the cloth. A light placed BEHIND a translucent wall makes
the cloth glow: put the moonlight panel in the doorway. Armour rebuilt from a suit's real parts (cuirass, skirt of
hanging plates, shoulder plates, helmet + neck guard + crest, lacing rows) instead of one lathed cone = no longer a toy.
Standard view is the test's default now. My reading of what still looks toy-like: rolled mat, scroll, the screen
painting, the very clean canvas walls. **Rule of thumb from the user's notes: lamps in the refs are WEAK and local.**

**v4 verdict (user):** "looks right but what about the characters' light, they need light too and only on them."
**v5 (`v5_r1/SBS.jpg`, `BEFORE_AFTER.jpg`, `tent.blend`), shown 2026-11-21, AWAITING verdict.** The character-only key
(light-linked to the Chars collection) was far too weak for a dim room (70 W). Placed close (2.4 m) it burned the tall
character's head and left the short one dull; placed FAR and BIG (area 2 m, ~4.7 m away at 70 deg, 560 W) both are
even head to feet with white faces, and the room does not change at all. Rule: in a dim scene the character key has to
be raised separately, from far, never by brightening the room.

**v5 verdict (user):** "no that's bad, learn properly." (the far character key: washed, glowing characters)
**What the refs actually do with characters (MEASURED 2026-11-21, 6 ref scenes: dim tent, dark night field, sun, gate
shade, train):** the face is the same flat near-pure white (~250) everywhere, no shading across it, no glow, crisp ink
outline. The cards are NOT lit by the scene at all: they show their own drawn colours, with at most a faint scene tint
(tent ~ x(1, .99, .95), night field ~ x(1, .94, .87)). Only the world is lit.
**v6 (`v6_r2/SBS.jpg`, `BEFORE_AFTER.jpg`, `tent.blend`), shown, AWAITING verdict:** card = Emission of the drawing x tint,
strength 2^(-exposure) under the Standard view so shown colour = drawn colour; no character key light; a character
mask pass keeps the finish (diffusion, glow, vignette) off the cards. This contradicts `blender-cartoon-look` §3
(diffuse-lit card + 0.12-0.15 emission floor + linked key): propose it, change the skill only on the user's yes.
Lesson for me: when a note says "like the reference", measure the reference first, on several scenes, before building.


Index note (moved from MEMORY.md 2026-12-01): Blender test vs the Samurai tent frame, cartoon-short/out/look_tent, v4 awaiting verdict: weak local lamps, real stylized textures, real-size edges, Standard view; what failed and why
