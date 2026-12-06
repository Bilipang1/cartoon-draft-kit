# Contact sheet of grabbed frames: python scripts/sheet.py <dir> <out.jpg> [cols] [per] [step]  (labels = file names)
# step = tile every Nth frame only (scripts/look.mjs: the pixel pass still reads every frame)
# per = frames per sheet: writes <out>_<first>-<last>.jpg, one sheet per `per` frames (scripts/look.mjs: every frame of a range)
import sys, os
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
per = int(sys.argv[4]) if len(sys.argv) > 4 else 0
fs = sorted(x for x in os.listdir(d) if x.endswith('.jpg'))[::int(sys.argv[5]) if len(sys.argv) > 5 else 1]

def sheet(names, path):
    ims = [Image.open(os.path.join(d, x)) for x in names]; w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
    font = ImageFont.load_default(size=max(11, w // 9))  # readable after the sheet is scaled down to be read
    S = Image.new('RGB', (cols * w, rows * h), 'black'); g = ImageDraw.Draw(S)
    for i, (im, n) in enumerate(zip(ims, names)):
        x, y = (i % cols) * w, (i // cols) * h; S.paste(im, (x, y))
        g.rectangle(g.textbbox((x + 4, y + 2), n[:-4], font=font), fill='black'); g.text((x + 4, y + 2), n[:-4], fill='yellow', font=font)
    S.save(path, quality=85); print(path, S.size)

if per:
    for i in range(0, len(fs), per):
        part = fs[i:i + per]; sheet(part, f"{out[:-4]}_{part[0][:-4]}-{part[-1][:-4]}.jpg")
else:
    sheet(fs, out)
