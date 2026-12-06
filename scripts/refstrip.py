# Strip of a reference video's frames, to show the user what a hook / shot is modelled on (private study frames: local only).
#   python scripts/refstrip.py <ref 01-22> <from s> <to s> <out.jpg> [tiles=8]
# Reads the 2 s sheets .claude/skills/cartoon-refined-production/references/ref2/sheets/<ref>/sMM.jpg (10 x 6 tiles, 30 fps).
import sys, os
from PIL import Image, ImageDraw, ImageFont
ref, t0, t1, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]; n = int(sys.argv[5]) if len(sys.argv) > 5 else 8
base = f".claude/skills/cartoon-refined-production/references/ref2/sheets/{ref}"
S = Image.new("RGB", (n * 216, 384), "black"); g = ImageDraw.Draw(S); font = ImageFont.load_default(size=24)
for k in range(n):
    f = round((t0 + (t1 - t0) * k / max(1, n - 1)) * 30); im = Image.open(f"{base}/s{f // 60 + 1:02d}.jpg"); i = f % 60
    tw, th = im.size[0] // 10, im.size[1] // 6
    S.paste(im.crop(((i % 10) * tw, (i // 10) * th, (i % 10 + 1) * tw, (i // 10 + 1) * th)).resize((216, 384), Image.LANCZOS), (k * 216, 0))
    g.rectangle([k * 216, 0, k * 216 + 150, 28], fill="black"); g.text((k * 216 + 4, 2), f"ref{ref} {f / 30:.1f}s", fill="yellow", font=font)
S.save(out, quality=88); print(out, S.size)
