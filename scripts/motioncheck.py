# Motion profile of a film's PICTURE vs refs 21/22 (2026-11-20). Judge report for the cartoon-verifier, never a FAIL:
# camcheck.mjs owns the hard camera checks from the camera track; this measures what is on screen (optical flow), the
# same way the refs were measured, so the numbers compare like for like.
#   python scripts/motioncheck.py <frames dir (livegrab f0000.jpg...) | video.mp4> <out.txt>
#   python scripts/motioncheck.py --refs     re-measure refs 21/22 -> out/pipeline/motion_refs.json (auto when missing)
# Per frame: pan (px/f at 1080 wide), zoom (%/f, + = forward), parallax (90th pct of residual flow, px/f = depth travel).
import sys, os, json, glob, cv2, numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REFS = {"21": "The Deadliest Sniper Never Used a Scope.mp4", "22": "Why Every Train Carries Sand.mp4"}
REF_JSON = os.path.join(ROOT, "out", "pipeline", "motion_refs.json")
W, H = 270, 480; S = 1080 / W
MOVE_PAN, MOVE_ZOOM, MOVE_PAR, WHIP, HOLD = 1.5, .08, 4, 60, 10

def frames_of(src):
    if os.path.isdir(src):
        for p in sorted(glob.glob(os.path.join(src, "f*.jpg"))):
            yield int(os.path.basename(p)[1:-4]), cv2.imread(p)
    else:
        cap = cv2.VideoCapture(src); i = 0
        while True:
            ok, fr = cap.read()
            if not ok: return
            yield i, fr; i += 1

