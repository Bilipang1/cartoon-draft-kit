"""Frame-by-frame strip for hand actions (repeat issue 8: "hands goofy / glitching / wrong hand", 2026-11-12).
  python scripts/handstrip.py <video> <a-b[,c-d...]> <out.jpg> [crop x0,y0,x1,y1 in 1080x1920 px]
Every frame of each range, 8 per row, so a one-frame glitch (a flipped elbow, a hand popping, the wrong hand) is visible.
Feed the ranges from camcheck's HANDS / PIN lines. Look at every cell; give the sheet to the verifier with REPEAT_ISSUES #8."""
import sys, subprocess, numpy as np, cv2
vid, ranges, out = sys.argv[1], sys.argv[2], sys.argv[3]
crop = [int(v) for v in sys.argv[4].split(",")] if len(sys.argv) > 4 else None
CW, COLS = 300, 8
rows = []
for r in ranges.split(","):
    a, b = (int(x) for x in r.split("-"))
    vf = f"select='between(n,{a},{b})',scale=1080:1920" + (f",crop={crop[2]-crop[0]}:{crop[3]-crop[1]}:{crop[0]}:{crop[1]}" if crop else "")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", vf, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    w, h = (crop[2] - crop[0], crop[3] - crop[1]) if crop else (1080, 1920)
    fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3); ch = int(h * CW / w)
    cells = []
    for i, im in enumerate(fr):
        c = cv2.resize(im, (CW, ch), interpolation=cv2.INTER_AREA).copy()
        cv2.putText(c, str(a + i), (6, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 0, 0), 4); cv2.putText(c, str(a + i), (6, 26), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
        cells.append(c)
    while len(cells) % COLS: cells.append(np.full((ch, CW, 3), 255, np.uint8))
    rows += [np.hstack(cells[i:i + COLS]) for i in range(0, len(cells), COLS)]
if not rows: sys.exit(f"no frames read from {vid} for {ranges}")
cv2.imwrite(out, np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 85]); print(out, sum(r.shape[0] for r in rows), "px tall")
