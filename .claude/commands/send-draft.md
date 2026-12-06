---
description: Pack a finished three.js draft for Bili's Blender port (code + PLAN + BLENDER_LIST + voice, optional draft mp4). Usage: /send-draft <name>
---

Pack the draft of the short `$ARGUMENTS` for Bili. He builds the world in Blender and replays our camera, people and
moving props onto it, so what he needs is the draft itself, not a polished render.

1. Check it is a hand-over, not a half-built film: `out/<name>/STATE.json` stage is `handover` (fast) or past USER STOP 2
   (auto). If not, say what stage it is at and stop.
2. Run the gates once more on the whole film: `node scripts/scene.mjs <name> all gate` (fast layout) or
   `node scripts/camcheck.mjs <name>` (auto). A FAIL: tell the user which frames and stop; do not pack a broken draft.
3. `out/<name>/BLENDER_LIST.md` must list every `ph_<name>` stand-in with its true size, what moves and which shots use
   it (grep the short's code for `ph_` and add any it misses). Bili builds from this list.
4. Write `out/<name>/HANDOFF.md` (under 40 lines): the VO length and fps, the hook the user picked, per place what is
   a stand-in vs a finished hero prop, anything the user said is weak or unfinished, and any NEW outfit or engine need.
5. Ask the user whether to add a draft video. If yes, render it in VideoHub (`hub_render`, draft quality) and pass the
   mp4 path. Then: `powershell -File tools/send-draft.ps1 <name> [mp4]`.
6. Tell the user the zip path and to send it to Bili (Drive / WeTransfer / chat). Never upload it anywhere yourself.
