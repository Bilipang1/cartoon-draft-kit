# 30 fps glitch check of the benchmark test video: specs (30 fps, 180 frames), every frame through short_qa.py
# (black / unplanned white / frozen >= 12 f / pop frames, planned crossfades ignored) and a dense 1-frame 9-tile
# phase-correlation pass (push-in share, snaps) from audit_frames.py. PASS/FAIL table, exit 1 on any failure.
# Usage: python scripts/render_qa.py [video=out/bench/test.mp4] [outdir=out/bench/qa]
import json, os, re, subprocess, sys
import cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import audit_frames as af

vid = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "out/bench/test.mp4"))
out = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "out/bench/qa"))
os.makedirs(out, exist_ok=True)
meta = {"shots": [{"id": 1, "a": 0, "b": 60}, {"id": 2, "a": 60, "b": 120}, {"id": 3, "a": 120, "b": 180}], "xfade": af.XF}
json.dump(meta, open(os.path.join(out, "shots.json"), "w"))
rep = subprocess.run([sys.executable, os.path.join(ROOT, "scripts/short_qa.py"), vid, out, os.path.join(out, "shots.json")],
                     capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
res = []
spec = re.search(r"SPECS (\d+)x(\d+) (\d+)/(\d+) fps, (\d+) frames", rep)
fps = int(spec[3]) / int(spec[4]) if spec else 0
res.append(("fps / frames", f"{fps:g} / {spec[5] if spec else '?'}", "30 / 180", fps == 30 and spec and int(spec[5]) == 180))
fr = re.search(r"black (\[.*?\]); unplanned white (\[.*?\]); frozen spans >=12f (\[.*?\])", rep)
pops = re.search(r"POPS .*?: (\[.*?\])", rep)
for name, val in [("black frames", fr[1]), ("unplanned white frames", fr[2]), ("frozen spans >= 12 f", fr[3]), ("pop frames", pops[1])]:
    res.append((name, val, "[]", val == "[]"))

# dense motion: every frame, 9 tiles
fdir = os.path.join(out, "frames")
os.makedirs(fdir, exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, "-vf", "scale=540:960:flags=area", os.path.join(fdir, "%04d.png")], check=True)
frames = [(i, os.path.join(fdir, f"{i + 1:04d}.png")) for i in range(len(os.listdir(fdir)))]
mv = af.motion(frames)
push, (dur, peak, mid), snaps = af.glide_checks(mv)
res.append(("push-in frames (dense 9-tile)", f"{100 * push:.0f} %", ">= 65 %", push >= 0.65))
res.append(("shot-2 glide duration / peak", f"{dur} f, peak {peak} (centre {mid:.0f})", "18-28 f, peak +-4 f", 18 <= dur <= 28 and abs(peak - mid) <= 4))
res.append(("snaps (rest -> > 60 % peak in 1 f)", str(snaps or "none"), "none", not snaps))

for f in os.listdir(fdir): os.remove(os.path.join(fdir, f))
w0 = max(len(r[0]) for r in res)
for r in res: print(f"{r[0]:<{w0}}  {str(r[1]):<40} {r[2]:<20} {'PASS' if r[3] else 'FAIL'}")
fails = sum(not r[3] for r in res)
print(f"\n{len(res) - fails}/{len(res)} PASS  (full report: {os.path.join(out, 'report.md')})")
sys.exit(1 if fails else 0)
