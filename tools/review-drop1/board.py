# board.py OUT.png y0 y1 cols files... : crop a horizontal band (DPR-2 frames), halve it, tile it with tick labels
import sys, re
from PIL import Image, ImageDraw
out, y0, y1, cols, *fs = sys.argv[1:]
y0, y1, cols = int(y0), int(y1), int(cols)
ims = []
for f in fs:
    im = Image.open(f).convert('RGB'); w, h = im.size
    c = im.crop((0, y0, w, y1)).resize((w // 2, (y1 - y0) // 2))
    d = ImageDraw.Draw(c); m = re.search(r'_t(\d+)', f); d.rectangle((0, 0, 60, 14), fill=(0, 0, 0)); d.text((3, 1), 't' + (m.group(1) if m else '?'), fill=(255, 255, 0))
    ims.append(c)
W, H = ims[0].size; rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (W * cols, H * rows))
for i, c in enumerate(ims): s.paste(c, ((i % cols) * W, (i // cols) * H))
s.save(out)
