> **Kit note (read first):** this is Bili's cartoon-short draft kit. You make the three.js draft (VideoHub live
> preview, Remotion for a draft render); Bili does Blender, sound and captions. "The user" in these rules = you, except
> where a rule is about the Blender finish. Never edit `src/engine/` or `src/videos/_fast/`: they must stay identical to
> Bili's copy or your draft will not open on his side. When a draft is ready run `/send-draft <name>`.
> **A new short from a script + voice-over** (whatever words the user uses): save the script to `out/<name>/SCRIPT.md`,
> the voice to `public/<name>/voice.wav` (convert with ffmpeg if it is mp3/m4a), run `python tools/words.py <name>`,
> then `/cartoon-fast <name>`. This overrides the /cartoon-auto routing line below. Practice short: `/cartoon-fast needle`.
>
> **Bili's taste** (weeks of his verdicts + the analysis why) is loaded below; it outranks your own instinct:

@taste/INDEX.md

# CARTOON-SHORT ENGINE — GOLDEN MASTER RULES (non-negotiable)

Remotion 4.0.535 + three.js project for the `cartoon-3d-short` skill.
**Shared engine (2026-11-11): `src/engine/`** — ONE copy, imported by every new short, never copied or edited inside a
short. Quality bar: the reference videos (except the war one and the Olympic one), then the user's approved Harald, Weinsberg and Pudding shorts; Cat Army ranks below those. The code was split out of `src/videos/catarmy/` on 2026-11-11 (Cat Army
rendering bit-identical (backup of the pre-split folder: `backup/catarmy_pre_engine_2026-11-11/`). Files: toon, act
(the motion engine: put, blinks, talking, listening, laughs, turns, cats, fx cards), camera (orbit/move/line/fly +
`timeline()` + `knotPath`), world, Bridge, build, paint, shade, cardshade, lights, ink, lensblur, grade, mouth, captions,
math, plug, look (per-short `plug.look`: lights / world look / grade), and the Harald ports: `gait` / `turnTo` / `sneakU`
(act), 3D sacks + swords (`sack3d`, `props3d`), the prop kit (`kit3d`), set dressing (`dress`), ref-07 trees (`trees3d`),
`volumetric` (not wired in yet), `interior` / `nightin` light presets, per-shot set groups (`ShotDef.hide` + `plug.GROUPS`),
the memory look (`plug.memAt`). From Pudding (2026-11-12): `arms` (designed shoulder-relative arm poses A / mixA / mir / mix2 + the approved
library: push, rest, reach, point, shrug, whisper, cupped yell, menace, talk, laugh-belly; use these, never pin hands to
3D points), `putSide` (a true profile card, e.g. a push) and `toCard` with a card scale (act). Pudding's approved lighting (2026-11-12): `surface` (reflectify sky / room fresnel reflections, carPaintMat,
carEnv, selfLit), `looks.PUDDING_LOOK` (grade, vignettes, per-light volumetric + glow via StoryLook.volumetricBy / glowBy)
and a per-shot CSS grade (`ShotDef.css`). All opt-in: the default stays Harald final. The approved Harald / Weinsberg fixes are always ON in the engine (there are no switches); the port list is
`out/engine/HARALD_PORT_LIST.md`.
**A new short**: `node scripts/new_short.mjs <name>` copies `src/videos/_template/` (story, cast, set, voice, plug,
Bridge + README) to `src/videos/<name>/` and registers composition `<Name>`. The engine gives every short the user's
approved MOTION (motion study r2-r12e + Harald: put, gait, turnTo, sneakU, walk step-beat, cape wind, skirt swing, laughs,
talking, 360 turns), CAMERA (move / line / fly / knotPath / onSph / sphOf / bez3 / tw, whips, dissolves, kicks, DOF,
motion blur) and LOOK (default = Harald final: Sicily light + grade, volumetric light shafts, day glow; Cat Army pins
`CAT_ARMY_LOOK` from `engine/looks.ts`). **Short check for any short:** `node scripts/camcheck.mjs <name>` (engine shorts) or `--src <story.ts>` (own-code
shorts like pudding), no render: the user's repeat issues (teleport, camera stops, framing, face cuts, clipping, sliding,
short takes; skill `references/REPEAT_ISSUES.md`). Exit 1 = FAIL.
**Engine changes** happen only in `src/engine/`, after the user approves them. After any engine edit run
`bash scripts/engine_check.sh` (tsc + 18 frames of the approved Pudding r7 + the 360 turn sheet `EngineTurn`: the
Harald, Weinsberg and Pudding casts standing and walking at -180..180 deg and lens heights 0/30/60, vs `out/engine/baseline`, made 2026-11-12):
0 % changed unless the change is meant to alter the look, and then show the user the before/after. Re-make the
baseline (`--baseline`) only after the user approves a look change. The old Cat Army baseline is
`out/engine/baseline_catarmy_20261111/`. Older shorts (harald, weinsberg, motion …) keep their own frozen
copies. Pudding (2026-11-11) draws its characters and motion from the engine (`engine/toon.ts`, `engine/act.ts` via
`pudding/cast.ts`) and its look files from `src/engine/`; its sets, town and story stay in `src/videos/pudding/`. `src/videos/bench/` is the older 180 f test bench: audit defaults only.
**Routing (user 2026-11-20):** a NEW short from a script + VO, however it is asked ("here is the script and VO, do the
work"), always runs `/cartoon-auto <name>`; the single-agent way below is only for notes and fixes on older shorts.
Built by ONE agent, except under `/cartoon-auto` (pipeline v2, user yes 2026-11-20): there the agents `.claude/agents/cartoon-{planner,world,builder,verifier}.md` build it, one at a time, each reading its stage file `references/stages/<stage>.md` instead of the hard gate below. These rules hold for every copy. Hard gate before planning: read in full the skill's `references/CORE.md` (newest rules; wins on any conflict),
`references/LESSONS.md` and every file in `references/memories/` — all three are live rules. The user gives the shot plan; never invent shots.
Niche: war and history story shorts in the reference channel's voice (rules: `../cartoon-voice/VOICE-CORE.md`; reference material: `../cartoon-voice/voice-dna.md`); made-up elements allowed.

**Born-lore style engine (user decision 2026-11-19):** `src/engine_bornlore/` is a separate copy of the engine for the
"born lore" style only (skill `born-lore-short`, folder `../niko-cartoon/`): real-person 3D heads (`head3d.ts`) on the
cartoon bodies. Born-lore shorts import it instead of `src/engine/`; changes there never touch the shared engine or its
baseline, and shared-engine changes are not ported into it unless the user asks.

## 1. Pass order (`ink.ts`, `lensblur.ts`, `Bridge.tsx`)
- Composer order: **lens pre → lens main → InkPass → bloom → NEUTRAL tone map → grade** (MSAA 4).
- The ink is its **own** pass. NEVER put DOF blur and the Laplacian/depth ink in the same `EffectPass` (the DOF
  erases the ink). Since round 1 (2026-11-03) it runs AFTER the lens blur: crisp lines over the bokeh, feathered
  (up to 6 px, 0.85 opacity) by the circle of confusion it reads from the lens each frame (`fx.ink.setLens`).
- Targets: ~70–74 % of 3D geometry edges carry a dark ink line (audit fails < 50 %), AND the background shows
  strong bokeh where `DOF` asks for it.
- Every pixel-sized parameter is specified at 1080x1920 and scales with output height / 1920.

## 2. 2D-in-3D character cards (`toon.ts`, `cast.ts`, `cardshade.ts`)
- Characters are flat 2D cards, **Y-axis billboards** (yaw toward the camera, never tilted into the ground), on the
  `NOINK` layer (they carry their own plum ink #241726).
- Cards are lit by the scene key light (`cardshade.ts`, no emissive) and cast real alpha-tested shadows onto the
  3D ground when the light preset says `actorShadow` (golden, night); contact pools under the feet always.
- Proportions: adults exactly **3.5 heads tall** (head + torso 1.1 + legs 1.4 HH), stick limbs ≈ 1/5 of a
  standard cartoon limb (≈ 0.058 of head width), the skill's **bean heads** (`headBlob`: pointed crown, fuller jaw,
  chin taper; sheet H/W 1.01-1.11). User decision 2026-11-03: keep the skill's character style.
- Micro-animation always on: idle breathing/bob, walk bounce 3–7 %, lean 1–7°, blinks every 0.5–2.3 s (blink and
  hat follow-through kept, user decision 2026-11-03), expression swaps hidden in a 4 f blink.
- Faces come from the 14-expression set (`Expr` in toon.ts): neutral, stern, grin, laugh, whistle, nervous, shock,
  relief, relief_open, dazed, pained, smile, smile_closed, lick.

## 3. 3D world and procedural paint (`world.ts`, `build.ts`, `paint.ts`)
- No bare primitive cubes/cylinders as set dressing. Buildings and props are detailed meshes (plinth, cornice,
  sills, chimneys, Kenney kit props recoloured) wrapped in HD Canvas2D textures from `paint.ts`: visible
  hand-painted wood grain, dark gaps between planks, cobblestone contrast, foliage gradients.
- The sight-line culler removes anything blocking a camera ray; nothing may sit between the lens and a face.

## 4. Colour and light (`lights.ts`, `shade.ts`, `grade.ts`)
- **Zero pure #000000** anywhere: world ink is a warm near-black (#160e12), darks are lifted (`lift`, grade knot).
- High saturation, warm highlights, **purple/violet-blue shadows** (never muddy brown or grey).
- Presets: `day`, `golden` (backlit low sun, peach horizon), `night` (deep night-blue, cool key, violet shade,
  faces kept readable). Night is still colourful, never a monochrome wash.

## 5. Camera physics (`story.ts`)
- Moves and shot changes are **~23 f symmetric smootherstep** eases (`glide`, eased crossfades). NEVER 3 f snaps.
- **≥ 65 % of frames** carry a continuous slow sub-pixel push-in (0.2–0.35 %/f, ~0.7 %/f on punch words).
- No hand-held float; impact kicks flip sign every frame and decay over 7 f; rolls 2–5°.
- **Two-point perspective**: `world.ts` keeps the lens level and frames up/down with a vertical lens shift
  (`projectionMatrix.elements[9]`, mirrored in ink.ts `p21`); only pitch past 35° is real tilt. A tilted lens makes
  walls converge while the upright card characters don't (user 2026-11-03: "the perspective ain't right").

## Checks (run before anything is called done)
1. `npx tsc --noEmit` — zero errors in the touched project.
2. Stills + audit views: `python scripts/bench_render.py <out>/stills --quick` (~1 min). On a copy set
   `BENCH_COMP`, `BENCH_SHEET` and `BENCH_FRAMES=a,b,c` (3 frames to audit per batch). The full mode's motion
   metrics are tied to the bench's 180 f timeline, so on a real short use `--quick` and judge camera on the video.
   Single stills: `BRIDGE_COMP=BenchShort node
   scripts/bridge-stills.mjs <prefix> <frames> <scale>`.
3. `python scripts/audit_frames.py <out>/stills` — fix every FAIL before spending a verifier call (ink coverage,
   DOF drop-off, black point / saturation / shadow hue, proportions, push + ease, obstruction). Free; loop on it.
4. Verifier: ONE fresh Opus sub-agent at HIGH effort (never max) on one side-by-side sheet (`scripts/sbs_sheet.py`, ours vs reference),
   7 domains, ≤150-word numbered fix list. At most 2 rounds per clip unless the user asks for more; fix every HIGH/MED, then send (CORE §1).
5. No sandboxes, no `bridge_merge.py`, no parallel fix agents. The skill's multi-agent look-match loop is only for a
   whole new art style, and only when the user asks for it.
6. Video: `python scripts/render_qa.py <video> <qa_dir>` (30 fps glitch check: black / white / frozen / pop frames).
7. THE GATE (skill `references/REPEAT_ISSUES.md`): camcheck PASS before any render for review; after it render_qa clean,
   lookcheck.py PASS, camspeed.py no stop-starts, handstrip.py sheets for every HANDS / PIN range looked at,
   and the verifier checks every one of the 17 repeat issues by number (2 rounds max). Nothing reaches the user before all of these pass.

## Housekeeping
- Render temp: (`REMOTION_TMP=out\remotion-tmp`); each bundle copies `public/` (~1.3 GB).
- Reference frames are private study material: never upload, publish or copy their characters/shots.
- Scratch `.ts` files inside `out/` break tsc: name them `.txt`.
- Cleanup after an approved final: move render media (mp4/jpg/png/wav/npz) and `out\remotion-tmp` to a
  `_delete_me_<date>` folder for the user to delete; never remove code, backups or .md/.json/.txt/.sh/.log notes.
