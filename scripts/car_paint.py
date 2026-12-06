"""Clean the AI sedan texture (sedan_new.glb == sedan_split.glb, same 2048 atlas) for the toon engine.
usage: python scripts/car_paint.py <tex.png> <out.png> [preview.jpg]
out RGBA: RGB = paint texels flattened to a near-white value (baked highlights / streaks compressed to +-15 %),
window texels set to one deep blue-grey glass, everything else (chrome, tyres, lights, grille) kept;
A = paint mask (soft edge), read by env.ts carPaint() which multiplies the paint colour in."""
import sys
import numpy as np
from PIL import Image, ImageFilter

src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert("RGB")).astype(np.float32) / 255
mx, mn = im.max(2), im.min(2)
sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
d = np.maximum(mx - mn, 1e-6)
hue = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
# body paint: the salmon-red (hue ~3-24 deg) at mid saturation; tail lenses (sat > .8) and amber indicators stay
paint = (hue > 2) & (hue < 26) & (sat > 0.28) & (sat < 0.8) & (mx > 0.22)
# glass: the dull mid-dark grey of the windows (chrome trim is lighter, tyres / gaps darker)
glass = (sat < 0.2) & (mx > 0.2) & (mx < 0.45) & ~paint
m = Image.fromarray((paint * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
mask = np.asarray(m).astype(np.float32) / 255
lum = 0.299 * r + 0.587 * g + 0.114 * b
med = np.median(lum[paint])
val = np.clip(0.9 + 0.3 * (lum / med - 1), 0.72, 1.0)  # flattened paint value (a white multiplier for the paint colour)
out = im.copy()
for c in range(3):
    out[..., c] = out[..., c] * (1 - mask) + val * mask
gl = np.array([0.16, 0.2, 0.26]) * (0.85 + 0.3 * (lum / max(lum[glass].mean(), 1e-3) - 1))[..., None]
gm = np.asarray(Image.fromarray((glass * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))).astype(np.float32)[..., None] / 255
out = out * (1 - gm) + np.clip(gl, 0, 1) * gm
rgba = np.dstack([np.clip(out, 0, 1), mask])
Image.fromarray((rgba * 255).astype(np.uint8), "RGBA").save(dst)
print("paint %.1f %%, glass %.1f %%, paint median value %.2f" % (paint.mean() * 100, glass.mean() * 100, med))
if len(sys.argv) > 3:
    prev = np.asarray(Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).resize((1024, 1024))).astype(np.float32)
    tint = np.array([0.35, 0.55, 0.85]) * 255  # paint shown blue so the mask reads at a glance
    mk = np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).resize((1024, 1024))).astype(np.float32)[..., None] / 255
    prev = prev * (1 - mk) + prev / 255 * tint * mk
    Image.fromarray(prev.astype(np.uint8)).save(sys.argv[3], quality=88)
