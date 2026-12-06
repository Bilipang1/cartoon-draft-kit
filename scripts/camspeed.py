"""Camera motion check on a rendered video (repeat issues 2 "camera stopping weirdly" and 9/10 "too fast / too slow", 2026-11-12).
  python scripts/camspeed.py refs            -> measures the refs once (adds "speed" to scripts/look_refs.json)
  python scripts/camspeed.py <video> [cuts]  -> STOP-STARTS (FAIL), jerks and speed vs the refs (judge). cuts = a,b,c frames to skip
NOT caught here (tested 2026-11-12): s3b's "camera stopping weirdly" (the picture moved 5-35 px/f over an empty lot; it read as
stopped because no subject was in frame) -> that is camcheck's EMPTY / TINY + the verifier. A pixel-speed freeze rule missed it and
flagged the approved r7, so it was dropped.
Speed = per-frame global motion (phase correlation, 270x480 luma) in px/f at 1080 wide. From out/pudding/look/smooth.py (r6)."""
import subprocess, sys, os, glob, json, numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__))
from lookcheck import REFS, SKIP, OUT
W, H = 270, 480

def speeds(vid):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"fps=30,scale={W}:{H},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32); win = cv2.createHanningWindow((W, H), cv2.CV_32F)
    sp = [0.0]
    for i in range(1, len(fr)):
        (dx, dy), r = cv2.phaseCorrelate(fr[i - 1], fr[i], win); sp.append(float(np.hypot(dx, dy) * 4) if r > 0.08 else -1.0)  # -1 = a cut / dissolve
    return np.array(sp)

def pct(sp): v = sp[sp >= 0]; return [round(float(np.percentile(v, q)), 2) for q in (50, 90, 99)]

def stop_starts(sp, skip):
    out, f = [], 1
    while f < len(sp) - 12:
        if sp[f] > 6 and 0 <= sp[f + 1] < 1:
            g = f + 1
            while g < len(sp) and 0 <= sp[g] < 1: g += 1
            if 2 <= g - f - 1 <= 9 and g < len(sp) and sp[g] > 6 and not (skip & set(range(f, g + 1))): out.append((f + 1, g - 1))
            f = g
        else: f += 1
    return out

if __name__ == "__main__":
    J = json.load(open(OUT))
    if sys.argv[1] == "refs":
        allsp = np.concatenate([speeds(p) for p in sorted(glob.glob(f"{REFS}/*.mp4")) if not any(k in p for k in SKIP)])
        J["speed"] = pct(allsp); json.dump(J, open(OUT, "w"), indent=1); print("refs speed p50/p90/p99 px/f:", J["speed"]); sys.exit(0)
    sp = speeds(sys.argv[1]); skip = set()
    for c in (sys.argv[2].split(",") if len(sys.argv) > 2 else []): skip.update(range(int(c) - 6, int(c) + 10))
    for f in range(len(sp)):
        if sp[f] < 0: skip.update(range(f - 3, f + 4))
    ss = stop_starts(sp, skip)
    jerk = sorted(((abs(sp[f] - (sp[f - 1] + sp[f + 1]) / 2), f) for f in range(2, len(sp) - 1) if f not in skip and min(sp[f - 1:f + 2]) >= 0), reverse=True)
    ours, refs = pct(sp), J.get("speed")
    print(f"{sys.argv[1]}: {len(sp)} frames")
    print(f"  {'FAIL' if ss else 'PASS'}  [2] STOP-STARTS (moving > 6 px/f, stops < 1 for 2-9 f, moves again): " + (", ".join(f"f{a}-{b}" for a, b in ss) or "none"))
    print("  judge [2] JERKS (speed spikes, px/f): " + ", ".join(f"f{f} {j:.0f}" for j, f in jerk[:8] if j > 8) or "none")
    print(f"  judge [9/10] SPEED p50/p90/p99 px/f: ours {ours}  refs {refs}  (the user's 'always moving' rule vs the refs' calmer camera: their call)")
    bad = len(ss)
    print("RESULT:", f"FAIL ({bad})" if bad else "PASS"); sys.exit(1 if bad else 0)
