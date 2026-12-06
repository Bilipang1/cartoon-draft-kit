# Cartoon draft kit

Bili's cartoon-short workflow for Claude Code, packed so a second person can make the **three.js drafts**:
flat 2D cartoon people in a 3D world, camera, staging, acting and timing on the real voice-over, played live in
**VideoHub** (no render) and rendered with **Remotion** when needed. The finished draft goes to Bili, who builds the
world in **Blender** and replays your camera, people and moving props onto it. You never need Blender.

```
script + VO ──► /cartoon-fast <name> ──► live draft in VideoHub ──► your notes, fixes ──► /send-draft <name> ──► zip to Bili ──► Blender
```

## Start here

**Install (one link):** [**Download the kit**](https://github.com/Bilipang1/cartoon-draft-kit/archive/refs/heads/main.zip)
→ right-click the zip → **Extract All** → double-click **`INSTALL.cmd`** → wait for **All done** →
double-click **Cartoon Kit** on your Desktop.

**Or let Claude do it:** open Claude Code (anywhere) and paste this:

```text
Install Bili's cartoon draft kit on this PC and get it ready. I'm not technical: do every step yourself and only
stop when I must click or sign in.
1. If Git is missing, install it: winget install -e --id Git.Git --accept-source-agreements --accept-package-agreements
2. Clone https://github.com/Bilipang1/cartoon-draft-kit.git to %USERPROFILE%\cartoon-draft-kit (git pull if it is already there).
3. If cartoon-draft-kit-ref-sheets.zip is in my Downloads or on my Desktop, leave it there (the installer finds it).
4. Run: powershell -NoProfile -ExecutionPolicy Bypass -File "%USERPROFILE%\cartoon-draft-kit\tools\install.ps1"
   It takes 10-20 minutes. If a step fails, read the error, fix it and run it again.
5. When it says "All done", tell me in two lines: close this Claude, open "Cartoon Kit" on my Desktop, and type
   /cartoon-fast needle to make the practice video.
```

**Make a video (paste into Cartoon Kit, fill in the two lines):**

```text
New short. Name: <one lowercase word, e.g. mirror>
Voice-over file: <drag the audio file here>
Script:
<paste the script>

Set it up (script to out/<name>/SCRIPT.md, voice to public/<name>/voice.wav, words with tools/words.py) and run
/cartoon-fast <name>. Follow Bili's taste in taste/INDEX.md. Ask me only at the hook pick and the cast sheet, show
me the live draft in VideoHub, and when I say it's good run /send-draft <name> and tell me where the zip is.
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
| `taste/` | Bili's taste: weeks of his verdicts with the reason for each (`memories/`), the reference analysis behind them (`analysis/`: why each ref shot works, camera, acting, light, motion, look, script voice) and every finished short's round-by-round notes (`history/`). `taste/INDEX.md` loads in every session. |
| `samples/needle/` | the 26-second practice short (script, test voice, word timings); setup puts it in place |

## Install (one click)
1. On this page click the green **Code** button → **Download ZIP**. Right-click the zip → **Extract All**.
2. Double-click **`INSTALL.cmd`** in the extracted folder. Leave the window open until it says **All done**
   (10-20 minutes the first time; say Yes if Windows asks for permission).
3. Double-click **Cartoon Kit** on your Desktop. The first time, Claude asks you to sign in: do it in the browser.

It installs only what is missing (Git, Node.js, Python, ffmpeg, Claude Code), puts the kit in
`%USERPROFILE%\cartoon-draft-kit`, and adds it to your VideoHub (VideoHub must already be installed). Running it again is safe. You need Windows 10/11 and a
Claude subscription: a whole film is a few million tokens, so a Max plan is realistic.

**Updates:** double-click **Update Cartoon Kit** on the Desktop.

**Reference sheets** (frames of the reference videos, not on GitHub): if Bili gives you
`cartoon-draft-kit-ref-sheets.zip`, put it in Downloads and double-click `INSTALL.cmd` again. Without it everything
works, but the planner and verifier can't compare against the reference frames.

## Make a draft
**Try the practice short first:** in Claude Code type `/cartoon-fast needle`. It is a 26-second true story (Newton's
needle behind his eye) with its script, a test voice and word timings already in place (`out/needle/SCRIPT.md`).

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
