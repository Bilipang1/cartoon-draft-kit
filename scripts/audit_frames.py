# Quantitative look/motion audit of the 3-shot benchmark against reference frames. Prints a PASS/FAIL table and writes
# <stills>/audit.json. Inputs come from scripts/bench_render.py:
#   shotN.png (full look), geo_shotN.png (no ink, no lens), mask_shotN.png (cards only on #00ff00),
#   occ_shotN.png (cards + world drawn #000), c/x_<f>.jpg + c/mask_<f>.png + c/occ_<f>.png (every 3rd frame),
#   normals_shotN.png (world as view normals = true geometry edges), motion.mp4 (all 180 frames, 540x960),
#   occ_log.txt (AUDIT_CLIP lines: lens inside a prop/house), sheet.png (14-expression model sheet).
# Usage: python scripts/audit_frames.py [stills_dir=out/bench/stills]   (exit code 1 if any metric fails)
import glob, json, math, os, re, sys
import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "out/bench/stills"))
REF_DIR = ".claude/skills/cartoon-refined-production/references/frames"
# 6 references: two day, two sunset, two night (private study frames, never published)
REFS = ["short13_0060", "short12_0060", "short13_0180", "short19_0180", "short03_0180", "short10_0180"]
SHOT_LIGHT = ["day", "golden", "night"]
STEP = 3  # contact frames are every 3rd frame
GLIDE = (78, 101)  # shot 2 camera glide (story.ts)
XF = [(48, 72), (108, 132)]  # eased crossfades (story.ts XFADE)

rows, data = [], {}


def row(name, value, target, ok):
    rows.append((name, value, target, "SKIP" if ok is None else "PASS" if ok else "FAIL"))
    data[name] = {"value": value, "target": target, "pass": None if ok is None else bool(ok)}


def load(p, size=None):
    im = cv2.imread(p, cv2.IMREAD_COLOR)
    if im is None: sys.exit(f"missing {p} (run scripts/bench_render.py)")
    return cv2.resize(im, size, interpolation=cv2.INTER_AREA) if size else im


def luma(im): return cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255


def green(im):  # audit background (#00ff00)
    b, g, r = [im[..., i].astype(int) for i in range(3)]
    return (g > 200) & (r < 70) & (b < 70)


def chars(mask_im): return ~green(mask_im) & ~black(mask_im)  # cards only (a stray black mesh is not a card)


def black(im): return im.max(axis=2) < 10


def faces(mask_im):
    """bright, unsaturated card regions (skin) of at least a few px, thin belts removed by an opening"""
    h = cv2.cvtColor(mask_im, cv2.COLOR_BGR2HSV)
    m = (chars(mask_im) & (h[..., 2] > 150) & (h[..., 1] < 140)).astype(np.uint8)
    k = max(3, mask_im.shape[0] // 160) | 1
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((k, k), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m)
    return [(lab == i) for i in range(1, n) if st[i, cv2.CC_STAT_AREA] > mask_im.size / 3 * 4e-4]


# ---------------- 1. ink edge coverage ----------------
def ink_pixels(im):
    """dark line pixels: dark (luma < .2) and clearly darker than their 9 px neighbourhood"""
    L = luma(im)
    med = cv2.medianBlur((L * 255).astype(np.uint8), 9).astype(np.float32) / 255
    return (L < 0.2) & (med - L > 0.06) | (L < 0.09)


def coverage(edges, ink, r):
    if edges.sum() == 0: return float("nan")
    near = cv2.dilate(ink.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))) > 0
    return float((edges & near).sum() / edges.sum())


def region_edges(im):
    """colour-region boundaries with thin lines removed first (works on any frame, ours or a reference)"""
    k = max(5, im.shape[0] // 270) | 1
    sm = cv2.medianBlur(im, k)
    sm = cv2.bilateralFilter(sm, 9, 40, 9)
    e = cv2.Canny(cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY), 40, 100) > 0
    return e


