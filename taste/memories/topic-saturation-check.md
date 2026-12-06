---
name: topic-saturation-check
description: "Before pitching any story row, search YouTube Shorts for it; reject if an English short on that trick has ~10K+ views (user hates AI-generic topics)"
metadata:
  type: feedback
---

Search YouTube Shorts for every story before it goes in a lineup. Drop the row if an English short on the same trick
already has about 10K+ views. Put the count in a "Shorts already out" column and list the rejects with their views.

**Why:** 2026-11-09 the user rejected lineup-01 (carrots, dazzle, Wald…) as generic: "atleast one other people have used
this topics given by you(claude)… 20 people using the same emu war script and the pig war script". When I checked, even
"obscure" primary-source tricks (Barca shield, Ambracia feathers, floating mills, drip rifle, Ladoga ice speed) already had
2026 shorts from small AI channels, some with 100K-800K views.

**How to apply:** use short queries (2-4 words; long ones return false zeros). The Nexlev free plan allows 50 calls a week
(used up 2026-11-09, resets 11-16). vidIQ `vidiq_youtube_search` with videoDuration=short costs 5 credits (about 2,500 left).
Survivors came from deep primary-text details (Plutarch, Vitruvius, Josephus, Thucydides, Polybius) and not from famous
"TIL" facts. See [[cartoon-short-lane-diagnosis]]. First result: cartoon-voice/mechanism-lineup-02.md.
**UPDATE 2026-11-10 (user):** "lets say people covered it but with our own script and angle to show doesnt it makes it
orginal?" Covered topics are now allowed when our hook and angle differ on screen. Record views as demand evidence, not
as a reason to reject. Still flag a "clone wave" (3+ Shorts in the last 2 weeks). The user also wants these lanes: legal
loopholes and exploits (lottery wins etc.), historical figures (e.g. Socrates), and true stories behind novels and movies.
See cartoon-voice/lineup-05.md.
2026-11-09: everyday "why does X look like that" topics are almost all taken (Zack D. Films has coin ridges 28M and soldiers breaking step 9.5M). Small AI channels clone a new topic within days (oranges, Plimsoll, chicken tax, Big Ben were each posted 3-5x in Nov 2026). So a pick has to go into production quickly.


Index note (moved from MEMORY.md 2026-12-01): search Shorts per row; since 2026-11-10 covered topics are OK with our own angle (views = demand), flag clone waves; lanes: loopholes, historical figures, movie/novel true stories
