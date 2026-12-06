# Cartoon draft kit

Bili's cartoon-short workflow for Claude Code, packed so a second person can make the **three.js drafts**:
flat 2D cartoon people in a 3D world, camera, staging, acting and timing on the real voice-over, played live in
**VideoHub** (no render) and rendered with **Remotion** when needed. The finished draft goes to Bili, who builds the
world in **Blender** and replays your camera, people and moving props onto it. You never need Blender.

```
script + VO ──► /cartoon-fast <name> ──► live draft in VideoHub ──► your notes, fixes ──► /send-draft <name> ──► zip to Bili ──► Blender
```

## What is inside
| path | what |
|---|---|
| `src/engine/` | the shared engine (people, motion, camera, look). **Never edit**: it must match Bili's copy. |
| `src/videos/_template_scenes/`, `_fast/` | the one-file-per-scene short template + the 10 tall-frame camera recipes |
| `src/videos/*` | every earlier short's code: reuse outfits, worlds, props (their audio is not included) |
| `scripts/` | new short, gates (camcheck, bugcheck, framecheck, plan_check), live page bundler, look sheets |
| `.claude/commands/` | `/cartoon-fast` (use this), `/cartoon-auto` (older, slower), `/send-draft` |
| `.claude/agents/` | planner, world, scene, builder, verifier agents the commands spawn |
| `.claude/skills/cartoon-refined-production/` | the rules (CORE, LESSONS, REPEAT_ISSUES, stages, memories) |
| `CLAUDE.md` | the engine rules Claude reads in every session here |

## Requirements
- Windows 10/11, [Git](https://git-scm.com), [Node.js 20+](https://nodejs.org), [Python 3.10+](https://python.org)
  (tick "Add to PATH"), [ffmpeg](https://www.gyan.dev/ffmpeg/builds/) on PATH, Chrome or Edge.
- [Claude Code](https://claude.com/claude-code) (desktop app or `claude` in a terminal). The pipeline spawns several
  agents: a whole film is a few million tokens, so a Max plan is realistic.
- [VideoHub](https://github.com/TensaikunYT/Videohub): clone it and run its `SETUP.cmd` (it installs its own Claude skill
  and the `hub_*` tools).

## Install
No GitHub account needed. Download it with git (so `git pull` gets Bili's updates later):

```powershell
git clone https://github.com/Bilipang1/cartoon-draft-kit.git
cd cartoon-draft-kit
```

Without git: on the repo page, **Code → Download ZIP**, unzip it (updates then mean downloading it again).

Put `cartoon-draft-kit-ref-sheets.zip` (Bili sends it separately: frames of the reference videos, never put them in git
or online) in that folder, then:

```powershell
powershell -ExecutionPolicy Bypass -File setup.ps1
```

**VideoHub:** Settings → Folders → add the `cartoon-draft-kit` folder with type **project**. Each short's live page
(`live/<name>.html`) is set as the project's page by Claude (`hub_project`) when the pipeline opens it.

Open Claude Code **in the `cartoon-draft-kit` folder** (desktop app: pick that folder; terminal: `claude` there). The
commands, agents and skill load from `.claude/` automatically; nothing goes into your global `~/.claude`.

## Make a draft
1. Put your inputs in place (lowercase name, e.g. `mirror`):
   - `out/mirror/SCRIPT.md`: the approved script
   - `public/mirror/voice.wav`: the voice-over
   - `public/mirror/words.json`: word timings (Whisper word-level JSON; ask Claude to make it from the wav)
2. In Claude Code: `/cartoon-fast mirror`. It stops for you at the hook pick and at the cast sheet (new outfits
   only); everything else runs by itself. Run it again to resume.
3. Watch the film in VideoHub, write notes on frames, click **Send to Claude**, paste into Claude Code.
4. When it is good: `/send-draft mirror` → `dist/mirror_draft_<date>.zip`. Send that zip to Bili.

Rules worth knowing before you start: props the story is *about* (the hook's object) are polished; everything else is a
true-size stand-in named `ph_<name>` and listed in `out/<name>/BLENDER_LIST.md`; Blender, sound and captions are Bili's.

## Updating
Bili pushes engine and rule changes here. Before each new short: `git pull`, then `npm ci` if `package-lock.json`
changed. Your shorts live in `src/videos/<name>/` and `out/`; don't commit them to this repo (send zips instead).

## For Bili: receiving a draft
Unzip into your `cartoon-short` folder (same layout: `src/videos/<name>`, `public/<name>`, `live/<name>.html`,
`out/<name>`), then `node scripts/live.mjs <name>` and point VideoHub's cartoon-short project at `live/<name>.html`.
`out/<name>/KIT_VERSION.txt` = the kit commit the draft was made on; if your engine changed since, re-run the gates
there first. Rebuild the kit after engine/rule changes: `bash make-cartoon-draft-kit.sh` (kept next to this repo on your PC, not in it), commit, push.
