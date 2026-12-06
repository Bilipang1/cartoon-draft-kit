"""Flicker finder: pixels that jump and come back (I[t]-I[t-1] and I[t+1]-I[t] opposite, both > T, I[t+1]~I[t-1]).
usage: python scripts/flicker_map.py clip.mp4 out_prefix [T=18] [f0] [f1]
writes <out>_curve.txt (per-frame count) and <out>_map.jpg (accumulated heat over the worst frame's image)."""
import sys, cv2, numpy as np
src, out = sys.argv[1], sys.argv[2]
T = float(sys.argv[3]) if len(sys.argv) > 3 else 18
f0 = int(sys.argv[4]) if len(sys.argv) > 4 else 0
f1 = int(sys.argv[5]) if len(sys.argv) > 5 else 10**9
cap = cv2.VideoCapture(src); fr = []; n = 0
while True:
    ok, im = cap.read()
    if not ok or n > f1: break
    if n >= f0: fr.append((n, cv2.resize(im, (540, 960), interpolation=cv2.INTER_AREA)))
    n += 1
g = [cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) for _, im in fr]
heat = np.zeros_like(g[0]); rows = []
for i in range(1, len(g) - 1):
    a, b = g[i] - g[i - 1], g[i + 1] - g[i]
    m = (a * b < 0) & (np.abs(a) > T) & (np.abs(b) > T) & (np.abs(g[i + 1] - g[i - 1]) < T / 2)
    m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    heat += m; rows.append((fr[i][0], int(m.sum())))
with open(out + "_curve.txt", "w") as fh:
    for f, c in rows: fh.write(f"{f} {c}\n")
worst = max(rows, key=lambda r: r[1]); wi = [r[0] for r in rows].index(worst[0]) + 1
h = np.clip(heat / max(1, heat.max()) * 255 * 3, 0, 255).astype(np.uint8)
over = fr[wi][1].copy(); over[h > 20] = (0, 0, 255)
cv2.imwrite(out + "_map.jpg", np.hstack([fr[wi][1], over]))
top = sorted(rows, key=lambda r: -r[1])[:12]
print("worst frames:", top)
