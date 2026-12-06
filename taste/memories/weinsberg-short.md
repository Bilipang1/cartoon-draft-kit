---
name: weinsberg-short
description: "The Women of Weinsberg cartoon short (2026-11-05): where its code, VO, plan and sheets live, and what the user decided"
metadata:
  type: project
---

Cartoon short #5, "The Women of Weinsberg" (1140, wives carry their husbands out in sacks). The user wrote the script
and shot notes and recorded the VO (`Vo 2 .mp3`, with their own HUUHHH). Code: `cartoon-short/src/videos/weinsberg/`
(a copy of the catarmy engine, composition `Weinsberg`, cast sheet `WbCast`, set `castle.ts`). VO + word times:
`public/weinsberg/`. Plan, sheets and log: `out/weinsberg/` (PLAN_v2.md, SEQUENCE_SHEET_v1.jpg, CAST_SHEET_v1.jpg, LOG.md).

User decisions (2026-11-05): the ending is the wives in their VILLAGE, front-facing, cradling their husbands (castle
on the hill behind); the sacks are 3D (sack3d.ts); women wear the reference channel's textured hair (no veils). Earlier: the night scene is the king flirting with the wives, on purpose ("yeah ik what it sounds like").
"His brother" stays as recorded. Use their PC for everything (Whisper runs locally: faster-whisper large-v3 on CPU).

World v4 (2026-11-05, user supplied 4 reference paintings, `out/weinsberg/refs/user_world/`): the castle is now a cream-gold
Gothic palace with gold trim, slate needle spires, red-gold crest banners, a marble forecourt and a bridge over a wooded
ravine, in golden-afternoon light with god rays. The hall/hook was already approved and must stay as is.

2026-11-05 evening: animated at 1080p (user: no 2K for now), r2 = out/weinsberg/r2/Weinsberg_r2_1080p.mp4, sound =
audio/weinsberg_sound.py; render with out/weinsberg/r2/render_chunks.sh (R=rN). 2K + the last verifier call still to do.

2026-11-06 r5 (user notes on r4, plan out/weinsberg/PLAN_v4.md): hall = one 13-man group + 4 guards, camp crane +
user's grindstone reference (3D blades, props3d.ts), west-side gate arc (you = the WEST guard now), sneak round the
woman's back, the other guard says "Huh?", gold treasure night, no-teleport gags, NEW ending = wives carry husbands out
of the gate in open sacks (village cradle scene dropped). Render: out/weinsberg/r5/render_chunks.sh; sound: python
audio/weinsberg_sound.py r5. Code backups of r4: src/videos/weinsberg/*_v3.ts.txt.

2026-11-06 r6: user said "keep them at the centre" for the slap means centred AND the lens facing the gate (king
visible in the arch behind); night = ref 11 style warm fire pools (braziers/candelabras + point lights in twoTone);
gold = real 3D struck coins, never a textured mound. Render out/weinsberg/r6/render_chunks.sh, sound `... r6`.

**Why:** the next session needs the state without re-deriving it. 2026-11-05 the sheets went out after one Opus-high
verifier round; animation waits for the user's approval of the sheets ([[cartoon-short-sheets-first]]).

**How to apply:** read out/weinsberg/LOG.md first. One verifier call is left for the final video ([[cartoon-short-quality-gate]]).
