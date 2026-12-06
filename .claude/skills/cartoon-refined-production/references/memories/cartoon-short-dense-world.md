---
name: cartoon-short-dense-world
description: "Cartoon short worlds must be densely dressed like refs 07/14 and lit like Cat Army r15; Harald v3 was rejected as empty, milky, with broken tents"
metadata:
  node_type: memory
  type: feedback
  originSessionId: a52d7344-97ee-4e9d-9afe-a416c85d67b1
  modified: 2026-11-06T10:39:09.111Z
---

Every set in a cartoon short needs the reference paintings' clutter (crates, jars, baskets, firewood, racks, awnings,
laundry, lamps, banners, benches) and props built as real shapes. A bare floor with a few figures fails. Stone has to
read as big painted blocks (about 0.6-1.3 m), never a small tiled brick pattern.

**Why:** on 2026-11-06 the user rejected Harald world v3: "doesn't match the standard quality", "the tents are glitched,
they aren't tents at all", "the world also looks empty". The tents were V-shaped (the slope rotation sign bug), the
Weinsberg "soft dreamy" grade read milky, and the walls looked like brick wallpaper.

**How to apply:**
- Start a new short's light and grade from Cat Army r15. Use Weinsberg's soft grade only when the user asks for it.
- Reuse `src/videos/harald/dress.ts` (tent, crates, amphora, basket, cookFire, torch, brazier, stall, laundry, fence,
  pergola, hangBanner, cart, ROCK_GEO). Its lit flames go in the `nightFires` group.
- Check every gabled or sloped surface: Rz(+a) lifts +x, so a slope offset toward +x turns by -a.
- `rng()` seeds may be negative since the Harald fix (paint.ts).
- Make a gap sheet (ours vs refs) before rebuilding.

- Colour: measure hue shares + L10/50/90 against all 17 refs before sending (refs 22/49/76, shadow hue ~261, orange
  27 / yellow 4 / blue 27 / reds 19 %). The user said v4 "colors still feel off": too bright, lilac shadows, honey/olive.
- Cast: hats/helmets leave the whole face showing; mostly coloured tunics, little grey mail; moustaches draw now.

See [[cartoon-short-quality-gate]], [[cartoon-short-real-world-refs]], [[kings-lineup]].
