---
name: cartoon-short-trees-cards
description: Cartoon short trees must follow ref 07 (crooked forked trunks + lumpy leaf clumps), never Kenney blobs; body cards need side margins so swords/cradled bodies don't clip
metadata:
  type: feedback
---
Trees in the cartoon shorts follow the reference channel's ref 07 ("The Ancient Jar", f960-1830): a crooked, tapered
dark-brown trunk forking into 3-4 limbs, separate lumpy leaf clumps on the limb tips painted with small leaves in 3
greens, plus small round "lollipop" field trees; dense grass tufts + flower spikes on the ground. Built in
`src/videos/weinsberg/trees3d.ts` (refTree, groundCover). Bark and dark oak need a plain Lambert material, because the
violet two-tone shade turns browns mauve. Body cards carry HSIDE side margins (cast.ts), because props past the
600-wide canvas get cut off.

The user also wants (2026-11-05 v6): little foliage (no carpets of tufts), a SOFT dreamy grade (lifted blacks, gentle
contrast, warm haze, soft glow), never harsh contrast; women with ankle-length dresses that show legs + shoes (ref 11),
skirts that swing with the walk, and faces that fit each beat's mood (sly smuggling, strain, smug winners).

Props placed "behind a card" must use the REAL camera: print it with `npx tsx` on a small .mts that imports
`camAt(id, f)` from the short's story.ts (a guessed lens direction put a log through a seated wife's skirt). Seated
long-skirted women drape the skirt over the knees to the ankles (ref 11 rocking chair); carried 3D sacks are placed
from the lens, wholly behind the card plane.

**Why:** 2026-11-05 the user rejected the Kenney blob trees ("change the trees, check the reference videos") and saw
the king's sword and the cradled husbands clipped by "the rectangle frame from the sheet".

**How to apply:** reuse trees3d.ts in new shorts and keep HSIDE. Before building any set element, study the matching
reference frames first ([[cartoon-short-use-all-refs]], [[cartoon-short-real-world-refs]]).
