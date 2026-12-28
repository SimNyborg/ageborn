# Contact sheets per age: rows = tells, columns = dev 844 normal / Lite / Reduce motion, dev 1280 normal, prod 844
# normal, prod 1280 Reduce. Each cell is a crop of the frame around the lane at the camera centre (the tell), at half
# the capture's device scale, labelled. Saved as small webp.
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
caps, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
SHEETS = {
  'stone-bronze-medieval': [('overrun', 'Overrun (Stone: Mammoth Matriarch)'), ('rampage', 'Rampage (Bronze: Hydra)'), ('burn', 'Burn (Medieval: Lindworm)')],
  'gunpowder': [('backstep', 'Backstep (Voltigeurs)'), ('firingLine', 'Firing Line (Fusiliers)'), ('square', 'Square vs a charge (Fusiliers)'), ('momentumG', 'Momentum (Cuirassier)')],
  'industrial': [('focus', 'Focus (Steam Driller)'), ('tunnelUnder', 'Tunnel: under (Sapper)'), ('tunnel', 'Tunnel: surfacing at their gate'), ('tunnelMine', 'Tunnel: surfacing at your gate (left edge)'), ('spotting', 'Spotting (Flare Spotter, Trench Mortar)'), ('firingLineI', 'Firing Line (Carbineers)'), ('phalanxI', 'Phalanx (Steam Driller behind Iron Mantlet)'), ('wedgeI', 'Wedge (Steam Golems)')],
}
COLS = [('dev', 844, 'normal', 'dev 844x390'), ('dev', 844, 'lite', 'dev 844 Lite'), ('dev', 844, 'reduce', 'dev 844 Reduce motion'), ('dev', 1280, 'normal', 'dev 1280x720'), ('prod', 844, 'normal', 'preview build 844'), ('prod', 1280, 'reduce', 'preview 1280 Reduce')]
# crop boxes in CSS px (x0, y0, w, h) around the lane centre; frames are at device scale 2
BOX = {844: (232, 115, 380, 190), 1280: (400, 300, 480, 240)}
CW, CH = 360, 180
LBL = 22
for name, rows in SHEETS.items():
    W = 190 + CW * len(COLS)
    H = 30 + (CH + 6) * len(rows)
    S = Image.new('RGB', (W, H), (24, 26, 32))
    d = ImageDraw.Draw(S)
    d.text((8, 7), f'Ageborn drop 2 tells, {name}: real battles on ?dev=1&sig=2 (Kettle, Easy), frame at the beat', fill=(240, 220, 150), font=F)
    for ci, (_, _, _, lab) in enumerate(COLS):
        d.text((190 + ci * CW + 6, 30 - 16), '', fill='white', font=FS)
    for ri, (pid, lab) in enumerate(rows):
        y = 30 + ri * (CH + 6)
        d.multiline_text((8, y + 8), lab.replace(' (', '\n('), fill='white', font=FS, spacing=3)
        for ci, (build, w, mode, clab) in enumerate(COLS):
            f = f'{caps}/{pid}-{build}-{w}-{mode}.png'
            x = 190 + ci * CW
            if not os.path.exists(f):
                d.rectangle([x, y, x + CW - 4, y + CH], outline=(200, 60, 60)); d.text((x + 8, y + 8), 'missing', fill=(255, 90, 90), font=FS); continue
            im = Image.open(f)
            bx, by, bw, bh = BOX[w]
            if pid == 'tunnelMine': bx = 0
            sc = im.size[0] / w
            c = im.crop((int(bx * sc), int(by * sc), int((bx + bw) * sc), int((by + bh) * sc))).resize((CW - 4, CH), Image.LANCZOS)
            S.paste(c, (x, y))
            d.rectangle([x, y + CH - 18, x + 150, y + CH], fill=(0, 0, 0))
            d.text((x + 4, y + CH - 17), clab, fill=(255, 230, 120), font=FS)
    S.save(f'{out}/{name}.webp', 'WEBP', quality=62, method=6)
    print(name, S.size, os.path.getsize(f'{out}/{name}.webp'))