def ink_image_only(im):
    r = max(3, im.shape[0] // 400)
    return coverage(region_edges(im), ink_pixels(im), r)


# ---------------- 3. colour ----------------
def colour_stats(im):
    L = luma(im) * 255
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
    p1 = float(np.percentile(L, 1))
    pure = float(black(im).mean())
    sat = float(hsv[..., 1].mean() / 255)
    lo, hi = np.percentile(L, 10), np.percentile(L, 35)
    sel = (L >= lo) & (L <= hi) & (hsv[..., 1] > 25)
    ang = hsv[..., 0][sel] * 2 * math.pi / 180  # OpenCV hue 0..180 -> radians
    w = hsv[..., 1][sel]
    hue = float((math.degrees(math.atan2((np.sin(ang) * w).sum(), (np.cos(ang) * w).sum())) + 360) % 360) if sel.any() else float("nan")
    return p1, pure, sat, hue


# ---------------- 5. 9-tile phase correlation ----------------
def motion(frames):
    """per frame pair: fit d = s*p + w*perp(p) + t to the 9 tile shifts (zoom, roll, pan), worst tiles dropped (walking
    cards). Returns [(f, zoom per frame, speed px/f @1080 = zoom + roll at the tile ring + pan)]"""
    out = []
    prev = None
    for f, p in frames:
        g = luma(load(p)).astype(np.float64)
        if prev is not None:
            H, W = g.shape
            th, tw = H // 3, W // 3
            win = cv2.createHanningWindow((tw, th), cv2.CV_64F)
            P, Q = [], []
            for r in range(3):
                for c in range(3):
                    a = prev[1][r * th:(r + 1) * th, c * tw:(c + 1) * tw]
                    b = g[r * th:(r + 1) * th, c * tw:(c + 1) * tw]
                    (dx, dy), resp = cv2.phaseCorrelate(a, b, win)
                    if resp > 0.03:
                        P.append(((c + 0.5) * tw - W / 2, (r + 0.5) * th - H / 2)); Q.append((dx, dy))
            if len(P) >= 4:
                P, Q = np.array(P), np.array(Q)
                for _ in range(3):  # least squares, then drop the worst tile
                    A = np.zeros((2 * len(P), 4)); A[0::2, 0] = P[:, 0]; A[1::2, 0] = P[:, 1]; A[0::2, 1] = -P[:, 1]; A[1::2, 1] = P[:, 0]
                    A[0::2, 2] = 1; A[1::2, 3] = 1
                    sol, *_ = np.linalg.lstsq(A, Q.reshape(-1), rcond=None)
                    res = np.linalg.norm((A @ sol).reshape(-1, 2) - Q, axis=1)
                    if len(P) <= 5 or res.max() < 1.5: break
                    keep = res < res.max(); P, Q = P[keep], Q[keep]
                k, ring = 1080 / W / (f - prev[0]), math.hypot(W, H) / 3
                out.append((prev[0], sol[0] / (f - prev[0]), (abs(sol[0]) * ring + abs(sol[1]) * ring + math.hypot(sol[2], sol[3])) * k))
        prev = (f, g)
    return out


def video_frames(vid, tmp):
    """all frames of a video as PNGs in tmp (ffmpeg), [(index, path)]"""
    import subprocess
    os.makedirs(tmp, exist_ok=True)
    for f in glob.glob(os.path.join(tmp, "*.png")): os.remove(f)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", vid, os.path.join(tmp, "%04d.png")], check=True)
    return [(i, os.path.join(tmp, f"{i + 1:04d}.png")) for i in range(len(glob.glob(os.path.join(tmp, "*.png"))))]


def glide_checks(mv, glide=GLIDE):
    """(push share, glide (dur, peak frame, centre, symmetry), snaps) from per-frame motion"""
    push = sum(0.0005 <= s <= 0.02 for _, s, _ in mv) / max(len(mv), 1)
    sp = {f: v for f, _, v in mv}
    win = [f for f in sorted(sp) if glide[0] - 8 <= f <= glide[1] + 8]
    base = float(np.median([sp[f] for f in sorted(sp) if glide[0] - 14 <= f < glide[0] - 2] or [0]))
    ex = np.array([max(0.0, sp[f] - base) for f in win])
    sm = np.convolve(ex, np.ones(3) / 3, mode="same")  # 3 f box: walking cards add per-frame jitter
    act = [f for f, v in zip(win, sm) if v > 0.15 * sm.max()] if len(sm) and sm.max() > 0 else []
    dur = act[-1] - act[0] + 1 if act else 0
    peak = win[int(np.argmax(sm))] if act else 0
    mid = (act[0] + act[-1]) / 2 if act else 0
    allv = [sp[f] for f in sorted(sp)]
    pk = max(allv)
    snaps = [sorted(sp)[k] for k in range(1, len(allv)) if allv[k - 1] < 0.1 * pk and allv[k] > 0.6 * pk]
    return push, (dur, peak, mid), snaps


def main():
    shots = [load(os.path.join(D, f"shot{i}.png")) for i in (1, 2, 3)]
    refs = [load(os.path.join(REF_DIR, n + ".jpg")) for n in REFS]
    H, W = shots[0].shape[:2]

    # ---- 1. ink: true 3D geometry edges (normals render, cards masked out) that carry a dark line in the final frame ----
    for i, im in enumerate(shots, 1):
        nrm, msk = load(os.path.join(D, f"normals_shot{i}.png")), load(os.path.join(D, f"mask_shot{i}.png"))
        world = ~cv2.dilate(chars(msk).astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
        e = cv2.Canny(cv2.GaussianBlur(nrm, (3, 3), 0), 30, 80) > 0
        cov = coverage(e & world, ink_pixels(im), max(3, H // 400))
        row(f"1 ink coverage shot{i} (world edges, exact)", round(100 * cov, 1), "70-74 % (fail < 50)", cov >= 0.5)
    ours_io = [ink_image_only(im) for im in shots]
    refs_io = [ink_image_only(im) for im in refs]
    row("1 ink coverage image-only ours / refs", f"{100 * np.mean(ours_io):.1f} / {100 * np.mean(refs_io):.1f}", ">= 0.85 x refs",
        np.mean(ours_io) >= 0.85 * np.mean(refs_io))

    # ---- 2. DOF drop-off ----
    for i, im in enumerate(shots, 1):
        geo, msk = load(os.path.join(D, f"geo_shot{i}.png")), load(os.path.join(D, f"mask_shot{i}.png"))
        cm = chars(msk).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(cm)
        big = st[1:, cv2.CC_STAT_AREA].max() if n > 1 else 0
        fg = np.isin(lab, [j for j in range(1, n) if st[j, cv2.CC_STAT_AREA] >= 0.25 * big])
        fg = cv2.erode(fg.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
        Lg = luma(geo)
        tex = cv2.blur(Lg * Lg, (15, 15)) - cv2.blur(Lg, (15, 15)) ** 2 > 0.0015  # textured world (sky excluded)
        bg = tex & (cv2.dilate(cm, np.ones((31, 31), np.uint8)) == 0)
        lap = cv2.Laplacian(luma(im), cv2.CV_32F, ksize=3)
        lapg = cv2.Laplacian(Lg, cv2.CV_32F, ksize=3)
        # detail each region keeps vs the same frame without lens blur (and without world ink: conservative for bg)
        kf = float(lap[fg].var() / max(lapg[fg].var(), 1e-9)) if fg.any() else float("nan")
        kb = float(lap[bg].var() / max(lapg[bg].var(), 1e-9)) if bg.any() else float("nan")
        row(f"2 DOF shot{i} detail kept fg / bg", f"{100 * kf:.0f} % / {100 * kb:.0f} %", "bg < 50 % and bg < 0.5 x fg", kb < 0.5 and kb < 0.5 * kf)

    # ---- 3. colour ----
    rs = [colour_stats(im) for im in refs]
    ref_sat = float(np.mean([r[2] for r in rs]))
    for i, im in enumerate(shots, 1):
        p1, pure, sat, hue = colour_stats(im)
        row(f"3 black point shot{i} (luma p1, pure-black %)", f"{p1:.1f} / {100 * pure:.3f} %", "p1 > 0 and pure < 0.05 %", p1 > 0 and pure < 0.0005)
        row(f"3 mean HSV sat shot{i} (refs {ref_sat:.2f})", round(sat, 3), ">= 0.85 x refs", sat >= 0.85 * ref_sat)
        blue = 190 <= hue <= 320
        row(f"3 shadow hue shot{i} ({SHOT_LIGHT[i - 1]})", round(hue, 1), "190-320 deg (blue/violet, not brown 15-50)", blue)
    data["refs"] = {n: {"p1": r[0], "sat": r[2], "shadow_hue": r[3], "ink_io": io} for n, r, io in zip(REFS, rs, refs_io)}

    # ---- 4. proportions (model sheet, one 300 x 500 cell per figure) ----
    sh = load(os.path.join(D, "sheet.png"))
    ht, lw, asp, tap = [], [], [], []
    for k in range(14):
        cell = sh[(k // 7) * 500:(k // 7 + 1) * 500, (k % 7) * 300:(k % 7 + 1) * 300]
        fig = chars(cell)
        ys, xs = np.nonzero(fig)
        top, bot = ys.min(), ys.max()
        hsv = cv2.cvtColor(cell, cv2.COLOR_BGR2HSV)
        head_zone = np.zeros_like(fig); head_zone[top:int(top + 0.4 * (bot - top))] = True  # dresses can be skin-coloured
        skin = fig & head_zone & (hsv[..., 2] > 140) & (hsv[..., 1] > 20) & (hsv[..., 1] < 150) & ((hsv[..., 0] < 25) | (hsv[..., 0] > 170))
        skin = cv2.morphologyEx(skin.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
        n, lab, st, _ = cv2.connectedComponentsWithStats(skin)
        if n < 2: continue  # no face found in this cell (e.g. a sheet with fewer than 14 figures, or a back view)
        j = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        hx, hy, hw, hh = st[j, :4]
        cnts, _ = cv2.findContours((lab == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        if len(max(cnts, key=len)) < 5: continue  # a speck, not a face
        (_, _), (a1, a2), ang = cv2.fitEllipse(max(cnts, key=len))
        o = max(0, hy - top)  # outline width = crown ink above the skin (hat-less sheet; eyes would bias a mid-row width)
        HHt, HWt = hh + 2 * o, hw + 2 * o
        ht.append((bot - top + 1) / HHt)
        vert = abs(((ang + 90) % 180) - 90) < 45  # first axis vertical?
        asp.append((a1 / a2) if vert else (a2 / a1))
        filled = cv2.drawContours(np.zeros(lab.shape, np.uint8), [max(cnts, key=len)], -1, 1, -1)  # face features are holes
        w25, w75 = filled[hy + hh // 4].sum(), filled[hy + 3 * hh // 4].sum()
        tap.append(min(w25, w75) / max(w25, w75, 1))
        runs = []
        for y in range(int(bot - 0.12 * (bot - top)), int(bot - 0.05 * (bot - top))):
            r = np.diff(np.r_[0, fig[y].astype(np.int8), 0])
            runs += [b - a for a, b in zip(np.nonzero(r == 1)[0], np.nonzero(r == -1)[0]) if b - a < 0.3 * HWt]
        lw.append(np.median(runs) / HWt if runs else float("nan"))
    if not ht: print("4 proportions: SKIPPED (no faces found on this sheet's 14-cell grid)")
    else: row("4 heads tall (sheet, 14 figs)", f"{np.mean(ht):.2f} ({min(ht):.2f}-{max(ht):.2f})", "3.5 +- 0.2", all(abs(v - 3.5) <= 0.2 for v in ht))
    if ht: row("4 limb width / head width", f"{np.nanmean(lw):.3f}", "0.04-0.08 (~1/5 of a 0.29 standard limb)", 0.04 <= np.nanmean(lw) <= 0.08)
    if ht: row("4 head ellipse H/W", f"{np.mean(asp):.3f} ({min(asp):.2f}-{max(asp):.2f})", "0.99-1.13 (skill bean head, measured 1.01-1.11)", all(0.99 <= v <= 1.13 for v in asp))
    if ht: row("4 head crown/jaw width taper", f"{np.mean(tap):.3f}", ">= 0.85 (no extreme taper)", min(tap) >= 0.85)

    # ---- 5. motion: frame-to-frame, 9 tiles, every frame of motion.mp4 ----
    fr = sorted((int(re.findall(r"(\d+)", os.path.basename(p))[0]), p) for p in glob.glob(os.path.join(D, "c/x_*.jpg")))
    if os.path.exists(os.path.join(D, "motion.mp4")):
        mv = motion(video_frames(os.path.join(D, "motion.mp4"), os.path.join(D, "_frames")))
        push, (dur, peak, mid), snaps = glide_checks(mv)
        row("5 frames with slow push-in (9-tile, every frame)", f"{100 * push:.0f} % of {len(mv)} pairs", ">= 65 %, 0.05-2 %/f", push >= 0.65)
        row("5 shot-2 glide duration / peak", f"{dur} f, peak {peak} (centre {mid:.0f})", "18-28 f, peak within 4 f of centre", 18 <= dur <= 28 and abs(peak - mid) <= 4)
        row("5 snaps (rest -> > 60 % peak in 1 f)", ", ".join(map(str, snaps)) or "none", "none", not snaps)
        data["motion"] = [{"f": f, "zoom_per_f": z, "speed_px_f_1080": v} for f, z, v in mv]
        # shot changes: frames carrying the middle 80 % of the colour change (3x3 tile mean colours: insensitive to
        # camera motion). A 23-25 f smootherstep dissolve spans ~12.5 f; a 3-6 f snap reads as < 8 f.
        vf = sorted(glob.glob(os.path.join(D, "_frames", "*.png")))
        for a0, b0 in XF:
            seq = [cv2.resize(load(vf[f]), (3, 3), interpolation=cv2.INTER_AREA).astype(np.float32) for f in range(a0 - 6, b0 + 6)]
            ch = np.array([np.abs(seq[k] - seq[k - 1]).mean() for k in range(1, len(seq))])
            cum = np.cumsum(ch) / max(ch.sum(), 1e-9)
            span = int(np.searchsorted(cum, 0.9) - np.searchsorted(cum, 0.1)) + 1
            row(f"5 shot change f{a0}-{b0}: 10-90 % colour-change span", f"{span} f", ">= 11 f (~23 f smootherstep, no snap)", span >= 11)
    else:
        for n in ("5 frames with slow push-in", "5 shot-2 glide duration / peak", "5 snaps", "5 shot changes"): row(n, "no motion.mp4 (--quick)", "-", None)

    # ---- 6. obstruction (contact frames; shot frames only in --quick) ----
    clips = sorted(set(m for m in re.findall(r"AUDIT_CLIP f=(\d+)", open(os.path.join(D, "occ_log.txt"), encoding="utf-8").read()))) \
        if os.path.exists(os.path.join(D, "occ_log.txt")) else []
    blocked = []
    pairs = [(f, f"c/mask_{f}.png", f"c/occ_{f}.png") for f, _ in fr] or [(f"shot{i}", f"mask_shot{i}.png", f"occ_shot{i}.png") for i in (1, 2, 3)]
    for f, mp, op in pairs:
        m, o = load(os.path.join(D, mp)), load(os.path.join(D, op))
        if black(o).mean() > 0.92: blocked.append(f"{f}:lens-on-wall")
        for fc in faces(m):
            occ = (black(o) & fc).sum() / fc.sum()
            if occ > 0.25: blocked.append(f"{f}:face {100 * occ:.0f} %"); break
    row("6 camera inside geometry (AUDIT_CLIP)", ", ".join(map(str, clips)) or "none", "none", not clips)
    row("6 faces blocked > 25 % by props", ", ".join(blocked) or "none", "none", not blocked)

    w0 = max(len(r[0]) for r in rows)
    print(f"{'metric':<{w0}}  {'value':<44} {'target':<44} result")
    for r in rows: print(f"{r[0]:<{w0}}  {str(r[1]):<44} {r[2]:<44} {r[3]}")
    fails, skips = sum(r[3] == "FAIL" for r in rows), sum(r[3] == "SKIP" for r in rows)
    print(f"\n{len(rows) - fails - skips}/{len(rows) - skips} PASS" + (f" ({skips} skipped)" if skips else ""))
    json.dump(data, open(os.path.join(D, "audit.json"), "w"), indent=1, default=float)
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
