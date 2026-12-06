"""Cut a head-turnaround card (heads on white, angle labels under them) into one transparent PNG per view.
Usage: python scripts/cut_face_card.py <card> <out_dir> <angles comma list in reading order>
Each head gets a 6 px plum ink ring (the cards' #241726) so it sits in the cartoon like the drawn heads.
TEST ASSET (Edison short 2026-11-12): the user's Tesla card, not for the real short unless the user approves."""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

card, out, angles = sys.argv[1], sys.argv[2], [int(a) for a in sys.argv[3].split(",")]
os.makedirs(out, exist_ok=True)
rgb = np.asarray(Image.open(card).convert("RGB")).astype(np.int16)
fg = (255 - rgb.min(axis=2)) > 28                      # anything not near-white
fg = ndimage.binary_closing(fg, iterations=1)  # 3 glued the angle labels to the chins
fg = ndimage.binary_fill_holes(fg)
lab, n = ndimage.label(fg)
objs = ndimage.find_objects(lab)
heads = [(i + 1, s) for i, s in enumerate(objs) if (s[0].stop - s[0].start) > 120 and (s[1].stop - s[1].start) > 80]
# reading order: rows by centre y (row gap > 150 px), then x
heads.sort(key=lambda h: ((h[1][0].start + h[1][0].stop) // 2 // 250, h[1][1].start))
assert len(heads) == len(angles), f"found {len(heads)} heads, {len(angles)} angles given"
INK = np.array([0x24, 0x17, 0x26])
R = 6
for (k, s), ang in zip(heads, angles):
    pad = R + 2
    y0, y1, x0, x1 = max(0, s[0].start - pad), min(rgb.shape[0], s[0].stop + pad), max(0, s[1].start - pad), min(rgb.shape[1], s[1].stop + pad)
    m = lab[y0:y1, x0:x1] == k
    m = ndimage.binary_erosion(m, iterations=1)         # drop the white fringe
    c = rgb[y0:y1, x0:x1]
    skin = m & (c[..., 0] > 110) & (c[..., 0] - c[..., 2] > 18)  # the chin / neck is the lowest skin: labels under it are black text
    rows = np.where(skin.any(axis=1))[0]
    if len(rows): m[rows[-1] + 3:] = False
    m = ndimage.binary_fill_holes(m)
    ring = ndimage.binary_dilation(m, iterations=R) & ~m
    img = np.zeros((y1 - y0, x1 - x0, 4), np.uint8)
    img[..., :3][m] = rgb[y0:y1, x0:x1][m]
    img[..., :3][ring] = INK
    img[..., 3][m | ring] = 255
    Image.fromarray(img).save(os.path.join(out, f"v{ang:03d}.png"))
    print(ang, img.shape[1], img.shape[0])
