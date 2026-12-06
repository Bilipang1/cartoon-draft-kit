# Contact sheet of stills: python scripts/contact.py out.jpg cols thumb_w file1 file2 ...  (frame number from the file name)
import sys, re
from PIL import Image, ImageDraw

out, cols, tw, files = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ims = [Image.open(f).convert("RGB") for f in files]
th = int(tw * ims[0].height / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), "black")
d = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x, y = (i % cols) * tw, (i // cols) * th
    sheet.paste(im.resize((tw, th)), (x, y))
    m = re.search(r"(\d+)\.\w+$", f)
    d.rectangle([x, y, x + 46, y + 16], fill="black")
    d.text((x + 3, y + 2), m.group(1) if m else str(i), fill="yellow")
sheet.save(out, quality=88)
