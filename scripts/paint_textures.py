"""Paint pass over photo / scanned textures so user packs read like the reference channel's painted 3D world.
usage: python scripts/paint_textures.py <dir> [<dir> ...]
Every .jpg/.png under each dir (recursively) is rewritten in place; the untouched original is kept once as
<name>.orig.<ext> next to it (re-runs always start from the .orig). Filter: two 5 px median passes (kills the photo
grit: pebbles, dirt, scan noise, while edges stay), detail contrast halved around a local mean, saturation x1.55,
a warm lift. Alpha is kept as is. Measured target (refs vs ours, 2026-11-10): sat 0.49 vs 0.24, grit 58 vs 72."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance


def paint(src, dst):
    im = Image.open(src)
    alpha = im.getchannel("A") if im.mode in ("RGBA", "LA") else None
    rgb = im.convert("RGB")
    for _ in range(2):
        rgb = rgb.filter(ImageFilter.MedianFilter(5))
    a = np.asarray(rgb).astype(np.float32)
    local = np.asarray(rgb.filter(ImageFilter.GaussianBlur(12))).astype(np.float32)
    a = local + (a - local) * 0.5  # halve the fine detail contrast
    out = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    out = ImageEnhance.Color(out).enhance(1.55)
    w = np.asarray(out).astype(np.float32) * np.array([1.04, 1.01, 0.97]) + 4  # warm lift
    out = Image.fromarray(np.clip(w, 0, 255).astype(np.uint8))
    if alpha is not None:
        out.putalpha(alpha)
    out.save(dst, quality=92)


n = 0
for root_dir in sys.argv[1:]:
    for root, _, files in os.walk(root_dir):
        for f in files:
            base, ext = os.path.splitext(f)
            if ext.lower() not in (".jpg", ".jpeg", ".png") or base.endswith(".orig"):
                continue
            p, orig = os.path.join(root, f), os.path.join(root, base + ".orig" + ext)
            if not os.path.exists(orig):
                os.replace(p, orig)
            paint(orig, p)
            n += 1
print("painted", n, "textures")
