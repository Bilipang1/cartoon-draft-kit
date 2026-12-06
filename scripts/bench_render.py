# Renders everything audit_frames.py reads for a benchmark project (main or a sandbox), in ONE Remotion bundle:
#   <out>/shot1..3.png              full look, 1080x1920 (frames SHOT_FRAMES)
#   <out>/{geo,mask,occ,normals}_shotN.png  audit views (geo = no ink/no lens, mask = cards on green,
#                                   occ = + black world, normals = world as view normals = true geometry edges)
#   <out>/c/x_<f>.jpg               contact frames 0,3,..,177 at 540x960 (+ c/mask_<f>.png, c/occ_<f>.png, occ_log.txt)
#   <out>/contact.png               10 x 6 contact sheet of the 60 frames
#   <out>/motion.mp4                all 180 frames at 540x960 (frame-to-frame 9-tile motion audit)
#   <out>/sheet.png                 BenchSheet model sheet (14 expressions)
# Env: BENCH_COMP / BENCH_SHEET (composition ids), BENCH_FRAMES=30,105,160 (the 3 audited frames)
# Usage: python scripts/bench_render.py [out_dir=out/bench/stills] [entry=src/index.ts] [--quick]
#   --quick: shot stills, views and sheet only (no contact frames, no motion video): ~1 min instead of ~8
import json, os, shutil, subprocess, sys
import cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
QUICK = "--quick" in sys.argv
OUT = os.path.abspath(args[0] if args else os.path.join(ROOT, "out/bench/stills"))
ENTRY = args[1] if len(args) > 1 else "src/index.ts"
COMP, SHEET = os.environ.get("BENCH_COMP", "BenchShort"), os.environ.get("BENCH_SHEET", "BenchSheet")  # copies of bench register their own ids
SHOT_FRAMES = [int(f) for f in os.environ.get("BENCH_FRAMES", "30,105,160").split(",")]  # 3 frames, one per audited shot
CONTACT = list(range(0, 180, 3))
P = lambda v: {"post": {"view": v}}
if os.path.isdir(os.path.join(OUT, "c")): shutil.rmtree(os.path.join(OUT, "c"))  # never audit stale frames
if os.path.exists(os.path.join(OUT, "motion.mp4")): os.remove(os.path.join(OUT, "motion.mp4"))
os.makedirs(os.path.join(OUT, "c"), exist_ok=True)

jobs = [{"comp": COMP, "prefix": os.path.join(OUT, f"{v or 'full'}_"), "frames": SHOT_FRAMES, "scale": 1, "png": True, **({"props": P(v)} if v else {})}
        for v in [None, "geo", "mask", "occ", "normals"]]
jobs.append({"comp": SHEET, "prefix": os.path.join(OUT, "sheet_"), "frames": [0], "scale": 1, "png": True})
if not QUICK:
    jobs += [{"comp": COMP, "prefix": os.path.join(OUT, "c/x_"), "frames": CONTACT, "scale": 0.5},
             {"comp": COMP, "prefix": os.path.join(OUT, "c/mask_"), "frames": CONTACT, "scale": 0.5, "png": True, "props": P("mask")},
             {"comp": COMP, "prefix": os.path.join(OUT, "c/occ_"), "frames": CONTACT, "scale": 0.5, "png": True, "props": P("occ")},
             {"comp": COMP, "video": os.path.join(OUT, "motion.mp4"), "scale": 0.5}]
spec = os.path.join(OUT, "jobs.json")
json.dump({"entry": ENTRY, "jobs": jobs}, open(spec, "w"))
r = subprocess.run(["node", "scripts/bench-jobs.mjs", spec], cwd=ROOT, capture_output=True, text=True, encoding="utf-8", errors="replace")
open(os.path.join(OUT, "occ_log.txt"), "w", encoding="utf-8").write(r.stdout)
if r.returncode: sys.exit(f"render failed: {r.stderr[-3000:]}")

for v in [None, "geo", "mask", "occ", "normals"]:
    for i, f in enumerate(SHOT_FRAMES):
        shutil.move(os.path.join(OUT, f"{v or 'full'}_{f}.png"), os.path.join(OUT, f"{v + '_shot' if v else 'shot'}{i + 1}.png"))
shutil.move(os.path.join(OUT, "sheet_0.png"), os.path.join(OUT, "sheet.png"))
if not QUICK:
    tiles = []
    for f in CONTACT:
        im = cv2.resize(cv2.imread(os.path.join(OUT, f"c/x_{f}.jpg")), (216, 384))
        cv2.putText(im, str(f), (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        tiles.append(im)
    cv2.imwrite(os.path.join(OUT, "contact.png"), np.vstack([np.hstack(tiles[r * 10:(r + 1) * 10]) for r in range(6)]))
print("rendered ->", OUT, "(quick)" if QUICK else "")
