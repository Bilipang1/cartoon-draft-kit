---
name: cartoon-short-render-memory
description: "Cartoon short 2K renders leak RAM/GPU per frame; render in 300-frame chunks, 2 tabs, NVIDIA GPU (user had to kill a RAM-eating render)"
metadata:
  type: feedback
---

On 2026-11-04 the user stopped a full-length 2K render because it was eating all of their RAM. They said to render "on a limit" and to "use my gpu as much as you want".

**Why:** a full-length render of the Cat Army short leaked about 35 MB of RAM per frame and climbed toward the 8 GB of GPU memory. The PC has 32 GB of RAM and an RTX 5050 Laptop GPU with 8 GB, plus an Intel UHD.

**How to apply:**
- Since 2026-11-17 two Claude accounts work in parallel: start every render as `bash scripts/render_lock.sh <render command>` in the background (cartoon-short/CLAUDE.md "Two accounts at once"), so only one render runs on the PC.
- Render with `out/catarmy/r12/render_chunks.sh`, or a copy of it:
  - bundle once
  - render 300-frame chunks with `--concurrency 2 --frames=a-b`, each chunk in a fresh browser
  - join them with the ffmpeg concat demuxer and `-c copy`
  - mux the audio, then run QA
- The chunk list must cover the last frame. The first run of the script dropped frames 1800-1815.
- Keep a RAM watchdog that kills `chrome-headless-shell` when free RAM drops below 3 GB.
- The Windows per-app GPU preference `GpuPreference=2` is set in HKCU\...\DirectX\UserGpuPreferences for the project's `chrome-headless-shell.exe`. It must be set again if `node_modules/.remotion` is reinstalled.

2026-11-30: headless Blender EEVEE had been running on the Intel UHD (no per-app GPU preference; the RTX 5050 sat at 1 %).
Fixed by HKCU\Software\Microsoft\DirectX\UserGpuPreferences "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" =
"GpuPreference=2;" — verified: a new `blender -b` EEVEE render reports "NVIDIA GeForce RTX 5050 Laptop GPU". User: "is it
blender job or your job huh?" = checking the render device is MY job: verify it (gpu.platform.renderer_get() after one
EEVEE frame) at the start of any render work, never wait to be told.

2026-12-01 (user: "If it's not that heavy then why not run multiple?"): render_lock.sh has a 2-slot mode. Small Blender
previews (33 % EEVEE blocking renders, collide.py) run with RENDER_LOCK_SLOTS=2, two at once (~3 GB GPU each of 8);
full/final/chunk renders keep the default single slot and wait until no preview runs. Backup
cartoon-short/scripts/render_lock.sh.bak_20261201_preslots.


Index note (moved from MEMORY.md 2026-12-01): 300-frame chunks, NVIDIA GPU; full renders one at a time via render_lock; small previews RENDER_LOCK_SLOTS=2 (two at once)
