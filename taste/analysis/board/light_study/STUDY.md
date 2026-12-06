# Outdoor light in Rick's refs (study 2026-11-28, DRAFT: not a rule until the user says yes)

User: "colors are never flat even in broad daylight, evenings are colourful like energetic, their whole lighting setup
speaks for energy, even the night scenes (depending on the script)".

Frames: `frames/` (26 outdoor ref frames: 8 day, 8 evening, 10 night) + our s11 and my first time-of-day try.
Sheets: `day_sheet.jpg`, `eve_sheet.jpg`, `night_sheet.jpg`, `zoom4.jpg` (draw 27.1, cannon 35.8, spear 27, cart 3).
Numbers: `python measure.py frames/*.png` (frame cut in 12 cells; brightness = HSV value).

## What the refs do

1. **Evening and night are NOT darker pictures. They are a colour change at day brightness.**
   Ref evenings average 0.63 bright, nights 0.51, days 0.59. My first try went dark (dusk 0.27, night 0.22) and
   read dull. Night = blue/violet + a moon, still bright enough to read every face.
2. **Evening: the sun is IN the frame or just behind the subject (backlight), never behind the lens.**
   draw 27.1: the low sun sits behind the riders, the air around it glows orange, every hat and horse gets a bright
   rim, long blue shadows run TOWARD the lens. cannon 35.8, jar 31, horse 53.7: same. Our sun sits behind the lens:
   front light = everything one flat tone.
3. **The whole frame is a gradient between two opposite colours.** Evening: violet/blue at the top and in the shade,
   orange/pink where the sun is. Ref shadows are blue-violet, lit parts warm. Ref frames change brightness 2-3x more
   from cell to cell than my tries (cell spread 0.14 avg vs 0.04).
4. **The ground is never one tone.** Ref evening ground: a big step between its lit and shaded parts (0.14-0.82).
   Mine: 0.03-0.06 (all of it in shade). Day: lit middle, darker front, patches.
5. **Night has several small warm lights.** Lanterns in hands, lit windows, a fire, string lights, car lamps: each one
   a small warm pool on the ground and a glow round it. Plus cool accent colours (the cyan tent, spear 27). The moon
   is IN the frame behind the subject with a soft halo. Low pale mist near the ground (spear 27) gives depth.
6. **Day is colourful from the SURFACES as much as the light.** cart 3: a patchwork of fields in several greens and
   yellows, grass blades with light tips and dark roots, blue haze on far mountains, the sky deep blue with big white
   clouds. train: trees in red, orange, yellow and green together. Not one green, not one brown.
7. **Air glows where the light is.** Dust in the sun (draw), steam lit orange (cannon), mist under the moon (spear).

## What my first try (films/cannon/out/look_time/TIME_SHEET.jpg) got wrong
- Made evening/night by turning the light DOWN: dull and muddy instead of colourful.
- Kept the film's sun behind the lens for every time: no rims, no glow, no long shadows toward us.
- Cloud-shadow sheet threw no patches (bug not found yet; not needed if the plan below is used).

## Proposed recipe (needs the user's yes before it is built)
- Per time: a two-colour plan (sky top / sun side) and the sun's place relative to the LENS: day = side or 3/4,
  evening = behind the subject (in or just outside frame), night = moon behind the subject.
- Brightness stays near day level for every time; the colour changes, the brightness doesn't.
- Shade gets the sky's colour strongly (blue by day, violet in the evening, indigo at night); lit parts warm.
- Evening: the air near the sun glows (a light haze lit by the sun), rims on every edge facing it.
- Night: 2-4 warm practical lights per shot from what the story has (lantern, fire, window), each with a ground pool
  and a glow; low mist; the moon disc with a halo in frame.
- Ground and grass in several tones (patches, blade tips) so even noon is not one tone.

## Plain DAY (2026-11-29): the flatness is the PLACE, not the light
Tests on cannon s11 f40 (`films/cannon/out/look_time/r2/DAY_SHEET.jpg`, `DAY_C.jpg`):
- A, a new day light (sun out of frame 3/4 behind, the 4-step day sky, blue shade): GREYER and duller than the film's
  own day (saturation 0.46 -> 0.34). The film's day light is fine; dropped.
- B/C, the film light kept + grass blades lit by the real sun (they were self-lit: the same green in sun and shade)
  + a blade-scale streak noise + colour patches in the grass and dirt materials: almost no visible change
  (grass hue spread 17 -> 23, fine contrast 0.052 -> 0.054). Code removed.
- Measured: our grass has half the blade-level light/dark of the Cart refs (0.052 vs 0.083-0.097) and a third of
  their range of greens (hue spread 17 vs 40-59). In cart 27.7 that comes from GEOMETRY: dense real grass blades in
  the near ground, dark between them, lit at the tips. A painted ground plane can't give it, and a flat dirt patch
  filling 40 % of the frame (s11) has nothing for light to play on.
- So for day: real grass geometry in the near ground and broken-up dirt (ruts, pebbles, grass at its edges) are an
  ENVIRONMENT build job (blender-environment-kits / geometry-nodes scatter), not a light setting.

## Plain DAY round 2 (2026-11-29, user: "everything looks like same light and brightness")
`P.outdoor_time("day")` keeps the film's sun colour + painted sky and adds uneven light (`_day_shade`): a shadow-only
sheet 30 m up (at 150 m the sun's 2.5 deg softness blurred every patch into one even grey; fine broken patches did
the same), placed by COMPOSITION: the ground at the frame's sides and the near ground under cloud, the middle (heroes
+ the field behind them) in sun, wavy edges, random patches only past 40 m; 1-1.8 m round every person and drawn prop
always in sun. Sky fill x0.38 and sun x1.55 so shade is deep and lit stays bright (the film's fill made every shadow
pale). Sheet: films/cannon/out/look_time/DAY_r5.jpg. Frame 0.39 bright vs the film's 0.51: may read too dark.
Round 3 (user: cart 27.7 is an evening frame, judge day against the DAY refs): day refs cart 3, roller 47.7, rails 52.1
have mid-tones ~0.5, lit ~0.73 and fairly light shade (dark 10 % ~0.35 on cart/roller): variety from patches, not
darkness. r5 (fill x0.38, sun x1.55) was far too dark (mid 0.29). r7: fill x0.9, sun x3.3 -> mid 0.42, lit 0.68,
same brightness as the film overall with deep gun shadows and shaded sides (films/cannon/out/look_time/DAY_r7.jpg).
~4 % of pixels clip (the sunlit dirt by the wheel).
