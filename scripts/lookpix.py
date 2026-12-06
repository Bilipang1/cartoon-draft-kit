"""Pixel pass over EVERY grabbed frame of a look (scripts/look.mjs): what eyes miss between two frames.
usage: python scripts/lookpix.py <dir of fNNNN.jpg>      (writes <dir>/LOOK.txt)      |  python scripts/lookpix.py --selftest
JUDGE lines, as frame ranges (open the frames; a planned impact kick or flash is fine, anything else is a bug):
  FLICKER  pixels that jump and come back within 3 frames (flicker_map.py's test) on > FLICK % of the frame, or on
           > REPEAT % two frames running (a moving ink line trips a pixel once; a flickering surface trips it again)
  POP      the same on > 25 % of the frame: the whole picture flashes / pops for one frame
  WHITE    > 50 % of the pixels blown out (luma > 245)        BLACK   mean luma < 10
  FROZEN   > 10 frames in a row with no pixel change (nothing moves: camera AND cast)
Proof (2026-11-20, bunker at scale 0.25): the rejected section A (backup/bunker_A2_20261120_2111, user note #3 "f165
flicker": the lawn / paving swapping every frame) flags 159-173; the fixed take reads 1-4 % / under 1.6 % and stays clean.
shortcut: a moving camera alone gives 1-4 %, so a flicker on under ~8 % of the frame is left to the eyes on the sheets;
re-tune here when an approved take is flagged or a noted flicker is missed."""
import sys, os
import numpy as np
from PIL import Image

T, FLICK, REPEAT, POP = 14.0, 8.0, 2.0, 25.0


def scan(frames):
    """frames: [(number, HxW float32 luma)] in order -> {kind: [frame numbers]}"""
    hits = {k: [] for k in ("FLICKER", "POP", "WHITE", "BLACK", "FROZEN")}
    still, prev = 0, None
    for i, (n, g) in enumerate(frames):
        if (g > 245).mean() > 0.5: hits["WHITE"].append(n)
        if g.mean() < 10: hits["BLACK"].append(n)
        if i:
            still = still + 1 if np.abs(g - frames[i - 1][1]).mean() < 0.05 else 0
            if still > 10: hits["FROZEN"].append(n)
        if 0 < i < len(frames) - 1:
            a, b, c = g - frames[i - 1][1], frames[i + 1][1] - g, frames[i + 1][1] - frames[i - 1][1]
            m = (a * b < 0) & (np.abs(a) > T) & (np.abs(b) > T) & (np.abs(c) < T / 2); pct = 100 * m.mean()
            if pct > POP: hits["POP"].append(n)
            elif pct > FLICK or (prev is not None and 100 * (m & prev).mean() > REPEAT): hits["FLICKER"].append(n)
            prev = m
    return hits


def ranges(ns):
    out, s = [], None
    for i, n in enumerate(ns):
        if s is None: s = n
        if i + 1 == len(ns) or ns[i + 1] - n > 2: out.append(str(s) if s == n else f"{s}-{n}"); s = None
    return out


def selftest():
    base = np.full((48, 27), 120, np.float32); fr = [(i, base + i * 0.2) for i in range(30)]  # a slow drift: clean
    assert not any(scan(fr).values()), scan(fr)
    fl = [(n, g.copy()) for n, g in fr]; fl[10][1][:12, :12] += 60  # a patch (11 % of the frame) flashes for one frame
    assert scan(fl)["FLICKER"] == [10], scan(fl)
    sm = [(n, g.copy()) for n, g in fr]
    for k in (10, 12, 14): sm[k][1][:6, :7] += 60  # a small patch (3 %) that keeps flickering
    assert scan(sm)["FLICKER"] == [11, 12, 13, 14] and not scan(sm)["POP"], scan(sm)
    pop = [(n, g.copy()) for n, g in fr]; pop[12] = (12, pop[12][1] + 90)  # the whole frame flashes
    assert scan(pop)["POP"] == [12], scan(pop)
    cut = [(n, g + (80 if n >= 15 else 0)) for n, g in fr]  # a hard cut jumps and stays: not a flicker
    assert not scan(cut)["FLICKER"] and not scan(cut)["POP"], scan(cut)
    assert scan([(i, np.full((48, 27), 252, np.float32)) for i in range(3)])["WHITE"] == [0, 1, 2]
    assert scan([(i, base) for i in range(14)])["FROZEN"] == [11, 12, 13]
    assert ranges([3, 4, 5, 9, 20, 22]) == ["3-5", "9", "20-22"]
    print("lookpix selftest OK")


if __name__ == "__main__":
    if sys.argv[1] == "--selftest": selftest(); sys.exit(0)
    d = sys.argv[1]
    names = sorted(x for x in os.listdir(d) if x.startswith("f") and x.endswith(".jpg"))
    frames = [(int(x[1:-4]), np.asarray(Image.open(os.path.join(d, x)).convert("L"), np.float32)) for x in names]
    hits = scan(frames)
    lines = [f"lookpix {d}: {len(frames)} frames f{frames[0][0]}-f{frames[-1][0]}", "JUDGE (open these frames):"]
    lines += [f"  {k:8s}{' '.join(ranges(v)) if v else 'none'}" for k, v in hits.items()]
    open(os.path.join(d, "LOOK.txt"), "w").write("\n".join(lines) + "\n"); print("\n".join(lines))
