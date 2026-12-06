---
name: cartoon-short-acting
description: "What the user wants from cartoon short animation: faces that act, follow-through, big props, crowds, catchy hook, designed transitions"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 269af939-037e-4d6c-a94a-0d1cb189390b
  modified: 2026-11-02T18:41:46.236Z
---

Cartoon shorts need acting, not stiff cards: frequent blinks with follow-through, eye darts, expression changes on the words. Props at real size (the sword read as tiny). More soldiers in frame. The hook must open on big motion. Transitions must be designed, not default dissolves.

**Why:** on the Churchill short (2026-11-02) the user compared it with the references and called out exactly these. They asked for references to be studied at 30 fps to catch tiny movements.

**References are local now** (added 2026-11-02): 17 videos, 1080×1920 at 30 fps, in `cartoon-short/Reference videos (2 channels)/`. Study them with ffmpeg grids (`fps=1/2.5,tile=8x3` for an overview, `fps=5` or `fps=30` for motion). Full 30 fps reports live in the skill: `references/ref2/reports/`. Headline: 61 % of scene changes are ~8 f linear dissolves; object-follows are rare showpieces (5 in 17 videos, mostly in hooks); Churchill v5 had 0 dissolves. Summary targets are in the skill's SKILL.md "Motion and timing targets". These 17 show 3 f blinks with no lid overshoot and rigid hats, but on 2026-11-03 the user chose to KEEP blink and hat follow-through: their taste beats the references here.

2026-11-03 sniper: solid black oval eyes "feel blocked"; the user wants white eyeballs with an ink rim and a pupil that darts (toon.ts `eye()` ball(), cast.ts `dart()`), lids as skin covering the top of the ball. Mouths need real open shapes (teeth band + tongue), and faces must match the beat: crawling attackers looked "happy" with grins.


2026-11-03 Egypt cat: the user said the walk "looks weird", the shots "mostly face me", the world "generic", and suggested looking up real photos and building from them. Fixes: `put()` in cast.ts gives every card a world heading (`dir`) and turns it 3/4 (`facing`/`look`), or to a back view (`FrontOpts.back`), relative to the lens; side view got kilt and collar plus a `run` mode (36 % stance, bent knees, pumping arms, stride matched to ground speed). World pieces were modelled on Wikimedia photos (Luxor/Edfu pylons, Buhen, Nebamun pool, Nubian painted houses). For new sets, pull real reference photos first.

**How to apply:** when a reference needs frame study and the source files are not local, step the video in the built-in browser: seek `video.currentTime`, draw frames to a canvas grid, zoom-screenshot. This downloads nothing. Findings so far: hat flops 3 f after the eyes shut, overshoots, settles by about 12 f. Hooks start in motion and the camera follows an object. The acting system is in `src/videos/churchill/cast.ts` (`JACK_ACT`, `spring`, `blinkK`, `gazeAt`); copy it into new shorts. Check the soundtrack exists before showing a preview. See [[cartoon-short-continuity]] and [[cartoon-short-project]].