def measure(src):
    ys, xs = np.mgrid[0:H, 0:W]
    mask = np.ones((H, W), bool); mask[int(.6 * H):int(.8 * H)] = False; mask[:int(.12 * H)] = False  # captions, HUD/watermark
    rx, ry = (xs - W / 2)[mask], (ys - H / 2)[mask]; r2 = rx * rx + ry * ry + 1e-6
    prev, pf, rows = None, None, []
    for f, fr in frames_of(src):
        g = cv2.cvtColor(cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        if prev is not None and f == pf + 1:  # only consecutive frames
            hist = abs(float(cv2.compareHist(cv2.calcHist([prev], [0], None, [32], [0, 256]), cv2.calcHist([g], [0], None, [32], [0, 256]), cv2.HISTCMP_CORREL)))
            fl = cv2.calcOpticalFlowFarneback(prev, g, None, .5, 3, 21, 3, 5, 1.1, 0)
            fx, fy = fl[..., 0][mask], fl[..., 1][mask]; dx, dy = np.median(fx), np.median(fy)
            zoom = float(np.median(((fx - dx) * rx + (fy - dy) * ry) / r2) * 100)
            par = float(np.percentile(np.hypot(fx - dx, fy - dy), 90) * S)
            # a hard cut changes the picture's tones; a whip only smears them (whips are counted as whips, never cuts)
            rows.append(dict(f=f, pan=float(np.hypot(dx, dy) * S), zoom=zoom, par=par, cut=bool(hist < .55)))
        prev, pf = g, f
    return rows

def runs(flags, rows, min_len):
    out, a = [], None
    for i, v in enumerate(flags + [False]):
        if v and a is None: a = i
        if not v and a is not None:
            if i - a >= min_len: out.append((rows[a]["f"], rows[i - 1]["f"]))
            a = None
    return out

def profile(rows):
    pan = np.array([r["pan"] for r in rows]); zm = np.array([r["zoom"] for r in rows]); par = np.array([r["par"] for r in rows])
    moving = (pan > MOVE_PAN) | (np.abs(zm) > MOVE_ZOOM) | (par > MOVE_PAR)
    cuts = [r["f"] for r in rows if r["cut"]]; joins = [c for i, c in enumerate(cuts) if i == 0 or c - cuts[i - 1] > 4]
    groups = []  # two tone breaks <= 15 f apart = a wipe / flash (in and out of white or steam), one = a hard cut
    for c in joins:
        if groups and c - groups[-1][-1] <= 15: groups[-1].append(c)
        else: groups.append([c])
    hard = [g[0] for g in groups if len(g) == 1]; wipes = [(g[0], g[-1]) for g in groups if len(g) > 1]
    holds = runs(list(~moving), rows, HOLD + 1)
    secs = len(rows) / 30
    return dict(frames=len(rows), moving_pct=round(moving.mean() * 100), pan_median=round(float(np.median(pan)), 1),
                pan_p90=round(float(np.percentile(pan, 90)), 1), forward_pct=round((zm > MOVE_ZOOM).mean() * 100),
                back_pct=round((zm < -MOVE_ZOOM).mean() * 100), parallax_median=round(float(np.median(par)), 1),
                whip_frames=int((pan > WHIP).sum()), cuts_per_min=round(len(hard) / secs * 60, 1),
                wipes=len(wipes), holds=len(holds), longest_hold=max([b - a + 1 for a, b in holds] or [0]),
                _holds=holds, _whips=runs(list(pan > WHIP), rows, 1), _joins=hard, _wipes=wipes)

def refs(force=False):
    if not force and os.path.exists(REF_JSON): return json.load(open(REF_JSON))
    d = os.path.join(ROOT, "Reference videos (2 channels)"); out = {}
    for k, v in REFS.items():
        p = profile(measure(os.path.join(d, v)))
        out[k] = {x: y for x, y in p.items() if not x.startswith("_")}
    os.makedirs(os.path.dirname(REF_JSON), exist_ok=True); json.dump(out, open(REF_JSON, "w"), indent=1)
    return out

def main():
    if sys.argv[1:] == ["--refs"]:
        print(json.dumps(refs(True), indent=1)); return
    if len(sys.argv) != 3: sys.exit(__doc__ or "usage: motioncheck.py <frames dir|video> <out.txt>")
    rows = measure(sys.argv[1])
    if len(rows) < 30: sys.exit(f"only {len(rows)} consecutive frame pairs: grab every frame (livegrab a-b:1)")
    p, R = profile(rows), refs()
    keys = [("moving_pct", "% frames moving"), ("pan_median", "pan median px/f (low = travels, not swings)"),
            ("pan_p90", "pan p90 px/f"), ("forward_pct", "% frames moving forward"), ("back_pct", "% frames moving back"),
            ("parallax_median", "parallax median (depth travel)"), ("whip_frames", "whip frames > 60 px/f"),
            ("cuts_per_min", "hard cuts / min"), ("wipes", "wipes / flashes"), ("holds", "holds > 10 f"),
            ("longest_hold", "longest hold f")]
    L = [f"MOTION PROFILE {sys.argv[1]}  ({p['frames']} frame pairs)  vs ref 21 Sniper / ref 22 Train Sand",
         f"{'':44}{'film':>8}{'ref21':>8}{'ref22':>8}"]
    L += [f"{lab:44}{p[k]:>8}{R['21'][k]:>8}{R['22'][k]:>8}" for k, lab in keys]
    L += ["", "JUDGE (CORE §3: one camera, whips only the rare option, calm holds only on a framed gag/reaction):",
          "  whip runs: " + (", ".join(f"f{a}-{b}" for a, b in p["_whips"]) or "none"),
          "  holds > 10 f: " + (", ".join(f"f{a}-{b}" for a, b in p["_holds"]) or "none"),
          "  hard cuts: " + (", ".join(f"f{c}" for c in p["_joins"]) or "none"),
          "  wipes / flashes: " + (", ".join(f"f{a}-{b}" for a, b in p["_wipes"]) or "none")]
    open(sys.argv[2], "w", encoding="utf-8").write("\n".join(L) + "\n"); print("\n".join(L))

if __name__ == "__main__":
    main()
