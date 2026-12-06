"""usage: python scripts/imgdiff.py dirA dirB  -> per-file max / mean abs pixel diff (0-255) and % pixels changed > 8."""
import sys, os
import numpy as np
from PIL import Image
a, b = sys.argv[1], sys.argv[2]
worst = 0
for f in sorted(os.listdir(b)):
    pa, pb = os.path.join(a, f), os.path.join(b, f)
    if not f.endswith(".png") or not os.path.exists(pa): continue
    x = np.asarray(Image.open(pa).convert("RGB"), np.int16); y = np.asarray(Image.open(pb).convert("RGB"), np.int16)
    if x.shape != y.shape: print(f, "SIZE", x.shape, y.shape); worst = 999; continue
    d = np.abs(x - y).max(axis=2)
    pct = 100 * (d > 8).mean(); worst = max(worst, pct)
    print(f"{f:16s} max {d.max():3d}  mean {d.mean():.3f}  changed>8 {pct:.3f}%")
print("WORST changed%", round(worst, 3))
