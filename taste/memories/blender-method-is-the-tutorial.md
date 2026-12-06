---
name: blender-method-is-the-tutorial
description: "blender-short follows the tutorial script the user pasted 2026-11-21 (saved as blender-short/METHOD_TUTORIAL.txt), in its order; no invented port lists; camera judged in motion"
metadata:
  type: feedback
---

2026-11-22, after two rejected camera tests in `blender-short/skill/camera/`, the user: "I don't think this is what we are
supposed to do even in the video script about how to train claude for this video's that I have sent yesterday ... let's say
you are supposed to do this then do this right dumbass."

The script is the YouTube tutorial transcript they pasted on 2026-11-21 (session "Blender pot test redo"). Saved whole as
`blender-short/METHOD_TUTORIAL.txt`; our standing against each of its steps is the table "THE METHOD" at the top of
`blender-short/HANDOFF.md`.

**Why:** I had replaced the tutorial's order with my own "still to port from three.js" list (camera engine, contact,
checks ...). The tutorial has no such step: references with the in-between frames and a written breakdown (camera moves,
cuts, what happens between frames) -> one board in five groups -> character library matched side by side -> ONE skill ->
then a video from the voice-over, each shot fixed by exact notes.

**How to apply:** before any blender-short work read `METHOD_TUTORIAL.txt` and say which of its steps the work belongs to;
if it belongs to none, do not start it without asking. A camera move is judged in MOTION beside the reference
(`skill/camera/motion_profile.py`: speed curve per frame), never on stills alone: my Cart redo matched stills and still
lurched at every knot. Related: [[blender-film-bar-is-refs]], [[blender-only-hook-test]].

2026-11-22 later, user: "Yes do it and do what it needs to be done from now ... do what's not done yet and things that's
necessary and efficient for future. As well as getting better videos every time like in one shot." = a standing go-ahead to
walk the tutorial's steps in order without asking which is next. Done that evening: the camera measured between frames in all
27 references (`blender-short/skill/board/CAMERA.md`, `camera_measure.py`), `route()` in `skill/camera/cam_moves.py` (a move
= a few places + one smooth speed) and the Cart move rebuilt with it (awaiting verdict). Next = step 4, the character library
(our own cast), then the ONE skill, then the film. The range check `camera_check.py` passes the rejected reel: numbers are not
a quality gate. User, same day: "Also use all the ricksclips3000 channels videos" = the references are EVERY video of the
channel Ricks Clips (youtube.com/@ricksclips3000, 155 Shorts; the 33 newest are the story shorts in our style), not four
videos. List + which are held: `blender-short/skill/board/camera/RICKS_CLIPS_CHANNEL.md` (21 of the 33 held on 2026-11-22; no
downloader on the PC). FINAL (user, same day): no downloads; the reference set = the 21 Ricks Clips files already in the
folder + the Sniper video + Why Every Train Carries Sand; NOT the Hawking / Hitler duel, not the war videos (80 Victories),
not Gooning Olympic, not Russia Empty Lawn. The user wants "a pipeline properly working that can create the entire video",
by the tutorial's steps, "work fast and well, don't go away from what we are planning". The route-based Cart camera was
REJECTED too ("not smooth, overshooting"): three camera rejections in one day; never call a clip good before the user does. Also: never put text with backticks in an unquoted shell heredoc (it ate these file names once): use the file
tools.


Index note (moved from MEMORY.md 2026-12-01): blender-short follows blender-short/METHOD_TUTORIAL.txt in its order (refs + in-between breakdown, board, character library, ONE skill, then a video); no invented port lists; camera judged in motion
