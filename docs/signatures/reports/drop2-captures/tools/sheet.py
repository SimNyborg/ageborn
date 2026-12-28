# Sweep sheets: one image per shot, its offsets in a grid with labels.
import sys, glob, re, os
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
shots = {}
for f in glob.glob(f'{src}/*.png'):
    m = re.match(r'(.+)-(dev|prod)-(\d+)-(\w+)-o(-?\d+)\.png', os.path.basename(f))
    if m: shots.setdefault(m.group(1), []).append((int(m.group(5)), f))
for sid, fs in shots.items():
    fs.sort()
    ims = [Image.open(f) for _, f in fs]
    w, h = ims[0].size
    cols = 2
    rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (w * cols, h * rows), 'black')
    d = ImageDraw.Draw(S)
    for i, ((o, _), im) in enumerate(zip(fs, ims)):
        x, y = (i % cols) * w, (i // cols) * h
        S.paste(im, (x, y))
        d.rectangle([x, y + h - 30, x + 160, y + h], fill='black')
        d.text((x + 6, y + h - 26), f'{sid} {o:+d}t', fill='yellow', font=font)
    S.save(f'{out}/{sid}.jpg', quality=80)
