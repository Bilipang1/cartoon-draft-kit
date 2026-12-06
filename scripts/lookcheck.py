"""Colour / light / texture check against the reference videos (step 4 of the repeat-issue plan, 2026-11-12).
Catches repeat issues 12 ("plain", "empty") and 13 ("colours off", "lighting off") with numbers, not adjectives.
  python scripts/lookcheck.py refs              -> measures the refs once, writes scripts/look_refs.json
  python scripts/lookcheck.py <video> [step_s]  -> PASS / FAIL per number vs the refs' 10th-90th percentile band
The refs are every video in "Reference videos (2 channels)" except the war one and the Olympic one (user, 2026-11-12).
Method from out/pudding/look/measure.py (r5)."""
import subprocess, glob, os, json, sys, numpy as np, cv2
REFS = "Reference videos (2 channels)"
SKIP = ("80 Victories", "Olympic")  # the war one, the Olympic one: not the bar
OUT = os.path.join(os.path.dirname(__file__), "look_refs.json")
W, H = 270, 480

def frames(path, times):
    for t in times:
        r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1", "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True)
        if len(r.stdout) == W * H * 3: yield t, np.frombuffer(r.stdout, np.uint8).reshape(H, W, 3)

def dur(p): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)

def stats(im):
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32); h, s, v = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
    L = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    sat = (s > 0.25) & (v > 0.2); n = max(1, sat.sum())
    share = lambda a, b: float(((h >= a) & (h < b) & sat).sum() / n)
    lap = np.abs(cv2.Laplacian(L, cv2.CV_32F))
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); neu = s < 0.2  # near-grey pixels show a colour cast
    cast = float((lab[..., 2] - 128)[neu].mean()) if neu.sum() > 100 else 0.0
    return dict(cast=cast, black=float(np.percentile(L, 5)), mid=float(np.percentile(L, 50)), white=float(np.percentile(L, 95)),
                contrast=float(np.percentile(L, 95) - np.percentile(L, 5)), sat=float(s[v > 0.2].mean()),
                yellow=share(45, 70), blue=share(170, 260), detail=float(np.median(lap[lap < 0.25])))

NAMES = dict(cast="colour cast (+ warm/sepia, - cool)", black="black point (darkest 5%)", mid="mid brightness", white="highlights (brightest 5%)", contrast="contrast",
             sat="saturation", yellow="yellow share", blue="blue share", detail="texture detail (plain = low)")

def main():
    if sys.argv[1] == "refs":
        R = []
        for p in sorted(glob.glob(f"{REFS}/*.mp4")):
            if any(k in p for k in SKIP): continue
            d = dur(p); R += [stats(im) for _, im in frames(p, [d * k / 13 for k in range(1, 13)])]
        Q = {k: [round(float(np.percentile([r[k] for r in R], q)), 4) for q in (10, 50, 90)] for k in R[0]}
        json.dump({"frames": len(R), "band": Q}, open(OUT, "w"), indent=1); print(len(R), "ref frames ->", OUT)
        for k, v in Q.items(): print(f"  {NAMES[k]:28s} p10 {v[0]:.3f}  p50 {v[1]:.3f}  p90 {v[2]:.3f}")
        return

    Q = json.load(open(OUT))["band"]; vid = sys.argv[1]; step = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
    S = [(t, stats(im)) for t, im in frames(vid, np.arange(0.5, dur(vid) - 0.2, step))]
    bad = 0
    print(f"{vid}: {len(S)} frames, one every {step:g} s, vs the refs' p10-p90 band")
    for k, (lo, med, hi) in Q.items():
        vals = np.array([s[k] for _, s in S]); m = float(np.median(vals)); out = float(((vals < lo) | (vals > hi)).mean())
        # FAIL = the video's typical frame sits outside the refs' band, or over 40% of its frames do
        ok = lo <= m <= hi and out <= 0.4
        # cast: the band is wide (refs mix warm and cool scenes), so the typical frame must sit within 3 of the refs' median.
        # shortcut: threshold tuned on 4 Pudding renders (r7 approved 1.4; r4 2.1; s12 r1 sepia 3.1 and r2 3.2 rejected); re-tune with more shorts
        if k == "cast": ok = abs(m - med) <= 3
        bad += not ok
        worst = sorted(((abs(s[k] - med), t) for t, s in S), reverse=True)[:3]
        print(f"  {'PASS' if ok else 'FAIL'}  {NAMES[k]:28s} ours {m:.3f}  refs {lo:.3f}-{hi:.3f} (p50 {med:.3f})  outside {out:.0%}"
              + ("" if ok else "  worst at " + ", ".join(f"{t:.1f}s" for _, t in worst)))
    print("RESULT:", "PASS" if not bad else f"FAIL ({bad})")
    print("  Not covered by numbers: 'dull', 'flat lighting', 'not like the refs'. Judge those on side-by-sides (sbs_sheet.py).")
    sys.exit(1 if bad else 0)

if __name__ == "__main__": main()
