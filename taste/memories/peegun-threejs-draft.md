---
name: peegun-threejs-draft
description: "Pee-gun three.js DRAFT (2026-12-01) - whole 59.5 s film blocked from the Blender storyboard, live in VideoHub; awaiting the user's notes"
metadata:
  type: project
---

2026-12-01 the user asked (by name, so the Blender-only rule does not block it): "for the pee gun can you use three.js to
build like a draft video unpolished, but something that can be seen inside video hub, learn from the blender skill and
analysis why". Built on the fast scene layout: `cartoon-short/src/videos/peegun/` (world.ts stand-in hill + trench +
hero gun, people.ts reused ghost/GI outfits, cutaway.ts, scenes/s01-s08.ts covering storyboard s01-s22 on the real VO).
VideoHub project "cartoon-short" now points at live/peegun.html (old project.json in out/peegun/project.json.before_peegun).
Analysis + known faults: `cartoon-short/out/peegun/DRAFT_ANALYSIS.md`; gates log out/peegun/GATE.txt.

Notes #359-#365 fixed 2026-12-01 (last-gun crest shot, slow-mo drop with real-time camera, no dissolve into G, fast dive to O,
the gun comes ALIVE and coughs, G runs dry). User then said "you got my taste, fix the rest": s20 "no water on the entire hill"
became a new cut (shot 24: shrugging man + upside-down bucket, crane up along the line). Then (user ask): cut-away water
redrawn in cutaway.ts (see-through blue body, wavy pale surface, rising bubbles that boil with heat), and s22 ending rebuilt:
over our firing gun, crane up and over the charge, land in front, end on one German running AT the lens, shocked, bullet kicks. Backups: out/peegun/*.before_*.txt.
Taste learned: comedy beats on the object itself (gun with face/hand), slow-mo only on the effect (camera stays real-time),
no unneeded dissolves, every wide must show the thing the line names (no empty valleys).

2026-12-01 bug I caused: new shot id 24 in s08 clashed with s01's id 24 -> whole film threw "shot id 24 is in s01 and s08"
and played black in VideoHub (solo scene checks can't see it). Dry-hill shot is id 25 now. After ANY scene edit that adds a shot:
`node scripts/framecheck.mjs peegun --span` (loads the whole film) before saying it works. VideoHub player in the browser pane:
http://127.0.0.1:7788/#/review/cfddc7c7d52b/~live

**Why:** Blender blocking of peegun stalled (render-lock waits, agents killed, shots never seen); a live draft shows the whole film at once.
**How to apply:** notes on this draft = edit the scene file, `node scripts/live.mjs peegun`, check with `node scripts/scene.mjs peegun NN look`.
Related: [[peegun-film]], [[threejs-animates-blender-builds-world]], [[videohub-live-preview]].
