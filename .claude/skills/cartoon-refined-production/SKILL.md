---
name: cartoon-refined-production
description: REFINED PRODUCTION (pipeline v2) for our cartoon story shorts ("2D characters in a colourful 3D world", three.js + Remotion, VideoHub live, Blender finish). The user gives an approved script + VO; agents plan, build the world and a live animatic, the user approves it, then sections are built behind scripted bug gates and locks. Use when the user says "refined production", "v2 pipeline", "cartoon-auto", or starts a new cartoon short from a VO under the new pipeline. The older cartoon-3d-short skill stays for older shorts.
---

# Cartoon 3D story short (three.js + Remotion)

Proven example: **The Bridge That Fell for a Song**. It is an original 67 s short about the 1831 Broughton bridge and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of your Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Script, voice and sound: `~/bridge-short/`.
- Style research: `references/`.

The style reference is a channel studied privately (`references/`: STYLE_BIBLE.md, reports/*.md, frames/).
- Those videos are private study material. Never upload, publish or send them.
- Never copy their scripts, characters or shots. Story, characters and voice are always OUR OWN.
- Never say the channel's name in a voice-over or description.

**THE SKILL GROWS, BY EDITING (user rules 2026-11-06 + 2026-11-11):** approved fixes become norms, but
`references/CORE.md` is edited in place, never appended to: a new lesson replaces or merges into the rule it touches,
and a reversed rule is deleted. At the end of each round, show the user the exact CORE line(s) you want to add or
change and write them only on their yes (fixes they approved in playback; never your own workarounds). Port
engine-level fixes into the shared engine `src/engine/` (only on the user's yes, with the engine check in the project CLAUDE.md) and note code gotchas under "Gotchas" below. Round notes stay in that
short's LOG.

**BLENDER: before any Blender script, still or render, also load the `blender-cartoon-look` skill and pass its gate (user rule 2026-11-19, every project; skip only when the user says "don't use the blender cartoon look skill"). Its rules beat BLENDER_LIST.md and any ported script.**

**HARD GATE: before planning, read ALL of these in full; every one is a live rule set you follow:**
1. `references/CORE.md` (the user's newest rules; wins where it says something different),
2. `references/LESSONS.md` (every rule from every build: Churchill, sniper, Egypt cat, Cat Army r1-r15, motion study),
3. every file in `references/memories/` (the user's craft rules: acting, continuity, dense world, pacing, sheets first, …).
4. `references/REPEAT_ISSUES.md`: the 17 problems the user has had to point out in 3+ shorts, and THE GATE (camcheck,
   render_qa, verifier by item number) that every render must pass before the user sees it.
Do not skim or skip 2 and 3 because CORE exists: most of the user's instructions live there.

User rules that apply:
- Subtitles only when the user asks (CORE §7). No other labels in the video.
- English only.
- Voice: one steady tone.
- Jokes are researched real facts.
- Mix: the user brings the music. SFX peaks -18 to -20 dBFS (CORE §7), voice unchanged.
- Final export 2K vertical: 1440x2560, `--scale 1.3333333333333333` (Remotion rejects 1.3333: non-integer height).
- An Opus verifier at HIGH effort (never max) checks every stage.
- Save after every step.
- "Just do it" once the script is approved.

## Pipeline (v2, agreed 2026-11-20)
The full plan, agent roles, files and build order: `.\out\pipeline\PIPELINE_v2.md`.
It wins over the older step list (kept below as "Pipeline v1" for the craft details each step still uses).
Short version: script + VO (user) → Planner (places, shot table, reuse-or-build per set) → World Builder (real world,
properly built) → live animatic in that world (camera, staging, key poses, VO line on screen; no render) → USER STOP 1
(approved shots locked; failing shots: re-plan → write back what I understood → user shows → park) → section builds
(never change camera / timing / staging; bug gate; ≤3 fix loops) → one Verifier pass (≤2 rounds) → USER STOP 2 → Blender
+ SFX + deliver. State lives in `out/<name>/` PLAN.md, STATE.json, locks.json, LOG.md, never only in chat.
Built (2026-11-20): run it with `/cartoon-auto <name>` (.claude/commands); agents in .claude/agents
(cartoon-planner, cartoon-world, cartoon-builder, cartoon-verifier). Each agent reads its stage file `references/stages/<stage>.md`
(GENERATED word for word by `node scripts/rules_split.mjs` from CORE / LESSONS / REPEAT_ISSUES / STYLE_BIBLE / memories via
`stages/TAGS.json`; after any rule edit re-run it, it fails on a new or changed rule until it is tagged). Tools in cartoon-short/scripts:
bugcheck.mjs (bug gate + locks), locks.mjs (fixed notes / approved shots -> locks), plan_check.mjs (PLAN.md vs VO + code),
moves_test.mjs (the camera-move library `src/engine/moves.ts`), motioncheck.py (verify step: the picture's measured motion vs
refs 21/22 from an every-frame livegrab; `--refs` re-measures the baseline in out/pipeline/motion_refs.json). Live page `?animatic=<name>` = shot number + VO line; hold "stand" =
stand-in prop.
Reference media (frames, sheets, ref2 sheets/npy) were NOT copied: use them from `.claude/skills/cartoon-refined-production/references/`.

## Pipeline v1 (older step list; craft details)
1. **Topic and facts.** Pick one surprising true story with a physical cause and effect (it should be visual), plus a simple everyday analogy that explains it.
   - Write the facts with their source at the top of `SCRIPT.md`.
2. **Script** (~3.7 words/s, 55-70 s).
   - **Voice:** the rules are `..\cartoon-voice\VOICE-CORE.md` (wins on any conflict).
     Reference material: `voice-dna.md` in the same folder. It has
     four templates, sentence frames, joke mechanics and a checklist, measured from the 17 ref2 transcripts, and it
     works for any niche. Never reuse a whole reference sentence.
   - Beat formula from the bridge short (a T1 variant):
   - **Hook:** the absurd fact in one line ("Seventy-four soldiers knocked down an iron bridge just by walking across it.").
   - **Setting:** year, place, pride.
   - **Action:** escalation over three or four beats, each a little bigger.
   - **Snap:** the moment it breaks.
   - **Deadpan double line:** "Luckily ... / Unluckily ...".
   - **Explanation:** one physics idea through an everyday analogy (the kid on a swing).
   - **Consequence:** the rule it created.
   - **Callback twist:** the ending.
   - Never describe on screen what the viewer already sees.
3. **Voice.** Record or generate `voice.wav`, then make its word timings `words.json` (any speech-to-text with word times).
   - Put them in the project folder, e.g. `~/bridge-short/voice/`.
   - Hand-fix the word timings. Everything is timed to words.json.
4. **Shot plan = the USER's plan.** The user gives the storyboard, the shots and the camera words. Build exactly
   that; never invent shots, camera moves, actions or extra scenes, and never plan before the user asks. If a shot
   is missing or unclear, ask. The template's placeholder shot is NOT a plan: replace it with the user's.
   Setup in `story.ts`: run `node scripts/new_short.mjs <name>` (copies the template `src/videos/_template/` + registers the composition; follow its README). The engine already carries the user's approved motion, camera tools and look (default = Harald final). Check every camera plan with `node scripts/camcheck.mjs <name>` (renders nothing). Import the shared engine `src/engine/` (its motion, camera and look carry the approved Harald, motion study and Weinsberg fixes); never copy or edit engine files inside a short. `new_short.mjs` registers the composition. The shot plan is the user's: write a shot into it only when the user is unsure, left it unspecified or tells you to, and mark every such shot as yours for their verdict. ONE agent builds the short.
   - `SHOTS`: id, a/b frames, light day/golden, crowd mode, `tau` story time.
   - `XFADE`: crossfades at place/time changes.
   - `FLASH_AT`: leave empty (bridge-era white flash; the refs have no full-screen flash).
   - `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`.
   - `KICKS`: impact flip-shakes.
   - `DOF`/`dofAt`: lens blur per beat.
   - `FOREGROUND`: near framing props.
   - Every visual reaction lands 0-3 frames before its word.
5. **World.**
   - `lights.ts`: LIGHTS plus the LOOK sky/river/cloud palette per light.
   - `shade.ts`: two-tone shading and `untone()`.
   - `build.ts`: town, houses and Kenney CC0 kit props, recoloured, with sight-line culling of anything blocking a camera.
   - `paint.ts`: HD Canvas2D painted textures with seams painted in as dark tints.
   - `world.ts`: sky shader, fog = horizon colour, river, per-frame posing, sun frozen per shot and camera-relative.
6. **Characters.**
   - `toon.ts`: the Canvas2D `Pen` drawing API, 600x1000 design canvas, soles at y = 975, bean heads, stick limbs, plum variable-width outline, face library.
   - `cast.ts`: camera-facing billboards, crowds, effect cards, blinks, walk cycles. All billboards go on the `NOINK` layer.
   - Camera moves round a near character: `put()` passes `turn` and `elDeg`, and every drawn part turns from that one angle (LESSONS.md §4b). Never add a part that turns on its own clamp or ramp. Check any change on the motion benchmark (standing and walking 360).
   - **HARD GATE: the turn sheet** (`src/TurnSheet.tsx`, register `<Name>Turn` with the short's cast): render its pages at lens 0/30/60 deg after every toon.ts change and before animating. Held props and capes must swing round with the body, hide behind it in the back view and never pop (LESSONS.md §19).
   - `cardshade.ts`: cards lit by the scene light, no emissive.
7. **Post** (`Bridge.tsx` + `ink.ts` + `lensblur.ts` + `grade.ts`).
   - Composer order (current engine): lens pre → lens main → InkPass → bloom → glow → NEUTRAL tone map → grade (MSAA 4). The ink runs after the blur, feathered by the circle of confusion.
   - Every pixel parameter scales with output height / 1920.
8. **Sound** (project `audio/`: copy `catarmy_sound.py` (SFX only, the user brings music); helpers timeline.py, sfx_gen.py, sfx.py, music.py, instruments.py, dsp.py, mix.py).
   - Event table → synthesized SFX plus an original score ducked under the voice.
   - Output: mix.wav (48 kHz, exact length), stems and cues.md.
   - Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.
9. **Look checks.** Run `node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5`.
   - Flicker: `python scripts/flicker_map.py clip.mp4 out_prefix 18 f0 f1` on every HOLD (z-fight shows there; moves
     always score high from texture strobing, so compare them against an approved clip's level instead).
   - First run the free audit: `BENCH_COMP=<Comp> BENCH_SHEET=<Sheet> BENCH_FRAMES=a,b,c python scripts/bench_render.py out/<name>/stills --quick`, then `python scripts/audit_frames.py out/<name>/stills`. Fix every FAIL before any verifier call.
   - Make side-by-sides against reference frames with `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
   - Send them to an Opus verifier at HIGH effort (never max): 1-3 images, a ≤150-word numbered fix list. At most 2 verifier rounds per clip unless the user asks for more: fix every HIGH/MED, then send. Audit frame grids of the WHOLE rendered video before delivery (CORE.md §1).
10. **Final render.**
    - Render in 300-frame chunks with a copy of `out/catarmy/r15/render_chunks.sh` (a full-length render eats all RAM). Each chunk is `npx remotion render src/index.ts <Comp> ... --codec h264 --crf 16 --scale 1.3333333333333333 --concurrency 2 --frames=a-b`, joined with the ffmpeg concat demuxer.
    - Mux with `-map 0:v:0 -map 1:a:0` (Remotion writes a silent audio track).
    - QA: `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json` checks every frame for black, white, frozen and pop frames, plus loudness and sheets.
    - Fix anything it finds, then run a deep Opus audit.
11. **Deliver.** SendUserFile the final mp4, update memory, write notes.

## Final look values (bridge after 4 verifier rounds; all in `templates/bridge/`)
History: the starting look values. New shorts import the shared engine `src/engine/` (step 4), which has moved on from these
(character builds, colour shares, lighting; see CORE.md). Use this section only to understand where values came from. Opus max scores at the end: colour day 7, golden 5-6,
lighting 5-6, ink 6, textures 5-6, characters 7, depth 6-7, composition 6-7 (from 5/3/4/5/4/7/4/6 at the start).
- **Light presets** (`lights.ts`, sun camera-relative and frozen per shot):
  - day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11] (cool tint ONLY in shade), sky
    top #3e7fd2 → horizon #b8d0ec, fog = horizon, 25→300 m, uSat 1.08, ~15 % blue haze past 60 m.
  - golden: az 6 / el 7 (backlit low sun), key toward #FFB36B ×1.5, violet-blue shade (facade ≈ #444380), sky
    #ffc47c → #8a6f8a, peach fog only past 50 m, sun disc #ffcf9e + bloom, contact blobs + real card shadows.
- **Albedos** (`paint.ts`/`build.ts`): muted brick / cream / ochre / terracotta houses with plinth, cornice, sills,
  hoods, door step, chimney + pot, heights 7 / 8.4 / 9.8 m; warm grey/beige stone (saturation −35 % from "storybook");
  ochre wood deck C* ~51-58 with near-black seams; iron dark and desaturated. Never lemon, never lavender lit faces.
- **Ink** (`ink.ts`): #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080x1920, creases ×0.8 from 35°, depth
  jumps from 1 %, fog tint 0.3 only far; character cards on layer `NOINK` (they carry their own plum ink).
- **Lens** (`lensblur.ts` + `dofAt` in story.ts): cInf px at 1080: hook/river CU 15-16, close-ups 12-14, MS 10-12,
  park 7, golden sway 5, wides/aerials 0. Focus on the eyes of the front row.
- **Post** (`Bridge.tsx`): bridge-era order (now lens → ink, see step 7); bloom thr 1.0, int .5, 6 levels, radius .6
  → NEUTRAL tone map → grade; MSAA 4. Film grain exists but is OFF (reference measures no grain; it quadruples the file size).
- **Characters** (`toon.ts`/`cast.ts`/`cardshade.ts`): bean heads h/w .94, plum ink #241726, eyes .26 W apart, no blush,
  14 expressions; adults 3.5 head-heights; walk bob 5 %, lean 1-7°, planted 0.8 m stride; blinks 0.5-2.3 s; tight
  contact shadow ~.5 under the feet + sun-direction tail by day; golden rim inner only (never an offset outer copy).
- **Camera** (`story.ts`): cuts on big jumps, smootherstep glides 18-40 f, every hold creeps (no static hold ≥4 f),
  flip kicks decaying over 7 f on impacts, 4-4.6° rolls, foreground props (`FOREGROUND`) in ~1/3 of shots.

## Texture / glow / cinematic-light pass (Cat Army r15, user-approved 2026-11-04)
Use when the user asks for "better textures", "soft glow", "ray tracing" or "cinematic lighting". Code lives in
`src/videos/catarmy/` (shade.ts, lights.ts, build.ts, Bridge.tsx); notes in `out/catarmy/LOG.md` round 15.
- **No SSAO, no grime** (the reference has none). "Ray tracing" = contact ramps + bounce + glow, never a dark AO wash.
- `shade.ts` twoTone: world-space painted detail (value noise on a `vWPos` varying). Walls: ~21 % blotch + mid + grain.
  Floors: hue-only variation (rose/warm, ≤4 % lightness, none within ~3-9 m of the lens): darkened sand reads as mud.
- Lit albedo sits in the Neutral tone-map shoulder, so scale detail ×(1 + 1.2·sunTerm) or it vanishes in sunlight.
- Violet contact ramp ~20 % over 1.2 m on vertical faces near the ground; +4 % sky light by height. Keep these terms
  normal-independent where thin ledges meet faces.
- `lights.ts`: day warm bounce [.06,.04,.015]; golden stays .04 (stronger browns the shade).
- `build.ts`: Phong specular (#7a6440, shininess 26) on gold/bronze keys only.
- `Bridge.tsx` `makeGlow`: a 2nd soft bloom (thr .85, int .3, 8 levels, radius .85). Fire sources get a ~2.8 m
  breathing halo + a floor light pool.
- Compare before/after at the SAME render scale (2K video and 0.5 stills differ in ink).
- **Gloss + character highlights are standard since Harald (2026-11-06):** `build.ts` GLOSS table (soft Phong sheen
  per material family, hot highlight on gold, polished floors; grass/foliage/cloth/cards matte) and robes/tunics
  drawn with `p.crescent` + lit-edge strip in front and side views. See LESSONS.md §9.

## Look targets (measured from the reference; see references/reports/)
- **Ink:**
  - World lines: about 3 px at 1080 wide, near-black #0b0a0c, nearly constant with distance. Silhouettes, depth jumps and normal creases only. No line on wall/floor joins or the horizon. Character cards are never outlined by the world ink.
  - Character ink: dark plum #201628-#2f1d28, thicker on the bottom/shadow side.
- **Colour:**
  - Day median luma ~.57. Non-ink p5 ~.23 (no crushed blacks). Lit chroma C* p90 ~55. Day sky top ~#5e93d9, horizon 1.28x brighter.
  - Golden: peach horizon #ffd08a, violet-blue shadows (never brown), backlit sun.
- **Depth:**
  - DOF on about 1/3 of screen time (CU, MS, inserts), cInf 10-16 px at 1080, focus on the eyes. Establishing and wide shots stay sharp.
  - Fog = horizon colour, 25→420 m day, 20→360 m golden.
  - Bloom only on HDR emissives: threshold 1.0.
- **Camera:**
  - Hard cuts on big jumps. Everything else is a smootherstep glide of 18-40 f, peak ≤ 25 px/f at 720p.
  - Every hold pushes in 0.15-0.35 %/f, with 0.6 %/f on punch words.
  - Rolls of 4-5°.
  - No hand-held float. Impact shakes flip sign every frame and decay over 7 f.
- **Characters:**
  - About 3.5 head-heights tall, legs 1.4 HH.
  - Stick limbs about 0.055 of head width, ink-dot hands.
  - Bean head (h/w ~0.93, narrower chin, pointier crown).
  - No blush or eye highlights. Faces at brightness ~.93.
  - Walk bob 3-7 %, lean 1-7°, planted feet.
  - Blinks every 0.5-2.3 s, lasting 4 f.

## Motion and timing targets (ref2: 17 user-supplied refs at 30 fps, 2026-11-03)
Material and full reports: `references/ref2/` (`index.txt`, `sheets/NN/sMM.jpg` = 2 s per sheet, frame =
(MM-1)*60 + row*10 + col; `words/NN.json` word timings; `reports/transitions.md`, `acting.md`, `timing.md`).
Videos live in the project's `Reference videos (2 channels)/`. Private study only, same rules as above.
- **Scene changes** (~13.6/min): 61 % are linear dissolves of ~8 f (p25 5, p75 12) riding a slow push. Fly-throughs
  (window, lens ring, hole) 19 of 224, 4-15 f. Object-follows are rare showpieces (5 in 17 videos, mostly in hooks):
  4 f to a 100-154 px/f peak, object held at 35-60 % W / 45-60 % H, ease-out 10-12 f, 31-42 f in all. Whips: 4 f to a
  ~300 px/f core, ~9 f heavy blur. Hard cuts only within one place or for time-jump montages.
- **No full-screen white flash anywhere.** Impacts get a local burst: a ring growing ×2.3 over 4 f; an additive star
  of about 1.3 head widths that shrinks 1→0.3 over 13 f; sparks for 12 f and debris for 15 f. Hold 1-2 identical
  frames before the strike, then shake ±2-4 px, flipping sign each frame, for 6-8 f. Smoke-puff wipe: the cloud
  fills the frame in 3 f and clears through puff-shaped holes in 3-5 f.
- **Timing:** each new picture starts about 5 f before its sentence's first word. Beats land −1 f (−3..0) from the
  word, and transitions start 3-7 f early so they end on it. Secondary FX trail +4..+8 f. A setup holds a median of
  58 f before the next change.
- **Hooks:** voice at f1-4, camera already moving in 8/17, the best ones fit 2-4 setups plus an impact on the word
  into the first 3 s.
- **Acting** (on ones, no squash/stretch):
  - Blinks are 3 f (half, shut as a line, half), with no lid overshoot and no brow dip, 25-60 f apart. A blink that
    hides an expression swap is 4 f, and the new face shows on the second shut frame.
  - Darts are 1-frame snaps of ~22 % of the eye width, only on beats. Pupils stay fixed through holds.
  - Accent head bob: up ~7 % of head height in 1 f, eased back over 4 f, peaking 2-4 f before the stressed word.
  - Startle take: 3 f, overshooting 22 %, settling over 7 f.
  - Hats stay rigid on the head and fly off only on impact (5 f rise, ~28 f float down).
  - Background crowds are frozen, with no blinks. Foreground groups react staggered 2-5 f.
  - Props are drawn big (a spear is 1.4 × body height).
  - **User decision 2026-11-03: KEEP blink and hat follow-through** (as in the Churchill `cast.ts`), even though
    these refs show none. Do not apply the refs' rigid-hat / no-overshoot blink rules.
- **Captions** (only when the user asks for them): 69 % one word, hard swap −0.6 f from the onset, no pop. The last
  caption holds across pauses. Heavy geometric Black weight with a cap height of ~54 px at 1080, a ~4 px black
  outline plus a soft drop shadow, centred at ~70 % of the height.
- **Voice/mix:** 3.7 words/s with under 1.5 s of total pauses. −14 LUFS, LRA ~2, −2 dBTP, near-mono bed about 15 dB
  under the speech. The user's quiet music level already matches the bed gap.

## Look-match loop (how the bridge look was reached; reuse for any "make it look like X" pass)
Multi-agent and expensive. NOT part of a normal short: use it only for a whole new art style, when the user asks.
1. **Measure the reference first.** One analysis agent per topic (motion, depth, textures, characters, lighting, outlines, grade), each writing numbers, not adjectives, to `references/reports/<topic>.md`. Shared brief: `compare/CONTEXT.md`. Reports are the source of truth for every agent after.
2. **Sandboxes, one owner per file.** Copy the project folder to `src/videos/<name>_{cam,world,mat,char,post}` with entries `src/sandboxes/<n>/index.tsx` (same `index.tsx` as main, only the import path changed). Ownership used for the bridge:
   - cam: story.ts (camera keys, cuts, kicks, DOF table, foreground props)
   - world: world.ts, lights.ts, shade.ts, grade.ts (sun, sky, fog, river, colour, grade)
   - mat: paint.ts, build.ts (painted textures, buildings, props)
   - char: toon.ts, cast.ts, cardshade.ts (character drawing, posing, card lighting, fx cards)
   - post: ink.ts, Bridge.tsx, lensblur.ts (outline pass, composer, lens blur, bloom)
   Agents only edit their own files in their own sandbox and render stills with `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx node scripts/bridge-stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. **Merge** with `python scripts/bridge_merge.py [cam,world,mat,char,post]` (backs main up to `backup/bridge_<time>/`, copies owned files only). Then `npx tsc --noEmit` (filter to the project folder), then **re-sync every sandbox from main** (`cp -f src/videos/<name>/* src/videos/<name>_<n>/`) before the next round.
4. **Verify** with a fresh Opus max agent: side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`), score each area out of 10 (colour day / golden, lighting, ink, textures, characters, depth, composition) plus a numbered fix list with frame numbers. Map each fix to the file owner and resume that owner's agent with SendMessage (keeps its context). Bridge scores: round 1 5/3/4/5/4/7/4/6 → round 2 5/4/5/6/4/7/6/6 → round 3 see notes.
5. Contracts between owners live in exported constants (e.g. `NOINK` layer from ink.ts, `dofAt`/`FOREGROUND` from story.ts, `LIGHTS`/`LOOK` from lights.ts). Changing a contract means telling every owner that reads it.

## Gotchas
- Kenney nature-kit materials are teal: recolour them by material name in build.ts.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking any camera ray.
- Ink in the same merged effect pass as DOF gets overwritten. Ink must be its own pass before the blur.
- Pixel-sized post parameters must scale with resolution: stills are at 0.5, the final at 1.333. R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- **Disk:** every Remotion bundle copies `public/` (~1.3 GB) into `the temp folder\remotion-webpack-bundle-*` and never deletes it. 60+ GB filled the system drive during the bridge passes and a render died with ENOSPC. Always render with `export TEMP='<big drive>/remotion-tmp' TMP='<big drive>/remotion-tmp'` (bridge-stills.mjs sets it itself) and ask the user before deleting old bundle folders in the shared the temp folder (auto mode blocks the sweep). <big drive>/remotion-tmp fills too (~500 folders / 110 GB after the 4 bridge rounds): when a project is finished and nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders there.
- `out/<name>/rN/` render media piles up ~500 MB per round (Cat Army: 6 GB by r15). After the user approves a final,
  clear old rounds' mp4/jpg/png/wav/npz only and keep their .md/.json/.txt/.sh/.log notes (user rule: never delete
  code or lessons).
- In JS strings write `"<big drive>/remotion-tmp"`, never `"<big drive>\remotion-tmp"` (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map 1:a:0`.
- Sub-agents can't write report files in this harness: ask them for a ≤150-word final message and save it yourself to `out/<name>/<n>/REPORT.md`.
- Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- 2K renders run ~4 fps (≈10 min for 67 s). Stills at 0.5 take 3-8 s each after a ~40 s bundle.
- Film grain at 2.5 % made the 2K file 910 MB instead of ~250 MB and will turn to mush on YouTube; the reference has none. Keep it off.
- Blender look pass (Ghost 2026-11-16, scripts in `out/ghost/blender/`):
  - A viewport `frame_change_pre` handler that re-applies shot state (Ghost's `ghost_frame`) also fires inside
    `render.render()` and physics bakes: unhook it in every script that renders or bakes, or crossfade layer 2 renders
    the outgoing shot's camera and rigid bodies explode.
  - Per-frame visibility passes switch retired stand-ins back on: give them a `keep_hidden` flag the pass honours.
  - Keys inserted only where a value changes get Bezier in-betweens: set CONSTANT on fades / swaps or they drift back.
  - Flat decals exported flush on walls (mirror text, menus, clocks) z-fight in Blender (three.js hid it with draw
    order): move each a few mm off its wall.
  - A Nishita sky with its sun disc on lights the world a second time: disc off when a Sun lamp is the key.
  - A builder that recreates materials resets look values set by later passes: read them from the scene.

## Readability traps the verifier caught (check every new prop/shot for these)
- **A swing drawn as one rope that disappears behind the kid reads as a HANGING.** Always two ropes to a wide plank
  with the kid between them (`swingKid` in toon.ts), and a frame whose legs clear the arc (A-frame at each end).
- Props or flotsam closer than ~2 m to a lens become huge cut-off blobs at the frame edge. When a camera moves, re-check
  every prop near its new position (the river cameras moved into the floating hats).
- A foreground bush cut by the frame edge reads as a "green ball"; a foreground prop must be recognisable or gone.
- Flags: red + yellow star/diamond reads as Vietnam's. Use a period-correct flag (St George's cross for England 1831).
- Painted signs lit by a side sun go grey-blue and unreadable: give the sign face an unlit material.
- Golden rim light done as an offset outer copy turns every hat into a picture frame: inner rim only, head/torso only.
- Balcony/railing rails at chest height through characters: put the lens ~2.5 m up so rails cross legs, not torsos.
- Flat holds read as freezes in QA (frozen span ≥12 f): every hold needs a creeping push-in.
