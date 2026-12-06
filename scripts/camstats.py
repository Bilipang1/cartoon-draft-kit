"""Compare camera + framing numbers between shorts from camcheck STATS_DUMP files (2026-11-15).
usage: python scripts/camstats.py out/ghost/camstats/edison.txt out/ghost/camstats/pudding.txt ..."""
import sys, numpy as np
def load(p):
    R = [l.split() for l in open(p) if l.strip()]
    f = np.array([int(r[0]) for r in R]); tid = [r[1] for r in R]
    px, mv, pitch, fov, span, seen, back = (np.array([float(r[i]) for r in R]) for i in (4, 5, 6, 7, 8, 9, 10))
    return f, tid, px, mv, pitch, fov, span, seen, back
def stats(p):
    f, tid, px, mv, pitch, fov, span, seen, back = load(p); n = len(f); ok = px >= 0
    peaks = [i for i in range(1, n - 1) if ok[i] and px[i] > 25 and px[i] >= px[i - 1] and px[i] >= px[i + 1]]
    moves = [] ; [moves.append(i) for i in peaks if not moves or i - moves[-1] >= 12]
    takes = 1 + sum(tid[i] != tid[i - 1] for i in range(1, n))
    sp = span[span > 0]
    return {
      "length s": n / 30, "takes": takes, "s per take": n / 30 / takes,
      "camera moving % (>3 px/f)": 100 * np.mean(px[ok] > 3), "near-still % (<1 px/f)": 100 * np.mean(px[ok] < 1),
      "median px/f when moving": np.median(px[ok & (px > 3)]), "p90 px/f": np.percentile(px[ok], 90),
      "distinct moves / 10 s": 10 * len(moves) / (n / 30), "lens travel m/s": np.mean(mv[mv >= 0]) * 30,
      "hero size median (frame h)": np.median(sp), "hero big % (>0.45)": 100 * np.mean(span > 0.45), "hero tiny/none % (<0.14)": 100 * np.mean(span < 0.14),
      "empty % (nobody)": 100 * np.mean(seen == 0), "low angle % (look up >4 deg)": 100 * np.mean(pitch > 4), "aerial % (look down >30 deg)": 100 * np.mean(pitch < -30),
      "median fov": np.median(fov), "back view %": 100 * np.mean(back > 0),
    }
S = {p.split("/")[-1].split(".")[0]: stats(p) for p in sys.argv[1:]}
keys = list(next(iter(S.values())).keys()); names = list(S)
print(f"{'':32}" + "".join(f"{n:>10}" for n in names))
for k in keys: print(f"{k:32}" + "".join(f"{S[n][k]:>10.2f}" for n in names))
